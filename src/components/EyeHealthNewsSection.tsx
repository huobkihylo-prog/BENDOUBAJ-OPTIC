import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Newspaper, RefreshCw } from 'lucide-react';
import type { Language } from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import {
  fetchEyeHealthNews,
  formatNewsDate,
  isSafeExternalHttpUrl,
  type NewsArticle,
} from '../utils/newsFeed';
import { ScrollReveal } from './ScrollReveal';

interface EyeHealthNewsSectionProps {
  lang: Language;
}

export const EyeHealthNewsSection: React.FC<EyeHealthNewsSectionProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang].news;
  const isRtl = lang === 'ar';

  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const activeRequestRef = useRef<AbortController | null>(null);

  const loadNews = useCallback(
    async (forceRefresh = false) => {
      activeRequestRef.current?.abort();
      const controller = new AbortController();
      activeRequestRef.current = controller;

      if (forceRefresh) {
        setIsRefreshing(true);
      } else {
        setStatus('loading');
      }

      try {
        const result = await fetchEyeHealthNews(lang, {
          forceRefresh,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;
        setArticles(result.articles.slice(0, 3));
        setStatus('ready');
      } catch {
        if (controller.signal.aborted) return;
        setArticles((prev) => {
          if (forceRefresh && prev.length > 0) {
            setStatus('ready');
            return prev;
          }
          setStatus('error');
          return [];
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsRefreshing(false);
        }
      }
    },
    [lang]
  );

  useEffect(() => {
    void loadNews(false);
    return () => {
      activeRequestRef.current?.abort();
    };
  }, [loadNews]);

  return (
    <section
      id="actualites"
      className="scroll-mt-20 bg-white py-10 lg:py-14 border-b border-[#E6E4DF]"
      aria-labelledby="eye-news-heading"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
        {/* Compact Editorial Header + Subtle Refresh Action */}
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="max-w-[58ch]">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5A626A]">
              {t.eyebrow}
            </p>
            <h2
              id="eye-news-heading"
              className="mt-1.5 font-display text-[clamp(1.65rem,2.6vw,2.2rem)] font-medium text-[#14171A] leading-[1.1]"
            >
              {t.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => void loadNews(true)}
            disabled={status === 'loading' || isRefreshing}
            aria-label={t.refreshLabel}
            title={t.refreshLabel}
            className="self-start sm:self-end w-9 h-9 rounded-full border border-[#E6E4DF] bg-[#F7F6F2] hover:border-[#0F8B80] hover:bg-white text-[#14171A] hover:text-[#0F8B80] disabled:opacity-50 inline-flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0"
          >
            <RefreshCw
              className={`w-4 h-4 ${status === 'loading' || isRefreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        </ScrollReveal>

        {/* Compact Loading Skeleton State (3 Cards on 1 Row) */}
        {status === 'loading' && (
          <div
            className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4"
            aria-busy="true"
            aria-label={t.loadingLabel}
          >
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[146px] animate-pulse"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="h-5 w-24 rounded-full bg-[#E8F6F4]" />
                    <div className="h-3.5 w-16 rounded bg-[#E6E4DF]" />
                  </div>
                  <div className="space-y-2 pt-0.5">
                    <div className="h-3.5 w-full rounded bg-[#E6E4DF]" />
                    <div className="h-3.5 w-5/6 rounded bg-[#E6E4DF]" />
                  </div>
                </div>
                <div className="pt-3 border-t border-[#E6E4DF]">
                  <div className="h-3.5 w-16 rounded bg-[#E6E4DF]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Polite Offline / Temporary Timeout State */}
        {status === 'error' && (
          <div
            className="mt-6 rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] px-6 py-8 text-center"
            data-testid="news-empty-state"
          >
            <div className="w-10 h-10 rounded-full bg-white border border-[#E6E4DF] text-[#0F8B80] mx-auto flex items-center justify-center">
              <Newspaper className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="mt-3 font-display text-[20px] font-medium text-[#14171A]">
              {t.emptyTitle}
            </p>
            <p className="mt-1.5 text-[13.5px] text-[#5A626A] max-w-md mx-auto leading-relaxed">
              {t.emptyBody}
            </p>
            <button
              type="button"
              onClick={() => void loadNews(true)}
              className="mt-4 min-h-[40px] px-5 py-2 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span>{t.retryBtn}</span>
            </button>
          </div>
        )}

        {/* Compact Single-Row News Strip (Max 3 Articles, 2-Line Title, Short Link) */}
        {status === 'ready' && articles.length > 0 && (
          <div
            className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4"
            data-testid="eye-news-grid"
          >
            {articles.map((article, idx) => {
              const formattedDate = formatNewsDate(article.pubDate, lang);
              const safeUrl = isSafeExternalHttpUrl(article.url) ? article.url : '#';
              return (
                <ScrollReveal key={article.id} delayMs={(idx % 3) * 65} className="flex">
                  <article className="group w-full rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-all duration-300 hover:border-[#0F8B80]/45 hover:shadow-luxury">
                    <div>
                      {/* Top Row: Mint Publisher Badge + Formatted Date */}
                      <div className="flex items-center justify-between gap-2.5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E8F6F4] text-[#0B6E65] text-[11px] font-semibold max-w-[64%] truncate">
                          {article.source}
                        </span>
                        {formattedDate && (
                          <time
                            dateTime={article.pubDate}
                            className="text-[11.5px] text-[#8C949C] tabular-price whitespace-nowrap shrink-0"
                          >
                            {formattedDate}
                          </time>
                        )}
                      </div>

                      {/* Clamped 2-Line Headline Only (No Long Snippet) */}
                      <h3 className="mt-3 text-[14.5px] font-semibold text-[#14171A] leading-[1.42] line-clamp-2 group-hover:text-[#0B6E65] transition-colors">
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F8B80] rounded-sm"
                        >
                          {article.title}
                        </a>
                      </h3>
                    </div>

                    {/* Short Compact External Link ("Lire ↗" / "اقرأ ↗" / "Read ↗") */}
                    <div className="pt-3 border-t border-[#E6E4DF] flex items-center justify-between">
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0F8B80] hover:text-[#0B6E65] transition-colors"
                      >
                        <span>{t.readArticle}</span>
                        <ArrowUpRight
                          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 ${
                            isRtl
                              ? '-scale-x-100 group-hover:-translate-x-0.5'
                              : 'group-hover:translate-x-0.5'
                          }`}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
