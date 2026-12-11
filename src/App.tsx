/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSES,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
  INITIAL_STAFF,
  INITIAL_STOCK_ADJUSTMENTS,
  INITIAL_SETTINGS,
} from './data/seedData';
import type {
  CartItem,
  Category,
  Customer,
  Expense,
  PageId,
  Product,
  SaleTransaction,
  StaffMember,
  StockAdjustment,
  StoreSettings,
  ToastMessage,
} from './types';
import { generateId } from './utils/format';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/ToastContainer';
import { POSTerminalPage } from './pages/POSTerminalPage';
import { SalesHistoryPage } from './pages/SalesHistoryPage';
import { ProductsPage } from './pages/ProductsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CustomersPage } from './pages/CustomersPage';
import { InventoryPage } from './pages/InventoryPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { ReportsPage } from './pages/ReportsPage';
import { StaffPage } from './pages/StaffPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('pos');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [sales, setSales] = useState<SaleTransaction[]>(INITIAL_SALES);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>(INITIAL_STOCK_ADJUSTMENTS);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);

  const [activeCashierId, setActiveCashierId] = useState<string>(INITIAL_STAFF[0].id);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = generateId('TST');
      setToasts((prev) => [...prev, { id, title, description, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const activeCashier = useMemo(
    () => staff.find((s) => s.id === activeCashierId) ?? staff[0],
    [staff, activeCashierId]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= p.lowStockThreshold).length,
    [products]
  );

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  // Cart Handlers
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      pushToast('Out of stock', `${product.name} is currently out of stock.`, 'warning');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          pushToast('Stock limit reached', `Only ${product.stock} available.`, 'warning');
          return prev;
        }
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          costPrice: product.costPrice,
          quantity: 1,
          artwork: product.artwork,
          imageUrl: product.imageUrl,
          unit: product.unit,
        },
      ];
    });
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    const product = products.find((p) => p.id === productId);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (product && nextQty > product.stock) {
            pushToast('Stock limit reached', `Only ${product.stock} left in stock.`, 'warning');
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((x): x is CartItem => x !== null)
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
    setSelectedCustomerId(null);
    pushToast('Cart cleared', 'Register is ready for the next customer.', 'info');
  };

  // Checkout completion: sync inventory, sales history, customer loyalty, and staff totals
  const handleCompleteSale = (sale: SaleTransaction) => {
    setSales((prev) => [sale, ...prev]);

    setProducts((prev) =>
      prev.map((p) => {
        const soldItem = sale.items.find((i) => i.productId === p.id);
        if (!soldItem) return p;
        return { ...p, stock: Math.max(0, p.stock - soldItem.quantity) };
      })
    );

    if (sale.customerId) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === sale.customerId
            ? {
                ...c,
                loyaltyPoints: c.loyaltyPoints + sale.loyaltyPointsEarned,
                totalSpent: c.totalSpent + sale.total,
                visits: c.visits + 1,
                lastVisit: sale.date,
              }
            : c
        )
      );
    }

    setStaff((prev) =>
      prev.map((s) =>
        s.id === sale.cashierId
          ? {
              ...s,
              salesCount: s.salesCount + 1,
              revenueProcessed: s.revenueProcessed + sale.total,
            }
          : s
      )
    );

    setCart([]);
    setSelectedCustomerId(null);
    pushToast(
      `Sale ${sale.id} completed`,
      `${sale.paymentMethod} payment recorded and inventory updated.`,
      'success'
    );
  };

  // Refund sale & restore inventory
  const handleRefundSale = (saleId: string) => {
    const target = sales.find((s) => s.id === saleId);
    if (!target || target.status === 'Refunded') return;

    setSales((prev) =>
      prev.map((s) => (s.id === saleId ? { ...s, status: 'Refunded' } : s))
    );

    const newAdjustments: StockAdjustment[] = [];
    setProducts((prev) =>
      prev.map((p) => {
        const item = target.items.find((i) => i.productId === p.id);
        if (!item) return p;
        const nextStock = p.stock + item.quantity;
        newAdjustments.push({
          id: generateId('ADJ'),
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          delta: item.quantity,
          previousStock: p.stock,
          newStock: nextStock,
          reason: `Refund ${target.id}`,
          performedBy: activeCashier.name,
          date: new Date().toISOString(),
        });
        return { ...p, stock: nextStock };
      })
    );

    if (newAdjustments.length > 0) {
      setAdjustments((prev) => [...newAdjustments, ...prev]);
    }

    pushToast(`Refund issued for ${target.id}`, 'Purchased stock has been restored.', 'info');
  };

  // Products CRUD
  const handleAddProduct = (payload: Omit<Product, 'id'>) => {
    const created: Product = { ...payload, id: generateId('prd') };
    setProducts((prev) => [created, ...prev]);
    pushToast('Product added', `${created.name} added to catalog.`);
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    pushToast('Product updated', `${updated.name} saved.`);
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((c) => c.productId !== productId));
    pushToast('Product removed', target ? `${target.name} deleted.` : undefined, 'info');
  };

  // Categories CRUD
  const handleAddCategory = (payload: Omit<Category, 'id'>) => {
    const created: Category = { ...payload, id: generateId('cat') };
    setCategories((prev) => [...prev, created]);
    pushToast('Category added', `${created.name} created.`);
  };

  const handleUpdateCategory = (updated: Category, previousName: string) => {
    setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    if (previousName !== updated.name) {
      setProducts((prev) =>
        prev.map((p) => (p.category === previousName ? { ...p, category: updated.name } : p))
      );
    }
    pushToast('Category updated', `${updated.name} saved.`);
  };

  const handleDeleteCategory = (categoryId: string) => {
    const target = categories.find((c) => c.id === categoryId);
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    if (target) {
      setProducts((prev) =>
        prev.map((p) =>
          p.category === target.name ? { ...p, category: 'Uncategorized' } : p
        )
      );
      pushToast('Category deleted', `${target.name} removed.`, 'info');
    }
  };

  // Customers CRUD
  const handleAddCustomer = (
    payload: Omit<Customer, 'id' | 'totalSpent' | 'visits' | 'lastVisit'>
  ) => {
    const created: Customer = {
      ...payload,
      id: generateId('cus'),
      totalSpent: 0,
      visits: 0,
      lastVisit: new Date().toISOString(),
    };
    setCustomers((prev) => [created, ...prev]);
    pushToast('Customer registered', `${created.name} added to directory.`);
  };

  const handleUpdateCustomer = (updated: Customer) => {
    setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    pushToast('Customer updated', `${updated.name} saved.`);
  };

  const handleDeleteCustomer = (customerId: string) => {
    const target = customers.find((c) => c.id === customerId);
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    if (selectedCustomerId === customerId) setSelectedCustomerId(null);
    pushToast('Customer removed', target ? `${target.name} deleted.` : undefined, 'info');
  };

  const handleAttachCustomerToPOS = (customerId: string) => {
    const target = customers.find((c) => c.id === customerId);
    setSelectedCustomerId(customerId);
    setActivePage('pos');
    if (target) {
      pushToast('Customer attached', `${target.name} linked to the active register.`, 'info');
    }
  };

  // Inventory adjustment
  const handleAdjustStock = (productId: string, delta: number, reason: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const nextStock = Math.max(0, product.stock + delta);
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: nextStock } : p))
    );
    const entry: StockAdjustment = {
      id: generateId('ADJ'),
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      delta,
      previousStock: product.stock,
      newStock: nextStock,
      reason,
      performedBy: activeCashier.name,
      date: new Date().toISOString(),
    };
    setAdjustments((prev) => [entry, ...prev]);
    pushToast(
      'Stock adjusted',
      `${product.name} updated from ${product.stock} to ${nextStock}.`
    );
  };

  // Expenses CRUD
  const handleAddExpense = (payload: Omit<Expense, 'id'>) => {
    const created: Expense = { ...payload, id: generateId('EXP') };
    setExpenses((prev) => [created, ...prev]);
    pushToast('Expense logged', `${created.title} added.`);
  };

  const handleUpdateExpense = (updated: Expense) => {
    setExpenses((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    pushToast('Expense updated', `${updated.title} saved.`);
  };

  const handleDeleteExpense = (expenseId: string) => {
    const target = expenses.find((e) => e.id === expenseId);
    setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    pushToast('Expense deleted', target ? `${target.title} removed.` : undefined, 'info');
  };

  // Staff handlers
  const handleChangeCashier = (staffId: string) => {
    const member = staff.find((s) => s.id === staffId);
    setActiveCashierId(staffId);
    if (member) {
      pushToast('Cashier switched', `${member.name} is now active on the register.`, 'info');
    }
  };

  const handleUpdateStaffStatus = (staffId: string, status: StaffMember['status']) => {
    setStaff((prev) => prev.map((s) => (s.id === staffId ? { ...s, status } : s)));
    pushToast('Shift status updated', `Staff status changed to ${status}.`, 'info');
  };

  const handleAddStaff = (
    payload: Omit<StaffMember, 'id' | 'salesCount' | 'revenueProcessed' | 'joinedDate'>
  ) => {
    const created: StaffMember = {
      ...payload,
      id: generateId('stf'),
      salesCount: 0,
      revenueProcessed: 0,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setStaff((prev) => [...prev, created]);
    pushToast('Staff member added', `${created.name} joined the team.`);
  };

  // Settings & Reset
  const handleSaveSettings = (next: StoreSettings) => {
    setSettings(next);
    pushToast('Settings saved', 'Store profile, VAT, and receipt preferences updated.');
  };

  const handleResetSession = () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setCustomers(INITIAL_CUSTOMERS);
    setSales(INITIAL_SALES);
    setExpenses(INITIAL_EXPENSES);
    setStaff(INITIAL_STAFF);
    setAdjustments(INITIAL_STOCK_ADJUSTMENTS);
    setSettings(INITIAL_SETTINGS);
    setActiveCashierId(INITIAL_STAFF[0].id);
    setCart([]);
    setSelectedCustomerId(null);
    setActivePage('pos');
    pushToast('Demo session reset', 'All records restored to initial demo state.', 'info');
  };

  return (
    <AppShell
      activePage={activePage}
      onNavigate={setActivePage}
      settings={settings}
      staff={staff}
      activeCashier={activeCashier}
      onChangeCashier={handleChangeCashier}
      lowStockCount={lowStockCount}
      cartItemCount={cartItemCount}
    >
      {activePage === 'pos' && (
        <POSTerminalPage
          products={products}
          categories={categories}
          customers={customers}
          cart={cart}
          selectedCustomerId={selectedCustomerId}
          activeCashier={activeCashier}
          settings={settings}
          onAddToCart={handleAddToCart}
          onUpdateCartQty={handleUpdateCartQty}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onSelectCustomer={setSelectedCustomerId}
          onCompleteSale={handleCompleteSale}
          onNavigateToCustomers={() => setActivePage('customers')}
        />
      )}

      {activePage === 'sales' && (
        <SalesHistoryPage
          sales={sales}
          settings={settings}
          onRefundSale={handleRefundSale}
        />
      )}

      {activePage === 'products' && (
        <ProductsPage
          products={products}
          categories={categories}
          settings={settings}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
        />
      )}

      {activePage === 'categories' && (
        <CategoriesPage
          categories={categories}
          products={products}
          settings={settings}
          onAddCategory={handleAddCategory}
          onUpdateCategory={handleUpdateCategory}
          onDeleteCategory={handleDeleteCategory}
        />
      )}

      {activePage === 'customers' && (
        <CustomersPage
          customers={customers}
          sales={sales}
          settings={settings}
          onAddCustomer={handleAddCustomer}
          onUpdateCustomer={handleUpdateCustomer}
          onDeleteCustomer={handleDeleteCustomer}
          onAttachCustomerToPOS={handleAttachCustomerToPOS}
        />
      )}

      {activePage === 'inventory' && (
        <InventoryPage
          products={products}
          adjustments={adjustments}
          settings={settings}
          onAdjustStock={handleAdjustStock}
        />
      )}

      {activePage === 'expenses' && (
        <ExpensesPage
          expenses={expenses}
          settings={settings}
          onAddExpense={handleAddExpense}
          onUpdateExpense={handleUpdateExpense}
          onDeleteExpense={handleDeleteExpense}
        />
      )}

      {activePage === 'reports' && (
        <ReportsPage
          sales={sales}
          products={products}
          categories={categories}
          expenses={expenses}
          settings={settings}
        />
      )}

      {activePage === 'staff' && (
        <StaffPage
          staff={staff}
          activeCashierId={activeCashierId}
          settings={settings}
          onSelectActiveCashier={handleChangeCashier}
          onUpdateStatus={handleUpdateStaffStatus}
          onAddStaff={handleAddStaff}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          settings={settings}
          onSaveSettings={handleSaveSettings}
          onResetSession={handleResetSession}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppShell>
  );
}
