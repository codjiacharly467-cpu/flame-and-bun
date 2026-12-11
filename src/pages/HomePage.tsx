import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DEMO_LOCATIONS, DEMO_TESTIMONIALS } from '../data/initialData';
import { PRODUCT_IMAGES } from '../data/productImages';
import { ProductCard } from '../components/ProductCard';
import { PageMeta } from '../components/PageMeta';
import { formatPrice, isValidEmail } from '../utils/formatters';

export const HomePage: React.FC = () => {
  const { products, settings, addToCart, setCartOpen } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  const featuredProducts = (() => {
    const flagged = products.filter((p) => p.featured);
    return (flagged.length > 0 ? flagged : products).slice(0, 6);
  })();
  const bestSellers = [...products]
    .filter((p) => p.bestseller || p.popularity >= 90)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  const flagship = DEMO_LOCATIONS[0];

  const bundleIds = ['fb-01', 'fb-06', 'fb-18', 'fb-26'];
  const bundleItems = bundleIds
    .map((id) => products.find((p) => p.id === id && p.available))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const bundleSubtotal = Number(
    bundleItems.reduce((sum, item) => sum + item.price, 0).toFixed(2)
  );
  const bundleQualifiesFreeDelivery = bundleSubtotal >= settings.freeDeliveryThreshold;

  const handleDealBundleAdd = () => {
    if (bundleItems.length === 0) return;
    bundleItems.forEach((item) => addToCart(item.id, 1));
    setCartOpen(true);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    setNewsletterSuccess(false);

    if (!newsletterEmail.trim()) {
      setNewsletterError('Please enter an email address.');
      return;
    }
    if (!isValidEmail(newsletterEmail)) {
      setNewsletterError('Please enter a valid email format (e.g., alex@example.com).');
      return;
    }
    setNewsletterLoading(true);
    window.setTimeout(() => {
      setNewsletterLoading(false);
      setNewsletterSuccess(true);
      setNewsletterEmail('');
    }, 300);
  };

  return (
    <>
      <PageMeta
        title={`${settings.name} — ${settings.tagline} | Premium Urban Burgers`}
        description={settings.description}
      />

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-obsidian border-b border-white/[0.07]">
        {/* Ambient ember background accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full bg-flame/20 blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-[-10%] h-[360px] w-[360px] rounded-full bg-flame/10 blur-[120px]"
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-flame/35 bg-flame/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-flame">
                <Flame className="w-3.5 h-3.5 fill-flame" />
                Urban Craft Grill · Demo Storefront
              </div>

              <h1 className="font-display font-extrabold uppercase text-5xl sm:text-6xl lg:text-7xl xl:text-[5.25rem] tracking-tight leading-[0.94] text-white">
                BOLD FLAVORS.
                <span className="block text-flame mt-1">REAL CRAVINGS.</span>
              </h1>

              <p className="text-base sm:text-lg text-cream/80 max-w-xl leading-relaxed">
                Dry-aged smashed beef seared to a lace-crisp crust, buttermilk-brined chicken, and
                hand-spun shakes built fresh to order. Fast-food speed with craft kitchen
                obsession.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-xl bg-flame px-7 py-4 text-sm font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-all active:scale-95 shadow-glow"
                >
                  Explore Our Menu
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/checkout"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-charcoal px-7 py-4 text-sm font-bold uppercase tracking-wider text-white hover:border-flame/60 hover:text-flame transition-colors"
                >
                  Order Now
                </Link>
              </div>

              {/* Trust / Craft strip */}
              <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-white">100%</p>
                  <p className="text-xs text-muted mt-0.5">Dry-Aged Chuck Beef</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-flame">
                    {products.length}
                  </p>
                  <p className="text-xs text-muted mt-0.5">Handcrafted Menu Items</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-white">10 MIN</p>
                  <p className="text-xs text-muted mt-0.5">Fresh Off the Griddle</p>
                </div>
              </div>
            </div>

            {/* Hero Photography Composition */}
            <div className="lg:col-span-6 relative animate-fade-in">
              <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-charcoal shadow-2xl">
                <img
                  src={PRODUCT_IMAGES.doubleSmash}
                  alt="FLAME & BUN signature Double Smash gourmet burger on dark slate"
                  className="w-full aspect-square object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />

                {/* Floating signature highlight card */}
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 rounded-2xl bg-obsidian/85 backdrop-blur-md border border-white/15 p-4 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-flame">
                      Signature House Hero
                    </span>
                    <p className="font-display text-xl sm:text-2xl font-bold uppercase text-white">
                      Double Smash Burger
                    </p>
                    <p className="text-xs text-muted">
                      Double lacy beef patties · Aged cheddar · Brioche
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart('fb-02', 1)}
                    className="shrink-0 rounded-xl bg-flame px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
                  >
                    + Add {formatPrice(14.9)}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED MENU SECTION */}
      <section className="py-16 sm:py-24 bg-obsidian">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
                Chef&apos;s Selection
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
                Featured Signatures
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-flame hover:text-flame-hover transition-colors"
            >
              View Full {products.length}-Item Menu
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} badge="Featured" />
            ))}
          </div>
        </div>
      </section>

      {/* 3. BRAND INTRODUCTION — EDITORIAL STORY */}
      <section className="py-16 sm:py-24 bg-charcoal border-y border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Editorial Visuals */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden border border-white/10 bg-obsidian">
                  <img
                    src={PRODUCT_IMAGES.flameClassic}
                    alt="Flame Classic burger crafted with melted cheddar and crisp greens"
                    loading="lazy"
                    className="w-full aspect-square object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-2xl bg-obsidian border border-white/10 p-5">
                  <p className="font-display text-3xl font-extrabold text-flame">480°F</p>
                  <p className="text-xs text-muted mt-1">
                    Cast-iron smash temperature for maximum caramelized Maillard crust.
                  </p>
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="rounded-2xl bg-obsidian border border-white/10 p-5">
                  <p className="font-display text-3xl font-extrabold text-white">24 HR</p>
                  <p className="text-xs text-muted mt-1">
                    Buttermilk &amp; spice brine for juicy, shatter-crisp chicken fillets.
                  </p>
                </div>
                <div className="rounded-2xl overflow-hidden border border-white/10 bg-obsidian">
                  <img
                    src={PRODUCT_IMAGES.chickenWrap}
                    alt="Flame-grilled Chicken Wrap sliced fresh on slate"
                    loading="lazy"
                    className="w-full aspect-square object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
                Our Craft &amp; Story
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white leading-[0.98]">
                Fast Food Elevated By Real Fire &amp; Zero Shortcuts.
              </h2>
              <p className="text-base text-cream/80 leading-relaxed">
                Born from a late-night obsession with steakhouse-grade beef and neighborhood burger
                joints, FLAME &amp; BUN rejects heat lamps and pre-formed patties. Every smash
                burger hits our seasoned iron fresh, every potato is double-fried skin-on, and our
                house sauces are whisked daily.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl bg-obsidian/80 border border-white/[0.07] p-4 flex items-start gap-3">
                  <UtensilsCrossed className="w-5 h-5 text-flame shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm text-white">Butcher-Blend Beef</h3>
                    <p className="text-xs text-muted mt-1">
                      Fresh chuck &amp; brisket ground daily, never frozen.
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl bg-obsidian/80 border border-white/[0.07] p-4 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-flame shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm text-white">Warm Potato Brioche</h3>
                    <p className="text-xs text-muted mt-1">
                      Pillowy buns brushed with clarified butter &amp; toasted golden.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-xl border border-flame/40 bg-flame/10 px-6 py-3 text-xs font-bold uppercase tracking-wider text-flame hover:bg-flame hover:text-obsidian transition-colors"
                >
                  Read Our Full Story
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BEST SELLERS SECTION */}
      <section className="py-16 sm:py-24 bg-obsidian">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
                Crowd Favorites
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
                Most Ordered Best Sellers
              </h2>
            </div>
            <p className="text-sm text-muted max-w-md">
              Ranked by demo kitchen popularity across burgers, smoky wings, and loaded fries.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product, index) => (
              <ProductCard key={product.id} product={product} badge={`#${index + 1} Top Pick`} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROMOTIONAL MEAL DEAL */}
      <section className="py-16 sm:py-20 bg-charcoal border-y border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1f1612] via-obsidian to-charcoal border border-flame/35 p-8 sm:p-12 shadow-card">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-flame/20 blur-[100px]"
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-flame px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-obsidian">
                  <Sparkles className="w-3.5 h-3.5" />
                  {bundleQualifiesFreeDelivery
                    ? `Curated 4-Item Feast · Free Demo Delivery (Save ${formatPrice(settings.deliveryFee)})`
                    : 'Curated 4-Item Feast Bundle'}
                </div>
                <h2 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight text-white leading-[0.95]">
                  THE EMBER FEAST BUNDLE
                </h2>
                <p className="text-cream/85 text-base sm:text-lg max-w-xl">
                  Built to share (or conquer solo):{' '}
                  {bundleItems.length > 0 ? (
                    bundleItems.map((item, idx) => (
                      <React.Fragment key={item.id}>
                        <strong className="text-white">{item.name}</strong>
                        {idx < bundleItems.length - 1 ? ' + ' : '.'}
                      </React.Fragment>
                    ))
                  ) : (
                    <span>Build your own custom feast from our full craft menu.</span>
                  )}
                </p>

                <div className="flex flex-wrap items-baseline gap-4">
                  <span className="font-mono text-3xl sm:text-4xl font-bold text-flame">
                    {formatPrice(bundleSubtotal)}
                  </span>
                  <span className="text-xs text-muted">
                    Exact live menu total ({bundleItems.length} items)
                  </span>
                  {bundleQualifiesFreeDelivery && (
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                      Qualifies for Free Demo Delivery
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    disabled={bundleItems.length === 0}
                    onClick={handleDealBundleAdd}
                    className="inline-flex items-center gap-2 rounded-xl bg-flame px-6 py-3.5 text-sm font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Bundle to Bag
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <Link
                    to="/menu"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-obsidian/70 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:border-flame/50 transition-colors"
                  >
                    Customize in Menu
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                <img
                  src={PRODUCT_IMAGES.bbqBacon}
                  alt="BBQ Bacon Burger"
                  loading="lazy"
                  className="rounded-2xl aspect-square object-cover border border-white/10"
                />
                <img
                  src={PRODUCT_IMAGES.baconCheeseFries}
                  alt="Bacon Cheese Fries"
                  loading="lazy"
                  className="rounded-2xl aspect-square object-cover border border-white/10"
                />
                <img
                  src={PRODUCT_IMAGES.hotWings}
                  alt="Hot Wings"
                  loading="lazy"
                  className="rounded-2xl aspect-square object-cover border border-white/10"
                />
                <img
                  src={PRODUCT_IMAGES.freshLemonade}
                  alt="Fresh Lemonade"
                  loading="lazy"
                  className="rounded-2xl aspect-square object-cover border border-white/10"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER TESTIMONIALS (FICTIONAL DEMO) */}
      <section className="py-16 sm:py-24 bg-obsidian">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
                Guest Feedback
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white mt-2">
                Word From the Counter
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-charcoal px-4 py-1.5 text-xs text-muted">
              Illustrative Fictional Demo Testimonials
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEMO_TESTIMONIALS.map((review) => (
              <blockquote
                key={review.id}
                className="rounded-2xl bg-charcoal border border-white/[0.07] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-1 text-flame">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-flame" />
                    ))}
                  </div>
                  <p className="text-sm sm:text-base text-cream/90 leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>

                <footer className="pt-4 border-t border-white/[0.06]">
                  <p className="font-semibold text-sm text-white">{review.author}</p>
                  <p className="text-xs text-muted">{review.role}</p>
                  <p className="text-[11px] text-flame mt-1 font-medium">
                    Ordered: {review.ordered}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. RESTAURANT LOCATION & HOURS */}
      <section className="py-16 sm:py-24 bg-charcoal border-t border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 rounded-3xl bg-obsidian border border-white/10 p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-flame/15 border border-flame/30 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-flame">
                  {flagship.demoLabel}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white">
                  Visit {settings.name}
                </h2>
                <p className="text-sm text-muted leading-relaxed">
                  Pull up to our flagship open-grill counter for late-night smash burgers, crisp
                  tenders, and icy shakes.
                </p>

                <div className="space-y-3.5 pt-2 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-flame shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-white">{flagship.address}</p>
                      <p className="text-muted">{flagship.city}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-flame shrink-0 mt-0.5" />
                    <div>
                      <p className="text-cream">{settings.openingHours.weekdays}</p>
                      <p className="text-cream">{settings.openingHours.weekends}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-flame shrink-0" />
                    <span className="text-cream">{settings.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Truck className="w-5 h-5 text-flame shrink-0" />
                    <span className="text-muted">
                      Delivery {formatPrice(settings.deliveryFee)} (Free over{' '}
                      {formatPrice(settings.freeDeliveryThreshold)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/locations"
                  className="inline-flex items-center gap-2 rounded-xl bg-flame px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
                >
                  All Demo Locations
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:border-flame/50 transition-colors"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {/* Interactive Styled Demo Map Placeholder */}
            <div className="lg:col-span-7 rounded-3xl bg-obsidian border border-white/10 relative overflow-hidden min-h-[340px] flex items-center justify-center p-6">
              {/* Architectural grid background */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #3a3a3a 1px, transparent 1px), linear-gradient(to bottom, #3a3a3a 1px, transparent 1px)',
                  backgroundSize: '42px 42px',
                }}
              />
              {/* Stylized Roads */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 bg-surface-2 border-y border-white/10 rotate-[-6deg]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-1/3 w-3 bg-surface-2 border-x border-white/10 rotate-[8deg]"
              />

              <div className="relative z-10 max-w-sm w-full rounded-2xl bg-charcoal/95 backdrop-blur-md border border-flame/40 p-5 text-center shadow-2xl">
                <div className="mx-auto h-12 w-12 rounded-full bg-flame/20 border border-flame flex items-center justify-center mb-3">
                  <MapPin className="w-6 h-6 text-flame" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-flame">
                  Interactive Demo Map Preview
                </span>
                <h3 className="font-display text-2xl font-bold uppercase text-white mt-1">
                  Downtown Foundry
                </h3>
                <p className="text-xs text-muted mt-1">
                  742 Mercer Industrial Ave, Austin, TX 78701 (Fictional Address)
                </p>
                <Link
                  to="/locations"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-flame hover:underline"
                >
                  View All 3 Demo Branches
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. NEWSLETTER SECTION */}
      <section className="py-16 sm:py-20 bg-obsidian border-t border-white/[0.06]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-6">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
            VIP Grill Club (Demo)
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white">
            Get Secret Menu Drops &amp; Smoke Signals
          </h2>
          <p className="text-sm sm:text-base text-muted max-w-xl mx-auto">
            Sign up for seasonal burger launches and late-night combo alerts. This portfolio demo
            validates and simulates subscription locally without sending real emails.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            noValidate
            className="max-w-lg mx-auto flex flex-col sm:flex-row gap-3 pt-2"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                if (newsletterError) setNewsletterError('');
              }}
              placeholder="Enter your email address..."
              className="flex-1 rounded-xl bg-charcoal border border-white/15 px-4 py-3.5 text-sm text-white placeholder:text-muted focus:outline-none focus:border-flame"
            />
            <button
              type="submit"
              disabled={newsletterLoading}
              className="rounded-xl bg-flame px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors shrink-0 disabled:opacity-60"
            >
              {newsletterLoading ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>

          {newsletterError && (
            <p role="alert" className="text-xs text-red-400 font-medium">
              {newsletterError}
            </p>
          )}
          {newsletterSuccess && (
            <div
              role="status"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs text-emerald-300"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Demo subscription confirmed! No backend email service is connected in demo mode.
              </span>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
