import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Film, Image as ImageIcon } from 'lucide-react';
import type { Language } from '../types/store';
import {
  INSTAGRAM_POSTS,
  INSTAGRAM_PROFILE_HANDLE,
  INSTAGRAM_PROFILE_URL,
  type InstagramPostItem,
} from '../data/instagramPosts';
import { TRANSLATIONS } from '../data/translations';
import { InstagramIcon } from './SocialIcons';
import { ScrollReveal } from './ScrollReveal';

interface InstagramGallerySectionProps {
  lang: Language;
  posts?: InstagramPostItem[];
}

declare global {
  interface Window {
    instgrm?: {
      Embeds?: {
        process: () => void;
      };
    };
  }
}

const INSTAGRAM_EMBED_SCRIPT_ID = 'instagram-embed-script';
const INSTAGRAM_EMBED_SCRIPT_SRC = 'https://www.instagram.com/embed.js';

let instagramScriptPromise: Promise<void> | null = null;

function loadInstagramEmbedScriptOnce(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve();
  }

  if (window.instgrm?.Embeds) {
    return Promise.resolve();
  }

  if (instagramScriptPromise) {
    return instagramScriptPromise;
  }

  instagramScriptPromise = new Promise<void>((resolve) => {
    const existing = document.getElementById(
      INSTAGRAM_EMBED_SCRIPT_ID
    ) as HTMLScriptElement | null;

    if (existing) {
      if (window.instgrm?.Embeds) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => resolve(), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = INSTAGRAM_EMBED_SCRIPT_ID;
    script.src = INSTAGRAM_EMBED_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.body.appendChild(script);
  });

  return instagramScriptPromise;
}

export const InstagramGallerySection: React.FC<InstagramGallerySectionProps> = ({
  lang,
  posts = INSTAGRAM_POSTS,
}) => {
  const t = TRANSLATIONS[lang].instagram;
  const isRtl = lang === 'ar';

  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [shouldHydrateEmbeds, setShouldHydrateEmbeds] = useState(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const currentOffset = Math.abs(track.scrollLeft);

    setCanScrollPrev(currentOffset > 8);
    setCanScrollNext(maxScroll - currentOffset > 8);
  }, []);

  // Lazy-load Instagram embed.js only when visitor approaches this section
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || shouldHydrateEmbeds || posts.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldHydrateEmbeds(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldHydrateEmbeds(true);
          observer.disconnect();
        }
      },
      { rootMargin: '360px 0px', threshold: 0.01 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [shouldHydrateEmbeds, posts.length]);

  // Inject embed.js once and invoke window.instgrm?.Embeds.process()
  useEffect(() => {
    if (!shouldHydrateEmbeds || posts.length === 0) return;

    let cancelled = false;
    void loadInstagramEmbedScriptOnce().then(() => {
      if (cancelled) return;
      window.instgrm?.Embeds?.process();
    });

    return () => {
      cancelled = true;
    };
  }, [shouldHydrateEmbeds, posts]);

  // Keep prev/next button states accurate on scroll, resize, or language direction switch
  useEffect(() => {
    updateScrollButtons();
    const track = trackRef.current;
    if (!track) return;

    const onScroll = () => updateScrollButtons();
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [updateScrollButtons, lang, posts.length]);

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const track = trackRef.current;
    if (!track) return;

    // Advance by one full card + gap (~360px) for clean snap alignment
    const cardStep = 360;
    const signedDistance =
      direction === 'next'
        ? isRtl
          ? -cardStep
          : cardStep
        : isRtl
          ? cardStep
          : -cardStep;

    track.scrollBy({
      left: signedDistance,
      behavior: 'smooth',
    });
  };

  // Never render an empty or broken section if all links are temporarily removed
  if (posts.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="instagram"
      aria-labelledby="instagram-gallery-heading"
      className="scroll-mt-20 bg-[#F7F6F2]/60 py-14 lg:py-18 border-b border-[#E6E4DF]"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
        {/* Compact Header: Handle + Title on Start, Follow CTA + Prev/Next Arrows on End */}
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div>
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.06em] text-[#0B6E65] hover:text-[#0F8B80] transition-colors"
            >
              <InstagramIcon className="w-4 h-4 shrink-0" />
              <span dir="ltr">{INSTAGRAM_PROFILE_HANDLE}</span>
            </a>

            <h2
              id="instagram-gallery-heading"
              className="mt-1.5 font-display text-[clamp(1.9rem,3.1vw,2.65rem)] font-medium text-[#14171A] leading-[1.08]"
            >
              {t.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-end shrink-0">
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-5 py-2 rounded-full bg-white hover:bg-[#E8F6F4] border border-[#E6E4DF] hover:border-[#0F8B80] text-[#14171A] hover:text-[#0B6E65] text-[13px] font-medium inline-flex items-center gap-2 transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              <InstagramIcon className="w-4 h-4 text-[#0F8B80] shrink-0" />
              <span>{t.followBtn}</span>
              <ArrowUpRight
                className={`w-3.5 h-3.5 text-[#5A626A] shrink-0 ${isRtl ? '-scale-x-100' : ''}`}
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </a>

            {/* Carousel Prev / Next Arrows (Auto-Flipped in Arabic RTL) */}
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel('prev')}
                disabled={!canScrollPrev}
                aria-label={t.prevAria}
                data-testid="instagram-carousel-prev"
                className="w-10 h-10 rounded-full border border-[#E6E4DF] bg-white hover:border-[#0F8B80] hover:text-[#0F8B80] text-[#14171A] disabled:opacity-40 disabled:hover:border-[#E6E4DF] disabled:hover:text-[#14171A] disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0"
              >
                {isRtl ? (
                  <ChevronRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => scrollCarousel('next')}
                disabled={!canScrollNext}
                aria-label={t.nextAria}
                data-testid="instagram-carousel-next"
                className="w-10 h-10 rounded-full border border-[#E6E4DF] bg-white hover:border-[#0F8B80] hover:text-[#0F8B80] text-[#14171A] disabled:opacity-40 disabled:hover:border-[#E6E4DF] disabled:hover:text-[#14171A] disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0"
              >
                {isRtl ? (
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <ChevronRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Single-Row Smooth Horizontal Snap Carousel (8 Official Instagram Embeds) */}
        <div
          ref={trackRef}
          data-testid="instagram-carousel-track"
          className="mt-7 flex overflow-x-auto snap-x snap-mandatory gap-5 pb-4 scroll-smooth instagram-carousel-track"
        >
          {posts.map((post) => {
            const MediaIcon = post.kind === 'reel' ? Film : ImageIcon;
            const kindLabel = post.kind === 'reel' ? t.reelLabel : t.postLabel;

            return (
              <div
                key={post.id}
                data-testid="instagram-carousel-card"
                className="instagram-carousel-card min-w-[326px] max-w-[340px] shrink-0 snap-start rounded-[16px] border border-[#E6E4DF] bg-white overflow-hidden shadow-sm"
              >
                <blockquote
                  className="instagram-media w-full m-0 bg-white"
                  data-instgrm-permalink={post.permalink}
                  data-instgrm-version="14"
                >
                  {/* Clean Minimalist Fallback Shown While Official Embed Hydrates */}
                  <div className="min-h-[420px] p-6 flex flex-col justify-between bg-gradient-to-b from-[#F7F6F2] via-white to-[#F7F6F2]/70">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#14171A]">
                        <span className="w-7 h-7 rounded-full bg-[#E8F6F4] text-[#0F8B80] inline-flex items-center justify-center shrink-0">
                          <InstagramIcon className="w-3.5 h-3.5" />
                        </span>
                        <span dir="ltr">{INSTAGRAM_PROFILE_HANDLE}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#5A626A]">
                        <MediaIcon className="w-3.5 h-3.5 text-[#0F8B80]" strokeWidth={1.6} aria-hidden="true" />
                        <span>{kindLabel}</span>
                      </span>
                    </div>

                    <div className="my-auto py-12 flex flex-col items-center text-center">
                      <span className="w-14 h-14 rounded-full bg-white border border-[#E6E4DF] text-[#0F8B80] inline-flex items-center justify-center shadow-xs">
                        <MediaIcon className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                      <p className="mt-4 font-display text-[20px] font-medium text-[#14171A]">
                        BENDOUBAJ OPTIC
                      </p>
                      <p className="mt-1 text-[12.5px] text-[#5A626A]" dir="ltr">
                        {INSTAGRAM_PROFILE_HANDLE}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#E6E4DF] flex items-center justify-center">
                      <a
                        href={post.permalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] px-5 py-2 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <span>{t.viewPostLabel}</span>
                        <ArrowUpRight
                          className={`w-3.5 h-3.5 shrink-0 ${isRtl ? '-scale-x-100' : ''}`}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </blockquote>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
