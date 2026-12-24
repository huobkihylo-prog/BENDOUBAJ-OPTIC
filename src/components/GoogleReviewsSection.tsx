import React from 'react';
import { ExternalLink, Star } from 'lucide-react';
import type { Language } from '../types/store';
import { GOOGLE_REVIEWS } from '../data/reviews';
import { TRANSLATIONS } from '../data/translations';
import { GOOGLE_MAPS_URL } from '../utils/storeLogic';
import { ScrollReveal } from './ScrollReveal';

interface GoogleReviewsSectionProps {
  lang: Language;
}

const GoogleGMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.09A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.57.38-2.29V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.09C6.23 6.86 8.88 4.75 12 4.75Z"
    />
  </svg>
);

export const GoogleReviewsSection: React.FC<GoogleReviewsSectionProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang].reviews;
  const ownerReplyPrefix =
    lang === 'ar'
      ? 'رد المالكة :'
      : lang === 'en'
        ? 'Owner response:'
        : 'Réponse de la boutique :';

  return (
    <section
      id="avis"
      aria-labelledby="google-reviews-heading"
      className="scroll-mt-20 bg-white py-12 lg:py-22 border-b border-[#E6E4DF]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-12">
        {/* Minimalist Header with Google 5-Star Summary + Direct Google Review CTA */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#5A626A]">
              {t.eyebrow}
            </p>
            <h2
              id="google-reviews-heading"
              className="mt-2 font-display text-[clamp(2.1rem,3.4vw,2.9rem)] font-medium text-[#14171A] leading-[1.08]"
            >
              {t.title}
            </h2>

            {/* Discreet Unboxed Google 5-Star Rating Line */}
            <div className="mt-3.5 inline-flex flex-wrap items-center gap-2.5 text-[14px] text-[#5A626A]">
              <GoogleGMark className="w-[18px] h-[18px] shrink-0" />
              <div className="inline-flex items-center gap-0.5" aria-label={t.ratingAria}>
                {[0, 1, 2, 3, 4].map((starIdx) => (
                  <Star
                    key={starIdx}
                    className="w-4 h-4 fill-[#C5A56A] text-[#C5A56A]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="font-semibold text-[#14171A] tabular-price">5.0 / 5</span>
              <span aria-hidden="true" className="text-[#8C949C]">
                ·
              </span>
              <span>{t.badgeLabel}</span>
            </div>
          </div>

          <a
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-7 py-3 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white font-medium text-[14px] inline-flex items-center justify-center gap-2.5 transition-colors duration-200 whitespace-nowrap self-start md:self-auto shrink-0"
          >
            <span>{t.leaveReviewBtn}</span>
            <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
          </a>
        </ScrollReveal>

        {/* Clean 2x2 Real Client Reviews Grid on Desktop, 1 Column on Mobile */}
        <div
          className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6"
          data-testid="google-reviews-grid"
        >
          {GOOGLE_REVIEWS.map((review, idx) => (
            <ScrollReveal key={review.id} delayMs={(idx % 2) * 90} className="flex">
              <article className="w-full rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:border-[#0F8B80]/40 hover:-translate-y-0.5">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1" aria-label="5/5">
                      {Array.from({ length: review.rating }).map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          className="w-4 h-4 fill-[#C5A56A] text-[#C5A56A]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      ))}
                      <span className="ms-1.5 text-[12px] font-semibold text-[#5A626A] tabular-price">
                        5/5
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-[12px] text-[#5A626A] whitespace-nowrap">
                      <GoogleGMark className="w-3.5 h-3.5 shrink-0" />
                      <span>{review.sourceLabel[lang]}</span>
                    </span>
                  </div>

                  <p
                    className={`mt-4 text-[15px] leading-[1.7] ${
                      review.isRatingOnly
                        ? 'text-[#5A626A] italic'
                        : 'text-[#14171A]'
                    }`}
                  >
                    {review.isRatingOnly ? review.text[lang] : `“${review.text[lang]}”`}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E6E4DF] space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[14px] font-semibold text-[#14171A]">
                      {review.author}
                    </span>
                    {review.authorMeta && (
                      <span className="text-[12px] text-[#5A626A]">
                        {review.authorMeta[lang]}
                      </span>
                    )}
                  </div>

                  {review.ownerReply && (
                    <p className="text-[12.5px] text-[#5A626A] bg-white/80 border border-[#E6E4DF] rounded-[10px] px-3.5 py-2 leading-relaxed">
                      <span className="font-medium text-[#0B6E65]">{ownerReplyPrefix}</span>{' '}
                      <span dir="ltr">{review.ownerReply}</span>
                    </p>
                  )}
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
