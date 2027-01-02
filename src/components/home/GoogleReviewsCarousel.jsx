import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const reviewImageModules = import.meta.glob('../../assets/review/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default'
});

export const GoogleReviewsCarousel = () => {
  const scrollerRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const reviewImages = useMemo(() => {
    return Object.entries(reviewImageModules)
      .sort(([pathA], [pathB]) => pathA.localeCompare(pathB))
      .map(([path, src], idx) => ({
        id: path,
        src,
        alt: `Patient Google Review ${idx + 1}`
      }));
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % reviewImages.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + reviewImages.length) % reviewImages.length
        );
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, reviewImages.length]);

  const scrollByCard = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const firstCard = el.querySelector('[data-review-card]');
    const step = firstCard ? firstCard.getBoundingClientRect().width + 20 : 320;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (reviewImages.length === 0) return null;

  return (
    <section className="w-full py-6 sm:py-10 bg-gradient-to-b from-[#f8fcf9] to-[#f4faf7]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row matching reference: eyebrow + bold title on left, circular arrows on right */}
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="space-y-1.5">
            <span className="block text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#0f9d76]">
              Customer Reviews
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl lg:text-[42px] font-black text-[#0f3d3e] tracking-tight leading-tight">
              Real stories, real care
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Previous reviews"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white hover:bg-[#0f3d3e] text-slate-700 hover:text-white border border-slate-200/90 shadow-sm flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Next reviews"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white hover:bg-[#0f3d3e] text-slate-700 hover:text-white border border-slate-200/90 shadow-sm flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Review Screenshot Cards */}
      <div className="max-w-[1440px] mx-auto pl-4 sm:pl-6 lg:pl-8">
        <div
          ref={scrollerRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto pb-6 pt-1 pr-6 snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {reviewImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              data-review-card
              onClick={() => setSelectedIndex(idx)}
              title="Click to view full review"
              className="group relative shrink-0 w-[265px] sm:w-[295px] lg:w-[315px] h-[360px] sm:h-[400px] lg:h-[430px] rounded-2xl bg-white border border-slate-200/80 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.12)] hover:shadow-[0_18px_38px_-12px_rgba(15,61,62,0.22)] hover:-translate-y-1 transition-all duration-300 overflow-hidden snap-start cursor-pointer text-left p-2"
            >
              <div className="w-full h-full rounded-xl overflow-hidden bg-white">
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  draggable={false}
                  className="w-full h-full object-contain object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal for full-size review reading (portaled to body) */}
      {selectedIndex !== null && reviewImages[selectedIndex] && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Review Preview"
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-[9999] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Close preview"
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 text-slate-900 hover:bg-white shadow-lg flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex((selectedIndex - 1 + reviewImages.length) % reviewImages.length);
            }}
            aria-label="Previous review"
            className="absolute left-3 sm:left-6 z-10 w-10 h-10 rounded-full bg-white/95 text-slate-900 hover:bg-white shadow-lg flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full max-h-[85vh] rounded-2xl bg-white p-2 sm:p-3 shadow-2xl overflow-hidden flex items-center justify-center"
          >
            <img
              src={reviewImages[selectedIndex].src}
              alt={reviewImages[selectedIndex].alt}
              className="max-w-full max-h-[80vh] object-contain rounded-xl"
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex((selectedIndex + 1) % reviewImages.length);
            }}
            aria-label="Next review"
            className="absolute right-3 sm:right-6 z-10 w-10 h-10 rounded-full bg-white/95 text-slate-900 hover:bg-white shadow-lg flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>,
        document.body
      )}
    </section>
  );
};

export default GoogleReviewsCarousel;
