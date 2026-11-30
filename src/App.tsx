import { useEffect, useMemo, useState } from 'react';
import { Check, Columns2, X } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import type {
  BudgetFilter,
  CartItem,
  GiftCategory,
  GiftOccasion,
  GiftProduct,
  RecipientAudience,
  SentGiftOrder,
  SortOption,
  TrackingStage,
} from './types';
import { GIFT_PRODUCTS, GIFT_WRAP_OPTIONS } from './data/gifts';
import { matchesSmartSearch, parseSmartQuery } from './utils/smartSearch';
import { AppTopBar, type AppTab } from './components/AppTopBar';
import { BottomTabBar } from './components/BottomTabBar';
import { HomeFeed } from './components/HomeFeed';
import { ExploreTab } from './components/ExploreTab';
import { SavedTab } from './components/SavedTab';
import { OrdersTab } from './components/OrdersTab';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CheckoutDrawer, type DrawerStep } from './components/CheckoutDrawer';
import { GiftFinderModal } from './components/GiftFinderModal';
import { CompareDockModal } from './components/CompareDockModal';
import { GiftRevealStudioModal } from './components/GiftRevealStudioModal';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_CART_KEY = 'keepsake_gift_bag_v1';
const STORAGE_SAVED_KEY = 'keepsake_saved_gifts_v1';
const STORAGE_ORDERS_KEY = 'keepsake_sent_orders_v1';
const STORAGE_RECENT_KEY = 'keepsake_recent_gifts_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<GiftCategory>('All Gifts');
  const [selectedOccasion, setSelectedOccasion] = useState<GiftOccasion>('All Occasions');
  const [selectedAudience, setSelectedAudience] = useState<RecipientAudience>('Anyone');
  const [selectedBudget, setSelectedBudget] = useState<BudgetFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [recipientCity, setRecipientCity] = useState('Bengaluru');
  const [recipientPin, setRecipientPin] = useState('560001');

  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_CART_KEY, []));
  const [savedIds, setSavedIds] = useState<string[]>(() => readStorage(STORAGE_SAVED_KEY, []));
  const [sentOrders, setSentOrders] = useState<SentGiftOrder[]>(() =>
    readStorage(STORAGE_ORDERS_KEY, [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage(STORAGE_RECENT_KEY, [])
  );

  const [activeProductState, setActiveProductState] = useState<{
    product: GiftProduct;
    colorName?: string;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<DrawerStep>('bag');
  const [autoApplyPromo, setAutoApplyPromo] = useState<string | null>(null);
  const [finderOpen, setFinderOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [unboxPreview, setUnboxPreview] = useState<{
    open: boolean;
    items: { product: GiftProduct; quantity?: number }[];
    note?: string;
  }>({ open: false, items: [] });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(sentOrders));
    } catch {
      // Ignore storage quota errors
    }
  }, [sentOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentlyViewedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const updateSW = registerSW({ immediate: true });
    return () => {
      void updateSW;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const parsedQuery = parseSmartQuery(searchQuery);

    const list = GIFT_PRODUCTS.filter((product) => {
      if (selectedCategory !== 'All Gifts' && product.category !== selectedCategory) return false;
      if (
        selectedOccasion !== 'All Occasions' &&
        !product.occasions.includes(selectedOccasion)
      ) {
        return false;
      }
      if (selectedAudience !== 'Anyone' && !product.audience.includes(selectedAudience)) {
        return false;
      }
      if (selectedBudget === 'under-1500' && product.price >= 1500) return false;
      if (selectedBudget === '1500-3000' && (product.price < 1500 || product.price > 3000)) {
        return false;
      }
      if (selectedBudget === 'above-3000' && product.price <= 3000) return false;

      if (!searchQuery.trim()) return true;
      return matchesSmartSearch(product, parsedQuery);
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [searchQuery, selectedCategory, selectedOccasion, selectedAudience, selectedBudget, sortBy]);

  const savedProducts = useMemo(
    () => GIFT_PRODUCTS.filter((p) => savedIds.includes(p.id)),
    [savedIds]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => GIFT_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is GiftProduct => Boolean(p)),
    [recentlyViewedIds]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const bagTotal = cart.reduce(
    (sum, item) => sum + (item.price + item.giftWrap.price) * item.quantity,
    0
  );

  const recordRecentlyViewed = (productId: string) => {
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 10));
  };

  const openProductFromFeed = (product: GiftProduct, colorName?: string) => {
    recordRecentlyViewed(product.id);
    setActiveProductState({ product, colorName });
  };

  const toggleSaved = (productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const toggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        setToastMessage('Compare up to 3 gifts at a time — replaced oldest pick');
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const openUnboxingStudio = (customProducts?: GiftProduct[], note?: string) => {
    if (customProducts && customProducts.length > 0) {
      setUnboxPreview({
        open: true,
        items: customProducts.map((p) => ({ product: p, quantity: 1 })),
        note,
      });
      return;
    }
    if (cart.length > 0) {
      const mapped = cart
        .map((c) => {
          const prod = GIFT_PRODUCTS.find((p) => p.id === c.productId);
          return prod ? { product: prod, quantity: c.quantity } : null;
        })
        .filter((x): x is { product: GiftProduct; quantity: number } => Boolean(x));
      setUnboxPreview({
        open: true,
        items: mapped,
        note: cart.find((c) => c.giftMessage)?.giftMessage,
      });
      return;
    }
    // Showcase 3 curated celebration items if bag is empty
    const defaults = GIFT_PRODUCTS.filter((p) =>
      ['jw-21', 'ch-21', 'fp-16'].includes(p.id)
    ).map((p) => ({ product: p, quantity: 1 }));
    setUnboxPreview({ open: true, items: defaults });
  };

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => GIFT_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is GiftProduct => Boolean(p)),
    [compareIds]
  );

  const addCartItem = (
    newItem: CartItem,
    openCheckoutImmediately: boolean,
    keepModalOpen = false
  ) => {
    setCart((prev) => {
      const matchIndex = prev.findIndex(
        (item) =>
          item.productId === newItem.productId &&
          item.selectedSize === newItem.selectedSize &&
          item.selectedColor === newItem.selectedColor &&
          item.giftWrap.id === newItem.giftWrap.id &&
          item.giftMessage === newItem.giftMessage &&
          item.monogramText === newItem.monogramText
      );
      if (matchIndex >= 0) {
        const updated = [...prev];
        updated[matchIndex] = {
          ...updated[matchIndex],
          quantity: Math.min(10, updated[matchIndex].quantity + newItem.quantity),
        };
        return updated;
      }
      return [...prev, newItem];
    });

    if (!keepModalOpen) {
      setActiveProductState(null);
    }
    if (openCheckoutImmediately) {
      setDrawerStep('recipient');
      setDrawerOpen(true);
    } else {
      setToastMessage(`Added ${newItem.name} to Bag`);
    }
  };

  const handleQuickAdd = (
    product: GiftProduct,
    selectedColorName: string,
    keepModalOpen = false
  ) => {
    const resolvedColor = selectedColorName || product.colors[0]?.name || 'Standard';
    const item: CartItem = {
      cartItemId: `${product.id}-${product.sizes?.[0] ?? ''}-${resolvedColor}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      imageSrc: product.colorImages?.[resolvedColor] ?? product.imageSrc,
      quantity: 1,
      selectedSize: product.sizes?.[0],
      selectedColor: resolvedColor,
      giftWrap: GIFT_WRAP_OPTIONS[0],
      giftMessage: '',
    };
    addCartItem(item, false, keepModalOpen);
  };

  const handleAddComboToBag = (
    products: GiftProduct[],
    note: string,
    openBag: boolean
  ) => {
    setCart((prev) => {
      const next = [...prev];
      products.forEach((product) => {
        const resolvedColor = product.colors[0]?.name || 'Standard';
        next.push({
          cartItemId: `${product.id}-combo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          imageSrc: product.colorImages?.[resolvedColor] ?? product.imageSrc,
          quantity: 1,
          selectedSize: product.sizes?.[0],
          selectedColor: resolvedColor,
          giftWrap: GIFT_WRAP_OPTIONS[1],
          giftMessage: note,
        });
      });
      return next;
    });
    setAutoApplyPromo('GIFT10');
    if (openBag) {
      setDrawerStep('bag');
      setDrawerOpen(true);
    } else {
      setToastMessage(`Added ${products.length}-Gift Surprise Box to Bag (Use GIFT10 for 10% off)`);
    }
  };

  const handleDecrementProduct = (productId: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId);
      if (idx === -1) return prev;
      const target = prev[idx];
      if (target.quantity <= 1) {
        return prev.filter((_, i) => i !== idx);
      }
      const next = [...prev];
      next[idx] = { ...target, quantity: target.quantity - 1 };
      return next;
    });
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleUpdateItemNote = (cartItemId: string, note: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, giftMessage: note } : item
      )
    );
  };

  const handleOrderSuccess = (order: SentGiftOrder) => {
    setSentOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleUpdateOrderStage = (orderId: string, nextStage: TrackingStage) => {
    setSentOrders((prev) =>
      prev.map((o) => {
        if (o.orderId !== orderId) return o;
        const accepted = nextStage >= 4;
        return {
          ...o,
          trackingStage: nextStage,
          recipientAccepted: accepted,
          acceptedBy: accepted ? o.recipient.recipientName : undefined,
          acceptedAt: accepted
            ? o.acceptedAt ||
              new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
            : undefined,
          cardUnsealed: accepted ? true : o.cardUnsealed,
        };
      })
    );
  };

  const resetFilters = () => {
    setSelectedCategory('All Gifts');
    setSelectedOccasion('All Occasions');
    setSelectedAudience('Anyone');
    setSelectedBudget('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F4] text-[#1B1418]">
      <AppTopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartCount}
        bagTotal={bagTotal}
        savedCount={savedIds.length}
        onOpenBag={() => {
          setDrawerStep('bag');
          setDrawerOpen(true);
        }}
      />

      <main className="flex-1">
        <div key={activeTab} className="animate-fade-up">
          {activeTab === 'home' && (
            <HomeFeed
              allProducts={GIFT_PRODUCTS}
              filteredProducts={filteredProducts}
              recentlyViewedProducts={recentlyViewedProducts}
              cart={cart}
              savedIds={savedIds}
              compareIds={compareIds}
              selectedCategory={selectedCategory}
              selectedOccasion={selectedOccasion}
              selectedAudience={selectedAudience}
              selectedBudget={selectedBudget}
              searchQuery={searchQuery}
              sortBy={sortBy}
              recipientCity={recipientCity}
              recipientPin={recipientPin}
              onChangeCityPin={(city, pin) => {
                setRecipientCity(city);
                setRecipientPin(pin);
              }}
              onSelectCategory={setSelectedCategory}
              onSelectOccasion={setSelectedOccasion}
              onSelectAudience={setSelectedAudience}
              onSelectBudget={setSelectedBudget}
              onChangeSearch={setSearchQuery}
              onChangeSort={setSortBy}
              onToggleSave={toggleSaved}
              onToggleCompare={toggleCompare}
              onOpenDetails={openProductFromFeed}
              onQuickAdd={handleQuickAdd}
              onAddComboToBag={handleAddComboToBag}
              onDecrementProduct={handleDecrementProduct}
              onResetFilters={resetFilters}
              onOpenGiftFinder={() => setFinderOpen(true)}
              onOpenUnboxPreview={openUnboxingStudio}
            />
          )}

          {activeTab === 'explore' && (
            <ExploreTab
              onOpenGiftFinder={() => setFinderOpen(true)}
              onPickCategory={(cat) => {
                setSelectedCategory(cat);
                setSelectedOccasion('All Occasions');
                setSelectedAudience('Anyone');
                setSelectedBudget('all');
                setActiveTab('home');
              }}
              onPickOccasion={(occ) => {
                setSelectedOccasion(occ);
                setSelectedCategory('All Gifts');
                setSelectedAudience('Anyone');
                setSelectedBudget('all');
                setActiveTab('home');
              }}
              onPickAudience={(aud) => {
                setSelectedAudience(aud);
                setSelectedCategory('All Gifts');
                setSelectedOccasion('All Occasions');
                setSelectedBudget('all');
                setActiveTab('home');
              }}
              onPickBudget={(budget) => {
                setSelectedBudget(budget);
                setSelectedCategory('All Gifts');
                setSelectedOccasion('All Occasions');
                setSelectedAudience('Anyone');
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'saved' && (
            <SavedTab
              savedProducts={savedProducts}
              cart={cart}
              onToggleSave={toggleSaved}
              onOpenDetails={openProductFromFeed}
              onQuickAdd={handleQuickAdd}
              onDecrementProduct={handleDecrementProduct}
              onBrowseHome={() => setActiveTab('home')}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersTab
              orders={sentOrders}
              onBrowseHome={() => setActiveTab('home')}
              onUpdateOrderStage={handleUpdateOrderStage}
            />
          )}
        </div>
      </main>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartCount}
        onOpenBag={() => {
          setDrawerStep('bag');
          setDrawerOpen(true);
        }}
      />

      {/* Product Details Continuous Discovery Modal */}
      <ProductDetailModal
        product={activeProductState?.product ?? null}
        allProducts={GIFT_PRODUCTS}
        cart={cart}
        savedIds={savedIds}
        initialColorName={activeProductState?.colorName}
        isSaved={
          activeProductState ? savedIds.includes(activeProductState.product.id) : false
        }
        onToggleSave={toggleSaved}
        onClose={() => {
          setActiveProductState(null);
        }}
        onRecordView={recordRecentlyViewed}
        onQuickAddRelated={(p, colorName) => handleQuickAdd(p, colorName, true)}
        onDecrementRelated={handleDecrementProduct}
        onAddToBag={addCartItem}
      />

      {/* 10s Interactive Gift Finder Concierge */}
      <GiftFinderModal
        isOpen={finderOpen}
        allProducts={GIFT_PRODUCTS}
        cart={cart}
        savedIds={savedIds}
        onClose={() => setFinderOpen(false)}
        onOpenDetails={openProductFromFeed}
        onQuickAdd={(p, colorName) => handleQuickAdd(p, colorName, true)}
        onToggleSave={toggleSaved}
      />

      {/* Bag & Razorpay Checkout Sheet */}
      <CheckoutDrawer
        isOpen={drawerOpen}
        initialStep={drawerStep}
        items={cart}
        defaultCity={recipientCity}
        defaultPin={recipientPin}
        autoApplyPromo={autoApplyPromo}
        onClose={() => {
          setDrawerOpen(false);
          setAutoApplyPromo(null);
        }}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onUpdateItemNote={handleUpdateItemNote}
        onOrderSuccess={handleOrderSuccess}
        onViewOrders={() => setActiveTab('orders')}
        onPreviewUnboxing={() => {
          setDrawerOpen(false);
          openUnboxingStudio();
        }}
      />

      {/* Interactive Side-by-Side Gift Comparison Modal */}
      <CompareDockModal
        isOpen={compareOpen}
        products={compareProducts}
        cart={cart}
        onClose={() => setCompareOpen(false)}
        onRemoveFromCompare={(id) =>
          setCompareIds((prev) => prev.filter((item) => item !== id))
        }
        onClearCompare={() => setCompareIds([])}
        onQuickAdd={(p, colorName) => handleQuickAdd(p, colorName, true)}
        onOpenDetails={openProductFromFeed}
      />

      {/* Live Recipient Unboxing & Wax-Seal Simulator */}
      <GiftRevealStudioModal
        isOpen={unboxPreview.open}
        items={unboxPreview.items}
        defaultNote={unboxPreview.note}
        defaultOccasion={
          selectedOccasion !== 'All Occasions' ? selectedOccasion : 'Birthday'
        }
        onClose={() => setUnboxPreview((u) => ({ ...u, open: false }))}
        onSendToBag={() => {
          if (cart.length === 0) {
            unboxPreview.items.forEach((entry) =>
              handleQuickAdd(entry.product, entry.product.colors[0]?.name ?? 'Standard', true)
            );
          }
          setDrawerStep('bag');
          setDrawerOpen(true);
        }}
      />

      {/* Compact Floating Compare Pill Dock when 1+ gifts selected */}
      {compareProducts.length > 0 && !compareOpen && !activeProductState && !drawerOpen && (
        <div className="fixed bottom-16 md:bottom-6 left-4 z-40 bg-[#1B1418]/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-2xl shadow-2xl border border-amber-300/25 flex items-center gap-3 animate-sheet-rise">
          <div className="flex items-center -space-x-2">
            {compareProducts.map((p) => (
              <img
                key={p.id}
                src={p.imageSrc}
                alt={p.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border-2 border-[#1B1418]"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="text-xs font-bold text-amber-200 hover:text-amber-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>Compare {compareProducts.length}/3</span>
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Clear compare list"
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <OfflineIndicator />

      {/* Compact App Toast */}
      {toastMessage && (
        <div className="fixed bottom-16 md:bottom-6 left-3 right-3 md:left-auto md:right-6 z-[65] md:max-w-sm bg-[#1B1418] text-white px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium truncate">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setActiveProductState(null);
              setDrawerStep('bag');
              setDrawerOpen(true);
            }}
            className="text-xs font-bold text-rose-400 hover:text-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
