import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import { MessageSquare, Package, Wrench, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import {
  getGeneralWhatsAppUrl,
  getServiceWhatsAppUrl,
} from '@/utils/whatsapp';

export function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const { contactInfo } = useSiteSettings();

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-72 overflow-hidden rounded-2xl border border-[#073B28]/15 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#073B28] px-4 py-3 text-white">
              <div>
                <p className="font-display text-sm font-bold">
                  T.S Power Tools Support
                </p>
                <p className="text-[11px] text-[#C69A48]">
                  WhatsApp: {contactInfo.whatsappDisplay}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-white/75 hover:bg-white/10 hover:text-white"
                aria-label="Close WhatsApp menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 p-3">
              <a
                href={getGeneralWhatsAppUrl(contactInfo.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-[#073B28]/10 bg-[#F5F8F4] px-3 py-2.5 text-sm font-medium text-[#05271D] transition hover:border-[#43B02A] hover:bg-[#43B02A]/10"
              >
                <MessageSquare className="h-4 w-4 shrink-0 text-[#168A3D]" />
                <div>
                  <p className="font-semibold">General Enquiry</p>
                  <p className="text-xs text-[#05271D]/65">
                    Chat directly on WhatsApp
                  </p>
                </div>
              </a>

              <Link
                to="/products"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl border border-[#073B28]/10 bg-[#F5F8F4] px-3 py-2.5 text-sm font-medium text-[#05271D] transition hover:border-[#43B02A] hover:bg-[#43B02A]/10"
              >
                <Package className="h-4 w-4 shrink-0 text-[#073B28]" />
                <div>
                  <p className="font-semibold">Product Enquiry</p>
                  <p className="text-xs text-[#05271D]/65">
                    Select a tool to enquire
                  </p>
                </div>
              </Link>

              <a
                href={getServiceWhatsAppUrl(
                  'Grass Cutting / Equipment Repair',
                  contactInfo.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-[#073B28]/10 bg-[#F5F8F4] px-3 py-2.5 text-sm font-medium text-[#05271D] transition hover:border-[#43B02A] hover:bg-[#43B02A]/10"
              >
                <Wrench className="h-4 w-4 shrink-0 text-[#C69A48]" />
                <div>
                  <p className="font-semibold">Service / Repair Booking</p>
                  <p className="text-xs text-[#05271D]/65">
                    Maintenance &amp; grass cutting
                  </p>
                </div>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group flex h-14 items-center gap-2.5 rounded-full bg-[#25D366] px-4 text-white shadow-xl shadow-[#05271D]/25 transition hover:scale-105 hover:bg-[#1EB956] focus:outline-none focus:ring-4 focus:ring-[#43B02A]/40"
        aria-label="WhatsApp Enquiry"
      >
        <FaWhatsapp className="h-7 w-7" />
        <span className="hidden text-sm font-bold sm:inline">WhatsApp</span>
      </button>
    </div>
  );
}
