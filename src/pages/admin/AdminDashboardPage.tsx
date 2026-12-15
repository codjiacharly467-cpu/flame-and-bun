import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Info,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OrderStatus } from '../../types';
import { PageMeta } from '../../components/PageMeta';
import { formatDateTime, formatPrice } from '../../utils/formatters';

const STATUS_DISTRIBUTION_ORDER: Array<{ status: OrderStatus; color: string }> = [
  { status: 'Pending', color: 'bg-amber-400' },
  { status: 'Confirmed', color: 'bg-sky-400' },
  { status: 'Preparing', color: 'bg-flame' },
  { status: 'Ready for pickup', color: 'bg-indigo-400' },
  { status: 'Out for delivery', color: 'bg-purple-400' },
  { status: 'Completed', color: 'bg-emerald-400' },
  { status: 'Cancelled', color: 'bg-red-500' },
];

export const AdminDashboardPage: React.FC = () => {
  const { orders, products, customers, settings, isLiveBackend, isSyncingAdmin, refreshAdminData } =
    useStore();

  const metrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const completedOrders = orders.filter((o) => o.status === 'Completed').length;
    const avgOrderValue = activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0;
    const availableProducts = products.filter((p) => p.available).length;

    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      completedOrders,
      avgOrderValue,
      totalCustomers: customers.length,
      totalProducts: products.length,
      availableProducts,
    };
  }, [customers.length, orders, products]);

  // Derive daily revenue directly from recorded non-cancelled demo orders
  const dailyRevenueSeries = useMemo(() => {
    const grouped = new Map<string, { label: string; revenue: number; orders: number }>();

    const sorted = [...orders]
      .filter((o) => o.status !== 'Cancelled')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    sorted.forEach((order) => {
      const date = new Date(order.createdAt);
      const key = Number.isNaN(date.getTime())
        ? order.createdAt.slice(0, 10)
        : date.toISOString().slice(0, 10);
      const label = Number.isNaN(date.getTime())
        ? key
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const prev = grouped.get(key) || { label, revenue: 0, orders: 0 };
      grouped.set(key, {
        label,
        revenue: Number((prev.revenue + order.total).toFixed(2)),
        orders: prev.orders + 1,
      });
    });

    return Array.from(grouped.entries())
      .map(([key, val]) => ({ key, ...val }))
      .slice(-7);
  }, [orders]);

  // Derive order status distribution directly from stored orders
  const statusDistribution = useMemo(() => {
    const total = Math.max(1, orders.length);
    return STATUS_DISTRIBUTION_ORDER.map(({ status, color }) => {
      const count = orders.filter((o) => o.status === status).length;
      const pct = Math.round((count / total) * 100);
      return { status, color, count, pct };
    }).filter((entry) => entry.count > 0);
  }, [orders]);

  // Derive best-selling products strictly from recorded non-cancelled orders
  const bestSellingProducts = useMemo(() => {
    const statsMap = new Map<
      string,
      { productId: string; name: string; image: string; price: number; units: number; revenue: number }
    >();

    orders.forEach((order) => {
      if (order.status === 'Cancelled') return;
      order.items.forEach((item) => {
        const current = statsMap.get(item.productId);
        const liveProduct = products.find((p) => p.id === item.productId);
        const entry = current || {
          productId: item.productId,
          name: liveProduct?.name || item.name,
          image: liveProduct?.image || item.image,
          price: liveProduct?.price ?? item.price,
          units: 0,
          revenue: 0,
        };
        entry.units += item.quantity;
        entry.revenue = Number((entry.revenue + item.price * item.quantity).toFixed(2));
        statsMap.set(item.productId, entry);
      });
    });

    return Array.from(statsMap.values())
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders, products]);

  const maxChartRev = Math.max(1, ...dailyRevenueSeries.map((d) => d.revenue));

  return (
    <>
      <PageMeta
        title={`Admin Dashboard — ${settings.name}`}
        description="Live statistics derived from recorded FLAME & BUN demonstration orders, products, and customers."
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-extrabold uppercase text-white">
              Dashboard Overview
            </h1>
            <p className="text-sm text-muted mt-1">
              {isLiveBackend
                ? 'Live metrics computed directly from your Supabase orders, menu catalog, and customers.'
                : 'All metrics below are computed directly from stored demonstration orders, catalog items, and customer records.'}
            </p>
          </div>
          {isLiveBackend ? (
            <button
              type="button"
              onClick={() => void refreshAdminData()}
              disabled={isSyncingAdmin}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:bg-emerald-500/20 transition-colors disabled:opacity-60 self-start"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAdmin ? 'animate-spin' : ''}`} />
              {isSyncingAdmin ? 'Syncing...' : 'Live Sync'}
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-flame/15 border border-flame/35 px-3.5 py-1.5 text-xs font-semibold text-flame self-start">
              <Info className="w-3.5 h-3.5" />
              Derived Demo Data Only
            </span>
          )}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="rounded-2xl bg-charcoal border border-white/10 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted uppercase tracking-wider font-semibold">
              <span>{isLiveBackend ? 'Revenue' : 'Demo Revenue'}</span>
              <DollarSign className="w-4 h-4 text-flame" />
            </div>
            <p className="font-mono text-2xl font-bold text-white">
              {formatPrice(metrics.totalRevenue)}
            </p>
            <p className="text-[11px] text-emerald-400">Non-cancelled orders</p>
          </div>

          <div className="rounded-2xl bg-charcoal border border-white/10 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted uppercase tracking-wider font-semibold">
              <span>Total Orders</span>
              <ShoppingBag className="w-4 h-4 text-flame" />
            </div>
            <p className="font-mono text-2xl font-bold text-white">{metrics.totalOrders}</p>
            <p className="text-[11px] text-muted">
              {metrics.completedOrders} completed · {metrics.pendingOrders} pending
            </p>
          </div>

          <div className="rounded-2xl bg-charcoal border border-white/10 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted uppercase tracking-wider font-semibold">
              <span>Pending</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="font-mono text-2xl font-bold text-amber-400">{metrics.pendingOrders}</p>
            <p className="text-[11px] text-muted">Awaiting confirmation</p>
          </div>

          <div className="rounded-2xl bg-charcoal border border-white/10 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted uppercase tracking-wider font-semibold">
              <span>Avg. Ticket</span>
              <TrendingUp className="w-4 h-4 text-flame" />
            </div>
            <p className="font-mono text-2xl font-bold text-white">
              {formatPrice(metrics.avgOrderValue)}
            </p>
            <p className="text-[11px] text-muted">Per active order</p>
          </div>

          <div className="rounded-2xl bg-charcoal border border-white/10 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted uppercase tracking-wider font-semibold">
              <span>Customers</span>
              <Users className="w-4 h-4 text-flame" />
            </div>
            <p className="font-mono text-2xl font-bold text-white">{metrics.totalCustomers}</p>
            <p className="text-[11px] text-muted">
              {isLiveBackend ? 'Registered customers' : 'Recorded demo profiles'}
            </p>
          </div>

          <div className="rounded-2xl bg-charcoal border border-white/10 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted uppercase tracking-wider font-semibold">
              <span>Menu Items</span>
              <Package className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="font-mono text-2xl font-bold text-white">{metrics.totalProducts}</p>
            <p className="text-[11px] text-emerald-400">
              {metrics.availableProducts} available now
            </p>
          </div>
        </div>

        {/* Recorded Revenue Chart + Order Status Distribution + Best Sellers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Daily Recorded Revenue Chart */}
          <div className="lg:col-span-7 rounded-2xl bg-charcoal border border-white/10 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  Recorded Revenue By Date
                </h2>
                <p className="text-xs text-muted">
                  {isLiveBackend
                    ? 'Aggregated from non-cancelled customer orders'
                    : 'Aggregated directly from stored non-cancelled demonstration orders'}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-flame bg-flame/10 border border-flame/30 rounded-lg px-2.5 py-1">
                Total: {formatPrice(metrics.totalRevenue)}
              </span>
            </div>

            {dailyRevenueSeries.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-xs text-muted">
                No active orders recorded yet.
              </div>
            ) : (
              <div className="h-56 flex items-end justify-between gap-3 pt-6 px-2 border-b border-white/10 pb-3">
                {dailyRevenueSeries.map((point) => {
                  const heightPct = Math.max(12, Math.round((point.revenue / maxChartRev) * 100));
                  return (
                    <div key={point.key} className="flex-1 flex flex-col items-center gap-2 group">
                      <span className="font-mono text-[11px] text-muted group-hover:text-flame transition-colors">
                        {formatPrice(point.revenue)}
                      </span>
                      <div className="w-full max-w-[56px] h-36 flex items-end rounded-t-lg bg-obsidian/70 overflow-hidden">
                        <div
                          className="w-full rounded-t-lg bg-gradient-to-t from-flame-dark to-flame group-hover:brightness-110 transition-all duration-300"
                          style={{ height: `${heightPct}%` }}
                          title={`${point.label}: ${formatPrice(point.revenue)} (${point.orders} order${point.orders === 1 ? '' : 's'})`}
                        />
                      </div>
                      <div className="text-center">
                        <span className="block text-xs font-semibold text-cream/85">
                          {point.label}
                        </span>
                        <span className="block text-[10px] text-muted font-mono">
                          {point.orders} ord
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Order Status Distribution */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cream">
                  Order Status Distribution
                </h3>
                <span className="text-[11px] text-muted font-mono">
                  {orders.length} total tickets
                </span>
              </div>

              {statusDistribution.length === 0 ? (
                <p className="text-xs text-muted">No orders recorded.</p>
              ) : (
                <>
                  <div className="h-2.5 w-full rounded-full bg-obsidian overflow-hidden flex">
                    {statusDistribution.map((entry) => (
                      <div
                        key={entry.status}
                        className={`${entry.color} h-full transition-all duration-300`}
                        style={{ width: `${entry.pct}%` }}
                        title={`${entry.status}: ${entry.count} (${entry.pct}%)`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                    {statusDistribution.map((entry) => (
                      <div key={entry.status} className="inline-flex items-center gap-1.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${entry.color}`} />
                        <span className="text-cream/85">{entry.status}:</span>
                        <span className="font-mono font-semibold text-white">
                          {entry.count} ({entry.pct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Best Sellers (Derived strictly from recorded orders) */}
          <div className="lg:col-span-5 rounded-2xl bg-charcoal border border-white/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  Best-Selling Items
                </h2>
                <p className="text-xs text-muted">Ranked by recorded order units</p>
              </div>
              <Link
                to="/admin/products"
                className="text-xs font-bold uppercase tracking-wider text-flame hover:underline"
              >
                Manage Menu
              </Link>
            </div>

            {bestSellingProducts.length === 0 ? (
              <div className="py-10 text-center text-xs text-muted">
                No completed or active item sales recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                {bestSellingProducts.map((entry, idx) => (
                  <div
                    key={entry.productId}
                    className="flex items-center gap-3 rounded-xl bg-obsidian/70 border border-white/[0.06] p-2.5"
                  >
                    <span className="font-mono text-xs font-bold text-flame w-5 text-center">
                      #{idx + 1}
                    </span>
                    <img
                      src={entry.image}
                      alt={entry.name}
                      className="h-11 w-11 rounded-lg object-cover shrink-0 bg-charcoal"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{entry.name}</p>
                      <p className="text-[11px] text-muted">
                        Unit price: {formatPrice(entry.price)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-xs font-bold text-white">
                        {entry.units} {entry.units === 1 ? 'unit' : 'units'}
                      </p>
                      <p className="font-mono text-[11px] text-flame">
                        {formatPrice(entry.revenue)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Live sync with storefront checkouts
              </span>
              <Link to="/admin/customers" className="text-flame hover:underline font-semibold">
                View Customers
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="rounded-2xl bg-charcoal border border-white/10 overflow-hidden">
          <div className="p-6 border-b border-white/10 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                {isLiveBackend ? 'Recent Orders' : 'Recent Demo Orders'}
              </h2>
              <p className="text-xs text-muted">
                {isLiveBackend
                  ? 'Latest orders submitted from the storefront'
                  : 'Latest orders placed from the storefront or seeded demo data'}
              </p>
            </div>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1.5 rounded-xl bg-flame px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
            >
              Manage All Orders
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-obsidian/80 text-[11px] uppercase tracking-wider text-muted border-b border-white/10">
                <tr>
                  <th className="py-3.5 px-5">Order ID</th>
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-5">Method</th>
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5">Total</th>
                  <th className="py-3.5 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs font-bold text-flame">
                      {order.id}
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-white">{order.customerName}</p>
                      <p className="text-xs text-muted">{order.customerEmail}</p>
                    </td>
                    <td className="py-3.5 px-5 capitalize text-xs text-cream">{order.method}</td>
                    <td className="py-3.5 px-5 text-xs text-muted">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="py-3.5 px-5 font-mono font-semibold text-white">
                      {formatPrice(order.total)}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="inline-flex items-center rounded-full bg-obsidian border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-cream">
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};
