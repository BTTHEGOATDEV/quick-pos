import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import type { StoreSettings } from '../types';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface SettingsPageProps {
  settings: StoreSettings;
  onSaveSettings: (next: StoreSettings) => void;
  onResetSession: () => void;
}

const CURRENCY_OPTIONS = [
  { code: 'NGN', symbol: '₦', label: 'Nigerian Naira (₦)' },
  { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
  { code: 'GHS', symbol: '₵', label: 'Ghanaian Cedi (₵)' },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onSaveSettings,
  onResetSession,
}) => {
  const [form, setForm] = useState<StoreSettings>(settings);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[960px] mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
          Store Settings
        </h1>
        <p className="text-sm text-[#6B574B] mt-1">
          Configure store details, Nigerian VAT rules, receipt layout preferences, and currency formatting.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Store Information */}
        <section className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#241710]">Store Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">Store Name</label>
              <input
                required
                type="text"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                Store Address
              </label>
              <input
                required
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                Support Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                FIRS Tax ID / RC Number
              </label>
              <input
                type="text"
                value={form.taxId}
                onChange={(e) => setForm({ ...form, taxId: e.target.value })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710]"
              />
            </div>
          </div>
        </section>

        {/* Tax & Currency */}
        <section className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#241710]">
            Tax & Currency Preferences
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">Currency</label>
              <select
                value={form.currencyCode}
                onChange={(e) => {
                  const chosen =
                    CURRENCY_OPTIONS.find((c) => c.code === e.target.value) ?? CURRENCY_OPTIONS[0];
                  setForm({
                    ...form,
                    currencyCode: chosen.code,
                    currencySymbol: chosen.symbol,
                  });
                }}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                VAT Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={50}
                value={form.taxRate}
                onChange={(e) => setForm({ ...form, taxRate: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                Default Low-Stock Alert
              </label>
              <input
                type="number"
                min={1}
                value={form.defaultLowStockThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultLowStockThreshold: Math.max(1, Math.floor(Number(e.target.value) || 5)),
                  })
                }
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] tabular-nums"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.taxEnabled}
              onChange={(e) => setForm({ ...form, taxEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#C44D18] rounded"
            />
            <span className="text-sm font-medium text-[#241710]">
              Apply VAT automatically to POS Terminal orders
            </span>
          </label>
        </section>

        {/* Receipt Preferences */}
        <section className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#241710]">Receipt Preferences</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                Receipt Welcome Header
              </label>
              <input
                type="text"
                value={form.receiptHeader}
                onChange={(e) => setForm({ ...form, receiptHeader: e.target.value })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                Receipt Footer Policy Note
              </label>
              <input
                type="text"
                value={form.receiptFooter}
                onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })}
                className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <label className="flex items-center gap-2.5 text-sm text-[#241710] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showCashierOnReceipt}
                  onChange={(e) => setForm({ ...form, showCashierOnReceipt: e.target.checked })}
                  className="w-4 h-4 accent-[#C44D18]"
                />
                Show Cashier Name
              </label>
              <label className="flex items-center gap-2.5 text-sm text-[#241710] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showLoyaltyOnReceipt}
                  onChange={(e) => setForm({ ...form, showLoyaltyOnReceipt: e.target.checked })}
                  className="w-4 h-4 accent-[#C44D18]"
                />
                Show Loyalty Points
              </label>
              <label className="flex items-center gap-2.5 text-sm text-[#241710] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.autoPrintReceipt}
                  onChange={(e) => setForm({ ...form, autoPrintReceipt: e.target.checked })}
                  className="w-4 h-4 accent-[#C44D18]"
                />
                Auto-Print After Checkout
              </label>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DFC7BF] bg-[#FDF4F2] hover:bg-[#FAE6E2] text-[#B93829] text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Session
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        title="Reset Demo Session"
        message="Restore all products, stock counts, sales history, customers, and settings back to the initial QuickPOS demo state?"
        confirmLabel="Reset Session"
        variant="warning"
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          onResetSession();
          setResetOpen(false);
        }}
      />
    </div>
  );
};
