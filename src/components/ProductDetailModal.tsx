import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import type { CartItem, GiftProduct } from '../types';
import { ProductDetailSection } from './ProductDetailSection';

interface ProductDetailModalProps {
  product: GiftProduct | null;
  allProducts: GiftProduct[];
  cart: CartItem[];
  savedIds: string[];
  initialColorName?: string;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onClose: () => void;
  onRecordView?: (productId: string) => void;
  onQuickAddRelated: (product: GiftProduct, colorName: string) => void;
  onDecrementRelated: (productId: string) => void;
  onAddToBag: (item: CartItem, openCheckoutImmediately: boolean) => void;
}

interface TrailEntry {
  key: string;
  product: GiftProduct;
  initialColorName?: string;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  allProducts,
  cart,
  savedIds,
  initialColorName,
  isSaved,
  onToggleSave,
  onClose,
  onRecordView,
  onQuickAddRelated,
  onDecrementRelated,
  onAddToBag,
}) => {
  const [trail, setTrail] = useState<TrailEntry[]>([]);
  const [zoomState, setZoomState] = useState<{
    product: GiftProduct;
    photoIdx: number;
  } | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  // Initialize fresh trail ONLY when opening a product from outside feed
  useEffect(() => {
    if (!product) {
      setTrail([]);
      setZoomState(null);
      return;
    }
    setTrail([
      {
        key: `${product.id}-root`,
        product,
        initialColorName,
      },
    ]);
    setZoomState(null);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0 });
    }
  }, [product, initialColorName]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomState) setZoomState(null);
        else onClose();
      }
      if (zoomState) {
        const len = Math.max(1, zoomState.product.images.length);
        if (e.key === 'ArrowRight') {
          setZoomState((z) => (z ? { ...z, photoIdx: (z.photoIdx + 1) % len } : null));
        }
        if (e.key === 'ArrowLeft') {
          setZoomState((z) => (z ? { ...z, photoIdx: (z.photoIdx - 1 + len) % len } : null));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, zoomState, onClose]);

  if (!product || trail.length === 0) return null;

  // Opens suggested product RIGHT BELOW the suggestion shelf without scrolling back to top
  const handleSelectSuggestionInPlace = (clicked: GiftProduct, triggerIndex: number) => {
    onRecordView?.(clicked.id);
    setTrail((prev) => [
      ...prev.slice(0, triggerIndex + 1),
      {
        key: `${clicked.id}-${triggerIndex + 1}-${Date.now()}`,
        product: clicked,
      },
    ]);
  };

  const handleRemoveTrailIndex = (idx: number) => {
    setTrail((prev) => prev.slice(0, idx));
  };

  const scrollToTrailStep = (idx: number) => {
    const el = document.getElementById(`pdp-trail-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const zoomGallery =
    zoomState && zoomState.product.images.length > 0
      ? zoomState.product.images
      : zoomState
        ? [{ url: zoomState.product.imageSrc, label: 'Front Studio' }]
        : [];
  const safeZoomIdx =
    zoomState && zoomGallery.length > 0 ? zoomState.photoIdx % zoomGallery.length : 0;
  const activeZoomPhoto = zoomGallery[safeZoomIdx];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1B1418]/65 backdrop-blur-xs p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E8DFD7] max-h-[94vh] flex flex-col overflow-hidden animate-sheet-rise"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Drag Handle */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0 bg-white">
          <div className="w-10 h-1 rounded-full bg-[#D8CCC2]" />
        </div>

        {/* Sticky Modal Header + Continuous Discovery Trail Pills */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 border-b border-[#E8DFD7] bg-[#FAF7F4]/95 backdrop-blur-md shrink-0 gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
            {trail.length === 1 ? (
              <div className="flex items-center gap-1.5 text-xs text-[#6E5F67] truncate">
                <span className="font-semibold text-[#1B1418] truncate">{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{product.images.length} studio views</span>
              </div>
            ) : (
              trail.map((entry, idx) => (
                <React.Fragment key={entry.key}>
                  {idx > 0 && (
                    <span className="text-[#B8A9A0] text-xs shrink-0" aria-hidden="true">
                      ›
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => scrollToTrailStep(idx)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      idx === trail.length - 1
                        ? 'bg-rose-700 text-white'
                        : 'bg-white border border-[#E8DFD7] text-[#1B1418] hover:border-rose-300'
                    }`}
                  >
                    {idx + 1}. {entry.product.name.split(' ').slice(0, 3).join(' ')}
                  </button>
                </React.Fragment>
              ))
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(product.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save gift'}
              className="w-9 h-9 rounded-full bg-white border border-[#E8DFD7] hover:border-rose-300 flex items-center justify-center text-[#1B1418] cursor-pointer active:scale-95 transition-transform"
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-700 text-rose-700' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="w-9 h-9 rounded-full bg-white border border-[#E8DFD7] hover:bg-[#F3EDE7] flex items-center justify-center text-[#1B1418] cursor-pointer active:scale-95 transition-transform"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Continuous Scrollable Body — Zero Forced Jump-to-Top! */}
        <div
          ref={scrollContainerRef}
          className="overflow-y-auto flex-1 p-4 sm:p-6 lg:p-8 pb-12"
        >
          {trail.map((entry, idx) => (
            <ProductDetailSection
              key={entry.key}
              product={entry.product}
              allProducts={allProducts}
              cart={cart}
              savedIds={savedIds}
              initialColorName={entry.initialColorName}
              trailIndex={idx}
              activeHighlightedChildId={trail[idx + 1]?.product.id}
              onToggleSave={onToggleSave}
              onSelectSuggestion={handleSelectSuggestionInPlace}
              onQuickAddRelated={onQuickAddRelated}
              onDecrementRelated={onDecrementRelated}
              onAddToBag={onAddToBag}
              onOpenZoom={(p, photoIdx) => setZoomState({ product: p, photoIdx })}
              onRemoveFromTrail={idx > 0 ? () => handleRemoveTrailIndex(idx) : undefined}
            />
          ))}
        </div>
      </div>

      {/* Shared Fullscreen Multi-Angle Zoom Lightbox */}
      {zoomState && activeZoomPhoto && (
        <div
          className="fixed inset-0 z-[60] bg-[#120C10]/95 flex flex-col items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setZoomState(null);
          }}
        >
          <div className="w-full max-w-4xl flex items-center justify-between text-white mb-3">
            <p className="text-sm font-semibold truncate">
              {zoomState.product.name} ·{' '}
              <span className="text-rose-300">{activeZoomPhoto.label}</span>
            </p>
            <button
              type="button"
              onClick={() => setZoomState(null)}
              aria-label="Close zoom view"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative w-full max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden bg-[#1B1418]"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || zoomGallery.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const diff = touchStartX.current - endX;
              if (Math.abs(diff) > 38) {
                setZoomState((z) =>
                  z
                    ? {
                        ...z,
                        photoIdx:
                          diff > 0
                            ? (z.photoIdx + 1) % zoomGallery.length
                            : (z.photoIdx - 1 + zoomGallery.length) % zoomGallery.length,
                      }
                    : null
                );
              }
              touchStartX.current = null;
            }}
          >
            <img
              src={activeZoomPhoto.url}
              alt={`${zoomState.product.name} - ${activeZoomPhoto.label}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />

            {zoomGallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setZoomState((z) =>
                      z
                        ? {
                            ...z,
                            photoIdx: (z.photoIdx - 1 + zoomGallery.length) % zoomGallery.length,
                          }
                        : null
                    )
                  }
                  aria-label="Previous zoomed photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoomState((z) =>
                      z ? { ...z, photoIdx: (z.photoIdx + 1) % zoomGallery.length } : null
                    )
                  }
                  aria-label="Next zoomed photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {zoomGallery.length > 1 && (
            <div className="flex gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
              {zoomGallery.map((img, idx) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() =>
                    setZoomState((z) => (z ? { ...z, photoIdx: idx } : null))
                  }
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    idx === safeZoomIdx
                      ? 'bg-rose-700 text-white'
                      : 'bg-white/15 text-white/80 hover:bg-white/25'
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
