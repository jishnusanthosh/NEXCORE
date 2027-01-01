
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";

import ProtectedRoute from "../components/protectedRoute";
import AdminProtectedRoute from "../components/admin/AdminProtectedRoute";
import VisitorTracker from "../components/VisitorTracker";

// User Pages
const Home = lazy(() => import("../pages/Home"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const OTPVerification = lazy(() => import("../pages/OTPVerification"));
const ProductDetails = lazy(() => import("../pages/ProductDetails"));
const Catalogue = lazy(() => import("../pages/Catalogue"));
const Cart = lazy(() => import("../pages/Cart"));
const Checkout = lazy(() => import("../pages/Checkout"));
const Profile = lazy(() => import("../pages/Profile"));
const Wishlist = lazy(() => import("../pages/Wishlist"));
const Orders = lazy(() => import("../pages/Orders"));
const NotFound = lazy(() => import("../pages/NotFound"));
const PCBuilder = lazy(() => import("../pages/PCBuilder"));

// Admin Pages
const AdminLogin = lazy(() => import("../pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminProducts = lazy(() => import("../pages/admin/AdminProducts"));
const AdminCategories = lazy(() => import("../pages/admin/AdminCategories"));
const AdminOrders = lazy(() => import("../pages/admin/AdminOrders"));
const AdminPayments = lazy(() => import("../pages/admin/AdminPayments"));
const AdminCustomers = lazy(() => import("../pages/admin/AdminCustomers"));
const AdminAnalytics = lazy(() => import("../pages/admin/AdminAnalytics"));
const AdminReturns = lazy(() => import("../pages/admin/AdminReturns"));
const AdminBanners = lazy(() => import("../pages/admin/AdminBanners"));

// Loading Component
const PageLoader = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#080B12]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-[#263244] border-t-blue-500 rounded-full animate-spin" />

        <p className="text-sm text-gray-400">
          Loading page...
        </p>
      </div>
    </div>
  );
};

function AppRoutes() {
  return (
    <>
      {/* Track all website visitors and page views */}
      <VisitorTracker />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* USER LAYOUT */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<OTPVerification />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/catalogue" element={<Catalogue />} />
            <Route path="/pc-builder" element={<PCBuilder />} />

            {/* PROTECTED USER ROUTES */}
            <Route element={<ProtectedRoute />}>
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/orders" element={<Orders />} />
            </Route>

            {/* 404 PAGE */}
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* ADMIN LOGIN */}
          <Route element={<MainLayout />}>
            <Route path="/admin/login" element={<AdminLogin />} />
          </Route>

          {/* ADMIN PROTECTED ROUTES */}
          <Route element={<AdminProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/products" element={<AdminProducts />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
              <Route path="/admin/banners" element={<AdminBanners />} />
              <Route path="/admin/orders" element={<AdminOrders />} />
              <Route path="/admin/payments" element={<AdminPayments />} />
              <Route path="/admin/customers" element={<AdminCustomers />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
              <Route path="/admin/returns" element={<AdminReturns />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRoutes;
