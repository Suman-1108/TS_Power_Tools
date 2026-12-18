import { useState } from 'react';
import { Wrench } from 'lucide-react';
import { resolveMediaUrl } from '@/utils/formatters';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  aspectClass?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallbackLabel,
  aspectClass = '',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);
  const resolved = resolveMediaUrl(src);

  if (!resolved || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#073B28]/10 via-[#F5F8F4] to-[#43B02A]/10 text-[#073B28]/60 ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#073B28]/10 text-[#073B28]">
          <Wrench className="h-6 w-6" />
        </div>
        {fallbackLabel && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-[#05271D]/70">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={`${aspectClass} ${className}`}
    />
  );
}
