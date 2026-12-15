import React, { useEffect, useState } from 'react';
import { AlertCircle, RotateCcw, Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { RestaurantSettings } from '../../types';
import { PageMeta } from '../../components/PageMeta';
import { isValidEmail } from '../../utils/formatters';

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDemoData, isLiveBackend } = useStore();
  const [form, setForm] = useState<RestaurantSettings>(settings);
  const [formError, setFormError] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Keep form inputs synchronized if settings are reset or updated in another tab
  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!confirmResetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmResetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmResetOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (form.name.trim().length < 2) {
      setFormError('Restaurant name must be at least 2 characters.');
      return;
    }
    if (form.logoText.trim().length < 2) {
      setFormError('Logo wordmark must be at least 2 characters.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setFormError('Please provide a valid contact email address.');
      return;
    }
    if (Number.isNaN(form.deliveryFee) || form.deliveryFee < 0) {
      setFormError('Delivery fee must be $0.00 or higher.');
      return;
    }
    if (Number.isNaN(form.freeDeliveryThreshold) || form.freeDeliveryThreshold < 0) {
      setFormError('Free delivery threshold must be $0.00 or higher.');
      return;
    }

    await updateSettings({
      ...form,
      deliveryFee: Number(Math.max(0, Number(form.deliveryFee) || 0).toFixed(2)),
      freeDeliveryThreshold: Number(
        Math.max(0, Number(form.freeDeliveryThreshold) || 0).toFixed(2)
      ),
    });
  };

  return (
    <>
      <PageMeta
        title={`Restaurant Settings — ${settings.name} Admin`}
        description="Configure FLAME & BUN brand name, hours, delivery fee, and social links."
      />

      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-extrabold uppercase text-white">
              Restaurant Settings
            </h1>
            <p className="text-sm text-muted mt-1">
              Updates apply immediately across the public header, footer, locations, and checkout
              fee calculations.
            </p>
          </div>
          {!isLiveBackend && (
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-cream hover:border-flame/50 hover:text-flame transition-colors self-start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-3xl bg-charcoal border border-white/10 p-6 sm:p-8 space-y-6"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 flex items-center gap-2.5 text-xs text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Restaurant Name *
              </label>
              <input
                id="settings-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
              />
            </div>

            <div>
              <label
                htmlFor="settings-logo"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Logo Wordmark *
              </label>
              <input
                id="settings-logo"
                type="text"
                value={form.logoText}
                onChange={(e) => setForm((p) => ({ ...p, logoText: e.target.value }))}
                className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-description"
              className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
            >
              Brand Description
            </label>
            <textarea
              id="settings-description"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="settings-email"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Contact Email *
              </label>
              <input
                id="settings-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
              />
            </div>
            <div>
              <label
                htmlFor="settings-phone"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Phone Number
              </label>
              <input
                id="settings-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-address"
              className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
            >
              {isLiveBackend ? 'Flagship Address' : 'Flagship Address (Demo)'}
            </label>
            <input
              id="settings-address"
              type="text"
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="settings-weekdays"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Weekday Hours
              </label>
              <input
                id="settings-weekdays"
                type="text"
                value={form.openingHours.weekdays}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    openingHours: { ...p.openingHours, weekdays: e.target.value },
                  }))
                }
                className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
              />
            </div>
            <div>
              <label
                htmlFor="settings-weekends"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Weekend Hours
              </label>
              <input
                id="settings-weekends"
                type="text"
                value={form.openingHours.weekends}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    openingHours: { ...p.openingHours, weekends: e.target.value },
                  }))
                }
                className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-flame"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="settings-fee"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Delivery Fee (USD)
              </label>
              <input
                id="settings-fee"
                type="number"
                step="0.01"
                min="0"
                value={form.deliveryFee}
                onChange={(e) =>
                  setForm((p) => ({ ...p, deliveryFee: Number(e.target.value) }))
                }
                className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-flame"
              />
            </div>
            <div>
              <label
                htmlFor="settings-threshold"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Free Delivery Threshold (USD)
              </label>
              <input
                id="settings-threshold"
                type="number"
                step="1"
                min="0"
                value={form.freeDeliveryThreshold}
                onChange={(e) =>
                  setForm((p) => ({ ...p, freeDeliveryThreshold: Number(e.target.value) }))
                }
                className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-flame"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="settings-instagram"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Instagram URL
              </label>
              <input
                id="settings-instagram"
                type="url"
                value={form.socialLinks.instagram}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    socialLinks: { ...p.socialLinks, instagram: e.target.value },
                  }))
                }
                className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-flame"
              />
            </div>
            <div>
              <label
                htmlFor="settings-tiktok"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                TikTok URL
              </label>
              <input
                id="settings-tiktok"
                type="url"
                value={form.socialLinks.tiktok}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    socialLinks: { ...p.socialLinks, tiktok: e.target.value },
                  }))
                }
                className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-flame"
              />
            </div>
            <div>
              <label
                htmlFor="settings-facebook"
                className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
              >
                Facebook URL
              </label>
              <input
                id="settings-facebook"
                type="url"
                value={form.socialLinks.facebook}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    socialLinks: { ...p.socialLinks, facebook: e.target.value },
                  }))
                }
                className="w-full rounded-xl bg-obsidian border border-white/15 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-flame"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-flame px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        </form>
      </div>

      {/* Confirm Reset Demo Data Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-demo-modal-title"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-charcoal border border-white/15 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="reset-demo-modal-title"
              className="font-display text-2xl font-bold uppercase text-white"
            >
              Restore Default Demo Data?
            </h2>
            <p className="text-sm text-muted">
              This restores the original 30 menu products, seeded demo orders, customer records,
              and default restaurant settings while keeping your current admin session signed in.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold uppercase text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="rounded-xl bg-flame px-4 py-2 text-xs font-extrabold uppercase text-obsidian hover:bg-flame-hover transition-colors"
              >
                Restore Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
