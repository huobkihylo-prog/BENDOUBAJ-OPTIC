import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { Language } from '../types/store';
import {
  computeLayer1Time,
  computeLayer2Time,
  getHeroScrollConfig,
  HANDOFF_END_PROGRESS,
  HANDOFF_START_PROGRESS,
  INTRO_FADEOUT_END_PROGRESS,
  OUTRO_FADEIN_END_PROGRESS,
  OUTRO_FADEIN_START_PROGRESS,
  shouldSeekVideoFrame,
} from '../utils/heroScrubMath';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface HeroSectionProps {
  lang: Language;
  onExploreCatalog: () => void;
  onBookAppointment: () => void;
  onHeroExitChange?: (exited: boolean) => void;
}

interface HeroCopy {
  eyebrow: string;
  brandTitle: string;
  introSubtitle: string;
  scrollHint: string;
  outroEyebrow: string;
  outroTagline: string;
  ctaAppointment: string;
  ctaCatalog: string;
}

const HERO_COPY: Record<Language, HeroCopy> = {
  fr: {
    eyebrow: 'OPTICIENNE OPTOMÉTRISTE • CHICHAOUA',
    brandTitle: 'BENDOUBAJ OPTIC',
    introSubtitle: 'Pour une meilleure vue.',
    scrollHint: 'Défiler',
    outroEyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY',
    outroTagline: 'L’art de la précision visuelle à Chichaoua.',
    ctaAppointment: 'Prendre Rendez-vous',
    ctaCatalog: 'Découvrir le catalogue',
  },
  ar: {
    eyebrow: 'أخصائية البصريات وقياس النظر • شيشاوة',
    brandTitle: 'BENDOUBAJ OPTIC',
    introSubtitle: 'من أجل رؤية أفضل.',
    scrollHint: 'مرر للأسفل',
    outroEyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY',
    outroTagline: 'فن الدقة البصرية في شيشاوة.',
    ctaAppointment: 'حجز موعد',
    ctaCatalog: 'اكتشف التشكيلة',
  },
  en: {
    eyebrow: 'OPTICIAN & OPTOMETRIST • CHICHAOUA',
    brandTitle: 'BENDOUBAJ OPTIC',
    introSubtitle: 'For a clearer vision.',
    scrollHint: 'Scroll',
    outroEyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY',
    outroTagline: 'The art of visual clarity in Chichaoua.',
    ctaAppointment: 'Book Appointment',
    ctaCatalog: 'Explore Collection',
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  onExploreCatalog,
  onBookAppointment,
  onHeroExitChange,
}) => {
  const t = HERO_COPY[lang];
  const isRtl = lang === 'ar';

  const outerWrapperRef = useRef<HTMLElement | null>(null);
  const layer1WrapRef = useRef<HTMLDivElement | null>(null);
  const layer2WrapRef = useRef<HTMLDivElement | null>(null);
  const video1Ref = useRef<HTMLVideoElement | null>(null);
  const video2Ref = useRef<HTMLVideoElement | null>(null);
  const vignetteRef = useRef<HTMLDivElement | null>(null);
  const introOverlayRef = useRef<HTMLDivElement | null>(null);
  const outroOverlayRef = useRef<HTMLDivElement | null>(null);
  const onHeroExitChangeRef = useRef(onHeroExitChange);

  useEffect(() => {
    onHeroExitChangeRef.current = onHeroExitChange;
  }, [onHeroExitChange]);

  useEffect(() => {
    const outerWrapper = outerWrapperRef.current;
    const layer1Wrap = layer1WrapRef.current;
    const layer2Wrap = layer2WrapRef.current;
    const video1 = video1Ref.current;
    const video2 = video2Ref.current;
    const vignette = vignetteRef.current;
    const introOverlay = introOverlayRef.current;
    const outroOverlay = outroOverlayRef.current;

    if (
      !outerWrapper ||
      !layer1Wrap ||
      !layer2Wrap ||
      !vignette ||
      !introOverlay ||
      !outroOverlay
    ) {
      return;
    }

    if (video1) {
      video1.setAttribute('webkit-playsinline', 'true');
      video1.playsInline = true;
      video1.muted = true;
    }
    if (video2) {
      video2.setAttribute('webkit-playsinline', 'true');
      video2.playsInline = true;
      video2.muted = true;
    }

    const syncVideoFrames = (progress: number) => {
      if (video1 && Number.isFinite(video1.duration) && video1.duration > 0) {
        const targetTime = computeLayer1Time(progress, video1.duration);
        if (
          shouldSeekVideoFrame({
            readyState: video1.readyState,
            seeking: video1.seeking,
            currentTime: video1.currentTime,
            targetTime,
          })
        ) {
          try {
            video1.currentTime = targetTime;
          } catch {
            // Ignore transient media seek exceptions while buffering
          }
        }
      }

      if (video2 && Number.isFinite(video2.duration) && video2.duration > 0) {
        const targetTime = computeLayer2Time(progress, video2.duration);
        if (
          shouldSeekVideoFrame({
            readyState: video2.readyState,
            seeking: video2.seeking,
            currentTime: video2.currentTime,
            targetTime,
          })
        ) {
          try {
            video2.currentTime = targetTime;
          } catch {
            // Ignore transient media seek exceptions while buffering
          }
        }
      }
    };

    const handleVideoLoaded = (e: Event) => {
      const vid = e.currentTarget as HTMLVideoElement;
      vid.pause();
      const currentProgress = Number(outerWrapper.dataset.progress || '0');
      syncVideoFrames(Number.isFinite(currentProgress) ? currentProgress : 0);
    };

    video1?.addEventListener('loadedmetadata', handleVideoLoaded);
    video1?.addEventListener('loadeddata', handleVideoLoaded);
    video2?.addEventListener('loadedmetadata', handleVideoLoaded);
    video2?.addEventListener('loadeddata', handleVideoLoaded);

    // One-time gesture unlock for iOS Safari & Android Chrome frame scrubbing
    let videosUnlocked = false;
    const unlockVideosForScrubbing = () => {
      if (videosUnlocked) return;
      videosUnlocked = true;
      window.removeEventListener('touchstart', unlockVideosForScrubbing);
      window.removeEventListener('pointerdown', unlockVideosForScrubbing);

      const unlockVideo = (vid: HTMLVideoElement | null) => {
        if (!vid) return;
        const playResult = vid.play();
        if (playResult && typeof playResult.then === 'function') {
          playResult
            .then(() => {
              vid.pause();
              const currentProgress = Number(outerWrapper.dataset.progress || '0');
              syncVideoFrames(Number.isFinite(currentProgress) ? currentProgress : 0);
            })
            .catch(() => {});
        } else {
          vid.pause();
        }
      };

      unlockVideo(video1);
      unlockVideo(video2);
    };

    window.addEventListener('touchstart', unlockVideosForScrubbing, {
      once: true,
      passive: true,
    });
    window.addEventListener('pointerdown', unlockVideosForScrubbing, {
      once: true,
      passive: true,
    });

    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        isMobile: '(max-width: 767px)',
      },
      (context) => {
        const isMobile = Boolean(context.conditions?.isMobile);
        const { end: scrollEnd, pin: scrollPin, scrub: scrollScrub } =
          getHeroScrollConfig(isMobile);

        // Deterministic initial visual states
        gsap.set(layer1Wrap, { scale: 1, opacity: 1, force3D: true });
        gsap.set(layer2Wrap, {
          scale: 0.88,
          opacity: 0,
          filter: 'blur(10px)',
          force3D: true,
        });
        gsap.set(vignette, { opacity: 0 });
        gsap.set(introOverlay, { autoAlpha: 1, y: 0, force3D: true });
        gsap.set(outroOverlay, { autoAlpha: 0, y: 18, force3D: true });

        outerWrapper.dataset.progress = '0.000';
        onHeroExitChangeRef.current?.(false);

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: outerWrapper,
            pin: scrollPin,
            start: 'top top',
            end: scrollEnd,
            scrub: scrollScrub,
            invalidateOnRefresh: true,
            onEnter: () => onHeroExitChangeRef.current?.(false),
            onLeave: () => onHeroExitChangeRef.current?.(true),
            onEnterBack: () => onHeroExitChangeRef.current?.(false),
            onRefresh: (self) => {
              onHeroExitChangeRef.current?.(!self.isActive && self.progress >= 1);
            },
            onUpdate: () => {
              const p = tl.progress();
              outerWrapper.dataset.progress = p.toFixed(3);
              syncVideoFrames(p);
            },
          },
          onUpdate: () => {
            const p = tl.progress();
            outerWrapper.dataset.progress = p.toFixed(3);
            syncVideoFrames(p);
          },
        });

        // Anchor timeline duration to exact normalized [0, 1] scroll domain
        tl.to({}, { duration: 1 }, 0);

        // 1. Opening Lower-Edge Overlay fades out smoothly with autoAlpha: 0 BEFORE 20% scroll
        tl.to(
          introOverlay,
          {
            autoAlpha: 0,
            y: 12,
            duration: INTRO_FADEOUT_END_PROGRESS - 0.04,
            ease: 'power2.inOut',
          },
          0.04
        );

        // 2. Seamless Handoff (58% -> 72%) — screen stays 100% free of text across the zoom & transition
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

        // 3. Final Short Tagline + Existing Hero CTA Buttons fade in gently between 78% and 92% scroll
        tl.to(
          outroOverlay,
          {
            autoAlpha: 1,
            y: 0,
            duration: OUTRO_FADEIN_END_PROGRESS - OUTRO_FADEIN_START_PROGRESS,
            ease: 'power2.out',
          },
          OUTRO_FADEIN_START_PROGRESS
        );
      },
      outerWrapperRef
    );

    return () => {
      window.removeEventListener('touchstart', unlockVideosForScrubbing);
      window.removeEventListener('pointerdown', unlockVideosForScrubbing);
      video1?.removeEventListener('loadedmetadata', handleVideoLoaded);
      video1?.removeEventListener('loadeddata', handleVideoLoaded);
      video2?.removeEventListener('loadedmetadata', handleVideoLoaded);
      video2?.removeEventListener('loadeddata', handleVideoLoaded);
      mm.revert();
    };
  }, []);

  return (
    <section
      id="top"
      ref={outerWrapperRef}
      data-testid="gsap-hero-section"
      data-progress="0.000"
      className="relative w-full h-[260vh] md:h-[460vh] bg-[#09090B] select-none"
    >
      {/* Native CSS Sticky Stage — fills 100lvh so mobile toolbar collapse never exposes a white gap */}
      <div
        data-testid="hero-sticky-stage"
        className="sticky top-0 w-full h-[100lvh] min-h-[100vh] overflow-hidden bg-[#09090B]"
      >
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
            autoPlay={false}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover max-md:object-center"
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
            autoPlay={false}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover max-md:object-[54%_center]"
          />
        </div>

        {/* Subtle Dark Radial Vignette Handoff Bridge (58% -> 72% ONLY) — full 100lvh coverage */}
        <div
          ref={vignetteRef}
          data-testid="hero-handoff-vignette"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none will-change-[opacity]"
          style={{
            opacity: 0,
            background:
              'radial-gradient(circle at 50% 50%, rgba(9,9,11,0.34) 0%, rgba(9,9,11,0.82) 64%, #09090B 100%)',
          }}
        />

        {/* Dynamic Visible Viewport Frame (100dvh) — keeps text & CTAs above mobile browser chrome before & after toolbar hide */}
        <div
          data-testid="hero-dynamic-viewport-frame"
          className="absolute top-0 left-0 w-full h-[100dvh] pointer-events-none"
        >
          {/* Shallow Bottom 25% Gradient ONLY — Upper 75% of video stays 100% bright & vivid */}
          <div
            aria-hidden="true"
            data-testid="hero-bottom-gradient"
            className="absolute inset-x-0 bottom-0 h-[25%] pointer-events-none bg-gradient-to-t from-black/50 via-black/15 to-transparent"
          />

          {/* OPENING EDITORIAL OVERLAY — Lower-edge minimal layout, fades out (autoAlpha: 0) before 20% */}
          <div
            ref={introOverlayRef}
            data-testid="hero-intro-overlay"
            className="absolute inset-x-0 bottom-16 md:bottom-14 max-md:pb-[env(safe-area-inset-bottom)] z-10 px-5 sm:px-6 lg:px-12 pointer-events-none will-change-[transform,opacity]"
          >
            <div className="max-w-[1280px] mx-auto flex items-end justify-between gap-6 pointer-events-none">
              <div className="pointer-events-none max-w-[460px]">
                <p className="text-[9.5px] md:text-[11px] font-medium uppercase tracking-[0.18em] md:tracking-[0.22em] text-white/75 [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
                  {t.eyebrow}
                </p>
                <h1 className="mt-1.5 md:mt-2 font-display text-[1.45rem] sm:text-[1.65rem] md:text-[clamp(1.75rem,3vw,2.65rem)] font-normal text-white leading-[1.1] tracking-[0.06em] [text-shadow:0_2px_18px_rgba(0,0,0,0.45)]">
                  {t.brandTitle}
                </h1>
                <p className="mt-1 md:mt-1.5 text-[12.5px] sm:text-[13.5px] md:text-[15px] text-white/82 font-light tracking-[0.02em] [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
                  {t.introSubtitle}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="hidden sm:inline-flex items-center gap-2 text-white/75 pb-1 pointer-events-none [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]"
              >
                <span className="text-[10.5px] font-medium uppercase tracking-[0.22em]">
                  {t.scrollHint}
                </span>
                <ChevronDown className="w-3.5 h-3.5 animate-scroll-cue" strokeWidth={1.6} />
              </div>
            </div>
          </div>

          {/* CLOSING EDITORIAL TAGLINE + HERO CTAs — Lower edge, fades in gently 78% -> 92% */}
          <div
            ref={outroOverlayRef}
            data-testid="hero-outro-overlay"
            className="absolute inset-x-0 bottom-16 md:bottom-14 max-md:pb-[env(safe-area-inset-bottom)] z-20 px-5 sm:px-6 lg:px-12 pointer-events-none will-change-[transform,opacity]"
            style={{ opacity: 0, visibility: 'hidden' }}
          >
            <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-3.5 md:gap-6 pointer-events-none">
              <div className="pointer-events-none max-w-[480px]">
                <p className="text-[9.5px] md:text-[11px] font-medium uppercase tracking-[0.18em] md:tracking-[0.22em] text-[#85E6E1] [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
                  {t.outroEyebrow}
                </p>
                <h2 className="mt-1 md:mt-1.5 font-display text-[1.2rem] sm:text-[1.35rem] md:text-[clamp(1.45rem,2.4vw,2.15rem)] font-normal text-white leading-[1.22] md:leading-[1.18] [text-shadow:0_2px_16px_rgba(0,0,0,0.45)]">
                  {t.outroTagline}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 md:gap-3 pointer-events-none">
                <button
                  type="button"
                  onClick={onBookAppointment}
                  className="pointer-events-auto min-h-[42px] md:min-h-[46px] inline-flex items-center justify-center gap-2 px-4 md:px-6 py-2 md:py-2.5 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[12.5px] md:text-[14px] font-medium shadow-[0_10px_28px_rgba(15,139,128,0.34)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.ctaAppointment}</span>
                  <ArrowRight
                    className={`w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={onExploreCatalog}
                  className="pointer-events-auto min-h-[42px] md:min-h-[46px] inline-flex items-center justify-center px-4 md:px-6 py-2 md:py-2.5 rounded-full bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/35 text-white text-[12.5px] md:text-[14px] font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.ctaCatalog}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
