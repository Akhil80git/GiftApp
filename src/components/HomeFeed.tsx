import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Cake,
  ChevronDown,
  Eye,
  Flame,
  Gift,
  HeartHandshake,
  MapPin,
  PartyPopper,
  Sparkles,
  Watch,
} from 'lucide-react';
import type {
  BudgetFilter,
  CartItem,
  GiftCategory,
  GiftOccasion,
  GiftProduct,
  RecipientAudience,
  SortOption,
} from '../types';
import {
  AUDIENCE_FILTERS,
  BUDGET_FILTERS,
  CATEGORY_SHOWCASE,
  formatINR,
  GIFT_OCCASIONS,
  HERO_IMAGE,
  IMAGES,
} from '../data/gifts';
import { AppProductCard } from './AppProductCard';
import { SmartSearchBar } from './SmartSearchBar';
import { SurpriseComboBuilder } from './SurpriseComboBuilder';

interface HomeFeedProps {
  allProducts: GiftProduct[];
  filteredProducts: GiftProduct[];
  recentlyViewedProducts: GiftProduct[];
  cart: CartItem[];
  savedIds: string[];
  compareIds: string[];
  selectedCategory: GiftCategory;
  selectedOccasion: GiftOccasion;
  selectedAudience: RecipientAudience;
  selectedBudget: BudgetFilter;
  searchQuery: string;
  sortBy: SortOption;
  recipientCity: string;
  recipientPin: string;
  onChangeCityPin: (city: string, pin: string) => void;
  onSelectCategory: (cat: GiftCategory) => void;
  onSelectOccasion: (occ: GiftOccasion) => void;
  onSelectAudience: (aud: RecipientAudience) => void;
  onSelectBudget: (b: BudgetFilter) => void;
  onChangeSearch: (q: string) => void;
  onChangeSort: (s: SortOption) => void;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenDetails: (product: GiftProduct, colorName?: string) => void;
  onQuickAdd: (product: GiftProduct, colorName: string) => void;
  onAddComboToBag: (products: GiftProduct[], note: string, openBag: boolean) => void;
  onDecrementProduct: (productId: string) => void;
  onResetFilters: () => void;
  onOpenGiftFinder: () => void;
  onOpenUnboxPreview: (products?: GiftProduct[], note?: string) => void;
}

const CITY_PRESETS = [
  { city: 'Bengaluru', pin: '560001' },
  { city: 'Mumbai', pin: '400001' },
  { city: 'Delhi NCR', pin: '110001' },
  { city: 'Hyderabad', pin: '500001' },
  { city: 'Pune', pin: '411001' },
  { city: 'Jaipur', pin: '302001' },
];

const OCCASION_LAUNCHPADS: {
  occasion: Exclude<GiftOccasion, 'All Occasions'>;
  tagline: string;
  startingPrice: string;
  thumb: string;
  accent: string;
}[] = [
  {
    occasion: 'Birthday',
    tagline: 'Cakes, Apparel & Surprises',
    startingPrice: 'From ₹999',
    thumb: IMAGES.cake,
    accent: 'from-rose-600/95 via-rose-900/60 to-transparent',
  },
  {
    occasion: 'Anniversary',
    tagline: 'Watches, Pearls & Bouquets',
    startingPrice: 'From ₹1,399',
    thumb: IMAGES.jewelry,
    accent: 'from-amber-700/95 via-stone-900/60 to-transparent',
  },
  {
    occasion: 'Wedding',
    tagline: 'Banarasi Silk & Couple Sets',
    startingPrice: 'From ₹2,499',
    thumb: IMAGES.banarasiSilk,
    accent: 'from-emerald-800/95 via-slate-900/60 to-transparent',
  },
  {
    occasion: 'Festive',
    tagline: 'Kurtas, Hampers & Candles',
    startingPrice: 'From ₹1,099',
    thumb: IMAGES.hamper,
    accent: 'from-purple-800/95 via-slate-900/60 to-transparent',
  },
  {
    occasion: 'Thank You',
    tagline: 'Plants, Mugs & Desk Sets',
    startingPrice: 'From ₹899',
    thumb: IMAGES.plantMug,
    accent: 'from-teal-800/95 via-slate-900/60 to-transparent',
  },
];

const AUDIENCE_STORIES: {
  audience: Exclude<RecipientAudience, 'Anyone'>;
  subtitle: string;
  thumb: string;
}[] = [
  { audience: 'For Her', subtitle: 'Silk, Pearls & Peonies', thumb: IMAGES.jewelry },
  { audience: 'For Him', subtitle: 'Shirts, Watches & Leather', thumb: IMAGES.watch },
  { audience: 'For Parents', subtitle: 'Hampers, Tea & Kurtas', thumb: IMAGES.hamper },
  { audience: 'For Friends', subtitle: 'Cakes, Hoodies & Audio', thumb: IMAGES.headphones },
];

export const HomeFeed: React.FC<HomeFeedProps> = ({
  allProducts,
  filteredProducts,
  recentlyViewedProducts,
  cart,
  savedIds,
  compareIds,
  selectedCategory,
  selectedOccasion,
  selectedAudience,
  selectedBudget,
  searchQuery,
  sortBy,
  recipientCity,
  recipientPin,
  onChangeCityPin,
  onSelectCategory,
  onSelectOccasion,
  onSelectAudience,
  onSelectBudget,
  onChangeSearch,
  onChangeSort,
  onToggleSave,
  onToggleCompare,
  onOpenDetails,
  onQuickAdd,
  onAddComboToBag,
  onDecrementProduct,
  onResetFilters,
  onOpenGiftFinder,
  onOpenUnboxPreview,
}) => {
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [customPin, setCustomPin] = useState(recipientPin);
  const [visibleCount, setVisibleCount] = useState(24);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = filteredProducts.length > visibleCount;

  useEffect(() => {
    setVisibleCount(24);
  }, [selectedCategory, selectedOccasion, selectedAudience, selectedBudget, searchQuery, sortBy]);

  // Automatic seamless infinite scroll as user scrolls down
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(filteredProducts.length, prev + 24));
        }
      },
      { rootMargin: '550px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, filteredProducts.length]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 750);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const getQtyInBag = (productId: string) =>
    cart
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  const isDefaultHome =
    selectedCategory === 'All Gifts' &&
    selectedOccasion === 'All Occasions' &&
    selectedAudience === 'Anyone' &&
    selectedBudget === 'all' &&
    !searchQuery.trim();

  const allApparel = allProducts.filter((p) => p.category === 'Clothing & Apparel');
  const trendingApparel = [
    ...allApparel.filter((p) => ['cl-31', 'cl-01', 'cl-32', 'cl-02', 'cl-03', 'cl-04'].includes(p.id)),
  ].slice(0, 6);

  const birthdayCelebrationPicks = [
    ...allProducts.filter((p) =>
      ['sig-10', 'sig-04', 'sig-25', 'sig-12', 'pt-19', 'ch-21'].includes(p.id)
    ),
  ].slice(0, 6);

  const anniversaryLuxuryPicks = [
    ...allProducts.filter((p) =>
      ['sig-01', 'jw-21', 'sig-06', 'sig-08', 'sig-12', 'ph-15'].includes(p.id)
    ),
  ].slice(0, 6);

  const jumpToCatalog = () => {
    const el = document.getElementById('catalog-grid-start');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const jumpToCombo = () => {
    const el = document.getElementById('combo-builder');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-24 md:pb-12 space-y-6">
      {/* Row 1: Recipient Location Bar + 10s Gift Finder + Smart Search */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCityPickerOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 text-left py-0.5 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-rose-700" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-[#6E5F67]">
                Delivering surprise gift to
              </p>
              <p className="text-xs sm:text-sm font-semibold text-[#1B1418] flex items-center gap-1 truncate">
                <span>
                  {recipientCity} · {recipientPin}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#6E5F67]" />
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenGiftFinder}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1B1418] bg-white hover:bg-[#F3EDE7] border border-[#E8DFD7] px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-700" />
              <span>10s Gift Finder</span>
            </button>
            <button
              type="button"
              onClick={jumpToCombo}
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer transition-colors"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Custom Box</span>
            </button>
          </div>
        </div>

        {cityPickerOpen && (
          <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-3">
            <div className="flex flex-wrap gap-2">
              {CITY_PRESETS.map((preset) => (
                <button
                  key={preset.city}
                  type="button"
                  onClick={() => {
                    onChangeCityPin(preset.city, preset.pin);
                    setCustomPin(preset.pin);
                    setCityPickerOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                    recipientCity === preset.city
                      ? 'bg-rose-600 text-white'
                      : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                  }`}
                >
                  {preset.city} ({preset.pin})
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (/^\d{6}$/.test(customPin.trim())) {
                  onChangeCityPin(`PIN ${customPin.trim()}`, customPin.trim());
                  setCityPickerOpen(false);
                }
              }}
              className="flex items-center gap-2 pt-2 border-t border-stone-100"
            >
              <input
                type="text"
                maxLength={6}
                value={customPin}
                onChange={(e) => setCustomPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Or enter recipient 6-digit PIN"
                className="flex-1 max-w-xs px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                Set PIN
              </button>
            </form>
          </div>
        )}

        <SmartSearchBar
          allProducts={allProducts}
          searchQuery={searchQuery}
          sortBy={sortBy}
          onChangeSearch={(q) => {
            onChangeSearch(q);
            setVisibleCount(24);
          }}
          onChangeSort={onChangeSort}
          onSelectBudget={(b) => {
            onSelectBudget(b);
            setVisibleCount(24);
          }}
          onOpenProduct={(p) => onOpenDetails(p)}
        />
      </div>

      {/* Row 2: CELEBRATION HERO STAGE (Default Home) */}
      {isDefaultHome && (
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1C0E18] via-[#2F1224] to-[#17111C] text-white shadow-2xl border border-amber-200/15">
          <img
            src={HERO_IMAGE}
            alt="Celebration Gift Collection"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
          />
          <div className="relative z-10 p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Copy & Instant Launchers */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
              <p className="text-xs font-semibold text-amber-300 tracking-wide flex items-center gap-2">
                <PartyPopper className="w-3.5 h-3.5 shrink-0" />
                <span>Celebration &amp; Gifting Studio · Extra 10% Off Code GIFT10</span>
              </p>

              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.06] tracking-tight text-white">
                Turn Any Moment Into an{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-200 to-amber-200">
                  Unforgettable Surprise.
                </span>
              </h1>

              <p className="text-xs sm:text-base text-stone-200/95 leading-relaxed max-w-xl">
                Birthday cakes, anniversary watches, tailored outfits, fresh peonies, pearls,
                perfumes &amp; custom hampers—{allProducts.length}+ gifts delivered directly to their
                doorstep with price-free gift slips.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onOpenGiftFinder}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-2xl bg-rose-700 hover:bg-rose-600 text-white text-xs sm:text-sm font-bold shadow-lg cursor-pointer active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-amber-200" />
                  <span>Find Gift in 10s</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectOccasion('Birthday');
                    jumpToCatalog();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-2xl bg-[#FAF7F4] text-[#1B1418] hover:bg-amber-50 text-xs sm:text-sm font-bold shadow-md cursor-pointer active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <Cake className="w-4 h-4 text-rose-700" />
                  <span>Shop Birthday</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectOccasion('Anniversary');
                    jumpToCatalog();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-2xl bg-white/12 hover:bg-white/20 backdrop-blur-xs text-white border border-white/20 text-xs sm:text-sm font-semibold cursor-pointer active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <HeartHandshake className="w-4 h-4 text-amber-300" />
                  <span>Anniversary</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenUnboxPreview()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/20 text-amber-200 border border-amber-300/30 text-xs sm:text-sm font-semibold cursor-pointer active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <Eye className="w-4 h-4" />
                  <span>Live Unboxing Preview</span>
                </button>
              </div>
            </div>

            {/* Right Interactive Spotlight Mosaic */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('Cakes & Hampers');
                  jumpToCatalog();
                }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 group cursor-pointer shadow-lg text-left"
              >
                <img
                  src={IMAGES.berryCake}
                  alt="Red Velvet & Berry Cakes"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent p-2.5 flex flex-col justify-end">
                  <p className="text-[11px] font-bold text-white">Berry Velvet Cakes</p>
                  <p className="text-[10px] text-rose-300 font-mono">Same-Day · ₹1,099+</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectCategory('Jewellery & Watches');
                  jumpToCatalog();
                }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 group cursor-pointer shadow-lg text-left"
              >
                <img
                  src={IMAGES.coupleWatches}
                  alt="Couple Watches & Jewellery"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent p-2.5 flex flex-col justify-end">
                  <p className="text-[11px] font-bold text-white">Couple Watches</p>
                  <p className="text-[10px] text-amber-300 font-mono">Engraved · ₹1,999+</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectCategory('Clothing & Apparel');
                  jumpToCatalog();
                }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 group cursor-pointer shadow-lg text-left"
              >
                <img
                  src={IMAGES.pashminaShawl}
                  alt="Pashmina & Apparel Gifts"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent p-2.5 flex flex-col justify-end">
                  <p className="text-[11px] font-bold text-white">Pashmina, Silk &amp; Shirts</p>
                  <p className="text-[10px] text-emerald-300 font-mono">14d Size Swap</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectCategory('Flowers & Plants');
                  jumpToCatalog();
                }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 group cursor-pointer shadow-lg text-left"
              >
                <img
                  src={IMAGES.orchidPlanter}
                  alt="Orchids & Fresh Peonies"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent p-2.5 flex flex-col justify-end">
                  <p className="text-[11px] font-bold text-white">Orchids &amp; Peonies</p>
                  <p className="text-[10px] text-rose-200 font-mono">Morning Cut · ₹1,199+</p>
                </div>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Row 3: Shop by Celebration Visual Story Cards + Recipient Story Rings (Default Home) */}
      {isDefaultHome && (
        <section className="space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#1B1418]">
                Shop by Celebration
              </h2>
              <span className="text-xs font-semibold text-rose-700">
                Every Milestone Covered
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {OCCASION_LAUNCHPADS.map((card) => (
                <button
                  key={card.occasion}
                  type="button"
                  onClick={() => {
                    onSelectOccasion(card.occasion);
                    setVisibleCount(24);
                    jumpToCatalog();
                  }}
                  className="relative h-32 sm:h-36 rounded-2xl overflow-hidden text-left group cursor-pointer shadow-xs hover:shadow-lg transition-all active:scale-[0.98]"
                >
                  <img
                    src={card.thumb}
                    alt={card.occasion}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${card.accent} p-3 flex flex-col justify-between`}
                  >
                    <span className="self-start text-[10px] font-mono font-semibold text-amber-200">
                      {card.startingPrice}
                    </span>
                    <div>
                      <p className="font-display text-lg font-bold text-white leading-tight">
                        {card.occasion}
                      </p>
                      <p className="text-[11px] text-white/90 line-clamp-1">{card.tagline}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Who Are You Gifting + Cohesive Budget Tier Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-7 p-4 rounded-3xl bg-white border border-[#E8DFD7] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#1B1418]">
                  Pick Who You’re Surprising
                </h3>
                <span className="text-[11px] text-[#6E5F67]">Tap to filter</span>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {AUDIENCE_STORIES.map((story) => (
                  <button
                    key={story.audience}
                    type="button"
                    onClick={() => {
                      onSelectAudience(story.audience);
                      setVisibleCount(24);
                      jumpToCatalog();
                    }}
                    className="flex flex-col items-center text-center gap-1.5 group cursor-pointer"
                  >
                    <div className="w-15 h-15 sm:w-18 sm:h-18 rounded-full p-0.5 bg-gradient-to-tr from-rose-700 via-rose-500 to-amber-400 group-hover:scale-105 transition-transform shadow-sm">
                      <img
                        src={story.thumb}
                        alt={story.audience}
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover border-2 border-white"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1B1418] group-hover:text-rose-700">
                        {story.audience}
                      </p>
                      <p className="hidden sm:block text-[10px] text-[#6E5F67] line-clamp-1">
                        {story.subtitle}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onSelectBudget('under-1500');
                  jumpToCatalog();
                }}
                className="p-3.5 rounded-3xl bg-gradient-to-br from-rose-700 to-rose-900 text-white text-left flex flex-col justify-between shadow-sm hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                <span className="text-[10px] font-semibold tracking-wide text-rose-200">
                  Pocket Picks
                </span>
                <div>
                  <p className="font-display text-base sm:text-lg font-bold leading-tight">
                    Under {formatINR(1500)}
                  </p>
                  <p className="text-[10px] text-rose-100 mt-1 flex items-center gap-0.5">
                    Explore <ArrowRight className="w-3 h-3" />
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectBudget('1500-3000');
                  jumpToCatalog();
                }}
                className="p-3.5 rounded-3xl bg-gradient-to-br from-[#2B1222] to-[#4A1C37] text-white text-left flex flex-col justify-between shadow-sm hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                <span className="text-[10px] font-semibold tracking-wide text-amber-200">
                  Sweet Spot
                </span>
                <div>
                  <p className="font-display text-base sm:text-lg font-bold leading-tight">
                    ₹1.5k – ₹3k
                  </p>
                  <p className="text-[10px] text-stone-200 mt-1 flex items-center gap-0.5">
                    Explore <ArrowRight className="w-3 h-3" />
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectBudget('above-3000');
                  jumpToCatalog();
                }}
                className="p-3.5 rounded-3xl bg-gradient-to-br from-[#1B1418] to-[#2D2229] text-white text-left flex flex-col justify-between shadow-sm hover:shadow-md border border-amber-300/25 active:scale-[0.98] transition-all cursor-pointer"
              >
                <span className="text-[10px] font-semibold tracking-wide text-amber-300">
                  Grand Luxe
                </span>
                <div>
                  <p className="font-display text-base sm:text-lg font-bold leading-tight">
                    {formatINR(3000)}+
                  </p>
                  <p className="text-[10px] text-stone-300 mt-1 flex items-center gap-0.5">
                    Explore <ArrowRight className="w-3 h-3" />
                  </p>
                </div>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Row 4: All-Department Strip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#1B1418]">
            Browse All 7 Departments
          </h2>
          <span className="text-[11px] font-medium text-[#6E5F67]">
            Clothes · Jewellery · Cakes · Barware &amp; Tech
          </span>
        </div>
        <div className="flex items-start gap-3 sm:gap-4 overflow-x-auto no-scrollbar py-1 snap-x">
          {CATEGORY_SHOWCASE.map((item) => {
            const active = selectedCategory === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => {
                  onSelectCategory(item.category);
                  setVisibleCount(24);
                }}
                className="flex flex-col items-center gap-1.5 shrink-0 w-18 sm:w-22 cursor-pointer group snap-start"
              >
                <div
                  className={`w-15 h-15 sm:w-18 sm:h-18 rounded-2xl p-0.5 transition-all duration-200 shadow-2xs ${
                    active
                      ? 'ring-2 ring-rose-700 ring-offset-2 ring-offset-[#FAF7F4] bg-rose-700 scale-[1.03]'
                      : 'border border-[#E8DFD7] bg-white group-hover:border-rose-300'
                  }`}
                >
                  <img
                    src={item.thumb}
                    alt={item.shortLabel}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-[14px]"
                  />
                </div>
                <span
                  className={`text-[11px] font-semibold text-center leading-tight line-clamp-1 ${
                    active ? 'text-rose-700' : 'text-[#5C4F56]'
                  }`}
                >
                  {item.category === 'All Gifts' ? `All (${allProducts.length})` : item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 5: INTERACTIVE 3-STEP SURPRISE COMBO BUILDER (Default Home) */}
      {isDefaultHome && (
        <SurpriseComboBuilder
          allProducts={allProducts}
          onAddComboToBag={onAddComboToBag}
          onPreviewUnboxing={(products, note) => onOpenUnboxPreview(products, note)}
        />
      )}

      {/* Row 6: Curated Horizontal Reels (Default Home) */}
      {isDefaultHome && (
        <div className="space-y-6">
          {/* Shelf A: Birthday Cakes, Orchids & Desk Upgrades */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#1B1418] flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-rose-700" />
                <span>Cakes, Orchids &amp; Celebration Bestsellers</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  onSelectOccasion('Birthday');
                  jumpToCatalog();
                }}
                className="text-xs font-bold text-rose-700 hover:text-rose-800 cursor-pointer"
              >
                See all Birthday →
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory scroll-smooth">
              {birthdayCelebrationPicks.map((p) => (
                <div key={p.id} className="w-[46%] sm:w-56 shrink-0 snap-start">
                  <AppProductCard
                    product={p}
                    isSaved={savedIds.includes(p.id)}
                    isCompared={compareIds.includes(p.id)}
                    qtyInBag={getQtyInBag(p.id)}
                    onToggleSave={onToggleSave}
                    onToggleCompare={onToggleCompare}
                    onOpenDetails={onOpenDetails}
                    onQuickAdd={onQuickAdd}
                    onDecrementFromCard={onDecrementProduct}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Shelf B: Trending Clothing & Pashmina Gifts */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#1B1418]">
                Wardrobe Gifts: Pashmina, Shirts, Kurtas &amp; Silk
              </h2>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('Clothing & Apparel');
                  jumpToCatalog();
                }}
                className="text-xs font-bold text-rose-700 hover:text-rose-800 cursor-pointer"
              >
                See all {allApparel.length} →
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory scroll-smooth">
              {trendingApparel.map((p) => (
                <div key={p.id} className="w-[46%] sm:w-56 shrink-0 snap-start">
                  <AppProductCard
                    product={p}
                    isSaved={savedIds.includes(p.id)}
                    isCompared={compareIds.includes(p.id)}
                    qtyInBag={getQtyInBag(p.id)}
                    onToggleSave={onToggleSave}
                    onToggleCompare={onToggleCompare}
                    onOpenDetails={onOpenDetails}
                    onQuickAdd={onQuickAdd}
                    onDecrementFromCard={onDecrementProduct}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Shelf C: Anniversary Couple Watches, Crystal Barware & Ambient Lamps */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#1B1418] flex items-center gap-1.5">
                <Watch className="w-4 h-4 text-amber-700" />
                <span>Couple Watches, Crystal Decanters &amp; Lamps</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  onSelectOccasion('Anniversary');
                  jumpToCatalog();
                }}
                className="text-xs font-bold text-rose-700 hover:text-rose-800 cursor-pointer"
              >
                See Anniversary →
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory scroll-smooth">
              {anniversaryLuxuryPicks.map((p) => (
                <div key={p.id} className="w-[46%] sm:w-56 shrink-0 snap-start">
                  <AppProductCard
                    product={p}
                    isSaved={savedIds.includes(p.id)}
                    isCompared={compareIds.includes(p.id)}
                    qtyInBag={getQtyInBag(p.id)}
                    onToggleSave={onToggleSave}
                    onToggleCompare={onToggleCompare}
                    onOpenDetails={onOpenDetails}
                    onQuickAdd={onQuickAdd}
                    onDecrementFromCard={onDecrementProduct}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Shelf D: Recently Viewed Gifts */}
          {recentlyViewedProducts.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base sm:text-lg font-bold text-[#1B1418]">
                  Recently Viewed Gifts
                </h2>
                <span className="text-[11px] font-medium text-[#6E5F67]">
                  {recentlyViewedProducts.length} viewed
                </span>
              </div>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory scroll-smooth">
                {recentlyViewedProducts.map((p) => (
                  <div key={p.id} className="w-[46%] sm:w-52 shrink-0 snap-start">
                    <AppProductCard
                      product={p}
                      isSaved={savedIds.includes(p.id)}
                      isCompared={compareIds.includes(p.id)}
                      qtyInBag={getQtyInBag(p.id)}
                      onToggleSave={onToggleSave}
                      onToggleCompare={onToggleCompare}
                      onOpenDetails={onOpenDetails}
                      onQuickAdd={onQuickAdd}
                      onDecrementFromCard={onDecrementProduct}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Row 7: Multi-Faceted Filter Strip + Full Catalog Grid */}
      <div id="catalog-grid-start" className="space-y-2 pt-2 scroll-mt-16">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {GIFT_OCCASIONS.map((occasion) => {
            const active = selectedOccasion === occasion;
            return (
              <button
                key={occasion}
                type="button"
                onClick={() => {
                  onSelectOccasion(occasion);
                  setVisibleCount(24);
                }}
                className={`px-3.5 py-1.5 min-h-[34px] rounded-xl text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-[#1B1418] text-white'
                    : 'bg-white border border-[#E8DFD7] text-[#5C4F56] hover:bg-[#F3EDE7]'
                }`}
              >
                {occasion}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {AUDIENCE_FILTERS.map((aud) => {
            const active = selectedAudience === aud;
            return (
              <button
                key={aud}
                type="button"
                onClick={() => {
                  onSelectAudience(aud);
                  setVisibleCount(24);
                }}
                className={`px-3 py-1.5 min-h-[32px] rounded-xl text-[11px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-rose-700 text-white'
                    : 'bg-white border border-[#E8DFD7] text-[#5C4F56] hover:bg-[#F3EDE7]'
                }`}
              >
                {aud}
              </button>
            );
          })}
          <span className="text-[#D8CCC2]">|</span>
          {BUDGET_FILTERS.map((b) => {
            const active = selectedBudget === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  onSelectBudget(b.id);
                  setVisibleCount(24);
                }}
                className={`px-3 py-1.5 min-h-[32px] rounded-xl text-[11px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white border border-[#E8DFD7] text-[#5C4F56] hover:bg-[#F3EDE7]'
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Header + Removable Active Filter Bar */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#1B1418] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-rose-700" />
            <span>
              {selectedCategory === 'All Gifts' ? 'Explore All Curated Gifts' : selectedCategory}
            </span>
          </h2>
          <div className="flex items-center gap-3">
            {!isDefaultHome && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
              >
                Reset All
              </button>
            )}
            <span className="text-xs font-mono tabular-nums text-[#6E5F67]">
              {filteredProducts.length} items
            </span>
          </div>
        </div>

        {!isDefaultHome && (
          <div className="flex flex-wrap items-center gap-2">
            {selectedCategory !== 'All Gifts' && (
              <button
                type="button"
                onClick={() => onSelectCategory('All Gifts')}
                className="px-2.5 py-1 rounded-lg bg-[#1B1418] text-white text-[11px] font-semibold cursor-pointer"
              >
                {selectedCategory} ×
              </button>
            )}
            {selectedOccasion !== 'All Occasions' && (
              <button
                type="button"
                onClick={() => onSelectOccasion('All Occasions')}
                className="px-2.5 py-1 rounded-lg bg-rose-700 text-white text-[11px] font-semibold cursor-pointer"
              >
                {selectedOccasion} ×
              </button>
            )}
            {selectedAudience !== 'Anyone' && (
              <button
                type="button"
                onClick={() => onSelectAudience('Anyone')}
                className="px-2.5 py-1 rounded-lg bg-amber-700 text-white text-[11px] font-semibold cursor-pointer"
              >
                {selectedAudience} ×
              </button>
            )}
            {selectedBudget !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectBudget('all')}
                className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
              >
                {BUDGET_FILTERS.find((b) => b.id === selectedBudget)?.label} ×
              </button>
            )}
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                className="px-2.5 py-1 rounded-lg bg-[#E8DFD7] text-[#1B1418] text-[11px] font-semibold cursor-pointer"
              >
                “{searchQuery.trim()}” ×
              </button>
            )}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-14 text-center bg-white rounded-2xl border border-[#E8DFD7] px-4">
          <p className="font-display text-lg font-bold text-[#1B1418]">No gifts match that filter</p>
          <p className="text-xs text-[#6E5F67] mt-1">
            Try resetting filters or searching for “couple watch”, “red velvet”, “orchid”, or “under 1500”.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer active:scale-95 transition-all"
          >
            Show All {allProducts.length} Gifts
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {displayedProducts.map((product) => (
              <AppProductCard
                key={product.id}
                product={product}
                isSaved={savedIds.includes(product.id)}
                isCompared={compareIds.includes(product.id)}
                qtyInBag={getQtyInBag(product.id)}
                onToggleSave={onToggleSave}
                onToggleCompare={onToggleCompare}
                onOpenDetails={onOpenDetails}
                onQuickAdd={onQuickAdd}
                onDecrementFromCard={onDecrementProduct}
              />
            ))}
          </div>

          {/* Automatic Infinite-Scroll Sentinel (Zero manual Load More buttons!) */}
          <div ref={sentinelRef} className="py-6 flex items-center justify-center">
            {hasMore ? (
              <p className="text-xs font-medium text-[#6E5F67] font-mono tabular-nums">
                Showing {displayedProducts.length} of {filteredProducts.length} gifts · Keep scrolling
              </p>
            ) : (
              <p className="text-xs text-[#8B7B83]">
                All {filteredProducts.length} curated gifts displayed
              </p>
            )}
          </div>
        </>
      )}

      {/* Discreet Scroll-to-Top Floating Action */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed bottom-18 md:bottom-6 right-4 z-30 w-11 h-11 rounded-full bg-[#1B1418] hover:bg-rose-700 text-white shadow-xl border border-white/15 flex items-center justify-center cursor-pointer active:scale-90 transition-all animate-fade-up"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
