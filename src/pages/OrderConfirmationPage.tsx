import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Info, MapPin, ShieldCheck, Store } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PageMeta } from '../components/PageMeta';
import { formatDateTime, formatPrice } from '../utils/formatters';

export const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { getOrderById, settings, isLiveBackend } = useStore();
  const order = orderId ? getOrderById(orderId) : undefined;

  if (!order) {
    return (
      <>
        <PageMeta title={`Order Not Found — ${settings.name}`} description="Order lookup" />
        <section className="py-20 bg-obsidian min-h-[70vh] flex items-center justify-center px-4">
          <div className="rounded-3xl bg-charcoal border border-white/10 p-10 text-center max-w-md w-full space-y-4">
            <h1 className="font-display text-3xl font-bold uppercase text-white">
              Order Not Found
            </h1>
            <p className="text-sm text-muted">
              We couldn&apos;t find receipt <span className="font-mono text-white">{orderId}</span>{' '}
              on this device.
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center justify-center rounded-xl bg-flame px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian"
            >
              Return to Menu
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title={`Order ${order.id} Confirmed — ${settings.name}`}
        description="Order confirmation receipt."
      />

      <section className="py-14 sm:py-20 bg-obsidian min-h-[80vh]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-3xl bg-charcoal border border-white/10 p-7 sm:p-10 space-y-7 shadow-card">
            {/* Header */}
            <div className="text-center space-y-3">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9 text-emerald-400" />
              </div>
              <span className="inline-block rounded-full bg-flame/15 border border-flame/35 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-flame">
                {order.isDemoOrder ? 'Simulated Demo Confirmation' : 'Order Confirmed'}
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white">
                Thanks, {order.customerName}!
              </h1>
              <p className="text-sm text-muted">
                Order <span className="font-mono text-white font-semibold">{order.id}</span> ·{' '}
                {formatDateTime(order.createdAt)}
              </p>
            </div>

            {/* Mode Notice */}
            {order.isDemoOrder ? (
              <div className="rounded-2xl bg-obsidian border border-flame/30 p-4 flex items-start gap-3 text-xs text-cream/90">
                <Info className="w-4 h-4 text-flame shrink-0 mt-0.5" />
                <span>
                  This is a simulated demonstration order saved in your browser&apos;s{' '}
                  <code className="text-flame">localStorage</code>. No payment was charged and no
                  external restaurant kitchen received this ticket. You can manage its status in{' '}
                  <Link to="/admin/orders" className="text-flame underline font-semibold">
                    Admin Orders
                  </Link>
                  .
                </span>
              </div>
            ) : (
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-start gap-3 text-xs text-emerald-100/90">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Your order has been transmitted directly to the{' '}
                  <strong className="text-white">{settings.name}</strong> kitchen. Keep your order
                  number <span className="font-mono font-bold text-white">{order.id}</span> handy
                  for pickup or delivery updates.
                </span>
              </div>
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-2xl bg-obsidian/70 border border-white/[0.06] p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                  {order.method === 'delivery' ? (
                    <MapPin className="w-3.5 h-3.5 text-flame" />
                  ) : (
                    <Store className="w-3.5 h-3.5 text-flame" />
                  )}
                  Fulfillment
                </p>
                <p className="font-semibold text-white capitalize">{order.method}</p>
                <p className="text-xs text-muted">
                  {order.method === 'delivery'
                    ? order.deliveryAddress
                    : settings.address}
                </p>
              </div>

              <div className="rounded-2xl bg-obsidian/70 border border-white/[0.06] p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-flame" />
                  Current Status
                </p>
                <p className="font-semibold text-flame">{order.status}</p>
                <p className="text-xs text-muted">
                  Contact: {order.customerEmail} · {order.customerPhone}
                </p>
              </div>
            </div>

            {order.instructions && (
              <div className="rounded-2xl bg-obsidian/70 border border-white/[0.06] p-4 text-xs">
                <span className="font-bold uppercase tracking-wider text-muted">
                  Instructions:{' '}
                </span>
                <span className="text-cream">{order.instructions}</span>
              </div>
            )}

            {/* Itemized Receipt */}
            <div className="space-y-3 border-t border-white/10 pt-5">
              <h2 className="font-display text-2xl font-bold uppercase text-white">Items</h2>
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 text-sm py-1.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-11 w-11 rounded-lg object-cover bg-obsidian shrink-0"
                    />
                    <span className="text-cream truncate">
                      <strong className="font-mono text-flame">{item.quantity}×</strong>{' '}
                      {item.name}
                    </span>
                  </div>
                  <span className="font-mono text-white shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}

              <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Delivery Fee</span>
                  <span className="font-mono text-white">
                    {order.deliveryFee === 0 ? 'Free' : formatPrice(order.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold text-white pt-1">
                  <span>{order.isDemoOrder ? 'Total (Demo)' : 'Total'}</span>
                  <span className="font-mono text-flame">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="rounded-2xl bg-obsidian/70 border border-white/[0.06] p-5 space-y-3">
              <h2 className="font-display text-xl font-bold uppercase text-white">Next Steps</h2>
              {order.isDemoOrder ? (
                <ol className="space-y-2 text-xs text-cream/85 list-decimal list-inside">
                  <li>
                    Your demonstration receipt (
                    <span className="font-mono text-white">{order.id}</span>) is persisted in local
                    browser storage and remains available on page refresh.
                  </li>
                  <li>
                    Open the <strong className="text-white">Admin Demo Console</strong> to
                    transition this ticket through Preparing, Ready, or Completed.
                  </li>
                  <li>
                    Return to the menu anytime to test additional filters, cart calculations, or
                    catalog edits.
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2 text-xs text-cream/85 list-decimal list-inside">
                  <li>
                    Our kitchen team has received ticket{' '}
                    <span className="font-mono text-white">{order.id}</span> and will begin
                    preparing your order shortly.
                  </li>
                  <li>
                    We may reach out to{' '}
                    <strong className="text-white">{order.customerPhone}</strong> if we need any
                    clarification for your {order.method}.
                  </li>
                  <li>
                    Need help with your order? Contact us at{' '}
                    <strong className="text-white">{settings.phone}</strong>.
                  </li>
                </ol>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/menu"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-flame px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
              >
                Order More Food
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!isLiveBackend && (
                <Link
                  to="/admin/orders"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-obsidian px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:border-flame/50 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-flame" />
                  Track in Admin Demo
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
