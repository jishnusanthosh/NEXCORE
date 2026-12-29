
import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-[#263244] bg-[#080B12] text-gray-400">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand Section */}
          <div>
            <Link to="/" className="mb-5 flex items-center gap-2">
              <span className="text-2xl font-bold tracking-wide text-white">
                NEX<span className="text-blue-500">CORE</span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7">
              Powering your next experience. Build your dream gaming PC with
              premium components and gaming accessories.
            </p>

            <div className="mt-5 flex gap-5 text-sm font-medium">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-blue-500"
              >
                Facebook
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-blue-500"
              >
                Instagram
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 font-semibold text-white">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="transition hover:text-blue-500">
                  Home
                </Link>
              </li>

              <li>
                <Link
                  to="/catalogue"
                  className="transition hover:text-blue-500"
                >
                  Catalogue
                </Link>
              </li>

              <li>
                <Link
                  to="/pc-builder"
                  className="transition hover:text-blue-500"
                >
                  PC Builder
                </Link>
              </li>

              <li>
                <Link
                  to="/ai-assistant"
                  className="transition hover:text-blue-500"
                >
                  AI Assistant
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-5 font-semibold text-white">
              Categories
            </h3>

            <ul className="space-y-3 text-sm">
              {["CPU", "GPU", "RAM", "Motherboard", "Gaming Laptop"].map(
                (category) => (
                  <li key={category}>
                    <Link
                      to={`/catalogue?category=${encodeURIComponent(category)}`}
                      className="transition hover:text-blue-500"
                    >
                      {category}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 font-semibold text-white">
              Contact Us
            </h3>

            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Mail
                  size={18}
                  className="mt-0.5 shrink-0 text-blue-500"
                />
                <span>support@nexcore.com</span>
              </li>

              <li className="flex items-start gap-3">
                <Phone
                  size={18}
                  className="mt-0.5 shrink-0 text-blue-500"
                />
                <span>+91 98765 43210</span>
              </li>

              <li className="flex items-start gap-3">
                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-blue-500"
                />
                <span>Kerala, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#263244] pt-6 text-center text-sm sm:flex-row sm:text-left">

          {/* Copyright and Developer Credit */}
          <div className="space-y-2">
            <p>
              © {new Date().getFullYear()} NEXCORE. All rights reserved.
            </p>

            <p className="text-xs text-gray-500">
              Designed & Developed by{" "}
              <span className="font-semibold text-blue-500">
                Jishnu Santhosh
              </span>
            </p>
          </div>

          {/* Legal Links */}
          <div className="flex flex-wrap justify-center gap-5">
            <Link
              to="/privacy-policy"
              className="transition hover:text-blue-500"
            >
              Privacy Policy
            </Link>

            <Link
              to="/terms"
              className="transition hover:text-blue-500"
            >
              Terms & Conditions
            </Link>

            <a
              href="#top"
              className="flex items-center gap-1 transition hover:text-blue-500"
            >
              Back to top
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
