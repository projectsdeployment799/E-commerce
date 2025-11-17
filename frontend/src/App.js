import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import './App.css';

// Customer Pages
import LandingPage from './pages/customer/LandingPage';
import AuthPage from './pages/customer/AuthPage';
import ShopPage from './pages/customer/ShopPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import AccountPage from './pages/customer/AccountPage';
import PageView from './pages/customer/PageView';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProductsManager from './pages/admin/ProductsManager';
import CategoriesManager from './pages/admin/CategoriesManager';
import OrdersManager from './pages/admin/OrdersManager';
import CustomersManager from './pages/admin/CustomersManager';
import CMSManager from './pages/admin/CMSManager';
import ReturnsManager from './pages/admin/ReturnsManager';
import ReviewsManager from './pages/admin/ReviewsManager';

// Context
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to={adminOnly ? "/admin" : "/auth"} />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="App">
            <Routes>
              {/* Customer Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
              <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
              <Route path="/page/:slug" element={<PageView />} />

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/products" element={<ProtectedRoute adminOnly={true}><ProductsManager /></ProtectedRoute>} />
              <Route path="/admin/categories" element={<ProtectedRoute adminOnly={true}><CategoriesManager /></ProtectedRoute>} />
              <Route path="/admin/orders" element={<ProtectedRoute adminOnly={true}><OrdersManager /></ProtectedRoute>} />
              <Route path="/admin/customers" element={<ProtectedRoute adminOnly={true}><CustomersManager /></ProtectedRoute>} />
              <Route path="/admin/cms" element={<ProtectedRoute adminOnly={true}><CMSManager /></ProtectedRoute>} />
              <Route path="/admin/returns" element={<ProtectedRoute adminOnly={true}><ReturnsManager /></ProtectedRoute>} />
              <Route path="/admin/reviews" element={<ProtectedRoute adminOnly={true}><ReviewsManager /></ProtectedRoute>} />
            </Routes>
            <Toaster position="top-right" richColors />
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;