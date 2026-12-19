import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiArrowUpRight } from "react-icons/fi";

const AUTO_PLAY_MS = 5500;
const EASE = [0.22, 1, 0.36, 1];

const centerVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 36 : -36,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { duration: 0.42, ease: EASE },
  },
  exit: (direction) => ({
    x: direction > 0 ? -36 : 36,
    opacity: 0,
    scale: 0.985,
    transition: { duration: 0.25, ease: EASE },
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

  const hasMultiple = banners.length > 1;
  const currentBanner = banners[currentIndex];
  const prevIndex = (currentIndex - 1 + banners.length) % banners.length;
  const nextIndex = (currentIndex + 1) % banners.length;
  const prevBanner = banners[prevIndex];
  const nextBanner = banners[nextIndex];
  const targetLink = currentBanner.targetLink || "/products";

  return (
    <section
      className="w-full bg-[#FAF7F2] px-3 sm:px-5 lg:px-8 pt-1 pb-3 sm:pb-4 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto">
        {hasMultiple ? (
          <div className="relative flex items-center justify-center gap-2.5 lg:gap-4 md:h-[230px] lg:h-[295px] xl:h-[310px] group">
            {/* Left peeking previous banner */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous banner"
              className="hidden md:block relative flex-1 min-w-[72px] h-[86%] rounded-2xl overflow-hidden border border-[#e8d9c8]/70 shadow-sm cursor-pointer group/prev focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9b6b43]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={`prev-${prevBanner._id || prevIndex}`}
                  src={prevBanner.imageUrl}
                  alt=""
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="w-full h-full object-cover object-right scale-[1.03] transition-transform duration-500 group-hover/prev:scale-100"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-zinc-950/25 group-hover/prev:bg-zinc-950/10 transition-colors" />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 group-hover/prev:bg-zinc-950 text-zinc-900 group-hover/prev:text-white flex items-center justify-center shadow-lg border border-white/80 transition-all duration-300">
                <FiChevronLeft size={18} />
              </span>
            </button>

            {/* Center active banner — full uncropped artwork, snug fit */}
            <div className="relative w-full md:w-auto md:h-full md:max-w-[74%] shrink-0 rounded-2xl sm:rounded-[1.75rem] overflow-hidden border border-[#e8d9c8]/80 shadow-[0_18px_44px_-18px_rgba(62,40,22,0.32)] bg-[#f2ebe1]">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={currentBanner._id || currentIndex}
                  custom={direction}
                  variants={centerVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="w-full md:h-full"
                >
                  <Link
                    to={targetLink}
                    aria-label="View featured offer"
                    className="block w-full md:h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9b6b43] focus-visible:ring-inset"
                  >
                    <img
                      src={currentBanner.imageUrl}
                      alt={currentBanner.title || "Shopnix featured offer"}
                      className="block w-full h-auto md:w-auto md:h-full md:max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.01]"
                    />
                  </Link>
                </motion.div>
              </AnimatePresence>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-white/60 pointer-events-none"
              />
            </div>

            {/* Right peeking next banner */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next banner"
              className="hidden md:block relative flex-1 min-w-[72px] h-[86%] rounded-2xl overflow-hidden border border-[#e8d9c8]/70 shadow-sm cursor-pointer group/next focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9b6b43]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={`next-${nextBanner._id || nextIndex}`}
                  src={nextBanner.imageUrl}
                  alt=""
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="w-full h-full object-cover object-left scale-[1.03] transition-transform duration-500 group-hover/next:scale-100"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-zinc-950/25 group-hover/next:bg-zinc-950/10 transition-colors" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 group-hover/next:bg-zinc-950 text-zinc-900 group-hover/next:text-white flex items-center justify-center shadow-lg border border-white/80 transition-all duration-300">
                <FiChevronRight size={18} />
              </span>
            </button>
          </div>
        ) : (
          <div className="relative rounded-2xl sm:rounded-[1.75rem] overflow-hidden border border-[#e8d9c8]/80 shadow-[0_18px_44px_-18px_rgba(62,40,22,0.28)] bg-[#f2ebe1] group">
            <Link
              to={targetLink}
              aria-label="View featured offer"
              className="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9b6b43] focus-visible:ring-inset"
            >
              <img
                src={currentBanner.imageUrl}
                alt={currentBanner.title || "Shopnix featured offer"}
                className="block w-full h-auto max-h-[340px] object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.01]"
              />
            </Link>
          </div>
        )}

        {/* Clean control bar below the banner so artwork stays unobstructed */}
        <div className="mt-2 sm:mt-2.5 px-1 sm:px-2 flex items-center justify-between gap-4">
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
                    {isActive &&
                      (isPaused ? (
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
                      ))}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2">
            {hasMultiple && (
              <div className="flex md:hidden items-center gap-1">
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
