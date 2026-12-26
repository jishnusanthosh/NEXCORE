
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Pause, Play, ArrowLeft } from "lucide-react";

function NotFound() {
  const [held, setHeld] = useState(false);
  const [searchText, setSearchText] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchText.trim()) return;

    navigate(`/catalogue?search=${encodeURIComponent(searchText.trim())}`);
  };

  return (
    <section
      className={`relative flex min-h-[85vh] w-full items-center justify-center overflow-hidden bg-[#080B12] px-5 py-16 text-white ${
        held ? "[&_*]:!animate-none" : ""
      }`}
    >
      <style>{`
        @keyframes orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes drawRing {
          to { stroke-dashoffset: 0; }
        }

        @keyframes rise {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .nf-orbit {
          transform-origin: 60px 70px;
          animation: orbit 9s linear infinite;
        }

        .nf-ring {
          stroke-dasharray: 260;
          stroke-dashoffset: 260;
          animation: drawRing 1.5s 0.2s ease forwards;
        }

        .nf-rise {
          animation: rise 0.8s ease backwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .nf-orbit,
          .nf-ring,
          .nf-rise {
            animation: none;
          }

          .nf-ring {
            stroke-dashoffset: 0;
          }
        }
      `}</style>

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -bottom-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#008CFF]/10 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(#00D4FF 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">

        {/* 404 Illustration */}
        <div className="nf-rise mb-10 flex items-center justify-center text-[clamp(110px,25vw,230px)] font-black leading-[0.8] tracking-[-0.08em]">

          <span className="text-white">4</span>

          {/* Animated zero */}
          <span className="mx-2 inline-block h-[0.82em] w-[0.72em]">
            <svg
              viewBox="0 0 120 140"
              className="h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <ellipse
                cx="60"
                cy="70"
                rx="56"
                ry="66"
                fill="none"
                stroke="#263548"
                strokeWidth="1.5"
                strokeDasharray="3 6"
              />

              <ellipse
                className="nf-ring"
                cx="60"
                cy="70"
                rx="34"
                ry="46"
                fill="none"
                stroke="#00D4FF"
                strokeWidth="13"
                strokeLinecap="round"
              />

              <g className="nf-orbit">
                <circle
                  cx="60"
                  cy="4"
                  r="8"
                  fill="#FFFFFF"
                />
                <circle
                  cx="60"
                  cy="4"
                  r="12"
                  fill="#00D4FF"
                  opacity="0.15"
                />
              </g>
            </svg>
          </span>

          <span className="text-white">4</span>
        </div>

        {/* Heading */}
        <h1 className="nf-rise text-3xl font-bold tracking-tight sm:text-5xl">
          This page took a wrong turn.
        </h1>

        <p className="nf-rise mt-5 max-w-xl text-base leading-7 text-gray-400 sm:text-lg">
          Looks like this page doesn't exist or may have been moved.
          Don't worry, let's get you back to your next experience.
        </p>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="nf-rise mt-9 flex w-full max-w-lg items-center gap-2 rounded-xl border border-gray-700 bg-[#111827] p-2 transition focus-within:border-[#00D4FF]"
        >
          <Search className="ml-3 h-5 w-5 shrink-0 text-gray-400" />

          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search NEXCORE products..."
            className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-white outline-none placeholder:text-gray-500"
          />

          <button
            type="submit"
            className="rounded-lg bg-[#008CFF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#00A6FF]"
          >
            Search
          </button>
        </form>

        {/* Navigation buttons */}
        <div className="nf-rise mt-7 flex flex-wrap justify-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg bg-[#008CFF] px-6 py-3.5 font-semibold text-white transition hover:bg-[#00A6FF]"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          <Link
            to="/catalogue"
            className="rounded-lg border border-gray-700 px-6 py-3.5 font-semibold text-gray-200 transition hover:border-[#00D4FF] hover:bg-[#111827]"
          >
            Explore Products
          </Link>
        </div>

        {/* Popular links */}
        <div className="nf-rise mt-14">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
            Explore NEXCORE
          </p>

          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-4">
            <Link
              to="/"
              className="text-sm text-gray-400 underline decoration-gray-700 underline-offset-4 transition hover:text-[#00D4FF]"
            >
              Home
            </Link>

            <Link
              to="/catalogue"
              className="text-sm text-gray-400 underline decoration-gray-700 underline-offset-4 transition hover:text-[#00D4FF]"
            >
              Catalogue
            </Link>

            <Link
              to="/login"
              className="text-sm text-gray-400 underline decoration-gray-700 underline-offset-4 transition hover:text-[#00D4FF]"
            >
              My Account
            </Link>
          </nav>
        </div>
      </div>

      {/* Animation pause button */}
      <button
        type="button"
        onClick={() => setHeld((previous) => !previous)}
        aria-label={held ? "Play animation" : "Pause animation"}
        className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-700 bg-[#111827] text-gray-300 transition hover:border-[#00D4FF] hover:text-[#00D4FF]"
      >
        {held ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </section>
  );
}

export default NotFound;
