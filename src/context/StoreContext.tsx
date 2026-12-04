import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Address,
  AppView,
  CartItem,
  CustomerAccount,
  CustomOrderRequest,
  CustomOrderStatus,
  Offer,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types/store';
import {
  INITIAL_CUSTOM_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
} from '../data/sampleData';

const STORAGE_KEY = 'uv_collection_preview_state_v2';

interface PersistedState {
  products: Product[];
  customers: CustomerAccount[];
  orders: Order[];
  customOrders: CustomOrderRequest[];
  offers: Offer[];
  settings: StoreSettings;
  cart: CartItem[];
  activeCustomerId: string | null;
}

interface StoreContextValue {
  // Navigation
  currentView: AppView;
  selectedProductId: string | null;
  catalogueCategory: ProductCategory | 'All';
  catalogueSearch: string;
  isCartDrawerOpen: boolean;
  toastMessage: string | null;
  navigate: (view: AppView, opts?: { productId?: string; category?: ProductCategory | 'All' }) => void;
  setCatalogueCategory: (category: ProductCategory | 'All') => void;
  setCatalogueSearch: (query: string) => void;
  setCartDrawerOpen: (open: boolean) => void;
  showToast: (msg: string) => void;

  // Data
  products: Product[];
  customers: CustomerAccount[];
  orders: Order[];
  customOrders: CustomOrderRequest[];
  offers: Offer[];
  settings: StoreSettings;
  cart: CartItem[];
  currentCustomer: CustomerAccount | null;
  isAdminAuthenticated: boolean;

  // Cart Actions
  addToCart: (productId: string, size: string, colour: string, qty?: number) => void;
  updateCartQuantity: (productId: string, size: string, colour: string, qty: number) => void;
  removeFromCart: (productId: string, size: string, colour: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  // Checkout & Orders
  placeCodOrder: (params: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: Omit<Address, 'id' | 'isDefault'>;
    offerCode?: string;
  }) => { success: boolean; order?: Order; error?: string };

  // Customer Auth & Profile (Frontend Preview — prepared for Supabase Auth)
  loginCustomer: (email: string, password: string) => { success: boolean; error?: string };
  registerCustomer: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => { success: boolean; error?: string };
  logoutCustomer: () => void;
  updateCustomerProfile: (data: { fullName: string; phone: string }) => void;
  saveCustomerAddress: (address: Omit<Address, 'id'>, existingId?: string) => void;
  deleteCustomerAddress: (addressId: string) => void;
  setDefaultAddress: (addressId: string) => void;

  // Custom Bespoke Orders
  submitCustomRequest: (
    request: Omit<
      CustomOrderRequest,
      'id' | 'requestNumber' | 'status' | 'createdAt' | 'customerId'
    >
  ) => CustomOrderRequest;
  respondToQuotation: (requestId: string, decision: 'approve' | 'decline') => void;

  // Admin Protected Actions
  loginAdmin: (email: string, password: string) => { success: boolean; error?: string };
  logoutAdmin: () => void;
  saveProduct: (product: Omit<Product, 'id' | 'createdAt'>, existingId?: string) => void;
  deleteProduct: (productId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  sendCustomQuotation: (
    requestId: string,
    quote: { quotedPriceInr: number; estimatedDays: number; atelierNotes: string }
  ) => void;
  updateCustomOrderStatus: (requestId: string, status: CustomOrderStatus) => void;
  saveOffer: (offer: Omit<Offer, 'id'>, existingId?: string) => void;
  toggleOfferStatus: (offerId: string) => void;
  deleteOffer: (offerId: string) => void;
  updateStoreSettings: (patch: Partial<StoreSettings>) => void;
  resetPreviewData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.products && Array.isArray(parsed.products) && parsed.products.length > 0) {
        const mergedSettings = {
          ...INITIAL_STORE_SETTINGS,
          ...(parsed.settings ?? {}),
          whatsappNumber:
            parsed.settings?.whatsappNumber?.trim() || INITIAL_STORE_SETTINGS.whatsappNumber,
        };
        return {
          products: parsed.products,
          customers: parsed.customers ?? INITIAL_CUSTOMERS,
          orders: parsed.orders ?? INITIAL_ORDERS,
          customOrders: parsed.customOrders ?? INITIAL_CUSTOM_ORDERS,
          offers: parsed.offers ?? INITIAL_OFFERS,
          settings: mergedSettings,
          cart: parsed.cart ?? [],
          activeCustomerId: parsed.activeCustomerId ?? 'cust-01',
        };
      }
    }
  } catch {
    // Fallback to clean sample seed
  }
  return {
    products: INITIAL_PRODUCTS,
    customers: INITIAL_CUSTOMERS,
    orders: INITIAL_ORDERS,
    customOrders: INITIAL_CUSTOM_ORDERS,
    offers: INITIAL_OFFERS,
    settings: INITIAL_STORE_SETTINGS,
    cart: [],
    activeCustomerId: 'cust-01',
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [catalogueCategory, setCatalogueCategory] = useState<ProductCategory | 'All'>('All');
  const [catalogueSearch, setCatalogueSearch] = useState('');
  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota safe-guard
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const navigate = (
    view: AppView,
    opts?: { productId?: string; category?: ProductCategory | 'All' }
  ) => {
    if (opts?.productId) setSelectedProductId(opts.productId);
    if (opts?.category) setCatalogueCategory(opts.category);
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentCustomer =
    state.customers.find((c) => c.id === state.activeCustomerId) ?? null;

  const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = state.cart.reduce((sum, item) => {
    const product = state.products.find((p) => p.id === item.productId);
    return sum + (product ? product.priceInr * item.quantity : 0);
  }, 0);

  const addToCart = (productId: string, size: string, colour: string, qty = 1) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    const available = product.stockBySize[size] ?? 0;
    if (available <= 0) {
      showToast(`Size ${size} is currently out of stock.`);
      return;
    }

    setState((prev) => {
      const existingIndex = prev.cart.findIndex(
        (i) =>
          i.productId === productId &&
          i.selectedSize === size &&
          i.selectedColour === colour
      );
      const updated = [...prev.cart];
      if (existingIndex >= 0) {
        const nextQty = Math.min(available, updated[existingIndex].quantity + qty);
        updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty };
      } else {
        updated.push({
          productId,
          selectedSize: size,
          selectedColour: colour,
          quantity: Math.min(available, qty),
        });
      }
      return { ...prev, cart: updated };
    });
    setCartDrawerOpen(true);
    showToast(`Added ${product.name} (${size}) to your bag`);
  };

  const updateCartQuantity = (
    productId: string,
    size: string,
    colour: string,
    qty: number
  ) => {
    if (qty <= 0) {
      removeFromCart(productId, size, colour);
      return;
    }
    const product = state.products.find((p) => p.id === productId);
    const maxStock = product?.stockBySize[size] ?? 10;
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((item) =>
        item.productId === productId &&
        item.selectedSize === size &&
        item.selectedColour === colour
          ? { ...item, quantity: Math.min(maxStock, qty) }
          : item
      ),
    }));
  };

  const removeFromCart = (productId: string, size: string, colour: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.selectedSize === size &&
            item.selectedColour === colour
          )
      ),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const placeCodOrder: StoreContextValue['placeCodOrder'] = ({
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    offerCode,
  }) => {
    if (state.cart.length === 0) {
      return { success: false, error: 'Your shopping bag is empty.' };
    }

    const orderItems = state.cart
      .map((item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod) return null;
        const matchedColour = prod.colours.find((c) => c.name === item.selectedColour);
        return {
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          image: matchedColour?.image || prod.images[0] || '',
          selectedSize: item.selectedSize,
          selectedColour: item.selectedColour,
          quantity: item.quantity,
          unitPriceInr: prod.priceInr,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotalInr = orderItems.reduce(
      (sum, item) => sum + item.unitPriceInr * item.quantity,
      0
    );

    let discountInr = 0;
    let appliedOfferCode: string | undefined;
    if (offerCode) {
      const matched = state.offers.find(
        (o) => o.isActive && o.code.toUpperCase() === offerCode.trim().toUpperCase()
      );
      if (matched && subtotalInr >= matched.minOrderInr) {
        discountInr =
          matched.discountType === 'percentage'
            ? Math.round((subtotalInr * matched.discountValue) / 100)
            : matched.discountValue;
        appliedOfferCode = matched.code;
      }
    }

    const afterDiscount = Math.max(0, subtotalInr - discountInr);
    const shippingInr =
      afterDiscount >= state.settings.freeShippingThresholdInr
        ? 0
        : state.settings.standardShippingFeeInr;
    const totalInr = afterDiscount + shippingInr;

    const orderNumber = `UV-2026-${1043 + state.orders.length}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: currentCustomer?.id,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      paymentMethod: 'COD',
      items: orderItems,
      subtotalInr,
      discountInr,
      shippingInr,
      totalInr,
      offerCode: appliedOfferCode,
      status: 'Placed',
      createdAt: new Date().toISOString(),
    };

    // Decrement product size stock cleanly
    const updatedProducts = state.products.map((prod) => {
      const matchingItems = orderItems.filter((oi) => oi.productId === prod.id);
      if (matchingItems.length === 0) return prod;
      const nextStock = { ...prod.stockBySize };
      matchingItems.forEach((mi) => {
        nextStock[mi.selectedSize] = Math.max(
          0,
          (nextStock[mi.selectedSize] ?? 0) - mi.quantity
        );
      });
      return { ...prod, stockBySize: nextStock };
    });

    setState((prev) => ({
      ...prev,
      products: updatedProducts,
      orders: [newOrder, ...prev.orders],
      cart: [],
    }));

    return { success: true, order: newOrder };
  };

  const loginCustomer = (email: string, password: string) => {
    const found = state.customers.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found || found.passwordHashPreview !== password) {
      return {
        success: false,
        error: 'Invalid email or password. Use the demo credentials or register a new account.',
      };
    }
    setState((prev) => ({ ...prev, activeCustomerId: found.id }));
    showToast(`Welcome back, ${found.fullName}`);
    return { success: true };
  };

  const registerCustomer: StoreContextValue['registerCustomer'] = ({
    fullName,
    email,
    phone,
    password,
  }) => {
    const exists = state.customers.some(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      return { success: false, error: 'An account with this email already exists.' };
    }
    const newCustomer: CustomerAccount = {
      id: `cust-${Date.now()}`,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      passwordHashPreview: password,
      addresses: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      customers: [newCustomer, ...prev.customers],
      activeCustomerId: newCustomer.id,
    }));
    showToast(`Account created for ${newCustomer.fullName}`);
    return { success: true };
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, activeCustomerId: null }));
    showToast('Signed out of customer account');
  };

  const updateCustomerProfile = (data: { fullName: string; phone: string }) => {
    if (!currentCustomer) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id
          ? { ...c, fullName: data.fullName.trim(), phone: data.phone.trim() }
          : c
      ),
    }));
    showToast('Profile details updated');
  };

  const saveCustomerAddress = (address: Omit<Address, 'id'>, existingId?: string) => {
    if (!currentCustomer) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => {
        if (c.id !== currentCustomer.id) return c;
        let nextAddresses = [...c.addresses];
        if (address.isDefault) {
          nextAddresses = nextAddresses.map((a) => ({ ...a, isDefault: false }));
        }
        if (existingId) {
          nextAddresses = nextAddresses.map((a) =>
            a.id === existingId ? { ...address, id: existingId } : a
          );
        } else {
          nextAddresses.push({
            ...address,
            id: `addr-${Date.now()}`,
            isDefault: nextAddresses.length === 0 ? true : address.isDefault,
          });
        }
        return { ...c, addresses: nextAddresses };
      }),
    }));
    showToast(existingId ? 'Address updated' : 'Delivery address saved');
  };

  const deleteCustomerAddress = (addressId: string) => {
    if (!currentCustomer) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => {
        if (c.id !== currentCustomer.id) return c;
        const filtered = c.addresses.filter((a) => a.id !== addressId);
        if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
          filtered[0] = { ...filtered[0], isDefault: true };
        }
        return { ...c, addresses: filtered };
      }),
    }));
    showToast('Address removed');
  };

  const setDefaultAddress = (addressId: string) => {
    if (!currentCustomer) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id
          ? {
              ...c,
              addresses: c.addresses.map((a) => ({
                ...a,
                isDefault: a.id === addressId,
              })),
            }
          : c
      ),
    }));
    showToast('Default delivery address updated');
  };

  const submitCustomRequest: StoreContextValue['submitCustomRequest'] = (request) => {
    const requestNumber = `UV-BSP-${206 + state.customOrders.length}`;
    const created: CustomOrderRequest = {
      ...request,
      id: `cust-req-${Date.now()}`,
      requestNumber,
      customerId: currentCustomer?.id,
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      customOrders: [created, ...prev.customOrders],
    }));
    showToast(`Bespoke request ${requestNumber} submitted for quotation`);
    return created;
  };

  const respondToQuotation = (requestId: string, decision: 'approve' | 'decline') => {
    setState((prev) => ({
      ...prev,
      customOrders: prev.customOrders.map((req) => {
        if (req.id !== requestId) return req;
        return decision === 'approve'
          ? {
              ...req,
              status: 'Customer Approved',
              approvedAt: new Date().toISOString(),
            }
          : { ...req, status: 'Declined' };
      }),
    }));
    showToast(
      decision === 'approve'
        ? 'Quotation approved — bespoke order confirmed (Cash on Delivery)'
        : 'Quotation declined'
    );
  };

  // Protected Admin Authentication (Frontend Preview gate; Supabase JWT/RLS in production)
  const loginAdmin = (email: string, password: string) => {
    const validEmail = email.trim().toLowerCase() === 'admin@uvcollection.in';
    const validPass = password === 'UVAdmin2026!';
    if (!validEmail || !validPass) {
      return {
        success: false,
        error: 'Unauthorised credentials. Access restricted to UV COLLECTION administrators.',
      };
    }
    setIsAdminAuthenticated(true);
    showToast('Signed in to UV COLLECTION Admin');
    return { success: true };
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    showToast('Signed out of Admin dashboard');
  };

  const saveProduct: StoreContextValue['saveProduct'] = (product, existingId) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          products: prev.products.map((p) =>
            p.id === existingId ? { ...p, ...product } : p
          ),
        };
      }
      const created: Product = {
        ...product,
        id: `prod-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      return { ...prev, products: [created, ...prev.products] };
    });
    showToast(existingId ? 'Product updated in storefront' : 'New product published');
  };

  const deleteProduct = (productId: string) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
    showToast('Product removed from catalogue');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
    showToast(`Order status updated to ${status}`);
  };

  const sendCustomQuotation: StoreContextValue['sendCustomQuotation'] = (
    requestId,
    quote
  ) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => ({
      ...prev,
      customOrders: prev.customOrders.map((req) =>
        req.id === requestId
          ? {
              ...req,
              quotedPriceInr: quote.quotedPriceInr,
              estimatedDays: quote.estimatedDays,
              atelierNotes: quote.atelierNotes,
              status: 'Quoted',
              quotedAt: new Date().toISOString(),
            }
          : req
      ),
    }));
    showToast('Quotation sent to customer for confirmation');
  };

  const updateCustomOrderStatus = (requestId: string, status: CustomOrderStatus) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => ({
      ...prev,
      customOrders: prev.customOrders.map((req) =>
        req.id === requestId ? { ...req, status } : req
      ),
    }));
    showToast(`Custom order status updated to ${status}`);
  };

  const saveOffer: StoreContextValue['saveOffer'] = (offer, existingId) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          offers: prev.offers.map((o) =>
            o.id === existingId ? { ...o, ...offer, code: offer.code.toUpperCase() } : o
          ),
        };
      }
      const created: Offer = {
        ...offer,
        code: offer.code.trim().toUpperCase(),
        id: `off-${Date.now()}`,
      };
      return { ...prev, offers: [created, ...prev.offers] };
    });
    showToast(existingId ? 'Offer updated' : 'New offer code created');
  };

  const toggleOfferStatus = (offerId: string) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => ({
      ...prev,
      offers: prev.offers.map((o) =>
        o.id === offerId ? { ...o, isActive: !o.isActive } : o
      ),
    }));
  };

  const deleteOffer = (offerId: string) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => ({
      ...prev,
      offers: prev.offers.filter((o) => o.id !== offerId),
    }));
    showToast('Offer deleted');
  };

  const updateStoreSettings = (patch: Partial<StoreSettings>) => {
    if (!isAdminAuthenticated) return;
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    showToast('Store settings saved');
  };

  const resetPreviewData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      products: INITIAL_PRODUCTS,
      customers: INITIAL_CUSTOMERS,
      orders: INITIAL_ORDERS,
      customOrders: INITIAL_CUSTOM_ORDERS,
      offers: INITIAL_OFFERS,
      settings: INITIAL_STORE_SETTINGS,
      cart: [],
      activeCustomerId: 'cust-01',
    });
    showToast('Sample preview data restored');
  };

  return (
    <StoreContext.Provider
      value={{
        currentView,
        selectedProductId,
        catalogueCategory,
        catalogueSearch,
        isCartDrawerOpen,
        toastMessage,
        navigate,
        setCatalogueCategory,
        setCatalogueSearch,
        setCartDrawerOpen,
        showToast,
        products: state.products,
        customers: state.customers,
        orders: state.orders,
        customOrders: state.customOrders,
        offers: state.offers,
        settings: state.settings,
        cart: state.cart,
        currentCustomer,
        isAdminAuthenticated,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        placeCodOrder,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        updateCustomerProfile,
        saveCustomerAddress,
        deleteCustomerAddress,
        setDefaultAddress,
        submitCustomRequest,
        respondToQuotation,
        loginAdmin,
        logoutAdmin,
        saveProduct,
        deleteProduct,
        updateOrderStatus,
        sendCustomQuotation,
        updateCustomOrderStatus,
        saveOffer,
        toggleOfferStatus,
        deleteOffer,
        updateStoreSettings,
        resetPreviewData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
