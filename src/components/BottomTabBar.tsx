import React from 'react';
import { Heart, Home, LayoutGrid, PackageCheck, ShoppingBag } from 'lucide-react';
import type { AppTab } from './AppTopBar';

interface BottomTabBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  cartCount: number;
  onOpenBag: () => void;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
  onOpenBag,
}) => {
  const TabIndicator = ({ active }: { active: boolean }) =>
    active ? (
      <span className="absolute top-0 w-7 h-0.5 rounded-full bg-rose-700" aria-hidden="true" />
    ) : null;

  return (
    <nav
      aria-label="Bottom app tabs"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#FAF7F4]/95 backdrop-blur-xl border-t border-[#E8DFD7] grid grid-cols-5 items-center"
    >
      <button
        type="button"
        onClick={() => onSelectTab('home')}
        className={`relative flex flex-col items-center justify-center h-full min-w-[44px] cursor-pointer active:scale-95 transition-transform ${
          activeTab === 'home' ? 'text-rose-700' : 'text-[#6E5F67]'
        }`}
      >
        <TabIndicator active={activeTab === 'home'} />
        <Home className="w-5 h-5" strokeWidth={activeTab === 'home' ? 2.4 : 1.8} />
        <span className="text-[10px] font-medium tracking-tight mt-0.5">Home</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('explore')}
        className={`relative flex flex-col items-center justify-center h-full min-w-[44px] cursor-pointer active:scale-95 transition-transform ${
          activeTab === 'explore' ? 'text-rose-700' : 'text-[#6E5F67]'
        }`}
      >
        <TabIndicator active={activeTab === 'explore'} />
        <LayoutGrid className="w-5 h-5" strokeWidth={activeTab === 'explore' ? 2.4 : 1.8} />
        <span className="text-[10px] font-medium tracking-tight mt-0.5">Explore</span>
      </button>

      <button
        type="button"
        onClick={onOpenBag}
        className="relative flex flex-col items-center justify-center h-full min-w-[44px] text-[#1B1418] cursor-pointer active:scale-95 transition-transform"
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5 text-rose-700" strokeWidth={2.2} />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-700 text-white font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-semibold tracking-tight mt-0.5 text-rose-700">
          Bag
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('saved')}
        className={`relative flex flex-col items-center justify-center h-full min-w-[44px] cursor-pointer active:scale-95 transition-transform ${
          activeTab === 'saved' ? 'text-rose-700' : 'text-[#6E5F67]'
        }`}
      >
        <TabIndicator active={activeTab === 'saved'} />
        <Heart className="w-5 h-5" strokeWidth={activeTab === 'saved' ? 2.4 : 1.8} />
        <span className="text-[10px] font-medium tracking-tight mt-0.5">Saved</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('orders')}
        className={`relative flex flex-col items-center justify-center h-full min-w-[44px] cursor-pointer active:scale-95 transition-transform ${
          activeTab === 'orders' ? 'text-rose-700' : 'text-[#6E5F67]'
        }`}
      >
        <TabIndicator active={activeTab === 'orders'} />
        <PackageCheck className="w-5 h-5" strokeWidth={activeTab === 'orders' ? 2.4 : 1.8} />
        <span className="text-[10px] font-medium tracking-tight mt-0.5">Orders</span>
      </button>
    </nav>
  );
};
