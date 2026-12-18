import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
} from 'lucide-react';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getHeroFrameUrl, HERO_SEQUENCE_CONFIG, PUBLIC_ASSETS } from '@/assets';
import { CORE_BRANDS } from '@/config/constants';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { getProductWhatsAppUrl } from '@/utils/whatsapp';

const SHOWCASE_HIGHLIGHTS = [
  {
    name: 'Heavy-Duty Brush Cutter',
    subtitle: 'High-torque 2-stroke / 4-stroke field & estate clearing.',
    category: 'Brush Cutter',
    badge: 'In Stock',
    specTag: 'Kanyakumari',
    brandCount: '6 Brands',
    image: PUBLIC_ASSETS.brushCutterShowcase,
  },
  {
    name: 'NIKKO Earth Auger (NJEA44F-63P)',
    subtitle: '63cc high-torque auger for effortless plantation pit digging.',
    category: 'Earth Auger',
    badge: 'In Stock',
    specTag: 'Field Support',
    brandCount: 'NIKKO Japan',
    image: PUBLIC_ASSETS.earthAugerShowcase,
  },
] as const;

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawWidth = canvasWidth;
  let drawHeight = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawHeight = canvasWidth / imgRatio;
    offsetY = (canvasHeight - drawHeight) / 2;
  } else {
    drawWidth = canvasHeight * imgRatio;
    offsetX = (canvasWidth - drawWidth) / 2;
  }

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

export function HeroScrollSequence() {
  const { contactInfo, websiteSettings } = useSiteSettings();
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>(
    Array.from({ length: HERO_SEQUENCE_CONFIG.frameCount }, () => null)
  );
  const currentFrameRef = useRef<number>(0);

  const [isFirstFrameReady, setIsFirstFrameReady] = useState(false);
  const [activeShowcaseIdx, setActiveShowcaseIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 768px)').matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    mass: 0.25,
  });

  // 1. Background fades from dark cinema backdrop -> pure studio white
  const whiteBgOpacity = useTransform(smoothProgress, [0.22, 0.34], [0, 1]);

  // 2. Video container morphs: full-bleed (0..0.24) -> left card (0.34..0.50) -> drops center & dissolves (0.50..0.62)
  const boxTop = useTransform(
    smoothProgress,
    [0.24, 0.35, 0.50, 0.62],
    isDesktop ? ['0%', '10%', '10%', '58%'] : ['0%', '3%', '3%', '58%']
  );
  const boxLeft = useTransform(
    smoothProgress,
    [0.24, 0.35, 0.50, 0.62],
    isDesktop ? ['0%', '4%', '4%', '33%'] : ['0%', '4%', '4%', '15%']
  );
  const boxWidth = useTransform(
    smoothProgress,
    [0.24, 0.35, 0.50, 0.62],
    isDesktop ? ['100%', '46%', '46%', '34%'] : ['100%', '92%', '92%', '70%']
  );
  const boxHeight = useTransform(
    smoothProgress,
    [0.24, 0.35, 0.50, 0.62],
    isDesktop ? ['100%', '64%', '64%', '30%'] : ['100%', '40%', '40%', '26%']
  );
  const boxRadius = useTransform(smoothProgress, [0.24, 0.35], [0, 24]);
  const videoBoxOpacity = useTransform(smoothProgress, [0.54, 0.62], [1, 0]);

  // 3. Stage 1 overlays (0..0.25)
  const stage1Opacity = useTransform(smoothProgress, [0, 0.18, 0.26], [1, 1, 0]);
  const stage1BlurVal = useTransform(smoothProgress, [0.18, 0.26], [0, 8]);
  const stage1Filter = useMotionTemplate`blur(${stage1BlurVal}px)`;
  const stage1PointerEvents = useTransform(smoothProgress, (v) =>
    v > 0.25 ? 'none' : 'auto'
  );

  // 4. Stage 2 split editorial copy & brand strip (0.31..0.54)
  const stage2Opacity = useTransform(
    smoothProgress,
    [0.30, 0.38, 0.48, 0.55],
    [0, 1, 1, 0]
  );
  const stage2Y = useTransform(
    smoothProgress,
    [0.30, 0.38, 0.48, 0.55],
    [22, 0, 0, -16]
  );
  const stage2BlurVal = useTransform(
    smoothProgress,
    [0.30, 0.38, 0.48, 0.55],
    [10, 0, 0, 8]
  );
  const stage2Filter = useMotionTemplate`blur(${stage2BlurVal}px)`;
  const stage2PointerEvents = useTransform(smoothProgress, (v) =>
    v >= 0.32 && v <= 0.52 ? 'auto' : 'none'
  );

  // 5. Stage 3 centered statement (0.58..0.77)
  const stage3TextOpacity = useTransform(
    smoothProgress,
    [0.57, 0.64, 0.72, 0.78],
    [0, 1, 1, 0]
  );
  const stage3TextY = useTransform(
    smoothProgress,
    [0.57, 0.64, 0.72, 0.78],
    [22, 0, 0, -20]
  );
  const stage3BlurVal = useTransform(
    smoothProgress,
    [0.57, 0.64, 0.72, 0.78],
    [10, 0, 0, 8]
  );
  const stage3Filter = useMotionTemplate`blur(${stage3BlurVal}px)`;

  // 6. Isolated Machine Centerpiece: emerges bottom-center (0.57..0.64) -> rises to center-stage (0.76..0.86)
  const machineOpacity = useTransform(smoothProgress, [0.56, 0.63], [0, 1]);
  const machineTop = useTransform(
    smoothProgress,
    [0.56, 0.74, 0.86],
    isDesktop ? ['58%', '56%', '14%'] : ['56%', '54%', '16%']
  );
  const machineScale = useTransform(
    smoothProgress,
    [0.56, 0.74, 0.86],
    isDesktop ? [0.68, 0.72, 1.05] : [0.78, 0.82, 1.02]
  );

  // Flanking subtle side silhouettes in Stage 3 (fade out smoothly when main machine rises in Stage 4)
  const sideMachinesOpacity = useTransform(
    smoothProgress,
    [0.58, 0.64, 0.73, 0.80],
    [0, 0.38, 0.38, 0]
  );
  const sideLeftX = useTransform(smoothProgress, [0.58, 0.80], ['-4%', '-26%']);
  const sideRightX = useTransform(smoothProgress, [0.58, 0.80], ['4%', '26%']);

  // 7. Stage 4 bottom Bento showcase cards (0.83..1.00)
  const bentoOpacity = useTransform(smoothProgress, [0.82, 0.90], [0, 1]);
  const bentoY = useTransform(smoothProgress, [0.82, 0.90], [28, 0]);
  const bentoPointerEvents = useTransform(smoothProgress, (v) =>
    v >= 0.83 ? 'auto' : 'none'
  );

  const renderFrameIndex = useCallback((targetIdx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frames = framesRef.current;
    let img = frames[targetIdx];

    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < frames.length; offset += 1) {
        const left = targetIdx - offset;
        const right = targetIdx + offset;
        if (left >= 0 && frames[left]?.complete && frames[left]!.naturalWidth > 0) {
          img = frames[left];
          break;
        }
        if (
          right < frames.length &&
          frames[right]?.complete &&
          frames[right]!.naturalWidth > 0
        ) {
          img = frames[right];
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    drawImageCover(ctx, img, width, height);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const total = HERO_SEQUENCE_CONFIG.frameCount;

    const loadSingleFrame = (zeroBasedIndex: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.src = getHeroFrameUrl(zeroBasedIndex + 1);
        img.onload = () => {
          if (cancelled) {
            resolve();
            return;
          }
          framesRef.current[zeroBasedIndex] = img;
          if (zeroBasedIndex === 0) {
            setIsFirstFrameReady(true);
            renderFrameIndex(0);
          }
          resolve();
        };
        img.onerror = () => resolve();
      });

    const preloadAll = async () => {
      await loadSingleFrame(0);
      if (cancelled || prefersReducedMotion) return;

      const order: number[] = [];
      const seen = new Set<number>([0]);
      for (let i = 8; i < total; i += 8) {
        order.push(i);
        seen.add(i);
      }
      for (let i = 1; i < total; i += 1) {
        if (!seen.has(i)) order.push(i);
      }

      const concurrency = 6;
      let cursor = 0;
      const worker = async () => {
        while (cursor < order.length && !cancelled) {
          const nextIdx = order[cursor];
          cursor += 1;
          await loadSingleFrame(nextIdx);
        }
      };

      await Promise.all(
        Array.from({ length: concurrency }, () => worker())
      );
    };

    void preloadAll();

    return () => {
      cancelled = true;
    };
  }, [prefersReducedMotion, renderFrameIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new ResizeObserver(() => {
      renderFrameIndex(currentFrameRef.current);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [renderFrameIndex]);

  // Scrub cutting-machine video across 0.00 -> 0.56 so all 228 frames play smoothly before machine reveal
  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (prefersReducedMotion) return;
    const videoProgress = Math.min(1, Math.max(0, latest / 0.56));
    const maxIndex = HERO_SEQUENCE_CONFIG.frameCount - 1;
    const target = Math.min(
      maxIndex,
      Math.max(0, Math.round(videoProgress * maxIndex))
    );
    if (target !== currentFrameRef.current) {
      currentFrameRef.current = target;
      window.requestAnimationFrame(() => renderFrameIndex(target));
    }
  });

  const activeShowcase = SHOWCASE_HIGHLIGHTS[activeShowcaseIdx];

  if (prefersReducedMotion) {
    return (
      <section className="bg-white py-10">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-6">
            <img
              src={PUBLIC_ASSETS.brushCutterShowcase}
              alt="T.S Power Tools Brush Cutter"
              className="mx-auto max-h-80 w-auto object-contain"
            />
          </div>
          <div className="md:col-span-6">
            <h1 className="font-display text-3xl font-extrabold text-[#05271D] sm:text-4xl">
              {websiteSettings.heroHeading}
            </h1>
            <p className="mt-4 text-base text-[#05271D]/75">
              {websiteSettings.heroSubheading}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-5 py-3 text-sm font-bold text-white"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[#073B28]/20 px-5 py-3 text-sm font-bold text-[#073B28]"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      aria-label="T.S Power Tools scroll showcase"
      className="relative h-[500vh] bg-[#0A0D0B]"
    >
      <div className="sticky top-[6.2rem] h-[calc(100vh-6.2rem)] min-h-[540px] w-full overflow-hidden lg:top-[6.8rem] lg:h-[calc(100vh-6.8rem)]">
        {/* Background transition layer: Dark -> Crisp White */}
        <motion.div
          style={{ opacity: whiteBgOpacity }}
          className="pointer-events-none absolute inset-0 bg-white"
        />

        {/* Cutting-Machine Video Frame Container (Stages 1 -> 2 -> 3 dissolve) */}
        <motion.div
          style={{
            top: boxTop,
            left: boxLeft,
            width: boxWidth,
            height: boxHeight,
            borderRadius: boxRadius,
            opacity: videoBoxOpacity,
          }}
          className="absolute z-10 overflow-hidden bg-black shadow-2xl"
        >
          <canvas
            ref={canvasRef}
            className={`h-full w-full transition-opacity duration-500 ${
              isFirstFrameReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </motion.div>

        {/* Stage 1: Minimal Overlays on Full-Bleed Cutting Machine Frame */}
        <motion.div
          style={{
            opacity: stage1Opacity,
            filter: stage1Filter,
            pointerEvents: stage1PointerEvents,
          }}
          className="absolute inset-0 z-20 mx-auto flex max-w-7xl flex-col justify-between px-4 py-8 sm:px-6 lg:px-8"
        >
          <div className="my-auto max-w-xs sm:max-w-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <MapPin className="h-3.5 w-3.5 text-[#43B02A]" />
              Kanyakumari, Tamil Nadu
            </span>
            <p className="mt-3 text-sm font-medium leading-relaxed text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:text-base">
              The power you need, on your land. Genuine machinery, stocked spares
              — built to perform.
            </p>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-white/90 drop-shadow-sm">
              <span>Scroll</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#C69A48]" />
            </div>

            <span className="hidden font-display text-4xl font-bold tracking-tight text-white/25 select-none md:inline-block lg:text-6xl">
              Powering
            </span>

            <div className="text-right font-display leading-[0.95] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.75)]">
              <span className="block text-2xl font-bold sm:text-4xl">
                T.S Power
              </span>
              <span className="block text-2xl font-bold text-[#C69A48] sm:text-4xl">
                Tools
              </span>
            </div>
          </div>
        </motion.div>

        {/* Stage 2: Clean White Split Editorial Copy */}
        <motion.div
          style={{
            opacity: stage2Opacity,
            y: stage2Y,
            filter: stage2Filter,
            pointerEvents: stage2PointerEvents,
          }}
          className="absolute inset-x-4 top-[46%] z-20 flex flex-col justify-center md:inset-x-auto md:top-[10%] md:right-[4%] md:h-[64%] md:w-[44%]"
        >
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#168A3D]">
            Est. {websiteSettings.establishedDate}
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold leading-[1.15] tracking-tight text-[#05271D] sm:text-3xl lg:text-[2.55rem]">
            It&apos;s not just a tool. It&apos;s how you power your land —
            genuine, durable, ready.
          </h2>
          <p className="mt-3 hidden text-sm leading-relaxed text-[#05271D]/70 sm:block">
            {websiteSettings.heroSubheading}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#05271D]"
            >
              <span>Explore Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-5 py-2.5 text-sm font-bold text-[#073B28] transition hover:bg-[#073B28]/10"
            >
              <Phone className="h-4 w-4 text-[#168A3D]" />
              <span>Contact Us</span>
            </Link>
          </div>
        </motion.div>

        {/* Stage 2 Brand Strip */}
        <motion.div
          style={{ opacity: stage2Opacity }}
          className="pointer-events-none absolute inset-x-0 bottom-4 z-20 hidden border-t border-[#073B28]/10 pt-3 md:block"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs font-semibold tracking-wider text-[#05271D]/45 uppercase">
            {CORE_BRANDS.map((brand) => (
              <span key={brand}>{brand}</span>
            ))}
          </div>
        </motion.div>

        {/* Stage 3: Centered Editorial Statement above Emerging Machine */}
        <motion.div
          style={{
            opacity: stage3TextOpacity,
            y: stage3TextY,
            filter: stage3Filter,
          }}
          className="pointer-events-none absolute inset-x-0 top-[14%] z-20 mx-auto max-w-2xl px-6 text-center sm:top-[18%]"
        >
          <p className="font-display text-2xl font-semibold leading-snug tracking-tight text-[#05271D] sm:text-4xl">
            A curated range, built for the field: Chain Saws to Brush Cutters,
            each machine inspected, stocked, and ready for your land.
          </p>
        </motion.div>

        {/* Stage 3 Flanking Machine Silhouettes */}
        <motion.div
          style={{ opacity: sideMachinesOpacity, x: sideLeftX }}
          className="pointer-events-none absolute bottom-[6%] left-0 z-10 hidden w-[26%] md:block"
        >
          <img
            src={PUBLIC_ASSETS.earthAugerShowcase}
            alt=""
            aria-hidden="true"
            className="mx-auto max-h-[32vh] w-auto object-contain blur-[1px]"
          />
        </motion.div>
        <motion.div
          style={{ opacity: sideMachinesOpacity, x: sideRightX }}
          className="pointer-events-none absolute right-0 bottom-[6%] z-10 hidden w-[26%] md:block"
        >
          <img
            src={PUBLIC_ASSETS.earthAugerShowcase}
            alt=""
            aria-hidden="true"
            className="mx-auto max-h-[32vh] w-auto -scale-x-100 object-contain blur-[1px]"
          />
        </motion.div>

        {/* Stage 3 -> Stage 4 Isolated Machine Centerpiece */}
        <motion.div
          style={{
            opacity: machineOpacity,
            top: machineTop,
            scale: machineScale,
          }}
          className="pointer-events-none absolute inset-x-0 z-20 mx-auto flex w-[84%] max-w-xl justify-center sm:w-[68%] md:max-w-2xl"
        >
          <AnimatePresence mode="wait" custom={slideDirection}>
            <motion.img
              key={activeShowcase.name}
              src={activeShowcase.image}
              alt={activeShowcase.name}
              custom={slideDirection}
              initial={{ opacity: 0, x: slideDirection * 48, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: slideDirection * -48, scale: 0.94 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-[40vh] w-auto object-contain drop-shadow-[0_24px_32px_rgba(5,39,29,0.22)] sm:max-h-[46vh]"
            />
          </AnimatePresence>
        </motion.div>

        {/* Stage 4: Bottom Bento Spec Row */}
        <motion.div
          style={{
            opacity: bentoOpacity,
            y: bentoY,
            pointerEvents: bentoPointerEvents,
          }}
          className="absolute inset-x-0 bottom-5 z-30 mx-auto max-w-6xl px-4 sm:px-6"
        >
          <div className="grid grid-cols-12 items-stretch gap-2.5 sm:gap-3">
            {/* Previous Button */}
            <button
              type="button"
              onClick={() => {
                setSlideDirection(-1);
                setActiveShowcaseIdx(
                  (prev) =>
                    (prev - 1 + SHOWCASE_HIGHLIGHTS.length) %
                    SHOWCASE_HIGHLIGHTS.length
                );
              }}
              aria-label="Previous featured machine"
              className="col-span-2 flex items-center justify-center rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] text-[#073B28] transition hover:bg-[#073B28] hover:text-white sm:col-span-1"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            {/* Main Machine Info Card */}
            <div className="col-span-8 flex flex-col justify-between gap-3 rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] p-4 sm:col-span-6 sm:flex-row sm:items-center sm:px-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[#05271D] sm:text-xl">
                  {activeShowcase.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#05271D]/70">
                  {activeShowcase.subtitle}
                </p>
              </div>
              <Link
                to={`/products?category=${encodeURIComponent(activeShowcase.category)}`}
                className="shrink-0 rounded-xl bg-white px-4 py-2 text-center text-xs font-bold text-[#073B28] shadow-xs ring-1 ring-[#073B28]/10 transition hover:bg-[#073B28] hover:text-white"
              >
                Specifications
              </Link>
            </div>

            {/* Middle Location & Brands Card */}
            <div className="hidden flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] p-3 text-center md:col-span-2 md:flex">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#073B28] shadow-2xs">
                <MapPin className="h-3 w-3 text-[#168A3D]" />
                {activeShowcase.specTag}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#05271D]/75 shadow-2xs">
                {activeShowcase.brandCount}
              </span>
            </div>

            {/* Right Availability & WhatsApp Enquire Card */}
            <div className="col-span-10 flex items-center justify-between gap-3 rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] px-4 py-3 sm:col-span-4 md:col-span-2 md:flex-col md:justify-center md:gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#168A3D]">
                {activeShowcase.badge}
              </span>
              <a
                href={getProductWhatsAppUrl(
                  activeShowcase.name,
                  undefined,
                  activeShowcase.category,
                  contactInfo.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#073B28] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#43B02A]"
              >
                <FaWhatsapp className="h-3.5 w-3.5" />
                <span>Enquire</span>
              </a>
            </div>

            {/* Next Button */}
            <button
              type="button"
              onClick={() => {
                setSlideDirection(1);
                setActiveShowcaseIdx(
                  (prev) => (prev + 1) % SHOWCASE_HIGHLIGHTS.length
                );
              }}
              aria-label="Next featured machine"
              className="col-span-2 flex items-center justify-center rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] text-[#073B28] transition hover:bg-[#073B28] hover:text-white sm:col-span-1"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
