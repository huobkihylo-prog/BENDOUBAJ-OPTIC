import type { LocalizedText } from '../types/store';

export interface ClientReview {
  id: string;
  /** Nom réel du client sur Google Maps */
  author: string;
  /** Sous-titre optionnel (ex: Local Guide) */
  authorMeta?: LocalizedText;
  /** Note réelle sur 5 étoiles */
  rating: 5;
  /** Badge discret affiché sur la carte */
  sourceLabel: LocalizedText;
  /** Indique un avis composé uniquement d'une note 5 étoiles sans commentaire écrit */
  isRatingOnly?: boolean;
  /** Texte authentique de l'avis client (FR / AR / EN) */
  text: LocalizedText;
  /** Réponse discrète du propriétaire (optionnelle) */
  ownerReply?: string;
}

/**
 * ============================================================================
 * VRAIS AVIS GOOGLE MAPS 5★ — BENDOUBAJ OPTIC & OPTOMETRY (CHICHAOUA)
 * ============================================================================
 * 4 avis 100 % authentiques publiés sur la fiche Google Maps de la boutique.
 */
export const GOOGLE_REVIEWS: ClientReview[] = [
  {
    id: 'wafae-mouhsine',
    author: 'Wafae Mouhsine',
    rating: 5,
    sourceLabel: {
      fr: 'Avis Google',
      ar: 'تقييم جوجل',
      en: 'Google Review',
    },
    text: {
      fr: 'Une opticienne en or 💕 bcp de succès Inchaallah ...',
      ar: 'أخصائية بصريات من ذهب 💕 أتمنى لكِ الكثير من النجاح إن شاء الله...',
      en: 'A golden optician 💕 wishing you lots of success Inchaallah...',
    },
    ownerReply: 'Merci chère consœur',
  },
  {
    id: 'kamal-khalis',
    author: 'Kamal Khalis',
    rating: 5,
    sourceLabel: {
      fr: 'Avis Google',
      ar: 'تقييم جوجل',
      en: 'Google Review',
    },
    text: {
      fr: 'Une opticienne très compétente avec un excellent sens du service et un accueil agréable.',
      ar: 'أخصائية بصريات كفؤة جداً، تتميز بحس ممتاز في الخدمة واستقبال لطيف.',
      en: 'A very competent optician with an excellent sense of service and a pleasant welcome.',
    },
  },
  {
    id: 'suuh-eg',
    author: 'Suuh Eg',
    rating: 5,
    sourceLabel: {
      fr: 'Avis Google',
      ar: 'تقييم جوجل',
      en: 'Google Review',
    },
    text: {
      fr: 'La meilleure de toutes ❤️',
      ar: 'الأفضل على الإطلاق ❤️',
      en: 'The best of all ❤️',
    },
    ownerReply: 'Thank you for your feedback.',
  },
  {
    id: 'farid-samir',
    author: 'Farid Samir',
    authorMeta: {
      fr: 'Local Guide • 5/5',
      ar: 'مرشد محلي • 5/5',
      en: 'Local Guide • 5/5',
    },
    rating: 5,
    isRatingOnly: true,
    sourceLabel: {
      fr: 'Note Google 5★',
      ar: 'تقييم جوجل 5★',
      en: 'Google Rating 5★',
    },
    text: {
      fr: 'Note 5 étoiles publiée sur Google.',
      ar: 'تقييم 5 نجوم منشور على جوجل.',
      en: '5-star rating published on Google.',
    },
  },
];
