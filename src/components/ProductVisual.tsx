import React, { useState } from 'react';
import type { ColorOption, Product } from '../types/store';

interface ProductVisualProps {
  product: Pick<Product, 'visualKind' | 'imageUrl' | 'category'>;
  color: ColorOption;
  alt: string;
  className?: string;
}

/**
 * Renders either the studio product photograph (with zero-broken-image fallback)
 * or a refined architectural studio SVG plate on warm alabaster (#F7F6F2)
 * with smooth 1.04 hover zoom.
 */
export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  color,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.visualKind === 'photo' && product.imageUrl && !imgFailed) {
    return (
      <div
        className={`relative w-full aspect-[4/3] bg-[#F7F6F2] overflow-hidden flex items-center justify-center ${className}`}
      >
        <img
          src={product.imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07] will-change-transform motion-reduce:transform-none"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#14171A]/[0.05] via-transparent to-white/[0.12] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          aria-hidden="true"
        />
      </div>
    );
  }

  const primary = color.hex || '#14171A';
  const accent = color.secondaryHex || '#C5A56A';
  const isSun = product.category === 'sunglasses';
  const lensFill = isSun ? 'rgba(20, 23, 26, 0.72)' : 'rgba(232, 246, 244, 0.45)';

  return (
    <div
      className={`relative w-full aspect-[4/3] bg-[#F7F6F2] overflow-hidden flex items-center justify-center p-7 ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle soft gallery plinth shadow */}
      <div
        className="absolute inset-x-12 bottom-6 h-4 rounded-full bg-[#14171A]/[0.05] blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-110 group-hover:bg-[#14171A]/[0.08] pointer-events-none"
        aria-hidden="true"
      />

      <div className="w-full flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08] will-change-transform motion-reduce:transform-none">
        {product.visualKind === 'svg-cat-eye' && (
          <svg viewBox="0 0 320 140" className="w-full max-w-[236px] h-auto">
            <defs>
              <linearGradient
                id={`lens-ce-${primary.replace('#', '')}`}
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={isSun ? '#14171A' : '#FFFFFF'}
                  stopOpacity={isSun ? 0.85 : 0.8}
                />
                <stop
                  offset="100%"
                  stopColor={isSun ? '#3F464D' : '#E8F6F4'}
                  stopOpacity={isSun ? 0.62 : 0.55}
                />
              </linearGradient>
            </defs>
            <path d="M22 52 L8 56" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M298 52 L312 56" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M24 48 C48 44, 118 46, 134 62 C136 88, 116 108, 84 108 C48 108, 28 84, 24 48 Z"
              fill={`url(#lens-ce-${primary.replace('#', '')})`}
              stroke={primary}
              strokeWidth="5.8"
              strokeLinejoin="round"
            />
            <path
              d="M296 48 C272 44, 202 46, 186 62 C184 88, 204 108, 236 108 C272 108, 292 84, 296 48 Z"
              fill={`url(#lens-ce-${primary.replace('#', '')})`}
              stroke={primary}
              strokeWidth="5.8"
              strokeLinejoin="round"
            />
            <path
              d="M134 64 Q160 54 186 64"
              fill="none"
              stroke={accent}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="34" cy="54" r="2.2" fill={accent} />
            <circle cx="286" cy="54" r="2.2" fill={accent} />
          </svg>
        )}

        {product.visualKind === 'svg-square' && (
          <svg viewBox="0 0 320 140" className="w-full max-w-[236px] h-auto">
            <path d="M24 52 L10 52" stroke={primary} strokeWidth="3.8" strokeLinecap="round" />
            <path d="M296 52 L310 52" stroke={primary} strokeWidth="3.8" strokeLinecap="round" />
            <rect
              x="28"
              y="38"
              width="108"
              height="72"
              rx="14"
              fill={lensFill}
              stroke={primary}
              strokeWidth="6.2"
            />
            <rect
              x="184"
              y="38"
              width="108"
              height="72"
              rx="14"
              fill={lensFill}
              stroke={primary}
              strokeWidth="6.2"
            />
            <path
              d="M136 62 Q160 52 184 62"
              fill="none"
              stroke={primary}
              strokeWidth="5.8"
              strokeLinecap="round"
            />
            <rect x="35" y="49" width="8" height="3" rx="1.5" fill={accent} />
            <rect x="277" y="49" width="8" height="3" rx="1.5" fill={accent} />
          </svg>
        )}

        {(product.visualKind === 'svg-round' || product.visualKind === 'photo') && (
          <svg viewBox="0 0 320 140" className="w-full max-w-[232px] h-auto">
            <path d="M36 68 L16 68" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M284 68 L304 68" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="94" cy="72" r="46" fill={lensFill} stroke={primary} strokeWidth="5.2" />
            <circle cx="226" cy="72" r="46" fill={lensFill} stroke={primary} strokeWidth="5.2" />
            <path
              d="M140 68 Q160 56 180 68"
              fill="none"
              stroke={accent}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
        )}

        {product.visualKind === 'svg-rectangular' && (
          <svg viewBox="0 0 320 140" className="w-full max-w-[236px] h-auto">
            <rect
              x="28"
              y="44"
              width="110"
              height="58"
              rx="10"
              fill={lensFill}
              stroke={primary}
              strokeWidth="5.8"
            />
            <rect
              x="182"
              y="44"
              width="110"
              height="58"
              rx="10"
              fill={lensFill}
              stroke={primary}
              strokeWidth="5.8"
            />
            <path
              d="M138 64 Q160 56 182 64"
              fill="none"
              stroke={primary}
              strokeWidth="5.2"
              strokeLinecap="round"
            />
          </svg>
        )}

        {product.visualKind === 'svg-aviator' && (
          <svg viewBox="0 0 320 140" className="w-full max-w-[240px] h-auto">
            <path d="M98 34 L222 34" stroke={primary} strokeWidth="3" strokeLinecap="round" />
            <path
              d="M140 50 Q160 44 180 50"
              fill="none"
              stroke={primary}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M32 46 C44 34, 128 36, 138 52 C142 84, 118 112, 82 112 C48 112, 26 84, 32 46 Z"
              fill={lensFill}
              stroke={primary}
              strokeWidth="3.4"
            />
            <path
              d="M288 46 C276 34, 192 36, 182 52 C178 84, 202 112, 238 112 C272 112, 294 84, 288 46 Z"
              fill={lensFill}
              stroke={primary}
              strokeWidth="3.4"
            />
            <path d="M24 50 L12 50" stroke={primary} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M296 50 L308 50" stroke={primary} strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        )}

        {product.visualKind === 'svg-lens' && (
          <svg viewBox="0 0 240 160" className="w-full max-w-[186px] h-auto">
            <defs>
              <radialGradient id="optical-lens-disc" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="60%" stopColor="#E8F6F4" />
                <stop offset="100%" stopColor="#0F8B80" stopOpacity="0.22" />
              </radialGradient>
            </defs>
            <circle
              cx="96"
              cy="80"
              r="54"
              fill="url(#optical-lens-disc)"
              stroke="#0F8B80"
              strokeWidth="2"
            />
            <circle
              cx="144"
              cy="80"
              r="54"
              fill={primary === '#14171A' ? 'rgba(20,23,26,0.28)' : 'url(#optical-lens-disc)'}
              stroke="#0B6E65"
              strokeWidth="2"
            />
            <path
              d="M68 58 Q88 44 114 54"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M124 62 Q144 48 168 60"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>
        )}

        {product.visualKind === 'svg-contacts' && (
          <svg viewBox="0 0 240 160" className="w-full max-w-[186px] h-auto">
            <rect
              x="34"
              y="34"
              width="172"
              height="92"
              rx="16"
              fill="#FFFFFF"
              stroke="#E6E4DF"
              strokeWidth="2"
            />
            <circle
              cx="86"
              cy="80"
              r="28"
              fill="#E8F6F4"
              stroke="#0F8B80"
              strokeWidth="1.8"
            />
            <circle
              cx="154"
              cy="80"
              r="28"
              fill="#E8F6F4"
              stroke="#0F8B80"
              strokeWidth="1.8"
            />
            <path
              d="M72 74 Q86 60 100 74"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M140 74 Q154 60 168 74"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <text x="86" y="102" textAnchor="middle" fill="#0B6E65" fontSize="9" fontWeight="600">
              L
            </text>
            <text x="154" y="102" textAnchor="middle" fill="#0B6E65" fontSize="9" fontWeight="600">
              R
            </text>
          </svg>
        )}

        {product.visualKind === 'svg-spray' && (
          <svg viewBox="0 0 200 170" className="w-full max-w-[156px] h-auto">
            <rect x="86" y="22" width="28" height="20" rx="5" fill="#14171A" />
            <rect x="92" y="42" width="16" height="10" fill="#C5A56A" />
            <rect
              x="68"
              y="52"
              width="64"
              height="96"
              rx="14"
              fill="#FFFFFF"
              stroke="#0F8B80"
              strokeWidth="2"
            />
            <rect x="76" y="74" width="48" height="44" rx="6" fill="#E8F6F4" />
            <circle cx="100" cy="96" r="10" fill="none" stroke="#0F8B80" strokeWidth="2" />
            <circle cx="100" cy="96" r="3.2" fill="#0F8B80" />
            <path
              d="M122 28 L136 22 M124 33 L140 33 M122 38 L136 44"
              stroke="#C5A56A"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}

        {product.visualKind === 'svg-case' && (
          <svg viewBox="0 0 260 150" className="w-full max-w-[196px] h-auto">
            <rect x="30" y="42" width="200" height="72" rx="22" fill={primary} />
            <line
              x1="34"
              y1="78"
              x2="226"
              y2="78"
              stroke="#FFFFFF"
              strokeOpacity="0.24"
              strokeWidth="1.5"
            />
            <rect x="112" y="73" width="36" height="9" rx="4.5" fill="#C5A56A" />
          </svg>
        )}

        {product.visualKind === 'svg-cord' && (
          <svg viewBox="0 0 240 160" className="w-full max-w-[186px] h-auto">
            <path
              d="M66 36 C56 96, 86 132, 120 132 C154 132, 184 96, 174 36"
              fill="none"
              stroke={primary}
              strokeWidth="3"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
            <circle cx="66" cy="34" r="7" fill="none" stroke="#14171A" strokeWidth="2.2" />
            <circle cx="174" cy="34" r="7" fill="none" stroke="#14171A" strokeWidth="2.2" />
            <circle cx="120" cy="132" r="5" fill="#E8F6F4" stroke="#0F8B80" strokeWidth="2" />
          </svg>
        )}
      </div>
    </div>
  );
};
