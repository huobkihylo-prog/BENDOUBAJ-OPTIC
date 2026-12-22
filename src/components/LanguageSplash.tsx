import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Language } from '../types/store';
import { WELCOME_BG_IMAGE } from '../data/products';
import { BrandLogo } from './BrandLogo';

interface LanguageSplashProps {
  initialLanguage: Language;
  onConfirm: (lang: Language) => void;
}

const LANGUAGE_OPTIONS: Array<{
  code: Language;
  shortCode: string;
  nativeName: string;
  maisonKicker: string;
  headingText: string;
  subtitleText: string;
  continueText: string;
  footerSignature: string;
}> = [
  {
    code: 'fr',
    shortCode: 'FR',
    nativeName: 'Français',
    maisonKicker: 'Maison d’Optique · Chichaoua',
    headingText: 'Choisissez votre langue',
    subtitleText: 'Bienvenue dans votre espace optique et optométrie',
    continueText: 'Continuer',
    footerSignature: 'Avenue Ennahda · Chichaoua',
  },
  {
    code: 'ar',
    shortCode: 'ع',
    nativeName: 'العربية',
    maisonKicker: 'دار البصريات · شيشاوة',
    headingText: 'اختر لغتك',
    subtitleText: 'مرحباً بكم في فضائكم للبصريات وقياس البصر',
    continueText: 'متابعة',
    footerSignature: 'شارع النهضة · شيشاوة',
  },
  {
    code: 'en',
    shortCode: 'EN',
    nativeName: 'English',
    maisonKicker: 'Optical House · Chichaoua',
    headingText: 'Choose your language',
    subtitleText: 'Welcome to your optical & optometry boutique',
    continueText: 'Continue',
    footerSignature: 'Avenue Ennahda · Chichaoua',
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
  const isArabic = selected === 'ar';

  const handleContinue = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    window.setTimeout(() => {
      onConfirm(selected);
    }, 240);
  };

  return (
    <div
      className={`fixed inset-0 z-[1100] bg-[#101417] overflow-hidden transition-opacity duration-300 ease-out ${
        isLeaving ? 'opacity-0 pointer-events-none' : 'opacity-100 animate-fade-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="splash-language-title"
      data-testid="language-splash"
    >
      {/* Full-Screen Real BENDOUBAJ OPTIC Boutique Backdrop with Soft Depth-of-Field & Warm Scrim */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        {!bgFailed ? (
          <img
            src={WELCOME_BG_IMAGE}
            alt="Intérieur de la boutique BENDOUBAJ OPTIC & OPTOMETRY à Chichaoua"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-cover object-[center_42%] scale-[1.04] blur-[2.5px] brightness-[0.88] contrast-[1.04] animate-welcome-zoom motion-reduce:animate-none"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#2B3338] via-[#1B2226] to-[#0B6E65]" />
        )}
        {/* Measured Architectural Gradient Scrim for Warm Depth & Foreground Separation */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(16, 20, 23, 0.22) 0%, rgba(16, 20, 23, 0.58) 100%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#101417]/35 via-transparent to-[#101417]/55" />
      </div>

      {/* Scroll-Safe Centered Luxury Boutique Welcome Ticket */}
      <div className="relative z-10 w-full h-full overflow-y-auto flex flex-col items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <div
          data-testid="language-welcome-ticket"
          className="w-full max-w-[464px] drop-shadow-[0_32px_68px_rgba(8,14,18,0.55)] animate-rise-in"
        >
          {/* UPPER TICKET HEADER: Official 2K Transparent Brand Crest */}
          <div className="relative rounded-t-[26px] bg-[#FDFCFA] overflow-hidden px-7 pt-6 pb-5 sm:px-10 sm:pt-7 sm:pb-6 flex flex-col items-center text-center">
            {/* Refined Architectural Emerald-to-Champagne Top Accent Hairline */}
            <div
              className="absolute inset-x-0 top-0 h-[3.5px]"
              style={{
                background:
                  'linear-gradient(90deg, #0F8B80 0%, #C5A56A 50%, #0F8B80 100%)',
              }}
              aria-hidden="true"
            />

            {/* Subtle Inner Champagne Hairline Frame (Top & Sides) */}
            <div
              className="pointer-events-none absolute inset-x-[11px] top-[11px] bottom-0 rounded-t-[17px] border-x border-t border-[#C5A56A]/35"
              aria-hidden="true"
            />

            {/* Quiet Unboxed Maison Kicker (Zero Pills) */}
            <p
              dir={isArabic ? 'rtl' : 'ltr'}
              lang={selected}
              className="text-[11.5px] font-medium text-[#7C7466] tracking-[0.14em] mb-4"
            >
              {activeOption.maisonKicker}
            </p>

            {/* Crystal-Clear 2K Transparent BENDOUBAJ Logo */}
            <BrandLogo variant="stacked" />
          </div>

          {/* MIDDLE TICKET PERFORATION BRIDGE: True Transparent Semi-Circular Side Notches */}
          <div
            className="relative h-7 w-full flex items-center justify-center select-none -my-[0.5px]"
            aria-hidden="true"
          >
            {/* Left Concave Notch */}
            <svg
              viewBox="0 0 16 28"
              className="h-7 w-4 shrink-0 block"
              preserveAspectRatio="none"
            >
              <path
                d="M0 0 H16 V28 H0 A14 14 0 0 0 0 0 Z"
                fill="#FDFCFA"
              />
            </svg>

            {/* Center Perforated Hairline Strip */}
            <div className="flex-1 h-7 bg-[#FDFCFA] flex items-center px-2">
              <div className="w-full flex items-center gap-3">
                <span className="flex-1 border-t border-dashed border-[#D6CFC2]" />
                <span className="w-1.5 h-1.5 rotate-45 bg-[#C5A56A]/90 shrink-0" />
                <span className="flex-1 border-t border-dashed border-[#D6CFC2]" />
              </div>
            </div>

            {/* Right Concave Notch */}
            <svg
              viewBox="0 0 16 28"
              className="h-7 w-4 shrink-0 block"
              preserveAspectRatio="none"
            >
              <path
                d="M16 0 H0 V28 H16 A14 14 0 0 1 16 0 Z"
                fill="#FDFCFA"
              />
            </svg>
          </div>

          {/* LOWER TICKET STUB: Language Selector & Entry CTA */}
          <div className="relative rounded-b-[26px] bg-[#FDFCFA] overflow-hidden px-7 pt-3 pb-7 sm:px-10 sm:pt-4 sm:pb-8 flex flex-col items-center text-center">
            {/* Subtle Inner Champagne Hairline Frame (Bottom & Sides) */}
            <div
              className="pointer-events-none absolute inset-x-[11px] top-0 bottom-[11px] rounded-b-[17px] border-x border-b border-[#C5A56A]/35"
              aria-hidden="true"
            />

            {/* Editorial Serif Heading (h2 so page keeps strictly one h1 in Hero) */}
            <h2
              id="splash-language-title"
              dir={isArabic ? 'rtl' : 'ltr'}
              lang={selected}
              className={`text-[#14171A] leading-tight ${
                isArabic
                  ? 'text-[1.6rem] sm:text-[1.75rem] font-semibold'
                  : 'font-display text-[1.95rem] sm:text-[2.2rem] font-medium tracking-[-0.01em]'
              }`}
            >
              {activeOption.headingText}
            </h2>

            <p
              dir={isArabic ? 'rtl' : 'ltr'}
              lang={selected}
              className="mt-1.5 text-[13.5px] text-[#5A626A] max-w-[32ch] leading-relaxed"
            >
              {activeOption.subtitleText}
            </p>

            {/* 3 Tactile Language Selection Rows */}
            <div
              className="mt-6 w-full space-y-2.5"
              role="radiogroup"
              aria-label="Sélection de la langue"
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = selected === option.code;
                const optionIsArabic = option.code === 'ar';
                return (
                  <button
                    key={option.code}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelected(option.code)}
                    className={`group relative w-full min-h-[54px] px-4 py-3 rounded-[14px] border flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F8B80] ${
                      isSelected
                        ? 'border-[#0F8B80] bg-[#EBF7F5] text-[#14171A] shadow-[0_6px_18px_-8px_rgba(15,139,128,0.34)]'
                        : 'border-[#E6E2DA] bg-white/90 text-[#14171A] hover:border-[#0F8B80]/55 hover:bg-white'
                    }`}
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      {/* Clean Typographic Language Index (Unboxed — No Pill) */}
                      <span
                        className={`w-7 text-center text-[12px] font-semibold tracking-[0.08em] shrink-0 transition-colors ${
                          isSelected
                            ? 'text-[#0F8B80]'
                            : 'text-[#8C949C] group-hover:text-[#0F8B80]/80'
                        }`}
                        aria-hidden="true"
                      >
                        {option.shortCode}
                      </span>
                      <span
                        className="h-4 w-px bg-[#E6E2DA] shrink-0"
                        aria-hidden="true"
                      />
                      <span
                        lang={option.code}
                        dir={optionIsArabic ? 'rtl' : 'ltr'}
                        className={`text-[15.5px] whitespace-nowrap truncate ${
                          isSelected ? 'font-semibold text-[#14171A]' : 'font-medium text-[#2A2F35]'
                        }`}
                      >
                        {option.nativeName}
                      </span>
                    </span>

                    {/* Custom Radio Ring / Emerald Check */}
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                        isSelected
                          ? 'bg-[#0F8B80] text-white scale-100'
                          : 'border border-[#D5D0C6] bg-transparent group-hover:border-[#0F8B80]/60'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="w-3 h-3" strokeWidth={2.6} />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Primary Boutique Entry Button */}
            <button
              type="button"
              onClick={handleContinue}
              dir={isArabic ? 'rtl' : 'ltr'}
              lang={selected}
              className="mt-6 w-full min-h-[54px] px-7 py-3.5 rounded-[14px] bg-[#14171A] hover:bg-[#0F8B80] active:scale-[0.99] text-white font-medium text-[15px] tracking-[0.01em] shadow-[0_14px_28px_-10px_rgba(20,23,26,0.42)] hover:shadow-[0_14px_28px_-10px_rgba(15,139,128,0.46)] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F8B80]"
            >
              <span className="whitespace-nowrap">{activeOption.continueText}</span>
              <ArrowRight
                className={`w-4 h-4 transition-transform duration-200 ${
                  isArabic ? 'rotate-180' : ''
                }`}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            {/* Quiet Boutique Footer Footnote (Unboxed) */}
            <p
              dir={isArabic ? 'rtl' : 'ltr'}
              lang={selected}
              className="mt-4 text-[11.5px] text-[#8C949C] tracking-[0.04em]"
            >
              {activeOption.footerSignature}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
