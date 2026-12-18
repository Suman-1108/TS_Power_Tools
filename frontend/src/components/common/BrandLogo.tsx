import { useState } from 'react';
import { DEFAULT_LOGO_PATH } from '@/config/constants';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { resolveMediaUrl } from '@/utils/formatters';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ variant = 'dark', size = 'md' }: BrandLogoProps) {
  const { websiteSettings } = useSiteSettings();
  const [imageError, setImageError] = useState(false);

  const logoSrc =
    resolveMediaUrl(websiteSettings.logoUrl) || DEFAULT_LOGO_PATH;

  const heightClass =
    size === 'sm' ? 'h-10' : size === 'lg' ? 'h-18' : 'h-14 sm:h-16';

  const titleColor = variant === 'light' ? 'text-white' : 'text-[#073B28]';
  const subtitleColor =
    variant === 'light' ? 'text-[#C69A48]' : 'text-[#168A3D]';

  if (!imageError) {
    return (
      <div
        className={`inline-flex items-center select-none ${
          variant === 'light'
            ? 'rounded-xl bg-white/95 px-3 py-1.5 shadow-xs'
            : ''
        }`}
      >
        <img
          src={logoSrc}
          alt={websiteSettings.businessName || 'T.S Power Tools'}
          onError={() => setImageError(true)}
          className={`${heightClass} w-auto object-contain`}
        />
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="flex flex-col leading-tight">
        <span
          className={`font-display font-extrabold tracking-tight ${
            size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg'
          } ${titleColor}`}
        >
          {websiteSettings.businessName || 'T.S POWER TOOLS'}
        </span>
        <span
          className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${subtitleColor}`}
        >
          Agricultural &amp; Garden Machinery
        </span>
      </div>
    </div>
  );
}
