import React, { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { getCategoryDisplayImage } from '../../utils/categoryImages';

const CARD_THEMES = [
  'category-coverflow-k1',
  'category-coverflow-k2',
  'category-coverflow-k3',
  'category-coverflow-k4',
  'category-coverflow-k5'
];

export const CategoryCoverflowCarousel = ({ categories = [] }) => {
  const scrollerRef = useRef(null);
  const jumpingRef = useRef(false);
  const rafRef = useRef(null);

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

      cards.forEach((card) => {
        const cc = card.offsetLeft + card.offsetWidth / 2;
        const p = count === 1 ? 0 : Math.max(-1.6, Math.min(1.6, (cc - center) / step));
        const a = Math.min(Math.abs(p), 1);
        card.style.setProperty('--p', p.toFixed(3));
        card.style.setProperty('--abs', a.toFixed(3));
        card.style.zIndex = String(100 - Math.round(Math.abs(p) * 20));
      });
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
      : 175;
    scroller.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (count === 0) return null;

  return (
    <div className="relative w-full">
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            aria-label="Previous category"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 border border-slate-200/80 shadow-lg absolute left-2 lg:left-4 top-1/2 -translate-y-1/2 z-[120] transition-transform hover:scale-105 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            aria-label="Next category"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 border border-slate-200/80 shadow-lg absolute right-2 lg:right-4 top-1/2 -translate-y-1/2 z-[120] transition-transform hover:scale-105 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      <div ref={scrollerRef} className="category-coverflow-scroller">
        {renderedItems.map(({ cat, originalIdx, key }) => {
          const themeClass = CARD_THEMES[originalIdx % CARD_THEMES.length];
          return (
            <Link
              key={key}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className={`category-coverflow-card ${themeClass} group relative flex flex-col justify-between p-4 sm:p-5 overflow-hidden select-none`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/60 backdrop-blur-xs"
                  style={{ color: 'var(--ink)' }}
                >
                  Category
                </span>
                <span
                  className="w-7 h-7 rounded-full bg-white/60 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-0.5"
                  style={{ color: 'var(--ink)' }}
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="flex-1 my-3 rounded-2xl bg-white/70 backdrop-blur-xs p-3 sm:p-4 flex items-center justify-center overflow-hidden shadow-inner">
                <img
                  src={getCategoryDisplayImage(cat, originalIdx)}
                  alt={cat.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out drop-shadow-sm"
                  draggable={false}
                />
              </div>

              <div className="text-center space-y-0.5 px-1">
                <h3
                  className="text-sm sm:text-base font-black uppercase tracking-wider line-clamp-2 leading-tight"
                  style={{ color: 'var(--ink)' }}
                >
                  {cat.name}
                </h3>
                <p
                  className="text-[11px] font-bold opacity-80"
                  style={{ color: 'var(--ink)' }}
                >
                  Explore Remedies
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryCoverflowCarousel;
