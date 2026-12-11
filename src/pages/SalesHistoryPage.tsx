import React, { useMemo, useState } from 'react';
import { Eye, RotateCcw, Search, X } from 'lucide-react';
import type { PaymentMethod, SaleStatus, SaleTransaction, StoreSettings } from '../types';
import { formatCurrency, formatDateTime, isToday } from '../utils/format';
import { ReceiptPreview } from '../components/ReceiptPreview';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface SalesHistoryPageProps {
  sales: SaleTransaction[];
  settings: StoreSettings;
  onRefundSale: (saleId: string) => void;
}

export const SalesHistoryPage: React.FC<SalesHistoryPageProps> = ({
  sales,
  settings,
  onRefundSale,
}) => {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<'All' | PaymentMethod>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | SaleStatus>('All');
  const [dateFilter, setDateFilter] = useState<'All' | 'Today' | '7Days'>('All');
  const [selectedSale, setSelectedSale] = useState<SaleTransaction | null>(null);
  const [refundTarget, setRefundTarget] = useState<SaleTransaction | null>(null);

  const sym = settings.currencySymbol;

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sevenDaysAgo = Date.now() - 7 * 86400 * 1000;

    return sales.filter((sale) => {
      if (methodFilter !== 'All' && sale.paymentMethod !== methodFilter) return false;
      if (statusFilter !== 'All' && sale.status !== statusFilter) return false;
      if (dateFilter === 'Today' && !isToday(sale.date)) return false;
      if (dateFilter === '7Days' && new Date(sale.date).getTime() < sevenDaysAgo) return false;
      if (!q) return true;
      return (
        sale.id.toLowerCase().includes(q) ||
        sale.reference.toLowerCase().includes(q) ||
        sale.cashierName.toLowerCase().includes(q) ||
        sale.customerName.toLowerCase().includes(q) ||
        sale.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [sales, search, methodFilter, statusFilter, dateFilter]);

  const completedTotal = useMemo(
    () =>
      filteredSales
        .filter((s) => s.status === 'Completed')
        .reduce((sum, s) => sum + s.total, 0),
    [filteredSales]
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
            Sales History
          </h1>
          <p className="text-sm text-[#6B574B] mt-1">
            Review completed receipts, payment channels, and process refunds.
          </p>
        </div>
        <div className="flex items-center gap-6 text-right">
          <div>
            <p className="text-xs text-[#7D6A5C]">Matching Orders</p>
            <p className="font-mono text-lg font-bold text-[#241710] tabular-nums">
              {filteredSales.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#7D6A5C]">Net Sales Value</p>
            <p className="font-mono text-lg font-bold text-[#C44D18] tabular-nums">
              {formatCurrency(completedTotal, sym)}
            </p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#7D6A5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, reference, cashier, customer, or product..."
            className="w-full rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] pl-10 pr-4 py-2 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35 focus:border-[#C44D18]"
          />
        </div>

        <select
          aria-label="Filter by payment method"
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value as 'All' | PaymentMethod)}
          className="rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] px-3 py-2 text-xs font-semibold text-[#3D2C22]"
        >
          <option value="All">All Methods</option>
          <option value="Cash">Cash</option>
          <option value="Card">Card</option>
          <option value="Bank Transfer">Bank Transfer</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | SaleStatus)}
          className="rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] px-3 py-2 text-xs font-semibold text-[#3D2C22]"
        >
          <option value="All">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Refunded">Refunded</option>
        </select>

        <div className="flex items-center gap-1 bg-[#F4EDE2] p-1 rounded-xl">
          {(
            [
              { id: 'All', label: 'All Time' },
              { id: 'Today', label: 'Today' },
              { id: '7Days', label: 'Last 7 Days' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDateFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                dateFilter === tab.id
                  ? 'bg-[#FFFDF9] text-[#241710] shadow-sm'
                  : 'text-[#6B574B] hover:text-[#241710]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] overflow-hidden">
        {filteredSales.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-lg font-bold text-[#241710]">
              No transactions match your filters
            </p>
            <p className="text-sm text-[#6B574B] mt-1">
              Clear your search criteria or complete a new checkout on the POS Terminal.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE0D3] bg-[#F8F3EB] text-xs font-semibold text-[#5C493E]">
                  <th className="py-3.5 px-4 whitespace-nowrap">Transaction ID</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Date & Time</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Cashier</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Customer</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Items</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Total</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Method</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DA] text-sm">
                {filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="hover:bg-[#FAF5ED] transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#241710] whitespace-nowrap">
                      {sale.id}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5C493E] tabular-nums whitespace-nowrap">
                      {formatDateTime(sale.date)}
                    </td>
                    <td className="py-3.5 px-4 text-[#3D2C22] whitespace-nowrap">
                      {sale.cashierName}
                    </td>
                    <td className="py-3.5 px-4 text-[#3D2C22] whitespace-nowrap">
                      {sale.customerName}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#5C493E] tabular-nums">
                      {sale.itemCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#241710] tabular-nums whitespace-nowrap">
                      {formatCurrency(sale.total, sym)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4D3B30] whitespace-nowrap">
                      {sale.paymentMethod}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold whitespace-nowrap">
                      <span
                        className={
                          sale.status === 'Completed' ? 'text-[#1E7A4C]' : 'text-[#B93829]'
                        }
                      >
                        {sale.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedSale(sale)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#3D2C22] bg-[#F4EDE2] hover:bg-[#E7DCCD] transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Details
                        </button>
                        {sale.status === 'Completed' && (
                          <button
                            type="button"
                            onClick={() => setRefundTarget(sale)}
                            title="Refund and restore stock"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#B93829] hover:bg-[#FDF0ED] transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Detail & Receipt Modal */}
      {selectedSale && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/50 backdrop-blur-[2px] p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Transaction Details"
        >
          <div className="w-full max-w-2xl rounded-2xl bg-[#FBF7F0] border border-[#E2D6C5] shadow-2xl overflow-hidden my-auto">
            <div className="flex items-center justify-between px-6 py-4 bg-[#FFFDF9] border-b border-[#E6DDD0]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#241710]">
                  Transaction {selectedSale.id}
                </h2>
                <p className="text-xs text-[#6B574B] tabular-nums">
                  Ref {selectedSale.reference} · {formatDateTime(selectedSale.date)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSale(null)}
                aria-label="Close transaction details"
                className="p-2 rounded-xl text-[#6B574B] hover:bg-[#F3ECE1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto bg-[#F7F1E7]">
              <ReceiptPreview sale={selectedSale} settings={settings} showPrintButton />
            </div>
          </div>
        </div>
      )}

      {/* Refund Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Confirm Sale Refund"
        message={
          refundTarget
            ? `Refund ${refundTarget.id} (${formatCurrency(refundTarget.total, sym)})? Purchased quantities will be restored to store inventory.`
            : ''
        }
        confirmLabel="Issue Refund"
        variant="danger"
        onCancel={() => setRefundTarget(null)}
        onConfirm={() => {
          if (refundTarget) {
            onRefundSale(refundTarget.id);
            if (selectedSale?.id === refundTarget.id) {
              setSelectedSale(null);
            }
          }
          setRefundTarget(null);
        }}
      />
    </div>
  );
};
