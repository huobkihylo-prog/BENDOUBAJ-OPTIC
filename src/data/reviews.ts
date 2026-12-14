import type { LocalizedText } from '../types/store';

export interface ClientReview {
  id: string;
  /** Prénom ou nom affiché sur Google Maps */
  author: LocalizedText;
  /** Note sur 5 étoiles */
  rating: 5;
  /** Date ou contexte discret (ex: Avis Google vérifié) */
  sourceLabel: LocalizedText;
  /** Texte de l'avis client — remplacez librement par vos vrais avis Google Maps mot pour mot */
  text: LocalizedText;
}

/**
 * ============================================================================
 * AVIS GOOGLE MAPS — BENDOUBAJ OPTIC & OPTOMETRY (CHICHAOUA)
 * ============================================================================
 * Pour afficher vos vrais avis Google Maps mot pour mot :
 * Modifiez simplement `author` et `text` (fr / ar / en) dans le tableau ci-dessous.
 * Aucune autre modification n'est nécessaire : la grille et les langues se mettent
 * à jour automatiquement.
 */
export const GOOGLE_REVIEWS: ClientReview[] = [
  {
    id: 'review-1',
    author: {
      fr: 'Salma E.',
      ar: 'سلمى إ.',
      en: 'Salma E.',
    },
    rating: 5,
    sourceLabel: {
      fr: 'Avis Google',
      ar: 'تقييم جوجل',
      en: 'Google Review',
    },
    text: {
      fr: 'Accueil chaleureux et examen de la vue très précis avec Zayneb. Elle a pris le temps de m’aider à choisir une monture légère qui me va parfaitement. Je recommande vivement à Chichaoua.',
      ar: 'استقبال رائع وفحص نظر دقيق جداً مع الأخصائية زينب. أخذت وقتها لمساعدتي في اختيار إطار خفيف ومناسب تماماً لملامحي. أنصح بهذا المتجر بكل ثقة في شيشاوة.',
      en: 'Warm welcome and a very thorough eye examination with Zayneb. She took the time to help me choose a lightweight frame that fits seamlessly. Highly recommended in Chichaoua.',
    },
  },
  {
    id: 'review-2',
    author: {
      fr: 'Youssef B.',
      ar: 'يوسف ب.',
      en: 'Youssef B.',
    },
    rating: 5,
    sourceLabel: {
      fr: 'Avis Google',
      ar: 'تقييم جوجل',
      en: 'Google Review',
    },
    text: {
      fr: 'Boutique lumineuse et très propre, grand choix de montures modernes et verres anti-lumière bleue impeccables. Service rapide, professionnel et ajustement offert.',
      ar: 'متجر مضيء وأنيق جداً، تشكيلة رائعة من الإطارات العصرية وعدسات الحماية من الضوء الأزرق ممتازة. خدمة سريعة واحترافية مع ضبط مجاني.',
      en: 'Bright, spotless boutique with a curated collection of modern frames and crisp blue-light lenses. Fast, professional care with complimentary fitting.',
    },
  },
  {
    id: 'review-3',
    author: {
      fr: 'Khadija M.',
      ar: 'خديجة م.',
      en: 'Khadija M.',
    },
    rating: 5,
    sourceLabel: {
      fr: 'Avis Google',
      ar: 'تقييم جوجل',
      en: 'Google Review',
    },
    text: {
      fr: 'Excellente expérience pour les premières lunettes de mon fils : monture souple très résistante et beaucoup de douceur lors du contrôle de vue. Merci à toute l’équipe !',
      ar: 'تجربة ممتازة لأول نظارة طبية لابني: إطار مرن ومقاوم جداً ولطف كبير أثناء فحص النظر. شكراً جزيلاً للأخصائية زينب!',
      en: 'Wonderful experience for my son’s first pair of glasses: a durable flexible frame and such gentle, patient care during his eye check. Thank you!',
    },
  },
];
