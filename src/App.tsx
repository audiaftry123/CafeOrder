import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { CartProvider } from './context/CartContext.js';
import { CustomerMenuPage } from './pages/customer/CustomerMenuPage.js';
import { AdminLoginPage } from './pages/admin/AdminLoginPage.js';
import { AdminLayout, AdminTab } from './components/admin/AdminLayout.js';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.js';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage.js';
import { AdminMenuPage } from './pages/admin/AdminMenuPage.js';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage.js';
import { AdminIngredientsPage } from './pages/admin/AdminIngredientsPage.js';
import { AdminTablesPage } from './pages/admin/AdminTablesPage.js';
import { AdminReportsPage } from './pages/admin/AdminReportsPage.js';
import { AdminMLForecastPage } from './pages/admin/AdminMLForecastPage.js';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage.js';
import { AdminProfilePage } from './pages/admin/AdminProfilePage.js';
import { AdminPromosPage } from './pages/admin/AdminPromosPage.js';

type AppView = 'customer' | 'admin-login' | 'admin-portal';

function MainRouter() {
  const { isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('customer');
  const [currentAdminTab, setCurrentAdminTab] = useState<AdminTab>('dashboard');

  // Check URL query params for ?view=admin
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    if (viewParam === 'admin') {
      setCurrentView(isAuthenticated ? 'admin-portal' : 'admin-login');
    }
  }, [isAuthenticated]);

  // When user logs in successfully, transition to admin-portal
  useEffect(() => {
    if (isAuthenticated && currentView === 'admin-login') {
      setCurrentView('admin-portal');
    } else if (!isAuthenticated && currentView === 'admin-portal') {
      setCurrentView('admin-login');
    }
  }, [isAuthenticated, currentView]);

  if (currentView === 'admin-login') {
    return <AdminLoginPage onBackToCustomer={() => setCurrentView('customer')} />;
  }

  if (currentView === 'admin-portal' && isAuthenticated) {
    return (
      <AdminLayout
        currentTab={currentAdminTab}
        setCurrentTab={setCurrentAdminTab}
        onSwitchToCustomer={() => setCurrentView('customer')}
      >
        {currentAdminTab === 'dashboard' && (
          <AdminDashboardPage onNavigateTab={(tab) => setCurrentAdminTab(tab)} />
        )}
        {currentAdminTab === 'orders' && <AdminOrdersPage />}
        {currentAdminTab === 'menu' && <AdminMenuPage />}
        {currentAdminTab === 'categories' && <AdminCategoriesPage />}
        {currentAdminTab === 'ingredients' && <AdminIngredientsPage />}
        {currentAdminTab === 'tables' && <AdminTablesPage />}
        {currentAdminTab === 'reports' && <AdminReportsPage />}
        {currentAdminTab === 'ml-forecast' && <AdminMLForecastPage />}
        {currentAdminTab === 'settings' && <AdminSettingsPage />}
        {currentAdminTab === 'promos' && <AdminPromosPage />}
        {currentAdminTab === 'profile' && <AdminProfilePage />}
      </AdminLayout>
    );
  }

  // Default: Customer Menu with QR scan experience
  return (
    <CustomerMenuPage
      onOpenAdminLogin={() => {
        if (isAuthenticated) {
          setCurrentView('admin-portal');
        } else {
          setCurrentView('admin-login');
        }
      }}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainRouter />
      </CartProvider>
    </AuthProvider>
  );
}
