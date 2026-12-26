(function (globalScope) {
  'use strict';

  const MESSAGES = {
    en: {
      // Sidebar & Projects
      projectsTitle: 'Projects',
      projectsAriaLabel: 'Gemini Projects',
      newProject: 'New project',
      createNewProjectAria: 'Create new project',
      nextChatTarget: 'Next chat → {name}',
      nextChatTargetTitle: 'Send a message and it will be saved automatically in {name}',
      cancel: 'Cancel',
      save: 'Save',
      create: 'Create',
      delete: 'Delete',
      projectOptionsTitle: 'Project options',
      projectOptionsAria: 'Options for {name}',
      projectGemLinkedTitle: '{name} (Gem linked)',
      projectGemDotTitle: 'Has a linked Gem for new chats',
      newChatInProjectTitle: 'New chat in "{name}"',
      newChatInProjectGemTitle: 'New chat in "{name}" (linked Gem)',
      newChatInProjectAria: 'New chat in {name}',
      emptyFolderHint: 'Drag a chat here or click ✎',
      unassignDropzone: 'Drop here to remove from project',
      moveToProjectBtnTitle: 'Move to a project',

      // Chat row & Pin
      pinChatTitle: 'Pin to top',
      unpinChatTitle: 'Unpin chat',
      pinChatAria: 'Pin {title}',
      unpinChatAria: 'Unpin {title}',
      chatPinnedToast: 'Chat pinned to top',
      chatUnpinnedToast: 'Chat unpinned',
      chatOptionsTitle: 'Chat options',
      chatOptionsAria: 'Options for {title}',
      untitledChat: 'Untitled chat',
      newChatFallback: 'New chat',

      // Popover Menus
      menuAddCurrentChat: 'Add current chat here',
      menuNewChatInProject: 'New chat in this project',
      menuEditLinkGem: 'Edit / Link Gem',
      menuMoveUp: 'Move project up',
      menuMoveDown: 'Move project down',
      menuDeleteProject: 'Delete project',
      menuRenameHere: 'Rename here',
      menuMoveTo: 'Move to',
      menuRemoveFromProject: 'Remove from project',
      menuDeleteFromGemini: 'Delete from Gemini',
      menuMoveToProjectHeader: 'Move to project',
      menuNewProjectEllipsis: 'New project...',

      // Modals - Project Create / Edit
      modalNewProjectTitle: 'New project',
      modalEditProjectTitle: 'Edit project',
      modalNewProjectDesc: 'Create a folder to organize your Gemini chats.',
      modalEditProjectDesc:
        'Rename this project or link a Gemini Gem so new chats created here start with its instructions.',
      modalProjectNameLabel: 'Project name',
      modalProjectNamePlaceholder: 'e.g. Study, Work, Ideas',
      modalProjectGemLabel: 'Linked Gem URL (optional)',
      modalProjectGemPlaceholder: 'https://gemini.google.com/gem/...',
      modalProjectGemHint:
        'If you paste one of your Gem URLs, the ✎ button on this project will open new chats directly inside that Gem.',

      // Modals - Rename Chat
      modalRenameChatTitle: 'Rename chat',
      modalRenameChatDesc: 'This custom name is stored locally in your project folder.',
      modalChatTitleLabel: 'Title',

      // Modals - Delete Chat
      modalDeleteChatTitle: 'Delete chat from Gemini?',
      modalDeleteChatDesc: '"{title}" will be permanently deleted from your Google Gemini account.',
      modalDeletingBtn: 'Deleting...',

      // Modals - Delete Project
      modalDeleteProjectTitle: 'Delete project?',
      modalDeleteProjectEmptyDesc: 'The empty folder "{name}" will be removed.',
      modalDeleteProjectDesc:
        'The folder "{name}" will be removed. By default, its {count} chat(s) will return to your main list unless you check the box below.',
      modalDeleteProjectChatsCheck:
        'Also permanently delete all {count} chat(s) from Google Gemini',
      modalDeleteFolderOnlyBtn: 'Delete folder only',
      modalDeleteProjectAndChatsBtn: 'Delete project & {count} chat(s)',
      modalDeletingProgress: 'Deleting {current} of {total}...',

      // Toasts
      toastSavedInProject: 'Saved in "{name}"',
      toastMovedToProject: 'Moved to "{name}"',
      toastRemovedFromProject: 'Removed from project',
      toastProjectUpdated: 'Project updated',
      toastProjectCreated: 'Project "{name}" created',
      toastProjectCreatedAndMoved: 'Project "{name}" created & chat moved',
      toastNameUpdated: 'Name updated',
      toastProjectDeleted: 'Project "{name}" deleted',
      toastChatSavedInProject: 'Chat saved in "{name}"',
      toastNewChatGem: 'New Gem chat for "{name}"',
      toastNewChatPrompt: 'Send a message to save it in "{name}"',
      toastChatDeletedFromGemini: 'Chat deleted from Gemini',
      toastChatNotLoadedInList: 'Chat not loaded in Gemini list yet; scroll down in "All" to load it',
      toastCouldNotOpenDeleteMenu: 'Could not open Gemini delete menu',
      toastProjectAndChatsDeleted: 'Project and {count} chat(s) deleted from Gemini',
      toastProjectPartialDelete: 'Deleted {deleted} from Gemini ({skipped} not loaded in list)',
      toastProjectDeletedChatsNotLoaded: 'Project deleted; chats were not loaded in Gemini list',

      // Thinking Level Slider
      thinkingLevelTitle: 'Thinking level',
      thinkingLow: 'Low',
      thinkingLowDesc: 'Fast and efficient',
      thinkingMedium: 'Medium',
      thinkingMediumDesc: 'Balanced depth',
      thinkingHigh: 'High',
      thinkingHighDesc: 'Very thorough',
      thinkingLevelToast: 'Thinking level: {label}',

      // Validation errors (shared.js)
      errEmptyProjectName: 'Project name cannot be empty.',
      errInvalidGemUrl: 'Gem URL must be from gemini.google.com/gem/...',
      errInvalidJsonFormat: 'Invalid JSON file format.',
      errMissingProjectsList: 'Missing projects list in the backup file.',

      // Popup UI
      popupTitle: 'Gemini Sidebar Projects',
      popupSubtitle: 'Local organization for Google Gemini',
      popupStatProjects: 'Projects',
      popupStatChats: 'Organized chats',
      popupHideRecentsTitle: 'Hide in main list',
      popupHideRecentsDesc: 'Chats moved to a project are hidden from the bottom list',
      popupQuickBtnTitle: 'Quick folder button',
      popupQuickBtnDesc: 'Show folder icon when hovering over a chat in the list',
      popupThinkingSliderTitle: 'Thinking level slider',
      popupThinkingSliderDesc: 'Replace the submenu with an inline slider in the model picker',
      popupSyncTitle: 'Browser sync',
      popupSyncDesc: 'Mirror folders to your browser synced storage',
      popupLanguageTitle: 'Language',
      popupLanguageDesc: 'Auto detects Gemini or browser language',
      popupLangAuto: 'Auto',
      popupLangEn: 'English',
      popupLangEs: 'Español',
      popupOpenGemini: 'Open Google Gemini',
      popupExport: 'Export backup',
      popupImport: 'Import backup',
      popupFooter: '100% local in your browser · No API or external servers',
      popupStatusSaved: 'Settings saved',
      popupStatusExported: 'JSON backup downloaded',
      popupStatusImported: 'Imported {projects} projects and {chats} chats',
      popupStatusImportError: 'Could not read the JSON file'
    },
    es: {
      // Sidebar & Projects
      projectsTitle: 'Proyectos',
      projectsAriaLabel: 'Proyectos de Gemini',
      newProject: 'Nuevo proyecto',
      createNewProjectAria: 'Crear nuevo proyecto',
      nextChatTarget: 'Siguiente chat → {name}',
      nextChatTargetTitle: 'Envía un mensaje y se guardará automáticamente en {name}',
      cancel: 'Cancelar',
      save: 'Guardar',
      create: 'Crear',
      delete: 'Eliminar',
      projectOptionsTitle: 'Opciones del proyecto',
      projectOptionsAria: 'Opciones de {name}',
      projectGemLinkedTitle: '{name} (Gem vinculado)',
      projectGemDotTitle: 'Tiene un Gem vinculado para nuevos chats',
      newChatInProjectTitle: 'Nuevo chat en "{name}"',
      newChatInProjectGemTitle: 'Nuevo chat en "{name}" (con Gem vinculado)',
      newChatInProjectAria: 'Nuevo chat en {name}',
      emptyFolderHint: 'Arrastra un chat aquí o usa ✎',
      unassignDropzone: 'Soltar aquí para quitar del proyecto',
      moveToProjectBtnTitle: 'Mover a un proyecto',

      // Chat row & Pin
      pinChatTitle: 'Fijar al principio',
      unpinChatTitle: 'Desfijar chat',
      pinChatAria: 'Fijar {title}',
      unpinChatAria: 'Desfijar {title}',
      chatPinnedToast: 'Chat fijado al principio',
      chatUnpinnedToast: 'Chat desfijado',
      chatOptionsTitle: 'Opciones del chat',
      chatOptionsAria: 'Opciones de {title}',
      untitledChat: 'Chat sin título',
      newChatFallback: 'Nuevo chat',

      // Popover Menus
      menuAddCurrentChat: 'Agregar chat actual aquí',
      menuNewChatInProject: 'Nuevo chat en este proyecto',
      menuEditLinkGem: 'Editar / Vincular Gem',
      menuMoveUp: 'Subir proyecto',
      menuMoveDown: 'Bajar proyecto',
      menuDeleteProject: 'Eliminar proyecto',
      menuRenameHere: 'Renombrar aquí',
      menuMoveTo: 'Mover a',
      menuRemoveFromProject: 'Quitar del proyecto',
      menuDeleteFromGemini: 'Eliminar de Gemini',
      menuMoveToProjectHeader: 'Mover a proyecto',
      menuNewProjectEllipsis: 'Nuevo proyecto...',

      // Modals - Project Create / Edit
      modalNewProjectTitle: 'Nuevo proyecto',
      modalEditProjectTitle: 'Editar proyecto',
      modalNewProjectDesc: 'Crea una carpeta para organizar tus chats de Gemini.',
      modalEditProjectDesc:
        'Cambia el nombre o vincula un Gem de Gemini para que los nuevos chats de este proyecto usen sus instrucciones.',
      modalProjectNameLabel: 'Nombre del proyecto',
      modalProjectNamePlaceholder: 'Ej: Estudios, Trabajo, Ideas',
      modalProjectGemLabel: 'URL de Gem vinculado (opcional)',
      modalProjectGemPlaceholder: 'https://gemini.google.com/gem/...',
      modalProjectGemHint:
        'Si pegas la URL de uno de tus Gems, el botón ✎ de este proyecto abrirá un chat nuevo directamente en ese Gem.',

      // Modals - Rename Chat
      modalRenameChatTitle: 'Renombrar chat',
      modalRenameChatDesc: 'Este nombre se guarda localmente en tu carpeta de proyectos.',
      modalChatTitleLabel: 'Título',

      // Modals - Delete Chat
      modalDeleteChatTitle: '¿Eliminar chat de Gemini?',
      modalDeleteChatDesc: 'Se eliminará "{title}" permanentemente de tu cuenta de Google Gemini.',
      modalDeletingBtn: 'Eliminando...',

      // Modals - Delete Project
      modalDeleteProjectTitle: '¿Eliminar proyecto?',
      modalDeleteProjectEmptyDesc: 'Se eliminará la carpeta vacía "{name}".',
      modalDeleteProjectDesc:
        'Se eliminará la carpeta "{name}". Por defecto, sus {count} chat(s) volverán a tu lista general salvo que marques la casilla.',
      modalDeleteProjectChatsCheck:
        'También eliminar los {count} chat(s) permanentemente de Google Gemini',
      modalDeleteFolderOnlyBtn: 'Eliminar solo carpeta',
      modalDeleteProjectAndChatsBtn: 'Eliminar proyecto y {count} chat(s)',
      modalDeletingProgress: 'Eliminando {current} de {total}...',

      // Toasts
      toastSavedInProject: 'Guardado en "{name}"',
      toastMovedToProject: 'Movido a "{name}"',
      toastRemovedFromProject: 'Quitado del proyecto',
      toastProjectUpdated: 'Proyecto actualizado',
      toastProjectCreated: 'Proyecto "{name}" creado',
      toastProjectCreatedAndMoved: 'Proyecto "{name}" creado y chat movido',
      toastNameUpdated: 'Nombre actualizado',
      toastProjectDeleted: 'Proyecto "{name}" eliminado',
      toastChatSavedInProject: 'Chat guardado en "{name}"',
      toastNewChatGem: 'Nuevo chat con Gem para "{name}"',
      toastNewChatPrompt: 'Envía un mensaje para guardarlo en "{name}"',
      toastChatDeletedFromGemini: 'Chat eliminado de Gemini',
      toastChatNotLoadedInList: 'Chat no cargado en la lista de Gemini; baja en "Todas" para cargarlo',
      toastCouldNotOpenDeleteMenu: 'No se pudo abrir el menú de eliminación de Gemini',
      toastProjectAndChatsDeleted: 'Proyecto y {count} chat(s) eliminados de Gemini',
      toastProjectPartialDelete: 'Eliminados {deleted} de Gemini ({skipped} no estaban cargados en la lista)',
      toastProjectDeletedChatsNotLoaded: 'Proyecto eliminado; los chats no estaban cargados en la lista de Gemini',

      // Thinking Level Slider
      thinkingLevelTitle: 'Nivel de pensamiento',
      thinkingLow: 'Bajo',
      thinkingLowDesc: 'Rápido y eficiente',
      thinkingMedium: 'Medio',
      thinkingMediumDesc: 'Profundidad equilibrada',
      thinkingHigh: 'Alto',
      thinkingHighDesc: 'Muy minucioso',
      thinkingLevelToast: 'Nivel de pensamiento: {label}',

      // Validation errors (shared.js)
      errEmptyProjectName: 'El nombre del proyecto no puede estar vacío.',
      errInvalidGemUrl: 'La URL del Gem debe ser de gemini.google.com/gem/...',
      errInvalidJsonFormat: 'El archivo JSON no tiene un formato válido.',
      errMissingProjectsList: 'Falta la lista de proyectos en el archivo.',

      // Popup UI
      popupTitle: 'Gemini Proyectos',
      popupSubtitle: 'Organización local para Google Gemini',
      popupStatProjects: 'Proyectos',
      popupStatChats: 'Chats organizados',
      popupHideRecentsTitle: 'Ocultar en lista general',
      popupHideRecentsDesc: 'Los chats que muevas a un proyecto dejan de repetirse abajo',
      popupQuickBtnTitle: 'Botón rápido de carpeta',
      popupQuickBtnDesc: 'Muestra el ícono de carpeta al pasar el cursor sobre un chat',
      popupThinkingSliderTitle: 'Barra de nivel de pensamiento',
      popupThinkingSliderDesc: 'Reemplaza el submenú por un deslizador integrado en el selector',
      popupSyncTitle: 'Sincronización del navegador',
      popupSyncDesc: 'Guarda copia en el almacenamiento sincronizado de tu navegador',
      popupLanguageTitle: 'Idioma',
      popupLanguageDesc: 'Auto detecta el idioma de Gemini o del navegador',
      popupLangAuto: 'Auto',
      popupLangEn: 'English',
      popupLangEs: 'Español',
      popupOpenGemini: 'Abrir Google Gemini',
      popupExport: 'Exportar respaldo',
      popupImport: 'Importar respaldo',
      popupFooter: '100% local en tu navegador · Sin API ni servidores externos',
      popupStatusSaved: 'Configuración guardada',
      popupStatusExported: 'Respaldo JSON descargado',
      popupStatusImported: 'Importados {projects} proyectos y {chats} chats',
      popupStatusImportError: 'No se pudo leer el archivo JSON'
    }
  };

  let preferredLang = 'auto';

  function detectLang() {
    if (preferredLang === 'en' || preferredLang === 'es') {
      return preferredLang;
    }

    // 1. Respect the live Gemini document language when running inside gemini.google.com
    if (typeof document !== 'undefined' && document.documentElement) {
      const htmlLang = (document.documentElement.lang || '').trim().toLowerCase();
      if (htmlLang) {
        return htmlLang.startsWith('es') ? 'es' : 'en';
      }
    }

    // 2. Respect Chrome/Brave extension UI language
    if (
      typeof chrome !== 'undefined' &&
      chrome.i18n &&
      typeof chrome.i18n.getUILanguage === 'function'
    ) {
      const uiLang = (chrome.i18n.getUILanguage() || '').toLowerCase();
      if (uiLang) {
        return uiLang.startsWith('es') ? 'es' : 'en';
      }
    }

    // 3. Fallback to navigator.language
    if (typeof navigator !== 'undefined' && navigator.language) {
      return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
    }

    return 'en';
  }

  function setPreferredLang(lang) {
    if (lang === 'en' || lang === 'es' || lang === 'auto') {
      preferredLang = lang;
    } else {
      preferredLang = 'auto';
    }
  }

  function getLang() {
    return detectLang();
  }

  function t(key, params) {
    const lang = detectLang();
    const dict = MESSAGES[lang] || MESSAGES.en;
    let template = dict[key];
    if (template === undefined) {
      template = MESSAGES.en[key] !== undefined ? MESSAGES.en[key] : key;
    }
    if (!params || typeof params !== 'object') {
      return template;
    }
    return template.replace(/\{(\w+)\}/g, (match, name) =>
      params[name] !== undefined ? String(params[name]) : match
    );
  }

  const api = {
    MESSAGES,
    detectLang,
    getLang,
    setPreferredLang,
    t
  };

  globalScope.GeminiProyectosI18n = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
