
import { Link } from "react-router-dom";
import { Cpu } from "lucide-react";

function Navbar() {
  return (
    <nav className="w-full bg-[#111827] border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <Cpu className="w-8 h-8 text-[#008CFF]" />

          <span className="text-2xl font-bold text-white">
            RIG<span className="text-[#008CFF]">FORGE</span>
          </span>
        </Link>

        {/* Navigation */}
        <div className="hidden md:flex items-center gap-8 text-gray-300">
          <Link to="/" className="hover:text-[#00D4FF] transition">
            Home
          </Link>

          <Link to="/catalogue" className="hover:text-[#00D4FF] transition">
            Components
          </Link>

          <Link to="/pc-builder" className="hover:text-[#00D4FF] transition">
            PC Builder
          </Link>

          <Link to="/prebuilts" className="hover:text-[#00D4FF] transition">
            Prebuilt PCs
          </Link>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;