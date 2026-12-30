import { useState } from 'react';

interface BrandLogoProps {
  brandName: string;
  logoUrl?: string | null;
  className?: string;
  textClassName?: string;}
const PLACEHOLDER_LOGO_PATHS = new Set(['/images/hero-inset.jpg']);
const SIMPLE_ICON_SLUGS: Record<string, string> = {
  sony: 'sony',
  dyson: 'dyson',
  philips: 'philips',
  bose: 'bose',
  uniqlo: 'uniqlo',
  muji: 'muji',
  samsung: 'samsung',
  nike: 'nike',
};

function getBrandInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function resolveSimpleIconUrl(brandName: string): string | null {
  const slug = SIMPLE_ICON_SLUGS[brandName.trim().toLowerCase()];
  return slug ? `https://cdn.simpleicons.org/${slug}/232220` : null;
}

function renderBespokeEmblem(brandName: string) {
  const key = brandName.trim().toLowerCase();

  if (key === 'vespera studio') {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-7 h-7 text-[#232220]"
        aria-hidden="true"
      >
        <path
          d="M6 26V14a10 10 0 0 1 20 0v12"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M4 26h24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M11 26V15a5 5 0 0 1 10 0v11"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="16" cy="14" r="1.5" fill="currentColor" />
      </svg>
    );
  }

  if (key === 'atelier loom') {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-7 h-7 text-[#232220]"
        aria-hidden="true"
      >
        <rect x="6" y="6" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M11 6v20M16 6v20M21 6v20"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M6 12h20M6 20h20"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return null;
}

export function BrandLogo({
  brandName,
  logoUrl,
  className = 'w-12 h-12',
  textClassName = 'text-lg',
}: BrandLogoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const normalizedUrl = logoUrl?.trim() ?? '';
  const isPlaceholder = PLACEHOLDER_LOGO_PATHS.has(normalizedUrl);
  const validBackendUrl = normalizedUrl && !isPlaceholder ? normalizedUrl : null;
  const resolvedUrl = validBackendUrl ?? resolveSimpleIconUrl(brandName);

  // Use bespoke inline SVG for studio house brands when no valid backend logoUrl is provided
  if (!validBackendUrl) {
    const emblem = renderBespokeEmblem(brandName);
    if (emblem) {
      return (
        <div
          aria-label={`${brandName} emblem`}
          className={`${className} shrink-0 rounded-lg bg-[#DFD7C8]/60 border border-[#232220]/10 flex items-center justify-center p-2`}
        >
          {emblem}
        </div>
      );
    }
  }

  if (resolvedUrl && failedUrl !== resolvedUrl) {
    return (
      <div
        className={`${className} shrink-0 rounded-lg bg-[#DFD7C8]/60 border border-[#232220]/10 flex items-center justify-center p-2 overflow-hidden`}
      >
        <img
          src={resolvedUrl}
          alt={brandName}
          loading="lazy"
          onError={() => setFailedUrl(resolvedUrl)}
          className="w-8 h-8 object-contain"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`${brandName} monogram`}
      className={`${className} shrink-0 rounded-lg bg-[#232220] text-[#F7F4EE] border border-[#232220]/15 flex items-center justify-center select-none`}
    >
      <span className={`font-serif ${textClassName} tracking-[0.06em] font-normal leading-none`}>
        {getBrandInitials(brandName)}
      </span>
    </div>
  );
}
