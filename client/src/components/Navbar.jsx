
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ShoppingCart,
  Heart,
  Package,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { getCart } from "../services/cartService";

const Navbar = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) return null;

    try {
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

  const [cartCount, setCartCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isLoggedIn = Boolean(user && localStorage.getItem("token"));

  useEffect(() => {
    let ignore = false;
    let checking = false;

    const updateUser = () => {
      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");

      if (!token || !savedUser) {
        setUser(null);
        setCartCount(0);
        return;
      }

      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
        setCartCount(0);
      }
    };

    const handleAuthExpired = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setUser(null);
      setCartCount(0);
      setIsMobileMenuOpen(false);

      navigate("/login", { replace: true });
    };

    const loadCart = async () => {
      if (checking || !localStorage.getItem("token")) {
        if (!localStorage.getItem("token")) {
          setCartCount(0);
        }
        return;
      }

      checking = true;

      try {
        const result = await getCart();

        if (ignore) return;

        const items = result?.cart?.items || [];

        const count = items.reduce(
          (total, item) => total + item.quantity,
          0
        );

        setCartCount(count);
      } catch (error) {
        if (ignore) return;

        setCartCount(0);

        const status = error.response?.status;
        const responseData = error.response?.data;

        const message = (
          responseData?.message ||
          responseData?.error ||
          ""
        ).toLowerCase();

        const isBlocked =
          responseData?.blocked === true ||
          responseData?.isBlocked === true ||
          responseData?.code === "USER_BLOCKED" ||
          message.includes("blocked");

        if (status === 401 || (status === 403 && isBlocked)) {
          window.dispatchEvent(new Event("authExpired"));
        }

        console.error("Cart/account check failed:", error.message);
      } finally {
        checking = false;
      }
    };

    const handleAuthUpdate = () => {
      updateUser();
      loadCart();
    };

    const handleCartUpdate = () => {
      loadCart();
    };

    const handleWindowFocus = () => {
      loadCart();
    };

    window.addEventListener("authUpdated", handleAuthUpdate);
    window.addEventListener("cartUpdated", handleCartUpdate);
    window.addEventListener("authExpired", handleAuthExpired);
    window.addEventListener("focus", handleWindowFocus);

    updateUser();
    loadCart();

    // Check the customer's account through the protected cart API.
    const accountCheckInterval = setInterval(() => {
      loadCart();
    }, 10000);

    return () => {
      ignore = true;

      clearInterval(accountCheckInterval);

      window.removeEventListener("authUpdated", handleAuthUpdate);
      window.removeEventListener("cartUpdated", handleCartUpdate);
      window.removeEventListener("authExpired", handleAuthExpired);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [navigate]);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setCartCount(0);
    closeMobileMenu();

    window.dispatchEvent(new Event("authUpdated"));

    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 bg-[#080B12]/95 backdrop-blur-md border-b border-[#263244]/80 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8">
        <div className="flex items-center justify-between min-h-16 sm:min-h-20 gap-2 sm:gap-4">
          {/* Logo */}
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-2 sm:gap-3 group flex-shrink-0"
          >
            <img
              src="/favicon.svg"
              alt="NEXCORE Logo"
              className="hidden lg:block w-11 h-11 rounded-xl object-contain transition-transform duration-300 group-hover:scale-105"
            />

            <div>
              <span className="font-extrabold text-xl sm:text-2xl tracking-wide sm:tracking-wider text-white flex items-center">
                NEX<span className="text-blue-500">CORE</span>
              </span>

              <span className="hidden sm:block text-[9px] sm:text-[10px] tracking-widest uppercase text-[#6B7280] font-medium -mt-1">
                Precision Gaming Tech
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] font-medium whitespace-nowrap">
            <Link to="/" className="text-[#E5E7EB] hover:text-blue-500 transition-colors duration-300">
              Home
            </Link>

            <Link to="/catalogue" className="text-[#E5E7EB] hover:text-blue-500 transition-colors duration-300">
              Products
            </Link>

            <Link to="/pc-builder" className="text-[#E5E7EB] hover:text-blue-500 transition-colors duration-300">
              PC Builder
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* Wishlist */}
            {isLoggedIn && (
              <Link
                to="/wishlist"
                className="hidden lg:flex p-2 text-[#9CA3AF] hover:text-blue-500 hover:bg-[#111827] rounded-lg transition-all duration-300"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>
            )}

            {/* Desktop Cart */}
            {isLoggedIn && (
              <Link
                to="/cart"
                onClick={closeMobileMenu}
                className="hidden lg:flex relative items-center justify-center p-2 sm:p-2.5 text-[#9CA3AF] hover:text-blue-500 hover:bg-[#111827] rounded-lg transition-all duration-300"
                title="Cart"
                aria-label={`Shopping cart, ${cartCount} items`}
              >
                <ShoppingCart className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />

                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-blue-500 text-white text-[10px] font-bold">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Desktop Authentication */}
            {isLoggedIn ? (
              <>
                <Link
                  to="/orders"
                  className="hidden sm:flex items-center gap-2 px-2 sm:px-3 py-2 rounded-lg border border-[#374151] text-gray-300 hover:border-blue-500 hover:text-blue-400 transition-all duration-300"
                >
                  <Package className="w-4 h-4" />
                  <span className="text-xs font-semibold">My Orders</span>
                </Link>

                <Link
                  to="/profile"
                  className="hidden sm:flex items-center gap-2 p-2 rounded-lg border border-[#374151] bg-[#111827] hover:border-blue-500 transition-all duration-300"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#1F2937] border border-blue-500/50 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-blue-500" />
                  </div>

                  <span className="hidden md:block text-sm font-medium text-white max-w-[100px] truncate">
                    {user.name || "My Profile"}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden sm:flex items-center gap-2 px-2 sm:px-3 py-2 rounded-lg border border-[#374151] text-gray-300 hover:border-red-500 hover:text-red-400 transition-all duration-300"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden md:inline text-xs font-semibold">
                    Logout
                  </span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:flex items-center gap-2 p-1.5 rounded-lg border border-[#374151] bg-[#111827] hover:border-blue-500 hover:text-blue-500 transition-all duration-300"
                >
                  <div className="w-7 h-7 rounded-md border border-blue-500/50 bg-[#1F2937] flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-500" />
                  </div>

                  <span className="text-xs font-medium text-[#E5E7EB]">
                    Sign In
                  </span>
                </Link>

                <Link
                  to="/register"
                  className="hidden sm:inline-flex items-center justify-center px-2 sm:px-3 py-2 rounded-lg bg-blue-500 text-white text-xs font-bold hover:bg-blue-600 transition-all duration-300"
                >
                  Register
                </Link>
              </>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden flex items-center justify-center p-2 text-blue-500 hover:text-white rounded-lg hover:bg-blue-500 transition-all duration-300"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile and Tablet Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-[#263244] py-4 space-y-2">
            <Link to="/" onClick={closeMobileMenu} className="block px-4 py-3 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-[#111827] transition-all">
              Home
            </Link>

            <Link to="/catalogue" onClick={closeMobileMenu} className="block px-4 py-3 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-[#111827] transition-all">
              Products
            </Link>

            <Link to="/pc-builder" onClick={closeMobileMenu} className="block px-4 py-3 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-[#111827] transition-all">
              PC Builder
            </Link>

            {isLoggedIn ? (
              <>
                <div className="border-t border-[#263244] my-3" />

                <Link
                  to="/cart"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-[#111827] transition-all"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Cart

                  {cartCount > 0 && (
                    <span className="ml-auto px-2 py-1 rounded-full bg-blue-500 text-white text-xs font-bold">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </Link>

                <Link to="/wishlist" onClick={closeMobileMenu} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-[#111827] transition-all">
                  <Heart className="w-5 h-5" />
                  Wishlist
                </Link>

                <Link to="/orders" onClick={closeMobileMenu} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-[#111827] transition-all">
                  <Package className="w-5 h-5" />
                  My Orders
                </Link>

                <Link to="/profile" onClick={closeMobileMenu} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-[#111827] transition-all">
                  <User className="w-5 h-5" />
                  {user.name || "My Profile"}
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-all text-left"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="border-t border-[#263244] my-3" />

                <Link to="/login" onClick={closeMobileMenu} className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:text-blue-400 hover:bg-[#111827] transition-all">
                  <User className="w-5 h-5" />
                  Sign In
                </Link>

                <Link to="/register" onClick={closeMobileMenu} className="block mx-4 mt-2 px-4 py-3 rounded-lg bg-blue-500 text-white text-center font-semibold hover:bg-blue-600 transition-all">
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
