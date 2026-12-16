export const INSTAGRAM_PROFILE_HANDLE = '@bendoubaj_optic';
export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/bendoubaj_optic/';

/**
 * Liste des 8 publications Instagram (@bendoubaj_optic) affichées dans le carrousel.
 * Vous pouvez coller directement les liens copiés depuis l'application Instagram :
 * les paramètres après "?" sont nettoyés automatiquement et les lignes vides sont ignorées.
 */
export const RAW_INSTAGRAM_POST_URLS: readonly string[] = [
  'https://www.instagram.com/reel/DCj_pTJtIcT/?jplx=bDV0a3hreWlweTZk',
  'https://www.instagram.com/p/DCcrz0OtYb5/?jplx=MWdhMW9wanZldnJ3dA==',
  'https://www.instagram.com/p/C_0-wP3Nq0E/?dmpr=M2t5cnJhaHIxMDFk',
  'https://www.instagram.com/reel/C9k7Oj4MojI/?lqvp=MWk0ZzUzYm1jazU3aA==',
  'https://www.instagram.com/reel/DgiYFR5oTuw/?bqrl=eWFnYjF3aTBmMjU2',
  'https://www.instagram.com/reel/DU_yTEUjB3t/?knvt=MTFwMmRuYWNmN3h0dQ==',
  'https://www.instagram.com/reel/C_bOnb8MuAv/?dmpr=MTVqYzZ5ajNobDlyZw==',
  'https://www.instagram.com/reel/C5oX9YSsp5v/?dmpr=d2p5aHBua3d0bGJr',
];

export interface InstagramPostItem {
  id: string;
  shortcode: string;
  kind: 'reel' | 'post';
  permalink: string;
}

const PLACEHOLDER_PATTERN =
  /placeholder|your[_-]?|example|changeme|replace|todo|xxxx|<[^>]+>|\[[^\]]+\]/i;

const VALID_INSTAGRAM_HOSTS = new Set([
  'instagram.com',
  'www.instagram.com',
  'm.instagram.com',
]);

/**
 * Nettoie un lien Instagram copié depuis l'application :
 * - Supprime tout ce qui suit "?" ou "#"
 * - Force le protocole HTTPS et le domaine canonique www.instagram.com
 * - Force un "/" final
 * - Ignore toute chaîne vide, invalide ou au format placeholder
 */
export function cleanInstagramPermalink(rawUrl: string): string | null {
  if (typeof rawUrl !== 'string') return null;

  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Strip query string and hash fragment first
  const withoutQueryOrHash = trimmed.split(/[?#]/)[0]?.trim() ?? '';
  if (!withoutQueryOrHash) return null;

  if (PLACEHOLDER_PATTERN.test(withoutQueryOrHash)) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(withoutQueryOrHash);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  if (!VALID_INSTAGRAM_HOSTS.has(parsed.hostname.toLowerCase())) {
    return null;
  }

  // Match /reel/<shortcode>, /reels/<shortcode>, /p/<shortcode>, or /tv/<shortcode>
  const match = parsed.pathname.match(/^\/(reel|reels|p|tv)\/([A-Za-z0-9_-]{5,40})\/?$/i);
  if (!match) {
    return null;
  }

  const rawType = match[1].toLowerCase();
  const normalizedType = rawType === 'reels' ? 'reel' : rawType;
  const shortcode = match[2];

  if (PLACEHOLDER_PATTERN.test(shortcode)) {
    return null;
  }

  return `https://www.instagram.com/${normalizedType}/${shortcode}/`;
}

/**
 * Retourne uniquement les publications Instagram valides, nettoyées et dédupliquées.
 */
export function getValidInstagramPosts(
  rawUrls: readonly string[] = RAW_INSTAGRAM_POST_URLS
): InstagramPostItem[] {
  const seen = new Set<string>();
  const validPosts: InstagramPostItem[] = [];

  for (const raw of rawUrls) {
    const permalink = cleanInstagramPermalink(raw);
    if (!permalink || seen.has(permalink)) continue;

    seen.add(permalink);
    const match = permalink.match(/^https:\/\/www\.instagram\.com\/(reel|p|tv)\/([^/]+)\/$/);
    if (!match) continue;

    const kind: 'reel' | 'post' = match[1] === 'p' ? 'post' : 'reel';
    const shortcode = match[2];

    validPosts.push({
      id: `ig-${shortcode}`,
      shortcode,
      kind,
      permalink,
    });
  }

  return validPosts;
}

export const INSTAGRAM_POSTS: InstagramPostItem[] = getValidInstagramPosts(RAW_INSTAGRAM_POST_URLS);
