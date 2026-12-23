/**
 * Pure scroll-scrubbing & transition math for the 4-part "Le Fil de Lumière" Hero.
 * Maps normalized sticky scroll progress [0, 1] across 4 equal narrative stages:
 *   0: [0.00, 0.25] — /hero-1.mp4 (Ibn al-Haytham)
 *   1: [0.25, 0.50] — /hero-2.mp4 (Isaac Newton)
 *   2: [0.50, 0.75] — /hero-3.mp4 (Benjamin Franklin)
 *   3: [0.75, 1.00] — /hero-4.mp4 (BENDOUBAJ OPTIC)
 */

export const HERO_STAGE_COUNT = 4;
export const HERO_SEGMENT_SIZE = 0.25;
export const HERO_TRANSITION_POINTS = [0.25, 0.5, 0.75] as const;

/** Half-width of each video crossfade around 0.25, 0.50, 0.75 */
export const HERO_CROSSFADE_HALF = 0.032;
/** Half-width of the golden "Fil de Lumière" radial light swell around 0.25, 0.50, 0.75 */
export const HERO_GOLDEN_BEAM_HALF = 0.055;
/** Scroll hint fades out completely after 5% scroll */
export const HERO_SCROLL_HINT_END = 0.05;

export const VIDEO_SEEK_MIN_READY_STATE = 2;
export const VIDEO_SEEK_MIN_DELTA_SECONDS = 0.03;
export const HERO_LERP_SMOOTHING = 0.12;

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

/**
 * Computes normalized [0, 1] scroll progress for a native CSS sticky outer wrapper.
 */
export function computeHeroScrollProgress(
  rectTop: number,
  sectionHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = sectionHeight - viewportHeight;
  if (scrollableDistance <= 0) return 0;
  return clamp01(-rectTop / scrollableDistance);
}

/**
 * Advances smoothed scroll progress cleanly for 60Hz/120Hz displays.
 */
export function stepHeroSmoothedProgress(
  current: number,
  target: number,
  factor: number = HERO_LERP_SMOOTHING,
  dtFrames: number = 1
): number {
  const clampedTarget = clamp01(target);
  const clampedDt = Math.max(0.25, Math.min(3, dtFrames));
  const effectiveFactor =
    clampedDt === 1 ? factor : 1 - Math.pow(1 - factor, clampedDt);
  const next = current + (clampedTarget - current) * effectiveFactor;
  if (Math.abs(clampedTarget - next) < 0.00035) {
    return clampedTarget;
  }
  return clamp01(next);
}

/**
 * Returns active narrative stage index (0..3) across the 4 equal segments.
 */
export function getActiveHeroStage(progress: number): 0 | 1 | 2 | 3 {
  const p = clamp01(progress);
  if (p < 0.25) return 0;
  if (p < 0.5) return 1;
  if (p < 0.75) return 2;
  return 3;
}

/**
 * Maps total scroll progress [0, 1] smoothly onto a specific stage video's currentTime.
 * Extends gently into adjacent crossfade edges so videos keep moving smoothly during transitions
 * and stops slightly shy of EOF to prevent black-frame flashes on Safari/Chrome.
 */
export function computeStageVideoTime(
  stageIndex: 0 | 1 | 2 | 3,
  progress: number,
  duration: number
): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const p = clamp01(progress);
  const baseStart = stageIndex * HERO_SEGMENT_SIZE;
  const baseEnd = (stageIndex + 1) * HERO_SEGMENT_SIZE;

  const leadIn = stageIndex === 0 ? 0 : 0.018;
  const leadOut = stageIndex === 3 ? 0 : 0.018;
  const windowStart = Math.max(0, baseStart - leadIn);
  const windowEnd =
    stageIndex === 3 ? 0.94 : Math.min(1, baseEnd + leadOut);
  const span = windowEnd - windowStart;
  if (span <= 0) return 0;

  const localT = clamp01((p - windowStart) / span);
  const safeMax = Math.max(0, duration - 0.04);
  return localT * safeMax;
}

/**
 * Computes smooth crossfade opacity [0, 1] for each of the 4 stacked videos.
 * Adjacent layers crossfade symmetrically across 0.25, 0.50, and 0.75.
 */
export function computeStageVideoOpacity(
  stageIndex: 0 | 1 | 2 | 3,
  progress: number
): number {
  const p = clamp01(progress);
  const startBoundary = stageIndex * HERO_SEGMENT_SIZE;
  const endBoundary = (stageIndex + 1) * HERO_SEGMENT_SIZE;

  const fadeIn =
    stageIndex === 0
      ? 1
      : smoothstep(
          startBoundary - HERO_CROSSFADE_HALF,
          startBoundary + HERO_CROSSFADE_HALF,
          p
        );

  const fadeOut =
    stageIndex === 3
      ? 1
      : 1 -
        smoothstep(
          endBoundary - HERO_CROSSFADE_HALF,
          endBoundary + HERO_CROSSFADE_HALF,
          p
        );

  return clamp01(fadeIn * fadeOut);
}

export interface GoldenBeamState {
  opacity: number;
  /** Horizontal focal center percentage sweeping left-to-right across each transition */
  beamXPercent: number;
  scale: number;
}

/**
 * Computes the warm golden-white "Fil de Lumière" radial light swell between
 * stages (around 0.25, 0.50, 0.75), sweeping continuously from left to right.
 */
export function computeGoldenBeamState(progress: number): GoldenBeamState {
  const p = clamp01(progress);

  for (const center of HERO_TRANSITION_POINTS) {
    const delta = p - center;
    if (Math.abs(delta) <= HERO_GOLDEN_BEAM_HALF) {
      // Normalized position across this transition window [0, 1]
      const u = (delta + HERO_GOLDEN_BEAM_HALF) / (HERO_GOLDEN_BEAM_HALF * 2);
      // Smooth sin^2 bell peaking cleanly at 1.0 right at the transition midpoint
      const bell = Math.sin(u * Math.PI);
      const strength = bell * bell;
      return {
        opacity: strength * 0.88,
        beamXPercent: 18 + u * 64,
        scale: 0.94 + strength * 0.22,
      };
    }
  }

  return {
    opacity: 0,
    beamXPercent: 50,
    scale: 1,
  };
}

export interface StageCaptionState {
  opacity: number;
  translateY: number;
  interactive: boolean;
}

/**
 * Computes caption opacity and gentle vertical settle per narrative stage.
 * Guarantees zero overlap across stage transitions (all captions are 0 at 0.25, 0.50, 0.75).
 */
export function computeStageCaptionState(
  stageIndex: 0 | 1 | 2 | 3,
  progress: number
): StageCaptionState {
  const p = clamp01(progress);
  const start = stageIndex * HERO_SEGMENT_SIZE;
  const end = (stageIndex + 1) * HERO_SEGMENT_SIZE;

  const fadeIn =
    stageIndex === 0 ? 1 : smoothstep(start + 0.012, start + 0.055, p);

  const fadeOut =
    stageIndex === 3 ? 1 : 1 - smoothstep(end - 0.055, end - 0.012, p);

  const opacity = clamp01(fadeIn * fadeOut);

  let translateY = 0;
  if (stageIndex > 0 && p < start + 0.055) {
    translateY = (1 - fadeIn) * 14;
  } else if (stageIndex < 3 && p > end - 0.055) {
    translateY = -(1 - fadeOut) * 10;
  }

  return {
    opacity,
    translateY,
    interactive: stageIndex === 3 && opacity >= 0.4,
  };
}

/**
 * Opening "Scroll" cue visible strictly at the start and fading out after 5% scroll.
 */
export function computeScrollHintOpacity(progress: number): number {
  const p = clamp01(progress);
  if (p >= HERO_SCROLL_HINT_END) return 0;
  return 1 - smoothstep(0.005, HERO_SCROLL_HINT_END, p);
}

/**
 * Computes per-segment fill [0, 1] for the 4-part bottom progress indicator.
 */
export function computeSegmentFill(
  stageIndex: 0 | 1 | 2 | 3,
  progress: number
): number {
  const p = clamp01(progress);
  const start = stageIndex * HERO_SEGMENT_SIZE;
  return clamp01((p - start) / HERO_SEGMENT_SIZE);
}

export interface VideoSeekCheck {
  readyState: number;
  seeking: boolean;
  duration: number;
  currentTime: number;
  targetTime: number;
  minDelta?: number;
}

/**
 * Mobile-safe decoder guard: only update video.currentTime when metadata/frame data is
 * decoded (readyState >= 2), duration is finite & > 0, no seek is in flight, and delta > 0.03s.
 */
export function shouldSeekVideoFrame({
  readyState,
  seeking,
  duration,
  currentTime,
  targetTime,
  minDelta = VIDEO_SEEK_MIN_DELTA_SECONDS,
}: VideoSeekCheck): boolean {
  if (readyState < VIDEO_SEEK_MIN_READY_STATE) return false;
  if (seeking) return false;
  if (!Number.isFinite(duration) || duration <= 0) return false;
  if (!Number.isFinite(currentTime) || !Number.isFinite(targetTime)) return false;
  return Math.abs(currentTime - targetTime) > minDelta;
}
