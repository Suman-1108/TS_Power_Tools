import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Compass,
  Eye,
  ShieldCheck,
  Target,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  FadeIn,
  SafeImage,
} from '@/components/common';
import { LightboxModal } from '@/components/gallery/LightboxModal';
import { CORE_PRODUCT_CATEGORIES, CORE_SERVICES } from '@/config/constants';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useDocumentTitle } from '@/hooks';
import type { GalleryItem } from '@/interfaces';
import { galleryService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';

export function AboutPage() {
  const { websiteSettings } = useSiteSettings();
  useDocumentTitle('About Us', websiteSettings.aboutSummary);

  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [reloadCount, setReloadCount] = useState(0);

  const fetchCompanyGallery = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    galleryService
      .getGalleryItems({ limit: 6 })
      .then((res) => {
        if (!active) return;
        setGallery(res.items);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          extractApiErrorMessage(err, 'Unable to load company gallery photos.')
        );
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
      {/* Header Banner */}
      <section className="bg-[#05271D] py-14 text-white sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#C69A48]/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#C69A48]">
            <Calendar className="h-3.5 w-3.5" />
            <span>Established {websiteSettings.establishedDate}</span>
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-5xl">
            About {websiteSettings.businessName}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/80">
            {websiteSettings.aboutSummary}
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <FadeIn className="rounded-3xl border border-[#073B28]/10 bg-white p-8 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#43B02A]/15 text-[#168A3D]">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-extrabold text-[#073B28]">
              Our Business Mission
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#05271D]/80 sm:text-base">
              {websiteSettings.mission}
            </p>
          </FadeIn>

          <FadeIn
            delay={0.08}
            className="rounded-3xl border border-[#073B28]/10 bg-[#073B28] p-8 text-white shadow-sm"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C69A48]/20 text-[#C69A48]">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-extrabold text-white">
              Our Business Vision
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
              {websiteSettings.vision}
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Product & Service Overview */}
      <section className="border-y border-[#073B28]/10 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#168A3D]">
                <Compass className="h-4 w-4" />
                Product Overview
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#073B28]">
                Complete Agricultural &amp; Forestry Machinery
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#05271D]/75">
                We supply dependable machines and authentic accessories tailored
                for rubber estates, coconut farms, orchards, forestry clearing,
                and residential garden upkeep.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {CORE_PRODUCT_CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    to={`/products?category=${encodeURIComponent(category)}`}
                    className="rounded-xl border border-[#073B28]/15 bg-[#F5F8F4] px-3.5 py-2 text-xs font-semibold text-[#073B28] transition hover:border-[#43B02A] hover:bg-[#43B02A]/10"
                  >
                    {category}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C69A48]">
                <Wrench className="h-4 w-4" />
                Service Overview
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#073B28]">
                Dedicated Workshop &amp; Field Teams
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#05271D]/75">
                Our responsibility extends well beyond the showroom floor with
                skilled preventive servicing, genuine parts replacement, and
                field grass cutting operations.
              </p>
              <ul className="mt-6 space-y-2.5">
                {CORE_SERVICES.map((service) => (
                  <li
                    key={service}
                    className="flex items-center gap-3 rounded-xl border border-[#073B28]/10 bg-[#F5F8F4] px-4 py-2.5 text-sm font-semibold text-[#073B28]"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#43B02A]" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Company Gallery Preview */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
              Inside T.S Power Tools
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#073B28] sm:text-3xl">
              Company Gallery
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#168A3D] hover:text-[#073B28]"
          >
            <span>Open Full Gallery</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <CardGridSkeleton count={3} />
          ) : error ? (
            <ErrorState message={error} onRetry={() => void fetchCompanyGallery()} />
          ) : gallery.length === 0 ? (
            <EmptyState
              title="No gallery photographs uploaded yet"
              description="Photographs uploaded via Gallery Management in the Admin Console will display here."
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white text-left shadow-xs"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05271D]/90 via-[#05271D]/40 to-transparent p-4 text-white">
                    <p className="font-display text-sm font-bold">{item.title}</p>
                    {item.categoryName && (
                      <p className="text-[11px] text-[#C69A48]">
                        {item.categoryName}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <LightboxModal
        items={gallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
