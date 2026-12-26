(function (globalScope) {
  'use strict';

  const STORAGE_KEY = 'geminiProyectosStateV1';
  const SYNC_MAX_BYTES = 90000;
  const VALID_LANGUAGES = new Set(['auto', 'en', 'es']);

  function msg(key, fallback) {
    const i18n = globalScope.GeminiProyectosI18n;
    if (i18n && typeof i18n.t === 'function') {
      return i18n.t(key);
    }
    return fallback;
  }
  const RESERVED_APP_SEGMENTS = new Set([
    'download',
    'settings',
    'updates',
    'extensions',
    'saved-info',
    'gems',
    'faq',
    'privacy',
    'terms',
    'new'
  ]);

  function createDefaultState() {
    return {
      version: 1,
      projects: [],
      chats: {},
      settings: {
        hideAssignedFromRecents: true,
        showQuickAssignButton: true,
        thinkingSliderEnabled: true,
        syncEnabled: true,
        language: 'auto'
      }
    };
  }

  function generateId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${Date.now().toString(36)}_${rand}`;
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') {
      return base;
    }

    const projects = [];
    const seenProjectIds = new Set();
    if (Array.isArray(raw.projects)) {
      for (const p of raw.projects) {
        if (!p || typeof p !== 'object') continue;
        const id = typeof p.id === 'string' && p.id.trim() ? p.id.trim() : generateId('proj');
        if (seenProjectIds.has(id)) continue;
        const name = typeof p.name === 'string' ? p.name.trim() : '';
        if (!name) continue;
        seenProjectIds.add(id);
        projects.push({
          id,
          name: name.slice(0, 120),
          collapsed: Boolean(p.collapsed),
          gemUrl: normalizeGemUrl(p.gemUrl || '') || '',
          createdAt: typeof p.createdAt === 'number' ? p.createdAt : Date.now()
        });
      }
    }

    const chats = {};
    if (raw.chats && typeof raw.chats === 'object') {
      for (const [key, c] of Object.entries(raw.chats)) {
        if (!c || typeof c !== 'object') continue;
        const id = typeof c.id === 'string' && c.id.trim() ? c.id.trim() : key;
        if (!id || !seenProjectIds.has(c.projectId)) continue;
        const parsed = parseGeminiPath(c.path || `/app/${id}`);
        const normalizedPath = parsed && parsed.chatId ? parsed.normalizedPath : `/app/${id}`;
        chats[id] = {
          id,
          projectId: c.projectId,
          title:
            typeof c.title === 'string' && c.title.trim()
              ? c.title.trim().slice(0, 200)
              : msg('untitledChat', 'Untitled chat'),
          customTitle: Boolean(c.customTitle),
          pinned: Boolean(c.pinned),
          pinnedAt: typeof c.pinnedAt === 'number' ? c.pinnedAt : 0,
          path: normalizedPath,
          addedAt: typeof c.addedAt === 'number' ? c.addedAt : Date.now()
        };
      }
    }

    const rawSettings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    const settings = {
      hideAssignedFromRecents:
        typeof rawSettings.hideAssignedFromRecents === 'boolean'
          ? rawSettings.hideAssignedFromRecents
          : base.settings.hideAssignedFromRecents,
      showQuickAssignButton:
        typeof rawSettings.showQuickAssignButton === 'boolean'
          ? rawSettings.showQuickAssignButton
          : base.settings.showQuickAssignButton,
      thinkingSliderEnabled:
        typeof rawSettings.thinkingSliderEnabled === 'boolean'
          ? rawSettings.thinkingSliderEnabled
          : base.settings.thinkingSliderEnabled,
      syncEnabled:
        typeof rawSettings.syncEnabled === 'boolean'
          ? rawSettings.syncEnabled
          : base.settings.syncEnabled,
      language:
        typeof rawSettings.language === 'string' && VALID_LANGUAGES.has(rawSettings.language)
          ? rawSettings.language
          : base.settings.language
    };

    return {
      version: 1,
      projects,
      chats,
      settings
    };
  }

  function parseGeminiPath(urlOrPath) {
    if (!urlOrPath || typeof urlOrPath !== 'string') {
      return null;
    }

    let pathname = urlOrPath.trim();
    if (/^https?:\/\//i.test(pathname)) {
      try {
        const parsedUrl = new URL(pathname);
        if (!parsedUrl.hostname.endsWith('gemini.google.com')) {
          return null;
        }
        pathname = parsedUrl.pathname;
      } catch (_err) {
        return null;
      }
    } else {
      pathname = pathname.split(/[?#]/)[0];
      if (!pathname.startsWith('/')) {
        pathname = '/' + pathname;
      }
    }

    pathname = pathname.replace(/\/+$/, '') || '/';

    let accountPrefix = '';
    const accountMatch = pathname.match(/^(\/u\/\d+)(\/.*|$)/);
    if (accountMatch) {
      accountPrefix = accountMatch[1];
      pathname = accountMatch[2] || '/';
    }

    // /app/<chatId>
    const appChatMatch = pathname.match(/^\/app\/([a-zA-Z0-9_-]{6,})$/);
    if (appChatMatch) {
      const chatId = appChatMatch[1];
      if (RESERVED_APP_SEGMENTS.has(chatId.toLowerCase())) {
        return null;
      }
      return {
        accountPrefix,
        kind: 'app',
        chatId,
        gemId: null,
        normalizedPath: `/app/${chatId}`
      };
    }

    // /app (new chat home)
    if (pathname === '/app' || pathname === '/') {
      return {
        accountPrefix,
        kind: 'new',
        chatId: null,
        gemId: null,
        normalizedPath: '/app'
      };
    }

    // /gem/<gemId>/<chatId>
    const gemChatMatch = pathname.match(/^\/gem\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_-]{6,})$/);
    if (gemChatMatch) {
      const gemId = gemChatMatch[1];
      const chatId = gemChatMatch[2];
      return {
        accountPrefix,
        kind: 'gem',
        chatId,
        gemId,
        normalizedPath: `/gem/${gemId}/${chatId}`
      };
    }

    // /gem/<gemId> (new chat with a Gem)
    const gemNewMatch = pathname.match(/^\/gem\/([a-zA-Z0-9_-]+)$/);
    if (gemNewMatch) {
      const gemId = gemNewMatch[1];
      return {
        accountPrefix,
        kind: 'gem-new',
        chatId: null,
        gemId,
        normalizedPath: `/gem/${gemId}`
      };
    }

    return null;
  }

  function extractChatIdFromJslog(jslog) {
    if (!jslog || typeof jslog !== 'string') return null;
    const quotedMatch = jslog.match(/["'\[\s,]c_([a-zA-Z0-9_-]{8,})(?:["'\]\s,;]|$)/);
    if (quotedMatch) {
      return quotedMatch[1];
    }
    const bareMatch = jslog.match(/\bc_([a-f0-9]{10,})\b/i);
    return bareMatch ? bareMatch[1] : null;
  }

  function normalizeGemUrl(input) {
    if (!input || typeof input !== 'string') return '';
    const trimmed = input.trim();
    if (!trimmed) return '';

    const parsed = parseGeminiPath(trimmed);
    if (parsed && parsed.gemId) {
      return `/gem/${parsed.gemId}`;
    }

    // Also allow pasting just a gem ID if someone enters "gem/abc123"
    const loose = trimmed.match(/^gem\/([a-zA-Z0-9_-]+)(?:\/.*)?$/);
    if (loose) {
      return `/gem/${loose[1]}`;
    }

    return null; // invalid non-empty value
  }

  function getAccountPrefix(currentPathname) {
    if (!currentPathname || typeof currentPathname !== 'string') return '';
    const match = currentPathname.match(/^(\/u\/\d+)(?:\/|$)/);
    return match ? match[1] : '';
  }

  function buildChatHref(normalizedPath, currentPathname) {
    const prefix = getAccountPrefix(currentPathname || '');
    const cleanPath = normalizedPath.startsWith('/') ? normalizedPath : `/${normalizedPath}`;
    return `${prefix}${cleanPath}`;
  }

  // Pure state operations
  function createProject(state, name, gemUrl) {
    const trimmed = (name || '').trim();
    if (!trimmed) {
      return { state, project: null, error: msg('errEmptyProjectName', 'Project name cannot be empty.') };
    }
    const normalizedGem = gemUrl ? normalizeGemUrl(gemUrl) : '';
    if (gemUrl && normalizedGem === null) {
      return {
        state,
        project: null,
        error: msg('errInvalidGemUrl', 'Gem URL must be from gemini.google.com/gem/...')
      };
    }

    const project = {
      id: generateId('proj'),
      name: trimmed.slice(0, 120),
      collapsed: false,
      gemUrl: normalizedGem || '',
      createdAt: Date.now()
    };

    const next = {
      ...state,
      projects: [...state.projects, project]
    };
    return { state: next, project, error: null };
  }

  function updateProject(state, projectId, patch) {
    let error = null;
    const projects = state.projects.map((p) => {
      if (p.id !== projectId) return p;
      const updated = { ...p };
      if (typeof patch.name === 'string') {
        const trimmed = patch.name.trim();
        if (!trimmed) {
          error = msg('errEmptyProjectName', 'Project name cannot be empty.');
          return p;
        }
        updated.name = trimmed.slice(0, 120);
      }
      if (typeof patch.gemUrl === 'string') {
        const normalizedGem = patch.gemUrl.trim() ? normalizeGemUrl(patch.gemUrl) : '';
        if (patch.gemUrl.trim() && normalizedGem === null) {
          error = msg('errInvalidGemUrl', 'Gem URL must be from gemini.google.com/gem/...');
          return p;
        }
        updated.gemUrl = normalizedGem || '';
      }
      if (typeof patch.collapsed === 'boolean') {
        updated.collapsed = patch.collapsed;
      }
      return updated;
    });

    if (error) return { state, error };
    return { state: { ...state, projects }, error: null };
  }

  function moveProjectOrder(state, projectId, direction) {
    const idx = state.projects.findIndex((p) => p.id === projectId);
    if (idx === -1) return state;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= state.projects.length) return state;
    const nextProjects = [...state.projects];
    const [moved] = nextProjects.splice(idx, 1);
    nextProjects.splice(targetIdx, 0, moved);
    return { ...state, projects: nextProjects };
  }

  function deleteProject(state, projectId) {
    const projects = state.projects.filter((p) => p.id !== projectId);
    const chats = {};
    for (const [id, chat] of Object.entries(state.chats)) {
      if (chat.projectId !== projectId) {
        chats[id] = chat;
      }
    }
    return { ...state, projects, chats };
  }

  function assignChatToProject(state, projectId, chatInfo) {
    if (!chatInfo || !chatInfo.id) return state;
    const projectExists = state.projects.some((p) => p.id === projectId);
    if (!projectExists) return state;

    const existing = state.chats[chatInfo.id];
    const parsed = parseGeminiPath(chatInfo.path || `/app/${chatInfo.id}`);
    const normalizedPath = parsed && parsed.chatId ? parsed.normalizedPath : `/app/${chatInfo.id}`;
    const incomingTitle = (chatInfo.title || '').trim();

    const nextChat = {
      id: chatInfo.id,
      projectId,
      title:
        existing && existing.customTitle
          ? existing.title
          : incomingTitle || (existing && existing.title) || msg('untitledChat', 'Untitled chat'),
      customTitle: existing ? Boolean(existing.customTitle) : false,
      pinned: existing ? Boolean(existing.pinned) : false,
      pinnedAt: existing ? existing.pinnedAt || 0 : 0,
      path: normalizedPath,
      addedAt: existing ? existing.addedAt : Date.now()
    };

    // Expand target folder when adding a chat so user sees it immediately
    const projects = state.projects.map((p) =>
      p.id === projectId && p.collapsed ? { ...p, collapsed: false } : p
    );

    return {
      ...state,
      projects,
      chats: {
        ...state.chats,
        [chatInfo.id]: nextChat
      }
    };
  }

  function unassignChat(state, chatId) {
    if (!state.chats[chatId]) return state;
    const nextChats = { ...state.chats };
    delete nextChats[chatId];
    return { ...state, chats: nextChats };
  }

  function renameChat(state, chatId, newTitle) {
    const existing = state.chats[chatId];
    const trimmed = (newTitle || '').trim();
    if (!existing || !trimmed) return state;
    return {
      ...state,
      chats: {
        ...state.chats,
        [chatId]: {
          ...existing,
          title: trimmed.slice(0, 200),
          customTitle: true
        }
      }
    };
  }

  function syncChatTitleFromSidebar(state, chatId, scrapedTitle, scrapedPath) {
    const existing = state.chats[chatId];
    if (!existing) return { state, changed: false };
    const cleanTitle = (scrapedTitle || '').trim();
    const shouldUpdateTitle =
      !existing.customTitle &&
      cleanTitle &&
      cleanTitle !== existing.title &&
      cleanTitle.toLowerCase() !== 'nuevo chat' &&
      cleanTitle.toLowerCase() !== 'new chat';

    const parsed = scrapedPath ? parseGeminiPath(scrapedPath) : null;
    const nextPath = parsed && parsed.chatId ? parsed.normalizedPath : existing.path;
    const shouldUpdatePath = nextPath !== existing.path;

    if (!shouldUpdateTitle && !shouldUpdatePath) {
      return { state, changed: false };
    }

    return {
      changed: true,
      state: {
        ...state,
        chats: {
          ...state.chats,
          [chatId]: {
            ...existing,
            title: shouldUpdateTitle ? cleanTitle.slice(0, 200) : existing.title,
            path: nextPath
          }
        }
      }
    };
  }

  function togglePinChat(state, chatId) {
    const existing = state.chats[chatId];
    if (!existing) return state;
    const nextPinned = !existing.pinned;
    return {
      ...state,
      chats: {
        ...state.chats,
        [chatId]: {
          ...existing,
          pinned: nextPinned,
          pinnedAt: nextPinned ? Date.now() : 0
        }
      }
    };
  }

  function getChatsForProject(state, projectId) {
    return Object.values(state.chats)
      .filter((c) => c.projectId === projectId)
      .sort((a, b) => {
        const aPin = a.pinned ? 1 : 0;
        const bPin = b.pinned ? 1 : 0;
        if (aPin !== bPin) return bPin - aPin;
        if (aPin && bPin) return (b.pinnedAt || 0) - (a.pinnedAt || 0);
        return (b.addedAt || 0) - (a.addedAt || 0);
      });
  }

  function validateImportData(rawObj) {
    if (!rawObj || typeof rawObj !== 'object') {
      return { ok: false, error: msg('errInvalidJsonFormat', 'Invalid JSON file format.') };
    }
    if (!Array.isArray(rawObj.projects)) {
      return {
        ok: false,
        error: msg('errMissingProjectsList', 'Missing projects list in the backup file.')
      };
    }
    const normalized = normalizeState(rawObj);
    return { ok: true, state: normalized };
  }

  // Chrome/Brave Storage helpers
  function storageGet(area, key) {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage[area]) {
        resolve(null);
        return;
      }
      chrome.storage[area].get([key], (result) => {
        if (chrome.runtime && chrome.runtime.lastError) {
          resolve(null);
          return;
        }
        resolve(result ? result[key] : null);
      });
    });
  }

  function storageSet(area, key, value) {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage[area]) {
        resolve(false);
        return;
      }
      chrome.storage[area].set({ [key]: value }, () => {
        if (chrome.runtime && chrome.runtime.lastError) {
          resolve(false);
          return;
        }
        resolve(true);
      });
    });
  }

  async function loadState() {
    const localData = await storageGet('local', STORAGE_KEY);
    if (localData) {
      return normalizeState(localData);
    }
    // Fallback to sync storage on a fresh device if user uses Brave Sync
    const syncData = await storageGet('sync', STORAGE_KEY);
    if (syncData) {
      const normalized = normalizeState(syncData);
      await storageSet('local', STORAGE_KEY, normalized);
      return normalized;
    }
    return createDefaultState();
  }

  async function saveState(state) {
    const normalized = normalizeState(state);
    await storageSet('local', STORAGE_KEY, normalized);
    if (normalized.settings.syncEnabled) {
      try {
        const serialized = JSON.stringify(normalized);
        if (serialized.length < SYNC_MAX_BYTES) {
          await storageSet('sync', STORAGE_KEY, normalized);
        }
      } catch (_err) {
        // Ignore sync quota failures; local storage remains authoritative
      }
    }
    return normalized;
  }

  const api = {
    STORAGE_KEY,
    createDefaultState,
    normalizeState,
    parseGeminiPath,
    extractChatIdFromJslog,
    normalizeGemUrl,
    getAccountPrefix,
    buildChatHref,
    createProject,
    updateProject,
    moveProjectOrder,
    deleteProject,
    assignChatToProject,
    unassignChat,
    renameChat,
    togglePinChat,
    syncChatTitleFromSidebar,
    getChatsForProject,
    validateImportData,
    loadState,
    saveState
  };

  globalScope.GeminiProyectosShared = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
