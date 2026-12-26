# Gemini Sidebar Projects

> **English** · [Español](README.es.md)

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue.svg)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen.svg)](#)
[![Platforms](https://img.shields.io/badge/OS-Linux%20%7C%20Windows%20%7C%20macOS-lightgrey.svg)](#installation)

A lightweight, **100% local & privacy-first** browser extension that brings collapsible **Projects (folders)** directly into the [Google Gemini](https://gemini.google.com) sidebar—designed to match Gemini's native Material 3 look while working seamlessly with free accounts and **Google AI Pro** (no API key required).

> **Disclaimer:** This is an **unofficial**, open-source, community-maintained project. It is not affiliated with, endorsed by, or sponsored by Google.
>
> **AI-Assisted Development:** This project was designed and built with the assistance of AI, then manually tested and verified.

---

## Features

- **Native-feeling Projects sidebar:** Collapsible folders aligned with Gemini's sidebar, automatically adapting to **Dark** and **Light** themes.
- **Zero-reload SPA chat switching:** Clicking a chat inside a project switches conversations instantaneously via Gemini's internal router (just like clicking a native chat), plus `Ctrl/Cmd + Click` to open in a new tab.
- **Pin important chats to the top:** Hover any chat inside a project to reveal a pin icon on the left; pinned chats stay at the top with a persistent pin indicator.
- **3 effortless ways to organize chats:**
  1. **Drag & Drop** chats into folders, between folders, or back out to the main list.
  2. **Quick folder button** on hover next to any chat in the main list.
  3. **`...` Project menu** → *Add current chat here*.
- **New chat inside a project (`✎`):** Starts a fresh chat and automatically files it into that folder as soon as you send your first message.
- **Optional Gem linking:** Link any Gemini **Gem** URL to a project so clicking `✎` opens new chats with that Gem's custom instructions and files.
- **Direct deletion:** Delete a chat permanently from Gemini directly from its project menu, or delete a project with an optional checkbox to delete all its chats from Gemini as well.
- **Inline Thinking Level slider:** Replaces Gemini's thinking-level submenu with a sleek discrete slider bar directly inside the model selector (toggleable in the popup).
- **Auto-detected EN / ES language:** Automatically matches Gemini's or your browser's language (English / Spanish), with a manual override in the extension popup.
- **Local storage, browser sync & JSON backup:** Export and import your folder structure at any time.

---

## Installation

Works on **Linux**, **Windows**, and **macOS** across all major Chromium-based browsers: **Google Chrome, Brave, Chromium, Microsoft Edge, Vivaldi, and Opera**.

1. **Download the code:**
   - Download and extract `gemini-sidebar-projects-v1.0.0.zip` from **Releases** (or clone this repo with `git clone`), and place the folder somewhere permanent (e.g. `~/.local/share/gemini-sidebar-projects` on Linux, or `Documents` on Windows/macOS).
2. **Open your browser's Extensions page:**
   - **Brave:** `brave://extensions/`
   - **Chrome / Chromium:** `chrome://extensions/`
   - **Edge:** `edge://extensions/`
   - **Vivaldi:** `vivaldi://extensions/`
   - **Opera:** `opera://extensions/`
3. **Enable Developer Mode** (top-right toggle in Chrome/Brave/Chromium; left sidebar in Edge).
4. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
5. Open or reload [gemini.google.com](https://gemini.google.com).

> Non-technical quick guide included in [HOW_TO_INSTALL.txt](HOW_TO_INSTALL.txt) and [COMO_INSTALAR.txt](COMO_INSTALAR.txt).

---

## Privacy & Security

- **Minimal permissions:** Only requests `"storage"` and runs exclusively on `https://gemini.google.com/*`.
- **Zero network requests:** No analytics, no telemetry, no third-party servers, and no background service worker—**0% resource usage** outside `gemini.google.com`.
- **No build step:** Plain HTML, CSS, and vanilla JavaScript—every line of code can be audited in minutes.
- **Safe uninstallation:** Removing the extension never deletes or alters your real Google Gemini chats.

---

## Project Architecture

If you want to customize or contribute, here is what each file does:

| File | Purpose |
| :--- | :--- |
| `manifest.json` | Manifest V3 configuration, minimal permissions (`storage`), locale & content script entrypoints. |
| `i18n.js` | Bilingual (`en` / `es`) translation dictionary and automatic language detection (`<html lang>`, `chrome.i18n`, `navigator.language`). |
| `_locales/{en,es}/messages.json` | Native Chromium extension name and description translations. |
| `shared.js` | Pure state model, Gemini URL & `jslog` parsers, multi-account `/u/N` support, project/chat CRUD, pinning, sorting, JSON import/export validation, and storage wrapper. |
| `content.js` | DOM observer, sidebar injection, drag & drop, zero-reload SPA navigation, popovers/modals, direct Gemini deletion, and the inline Thinking Level slider. All DOM selectors are grouped in `SELECTORS` at the top of the file for easy maintenance. |
| `styles.css` | Material 3-inspired dark/light theme styles, Linux/Windows/macOS font stack, pin buttons, modals, and slider styling. |
| `popup.html` / `popup.js` / `popup.css` | Toolbar popup for stats, toggles, language selector, and JSON backup import/export. |
| `tests/run-tests.js` | Zero-dependency Node.js test suite (validates manifest, case-exact Linux paths, i18n key parity, and `shared.js` logic). |

---

## Running Tests

Requires Node.js (zero npm packages needed):

```bash
node tests/run-tests.js
```

---

## Contributing

Because Google periodically updates Gemini's frontend DOM, pull requests fixing selectors or improving compatibility are always welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Licensed under the [MIT License](LICENSE).
