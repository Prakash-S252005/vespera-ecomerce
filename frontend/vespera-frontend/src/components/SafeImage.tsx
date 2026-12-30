import { ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ImgHTMLAttributes } from 'react';

interface SafeImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  categoryName?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt = '',
  className = '',
  categoryName,
  fallbackLabel,
  loading = 'lazy',
  decoding = 'async',
  onError,
  ...rest
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const normalizedSrc = typeof src === 'string' ? src.trim() : '';

  if (!normalizedSrc || hasError) {
    const label = fallbackLabel || categoryName || alt || 'VESPERA';
    return (
      <div
        role="img"
        aria-label={label}
        className={`${className} bg-[#E8E2D7] text-[#232220]/50 flex flex-col items-center justify-center gap-1.5 p-3 text-center select-none`}
      >
        <ImageOff className="w-5 h-5 stroke-[1.3] shrink-0 opacity-60" aria-hidden="true" />
        <span className="text-[10px] tracking-[0.14em] uppercase leading-tight line-clamp-2 max-w-[14ch]">
          {label}
        </span>
      </div>
    );
  }

  return (
    <img
      {...rest}
      src={normalizedSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={(e) => {
        setHasError(true);
        onError?.(e);
      }}
      className={className}
    />
  );
}
