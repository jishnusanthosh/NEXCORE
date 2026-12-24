
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Cpu,
  ShoppingCart,
  Heart,
  User,
  Search,
  Menu,
  ChevronDown,
  LogOut,
  Package,
} from "lucide-react";

import { getCart } from "../services/cartService";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [cartCount, setCartCount] = useState(0);

  // Fetch Cart
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const result = await getCart();

        const count = result.cart.items.reduce(
          (total, item) => total + item.quantity,
          0
        );

        setCartCount(count);
      } catch (error) {
        console.log("Cart error:", error);
      }
    };

    const handleCartUpdate = () => {
      if (localStorage.getItem("token")) {
        fetchCart();
      } else {
        setCartCount(0);
      }
    };

    if (localStorage.getItem("token") && user) {
      fetchCart();
    } else {
      setCartCount(0);
    }

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, [location, user]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setCartCount(0);

    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 bg-[#080B12]/90 backdrop-blur-md border-b border-[#263244]/80 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-500 p-[2px] transition-transform duration-300 group-hover:scale-105 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
              <div className="w-full h-full bg-[#080B12] rounded-[10px] flex items-center justify-center">
                <Cpu className="w-6 h-6 text-blue-500 group-hover:text-blue-400 transition-colors duration-300" />
              </div>
            </div>

            <div>
              <span className="font-extrabold text-2xl tracking-wider text-white flex items-center">
                NEX
                <span className="text-blue-500">CORE</span>
              </span>

              <span className="hidden sm:block text-[10px] tracking-widest uppercase text-[#6B7280] font-medium -mt-1">
                Precision Gaming Tech
              </span>
            </div>
          </Link>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search RTX 4090, AM5 CPUs, DDR5, Monitors..."
                className="w-full bg-[#111827]/90 text-white placeholder-[#6B7280] text-sm rounded-lg pl-10 pr-4 py-2.5 border border-blue-500/50 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all duration-300"
              />

              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className="transition-colors duration-300 hover:text-blue-500 text-[#E5E7EB]"
            >
              Home
            </Link>

            <Link
              to="/catalogue"
              className="transition-colors duration-300 hover:text-blue-500 text-[#E5E7EB]"
            >
              Components
            </Link>

            <Link
              to="/catalogue?category=prebuilt-gaming-pc"
              className="text-[#E5E7EB] hover:text-blue-500 transition-colors duration-300"
            >
              Prebuilts
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3">

            {/* Wishlist - Logged-in Users Only */}
            {user && (
              <Link
                to="/wishlist"
                className="relative p-2 text-[#9CA3AF] hover:text-blue-500 hover:bg-[#111827] rounded-lg transition-all duration-300"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>
            )}

            {/* Shopping Cart */}
            <Link
              to="/cart"
              className="relative p-2 text-[#9CA3AF] hover:text-blue-500 hover:bg-[#111827] rounded-lg transition-all duration-300"
              title="Cart"
            >
              <ShoppingCart className="w-5 h-5" />

              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-blue-500 text-white text-[10px] font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Authentication */}
            {user ? (
              <>
                {/* My Orders */}
                <Link
                  to="/orders"
                  className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg border border-[#374151] text-gray-300 hover:border-blue-500 hover:text-blue-400 transition-all duration-300"
                  title="My Orders"
                >
                  <Package className="w-4 h-4" />
                  <span className="text-xs font-semibold">My Orders</span>
                </Link>

                {/* Profile */}
                <Link
                  to="/profile"
                  className="hidden sm:flex items-center gap-2 p-2 rounded-lg border border-[#374151] bg-[#111827] hover:border-blue-500 transition-all duration-300"
                >
                  <div className="w-8 h-8 rounded-md bg-[#1F2937] border border-blue-500/50 flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-500" />
                  </div>

                  <span className="text-sm font-medium text-white max-w-[100px] truncate">
                    {user.name}
                  </span>

                  <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" />
                </Link>

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg border border-[#374151] text-gray-300 hover:border-red-500 hover:text-red-400 transition-all duration-300"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-xs font-semibold">Logout</span>
                </button>
              </>
            ) : (
              <>
                {/* Sign In */}
                <Link
                  to="/login"
                  className="hidden sm:flex items-center gap-2 p-1.5 rounded-lg border border-[#374151] bg-[#111827] hover:border-blue-500 hover:text-blue-500 transition-all duration-300 text-left"
                >
                  <div className="w-7 h-7 rounded-md border border-blue-500/50 bg-[#1F2937] flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-500" />
                  </div>

                  <span className="text-xs font-medium text-[#E5E7EB]">
                    Sign In
                  </span>

                  <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" />
                </Link>

                {/* Register */}
                <Link
                  to="/register"
                  className="hidden sm:inline-flex items-center justify-center px-3 py-2 rounded-lg bg-blue-500 text-white text-xs font-bold hover:bg-blue-600 transition-all duration-300"
                >
                  Register
                </Link>
              </>
            )}

            {/* Mobile Menu */}
            <button
              type="button"
              aria-label="Menu"
              className="lg:hidden p-2 text-blue-500 hover:text-white rounded-lg hover:bg-blue-500 transition-all duration-300"
            >
              <Menu className="w-6 h-6" />
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
