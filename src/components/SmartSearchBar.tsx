import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpDown, Search, Sparkles, TrendingUp, X } from 'lucide-react';
import type { BudgetFilter, GiftProduct, SortOption } from '../types';
import { BUDGET_FILTERS, formatINR, TRENDING_SEARCHES } from '../data/gifts';
import { matchesSmartSearch, parseSmartQuery } from '../utils/smartSearch';

interface SmartSearchBarProps {
  allProducts: GiftProduct[];
  searchQuery: string;
  sortBy: SortOption;
  onChangeSearch: (q: string) => void;
  onChangeSort: (s: SortOption) => void;
  onSelectBudget: (b: BudgetFilter) => void;
  onOpenProduct: (product: GiftProduct) => void;
}

const PLACEHOLDER_HINTS = [
  'Search "linen shirt for dad" or "kurta"...',
  'Try "chocolate cake under 1500"...',
  'Search "pearl necklace for wife" or "perfume"...',
  'Try "kapde", "ghadi", "phool", or "hamper"...',
  'Search "watch", "headphones", or "jade plant"...',
];

export const SmartSearchBar: React.FC<SmartSearchBarProps> = ({
  allProducts,
  searchQuery,
  sortBy,
  onChangeSearch,
  onChangeSort,
  onSelectBudget,
  onOpenProduct,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHintIdx((prev) => (prev + 1) % PLACEHOLDER_HINTS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const parsed = parseSmartQuery(searchQuery);
  const liveMatches = searchQuery.trim()
    ? allProducts.filter((p) => matchesSmartSearch(p, parsed))
    : [];

  return (
    <div ref={containerRef} className="relative z-20">
      <div className="flex items-center gap-2">
        {/* Elevated Search Input */}
        <div
          className={`relative flex-1 rounded-2xl bg-white transition-all ${
            isFocused
              ? 'ring-2 ring-rose-700 shadow-lg border border-rose-200'
              : 'border border-[#E8DFD7] shadow-2xs'
          }`}
        >
          <Search className="w-4 h-4 text-rose-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setIsFocused(true)}
            onChange={(e) => {
              onChangeSearch(e.target.value);
              setIsFocused(true);
            }}
            placeholder={PLACEHOLDER_HINTS[hintIdx]}
            aria-label="Smart gift search"
            className="w-full h-12 pl-10 pr-10 rounded-2xl bg-transparent text-sm text-[#1B1418] placeholder:text-[#8B7B83] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#F3EDE7] hover:bg-[#E8DFD7] flex items-center justify-center text-[#5C4F56] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort Selector */}
        <div className="relative shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#5C4F56] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            aria-label="Sort gifts"
            value={sortBy}
            onChange={(e) => onChangeSort(e.target.value as SortOption)}
            className="h-12 pl-8 pr-6 rounded-2xl border border-[#E8DFD7] bg-white text-xs font-semibold text-[#1B1418] shadow-2xs focus:outline-none focus:ring-2 focus:ring-rose-700 cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Low–High</option>
            <option value="price-desc">High–Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Interactive Dropdown Suggestions & Instant Previews */}
      {isFocused && (
        <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white border border-[#E8DFD7] shadow-2xl p-4 space-y-4 max-h-[70vh] overflow-y-auto animate-sheet-rise">
          {!searchQuery.trim() ? (
            <>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-[#6E5F67] flex items-center gap-1.5 mb-2.5">
                  <TrendingUp className="w-3.5 h-3.5 text-rose-700" />
                  <span>Popular Searches (English &amp; Hinglish)</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TRENDING_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        onChangeSearch(term);
                        setIsFocused(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#F3EDE7] hover:bg-rose-50 hover:text-rose-800 text-xs font-medium text-[#1B1418] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E8DFD7]">
                <p className="text-[11px] font-bold tracking-wider text-[#6E5F67] mb-2">
                  Shop Quickly by Budget
                </p>
                <div className="flex flex-wrap gap-2">
                  {BUDGET_FILTERS.filter((b) => b.id !== 'all').map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        onSelectBudget(b.id);
                        setIsFocused(false);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-[#E8DFD7] hover:border-rose-400 text-xs font-semibold text-[#1B1418] cursor-pointer"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#3C3036] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-rose-700" />
                  <span>
                    {liveMatches.length} matching{' '}
                    {liveMatches.length === 1 ? 'gift' : 'gifts'}
                    {parsed.detectedHints.length > 0
                      ? ` · ${parsed.detectedHints.join(', ')}`
                      : ''}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => setIsFocused(false)}
                  className="text-xs font-bold text-rose-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Show all</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {liveMatches.length === 0 ? (
                <p className="text-xs text-[#6E5F67] py-2">
                  No exact match—try words like “shirt”, “watch”, “cake”, “perfume”, or “under 1500”.
                </p>
              ) : (
                <div className="divide-y divide-[#F3EDE7]">
                  {liveMatches.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setIsFocused(false);
                        onOpenProduct(item);
                      }}
                      className="w-full py-2.5 flex items-center gap-3 text-left hover:bg-[#FAF7F4] rounded-xl px-2 transition-colors cursor-pointer"
                    >
                      <img
                        src={item.imageSrc}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#F3EDE7]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[#1B1418] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#6E5F67] truncate">
                          {item.category} · {item.dispatchTime}
                        </p>
                      </div>
                      <span className="font-mono text-xs sm:text-sm font-bold text-[#1B1418] shrink-0 tabular-nums">
                        {formatINR(item.price)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
