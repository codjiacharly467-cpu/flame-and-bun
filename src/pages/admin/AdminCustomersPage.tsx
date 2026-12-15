import React, { useEffect, useMemo, useState } from 'react';
import { Mail, MapPin, Phone, Search, ShoppingBag, Users, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CustomerRecord, Order } from '../../types';
import { PageMeta } from '../../components/PageMeta';
import { formatDateTime, formatPrice, formatShortDate } from '../../utils/formatters';

interface EnrichedCustomer {
  customer: CustomerRecord;
  orders: Order[];
  totalSpent: number;
}

export const AdminCustomersPage: React.FC = () => {
  const { customers, orders, settings, isLiveBackend } = useStore();
  const [search, setSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const enrichedCustomers = useMemo<EnrichedCustomer[]>(() => {
    return customers.map((customer) => {
      const custOrders = orders.filter(
        (o) => o.customerEmail.toLowerCase() === customer.email.toLowerCase()
      );
      const totalSpent = custOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.total, 0);
      return { customer, orders: custOrders, totalSpent };
    });
  }, [customers, orders]);

  const selected = useMemo(
    () =>
      selectedCustomerId
        ? enrichedCustomers.find((e) => e.customer.id === selectedCustomerId) || null
        : null,
    [enrichedCustomers, selectedCustomerId]
  );

  useEffect(() => {
    if (!selectedCustomerId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCustomerId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCustomerId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enrichedCustomers;
    return enrichedCustomers.filter(
      ({ customer }) =>
        customer.name.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.phone.toLowerCase().includes(q)
    );
  }, [enrichedCustomers, search]);

  return (
    <>
      <PageMeta
        title={`Customers — ${settings.name} Admin`}
        description="Customer directory and order history."
        noIndex
      />

      <div className="space-y-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Customer Directory ({customers.length})
          </h1>
          <p className="text-sm text-muted mt-1">
            {isLiveBackend
              ? 'Inspect customer contact details and complete order history.'
              : 'Inspect customer contact details and complete order history (seeded + live checkouts).'}
          </p>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, email, or phone..."
            aria-label="Search customers"
            className="w-full rounded-xl bg-charcoal border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-muted focus:outline-none focus:border-flame"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-charcoal border border-white/10 p-12 text-center">
            <Users className="w-10 h-10 text-muted mx-auto mb-3" />
            <p className="font-display text-2xl font-bold uppercase text-white">
              No Customers Found
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-charcoal border border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-obsidian/80 text-[11px] uppercase tracking-wider text-muted border-b border-white/10">
                  <tr>
                    <th className="py-3.5 px-5">Customer</th>
                    <th className="py-3.5 px-5">Contact</th>
                    <th className="py-3.5 px-5">Orders</th>
                    <th className="py-3.5 px-5">Total Spend</th>
                    <th className="py-3.5 px-5">Joined</th>
                    <th className="py-3.5 px-5 text-right">History</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filtered.map((entry) => (
                    <tr key={entry.customer.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-white">{entry.customer.name}</p>
                        {entry.customer.defaultAddress && (
                          <p className="text-xs text-muted truncate max-w-xs">
                            {entry.customer.defaultAddress}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs">
                        <p className="text-cream">{entry.customer.email}</p>
                        <p className="text-muted">{entry.customer.phone}</p>
                      </td>
                      <td className="py-3.5 px-5 font-mono text-white">{entry.orders.length}</td>
                      <td className="py-3.5 px-5 font-mono font-semibold text-flame">
                        {formatPrice(entry.totalSpent)}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-muted">
                        {formatShortDate(entry.customer.joinedAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomerId(entry.customer.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-obsidian px-3 py-1.5 text-xs font-semibold text-cream hover:border-flame/50 hover:text-flame transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          View Orders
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

      {/* Customer History Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-customer-modal-title"
          onClick={() => setSelectedCustomerId(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-charcoal border border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-flame">
                  {isLiveBackend ? 'Customer Profile' : 'Demo Customer Profile'}
                </span>
                <h2
                  id="admin-customer-modal-title"
                  className="font-display text-3xl font-extrabold uppercase text-white mt-0.5"
                >
                  {selected.customer.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                aria-label="Close customer profile"
                className="h-9 w-9 rounded-full bg-obsidian border border-white/10 flex items-center justify-center text-muted hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-obsidian border border-white/10 p-4 space-y-2 text-xs">
              <p className="flex items-center gap-2 text-cream">
                <Mail className="w-3.5 h-3.5 text-flame" />
                {selected.customer.email}
              </p>
              <p className="flex items-center gap-2 text-cream">
                <Phone className="w-3.5 h-3.5 text-flame" />
                {selected.customer.phone}
              </p>
              {selected.customer.defaultAddress && (
                <p className="flex items-center gap-2 text-muted">
                  <MapPin className="w-3.5 h-3.5 text-flame" />
                  {selected.customer.defaultAddress}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-muted">
                  Order History ({selected.orders.length})
                </span>
                <span className="font-mono font-bold text-flame">
                  Total: {formatPrice(selected.totalSpent)}
                </span>
              </div>

              {selected.orders.length === 0 ? (
                <p className="text-xs text-muted py-4 text-center">No orders recorded yet.</p>
              ) : (
                selected.orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl bg-obsidian/70 border border-white/[0.06] p-3.5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-flame">{order.id}</span>
                      <span className="rounded-full bg-charcoal border border-white/10 px-2.5 py-0.5 text-[11px] text-cream">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-muted">{formatDateTime(order.createdAt)}</p>
                    <p className="text-cream">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </p>
                    <p className="font-mono font-semibold text-white pt-1">
                      Total: {formatPrice(order.total)} ({order.method})
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
