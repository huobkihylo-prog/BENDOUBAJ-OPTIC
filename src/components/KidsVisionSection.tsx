import React, { useState } from 'react';
import { Eye, Glasses, ShieldCheck } from 'lucide-react';
import type { Language } from '../types/store';
import { KIDS_CORNER_IMAGE } from '../data/products';
import { TRANSLATIONS } from '../data/translations';
import { ScrollReveal } from './ScrollReveal';

interface KidsVisionSectionProps {
  lang: Language;
  onBrowseKidsFrames: () => void;
  onBookKidsExam: () => void;
}

const FEATURE_ICONS = [Glasses, Eye, ShieldCheck];
const FEATURE_BADGE_STYLES = [
  'bg-[#D8F0FE] border-[#BAE6FD] text-[#0369A1]',
  'bg-[#FEF0B8] border-[#FDE047] text-[#A16207]',
  'bg-[#FFE2DC] border-[#FECACA] text-[#C2410C]',
];

export const KidsVisionSection: React.FC<KidsVisionSectionProps> = ({
  lang,
  onBrowseKidsFrames,
  onBookKidsExam,
}) => {
  const t = TRANSLATIONS[lang].kidsCorner;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="espace-enfants"
      aria-labelledby="kids-vision-heading"
      className="scroll-mt-20 bg-white py-12 lg:py-20 border-b border-[#E6E4DF]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-12">
        <ScrollReveal>
          <div className="rounded-[20px] bg-gradient-to-br from-[#EAF6FE] via-[#FFFDF2] to-[#FEF5DC] border border-[#D7EAF7] p-6 sm:p-8 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Visual Column: Bright Editorial Portrait of a Smiling Child Wearing Modern Frames */}
              <div className="lg:col-span-5 flex">
                <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:min-h-[380px] rounded-[16px] overflow-hidden bg-white border border-white/90 shadow-sm">
                  {!imgFailed ? (
                    <img
                      src={KIDS_CORNER_IMAGE}
                      alt={t.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#D8F0FE] to-[#FEF5DC] flex flex-col items-center justify-center p-6 text-center">
                      <Glasses className="w-12 h-12 text-[#0F8B80]" strokeWidth={1.3} />
                      <p className="mt-3 font-display text-xl text-[#14171A]">{t.title}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Content Column: Playful Reassuring Guidance for Parents + 2 Direct CTAs */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0369A1]">
                  {t.eyebrow}
                </p>

                <h2
                  id="kids-vision-heading"
                  className="mt-2 font-display text-[clamp(2rem,3.3vw,2.85rem)] font-medium text-[#14171A] leading-[1.08]"
                >
                  {t.title}
                </h2>

                <p className="mt-3.5 text-[15px] text-[#4B5563] leading-[1.68] max-w-[54ch]">
                  {t.subtitle}
                </p>

                {/* 3 Clear Parent Points with Playful Pastel Circular Icon Badges */}
                <ul className="mt-6 space-y-4">
                  {t.points.map((point, idx) => {
                    const Icon = FEATURE_ICONS[idx] ?? Glasses;
                    const badgeStyle = FEATURE_BADGE_STYLES[idx] ?? FEATURE_BADGE_STYLES[0];
                    return (
                      <li key={point.title} className="flex items-start gap-3.5">
                        <span
                          className={`w-10 h-10 rounded-full border inline-flex items-center justify-center shrink-0 mt-0.5 shadow-xs ${badgeStyle}`}
                        >
                          <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-[14px] sm:text-[15px] font-semibold text-[#14171A] leading-snug">
                            {point.title}
                          </p>
                          <p className="mt-0.5 text-[13.5px] text-[#5A626A] leading-relaxed">
                            {point.detail}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* 2 Direct Action Buttons */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onBrowseKidsFrames}
                    className="min-h-[48px] px-7 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white font-medium text-[14px] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                  >
                    {t.ctaFrames}
                  </button>

                  <button
                    type="button"
                    onClick={onBookKidsExam}
                    className="min-h-[48px] px-7 py-3 rounded-full bg-white/95 hover:bg-white border border-[#CDE3F3] hover:border-[#0F8B80] text-[#14171A] hover:text-[#0B6E65] font-medium text-[14px] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                  >
                    {t.ctaAppointment}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
