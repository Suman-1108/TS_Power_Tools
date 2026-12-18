import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type PanInfo,
} from 'framer-motion';
import { Link } from 'react-router-dom';
import { getCategoryDefaultMedia, PUBLIC_ASSETS } from '@/assets';
import { SafeImage } from '@/components/common';
import type { Category } from '@/interfaces';

interface HangingCategoryCardsProps {
  categories: Category[];
  sectionRef: RefObject<HTMLElement | null>;
  isDesktopScrollMode: boolean;
}

interface SlotStyle {
  cordDrop: number;
  tilt: number;
}

const SLOT_STYLES: SlotStyle[] = [
  { cordDrop: 16, tilt: -2.2 },
  { cordDrop: 34, tilt: 1.4 },
  { cordDrop: 14, tilt: -1.3 },
  { cordDrop: 30, tilt: 2.1 },
  { cordDrop: 20, tilt: -1.8 },
];

const CARD_BACKDROPS = [
  'from-[#EAF5EC] via-[#F4FAF5] to-[#DCEFE1]',
  'from-[#F9F1E2] via-[#FCF8EE] to-[#F3E2C4]',
  'from-[#EAF3FA] via-[#F4F9FD] to-[#DCEAF5]',
  'from-[#EDF6EA] via-[#F6FAF4] to-[#DCECD7]',
  'from-[#F6F1EA] via-[#FBF8F3] to-[#EBE0CE]',
];

const GAP_PX = 20;
const REVEAL_LOCK_PROGRESS = 0.36;
const SLIDE_END_PROGRESS = 0.92;

function getVisibleCount(width: number): number {
  if (width >= 1024) return 4;
  if (width >= 768) return 3;
  if (width >= 520) return 2;
  return 1;
}

export function HangingCategoryCards({
  categories,
  sectionRef,
  isDesktopScrollMode,
}: HangingCategoryCardsProps) {
  const shouldReduceMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const didDragRef = useRef(false);
  const activeStepRef = useRef(0);

  const [viewportWidth, setViewportWidth] = useState(1152);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [scrollActiveStep, setScrollActiveStep] = useState(0);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateWidth = () => {
      setViewportWidth(el.clientWidth);
    };
    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleCount = getVisibleCount(viewportWidth);
  const maxIndex = Math.max(0, categories.length - visibleCount);

  const cardWidth =
    viewportWidth > 0
      ? (viewportWidth - GAP_PX * (visibleCount - 1)) / visibleCount
      : 260;
  const stepPx = cardWidth + GAP_PX;
  const maxOffsetPx = maxIndex * stepPx;

  const useScrollDriven =
    isDesktopScrollMode && !shouldReduceMotion && maxIndex > 0;

  // Scroll-driven reveal: enters from right -> glides right-to-left across all categories
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 28,
    mass: 0.35,
  });

  const scrollVelocity = useVelocity(smoothProgress);
  const swayAngle = useTransform(
    scrollVelocity,
    [-1.2, 0, 1.2],
    [3.2, 0, -3.2]
  );

  const entranceOffset = Math.min(Math.round(viewportWidth * 0.7), 820);
  const desktopX = useTransform(
    smoothProgress,
    [0, REVEAL_LOCK_PROGRESS, SLIDE_END_PROGRESS, 1],
    [entranceOffset, 0, -maxOffsetPx, -maxOffsetPx]
  );

  useMotionValueEvent(smoothProgress, 'change', (progress) => {
    if (!useScrollDriven || maxIndex <= 0) return;
    const normalized = Math.min(
      1,
      Math.max(
        0,
        (progress - REVEAL_LOCK_PROGRESS) /
          (SLIDE_END_PROGRESS - REVEAL_LOCK_PROGRESS)
      )
    );
    const nextStep = Math.round(normalized * maxIndex);
    if (nextStep !== activeStepRef.current) {
      activeStepRef.current = nextStep;
      setScrollActiveStep(nextStep);
    }
  });

  const activeIndex = useScrollDriven
    ? Math.min(scrollActiveStep, maxIndex)
    : Math.min(mobileIndex, maxIndex);

  const scrollToStep = useCallback(
    (targetStep: number) => {
      const clampedStep = Math.min(maxIndex, Math.max(0, targetStep));
      if (!useScrollDriven || !sectionRef.current || maxIndex <= 0) {
        setMobileIndex(clampedStep);
        return;
      }

      const rect = sectionRef.current.getBoundingClientRect();
      const sectionTopInDoc = rect.top + window.scrollY;
      const sectionHeight = sectionRef.current.offsetHeight;
      const vh = window.innerHeight;
      const startScrollY = sectionTopInDoc - vh;

      const targetProgress =
        REVEAL_LOCK_PROGRESS +
        (clampedStep / maxIndex) * (SLIDE_END_PROGRESS - REVEAL_LOCK_PROGRESS);

      const targetScrollY = Math.max(
        0,
        startScrollY + targetProgress * sectionHeight
      );
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    },
    [maxIndex, sectionRef, useScrollDriven]
  );

  const handlePrev = useCallback(() => {
    const prev = activeIndex <= 0 ? maxIndex : activeIndex - 1;
    scrollToStep(prev);
  }, [activeIndex, maxIndex, scrollToStep]);

  const handleNext = useCallback(() => {
    const next = activeIndex >= maxIndex ? 0 : activeIndex + 1;
    scrollToStep(next);
  }, [activeIndex, maxIndex, scrollToStep]);

  const handlePanStart = () => {
    didDragRef.current = false;
  };

  const handlePanEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (Math.abs(info.offset.x) > 8) {
      didDragRef.current = true;
    }

    if (info.offset.x < -40 || info.velocity.x < -280) {
      handleNext();
    } else if (info.offset.x > 40 || info.velocity.x > 280) {
      handlePrev();
    }

    window.setTimeout(() => {
      didDragRef.current = false;
    }, 120);
  };

  const mobileTranslateX = -(Math.min(mobileIndex, maxIndex) * stepPx);

  return (
    <div className="relative">
      {/* Slider status & step controls */}
      {maxIndex > 0 && (
        <div className="mb-2.5 flex items-center justify-between gap-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#05271D]/45">
            Showing {activeIndex + 1}–
            {Math.min(categories.length, activeIndex + visibleCount)} of{' '}
            {categories.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous categories"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#073B28]/15 bg-white text-[#073B28] shadow-2xs transition hover:border-[#43B02A] hover:bg-[#073B28] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#43B02A]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next categories"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#073B28]/15 bg-white text-[#073B28] shadow-2xs transition hover:border-[#43B02A] hover:bg-[#073B28] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#43B02A]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Single horizontal display cable track */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[15px] z-0 flex items-center"
        >
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#073B28]/35 bg-white shadow-2xs" />
          <span className="h-[1.5px] flex-1 bg-gradient-to-r from-[#073B28]/25 via-[#073B28]/30 to-[#073B28]/25" />
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#073B28]/35 bg-white shadow-2xs" />
        </div>

        {/* Floating left/right arrows on desktop edges */}
        {maxIndex > 0 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Slide categories left"
              className="absolute -left-3 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-[#073B28]/15 bg-white/95 p-2.5 text-[#073B28] shadow-lg backdrop-blur-xs transition hover:scale-105 hover:border-[#43B02A] hover:bg-[#073B28] hover:text-white lg:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Slide categories right"
              className="absolute -right-3 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-[#073B28]/15 bg-white/95 p-2.5 text-[#073B28] shadow-lg backdrop-blur-xs transition hover:scale-105 hover:border-[#43B02A] hover:bg-[#073B28] hover:text-white lg:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Sliding viewport */}
        <div
          ref={viewportRef}
          className="overflow-hidden px-0.5 pt-2 pb-6 touch-pan-y"
        >
          <motion.div
            className="flex cursor-grab active:cursor-grabbing"
            style={{
              gap: `${GAP_PX}px`,
              x: useScrollDriven ? desktopX : undefined,
            }}
            initial={
              !useScrollDriven && !shouldReduceMotion
                ? { x: 180, opacity: 0 }
                : false
            }
            whileInView={
              !useScrollDriven
                ? { x: mobileTranslateX, opacity: 1 }
                : undefined
            }
            viewport={!useScrollDriven ? { once: true, amount: 0.15 } : undefined}
            animate={
              !useScrollDriven ? { x: mobileTranslateX } : undefined
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 200, damping: 28, mass: 0.9 }
            }
            onPanStart={handlePanStart}
            onPanEnd={handlePanEnd}
          >
            {categories.map((category, index) => {
              const slot = SLOT_STYLES[index % SLOT_STYLES.length];
              const backdropClass =
                CARD_BACKDROPS[index % CARD_BACKDROPS.length];

              const defaultMedia = getCategoryDefaultMedia(
                category.slug || category.name
              );
              const rawUrl = category.imageUrl;
              const isLegacyShowcaseCutout =
                rawUrl === PUBLIC_ASSETS.brushCutterShowcase ||
                rawUrl === PUBLIC_ASSETS.earthAugerShowcase;
              const mediaSrc =
                (!isLegacyShowcaseCutout && rawUrl) || defaultMedia;
              const isVectorGif = Boolean(
                mediaSrc &&
                  (mediaSrc.endsWith('.gif') || (!rawUrl && defaultMedia))
              );

              const badgeNumber = String(index + 1).padStart(2, '0');
              const count =
                typeof category.productCount === 'number'
                  ? category.productCount
                  : null;

              return (
                <div
                  key={category.id}
                  style={{ width: `${cardWidth}px` }}
                  className="relative flex shrink-0 flex-col items-center select-none"
                >
                  {/* Anchor ring gliding along the display wire + vertical lanyard cord */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative flex w-full flex-col items-center"
                    style={{ paddingTop: '7px' }}
                  >
                    <span className="relative z-10 h-2.5 w-2.5 rounded-full border border-[#073B28]/40 bg-white shadow-2xs" />
                    <span
                      className="w-[1.5px] bg-[#073B28]/25"
                      style={{ height: `${slot.cordDrop}px` }}
                    />
                  </div>

                  {/* Outer pendulum wrapper reacts to scroll velocity */}
                  <motion.div
                    style={{
                      transformOrigin: 'top center',
                      rotate: useScrollDriven ? swayAngle : 0,
                    }}
                    className="w-full"
                  >
                    {/* Hanging Badge Card */}
                    <motion.div
                      initial={false}
                      animate={
                        shouldReduceMotion
                          ? { rotate: 0 }
                          : { rotate: slot.tilt }
                      }
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : {
                              rotate: 0,
                              y: -6,
                              scale: 1.015,
                              transition: {
                                type: 'spring',
                                stiffness: 260,
                                damping: 18,
                              },
                            }
                      }
                      style={{ transformOrigin: 'top center' }}
                      className="relative w-full"
                    >
                      {/* Metallic lanyard clasp & ring */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none relative z-10 mx-auto -mb-2.5 flex w-7 flex-col items-center"
                      >
                        <span className="h-2.5 w-3 rounded-t-sm border border-[#073B28]/25 bg-gradient-to-b from-slate-200 to-slate-400 shadow-2xs" />
                        <span className="-mt-0.5 h-2.5 w-4 rounded-full border-2 border-slate-400/80 bg-white/80" />
                      </div>

                      <Link
                        to={`/products?category=${encodeURIComponent(
                          category.slug || category.name
                        )}`}
                        draggable={false}
                        onClickCapture={(e) => {
                          if (didDragRef.current) {
                            e.preventDefault();
                          }
                        }}
                        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white p-3.5 shadow-[0_14px_32px_-12px_rgba(7,59,40,0.16)] transition-shadow duration-300 hover:border-[#43B02A]/60 hover:shadow-[0_22px_42px_-14px_rgba(7,59,40,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#43B02A]"
                      >
                        {/* Shimmer sweep on hover */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-0 transition duration-700 group-hover:translate-x-full group-hover:opacity-100"
                        />

                        {/* Card slot cutout */}
                        <div
                          aria-hidden="true"
                          className="mx-auto mb-2 h-1.5 w-8 rounded-full bg-[#073B28]/12"
                        />

                        {/* Badge micro-header */}
                        <div className="mb-2 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.14em] text-[#05271D]/45">
                          <span className="truncate">RANGE · TS TOOLS</span>
                          <span className="font-mono text-[#073B28]/50">
                            #{badgeNumber}
                          </span>
                        </div>

                        {/* Pastel artwork window */}
                        <div
                          className={`relative aspect-[5/4] w-full overflow-hidden rounded-xl bg-gradient-to-br ${backdropClass}`}
                        >
                          <SafeImage
                            src={mediaSrc}
                            alt={category.name}
                            fallbackLabel={category.name}
                            className={`h-full w-full transition duration-300 group-hover:scale-105 ${
                              isVectorGif
                                ? 'object-contain p-2.5 mix-blend-multiply'
                                : 'object-cover'
                            }`}
                          />
                        </div>

                        {/* Category title & item count */}
                        <div className="mt-2.5 flex-1 px-0.5">
                          <h3 className="font-display text-[15px] font-bold leading-snug text-[#073B28] transition group-hover:text-[#168A3D]">
                            {category.name}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-[#05271D]/55">
                            {count !== null
                              ? `${count} ${count === 1 ? 'product' : 'products'}`
                              : 'Explore equipment'}
                          </p>
                        </div>

                        {/* Divider & bottom action bar */}
                        <div className="mt-2.5 flex items-center justify-between border-t border-[#073B28]/8 px-0.5 pt-2">
                          <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#05271D]/50 transition group-hover:text-[#168A3D]">
                            VIEW PRODUCTS
                          </span>
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#073B28] text-white transition duration-300 group-hover:scale-110 group-hover:bg-[#168A3D]">
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  </motion.div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Pagination dots */}
      {maxIndex > 0 && (
        <div
          className="mt-1 flex items-center justify-center gap-1.5"
          role="tablist"
          aria-label="Category slider pagination"
        >
          {Array.from({ length: maxIndex + 1 }, (_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`dot-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide to position ${idx + 1}`}
                onClick={() => scrollToStep(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-7 bg-[#168A3D]'
                    : 'w-2 bg-[#073B28]/20 hover:bg-[#073B28]/40'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
