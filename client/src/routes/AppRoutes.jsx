
import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";

import ProtectedRoute from "../components/protectedRoute";
import AdminProtectedRoute from "../components/admin/AdminProtectedRoute";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import OTPVerification from "../pages/OTPVerification";
import ProductDetails from "../pages/ProductDetails";
import Catalogue from "../pages/Catalogue";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Profile from "../pages/Profile";
import Wishlist from "../pages/Wishlist";
import Orders from "../pages/Orders";
import NotFound from "../pages/NotFound";
import PCBuilder from "../pages/PCBuilder";



import AdminLogin from "../pages/admin/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProducts from "../pages/admin/AdminProducts";
import AdminOrders from "../pages/admin/AdminOrders";
import AdminPayments from "../pages/admin/AdminPayments";
import AdminCustomers from "../pages/admin/AdminCustomers";
import AdminAnalytics from "../pages/admin/AdminAnalytics";
import AdminReturns from "../pages/admin/AdminReturns";
import AdminBanners from "../pages/admin/AdminBanners";

function AppRoutes() {
  return (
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
          <Route path="/admin/banners" element={<AdminBanners />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/customers" element={<AdminCustomers />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/returns" element={<AdminReturns />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
