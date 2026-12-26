# Contributing to Gemini Sidebar Projects

Thank you for your interest in contributing! Because this extension runs in plain HTML, CSS, and vanilla JavaScript with zero build steps, getting started takes less than a minute.

## Local Development

1. Fork and clone the repository.
2. Load the repo folder directly in your browser (`chrome://extensions/` or `brave://extensions/` → **Developer mode** → **Load unpacked**).
3. After editing any file, click the **Reload (`↻`)** icon on the extension card and refresh `https://gemini.google.com`.

## Updating Gemini DOM Selectors

Google occasionally refactors `gemini.google.com`'s Angular markup. Most selectors are centralized at the top of `content.js` inside the `SELECTORS` constant so fixes stay small and readable.

## Guidelines

- **Zero external dependencies & zero network calls:** Keep the extension 100% local, privacy-first, and auditable.
- **Maintain EN / ES parity:** Any new UI string must be added to both `en` and `es` in `i18n.js`.
- **Linux / case-sensitive paths:** Always verify exact filename casing and keep `LF` line endings.
- **Run tests before opening a PR:**

```bash
node tests/run-tests.js
```
