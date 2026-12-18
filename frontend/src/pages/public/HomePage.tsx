import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Phone,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  FadeIn,
} from '@/components/common';
import { BrandHexOrbit } from '@/components/home/BrandHexOrbit';
import { ContactCtaBanner } from '@/components/home/ContactCtaBanner';
import { CustomerReviewsSection } from '@/components/home/CustomerReviewsSection';
import { HangingCategoryCards } from '@/components/home/HangingCategoryCards';
import { HeroScrollSequence } from '@/components/home/HeroScrollSequence';
import { ServicesShowcaseAccordion } from '@/components/home/ServicesShowcaseAccordion';
import { WhyChooseShowcase } from '@/components/home/WhyChooseShowcase';
import { ProductCard } from '@/components/products/ProductCard';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useDocumentTitle } from '@/hooks';
import type { Brand, Category, Product, ServiceItem } from '@/interfaces';
import {
  brandService,
  categoryService,
  productService,
  serviceItemService,
} from '@/services';
import { extractApiErrorMessage } from '@/utils/error';

export function HomePage() {
  const { contactInfo, websiteSettings } = useSiteSettings();
  useDocumentTitle(
    'Home',
    websiteSettings.seoDescription || websiteSettings.heroSubheading
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadCount, setReloadCount] = useState(0);
  const categoriesSectionRef = useRef<HTMLElement>(null);
  const brandsSectionRef = useRef<HTMLElement>(null);
  const [isDesktopCategories, setIsDesktopCategories] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktopCategories(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const loadHomeData = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      categoryService.getCategories({ isActive: true, limit: 10 }),
      productService.getFeaturedProducts(6),
      brandService.getBrands({ isActive: true, limit: 12 }),
      serviceItemService.getServices({ isActive: true, limit: 6 }),
    ])
      .then(async ([catRes, prodRes, brandRes, svcRes]) => {
        if (!active) return;
        setCategories(catRes.items);
        if (prodRes.length > 0) {
          setProducts(prodRes);
        } else {
          try {
            const latest = await productService.getProducts({
              isActive: true,
              limit: 6,
            });
            if (active) setProducts(latest.items);
          } catch {
            if (active) setProducts([]);
          }
        }
        setBrands(brandRes.items);
        setServices(svcRes.items);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          extractApiErrorMessage(
            err,
            'Could not connect to the backend API to load equipment data.'
          )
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
      {/* Interactive Scroll-Scrubbed Hero Sequence */}
      <HeroScrollSequence />

      {/* Company Introduction & Primary Hero Heading */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-3xl border border-[#073B28]/10 bg-white p-7 shadow-sm sm:p-10 lg:grid-cols-12">
          <FadeIn className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#43B02A]/12 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#168A3D]">
              <Award className="h-3.5 w-3.5" />
              About T.S Power Tools
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#073B28] sm:text-4xl">
              {websiteSettings.heroHeading ||
                'Powering Your Land. Empowering Your Future.'}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#05271D]/80 sm:text-base">
              {websiteSettings.aboutSummary}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-[#43B02A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#168A3D]"
              >
                <span>Explore Products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#05271D]"
              >
                <Phone className="h-4 w-4" />
                <span>Contact Us</span>
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-[#073B28]/20 px-5 py-2.5 text-sm font-semibold text-[#073B28] transition hover:bg-[#073B28]/5"
              >
                <span>About Us</span>
              </Link>
            </div>
          </FadeIn>

          <FadeIn direction="left" className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            <div className="rounded-2xl bg-[#F5F8F4] p-5 border border-[#073B28]/10">
              <p className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
                Established
              </p>
              <p className="mt-1 font-display text-xl font-extrabold text-[#073B28]">
                {websiteSettings.establishedDate}
              </p>
              <p className="mt-1.5 text-xs text-[#05271D]/70">
                Serving Kanyakumari &amp; neighbouring agricultural regions.
              </p>
            </div>
            <div className="rounded-2xl bg-[#073B28] p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C69A48]">
                Our Promise
              </p>
              <p className="mt-1 font-display text-xl font-extrabold">
                Sales + Service
              </p>
              <p className="mt-1.5 text-xs text-white/75">
                Every machine backed with spare parts &amp; technician support.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Featured Product Categories */}
      <section
        ref={categoriesSectionRef}
        className={`relative overflow-x-clip bg-gradient-to-b from-white via-[#FAFBF9] to-[#F5F8F4] ${
          !isLoading && !error && categories.length > 4
            ? 'lg:h-[220vh]'
            : ''
        }`}
      >
        <div className="lg:sticky lg:top-[104px] lg:flex lg:min-h-[calc(100vh-108px)] lg:flex-col lg:justify-center py-12 lg:py-6">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#05271D]/50">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#43B02A]" />
                  Equipment Range · T.S Power Tools
                </span>
                <h2 className="mt-2 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#073B28] sm:text-4xl lg:text-[40px]">
                  Featured Product
                  <span className="block font-bold text-[#168A3D]/60">
                    Categories.
                  </span>
                </h2>
              </div>

              <div className="max-w-xs lg:text-right">
                <p className="text-sm leading-relaxed text-[#05271D]/65">
                  Agricultural, forestry, and garden power tools organized for
                  quick field and workshop selection.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4 lg:justify-end">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#05271D]/55">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#43B02A]" />
                    {categories.length} Categories
                  </span>
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#168A3D] transition hover:text-[#073B28]"
                  >
                    <span>View Full Catalogue</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-6 lg:mt-4">
              {isLoading ? (
                <CardGridSkeleton count={4} />
              ) : error ? (
                <ErrorState message={error} onRetry={() => void loadHomeData()} />
              ) : categories.length === 0 ? (
                <EmptyState
                  title="No categories published yet"
                  description="Categories added in the Admin Dashboard will automatically appear here."
                />
              ) : (
                <HangingCategoryCards
                  categories={categories}
                  sectionRef={categoriesSectionRef}
                  isDesktopScrollMode={isDesktopCategories}
                />
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#05271D]/35">
              <span>Powering Agriculture &amp; Forestry.</span>
              <span>Scroll to Reveal · Click or Drag to Browse</span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section className="bg-white py-16 border-y border-[#073B28]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#C69A48]">
                <Sparkles className="h-3.5 w-3.5" />
                Top Machinery
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#073B28] sm:text-3xl">
                Popular Products
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#073B28] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#05271D]"
            >
              <span>Browse All Products</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8">
            {isLoading ? (
              <CardGridSkeleton count={6} />
            ) : error ? (
              <ErrorState message={error} onRetry={() => void loadHomeData()} />
            ) : products.length === 0 ? (
              <EmptyState
                title="No featured products available yet"
                description="Mark products as Featured inside the Admin Dashboard or explore all products."
                action={
                  <Link
                    to="/products"
                    className="rounded-xl bg-[#073B28] px-4 py-2 text-sm font-semibold text-white"
                  >
                    View Catalogue
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Brand Showcase */}
      <section
        ref={brandsSectionRef}
        className="relative overflow-hidden bg-[#F7F8F5] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center rounded-md bg-[#C69A48]/18 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#7C5A1E]">
              our trusted brands
            </span>
            <h2 className="mx-auto mt-3.5 max-w-2xl font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-[#073B28] sm:text-4xl lg:text-[42px]">
              Trusted Industry Brands
              <span className="block">built for heavy field work</span>
            </h2>
          </div>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-xl border border-[#073B28]/10 bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ErrorState message={error} onRetry={() => void loadHomeData()} />
            </div>
          ) : brands.length === 0 ? (
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <EmptyState
                title="No brands configured yet"
                description="Brands managed in the Admin Dashboard will be showcased here."
              />
            </div>
          ) : (
            <BrandHexOrbit brands={brands} sectionRef={brandsSectionRef} />
          )}
        </div>
      </section>

      {/* Services Overview */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#168A3D]">
                Beyond Sales
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-[#073B28] sm:text-4xl lg:text-[42px]">
                Our Field &amp;{' '}
                <span className="relative inline-block">
                  <span>Workshop</span>
                  <svg
                    viewBox="0 0 210 18"
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1 left-0 w-full text-[#43B02A]/55"
                  >
                    <path
                      d="M 4,11 Q 65,3 125,9 T 206,6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="block">Services</span>
              </h2>
            </div>

            <div className="max-w-sm">
              <p className="text-sm leading-relaxed text-[#05271D]/70">
                Equipment sales, genuine OEM spare parts, estate grass cutting,
                and certified workshop maintenance — built for every terrain.
              </p>
              <Link
                to="/services"
                className="group mt-4 inline-flex items-center gap-3 rounded-full bg-[#073B28] p-1 pl-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#168A3D]"
              >
                <span>All Services</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#073B28] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </div>

          <div className="mt-10">
            {isLoading ? (
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="h-[360px] animate-pulse rounded-[26px] bg-[#F5F8F4] lg:col-span-8" />
                <div className="h-[360px] animate-pulse rounded-[26px] bg-[#F5F8F4] lg:col-span-2" />
                <div className="h-[360px] animate-pulse rounded-[26px] bg-[#F5F8F4] lg:col-span-2" />
              </div>
            ) : error ? (
              <ErrorState message={error} onRetry={() => void loadHomeData()} />
            ) : services.length === 0 ? (
              <EmptyState
                title="No services published yet"
                description="Services managed in the Admin Dashboard will appear here."
              />
            ) : (
              <ServicesShowcaseAccordion
                services={services}
                whatsappNumber={contactInfo.whatsappNumber}
              />
            )}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-[#FAFBF9] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#168A3D]">
                Why T.S Power Tools
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#073B28] sm:text-4xl">
                Why Landowners &amp; Professionals Choose Us
              </h2>
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-[#05271D]/65 sm:text-right sm:text-sm">
              Hover over any capability below to preview our showroom, workshop,
              spare parts stock, and Kanyakumari field team.
            </p>
          </div>

          <WhyChooseShowcase />
        </div>
      </section>

      {/* Customer Reviews */}
      <CustomerReviewsSection />

      {/* Contact CTA Banner */}
      <ContactCtaBanner
        phone={contactInfo.phone}
        whatsappNumber={contactInfo.whatsappNumber}
      />
    </div>
  );
}
