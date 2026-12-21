/**
 * Pure scroll-scrubbing math for the GSAP + ScrollTrigger fullscreen video hero.
 * Maps normalized timeline progress [0, 1] cleanly onto Layer 1 (/clip1-smooth.mp4)
 * and Layer 2 (/clip2-smooth.mp4) timestamps and handoff phase gates.
 */

export const LAYER1_END_PROGRESS = 0.72;
export const HANDOFF_START_PROGRESS = 0.58;
export const HANDOFF_END_PROGRESS = 0.72;
export const INTRO_FADEOUT_END_PROGRESS = 0.19;
export const OUTRO_FADEIN_START_PROGRESS = 0.78;
export const OUTRO_FADEIN_END_PROGRESS = 0.92;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * Scrubs Layer 1 video currentTime linearly from 0% to 72% of total scroll.
 * Holds safely at the final frame after 72%.
 */
export function computeLayer1Time(progress: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const p = clamp01(progress);
  const localT = clamp01(p / LAYER1_END_PROGRESS);
  // Keep slightly shy of exact EOF to prevent black-frame flicker in Safari/Chrome
  const safeMax = Math.max(0, duration - 0.04);
  return localT * safeMax;
}

/**
 * Scrubs Layer 2 video currentTime linearly from 58% to 100% of total scroll.
 * Holds cleanly at 0 before 58%.
 */
export function computeLayer2Time(progress: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const p = clamp01(progress);
  if (p <= HANDOFF_START_PROGRESS) return 0;
  const span = 1 - HANDOFF_START_PROGRESS;
  const localT = clamp01((p - HANDOFF_START_PROGRESS) / span);
  const safeMax = Math.max(0, duration - 0.04);
  return localT * safeMax;
}

export const VIDEO_SEEK_MIN_READY_STATE = 2;
export const VIDEO_SEEK_MIN_DELTA_SECONDS = 0.03;

export interface HeroScrollConfig {
  end: string;
  pin: boolean;
  scrub: number;
}

export const DESKTOP_HERO_SCROLL_CONFIG: HeroScrollConfig = {
  end: 'bottom bottom',
  pin: false,
  scrub: 1.2,
};

export const MOBILE_HERO_SCROLL_CONFIG: HeroScrollConfig = {
  end: 'bottom bottom',
  pin: false,
  scrub: 0.6,
};

export function getHeroScrollConfig(isMobile: boolean): HeroScrollConfig {
  return isMobile ? MOBILE_HERO_SCROLL_CONFIG : DESKTOP_HERO_SCROLL_CONFIG;
}

export interface VideoSeekCheck {
  readyState: number;
  seeking: boolean;
  currentTime: number;
  targetTime: number;
  minDelta?: number;
}

/**
 * Mobile-safe decoder guard: only update video.currentTime when frame data is
 * decoded (readyState >= 2), no seek is already in flight, and delta > 0.03s.
 */
export function shouldSeekVideoFrame({
  readyState,
  seeking,
  currentTime,
  targetTime,
  minDelta = VIDEO_SEEK_MIN_DELTA_SECONDS,
}: VideoSeekCheck): boolean {
  if (readyState < VIDEO_SEEK_MIN_READY_STATE) return false;
  if (seeking) return false;
  if (!Number.isFinite(currentTime) || !Number.isFinite(targetTime)) return false;
  return Math.abs(currentTime - targetTime) > minDelta;
}

/**
 * Returns true strictly when the closing CTA overlay should accept pointer interaction.
 */
export function isHeroCtaInteractive(progress: number): boolean {
  return clamp01(progress) >= OUTRO_FADEIN_START_PROGRESS;
}
