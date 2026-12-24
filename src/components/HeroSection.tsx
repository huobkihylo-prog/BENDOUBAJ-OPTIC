import React, { useEffect, useRef } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { Language } from '../types/store';
import {
  computeGoldenBeamState,
  computeHeroScrollProgress,
  computeScrollHintOpacity,
  computeSegmentFill,
  computeStageCaptionState,
  computeStageVideoOpacity,
  computeStageVideoTime,
  getActiveHeroStage,
  HERO_LERP_SMOOTHING,
  shouldSeekVideoFrame,
  stepHeroSmoothedProgress,
} from '../utils/heroScrubMath';

interface HeroSectionProps {
  lang: Language;
  onExploreCatalog: () => void;
  onBookAppointment: () => void;
  onHeroExitChange?: (exited: boolean) => void;
}

interface HeroStageCopy {
  era: string;
  title: string;
  subtitle: string;
}

interface HeroNarrativeCopy {
  stages: [HeroStageCopy, HeroStageCopy, HeroStageCopy, HeroStageCopy];
  scrollHint: string;
  ctaAppointment: string;
  ctaCatalog: string;
  ariaLabel: string;
}

interface HeroVideoConfig {
  src: string;
  objectPositionClass: string;
}

const HERO_VIDEO_LAYERS: readonly [
  HeroVideoConfig,
  HeroVideoConfig,
  HeroVideoConfig,
  HeroVideoConfig,
] = [
  {
    src: '/hero-1.mp4',
    objectPositionClass: 'object-[50%_28%] md:object-[50%_32%] lg:object-center',
  },
  {
    src: '/hero-2.mp4',
    objectPositionClass: 'object-[50%_28%] md:object-[50%_32%] lg:object-center',
  },
  {
    src: '/hero-3.mp4',
    objectPositionClass: 'object-[50%_28%] md:object-[50%_32%] lg:object-center',
  },
  {
    src: '/hero-4.mp4',
    objectPositionClass: 'object-[84%_18%] md:object-[80%_20%] lg:object-center',
  },
] as const;

const HERO_NARRATIVE: Record<Language, HeroNarrativeCopy> = {
  fr: {
    ariaLabel: 'Le Fil de Lumière — Histoire de la clarté optique jusqu’à BENDOUBAJ OPTIC',
    scrollHint: 'Défiler',
    ctaAppointment: 'Prendre Rendez-vous',
    ctaCatalog: 'Découvrir le catalogue',
    stages: [
      {
        era: 'XIᵉ SIÈCLE',
        title: 'Ibn al-Haytham',
        subtitle: 'Les origines de la lumière et des lentilles.',
      },
      {
        era: 'XVIIᵉ SIÈCLE',
        title: 'Isaac Newton',
        subtitle: 'La révélation du spectre et de la lumière pure.',
      },
      {
        era: 'XVIIIᵉ SIÈCLE',
        title: 'Benjamin Franklin',
        subtitle: "L'invention des verres à double foyer.",
      },
      {
        era: "AUJOURD'HUI",
        title: 'BENDOUBAJ OPTIC',
        subtitle: "L'héritage de la clarté, au service de votre regard.",
      },
    ],
  },
  ar: {
    ariaLabel: 'خيط النور — تاريخ البصريات من ابن الهيثم إلى BENDOUBAJ OPTIC',
    scrollHint: 'مرر للأسفل',
    ctaAppointment: 'حجز موعد',
    ctaCatalog: 'اكتشف التشكيلة',
    stages: [
      {
        era: 'القرن الحادي عشر',
        title: 'ابن الهيثم',
        subtitle: 'أصل علم البصريات والعدسات.',
      },
      {
        era: 'القرن السابع عشر',
        title: 'إسحاق نيوتن',
        subtitle: 'اكتشاف طيف الضوء النقي.',
      },
      {
        era: 'القرن الثامن عشر',
        title: 'بنجامين فرانكلين',
        subtitle: 'ابتكار النظارات ثنائية البؤرة.',
      },
      {
        era: 'اليوم',
        title: 'BENDOUBAJ OPTIC',
        subtitle: 'إرث الوضوح، في خدمة نظرك.',
      },
    ],
  },
  en: {
    ariaLabel: 'Le Fil de Lumière — The story of optical clarity to BENDOUBAJ OPTIC',
    scrollHint: 'Scroll',
    ctaAppointment: 'Book Appointment',
    ctaCatalog: 'Explore Collection',
    stages: [
      {
        era: '11TH CENTURY',
        title: 'Ibn al-Haytham',
        subtitle: 'The origins of optics and lenses.',
      },
      {
        era: '17TH CENTURY',
        title: 'Isaac Newton',
        subtitle: 'Unveiling the pure spectrum of light.',
      },
      {
        era: '18TH CENTURY',
        title: 'Benjamin Franklin',
        subtitle: 'The invention of bifocal lenses.',
      },
      {
        era: 'TODAY',
        title: 'BENDOUBAJ OPTIC',
        subtitle: 'A legacy of clarity, tailored to your vision.',
      },
    ],
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  onExploreCatalog,
  onBookAppointment,
  onHeroExitChange,
}) => {
  const t = HERO_NARRATIVE[lang];
  const isRtl = lang === 'ar';

  const outerWrapperRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([null, null, null, null]);
  const videoWrapRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);
  const captionRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);
  const segmentFillRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);
  const goldenBeamRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);

  const onHeroExitChangeRef = useRef(onHeroExitChange);
  const lastHeroExitedRef = useRef<boolean | null>(null);

  useEffect(() => {
    onHeroExitChangeRef.current = onHeroExitChange;
  }, [onHeroExitChange]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const outerWrapper = outerWrapperRef.current;
    if (!outerWrapper) return;

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = Boolean(mediaQuery?.matches);

    // Ensure mobile Safari inline playback attributes on all 4 video layers
    videoRefs.current.forEach((vid) => {
      if (!vid) return;
      vid.setAttribute('webkit-playsinline', 'true');
      vid.setAttribute('playsinline', 'true');
      vid.playsInline = true;
      vid.muted = true;
      vid.disablePictureInPicture = true;
    });

    let targetProgress = 0;
    let currentProgress = 0;
    let lastFrameTs = 0;
    let rafId = 0;
    let isNearViewport = true;

    const syncNavbarState = (rect: DOMRect) => {
      // Keep Navbar transparent while Hero sticky stage occupies viewport; transition once Hero leaves
      const exited = rect.bottom <= 80;
      if (lastHeroExitedRef.current !== exited) {
        lastHeroExitedRef.current = exited;
        onHeroExitChangeRef.current?.(exited);
      }
    };

    const syncVideoFrames = (progress: number) => {
      for (let i = 0; i < 4; i++) {
        const vid = videoRefs.current[i];
        if (!vid) continue;
        const duration = vid.duration;
        if (!Number.isFinite(duration) || duration <= 0) continue;

        const targetTime = computeStageVideoTime(i as 0 | 1 | 2 | 3, progress, duration);
        if (
          shouldSeekVideoFrame({
            readyState: vid.readyState,
            seeking: vid.seeking,
            duration,
            currentTime: vid.currentTime,
            targetTime,
          })
        ) {
          try {
            vid.currentTime = targetTime;
          } catch {
            // Ignore transient seek exceptions while buffering
          }
        }
      }
    };

    const applyFrameToDom = (progress: number) => {
      outerWrapper.dataset.progress = progress.toFixed(3);
      outerWrapper.dataset.stage = String(getActiveHeroStage(progress) + 1);

      // 1. Video layer opacities & scrubbed timestamps
      for (let i = 0; i < 4; i++) {
        const idx = i as 0 | 1 | 2 | 3;
        const wrap = videoWrapRefs.current[i];
        if (wrap) {
          const opacity = computeStageVideoOpacity(idx, progress);
          wrap.style.opacity = opacity.toFixed(4);
        }

        // 2. Synchronized Trilingual Captions
        const caption = captionRefs.current[i];
        if (caption) {
          const cap = computeStageCaptionState(idx, progress);
          caption.style.opacity = cap.opacity.toFixed(4);
          caption.style.transform = `translate3d(0, ${cap.translateY.toFixed(2)}px, 0)`;
          caption.style.visibility = cap.opacity > 0.005 ? 'visible' : 'hidden';
          caption.style.pointerEvents = cap.interactive ? 'auto' : 'none';
          caption.setAttribute('aria-hidden', cap.opacity > 0.05 ? 'false' : 'true');
        }

        // 3. Subtle 4-segment golden progress thread at bottom
        const segFill = segmentFillRefs.current[i];
        if (segFill) {
          const fill = computeSegmentFill(idx, progress);
          segFill.style.transform = `scaleX(${fill.toFixed(4)})`;
        }
      }

      // 4. Golden Light Transition Effect ("Fil de Lumière") around 0.25, 0.50, 0.75
      const beamEl = goldenBeamRef.current;
      if (beamEl) {
        const beam = computeGoldenBeamState(progress);
        beamEl.style.opacity = beam.opacity.toFixed(4);
        if (beam.opacity > 0.002) {
          beamEl.style.background = `radial-gradient(ellipse 68% 54% at ${beam.beamXPercent.toFixed(1)}% 50%, rgba(255, 250, 232, 0.92) 0%, rgba(226, 189, 114, 0.56) 28%, rgba(197, 165, 106, 0.18) 58%, transparent 82%)`;
          beamEl.style.transform = `scale3d(${beam.scale.toFixed(3)}, ${beam.scale.toFixed(3)}, 1)`;
        }
      }

      // 5. Opening Scroll Hint (fades out cleanly after 5% scroll)
      const hintEl = scrollHintRef.current;
      if (hintEl) {
        const hintOpacity = computeScrollHintOpacity(progress);
        hintEl.style.opacity = hintOpacity.toFixed(4);
        hintEl.style.visibility = hintOpacity > 0.005 ? 'visible' : 'hidden';
      }

      syncVideoFrames(progress);
    };

    const readTargetProgress = () => {
      const rect = outerWrapper.getBoundingClientRect();
      syncNavbarState(rect);
      targetProgress = computeHeroScrollProgress(
        rect.top,
        outerWrapper.offsetHeight,
        window.innerHeight || 900
      );
    };

    const tick = (ts: number) => {
      rafId = 0;
      if (!isNearViewport) return;

      const dtFrames = lastFrameTs > 0 ? (ts - lastFrameTs) / 16.667 : 1;
      lastFrameTs = ts;

      const next = reducedMotion
        ? targetProgress
        : stepHeroSmoothedProgress(
            currentProgress,
            targetProgress,
            HERO_LERP_SMOOTHING,
            dtFrames
          );

      currentProgress = next;
      applyFrameToDom(next);

      if (!reducedMotion && Math.abs(targetProgress - next) >= 0.00035) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastFrameTs = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        lastFrameTs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Reliable mobile iOS/Android video preload & frame unlock across all 4 clips
    const unlockedVideos = new Set<number>();
    const detachUnlockListeners = () => {
      window.removeEventListener('touchstart', unlockMobileVideos);
      window.removeEventListener('pointerdown', unlockMobileVideos);
      window.removeEventListener('scroll', unlockMobileVideos);
    };

    const unlockMobileVideos = () => {
      if (unlockedVideos.size >= HERO_VIDEO_LAYERS.length) {
        detachUnlockListeners();
        return;
      }

      videoRefs.current.forEach((vid, idx) => {
        if (!vid || unlockedVideos.has(idx)) return;
        try {
          vid.muted = true;
          vid.playsInline = true;
          if (vid.readyState === 0) {
            vid.load();
          }
          const playPromise = vid.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise
              .then(() => {
                vid.pause();
                unlockedVideos.add(idx);
                syncVideoFrames(currentProgress);
                if (unlockedVideos.size >= HERO_VIDEO_LAYERS.length) {
                  detachUnlockListeners();
                }
              })
              .catch(() => {
                // Keep listeners attached so the next user gesture retries unlock
              });
          } else {
            vid.pause();
            unlockedVideos.add(idx);
          }
        } catch {
          // Ignore media decode unlock errors
        }
      });

      if (unlockedVideos.size >= HERO_VIDEO_LAYERS.length) {
        detachUnlockListeners();
      }
    };

    const handleVideoReady = (e: Event) => {
      const vid = e.currentTarget as HTMLVideoElement;
      vid.pause();
      syncVideoFrames(currentProgress);
    };

    const onScroll = () => {
      readTargetProgress();
      if (isNearViewport) {
        scheduleTick();
      }
    };

    const onResize = () => {
      readTargetProgress();
      currentProgress = targetProgress;
      applyFrameToDom(currentProgress);
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      readTargetProgress();
      currentProgress = targetProgress;
      applyFrameToDom(currentProgress);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isNearViewport = entries.some((entry) => entry.isIntersecting);
        if (isNearViewport) {
          readTargetProgress();
          scheduleTick();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(outerWrapper);

    videoRefs.current.forEach((vid) => {
      vid?.addEventListener('loadedmetadata', handleVideoReady);
      vid?.addEventListener('loadeddata', handleVideoReady);
    });

    window.addEventListener('touchstart', unlockMobileVideos, { passive: true });
    window.addEventListener('pointerdown', unlockMobileVideos, { passive: true });
    window.addEventListener('scroll', unlockMobileVideos, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    mediaQuery?.addEventListener?.('change', onReducedMotionChange);

    // Synchronous initial paint
    readTargetProgress();
    currentProgress = targetProgress;
    applyFrameToDom(currentProgress);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('touchstart', unlockMobileVideos);
      window.removeEventListener('pointerdown', unlockMobileVideos);
      window.removeEventListener('scroll', unlockMobileVideos);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      mediaQuery?.removeEventListener?.('change', onReducedMotionChange);
      videoRefs.current.forEach((vid) => {
        vid?.removeEventListener('loadedmetadata', handleVideoReady);
        vid?.removeEventListener('loadeddata', handleVideoReady);
      });
    };
  }, []);

  return (
    <section
      id="top"
      ref={outerWrapperRef}
      aria-label={t.ariaLabel}
      data-testid="fil-de-lumiere-hero"
      data-progress="0.000"
      data-stage="1"
      className="relative w-full h-[460vh] md:h-[520vh] lg:h-[600vh] bg-[#09090B] select-none"
    >
      {/* Unified Native CSS Sticky Full-Screen Stage — 100lvh (100vh fallback) across Mobile, Tablet & Desktop */}
      <div
        data-testid="hero-sticky-stage"
        className="sticky top-0 left-0 w-full min-h-[100vh] h-[100lvh] overflow-hidden bg-[#09090B]"
      >
        {/* Subtle Warm Obsidian-Gold Ambient Backdrop while videos initialize */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 72% 52% at 50% 44%, rgba(197, 165, 106, 0.14) 0%, rgba(15, 139, 128, 0.06) 44%, #09090B 100%)',
          }}
        />

        {/* ALL 4 Stacked Full-Screen Scrubbed Video Layers — identical geometry, 100% native brightness & sharpness */}
        {HERO_VIDEO_LAYERS.map((videoConfig, idx) => (
          <div
            key={videoConfig.src}
            ref={(el) => {
              videoWrapRefs.current[idx] = el;
            }}
            data-testid={`hero-video-layer-${idx + 1}`}
            className="absolute inset-0 w-full h-full will-change-[opacity]"
            style={{ opacity: idx === 0 ? 1 : 0 }}
          >
            <video
              ref={(el) => {
                videoRefs.current[idx] = el;
              }}
              src={videoConfig.src}
              muted
              playsInline
              preload="auto"
              autoPlay={false}
              disablePictureInPicture
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full object-cover will-change-[opacity] ${videoConfig.objectPositionClass}`}
            />
          </div>
        ))}

        {/* Golden Light Transition Effect ("Fil de Lumière") swelling at 0.25, 0.50, 0.75 */}
        <div
          ref={goldenBeamRef}
          data-testid="hero-golden-beam"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none mix-blend-screen will-change-[transform,opacity]"
          style={{
            opacity: 0,
            background:
              'radial-gradient(ellipse 68% 54% at 50% 50%, rgba(255, 250, 232, 0.92) 0%, rgba(226, 189, 114, 0.56) 28%, rgba(197, 165, 106, 0.18) 58%, transparent 82%)',
          }}
        />

        {/* Localized Top Navbar Legibility Strip Only (never dims center subject area) */}
        <div
          aria-hidden="true"
          data-testid="hero-top-gradient"
          className="absolute top-0 inset-x-0 h-24 md:h-28 pointer-events-none bg-gradient-to-b from-black/45 to-transparent"
        />

        {/* Localized Bottom Text Readability Fade Only (never touches faces in upper 60%) */}
        <div
          aria-hidden="true"
          data-testid="hero-bottom-gradient"
          className="absolute bottom-0 inset-x-0 h-[44%] md:h-[38%] pointer-events-none bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/45 to-transparent"
        />

        {/* Lower-Anchored Overlay Frame (100dvh) — keeps upper 60% unobstructed across Mobile, Tablet, Desktop & Short Landscape */}
        <div
          data-testid="hero-dynamic-viewport-frame"
          className="absolute inset-0 w-full h-[100dvh] z-20 flex flex-col justify-end px-5 pb-10 max-md:pb-[calc(2.5rem+env(safe-area-inset-bottom))] md:px-10 md:pb-14 lg:px-14 lg:pb-[66px] [@media(max-height:550px)]:pb-7 pointer-events-none"
        >
          {/* Synchronized Trilingual Narrative Captions (Stages 1–4) */}
          <div dir={isRtl ? 'rtl' : 'ltr'} lang={lang} className="relative w-full pointer-events-none">
            <div className="relative max-w-[1280px] mx-auto min-h-[188px] sm:min-h-[196px] md:min-h-[172px] [@media(max-height:550px)]:min-h-[126px]">
              {t.stages.map((stage, idx) => {
                const isFinalStage = idx === 3;
                return (
                  <div
                    key={idx}
                    ref={(el) => {
                      captionRefs.current[idx] = el;
                    }}
                    data-testid={`hero-stage-caption-${idx + 1}`}
                    aria-hidden={idx === 0 ? 'false' : 'true'}
                    style={{
                      opacity: idx === 0 ? 1 : 0,
                      visibility: idx === 0 ? 'visible' : 'hidden',
                      pointerEvents: 'none',
                    }}
                    className="absolute inset-x-0 bottom-0 flex flex-col md:flex-row md:items-end md:justify-between gap-3 md:gap-8 [@media(max-height:550px)]:flex-row [@media(max-height:550px)]:items-end [@media(max-height:550px)]:justify-between [@media(max-height:550px)]:gap-4 will-change-[transform,opacity]"
                  >
                    <div className="max-w-[620px]">
                      {/* Gold Era Label with Delicate Fil de Lumière Hairline */}
                      <div className="inline-flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="w-7 sm:w-9 h-[1px] bg-gradient-to-r from-[#DFC286] to-[#DFC286]/30 shrink-0"
                        />
                        <p className="text-[10.5px] sm:text-[11px] md:text-[12px] [@media(max-height:550px)]:text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFC286] [text-shadow:0_1px_12px_rgba(0,0,0,0.6)]">
                          {stage.era}
                        </p>
                      </div>

                      {/* Luxury Editorial Serif Title (Strictly one h1 on the page in Stage 1, styled identically across stages) */}
                      {idx === 0 ? (
                        <h1 className="mt-1.5 sm:mt-2 lg:mt-2.5 [@media(max-height:550px)]:mt-1 font-display text-[2rem] sm:text-[2.5rem] md:text-[3.1rem] lg:text-[3.75rem] [@media(max-height:550px)]:text-[1.75rem] font-normal text-white leading-[1.06] tracking-[0.02em] [text-shadow:0_2px_24px_rgba(0,0,0,0.62)]">
                          {stage.title}
                        </h1>
                      ) : (
                        <h2
                          className={`mt-1.5 sm:mt-2 lg:mt-2.5 [@media(max-height:550px)]:mt-1 font-display text-[2rem] sm:text-[2.5rem] md:text-[3.1rem] lg:text-[3.75rem] [@media(max-height:550px)]:text-[1.75rem] font-normal text-white leading-[1.06] ${
                            isFinalStage ? 'tracking-[0.06em]' : 'tracking-[0.02em]'
                          } [text-shadow:0_2px_24px_rgba(0,0,0,0.62)]`}
                        >
                          {stage.title}
                        </h2>
                      )}

                      {/* Short Editorial Subtitle */}
                      <p className="mt-1.5 sm:mt-2 lg:mt-2.5 [@media(max-height:550px)]:mt-1 text-[13.5px] sm:text-[15px] md:text-[16px] lg:text-[17.5px] [@media(max-height:550px)]:text-[13px] text-white/85 font-light leading-[1.48] max-w-[44ch] [text-shadow:0_1px_14px_rgba(0,0,0,0.6)]">
                        {stage.subtitle}
                      </p>
                    </div>

                    {/* Stage 4 Boutique Entry CTAs */}
                    {isFinalStage && (
                      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1 md:pb-1 [@media(max-height:550px)]:pt-0 [@media(max-height:550px)]:pb-0">
                        <button
                          type="button"
                          onClick={onBookAppointment}
                          className="pointer-events-auto min-h-[42px] sm:min-h-[44px] lg:min-h-[48px] [@media(max-height:550px)]:min-h-[38px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 [@media(max-height:550px)]:px-4 py-2 sm:py-2.5 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[13px] sm:text-[14px] [@media(max-height:550px)]:text-[12.5px] font-medium shadow-[0_10px_28px_rgba(15,139,128,0.38)] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>{t.ctaAppointment}</span>
                          <ArrowRight
                            className={`w-4 h-4 shrink-0 ${isRtl ? 'rotate-180' : ''}`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </button>

                        <button
                          type="button"
                          onClick={onExploreCatalog}
                          className="pointer-events-auto min-h-[42px] sm:min-h-[44px] lg:min-h-[48px] [@media(max-height:550px)]:min-h-[38px] inline-flex items-center justify-center px-5 sm:px-6 [@media(max-height:550px)]:px-4 py-2 sm:py-2.5 rounded-full bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/35 text-white text-[13px] sm:text-[14px] [@media(max-height:550px)]:text-[12.5px] font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {t.ctaCatalog}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subtle Animated Opening Scroll Hint (strictly first 5% of scroll) */}
          <div
            ref={scrollHintRef}
            data-testid="hero-scroll-hint"
            className={`mt-2.5 md:mt-0 md:absolute md:bottom-[76px] lg:bottom-[72px] [@media(max-height:550px)]:hidden z-20 pointer-events-none will-change-[opacity] ${
              isRtl
                ? 'self-end md:self-auto md:left-10 lg:left-14'
                : 'self-start md:self-auto md:right-10 lg:right-14'
            }`}
          >
            <div className="inline-flex items-center gap-2 text-[#DFC286]/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
              <span className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.22em]">
                {t.scrollHint}
              </span>
              <ChevronDown
                className="w-3.5 h-3.5 animate-scroll-cue motion-reduce:animate-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Subtle 4-Part Bottom Scroll Progress Indicator ("Fil de Lumière") */}
          <div
            aria-hidden="true"
            data-testid="hero-progress-bar"
            dir={isRtl ? 'rtl' : 'ltr'}
            className="mt-3.5 md:mt-5 lg:mt-0 lg:absolute lg:inset-x-0 lg:bottom-6 lg:px-14 [@media(max-height:550px)]:mt-2.5 z-20 w-full pointer-events-none"
          >
            <div className="max-w-[1280px] mx-auto grid grid-cols-4 gap-2 sm:gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-[2px] w-full rounded-full bg-white/20 overflow-hidden"
                >
                  <div
                    ref={(el) => {
                      segmentFillRefs.current[idx] = el;
                    }}
                    className={`h-full w-full bg-gradient-to-r from-[#C5A56A] via-[#F2DCA4] to-[#DFC286] will-change-transform ${
                      isRtl ? 'origin-right' : 'origin-left'
                    }`}
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
