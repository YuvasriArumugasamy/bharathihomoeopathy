import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
import { PwaInstallPrompt } from './components/common/PwaInstallPrompt';
import { lazyWithRetry } from './utils/lazyRetry';

// Layouts
import { MainLayout } from './layouts/MainLayout';
const AdminLayout = lazyWithRetry(() => import('./layouts/AdminLayout'), 'AdminLayout');

// Common & Route Guards
import { ProtectedRoute, AdminProtectedRoute } from './components/common/ProtectedRoute';
import { ScrollToTop } from './components/common/ScrollToTop';
import { SeoManager } from './components/common/SeoManager';

// Load only the page a visitor opens instead of downloading the full customer
// and admin portal before the first screen can render.
const Home = lazyWithRetry(() => import('./pages/Home'), 'Home');
const About = lazyWithRetry(() => import('./pages/About'), 'About');
const Shop = lazyWithRetry(() => import('./pages/Shop'), 'Shop');
const ProductDetails = lazyWithRetry(() => import('./pages/ProductDetails'), 'ProductDetails');
const BestSellers = lazyWithRetry(() => import('./pages/BestSellers'), 'BestSellers');
const Blog = lazyWithRetry(() => import('./pages/Blog'), 'Blog');
const Appointment = lazyWithRetry(() => import('./pages/Appointment'), 'Appointment');
const Contact = lazyWithRetry(() => import('./pages/Contact'), 'Contact');
const Login = lazyWithRetry(() => import('./pages/Login'), 'Login');
const Register = lazyWithRetry(() => import('./pages/Register'), 'Register');
const MyAccount = lazyWithRetry(() => import('./pages/MyAccount'), 'MyAccount');
const Cart = lazyWithRetry(() => import('./pages/Cart'), 'Cart');
const Wishlist = lazyWithRetry(() => import('./pages/Wishlist'), 'Wishlist');
const Checkout = lazyWithRetry(() => import('./pages/Checkout'), 'Checkout');
const AdminDashboard = lazyWithRetry(() => import('./pages/admin/AdminDashboard'), 'AdminDashboard');
const AdminLogin = lazyWithRetry(() => import('./pages/admin/AdminLogin'), 'AdminLogin');
const AdminProducts = lazyWithRetry(() => import('./pages/admin/AdminProducts'), 'AdminProducts');
const AdminSizes = lazyWithRetry(() => import('./pages/admin/AdminSizes'), 'AdminSizes');
const AdminCategories = lazyWithRetry(() => import('./pages/admin/AdminCategories'), 'AdminCategories');
const AdminBrands = lazyWithRetry(() => import('./pages/admin/AdminBrands'), 'AdminBrands');
const AdminOrders = lazyWithRetry(() => import('./pages/admin/AdminOrders'), 'AdminOrders');
const AdminCustomers = lazyWithRetry(() => import('./pages/admin/AdminCustomers'), 'AdminCustomers');
const AdminAppointments = lazyWithRetry(() => import('./pages/admin/AdminAppointments'), 'AdminAppointments');
const AdminInventory = lazyWithRetry(() => import('./pages/admin/AdminInventory'), 'AdminInventory');
const AdminBilling = lazyWithRetry(() => import('./pages/admin/AdminBilling'), 'AdminBilling');
const AdminPayments = lazyWithRetry(() => import('./pages/admin/AdminPayments'), 'AdminPayments');
const AdminReviews = lazyWithRetry(() => import('./pages/admin/AdminReviews'), 'AdminReviews');
const AdminBlog = lazyWithRetry(() => import('./pages/admin/AdminBlog'), 'AdminBlog');
const AdminEnquiries = lazyWithRetry(() => import('./pages/admin/AdminEnquiries'), 'AdminEnquiries');
const AdminSettings = lazyWithRetry(() => import('./pages/admin/AdminSettings'), 'AdminSettings');
const AdminNotifications = lazyWithRetry(() => import('./pages/admin/AdminNotifications'), 'AdminNotifications');
const AdminVisitors = lazyWithRetry(() => import('./pages/admin/AdminVisitors'), 'AdminVisitors');
import { useVisitorTracker } from './hooks/useVisitorTracker';
import { useFCM } from './hooks/useFCM';

export default function App() {
  const location = useLocation();

  // Initialize Firebase Cloud Messaging Push Notifications
  useFCM();

  // Automatic Anonymous Visitor Tracking on public pages
  useVisitorTracker();

  React.useEffect(() => {
    const isPathAdmin = location.pathname.toLowerCase().startsWith('/admin');
    const manifestEl = document.getElementById('app-manifest') || document.querySelector('link[rel="manifest"]');
    if (manifestEl) {
      manifestEl.setAttribute('href', isPathAdmin ? '/manifest-admin.json' : '/manifest.json');
    }
    if (isPathAdmin) {
      localStorage.setItem('dr_bharathi_pwa_mode', 'admin');
    }
  }, [location.pathname]);

  React.useEffect(() => {
    // Neutralize any body displacement or top margin injected by Google Translate or browser plugins
    const resetBodyShift = () => {
      if (document.body.style.top && document.body.style.top !== '0px') {
        document.body.style.setProperty('top', '0px', 'important');
      }
      if (document.body.style.position === 'relative') {
        document.body.style.setProperty('position', 'static', 'important');
      }
      if (document.documentElement.style.top && document.documentElement.style.top !== '0px') {
        document.documentElement.style.setProperty('top', '0px', 'important');
      }
    };

    resetBodyShift();
    const observer = new MutationObserver(resetBodyShift);
    observer.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });

    return () => observer.disconnect();
  }, []);

  return (
    <ErrorBoundary key={location.pathname}>
      <ScrollToTop />
      <SeoManager />
      <PwaInstallPrompt />
      <React.Suspense fallback={<div className="min-h-[40vh] grid place-items-center text-sm font-semibold text-slate-500" role="status">Loading page…</div>}>
      <Routes>
      {/* Patient & Customer Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:id" element={<ProductDetails />} />
        <Route path="best-sellers" element={<BestSellers />} />
        <Route path="blog" element={<Blog />} />
        <Route path="appointment" element={<Appointment />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="cart" element={<Cart />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route
          path="checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="my-account"
          element={
            <ProtectedRoute>
              <MyAccount />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Admin Auth Route */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin Panel Routes */}
      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="sizes" element={<AdminSizes />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="billing" element={<AdminBilling />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="seo" element={<Navigate to="/admin" replace />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="visitors" element={<AdminVisitors />} />
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
      </React.Suspense>
    </ErrorBoundary>
  );
}
