import React from 'react';
import { Flame, Plus, Eye } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/formatters';

interface ProductCardProps {
  product: Product;
  badge?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, badge }) => {
  const { addToCart, setSelectedProduct } = useStore();

  return (
    <article className="group relative flex flex-col rounded-2xl bg-charcoal border border-white/[0.07] overflow-hidden transition-all duration-300 hover:border-flame/45 hover:-translate-y-1 hover:shadow-card">
      {/* Image area */}
      <button
        type="button"
        onClick={() => setSelectedProduct(product)}
        className="relative aspect-square w-full overflow-hidden bg-obsidian text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-flame"
        aria-label={`View details for ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            !product.available ? 'opacity-45 grayscale' : ''
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-black/25 opacity-80" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-obsidian/80 backdrop-blur-md text-cream border border-white/10">
            {product.category}
          </span>

          {!product.available ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-600/90 text-white">
              Sold Out
            </span>
          ) : badge ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-flame text-obsidian">
              <Flame className="w-3 h-3 fill-obsidian" />
              {badge}
            </span>
          ) : product.spiceLevel && product.spiceLevel !== 'Mild' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-obsidian/85 text-flame border border-flame/40">
              {product.spiceLevel}
            </span>
          ) : null}
        </div>

        {/* Hover quick-view pill */}
        <div className="absolute bottom-3 right-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-obsidian/90 backdrop-blur-md text-xs font-medium text-white border border-white/15">
            <Eye className="w-3.5 h-3.5 text-flame" />
            Quick View
          </span>
        </div>
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white group-hover:text-flame transition-colors leading-tight">
            <button
              type="button"
              onClick={() => setSelectedProduct(product)}
              className="text-left focus:outline-none"
            >
              {product.name}
            </button>
          </h3>
          <span className="font-mono text-base font-semibold text-flame shrink-0 pt-0.5">
            {formatPrice(product.price)}
          </span>
        </div>

        <p className="mt-2 text-sm text-muted leading-relaxed line-clamp-2 flex-1">
          {product.description}
        </p>

        {/* Meta & Action */}
        <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
          <div className="text-xs text-muted/90 flex items-center gap-2">
            {product.calories ? <span>{product.calories} kcal</span> : <span>Craft Kitchen</span>}
            {product.prepTime && (
              <>
                <span aria-hidden="true">·</span>
                <span>{product.prepTime}</span>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={!product.available}
            onClick={() => addToCart(product.id, 1)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
              product.available
                ? 'bg-flame text-obsidian hover:bg-flame-hover active:scale-95 shadow-sm'
                : 'bg-surface-2 text-muted cursor-not-allowed'
            }`}
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            {product.available ? 'Add to Cart' : 'Unavailable'}
          </button>
        </div>
      </div>
    </article>
  );
};
