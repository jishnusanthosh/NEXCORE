
import { Link } from "react-router-dom";
import { Wrench, ArrowRight } from "lucide-react";

import CategorySection from "../components/CategorySection";
import FeaturedProducts from "../components/FeaturedProducts";
import BannerCarousel from "../components/BannerCarousel";
import AIChatButton from "../components/ai/AIChatButton";

const Home = () => {
  return (
    <main className="space-y-0 pb-8 bg-dark-950 text-forge-text overflow-hidden lg:space-y-24 lg:pb-20">

      {/* HERO SECTION */}
      <section className="relative flex items-center justify-center overflow-hidden bg-dark-950 pt-4 pb-4 sm:pt-10 sm:pb-12 lg:min-h-[85vh] lg:pt-10">

        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-electric-500/20 rounded-full blur-[140px] pointer-events-none" />

        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-cyan/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="absolute inset-0 bg-cyber-grid opacity-30 pointer-events-none" />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-dark-950 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-10 lg:py-16 flex flex-col items-center text-center">

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-500/10 border border-electric-500/40 text-neon-cyan text-xs font-bold mb-4 sm:mb-6">
            <span>Next-Generation Custom PC Architecture</span>
          </div>

          <h1 className="text-3xl sm:text-6xl lg:text-7xl font-heading font-extrabold text-white tracking-tight leading-tight max-w-5xl">
            FORGE YOUR ULTIMATE
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0B1F45] via-[#1D4ED8] to-[#0EA5E9]">
              GAMING BATTLESTATION
            </span>
          </h1>

          <div className="mt-5 sm:mt-8 flex flex-wrap items-center justify-center gap-4">

            <Link
              to="/pc-builder"
              className="flex items-center gap-1.5 px-5 py-3 rounded-lg border border-blue-500/40 bg-[#111827]/70 text-blue-500 hover:border-blue-500 hover:text-blue-400 hover:bg-blue-500/10 transition-all duration-300"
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

          <div className="mt-8 sm:mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 w-full max-w-4xl pt-5 sm:pt-8 border-t border-gray-800">

            <div className="group text-center p-3 sm:p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
              <div className="font-bold text-xl sm:text-3xl text-white">
                100%
              </div>
              <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider mt-2">
                Rule Compatibility
              </div>
            </div>

            <div className="group text-center p-3 sm:p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
              <div className="font-bold text-xl sm:text-3xl text-blue-500">
                24-Hour
              </div>
              <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider mt-2">
                Stress QC & Bench
              </div>
            </div>

            <div className="group text-center p-3 sm:p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
              <div className="font-bold text-xl sm:text-3xl text-white">
                3 Years
              </div>
              <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider mt-2">
                Full Rig Warranty
              </div>
            </div>

            <div className="group text-center p-3 sm:p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300">
              <div className="font-bold text-xl sm:text-3xl text-blue-500">
                Zero
              </div>
              <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider mt-2">
                Shipping Fee &gt; ₹50K
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* PROMOTIONAL BANNERS */}
      <BannerCarousel />

      {/* CATEGORY SECTION */}
      <CategorySection />

      {/* FEATURED PRODUCTS */}
      <FeaturedProducts />

      {/* FLOATING AI ASSISTANT */}
      <AIChatButton />

    </main>
  );
};

export default Home;
