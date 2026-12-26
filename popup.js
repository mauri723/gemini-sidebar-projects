(function () {
  'use strict';

  const Shared = window.GeminiProyectosShared;
  const I18n = window.GeminiProyectosI18n;
  if (!Shared || !I18n) return;

  const t = (key, params) => I18n.t(key, params);

  const statProjects = document.getElementById('stat-projects');
  const statChats = document.getElementById('stat-chats');
  const optHideRecents = document.getElementById('opt-hide-recents');
  const optQuickBtn = document.getElementById('opt-quick-btn');
  const optThinkingSlider = document.getElementById('opt-thinking-slider');
  const optSync = document.getElementById('opt-sync');
  const optLanguage = document.getElementById('opt-language');
  const btnOpenGemini = document.getElementById('btn-open-gemini');
  const btnExport = document.getElementById('btn-export');
  const btnImport = document.getElementById('btn-import');
  const fileImport = document.getElementById('file-import');
  const statusMsg = document.getElementById('status-msg');

  let state = Shared.createDefaultState();

  function applyTranslations() {
    I18n.setPreferredLang(state.settings.language || 'auto');
    document.title = t('popupTitle');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
  }

  function setStatus(message, isError) {
    statusMsg.textContent = message || '';
    statusMsg.classList.toggle('error', Boolean(isError));
  }

  function render() {
    applyTranslations();
    statProjects.textContent = String(state.projects.length);
    statChats.textContent = String(Object.keys(state.chats).length);
    optHideRecents.checked = Boolean(state.settings.hideAssignedFromRecents);
    optQuickBtn.checked = Boolean(state.settings.showQuickAssignButton);
    optThinkingSlider.checked = Boolean(state.settings.thinkingSliderEnabled);
    optSync.checked = Boolean(state.settings.syncEnabled);
    optLanguage.value = state.settings.language || 'auto';
  }

  async function updateSettings(patch) {
    state = await Shared.saveState({
      ...state,
      settings: {
        ...state.settings,
        ...patch
      }
    });
    render();
    setStatus(t('popupStatusSaved'), false);
  }

  optHideRecents.addEventListener('change', () => {
    updateSettings({ hideAssignedFromRecents: optHideRecents.checked });
  });

  optQuickBtn.addEventListener('change', () => {
    updateSettings({ showQuickAssignButton: optQuickBtn.checked });
  });

  optThinkingSlider.addEventListener('change', () => {
    updateSettings({ thinkingSliderEnabled: optThinkingSlider.checked });
  });

  optSync.addEventListener('change', () => {
    updateSettings({ syncEnabled: optSync.checked });
  });

  optLanguage.addEventListener('change', () => {
    updateSettings({ language: optLanguage.value });
  });

  btnOpenGemini.addEventListener('click', () => {
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: 'https://gemini.google.com/app' });
    } else {
      window.open('https://gemini.google.com/app', '_blank');
    }
  });

  btnExport.addEventListener('click', () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        ...state
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `gemini-projects-backup-${dateStamp}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus(t('popupStatusExported'), false);
  });

  btnImport.addEventListener('click', () => {
    fileImport.value = '';
    fileImport.click();
  });

  fileImport.addEventListener('change', async () => {
    const file = fileImport.files && fileImport.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = Shared.validateImportData(parsed);
      if (!result.ok) {
        setStatus(result.error, true);
        return;
      }
      state = await Shared.saveState(result.state);
      render();
      setStatus(
        t('popupStatusImported', {
          projects: state.projects.length,
          chats: Object.keys(state.chats).length
        }),
        false
      );
    } catch (_err) {
      setStatus(t('popupStatusImportError'), true);
    }
  });

  async function init() {
    state = await Shared.loadState();
    render();
  }

  init();
})();
