import React from 'react';
import { BadgeCheck, Eye, Glasses, PackageCheck } from 'lucide-react';
import type { Language } from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import { BOUTIQUE_IMAGES } from '../data/products';

interface HeroSectionProps {
  lang: Language;
  onExploreCatalog: () => void;
  onBookAppointment: () => void;
}

const REASSURANCE_ICONS = [PackageCheck, Eye, BadgeCheck, Glasses];

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  onExploreCatalog,
  onBookAppointment,
}) => {
  const t = TRANSLATIONS[lang].hero;

  return (
    <section id="top" className="bg-white">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12 pt-10 pb-14 lg:pt-16 lg:pb-20">
        {/* Asymmetric 2-Column Editorial Hero matching Maquette 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Editorial Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.14em] text-[#5A626A]">
              {t.locationLine}
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.85rem,5.2vw,4.5rem)] font-medium text-[#14171A] leading-[1.06] tracking-[-0.02em]">
              {lang === 'ar' ? (
                <span className="leading-[1.24] font-semibold block">
                  من أجل
                  <br />
                  رؤية أفضل.
                </span>
              ) : lang === 'en' ? (
                <>
                  For a
                  <br />
                  clearer vision.
                </>
              ) : (
                <>
                  Pour une
                  <br />
                  meilleure vue.
                </>
              )}
            </h1>

            <p className="mt-6 text-[16px] text-[#5A626A] leading-[1.65] max-w-[44ch]">
              {t.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="min-h-[48px] inline-flex items-center justify-center px-7 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white font-medium text-[14px] sm:text-[15px] transition-colors duration-250 cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.ctaCatalog}
              </button>

              <button
                type="button"
                onClick={onBookAppointment}
                className="min-h-[48px] inline-flex items-center justify-center px-7 py-3 rounded-full border border-[#14171A]/75 hover:border-[#0F8B80] hover:text-[#0F8B80] bg-white text-[#14171A] font-medium text-[14px] sm:text-[15px] transition-colors duration-250 cursor-pointer whitespace-nowrap shrink-0"
              >
                {t.ctaAppointment}
              </button>
            </div>
          </div>

          {/* Right Structured 3-Photo Bento Grid matching Maquette 2 */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            {/* Top-Left: Studio Tortoiseshell Eyewear on Travertine */}
            <div className="aspect-[4/3] rounded-[16px] overflow-hidden bg-[#F7F6F2] border border-[#E6E4DF]">
              <img
                src={BOUTIQUE_IMAGES.travertineTortoise}
                alt="Monture optique écaille sur pierre travertin — BENDOUBAJ OPTIC & OPTOMETRY"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Top-Right: Real Luminous Boutique Interior with LED Shelving */}
            <div className="aspect-[4/3] rounded-[16px] overflow-hidden bg-[#F7F6F2] border border-[#E6E4DF]">
              <img
                src={BOUTIQUE_IMAGES.interior}
                alt="Intérieur lumineux de la boutique BENDOUBAJ OPTIC & OPTOMETRY à Chichaoua"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Bottom Landscape Span: Real Storefront Facade with B-Eye Logo & "See the Beauty" Mural */}
            <div className="col-span-2 aspect-[16/7.6] rounded-[16px] overflow-hidden bg-[#F7F6F2] border border-[#E6E4DF]">
              <img
                src={BOUTIQUE_IMAGES.facade}
                alt="Façade réelle BENDOUBAJ OPTIC & OPTOMETRY et fresque See the Beauty in All Things à Chichaoua"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[center_58%]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width 4-Column Reassurance Strip matching Maquette 2 */}
      <div className="bg-[#F7F6F2]/75 border-y border-[#E6E4DF]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E6E4DF]">
            {t.reassurance.map((item, idx) => {
              const Icon = REASSURANCE_ICONS[idx];
              return (
                <div
                  key={item.title}
                  className="flex items-center justify-start lg:justify-center gap-3 py-3 lg:py-1 lg:px-5"
                >
                  <Icon
                    className="w-[20px] h-[20px] text-[#14171A] shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="text-[14px] font-medium text-[#14171A] whitespace-nowrap">
                    {item.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
