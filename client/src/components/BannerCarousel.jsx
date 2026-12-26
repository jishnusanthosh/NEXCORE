
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Tag, Sparkles } from "lucide-react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;
const SERVER_URL = API_URL.replace("/api/v1", "");

const BannerCarousel = () => {
  const [banners, setBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await axios.get(`${API_URL}/banners`);

        const activeBanners = (response.data.banners || []).filter(
          (banner) => banner.isActive
        );

        setBanners(activeBanners);
      } catch (error) {
        console.error("Failed to fetch banners:", error);
      }
    };

    fetchBanners();
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [banners.length]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentIndex(
      (prev) => (prev - 1 + banners.length) % banners.length
    );
  };

  if (banners.length === 0) return null;

  const currentBanner = banners[currentIndex];

  const imageUrl = currentBanner.image?.startsWith("http")
    ? currentBanner.image
    : `${SERVER_URL}${currentBanner.image}`;

  const hasDiscount =
    currentBanner.promotionType === "product" &&
    currentBanner.discountPercentage > 0;

  const hasEvent =
    currentBanner.promotionType === "event" &&
    currentBanner.eventName;

  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="relative mx-auto h-[380px] max-w-7xl overflow-hidden rounded-2xl border border-blue-500/20 bg-[#080B12] sm:h-[440px] lg:h-[500px]">

        {/* BACKGROUND IMAGE */}
        <img
          key={imageUrl}
          src={imageUrl}
          alt={currentBanner.title}
          className="absolute inset-0 h-full w-full object-cover opacity-80 transition-opacity duration-700"
          onError={(e) => {
            console.error("Banner image failed to load:", imageUrl);
            e.currentTarget.style.display = "none";
          }}
        />

        {/* IMAGE FADING EFFECT */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080B12] via-[#080B12]/75 to-transparent" />

        <div className="absolute inset-0 bg-gradient-to-t from-[#080B12]/80 via-transparent to-[#080B12]/20" />

        <div className="absolute inset-0 bg-gradient-to-l from-[#080B12]/20 to-transparent" />

        {/* CONTENT */}
        <div className="relative z-10 flex h-full max-w-2xl flex-col justify-center px-6 sm:px-12 lg:px-16">

          {/* EVENT NAME */}
          {hasEvent && (
            <div className="mb-4 flex w-fit items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-300 sm:text-sm">
              <Sparkles size={15} />
              {currentBanner.eventName}
            </div>
          )}

          {/* DISCOUNT BADGE */}
          {hasDiscount && (
            <div className="mb-4 flex w-fit items-center gap-2 rounded-lg border border-red-400/40 bg-red-500/15 px-4 py-2 text-sm font-extrabold text-red-300">
              <Tag size={16} />
              {currentBanner.discountPercentage}% OFF ON SELECTED PRODUCTS
            </div>
          )}

          <span className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-blue-400 sm:text-sm">
            NEXCORE EXCLUSIVE
          </span>

          <h2 className="text-3xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            {currentBanner.title}

            <span className="block bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              {currentBanner.highlight}
            </span>
          </h2>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-gray-300 sm:text-base">
            {currentBanner.description}
          </p>

          <Link
            to={currentBanner.buttonLink}
            className="mt-8 inline-flex w-fit items-center gap-3 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:bg-blue-500 hover:shadow-blue-500/30"
          >
            {currentBanner.buttonText}
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* NAVIGATION */}
        {banners.length > 1 && (
          <>
            <div className="absolute bottom-6 right-6 z-20 flex gap-3">
              <button
                onClick={prevSlide}
                aria-label="Previous banner"
                className="rounded-lg border border-white/20 bg-black/50 p-3 text-white transition hover:bg-blue-600"
              >
                <ArrowLeft size={20} />
              </button>

              <button
                onClick={nextSlide}
                aria-label="Next banner"
                className="rounded-lg border border-white/20 bg-black/50 p-3 text-white transition hover:bg-blue-600"
              >
                <ArrowRight size={20} />
              </button>
            </div>

            {/* INDICATORS */}
            <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-2">
              {banners.map((banner, index) => (
                <button
                  key={banner._id}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Go to banner ${index + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentIndex === index
                      ? "w-8 bg-blue-500"
                      : "w-2 bg-white/40 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default BannerCarousel;
