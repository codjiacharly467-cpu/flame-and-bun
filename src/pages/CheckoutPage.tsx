import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Info, ShoppingBag, Store, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FulfillmentMethod } from '../types';
import { PageMeta } from '../components/PageMeta';
import { formatPrice, isValidEmail } from '../utils/formatters';

interface CheckoutErrors {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  deliveryAddress?: string;
}

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    isLiveBackend,
    cartDetailedItems,
    cartCount,
    cartSubtotal,
    hasUnavailableCartItems,
    removeFromCart,
    getDeliveryFee,
    placeOrder,
    settings,
  } = useStore();

  const [method, setMethod] = useState<FulfillmentMethod>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deliveryFee = getDeliveryFee(method);
  const total = cartSubtotal + deliveryFee;

  const validate = (): CheckoutErrors => {
    const next: CheckoutErrors = {};
    if (customerName.trim().length < 2) next.customerName = 'Full name is required.';
    if (!isValidEmail(customerEmail)) next.customerEmail = 'Enter a valid email address.';
    if (customerPhone.trim().replace(/\D/g, '').length < 7)
      next.customerPhone = 'Enter a valid phone number.';
    if (method === 'delivery' && deliveryAddress.trim().length < 6)
      next.deliveryAddress = 'Please provide a complete delivery street address.';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasUnavailableCartItems || isSubmitting) return;
    setSubmitError('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const result = await placeOrder({
        customerName,
        customerEmail,
        customerPhone,
        method,
        deliveryAddress,
        instructions,
      });
      if (result.order) {
        navigate(`/order-confirmation/${result.order.id}`);
      } else if (result.error) {
        setSubmitError(result.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cartDetailedItems.length === 0) {
    return (
      <>
        <PageMeta title={`Checkout — ${settings.name}`} description="Demo checkout page." />
        <section className="py-20 bg-obsidian min-h-[70vh] flex items-center justify-center px-4">
          <div className="rounded-3xl bg-charcoal border border-white/10 p-10 text-center max-w-md w-full space-y-4">
            <ShoppingBag className="w-10 h-10 text-flame mx-auto" />
            <h1 className="font-display text-3xl font-bold uppercase text-white">
              Your Bag Is Empty
            </h1>
            <p className="text-sm text-muted">
              Add at least one menu item before proceeding to checkout.
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center justify-center rounded-xl bg-flame px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian"
            >
              Browse Menu
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title={`${isLiveBackend ? 'Checkout' : 'Demo Checkout'} — ${settings.name}`}
        description={
          isLiveBackend
            ? `Complete your order at ${settings.name}.`
            : 'Complete your simulated demo order at FLAME & BUN.'
        }
      />

      <section className="py-12 sm:py-16 bg-obsidian min-h-[80vh]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted hover:text-flame transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Bag
          </Link>

          {/* Demo Mode Banner (only shown when no live backend is configured) */}
          {!isLiveBackend && (
            <div className="mb-8 rounded-2xl bg-flame/10 border border-flame/35 p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-flame shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-cream/90">
                <strong className="text-white">Simulated Demo Checkout:</strong> No payment is
                processed and no real restaurant order is transmitted. Placed orders are saved locally
                and appear immediately inside the{' '}
                <Link to="/admin/dashboard" className="text-flame underline font-semibold">
                  Demo Admin Dashboard
                </Link>
                .
              </div>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl bg-red-500/10 border border-red-500/35 p-4 flex items-start gap-3 text-xs sm:text-sm text-red-300"
            >
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* Fulfillment Method */}
              <div className="rounded-3xl bg-charcoal border border-white/[0.08] p-6 sm:p-7 space-y-4">
                <h1 className="font-display text-3xl font-bold uppercase text-white">
                  1. Fulfillment Method
                </h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMethod('delivery')}
                    className={`rounded-2xl border p-4 text-left transition-all flex items-start gap-3 ${
                      method === 'delivery'
                        ? 'border-flame bg-flame/10'
                        : 'border-white/10 bg-obsidian hover:border-white/25'
                    }`}
                  >
                    <Truck
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        method === 'delivery' ? 'text-flame' : 'text-muted'
                      }`}
                    />
                    <div>
                      <p className="font-bold text-sm text-white">Local Delivery</p>
                      <p className="text-xs text-muted mt-0.5">
                        {cartSubtotal >= settings.freeDeliveryThreshold
                          ? 'Free (threshold met)'
                          : `${formatPrice(settings.deliveryFee)} fee`}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('pickup')}
                    className={`rounded-2xl border p-4 text-left transition-all flex items-start gap-3 ${
                      method === 'pickup'
                        ? 'border-flame bg-flame/10'
                        : 'border-white/10 bg-obsidian hover:border-white/25'
                    }`}
                  >
                    <Store
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        method === 'pickup' ? 'text-flame' : 'text-muted'
                      }`}
                    />
                    <div>
                      <p className="font-bold text-sm text-white">Counter Pickup</p>
                      <p className="text-xs text-muted mt-0.5">Ready in ~12 mins · $0.00 fee</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Customer Info */}
              <div className="rounded-3xl bg-charcoal border border-white/[0.08] p-6 sm:p-7 space-y-5">
                <h2 className="font-display text-3xl font-bold uppercase text-white">
                  2. Customer Details
                </h2>

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.customerName)
                        setErrors((prev) => ({ ...prev, customerName: undefined }));
                    }}
                    placeholder="Alex Morgan"
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                  />
                  {errors.customerName && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                    >
                      Email Address *
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => {
                        setCustomerEmail(e.target.value);
                        if (errors.customerEmail)
                          setErrors((prev) => ({ ...prev, customerEmail: undefined }));
                      }}
                      placeholder="alex@example.com"
                      className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                    />
                    {errors.customerEmail && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.customerEmail}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (errors.customerPhone)
                          setErrors((prev) => ({ ...prev, customerPhone: undefined }));
                      }}
                      placeholder="(555) 123-4567"
                      className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                    />
                    {errors.customerPhone && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.customerPhone}</p>
                    )}
                  </div>
                </div>

                {method === 'delivery' && (
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                    >
                      Delivery Address *
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => {
                        setDeliveryAddress(e.target.value);
                        if (errors.deliveryAddress)
                          setErrors((prev) => ({ ...prev, deliveryAddress: undefined }));
                      }}
                      placeholder="742 Mercer Ave, Apt 4B, Austin, TX"
                      className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                    />
                    {errors.deliveryAddress && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.deliveryAddress}</p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-instructions"
                    className="block text-xs font-bold uppercase tracking-wider text-cream mb-2"
                  >
                    Kitchen / Delivery Instructions (Optional)
                  </label>
                  <textarea
                    id="checkout-instructions"
                    rows={3}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Gate code, extra napkins, sauce preferences..."
                    className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                  />
                </div>
              </div>
            </div>

            {/* Right Summary */}
            <aside className="lg:col-span-5">
              <div className="rounded-3xl bg-charcoal border border-white/10 p-6 sm:p-7 space-y-5 sticky top-28">
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  Order Summary ({cartCount})
                </h2>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {cartDetailedItems.map(({ item, product }) => (
                    <div key={product.id} className="flex items-center gap-3 text-sm">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-12 w-12 rounded-lg object-cover shrink-0 bg-obsidian"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white truncate">
                          {item.quantity}× {product.name}
                        </p>
                        {!product.available && (
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-bold uppercase text-red-400">
                              Sold Out
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              className="text-[10px] underline text-cream hover:text-flame"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                        {item.notes && (
                          <p className="text-[11px] text-flame truncate">{item.notes}</p>
                        )}
                      </div>
                      <span className="font-mono text-white shrink-0">
                        {formatPrice(product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 text-sm border-y border-white/10 py-4">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span className="font-mono text-white">{formatPrice(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>{method === 'delivery' ? 'Delivery Fee' : 'Pickup Fee'}</span>
                    <span className="font-mono text-white">
                      {deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-white">
                    {isLiveBackend ? 'Total Due' : 'Total Due (Demo)'}
                  </span>
                  <span className="font-mono text-3xl font-bold text-flame">
                    {formatPrice(total)}
                  </span>
                </div>

                {hasUnavailableCartItems && (
                  <p className="rounded-xl bg-red-500/15 border border-red-500/35 p-3 text-xs text-red-300">
                    One or more items in your summary became unavailable. Remove them above to
                    complete checkout.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || hasUnavailableCartItems}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-flame px-6 py-4 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isSubmitting
                    ? 'Sending Order...'
                    : isLiveBackend
                      ? 'Confirm & Place Order'
                      : 'Place Simulated Demo Order'}
                </button>
              </div>
            </aside>
          </form>
        </div>
      </section>
    </>
  );
};
