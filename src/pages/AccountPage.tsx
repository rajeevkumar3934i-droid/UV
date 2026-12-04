import React, { useState } from 'react';
import { LogOut, MapPin, Package, Plus, Ruler, Trash2, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatINR,
  INDIAN_STATES_AND_UTS,
  validateIndianPhone,
  validateIndianPincode,
} from '../utils/india';
import { SafeImage } from '../components/SafeImage';

export const AccountPage: React.FC = () => {
  const {
    currentCustomer,
    orders,
    customOrders,
    navigate,
    logoutCustomer,
    updateCustomerProfile,
    saveCustomerAddress,
    deleteCustomerAddress,
    setDefaultAddress,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');

  // Profile Form State
  const [fullName, setFullName] = useState(currentCustomer?.fullName ?? '');
  const [phone, setPhone] = useState(currentCustomer?.phone ?? '');

  // New Address Form State
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrRecipient, setAddrRecipient] = useState(currentCustomer?.fullName ?? '');
  const [addrPhone, setAddrPhone] = useState(currentCustomer?.phone ?? '');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('Maharashtra');
  const [addrPincode, setAddrPincode] = useState('');
  const [addrError, setAddrError] = useState('');

  if (!currentCustomer) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <h1 className="font-editorial text-3xl text-[#171717]">Sign in to view your account</h1>
        <p className="mt-2 text-sm text-[#77766F]">
          Access your Pan-India order history, saved addresses, and bespoke tailoring quotes.
        </p>
        <button
          type="button"
          onClick={() => navigate('auth')}
          className="mt-6 px-6 py-3 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
        >
          Sign In / Register
        </button>
      </div>
    );
  }

  const customerOrders = orders.filter(
    (o) =>
      o.customerId === currentCustomer.id ||
      o.customerEmail.toLowerCase() === currentCustomer.email.toLowerCase()
  );

  const customerCustomCount = customOrders.filter(
    (c) =>
      c.customerId === currentCustomer.id ||
      c.customerEmail.toLowerCase() === currentCustomer.email.toLowerCase()
  ).length;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    updateCustomerProfile({ fullName, phone });
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError('');
    if (!validateIndianPhone(addrPhone)) {
      setAddrError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    const pinCheck = validateIndianPincode(addrPincode);
    if (!pinCheck.isValid) {
      setAddrError(pinCheck.message);
      return;
    }

    saveCustomerAddress({
      label: addrLabel.trim() || 'Home',
      recipientName: addrRecipient.trim(),
      phone: addrPhone.trim(),
      line1: addrLine1.trim(),
      line2: addrLine2.trim() || undefined,
      city: addrCity.trim(),
      state: addrState,
      pincode: pinCheck.pincode,
      isDefault: currentCustomer.addresses.length === 0,
    });

    setShowAddressForm(false);
    setAddrLine1('');
    setAddrLine2('');
    setAddrCity('');
    setAddrPincode('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DDD6C9]">
        <div>
          <p className="text-xs text-[#77766F]">Client Account</p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-5xl font-medium text-[#171717]">
            {currentCustomer.fullName}
          </h1>
          <p className="mt-1 text-xs text-[#77766F]">
            {currentCustomer.email} · +91 {currentCustomer.phone}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('custom-orders')}
            className="inline-flex items-center gap-2 border border-[#DDD6C9] bg-white px-4 py-2.5 text-xs font-semibold text-[#171717] hover:border-[#171717]"
          >
            <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
            Bespoke Quotes ({customerCustomCount})
          </button>
          <button
            type="button"
            onClick={() => {
              logoutCustomer();
              navigate('home');
            }}
            className="inline-flex items-center gap-2 border border-[#DDD6C9] px-4 py-2.5 text-xs font-medium text-[#77766F] hover:text-[#171717] hover:border-[#171717]"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex items-center gap-2 border-b border-[#DDD6C9] overflow-x-auto">
        {[
          { id: 'orders' as const, label: `Order History (${customerOrders.length})`, icon: Package },
          {
            id: 'addresses' as const,
            label: `Saved Addresses (${currentCustomer.addresses.length})`,
            icon: MapPin,
          },
          { id: 'profile' as const, label: 'Profile Details', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#171717] text-[#171717]'
                  : 'border-transparent text-[#77766F] hover:text-[#171717]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Order History */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-6">
          {customerOrders.length === 0 ? (
            <div className="bg-white border border-[#DDD6C9] p-10 text-center">
              <p className="font-editorial text-2xl">No ready-to-wear orders yet</p>
              <p className="mt-2 text-xs text-[#77766F]">
                Once you place a Cash on Delivery order, its status and receipt appear here.
              </p>
              <button
                type="button"
                onClick={() => navigate('catalogue')}
                className="mt-5 px-5 py-2.5 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            customerOrders.map((order) => (
              <article
                key={order.id}
                className="bg-white border border-[#DDD6C9] p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#DDD6C9]">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#77766F]">
                      <span className="font-mono font-semibold text-[#171717]">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Cash on Delivery</span>
                    </div>
                    <p className="text-xs text-[#77766F]">
                      Delivering to {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
                      <span className="font-mono">{order.shippingAddress.pincode}</span>
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs font-semibold text-[#171717]">
                      Status: {order.status}
                    </p>
                    <p className="mt-1 text-base font-semibold text-[#171717] tabular-nums">
                      {formatINR(order.totalInr)}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#DDD6C9]/60">
                  {order.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.selectedSize}-${item.selectedColour}`}
                      className="py-3 first:pt-0 last:pb-0 flex items-center gap-4"
                    >
                      <div className="w-12 aspect-[3/4] bg-[#E9E2D6]/50 shrink-0 overflow-hidden">
                        <SafeImage
                          src={item.image}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 text-xs">
                        <p className="font-semibold text-[#171717]">{item.productName}</p>
                        <p className="text-[#77766F] mt-0.5">
                          Size {item.selectedSize} · {item.selectedColour} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-semibold tabular-nums">
                        {formatINR(item.unitPriceInr * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Saved Addresses */}
      {activeTab === 'addresses' && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-medium">Pan-India Delivery Addresses</h2>
            <button
              type="button"
              onClick={() => setShowAddressForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Address
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={handleAddAddress}
              className="bg-white border border-[#171717] p-6 space-y-4"
            >
              <h3 className="font-editorial text-xl font-semibold">New Delivery Address</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <label className="block">
                  <span className="font-medium">Label</span>
                  <input
                    type="text"
                    required
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Home / Office"
                    className="mt-1.5 w-full px-3 py-2.5 min-h-[42px] bg-[#FAF9F6] border border-[#DDD6C9]"
                  />
                </label>
                <label className="block">
                  <span className="font-medium">Recipient Name</span>
                  <input
                    type="text"
                    required
                    value={addrRecipient}
                    onChange={(e) => setAddrRecipient(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2.5 min-h-[42px] bg-[#FAF9F6] border border-[#DDD6C9]"
                  />
                </label>
                <label className="block">
                  <span className="font-medium">Mobile Number</span>
                  <input
                    type="tel"
                    required
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2.5 min-h-[42px] bg-[#FAF9F6] border border-[#DDD6C9]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="block">
                  <span className="font-medium">Street Address *</span>
                  <input
                    type="text"
                    required
                    value={addrLine1}
                    onChange={(e) => setAddrLine1(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2.5 min-h-[42px] bg-[#FAF9F6] border border-[#DDD6C9]"
                  />
                </label>
                <label className="block">
                  <span className="font-medium">Landmark (Optional)</span>
                  <input
                    type="text"
                    value={addrLine2}
                    onChange={(e) => setAddrLine2(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2.5 min-h-[42px] bg-[#FAF9F6] border border-[#DDD6C9]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <label className="block">
                  <span className="font-medium">City *</span>
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2.5 min-h-[42px] bg-[#FAF9F6] border border-[#DDD6C9]"
                  />
                </label>
                <label className="block">
                  <span className="font-medium">State / UT *</span>
                  <select
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    className="mt-1.5 w-full px-3 py-2.5 min-h-[42px] bg-[#FAF9F6] border border-[#DDD6C9]"
                  >
                    {INDIAN_STATES_AND_UTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="font-medium">6-Digit PIN Code *</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={addrPincode}
                    onChange={(e) => setAddrPincode(e.target.value.replace(/\D/g, ''))}
                    className="mt-1.5 w-full px-3 py-2.5 min-h-[42px] bg-[#FAF9F6] border border-[#DDD6C9] font-mono"
                  />
                </label>
              </div>

              {addrError && (
                <p className="text-xs text-red-800 bg-red-50 border border-red-200 p-3">
                  {addrError}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="px-4 py-2 text-xs text-[#77766F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#171717] text-[#FAF9F6] text-xs font-semibold"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {currentCustomer.addresses.map((addr) => (
              <div
                key={addr.id}
                className={`bg-white border p-5 flex flex-col justify-between gap-4 ${
                  addr.isDefault ? 'border-[#171717]' : 'border-[#DDD6C9]'
                }`}
              >
                <div className="text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#171717]">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="text-[11px] font-semibold text-[#77766F]">Default</span>
                    )}
                  </div>
                  <p className="text-[#171717] font-medium">{addr.recipientName}</p>
                  <p className="text-[#77766F]">{addr.line1}</p>
                  {addr.line2 && <p className="text-[#77766F]">{addr.line2}</p>}
                  <p className="text-[#77766F]">
                    {addr.city}, {addr.state} –{' '}
                    <span className="font-mono text-[#171717]">{addr.pincode}</span>
                  </p>
                  <p className="text-[#77766F]">+91 {addr.phone}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#DDD6C9] text-xs">
                  {!addr.isDefault ? (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(addr.id)}
                      className="font-semibold text-[#171717] hover:underline"
                    >
                      Set as Default
                    </button>
                  ) : (
                    <span className="text-[#77766F]">Used at checkout</span>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteCustomerAddress(addr.id)}
                    aria-label={`Delete ${addr.label} address`}
                    className="inline-flex items-center gap-1 text-[#77766F] hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Profile Details */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="mt-8 max-w-lg bg-white border border-[#DDD6C9] p-6 space-y-4"
        >
          <h2 className="font-editorial text-2xl font-medium">Personal Information</h2>
          <label className="block text-xs">
            <span className="font-medium text-[#171717]">Full Name</span>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
            />
          </label>

          <label className="block text-xs">
            <span className="font-medium text-[#171717]">Email Address</span>
            <input
              type="email"
              disabled
              value={currentCustomer.email}
              className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#E9E2D6]/35 border border-[#DDD6C9] text-sm text-[#77766F]"
            />
          </label>

          <label className="block text-xs">
            <span className="font-medium text-[#171717]">Indian Mobile Number</span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
            />
          </label>

          <button
            type="submit"
            className="px-6 py-3 bg-[#171717] text-[#FAF9F6] text-xs font-semibold hover:bg-[#2a2a2a]"
          >
            Save Profile Changes
          </button>
        </form>
      )}
    </div>
  );
};
