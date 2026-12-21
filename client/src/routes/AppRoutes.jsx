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

import AdminLogin from "../pages/admin/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProducts from "../pages/admin/AdminProducts";
function AppRoutes() {
  return (
    <Routes>
      {/* User Layout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<OTPVerification />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/cart" element={<Cart />} />
        <Route element={<ProtectedRoute />}>
          {/* Customer protected routes will go here */}
        </Route>
      </Route>

      {/* Admin Login */}
      <Route element={<MainLayout />}>
        <Route path="/admin/login" element={<AdminLogin />} />
      </Route>

      {/* Admin Protected Routes */}
      <Route element={<AdminProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
