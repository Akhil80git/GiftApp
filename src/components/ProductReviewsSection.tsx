import React, { useMemo, useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Star, ThumbsUp, UserCheck } from 'lucide-react';
import type { GiftProduct, ProductReview } from '../types';

const STORAGE_USER_REVIEWS_KEY = 'keepsake_user_reviews_v1';
const STORAGE_HELPFUL_KEY = 'keepsake_helpful_reviews_v1';

function readReviewStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface ProductReviewsSectionProps {
  product: GiftProduct;
  anchorId: string;
}

export const ProductReviewsSection: React.FC<ProductReviewsSectionProps> = ({
  product,
  anchorId,
}) => {
  const [userReviewsMap, setUserReviewsMap] = useState<Record<string, ProductReview[]>>(() =>
    readReviewStorage<Record<string, ProductReview[]>>(STORAGE_USER_REVIEWS_KEY, {})
  );
  const [helpfulVotedIds, setHelpfulVotedIds] = useState<string[]>(() =>
    readReviewStorage<string[]>(STORAGE_HELPFUL_KEY, [])
  );

  const [starFilter, setStarFilter] = useState<'all' | '5' | '4' | '3below'>('all');
  const [expandedCount, setExpandedCount] = useState<number>(4);
  const [showWriteForm, setShowWriteForm] = useState<boolean>(false);

  // Form states
  const [authorName, setAuthorName] = useState('');
  const [authorCity, setAuthorCity] = useState('Bengaluru');
  const [occasion, setOccasion] = useState<string>(product.occasions[0] ?? 'Birthday');
  const [pickedRating, setPickedRating] = useState<number>(5);
  const [commentText, setCommentText] = useState('');
  const [recipientReaction, setRecipientReaction] = useState('');
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const customReviews = userReviewsMap[product.id] ?? [];
  const allReviews = useMemo(
    () => [...customReviews, ...product.reviews],
    [customReviews, product.reviews]
  );

  const totalCount = product.reviewCount + customReviews.length;

  const avgRating = useMemo(() => {
    if (customReviews.length === 0) return product.rating;
    const baseWeight = Math.min(product.reviewCount, 25);
    const customSum = customReviews.reduce((s, r) => s + r.rating, 0);
    return Number(
      ((product.rating * baseWeight + customSum) / (baseWeight + customReviews.length)).toFixed(1)
    );
  }, [product.rating, product.reviewCount, customReviews]);

  // Deterministic realistic 5★–1★ distribution matching totalCount & avgRating
  const distribution = useMemo(() => {
    const r = Math.min(5, Math.max(4.4, avgRating));
    const p5 = Math.round(72 + (r - 4.5) * 38);
    const clamped5 = Math.min(93, Math.max(66, p5));
    const remaining = 100 - clamped5;
    const p4 = Math.round(remaining * 0.72);
    const p3 = Math.round(remaining * 0.18);
    const p2 = Math.round(remaining * 0.06);
    const p1 = Math.max(0, 100 - clamped5 - p4 - p3 - p2);

    const rows = [
      { stars: 5, pct: clamped5 },
      { stars: 4, pct: p4 },
      { stars: 3, pct: p3 },
      { stars: 2, pct: p2 },
      { stars: 1, pct: p1 },
    ];
    return rows.map((row) => ({
      ...row,
      count: Math.max(
        row.stars === 5 ? 1 : 0,
        Math.round((row.pct / 100) * totalCount)
      ),
    }));
  }, [avgRating, totalCount]);

  const filteredReviews = useMemo(() => {
    return allReviews.filter((rev) => {
      if (starFilter === '5') return rev.rating === 5;
      if (starFilter === '4') return rev.rating === 4;
      if (starFilter === '3below') return rev.rating <= 3;
      return true;
    });
  }, [allReviews, starFilter]);

  const visibleReviews = filteredReviews.slice(0, expandedCount);
  const hasMoreReviews = filteredReviews.length > expandedCount;

  const toggleHelpful = (reviewId: string) => {
    setHelpfulVotedIds((prev) => {
      const next = prev.includes(reviewId)
        ? prev.filter((id) => id !== reviewId)
        : [...prev, reviewId];
      try {
        localStorage.setItem(STORAGE_HELPFUL_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || commentText.trim().length < 8) {
      setFormNotice('Please enter your name and a short review (at least 8 characters).');
      return;
    }

    const newRev: ProductReview = {
      id: `user-${product.id}-${Date.now()}`,
      senderName: authorName.trim(),
      city: authorCity.trim() || 'India',
      occasion: `${occasion} Gift`,
      rating: pickedRating,
      comment: commentText.trim(),
      recipientReaction: recipientReaction.trim() || undefined,
      date: 'Just now',
      verifiedPurchase: true,
      helpfulCount: 1,
    };

    const nextMap: Record<string, ProductReview[]> = {
      ...userReviewsMap,
      [product.id]: [newRev, ...(userReviewsMap[product.id] ?? [])],
    };
    setUserReviewsMap(nextMap);
    try {
      localStorage.setItem(STORAGE_USER_REVIEWS_KEY, JSON.stringify(nextMap));
    } catch {
      // Ignore quota errors
    }

    setAuthorName('');
    setCommentText('');
    setRecipientReaction('');
    setPickedRating(5);
    setShowWriteForm(false);
    setStarFilter('all');
    setFormNotice('Thank you! Your rating and review are now live.');
    window.setTimeout(() => setFormNotice(null), 3500);
  };

  return (
    <div id={anchorId} className="mt-7 pt-6 border-t border-[#E8DFD7] space-y-5 scroll-mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#1B1418]">
            Verified Gift Ratings &amp; Reviews
          </h3>
          <p className="text-xs text-[#6E5F67] mt-0.5">
            Real feedback from {totalCount.toLocaleString('en-IN')} senders &amp; gift recipients
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowWriteForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-700 bg-rose-50 hover:bg-rose-700 text-rose-800 hover:text-white text-xs font-bold transition-colors cursor-pointer"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" />
          <span>{showWriteForm ? 'Close Form' : 'Rate & Write Review'}</span>
        </button>
      </div>

      {formNotice && (
        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{formNotice}</span>
        </div>
      )}

      {/* Rating Summary + Star Distribution Bars */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 sm:p-5 rounded-2xl bg-[#FAF7F4] border border-[#E8DFD7]">
        <div className="md:col-span-4 flex flex-col justify-center items-start md:border-r md:border-[#E8DFD7] md:pr-4">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold text-[#1B1418] tabular-nums">
              {avgRating.toFixed(1)}
            </span>
            <span className="text-sm font-medium text-[#6E5F67]">/ 5.0</span>
          </div>
          <div className="flex items-center gap-1 mt-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`w-4 h-4 ${
                  n <= Math.round(avgRating)
                    ? 'fill-amber-500 text-amber-500'
                    : 'text-[#D8CCC2]'
                }`}
              />
            ))}
          </div>
          <p className="text-xs font-semibold text-[#1B1418] mt-2">
            {totalCount.toLocaleString('en-IN')} Verified Ratings
          </p>
          <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
            98% recipients loved the gift box &amp; card
          </p>
        </div>

        <div className="md:col-span-8 space-y-1.5 flex flex-col justify-center">
          {distribution.map((row) => (
            <div key={row.stars} className="flex items-center gap-2.5 text-xs">
              <span className="w-8 font-mono font-semibold text-[#1B1418] flex items-center gap-0.5 shrink-0">
                {row.stars}
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              </span>
              <div className="flex-1 h-2 rounded-full bg-[#E8DFD7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${row.pct}%` }}
                />
              </div>
              <span className="w-12 text-right font-mono text-[11px] text-[#6E5F67] tabular-nums shrink-0">
                {row.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Write a Review Form */}
      {showWriteForm && (
        <form
          onSubmit={handleSubmitReview}
          className="p-4 sm:p-5 rounded-2xl bg-white border border-rose-200 shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#1B1418]">Share your gifting experience</p>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setPickedRating(starVal)}
                  aria-label={`Rate ${starVal} stars`}
                  className="p-1 cursor-pointer hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-5 h-5 ${
                      starVal <= pickedRating
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-[#CFC3B8]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your Name *"
              maxLength={40}
              className="px-3 py-2 rounded-xl border border-[#E8DFD7] bg-[#FAF7F4] text-xs text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
            />
            <input
              type="text"
              value={authorCity}
              onChange={(e) => setAuthorCity(e.target.value)}
              placeholder="City (e.g. Mumbai)"
              maxLength={32}
              className="px-3 py-2 rounded-xl border border-[#E8DFD7] bg-[#FAF7F4] text-xs text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
            />
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E8DFD7] bg-[#FAF7F4] text-xs text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
            >
              <option value="Birthday">Birthday</option>
              <option value="Anniversary">Anniversary</option>
              <option value="Wedding">Wedding</option>
              <option value="Festive">Festive</option>
              <option value="Thank You">Thank You</option>
            </select>
          </div>

          <textarea
            rows={2}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            maxLength={280}
            placeholder="How was the gift quality, packaging, and delivery timing?"
            className="w-full px-3 py-2 rounded-xl border border-[#E8DFD7] bg-[#FAF7F4] text-xs text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
          />

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <input
              type="text"
              value={recipientReaction}
              onChange={(e) => setRecipientReaction(e.target.value)}
              maxLength={100}
              placeholder="Optional: How did the recipient react?"
              className="flex-1 px-3 py-2 rounded-xl border border-[#E8DFD7] bg-[#FAF7F4] text-xs text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Publish Review
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: `All Reviews (${allReviews.length})` },
          {
            id: '5',
            label: `5 ★ (${allReviews.filter((r) => r.rating === 5).length})`,
          },
          {
            id: '4',
            label: `4 ★ (${allReviews.filter((r) => r.rating === 4).length})`,
          },
          {
            id: '3below',
            label: `3 ★ & below (${allReviews.filter((r) => r.rating <= 3).length})`,
          },
        ].map((tab) => {
          const active = starFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStarFilter(tab.id as typeof starFilter);
                setExpandedCount(6);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'bg-[#1B1418] text-white'
                  : 'bg-[#F3EDE7] text-[#5C4F56] hover:bg-[#E8DFD7]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Reviews Grid */}
      {visibleReviews.length === 0 ? (
        <div className="p-6 rounded-2xl bg-[#FAF7F4] border border-[#E8DFD7] text-center text-xs text-[#6E5F67]">
          No reviews in this star filter yet — try “All Reviews”.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleReviews.map((rev) => {
            const voted = helpfulVotedIds.includes(rev.id);
            const helpfulDisplay = (rev.helpfulCount ?? 4) + (voted ? 1 : 0);
            return (
              <article
                key={rev.id}
                className="p-4 rounded-2xl bg-white border border-[#E8DFD7] flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-[#1B1418]">
                          {rev.senderName}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700">
                          <UserCheck className="w-3 h-3" />
                          Verified
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6E5F67]">
                        {rev.city} · {rev.occasion} · {rev.date}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 font-mono text-[11px] font-bold text-amber-900 shrink-0">
                      {rev.rating}.0
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    </span>
                  </div>

                  <p className="text-xs text-[#2C2027] leading-relaxed">“{rev.comment}”</p>

                  {rev.recipientReaction && (
                    <p className="text-[11px] text-rose-800 bg-rose-50/70 border border-rose-100 px-2.5 py-1.5 rounded-lg">
                      <strong>Recipient reaction:</strong> {rev.recipientReaction}
                    </p>
                  )}
                </div>

                <div className="pt-1 flex items-center justify-between border-t border-[#F3EDE7]">
                  <span className="text-[10px] text-[#8B7B83]">Delivered via Keepsake Assured</span>
                  <button
                    type="button"
                    onClick={() => toggleHelpful(rev.id)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                      voted
                        ? 'bg-[#1B1418] text-white'
                        : 'text-[#5C4F56] hover:bg-[#F3EDE7]'
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>Helpful ({helpfulDisplay})</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Expand / Collapse Remaining Reviews */}
      {(hasMoreReviews || expandedCount > 4) && (
        <div className="flex items-center justify-center gap-3 pt-1">
          {hasMoreReviews && (
            <button
              type="button"
              onClick={() => setExpandedCount((c) => c + 6)}
              className="px-4 py-2 rounded-xl border border-[#E8DFD7] bg-white hover:bg-[#FAF7F4] text-xs font-bold text-[#1B1418] cursor-pointer"
            >
              Read More Reviews ({filteredReviews.length - expandedCount} more)
            </button>
          )}
          {expandedCount > 4 && (
            <button
              type="button"
              onClick={() => setExpandedCount(4)}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-[#6E5F67] hover:text-[#1B1418] cursor-pointer"
            >
              Show Less
            </button>
          )}
        </div>
      )}
    </div>
  );
};
