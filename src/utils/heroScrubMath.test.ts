import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeGoldenBeamState,
  computeHeroScrollProgress,
  computeScrollHintOpacity,
  computeSegmentFill,
  computeStageCaptionState,
  computeStageVideoOpacity,
  computeStageVideoTime,
  getActiveHeroStage,
  HERO_SCROLL_HINT_END,
  HERO_TRANSITION_POINTS,
  shouldSeekVideoFrame,
  stepHeroSmoothedProgress,
} from './heroScrubMath';

test('4 equal narrative segments map progress [0, 1] to stages 0..3 cleanly', () => {
  assert.equal(getActiveHeroStage(0), 0);
  assert.equal(getActiveHeroStage(0.249), 0);
  assert.equal(getActiveHeroStage(0.25), 1);
  assert.equal(getActiveHeroStage(0.499), 1);
  assert.equal(getActiveHeroStage(0.5), 2);
  assert.equal(getActiveHeroStage(0.749), 2);
  assert.equal(getActiveHeroStage(0.75), 3);
  assert.equal(getActiveHeroStage(1), 3);
});

test('Stage video timestamps scrub smoothly across all 4 segments and guard invalid durations', () => {
  const dur = 6;
  assert.equal(computeStageVideoTime(0, 0, dur), 0);
  assert.ok(computeStageVideoTime(0, 0.125, dur) > 2.5);
  assert.ok(Math.abs(computeStageVideoTime(0, 0.27, dur) - (dur - 0.04)) < 0.01);

  assert.equal(computeStageVideoTime(1, 0.1, dur), 0);
  assert.ok(computeStageVideoTime(1, 0.375, dur) > 2.5);
  assert.ok(Math.abs(computeStageVideoTime(1, 0.55, dur) - (dur - 0.04)) < 0.01);

  assert.equal(computeStageVideoTime(2, 0.3, dur), 0);
  assert.ok(computeStageVideoTime(2, 0.625, dur) > 2.5);

  assert.equal(computeStageVideoTime(3, 0.6, dur), 0);
  assert.ok(Math.abs(computeStageVideoTime(3, 0.94, dur) - (dur - 0.04)) < 0.01);
  assert.ok(Math.abs(computeStageVideoTime(3, 1.0, dur) - (dur - 0.04)) < 0.01);

  assert.equal(computeStageVideoTime(0, 0.5, Number.NaN), 0);
  assert.equal(computeStageVideoTime(2, 0.6, 0), 0);
});

test('Video crossfade opacities transition seamlessly at 0.25, 0.50, and 0.75 with zero black gap', () => {
  assert.equal(computeStageVideoOpacity(0, 0), 1);
  assert.equal(computeStageVideoOpacity(1, 0), 0);
  assert.equal(computeStageVideoOpacity(3, 1), 1);

  for (let i = 0; i < HERO_TRANSITION_POINTS.length; i++) {
    const boundary = HERO_TRANSITION_POINTS[i];
    const outgoing = computeStageVideoOpacity(i as 0 | 1 | 2, boundary);
    const incoming = computeStageVideoOpacity((i + 1) as 1 | 2 | 3, boundary);
    assert.ok(Math.abs(outgoing - 0.5) < 0.01);
    assert.ok(Math.abs(incoming - 0.5) < 0.01);
  }
});

test('Golden light beam swells around 0.25, 0.50, 0.75 sweeping left to right and rests at 0 mid-stage', () => {
  assert.equal(computeGoldenBeamState(0.12).opacity, 0);
  assert.equal(computeGoldenBeamState(0.38).opacity, 0);
  assert.equal(computeGoldenBeamState(0.62).opacity, 0);
  assert.equal(computeGoldenBeamState(0.9).opacity, 0);

  for (const center of HERO_TRANSITION_POINTS) {
    const before = computeGoldenBeamState(center - 0.03);
    const peak = computeGoldenBeamState(center);
    const after = computeGoldenBeamState(center + 0.03);
    assert.ok(peak.opacity > 0.8);
    assert.ok(before.opacity > 0 && before.opacity < peak.opacity);
    assert.ok(after.opacity > 0 && after.opacity < peak.opacity);
    assert.ok(before.beamXPercent < peak.beamXPercent);
    assert.ok(peak.beamXPercent < after.beamXPercent);
  }
});

test('Captions never overlap at stage boundaries and Stage 4 CTAs unlock cleanly in Stage 4', () => {
  assert.equal(computeStageCaptionState(0, 0).opacity, 1);
  assert.equal(computeStageCaptionState(3, 0.92).opacity, 1);
  assert.equal(computeStageCaptionState(3, 0.92).interactive, true);
  assert.equal(computeStageCaptionState(3, 0.5).interactive, false);

  for (const boundary of HERO_TRANSITION_POINTS) {
    for (const idx of [0, 1, 2, 3] as const) {
      assert.equal(computeStageCaptionState(idx, boundary).opacity, 0);
    }
  }
});

test('Opening scroll hint fades out completely after 5% scroll', () => {
  assert.equal(computeScrollHintOpacity(0), 1);
  assert.ok(computeScrollHintOpacity(0.025) > 0 && computeScrollHintOpacity(0.025) < 1);
  assert.equal(computeScrollHintOpacity(HERO_SCROLL_HINT_END), 0);
  assert.equal(computeScrollHintOpacity(0.2), 0);
});

test('Sticky scroll progress, lerp smoothing, and 4-segment progress bar math behave deterministically', () => {
  assert.equal(computeHeroScrollProgress(0, 5400, 900), 0);
  assert.equal(computeHeroScrollProgress(-2250, 5400, 900), 0.5);
  assert.equal(computeHeroScrollProgress(-4500, 5400, 900), 1);

  const stepped = stepHeroSmoothedProgress(0, 1, 0.12, 1);
  assert.ok(Math.abs(stepped - 0.12) < 0.001);
  assert.equal(stepHeroSmoothedProgress(0.9998, 1, 0.12, 1), 1);

  assert.equal(computeSegmentFill(0, 0.125), 0.5);
  assert.equal(computeSegmentFill(0, 0.4), 1);
  assert.equal(computeSegmentFill(1, 0.25), 0);
  assert.equal(computeSegmentFill(3, 0.875), 0.5);
});

test('Mobile video seek guard enforces readyState >= 2, finite duration > 0, !seeking, and > 0.03s delta', () => {
  assert.equal(
    shouldSeekVideoFrame({
      readyState: 1,
      seeking: false,
      duration: 5,
      currentTime: 0,
      targetTime: 1,
    }),
    false
  );
  assert.equal(
    shouldSeekVideoFrame({
      readyState: 4,
      seeking: true,
      duration: 5,
      currentTime: 0,
      targetTime: 1,
    }),
    false
  );
  assert.equal(
    shouldSeekVideoFrame({
      readyState: 4,
      seeking: false,
      duration: Number.NaN,
      currentTime: 0,
      targetTime: 1,
    }),
    false
  );
  assert.equal(
    shouldSeekVideoFrame({
      readyState: 2,
      seeking: false,
      duration: 5,
      currentTime: 1.0,
      targetTime: 1.025,
    }),
    false
  );
  assert.equal(
    shouldSeekVideoFrame({
      readyState: 2,
      seeking: false,
      duration: 5,
      currentTime: 1.0,
      targetTime: 1.04,
    }),
    true
  );
});
