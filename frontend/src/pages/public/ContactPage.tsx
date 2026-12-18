import { zodResolver } from '@hookform/resolvers/zod';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { z } from 'zod';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useDocumentTitle } from '@/hooks';
import { enquiryService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import {
  getContactWhatsAppUrl,
  getGeneralWhatsAppUrl,
} from '@/utils/whatsapp';

const contactSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your full name'),
  phone: z
    .string()
    .trim()
    .min(10, 'Enter a valid 10-digit phone number')
    .max(15, 'Phone number is too long'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .optional()
    .or(z.literal('')),
  productOrService: z
    .string()
    .trim()
    .min(2, 'Please specify the equipment or service'),
  message: z.string().trim().min(8, 'Please enter your message'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { contactInfo } = useSiteSettings();
  useDocumentTitle(
    'Contact Us',
    'Visit T.S Power Tools in Melpalai, Edikodu, Kanyakumari or reach us via phone, email, or WhatsApp.'
  );

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      customerName: '',
      phone: '',
      email: '',
      productOrService: 'General Enquiry',
      message: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await enquiryService.submitEnquiry({
        customerName: values.customerName,
        phone: values.phone,
        email: values.email || undefined,
        productOrService: values.productOrService,
        message: values.message,
      });
      toast.success('Thank you! Your enquiry has been received.');
      reset();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Could not submit enquiry.'));
    }
  };

  const handleWhatsAppFormSubmit = () => {
    const values = getValues();
    const url = getContactWhatsAppUrl(
      {
        name: values.customerName || 'Customer',
        phone: values.phone || 'Not provided',
        productOrService: values.productOrService,
        message:
          values.message || 'I would like to enquire about T.S Power Tools.',
      },
      contactInfo.whatsappNumber
    );
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div>
      <section className="bg-[#05271D] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C69A48]">
            Get In Touch
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Contact T.S Power Tools
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/75 sm:text-base">
            Visit our Kanyakumari showroom, call us directly, or send an instant
            enquiry via form or WhatsApp.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Business Contact Cards */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#073B28]/10 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-display text-xl font-extrabold text-[#073B28]">
                Showroom &amp; Workshop Details
              </h2>

              <div className="mt-6 space-y-5 text-sm">
                <a
                  href={`tel:${contactInfo.phone}`}
                  className="flex items-start gap-4 rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] p-4 transition hover:border-[#43B02A]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073B28] text-white">
                    <Phone className="h-5 w-5 text-[#43B02A]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
                      Click to Call
                    </p>
                    <p className="mt-0.5 font-display text-base font-bold text-[#073B28]">
                      {contactInfo.phone}
                    </p>
                  </div>
                </a>

                <a
                  href={getGeneralWhatsAppUrl(contactInfo.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 rounded-2xl border border-[#43B02A]/30 bg-[#43B02A]/10 p-4 transition hover:bg-[#43B02A]/20"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white">
                    <FaWhatsapp className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
                      WhatsApp Business
                    </p>
                    <p className="mt-0.5 font-display text-base font-bold text-[#073B28]">
                      {contactInfo.whatsappDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${contactInfo.email}`}
                  className="flex items-start gap-4 rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] p-4 transition hover:border-[#43B02A]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073B28] text-white">
                    <Mail className="h-5 w-5 text-[#C69A48]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
                      Email Address
                    </p>
                    <p className="mt-0.5 break-all font-semibold text-[#073B28]">
                      {contactInfo.email}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-4 rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073B28] text-white">
                    <MapPin className="h-5 w-5 text-[#C69A48]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
                      Address
                    </p>
                    <p className="mt-1 leading-relaxed text-[#05271D]/85">
                      {contactInfo.address}
                    </p>
                  </div>
                </div>

                {contactInfo.businessHours && (
                  <div className="flex items-center gap-3 px-2 text-xs text-[#05271D]/70">
                    <Clock className="h-4 w-4 text-[#168A3D]" />
                    <span>{contactInfo.businessHours}</span>
                  </div>
                )}
              </div>

              {/* Social Links */}
              <div className="mt-6 border-t border-[#073B28]/10 pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#05271D]/60">
                  Follow Us
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a
                    href={contactInfo.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#073B28]/15 px-4 py-2 text-xs font-bold text-[#073B28] transition hover:border-[#C69A48] hover:bg-[#C69A48]/10"
                  >
                    <FaInstagram className="h-4 w-4 text-pink-600" />
                    Instagram
                  </a>
                  <a
                    href={contactInfo.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#073B28]/15 px-4 py-2 text-xs font-bold text-[#073B28] transition hover:border-red-500 hover:bg-red-50"
                  >
                    <FaYoutube className="h-4 w-4 text-red-600" />
                    YouTube
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#073B28]/10 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
                Send an Enquiry
              </h2>
              <p className="mt-1.5 text-sm text-[#05271D]/70">
                Submit your requirement below and our team will call or message
                you back promptly.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#05271D]">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      {...register('customerName')}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-4 py-3 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.customerName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#05271D]">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      {...register('phone')}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-4 py-3 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#05271D]">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-4 py-3 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#05271D]">
                      Product / Service *
                    </label>
                    <input
                      type="text"
                      {...register('productOrService')}
                      placeholder="e.g. Brush Cutter, Grass Cutting Service"
                      className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-4 py-3 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
                    />
                    {errors.productOrService && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.productOrService.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#05271D]">
                    Message / Requirement *
                  </label>
                  <textarea
                    rows={4}
                    {...register('message')}
                    placeholder="Share your equipment model, spare part, or service requirement..."
                    className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-4 py-3 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#05271D] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleWhatsAppFormSubmit}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#168A3D]"
                  >
                    <FaWhatsapp className="h-4 w-4" />
                    <span>Send via WhatsApp</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Google Map */}
        <section className="mt-10 overflow-hidden rounded-3xl border border-[#073B28]/10 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#073B28]/10 px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#073B28]">
                Location Map — Kanyakumari
              </h2>
              <p className="text-xs text-[#05271D]/65">{contactInfo.address}</p>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Melpalai,+Edikodu,+Kanyakumari,+Tamil+Nadu+629152"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F8F4] px-3.5 py-2 text-xs font-bold text-[#073B28] transition hover:bg-[#073B28] hover:text-white"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <iframe
            title="T.S Power Tools Location Map"
            src={
              contactInfo.mapEmbedUrl ||
              'https://www.google.com/maps?q=Melpalai,+Edikodu,+Kanyakumari,+Tamil+Nadu+629152&output=embed'
            }
            className="h-80 w-full border-0 sm:h-96"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      </div>
    </div>
  );
}
