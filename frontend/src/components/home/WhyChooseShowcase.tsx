import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { PUBLIC_ASSETS } from '@/assets';

interface WhyChooseRow {
  id: string;
  title: string;
  subtitle: string;
  tags: string[];
  coverage: string;
  to: string;
  image: string;
  imageAlt: string;
}

const WHY_CHOOSE_ROWS: WhyChooseRow[] = [
  {
    id: 'oem-brands',
    title: 'Genuine OEM Brands',
    subtitle:
      'Authorized machinery from Kisan Kraft, Husqvarna, STIHL, NIKKO, EMAS, and G45.',
    tags: ['6 OEM Brands', 'Authorized'],
    coverage: 'Kisan Kraft · STIHL · Husqvarna',
    to: '/products',
    image: PUBLIC_ASSETS.whyOemBrands,
    imageAlt: 'Authorized agricultural power tools showroom display',
  },
  {
    id: 'certified-repair',
    title: 'Certified Repair & Maintenance',
    subtitle:
      'Dedicated workshop technicians for engine overhauls, carburettor tuning, and servicing.',
    tags: ['Workshop', 'Engine Tuning'],
    coverage: 'Diagnostics & Calibration',
    to: '/services',
    image: PUBLIC_ASSETS.whyCertifiedRepair,
    imageAlt: 'Technician servicing a petrol brush cutter engine on a workbench',
  },
  {
    id: 'spare-parts',
    title: 'Complete Spare Parts Stock',
    subtitle:
      'Ready inventory of chains, guide bars, nylon trimmer lines, spark plugs, and filters.',
    tags: ['Ready Stock', 'OEM Spares'],
    coverage: 'Chains · Plugs · Filters',
    to: '/products?category=spare-parts',
    image: PUBLIC_ASSETS.whySpareParts,
    imageAlt: 'Organized shelves of genuine power tool spare parts',
  },
  {
    id: 'field-support',
    title: 'Local Kanyakumari Field Support',
    subtitle:
      'Fast assistance for estates, farms, and landscaping crews across Melpalai and Edikodu.',
    tags: ['Melpalai', 'Field Crew'],
    coverage: 'Kanyakumari District',
    to: '/contact',
    image: PUBLIC_ASSETS.whyFieldSupport,
    imageAlt: 'Operator clearing tropical estate grass with protective gear',
  },
];

export function WhyChooseShowcase() {
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <div>
      {/* Table column headers */}
      <div className="hidden grid-cols-12 items-center border-b border-[#073B28]/14 pb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#05271D]/45 md:grid">
        <div className="col-span-5">Title</div>
        <div className="col-span-3">Tags</div>
        <div className="col-span-3">Coverage</div>
        <div className="col-span-1 text-right">Explore</div>
      </div>

      {/* Interactive rows */}
      <div className="divide-y divide-[#073B28]/12 border-b border-[#073B28]/12">
        {WHY_CHOOSE_ROWS.map((row, idx) => {
          const isActive = idx === activeIndex;

          return (
            <motion.div
              key={row.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              onMouseEnter={() => setActiveIndex(idx)}
              className="relative"
            >
              <Link
                to={row.to}
                onFocus={() => setActiveIndex(idx)}
                className="group relative grid grid-cols-1 items-center gap-4 py-6 transition-colors duration-200 md:grid-cols-12 md:py-7 focus-visible:outline-none"
              >
                {/* Title + concise description */}
                <div className="md:col-span-5 md:pr-4">
                  <h3
                    className={`font-display text-lg font-bold transition-colors sm:text-xl ${
                      isActive
                        ? 'text-[#073B28]'
                        : 'text-[#073B28]/85 group-hover:text-[#073B28]'
                    }`}
                  >
                    {row.title}
                  </h3>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-[#05271D]/60">
                    {row.subtitle}
                  </p>
                </div>

                {/* Tags column */}
                <div className="flex flex-wrap items-center gap-2 md:col-span-3">
                  {row.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold transition-all duration-300 ${
                        isActive
                          ? 'border-[#9AD624] bg-[#C8F550] text-[#073B28] shadow-2xs'
                          : 'border-[#073B28]/15 bg-white text-[#05271D]/70'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Coverage column */}
                <div className="text-sm font-medium text-[#05271D]/75 md:col-span-3">
                  {row.coverage}
                </div>

                {/* Right circular action arrow */}
                <div className="flex items-center justify-between md:col-span-1 md:justify-end">
                  <span className="text-xs font-semibold text-[#168A3D] md:hidden">
                    View details
                  </span>
                  <span
                    className={`relative z-20 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 ${
                      isActive
                        ? 'border border-dashed border-[#073B28]/60 bg-white text-[#073B28] shadow-xs'
                        : 'bg-[#F0F4EF] text-[#073B28] group-hover:bg-[#073B28] group-hover:text-white'
                    }`}
                  >
                    {isActive ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </span>
                </div>
              </Link>

              {/* Desktop Floating Tilted Preview Photo Card on Active Row */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    key={`float-${row.id}`}
                    initial={{ opacity: 0, scale: 0.9, y: 10, rotate: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0, rotate: -3 }}
                    exit={{ opacity: 0, scale: 0.9, y: 8, rotate: -6 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 22,
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-14 top-1/2 z-30 hidden -translate-y-1/2 lg:block"
                  >
                    {/* Offset lime-green backing card matching reference layout */}
                    <div className="relative h-[138px] w-[204px] xl:h-[150px] xl:w-[224px]">
                      <div className="absolute inset-0 -translate-x-2.5 -translate-y-2 -rotate-3 rounded-2xl bg-[#C8F550] shadow-md" />
                      <div className="relative h-full w-full overflow-hidden rounded-2xl border-2 border-white bg-[#073B28]/5 shadow-[0_18px_38px_-12px_rgba(7,59,40,0.35)]">
                        <img
                          src={row.image}
                          alt={row.imageAlt}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Mobile & Tablet Inline Active Photo Preview */}
              {isActive && (
                <div className="pb-5 lg:hidden">
                  <div className="relative overflow-hidden rounded-2xl border border-[#073B28]/12 bg-white p-1.5 shadow-sm">
                    <div className="aspect-[16/9] overflow-hidden rounded-xl">
                      <img
                        src={row.image}
                        alt={row.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
