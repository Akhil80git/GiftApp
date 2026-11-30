import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Gift,
  Heart,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { CardThemeId, GiftOccasion, GiftProduct } from '../types';
import { CARD_THEMES, formatINR } from '../data/gifts';

interface GiftRevealStudioModalProps {
  isOpen: boolean;
  items: { product: GiftProduct; quantity?: number }[];
  defaultOccasion?: Exclude<GiftOccasion, 'All Occasions'>;
  defaultNote?: string;
  onClose: () => void;
  onSendToBag?: () => void;
}

const OCCASION_THEMES: {
  id: Exclude<GiftOccasion, 'All Occasions'>;
  headline: string;
  ribbonClass: string;
  sealBg: string;
  glowClass: string;
}[] = [
  {
    id: 'Birthday',
    headline: 'A Birthday Keepsake, Sealed For You',
    ribbonClass: 'from-rose-700 via-rose-500 to-rose-700',
    sealBg: 'from-amber-400 via-amber-500 to-amber-700',
    glowClass: 'from-[#2A1020] via-[#3A1429] to-[#190F18]',
  },
  {
    id: 'Anniversary',
    headline: 'Celebrating Every Year Together',
    ribbonClass: 'from-amber-600 via-amber-400 to-amber-600',
    sealBg: 'from-rose-600 via-rose-700 to-rose-900',
    glowClass: 'from-[#1E1418] via-[#331B24] to-[#161014]',
  },
  {
    id: 'Wedding',
    headline: 'With Warmest Blessings for Forever',
    ribbonClass: 'from-emerald-700 via-emerald-500 to-emerald-700',
    sealBg: 'from-amber-300 via-amber-500 to-amber-700',
    glowClass: 'from-[#101F1C] via-[#1B312B] to-[#111716]',
  },
  {
    id: 'Festive',
    headline: 'Light, Joy & Handpicked Warmth',
    ribbonClass: 'from-amber-700 via-orange-500 to-amber-700',
    sealBg: 'from-amber-400 via-yellow-500 to-amber-700',
    glowClass: 'from-[#241410] via-[#3A1D12] to-[#171110]',
  },
  {
    id: 'Thank You',
    headline: 'A Quiet Token of Gratitude',
    ribbonClass: 'from-stone-600 via-stone-400 to-stone-600',
    sealBg: 'from-rose-500 via-rose-700 to-rose-800',
    glowClass: 'from-[#1B171A] via-[#2A2226] to-[#141113]',
  },
];

export const GiftRevealStudioModal: React.FC<GiftRevealStudioModalProps> = ({
  isOpen,
  items,
  defaultOccasion = 'Birthday',
  defaultNote = '',
  onClose,
  onSendToBag,
}) => {
  const [recipientName, setRecipientName] = useState('Aarav');
  const [senderName, setSenderName] = useState('With love');
  const [occasion, setOccasion] = useState<Exclude<GiftOccasion, 'All Occasions'>>(defaultOccasion);
  const [cardThemeId, setCardThemeId] = useState<CardThemeId>('ivory');
  const [message, setMessage] = useState(
    defaultNote ||
      'Wishing you a celebration filled with warmth, laughter, and moments worth keeping.'
  );
  const [unboxed, setUnboxed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setUnboxed(false);
      if (defaultNote) setMessage(defaultNote);
      setOccasion(defaultOccasion);
    }
  }, [isOpen, defaultNote, defaultOccasion]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTheme =
    OCCASION_THEMES.find((o) => o.id === occasion) ?? OCCASION_THEMES[0];
  const activeCard =
    CARD_THEMES.find((c) => c.id === cardThemeId) ?? CARD_THEMES[0];

  const totalValue = items.reduce(
    (sum, entry) => sum + entry.product.price * (entry.quantity ?? 1),
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#120C10]/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Gift Unboxing Studio"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#FAF7F4] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E8DFD7] max-h-[93vh] flex flex-col overflow-hidden animate-sheet-rise"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E8DFD7] bg-white/85 flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] font-semibold text-rose-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Recipient Experience Simulator</span>
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#1B1418] leading-tight">
              Live Unboxing &amp; Wax-Seal Card Preview
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Unboxing Preview"
            className="w-9 h-9 rounded-full bg-[#F3EDE7] hover:bg-[#E8DFD7] flex items-center justify-center text-[#1B1418] cursor-pointer active:scale-95 transition-transform"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive Satin Box & Wax Seal Unboxing Stage */}
          <div className="lg:col-span-7">
            <div
              className={`relative rounded-3xl bg-gradient-to-br ${activeTheme.glowClass} p-5 sm:p-7 text-white border border-amber-300/20 shadow-2xl overflow-hidden min-h-[390px] flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-amber-200/90">
                <span className="font-semibold tracking-wide">
                  {occasion} Edition Keepsake Box
                </span>
                {unboxed && (
                  <button
                    type="button"
                    onClick={() => setUnboxed(false)}
                    className="inline-flex items-center gap-1 text-white/80 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Re-Seal Box</span>
                  </button>
                )}
              </div>

              {!unboxed ? (
                /* SEALED STATE — Click Wax Seal to Open */
                <div className="my-auto py-6 flex flex-col items-center text-center space-y-5 animate-fade-up">
                  <div className="relative w-56 h-44 sm:w-64 sm:h-48 rounded-2xl bg-[#FAF7F4] shadow-2xl border border-amber-200/40 flex flex-col items-center justify-center overflow-hidden">
                    {/* Horizontal & Vertical Satin Ribbons */}
                    <div
                      className={`absolute inset-y-0 w-7 bg-gradient-to-r ${activeTheme.ribbonClass} shadow-md`}
                    />
                    <div
                      className={`absolute inset-x-0 h-7 bg-gradient-to-b ${activeTheme.ribbonClass} shadow-md`}
                    />

                    {/* Embossed Interactive Brass/Rose Wax Seal */}
                    <button
                      type="button"
                      onClick={() => setUnboxed(true)}
                      className={`relative z-10 w-18 h-18 rounded-full bg-gradient-to-br ${activeTheme.sealBg} shadow-xl border-2 border-amber-100/70 flex flex-col items-center justify-center text-white cursor-pointer hover:scale-110 active:scale-95 transition-transform duration-200`}
                    >
                      <Gift className="w-6 h-6" />
                      <span className="text-[9px] font-bold tracking-wider uppercase mt-0.5">
                        Tap Seal
                      </span>
                    </button>
                  </div>

                  <div className="space-y-1 max-w-xs">
                    <p className="font-display text-lg sm:text-xl font-bold text-white">
                      For {recipientName || 'Someone Special'}
                    </p>
                    <p className="text-xs text-stone-300">{activeTheme.headline}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setUnboxed(true)}
                    className="px-5 py-2.5 rounded-2xl bg-white text-[#1B1418] hover:bg-amber-50 text-xs font-bold shadow-lg cursor-pointer active:scale-95 transition-all"
                  >
                    Break Wax Seal &amp; Unbox →
                  </button>
                </div>
              ) : (
                /* UNBOXED STATE — Card + Curated Gifts Revealed */
                <div className="my-auto py-3 space-y-4 animate-trail-reveal">
                  {/* Stationery Card */}
                  <div
                    className={`p-4 sm:p-5 rounded-2xl border shadow-lg ${activeCard.bgClass} ${activeCard.borderClass}`}
                  >
                    <p className={`text-[10px] font-semibold uppercase tracking-wider ${activeCard.subtextClass}`}>
                      {occasion} Keepsake Note
                    </p>
                    <p className={`font-display text-lg font-bold mt-1 ${activeCard.textClass}`}>
                      Dear {recipientName || 'Friend'},
                    </p>
                    <p className={`text-xs sm:text-sm italic leading-relaxed mt-1.5 ${activeCard.textClass}`}>
                      “{message}”
                    </p>
                    <p className={`text-xs font-semibold mt-3 flex items-center gap-1 ${activeCard.subtextClass}`}>
                      <Heart className="w-3 h-3 fill-rose-600 text-rose-600" />
                      <span>— {senderName || 'You'}</span>
                    </p>
                  </div>

                  {/* Gift Items Nested in Velvet Tray */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-amber-200">
                      Inside their velvet-lined keepsake box ({items.length}{' '}
                      {items.length === 1 ? 'gift' : 'gifts'} · Price-free slip):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-44 overflow-y-auto pr-1">
                      {items.map((entry) => (
                        <div
                          key={entry.product.id}
                          className="p-2 rounded-xl bg-white/10 border border-white/15 flex items-center gap-2.5"
                        >
                          <img
                            src={entry.product.imageSrc}
                            alt={entry.product.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white line-clamp-1">
                              {entry.product.name}
                            </p>
                            <p className="text-[10px] text-stone-300">
                              {entry.product.category.split('&')[0].trim()}
                              {entry.quantity && entry.quantity > 1 ? ` · Qty ${entry.quantity}` : ''}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-stone-300">
                <span>Price-free recipient packing slip</span>
                <span className="font-mono text-amber-200">
                  Value: {formatINR(totalValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Live Customizer Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#1B1418]">
                1. Celebration Occasion
              </label>
              <div className="flex flex-wrap gap-1.5">
                {OCCASION_THEMES.map((occ) => (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => setOccasion(occ.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      occasion === occ.id
                        ? 'bg-[#1B1418] text-white'
                        : 'bg-white border border-[#E8DFD7] text-[#5C4F56] hover:bg-[#F3EDE7]'
                    }`}
                  >
                    {occ.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-[#6E5F67] mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DFD7] bg-white text-xs text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#6E5F67] mb-1">
                  Signed From
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8DFD7] bg-white text-xs text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6E5F67] mb-1">
                Personal Note Inside Card
              </label>
              <textarea
                rows={3}
                maxLength={180}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E8DFD7] bg-white text-xs text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold text-[#6E5F67]">
                Stationery Paper Finish
              </label>
              <div className="grid grid-cols-3 gap-2">
                {CARD_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setCardThemeId(theme.id)}
                    className={`p-2 rounded-xl border text-[11px] font-semibold text-center cursor-pointer transition-all ${
                      cardThemeId === theme.id
                        ? 'border-rose-700 ring-2 ring-rose-700/20 bg-rose-50 text-rose-800'
                        : 'border-[#E8DFD7] bg-white text-[#5C4F56] hover:bg-[#F3EDE7]'
                    }`}
                  >
                    {theme.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex gap-2.5">
              {!unboxed && (
                <button
                  type="button"
                  onClick={() => setUnboxed(true)}
                  className="flex-1 py-3 px-4 rounded-xl border border-[#E8DFD7] bg-white hover:bg-[#F3EDE7] text-xs font-bold text-[#1B1418] cursor-pointer active:scale-95 transition-all"
                >
                  Open Box Preview
                </button>
              )}
              {onSendToBag && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSendToBag();
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                >
                  <span>Proceed to Gift Bag</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
