import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/initialData';
import { IMAGE_PRESET_OPTIONS } from '../../data/productImages';
import { CategoryId, Product } from '../../types';
import { PageMeta } from '../../components/PageMeta';
import { formatPrice } from '../../utils/formatters';

interface ProductFormState {
  name: string;
  category: CategoryId;
  description: string;
  price: string;
  image: string;
  available: boolean;
  featured: boolean;
  calories: string;
  prepTime: string;
  spiceLevel: 'Mild' | 'Medium' | 'Hot' | 'Fiery';
}

const DEFAULT_FORM: ProductFormState = {
  name: '',
  category: 'Signature Burgers',
  description: '',
  price: '12.50',
  image: IMAGE_PRESET_OPTIONS[0].value,
  available: true,
  featured: false,
  calories: '650',
  prepTime: '8-10 min',
  spiceLevel: 'Mild',
};

export const AdminProductsPage: React.FC = () => {
  const {
    products,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductAvailability,
    toggleProductFeatured,
    settings,
  } = useStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CategoryId>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'soldout'>(
    'all'
  );
  const [sortBy, setSortBy] = useState<'default' | 'name-asc' | 'price-asc' | 'price-desc'>(
    'default'
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(DEFAULT_FORM);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  useEffect(() => {
    if (!modalOpen && !deleteTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteTarget) setDeleteTarget(null);
        else setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteTarget, modalOpen]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (availabilityFilter === 'available' && !p.available) return false;
      if (availabilityFilter === 'soldout' && p.available) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'name-asc') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [availabilityFilter, categoryFilter, products, search, sortBy]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price.toFixed(2),
      image: product.image,
      available: product.available,
      featured: product.featured,
      calories: product.calories ? String(product.calories) : '',
      prepTime: product.prepTime || '',
      spiceLevel: product.spiceLevel || 'Mild',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Uploaded demo image must be under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedPrice = Number(form.price);
    if (form.name.trim().length < 2) {
      setFormError('Product name must be at least 2 characters.');
      return;
    }
    if (form.description.trim().length < 8) {
      setFormError('Please provide a clear product description.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError('Price must be greater than $0.00.');
      return;
    }
    if (!form.image.trim()) {
      setFormError('Please choose or upload a product photograph.');
      return;
    }

    const payload: Omit<Product, 'id'> = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(parsedPrice.toFixed(2)),
      image: form.image.trim(),
      available: form.available,
      featured: form.featured,
      popularity: editingId
        ? products.find((p) => p.id === editingId)?.popularity ?? 85
        : 88,
      calories: form.calories ? Number(form.calories) : undefined,
      prepTime: form.prepTime.trim() || undefined,
      spiceLevel: form.spiceLevel,
    };

    if (editingId) {
      const ok = await updateProduct(editingId, payload);
      if (ok) setModalOpen(false);
    } else {
      const created = await createProduct(payload);
      if (created) setModalOpen(false);
    }
  };

  return (
    <>
      <PageMeta
        title={`Menu Management — ${settings.name} Admin`}
        description="Create, edit, delete, and manage availability for FLAME & BUN menu products."
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-extrabold uppercase text-white">
              Menu Management ({products.length})
            </h1>
            <p className="text-sm text-muted mt-1">
              Create, edit, delete, or toggle availability. All changes sync immediately to the
              public menu.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-flame px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name or description..."
              aria-label="Search admin products"
              className="w-full rounded-xl bg-charcoal border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-muted focus:outline-none focus:border-flame"
            />
          </div>
          <div className="md:col-span-3">
            <select
              aria-label="Filter admin products by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | CategoryId)}
              className="w-full rounded-xl bg-charcoal border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
            >
              <option value="All">All Categories ({products.length})</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({products.filter((p) => p.category === cat).length})
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              aria-label="Filter by availability"
              value={availabilityFilter}
              onChange={(e) =>
                setAvailabilityFilter(e.target.value as 'all' | 'available' | 'soldout')
              }
              className="w-full rounded-xl bg-charcoal border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="soldout">Sold Out</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              aria-label="Sort admin products"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'default' | 'name-asc' | 'price-asc' | 'price-desc')
              }
              className="w-full rounded-xl bg-charcoal border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
            >
              <option value="default">Sort: Catalog</option>
              <option value="name-asc">Name: A–Z</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="price-desc">Price: High–Low</option>
            </select>
          </div>
          <div className="md:col-span-1 flex items-center justify-end text-xs text-muted">
            <strong className="text-white font-mono">{filtered.length}</strong>
          </div>
        </div>

        {/* Products Table */}
        <div className="rounded-2xl bg-charcoal border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-obsidian/80 text-[11px] uppercase tracking-wider text-muted border-b border-white/10">
                <tr>
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-5">Category</th>
                  <th className="py-3.5 px-5">Price</th>
                  <th className="py-3.5 px-5">Availability</th>
                  <th className="py-3.5 px-5">Featured</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3.5 min-w-[220px]">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-12 w-12 rounded-xl object-cover shrink-0 bg-obsidian border border-white/10"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate">{product.name}</p>
                          <p className="text-xs text-muted line-clamp-1 max-w-xs">
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="rounded-full bg-obsidian border border-white/10 px-2.5 py-1 text-[11px] text-cream whitespace-nowrap">
                        {product.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-mono font-semibold text-flame">
                      {formatPrice(product.price)}
                    </td>
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => toggleProductAvailability(product.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                          product.available
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                            : 'bg-red-500/15 text-red-300 border border-red-500/35'
                        }`}
                      >
                        {product.available ? 'Available' : 'Sold Out'}
                      </button>
                    </td>
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => toggleProductFeatured(product.id)}
                        aria-label={`Toggle featured for ${product.name}`}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs transition-colors ${
                          product.featured
                            ? 'bg-flame/20 text-flame border border-flame/40 font-semibold'
                            : 'bg-obsidian text-muted border border-white/10 hover:text-white'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${product.featured ? 'fill-flame' : ''}`} />
                        {product.featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-obsidian px-2.5 py-1.5 text-xs font-semibold text-cream hover:border-flame/50 hover:text-flame transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Delete ${product.name}`}
                          className="inline-flex items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-charcoal border border-white/15 p-6 sm:p-7 max-h-[92vh] overflow-y-auto shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                {editingId ? 'Edit Product' : 'Create New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="h-9 w-9 rounded-full bg-obsidian border border-white/10 flex items-center justify-center text-muted hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 text-xs text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Smoky Truffle Melt"
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as CategoryId }))
                    }
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5">
                    Price (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.50"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-flame"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5">
                    Calories
                  </label>
                  <input
                    type="number"
                    value={form.calories}
                    onChange={(e) => setForm((p) => ({ ...p, calories: e.target.value }))}
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-flame"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5">
                    Spice Level
                  </label>
                  <select
                    value={form.spiceLevel}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        spiceLevel: e.target.value as ProductFormState['spiceLevel'],
                      }))
                    }
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
                  >
                    <option value="Mild">Mild</option>
                    <option value="Medium">Medium</option>
                    <option value="Hot">Hot</option>
                    <option value="Fiery">Fiery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe ingredients, cooking method, and sauces..."
                  className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
                />
              </div>

              {/* Image Upload / Selection */}
              <div className="rounded-2xl bg-obsidian border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-cream flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-flame" />
                    Product Photograph
                  </span>
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal border border-white/15 px-3 py-1.5 text-xs font-semibold text-flame hover:border-flame cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <img
                    src={form.image}
                    alt="Product preview"
                    className="h-20 w-20 rounded-xl object-cover border border-white/15 shrink-0 bg-charcoal"
                  />
                  <div className="flex-1 w-full space-y-2">
                    <select
                      aria-label="Choose from local studio photographs"
                      value={
                        IMAGE_PRESET_OPTIONS.some((o) => o.value === form.image)
                          ? form.image
                          : ''
                      }
                      onChange={(e) => {
                        if (e.target.value) setForm((p) => ({ ...p, image: e.target.value }));
                      }}
                      className="w-full rounded-xl bg-charcoal border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-flame"
                    >
                      <option value="">Select from 30 Studio Food Photos...</option>
                      {IMAGE_PRESET_OPTIONS.map((opt) => (
                        <option key={opt.label} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-muted">
                      Upload a custom photo (stored locally in demo mode) or pick one of the 30
                      bundled studio assets.
                    </p>
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2.5 text-sm text-cream cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) => setForm((p) => ({ ...p, available: e.target.checked }))}
                    className="accent-flame h-4 w-4"
                  />
                  Available on public menu
                </label>
                <label className="inline-flex items-center gap-2.5 text-sm text-cream cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                    className="accent-flame h-4 w-4"
                  />
                  Feature on homepage
                </label>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/15 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-flame px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
                >
                  <Check className="w-4 h-4" />
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-charcoal border border-white/15 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-2xl font-bold uppercase text-white">
              Delete Product?
            </h3>
            <p className="text-sm text-muted">
              Are you sure you want to remove{' '}
              <strong className="text-white">{deleteTarget.name}</strong> from the catalog? This
              immediately removes it from the public menu.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold uppercase text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-red-500 transition-colors"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
