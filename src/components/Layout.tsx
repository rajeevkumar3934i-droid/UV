import React from 'react';
import { Home, Lock, Ruler, ShoppingBag, Store, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UVMonogram } from './UVMonogram';
import { PWAInstallButton } from './PWAInstallButton';
import { PRODUCT_CATEGORIES } from '../types/store';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const {
    currentView,
    navigate,
    cartCount,
    setCartDrawerOpen,
    currentCustomer,
    toastMessage,
  } = useStore();

  const isStoreNavActive = (view: string) => {
    if (view === 'catalogue' && currentView === 'product') return true;
    if (view === 'account' && currentView === 'auth') return true;
    return currentView === view;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#171717]">
      {/* Desktop & Mobile Top Navigation — Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#DDD6C9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-18 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark + Original UV Monogram */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
          >
            <UVMonogram size={32} variant="framed" />
            <span className="font-editorial text-xl md:text-2xl font-semibold tracking-[0.14em] text-[#171717] whitespace-nowrap shrink-0">
              UV COLLECTION
            </span>
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#77766F]"
          >
            {[
              { label: 'Home', view: 'home' as const },
              { label: 'Catalogue', view: 'catalogue' as const },
              { label: 'Bespoke', view: 'custom-request' as const },
              { label: 'Quotes', view: 'custom-orders' as const },
              { label: currentCustomer ? 'Account' : 'Sign In', view: currentCustomer ? ('account' as const) : ('auth' as const) },
            ].map((item) => {
              const active = isStoreNavActive(item.view);
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => navigate(item.view)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b ${
                    active
                      ? 'text-[#171717] border-[#171717]'
                      : 'border-transparent hover:text-[#171717] hover:border-[#77766F]/40'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (Shopping Bag) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Open shopping bag, ${cartCount} items`}
              className="inline-flex items-center gap-2 bg-[#171717] text-[#FAF9F6] px-4 py-2 min-h-[40px] text-xs font-medium hover:bg-[#2c2c2c] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bag</span>
              <span className="tabular-nums text-[#E9E2D6]">({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Editorial Footer */}
      <footer className="bg-[#171717] text-[#FAF9F6] border-t border-[#2c2c2c] pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
            {/* Brand Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <UVMonogram size={34} variant="light" />
                <span className="font-editorial text-2xl font-semibold tracking-[0.14em]">
                  UV COLLECTION
                </span>
              </div>
              <p className="text-sm text-[#E9E2D6]/75 leading-relaxed max-w-xs">
                Contemporary Indian menswear and made-to-measure tailoring crafted in breathable
                natural fibres. Delivered Pan India with Cash on Delivery.
              </p>
              <div className="pt-2">
                <PWAInstallButton variant="footer" />
              </div>
            </div>

            {/* Categories */}
            <div>
              <h3 className="font-sans text-xs font-semibold tracking-wider text-[#E9E2D6]/60">
                Collections
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E9E2D6]/85">
                {PRODUCT_CATEGORIES.map((category) => (
                  <li key={category}>
                    <button
                      type="button"
                      onClick={() => navigate('catalogue', { category })}
                      className="hover:text-white transition-colors"
                    >
                      {category}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services */}
            <div>
              <h3 className="font-sans text-xs font-semibold tracking-wider text-[#E9E2D6]/60">
                Client Services
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E9E2D6]/85">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('custom-request')}
                    className="hover:text-white transition-colors"
                  >
                    Bespoke Tailoring Request
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('custom-orders')}
                    className="hover:text-white transition-colors"
                  >
                    Custom Order Quotations
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate(currentCustomer ? 'account' : 'auth')}
                    className="hover:text-white transition-colors"
                  >
                    Orders & Saved Addresses
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('checkout')}
                    className="hover:text-white transition-colors"
                  >
                    Pan-India COD Checkout
                  </button>
                </li>
              </ul>
            </div>

            {/* Governance & Admin */}
            <div>
              <h3 className="font-sans text-xs font-semibold tracking-wider text-[#E9E2D6]/60">
                House Operations
              </h3>
              <p className="mt-4 text-sm text-[#E9E2D6]/75 leading-relaxed">
                Pan-India delivery with PIN verification. Payment via Cash on Delivery only at
                launch.
              </p>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="mt-5 inline-flex items-center gap-2 text-xs text-[#E9E2D6] hover:text-white border-b border-[#E9E2D6]/35 pb-1 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Protected Admin Portal
              </button>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#E9E2D6]/55">
            <p>© {new Date().getFullYear()} UV COLLECTION. All rights reserved.</p>
            <p>Frontend Preview Build · Architecture prepared for Supabase &amp; PostgreSQL</p>
          </div>
        </div>
      </footer>

      {/* Mobile Ergonomic Bottom Thumb Navigation Bar (56px height, adheres to 15% sticky cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-t border-[#DDD6C9] pb-safe"
      >
        <div className="grid grid-cols-4 h-14">
          {[
            { label: 'Home', view: 'home' as const, icon: Home },
            { label: 'Shop', view: 'catalogue' as const, icon: Store },
            { label: 'Bespoke', view: 'custom-request' as const, icon: Ruler },
            {
              label: currentCustomer ? 'Account' : 'Sign In',
              view: currentCustomer ? ('account' as const) : ('auth' as const),
              icon: User,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = isStoreNavActive(tab.view);
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => navigate(tab.view)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                  active ? 'text-[#171717] font-semibold' : 'text-[#77766F]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.1 : 1.7} aria-hidden="true" />
                <span className="text-[10px] leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-18 right-4 md:right-6 z-50 bg-[#171717] text-[#FAF9F6] px-4 py-3 text-xs font-medium shadow-lg border border-[#E9E2D6]/20 max-w-xs"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
