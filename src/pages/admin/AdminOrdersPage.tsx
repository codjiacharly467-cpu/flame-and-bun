import React, { useEffect, useMemo, useState } from 'react';
import { Eye, RefreshCw, Search, ShoppingCart, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OrderStatus } from '../../types';
import { PageMeta } from '../../components/PageMeta';
import { formatDateTime, formatPrice } from '../../utils/formatters';

type OrderSort = 'newest' | 'oldest' | 'total-desc' | 'total-asc';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for pickup',
  'Out for delivery',
  'Completed',
  'Cancelled',
];

function getStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    case 'Confirmed':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
    case 'Preparing':
      return 'bg-flame/20 text-flame border-flame/40';
    case 'Ready for pickup':
    case 'Out for delivery':
      return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35';
    case 'Completed':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    case 'Cancelled':
      return 'bg-red-500/15 text-red-300 border-red-500/35';
  }
}

export const AdminOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus, settings, isLiveBackend, isSyncingAdmin, refreshAdminData } =
    useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [sortBy, setSortBy] = useState<OrderSort>('newest');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder = useMemo(
    () => (selectedOrderId ? orders.find((o) => o.id === selectedOrderId) || null : null),
    [orders, selectedOrderId]
  );

  useEffect(() => {
    if (!selectedOrderId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedOrderId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedOrderId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (
        q &&
        !order.id.toLowerCase().includes(q) &&
        !order.customerName.toLowerCase().includes(q) &&
        !order.customerEmail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'total-desc':
          return b.total - a.total;
        case 'total-asc':
          return a.total - b.total;
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [orders, search, sortBy, statusFilter]);

  return (
    <>
      <PageMeta
        title={`Order Management — ${settings.name} Admin`}
        description="Track and update simulated customer orders."
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-extrabold uppercase text-white">
              Order Management ({orders.length})
            </h1>
            <p className="text-sm text-muted mt-1">
              {isLiveBackend
                ? 'Live customer orders synchronized in real time via Supabase.'
                : 'Review demo customer orders and transition statuses in real time.'}
            </p>
          </div>
          {isLiveBackend && (
            <button
              type="button"
              onClick={() => void refreshAdminData()}
              disabled={isSyncingAdmin}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-cream hover:border-flame/50 hover:text-flame transition-colors disabled:opacity-60 self-start"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAdmin ? 'animate-spin' : ''}`} />
              {isSyncingAdmin ? 'Syncing...' : 'Refresh Orders'}
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Order ID, customer name, or email..."
              aria-label="Search orders"
              className="w-full rounded-xl bg-charcoal border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-muted focus:outline-none focus:border-flame"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter orders by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | OrderStatus)}
              className="w-full rounded-xl bg-charcoal border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
            >
              <option value="All">All Statuses ({orders.length})</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st} ({orders.filter((o) => o.status === st).length})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <SlidersHorizontal className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Sort orders"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as OrderSort)}
              className="w-full rounded-xl bg-charcoal border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="total-desc">Total: High to Low</option>
              <option value="total-asc">Total: Low to High</option>
            </select>
          </div>

          <div className="md:col-span-1 flex items-center justify-end text-xs text-muted">
            <strong className="text-white font-mono mr-1">{filtered.length}</strong>
          </div>
        </div>

        {/* Orders Table */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-charcoal border border-white/10 p-12 text-center">
            <ShoppingCart className="w-10 h-10 text-muted mx-auto mb-3" />
            <p className="font-display text-2xl font-bold uppercase text-white">
              No Matching Orders
            </p>
            <p className="text-xs text-muted mt-1">
              Try clearing your search or selecting another status filter.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-charcoal border border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-obsidian/80 text-[11px] uppercase tracking-wider text-muted border-b border-white/10">
                  <tr>
                    <th className="py-3.5 px-4">Order ID</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Items</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Update Status</th>
                    <th className="py-3.5 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filtered.map((order) => (
                    <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs font-bold text-flame whitespace-nowrap">
                        {order.id}
                      </td>
                      <td className="py-3.5 px-4 min-w-[160px]">
                        <p className="font-semibold text-white">{order.customerName}</p>
                        <p className="text-xs text-muted">{order.customerPhone}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-cream/90 min-w-[170px]">
                        {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                      </td>
                      <td className="py-3.5 px-4 capitalize text-xs text-cream">
                        {order.method}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-muted whitespace-nowrap">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-white whitespace-nowrap">
                        {formatPrice(order.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Order status for ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none bg-obsidian ${getStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-charcoal text-white">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(order.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-obsidian px-2.5 py-1.5 text-xs font-semibold text-cream hover:border-flame/50 hover:text-flame transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-order-modal-title"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-charcoal border border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-flame">{selectedOrder.id}</span>
                <h2
                  id="admin-order-modal-title"
                  className="font-display text-3xl font-extrabold uppercase text-white"
                >
                  {selectedOrder.customerName}
                </h2>
                <p className="text-xs text-muted">{formatDateTime(selectedOrder.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close order details"
                className="h-9 w-9 rounded-full bg-obsidian border border-white/10 flex items-center justify-center text-muted hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl bg-obsidian p-3.5 border border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">
                Order Status
              </span>
              <select
                aria-label={`Modal status for ${selectedOrder.id}`}
                value={selectedOrder.status}
                onChange={(e) =>
                  updateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)
                }
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold focus:outline-none bg-charcoal ${getStatusBadgeClass(
                  selectedOrder.status
                )}`}
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-charcoal text-white">
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-obsidian p-3.5 border border-white/5 space-y-1">
                <p className="text-muted uppercase font-bold tracking-wider">Contact</p>
                <p className="text-white">{selectedOrder.customerEmail}</p>
                <p className="text-cream">{selectedOrder.customerPhone}</p>
              </div>
              <div className="rounded-xl bg-obsidian p-3.5 border border-white/5 space-y-1">
                <p className="text-muted uppercase font-bold tracking-wider">Fulfillment</p>
                <p className="text-white capitalize font-semibold">{selectedOrder.method}</p>
                <p className="text-cream">
                  {selectedOrder.deliveryAddress || 'Pickup at counter'}
                </p>
              </div>
            </div>

            {selectedOrder.instructions && (
              <div className="rounded-xl bg-obsidian p-3.5 border border-flame/30 text-xs">
                <span className="font-bold uppercase text-flame">Customer Instructions: </span>
                <span className="text-cream">{selectedOrder.instructions}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Ordered Items</p>
              {selectedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 rounded-xl bg-obsidian/70 p-2.5 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <span>
                      <strong className="font-mono text-flame">{item.quantity}×</strong> {item.name}
                    </span>
                  </div>
                  <span className="font-mono text-white">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-mono text-white">{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery Fee</span>
                <span className="font-mono text-white">
                  {selectedOrder.deliveryFee === 0 ? 'Free' : formatPrice(selectedOrder.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-white text-base pt-1">
                <span>Total</span>
                <span className="font-mono text-flame">{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
