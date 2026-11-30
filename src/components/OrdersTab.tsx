import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  KeyRound,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
  UserCheck,
} from 'lucide-react';
import type { SentGiftOrder, TrackingStage } from '../types';
import { formatINR, IMAGES } from '../data/gifts';

interface OrdersTabProps {
  orders: SentGiftOrder[];
  onBrowseHome: () => void;
  onUpdateOrderStage?: (orderId: string, nextStage: TrackingStage) => void;
}

const TRACKING_STAGES: {
  stage: TrackingStage;
  shortLabel: string;
  title: string;
  detail: string;
}[] = [
  {
    stage: 0,
    shortLabel: 'Confirmed',
    title: 'Order Confirmed & Payment Verified',
    detail: 'Razorpay payment verified and gift slot locked.',
  },
  {
    stage: 1,
    shortLabel: 'Wrapped',
    title: 'Luxury Wrapped & Note Wax-Sealed',
    detail: 'Prepared inside keepsake box with price-free slip.',
  },
  {
    stage: 2,
    shortLabel: 'In Transit',
    title: 'In Transit via Priority Air & City Hub',
    detail: 'Cleared Keepsake Metro Sortation Hub safely.',
  },
  {
    stage: 3,
    shortLabel: 'Out Now',
    title: 'Out for Delivery with Gift Valet',
    detail: 'Courier is en route to recipient doorstep with OTP.',
  },
  {
    stage: 4,
    shortLabel: 'Accepted',
    title: 'Delivered & Accepted by Recipient',
    detail: 'Handover verified via PIN and card seal opened.',
  },
];

const SAMPLE_LIVE_ORDER: SentGiftOrder = {
  orderId: 'KSP-849201',
  razorpayOrderId: 'order_Qp8X4L92mN1wZ',
  razorpayPaymentId: 'pay_Qp8X9bV2kLm4P',
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  items: [
    {
      cartItemId: 'sample-1',
      productId: 'jw-21',
      name: 'Royal Rose-Gold & Charcoal Couple Watches Box',
      category: 'Jewellery & Watches',
      price: 5499,
      imageSrc: IMAGES.coupleWatches,
      quantity: 1,
      selectedColor: 'Rose Gold & Charcoal',
      selectedSize: 'Matched Pair',
      giftWrap: {
        id: 'velvet-wax',
        name: 'Velvet Ribbon & Brass Wax Seal',
        description: 'Deep rose satin wrap & embossed brass seal',
        price: 149,
      },
      giftMessage: 'Happy Anniversary! Every hour together feels like gold.',
    },
  ],
  recipient: {
    recipientName: 'Ananya Sharma',
    recipientPhone: '9876543210',
    recipientEmail: 'ananya@example.com',
    addressLine: 'Flat 402, Palm Grove Residency, 100ft Road, Indiranagar',
    city: 'Bengaluru',
    pincode: '560038',
    senderName: 'Rohan Malhotra',
    senderEmail: 'rohan@example.com',
    senderPhone: '9820112233',
    deliverySpeed: 'express',
    deliverySlot: 'Evening (5 PM – 9 PM)',
    hidePriceOnSlip: true,
    deliveryDate: new Date().toISOString().split('T')[0],
  },
  subtotal: 5499,
  wrapTotal: 149,
  deliveryFee: 99,
  discount: 0,
  totalAmount: 5747,
  trackingStage: 3,
  deliveryOtp: '4829',
  courierPartner: 'Keepsake White-Glove Priority',
  courierRider: 'Arjun Verma · 4.9★ Gift Valet',
  courierPhone: '+91 98204 71290',
  recipientAccepted: false,
  cardUnsealed: false,
  etaWindow: 'Arriving Today · 5:45 PM – 6:15 PM (18 mins away)',
};

const OrderTrackerCard: React.FC<{
  order: SentGiftOrder;
  isSample?: boolean;
  onChangeStage: (stage: TrackingStage) => void;
}> = ({ order, isSample = false, onChangeStage }) => {
  const [copiedId, setCopiedId] = useState(false);

  const stage: TrackingStage = order.trackingStage ?? 2;
  const otp = order.deliveryOtp ?? '4829';
  const courierPartner = order.courierPartner ?? 'Keepsake White-Glove Priority';
  const courierRider = order.courierRider ?? 'Arjun Verma · 4.9★ Gift Valet';
  const courierPhone = order.courierPhone ?? '+91 98204 71290';
  const accepted = Boolean(order.recipientAccepted) || stage >= 4;
  const cardUnsealed = Boolean(order.cardUnsealed) || stage >= 4;

  const getLocationByStage = () => {
    const city = order.recipient.city || 'Bengaluru';
    const pin = order.recipient.pincode || '560001';
    if (stage === 0) return `Keepsake Fulfillment Studio · Order Assigned`;
    if (stage === 1) return `Keepsake Atelier Wrapping Desk · Mumbai Central`;
    if (stage === 2) return `Reached ${city} Central Hub (${pin}) · Sorting for Dispatch`;
    if (stage === 3) return `1.4 km from ${order.recipient.recipientName} (${city} ${pin}) · On Route`;
    return `Handed over at ${order.recipient.city} (${pin}) · Signed by ${order.acceptedBy || order.recipient.recipientName}`;
  };

  const getEtaHeadline = () => {
    if (stage === 0) return `Preparing today · Est. ${order.recipient.deliveryDate}`;
    if (stage === 1) return `Dispatching within 3 hours · Est. ${order.recipient.deliveryDate}`;
    if (stage === 2)
      return order.etaWindow || `Arriving ${order.recipient.deliveryDate} (${order.recipient.deliverySlot ?? 'Evening'})`;
    if (stage === 3) return `Arriving in ~18 mins · ${order.recipient.deliverySlot ?? 'Priority Slot'}`;
    return `Delivered & Accepted${order.acceptedAt ? ` at ${order.acceptedAt}` : ' Today'}`;
  };

  const timelineLogs = [
    stage >= 4 && {
      time: order.acceptedAt || '6:04 PM Today',
      title: `Received & Accepted by ${order.acceptedBy || order.recipient.recipientName}`,
      desc: `Verified with 4-digit handover PIN ${otp}. Recipient unsealed your enclosed greeting card.`,
      done: true,
    },
    stage >= 3 && {
      time: '5:28 PM Today',
      title: `Out for Delivery with ${courierRider}`,
      desc: `${courierPartner} van departed ${order.recipient.city} Hub (${order.recipient.pincode}). Live GPS active.`,
      done: stage > 3,
      current: stage === 3,
    },
    stage >= 2 && {
      time: '2:15 PM Today',
      title: `Arrived at ${order.recipient.city} Sortation Hub`,
      desc: `Temperature-safe box cleared security scan. Price-free slip confirmed.`,
      done: stage > 2,
      current: stage === 2,
    },
    stage >= 1 && {
      time: '11:40 AM Today',
      title: `Gift-Wrapped & Handwritten Card Sealed`,
      desc: `${order.items[0]?.giftWrap.name ?? 'Signature Linen Box'} ribboned and sealed by Keepsake Atelier.`,
      done: stage > 1,
      current: stage === 1,
    },
    {
      time: new Date(order.createdAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      title: 'Order Confirmed & Razorpay Verified',
      desc: `Payment ID ${order.razorpayPaymentId} authenticated.`,
      done: stage > 0,
      current: stage === 0,
    },
  ].filter(Boolean) as {
    time: string;
    title: string;
    desc: string;
    done?: boolean;
    current?: boolean;
  }[];

  const copyTrackingSummary = () => {
    const text = `Keepsake Order ${order.orderId} for ${order.recipient.recipientName}: ${TRACKING_STAGES[stage].title}. ${getEtaHeadline()}. Location: ${getLocationByStage()}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(true);
    window.setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <article className="rounded-3xl bg-white border border-[#E8DFD7] shadow-xs overflow-hidden">
      {/* Top Order Bar */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#FAF7F4] border-b border-[#E8DFD7] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          {isSample && (
            <span className="px-2 py-0.5 rounded-md bg-[#1B1418] text-amber-200 text-[10px] font-bold">
              Live Tracker Preview
            </span>
          )}
          <span className="font-mono text-xs sm:text-sm font-bold text-[#1B1418]">
            {order.orderId}
          </span>
          <span className="text-[#CFC3B8]">·</span>
          <span className="text-xs text-[#5C4F56]">
            {new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
              accepted
                ? 'bg-emerald-100 text-emerald-800'
                : stage === 3
                ? 'bg-amber-100 text-amber-900'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            {accepted ? (
              <UserCheck className="w-3 h-3" />
            ) : (
              <Truck className="w-3 h-3" />
            )}
            {TRACKING_STAGES[stage].shortLabel}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={copyTrackingSummary}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C4F56] hover:text-rose-700 cursor-pointer"
          >
            {copiedId ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Status</span>
              </>
            )}
          </button>
          <span className="font-mono text-sm sm:text-base font-bold text-[#1B1418] tabular-nums">
            {formatINR(order.totalAmount)}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-5">
        {/* 3 Real-Time Answer Cards: ETA + Live Location + Recipient Accepted? */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Card 1: Kab tak jayega (ETA) */}
          <div className="p-3.5 rounded-2xl bg-[#FAF7F4] border border-[#E8DFD7] space-y-1">
            <p className="text-[11px] font-semibold text-[#6E5F67] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-rose-700" />
              <span>Estimated Arrival</span>
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#1B1418] leading-snug">
              {getEtaHeadline()}
            </p>
            <p className="text-[11px] text-[#6E5F67]">
              Slot: {order.recipient.deliverySlot ?? 'Evening (5 PM – 9 PM)'}
            </p>
          </div>

          {/* Card 2: Abhi kaha hai (Current Location) */}
          <div className="p-3.5 rounded-2xl bg-[#FAF7F4] border border-[#E8DFD7] space-y-1">
            <p className="text-[11px] font-semibold text-[#6E5F67] flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-amber-700" />
              <span>Current Live Location</span>
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#1B1418] leading-snug">
              {getLocationByStage()}
            </p>
            <p className="text-[11px] text-[#6E5F67] truncate">
              {courierPartner} · {courierRider.split('·')[0].trim()}
            </p>
          </div>

          {/* Card 3: Samne wale ne liya ki nhi? (Recipient Acceptance) */}
          <div
            className={`p-3.5 rounded-2xl border space-y-1 ${
              accepted
                ? 'bg-emerald-50 border-emerald-200'
                : stage === 3
                ? 'bg-amber-50 border-amber-200'
                : 'bg-[#FAF7F4] border-[#E8DFD7]'
            }`}
          >
            <p className="text-[11px] font-semibold text-[#5C4F56] flex items-center gap-1.5">
              <UserCheck
                className={`w-3.5 h-3.5 ${
                  accepted ? 'text-emerald-700' : 'text-rose-700'
                }`}
              />
              <span>Recipient Acceptance</span>
            </p>
            {accepted ? (
              <>
                <p className="text-xs sm:text-sm font-bold text-emerald-900 leading-snug">
                  Accepted by {order.acceptedBy || order.recipient.recipientName} ✓
                </p>
                <p className="text-[11px] text-emerald-800">
                  {cardUnsealed
                    ? 'PIN verified & gift card note opened'
                    : 'Signed & received at doorstep'}
                </p>
              </>
            ) : stage === 3 ? (
              <>
                <p className="text-xs sm:text-sm font-bold text-amber-950 leading-snug">
                  Awaiting Handover at Doorstep
                </p>
                <p className="text-[11px] text-amber-900 font-mono font-semibold flex items-center gap-1">
                  <KeyRound className="w-3 h-3" />
                  Handover OTP: {otp}
                </p>
              </>
            ) : (
              <>
                <p className="text-xs sm:text-sm font-bold text-[#1B1418] leading-snug">
                  Not Handed Over Yet
                </p>
                <p className="text-[11px] text-[#6E5F67] font-mono">
                  Handover PIN {otp} active on delivery
                </p>
              </>
            )}
          </div>
        </div>

        {/* 5-Stage Visual Route Bar */}
        <div className="pt-1">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {TRACKING_STAGES.map((st) => {
              const completed = stage > st.stage;
              const current = stage === st.stage;
              return (
                <button
                  key={st.stage}
                  type="button"
                  onClick={() => onChangeStage(st.stage)}
                  className="text-left group cursor-pointer"
                  title={`Preview stage: ${st.title}`}
                >
                  <div
                    className={`h-2 rounded-full transition-all ${
                      completed || (current && st.stage === 4)
                        ? 'bg-emerald-600'
                        : current
                        ? 'bg-rose-700'
                        : 'bg-[#E8DFD7] group-hover:bg-[#D8CCC2]'
                    }`}
                  />
                  <div className="mt-1.5 flex items-center gap-1">
                    {completed || (current && st.stage === 4) ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                    ) : current ? (
                      <span className="w-2 h-2 rounded-full bg-rose-700 shrink-0" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-[#CFC3B8] shrink-0" />
                    )}
                    <span
                      className={`text-[10px] sm:text-[11px] font-semibold truncate ${
                        current
                          ? 'text-[#1B1418]'
                          : completed
                          ? 'text-emerald-800'
                          : 'text-[#8B7B83]'
                      }`}
                    >
                      {st.shortLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Stage Stepper & Courier Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-[#F3EDE7]">
          {/* Live Courier Activity Log */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#1B1418] uppercase tracking-wider">
                Live Transit Audit Log
              </h3>
              <div className="flex items-center gap-2">
                {stage < 4 ? (
                  <button
                    type="button"
                    onClick={() => onChangeStage((stage + 1) as TrackingStage)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B1418] hover:bg-rose-700 text-white text-[11px] font-semibold cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Next Live Update</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onChangeStage(1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F3EDE7] hover:bg-[#E8DFD7] text-[#1B1418] text-[11px] font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Replay Transit</span>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3 pl-2 border-l-2 border-[#E8DFD7]">
              {timelineLogs.map((log, idx) => (
                <div key={`${log.title}-${idx}`} className="relative pl-4">
                  <span
                    className={`absolute -left-[9px] top-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                      idx === 0
                        ? accepted
                          ? 'bg-emerald-600'
                          : 'bg-rose-700'
                        : 'bg-emerald-500'
                    }`}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-bold text-[#1B1418]">{log.title}</p>
                    <span className="font-mono text-[10px] text-[#8B7B83] shrink-0">
                      {log.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C4F56] mt-0.5 leading-relaxed">{log.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recipient & Gift Box Details */}
          <div className="lg:col-span-5 space-y-3">
            <div className="p-3.5 rounded-2xl bg-[#FAF7F4] border border-[#E8DFD7] space-y-2 text-xs">
              <p className="font-bold text-[#1B1418] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-700" />
                <span>Recipient Address</span>
              </p>
              <p className="font-semibold text-[#1B1418]">{order.recipient.recipientName}</p>
              <p className="text-[#5C4F56] leading-relaxed">
                {order.recipient.addressLine}, {order.recipient.city} – {order.recipient.pincode}
              </p>
              <div className="pt-1.5 border-t border-[#E8DFD7] flex items-center justify-between text-[11px] text-[#5C4F56]">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3 h-3 text-rose-700" />
                  Valet: {courierPhone}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <ShieldCheck className="w-3 h-3" />
                  Price-Free Slip
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#E8DFD7] space-y-2">
              <p className="text-[11px] font-bold text-[#6E5F67] flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-rose-700" />
                <span>Items Inside Box ({order.items.length})</span>
              </p>
              <ul className="space-y-2">
                {order.items.map((item) => (
                  <li key={item.cartItemId} className="flex items-center gap-2.5 text-xs">
                    <img
                      src={item.imageSrc}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover border border-[#E8DFD7] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#1B1418] truncate">
                        {item.quantity}× {item.name}
                      </p>
                      <p className="text-[10px] text-[#6E5F67] truncate">
                        {item.selectedColor}
                        {item.selectedSize ? ` · ${item.selectedSize}` : ''} · {item.giftWrap.name}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="pt-1.5 border-t border-[#F3EDE7] text-[10px] font-mono text-[#8B7B83]">
                Razorpay Receipt: {order.razorpayPaymentId}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export const OrdersTab: React.FC<OrdersTabProps> = ({
  orders,
  onBrowseHome,
  onUpdateOrderStage,
}) => {
  const [demoStage, setDemoStage] = useState<TrackingStage>(3);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 md:pb-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1418]">
            Live Gift Delivery &amp; Acceptance Tracker
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5F67] mt-0.5">
            Track exact courier hub location, arrival ETA, handover OTP, and when your recipient accepts &amp; unseals the gift
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseHome}
          className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer active:scale-95 transition-all"
        >
          Send Another Gift
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="space-y-6">
          <div className="p-5 sm:p-6 bg-white rounded-3xl border border-[#E8DFD7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <PackageCheck className="w-5 h-5 text-rose-700" />
              </div>
              <div>
                <p className="font-display text-base sm:text-lg font-bold text-[#1B1418]">
                  No sent gift orders yet — preview live tracking below
                </p>
                <p className="text-xs text-[#6E5F67] mt-0.5">
                  Once you pay via Razorpay, your real gift order appears here. Tap stages below to test live delivery &amp; recipient acceptance.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onBrowseHome}
              className="px-4 py-2.5 rounded-xl bg-[#1B1418] hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
            >
              Browse Curated Gifts
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#5C4F56] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-700" />
              <span>Interactive Sample Live Gift Order (Tap stages or “Next Live Update”)</span>
            </p>
            <OrderTrackerCard
              order={{
                ...SAMPLE_LIVE_ORDER,
                trackingStage: demoStage,
                recipientAccepted: demoStage >= 4,
                acceptedBy: demoStage >= 4 ? SAMPLE_LIVE_ORDER.recipient.recipientName : undefined,
                acceptedAt: demoStage >= 4 ? '6:04 PM Today' : undefined,
                cardUnsealed: demoStage >= 4,
              }}
              isSample
              onChangeStage={(next) => setDemoStage(next)}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <OrderTrackerCard
              key={order.orderId}
              order={order}
              onChangeStage={(next) => {
                if (onUpdateOrderStage) {
                  onUpdateOrderStage(order.orderId, next);
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
