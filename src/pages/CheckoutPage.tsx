import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildCodOrderWhatsAppMessage,
  formatINR,
  formatWhatsAppHref,
  INDIAN_STATES_AND_UTS,
  validateIndianPhone,
  validateIndianPincode,
} from '../utils/india';
import { Order } from '../types/store';
import { SafeImage } from '../components/SafeImage';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    products,
    cartSubtotal,
    offers,
    settings,
    currentCustomer,
    placeCodOrder,
    navigate,
  } = useStore();

  const defaultAddr =
    currentCustomer?.addresses.find((a) => a.isDefault) ?? currentCustomer?.addresses[0];

  const [customerName, setCustomerName] = useState(
    defaultAddr?.recipientName ?? currentCustomer?.fullName ?? ''
  );
  const [customerEmail, setCustomerEmail] = useState(currentCustomer?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState(
    defaultAddr?.phone ?? currentCustomer?.phone ?? ''
  );
  const [line1, setLine1] = useState(defaultAddr?.line1 ?? '');
  const [line2, setLine2] = useState(defaultAddr?.line2 ?? '');
  const [city, setCity] = useState(defaultAddr?.city ?? '');
  const [stateName, setStateName] = useState(defaultAddr?.state ?? 'Maharashtra');
  const [pincode, setPincode] = useState(defaultAddr?.pincode ?? '');
  const [addressLabel, setAddressLabel] = useState(defaultAddr?.label ?? 'Home');

  const [offerInput, setOfferInput] = useState('');
  const [appliedOfferCode, setAppliedOfferCode] = useState<string>('');
  const [offerFeedback, setOfferFeedback] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const pincodeCheck = useMemo(() => {
    if (!pincode.trim()) return null;
    return validateIndianPincode(pincode);
  }, [pincode]);

  const activeOffer = useMemo(() => {
    if (!appliedOfferCode) return null;
    return (
      offers.find(
        (o) => o.isActive && o.code.toUpperCase() === appliedOfferCode.toUpperCase()
      ) ?? null
    );
  }, [appliedOfferCode, offers]);

  const discountInr = useMemo(() => {
    if (!activeOffer || cartSubtotal < activeOffer.minOrderInr) return 0;
    return activeOffer.discountType === 'percentage'
      ? Math.round((cartSubtotal * activeOffer.discountValue) / 100)
      : activeOffer.discountValue;
  }, [activeOffer, cartSubtotal]);

  const afterDiscount = Math.max(0, cartSubtotal - discountInr);
  const shippingInr =
    cart.length === 0 || afterDiscount >= settings.freeShippingThresholdInr
      ? 0
      : settings.standardShippingFeeInr;
  const grandTotalInr = afterDiscount + shippingInr;

  const applySavedAddress = (addrId: string) => {
    const addr = currentCustomer?.addresses.find((a) => a.id === addrId);
    if (!addr) return;
    setAddressLabel(addr.label);
    setCustomerName(addr.recipientName);
    setCustomerPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 ?? '');
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
  };

  const handleApplyOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const code = offerInput.trim().toUpperCase();
    if (!code) return;
    const match = offers.find((o) => o.isActive && o.code.toUpperCase() === code);
    if (!match) {
      setOfferFeedback('Offer code is invalid or no longer active.');
      return;
    }
    if (cartSubtotal < match.minOrderInr) {
      setOfferFeedback(
        `Code ${match.code} requires a minimum order of ${formatINR(match.minOrderInr)}.`
      );
      return;
    }
    setAppliedOfferCode(match.code);
    setOfferFeedback(`Applied ${match.code} — ${match.title}`);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim() || !customerEmail.trim() || !line1.trim() || !city.trim()) {
      setFormError('Please complete all required delivery address and contact fields.');
      return;
    }
    if (!validateIndianPhone(customerPhone)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    const pinResult = validateIndianPincode(pincode);
    if (!pinResult.isValid) {
      setFormError(pinResult.message);
      return;
    }

    const result = placeCodOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      shippingAddress: {
        label: addressLabel,
        recipientName: customerName.trim(),
        phone: customerPhone.trim(),
        line1: line1.trim(),
        line2: line2.trim() || undefined,
        city: city.trim(),
        state: stateName,
        pincode: pinResult.pincode,
      },
      offerCode: appliedOfferCode || undefined,
    });

    if (!result.success || !result.order) {
      setFormError(result.error ?? 'Could not place order.');
      return;
    }
    setConfirmedOrder(result.order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Post-Order Confirmation View with 1-Tap WhatsApp Dispatch
  if (confirmedOrder) {
    const waOrderMessage = buildCodOrderWhatsAppMessage(confirmedOrder);
    const waOrderHref = formatWhatsAppHref(settings.whatsappNumber, waOrderMessage);

    const handleCopyOrder = async () => {
      try {
        await navigator.clipboard.writeText(waOrderMessage);
        setCopiedSummary(true);
        window.setTimeout(() => setCopiedSummary(false), 2500);
      } catch {
        // Clipboard unavailable fallback ignored safely
      }
    };

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white border border-[#DDD6C9] p-6 sm:p-10">
          <div className="flex items-center gap-3 text-[#171717]">
            <CheckCircle2 className="w-7 h-7 shrink-0" strokeWidth={1.6} />
            <div>
              <p className="text-xs text-[#77766F]">Cash on Delivery Order Ready</p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-medium">
                Thank you, {confirmedOrder.customerName}
              </h1>
            </div>
          </div>

          {/* Primary WhatsApp Order Dispatch Box */}
          <div className="mt-6 bg-[#171717] text-[#FAF9F6] p-5 sm:p-6 space-y-4">
            <div>
              <p className="text-xs text-[#E9E2D6]">Final Step · Direct WhatsApp Confirmation</p>
              <p className="mt-1 text-sm text-[#FAF9F6] leading-relaxed">
                Send this pre-filled COD order straight to UV COLLECTION on WhatsApp so our team
                can confirm dispatch to PIN{' '}
                <span className="font-mono font-semibold">
                  {confirmedOrder.shippingAddress.pincode}
                </span>
                .
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {waOrderHref && (
                <a
                  href={waOrderHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#FAF9F6] text-[#171717] px-5 py-3 min-h-[46px] text-xs font-semibold hover:bg-[#E9E2D6] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Send COD Order on WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyOrder}
                className="inline-flex items-center gap-2 border border-[#E9E2D6]/40 text-[#FAF9F6] px-4 py-3 min-h-[46px] text-xs font-medium hover:bg-white/10 transition-colors"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Order Summary Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copy Order Summary
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 py-4 border-y border-[#DDD6C9] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <p className="text-[#77766F]">Order Reference</p>
              <p className="mt-1 font-mono font-semibold text-[#171717]">
                {confirmedOrder.orderNumber}
              </p>
            </div>
            <div>
              <p className="text-[#77766F]">Payment Mode</p>
              <p className="mt-1 font-semibold text-[#171717]">Cash on Delivery (COD)</p>
            </div>
            <div>
              <p className="text-[#77766F]">Delivery PIN</p>
              <p className="mt-1 font-mono font-semibold text-[#171717]">
                {confirmedOrder.shippingAddress.pincode}
              </p>
            </div>
            <div>
              <p className="text-[#77766F]">Payable on Delivery</p>
              <p className="mt-1 font-semibold text-[#171717] tabular-nums">
                {formatINR(confirmedOrder.totalInr)}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <h2 className="font-sans text-xs font-semibold text-[#77766F]">Items Ordered</h2>
            {confirmedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.selectedSize}-${item.selectedColour}`}
                className="flex items-center justify-between gap-4 text-sm py-2 border-b border-[#DDD6C9]/60 last:border-none"
              >
                <div>
                  <p className="font-medium text-[#171717]">{item.productName}</p>
                  <p className="text-xs text-[#77766F]">
                    Size {item.selectedSize} · {item.selectedColour} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-semibold tabular-nums">
                  {formatINR(item.unitPriceInr * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-[#FAF9F6] p-4 border border-[#DDD6C9] text-xs space-y-1.5 tabular-nums">
            <div className="flex justify-between text-[#77766F]">
              <span>Subtotal</span>
              <span className="text-[#171717]">{formatINR(confirmedOrder.subtotalInr)}</span>
            </div>
            {confirmedOrder.discountInr > 0 && (
              <div className="flex justify-between text-[#77766F]">
                <span>Offer Discount ({confirmedOrder.offerCode})</span>
                <span className="text-[#171717]">−{formatINR(confirmedOrder.discountInr)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#77766F]">
              <span>Pan-India Shipping</span>
              <span className="text-[#171717]">
                {confirmedOrder.shippingInr === 0
                  ? 'Complimentary'
                  : formatINR(confirmedOrder.shippingInr)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-[#171717] pt-2 border-t border-[#DDD6C9]">
              <span>Total Payable in Cash on Delivery</span>
              <span>{formatINR(confirmedOrder.totalInr)}</span>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#77766F]">
            Shipping to: {confirmedOrder.shippingAddress.line1},{' '}
            {confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state} –{' '}
            {confirmedOrder.shippingAddress.pincode}.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(currentCustomer ? 'account' : 'catalogue')}
              className="px-6 py-3 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
            >
              {currentCustomer ? 'View Order History' : 'Continue Shopping'}
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-6 py-3 border border-[#DDD6C9] text-xs font-semibold text-[#171717] hover:border-[#171717]"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="font-editorial text-3xl text-[#171717]">Your shopping bag is empty</p>
        <p className="mt-2 text-sm text-[#77766F]">
          Add garments to your bag before proceeding to Pan-India COD checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('catalogue')}
          className="mt-6 px-6 py-3 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
        >
          Browse Catalogue
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => navigate('catalogue')}
        className="inline-flex items-center gap-1.5 text-xs text-[#77766F] hover:text-[#171717] mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        Continue Shopping
      </button>

      <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#171717]">
        Pan-India Checkout
      </h1>
      <p className="mt-2 text-sm text-[#77766F]">
        Verify your 6-digit Indian PIN code and confirm your Cash on Delivery order.
      </p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Shipping Address & COD Form */}
        <form onSubmit={handleSubmitOrder} className="lg:col-span-7 space-y-8">
          {/* Saved Addresses Selector */}
          {currentCustomer && currentCustomer.addresses.length > 0 && (
            <div className="bg-[#E9E2D6]/35 border border-[#DDD6C9] p-5">
              <p className="text-xs font-semibold text-[#171717]">
                Use a Saved Address ({currentCustomer.fullName})
              </p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentCustomer.addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr.id)}
                    className={`text-left p-3.5 border text-xs transition-colors ${
                      line1 === addr.line1 && pincode === addr.pincode
                        ? 'border-[#171717] bg-white'
                        : 'border-[#DDD6C9] bg-[#FAF9F6] hover:border-[#171717]'
                    }`}
                  >
                    <p className="font-semibold text-[#171717]">
                      {addr.label} · <span className="font-mono">{addr.pincode}</span>
                    </p>
                    <p className="mt-1 text-[#77766F] line-clamp-2">
                      {addr.line1}, {addr.city}, {addr.state}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contact Information */}
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl font-medium border-b border-[#DDD6C9] pb-2">
              01. Recipient &amp; Contact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-xs">
                <span className="font-medium text-[#171717]">Full Name *</span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
                />
              </label>

              <label className="block text-xs">
                <span className="font-medium text-[#171717]">Indian Mobile Number *</span>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit mobile e.g. 9820411234"
                  className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
                />
              </label>
            </div>

            <label className="block text-xs">
              <span className="font-medium text-[#171717]">Email Address *</span>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="name@example.in"
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
              />
            </label>
          </div>

          {/* Pan-India Delivery Address */}
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl font-medium border-b border-[#DDD6C9] pb-2">
              02. Pan-India Delivery Address
            </h2>

            <label className="block text-xs">
              <span className="font-medium text-[#171717]">House / Flat, Street &amp; Locality *</span>
              <input
                type="text"
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Flat 1402, Residency Road..."
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
              />
            </label>

            <label className="block text-xs">
              <span className="font-medium text-[#171717]">Landmark (Optional)</span>
              <input
                type="text"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block text-xs">
                <span className="font-medium text-[#171717]">City / Town *</span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
                />
              </label>

              <label className="block text-xs">
                <span className="font-medium text-[#171717]">State / UT *</span>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="mt-1.5 w-full px-3 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
                >
                  {INDIAN_STATES_AND_UTS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs">
                <span className="font-medium text-[#171717]">6-Digit PIN Code *</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="400001"
                  className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] font-mono text-sm focus:outline-none focus:border-[#171717]"
                />
              </label>
            </div>

            {pincodeCheck && (
              <div
                className={`p-3.5 text-xs flex items-start gap-2.5 ${
                  pincodeCheck.isValid
                    ? 'bg-[#E9E2D6]/55 text-[#171717]'
                    : 'bg-red-50 text-red-900 border border-red-200'
                }`}
              >
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium">{pincodeCheck.message}</p>
                  {pincodeCheck.region && (
                    <p className="mt-0.5 text-[#77766F]">{pincodeCheck.region}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Payment Method: Strictly Cash on Delivery Only */}
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl font-medium border-b border-[#DDD6C9] pb-2">
              03. Payment Method
            </h2>

            <div className="bg-white border border-[#171717] p-5 flex items-start gap-3.5">
              <Banknote className="w-5 h-5 text-[#171717] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs leading-relaxed">
                <p className="text-sm font-semibold text-[#171717]">
                  Cash on Delivery (COD) — ₹0 Convenience Fee
                </p>
                <p className="mt-1 text-[#77766F]">
                  Pay directly in Indian Rupees ({formatINR(grandTotalInr)}) at your doorstep when
                  your order arrives. Online payment gateways (UPI / Cards) are intentionally not
                  enabled at launch.
                </p>
              </div>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="p-4 bg-red-50 border border-red-200 text-xs font-medium text-red-900"
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 px-6 min-h-[50px] bg-[#171717] text-[#FAF9F6] text-sm font-semibold hover:bg-[#2a2a2a] transition-colors"
          >
            Place COD Order &amp; Send on WhatsApp · {formatINR(grandTotalInr)}
          </button>
        </form>

        {/* Right: Order Summary & Promo Code */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#DDD6C9] p-6 space-y-6">
          <h2 className="font-editorial text-2xl font-medium">Order Summary</h2>

          <div className="divide-y divide-[#DDD6C9] max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              if (!prod) return null;
              const matchedColour = prod.colours.find((c) => c.name === item.selectedColour);
              return (
                <div
                  key={`${item.productId}-${item.selectedSize}-${item.selectedColour}`}
                  className="py-3 first:pt-0 flex items-center gap-3.5"
                >
                  <div className="w-14 aspect-[3/4] bg-[#E9E2D6]/50 shrink-0 overflow-hidden">
                    <SafeImage
                      src={matchedColour?.image || prod.images[0]}
                      alt={`${prod.name} in ${item.selectedColour}`}
                      style={
                        matchedColour?.previewFilter
                          ? { filter: matchedColour.previewFilter }
                          : undefined
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 text-xs">
                    <p className="font-semibold text-[#171717] truncate">{prod.name}</p>
                    <p className="text-[#77766F] mt-0.5">
                      Size {item.selectedSize} · {item.selectedColour} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#171717] tabular-nums shrink-0">
                    {formatINR(prod.priceInr * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Offer Code Form */}
          <form onSubmit={handleApplyOffer} className="pt-4 border-t border-[#DDD6C9]">
            <label className="text-xs font-semibold text-[#171717] flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#77766F]" aria-hidden="true" />
              Promotional Offer Code
            </label>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={offerInput}
                onChange={(e) => setOfferInput(e.target.value)}
                placeholder="Try UVFIRST10 or FESTIVE500"
                className="flex-1 px-3 py-2 min-h-[40px] bg-[#FAF9F6] border border-[#DDD6C9] text-xs font-mono uppercase focus:outline-none focus:border-[#171717]"
              />
              <button
                type="submit"
                className="px-4 py-2 min-h-[40px] border border-[#171717] text-xs font-semibold hover:bg-[#171717] hover:text-[#FAF9F6] transition-colors"
              >
                Apply
              </button>
            </div>
            {offerFeedback && (
              <p className="mt-2 text-xs text-[#77766F]">{offerFeedback}</p>
            )}
          </form>

          {/* Transparent Totals */}
          <div className="pt-4 border-t border-[#DDD6C9] space-y-2 text-xs tabular-nums">
            <div className="flex justify-between text-[#77766F]">
              <span>Subtotal</span>
              <span className="text-[#171717] font-medium">{formatINR(cartSubtotal)}</span>
            </div>
            {discountInr > 0 && (
              <div className="flex justify-between text-[#77766F]">
                <span>Offer ({appliedOfferCode})</span>
                <span className="text-[#171717] font-medium">−{formatINR(discountInr)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#77766F]">
              <span>
                Pan-India Shipping{' '}
                {shippingInr === 0 ? `(Free ≥ ${formatINR(settings.freeShippingThresholdInr)})` : ''}
              </span>
              <span className="text-[#171717] font-medium">
                {shippingInr === 0 ? 'Complimentary' : formatINR(shippingInr)}
              </span>
            </div>
            <div className="flex justify-between text-[#77766F]">
              <span>Cash on Delivery Fee</span>
              <span className="text-[#171717] font-medium">₹0</span>
            </div>

            <div className="flex justify-between text-base font-semibold text-[#171717] pt-3 border-t border-[#DDD6C9]">
              <span>Total Payable (COD)</span>
              <span>{formatINR(grandTotalInr)}</span>
            </div>
          </div>

          <div className="flex items-start gap-2 text-[11px] text-[#77766F] pt-2 border-t border-[#DDD6C9]/60">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#171717]" aria-hidden="true" />
            <span>
              Your delivery address and phone number are used strictly for order confirmation and
              courier delivery.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
