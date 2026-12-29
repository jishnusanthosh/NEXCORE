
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

        setBanners(
          (response.data.banners || []).filter((banner) => banner.isActive)
        );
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

  if (banners.length === 0) return null;

  const currentBanner = banners[currentIndex];

  const imageUrl = currentBanner.image?.startsWith("http")
    ? currentBanner.image
    : `${SERVER_URL}${currentBanner.image}`;

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  return (
    <section className="px-3 sm:px-6 lg:px-8">
      <div className="relative mx-auto h-[220px] max-w-7xl overflow-hidden rounded-2xl bg-[#080B12] sm:h-[350px] lg:h-[500px]">

        {/* BANNER IMAGE */}
        <img
          key={imageUrl}
          src={imageUrl}
          alt={currentBanner.title}
          className="absolute inset-0 h-full w-full object-contain object-center"
        />

        {/* IMAGE OVERLAY */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080B12] via-[#080B12]/75 to-transparent" />

        {/* BANNER CONTENT */}
        <div className="relative z-10 flex h-full max-w-2xl flex-col justify-center px-4 sm:px-10 lg:px-16">

          {currentBanner.promotionType === "event" &&
            currentBanner.eventName && (
              <div className="mb-2 flex w-fit items-center gap-2 rounded-full bg-blue-500/15 px-2 py-1 text-[10px] font-bold text-cyan-300 sm:mb-3 sm:px-3 sm:py-1.5 sm:text-sm">
                <Sparkles size={13} />
                {currentBanner.eventName}
              </div>
            )}

          {currentBanner.promotionType === "product" &&
            currentBanner.discountPercentage > 0 && (
              <div className="mb-2 flex w-fit items-center gap-2 rounded-lg bg-red-500/15 px-2 py-1 text-[10px] font-bold text-red-300 sm:mb-3 sm:px-3 sm:py-1.5 sm:text-sm">
                <Tag size={13} />
                {currentBanner.discountPercentage}% OFF ON SELECTED PRODUCTS
              </div>
            )}

          <span className="mb-2 text-[9px] font-bold uppercase tracking-widest text-blue-400 sm:mb-4 sm:text-sm">
            NEXCORE EXCLUSIVE
          </span>

          <h2 className="text-lg font-extrabold leading-tight text-white sm:text-4xl lg:text-6xl">
            {currentBanner.title}
            <span className="block bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              {currentBanner.highlight}
            </span>
          </h2>

          <p className="mt-2 max-w-lg text-[10px] leading-relaxed text-gray-300 sm:mt-4 sm:text-base">
            {currentBanner.description}
          </p>

          <Link
            to={currentBanner.buttonLink}
            className="mt-3 inline-flex w-fit items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-blue-500 sm:mt-6 sm:px-6 sm:py-3 sm:text-base"
          >
            {currentBanner.buttonText}
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* SLIDER CONTROLS */}
        {banners.length > 1 && (
          <>
            <div className="absolute bottom-2 right-2 z-20 flex gap-2 sm:bottom-4 sm:right-4">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous banner"
                className="rounded-lg bg-black/50 p-1.5 text-white hover:bg-blue-600 sm:p-3"
              >
                <ArrowLeft size={16} />
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next banner"
                className="rounded-lg bg-black/50 p-1.5 text-white hover:bg-blue-600 sm:p-3"
              >
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2 sm:bottom-6">
              {banners.map((banner, index) => (
                <button
                  key={banner._id}
                  type="button"
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Go to banner ${index + 1}`}
                  className={`h-2 rounded-full ${
                    currentIndex === index
                      ? "w-7 bg-blue-500"
                      : "w-2 bg-white/40"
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
