import React, { useEffect, useState } from 'react';
import { Clock, Flame, Minus, Plus, ShieldAlert, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/formatters';

export const ProductModal: React.FC = () => {
  const { selectedProduct, setSelectedProduct, addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setQuantity(1);
    setNotes('');
  }, [selectedProduct]);

  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProduct, setSelectedProduct]);

  if (!selectedProduct) return null;

  const handleAdd = () => {
    addToCart(selectedProduct.id, quantity, notes.trim() || undefined);
    setSelectedProduct(null);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={() => setSelectedProduct(null)}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl bg-charcoal border border-white/10 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setSelectedProduct(null)}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 h-9 w-9 rounded-full bg-obsidian/85 text-white hover:text-flame border border-white/15 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image */}
        <div className="relative aspect-square md:aspect-auto bg-obsidian">
          <img
            src={selectedProduct.image}
            alt={selectedProduct.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-obsidian/85 text-cream border border-white/10">
              {selectedProduct.category}
            </span>
            {!selectedProduct.available && (
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-600 text-white">
                Currently Sold Out
              </span>
            )}
          </div>
        </div>

        {/* Right Details */}
        <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-4 pr-8">
              <h2
                id="product-modal-title"
                className="font-display text-3xl font-extrabold uppercase tracking-wide text-white"
              >
                {selectedProduct.name}
              </h2>
            </div>
            <p className="font-mono text-2xl font-bold text-flame mt-1">
              {formatPrice(selectedProduct.price)}
            </p>

            <p className="mt-4 text-sm text-cream/85 leading-relaxed">
              {selectedProduct.description}
            </p>

            {/* Quick metadata pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {selectedProduct.calories && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 text-xs text-cream border border-white/5">
                  <Flame className="w-3.5 h-3.5 text-flame" />
                  {selectedProduct.calories} kcal
                </span>
              )}
              {selectedProduct.prepTime && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 text-xs text-cream border border-white/5">
                  <Clock className="w-3.5 h-3.5 text-flame" />
                  {selectedProduct.prepTime}
                </span>
              )}
              {selectedProduct.spiceLevel && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-2 text-xs text-cream border border-white/5">
                  Spice: {selectedProduct.spiceLevel}
                </span>
              )}
            </div>

            {selectedProduct.allergens && selectedProduct.allergens.length > 0 && (
              <div className="mt-4 flex items-start gap-2 text-xs text-muted bg-obsidian/60 border border-white/5 rounded-xl p-3">
                <ShieldAlert className="w-4 h-4 text-flame shrink-0 mt-0.5" />
                <span>
                  <strong className="text-cream">Allergens:</strong>{' '}
                  {selectedProduct.allergens.join(', ')}
                </span>
              </div>
            )}

            {/* Kitchen note */}
            <div className="mt-4">
              <label
                htmlFor="modal-item-note"
                className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
              >
                Kitchen Note (Optional)
              </label>
              <input
                id="modal-item-note"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Extra crispy, sauce on the side..."
                className="w-full rounded-xl bg-obsidian border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
              />
            </div>
          </div>

          {/* Quantity + Add CTA */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center justify-between sm:justify-start rounded-xl bg-obsidian border border-white/10 px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="h-8 w-8 rounded-lg flex items-center justify-center text-white hover:bg-surface-2 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-mono text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="h-8 w-8 rounded-lg flex items-center justify-center text-white hover:bg-surface-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!selectedProduct.available}
              onClick={handleAdd}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wider transition-all ${
                selectedProduct.available
                  ? 'bg-flame text-obsidian hover:bg-flame-hover active:scale-[0.98]'
                  : 'bg-surface-2 text-muted cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              {selectedProduct.available
                ? `Add · ${formatPrice(selectedProduct.price * quantity)}`
                : 'Sold Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
