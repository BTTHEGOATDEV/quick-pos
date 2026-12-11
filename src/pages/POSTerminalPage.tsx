import React, { useMemo, useState } from 'react';
import {
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UserCheck,
  X,
  ArrowUpDown,
  ChevronRight,
} from 'lucide-react';
import type {
  CartItem,
  Category,
  Customer,
  Product,
  SaleTransaction,
  StaffMember,
  StoreSettings,
} from '../types';
import { formatCurrency } from '../utils/format';
import { ProductArtwork } from '../components/ProductArtwork';
import { CheckoutModal } from '../components/CheckoutModal';

interface POSTerminalPageProps {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  cart: CartItem[];
  selectedCustomerId: string | null;
  activeCashier: StaffMember;
  settings: StoreSettings;
  onAddToCart: (product: Product) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onClearCart: () => void;
  onSelectCustomer: (customerId: string | null) => void;
  onCompleteSale: (sale: SaleTransaction) => void;
  onNavigateToCustomers: () => void;
}

export const POSTerminalPage: React.FC<POSTerminalPageProps> = ({
  products,
  categories,
  customers,
  cart,
  selectedCustomerId,
  activeCashier,
  settings,
  onAddToCart,
  onUpdateCartQty,
  onRemoveFromCart,
  onClearCart,
  onSelectCustomer,
  onCompleteSale,
  onNavigateToCustomers,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');
  const [discountMode, setDiscountMode] = useState<'percent' | 'fixed'>('percent');
  const [discountInput, setDiscountInput] = useState<string>('0');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const sym = settings.currencySymbol;
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) ?? null;

  const cartQtyByProduct = useMemo(() => {
    const map = new Map<string, number>();
    cart.forEach((item) => map.set(item.productId, item.quantity));
    return map;
  }, [cart]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    });
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [products, searchQuery, activeCategory, inStockOnly, sortBy]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const numericDiscount = Math.max(0, Number(discountInput) || 0);
  const discountAmount = useMemo(() => {
    if (subtotal === 0) return 0;
    if (discountMode === 'percent') {
      const pct = Math.min(100, numericDiscount);
      return Math.round((subtotal * pct) / 100);
    }
    return Math.min(subtotal, Math.round(numericDiscount));
  }, [subtotal, discountMode, numericDiscount]);

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = settings.taxEnabled
    ? Math.round((taxableBase * settings.taxRate) / 100)
    : 0;
  const total = taxableBase + taxAmount;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCompleteSale = (sale: SaleTransaction) => {
    onCompleteSale(sale);
    setDiscountInput('0');
    setMobileCartOpen(false);
  };

  const renderCartPanel = (isDrawer = false) => (
    <div className="flex flex-col h-full bg-[#FFFDF9] border-l border-[#E5DBCE]">
      {/* Register Top Header */}
      <div className="px-5 py-4 border-b border-[#ECE2D5] flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#241710]">Checkout Register</h2>
          <p className="text-xs text-[#6B574B] tabular-nums">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} · Cashier: {activeCashier.name}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              title="Clear current cart"
              className="px-2.5 py-1.5 text-xs font-medium text-[#8B3A2B] hover:bg-[#FDF0ED] rounded-lg transition-colors whitespace-nowrap"
            >
              Clear
            </button>
          )}
          {isDrawer && (
            <button
              type="button"
              onClick={() => setMobileCartOpen(false)}
              aria-label="Close register drawer"
              className="p-1.5 rounded-lg text-[#6B574B] hover:bg-[#F3ECE1]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Customer Selector */}
      <div className="px-5 py-3 bg-[#F8F3EB] border-b border-[#ECE2D5]">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-semibold text-[#5C493E] flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-[#C44D18]" />
            Customer Account
          </span>
          <button
            type="button"
            onClick={onNavigateToCustomers}
            className="text-xs font-medium text-[#C44D18] hover:underline whitespace-nowrap"
          >
            Directory
          </button>
        </div>
        <select
          aria-label="Select customer for sale"
          value={selectedCustomerId ?? ''}
          onChange={(e) => onSelectCustomer(e.target.value || null)}
          className="w-full rounded-xl bg-[#FFFDF9] border border-[#DDD0BF] px-3 py-2 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35 focus:border-[#C44D18]"
        >
          <option value="">Walk-in Customer</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.loyaltyPoints} pts)
            </option>
          ))}
        </select>
        {selectedCustomer && (
          <p className="text-[11px] text-[#6B574B] mt-1.5 tabular-nums">
            {selectedCustomer.phone} · {selectedCustomer.loyaltyPoints} pts available
          </p>
        )}
      </div>

      {/* Cart Line Items */}
      <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2.5">
        {cart.length === 0 ? (
          <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center px-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F4EDE2] text-[#8A7668] flex items-center justify-center mb-3">
              <ShoppingBag className="w-6 h-6" strokeWidth={1.6} />
            </div>
            <p className="text-sm font-semibold text-[#3D2C22]">Register is ready</p>
            <p className="text-xs text-[#7D6A5C] mt-1 max-w-[230px] leading-relaxed">
              Select products from the counter grid to build a customer order.
            </p>
          </div>
        ) : (
          cart.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            const maxStock = product?.stock ?? item.quantity;
            const atLimit = item.quantity >= maxStock;

            return (
              <div
                key={item.productId}
                className="flex items-start gap-3 py-2.5 border-b border-[#F0E7DA] last:border-b-0"
              >
                <ProductArtwork
                  artwork={item.artwork}
                  imageUrl={item.imageUrl}
                  name={item.name}
                  compact
                  className="w-12 h-12 rounded-xl shrink-0 border border-[#E5DBCE]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#241710] leading-snug line-clamp-2">
                      {item.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => onRemoveFromCart(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#9E8B7B] hover:text-[#B93829] p-1 rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <div className="inline-flex items-center rounded-lg border border-[#DDD0BF] bg-[#FBF7F0]">
                      <button
                        type="button"
                        onClick={() => onUpdateCartQty(item.productId, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="w-7 h-7 flex items-center justify-center text-[#3D2C22] hover:bg-[#EFE6D8] rounded-l-lg transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-mono font-semibold text-[#241710] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={atLimit}
                        onClick={() => onUpdateCartQty(item.productId, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                        className="w-7 h-7 flex items-center justify-center text-[#3D2C22] hover:bg-[#EFE6D8] disabled:opacity-35 disabled:cursor-not-allowed rounded-r-lg transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-mono font-semibold text-[#241710]">
                        {formatCurrency(item.price * item.quantity, sym)}
                      </p>
                      <p className="text-[11px] text-[#7D6A5C]">
                        {formatCurrency(item.price, sym)} ea
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Discount, Totals & Primary Charge CTA */}
      <div className="px-5 py-4 bg-[#F7F1E7] border-t border-[#E5DBCE] space-y-3.5">
        {/* Quick Discount Control */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <span className="text-xs font-medium text-[#5C493E] mr-1">Discount</span>
            {['0', '5', '10'].map((pct) => {
              const active = discountMode === 'percent' && discountInput === pct;
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    setDiscountMode('percent');
                    setDiscountInput(pct);
                  }}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-colors tabular-nums ${
                    active
                      ? 'bg-[#241710] text-white'
                      : 'bg-[#FFFDF9] text-[#5C493E] border border-[#DFD3C3] hover:bg-[#EFE6D8]'
                  }`}
                >
                  {pct === '0' ? 'None' : `${pct}%`}
                </button>
              );
            })}
          </div>
          <div className="flex items-center rounded-lg bg-[#FFFDF9] border border-[#DDD0BF] overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setDiscountMode((m) => (m === 'percent' ? 'fixed' : 'percent'))
              }
              title="Toggle % or ₦ discount"
              className="px-2 py-1 text-xs font-mono font-semibold bg-[#EFE6D8] text-[#3D2C22] border-r border-[#DDD0BF]"
            >
              {discountMode === 'percent' ? '%' : sym}
            </button>
            <input
              type="number"
              min={0}
              aria-label="Custom discount value"
              value={discountInput}
              onChange={(e) => setDiscountInput(e.target.value)}
              className="w-16 px-2 py-1 text-xs font-mono text-right text-[#241710] bg-transparent focus:outline-none tabular-nums"
            />
          </div>
        </div>

        {/* Calculations */}
        <div className="space-y-1.5 text-sm pt-1 border-t border-[#E4D8C7]">
          <div className="flex justify-between text-[#5C493E]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">{formatCurrency(subtotal, sym)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-[#1E7A4C]">
              <span>Discount</span>
              <span className="font-mono tabular-nums">−{formatCurrency(discountAmount, sym)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#5C493E]">
            <span>
              {settings.taxEnabled ? `VAT (${settings.taxRate}%)` : 'VAT (Disabled)'}
            </span>
            <span className="font-mono tabular-nums">{formatCurrency(taxAmount, sym)}</span>
          </div>
          <div className="flex justify-between items-baseline pt-2 border-t border-[#DED1C0]">
            <span className="font-display text-base font-bold text-[#241710]">Total</span>
            <span className="font-display text-2xl font-bold text-[#241710] tabular-nums">
              {formatCurrency(total, sym)}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={cart.length === 0}
          onClick={() => setCheckoutOpen(true)}
          className="w-full py-3.5 px-4 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] disabled:bg-[#D8CBB9] disabled:text-[#8E7C6E] disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-between transition-colors shadow-sm tabular-nums"
        >
          <span>Charge Order</span>
          <span className="inline-flex items-center gap-1 font-mono">
            {formatCurrency(total, sym)}
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-57px)] overflow-hidden">
      {/* Left / Main Terminal Catalog Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#FBF7F0]">
        {/* Terminal Filter & Search Toolbar */}
        <div className="px-4 sm:px-6 pt-4 pb-3 border-b border-[#E8DFD3] bg-[#FBF7F0] space-y-3 shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#7D6A5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item name, SKU, or category..."
                className="w-full rounded-xl bg-[#FFFDF9] border border-[#E0D4C3] pl-10 pr-4 py-2.5 text-sm text-[#241710] placeholder:text-[#968375] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35 focus:border-[#C44D18]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInStockOnly((v) => !v)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                  inStockOnly
                    ? 'bg-[#241710] text-white border-[#241710]'
                    : 'bg-[#FFFDF9] text-[#4D3B30] border-[#E0D4C3] hover:bg-[#F3ECE1]'
                }`}
              >
                In Stock Only
              </button>

              <div className="relative flex items-center">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#7D6A5C] absolute left-3 pointer-events-none" />
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="rounded-xl bg-[#FFFDF9] border border-[#E0D4C3] pl-8 pr-3 py-2.5 text-xs font-semibold text-[#3D2C22] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                >
                  <option value="featured">Featured</option>
                  <option value="name">Name A–Z</option>
                  <option value="price-asc">Price: Low–High</option>
                  <option value="price-desc">Price: High–Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Horizontal Category Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                activeCategory === 'All'
                  ? 'bg-[#C44D18] text-white'
                  : 'bg-[#F2EADF] text-[#4D3B30] hover:bg-[#E7DCCD]'
              }`}
            >
              All Items ({products.length})
            </button>
            {categories.map((cat) => {
              const count = categoryCounts.get(cat.name) ?? 0;
              const active = activeCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.name)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-[#C44D18] text-white'
                      : 'bg-[#F2EADF] text-[#4D3B30] hover:bg-[#E7DCCD]'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 pb-24 lg:pb-6">
          {filteredProducts.length === 0 ? (
            <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center bg-[#FFFDF9] rounded-2xl border border-[#E6DDD0] p-8">
              <p className="font-display text-lg font-bold text-[#241710]">No matching products</p>
              <p className="text-sm text-[#6B574B] mt-1">
                Try clearing your search or switching back to all categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                  setInStockOnly(false);
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-[#C44D18] text-white text-sm font-medium hover:bg-[#A83E10] transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((product) => {
                const inCartQty = cartQtyByProduct.get(product.id) ?? 0;
                const isOut = product.stock <= 0;
                const isLow = product.stock > 0 && product.stock <= product.lowStockThreshold;
                const maxedOut = inCartQty >= product.stock;

                return (
                  <button
                    key={product.id}
                    type="button"
                    disabled={isOut || maxedOut}
                    onClick={() => onAddToCart(product)}
                    className={`group text-left rounded-2xl bg-[#FFFDF9] border transition-all duration-150 overflow-hidden flex flex-col ${
                      isOut
                        ? 'border-[#E8DFD3] opacity-65 cursor-not-allowed'
                        : inCartQty > 0
                        ? 'border-[#C44D18] shadow-sm hover:-translate-y-0.5'
                        : 'border-[#E5DBCE] hover:border-[#C7B59E] hover:shadow-sm hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#EFE7DB]">
                      <ProductArtwork
                        artwork={product.artwork}
                        imageUrl={product.imageUrl}
                        name={product.name}
                        category={product.category}
                        className="w-full h-full"
                      />
                      {inCartQty > 0 && (
                        <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#C44D18] text-white font-mono text-xs font-bold flex items-center justify-center shadow-sm tabular-nums">
                          {inCartQty}
                        </span>
                      )}
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                      <div>
                        <p className="text-[11px] text-[#7D6A5C] truncate">
                          {product.category} · {product.unit}
                        </p>
                        <h3 className="text-sm font-semibold text-[#241710] leading-snug mt-0.5 line-clamp-2">
                          {product.name}
                        </h3>
                      </div>

                      <div className="flex items-baseline justify-between gap-2 pt-1 border-t border-[#F4ECE1]">
                        <span className="font-mono text-sm font-bold text-[#241710] tabular-nums">
                          {formatCurrency(product.price, sym)}
                        </span>
                        <span
                          className={`text-[11px] font-medium tabular-nums whitespace-nowrap ${
                            isOut
                              ? 'text-[#B93829]'
                              : isLow
                              ? 'text-[#B86314]'
                              : 'text-[#5C493E]'
                          }`}
                        >
                          {isOut
                            ? 'Out of stock'
                            : isLow
                            ? `Low: ${product.stock}`
                            : `${product.stock} left`}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Docked Register Panel */}
      <aside className="hidden lg:block w-[370px] xl:w-[400px] shrink-0 h-full">
        {renderCartPanel(false)}
      </aside>

      {/* Mobile/Tablet Bottom Sticky Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#241710] text-[#FBF7F0] px-4 py-3 border-t border-[#3E2A1E] flex items-center justify-between gap-3 shadow-lg">
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="flex items-center gap-3 text-left min-w-0 flex-1"
        >
          <div className="w-9 h-9 rounded-xl bg-[#C44D18] text-white flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-[#D5C7B8] tabular-nums">
              {totalItems} {totalItems === 1 ? 'item' : 'items'} in cart
            </p>
            <p className="font-mono text-base font-bold text-white tabular-nums truncate">
              {formatCurrency(total, sym)}
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          View Register
        </button>
      </div>

      {/* Mobile/Tablet Cart Slide-Over Drawer */}
      {mobileCartOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex justify-end bg-[#241710]/50 backdrop-blur-[2px]">
          <div className="w-full max-w-md h-full shadow-2xl">{renderCartPanel(true)}</div>
        </div>
      )}

      {/* Checkout & Printable Receipt Modal */}
      <CheckoutModal
        open={checkoutOpen}
        cart={cart}
        customer={selectedCustomer}
        cashier={activeCashier}
        settings={settings}
        subtotal={subtotal}
        discountAmount={discountAmount}
        taxAmount={taxAmount}
        total={total}
        onClose={() => setCheckoutOpen(false)}
        onCompleteSale={handleCompleteSale}
      />
    </div>
  );
};
