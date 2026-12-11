import React, { useMemo, useState } from 'react';
import { Award, Eye, Pencil, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Customer, SaleTransaction, StoreSettings } from '../types';
import { formatCurrency, formatDateTime, formatShortDate } from '../utils/format';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface CustomersPageProps {
  customers: Customer[];
  sales: SaleTransaction[];
  settings: StoreSettings;
  onAddCustomer: (customer: Omit<Customer, 'id' | 'totalSpent' | 'visits' | 'lastVisit'>) => void;
  onUpdateCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customerId: string) => void;
  onAttachCustomerToPOS: (customerId: string) => void;
}

export const CustomersPage: React.FC<CustomersPageProps> = ({
  customers,
  sales,
  settings,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onAttachCustomerToPOS,
}) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [loyaltyPoints, setLoyaltyPoints] = useState('0');

  const sym = settings.currencySymbol;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const customerSales = useMemo(() => {
    if (!historyCustomer) return [];
    return sales.filter((s) => s.customerId === historyCustomer.id);
  }, [historyCustomer, sales]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setPhone('+234 ');
    setEmail('');
    setLocation('Lagos');
    setLoyaltyPoints('0');
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email);
    setLocation(c.location);
    setLoyaltyPoints(String(c.loyaltyPoints));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    if (editing) {
      onUpdateCustomer({
        ...editing,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        location: location.trim(),
        loyaltyPoints: Math.max(0, Math.floor(Number(loyaltyPoints) || 0)),
      });
    } else {
      onAddCustomer({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        location: location.trim() || 'Lagos',
        loyaltyPoints: Math.max(0, Math.floor(Number(loyaltyPoints) || 0)),
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
            Customers & Loyalty
          </h1>
          <p className="text-sm text-[#6B574B] mt-1">
            Track shopper profiles, loyalty points balances, and attach customers to active POS tickets.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Search Bar */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#7D6A5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, phone, email, or neighborhood..."
            className="w-full rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] pl-10 pr-4 py-2 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
          />
        </div>
        <span className="text-xs font-medium text-[#6B574B] tabular-nums">
          {filtered.length} registered {filtered.length === 1 ? 'customer' : 'customers'}
        </span>
      </div>

      {/* Customer Directory Table */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-lg font-bold text-[#241710]">No matching customers</p>
            <p className="text-sm text-[#6B574B] mt-1">
              Register a new loyalty customer or clear your search filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE0D3] bg-[#F8F3EB] text-xs font-semibold text-[#5C493E]">
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Contact</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Location</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Loyalty Points</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Total Spent</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Visits</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DA] text-sm">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF5ED] transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#241710]">{c.name}</p>
                      <p className="text-xs text-[#7D6A5C]">
                        Last visit: {formatShortDate(c.lastVisit)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4D3B30]">
                      <p className="font-mono tabular-nums">{c.phone}</p>
                      <p className="text-[#7D6A5C]">{c.email || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4D3B30] whitespace-nowrap">
                      {c.location}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold text-[#C44D18] tabular-nums whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" />
                        {c.loyaltyPoints} pts
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#241710] tabular-nums whitespace-nowrap">
                      {formatCurrency(c.totalSpent, sym)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#5C493E] tabular-nums">
                      {c.visits}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onAttachCustomerToPOS(c.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#C44D18] bg-[#FDF0E8] hover:bg-[#F9E1D2] transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          New Sale
                        </button>
                        <button
                          type="button"
                          onClick={() => setHistoryCustomer(c)}
                          aria-label={`View history for ${c.name}`}
                          className="p-2 rounded-lg text-[#4D3B30] hover:bg-[#EFE6D8]"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          aria-label={`Edit ${c.name}`}
                          className="p-2 rounded-lg text-[#4D3B30] hover:bg-[#EFE6D8]"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          aria-label={`Delete ${c.name}`}
                          className="p-2 rounded-lg text-[#B93829] hover:bg-[#FDF0ED]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Customer Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit Customer' : 'Add Customer'}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE0D3]">
              <h2 className="font-display text-lg font-bold text-[#241710]">
                {editing ? 'Edit Customer Profile' : 'Register Customer'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B574B] hover:bg-[#F3ECE1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bolanle Balogun"
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  Phone Number
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 803 000 0000"
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Neighborhood / City
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Lekki Phase 1, Lagos"
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Loyalty Points
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={loyaltyPoints}
                    onChange={(e) => setLoyaltyPoints(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F7F1E7] border-t border-[#E8DFD3]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-[#3D2C22] bg-[#FFFDF9] border border-[#DDD0BF] rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#C44D18] hover:bg-[#A83E10] rounded-xl"
              >
                {editing ? 'Save Profile' : 'Save Customer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customer Purchase History Modal */}
      {historyCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Customer Purchase History"
        >
          <div className="w-full max-w-xl rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE0D3]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#241710]">
                  {historyCustomer.name}
                </h2>
                <p className="text-xs text-[#6B574B]">
                  {historyCustomer.phone} · {historyCustomer.location} ·{' '}
                  {historyCustomer.loyaltyPoints} loyalty pts
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryCustomer(null)}
                className="p-1.5 rounded-lg text-[#6B574B] hover:bg-[#F3ECE1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[65vh] overflow-y-auto space-y-3">
              {customerSales.length === 0 ? (
                <p className="text-sm text-[#6B574B] text-center py-8">
                  No transactions recorded for this customer yet in the current log.
                </p>
              ) : (
                customerSales.map((sale) => (
                  <div
                    key={sale.id}
                    className="rounded-xl bg-[#FBF7F0] border border-[#E8DFD3] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#241710]">
                        {sale.id} · {sale.paymentMethod}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#C44D18] tabular-nums">
                        {formatCurrency(sale.total, sym)}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B574B] tabular-nums">
                      {formatDateTime(sale.date)} · Cashier: {sale.cashierName} ·{' '}
                      {sale.status}
                    </p>
                    <ul className="text-xs text-[#3D2C22] space-y-0.5 pt-1 border-t border-[#EFE7DB]">
                      {sale.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between tabular-nums">
                          <span>
                            {item.quantity} × {item.name}
                          </span>
                          <span className="font-mono">{formatCurrency(item.lineTotal, sym)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between px-6 py-4 bg-[#F7F1E7] border-t border-[#E8DFD3]">
              <button
                type="button"
                onClick={() => {
                  const id = historyCustomer.id;
                  setHistoryCustomer(null);
                  onAttachCustomerToPOS(id);
                }}
                className="px-4 py-2 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-sm font-semibold"
              >
                Start Sale for {historyCustomer.name.split(' ')[0]}
              </button>
              <button
                type="button"
                onClick={() => setHistoryCustomer(null)}
                className="px-4 py-2 rounded-xl bg-[#FFFDF9] border border-[#DDD0BF] text-sm font-medium text-[#3D2C22]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Customer"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}" from your customer directory?`
            : ''
        }
        confirmLabel="Remove"
        variant="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteCustomer(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
