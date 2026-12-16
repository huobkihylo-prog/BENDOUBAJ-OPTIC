import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanInstagramPermalink,
  getValidInstagramPosts,
  INSTAGRAM_POSTS,
  RAW_INSTAGRAM_POST_URLS,
} from './instagramPosts';

test('cleanInstagramPermalink strips query params and enforces canonical trailing slash', () => {
  assert.equal(
    cleanInstagramPermalink('https://www.instagram.com/reel/DgiYFR5oTuw/?bqrl=eWFnYjF3aTBmMjU2'),
    'https://www.instagram.com/reel/DgiYFR5oTuw/'
  );
  assert.equal(
    cleanInstagramPermalink('  https://instagram.com/p/DCcrz0OtYb5?igsh=abc#top  '),
    'https://www.instagram.com/p/DCcrz0OtYb5/'
  );
  assert.equal(
    cleanInstagramPermalink('https://m.instagram.com/reels/C9k7Oj4MojI'),
    'https://www.instagram.com/reel/C9k7Oj4MojI/'
  );
});

test('cleanInstagramPermalink ignores empty, invalid, non-Instagram, and placeholder links', () => {
  assert.equal(cleanInstagramPermalink(''), null);
  assert.equal(cleanInstagramPermalink('   '), null);
  assert.equal(cleanInstagramPermalink('https://www.instagram.com/reel/PLACEHOLDER_1/'), null);
  assert.equal(cleanInstagramPermalink('https://www.instagram.com/p/YOUR_POST_ID/'), null);
  assert.equal(cleanInstagramPermalink('https://www.instagram.com/reel/XXXXXXXXX/'), null);
  assert.equal(cleanInstagramPermalink('https://www.instagram.com/bendoubaj_optic/'), null);
  assert.equal(cleanInstagramPermalink('https://example.com/reel/DgiYFR5oTuw/'), null);
  assert.equal(cleanInstagramPermalink('javascript:alert(1)'), null);
});

test('all 8 configured @bendoubaj_optic Instagram URLs clean into valid posts in the requested priority order', () => {
  assert.equal(RAW_INSTAGRAM_POST_URLS.length, 8);
  assert.equal(INSTAGRAM_POSTS.length, 8);

  const expectedOrder = [
    'DCj_pTJtIcT',
    'DCcrz0OtYb5',
    'C_0-wP3Nq0E',
    'C9k7Oj4MojI',
    'DgiYFR5oTuw',
    'DU_yTEUjB3t',
    'C_bOnb8MuAv',
    'C5oX9YSsp5v',
  ];
  assert.deepEqual(
    INSTAGRAM_POSTS.map((p) => p.shortcode),
    expectedOrder
  );

  const expectedKinds = ['reel', 'post', 'post', 'reel', 'reel', 'reel', 'reel', 'reel'];
  assert.deepEqual(
    INSTAGRAM_POSTS.map((p) => p.kind),
    expectedKinds
  );

  for (const post of INSTAGRAM_POSTS) {
    assert.ok(post.permalink.startsWith('https://www.instagram.com/'));
    assert.ok(post.permalink.endsWith('/'));
    assert.equal(post.permalink.includes('?'), false);
  }
});

test('getValidInstagramPosts skips empty/placeholder entries and deduplicates identical permalinks', () => {
  const result = getValidInstagramPosts([
    '',
    'https://www.instagram.com/reel/DgiYFR5oTuw/?igsh=111',
    'https://www.instagram.com/reel/DgiYFR5oTuw/?utm_source=222',
    'https://www.instagram.com/p/PLACEHOLDER_ID/',
    'https://www.instagram.com/p/DCcrz0OtYb5',
  ]);

  assert.equal(result.length, 2);
  assert.equal(result[0].permalink, 'https://www.instagram.com/reel/DgiYFR5oTuw/');
  assert.equal(result[1].permalink, 'https://www.instagram.com/p/DCcrz0OtYb5/');
});
