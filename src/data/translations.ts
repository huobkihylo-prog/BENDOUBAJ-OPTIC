import type { Language } from '../types/store';

export interface Translations {
  splash: {
    heading: string;
    subtitle: string;
    continueBtn: string;
    selectedLabel: string;
  };
  nav: {
    frames: string;
    lenses: string;
    news: string;
    boutique: string;
    appointment: string;
    searchPlaceholder: string;
    searchOpen: string;
    cartLabel: string;
    menuLabel: string;
  };
  hero: {
    locationLine: string;
    title: string;
    subtitle: string;
    ctaCatalog: string;
    ctaAppointment: string;
    openNow: string;
    closedNow: string;
    quickCall: string;
    quickWhatsApp: string;
    quickMaps: string;
    scrollCue: string;
    reassurance: Array<{ title: string; detail: string }>;
  };
  editorialBanner: {
    eyebrow: string;
    invitation: string;
    ctaBtn: string;
  };
  catalog: {
    sectionTitle: string;
    sectionSubtitle: string;
    categories: {
      all: string;
      optical: string;
      sunglasses: string;
      lenses: string;
      accessories: string;
    };
    filters: {
      gender: string;
      shape: string;
      color: string;
      maxPrice: string;
      allOption: string;
      reset: string;
      resultsCount: (count: number) => string;
      emptyTitle: string;
      emptyBody: string;
    };
    genders: {
      women: string;
      men: string;
      kids: string;
      unisex: string;
    };
    shapes: {
      round: string;
      square: string;
      rectangular: string;
      'cat-eye': string;
      aviator: string;
    };
    chooseBtn: string;
    quickAddBtn: string;
    morphology: {
      toggleOpen: string;
      toggleClose: string;
      title: string;
      subtitle: string;
      applyFilter: string;
      faces: Array<{
        id: string;
        name: string;
        advice: string;
        recommendedShape: 'round' | 'square' | 'rectangular' | 'cat-eye' | 'aviator';
        recommendedLabel: string;
      }>;
    };
  };
  configurator: {
    title: string;
    step1Label: string;
    step2Label: string;
    step3Label: string;
    chooseColor: string;
    chooseLensTitle: string;
    frameOnlyTitle: string;
    frameOnlyDesc: string;
    blueLightTitle: string;
    blueLightDesc: string;
    prescriptionTitle: string;
    prescriptionDesc: string;
    prescriptionStepTitle: string;
    prescriptionStepSubtitle: string;
    uploadLabel: string;
    uploadHint: string;
    uploadSelected: string;
    orDivider: string;
    inStoreExamCheckbox: string;
    inStoreExamDetail: string;
    noPrescriptionNeeded: string;
    summaryTitle: string;
    frameLine: string;
    lensLine: string;
    totalLine: string;
    backBtn: string;
    nextBtn: string;
    addToCartBtn: string;
    includedLabel: string;
    prescriptionRequiredHint: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyBody: string;
    browseBtn: string;
    upsellTitle: string;
    addQuick: string;
    subtotal: string;
    delivery: string;
    freeDelivery: string;
    freeDeliveryBanner: (remainingDh: number) => string;
    freeDeliveryUnlocked: string;
    total: string;
    proceedCheckout: string;
    removeItem: string;
    checkoutTitle: string;
    backToCart: string;
    noAccountNote: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    noteLabel: string;
    notePlaceholder: string;
    paymentTitle: string;
    paymentCod: string;
    paymentCodDesc: string;
    paymentPickup: string;
    paymentPickupDesc: string;
    confirmOrderBtn: string;
    submittingOrderBtn: string;
    confirmationTitle: string;
    orderNumberLabel: string;
    confirmationBody: string;
    prescriptionWhatsAppNote: string;
    confirmWhatsAppBtn: string;
    continueShoppingBtn: string;
    submitErrorTitle: string;
    submitErrorBody: string;
    fallbackWhatsAppBtn: string;
  };
  news: {
    eyebrow: string;
    title: string;
    subtitle: string;
    readArticle: string;
    refreshLabel: string;
    loadingLabel: string;
    emptyTitle: string;
    emptyBody: string;
    retryBtn: string;
  };
  kidsCorner: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageAlt: string;
    points: Array<{ title: string; detail: string }>;
    ctaFrames: string;
    ctaAppointment: string;
  };
  instagram: {
    title: string;
    followBtn: string;
    prevAria: string;
    nextAria: string;
    viewPostLabel: string;
    reelLabel: string;
    postLabel: string;
  };
  reviews: {
    eyebrow: string;
    title: string;
    badgeLabel: string;
    ratingAria: string;
    leaveReviewBtn: string;
  };
  boutique: {
    eyebrow: string;
    title: string;
    role: string;
    bio1: string;
    bio2: string;
    galleryCaptions: {
      interior: string;
      exam: string;
      facade: string;
    };
  };
  booking: {
    eyebrow: string;
    title: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    morningLabel: string;
    afternoonLabel: string;
    closedLabel: string;
    saturdayNote: string;
    fullNameLabel: string;
    phoneLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    confirmedTitle: string;
    confirmedBody: string;
    sendWhatsAppBtn: string;
    newBookingBtn: string;
    submitErrorTitle: string;
    submitErrorBody: string;
    fallbackWhatsAppBtn: string;
  };
  location: {
    eyebrow: string;
    title: string;
    addressLabel: string;
    addressAr: string;
    addressFr: string;
    addressEn: string;
    hoursLabel: string;
    hoursMonFri: string;
    hoursSat: string;
    hoursSun: string;
    phoneLabel: string;
    directionsBtn: string;
    callBtn: string;
    whatsappBtn: string;
    whatsappFloatLabel: string;
    footerSlogan: string;
    footerRights: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    splash: {
      heading: 'Choisissez votre langue',
      subtitle: 'Pour une meilleure vue — Chichaoua, Maroc',
      continueBtn: 'Continuer',
      selectedLabel: 'Sélectionné',
    },
    nav: {
      frames: 'Montures',
      lenses: 'Verres',
      news: 'Actualités',
      boutique: 'La Boutique',
      appointment: 'Rendez-vous',
      searchPlaceholder: 'Rechercher une monture, forme ou couleur…',
      searchOpen: 'Rechercher dans le catalogue',
      cartLabel: 'Ouvrir le panier',
      menuLabel: 'Menu de navigation',
    },
    hero: {
      locationLine: 'OPTICIENNE OPTOMÉTRISTE • CHICHAOUA',
      title: 'Pour une meilleure vue.',
      subtitle:
        'Montures sélectionnées, verres sur-mesure et accompagnement personnalisé par Zayneb Bendoubaj chez BENDOUBAJ OPTIC & OPTOMETRY.',
      ctaCatalog: 'Découvrir le catalogue',
      ctaAppointment: 'Prendre Rendez-vous',
      openNow: 'Ouvert maintenant',
      closedNow: 'Fermé',
      quickCall: 'Appeler',
      quickWhatsApp: 'WhatsApp',
      quickMaps: 'Trouvez-nous (Maps)',
      scrollCue: 'Défiler',
      reassurance: [
        {
          title: 'Paiement à la livraison',
          detail: 'Cash on Delivery partout au Maroc ou retrait en boutique',
        },
        {
          title: 'Examen de la vue',
          detail: 'Bilan visuel précis réalisé par Zayneb Bendoubaj',
        },
        {
          title: 'Verres certifiés',
          detail: 'Unifocaux, progressifs, amincis et anti-lumière bleue',
        },
        {
          title: 'Ajustement gratuit',
          detail: 'Réglage, centrage et entretien offerts à Chichaoua',
        },
      ],
    },
    editorialBanner: {
      eyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY • CHICHAOUA',
      invitation:
        'Offrez à votre regard un examen de la vue complet et attentif avec Zayneb Bendoubaj, dans notre espace lumineux de l’Avenue Ennahda.',
      ctaBtn: 'Réserver mon examen de la vue',
    },
    catalog: {
      sectionTitle: 'Nos Collections',
      sectionSubtitle:
        'Sélection de montures optiques, solaires, verres certifiés et accessoires.',
      categories: {
        all: 'Tout',
        optical: 'Montures',
        sunglasses: 'Solaires',
        lenses: 'Verres',
        accessories: 'Accessoires',
      },
      filters: {
        gender: 'Genre',
        shape: 'Forme',
        color: 'Couleur',
        maxPrice: 'Budget max',
        allOption: 'Tous',
        reset: 'Réinitialiser',
        resultsCount: (count) => `${count} modèle${count > 1 ? 's' : ''}`,
        emptyTitle: 'Aucun modèle ne correspond à vos filtres',
        emptyBody: 'Essayez d’élargir votre budget ou de réinitialiser les critères de recherche.',
      },
      genders: {
        women: 'Femme',
        men: 'Homme',
        kids: 'Enfant',
        unisex: 'Mixte',
      },
      shapes: {
        round: 'Ronde',
        square: 'Carrée',
        rectangular: 'Rectangulaire',
        'cat-eye': 'Cat-eye',
        aviator: 'Aviateur',
      },
      chooseBtn: 'Choisir',
      quickAddBtn: 'Ajouter',
      morphology: {
        toggleOpen: 'Guide morphologie visage',
        toggleClose: 'Masquer le guide',
        title: 'Quelle monture pour votre visage ?',
        subtitle:
          'Les conseils de Zayneb Bendoubaj pour équilibrer harmonieusement les proportions de votre regard.',
        applyFilter: 'Voir ces formes',
        faces: [
          {
            id: 'round-face',
            name: 'Visage Rond',
            advice: 'Privilégiez des lignes structurées qui allongent et affinent les traits.',
            recommendedShape: 'rectangular',
            recommendedLabel: 'Rectangulaire ou Carrée',
          },
          {
            id: 'square-face',
            name: 'Visage Carré',
            advice: 'Adoucissez la mâchoire avec des courbes fines et des ponts délicats.',
            recommendedShape: 'round',
            recommendedLabel: 'Ronde ou Aviateur',
          },
          {
            id: 'oval-face',
            name: 'Visage Ovale',
            advice: 'Toutes les formes vous conviennent — osez une monture affirmée.',
            recommendedShape: 'cat-eye',
            recommendedLabel: 'Cat-eye, Ronde ou Carrée',
          },
          {
            id: 'heart-face',
            name: 'Visage Cœur',
            advice: 'Équilibrez le front avec des montures fines ou légèrement évasées.',
            recommendedShape: 'aviator',
            recommendedLabel: 'Aviateur ou Ronde fine',
          },
        ],
      },
    },
    configurator: {
      title: 'Configurer vos verres',
      step1Label: '1. Verres',
      step2Label: '2. Ordonnance',
      step3Label: '3. Validation',
      chooseColor: 'Couleur de la monture',
      chooseLensTitle: 'Choisissez le type de verres',
      frameOnlyTitle: 'Monture seule',
      frameOnlyDesc: 'Livrée avec verres de démonstration prêts à équiper.',
      blueLightTitle: 'Sans correction — Protection anti-lumière bleue',
      blueLightDesc: 'Filtre écrans HD anti-reflets pour reposer vos yeux au quotidien.',
      prescriptionTitle: 'Avec correction sur-mesure',
      prescriptionDesc: 'Sélectionnez la technologie adaptée à votre ordonnance.',
      prescriptionStepTitle: 'Votre ordonnance optique',
      prescriptionStepSubtitle:
        'Importez une photo nette de votre ordonnance ou planifiez un examen en boutique.',
      uploadLabel: 'Importer une photo de l’ordonnance',
      uploadHint: 'Photo depuis votre téléphone (JPG, PNG, PDF)',
      uploadSelected: 'Fichier sélectionné',
      orDivider: 'ou',
      inStoreExamCheckbox:
        'Je souhaite faire un examen de la vue avec Zayneb Bendoubaj en boutique',
      inStoreExamDetail:
        'Vos mesures exactes seront prises gratuitement lors de votre passage à Chichaoua avant le montage.',
      noPrescriptionNeeded:
        'Aucune ordonnance n’est requise pour cette option. Vous pouvez passer directement à la validation.',
      summaryTitle: 'Récapitulatif de votre paire',
      frameLine: 'Monture',
      lensLine: 'Verres sélectionnés',
      totalLine: 'Total',
      backBtn: 'Retour',
      nextBtn: 'Étape suivante',
      addToCartBtn: 'Ajouter au panier',
      includedLabel: 'Inclus',
      prescriptionRequiredHint:
        'Importez votre ordonnance ou cochez l’examen de vue en boutique pour continuer.',
    },
    cart: {
      title: 'Mon Panier',
      emptyTitle: 'Votre panier est vide',
      emptyBody: 'Explorez nos montures optiques, solaires et accessoires pour commencer.',
      browseBtn: 'Découvrir le catalogue',
      upsellTitle: 'Compléter en 1 clic',
      addQuick: '+ Ajouter',
      subtotal: 'Sous-total',
      delivery: 'Livraison',
      freeDelivery: 'Gratuite',
      freeDeliveryBanner: (rem) => `Plus que ${rem} DH pour bénéficier de la livraison offerte.`,
      freeDeliveryUnlocked: 'Livraison offerte sur cette commande.',
      total: 'Total',
      proceedCheckout: 'Commander maintenant',
      removeItem: 'Retirer',
      checkoutTitle: 'Finaliser votre commande',
      backToCart: 'Retour au panier',
      noAccountNote: 'Commande rapide sans création de compte.',
      fullNameLabel: 'Nom complet',
      fullNamePlaceholder: 'Ex : Salma El Idrissi',
      phoneLabel: 'Téléphone / WhatsApp',
      phonePlaceholder: 'Ex : 06 12 34 56 78',
      cityLabel: 'Ville',
      cityPlaceholder: 'Ex : Chichaoua, Marrakech, Casablanca…',
      addressLabel: 'Adresse de livraison',
      addressPlaceholder: 'Quartier, rue, numéro d’immeuble…',
      noteLabel: 'Note optionnelle',
      notePlaceholder: 'Précision sur l’horaire de livraison ou la monture…',
      paymentTitle: 'Mode de paiement',
      paymentCod: 'Paiement à la livraison (Cash on Delivery)',
      paymentCodDesc: 'Réglez en espèces à la réception de votre colis.',
      paymentPickup: 'Retrait et paiement en boutique à Chichaoua',
      paymentPickupDesc: 'Essayage, ajustement offert et règlement sur place — Avenue Ennahda.',
      confirmOrderBtn: 'Confirmer la commande',
      submittingOrderBtn: 'Envoi de la commande…',
      confirmationTitle: 'Commande enregistrée',
      orderNumberLabel: 'Numéro de commande',
      confirmationBody:
        'Votre commande a bien été transmise à notre boutique. Vous pouvez également l’envoyer sur WhatsApp pour un suivi immédiat avec Zayneb Bendoubaj.',
      prescriptionWhatsAppNote:
        'Si vous disposez d’une photo d’ordonnance, vous pouvez l’envoyer directement sur WhatsApp via le bouton ci-dessous.',
      confirmWhatsAppBtn: 'Envoyer sur WhatsApp',
      continueShoppingBtn: 'Retour à la boutique',
      submitErrorTitle: 'Connexion momentanément interrompue',
      submitErrorBody:
        'L’envoi automatique n’a pas abouti, mais votre panier est conservé. Réessayez ou finalisez directement votre commande sur WhatsApp.',
      fallbackWhatsAppBtn: 'Finaliser sur WhatsApp',
    },
    news: {
      eyebrow: 'VEILLE OPHTALMOLOGIE & OPTOMÉTRIE',
      title: 'Actualités Optique & Santé Visuelle',
      subtitle: 'Sélection automatique d’articles médicaux et optiques mis à jour en direct.',
      readArticle: 'Lire',
      refreshLabel: 'Actualiser les actualités',
      loadingLabel: 'Chargement des actualités santé visuelle',
      emptyTitle: 'Actualités momentanément indisponibles',
      emptyBody:
        'Impossible de charger les derniers articles pour le moment. Vérifiez votre connexion ou réessayez dans un instant.',
      retryBtn: 'Réessayer',
    },
    kidsCorner: {
      eyebrow: 'SANTÉ VISUELLE JUNIOR • CHICHAOUA',
      title: 'Espace Enfants',
      subtitle:
        'Des montures pensées pour le quotidien actif des enfants et un suivi attentif pour accompagner sereinement le développement de leur vue.',
      imageAlt: 'Enfant souriant portant des lunettes modernes et légères — Espace Enfants BENDOUBAJ OPTIC & OPTOMETRY',
      points: [
        {
          title: 'Montures souples & incassables',
          detail: 'Conçues en matériaux ultra-flexibles et hypoallergéniques, adaptées à l’école comme au jeu.',
        },
        {
          title: 'Dépistage & examen de la vue précoce',
          detail: 'Contrôle visuel doux et précis avec Zayneb Bendoubaj dès le plus jeune âge.',
        },
        {
          title: 'Verres antichocs & protection UV / écrans',
          detail: 'Verres organiques ultra-légers pour protéger les yeux sensibles au soleil comme devant les écrans.',
        },
      ],
      ctaFrames: 'Voir les montures enfants',
      ctaAppointment: 'Prendre rendez-vous enfant',
    },
    instagram: {
      title: 'Sur notre Instagram',
      followBtn: 'Suivre sur Instagram',
      prevAria: 'Publications précédentes',
      nextAria: 'Publications suivantes',
      viewPostLabel: 'Voir sur Instagram',
      reelLabel: 'Reel',
      postLabel: 'Publication',
    },
    reviews: {
      eyebrow: 'CONFIANCE & SATISFACTION À CHICHAOUA',
      title: 'Avis de nos clients',
      badgeLabel: 'Google 5 étoiles · Chichaoua',
      ratingAria: 'Note 5 sur 5 sur Google',
      leaveReviewBtn: 'Laisser un avis sur Google',
    },
    boutique: {
      eyebrow: 'La Boutique & Votre Opticienne',
      title: 'Zayneb Bendoubaj',
      role: 'Opticienne Optométriste à Chichaoua',
      bio1:
        'Au cœur de Chichaoua, BENDOUBAJ OPTIC & OPTOMETRY réunit rigueur clinique en optométrie et sélection pointue de montures contemporaines dans un espace lumineux, apaisant et chaleureux.',
      bio2:
        'Chaque regard est unique : de l’examen de la vue complet au centrage millimétré de vos verres, Zayneb Bendoubaj vous accompagne personnellement pour une vision nette et durable.',
      galleryCaptions: {
        interior: 'Intérieur lumineux — Étagères LED, miroirs dorés et parquet clair',
        exam: 'Poste d’optométrie et examen visuel de précision',
        facade: 'Façade BENDOUBAJ OPTIC & OPTOMETRY — Avenue Ennahda, Chichaoua',
      },
    },
    booking: {
      eyebrow: 'Rendez-vous en boutique',
      title: 'Prendre Rendez-vous',
      subtitle:
        'Réservez votre créneau selon les horaires réels de la boutique à Chichaoua. Réponse rapide sur WhatsApp.',
      step1: '1. Motif du rendez-vous',
      step2: '2. Date & créneau horaire',
      step3: '3. Vos coordonnées',
      morningLabel: 'Matin (09h00 – 14h00)',
      afternoonLabel: 'Après-midi (16h00 – 20h00)',
      closedLabel: 'Fermé',
      saturdayNote: 'Le samedi, la boutique vous accueille en continu de 09h00 à 14h00.',
      fullNameLabel: 'Nom complet',
      phoneLabel: 'Téléphone / WhatsApp',
      notesLabel: 'Précision (optionnel)',
      notesPlaceholder: 'Ex : renouvellement d’ordonnance, gêne visuelle…',
      submitBtn: 'Confirmer le rendez-vous',
      submittingBtn: 'Envoi du rendez-vous…',
      confirmedTitle: 'Rendez-vous enregistré',
      confirmedBody:
        'Votre demande a bien été transmise à Zayneb Bendoubaj. Vous pouvez aussi l’envoyer en un clic sur WhatsApp pour confirmation immédiate.',
      sendWhatsAppBtn: 'Envoyer sur WhatsApp',
      newBookingBtn: 'Modifier ou nouveau rendez-vous',
      submitErrorTitle: 'Envoi momentanément impossible',
      submitErrorBody:
        'Une erreur réseau temporaire est survenue. Vous pouvez réessayer ou confirmer directement votre créneau sur WhatsApp.',
      fallbackWhatsAppBtn: 'Confirmer sur WhatsApp',
    },
    location: {
      eyebrow: 'Nous trouver à Chichaoua',
      title: 'Visitez la boutique',
      addressLabel: 'Adresse',
      addressAr: 'شارع النهضة، بلوك 1، شيشاوة 41000، المغرب',
      addressFr: 'Avenue Ennahda, Bloc 1, Chichaoua 41000, Maroc',
      addressEn: 'Avenue Ennahda, Block 1, Chichaoua 41000, Morocco',
      hoursLabel: 'Horaires d’ouverture',
      hoursMonFri: 'Lundi – Vendredi : 09h00 – 14h00 | 16h00 – 20h00',
      hoursSat: 'Samedi : 09h00 – 14h00',
      hoursSun: 'Dimanche : Fermé',
      phoneLabel: 'Téléphone & WhatsApp',
      directionsBtn: 'Ouvrir l’itinéraire',
      callBtn: 'Appeler le 0708034927',
      whatsappBtn: 'Écrire sur WhatsApp',
      whatsappFloatLabel: 'Contacter Zayneb Bendoubaj sur WhatsApp',
      footerSlogan: 'Pour une meilleure vue',
      footerRights: 'Tous droits réservés.',
    },
  },

  ar: {
    splash: {
      heading: 'اختر لغتك',
      subtitle: 'من أجل رؤية أفضل — شيشاوة، المغرب',
      continueBtn: 'متابعة',
      selectedLabel: 'محدد',
    },
    nav: {
      frames: 'الإطارات',
      lenses: 'العدسات',
      news: 'الأخبار',
      boutique: 'المتجر',
      appointment: 'المواعيد',
      searchPlaceholder: 'ابحث عن إطار، شكل أو لون…',
      searchOpen: 'البحث في الكتالوج',
      cartLabel: 'فتح السلة',
      menuLabel: 'قائمة التنقل',
    },
    hero: {
      locationLine: 'أخصائية البصريات وقياس النظر • شيشاوة',
      title: 'من أجل رؤية أفضل.',
      subtitle:
        'إطارات مختارة بعناية، عدسات طبية مخصصة ومرافقة شخصية من الأخصائية زينب بندوباج في BENDOUBAJ OPTIC & OPTOMETRY.',
      ctaCatalog: 'اكتشف التشكيلة',
      ctaAppointment: 'حجز موعد',
      openNow: 'مفتوح الآن',
      closedNow: 'مغلق',
      quickCall: 'اتصل بالمتجر',
      quickWhatsApp: 'واتساب',
      quickMaps: 'موقعنا (خرائط جوجل)',
      scrollCue: 'تصفح للأسفل',
      reassurance: [
        {
          title: 'الدفع عند الاستلام',
          detail: 'توصيل لجميع المدن أو استلام مباشر في المتجر',
        },
        {
          title: 'فحص النظر',
          detail: 'فحص بصري دقيق بإشراف زينب بندوباج',
        },
        {
          title: 'عدسات معتمدة',
          detail: 'أحادية، متدرجة، رقيقة وحماية من الضوء الأزرق',
        },
        {
          title: 'ضبط مجاني',
          detail: 'تعديل مجاني وتنظيف احترافي في شيشاوة',
        },
      ],
    },
    editorialBanner: {
      eyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY • شيشاوة',
      invitation:
        'امنح عينيك فحص نظر دقيق ومرافقة شخصية مع الأخصائية زينب بندوباج في فضائنا المضيء بشارع النهضة.',
      ctaBtn: 'احجز فحص النظر الآن',
    },
    catalog: {
      sectionTitle: 'تشكيلاتنا',
      sectionSubtitle:
        'اختر بين الإطارات الطبية، الشمسية، العدسات المعتمدة والإكسسوارات.',
      categories: {
        all: 'الكل',
        optical: 'الإطارات',
        sunglasses: 'شمسية',
        lenses: 'العدسات',
        accessories: 'إكسسوارات',
      },
      filters: {
        gender: 'الفئة',
        shape: 'الشكل',
        color: 'اللون',
        maxPrice: 'السعر الأقصى',
        allOption: 'الكل',
        reset: 'إعادة ضبط',
        resultsCount: (count) => `${count} منتج`,
        emptyTitle: 'لا توجد نتائج مطابقة لاختيارك',
        emptyBody: 'جرّب توسيع الميزانية أو إعادة ضبط معايير التصفية.',
      },
      genders: {
        women: 'نساء',
        men: 'رجال',
        kids: 'أطفال',
        unisex: 'للجنسين',
      },
      shapes: {
        round: 'دائري',
        square: 'مربع',
        rectangular: 'مستطيل',
        'cat-eye': 'عيون القطة',
        aviator: 'أفياتور',
      },
      chooseBtn: 'اختيار',
      quickAddBtn: 'إضافة',
      morphology: {
        toggleOpen: 'دليل شكل الوجه',
        toggleClose: 'إخفاء الدليل',
        title: 'أي إطار يناسب شكل وجهك؟',
        subtitle: 'نصائح زينب بندوباج لاختيار الإطار الأمثل لتوازن ملامحك.',
        applyFilter: 'عرض هذه الأشكال',
        faces: [
          {
            id: 'round-face',
            name: 'الوجه الدائري',
            advice: 'تناسبك الخطوط الهندسية الواضحة التي تمنح توازناً وطولاً للوجه.',
            recommendedShape: 'rectangular',
            recommendedLabel: 'مستطيل أو مربع',
          },
          {
            id: 'square-face',
            name: 'الوجه المربع',
            advice: 'اختر الانحناءات الناعمة والإطارات الدائرية لتلطيف خطوط الفك.',
            recommendedShape: 'round',
            recommendedLabel: 'دائري أو أفياتور',
          },
          {
            id: 'oval-face',
            name: 'الوجه البيضاوي',
            advice: 'تناسبك أغلب الأشكال — يمكنك اختيار تصميم عصري مميز.',
            recommendedShape: 'cat-eye',
            recommendedLabel: 'عيون القطة أو دائري',
          },
          {
            id: 'heart-face',
            name: 'الوجه القلبي',
            advice: 'الإطارات الخفيفة توازن عرض الجبهة وتبرز جمال العينين.',
            recommendedShape: 'aviator',
            recommendedLabel: 'أفياتور أو دائري رفيع',
          },
        ],
      },
    },
    configurator: {
      title: 'تخصيص العدسات',
      step1Label: '1. العدسات',
      step2Label: '2. الوصفة الطبية',
      step3Label: '3. التأكيد',
      chooseColor: 'لون الإطار',
      chooseLensTitle: 'اختر نوع العدسات',
      frameOnlyTitle: 'الإطار فقط',
      frameOnlyDesc: 'يصل بعدسات عرض جاهزة لتركيب عدساتك لاحقاً.',
      blueLightTitle: 'بدون تصحيح — حماية من الضوء الأزرق',
      blueLightDesc: 'حماية مريحة ضد شاشات الهاتف والحاسوب مع مضاد للانعكاس.',
      prescriptionTitle: 'بعدسات طبية مصححة',
      prescriptionDesc: 'اختر نوع العدسة المناسبة لوصفتك الطبية.',
      prescriptionStepTitle: 'الوصفة الطبية للبصر',
      prescriptionStepSubtitle:
        'أرفق صورة واضحة للوصفة الطبية أو احجز فحص نظر مجاني مع زينب بندوباج بالمتجر.',
      uploadLabel: 'تحميل صورة الوصفة الطبية',
      uploadHint: 'صورة من هاتفك (JPG, PNG, PDF)',
      uploadSelected: 'تم إرفاق الملف',
      orDivider: 'أو',
      inStoreExamCheckbox: 'أرغب في إجراء فحص النظر مع زينب بندوباج في المتجر',
      inStoreExamDetail:
        'سيتم أخذ قياسات نظرك بدقة في متجرنا بشيشاوة قبل تجهيز العدسات.',
      noPrescriptionNeeded:
        'لا تحتاج هذه الخيارات إلى وصفة طبية. يمكنك الانتقال مباشرة إلى خطوة التأكيد.',
      summaryTitle: 'ملخص نظارتك',
      frameLine: 'الإطار',
      lensLine: 'العدسات المختارة',
      totalLine: 'المجموع',
      backBtn: 'رجوع',
      nextBtn: 'الخطوة التالية',
      addToCartBtn: 'إضافة إلى السلة',
      includedLabel: 'مشمول',
      prescriptionRequiredHint:
        'يرجى إرفاق صورة الوصفة الطبية أو اختيار فحص النظر في المتجر للمتابعة.',
    },
    cart: {
      title: 'سلة المشتريات',
      emptyTitle: 'السلة فارغة حالياً',
      emptyBody: 'استكشف تشكيلة الإطارات الطبية والشمسية والإكسسوارات للبدء.',
      browseBtn: 'تصفح الكتالوج',
      upsellTitle: 'أضف بضغطة واحدة',
      addQuick: '+ إضافة',
      subtotal: 'المجموع الفرعي',
      delivery: 'التوصيل',
      freeDelivery: 'مجاني',
      freeDeliveryBanner: (rem) => `تبقى ${rem} د.م. فقط للحصول على توصيل مجاني.`,
      freeDeliveryUnlocked: 'توصيل مجاني لهذا الطلب.',
      total: 'المجموع الإجمالي',
      proceedCheckout: 'إتمام الطلب',
      removeItem: 'حذف',
      checkoutTitle: 'تأكيد الطلب',
      backToCart: 'العودة إلى السلة',
      noAccountNote: 'طلب سريع دون الحاجة لإنشاء حساب.',
      fullNameLabel: 'الاسم الكامل',
      fullNamePlaceholder: 'مثال: سلمى الإدريسي',
      phoneLabel: 'رقم الهاتف / واتساب',
      phonePlaceholder: 'مثال: 0612345678',
      cityLabel: 'المدينة',
      cityPlaceholder: 'مثال: شيشاوة، مراكش، الدار البيضاء…',
      addressLabel: 'عنوان التوصيل',
      addressPlaceholder: 'الحي، الشارع، رقم المنزل…',
      noteLabel: 'ملاحظة إضافية (اختياري)',
      notePlaceholder: 'وقت التوصيل المفضل أو أي تفاصيل أخرى…',
      paymentTitle: 'طريقة الدفع',
      paymentCod: 'الدفع عند الاستلام (Cash on Delivery)',
      paymentCodDesc: 'ادفع نقداً عند استلام طلبك بكل أمان.',
      paymentPickup: 'الاستلام والدفع في المتجر بشيشاوة',
      paymentPickupDesc: 'تجربة وضبط مجاني للنظارة عند الاستلام — شارع النهضة.',
      confirmOrderBtn: 'تأكيد الطلب الآن',
      submittingOrderBtn: 'جاري إرسال الطلب…',
      confirmationTitle: 'تم تسجيل طلبك بنجاح',
      orderNumberLabel: 'رقم الطلب',
      confirmationBody:
        'تم إرسال طلبك بنجاح إلى متجرنا. يمكنك أيضاً إرساله عبر واتساب للمتابعة الفورية مع زينب بندوباج.',
      prescriptionWhatsAppNote:
        'إذا كانت لديك صورة للوصفة الطبية، يمكنك إرسالها مباشرة عبر واتساب من خلال الزر أدناه.',
      confirmWhatsAppBtn: 'إرسال عبر واتساب',
      continueShoppingBtn: 'العودة إلى المتجر',
      submitErrorTitle: 'تعذّر الإرسال مؤقتاً',
      submitErrorBody:
        'لم نتمكن من إرسال الطلب تلقائياً الآن، لكن سلتك محفوظة بالكامل. يمكنك المحاولة مجدداً أو إتمام طلبك مباشرة عبر واتساب.',
      fallbackWhatsAppBtn: 'إتمام الطلب عبر واتساب',
    },
    news: {
      eyebrow: 'مستجدات طب العيون والبصريات',
      title: 'أخبار طب العيون والبصريات',
      subtitle: 'مختارات تلقائية ومباشرة لأحدث المقالات الطبية ومستجدات صحة العين.',
      readArticle: 'اقرأ',
      refreshLabel: 'تحديث الأخبار',
      loadingLabel: 'جاري تحميل أخبار صحة العين',
      emptyTitle: 'الأخبار غير متاحة مؤقتاً',
      emptyBody:
        'تعذّر تحميل أحدث المقالات في الوقت الحالي. يرجى التحقق من اتصالك بالإنترنت أو إعادة المحاولة بعد لحظات.',
      retryBtn: 'إعادة المحاولة',
    },
    kidsCorner: {
      eyebrow: 'صحة عيون الصغار • شيشاوة',
      title: 'ركن الأطفال',
      subtitle:
        'إطارات مصممة لحركة الأطفال اليومية ومرافقة هادئة ولطيفة لمتابعة تطور بصرهم بكل اطمئنان.',
      imageAlt: 'طفل مبتسم يرتدي نظارات طبية عصرية وخفيفة — ركن الأطفال BENDOUBAJ OPTIC & OPTOMETRY',
      points: [
        {
          title: 'إطارات مرنة وغير قابلة للكسر',
          detail: 'مصنوعة من مواد خفيفة ومرنة تناسب المدرسة واللعب اليومي براحة وثبات.',
        },
        {
          title: 'فحص نظر مبكر ودقيق',
          detail: 'كشف ومرافقة بصرية لطيفة مع الأخصائية زينب بندوباج منذ سن مبكرة.',
        },
        {
          title: 'عدسات مقاومة للصدمات وحماية من الأشعة والشاشات',
          detail: 'عدسات فائقة الخفة تحمي عيون الأطفال من الصدمات وأشعة الشمس والضوء الأزرق.',
        },
      ],
      ctaFrames: 'استكشف نظارات الأطفال',
      ctaAppointment: 'حجز موعد لطفلك',
    },
    instagram: {
      title: 'جديدنا على إنستغرام',
      followBtn: 'تابعنا على إنستغرام',
      prevAria: 'المنشورات السابقة',
      nextAria: 'المنشورات التالية',
      viewPostLabel: 'عرض على إنستغرام',
      reelLabel: 'ريلز',
      postLabel: 'منشور',
    },
    reviews: {
      eyebrow: 'ثقة ورضا عملائنا في شيشاوة',
      title: 'آراء عملائنا',
      badgeLabel: 'تقييم 5 نجوم على جوجل',
      ratingAria: 'تقييم 5 من 5 على جوجل',
      leaveReviewBtn: 'اترك تقييماً على جوجل',
    },
    boutique: {
      eyebrow: 'المتجر وأخصائية البصريات',
      title: 'زينب بندوباج',
      role: 'أخصائية البصريات وقياس النظر بشيشاوة',
      bio1:
        'في قلب شيشاوة، يجمع متجر BENDOUBAJ OPTIC & OPTOMETRY بين الدقة الطبية في قياس البصر والاختيار الراقي لأحدث الإطارات العصرية داخل فضاء مضيء وهادئ.',
      bio2:
        'لأن لكل عين احتياجاتها الخاصة، ترافقك زينب بندوباج خطوة بخطوة من فحص النظر الشامل إلى اختيار الإطار وتركيب العدسات المعتمدة لراحة بصرية دائمة.',
      galleryCaptions: {
        interior: 'الفضاء الداخلي — رفوف بإضاءة LED ومرايا ذهبية وأرضية خشبية',
        exam: 'قاعة فحص النظر وقياس البصر بأحدث الأجهزة',
        facade: 'واجهة BENDOUBAJ OPTIC & OPTOMETRY — شارع النهضة، شيشاوة',
      },
    },
    booking: {
      eyebrow: 'حجز موعد بالمتجر',
      title: 'حجز موعد',
      subtitle:
        'اختر اليوم والوقت المناسب حسب أوقات العمل الفعلية للمتجر بشيشاوة مع تأكيد فوري عبر واتساب.',
      step1: '1. سبب الزيارة',
      step2: '2. التاريخ والتوقيت',
      step3: '3. معلومات التواصل',
      morningLabel: 'الفترة الصباحية (09:00 – 14:00)',
      afternoonLabel: 'الفترة المسائية (16:00 – 20:00)',
      closedLabel: 'مغلق',
      saturdayNote: 'يوم السبت نستقبلكم من 09:00 صباحاً إلى 14:00 زوالاً فقط.',
      fullNameLabel: 'الاسم الكامل',
      phoneLabel: 'الهاتف / واتساب',
      notesLabel: 'ملاحظة (اختياري)',
      notesPlaceholder: 'مثال: تجديد النظارة أو فحص أولي…',
      submitBtn: 'تأكيد الموعد',
      submittingBtn: 'جاري إرسال الموعد…',
      confirmedTitle: 'تم تسجيل موعدك بنجاح',
      confirmedBody:
        'تم إرسال طلب موعدك بنجاح إلى زينب بندوباج. يمكنك أيضاً إرساله عبر واتساب للتأكيد الفوري.',
      sendWhatsAppBtn: 'إرسال عبر واتساب',
      newBookingBtn: 'تعديل أو حجز موعد آخر',
      submitErrorTitle: 'تعذّر الإرسال مؤقتاً',
      submitErrorBody:
        'حدث خطأ مؤقت في الاتصال. يمكنك المحاولة مرة أخرى أو تأكيد موعدك مباشرة عبر واتساب.',
      fallbackWhatsAppBtn: 'تأكيد الموعد عبر واتساب',
    },
    location: {
      eyebrow: 'موقعنا في شيشاوة',
      title: 'زوروا متجرنا',
      addressLabel: 'العنوان',
      addressAr: 'شارع النهضة، بلوك 1، شيشاوة 41000، المغرب',
      addressFr: 'Avenue Ennahda, Bloc 1, Chichaoua 41000, Maroc',
      addressEn: 'Avenue Ennahda, Block 1, Chichaoua 41000, Morocco',
      hoursLabel: 'أوقات العمل',
      hoursMonFri: 'الإثنين – الجمعة : 09:00 – 14:00 | 16:00 – 20:00',
      hoursSat: 'السبت : 09:00 – 14:00',
      hoursSun: 'الأحد : مغلق',
      phoneLabel: 'الهاتف وواتساب',
      directionsBtn: 'فتح المسار',
      callBtn: 'اتصل على 0708034927',
      whatsappBtn: 'تواصل عبر واتساب',
      whatsappFloatLabel: 'تواصل مع زينب بندوباج عبر واتساب',
      footerSlogan: 'من أجل رؤية أفضل',
      footerRights: 'جميع الحقوق محفوظة.',
    },
  },

  en: {
    splash: {
      heading: 'Choose your language',
      subtitle: 'For a clearer vision — Chichaoua, Morocco',
      continueBtn: 'Continue',
      selectedLabel: 'Selected',
    },
    nav: {
      frames: 'Frames',
      lenses: 'Lenses',
      news: 'News',
      boutique: 'The Boutique',
      appointment: 'Appointment',
      searchPlaceholder: 'Search frames, shapes, or colors…',
      searchOpen: 'Search catalog',
      cartLabel: 'Open shopping bag',
      menuLabel: 'Navigation menu',
    },
    hero: {
      locationLine: 'OPTICIAN & OPTOMETRIST • CHICHAOUA',
      title: 'For a clearer vision.',
      subtitle:
        'Curated eyewear, precision lenses, and personal optometric care by Zayneb Bendoubaj at BENDOUBAJ OPTIC & OPTOMETRY.',
      ctaCatalog: 'Explore Collection',
      ctaAppointment: 'Book Appointment',
      openNow: 'Open now',
      closedNow: 'Closed',
      quickCall: 'Call Store',
      quickWhatsApp: 'WhatsApp',
      quickMaps: 'Find Us (Maps)',
      scrollCue: 'Scroll',
      reassurance: [
        {
          title: 'Cash on Delivery',
          detail: 'Pay on arrival across Morocco or pick up in boutique',
        },
        {
          title: 'Eye Examination',
          detail: 'Precision clinical vision testing by Zayneb Bendoubaj',
        },
        {
          title: 'Certified Lenses',
          detail: 'Single-vision, progressive, thinned & blue-light shield',
        },
        {
          title: 'Free Adjustment',
          detail: 'Complimentary fitting and lifetime tune-ups in Chichaoua',
        },
      ],
    },
    editorialBanner: {
      eyebrow: 'BENDOUBAJ OPTIC & OPTOMETRY • CHICHAOUA',
      invitation:
        'Experience a thorough clinical eye examination and bespoke frame styling with Zayneb Bendoubaj at our sunlit Avenue Ennahda boutique.',
      ctaBtn: 'Book an Eye Examination',
    },
    catalog: {
      sectionTitle: 'Our Collections',
      sectionSubtitle:
        'Explore optical frames, sunglasses, certified lenses, and care essentials.',
      categories: {
        all: 'All',
        optical: 'Frames',
        sunglasses: 'Sunglasses',
        lenses: 'Lenses',
        accessories: 'Care',
      },
      filters: {
        gender: 'Gender',
        shape: 'Shape',
        color: 'Color',
        maxPrice: 'Max Price',
        allOption: 'All',
        reset: 'Reset',
        resultsCount: (count) => `${count} item${count > 1 ? 's' : ''}`,
        emptyTitle: 'No eyewear matches your current filters',
        emptyBody: 'Try widening your price ceiling or clearing a filter selection.',
      },
      genders: {
        women: 'Women',
        men: 'Men',
        kids: 'Kids',
        unisex: 'Unisex',
      },
      shapes: {
        round: 'Round',
        square: 'Square',
        rectangular: 'Rectangular',
        'cat-eye': 'Cat-Eye',
        aviator: 'Aviator',
      },
      chooseBtn: 'Choose',
      quickAddBtn: 'Add',
      morphology: {
        toggleOpen: 'Face-shape fit guide',
        toggleClose: 'Hide fit guide',
        title: 'Find the ideal silhouette for your face',
        subtitle:
          'Zayneb Bendoubaj’s quick reference for balancing frame geometry with your natural features.',
        applyFilter: 'Filter these shapes',
        faces: [
          {
            id: 'round-face',
            name: 'Round Face',
            advice: 'Structured angles add definition and softly lengthen facial contours.',
            recommendedShape: 'rectangular',
            recommendedLabel: 'Rectangular or Square',
          },
          {
            id: 'square-face',
            name: 'Square Face',
            advice: 'Soft curves and slender bridges harmonize stronger jawlines.',
            recommendedShape: 'round',
            recommendedLabel: 'Round or Aviator',
          },
          {
            id: 'oval-face',
            name: 'Oval Face',
            advice: 'Naturally balanced proportions pair well with almost every silhouette.',
            recommendedShape: 'cat-eye',
            recommendedLabel: 'Cat-Eye, Round, or Square',
          },
          {
            id: 'heart-face',
            name: 'Heart Face',
            advice: 'Lightweight rims and subtle drops balance a broader brow line.',
            recommendedShape: 'aviator',
            recommendedLabel: 'Aviator or Fine Round',
          },
        ],
      },
    },
    configurator: {
      title: 'Configure Your Lenses',
      step1Label: '1. Lenses',
      step2Label: '2. Prescription',
      step3Label: '3. Confirm',
      chooseColor: 'Frame Finish',
      chooseLensTitle: 'Select your lens package',
      frameOnlyTitle: 'Frame only',
      frameOnlyDesc: 'Shipped with clear demo lenses ready for local glazing.',
      blueLightTitle: 'Non-prescription — Blue-light protection',
      blueLightDesc: 'Crystal anti-reflective screen shield for daily visual comfort.',
      prescriptionTitle: 'With custom prescription',
      prescriptionDesc: 'Pick the optical lens technology matched to your vision.',
      prescriptionStepTitle: 'Your Optical Prescription',
      prescriptionStepSubtitle:
        'Upload a clear photo of your prescription or book an in-store eye exam.',
      uploadLabel: 'Upload prescription photo',
      uploadHint: 'Choose from phone gallery (JPG, PNG, PDF)',
      uploadSelected: 'File attached',
      orDivider: 'or',
      inStoreExamCheckbox:
        'I would like an in-store eye exam with Zayneb Bendoubaj',
      inStoreExamDetail:
        'Your exact prescription and pupillary measurements will be taken in Chichaoua before glazing.',
      noPrescriptionNeeded:
        'No prescription is required for this option. Continue directly to your summary.',
      summaryTitle: 'Your Configured Pair',
      frameLine: 'Frame',
      lensLine: 'Selected lenses',
      totalLine: 'Total',
      backBtn: 'Back',
      nextBtn: 'Next step',
      addToCartBtn: 'Add to Bag',
      includedLabel: 'Included',
      prescriptionRequiredHint:
        'Please upload your prescription photo or select the in-store eye exam option to continue.',
    },
    cart: {
      title: 'My Bag',
      emptyTitle: 'Your bag is currently empty',
      emptyBody: 'Explore our optical frames, sunglasses, and care essentials to begin.',
      browseBtn: 'Explore Collection',
      upsellTitle: 'Quick-add essentials',
      addQuick: '+ Add',
      subtotal: 'Subtotal',
      delivery: 'Delivery',
      freeDelivery: 'Free',
      freeDeliveryBanner: (rem) => `Add ${rem} DH more to unlock complimentary delivery.`,
      freeDeliveryUnlocked: 'Complimentary delivery unlocked.',
      total: 'Total',
      proceedCheckout: 'Proceed to Order',
      removeItem: 'Remove',
      checkoutTitle: 'Complete Your Order',
      backToCart: 'Back to bag',
      noAccountNote: 'Fast guest checkout — no account required.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Salma El Idrissi',
      phoneLabel: 'Phone / WhatsApp',
      phonePlaceholder: 'e.g. 06 12 34 56 78',
      cityLabel: 'City',
      cityPlaceholder: 'e.g. Chichaoua, Marrakech, Casablanca…',
      addressLabel: 'Delivery Address',
      addressPlaceholder: 'Neighborhood, street, building number…',
      noteLabel: 'Optional Note',
      notePlaceholder: 'Preferred delivery window or framing note…',
      paymentTitle: 'Payment Method',
      paymentCod: 'Cash on Delivery (COD)',
      paymentCodDesc: 'Pay in cash when your order arrives at your door.',
      paymentPickup: 'In-store pickup & payment in Chichaoua',
      paymentPickupDesc: 'Try on, complimentary adjustment, and pay in boutique — Avenue Ennahda.',
      confirmOrderBtn: 'Confirm Order',
      submittingOrderBtn: 'Sending order…',
      confirmationTitle: 'Order Confirmed',
      orderNumberLabel: 'Order Reference',
      confirmationBody:
        'Your order has been sent to our boutique. You may also share your summary on WhatsApp for immediate follow-up with Zayneb Bendoubaj.',
      prescriptionWhatsAppNote:
        'If you have a photo of your prescription, you can send it directly on WhatsApp using the button below.',
      confirmWhatsAppBtn: 'Send on WhatsApp',
      continueShoppingBtn: 'Back to Boutique',
      submitErrorTitle: 'Temporary connection issue',
      submitErrorBody:
        'We could not send your order automatically right now, but your bag is safe. Please try again or complete your order directly on WhatsApp.',
      fallbackWhatsAppBtn: 'Complete on WhatsApp',
    },
    news: {
      eyebrow: 'OPHTHALMOLOGY & OPTOMETRY FEED',
      title: 'Eye Health & Optometry News',
      subtitle: 'Automatically curated medical and vision-care headlines updated live.',
      readArticle: 'Read',
      refreshLabel: 'Refresh headlines',
      loadingLabel: 'Loading eye health headlines',
      emptyTitle: 'Headlines temporarily unavailable',
      emptyBody:
        'We could not load the latest vision-care articles right now. Please check your connection or try again shortly.',
      retryBtn: 'Try again',
    },
    kidsCorner: {
      eyebrow: 'JUNIOR EYE CARE • CHICHAOUA',
      title: "Kids' Vision Corner",
      subtitle:
        'Play-ready eyewear crafted for growing faces alongside gentle, attentive vision care to give parents total peace of mind.',
      imageAlt: 'Smiling child wearing modern lightweight eyeglasses — BENDOUBAJ OPTIC & OPTOMETRY Kids Vision Corner',
      points: [
        {
          title: 'Flexible & shatter-resistant frames',
          detail: 'Featherlight, hypoallergenic hinges engineered for school days and active play.',
        },
        {
          title: 'Early vision screening & eye exam',
          detail: 'Gentle, precise pediatric vision checks with Zayneb Bendoubaj from a young age.',
        },
        {
          title: 'Impact-resistant & UV / screen-shield lenses',
          detail: 'Ultra-light protective lenses guarding young eyes against impacts, sunlight, and screens.',
        },
      ],
      ctaFrames: "Browse Kids' Frames",
      ctaAppointment: "Book a Kids' Exam",
    },
    instagram: {
      title: 'On Our Instagram',
      followBtn: 'Follow on Instagram',
      prevAria: 'Previous posts',
      nextAria: 'Next posts',
      viewPostLabel: 'View on Instagram',
      reelLabel: 'Reel',
      postLabel: 'Post',
    },
    reviews: {
      eyebrow: 'TRUSTED BY FAMILIES IN CHICHAOUA',
      title: 'Client Reviews',
      badgeLabel: '5-Star Rated on Google',
      ratingAria: '5 out of 5 stars on Google',
      leaveReviewBtn: 'Leave a Google Review',
    },
    boutique: {
      eyebrow: 'The Boutique & Optometrist',
      title: 'Zayneb Bendoubaj',
      role: 'Optician & Optometrist in Chichaoua',
      bio1:
        'In the heart of Chichaoua, BENDOUBAJ OPTIC & OPTOMETRY pairs clinical optometry precision with a curated gallery of modern eyewear in a sunlit, calming space.',
      bio2:
        'Every eye is unique: from thorough vision examinations to millimeter-accurate lens centering, Zayneb Bendoubaj guides you personally toward lasting visual clarity.',
      galleryCaptions: {
        interior: 'Sunlit interior — LED shelving, round gold mirrors, and pale oak flooring',
        exam: 'Precision clinical optometry and eye exam suite',
        facade: 'BENDOUBAJ OPTIC & OPTOMETRY — Avenue Ennahda, Chichaoua',
      },
    },
    booking: {
      eyebrow: 'In-Store Visit',
      title: 'Book Appointment',
      subtitle:
        'Pick a live slot aligned with our Chichaoua opening hours and confirm instantly on WhatsApp.',
      step1: '1. Reason for visit',
      step2: '2. Date & time slot',
      step3: '3. Your details',
      morningLabel: 'Morning (09:00 – 14:00)',
      afternoonLabel: 'Afternoon (16:00 – 20:00)',
      closedLabel: 'Closed',
      saturdayNote: 'On Saturdays, the boutique is open from 09:00 to 14:00 only.',
      fullNameLabel: 'Full Name',
      phoneLabel: 'Phone / WhatsApp',
      notesLabel: 'Note (optional)',
      notesPlaceholder: 'e.g. prescription renewal or visual discomfort…',
      submitBtn: 'Confirm Appointment',
      submittingBtn: 'Sending request…',
      confirmedTitle: 'Appointment Reserved',
      confirmedBody:
        'Your appointment request has been sent to Zayneb Bendoubaj. You can also send it on WhatsApp for immediate confirmation.',
      sendWhatsAppBtn: 'Send on WhatsApp',
      newBookingBtn: 'Book another slot',
      submitErrorTitle: 'Temporary connection issue',
      submitErrorBody:
        'A temporary network error occurred. You can try again or confirm your slot directly on WhatsApp.',
      fallbackWhatsAppBtn: 'Confirm on WhatsApp',
    },
    location: {
      eyebrow: 'Visit Us in Chichaoua',
      title: 'Find the Boutique',
      addressLabel: 'Address',
      addressAr: 'شارع النهضة، بلوك 1، شيشاوة 41000، المغرب',
      addressFr: 'Avenue Ennahda, Bloc 1, Chichaoua 41000, Maroc',
      addressEn: 'Avenue Ennahda, Block 1, Chichaoua 41000, Morocco',
      hoursLabel: 'Opening Hours',
      hoursMonFri: 'Monday – Friday: 09:00 – 14:00 | 16:00 – 20:00',
      hoursSat: 'Saturday: 09:00 – 14:00',
      hoursSun: 'Sunday: Closed',
      phoneLabel: 'Phone & WhatsApp',
      directionsBtn: 'Get Directions',
      callBtn: 'Call 0708034927',
      whatsappBtn: 'Message on WhatsApp',
      whatsappFloatLabel: 'Message Zayneb Bendoubaj on WhatsApp',
      footerSlogan: 'For a clearer vision',
      footerRights: 'All rights reserved.',
    },
  },
};
