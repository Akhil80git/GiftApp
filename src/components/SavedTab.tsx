import React from 'react';
import { Heart } from 'lucide-react';
import type { CartItem, GiftProduct } from '../types';
import { AppProductCard } from './AppProductCard';

interface SavedTabProps {
  savedProducts: GiftProduct[];
  cart: CartItem[];
  onToggleSave: (id: string) => void;
  onOpenDetails: (product: GiftProduct, colorName?: string) => void;
  onQuickAdd: (product: GiftProduct, colorName: string) => void;
  onDecrementProduct: (productId: string) => void;
  onBrowseHome: () => void;
}

export const SavedTab: React.FC<SavedTabProps> = ({
  savedProducts,
  cart,
  onToggleSave,
  onOpenDetails,
  onQuickAdd,
  onDecrementProduct,
  onBrowseHome,
}) => {
  const getQtyInBag = (productId: string) =>
    cart
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-24 md:pb-12 space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1B1418]">Saved Gifts</h1>
        <p className="text-xs text-[#6E5F67] mt-0.5">
          {savedProducts.length} shortlisted {savedProducts.length === 1 ? 'gift' : 'gifts'}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-[#E8DFD7] px-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-rose-50 flex items-center justify-center mb-3">
            <Heart className="w-6 h-6 text-rose-700" />
          </div>
          <p className="font-display text-lg font-bold text-[#1B1418]">No saved gifts yet</p>
          <p className="text-xs text-[#6E5F67] mt-1 max-w-xs mx-auto">
            Tap the heart icon on any clothing item, watch, or hamper to save it for later.
          </p>
          <button
            type="button"
            onClick={onBrowseHome}
            className="mt-4 px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
          >
            Explore Gifts
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {savedProducts.map((product) => (
            <AppProductCard
              key={product.id}
              product={product}
              isSaved={true}
              qtyInBag={getQtyInBag(product.id)}
              onToggleSave={onToggleSave}
              onOpenDetails={onOpenDetails}
              onQuickAdd={onQuickAdd}
              onDecrementFromCard={onDecrementProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
};
