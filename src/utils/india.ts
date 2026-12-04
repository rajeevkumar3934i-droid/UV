import { PincodeValidationResult } from '../types/store';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export const INDIAN_STATES_AND_UTS: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const POSTAL_ZONES: Record<string, { region: string; days: string }> = {
  '1': { region: 'North India (Delhi NCR, Punjab, Haryana, HP, J&K)', days: '3–5 business days' },
  '2': { region: 'North India (Uttar Pradesh, Uttarakhand)', days: '3–5 business days' },
  '3': { region: 'West India (Rajasthan, Gujarat)', days: '3–5 business days' },
  '4': { region: 'West & Central India (Maharashtra, MP, Goa, Chhattisgarh)', days: '2–4 business days' },
  '5': { region: 'South India (Karnataka, Telangana, Andhra Pradesh)', days: '3–5 business days' },
  '6': { region: 'South India (Tamil Nadu, Kerala, Puducherry)', days: '4–6 business days' },
  '7': { region: 'East & Northeast India (West Bengal, Odisha, Assam, NE)', days: '5–7 business days' },
  '8': { region: 'East India (Bihar, Jharkhand)', days: '4–6 business days' },
};

const METRO_PREFIXES = ['110', '400', '560', '500', '600', '700', '411', '380', '122', '201'];

/**
 * Validates standard 6-digit Indian Postal Index Numbers (PIN codes).
 * Pan-India Cash on Delivery (COD) is available across all standard civilian PIN zones (1–8).
 * Note: Army Postal Service (zone 9) does not support standard COD courier drop-off.
 */
export function validateIndianPincode(rawInput: string): PincodeValidationResult {
  const cleaned = rawInput.replace(/\s+/g, '');

  if (!/^\d{6}$/.test(cleaned)) {
    return {
      isValid: false,
      pincode: cleaned,
      message: 'Enter a valid 6-digit Indian PIN code (e.g. 400001 or 110001).',
    };
  }

  if (cleaned.startsWith('0')) {
    return {
      isValid: false,
      pincode: cleaned,
      message: 'Indian PIN codes cannot begin with 0.',
    };
  }

  if (cleaned.startsWith('9')) {
    return {
      isValid: false,
      pincode: cleaned,
      codAvailable: false,
      message: 'Army Postal Service (9xxxxx) PIN codes are currently not serviceable for COD.',
    };
  }

  const zone = POSTAL_ZONES[cleaned[0]];
  const isMetro = METRO_PREFIXES.some((prefix) => cleaned.startsWith(prefix));

  return {
    isValid: true,
    pincode: cleaned,
    region: zone.region,
    estimatedDays: isMetro ? '2–3 business days' : zone.days,
    codAvailable: true,
    message: `Pan-India Cash on Delivery available · Est. delivery ${
      isMetro ? '2–3 business days' : zone.days
    }`,
  };
}

export function validateIndianPhone(rawPhone: string): boolean {
  const digits = rawPhone.replace(/[\s\-+]/g, '');
  const normalized = digits.startsWith('91') && digits.length === 12 ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(normalized);
}

export function formatWhatsAppHref(rawNumber: string, message: string): string | null {
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 10 || /x/i.test(rawNumber)) {
    return null;
  }
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}

export function buildCodOrderWhatsAppMessage(order: {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    productName: string;
    sku: string;
    selectedSize: string;
    selectedColour: string;
    quantity: number;
    unitPriceInr: number;
  }>;
  subtotalInr: number;
  discountInr: number;
  offerCode?: string;
  shippingInr: number;
  totalInr: number;
}): string {
  const itemLines = order.items.map(
    (item, i) =>
      `${i + 1}. ${item.productName} (${item.sku})\n   Size: ${item.selectedSize} | Colour: ${item.selectedColour} | Qty: ${item.quantity} — ${formatINR(item.unitPriceInr * item.quantity)}`
  );

  const addressLines = [
    order.shippingAddress.line1,
    order.shippingAddress.line2,
    `${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`,
  ]
    .filter(Boolean)
    .join(', ');

  return [
    `Hello UV COLLECTION,`,
    `I would like to confirm my Cash on Delivery (COD) Order:`,
    ``,
    `Order Ref: ${order.orderNumber}`,
    `Customer: ${order.customerName}`,
    `Mobile: +91 ${order.customerPhone}`,
    ``,
    `Items:`,
    ...itemLines,
    ``,
    `Subtotal: ${formatINR(order.subtotalInr)}`,
    ...(order.discountInr > 0
      ? [`Offer (${order.offerCode || 'Promo'}): -${formatINR(order.discountInr)}`]
      : []),
    `Pan-India Shipping: ${order.shippingInr === 0 ? 'Complimentary' : formatINR(order.shippingInr)}`,
    `Total Payable (COD): ${formatINR(order.totalInr)}`,
    ``,
    `Delivery Address:`,
    addressLines,
  ].join('\n');
}

export function buildCustomRequestWhatsAppMessage(req: {
  requestNumber: string;
  customerName: string;
  customerPhone: string;
  garmentType: string;
  fabricPreference: string;
  colourPreference: string;
  occasionDate?: string;
  deliveryPincode: string;
  measurements: {
    chest: string;
    shoulder: string;
    waist: string;
    sleeveLength: string;
    garmentLength: string;
    collarOrInseam: string;
  };
  designInstructions: string;
  quotedPriceInr?: number;
  status: string;
}): string {
  const header =
    req.status === 'Customer Approved' && req.quotedPriceInr
      ? `Hello UV COLLECTION, I approve the bespoke quotation of ${formatINR(req.quotedPriceInr)} (COD) for my custom order:`
      : `Hello UV COLLECTION, I would like a bespoke tailoring quotation for:`;

  return [
    header,
    ``,
    `Request Ref: ${req.requestNumber}`,
    `Client: ${req.customerName} (+91 ${req.customerPhone})`,
    `Delivery PIN: ${req.deliveryPincode}`,
    ``,
    `Garment: ${req.garmentType}`,
    `Fabric: ${req.fabricPreference}`,
    `Colour & Trim: ${req.colourPreference}`,
    ...(req.occasionDate ? [`Target Date: ${req.occasionDate}`] : []),
    ``,
    `Measurements (Inches):`,
    `Chest: ${req.measurements.chest}" | Shoulder: ${req.measurements.shoulder}" | Waist: ${req.measurements.waist}"`,
    `Sleeve: ${req.measurements.sleeveLength}" | Length: ${req.measurements.garmentLength}" | Collar/Inseam: ${req.measurements.collarOrInseam}"`,
    ``,
    `Design Instructions:`,
    req.designInstructions,
    ``,
    `(I can attach any reference photos directly in this chat.)`,
  ].join('\n');
}

export function buildProductEnquiryWhatsAppMessage(params: {
  productName: string;
  sku: string;
  size: string;
  colour: string;
  priceInr: number;
}): string {
  return [
    `Hello UV COLLECTION,`,
    `I am interested in ordering / enquiring about:`,
    ``,
    `Garment: ${params.productName} (${params.sku})`,
    `Selected Colour: ${params.colour}`,
    `Selected Size: ${params.size}`,
    `Price: ${formatINR(params.priceInr)} (Pan-India COD)`,
  ].join('\n');
}
