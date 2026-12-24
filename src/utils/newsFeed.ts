import type { Language } from '../types/store';

export interface NewsArticle {
  id: string;
  title: string;
  snippet: string;
  source: string;
  url: string;
  pubDate: string;
}

export interface CachedNewsEntry {
  cachedAt: number;
  articles: NewsArticle[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export const NEWS_CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
export const NEWS_CACHE_PREFIX = 'bendoubaj_eye_news_v1_';

export const GOOGLE_NEWS_RSS_URLS: Record<Language, string> = {
  fr: 'https://news.google.com/rss/search?q=ophtalmologie+OR+optom%C3%A9trie+OR+%22sant%C3%A9+visuelle%22+OR+myopie&hl=fr&gl=MA&ceid=MA:fr',
  ar: 'https://news.google.com/rss/search?q=%D8%B7%D8%A8+%D8%A7%D9%84%D8%B9%D9%8A%D9%88%D9%86+OR+%D8%B5%D8%AD%D8%A9+%D8%A7%D9%84%D8%B9%D9%8A%D9%86+OR+%D8%A7%D9%84%D8%A8%D8%B5%D8%B1%D9%8A%D8%A7%D8%AA&hl=ar&gl=MA&ceid=MA:ar',
  en: 'https://news.google.com/rss/search?q=ophthalmology+OR+optometry+OR+%22eye+health%22+OR+%22vision+care%22&hl=en&gl=US&ceid=US:en',
};

const FALLBACK_SOURCE_BY_LANG: Record<Language, string> = {
  fr: 'Santé Visuelle',
  ar: 'طب العيون',
  en: 'Eye Health',
};

export function buildRss2JsonUrl(lang: Language): string {
  const rssUrl = GOOGLE_NEWS_RSS_URLS[lang];
  return `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
}

const NAMED_HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
  ndash: '–',
  mdash: '—',
  hellip: '…',
};

export function decodeHtmlEntities(text: string): string {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (_match, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const codePoint = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : '';
    }
    if (entity.startsWith('#')) {
      const codePoint = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : '';
    }
    return NAMED_HTML_ENTITIES[entity.toLowerCase()] ?? '';
  });
}

export function stripHtmlToText(raw: string): string {
  if (!raw) return '';
  // Remove script/style blocks defensively, then strip all HTML tags
  const withoutBlocks = raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const withoutTags = withoutBlocks.replace(/<[^>]*>/g, ' ');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

export function isSafeExternalHttpUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeForComparison(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function extractHeadlineAndSource(
  rawTitle: string,
  rawAuthor: string | undefined,
  rawDescription: string | undefined,
  lang: Language
): { title: string; source: string; snippet: string } {
  const cleanTitle = stripHtmlToText(rawTitle);
  let title = cleanTitle;
  let source = stripHtmlToText(rawAuthor ?? '');

  // Google News titles typically end with " - Publisher Name"
  const lastDashIdx = cleanTitle.lastIndexOf(' - ');
  if (lastDashIdx > 12 && lastDashIdx < cleanTitle.length - 3) {
    const candidateHeadline = cleanTitle.slice(0, lastDashIdx).trim();
    const candidateSource = cleanTitle.slice(lastDashIdx + 3).trim();
    if (candidateSource.length >= 2 && candidateSource.length <= 56) {
      title = candidateHeadline;
      if (!source) {
        source = candidateSource;
      }
    }
  }

  // Extract publisher from <font> tag in Google News RSS description if still missing
  if (!source && rawDescription) {
    const fontMatch = rawDescription.match(/<font[^>]*>([^<]+)<\/font>/i);
    if (fontMatch?.[1]) {
      source = stripHtmlToText(fontMatch[1]);
    }
  }

  if (!source) {
    source = FALLBACK_SOURCE_BY_LANG[lang];
  }

  // Clean description snippet and avoid repeating the exact headline/source verbatim
  let snippet = stripHtmlToText(rawDescription ?? '');
  if (snippet) {
    const normSnippet = normalizeForComparison(snippet);
    const normTitle = normalizeForComparison(title);
    const normFull = normalizeForComparison(`${title} ${source}`);

    if (
      normSnippet === normTitle ||
      normSnippet === normFull ||
      normSnippet.startsWith(normTitle)
    ) {
      // Remove leading duplicated title and trailing source name if Google News only echoed them
      const withoutDupTitle = snippet.slice(title.length).replace(/^[\s\-–—:|]+/, '').trim();
      const withoutDupSource =
        source && withoutDupTitle.toLowerCase().endsWith(source.toLowerCase())
          ? withoutDupTitle.slice(0, -source.length).replace(/[\s\-–—:|]+$/, '').trim()
          : withoutDupTitle;
      snippet = withoutDupSource.length >= 24 ? withoutDupSource : '';
    }
  }

  if (snippet.length > 165) {
    snippet = `${snippet.slice(0, 162).trimEnd()}…`;
  }

  return { title, source, snippet };
}

interface RawRssItem {
  title?: unknown;
  link?: unknown;
  pubDate?: unknown;
  description?: unknown;
  author?: unknown;
  guid?: unknown;
}

interface RawRssResponse {
  status?: unknown;
  items?: unknown;
}

export function parseRss2JsonResponse(
  payload: unknown,
  lang: Language,
  maxItems = 6
): NewsArticle[] {
  if (!payload || typeof payload !== 'object') return [];
  const data = payload as RawRssResponse;
  if (data.status !== 'ok' || !Array.isArray(data.items)) return [];

  const seenUrls = new Set<string>();
  const articles: NewsArticle[] = [];

  for (let i = 0; i < data.items.length && articles.length < maxItems; i += 1) {
    const item = data.items[i] as RawRssItem;
    const rawLink = typeof item.link === 'string' ? item.link.trim() : '';
    const rawTitle = typeof item.title === 'string' ? item.title : '';
    if (!rawTitle || !isSafeExternalHttpUrl(rawLink)) continue;
    if (seenUrls.has(rawLink)) continue;
    seenUrls.add(rawLink);

    const rawAuthor = typeof item.author === 'string' ? item.author : undefined;
    const rawDescription = typeof item.description === 'string' ? item.description : undefined;
    const pubDate = typeof item.pubDate === 'string' ? item.pubDate.trim() : '';

    const { title, source, snippet } = extractHeadlineAndSource(
      rawTitle,
      rawAuthor,
      rawDescription,
      lang
    );

    if (!title) continue;

    const rawId = typeof item.guid === 'string' && item.guid.trim() ? item.guid.trim() : rawLink;
    articles.push({
      id: `${lang}-${i}-${rawId.slice(-18)}`,
      title,
      snippet,
      source,
      url: rawLink,
      pubDate,
    });
  }

  return articles;
}

export function formatNewsDate(pubDate: string, lang: Language): string {
  if (!pubDate) return '';
  // rss2json returns "YYYY-MM-DD HH:mm:ss" (UTC); normalize space to T for reliable parsing
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(pubDate)
    ? `${pubDate.replace(' ', 'T')}Z`
    : pubDate;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return '';

  const locale = lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-US' : 'fr-FR';
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export function getNewsCacheKey(lang: Language): string {
  return `${NEWS_CACHE_PREFIX}${lang}`;
}

export function readCachedNews(
  lang: Language,
  storage: StorageLike | null | undefined,
  nowMs = Date.now()
): CachedNewsEntry | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(getNewsCacheKey(lang));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedNewsEntry>;
    if (
      typeof parsed.cachedAt !== 'number' ||
      !Array.isArray(parsed.articles) ||
      parsed.articles.length === 0
    ) {
      return null;
    }
    if (nowMs - parsed.cachedAt > NEWS_CACHE_TTL_MS) {
      return null;
    }

    const safeArticles: NewsArticle[] = [];
    for (const entry of parsed.articles.slice(0, 12)) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Partial<NewsArticle>;
      if (
        typeof item.id !== 'string' ||
        typeof item.title !== 'string' ||
        typeof item.source !== 'string' ||
        typeof item.url !== 'string' ||
        !isSafeExternalHttpUrl(item.url)
      ) {
        continue;
      }
      safeArticles.push({
        id: item.id.slice(0, 80),
        title: stripHtmlToText(item.title).slice(0, 240),
        snippet: typeof item.snippet === 'string' ? stripHtmlToText(item.snippet).slice(0, 200) : '',
        source: stripHtmlToText(item.source).slice(0, 80),
        url: item.url.trim(),
        pubDate: typeof item.pubDate === 'string' ? item.pubDate.slice(0, 48) : '',
      });
    }

    if (safeArticles.length === 0) {
      return null;
    }

    return {
      cachedAt: parsed.cachedAt,
      articles: safeArticles,
    };
  } catch {
    return null;
  }
}

export function writeCachedNews(
  lang: Language,
  articles: NewsArticle[],
  storage: StorageLike | null | undefined,
  nowMs = Date.now()
): void {
  if (!storage || articles.length === 0) return;
  try {
    const entry: CachedNewsEntry = {
      cachedAt: nowMs,
      articles,
    };
    storage.setItem(getNewsCacheKey(lang), JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export async function fetchEyeHealthNews(
  lang: Language,
  options: {
    forceRefresh?: boolean;
    signal?: AbortSignal;
    storage?: StorageLike | null;
  } = {}
): Promise<{ articles: NewsArticle[]; fromCache: boolean; updatedAt: number }> {
  const storage =
    options.storage !== undefined
      ? options.storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!options.forceRefresh) {
    const cached = readCachedNews(lang, storage);
    if (cached) {
      return {
        articles: cached.articles,
        fromCache: true,
        updatedAt: cached.cachedAt,
      };
    }
  }

  const endpoint = buildRss2JsonUrl(lang);
  const timeoutController = new AbortController();
  const timeoutId = globalThis.setTimeout(() => timeoutController.abort(), 10000);

  const forwardAbort = () => timeoutController.abort();
  options.signal?.addEventListener('abort', forwardAbort);

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      signal: timeoutController.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('NEWS_FETCH_FAILED');
    }

    const payload: unknown = await response.json();
    const articles = parseRss2JsonResponse(payload, lang, 6);

    if (articles.length === 0) {
      throw new Error('NEWS_EMPTY');
    }

    const now = Date.now();
    writeCachedNews(lang, articles, storage, now);
    return {
      articles,
      fromCache: false,
      updatedAt: now,
    };
  } finally {
    globalThis.clearTimeout(timeoutId);
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}
