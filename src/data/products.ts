import type { ColorOption, Product } from '../types/store';

/**
 * Full-screen FHD/4K editorial background photograph for the Welcome language screen.
 * Replace this path/URL at any time with your own boutique photograph.
 */
export const WELCOME_BG_IMAGE =
  '/src/assets/images/welcome_optical_backdrop_1797257257027.jpg';

/**
 * Full-screen FHD/4K editorial background photograph for the Hero section.
 * Replace this path/URL at any time with your own 4K boutique photograph.
 */
export const HERO_BG_IMAGE = '/src/assets/images/hero_optical_luxury_1797249642287.jpg';

/**
 * Full-screen editorial parallax banner photograph ("See the Beauty in All Things").
 */
export const EDITORIAL_BANNER_BG_IMAGE =
  '/src/assets/images/editorial_vision_banner_1797249641869.jpg';

/**
 * Warm editorial portrait for the Kids' Vision Corner section.
 */
export const KIDS_CORNER_IMAGE =
  '/src/assets/images/kids_vision_smiling_1797257259217.jpg';

export const BOUTIQUE_IMAGES = {
  // Real attached boutique assets
  logo: '/assets/aistudio/images_08c5905b.jpg',
  interior: '/assets/aistudio/AF1QipPBH_H-tgQvwk2rB0yvT4y1IecdfhN3wiRiI7hhw408-h544-k-no_93b2b080.jpeg',
  facade: '/assets/aistudio/OIP_0de426a8.webp',
  examRoom: '/assets/aistudio/AF1QipM7NJtpEg8fiy69mFhK9diPgiBgU7RUj-SOcrTQw1920-h1080-k-no_97438999.jpeg',
  // Full-screen campaign photography
  welcomeBg: WELCOME_BG_IMAGE,
  heroBg: HERO_BG_IMAGE,
  editorialBanner: EDITORIAL_BANNER_BG_IMAGE,
  kidsCorner: KIDS_CORNER_IMAGE,
  // Cohesive travertine studio photography matching Maquettes 2 & 3
  travertineTortoise: '/src/assets/images/travertine_tortoise_optical_1797184239817.jpg',
  travertineCrystal: '/src/assets/images/travertine_crystal_optical_1797184241232.jpg',
  travertineLenses: '/src/assets/images/travertine_optical_lenses_1797184242001.jpg',
  travertineSunglasses: '/src/assets/images/travertine_sunglasses_editorial_1797184242797.jpg',
  travertineCatEye: '/src/assets/images/travertine_cateye_optical_1797184241947.jpg',
  travertineContacts: '/src/assets/images/travertine_contact_lenses_1797184245832.jpg',
  // Secondary studio shots
  opticalRoundAlt: '/src/assets/images/product_optical_frames_1797180944545.jpg',
  sunglassesAlt: '/src/assets/images/product_sunglasses_editorial_1797180944791.jpg',
  acetateAlt: '/src/assets/images/product_acetate_frames_1797180947496.jpg',
} as const;

export const COLOR_PALETTE: Record<string, ColorOption> = {
  tortoise: {
    id: 'tortoise',
    hex: '#6D3F1E',
    secondaryHex: '#C5A56A',
    name: { fr: 'Écaille Havane', ar: 'صدفي هافانا', en: 'Havana Tortoise' },
  },
  gold: {
    id: 'gold',
    hex: '#C5A56A',
    secondaryHex: '#E5D3A8',
    name: { fr: 'Or Champagne', ar: 'ذهبي شامبانيا', en: 'Champagne Gold' },
  },
  black: {
    id: 'black',
    hex: '#14171A',
    secondaryHex: '#5A626A',
    name: { fr: 'Noir Charbon', ar: 'أسود فحمي', en: 'Charcoal Black' },
  },
  crystal: {
    id: 'crystal',
    hex: '#E6E2DA',
    secondaryHex: '#0F8B80',
    name: { fr: 'Cristal Clair', ar: 'كريستال شفاف', en: 'Clear Crystal' },
  },
  turquoise: {
    id: 'turquoise',
    hex: '#0F8B80',
    secondaryHex: '#E8F6F4',
    name: { fr: 'Turquoise', ar: 'تركواز', en: 'Turquoise' },
  },
  rose: {
    id: 'rose',
    hex: '#D49A9A',
    secondaryHex: '#C5A56A',
    name: { fr: 'Rose Doré', ar: 'ذهبي وردي', en: 'Rose Gold' },
  },
  navy: {
    id: 'navy',
    hex: '#1E3A5F',
    secondaryHex: '#E8F6F4',
    name: { fr: 'Bleu Nuit', ar: 'أزرق ليلي', en: 'Midnight Navy' },
  },
};

export const PRODUCTS: Product[] = [
  // 1. MONTURES OPTIQUES
  {
    id: 'opt-atlas-round',
    sku: 'BO-OPT-01',
    category: 'optical',
    gender: 'unisex',
    shape: 'round',
    name: {
      fr: 'Atlas Écaille Havane',
      ar: 'أطلس — صدفي هافانا',
      en: 'Atlas Havana Tortoise',
    },
    subtitle: {
      fr: 'Acétate écaille poli main & pont doré',
      ar: 'أسيتات صدفي مصقول يدوياً وجسر ذهبي',
      en: 'Hand-polished tortoise acetate & gold bridge',
    },
    description: {
      fr: 'Silhouette ronde intemporelle ultra-légère avec plaquettes ergonomiques réglables, adaptée aux verres unifocaux et progressifs.',
      ar: 'إطار دائري أنيق وخفيف للغاية بوسادات أنف مريحة وقابلة للتعديل، مناسب للعدسات الأحادية والمتدرجة.',
      en: 'Timeless featherweight round silhouette with adjustable ergonomic nose pads, ideal for single-vision and progressive lenses.',
    },
    priceDh: 450,
    colors: [COLOR_PALETTE.tortoise, COLOR_PALETTE.gold, COLOR_PALETTE.black],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.travertineTortoise,
    isFeatured: true,
    material: { fr: 'Acétate & Titane', ar: 'أسيتات وتيتانيوم', en: 'Acetate & Titanium' },
    dimensions: '48-20-145',
  },
  {
    id: 'opt-lumiere-rect',
    sku: 'BO-OPT-02',
    category: 'optical',
    gender: 'unisex',
    shape: 'rectangular',
    name: {
      fr: 'Lumière Cristal',
      ar: 'لوميير — كريستال شفاف',
      en: 'Lumière Crystal',
    },
    subtitle: {
      fr: 'Acétate translucide haute clarté',
      ar: 'أسيتات شفاف فائق النقاء',
      en: 'High-clarity translucent acetate',
    },
    description: {
      fr: 'Monture minimaliste taillée dans un acétate cristal poli main, légère au porter et lumineuse sur tous les visages.',
      ar: 'إطار عصري مصقول يدوياً من الأسيتات الشفاف بخفة مثالية تناسب مختلف ملامح الوجه.',
      en: 'Minimalist frame carved from hand-polished clear crystal acetate for weightless everyday comfort.',
    },
    priceDh: 450,
    colors: [COLOR_PALETTE.crystal, COLOR_PALETTE.gold, COLOR_PALETTE.black],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.travertineCrystal,
    isFeatured: true,
    material: { fr: 'Acétate Mazzucchelli', ar: 'أسيتات إيطالي فاخر', en: 'Mazzucchelli Acetate' },
    dimensions: '51-18-145',
  },
  {
    id: 'opt-noor-cateye',
    sku: 'BO-OPT-03',
    category: 'optical',
    gender: 'women',
    shape: 'cat-eye',
    name: {
      fr: 'Noor Papillon Doré',
      ar: 'نور — عيون القطة الذهبية',
      en: 'Noor Rose-Gold Cat-Eye',
    },
    subtitle: {
      fr: 'Courbes félines fines & arc écaille',
      ar: 'انحناءات أنثوية ناعمة بلمسة ذهبية',
      en: 'Refined cat-eye lines with rose-gold rim',
    },
    description: {
      fr: 'Ligne papillon subtile en métal rose doré et arcade écaille qui illumine le regard avec douceur.',
      ar: 'تصميم عيون القطة الناعم من المعدن الوردي الذهبي الذي يبرز إشراقة النظرة بثبات مريح.',
      en: 'Subtle uplifted cat-eye geometry in brushed rose gold and tortoise browline for all-day balanced comfort.',
    },
    priceDh: 590,
    colors: [COLOR_PALETTE.rose, COLOR_PALETTE.tortoise, COLOR_PALETTE.black],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.travertineCatEye,
    isFeatured: true,
    material: { fr: 'Acétate & Acier Doré', ar: 'أسيتات وفولاذ ذهبي', en: 'Acetate & Gold Steel' },
    dimensions: '51-17-140',
  },
  {
    id: 'opt-chichaoua-square',
    sku: 'BO-OPT-04',
    category: 'optical',
    gender: 'men',
    shape: 'square',
    name: {
      fr: 'Ennahda Architecte',
      ar: 'النهضة — مربع كلاسيكي',
      en: 'Ennahda Square',
    },
    subtitle: {
      fr: 'Forme structurée en acétate haute densité',
      ar: 'تصميم مربع متقن من الأسيتات',
      en: 'Architectural structured square frame',
    },
    description: {
      fr: 'Monture structurée aux arêtes nettes conçue pour les visages ronds ou ovales, compatible avec tous les verres amincis.',
      ar: 'إطار متوازن الخطوط الهندسية يناسب الوجوه الدائرية والبيضاوية ويدعم جميع أنواع العدسات الطبية.',
      en: 'Crisp structured square frame suited for round and oval faces, engineered for single-vision and progressive lenses.',
    },
    priceDh: 540,
    colors: [COLOR_PALETTE.black, COLOR_PALETTE.navy, COLOR_PALETTE.tortoise],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.acetateAlt,
    material: { fr: 'Acétate Haute Densité', ar: 'أسيتات عالي الكثافة', en: 'High-Density Acetate' },
    dimensions: '53-19-145',
  },
  {
    id: 'opt-iris-aviator',
    sku: 'BO-OPT-05',
    category: 'optical',
    gender: 'unisex',
    shape: 'aviator',
    name: {
      fr: 'Iris Titane Or',
      ar: 'إيريس — تيتانيوم ذهبي',
      en: 'Iris Gold Titanium',
    },
    subtitle: {
      fr: 'Silhouette fine en titane léger',
      ar: 'تصميم خفيف من التيتانيوم الذهبي',
      en: 'Minimalist featherlight titanium',
    },
    description: {
      fr: 'Monture aérienne d’une finesse remarquable pour un maintien équilibré sans pression tout au long de la journée.',
      ar: 'إطار خفيف للغاية لراحة مثالية دون ضغط على الأنف طوال اليوم.',
      en: 'Airy optical silhouette with featherlight titanium balance for effortless daily wear.',
    },
    priceDh: 690,
    colors: [COLOR_PALETTE.gold, COLOR_PALETTE.black, COLOR_PALETTE.turquoise],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.opticalRoundAlt,
    material: { fr: 'Titane Japonais', ar: 'تيتانيوم ياباني', en: 'Japanese Titanium' },
    dimensions: '54-16-145',
  },
  {
    id: 'opt-mini-kids',
    sku: 'BO-OPT-06',
    category: 'optical',
    gender: 'kids',
    shape: 'round',
    name: {
      fr: 'Mini Flex Enfant',
      ar: 'ميني — إطار أطفال مرن',
      en: 'Mini Flex Kids',
    },
    subtitle: {
      fr: 'TR90 ultra-souple & anti-chocs (5–11 ans)',
      ar: 'مرن ومقاوم للصدمات للأطفال (5–11 سنة)',
      en: 'Ultra-flexible shockproof TR90 (ages 5–11)',
    },
    description: {
      fr: 'Spécialement pensée pour les enfants : branches flexibles à 180°, matière hypoallergénique et ajustement offert en boutique.',
      ar: 'مصمم خصيصاً للأطفال بأذرع مرنة ومادة خفيفة لا تسبب الحساسية مع ضبط مجاني في المتجر.',
      en: 'Crafted for active children with flexible hinges, hypoallergenic TR90, and complimentary in-store fitting.',
    },
    priceDh: 390,
    colors: [COLOR_PALETTE.turquoise, COLOR_PALETTE.navy, COLOR_PALETTE.rose],
    visualKind: 'svg-round',
    material: { fr: 'TR90 Souple', ar: 'مادة TR90 المرنة', en: 'Flexible TR90' },
    dimensions: '44-16-130',
  },

  // 2. LUNETTES DE SOLEIL
  {
    id: 'sun-soleil-square',
    sku: 'BO-SUN-01',
    category: 'sunglasses',
    gender: 'unisex',
    shape: 'square',
    name: {
      fr: 'Sahara Noir & Champagne',
      ar: 'صحارى — أسود وشامبانيا',
      en: 'Sahara Noir & Champagne',
    },
    subtitle: {
      fr: 'Solaires polarisées UV400 à branches dorées',
      ar: 'شمسية مستقطبة UV400 بأذرع ذهبية',
      en: 'Polarized UV400 sun with champagne temples',
    },
    description: {
      fr: 'Verres solaires catégorie 3 polarisés, monture noir mat soulignée d’un pont doré champagne. Adaptable à votre vue.',
      ar: 'عدسات شمسية مستقطبة من الفئة 3 مع إطار أسود مطفي وجسر ذهبي أنيق، قابلة للتركيب الطبي.',
      en: 'Category 3 polarized lenses housed in matte black with champagne-gold trim. Prescription-ready.',
    },
    priceDh: 690,
    colors: [COLOR_PALETTE.black, COLOR_PALETTE.tortoise, COLOR_PALETTE.gold],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.travertineSunglasses,
    isFeatured: true,
    material: { fr: 'Acétate & Métal Doré', ar: 'أسيتات ومعدن ذهبي', en: 'Acetate & Gold Metal' },
    dimensions: '55-18-145',
  },
  {
    id: 'sun-marjana-cateye',
    sku: 'BO-SUN-02',
    category: 'sunglasses',
    gender: 'women',
    shape: 'cat-eye',
    name: {
      fr: 'Marjana Solaire',
      ar: 'مرجانة — شمسية عيون القطة',
      en: 'Marjana Sun Cat-Eye',
    },
    subtitle: {
      fr: 'Protection UV400 polarisée élégante',
      ar: 'حماية شمسية مستقطبة UV400',
      en: 'Elegant polarized UV400 protection',
    },
    description: {
      fr: 'Solaire féminine sculptée pour filtrer l’éblouissement intense tout en préservant des couleurs naturelles.',
      ar: 'نظارة شمسية نسائية تقلل الوهج الشمسي القوي وتحافظ على نقاء الألوان وراحة العين.',
      en: 'Sculpted women’s sunglasses engineered to eliminate harsh glare while maintaining natural color clarity.',
    },
    priceDh: 640,
    colors: [COLOR_PALETTE.tortoise, COLOR_PALETTE.black, COLOR_PALETTE.rose],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.sunglassesAlt,
    material: { fr: 'Acétate Poli Main', ar: 'أسيتات مصقول يدوياً', en: 'Hand-Polished Acetate' },
    dimensions: '53-18-142',
  },
  {
    id: 'sun-horizon-aviator',
    sku: 'BO-SUN-03',
    category: 'sunglasses',
    gender: 'men',
    shape: 'aviator',
    name: {
      fr: 'Horizon Aviateur Polarisé',
      ar: 'أفق — أفياتور مستقطب',
      en: 'Horizon Polarized Aviator',
    },
    subtitle: {
      fr: 'Conduite haute clarté & filtre UV400',
      ar: 'وضوح عالي للقيادة وحماية UV400',
      en: 'High-clarity driving & UV400 shield',
    },
    description: {
      fr: 'Idéale pour la conduite en plein soleil : verres polarisés haute définition montés sur une structure métal ultra-légère.',
      ar: 'مثالية للقيادة تحت أشعة الشمس القوية بفضل العدسات المستقطبة والهيكل المعدني الخفيف.',
      en: 'Built for bright-sun driving with high-definition polarized lenses on a sleek metal chassis.',
    },
    priceDh: 720,
    colors: [COLOR_PALETTE.gold, COLOR_PALETTE.black],
    visualKind: 'svg-aviator',
    material: { fr: 'Alliage Titane', ar: 'سبيكة تيتانيوم', en: 'Titanium Alloy' },
    dimensions: '58-15-145',
  },

  // 3. VERRES CORRECTEURS
  {
    id: 'lens-blue-shield',
    sku: 'BO-VER-01',
    category: 'lenses',
    gender: 'unisex',
    shape: 'none',
    name: {
      fr: 'Verres Optiques Anti-Lumière Bleue',
      ar: 'عدسات طبية مضادة للضوء الأزرق',
      en: 'Blue-Light Shield Optical Lenses',
    },
    subtitle: {
      fr: 'Paire de verres certifiés — Écrans & Bureau',
      ar: 'زوج عدسات معتمدة للشاشات والعمل',
      en: 'Certified lens pair — Screens & Office',
    },
    description: {
      fr: 'Filtre sélectif contre la lumière bleue des écrans, traitement oléophobe et anti-reflets cristallin. Montage inclus.',
      ar: 'ترشيح دقيق للضوء الأزرق الصادر عن الشاشات مع مقاومة للانعكاس، يشمل التركيب على إطارك.',
      en: 'Selective blue-violet screen filtration with smudge-resistant crystal anti-reflective coating. Mounting included.',
    },
    priceDh: 450,
    colors: [COLOR_PALETTE.crystal, COLOR_PALETTE.turquoise],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.travertineLenses,
    isFeatured: true,
    material: { fr: 'Organique CR-39 HD', ar: 'عدسة عضوية عالية النقاء', en: 'CR-39 HD Organic' },
  },
  {
    id: 'lens-transitions-photo',
    sku: 'BO-VER-02',
    category: 'lenses',
    gender: 'unisex',
    shape: 'none',
    name: {
      fr: 'Verres Photochromiques Sur-Mesure',
      ar: 'عدسات متغيرة اللون طبية',
      en: 'Custom Photochromic Lenses',
    },
    subtitle: {
      fr: 'Adaptation instantanée intérieur / soleil',
      ar: 'تكيف فوري بين الإضاءة الداخلية والشمس',
      en: 'Instant indoor-to-sunlight adaptation',
    },
    description: {
      fr: 'Verres correcteurs intelligents qui s’éclaircissent en intérieur et foncent automatiquement face aux rayons UV.',
      ar: 'عدسات طبية ذكية تبقى شفافة في الداخل وتتحول إلى شمسية تلقائياً عند التعرض لأشعة الشمس.',
      en: 'Intelligent prescription lenses that remain clear indoors and tint rapidly in bright sunlight.',
    },
    priceDh: 780,
    colors: [COLOR_PALETTE.black, COLOR_PALETTE.tortoise],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.travertineLenses,
    material: { fr: 'Indice 1.6 Photochromique', ar: 'مؤشر 1.6 فوتوكروميك', en: '1.6 Index Photochromic' },
  },

  // 4. LENTILLES DE CONTACT
  {
    id: 'cnt-hydra-monthly',
    sku: 'BO-LEN-01',
    category: 'contacts',
    gender: 'unisex',
    shape: 'none',
    name: {
      fr: 'Lentilles Mensuelles Silicone Hydrogel',
      ar: 'عدسات لاصقة شهرية سيليكون هيدروجيل',
      en: 'Monthly Silicone Hydrogel Contacts',
    },
    subtitle: {
      fr: 'Boîte de 6 lentilles — Haute oxygénation',
      ar: 'علبة من 6 عدسات — ترطيب وأكسجين عالي',
      en: 'Box of 6 lenses — High breathability',
    },
    description: {
      fr: 'Confort prolongé jusqu’à 14 heures grâce à une perméabilité maximale à l’oxygène. Adaptation personnalisée avec Zayneb Bendoubaj.',
      ar: 'راحة تدوم طوال اليوم بفضل النفاذية العالية للأكسجين، مع إمكانية الملاءمة الشخصية في المتجر.',
      en: 'Up to 14-hour hydrated comfort with high oxygen transmissibility. Personalized fitting available in store.',
    },
    priceDh: 290,
    colors: [COLOR_PALETTE.crystal, COLOR_PALETTE.turquoise],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.travertineContacts,
    material: { fr: 'Silicone Hydrogel 48%', ar: 'سيليكون هيدروجيل 48%', en: '48% Silicone Hydrogel' },
  },
  {
    id: 'cnt-daily-comfort',
    sku: 'BO-LEN-02',
    category: 'contacts',
    gender: 'unisex',
    shape: 'none',
    name: {
      fr: 'Lentilles Journalières Confort+',
      ar: 'عدسات يومية فائقة الراحة',
      en: 'Daily Comfort+ Contact Lenses',
    },
    subtitle: {
      fr: 'Boîte de 30 lentilles — Sans entretien',
      ar: 'علبة من 30 عدسة — استعمال يومي بدون محلول',
      en: 'Box of 30 lenses — Zero maintenance',
    },
    description: {
      fr: 'Hygiène irréprochable chaque matin, idéales pour le sport, les voyages ou un port occasionnel.',
      ar: 'نظافة يومية مثالية، مناسبة للرياضة والسفر أو الاستعمال المتناوب مع النظارات.',
      en: 'Fresh sterile lens every morning—ideal for travel, sports, or alternating effortlessly with your frames.',
    },
    priceDh: 340,
    colors: [COLOR_PALETTE.crystal],
    visualKind: 'photo',
    imageUrl: BOUTIQUE_IMAGES.travertineContacts,
    material: { fr: 'Hydrogel Hydratant', ar: 'هيدروجيل مرطب', en: 'Hydrating Hydrogel' },
  },

  // 5. ACCESSOIRES (also available as 1-click Cart Quick-Adds)
  {
    id: 'acc-spray',
    sku: 'BO-ACC-01',
    category: 'accessories',
    gender: 'unisex',
    shape: 'none',
    name: {
      fr: 'Spray Nettoyant Anti-Buée',
      ar: 'بخاخ منظف ومضاد للضباب',
      en: 'Anti-Fog Optical Lens Spray',
    },
    subtitle: {
      fr: 'Flacon 60 ml + Chiffon microfibre doux',
      ar: 'قارورة 60 مل + منديل مايكروفايبر ناعم',
      en: '60 ml bottle + plush microfiber cloth',
    },
    description: {
      fr: 'Formule douce sans alcool adaptée aux verres traités anti-reflets, anti-lumière bleue et solaires polarisés.',
      ar: 'تركيبة لطيفة خالية من الكحول مناسبة لجميع العدسات الطبية والشمسية دون إتلاف الطبقات الواقية.',
      en: 'Alcohol-free optical formula safe for anti-reflective, blue-light, and polarized lens coatings.',
    },
    priceDh: 65,
    colors: [COLOR_PALETTE.turquoise],
    visualKind: 'svg-spray',
    isQuickUpsell: true,
    material: { fr: 'Formule Optique Douce', ar: 'تركيبة بصرية لطيفة', en: 'Gentle Optical Formula' },
  },
  {
    id: 'acc-case',
    sku: 'BO-ACC-02',
    category: 'accessories',
    gender: 'unisex',
    shape: 'none',
    name: {
      fr: 'Étui Rigide Velours Signature',
      ar: 'علبة نظارات صلبة ببطانة مخملية',
      en: 'Signature Velvet-Lined Hard Case',
    },
    subtitle: {
      fr: 'Fermeture aimantée & protection anti-chocs',
      ar: 'إغلاق مغناطيسي وحماية ضد الصدمات',
      en: 'Magnetic clasp & crush-resistant shell',
    },
    description: {
      fr: 'Étui rigide minimaliste à l’intérieur velours perle pour protéger vos montures optiques et solaires au quotidien.',
      ar: 'علبة صلبة أنيقة مبطنة بالمخمل لحماية نظاراتك الطبية والشمسية من الخدوش والصدمات.',
      en: 'Minimalist rigid shell lined in pearl velvet to safeguard optical frames and sunglasses anywhere.',
    },
    priceDh: 90,
    colors: [COLOR_PALETTE.turquoise, COLOR_PALETTE.black, COLOR_PALETTE.crystal],
    visualKind: 'svg-case',
    isQuickUpsell: true,
    material: { fr: 'Simili Cuir & Velours', ar: 'جلد ناعم ومخمل', en: 'Faux Leather & Velvet' },
  },
  {
    id: 'acc-cord',
    sku: 'BO-ACC-03',
    category: 'accessories',
    gender: 'unisex',
    shape: 'none',
    name: {
      fr: 'Cordon Porte-Lunettes Doré',
      ar: 'سلسلة حمل النظارات الذهبية',
      en: 'Brushed Gold Eyewear Chain',
    },
    subtitle: {
      fr: 'Chaîne fine dorée & embouts silicone',
      ar: 'سلسلة ناعمة مع حلقات سيليكون محكمة',
      en: 'Fine gold chain & non-slip silicone loops',
    },
    description: {
      fr: 'Accessoire raffiné aux accents dorés en écho à l’univers de la boutique, gardant vos lunettes toujours à portée de main.',
      ar: 'إكسسوار أنيق بلمسة ذهبية مستوحاة من تصميم المتجر لإبقاء نظارتك قريبة وآمنة دائماً.',
      en: 'Delicate brushed-gold chain echoing the boutique’s brass details, keeping your eyewear securely within reach.',
    },
    priceDh: 55,
    colors: [COLOR_PALETTE.gold, COLOR_PALETTE.black],
    visualKind: 'svg-cord',
    isQuickUpsell: true,
    material: { fr: 'Laiton Doré Anti-Ternissement', ar: 'معدن ذهبي مقاوم للتأكسد', en: 'Tarnish-Resistant Brass' },
  },
];
