import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Flame, HeartHandshake, Leaf, Sparkles, Timer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCT_IMAGES } from '../data/productImages';
import { PageMeta } from '../components/PageMeta';

const VALUES = [
  {
    icon: Flame,
    title: 'Real Flame, Never Heat Lamps',
    description:
      'Every beef patty is smashed on 480°F cast iron to order. Nothing sits in warming trays waiting for a ticket.',
  },
  {
    icon: Award,
    title: 'Butcher-Grade Sourcing',
    description:
      'Our chuck-and-brisket blend, buttermilk-brined poultry, and local potato brioche are selected for texture and depth.',
  },
  {
    icon: Timer,
    title: 'Urban Pace, Craft Care',
    description:
      'Designed for busy lunches and late-night cravings alike—most orders leave our pass in under ten minutes.',
  },
  {
    icon: Leaf,
    title: 'Crisp Produce & House Sauces',
    description:
      'Vine-ripened tomatoes, smashed Hass avocado, pickled jalapeños, and six scratch-made dipping sauces daily.',
  },
];

export const AboutPage: React.FC = () => {
  const { settings } = useStore();

  return (
    <>
      <PageMeta
        title={`About Us — ${settings.name}`}
        description="Discover the craft philosophy, dry-aged smash burgers, and open-fire kitchen behind FLAME & BUN."
      />

      {/* Editorial Header */}
      <section className="relative bg-charcoal border-b border-white/[0.07] py-16 sm:py-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-flame/15 blur-[120px]"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-flame/15 border border-flame/30 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-flame">
              <Sparkles className="w-3.5 h-3.5" />
              Our Brand Story
            </span>
            <h1 className="font-display text-5xl sm:text-6xl font-extrabold uppercase tracking-tight text-white leading-[0.95]">
              Built On Ember, Crust &amp; Craft.
            </h1>
            <p className="text-base sm:text-lg text-cream/80 leading-relaxed">
              {settings.name} started with a simple question: why should fast-food convenience mean
              compromising on steakhouse-quality beef, crunchy hand-breaded chicken, and real
              scratch sauces?
            </p>
            <p className="text-sm text-muted leading-relaxed">
              Note: {settings.name} is a fictional gourmet burger brand created as a full-featured
              commercial restaurant &amp; SaaS admin portfolio showcase.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src={PRODUCT_IMAGES.bbqBacon}
              alt="BBQ Bacon gourmet burger"
              className="rounded-2xl aspect-square object-cover border border-white/10 shadow-card"
            />
            <img
              src={PRODUCT_IMAGES.crispyChicken}
              alt="Buttermilk Crispy Chicken burger"
              className="rounded-2xl aspect-square object-cover border border-white/10 shadow-card mt-6"
            />
          </div>
        </div>
      </section>

      {/* Philosophy & Preparation */}
      <section className="py-16 sm:py-24 bg-obsidian">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
              Kitchen Philosophy
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white mt-2">
              Four Pillars Of The Pass
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-2xl bg-charcoal border border-white/[0.07] p-6 space-y-4 hover:border-flame/40 transition-colors"
                >
                  <div className="h-11 w-11 rounded-xl bg-flame/15 border border-flame/30 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-flame" />
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase text-white">
                    {val.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Visual Preparation Showcase */}
      <section className="py-16 sm:py-24 bg-charcoal border-y border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-flame">
              Ingredient Discipline
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white leading-[0.96]">
              From Buttermilk Brine To Warm Brioche.
            </h2>
            <p className="text-sm sm:text-base text-cream/80 leading-relaxed">
              Our fries are cut from Pacific Northwest russets and cooked twice—first low to create
              a fluffy interior, then crisp-finished to hold molten Vermont cheddar and applewood
              bacon without losing their snap.
            </p>
            <div className="flex items-start gap-3 rounded-2xl bg-obsidian border border-white/10 p-4">
              <HeartHandshake className="w-5 h-5 text-flame shrink-0 mt-0.5" />
              <p className="text-xs text-muted leading-relaxed">
                Every dessert and beverage—from house-pressed Sicilian lemonade to 70% dark cocoa
                brownies—is crafted to finish the meal with the same rigor as our burgers.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 rounded-xl bg-flame px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian hover:bg-flame-hover transition-colors"
              >
                Explore All 30 Dishes
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-obsidian">
              <img
                src={PRODUCT_IMAGES.chickenTenders}
                alt="Hand-breaded Chicken Tenders"
                loading="lazy"
                className="w-full aspect-square object-cover"
              />
              <div className="p-3.5">
                <p className="font-display text-lg font-bold uppercase text-white">
                  24h Brined Poultry
                </p>
                <p className="text-xs text-muted">Shatter-crisp crust</p>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-obsidian">
              <img
                src={PRODUCT_IMAGES.baconCheeseFries}
                alt="Bacon Cheese Loaded Fries"
                loading="lazy"
                className="w-full aspect-square object-cover"
              />
              <div className="p-3.5">
                <p className="font-display text-lg font-bold uppercase text-white">
                  Double-Cooked Fries
                </p>
                <p className="text-xs text-muted">Aged cheddar &amp; bacon</p>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-obsidian">
              <img
                src={PRODUCT_IMAGES.chocolateBrownie}
                alt="Warm Chocolate Brownie"
                loading="lazy"
                className="w-full aspect-square object-cover"
              />
              <div className="p-3.5">
                <p className="font-display text-lg font-bold uppercase text-white">
                  Small-Batch Sweets
                </p>
                <p className="text-xs text-muted">70% dark cocoa ganache</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
