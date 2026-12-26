#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');

function assertExactFileExists(relPath) {
  const parts = relPath.split('/');
  let current = root;
  for (const part of parts) {
    const entries = fs.readdirSync(current);
    assert.ok(
      entries.includes(part),
      `Case-exact path missing (Linux compatibility check): ${relPath} (failed at "${part}")`
    );
    current = path.join(current, part);
  }
}

// 1. JS syntax checks
for (const jsFile of ['i18n.js', 'shared.js', 'content.js', 'popup.js', 'tests/run-tests.js']) {
  assertExactFileExists(jsFile);
  execFileSync(process.execPath, ['--check', path.join(root, jsFile)], { stdio: 'inherit' });
}

// 2. Manifest & case-exact asset checks (crucial for Linux filesystems)
assertExactFileExists('manifest.json');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
assert.strictEqual(manifest.manifest_version, 3);
assert.strictEqual(manifest.default_locale, 'en');
assert.deepStrictEqual(manifest.permissions, ['storage']);

for (const iconPath of Object.values(manifest.icons)) {
  assertExactFileExists(iconPath);
}
assertExactFileExists(manifest.action.default_popup);
for (const cs of manifest.content_scripts) {
  for (const f of [...(cs.js || []), ...(cs.css || [])]) {
    assertExactFileExists(f);
  }
}

// 3. Native _locales checks
for (const loc of ['en', 'es']) {
  const rel = `_locales/${loc}/messages.json`;
  assertExactFileExists(rel);
  const data = JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
  assert.ok(data.extName && data.extName.message, `Missing extName in ${rel}`);
  assert.ok(data.extDescription && data.extDescription.message, `Missing extDescription in ${rel}`);
}

// 4. i18n.js parity & interpolation checks
const I18n = require(path.join(root, 'i18n.js'));
const enKeys = Object.keys(I18n.MESSAGES.en).sort();
const esKeys = Object.keys(I18n.MESSAGES.es).sort();
assert.deepStrictEqual(enKeys, esKeys, 'EN and ES translation keys must match 1:1');

I18n.setPreferredLang('en');
assert.strictEqual(I18n.getLang(), 'en');
assert.strictEqual(I18n.t('projectsTitle'), 'Projects');
assert.strictEqual(I18n.t('toastMovedToProject', { name: 'Study' }), 'Moved to "Study"');

I18n.setPreferredLang('es');
assert.strictEqual(I18n.getLang(), 'es');
assert.strictEqual(I18n.t('projectsTitle'), 'Proyectos');
assert.strictEqual(I18n.t('toastMovedToProject', { name: 'Estudios' }), 'Movido a "Estudios"');
I18n.setPreferredLang('auto');

// 5. shared.js unit tests
const S = require(path.join(root, 'shared.js'));

assert.deepStrictEqual(S.parseGeminiPath('https://gemini.google.com/app/1a2b3c4d5e'), {
  accountPrefix: '',
  kind: 'app',
  chatId: '1a2b3c4d5e',
  gemId: null,
  normalizedPath: '/app/1a2b3c4d5e'
});
assert.deepStrictEqual(S.parseGeminiPath('/u/2/app/abcdef123456?hl=es'), {
  accountPrefix: '/u/2',
  kind: 'app',
  chatId: 'abcdef123456',
  gemId: null,
  normalizedPath: '/app/abcdef123456'
});
assert.deepStrictEqual(S.parseGeminiPath('https://gemini.google.com/u/1/gem/my-gem/99887766aabb'), {
  accountPrefix: '/u/1',
  kind: 'gem',
  chatId: '99887766aabb',
  gemId: 'my-gem',
  normalizedPath: '/gem/my-gem/99887766aabb'
});
assert.strictEqual(S.parseGeminiPath('/app/settings'), null);
assert.strictEqual(S.parseGeminiPath('https://example.com/app/1a2b3c4d5e'), null);

assert.strictEqual(
  S.extractChatIdFromJslog('185804; track:generic_click; BardVeMetadataKey:[[null,["c_9b1234abcd5678ef",null,0]]]'),
  '9b1234abcd5678ef'
);
assert.strictEqual(
  S.normalizeGemUrl('https://gemini.google.com/u/1/gem/helper-gem/oldchat123'),
  '/gem/helper-gem'
);
assert.strictEqual(S.normalizeGemUrl('https://evil.com/gem/abc'), null);
assert.strictEqual(S.buildChatHref('/app/abc12345', '/u/1/app'), '/u/1/app/abc12345');

// CRUD, pinning, sorting & backup
let st = S.createDefaultState();
assert.strictEqual(st.settings.language, 'auto');
assert.strictEqual(st.settings.thinkingSliderEnabled, true);

const p1 = S.createProject(st, 'Work', '');
assert.strictEqual(p1.error, null);
st = p1.state;
const p2 = S.createProject(st, 'Study', 'https://gemini.google.com/gem/study-helper');
assert.strictEqual(p2.error, null);
st = p2.state;

st = S.assignChatToProject(st, p2.project.id, { id: 'chat_aaa111', title: 'Chat 1', path: '/app/chat_aaa111' });
st.chats.chat_aaa111.addedAt = 1000;
st = S.assignChatToProject(st, p2.project.id, { id: 'chat_bbb222', title: 'Chat 2', path: '/app/chat_bbb222' });
st.chats.chat_bbb222.addedAt = 2000;

assert.deepStrictEqual(
  S.getChatsForProject(st, p2.project.id).map((c) => c.id),
  ['chat_bbb222', 'chat_aaa111']
);

st = S.togglePinChat(st, 'chat_aaa111');
assert.deepStrictEqual(
  S.getChatsForProject(st, p2.project.id).map((c) => c.id),
  ['chat_aaa111', 'chat_bbb222']
);

const validated = S.validateImportData(st);
assert.strictEqual(validated.ok, true);
assert.strictEqual(S.validateImportData({ bad: true }).ok, false);

// 6. LF line-ending check for Linux friendliness
const textFiles = [
  'manifest.json',
  'i18n.js',
  'shared.js',
  'content.js',
  'styles.css',
  'popup.html',
  'popup.js',
  'popup.css',
  'README.md',
  'README.es.md',
  'CONTRIBUTING.md',
  'LICENSE',
  'COMO_INSTALAR.txt',
  'HOW_TO_INSTALL.txt',
  '_locales/en/messages.json',
  '_locales/es/messages.json'
];
for (const rel of textFiles) {
  assertExactFileExists(rel);
  const raw = fs.readFileSync(path.join(root, rel));
  assert.strictEqual(raw.includes('\r\n'), false, `CRLF detected in ${rel} (expected LF)`);
}

console.log('ALL TESTS PASSED (syntax, manifest, Linux case-exact paths, EN/ES i18n parity, CRUD, pinning, LF)');
