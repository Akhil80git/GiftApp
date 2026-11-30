import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gift,
  Heart,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type {
  BudgetFilter,
  CartItem,
  GiftOccasion,
  GiftProduct,
  RecipientAudience,
} from '../types';
import { formatINR } from '../data/gifts';

interface GiftFinderModalProps {
  isOpen: boolean;
  allProducts: GiftProduct[];
  cart: CartItem[];
  savedIds: string[];
  onClose: () => void;
  onOpenDetails: (product: GiftProduct) => void;
  onQuickAdd: (product: GiftProduct, colorName: string) => void;
  onToggleSave: (productId: string) => void;
}

const OCCASION_CHOICES: {
  id: Exclude<GiftOccasion, 'All Occasions'>;
  label: string;
  hint: string;
}[] = [
  { id: 'Birthday', label: 'Birthday', hint: 'Cakes, outfits, watches & hampers' },
  { id: 'Anniversary', label: 'Anniversary', hint: 'Jewellery, perfumes & romantic keepsakes' },
  { id: 'Wedding', label: 'Wedding', hint: 'Banarasi silk, couple watches & luxe sets' },
  { id: 'Festive', label: 'Festive', hint: 'Kurtas, mithai hampers & brass candles' },
  { id: 'Thank You', label: 'Thank You', hint: 'Plants, ceramic mugs & gourmet treats' },
];

const AUDIENCE_CHOICES: {
  id: Exclude<RecipientAudience, 'Anyone'>;
  label: string;
  hint: string;
}[] = [
  { id: 'For Her', label: 'For Her', hint: 'Silk, pearls, peonies & fragrances' },
  { id: 'For Him', label: 'For Him', hint: 'Linen shirts, watches, leather & tech' },
  { id: 'For Parents', label: 'For Parents', hint: 'Hampers, kurtas, shawls & tea sets' },
  { id: 'For Friends', label: 'For Friends', hint: 'Hoodies, truffle cakes, mugs & audio' },
];

const BUDGET_CHOICES: { id: BudgetFilter; label: string; hint: string }[] = [
  { id: 'under-1500', label: 'Under ₹1,500', hint: 'Thoughtful everyday surprises' },
  { id: '1500-3000', label: '₹1,500 – ₹3,000', hint: 'Most-loved celebration picks' },
  { id: 'above-3000', label: '₹3,000+', hint: 'Luxury watches, silk & grand hampers' },
  { id: 'all', label: 'Any Budget', hint: 'Show top-rated matches overall' },
];

export const GiftFinderModal: React.FC<GiftFinderModalProps> = ({
  isOpen,
  allProducts,
  cart,
  savedIds,
  onClose,
  onOpenDetails,
  onQuickAdd,
  onToggleSave,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [occasion, setOccasion] = useState<Exclude<GiftOccasion, 'All Occasions'>>('Birthday');
  const [audience, setAudience] = useState<Exclude<RecipientAudience, 'Anyone'>>('For Her');
  const [budget, setBudget] = useState<BudgetFilter>('all');

  const matches = useMemo(() => {
    const scored = allProducts
      .map((p) => {
        let score = p.rating * 2;
        if (p.occasions.includes(occasion)) score += 10;
        if (p.audience.includes(audience)) score += 10;
        if (budget === 'under-1500' && p.price < 1500) score += 8;
        else if (budget === '1500-3000' && p.price >= 1500 && p.price <= 3000) score += 8;
        else if (budget === 'above-3000' && p.price > 3000) score += 8;
        else if (budget === 'all') score += 4;
        if (p.images.length >= 2) score += 1.5;
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score);

    const diverse: GiftProduct[] = [];
    const catSeen = new Map<string, number>();
    for (const entry of scored) {
      const count = catSeen.get(entry.product.category) ?? 0;
      if (count < 2) {
        diverse.push(entry.product);
        catSeen.set(entry.product.category, count + 1);
      }
      if (diverse.length >= 6) break;
    }
    return diverse;
  }, [allProducts, occasion, audience, budget]);

  if (!isOpen) return null;

  const getQty = (id: string) =>
    cart.filter((c) => c.productId === id).reduce((s, c) => s + c.quantity, 0);

  const handleReset = () => {
    setStep(1);
    setOccasion('Birthday');
    setAudience('For Her');
    setBudget('all');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1B1418]/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Gift Finder Matchmaker"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E8DFD7] max-h-[90vh] flex flex-col overflow-hidden animate-sheet-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-[#D8CCC2]" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E8DFD7] bg-[#FAF7F4]/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
                aria-label="Previous step"
                className="w-8 h-8 rounded-full bg-white border border-[#E8DFD7] hover:bg-[#F3EDE7] flex items-center justify-center text-[#1B1418] cursor-pointer active:scale-95 transition-transform"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <p className="text-[11px] font-semibold text-rose-700 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {step <= 3 ? `Gift Concierge · Step ${step} of 3` : 'Curated Gift Matches'}
                </span>
              </p>
              <h2 className="font-display text-lg font-bold text-[#1B1418] leading-tight">
                {step === 1 && 'What are we celebrating?'}
                {step === 2 && 'Who is this surprise for?'}
                {step === 3 && 'Pick a comfortable budget'}
                {step === 4 && `${occasion} Gifts · ${audience}`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Gift Finder"
            className="w-9 h-9 rounded-full bg-white border border-[#E8DFD7] hover:bg-[#F3EDE7] flex items-center justify-center text-[#1B1418] cursor-pointer active:scale-95 transition-transform"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full bg-[#F3EDE7] shrink-0">
          <div
            className="h-full bg-rose-700 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {OCCASION_CHOICES.map((opt) => {
                const active = occasion === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setOccasion(opt.id);
                      setStep(2);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] ${
                      active
                        ? 'border-rose-600 bg-rose-50/70'
                        : 'border-stone-200 hover:border-rose-300 bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{opt.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{opt.hint}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-rose-600 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AUDIENCE_CHOICES.map((opt) => {
                const active = audience === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAudience(opt.id);
                      setStep(3);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] ${
                      active
                        ? 'border-rose-600 bg-rose-50/70'
                        : 'border-stone-200 hover:border-rose-300 bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{opt.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{opt.hint}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-rose-600 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BUDGET_CHOICES.map((opt) => {
                const active = budget === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setBudget(opt.id);
                      setStep(4);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] ${
                      active
                        ? 'border-rose-600 bg-rose-50/70'
                        : 'border-stone-200 hover:border-rose-300 bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{opt.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{opt.hint}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-rose-600 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  Top {matches.length} handpicked ideas across departments
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Change Answers</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matches.map((item) => {
                  const qty = getQty(item.id);
                  const saved = savedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl border border-stone-200 bg-white flex gap-3 items-center hover:border-rose-300 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenDetails(item);
                        }}
                        className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0 cursor-pointer"
                      >
                        <img
                          src={item.imageSrc}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenDetails(item);
                            }}
                            className="text-left text-xs sm:text-sm font-semibold text-slate-900 hover:text-rose-600 line-clamp-2 cursor-pointer"
                          >
                            {item.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleSave(item.id)}
                            aria-label="Save gift"
                            className="text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${saved ? 'fill-rose-600 text-rose-600' : ''}`}
                            />
                          </button>
                        </div>

                        <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                          <span>{item.category.split('&')[0].trim()}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-0.5 text-slate-800 font-mono">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {item.rating.toFixed(1)}
                          </span>
                        </p>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {formatINR(item.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onQuickAdd(item, item.colors[0]?.name ?? 'Standard')}
                            className="px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                          >
                            {qty > 0 ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>In Bag ({qty})</span>
                              </>
                            ) : (
                              <>
                                <Gift className="w-3 h-3" />
                                <span>+ ADD</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
