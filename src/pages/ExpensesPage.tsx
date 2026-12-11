import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { Expense, StoreSettings } from '../types';
import { formatCurrency, formatShortDate } from '../utils/format';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface ExpensesPageProps {
  expenses: Expense[];
  settings: StoreSettings;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onUpdateExpense: (expense: Expense) => void;
  onDeleteExpense: (expenseId: string) => void;
}

const EXPENSE_CATEGORIES: Expense['category'][] = [
  'Inventory Restock',
  'Power & Diesel',
  'Rent & Utilities',
  'Logistics',
  'Staff Welfare',
  'Marketing',
  'Supplies & Equipment',
];

export const ExpensesPage: React.FC<ExpensesPageProps> = ({
  expenses,
  settings,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | Expense['category']>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Expense['category']>('Power & Diesel');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const sym = settings.currencySymbol;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((exp) => {
      if (categoryFilter !== 'All' && exp.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        exp.title.toLowerCase().includes(q) ||
        exp.category.toLowerCase().includes(q) ||
        exp.notes.toLowerCase().includes(q)
      );
    });
  }, [expenses, search, categoryFilter]);

  const totalAmount = useMemo(
    () => filtered.reduce((sum, e) => sum + e.amount, 0),
    [filtered]
  );

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setCategory('Power & Diesel');
    setAmount('');
    setDate(new Date().toISOString().slice(0, 10));
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (exp: Expense) => {
    setEditing(exp);
    setTitle(exp.title);
    setCategory(exp.category);
    setAmount(String(exp.amount));
    setDate(exp.date);
    setNotes(exp.notes);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      category,
      amount: Math.max(0, Number(amount) || 0),
      date,
      notes: notes.trim(),
    };
    if (editing) {
      onUpdateExpense({ ...editing, ...payload });
    } else {
      onAddExpense(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
            Store Expenses
          </h1>
          <p className="text-sm text-[#6B574B] mt-1">
            Record fuel, utilities, logistics, and restock outflows for accurate profit reporting.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-[#7D6A5C]">Filtered Total</p>
            <p className="font-mono text-lg font-bold text-[#B93829] tabular-nums">
              {formatCurrency(totalAmount, sym)}
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Record Expense
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#7D6A5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expense title or notes..."
            className="w-full rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] pl-10 pr-4 py-2 text-sm text-[#241710]"
          />
        </div>
        <select
          aria-label="Filter expenses by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'All' | Expense['category'])}
          className="rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] px-3 py-2 text-xs font-semibold text-[#3D2C22]"
        >
          <option value="All">All Expense Categories</option>
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-lg font-bold text-[#241710]">No expenses recorded</p>
            <p className="text-sm text-[#6B574B] mt-1">
              Click "Record Expense" to log operational costs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE0D3] bg-[#F8F3EB] text-xs font-semibold text-[#5C493E]">
                  <th className="py-3.5 px-4">Expense</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Category</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Date</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Amount</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DA] text-sm">
                {filtered.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#FAF5ED] transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#241710]">{exp.title}</p>
                      {exp.notes && <p className="text-xs text-[#7D6A5C]">{exp.notes}</p>}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4D3B30] whitespace-nowrap">
                      {exp.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5C493E] tabular-nums whitespace-nowrap">
                      {formatShortDate(exp.date)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#241710] tabular-nums whitespace-nowrap">
                      {formatCurrency(exp.amount, sym)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(exp)}
                          aria-label={`Edit ${exp.title}`}
                          className="p-2 rounded-lg text-[#4D3B30] hover:bg-[#EFE6D8]"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(exp)}
                          aria-label={`Delete ${exp.title}`}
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit Expense' : 'Record Expense'}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE0D3]">
              <h2 className="font-display text-lg font-bold text-[#241710]">
                {editing ? 'Edit Expense' : 'Record Expense'}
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
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  Expense Name
                </label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Generator Servicing"
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Expense['category'])}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3 py-2.5 text-sm text-[#241710]"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Amount ({sym})
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">Date</label>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Vendor, invoice ref, or details"
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                />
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
                {editing ? 'Save Changes' : 'Save Expense'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Expense"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.title}" (${formatCurrency(deleteTarget.amount, sym)}) from store expenses?`
            : ''
        }
        confirmLabel="Delete Expense"
        variant="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteExpense(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
