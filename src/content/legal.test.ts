import test from 'node:test';
import assert from 'node:assert/strict';
import { LEGAL } from './legal.ts';

const words = (path: keyof typeof LEGAL, lang: 0 | 1) => { const d = LEGAL[path]; return [d.intro, ...d.sections.flatMap(s => [s.h, ...s.body.flatMap(b => Array.isArray(b[0]) ? b as [string, string][] : [b as [string, string]])])].map(p => p[lang]); };

test('both legal pages are written in full in English and Nepali', () => {
  for (const path of ['/privacy', '/terms'] as const) {
    for (const s of words(path, 0)) assert.match(s, /[a-z]/, path);
    for (const s of words(path, 1)) assert.match(s, /[\u0900-\u097F]/, `${path} has an untranslated line: ${s}`);
    for (const d of LEGAL[path].desc) assert.ok(d.length <= 160, `${path} description is cut in search results: ${d.length}`);
  }
});

test('the privacy policy names everything the booking form saves and who can see it', () => {
  const text = words('/privacy', 0).join('\n');
  for (const fact of [/number plate/, /name/, /mobile number/, /day and time/, /database/, /WhatsApp/, /anyone who knows the number plate/, /Google Maps/, /cookie/]) assert.match(text, fact);
});

test('every page in the sitemap can be opened at its English address', async () => {
  const { readFileSync } = await import('node:fs'), { default: config } = await import('../../next.config.ts');
  const listed = [...readFileSync('src/app/sitemap.ts', 'utf8').match(/\.\.\.\[([^\]]+)\]/)![1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  const rules = await config.rewrites!() as { beforeFiles: { source: string }[] };
  assert.ok(listed.includes('/privacy') && listed.includes('/terms'));
  for (const path of listed) assert.ok(rules.beforeFiles.some(r => r.source === path), `${path} is missing from PAGES in next.config.ts`);
});
