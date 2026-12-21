import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown, Calendar, Glasses } from 'lucide-react';
import type { Language } from '../types/store';
import {
  computeMirrorPovFrame,
  computeScrollProgress,
  LERP_SMOOTHING,
  stepSmoothedProgress,
} from '../utils/mirrorPovMath';

// ============================================================================
// ASSET CONFIGURATION (Swap in 10 seconds by dropping files into public/)
// ============================================================================
const MIRROR_WOMAN_PHOTO = '/src/assets/images/pov_mirror_woman_1797719437842.jpg';
const CUSTOM_MIRROR_WOMAN_OVERRIDE = '/images/pov-mirror-woman.jpg';
const POV_GLASSES_PNG = '/images/pov-glasses.png';
const POV_VIDEO_URL = '/videos/pov-mirror.mp4';

// Canonical architectural optical eyewear geometry centered at (0, 0)
// Total frame span ~560 x 210 units (refined luxury panto-round silhouette)
const LEFT_LENS_PATH =
  'M -248 -14 C -246 -70 -198 -96 -138 -94 C -78 -92 -34 -64 -32 -12 C -30 48 -72 94 -138 94 C -204 94 -250 46 -248 -14 Z';
const RIGHT_LENS_PATH =
  'M 248 -14 C 246 -70 198 -96 138 -94 C 78 -92 34 -64 32 -12 C 30 48 72 94 138 94 C 204 94 250 46 248 -14 Z';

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
  const goldRimGradId = `pov-gold-rim-${uid}`;
  const goldBridgeGradId = `pov-gold-bridge-${uid}`;
  const goldSpecularGradId = `pov-gold-spec-${uid}`;
  const arSheenGradId = `pov-ar-sheen-${uid}`;
  const frameShadowId = `pov-frame-shadow-${uid}`;
  const nosePadGradId = `pov-nose-pad-${uid}`;

  // Optional drop-in overrides (probed once on mount with zero console errors)
  const [photoSrc, setPhotoSrc] = useState<string>(MIRROR_WOMAN_PHOTO);
  const [hasCustomGlassesPng, setHasCustomGlassesPng] = useState(false);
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
  const bridgeGroupRef = useRef<SVGGElement | null>(null);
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

  // One-time silent probe for optional user-uploaded assets in public/images/ or public/videos/
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [customPhoto, customGlasses, customVideo] = await Promise.all([
        probeOptionalAsset(CUSTOM_MIRROR_WOMAN_OVERRIDE, 'image/'),
        probeOptionalAsset(POV_GLASSES_PNG, 'image/'),
        probeOptionalAsset(POV_VIDEO_URL, 'video/'),
      ]);
      if (cancelled) return;
      if (customPhoto) setPhotoSrc(CUSTOM_MIRROR_WOMAN_OVERRIDE);
      if (customGlasses) setHasCustomGlassesPng(true);
      if (customVideo) setHasCustomVideo(true);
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
        const originY = h * 0.38;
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

      // 2. Synchronized Dual-Lens Optical Mask + Brushed-Gold Eyewear Frame Transform
      // Because the 16:9 portrait uses xMidYMid slice, face size scales directly with mirror height `h`
      // on both wide desktop and portrait mobile! Keeping base width tied to `h` aligns both lenses
      // pixel-for-pixel across her eyes on every viewport.
      const desiredBaseWidth = Math.min(w * 0.88, h * 0.56);
      const unitScale = (desiredBaseWidth / 560) * frame.glassesScale;

      // Woman's eyes sit right at ~37.5% height in the centered mirror portrait
      const targetEyeY = h * 0.375;
      const glassesCenterX = w * 0.5;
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
      if (bridgeGroupRef.current) {
        bridgeGroupRef.current.style.opacity = frame.bridgeOpacity.toFixed(4);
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
                  transformOrigin: '50% 38%',
                  transform: 'scale3d(1.03, 1.03, 1)',
                }}
              >
                <img
                  src={photoSrc}
                  alt={t.photoAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="w-full h-full object-cover object-center blur-[15px] scale-[1.06] brightness-[0.97] select-none pointer-events-none"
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
                  transformOrigin: '50% 38%',
                  transform: 'scale3d(1.03, 1.03, 1)',
                  opacity: 0,
                }}
              >
                <img
                  src={photoSrc}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center select-none pointer-events-none"
                />
              </div>
            )}

            {/* LAYER 3: Pixel-Locked Dual-Lens Clarity Mask + Photorealistic Brushed-Gold POV Eyewear */}
            <svg
              width={svgSize.w}
              height={svgSize.h}
              viewBox={`0 0 ${svgSize.w} ${svgSize.h}`}
              className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-visible"
              aria-hidden="true"
            >
              <defs>
                {/* Synchronized Dual-Lens Optical Clarity Mask */}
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

                {/* High-Precision Brushed Gold Multi-Stop Metallic Gradient */}
                <linearGradient id={goldRimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F4E1B3" />
                  <stop offset="22%" stopColor="#E5C98B" />
                  <stop offset="48%" stopColor="#B89352" />
                  <stop offset="70%" stopColor="#7C5E2A" />
                  <stop offset="88%" stopColor="#D7B774" />
                  <stop offset="100%" stopColor="#F4E1B3" />
                </linearGradient>

                <linearGradient id={goldBridgeGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFF5D9" />
                  <stop offset="32%" stopColor="#E5C98B" />
                  <stop offset="68%" stopColor="#9C783C" />
                  <stop offset="100%" stopColor="#6B4F21" />
                </linearGradient>

                <linearGradient id={goldSpecularGradId} x1="10%" y1="0%" x2="90%" y2="100%">
                  <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.92" />
                  <stop offset="35%" stopColor="#F6E5BC" stopOpacity="0.45" />
                  <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#FFF8E2" stopOpacity="0.82" />
                </linearGradient>

                {/* Translucent Silicone Nose Pad Gradient */}
                <radialGradient id={nosePadGradId} cx="38%" cy="32%" r="68%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
                  <stop offset="55%" stopColor="#F4EFE4" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#B89352" stopOpacity="0.30" />
                </radialGradient>

                {/* Emerald-Turquoise (#0F8B80) Optical Anti-Reflective Coating Glint */}
                <linearGradient id={arSheenGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0F8B80" stopOpacity="0" />
                  <stop offset="24%" stopColor="#0F8B80" stopOpacity="0.22" />
                  <stop offset="48%" stopColor="#85E6E1" stopOpacity="0.38" />
                  <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0.34" />
                  <stop offset="76%" stopColor="#0F8B80" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#0F8B80" stopOpacity="0" />
                </linearGradient>

                {/* Soft Depth-of-Field Shadow for 3D POV Eyewear Hover */}
                <filter id={frameShadowId} x="-20%" y="-25%" width="140%" height="160%">
                  <feDropShadow
                    dx="0"
                    dy="10"
                    stdDeviation="8"
                    floodColor="#14171A"
                    floodOpacity="0.22"
                  />
                </filter>
              </defs>

              {/* Crystal-Clear HD Reflection Masked Strictly Inside the Two Glass Lenses */}
              {!hasCustomVideo && !photoFailed && (
                <g ref={lensSharpGroupRef} mask={`url(#${lensMaskId})`}>
                  <g ref={sharpImageTransformRef}>
                    <image
                      href={photoSrc}
                      x="0"
                      y="0"
                      width={svgSize.w}
                      height={svgSize.h}
                      preserveAspectRatio="xMidYMid slice"
                    />
                  </g>
                </g>
              )}

              {/* Photorealistic Thin Brushed-Gold Optical Frame (or Custom Transparent PNG) */}
              <g ref={frameOpacityGroupRef}>
                <g ref={frameTransformGroupRef}>
                  {/* Optical Glass Coating + Animated #0F8B80 Anti-Reflective Diagonal Sheen */}
                  <g clipPath={`url(#${lensClipId})`}>
                    {/* Delicate glass refraction tint along upper rim */}
                    <path
                      d={LEFT_LENS_PATH}
                      fill="rgba(255, 255, 255, 0.035)"
                      stroke="rgba(255, 255, 255, 0.55)"
                      strokeWidth="1.8"
                    />
                    <path
                      d={RIGHT_LENS_PATH}
                      fill="rgba(255, 255, 255, 0.035)"
                      stroke="rgba(255, 255, 255, 0.55)"
                      strokeWidth="1.8"
                    />
                    {/* Subtle diagonal anti-reflective emerald coating sheen */}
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

                  {hasCustomGlassesPng ? (
                    <image
                      href={POV_GLASSES_PNG}
                      x="-310"
                      y="-135"
                      width="620"
                      height="270"
                      preserveAspectRatio="xMidYMid meet"
                    />
                  ) : (
                    <g filter={`url(#${frameShadowId})`}>
                      {/* Subtle Out-of-Focus Peripheral Gold Temples Extending Back */}
                      <path
                        d="M -274 -22 L -360 -28"
                        stroke={`url(#${goldBridgeGradId})`}
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        opacity="0.58"
                      />
                      <path
                        d="M 274 -22 L 360 -28"
                        stroke={`url(#${goldBridgeGradId})`}
                        strokeWidth="4.2"
                        strokeLinecap="round"
                        opacity="0.58"
                      />

                      {/* Sculpted Metallic Corner Endpieces & Precision Hinges */}
                      <path
                        d="M -248 -24 L -275 -24 C -280 -24 -282 -21 -282 -17 C -282 -13 -279 -10 -274 -10 L -249 -10 Z"
                        fill={`url(#${goldBridgeGradId})`}
                        stroke="#6B4F21"
                        strokeWidth="0.7"
                      />
                      <path
                        d="M 248 -24 L 275 -24 C 280 -24 282 -21 282 -17 C 282 -13 279 -10 274 -10 L 249 -10 Z"
                        fill={`url(#${goldBridgeGradId})`}
                        stroke="#6B4F21"
                        strokeWidth="0.7"
                      />
                      {/* Micro-rivet specular dots on corner endpieces */}
                      <circle cx="-264" cy="-17" r="1.5" fill="#FFF7DF" opacity="0.88" />
                      <circle cx="-271" cy="-17" r="1.2" fill="#7C5E2A" opacity="0.85" />
                      <circle cx="264" cy="-17" r="1.5" fill="#FFF7DF" opacity="0.88" />
                      <circle cx="271" cy="-17" r="1.2" fill="#7C5E2A" opacity="0.85" />

                      {/* Center Bridge & Translucent Silicone Nose Pads (dissolve early in Beat 3) */}
                      <g ref={bridgeGroupRef}>
                        {/* Delicate Curved Gold Nose Pad Arms */}
                        <path
                          d="M -35 -12 C -30 -4 -26 6 -23 15"
                          fill="none"
                          stroke={`url(#${goldBridgeGradId})`}
                          strokeWidth="2.1"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 35 -12 C 30 -4 26 6 23 15"
                          fill="none"
                          stroke={`url(#${goldBridgeGradId})`}
                          strokeWidth="2.1"
                          strokeLinecap="round"
                        />

                        {/* Realistic Translucent Silicone Teardrop Nose Pads */}
                        <ellipse
                          cx="-22"
                          cy="22"
                          rx="6.2"
                          ry="12.5"
                          transform="rotate(-10 -22 22)"
                          fill={`url(#${nosePadGradId})`}
                          stroke="rgba(184,147,82,0.55)"
                          strokeWidth="0.9"
                        />
                        <ellipse
                          cx="-23.5"
                          cy="18.5"
                          rx="1.8"
                          ry="4.2"
                          transform="rotate(-10 -23.5 18.5)"
                          fill="#FFFFFF"
                          opacity="0.65"
                        />
                        <ellipse
                          cx="22"
                          cy="22"
                          rx="6.2"
                          ry="12.5"
                          transform="rotate(10 22 22)"
                          fill={`url(#${nosePadGradId})`}
                          stroke="rgba(184,147,82,0.55)"
                          strokeWidth="0.9"
                        />
                        <ellipse
                          cx="23.5"
                          cy="18.5"
                          rx="1.8"
                          ry="4.2"
                          transform="rotate(10 23.5 18.5)"
                          fill="#FFFFFF"
                          opacity="0.65"
                        />

                        {/* Sculpted Arched Metallic Bridge */}
                        <path
                          d="M -36 -25 C -20 -42 20 -42 36 -25"
                          fill="none"
                          stroke="#5C431C"
                          strokeWidth="6.4"
                          strokeLinecap="round"
                        />
                        <path
                          d="M -36 -25 C -20 -42 20 -42 36 -25"
                          fill="none"
                          stroke={`url(#${goldBridgeGradId})`}
                          strokeWidth="4.8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M -31 -27 C -17 -40 17 -40 31 -27"
                          fill="none"
                          stroke="#FFF8E2"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          opacity="0.82"
                        />
                      </g>

                      {/* Outer Shadowed Rim Bevel (Depth) */}
                      <path
                        d={LEFT_LENS_PATH}
                        fill="none"
                        stroke="#5E451E"
                        strokeWidth="7.2"
                        strokeLinejoin="round"
                      />
                      <path
                        d={RIGHT_LENS_PATH}
                        fill="none"
                        stroke="#5E451E"
                        strokeWidth="7.2"
                        strokeLinejoin="round"
                      />

                      {/* Main Brushed-Gold Metallic Eyewear Rims */}
                      <path
                        d={LEFT_LENS_PATH}
                        fill="none"
                        stroke={`url(#${goldRimGradId})`}
                        strokeWidth="5.4"
                        strokeLinejoin="round"
                      />
                      <path
                        d={RIGHT_LENS_PATH}
                        fill="none"
                        stroke={`url(#${goldRimGradId})`}
                        strokeWidth="5.4"
                        strokeLinejoin="round"
                      />

                      {/* Razor-Thin Specular Metallic Rim Sheen */}
                      <path
                        d={LEFT_LENS_PATH}
                        fill="none"
                        stroke={`url(#${goldSpecularGradId})`}
                        strokeWidth="1.35"
                        strokeLinejoin="round"
                      />
                      <path
                        d={RIGHT_LENS_PATH}
                        fill="none"
                        stroke={`url(#${goldSpecularGradId})`}
                        strokeWidth="1.35"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}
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
