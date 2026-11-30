import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Expand,
  Gift,
  Heart,
  MapPin,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Ruler,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import type { CardThemeId, CartItem, GiftProduct, GiftWrapOption } from '../types';
import {
  APPAREL_SIZE_CHART,
  CARD_THEMES,
  formatINR,
  GIFT_WRAP_OPTIONS,
} from '../data/gifts';
import { getPairedProducts, getSimilarProducts } from '../utils/recommendations';
import { ProductVisual } from './ProductVisual';
import { ProductReviewsSection } from './ProductReviewsSection';

interface ProductDetailSectionProps {
  product: GiftProduct;
  allProducts: GiftProduct[];
  cart: CartItem[];
  savedIds: string[];
  initialColorName?: string;
  trailIndex: number;
  activeHighlightedChildId?: string;
  onToggleSave: (productId: string) => void;
  onSelectSuggestion: (product: GiftProduct, triggerIndex: number) => void;
  onQuickAddRelated: (product: GiftProduct, colorName: string) => void;
  onDecrementRelated: (productId: string) => void;
  onAddToBag: (item: CartItem, openCheckoutImmediately: boolean) => void;
  onOpenZoom: (product: GiftProduct, photoIdx: number) => void;
  onRemoveFromTrail?: () => void;
}

export const ProductDetailSection: React.FC<ProductDetailSectionProps> = ({
  product,
  allProducts,
  cart,
  savedIds,
  initialColorName,
  trailIndex,
  activeHighlightedChildId,
  onToggleSave,
  onSelectSuggestion,
  onQuickAddRelated,
  onDecrementRelated,
  onAddToBag,
  onOpenZoom,
  onRemoveFromTrail,
}) => {
  const initialGallery =
    product.images && product.images.length > 0
      ? product.images
      : [{ url: product.imageSrc, label: 'Front Studio' }];

  const resolvedInitColor = initialColorName ?? product.colors[0]?.name ?? 'Standard';
  const mappedInitUrl = product.colorImages?.[resolvedInitColor];
  const initPhotoIdx = mappedInitUrl
    ? Math.max(0, initialGallery.findIndex((img) => img.url === mappedInitUrl))
    : 0;

  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(initPhotoIdx);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] ?? '');
  const [selectedColorName, setSelectedColorName] = useState<string>(resolvedInitColor);
  const [selectedWrap, setSelectedWrap] = useState<GiftWrapOption>(GIFT_WRAP_OPTIONS[0]);
  const [quantity, setQuantity] = useState<number>(1);
  const [recipientHint, setRecipientHint] = useState<string>('');
  const [giftMessage, setGiftMessage] = useState<string>('');
  const [cardThemeId, setCardThemeId] = useState<CardThemeId>('ivory');
  const [monogramText, setMonogramText] = useState<string>('');
  const [showSizeChart, setShowSizeChart] = useState<boolean>(false);
  const [showSpecs, setShowSpecs] = useState<boolean>(trailIndex === 0);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinCheckResult, setPinCheckResult] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState<boolean>(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (trailIndex > 0 && sectionRef.current) {
      const timer = window.setTimeout(() => {
        const el = sectionRef.current;
        if (!el) return;
        const scrollParent = el.closest('.overflow-y-auto') as HTMLElement | null;
        if (!scrollParent) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        const elRect = el.getBoundingClientRect();
        const parentRect = scrollParent.getBoundingClientRect();
        // Only gently scroll if the top of the newly opened product is near/below the fold
        const visibleHeight = parentRect.bottom - elRect.top;
        if (visibleHeight < 300) {
          const targetOffset = elRect.top - (parentRect.top + Math.min(140, parentRect.height * 0.22));
          if (targetOffset > 0) {
            scrollParent.scrollBy({ top: targetOffset, behavior: 'smooth' });
          }
        }
      }, 70);
      return () => window.clearTimeout(timer);
    }
  }, [trailIndex, product.id]);

  const similarProducts = useMemo(
    () => getSimilarProducts(product, allProducts, 8),
    [product, allProducts]
  );

  const pairedProducts = useMemo(
    () => getPairedProducts(product, allProducts, 6),
    [product, allProducts]
  );

  const gallery = initialGallery;
  const safePhotoIdx = activePhotoIdx < gallery.length ? activePhotoIdx : 0;
  const activePhoto = gallery[safePhotoIdx];
  const activeColor =
    product.colors.find((c) => c.name === selectedColorName) ?? product.colors[0];
  const activeCardTheme =
    CARD_THEMES.find((t) => t.id === cardThemeId) ?? CARD_THEMES[0];

  const isSaved = savedIds.includes(product.id);
  const unitTotal = product.price + selectedWrap.price;
  const lineTotal = unitTotal * quantity;
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const getQtyInBag = (productId: string) =>
    cart
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || gallery.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 38) {
      if (diff > 0) {
        setActivePhotoIdx((prev) => (prev + 1) % gallery.length);
      } else {
        setActivePhotoIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    }
    touchStartX.current = null;
  };

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPinCheckResult('Enter a valid 6-digit PIN code.');
      return;
    }
    const metroPrefixes = ['11', '40', '56', '50', '60', '70', '30', '41'];
    const isMetro = metroPrefixes.some((p) => cleaned.startsWith(p));
    setPinCheckResult(
      isMetro
        ? `Express next-day delivery available to ${cleaned}.`
        : `Insured 2–4 day delivery available to ${cleaned}.`
    );
  };

  const buildCartItem = (): CartItem => ({
    cartItemId: `${product.id}-${selectedSize}-${selectedColorName}-${selectedWrap.id}-${Date.now()}`,
    productId: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    imageSrc: product.colorImages?.[selectedColorName] ?? product.imageSrc,
    quantity,
    selectedSize: selectedSize || undefined,
    selectedColor: selectedColorName,
    giftWrap: selectedWrap,
    giftMessage: giftMessage.trim(),
    recipientHint: recipientHint.trim() || undefined,
    cardTheme: cardThemeId,
    monogramText: monogramText.trim() || undefined,
  });

  const renderSuggestionShelf = (
    title: string,
    subtitle: string,
    items: GiftProduct[],
    accentLabel?: string
  ) => {
    if (items.length === 0) return null;
    return (
      <div className="pt-5 border-t border-[#E8DFD7] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-[#1B1418] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-rose-700 shrink-0" />
              <span>{title}</span>
            </h3>
            <p className="text-[11px] text-[#6E5F67]">{subtitle}</p>
          </div>
          {accentLabel && (
            <span className="text-[11px] font-semibold text-rose-700 shrink-0">{accentLabel}</span>
          )}
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory scroll-smooth">
          {items.map((item) => {
            const qty = getQtyInBag(item.id);
            const saved = savedIds.includes(item.id);
            const itemAngles = item.images?.length ?? 1;
            const isOpenedBelow = activeHighlightedChildId === item.id;
            return (
              <div
                key={item.id}
                className={`w-44 sm:w-48 shrink-0 snap-start rounded-2xl bg-white overflow-hidden transition-all duration-200 flex flex-col border ${
                  isOpenedBelow
                    ? 'border-rose-700 ring-2 ring-rose-700/20 shadow-md'
                    : 'border-[#E8DFD7] hover:border-rose-300 shadow-2xs'
                }`}
              >
                <div className="relative aspect-[4/3] bg-[#F3EDE7] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onSelectSuggestion(item, trailIndex)}
                    className="w-full h-full block cursor-pointer"
                    aria-label={`Open ${item.name} below`}
                  >
                    <img
                      src={item.imageSrc}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-200"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(item.id)}
                    aria-label={saved ? 'Unsave' : 'Save'}
                    className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-white/95 flex items-center justify-center text-[#1B1418] shadow-xs cursor-pointer active:scale-90 transition-transform"
                  >
                    <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-rose-700 text-rose-700' : ''}`} />
                  </button>
                  <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-white/95 text-[10px] font-semibold font-mono text-[#1B1418] flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                    {item.rating.toFixed(1)}
                  </span>
                  {itemAngles > 1 && (
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#1B1418]/80 text-white text-[9px] font-medium">
                      {itemAngles} views
                    </span>
                  )}
                </div>

                <div className="p-2.5 flex-1 flex flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectSuggestion(item, trailIndex)}
                    className="text-left cursor-pointer"
                  >
                    <p className="text-[10px] text-[#6E5F67] truncate">{item.category}</p>
                    <p className="text-xs font-semibold text-[#1B1418] line-clamp-2 leading-snug mt-0.5 hover:text-rose-700 transition-colors">
                      {item.name}
                    </p>
                  </button>

                  {isOpenedBelow && (
                    <p className="text-[10px] font-semibold text-rose-700 mt-1">
                      Viewing below ↓
                    </p>
                  )}

                  <div className="mt-auto pt-2 flex items-center justify-between gap-1.5">
                    <span className="font-mono text-xs font-bold text-[#1B1418] tabular-nums">
                      {formatINR(item.price)}
                    </span>

                    {qty > 0 ? (
                      <div className="inline-flex items-center rounded-lg bg-rose-700 text-white h-7 px-0.5">
                        <button
                          type="button"
                          onClick={() => onDecrementRelated(item.id)}
                          aria-label="Decrease"
                          className="w-6 h-6 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-1 font-mono text-[11px] font-bold">{qty}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onQuickAddRelated(item, item.colors[0]?.name ?? 'Standard')
                          }
                          aria-label="Increase"
                          className="w-6 h-6 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onQuickAddRelated(item, item.colors[0]?.name ?? 'Standard')
                        }
                        className="h-7 px-2.5 rounded-lg border border-rose-700 bg-rose-50 hover:bg-rose-700 text-rose-800 hover:text-white text-[11px] font-bold cursor-pointer active:scale-95 transition-all"
                      >
                        ADD
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section
      id={`pdp-trail-${trailIndex}`}
      ref={sectionRef}
      className={
        trailIndex > 0
          ? 'mt-8 pt-6 border-t-2 border-dashed border-[#DFD2C7] animate-trail-reveal scroll-mt-4'
          : ''
      }
    >
      {/* Inline Header Banner for In-Place Expanded Suggestions */}
      {trailIndex > 0 && (
        <div className="mb-4 px-4 py-2.5 rounded-2xl bg-[#F3EDE7] border border-[#E8DFD7] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-full bg-rose-700 text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
              {trailIndex + 1}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-rose-800">Opened in-place below</p>
              <p className="text-xs font-bold text-[#1B1418] truncate">{product.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(product.id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save gift'}
              className="w-8 h-8 rounded-full bg-white border border-[#E8DFD7] flex items-center justify-center text-[#1B1418] cursor-pointer"
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-700 text-rose-700' : ''}`} />
            </button>
            {onRemoveFromTrail && (
              <button
                type="button"
                onClick={onRemoveFromTrail}
                aria-label="Close this expanded gift"
                className="w-8 h-8 rounded-full bg-white border border-[#E8DFD7] hover:bg-rose-50 flex items-center justify-center text-[#5C4F56] hover:text-rose-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Multi-Angle Gallery + Specs */}
        <div
          className={`lg:col-span-6 space-y-4 ${
            trailIndex === 0 ? 'lg:sticky lg:top-0' : ''
          }`}
        >
          {/* Interactive Multi-Angle Stage */}
          <div
            className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#F3EDE7] border border-[#E8DFD7] select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <ProductVisual
              imageSrc={activePhoto.url}
              alt={`${product.name} - ${activePhoto.label}`}
              accentHex={activeColor?.hex}
            />

            {discountPct > 0 && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-bold shadow-xs">
                {discountPct}% OFF
              </span>
            )}

            <button
              type="button"
              onClick={() => onOpenZoom(product, safePhotoIdx)}
              aria-label="Expand full screen view"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1B1418] flex items-center justify-center shadow-sm cursor-pointer active:scale-95 transition-transform"
            >
              <Expand className="w-4 h-4" />
            </button>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="Previous angle"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1B1418] flex items-center justify-center shadow-md cursor-pointer active:scale-95 transition-transform"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhotoIdx((prev) => (prev + 1) % gallery.length)}
                  aria-label="Next angle"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1B1418] flex items-center justify-center shadow-md cursor-pointer active:scale-95 transition-transform"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-2.5 py-1 rounded-lg bg-[#1B1418]/80 backdrop-blur-xs text-[11px] font-semibold text-white">
                {activePhoto.label}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-xs text-[11px] font-mono font-bold text-[#1B1418]">
                {safePhotoIdx + 1} / {gallery.length}
              </span>
            </div>
          </div>

          {/* Thumbnail Angle Strip */}
          {gallery.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {gallery.map((img, idx) => {
                const active = idx === safePhotoIdx;
                return (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`relative w-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer text-left ${
                      active
                        ? 'border-rose-700 ring-2 ring-rose-200'
                        : 'border-[#E8DFD7] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full bg-[#F3EDE7]">
                      <img
                        src={img.url}
                        alt={img.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="px-1 py-1 text-[9px] font-semibold text-[#1B1418] bg-white truncate text-center">
                      {img.label}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* Gifting Promise Strip */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-xl bg-[#FAF7F4] border border-[#E8DFD7] text-center">
              <Gift className="w-4 h-4 text-rose-700 mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-[#1B1418]">Price-Free Slip</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAF7F4] border border-[#E8DFD7] text-center">
              <RefreshCw className="w-4 h-4 text-emerald-700 mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-[#1B1418]">14d Easy Swap</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAF7F4] border border-[#E8DFD7] text-center">
              <ShieldCheck className="w-4 h-4 text-[#1B1418] mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-[#1B1418]">Insured Delivery</p>
            </div>
          </div>

          {/* Box Contents, Material & Reviews Toggle */}
          <div className="rounded-2xl border border-[#E8DFD7] bg-[#FAF7F4] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSpecs((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-[#1B1418] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Package className="w-4 h-4 text-rose-700" />
                <span>Inside Box, Material &amp; Sender Reviews ({product.reviewCount})</span>
              </span>
              {showSpecs ? (
                <ChevronUp className="w-4 h-4 text-[#6E5F67]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#6E5F67]" />
              )}
            </button>

            {showSpecs && (
              <div className="px-4 pb-4 space-y-3.5 border-t border-[#E8DFD7] pt-3">
                <ul className="space-y-1.5 text-xs text-[#3C3036]">
                  {product.boxContents.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-white border border-[#E8DFD7]">
                    <p className="font-semibold text-[#6E5F67] mb-0.5">Materials</p>
                    <p className="text-[#1B1418]">{product.material}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#E8DFD7]">
                    <p className="font-semibold text-[#6E5F67] mb-0.5">Care Guide</p>
                    <p className="text-[#1B1418]">{product.careNote}</p>
                  </div>
                </div>

                {product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-xl bg-white border border-[#E8DFD7] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#1B1418]">
                        {rev.senderName} · {rev.city}
                      </span>
                      <span className="text-[#6E5F67]">{rev.occasion}</span>
                    </div>
                    <p className="text-xs text-[#3C3036] leading-relaxed">“{rev.comment}”</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Purchase Options & Gift Personalization */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2 text-xs text-[#5C4F56]">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById(`reviews-${product.id}-${trailIndex}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex items-center gap-1.5 hover:text-rose-700 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#1B1418]">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {product.rating.toFixed(1)}
                </span>
                <span className="underline decoration-[#D8CCC2] underline-offset-2">
                  ({product.reviewCount} reviews)
                </span>
              </button>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 font-semibold">{product.dispatchTime}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                const shareText = `${product.name} (${formatINR(product.price)}) on Keepsake`;
                if (navigator.clipboard?.writeText) {
                  navigator.clipboard.writeText(shareText).catch(() => {});
                }
                setLinkCopied(true);
                window.setTimeout(() => setLinkCopied(false), 2000);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C4F56] hover:text-rose-700 cursor-pointer"
            >
              {linkCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1418] leading-tight">
            {product.name}
          </h2>

          <div className="mt-2.5 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-[#1B1418]">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-sm font-mono tabular-nums text-[#8B7B83] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
            <span className="text-xs text-[#6E5F67]">Incl. all taxes</span>
          </div>

          <p className="mt-3 text-sm text-[#5C4F56] leading-relaxed">{product.description}</p>

          {/* Color Selector */}
          <div className="mt-5 pt-4 border-t border-[#E8DFD7]">
            <p className="text-xs font-semibold text-[#5C4F56] mb-2">
              Color: <span className="text-[#1B1418]">{selectedColorName}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((color) => {
                const active = color.name === selectedColorName;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => {
                      setSelectedColorName(color.name);
                      const mappedUrl = product.colorImages?.[color.name];
                      if (mappedUrl) {
                        const idx = gallery.findIndex((g) => g.url === mappedUrl);
                        if (idx >= 0) setActivePhotoIdx(idx);
                      }
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                      active
                        ? 'border-rose-700 bg-rose-50 text-rose-900'
                        : 'border-[#E8DFD7] bg-white text-[#3C3036] hover:border-rose-300'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#CFC3B8] shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="whitespace-nowrap">{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector + Size Guide */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-[#5C4F56]">
                  {product.category === 'Clothing & Apparel' ? 'Select Size' : 'Edition'}
                </p>
                {product.category === 'Clothing & Apparel' && product.sizes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setShowSizeChart((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>{showSizeChart ? 'Hide Size Chart' : 'Size Chart'}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 min-h-[40px] min-w-[46px] rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                        active
                          ? 'border-[#1B1418] bg-[#1B1418] text-white'
                          : 'border-[#E8DFD7] bg-white text-[#1B1418] hover:border-rose-300'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {showSizeChart && (
                <div className="mt-3 p-3 rounded-xl bg-[#FAF7F4] border border-[#E8DFD7] overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#E8DFD7] text-[#6E5F67]">
                        <th className="py-1.5 pr-3 font-medium">Size</th>
                        <th className="py-1.5 px-3 font-medium">Chest</th>
                        <th className="py-1.5 px-3 font-medium">Shoulder</th>
                        <th className="py-1.5 pl-3 font-medium">Length</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono tabular-nums text-[#1B1418] divide-y divide-[#E8DFD7]">
                      {APPAREL_SIZE_CHART.map((row) => (
                        <tr key={row.size}>
                          <td className="py-1.5 pr-3 font-semibold">{row.size}</td>
                          <td className="py-1.5 px-3">{row.chest}</td>
                          <td className="py-1.5 px-3">{row.shoulder}</td>
                          <td className="py-1.5 pl-3">{row.length}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Gift Wrap Options */}
          <div className="mt-5 pt-4 border-t border-[#E8DFD7]">
            <p className="text-xs font-semibold text-[#5C4F56] mb-2 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-rose-700" />
              <span>Gift Wrapping Style</span>
            </p>
            <div className="space-y-2">
              {GIFT_WRAP_OPTIONS.map((wrap) => {
                const active = wrap.id === selectedWrap.id;
                return (
                  <button
                    key={wrap.id}
                    type="button"
                    onClick={() => setSelectedWrap(wrap)}
                    className={`w-full text-left p-3 rounded-xl border flex items-start justify-between gap-3 cursor-pointer transition-all ${
                      active
                        ? 'border-rose-700 bg-rose-50/70'
                        : 'border-[#E8DFD7] bg-white hover:border-rose-300'
                    }`}
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-[#1B1418]">{wrap.name}</p>
                      <p className="text-[11px] text-[#6E5F67] mt-0.5">{wrap.description}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#1B1418] shrink-0">
                      {wrap.price === 0 ? 'FREE' : `+${formatINR(wrap.price)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personalize Card & Monogram */}
          <div className="mt-5 pt-4 border-t border-[#E8DFD7] space-y-3">
            <p className="text-xs font-semibold text-[#5C4F56]">
              Personalize Gift Card &amp; Packaging
            </p>

            {product.supportsMonogram && (
              <input
                type="text"
                maxLength={24}
                value={monogramText}
                onChange={(e) => setMonogramText(e.target.value)}
                placeholder={product.monogramPlaceholder ?? 'Optional monogram / engraving'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD7] bg-[#FAF7F4] text-sm text-[#1B1418] placeholder:text-[#8B7B83] focus:outline-none focus:ring-2 focus:ring-rose-700"
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                maxLength={40}
                value={recipientHint}
                onChange={(e) => setRecipientHint(e.target.value)}
                placeholder="To (Recipient Name)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD7] bg-[#FAF7F4] text-sm text-[#1B1418] placeholder:text-[#8B7B83] focus:outline-none focus:ring-2 focus:ring-rose-700"
              />
              <div className="flex gap-1.5">
                {CARD_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setCardThemeId(theme.id)}
                    className={`flex-1 py-2 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                      cardThemeId === theme.id
                        ? 'border-rose-700 bg-rose-50 text-rose-900'
                        : 'border-[#E8DFD7] bg-white text-[#5C4F56]'
                    }`}
                  >
                    {theme.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                {
                  label: 'Birthday',
                  text: 'Wishing you a joyful birthday filled with laughter and warmth!',
                },
                {
                  label: 'Anniversary',
                  text: 'Happy Anniversary! Here is to many more chapters together.',
                },
                {
                  label: 'Love',
                  text: 'Just a little keepsake to remind you how special you are.',
                },
                {
                  label: 'Thank You',
                  text: 'So grateful for everything you do. Hope this brings a smile!',
                },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setGiftMessage(preset.text)}
                  className="px-2.5 py-1 rounded-lg bg-[#F3EDE7] hover:bg-rose-50 hover:text-rose-800 text-[11px] font-medium text-[#3C3036] transition-colors cursor-pointer"
                >
                  + {preset.label} Note
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              maxLength={180}
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              placeholder="Write a personal note to print on the card inside..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD7] bg-[#FAF7F4] text-sm text-[#1B1418] placeholder:text-[#8B7B83] focus:outline-none focus:ring-2 focus:ring-rose-700"
            />

            <div
              className={`p-3.5 rounded-xl border ${activeCardTheme.bgClass} ${activeCardTheme.borderClass}`}
            >
              <p className={`text-[10px] tracking-wider ${activeCardTheme.subtextClass}`}>
                Card Preview · {activeCardTheme.name}
              </p>
              <p className={`font-display text-base font-bold mt-1 ${activeCardTheme.textClass}`}>
                Dear {recipientHint.trim() || 'Friend'},
              </p>
              <p className={`text-xs italic mt-0.5 ${activeCardTheme.subtextClass}`}>
                “{giftMessage.trim() || 'Sending warmth and a thoughtful keepsake your way.'}”
              </p>
            </div>
          </div>

          {/* PIN Code Checker */}
          <form onSubmit={handleCheckPin} className="mt-4 pt-4 border-t border-[#E8DFD7]">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <MapPin className="w-3.5 h-3.5 text-[#8B7B83] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Recipient PIN (e.g. 560001)"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#E8DFD7] text-xs font-mono text-[#1B1418] focus:outline-none focus:ring-2 focus:ring-rose-700"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#F3EDE7] hover:bg-[#E8DFD7] text-xs font-semibold text-[#1B1418] cursor-pointer"
              >
                Check ETA
              </button>
            </div>
            {pinCheckResult && (
              <p className="text-xs text-emerald-700 font-medium mt-1.5">{pinCheckResult}</p>
            )}
          </form>

          {/* Primary Actions (Both Mobile Inline + Desktop) */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 mt-6 pt-5 border-t border-[#E8DFD7]">
            <div className="inline-flex items-center border border-[#E8DFD7] rounded-xl bg-[#FAF7F4] shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-11 flex items-center justify-center text-[#1B1418] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-mono text-sm font-bold tabular-nums text-[#1B1418]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-11 flex items-center justify-center text-[#1B1418] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onAddToBag(buildCartItem(), false)}
              className="flex-1 px-4 py-3 min-h-[44px] rounded-xl border border-rose-700 text-rose-800 hover:bg-rose-50 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer active:scale-[0.98] transition-all"
            >
              Add to Bag · {formatINR(lineTotal)}
            </button>

            <button
              type="button"
              onClick={() => onAddToBag(buildCartItem(), true)}
              className="flex-1 px-4 py-3 min-h-[44px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer active:scale-[0.98] transition-all"
            >
              Send Gift Now
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#6E5F67]">
            <span className="inline-flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              Free delivery above ₹999
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Razorpay verified
            </span>
          </div>
        </div>
      </div>

      {/* Dedicated Readable Ratings & Reviews on Every Product */}
      <ProductReviewsSection
        product={product}
        anchorId={`reviews-${product.id}-${trailIndex}`}
      />

      {/* Continuous Discovery Suggestions Right Underneath This Gift */}
      <div className="mt-7 space-y-5">
        {renderSuggestionShelf(
          `Similar to ${product.name.split(' ').slice(0, 3).join(' ')}`,
          `Tap any gift below to inspect its details right here without losing your scroll`,
          similarProducts,
          `${similarProducts.length} picks`
        )}

        {renderSuggestionShelf(
          'Often Paired Together',
          'Combine with cake, flowers, or fragrance for one presentation box',
          pairedProducts,
          'Combo Ideas'
        )}
      </div>
    </section>
  );
};
