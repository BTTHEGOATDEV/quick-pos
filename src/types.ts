export type PageId =
  | 'pos'
  | 'sales'
  | 'products'
  | 'categories'
  | 'customers'
  | 'inventory'
  | 'expenses'
  | 'reports'
  | 'staff'
  | 'settings';

export type PaymentMethod = 'Cash' | 'Card' | 'Bank Transfer';

export type SaleStatus = 'Completed' | 'Refunded';

export type ArtworkId =
  | 'photo-ofada-rice'
  | 'photo-zobo'
  | 'photo-earbuds'
  | 'photo-ceramic-mug'
  | 'photo-shea-butter'
  | 'photo-tote-bag'
  | 'svg-garri-pouch'
  | 'svg-palm-oil'
  | 'svg-honey-jar'
  | 'svg-yam-flour'
  | 'svg-groundnut-oil'
  | 'svg-kilishi-pack'
  | 'svg-ginger-drink'
  | 'svg-malt-can'
  | 'svg-arabica-coffee'
  | 'svg-tigernut-milk'
  | 'svg-power-bank'
  | 'svg-bt-speaker'
  | 'svg-smartwatch'
  | 'svg-usbc-hub'
  | 'svg-soy-candle'
  | 'svg-desk-lamp'
  | 'svg-linen-throw'
  | 'svg-black-soap'
  | 'svg-beard-oil'
  | 'svg-lip-balm'
  | 'svg-ankara-cap'
  | 'svg-leather-slides'
  | 'svg-cotton-tee'
  | 'svg-plantain-chips'
  | 'svg-chin-chin'
  | 'svg-roasted-cashew';

export interface Category {
  id: string;
  name: string;
  description: string;
  accentColor: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  lowStockThreshold: number;
  unit: string;
  artwork: ArtworkId;
  imageUrl?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  costPrice: number;
  quantity: number;
  artwork: ArtworkId;
  imageUrl?: string;
  unit: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  location: string;
  loyaltyPoints: number;
  totalSpent: number;
  visits: number;
  lastVisit: string;
}

export interface SaleItemSnapshot {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  lineTotal: number;
}

export interface SaleTransaction {
  id: string;
  reference: string;
  date: string; // ISO string
  cashierId: string;
  cashierName: string;
  customerId: string | null;
  customerName: string;
  items: SaleItemSnapshot[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountTendered?: number;
  changeDue?: number;
  cardLast4?: string;
  transferBank?: string;
  status: SaleStatus;
  loyaltyPointsEarned: number;
}

export interface Expense {
  id: string;
  title: string;
  category:
    | 'Inventory Restock'
    | 'Power & Diesel'
    | 'Rent & Utilities'
    | 'Logistics'
    | 'Staff Welfare'
    | 'Marketing'
    | 'Supplies & Equipment';
  amount: number;
  date: string; // YYYY-MM-DD
  notes: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Store Manager' | 'Senior Cashier' | 'Shift Cashier' | 'Inventory Lead' | 'Sales Associate';
  status: 'On Duty' | 'On Break' | 'Off Duty';
  phone: string;
  email: string;
  salesCount: number;
  revenueProcessed: number;
  joinedDate: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: string;
  performedBy: string;
  date: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  taxEnabled: boolean;
  taxRate: number;
  currencySymbol: string;
  currencyCode: string;
  receiptHeader: string;
  receiptFooter: string;
  showCashierOnReceipt: boolean;
  showLoyaltyOnReceipt: boolean;
  autoPrintReceipt: boolean;
  defaultLowStockThreshold: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
