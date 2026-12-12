/* ==========================================================================
   Lean Lens — Native Chrome Side Panel Controller
   Persists seamlessly across chapters and tabs with zero overlap and zero
   reloads of your Tutor chat or live Lean 4 Monaco sandbox.
   ========================================================================== */
(function () {
  'use strict';

  function svgIcon(paths, size = 14) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }

  const ICONS = {
    send: svgIcon('<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>', 16),
    stop: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5"/></svg>',
    close: svgIcon('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 13),
    pin: svgIcon('<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>', 13),
    copy: svgIcon('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 13),
    fileSm: svgIcon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>', 12),
    moonSm: svgIcon('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', 12),
    sunSm: svgIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>', 12),
    extLink: svgIcon('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>', 12),
    arrowUpRight: svgIcon('<line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>', 12),
    restart: svgIcon('<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>', 12),
    eye: svgIcon('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>', 14),
    eyeOff: svgIcon('<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>', 14)
  };

  const DEFAULT_SANDBOX_CODE = `-- Lean 4 Live Sandbox (powered by live.lean-lang.org)
-- Edit any line below and watch the Infoview update live!

def double (n : Nat) : Nat :=
    n + n

#eval double 21
#check (double)
`;

  const PROVIDER_PRESETS = {
    openserv: {
      label: 'SERV Reasoning (openserv.ai)',
      badge: 'Managed API',
      keyPlaceholder: 'Paste your SERV API key...',
      baseUrl: 'https://inference-api.openserv.ai/v1',
      model: 'gpt-5.4-mini',
      quickModels: ['gpt-5.4-mini', 'claude-fable-5', 'gemini-3.1-pro-preview', 'gpt-5.6-sol']
    },
    anthropic: {
      label: 'Claude (Anthropic API)',
      badge: 'Direct API',
      keyPlaceholder: 'sk-ant-...',
      baseUrl: 'https://api.anthropic.com/v1',
      model: 'claude-sonnet-4-6',
      quickModels: ['claude-sonnet-4-6', 'claude-haiku-4-5', 'claude-sonnet-4-5', 'claude-sonnet-5-5']
    },
    openai: {
      label: 'OpenAI (ChatGPT API)',
      badge: 'Direct API',
      keyPlaceholder: 'sk-...',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
      quickModels: ['gpt-4o-mini', 'gpt-4o', 'gpt-5-mini']
    },
    gemini: {
      label: 'Google Gemini (Free Tier)',
      badge: 'Free Tier',
      keyPlaceholder: 'AIza...',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
      model: 'gemini-2.5-flash',
      quickModels: ['gemini-2.5-flash', 'gemini-2.5-pro']
    },
    groq: {
      label: 'Groq (Free Tier)',
      badge: 'Free Tier',
      keyPlaceholder: 'gsk_...',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'llama-3.3-70b-versatile',
      quickModels: ['llama-3.3-70b-versatile', 'qwen/qwen3-32b']
    },
    openrouter: {
      label: 'OpenRouter',
      badge: 'Multi-Model',
      keyPlaceholder: 'sk-or-...',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'anthropic/claude-sonnet-4-6',
      quickModels: ['anthropic/claude-sonnet-4-6', 'openai/gpt-4o-mini', 'google/gemini-2.5-flash']
    },
    ollama: {
      label: 'Ollama (Local)',
      badge: 'Local · Free',
      keyPlaceholder: 'Not needed for local Ollama',
      openAdvanced: true,
      baseUrl: 'http://localhost:11434/v1',
      model: 'qwen2.5-coder:7b',
      quickModels: ['qwen2.5-coder:7b', 'llama3.2', 'deepseek-r1:8b']
    },
    lmstudio: {
      label: 'LM Studio (Local)',
      badge: 'Local · Free',
      keyPlaceholder: 'Not needed for LM Studio',
      openAdvanced: true,
      baseUrl: 'http://localhost:1234/v1',
      model: 'local-model',
      quickModels: []
    },
    custom: {
      label: 'Custom OpenAI-Compatible',
      badge: 'Custom',
      keyPlaceholder: 'Paste your API key...',
      openAdvanced: true,
      baseUrl: '',
      model: '',
      quickModels: []
    }
  };

  const ANALOGY_LANG_OPTIONS = ['Rust', 'Go', 'TypeScript', 'Python', 'C++', 'Java'];

  const DEFAULT_SETTINGS = {
    provider: 'openserv',
    baseUrl: 'https://inference-api.openserv.ai/v1',
    model: 'gpt-5.4-mini',
    apiKey: '',
    analogyLanguages: 'Rust, Go, TypeScript',
    enableGenUI: true,
    autoExplainOnSelect: false,
    explainDepth: 'simple',
    fontScale: 100,
    customInstructions: ''
  };

  const FONT_SCALE_MIN = 80;
  const FONT_SCALE_MAX = 150;
  const FONT_SCALE_STEP = 10;

  const MAX_SANDBOX_TABS = 3;
  const SANDBOX_BRIDGE_CHANNEL = 'lean-lens-sandbox';

  const state = {
    activeTab: 'ai',
    settings: { ...DEFAULT_SETTINGS },
    vocab: [],
    completed: {},
    chatHistory: [],
    activePage: {
      tabId: null,
      title: 'Lean 4 Study',
      url: '',
      pageKey: '',
      excerpt: '',
      pins: [],
      highlights: [],
      strokesCount: 0
    },
    chat: {
      id: null,
      messages: [],
      streaming: false,
      port: null,
      scheduler: null,
      historyOpen: false,
      rosettaOpen: false,
      rosettaLang: 'Auto',
      symPaletteOpen: false
    },
    notesView: 'page', // 'page' | 'mastery'
    sandbox: {
      theme: 'dark',
      tabs: [],
      activeTabId: null,
      nextCustomNum: 2
    }
  };

  // ---------------- DOM References ----------------
  const ui = {
    livePageBadge: document.getElementById('livePageBadge'),
    toast: document.getElementById('toast'),
    aiPane: document.querySelector('.lsb-pane[data-pane="ai"]'),
    ctxTitle: document.querySelector('.lsb-ctx-title'),
    historyBtn: document.querySelector('.lsb-drawer-history-btn'),
    historyBadge: document.querySelector('.lsb-hist-badge'),
    historyPanel: document.querySelector('.lsb-history-panel'),
    historyList: document.querySelector('.lsb-history-list'),
    historyClearAll: document.querySelector('.lsb-history-clear-all'),
    rosettaBtn: document.querySelector('.lsb-rosetta-toggle'),
    rosettaPanel: document.querySelector('.lsb-rosetta-panel'),
    rosettaClose: document.querySelector('.lsb-rosetta-close'),
    rosettaLangBtns: Array.from(document.querySelectorAll('.lsb-rosetta-lang')),
    rosettaInput: document.querySelector('.lsb-rosetta-input'),
    rosettaAutorun: document.querySelector('.lsb-rosetta-autorun'),
    rosettaSubmit: document.querySelector('.lsb-rosetta-submit'),
    drawerChat: document.querySelector('.lsb-drawer-chat'),
    drawerForm: document.querySelector('.lsb-drawer-form'),
    drawerInput: document.querySelector('.lsb-drawer-input'),
    drawerMicBtn: document.querySelector('.lsb-drawer-mic'),
    drawerVoiceStatus: document.querySelector('.lsb-drawer-voice-status'),
    drawerSendBtn: document.querySelector('.lsb-drawer-send'),
    drawerSymHint: document.querySelector('.lsb-drawer-sym-hint'),
    drawerSymPalette: document.querySelector('.lsb-drawer-sym-palette'),
    drawerSymToggle: document.querySelector('.lsb-drawer-sym-toggle'),
    sandboxTabs: document.querySelector('.lsb-sandbox-tabs'),
    sandboxAddTabBtn: document.querySelector('.lsb-sandbox-add-tab'),
    sandboxStatus: document.querySelector('.lsb-sandbox-status'),
    sandboxRestartBtn: document.querySelector('.lsb-sandbox-restart'),
    sandboxThemeBtn: document.querySelector('.lsb-sandbox-theme'),
    sandboxClearBtn: document.querySelector('.lsb-sandbox-clear'),
    sandboxStarterBtn: document.querySelector('.lsb-sandbox-starter'),
    sandboxExtLink: document.querySelector('.lsb-sandbox-ext'),
    sandboxStage: document.querySelector('.lsb-sandbox-stage'),
    coachSheet: document.querySelector('.lsb-coach-sheet'),
    coachResizer: document.querySelector('.lsb-coach-resizer'),
    coachSheetHead: document.querySelector('.lsb-coach-sheet-head'),
    coachSheetTitle: document.querySelector('.lsb-coach-sheet-title'),
    coachSheetBody: document.querySelector('.lsb-coach-sheet-body'),
    coachOpenTutorBtn: document.querySelector('.lsb-coach-open-tutor'),
    coachStopBtn: document.querySelector('.lsb-coach-stop'),
    coachToggleBtn: document.querySelector('.lsb-coach-toggle'),
    coachCloseBtn: document.querySelector('.lsb-coach-close'),
    coachExplainBtn: document.querySelector('.lsb-coach-explain'),
    coachFixBtn: document.querySelector('.lsb-coach-fix'),
    coachTacticsBtn: document.querySelector('.lsb-coach-tactics'),
    coachHintsBtn: document.querySelector('.lsb-coach-hints'),
    coachTranslateBtn: document.querySelector('.lsb-coach-translate'),
    vocabList: document.querySelector('.lsb-vocab-list'),
    vocabSearch: document.querySelector('.lsb-vocab-search'),
    notesSubtabs: Array.from(document.querySelectorAll('.lsb-notes-subtab')),
    notesPageView: document.querySelector('.lsb-notes-page-view'),
    masteryView: document.querySelector('.lsb-mastery-view'),
    notesPageTitle: document.querySelector('.lsb-notes-page-title'),
    notesList: document.querySelector('.lsb-notes-list'),
    clearAllHlBtn: document.querySelector('.lsb-clear-all-hl'),
    completeCb: document.querySelector('.lsb-complete-cb'),
    progressMeta: document.querySelector('.lsb-progress-meta'),
    setProvider: document.querySelector('.lsb-set-provider'),
    providerBadge: document.querySelector('.lsb-provider-badge'),
    modelsField: document.querySelector('.lsb-models-field'),
    quickModels: document.querySelector('.lsb-quick-models'),
    setAdv: document.querySelector('.lsb-set-adv'),
    setAdvPreview: document.querySelector('.lsb-set-adv-preview'),
    setUrl: document.querySelector('.lsb-set-url'),
    setModel: document.querySelector('.lsb-set-model'),
    setKey: document.querySelector('.lsb-set-key'),
    toggleKeyBtn: document.querySelector('.lsb-toggle-key'),
    langChips: document.querySelector('.lsb-lang-chips'),
    setLangs: document.querySelector('.lsb-set-langs'),
    setGenui: document.querySelector('.lsb-set-genui'),
    setAuto: document.querySelector('.lsb-set-auto'),
    depthBtns: Array.from(document.querySelectorAll('.lsb-seg-btn')),
    fontDecBtn: document.querySelector('.lsb-font-dec'),
    fontResetBtn: document.querySelector('.lsb-font-reset'),
    fontIncBtn: document.querySelector('.lsb-font-inc'),
    setCustom: document.querySelector('.lsb-set-custom'),
    connStatus: document.querySelector('.lsb-conn-status')
  };

  ui.sandboxExtLink.innerHTML = ICONS.extLink;
  if (ui.sandboxRestartBtn) ui.sandboxRestartBtn.innerHTML = ICONS.restart;
  if (ui.toggleKeyBtn) ui.toggleKeyBtn.innerHTML = ICONS.eye;

  // ---------------- Helpers ----------------
  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function safeHttpUrl(raw) {
    try {
      const u = new URL(String(raw || '').trim());
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    } catch (_) {}
    return '';
  }

  function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  }

  function showToast(msg) {
    if (!ui.toast) return;
    ui.toast.textContent = msg;
    ui.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => ui.toast.classList.remove('show'), 2200);
  }

  function downloadMarkdown(filename, content) {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function saveGlobal(key, value) {
    try {
      await chrome.storage.local.set({ [key]: value });
    } catch (_) {}
  }

  function formatRelativeTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 1000));
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `${diffDay}d ago`;
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function sendToActivePage(payload) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: 'LSB_TO_PAGE', tabId: state.activePage.tabId, payload },
        (res) => resolve(res || { ok: false })
      );
    });
  }

  // ---------------- Active Page Context Sync ----------------
  function applyActivePageSync(page) {
    if (!page || typeof page !== 'object') return;
    state.activePage = {
      tabId: page.tabId ?? state.activePage.tabId,
      title: (page.title || 'Lean 4 Study').trim(),
      url: page.url || '',
      pageKey: page.pageKey || '',
      excerpt: page.excerpt || '',
      pins: Array.isArray(page.pins) ? page.pins : [],
      highlights: Array.isArray(page.highlights) ? page.highlights : [],
      strokesCount: Number(page.strokesCount) || 0
    };

    const shortTitle = state.activePage.title.slice(0, 44);
    if (ui.ctxTitle) ui.ctxTitle.textContent = shortTitle;
    if (ui.notesPageTitle) ui.notesPageTitle.textContent = shortTitle;
    if (ui.livePageBadge) {
      ui.livePageBadge.textContent = shortTitle;
      ui.livePageBadge.title = state.activePage.url || shortTitle;
    }
    if (state.activeTab === 'notes') {
      if (state.notesView === 'mastery') scheduleMasteryRender();
      else renderNotesTab();
    }
  }

  // ---------------- Background Port & Command Dispatch ----------------
  const seenCmdIds = new Set();
  let bgPort = null;
  let initDone = false;
  let drawerVoice = null;
  const earlyCommands = [];

  function handleIncomingCommand(msg) {
    if (!msg) return;
    if (!initDone) {
      earlyCommands.push(msg);
      return;
    }
    if (msg.type === 'LSB_PAGE_SYNC') {
      applyActivePageSync(msg.page);
      return;
    }
    if (msg.type === 'LSB_PANEL_CMD') {
      if (msg.cmdId) {
        if (seenCmdIds.has(msg.cmdId)) return;
        seenCmdIds.add(msg.cmdId);
        if (seenCmdIds.size > 60) {
          const first = seenCmdIds.values().next().value;
          seenCmdIds.delete(first);
        }
      }
      if (msg.page) applyActivePageSync(msg.page);
      if (msg.action === 'solve' && msg.code) {
        solveExerciseInSandbox(msg.code);
      } else if (msg.action === 'run' && msg.code) {
        runInSandbox(msg.code);
      } else {
        switchTab(msg.tab || 'ai');
      }
    }
  }

  let bgReconnectDelay = 400;
  function connectBackgroundPort() {
    if (!chrome.runtime?.id) return;
    try {
      bgPort = chrome.runtime.connect({ name: 'lsb-sidepanel' });
      bgPort.onMessage.addListener((msg) => {
        bgReconnectDelay = 400;
        handleIncomingCommand(msg);
      });
      bgPort.onDisconnect.addListener(() => {
        bgPort = null;
        if (!chrome.runtime?.id) return;
        const delay = bgReconnectDelay;
        bgReconnectDelay = Math.min(bgReconnectDelay * 2, 5000);
        setTimeout(connectBackgroundPort, delay);
      });
    } catch (_) {
      if (!chrome.runtime?.id) return;
      const delay = bgReconnectDelay;
      bgReconnectDelay = Math.min(bgReconnectDelay * 2, 5000);
      setTimeout(connectBackgroundPort, delay);
    }
  }

  chrome.runtime.onMessage.addListener((msg, sender) => {
    if (sender?.id && sender.id !== chrome.runtime.id) return;
    if (msg?.type === 'LSB_PANEL_CMD' || msg?.type === 'LSB_PAGE_SYNC') {
      handleIncomingCommand(msg);
    }
  });

  // ---------------- Tabs Navigation ----------------
  const KNOWN_PANELS = new Set(['ai', 'vocab', 'notes', 'settings', 'sandbox']);

  function switchTab(tab, opts = {}) {
    if (tab !== 'ai' && drawerVoice?.isListening?.()) {
      drawerVoice.stop();
    }
    state.activeTab = tab;
    saveGlobal('lsb_active_tab', tab);
    document.querySelectorAll('.lsb-dtab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.lsb-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
    if (tab === 'sandbox') {
      const autoLoad = opts.autoLoadSandbox !== false;
      if (!state.sandbox.tabs.length) {
        const scratch = createSandboxTab({
          kind: 'scratch',
          name: 'Scratch.lean',
          code: DEFAULT_SANDBOX_CODE,
          deferLoad: !autoLoad
        });
        activateSandboxTab(scratch.id, { autoLoad });
      } else if (autoLoad) {
        ensureSandboxTabLoaded(getActiveSandboxTab());
      }
    } else if (tab === 'vocab') {
      renderVocabTab();
    } else if (tab === 'notes') {
      if (state.notesView === 'mastery') {
        renderMasteryMap();
      } else {
        renderNotesTab();
      }
    } else if (tab === 'settings') {
      populateSettingsForm();
    } else if (tab === 'ai' && !state.chat.historyOpen) {
      setTimeout(() => ui.drawerInput?.focus({ preventScroll: true }), 40);
    }
  }

  document.querySelectorAll('.lsb-dtab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // ---------------- Zero-Reload Sandbox Bridge Client ----------------
  const sandboxBridgePending = new Map();

  window.addEventListener('message', (ev) => {
    if (ev.origin !== 'https://live.lean-lang.org') return;
    const data = ev.data;
    if (!data || data.channel !== SANDBOX_BRIDGE_CHANNEL) return;
    if (data.type === 'contentChanged') {
      handleSandboxContentChanged(ev.source, data);
      return;
    }
    if (data.type === 'bridgeReady') {
      const tab = state.sandbox.tabs.find((t) => t.iframeEl && t.iframeEl.contentWindow === ev.source);
      if (tab && clampFontScale(state.settings.fontScale) !== 100) {
        pushFontSizeToSandboxTab(tab);
      }
      if (tab?.pendingFocusSorry) {
        tab.pendingFocusSorry = false;
        setTimeout(() => {
          sendSandboxBridgeCommand(tab, { action: 'focusSorry' }, 700).catch?.(() => {});
        }, 180);
      }
      if (tab?.pendingVerifyAfterTranslate) {
        tab.pendingVerifyAfterTranslate = false;
        setTimeout(() => {
          verifyAfterTranslate(tab).catch?.(() => {});
        }, 750);
      }
      return;
    }
    if (!data.reqId) return;
    const pending = sandboxBridgePending.get(data.reqId);
    if (!pending) return;
    clearTimeout(pending.timer);
    sandboxBridgePending.delete(data.reqId);
    pending.resolve(data);
  });

  function sendSandboxBridgeCommand(tab, payload, timeoutMs = 450) {
    return new Promise((resolve) => {
      if (!tab?.loaded || !tab?.iframeEl?.contentWindow) {
        resolve({ ok: false, reason: 'no_window' });
        return;
      }
      const reqId = uid('sbxreq');
      const timer = setTimeout(() => {
        sandboxBridgePending.delete(reqId);
        resolve({ ok: false, reason: 'timeout' });
      }, timeoutMs);
      sandboxBridgePending.set(reqId, { resolve, timer });
      try {
        tab.iframeEl.contentWindow.postMessage(
          { channel: SANDBOX_BRIDGE_CHANNEL, reqId, ...payload },
          'https://live.lean-lang.org'
        );
      } catch (_) {
        clearTimeout(timer);
        sandboxBridgePending.delete(reqId);
        resolve({ ok: false, reason: 'post_failed' });
      }
    });
  }

  function updateSandboxThemeBtn() {
    if (!ui.sandboxThemeBtn) return;
    const isDark = state.sandbox.theme !== 'light';
    ui.sandboxThemeBtn.innerHTML = isDark ? ICONS.moonSm : ICONS.sunSm;
    ui.sandboxThemeBtn.title = isDark ? 'Theme: VS Code Dark Modern (click for Light)' : 'Theme: VS Code Light Modern (click for Dark)';
  }

  function getActiveSandboxTab() {
    return state.sandbox.tabs.find((t) => t.id === state.sandbox.activeTabId) || null;
  }

  function updateSandboxBarMeta(tab) {
    if (!tab) return;
    if (ui.sandboxExtLink) {
      ui.sandboxExtLink.href = safeHttpUrl(tab.url) || 'https://live.lean-lang.org/?theme=dark&wordWrap=true';
    }
    if (ui.sandboxStatus) {
      const trimmed = (tab.code || '').trim();
      const lines = trimmed ? trimmed.split('\n').length : 0;
      ui.sandboxStatus.textContent = `${tab.name} · ${lines} ${lines === 1 ? 'line' : 'lines'} · live.lean-lang.org`;
    }
  }

  function loadTabIframe(tab, rawCode, opts = {}) {
    const normalized = String(rawCode || '').replace(/\r\n/g, '\n');
    const code = opts.allowEmpty ? normalized : (normalized.trim() || DEFAULT_SANDBOX_CODE);
    const url = window.LSB_GENUI.buildPlaygroundUrl(code, state.sandbox.theme || 'dark');
    tab.code = code;
    tab.url = url;
    tab.loaded = true;
    tab.loadSeq = (tab.loadSeq || 0) + 1;
    const seq = tab.loadSeq;
    updateSandboxStartOverlay();
    scheduleSandboxPersist();

    if (!tab.iframeEl) return;
    const currentSrc = tab.iframeEl.getAttribute('src') || '';
    if (!currentSrc || currentSrc === 'about:blank') {
      tab.iframeEl.src = url;
    } else {
      tab.contentIgnoreUntil = Date.now() + 600;
      tab.iframeEl.src = 'about:blank';
      setTimeout(() => {
        if (tab.loadSeq === seq && tab.iframeEl && tab.iframeEl.isConnected) {
          tab.iframeEl.src = url;
        }
      }, 45);
    }
  }

  async function replaceSandboxTabContent(tab, nextCode) {
    if (tab.loaded) {
      const res = await sendSandboxBridgeCommand(tab, { action: 'replace', code: nextCode });
      if (res?.ok) {
        tab.code = res.code;
        tab.url = window.LSB_GENUI.buildPlaygroundUrl(res.code, state.sandbox.theme || 'dark');
        updateSandboxBarMeta(tab);
        scheduleSandboxPersist();
        return true;
      }
    }
    loadTabIframe(tab, nextCode, { allowEmpty: true });
    updateSandboxBarMeta(tab);
    return false;
  }

  function renderSandboxTabsBar() {
    ui.sandboxTabs.textContent = '';

    for (const tab of state.sandbox.tabs) {
      const wrap = document.createElement('div');
      wrap.className = `lsb-sandbox-tab${tab.id === state.sandbox.activeTabId ? ' active' : ''}`;
      wrap.title = tab.kind === 'scratch'
        ? 'Your personal scratchpad (never overwritten by Run)'
        : tab.kind === 'preview'
          ? 'Preview tab for docs & AI examples'
          : tab.name;

      const labelBtn = document.createElement('button');
      labelBtn.type = 'button';
      labelBtn.className = 'lsb-sandbox-tab-label';
      const iconSpan = document.createElement('span');
      iconSpan.className = 'lsb-sandbox-tab-ico';
      iconSpan.innerHTML = ICONS.fileSm;
      const nameSpan = document.createElement('span');
      nameSpan.textContent = tab.name;
      labelBtn.append(iconSpan, nameSpan);
      labelBtn.addEventListener('click', () => activateSandboxTab(tab.id));
      wrap.appendChild(labelBtn);

      if (state.sandbox.tabs.length > 1) {
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'lsb-sandbox-tab-close';
        closeBtn.title = `Close ${tab.name} and free RAM`;
        closeBtn.innerHTML = ICONS.close;
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          closeSandboxTab(tab.id);
        });
        wrap.appendChild(closeBtn);
      }

      ui.sandboxTabs.appendChild(wrap);
    }

    const atMax = state.sandbox.tabs.length >= MAX_SANDBOX_TABS;
    ui.sandboxAddTabBtn.disabled = atMax;
    ui.sandboxAddTabBtn.title = atMax
      ? `Max ${MAX_SANDBOX_TABS} live tabs open — close one (×) to free RAM`
      : `New Lean file tab (${state.sandbox.tabs.length}/${MAX_SANDBOX_TABS})`;
  }

  let sandboxStartEl = null;
  let sandboxRestoring = false;
  let sandboxPersistTimer = null;

  function sandboxStateSnapshot() {
    return {
      tabs: state.sandbox.tabs.map((tab) => ({
        id: tab.id,
        kind: tab.kind,
        name: tab.name,
        code: tab.code || ''
      })),
      activeTabId: state.sandbox.activeTabId,
      nextCustomNum: state.sandbox.nextCustomNum
    };
  }

  function persistSandboxStateNow() {
    saveGlobal('lsb_sandbox_state', sandboxStateSnapshot());
  }

  function scheduleSandboxPersist() {
    if (sandboxRestoring || sandboxPersistTimer) return;
    sandboxPersistTimer = setTimeout(() => {
      sandboxPersistTimer = null;
      persistSandboxStateNow();
    }, 300);
  }

  function flushSandboxPersist() {
    if (!sandboxPersistTimer) return;
    clearTimeout(sandboxPersistTimer);
    sandboxPersistTimer = null;
    persistSandboxStateNow();
  }

  window.addEventListener('pagehide', flushSandboxPersist);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSandboxPersist();
  });

  function handleSandboxContentChanged(source, data) {
    const tab = state.sandbox.tabs.find((t) => t.iframeEl && t.iframeEl.contentWindow === source);
    if (!tab || typeof data.code !== 'string') return;
    if (tab.contentIgnoreUntil && Date.now() < tab.contentIgnoreUntil) return;
    const next = data.code.replace(/\r\n/g, '\n');
    if (next === tab.code) return;
    tab.code = next;
    tab.url = window.LSB_GENUI.buildPlaygroundUrl(tab.code, state.sandbox.theme || 'dark');
    if (tab.id === state.sandbox.activeTabId) updateSandboxBarMeta(tab);
    scheduleSandboxPersist();
  }

  function restoreSandboxState(saved) {
    const rawTabs = saved && Array.isArray(saved.tabs) ? saved.tabs : [];
    const validTabs = rawTabs
      .filter((t) => t && typeof t === 'object' && typeof t.code === 'string')
      .slice(0, MAX_SANDBOX_TABS);
    if (!validTabs.length) return false;

    sandboxRestoring = true;
    try {
      for (const savedTab of validTabs) {
        const kind = savedTab.kind === 'preview' || savedTab.kind === 'scratch' ? savedTab.kind : 'custom';
        const name = typeof savedTab.name === 'string' && savedTab.name.trim()
          ? savedTab.name.trim().slice(0, 60)
          : 'Untitled.lean';
        createSandboxTab({
          id: typeof savedTab.id === 'string' && savedTab.id ? savedTab.id : undefined,
          kind,
          name,
          code: savedTab.code,
          deferLoad: true
        });
      }

      const wantedId = saved && typeof saved.activeTabId === 'string' ? saved.activeTabId : null;
      const activeTab = state.sandbox.tabs.find((t) => t.id === wantedId)
        || state.sandbox.tabs[state.sandbox.tabs.length - 1];
      if (activeTab) activateSandboxTab(activeTab.id, { autoLoad: false });

      const maxNum = state.sandbox.tabs.reduce((max, tab) => {
        const match = /^File(\d+)\.lean$/.exec(tab.name);
        return match ? Math.max(max, Number(match[1]) + 1) : max;
      }, 2);
      const savedNum = Number(saved && saved.nextCustomNum);
      state.sandbox.nextCustomNum = Number.isFinite(savedNum) && savedNum > 2 ? Math.max(savedNum, maxNum) : maxNum;
    } finally {
      sandboxRestoring = false;
    }

    return true;
  }

  function getSandboxStartEl() {
    if (sandboxStartEl) return sandboxStartEl;
    sandboxStartEl = document.createElement('div');
    sandboxStartEl.className = 'lsb-sandbox-start';
    sandboxStartEl.innerHTML =
      '<div class="lsb-sandbox-start-title">Lean 4 sandbox</div>' +
      '<div class="lsb-sandbox-start-sub">Starts on first use so it does not load in the background.</div>';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lsb-genui-primary-btn';
    btn.textContent = 'Start Lean 4';
    btn.addEventListener('click', () => {
      const tab = getActiveSandboxTab();
      if (tab) loadTabIframe(tab, tab.code || '', { allowEmpty: true });
    });
    sandboxStartEl.appendChild(btn);
    ui.sandboxStage.insertBefore(sandboxStartEl, ui.sandboxStage.firstChild);
    return sandboxStartEl;
  }

  function updateSandboxStartOverlay() {
    if (!ui.sandboxStage) return;
    const tab = getActiveSandboxTab();
    const show = !tab || !tab.loaded;
    getSandboxStartEl().classList.toggle('is-hidden', !show);
  }

  function ensureSandboxTabLoaded(tab) {
    if (!tab || tab.loaded) return;
    loadTabIframe(tab, tab.code || '', { allowEmpty: true });
  }

  function createSandboxTab({ kind, name, code, deferLoad = false, id }) {
    const iframe = document.createElement('iframe');
    iframe.className = 'lsb-sandbox-iframe';
    iframe.title = `Lean 4 Live Sandbox — ${name}`;
    iframe.allow = 'clipboard-read; clipboard-write';
    ui.sandboxStage.insertBefore(iframe, ui.coachSheet || null);

    const tab = {
      id: id || uid('sbx'),
      kind,
      name,
      code: '',
      url: '',
      iframeEl: iframe,
      loadSeq: 0,
      loaded: false
    };
    state.sandbox.tabs.push(tab);
    if (deferLoad) {
      tab.code = String(code || '').replace(/\r\n/g, '\n');
      tab.url = window.LSB_GENUI.buildPlaygroundUrl(tab.code, state.sandbox.theme || 'dark');
    } else {
      loadTabIframe(tab, code);
    }
    renderSandboxTabsBar();
    scheduleSandboxPersist();
    return tab;
  }

  function activateSandboxTab(tabId, opts = {}) {
    state.sandbox.activeTabId = tabId;
    let activeTab = null;
    for (const tab of state.sandbox.tabs) {
      const isActive = tab.id === tabId;
      if (tab.iframeEl) tab.iframeEl.classList.toggle('active', isActive);
      if (isActive) activeTab = tab;
    }
    renderSandboxTabsBar();
    if (activeTab) {
      updateSandboxBarMeta(activeTab);
      if (state.activeTab === 'sandbox' && !sandboxRestoring && opts.autoLoad !== false) {
        ensureSandboxTabLoaded(activeTab);
      }
    }
    updateSandboxStartOverlay();
    scheduleSandboxPersist();
  }

  function closeSandboxTab(tabId) {
    const idx = state.sandbox.tabs.findIndex((t) => t.id === tabId);
    if (idx === -1) return;
    const [removed] = state.sandbox.tabs.splice(idx, 1);
    if (removed.iframeEl) {
      try { removed.iframeEl.src = 'about:blank'; } catch (_) {}
      removed.iframeEl.remove();
    }

    if (!state.sandbox.tabs.length) {
      const fresh = createSandboxTab({
        kind: 'scratch',
        name: 'Scratch.lean',
        code: DEFAULT_SANDBOX_CODE,
        deferLoad: state.activeTab !== 'sandbox'
      });
      activateSandboxTab(fresh.id);
    } else if (state.sandbox.activeTabId === tabId) {
      const nextTab = state.sandbox.tabs[Math.max(0, idx - 1)];
      activateSandboxTab(nextTab.id);
    } else {
      renderSandboxTabsBar();
    }
    scheduleSandboxPersist();
    showToast(`Closed ${removed.name} (RAM freed)`);
  }

  function getOrCreatePreviewTab(initialCode) {
    let preview = state.sandbox.tabs.find((t) => t.kind === 'preview');
    if (preview) return { tab: preview, created: false };

    if (state.sandbox.tabs.length >= MAX_SANDBOX_TABS) {
      const victim = [...state.sandbox.tabs].reverse().find((t) => t.kind !== 'scratch');
      if (victim) {
        victim.kind = 'preview';
        victim.name = 'Preview.lean';
        scheduleSandboxPersist();
        return { tab: victim, created: false };
      }
    }

    preview = createSandboxTab({
      kind: 'preview',
      name: 'Preview.lean',
      code: initialCode
    });
    return { tab: preview, created: true };
  }

  async function runInSandbox(rawCode) {
    const snippet = String(rawCode || '').replace(/\r\n/g, '\n').trim() || DEFAULT_SANDBOX_CODE;
    updateSandboxThemeBtn();

    const { tab, created } = getOrCreatePreviewTab(snippet);
    activateSandboxTab(tab.id, { autoLoad: false });
    switchTab('sandbox', { autoLoadSandbox: false });

    if (created) {
      showToast(`Running in ${tab.name}`);
      return;
    }

    if (tab.loaded) {
      const res = await sendSandboxBridgeCommand(tab, {
        action: 'append',
        code: snippet,
        divider: '---',
        maxLines: 150
      });

      if (res?.ok) {
        tab.code = res.code;
        tab.url = window.LSB_GENUI.buildPlaygroundUrl(res.code, state.sandbox.theme || 'dark');
        updateSandboxBarMeta(tab);
        scheduleSandboxPersist();
        if (res.skipped) {
          showToast(`Already at end of ${tab.name}`);
        } else {
          const lines = res.lineCount || (res.code.trim() ? res.code.trim().split('\n').length : 0);
          showToast(`Appended to ${tab.name} (${lines} lines)`);
        }
        return;
      }
    }

    let base = (tab.code || '').trim();
    const dividerSep = '\n\n-- ---\n';
    if (base && !base.endsWith(snippet) && base.split('\n').length + snippet.split('\n').length > 150 && base.includes(dividerSep)) {
      const blocks = base.split(dividerSep);
      while (blocks.length > 1 && blocks.join(dividerSep).split('\n').length + snippet.split('\n').length > 150) {
        blocks.shift();
      }
      base = blocks.join(dividerSep);
    }
    const combined = !base
      ? snippet
      : base.endsWith(snippet)
        ? base
        : `${base}${dividerSep}${snippet}`;
    loadTabIframe(tab, combined);
    updateSandboxBarMeta(tab);
    showToast(`Appended to ${tab.name} (${combined.split('\n').length} lines)`);
  }

  async function solveExerciseInSandbox(rawCode) {
    const exercise = String(rawCode || '').replace(/\r\n/g, '\n').trim() || DEFAULT_SANDBOX_CODE;
    updateSandboxThemeBtn();
    const { tab, created } = getOrCreatePreviewTab(exercise);
    activateSandboxTab(tab.id, { autoLoad: false });
    switchTab('sandbox', { autoLoadSandbox: false });

    if (created || !tab.loaded) {
      tab.pendingFocusSorry = true;
      if (!created) loadTabIframe(tab, exercise);
      updateSandboxBarMeta(tab);
    } else {
      await replaceSandboxTabContent(tab, exercise);
      setTimeout(() => {
        sendSandboxBridgeCommand(tab, { action: 'focusSorry' }, 700).catch?.(() => {});
      }, 150);
    }
    showToast(`Exercise ready in ${tab.name} — tap Tactics or Hints below anytime`);
  }

  ui.sandboxAddTabBtn.addEventListener('click', () => {
    if (state.sandbox.tabs.length >= MAX_SANDBOX_TABS) {
      showToast(`Max ${MAX_SANDBOX_TABS} live tabs open — close one (×) to free RAM`);
      return;
    }
    const hasScratch = state.sandbox.tabs.some((t) => t.kind === 'scratch');
    const tab = hasScratch
      ? createSandboxTab({
          kind: 'custom',
          name: `File${state.sandbox.nextCustomNum++}.lean`,
          code: `-- New Lean 4 scratch file\n\n#eval 1 + 1\n`
        })
      : createSandboxTab({
          kind: 'scratch',
          name: 'Scratch.lean',
          code: DEFAULT_SANDBOX_CODE
        });
    activateSandboxTab(tab.id);
    showToast(`Opened ${tab.name}`);
  });

  if (ui.sandboxRestartBtn) {
    ui.sandboxRestartBtn.addEventListener('click', async () => {
      const active = getActiveSandboxTab();
      if (!active) return;
      const now = Date.now();
      const forceHardReload = now - (active.lastRestartAt || 0) < 15000;
      active.lastRestartAt = now;

      const live = await sendSandboxBridgeCommand(active, { action: 'get' }, 900);
      if (live?.ok) {
        active.code = live.code;
        active.url = window.LSB_GENUI.buildPlaygroundUrl(live.code, state.sandbox.theme || 'dark');
        scheduleSandboxPersist();
      }

      if (!forceHardReload) {
        const res = await sendSandboxBridgeCommand(active, { action: 'restart' }, 1200);
        if (res?.ok) {
          showToast(`Restarting Lean server in ${active.name}... (click again for full reload)`);
          return;
        }
      }

      loadTabIframe(active, active.code || '', { allowEmpty: true });
      showToast(`Reconnecting fresh Lean server in ${active.name}...`);
    });
  }

  ui.sandboxThemeBtn.addEventListener('click', async () => {
    state.sandbox.theme = state.sandbox.theme === 'dark' ? 'light' : 'dark';
    saveGlobal('lsb_sandbox_theme', state.sandbox.theme);
    updateSandboxThemeBtn();
    for (const tab of state.sandbox.tabs) {
      if (!tab.loaded) {
        tab.url = window.LSB_GENUI.buildPlaygroundUrl(tab.code || '', state.sandbox.theme);
        continue;
      }
      const swapped = await sendSandboxBridgeCommand(tab, { action: 'setTheme', theme: state.sandbox.theme });
      if (swapped?.ok) {
        tab.url = window.LSB_GENUI.buildPlaygroundUrl(tab.code || '', state.sandbox.theme);
      } else {
        const live = await sendSandboxBridgeCommand(tab, { action: 'get' });
        const latestCode = live?.ok ? live.code : tab.code;
        loadTabIframe(tab, latestCode, { allowEmpty: true });
      }
    }
    const active = getActiveSandboxTab();
    if (active) updateSandboxBarMeta(active);
    showToast(`Sandbox theme: ${state.sandbox.theme === 'dark' ? 'VS Code Dark Modern' : 'VS Code Light Modern'}`);
  });

  ui.sandboxClearBtn.addEventListener('click', async () => {
    const active = getActiveSandboxTab();
    if (!active) return;
    await replaceSandboxTabContent(active, '');
    showToast(`Cleared ${active.name}`);
  });

  ui.sandboxStarterBtn.addEventListener('click', async () => {
    const active = getActiveSandboxTab();
    if (active) {
      await replaceSandboxTabContent(active, DEFAULT_SANDBOX_CODE);
      showToast(`Loaded starter into ${active.name}`);
    } else {
      switchTab('sandbox');
    }
  });

  // ---------------- Live Inline Sandbox AI Coach (Stays right on Run tab!) ----------------
  const coachState = {
    port: null,
    scheduler: null,
    collapsed: false,
    heightPct: 46,
    lastPrompt: '',
    lastLabel: '',
    lastReply: ''
  };

  function setCoachCollapsed(collapsed) {
    coachState.collapsed = Boolean(collapsed);
    if (!ui.coachSheet) return;
    ui.coachSheet.classList.toggle('is-collapsed', coachState.collapsed);
    if (!coachState.collapsed) {
      ui.coachSheet.style.height = `${coachState.heightPct}%`;
    }
    if (ui.coachToggleBtn) {
      ui.coachToggleBtn.title = coachState.collapsed ? 'Expand coach panel' : 'Minimize coach panel (peek Infoview)';
    }
  }

  function abortCoachStream() {
    coachState.fixRunId = (coachState.fixRunId || 0) + 1;
    if (coachState.scheduler) {
      coachState.scheduler.cancel();
      coachState.scheduler = null;
    }
    if (coachState.port) {
      try { coachState.port.postMessage({ type: 'abort' }); } catch (_) {}
      try { coachState.port.disconnect(); } catch (_) {}
      coachState.port = null;
    }
    if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
  }

  function closeCoachSheet() {
    abortCoachStream();
    setCoachCollapsed(false);
    if (ui.coachSheet) ui.coachSheet.style.display = 'none';
  }

  if (ui.coachStopBtn) ui.coachStopBtn.addEventListener('click', abortCoachStream);
  if (ui.coachCloseBtn) ui.coachCloseBtn.addEventListener('click', closeCoachSheet);
  if (ui.coachToggleBtn) {
    ui.coachToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setCoachCollapsed(!coachState.collapsed);
    });
  }
  if (ui.coachSheetHead) {
    ui.coachSheetHead.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (coachState.collapsed) setCoachCollapsed(false);
    });
    ui.coachSheetHead.addEventListener('dblclick', (e) => {
      if (e.target.closest('button')) return;
      setCoachCollapsed(!coachState.collapsed);
    });
  }
  if (ui.coachResizer && ui.coachSheet && ui.sandboxStage) {
    ui.coachResizer.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (coachState.collapsed) setCoachCollapsed(false);
      const stageRect = ui.sandboxStage.getBoundingClientRect();
      if (!stageRect.height) return;
      ui.sandboxStage.classList.add('is-resizing-coach');
      try { ui.coachResizer.setPointerCapture(e.pointerId); } catch (_) {}

      const onMove = (ev) => {
        const nextPx = stageRect.bottom - ev.clientY;
        const pct = Math.max(20, Math.min(85, (nextPx / stageRect.height) * 100));
        coachState.heightPct = Math.round(pct * 10) / 10;
        ui.coachSheet.style.height = `${coachState.heightPct}%`;
      };
      const onUp = () => {
        ui.sandboxStage.classList.remove('is-resizing-coach');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
  }
  if (ui.coachOpenTutorBtn) {
    ui.coachOpenTutorBtn.addEventListener('click', () => {
      if (!coachState.lastReply) return;
      abortChatStream();
      state.chat.messages.push(
        { role: 'user', content: coachState.lastPrompt, display: coachState.lastLabel },
        { role: 'assistant', content: coachState.lastReply }
      );
      updateTutorEmptyState();
      persistCurrentChat({ immediate: true });
      renderChatThread(ui.drawerChat, state.chat.messages);
      switchTab('ai');
    });
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function waitForLeanDiagnostics(tab, opts = {}) {
    const initialDelayMs = opts.initialDelayMs ?? 520;
    const stepMs = opts.stepMs ?? 450;
    const maxWaitMs = opts.maxWaitMs ?? 2400;
    const runId = opts.runId;
    const deadline = Date.now() + maxWaitMs;
    await sleep(initialDelayMs);

    let lastInspected = null;
    let lastAnalysis = { hasErrors: false, isBusy: false, errors: [], errorSummary: '', goal: '' };
    let prevSig = '';
    let stableHits = 0;

    while (Date.now() <= deadline) {
      if (runId !== undefined && runId !== coachState.fixRunId) break;
      const inspected = await sendSandboxBridgeCommand(tab, { action: 'inspect' }, 800);
      if (inspected?.ok) {
        lastInspected = inspected;
        lastAnalysis = window.LSB_GENUI.analyzeLeanInspection(inspected);
        const sig = `${lastAnalysis.errorSummary}::${lastAnalysis.goal}`;
        if (!lastAnalysis.isBusy) {
          if (lastAnalysis.hasErrors || (sig === prevSig && stableHits >= 1)) {
            break;
          }
          stableHits++;
        }
        prevSig = sig;
      }
      if (Date.now() + stepMs > deadline) break;
      await sleep(stepMs);
    }

    return { inspected: lastInspected, analysis: lastAnalysis };
  }

  async function undoSandboxEdit() {
    const active = getActiveSandboxTab();
    if (!active?.loaded) return false;
    const res = await sendSandboxBridgeCommand(active, { action: 'undo' }, 700);
    if (res?.ok) {
      active.code = res.code;
      active.url = window.LSB_GENUI.buildPlaygroundUrl(res.code, state.sandbox.theme || 'dark');
      updateSandboxBarMeta(active);
      scheduleSandboxPersist();
      showToast(`Undid last change in ${active.name}`);
      return true;
    }
    return false;
  }

  async function insertTacticIntoSandbox(tactic) {
    const active = getActiveSandboxTab();
    if (!active?.loaded) {
      return { ok: false, message: 'Open a live Lean 4 tab first.' };
    }
    const beforeInspect = await sendSandboxBridgeCommand(active, { action: 'inspect' }, 700);
    const beforeGoal = window.LSB_GENUI.extractGoalState(beforeInspect?.infoview || '');

    const inserted = await sendSandboxBridgeCommand(active, { action: 'insertTactic', tactic }, 800);
    if (!inserted?.ok) {
      return { ok: false, message: 'Could not insert tactic into editor.' };
    }
    active.code = inserted.code;
    active.url = window.LSB_GENUI.buildPlaygroundUrl(inserted.code, state.sandbox.theme || 'dark');
    updateSandboxBarMeta(active);
    scheduleSandboxPersist();

    const { inspected: afterInspect, analysis: afterAnalysis } = await waitForLeanDiagnostics(active, {
      initialDelayMs: 420,
      stepMs: 400,
      maxWaitMs: 1800
    });
    const diff = window.LSB_GENUI.buildGoalDiff(beforeGoal, afterAnalysis.goal, afterInspect);
    if (diff.status === 'solved') {
      showToast('✓ Goals accomplished!');
    } else if (diff.status === 'changed') {
      showToast(`Applied tactic on line ${inserted.insertedLine}`);
    } else if (diff.status === 'error') {
      showToast('Tactic hit a Lean error — click Undo to revert');
    } else {
      showToast(`Inserted tactic on line ${inserted.insertedLine}`);
    }
    return { ok: true, insertedLine: inserted.insertedLine, diff };
  }

  function requestCoachOneShot(promptText, runId) {
    return new Promise((resolve) => {
      let port;
      try {
        port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
      } catch (_) {
        resolve({ ok: false, message: 'Could not reach the Lean Lens service worker.' });
        return;
      }
      coachState.port = port;
      let reply = '';
      let settled = false;

      const finish = (result) => {
        if (settled) return;
        settled = true;
        if (coachState.port === port) coachState.port = null;
        try { port.disconnect(); } catch (_) {}
        resolve(result);
      };

      port.onDisconnect.addListener(() => {
        finish(reply.trim() ? { ok: true, text: reply } : { ok: false, message: 'Connection closed before a reply arrived.' });
      });

      port.onMessage.addListener((ev) => {
        if (runId !== coachState.fixRunId) {
          finish({ ok: false, aborted: true });
          return;
        }
        if (ev.type === 'delta') {
          reply += ev.text;
        } else if (ev.type === 'done') {
          finish(reply.trim() ? { ok: true, text: reply } : { ok: false, message: 'The model returned an empty response.' });
        } else if (ev.type === 'aborted') {
          finish({ ok: false, aborted: true });
        } else if (ev.type === 'error') {
          finish({ ok: false, code: ev.code, message: ev.message || 'AI request failed.' });
        }
      });

      port.postMessage({
        type: 'chat',
        messages: [{ role: 'user', content: promptText }],
        pageContext: {
          surface: 'popover',
          depth: 'simple',
          title: state.activePage.title,
          url: state.activePage.url
        }
      });
    });
  }

  function renderVerifyStatusCard({ ok, badge, note, errorDetail, showExplainBtn, showUndoBtn }) {
    if (!ui.coachSheetBody) return;
    ui.coachSheetBody.textContent = '';
    const card = document.createElement('div');
    card.className = `lsb-verify-card ${ok ? 'is-ok' : 'is-err'}`;

    const head = document.createElement('div');
    head.className = 'lsb-verify-head';
    const b = document.createElement('span');
    b.className = 'lsb-verify-badge';
    b.textContent = badge;
    head.appendChild(b);
    card.appendChild(head);

    if (note) {
      const n = document.createElement('div');
      n.className = 'lsb-verify-note';
      n.innerHTML = window.LSB_GENUI.renderMarkdownHtml(note);
      card.appendChild(n);
    }

    if (errorDetail) {
      const pre = document.createElement('pre');
      pre.className = 'lsb-goal-diff-err';
      pre.textContent = errorDetail.slice(0, 420);
      card.appendChild(pre);
    }

    if (showUndoBtn || showExplainBtn) {
      const acts = document.createElement('div');
      acts.className = 'lsb-verify-acts';
      if (showUndoBtn) {
        const undoBtn = document.createElement('button');
        undoBtn.type = 'button';
        undoBtn.className = 'lsb-genui-mini-btn';
        undoBtn.textContent = 'Undo Patch';
        undoBtn.addEventListener('click', async () => {
          const undone = await undoSandboxEdit();
          if (undone) {
            undoBtn.disabled = true;
            undoBtn.textContent = 'Reverted';
            card.classList.remove('is-ok');
            b.textContent = 'Patch reverted';
          }
        });
        acts.appendChild(undoBtn);
      }
      if (showExplainBtn) {
        const expBtn = document.createElement('button');
        expBtn.type = 'button';
        expBtn.className = 'lsb-genui-primary-btn';
        expBtn.textContent = 'Explain Remaining Error';
        expBtn.addEventListener('click', () => runSandboxCoach('explain'));
        acts.appendChild(expBtn);
      }
      card.appendChild(acts);
    }

    ui.coachSheetBody.appendChild(card);
  }

  async function autoFixSandboxCode(active, opts = {}) {
    const maxAttempts = opts.maxAttempts ?? 2;
    const sourceLabel = opts.sourceLabel || 'Fix';
    abortCoachStream();
    const runId = ++coachState.fixRunId;

    let inspected = opts.initialInspection || await sendSandboxBridgeCommand(active, { action: 'inspect' }, 900);
    let analysis = window.LSB_GENUI.analyzeLeanInspection(inspected);

    if (!analysis.hasErrors) {
      if (!opts.quietIfClean) {
        showToast(`✓ No compiler errors in ${active.name} — Lean 4 checks out!`);
      }
      return { ok: true, verified: true, attempts: 0 };
    }

    setCoachCollapsed(false);
    ui.coachSheet.style.display = 'flex';
    ui.coachSheet.style.height = `${Math.min(coachState.heightPct, 38)}%`;
    if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'inline-flex';
    if (ui.coachOpenTutorBtn) ui.coachOpenTutorBtn.style.display = 'none';

    let lastFixNote = '';
    let guardFeedback = '';
    let patchedEditor = false;
    let compilerPasses = 0;
    const totalBudget = maxAttempts + 2;

    for (let attempt = 1; attempt <= totalBudget; attempt++) {
      if (runId !== coachState.fixRunId) return { ok: false, aborted: true };

      const currentCode = (inspected?.ok && typeof inspected.code === 'string' ? inspected.code : active.code || '').trim();
      if (!currentCode) break;

      const displayPass = Math.min(compilerPasses + 1, maxAttempts);
      if (ui.coachSheetTitle) {
        ui.coachSheetTitle.textContent = `${sourceLabel} · ${active.name} (attempt ${displayPass}/${maxAttempts})`;
      }
      ui.coachSheetBody.innerHTML = `<div class="lsb-thinking"><span class="lsb-spinner"></span><span>${guardFeedback ? 'Retrying in-place fix without deleting code...' : `Fixing Lean 4 compiler error (attempt ${displayPass}/${maxAttempts})...`}</span></div>`;

      const fixPrompt = [
        `Fix the Lean 4 compiler error in the file below using the smallest clean IN-PLACE change while preserving the user's full intent.`,
        `STRICT RULES:`,
        `- NEVER delete, drop, or comment out the user's failing line, command, definition, or theorem just to silence the error.`,
        `- Repair typos and syntax mistakes IN PLACE (for example: \`#eva main\` -> \`#eval main\`, \`#chek\` -> \`#check\`, \`#prnt\` -> \`#print\`, misspelled identifiers/tactics, or missing arguments/types).`,
        `- NEVER introduce \`sorry\` or \`axiom\` to hide an error.`,
        `- Keep every existing declaration, \`#\` command, and comment intact; edit ONLY the broken part.`,
        `- Reply with a single complete runnable \`\`\`lean code block followed by ONE short sentence explaining the exact fix.`,
        guardFeedback ? `\nIMPORTANT CORRECTION FROM PREVIOUS ATTEMPT:\n${guardFeedback}` : '',
        '',
        '```lean',
        currentCode.slice(0, 3200),
        '```',
        '',
        `Exact Lean 4 compiler error(s):\n${analysis.errorSummary}`,
        inspected?.infoview ? `\nInfoview output:\n${inspected.infoview.slice(0, 1200)}` : ''
      ].filter(Boolean).join('\n');

      const aiRes = await requestCoachOneShot(fixPrompt, runId);
      if (runId !== coachState.fixRunId || aiRes.aborted) {
        if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
        ui.coachSheetBody.innerHTML = '<div class="lsb-thinking">Stopped.</div>';
        return { ok: false, aborted: true };
      }
      if (!aiRes.ok) {
        if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
        renderChatError(ui.coachSheetBody, aiRes.message, { showSettingsBtn: aiRes.code === 'NO_API_KEY' });
        return { ok: false };
      }

      const fixedCode = extractFirstLeanSnippet(aiRes.text);
      lastFixNote = aiRes.text.replace(/```[\s\S]*?```/g, '').trim().split('\n').filter(Boolean)[0] || '';
      if (!fixedCode) {
        if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
        renderChatError(ui.coachSheetBody, 'Model did not return a Lean 4 code block.');
        return { ok: false };
      }

      // Guard against lazy LLM fixes that delete/comment out the failing line or sneak in `sorry`
      const intentCheck = window.LSB_GENUI.checkFixPreservesIntent(currentCode, fixedCode);
      if (!intentCheck.ok) {
        guardFeedback = intentCheck.reason;
        if (attempt < totalBudget) continue;
        if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
        if (ui.coachSheetTitle) ui.coachSheetTitle.textContent = `Fix Blocked · ${active.name}`;
        renderVerifyStatusCard({
          ok: false,
          badge: 'Kept your code unchanged (model tried to delete a line)',
          note: intentCheck.reason,
          errorDetail: analysis.errorSummary,
          showUndoBtn: patchedEditor,
          showExplainBtn: true
        });
        return { ok: false, verified: false };
      }
      guardFeedback = '';

      ui.coachSheetBody.innerHTML = '<div class="lsb-thinking"><span class="lsb-spinner"></span><span>Patching editor &amp; verifying with Lean 4 compiler...</span></div>';
      await replaceSandboxTabContent(active, fixedCode);
      patchedEditor = true;
      compilerPasses++;

      const check = await waitForLeanDiagnostics(active, { runId, initialDelayMs: 650, stepMs: 480, maxWaitMs: 2600 });
      if (runId !== coachState.fixRunId) return { ok: false, aborted: true };
      inspected = check.inspected || inspected;
      analysis = check.analysis;

      if (!analysis.hasErrors) {
        if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
        if (ui.coachSheetTitle) ui.coachSheetTitle.textContent = `Verified · ${active.name}`;
        renderVerifyStatusCard({
          ok: true,
          badge: `✓ Verified by Lean 4 (0 errors${compilerPasses > 1 ? ` · ${compilerPasses} passes` : ''})`,
          note: lastFixNote || 'Patched the compiler error and confirmed clean elaboration with the live Lean 4 server.',
          showUndoBtn: true
        });
        showToast(`✓ Fixed & verified by Lean 4 in ${active.name}`);
        return { ok: true, verified: true, attempts: compilerPasses };
      }
      if (compilerPasses >= maxAttempts) break;
    }

    if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
    if (ui.coachSheetTitle) ui.coachSheetTitle.textContent = `Needs Attention · ${active.name}`;
    renderVerifyStatusCard({
      ok: false,
      badge: `Lean 4 still reports an error after ${maxAttempts} ${maxAttempts === 1 ? 'pass' : 'passes'}`,
      note: lastFixNote || 'Lean 4 returned a remaining error below.',
      errorDetail: analysis.errorSummary,
      showUndoBtn: patchedEditor,
      showExplainBtn: true
    });
    return { ok: false, verified: false };
  }

  async function verifyAfterTranslate(active) {
    if (!active?.loaded) return;
    const { inspected, analysis } = await waitForLeanDiagnostics(active, {
      initialDelayMs: 900,
      stepMs: 500,
      maxWaitMs: 2600
    });
    if (!inspected) return;
    if (!analysis.hasErrors) {
      showToast(`✓ Verified by Lean 4 in ${active.name}`);
      return;
    }
    showToast('Compiler error detected — auto-fixing...');
    await autoFixSandboxCode(active, {
      maxAttempts: 1,
      sourceLabel: 'Auto-Verify',
      initialInspection: inspected
    });
  }

  function streamInlineCoach(promptText, titleText, opts = {}) {
    abortCoachStream();
    if (!ui.coachSheet || !ui.coachSheetBody) return;

    coachState.lastPrompt = promptText;
    coachState.lastLabel = titleText;
    coachState.lastReply = '';

    setCoachCollapsed(false);
    ui.coachSheet.style.display = 'flex';
    ui.coachSheet.style.height = `${coachState.heightPct}%`;
    if (ui.coachSheetTitle) ui.coachSheetTitle.textContent = titleText;
    if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'inline-flex';
    if (ui.coachOpenTutorBtn) ui.coachOpenTutorBtn.style.display = 'none';
    ui.coachSheetBody.scrollTop = 0;
    ui.coachSheetBody.innerHTML = '<div class="lsb-thinking"><span class="lsb-spinner"></span><span>Thinking...</span></div>';

    const callbacks = {
      onCopy: (txt) => {
        copyToClipboard(txt);
        showToast('Code copied');
      },
      onRunLean: async (leanCode) => {
        const active = getActiveSandboxTab();
        if (active) {
          await replaceSandboxTabContent(active, leanCode);
          showToast(`Loaded into ${active.name}`);
        } else {
          runInSandbox(leanCode);
        }
      },
      onInsertTactic: (tactic) => insertTacticIntoSandbox(tactic),
      onUndoSandbox: () => undoSandboxEdit(),
      onUserSubmit: (val) => {
        switchTab('ai');
        sendAiMessage(val, val);
      }
    };

    let port;
    try {
      port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
    } catch (_) {
      if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
      renderChatError(ui.coachSheetBody, 'Could not reach the Lean Lens service worker. Try again.');
      return;
    }

    coachState.port = port;
    const coachRenderer = window.LSB_GENUI.createStreamingRenderer(ui.coachSheetBody, callbacks);
    const streamScheduler = window.LSB_GENUI.createStreamScheduler(() => {
      const scroller = ui.coachSheetBody;
      const prevTop = scroller.scrollTop;
      coachRenderer.update(coachState.lastReply);
      scroller.scrollTop = prevTop;
    }, 48);
    coachState.scheduler = streamScheduler;
    let settled = false;

    const finishUi = () => {
      if (ui.coachStopBtn) ui.coachStopBtn.style.display = 'none';
      if (ui.coachOpenTutorBtn && coachState.lastReply.trim()) {
        ui.coachOpenTutorBtn.style.display = 'inline-flex';
      }
    };

    port.onDisconnect.addListener(() => {
      if (settled) return;
      settled = true;
      streamScheduler.flush();
      coachState.scheduler = null;
      coachState.port = null;
      finishUi();
      if (!coachState.lastReply.trim()) {
        renderChatError(ui.coachSheetBody, 'Connection closed before a reply arrived.');
      } else {
        const prevTop = ui.coachSheetBody.scrollTop;
        coachRenderer.finalize(coachState.lastReply);
        ui.coachSheetBody.scrollTop = prevTop;
      }
    });

    port.onMessage.addListener((ev) => {
      if (ev.type === 'delta') {
        coachState.lastReply += ev.text;
        streamScheduler.schedule();
      } else if (ev.type === 'done') {
        settled = true;
        streamScheduler.flush();
        coachState.scheduler = null;
        coachState.port = null;
        finishUi();
        if (!coachState.lastReply.trim()) {
          renderChatError(ui.coachSheetBody, 'The model returned an empty response.', { showSettingsBtn: true });
        } else {
          const prevTop = ui.coachSheetBody.scrollTop;
          coachRenderer.finalize(coachState.lastReply);
          ui.coachSheetBody.scrollTop = prevTop;
          if (typeof opts.onDone === 'function') {
            Promise.resolve(opts.onDone(coachState.lastReply)).catch(() => {});
          }
        }
        try { port.disconnect(); } catch (_) {}
      } else if (ev.type === 'aborted') {
        settled = true;
        streamScheduler.flush();
        coachState.scheduler = null;
        coachState.port = null;
        finishUi();
        if (!coachState.lastReply.trim()) {
          ui.coachSheetBody.innerHTML = '<div class="lsb-thinking">Stopped.</div>';
        } else {
          const prevTop = ui.coachSheetBody.scrollTop;
          coachRenderer.finalize(coachState.lastReply);
          ui.coachSheetBody.scrollTop = prevTop;
        }
        try { port.disconnect(); } catch (_) {}
      } else if (ev.type === 'error') {
        settled = true;
        streamScheduler.cancel();
        coachState.scheduler = null;
        coachState.port = null;
        finishUi();
        renderChatError(ui.coachSheetBody, ev.message, { showSettingsBtn: ev.code === 'NO_API_KEY' });
        try { port.disconnect(); } catch (_) {}
      }
    });

    port.postMessage({
      type: 'chat',
      messages: [{ role: 'user', content: promptText }],
      pageContext: {
        surface: 'popover',
        depth: 'simple',
        title: state.activePage.title,
        url: state.activePage.url
      }
    });
  }

  let translatePort = null;

  function translateSandboxInPlace(active, sourceCode) {
    if (translatePort) {
      try { translatePort.postMessage({ type: 'abort' }); } catch (_) {}
      try { translatePort.disconnect(); } catch (_) {}
      translatePort = null;
      if (ui.coachTranslateBtn) {
        ui.coachTranslateBtn.textContent = '→ Lean 4';
        ui.coachTranslateBtn.classList.remove('is-busy');
      }
      showToast('Translation cancelled');
      return;
    }

    const prompt = `Translate this code snippet into idiomatic, complete, runnable Lean 4 code (include a small \`#eval\` or \`#check\` line at the bottom so the Infoview shows live output). Reply with ONLY a single \`\`\`lean code block and nothing else.\n\n\`\`\`\n${sourceCode.slice(0, 3200)}\n\`\`\``;

    if (ui.coachTranslateBtn) {
      ui.coachTranslateBtn.textContent = 'Translating...';
      ui.coachTranslateBtn.classList.add('is-busy');
    }

    let port;
    try {
      port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
    } catch (_) {
      if (ui.coachTranslateBtn) {
        ui.coachTranslateBtn.textContent = '→ Lean 4';
        ui.coachTranslateBtn.classList.remove('is-busy');
      }
      showToast('Could not reach Lean Lens AI service');
      return;
    }

    translatePort = port;
    let reply = '';
    let settled = false;

    const resetBtn = () => {
      translatePort = null;
      if (ui.coachTranslateBtn) {
        ui.coachTranslateBtn.textContent = '→ Lean 4';
        ui.coachTranslateBtn.classList.remove('is-busy');
      }
    };

    port.onDisconnect.addListener(() => {
      if (settled) return;
      settled = true;
      resetBtn();
    });

    port.onMessage.addListener(async (ev) => {
      if (ev.type === 'delta') {
        reply += ev.text;
      } else if (ev.type === 'done') {
        settled = true;
        resetBtn();
        const leanCode = extractFirstLeanSnippet(reply) || reply.replace(/^```[a-z0-9]*\n?|```$/gi, '').trim();
        if (leanCode) {
          await replaceSandboxTabContent(active, leanCode);
          showToast(`Translated ${active.name} — verifying with Lean 4...`);
          verifyAfterTranslate(active).catch?.(() => {});
        } else {
          showToast('Model returned no Lean 4 code');
        }
        try { port.disconnect(); } catch (_) {}
      } else if (ev.type === 'aborted') {
        settled = true;
        resetBtn();
        try { port.disconnect(); } catch (_) {}
      } else if (ev.type === 'error') {
        settled = true;
        resetBtn();
        showToast(ev.message || 'Translation failed');
        try { port.disconnect(); } catch (_) {}
      }
    });

    port.postMessage({
      type: 'chat',
      messages: [{ role: 'user', content: prompt }],
      pageContext: {
        surface: 'popover',
        depth: 'simple',
        title: state.activePage.title,
        url: state.activePage.url
      }
    });
  }

  async function runSandboxCoach(mode) {
    const active = getActiveSandboxTab();
    if (!active) {
      showToast('Open or create a Lean file tab first');
      return;
    }
    if (!active.loaded) {
      showToast('Start the Lean 4 sandbox first');
      return;
    }

    const inspected = await sendSandboxBridgeCommand(active, { action: 'inspect' }, 900);
    const code = (inspected?.ok && typeof inspected.code === 'string' ? inspected.code : active.code || '').trim();
    if (!code) {
      showToast('Your sandbox editor is empty');
      return;
    }

    if (mode === 'fix') {
      autoFixSandboxCode(active, { maxAttempts: 2, sourceLabel: 'Fix', initialInspection: inspected });
      return;
    }

    if (mode === 'translate') {
      const stripped = code
        .split('\n')
        .filter((l) => !/^--\s*(Lean 4 Live Sandbox|Edit any line below)/i.test(l.trim()))
        .join('\n')
        .trim();
      if (!stripped) {
        showToast('Type or paste Rust / Go / TS code in the editor first');
        return;
      }
      translateSandboxInPlace(active, stripped);
      return;
    }

    const cursorLine = inspected?.cursorLine || 1;
    const cursorLineText = (inspected?.cursorLineText || '').trim();
    const infoview = (inspected?.infoview || '').trim();
    const diags = Array.isArray(inspected?.diagnostics) && inspected.diagnostics.length
      ? inspected.diagnostics.map((d) => `Line ${d.line} (${d.severity}): ${d.message}`).join('\n')
      : '';

    const contextBlock = [
      `Current Lean 4 sandbox code (${active.name}, cursor on line ${cursorLine}${cursorLineText ? `: \`${cursorLineText}\`` : ''}):`,
      '```lean',
      code.slice(0, 3200),
      '```',
      diags ? `Compiler diagnostics:\n${diags}` : '',
      infoview ? `Live Lean 4 Infoview output / goal state:\n${infoview.slice(0, 2000)}` : ''
    ]
      .filter(Boolean)
      .join('\n\n');

    let prompt;
    let label;
    if (mode === 'explain') {
      label = `Explain · ${active.name} L${cursorLine}`;
      prompt = `Look at my live Lean 4 sandbox code and Infoview output below. Explain clearly and concisely why Lean produced this error, output, or goal state, and show the smallest clean fix in a runnable Lean 4 block.\n\n${contextBlock}`;
    } else if (mode === 'tactics') {
      label = `Tactic Coach · ${active.name} L${cursorLine}`;
      const liveGoal = window.LSB_GENUI.extractGoalState(infoview);
      prompt = `Act as my Lean 4 Tactic Coach. Look at my code and current \`⊢\` goal state below. Do NOT spoil the full proof in prose. Instead:\n1. In 1 short sentence, say what the current \`⊢\` goal is asking us to prove.\n2. Emit a fenced \`\`\`genui JSON \`tactics\` widget with 2–3 concrete next tactics I can insert at my cursor:\n\`\`\`genui\n{\n  "type": "tactics",\n  "title": "Next tactics",\n  "goal": "${(liveGoal || '⊢ ...').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').slice(0, 240)}",\n  "suggestions": [\n    { "tactic": "rfl", "why": "1-line explanation of how this transforms the goal" }\n  ]\n}\n\`\`\`\n\n${contextBlock}`;
    } else {
      label = `3-Step Hints · ${active.name}`;
      prompt = `Give me a Socratic 3-step \`hint_ladder\` GenUI card for my current Lean 4 code / \`sorry\` below so I can solve it step by step without spoiling the answer up front (Hint 1: direction only, Hint 2: key pattern or tactic skeleton, Hint 3: complete runnable solution).\n\n${contextBlock}`;
    }

    streamInlineCoach(prompt, label);
  }

  if (ui.coachExplainBtn) ui.coachExplainBtn.addEventListener('click', () => runSandboxCoach('explain'));
  if (ui.coachFixBtn) ui.coachFixBtn.addEventListener('click', () => runSandboxCoach('fix'));
  if (ui.coachTacticsBtn) ui.coachTacticsBtn.addEventListener('click', () => runSandboxCoach('tactics'));
  if (ui.coachHintsBtn) ui.coachHintsBtn.addEventListener('click', () => runSandboxCoach('hints'));
  if (ui.coachTranslateBtn) ui.coachTranslateBtn.addEventListener('click', () => runSandboxCoach('translate'));

  // ---------------- Tutor Streaming Chat & Saved History ----------------
  function updateTutorEmptyState() {
    ui.aiPane.classList.toggle('is-empty', state.chat.messages.length === 0);
  }

  function abortChatStream() {
    if (state.chat.scheduler) {
      state.chat.scheduler.cancel();
      state.chat.scheduler = null;
    }
    if (state.chat.port) {
      try { state.chat.port.postMessage({ type: 'abort' }); } catch (_) {}
      try { state.chat.port.disconnect(); } catch (_) {}
      state.chat.port = null;
    }
    state.chat.streaming = false;
    ui.drawerSendBtn.innerHTML = ICONS.send;
    ui.drawerSendBtn.title = 'Send';
  }

  function startNewChat(notify = false) {
    drawerVoice?.cancel?.();
    abortChatStream();
    state.chat.id = null;
    state.chat.messages = [];
    ui.drawerChat.textContent = '';
    if (state.chat.historyOpen) toggleChatHistoryPanel(false);
    updateTutorEmptyState();
    updateHistoryBadge();
    if (notify) showToast('Started a fresh chat');
  }

  function toggleChatHistoryPanel(force) {
    const next = typeof force === 'boolean' ? force : !state.chat.historyOpen;
    state.chat.historyOpen = next;
    ui.historyPanel.style.display = next ? 'flex' : 'none';
    ui.historyBtn.classList.toggle('active', next);
    if (next) renderChatHistoryList();
  }

  function updateHistoryBadge() {
    const count = state.chatHistory.length;
    ui.historyBadge.textContent = String(count);
    ui.historyBadge.style.display = count > 0 ? 'inline-flex' : 'none';
    ui.historyClearAll.style.display = count > 0 ? 'inline-flex' : 'none';
  }

  let persistChatTimer = null;

  function chatStorageKey(id) {
    return `lsb_chat:${id}`;
  }

  function chatMeta(entry) {
    return {
      id: entry.id,
      title: entry.title,
      pageTitle: entry.pageTitle,
      pageUrl: entry.pageUrl,
      updatedAt: entry.updatedAt
    };
  }

  function saveChatIndex() {
    saveGlobal('lsb_chat_history', state.chatHistory.map(chatMeta));
  }

  function persistCurrentChatNow() {
    const cleanMsgs = state.chat.messages
      .filter((m) => m && typeof m.content === 'string' && (m.role === 'user' || m.content.trim().length > 0))
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, 16000),
        display: (m.display || m.content).slice(0, 400)
      }));
    if (!cleanMsgs.length) return;

    if (!state.chat.id) state.chat.id = uid('chat');

    const firstUser = cleanMsgs.find((m) => m.role === 'user');
    const rawTitle = (firstUser?.display || firstUser?.content || state.activePage.title).replace(/\s+/g, ' ').trim();
    const title = rawTitle.length > 64 ? rawTitle.slice(0, 61) + '...' : rawTitle;

    const entry = {
      id: state.chat.id,
      title,
      pageTitle: (state.activePage.title || 'Lean Lens').slice(0, 48),
      pageUrl: state.activePage.url || '',
      updatedAt: Date.now(),
      messages: cleanMsgs
    };

    const previousIds = state.chatHistory.map((c) => c.id);
    state.chatHistory = [entry, ...state.chatHistory.filter((c) => c.id !== entry.id)].slice(0, 30);
    const keptIds = new Set(state.chatHistory.map((c) => c.id));
    const evicted = previousIds.filter((id) => id && !keptIds.has(id));

    saveGlobal(chatStorageKey(entry.id), entry);
    saveChatIndex();
    if (evicted.length) {
      try { chrome.storage.local.remove(evicted.map(chatStorageKey)); } catch (_) {}
    }
    if (state.chat.historyOpen) {
      renderChatHistoryList();
    } else {
      updateHistoryBadge();
    }
  }

  function persistCurrentChat(opts = {}) {
    clearTimeout(persistChatTimer);
    if (opts.immediate) {
      persistCurrentChatNow();
      return;
    }
    persistChatTimer = setTimeout(persistCurrentChatNow, 250);
  }

  function renderChatHistoryList() {
    const count = state.chatHistory.length;
    updateHistoryBadge();
    ui.historyList.textContent = '';

    if (!count) {
      ui.historyList.innerHTML = '<div class="lsb-history-empty">No saved chats yet. Your Tutor conversations appear here automatically.</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    for (const chat of state.chatHistory) {
      const item = document.createElement('div');
      item.className = `lsb-history-item${chat.id === state.chat.id ? ' active' : ''}`;

      const main = document.createElement('button');
      main.type = 'button';
      main.className = 'lsb-history-main';

      const title = document.createElement('div');
      title.className = 'lsb-history-title';
      title.textContent = chat.title || 'Untitled chat';

      const meta = document.createElement('div');
      meta.className = 'lsb-history-meta';
      const turns = Math.ceil((chat.messages?.length || 0) / 2);
      meta.textContent = `${chat.pageTitle || 'Lean Lens'} · ${turns} ${turns === 1 ? 'turn' : 'turns'} · ${formatRelativeTime(chat.updatedAt)}`;

      main.append(title, meta);
      main.addEventListener('click', () => openSavedChat(chat.id));

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'lsb-history-del';
      del.title = 'Delete chat';
      del.innerHTML = ICONS.close;
      del.addEventListener('click', async (e) => {
        e.stopPropagation();
        state.chatHistory = state.chatHistory.filter((c) => c.id !== chat.id);
        await saveGlobal('lsb_chat_history', state.chatHistory.map(chatMeta));
        try { await chrome.storage.local.remove(chatStorageKey(chat.id)); } catch (_) {}
        if (state.chat.id === chat.id) state.chat.id = null;
        renderChatHistoryList();
      });

      item.append(main, del);
      frag.appendChild(item);
    }
    ui.historyList.appendChild(frag);
  }

  function renderChatError(el, message, opts = {}) {
    el.textContent = '';
    const box = document.createElement('div');
    box.className = 'lsb-err-box';
    const textDiv = document.createElement('div');
    textDiv.textContent = message;
    box.appendChild(textDiv);

    if (opts.showSettingsBtn || opts.onRetry) {
      const btnRow = document.createElement('div');
      btnRow.style.cssText = 'display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;';
      if (typeof opts.onRetry === 'function') {
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'lsb-genui-primary-btn';
        retryBtn.textContent = 'Retry';
        retryBtn.addEventListener('click', () => opts.onRetry());
        btnRow.appendChild(retryBtn);
      }
      if (opts.showSettingsBtn) {
        const setBtn = document.createElement('button');
        setBtn.type = 'button';
        setBtn.className = 'lsb-genui-mini-btn';
        setBtn.textContent = 'Open AI Settings';
        setBtn.addEventListener('click', () => switchTab('settings'));
        btnRow.appendChild(setBtn);
      }
      box.appendChild(btnRow);
    }
    el.appendChild(box);
  }

  function renderChatThread(container, messages) {
    const nodes = [];
    const frag = document.createDocumentFragment();

    for (const m of messages) {
      const row = document.createElement('div');
      row.className = `lsb-msg lsb-msg-${m.role}`;

      if (m.role === 'user') {
        const bubble = document.createElement('div');
        bubble.className = 'lsb-user-bubble';
        bubble.textContent = m.display || m.content;
        row.appendChild(bubble);
        frag.appendChild(row);
        nodes.push({ row, contentEl: bubble });
      } else {
        const bubble = document.createElement('div');
        bubble.className = 'lsb-ai-bubble';

        const contentEl = document.createElement('div');
        contentEl.className = 'lsb-ai-content';

        const callbacks = {
          onUserSubmit: (val) => sendAiMessage(val, val),
          onCopy: (txt) => {
            copyToClipboard(txt);
            showToast('Code copied');
          },
          onRunLean: (code) => runInSandbox(code),
          onInsertTactic: async (tactic) => {
            switchTab('sandbox');
            return insertTacticIntoSandbox(tactic);
          },
          onUndoSandbox: () => undoSandboxEdit()
        };

        if (m.content) {
          window.LSB_GENUI.renderMessageInto(contentEl, m.content, callbacks);
        } else {
          contentEl.innerHTML = '<div class="lsb-thinking"><span class="lsb-spinner"></span><span>Thinking...</span></div>';
        }

        const actionsEl = document.createElement('div');
        actionsEl.className = 'lsb-ai-actions';
        actionsEl.style.display = m.content ? 'flex' : 'none';

        const pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = 'lsb-mini-act';
        pinBtn.innerHTML = `${ICONS.pin}<span>Pin to page</span>`;
        pinBtn.addEventListener('click', async () => {
          const clean = m.content.replace(/```genui[\s\S]*?```/g, '').trim();
          const res = await sendToActivePage({ type: 'LSB_PIN_ANSWER', text: clean });
          showToast(res?.ok ? 'Pinned answer to page' : 'Open a Lean docs page to pin');
        });

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'lsb-mini-act';
        copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
        copyBtn.addEventListener('click', () => {
          copyToClipboard(m.content.replace(/```genui[\s\S]*?```/g, '').trim());
          showToast('Answer copied');
        });

        actionsEl.append(pinBtn, copyBtn);
        bubble.append(contentEl, actionsEl);
        row.appendChild(bubble);
        frag.appendChild(row);
        nodes.push({ row, contentEl, actionsEl, callbacks });
      }
    }

    container.replaceChildren(frag);
    container.scrollTop = container.scrollHeight;
    return nodes;
  }

  function openSavedChat(chatId) {
    const found = state.chatHistory.find((c) => c.id === chatId);
    if (!found) return;
    abortChatStream();
    state.chat.id = found.id;
    state.chat.messages = (found.messages || []).map((m) => ({
      role: m.role,
      content: m.content || '',
      display: m.display || m.content || ''
    }));
    toggleChatHistoryPanel(false);
    updateTutorEmptyState();
    renderChatThread(ui.drawerChat, state.chat.messages);
    renderChatHistoryList();
  }

  function extractFirstLeanSnippet(rawMarkdown) {
    const segs = window.LSB_GENUI.parseSegments(rawMarkdown);
    for (const seg of segs) {
      if (seg.type === 'genui' && seg.spec?.type === 'compare' && Array.isArray(seg.spec.tabs)) {
        const leanTab = seg.spec.tabs.find((t) => window.LSB_GENUI.isLeanLang(t.lang || t.label));
        if (leanTab?.code?.trim()) return leanTab.code.trim();
      }
    }
    const m = String(rawMarkdown || '').match(/```(?:lean4?|Lean\s*4?)\s*\n([\s\S]*?)```/i);
    return m ? m[1].trim() : '';
  }

  function sendAiMessage(promptText, displayLabel, opts = {}) {
    abortChatStream();
    if (state.chat.historyOpen) toggleChatHistoryPanel(false);
    if (state.chat.rosettaOpen) toggleRosettaPanel(false);

    const msgs = state.chat.messages;
    if (msgs.length >= 2 && msgs[msgs.length - 1].role === 'assistant' && !msgs[msgs.length - 1].content.trim()) {
      msgs.splice(-2, 2);
    }

    state.chat.messages.push({ role: 'user', content: promptText, display: displayLabel || promptText });
    const assistantMsg = { role: 'assistant', content: '' };
    state.chat.messages.push(assistantMsg);
    updateTutorEmptyState();
    persistCurrentChat();

    const nodes = renderChatThread(ui.drawerChat, state.chat.messages);
    const activeBubble = nodes[nodes.length - 1];
    state.chat.streaming = true;
    ui.drawerSendBtn.innerHTML = ICONS.stop;
    ui.drawerSendBtn.title = 'Stop generating';

    const retryFn = () => {
      state.chat.messages.splice(-2, 2);
      sendAiMessage(promptText, displayLabel, opts);
    };

    function resetSendBtn() {
      state.chat.streaming = false;
      ui.drawerSendBtn.innerHTML = ICONS.send;
      ui.drawerSendBtn.title = 'Send';
    }

    let port;
    try {
      port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
    } catch (_) {
      resetSendBtn();
      renderChatError(activeBubble.contentEl, 'Could not reach the Lean Lens service worker. Try again.', { onRetry: retryFn });
      return;
    }

    state.chat.port = port;
    const chatRenderer = window.LSB_GENUI.createStreamingRenderer(activeBubble.contentEl, activeBubble.callbacks);
    const streamScheduler = window.LSB_GENUI.createStreamScheduler(() => {
      const wasNearBottom = ui.drawerChat.scrollHeight - ui.drawerChat.scrollTop - ui.drawerChat.clientHeight < 90;
      chatRenderer.update(assistantMsg.content);
      if (wasNearBottom) {
        ui.drawerChat.scrollTop = ui.drawerChat.scrollHeight;
      }
    }, 48);
    state.chat.scheduler = streamScheduler;
    let settled = false;

    port.onDisconnect.addListener(() => {
      if (settled) return;
      settled = true;
      streamScheduler.flush();
      state.chat.scheduler = null;
      state.chat.port = null;
      resetSendBtn();
      if (!assistantMsg.content.trim()) {
        renderChatError(activeBubble.contentEl, 'Connection closed before a reply arrived.', { onRetry: retryFn });
      } else {
        chatRenderer.finalize(assistantMsg.content);
        activeBubble.actionsEl.style.display = 'flex';
        persistCurrentChat({ immediate: true });
      }
    });

    port.onMessage.addListener((ev) => {
      if (ev.type === 'delta') {
        assistantMsg.content += ev.text;
        streamScheduler.schedule();
      } else if (ev.type === 'done') {
        settled = true;
        streamScheduler.flush();
        state.chat.scheduler = null;
        resetSendBtn();
        if (!assistantMsg.content.trim()) {
          const reason = ev.finishReason === 'content_filter'
            ? 'The provider filtered this response.'
            : 'The model returned an empty response.';
          renderChatError(activeBubble.contentEl, reason, { onRetry: retryFn, showSettingsBtn: true });
        } else {
          chatRenderer.finalize(assistantMsg.content);
          const wasNearBottom = ui.drawerChat.scrollHeight - ui.drawerChat.scrollTop - ui.drawerChat.clientHeight < 110;
          activeBubble.actionsEl.style.display = 'flex';
          persistCurrentChat({ immediate: true });
          if (wasNearBottom) {
            ui.drawerChat.scrollTop = ui.drawerChat.scrollHeight;
          }
          if (typeof opts.onDone === 'function') {
            try { opts.onDone(assistantMsg.content); } catch (_) {}
          }
        }
        try { port.disconnect(); } catch (_) {}
        state.chat.port = null;
      } else if (ev.type === 'aborted') {
        settled = true;
        streamScheduler.flush();
        state.chat.scheduler = null;
        resetSendBtn();
        if (!assistantMsg.content.trim()) {
          activeBubble.contentEl.innerHTML = '<div class="lsb-thinking">Stopped.</div>';
        } else {
          chatRenderer.finalize(assistantMsg.content);
          activeBubble.actionsEl.style.display = 'flex';
          persistCurrentChat({ immediate: true });
        }
        try { port.disconnect(); } catch (_) {}
        state.chat.port = null;
      } else if (ev.type === 'error') {
        settled = true;
        streamScheduler.cancel();
        state.chat.scheduler = null;
        resetSendBtn();
        renderChatError(activeBubble.contentEl, ev.message, {
          showSettingsBtn: ev.code === 'NO_API_KEY',
          onRetry: ev.code === 'NO_API_KEY' ? null : retryFn
        });
        try { port.disconnect(); } catch (_) {}
        state.chat.port = null;
      }
    });

    port.postMessage({
      type: 'chat',
      messages: state.chat.messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
      pageContext: {
        surface: 'sidepanel',
        title: state.activePage.title,
        url: state.activePage.url,
        surroundingText: state.activePage.excerpt
      }
    });
  }

  // ---------------- Rosetta Stone Translator & Lean Symbol Composer ----------------
  function toggleRosettaPanel(force) {
    const next = typeof force === 'boolean' ? force : !state.chat.rosettaOpen;
    state.chat.rosettaOpen = next;
    if (next && state.chat.historyOpen) toggleChatHistoryPanel(false);
    if (ui.rosettaPanel) ui.rosettaPanel.style.display = next ? 'flex' : 'none';
    if (ui.rosettaBtn) ui.rosettaBtn.classList.toggle('active', next);
    if (next) setTimeout(() => ui.rosettaInput?.focus(), 40);
  }

  if (ui.rosettaBtn) ui.rosettaBtn.addEventListener('click', () => toggleRosettaPanel());
  if (ui.rosettaClose) ui.rosettaClose.addEventListener('click', () => toggleRosettaPanel(false));

  ui.rosettaLangBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chat.rosettaLang = btn.dataset.lang || 'Auto';
      ui.rosettaLangBtns.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  if (ui.rosettaSubmit) {
    ui.rosettaSubmit.addEventListener('click', () => {
      const snippet = (ui.rosettaInput?.value || '').trim();
      if (!snippet) {
        showToast('Paste a code snippet to translate first');
        ui.rosettaInput?.focus();
        return;
      }
      const lang = state.chat.rosettaLang || 'Auto';
      const autoRun = Boolean(ui.rosettaAutorun?.checked);
      const langHint = lang === 'Auto' ? 'the source language' : lang;
      const prompt = `Translate this ${langHint} snippet into idiomatic, complete, runnable Lean 4 code.\n1. Show a side-by-side \`compare\` GenUI card comparing ${lang === 'Auto' ? 'the original language' : lang} with Lean 4 (make sure the Lean 4 tab compiles cleanly on its own with a small \`#eval\` check at the bottom).\n2. Explain the 2–3 key Lean 4 differences calmly (immutability, algebraic types, totality, etc.).\n\n\`\`\`${lang === 'Auto' ? '' : lang.toLowerCase()}\n${snippet}\n\`\`\``;
      const label = `Translate ${lang === 'Auto' ? 'Code' : lang} → Lean 4`;
      ui.rosettaInput.value = '';
      sendAiMessage(prompt, label, {
        onDone: async (reply) => {
          if (!autoRun) return;
          const leanCode = extractFirstLeanSnippet(reply);
          if (leanCode) {
            await runInSandbox(leanCode);
            const active = getActiveSandboxTab();
            if (active) {
              if (active.loaded) {
                verifyAfterTranslate(active).catch?.(() => {});
              } else {
                active.pendingVerifyAfterTranslate = true;
              }
            }
            showToast('Loaded translated Lean 4 — verifying with Lean 4...');
          }
        }
      });
    });
  }

  function setupDrawerLeanSymbols() {
    if (!window.LSB_GENUI?.attachLeanSymbolInput) return;
    window.LSB_GENUI.attachLeanSymbolInput(ui.drawerInput, ui.drawerSymHint);
    if (!ui.drawerSymPalette || !ui.drawerSymToggle) return;

    ui.drawerSymPalette.textContent = '';
    for (const item of window.LSB_GENUI.LEAN_QUICK_SYMBOLS || []) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lsb-sym-key';
      b.textContent = item.sym;
      b.title = item.tip;
      b.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const input = ui.drawerInput;
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? input.value.length;
        input.value = input.value.slice(0, start) + item.sym + input.value.slice(end);
        const pos = start + item.sym.length;
        input.focus();
        input.setSelectionRange(pos, pos);
        autoResizeComposer(input);
      });
      ui.drawerSymPalette.appendChild(b);
    }

    ui.drawerSymToggle.addEventListener('click', () => {
      state.chat.symPaletteOpen = !state.chat.symPaletteOpen;
      ui.drawerSymPalette.style.display = state.chat.symPaletteOpen ? 'flex' : 'none';
      ui.drawerSymToggle.classList.toggle('active', state.chat.symPaletteOpen);
      if (state.chat.symPaletteOpen) ui.drawerInput.focus();
    });
  }
  setupDrawerLeanSymbols();

  ui.historyBtn.addEventListener('click', () => {
    if (state.chat.rosettaOpen) toggleRosettaPanel(false);
    toggleChatHistoryPanel();
  });
  ui.historyClearAll.addEventListener('click', async () => {
    const ids = state.chatHistory.map((c) => c.id).filter(Boolean);
    state.chatHistory = [];
    await saveGlobal('lsb_chat_history', []);
    if (ids.length) {
      try { await chrome.storage.local.remove(ids.map(chatStorageKey)); } catch (_) {}
    }
    renderChatHistoryList();
    showToast('Cleared chat history');
  });
  document.querySelector('.lsb-drawer-clear-chat').addEventListener('click', () => startNewChat(true));

  document.querySelectorAll('.lsb-starter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const k = pill.dataset.starter;
      if (k === 'translate') {
        toggleRosettaPanel(true);
        return;
      }
      const langs = state.settings.analogyLanguages || 'Rust, Go, TypeScript';
      const title = state.activePage.title || 'this chapter';
      const prompts = {
        summary: `Walk me through ${title} slowly and conversationally from first principles, one concept at a time (1–3 short lines between tiny complete Lean 4 examples, no bullet-point walls, no quiz at the end).`,
        hints: `Create a Socratic 3-step \`hint_ladder\` GenUI card for a key exercise or concept from ${title} (Hint 1: direction only, Hint 2: function signature or tactic skeleton, Hint 3: complete runnable Lean 4 solution).`,
        compare: `Take the main Lean 4 concept on ${title} and compare it with ${langs} using a \`compare\` GenUI widget, explaining each difference briefly and clearly.`
      };
      if (prompts[k]) sendAiMessage(prompts[k], pill.textContent.trim());
    });
  });

  function autoResizeComposer(el) {
    if (!el) return;
    if (!el.value) {
      el.style.height = '';
      el.style.overflowY = 'hidden';
      return;
    }
    if (el.clientWidth < 40) return;
    el.style.height = 'auto';
    const maxH = 168;
    const nextH = Math.min(el.scrollHeight || 0, maxH);
    if (nextH > 0) el.style.height = `${nextH}px`;
    el.style.overflowY = (el.scrollHeight || 0) > maxH ? 'auto' : 'hidden';
  }

  async function handleSidePanelMicPermission() {
    let permState = 'prompt';
    try {
      if (navigator.permissions?.query) {
        const res = await navigator.permissions.query({ name: 'microphone' });
        permState = res?.state || 'prompt';
      }
    } catch (_) {}

    if (permState === 'denied') {
      showToast('Microphone blocked — allow it in Chrome site settings for Lean Lens');
      return;
    }

    try {
      if (chrome?.tabs?.create && chrome?.runtime?.getURL) {
        await chrome.tabs.create({ url: chrome.runtime.getURL('src/permissions/mic.html') });
        showToast('Allow microphone once in the new tab, then tap the mic again');
        return;
      }
    } catch (_) {}
    showToast('Allow microphone permission for Lean Lens to use voice dictation');
  }

  if (window.LSB_GENUI?.attachVoiceInput && ui.drawerInput && ui.drawerMicBtn) {
    drawerVoice = window.LSB_GENUI.attachVoiceInput({
      inputEl: ui.drawerInput,
      buttonEl: ui.drawerMicBtn,
      statusEl: ui.drawerVoiceStatus,
      onUpdate: () => autoResizeComposer(ui.drawerInput),
      onError: (msg) => showToast(msg),
      onPermissionNeeded: () => {
        handleSidePanelMicPermission();
      }
    });
  }

  ui.drawerInput.addEventListener('input', () => autoResizeComposer(ui.drawerInput));
  ui.drawerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      if (typeof ui.drawerForm.requestSubmit === 'function') {
        ui.drawerForm.requestSubmit();
      } else {
        ui.drawerForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    }
  });

  ui.drawerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    drawerVoice?.cancel?.();
    if (state.chat.streaming) {
      abortChatStream();
      return;
    }
    const q = ui.drawerInput.value.trim();
    if (!q) return;
    ui.drawerInput.value = '';
    autoResizeComposer(ui.drawerInput);
    sendAiMessage(q, q);
  });

  function sanitizeSavedSummary(raw) {
    let text = String(raw || '').replace(/```genui[\s\S]*?```/g, '').trim();
    if (!text) return '';
    // Repair any unclosed code fence left over from older truncated saves
    const fences = text.match(/```/g) || [];
    if (fences.length % 2 === 1) {
      text += '\n```';
    }
    return text;
  }

  function formatHighlightDisplay(raw) {
    return String(raw || '')
      .replace(/([A-Za-z0-9_)\]}])Run([A-Z])/g, '$1\n$2')
      .replace(/(\bdatatype:|\bfollows:)(def|inductive|structure|theorem|example)\b/g, '$1\n$2')
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // ---------------- Vocab Deck Tab ----------------
  function renderVocabTab() {
    const q = (ui.vocabSearch.value || '').trim().toLowerCase();
    const list = state.vocab.filter(
      (v) => !q || v.term.toLowerCase().includes(q) || (v.summary || '').toLowerCase().includes(q)
    );
    ui.vocabList.textContent = '';

    if (!list.length) {
      ui.vocabList.innerHTML = q
        ? '<div class="lsb-empty">No saved terms match your filter.</div>'
        : '<div class="lsb-empty">No saved terms yet.<br/>Highlight any concept or symbol on a page and click <strong>+ Deck</strong>.</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    for (const v of list) {
      const card = document.createElement('div');
      card.className = 'lsb-item-card lsb-vocab-card';

      const head = document.createElement('div');
      head.className = 'lsb-item-head';
      const title = document.createElement('strong');
      title.className = 'lsb-vocab-title';
      title.textContent = v.term;

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'lsb-card-close-btn';
      del.innerHTML = ICONS.close;
      del.title = 'Remove from deck';
      del.addEventListener('click', async () => {
        state.vocab = state.vocab.filter((x) => x.id !== v.id);
        await saveGlobal('lsb_vocab', state.vocab);
        renderVocabTab();
      });
      head.append(title, del);

      const summaryMd = sanitizeSavedSummary(v.summary);
      const body = document.createElement('div');
      body.className = 'lsb-vocab-body';

      const isLong = summaryMd.length > 340 || (summaryMd.match(/```/g) || []).length >= 4;
      if (isLong) body.classList.add('is-clamped');

      if (summaryMd && window.LSB_GENUI?.renderMessageInto) {
        window.LSB_GENUI.renderMessageInto(body, summaryMd, {
          onCopy: (txt) => {
            copyToClipboard(txt);
            showToast('Code copied');
          },
          onRunLean: (code) => runInSandbox(code)
        });
      } else {
        body.textContent = summaryMd || 'No explanation saved yet.';
      }
      card.append(head, body);

      if (v.analogy) {
        const an = document.createElement('div');
        an.className = 'lsb-item-analogy';
        an.textContent = v.analogy;
        card.appendChild(an);
      }

      const foot = document.createElement('div');
      foot.className = 'lsb-card-foot';

      const safeVocabUrl = safeHttpUrl(v.pageUrl);
      if (safeVocabUrl) {
        const link = document.createElement('a');
        link.className = 'lsb-item-link';
        link.href = safeVocabUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.innerHTML = `<span>${window.LSB_GENUI.escapeHtml(v.pageTitle || safeVocabUrl)}</span>${ICONS.arrowUpRight}`;
        foot.appendChild(link);
      } else {
        foot.appendChild(document.createElement('span'));
      }

      const footActs = document.createElement('div');
      footActs.className = 'lsb-card-foot-acts';

      if (isLong) {
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'lsb-expand-link';
        toggleBtn.textContent = 'Expand';
        toggleBtn.addEventListener('click', () => {
          const clamped = body.classList.toggle('is-clamped');
          toggleBtn.textContent = clamped ? 'Expand' : 'Collapse';
        });
        footActs.appendChild(toggleBtn);
      }

      if (summaryMd) {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'lsb-card-mini-btn';
        copyBtn.title = 'Copy explanation';
        copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
        copyBtn.addEventListener('click', () => {
          copyToClipboard(summaryMd);
          showToast('Explanation copied');
        });
        footActs.appendChild(copyBtn);
      }

      foot.appendChild(footActs);
      card.appendChild(foot);
      frag.appendChild(card);
    }
    ui.vocabList.appendChild(frag);
  }

  let vocabSearchTimer = null;
  function scheduleVocabRender() {
    clearTimeout(vocabSearchTimer);
    vocabSearchTimer = setTimeout(renderVocabTab, 120);
  }

  ui.vocabSearch.addEventListener('input', scheduleVocabRender);
  document.querySelector('.lsb-export-vocab').addEventListener('click', () => {
    if (!state.vocab.length) { showToast('Vocab Deck is empty'); return; }
    const lines = ['# Lean Lens — Personal Vocab Deck', ''];
    for (const v of state.vocab) {
      lines.push(`## ${v.term}`);
      if (v.summary) lines.push(v.summary);
      if (v.analogy) lines.push(`- **Analogy:** ${v.analogy}`);
      if (v.pageUrl) lines.push(`- **Source:** [${v.pageTitle || v.pageUrl}](${v.pageUrl})`);
      lines.push('');
    }
    downloadMarkdown('lean-lens-vocab.md', lines.join('\n'));
    showToast('Exported vocab deck (.md)');
  });

  // ---------------- Notes & Highlights Tab (Live Synced to Active Page) ----------------
  function renderNotesTab() {
    const totalDone = Object.keys(state.completed).length;
    const pk = state.activePage.pageKey;
    const pins = state.activePage.pins || [];
    const highlights = state.activePage.highlights || [];
    ui.completeCb.disabled = !pk;
    ui.completeCb.checked = Boolean(pk && state.completed[pk]);

    const parts = [
      `${totalDone} chapter${totalDone === 1 ? '' : 's'} done`,
      `${highlights.length} highlight${highlights.length === 1 ? '' : 's'}`
    ];
    if (state.activePage.strokesCount > 0) {
      parts.push(`${state.activePage.strokesCount} stroke${state.activePage.strokesCount === 1 ? '' : 's'}`);
    }
    ui.progressMeta.textContent = parts.join(' · ');

    ui.notesList.textContent = '';

    if (ui.clearAllHlBtn) {
      ui.clearAllHlBtn.style.display = highlights.length > 0 ? 'inline-flex' : 'none';
    }

    if (!pins.length && !highlights.length) {
      ui.notesList.innerHTML = '<div class="lsb-empty">No sticky notes or highlights on this page yet.<br/>Press <strong>Alt + N</strong> to drop a note, or highlight text to mark it.</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    for (const pin of pins) {
      const card = document.createElement('div');
      card.className = 'lsb-item-card lsb-note-card clickable';

      const head = document.createElement('div');
      head.className = 'lsb-item-head';
      const badge = document.createElement('span');
      badge.className = 'lsb-note-badge badge-pin';
      badge.innerHTML = `${ICONS.pin}<span>Sticky Note</span>`;
      const jump = document.createElement('span');
      jump.className = 'lsb-note-jump';
      jump.innerHTML = `<span>Jump</span>${ICONS.arrowUpRight}`;
      head.append(badge, jump);

      const body = document.createElement('div');
      body.className = 'lsb-note-quote';
      body.textContent = pin.text || '(Empty note)';
      card.append(head, body);

      card.addEventListener('click', () => {
        sendToActivePage({ type: 'LSB_SCROLL_TO_PIN', pinId: pin.id });
      });
      frag.appendChild(card);
    }

    const hlMeta = {
      yellow: { label: 'Key Idea', cls: 'badge-yellow' },
      blue: { label: 'Revisit', cls: 'badge-blue' },
      coral: { label: 'Revisit', cls: 'badge-coral' },
      mint: { label: 'Mastered', cls: 'badge-mint' }
    };

    for (const hl of highlights) {
      const meta = hlMeta[hl.color] || hlMeta.yellow;
      const card = document.createElement('div');
      card.className = `lsb-item-card lsb-note-card clickable tone-${hl.color || 'yellow'}`;

      const head = document.createElement('div');
      head.className = 'lsb-item-head';

      const badge = document.createElement('span');
      badge.className = `lsb-note-badge ${meta.cls}`;
      badge.innerHTML = `<span class="lsb-note-dot" aria-hidden="true"></span><span>${meta.label}</span>`;

      const rightActs = document.createElement('div');
      rightActs.className = 'lsb-note-head-acts';
      const jump = document.createElement('span');
      jump.className = 'lsb-note-jump';
      jump.innerHTML = `<span>Jump</span>${ICONS.arrowUpRight}`;

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'lsb-card-close-btn';
      del.title = 'Remove highlight';
      del.innerHTML = ICONS.close;
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        sendToActivePage({ type: 'LSB_REMOVE_HL', hlId: hl.id });
      });
      rightActs.append(jump, del);
      head.append(badge, rightActs);

      const displayQuote = formatHighlightDisplay(hl.quote);
      const body = document.createElement('div');
      body.className = 'lsb-note-quote';
      body.textContent = displayQuote;

      const isLongQuote = displayQuote.length > 220 || displayQuote.split('\n').length > 4;
      if (isLongQuote) body.classList.add('is-clamped');
      card.append(head, body);

      if (isLongQuote) {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'lsb-expand-link lsb-note-more';
        moreBtn.textContent = 'Show more';
        moreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const clamped = body.classList.toggle('is-clamped');
          moreBtn.textContent = clamped ? 'Show more' : 'Show less';
        });
        card.appendChild(moreBtn);
      }

      card.addEventListener('click', () => {
        sendToActivePage({ type: 'LSB_SCROLL_TO_HL', hlId: hl.id });
      });
      frag.appendChild(card);
    }
    ui.notesList.appendChild(frag);
  }

  // ---------------- Cross-Chapter Visual Mastery Map ----------------
  function switchNotesView(view) {
    state.notesView = view === 'mastery' ? 'mastery' : 'page';
    ui.notesSubtabs.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.notesView === state.notesView);
    });
    if (ui.notesPageView) ui.notesPageView.style.display = state.notesView === 'page' ? 'flex' : 'none';
    if (ui.masteryView) ui.masteryView.style.display = state.notesView === 'mastery' ? 'flex' : 'none';
    if (state.notesView === 'mastery') {
      renderMasteryMap();
    } else {
      renderNotesTab();
    }
  }

  ui.notesSubtabs.forEach((btn) => {
    btn.addEventListener('click', () => switchNotesView(btn.dataset.notesView));
  });

  function friendlyChapterName(pageKey, completedEntry) {
    if (completedEntry?.title) return completedEntry.title;
    try {
      const u = new URL(pageKey);
      const parts = u.pathname.split('/').filter(Boolean);
      const last = parts[parts.length - 1] || u.hostname;
      return decodeURIComponent(last)
        .replace(/\.html?$/i, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    } catch (_) {
      return pageKey;
    }
  }

  async function markHighlightMasteredInStorage(storageKey, pageKey, hlId) {
    try {
      const data = await chrome.storage.local.get(storageKey);
      const pageData = data[storageKey];
      if (!pageData || !Array.isArray(pageData.highlights)) return;
      const target = pageData.highlights.find((h) => h.id === hlId);
      if (!target) return;
      target.color = 'mint';
      await chrome.storage.local.set({ [storageKey]: pageData });
      if (state.activePage.pageKey === pageKey) {
        sendToActivePage({ type: 'LSB_RECOLOR_HL', hlId, color: 'mint' });
      }
      showToast('Marked highlight as Mastered');
      renderMasteryMap();
    } catch (_) {}
  }

  async function readMasterySnapshot() {
    const wants = (k) => k === 'lsb_completed' || k === 'lsb_vocab' || k.startsWith('lsb_page:');
    try {
      if (chrome?.storage?.local?.getKeys) {
        const keys = await chrome.storage.local.getKeys();
        const needed = keys.filter(wants);
        return needed.length ? await chrome.storage.local.get(needed) : {};
      }
    } catch (_) {}
    try {
      const raw = await chrome.storage.local.get(null);
      const filtered = {};
      for (const k of Object.keys(raw)) {
        if (wants(k)) filtered[k] = raw[k];
      }
      return filtered;
    } catch (_) {
      return {};
    }
  }

  async function renderMasteryMap() {
    if (!ui.masteryView) return;
    const all = await readMasterySnapshot();

    const completedMap = all.lsb_completed && typeof all.lsb_completed === 'object' ? all.lsb_completed : {};
    const vocabCount = Array.isArray(all.lsb_vocab) ? all.lsb_vocab.length : state.vocab.length;

    let totalYellow = 0;
    let totalRevisit = 0;
    let totalMastered = 0;
    const revisitItems = [];
    const chapterMap = new Map();

    for (const [pk, entry] of Object.entries(completedMap)) {
      chapterMap.set(pk, {
        pageKey: pk,
        url: entry?.url || pk,
        title: friendlyChapterName(pk, entry),
        completed: true,
        yellow: 0,
        revisit: 0,
        mastered: 0,
        pins: 0
      });
    }

    for (const [k, val] of Object.entries(all)) {
      if (!k.startsWith('lsb_page:') || !val || typeof val !== 'object') continue;
      const pk = k.slice('lsb_page:'.length);
      const hls = Array.isArray(val.highlights) ? val.highlights : [];
      const pins = Array.isArray(val.pins) ? val.pins : [];
      if (!hls.length && !pins.length && !chapterMap.has(pk)) continue;

      const ch = chapterMap.get(pk) || {
        pageKey: pk,
        url: pk,
        title: friendlyChapterName(pk, completedMap[pk]),
        completed: Boolean(completedMap[pk]),
        yellow: 0,
        revisit: 0,
        mastered: 0,
        pins: 0
      };
      ch.pins = pins.length;

      for (const hl of hls) {
        if (hl.color === 'mint') {
          ch.mastered++;
          totalMastered++;
        } else if (hl.color === 'blue' || hl.color === 'coral') {
          ch.revisit++;
          totalRevisit++;
          revisitItems.push({
            storageKey: k,
            pageKey: pk,
            url: ch.url,
            chapterTitle: ch.title,
            hl
          });
        } else {
          ch.yellow++;
          totalYellow++;
        }
      }
      chapterMap.set(pk, ch);
    }

    const totalMarks = totalMastered + totalYellow + totalRevisit;
    const masteryPct = totalMarks > 0 ? Math.round((totalMastered / totalMarks) * 100) : 0;
    const chaptersDone = Object.keys(completedMap).length;

    const frag = document.createDocumentFragment();

    // 1. Visual Mastery Overview Card
    const summaryCard = document.createElement('div');
    summaryCard.className = 'lsb-item-card lsb-mastery-card';
    const pctMastered = totalMarks ? (totalMastered / totalMarks) * 100 : 0;
    const pctYellow = totalMarks ? (totalYellow / totalMarks) * 100 : 0;
    const pctRevisit = totalMarks ? (totalRevisit / totalMarks) * 100 : 0;

    summaryCard.innerHTML = `
      <div class="lsb-mastery-head">
        <span class="lsb-mastery-title">Mastery Overview</span>
        <span class="lsb-mastery-pct">${totalMarks ? `${masteryPct}% mastered` : 'Start highlighting'}</span>
      </div>
      <div class="lsb-mastery-bar" title="Mastered: ${totalMastered} · Key Ideas: ${totalYellow} · Revisit: ${totalRevisit}">
        <span class="lsb-mbar-seg seg-mint" style="width:${pctMastered.toFixed(1)}%"></span>
        <span class="lsb-mbar-seg seg-yellow" style="width:${pctYellow.toFixed(1)}%"></span>
        <span class="lsb-mbar-seg seg-blue" style="width:${pctRevisit.toFixed(1)}%"></span>
      </div>
      <div class="lsb-mastery-grid">
        <div class="lsb-mstat"><strong class="lsb-mstat-num">${chaptersDone}</strong><span>Chapters</span></div>
        <div class="lsb-mstat"><strong class="lsb-mstat-num tone-mint">${totalMastered}</strong><span>Mastered</span></div>
        <div class="lsb-mstat"><strong class="lsb-mstat-num tone-blue">${totalRevisit}</strong><span>Revisit</span></div>
        <div class="lsb-mstat"><strong class="lsb-mstat-num">${vocabCount}</strong><span>Vocab</span></div>
      </div>
    `;
    frag.appendChild(summaryCard);

    // 2. Weak Spots / Revisit Queue Across All Chapters
    const revHeader = document.createElement('div');
    revHeader.className = 'lsb-mastery-sec-head';
    revHeader.innerHTML = `<span>Weak Spots · Revisit Queue</span><span class="lsb-mastery-count">${revisitItems.length}</span>`;
    frag.appendChild(revHeader);

    if (!revisitItems.length) {
      const emptyRev = document.createElement('div');
      emptyRev.className = 'lsb-empty lsb-empty-sm';
      emptyRev.innerHTML = 'No items marked <strong>Revisit</strong> yet.<br/>Highlight tricky paragraphs in <strong>Blue</strong> on any chapter to collect them here.';
      frag.appendChild(emptyRev);
    } else {
      for (const item of revisitItems) {
        const card = document.createElement('div');
        card.className = 'lsb-item-card lsb-note-card tone-blue';

        const head = document.createElement('div');
        head.className = 'lsb-item-head';
        const chTag = document.createElement('span');
        chTag.className = 'lsb-note-badge badge-blue';
        chTag.innerHTML = `<span class="lsb-note-dot" aria-hidden="true"></span><span>${window.LSB_GENUI.escapeHtml(item.chapterTitle.slice(0, 32))}</span>`;

        const safeItemUrl = safeHttpUrl(item.url);
        if (safeItemUrl) {
          const openLink = document.createElement('a');
          openLink.className = 'lsb-item-link';
          openLink.href = safeItemUrl;
          openLink.target = '_blank';
          openLink.rel = 'noopener noreferrer';
          openLink.innerHTML = `<span>Open</span>${ICONS.arrowUpRight}`;
          head.append(chTag, openLink);
        } else {
          head.append(chTag);
        }

        const body = document.createElement('div');
        body.className = 'lsb-note-quote is-clamped';
        body.textContent = formatHighlightDisplay(item.hl.quote);

        const foot = document.createElement('div');
        foot.className = 'lsb-card-foot';

        const drillBtn = document.createElement('button');
        drillBtn.type = 'button';
        drillBtn.className = 'lsb-card-mini-btn lsb-drill-btn';
        drillBtn.textContent = 'Drill in Tutor';
        drillBtn.addEventListener('click', () => {
          switchTab('ai');
          sendAiMessage(
            `I marked this snippet from "${item.chapterTitle}" as Revisit because I want to master it. Teach it to me cleanly from first principles with tiny runnable Lean 4 examples:\n\n${formatHighlightDisplay(item.hl.quote)}`,
            `Drill: ${item.chapterTitle.slice(0, 30)}`
          );
        });

        const masteredBtn = document.createElement('button');
        masteredBtn.type = 'button';
        masteredBtn.className = 'lsb-card-mini-btn lsb-mastered-btn';
        masteredBtn.textContent = '✓ Mark Mastered';
        masteredBtn.addEventListener('click', () => {
          markHighlightMasteredInStorage(item.storageKey, item.pageKey, item.hl.id);
        });

        foot.append(drillBtn, masteredBtn);
        card.append(head, body, foot);
        frag.appendChild(card);
      }
    }

    // 3. Studied Chapters Breakdown
    const chapters = [...chapterMap.values()].sort((a, b) => Number(b.completed) - Number(a.completed) || (b.revisit + b.yellow + b.mastered) - (a.revisit + a.yellow + a.mastered));
    if (chapters.length) {
      const chHeader = document.createElement('div');
      chHeader.className = 'lsb-mastery-sec-head';
      chHeader.innerHTML = `<span>Studied Chapters</span><span class="lsb-mastery-count">${chapters.length}</span>`;
      frag.appendChild(chHeader);

      for (const ch of chapters) {
        const safeChUrl = safeHttpUrl(ch.url);
        const row = document.createElement(safeChUrl ? 'a' : 'div');
        row.className = 'lsb-chapter-row';
        if (safeChUrl) {
          row.href = safeChUrl;
          row.target = '_blank';
          row.rel = 'noopener noreferrer';
        }

        const top = document.createElement('div');
        top.className = 'lsb-chapter-row-top';
        const title = document.createElement('span');
        title.className = 'lsb-chapter-row-title';
        title.textContent = ch.title;
        const badge = document.createElement('span');
        badge.className = ch.completed ? 'lsb-ch-done' : 'lsb-ch-progress';
        badge.textContent = ch.completed ? '✓ Done' : 'In progress';
        top.append(title, badge);

        const pills = document.createElement('div');
        pills.className = 'lsb-chapter-row-meta';
        const chips = [];
        if (ch.mastered) chips.push(`<span class="tone-mint">● ${ch.mastered} Mastered</span>`);
        if (ch.yellow) chips.push(`<span class="tone-yellow">● ${ch.yellow} Key Idea</span>`);
        if (ch.revisit) chips.push(`<span class="tone-blue">● ${ch.revisit} Revisit</span>`);
        if (ch.pins) chips.push(`<span>${ch.pins} Note${ch.pins === 1 ? '' : 's'}</span>`);
        pills.innerHTML = chips.length ? chips.join('<span class="lsb-dot-sep">·</span>') : '<span>Marked complete</span>';

        row.append(top, pills);
        frag.appendChild(row);
      }
    }

    ui.masteryView.replaceChildren(frag);
  }

  let masteryRenderTimer = null;
  function scheduleMasteryRender() {
    clearTimeout(masteryRenderTimer);
    masteryRenderTimer = setTimeout(renderMasteryMap, 180);
  }

  ui.completeCb.addEventListener('change', async () => {
    const pk = state.activePage.pageKey;
    if (!pk) return;
    if (ui.completeCb.checked) {
      state.completed[pk] = { title: state.activePage.title, url: state.activePage.url, completedAt: Date.now() };
      showToast('Chapter marked complete');
    } else {
      delete state.completed[pk];
    }
    await saveGlobal('lsb_completed', state.completed);
    renderNotesTab();
  });

  if (ui.clearAllHlBtn) {
    ui.clearAllHlBtn.addEventListener('click', async () => {
      await sendToActivePage({ type: 'LSB_CLEAR_ALL_HL' });
      showToast('Cleared page highlights');
    });
  }

  document.querySelector('.lsb-export-notes').addEventListener('click', () => {
    const title = state.activePage.title || 'notes';
    const lines = [`# ${title}`, `Source: ${state.activePage.url || ''}`, ''];
    if (state.activePage.highlights.length) {
      lines.push('## Highlights', '');
      for (const h of state.activePage.highlights) lines.push(`- [${h.color}] "${h.quote}"`);
      lines.push('');
    }
    if (state.activePage.pins.length) {
      lines.push('## Sticky Notes', '');
      for (const p of state.activePage.pins) lines.push(`- ${(p.text || '').replace(/\n/g, '\n  ')}`);
      lines.push('');
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'notes';
    downloadMarkdown(`lean-lens-${slug}.md`, lines.join('\n'));
    showToast('Exported page notes (.md)');
  });

  // ---------------- Settings Tab ----------------
  let lastSavedSettingsJson = '';

  function clampFontScale(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return 100;
    const snapped = Math.round(num / FONT_SCALE_STEP) * FONT_SCALE_STEP;
    return Math.max(FONT_SCALE_MIN, Math.min(FONT_SCALE_MAX, snapped));
  }

  function editorFontSizeForScale(scale) {
    return Math.max(10, Math.min(24, Math.round(14 * (clampFontScale(scale) / 100))));
  }

  function pushFontSizeToSandboxTab(tab) {
    if (!tab?.loaded) return;
    const fontSize = editorFontSizeForScale(state.settings.fontScale);
    sendSandboxBridgeCommand(tab, { action: 'setFontSize', fontSize }, 450).catch?.(() => {});
  }

  function applyFontScale(scale, opts = {}) {
    const s = clampFontScale(scale);
    document.documentElement.style.setProperty('--lsb-scale', String(s / 100));
    if (ui.fontResetBtn) ui.fontResetBtn.textContent = `${s}%`;
    if (ui.fontDecBtn) ui.fontDecBtn.disabled = s <= FONT_SCALE_MIN;
    if (ui.fontIncBtn) ui.fontIncBtn.disabled = s >= FONT_SCALE_MAX;
    autoResizeComposer(ui.drawerInput);
    if (!opts.skipSandbox) {
      for (const tab of state.sandbox.tabs) {
        pushFontSizeToSandboxTab(tab);
      }
    }
    return s;
  }

  function setFontScalePreference(nextScale) {
    const s = clampFontScale(nextScale);
    if (s === clampFontScale(state.settings.fontScale)) {
      applyFontScale(s);
      return;
    }
    state.settings.fontScale = s;
    applyFontScale(s);
    savePreferencePatch({ fontScale: s }, `Text size: ${s}%`);
  }

  function getDepthSelection() {
    const active = ui.depthBtns.find((btn) => btn.classList.contains('active'));
    return active?.dataset.depth === 'deep' ? 'deep' : 'simple';
  }

  function setDepthSelection(depth) {
    const target = depth === 'deep' ? 'deep' : 'simple';
    ui.depthBtns.forEach((btn) => {
      const isActive = btn.dataset.depth === target;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  async function savePreferencePatch(patch, toastMsg) {
    state.settings = { ...state.settings, ...patch };
    lastSavedSettingsJson = JSON.stringify(state.settings);
    await saveGlobal('lsb_settings', state.settings);
    if (toastMsg) showToast(toastMsg);
  }

  function readSettingsForm() {
    return {
      provider: ui.setProvider.value,
      baseUrl: ui.setUrl.value.trim(),
      model: ui.setModel.value.trim(),
      apiKey: ui.setKey.value.trim(),
      analogyLanguages: ui.setLangs.value.trim() || 'Rust, Go, TypeScript',
      enableGenUI: ui.setGenui.checked,
      autoExplainOnSelect: ui.setAuto.checked,
      explainDepth: getDepthSelection(),
      fontScale: clampFontScale(state.settings.fontScale),
      customInstructions: ui.setCustom.value
    };
  }

  function syncQuickModelActive() {
    const activeModel = ui.setModel.value.trim();
    ui.quickModels.querySelectorAll('.lsb-qm-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.model === activeModel);
    });
  }

  function updateAdvancedPreview() {
    if (!ui.setAdvPreview) return;
    const model = ui.setModel.value.trim();
    let host = '';
    try {
      const raw = ui.setUrl.value.trim();
      if (raw) host = new URL(raw).host;
    } catch (_) {}
    ui.setAdvPreview.textContent = [model, host].filter(Boolean).join(' · ');
  }

  function renderQuickModelChips(providerId) {
    const preset = PROVIDER_PRESETS[providerId];
    ui.quickModels.textContent = '';

    if (ui.providerBadge) {
      ui.providerBadge.textContent = preset?.badge || 'Custom';
    }
    if (ui.setKey && preset?.keyPlaceholder) {
      ui.setKey.placeholder = preset.keyPlaceholder;
    }

    const models = preset?.quickModels || [];
    if (ui.modelsField) {
      ui.modelsField.style.display = models.length ? '' : 'none';
    }

    for (const m of models) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lsb-qm-chip';
      b.dataset.model = m;
      const dot = document.createElement('span');
      dot.className = 'lsb-qm-dot';
      dot.setAttribute('aria-hidden', 'true');
      const lbl = document.createElement('span');
      lbl.textContent = m;
      b.append(dot, lbl);
      b.addEventListener('click', () => {
        ui.setModel.value = m;
        syncQuickModelActive();
        updateAdvancedPreview();
      });
      ui.quickModels.appendChild(b);
    }

    syncQuickModelActive();
    updateAdvancedPreview();
  }

  function parseLangList(raw) {
    return String(raw || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function syncLangChipStates() {
    if (!ui.langChips) return;
    const activeSet = new Set(parseLangList(ui.setLangs.value).map((s) => s.toLowerCase()));
    ui.langChips.querySelectorAll('.lsb-lang-chip').forEach((btn) => {
      btn.classList.toggle('active', activeSet.has(btn.dataset.lang.toLowerCase()));
    });
  }

  function renderAnalogyLangChips() {
    if (!ui.langChips) return;
    ui.langChips.textContent = '';
    for (const lang of ANALOGY_LANG_OPTIONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lsb-lang-chip';
      b.dataset.lang = lang;
      b.innerHTML = '<svg class="lsb-lang-chk" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
      const lbl = document.createElement('span');
      lbl.textContent = lang;
      b.appendChild(lbl);
      b.addEventListener('click', () => {
        const list = parseLangList(ui.setLangs.value);
        const idx = list.findIndex((s) => s.toLowerCase() === lang.toLowerCase());
        if (idx >= 0) {
          list.splice(idx, 1);
        } else {
          list.push(lang);
        }
        ui.setLangs.value = list.join(', ');
        syncLangChipStates();
      });
      ui.langChips.appendChild(b);
    }
    syncLangChipStates();
  }

  function populateSettingsForm() {
    ui.setProvider.value = state.settings.provider || 'openserv';
    ui.setUrl.value = state.settings.baseUrl || '';
    ui.setModel.value = state.settings.model || '';
    ui.setKey.value = state.settings.apiKey || '';
    ui.setLangs.value = state.settings.analogyLanguages || 'Rust, Go, TypeScript';
    ui.setGenui.checked = state.settings.enableGenUI !== false;
    ui.setAuto.checked = Boolean(state.settings.autoExplainOnSelect);
    setDepthSelection(state.settings.explainDepth);
    applyFontScale(state.settings.fontScale, { skipSandbox: true });
    ui.setCustom.value = state.settings.customInstructions || '';
    renderQuickModelChips(ui.setProvider.value);
    renderAnalogyLangChips();
    const preset = PROVIDER_PRESETS[ui.setProvider.value];
    if (ui.setAdv) {
      ui.setAdv.open = Boolean(preset?.openAdvanced);
    }
  }

  ui.setProvider.addEventListener('change', () => {
    const preset = PROVIDER_PRESETS[ui.setProvider.value];
    if (preset) {
      if (preset.baseUrl) ui.setUrl.value = preset.baseUrl;
      if (preset.model) ui.setModel.value = preset.model;
      renderQuickModelChips(ui.setProvider.value);
      if (ui.setAdv) {
        ui.setAdv.open = Boolean(preset.openAdvanced);
      }
    }
  });

  ui.setModel.addEventListener('input', () => {
    syncQuickModelActive();
    updateAdvancedPreview();
  });
  ui.setUrl.addEventListener('input', () => updateAdvancedPreview());
  ui.setLangs.addEventListener('input', () => syncLangChipStates());

  ui.setGenui.addEventListener('change', () => {
    savePreferencePatch(
      { enableGenUI: ui.setGenui.checked },
      ui.setGenui.checked ? 'Interactive cards enabled' : 'Interactive cards off'
    );
  });

  ui.setAuto.addEventListener('change', () => {
    savePreferencePatch(
      { autoExplainOnSelect: ui.setAuto.checked },
      ui.setAuto.checked ? 'Auto-explain enabled' : 'Auto-explain off'
    );
  });

  ui.depthBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const depth = btn.dataset.depth === 'deep' ? 'deep' : 'simple';
      setDepthSelection(depth);
      savePreferencePatch(
        { explainDepth: depth },
        depth === 'deep' ? 'Explanation mode: Deep' : 'Explanation mode: Simple'
      );
    });
  });

  if (ui.fontDecBtn) {
    ui.fontDecBtn.addEventListener('click', () => {
      setFontScalePreference(clampFontScale(state.settings.fontScale) - FONT_SCALE_STEP);
    });
  }
  if (ui.fontIncBtn) {
    ui.fontIncBtn.addEventListener('click', () => {
      setFontScalePreference(clampFontScale(state.settings.fontScale) + FONT_SCALE_STEP);
    });
  }
  if (ui.fontResetBtn) {
    ui.fontResetBtn.addEventListener('click', () => {
      setFontScalePreference(100);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setFontScalePreference(clampFontScale(state.settings.fontScale) + FONT_SCALE_STEP);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      setFontScalePreference(clampFontScale(state.settings.fontScale) - FONT_SCALE_STEP);
    } else if (e.key === '0') {
      e.preventDefault();
      setFontScalePreference(100);
    }
  });

  if (ui.toggleKeyBtn) {
    ui.toggleKeyBtn.addEventListener('click', () => {
      const isPw = ui.setKey.type === 'password';
      ui.setKey.type = isPw ? 'text' : 'password';
      ui.toggleKeyBtn.innerHTML = isPw ? ICONS.eyeOff : ICONS.eye;
      ui.toggleKeyBtn.title = isPw ? 'Hide API key' : 'Show API key';
      ui.toggleKeyBtn.setAttribute('aria-label', isPw ? 'Hide API key' : 'Show API key');
    });
  }

  document.querySelector('.lsb-settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    state.settings = readSettingsForm();
    lastSavedSettingsJson = JSON.stringify(state.settings);
    await saveGlobal('lsb_settings', state.settings);
    showToast('Settings saved locally');
    ui.connStatus.textContent = 'Saved locally in Chrome storage.';
    ui.connStatus.className = 'lsb-conn-status ok';
  });

  document.querySelector('.lsb-test-conn').addEventListener('click', async () => {
    const tempSettings = readSettingsForm();
    state.settings = tempSettings;
    lastSavedSettingsJson = JSON.stringify(state.settings);
    await saveGlobal('lsb_settings', state.settings);
    ui.connStatus.textContent = 'Testing connection...';
    ui.connStatus.className = 'lsb-conn-status';
    chrome.runtime.sendMessage({ type: 'TEST_AI_CONNECTION', settings: tempSettings }, (res) => {
      if (res?.ok) {
        ui.connStatus.textContent = `✓ ${res.message}`;
        ui.connStatus.className = 'lsb-conn-status ok';
      } else {
        ui.connStatus.textContent = `✗ ${res?.message || 'Failed to connect'}`;
        ui.connStatus.className = 'lsb-conn-status err';
      }
    });
  });

  const deleteAllBtn = document.querySelector('.lsb-delete-all-data');
  if (deleteAllBtn) {
    deleteAllBtn.addEventListener('click', async () => {
      const ok = window.confirm('Delete all Lean Lens data (settings, chats, vocab, notes, highlights, sandbox state)? This cannot be undone.');
      if (!ok) return;
      try {
        clearTimeout(sandboxPersistTimer);
        sandboxPersistTimer = null;
        clearTimeout(persistChatTimer);
        persistChatTimer = null;
        abortChatStream();
        abortCoachStream();
        closeCoachSheet();

        let keys = [];
        if (chrome?.storage?.local?.getKeys) {
          keys = (await chrome.storage.local.getKeys()).filter((k) => k.startsWith('lsb_'));
        } else {
          const all = await chrome.storage.local.get(null);
          keys = Object.keys(all || {}).filter((k) => k.startsWith('lsb_'));
        }
        if (keys.length) await chrome.storage.local.remove(keys);

        for (const tab of state.sandbox.tabs) {
          if (tab.iframeEl) {
            try { tab.iframeEl.src = 'about:blank'; } catch (_) {}
            try { tab.iframeEl.remove(); } catch (_) {}
          }
        }
        state.settings = { ...DEFAULT_SETTINGS };
        lastSavedSettingsJson = JSON.stringify(state.settings);
        state.vocab = [];
        state.completed = {};
        state.chatHistory = [];
        state.chat.id = null;
        state.chat.messages = [];
        if (state.chat.historyOpen) toggleChatHistoryPanel(false);
        state.activePage.pins = [];
        state.activePage.highlights = [];
        state.activePage.strokesCount = 0;
        state.sandbox = { theme: 'dark', tabs: [], activeTabId: null, nextCustomNum: 2 };

        ui.drawerChat.textContent = '';
        applyFontScale(100, { skipSandbox: true });
        updateTutorEmptyState();
        updateSandboxThemeBtn();
        populateSettingsForm();
        renderChatHistoryList();
        renderVocabTab();
        renderNotesTab();
        if (state.notesView === 'mastery') renderMasteryMap();
        renderSandboxTabsBar();
        updateSandboxStartOverlay();
        ui.connStatus.textContent = 'All Lean Lens data deleted from this browser.';
        ui.connStatus.className = 'lsb-conn-status ok';
        showToast('All local data deleted');
      } catch (e) {
        ui.connStatus.textContent = `Delete failed: ${e?.message || e}`;
        ui.connStatus.className = 'lsb-conn-status err';
      }
    });
  }

  // ---------------- Live Storage Sync (e.g. "+ Deck" in Highlight Popover) ----------------
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes.lsb_paused?.newValue === true) {
      try { window.close(); } catch (_) {}
      return;
    }
    if (changes.lsb_vocab) {
      state.vocab = Array.isArray(changes.lsb_vocab.newValue) ? changes.lsb_vocab.newValue : [];
      if (state.activeTab === 'vocab') renderVocabTab();
    }
    if (changes.lsb_completed) {
      state.completed = changes.lsb_completed.newValue || {};
      if (state.activeTab === 'notes') {
        if (state.notesView === 'mastery') scheduleMasteryRender();
        else renderNotesTab();
      }
    }
    if (state.activeTab === 'notes' && state.notesView === 'mastery' && Object.keys(changes).some((k) => k.startsWith('lsb_page:'))) {
      scheduleMasteryRender();
    }
    if (changes.lsb_settings) {
      const next = { ...DEFAULT_SETTINGS, ...(changes.lsb_settings.newValue || {}) };
      const prevScale = clampFontScale(state.settings.fontScale);
      state.settings = next;
      if (clampFontScale(next.fontScale) !== prevScale) {
        applyFontScale(next.fontScale);
      }
      if (JSON.stringify(next) !== lastSavedSettingsJson && state.activeTab === 'settings') {
        populateSettingsForm();
      }
    }
  });

  // ---------------- Boot ----------------
  (async function init() {
    const data = await chrome.storage.local.get([
      'lsb_settings',
      'lsb_vocab',
      'lsb_completed',
      'lsb_chat_history',
      'lsb_sandbox_theme',
      'lsb_sandbox_state',
      'lsb_active_tab'
    ]);
    state.settings = { ...DEFAULT_SETTINGS, ...(data.lsb_settings || {}) };
    state.vocab = Array.isArray(data.lsb_vocab) ? data.lsb_vocab : [];
    state.completed = data.lsb_completed && typeof data.lsb_completed === 'object' ? data.lsb_completed : {};

    const chatMetas = Array.isArray(data.lsb_chat_history)
      ? data.lsb_chat_history.filter((c) => c && c.id)
      : [];
    const missingKeys = chatMetas
      .filter((c) => !Array.isArray(c.messages))
      .map((c) => chatStorageKey(c.id));
    let chatValues = {};
    if (missingKeys.length) {
      try { chatValues = await chrome.storage.local.get(missingKeys); } catch (_) {}
    }
    state.chatHistory = chatMetas.map((meta) => {
      if (Array.isArray(meta.messages)) return meta;
      const full = chatValues[chatStorageKey(meta.id)];
      return { ...meta, messages: Array.isArray(full?.messages) ? full.messages : [] };
    });
    if (chatMetas.some((c) => Array.isArray(c.messages))) {
      const writes = { lsb_chat_history: state.chatHistory.map(chatMeta) };
      for (const chat of state.chatHistory) writes[chatStorageKey(chat.id)] = chat;
      try { chrome.storage.local.set(writes).catch(() => {}); } catch (_) {}
    }

    state.sandbox.theme = data.lsb_sandbox_theme === 'light' ? 'light' : 'dark';
    restoreSandboxState(data.lsb_sandbox_state);

    updateSandboxThemeBtn();
    applyFontScale(state.settings.fontScale, { skipSandbox: true });
    updateTutorEmptyState();
    renderChatHistoryList();
    populateSettingsForm();
    const bootPanel = KNOWN_PANELS.has(data.lsb_active_tab) ? data.lsb_active_tab : 'ai';
    switchTab(bootPanel);
    initDone = true;
    while (earlyCommands.length) {
      handleIncomingCommand(earlyCommands.shift());
    }
    connectBackgroundPort();

    // Ask background for current active page immediately
    chrome.runtime.sendMessage({ type: 'LSB_GET_ACTIVE_PAGE' }, (res) => {
      if (res?.ok && res.page) applyActivePageSync(res.page);
    });
  })();
})();
