import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search, X } from 'lucide-react';
import type { Product, StockAdjustment, StoreSettings } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';
import { ProductArtwork } from '../components/ProductArtwork';

interface InventoryPageProps {
  products: Product[];
  adjustments: StockAdjustment[];
  settings: StoreSettings;
  onAdjustStock: (productId: string, delta: number, reason: string) => void;
}

const ADJUSTMENT_REASONS = [
  'Supplier Delivery',
  'Physical Count Audit',
  'Damaged / Expired Goods',
  'Customer Return',
  'Floor Display Allocation',
];

export const InventoryPage: React.FC<InventoryPageProps> = ({
  products,
  adjustments,
  settings,
  onAdjustStock,
}) => {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'available' | 'low' | 'out'>('all');
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [mode, setMode] = useState<'add' | 'remove' | 'set'>('add');
  const [qtyInput, setQtyInput] = useState('10');
  const [reason, setReason] = useState(ADJUSTMENT_REASONS[0]);

  const sym = settings.currencySymbol;

  const summary = useMemo(() => {
    const totalUnits = products.reduce((s, p) => s + p.stock, 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
    const outOfStock = products.filter((p) => p.stock <= 0).length;
    const costValuation = products.reduce((s, p) => s + p.costPrice * p.stock, 0);
    return { totalUnits, lowStock, outOfStock, costValuation };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (tab === 'available' && p.stock <= p.lowStockThreshold) return false;
      if (tab === 'low' && (p.stock === 0 || p.stock > p.lowStockThreshold)) return false;
      if (tab === 'out' && p.stock > 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, tab]);

  const openAdjust = (product: Product) => {
    setAdjustTarget(product);
    setMode('add');
    setQtyInput('10');
    setReason(ADJUSTMENT_REASONS[0]);
  };

  const handleApplyAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    const num = Math.max(0, Math.floor(Number(qtyInput) || 0));
    let delta = 0;
    if (mode === 'add') delta = num;
    else if (mode === 'remove') delta = -Math.min(adjustTarget.stock, num);
    else delta = num - adjustTarget.stock;

    if (delta !== 0) {
      onAdjustStock(adjustTarget.id, delta, reason);
    }
    setAdjustTarget(null);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
          Inventory Control
        </h1>
        <p className="text-sm text-[#6B574B] mt-1">
          Live stock levels sync automatically after every POS sale, refund, and manual adjustment.
        </p>
      </div>

      {/* Inventory Health Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-5">
          <p className="text-xs font-medium text-[#6B574B]">Total Stock Units</p>
          <p className="font-display text-2xl font-bold text-[#241710] tabular-nums mt-1">
            {summary.totalUnits.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-5">
          <p className="text-xs font-medium text-[#6B574B]">Inventory Cost Value</p>
          <p className="font-display text-2xl font-bold text-[#241710] tabular-nums mt-1">
            {formatCurrency(summary.costValuation, sym)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-5">
          <p className="text-xs font-medium text-[#6B574B]">Low-Stock SKUs</p>
          <p className="font-display text-2xl font-bold text-[#B86314] tabular-nums mt-1">
            {summary.lowStock}
          </p>
        </div>
        <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-5">
          <p className="text-xs font-medium text-[#6B574B]">Out-of-Stock SKUs</p>
          <p className="font-display text-2xl font-bold text-[#B93829] tabular-nums mt-1">
            {summary.outOfStock}
          </p>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 bg-[#F4EDE2] p-1 rounded-xl">
          {(
            [
              { id: 'all', label: `All (${products.length})` },
              {
                id: 'available',
                label: `Healthy (${products.filter((p) => p.stock > p.lowStockThreshold).length})`,
              },
              { id: 'low', label: `Low Stock (${summary.lowStock})` },
              { id: 'out', label: `Out of Stock (${summary.outOfStock})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#FFFDF9] text-[#241710] shadow-sm'
                  : 'text-[#6B574B] hover:text-[#241710]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#7D6A5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU or item name..."
            className="w-full rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] pl-10 pr-4 py-2 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
          />
        </div>
      </div>

      {/* Stock Table */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EAE0D3] bg-[#F8F3EB] text-xs font-semibold text-[#5C493E]">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4 whitespace-nowrap">SKU</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Category</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">On Hand</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Threshold</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Stock State</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E7DA] text-sm">
              {filtered.map((p) => {
                const isOut = p.stock <= 0;
                const isLow = p.stock > 0 && p.stock <= p.lowStockThreshold;
                return (
                  <tr key={p.id} className="hover:bg-[#FAF5ED] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <ProductArtwork
                          artwork={p.artwork}
                          imageUrl={p.imageUrl}
                          name={p.name}
                          compact
                          className="w-10 h-10 rounded-xl shrink-0 border border-[#E5DBCE]"
                        />
                        <span className="font-semibold text-[#241710] truncate max-w-[260px]">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#5C493E] whitespace-nowrap">
                      {p.sku}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4D3B30] whitespace-nowrap">
                      {p.category}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#241710] tabular-nums">
                      {p.stock}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#6B574B] tabular-nums">
                      {p.lowStockThreshold}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold whitespace-nowrap">
                      <span
                        className={
                          isOut
                            ? 'text-[#B93829]'
                            : isLow
                            ? 'text-[#B86314]'
                            : 'text-[#1E7A4C]'
                        }
                      >
                        {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openAdjust(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4EDE2] hover:bg-[#E7DCCD] text-xs font-semibold text-[#241710] transition-colors"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5" />
                        Adjust Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Stock Movement Log */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#241710]">
          Recent Stock Movements
        </h2>
        <div className="divide-y divide-[#F0E7DA]">
          {adjustments.slice(0, 8).map((adj) => (
            <div
              key={adj.id}
              className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <div>
                <p className="font-semibold text-[#241710]">
                  {adj.productName}{' '}
                  <span className="font-mono text-xs font-normal text-[#7D6A5C]">
                    ({adj.sku})
                  </span>
                </p>
                <p className="text-xs text-[#6B574B]">
                  {adj.reason} · By {adj.performedBy} · {formatDateTime(adj.date)}
                </p>
              </div>
              <div className="text-right font-mono text-xs tabular-nums">
                <span
                  className={`font-bold text-sm ${
                    adj.delta > 0 ? 'text-[#1E7A4C]' : 'text-[#B93829]'
                  }`}
                >
                  {adj.delta > 0 ? `+${adj.delta}` : adj.delta}
                </span>
                <p className="text-[#7D6A5C]">
                  {adj.previousStock} → {adj.newStock}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {adjustTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Adjust Stock"
        >
          <form
            onSubmit={handleApplyAdjustment}
            className="w-full max-w-md rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE0D3]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#241710]">Adjust Stock</h2>
                <p className="text-xs text-[#6B574B] truncate max-w-[300px]">
                  {adjustTarget.name} · Current: {adjustTarget.stock}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="p-1.5 rounded-lg text-[#6B574B] hover:bg-[#F3ECE1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'add', label: 'Add (+)' },
                    { id: 'remove', label: 'Deduct (−)' },
                    { id: 'set', label: 'Set Exact' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      mode === m.id
                        ? 'bg-[#241710] text-white border-[#241710]'
                        : 'bg-[#FBF7F0] text-[#3D2C22] border-[#DDD0BF]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  {mode === 'set' ? 'New Total Quantity' : 'Quantity'}
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-base font-mono font-semibold text-[#241710] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                  Adjustment Reason
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
                >
                  {ADJUSTMENT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F7F1E7] border-t border-[#E8DFD3]">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="px-4 py-2 text-sm font-medium text-[#3D2C22] bg-[#FFFDF9] border border-[#DDD0BF] rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#C44D18] hover:bg-[#A83E10] rounded-xl"
              >
                Apply Adjustment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
