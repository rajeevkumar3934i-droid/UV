export type ProductCategory =
  | 'Shirts'
  | 'T-shirts'
  | 'Trousers'
  | 'Jeans'
  | 'Ethnic wear';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Shirts',
  'T-shirts',
  'Trousers',
  'Jeans',
  'Ethnic wear',
];

export interface ProductColour {
  name: string;
  hex: string;
  image?: string;
  previewFilter?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  description: string;
  fabric: string;
  fit: string;
  care: string;
  priceInr: number;
  compareAtPriceInr?: number;
  sizes: string[];
  colours: ProductColour[];
  stockBySize: Record<string, number>;
  images: string[];
  isFeatured: boolean;
  isNewArrival: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  selectedSize: string;
  selectedColour: string;
  quantity: number;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHashPreview: string; // Local preview only; replaced by Supabase Auth in production
  addresses: Address[];
  createdAt: string;
}

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  image: string;
  selectedSize: string;
  selectedColour: string;
  quantity: number;
  unitPriceInr: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  paymentMethod: 'COD';
  items: OrderItem[];
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
  offerCode?: string;
  status: OrderStatus;
  createdAt: string;
}

export type CustomOrderStatus =
  | 'Pending Review'
  | 'Quoted'
  | 'Customer Approved'
  | 'In Tailoring'
  | 'Ready to Dispatch'
  | 'Delivered'
  | 'Declined';

export interface CustomMeasurements {
  chest: string;
  shoulder: string;
  waist: string;
  sleeveLength: string;
  garmentLength: string;
  collarOrInseam: string;
}

export interface CustomOrderRequest {
  id: string;
  requestNumber: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  garmentType: string;
  fabricPreference: string;
  colourPreference: string;
  occasionDate?: string;
  measurements: CustomMeasurements;
  designInstructions: string;
  referenceImages: string[];
  deliveryPincode: string;
  status: CustomOrderStatus;
  quotedPriceInr?: number;
  estimatedDays?: number;
  atelierNotes?: string;
  quotedAt?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderInr: number;
  isActive: boolean;
  expiresAt: string;
}

export interface StoreSettings {
  whatsappNumber: string; // Digits only with country code e.g. "919876543210", empty when unconfigured
  freeShippingThresholdInr: number;
  standardShippingFeeInr: number;
  announcementText: string;
}

export type AppView =
  | 'home'
  | 'catalogue'
  | 'product'
  | 'checkout'
  | 'auth'
  | 'account'
  | 'custom-request'
  | 'custom-orders'
  | 'admin';

export interface PincodeValidationResult {
  isValid: boolean;
  pincode: string;
  region?: string;
  estimatedDays?: string;
  codAvailable?: boolean;
  message: string;
}
