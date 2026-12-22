import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCoverRect,
  computeMirrorPovFrame,
  computeScrollProgress,
  getActiveBeat,
  LERP_SMOOTHING,
  stepSmoothedProgress,
} from './mirrorPovMath';

test('computeCoverRect matches CSS object-cover focal-point alignment on desktop and mobile', () => {
  const aspect = 2720 / 1530;
  // Portrait mobile stage (358x720) with focalX=0.70 centers optician eyes (~64.2% X) near stage midpoint
  const mobile = computeCoverRect(358, 720, aspect, 0.70, 0.28);
  assert.equal(mobile.y, 0);
  assert.equal(mobile.height, 720);
  assert.ok(mobile.width > 1279 && mobile.width < 1281);
  const mobileEyeX = mobile.x + 0.642 * mobile.width;
  assert.ok(Math.abs(mobileEyeX - 358 * 0.5) < 6);

  // Ultra-wide stage (2000x800) scales to width and shifts vertically via focalY
  const wide = computeCoverRect(2000, 800, aspect, 0.70, 0.28);
  assert.equal(wide.x, 0);
  assert.equal(wide.width, 2000);
  assert.ok(wide.height > 1124);
  assert.ok(wide.y < 0);
});

test('computeScrollProgress maps sticky scroll geometry cleanly to [0, 1]', () => {
  // 2700px outer section in 1000px viewport => 1700px scrollable range
  assert.equal(computeScrollProgress(200, 2700, 1000), 0);
  assert.equal(computeScrollProgress(0, 2700, 1000), 0);
  assert.equal(computeScrollProgress(-850, 2700, 1000), 0.5);
  assert.equal(computeScrollProgress(-1700, 2700, 1000), 1);
  assert.equal(computeScrollProgress(-2100, 2700, 1000), 1);
});

test('stepSmoothedProgress converges smoothly with 0.09 lerp factor and snaps near target', () => {
  const step1 = stepSmoothedProgress(0, 1);
  assert.ok(Math.abs(step1 - LERP_SMOOTHING) < 1e-9);

  const snapped = stepSmoothedProgress(0.9998, 1);
  assert.equal(snapped, 1);
});

test('getActiveBeat matches the 4 specified scroll ranges', () => {
  assert.equal(getActiveBeat(0.0), 1);
  assert.equal(getActiveBeat(0.24), 1);
  assert.equal(getActiveBeat(0.25), 2);
  assert.equal(getActiveBeat(0.58), 2);
  assert.equal(getActiveBeat(0.59), 3);
  assert.equal(getActiveBeat(0.80), 3);
  assert.equal(getActiveBeat(0.81), 4);
  assert.equal(getActiveBeat(1.0), 4);
});

test('Beat 1 shows blurred base, peeking glasses, caption 1, and scroll hint fading out by 8%', () => {
  const start = computeMirrorPovFrame(0.0);
  assert.equal(start.beat, 1);
  assert.equal(start.fullSharpOpacity, 0);
  assert.equal(start.hazeOpacity, 1);
  assert.equal(start.scrollHintOpacity, 1);
  assert.equal(start.caption1Opacity, 1);
  assert.equal(start.caption2Opacity, 0);
  assert.equal(start.finaleInteractive, false);
  assert.ok(start.glassesOffsetYRatio > 0.45);
  assert.ok(start.photoScale >= 1.03 && start.photoScale <= 1.05);

  const afterEightPercent = computeMirrorPovFrame(0.08);
  assert.equal(afterEightPercent.scrollHintOpacity, 0);
});

test('Beat 2 centers glasses at eye level with strictly inside-the-lens clarity and emerald sheen', () => {
  const focusPeak = computeMirrorPovFrame(0.46);
  assert.equal(focusPeak.beat, 2);
  assert.equal(focusPeak.glassesOffsetYRatio, 0);
  assert.equal(focusPeak.glassesTiltDeg, 0);
  assert.equal(focusPeak.glassesOpacity, 1);
  assert.equal(focusPeak.bridgeOpacity, 1);
  assert.equal(focusPeak.lensSharpOpacity, 1);
  assert.equal(focusPeak.fullSharpOpacity, 0);
  assert.ok(focusPeak.glintOpacity > 0.35);
  assert.equal(focusPeak.caption2Opacity, 1);
  assert.equal(focusPeak.caption1Opacity, 0);
  assert.equal(focusPeak.finaleInteractive, false);
});

test('Beat 3 scales glasses into peripheral vision while revealing full 10/10 mirror HD', () => {
  const midBeat3 = computeMirrorPovFrame(0.70);
  assert.equal(midBeat3.beat, 3);
  assert.ok(midBeat3.glassesScale > 1.8);
  assert.ok(midBeat3.glassesOpacity > 0 && midBeat3.glassesOpacity < 1);
  assert.equal(midBeat3.bridgeOpacity, 0);
  assert.ok(midBeat3.fullSharpOpacity > 0.7 && midBeat3.fullSharpOpacity < 1);
  assert.equal(midBeat3.caption3Opacity, 1);
  assert.equal(midBeat3.finaleInteractive, false);
});

test('Beat 4 and prefers-reduced-motion present crystal-clear finale with interactive CTAs', () => {
  const finale = computeMirrorPovFrame(0.95);
  assert.equal(finale.beat, 4);
  assert.equal(finale.fullSharpOpacity, 1);
  assert.equal(finale.glassesOpacity, 0);
  assert.equal(finale.hazeOpacity, 0);
  assert.equal(finale.finaleOpacity, 1);
  assert.equal(finale.finaleInteractive, true);
  assert.equal(finale.caption3Opacity, 0);

  const reduced = computeMirrorPovFrame(0.0, true);
  assert.equal(reduced.beat, 4);
  assert.equal(reduced.fullSharpOpacity, 1);
  assert.equal(reduced.glassesOpacity, 0);
  assert.equal(reduced.scrollHintOpacity, 0);
  assert.equal(reduced.finaleOpacity, 1);
  assert.equal(reduced.finaleInteractive, true);
});
