import { Link } from "react-router-dom";
import {
  Wrench,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

import CategorySection from "../components/CategorySection";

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
          2. SHOP BY CATEGORY
      ======================================== */}
      <CategorySection />


      {/* ========================================
          3. FEATURED PRODUCTS
          We will add this section next.
      ======================================== */}


      {/* ========================================
          4. GAMING CONSOLES
          We will add this section later.
      ======================================== */}


      {/* ========================================
          5. MONITORS & PERIPHERALS
          We will add this section later.
      ======================================== */}


      {/* ========================================
          6. PC BUILDER SPOTLIGHT
      ======================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 sm:p-10">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

            {/* Left Content */}
            <div className="space-y-6">

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-blue-500/10 text-blue-500 border border-blue-500/30 text-xs font-bold uppercase tracking-wider">
                <Wrench className="w-4 h-4" />
                PC Builder
              </div>

              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
                  Build Your Custom
                  <span className="block text-blue-500 mt-1">
                    Gaming PC
                  </span>
                </h2>

                <p className="mt-4 text-sm sm:text-base text-gray-400 leading-relaxed max-w-lg">
                  Choose your components and create your perfect gaming setup.
                  Our compatibility system helps ensure your selected hardware
                  works together.
                </p>
              </div>

              {/* Compatibility Features */}
              <div className="space-y-4">

                {[
                  "CPU and motherboard socket compatibility",
                  "DDR4 and DDR5 memory compatibility",
                  "GPU and cabinet clearance checking",
                  "Power supply wattage calculation",
                ].map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-3 text-sm text-gray-300"
                  >
                    <CheckCircle className="w-4 h-4 text-blue-500 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}

              </div>

              {/* Builder Button */}
              <div className="pt-2">
                <Link
                  to="/pc-builder"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors duration-200"
                >
                  Start Building
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </div>


            {/* Right Compatibility Panel */}
            <div className="bg-[#080B12] border border-gray-800 rounded-lg p-5 sm:p-6">

              <div className="flex items-center justify-between gap-3 pb-4 border-b border-gray-800">

                <div>
                  <h3 className="text-sm font-bold text-white">
                    Component Compatibility
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Selected hardware overview
                  </p>
                </div>

                <span className="px-2 py-1 text-[10px] font-bold rounded bg-green-500/10 text-green-400 border border-green-500/20">
                  COMPATIBLE
                </span>

              </div>

              {/* Example Components */}
              <div className="space-y-3 mt-4">

                {[
                  { name: "CPU", model: "Intel Core i9-14900K" },
                  { name: "Motherboard", model: "ASUS ROG Z790" },
                  { name: "Graphics Card", model: "RTX 4090 24GB" },
                  { name: "Memory", model: "DDR5 RAM" },
                ].map((component) => (

                  <div
                    key={component.name}
                    className="flex items-center justify-between gap-3 p-3 bg-[#111827] border border-gray-800 rounded-md hover:border-blue-500/50 transition-colors duration-200"
                  >

                    <div className="min-w-0">
                      <p className="text-[11px] text-gray-500 uppercase tracking-wide">
                        {component.name}
                      </p>

                      <p className="text-sm text-gray-200 mt-1 truncate">
                        {component.model}
                      </p>
                    </div>

                    <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />

                  </div>

                ))}

              </div>

              {/* Power Information */}
              <div className="mt-4 p-4 rounded-md bg-[#111827] border border-gray-800">

                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400">
                    Estimated Power Consumption
                  </span>

                  <span className="text-sm font-bold text-blue-500">
                    720W
                  </span>
                </div>

                <div className="w-full h-1.5 bg-gray-800 rounded-full mt-3 overflow-hidden">
                  <div className="h-full w-[72%] bg-blue-500 rounded-full" />
                </div>

                <p className="text-[10px] text-gray-500 mt-2">
                  Example configuration · 1000W recommended PSU
                </p>

              </div>

            </div>

          </div>
        </div>
      </section>

    </main>
  );
};

export default Home;
