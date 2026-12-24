import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import {
  buildTryOnBookingNote,
  buildTryOnWhatsAppUrl,
  computeFrameTransform,
  DEFAULT_TRY_ON_ADJUSTMENTS,
  getWearableProducts,
  normalizeStylistAnalysis,
} from './tryOnLogic';

test('getWearableProducts excludes lenses and accessories', () => {
  const wearable = getWearableProducts(PRODUCTS);
  assert.equal(wearable.length, 9);
  assert.ok(wearable.every((p) => p.category === 'optical' || p.category === 'sunglasses'));
  assert.ok(wearable.every((p) => p.shape !== 'none'));
});

test('computeFrameTransform centers and rotates frame along eye axis', () => {
  const t = computeFrameTransform(
    {
      leftEyeX: 0.4,
      leftEyeY: 0.35,
      rightEyeX: 0.6,
      rightEyeY: 0.35,
      noseBridgeX: 0.5,
      noseBridgeY: 0.35,
      faceWidthRatio: 0.44,
    },
    1000,
    1200,
    DEFAULT_TRY_ON_ADJUSTMENTS
  );

  assert.equal(Math.round(t.centerX), 500);
  assert.ok(t.centerY >= 420 && t.centerY <= 440);
  assert.ok(t.frameWidth > 360 && t.frameWidth < 415);
  assert.equal(Number(t.angleRad.toFixed(4)), 0);

  // Inflated faceWidthRatio should stay bounded by IPD so glasses never appear oversized
  const inflated = computeFrameTransform(
    {
      leftEyeX: 0.4,
      leftEyeY: 0.35,
      rightEyeX: 0.6,
      rightEyeY: 0.35,
      noseBridgeX: 0.5,
      noseBridgeY: 0.35,
      faceWidthRatio: 0.8,
    },
    1000,
    1200,
    DEFAULT_TRY_ON_ADJUSTMENTS
  );
  assert.ok(inflated.frameWidth < 410, 'inflated faceWidthRatio must remain capped near IPD');
});

test('computeFrameTransform swaps inverted left/right eyes and applies user fine-tuning', () => {
  const base = computeFrameTransform(
    {
      leftEyeX: 0.62,
      leftEyeY: 0.38,
      rightEyeX: 0.38,
      rightEyeY: 0.34,
      noseBridgeX: 0.5,
      noseBridgeY: 0.36,
      faceWidthRatio: 0.5,
    },
    800,
    1000,
    DEFAULT_TRY_ON_ADJUSTMENTS
  );

  const scaled = computeFrameTransform(
    {
      leftEyeX: 0.38,
      leftEyeY: 0.34,
      rightEyeX: 0.62,
      rightEyeY: 0.38,
      noseBridgeX: 0.5,
      noseBridgeY: 0.36,
      faceWidthRatio: 0.5,
    },
    800,
    1000,
    { scale: 1.15, offsetY: -0.1, offsetX: 0.05, tiltDeg: 5 }
  );

  assert.ok(base.angleRad > 0, 'eye tilt should produce positive angle when right eye is lower');
  assert.ok(scaled.frameWidth > base.frameWidth, 'scale adjustment should enlarge frame');
  assert.ok(scaled.centerY < base.centerY, 'negative offsetY should move frame up');
  assert.ok(scaled.angleRad > base.angleRad, 'positive tiltDeg should increase rotation');
});

test('normalizeStylistAnalysis filters hallucinated IDs, clamps landmarks, and preserves valid catalog picks', () => {
  const wearable = getWearableProducts(PRODUCTS);
  const result = normalizeStylistAnalysis(
    {
      faceDetected: true,
      faceShape: 'heart',
      skinUndertone: 'warm',
      stylistHeadline: 'Équilibre doux et lumineux',
      stylistSummary: 'Les lignes rondes et papillon adoucissent le front.',
      landmarks: {
        leftEyeX: 0.6,
        leftEyeY: 0.35,
        rightEyeX: 0.4,
        rightEyeY: 0.36,
        noseBridgeX: 0.5,
        noseBridgeY: 0.36,
        faceWidthRatio: 1.8, // out of bounds -> should clamp
      },
      recommendations: [
        { productId: 'opt-atlas-round', colorId: 'tortoise', reason: 'Parfait pour votre teint.' },
        { productId: 'fake-nonexistent-frame', colorId: 'gold', reason: 'Should be dropped' },
        { productId: 'opt-noor-cateye', colorId: 'nonexistent-color', reason: 'Lignes félines.' },
      ],
    },
    wearable
  );

  assert.equal(result.faceShape, 'heart');
  assert.equal(result.skinUndertone, 'warm');
  assert.ok(result.landmarks.leftEyeX < result.landmarks.rightEyeX);
  assert.equal(result.landmarks.faceWidthRatio, 0.82);
  assert.equal(result.recommendations.length, 3);
  assert.equal(result.recommendations[0].productId, 'opt-atlas-round');
  assert.equal(result.recommendations[0].colorId, 'tortoise');
  assert.equal(result.recommendations[1].productId, 'opt-noor-cateye');
  // Fallback to product's first real color when colorId is invalid
  assert.equal(result.recommendations[1].colorId, 'rose');
  // Third recommendation filled with a real non-kids catalog item
  assert.notEqual(result.recommendations[2].productId, 'fake-nonexistent-frame');
  assert.notEqual(result.recommendations[2].productId, 'opt-mini-kids');
});

test('buildTryOnWhatsAppUrl and buildTryOnBookingNote format trilingual details accurately', () => {
  const frame = PRODUCTS.find((p) => p.id === 'opt-atlas-round')!;
  const color = frame.colors[0];

  const frUrl = buildTryOnWhatsAppUrl({
    product: frame,
    color,
    faceShape: 'oval',
    stylistNote: 'Monture harmonieuse.',
    lang: 'fr',
  });
  assert.ok(frUrl.startsWith('https://wa.me/212708034927?text='));
  const decodedFr = decodeURIComponent(frUrl);
  assert.ok(decodedFr.includes('Atlas Écaille Havane'));
  assert.ok(decodedFr.includes('BO-OPT-01'));
  assert.ok(decodedFr.includes('Visage Ovale'));

  const arNote = buildTryOnBookingNote({
    product: frame,
    color,
    faceShape: 'round',
    lang: 'ar',
  });
  assert.ok(arNote.includes(frame.name.ar));
  assert.ok(arNote.includes('وجه دائري'));

  const enNote = buildTryOnBookingNote({
    product: frame,
    color,
    faceShape: 'square',
    lang: 'en',
  });
  assert.ok(enNote.includes('Atlas Havana Tortoise'));
  assert.ok(enNote.includes('Square Face'));
});
