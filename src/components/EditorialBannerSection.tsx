import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Language } from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import { EDITORIAL_BANNER_BG_IMAGE } from '../data/products';
import { ScrollReveal } from './ScrollReveal';

interface EditorialBannerSectionProps {
  lang: Language;
  onBookAppointment: () => void;
}

export const EditorialBannerSection: React.FC<EditorialBannerSectionProps> = ({
  lang,
  onBookAppointment,
}) => {
  const t = TRANSLATIONS[lang].editorialBanner;
  const isRtl = lang === 'ar';
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  // Smooth 60 FPS compositor-only parallax on scroll
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const section = sectionRef.current;
      const bg = bgRef.current;
      if (!section || !bg) return;

      const rect = section.getBoundingClientRect();
      const viewportH = window.innerHeight || 900;
      if (rect.bottom < -120 || rect.top > viewportH + 120) return;

      // Progress centered around 0 when section is centered in viewport
      const progress = (rect.top + rect.height / 2 - viewportH / 2) / viewportH;
      const offsetY = Math.max(-44, Math.min(44, progress * -48));
      bg.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0) scale(1.12)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="See the Beauty in All Things"
      className="relative min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] w-full overflow-hidden flex items-center justify-center bg-[#14171A] border-b border-[#E6E4DF]"
    >
      {/* Parallax High-Definition Editorial Backdrop */}
      <div
        ref={bgRef}
        className="absolute inset-0 will-change-transform motion-reduce:transform-none"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.12)' }}
        aria-hidden="true"
      >
        <img
          src={EDITORIAL_BANNER_BG_IMAGE}
          alt="Salon d'optique lumineux BENDOUBAJ OPTIC & OPTOMETRY à Chichaoua — See the Beauty in All Things"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Measured Atmospheric Scrim for Crisp White Editorial Typography */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#14171A]/62 via-[#14171A]/52 to-[#14171A]/68"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[920px] mx-auto px-6 lg:px-12 py-20 lg:py-28 text-center text-white">
        <ScrollReveal>
          <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.18em] text-[#E8F6F4]/90">
            {t.eyebrow}
          </p>

          <blockquote className="mt-5 font-signature italic text-[clamp(2.35rem,5.2vw,4.25rem)] font-medium leading-[1.08] tracking-[-0.01em] text-white drop-shadow-[0_2px_18px_rgba(20,23,26,0.35)]">
            “See the Beauty in All Things”
          </blockquote>

          <div
            className="mx-auto mt-6 h-px w-14 bg-[#C5A56A]/85"
            aria-hidden="true"
          />

          <p className="mt-6 text-[15px] sm:text-[17px] text-white/90 leading-[1.7] max-w-[56ch] mx-auto">
            {t.invitation}
          </p>

          <div className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={onBookAppointment}
              className="group min-h-[50px] inline-flex items-center justify-center gap-2.5 px-8 py-3 rounded-full bg-white/15 hover:bg-[#0F8B80] backdrop-blur-md border border-white/45 hover:border-[#0F8B80] text-white font-medium text-[14px] sm:text-[15px] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <span>{t.ctaBtn}</span>
              <ArrowRight
                className={`w-4 h-4 transition-transform duration-300 ${
                  isRtl
                    ? 'rotate-180 group-hover:-translate-x-1'
                    : 'group-hover:translate-x-1'
                }`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
