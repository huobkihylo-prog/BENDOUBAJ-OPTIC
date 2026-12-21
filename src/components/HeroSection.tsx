import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { Language } from '../types/store';
import {
  computeLayer1Time,
  computeLayer2Time,
  HANDOFF_END_PROGRESS,
  HANDOFF_START_PROGRESS,
  INTRO_FADEOUT_END_PROGRESS,
  isHeroCtaInteractive,
  OUTRO_FADEIN_START_PROGRESS,
} from '../utils/heroScrubMath';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  lang: Language;
  onExploreCatalog: () => void;
  onBookAppointment: () => void;
}

interface HeroCopy {
  eyebrow: string;
  brandTitle: string;
  introSubtitle: string;
  scrollHint: string;
  outroEyebrow: string;
  outroHeadline: string;
  outroSubtitle: string;
  ctaAppointment: string;
}

const HERO_COPY: Record<Language, HeroCopy> = {
  fr: {
    eyebrow: 'OPTICIENNE OPTOMÉTRISTE • CHICHAOUA',
    brandTitle: 'BENDOUBAJ OPTIC',
    introSubtitle: 'Pour une meilleure vue.',
    scrollHint: 'Défiler',
    outroEyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY',
    outroHeadline: 'L’art de la précision visuelle.',
    outroSubtitle:
      'Examen de la vue complet et montures d’exception avec Zayneb Bendoubaj à Chichaoua.',
    ctaAppointment: 'Prendre Rendez-vous',
  },
  ar: {
    eyebrow: 'أخصائية البصريات وقياس النظر • شيشاوة',
    brandTitle: 'BENDOUBAJ OPTIC',
    introSubtitle: 'من أجل رؤية أفضل.',
    scrollHint: 'مرر للأسفل',
    outroEyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY',
    outroHeadline: 'فن الدقة البصرية.',
    outroSubtitle:
      'فحص نظر شامل وإطارات مختارة بعناية مع الأخصائية زينب بن دباج في شيشاوة.',
    ctaAppointment: 'حجز موعد',
  },
  en: {
    eyebrow: 'OPTICIAN & OPTOMETRIST • CHICHAOUA',
    brandTitle: 'BENDOUBAJ OPTIC',
    introSubtitle: 'For a clearer vision.',
    scrollHint: 'Scroll',
    outroEyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY',
    outroHeadline: 'The art of visual clarity.',
    outroSubtitle:
      'Precision optometry examination and curated eyewear with Zayneb Bendoubaj in Chichaoua.',
    ctaAppointment: 'Book Appointment',
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  onBookAppointment,
}) => {
  const t = HERO_COPY[lang];
  const isRtl = lang === 'ar';

  const sectionRef = useRef<HTMLElement | null>(null);
  const layer1WrapRef = useRef<HTMLDivElement | null>(null);
  const layer2WrapRef = useRef<HTMLDivElement | null>(null);
  const video1Ref = useRef<HTMLVideoElement | null>(null);
  const video2Ref = useRef<HTMLVideoElement | null>(null);
  const vignetteRef = useRef<HTMLDivElement | null>(null);
  const introOverlayRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const outroOverlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const layer1Wrap = layer1WrapRef.current;
    const layer2Wrap = layer2WrapRef.current;
    const video1 = video1Ref.current;
    const video2 = video2Ref.current;
    const vignette = vignetteRef.current;
    const introOverlay = introOverlayRef.current;
    const scrollCue = scrollCueRef.current;
    const outroOverlay = outroOverlayRef.current;

    if (
      !section ||
      !layer1Wrap ||
      !layer2Wrap ||
      !vignette ||
      !introOverlay ||
      !scrollCue ||
      !outroOverlay
    ) {
      return;
    }

    const syncVideoFrames = (progress: number) => {
      if (video1 && video1.readyState >= 1 && Number.isFinite(video1.duration) && video1.duration > 0) {
        const target1 = computeLayer1Time(progress, video1.duration);
        if (!video1.seeking && Math.abs(video1.currentTime - target1) > 0.016) {
          try {
            video1.currentTime = target1;
          } catch {
            // Ignore transient media seek exceptions while buffering
          }
        }
      }

      if (video2 && video2.readyState >= 1 && Number.isFinite(video2.duration) && video2.duration > 0) {
        const target2 = computeLayer2Time(progress, video2.duration);
        if (!video2.seeking && Math.abs(video2.currentTime - target2) > 0.016) {
          try {
            video2.currentTime = target2;
          } catch {
            // Ignore transient media seek exceptions while buffering
          }
        }
      }
    };

    const handleVideoLoaded = (e: Event) => {
      const vid = e.currentTarget as HTMLVideoElement;
      vid.pause();
      const currentProgress = Number(section.dataset.progress || '0');
      syncVideoFrames(Number.isFinite(currentProgress) ? currentProgress : 0);
    };

    video1?.addEventListener('loadedmetadata', handleVideoLoaded);
    video2?.addEventListener('loadedmetadata', handleVideoLoaded);

    const ctx = gsap.context(() => {
      // Deterministic initial visual states
      gsap.set(layer1Wrap, { scale: 1, opacity: 1, force3D: true });
      gsap.set(layer2Wrap, {
        scale: 0.88,
        opacity: 0,
        filter: 'blur(10px)',
        force3D: true,
      });
      gsap.set(vignette, { opacity: 0 });
      gsap.set(introOverlay, { opacity: 1, y: 0, force3D: true });
      gsap.set(scrollCue, { opacity: 1, y: 0, force3D: true });
      gsap.set(outroOverlay, { opacity: 0, y: 24, force3D: true });

      outroOverlay.style.pointerEvents = 'none';
      outroOverlay.setAttribute('aria-hidden', 'true');
      section.dataset.progress = '0.000';

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          pin: true,
          start: 'top top',
          end: '+=3800',
          scrub: 1.2,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          const p = tl.progress();
          section.dataset.progress = p.toFixed(3);
          syncVideoFrames(p);

          const ctaActive = isHeroCtaInteractive(p);
          outroOverlay.style.pointerEvents = ctaActive ? 'auto' : 'none';
          outroOverlay.setAttribute('aria-hidden', ctaActive ? 'false' : 'true');
        },
      });

      // Anchor timeline duration to exact normalized [0, 1] scroll domain
      tl.to({}, { duration: 1 }, 0);

      // 1. Opening Editorial Overlay ("BENDOUBAJ OPTIC") fades out cleanly before 28%
      tl.to(
        introOverlay,
        {
          opacity: 0,
          y: -26,
          duration: INTRO_FADEOUT_END_PROGRESS - 0.08,
          ease: 'power2.inOut',
        },
        0.08
      );

      tl.to(
        scrollCue,
        {
          opacity: 0,
          y: 12,
          duration: 0.14,
          ease: 'power1.out',
        },
        0.04
      );

      // 2. Seamless Handoff (58% -> 72%):
      //    - Layer 1 scales to 1.18 and fades opacity to 0
      //    - Subtle dark radial vignette bridges smoothly across midpoint
      //    - Layer 2 scales 0.88 -> 1.0, fades opacity 0 -> 1, and clears blur
      const handoffDuration = HANDOFF_END_PROGRESS - HANDOFF_START_PROGRESS; // 0.14
      const handoffMid = HANDOFF_START_PROGRESS + handoffDuration * 0.5; // 0.65

      tl.to(
        layer1Wrap,
        {
          scale: 1.18,
          opacity: 0,
          duration: handoffDuration,
          ease: 'power2.inOut',
        },
        HANDOFF_START_PROGRESS
      );

      tl.to(
        vignette,
        {
          opacity: 0.82,
          duration: handoffDuration * 0.5,
          ease: 'sine.inOut',
        },
        HANDOFF_START_PROGRESS
      );

      tl.to(
        vignette,
        {
          opacity: 0,
          duration: handoffDuration * 0.5,
          ease: 'sine.inOut',
        },
        handoffMid
      );

      tl.to(
        layer2Wrap,
        {
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: handoffDuration,
          ease: 'power2.out',
        },
        HANDOFF_START_PROGRESS
      );

      // 3. Closing Editorial Overlay + Appointment CTA fades in cleanly after 76%
      tl.to(
        outroOverlay,
        {
          opacity: 1,
          y: 0,
          duration: 0.14,
          ease: 'power2.out',
        },
        OUTRO_FADEIN_START_PROGRESS
      );
    }, sectionRef);

    return () => {
      video1?.removeEventListener('loadedmetadata', handleVideoLoaded);
      video2?.removeEventListener('loadedmetadata', handleVideoLoaded);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      data-testid="gsap-hero-section"
      data-progress="0.000"
      className="relative w-full h-[100vh] overflow-hidden bg-[#09090B] select-none"
    >
      {/* Subtle Architectural Obsidian Studio Backlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 72% 58% at 50% 48%, rgba(255,255,255,0.045) 0%, rgba(15,139,128,0.03) 38%, #09090B 82%)',
        }}
      />

      {/* LAYER 2: "/clip2-smooth.mp4" — scales 0.88 -> 1.0 & unblurs 58%-72%, scrubs 58%-100% */}
      <div
        ref={layer2WrapRef}
        data-testid="hero-layer-2"
        className="absolute inset-0 w-full h-full will-change-[transform,opacity,filter]"
      >
        <video
          ref={video2Ref}
          src="/clip2-smooth.mp4"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="w-full h-full object-cover"
        />
      </div>

      {/* LAYER 1: "/clip1-smooth.mp4" — scrubs 0%-72%, scales to 1.18 & fades 58%-72% */}
      <div
        ref={layer1WrapRef}
        data-testid="hero-layer-1"
        className="absolute inset-0 w-full h-full will-change-[transform,opacity]"
      >
        <video
          ref={video1Ref}
          src="/clip1-smooth.mp4"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Subtle Dark Radial Vignette Handoff Bridge (58% -> 72%) */}
      <div
        ref={vignetteRef}
        data-testid="hero-handoff-vignette"
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none will-change-[opacity]"
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle at 50% 50%, rgba(9,9,11,0.34) 0%, rgba(9,9,11,0.82) 64%, #09090B 100%)',
        }}
      />

      {/* Measured Editorial Contrast Scrim for Crisp Typography & Fixed Navbar Legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#09090B]/58 via-[#09090B]/18 to-[#09090B]/68"
      />

      {/* OPENING EDITORIAL OVERLAY — Fades out cleanly before 28% */}
      <div
        ref={introOverlayRef}
        data-testid="hero-intro-overlay"
        className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center pointer-events-none will-change-[transform,opacity]"
      >
        <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.24em] text-white/70">
          {t.eyebrow}
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.75rem,7.2vw,6.25rem)] font-medium text-white leading-[1.02] tracking-[0.06em] drop-shadow-[0_4px_30px_rgba(9,9,11,0.55)]">
          {t.brandTitle}
        </h1>
        <p className="mt-4 text-[15px] sm:text-[18px] text-white/80 font-light tracking-[0.02em] max-w-[42ch]">
          {t.introSubtitle}
        </p>
      </div>

      {/* Subtle Bottom Scroll Indicator (fades out early) */}
      <div
        ref={scrollCueRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-1.5 text-white/70 pointer-events-none will-change-[transform,opacity]"
      >
        <span className="text-[11px] font-medium uppercase tracking-[0.22em]">
          {t.scrollHint}
        </span>
        <ChevronDown className="w-4 h-4 animate-scroll-cue" strokeWidth={1.5} />
      </div>

      {/* CLOSING EDITORIAL OVERLAY + APPOINTMENT CTA — Fades in cleanly after 76% */}
      <div
        ref={outroOverlayRef}
        data-testid="hero-outro-overlay"
        aria-hidden="true"
        className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center will-change-[transform,opacity]"
        style={{ opacity: 0, pointerEvents: 'none' }}
      >
        <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.22em] text-[#85E6E1]">
          {t.outroEyebrow}
        </p>
        <h2 className="mt-4 font-display text-[clamp(2.25rem,5.4vw,4.5rem)] font-medium text-white leading-[1.08] max-w-[18ch] drop-shadow-[0_4px_28px_rgba(9,9,11,0.55)]">
          {t.outroHeadline}
        </h2>
        <p className="mt-4 text-[15px] sm:text-[17px] text-white/82 leading-[1.65] max-w-[48ch]">
          {t.outroSubtitle}
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={onBookAppointment}
            className="min-h-[50px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] sm:text-[15px] font-medium shadow-[0_14px_34px_rgba(15,139,128,0.38)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            <span>{t.ctaAppointment}</span>
            <ArrowRight
              className={`w-4 h-4 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  );
};
