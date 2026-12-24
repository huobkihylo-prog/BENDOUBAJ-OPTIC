import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRss2JsonUrl,
  extractHeadlineAndSource,
  formatNewsDate,
  getNewsCacheKey,
  GOOGLE_NEWS_RSS_URLS,
  isSafeExternalHttpUrl,
  NEWS_CACHE_TTL_MS,
  parseRss2JsonResponse,
  readCachedNews,
  stripHtmlToText,
  writeCachedNews,
  type StorageLike,
} from './newsFeed.ts';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('buildRss2JsonUrl encodes language-specific Google News RSS URL directly without any API key', () => {
  const frUrl = buildRss2JsonUrl('fr');
  assert.equal(
    frUrl,
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(GOOGLE_NEWS_RSS_URLS.fr)}`
  );
  assert.ok(!frUrl.includes('api_key='));

  const arUrl = buildRss2JsonUrl('ar');
  assert.equal(
    arUrl,
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(GOOGLE_NEWS_RSS_URLS.ar)}`
  );

  const enUrl = buildRss2JsonUrl('en');
  assert.equal(
    enUrl,
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(GOOGLE_NEWS_RSS_URLS.en)}`
  );
});

test('stripHtmlToText removes raw HTML tags and decodes common entities', () => {
  const raw =
    '<a href="https://example.com">Sant&eacute; &amp; Myopie</a> &nbsp; <font color="#6f6f6f">Le Matin</font><script>alert(1)</script>';
  const cleaned = stripHtmlToText(raw);
  assert.ok(!cleaned.includes('<a'));
  assert.ok(!cleaned.includes('<script'));
  assert.ok(cleaned.includes('& Myopie'));
  assert.ok(cleaned.includes('Le Matin'));
});

test('extractHeadlineAndSource cleanly separates publisher and strips duplicated Google News snippet', () => {
  const res = extractHeadlineAndSource(
    'Prévenir la myopie chez les enfants grâce à la lumière naturelle - Le Figaro Santé',
    '',
    '<a href="https://news.google.com/rss/articles/abc">Prévenir la myopie chez les enfants grâce à la lumière naturelle</a>&nbsp;&nbsp;<font color="#6f6f6f">Le Figaro Santé</font>',
    'fr'
  );
  assert.equal(res.title, 'Prévenir la myopie chez les enfants grâce à la lumière naturelle');
  assert.equal(res.source, 'Le Figaro Santé');
  assert.equal(res.snippet, '');
});

test('parseRss2JsonResponse sanitizes items, rejects unsafe URLs, and limits to 6 items', () => {
  const payload = {
    status: 'ok',
    items: [
      {
        title: 'Breakthrough in Myopia Control Lenses - Optometry Times',
        link: 'https://optometrytimes.com/myopia-2026',
        pubDate: '2026-12-10 09:30:00',
        description: '<p>New clinical findings highlight significant slowing of pediatric myopia progression.</p>',
      },
      {
        title: 'Unsafe script link - Bad Source',
        link: 'javascript:alert(1)',
        pubDate: '2026-12-10 09:30:00',
        description: 'Should be ignored',
      },
      {
        title: 'Breakthrough in Myopia Control Lenses - Optometry Times',
        link: 'https://optometrytimes.com/myopia-2026',
        pubDate: '2026-12-10 09:30:00',
        description: 'Duplicate link should be skipped',
      },
    ],
  };

  const parsed = parseRss2JsonResponse(payload, 'en', 6);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, 'Breakthrough in Myopia Control Lenses');
  assert.equal(parsed[0].source, 'Optometry Times');
  assert.equal(
    parsed[0].snippet,
    'New clinical findings highlight significant slowing of pediatric myopia progression.'
  );
  assert.equal(isSafeExternalHttpUrl('https://news.google.com/article'), true);
  assert.equal(isSafeExternalHttpUrl('javascript:void(0)'), false);
});

test('per-language 2-hour cache returns fresh entries and expires after TTL', () => {
  const storage = createMemoryStorage();
  const sample = [
    {
      id: 'fr-1',
      title: 'Santé visuelle et écrans',
      snippet: 'Les bons réflexes au bureau.',
      source: 'Santé Magazine',
      url: 'https://example.com/vision',
      pubDate: '2026-12-10 10:00:00',
    },
  ];

  const t0 = 1_700_000_000_000;
  writeCachedNews('fr', sample, storage, t0);

  // Within 2 hours -> cache hit for FR, cache miss for AR
  const hit = readCachedNews('fr', storage, t0 + NEWS_CACHE_TTL_MS - 1000);
  assert.ok(hit);
  assert.equal(hit.articles.length, 1);
  assert.equal(readCachedNews('ar', storage, t0 + 1000), null);

  // Past 2 hours -> expired
  const expired = readCachedNews('fr', storage, t0 + NEWS_CACHE_TTL_MS + 1000);
  assert.equal(expired, null);
});

test('readCachedNews drops tampered localStorage entries with javascript: URLs and strips HTML', () => {
  const storage = createMemoryStorage();
  const t0 = 1_700_000_000_000;
  storage.setItem(
    getNewsCacheKey('fr'),
    JSON.stringify({
      cachedAt: t0,
      articles: [
        {
          id: 'evil-1',
          title: '<img src=x onerror=alert(1)> Bad',
          snippet: 'Malicious',
          source: 'Evil',
          url: 'javascript:alert(1)',
          pubDate: '2026-12-10 10:00:00',
        },
        {
          id: 'safe-1',
          title: '<b>Santé visuelle</b>',
          snippet: '<script>x()</script>Conseils optiques',
          source: 'Optic News',
          url: 'https://example.com/safe-article',
          pubDate: '2026-12-10 10:00:00',
        },
      ],
    })
  );

  const parsed = readCachedNews('fr', storage, t0 + 5000);
  assert.ok(parsed);
  assert.equal(parsed.articles.length, 1);
  assert.equal(parsed.articles[0].url, 'https://example.com/safe-article');
  assert.equal(parsed.articles[0].title, 'Santé visuelle');
  assert.ok(!parsed.articles[0].snippet.includes('<script'));
});

test('formatNewsDate handles rss2json UTC timestamp cleanly across FR, AR, and EN', () => {
  const frDate = formatNewsDate('2026-12-10 09:30:00', 'fr');
  const arDate = formatNewsDate('2026-12-10 09:30:00', 'ar');
  const enDate = formatNewsDate('2026-12-10 09:30:00', 'en');
  assert.ok(frDate.includes('2026'));
  assert.ok(arDate.length > 0);
  assert.ok(enDate.includes('2026'));
  assert.equal(formatNewsDate('not-a-date', 'fr'), '');
});
