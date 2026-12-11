import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Navigation, Phone, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DEMO_LOCATIONS } from '../data/initialData';
import { RestaurantLocation } from '../types';
import { PageMeta } from '../components/PageMeta';

export const LocationsPage: React.FC = () => {
  const { settings } = useStore();
  const [selectedLoc, setSelectedLoc] = useState<RestaurantLocation | null>(null);

  useEffect(() => {
    if (!selectedLoc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedLoc(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedLoc]);

  const syncedLocations = DEMO_LOCATIONS.map((loc) =>
    loc.isFlagship
      ? {
          ...loc,
          phone: settings.phone,
          email: settings.email,
          hours: settings.openingHours.weekdays,
          weekendHours: settings.openingHours.weekends,
        }
      : loc
  );

  return (
    <>
      <PageMeta
        title={`Locations & Hours — ${settings.name}`}
        description="Browse fictional FLAME & BUN demo restaurant locations, opening hours, contact numbers, and pickup options."
      />

      {/* Header */}
      <section className="bg-charcoal border-b border-white/[0.07] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-flame/15 border border-flame/30 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-flame">
            Fictional Demo Branches
          </span>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-tight text-white mt-3">
            Find A Grill Near You
          </h1>
          <p className="text-sm sm:text-base text-muted mt-3 max-w-2xl">
            Below are three clearly fictional demonstration branches designed to showcase multi-unit
            restaurant presentation, hours, and pickup/delivery routing.
          </p>
        </div>
      </section>

      {/* Location Cards */}
      <section className="py-14 sm:py-20 bg-obsidian">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {syncedLocations.map((loc) => (
            <article
              key={loc.id}
              className={`rounded-3xl bg-charcoal border p-7 flex flex-col justify-between gap-6 transition-all hover:-translate-y-1 ${
                loc.isFlagship
                  ? 'border-flame/50 shadow-glow'
                  : 'border-white/[0.08] hover:border-flame/40'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-flame">
                    {loc.neighborhood}
                  </span>
                  {loc.isFlagship && (
                    <span className="rounded-full bg-flame px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-obsidian">
                      Flagship
                    </span>
                  )}
                </div>

                <h2 className="font-display text-3xl font-extrabold uppercase text-white leading-tight">
                  {loc.name}
                </h2>

                <p className="inline-block rounded-lg bg-obsidian border border-white/10 px-2.5 py-1 text-[11px] text-muted">
                  {loc.demoLabel}
                </p>

                <div className="space-y-3 pt-2 text-sm">
                  <div className="flex items-start gap-2.5 text-cream/90">
                    <MapPin className="w-4 h-4 text-flame shrink-0 mt-0.5" />
                    <div>
                      <p>{loc.address}</p>
                      <p className="text-muted">{loc.city}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-cream/90">
                    <Clock className="w-4 h-4 text-flame shrink-0 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                      <p>{loc.hours}</p>
                      <p className="text-muted">{loc.weekendHours}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 text-cream/90">
                    <Phone className="w-4 h-4 text-flame shrink-0" />
                    <span>{loc.phone}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-cream/90">
                    <Mail className="w-4 h-4 text-flame shrink-0" />
                    <span className="truncate">{loc.email}</span>
                  </div>
                </div>

                {/* Features */}
                <div className="pt-2 flex flex-wrap gap-2">
                  {loc.features.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1 rounded-lg bg-obsidian px-2.5 py-1 text-[11px] text-cream/85 border border-white/[0.06]"
                    >
                      <CheckCircle2 className="w-3 h-3 text-flame" />
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedLoc(loc)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:border-flame/50 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-flame" />
                  Directions
                </button>
                <Link
                  to="/menu"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-flame px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
                >
                  Order Here
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Directions Modal (Fictional Demo Map View) */}
      {selectedLoc && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="directions-modal-title"
          onClick={() => setSelectedLoc(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-charcoal border border-white/15 p-6 sm:p-7 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-flame">
                  Demo Directions Preview
                </span>
                <h3
                  id="directions-modal-title"
                  className="font-display text-3xl font-bold uppercase text-white mt-1"
                >
                  {selectedLoc.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLoc(null)}
                aria-label="Close directions"
                className="h-9 w-9 rounded-full bg-obsidian border border-white/10 flex items-center justify-center text-muted hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-obsidian border border-white/10 p-6 text-center space-y-2">
              <MapPin className="w-8 h-8 text-flame mx-auto" />
              <p className="font-semibold text-white">{selectedLoc.address}</p>
              <p className="text-sm text-muted">{selectedLoc.city}</p>
              <p className="text-xs text-flame/90 pt-2">
                Fictional Demo Address — Not a real physical storefront.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedLoc(null)}
                className="rounded-xl border border-white/15 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
              >
                Close
              </button>
              <Link
                to="/menu"
                onClick={() => setSelectedLoc(null)}
                className="rounded-xl bg-flame px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian"
              >
                Start Order
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
