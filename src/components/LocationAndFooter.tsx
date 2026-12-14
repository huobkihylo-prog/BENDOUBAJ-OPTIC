import React, { useState } from 'react';
import { Clock, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import type { Language } from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import {
  FACEBOOK_URL,
  GOOGLE_MAPS_URL,
  INSTAGRAM_URL,
  STORE_PHONE_LOCAL,
  WHATSAPP_NUMBER_INTL,
} from '../utils/storeLogic';
import { BrandLogo, BrandMarkSvg } from './BrandLogo';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';
import { ScrollReveal } from './ScrollReveal';

interface LocationAndFooterProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
}

export const LocationAndFooter: React.FC<LocationAndFooterProps> = ({ lang, onChangeLang }) => {
  const t = TRANSLATIONS[lang].location;
  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_NUMBER_INTL}`;
  const [showLiveMap, setShowLiveMap] = useState(false);

  return (
    <>
      {/* SECTION: NOUS TROUVER */}
      <section id="localisation" className="scroll-mt-20 bg-[#F7F6F2] py-16 lg:py-28 border-b border-[#E6E4DF]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
            {/* Store Details */}
            <ScrollReveal className="lg:col-span-5 flex flex-col justify-between gap-8">
              <div>
                <p className="text-[12px] font-medium tracking-[0.12em] uppercase text-[#C5A56A]">
                  {t.eyebrow}
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium text-[#14171A] leading-[1.15]">
                  {t.title}
                </h2>
                <p className="mt-2.5 text-[14px] text-[#5A626A]">
                  BENDOUBAJ OPTIC &amp; OPTOMETRY — Zayneb Bendoubaj
                </p>

                <dl className="mt-8 space-y-6 text-[14px]">
                  <div className="flex items-start gap-4">
                    <MapPin
                      className="w-[18px] h-[18px] text-[#0F8B80] shrink-0 mt-0.5"
                      strokeWidth={1.5}
                    />
                    <div>
                      <dt className="font-semibold text-[#14171A]">{t.addressLabel}</dt>
                      <dd className="mt-1.5 text-[#5A626A]" dir="rtl" lang="ar">
                        {t.addressAr}
                      </dd>
                      <dd className="text-[#5A626A]">{t.addressFr}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock
                      className="w-[18px] h-[18px] text-[#0F8B80] shrink-0 mt-0.5"
                      strokeWidth={1.5}
                    />
                    <div>
                      <dt className="font-semibold text-[#14171A]">{t.hoursLabel}</dt>
                      <dd className="mt-1.5 text-[#5A626A] tabular-price">{t.hoursMonFri}</dd>
                      <dd className="text-[#5A626A] tabular-price">{t.hoursSat}</dd>
                      <dd className="text-[#8C949C]">{t.hoursSun}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Phone
                      className="w-[18px] h-[18px] text-[#0F8B80] shrink-0 mt-0.5"
                      strokeWidth={1.5}
                    />
                    <div>
                      <dt className="font-semibold text-[#14171A]">{t.phoneLabel}</dt>
                      <dd className="mt-1.5">
                        <a
                          href={`tel:+${WHATSAPP_NUMBER_INTL}`}
                          className="text-[16px] font-semibold text-[#0B6E65] hover:underline tabular-price"
                          dir="ltr"
                        >
                          {STORE_PHONE_LOCAL}
                        </a>
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-6 border-t border-[#E6E4DF]">
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
                >
                  <MapPin className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t.directionsBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>

                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#E6E4DF] hover:border-[#14171A] bg-white text-[#14171A] text-[14px] font-medium transition-colors whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-[17px] h-[17px] text-[#0F8B80]" />
                  <span>{t.whatsappBtn}</span>
                </a>
              </div>
            </ScrollReveal>

            {/* Architectural Chichaoua Map Card (Instant Load + On-Demand Live Maps) */}
            <ScrollReveal delayMs={110} className="lg:col-span-7 flex">
              <div className="w-full min-h-[360px] lg:min-h-[440px] rounded-[16px] overflow-hidden border border-[#E6E4DF] bg-white shadow-luxury relative flex flex-col justify-between">
                {showLiveMap ? (
                  <iframe
                    title="Localisation BENDOUBAJ OPTIC & OPTOMETRY — Avenue Ennahda, Bloc 1, Chichaoua 41000, Maroc"
                    src="https://www.google.com/maps?q=Avenue+Ennahda+Bloc+1,+Chichaoua+41000,+Morocco&output=embed"
                    className="w-full h-full min-h-[360px] lg:min-h-[440px] border-0"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="relative flex-1 w-full h-full min-h-[360px] lg:min-h-[440px] bg-[#F7F6F2] overflow-hidden flex items-center justify-center p-6">
                    <svg
                      viewBox="0 0 800 460"
                      className="absolute inset-0 w-full h-full object-cover opacity-90"
                      aria-hidden="true"
                    >
                      <rect width="800" height="460" fill="#F7F6F2" />
                      <rect
                        x="60"
                        y="45"
                        width="170"
                        height="115"
                        rx="12"
                        fill="#FFFFFF"
                        stroke="#E6E4DF"
                        strokeWidth="1.2"
                      />
                      <rect
                        x="275"
                        y="45"
                        width="215"
                        height="115"
                        rx="12"
                        fill="#FFFFFF"
                        stroke="#E6E4DF"
                        strokeWidth="1.2"
                      />
                      <rect
                        x="535"
                        y="45"
                        width="205"
                        height="115"
                        rx="12"
                        fill="#FFFFFF"
                        stroke="#E6E4DF"
                        strokeWidth="1.2"
                      />
                      <rect
                        x="60"
                        y="215"
                        width="170"
                        height="165"
                        rx="12"
                        fill="#FFFFFF"
                        stroke="#E6E4DF"
                        strokeWidth="1.2"
                      />
                      <rect
                        x="275"
                        y="215"
                        width="215"
                        height="165"
                        rx="12"
                        fill="#E8F6F4"
                        stroke="#0F8B80"
                        strokeOpacity="0.3"
                        strokeWidth="1.5"
                      />
                      <rect
                        x="535"
                        y="215"
                        width="205"
                        height="165"
                        rx="12"
                        fill="#FFFFFF"
                        stroke="#E6E4DF"
                        strokeWidth="1.2"
                      />
                      <line x1="0" y1="188" x2="800" y2="188" stroke="#FFFFFF" strokeWidth="22" />
                      <line
                        x1="0"
                        y1="188"
                        x2="800"
                        y2="188"
                        stroke="#C5A56A"
                        strokeOpacity="0.4"
                        strokeWidth="1.5"
                        strokeDasharray="8 8"
                      />
                      <line x1="252" y1="0" x2="252" y2="460" stroke="#FFFFFF" strokeWidth="16" />
                      <line x1="512" y1="0" x2="512" y2="460" stroke="#FFFFFF" strokeWidth="16" />
                      <text
                        x="115"
                        y="192"
                        fill="#5A626A"
                        fontSize="12"
                        fontWeight="600"
                        letterSpacing="0.08em"
                      >
                        AVENUE ENNAHDA · شارع النهضة
                      </text>
                      <text x="565" y="192" fill="#8C949C" fontSize="11" fontWeight="500">
                        CHICHAOUA 41000
                      </text>
                    </svg>

                    {/* Centered Boutique Pin Card */}
                    <div className="relative z-10 max-w-sm w-full rounded-[16px] bg-white/95 backdrop-blur-xs border border-[#E6E4DF] shadow-luxury p-6 text-center">
                      <div className="w-12 h-12 rounded-full bg-[#E8F6F4] mx-auto flex items-center justify-center">
                        <BrandMarkSvg className="w-7 h-7" />
                      </div>
                      <p className="mt-3.5 text-[14px] font-semibold tracking-[0.04em] text-[#14171A]">
                        BENDOUBAJ OPTIC &amp; OPTOMETRY
                      </p>
                      <p className="mt-1.5 text-[12px] text-[#5A626A]">{t.addressFr}</p>
                      <p className="mt-0.5 text-[12px] text-[#5A626A]" dir="rtl" lang="ar">
                        {t.addressAr}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                        <a
                          href={GOOGLE_MAPS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[12px] font-medium transition-colors"
                        >
                          <Navigation className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>{t.directionsBtn}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setShowLiveMap(true)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E6E4DF] hover:border-[#0F8B80] bg-white text-[#14171A] text-[12px] font-medium transition-colors cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#0F8B80]" strokeWidth={1.5} />
                          <span>
                            {lang === 'ar'
                              ? 'عرض الخريطة التفاعلية'
                              : lang === 'en'
                                ? 'Load Interactive Map'
                                : 'Charger Google Maps'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* LUXURY MINIMALIST FOOTER */}
      <footer className="bg-white py-14">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-[#E6E4DF]">
            <div>
              <BrandLogo variant="compact" />
              <p className="mt-3 text-[13px] text-[#5A626A]">
                {t.footerSlogan}{' '}
                <span className="text-[#C5A56A] mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span className="font-display italic text-[16px] text-[#14171A]">
                  “See the Beauty in All Things”
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-[14px] font-medium text-[#5A626A]">
              <a
                href={`tel:+${WHATSAPP_NUMBER_INTL}`}
                className="hover:text-[#0F8B80] transition-colors tabular-price"
                dir="ltr"
              >
                {STORE_PHONE_LOCAL}
              </a>
              <span aria-hidden="true" className="text-[#E6E4DF]">
                ·
              </span>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#0F8B80] transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Instagram</span>
              </a>
              <span aria-hidden="true" className="text-[#E6E4DF]">
                ·
              </span>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#0F8B80] transition-colors"
              >
                <FacebookIcon className="w-4 h-4" />
                <span>Facebook</span>
              </a>
              <span aria-hidden="true" className="text-[#E6E4DF]">
                ·
              </span>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0F8B80] transition-colors"
              >
                Google Maps
              </a>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-[#8C949C]">
            <p>
              © {new Date().getFullYear()} BENDOUBAJ OPTIC &amp; OPTOMETRY — Zayneb Bendoubaj.{' '}
              {t.footerRights}
            </p>
            <div className="inline-flex items-center gap-2">
              {(['fr', 'ar', 'en'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-2 py-1 rounded-full text-[12px] font-medium cursor-pointer transition-colors ${
                    lang === code
                      ? 'text-[#0B6E65] bg-[#E8F6F4]'
                      : 'text-[#8C949C] hover:text-[#14171A]'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* DISCREET FLOATING WHATSAPP BUTTON */}
      <a
        href={whatsappDirectUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t.whatsappFloatLabel} (${STORE_PHONE_LOCAL})`}
        title={`${t.whatsappFloatLabel} — ${STORE_PHONE_LOCAL}`}
        className="fixed bottom-5 end-5 z-30 w-12 h-12 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white shadow-luxury inline-flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F8B80]"
      >
        <WhatsAppIcon className="w-5 h-5 shrink-0" />
      </a>
    </>
  );
};
