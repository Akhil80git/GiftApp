import React from 'react';
import { Gift, Heart, ShoppingBag } from 'lucide-react';
import { formatINR } from '../data/gifts';
import { PWAInstallButton } from './PWAInstallButton';

export type AppTab = 'home' | 'explore' | 'saved' | 'orders';

interface AppTopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  cartCount: number;
  bagTotal?: number;
  savedCount?: number;
  onOpenBag: () => void;
}

export const AppTopBar: React.FC<AppTopBarProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
  bagTotal = 0,
  savedCount = 0,
  onOpenBag,
}) => {
  const navItems: { id: AppTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Categories' },
    { id: 'saved', label: 'Saved' },
    { id: 'orders', label: 'Orders' },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#FAF7F4]/92 backdrop-blur-xl border-b border-[#E8DFD7]">
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="inline-flex items-center gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-700 to-rose-800 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
            <Gift className="w-4 h-4 text-amber-100" />
          </span>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1B1418] leading-none">
            Keepsake
          </span>
        </button>

        {/* Zone 2: Desktop Single-Line Navigation */}
        <nav aria-label="App navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5 border-b-2 ${
                  active
                    ? 'text-rose-700 border-rose-700'
                    : 'text-[#5C4F56] border-transparent hover:text-[#1B1418]'
                }`}
              >
                {item.label}
                {item.id === 'saved' && savedCount > 0 ? ` (${savedCount})` : ''}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install App + Quick Bag CTA (+ mobile Saved button) */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton compact />

          <button
            type="button"
            onClick={() => onSelectTab('saved')}
            aria-label="View saved gifts"
            className="md:hidden relative w-10 h-10 rounded-xl bg-[#F3EDE7] hover:bg-[#E8DFD7] flex items-center justify-center text-[#1B1418] cursor-pointer active:scale-95 transition-transform"
          >
            <Heart
              className={`w-4 h-4 ${savedCount > 0 ? 'fill-rose-700 text-rose-700' : ''}`}
            />
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-700 text-white font-mono text-[9px] font-bold flex items-center justify-center">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#1B1418] hover:bg-[#2C2027] text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
          >
            <ShoppingBag className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{bagTotal > 0 ? formatINR(bagTotal) : 'Gift Bag'}</span>
            <span className="font-mono text-xs tabular-nums bg-rose-700 text-white px-1.5 py-0.5 rounded-md min-w-[20px] text-center">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
