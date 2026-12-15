import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, ShieldAlert, Sparkles } from 'lucide-react';
import { DEMO_ADMIN_CREDENTIALS, useStore } from '../../context/StoreContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { BrandLogo } from '../../components/BrandLogo';
import { PageMeta } from '../../components/PageMeta';
import { isValidEmail } from '../../utils/formatters';

export const AdminLoginPage: React.FC = () => {
  const { adminUser, adminAuthLoading, loginAdmin, settings } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget =
    (location.state as { from?: string } | null)?.from || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (adminUser) {
      navigate(redirectTarget, { replace: true });
    }
  }, [adminUser, navigate, redirectTarget]);

  const handleFillDemo = () => {
    setEmail(DEMO_ADMIN_CREDENTIALS.email);
    setPassword(DEMO_ADMIN_CREDENTIALS.password);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const res = await loginAdmin(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    navigate(redirectTarget, { replace: true });
  };

  if (adminAuthLoading) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-white flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-flame border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title={`Admin Login — ${settings.name}`}
        description="Administrator sign in."
        noIndex
      />

      <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-flame/15 blur-[130px]"
        />

        <div className="w-full max-w-md space-y-6 relative z-10">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted hover:text-flame transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Website
            </Link>
            <span className="rounded-full bg-charcoal border border-white/10 px-3 py-1 text-[11px] font-semibold text-flame">
              {isSupabaseConfigured ? 'Admin Console' : 'Demo Console'}
            </span>
          </div>

          <div className="rounded-3xl bg-charcoal border border-white/10 p-7 sm:p-9 shadow-2xl space-y-6">
            <div className="space-y-3">
              <BrandLogo text={settings.logoText} subtitle="Management Portal" />
              <h1 className="font-display text-3xl font-extrabold uppercase text-white pt-2">
                Admin Sign In
              </h1>
              <p className="text-xs text-muted leading-relaxed">
                Manage the menu catalog, track customer orders in real time, inspect customers, and
                update restaurant settings.
              </p>
            </div>

            {/* Auth Mode Notice */}
            {!isSupabaseConfigured ? (
              <div className="rounded-2xl bg-obsidian border border-flame/30 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-flame uppercase tracking-wider">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Frontend Demo Mode Notice
                </div>
                <p className="text-muted leading-relaxed">
                  This portfolio demonstration uses client-side simulated authentication and{' '}
                  <code className="text-cream">localStorage</code>. For production deployments,
                  connect Supabase Auth &amp; server-side role verification.
                </p>
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
                  <div className="font-mono text-[11px] text-cream/90">
                    <div>Email: {DEMO_ADMIN_CREDENTIALS.email}</div>
                    <div>Pass: {DEMO_ADMIN_CREDENTIALS.password}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="inline-flex items-center gap-1 rounded-lg bg-flame/15 border border-flame/40 px-2.5 py-1.5 text-[11px] font-bold text-flame hover:bg-flame hover:text-obsidian transition-colors"
                  >
                    <Sparkles className="w-3 h-3" />
                    Fill Demo Login
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-obsidian border border-emerald-500/30 p-3.5 text-xs text-emerald-300">
                <strong className="uppercase tracking-wider block mb-0.5">
                  Supabase Secure Authentication
                </strong>
                Sign in with your authorized administrator email and password.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-500/10 border border-red-500/35 p-3.5 flex items-start gap-2.5 text-xs text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    isSupabaseConfigured ? 'admin@yourrestaurant.com' : 'admin@flameandbun.demo'
                  }
                  className="w-full rounded-xl bg-obsidian border border-white/15 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold uppercase tracking-wider text-cream mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl bg-obsidian border border-white/15 pl-4 pr-11 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none focus:border-flame"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-flame px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                {submitting ? 'Signing In...' : 'Access Admin Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};
