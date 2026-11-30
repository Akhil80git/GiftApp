import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Eye, Gift, Plus, Shuffle, Sparkles } from 'lucide-react';
import type { GiftProduct } from '../types';
import { formatINR } from '../data/gifts';

interface SurpriseComboBuilderProps {
  allProducts: GiftProduct[];
  onAddComboToBag: (products: GiftProduct[], note: string, openBag: boolean) => void;
  onPreviewUnboxing?: (products: GiftProduct[], note: string) => void;
}

export const SurpriseComboBuilder: React.FC<SurpriseComboBuilderProps> = ({
  allProducts,
  onAddComboToBag,
  onPreviewUnboxing,
}) => {
  const mainPicks = useMemo(
    () =>
      allProducts
        .filter(
          (p) =>
            p.category === 'Clothing & Apparel' ||
            p.category === 'Jewellery & Watches' ||
            p.category === 'Perfumes & Home' ||
            p.category === 'Personalized & Tech'
        )
        .filter((_, idx) => idx % 8 === 0)
        .slice(0, 6),
    [allProducts]
  );

  const treatPicks = useMemo(
    () =>
      allProducts
        .filter((p) => p.category === 'Cakes & Hampers')
        .filter((_, idx) => idx % 4 === 0)
        .slice(0, 4),
    [allProducts]
  );

  const floralPicks = useMemo(
    () =>
      allProducts
        .filter((p) => p.category === 'Flowers & Plants')
        .filter((_, idx) => idx % 3 === 0)
        .slice(0, 4),
    [allProducts]
  );

  const [selectedMainId, setSelectedMainId] = useState<string>(mainPicks[0]?.id ?? '');
  const [selectedTreatId, setSelectedTreatId] = useState<string>(treatPicks[0]?.id ?? '');
  const [selectedFloralId, setSelectedFloralId] = useState<string>(floralPicks[0]?.id ?? '');
  const [comboNote, setComboNote] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  const mainProduct = mainPicks.find((p) => p.id === selectedMainId) ?? mainPicks[0];
  const treatProduct = treatPicks.find((p) => p.id === selectedTreatId) ?? treatPicks[0];
  const floralProduct = floralPicks.find((p) => p.id === selectedFloralId) ?? floralPicks[0];

  if (!mainProduct || !treatProduct || !floralProduct) return null;

  const comboProducts = [mainProduct, treatProduct, floralProduct];
  const rawTotal = comboProducts.reduce((sum, p) => sum + p.price, 0);
  const promoSavings = Math.round(rawTotal * 0.1);
  const comboPriceWithCode = rawTotal - promoSavings;

  const handleShuffle = () => {
    const nextMain = mainPicks[(mainPicks.findIndex((p) => p.id === mainProduct.id) + 1) % mainPicks.length];
    const nextTreat = treatPicks[(treatPicks.findIndex((p) => p.id === treatProduct.id) + 1) % treatPicks.length];
    const nextFloral = floralPicks[(floralPicks.findIndex((p) => p.id === floralProduct.id) + 1) % floralPicks.length];
    setSelectedMainId(nextMain.id);
    setSelectedTreatId(nextTreat.id);
    setSelectedFloralId(nextFloral.id);
  };

  const handleBuildAdd = (openBag: boolean) => {
    onAddComboToBag(comboProducts, comboNote.trim(), openBag);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  };

  const renderSlot = (
    stepNum: string,
    title: string,
    options: GiftProduct[],
    activeId: string,
    onPick: (id: string) => void
  ) => (
    <div className="space-y-2">
      <p className="text-[11px] font-bold tracking-wider text-rose-300 flex items-center gap-1.5">
        <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center shrink-0">
          {stepNum}
        </span>
        <span>{title}</span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        {options.map((opt) => {
          const active = opt.id === activeId;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onPick(opt.id)}
              className={`p-2 rounded-2xl border text-left transition-all flex items-center gap-2.5 cursor-pointer active:scale-[0.98] ${
                active
                  ? 'border-rose-500 bg-rose-500/20 ring-1 ring-rose-400'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <img
                src={opt.imageSrc}
                alt={opt.name}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-white line-clamp-1">{opt.name}</p>
                <p className="text-[10px] font-mono tabular-nums text-amber-300 mt-0.5">
                  {formatINR(opt.price)}
                </p>
              </div>
              {active && (
                <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      id="combo-builder"
      className="rounded-3xl bg-gradient-to-br from-[#1C0E18] via-[#2B1222] to-[#17121E] text-white p-5 sm:p-7 border border-amber-300/20 shadow-xl space-y-5 scroll-mt-16"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Custom 3-Piece Gift Box Studio · Extra 10% OFF with GIFT10</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
            Build Your Own 3-Gift Surprise Box
          </h2>
          <p className="text-xs text-stone-300 mt-0.5">
            Pair a centerpiece gift + cake or hamper + fresh bouquet into one ribbon-wrapped keepsake box.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onPreviewUnboxing && (
            <button
              type="button"
              onClick={() => onPreviewUnboxing(comboProducts, comboNote.trim())}
              className="px-3 py-2 rounded-xl bg-amber-300/15 hover:bg-amber-300/25 border border-amber-300/30 text-xs font-semibold text-amber-200 inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Unboxing</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShuffle}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <Shuffle className="w-3.5 h-3.5 text-amber-300" />
            <span>Shuffle Picks</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1.5 rounded-2xl">
            {comboProducts.map((p, i) => (
              <React.Fragment key={p.id}>
                <img
                  src={p.imageSrc}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-xl object-cover border border-white/25"
                />
                {i < 2 && <Plus className="w-3.5 h-3.5 text-rose-300 shrink-0" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {renderSlot('1', 'Centerpiece Gift', mainPicks, mainProduct.id, setSelectedMainId)}
        {renderSlot('2', 'Cake or Hamper', treatPicks, treatProduct.id, setSelectedTreatId)}
        {renderSlot('3', 'Fresh Flowers or Plant', floralPicks, floralProduct.id, setSelectedFloralId)}
      </div>

      {/* Live Greeting Card Preview + Action Bar */}
      <div className="pt-4 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-6 space-y-2">
          <input
            type="text"
            maxLength={140}
            value={comboNote}
            onChange={(e) => setComboNote(e.target.value)}
            placeholder="Write a Birthday / Anniversary greeting card message for this box..."
            className="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-xs sm:text-sm text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          {comboNote.trim() && (
            <p className="text-[11px] text-amber-200/90 italic px-1 truncate">
              Card Preview: “{comboNote.trim()}”
            </p>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-wrap items-center justify-between lg:justify-end gap-3">
          <div className="text-left lg:text-right">
            <p className="text-[10px] text-emerald-300 font-semibold">
              With GIFT10 · Save {formatINR(promoSavings)}
            </p>
            <div className="flex items-baseline gap-2 lg:justify-end">
              <span className="font-mono text-lg font-bold text-white tabular-nums leading-none">
                {formatINR(comboPriceWithCode)}
              </span>
              <span className="font-mono text-xs text-stone-400 line-through tabular-nums">
                {formatINR(rawTotal)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleBuildAdd(false)}
              className="px-4 py-3 min-h-[44px] rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Added!</span>
                </>
              ) : (
                <>
                  <Gift className="w-4 h-4 text-rose-300" />
                  <span>Add Box</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleBuildAdd(true)}
              className="px-4 py-3 min-h-[44px] rounded-2xl bg-rose-700 hover:bg-rose-600 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-lg cursor-pointer active:scale-95 transition-all whitespace-nowrap"
            >
              <span>Send Combo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
