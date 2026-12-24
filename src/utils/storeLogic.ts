import type {
  AppointmentConfirmation,
  AppointmentFormData,
  AppointmentReason,
  CartItem,
  CatalogFilters,
  CheckoutFormData,
  Language,
  LensChoice,
  LensOptionMeta,
  OrderConfirmation,
  PaymentMethod,
  PrescriptionLensType,
  Product,
} from '../types/store';

export const WHATSAPP_NUMBER_INTL = '212708034927';
export const STORE_PHONE_LOCAL = '0708034927';
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/1iL2hkqjuMTiMCqC7';
export const INSTAGRAM_URL = 'https://www.instagram.com/bendoubaj_optic/';
export const FACEBOOK_URL = 'https://web.facebook.com/bendoubaj.optic/?_rdc=1&_rdr#';

export const FREE_DELIVERY_THRESHOLD_DH = 500;
export const COD_DELIVERY_FEE_DH = 35;

export const NON_PRESCRIPTION_BLUE_LIGHT_PRICE_DH = 220;

export const INPUT_LIMITS = {
  fullName: 80,
  phone: 24,
  city: 60,
  address: 200,
  note: 300,
  searchQuery: 100,
  fileName: 120,
} as const;

export function sanitizeTextInput(raw: string, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizePhoneInput(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[^\d+\-().\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, INPUT_LIMITS.phone);
}

export function sanitizeFileName(raw: string): string {
  if (typeof raw !== 'string') return '';
  const base = raw.split(/[\\/]/).pop() ?? '';
  return base
    .replace(/[\u0000-\u001F\u007F<>:"|?*]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, INPUT_LIMITS.fileName);
}

export function isSafeAssetOrHttpUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const VALID_VISUAL_KINDS = new Set<string>([
  'photo',
  'svg-round',
  'svg-square',
  'svg-rectangular',
  'svg-cat-eye',
  'svg-aviator',
  'svg-lens',
  'svg-spray',
  'svg-case',
  'svg-cord',
]);

export function sanitizeStoredCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const validCategories = new Set(['optical', 'sunglasses', 'lenses', 'accessories']);
  const sanitized: CartItem[] = [];

  for (const entry of raw.slice(0, 30)) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    const cartItemId = sanitizeTextInput(String(item.cartItemId ?? ''), 180);
    const productId = sanitizeTextInput(String(item.productId ?? ''), 80);
    const category = String(item.category ?? '');
    const quantity = Number(item.quantity);
    const unitPriceDh = Number(item.unitPriceDh);
    const basePriceDh = Number(item.basePriceDh);
    const lensPriceDh = Number(item.lensPriceDh);

    if (
      !cartItemId ||
      !productId ||
      !validCategories.has(category) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20 ||
      !Number.isFinite(unitPriceDh) ||
      unitPriceDh < 0 ||
      unitPriceDh > 50_000 ||
      !Number.isFinite(basePriceDh) ||
      basePriceDh < 0 ||
      !Number.isFinite(lensPriceDh) ||
      lensPriceDh < 0
    ) {
      continue;
    }

    const nameObj = item.productName as Record<string, unknown> | undefined;
    const colorObj = item.selectedColor as Record<string, unknown> | undefined;
    const colorNameObj = colorObj?.name as Record<string, unknown> | undefined;
    if (!nameObj || !colorObj || !colorNameObj) continue;

    const imageUrl = isSafeAssetOrHttpUrl(item.imageUrl)
      ? String(item.imageUrl).trim()
      : undefined;

    sanitized.push({
      cartItemId,
      productId,
      productName: {
        fr: sanitizeTextInput(String(nameObj.fr ?? ''), 120),
        ar: sanitizeTextInput(String(nameObj.ar ?? ''), 120),
        en: sanitizeTextInput(String(nameObj.en ?? ''), 120),
      },
      category: category as CartItem['category'],
      selectedColor: {
        id: sanitizeTextInput(String(colorObj.id ?? ''), 40),
        hex: /^#[0-9A-Fa-f]{3,8}$/.test(String(colorObj.hex ?? ''))
          ? String(colorObj.hex)
          : '#14171A',
        name: {
          fr: sanitizeTextInput(String(colorNameObj.fr ?? ''), 60),
          ar: sanitizeTextInput(String(colorNameObj.ar ?? ''), 60),
          en: sanitizeTextInput(String(colorNameObj.en ?? ''), 60),
        },
      },
      unitPriceDh,
      basePriceDh,
      lensPriceDh,
      quantity,
      lensChoice:
        item.lensChoice === 'frame_only' ||
        item.lensChoice === 'non_prescription_blue' ||
        item.lensChoice === 'prescription'
          ? item.lensChoice
          : undefined,
      prescriptionLensType:
        item.prescriptionLensType === 'single_vision' ||
        item.prescriptionLensType === 'thinned' ||
        item.prescriptionLensType === 'photochromic' ||
        item.prescriptionLensType === 'prescription_sun' ||
        item.prescriptionLensType === 'progressive'
          ? item.prescriptionLensType
          : undefined,
      prescriptionFileName:
        typeof item.prescriptionFileName === 'string' && item.prescriptionFileName.trim()
          ? sanitizeFileName(item.prescriptionFileName)
          : undefined,
      wantsInStoreExam: Boolean(item.wantsInStoreExam),
      visualKind: VALID_VISUAL_KINDS.has(String(item.visualKind ?? ''))
        ? (item.visualKind as CartItem['visualKind'])
        : 'photo',
      imageUrl,
    });
  }

  return sanitized;
}

export const PRESCRIPTION_LENS_OPTIONS: LensOptionMeta[] = [
  {
    id: 'single_vision',
    priceDh: 350,
    label: {
      fr: 'Verres Unifocaux HD',
      ar: 'عدسات أحادية البؤرة HD',
      en: 'HD Single-Vision Lenses',
    },
    description: {
      fr: 'Correction vision de loin ou de près, traitement anti-reflets & anti-rayures inclus.',
      ar: 'تصحيح الرؤية البعيدة أو القريبة مع طبقة مضادة للانعكاس والخدوش.',
      en: 'Distance or reading correction with anti-reflective and scratch-resistant coating.',
    },
  },
  {
    id: 'thinned',
    priceDh: 590,
    label: {
      fr: 'Verres Amincis (Indice 1.67)',
      ar: 'عدسات رقيقة وخفيفة (1.67)',
      en: 'High-Index Thinned Lenses (1.67)',
    },
    description: {
      fr: 'Jusqu’à 35 % plus fins et légers, idéaux pour les corrections moyennes à fortes.',
      ar: 'أرق وأخف بنسبة تصل إلى 35%، مثالية للتصحيحات المتوسطة والقوية.',
      en: 'Up to 35% thinner and lighter, tailored for medium to strong prescriptions.',
    },
  },
  {
    id: 'photochromic',
    priceDh: 780,
    label: {
      fr: 'Verres Photochromiques (Transitions)',
      ar: 'عدسات متغيرة اللون تلقائياً',
      en: 'Photochromic Light-Adaptive Lenses',
    },
    description: {
      fr: 'Clairs à l’intérieur, teintés automatiquement au soleil avec filtre UV400.',
      ar: 'شفافة في الداخل وتتحول إلى شمسية تلقائياً في الخارج مع حماية UV400.',
      en: 'Clear indoors and darken seamlessly in sunlight with full UV400 protection.',
    },
  },
  {
    id: 'prescription_sun',
    priceDh: 620,
    label: {
      fr: 'Verres Solaires Correcteurs',
      ar: 'عدسات شمسية طبية',
      en: 'Prescription Sun Lenses',
    },
    description: {
      fr: 'Teinte solaire polarisée catégorie 3 avec votre correction optique sur-mesure.',
      ar: 'حماية شمسية مستقطبة من الفئة 3 مع تصحيحك الطبي بدقة.',
      en: 'Category 3 polarized sun tint tailored precisely to your prescription.',
    },
  },
  {
    id: 'progressive',
    priceDh: 1150,
    label: {
      fr: 'Verres Progressifs Sur-Mesure',
      ar: 'عدسات متدرجة مخصصة',
      en: 'Custom Progressive Lenses',
    },
    description: {
      fr: 'Vision nette de loin, intermédiaire et de près en une seule paire fluide.',
      ar: 'رؤية واضحة للبعيد والمتوسط والقريب في نظارة واحدة بكل راحة.',
      en: 'Seamless clarity across far, intermediate, and reading distances.',
    },
  },
];

export function getLensAddonPriceDh(
  lensChoice: LensChoice,
  prescriptionLensType?: PrescriptionLensType
): number {
  if (lensChoice === 'frame_only') return 0;
  if (lensChoice === 'non_prescription_blue') return NON_PRESCRIPTION_BLUE_LIGHT_PRICE_DH;
  const found = PRESCRIPTION_LENS_OPTIONS.find((opt) => opt.id === prescriptionLensType);
  return found ? found.priceDh : PRESCRIPTION_LENS_OPTIONS[0].priceDh;
}

export function calculateConfiguredUnitPrice(
  basePriceDh: number,
  lensChoice: LensChoice,
  prescriptionLensType?: PrescriptionLensType
): { basePriceDh: number; lensPriceDh: number; unitPriceDh: number } {
  const lensPriceDh = getLensAddonPriceDh(lensChoice, prescriptionLensType);
  return {
    basePriceDh,
    lensPriceDh,
    unitPriceDh: basePriceDh + lensPriceDh,
  };
}

export function calculateCartTotals(
  items: CartItem[],
  paymentMethod: PaymentMethod = 'cod'
): {
  itemCount: number;
  subtotalDh: number;
  deliveryFeeDh: number;
  totalDh: number;
  freeDeliveryRemainingDh: number;
} {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotalDh = items.reduce((acc, item) => acc + item.unitPriceDh * item.quantity, 0);

  if (itemCount === 0) {
    return {
      itemCount: 0,
      subtotalDh: 0,
      deliveryFeeDh: 0,
      totalDh: 0,
      freeDeliveryRemainingDh: FREE_DELIVERY_THRESHOLD_DH,
    };
  }

  const deliveryFeeDh =
    paymentMethod === 'store_pickup' || subtotalDh >= FREE_DELIVERY_THRESHOLD_DH
      ? 0
      : COD_DELIVERY_FEE_DH;

  const freeDeliveryRemainingDh = Math.max(0, FREE_DELIVERY_THRESHOLD_DH - subtotalDh);

  return {
    itemCount,
    subtotalDh,
    deliveryFeeDh,
    totalDh: subtotalDh + deliveryFeeDh,
    freeDeliveryRemainingDh,
  };
}

export function filterProducts(products: Product[], filters: CatalogFilters): Product[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }
    if (filters.gender !== 'all' && product.gender !== filters.gender) {
      return false;
    }
    if (filters.shape !== 'all' && product.shape !== filters.shape) {
      return false;
    }
    if (
      filters.colorId !== 'all' &&
      !product.colors.some((color) => color.id === filters.colorId)
    ) {
      return false;
    }
    if (product.priceDh > filters.maxPriceDh) {
      return false;
    }
    if (query.length > 0) {
      const searchable = [
        product.name.fr,
        product.name.ar,
        product.name.en,
        product.subtitle.fr,
        product.subtitle.ar,
        product.subtitle.en,
        product.description.fr,
        product.description.ar,
        product.description.en,
        product.sku,
        ...product.colors.flatMap((c) => [c.name.fr, c.name.ar, c.name.en]),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export interface DayAvailability {
  dateIso: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  isClosed: boolean;
  morningSlots: string[];
  afternoonSlots: string[];
  allSlots: string[];
}

const MORNING_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
];

const AFTERNOON_SLOTS = [
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
];

/**
 * Parses YYYY-MM-DD in local calendar terms without timezone shifting.
 */
export function parseLocalDateIso(dateIso: string): Date {
  const [yearStr, monthStr, dayStr] = dateIso.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function formatDateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Real opening hours for BENDOUBAJ OPTIC & OPTOMETRY (Chichaoua):
 * - Monday to Friday: 09:00-14:00 and 16:00-20:00
 * - Saturday: 09:00-14:00 only
 * - Sunday: Closed
 */
export function getAvailableSlotsForDate(dateIso: string): DayAvailability {
  const date = parseLocalDateIso(dateIso);
  const dayOfWeek = date.getDay();

  if (dayOfWeek === 0) {
    return {
      dateIso,
      dayOfWeek,
      isClosed: true,
      morningSlots: [],
      afternoonSlots: [],
      allSlots: [],
    };
  }

  if (dayOfWeek === 6) {
    return {
      dateIso,
      dayOfWeek,
      isClosed: false,
      morningSlots: [...MORNING_SLOTS],
      afternoonSlots: [],
      allSlots: [...MORNING_SLOTS],
    };
  }

  return {
    dateIso,
    dayOfWeek,
    isClosed: false,
    morningSlots: [...MORNING_SLOTS],
    afternoonSlots: [...AFTERNOON_SLOTS],
    allSlots: [...MORNING_SLOTS, ...AFTERNOON_SLOTS],
  };
}

export function getUpcomingDates(baseDate: Date, daysCount = 14): DayAvailability[] {
  const result: DayAvailability[] = [];
  for (let offset = 0; offset < daysCount; offset += 1) {
    const d = new Date(
      baseDate.getFullYear(),
      baseDate.getMonth(),
      baseDate.getDate() + offset,
      12,
      0,
      0,
      0
    );
    result.push(getAvailableSlotsForDate(formatDateToIso(d)));
  }
  return result;
}

export interface BoutiqueOpenStatus {
  isOpen: boolean;
  dayOfWeek: number;
  minutesSinceMidnight: number;
}

const WEEKDAY_TO_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/**
 * Pure schedule check for BENDOUBAJ OPTIC & OPTOMETRY (Chichaoua):
 * - Monday–Friday: 09:00–14:00 and 16:00–20:00
 * - Saturday: 09:00–14:00
 * - Sunday: Closed
 */
export function getBoutiqueOpenStatusFromParts(
  dayOfWeek: number,
  hours: number,
  minutes: number
): BoutiqueOpenStatus {
  const minutesSinceMidnight = hours * 60 + minutes;
  const inMorning = minutesSinceMidnight >= 9 * 60 && minutesSinceMidnight < 14 * 60;
  const inAfternoon = minutesSinceMidnight >= 16 * 60 && minutesSinceMidnight < 20 * 60;

  let isOpen = false;
  if (dayOfWeek >= 1 && dayOfWeek <= 5) {
    isOpen = inMorning || inAfternoon;
  } else if (dayOfWeek === 6) {
    isOpen = inMorning;
  }

  return { isOpen, dayOfWeek, minutesSinceMidnight };
}

export function isBoutiqueOpenNow(date: Date = new Date()): BoutiqueOpenStatus {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Casablanca',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);

    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? '';
    const hourVal = Number(parts.find((p) => p.type === 'hour')?.value ?? NaN);
    const minuteVal = Number(parts.find((p) => p.type === 'minute')?.value ?? NaN);

    if (
      weekdayStr in WEEKDAY_TO_INDEX &&
      Number.isFinite(hourVal) &&
      Number.isFinite(minuteVal)
    ) {
      return getBoutiqueOpenStatusFromParts(
        WEEKDAY_TO_INDEX[weekdayStr],
        hourVal % 24,
        minuteVal
      );
    }
  } catch {
    // Fallback to local wall clock if Intl timeZone is unavailable
  }

  return getBoutiqueOpenStatusFromParts(
    date.getDay(),
    date.getHours(),
    date.getMinutes()
  );
}

export function formatPriceDh(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'fr-MA', {
    maximumFractionDigits: 0,
  }).format(amount);
  return lang === 'ar' ? `${formatted} د.م.` : `${formatted} DH`;
}

export interface ValidationErrors {
  fullName?: string;
  phone?: string;
  city?: string;
  address?: string;
  dateIso?: string;
  timeSlot?: string;
}

export function isValidMoroccanOrIntlPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  return /^(\+?\d{9,15})$/.test(cleaned);
}

export function validateCheckoutForm(
  form: CheckoutFormData,
  lang: Language
): ValidationErrors {
  const errors: ValidationErrors = {};
  const cleanName = sanitizeTextInput(form.fullName, INPUT_LIMITS.fullName + 1);
  if (cleanName.length < 2 || form.fullName.trim().length > INPUT_LIMITS.fullName) {
    errors.fullName =
      lang === 'ar'
        ? 'يرجى إدخال الاسم الكامل بشكل صحيح'
        : lang === 'en'
          ? 'Please enter a valid full name'
          : 'Veuillez indiquer votre nom complet';
  }
  if (!isValidMoroccanOrIntlPhone(form.phone)) {
    errors.phone =
      lang === 'ar'
        ? 'يرجى إدخال رقم هاتف / واتساب صحيح'
        : lang === 'en'
          ? 'Please enter a valid phone / WhatsApp number'
          : 'Veuillez saisir un numéro de téléphone / WhatsApp valide';
  }
  if (form.paymentMethod === 'cod') {
    const cleanCity = sanitizeTextInput(form.city, INPUT_LIMITS.city + 1);
    if (cleanCity.length < 2 || form.city.trim().length > INPUT_LIMITS.city) {
      errors.city =
        lang === 'ar'
          ? 'يرجى إدخال المدينة'
          : lang === 'en'
            ? 'Please enter your city'
            : 'Veuillez indiquer votre ville';
    }
    const cleanAddress = sanitizeTextInput(form.address, INPUT_LIMITS.address + 1);
    if (cleanAddress.length < 5 || form.address.trim().length > INPUT_LIMITS.address) {
      errors.address =
        lang === 'ar'
          ? 'يرجى إدخال عنوان التوصيل الكامل'
          : lang === 'en'
            ? 'Please enter your full delivery address'
            : 'Veuillez indiquer votre adresse de livraison complète';
    }
  }
  return errors;
}

export function validateAppointmentForm(
  form: AppointmentFormData,
  lang: Language
): ValidationErrors {
  const errors: ValidationErrors = {};
  const dayAvailability = form.dateIso ? getAvailableSlotsForDate(form.dateIso) : null;

  if (!form.dateIso || !dayAvailability || dayAvailability.isClosed) {
    errors.dateIso =
      lang === 'ar'
        ? 'يرجى اختيار يوم مفتوح (الأحد مغلق)'
        : lang === 'en'
          ? 'Please choose an open day (Sunday is closed)'
          : 'Veuillez choisir une journée ouverte (le dimanche est fermé)';
  }
  if (!form.timeSlot || (dayAvailability && !dayAvailability.allSlots.includes(form.timeSlot))) {
    errors.timeSlot =
      lang === 'ar'
        ? 'يرجى اختيار موعد مناسب'
        : lang === 'en'
          ? 'Please select an available time slot'
          : 'Veuillez sélectionner un créneau horaire disponible';
  }
  const cleanName = sanitizeTextInput(form.fullName, INPUT_LIMITS.fullName + 1);
  if (cleanName.length < 2 || form.fullName.trim().length > INPUT_LIMITS.fullName) {
    errors.fullName =
      lang === 'ar'
        ? 'يرجى إدخال الاسم الكامل بشكل صحيح'
        : lang === 'en'
          ? 'Please enter a valid full name'
          : 'Veuillez saisir votre nom complet';
  }
  if (!isValidMoroccanOrIntlPhone(form.phone)) {
    errors.phone =
      lang === 'ar'
        ? 'يرجى إدخال رقم هاتف صحيح'
        : lang === 'en'
          ? 'Please enter a valid phone number'
          : 'Veuillez saisir un numéro de téléphone valide';
  }
  return errors;
}

export function generateReferenceCode(prefix: 'BO' | 'BND' | 'RDV', seed?: number): string {
  const year = new Date().getFullYear();
  const num =
    typeof seed === 'number'
      ? Math.abs(Math.floor(seed)) % 9000 + 1000
      : Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${num}`;
}

export function getLensSummaryLabel(item: CartItem, lang: Language): string {
  if (!item.lensChoice) return '';
  if (item.lensChoice === 'frame_only') {
    return lang === 'ar'
      ? 'الإطار فقط'
      : lang === 'en'
        ? 'Frame only'
        : 'Monture seule';
  }
  if (item.lensChoice === 'non_prescription_blue') {
    return lang === 'ar'
      ? 'بدون تصحيح — حماية من الضوء الأزرق'
      : lang === 'en'
        ? 'Non-prescription — Blue-light protection'
        : 'Sans correction — Anti-lumière bleue';
  }
  const opt = PRESCRIPTION_LENS_OPTIONS.find((o) => o.id === item.prescriptionLensType);
  const baseLabel = opt
    ? opt.label[lang]
    : lang === 'ar'
      ? 'عدسات طبية'
      : lang === 'en'
        ? 'Prescription lenses'
        : 'Verres correcteurs';

  if (item.wantsInStoreExam) {
    const suffix =
      lang === 'ar'
        ? ' (فحص النظر في المتجر مع زينب بندوباج)'
        : lang === 'en'
          ? ' (In-store eye exam with Zayneb Bendoubaj)'
          : ' (Examen de vue en boutique avec Zayneb Bendoubaj)';
    return `${baseLabel}${suffix}`;
  }
  if (item.prescriptionFileName) {
    const suffix =
      lang === 'ar'
        ? ` (وصفة طبية: ${item.prescriptionFileName})`
        : lang === 'en'
          ? ` (Prescription: ${item.prescriptionFileName})`
          : ` (Ordonnance : ${item.prescriptionFileName})`;
    return `${baseLabel}${suffix}`;
  }
  return baseLabel;
}

const REASON_LABELS: Record<AppointmentReason, Record<Language, string>> = {
  eye_exam: {
    fr: 'Examen de la vue / Optométrie',
    ar: 'فحص النظر / البصريات الطبية',
    en: 'Eye Exam / Optometry',
  },
  frame_styling: {
    fr: 'Conseil & essayage de montures',
    ar: 'استشارة وتجربة الإطارات',
    en: 'Frame Styling & Fitting',
  },
  free_adjustment: {
    fr: 'Réglage ou entretien gratuit',
    ar: 'تعديل أو صيانة مجانية',
    en: 'Complimentary Adjustment & Care',
  },
};

export function getAppointmentReasonLabel(reason: AppointmentReason, lang: Language): string {
  return REASON_LABELS[reason][lang];
}

export function buildOrderWhatsAppUrl(order: OrderConfirmation, lang: Language): string {
  const lines: string[] = [];
  const safeName = sanitizeTextInput(order.customer.fullName, INPUT_LIMITS.fullName);
  const safePhone = sanitizePhoneInput(order.customer.phone);
  const safeCity = sanitizeTextInput(order.customer.city, INPUT_LIMITS.city);
  const safeAddress = sanitizeTextInput(order.customer.address, INPUT_LIMITS.address);
  const safeNote = sanitizeTextInput(order.customer.note, INPUT_LIMITS.note);

  if (lang === 'ar') {
    lines.push(`السلام عليكم BENDOUBAJ OPTIC & OPTOMETRY 🌿`);
    lines.push(`تأكيد الطلب رقم: ${order.orderNumber}`);
    lines.push(`---`);
    order.items.forEach((item) => {
      const lensText = getLensSummaryLabel(item, 'ar');
      lines.push(
        `• ${item.productName.ar} (${item.selectedColor.name.ar}) × ${item.quantity} — ${item.unitPriceDh * item.quantity} د.م.${lensText ? ` | ${lensText}` : ''}`
      );
    });
    lines.push(`---`);
    lines.push(
      `طريقة الدفع: ${order.customer.paymentMethod === 'cod' ? 'الدفع عند الاستلام (Cash on Delivery)' : 'الاستلام والدفع في المتجر بشيشاوة'}`
    );
    lines.push(`المجموع النهائي: ${order.totalDh} د.م.`);
    lines.push(`الاسم: ${safeName}`);
    lines.push(`الهاتف: ${safePhone}`);
    if (order.customer.paymentMethod === 'cod') {
      lines.push(`المدينة: ${safeCity}`);
      lines.push(`العنوان: ${safeAddress}`);
    }
    if (safeNote) {
      lines.push(`ملاحظة: ${safeNote}`);
    }
  } else if (lang === 'en') {
    lines.push(`Hello BENDOUBAJ OPTIC & OPTOMETRY,`);
    lines.push(`Order confirmation: ${order.orderNumber}`);
    lines.push(`---`);
    order.items.forEach((item) => {
      const lensText = getLensSummaryLabel(item, 'en');
      lines.push(
        `• ${item.productName.en} (${item.selectedColor.name.en}) x${item.quantity} — ${item.unitPriceDh * item.quantity} DH${lensText ? ` | ${lensText}` : ''}`
      );
    });
    lines.push(`---`);
    lines.push(
      `Payment: ${order.customer.paymentMethod === 'cod' ? 'Cash on Delivery' : 'In-store pickup & payment (Chichaoua)'}`
    );
    lines.push(`Total: ${order.totalDh} DH`);
    lines.push(`Name: ${safeName}`);
    lines.push(`Phone: ${safePhone}`);
    if (order.customer.paymentMethod === 'cod') {
      lines.push(`City: ${safeCity}`);
      lines.push(`Address: ${safeAddress}`);
    }
    if (safeNote) {
      lines.push(`Note: ${safeNote}`);
    }
  } else {
    lines.push(`Bonjour BENDOUBAJ OPTIC & OPTOMETRY,`);
    lines.push(`Confirmation de commande : ${order.orderNumber}`);
    lines.push(`---`);
    order.items.forEach((item) => {
      const lensText = getLensSummaryLabel(item, 'fr');
      lines.push(
        `• ${item.productName.fr} (${item.selectedColor.name.fr}) × ${item.quantity} — ${item.unitPriceDh * item.quantity} DH${lensText ? ` | ${lensText}` : ''}`
      );
    });
    lines.push(`---`);
    lines.push(
      `Mode de paiement : ${order.customer.paymentMethod === 'cod' ? 'Paiement à la livraison (Cash on Delivery)' : 'Retrait et paiement en boutique à Chichaoua'}`
    );
    lines.push(`Total à régler : ${order.totalDh} DH`);
    lines.push(`Client : ${safeName}`);
    lines.push(`Téléphone : ${safePhone}`);
    if (order.customer.paymentMethod === 'cod') {
      lines.push(`Ville : ${safeCity}`);
      lines.push(`Adresse : ${safeAddress}`);
    }
    if (safeNote) {
      lines.push(`Note : ${safeNote}`);
    }
  }

  return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildAppointmentWhatsAppUrl(
  booking: AppointmentConfirmation,
  lang: Language
): string {
  const reasonLabel = getAppointmentReasonLabel(booking.reason, lang);
  const safeName = sanitizeTextInput(booking.fullName, INPUT_LIMITS.fullName);
  const safePhone = sanitizePhoneInput(booking.phone);
  const safeNotes = sanitizeTextInput(booking.notes, INPUT_LIMITS.note);
  const lines: string[] = [];

  if (lang === 'ar') {
    lines.push(`السلام عليكم زينب بندوباج (BENDOUBAJ OPTIC & OPTOMETRY)،`);
    lines.push(`أرغب في تأكيد موعدي (${booking.bookingCode}):`);
    lines.push(`• الخدمة: ${reasonLabel}`);
    lines.push(`• التاريخ: ${booking.dateIso}`);
    lines.push(`• الساعة: ${booking.timeSlot}`);
    lines.push(`• الاسم: ${safeName}`);
    lines.push(`• الهاتف: ${safePhone}`);
    if (safeNotes) lines.push(`• ملاحظة: ${safeNotes}`);
  } else if (lang === 'en') {
    lines.push(`Hello Zayneb Bendoubaj (BENDOUBAJ OPTIC & OPTOMETRY),`);
    lines.push(`I would like to confirm my appointment (${booking.bookingCode}):`);
    lines.push(`• Service: ${reasonLabel}`);
    lines.push(`• Date: ${booking.dateIso}`);
    lines.push(`• Time: ${booking.timeSlot}`);
    lines.push(`• Name: ${safeName}`);
    lines.push(`• Phone: ${safePhone}`);
    if (safeNotes) lines.push(`• Note: ${safeNotes}`);
  } else {
    lines.push(`Bonjour Zayneb Bendoubaj (BENDOUBAJ OPTIC & OPTOMETRY),`);
    lines.push(`Je souhaite confirmer mon rendez-vous (${booking.bookingCode}) :`);
    lines.push(`• Motif : ${reasonLabel}`);
    lines.push(`• Date : ${booking.dateIso}`);
    lines.push(`• Créneau : ${booking.timeSlot}`);
    lines.push(`• Nom : ${safeName}`);
    lines.push(`• Téléphone : ${safePhone}`);
    if (safeNotes) lines.push(`• Note : ${safeNotes}`);
  }

  return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(lines.join('\n'))}`;
}
