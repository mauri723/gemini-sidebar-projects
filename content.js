(function () {
  'use strict';

  const Shared = window.GeminiProyectosShared;
  const I18n = window.GeminiProyectosI18n;
  if (!Shared) return;
  const t = (key, params) => (I18n ? I18n.t(key, params) : key);

  const PENDING_PROJECT_KEY = 'gp_pending_project_v1';
  const PENDING_TTL_MS = 15 * 60 * 1000;
  const THINKING_LEVEL_STORAGE_KEY = 'gp_thinking_level_v1';

  // Resilient selector config (easy to adjust if Google refactors Gemini's DOM)
  const SELECTORS = {
    sidebarRoot: [
      'bard-sidenav',
      'side-navigation-content',
      'mat-sidenav',
      '[data-test-id="side-nav"]',
      'nav[aria-label]'
    ],
    conversationsList: [
      'conversations-list',
      '[data-test-id="all-conversations"]',
      '[data-test-id="conversations-list"]',
      '.conversations-container'
    ],
    conversationItem: [
      '[data-test-id="conversation"]',
      'a.conversation',
      'div.conversation[jslog]'
    ],
    conversationTitle: [
      '.conversation-title',
      '[data-test-id="conversation-title"]',
      '.gds-label-l'
    ],
    actionsMenuBtn: [
      'button[data-test-id="actions-menu-button"]',
      '.conversation-actions-menu-button',
      'button[aria-label*="Más opciones" i]',
      'button[aria-label*="More options" i]'
    ],
    newChatBtn: [
      '[data-test-id="new-chat-button"] a',
      '[data-test-id="new-chat-button"] button',
      '[data-test-id="new-chat-button"]',
      'a[aria-label*="Nuevo chat" i]',
      'button[aria-label*="Nuevo chat" i]',
      'a[aria-label*="New chat" i]',
      'button[aria-label*="New chat" i]',
      'a[href="/app"]',
      'a[href$="/app"]'
    ]
  };

  // Crisp Google Material-style 1.6px outline SVGs
  const ICONS = {
    folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.9a2 2 0 0 1 1.56.75l1.08 1.35a1 1 0 0 0 .78.38H18.5A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5V6.5Z"/></svg>`,
    folderOpen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.9a2 2 0 0 1 1.56.75l1.08 1.35a1 1 0 0 0 .78.38H18.5A2.5 2.5 0 0 1 21 9v1.5H4.8a1.8 1.8 0 0 0-1.74 1.35L3 12V6.5Z"/><path d="M3 17.5V12l1.2-1.5h16.6a1.2 1.2 0 0 1 1.16 1.5l-1.45 5.6A2.5 2.5 0 0 1 18.1 19.5H5.2A2.2 2.2 0 0 1 3 17.5Z"/></svg>`,
    folderPlus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.9a2 2 0 0 1 1.56.75l1.08 1.35a1 1 0 0 0 .78.38H18.5A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5V6.5Z"/><path d="M12 11v5M9.5 13.5h5"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    more: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.55"/><circle cx="12" cy="12" r="1.55"/><circle cx="18.5" cy="12" r="1.55"/></svg>`,
    compose: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
    arrowUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>`,
    arrowDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>`,
    removeFolder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14l-4-4 4-4"/><path d="M5 10h11a4 4 0 0 1 0 8h-1"/></svg>`,
    addCurrent: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v6M9 10h6"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`,
    pinFilled: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 3a1 1 0 0 1 0 2 1 1 0 0 0-1 1v4.76a1 1 0 0 0 .55.89l1.79.9A3 3 0 0 1 19 15.24V16a2 2 0 0 1-2 2h-4v3a1 1 0 1 1-2 0v-3H7a2 2 0 0 1-2-2v-.76a3 3 0 0 1 1.66-2.69l1.79-.9A1 1 0 0 0 9 10.76V6a1 1 0 0 0-1-1 1 1 0 1 1 0-2h8Z"/></svg>`
  };

  let state = Shared.createDefaultState();
  let rootEl = null;
  let overlayRoot = null;
  let sidebarObserver = null;
  let resizeObserver = null;
  let observedSidebarEl = null;
  let lastPathname = window.location.pathname;
  let currentDragData = null; // { id, title, path, fromProjectId }
  let nativeChatMap = new Map(); // chatId -> { el, rowEl, title, path }
  let syncDebounceTimer = null;
  let toastTimer = null;
  let activeNavToken = 0;

  // --- Pending project (for "Nuevo chat en proyecto") ---
  function getPendingProject() {
    try {
      const raw = sessionStorage.getItem(PENDING_PROJECT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.projectId) return null;
      if (Date.now() - (parsed.startedAt || 0) > PENDING_TTL_MS) {
        sessionStorage.removeItem(PENDING_PROJECT_KEY);
        return null;
      }
      if (!state.projects.some((p) => p.id === parsed.projectId)) {
        sessionStorage.removeItem(PENDING_PROJECT_KEY);
        return null;
      }
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function setPendingProject(projectId, originChatId) {
    try {
      sessionStorage.setItem(
        PENDING_PROJECT_KEY,
        JSON.stringify({
          projectId,
          originChatId: originChatId || null,
          startedAt: Date.now()
        })
      );
    } catch (_err) {
      // Ignore storage failures
    }
  }

  function clearPendingProject() {
    try {
      sessionStorage.removeItem(PENDING_PROJECT_KEY);
    } catch (_err) {
      // Ignore
    }
  }

  // --- Theme detection ---
  function parseRgbLuminance(bgString) {
    const match = bgString && bgString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return null;
    const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
    if (alpha < 0.1) return null;
    return 0.299 * +match[1] + 0.587 * +match[2] + 0.114 * +match[3];
  }

  function isLightTheme() {
    const sidebar = findSidebarRoot();
    const candidates = [sidebar, document.body, document.documentElement];
    for (const el of candidates) {
      if (!el) continue;
      const lum = parseRgbLuminance(getComputedStyle(el).backgroundColor);
      if (lum !== null) return lum > 145;
    }
    return false;
  }

  function applyThemeClass() {
    const light = isLightTheme();
    if (rootEl) {
      rootEl.classList.toggle('gp-light', light);
      syncColorsFromNativeSidebar();
    }
    if (overlayRoot) overlayRoot.classList.toggle('gp-light', light);
  }

  function syncColorsFromNativeSidebar() {
    if (!rootEl) return;
    const sidebar = findSidebarRoot();
    if (!sidebar) return;

    // Sample exact native section heading color ("Cuadernos" / "Todas" / "Recent")
    for (const el of sidebar.querySelectorAll('span, div, h1, h2, h3')) {
      if (el.closest('#gp-projects-root') || el.children.length > 0) continue;
      const t = (el.textContent || '').trim().toLowerCase();
      if (t === 'cuadernos' || t === 'notebooks' || t === 'todas' || t === 'recent' || t === 'recientes') {
        const cs = getComputedStyle(el);
        if (cs.color) rootEl.style.setProperty('--gp-text-secondary', cs.color);
        break;
      }
    }

    // Sample exact native item text color from first visible native conversation or sidebar item
    const sampleItem =
      sidebar.querySelector('[data-test-id="conversation"] .conversation-title') ||
      sidebar.querySelector('[data-test-id="conversation"]');
    if (sampleItem && !sampleItem.closest('#gp-projects-root')) {
      const cs = getComputedStyle(sampleItem);
      if (cs.color) {
        rootEl.style.setProperty('--gp-text-primary', cs.color);
        rootEl.style.setProperty('--gp-text-icon', cs.color);
      }
    }
  }

  // --- Toast & Overlay helpers ---
  function ensureOverlayRoot() {
    if (overlayRoot && document.body.contains(overlayRoot)) return overlayRoot;
    overlayRoot = document.createElement('div');
    overlayRoot.className = 'gp-overlay-root';
    document.body.appendChild(overlayRoot);
    applyThemeClass();
    return overlayRoot;
  }

  function showToast(message) {
    ensureOverlayRoot();
    const existing = overlayRoot.querySelector('.gp-toast');
    if (existing) existing.remove();
    if (toastTimer) clearTimeout(toastTimer);

    const toast = document.createElement('div');
    toast.className = 'gp-toast';
    toast.textContent = message;
    overlayRoot.appendChild(toast);

    toastTimer = setTimeout(() => {
      toast.remove();
      toastTimer = null;
    }, 2500);
  }

  function closePopovers() {
    if (!overlayRoot) return;
    overlayRoot.querySelectorAll('.gp-popover').forEach((el) => el.remove());
    document.querySelectorAll('.gp-menu-open').forEach((el) => el.classList.remove('gp-menu-open'));
  }

  function closeModals() {
    if (!overlayRoot) return;
    overlayRoot.querySelectorAll('.gp-modal-backdrop').forEach((el) => el.remove());
  }

  // --- DOM Discovery for Gemini Sidebar ---
  function queryFirst(root, selectorList) {
    for (const sel of selectorList) {
      const found = root.querySelector(sel);
      if (found) return found;
    }
    return null;
  }

  function findSidebarRoot() {
    for (const sel of SELECTORS.sidebarRoot) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    const anyConv = queryFirst(document, SELECTORS.conversationItem);
    if (anyConv) {
      return anyConv.closest('aside, nav, [role="navigation"], mat-sidenav') || anyConv.parentElement;
    }
    return null;
  }

  function isRecentsOrFilterHeader(el) {
    if (!el || el.nodeType !== 1 || el.id === 'gp-projects-root') return false;
    if (el.querySelector('[data-test-id="conversation"], a[href*="/app/"], a[href*="/gem/"]')) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    if (rect.height > 72) return false;

    const rawText = (el.textContent || '')
      .replace(/arrow_drop_down|expand_more|keyboard_arrow_down|filter_list|tune/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

    if (!rawText || rawText.length > 36) return false;
    return (
      rawText === 'todas' ||
      rawText === 'todos' ||
      rawText === 'all' ||
      rawText === 'recientes' ||
      rawText === 'recent' ||
      rawText === 'chats' ||
      rawText === 'conversaciones recientes' ||
      rawText.startsWith('todas ') ||
      rawText.startsWith('all ')
    );
  }

  // Walk past a preceding "Todas" / "Recientes" filter bar so Proyectos sits cleanly ABOVE it
  function liftBeforeFilterHeader(node, sidebar) {
    let target = node;
    for (let depth = 0; depth < 3 && target && target.parentElement && target !== sidebar; depth++) {
      let prev = target.previousElementSibling;
      while (prev && prev.id === 'gp-projects-root') {
        prev = prev.previousElementSibling;
      }
      if (prev && isRecentsOrFilterHeader(prev)) {
        return { parent: prev.parentElement, beforeNode: prev };
      }
      // If target is wrapped in a single-purpose container whose previous sibling is the "Todas" bar
      const parent = target.parentElement;
      const nonGpSiblings = Array.from(parent.children).filter((c) => c.id !== 'gp-projects-root');
      if (nonGpSiblings.length <= 2) {
        target = parent;
      } else {
        break;
      }
    }
    return { parent: node.parentElement, beforeNode: node };
  }

  function findInjectionTarget() {
    const sidebar = findSidebarRoot();
    const scope = sidebar || document;

    // Strategy 1: Standard Gemini <conversations-list>
    const convList = queryFirst(scope, SELECTORS.conversationsList);
    if (convList && convList.parentElement) {
      const lifted = liftBeforeFilterHeader(convList, sidebar);
      return { ...lifted, sidebar };
    }

    // Strategy 2: Walk up from the first conversation item in the sidebar
    let firstConv = queryFirst(scope, SELECTORS.conversationItem);
    if (!firstConv) {
      for (const a of scope.querySelectorAll('a[href*="/app/"], a[href*="/gem/"]')) {
        if (a.closest('#gp-projects-root')) continue;
        const parsed = Shared.parseGeminiPath(a.getAttribute('href'));
        if (parsed && parsed.chatId) {
          firstConv = a;
          break;
        }
      }
    }
    if (firstConv) {
      let container = firstConv.parentElement;
      while (container && container.parentElement && container !== sidebar) {
        let prev = container.previousElementSibling;
        while (prev && prev.id === 'gp-projects-root') prev = prev.previousElementSibling;
        if (prev && isRecentsOrFilterHeader(prev)) {
          return { parent: prev.parentElement, beforeNode: prev, sidebar };
        }
        const tag = container.tagName.toLowerCase();
        if (tag.includes('conversation') || container.className?.toString().includes('conversation')) {
          const lifted = liftBeforeFilterHeader(container, sidebar);
          return { ...lifted, sidebar };
        }
        container = container.parentElement;
      }
      if (firstConv.parentElement && firstConv.parentElement.parentElement) {
        const lifted = liftBeforeFilterHeader(firstConv.parentElement, sidebar);
        return { ...lifted, sidebar };
      }
    }

    // Strategy 3: Find "Todas" / "Recientes" / "Recent" bar directly inside sidebar
    if (sidebar) {
      const candidates = sidebar.querySelectorAll('div, section, header, h1, h2, h3');
      for (const el of candidates) {
        if (el.closest('#gp-projects-root')) continue;
        if (isRecentsOrFilterHeader(el) && el.parentElement) {
          return { parent: el.parentElement, beforeNode: el, sidebar };
        }
      }

      const scrollBox =
        sidebar.querySelector('.overflow-container, infinite-scroller, .sidenav-with-history-container') ||
        sidebar;
      if (scrollBox) {
        return { parent: scrollBox, beforeNode: null, sidebar };
      }
    }

    return null;
  }

  function checkSidebarCollapsedState(sidebar) {
    if (!rootEl) return;
    const target = sidebar || findSidebarRoot();
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const isCollapsed =
      (rect.width > 0 && rect.width < 145) ||
      target.classList.contains('collapsed') ||
      target.getAttribute('aria-expanded') === 'false';
    rootEl.classList.toggle('gp-sidebar-collapsed', isCollapsed);
  }

  function ensureInjected() {
    const target = findInjectionTarget();
    if (!target || !target.parent) return false;

    if (!rootEl) {
      rootEl = document.createElement('section');
      rootEl.id = 'gp-projects-root';
      rootEl.setAttribute('aria-label', t('projectsAriaLabel'));
    }

    const alreadyInRightSpot =
      document.body.contains(rootEl) &&
      rootEl.parentElement === target.parent &&
      (!target.beforeNode || rootEl.nextElementSibling === target.beforeNode);

    if (!alreadyInRightSpot) {
      if (target.beforeNode && target.beforeNode.parentElement === target.parent) {
        target.parent.insertBefore(rootEl, target.beforeNode);
      } else {
        target.parent.appendChild(rootEl);
      }
      renderProjects();
    }

    if (target.sidebar && target.sidebar !== observedSidebarEl) {
      observedSidebarEl = target.sidebar;
      if (resizeObserver) resizeObserver.disconnect();
      resizeObserver = new ResizeObserver(() => checkSidebarCollapsedState(observedSidebarEl));
      resizeObserver.observe(observedSidebarEl);
    }

    checkSidebarCollapsedState(target.sidebar);
    applyThemeClass();
    return true;
  }

  // --- Extract chat metadata from native Gemini sidebar elements ---
  function extractNativeChatInfo(el) {
    if (!el || el.closest('#gp-projects-root')) return null;

    let chatId = null;
    let normalizedPath = null;

    // 1. Try href on el or child <a>
    const anchor = el.tagName === 'A' ? el : el.querySelector('a[href]');
    const href = anchor ? anchor.getAttribute('href') : null;
    if (href) {
      const parsed = Shared.parseGeminiPath(href);
      if (parsed && parsed.chatId) {
        chatId = parsed.chatId;
        normalizedPath = parsed.normalizedPath;
      }
    }

    // 2. Fallback to jslog attribute on el, parent, or descendants
    if (!chatId) {
      const jslogSources = [
        el.getAttribute('jslog'),
        el.parentElement && el.parentElement.getAttribute('jslog'),
        el.querySelector('[jslog]') && el.querySelector('[jslog]').getAttribute('jslog')
      ];
      for (const rawJslog of jslogSources) {
        const extracted = Shared.extractChatIdFromJslog(rawJslog);
        if (extracted) {
          chatId = extracted;
          normalizedPath = `/app/${extracted}`;
          break;
        }
      }
    }

    if (!chatId) return null;

    // 3. Extract clean title
    let title = '';
    const titleNode = queryFirst(el, SELECTORS.conversationTitle);
    if (titleNode) {
      title = (titleNode.textContent || '').trim();
    }
    if (!title) {
      const clone = el.cloneNode(true);
      clone.querySelectorAll('button, mat-icon, svg, .gp-native-assign-btn').forEach((n) => n.remove());
      title = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    }

    // 4. Find outer single-row container so hiding/enhancing covers the entire row cleanly
    let rowEl = el;
    const outerCandidate = el.closest('.conversation-items-container');
    if (
      outerCandidate &&
      outerCandidate.querySelectorAll('[data-test-id="conversation"]').length <= 1
    ) {
      const uniqueIds = new Set([chatId]);
      outerCandidate.querySelectorAll('a[href*="/app/"], a[href*="/gem/"]').forEach((a) => {
        const p = Shared.parseGeminiPath(a.getAttribute('href'));
        if (p && p.chatId) uniqueIds.add(p.chatId);
      });
      if (uniqueIds.size === 1) {
        rowEl = outerCandidate;
      }
    } else if (
      el.parentElement &&
      el.parentElement.children.length <= 3 &&
      !el.parentElement.matches('conversations-list, [data-test-id="all-conversations"], .conversations-container, ul, ol') &&
      el.parentElement.querySelectorAll('[data-test-id="conversation"]').length === 1
    ) {
      rowEl = el.parentElement;
    }

    return {
      id: chatId,
      path: normalizedPath || `/app/${chatId}`,
      title: title || t('untitledChat'),
      el,
      rowEl
    };
  }

  function findNativeConversationElements() {
    const sidebar = findSidebarRoot() || document;
    const found = new Set();

    for (const sel of SELECTORS.conversationItem) {
      sidebar.querySelectorAll(sel).forEach((el) => {
        if (!el.closest('#gp-projects-root')) found.add(el);
      });
    }

    sidebar.querySelectorAll('a[href*="/app/"], a[href*="/gem/"]').forEach((a) => {
      if (a.closest('#gp-projects-root')) return;
      const parsed = Shared.parseGeminiPath(a.getAttribute('href'));
      if (parsed && parsed.chatId) {
        const parentItem = a.closest('[data-test-id="conversation"]');
        found.add(parentItem || a);
      }
    });

    return Array.from(found);
  }

  function findNativeEntryById(chatId) {
    const cached = nativeChatMap.get(chatId);
    if (cached && cached.el && document.body.contains(cached.el)) {
      return cached;
    }
    for (const el of findNativeConversationElements()) {
      const info = extractNativeChatInfo(el);
      if (info && info.id === chatId) {
        nativeChatMap.set(chatId, info);
        return info;
      }
    }
    return null;
  }

  function scanAndEnhanceNativeConversations() {
    const items = findNativeConversationElements();
    const seenIds = new Set();
    let stateChanged = false;
    let nextState = state;

    nativeChatMap.clear();

    for (const el of items) {
      const info = extractNativeChatInfo(el);
      if (!info || seenIds.has(info.id)) continue;
      seenIds.add(info.id);
      nativeChatMap.set(info.id, info);

      const assigned = Boolean(nextState.chats[info.id]);

      if (assigned) {
        const syncRes = Shared.syncChatTitleFromSidebar(nextState, info.id, info.title, info.path);
        if (syncRes.changed) {
          nextState = syncRes.state;
          stateChanged = true;
        }
      }

      const shouldHide = assigned && nextState.settings.hideAssignedFromRecents;
      info.rowEl.classList.toggle('gp-hidden-in-recents', shouldHide);
      info.rowEl.classList.add('gp-native-chat-enhanced');

      bindNativeDrag(info);
      enhanceNativeAssignButton(info);
    }

    if (stateChanged) {
      state = nextState;
      Shared.saveState(state);
      renderProjects();
    }
  }

  function bindNativeDrag(info) {
    const target = info.rowEl;
    target.dataset.gpChatId = info.id;
    target.dataset.gpChatTitle = info.title;
    target.dataset.gpChatPath = info.path;

    if (target.dataset.gpDragBound === '1') return;
    target.dataset.gpDragBound = '1';
    target.setAttribute('draggable', 'true');

    target.addEventListener('dragstart', (e) => {
      const id = target.dataset.gpChatId;
      const title = target.dataset.gpChatTitle || t('untitledChat');
      const path = target.dataset.gpChatPath || `/app/${id}`;
      currentDragData = { id, title, path, fromProjectId: null };
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
      }
    });

    target.addEventListener('dragend', () => {
      currentDragData = null;
      clearDragVisuals();
    });
  }

  function enhanceNativeAssignButton(info) {
    const row = info.rowEl;
    let btn = row.querySelector(':scope > .gp-native-assign-btn, .gp-native-assign-btn');

    if (!state.settings.showQuickAssignButton) {
      if (btn) btn.remove();
      return;
    }

    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gp-native-assign-btn';
      btn.title = t('moveToProjectBtnTitle');
      btn.setAttribute('aria-label', t('moveToProjectBtnTitle'));
      btn.innerHTML = ICONS.folderPlus;

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const chatData = {
          id: row.dataset.gpChatId || info.id,
          title: row.dataset.gpChatTitle || info.title,
          path: row.dataset.gpChatPath || info.path
        };
        openAssignToProjectPopover(btn, chatData);
      });

      const actionsBtn = queryFirst(row, SELECTORS.actionsMenuBtn);
      if (actionsBtn && actionsBtn.parentElement) {
        actionsBtn.parentElement.classList.add('gp-native-actions-wrap');
        actionsBtn.parentElement.insertBefore(btn, actionsBtn);
      } else {
        row.appendChild(btn);
      }
    }
  }

  // --- Zero-Reload SPA Navigation ---
  function triggerNativeClick(el) {
    // Target the innermost anchor/title so the click bubbles through <a>, [data-test-id="conversation"], and row container
    const innerAnchor = el.tagName === 'A' ? el : el.querySelector('a[href]');
    const titleInsideAnchor = innerAnchor && queryFirst(innerAnchor, SELECTORS.conversationTitle);
    const titleInsideEl = queryFirst(el, SELECTORS.conversationTitle);
    const clickTarget = titleInsideAnchor || innerAnchor || titleInsideEl || el;

    const downOpts = { bubbles: true, cancelable: true, composed: true, view: window, button: 0, buttons: 1 };
    const upOpts = { bubbles: true, cancelable: true, composed: true, view: window, button: 0, buttons: 0 };

    try {
      clickTarget.dispatchEvent(new PointerEvent('pointerdown', downOpts));
      clickTarget.dispatchEvent(new MouseEvent('mousedown', downOpts));
      clickTarget.dispatchEvent(new PointerEvent('pointerup', upOpts));
      clickTarget.dispatchEvent(new MouseEvent('mouseup', upOpts));
    } catch (_err) {
      // Proceed straight to click()
    }
    clickTarget.click();
  }

  function getConversationContentSignature() {
    const queries = document.querySelectorAll('user-query, [data-test-id="user-query"], .query-text');
    const responses = document.querySelectorAll('model-response, message-content');
    const firstQ = queries[0] ? queries[0].textContent.trim().slice(0, 120) : '';
    const lastR = responses.length
      ? responses[responses.length - 1].textContent.trim().slice(0, 120)
      : '';
    return `${queries.length}|${responses.length}|${firstQ}|${lastR}`;
  }

  function tryAngularSpaPushState(targetHref, token) {
    const beforeSig = getConversationContentSignature();

    try {
      window.history.pushState(null, '', targetHref);
      window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
    } catch (_err) {
      window.location.href = targetHref;
      return;
    }

    lastPathname = window.location.pathname;
    renderProjects();

    // Verify Angular actually reacted to popstate; only reload as an absolute last resort
    const startedAt = Date.now();
    const checkTimer = setInterval(() => {
      if (token !== activeNavToken) {
        clearInterval(checkTimer);
        return;
      }
      const nowSig = getConversationContentSignature();
      const hasSpinner = Boolean(
        document.querySelector('mat-progress-spinner, mat-progress-bar, [role="progressbar"]')
      );
      if (nowSig !== beforeSig || hasSpinner) {
        clearInterval(checkTimer);
        return;
      }
      if (Date.now() - startedAt > 1200) {
        clearInterval(checkTimer);
        window.location.href = targetHref;
      }
    }, 80);
  }

  function openChat(chat) {
    const parsedCurrent = Shared.parseGeminiPath(window.location.pathname);
    if (parsedCurrent && parsedCurrent.chatId === chat.id) {
      return; // Already viewing this chat
    }

    const token = ++activeNavToken;
    const targetHref = Shared.buildChatHref(chat.path, window.location.pathname);
    const native = findNativeEntryById(chat.id);

    if (native && native.el && document.body.contains(native.el)) {
      const beforeSig = getConversationContentSignature();
      triggerNativeClick(native.el);

      // Wait generously for Angular's async route transition before trying SPA pushState fallback
      const startedAt = Date.now();
      const poll = setInterval(() => {
        if (token !== activeNavToken) {
          clearInterval(poll);
          return;
        }
        const nowParsed = Shared.parseGeminiPath(window.location.pathname);
        if (nowParsed && nowParsed.chatId === chat.id) {
          clearInterval(poll);
          lastPathname = window.location.pathname;
          renderProjects();
          return;
        }
        // If Angular already started updating the chat view, keep waiting instead of double-navigating
        if (getConversationContentSignature() !== beforeSig && Date.now() - startedAt < 2500) {
          return;
        }
        if (Date.now() - startedAt > 900) {
          clearInterval(poll);
          tryAngularSpaPushState(targetHref, token);
        }
      }, 50);
      return;
    }

    // Chat is older / not currently rendered in native sidebar -> navigate via SPA popstate first
    tryAngularSpaPushState(targetHref, token);
  }

  function findNewChatButton() {
    const direct = queryFirst(document, SELECTORS.newChatBtn);
    if (direct) return direct;
    const sidebar = findSidebarRoot() || document;
    for (const el of sidebar.querySelectorAll('a, button, [role="button"]')) {
      if (el.closest('#gp-projects-root')) continue;
      const text = (el.textContent || '').trim().toLowerCase();
      if (text === 'nuevo chat' || text === 'new chat') return el;
    }
    return null;
  }

  function startNewChatInProject(project) {
    const currentParsed = Shared.parseGeminiPath(window.location.pathname);
    const originChatId = currentParsed ? currentParsed.chatId : null;
    setPendingProject(project.id, originChatId);
    renderProjects();

    const token = ++activeNavToken;

    if (project.gemUrl) {
      const targetGemHref = Shared.buildChatHref(project.gemUrl, window.location.pathname);
      const sidebar = findSidebarRoot() || document;
      const gemLink = sidebar.querySelector(`a[href*="${project.gemUrl}"]`);
      if (gemLink) {
        triggerNativeClick(gemLink);
        setTimeout(() => {
          if (token === activeNavToken && !window.location.pathname.includes(project.gemUrl)) {
            tryAngularSpaPushState(targetGemHref, token);
          }
        }, 650);
      } else {
        tryAngularSpaPushState(targetGemHref, token);
      }
      showToast(t('toastNewChatGem', { name: project.name }));
      return;
    }

    const newChatBtn = findNewChatButton();
    if (newChatBtn) {
      triggerNativeClick(newChatBtn);
      showToast(t('toastNewChatPrompt', { name: project.name }));
      return;
    }

    const homeHref = Shared.buildChatHref('/app', window.location.pathname);
    tryAngularSpaPushState(homeHref, token);
  }

  function getCurrentChatInfoFromPage() {
    const parsed = Shared.parseGeminiPath(window.location.pathname);
    if (!parsed || !parsed.chatId) return null;

    const native = findNativeEntryById(parsed.chatId);
    if (native && native.title) {
      return {
        id: parsed.chatId,
        path: parsed.normalizedPath,
        title: native.title
      };
    }

    const activeSidebarEl = document.querySelector(
      '[data-test-id="conversation"].selected, [data-test-id="conversation"][aria-current="page"]'
    );
    if (activeSidebarEl) {
      const info = extractNativeChatInfo(activeSidebarEl);
      if (info && info.id === parsed.chatId && info.title) {
        return { id: parsed.chatId, path: parsed.normalizedPath, title: info.title };
      }
    }

    let title = (document.title || '')
      .replace(/^Google Gemini\s*[-–|]?\s*/i, '')
      .replace(/\s*[-–|]\s*Google Gemini$/i, '')
      .replace(/^Gemini\s*[-–|]?\s*/i, '')
      .trim();

    if (!title || title.toLowerCase() === 'gemini') {
      const userQuery = document.querySelector('user-query, .query-text, [data-test-id="user-query"]');
      if (userQuery) {
        title = (userQuery.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 72);
      }
    }

    return {
      id: parsed.chatId,
      path: parsed.normalizedPath,
      title: title || t('newChatFallback')
    };
  }

  // --- URL & Pending New Chat Watcher ---
  function handlePathnameChange() {
    const currentPath = window.location.pathname;
    const parsed = Shared.parseGeminiPath(currentPath);

    const pending = getPendingProject();
    if (pending && parsed && parsed.chatId && parsed.chatId !== pending.originChatId) {
      const project = state.projects.find((p) => p.id === pending.projectId);
      clearPendingProject();

      if (project) {
        const chatInfo = getCurrentChatInfoFromPage() || {
          id: parsed.chatId,
          path: parsed.normalizedPath,
          title: t('newChatFallback')
        };
        commitState(Shared.assignChatToProject(state, project.id, chatInfo));
        showToast(t('toastChatSavedInProject', { name: project.name }));
      }
    }

    renderProjects();
    scheduleNativeScan();
  }

  // --- State persistence helper ---
  async function commitState(nextState) {
    state = await Shared.saveState(nextState);
    renderProjects();
    scanAndEnhanceNativeConversations();
  }

  // --- Drag visuals ---
  function clearDragVisuals() {
    document.querySelectorAll('.gp-drag-over').forEach((el) => el.classList.remove('gp-drag-over'));
    document.querySelectorAll('.gp-dragging').forEach((el) => el.classList.remove('gp-dragging'));
    const unassignZone = rootEl && rootEl.querySelector('.gp-unassign-zone');
    if (unassignZone) unassignZone.classList.remove('gp-visible');
  }

  // --- Rendering the Projects Sidebar ---
  function renderProjects() {
    if (!rootEl) return;

    const currentParsed = Shared.parseGeminiPath(window.location.pathname);
    const activeChatId = currentParsed ? currentParsed.chatId : null;
    const pending = getPendingProject();

    rootEl.innerHTML = '';

    // 1. Header: "Projects" / "Proyectos" + "+" button
    const header = document.createElement('div');
    header.className = 'gp-header';

    const title = document.createElement('div');
    title.className = 'gp-header-title';
    title.textContent = t('projectsTitle');

    const headerActions = document.createElement('div');
    headerActions.className = 'gp-header-actions';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'gp-icon-btn';
    addBtn.title = t('newProject');
    addBtn.setAttribute('aria-label', t('createNewProjectAria'));
    addBtn.innerHTML = ICONS.plus;
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openProjectModal(null);
    });

    headerActions.appendChild(addBtn);
    header.appendChild(title);
    header.appendChild(headerActions);
    rootEl.appendChild(header);

    // 2. Pending new-chat banner if active
    if (pending) {
      const pendingProj = state.projects.find((p) => p.id === pending.projectId);
      if (pendingProj) {
        const banner = document.createElement('div');
        banner.className = 'gp-pending-banner';

        const text = document.createElement('span');
        text.className = 'gp-pending-text';
        text.textContent = t('nextChatTarget', { name: pendingProj.name });
        text.title = t('nextChatTargetTitle', { name: pendingProj.name });

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'gp-pending-cancel';
        cancelBtn.title = t('cancel');
        cancelBtn.textContent = '✕';
        cancelBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          clearPendingProject();
          renderProjects();
        });

        banner.appendChild(text);
        banner.appendChild(cancelBtn);
        rootEl.appendChild(banner);
      }
    }

    // 3. Empty state styled like native "+ New notebook"
    if (state.projects.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'gp-empty-state';
      const emptyLabel = document.createElement('span');
      emptyLabel.textContent = t('newProject');
      empty.innerHTML = `<span class="gp-folder-icon">${ICONS.plus}</span>`;
      empty.appendChild(emptyLabel);
      empty.addEventListener('click', () => openProjectModal(null));
      rootEl.appendChild(empty);
      return;
    }

    // 4. Project list
    const list = document.createElement('div');
    list.className = 'gp-project-list';

    state.projects.forEach((project, idx) => {
      const group = document.createElement('div');
      group.className = 'gp-project-group';

      const projectChats = Shared.getChatsForProject(state, project.id);

      // Folder row (clean Material 3 pill, zero permanent blue box)
      const row = document.createElement('div');
      row.className = 'gp-project-row';
      row.tabIndex = 0;
      row.dataset.projectId = project.id;

      const folderIcon = document.createElement('span');
      folderIcon.className = 'gp-folder-icon';
      folderIcon.innerHTML = project.collapsed ? ICONS.folder : ICONS.folderOpen;

      const nameWrap = document.createElement('div');
      nameWrap.className = 'gp-project-name-wrap';

      const nameEl = document.createElement('span');
      nameEl.className = 'gp-project-name';
      nameEl.textContent = project.name;
      nameEl.title = project.gemUrl
        ? t('projectGemLinkedTitle', { name: project.name })
        : project.name;

      nameWrap.appendChild(nameEl);

      if (project.gemUrl) {
        const gemDot = document.createElement('span');
        gemDot.className = 'gp-gem-dot';
        gemDot.title = t('projectGemDotTitle');
        nameWrap.appendChild(gemDot);
      }

      if (project.collapsed && projectChats.length > 0) {
        const countEl = document.createElement('span');
        countEl.className = 'gp-project-count';
        countEl.textContent = String(projectChats.length);
        nameWrap.appendChild(countEl);
      }

      const actions = document.createElement('div');
      actions.className = 'gp-project-actions';

      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'gp-icon-btn';
      moreBtn.title = t('projectOptionsTitle');
      moreBtn.setAttribute('aria-label', t('projectOptionsAria', { name: project.name }));
      moreBtn.innerHTML = ICONS.more;
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openProjectMenuPopover(moreBtn, row, project, idx);
      });

      const composeBtn = document.createElement('button');
      composeBtn.type = 'button';
      composeBtn.className = 'gp-icon-btn';
      composeBtn.title = project.gemUrl
        ? t('newChatInProjectGemTitle', { name: project.name })
        : t('newChatInProjectTitle', { name: project.name });
      composeBtn.setAttribute('aria-label', t('newChatInProjectAria', { name: project.name }));
      composeBtn.innerHTML = ICONS.compose;
      composeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startNewChatInProject(project);
      });

      actions.appendChild(moreBtn);
      actions.appendChild(composeBtn);

      row.appendChild(folderIcon);
      row.appendChild(nameWrap);
      row.appendChild(actions);

      // Click folder row to toggle expand/collapse
      row.addEventListener('click', () => {
        const res = Shared.updateProject(state, project.id, { collapsed: !project.collapsed });
        commitState(res.state);
      });

      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          row.click();
        }
      });

      // Drag & drop target on folder row
      row.addEventListener('dragover', (e) => {
        if (!currentDragData) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        row.classList.add('gp-drag-over');
      });

      row.addEventListener('dragleave', () => {
        row.classList.remove('gp-drag-over');
      });

      row.addEventListener('drop', (e) => {
        e.preventDefault();
        row.classList.remove('gp-drag-over');
        if (!currentDragData) return;
        const dragged = currentDragData;
        currentDragData = null;
        clearDragVisuals();

        if (dragged.fromProjectId === project.id) return;
        commitState(Shared.assignChatToProject(state, project.id, dragged));
        showToast(t('toastMovedToProject', { name: project.name }));
      });

      group.appendChild(row);

      // Nested chat items
      const chatList = document.createElement('div');
      chatList.className = 'gp-chat-list' + (project.collapsed ? ' gp-collapsed' : '');

      if (projectChats.length === 0) {
        const hint = document.createElement('div');
        hint.className = 'gp-chat-empty-hint';
        hint.textContent = t('emptyFolderHint');
        chatList.appendChild(hint);
      } else {
        for (const chat of projectChats) {
          const chatRow = document.createElement('a');
          chatRow.className =
            'gp-chat-row' +
            (activeChatId === chat.id ? ' gp-chat-active' : '') +
            (chat.pinned ? ' gp-chat-pinned' : '');
          chatRow.href = Shared.buildChatHref(chat.path, window.location.pathname);
          chatRow.setAttribute('draggable', 'true');
          chatRow.title = chat.title;

          const pinBtn = document.createElement('button');
          pinBtn.type = 'button';
          pinBtn.className = 'gp-chat-pin-btn';
          pinBtn.title = chat.pinned ? t('unpinChatTitle') : t('pinChatTitle');
          pinBtn.setAttribute(
            'aria-label',
            chat.pinned ? t('unpinChatAria', { title: chat.title }) : t('pinChatAria', { title: chat.title })
          );
          pinBtn.innerHTML = chat.pinned ? ICONS.pinFilled : ICONS.pin;
          pinBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const wasPinned = Boolean(chat.pinned);
            commitState(Shared.togglePinChat(state, chat.id));
            showToast(wasPinned ? t('chatUnpinnedToast') : t('chatPinnedToast'));
          });

          const chatTitle = document.createElement('span');
          chatTitle.className = 'gp-chat-title';
          chatTitle.textContent = chat.title;

          const chatMore = document.createElement('button');
          chatMore.type = 'button';
          chatMore.className = 'gp-icon-btn gp-chat-more-btn';
          chatMore.title = t('chatOptionsTitle');
          chatMore.setAttribute('aria-label', t('chatOptionsAria', { title: chat.title }));
          chatMore.innerHTML = ICONS.more;
          chatMore.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openChatMenuPopover(chatMore, chatRow, chat);
          });

          chatRow.appendChild(pinBtn);
          chatRow.appendChild(chatTitle);
          chatRow.appendChild(chatMore);

          chatRow.addEventListener('click', (e) => {
            // Allow Ctrl/Cmd/Shift/Middle click to open in a new tab naturally
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
              return;
            }
            e.preventDefault();
            openChat(chat);
          });

          chatRow.addEventListener('dragstart', (e) => {
            currentDragData = {
              id: chat.id,
              title: chat.title,
              path: chat.path,
              fromProjectId: project.id
            };
            chatRow.classList.add('gp-dragging');
            const zone = rootEl.querySelector('.gp-unassign-zone');
            if (zone) zone.classList.add('gp-visible');
            if (e.dataTransfer) {
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', chat.id);
            }
          });

          chatRow.addEventListener('dragend', () => {
            currentDragData = null;
            clearDragVisuals();
          });

          chatList.appendChild(chatRow);
        }
      }

      group.appendChild(chatList);
      list.appendChild(group);
    });

    rootEl.appendChild(list);

    // 5. Dropzone to drag a chat back to main list
    const unassignZone = document.createElement('div');
    unassignZone.className = 'gp-unassign-zone';
    unassignZone.textContent = t('unassignDropzone');
    unassignZone.addEventListener('dragover', (e) => {
      if (!currentDragData || !currentDragData.fromProjectId) return;
      e.preventDefault();
      unassignZone.classList.add('gp-drag-over');
    });
    unassignZone.addEventListener('dragleave', () => {
      unassignZone.classList.remove('gp-drag-over');
    });
    unassignZone.addEventListener('drop', (e) => {
      e.preventDefault();
      unassignZone.classList.remove('gp-drag-over');
      if (!currentDragData || !currentDragData.fromProjectId) return;
      const chatId = currentDragData.id;
      currentDragData = null;
      clearDragVisuals();
      commitState(Shared.unassignChat(state, chatId));
      showToast(t('toastRemovedFromProject'));
    });
    rootEl.appendChild(unassignZone);
  }

  // --- Popovers ---
  function positionPopover(popover, anchorEl) {
    const rect = anchorEl.getBoundingClientRect();
    const popRect = popover.getBoundingClientRect();
    const margin = 8;

    let left = rect.right + 6;
    if (left + popRect.width > window.innerWidth - margin) {
      left = Math.max(margin, rect.left - popRect.width - 6);
    }

    let top = rect.top;
    if (top + popRect.height > window.innerHeight - margin) {
      top = Math.max(margin, window.innerHeight - popRect.height - margin);
    }

    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }

  function createMenuItem({ icon, label, danger, onClick }) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gp-menu-item' + (danger ? ' gp-danger' : '');
    btn.innerHTML = `${icon || ''}<span class="gp-menu-item-label"></span>`;
    btn.querySelector('.gp-menu-item-label').textContent = label;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePopovers();
      onClick();
    });
    return btn;
  }

  function openProjectMenuPopover(anchorBtn, rowEl, project, idx) {
    closePopovers();
    ensureOverlayRoot();
    rowEl.classList.add('gp-menu-open');

    const pop = document.createElement('div');
    pop.className = 'gp-popover';

    const currentChat = getCurrentChatInfoFromPage();

    if (currentChat) {
      pop.appendChild(
        createMenuItem({
          icon: ICONS.addCurrent,
          label: t('menuAddCurrentChat'),
          onClick: () => {
            commitState(Shared.assignChatToProject(state, project.id, currentChat));
            showToast(t('toastSavedInProject', { name: project.name }));
          }
        })
      );
    }

    pop.appendChild(
      createMenuItem({
        icon: ICONS.compose,
        label: t('menuNewChatInProject'),
        onClick: () => startNewChatInProject(project)
      })
    );

    pop.appendChild(
      createMenuItem({
        icon: ICONS.edit,
        label: t('menuEditLinkGem'),
        onClick: () => openProjectModal(project)
      })
    );

    if (idx > 0) {
      pop.appendChild(
        createMenuItem({
          icon: ICONS.arrowUp,
          label: t('menuMoveUp'),
          onClick: () => commitState(Shared.moveProjectOrder(state, project.id, -1))
        })
      );
    }

    if (idx < state.projects.length - 1) {
      pop.appendChild(
        createMenuItem({
          icon: ICONS.arrowDown,
          label: t('menuMoveDown'),
          onClick: () => commitState(Shared.moveProjectOrder(state, project.id, 1))
        })
      );
    }

    const divider = document.createElement('div');
    divider.className = 'gp-menu-divider';
    pop.appendChild(divider);

    pop.appendChild(
      createMenuItem({
        icon: ICONS.trash,
        label: t('menuDeleteProject'),
        danger: true,
        onClick: () => openDeleteProjectModal(project)
      })
    );

    overlayRoot.appendChild(pop);
    positionPopover(pop, anchorBtn);
  }

  function openChatMenuPopover(anchorBtn, chatRowEl, chat) {
    closePopovers();
    ensureOverlayRoot();
    chatRowEl.classList.add('gp-menu-open');

    const pop = document.createElement('div');
    pop.className = 'gp-popover';

    pop.appendChild(
      createMenuItem({
        icon: ICONS.edit,
        label: t('menuRenameHere'),
        onClick: () => openRenameChatModal(chat)
      })
    );

    const otherProjects = state.projects.filter((p) => p.id !== chat.projectId);
    if (otherProjects.length > 0) {
      const divider1 = document.createElement('div');
      divider1.className = 'gp-menu-divider';
      pop.appendChild(divider1);

      const moveHeader = document.createElement('div');
      moveHeader.className = 'gp-popover-title';
      moveHeader.textContent = t('menuMoveTo');
      pop.appendChild(moveHeader);

      for (const proj of otherProjects) {
        pop.appendChild(
          createMenuItem({
            icon: ICONS.folder,
            label: proj.name,
            onClick: () => {
              commitState(Shared.assignChatToProject(state, proj.id, chat));
              showToast(t('toastMovedToProject', { name: proj.name }));
            }
          })
        );
      }
    }

    const divider2 = document.createElement('div');
    divider2.className = 'gp-menu-divider';
    pop.appendChild(divider2);

    pop.appendChild(
      createMenuItem({
        icon: ICONS.removeFolder,
        label: t('menuRemoveFromProject'),
        onClick: () => {
          commitState(Shared.unassignChat(state, chat.id));
          showToast(t('toastRemovedFromProject'));
        }
      })
    );

    pop.appendChild(
      createMenuItem({
        icon: ICONS.trash,
        label: t('menuDeleteFromGemini'),
        danger: true,
        onClick: () => openDeleteChatModal(chat)
      })
    );

    overlayRoot.appendChild(pop);
    positionPopover(pop, anchorBtn);
  }

  function openAssignToProjectPopover(anchorBtn, chatData) {
    closePopovers();
    ensureOverlayRoot();
    anchorBtn.classList.add('gp-menu-open');

    const pop = document.createElement('div');
    pop.className = 'gp-popover';

    const title = document.createElement('div');
    title.className = 'gp-popover-title';
    title.textContent = t('menuMoveToProjectHeader');
    pop.appendChild(title);

    for (const proj of state.projects) {
      pop.appendChild(
        createMenuItem({
          icon: ICONS.folder,
          label: proj.name,
          onClick: () => {
            commitState(Shared.assignChatToProject(state, proj.id, chatData));
            showToast(t('toastSavedInProject', { name: proj.name }));
          }
        })
      );
    }

    if (state.projects.length > 0) {
      const divider = document.createElement('div');
      divider.className = 'gp-menu-divider';
      pop.appendChild(divider);
    }

    pop.appendChild(
      createMenuItem({
        icon: ICONS.plus,
        label: t('menuNewProjectEllipsis'),
        onClick: () => openProjectModal(null, chatData)
      })
    );

    overlayRoot.appendChild(pop);
    positionPopover(pop, anchorBtn);
  }

  // --- Modals ---
  function openProjectModal(existingProject, autoAssignChat) {
    closePopovers();
    closeModals();
    ensureOverlayRoot();

    const isEdit = Boolean(existingProject);
    const backdrop = document.createElement('div');
    backdrop.className = 'gp-modal-backdrop';

    const modal = document.createElement('div');
    modal.className = 'gp-modal';
    modal.innerHTML = `
      <h2 class="gp-modal-title"></h2>
      <p class="gp-modal-desc"></p>
      <form class="gp-modal-form">
        <div class="gp-field">
          <label class="gp-label" for="gp-proj-name"></label>
          <input id="gp-proj-name" class="gp-input" type="text" maxlength="120" required />
        </div>
        <div class="gp-field">
          <label class="gp-label" for="gp-proj-gem"></label>
          <input id="gp-proj-gem" class="gp-input" type="text" />
          <div class="gp-field-hint" id="gp-proj-gem-hint"></div>
        </div>
        <div class="gp-field-hint" id="gp-modal-error" style="color: var(--gp-danger); display: none;"></div>
        <div class="gp-modal-actions">
          <button type="button" class="gp-btn gp-btn-secondary" data-action="cancel"></button>
          <button type="submit" class="gp-btn gp-btn-primary"></button>
        </div>
      </form>
    `;

    modal.querySelector('.gp-modal-title').textContent = isEdit
      ? t('modalEditProjectTitle')
      : t('modalNewProjectTitle');
    modal.querySelector('.gp-modal-desc').textContent = isEdit
      ? t('modalEditProjectDesc')
      : t('modalNewProjectDesc');
    modal.querySelector('label[for="gp-proj-name"]').textContent = t('modalProjectNameLabel');
    modal.querySelector('label[for="gp-proj-gem"]').textContent = t('modalProjectGemLabel');
    modal.querySelector('#gp-proj-gem-hint').textContent = t('modalProjectGemHint');
    modal.querySelector('[data-action="cancel"]').textContent = t('cancel');
    modal.querySelector('button[type="submit"]').textContent = isEdit ? t('save') : t('create');

    const nameInput = modal.querySelector('#gp-proj-name');
    const gemInput = modal.querySelector('#gp-proj-gem');
    nameInput.placeholder = t('modalProjectNamePlaceholder');
    gemInput.placeholder = t('modalProjectGemPlaceholder');
    const errorBox = modal.querySelector('#gp-modal-error');
    const form = modal.querySelector('.gp-modal-form');

    if (isEdit) {
      nameInput.value = existingProject.name;
      gemInput.value = existingProject.gemUrl
        ? `https://gemini.google.com${existingProject.gemUrl}`
        : '';
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModals();
    });
    modal.querySelector('[data-action="cancel"]').addEventListener('click', closeModals);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorBox.style.display = 'none';

      if (isEdit) {
        const res = Shared.updateProject(state, existingProject.id, {
          name: nameInput.value,
          gemUrl: gemInput.value
        });
        if (res.error) {
          errorBox.textContent = res.error;
          errorBox.style.display = 'block';
          return;
        }
        await commitState(res.state);
        closeModals();
        showToast(t('toastProjectUpdated'));
      } else {
        const res = Shared.createProject(state, nameInput.value, gemInput.value);
        if (res.error) {
          errorBox.textContent = res.error;
          errorBox.style.display = 'block';
          return;
        }
        let nextState = res.state;
        if (autoAssignChat) {
          nextState = Shared.assignChatToProject(nextState, res.project.id, autoAssignChat);
        }
        await commitState(nextState);
        closeModals();
        showToast(
          autoAssignChat
            ? t('toastProjectCreatedAndMoved', { name: res.project.name })
            : t('toastProjectCreated', { name: res.project.name })
        );
      }
    });

    backdrop.appendChild(modal);
    overlayRoot.appendChild(backdrop);
    setTimeout(() => {
      nameInput.focus();
      nameInput.select();
    }, 10);
  }

  function openRenameChatModal(chat) {
    closePopovers();
    closeModals();
    ensureOverlayRoot();

    const backdrop = document.createElement('div');
    backdrop.className = 'gp-modal-backdrop';

    const modal = document.createElement('div');
    modal.className = 'gp-modal';
    modal.innerHTML = `
      <h2 class="gp-modal-title"></h2>
      <p class="gp-modal-desc"></p>
      <form class="gp-modal-form">
        <div class="gp-field">
          <label class="gp-label" for="gp-chat-name"></label>
          <input id="gp-chat-name" class="gp-input" type="text" maxlength="200" required />
        </div>
        <div class="gp-modal-actions">
          <button type="button" class="gp-btn gp-btn-secondary" data-action="cancel"></button>
          <button type="submit" class="gp-btn gp-btn-primary"></button>
        </div>
      </form>
    `;

    modal.querySelector('.gp-modal-title').textContent = t('modalRenameChatTitle');
    modal.querySelector('.gp-modal-desc').textContent = t('modalRenameChatDesc');
    modal.querySelector('label[for="gp-chat-name"]').textContent = t('modalChatTitleLabel');
    modal.querySelector('[data-action="cancel"]').textContent = t('cancel');
    modal.querySelector('button[type="submit"]').textContent = t('save');

    const input = modal.querySelector('#gp-chat-name');
    input.value = chat.title;

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModals();
    });
    modal.querySelector('[data-action="cancel"]').addEventListener('click', closeModals);
    modal.querySelector('.gp-modal-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      await commitState(Shared.renameChat(state, chat.id, input.value));
      closeModals();
      showToast(t('toastNameUpdated'));
    });

    backdrop.appendChild(modal);
    overlayRoot.appendChild(backdrop);
    setTimeout(() => {
      input.focus();
      input.select();
    }, 10);
  }

  // --- Real Chat Deletion in Gemini ---
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function waitForCondition(fn, timeoutMs, intervalMs) {
    return new Promise((resolve) => {
      const started = Date.now();
      const immediate = fn();
      if (immediate) {
        resolve(immediate);
        return;
      }
      const timer = setInterval(() => {
        const res = fn();
        if (res) {
          clearInterval(timer);
          resolve(res);
          return;
        }
        if (Date.now() - started >= timeoutMs) {
          clearInterval(timer);
          resolve(null);
        }
      }, intervalMs || 40);
    });
  }

  function cleanButtonText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('mat-icon, svg').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function findGeminiDeleteMenuItem() {
    const overlay = document.querySelector('.cdk-overlay-container');
    if (!overlay) return null;
    const direct = overlay.querySelector('[data-test-id="delete-button"]');
    if (direct && !direct.closest('.gp-overlay-root')) return direct;

    const items = overlay.querySelectorAll('[role="menuitem"], button.mat-mdc-menu-item, button');
    for (const item of items) {
      if (item.closest('.gp-overlay-root')) continue;
      const text = cleanButtonText(item).toLowerCase();
      if (text === 'eliminar' || text === 'borrar' || text === 'delete') {
        return item;
      }
    }
    return null;
  }

  function findGeminiConfirmDeleteButton() {
    const overlay = document.querySelector('.cdk-overlay-container');
    if (!overlay) return null;
    const direct = overlay.querySelector('[data-test-id="confirm-button"]');
    if (direct && !direct.closest('.gp-overlay-root')) return direct;

    const dialogs = overlay.querySelectorAll('mat-dialog-container, [role="dialog"], [role="alertdialog"]');
    for (const dialog of dialogs) {
      if (dialog.closest('.gp-overlay-root')) continue;
      const buttons = dialog.querySelectorAll('button');
      for (const btn of buttons) {
        const text = cleanButtonText(btn).toLowerCase();
        if (
          text === 'eliminar' ||
          text === 'borrar' ||
          text === 'delete' ||
          text === 'confirmar' ||
          text === 'confirm'
        ) {
          return btn;
        }
      }
    }
    return null;
  }

  async function deleteChatFromGemini(chat) {
    const native = findNativeEntryById(chat.id);
    if (!native || !native.rowEl || !document.body.contains(native.rowEl)) {
      return { ok: false, reason: 'not_loaded' };
    }

    let actionsBtn =
      queryFirst(native.rowEl, SELECTORS.actionsMenuBtn) ||
      queryFirst(native.el, SELECTORS.actionsMenuBtn);

    if (!actionsBtn) {
      native.rowEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      native.rowEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      await sleep(100);
      actionsBtn =
        queryFirst(native.rowEl, SELECTORS.actionsMenuBtn) ||
        queryFirst(native.el, SELECTORS.actionsMenuBtn);
    }

    if (!actionsBtn) {
      return { ok: false, reason: 'no_menu_btn' };
    }

    actionsBtn.click();

    const deleteItem = await waitForCondition(findGeminiDeleteMenuItem, 1400, 40);
    if (!deleteItem) {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return { ok: false, reason: 'no_delete_option' };
    }

    deleteItem.click();

    const confirmBtn = await waitForCondition(findGeminiConfirmDeleteButton, 1600, 40);
    if (confirmBtn) {
      confirmBtn.click();
    }

    await sleep(240);
    await commitState(Shared.unassignChat(state, chat.id));
    return { ok: true };
  }

  function openDeleteChatModal(chat) {
    closePopovers();
    closeModals();
    ensureOverlayRoot();

    const backdrop = document.createElement('div');
    backdrop.className = 'gp-modal-backdrop';

    const modal = document.createElement('div');
    modal.className = 'gp-modal';
    modal.innerHTML = `
      <h2 class="gp-modal-title"></h2>
      <p class="gp-modal-desc"></p>
      <div class="gp-modal-actions">
        <button type="button" class="gp-btn gp-btn-secondary" data-action="cancel"></button>
        <button type="button" class="gp-btn gp-btn-danger" data-action="confirm"></button>
      </div>
    `;

    modal.querySelector('.gp-modal-title').textContent = t('modalDeleteChatTitle');
    modal.querySelector('.gp-modal-desc').textContent = t('modalDeleteChatDesc', {
      title: chat.title
    });

    const cancelBtn = modal.querySelector('[data-action="cancel"]');
    const confirmBtn = modal.querySelector('[data-action="confirm"]');
    cancelBtn.textContent = t('cancel');
    confirmBtn.textContent = t('delete');

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop && !confirmBtn.disabled) closeModals();
    });
    cancelBtn.addEventListener('click', () => {
      if (!confirmBtn.disabled) closeModals();
    });

    confirmBtn.addEventListener('click', async () => {
      confirmBtn.disabled = true;
      cancelBtn.disabled = true;
      confirmBtn.textContent = t('modalDeletingBtn');

      const res = await deleteChatFromGemini(chat);
      closeModals();

      if (res.ok) {
        showToast(t('toastChatDeletedFromGemini'));
      } else if (res.reason === 'not_loaded') {
        showToast(t('toastChatNotLoadedInList'));
      } else {
        showToast(t('toastCouldNotOpenDeleteMenu'));
      }
    });

    backdrop.appendChild(modal);
    overlayRoot.appendChild(backdrop);
  }

  function openDeleteProjectModal(project) {
    closePopovers();
    closeModals();
    ensureOverlayRoot();

    const projectChats = Shared.getChatsForProject(state, project.id);
    const count = projectChats.length;
    const backdrop = document.createElement('div');
    backdrop.className = 'gp-modal-backdrop';

    const modal = document.createElement('div');
    modal.className = 'gp-modal';
    modal.innerHTML = `
      <h2 class="gp-modal-title"></h2>
      <p class="gp-modal-desc"></p>
      ${
        count > 0
          ? `<label class="gp-checkbox-row">
              <input type="checkbox" id="gp-delete-chats-check" />
              <span id="gp-delete-chats-label"></span>
            </label>`
          : ''
      }
      <div class="gp-modal-actions">
        <button type="button" class="gp-btn gp-btn-secondary" data-action="cancel"></button>
        <button type="button" class="gp-btn gp-btn-danger" data-action="confirm"></button>
      </div>
    `;

    modal.querySelector('.gp-modal-title').textContent = t('modalDeleteProjectTitle');
    modal.querySelector('.gp-modal-desc').textContent =
      count > 0
        ? t('modalDeleteProjectDesc', { name: project.name, count })
        : t('modalDeleteProjectEmptyDesc', { name: project.name });

    const checkLabel = modal.querySelector('#gp-delete-chats-label');
    if (checkLabel) {
      checkLabel.textContent = t('modalDeleteProjectChatsCheck', { count });
    }

    const checkEl = modal.querySelector('#gp-delete-chats-check');
    const cancelBtn = modal.querySelector('[data-action="cancel"]');
    const confirmBtn = modal.querySelector('[data-action="confirm"]');
    cancelBtn.textContent = t('cancel');
    confirmBtn.textContent = count > 0 ? t('modalDeleteFolderOnlyBtn') : t('delete');

    if (checkEl) {
      checkEl.addEventListener('change', () => {
        confirmBtn.textContent = checkEl.checked
          ? t('modalDeleteProjectAndChatsBtn', { count })
          : t('modalDeleteFolderOnlyBtn');
      });
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop && !confirmBtn.disabled) closeModals();
    });
    cancelBtn.addEventListener('click', () => {
      if (!confirmBtn.disabled) closeModals();
    });

    confirmBtn.addEventListener('click', async () => {
      if (checkEl && checkEl.checked && count > 0) {
        confirmBtn.disabled = true;
        cancelBtn.disabled = true;
        checkEl.disabled = true;

        let deletedCount = 0;
        let skippedCount = 0;

        for (let i = 0; i < projectChats.length; i++) {
          confirmBtn.textContent = t('modalDeletingProgress', {
            current: i + 1,
            total: count
          });
          const res = await deleteChatFromGemini(projectChats[i]);
          if (res.ok) {
            deletedCount++;
          } else {
            skippedCount++;
          }
          if (i < projectChats.length - 1) {
            await sleep(280);
          }
        }

        await commitState(Shared.deleteProject(state, project.id));
        closeModals();

        if (skippedCount === 0) {
          showToast(t('toastProjectAndChatsDeleted', { count: deletedCount }));
        } else if (deletedCount > 0) {
          showToast(
            t('toastProjectPartialDelete', {
              deleted: deletedCount,
              skipped: skippedCount
            })
          );
        } else {
          showToast(t('toastProjectDeletedChatsNotLoaded'));
        }
        return;
      }

      await commitState(Shared.deleteProject(state, project.id));
      closeModals();
      showToast(t('toastProjectDeleted', { name: project.name }));
    });

    backdrop.appendChild(modal);
    overlayRoot.appendChild(backdrop);
  }

  // --- Gemini-native Thinking Level Slider inside Model Picker ---
  function getDefaultThinkingLevels() {
    return [
      { label: t('thinkingLow'), desc: t('thinkingLowDesc') },
      { label: t('thinkingMedium'), desc: t('thinkingMediumDesc') },
      { label: t('thinkingHigh'), desc: t('thinkingHighDesc') }
    ];
  }

  function loadSavedThinkingIndex(maxLen) {
    try {
      const raw = localStorage.getItem(THINKING_LEVEL_STORAGE_KEY);
      if (raw === null) return 0;
      const idx = parseInt(raw, 10);
      if (Number.isNaN(idx) || idx < 0) return 0;
      return Math.min(idx, Math.max(0, maxLen - 1));
    } catch (_err) {
      return 0;
    }
  }

  function saveThinkingIndex(idx) {
    try {
      localStorage.setItem(THINKING_LEVEL_STORAGE_KEY, String(idx));
    } catch (_err) {
      // Ignore
    }
  }

  function parseSubmenuOptions(submenuPanel) {
    const items = Array.from(
      submenuPanel.querySelectorAll('[role="menuitem"], [role="menuitemradio"], button.mat-mdc-menu-item')
    );
    const parsed = [];
    let checkedIndex = -1;

    items.forEach((item, idx) => {
      const clone = item.cloneNode(true);
      clone.querySelectorAll('mat-icon, svg').forEach((n) => n.remove());
      const lines = (clone.innerText || clone.textContent || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const label = lines[0] || `Nivel ${idx + 1}`;
      const desc = lines.slice(1).join(' ');

      const iconText = Array.from(item.querySelectorAll('mat-icon'))
        .map((ic) => (ic.textContent || '').trim().toLowerCase())
        .join(' ');
      const isChecked =
        item.getAttribute('aria-checked') === 'true' ||
        item.classList.contains('selected') ||
        item.classList.contains('mdc-list-item--selected') ||
        iconText.includes('check') ||
        iconText.includes('done') ||
        Boolean(item.querySelector('svg path[d*="M9"], .checkmark, [data-test-id*="check"]'));

      if (isChecked && checkedIndex === -1) {
        checkedIndex = idx;
      }

      parsed.push({ label, desc, el: item });
    });

    return { options: parsed, checkedIndex };
  }

  function findOpenSubmenuPanel(parentPanel) {
    const overlay = document.querySelector('.cdk-overlay-container');
    if (!overlay) return null;
    const panels = Array.from(overlay.querySelectorAll('.mat-mdc-menu-panel, [role="menu"]'));
    for (const p of panels) {
      if (p === parentPanel || p.closest('.gp-overlay-root')) continue;
      const items = p.querySelectorAll('[role="menuitem"], [role="menuitemradio"], button.mat-mdc-menu-item');
      if (items.length >= 2 && items.length <= 6) {
        return p;
      }
    }
    return null;
  }

  function enhanceThinkingLevelMenus() {
    if (!state.settings.thinkingSliderEnabled) return;
    const overlay = document.querySelector('.cdk-overlay-container');
    if (!overlay) return;

    const panels = overlay.querySelectorAll('.mat-mdc-menu-panel, [role="menu"], .cdk-overlay-pane');
    for (const panel of panels) {
      if (panel.closest('.gp-overlay-root') || panel.querySelector('.gp-thinking-widget')) continue;

      const items = panel.querySelectorAll(
        '[role="menuitem"], [role="menuitemradio"], button.mat-mdc-menu-item, button, [mat-menu-item], [tabindex]'
      );
      let triggerEl = null;
      for (const item of items) {
        if (item.closest('.gp-thinking-widget') || item.classList.contains('gp-thinking-native-hidden')) {
          continue;
        }
        const text = cleanButtonText(item).toLowerCase();
        if (
          text === 'nivel de pensamiento' ||
          text.startsWith('nivel de pensamiento') ||
          text === 'thinking level' ||
          text.startsWith('thinking level')
        ) {
          triggerEl = item;
          break;
        }
      }
      if (!triggerEl) continue;

      const menuPanel = triggerEl.closest('.mat-mdc-menu-panel, [role="menu"]') || panel;
      if (menuPanel.querySelector('.gp-thinking-widget')) continue;
      mountThinkingSlider(menuPanel, triggerEl);
    }
  }

  function mountThinkingSlider(parentPanel, triggerEl) {
    let levels = getDefaultThinkingLevels();
    let currentIndex = loadSavedThinkingIndex(levels.length);
    let isCommitting = false;

    const parentPane = parentPanel.closest('.cdk-overlay-pane');
    triggerEl.classList.add('gp-thinking-native-hidden');

    const widget = document.createElement('div');
    widget.className = 'gp-thinking-widget' + (isLightTheme() ? ' gp-light' : '');
    widget.addEventListener('click', (e) => e.stopPropagation());
    widget.addEventListener('mousedown', (e) => e.stopPropagation());
    widget.addEventListener('pointerdown', (e) => e.stopPropagation());

    const header = document.createElement('div');
    header.className = 'gp-thinking-header';

    const titleEl = document.createElement('span');
    titleEl.className = 'gp-thinking-title';
    titleEl.textContent = t('thinkingLevelTitle');

    const badgeEl = document.createElement('span');
    badgeEl.className = 'gp-thinking-badge';

    header.appendChild(titleEl);
    header.appendChild(badgeEl);

    const trackWrap = document.createElement('div');
    trackWrap.className = 'gp-thinking-track-wrap';
    trackWrap.tabIndex = 0;
    trackWrap.setAttribute('role', 'slider');
    trackWrap.setAttribute('aria-label', titleEl.textContent);

    const track = document.createElement('div');
    track.className = 'gp-thinking-track';

    const fill = document.createElement('div');
    fill.className = 'gp-thinking-fill';

    const dots = document.createElement('div');
    dots.className = 'gp-thinking-dots';

    track.appendChild(fill);
    track.appendChild(dots);

    const thumb = document.createElement('div');
    thumb.className = 'gp-thinking-thumb';

    trackWrap.appendChild(track);
    trackWrap.appendChild(thumb);

    const stopsRow = document.createElement('div');
    stopsRow.className = 'gp-thinking-stops';

    const descEl = document.createElement('div');
    descEl.className = 'gp-thinking-desc';

    widget.appendChild(header);
    widget.appendChild(trackWrap);
    widget.appendChild(stopsRow);
    widget.appendChild(descEl);

    function renderSliderUI() {
      const count = levels.length;
      const clamped = Math.max(0, Math.min(currentIndex, count - 1));
      currentIndex = clamped;
      const pct = count <= 1 ? 0 : clamped / (count - 1);
      const level = levels[clamped];

      badgeEl.textContent = level.label;
      descEl.textContent = level.desc || '';
      descEl.style.display = level.desc ? 'block' : 'none';

      trackWrap.setAttribute('aria-valuemin', '0');
      trackWrap.setAttribute('aria-valuemax', String(count - 1));
      trackWrap.setAttribute('aria-valuenow', String(clamped));
      trackWrap.setAttribute('aria-valuetext', level.label);

      fill.style.width = `calc(20px + ${pct} * (100% - 20px))`;
      thumb.style.left = `calc(10px + ${pct} * (100% - 20px))`;

      dots.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const dotPct = count <= 1 ? 0 : i / (count - 1);
        const dot = document.createElement('span');
        dot.className = 'gp-thinking-dot' + (i <= clamped ? ' gp-dot-active' : '');
        dot.style.left = `calc(10px + ${dotPct} * (100% - 20px))`;
        dots.appendChild(dot);
      }

      stopsRow.innerHTML = '';
      levels.forEach((lv, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gp-thinking-stop-btn' + (i === clamped ? ' gp-stop-selected' : '');
        btn.textContent = lv.label;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          currentIndex = i;
          renderSliderUI();
          applyThinkingLevel(i);
        });
        stopsRow.appendChild(btn);
      });
    }

    function indexFromClientX(clientX) {
      const rect = track.getBoundingClientRect();
      if (!rect.width || levels.length <= 1) return 0;
      const usable = Math.max(1, rect.width - 20);
      const rel = Math.max(0, Math.min(1, (clientX - rect.left - 10) / usable));
      return Math.round(rel * (levels.length - 1));
    }

    async function applyThinkingLevel(targetIdx) {
      if (isCommitting) return;
      isCommitting = true;
      saveThinkingIndex(targetIdx);

      if (parentPane) parentPane.classList.add('gp-parent-menu-pane');
      document.body.classList.add('gp-stealth-thinking-submenu');

      try {
        triggerEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        triggerEl.click();

        const submenu = await waitForCondition(() => findOpenSubmenuPanel(parentPanel), 700, 25);
        if (submenu) {
          const parsed = parseSubmenuOptions(submenu);
          if (parsed.options.length > 0) {
            const chosen = parsed.options[Math.min(targetIdx, parsed.options.length - 1)];
            if (chosen && chosen.el) {
              chosen.el.click();
              showToast(t('thinkingLevelToast', { label: chosen.label }));
            }
          }
        }
      } finally {
        setTimeout(() => {
          document.body.classList.remove('gp-stealth-thinking-submenu');
          if (parentPane) parentPane.classList.remove('gp-parent-menu-pane');
          isCommitting = false;
        }, 140);
      }
    }

    // Silently peek submenu once on open to sync Gemini's exact options & active checkmark
    async function syncFromGeminiSubmenu() {
      if (isCommitting) return;
      if (parentPane) parentPane.classList.add('gp-parent-menu-pane');
      document.body.classList.add('gp-stealth-thinking-submenu');

      try {
        triggerEl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        const submenu = await waitForCondition(() => findOpenSubmenuPanel(parentPanel), 450, 25);
        if (submenu) {
          const parsed = parseSubmenuOptions(submenu);
          if (parsed.options.length >= 2) {
            levels = parsed.options.map((o) => ({ label: o.label, desc: o.desc }));
            if (parsed.checkedIndex >= 0) {
              currentIndex = parsed.checkedIndex;
              saveThinkingIndex(currentIndex);
            }
            renderSliderUI();
          }
          // Gently close only the stealth submenu without closing parent menu
          triggerEl.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
          const otherItem = parentPanel.querySelector(
            '[role="menuitem"]:not(.gp-thinking-native-hidden), button.mat-mdc-menu-item:not(.gp-thinking-native-hidden)'
          );
          if (otherItem) {
            otherItem.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
          }
        }
      } finally {
        setTimeout(() => {
          document.body.classList.remove('gp-stealth-thinking-submenu');
          if (parentPane) parentPane.classList.remove('gp-parent-menu-pane');
        }, 120);
      }
    }

    let dragging = false;
    trackWrap.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      trackWrap.classList.add('gp-dragging');
      if (trackWrap.setPointerCapture) {
        try {
          trackWrap.setPointerCapture(e.pointerId);
        } catch (_err) {
          // Ignore
        }
      }
      currentIndex = indexFromClientX(e.clientX);
      renderSliderUI();
    });

    trackWrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const nextIdx = indexFromClientX(e.clientX);
      if (nextIdx !== currentIndex) {
        currentIndex = nextIdx;
        renderSliderUI();
      }
    });

    const finishDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      trackWrap.classList.remove('gp-dragging');
      currentIndex = indexFromClientX(e.clientX);
      renderSliderUI();
      applyThinkingLevel(currentIndex);
    };

    trackWrap.addEventListener('pointerup', finishDrag);
    trackWrap.addEventListener('pointercancel', () => {
      dragging = false;
      trackWrap.classList.remove('gp-dragging');
    });

    trackWrap.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        if (currentIndex < levels.length - 1) {
          currentIndex++;
          renderSliderUI();
          applyThinkingLevel(currentIndex);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        if (currentIndex > 0) {
          currentIndex--;
          renderSliderUI();
          applyThinkingLevel(currentIndex);
        }
      }
    });

    renderSliderUI();

    // Ensure menu panel can expand cleanly to fit the slider without clipping
    parentPanel.style.maxHeight = 'min(560px, 85vh)';
    const menuContent = parentPanel.querySelector('.mat-mdc-menu-content');
    if (menuContent) {
      menuContent.appendChild(widget);
    } else if (triggerEl.parentElement) {
      triggerEl.parentElement.insertBefore(widget, triggerEl);
    }

    setTimeout(syncFromGeminiSubmenu, 60);
  }

  // --- Scheduling & Observers ---
  function scheduleNativeScan() {
    if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
    syncDebounceTimer = setTimeout(() => {
      syncDebounceTimer = null;
      const injected = ensureInjected();
      if (injected) {
        scanAndEnhanceNativeConversations();
      }
    }, 160);
  }

  function setupGlobalListeners() {
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.gp-popover')) {
        closePopovers();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closePopovers();
        closeModals();
      }
    });

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && changes[Shared.STORAGE_KEY]) {
          state = Shared.normalizeState(changes[Shared.STORAGE_KEY].newValue);
          if (I18n) I18n.setPreferredLang(state.settings.language || 'auto');
          renderProjects();
          scanAndEnhanceNativeConversations();
        }
      });
    }

    // Modern Navigation API for instant SPA URL change detection (Brave / Chromium)
    if (window.navigation && typeof window.navigation.addEventListener === 'function') {
      window.navigation.addEventListener('currententrychange', () => {
        if (window.location.pathname !== lastPathname) {
          lastPathname = window.location.pathname;
          handlePathnameChange();
        }
      });
    }

    sidebarObserver = new MutationObserver((mutations) => {
      let shouldScan = false;
      for (const m of mutations) {
        if (
          m.target &&
          m.target.nodeType === 1 &&
          (m.target.closest('#gp-projects-root') || m.target.closest('.gp-overlay-root'))
        ) {
          continue;
        }
        shouldScan = true;
        break;
      }
      if (shouldScan) {
        enhanceThinkingLevelMenus();
        scheduleNativeScan();
      }
    });

    sidebarObserver.observe(document.body, {
      childList: true,
      subtree: true
    });

    setInterval(() => {
      if (window.location.pathname !== lastPathname) {
        lastPathname = window.location.pathname;
        handlePathnameChange();
      } else if (!rootEl || !document.body.contains(rootEl)) {
        scheduleNativeScan();
      } else {
        checkSidebarCollapsedState(observedSidebarEl);
      }
    }, 350);
  }

  async function init() {
    state = await Shared.loadState();
    if (I18n) I18n.setPreferredLang(state.settings.language || 'auto');
    ensureOverlayRoot();
    setupGlobalListeners();

    ensureInjected();
    scanAndEnhanceNativeConversations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
