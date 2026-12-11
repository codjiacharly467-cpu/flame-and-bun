import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/formatters';

export const CartDrawer: React.FC = () => {
  const {
    cartOpen,
    setCartOpen,
    cartDetailedItems,
    cartCount,
    cartSubtotal,
    hasUnavailableCartItems,
    getDeliveryFee,
    updateCartQuantity,
    removeFromCart,
    settings,
  } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const estimatedDeliveryFee = getDeliveryFee('delivery');
  const remainingForFree = Math.max(0, settings.freeDeliveryThreshold - cartSubtotal);
  const progressPct = Math.min(100, (cartSubtotal / settings.freeDeliveryThreshold) * 100);

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={() => setCartOpen(false)}
    >
      <div
        className="w-full max-w-md bg-charcoal border-l border-white/10 h-full flex flex-col shadow-2xl animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-flame" />
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
              Your Order ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="h-9 w-9 rounded-full bg-surface-2 hover:bg-surface-3 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free delivery progress bar */}
        {cartDetailedItems.length > 0 && (
          <div className="px-6 py-3 bg-obsidian/70 border-b border-white/5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              {remainingForFree > 0 ? (
                <span className="text-cream/90">
                  Add <strong className="text-flame">{formatPrice(remainingForFree)}</strong> for
                  free delivery
                </span>
              ) : (
                <span className="text-emerald-400 font-semibold">
                  You unlocked free demo delivery!
                </span>
              )}
              <span className="font-mono text-muted">
                {formatPrice(settings.freeDeliveryThreshold)}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-surface-2 overflow-hidden">
              <div
                className="h-full bg-flame transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cartDetailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="h-16 w-16 rounded-2xl bg-surface-2 border border-white/10 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-muted" />
              </div>
              <h3 className="font-display text-2xl font-bold uppercase text-white">
                Your bag is empty
              </h3>
              <p className="text-sm text-muted mt-2 max-w-xs">
                Craving a Double Smash or Crispy Chicken? Explore our 30-item craft menu to build
                your order.
              </p>
              <Link
                to="/menu"
                onClick={() => setCartOpen(false)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-flame px-5 py-3 text-sm font-bold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
              >
                Browse Menu
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            cartDetailedItems.map(({ item, product }) => (
              <div
                key={product.id}
                className="flex gap-3.5 rounded-2xl bg-obsidian/70 border border-white/[0.06] p-3"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-20 w-20 rounded-xl object-cover shrink-0 bg-surface-1"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-white truncate">
                        {product.name}
                        {!product.available && (
                          <span className="ml-2 inline-block rounded bg-red-600/90 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                            Sold Out
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-muted">{formatPrice(product.price)} each</p>
                      {item.notes && (
                        <p className="text-[11px] text-flame/90 mt-0.5 truncate">
                          Note: {item.notes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="text-muted hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg bg-surface-2 border border-white/10">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                        aria-label={`Decrease ${product.name} quantity`}
                        className="h-7 w-7 flex items-center justify-center text-white hover:text-flame transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                        aria-label={`Increase ${product.name} quantity`}
                        className="h-7 w-7 flex items-center justify-center text-white hover:text-flame transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-semibold text-white">
                      {formatPrice(product.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartDetailedItems.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-obsidian/90 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-mono text-white">{formatPrice(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Est. Delivery (Free for Pickup)</span>
                <span className="font-mono text-white">
                  {estimatedDeliveryFee === 0 ? 'Free' : formatPrice(estimatedDeliveryFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between text-base font-bold text-white">
                <span>Estimated Total</span>
                <span className="font-mono text-flame">
                  {formatPrice(cartSubtotal + estimatedDeliveryFee)}
                </span>
              </div>
            </div>

            {hasUnavailableCartItems && (
              <p className="rounded-xl bg-red-500/15 border border-red-500/35 px-3 py-2 text-xs text-red-300">
                One or more items in your bag are currently sold out. Remove them before checkout.
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-surface-2 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white hover:border-flame/50 transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={() => setCartOpen(false)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                  hasUnavailableCartItems
                    ? 'bg-surface-2 text-muted pointer-events-none'
                    : 'bg-flame text-obsidian hover:bg-flame-hover'
                }`}
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
