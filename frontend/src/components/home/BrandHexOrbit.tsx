import { type RefObject } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { Brand } from '@/interfaces';
import { resolveMediaUrl } from '@/utils/formatters';

interface BrandHexOrbitProps {
  brands: Brand[];
  sectionRef: RefObject<HTMLElement | null>;
}

function renderBrandWordmark(brand: Brand) {
  const key = brand.name.toLowerCase().trim();

  if (key === 'kisan kraft') {
    return (
      <span className="inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[#168A3D]">
        <span className="flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#43B02A]" />
        <span>Kisan Kraft</span>
      </span>
    );
  }

  if (key === 'husqvarna') {
    return (
      <span className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#073B28]">
        <span className="h-4 w-1.5 rounded-full bg-[#EA580C]" />
        <span>Husqvarna</span>
      </span>
    );
  }

  if (key === 'nikko') {
    return (
      <span className="inline-flex items-center gap-1.5 font-display text-lg font-black uppercase tracking-wider text-[#B45309]">
        <span>NIKKŌ</span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#073B28]" />
      </span>
    );
  }

  if (key === 'stihl') {
    return (
      <span className="rounded-md bg-[#EA580C] px-3 py-1 font-display text-sm font-black uppercase tracking-[0.16em] text-white">
        STIHL
      </span>
    );
  }

  if (key === 'emas') {
    return (
      <span className="font-display text-base font-bold uppercase tracking-[0.3em] text-[#05271D]">
        EMAS
      </span>
    );
  }

  if (key === 'g45') {
    return (
      <span className="inline-flex items-baseline gap-0.5 font-display text-xl font-black tracking-tight text-[#073B28]">
        <span>G</span>
        <span className="text-[#C69A48]">45</span>
      </span>
    );
  }

  return (
    <span className="font-display text-base font-extrabold tracking-tight text-[#073B28]">
      {brand.name}
    </span>
  );
}

function BrandMarqueeCard({ brand }: { brand: Brand }) {
  const logoSrc = resolveMediaUrl(brand.logoUrl);

  return (
    <Link
      to={`/products?brand=${encodeURIComponent(brand.slug || brand.name)}`}
      aria-label={`Browse ${brand.name} products`}
      className="group flex h-[84px] w-[196px] shrink-0 items-center justify-center rounded-xl border border-[#073B28]/8 bg-white px-5 shadow-[0_6px_20px_-10px_rgba(7,59,40,0.12)] transition duration-300 hover:-translate-y-1 hover:border-[#C69A48] hover:shadow-[0_14px_28px_-12px_rgba(7,59,40,0.18)] sm:h-[92px] sm:w-[224px]"
    >
      {logoSrc ? (
        <img
          src={logoSrc}
          alt={brand.name}
          className="max-h-10 max-w-[148px] object-contain transition duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="transition duration-300 group-hover:scale-105">
          {renderBrandWordmark(brand)}
        </div>
      )}
    </Link>
  );
}

export function BrandHexOrbit({ brands, sectionRef }: BrandHexOrbitProps) {
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.35,
  });

  // Scroll-to-reveal entrance for the two counter-moving rows and bottom CTA
  const row1X = useTransform(smoothProgress, [0, 0.9, 1], [110, 0, 0]);
  const row1Opacity = useTransform(smoothProgress, [0, 0.55, 1], [0, 1, 1]);

  const row2X = useTransform(smoothProgress, [0.08, 0.95, 1], [-110, 0, 0]);
  const row2Opacity = useTransform(smoothProgress, [0.08, 0.62, 1], [0, 1, 1]);

  const ctaY = useTransform(smoothProgress, [0.25, 1], [18, 0]);
  const ctaOpacity = useTransform(smoothProgress, [0.25, 0.85, 1], [0, 1, 1]);

  // Repeat items enough times so a single half-track easily exceeds wide viewports
  const row1Set =
    brands.length >= 6
      ? [...brands, ...brands]
      : [...brands, ...brands, ...brands];

  const shiftedBrands =
    brands.length > 2
      ? [...brands.slice(Math.ceil(brands.length / 2)), ...brands.slice(0, Math.ceil(brands.length / 2))]
      : brands;

  const row2Set =
    shiftedBrands.length >= 6
      ? [...shiftedBrands, ...shiftedBrands]
      : [...shiftedBrands, ...shiftedBrands, ...shiftedBrands];

  return (
    <div className="relative">
      {/* Dual non-stop marquee rows with edge fade */}
      <div className="relative overflow-hidden py-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#F7F8F5] to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#F7F8F5] to-transparent sm:w-24"
        />

        {/* Row 1: reveals from right, slides continuously left */}
        <motion.div style={{ x: row1X, opacity: row1Opacity }}>
          <div className="animate-marquee-left flex w-max">
            <div className="flex shrink-0 items-center gap-4 pr-4">
              {row1Set.map((brand, idx) => (
                <BrandMarqueeCard key={`r1a-${brand.id}-${idx}`} brand={brand} />
              ))}
            </div>
            <div
              aria-hidden="true"
              className="flex shrink-0 items-center gap-4 pr-4"
            >
              {row1Set.map((brand, idx) => (
                <BrandMarqueeCard key={`r1b-${brand.id}-${idx}`} brand={brand} />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Row 2: reveals from left, slides continuously right (staggered brick offset) */}
        <motion.div
          style={{ x: row2X, opacity: row2Opacity }}
          className="mt-4 -ml-20"
        >
          <div className="animate-marquee-right flex w-max">
            <div className="flex shrink-0 items-center gap-4 pr-4">
              {row2Set.map((brand, idx) => (
                <BrandMarqueeCard key={`r2a-${brand.id}-${idx}`} brand={brand} />
              ))}
            </div>
            <div
              aria-hidden="true"
              className="flex shrink-0 items-center gap-4 pr-4"
            >
              {row2Set.map((brand, idx) => (
                <BrandMarqueeCard key={`r2b-${brand.id}-${idx}`} brand={brand} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom centered CTA matching reference layout */}
      <motion.div
        style={{ y: ctaY, opacity: ctaOpacity }}
        className="mt-9 flex justify-center"
      >
        <Link
          to="/products"
          className="group inline-flex items-center gap-2.5 text-xs font-semibold text-[#05271D]/80 transition hover:text-[#073B28]"
        >
          <span>Explore our brands</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-[#073B28] text-white transition group-hover:bg-[#168A3D]">
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </motion.div>
    </div>
  );
}
