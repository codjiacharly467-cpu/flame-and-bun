import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../BrandLogo';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Menu & Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/settings', label: 'Restaurant Settings', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const { adminUser, logoutAdmin, settings, orders, isLiveBackend } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const adminInitials = (adminUser?.name || adminUser?.email || 'AD')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'AD';

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/', { replace: true });
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#111111] border-r border-white/10">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/admin/dashboard" onClick={() => setSidebarOpen(false)}>
          <BrandLogo text={settings.logoText} size="sm" subtitle="Admin Console" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden text-muted hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Backend mode pill */}
      <div className="px-4 pt-4">
        {isLiveBackend ? (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-[11px] text-emerald-100/90">
            <span className="font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Database Connected
            </span>
            Orders &amp; menu sync in real time.
          </div>
        ) : (
          <div className="rounded-xl bg-flame/10 border border-flame/30 px-3 py-2 text-[11px] text-cream/90">
            <span className="font-bold uppercase tracking-wider text-flame block">
              Demo Admin Mode
            </span>
            Changes sync live via localStorage.
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Admin navigation" className="flex-1 px-3 py-5 space-y-1">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-flame text-obsidian font-bold shadow-sm'
                    : 'text-cream/75 hover:text-white hover:bg-white/[0.05]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-obsidian' : 'text-flame'}`} />
                    {item.label}
                  </span>
                  {item.to === '/admin/orders' && pendingCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                        isActive ? 'bg-obsidian text-flame' : 'bg-flame/20 text-flame'
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-charcoal px-3.5 py-2.5 text-xs font-semibold text-cream hover:border-flame/50 hover:text-white transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-flame" />
          View Public Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0D0D0E] text-white flex">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-flame focus:px-4 focus:py-2.5 focus:text-xs focus:font-extrabold focus:uppercase focus:tracking-wider focus:text-obsidian"
      >
        Skip to admin content
      </a>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/75 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="w-72 h-full" onClick={(e) => e.stopPropagation()}>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#111111]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden h-9 w-9 rounded-lg border border-white/15 bg-charcoal flex items-center justify-center text-white"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">
              {isLiveBackend
                ? `${settings.name} · Live Restaurant Console`
                : 'SaaS Restaurant Management · Demo'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-white">{adminUser?.name}</p>
              <p className="text-[11px] text-muted">{adminUser?.email}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-flame/20 border border-flame/50 flex items-center justify-center font-display font-bold text-flame text-sm">
              {adminInitials}
            </div>
          </div>
        </header>

        <main id="admin-main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
