import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, MessageSquare, Phone, Wrench } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import {
  CardGridSkeleton,
  EmptyState,
  EnquiryModal,
  ErrorState,
  FadeIn,
  SafeImage,
} from '@/components/common';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useDocumentTitle } from '@/hooks';
import type { ServiceItem } from '@/interfaces';
import { serviceItemService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { getServiceWhatsAppUrl } from '@/utils/whatsapp';

export function ServicesPage() {
  useDocumentTitle(
    'Services',
    'Equipment Sales, Genuine Spare Parts, Grass Cutting Services, Equipment Maintenance, and Repair Services at T.S Power Tools.'
  );

  const { contactInfo } = useSiteSettings();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null
  );

  const [reloadCount, setReloadCount] = useState(0);

  const fetchServices = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    serviceItemService
      .getServices({ isActive: true, limit: 50 })
      .then((res) => {
        if (!active) return;
        setServices(res.items);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiErrorMessage(err, 'Unable to load services.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadCount]);

  return (
    <div>
      <section className="bg-[#05271D] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C69A48]">
            Sales • Field Work • Workshop
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Our Services
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-white/80 sm:text-base">
            From selecting the right machine to genuine spare parts, on-site
            grass cutting, scheduled servicing, and expert workshop repairs.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? (
          <CardGridSkeleton count={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void fetchServices()} />
        ) : services.length === 0 ? (
          <EmptyState
            title="No services listed yet"
            description="Services added via Services Management in the Admin Dashboard will display here."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <FadeIn
                key={service.id}
                delay={index * 0.05}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white shadow-xs transition hover:-translate-y-1 hover:border-[#43B02A]/50 hover:shadow-lg"
              >
                {service.imageUrl ? (
                  <div className="aspect-[16/9] overflow-hidden bg-[#F5F8F4]">
                    <SafeImage
                      src={service.imageUrl}
                      alt={service.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-28 items-center gap-3 bg-gradient-to-r from-[#073B28] to-[#168A3D] px-6 text-white">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-[#C69A48]">
                      <Wrench className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-xl font-bold">
                      {service.title}
                    </h2>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  {service.imageUrl && (
                    <h2 className="font-display text-xl font-bold text-[#073B28]">
                      {service.title}
                    </h2>
                  )}

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#05271D]/80">
                    {service.description || service.shortDescription}
                  </p>

                  {service.highlights && service.highlights.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-[#073B28]/10 pt-4">
                      {service.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-xs font-medium text-[#05271D]/80"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#43B02A]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6 grid grid-cols-2 gap-2.5 pt-2">
                    <a
                      href={getServiceWhatsAppUrl(
                        service.title,
                        contactInfo.whatsappNumber
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#43B02A] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#168A3D]"
                    >
                      <FaWhatsapp className="h-4 w-4" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3 py-2.5 text-xs font-bold text-[#073B28] transition hover:bg-[#073B28] hover:text-white"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>Book / Enquire</span>
                    </button>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        )}

        {/* Quick Phone Banner */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#073B28]/10 bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-lg font-bold text-[#073B28]">
              Need urgent breakdown support or field grass cutting?
            </h3>
            <p className="text-sm text-[#05271D]/70">
              Call our Kanyakumari workshop directly during business hours.
            </p>
          </div>
          <a
            href={`tel:${contactInfo.phone}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#05271D]"
          >
            <Phone className="h-4 w-4 text-[#43B02A]" />
            <span>Call {contactInfo.phone}</span>
          </a>
        </div>
      </div>

      <EnquiryModal
        isOpen={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        defaultSubject={selectedService ? `Service: ${selectedService.title}` : ''}
        serviceId={selectedService?.id}
        title="Service Enquiry"
      />
    </div>
  );
}
