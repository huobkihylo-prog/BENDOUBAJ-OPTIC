/**
 * Pure choreography and kinematic math for the First-Person POV Mirror
 * Scroll-Scrubbing Experience. Zero DOM or React dependencies so every beat,
 * mask scale, and opacity curve is deterministic and fast to unit-test.
 */

export type MirrorPovBeat = 1 | 2 | 3 | 4;

export interface MirrorPovFrameState {
  progress: number;
  beat: MirrorPovBeat;
  /** Subtle natural eye-breathing zoom on the mirror reflection layers */
  photoScale: number;
  /** Eye-strain optical glare haze over the blurred base layer (1 -> 0) */
  hazeOpacity: number;
  /** Full-mirror crystal-clear HD crossfade layer opacity (0 in Beats 1-2, 0->1 in Beat 3, 1 in Beat 4) */
  fullSharpOpacity: number;
  /** Inside-the-lens masked HD clarity opacity (active while glasses are visible) */
  lensSharpOpacity: number;
  /** Vertical offset ratio of the glasses relative to eye-level center (+0.52 = peeking at bottom, 0 = eye level) */
  glassesOffsetYRatio: number;
  /** Scale multiplier of the eyewear frame (0.94 peeking -> 1.04 eye level -> 2.75 peripheral fade) */
  glassesScale: number;
  /** Slight hand-lift tilt angle in degrees (-6.5deg -> 0deg) */
  glassesTiltDeg: number;
  /** Overall eyewear opacity (1 while rising & focusing, smoothly fading out in Beat 3) */
  glassesOpacity: number;
  /** Center bridge & nose pads fade slightly earlier during Beat 3 expansion so nothing obscures her smile */
  bridgeOpacity: number;
  /** Diagonal emerald-turquoise anti-reflective sheen sweep (-1 -> +1 across lenses) */
  glintSweep: number;
  /** Anti-reflective sheen peak opacity during Beat 2 */
  glintOpacity: number;
  /** Subtle warm sunlit boutique glow for Beat 4 finale */
  warmGlowOpacity: number;
  /** Bottom scroll hint opacity (strictly visible during first 8% of scroll) */
  scrollHintOpacity: number;
  /** Floating frosted caption opacities and subtle vertical settle offsets (px) */
  caption1Opacity: number;
  caption1TranslateY: number;
  caption2Opacity: number;
  caption2TranslateY: number;
  caption3Opacity: number;
  caption3TranslateY: number;
  /** Beat 4 floating finale CTA card state */
  finaleOpacity: number;
  finaleTranslateY: number;
  finaleInteractive: boolean;
}

export const LERP_SMOOTHING = 0.09;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes normalized [0, 1] scroll progress for a sticky outer wrapper.
 * - 0 when the top of the outer wrapper reaches the top of the viewport.
 * - 1 when the bottom of the outer wrapper reaches the bottom of the viewport.
 */
export function computeScrollProgress(
  rectTop: number,
  sectionHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = sectionHeight - viewportHeight;
  if (scrollableDistance <= 0) return 0;
  return clamp01(-rectTop / scrollableDistance);
}

export interface CoverRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Computes exact CSS `object-fit: cover` + `object-position: focalX focalY`
 * coordinates so an SVG `<image>` aligns to the exact sub-pixel with its paired
 * HTML `<img>` across desktop and portrait mobile viewports.
 */
export function computeCoverRect(
  stageWidth: number,
  stageHeight: number,
  imageAspect: number,
  focalX: number = 0.5,
  focalY: number = 0.5
): CoverRect {
  const safeW = Math.max(1, stageWidth);
  const safeH = Math.max(1, stageHeight);
  const safeAspect = imageAspect > 0 ? imageAspect : 16 / 9;
  const stageAspect = safeW / safeH;

  if (stageAspect >= safeAspect) {
    const width = safeW;
    const height = safeW / safeAspect;
    return {
      x: 0,
      y: (safeH - height) * clamp01(focalY),
      width,
      height,
    };
  }

  const height = safeH;
  const width = safeH * safeAspect;
  return {
    x: (safeW - width) * clamp01(focalX),
    y: 0,
    width,
    height,
  };
}

/**
 * Advances smoothed progress one animation frame using `current += (target - current) * factor`.
 * Optionally scales cleanly for variable refresh rates (60Hz / 120Hz) via `dtFrames` (default 1).
 */
export function stepSmoothedProgress(
  current: number,
  target: number,
  factor: number = LERP_SMOOTHING,
  dtFrames: number = 1
): number {
  const clampedTarget = clamp01(target);
  const clampedDt = Math.max(0.25, Math.min(3, dtFrames));
  const effectiveFactor =
    clampedDt === 1 ? factor : 1 - Math.pow(1 - factor, clampedDt);
  const next = current + (clampedTarget - current) * effectiveFactor;
  if (Math.abs(clampedTarget - next) < 0.0004) {
    return clampedTarget;
  }
  return clamp01(next);
}

export function getActiveBeat(progress: number): MirrorPovBeat {
  const p = clamp01(progress);
  if (p < 0.25) return 1;
  if (p < 0.59) return 2;
  if (p < 0.81) return 3;
  return 4;
}

/**
 * Computes the complete GPU-friendly visual state for any scroll progress in [0, 1].
 * When `reducedMotion` is true, returns the calm crystal-clear Beat 4 finale directly.
 */
export function computeMirrorPovFrame(
  rawProgress: number,
  reducedMotion: boolean = false
): MirrorPovFrameState {
  const p = reducedMotion ? 1 : clamp01(rawProgress);
  const beat = getActiveBeat(p);

  // Subtle natural eye-breathing zoom: 1.03 -> 1.05 in Beat 1, gently settling to 1.015 in Beat 4
  let photoScale: number;
  if (p <= 0.24) {
    photoScale = lerp(1.03, 1.05, smoothstep(0, 0.24, p));
  } else if (p <= 0.58) {
    photoScale = lerp(1.05, 1.035, smoothstep(0.24, 0.58, p));
  } else {
    photoScale = lerp(1.035, 1.015, smoothstep(0.58, 1.0, p));
  }

  // Glasses vertical trajectory:
  // - Beat 1 (0.00 -> 0.22): peeking subtly at the very bottom mirror edge (0.66 -> 0.56)
  // - Beat 2 (0.22 -> 0.44): glides smoothly up into exact eye level (0.56 -> 0.0)
  // - Beat 2 hold (0.44 -> 0.58): settles steadily right over her eyes (0.0)
  // - Beat 3 (0.59 -> 0.80): stays centered on eyes while scaling outward into peripheral vision
  let glassesOffsetYRatio: number;
  if (p <= 0.22) {
    glassesOffsetYRatio = lerp(0.66, 0.56, smoothstep(0, 0.22, p));
  } else if (p <= 0.44) {
    const glideT = easeInOutCubic((p - 0.22) / (0.44 - 0.22));
    glassesOffsetYRatio = lerp(0.56, 0, glideT);
  } else {
    glassesOffsetYRatio = 0;
  }

  // Gentle natural tilt as hands lift glasses to eyes, leveling to 0deg at eye level
  const glassesTiltDeg =
    p <= 0.44 ? lerp(-6.5, 0, easeOutCubic(clamp01((p - 0.14) / 0.30))) : 0;

  // Eyewear scale:
  // - Peeking at bottom: 0.92
  // - Arriving at eye level (0.44): 1.02
  // - Settling smoothly at eye level (0.44 -> 0.58): 1.02 -> 1.06
  // - Beat 3 peripheral expansion toward viewer's eyes (0.59 -> 0.78): 1.06 -> 3.1
  let glassesScale: number;
  if (p <= 0.44) {
    glassesScale = lerp(0.92, 1.02, smoothstep(0.14, 0.44, p));
  } else if (p <= 0.58) {
    glassesScale = lerp(1.02, 1.06, smoothstep(0.44, 0.58, p));
  } else {
    const expandT = easeInOutCubic(clamp01((p - 0.58) / (0.78 - 0.58)));
    glassesScale = lerp(1.06, 3.1, expandT);
  }

  // Glasses opacity: crisp & solid through Beats 1-2, gracefully fading as rims widen past peripheral vision
  const glassesOpacity = reducedMotion ? 0 : 1 - smoothstep(0.61, 0.75, p);

  // Center bridge & nose pads dissolve cleanly at the start of Beat 3 so her face & smile are 100% clear
  const bridgeOpacity = reducedMotion ? 0 : 1 - smoothstep(0.58, 0.66, p);

  // Inside-the-lens crystal clarity mask: active whenever glasses are visible (Beats 1, 2, early Beat 3)
  const lensSharpOpacity = reducedMotion ? 0 : 1 - smoothstep(0.68, 0.78, p);

  // Full-mirror HD reveal: strictly 0 during Beats 1 & 2 (so ONLY the lenses are sharp!),
  // then smoothly transitions 0 -> 1 across Beat 3 (0.59 -> 0.74)
  const fullSharpOpacity = reducedMotion ? 1 : smoothstep(0.59, 0.74, p);

  // Optical eye-strain glare haze on blurred layer fades out alongside Beat 3 clarity reveal
  const hazeOpacity = reducedMotion ? 0 : 1 - smoothstep(0.56, 0.72, p);

  // Diagonal emerald-turquoise anti-reflective sheen across lenses during Beat 2
  const glintT = clamp01((p - 0.28) / (0.56 - 0.28));
  const glintSweep = lerp(-1.1, 1.1, glintT);
  const glintOpacity =
    p >= 0.28 && p <= 0.56 ? Math.sin(glintT * Math.PI) * 0.55 : 0;

  // Warm daylight radiance for the Beat 4 happy finale
  const warmGlowOpacity = reducedMotion ? 1 : smoothstep(0.78, 0.92, p);

  // Bottom scroll hint visible strictly during the first 8% of scroll
  const scrollHintOpacity = reducedMotion ? 0 : 1 - smoothstep(0.0, 0.08, p);

  // Caption 1 (Beat 1: 0.00 – 0.24)
  const c1In = 1;
  const c1Out = 1 - smoothstep(0.19, 0.245, p);
  const caption1Opacity = reducedMotion ? 0 : c1In * c1Out;
  const caption1TranslateY = lerp(0, -8, smoothstep(0.19, 0.245, p));

  // Caption 2 (Beat 2: 0.25 – 0.58)
  const c2In = smoothstep(0.25, 0.31, p);
  const c2Out = 1 - smoothstep(0.53, 0.585, p);
  const caption2Opacity = reducedMotion ? 0 : c2In * c2Out;
  const caption2TranslateY =
    p < 0.35
      ? lerp(8, 0, c2In)
      : lerp(0, -8, smoothstep(0.53, 0.585, p));

  // Caption 3 (Beat 3: 0.59 – 0.80)
  const c3In = smoothstep(0.59, 0.65, p);
  const c3Out = 1 - smoothstep(0.75, 0.805, p);
  const caption3Opacity = reducedMotion ? 0 : c3In * c3Out;
  const caption3TranslateY =
    p < 0.70
      ? lerp(8, 0, c3In)
      : lerp(0, -8, smoothstep(0.75, 0.805, p));

  // Beat 4 Finale CTA Card (0.81 – 1.00)
  const finaleOpacity = reducedMotion ? 1 : smoothstep(0.81, 0.89, p);
  const finaleTranslateY = reducedMotion ? 0 : lerp(18, 0, finaleOpacity);
  const finaleInteractive = reducedMotion || p >= 0.81;

  return {
    progress: p,
    beat,
    photoScale,
    hazeOpacity,
    fullSharpOpacity,
    lensSharpOpacity,
    glassesOffsetYRatio,
    glassesScale,
    glassesTiltDeg,
    glassesOpacity,
    bridgeOpacity,
    glintSweep,
    glintOpacity,
    warmGlowOpacity,
    scrollHintOpacity,
    caption1Opacity,
    caption1TranslateY,
    caption2Opacity,
    caption2TranslateY,
    caption3Opacity,
    caption3TranslateY,
    finaleOpacity,
    finaleTranslateY,
    finaleInteractive,
  };
}
