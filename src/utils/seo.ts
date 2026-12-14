import type { Language } from '../types/store';

export interface LocalizedSeoMeta {
  lang: Language;
  dir: 'ltr' | 'rtl';
  title: string;
  description: string;
  ogLocale: string;
}

const SEO_BY_LANGUAGE: Record<Language, LocalizedSeoMeta> = {
  fr: {
    lang: 'fr',
    dir: 'ltr',
    title:
      'BENDOUBAJ OPTIC & OPTOMETRY — Opticienne Optométriste à Chichaoua | Lunettes & Verres',
    description:
      'BENDOUBAJ OPTIC & OPTOMETRY à Chichaoua, Maroc : Zayneb Bendoubaj, opticienne optométriste. Montures optiques, solaires, lunettes enfants, verres correcteurs certifiés, examen de la vue et paiement à la livraison.',
    ogLocale: 'fr_MA',
  },
  ar: {
    lang: 'ar',
    dir: 'rtl',
    title:
      'BENDOUBAJ OPTIC & OPTOMETRY — أخصائية البصريات وقياس النظر بشيشاوة | نظارات وعدسات طبية',
    description:
      'متجر BENDOUBAJ OPTIC & OPTOMETRY بإشراف زينب بندوباج في شيشاوة، المغرب: نظارات طبية وشمسية، ركن الأطفال، عدسات مصححة معتمدة، فحص النظر والدفع عند الاستلام.',
    ogLocale: 'ar_MA',
  },
  en: {
    lang: 'en',
    dir: 'ltr',
    title:
      'BENDOUBAJ OPTIC & OPTOMETRY — Optician & Optometrist in Chichaoua | Eyewear & Lenses',
    description:
      'BENDOUBAJ OPTIC & OPTOMETRY in Chichaoua, Morocco led by Zayneb Bendoubaj. Curated optical frames, sunglasses, kids eyewear, certified prescription lenses, eye exams, and Cash on Delivery.',
    ogLocale: 'en_US',
  },
};

export function getLocalizedSeoMeta(lang: Language): LocalizedSeoMeta {
  return SEO_BY_LANGUAGE[lang] ?? SEO_BY_LANGUAGE.fr;
}

export function applyDocumentSeoMeta(lang: Language): void {
  if (typeof document === 'undefined') return;
  const meta = getLocalizedSeoMeta(lang);
  document.documentElement.lang = meta.lang;
  document.documentElement.dir = meta.dir;
  document.title = meta.title;

  const descriptionEl = document.querySelector('meta[name="description"]');
  if (descriptionEl) {
    descriptionEl.setAttribute('content', meta.description);
  }
  const ogTitleEl = document.querySelector('meta[property="og:title"]');
  if (ogTitleEl) {
    ogTitleEl.setAttribute('content', meta.title);
  }
  const ogDescEl = document.querySelector('meta[property="og:description"]');
  if (ogDescEl) {
    ogDescEl.setAttribute('content', meta.description);
  }
  const ogLocaleEl = document.querySelector('meta[property="og:locale"]');
  if (ogLocaleEl) {
    ogLocaleEl.setAttribute('content', meta.ogLocale);
  }
}
