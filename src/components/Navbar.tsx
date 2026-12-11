import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Lock, Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'About' },
  { to: '/locations', label: 'Locations' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const { cartCount, setCartOpen, settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-obsidian/92 backdrop-blur-xl border-b border-white/10 shadow-lg'
          : 'bg-obsidian/80 backdrop-blur-md border-b border-white/[0.06]'
      }`}
    >
      {/* Top Demo Banner */}
      <div className="bg-charcoal border-b border-white/[0.06] px-4 py-1.5 text-center text-[11px] text-muted">
        <span>
          Portfolio Demo Concept — <strong className="text-cream">{settings.name}</strong> ·{' '}
          <Link to="/admin/login" className="text-flame hover:underline font-medium">
            Try Admin Console
          </Link>
        </span>
      </div>

      <nav
        aria-label="Primary navigation"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-18 py-3.5 flex items-center justify-between gap-4"
      >
        <Link to="/" aria-label="Flame and Bun Home" className="shrink-0">
          <BrandLogo text={settings.logoText} size="md" />
        </Link>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm font-semibold uppercase tracking-wider transition-colors relative py-1 ${
                  isActive ? 'text-flame' : 'text-cream/85 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-flame" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/admin/login"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-charcoal px-3 py-2 text-xs font-semibold text-muted hover:text-white hover:border-white/25 transition-colors"
            title="Restaurant Admin Portal"
          >
            <Lock className="w-3.5 h-3.5 text-flame" />
            Admin
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="relative inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal px-3.5 py-2.5 text-sm font-semibold text-white hover:border-flame/60 transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-flame" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-[20px] px-1.5 items-center justify-center rounded-full bg-flame text-[11px] font-bold text-obsidian font-mono">
              {cartCount}
            </span>
          </button>

          <Link
            to="/menu"
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-flame px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-all active:scale-95 shadow-glow"
          >
            Order Now
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-charcoal text-white hover:text-flame transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-charcoal px-4 py-5 space-y-2 animate-fade-in">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'bg-flame/15 text-flame border border-flame/30'
                    : 'text-cream hover:bg-surface-2'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-3">
            <Link
              to="/admin/login"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-obsidian px-4 py-3 text-xs font-bold uppercase tracking-wider text-cream"
            >
              <Lock className="w-3.5 h-3.5 text-flame" />
              Admin Demo
            </Link>
            <Link
              to="/menu"
              className="inline-flex items-center justify-center rounded-xl bg-flame px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian"
            >
              Order Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
