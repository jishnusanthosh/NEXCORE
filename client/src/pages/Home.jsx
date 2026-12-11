
import { Link } from "react-router-dom";
import {
  Wrench,
  ArrowRight,
  MessageCircle,
} from "lucide-react";

import CategorySection from "../components/CategorySection";
import FeaturedProducts from "../components/FeaturedProducts";

const Home = () => {
  return (
    <main className="space-y-24 pb-20 bg-dark-950 text-forge-text overflow-hidden">

      {/* ========================================
          1. HERO SECTION
      ======================================== */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-dark-950 pt-10">

        {/* Background Effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-electric-500/20 rounded-full blur-[140px] pointer-events-none" />

        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-cyan/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="absolute inset-0 bg-cyber-grid opacity-30 pointer-events-none" />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-dark-950 pointer-events-none" />

        {/* Hero Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center text-center">

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-500/10 border border-electric-500/40 text-neon-cyan text-xs font-bold mb-6 shadow-[0_0_25px_rgba(0,140,255,0.15)] hover:bg-electric-500/20 hover:border-neon-cyan/60 transition-all duration-300">
            <span>Next-Generation Custom PC Architecture</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-heading font-extrabold text-white tracking-tight leading-tight max-w-5xl">
            FORGE YOUR ULTIMATE
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan via-electric-400 to-blue-500">
              GAMING BATTLESTATION
            </span>
          </h1>

          {/* Hero Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">

            <Link
              to="/pc-builder"
              className="relative flex items-center gap-1.5 px-5 py-3 rounded-lg border border-blue-500/40 bg-[#111827]/70 text-blue-500 hover:border-blue-500 hover:text-blue-400 hover:bg-blue-500/10 transition-all duration-300"
            >
              <Wrench className="w-4 h-4" />
              <span className="font-semibold tracking-wide">
                PC Builder
              </span>
            </Link>

            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white transition-all duration-300"
            >
              <span>Explore Hardware</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

          </div>

          {/* Hero Statistics */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl pt-8 border-t border-gray-800">

            <div className="group text-center p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
              <div className="font-bold text-2xl sm:text-3xl text-white group-hover:text-blue-500 transition-colors duration-300">
                100%
              </div>
              <div className="text-xs text-gray-400 uppercase tracking-wider mt-2">
                Rule Compatibility
              </div>
            </div>

            <div className="group text-center p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
              <div className="font-bold text-2xl sm:text-3xl text-blue-500">
                24-Hour
              </div>
              <div className="text-xs text-gray-400 uppercase tracking-wider mt-2">
                Stress QC & Bench
              </div>
            </div>

            <div className="group text-center p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
              <div className="font-bold text-2xl sm:text-3xl text-white group-hover:text-blue-500 transition-colors duration-300">
                3 Years
              </div>
              <div className="text-xs text-gray-400 uppercase tracking-wider mt-2">
                Full Rig Warranty
              </div>
            </div>

            <div className="group text-center p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
              <div className="font-bold text-2xl sm:text-3xl text-blue-500">
                Zero
              </div>
              <div className="text-xs text-gray-400 uppercase tracking-wider mt-2">
                Shipping Fee &gt; ₹50K
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ========================================
          2. CATEGORY SECTION
      ======================================== */}
      <CategorySection />

      {/* ========================================
          3. FEATURED PRODUCTS
      ======================================== */}
      <FeaturedProducts />

      {/* ========================================
          4. FLOATING AI ASSISTANT
      ======================================== */}
      {/* FLOATING AI ASSISTANT */}
<Link
  to="/ai-assistant"
  aria-label="Open AI Assistant"
  className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full border border-[#263244] bg-[#111827] px-5 py-3 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:border-blue-500 hover:bg-[#1F2937]"
>
  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600">
    <MessageCircle size={22} />
  </span>

  <span className="text-left">
    <span className="block text-sm font-bold">
      AI Assistant
    </span>
    <span className="block text-xs text-gray-400">
      Find your perfect PC
    </span>
  </span>
</Link>

    </main>
  );
};

export default Home;
