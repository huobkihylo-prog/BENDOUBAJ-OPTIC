import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Newspaper, RefreshCw } from 'lucide-react';
import type { Language } from '../types/store';
import { TRANSLATIONS } from '../data/translations';
import { fetchEyeHealthNews, formatNewsDate, type NewsArticle } from '../utils/newsFeed';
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
        setArticles(result.articles.slice(0, 6));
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
      className="scroll-mt-20 bg-white py-16 lg:py-24 border-b border-[#E6E4DF]"
      aria-labelledby="eye-news-heading"
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-12">
        {/* Compact Editorial Header + Subtle Refresh Action */}
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-[58ch]">
            <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.14em] text-[#5A626A]">
              {t.eyebrow}
            </p>
            <h2
              id="eye-news-heading"
              className="mt-2 font-display text-[clamp(1.95rem,3.3vw,2.75rem)] font-medium text-[#14171A] leading-[1.1]"
            >
              {t.title}
            </h2>
            <p className="mt-2.5 text-[14px] sm:text-[15px] text-[#5A626A] leading-[1.6]">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadNews(true)}
            disabled={status === 'loading' || isRefreshing}
            aria-label={t.refreshLabel}
            title={t.refreshLabel}
            className="self-start sm:self-end w-10 h-10 rounded-full border border-[#E6E4DF] bg-[#F7F6F2] hover:border-[#0F8B80] hover:bg-white text-[#14171A] hover:text-[#0F8B80] disabled:opacity-50 inline-flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0"
          >
            <RefreshCw
              className={`w-4 h-4 ${status === 'loading' || isRefreshing ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        </ScrollReveal>

        {/* Loading Skeleton State (3 Alabaster Cards) */}
        {status === 'loading' && (
          <div
            className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            aria-busy="true"
            aria-label={t.loadingLabel}
          >
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] p-6 flex flex-col justify-between gap-6 min-h-[228px] animate-pulse"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="h-6 w-28 rounded-full bg-[#E8F6F4]" />
                    <div className="h-4 w-20 rounded bg-[#E6E4DF]" />
                  </div>
                  <div className="space-y-2.5 pt-1">
                    <div className="h-4 w-full rounded bg-[#E6E4DF]" />
                    <div className="h-4 w-11/12 rounded bg-[#E6E4DF]" />
                    <div className="h-4 w-2/3 rounded bg-[#E6E4DF]" />
                  </div>
                  <div className="space-y-2 pt-1">
                    <div className="h-3.5 w-full rounded bg-[#E6E4DF]/75" />
                    <div className="h-3.5 w-4/5 rounded bg-[#E6E4DF]/75" />
                  </div>
                </div>
                <div className="pt-4 border-t border-[#E6E4DF]">
                  <div className="h-4 w-28 rounded bg-[#E6E4DF]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Polite Offline / Temporary Timeout State */}
        {status === 'error' && (
          <div
            className="mt-8 rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] px-6 py-12 text-center"
            data-testid="news-empty-state"
          >
            <div className="w-12 h-12 rounded-full bg-white border border-[#E6E4DF] text-[#0F8B80] mx-auto flex items-center justify-center">
              <Newspaper className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-[22px] font-medium text-[#14171A]">
              {t.emptyTitle}
            </p>
            <p className="mt-2 text-[14px] text-[#5A626A] max-w-md mx-auto leading-relaxed">
              {t.emptyBody}
            </p>
            <button
              type="button"
              onClick={() => void loadNews(true)}
              className="mt-6 min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F8B80] hover:bg-[#0B6E65] text-white text-[14px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>{t.retryBtn}</span>
            </button>
          </div>
        )}

        {/* Live Pure Editorial Typographic News Cards (3 to 6 cards) */}
        {status === 'ready' && articles.length > 0 && (
          <div
            className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            data-testid="eye-news-grid"
          >
            {articles.map((article, idx) => {
              const formattedDate = formatNewsDate(article.pubDate, lang);
              return (
                <ScrollReveal key={article.id} delayMs={(idx % 3) * 75} className="flex">
                  <article className="group w-full rounded-[16px] bg-[#F7F6F2] border border-[#E6E4DF] p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:border-[#0F8B80]/45 hover:shadow-luxury">
                  <div>
                    {/* Top Row: Mint Publisher Badge + Formatted Date */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E8F6F4] text-[#0B6E65] text-[11px] font-semibold max-w-[66%] truncate">
                        {article.source}
                      </span>
                      {formattedDate && (
                        <time
                          dateTime={article.pubDate}
                          className="text-[12px] text-[#8C949C] tabular-price whitespace-nowrap shrink-0"
                        >
                          {formattedDate}
                        </time>
                      )}
                    </div>

                    {/* Middle: Crisp Clamped Headline + Optional Clean Snippet */}
                    <h3 className="mt-4 text-[16px] font-semibold text-[#14171A] leading-[1.45] line-clamp-3 group-hover:text-[#0B6E65] transition-colors">
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F8B80] rounded-sm"
                      >
                        {article.title}
                      </a>
                    </h3>

                    {article.snippet && (
                      <p className="mt-2.5 text-[13px] text-[#5A626A] leading-[1.6] line-clamp-2">
                        {article.snippet}
                      </p>
                    )}
                  </div>

                  {/* Bottom: External Article Link */}
                  <div className="pt-4 border-t border-[#E6E4DF] flex items-center justify-between">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0F8B80] hover:text-[#0B6E65] transition-colors"
                    >
                      <span>{t.readArticle}</span>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 ${
                          isRtl ? '-scale-x-100 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
                        }`}
                        strokeWidth={1.5}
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
