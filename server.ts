import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_LANGS = new Set(['fr', 'ar', 'en']);
const ALLOWED_CATEGORIES = new Set(['all', 'optical', 'sunglasses']);
const MAX_BASE64_LENGTH = 8_500_000;
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_FROM_NAME = 'Boutique BENDOUBAJ Optic';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

function isRateLimited(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  if (rateLimitStore.size > 2000) {
    for (const [k, v] of rateLimitStore.entries()) {
      if (v.resetAt <= now) rateLimitStore.delete(k);
    }
  }
  const existing = rateLimitStore.get(key);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  if (existing.count >= maxRequests) {
    return true;
  }
  existing.count += 1;
  return false;
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

function sanitizeSingleLine(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeMultiLine(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\r\n?/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function isValidPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  return /^(\+?\d{9,15})$/.test(cleaned);
}

interface WearableCatalogMeta {
  id: string;
  sku: string;
  category: 'optical' | 'sunglasses';
  gender: string;
  shape: 'round' | 'square' | 'rectangular' | 'cat-eye' | 'aviator';
  nameFr: string;
  nameEn: string;
  priceDh: number;
  colors: string[];
  notes: string;
}

const WEARABLE_CATALOG: WearableCatalogMeta[] = [
  {
    id: 'opt-atlas-round',
    sku: 'BO-OPT-01',
    category: 'optical',
    gender: 'unisex',
    shape: 'round',
    nameFr: 'Atlas Écaille Havane',
    nameEn: 'Atlas Havana Tortoise',
    priceDh: 450,
    colors: ['tortoise', 'gold', 'black'],
    notes: 'Warm tortoise round acetate & gold bridge; softens angular/square/heart faces.',
  },
  {
    id: 'opt-lumiere-rect',
    sku: 'BO-OPT-02',
    category: 'optical',
    gender: 'unisex',
    shape: 'rectangular',
    nameFr: 'Lumière Cristal',
    nameEn: 'Lumière Crystal',
    priceDh: 450,
    colors: ['crystal', 'gold', 'black'],
    notes: 'Minimalist translucent crystal rectangular acetate; elongates round faces, brightens all undertones.',
  },
  {
    id: 'opt-noor-cateye',
    sku: 'BO-OPT-03',
    category: 'optical',
    gender: 'women',
    shape: 'cat-eye',
    nameFr: 'Noor Papillon Doré',
    nameEn: 'Noor Rose-Gold Cat-Eye',
    priceDh: 590,
    colors: ['rose', 'tortoise', 'black'],
    notes: 'Refined rose-gold & tortoise cat-eye; lifts cheekbones on oval, round, and heart faces.',
  },
  {
    id: 'opt-chichaoua-square',
    sku: 'BO-OPT-04',
    category: 'optical',
    gender: 'men',
    shape: 'square',
    nameFr: 'Ennahda Architecte',
    nameEn: 'Ennahda Square',
    priceDh: 540,
    colors: ['black', 'navy', 'tortoise'],
    notes: 'Architectural high-density square acetate; adds crisp structure to round and oval faces.',
  },
  {
    id: 'opt-iris-aviator',
    sku: 'BO-OPT-05',
    category: 'optical',
    gender: 'unisex',
    shape: 'aviator',
    nameFr: 'Iris Titane Or',
    nameEn: 'Iris Gold Titanium',
    priceDh: 690,
    colors: ['gold', 'black', 'turquoise'],
    notes: 'Featherlight Japanese titanium aviator; balances heart, square, and oblong faces.',
  },
  {
    id: 'opt-mini-kids',
    sku: 'BO-OPT-06',
    category: 'optical',
    gender: 'kids',
    shape: 'round',
    nameFr: 'Mini Flex Enfant',
    nameEn: 'Mini Flex Kids',
    priceDh: 390,
    colors: ['turquoise', 'navy', 'rose'],
    notes: 'Shockproof TR90 kids round frame (ages 5-11). Only recommend if subject is clearly a child.',
  },
  {
    id: 'sun-soleil-square',
    sku: 'BO-SUN-01',
    category: 'sunglasses',
    gender: 'unisex',
    shape: 'square',
    nameFr: 'Sahara Noir & Champagne',
    nameEn: 'Sahara Noir & Champagne',
    priceDh: 690,
    colors: ['black', 'tortoise', 'gold'],
    notes: 'Polarized UV400 square sunglasses with champagne-gold bridge.',
  },
  {
    id: 'sun-marjana-cateye',
    sku: 'BO-SUN-02',
    category: 'sunglasses',
    gender: 'women',
    shape: 'cat-eye',
    nameFr: 'Marjana Solaire',
    nameEn: 'Marjana Sun Cat-Eye',
    priceDh: 640,
    colors: ['tortoise', 'black', 'rose'],
    notes: 'Sculpted women polarized cat-eye sunglasses.',
  },
  {
    id: 'sun-horizon-aviator',
    sku: 'BO-SUN-03',
    category: 'sunglasses',
    gender: 'men',
    shape: 'aviator',
    nameFr: 'Horizon Aviateur Polarisé',
    nameEn: 'Horizon Polarized Aviator',
    priceDh: 720,
    colors: ['gold', 'black'],
    notes: 'High-clarity polarized driving aviator sunglasses.',
  },
];

const STYLIST_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    faceDetected: {
      type: 'boolean',
      description: 'True if a clear human face is visible in the portrait, false otherwise.',
    },
    faceShape: {
      type: 'string',
      enum: ['oval', 'round', 'square', 'heart', 'oblong'],
      description: 'Detected face geometry.',
    },
    skinUndertone: {
      type: 'string',
      enum: ['warm', 'cool', 'neutral'],
      description: 'Detected skin undertone for flattering frame colorway pairing.',
    },
    stylistHeadline: {
      type: 'string',
      description: 'Short editorial visagist headline (max 9 words) in the requested language.',
    },
    stylistSummary: {
      type: 'string',
      description:
        'Warm, professional 2-sentence optical styling advice in the requested language referencing face geometry and frame balance. Never mention contact lenses.',
    },
    landmarks: {
      type: 'object',
      description:
        'Normalized [0..1] image coordinates where (0,0) is top-left and (1,1) is bottom-right. leftEye is the eye appearing on the viewer left side (smaller x), rightEye is the eye appearing on the viewer right side (larger x).',
      properties: {
        leftEyeX: { type: 'number' },
        leftEyeY: { type: 'number' },
        rightEyeX: { type: 'number' },
        rightEyeY: { type: 'number' },
        noseBridgeX: { type: 'number' },
        noseBridgeY: { type: 'number' },
        faceWidthRatio: {
          type: 'number',
          description: 'Estimated total width of face across the temples as a fraction [0.15..0.85] of image width.',
        },
      },
      required: [
        'leftEyeX',
        'leftEyeY',
        'rightEyeX',
        'rightEyeY',
        'noseBridgeX',
        'noseBridgeY',
        'faceWidthRatio',
      ],
    },
    recommendations: {
      type: 'array',
      description: 'Exactly 3 distinct recommended catalog frames ordered from best match #1 to #3.',
      items: {
        type: 'object',
        properties: {
          productId: { type: 'string' },
          colorId: { type: 'string' },
          reason: {
            type: 'string',
            description: 'Concise 1-sentence reason in the requested language why this frame & color flatter the portrait.',
          },
        },
        required: ['productId', 'colorId', 'reason'],
      },
    },
  },
  required: [
    'faceDetected',
    'faceShape',
    'skinUndertone',
    'stylistHeadline',
    'stylistSummary',
    'landmarks',
    'recommendations',
  ],
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
    next();
  });
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      stylistConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      formServiceConfigured: Boolean(process.env.WEB3FORMS_ACCESS_KEY?.trim()),
    });
  });

  app.post('/api/submit-form', async (req, res) => {
    try {
      const ip = getClientIp(req);
      if (isRateLimited(`form:${ip}`, 15, 10 * 60 * 1000)) {
        res.status(429).json({
          ok: false,
          error: 'Too many submissions. Please wait a few minutes or contact us on WhatsApp.',
        });
        return;
      }

      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;

      // Silent drop for spam honeypot hits
      if (body.botcheck === true) {
        res.json({ ok: true, message: 'Accepted' });
        return;
      }

      const formType = body.formType === 'order' || body.formType === 'appointment' ? body.formType : null;
      if (!formType) {
        res.status(400).json({ ok: false, error: 'Invalid form submission type.' });
        return;
      }

      const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
      if (!accessKey) {
        res.status(503).json({
          ok: false,
          error: 'Email notification service is not configured on the server.',
        });
        return;
      }

      const clientName = sanitizeSingleLine(body.Client, 80);
      const phone = sanitizeSingleLine(body.Telephone, 24);
      const subject = sanitizeSingleLine(body.subject, 160);
      const note = sanitizeSingleLine(body.Note_Client, 320) || 'Aucune';

      if (clientName.length < 2 || !isValidPhone(phone) || !subject) {
        res.status(400).json({ ok: false, error: 'Missing or invalid contact fields.' });
        return;
      }

      const forwardPayload: Record<string, string | boolean> = {
        access_key: accessKey,
        from_name: WEB3FORMS_FROM_NAME,
        subject,
        botcheck: false,
        Client: clientName,
        Telephone: phone,
        Note_Client: note,
      };

      if (formType === 'order') {
        const orderNum = sanitizeSingleLine(body.Numero_Commande, 32);
        const city = sanitizeSingleLine(body.Ville, 80);
        const address = sanitizeSingleLine(body.Adresse, 220);
        const paymentMode = sanitizeSingleLine(body.Mode_Paiement, 80);
        const itemsText = sanitizeMultiLine(body.Produits_Commandes, 3500);
        const totalText = sanitizeSingleLine(body.Total_A_Payer, 40);

        if (!orderNum || !itemsText || !totalText) {
          res.status(400).json({ ok: false, error: 'Incomplete order details.' });
          return;
        }

        forwardPayload.Numero_Commande = orderNum;
        forwardPayload.Ville = city || 'Chichaoua';
        forwardPayload.Adresse = address || 'Retrait en boutique';
        forwardPayload.Mode_Paiement = paymentMode || 'Paiement à la livraison';
        forwardPayload.Produits_Commandes = itemsText;
        forwardPayload.Total_A_Payer = totalText;
      } else {
        const bookingCode = sanitizeSingleLine(body.Numero_Rendez_Vous, 32);
        const motif = sanitizeSingleLine(body.Motif, 80);
        const dateIso = sanitizeSingleLine(body.Date, 20);
        const timeSlot = sanitizeSingleLine(body.Heure, 16);

        if (!bookingCode || !/^\d{4}-\d{2}-\d{2}$/.test(dateIso) || !/^\d{2}:\d{2}$/.test(timeSlot)) {
          res.status(400).json({ ok: false, error: 'Invalid appointment date or time.' });
          return;
        }

        forwardPayload.Numero_Rendez_Vous = bookingCode;
        forwardPayload.Motif = motif || 'Examen de la vue';
        forwardPayload.Date = dateIso;
        forwardPayload.Heure = timeSlot;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      try {
        const upstream = await fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(forwardPayload),
          signal: controller.signal,
        });

        let data: { success?: boolean; message?: string } | null = null;
        try {
          data = (await upstream.json()) as { success?: boolean; message?: string };
        } catch {
          data = null;
        }

        if (upstream.ok && data?.success === true) {
          res.json({ ok: true, message: 'Submitted' });
          return;
        }

        res.status(502).json({
          ok: false,
          error: 'Notification service rejected the request.',
        });
      } finally {
        clearTimeout(timeoutId);
      }
    } catch {
      res.status(500).json({
        ok: false,
        error: 'Unable to forward notification right now.',
      });
    }
  });

  app.post('/api/stylist-analyze', async (req, res) => {
    try {
      const ip = getClientIp(req);
      if (isRateLimited(`stylist:${ip}`, 20, 10 * 60 * 1000)) {
        res.status(429).json({
          errorCode: 'rate_limited',
          error: 'AI stylist is busy right now. Please wait a moment and try again.',
        });
        return;
      }

      const body = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        lang?: unknown;
        preferredCategory?: unknown;
      };

      const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
      const lang =
        typeof body.lang === 'string' && ALLOWED_LANGS.has(body.lang) ? body.lang : 'fr';
      const preferredCategory =
        typeof body.preferredCategory === 'string' && ALLOWED_CATEGORIES.has(body.preferredCategory)
          ? body.preferredCategory
          : 'all';

      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({
          errorCode: 'invalid_image',
          error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP portrait.',
        });
        return;
      }

      // Strip optional data URL prefix if client sent one
      const cleanBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
      if (
        !cleanBase64 ||
        cleanBase64.length > MAX_BASE64_LENGTH ||
        !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)
      ) {
        res.status(400).json({
          errorCode: 'invalid_image',
          error: 'Image payload is empty, invalid, or exceeds the 6 MB limit.',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          errorCode: 'missing_key',
          error: 'The AI stylist service is not configured yet. Please check Settings > Secrets.',
        });
        return;
      }

      const eligibleCatalog =
        preferredCategory === 'all'
          ? WEARABLE_CATALOG
          : WEARABLE_CATALOG.filter((item) => item.category === preferredCategory);

      const languageName =
        lang === 'ar' ? 'Arabic (Modern Standard Arabic, warm boutique tone)' : lang === 'en' ? 'English' : 'French';

      const catalogSummary = eligibleCatalog
        .map(
          (p) =>
            `- productId: "${p.id}" | category: ${p.category} | shape: ${p.shape} | gender: ${p.gender} | name: "${p.nameFr}" / "${p.nameEn}" | allowed colorIds: [${p.colors.join(', ')}] | notes: ${p.notes}`
        )
        .join('\n');

      const prompt = [
        `Analyze this customer portrait as a master optician & visagist at BENDOUBAJ OPTIC & OPTOMETRY (Chichaoua, Morocco).`,
        `1. Detect whether a clear human face is visible (faceDetected).`,
        `2. Measure the EXACT normalized coordinates (0.0 to 1.0) of the pupil centers and nasal bridge between the eyes:`,
        `   - leftEyeX, leftEyeY: center of the eye on the LEFT side of the image (smaller x).`,
        `   - rightEyeX, rightEyeY: center of the eye on the RIGHT side of the image (larger x).`,
        `   - noseBridgeX, noseBridgeY: center of the nasal bridge directly between both eyes.`,
        `   - faceWidthRatio: horizontal width of the face across the temples divided by total image width.`,
        `   Be very precise with eye coordinates so eyeglasses sit accurately over the pupils and nose bridge.`,
        `3. Determine faceShape (oval, round, square, heart, oblong) and skinUndertone (warm, cool, neutral).`,
        `4. Choose the BEST 3 distinct frames ONLY from the allowed catalog list below, using ONLY exact productId and allowed colorId values from each item:`,
        catalogSummary,
        `5. Write stylistHeadline, stylistSummary, and each recommendation's reason strictly in ${languageName}.`,
        `Important: NEVER mention contact lenses anywhere. Only recommend "opt-mini-kids" if the person in the portrait is clearly a young child.`,
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are an expert French-Moroccan optician and eyewear visagist at Bendoubaj Optic & Optometry. Return strictly valid JSON matching the requested schema. Be accurate with normalized eye coordinates and warm, concise, and boutique-grade in your styling recommendations.',
        input: [
          {
            type: 'image',
            mime_type: mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
            data: cleanBase64,
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STYLIST_RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          errorCode: 'upstream_error',
          error: 'The AI stylist returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ ok: true, analysis: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      const lower = message.toLowerCase();

      if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
        res.status(429).json({
          errorCode: 'rate_limited',
          error: 'AI stylist is busy right now. Please wait a moment and try again.',
        });
        return;
      }
      if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key')) {
        res.status(503).json({
          errorCode: 'api_key_invalid',
          error: 'Please check your Gemini API key in Settings > Secrets.',
        });
        return;
      }

      console.error('[stylist-analyze] Upstream analysis request failed');
      res.status(500).json({
        errorCode: 'upstream_error',
        error: 'Unable to analyze portrait right now. You can still try frames manually below.',
      });
    }
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0');
}

startServer().catch(() => {
  process.exit(1);
});
