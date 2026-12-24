import type { ColorOption, Language, Product } from '../types/store';
import { formatPriceDh, INPUT_LIMITS, sanitizeTextInput, WHATSAPP_NUMBER_INTL } from './storeLogic';

export type FaceShape = 'oval' | 'round' | 'square' | 'heart' | 'oblong';
export type SkinUndertone = 'warm' | 'cool' | 'neutral';

export interface FaceLandmarks {
  leftEyeX: number;
  leftEyeY: number;
  rightEyeX: number;
  rightEyeY: number;
  noseBridgeX: number;
  noseBridgeY: number;
  faceWidthRatio: number;
}

export interface StylistRecommendation {
  productId: string;
  colorId: string;
  reason: string;
}

export interface StylistAnalysisResult {
  faceDetected: boolean;
  faceShape: FaceShape;
  skinUndertone: SkinUndertone;
  stylistHeadline: string;
  stylistSummary: string;
  landmarks: FaceLandmarks;
  recommendations: StylistRecommendation[];
}

export interface TryOnAdjustments {
  /** Multiplier offset around 1.0 (e.g., 0.8 to 1.28) */
  scale: number;
  /** Vertical offset as a fraction of frame height (-0.35 to +0.35) */
  offsetY: number;
  /** Horizontal offset as a fraction of frame width (-0.25 to +0.25) */
  offsetX: number;
  /** Fine tilt adjustment in degrees (-12 to +12) */
  tiltDeg: number;
}

export const DEFAULT_TRY_ON_ADJUSTMENTS: TryOnAdjustments = {
  scale: 1,
  offsetY: 0,
  offsetX: 0,
  tiltDeg: 0,
};

export const DEFAULT_FACE_LANDMARKS: FaceLandmarks = {
  leftEyeX: 0.415,
  leftEyeY: 0.365,
  rightEyeX: 0.585,
  rightEyeY: 0.365,
  noseBridgeX: 0.5,
  noseBridgeY: 0.37,
  faceWidthRatio: 0.42,
};

export interface FrameTransform {
  centerX: number;
  centerY: number;
  frameWidth: number;
  angleRad: number;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function getWearableProducts(products: Product[]): Product[] {
  return products.filter(
    (p) => (p.category === 'optical' || p.category === 'sunglasses') && p.shape !== 'none'
  );
}

/**
 * Computes exact pixel placement (center, width, rotation) for an eyewear frame
 * on an image canvas given normalized eye landmarks and optional user fine-tuning.
 */
export function computeFrameTransform(
  landmarks: FaceLandmarks,
  imageWidth: number,
  imageHeight: number,
  adjustments: TryOnAdjustments = DEFAULT_TRY_ON_ADJUSTMENTS
): FrameTransform {
  const safeW = Math.max(1, imageWidth);
  const safeH = Math.max(1, imageHeight);

  // Ensure leftEye is strictly on the left side of rightEye
  const swapped = landmarks.leftEyeX > landmarks.rightEyeX;
  const lx = clamp(swapped ? landmarks.rightEyeX : landmarks.leftEyeX, 0.08, 0.92) * safeW;
  const ly = clamp(swapped ? landmarks.rightEyeY : landmarks.leftEyeY, 0.08, 0.92) * safeH;
  const rx = clamp(swapped ? landmarks.leftEyeX : landmarks.rightEyeX, 0.08, 0.92) * safeW;
  const ry = clamp(swapped ? landmarks.leftEyeY : landmarks.rightEyeY, 0.08, 0.92) * safeH;

  const dx = rx - lx;
  const dy = ry - ly;
  const interPupillaryPx = Math.hypot(dx, dy);

  // Optical anatomy: calibrate rendered temple-to-temple width tightly to inter-pupillary distance
  const ipdBasedWidth = interPupillaryPx * 1.88;
  const faceRatioWidth = clamp(landmarks.faceWidthRatio, 0.16, 0.82) * safeW * 0.94;
  const cappedFaceRatioWidth = Math.min(faceRatioWidth, ipdBasedWidth * 1.15);

  // Blend IPD measurement (primary, most accurate) with capped temple-width sanity bound
  const blendedBaseWidth =
    interPupillaryPx > safeW * 0.04
      ? ipdBasedWidth * 0.85 + cappedFaceRatioWidth * 0.15
      : faceRatioWidth;

  const safeScale = clamp(adjustments.scale, 0.7, 1.35);
  const frameWidth = clamp(blendedBaseWidth * safeScale, safeW * 0.16, safeW * 0.9);
  const frameHeightEstimate = frameWidth * 0.37;

  const midEyeX = (lx + rx) / 2;
  const midEyeY = (ly + ry) / 2;

  // Slightly anchor towards the eye midpoint (eyewear lenses center slightly below pupil midline)
  const bridgeX = clamp(landmarks.noseBridgeX, 0.08, 0.92) * safeW;
  const bridgeY = clamp(landmarks.noseBridgeY, 0.08, 0.92) * safeH;

  const baseCenterX =
    Math.abs(bridgeX - midEyeX) < frameWidth * 0.18
      ? midEyeX * 0.7 + bridgeX * 0.3
      : midEyeX;
  const baseCenterY =
    Math.abs(bridgeY - midEyeY) < frameHeightEstimate * 0.35
      ? midEyeY * 0.75 + bridgeY * 0.25 + frameHeightEstimate * 0.06
      : midEyeY + frameHeightEstimate * 0.06;

  const centerX = clamp(
    baseCenterX + clamp(adjustments.offsetX, -0.25, 0.25) * frameWidth,
    safeW * 0.1,
    safeW * 0.9
  );
  const centerY = clamp(
    baseCenterY + clamp(adjustments.offsetY, -0.4, 0.4) * frameHeightEstimate,
    safeH * 0.1,
    safeH * 0.9
  );

  const eyeAngleRad = interPupillaryPx > 4 ? Math.atan2(dy, dx) : 0;
  // Clamp natural head tilt to realistic portrait range +/- 25 deg before adding fine tilt
  const clampedEyeAngle = clamp(eyeAngleRad, -0.44, 0.44);
  const fineTiltRad = (clamp(adjustments.tiltDeg, -15, 15) * Math.PI) / 180;

  return {
    centerX,
    centerY,
    frameWidth,
    angleRad: clampedEyeAngle + fineTiltRad,
  };
}

const VALID_FACE_SHAPES: FaceShape[] = ['oval', 'round', 'square', 'heart', 'oblong'];
const VALID_UNDERTONES: SkinUndertone[] = ['warm', 'cool', 'neutral'];

/**
 * Validates and sanitizes raw AI JSON from /api/stylist-analyze against real catalog items.
 */
export function normalizeStylistAnalysis(
  raw: unknown,
  wearableProducts: Product[]
): StylistAnalysisResult {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const faceDetected = obj.faceDetected !== false;

  const faceShape: FaceShape = VALID_FACE_SHAPES.includes(obj.faceShape as FaceShape)
    ? (obj.faceShape as FaceShape)
    : 'oval';
  const skinUndertone: SkinUndertone = VALID_UNDERTONES.includes(
    obj.skinUndertone as SkinUndertone
  )
    ? (obj.skinUndertone as SkinUndertone)
    : 'neutral';

  const rawLandmarks = (
    obj.landmarks && typeof obj.landmarks === 'object' ? obj.landmarks : {}
  ) as Record<string, unknown>;

  let leftEyeX = clamp(
    typeof rawLandmarks.leftEyeX === 'number'
      ? rawLandmarks.leftEyeX
      : DEFAULT_FACE_LANDMARKS.leftEyeX,
    0.08,
    0.92
  );
  let leftEyeY = clamp(
    typeof rawLandmarks.leftEyeY === 'number'
      ? rawLandmarks.leftEyeY
      : DEFAULT_FACE_LANDMARKS.leftEyeY,
    0.08,
    0.92
  );
  let rightEyeX = clamp(
    typeof rawLandmarks.rightEyeX === 'number'
      ? rawLandmarks.rightEyeX
      : DEFAULT_FACE_LANDMARKS.rightEyeX,
    0.08,
    0.92
  );
  let rightEyeY = clamp(
    typeof rawLandmarks.rightEyeY === 'number'
      ? rawLandmarks.rightEyeY
      : DEFAULT_FACE_LANDMARKS.rightEyeY,
    0.08,
    0.92
  );

  if (leftEyeX > rightEyeX) {
    [leftEyeX, rightEyeX] = [rightEyeX, leftEyeX];
    [leftEyeY, rightEyeY] = [rightEyeY, leftEyeY];
  }

  // Guard against collapsed eye coordinates
  if (Math.abs(rightEyeX - leftEyeX) < 0.04) {
    leftEyeX = DEFAULT_FACE_LANDMARKS.leftEyeX;
    rightEyeX = DEFAULT_FACE_LANDMARKS.rightEyeX;
  }

  const noseBridgeX = clamp(
    typeof rawLandmarks.noseBridgeX === 'number'
      ? rawLandmarks.noseBridgeX
      : (leftEyeX + rightEyeX) / 2,
    0.08,
    0.92
  );
  const noseBridgeY = clamp(
    typeof rawLandmarks.noseBridgeY === 'number'
      ? rawLandmarks.noseBridgeY
      : (leftEyeY + rightEyeY) / 2,
    0.08,
    0.92
  );
  const faceWidthRatio = clamp(
    typeof rawLandmarks.faceWidthRatio === 'number'
      ? rawLandmarks.faceWidthRatio
      : Math.abs(rightEyeX - leftEyeX) * 2.25,
    0.18,
    0.82
  );

  const productMap = new Map(wearableProducts.map((p) => [p.id, p]));
  const rawRecs = Array.isArray(obj.recommendations) ? obj.recommendations : [];
  const seenIds = new Set<string>();
  const recommendations: StylistRecommendation[] = [];

  for (const item of rawRecs) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const pid = typeof rec.productId === 'string' ? rec.productId.trim() : '';
    const matchedProduct = productMap.get(pid);
    if (!matchedProduct || seenIds.has(matchedProduct.id)) continue;

    seenIds.add(matchedProduct.id);
    const requestedColor = typeof rec.colorId === 'string' ? rec.colorId.trim() : '';
    const validColor =
      matchedProduct.colors.find((c) => c.id === requestedColor)?.id ??
      matchedProduct.colors[0].id;
    const reason =
      typeof rec.reason === 'string' && rec.reason.trim().length > 0
        ? rec.reason.trim()
        : matchedProduct.subtitle.fr;

    recommendations.push({
      productId: matchedProduct.id,
      colorId: validColor,
      reason,
    });
    if (recommendations.length >= 3) break;
  }

  // Ensure at least up to 3 valid recommendations if AI omitted or hallucinated an ID
  if (recommendations.length < 3) {
    const adultFallbacks = wearableProducts.filter(
      (p) => p.gender !== 'kids' && !seenIds.has(p.id)
    );
    for (const fallback of adultFallbacks) {
      if (recommendations.length >= 3) break;
      seenIds.add(fallback.id);
      recommendations.push({
        productId: fallback.id,
        colorId: fallback.colors[0].id,
        reason: fallback.subtitle.fr,
      });
    }
  }

  return {
    faceDetected,
    faceShape,
    skinUndertone,
    stylistHeadline:
      typeof obj.stylistHeadline === 'string' && obj.stylistHeadline.trim().length > 0
        ? obj.stylistHeadline.trim()
        : '',
    stylistSummary:
      typeof obj.stylistSummary === 'string' && obj.stylistSummary.trim().length > 0
        ? obj.stylistSummary.trim()
        : '',
    landmarks: {
      leftEyeX,
      leftEyeY,
      rightEyeX,
      rightEyeY,
      noseBridgeX,
      noseBridgeY,
      faceWidthRatio,
    },
    recommendations,
  };
}

export const FACE_SHAPE_LABELS: Record<FaceShape, Record<Language, string>> = {
  oval: { fr: 'Visage Ovale', ar: 'وجه بيضاوي', en: 'Oval Face' },
  round: { fr: 'Visage Rond', ar: 'وجه دائري', en: 'Round Face' },
  square: { fr: 'Visage Carré', ar: 'وجه مربع', en: 'Square Face' },
  heart: { fr: 'Visage Cœur', ar: 'وجه على شكل قلب', en: 'Heart Face' },
  oblong: { fr: 'Visage Allongé', ar: 'وجه مستطيل', en: 'Oblong Face' },
};

export const UNDERTONE_LABELS: Record<SkinUndertone, Record<Language, string>> = {
  warm: { fr: 'Sous-ton Chaud', ar: 'درجة بشرة دافئة', en: 'Warm Undertone' },
  cool: { fr: 'Sous-ton Frais', ar: 'درجة بشرة باردة', en: 'Cool Undertone' },
  neutral: { fr: 'Sous-ton Neutre', ar: 'درجة بشرة متوازنة', en: 'Neutral Undertone' },
};

export function buildTryOnBookingNote(params: {
  product: Product;
  color: ColorOption;
  faceShape?: FaceShape | null;
  lang: Language;
}): string {
  const { product, color, faceShape, lang } = params;
  const shapeText = faceShape ? FACE_SHAPE_LABELS[faceShape][lang] : '';

  if (lang === 'ar') {
    return shapeText
      ? `تجربة في المتجر: ${product.name.ar} (${color.name.ar} · ${product.sku}) — تحليل الشكل: ${shapeText}`
      : `تجربة في المتجر: ${product.name.ar} (${color.name.ar} · ${product.sku})`;
  }
  if (lang === 'en') {
    return shapeText
      ? `In-store try-on request: ${product.name.en} (${color.name.en} · ${product.sku}) — Face profile: ${shapeText}`
      : `In-store try-on request: ${product.name.en} (${color.name.en} · ${product.sku})`;
  }
  return shapeText
    ? `Essayage en boutique souhaité : ${product.name.fr} (${color.name.fr} · ${product.sku}) — Profil : ${shapeText}`
    : `Essayage en boutique souhaité : ${product.name.fr} (${color.name.fr} · ${product.sku})`;
}

export function buildTryOnWhatsAppUrl(params: {
  product: Product;
  color: ColorOption;
  faceShape?: FaceShape | null;
  stylistNote?: string;
  lang: Language;
}): string {
  const { product, color, faceShape, stylistNote, lang } = params;
  const priceLabel = formatPriceDh(product.priceDh, lang);
  const shapeLabel = faceShape ? FACE_SHAPE_LABELS[faceShape][lang] : '';
  const cleanStylistNote = stylistNote ? sanitizeTextInput(stylistNote, INPUT_LIMITS.note) : '';
  const lines: string[] = [];

  if (lang === 'ar') {
    lines.push('السلام عليكم زينب بندوباج (BENDOUBAJ OPTIC & OPTOMETRY)،');
    lines.push('جرّبت هذا الإطار عبر التجربة الافتراضية على الموقع وأرغب في الاستفسار أو تجربته في المتجر:');
    lines.push(`• الإطار: ${product.name.ar} (${product.sku})`);
    lines.push(`• اللون المختار: ${color.name.ar}`);
    lines.push(`• السعر: ${priceLabel}`);
    if (shapeLabel) lines.push(`• شكل الوجه: ${shapeLabel}`);
    if (cleanStylistNote) lines.push(`• ملاحظة المستشار: ${cleanStylistNote}`);
  } else if (lang === 'en') {
    lines.push('Hello Zayneb Bendoubaj (BENDOUBAJ OPTIC & OPTOMETRY),');
    lines.push('I just tried on this frame with the Virtual Try-On studio and would love your advice or an in-store fitting:');
    lines.push(`• Frame: ${product.name.en} (${product.sku})`);
    lines.push(`• Colorway: ${color.name.en}`);
    lines.push(`• Price: ${priceLabel}`);
    if (shapeLabel) lines.push(`• Face Profile: ${shapeLabel}`);
    if (cleanStylistNote) lines.push(`• Stylist Note: ${cleanStylistNote}`);
  } else {
    lines.push('Bonjour Zayneb Bendoubaj (BENDOUBAJ OPTIC & OPTOMETRY),');
    lines.push("Je viens d'essayer cette monture via l'Essayage Virtuel sur votre site et je souhaite votre avis ou l'essayer en boutique :");
    lines.push(`• Monture : ${product.name.fr} (${product.sku})`);
    lines.push(`• Coloris : ${color.name.fr}`);
    lines.push(`• Tarif : ${priceLabel}`);
    if (shapeLabel) lines.push(`• Morphologie : ${shapeLabel}`);
    if (cleanStylistNote) lines.push(`• Conseil visagiste : ${cleanStylistNote}`);
  }

  return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(lines.join('\n'))}`;
}
