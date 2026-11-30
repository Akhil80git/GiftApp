import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gift,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type {
  CartItem,
  RazorpayResponse,
  RecipientDetails,
  SentGiftOrder,
} from '../types';
import { formatINR, RAZORPAY_CONFIG } from '../data/gifts';
import { ProductVisual } from './ProductVisual';

export type DrawerStep = 'bag' | 'recipient' | 'confirmed';

interface CheckoutDrawerProps {
  isOpen: boolean;
  initialStep: DrawerStep;
  items: CartItem[];
  defaultCity: string;
  defaultPin: string;
  autoApplyPromo?: string | null;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onUpdateItemNote: (cartItemId: string, note: string) => void;
  onOrderSuccess: (order: SentGiftOrder) => void;
  onViewOrders: () => void;
  onPreviewUnboxing?: () => void;
}

const getDefaultDeliveryDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().split('T')[0];
};

const INITIAL_RECIPIENT: RecipientDetails = {
  recipientName: '',
  recipientPhone: '',
  recipientEmail: '',
  addressLine: '',
  city: '',
  pincode: '',
  senderName: '',
  senderEmail: '',
  senderPhone: '',
  deliverySpeed: 'standard',
  deliverySlot: 'Evening (5 PM – 9 PM)',
  hidePriceOnSlip: true,
  deliveryDate: getDefaultDeliveryDate(),
};

export const CheckoutDrawer: React.FC<CheckoutDrawerProps> = ({
  isOpen,
  initialStep,
  items,
  defaultCity,
  defaultPin,
  autoApplyPromo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onUpdateItemNote,
  onOrderSuccess,
  onViewOrders,
  onPreviewUnboxing,
}) => {
  const [step, setStep] = useState<DrawerStep>(initialStep);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [recipient, setRecipient] = useState<RecipientDetails>(INITIAL_RECIPIENT);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof RecipientDetails, string>>>({});
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'creating' | 'verifying'>('idle');
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<SentGiftOrder | null>(null);
  const [showBillDetails, setShowBillDetails] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      setPaymentError(null);
      setPaymentStatus('idle');
      setShowBillDetails(false);
      if (autoApplyPromo === 'GIFT10') {
        setPromoInput('GIFT10');
        setAppliedPromo('GIFT10');
        setPromoMessage('10% Surprise Box discount applied.');
      }
      const hintedName = items.find((i) => i.recipientHint)?.recipientHint;
      setRecipient((prev) => ({
        ...prev,
        recipientName: prev.recipientName.trim() ? prev.recipientName : hintedName || '',
        city: prev.city.trim() ? prev.city : defaultCity,
        pincode: prev.pincode.trim() ? prev.pincode : defaultPin,
      }));
    }
  }, [isOpen, initialStep, items, defaultCity, defaultPin, autoApplyPromo]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && paymentStatus === 'idle') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, paymentStatus]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const wrapTotal = items.reduce((sum, item) => sum + item.giftWrap.price * item.quantity, 0);
  const baseDeliveryFee = subtotal >= 999 || items.length === 0 ? 0 : 79;
  const expressUpgradeFee = recipient.deliverySpeed === 'express' ? 99 : 0;
  const deliveryFee = items.length === 0 ? 0 : baseDeliveryFee + expressUpgradeFee;
  const discount =
    appliedPromo === 'GIFT10' ? Math.round((subtotal + wrapTotal) * 0.1) : 0;
  const finalTotal = Math.max(1, subtotal + wrapTotal + deliveryFee - discount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'GIFT10') {
      setAppliedPromo('GIFT10');
      setPromoMessage('10% gifting discount applied.');
    } else {
      setAppliedPromo(null);
      setPromoMessage('Invalid code. Try GIFT10 for 10% off.');
    }
  };

  const validateRecipient = (): boolean => {
    const errors: Partial<Record<keyof RecipientDetails, string>> = {};
    if (!recipient.recipientName.trim()) {
      errors.recipientName = 'Enter the recipient’s full name';
    }
    if (!/^[6-9]\d{9}$/.test(recipient.recipientPhone.trim())) {
      errors.recipientPhone = 'Enter a valid 10-digit mobile number';
    }
    if (!recipient.addressLine.trim() || recipient.addressLine.trim().length < 8) {
      errors.addressLine = 'Enter full house/street/landmark address';
    }
    if (!recipient.city.trim()) {
      errors.city = 'Enter delivery city';
    }
    if (!/^\d{6}$/.test(recipient.pincode.trim())) {
      errors.pincode = 'Enter a valid 6-digit PIN code';
    }
    if (!recipient.senderName.trim()) {
      errors.senderName = 'Enter your name so they know who sent it';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRazorpayCheckout = async () => {
    if (!validateRecipient()) return;
    if (typeof window.Razorpay !== 'function') {
      setPaymentError(
        'Razorpay Checkout script did not load. Please check your connection and try again.'
      );
      return;
    }

    setPaymentError(null);
    setPaymentStatus('creating');

    try {
      // STEP 1: Create Order on Render Backend (preserved from original index.html)
      const orderRes = await fetch(`${RAZORPAY_CONFIG.BACKEND_URL}/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: finalTotal }),
      });

      if (!orderRes.ok) {
        throw new Error('Payment server is waking up or unavailable. Please try again in a moment.');
      }

      const data = (await orderRes.json()) as {
        order?: { id: string; amount: number; currency?: string };
      };
      if (!data.order?.id) {
        throw new Error('Could not initialize Razorpay order.');
      }

      const { order } = data;
      const summaryDesc = `Gift for ${recipient.recipientName} (${items.length} ${
        items.length === 1 ? 'item' : 'items'
      })`;

      const options = {
        key: RAZORPAY_CONFIG.KEY_ID,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: RAZORPAY_CONFIG.BRAND_NAME,
        description: summaryDesc,
        order_id: order.id,
        prefill: {
          name: recipient.senderName.trim(),
          email: recipient.senderEmail.trim() || undefined,
          contact: recipient.senderPhone.trim() || recipient.recipientPhone.trim(),
        },
        notes: {
          recipient: recipient.recipientName.trim(),
          city: recipient.city.trim(),
          sender: recipient.senderName.trim(),
        },
        theme: { color: RAZORPAY_CONFIG.THEME_COLOR },
        modal: {
          ondismiss: () => {
            setPaymentStatus('idle');
          },
        },
        handler: async (response: RazorpayResponse) => {
          // STEP 2: Verify Payment on Render Backend (preserved from original index.html)
          setPaymentStatus('verifying');
          try {
            const verifyRes = await fetch(`${RAZORPAY_CONFIG.BACKEND_URL}/verify-payment`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response),
            });

            const result = (await verifyRes.json()) as { success?: boolean };

            if (result.success) {
              const otp = String(Math.floor(1000 + Math.random() * 9000));
              const newOrder: SentGiftOrder = {
                orderId: `KSP-${Math.floor(100000 + Math.random() * 900000)}`,
                razorpayOrderId: response.razorpay_order_id || order.id,
                razorpayPaymentId: response.razorpay_payment_id,
                createdAt: new Date().toISOString(),
                items: [...items],
                recipient: { ...recipient },
                subtotal,
                wrapTotal,
                deliveryFee,
                discount,
                totalAmount: finalTotal,
                trackingStage: 1,
                deliveryOtp: otp,
                courierPartner:
                  recipient.deliverySpeed === 'express'
                    ? 'Keepsake White-Glove Priority'
                    : 'Keepsake Assured Express',
                courierRider: 'Arjun Verma · 4.9★ Gift Valet',
                courierPhone: '+91 98204 71290',
                recipientAccepted: false,
                cardUnsealed: false,
                etaWindow:
                  recipient.deliverySpeed === 'express'
                    ? 'Tomorrow · 11:30 AM – 2:00 PM'
                    : `${recipient.deliveryDate} · ${recipient.deliverySlot ?? 'Evening (5 PM – 9 PM)'}`,
              };
              setConfirmedOrder(newOrder);
              onOrderSuccess(newOrder);
              setStep('confirmed');
              setPaymentStatus('idle');
            } else {
              setPaymentError('Payment verification failed. Please retry.');
              setPaymentStatus('idle');
            }
          } catch {
            setPaymentError('Could not verify payment with the backend server. Please retry.');
            setPaymentStatus('idle');
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setPaymentError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the Razorpay order server. Please retry.'
      );
      setPaymentStatus('idle');
    }
  };

  const firstGiftMessage = items.find((i) => i.giftMessage)?.giftMessage || '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-[#1B1418]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Gift bag and checkout"
      onClick={() => {
        if (paymentStatus === 'idle') onClose();
      }}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-none h-[94vh] sm:h-full flex flex-col shadow-2xl border-l border-[#E8DFD7] overflow-hidden animate-drawer-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden pt-2 pb-0.5 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#D8CCC2]" />
        </div>

        {/* Slim Drawer Header (keeps maximum vertical room for input fields) */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-[#E8DFD7] bg-[#FAF7F4]/90 shrink-0 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {step === 'recipient' && (
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  disabled={paymentStatus !== 'idle'}
                  aria-label="Back to gift bag"
                  className="w-8 h-8 rounded-full bg-white border border-[#E8DFD7] flex items-center justify-center text-[#1B1418] hover:bg-[#F3EDE7] shrink-0 cursor-pointer active:scale-95 transition-transform"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-[#1B1418] leading-tight truncate">
                  {step === 'bag' && 'Gift Bag'}
                  {step === 'recipient' && 'Delivery & Sender Details'}
                  {step === 'confirmed' && 'Gift Confirmed'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {step !== 'confirmed' && items.length > 0 && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white border border-[#E8DFD7] text-[#5C4F56]">
                  {step === 'bag' ? 'Step 1/2' : 'Step 2/2'}
                </span>
              )}
              <button
                type="button"
                onClick={onClose}
                disabled={paymentStatus !== 'idle'}
                aria-label="Close bag"
                className="w-8 h-8 rounded-full bg-white border border-[#E8DFD7] hover:bg-[#F3EDE7] flex items-center justify-center text-[#1B1418] cursor-pointer disabled:opacity-50 active:scale-95 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Body (Spacious for Input Boxes!) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* STEP 1: BAG */}
          {step === 'bag' && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center px-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-rose-50 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-6 h-6 text-rose-600" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-1.5">
                    Your gift bag is empty
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto mb-5">
                    Add clothing, watches, hampers, or flowers to send someone special.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Browse Gifts
                  </button>
                </div>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2.5 text-xs text-emerald-800">
                    <div className="flex items-center gap-2 min-w-0">
                      <Truck className="w-4 h-4 shrink-0" />
                      {subtotal >= 999 ? (
                        <span className="truncate">
                          <strong>FREE Pan-India Delivery</strong> unlocked
                        </span>
                      ) : (
                        <span className="truncate">
                          Add <strong>{formatINR(999 - subtotal)}</strong> for free shipping
                        </span>
                      )}
                    </div>
                    {onPreviewUnboxing && (
                      <button
                        type="button"
                        onClick={onPreviewUnboxing}
                        className="text-[11px] font-bold text-rose-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Preview Unboxing →
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100">
                    {items.map((item) => (
                      <div key={item.cartItemId} className="py-4 first:pt-0 space-y-2.5">
                        <div className="flex gap-3">
                          <div className="w-18 h-18 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                            <ProductVisual imageSrc={item.imageSrc} alt={item.name} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.cartItemId)}
                                aria-label={`Remove ${item.name}`}
                                className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <p className="text-xs text-slate-500 mt-0.5">
                              {item.selectedColor}
                              {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                            </p>
                            <p className="text-[11px] text-rose-700 font-medium mt-0.5">
                              {item.giftWrap.name}
                              {item.giftWrap.price > 0 ? ` (+${formatINR(item.giftWrap.price)})` : ''}
                            </p>

                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.cartItemId, -1)}
                                  aria-label="Decrease quantity"
                                  className="w-8 h-8 flex items-center justify-center text-slate-700 cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-7 text-center font-mono text-xs font-bold tabular-nums text-slate-900">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.cartItemId, 1)}
                                  aria-label="Increase quantity"
                                  className="w-8 h-8 flex items-center justify-center text-slate-700 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <span className="text-sm font-bold font-mono tabular-nums text-slate-900">
                                {formatINR((item.price + item.giftWrap.price) * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={item.giftMessage}
                          maxLength={180}
                          onChange={(e) => onUpdateItemNote(item.cartItemId, e.target.value)}
                          placeholder="Add gift card message for this item..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-600"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Promo Code */}
                  <form onSubmit={handleApplyPromo} className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Promo code (GIFT10)"
                          className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 uppercase placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-rose-600"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {!appliedPromo && (
                      <button
                        type="button"
                        onClick={() => {
                          setPromoInput('GIFT10');
                          setAppliedPromo('GIFT10');
                          setPromoMessage('10% gifting discount applied.');
                        }}
                        className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Tap to apply GIFT10 (Save 10%)
                      </button>
                    )}
                    {promoMessage && (
                      <p
                        className={`text-xs ${
                          appliedPromo ? 'text-emerald-700 font-medium' : 'text-slate-500'
                        }`}
                      >
                        {promoMessage}
                      </p>
                    )}
                  </form>
                </>
              )}
            </>
          )}

          {/* STEP 2: SPACIOUS RECIPIENT & SENDER FORM */}
          {step === 'recipient' && (
            <div className="space-y-4 pb-4">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
                  1. Who receives this gift?
                </p>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Recipient Full Name *
                  </label>
                  <input
                    type="text"
                    value={recipient.recipientName}
                    onChange={(e) =>
                      setRecipient((r) => ({ ...r, recipientName: e.target.value }))
                    }
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                  {formErrors.recipientName && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.recipientName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Recipient Mobile *
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={recipient.recipientPhone}
                      onChange={(e) =>
                        setRecipient((r) => ({
                          ...r,
                          recipientPhone: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                    {formErrors.recipientPhone && (
                      <p className="text-xs text-rose-600 mt-1">{formErrors.recipientPhone}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Recipient Email (optional)
                    </label>
                    <input
                      type="email"
                      value={recipient.recipientEmail}
                      onChange={(e) =>
                        setRecipient((r) => ({ ...r, recipientEmail: e.target.value }))
                      }
                      placeholder="For tracking updates"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Full Delivery Address *
                  </label>
                  <textarea
                    rows={2}
                    value={recipient.addressLine}
                    onChange={(e) =>
                      setRecipient((r) => ({ ...r, addressLine: e.target.value }))
                    }
                    placeholder="House / Flat No, Building, Street, Landmark"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                  {formErrors.addressLine && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.addressLine}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      value={recipient.city}
                      onChange={(e) => setRecipient((r) => ({ ...r, city: e.target.value }))}
                      placeholder="City"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                    {formErrors.city && (
                      <p className="text-xs text-rose-600 mt-1">{formErrors.city}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      6-Digit PIN Code *
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={recipient.pincode}
                      onChange={(e) =>
                        setRecipient((r) => ({
                          ...r,
                          pincode: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      placeholder="e.g. 560001"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                    {formErrors.pincode && (
                      <p className="text-xs text-rose-600 mt-1">{formErrors.pincode}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
                  2. From You (Sender)
                </p>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Your Name (Printed on Gift Card) *
                  </label>
                  <input
                    type="text"
                    value={recipient.senderName}
                    onChange={(e) =>
                      setRecipient((r) => ({ ...r, senderName: e.target.value }))
                    }
                    placeholder="e.g. Akhil"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                  />
                  {formErrors.senderName && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.senderName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Your Email (receipt)
                    </label>
                    <input
                      type="email"
                      value={recipient.senderEmail}
                      onChange={(e) =>
                        setRecipient((r) => ({ ...r, senderEmail: e.target.value }))
                      }
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Your Phone (updates)
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={recipient.senderPhone}
                      onChange={(e) =>
                        setRecipient((r) => ({
                          ...r,
                          senderPhone: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRecipient((r) => ({ ...r, deliverySpeed: 'standard' }))}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      recipient.deliverySpeed === 'standard'
                        ? 'border-rose-600 bg-rose-50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">Standard (2–3d)</p>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">
                      {baseDeliveryFee === 0 ? 'FREE' : formatINR(baseDeliveryFee)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecipient((r) => ({ ...r, deliverySpeed: 'express' }))}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      recipient.deliverySpeed === 'express'
                        ? 'border-rose-600 bg-rose-50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">Express Priority</p>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">
                      +{formatINR(99)}
                    </p>
                  </button>
                </div>

                {/* Surprise Time Window */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                    Preferred Surprise Time Slot
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        'Morning (9 AM – 1 PM)',
                        'Afternoon (1 PM – 5 PM)',
                        'Evening (5 PM – 9 PM)',
                        'Midnight Surprise (11 PM – 12 AM)',
                      ] as const
                    ).map((slot) => {
                      const active = recipient.deliverySlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setRecipient((r) => ({ ...r, deliverySlot: slot }))}
                          className={`px-2.5 py-2 rounded-xl border text-[11px] font-medium text-left truncate cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recipient.hidePriceOnSlip}
                    onChange={(e) =>
                      setRecipient((r) => ({ ...r, hidePriceOnSlip: e.target.checked }))
                    }
                    className="w-4 h-4 accent-rose-600"
                  />
                  <span className="text-xs text-slate-700">
                    Hide prices on recipient’s gift packing slip
                  </span>
                </label>
              </div>

              {(recipient.recipientName || recipient.senderName || firstGiftMessage) && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    Gift Card Preview
                  </p>
                  <p className="font-display text-base font-bold text-slate-900 mt-1">
                    Dear {recipient.recipientName || 'Friend'},
                  </p>
                  <p className="text-xs text-slate-600 italic mt-0.5">
                    “{firstGiftMessage || 'Wishing you warmth and joy.'}”
                  </p>
                  <p className="text-[11px] font-semibold text-slate-700 mt-1.5">
                    — {recipient.senderName || 'You'}
                  </p>
                </div>
              )}

              {/* Optional Collapsible Order Breakdown inside Scroll Area (never blocks inputs!) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowBillDetails((prev) => !prev)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <span>Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-900">
                    {formatINR(finalTotal)}
                    {showBillDetails ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
                {showBillDetails && (
                  <div className="px-3.5 pb-3 pt-1 border-t border-slate-200 space-y-1 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-mono">{formatINR(subtotal)}</span>
                    </div>
                    {wrapTotal > 0 && (
                      <div className="flex justify-between">
                        <span>Gift Wrapping</span>
                        <span className="font-mono">{formatINR(wrapTotal)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Delivery</span>
                      <span className="font-mono">
                        {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                      </span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Promo (GIFT10)</span>
                        <span className="font-mono">-{formatINR(discount)}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {paymentError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Payment could not start</p>
                    <p className="mt-0.5">{paymentError}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: CONFIRMED */}
          {step === 'confirmed' && confirmedOrder && (
            <div className="py-4 space-y-5">
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-700" />
                </div>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  Gift Order Confirmed!
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Delivering to <strong>{confirmedOrder.recipient.recipientName}</strong> in{' '}
                  {confirmedOrder.recipient.city}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order ID</span>
                  <span className="font-mono font-bold text-slate-900">
                    {confirmedOrder.orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Razorpay Payment ID</span>
                  <span className="font-mono text-slate-800">
                    {confirmedOrder.razorpayPaymentId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount Paid</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatINR(confirmedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5" />
                  <span>Enclosed Gift Card</span>
                </p>
                <p className="font-display text-lg font-bold text-slate-900">
                  For {confirmedOrder.recipient.recipientName}
                </p>
                <p className="text-xs text-slate-600 italic">
                  “
                  {confirmedOrder.items.find((i) => i.giftMessage)?.giftMessage ||
                    'Sending warm wishes and a handpicked keepsake your way.'}
                  ”
                </p>
                <p className="text-[11px] text-slate-500 pt-1">
                  From {confirmedOrder.recipient.senderName}
                </p>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewOrders();
                  }}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  Track Order
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer: Full Totals on Bag Step, Ultra-Compact Single Button on Input Step */}
        {step === 'bag' && items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 shrink-0 space-y-3">
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-slate-900">{formatINR(subtotal)}</span>
              </div>
              {wrapTotal > 0 && (
                <div className="flex justify-between">
                  <span>Gift Wrapping</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {formatINR(wrapTotal)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo (GIFT10)</span>
                  <span className="font-mono tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatINR(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep('recipient')}
              className="w-full py-3.5 px-5 min-h-[46px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <span>Select Recipient &amp; Address</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 'recipient' && items.length > 0 && (
          <div className="px-4 py-2.5 border-t border-[#E8DFD7] bg-[#FAF7F4] shrink-0">
            <button
              type="button"
              disabled={paymentStatus !== 'idle'}
              onClick={handleRazorpayCheckout}
              className="w-full py-3 px-4 min-h-[44px] rounded-xl bg-rose-700 hover:bg-rose-800 disabled:bg-rose-400 text-white text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {paymentStatus === 'creating'
                  ? 'Connecting to Razorpay...'
                  : paymentStatus === 'verifying'
                    ? 'Verifying Payment...'
                    : `Pay ${formatINR(finalTotal)} via Razorpay`}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
