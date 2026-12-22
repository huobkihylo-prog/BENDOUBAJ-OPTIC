import React, { useState } from 'react';
import { BOUTIQUE_IMAGES } from '../data/products';

interface BrandLogoProps {
  variant?: 'compact' | 'stacked';
  tone?: 'default' | 'light';
  className?: string;
}

/**
 * Faithful vector rendition of the official BENDOUBAJ OPTIC & OPTOMETRY emblem:
 * Solid emerald turquoise (#0F8B80) stylized "B" embracing a luminous mint-cyan (#7CE6E0) optical eye.
 */
export const BrandMarkSvg: React.FC<{ className?: string; tone?: 'default' | 'light' }> = ({
  className = 'w-9 h-9',
  tone = 'default',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Solid stylized B silhouette on the right with signature curved cutouts */}
    <path
      d="M28 8H40C47.5 8 52 12.6 52 18.8C52 23 49.8 26.2 46.6 28.2C52.6 30.2 56 35 56 41.5C56 50.2 49 56 39 56H28V50.2C36 49.4 43.2 44.5 47.4 36.2C43.2 27.9 36 22.8 28 22V8Z"
      fill={tone === 'light' ? '#16B5A6' : '#0F8B80'}
    />
    {/* Subtle signature crescent accents matching the 2K emblem */}
    <path
      d="M28 16.5C33.4 17.1 38.2 19.1 41.8 21.8C37.6 20 32.8 18.8 28 18.5V16.5Z"
      fill={tone === 'light' ? '#0B0F13' : '#FFFFFF'}
      fillOpacity={tone === 'light' ? '0.65' : '0.92'}
    />
    {/* Upper & lower optical eyelids */}
    <path
      d="M7 36C14 25.5 29.5 23.5 42.5 34.5C40.6 36.4 39.2 37.8 38.4 38.6C28.8 28.8 16.5 28.6 7 36Z"
      fill="#5AE3DB"
    />
    <path
      d="M11 41.2C18.5 48.2 30.5 48.5 39.5 42.2C30.2 46 19.6 45.4 11 41.2Z"
      fill="#5AE3DB"
    />
    {/* Luminous aqua iris */}
    <circle cx="26.5" cy="36.5" r="7.4" fill="#5AE3DB" />
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'compact',
  tone = 'default',
  className = '',
}) => {
  const [logoImgFailed, setLogoImgFailed] = useState(false);

  if (variant === 'stacked') {
    if (!logoImgFailed) {
      return (
        <div className={`flex flex-col items-center text-center select-none ${className}`}>
          <img
            src={BOUTIQUE_IMAGES.logo}
            alt="BENDOUBAJ OPTIC & OPTOMETRY — Pour une meilleure vue"
            width={2048}
            height={1308}
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            onError={() => setLogoImgFailed(true)}
            className="w-[172px] sm:w-[264px] h-auto object-contain"
          />
        </div>
      );
    }

    return (
      <div className={`flex flex-col items-center text-center select-none ${className}`}>
        <BrandMarkSvg className="w-16 h-16 mb-3" />
        <span className="text-lg font-semibold tracking-[0.14em] text-[#0F8B80]">
          BENDOUBAJ OPTIC&amp;OPTOMETRY
        </span>
        <span className="mt-1 text-[10px] font-medium tracking-[0.22em] text-[#14171A] uppercase">
          POUR UNE MEILLEURE VUE
        </span>
      </div>
    );
  }

  const isLight = tone === 'light';

  // Exact compact header lockup: "Bendoubaj Optic" single crisp line on mobile, 2-line lockup on sm+
  return (
    <span
      className={`inline-flex items-center gap-1.5 sm:gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      <BrandMarkSvg className="w-6 h-6 sm:w-9 sm:h-9 shrink-0" tone={tone} />
      <span className="flex flex-col leading-none text-start">
        <span
          className={`sm:hidden text-[13px] font-semibold tracking-[0.01em] transition-colors duration-300 ${
            isLight ? 'text-white' : 'text-[#0F8B80]'
          }`}
        >
          Bendoubaj Optic
        </span>
        <span
          className={`hidden sm:inline text-[16px] font-semibold tracking-[0.06em] transition-colors duration-300 ${
            isLight ? 'text-white' : 'text-[#0F8B80]'
          }`}
        >
          BENDOUBAJ
        </span>
        <span
          className={`hidden sm:block mt-0.5 text-[9.5px] font-medium tracking-[0.14em] uppercase transition-colors duration-300 ${
            isLight ? 'text-white/80' : 'text-[#14171A]'
          }`}
        >
          OPTIC &amp; OPTOMETRY
        </span>
      </span>
    </span>
  );
};
