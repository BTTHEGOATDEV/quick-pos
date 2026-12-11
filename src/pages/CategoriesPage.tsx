import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import type { Category, Product, StoreSettings } from '../types';
import { formatCurrency } from '../utils/format';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface CategoriesPageProps {
  categories: Category[];
  products: Product[];
  settings: StoreSettings;
  onAddCategory: (category: Omit<Category, 'id'>) => void;
  onUpdateCategory: (category: Category, previousName: string) => void;
  onDeleteCategory: (categoryId: string) => void;
}

const ACCENT_SWATCHES = ['#C44D18', '#9E3D14', '#3E2B20', '#7A5438', '#6B7042', '#8B4527', '#B5621E'];

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories,
  products,
  settings,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState('#C44D18');

  const sym = settings.currencySymbol;

  const statsByCategory = useMemo(() => {
    const map = new Map<string, { skuCount: number; units: number; retailValue: number }>();
    products.forEach((p) => {
      const prev = map.get(p.category) ?? { skuCount: 0, units: 0, retailValue: 0 };
      map.set(p.category, {
        skuCount: prev.skuCount + 1,
        units: prev.units + p.stock,
        retailValue: prev.retailValue + p.price * p.stock,
      });
    });
    return map;
  }, [products]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setAccentColor('#C44D18');
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setAccentColor(cat.accentColor);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      onUpdateCategory(
        { ...editing, name: name.trim(), description: description.trim(), accentColor },
        editing.name
      );
    } else {
      onAddCategory({
        name: name.trim(),
        description: description.trim() || 'Retail product category',
        accentColor,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
            Product Categories
          </h1>
          <p className="text-sm text-[#6B574B] mt-1">
            Organize POS terminal tabs and track retail valuation across store aisles.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const stats = statsByCategory.get(cat.name) ?? { skuCount: 0, units: 0, retailValue: 0 };
          return (
            <div
              key={cat.id}
              className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: cat.accentColor }}
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-lg font-bold text-[#241710] truncate">
                      {cat.name}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      aria-label={`Edit ${cat.name}`}
                      className="p-1.5 rounded-lg text-[#5C493E] hover:bg-[#F3ECE1]"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="p-1.5 rounded-lg text-[#B93829] hover:bg-[#FDF0ED]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#6B574B] mt-2 leading-relaxed">{cat.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#EFE7DB] text-xs">
                <div>
                  <p className="text-[#7D6A5C]">Products</p>
                  <p className="font-mono font-bold text-[#241710] text-sm tabular-nums mt-0.5">
                    {stats.skuCount}
                  </p>
                </div>
                <div>
                  <p className="text-[#7D6A5C]">Stock Units</p>
                  <p className="font-mono font-bold text-[#241710] text-sm tabular-nums mt-0.5">
                    {stats.units}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[#7D6A5C]">Retail Value</p>
                  <p className="font-mono font-bold text-[#C44D18] text-sm tabular-nums mt-0.5">
                    {formatCurrency(stats.retailValue, sym)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit Category' : 'Add Category'}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE0D3]">
              <h2 className="font-display text-lg font-bold text-[#241710]">
                {editing ? 'Edit Category' : 'New Category'}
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
                  Category Name
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bakery & Pastries"
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of products in this category..."
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#4D3B30] mb-2">
                  Category Color Marker
                </span>
                <div className="flex items-center gap-2">
                  {ACCENT_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => setAccentColor(swatch)}
                      aria-label={`Select color ${swatch}`}
                      className={`w-7 h-7 rounded-lg transition-transform ${
                        accentColor === swatch ? 'ring-2 ring-offset-2 ring-[#241710] scale-105' : ''
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F7F1E7] border-t border-[#E8DFD3]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-[#3D2C22] bg-[#FFFDF9] border border-[#DDD0BF] rounded-xl hover:bg-[#EFE6D8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#C44D18] hover:bg-[#A83E10] rounded-xl"
              >
                {editing ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Products in this category will remain in your catalog under "Uncategorized".`
            : ''
        }
        confirmLabel="Delete Category"
        variant="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
