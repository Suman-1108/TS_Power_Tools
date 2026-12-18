import { Mail, MapPin, Phone } from 'lucide-react';
import { FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common';
import { CORE_PRODUCT_CATEGORIES } from '@/config/constants';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { getGeneralWhatsAppUrl } from '@/utils/whatsapp';

export function Footer() {
  const { contactInfo, websiteSettings } = useSiteSettings();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#0B0B0C] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo variant="light" size="md" />
            <p className="text-sm leading-relaxed text-white/75">
              {websiteSettings.aboutSummary}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={contactInfo.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-[#C69A48] hover:text-[#0B0B0C]"
              >
                <FaInstagram className="h-5 w-5" />
              </a>
              <a
                href={contactInfo.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-[#C69A48] hover:text-[#0B0B0C]"
              >
                <FaYoutube className="h-5 w-5" />
              </a>
              <a
                href={getGeneralWhatsAppUrl(contactInfo.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#43B02A]/20 text-[#43B02A] transition hover:bg-[#43B02A] hover:text-white"
              >
                <FaWhatsapp className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-base font-bold text-[#C69A48]">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition hover:text-white">
                  Products Catalogue
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition hover:text-white">
                  Our Services
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="transition hover:text-white">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  Contact &amp; Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Equipment Categories */}
          <div>
            <h3 className="font-display text-base font-bold text-[#C69A48]">
              Equipment Categories
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-white/80">
              {CORE_PRODUCT_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/products?category=${encodeURIComponent(category)}`}
                    className="transition hover:text-[#43B02A]"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="font-display text-base font-bold text-[#C69A48]">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-white/80">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#43B02A]" />
                <span>{contactInfo.address}</span>
              </li>
              <li>
                <a
                  href={`tel:${contactInfo.phone}`}
                  className="flex items-center gap-3 transition hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#43B02A]" />
                  <span>{contactInfo.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contactInfo.email}`}
                  className="flex items-center gap-3 break-all transition hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#43B02A]" />
                  <span>{contactInfo.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={getGeneralWhatsAppUrl(contactInfo.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#168A3D]"
                >
                  <FaWhatsapp className="h-4 w-4" />
                  Chat on {contactInfo.whatsappDisplay}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>
            © {currentYear} {websiteSettings.businessName}. Established{' '}
            {websiteSettings.establishedDate}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>Powering Your Land. Empowering Your Future.</span>
            <Link
              to="/admin"
              className="text-white/50 underline-offset-4 transition hover:text-[#C69A48] hover:underline"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
