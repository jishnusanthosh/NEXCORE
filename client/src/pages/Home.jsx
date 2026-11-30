
import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';

const Home = () => {
  return (
    <div className="space-y-24 pb-20 bg-dark-950 text-forge-text overflow-hidden">

      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-dark-950 pt-10">

        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-electric-500/20 rounded-full blur-[140px] pointer-events-none" />

        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-cyan/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="absolute inset-0 bg-cyber-grid opacity-30 pointer-events-none" />

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-dark-950 pointer-events-none" />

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

          <div className="mt-8">
            <Link
              to="/pc-builder"
              className="relative flex items-center gap-1.5 px-5 py-3 rounded-lg border border-[#008CFF]/40 bg-[#111827]/70 text-[#008CFF] hover:border-[#00D4FF] hover:text-[#00D4FF] hover:bg-[#008CFF]/10 transition-all duration-300"
            >
              <Wrench className="w-4 h-4" />

              <span className="font-semibold tracking-wide">
                PC Builder
              </span>
            </Link>
          </div>

        </div>
      </section>

    </div>
  );
};

export default Home;
