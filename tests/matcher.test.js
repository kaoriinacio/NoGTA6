// Regression test for the word matcher (extension/words.js).
// Teste de regressão do detector de palavras (extension/words.js).
//
// Run / Rodar:        node --test
// Regenerate cases / Regerar os casos (after changing the lists on purpose):
//                     node tests/gen_cases.js > tests/cases.tsv
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

global.self = global;
require(path.join(__dirname, '..', 'extension', 'words.js'));
const N = self.NOGTA;

const SETTINGS = {
  normal: {},
  paranoid: { mode: 'paranoid' },
  no5: { groups: { gta5: false } },
  extra: { extraStrong: ['video', 'gta 7 rumor'] }
};

const rows = fs.readFileSync(path.join(__dirname, 'cases.tsv'), 'utf8')
  .split('\n').filter(Boolean).map(l => l.split('\t'));

test('cases.tsv has rows for every settings profile', () => {
  for (const k of Object.keys(SETTINGS)) assert.ok(rows.some(r => r[0] === k), k);
});

for (const [profile, text, expected = ''] of rows) {
  test(`[${profile}] ${text}`, () => {
    const c = N.compile(N.normalizeSettings(SETTINGS[profile]));
    assert.equal(c.explain(text, undefined) || '', expected);
  });
}

test('a default list entry never compiles to an invalid regex', () => {
  const c = N.compile({});
  assert.deepEqual(c.invalid, []);
});

test('pause, expiry and off switch', () => {
  const now = Date.now();
  assert.equal(N.isActive(N.normalizeSettings({}), now), true);
  assert.equal(N.isActive(N.normalizeSettings({ enabled: false }), now), false);
  assert.equal(N.isActive(N.normalizeSettings({ pauseUntil: now + 60000 }), now), false);
  assert.equal(N.isActive(N.normalizeSettings({ expireAt: '2000-01-01' }), now), false);
});

test('every interface string exists in both languages', () => {
  require(path.join(__dirname, '..', 'extension', 'i18n.js'));
  const { pt, en } = self.NOGTA_I18N.DICT;
  const missingInEn = Object.keys(pt).filter(k => !(k in en));
  const missingInPt = Object.keys(en).filter(k => !(k in pt));
  assert.deepEqual(missingInEn, [], 'missing in en');
  assert.deepEqual(missingInPt, [], 'missing in pt');
});
