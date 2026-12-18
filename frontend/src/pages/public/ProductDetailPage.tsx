import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Layers,
  MessageSquare,
  Phone,
  Tag,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import {
  EnquiryModal,
  ErrorState,
  PageLoader,
  SafeImage,
} from '@/components/common';
import { AvailabilityBadge } from '@/components/products/ProductCard';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useDocumentTitle } from '@/hooks';
import type { Product } from '@/interfaces';
import { productService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import {
  normalizeSpecifications,
  resolveMediaUrl,
} from '@/utils/formatters';
import { getProductWhatsAppUrl } from '@/utils/whatsapp';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { contactInfo } = useSiteSettings();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const [reloadCount, setReloadCount] = useState(0);

  useDocumentTitle(
    product?.seoTitle || product?.name || 'Product Details',
    product?.seoDescription || product?.description
  );

  const loadProduct = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }, []);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    productService
      .getProductBySlug(slug)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setSelectedImageIndex(0);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiErrorMessage(err, 'Unable to load product details.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, reloadCount]);

  if (isLoading) {
    return <PageLoader label="Loading equipment specifications..." />;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <ErrorState
          title="Product Unavailable"
          message={error || 'This product could not be found.'}
          onRetry={() => void loadProduct()}
        />
        <div className="mt-6 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#073B28] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const imageList = (product.images || []).map((img) =>
    typeof img === 'string' ? { url: img, altText: product.name } : img
  );
  const activeImage = imageList[selectedImageIndex]?.url || null;
  const specs = normalizeSpecifications(product.specifications);
  const brandLogo = resolveMediaUrl(product.brandLogoUrl);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-[#05271D]/65">
        <Link to="/" className="hover:text-[#073B28]">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#073B28]">
          Products
        </Link>
        {product.categoryName && (
          <>
            <span>/</span>
            <Link
              to={`/products?category=${encodeURIComponent(
                product.categorySlug || product.categoryName
              )}`}
              className="hover:text-[#073B28]"
            >
              {product.categoryName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-semibold text-[#073B28]">{product.name}</span>
      </nav>

      <div className="grid gap-10 rounded-3xl border border-[#073B28]/10 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4]">
            <SafeImage
              src={activeImage}
              alt={product.name}
              fallbackLabel={product.model || product.name}
              className="h-full w-full object-contain p-2"
            />
          </div>

          {imageList.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-2.5">
              {imageList.map((img, index) => (
                <button
                  key={`${img.url}-${index}`}
                  type="button"
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 bg-[#F5F8F4] transition ${
                    index === selectedImageIndex
                      ? 'border-[#43B02A] shadow-sm'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img.url}
                    alt={img.altText || product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            {product.categoryName && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#073B28]/8 px-3 py-1 text-xs font-bold text-[#073B28]">
                <Layers className="h-3.5 w-3.5 text-[#168A3D]" />
                {product.categoryName}
              </span>
            )}
            <AvailabilityBadge status={product.availabilityStatus} />
          </div>

          <h1 className="mt-4 font-display text-2xl font-extrabold text-[#073B28] sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-[#073B28]/10 py-3.5">
            {product.model && (
              <div className="flex items-center gap-1.5 text-sm">
                <Tag className="h-4 w-4 text-[#C69A48]" />
                <span className="text-[#05271D]/65">Model:</span>
                <span className="font-bold text-[#073B28]">{product.model}</span>
              </div>
            )}
            {product.brandName && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-[#05271D]/65">Brand:</span>
                {brandLogo ? (
                  <img
                    src={brandLogo}
                    alt={product.brandName}
                    className="h-6 w-auto object-contain"
                  />
                ) : (
                  <span className="font-bold text-[#168A3D]">
                    {product.brandName}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="mt-5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#073B28]">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#05271D]/80 sm:text-base">
              {product.description}
            </p>
          </div>

          {/* CTA Actions */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <a
              href={getProductWhatsAppUrl(
                product.name,
                product.model,
                product.categoryName,
                contactInfo.whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#43B02A] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-[#43B02A]/20 transition hover:bg-[#168A3D]"
            >
              <FaWhatsapp className="h-5 w-5" />
              <span>WhatsApp Enquiry</span>
            </a>

            <button
              type="button"
              onClick={() => setEnquiryOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#073B28] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#05271D]"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Submit Enquiry Form</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F5F8F4] px-4 py-3 text-xs text-[#05271D]/75">
            <span>Need immediate advice from our technician?</span>
            <a
              href={`tel:${contactInfo.phone}`}
              className="inline-flex items-center gap-1 font-bold text-[#073B28] hover:text-[#168A3D]"
            >
              <Phone className="h-3.5 w-3.5" />
              {contactInfo.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      {specs.length > 0 && (
        <section className="mt-8 rounded-3xl border border-[#073B28]/10 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-xl font-extrabold text-[#073B28]">
            Technical Specifications
          </h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-[#073B28]/10">
            <table className="w-full text-left text-sm">
              <tbody>
                {specs.map((spec, idx) => (
                  <tr
                    key={`${spec.key}-${idx}`}
                    className={idx % 2 === 0 ? 'bg-[#F5F8F4]/70' : 'bg-white'}
                  >
                    <th className="w-2/5 px-4 py-3 font-semibold text-[#073B28]">
                      {spec.key}
                    </th>
                    <td className="px-4 py-3 text-[#05271D]/85">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        defaultSubject={
          product.model ? `${product.name} (${product.model})` : product.name
        }
        productId={product.id}
        title="Product Enquiry"
      />
    </div>
  );
}
