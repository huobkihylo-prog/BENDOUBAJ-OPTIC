import React, { useState } from 'react';
import { Check } from 'lucide-react';
import type { Language } from '../types/store';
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
      className={`fixed inset-0 z-50 bg-white flex flex-col items-center justify-center px-6 py-10 overflow-y-auto transition-opacity duration-300 ease-out ${
        isLeaving ? 'opacity-0 pointer-events-none' : 'opacity-100 animate-fade-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="splash-language-title"
    >
      {/* Centered Alabaster Card matching Maquette 1 */}
      <div className="w-full max-w-[436px] rounded-[20px] bg-[#F7F6F2] border border-[#E6E4DF] px-7 py-10 sm:px-10 sm:py-11 flex flex-col items-center text-center shadow-luxury animate-rise-in">
        {/* Official BENDOUBAJ OPTIC & OPTOMETRY Logo */}
        <BrandLogo variant="stacked" />

        {/* Editorial Serif Heading */}
        <h1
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
        </h1>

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
                    ? 'border-[#0F8B80] bg-[#E8F6F4] text-[#14171A] font-medium'
                    : 'border-[#E6E4DF] bg-white text-[#14171A] hover:border-[#0F8B80]/50'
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
          className="mt-7 w-full min-h-[50px] px-8 py-3 rounded-full bg-[#14171A] hover:bg-[#0F8B80] text-white font-medium text-[15px] transition-colors duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F8B80]"
        >
          {activeOption.continueText}
        </button>
      </div>
    </div>
  );
};
