import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Camera,
  Check,
  Columns2,
  Download,
  Loader2,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import type { ColorOption, Language, Product } from '../types/store';
import { formatPriceDh } from '../utils/storeLogic';
import {
  buildTryOnWhatsAppUrl,
  computeFrameTransform,
  DEFAULT_FACE_LANDMARKS,
  DEFAULT_TRY_ON_ADJUSTMENTS,
  FACE_SHAPE_LABELS,
  getWearableProducts,
  normalizeStylistAnalysis,
  UNDERTONE_LABELS,
  type FaceLandmarks,
  type FaceShape,
  type StylistAnalysisResult,
  type TryOnAdjustments,
} from '../utils/tryOnLogic';
import { renderVirtualTryOnCanvas } from '../utils/frameRenderer';
import { ProductVisual } from './ProductVisual';
import { WhatsAppIcon } from './SocialIcons';

const SAMPLE_PORTRAIT_URL =
  '/assets/aistudio/Capture_d__cran_2026-12-22_104534_ed4586d7.png';

const SAMPLE_PORTRAIT_LANDMARKS: FaceLandmarks = {
  leftEyeX: 0.405,
  leftEyeY: 0.252,
  rightEyeX: 0.592,
  rightEyeY: 0.254,
  noseBridgeX: 0.498,
  noseBridgeY: 0.256,
  faceWidthRatio: 0.4,
};

interface VirtualTryOnModalProps {
  lang: Language;
  products: Product[];
  initialProduct?: Product | null;
  initialColor?: ColorOption | null;
  onClose: () => void;
  onConfigureLenses: (product: Product, color: ColorOption) => void;
  onBookInStoreTryOn: (
    product: Product,
    color: ColorOption,
    faceShape: FaceShape | null
  ) => void;
}

const COPY: Record<
  Language,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    closeLabel: string;
    uploadBtn: string;
    cameraBtn: string;
    sampleBtn: string;
    captureBtn: string;
    cancelCameraBtn: string;
    cameraError: string;
    privacyNote: string;
    changePhoto: string;
    downloadLook: string;
    compareBtn: string;
    beforeLabel: string;
    afterLabel: string;
    adjustBtn: string;
    resetAdjust: string;
    sizeLabel: string;
    heightLabel: string;
    horizontalLabel: string;
    tiltLabel: string;
    stylistTitle: string;
    reanalyzeBtn: string;
    analyzingText: string;
    noFaceWarning: string;
    topMatchesLabel: string;
    allFramesLabel: string;
    filterAll: string;
    filterOptical: string;
    filterSun: string;
    configureBtn: string;
    bookTryOnBtn: string;
    whatsappBtn: string;
    activeColorLabel: string;
    manualHint: string;
  }
> = {
  fr: {
    eyebrow: 'Atelier Visagiste IA · Bendoubaj Optic',
    title: 'Essayage Virtuel & Visagiste IA',
    subtitle:
      'Importez un portrait de face ou utilisez la caméra pour découvrir les 3 montures qui subliment votre visage et les essayer instantanément.',
    closeLabel: "Fermer l'atelier d'essayage virtuel",
    uploadBtn: 'Importer une photo',
    cameraBtn: 'Prendre un selfie',
    sampleBtn: 'Tester avec un portrait modèle',
    captureBtn: 'Capturer le portrait',
    cancelCameraBtn: 'Annuler',
    cameraError:
      "Impossible d'accéder à la caméra. Importez une photo ou utilisez le portrait modèle.",
    privacyNote:
      'Votre photo reste privée : analysée de manière sécurisée et jamais enregistrée.',
    changePhoto: 'Changer de photo',
    downloadLook: 'Télécharger',
    compareBtn: 'Avant / Après',
    beforeLabel: 'Original',
    afterLabel: 'Essayage',
    adjustBtn: 'Ajuster',
    resetAdjust: 'Réinitialiser',
    sizeLabel: 'Taille',
    heightLabel: 'Hauteur',
    horizontalLabel: 'Centrage',
    tiltLabel: 'Inclinaison',
    stylistTitle: 'Analyse Visagiste IA',
    reanalyzeBtn: 'Relancer',
    analyzingText: 'Analyse de votre morphologie et placement précis sur le regard…',
    noFaceWarning:
      'Visage peu visible sur cette photo. Vous pouvez ajuster la monture manuellement ou choisir un portrait de face.',
    topMatchesLabel: 'Vos 3 montures recommandées',
    allFramesLabel: 'Toute la collection essayable',
    filterAll: 'Toutes',
    filterOptical: 'Optiques',
    filterSun: 'Solaires',
    configureBtn: 'Choisir mes verres',
    bookTryOnBtn: 'Essayer en boutique',
    whatsappBtn: 'Partager sur WhatsApp',
    activeColorLabel: 'Coloris',
    manualHint:
      'Ajoutez votre portrait à gauche pour activer le styliste IA et essayer cette monture en direct.',
  },
  ar: {
    eyebrow: 'استوديو التجربة الافتراضية الذكي · بندوباج للبصريات',
    title: 'التجربة الافتراضية الذكية',
    subtitle:
      'ارفع صورة أمامية واضحة أو التقط سيلفي لتكتشف أفضل 3 إطارات تناسب ملامح وجهك وتجربها فوراً.',
    closeLabel: 'إغلاق استوديو التجربة الافتراضية',
    uploadBtn: 'رفع صورة',
    cameraBtn: 'التقاط سيلفي',
    sampleBtn: 'التجربة بصورة نموذجية',
    captureBtn: 'التقاط الصورة',
    cancelCameraBtn: 'إلغاء',
    cameraError:
      'تعذر تشغيل الكاميرا. يمكنك رفع صورة من جهازك أو استخدام الصورة النموذجية.',
    privacyNote:
      'صورتك خاصة تماماً: تُحلل بشكل آمن ولا يتم حفظها على أي خادم.',
    changePhoto: 'تغيير الصورة',
    downloadLook: 'حفظ الصورة',
    compareBtn: 'قبل / بعد',
    beforeLabel: 'الأصلية',
    afterLabel: 'مع الإطار',
    adjustBtn: 'تعديل دقيق',
    resetAdjust: 'إعادة الضبط',
    sizeLabel: 'الحجم',
    heightLabel: 'الارتفاع',
    horizontalLabel: 'التوسيط',
    tiltLabel: 'الميلان',
    stylistTitle: 'تحليل مستشار البصريات الذكي',
    reanalyzeBtn: 'إعادة التحليل',
    analyzingText: 'جارٍ تحليل شكل الوجه وتحديد موضع العينين بدقة…',
    noFaceWarning:
      'لم يتم رصد الوجه بوضوح. يمكنك ضبط موضع الإطار يدوياً أو اختيار صورة أمامية أوضح.',
    topMatchesLabel: 'أفضل 3 إطارات مناسبة لك',
    allFramesLabel: 'جميع الإطارات المتاحة للتجربة',
    filterAll: 'الكل',
    filterOptical: 'طبية',
    filterSun: 'شمسية',
    configureBtn: 'اختيار العدسات',
    bookTryOnBtn: 'تجربتها في المتجر',
    whatsappBtn: 'مشاركة عبر واتساب',
    activeColorLabel: 'اللون المختار',
    manualHint:
      'أضف صورتك في الجانب لتفعيل تحليل الذكاء الاصطناعي وتجربة هذا الإطار مباشرة على وجهك.',
  },
  en: {
    eyebrow: 'AI Optical Stylist · Bendoubaj Optic',
    title: 'Virtual Try-On & AI Stylist',
    subtitle:
      'Upload a front-facing portrait or snap a selfie to get your top 3 matched frames and try them on immediately.',
    closeLabel: 'Close virtual try-on studio',
    uploadBtn: 'Upload photo',
    cameraBtn: 'Take a selfie',
    sampleBtn: 'Try with sample portrait',
    captureBtn: 'Capture portrait',
    cancelCameraBtn: 'Cancel',
    cameraError:
      'Camera access unavailable. Upload a portrait from your device or use the sample portrait.',
    privacyNote: 'Your portrait stays private: analyzed securely and never saved.',
    changePhoto: 'Change photo',
    downloadLook: 'Download',
    compareBtn: 'Before / After',
    beforeLabel: 'Original',
    afterLabel: 'Try-On',
    adjustBtn: 'Fine-tune',
    resetAdjust: 'Reset',
    sizeLabel: 'Size',
    heightLabel: 'Height',
    horizontalLabel: 'Center',
    tiltLabel: 'Tilt',
    stylistTitle: 'AI Optical Stylist',
    reanalyzeBtn: 'Re-analyze',
    analyzingText: 'Analyzing face shape and aligning eyewear to your eyes…',
    noFaceWarning:
      'Face was hard to detect clearly. You can adjust the frame position manually or try a front-facing photo.',
    topMatchesLabel: 'Your top 3 matched frames',
    allFramesLabel: 'All try-on frames',
    filterAll: 'All',
    filterOptical: 'Optical',
    filterSun: 'Sunglasses',
    configureBtn: 'Configure lenses',
    bookTryOnBtn: 'Book in-store try-on',
    whatsappBtn: 'Share on WhatsApp',
    activeColorLabel: 'Colorway',
    manualHint:
      'Add a portrait on the left to unlock AI face-shape matching and preview this frame live.',
  },
};

/**
 * Downscales an uploaded or captured image cleanly to max 1024px JPEG
 * for fast Gemini Vision analysis and razor-sharp canvas rendering.
 */
async function preparePortraitPayload(
  source: HTMLImageElement | HTMLVideoElement
): Promise<{ dataUrl: string; base64: string; mimeType: 'image/jpeg'; width: number; height: number }> {
  const srcW =
    source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const srcH =
    source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;

  // Center-crop wide landscape images/feeds into a balanced 4:5 editorial portrait frame
  let cropX = 0;
  const cropY = 0;
  let cropW = srcW || 1;
  const cropH = srcH || 1;

  if (cropW / cropH > 1.25) {
    cropW = Math.max(1, Math.round(cropH * 0.82));
    cropX = Math.max(0, Math.round((srcW - cropW) / 2));
  }

  const maxDim = 1024;
  const ratio = Math.min(1, maxDim / Math.max(cropW, cropH));
  const targetW = Math.max(1, Math.round(cropW * ratio));
  const targetH = Math.max(1, Math.round(cropH * ratio));

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = targetW;
  tempCanvas.height = targetH;
  const ctx = tempCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  if (source instanceof HTMLVideoElement) {
    // Mirror front camera naturally like a boutique mirror
    ctx.translate(targetW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);

  const dataUrl = tempCanvas.toDataURL('image/jpeg', 0.9);
  const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
  return { dataUrl, base64, mimeType: 'image/jpeg', width: targetW, height: targetH };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load portrait image'));
    img.src = src;
  });
}

export const VirtualTryOnModal: React.FC<VirtualTryOnModalProps> = ({
  lang,
  products,
  initialProduct,
  initialColor,
  onClose,
  onConfigureLenses,
  onBookInStoreTryOn,
}) => {
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const wearableProducts = useMemo(() => getWearableProducts(products), [products]);
  const initialActiveProduct = useMemo(() => {
    if (
      initialProduct &&
      wearableProducts.some((p) => p.id === initialProduct.id)
    ) {
      return initialProduct;
    }
    return wearableProducts[0];
  }, [initialProduct, wearableProducts]);

  const [activeProduct, setActiveProduct] = useState<Product>(initialActiveProduct);
  const [activeColor, setActiveColor] = useState<ColorOption>(
    initialColor &&
      initialActiveProduct.colors.some((c) => c.id === initialColor.id)
      ? initialColor
      : initialActiveProduct.colors[0]
  );

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'optical' | 'sunglasses'>(
    'all'
  );
  const [portraitImg, setPortraitImg] = useState<HTMLImageElement | null>(null);
  const [portraitPayload, setPortraitPayload] = useState<{
    base64: string;
    mimeType: 'image/jpeg';
  } | null>(null);

  const [landmarks, setLandmarks] = useState<FaceLandmarks>(DEFAULT_FACE_LANDMARKS);
  const [adjustments, setAdjustments] = useState<TryOnAdjustments>(
    DEFAULT_TRY_ON_ADJUSTMENTS
  );
  const [showAdjustments, setShowAdjustments] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [splitPercent, setSplitPercent] = useState(50);

  const [analysis, setAnalysis] = useState<StylistAnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Camera capture state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeAbortRef = useRef<AbortController | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopCamera();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopCamera();
      activeAbortRef.current?.abort();
    };
  }, [onClose, stopCamera]);

  // Attach live stream to video element when camera activates
  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {
        // autoplay handled silently
      });
    }
  }, [cameraActive]);

  // Re-render virtual try-on canvas whenever portrait, frame, color, landmarks, or split change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !portraitImg) return;

    canvas.width = portraitImg.naturalWidth || 720;
    canvas.height = portraitImg.naturalHeight || 900;

    const transform = computeFrameTransform(
      landmarks,
      canvas.width,
      canvas.height,
      adjustments
    );

    renderVirtualTryOnCanvas(canvas, portraitImg, {
      product: activeProduct,
      color: activeColor,
      transform,
      splitPercent: compareMode ? splitPercent : undefined,
    });
  }, [portraitImg, activeProduct, activeColor, landmarks, adjustments, compareMode, splitPercent]);

  const runStylistAnalysis = useCallback(
    async (
      payload: { base64: string; mimeType: 'image/jpeg' },
      preferredCategory: 'all' | 'optical' | 'sunglasses',
      autoSelectTopFrame: boolean
    ) => {
      activeAbortRef.current?.abort();
      const controller = new AbortController();
      activeAbortRef.current = controller;

      setAnalyzing(true);
      setAnalysisError(null);

      try {
        const res = await fetch('/api/stylist-analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            imageBase64: payload.base64,
            mimeType: payload.mimeType,
            lang,
            preferredCategory,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          analysis?: unknown;
          error?: string;
        };

        if (!res.ok || !data.ok || !data.analysis) {
          throw new Error(
            data.error ||
              (lang === 'ar'
                ? 'تعذر تحليل الصورة حالياً. يمكنك الاستمرار في التجربة اليدوية.'
                : lang === 'en'
                  ? 'Unable to run AI analysis right now. You can still try frames manually.'
                  : "Impossible d'analyser la photo pour le moment. Vous pouvez continuer l'essayage manuellement.")
          );
        }

        const normalized = normalizeStylistAnalysis(data.analysis, wearableProducts);
        setAnalysis(normalized);

        if (normalized.faceDetected) {
          setLandmarks(normalized.landmarks);
          setAdjustments(DEFAULT_TRY_ON_ADJUSTMENTS);
        }

        if (autoSelectTopFrame && normalized.recommendations.length > 0) {
          const top = normalized.recommendations[0];
          const matched = wearableProducts.find((p) => p.id === top.productId);
          if (matched) {
            setActiveProduct(matched);
            const matchedColor =
              matched.colors.find((c) => c.id === top.colorId) ?? matched.colors[0];
            setActiveColor(matchedColor);
          }
        }
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'Analysis failed';
        setAnalysisError(msg);
      } finally {
        if (!controller.signal.aborted) {
          setAnalyzing(false);
        }
      }
    },
    [lang, wearableProducts]
  );

  const loadPortraitAndAnalyze = useCallback(
    async (
      source: HTMLImageElement | HTMLVideoElement,
      fallbackLandmarks: FaceLandmarks,
      autoSelectTopFrame: boolean
    ) => {
      const prepared = await preparePortraitPayload(source);
      const loadedImg = await loadImageElement(prepared.dataUrl);
      setPortraitImg(loadedImg);
      setPortraitPayload({ base64: prepared.base64, mimeType: prepared.mimeType });
      setLandmarks(fallbackLandmarks);
      setAdjustments(DEFAULT_TRY_ON_ADJUSTMENTS);
      setAnalysis(null);
      setAnalysisError(null);

      await runStylistAnalysis(
        { base64: prepared.base64, mimeType: prepared.mimeType },
        categoryFilter,
        autoSelectTopFrame
      );
    },
    [categoryFilter, runStylistAnalysis]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setCameraError(null);

    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await loadImageElement(objectUrl);
      // Keep user's pre-selected frame if opened from a specific product card; otherwise pick top AI match
      await loadPortraitAndAnalyze(img, DEFAULT_FACE_LANDMARKS, !initialProduct);
    } catch {
      setAnalysisError(
        lang === 'ar'
          ? 'تعذر قراءة ملف الصورة. يرجى اختيار صورة JPG أو PNG.'
          : lang === 'en'
            ? 'Could not read image file. Please choose a valid JPG or PNG.'
            : 'Impossible de lire cette image. Choisissez un fichier JPG ou PNG.'
      );
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleUseSamplePortrait = async () => {
    setCameraError(null);
    stopCamera();
    try {
      const img = await loadImageElement(SAMPLE_PORTRAIT_URL);
      await loadPortraitAndAnalyze(img, SAMPLE_PORTRAIT_LANDMARKS, !initialProduct);
    } catch {
      setAnalysisError(
        lang === 'ar'
          ? 'تعذر تحميل الصورة النموذجية.'
          : lang === 'en'
            ? 'Could not load the sample portrait.'
            : 'Impossible de charger le portrait modèle.'
      );
    }
  };

  const handleStartCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(t.cameraError);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1200 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch {
      setCameraError(t.cameraError);
    }
  };

  const handleCaptureFromCamera = async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    try {
      await loadPortraitAndAnalyze(video, DEFAULT_FACE_LANDMARKS, !initialProduct);
    } finally {
      stopCamera();
    }
  };

  const handleDownloadLook = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `bendoubaj-tryon-${activeProduct.sku.toLowerCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const filteredCatalog = useMemo(() => {
    if (categoryFilter === 'all') return wearableProducts;
    return wearableProducts.filter((p) => p.category === categoryFilter);
  }, [categoryFilter, wearableProducts]);

  const activeRecommendationNote = useMemo(() => {
    return analysis?.recommendations.find((r) => r.productId === activeProduct.id)?.reason;
  }, [analysis, activeProduct.id]);

  const whatsappUrl = useMemo(
    () =>
      buildTryOnWhatsAppUrl({
        product: activeProduct,
        color: activeColor,
        faceShape: analysis?.faceShape ?? null,
        stylistNote: activeRecommendationNote,
        lang,
      }),
    [activeProduct, activeColor, analysis?.faceShape, activeRecommendationNote, lang]
  );

  const selectFrame = (product: Product, preferredColorId?: string) => {
    setActiveProduct(product);
    const nextColor =
      (preferredColorId
        ? product.colors.find((c) => c.id === preferredColorId)
        : undefined) ??
      product.colors.find((c) => c.id === activeColor.id) ??
      product.colors[0];
    setActiveColor(nextColor);
  };

  return (
    <div
      className="fixed inset-0 z-[1200] bg-[#14171A]/45 backdrop-blur-[3px] flex items-center justify-center p-0 sm:p-4 lg:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tryon-modal-title"
      dir={isRtl ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopCamera();
          onClose();
        }
      }}
    >
      <div className="w-full h-full sm:h-auto sm:max-h-[92vh] lg:h-[88vh] lg:max-h-[820px] max-w-[1160px] bg-white sm:rounded-[22px] border border-[#E6E4DF] shadow-luxury flex flex-col overflow-hidden">
        {/* Clean Editorial Header */}
        <div className="px-5 sm:px-7 py-3.5 sm:py-4 border-b border-[#E6E4DF] flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#C5A56A] truncate">
              {t.eyebrow}
            </p>
            <h2
              id="tryon-modal-title"
              className="mt-0.5 font-display text-[20px] sm:text-[26px] font-medium text-[#14171A] leading-snug"
            >
              {t.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label={t.closeLabel}
            className="w-10 h-10 rounded-full border border-[#E6E4DF] hover:bg-[#F7F6F2] text-[#14171A] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        {/* Main 2-Column Interactive Studio Body */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT STAGE: Portrait / Live Camera / Virtual Try-On Canvas */}
          <div className="lg:col-span-6 lg:h-full lg:overflow-y-auto bg-[#F7F6F2] border-b lg:border-b-0 lg:border-e border-[#E6E4DF] p-5 sm:p-6 flex flex-col justify-center gap-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
              aria-label={t.uploadBtn}
            />

            {cameraActive ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <div className="relative w-full max-w-[440px] aspect-[4/5] rounded-[16px] overflow-hidden bg-[#14171A] border border-[#E6E4DF]">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover -scale-x-100"
                  />
                  {/* Subtle optical face-alignment guide */}
                  <div
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <div className="w-[54%] h-[62%] rounded-[50%] border border-dashed border-white/65" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCaptureFromCamera}
                    className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" strokeWidth={1.6} />
                    <span>{t.captureBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#E6E4DF] bg-white hover:border-[#14171A] text-[#14171A] text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.cancelCameraBtn}
                  </button>
                </div>
              </div>
            ) : !portraitImg ? (
              /* Clean Empty Portrait Upload / Sample Prompt */
              <div className="flex-1 flex flex-col items-center justify-center text-center py-6 sm:py-10 px-3">
                <div className="w-16 h-16 rounded-full bg-white border border-[#E6E4DF] text-[#0F8B80] flex items-center justify-center">
                  <UserRound className="w-7 h-7" strokeWidth={1.4} />
                </div>

                <p className="mt-5 text-[15px] text-[#14171A] font-medium max-w-[38ch] leading-relaxed">
                  {t.subtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full max-w-[400px]">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[46px] flex-1 min-w-[165px] px-5 py-2.5 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    <span>{t.uploadBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="min-h-[46px] flex-1 min-w-[165px] px-5 py-2.5 rounded-full bg-white border border-[#E6E4DF] hover:border-[#0F8B80] text-[#14171A] text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    <span>{t.cameraBtn}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleUseSamplePortrait}
                  className="mt-4 min-h-[40px] px-4 py-2 text-[13px] font-medium text-[#0B6E65] hover:text-[#14171A] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {t.sampleBtn}
                </button>

                {cameraError && (
                  <p
                    role="alert"
                    className="mt-4 text-[12.5px] text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-[12px] px-3.5 py-2 max-w-[380px]"
                  >
                    {cameraError}
                  </p>
                )}

                <p className="mt-6 text-[12px] text-[#5A626A] max-w-[40ch]">
                  {t.privacyNote}
                </p>
              </div>
            ) : (
              /* Active Try-On Canvas Preview */
              <div className="flex flex-col gap-3.5 w-full">
                <div className="relative w-full max-w-[420px] mx-auto rounded-[16px] overflow-hidden bg-[#14171A] border border-[#E6E4DF]">
                  <canvas
                    ref={canvasRef}
                    data-testid="try-on-canvas"
                    className="block w-full h-auto max-h-[52vh] lg:max-h-[58vh] object-contain mx-auto"
                  />

                  {/* Before / After visual hairline divider */}
                  {compareMode && (
                    <>
                      <div
                        className="pointer-events-none absolute inset-y-0 w-px bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.45)]"
                        style={{ left: `${splitPercent}%` }}
                        aria-hidden="true"
                      />
                      <span className="pointer-events-none absolute top-3 left-3 text-[11px] font-medium text-white bg-black/55 backdrop-blur-xs px-2.5 py-1 rounded-md">
                        {t.beforeLabel}
                      </span>
                      <span className="pointer-events-none absolute top-3 right-3 text-[11px] font-medium text-white bg-black/55 backdrop-blur-xs px-2.5 py-1 rounded-md">
                        {t.afterLabel}
                      </span>
                    </>
                  )}

                  {analyzing && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center text-center px-6 text-white">
                      <Loader2 className="w-7 h-7 animate-spin text-[#C5A56A]" strokeWidth={1.7} />
                      <p className="mt-3 text-[13.5px] font-medium max-w-[28ch]">
                        {t.analyzingText}
                      </p>
                    </div>
                  )}
                </div>

                {/* Before / After Interactive Slider */}
                {compareMode && (
                  <div className="max-w-[460px] w-full mx-auto px-1">
                    <input
                      type="range"
                      min={10}
                      max={90}
                      value={splitPercent}
                      onChange={(e) => setSplitPercent(Number(e.target.value))}
                      aria-label={t.compareBtn}
                      className="w-full accent-[#0F8B80] cursor-pointer"
                    />
                  </div>
                )}

                {/* Compact Canvas Toolbar */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCompareMode((prev) => !prev)}
                    aria-pressed={compareMode}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      compareMode
                        ? 'bg-[#0F8B80] border-[#0F8B80] text-white'
                        : 'bg-white border-[#E6E4DF] text-[#14171A] hover:border-[#0F8B80]'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{t.compareBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAdjustments((prev) => !prev)}
                    aria-expanded={showAdjustments}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      showAdjustments
                        ? 'bg-[#14171A] border-[#14171A] text-white'
                        : 'bg-white border-[#E6E4DF] text-[#14171A] hover:border-[#0F8B80]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{t.adjustBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadLook}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E6E4DF] bg-white hover:border-[#0F8B80] text-[#14171A] text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{t.downloadLook}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#E6E4DF] bg-white hover:border-[#0F8B80] text-[#5A626A] hover:text-[#14171A] text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{t.changePhoto}</span>
                  </button>
                </div>

                {/* Collapsible Millimeter Fit Micro-Adjustments */}
                {showAdjustments && (
                  <div className="max-w-[460px] w-full mx-auto rounded-[14px] bg-white border border-[#E6E4DF] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold text-[#14171A]">
                        {t.adjustBtn}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAdjustments(DEFAULT_TRY_ON_ADJUSTMENTS)}
                        className="text-[12px] font-medium text-[#0B6E65] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" strokeWidth={1.6} />
                        <span>{t.resetAdjust}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[12px] text-[#5A626A]">
                      <label className="space-y-1">
                        <span className="flex justify-between">
                          <span>{t.sizeLabel}</span>
                          <span className="tabular-price">{Math.round(adjustments.scale * 100)}%</span>
                        </span>
                        <input
                          type="range"
                          min={0.75}
                          max={1.3}
                          step={0.01}
                          value={adjustments.scale}
                          onChange={(e) =>
                            setAdjustments((prev) => ({
                              ...prev,
                              scale: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-[#0F8B80]"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="flex justify-between">
                          <span>{t.heightLabel}</span>
                          <span className="tabular-price">{Math.round(adjustments.offsetY * 100)}</span>
                        </span>
                        <input
                          type="range"
                          min={-0.35}
                          max={0.35}
                          step={0.01}
                          value={adjustments.offsetY}
                          onChange={(e) =>
                            setAdjustments((prev) => ({
                              ...prev,
                              offsetY: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-[#0F8B80]"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="flex justify-between">
                          <span>{t.horizontalLabel}</span>
                          <span className="tabular-price">{Math.round(adjustments.offsetX * 100)}</span>
                        </span>
                        <input
                          type="range"
                          min={-0.2}
                          max={0.2}
                          step={0.01}
                          value={adjustments.offsetX}
                          onChange={(e) =>
                            setAdjustments((prev) => ({
                              ...prev,
                              offsetX: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-[#0F8B80]"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="flex justify-between">
                          <span>{t.tiltLabel}</span>
                          <span className="tabular-price">{adjustments.tiltDeg}°</span>
                        </span>
                        <input
                          type="range"
                          min={-12}
                          max={12}
                          step={1}
                          value={adjustments.tiltDeg}
                          onChange={(e) =>
                            setAdjustments((prev) => ({
                              ...prev,
                              tiltDeg: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-[#0F8B80]"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: AI Visagist Recommendations + Frame Switcher + Pinned 3 Conversion CTAs */}
          <div className="lg:col-span-6 lg:h-full flex flex-col lg:overflow-hidden bg-white">
            <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Active Frame Details & Color Swatches */}
              <div className="pb-4 border-b border-[#E6E4DF] flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[12px] text-[#5A626A] font-medium">
                    {activeProduct.sku} · {activeProduct.material[lang]}
                  </p>
                  <h3 className="mt-1 font-display text-[24px] font-medium text-[#14171A] leading-tight">
                    {activeProduct.name[lang]}
                  </h3>

                  <div className="mt-2.5 flex items-center gap-2.5">
                    <span className="text-[12px] text-[#5A626A]">
                      {t.activeColorLabel} :{' '}
                      <strong className="font-medium text-[#14171A]">
                        {activeColor.name[lang]}
                      </strong>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {activeProduct.colors.map((c) => {
                        const selected = c.id === activeColor.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setActiveColor(c)}
                            aria-label={`${activeProduct.name[lang]} — ${c.name[lang]}`}
                            aria-pressed={selected}
                            className={`p-0.5 rounded-full cursor-pointer transition-all ${
                              selected
                                ? 'ring-1 ring-[#0F8B80] ring-offset-1 ring-offset-white'
                                : 'opacity-75 hover:opacity-100'
                            }`}
                          >
                            <span
                              className="block w-4 h-4 rounded-full border border-black/15"
                              style={{ backgroundColor: c.hex }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <p className="text-[18px] font-semibold text-[#14171A] tabular-price whitespace-nowrap shrink-0">
                  {formatPriceDh(activeProduct.priceDh, lang)}
                </p>
              </div>

              {/* AI Stylist Analysis Result / Status */}
              {analysisError && (
                <div
                  role="alert"
                  className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] p-3.5 flex items-start gap-2.5 text-[12.5px] text-[#991B1B]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" strokeWidth={1.6} />
                  <div className="flex-1">
                    <p>{analysisError}</p>
                    {portraitPayload && (
                      <button
                        type="button"
                        onClick={() =>
                          runStylistAnalysis(portraitPayload, categoryFilter, false)
                        }
                        className="mt-1.5 font-semibold underline underline-offset-4 cursor-pointer"
                      >
                        {t.reanalyzeBtn}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {analysis ? (
                <div
                  data-testid="ai-stylist-profile"
                  className="rounded-[14px] bg-[#F7F6F2] border border-[#E6E4DF] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-[#0B6E65]">
                      <Sparkles className="w-3.5 h-3.5 text-[#C5A56A]" strokeWidth={1.6} />
                      <span>{FACE_SHAPE_LABELS[analysis.faceShape][lang]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{UNDERTONE_LABELS[analysis.skinUndertone][lang]}</span>
                    </div>

                    {portraitPayload && (
                      <button
                        type="button"
                        disabled={analyzing}
                        onClick={() =>
                          runStylistAnalysis(portraitPayload, categoryFilter, true)
                        }
                        className="text-[12px] font-medium text-[#5A626A] hover:text-[#0F8B80] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw
                          className={`w-3 h-3 ${analyzing ? 'animate-spin' : ''}`}
                          strokeWidth={1.6}
                        />
                        <span>{t.reanalyzeBtn}</span>
                      </button>
                    )}
                  </div>

                  {!analysis.faceDetected && (
                    <p className="text-[12.5px] text-[#92400E]">{t.noFaceWarning}</p>
                  )}

                  {analysis.stylistHeadline && (
                    <p className="font-display text-[20px] font-medium text-[#14171A] leading-snug">
                      {analysis.stylistHeadline}
                    </p>
                  )}
                  {analysis.stylistSummary && (
                    <p className="text-[13px] text-[#5A626A] leading-relaxed">
                      {analysis.stylistSummary}
                    </p>
                  )}

                  {/* Top 3 AI Catalog Matches */}
                  <div className="pt-2 border-t border-[#E6E4DF] space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5A626A]">
                      {t.topMatchesLabel}
                    </p>
                    <div className="space-y-2">
                      {analysis.recommendations.map((rec, idx) => {
                        const prod = wearableProducts.find((p) => p.id === rec.productId);
                        if (!prod) return null;
                        const isSelected = activeProduct.id === prod.id;
                        const recColor =
                          prod.colors.find((c) => c.id === rec.colorId) ?? prod.colors[0];

                        return (
                          <button
                            key={rec.productId}
                            type="button"
                            onClick={() => selectFrame(prod, recColor.id)}
                            className={`w-full text-start p-3 rounded-[12px] border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                              isSelected
                                ? 'bg-white border-[#0F8B80]'
                                : 'bg-white/75 border-[#E6E4DF] hover:border-[#0F8B80]/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-semibold text-[#14171A] flex items-center gap-1.5">
                                <span className="text-[#C5A56A] tabular-price">
                                  0{idx + 1}.
                                </span>
                                <span className="truncate">{prod.name[lang]}</span>
                              </p>
                              <p className="mt-0.5 text-[12px] text-[#5A626A] leading-snug">
                                {rec.reason}
                              </p>
                            </div>

                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className="text-[12.5px] font-semibold text-[#14171A] tabular-price">
                                {formatPriceDh(prod.priceDh, lang)}
                              </span>
                              {isSelected && (
                                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#0F8B80]">
                                  <Check className="w-3 h-3" strokeWidth={2} />
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                !portraitImg && (
                  <p className="text-[13.5px] text-[#5A626A] bg-[#F7F6F2] rounded-[12px] px-4 py-3 border border-[#E6E4DF]">
                    {t.manualHint}
                  </p>
                )
              )}

              {/* Full Wearable Catalog Quick Switcher */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12px] font-semibold text-[#14171A]">
                    {t.allFramesLabel}
                  </p>
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#F7F6F2] border border-[#E6E4DF]">
                    {(
                      [
                        ['all', t.filterAll],
                        ['optical', t.filterOptical],
                        ['sunglasses', t.filterSun],
                      ] as const
                    ).map(([cat, label]) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          categoryFilter === cat
                            ? 'bg-white text-[#14171A] shadow-xs'
                            : 'text-[#5A626A] hover:text-[#14171A]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 max-h-[210px] overflow-y-auto pe-1">
                  {filteredCatalog.map((prod) => {
                    const selected = prod.id === activeProduct.id;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => selectFrame(prod)}
                        aria-pressed={selected}
                        className={`rounded-[12px] border p-2 text-start transition-colors cursor-pointer flex flex-col gap-1.5 ${
                          selected
                            ? 'border-[#0F8B80] bg-[#E8F6F4]/55'
                            : 'border-[#E6E4DF] bg-[#F7F6F2] hover:border-[#0F8B80]/60'
                        }`}
                      >
                        <div className="w-full aspect-[4/3] rounded-[8px] overflow-hidden bg-white">
                          <ProductVisual
                            product={prod}
                            color={prod.colors[0]}
                            alt={prod.name[lang]}
                            className="h-full"
                          />
                        </div>
                        <p className="text-[11.5px] font-semibold text-[#14171A] leading-tight truncate">
                          {prod.name[lang]}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Pinned 3 Clear Conversion Actions (Configure Lenses / Book In-Store Try-On / WhatsApp) */}
            <div className="shrink-0 px-5 sm:px-6 py-4 border-t border-[#E6E4DF] bg-white space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onConfigureLenses(activeProduct, activeColor);
                }}
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14.5px] font-medium transition-colors cursor-pointer"
              >
                {t.configureBtn} · {formatPriceDh(activeProduct.priceDh, lang)}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    onBookInStoreTryOn(
                      activeProduct,
                      activeColor,
                      analysis?.faceShape ?? null
                    );
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-full border border-[#E6E4DF] bg-white hover:border-[#0F8B80] text-[#14171A] text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4 text-[#0F8B80] shrink-0" strokeWidth={1.6} />
                  <span>{t.bookTryOnBtn}</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2.5 rounded-full border border-[#0F8B80]/35 bg-[#E8F6F4] hover:bg-[#0F8B80] text-[#0B6E65] hover:text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.whatsappBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
