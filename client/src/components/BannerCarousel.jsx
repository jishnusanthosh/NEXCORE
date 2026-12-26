
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const BannerCarousel = () => {
  const [banners, setBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await axios.get(`${API_URL}/banners`);

        setBanners(response.data.banners || []);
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

  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="relative max-w-7xl mx-auto h-[380px] sm:h-[440px] lg:h-[500px] overflow-hidden rounded-2xl border border-blue-500/20 bg-gray-900">

        <img
          src={currentBanner.image}
          alt={currentBanner.title}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#080B12] via-[#080B12]/85 to-transparent" />

        <div className="relative z-10 flex flex-col justify-center h-full max-w-2xl px-6 sm:px-12 lg:px-16">

          <span className="text-blue-400 text-xs sm:text-sm font-bold uppercase tracking-[0.25em] mb-5">
            NEXCORE Exclusive
          </span>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
            {currentBanner.title}
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              {currentBanner.highlight}
            </span>
          </h2>

          <p className="mt-5 text-gray-300 text-sm sm:text-base leading-relaxed max-w-lg">
            {currentBanner.description}
          </p>

          <Link
            to={currentBanner.buttonLink}
            className="inline-flex items-center gap-3 w-fit mt-8 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all duration-300"
          >
            {currentBanner.buttonText}
            <ArrowRight size={18} />
          </Link>
        </div>

        {banners.length > 1 && (
          <>
            <div className="absolute bottom-6 right-6 z-20 flex gap-3">
              <button
                onClick={prevSlide}
                aria-label="Previous banner"
                className="p-3 rounded-lg border border-white/20 bg-black/50 text-white hover:bg-blue-600 transition"
              >
                <ArrowLeft size={20} />
              </button>

              <button
                onClick={nextSlide}
                aria-label="Next banner"
                className="p-3 rounded-lg border border-white/20 bg-black/50 text-white hover:bg-blue-600 transition"
              >
                <ArrowRight size={20} />
              </button>
            </div>

            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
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
