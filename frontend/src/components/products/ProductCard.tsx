import { ArrowRight, CheckCircle2, Clock, Sparkles, XCircle } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { SafeImage } from '@/components/common';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import type { Product } from '@/interfaces';
import { getProductWhatsAppUrl } from '@/utils/whatsapp';

interface ProductCardProps {
  product: Product;
}

export function getProductPrimaryImage(product: Product): string | null {
  if (!product.images || product.images.length === 0) return null;
  const first = product.images[0];
  if (typeof first === 'string') return first;
  const primary = product.images.find(
    (img): img is Exclude<typeof img, string> =>
      typeof img !== 'string' && Boolean(img.isPrimary)
  );
  if (primary) return primary.url;
  return first.url;
}

export function AvailabilityBadge({ status }: { status: Product['availabilityStatus'] }) {
  if (status === 'In Stock') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#43B02A]/15 px-2.5 py-0.5 text-xs font-semibold text-[#168A3D]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        In Stock
      </span>
    );
  }
  if (status === 'Limited Stock' || status === 'On Order') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#C69A48]/20 px-2.5 py-0.5 text-xs font-semibold text-[#8A641E]">
        <Clock className="h-3.5 w-3.5" />
        {status}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
      <XCircle className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}

export function ProductCard({ product }: ProductCardProps) {
  const { contactInfo } = useSiteSettings();
  const primaryImage = getProductPrimaryImage(product);
  const isCleanCutoutOrGif = Boolean(
    primaryImage &&
      (primaryImage.endsWith('.gif') || primaryImage.includes('showcase.png'))
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#073B28]/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#43B02A]/50 hover:shadow-xl hover:shadow-[#073B28]/10">
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#F5F8F4]"
      >
        <SafeImage
          src={primaryImage}
          alt={product.name}
          fallbackLabel={product.model || product.name}
          className={`h-full w-full transition duration-500 group-hover:scale-105 ${
            isCleanCutoutOrGif ? 'object-contain p-3' : 'object-cover'
          }`}
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#C69A48] px-2.5 py-0.5 text-[11px] font-bold text-[#05271D] shadow-sm">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          )}
          {product.categoryName && (
            <span className="rounded-full bg-[#073B28]/85 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
              {product.categoryName}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
            {product.brandName || 'Power Equipment'}
          </span>
          <AvailabilityBadge status={product.availabilityStatus} />
        </div>

        <Link to={`/products/${product.slug}`} className="mt-2 block">
          <h3 className="font-display text-lg font-bold text-[#073B28] transition group-hover:text-[#168A3D] line-clamp-2">
            {product.name}
          </h3>
        </Link>

        {product.model && (
          <p className="mt-1 text-xs font-medium text-[#05271D]/60">
            Model: <span className="font-semibold text-[#05271D]">{product.model}</span>
          </p>
        )}

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#05271D]/75 line-clamp-2">
          {product.description}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#073B28]/10 pt-4">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3 py-2.5 text-xs font-bold text-[#073B28] transition hover:border-[#073B28] hover:bg-[#073B28] hover:text-white"
          >
            <span>Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <a
            href={getProductWhatsAppUrl(
              product.name,
              product.model,
              product.categoryName,
              contactInfo.whatsappNumber
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#43B02A] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#168A3D]"
          >
            <FaWhatsapp className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
