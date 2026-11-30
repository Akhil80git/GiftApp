export type GiftCategory =
  | 'All Gifts'
  | 'Clothing & Apparel'
  | 'Jewellery & Watches'
  | 'Bags & Leather'
  | 'Cakes & Hampers'
  | 'Flowers & Plants'
  | 'Perfumes & Home'
  | 'Personalized & Tech';

export type GiftOccasion =
  | 'All Occasions'
  | 'Birthday'
  | 'Anniversary'
  | 'Wedding'
  | 'Thank You'
  | 'Festive';

export type RecipientAudience =
  | 'Anyone'
  | 'For Her'
  | 'For Him'
  | 'For Parents'
  | 'For Friends';

export type BudgetFilter = 'all' | 'under-1500' | '1500-3000' | 'above-3000';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export type CardThemeId = 'ivory' | 'sage' | 'midnight';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductImage {
  url: string;
  label: string;
}

export interface ProductReview {
  id: string;
  senderName: string;
  city: string;
  occasion: string;
  rating: number;
  comment: string;
  date: string;
  verifiedPurchase?: boolean;
  helpfulCount?: number;
  recipientReaction?: string;
}

export interface GiftProduct {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<GiftCategory, 'All Gifts'>;
  occasions: Exclude<GiftOccasion, 'All Occasions'>[];
  audience: Exclude<RecipientAudience, 'Anyone'>[];
  editorialTag?: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  imageSrc: string;
  images: ProductImage[];
  description: string;
  highlights: string[];
  boxContents: string[];
  material: string;
  careNote: string;
  dispatchTime: string;
  sizes?: string[];
  colors: ProductColor[];
  colorImages?: Record<string, string>;
  supportsMonogram?: boolean;
  monogramPlaceholder?: string;
  searchKeywords?: string[];
  reviews: ProductReview[];
}

export interface GiftWrapOption {
  id: string;
  name: string;
  description: string;
  price: number;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  category: Exclude<GiftCategory, 'All Gifts'>;
  price: number;
  imageSrc: string;
  quantity: number;
  selectedSize?: string;
  selectedColor: string;
  giftWrap: GiftWrapOption;
  giftMessage: string;
  recipientHint?: string;
  cardTheme?: CardThemeId;
  monogramText?: string;
}

export interface RecipientDetails {
  recipientName: string;
  recipientPhone: string;
  recipientEmail: string;
  addressLine: string;
  city: string;
  pincode: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  deliverySpeed: 'standard' | 'express';
  deliverySlot?: 'Morning (9 AM – 1 PM)' | 'Afternoon (1 PM – 5 PM)' | 'Evening (5 PM – 9 PM)' | 'Midnight Surprise (11 PM – 12 AM)';
  hidePriceOnSlip: boolean;
  deliveryDate: string;
}

export type TrackingStage = 0 | 1 | 2 | 3 | 4;

export interface SentGiftOrder {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  createdAt: string;
  items: CartItem[];
  recipient: RecipientDetails;
  subtotal: number;
  wrapTotal: number;
  deliveryFee: number;
  discount: number;
  totalAmount: number;
  trackingStage?: TrackingStage;
  deliveryOtp?: string;
  courierPartner?: string;
  courierRider?: string;
  courierPhone?: string;
  recipientAccepted?: boolean;
  acceptedBy?: string;
  acceptedAt?: string;
  cardUnsealed?: boolean;
  etaWindow?: string;
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void | Promise<void>;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}
