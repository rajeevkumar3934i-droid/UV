import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Layout } from './components/Layout';
import { CartDrawer } from './components/CartDrawer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { OfflineIndicator } from './components/PWAInstallButton';
import { HomePage } from './pages/HomePage';
import { CataloguePage } from './pages/CataloguePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AuthPage } from './pages/AuthPage';
import { AccountPage } from './pages/AccountPage';
import { CustomRequestPage } from './pages/CustomRequestPage';
import { CustomOrdersPage } from './pages/CustomOrdersPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

const UVCollectionRouter: React.FC = () => {
  const { currentView } = useStore();

  // Keep Admin completely separate from customer storefront chrome
  if (currentView === 'admin') {
    return (
      <>
        <AdminDashboardPage />
        <OfflineIndicator />
      </>
    );
  }

  const renderPage = () => {
    switch (currentView) {
      case 'home':
        return <HomePage />;
      case 'catalogue':
        return <CataloguePage />;
      case 'product':
        return <ProductDetailPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'auth':
        return <AuthPage />;
      case 'account':
        return <AccountPage />;
      case 'custom-request':
        return <CustomRequestPage />;
      case 'custom-orders':
        return <CustomOrdersPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <Layout>
      {renderPage()}
      <CartDrawer />
      <WhatsAppButton />
      <OfflineIndicator />
    </Layout>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <UVCollectionRouter />
    </StoreProvider>
  );
}
