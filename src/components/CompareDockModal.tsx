import React, { useEffect } from 'react';
import { Check, Columns2, ShoppingBag, Star, Trash2, X } from 'lucide-react';
import type { CartItem, GiftProduct } from '../types';
import { formatINR } from '../data/gifts';

interface CompareDockModalProps {
  isOpen: boolean;
  products: GiftProduct[];
  cart: CartItem[];
  onClose: () => void;
  onRemoveFromCompare: (id: string) => void;
  onClearCompare: () => void;
  onQuickAdd: (product: GiftProduct, colorName: string) => void;
  onOpenDetails: (product: GiftProduct) => void;
}

export const CompareDockModal: React.FC<CompareDockModalProps> = ({
  isOpen,
  products,
  cart,
  onClose,
  onRemoveFromCompare,
  onClearCompare,
  onQuickAdd,
  onOpenDetails,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || products.length === 0) return null;

  const lowestPrice = Math.min(...products.map((p) => p.price));
  const highestRating = Math.max(...products.map((p) => p.rating));

  const getQty = (id: string) =>
    cart.filter((i) => i.productId === id).reduce((s, i) => s + i.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1B1418]/70 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Compare Gifts Side-by-Side"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E8DFD7] max-h-[90vh] flex flex-col overflow-hidden animate-sheet-rise"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#E8DFD7] bg-[#FAF7F4]/95 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Columns2 className="w-4 h-4 text-rose-700" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B1418] leading-tight">
                Side-by-Side Gift Comparison ({products.length}/3)
              </h2>
              <p className="text-[11px] text-[#6E5F67]">
                Compare price, craftsmanship, box contents, and dispatch speed before sending
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClearCompare();
                onClose();
              }}
              className="text-xs font-semibold text-[#6E5F67] hover:text-rose-700 px-2.5 py-1.5 rounded-lg cursor-pointer"
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison"
              className="w-9 h-9 rounded-full bg-white border border-[#E8DFD7] hover:bg-[#F3EDE7] flex items-center justify-center text-[#1B1418] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="overflow-auto flex-1 p-4 sm:p-6">
          <div
            className="grid gap-4 min-w-[540px]"
            style={{ gridTemplateColumns: `repeat(${products.length}, minmax(0, 1fr))` }}
          >
            {products.map((p) => {
              const qty = getQty(p.id);
              const isBestValue = products.length > 1 && p.price === lowestPrice;
              const isTopRated = products.length > 1 && p.rating === highestRating;

              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-[#E8DFD7] bg-[#FAF7F4]/60 p-3.5 flex flex-col space-y-3"
                >
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F3EDE7]">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDetails(p);
                      }}
                      className="w-full h-full block cursor-pointer"
                    >
                      <img
                        src={p.imageSrc}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFromCompare(p.id)}
                      aria-label={`Remove ${p.name}`}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 text-[#1B1418] hover:text-rose-700 flex items-center justify-center shadow-xs cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold text-[#6E5F67]">
                      {p.category.split('&')[0].trim()}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDetails(p);
                      }}
                      className="text-left text-sm font-bold text-[#1B1418] hover:text-rose-700 line-clamp-2 mt-0.5 cursor-pointer"
                    >
                      {p.name}
                    </button>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#E8DFD7] text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#6E5F67]">Price</span>
                      <span className="font-mono font-bold text-[#1B1418] flex items-center gap-1.5">
                        {formatINR(p.price)}
                        {isBestValue && (
                          <span className="text-[10px] font-sans font-semibold text-emerald-700">
                            Best Value
                          </span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[#6E5F67]">Rating</span>
                      <span className="font-mono font-semibold text-[#1B1418] inline-flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {p.rating.toFixed(1)} ({p.reviewCount})
                        {isTopRated && (
                          <span className="text-[10px] font-sans text-rose-700 ml-1">Top</span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#6E5F67] shrink-0">Dispatch</span>
                      <span className="font-medium text-[#1B1418] text-right truncate">
                        {p.dispatchTime}
                      </span>
                    </div>

                    <div>
                      <span className="text-[#6E5F67] block mb-0.5">Craft &amp; Material</span>
                      <p className="font-medium text-[#1B1418] leading-snug">{p.material}</p>
                    </div>

                    <div>
                      <span className="text-[#6E5F67] block mb-1">Inside the Box</span>
                      <ul className="space-y-0.5 text-[11px] text-[#5C4F56]">
                        {p.boxContents.map((item) => (
                          <li key={item} className="truncate">
                            · {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[#6E5F67]">Monogram</span>
                      <span className="font-medium text-[#1B1418]">
                        {p.supportsMonogram ? 'Custom Engraving' : 'Gift Card Note'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-3">
                    <button
                      type="button"
                      onClick={() => onQuickAdd(p, p.colors[0]?.name ?? 'Standard')}
                      className="w-full py-2.5 px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                    >
                      {qty > 0 ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>In Bag ({qty}) · Add 1 More</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
