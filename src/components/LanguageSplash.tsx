import React, { useState } from 'react';
import { Check } from 'lucide-react';
import type { Language } from '../types/store';
import { WELCOME_BG_IMAGE } from '../data/products';
import { BrandLogo } from './BrandLogo';

interface LanguageSplashProps {
  initialLanguage: Language;
  onConfirm: (lang: Language) => void;
}

const LANGUAGE_OPTIONS: Array<{
  code: Language;
  nativeName: string;
  headingText: string;
  continueText: string;
}> = [
  {
    code: 'fr',
    nativeName: 'Français',
    headingText: 'Choisissez votre langue',
    continueText: 'Continuer',
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    headingText: 'اختر لغتك',
    continueText: 'متابعة',
  },
  {
    code: 'en',
    nativeName: 'English',
    headingText: 'Choose your language',
    continueText: 'Continue',
  },
];

export const LanguageSplash: React.FC<LanguageSplashProps> = ({
  initialLanguage,
  onConfirm,
}) => {
  const [selected, setSelected] = useState<Language>(initialLanguage);
  const [isLeaving, setIsLeaving] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);

  const activeOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === selected) ?? LANGUAGE_OPTIONS[0];

  const handleContinue = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    window.setTimeout(() => {
      onConfirm(selected);
    }, 240);
  };

  return (
    <div
      className={`fixed inset-0 z-[1100] bg-[#14171A] overflow-hidden transition-opacity duration-300 ease-out ${
        isLeaving ? 'opacity-0 pointer-events-none' : 'opacity-100 animate-fade-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="splash-language-title"
      data-testid="language-splash"
    >
      {/* Full-Screen FHD/4K Optical Boutique Backdrop Photo with Subtle Slow Zoom & Cinematic Veil */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        {!bgFailed ? (
          <img
            src={WELCOME_BG_IMAGE}
            alt="Salon d'optique lumineux BENDOUBAJ OPTIC & OPTOMETRY à Chichaoua"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-cover object-center blur-[2.5px] animate-welcome-zoom motion-reduce:animate-none"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#2B3338] via-[#1B2226] to-[#0B6E65]" />
        )}
        {/* Soft Cinematic Veil */}
        <div className="absolute inset-0 bg-[#14171A]/40" />
      </div>

      {/* Scroll-Safe Centered Frosted Glassmorphism Card Container */}
      <div className="relative z-10 w-full h-full overflow-y-auto flex flex-col items-center justify-center px-5 sm:px-6 py-8 sm:py-10">
        <div className="isolate w-full max-w-[444px] rounded-[24px] bg-white/90 backdrop-blur-xl border border-white/60 shadow-2xl px-7 py-9 sm:px-10 sm:py-11 flex flex-col items-center text-center">
        {/* Official BENDOUBAJ OPTIC & OPTOMETRY Logo */}
        <BrandLogo variant="stacked" />

        {/* Editorial Serif Heading (h2 so page retains strictly one h1 in Hero) */}
        <h2
          id="splash-language-title"
          dir={selected === 'ar' ? 'rtl' : 'ltr'}
          lang={selected}
          className={`mt-4 text-[#14171A] leading-tight ${
            selected === 'ar'
              ? 'text-[1.65rem] font-semibold'
              : 'font-display text-[1.95rem] sm:text-[2.15rem] font-medium'
          }`}
        >
          {activeOption.headingText}
        </h2>

        {/* 3 Stacked Clickable Language Rows */}
        <div
          className="mt-7 w-full space-y-3"
          role="radiogroup"
          aria-label="Sélection de la langue"
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = selected === option.code;
            return (
              <button
                key={option.code}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelected(option.code)}
                className={`relative w-full min-h-[50px] px-5 py-3 rounded-[12px] border flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F8B80] ${
                  isSelected
                    ? 'border-[#0F8B80] bg-[#E8F6F4]/95 text-[#14171A] font-medium shadow-[0_2px_10px_rgba(15,139,128,0.12)]'
                    : 'border-[#E6E4DF] bg-white/85 text-[#14171A] hover:border-[#0F8B80]/55 hover:bg-white'
                }`}
              >
                <span
                  lang={option.code}
                  dir={option.code === 'ar' ? 'rtl' : 'ltr'}
                  className="text-[15px] font-medium"
                >
                  {option.nativeName}
                </span>
                {isSelected && (
                  <Check
                    className="w-4 h-4 text-[#0F8B80] absolute end-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Full-Width Deep Charcoal Pill CTA */}
        <button
          type="button"
          onClick={handleContinue}
          className="mt-7 w-full min-h-[50px] px-8 py-3 rounded-full bg-[#14171A] hover:bg-[#0F8B80] text-white font-medium text-[15px] shadow-[0_10px_24px_rgba(20,23,26,0.18)] transition-colors duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F8B80]"
        >
          {activeOption.continueText}
        </button>
        </div>
      </div>
    </div>
  );
};
