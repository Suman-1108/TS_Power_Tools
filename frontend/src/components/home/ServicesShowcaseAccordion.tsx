import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cog,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { PUBLIC_ASSETS } from '@/assets';
import type { ServiceItem } from '@/interfaces';
import { resolveMediaUrl } from '@/utils/formatters';
import { getServiceWhatsAppUrl } from '@/utils/whatsapp';

interface ServicesShowcaseAccordionProps {
  services: ServiceItem[];
  whatsappNumber?: string;
}

interface PanelTheme {
  gradient: string;
  waveA: string;
  waveB: string;
  badgeBg: string;
  icon: LucideIcon;
  accentCutout?: string;
}

const PANEL_THEMES: PanelTheme[] = [
  {
    gradient: 'from-[#8C7B6E] via-[#B4A092] to-[#7B695D]',
    waveA: 'rgba(255,255,255,0.16)',
    waveB: 'rgba(7,59,40,0.22)',
    badgeBg: 'bg-[#C69A48]',
    icon: ShoppingBag,
    accentCutout: PUBLIC_ASSETS.brushCutterShowcase,
  },
  {
    gradient: 'from-[#D98829] via-[#EFA849] to-[#B66A17]',
    waveA: 'rgba(255,244,214,0.28)',
    waveB: 'rgba(120,53,15,0.22)',
    badgeBg: 'bg-[#073B28]',
    icon: Cog,
  },
  {
    gradient: 'from-[#44633F] via-[#5C7F56] to-[#273E24]',
    waveA: 'rgba(215,245,212,0.2)',
    waveB: 'rgba(5,39,29,0.3)',
    badgeBg: 'bg-[#43B02A]',
    icon: Scissors,
  },
  {
    gradient: 'from-[#073B28] via-[#135C40] to-[#05271D]',
    waveA: 'rgba(67,176,42,0.22)',
    waveB: 'rgba(198,154,72,0.2)',
    badgeBg: 'bg-[#C69A48]',
    icon: ShieldCheck,
    accentCutout: PUBLIC_ASSETS.earthAugerShowcase,
  },
  {
    gradient: 'from-[#334E42] via-[#4C6E5E] to-[#1D3128]',
    waveA: 'rgba(255,255,255,0.15)',
    waveB: 'rgba(7,59,40,0.28)',
    badgeBg: 'bg-[#168A3D]',
    icon: Wrench,
  },
];

function SilkWaveBackdrop({
  theme,
}: {
  theme: PanelTheme;
}) {
  return (
    <svg
      viewBox="0 0 600 420"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <path
        d="M -40,120 C 120,40 240,260 440,150 C 530,100 590,140 650,90 L 650,450 L -40,450 Z"
        fill={theme.waveA}
      />
      <path
        d="M -20,260 C 140,170 310,360 490,220 C 560,165 610,200 640,180 L 640,460 L -20,460 Z"
        fill={theme.waveB}
      />
      <ellipse
        cx="470"
        cy="80"
        rx="160"
        ry="110"
        fill="rgba(255,255,255,0.1)"
      />
    </svg>
  );
}

export function ServicesShowcaseAccordion({
  services,
  whatsappNumber,
}: ServicesShowcaseAccordionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeActive = Math.min(activeIndex, Math.max(0, services.length - 1));

  return (
    <div className="space-y-4">
      {/* Desktop Horizontal Expandable Accordion */}
      <div className="hidden lg:flex lg:h-[400px] lg:items-stretch lg:gap-3">
        {services.map((service, idx) => {
          const isActive = idx === safeActive;
          const theme = PANEL_THEMES[idx % PANEL_THEMES.length];
          const Icon = theme.icon;
          const serviceImg = resolveMediaUrl(service.imageUrl);
          const displayArt = serviceImg || theme.accentCutout;
          const highlights =
            service.highlights && service.highlights.length > 0
              ? service.highlights.slice(0, 3)
              : ['Certified Workshop', 'Genuine OEM Parts', 'Kanyakumari Support'];

          return (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              onClick={() => setActiveIndex(idx)}
              onMouseEnter={() => setActiveIndex(idx)}
              role="button"
              tabIndex={0}
              aria-expanded={isActive}
              aria-label={`Select ${service.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveIndex(idx);
                }
              }}
              className={`relative overflow-hidden rounded-[26px] bg-gradient-to-br ${theme.gradient} shadow-[0_18px_40px_-16px_rgba(7,59,40,0.28)] transition-[flex,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#43B02A] ${
                isActive
                  ? 'flex-[5] cursor-default'
                  : 'w-[86px] flex-none cursor-pointer hover:brightness-105 xl:w-[96px]'
              }`}
            >
              <SilkWaveBackdrop theme={theme} />

              {/* Soft right-side ambient image / equipment visual when expanded */}
              {isActive && displayArt && (
                <motion.img
                  key={displayArt}
                  src={displayArt}
                  alt=""
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.92, x: 24 }}
                  animate={{ opacity: serviceImg ? 0.42 : 0.9, scale: 1, x: 0 }}
                  transition={{ duration: 0.45 }}
                  className={`pointer-events-none absolute right-5 bottom-6 z-0 max-h-[250px] w-auto select-none object-contain drop-shadow-[0_16px_26px_rgba(0,0,0,0.28)] ${
                    serviceImg ? 'rounded-2xl opacity-55' : ''
                  }`}
                />
              )}

              {/* Expanded Card Content */}
              <AnimatePresence mode="wait">
                {isActive ? (
                  <motion.div
                    key={`expanded-${service.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="relative z-10 flex h-full flex-col justify-between p-7"
                  >
                    <div className="max-w-md">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur-xs">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">
                          Service {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/90">
                        {service.shortDescription || service.description}
                      </p>
                    </div>

                    {/* Floating white glass highlight widget + notched circular arrow */}
                    <div className="flex items-end justify-between gap-4">
                      <div className="max-w-sm rounded-2xl bg-white/95 p-4 text-[#073B28] shadow-xl backdrop-blur-md">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-full ${theme.badgeBg} text-white shadow-xs`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="flex h-9 items-center rounded-xl bg-[#F5F8F4] px-3 text-xs font-bold text-[#073B28]">
                            <Sparkles className="mr-1.5 h-3.5 w-3.5 text-[#168A3D]" />
                            Kanyakumari
                          </span>
                          <a
                            href={getServiceWhatsAppUrl(
                              service.title,
                              whatsappNumber
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#43B02A] px-3.5 text-xs font-bold text-white transition hover:bg-[#168A3D]"
                          >
                            <FaWhatsapp className="h-3.5 w-3.5" />
                            <span>Book Now</span>
                          </a>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {highlights.map((item) => (
                            <span
                              key={item}
                              className="inline-flex items-center gap-1 rounded-full bg-[#F5F8F4] px-2.5 py-1 text-[11px] font-semibold text-[#05271D]/80"
                            >
                              <CheckCircle2 className="h-3 w-3 text-[#168A3D]" />
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      <Link
                        to="/services"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Explore ${service.title}`}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#073B28] text-white ring-4 ring-white shadow-lg transition hover:scale-105 hover:bg-[#168A3D]"
                      >
                        <ArrowRight className="h-5 w-5" />
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  /* Collapsed Vertical Blade */
                  <div className="relative z-10 flex h-full flex-col items-center justify-between py-6">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/18 text-xs font-bold text-white backdrop-blur-xs">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <span className="-rotate-90 whitespace-nowrap font-display text-xl font-bold tracking-tight text-white drop-shadow-xs">
                      {service.title}
                    </span>

                    <Icon className="h-4 w-4 text-white/75" />
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Tablet & Mobile Vertical Expandable Stack */}
      <div className="space-y-3 lg:hidden">
        {services.map((service, idx) => {
          const isActive = idx === safeActive;
          const theme = PANEL_THEMES[idx % PANEL_THEMES.length];
          const Icon = theme.icon;
          const highlights =
            service.highlights && service.highlights.length > 0
              ? service.highlights.slice(0, 3)
              : ['Certified Workshop', 'Genuine OEM Parts', 'Kanyakumari Support'];

          return (
            <div
              key={`mobile-${service.id}`}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${theme.gradient} text-white shadow-md transition-all`}
            >
              <SilkWaveBackdrop theme={theme} />
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-expanded={isActive}
                className="relative z-10 flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-display text-lg font-bold">
                    {service.title}
                  </span>
                </div>
                <ArrowRight
                  className={`h-4 w-4 transition-transform duration-300 ${
                    isActive ? 'rotate-90' : ''
                  }`}
                />
              </button>

              {isActive && (
                <div className="relative z-10 px-5 pb-5">
                  <p className="text-sm leading-relaxed text-white/90">
                    {service.shortDescription || service.description}
                  </p>
                  <div className="mt-4 rounded-2xl bg-white/95 p-4 text-[#073B28]">
                    <div className="flex flex-wrap gap-1.5">
                      {highlights.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1 rounded-full bg-[#F5F8F4] px-2.5 py-1 text-[11px] font-semibold text-[#05271D]/80"
                        >
                          <CheckCircle2 className="h-3 w-3 text-[#168A3D]" />
                          {item}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <a
                        href={getServiceWhatsAppUrl(
                          service.title,
                          whatsappNumber
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#43B02A] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#168A3D]"
                      >
                        <FaWhatsapp className="h-3.5 w-3.5" />
                        Book on WhatsApp
                      </a>
                      <Link
                        to="/services"
                        className="text-xs font-bold text-[#073B28] hover:text-[#168A3D]"
                      >
                        Learn more →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
