import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, FileText, ShoppingBag, Upload, X } from 'lucide-react';
import type {
  CartItem,
  ColorOption,
  Language,
  LensChoice,
  PrescriptionLensType,
  Product,
} from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import {
  calculateConfiguredUnitPrice,
  formatPriceDh,
  NON_PRESCRIPTION_BLUE_LIGHT_PRICE_DH,
  PRESCRIPTION_LENS_OPTIONS,
  sanitizeFileName,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface LensConfiguratorModalProps {
  lang: Language;
  product: Product;
  initialColor: ColorOption;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export const LensConfiguratorModal: React.FC<LensConfiguratorModalProps> = ({
  lang,
  product,
  initialColor,
  onClose,
  onAddToCart,
}) => {
  const t = TRANSLATIONS[lang].configurator;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedColor, setSelectedColor] = useState<ColorOption>(initialColor);
  const [lensChoice, setLensChoice] = useState<LensChoice>('non_prescription_blue');
  const [prescriptionLensType, setPrescriptionLensType] =
    useState<PrescriptionLensType>('single_vision');
  const [prescriptionFileName, setPrescriptionFileName] = useState<string>('');
  const [prescriptionPreviewUrl, setPrescriptionPreviewUrl] = useState<string>('');
  const [wantsInStoreExam, setWantsInStoreExam] = useState<boolean>(false);
  const [step2Error, setStep2Error] = useState<string>('');

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Revoke object URL on cleanup
  useEffect(() => {
    return () => {
      if (prescriptionPreviewUrl) URL.revokeObjectURL(prescriptionPreviewUrl);
    };
  }, [prescriptionPreviewUrl]);

  const pricing = calculateConfiguredUnitPrice(
    product.priceDh,
    lensChoice,
    lensChoice === 'prescription' ? prescriptionLensType : undefined
  );

  const selectedPrescriptionOption = PRESCRIPTION_LENS_OPTIONS.find(
    (opt) => opt.id === prescriptionLensType
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
    const maxBytes = 10 * 1024 * 1024;
    if (!allowedTypes.has(file.type) || file.size > maxBytes) {
      setStep2Error(
        lang === 'ar'
          ? 'يرجى اختيار ملف JPG أو PNG أو WebP أو PDF بحجم أقل من 10 ميغابايت.'
          : lang === 'en'
            ? 'Please select a JPG, PNG, WebP, or PDF file under 10 MB.'
            : 'Veuillez choisir un fichier JPG, PNG, WebP ou PDF de moins de 10 Mo.'
      );
      e.target.value = '';
      return;
    }

    const cleanName = sanitizeFileName(file.name) || 'ordonnance';
    setPrescriptionFileName(cleanName);
    setStep2Error('');
    if (file.type.startsWith('image/')) {
      if (prescriptionPreviewUrl) URL.revokeObjectURL(prescriptionPreviewUrl);
      setPrescriptionPreviewUrl(URL.createObjectURL(file));
    } else {
      setPrescriptionPreviewUrl('');
    }
  };

  const handleNextStep = () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    if (step === 2) {
      if (lensChoice === 'prescription' && !prescriptionFileName && !wantsInStoreExam) {
        setStep2Error(t.prescriptionRequiredHint);
        return;
      }
      setStep2Error('');
      setStep(3);
    }
  };

  const handleAdd = () => {
    const uniqueKey = [
      product.id,
      selectedColor.id,
      lensChoice,
      lensChoice === 'prescription' ? prescriptionLensType : 'none',
      wantsInStoreExam ? 'exam' : prescriptionFileName || 'no-rx',
    ].join('__');

    onAddToCart({
      cartItemId: uniqueKey,
      productId: product.id,
      productName: product.name,
      category: product.category,
      selectedColor,
      basePriceDh: pricing.basePriceDh,
      lensPriceDh: pricing.lensPriceDh,
      unitPriceDh: pricing.unitPriceDh,
      quantity: 1,
      lensChoice,
      prescriptionLensType: lensChoice === 'prescription' ? prescriptionLensType : undefined,
      prescriptionFileName:
        lensChoice === 'prescription' && prescriptionFileName ? prescriptionFileName : undefined,
      wantsInStoreExam: lensChoice === 'prescription' ? wantsInStoreExam : false,
      visualKind: product.visualKind,
      imageUrl: product.imageUrl,
    });
  };

  const stepLabels = [t.step1Label, t.step2Label, t.step3Label];
  const progressPercent = step === 1 ? '33.33%' : step === 2 ? '66.66%' : '100%';

  return (
    <div
      className="fixed inset-0 z-[1100] flex justify-end bg-[#14171A]/35 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="configurator-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* 440px Desktop / Full-Screen Mobile Slide-Over Drawer (RTL-Aware) */}
      <aside className="w-full sm:w-[440px] bg-white h-full flex flex-col border-s border-[#E6E4DF] shadow-luxury animate-slide-in-end">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#E6E4DF] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#8C949C]">
              {t.title}
            </p>
            <h2
              id="configurator-modal-title"
              className="mt-0.5 text-[17px] font-semibold text-[#14171A] truncate"
            >
              {product.name[lang]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le configurateur"
            className="w-10 h-10 rounded-full border border-[#E6E4DF] hover:bg-[#F7F6F2] text-[#14171A] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Discreet 3-Step Progress Bar */}
        <div className="bg-[#F7F6F2] border-b border-[#E6E4DF]">
          <div className="h-[2px] w-full bg-[#E6E4DF]">
            <div
              className="h-full bg-[#0F8B80] transition-all duration-300 ease-out"
              style={{ width: progressPercent }}
            />
          </div>
          <div className="px-6 py-3 grid grid-cols-3 gap-2">
            {stepLabels.map((label, idx) => {
              const stepNum = (idx + 1) as 1 | 2 | 3;
              const active = step === stepNum;
              const completed = step > stepNum;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (stepNum <= step) setStep(stepNum);
                  }}
                  disabled={stepNum > step}
                  className={`py-1.5 px-2 rounded-full text-[12px] font-medium text-center transition-colors whitespace-nowrap truncate ${
                    active
                      ? 'bg-[#0F8B80] text-white'
                      : completed
                        ? 'bg-[#E8F6F4] text-[#0B6E65] cursor-pointer'
                        : 'text-[#8C949C]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Step Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Compact Alabaster Frame Preview + Color Finishes */}
          <div className="rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] p-4 flex items-center gap-4">
            <div className="w-24 shrink-0 rounded-[12px] overflow-hidden border border-[#E6E4DF] bg-white">
              <ProductVisual
                product={product}
                color={selectedColor}
                alt={product.name[lang]}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] text-[#8C949C]">{t.chooseColor}</p>
              <p className="text-[13px] font-medium text-[#14171A] truncate">
                {selectedColor.name[lang]}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {product.colors.map((c) => {
                  const active = c.id === selectedColor.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      aria-label={c.name[lang]}
                      aria-pressed={active}
                      title={c.name[lang]}
                      className={`p-1 rounded-full transition-all cursor-pointer ${
                        active ? 'ring-1 ring-[#0F8B80] bg-[#E8F6F4]' : 'hover:bg-white'
                      }`}
                    >
                      <span
                        className="block w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-3.5">
              <h3 className="text-[15px] font-semibold text-[#14171A]">{t.chooseLensTitle}</h3>

              {/* Option A: Frame only */}
              <button
                type="button"
                onClick={() => setLensChoice('frame_only')}
                className={`w-full text-start p-5 rounded-[16px] border transition-colors duration-200 cursor-pointer ${
                  lensChoice === 'frame_only'
                    ? 'border-[#0F8B80] bg-[#E8F6F4]/60'
                    : 'border-[#E6E4DF] bg-white hover:bg-[#F7F6F2]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-semibold text-[#14171A]">{t.frameOnlyTitle}</p>
                    <p className="mt-1 text-[13px] text-[#5A626A] leading-relaxed">
                      {t.frameOnlyDesc}
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#0B6E65] whitespace-nowrap shrink-0 tabular-price">
                    + 0 DH
                  </span>
                </div>
              </button>

              {/* Option B: Non-prescription blue-light */}
              <button
                type="button"
                onClick={() => setLensChoice('non_prescription_blue')}
                className={`w-full text-start p-5 rounded-[16px] border transition-colors duration-200 cursor-pointer ${
                  lensChoice === 'non_prescription_blue'
                    ? 'border-[#0F8B80] bg-[#E8F6F4]/60'
                    : 'border-[#E6E4DF] bg-white hover:bg-[#F7F6F2]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-semibold text-[#14171A]">{t.blueLightTitle}</p>
                    <p className="mt-1 text-[13px] text-[#5A626A] leading-relaxed">
                      {t.blueLightDesc}
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#0B6E65] whitespace-nowrap shrink-0 tabular-price">
                    + {formatPriceDh(NON_PRESCRIPTION_BLUE_LIGHT_PRICE_DH, lang)}
                  </span>
                </div>
              </button>

              {/* Option C: With prescription */}
              <div
                className={`rounded-[16px] border transition-colors duration-200 ${
                  lensChoice === 'prescription'
                    ? 'border-[#0F8B80] bg-[#E8F6F4]/40'
                    : 'border-[#E6E4DF] bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLensChoice('prescription')}
                  className="w-full text-start p-5 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[14px] font-semibold text-[#14171A]">
                        {t.prescriptionTitle}
                      </p>
                      <p className="mt-1 text-[13px] text-[#5A626A] leading-relaxed">
                        {t.prescriptionDesc}
                      </p>
                    </div>
                    <span className="text-[12px] font-semibold text-[#0B6E65] whitespace-nowrap shrink-0 tabular-price">
                      + {formatPriceDh(350, lang)} – {formatPriceDh(1150, lang)}
                    </span>
                  </div>
                </button>

                {lensChoice === 'prescription' && (
                  <div className="px-4 pb-4 space-y-2 border-t border-[#E6E4DF] pt-3">
                    {PRESCRIPTION_LENS_OPTIONS.map((opt) => {
                      const active = prescriptionLensType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPrescriptionLensType(opt.id)}
                          className={`w-full text-start p-3.5 rounded-[12px] border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                            active
                              ? 'border-[#0F8B80] bg-white'
                              : 'border-[#E6E4DF] bg-white/70 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                active
                                  ? 'border-[#0F8B80] bg-[#0F8B80] text-white'
                                  : 'border-[#8C949C]'
                              }`}
                            >
                              {active && <Check className="w-2.5 h-2.5" strokeWidth={2.5} />}
                            </span>
                            <div>
                              <p className="text-[13px] font-semibold text-[#14171A]">
                                {opt.label[lang]}
                              </p>
                              <p className="mt-0.5 text-[12px] text-[#5A626A] leading-relaxed">
                                {opt.description[lang]}
                              </p>
                            </div>
                          </div>
                          <span className="text-[12px] font-semibold text-[#0B6E65] whitespace-nowrap shrink-0 tabular-price">
                            + {formatPriceDh(opt.priceDh, lang)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-[15px] font-semibold text-[#14171A]">
                  {t.prescriptionStepTitle}
                </h3>
                <p className="mt-1 text-[13px] text-[#5A626A] leading-relaxed">
                  {t.prescriptionStepSubtitle}
                </p>
              </div>

              {lensChoice !== 'prescription' ? (
                <div className="p-5 rounded-[16px] bg-[#E8F6F4] border border-[#0F8B80]/20 text-[14px] text-[#0B6E65] flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#0F8B80] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <p>{t.noPrescriptionNeeded}</p>
                </div>
              ) : (
                <>
                  {/* Upload Prescription Photo */}
                  <label className="block rounded-[16px] border border-dashed border-[#C5A56A] hover:border-[#0F8B80] bg-[#F7F6F2] p-6 text-center cursor-pointer transition-colors">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                    <Upload className="w-6 h-6 text-[#0F8B80] mx-auto" strokeWidth={1.5} />
                    <p className="mt-2.5 text-[14px] font-semibold text-[#14171A]">
                      {t.uploadLabel}
                    </p>
                    <p className="mt-1 text-[12px] text-[#5A626A]">{t.uploadHint}</p>

                    {prescriptionFileName && (
                      <div className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F6F4] text-[12px] font-medium text-[#0B6E65]">
                        <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>
                          {t.uploadSelected} : {prescriptionFileName}
                        </span>
                      </div>
                    )}

                    {prescriptionPreviewUrl && (
                      <img
                        src={prescriptionPreviewUrl}
                        alt="Aperçu de l'ordonnance"
                        className="mt-3.5 max-h-32 mx-auto rounded-[12px] border border-[#E6E4DF] object-contain"
                      />
                    )}
                  </label>

                  <div className="flex items-center gap-3 text-[12px] text-[#8C949C]">
                    <span className="flex-1 h-px bg-[#E6E4DF]" />
                    <span>{t.orDivider}</span>
                    <span className="flex-1 h-px bg-[#E6E4DF]" />
                  </div>

                  {/* Checkbox: In-store eye exam with Zayneb Bendoubaj */}
                  <label
                    className={`flex items-start gap-3.5 p-5 rounded-[16px] border cursor-pointer transition-colors ${
                      wantsInStoreExam
                        ? 'border-[#0F8B80] bg-[#E8F6F4]/60'
                        : 'border-[#E6E4DF] bg-white hover:bg-[#F7F6F2]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={wantsInStoreExam}
                      onChange={(e) => {
                        setWantsInStoreExam(e.target.checked);
                        if (e.target.checked) setStep2Error('');
                      }}
                      className="mt-1 w-4 h-4 accent-[#0F8B80] rounded cursor-pointer shrink-0"
                    />
                    <div>
                      <span className="text-[14px] font-semibold text-[#14171A] block">
                        {t.inStoreExamCheckbox}
                      </span>
                      <span className="mt-1 text-[12px] text-[#5A626A] block leading-relaxed">
                        {t.inStoreExamDetail}
                      </span>
                    </div>
                  </label>

                  {step2Error && (
                    <p role="alert" className="text-[12px] font-medium text-[#B91C1C]">
                      {step2Error}
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h3 className="text-[15px] font-semibold text-[#14171A]">{t.summaryTitle}</h3>

              <div className="rounded-[16px] border border-[#E6E4DF] divide-y divide-[#E6E4DF] text-[14px]">
                <div className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[#14171A]">{product.name[lang]}</p>
                    <p className="text-[12px] text-[#5A626A]">{selectedColor.name[lang]}</p>
                  </div>
                  <span className="font-semibold text-[#14171A] tabular-price">
                    {formatPriceDh(pricing.basePriceDh, lang)}
                  </span>
                </div>

                <div className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[#14171A]">
                      {lensChoice === 'frame_only'
                        ? t.frameOnlyTitle
                        : lensChoice === 'non_prescription_blue'
                          ? t.blueLightTitle
                          : selectedPrescriptionOption?.label[lang]}
                    </p>
                    {lensChoice === 'prescription' && (
                      <p className="mt-1 text-[12px] text-[#0B6E65]">
                        {wantsInStoreExam
                          ? t.inStoreExamCheckbox
                          : `${t.uploadSelected} : ${prescriptionFileName}`}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-[#14171A] tabular-price">
                    {pricing.lensPriceDh === 0
                      ? t.includedLabel
                      : `+ ${formatPriceDh(pricing.lensPriceDh, lang)}`}
                  </span>
                </div>

                <div className="p-5 bg-[#F7F6F2] flex items-center justify-between text-[15px] font-semibold">
                  <span className="text-[#14171A]">{t.totalLine}</span>
                  <span className="text-[#0B6E65] tabular-price">
                    {formatPriceDh(pricing.unitPriceDh, lang)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Drawer Footer with Live Total & Rounded-Full Touch Controls */}
        <div className="px-6 py-5 border-t border-[#E6E4DF] bg-white space-y-4">
          <div className="flex items-center justify-between text-[14px]">
            <span className="text-[#5A626A]">{t.totalLine}</span>
            <span className="text-[17px] font-semibold text-[#14171A] tabular-price">
              {formatPriceDh(pricing.unitPriceDh, lang)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full border border-[#E6E4DF] text-[14px] font-medium text-[#14171A] hover:bg-[#F7F6F2] transition-colors cursor-pointer shrink-0"
              >
                <ChevronLeft
                  className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
                <span>{t.backBtn}</span>
              </button>
            ) : null}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                <span>{t.nextBtn}</span>
                <ChevronRight
                  className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
                <span>
                  {t.addToCartBtn} · {formatPriceDh(pricing.unitPriceDh, lang)}
                </span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
