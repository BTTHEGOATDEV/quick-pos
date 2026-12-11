import React from 'react';
import { Printer } from 'lucide-react';
import type { SaleTransaction, StoreSettings } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';

interface ReceiptPreviewProps {
  sale: SaleTransaction;
  settings: StoreSettings;
  showPrintButton?: boolean;
}

export const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({
  sale,
  settings,
  showPrintButton = true,
}) => {
  const sym = settings.currencySymbol;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center">
      <div
        id="printable-receipt"
        className="w-full max-w-[340px] bg-white text-[#1E140E] border border-[#E4D9CA] rounded-xl shadow-sm p-5 font-mono text-xs leading-relaxed"
      >
        <div className="text-center border-b border-dashed border-[#CBBBA8] pb-3 mb-3">
          <p className="font-display text-base font-bold tracking-tight text-[#241710]">
            {settings.storeName}
          </p>
          <p className="text-[11px] text-[#5C493E] mt-0.5">{settings.address}</p>
          <p className="text-[11px] text-[#5C493E]">
            Tel: {settings.phone} · TIN: {settings.taxId}
          </p>
          {settings.receiptHeader && (
            <p className="text-[11px] text-[#3D2C22] mt-1.5 font-sans font-medium">
              {settings.receiptHeader}
            </p>
          )}
        </div>

        <div className="space-y-1 text-[11px] text-[#4D3B30] border-b border-dashed border-[#CBBBA8] pb-3 mb-3">
          <div className="flex justify-between gap-2">
            <span>Receipt #:</span>
            <span className="font-semibold text-[#1E140E] tabular-nums">{sale.id}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Ref:</span>
            <span className="tabular-nums">{sale.reference}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Date:</span>
            <span className="tabular-nums">{formatDateTime(sale.date)}</span>
          </div>
          {settings.showCashierOnReceipt && (
            <div className="flex justify-between gap-2">
              <span>Cashier:</span>
              <span>{sale.cashierName}</span>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <span>Customer:</span>
            <span>{sale.customerName}</span>
          </div>
          {sale.status === 'Refunded' && (
            <div className="flex justify-between gap-2 text-[#B93829] font-semibold">
              <span>Status:</span>
              <span>REFUNDED / VOID</span>
            </div>
          )}
        </div>

        <div className="border-b border-dashed border-[#CBBBA8] pb-3 mb-3">
          <div className="flex justify-between text-[10px] text-[#7D6A5C] pb-1.5 border-b border-[#EFE7DC]">
            <span>ITEM</span>
            <span>AMOUNT</span>
          </div>
          <div className="divide-y divide-[#F4EDE4]">
            {sale.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="py-1.5">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-[#1E140E] font-medium leading-tight font-sans text-[12px]">
                    {item.name}
                  </span>
                  <span className="font-semibold text-[#1E140E] tabular-nums shrink-0">
                    {formatCurrency(item.lineTotal, sym)}
                  </span>
                </div>
                <div className="text-[11px] text-[#6B574B] tabular-nums">
                  {item.quantity} × {formatCurrency(item.unitPrice, sym)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1 text-[11px] border-b border-dashed border-[#CBBBA8] pb-3 mb-3">
          <div className="flex justify-between">
            <span className="text-[#5C493E]">Subtotal ({sale.itemCount} items)</span>
            <span className="tabular-nums">{formatCurrency(sale.subtotal, sym)}</span>
          </div>
          {sale.discountAmount > 0 && (
            <div className="flex justify-between text-[#1E7A4C]">
              <span>Discount</span>
              <span className="tabular-nums">−{formatCurrency(sale.discountAmount, sym)}</span>
            </div>
          )}
          {sale.taxAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-[#5C493E]">VAT ({settings.taxRate}%)</span>
              <span className="tabular-nums">{formatCurrency(sale.taxAmount, sym)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-bold text-[#1E140E] pt-1.5 border-t border-[#EAE0D3]">
            <span>TOTAL PAID</span>
            <span className="tabular-nums">{formatCurrency(sale.total, sym)}</span>
          </div>
        </div>

        <div className="space-y-1 text-[11px] text-[#4D3B30] border-b border-dashed border-[#CBBBA8] pb-3 mb-3">
          <div className="flex justify-between">
            <span>Payment Method</span>
            <span className="font-semibold text-[#1E140E]">{sale.paymentMethod}</span>
          </div>
          {sale.paymentMethod === 'Cash' && sale.amountTendered !== undefined && (
            <>
              <div className="flex justify-between">
                <span>Cash Tendered</span>
                <span className="tabular-nums">{formatCurrency(sale.amountTendered, sym)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#1E140E]">
                <span>Change Given</span>
                <span className="tabular-nums">{formatCurrency(sale.changeDue ?? 0, sym)}</span>
              </div>
            </>
          )}
          {sale.paymentMethod === 'Card' && sale.cardLast4 && (
            <div className="flex justify-between">
              <span>POS Card</span>
              <span className="tabular-nums">•••• {sale.cardLast4}</span>
            </div>
          )}
          {sale.paymentMethod === 'Bank Transfer' && sale.transferBank && (
            <div className="flex justify-between">
              <span>Bank Channel</span>
              <span>{sale.transferBank}</span>
            </div>
          )}
          {settings.showLoyaltyOnReceipt && sale.loyaltyPointsEarned > 0 && (
            <div className="flex justify-between text-[#C44D18] font-medium pt-0.5">
              <span>Loyalty Points Earned</span>
              <span className="tabular-nums">+{sale.loyaltyPointsEarned} pts</span>
            </div>
          )}
        </div>

        <div className="text-center text-[10px] text-[#6B574B] space-y-1.5">
          <p className="font-sans leading-relaxed">{settings.receiptFooter}</p>
          {/* Clean minimalist barcode strip SVG */}
          <div className="pt-1 flex flex-col items-center">
            <svg width="170" height="26" viewBox="0 0 170 26" aria-hidden="true">
              <rect x="2" y="2" width="3" height="22" fill="#241710" />
              <rect x="8" y="2" width="1.5" height="22" fill="#241710" />
              <rect x="13" y="2" width="4" height="22" fill="#241710" />
              <rect x="20" y="2" width="2" height="22" fill="#241710" />
              <rect x="25" y="2" width="1.5" height="22" fill="#241710" />
              <rect x="30" y="2" width="3.5" height="22" fill="#241710" />
              <rect x="37" y="2" width="2" height="22" fill="#241710" />
              <rect x="42" y="2" width="4.5" height="22" fill="#241710" />
              <rect x="50" y="2" width="1.5" height="22" fill="#241710" />
              <rect x="55" y="2" width="3" height="22" fill="#241710" />
              <rect x="61" y="2" width="2" height="22" fill="#241710" />
              <rect x="66" y="2" width="4" height="22" fill="#241710" />
              <rect x="74" y="2" width="1.5" height="22" fill="#241710" />
              <rect x="79" y="2" width="3" height="22" fill="#241710" />
              <rect x="86" y="2" width="2.5" height="22" fill="#241710" />
              <rect x="92" y="2" width="1.5" height="22" fill="#241710" />
              <rect x="97" y="2" width="4" height="22" fill="#241710" />
              <rect x="105" y="2" width="2" height="22" fill="#241710" />
              <rect x="110" y="2" width="3" height="22" fill="#241710" />
              <rect x="117" y="2" width="1.5" height="22" fill="#241710" />
              <rect x="122" y="2" width="4" height="22" fill="#241710" />
              <rect x="130" y="2" width="2" height="22" fill="#241710" />
              <rect x="135" y="2" width="3" height="22" fill="#241710" />
              <rect x="141" y="2" width="1.5" height="22" fill="#241710" />
              <rect x="146" y="2" width="3.5" height="22" fill="#241710" />
              <rect x="153" y="2" width="2" height="22" fill="#241710" />
              <rect x="158" y="2" width="4" height="22" fill="#241710" />
              <rect x="165" y="2" width="2.5" height="22" fill="#241710" />
            </svg>
            <span className="text-[10px] tracking-widest text-[#5C493E] mt-1">{sale.reference}</span>
          </div>
        </div>
      </div>

      {showPrintButton && (
        <button
          type="button"
          onClick={handlePrint}
          className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#241710] hover:bg-[#3A261B] text-[#FBF7F0] text-sm font-medium transition-colors whitespace-nowrap"
        >
          <Printer className="w-4 h-4" />
          Print Thermal Receipt
        </button>
      )}
    </div>
  );
};
