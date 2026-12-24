import React from 'react';
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import type { Language } from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import {
  FACEBOOK_URL,
  GOOGLE_MAPS_URL,
  INSTAGRAM_URL,
  STORE_PHONE_LOCAL,
  WHATSAPP_NUMBER_INTL,
} from '../utils/storeLogic';
import { BrandLogo } from './BrandLogo';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons';
import { ScrollReveal } from './ScrollReveal';

interface LocationAndFooterProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
}

const GOOGLE_MAPS_EMBED_URL =
  'https://www.google.com/maps?q=Bendoubaj+optic+%26+optometry,+Avenue+Ennahda,+Bloc+1,+Chichaoua+41000,+Morocco&z=16&output=embed';

export const LocationAndFooter: React.FC<LocationAndFooterProps> = ({ lang, onChangeLang }) => {
  const t = TRANSLATIONS[lang].location;
  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_NUMBER_INTL}`;
  const localizedAddress =
    lang === 'ar' ? t.addressAr : lang === 'en' ? t.addressEn : t.addressFr;

  return (
    <>
      {/* SECTION: NOUS TROUVER (AVEC CARTE GOOGLE MAPS DIRECTEMENT VISIBLE) */}
      <section id="localisation" className="scroll-mt-20 bg-[#F7F6F2] py-12 lg:py-22 border-b border-[#E6E4DF]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Store Details Column */}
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
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-[#14171A]">{t.addressLabel}</dt>
                      <dd className="mt-1.5 text-[#14171A] font-medium">{localizedAddress}</dd>
                      {lang !== 'ar' && (
                        <dd className="mt-0.5 text-[#5A626A]" dir="rtl" lang="ar">
                          {t.addressAr}
                        </dd>
                      )}
                      {lang === 'ar' && (
                        <dd className="mt-0.5 text-[#5A626A]" dir="ltr" lang="fr">
                          {t.addressFr}
                        </dd>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock
                      className="w-[18px] h-[18px] text-[#0F8B80] shrink-0 mt-0.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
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
                      aria-hidden="true"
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
                  href={`tel:+${WHATSAPP_NUMBER_INTL}`}
                  className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.callBtn}</span>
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

            {/* Directly Visible Interactive Google Maps Embed + Complementary GPS Directions Button */}
            <ScrollReveal delayMs={110} className="lg:col-span-7 flex flex-col gap-4">
              <div
                className="w-full h-[320px] md:h-[380px] rounded-[16px] border border-[#E6E4DF] overflow-hidden shadow-sm bg-white"
                data-testid="google-maps-embed"
              >
                <iframe
                  title="Localisation BENDOUBAJ OPTIC & OPTOMETRY — Avenue Ennahda, Bloc 1, Chichaoua 41000, Maroc"
                  src={GOOGLE_MAPS_EMBED_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13px] text-[#5A626A]">{localizedAddress}</p>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#E8F6F4] border border-[#E6E4DF] hover:border-[#0F8B80] text-[#14171A] hover:text-[#0B6E65] text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-4 h-4 text-[#0F8B80]" strokeWidth={1.6} aria-hidden="true" />
                  <span>{t.directionsBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" strokeWidth={1.6} aria-hidden="true" />
                </a>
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
              <p className="mt-1.5 text-[12.5px] text-[#8C949C]">{localizedAddress}</p>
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
