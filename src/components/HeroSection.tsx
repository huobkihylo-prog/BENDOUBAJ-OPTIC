import React, { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  ChevronDown,
  Eye,
  Glasses,
  MapPin,
  PackageCheck,
  Phone,
} from 'lucide-react';
import type { Language } from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import { HERO_BG_IMAGE } from '../data/products';
import {
  GOOGLE_MAPS_URL,
  isBoutiqueOpenNow,
  STORE_PHONE_LOCAL,
  WHATSAPP_NUMBER_INTL,
} from '../utils/storeLogic';
import { WhatsAppIcon } from './SocialIcons';
import { ScrollReveal } from './ScrollReveal';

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
  const isRtl = lang === 'ar';
  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_NUMBER_INTL}`;

  const [openStatus, setOpenStatus] = useState(() => isBoutiqueOpenNow());
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLDivElement | null>(null);

  // Keep real-time opening status accurate every minute
  useEffect(() => {
    const interval = window.setInterval(() => {
      setOpenStatus(isBoutiqueOpenNow());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  // Smooth 60 FPS compositor-only parallax + subtle scale zoom on scroll
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const bg = heroBgRef.current;
    if (!bg) return;

    const flipX = isRtl ? -1 : 1;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      bg.style.transform = flipX === -1 ? 'scaleX(-1)' : 'none';
      return;
    }

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const section = heroSectionRef.current;
      const target = heroBgRef.current;
      if (!section || !target) return;

      const scrollY = window.scrollY;
      const maxRange = Math.max(section.offsetHeight, window.innerHeight || 900);
      if (scrollY > maxRange + 200) return;

      const progress = Math.max(0, Math.min(1, scrollY / maxRange));
      const translateY = progress * 64;
      const scale = 1.03 + progress * 0.08;
      target.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${(
        scale * flipX
      ).toFixed(4)}, ${scale.toFixed(4)})`;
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
  }, [isRtl]);

  return (
    <section id="top" className="bg-white">
      {/* FULL-SCREEN FHD/4K LUXURY HERO BANNER */}
      <div
        ref={heroSectionRef}
        className="relative min-h-[92vh] w-full overflow-hidden flex flex-col justify-between bg-[#14171A]"
      >
        {/* Parallax 4K Backdrop Photograph */}
        <div
          ref={heroBgRef}
          className="absolute inset-0 will-change-transform motion-reduce:transform-none"
          style={{
            transform: isRtl
              ? 'translate3d(0, 0, 0) scale(-1.03, 1.03)'
              : 'translate3d(0, 0, 0) scale(1.03)',
          }}
          aria-hidden="true"
        >
          <img
            src={HERO_BG_IMAGE}
            alt="BENDOUBAJ OPTIC & OPTOMETRY — Montures optiques de luxe et lumière naturelle à Chichaoua"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Directional Cinematic Scrim (Auto-Reverses in Arabic RTL) */}
        <div
          className={`absolute inset-0 ${
            isRtl
              ? 'bg-gradient-to-l from-[#14171A]/78 via-[#14171A]/45 to-[#14171A]/15'
              : 'bg-gradient-to-r from-[#14171A]/78 via-[#14171A]/45 to-[#14171A]/15'
          }`}
          aria-hidden="true"
        />

        {/* Top & Bottom Vertical Contrast Veil for Transparent Header & Bottom Bar */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#14171A]/48 via-transparent to-[#14171A]/52"
          aria-hidden="true"
        />

        {/* Main Hero Editorial Content */}
        <div className="relative z-10 flex-1 flex items-center">
          <div className="w-full max-w-[1280px] mx-auto px-6 lg:px-12 pt-28 sm:pt-32 pb-12">
            <div className="max-w-[760px] animate-rise-in">
              {/* Eyebrow + Real-Time Chichaoua Opening Status */}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
                <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.16em] text-white/85">
                  {t.locationLine}
                </p>

                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-3 w-px bg-white/30"
                />

                <span
                  data-testid="store-open-status"
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-medium backdrop-blur-md border ${
                    openStatus.isOpen
                      ? 'bg-[#0F8B80]/25 border-[#85E6E1]/40 text-[#E8F6F4]'
                      : 'bg-white/10 border-white/20 text-white/80'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      openStatus.isOpen ? 'bg-[#34D399]' : 'bg-white/45'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{openStatus.isOpen ? t.openNow : t.closedNow}</span>
                </span>
              </div>

              {/* Editorial Luxury Display Headline */}
              <h1 className="mt-5 font-display text-[clamp(3rem,6vw,5.15rem)] font-medium text-white leading-[1.04] tracking-[-0.02em] drop-shadow-[0_2px_20px_rgba(20,23,26,0.28)]">
                {lang === 'ar' ? (
                  <span className="leading-[1.22] font-semibold block">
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

              {/* Refined Subtitle */}
              <p className="mt-5 sm:mt-6 text-[15px] sm:text-[17px] text-white/88 leading-[1.68] max-w-[48ch]">
                {t.subtitle}
              </p>

              {/* 2 Primary Hero CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onExploreCatalog}
                  className="min-h-[50px] inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white font-medium text-[14px] sm:text-[15px] shadow-[0_10px_28px_rgba(15,139,128,0.32)] transition-all duration-250 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.ctaCatalog}
                </button>

                <button
                  type="button"
                  onClick={onBookAppointment}
                  className="min-h-[50px] inline-flex items-center justify-center px-8 py-3 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/40 text-white font-medium text-[14px] sm:text-[15px] transition-all duration-250 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.ctaAppointment}
                </button>
              </div>

              {/* Above-the-Fold Glassmorphic Quick-Contact Bar (Call • WhatsApp • Google Maps) */}
              <div
                className="mt-8 pt-6 border-t border-white/18"
                aria-label="Accès contact rapide"
                data-testid="hero-quick-contacts"
              >
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  {/* 1. Direct Phone Call */}
                  <a
                    href={`tel:+${WHATSAPP_NUMBER_INTL}`}
                    className="group w-full sm:w-auto min-h-[48px] px-4 sm:px-5 py-2.5 rounded-full sm:rounded-[14px] bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/25 hover:border-white/45 text-white text-[13px] font-medium inline-flex items-center justify-center sm:justify-start gap-2.5 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <span className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-[#0F8B80] inline-flex items-center justify-center transition-colors shrink-0">
                      <Phone className="w-4 h-4 text-white" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="whitespace-nowrap">
                      {t.quickCall} •{' '}
                      <span dir="ltr" className="tabular-price font-semibold">
                        {STORE_PHONE_LOCAL}
                      </span>
                    </span>
                  </a>

                  {/* 2. Official WhatsApp */}
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group w-full sm:w-auto min-h-[48px] px-4 sm:px-5 py-2.5 rounded-full sm:rounded-[14px] bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/25 hover:border-white/45 text-white text-[13px] font-medium inline-flex items-center justify-center sm:justify-start gap-2.5 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#0F8B80]/80 group-hover:bg-[#0F8B80] inline-flex items-center justify-center transition-colors shrink-0">
                      <WhatsAppIcon className="w-4 h-4 text-white" />
                    </span>
                    <span className="whitespace-nowrap">{t.quickWhatsApp}</span>
                  </a>

                  {/* 3. Google Maps Directions */}
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group w-full sm:w-auto min-h-[48px] px-4 sm:px-5 py-2.5 rounded-full sm:rounded-[14px] bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/25 hover:border-white/45 text-white text-[13px] font-medium inline-flex items-center justify-center sm:justify-start gap-2.5 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <span className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-[#C5A56A] inline-flex items-center justify-center transition-colors shrink-0">
                      <MapPin className="w-4 h-4 text-white" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="whitespace-nowrap">{t.quickMaps}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Discreet Animated Scroll Cue at Bottom of Hero */}
        <div className="relative z-10 pb-6 flex justify-center">
          <button
            type="button"
            onClick={onExploreCatalog}
            aria-label={t.scrollCue}
            className="group inline-flex flex-col items-center gap-1.5 text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            <span className="text-[11px] font-medium uppercase tracking-[0.18em]">
              {t.scrollCue}
            </span>
            <ChevronDown
              className="w-4 h-4 animate-scroll-cue"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Full-Width 4-Column Reassurance Strip */}
      <div className="bg-[#F7F6F2]/85 border-y border-[#E6E4DF]">
        <ScrollReveal className="max-w-[1280px] mx-auto px-6 lg:px-12 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E6E4DF]">
            {t.reassurance.map((item, idx) => {
              const Icon = REASSURANCE_ICONS[idx];
              return (
                <div
                  key={item.title}
                  className="flex items-center justify-start lg:justify-center gap-3 py-3 lg:py-1 lg:px-5"
                >
                  <Icon
                    className="w-[20px] h-[20px] text-[#0F8B80] shrink-0"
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
        </ScrollReveal>
      </div>
    </section>
  );
};
