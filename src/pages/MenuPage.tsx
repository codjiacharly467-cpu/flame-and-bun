import React, { useMemo, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal, Utensils } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/initialData';
import { CategoryId } from '../types';
import { ProductCard } from '../components/ProductCard';
import { PageMeta } from '../components/PageMeta';
import { formatPrice } from '../utils/formatters';

type SortOption = 'popularity' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc';
type PriceBand = 'all' | 'under-8' | '8-to-12' | 'over-12';

export const MenuPage: React.FC = () => {
  const { products, settings } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<'All' | CategoryId>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [maxPriceLimit, setMaxPriceLimit] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const highestCatalogPrice = useMemo(() => {
    const max = products.reduce((m, p) => Math.max(m, p.price), 15);
    return Math.ceil(max);
  }, [products]);

  const effectiveMaxPrice =
    maxPriceLimit === null ? highestCatalogPrice : Math.min(maxPriceLimit, highestCatalogPrice);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) return false;
      if (onlyAvailable && !product.available) return false;

      if (q) {
        const matchName = product.name.toLowerCase().includes(q);
        const matchDesc = product.description.toLowerCase().includes(q);
        const matchTags = product.tags?.some((t) => t.toLowerCase().includes(q));
        if (!matchName && !matchDesc && !matchTags) return false;
      }

      if (priceBand === 'under-8' && product.price >= 8) return false;
      if (priceBand === '8-to-12' && (product.price < 8 || product.price > 12)) return false;
      if (priceBand === 'over-12' && product.price <= 12) return false;

      if (maxPriceLimit !== null && product.price > maxPriceLimit) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'popularity':
        default:
          return b.popularity - a.popularity;
      }
    });
  }, [maxPriceLimit, onlyAvailable, priceBand, products, searchQuery, selectedCategory, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    searchQuery.trim() !== '' ||
    priceBand !== 'all' ||
    (maxPriceLimit !== null && maxPriceLimit < highestCatalogPrice) ||
    onlyAvailable ||
    sortBy !== 'popularity';

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setPriceBand('all');
    setMaxPriceLimit(null);
    setSortBy('popularity');
    setOnlyAvailable(false);
  };

  return (
    <>
      <PageMeta
        title={`Menu (${products.length} Items) — ${settings.name}`}
        description="Explore all 6 categories of gourmet smash burgers, crispy chicken, loaded fries, wraps, drinks, and desserts at FLAME & BUN."
      />

      {/* Page Hero Header */}
      <section className="bg-charcoal border-b border-white/[0.07] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
                Craft Kitchen Catalog
              </span>
              <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-tight text-white mt-2">
                Our Full Menu
              </h1>
              <p className="text-sm sm:text-base text-muted mt-2 max-w-2xl">
                Every item is cooked fresh to order. Filter by category, price, or search by
                ingredient—updates made in the Admin Console sync here immediately.
              </p>
            </div>
            <div className="inline-flex items-center gap-3 rounded-2xl bg-obsidian border border-white/10 px-4 py-3 text-xs">
              <Utensils className="w-4 h-4 text-flame" />
              <span>
                <strong className="text-white font-mono">{products.length}</strong> catalog items ·{' '}
                <strong className="text-emerald-400 font-mono">
                  {products.filter((p) => p.available).length}
                </strong>{' '}
                available now
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Controls */}
      <section className="md:sticky md:top-[96px] z-30 bg-obsidian/95 backdrop-blur-lg border-b border-white/10 py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                selectedCategory === 'All'
                  ? 'bg-flame text-obsidian shadow-sm'
                  : 'bg-charcoal text-cream/80 border border-white/10 hover:border-flame/40'
              }`}
            >
              All Products ({products.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = products.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                    selectedCategory === cat
                      ? 'bg-flame text-obsidian shadow-sm'
                      : 'bg-charcoal text-cream/80 border border-white/10 hover:border-flame/40'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {/* Search, Price, Sort Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search */}
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search burgers, bacon, cheddar, spicy..."
                aria-label="Search menu items"
                className="w-full rounded-xl bg-charcoal border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-muted focus:outline-none focus:border-flame"
              />
            </div>

            {/* Price Band */}
            <div className="md:col-span-3">
              <div className="relative">
                <Filter className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  aria-label="Filter by price range"
                  value={priceBand}
                  onChange={(e) => setPriceBand(e.target.value as PriceBand)}
                  className="w-full rounded-xl bg-charcoal border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
                >
                  <option value="all">All Price Ranges</option>
                  <option value="under-8">Under $8.00</option>
                  <option value="8-to-12">$8.00 – $12.00</option>
                  <option value="over-12">Over $12.00</option>
                </select>
              </div>
            </div>

            {/* Max Price Slider */}
            <div className="md:col-span-2 flex flex-col justify-center rounded-xl bg-charcoal border border-white/10 px-3.5 py-1.5">
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>Max Price</span>
                <span className="font-mono text-flame font-semibold">
                  {formatPrice(effectiveMaxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={Math.max(20, highestCatalogPrice)}
                step={0.5}
                value={effectiveMaxPrice}
                onChange={(e) => setMaxPriceLimit(Number(e.target.value))}
                aria-label="Maximum price filter"
                className="w-full accent-flame h-1.5 mt-1 cursor-pointer"
              />
            </div>

            {/* Sort */}
            <div className="md:col-span-3 flex items-center gap-2">
              <div className="relative flex-1">
                <SlidersHorizontal className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  aria-label="Sort menu items"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full rounded-xl bg-charcoal border border-white/10 pl-10 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
                >
                  <option value="popularity">Sort: Popularity (Demo)</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Counter + Available Toggle + Clear */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
            <div className="flex items-center gap-4">
              <span>
                Showing <strong className="text-white font-mono">{filteredProducts.length}</strong>{' '}
                of <strong className="text-white font-mono">{products.length}</strong> items
              </span>
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="rounded border-white/20 bg-charcoal accent-flame"
                />
                <span className="text-cream/85">Available only</span>
              </label>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 text-flame hover:text-flame-hover font-semibold uppercase tracking-wider"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="py-12 sm:py-16 bg-obsidian min-h-[50vh]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl bg-charcoal border border-white/10 p-12 text-center max-w-xl mx-auto">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-obsidian border border-white/10 flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-flame" />
              </div>
              <h2 className="font-display text-3xl font-bold uppercase text-white">
                No Matching Dishes
              </h2>
              <p className="text-sm text-muted mt-2">
                No items matched your current search or filter combination. Reset your filters to
                browse the full 30-item menu.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-flame px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  badge={product.bestseller ? 'Best Seller' : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
