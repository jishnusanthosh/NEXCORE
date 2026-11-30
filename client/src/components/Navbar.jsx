import React from "react";
import { Link } from "react-router-dom";
import {
  Cpu,
  ShoppingCart,
  Heart,
  User,
  Search,
  Menu,
  Wrench,
  ChevronDown,
} from "lucide-react";

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 bg-[#080B12]/90 backdrop-blur-md border-b border-[#263244]/80 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#008CFF] to-[#00D4FF] p-[2px] transition-transform duration-300 group-hover:scale-105 shadow-[0_0_20px_rgba(0,140,255,0.3)]">
              <div className="w-full h-full bg-[#080B12] rounded-[10px] flex items-center justify-center">
                <Cpu className="w-6 h-6 text-[#00D4FF] group-hover:text-[#008CFF]  duration-300" />
              </div>
            </div>

            <div>
              <span className="font-extrabold text-2xl tracking-wider text-white flex items-center">
                RIG
                <span className="text-[#00D4FF] ">FORGE</span>
              </span>

              <span className="hidden sm:block text-[10px] tracking-widest uppercase text-[#6B7280] font-medium -mt-1">
                Precision Gaming Tech
              </span>
            </div>
          </Link>

          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search RTX 4090, AM5 CPUs, DDR5, Monitors..."
                className="w-full bg-[#111827]/90 text-white placeholder-[#6B7280] text-sm rounded-lg pl-10 pr-4 py-2.5 border border-[#374151] focus:border-[#00D4FF] focus:outline-none focus:ring-1 focus:ring-[#00D4FF] transition-all duration-300"
              />

              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Navigation Links - Desktop */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className="transition-colors duration-300 hover:text-[#00D4FF] text-[#E5E7EB]"
            >
              Home
            </Link>

            {/* PC Builder Spotlight */}
           

            <Link
              to="/catalogue"
              className="transition-colors duration-300 hover:text-[#00D4FF] text-[#E5E7EB]"
            >
              Components
            </Link>

            <Link
              to="/catalogue?category=prebuilt-gaming-pc"
              className="text-[#E5E7EB] hover:text-[#00D4FF] transition-colors duration-300"
            >
              Prebuilts
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3">
            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative p-2 text-[#9CA3AF] hover:text-[#00D4FF] hover:bg-[#111827] rounded-lg transition-all duration-300"
              title="Wishlist"
            >
              <Heart className="w-5 h-5 transition-transform duration-300 hover:scale-110" />
            </Link>

            {/* Shopping Cart */}
            <Link
              to="/cart"
              className="relative p-2 text-[#9CA3AF] hover:text-[#00D4FF] hover:bg-[#111827] rounded-lg transition-all duration-300"
              title="Cart"
            >
              <ShoppingCart className="w-5 h-5 transition-transform duration-300 hover:scale-110" />
            </Link>

            {/* Sign In */}
            <Link
              to="/login"
              className="hidden sm:flex items-center gap-2 p-1.5 rounded-lg border border-[#374151] bg-[#111827] hover:border-[#008CFF] hover:shadow-[0_0_15px_rgba(0,140,255,0.25)] transition-all duration-300 text-left"
            >
              <div className="w-7 h-7 rounded-md border border-[#008CFF]/50 bg-[#1F2937] flex items-center justify-center">
                <User className="w-4 h-4 text-[#00D4FF]" />
              </div>

              <span className="text-xs font-medium text-[#E5E7EB]">
                Sign In
              </span>

              <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" />
            </Link>

            {/* Register */}
            <Link
              to="/register"
              className="hidden sm:inline-flex items-center justify-center px-3 py-2 rounded-lg bg-gradient-to-r from-[#008CFF] to-[#00D4FF] text-white text-xs font-bold  hover:brightness-110 hover:-translate-y-0.5 transition-all duration-300"
            >
              Register
            </Link>

            {/* Mobile Menu Icon - Design Only */}
            <button
              type="button"
              aria-label="Menu"
              className="lg:hidden p-2 text-[#9CA3AF] hover:text-white rounded-lg hover:bg-[#111827] transition-all duration-300"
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
