import React, { useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Plus,
  RotateCcw,
  Ruler,
  Settings,
  Shield,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { UVMonogram } from '../../components/UVMonogram';
import { SafeImage } from '../../components/SafeImage';
import { AdminProductModal } from './AdminProductModal';
import { formatINR } from '../../utils/india';
import { CustomOrderStatus, OrderStatus, Product } from '../../types/store';
import { backendStatus } from '../../lib/supabaseConfig';

type AdminTab = 'overview' | 'products' | 'orders' | 'custom' | 'customers' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const CUSTOM_STATUSES: CustomOrderStatus[] = [
  'Pending Review',
  'Quoted',
  'Customer Approved',
  'In Tailoring',
  'Ready to Dispatch',
  'Delivered',
  'Declined',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    navigate,
    products,
    orders,
    customOrders,
    customers,
    offers,
    settings,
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
  } = useStore();

  // Admin Login Form State
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Admin Workspace State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [productModalState, setProductModalState] = useState<{
    open: boolean;
    editing: Product | null;
  }>({ open: false, editing: null });
  const [productSearch, setProductSearch] = useState('');

  // Quotation form state keyed by custom request ID
  const [quoteDrafts, setQuoteDrafts] = useState<
    Record<string, { price: string; days: string; notes: string }>
  >({});

  // New Offer form state
  const [offerCode, setOfferCode] = useState('');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerType, setOfferType] = useState<'percentage' | 'flat'>('percentage');
  const [offerValue, setOfferValue] = useState('10');
  const [offerMinOrder, setOfferMinOrder] = useState('2000');

  // Settings local fields
  const [waNumber, setWaNumber] = useState(settings.whatsappNumber);
  const [freeThreshold, setFreeThreshold] = useState(
    String(settings.freeShippingThresholdInr)
  );
  const [shippingFee, setShippingFee] = useState(String(settings.standardShippingFeeInr));

  const handleAdminSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = loginAdmin(adminEmail, adminPassword);
    if (!res.success) {
      setAuthError(res.error ?? 'Authentication failed.');
    }
  };

  // =========================================================================
  // PROTECTED ADMIN GATE — Never expose customer or order data when logged out
  // =========================================================================
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#171717] text-[#FAF9F6] flex flex-col justify-between p-4 sm:p-8">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2 text-xs text-[#E9E2D6]/80 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Storefront
          </button>
          <span className="text-xs text-[#E9E2D6]/60">Protected Staff Interface</span>
        </div>

        <div className="max-w-md w-full mx-auto my-10 bg-[#FAF9F6] text-[#171717] p-7 sm:p-10 border border-[#DDD6C9]">
          <div className="flex flex-col items-center text-center">
            <UVMonogram size={44} variant="framed" />
            <p className="mt-4 text-xs text-[#77766F]">Restricted Access</p>
            <h1 className="mt-1 font-editorial text-3xl font-semibold">
              UV COLLECTION Admin
            </h1>
            <p className="mt-2 text-xs text-[#77766F] leading-relaxed">
              Sign in with authorised administrator credentials to manage products, customer
              orders, custom quotations, and store settings.
            </p>
          </div>

          <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
            <label className="block text-xs">
              <span className="font-semibold">Administrator Email</span>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@uvcollection.in"
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
              />
            </label>

            <label className="block text-xs">
              <span className="font-semibold">Password</span>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-white border border-[#DDD6C9] text-sm focus:outline-none focus:border-[#171717]"
              />
            </label>

            {authError && (
              <p role="alert" className="p-3 bg-red-50 border border-red-200 text-xs text-red-900">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 min-h-[48px] bg-[#171717] text-[#FAF9F6] text-xs font-semibold hover:bg-[#2c2c2c] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Unlock Admin Dashboard
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#DDD6C9] text-xs text-[#77766F] space-y-2">
            <p className="font-semibold text-[#171717]">
              Frontend Preview Mode Security Note
            </p>
            <p>
              In production, admin verification is enforced server-side via Supabase Auth +
              PostgreSQL Row Level Security (<code className="font-mono">public.is_admin()</code>
              ). For testing this frontend preview, use the button below:
            </p>
            <button
              type="button"
              onClick={() => {
                setAdminEmail('admin@uvcollection.in');
                setAdminPassword('UVAdmin2026!');
                setAuthError('');
              }}
              className="font-semibold text-[#171717] underline underline-offset-4"
            >
              Fill Preview Admin Credentials
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[#E9E2D6]/45">
          UV COLLECTION · Role-Based Access Control Ready
        </p>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED ADMIN DASHBOARD
  // =========================================================================
  const totalCodRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalInr, 0);
  const pendingQuotesCount = customOrders.filter((c) => c.status === 'Pending Review').length;
  const lowStockProducts = products.filter((p) => {
    const total = Object.values(p.stockBySize).reduce((s, n) => s + n, 0);
    return total <= 12;
  });

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(q);
  });

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerCode.trim() || !offerTitle.trim()) return;
    saveOffer({
      code: offerCode.trim().toUpperCase(),
      title: offerTitle.trim(),
      discountType: offerType,
      discountValue: Math.max(1, Number(offerValue) || 10),
      minOrderInr: Math.max(0, Number(offerMinOrder) || 0),
      isActive: true,
      expiresAt: '2027-06-30',
    });
    setOfferCode('');
    setOfferTitle('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings({
      whatsappNumber: waNumber.trim(),
      freeShippingThresholdInr: Math.max(0, Number(freeThreshold) || 2999),
      standardShippingFeeInr: Math.max(0, Number(shippingFee) || 149),
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#171717] flex flex-col lg:flex-row">
      {/* Left Admin Sidebar */}
      <aside className="lg:w-64 bg-[#171717] text-[#FAF9F6] flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10 flex items-center justify-between lg:block">
          <div className="flex items-center gap-3">
            <UVMonogram size={32} variant="light" />
            <div>
              <p className="font-editorial text-lg font-semibold tracking-[0.1em] leading-none">
                UV COLLECTION
              </p>
              <p className="mt-1 text-[11px] text-[#E9E2D6]/60">Admin Workspace</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="lg:hidden text-xs text-[#E9E2D6] underline"
          >
            Storefront
          </button>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible p-2 lg:p-3 gap-1">
          {[
            { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
            { id: 'products' as const, label: `Products (${products.length})`, icon: ShoppingBag },
            { id: 'orders' as const, label: `Orders (${orders.length})`, icon: Package },
            {
              id: 'custom' as const,
              label: `Bespoke (${customOrders.length})`,
              icon: Ruler,
            },
            { id: 'customers' as const, label: 'Customers & Offers', icon: Users },
            { id: 'settings' as const, label: 'Store Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 text-left ${
                  active
                    ? 'bg-[#FAF9F6] text-[#171717] font-semibold'
                    : 'text-[#E9E2D6]/75 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col gap-2 mt-auto p-4 border-t border-white/10 text-xs">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2 px-3 py-2 text-[#E9E2D6]/80 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Customer Storefront
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-2 px-3 py-2 text-[#E9E2D6]/65 hover:text-white"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out Admin
          </button>
        </div>
      </aside>

      {/* Right Main Admin Content */}
      <div className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10 max-w-6xl">
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDD6C9] pb-5">
              <div>
                <p className="text-xs text-[#77766F]">Operations Summary</p>
                <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium">
                  Store Overview
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setProductModalState({ open: true, editing: null })}
                className="inline-flex items-center gap-2 bg-[#171717] text-[#FAF9F6] px-4 py-2.5 text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Product
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#DDD6C9] p-5">
                <p className="text-xs text-[#77766F]">COD Order Value</p>
                <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums">
                  {formatINR(totalCodRevenue)}
                </p>
                <p className="mt-1 text-[11px] text-[#77766F] tabular-nums">
                  Across {orders.length} orders
                </p>
              </div>
              <div className="bg-white border border-[#DDD6C9] p-5">
                <p className="text-xs text-[#77766F]">Pending Quotations</p>
                <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums">
                  {pendingQuotesCount}
                </p>
                <p className="mt-1 text-[11px] text-[#77766F]">Awaiting atelier price</p>
              </div>
              <div className="bg-white border border-[#DDD6C9] p-5">
                <p className="text-xs text-[#77766F]">Active Products</p>
                <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums">
                  {products.length}
                </p>
                <p className="mt-1 text-[11px] text-[#77766F] tabular-nums">
                  {lowStockProducts.length} low-stock alerts
                </p>
              </div>
              <div className="bg-white border border-[#DDD6C9] p-5">
                <p className="text-xs text-[#77766F]">Registered Clients</p>
                <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums">
                  {customers.length}
                </p>
                <p className="mt-1 text-[11px] text-[#77766F] tabular-nums">
                  {offers.filter((o) => o.isActive).length} active offers
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#DDD6C9] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-2xl font-medium">Recent COD Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold underline"
                  >
                    Manage All
                  </button>
                </div>
                <div className="divide-y divide-[#DDD6C9] text-xs">
                  {orders.slice(0, 4).map((o) => (
                    <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono font-semibold text-[#171717]">
                          {o.orderNumber} · {o.customerName}
                        </p>
                        <p className="text-[#77766F]">
                          {o.shippingAddress.city} ({o.shippingAddress.pincode}) · {o.status}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums">{formatINR(o.totalInr)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#DDD6C9] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-2xl font-medium">Bespoke Queue</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('custom')}
                    className="text-xs font-semibold underline"
                  >
                    Send Quotations
                  </button>
                </div>
                <div className="divide-y divide-[#DDD6C9] text-xs">
                  {customOrders.slice(0, 4).map((c) => (
                    <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#171717]">
                          {c.garmentType} · {c.customerName}
                        </p>
                        <p className="text-[#77766F]">
                          {c.requestNumber} · {c.status}
                        </p>
                      </div>
                      <span className="font-semibold tabular-nums">
                        {c.quotedPriceInr ? formatINR(c.quotedPriceInr) : 'Needs Quote'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS CRUD */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DDD6C9] pb-5">
              <div>
                <p className="text-xs text-[#77766F]">Catalogue Management</p>
                <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium">
                  Products &amp; Stock
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search SKU or name..."
                  className="px-3.5 py-2 bg-white border border-[#DDD6C9] text-xs min-h-[40px]"
                />
                <button
                  type="button"
                  onClick={() => setProductModalState({ open: true, editing: null })}
                  className="inline-flex items-center gap-1.5 bg-[#171717] text-[#FAF9F6] px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Product
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#DDD6C9] overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#DDD6C9] text-[#77766F]">
                    <th className="py-3 px-4 font-semibold">Garment</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Price (₹)</th>
                    <th className="py-3 px-4 font-semibold">Stock</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD6C9]">
                  {filteredProducts.map((prod) => {
                    const totalStock = Object.values(prod.stockBySize).reduce(
                      (s, n) => s + n,
                      0
                    );
                    return (
                      <tr key={prod.id} className="hover:bg-[#FAF9F6]">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 aspect-[3/4] bg-[#E9E2D6]/50 shrink-0 overflow-hidden">
                              <SafeImage
                                src={prod.images[0]}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-[#171717]">{prod.name}</p>
                              <p className="font-mono text-[11px] text-[#77766F]">{prod.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#77766F]">{prod.category}</td>
                        <td className="py-3 px-4 font-semibold tabular-nums">
                          {formatINR(prod.priceInr)}
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          <span className="font-semibold">{totalStock} units</span>
                          <p className="text-[11px] text-[#77766F]">
                            {prod.sizes.map((s) => `${s}:${prod.stockBySize[s] ?? 0}`).join(' · ')}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              setProductModalState({ open: true, editing: prod })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#DDD6C9] hover:border-[#171717] mr-2"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(prod.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#DDD6C9] text-[#77766F] hover:text-red-700 hover:border-red-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="border-b border-[#DDD6C9] pb-5">
              <p className="text-xs text-[#77766F]">Fulfilment</p>
              <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium">
                Customer COD Orders
              </h1>
            </div>

            <div className="space-y-5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#DDD6C9] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#DDD6C9]">
                    <div className="text-xs space-y-1">
                      <p className="font-mono font-semibold text-sm text-[#171717]">
                        {order.orderNumber}
                      </p>
                      <p className="font-semibold text-[#171717]">
                        {order.customerName} · +91 {order.customerPhone}
                      </p>
                      <p className="text-[#77766F]">
                        {order.shippingAddress.line1}, {order.shippingAddress.city},{' '}
                        {order.shippingAddress.state} –{' '}
                        <span className="font-mono text-[#171717]">
                          {order.shippingAddress.pincode}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2">
                      <span className="text-base font-semibold tabular-nums">
                        {formatINR(order.totalInr)} (COD)
                      </span>
                      <label className="flex items-center gap-2 text-xs">
                        <span className="text-[#77766F]">Status</span>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="bg-[#FAF9F6] border border-[#171717] px-3 py-1.5 text-xs font-semibold"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="divide-y divide-[#DDD6C9]/60 text-xs">
                    {order.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.selectedSize}-${item.selectedColour}`}
                        className="py-2 flex justify-between gap-4"
                      >
                        <span>
                          {item.productName} ({item.sku}) · Size {item.selectedSize} ·{' '}
                          {item.selectedColour} × {item.quantity}
                        </span>
                        <span className="font-semibold tabular-nums">
                          {formatINR(item.unitPriceInr * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CUSTOM REQUESTS & QUOTATIONS */}
        {activeTab === 'custom' && (
          <div className="space-y-6">
            <div className="border-b border-[#DDD6C9] pb-5">
              <p className="text-xs text-[#77766F]">Bespoke Atelier</p>
              <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium">
                Custom Requests &amp; Quotations
              </h1>
            </div>

            <div className="space-y-6">
              {customOrders.map((req) => {
                const draft = quoteDrafts[req.id] ?? {
                  price: req.quotedPriceInr ? String(req.quotedPriceInr) : '',
                  days: req.estimatedDays ? String(req.estimatedDays) : '10',
                  notes: req.atelierNotes ?? '',
                };

                const updateDraft = (patch: Partial<typeof draft>) => {
                  setQuoteDrafts((prev) => ({
                    ...prev,
                    [req.id]: { ...draft, ...patch },
                  }));
                };

                return (
                  <div
                    key={req.id}
                    className="bg-white border border-[#DDD6C9] p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#DDD6C9]">
                      <div className="text-xs space-y-1">
                        <p className="font-mono font-semibold text-[#171717]">
                          {req.requestNumber} · PIN {req.deliveryPincode}
                        </p>
                        <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                          {req.garmentType}
                        </h2>
                        <p className="text-[#77766F]">
                          Client: {req.customerName} ({req.customerEmail} · +91{' '}
                          {req.customerPhone})
                        </p>
                      </div>

                      <label className="flex items-center gap-2 text-xs">
                        <span className="text-[#77766F]">Stage</span>
                        <select
                          value={req.status}
                          onChange={(e) =>
                            updateCustomOrderStatus(
                              req.id,
                              e.target.value as CustomOrderStatus
                            )
                          }
                          className="bg-[#FAF9F6] border border-[#171717] px-3 py-1.5 text-xs font-semibold"
                        >
                          {CUSTOM_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                      <div className="lg:col-span-6 space-y-3">
                        <p>
                          <strong>Fabric &amp; Colour:</strong> {req.fabricPreference} ·{' '}
                          {req.colourPreference}
                        </p>
                        <p className="font-mono bg-[#FAF9F6] p-3 border border-[#DDD6C9]">
                          Chest {req.measurements.chest}&quot; · Shoulder{' '}
                          {req.measurements.shoulder}&quot; · Waist {req.measurements.waist}&quot; ·
                          Sleeve {req.measurements.sleeveLength}&quot; · Length{' '}
                          {req.measurements.garmentLength}&quot; · Collar/Ins{' '}
                          {req.measurements.collarOrInseam}&quot;
                        </p>
                        <p className="text-[#77766F] leading-relaxed">
                          <strong className="text-[#171717]">Instructions:</strong>{' '}
                          {req.designInstructions}
                        </p>
                        {req.referenceImages.length > 0 && (
                          <div className="flex gap-2 pt-1">
                            {req.referenceImages.map((src, i) => (
                              <div
                                key={i}
                                className="w-16 aspect-[3/4] border border-[#DDD6C9] overflow-hidden"
                              >
                                <SafeImage
                                  src={src}
                                  alt={`Ref ${i + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Send / Update Quotation Form */}
                      <div className="lg:col-span-6 bg-[#E9E2D6]/35 border border-[#DDD6C9] p-4 space-y-3">
                        <p className="font-semibold text-[#171717]">
                          Prepare &amp; Send Official Quotation
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                          <label className="block">
                            <span className="text-[#77766F]">Quoted Price (₹ INR)</span>
                            <input
                              type="number"
                              min={500}
                              value={draft.price}
                              onChange={(e) => updateDraft({ price: e.target.value })}
                              placeholder="e.g. 6500"
                              className="mt-1 w-full px-3 py-2 bg-white border border-[#DDD6C9] font-mono"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[#77766F]">Tailoring Days</span>
                            <input
                              type="number"
                              min={2}
                              value={draft.days}
                              onChange={(e) => updateDraft({ days: e.target.value })}
                              placeholder="10"
                              className="mt-1 w-full px-3 py-2 bg-white border border-[#DDD6C9] font-mono"
                            />
                          </label>
                        </div>
                        <label className="block">
                          <span className="text-[#77766F]">Atelier Notes for Customer</span>
                          <textarea
                            rows={2}
                            value={draft.notes}
                            onChange={(e) => updateDraft({ notes: e.target.value })}
                            placeholder="Fabric sourcing notes, lining details, complimentary alteration terms..."
                            className="mt-1 w-full p-2.5 bg-white border border-[#DDD6C9]"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const price = Number(draft.price);
                            if (!price || price <= 0) return;
                            sendCustomQuotation(req.id, {
                              quotedPriceInr: price,
                              estimatedDays: Math.max(2, Number(draft.days) || 10),
                              atelierNotes: draft.notes.trim(),
                            });
                          }}
                          className="w-full py-2.5 bg-[#171717] text-[#FAF9F6] font-semibold hover:bg-[#2a2a2a]"
                        >
                          {req.quotedPriceInr ? 'Update & Re-send Quotation' : 'Send Quotation to Customer'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: CUSTOMERS & OFFERS */}
        {activeTab === 'customers' && (
          <div className="space-y-10">
            <div className="border-b border-[#DDD6C9] pb-5">
              <p className="text-xs text-[#77766F]">Clientele &amp; Promotions</p>
              <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium">
                Customers &amp; Offer Codes
              </h1>
            </div>

            {/* Customers Directory */}
            <section className="space-y-4">
              <h2 className="font-editorial text-2xl font-medium">Registered Customers</h2>
              <div className="bg-white border border-[#DDD6C9] overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#DDD6C9] text-[#77766F]">
                      <th className="py-3 px-4 font-semibold">Client</th>
                      <th className="py-3 px-4 font-semibold">Contact</th>
                      <th className="py-3 px-4 font-semibold">Saved Addresses</th>
                      <th className="py-3 px-4 font-semibold text-right">Orders</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD6C9]">
                    {customers.map((cust) => {
                      const count = orders.filter(
                        (o) =>
                          o.customerId === cust.id ||
                          o.customerEmail.toLowerCase() === cust.email.toLowerCase()
                      ).length;
                      return (
                        <tr key={cust.id}>
                          <td className="py-3 px-4 font-semibold text-[#171717]">
                            {cust.fullName}
                          </td>
                          <td className="py-3 px-4 text-[#77766F]">
                            {cust.email} · +91 {cust.phone}
                          </td>
                          <td className="py-3 px-4 text-[#77766F] tabular-nums">
                            {cust.addresses.length} saved
                          </td>
                          <td className="py-3 px-4 text-right font-semibold tabular-nums">
                            {count}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Offers Manager */}
            <section className="space-y-4">
              <h2 className="font-editorial text-2xl font-medium">Promotional Offer Codes</h2>

              <form
                onSubmit={handleCreateOffer}
                className="bg-white border border-[#DDD6C9] p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 text-xs items-end"
              >
                <label className="block">
                  <span className="font-semibold">Code</span>
                  <input
                    type="text"
                    required
                    value={offerCode}
                    onChange={(e) => setOfferCode(e.target.value)}
                    placeholder="SUMMER15"
                    className="mt-1 w-full px-3 py-2 bg-[#FAF9F6] border border-[#DDD6C9] font-mono uppercase"
                  />
                </label>
                <label className="sm:col-span-2 block">
                  <span className="font-semibold">Description</span>
                  <input
                    type="text"
                    required
                    value={offerTitle}
                    onChange={(e) => setOfferTitle(e.target.value)}
                    placeholder="15% off Summer Linen Edit"
                    className="mt-1 w-full px-3 py-2 bg-[#FAF9F6] border border-[#DDD6C9]"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold">Type</span>
                  <select
                    value={offerType}
                    onChange={(e) => setOfferType(e.target.value as 'percentage' | 'flat')}
                    className="mt-1 w-full px-3 py-2 bg-[#FAF9F6] border border-[#DDD6C9]"
                  >
                    <option value="percentage">% Off</option>
                    <option value="flat">Flat ₹ Off</option>
                  </select>
                </label>
                <label className="block">
                  <span className="font-semibold">Value / Min ₹</span>
                  <div className="mt-1 flex gap-1.5">
                    <input
                      type="number"
                      min={1}
                      value={offerValue}
                      onChange={(e) => setOfferValue(e.target.value)}
                      aria-label="Discount value"
                      className="w-1/2 px-2 py-2 bg-[#FAF9F6] border border-[#DDD6C9] font-mono"
                    />
                    <input
                      type="number"
                      min={0}
                      value={offerMinOrder}
                      onChange={(e) => setOfferMinOrder(e.target.value)}
                      aria-label="Minimum order INR"
                      className="w-1/2 px-2 py-2 bg-[#FAF9F6] border border-[#DDD6C9] font-mono"
                    />
                  </div>
                </label>
                <button
                  type="submit"
                  className="py-2.5 px-4 bg-[#171717] text-[#FAF9F6] font-semibold"
                >
                  Add Offer
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {offers.map((off) => (
                  <div
                    key={off.id}
                    className="bg-white border border-[#DDD6C9] p-4 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-mono font-semibold text-sm text-[#171717] flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" />
                        {off.code}
                      </p>
                      <p className="mt-1 text-[#77766F]">{off.title}</p>
                      <p className="mt-1 text-[11px] text-[#77766F] tabular-nums">
                        {off.discountType === 'percentage'
                          ? `${off.discountValue}% off`
                          : `${formatINR(off.discountValue)} off`}{' '}
                        · Min order {formatINR(off.minOrderInr)} ·{' '}
                        {off.isActive ? 'Active' : 'Paused'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleOfferStatus(off.id)}
                        className="px-3 py-1.5 border border-[#DDD6C9] hover:border-[#171717] font-semibold"
                      >
                        {off.isActive ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteOffer(off.id)}
                        aria-label={`Delete offer ${off.code}`}
                        className="p-1.5 text-[#77766F] hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 6: STORE SETTINGS & ARCHITECTURE READINESS */}
        {activeTab === 'settings' && (
          <div className="space-y-8 max-w-2xl">
            <div className="border-b border-[#DDD6C9] pb-5">
              <p className="text-xs text-[#77766F]">Configuration</p>
              <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium">
                Store Settings &amp; WhatsApp
              </h1>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-[#DDD6C9] p-6 space-y-5 text-xs"
            >
              <label className="block">
                <span className="font-semibold text-[#171717]">
                  WhatsApp Business Number (Configurable)
                </span>
                <input
                  type="text"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="Enter country code + number e.g. 919876543210 (leave blank until ready)"
                  className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#DDD6C9] font-mono text-sm"
                />
                <span className="mt-1 block text-[11px] text-[#77766F]">
                  No number is hardcoded. Saving a real number here immediately activates the
                  floating WhatsApp concierge button on the storefront.
                </span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="font-semibold text-[#171717]">
                    Free Shipping Threshold (₹ INR)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={freeThreshold}
                    onChange={(e) => setFreeThreshold(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#DDD6C9] font-mono text-sm"
                  />
                </label>

                <label className="block">
                  <span className="font-semibold text-[#171717]">
                    Standard Pan-India Shipping Fee (₹ INR)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={shippingFee}
                    onChange={(e) => setShippingFee(e.target.value)}
                    className="mt-1.5 w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#DDD6C9] font-mono text-sm"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-[#171717] text-[#FAF9F6] font-semibold hover:bg-[#2a2a2a]"
              >
                Save Store Settings
              </button>
            </form>

            {/* Honest Backend & Security Readiness Status */}
            <div className="bg-[#E9E2D6]/45 border border-[#DDD6C9] p-6 space-y-3 text-xs">
              <p className="font-semibold text-sm text-[#171717] flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Supabase &amp; Integration Status
              </p>
              <dl className="space-y-2">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#77766F]">Current Data Mode</dt>
                  <dd className="font-semibold text-[#171717]">
                    {backendStatus.isSupabaseConnected
                      ? 'Supabase Env Configured'
                      : 'Local Browser Preview (Not Connected Yet)'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#77766F]">SQL Schema &amp; RLS Policies</dt>
                  <dd className="font-mono text-[#171717]">/supabase/schema.sql (Ready)</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#77766F]">Payments</dt>
                  <dd className="text-[#171717]">Cash on Delivery (COD) only</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#77766F]">WhatsApp Number</dt>
                  <dd className="font-mono text-[#171717]">
                    {settings.whatsappNumber || 'Not configured yet'}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[#171717]/10">
                <button
                  type="button"
                  onClick={resetPreviewData}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Sample Preview Data
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Add/Edit Modal */}
      {productModalState.open && (
        <AdminProductModal
          existingProduct={productModalState.editing}
          onSave={saveProduct}
          onClose={() => setProductModalState({ open: false, editing: null })}
        />
      )}
    </div>
  );
};
