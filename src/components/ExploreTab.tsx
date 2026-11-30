import React from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';
import type { BudgetFilter, GiftCategory, GiftOccasion, RecipientAudience } from '../types';
import {
  AUDIENCE_FILTERS,
  BUDGET_FILTERS,
  CATEGORY_SHOWCASE,
  GIFT_OCCASIONS,
  GIFT_PRODUCTS,
} from '../data/gifts';

interface ExploreTabProps {
  onPickCategory: (category: GiftCategory) => void;
  onPickOccasion: (occasion: GiftOccasion) => void;
  onPickAudience: (audience: RecipientAudience) => void;
  onPickBudget: (budget: BudgetFilter) => void;
  onOpenGiftFinder: () => void;
}

export const ExploreTab: React.FC<ExploreTabProps> = ({
  onPickCategory,
  onPickOccasion,
  onPickAudience,
  onPickBudget,
  onOpenGiftFinder,
}) => {
  const departments = CATEGORY_SHOWCASE.filter((c) => c.category !== 'All Gifts');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 md:pb-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Explore {GIFT_PRODUCTS.length} Gifts
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Browse by department, recipient, occasion, or budget
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenGiftFinder}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold shadow-sm cursor-pointer active:scale-95 transition-all"
        >
          <Sparkles className="w-4 h-4 text-amber-200" />
          <span>Launch 10s Gift Finder</span>
        </button>
      </div>

      {/* Department Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {departments.map((dept) => {
          const count = GIFT_PRODUCTS.filter((p) => p.category === dept.category).length;
          return (
            <button
              key={dept.category}
              type="button"
              onClick={() => onPickCategory(dept.category)}
              className="flex items-center gap-3.5 p-3 rounded-2xl bg-white border border-[#E8DFD7] hover:border-rose-300 text-left shadow-2xs transition-all cursor-pointer active:scale-[0.99]"
            >
              <img
                src={dept.thumb}
                alt={dept.category}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#F3EDE7]"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1B1418] truncate">{dept.category}</p>
                <p className="text-xs text-[#6E5F67] mt-0.5">{count} curated gifts</p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8B7B83] shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Shop by Recipient */}
      <div className="space-y-2.5">
        <h2 className="font-display text-lg font-bold text-[#1B1418]">Who are you gifting?</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {AUDIENCE_FILTERS.filter((a) => a !== 'Anyone').map((aud) => (
            <button
              key={aud}
              type="button"
              onClick={() => onPickAudience(aud)}
              className="p-3.5 rounded-2xl bg-white border border-[#E8DFD7] hover:border-rose-400 text-left cursor-pointer active:scale-[0.99] transition-all"
            >
              <p className="text-sm font-semibold text-[#1B1418]">{aud}</p>
              <p className="text-[11px] text-[#6E5F67] mt-0.5">
                {
                  GIFT_PRODUCTS.filter((p) =>
                    p.audience.includes(aud as Exclude<RecipientAudience, 'Anyone'>)
                  ).length
                }{' '}
                gifts
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Shop by Occasion */}
      <div className="space-y-2.5">
        <h2 className="font-display text-lg font-bold text-[#1B1418]">Shop by Occasion</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {GIFT_OCCASIONS.filter((o) => o !== 'All Occasions').map((occasion) => (
            <button
              key={occasion}
              type="button"
              onClick={() => onPickOccasion(occasion)}
              className="p-3.5 rounded-2xl bg-white border border-[#E8DFD7] hover:border-rose-400 text-left cursor-pointer active:scale-[0.99] transition-all"
            >
              <p className="text-sm font-semibold text-[#1B1418]">{occasion}</p>
              <p className="text-[11px] text-[#6E5F67] mt-0.5">
                {
                  GIFT_PRODUCTS.filter((p) =>
                    p.occasions.includes(occasion as Exclude<GiftOccasion, 'All Occasions'>)
                  ).length
                }{' '}
                gifts
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Shop by Budget */}
      <div className="space-y-2.5">
        <h2 className="font-display text-lg font-bold text-[#1B1418]">Shop by Budget</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {BUDGET_FILTERS.filter((b) => b.id !== 'all').map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onPickBudget(b.id)}
              className="p-3.5 rounded-2xl bg-white border border-[#E8DFD7] hover:border-rose-500 text-left cursor-pointer active:scale-[0.99] transition-all"
            >
              <p className="text-xs sm:text-sm font-semibold text-[#1B1418]">{b.label}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
