import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { ArtworkId, Category, Product, StoreSettings } from '../types';
import { formatCurrency } from '../utils/format';
import { ProductArtwork } from '../components/ProductArtwork';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface ProductsPageProps {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

const ARTWORK_OPTIONS: { id: ArtworkId; label: string; imageUrl?: string }[] = [
  { id: 'photo-ofada-rice', label: 'Studio Photo · Grain Pouch', imageUrl: '/src/assets/images/product_ofada_rice_bag_1796998653537.jpg' },
  { id: 'photo-zobo', label: 'Studio Photo · Glass Beverage', imageUrl: '/src/assets/images/product_hibiscus_zobo_bottle_1796998653790.jpg' },
  { id: 'photo-earbuds', label: 'Studio Photo · Wireless Audio', imageUrl: '/src/assets/images/product_wireless_earbuds_1796998653589.jpg' },
  { id: 'photo-ceramic-mug', label: 'Studio Photo · Ceramic Ware', imageUrl: '/src/assets/images/product_ceramic_mug_set_1796998655184.jpg' },
  { id: 'photo-shea-butter', label: 'Studio Photo · Botanical Jar', imageUrl: '/src/assets/images/product_shea_body_butter_1796998653750.jpg' },
  { id: 'photo-tote-bag', label: 'Studio Photo · Canvas Tote', imageUrl: '/src/assets/images/product_woven_tote_bag_1796998655184.jpg' },
  { id: 'svg-garri-pouch', label: 'Pantry Pouch' },
  { id: 'svg-palm-oil', label: 'Cooking Oil Bottle' },
  { id: 'svg-honey-jar', label: 'Honey Glass Jar' },
  { id: 'svg-arabica-coffee', label: 'Roasted Coffee Bag' },
  { id: 'svg-power-bank', label: 'Power Bank' },
  { id: 'svg-bt-speaker', label: 'Portable Speaker' },
  { id: 'svg-soy-candle', label: 'Amber Soy Candle' },
  { id: 'svg-black-soap', label: 'Skincare Tub' },
  { id: 'svg-cotton-tee', label: 'Cotton Apparel' },
  { id: 'svg-plantain-chips', label: 'Snack Tub' },
  { id: 'svg-roasted-cashew', label: 'Nut Pouch' },
];

export const ProductsPage: React.FC<ProductsPageProps> = ({
  products,
  categories,
  settings,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState<'All' | 'InStock' | 'Low' | 'Out'>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState(categories[0]?.name ?? 'Groceries');
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [stock, setStock] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState(String(settings.defaultLowStockThreshold));
  const [unit, setUnit] = useState('Unit');
  const [artwork, setArtwork] = useState<ArtworkId>('photo-ofada-rice');

  const sym = settings.currencySymbol;

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (stockFilter === 'InStock' && p.stock <= p.lowStockThreshold) return false;
      if (stockFilter === 'Low' && (p.stock === 0 || p.stock > p.lowStockThreshold)) return false;
      if (stockFilter === 'Out' && p.stock > 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, stockFilter]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
    setCategory(categories[0]?.name ?? 'Groceries');
    setPrice('');
    setCostPrice('');
    setStock('15');
    setLowStockThreshold(String(settings.defaultLowStockThreshold));
    setUnit('Unit');
    setArtwork('photo-ofada-rice');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setSku(product.sku);
    setCategory(product.category);
    setPrice(String(product.price));
    setCostPrice(String(product.costPrice));
    setStock(String(product.stock));
    setLowStockThreshold(String(product.lowStockThreshold));
    setUnit(product.unit);
    setArtwork(product.artwork);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;

    const selectedArt = ARTWORK_OPTIONS.find((a) => a.id === artwork);
    const payload = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      category,
      price: Math.max(0, Number(price) || 0),
      costPrice: Math.max(0, Number(costPrice) || 0),
      stock: Math.max(0, Math.floor(Number(stock) || 0)),
      lowStockThreshold: Math.max(1, Math.floor(Number(lowStockThreshold) || 5)),
      unit: unit.trim() || 'Unit',
      artwork,
      imageUrl: selectedArt?.imageUrl ?? (editingProduct?.artwork === artwork ? editingProduct.imageUrl : undefined),
    };

    if (editingProduct) {
      onUpdateProduct({ ...editingProduct, ...payload });
    } else {
      onAddProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#241710]">
            Products Catalog
          </h1>
          <p className="text-sm text-[#6B574B] mt-1">
            Manage retail SKUs, selling prices, cost margins, and studio photography.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C44D18] hover:bg-[#A83E10] text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#7D6A5C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or SKU..."
            className="w-full rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] pl-10 pr-4 py-2 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] px-3 py-2 text-xs font-semibold text-[#3D2C22]"
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by stock level"
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
          className="rounded-xl bg-[#FBF7F0] border border-[#E0D4C3] px-3 py-2 text-xs font-semibold text-[#3D2C22]"
        >
          <option value="All">All Stock Levels</option>
          <option value="InStock">Healthy Stock</option>
          <option value="Low">Low Stock</option>
          <option value="Out">Out of Stock</option>
        </select>
      </div>

      {/* Product Table */}
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-lg font-bold text-[#241710]">No products found</p>
            <p className="text-sm text-[#6B574B] mt-1">
              Adjust your search filter or add a new product to the catalog.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE0D3] bg-[#F8F3EB] text-xs font-semibold text-[#5C493E]">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">SKU</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Category</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Cost</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Selling Price</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Stock</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E7DA] text-sm">
                {filteredProducts.map((product) => {
                  const isOut = product.stock <= 0;
                  const isLow = product.stock > 0 && product.stock <= product.lowStockThreshold;
                  return (
                    <tr key={product.id} className="hover:bg-[#FAF5ED] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <ProductArtwork
                            artwork={product.artwork}
                            imageUrl={product.imageUrl}
                            name={product.name}
                            compact
                            className="w-11 h-11 rounded-xl shrink-0 border border-[#E5DBCE]"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#241710] truncate max-w-[280px]">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#7D6A5C]">{product.unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#5C493E] whitespace-nowrap">
                        {product.sku}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4D3B30] whitespace-nowrap">
                        {product.category}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-[#6B574B] tabular-nums whitespace-nowrap">
                        {formatCurrency(product.costPrice, sym)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#241710] tabular-nums whitespace-nowrap">
                        {formatCurrency(product.price, sym)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                        <span
                          className={
                            isOut
                              ? 'text-[#B93829]'
                              : isLow
                              ? 'text-[#B86314]'
                              : 'text-[#1E7A4C]'
                          }
                        >
                          {product.stock} {isOut ? '(Out)' : isLow ? '(Low)' : ''}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="p-2 rounded-lg text-[#4D3B30] hover:bg-[#EFE6D8] transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Delete ${product.name}`}
                            className="p-2 rounded-lg text-[#B93829] hover:bg-[#FDF0ED] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241710]/50 backdrop-blur-[2px] p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? 'Edit Product' : 'Add Product'}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-xl rounded-2xl bg-[#FFFDF9] border border-[#E5DBCE] shadow-2xl overflow-hidden my-auto"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE0D3]">
              <h2 className="font-display text-lg font-bold text-[#241710]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B574B] hover:bg-[#F3ECE1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Product Name
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Lagos Roasted Groundnut Jar"
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    SKU Code
                  </label>
                  <input
                    required
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Selling Price ({sym})
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Cost Price ({sym})
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Stock Quantity
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Low-Stock Alert Threshold
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm font-mono text-[#241710] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Pack / Unit Label
                  </label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. 500g Jar"
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4D3B30] mb-1">
                    Studio Visual Style
                  </label>
                  <select
                    value={artwork}
                    onChange={(e) => setArtwork(e.target.value as ArtworkId)}
                    className="w-full rounded-xl bg-[#FBF7F0] border border-[#DDD0BF] px-3.5 py-2.5 text-sm text-[#241710] focus:outline-none focus:ring-2 focus:ring-[#C44D18]/35"
                  >
                    {ARTWORK_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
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
                className="px-5 py-2 text-sm font-semibold text-white bg-[#C44D18] hover:bg-[#A83E10] rounded-xl transition-colors"
              >
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name}" (${deleteTarget.sku}) from your catalog?`
            : ''
        }
        confirmLabel="Delete Product"
        variant="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteProduct(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
