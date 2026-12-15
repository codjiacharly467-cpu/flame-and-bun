import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Instagram, Mail, MapPin, Phone, Share2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { settings, products, adminUser, isLiveBackend } = useStore();

  return (
    <footer className="bg-obsidian border-t border-white/10 pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo text={settings.logoText} subtitle="Urban Craft Kitchen" />
            <p className="text-sm text-muted leading-relaxed">{settings.description}</p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="h-9 w-9 rounded-lg bg-charcoal border border-white/10 flex items-center justify-center text-muted hover:text-flame hover:border-flame/40 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={settings.socialLinks.tiktok}
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="h-9 w-9 rounded-lg bg-charcoal border border-white/10 flex items-center justify-center text-muted hover:text-flame hover:border-flame/40 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <a
                href={settings.socialLinks.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="h-9 w-9 rounded-lg bg-charcoal border border-white/10 flex items-center justify-center text-muted hover:text-flame hover:border-flame/40 transition-colors"
              >
                <span className="font-display font-bold text-sm">f</span>
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <Link to="/" className="hover:text-flame transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-flame transition-colors">
                  Full Menu ({products.length} Items)
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-flame transition-colors">
                  Our Story &amp; Kitchen
                </Link>
              </li>
              <li>
                <Link to="/locations" className="hover:text-flame transition-colors">
                  Locations &amp; Hours
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-flame transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Ordering */}
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white mb-4">
              Ordering
            </h3>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <Link to="/menu" className="hover:text-flame transition-colors">
                  Order Online
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-flame transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-flame transition-colors">
                  Checkout
                </Link>
              </li>
              {adminUser && (
                <li>
                  <Link
                    to="/admin/dashboard"
                    className="text-flame hover:text-flame-hover font-semibold transition-colors"
                  >
                    Admin Dashboard
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold uppercase tracking-wider text-white mb-4">
              Visit &amp; Contact
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-muted">
              <MapPin className="w-4 h-4 text-flame shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-muted">
              <Phone className="w-4 h-4 text-flame shrink-0" />
              <span>{settings.phone}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-muted">
              <Mail className="w-4 h-4 text-flame shrink-0" />
              <span className="truncate">{settings.email}</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-muted pt-1">
              <Clock className="w-4 h-4 text-flame shrink-0 mt-0.5" />
              <div>
                <p>{settings.openingHours.weekdays}</p>
                <p>{settings.openingHours.weekends}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>
            © {new Date().getFullYear()} {settings.name}. All rights reserved.
          </p>
          <p className="text-center sm:text-right">
            {isLiveBackend
              ? `${settings.tagline} · Crafted fresh to order.`
              : 'Demo mode — orders run locally in your browser.'}
          </p>
        </div>
      </div>
    </footer>
  );
};
