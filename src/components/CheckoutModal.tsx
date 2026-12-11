import React, { useEffect, useState } from 'react';
import {
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  CartItem,
  Customer,
  PaymentMethod,
  SaleTransaction,
  StaffMember,
  StoreSettings,
} from '../types';
import { formatCurrency, generateId } from '../utils/format';
import { ReceiptPreview } from './ReceiptPreview';

interface CheckoutModalProps {
  open: boolean;
  cart: CartItem[];
  customer: Customer | null;
  cashier: StaffMember;
  settings: StoreSettings;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  onClose: () => void;
  onCompleteSale: (sale: SaleTransaction) => void;
}

const QUICK_NIGERIAN_BANKS = [
  'GTBank',
  'Access Bank',
  'Zenith Bank',
  'UBA',
  'First Bank',
  'Moniepoint',
  'OPay',
];

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  cart,
  customer,
  cashier,
  settings,
  subtotal,
  discountAmount,
  taxAmount,
  total,
  onClose,
  onCompleteSale,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [cashTenderedStr, setCashTenderedStr] = useState<string>('');
  const [cardLast4, setCardLast4] = useState<string>('4829');
  const [cardNetwork, setCardNetwork] = useState<'Mastercard' | 'Visa' | 'Verve'>('Verve');
  const [transferBank, setTransferBank] = useState<string>('GTBank');
  const [pendingRef, setPendingRef] = useState<string>('');
  const [completedSale, setCompletedSale] = useState<SaleTransaction | null>(null);
  const [processing, setProcessing] = useState(false);

  const sym = settings.currencySymbol;

  useEffect(() => {
    if (open) {
      setCompletedSale(null);
      setPaymentMethod('Cash');
      setCashTenderedStr(String(Math.ceil(total)));
      setPendingRef(generateId('QPS-2026'));
      setProcessing(false);
    }
  }, [open, total]);

  if (!open) return null;

  const cashTendered = Math.max(0, Number(cashTenderedStr) || 0);
  const changeDue = Math.max(0, cashTendered - total);
  const cashShortfall = paymentMethod === 'Cash' && cashTendered < total;

  const roundUpDenominations = Array.from(
    new Set([
      Math.ceil(total),
      Math.ceil(total / 1000) * 1000,
      Math.ceil(total / 5000) * 5000,
      Math.ceil(total / 10000) * 10000,
      20000,
      50000,
    ])
  )
    .filter((v) => v >= total)
    .sort((a, b) => a - b)
    .slice(0, 4);

  const handleConfirmPayment = () => {
    if (cashShortfall || processing) return;

    setProcessing(true);

    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const loyaltyPointsEarned = customer ? Math.max(1, Math.floor(total / 1000)) : 0;

    const sale: SaleTransaction = {
      id: generateId('TXN'),
      reference: pendingRef,
      date: new Date().toISOString(),
      cashierId: cashier.id,
      cashierName: cashier.name,
      customerId: customer ? customer.id : null,
      customerName: customer ? customer.name : 'Walk-in Customer',
      items: cart.map((c) => ({
        productId: c.productId,
        name: c.name,
        sku: c.sku,
        quantity: c.quantity,
        unitPrice: c.price,
        costPrice: c.costPrice,
        lineTotal: c.price * c.quantity,
      })),
      itemCount,
      subtotal,
      discountAmount,
      taxAmount,
      total,
      paymentMethod,
      amountTendered: paymentMethod === 'Cash' ? cashTendered : undefined,
      changeDue: paymentMethod === 'Cash' ? changeDue : undefined,
      cardLast4: paymentMethod === 'Card' ? (cardLast4.trim() || '0000').slice(-4) : undefined,
      transferBank: paymentMethod === 'Bank Transfer' ? transferBank : undefined,
      status: 'Completed',
      loyaltyPointsEarned,
    };

    window.setTimeout(() => {
      onCompleteSale(sale);
      setCompletedSale(sale);
      setProcessing(false);
      if (settings.autoPrintReceipt) {
        window.setTimeout(() => window.print(), 250);
      }
    }, 280);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/55 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="POS Checkout"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#FBF7F0] border border-[#E2D6C5] shadow-2xl overflow-hidden my-auto">
        {!completedSale ? (
          <>
            {/* Checkout Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#FFFDF9] border-b border-[#E8DFD3]">
              <div>
                <h2 className="font-display text-xl font-bold text-[#241710]">
                  Complete Payment
                </h2>
                <p className="text-xs text-[#6B574B] mt-0.5 tabular-nums">
                  Ref: {pendingRef} · Cashier: {cashier.name} ·{' '}
                  {customer ? customer.name : 'Walk-in Customer'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkout"
                className="p-2 rounded-xl text-[#6B574B] hover:text-[#241710] hover:bg-[#F3ECE1] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Total Amount Due Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#241710] text-[#FBF7F0] px-5 py-4">
                <div>
                  <p className="text-xs text-[#CBBBA8]">Total Amount Due</p>
                  <p className="font-display text-3xl font-bold tracking-tight tabular-nums mt-0.5">
                    {formatCurrency(total, sym)}
                  </p>
                </div>
                <div className="text-right text-xs text-[#D5C7B8] space-y-0.5 tabular-nums">
                  <p>Subtotal: {formatCurrency(subtotal, sym)}</p>
                  {discountAmount > 0 && (
                    <p className="text-[#F09A6B]">Discount: −{formatCurrency(discountAmount, sym)}</p>
                  )}
                  {taxAmount > 0 && (
                    <p>
                      VAT ({settings.taxRate}%): {formatCurrency(taxAmount, sym)}
                    </p>
                  )}
                </div>
              </div>

              {/* Payment Method Tabs */}
              <div>
                <p className="text-xs font-semibold text-[#5C493E] mb-2.5">
                  Select Payment Channel
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'Cash', label: 'Cash', icon: Banknote },
                      { id: 'Card', label: 'Card POS', icon: CreditCard },
                      { id: 'Bank Transfer', label: 'Bank Transfer', icon: Building2 },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => {
                    const active = paymentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-sm font-semibold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-[#C44D18] text-white border-[#C44D18] shadow-sm'
                            : 'bg-[#FFFDF9] text-[#3D2C22] border-[#E2D6C5] hover:border-[#C44D18]/50'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Method-Specific Form */}
              {paymentMethod === 'Cash' && (
                <div className="rounded-xl bg-[#FFFDF9] border border-[#E5DBCE] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="cash-received-input"
                      className="text-sm font-semibold text-[#241710]"
                    >
                      Cash Received ({sym})
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {roundUpDenominations.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setCashTenderedStr(String(amt))}
                          className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors tabular-nums ${
                            Number(cashTenderedStr) === amt
                              ? 'bg-[#241710] text-white border-[#241710]'
                              : 'bg-[#F6EFE4] text-[#3D2C22] border-[#E0D4C3] hover:bg-[#ECE1D1]'
                          }`}
                        >
                          {amt === Math.ceil(total) ? 'Exact' : formatCurrency(amt, sym)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    id="cash-received-input"
                    type="number"
                    min={0}
                    value={cashTenderedStr}
                    onChange={(e) => setCashTenderedStr(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-4 py-3 text-xl font-mono font-semibold text-[#241710] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C44D18]/40 focus:border-[#C44D18]"
                  />

                  <div className="flex items-center justify-between pt-2 border-t border-[#EFE6DA]">
                    <span className="text-sm text-[#6B574B]">Change Due to Customer</span>
                    {cashShortfall ? (
                      <span className="text-sm font-semibold text-[#B93829] tabular-nums">
                        Short by {formatCurrency(total - cashTendered, sym)}
                      </span>
                    ) : (
                      <span className="text-xl font-mono font-bold text-[#1E7A4C] tabular-nums">
                        {formatCurrency(changeDue, sym)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {paymentMethod === 'Card' && (
                <div className="rounded-xl bg-[#FFFDF9] border border-[#E5DBCE] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#241710]">
                      Simulated POS Card Terminal
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E7A4C]">
                      <ShieldCheck className="w-4 h-4" />
                      Terminal Ready
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#6B574B] mb-1.5">
                        Card Scheme
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Verve', 'Mastercard', 'Visa'] as const).map((scheme) => (
                          <button
                            key={scheme}
                            type="button"
                            onClick={() => setCardNetwork(scheme)}
                            className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                              cardNetwork === scheme
                                ? 'bg-[#241710] text-white border-[#241710]'
                                : 'bg-[#FBF7F0] text-[#3D2C22] border-[#E0D4C3]'
                            }`}
                          >
                            {scheme}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="card-last4"
                        className="block text-xs font-medium text-[#6B574B] mb-1.5"
                      >
                        Last 4 Digits (Optional)
                      </label>
                      <input
                        id="card-last4"
                        type="text"
                        maxLength={4}
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="4829"
                        className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2 text-sm font-mono text-[#241710] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C44D18]/40 focus:border-[#C44D18]"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-[#6B574B]">
                    Tap, insert, or swipe {cardNetwork} card for{' '}
                    <span className="font-semibold text-[#241710] tabular-nums">
                      {formatCurrency(total, sym)}
                    </span>{' '}
                    to approve transaction.
                  </p>
                </div>
              )}

              {paymentMethod === 'Bank Transfer' && (
                <div className="rounded-xl bg-[#FFFDF9] border border-[#E5DBCE] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE6DA]">
                    <div>
                      <p className="text-xs text-[#6B574B]">Merchant Virtual Account</p>
                      <p className="font-mono text-lg font-bold text-[#241710] tabular-nums mt-0.5">
                        8094127701 · Moniepoint MFB
                      </p>
                      <p className="text-xs text-[#5C493E]">Account Name: QuickPOS Retail Ltd</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[#6B574B]">Exact Transfer</p>
                      <p className="font-mono text-base font-bold text-[#C44D18] tabular-nums">
                        {formatCurrency(total, sym)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="sender-bank"
                      className="block text-xs font-medium text-[#6B574B] mb-1.5"
                    >
                      Customer Sending Bank
                    </label>
                    <select
                      id="sender-bank"
                      value={transferBank}
                      onChange={(e) => setTransferBank(e.target.value)}
                      className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/40 focus:border-[#C44D18]"
                    >
                      {QUICK_NIGERIAN_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#F4EDE2] border-t border-[#E4D8C7]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-[#3D2C22] bg-[#FFFDF9] border border-[#DDD0BF] rounded-xl hover:bg-[#EDE4D7] transition-colors"
              >
                Back to Cart
              </button>
              <button
                type="button"
                disabled={cashShortfall || processing}
                onClick={handleConfirmPayment}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#C44D18] hover:bg-[#A83E10] disabled:opacity-45 disabled:cursor-not-allowed rounded-xl transition-colors tabular-nums whitespace-nowrap"
              >
                {processing
                  ? 'Confirming Payment...'
                  : `Confirm ${paymentMethod} · ${formatCurrency(total, sym)}`}
              </button>
            </div>
          </>
        ) : (
          /* Success + Printable Receipt View */
          <>
            <div className="flex items-center justify-between px-6 py-4 bg-[#EDF7F1] border-b border-[#CBE5D5]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#1E7A4C] text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#153D29]">
                    Payment Successful
                  </h2>
                  <p className="text-xs text-[#2B6146] tabular-nums">
                    {completedSale.id} · Ref {completedSale.reference}
                    {completedSale.loyaltyPointsEarned > 0
                      ? ` · +${completedSale.loyaltyPointsEarned} loyalty points awarded`
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close receipt modal"
                className="p-2 rounded-xl text-[#2B6146] hover:bg-[#DCF0E4] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto bg-[#F7F1E7]">
              <ReceiptPreview sale={completedSale} settings={settings} showPrintButton />
            </div>

            <div className="flex items-center justify-between px-6 py-4 bg-[#FFFDF9] border-t border-[#E6DDD0]">
              <span className="text-xs text-[#6B574B]">
                Inventory and session sales figures have been updated.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Start New Sale
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
