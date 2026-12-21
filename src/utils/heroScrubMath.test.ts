import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLayer1Time,
  computeLayer2Time,
  getHeroScrollConfig,
  HANDOFF_END_PROGRESS,
  HANDOFF_START_PROGRESS,
  INTRO_FADEOUT_END_PROGRESS,
  isHeroCtaInteractive,
  LAYER1_END_PROGRESS,
  OUTRO_FADEIN_END_PROGRESS,
  OUTRO_FADEIN_START_PROGRESS,
  shouldSeekVideoFrame,
} from './heroScrubMath';

test('Layer 1 scrubs cleanly from 0% to 72% and clamps after 72%', () => {
  const dur = 10;
  assert.equal(computeLayer1Time(0, dur), 0);
  const mid = computeLayer1Time(0.36, dur);
  assert.ok(Math.abs(mid - 4.98) < 0.05);
  const end72 = computeLayer1Time(LAYER1_END_PROGRESS, dur);
  assert.ok(Math.abs(end72 - 9.96) < 0.01);
  assert.equal(computeLayer1Time(0.95, dur), end72);
  assert.equal(computeLayer1Time(0.5, Number.NaN), 0);
});

test('Layer 2 holds at 0 before 58% and scrubs cleanly from 58% to 100%', () => {
  const dur = 8;
  assert.equal(computeLayer2Time(0, dur), 0);
  assert.equal(computeLayer2Time(HANDOFF_START_PROGRESS, dur), 0);
  const mid = computeLayer2Time(0.79, dur); // halfway between 0.58 and 1.00
  assert.ok(Math.abs(mid - 3.98) < 0.05);
  const end = computeLayer2Time(1, dur);
  assert.ok(Math.abs(end - 7.96) < 0.01);
  assert.equal(computeLayer2Time(0.8, 0), 0);
});

test('Overlay thresholds honor intro < 20%, handoff 58%–72%, and outro CTA 78%–92%', () => {
  assert.ok(INTRO_FADEOUT_END_PROGRESS < 0.20);
  assert.equal(HANDOFF_START_PROGRESS, 0.58);
  assert.equal(HANDOFF_END_PROGRESS, 0.72);
  assert.equal(OUTRO_FADEIN_START_PROGRESS, 0.78);
  assert.equal(OUTRO_FADEIN_END_PROGRESS, 0.92);
  assert.equal(isHeroCtaInteractive(0.77), false);
  assert.equal(isHeroCtaInteractive(0.78), true);
  assert.equal(isHeroCtaInteractive(0.92), true);
});

test('Responsive ScrollTrigger config uses sticky wrapper (pin: false) with desktop/mobile scrub', () => {
  assert.deepEqual(getHeroScrollConfig(false), {
    end: 'bottom bottom',
    pin: false,
    scrub: 1.2,
  });
  assert.deepEqual(getHeroScrollConfig(true), {
    end: 'bottom bottom',
    pin: false,
    scrub: 0.6,
  });
});

test('Video seek guard enforces readyState >= 2, !seeking, and > 0.03s delta', () => {
  assert.equal(
    shouldSeekVideoFrame({ readyState: 1, seeking: false, currentTime: 0, targetTime: 1 }),
    false
  );
  assert.equal(
    shouldSeekVideoFrame({ readyState: 4, seeking: true, currentTime: 0, targetTime: 1 }),
    false
  );
  assert.equal(
    shouldSeekVideoFrame({ readyState: 2, seeking: false, currentTime: 0, targetTime: 0.03 }),
    false
  );
  assert.equal(
    shouldSeekVideoFrame({ readyState: 2, seeking: false, currentTime: 1.0, targetTime: 1.025 }),
    false
  );
  assert.equal(
    shouldSeekVideoFrame({ readyState: 2, seeking: false, currentTime: 1.0, targetTime: 1.035 }),
    true
  );
  assert.equal(
    shouldSeekVideoFrame({ readyState: 4, seeking: false, currentTime: 2.5, targetTime: 2.4 }),
    true
  );
});
