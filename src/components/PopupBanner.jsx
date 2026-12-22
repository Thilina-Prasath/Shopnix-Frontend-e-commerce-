import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";

const EASE = [0.22, 1, 0.36, 1];

export default function PopupBanner({ onClose }) {
  const [banners, setBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(true);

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

  const handleCloseCurrent = useCallback(() => {
    if (currentIndex < banners.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsOpen(false);
    }
  }, [currentIndex, banners.length]);

  const handleDismissAll = useCallback(() => {
    setIsOpen(false);
    onClose?.();
  }, [onClose]);

  const shouldShow = !isLoading && banners.length > 0 && isOpen;

  useEffect(() => {
    if (!shouldShow) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        handleCloseCurrent();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [shouldShow, handleCloseCurrent]);

  const currentBanner = banners[currentIndex];
  const targetLink = currentBanner?.targetLink || "/products";

  return (
    <AnimatePresence onExitComplete={() => onClose?.()}>
      {shouldShow && (
        <motion.div
          key="banner-popup-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          onClick={handleCloseCurrent}
          role="dialog"
          aria-modal="true"
          aria-label="Featured Offers"
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl flex flex-col"
          >
            {/* Top close bar with clear 'X' button outside the banner artwork */}
            <div className="flex items-center justify-end mb-2.5 sm:mb-3">
              <button
                type="button"
                onClick={handleCloseCurrent}
                aria-label={
                  currentIndex < banners.length - 1
                    ? "Close banner and show next offer"
                    : "Close banner popup"
                }
                className="w-10 h-10 rounded-full bg-white text-zinc-900 hover:bg-[#9b6b43] hover:text-white border border-[#e8d9c8] shadow-[0_10px_28px_-6px_rgba(0,0,0,0.35)] flex items-center justify-center transition-all duration-300 hover:rotate-90 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9b6b43]"
              >
                <FiX size={20} strokeWidth={2.5} />
              </button>
            </div>

            {/* Banner image card — closes current and loads next on dismiss */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBanner._id || currentIndex}
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -12 }}
                transition={{ duration: 0.28, ease: EASE }}
                className="relative rounded-2xl sm:rounded-[1.75rem] overflow-hidden bg-[#f2ebe1] border border-white/60 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.55)]"
              >
                <Link
                  to={targetLink}
                  onClick={handleDismissAll}
                  aria-label="View featured offer"
                  className="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9b6b43] focus-visible:ring-inset"
                >
                  <img
                    src={currentBanner.imageUrl}
                    alt={currentBanner.title || "Shopnix featured offer"}
                    className="block w-full h-auto max-h-[75vh] object-contain mx-auto"
                  />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
