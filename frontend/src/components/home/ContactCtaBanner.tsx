import {
  ArrowRight,
  Cog,
  Home,
  Phone,
  ShieldCheck,
  Wifi,
  Wrench,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { PUBLIC_ASSETS } from '@/assets';
import { getGeneralWhatsAppUrl } from '@/utils/whatsapp';

interface ContactCtaBannerProps {
  phone: string;
  whatsappNumber: string;
}

export function ContactCtaBanner({
  phone,
  whatsappNumber,
}: ContactCtaBannerProps) {
  return (
    <section className="bg-[#DCE7D2] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative">
          {/* Inner Sage Rounded Card Backdrop (leaves top headroom on lg so phone protrudes cleanly) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-0 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#B2CE9A] via-[#A6C48D] to-[#98B87E] shadow-[0_20px_50px_-20px_rgba(7,59,40,0.22)] lg:top-10">
            {/* Soft circular glow behind phone mockup */}
            <div className="absolute -bottom-16 right-8 h-80 w-80 rounded-full bg-white/18 blur-[1px] sm:right-16 sm:h-96 sm:w-96" />
          </div>

          <div className="relative z-10 grid items-end gap-8 px-6 pt-9 sm:px-10 lg:grid-cols-12 lg:px-14 lg:pt-0">
            {/* Left Copy & Dual Dark Action Badges */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45 }}
              className="pb-2 lg:col-span-7 lg:py-16 lg:pt-24"
            >
              <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-[#073B28] sm:text-4xl lg:text-[42px]">
                Looking for the{' '}
                <em className="font-editorial text-[1.08em] font-semibold italic">
                  Right Machine
                </em>
                <span className="block">or Genuine Spare Part?</span>
              </h2>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#05271D]/80">
                Speak directly with our Kanyakumari showroom team for pricing,
                live demonstrations, grass cutting quotes, or urgent equipment
                repairs.
              </p>

              {/* Dual App-Store-Styled Dark Pill Badges for Call & WhatsApp */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href={`tel:${phone}`}
                  className="group inline-flex items-center gap-3 rounded-xl bg-[#0A1F16] px-4 py-2.5 text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#073B28]"
                >
                  <Phone className="h-5 w-5 text-white/90 transition group-hover:scale-110" />
                  <div className="text-left leading-tight">
                    <span className="block text-[9px] font-medium uppercase tracking-wider text-white/65">
                      Call Showroom
                    </span>
                    <span className="block font-display text-sm font-bold tracking-tight text-white">
                      {phone}
                    </span>
                  </div>
                </a>

                <a
                  href={getGeneralWhatsAppUrl(whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-3 rounded-xl bg-[#0A1F16] px-4 py-2.5 text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#073B28]"
                >
                  <FaWhatsapp className="h-5 w-5 text-[#43B02A] transition group-hover:scale-110" />
                  <div className="text-left leading-tight">
                    <span className="block text-[9px] font-medium uppercase tracking-wider text-white/65">
                      Chat Instantly
                    </span>
                    <span className="block font-display text-sm font-bold tracking-tight text-white">
                      WhatsApp Enquiry
                    </span>
                  </div>
                </a>
              </div>
            </motion.div>

            {/* Right Floating Smartphone Showcase Mockup */}
            <motion.div
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="flex justify-center self-end lg:col-span-5 lg:justify-end"
            >
              <div className="w-[272px] rounded-t-[36px] border-[7px] border-b-0 border-[#121D17] bg-[#FAFBF9] px-4 pt-3 pb-5 shadow-[0_-10px_40px_-10px_rgba(5,39,29,0.32)] sm:w-[292px]">
                {/* Phone Status Bar + Dynamic Island */}
                <div className="flex items-center justify-between px-1 text-[10px] font-bold text-[#073B28]">
                  <span>9:41</span>
                  <span className="h-4 w-16 rounded-full bg-[#121D17]" />
                  <span className="flex items-center gap-1">
                    <Wifi className="h-3 w-3" />
                    <span className="inline-block h-2.5 w-4 rounded-[3px] border border-[#073B28] p-[1px]">
                      <span className="block h-full w-full rounded-[1px] bg-[#073B28]" />
                    </span>
                  </span>
                </div>

                {/* App Greeting Header */}
                <div className="mt-4">
                  <p className="text-[10px] font-medium text-[#05271D]/55">
                    Welcome to
                  </p>
                  <p className="font-display text-base font-extrabold text-[#073B28]">
                    T.S Power Tools
                  </p>
                </div>

                {/* Quick Filter Pills */}
                <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold">
                  <span className="rounded-full border border-[#073B28]/12 bg-white px-2.5 py-1 text-[#05271D]/65">
                    Chainsaws
                  </span>
                  <span className="rounded-full bg-[#073B28] px-2.5 py-1 text-white">
                    Brush Cutters
                  </span>
                  <span className="rounded-full border border-[#073B28]/12 bg-white px-2.5 py-1 text-[#05271D]/65">
                    Spares
                  </span>
                </div>

                {/* Featured Gear Preview Card */}
                <div className="mt-3.5">
                  <p className="text-[11px] font-bold text-[#073B28]">
                    Popular Equipment
                  </p>
                  <Link
                    to="/products"
                    className="group relative mt-2 block h-28 overflow-hidden rounded-2xl bg-[#073B28] shadow-sm"
                  >
                    <img
                      src={PUBLIC_ASSETS.whyFieldSupport}
                      alt="Brush cutter in field operation"
                      loading="lazy"
                      className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#05271D]/85 via-[#05271D]/45 to-transparent" />
                    <div className="relative z-10 flex h-full flex-col justify-between p-3">
                      <p className="max-w-[125px] font-display text-xs font-extrabold leading-tight text-white">
                        Field Brush Cutters &amp; Parts
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#073B28]">
                          <span className="rounded-full bg-[#D9F95B] px-2 py-0.5">
                            52cc Pro
                          </span>
                          <span className="rounded-full bg-[#D9F95B] px-2 py-0.5">
                            In Stock
                          </span>
                        </div>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#073B28] shadow-xs transition group-hover:scale-110">
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>

                {/* Bottom Support Row & Pill Navigation */}
                <div className="mt-3.5">
                  <p className="text-[11px] font-bold text-[#073B28]">
                    Showroom Services
                  </p>
                  <div className="mt-2 flex items-center justify-between rounded-full bg-[#073B28] p-1.5 text-white shadow-md">
                    <Link
                      to="/products"
                      className="inline-flex items-center gap-1 rounded-full bg-[#D9F95B] px-3 py-1.5 text-[10px] font-extrabold text-[#073B28]"
                    >
                      <Home className="h-3 w-3" />
                      <span>Catalogue</span>
                    </Link>
                    <Link
                      to="/services"
                      aria-label="Workshop Repairs"
                      className="p-1.5 text-white/75 transition hover:text-white"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/products?category=spare-parts"
                      aria-label="Spare Parts"
                      className="p-1.5 text-white/75 transition hover:text-white"
                    >
                      <Cog className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/contact"
                      aria-label="Authorized Warranty"
                      className="pr-2 text-white/75 transition hover:text-white"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
