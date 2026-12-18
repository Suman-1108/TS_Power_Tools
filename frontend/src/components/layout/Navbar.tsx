import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { Link, NavLink } from 'react-router-dom';
import { BrandLogo } from '@/components/common';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { getGeneralWhatsAppUrl } from '@/utils/whatsapp';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/products', label: 'Products' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { contactInfo } = useSiteSettings();

  return (
    <header className="sticky top-0 z-40 border-b border-[#073B28]/10 bg-white/95 backdrop-blur-md">
      {/* Top Industrial Info Strip */}
      <div className="bg-[#05271D] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={`tel:${contactInfo.phone}`}
              className="inline-flex items-center gap-1.5 text-white/90 transition hover:text-[#C69A48]"
            >
              <Phone className="h-3.5 w-3.5 text-[#43B02A]" />
              <span>{contactInfo.phone}</span>
            </a>
            <a
              href={`mailto:${contactInfo.email}`}
              className="hidden items-center gap-1.5 text-white/90 transition hover:text-[#C69A48] sm:inline-flex"
            >
              <Mail className="h-3.5 w-3.5 text-[#43B02A]" />
              <span>{contactInfo.email}</span>
            </a>
            <span className="hidden items-center gap-1.5 text-white/75 lg:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-[#C69A48]" />
              <span>Melpalai, Edikodu, Kanyakumari – 629152</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={contactInfo.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="text-white/80 transition hover:text-[#C69A48]"
            >
              <FaInstagram className="h-4 w-4" />
            </a>
            <a
              href={contactInfo.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="text-white/80 transition hover:text-[#C69A48]"
            >
              <FaYoutube className="h-4 w-4" />
            </a>
            <a
              href={getGeneralWhatsAppUrl(contactInfo.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="inline-flex items-center gap-1 rounded-full bg-[#43B02A]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#43B02A] transition hover:bg-[#43B02A] hover:text-white"
            >
              <FaWhatsapp className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0 focus:outline-none">
          <BrandLogo variant="dark" size="md" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#073B28] text-white'
                    : 'text-[#05271D]/80 hover:bg-[#073B28]/5 hover:text-[#073B28]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/products"
            className="rounded-xl border border-[#073B28]/20 px-4 py-2 text-sm font-semibold text-[#073B28] transition hover:border-[#073B28] hover:bg-[#073B28]/5"
          >
            Catalogue
          </Link>
          <a
            href={getGeneralWhatsAppUrl(contactInfo.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#168A3D]"
          >
            <FaWhatsapp className="h-4 w-4" />
            Enquire Now
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-[#073B28]/15 p-2 text-[#073B28] transition hover:bg-[#073B28]/5 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#073B28]/10 bg-white lg:hidden"
          >
            <div className="space-y-1 px-4 pt-3 pb-5">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#073B28] text-white'
                        : 'text-[#05271D] hover:bg-[#073B28]/5'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-4 grid grid-cols-2 gap-2.5 pt-2">
                <a
                  href={`tel:${contactInfo.phone}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#073B28]/20 py-2.5 text-sm font-semibold text-[#073B28]"
                >
                  <Phone className="h-4 w-4" />
                  Call Us
                </a>
                <a
                  href={getGeneralWhatsAppUrl(contactInfo.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#43B02A] py-2.5 text-sm font-semibold text-white"
                >
                  <FaWhatsapp className="h-4 w-4" />
                  WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
