import test from 'node:test';
import assert from 'node:assert/strict';
import { getLocalizedSeoMeta } from './seo';

test('getLocalizedSeoMeta returns localized Chichaoua titles, directions, and og locales for FR, AR, EN', () => {
  const fr = getLocalizedSeoMeta('fr');
  assert.equal(fr.lang, 'fr');
  assert.equal(fr.dir, 'ltr');
  assert.equal(fr.ogLocale, 'fr_MA');
  assert.match(fr.title, /BENDOUBAJ OPTIC & OPTOMETRY/);
  assert.match(fr.title, /Chichaoua/);

  const ar = getLocalizedSeoMeta('ar');
  assert.equal(ar.lang, 'ar');
  assert.equal(ar.dir, 'rtl');
  assert.equal(ar.ogLocale, 'ar_MA');
  assert.match(ar.title, /شيشاوة/);

  const en = getLocalizedSeoMeta('en');
  assert.equal(en.lang, 'en');
  assert.equal(en.dir, 'ltr');
  assert.equal(en.ogLocale, 'en_US');
  assert.match(en.title, /Chichaoua/);
});
