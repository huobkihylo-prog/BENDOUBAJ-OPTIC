import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown, Calendar, Glasses } from 'lucide-react';
import type { Language } from '../types/store';
import {
  computeCoverRect,
  computeMirrorPovFrame,
  computeScrollProgress,
  LERP_SMOOTHING,
  stepSmoothedProgress,
} from '../utils/mirrorPovMath';

// ============================================================================
// ASSET CONFIGURATION
// ============================================================================
const OPTICIAN_MIRROR_PHOTO =
  '/assets/aistudio/Gemini_Generated_Image_0719c1d3d74678b0__1__ed7b1da0.jpeg';
const OPTICIAN_PHOTO_ASPECT = 2720 / 1530;
const OPTICIAN_FOCAL_X = 0.70;
const OPTICIAN_FOCAL_Y = 0.28;
const REAL_OPTICAL_FRAME_PNG = '/images/pov-glasses-real.png';
const POV_VIDEO_URL = '/videos/pov-mirror.mp4';

// Exact 72-point inner-rim lens contours extracted directly from /images/pov-glasses-real.png
// Canonical image bounds: x=-310, y=-109.22, width=620, height=218.44
const LEFT_LENS_PATH =
  'M -51.1 -4.2 L -53.0 4.1 L -53.8 12.3 L -55.6 20.4 L -58.6 28.2 L -62.2 35.6 L -66.0 42.9 L -70.4 49.8 L -75.0 56.7 L -80.3 63.1 L -86.7 68.3 L -93.2 73.3 L -100.2 77.8 L -107.3 82.0 L -115.0 85.2 L -122.9 87.7 L -131.0 89.5 L -139.2 90.6 L -147.5 90.9 L -155.8 91.0 L -164.1 89.9 L -172.3 88.6 L -180.5 86.5 L -188.5 83.7 L -196.0 79.8 L -203.1 75.3 L -210.4 70.8 L -217.1 65.4 L -222.9 59.1 L -228.1 52.3 L -233.1 45.3 L -237.5 37.8 L -241.3 30.0 L -244.3 21.8 L -247.2 13.4 L -249.3 4.7 L -251.1 -4.2 L -252.1 -13.3 L -252.3 -22.6 L -251.6 -32.1 L -249.0 -41.1 L -245.6 -49.9 L -242.1 -58.8 L -236.2 -66.3 L -229.0 -72.6 L -220.7 -77.4 L -212.9 -82.1 L -203.9 -84.8 L -195.5 -87.3 L -186.9 -88.6 L -178.9 -90.4 L -170.6 -90.6 L -162.9 -91.3 L -155.1 -91.4 L -147.5 -91.3 L -139.9 -90.9 L -132.4 -89.9 L -125.0 -88.3 L -117.2 -87.3 L -109.5 -85.7 L -102.1 -82.9 L -94.3 -80.1 L -86.7 -76.7 L -79.6 -72.1 L -72.5 -67.1 L -66.5 -60.9 L -61.1 -54.1 L -57.0 -46.3 L -54.2 -38.1 L -51.5 -29.9 L -50.6 -21.3 L -49.9 -12.7 Z';
const RIGHT_LENS_PATH =
  'M 251.1 -4.2 L 249.3 4.7 L 247.2 13.4 L 244.4 21.7 L 241.3 29.9 L 237.5 37.8 L 233.1 45.2 L 228.1 52.2 L 222.9 59.0 L 217.1 65.4 L 210.4 70.8 L 203.1 75.2 L 196.0 79.8 L 188.3 83.2 L 180.5 86.5 L 172.4 88.5 L 164.1 89.9 L 155.8 91.0 L 147.5 90.9 L 139.2 90.5 L 131.0 89.4 L 122.9 87.6 L 115.0 85.1 L 107.5 81.5 L 100.2 77.7 L 93.0 73.7 L 86.7 68.3 L 80.9 62.4 L 75.4 56.3 L 70.4 49.8 L 66.0 42.9 L 62.2 35.6 L 58.6 28.1 L 55.6 20.4 L 53.4 12.4 L 52.5 4.1 L 50.9 -4.2 L 49.9 -12.8 L 50.6 -21.3 L 51.5 -29.9 L 54.2 -38.2 L 57.0 -46.4 L 61.1 -54.1 L 66.5 -60.9 L 72.8 -66.9 L 79.6 -72.1 L 87.0 -76.3 L 94.3 -80.2 L 102.1 -82.9 L 109.7 -85.3 L 117.2 -87.4 L 124.8 -88.8 L 132.4 -90.0 L 139.9 -91.0 L 147.5 -91.3 L 155.2 -91.9 L 162.9 -91.4 L 170.6 -90.6 L 178.7 -90.0 L 186.9 -88.7 L 195.5 -87.4 L 203.9 -84.8 L 212.6 -81.8 L 220.7 -77.5 L 229.0 -72.6 L 236.2 -66.3 L 242.1 -58.8 L 245.2 -49.8 L 248.8 -41.1 L 251.6 -32.1 L 252.3 -22.7 L 252.1 -13.4 Z';

interface MirrorPovCopy {
  sectionLabel: string;
  beat1Tag: string;
  beat1Text: string;
  beat2Tag: string;
  beat2Text: string;
  beat3Tag: string;
  beat3Text: string;
  finaleTitle: string;
  finaleSubtitle: string;
  ctaBook: string;
  ctaCatalog: string;
  scrollHint: string;
  photoAlt: string;
}

const MIRROR_POV_COPY: Record<Language, MirrorPovCopy> = {
  fr: {
    sectionLabel: 'Expérience interactive en vue subjective devant le miroir',
    beat1Tag: '01 • SANS CORRECTION',
    beat1Text: '« Quand tout semble légèrement flou… »',
    beat2Tag: "02 • L'INSTANT PRÉCIS",
    beat2Text: "« Il suffit d'un geste pour révéler chaque détail. »",
    beat3Tag: '03 • CLARTÉ 10/10',
    beat3Text: '« Le bonheur de se voir et de voir le monde nettement. »',
    finaleTitle: 'Offrez cette clarté à votre regard.',
    finaleSubtitle:
      'Bilan optométrique complet et essayage sur mesure avec Zayneb Bendoubaj à Chichaoua.',
    ctaBook: 'Prendre Rendez-vous avec Zayneb',
    ctaCatalog: 'Découvrir nos Montures',
    scrollHint: 'Faites défiler pour mettre les lunettes',
    photoAlt:
      'Reflet lumineux devant le miroir de la boutique BENDOUBAJ OPTIC & OPTOMETRY à Chichaoua',
  },
  ar: {
    sectionLabel: 'تجربة تفاعلية للرؤية الواضحة أمام المرآة',
    beat1Tag: '01 • بدون نظارات',
    beat1Text: '« عندما تبدو التفاصيل ضبابية بعض الشيء… »',
    beat2Tag: '02 • لحظة الوضوح',
    beat2Text: '« لمسة واحدة تكفي لإظهار أدق التفاصيل. »',
    beat3Tag: '03 • وضوح 10/10',
    beat3Text: '« متعة الرؤية الواضحة بابتسامة واثقة. »',
    finaleTitle: 'امنح عينيك هذا الوضوح المثالي.',
    finaleSubtitle:
      'فحص بصري شامل وتجربة إطارات مخصصة مع الأخصائية زينب بن دباج في شيشاوة.',
    ctaBook: 'احجز موعدك مع زينب',
    ctaCatalog: 'تصفح النظارات',
    scrollHint: 'مرر للأسفل لارتداء النظارات',
    photoAlt:
      'انعكاس مشرق أمام مرآة متجر BENDOUBAJ OPTIC & OPTOMETRY في شيشاوة',
  },
  en: {
    sectionLabel: 'Interactive first-person mirror clarity experience',
    beat1Tag: '01 • UNCORRECTED VISION',
    beat1Text: '“When the world feels slightly out of focus…”',
    beat2Tag: '02 • THE FOCUS MOMENT',
    beat2Text: '“One effortless motion brings every detail to life.”',
    beat3Tag: '03 • 10/10 CLARITY',
    beat3Text: '“The quiet joy of seeing yourself—and the world—clearly.”',
    finaleTitle: 'Experience this clarity for yourself.',
    finaleSubtitle:
      'Complete optometry exam and personal frame styling with Zayneb Bendoubaj in Chichaoua.',
    ctaBook: 'Book an Exam with Zayneb',
    ctaCatalog: 'Explore Our Frames',
    scrollHint: 'Scroll to put on the glasses',
    photoAlt:
      'Sunlit reflection inside the BENDOUBAJ OPTIC & OPTOMETRY boutique mirror in Chichaoua',
  },
};

async function probeOptionalAsset(url: string, expectedMimePrefix: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type') || '';
    return contentType.toLowerCase().startsWith(expectedMimePrefix);
  } catch {
    return false;
  }
}

interface MirrorPovScrollProps {
  lang: Language;
  onBookAppointment: () => void;
  onExploreCatalog: () => void;
}

export const MirrorPovScroll: React.FC<MirrorPovScrollProps> = ({
  lang,
  onBookAppointment,
  onExploreCatalog,
}) => {
  const t = MIRROR_POV_COPY[lang];
  const isRtl = lang === 'ar';
  const uid = useId().replace(/:/g, '');

  const lensMaskId = `pov-lens-mask-${uid}`;
  const lensClipId = `pov-lens-clip-${uid}`;
  const arSheenGradId = `pov-ar-sheen-${uid}`;
  const frameShadowId = `pov-frame-shadow-${uid}`;

  // Real optician portrait & optional scrubbed video override
  const photoSrc = OPTICIAN_MIRROR_PHOTO;
  const [hasCustomVideo, setHasCustomVideo] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  // Stage container & direct-DOM animation refs (zero React re-renders on scroll)
  const outerTrackRef = useRef<HTMLElement | null>(null);
  const mirrorViewportRef = useRef<HTMLDivElement | null>(null);
  const stageSizeRef = useRef<{ w: number; h: number }>({ w: 1200, h: 720 });
  const [svgSize, setSvgSize] = useState<{ w: number; h: number }>({ w: 1200, h: 720 });

  const blurredLayerRef = useRef<HTMLDivElement | null>(null);
  const hazeLayerRef = useRef<HTMLDivElement | null>(null);
  const fullSharpLayerRef = useRef<HTMLDivElement | null>(null);
  const warmGlowLayerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const lensSharpGroupRef = useRef<SVGGElement | null>(null);
  const sharpImageTransformRef = useRef<SVGGElement | null>(null);
  const maskTransformGroupRef = useRef<SVGGElement | null>(null);
  const frameTransformGroupRef = useRef<SVGGElement | null>(null);
  const frameOpacityGroupRef = useRef<SVGGElement | null>(null);
  const glintTranslateGroupRef = useRef<SVGGElement | null>(null);
  const glintRectRef = useRef<SVGRectElement | null>(null);

  const caption1Ref = useRef<HTMLDivElement | null>(null);
  const caption2Ref = useRef<HTMLDivElement | null>(null);
  const caption3Ref = useRef<HTMLDivElement | null>(null);
  const finaleCardRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const targetProgressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const lastFrameTsRef = useRef<number>(0);
  const rafIdRef = useRef<number>(0);
  const isVisibleRef = useRef<boolean>(false);
  const reducedMotionRef = useRef<boolean>(false);

  const coverRect = computeCoverRect(
    svgSize.w,
    svgSize.h,
    OPTICIAN_PHOTO_ASPECT,
    OPTICIAN_FOCAL_X,
    OPTICIAN_FOCAL_Y
  );

  // One-time silent probe for optional scrubbed video in public/videos/
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const customVideo = await probeOptionalAsset(POV_VIDEO_URL, 'video/');
      if (!cancelled && customVideo) {
        setHasCustomVideo(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Measure the mirror glass viewport via ResizeObserver (never on scroll)
  useEffect(() => {
    const el = mirrorViewportRef.current;
    if (!el) return;

    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(320, Math.round(rect.height));
      if (stageSizeRef.current.w !== w || stageSizeRef.current.h !== h) {
        stageSizeRef.current = { w, h };
        setSvgSize({ w, h });
      }
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Direct-DOM 60/120 FPS Scroll-Scrubbing Engine (zero setState during scroll/rAF)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const outer = outerTrackRef.current;
    if (!outer) return;

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = Boolean(mediaQuery?.matches);

    const applyFrameToDom = (progress: number) => {
      const frame = computeMirrorPovFrame(progress, reducedMotionRef.current);
      const { w, h } = stageSizeRef.current;

      // Keep outer section data-beat attribute synced for clean testability without React re-renders
      outer.dataset.beat = String(frame.beat);

      // 1. Breathing zoom synced across blurred base, masked HD lens layer, and full HD layer
      const photoTransform = `scale3d(${frame.photoScale.toFixed(4)}, ${frame.photoScale.toFixed(4)}, 1)`;
      if (blurredLayerRef.current) {
        blurredLayerRef.current.style.transform = photoTransform;
      }
      if (fullSharpLayerRef.current) {
        fullSharpLayerRef.current.style.transform = photoTransform;
        fullSharpLayerRef.current.style.opacity = frame.fullSharpOpacity.toFixed(4);
      }
      if (sharpImageTransformRef.current) {
        const originX = w * 0.5;
        const originY = h * 0.34;
        sharpImageTransformRef.current.setAttribute(
          'transform',
          `translate(${originX.toFixed(1)}, ${originY.toFixed(1)}) scale(${frame.photoScale.toFixed(4)}) translate(${(-originX).toFixed(1)}, ${(-originY).toFixed(1)})`
        );
      }
      if (hazeLayerRef.current) {
        hazeLayerRef.current.style.opacity = frame.hazeOpacity.toFixed(4);
      }
      if (warmGlowLayerRef.current) {
        warmGlowLayerRef.current.style.opacity = frame.warmGlowOpacity.toFixed(4);
      }

      // Optional scrubbed video slot if /videos/pov-mirror.mp4 was provided
      const videoEl = videoRef.current;
      if (videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
        const desiredTime = frame.progress * videoEl.duration;
        if (Math.abs(videoEl.currentTime - desiredTime) > 0.033) {
          videoEl.currentTime = desiredTime;
        }
      }

      // 2. Synchronized Dual-Lens Optical Mask + Real Photorealistic Optical Frame Transform
      // Sized generously for authentic first-person POV clarity: frames Zayneb's face & boutique crisply
      const isWideDesktop = w >= 768;
      const desiredBaseWidth = isWideDesktop
        ? Math.min(w * 0.86, h * 0.84)
        : Math.min(w * 0.94, h * 0.80);
      const unitScale = (desiredBaseWidth / 620) * frame.glassesScale;

      // Center optical frame smoothly at eye level across desktop & mobile
      const glassesCenterX = isWideDesktop ? w * 0.52 : w * 0.5;
      const targetEyeY = isWideDesktop ? h * 0.34 : h * 0.32;
      const glassesCenterY = targetEyeY + frame.glassesOffsetYRatio * h;

      const svgTransform = `translate(${glassesCenterX.toFixed(2)}, ${glassesCenterY.toFixed(2)}) rotate(${frame.glassesTiltDeg.toFixed(2)}) scale(${unitScale.toFixed(4)})`;

      if (maskTransformGroupRef.current) {
        maskTransformGroupRef.current.setAttribute('transform', svgTransform);
      }
      if (frameTransformGroupRef.current) {
        frameTransformGroupRef.current.setAttribute('transform', svgTransform);
      }
      if (lensSharpGroupRef.current) {
        lensSharpGroupRef.current.style.opacity = frame.lensSharpOpacity.toFixed(4);
      }
      if (frameOpacityGroupRef.current) {
        frameOpacityGroupRef.current.style.opacity = frame.glassesOpacity.toFixed(4);
      }

      // Diagonal #0F8B80 anti-reflective glass coating glint sweep
      if (glintTranslateGroupRef.current && glintRectRef.current) {
        const glintX = frame.glintSweep * 290;
        glintTranslateGroupRef.current.setAttribute(
          'transform',
          `translate(${glintX.toFixed(1)}, 0) rotate(22)`
        );
        glintRectRef.current.setAttribute('opacity', frame.glintOpacity.toFixed(3));
      }

      // 3. Floating Frosted Captions (Beats 1-3)
      if (caption1Ref.current) {
        caption1Ref.current.style.opacity = frame.caption1Opacity.toFixed(4);
        caption1Ref.current.style.transform = `translate3d(0, ${frame.caption1TranslateY.toFixed(2)}px, 0)`;
      }
      if (caption2Ref.current) {
        caption2Ref.current.style.opacity = frame.caption2Opacity.toFixed(4);
        caption2Ref.current.style.transform = `translate3d(0, ${frame.caption2TranslateY.toFixed(2)}px, 0)`;
      }
      if (caption3Ref.current) {
        caption3Ref.current.style.opacity = frame.caption3Opacity.toFixed(4);
        caption3Ref.current.style.transform = `translate3d(0, ${frame.caption3TranslateY.toFixed(2)}px, 0)`;
      }

      // 4. Beat 4 Floating Finale CTA Card (pointer-events active strictly in Beat 4)
      if (finaleCardRef.current) {
        finaleCardRef.current.style.opacity = frame.finaleOpacity.toFixed(4);
        finaleCardRef.current.style.transform = `translate3d(0, ${frame.finaleTranslateY.toFixed(2)}px, 0)`;
        finaleCardRef.current.style.pointerEvents = frame.finaleInteractive ? 'auto' : 'none';
        finaleCardRef.current.setAttribute(
          'aria-hidden',
          frame.finaleInteractive ? 'false' : 'true'
        );
      }

      // 5. Minimalist Progress HUD & First-8% Scroll Hint
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = frame.scrollHintOpacity.toFixed(4);
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${frame.progress.toFixed(4)})`;
      }
    };

    const readTargetProgress = () => {
      if (reducedMotionRef.current) {
        targetProgressRef.current = 1;
        return;
      }
      const rect = outer.getBoundingClientRect();
      targetProgressRef.current = computeScrollProgress(
        rect.top,
        outer.offsetHeight,
        window.innerHeight || 900
      );
    };

    const tick = (ts: number) => {
      rafIdRef.current = 0;
      if (!isVisibleRef.current && !reducedMotionRef.current) return;

      const dtFrames =
        lastFrameTsRef.current > 0 ? (ts - lastFrameTsRef.current) / 16.667 : 1;
      lastFrameTsRef.current = ts;

      const next = reducedMotionRef.current
        ? 1
        : stepSmoothedProgress(
            currentProgressRef.current,
            targetProgressRef.current,
            LERP_SMOOTHING,
            dtFrames
          );

      currentProgressRef.current = next;
      applyFrameToDom(next);

      if (
        !reducedMotionRef.current &&
        isVisibleRef.current &&
        Math.abs(targetProgressRef.current - next) >= 0.0004
      ) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        lastFrameTsRef.current = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafIdRef.current) {
        lastFrameTsRef.current = 0;
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      readTargetProgress();
      if (isVisibleRef.current || reducedMotionRef.current) {
        scheduleTick();
      }
    };

    const onResize = () => {
      readTargetProgress();
      applyFrameToDom(reducedMotionRef.current ? 1 : currentProgressRef.current);
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      readTargetProgress();
      if (e.matches) {
        currentProgressRef.current = 1;
      }
      applyFrameToDom(currentProgressRef.current);
    };

    // Pause rAF loop automatically whenever off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isVisibleRef.current = visible;
        if (visible) {
          readTargetProgress();
          scheduleTick();
        } else if (rafIdRef.current) {
          window.cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = 0;
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(outer);

    // Initial synchronous paint
    readTargetProgress();
    currentProgressRef.current = reducedMotionRef.current ? 1 : targetProgressRef.current;
    applyFrameToDom(currentProgressRef.current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    mediaQuery?.addEventListener?.('change', onReducedMotionChange);

    return () => {
      if (rafIdRef.current) window.cancelAnimationFrame(rafIdRef.current);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      mediaQuery?.removeEventListener?.('change', onReducedMotionChange);
    };
  }, [svgSize, hasCustomVideo, photoSrc]);

  return (
    <section
      id="mirror-pov"
      ref={outerTrackRef}
      aria-label={t.sectionLabel}
      data-testid="mirror-pov-section"
      data-beat="1"
      className="relative h-[240vh] md:h-[270vh] bg-[#F7F6F2] border-y border-[#E6E4DF]"
    >
      {/* Pinned Architectural Boutique Mirror Stage */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#F7F6F2] flex flex-col justify-center px-2.5 sm:px-6 lg:px-10 pt-[76px] sm:pt-[84px] pb-3 sm:pb-5 lg:pb-7">
        {/* Architectural Floor-to-Ceiling Optical Boutique Mirror Frame */}
        <div className="relative w-full max-w-[1320px] h-full mx-auto bg-white p-[6px] sm:p-[10px] rounded-[18px] md:rounded-[24px] border border-[#E6E4DF] shadow-[0_24px_64px_-24px_rgba(20,23,26,0.14),0_2px_10px_rgba(20,23,26,0.04)] flex flex-col">
          {/* Inner Glass Mirror Surface */}
          <div
            ref={mirrorViewportRef}
            data-testid="mirror-pov-stage"
            className="relative flex-1 w-full h-full rounded-[12px] md:rounded-[16px] overflow-hidden bg-[#EFECE5] border border-[#E6E4DF]/80"
          >
            {/* Optional Scrubbed Video Slot (activates automatically if /videos/pov-mirror.mp4 exists) */}
            {hasCustomVideo && (
              <video
                ref={videoRef}
                src={POV_VIDEO_URL}
                muted
                playsInline
                preload="auto"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            )}

            {/* LAYER 1: Pre-Blurred Base Reflection (Static GPU-cached blur — never animated!) */}
            {!hasCustomVideo && !photoFailed && (
              <div
                ref={blurredLayerRef}
                className="absolute inset-0 will-change-transform"
                style={{
                  transformOrigin: '50% 34%',
                  transform: 'scale3d(1.03, 1.03, 1)',
                }}
              >
                <img
                  src={photoSrc}
                  alt={t.photoAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="w-full h-full object-cover object-[70%_28%] blur-[15px] scale-[1.06] brightness-[0.97] select-none pointer-events-none"
                />
              </div>
            )}

            {/* Fallback graceful sunlit boutique surface if portrait ever fails */}
            {photoFailed && (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#F7F6F2] via-[#ECE7DC] to-[#DFD8CA]"
              />
            )}

            {/* Subtle Optical Eye-Strain Glare Haze (fades out as full clarity arrives) */}
            <div
              ref={hazeLayerRef}
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none will-change-[opacity]"
              style={{
                background:
                  'radial-gradient(ellipse 75% 65% at 50% 40%, rgba(255,255,255,0.22) 0%, rgba(247,246,242,0.14) 55%, rgba(20,23,26,0.08) 100%)',
              }}
            />

            {/* LAYER 2: Full-Mirror 10/10 Crystal-Clear HD Reflection (crossfades 0->1 in Beat 3) */}
            {!hasCustomVideo && !photoFailed && (
              <div
                ref={fullSharpLayerRef}
                className="absolute inset-0 will-change-[transform,opacity]"
                style={{
                  transformOrigin: '50% 34%',
                  transform: 'scale3d(1.03, 1.03, 1)',
                  opacity: 0,
                }}
              >
                <img
                  src={photoSrc}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[70%_28%] select-none pointer-events-none"
                />
              </div>
            )}

            {/* LAYER 3: Pixel-Locked Dual-Lens Clarity Mask + Real Photorealistic Optical Frame */}
            <svg
              width={svgSize.w}
              height={svgSize.h}
              viewBox={`0 0 ${svgSize.w} ${svgSize.h}`}
              className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-visible"
              aria-hidden="true"
            >
              <defs>
                {/* Synchronized Dual-Lens Optical Clarity Mask locked to the real frame rims */}
                <mask id={lensMaskId} maskUnits="userSpaceOnUse">
                  <rect width={svgSize.w} height={svgSize.h} fill="black" />
                  <g ref={maskTransformGroupRef}>
                    <path d={LEFT_LENS_PATH} fill="white" />
                    <path d={RIGHT_LENS_PATH} fill="white" />
                  </g>
                </mask>

                {/* Exact Lens Clip for Anti-Reflective Sheen & Optical Glints */}
                <clipPath id={lensClipId}>
                  <path d={LEFT_LENS_PATH} />
                  <path d={RIGHT_LENS_PATH} />
                </clipPath>

                {/* Emerald-Turquoise (#0F8B80) Optical Anti-Reflective Coating Glint */}
                <linearGradient id={arSheenGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0F8B80" stopOpacity="0" />
                  <stop offset="24%" stopColor="#0F8B80" stopOpacity="0.18" />
                  <stop offset="48%" stopColor="#85E6E1" stopOpacity="0.30" />
                  <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0.28" />
                  <stop offset="76%" stopColor="#0F8B80" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#0F8B80" stopOpacity="0" />
                </linearGradient>

                {/* Soft Depth-of-Field Shadow for 3D POV Eyewear Hover */}
                <filter id={frameShadowId} x="-15%" y="-25%" width="130%" height="160%">
                  <feDropShadow
                    dx="0"
                    dy="10"
                    stdDeviation="8"
                    floodColor="#14171A"
                    floodOpacity="0.24"
                  />
                </filter>
              </defs>

              {/* Crystal-Clear HD Reflection Masked Strictly Inside the Two Glass Lenses */}
              {!hasCustomVideo && !photoFailed && (
                <g ref={lensSharpGroupRef} mask={`url(#${lensMaskId})`}>
                  <g ref={sharpImageTransformRef}>
                    <image
                      href={photoSrc}
                      x={coverRect.x}
                      y={coverRect.y}
                      width={coverRect.width}
                      height={coverRect.height}
                      preserveAspectRatio="none"
                    />
                  </g>
                </g>
              )}

              {/* Real Photorealistic Havana Tortoiseshell & Champagne-Gold Optical Frame */}
              <g ref={frameOpacityGroupRef}>
                <g ref={frameTransformGroupRef}>
                  {/* Delicate Optical Anti-Reflective Coating Sheen Clipped Inside Both Lenses */}
                  <g clipPath={`url(#${lensClipId})`}>
                    <path d={LEFT_LENS_PATH} fill="rgba(255, 255, 255, 0.025)" />
                    <path d={RIGHT_LENS_PATH} fill="rgba(255, 255, 255, 0.025)" />
                    <g ref={glintTranslateGroupRef} transform="translate(-300, 0) rotate(22)">
                      <rect
                        ref={glintRectRef}
                        x="-95"
                        y="-220"
                        width="190"
                        height="440"
                        fill={`url(#${arSheenGradId})`}
                        opacity="0"
                      />
                    </g>
                  </g>

                  {/* Real Photorealistic Transparent Optical Frame Photograph */}
                  <g filter={`url(#${frameShadowId})`}>
                    <image
                      data-testid="real-pov-optical-frame"
                      href={REAL_OPTICAL_FRAME_PNG}
                      x="-310"
                      y="-109.22"
                      width="620"
                      height="218.44"
                      preserveAspectRatio="xMidYMid meet"
                    />
                  </g>
                </g>
              </g>
            </svg>

            {/* Subtle Warm Daylight Finale Glow (Beat 4) */}
            <div
              ref={warmGlowLayerRef}
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none will-change-[opacity]"
              style={{
                opacity: 0,
                background:
                  'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(255,250,240,0.34) 0%, rgba(15,139,128,0.05) 45%, transparent 78%)',
              }}
            />

            {/* Subtle Architectural Mirror Glass Edge Reflections */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none rounded-[12px] md:rounded-[16px]"
              style={{
                boxShadow:
                  'inset 0 0 0 1px rgba(255,255,255,0.6), inset 0 22px 44px -22px rgba(255,255,255,0.45)',
                background:
                  'linear-gradient(122deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.06) 14%, transparent 28%, transparent 86%, rgba(255,255,255,0.10) 100%)',
              }}
            />

            {/* Soft Lower Scrim strictly for crisp readability of bottom floating cards */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-44 pointer-events-none bg-gradient-to-t from-[#14171A]/22 via-[#14171A]/6 to-transparent"
            />

            {/* FLOATING FROSTED ALABASTER CAPTIONS — BEATS 1, 2, 3 (in sunlit top wall space, zero overlap with face or rising glasses) */}
            <div className="absolute inset-x-0 top-4 sm:top-6 z-20 flex justify-center px-4 pointer-events-none">
              <div className="relative w-full max-w-[540px] min-h-[76px]">
                {/* Beat 1 Caption */}
                <div
                  ref={caption1Ref}
                  data-testid="mirror-pov-caption-1"
                  className="absolute inset-x-0 top-0 rounded-[16px] bg-white/85 backdrop-blur-md border border-[#E6E4DF] shadow-[0_12px_32px_rgba(20,23,26,0.08)] px-5 py-3 sm:px-6 sm:py-3.5 text-center will-change-[transform,opacity]"
                >
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0F8B80]">
                    {t.beat1Tag}
                  </p>
                  <p className="mt-1 font-display text-[18px] sm:text-[22px] font-medium text-[#14171A] leading-[1.28]">
                    {t.beat1Text}
                  </p>
                </div>

                {/* Beat 2 Caption */}
                <div
                  ref={caption2Ref}
                  data-testid="mirror-pov-caption-2"
                  style={{ opacity: 0 }}
                  className="absolute inset-x-0 top-0 rounded-[16px] bg-white/85 backdrop-blur-md border border-[#E6E4DF] shadow-[0_12px_32px_rgba(20,23,26,0.08)] px-5 py-3 sm:px-6 sm:py-3.5 text-center will-change-[transform,opacity]"
                >
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0F8B80]">
                    {t.beat2Tag}
                  </p>
                  <p className="mt-1 font-display text-[18px] sm:text-[22px] font-medium text-[#14171A] leading-[1.28]">
                    {t.beat2Text}
                  </p>
                </div>

                {/* Beat 3 Caption */}
                <div
                  ref={caption3Ref}
                  data-testid="mirror-pov-caption-3"
                  style={{ opacity: 0 }}
                  className="absolute inset-x-0 top-0 rounded-[16px] bg-white/85 backdrop-blur-md border border-[#E6E4DF] shadow-[0_12px_32px_rgba(20,23,26,0.08)] px-5 py-3 sm:px-6 sm:py-3.5 text-center will-change-[transform,opacity]"
                >
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0F8B80]">
                    {t.beat3Tag}
                  </p>
                  <p className="mt-1 font-display text-[18px] sm:text-[22px] font-medium text-[#14171A] leading-[1.28]">
                    {t.beat3Text}
                  </p>
                </div>
              </div>
            </div>

            {/* BEAT 4: HAPPY FINALE & DUAL BOUTIQUE CTAS */}
            <div className="absolute inset-x-0 bottom-6 sm:bottom-8 z-30 flex justify-center px-3.5 sm:px-6 pointer-events-none">
              <div
                ref={finaleCardRef}
                data-testid="mirror-pov-finale"
                aria-hidden="true"
                style={{ opacity: 0, pointerEvents: 'none' }}
                className="w-full max-w-[600px] rounded-[20px] bg-white/90 backdrop-blur-lg border border-[#E6E4DF] shadow-xl px-5 py-5 sm:px-8 sm:py-6 text-center will-change-[transform,opacity]"
              >
                <h2 className="font-display text-[24px] sm:text-[32px] font-medium text-[#14171A] leading-[1.16]">
                  {t.finaleTitle}
                </h2>
                <p className="mt-2 text-[13.5px] sm:text-[14.5px] text-[#5A626A] leading-[1.55] max-w-[46ch] mx-auto">
                  {t.finaleSubtitle}
                </p>

                <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onBookAppointment}
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#0F8B80] hover:bg-[#0c766d] text-white text-[13.5px] sm:text-[14px] font-medium shadow-[0_8px_22px_rgba(15,139,128,0.22)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                  >
                    <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span>{t.ctaBook}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExploreCatalog}
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-[#F7F6F2] text-[#14171A] border border-[#E6E4DF] text-[13.5px] sm:text-[14px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap"
                  >
                    <Glasses className="w-4 h-4 text-[#0F8B80] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span>{t.ctaCatalog}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* FIRST-8% SUBTLE BOTTOM SCROLL HINT */}
            <div
              ref={scrollHintRef}
              data-testid="mirror-pov-scroll-hint"
              className="absolute inset-x-0 bottom-3.5 sm:bottom-4 z-20 flex justify-center px-4 pointer-events-none will-change-[opacity]"
            >
              <span className="inline-flex items-center gap-2 text-[12px] font-medium text-white/95 drop-shadow-[0_1px_6px_rgba(20,23,26,0.45)]">
                <span>{t.scrollHint}</span>
                <ArrowDown
                  className="w-3.5 h-3.5 animate-scroll-cue shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
            </div>

            {/* MINIMALIST HAIRLINE PROGRESS HUD */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 z-30 h-[2px] bg-[#E6E4DF]"
            >
              <div
                ref={progressFillRef}
                data-testid="mirror-pov-progress"
                className={`h-full w-full bg-[#0F8B80] will-change-transform ${
                  isRtl ? 'origin-right' : 'origin-left'
                }`}
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
