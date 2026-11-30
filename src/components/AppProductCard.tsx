import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Images, Minus, Plus, Star } from 'lucide-react';
import type { GiftProduct } from '../types';
import { formatINR } from '../data/gifts';
import { ProductVisual } from './ProductVisual';

interface AppProductCardProps {
  product: GiftProduct;
  isSaved: boolean;
  isCompared?: boolean;
  qtyInBag: number;
  onToggleSave: (productId: string) => void;
  onToggleCompare?: (productId: string) => void;
  onOpenDetails: (product: GiftProduct, initialColorName?: string) => void;
  onQuickAdd: (product: GiftProduct, selectedColorName: string) => void;
  onDecrementFromCard: (productId: string) => void;
}

export const AppProductCard: React.FC<AppProductCardProps> = ({
  product,
  isSaved,
  qtyInBag,
  onToggleSave,
  onOpenDetails,
  onQuickAdd,
  onDecrementFromCard,
}) => {
  const [activeColorName, setActiveColorName] = useState(product.colors[0]?.name ?? 'Standard');
  const [photoIdx, setPhotoIdx] = useState(0);

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [{ url: product.imageSrc, label: 'Front Studio' }];

  const safeIdx = photoIdx < gallery.length ? photoIdx : 0;
  const activePhoto = gallery[safeIdx];

  const activeColor =
    product.colors.find((c) => c.name === activeColorName) ?? product.colors[0];

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const cyclePhoto = (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    setPhotoIdx((prev) => (prev + delta + gallery.length) % gallery.length);
  };

  // Luxury cursor scrub across image horizontally switches studio angles effortlessly
  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gallery.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width));
    const nextIdx = Math.floor(ratio * gallery.length);
    if (nextIdx !== photoIdx) {
      setPhotoIdx(nextIdx);
    }
  };

  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-[#E8DFD7] overflow-hidden shadow-2xs hover:shadow-lg hover:border-rose-300 hover:-translate-y-0.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
      {/* Multi-Angle Studio Product Visual with Cursor Angle Scrub */}
      <div
        className="relative aspect-[4/3] w-full bg-[#F3EDE7] overflow-hidden"
        onMouseMove={handleImageMouseMove}
      >
        <button
          type="button"
          onClick={() => onOpenDetails(product, activeColorName)}
          className="w-full h-full block cursor-pointer"
          aria-label={`Open ${product.name}`}
        >
          <ProductVisual
            imageSrc={activePhoto.url}
            alt={`${product.name} - ${activePhoto.label}`}
            accentHex={activeColor?.hex}
            className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
        </button>

        {/* Top Edge Multi-Angle Scrub Bars */}
        {gallery.length > 1 && (
          <div className="absolute top-1.5 left-2.5 right-2.5 flex gap-1 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
            {gallery.map((img, i) => (
              <span
                key={img.url}
                className={`h-0.5 flex-1 rounded-full transition-colors ${
                  i === safeIdx ? 'bg-white shadow-xs' : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        )}

        {/* Top-Left Single Corner Tag */}
        {(discountPct > 0 || product.editorialTag) && (
          <span className="absolute top-3 left-2.5 px-2 py-0.5 rounded-md bg-rose-700 text-[10px] font-bold text-white shadow-2xs pointer-events-none">
            {discountPct > 0 ? `${discountPct}% OFF` : product.editorialTag}
          </span>
        )}

        {/* Top-Right Wishlist Save Button */}
        <button
          type="button"
          onClick={() => onToggleSave(product.id)}
          aria-label={isSaved ? 'Remove from saved' : 'Save gift'}
          className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center text-[#1B1418] shadow-2xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-700 text-rose-700' : ''}`} />
        </button>

        {/* Left/Right Quick Angle Switchers on Desktop Hover */}
        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => cyclePhoto(e, -1)}
              aria-label="Previous angle"
              className="hidden sm:flex opacity-0 group-hover:opacity-100 transition-opacity absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 text-[#1B1418] items-center justify-center shadow-sm cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => cyclePhoto(e, 1)}
              aria-label="Next angle"
              className="hidden sm:flex opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 text-[#1B1418] items-center justify-center shadow-sm cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Bottom-Left Rating + Review Count Tag */}
        <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md bg-white/95 backdrop-blur-xs flex items-center gap-1 text-[10px] font-semibold font-mono text-[#1B1418] shadow-2xs pointer-events-none">
          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
          <span>{product.rating.toFixed(1)}</span>
          <span className="text-[#8B7B83] font-normal">({product.reviewCount})</span>
        </div>

        {/* Bottom-Right Interactive Multi-Angle Indicator */}
        {gallery.length > 1 && (
          <button
            type="button"
            onClick={(e) => cyclePhoto(e, 1)}
            aria-label={`Switch angle (${safeIdx + 1} of ${gallery.length})`}
            className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-[#1B1418]/80 backdrop-blur-xs text-white flex items-center gap-1 text-[10px] font-medium cursor-pointer"
          >
            <Images className="w-2.5 h-2.5" />
            <span className="font-mono">
              {safeIdx + 1}/{gallery.length}
            </span>
          </button>
        )}
      </div>

      {/* Interactive Angle Dots Row */}
      {gallery.length > 1 && (
        <div className="px-3.5 pt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {gallery.map((img, idx) => (
              <button
                key={img.url}
                type="button"
                aria-label={`View ${img.label}`}
                onClick={() => setPhotoIdx(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === safeIdx ? 'w-4 bg-rose-700' : 'w-1.5 bg-[#D8CCC2] hover:bg-[#B8A9A0]'
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] text-[#8B7B83] truncate max-w-[115px]">
            {activePhoto.label}
          </span>
        </div>
      )}

      {/* Card Body */}
      <div className="p-3.5 sm:p-4 pt-2 flex-1 flex flex-col">
        <p className="text-[11px] font-medium text-[#6E5F67] truncate">
          {product.category.split('&')[0].trim()} · {product.dispatchTime.replace('Dispatches within ', '')}
        </p>

        <button
          type="button"
          onClick={() => onOpenDetails(product, activeColorName)}
          className="text-left mt-1 cursor-pointer"
        >
          <h3 className="text-xs sm:text-sm font-semibold text-[#1B1418] leading-snug line-clamp-2 group-hover:text-rose-700 transition-colors">
            {product.name}
          </h3>
        </button>

        {/* Color Swatches */}
        <div className="mt-2.5 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                aria-label={`Color ${c.name}`}
                onClick={() => {
                  setActiveColorName(c.name);
                  const mappedUrl = product.colorImages?.[c.name];
                  if (mappedUrl) {
                    const idx = gallery.findIndex((g) => g.url === mappedUrl);
                    if (idx >= 0) setPhotoIdx(idx);
                  }
                }}
                className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                  c.name === activeColorName
                    ? 'ring-2 ring-rose-700 ring-offset-1 border-[#8B7B83] scale-105'
                    : 'border-[#D8CCC2] hover:scale-105'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
          {product.sizes && product.sizes.length > 1 && (
            <span className="text-[10px] text-[#6E5F67] font-medium">
              {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}
            </span>
          )}
        </div>

        {/* Bottom Price & Live App +ADD / Stepper */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#1B1418] leading-none">
              {formatINR(product.price)}
            </p>
            {product.originalPrice && (
              <p className="text-[10px] font-mono tabular-nums text-[#8B7B83] line-through mt-0.5">
                {formatINR(product.originalPrice)}
              </p>
            )}
          </div>

          {qtyInBag > 0 ? (
            <div className="inline-flex items-center rounded-xl bg-rose-700 text-white h-9 px-1 shrink-0">
              <button
                type="button"
                onClick={() => onDecrementFromCard(product.id)}
                aria-label="Decrease quantity"
                className="w-7 h-8 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 font-mono text-xs font-bold tabular-nums">
                {qtyInBag}
              </span>
              <button
                type="button"
                onClick={() => onQuickAdd(product, activeColorName)}
                aria-label="Increase quantity"
                className="w-7 h-8 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onQuickAdd(product, activeColorName)}
              className="h-9 px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
            >
              + ADD
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
