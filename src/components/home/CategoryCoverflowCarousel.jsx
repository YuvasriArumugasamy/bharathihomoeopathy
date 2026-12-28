import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { getCategoryDisplayImage } from '../../utils/categoryImages';

const CARD_THEMES = [
  {
    className: 'category-arch-k1',
    accent: '#b45309',
    label: 'Classical Remedy'
  },
  {
    className: 'category-arch-k2',
    accent: '#5b21b6',
    label: 'Pure Potency'
  },
  {
    className: 'category-arch-k3',
    accent: '#9f1239',
    label: 'Gentle Care'
  },
  {
    className: 'category-arch-k4',
    accent: '#166534',
    label: 'Botanical Essence'
  },
  {
    className: 'category-arch-k5',
    accent: '#075985',
    label: 'Wellness Blend'
  }
];

export const CategoryCoverflowCarousel = ({ categories = [] }) => {
  const scrollerRef = useRef(null);
  const jumpingRef = useRef(false);
  const rafRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = categories.length;
  const enableEndlessLoop = count >= 4;

  const renderedItems = useMemo(() => {
    if (count === 0) return [];
    const sets = enableEndlessLoop ? [0, 1, 2] : [0];
    return sets.flatMap((setIdx) =>
      categories.map((cat, idx) => ({
        cat,
        originalIdx: idx,
        key: `${setIdx}-${cat.id || cat._id || cat.slug || cat.name || idx}`
      }))
    );
  }, [categories, count, enableEndlessLoop]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || count === 0) return undefined;

    const getCards = () => Array.from(scroller.querySelectorAll('.category-coverflow-card'));

    const getStep = (cards) => {
      if (cards.length >= 2) {
        return Math.max(1, cards[1].offsetLeft - cards[0].offsetLeft);
      }
      return Math.max(1, cards[0]?.offsetWidth || 270);
    };

    const update = () => {
      const cards = getCards();
      if (!cards.length) return;
      const step = getStep(cards);
      const center = scroller.scrollLeft + scroller.clientWidth / 2;

      let closestDist = Infinity;
      let closestIdx = 0;

      cards.forEach((card, i) => {
        const cc = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cc - center);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
        const p = count === 1 ? 0 : Math.max(-1.6, Math.min(1.6, (cc - center) / step));
        const a = Math.min(Math.abs(p), 1);
        card.style.setProperty('--p', p.toFixed(3));
        card.style.setProperty('--abs', a.toFixed(3));
        card.style.zIndex = String(100 - Math.round(Math.abs(p) * 20));
        card.dataset.active = dist < step * 0.45 ? 'true' : 'false';
      });

      setActiveIndex(closestIdx % count);
    };

    const loop = () => {
      if (!enableEndlessLoop || jumpingRef.current) return;
      const cards = getCards();
      if (cards.length < 2) return;
      const step = getStep(cards);
      const w = count * step;
      const x = scroller.scrollLeft;

      if (x < w * 0.5 || x > w * 1.5) {
        jumpingRef.current = true;
        scroller.style.scrollSnapType = 'none';
        scroller.scrollLeft = x < w * 0.5 ? x + w : x - w;
        requestAnimationFrame(() => {
          scroller.style.scrollSnapType = '';
          jumpingRef.current = false;
          update();
        });
      }
    };

    const centerInitialCard = () => {
      const cards = getCards();
      if (!cards.length) return;
      const targetIndex = enableEndlessLoop ? count + Math.floor(count / 2) : Math.floor(count / 2);
      const targetCard = cards[targetIndex] || cards[0];
      if (!targetCard) return;
      const offset = targetCard.offsetLeft - (scroller.clientWidth - targetCard.offsetWidth) / 2;
      scroller.style.scrollSnapType = 'none';
      scroller.scrollLeft = Math.max(0, offset);
      requestAnimationFrame(() => {
        scroller.style.scrollSnapType = '';
        update();
      });
    };

    const onScroll = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        update();
        loop();
      });
    };

    const onWheel = (e) => {
      if (count <= 1) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const atStart = scroller.scrollLeft <= 1;
        const atEnd = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 1;
        if (!enableEndlessLoop && ((e.deltaY < 0 && atStart) || (e.deltaY > 0 && atEnd))) {
          return;
        }
        e.preventDefault();
        scroller.scrollLeft += e.deltaY;
      }
    };

    centerInitialCard();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    scroller.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', update);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      scroller.removeEventListener('scroll', onScroll);
      scroller.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', update);
    };
  }, [count, enableEndlessLoop, renderedItems]);

  const scrollByStep = (direction) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const cards = Array.from(scroller.querySelectorAll('.category-coverflow-card'));
    const step = cards.length >= 2
      ? Math.max(1, cards[1].offsetLeft - cards[0].offsetLeft)
      : 195;
    scroller.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const scrollToOriginalIndex = (targetOriginalIdx) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const cards = Array.from(scroller.querySelectorAll('.category-coverflow-card'));
    const targetCard = enableEndlessLoop
      ? cards[count + targetOriginalIdx]
      : cards[targetOriginalIdx];
    if (!targetCard) return;
    const offset = targetCard.offsetLeft - (scroller.clientWidth - targetCard.offsetWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, offset), behavior: 'smooth' });
  };

  if (count === 0) return null;

  return (
    <div className="relative w-full py-2">
      {/* Navigation Buttons */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            aria-label="Previous category"
            className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/95 hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200/90 shadow-xl shadow-slate-900/10 absolute left-2 lg:left-5 top-1/2 -translate-y-1/2 z-[120] transition-all duration-300 hover:scale-110 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            aria-label="Next category"
            className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/95 hover:bg-slate-900 hover:text-white text-slate-800 border border-slate-200/90 shadow-xl shadow-slate-900/10 absolute right-2 lg:right-5 top-1/2 -translate-y-1/2 z-[120] transition-all duration-300 hover:scale-110 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* 3D Arch Coverflow Scroller */}
      <div ref={scrollerRef} className="category-coverflow-scroller">
        {renderedItems.map(({ cat, originalIdx, key }) => {
          const theme = CARD_THEMES[originalIdx % CARD_THEMES.length];
          const numLabel = String(originalIdx + 1).padStart(2, '0');

          return (
            <Link
              key={key}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className={`category-coverflow-card ${theme.className} group relative flex flex-col justify-between p-3.5 sm:p-4 overflow-hidden select-none`}
            >
              {/* Soft decorative double-hairline arch frame */}
              <div className="category-arch-frame pointer-events-none" />

              {/* Top index + botanical tag */}
              <div className="relative z-10 flex items-center justify-between pt-3 px-2.5">
                <span
                  className="font-serif text-[13px] font-bold tracking-widest opacity-60"
                  style={{ color: 'var(--ink)' }}
                >
                  {numLabel}
                </span>
                <span
                  className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-[0.16em] opacity-75"
                  style={{ color: 'var(--ink)' }}
                >
                  <Sparkles className="w-2.5 h-2.5" />
                  {theme.label}
                </span>
              </div>

              {/* Arched Product Pedestal (white JPEG edges melt cleanly with mix-blend-multiply) */}
              <div className="relative z-10 flex-1 my-2.5 mx-1.5 flex items-center justify-center">
                <div className="category-arch-halo" />
                <div className="relative w-full h-full flex items-center justify-center p-2.5">
                  <img
                    src={getCategoryDisplayImage(cat, originalIdx)}
                    alt={cat.name}
                    className="w-full h-full max-h-[195px] sm:max-h-[225px] object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-105 drop-shadow-[0_14px_18px_rgba(0,0,0,0.14)]"
                    draggable={false}
                  />
                </div>
                {/* Soft pedestal reflection shadow */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-24 h-2.5 rounded-full bg-black/10 blur-md transition-all duration-500 group-hover:w-20 group-hover:opacity-60" />
              </div>

              {/* Editorial Footer */}
              <div className="relative z-10 text-center px-2 pb-2 space-y-2.5">
                <div className="flex items-center justify-center gap-2 opacity-35">
                  <span className="h-px w-6" style={{ background: 'var(--ink)' }} />
                  <span className="w-1.5 h-1.5 rotate-45" style={{ background: 'var(--ink)' }} />
                  <span className="h-px w-6" style={{ background: 'var(--ink)' }} />
                </div>

                <h3
                  className="font-serif text-lg sm:text-[21px] font-bold tracking-wide line-clamp-1 leading-tight"
                  style={{ color: 'var(--ink)' }}
                >
                  {cat.name}
                </h3>

                <div className="flex justify-center">
                  <span
                    className="category-arch-cta inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-extrabold tracking-wider uppercase transition-all duration-300"
                    style={{
                      color: 'var(--ink)',
                      borderColor: 'color-mix(in srgb, var(--ink) 28%, transparent)'
                    }}
                  >
                    <span>Explore</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Pagination Progress Pills */}
      {count > 1 && (
        <div className="flex items-center justify-center gap-2 mt-1">
          {categories.map((cat, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={cat.id || cat._id || idx}
                type="button"
                aria-label={`View ${cat.name}`}
                onClick={() => scrollToOriginalIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'w-8 bg-slate-900'
                    : 'w-2 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CategoryCoverflowCarousel;
