import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiArrowUpRight } from "react-icons/fi";

const AUTO_PLAY_MS = 5500;
const EASE = [0.22, 1, 0.36, 1];

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? "8%" : "-8%",
    opacity: 0,
    scale: 1.02,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { duration: 0.65, ease: EASE },
  },
  exit: (direction) => ({
    x: direction > 0 ? "-8%" : "8%",
    opacity: 0,
    scale: 0.99,
    transition: { duration: 0.5, ease: EASE },
  }),
};

export default function AnnouncementBanner() {
  const [banners, setBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await axios.get(
          import.meta.env.VITE_BACKEND_URL + "/api/banner",
        );

        const data = Array.isArray(response.data)
          ? response.data
          : [response.data];

        setBanners(data.filter((banner) => banner && banner.isActive));
      } catch (error) {
        console.log("No active banners found.", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBanners();
  }, []);

  const handleNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  }, [banners.length]);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  }, [banners.length]);

  const goToSlide = (index) => {
    if (index === currentIndex) return;
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;

    const timer = setInterval(handleNext, AUTO_PLAY_MS);
    return () => clearInterval(timer);
  }, [banners.length, isPaused, currentIndex, handleNext]);

  if (isLoading || banners.length === 0) return null;

  const currentBanner = banners[currentIndex];
  const hasMultiple = banners.length > 1;
  const targetLink = currentBanner.targetLink || "/products";

  return (
    <section
      className="w-full bg-[#FAF7F2] px-3 sm:px-5 lg:px-8 pt-2 pb-5 sm:pb-7"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto">
        {/* Banner Frame */}
        <div className="relative rounded-2xl sm:rounded-[2rem] overflow-hidden bg-[#f2ebe1] border border-[#e8d9c8]/80 shadow-[0_18px_50px_-22px_rgba(62,40,22,0.28)] group">
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.55/1] min-h-[180px] max-h-[460px] overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="sync">
              <motion.div
                key={currentBanner._id || currentIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute inset-0"
              >
                {/* Ambient blurred backdrop matching the banner palette */}
                <img
                  src={currentBanner.imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-55 select-none pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#f6efe6]/30 pointer-events-none"
                />

                {/* Full uncropped banner artwork */}
                <Link
                  to={targetLink}
                  aria-label="View featured offer"
                  className="relative z-10 flex items-center justify-center w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9b6b43] focus-visible:ring-inset"
                >
                  <img
                    src={currentBanner.imageUrl}
                    alt={currentBanner.title || "Shopnix featured offer"}
                    className="w-full h-full object-contain object-center transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                  />
                </Link>
              </motion.div>
            </AnimatePresence>

            {/* Subtle top hairline highlight */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-white/60 pointer-events-none z-20"
            />

            {/* Floating prev / next controls */}
            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous banner"
                  className="hidden sm:flex absolute left-3 lg:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 items-center justify-center rounded-full bg-white/85 hover:bg-zinc-950 text-zinc-900 hover:text-white backdrop-blur-md border border-[#e8d9c8]/90 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.2)] transition-all duration-300 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:scale-105 cursor-pointer"
                >
                  <FiChevronLeft size={20} />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next banner"
                  className="hidden sm:flex absolute right-3 lg:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 lg:w-11 lg:h-11 items-center justify-center rounded-full bg-white/85 hover:bg-zinc-950 text-zinc-900 hover:text-white backdrop-blur-md border border-[#e8d9c8]/90 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.2)] transition-all duration-300 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:scale-105 cursor-pointer"
                >
                  <FiChevronRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Clean control bar below the banner so artwork stays unobstructed */}
        <div className="mt-3 sm:mt-3.5 px-1 sm:px-2 flex items-center justify-between gap-4">
          {hasMultiple ? (
            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.18em] text-zinc-400 tabular-nums select-none">
              <span className="text-[#9b6b43]">
                {String(currentIndex + 1).padStart(2, "0")}
              </span>
              <span className="w-4 h-px bg-zinc-300" />
              <span>{String(banners.length).padStart(2, "0")}</span>
            </div>
          ) : (
            <div className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#9b6b43]">
              Featured Offer
            </div>
          )}

          {hasMultiple && (
            <div
              className="flex items-center gap-1.5 sm:gap-2"
              role="tablist"
              aria-label="Banner slides"
            >
              {banners.map((banner, index) => {
                const isActive = currentIndex === index;
                return (
                  <button
                    key={banner._id || index}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Go to banner ${index + 1}`}
                    onClick={() => goToSlide(index)}
                    className={`relative h-1.5 sm:h-2 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-10 sm:w-14 bg-[#e4d5c4]"
                        : "w-2 sm:w-2.5 bg-zinc-300/90 hover:bg-[#c9a98b]"
                    }`}
                  >
                    {isActive && (
                      isPaused ? (
                        <span className="absolute inset-0 rounded-full bg-[#9b6b43]/70" />
                      ) : (
                        <motion.span
                          key={currentIndex}
                          className="absolute inset-0 origin-left rounded-full bg-[#9b6b43]"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: AUTO_PLAY_MS / 1000,
                            ease: "linear",
                          }}
                        />
                      )
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2">
            {hasMultiple && (
              <div className="flex sm:hidden items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous banner"
                  className="w-7 h-7 rounded-full bg-white border border-[#e8d9c8] flex items-center justify-center text-zinc-700"
                >
                  <FiChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next banner"
                  className="w-7 h-7 rounded-full bg-white border border-[#e8d9c8] flex items-center justify-center text-zinc-700"
                >
                  <FiChevronRight size={14} />
                </button>
              </div>
            )}

            <Link
              to={targetLink}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-bold tracking-wide text-zinc-600 hover:text-[#9b6b43] transition-colors group/link"
            >
              Explore Offer
              <FiArrowUpRight
                size={14}
                className="transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
