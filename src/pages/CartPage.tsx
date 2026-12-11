import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PageMeta } from '../components/PageMeta';
import { formatPrice } from '../utils/formatters';

export const CartPage: React.FC = () => {
  const {
    cartDetailedItems,
    cartCount,
    cartSubtotal,
    hasUnavailableCartItems,
    getDeliveryFee,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    settings,
  } = useStore();

  const deliveryFee = getDeliveryFee('delivery');
  const total = cartSubtotal + deliveryFee;

  return (
    <>
      <PageMeta
        title={`Your Bag (${cartCount}) — ${settings.name}`}
        description="Review your selected items, adjust quantities, and proceed to demo checkout."
      />

      <section className="py-12 sm:py-16 bg-obsidian min-h-[75vh]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
                Order Review
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white mt-1">
                Your Shopping Bag ({cartCount})
              </h1>
            </div>
            {cartDetailedItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear Bag
              </button>
            )}
          </div>

          {cartDetailedItems.length === 0 ? (
            <div className="mt-12 rounded-3xl bg-charcoal border border-white/10 p-12 text-center max-w-xl mx-auto">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-obsidian border border-white/10 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-flame" />
              </div>
              <h2 className="font-display text-3xl font-bold uppercase text-white">
                Nothing In Your Bag Yet
              </h2>
              <p className="text-sm text-muted mt-2">
                Add gourmet smash burgers, loaded fries, wraps, or milkshakes from our 30-item
                menu.
              </p>
              <Link
                to="/menu"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-flame px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
              >
                Explore Menu
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Items */}
              <div className="lg:col-span-8 space-y-4">
                {cartDetailedItems.map(({ item, product }) => (
                  <div
                    key={product.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl bg-charcoal border border-white/[0.08] p-4"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-24 w-24 rounded-xl object-cover shrink-0 bg-obsidian"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-flame">
                        {product.category}
                      </span>
                      <h3 className="font-display text-2xl font-bold uppercase text-white flex items-center gap-2 flex-wrap">
                        <span>{product.name}</span>
                        {!product.available && (
                          <span className="rounded-full bg-red-600/90 px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-white">
                            Sold Out
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-muted line-clamp-1 mt-0.5">
                        {product.description}
                      </p>
                      {item.notes && (
                        <p className="text-xs text-flame mt-1">Kitchen note: {item.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10">
                      <div className="inline-flex items-center rounded-xl bg-obsidian border border-white/10">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                          aria-label={`Decrease ${product.name} quantity`}
                          className="h-9 w-9 flex items-center justify-center text-white hover:text-flame transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-9 text-center font-mono text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                          aria-label={`Increase ${product.name} quantity`}
                          className="h-9 w-9 flex items-center justify-center text-white hover:text-flame transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-right min-w-[78px]">
                        <p className="font-mono text-base font-bold text-white">
                          {formatPrice(product.price * item.quantity)}
                        </p>
                        <p className="font-mono text-[11px] text-muted">
                          {formatPrice(product.price)} ea
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-2 text-muted hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <aside className="lg:col-span-4 rounded-3xl bg-charcoal border border-white/10 p-6 sm:p-7 space-y-5 sticky top-28">
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm border-y border-white/10 py-4">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal ({cartCount} items)</span>
                    <span className="font-mono text-white">{formatPrice(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Standard Delivery</span>
                    <span className="font-mono text-white">
                      {deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
                    </span>
                  </div>
                  <p className="text-xs text-muted/80">
                    Pickup orders always have $0.00 delivery fee. Free delivery on orders over{' '}
                    {formatPrice(settings.freeDeliveryThreshold)}.
                  </p>
                </div>

                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-white">Estimated Total</span>
                  <span className="font-mono text-2xl font-bold text-flame">
                    {formatPrice(total)}
                  </span>
                </div>

                {hasUnavailableCartItems && (
                  <p className="rounded-xl bg-red-500/15 border border-red-500/35 p-3 text-xs text-red-300">
                    Remove sold-out items from your bag before proceeding to checkout.
                  </p>
                )}

                <Link
                  to="/checkout"
                  aria-disabled={hasUnavailableCartItems}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider transition-colors ${
                    hasUnavailableCartItems
                      ? 'bg-surface-2 text-muted pointer-events-none'
                      : 'bg-flame text-obsidian hover:bg-flame-hover'
                  }`}
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/menu"
                  className="w-full inline-flex items-center justify-center rounded-xl border border-white/15 bg-obsidian px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:border-flame/50 transition-colors"
                >
                  Continue Adding Items
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
