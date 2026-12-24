import type { ColorOption, FrameShape, Product } from '../types/store';
import type { FrameTransform } from './tryOnLogic';

interface FrameRenderOptions {
  product: Product;
  color: ColorOption;
  transform: FrameTransform;
  /** Optional Before/After split percentage [0..100]; frames render to the right of splitPercent */
  splitPercent?: number;
}

/**
 * Draws a left or right lens path centered in local frame coordinates where
 * the full frame spans [-100, +100] horizontally and [-38, +38] vertically.
 */
function traceLensShape(
  ctx: CanvasRenderingContext2D,
  shape: Exclude<FrameShape, 'none'>,
  side: 'left' | 'right'
): void {
  const dir = side === 'left' ? -1 : 1;
  const cx = dir * 48;

  ctx.beginPath();
  if (shape === 'round') {
    ctx.ellipse(cx, 2, 33, 30, 0, 0, Math.PI * 2);
    return;
  }

  if (shape === 'square') {
    const x = cx - 34;
    const y = -26;
    const w = 68;
    const h = 54;
    const rTop = 10;
    const rBot = 16;
    ctx.moveTo(x + rTop, y);
    ctx.lineTo(x + w - rTop, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rTop);
    ctx.lineTo(x + w, y + h - rBot);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rBot, y + h);
    ctx.lineTo(x + rBot, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rBot);
    ctx.lineTo(x, y + rTop);
    ctx.quadraticCurveTo(x, y, x + rTop, y);
    ctx.closePath();
    return;
  }

  if (shape === 'rectangular') {
    const x = cx - 36;
    const y = -21;
    const w = 72;
    const h = 44;
    const r = 10;
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    return;
  }

  if (shape === 'cat-eye') {
    // Swept outer browline lifted subtly toward the temple
    const innerX = dir * 14;
    const outerX = dir * 85;
    const midX = dir * 50;
    ctx.moveTo(innerX, -13);
    ctx.bezierCurveTo(dir * 32, -23, dir * 64, -27, outerX, -29);
    ctx.bezierCurveTo(dir * 86, -10, dir * 81, 21, midX, 27);
    ctx.bezierCurveTo(dir * 26, 29, dir * 13, 14, innerX, -13);
    ctx.closePath();
    return;
  }

  // aviator (teardrop silhouette dipping gently toward the outer cheek)
  const innerX = dir * 13;
  const outerX = dir * 84;
  ctx.moveTo(innerX, -18);
  ctx.bezierCurveTo(dir * 34, -24, dir * 68, -22, outerX, -16);
  ctx.bezierCurveTo(dir * 87, 8, dir * 77, 32, dir * 50, 33);
  ctx.bezierCurveTo(dir * 24, 33, dir * 11, 12, innerX, -18);
  ctx.closePath();
}

function buildFrameStrokeStyle(
  ctx: CanvasRenderingContext2D,
  color: ColorOption
): CanvasGradient {
  const grad = ctx.createLinearGradient(-95, -35, 95, 38);

  if (color.id === 'tortoise') {
    grad.addColorStop(0, '#3D200E');
    grad.addColorStop(0.22, '#7B461F');
    grad.addColorStop(0.45, '#C88946');
    grad.addColorStop(0.65, '#4A2611');
    grad.addColorStop(0.84, '#9B5B2A');
    grad.addColorStop(1, '#3A1D0D');
    return grad;
  }

  if (color.id === 'gold') {
    grad.addColorStop(0, '#9A7940');
    grad.addColorStop(0.3, '#E8D5A3');
    grad.addColorStop(0.55, '#B89452');
    grad.addColorStop(0.8, '#F1E2B8');
    grad.addColorStop(1, '#8E6D35');
    return grad;
  }

  if (color.id === 'rose') {
    grad.addColorStop(0, '#A86E6E');
    grad.addColorStop(0.35, '#EAC3BE');
    grad.addColorStop(0.6, '#C58A86');
    grad.addColorStop(0.85, '#F0D0CB');
    grad.addColorStop(1, '#9E6464');
    return grad;
  }

  if (color.id === 'crystal') {
    grad.addColorStop(0, 'rgba(225, 224, 218, 0.78)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.88)');
    grad.addColorStop(0.65, 'rgba(205, 206, 202, 0.74)');
    grad.addColorStop(1, 'rgba(248, 248, 245, 0.85)');
    return grad;
  }

  // Charcoal black, navy, turquoise — polished acetate sheen
  grad.addColorStop(0, color.hex);
  grad.addColorStop(0.35, color.id === 'black' ? '#2B3036' : color.hex);
  grad.addColorStop(0.55, color.hex);
  grad.addColorStop(0.8, color.secondaryHex ?? '#3A4047');
  grad.addColorStop(1, color.hex);
  return grad;
}

/**
 * Renders the customer portrait and composites realistic optical/sunglass frames
 * with soft facial contact shadows, specular lens reflections, nose pads, and temple accents.
 */
export function renderVirtualTryOnCanvas(
  canvas: HTMLCanvasElement,
  sourceImage: HTMLImageElement,
  options: FrameRenderOptions | null
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(sourceImage, 0, 0, width, height);

  if (!options) return;

  const { product, color, transform, splitPercent } = options;
  if (product.shape === 'none') return;

  const isSunglasses = product.category === 'sunglasses';
  const isWireMetal =
    product.shape === 'aviator' || color.id === 'gold' || color.id === 'rose';
  const isCrystal = color.id === 'crystal';
  const rimWidth = isWireMetal ? 3.4 : product.shape === 'cat-eye' ? 5.6 : 6.4;
  const scale = transform.frameWidth / 192;

  ctx.save();

  // Optional Before/After clip region (left = original portrait, right = virtual try-on)
  if (typeof splitPercent === 'number' && splitPercent > 0 && splitPercent < 100) {
    const clipX = (splitPercent / 100) * width;
    ctx.beginPath();
    ctx.rect(clipX, 0, width - clipX, height);
    ctx.clip();
  }

  ctx.translate(transform.centerX, transform.centerY);
  ctx.rotate(transform.angleRad);
  ctx.scale(scale, scale);

  const sides: Array<'left' | 'right'> = ['left', 'right'];

  // 1. Soft natural contact shadow cast by the frame onto cheeks & nose bridge
  ctx.save();
  ctx.translate(0, 4.5);
  ctx.filter = 'blur(3.2px)';
  ctx.strokeStyle = 'rgba(18, 16, 14, 0.24)';
  ctx.lineWidth = rimWidth + 1.2;
  for (const side of sides) {
    traceLensShape(ctx, product.shape, side);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-15, -6);
  ctx.quadraticCurveTo(0, -14, 15, -6);
  ctx.stroke();
  ctx.restore();

  // 2. Lens fills (polarized gradient sun tint OR subtle optical AR glass coating)
  for (const side of sides) {
    ctx.save();
    traceLensShape(ctx, product.shape, side);
    ctx.clip();

    if (isSunglasses) {
      const sunGrad = ctx.createLinearGradient(0, -32, 0, 34);
      if (color.id === 'tortoise' || color.id === 'gold') {
        sunGrad.addColorStop(0, 'rgba(34, 24, 14, 0.86)');
        sunGrad.addColorStop(0.55, 'rgba(54, 38, 22, 0.74)');
        sunGrad.addColorStop(1, 'rgba(72, 52, 32, 0.56)');
      } else {
        sunGrad.addColorStop(0, 'rgba(14, 18, 22, 0.88)');
        sunGrad.addColorStop(0.55, 'rgba(22, 27, 32, 0.76)');
        sunGrad.addColorStop(1, 'rgba(34, 42, 48, 0.58)');
      }
      ctx.fillStyle = sunGrad;
      ctx.fillRect(-100, -45, 200, 95);
    } else {
      // Crystal anti-reflective optical lens sheen (preserves customer's real eyes completely!)
      const arGrad = ctx.createLinearGradient(-40, -35, 40, 35);
      arGrad.addColorStop(0, 'rgba(232, 246, 244, 0.14)');
      arGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
      arGrad.addColorStop(1, 'rgba(15, 139, 128, 0.07)');
      ctx.fillStyle = arGrad;
      ctx.fillRect(-100, -45, 200, 95);
    }

    // Subtle diagonal glass specular reflection
    const cx = side === 'left' ? -48 : 48;
    const glare = ctx.createLinearGradient(cx - 26, -28, cx + 18, 24);
    glare.addColorStop(0, 'rgba(255, 255, 255, 0)');
    glare.addColorStop(0.42, isSunglasses ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.16)');
    glare.addColorStop(0.52, 'rgba(255, 255, 255, 0.03)');
    glare.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glare;
    ctx.beginPath();
    ctx.moveTo(cx - 32, -34);
    ctx.lineTo(cx - 6, -34);
    ctx.lineTo(cx - 28, 34);
    ctx.lineTo(cx - 46, 34);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 3. Subtle silicone nose pads (especially visible on wire/round/aviator frames)
  ctx.save();
  ctx.fillStyle = 'rgba(244, 240, 232, 0.65)';
  ctx.strokeStyle = 'rgba(160, 145, 120, 0.5)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(-11.5, -2, 2.3, 5.2, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(11.5, -2, 2.3, 5.2, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. Bridge (keyhole/single bridge + upper brow bar for aviator)
  const strokeGrad = buildFrameStrokeStyle(ctx, color);
  const metalAccent =
    color.id === 'tortoise' || color.id === 'black' || color.id === 'gold'
      ? '#D2B376'
      : color.id === 'rose'
        ? '#E3B6B0'
        : '#B7BDC2';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (product.shape === 'aviator') {
    // Signature double bridge
    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-22, -21);
    ctx.quadraticCurveTo(0, -24, 22, -21);
    ctx.stroke();

    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-15, -10);
    ctx.quadraticCurveTo(0, -16, 15, -10);
    ctx.stroke();
  } else {
    ctx.strokeStyle =
      product.id === 'opt-atlas-round' || product.id === 'sun-soleil-square'
        ? metalAccent
        : strokeGrad;
    ctx.lineWidth = isWireMetal ? 3.2 : 4.8;
    ctx.beginPath();
    ctx.moveTo(-16, -7);
    ctx.quadraticCurveTo(0, -15, 16, -7);
    ctx.stroke();
  }

  // 5. Outer temple end-pieces & subtle metallic hinge rivets
  const endY = product.shape === 'cat-eye' ? -24 : -13;
  ctx.strokeStyle = strokeGrad;
  ctx.lineWidth = isWireMetal ? 3.6 : 5.2;
  ctx.beginPath();
  ctx.moveTo(-82, endY);
  ctx.lineTo(-93, endY + 1);
  ctx.moveTo(82, endY);
  ctx.lineTo(93, endY + 1);
  ctx.stroke();

  // 6. Main sculpted lens rims
  for (const side of sides) {
    traceLensShape(ctx, product.shape, side);
    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = rimWidth;
    ctx.stroke();

    // Fine inner bevel highlight for photorealistic 3D depth (especially crystal & acetate)
    traceLensShape(ctx, product.shape, side);
    ctx.strokeStyle = isCrystal
      ? 'rgba(130, 140, 145, 0.35)'
      : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Subtle gold/metallic temple pins for luxury boutique finish
  ctx.fillStyle = metalAccent;
  ctx.beginPath();
  ctx.ellipse(-86.5, endY + 0.5, 2.2, 1.1, 0, 0, Math.PI * 2);
  ctx.ellipse(86.5, endY + 0.5, 2.2, 1.1, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}
