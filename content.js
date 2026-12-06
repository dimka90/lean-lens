/* ==========================================================================
   Lean Lens — Professional Study Board, Vector Annotations, Sticky Notes,
   Persistent Highlights, Resizable Drawer & Inline Multi-Turn GenUI Tutor.
   ========================================================================== */
(function () {
  'use strict';

  if (window.__LSB_LOADED__) return;
  window.__LSB_LOADED__ = true;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PAGE_KEY = location.origin + location.pathname.replace(/\/+$/, '');
  const PAGE_STORAGE_KEY = `lsb_page:${PAGE_KEY}`;

  // ---------------- Crisp Lucide-Style Inline SVG Icons ----------------
  function svgIcon(paths, size = 16) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }

  const ICONS = {
    moon: svgIcon('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', 16),
    sepia: svgIcon('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', 16),
    sun: svgIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>', 16),
    pen: svgIcon('<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>', 15),
    highlighter: svgIcon('<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>', 15),
    arrow: svgIcon('<path d="M7 17 17 7"/><path d="M7 7h10v10"/>', 15),
    box: svgIcon('<rect x="4" y="4" width="16" height="16" rx="2"/>', 15),
    eraser: svgIcon('<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/>', 15),
    undo: svgIcon('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>', 15),
    redo: svgIcon('<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>', 15),
    trash: svgIcon('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>', 14),
    pin: svgIcon('<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>', 15),
    eye: svgIcon('<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>', 16),
    eyeOff: svgIcon('<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>', 16),
    sparkles: svgIcon('<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>', 15),
    panel: svgIcon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>', 15),
    vocab: svgIcon('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', 14),
    notes: svgIcon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', 14),
    settings: svgIcon('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', 14),
    close: svgIcon('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 14),
    expand: svgIcon('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>', 14),
    shrink: svgIcon('<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>', 14),
    copy: svgIcon('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 13),
    plus: svgIcon('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', 13),
    send: svgIcon('<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>', 16),
    stop: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5"/></svg>',
    history: svgIcon('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>', 13),
    newChat: svgIcon('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>', 13),
    moonSm: svgIcon('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', 12),
    sunSm: svgIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>', 12),
    fileSm: svgIcon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>', 12),
    play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    extLink: svgIcon('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>', 12)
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
      baseUrl: 'https://inference-api.openserv.ai/v1',
      model: 'gpt-5.4-mini',
      quickModels: ['gpt-5.4-mini', 'claude-fable-5', 'gemini-3.1-pro-preview', 'gpt-5.6-sol']
    },
    lmstudio: {
      label: 'LM Studio (Local)',
      baseUrl: 'http://localhost:1234/v1',
      model: 'local-model',
      quickModels: []
    },
    ollama: {
      label: 'Ollama (Local)',
      baseUrl: 'http://localhost:11434/v1',
      model: 'qwen2.5-coder:7b',
      quickModels: ['qwen2.5-coder:7b', 'llama3.2', 'deepseek-r1:8b']
    },
    openai: {
      label: 'OpenAI',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
      quickModels: ['gpt-4o-mini', 'gpt-4o']
    },
    openrouter: {
      label: 'OpenRouter',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'openai/gpt-4o-mini',
      quickModels: []
    },
    custom: {
      label: 'Custom OpenAI-Compatible',
      baseUrl: '',
      model: '',
      quickModels: []
    }
  };

  const PEN_COLORS = [
    { id: 'cyan', hex: '#38bdf8', label: 'Cyan' },
    { id: 'yellow', hex: '#facc15', label: 'Yellow' },
    { id: 'coral', hex: '#fb7185', label: 'Coral' },
    { id: 'mint', hex: '#4ade80', label: 'Mint' },
    { id: 'chalk', hex: '#f4f4f5', label: 'Chalk' }
  ];

  const DEFAULT_SETTINGS = {
    provider: 'openserv',
    baseUrl: 'https://inference-api.openserv.ai/v1',
    model: 'gpt-5.4-mini',
    apiKey: '',
    analogyLanguages: 'Rust, Go, TypeScript',
    enableGenUI: true,
    autoExplainOnSelect: false,
    customInstructions: ''
  };

  // ---------------- Application State ----------------
  const state = {
    theme: 'dark',
    mode: 'read', // 'read' | 'draw' | 'pin'
    tool: 'pen',  // 'pen' | 'highlighter' | 'arrow' | 'box' | 'eraser'
    color: '#38bdf8',
    strokeWidth: 3,
    annotationsHidden: false,
    drawerOpen: false,
    drawerTab: 'ai',
    drawerWidth: 460,
    prevDrawerWidth: 460,
    popoverWidth: 480,
    settings: { ...DEFAULT_SETTINGS },
    strokes: [],
    undoStack: [],
    redoStack: [],
    pins: [],
    highlights: [],
    vocab: [],
    completed: {},
    chatHistory: [],
    popover: {
      open: false,
      selectedText: '',
      surroundingText: '',
      range: null,
      anchorRect: null,
      existingHighlightId: null,
      messages: [],
      streaming: false,
      port: null,
      glossaryEntry: null,
      webLookup: null
    },
    drawerChat: {
      id: null,
      messages: [],
      streaming: false,
      port: null,
      historyOpen: false
    },
    sandbox: {
      theme: 'dark',
      tabs: [],
      activeTabId: null,
      nextCustomNum: 2
    }
  };

  // ---------------- Helpers ----------------
  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function getPageTitle() {
    const h1 = document.querySelector('main h1, article h1, h1');
    return (h1?.textContent || document.title || location.pathname).trim();
  }

  function getContentAnchor() {
    const anchor =
      document.querySelector('.content-wrapper') ||
      document.querySelector('main') ||
      document.querySelector('article') ||
      document.body;
    const pos = getComputedStyle(anchor).position;
    if (pos === 'static') {
      anchor.style.position = 'relative';
    }
    return anchor;
  }

  function getPageExcerpt() {
    const anchor = getContentAnchor();
    const raw = (anchor.innerText || '').replace(/\s+/g, ' ').trim();
    return raw.slice(0, 3000);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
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

  function clampDrawerWidth(w) {
    const maxW = Math.min(960, Math.floor(window.innerWidth * 0.9));
    return Math.max(360, Math.min(maxW, Math.round(w)));
  }

  function applyDrawerWidth(w, persist = false) {
    const clamped = clampDrawerWidth(w);
    state.drawerWidth = clamped;
    if (ui.drawer) {
      ui.drawer.style.width = `${clamped}px`;
    }
    if (ui.drawerExpandBtn) {
      const isWide = clamped >= 640;
      ui.drawerExpandBtn.innerHTML = isWide ? ICONS.shrink : ICONS.expand;
      ui.drawerExpandBtn.title = isWide ? 'Compact drawer width' : 'Expand drawer width';
    }
    if (persist) {
      saveGlobal('lsb_drawer_width', clamped);
    }
  }

  // ---------------- Storage Persistence ----------------
  let savePageTimer = null;
  function scheduleSavePageData() {
    clearTimeout(savePageTimer);
    savePageTimer = setTimeout(() => {
      try {
        chrome.storage.local.set({
          [PAGE_STORAGE_KEY]: {
            strokes: state.strokes,
            pins: state.pins,
            highlights: state.highlights
          }
        }).catch?.(() => {});
      } catch (_) {}
    }, 220);
  }

  async function saveGlobal(key, value) {
    try {
      await chrome.storage.local.set({ [key]: value });
    } catch (_) {}
  }

  async function loadAllState() {
    const data = await chrome.storage.local.get([
      'lsb_theme',
      'lsb_sandbox_theme',
      'lsb_settings',
      'lsb_vocab',
      'lsb_completed',
      'lsb_chat_history',
      'lsb_drawer_width',
      'lsb_popover_width',
      PAGE_STORAGE_KEY
    ]);
    state.theme = data.lsb_theme || 'dark';
    state.sandbox.theme = data.lsb_sandbox_theme === 'light' ? 'light' : 'dark';
    state.settings = { ...DEFAULT_SETTINGS, ...(data.lsb_settings || {}) };
    if (state.settings.analogyLanguages === 'Go, TypeScript, Solidity') {
      state.settings.analogyLanguages = 'Rust, Go, TypeScript';
      saveGlobal('lsb_settings', state.settings);
    }
    state.vocab = Array.isArray(data.lsb_vocab) ? data.lsb_vocab : [];
    state.completed = data.lsb_completed && typeof data.lsb_completed === 'object' ? data.lsb_completed : {};
    state.chatHistory = Array.isArray(data.lsb_chat_history) ? data.lsb_chat_history : [];
    if (typeof data.lsb_drawer_width === 'number' && Number.isFinite(data.lsb_drawer_width)) {
      state.drawerWidth = clampDrawerWidth(data.lsb_drawer_width);
    }
    if (typeof data.lsb_popover_width === 'number' && Number.isFinite(data.lsb_popover_width)) {
      state.popoverWidth = Math.max(360, Math.min(860, Math.round(data.lsb_popover_width)));
    }

    const pageData = data[PAGE_STORAGE_KEY] || {};
    state.strokes = Array.isArray(pageData.strokes) ? pageData.strokes : [];
    state.pins = Array.isArray(pageData.pins) ? pageData.pins : [];
    state.highlights = Array.isArray(pageData.highlights) ? pageData.highlights : [];
  }

  function applyTheme(theme) {
    state.theme = theme;
    if (theme === 'light') {
      document.documentElement.removeAttribute('data-lsb-theme');
    } else {
      document.documentElement.setAttribute('data-lsb-theme', theme);
    }
    if (ui.themeBtn) {
      const icons = { dark: ICONS.moon, sepia: ICONS.sepia, light: ICONS.sun };
      const labels = { dark: 'Dark', sepia: 'Sepia', light: 'Light' };
      ui.themeBtn.innerHTML = icons[theme] || ICONS.moon;
      ui.themeBtn.title = `Theme: ${labels[theme] || theme} (click to switch)`;
    }
    saveGlobal('lsb_theme', theme);
  }

  // ---------------- DOM Mounts (Anchor + Shadow Roots) ----------------
  const anchorEl = getContentAnchor();

  const progressBar = document.createElement('div');
  progressBar.id = 'lsb-reading-progress';
  document.documentElement.appendChild(progressBar);

  function updateReadingProgress() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    progressBar.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener('scroll', updateReadingProgress, { passive: true });
  window.addEventListener('resize', () => {
    updateReadingProgress();
    applyDrawerWidth(state.drawerWidth, false);
  }, { passive: true });

  const svgLayer = document.createElementNS(SVG_NS, 'svg');
  svgLayer.id = 'lsb-svg-layer';
  anchorEl.appendChild(svgLayer);

  const pinsHost = document.createElement('div');
  pinsHost.id = 'lsb-pins-layer';
  const pinsShadow = pinsHost.attachShadow({ mode: 'open' });
  anchorEl.appendChild(pinsHost);

  const pinsStyle = document.createElement('style');
  pinsStyle.textContent = `
    * { box-sizing: border-box; font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .pin-wrap { position: absolute; pointer-events: auto; z-index: 50; }
    .pin-dot {
      width: 26px; height: 26px; border-radius: 50% 50% 50% 4px;
      border: 1.5px solid rgba(9, 11, 16, 0.85);
      display: flex; align-items: center; justify-content: center;
      color: #090b10; cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.45);
      transform: translate(-4px, -22px);
      transition: transform 0.14s ease, box-shadow 0.14s ease;
      user-select: none;
    }
    .pin-dot:hover { transform: translate(-4px, -24px) scale(1.08); box-shadow: 0 6px 16px rgba(0,0,0,0.6); }
    .pin-card {
      position: absolute; top: 8px; left: 0;
      width: 290px; border-radius: 10px;
      background: #111318; color: #f4f4f5;
      border: 1px solid rgba(255,255,255,0.12);
      box-shadow: 0 16px 40px rgba(0,0,0,0.6);
      overflow: hidden; z-index: 60;
    }
    .pin-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 6px 8px; cursor: grab; user-select: none;
      background: #161922;
      border-bottom: 1px solid rgba(255,255,255,0.07);
    }
    .pin-head:active { cursor: grabbing; }
    .pin-colors { display: flex; gap: 5px; align-items: center; }
    .pin-swatch {
      width: 11px; height: 11px; border-radius: 50%; border: 1.5px solid rgba(0,0,0,0.5);
      cursor: pointer; padding: 0;
    }
    .pin-swatch.active { outline: 1.5px solid #f4f4f5; outline-offset: 1.5px; }
    .pin-actions { display: flex; gap: 3px; }
    .pin-btn {
      background: transparent; border: none; color: #a1a1aa; cursor: pointer;
      width: 22px; height: 22px; border-radius: 5px; font-size: 13px;
      display: flex; align-items: center; justify-content: center;
    }
    .pin-btn:hover { background: rgba(255,255,255,0.08); color: #f4f4f5; }
    .pin-textarea {
      width: 100%; min-height: 96px; max-height: 260px; resize: vertical;
      background: transparent; color: #e4e4e7; border: none; outline: none;
      padding: 9px 11px; font-size: 12.5px; line-height: 1.55;
    }
    .pin-textarea::placeholder { color: #52525b; }
  `;
  pinsShadow.appendChild(pinsStyle);
  const pinsContainer = document.createElement('div');
  pinsShadow.appendChild(pinsContainer);

  const uiHost = document.createElement('div');
  uiHost.id = 'lsb-shadow-host';
  uiHost.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483645;';
  const shadow = uiHost.attachShadow({ mode: 'open' });
  document.documentElement.appendChild(uiHost);

  const uiStyle = document.createElement('style');
  uiStyle.textContent = getUiStyles();
  shadow.appendChild(uiStyle);

  const captureLayer = document.createElement('div');
  captureLayer.className = 'lsb-capture';
  shadow.appendChild(captureLayer);

  const ui = {};
  buildFloatingDock();
  buildHighlightPopover();
  buildStudyDrawer();

  ui.toast = document.createElement('div');
  ui.toast.className = 'lsb-toast';
  shadow.appendChild(ui.toast);

  // ---------------- Vector SVG Drawing Engine ----------------
  function pointsToSmoothPath(pts) {
    if (!pts || pts.length === 0) return '';
    if (pts.length === 1) {
      return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${(pts[0].x + 0.2).toFixed(1)} ${pts[0].y.toFixed(1)}`;
    }
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}, ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
    return d;
  }

  function createStrokeElement(stroke) {
    if (stroke.tool === 'pen' || stroke.tool === 'highlighter') {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', pointsToSmoothPath(stroke.points));
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', stroke.color);
      path.setAttribute('stroke-width', String(stroke.width));
      path.setAttribute('stroke-linecap', stroke.tool === 'highlighter' ? 'butt' : 'round');
      path.setAttribute('stroke-linejoin', 'round');
      if (stroke.tool === 'highlighter') path.setAttribute('stroke-opacity', '0.32');
      path.dataset.strokeId = stroke.id;
      return path;
    }

    if (stroke.tool === 'arrow') {
      const g = document.createElementNS(SVG_NS, 'g');
      g.dataset.strokeId = stroke.id;
      const { x1, y1, x2, y2 } = stroke;
      const line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('x1', x1.toFixed(1));
      line.setAttribute('y1', y1.toFixed(1));
      line.setAttribute('x2', x2.toFixed(1));
      line.setAttribute('y2', y2.toFixed(1));
      line.setAttribute('stroke', stroke.color);
      line.setAttribute('stroke-width', String(stroke.width));
      line.setAttribute('stroke-linecap', 'round');
      g.appendChild(line);

      const angle = Math.atan2(y2 - y1, x2 - x1);
      const headLen = Math.max(10, stroke.width * 3.5);
      const a1 = angle - Math.PI / 6;
      const a2 = angle + Math.PI / 6;
      const poly = document.createElementNS(SVG_NS, 'polygon');
      poly.setAttribute(
        'points',
        `${x2.toFixed(1)},${y2.toFixed(1)} ${(x2 - headLen * Math.cos(a1)).toFixed(1)},${(y2 - headLen * Math.sin(a1)).toFixed(1)} ${(x2 - headLen * Math.cos(a2)).toFixed(1)},${(y2 - headLen * Math.sin(a2)).toFixed(1)}`
      );
      poly.setAttribute('fill', stroke.color);
      g.appendChild(poly);
      return g;
    }

    if (stroke.tool === 'box') {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', Math.min(stroke.x1, stroke.x2).toFixed(1));
      rect.setAttribute('y', Math.min(stroke.y1, stroke.y2).toFixed(1));
      rect.setAttribute('width', Math.abs(stroke.x2 - stroke.x1).toFixed(1));
      rect.setAttribute('height', Math.abs(stroke.y2 - stroke.y1).toFixed(1));
      rect.setAttribute('rx', '6');
      rect.setAttribute('stroke', stroke.color);
      rect.setAttribute('stroke-width', String(stroke.width));
      rect.setAttribute('fill', stroke.color);
      rect.setAttribute('fill-opacity', '0.06');
      rect.dataset.strokeId = stroke.id;
      return rect;
    }
    return null;
  }

  function renderAllStrokes() {
    svgLayer.textContent = '';
    for (const s of state.strokes) {
      const el = createStrokeElement(s);
      if (el) svgLayer.appendChild(el);
    }
  }

  function pushUndoSnapshot() {
    state.undoStack.push(JSON.parse(JSON.stringify(state.strokes)));
    if (state.undoStack.length > 60) state.undoStack.shift();
    state.redoStack = [];
    updateUndoRedoButtons();
  }

  function undoStroke() {
    if (!state.undoStack.length) return;
    state.redoStack.push(JSON.parse(JSON.stringify(state.strokes)));
    state.strokes = state.undoStack.pop();
    renderAllStrokes();
    scheduleSavePageData();
    updateUndoRedoButtons();
  }

  function redoStroke() {
    if (!state.redoStack.length) return;
    state.undoStack.push(JSON.parse(JSON.stringify(state.strokes)));
    state.strokes = state.redoStack.pop();
    renderAllStrokes();
    scheduleSavePageData();
    updateUndoRedoButtons();
  }

  function updateUndoRedoButtons() {
    if (ui.undoBtn) ui.undoBtn.disabled = state.undoStack.length === 0;
    if (ui.redoBtn) ui.redoBtn.disabled = state.redoStack.length === 0;
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function strokeHitsPoint(stroke, px, py, radius = 14) {
    if (stroke.tool === 'pen' || stroke.tool === 'highlighter') {
      const pts = stroke.points || [];
      const r = radius + (stroke.width || 3) * 0.5;
      if (pts.length === 1) return Math.hypot(px - pts[0].x, py - pts[0].y) <= r;
      for (let i = 0; i < pts.length - 1; i++) {
        if (distToSegment(px, py, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) <= r) return true;
      }
      return false;
    }
    if (stroke.tool === 'arrow') {
      return distToSegment(px, py, stroke.x1, stroke.y1, stroke.x2, stroke.y2) <= radius + 4;
    }
    if (stroke.tool === 'box') {
      const minX = Math.min(stroke.x1, stroke.x2);
      const maxX = Math.max(stroke.x1, stroke.x2);
      const minY = Math.min(stroke.y1, stroke.y2);
      const maxY = Math.max(stroke.y1, stroke.y2);
      return (
        distToSegment(px, py, minX, minY, maxX, minY) <= radius ||
        distToSegment(px, py, maxX, minY, maxX, maxY) <= radius ||
        distToSegment(px, py, maxX, maxY, minX, maxY) <= radius ||
        distToSegment(px, py, minX, maxY, minX, minY) <= radius
      );
    }
    return false;
  }

  let activeDraft = null;
  let activeDraftEl = null;
  let isErasing = false;
  let erasedInGesture = false;

  function toAnchorCoords(e) {
    const rect = anchorEl.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  captureLayer.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const pt = toAnchorCoords(e);

    if (state.mode === 'pin') {
      createPinAt(pt.x, pt.y, '', '#facc15', true);
      setMode('read');
      showToast('Sticky note pinned');
      return;
    }

    if (state.mode !== 'draw') return;
    captureLayer.setPointerCapture(e.pointerId);

    if (state.tool === 'eraser') {
      isErasing = true;
      erasedInGesture = false;
      eraseAt(pt.x, pt.y);
      return;
    }

    if (state.tool === 'pen' || state.tool === 'highlighter') {
      activeDraft = {
        id: uid('st'),
        tool: state.tool,
        color: state.color,
        width: state.tool === 'highlighter' ? 18 : state.strokeWidth,
        points: [pt]
      };
    } else if (state.tool === 'arrow' || state.tool === 'box') {
      activeDraft = {
        id: uid('st'),
        tool: state.tool,
        color: state.color,
        width: state.strokeWidth,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y
      };
    }

    if (activeDraft) {
      activeDraftEl = createStrokeElement(activeDraft);
      if (activeDraftEl) svgLayer.appendChild(activeDraftEl);
    }
  });

  captureLayer.addEventListener('pointermove', (e) => {
    if (state.mode !== 'draw') return;
    const pt = toAnchorCoords(e);

    if (isErasing) {
      eraseAt(pt.x, pt.y);
      return;
    }
    if (!activeDraft || !activeDraftEl) return;

    if (activeDraft.tool === 'pen' || activeDraft.tool === 'highlighter') {
      const last = activeDraft.points[activeDraft.points.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) < 2.2) return;
      activeDraft.points.push(pt);
      activeDraftEl.setAttribute('d', pointsToSmoothPath(activeDraft.points));
    } else if (activeDraft.tool === 'arrow' || activeDraft.tool === 'box') {
      activeDraft.x2 = pt.x;
      activeDraft.y2 = pt.y;
      const replacement = createStrokeElement(activeDraft);
      if (replacement) {
        svgLayer.replaceChild(replacement, activeDraftEl);
        activeDraftEl = replacement;
      }
    }
  });

  function finishPointerGesture() {
    if (isErasing) {
      isErasing = false;
      erasedInGesture = false;
      return;
    }
    if (!activeDraft) return;
    pushUndoSnapshot();
    state.strokes.push(activeDraft);
    activeDraft = null;
    activeDraftEl = null;
    scheduleSavePageData();
  }

  captureLayer.addEventListener('pointerup', finishPointerGesture);
  captureLayer.addEventListener('pointercancel', finishPointerGesture);

  function eraseAt(x, y) {
    const idx = state.strokes.findIndex((s) => strokeHitsPoint(s, x, y));
    if (idx === -1) return;
    if (!erasedInGesture) {
      pushUndoSnapshot();
      erasedInGesture = true;
    }
    state.strokes.splice(idx, 1);
    renderAllStrokes();
    scheduleSavePageData();
  }

  // ---------------- Anchored Sticky Notes ----------------
  function createPinAt(x, y, text = '', color = '#facc15', expanded = true) {
    const pin = {
      id: uid('pin'),
      x: Math.round(x),
      y: Math.round(y),
      text,
      color,
      expanded,
      createdAt: Date.now()
    };
    state.pins.push(pin);
    renderAllPins();
    scheduleSavePageData();
    if (state.drawerOpen && state.drawerTab === 'notes') renderNotesTab();
    return pin;
  }

  function renderAllPins() {
    pinsContainer.textContent = '';
    const pinColors = ['#facc15', '#38bdf8', '#fb7185', '#4ade80'];

    for (const pin of state.pins) {
      const wrap = document.createElement('div');
      wrap.className = 'pin-wrap';
      wrap.style.left = `${pin.x}px`;
      wrap.style.top = `${pin.y}px`;
      wrap.dataset.pinId = pin.id;

      const dot = document.createElement('div');
      dot.className = 'pin-dot';
      dot.style.background = pin.color || '#facc15';
      dot.innerHTML = ICONS.pin;
      dot.title = pin.text ? pin.text.slice(0, 80) : 'Open sticky note';
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        pin.expanded = !pin.expanded;
        renderAllPins();
        scheduleSavePageData();
      });
      wrap.appendChild(dot);

      if (pin.expanded) {
        const card = document.createElement('div');
        card.className = 'pin-card';
        card.style.borderTop = `2.5px solid ${pin.color || '#facc15'}`;

        const head = document.createElement('div');
        head.className = 'pin-head';

        const swatches = document.createElement('div');
        swatches.className = 'pin-colors';
        for (const c of pinColors) {
          const sw = document.createElement('button');
          sw.type = 'button';
          sw.className = 'pin-swatch' + (pin.color === c ? ' active' : '');
          sw.style.background = c;
          sw.addEventListener('click', (e) => {
            e.stopPropagation();
            pin.color = c;
            renderAllPins();
            scheduleSavePageData();
          });
          swatches.appendChild(sw);
        }

        const actions = document.createElement('div');
        actions.className = 'pin-actions';

        const collapseBtn = document.createElement('button');
        collapseBtn.type = 'button';
        collapseBtn.className = 'pin-btn';
        collapseBtn.textContent = '–';
        collapseBtn.title = 'Collapse';
        collapseBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          pin.expanded = false;
          renderAllPins();
          scheduleSavePageData();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'pin-btn';
        delBtn.innerHTML = ICONS.close;
        delBtn.title = 'Delete sticky note';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          state.pins = state.pins.filter((p) => p.id !== pin.id);
          renderAllPins();
          scheduleSavePageData();
          if (state.drawerOpen && state.drawerTab === 'notes') renderNotesTab();
        });

        actions.append(collapseBtn, delBtn);
        head.append(swatches, actions);

        head.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button')) return;
          e.preventDefault();
          const startX = e.clientX;
          const startY = e.clientY;
          const origX = pin.x;
          const origY = pin.y;
          function onMove(ev) {
            pin.x = Math.round(origX + (ev.clientX - startX));
            pin.y = Math.round(origY + (ev.clientY - startY));
            wrap.style.left = `${pin.x}px`;
            wrap.style.top = `${pin.y}px`;
          }
          function onUp() {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            scheduleSavePageData();
          }
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });

        const ta = document.createElement('textarea');
        ta.className = 'pin-textarea';
        ta.placeholder = 'Write your study note...';
        ta.value = pin.text || '';
        ta.addEventListener('input', () => {
          pin.text = ta.value;
          scheduleSavePageData();
        });
        ta.addEventListener('keydown', (e) => e.stopPropagation());

        card.append(head, ta);
        wrap.appendChild(card);
      }

      pinsContainer.appendChild(wrap);
    }
  }

  // ---------------- Persistent Text Highlights ----------------
  function getSurroundingText(range) {
    try {
      const container = range.commonAncestorContainer;
      const el = container.nodeType === 1 ? container : container.parentElement;
      const block = el?.closest('p, li, pre, dd, blockquote, div.paragraph') || el;
      return (block?.innerText || block?.textContent || '').replace(/\s+/g, ' ').trim();
    } catch (_) {
      return '';
    }
  }

  function applyHighlightToRange(range, color) {
    if (!range || range.collapsed) return null;
    const quote = range.toString().trim();
    if (!quote) return null;

    const fullText = anchorEl.textContent || '';
    const idx = fullText.indexOf(quote);
    const prefix = idx >= 0 ? fullText.slice(Math.max(0, idx - 32), idx) : '';
    const suffix = idx >= 0 ? fullText.slice(idx + quote.length, idx + quote.length + 32) : '';

    const hl = {
      id: uid('hl'),
      quote,
      prefix,
      suffix,
      color,
      createdAt: Date.now()
    };

    const wrapped = wrapRangeWithMark(range, hl.id, hl.color);
    if (!wrapped) {
      restoreSingleHighlight(hl);
    }
    state.highlights.push(hl);
    scheduleSavePageData();
    if (state.drawerOpen && state.drawerTab === 'notes') renderNotesTab();
    return hl;
  }

  function wrapRangeWithMark(range, id, color) {
    try {
      const mark = document.createElement('mark');
      mark.className = 'lsb-hl';
      mark.dataset.lsbHlId = id;
      mark.dataset.lsbColor = color;
      range.surroundContents(mark);
      return true;
    } catch (_) {
      return false;
    }
  }

  function restoreSingleHighlight(hl) {
    if (!hl || !hl.quote) return false;
    const walker = document.createTreeWalker(anchorEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p || p.closest('#lsb-svg-layer, #lsb-pins-layer, script, style, mark.lsb-hl')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    let full = '';
    let n;
    while ((n = walker.nextNode())) {
      nodes.push({ node: n, start: full.length, end: full.length + n.nodeValue.length });
      full += n.nodeValue;
    }

    let matchPos = -1;
    if (hl.prefix || hl.suffix) {
      const needle = (hl.prefix || '') + hl.quote + (hl.suffix || '');
      const ctxIdx = full.indexOf(needle);
      if (ctxIdx !== -1) matchPos = ctxIdx + (hl.prefix || '').length;
    }
    if (matchPos === -1) matchPos = full.indexOf(hl.quote);
    if (matchPos === -1) return false;

    const matchEnd = matchPos + hl.quote.length;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const item = nodes[i];
      if (item.end <= matchPos || item.start >= matchEnd) continue;
      const localStart = Math.max(0, matchPos - item.start);
      const localEnd = Math.min(item.node.nodeValue.length, matchEnd - item.start);
      if (localEnd <= localStart) continue;

      const r = document.createRange();
      r.setStart(item.node, localStart);
      r.setEnd(item.node, localEnd);
      wrapRangeWithMark(r, hl.id, hl.color);
    }
    return true;
  }

  function restoreAllHighlights() {
    for (const hl of state.highlights) {
      if (!anchorEl.querySelector(`mark.lsb-hl[data-lsb-hl-id="${hl.id}"]`)) {
        restoreSingleHighlight(hl);
      }
    }
  }

  function removeHighlightById(hlId) {
    const marks = anchorEl.querySelectorAll(`mark.lsb-hl[data-lsb-hl-id="${hlId}"]`);
    marks.forEach((mark) => {
      const parent = mark.parentNode;
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
      parent.removeChild(mark);
      parent.normalize();
    });
    state.highlights = state.highlights.filter((h) => h.id !== hlId);
    scheduleSavePageData();
    if (state.drawerOpen && state.drawerTab === 'notes') renderNotesTab();
  }

  function recolorHighlightById(hlId, color) {
    const hl = state.highlights.find((h) => h.id === hlId);
    if (!hl) return;
    hl.color = color;
    anchorEl.querySelectorAll(`mark.lsb-hl[data-lsb-hl-id="${hlId}"]`).forEach((m) => {
      m.dataset.lsbColor = color;
    });
    scheduleSavePageData();
    if (state.drawerOpen && state.drawerTab === 'notes') renderNotesTab();
  }

  document.addEventListener('click', (e) => {
    if (state.mode !== 'read') return;
    const mark = e.target?.closest?.('mark.lsb-hl');
    if (!mark) return;
    const hlId = mark.dataset.lsbHlId;
    const hl = state.highlights.find((h) => h.id === hlId);
    if (!hl) return;
    const r = document.createRange();
    r.selectNodeContents(mark);
    openHighlightPopover(hl.quote, getSurroundingText(r), null, mark.getBoundingClientRect(), hl.id);
  });

  // ---------------- Mode Switching ----------------
  function setMode(nextMode) {
    state.mode = nextMode;
    const active = nextMode === 'draw' || nextMode === 'pin';
    captureLayer.classList.toggle('active', active);
    captureLayer.classList.toggle('pin-cursor', nextMode === 'pin');
    captureLayer.classList.toggle('eraser-cursor', nextMode === 'draw' && state.tool === 'eraser');

    if (active) {
      closeHighlightPopover();
      if (state.annotationsHidden) toggleAnnotationsHidden(false);
    }

    ui.drawBtn.classList.toggle('active', nextMode === 'draw');
    ui.pinBtn.classList.toggle('active', nextMode === 'pin');
    ui.drawSubbar.classList.toggle('open', nextMode === 'draw');
  }

  function toggleAnnotationsHidden(forceVal) {
    state.annotationsHidden = typeof forceVal === 'boolean' ? forceVal : !state.annotationsHidden;
    svgLayer.classList.toggle('lsb-hidden', state.annotationsHidden);
    pinsHost.classList.toggle('lsb-hidden', state.annotationsHidden);
    ui.hideBtn.classList.toggle('active', state.annotationsHidden);
    ui.hideBtn.innerHTML = state.annotationsHidden ? ICONS.eyeOff : ICONS.eye;
    ui.hideBtn.title = state.annotationsHidden ? 'Show ink & sticky notes (Alt+H)' : 'Hide ink & sticky notes (Alt+H)';
  }

  // ---------------- Build Floating Study Dock ----------------
  function buildFloatingDock() {
    const dockWrap = document.createElement('div');
    dockWrap.className = 'lsb-dock-wrap';

    const subbar = document.createElement('div');
    subbar.className = 'lsb-draw-subbar';

    const tools = [
      { id: 'pen', icon: ICONS.pen, tip: 'Color Pen' },
      { id: 'highlighter', icon: ICONS.highlighter, tip: 'Highlighter' },
      { id: 'arrow', icon: ICONS.arrow, tip: 'Straight Arrow' },
      { id: 'box', icon: ICONS.box, tip: 'Box / Frame' },
      { id: 'eraser', icon: ICONS.eraser, tip: 'Stroke Eraser' }
    ];

    const toolGroup = document.createElement('div');
    toolGroup.className = 'lsb-sub-group';
    const toolButtons = {};
    for (const t of tools) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lsb-sub-btn' + (state.tool === t.id ? ' active' : '');
      b.innerHTML = t.icon;
      b.title = t.tip;
      b.addEventListener('click', () => {
        state.tool = t.id;
        Object.entries(toolButtons).forEach(([id, btn]) => btn.classList.toggle('active', id === t.id));
        captureLayer.classList.toggle('eraser-cursor', t.id === 'eraser');
      });
      toolButtons[t.id] = b;
      toolGroup.appendChild(b);
    }
    subbar.appendChild(toolGroup);

    const colorGroup = document.createElement('div');
    colorGroup.className = 'lsb-sub-group';
    const colorButtons = [];
    for (const c of PEN_COLORS) {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'lsb-color-dot' + (state.color === c.hex ? ' active' : '');
      sw.style.background = c.hex;
      sw.title = c.label;
      sw.addEventListener('click', () => {
        state.color = c.hex;
        colorButtons.forEach((btn) => btn.classList.toggle('active', btn === sw));
        if (state.tool === 'eraser') {
          state.tool = 'pen';
          Object.entries(toolButtons).forEach(([id, btn]) => btn.classList.toggle('active', id === 'pen'));
          captureLayer.classList.remove('eraser-cursor');
        }
      });
      colorButtons.push(sw);
      colorGroup.appendChild(sw);
    }
    subbar.appendChild(colorGroup);

    const sizeGroup = document.createElement('div');
    sizeGroup.className = 'lsb-sub-group';
    const sizes = [
      { w: 2, label: 'S' },
      { w: 3, label: 'M' },
      { w: 6, label: 'L' }
    ];
    const sizeBtns = [];
    for (const sz of sizes) {
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'lsb-size-btn' + (state.strokeWidth === sz.w ? ' active' : '');
      sb.textContent = sz.label;
      sb.title = `Stroke size ${sz.label}`;
      sb.addEventListener('click', () => {
        state.strokeWidth = sz.w;
        sizeBtns.forEach((b) => b.classList.toggle('active', b === sb));
      });
      sizeBtns.push(sb);
      sizeGroup.appendChild(sb);
    }
    subbar.appendChild(sizeGroup);

    const actionGroup = document.createElement('div');
    actionGroup.className = 'lsb-sub-group';

    ui.undoBtn = document.createElement('button');
    ui.undoBtn.type = 'button';
    ui.undoBtn.className = 'lsb-sub-btn';
    ui.undoBtn.innerHTML = ICONS.undo;
    ui.undoBtn.title = 'Undo (Ctrl+Z)';
    ui.undoBtn.disabled = true;
    ui.undoBtn.addEventListener('click', undoStroke);

    ui.redoBtn = document.createElement('button');
    ui.redoBtn.type = 'button';
    ui.redoBtn.className = 'lsb-sub-btn';
    ui.redoBtn.innerHTML = ICONS.redo;
    ui.redoBtn.title = 'Redo (Ctrl+Y)';
    ui.redoBtn.disabled = true;
    ui.redoBtn.addEventListener('click', redoStroke);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'lsb-sub-btn';
    clearBtn.innerHTML = ICONS.trash;
    clearBtn.title = 'Clear page ink (undoable)';
    clearBtn.addEventListener('click', () => {
      if (!state.strokes.length) return;
      pushUndoSnapshot();
      state.strokes = [];
      renderAllStrokes();
      scheduleSavePageData();
      showToast('Page ink cleared (Ctrl+Z to undo)');
    });

    actionGroup.append(ui.undoBtn, ui.redoBtn, clearBtn);
    subbar.appendChild(actionGroup);

    const dock = document.createElement('div');
    dock.className = 'lsb-dock';

    ui.themeBtn = document.createElement('button');
    ui.themeBtn.type = 'button';
    ui.themeBtn.className = 'lsb-dock-btn';
    ui.themeBtn.innerHTML = ICONS.moon;
    ui.themeBtn.title = 'Cycle Theme: Dark / Sepia / Light';
    ui.themeBtn.addEventListener('click', () => {
      const order = ['dark', 'sepia', 'light'];
      const next = order[(order.indexOf(state.theme) + 1) % order.length];
      applyTheme(next);
      showToast(`Theme: ${next[0].toUpperCase() + next.slice(1)}`);
    });

    ui.drawBtn = document.createElement('button');
    ui.drawBtn.type = 'button';
    ui.drawBtn.className = 'lsb-dock-btn';
    ui.drawBtn.innerHTML = ICONS.pen;
    ui.drawBtn.title = 'Toggle Color Pen Board (Alt+D)';
    ui.drawBtn.addEventListener('click', () => setMode(state.mode === 'draw' ? 'read' : 'draw'));

    ui.pinBtn = document.createElement('button');
    ui.pinBtn.type = 'button';
    ui.pinBtn.className = 'lsb-dock-btn';
    ui.pinBtn.innerHTML = ICONS.pin;
    ui.pinBtn.title = 'Drop Sticky Note Pin (Alt+N)';
    ui.pinBtn.addEventListener('click', () => {
      const next = state.mode === 'pin' ? 'read' : 'pin';
      setMode(next);
      if (next === 'pin') showToast('Click anywhere on the page to drop a note');
    });

    ui.hideBtn = document.createElement('button');
    ui.hideBtn.type = 'button';
    ui.hideBtn.className = 'lsb-dock-btn';
    ui.hideBtn.innerHTML = ICONS.eye;
    ui.hideBtn.title = 'Hide / Show ink & sticky notes (Alt+H)';
    ui.hideBtn.addEventListener('click', () => toggleAnnotationsHidden());

    const divider = document.createElement('span');
    divider.className = 'lsb-dock-sep';

    const aiDockBtn = document.createElement('button');
    aiDockBtn.type = 'button';
    aiDockBtn.className = 'lsb-dock-btn lsb-dock-ai';
    aiDockBtn.innerHTML = ICONS.sparkles;
    aiDockBtn.title = 'Open AI Tutor (Alt+A)';
    aiDockBtn.addEventListener('click', () => openDrawer('ai'));

    const runDockBtn = document.createElement('button');
    runDockBtn.type = 'button';
    runDockBtn.className = 'lsb-dock-btn lsb-dock-run';
    runDockBtn.innerHTML = ICONS.play;
    runDockBtn.title = 'Open Live Lean 4 Sandbox (Alt+R)';
    runDockBtn.addEventListener('click', () => openSandboxTab());

    const drawerBtn = document.createElement('button');
    drawerBtn.type = 'button';
    drawerBtn.className = 'lsb-dock-btn';
    drawerBtn.innerHTML = ICONS.panel;
    drawerBtn.title = 'Toggle Study Drawer (Alt+S)';
    drawerBtn.addEventListener('click', () => {
      if (state.drawerOpen) closeDrawer();
      else openDrawer(state.drawerTab);
    });

    dock.append(ui.themeBtn, ui.drawBtn, ui.pinBtn, ui.hideBtn, divider, aiDockBtn, runDockBtn, drawerBtn);
    ui.drawSubbar = subbar;
    dockWrap.append(subbar, dock);
    shadow.appendChild(dockWrap);
  }

  // ---------------- Build Highlight Lookup + Multi-Turn AI Popover ----------------
  function buildHighlightPopover() {
    const pop = document.createElement('div');
    pop.className = 'lsb-popover';
    pop.style.display = 'none';

    pop.innerHTML = `
      <div class="lsb-pop-head" data-drag="1">
        <div class="lsb-pop-term-wrap">
          <span class="lsb-pop-glyph">∀</span>
          <span class="lsb-pop-term"></span>
        </div>
        <div class="lsb-pop-head-actions">
          <button type="button" class="lsb-hl-dot yellow" data-hl-color="yellow" title="Highlight Yellow (Key Idea)"></button>
          <button type="button" class="lsb-hl-dot coral" data-hl-color="coral" title="Highlight Coral (Confused / Revisit)"></button>
          <button type="button" class="lsb-hl-dot mint" data-hl-color="mint" title="Highlight Mint (Mastered)"></button>
          <button type="button" class="lsb-icon-btn lsb-pop-del-hl" title="Remove Highlight" style="display:none">${ICONS.trash}</button>
          <button type="button" class="lsb-icon-btn lsb-pop-save" title="Save to Vocab Deck">${ICONS.plus}<span>Deck</span></button>
          <button type="button" class="lsb-icon-btn lsb-pop-expand" title="Expand / Compact width">${ICONS.expand}</button>
          <button type="button" class="lsb-icon-btn lsb-pop-close" title="Close (Esc)">${ICONS.close}</button>
        </div>
      </div>
      <div class="lsb-pop-body">
        <div class="lsb-pop-instant"></div>
        <div class="lsb-pop-chips">
          <button type="button" class="lsb-chip" data-prompt="explain">Explain + Lean 4 example</button>
          <button type="button" class="lsb-chip" data-prompt="symbols">Symbols &amp; Math</button>
          <button type="button" class="lsb-chip" data-prompt="analogy">Rust / Go / TS</button>
          <button type="button" class="lsb-chip" data-prompt="trace">Step-by-step</button>
        </div>
        <div class="lsb-pop-chat"></div>
      </div>
      <form class="lsb-pop-foot">
        <div class="lsb-composer-pill">
          <input type="text" class="lsb-pop-input" placeholder="Ask a follow-up..." />
          <button type="submit" class="lsb-send-btn" title="Send">${ICONS.send}</button>
        </div>
      </form>
      <div class="lsb-pop-links">
        <div class="lsb-pop-links-left">
          <a class="lsb-ext-link lsb-link-lean" target="_blank" rel="noopener">Lean Docs ${ICONS.extLink}</a>
          <a class="lsb-ext-link lsb-link-google" target="_blank" rel="noopener">Google ${ICONS.extLink}</a>
        </div>
        <button type="button" class="lsb-ext-btn lsb-pop-open-settings">${ICONS.settings}<span>Settings</span></button>
      </div>
      <div class="lsb-pop-edge-l" data-resize="l" title="Drag left edge to resize"></div>
      <div class="lsb-pop-edge-r" data-resize="r" title="Drag right edge to resize"></div>
      <div class="lsb-pop-edge-b" data-resize="b" title="Drag bottom edge to resize"></div>
      <div class="lsb-pop-resizer" data-resize="rb" title="Drag corner to resize"></div>
    `;

    ui.popover = pop;
    ui.popTerm = pop.querySelector('.lsb-pop-term');
    ui.popInstant = pop.querySelector('.lsb-pop-instant');
    ui.popChat = pop.querySelector('.lsb-pop-chat');
    ui.popForm = pop.querySelector('.lsb-pop-foot');
    ui.popInput = pop.querySelector('.lsb-pop-input');
    ui.popSendBtn = pop.querySelector('.lsb-send-btn');
    ui.popDelHl = pop.querySelector('.lsb-pop-del-hl');
    ui.popSaveBtn = pop.querySelector('.lsb-pop-save');
    ui.popExpandBtn = pop.querySelector('.lsb-pop-expand');
    ui.popLinkLean = pop.querySelector('.lsb-link-lean');
    ui.popLinkGoogle = pop.querySelector('.lsb-link-google');

    // Drag popover by header
    const head = pop.querySelector('.lsb-pop-head');
    head.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const rect = pop.getBoundingClientRect();
      const origLeft = rect.left;
      const origTop = rect.top;
      function onMove(ev) {
        const nl = Math.max(8, Math.min(window.innerWidth - rect.width - 8, origLeft + (ev.clientX - startX)));
        const nt = Math.max(8, Math.min(window.innerHeight - 60, origTop + (ev.clientY - startY)));
        pop.style.left = `${nl}px`;
        pop.style.top = `${nt}px`;
      }
      function onUp() {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      }
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // Multi-edge + corner drag resize (left, right, bottom, bottom-right)
    pop.querySelectorAll('[data-resize]').forEach((handle) => {
      handle.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dir = handle.dataset.resize;
        const startX = e.clientX;
        const startY = e.clientY;
        const rect = pop.getBoundingClientRect();
        function onMove(ev) {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (dir.includes('r')) {
            const nw = Math.max(360, Math.min(window.innerWidth - rect.left - 10, rect.width + dx));
            state.popoverWidth = Math.round(nw);
            pop.style.width = `${state.popoverWidth}px`;
          }
          if (dir.includes('l')) {
            const maxLeft = rect.right - 360;
            const nl = Math.max(10, Math.min(maxLeft, rect.left + dx));
            const nw = rect.right - nl;
            state.popoverWidth = Math.round(nw);
            pop.style.left = `${Math.round(nl)}px`;
            pop.style.width = `${state.popoverWidth}px`;
          }
          if (dir.includes('b')) {
            const nh = Math.max(260, Math.min(window.innerHeight - rect.top - 10, rect.height + dy));
            pop.style.height = `${Math.round(nh)}px`;
            pop.style.maxHeight = 'none';
          }
          updatePopExpandIcon();
        }
        function onUp() {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          saveGlobal('lsb_popover_width', state.popoverWidth);
        }
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });

    function updatePopExpandIcon() {
      const isWide = state.popoverWidth >= 620;
      ui.popExpandBtn.innerHTML = isWide ? ICONS.shrink : ICONS.expand;
      ui.popExpandBtn.title = isWide ? 'Compact width' : 'Expand width';
    }

    ui.popExpandBtn.addEventListener('click', () => {
      const targetW = state.popoverWidth >= 620 ? 480 : Math.min(720, window.innerWidth - 24);
      state.popoverWidth = targetW;
      pop.style.width = `${targetW}px`;
      const rect = pop.getBoundingClientRect();
      if (rect.right > window.innerWidth - 10) {
        pop.style.left = `${Math.max(10, window.innerWidth - targetW - 10)}px`;
      }
      updatePopExpandIcon();
      saveGlobal('lsb_popover_width', targetW);
    });

    pop.querySelector('.lsb-pop-close').addEventListener('click', closeHighlightPopover);
    pop.querySelector('.lsb-pop-open-settings').addEventListener('click', () => openDrawer('settings'));

    pop.querySelectorAll('.lsb-hl-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const color = btn.dataset.hlColor;
        if (state.popover.existingHighlightId) {
          recolorHighlightById(state.popover.existingHighlightId, color);
          showToast('Highlight updated');
        } else if (state.popover.range) {
          const hl = applyHighlightToRange(state.popover.range, color);
          if (hl) {
            state.popover.existingHighlightId = hl.id;
            ui.popDelHl.style.display = 'inline-flex';
            window.getSelection()?.removeAllRanges();
            showToast('Text highlighted');
          }
        }
      });
    });

    ui.popDelHl.addEventListener('click', () => {
      if (state.popover.existingHighlightId) {
        removeHighlightById(state.popover.existingHighlightId);
        state.popover.existingHighlightId = null;
        ui.popDelHl.style.display = 'none';
        showToast('Highlight removed');
      }
    });

    ui.popSaveBtn.addEventListener('click', () => {
      const term = state.popover.selectedText.slice(0, 120);
      const lastAssistant = [...state.popover.messages].reverse().find((m) => m.role === 'assistant');
      const summary =
        (lastAssistant && lastAssistant.content.replace(/```genui[\s\S]*?```/g, '').trim().slice(0, 420)) ||
        state.popover.glossaryEntry?.summary ||
        state.popover.webLookup?.summary ||
        state.popover.surroundingText.slice(0, 260);
      const analogy = state.popover.glossaryEntry?.analogy || '';
      saveToVocabDeck(term, summary, analogy);
    });

    pop.querySelectorAll('.lsb-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const kind = chip.dataset.prompt;
        const term = state.popover.selectedText;
        const langs = state.settings.analogyLanguages || 'Rust, Go, TypeScript';
        const prompts = {
          explain: `Explain this clearly in plain English in the context of the passage. Teach ONE concept at a time: show a small 3–6 line Lean 4 code block and finish explaining it completely right underneath BEFORE moving to the next concept/code block. Explain unfamiliar symbols and include a small math example if math is involved: "${term}"`,
          symbols: `Break down EVERY Lean symbol, operator, or notation appearing here (such as |, :=, :, →, =>, ∀, ≤) in plain English, show a small Lean 4 example using them, and walk through a concrete mathematical / numerical example if math is involved: "${term}"`,
          analogy: `Explain "${term}" by comparing a concrete Lean 4 example side-by-side with ${langs} using a fenced \`\`\`genui JSON \`compare\` card (NEVER XML tags).`,
          trace: `Break down and trace "${term}" step by step using a fenced \`\`\`genui JSON block with "type": "stepper" (NEVER XML tags like <stepper> or <br/>). Include a short Lean 4 code example and clear explanation on the steps.`
        };
        sendPopoverAiMessage(prompts[kind] || prompts.explain, chip.textContent.trim());
      });
    });

    ui.popForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.popover.streaming) {
        abortPopoverStream();
        return;
      }
      const q = ui.popInput.value.trim();
      if (!q) return;
      ui.popInput.value = '';
      sendPopoverAiMessage(q, q);
    });

    ui.popInput.addEventListener('keydown', (e) => e.stopPropagation());
    shadow.appendChild(pop);
  }

  function openHighlightPopover(selectedText, surroundingText, range, rect, existingHighlightId = null) {
    abortPopoverStream();
    state.popover = {
      open: true,
      selectedText,
      surroundingText,
      range: range ? range.cloneRange() : null,
      anchorRect: rect,
      existingHighlightId,
      messages: [],
      streaming: false,
      port: null,
      glossaryEntry: null,
      webLookup: null
    };

    ui.popTerm.textContent = selectedText.length > 44 ? selectedText.slice(0, 41) + '...' : selectedText;
    ui.popDelHl.style.display = existingHighlightId ? 'inline-flex' : 'none';
    ui.popChat.textContent = '';
    ui.popInput.value = '';
    ui.popSendBtn.innerHTML = ICONS.send;
    ui.popSendBtn.title = 'Send';

    ui.popLinkLean.href = `https://lean-lang.org/doc/reference/latest/?q=${encodeURIComponent(selectedText.slice(0, 120))}`;
    ui.popLinkGoogle.href = `https://www.google.com/search?q=${encodeURIComponent(`lean 4 ${selectedText.slice(0, 120)}`)}`;

    const popW = Math.min(state.popoverWidth || 480, window.innerWidth - 20);
    ui.popover.style.width = `${popW}px`;
    ui.popover.style.height = '';
    ui.popover.style.maxHeight = '76vh';
    ui.popover.style.display = 'flex';
    if (ui.popExpandBtn) {
      const isWide = popW >= 620;
      ui.popExpandBtn.innerHTML = isWide ? ICONS.shrink : ICONS.expand;
      ui.popExpandBtn.title = isWide ? 'Compact width' : 'Expand width';
    }

    let left = rect.left + rect.width / 2 - popW / 2;
    left = Math.max(10, Math.min(window.innerWidth - popW - 10, left));
    let top = rect.bottom + 10;
    if (top + 360 > window.innerHeight && rect.top > 240) {
      top = Math.max(12, rect.top - 320);
    } else if (top + 220 > window.innerHeight) {
      top = Math.max(12, window.innerHeight - 380);
    }
    ui.popover.style.left = `${Math.round(left)}px`;
    ui.popover.style.top = `${Math.round(top)}px`;

    const gloss = window.LSB_GLOSSARY ? window.LSB_GLOSSARY.lookup(selectedText) : null;
    state.popover.glossaryEntry = gloss;
    if (gloss) {
      renderGlossaryCard(ui.popInstant, gloss);
    } else {
      ui.popInstant.textContent = '';
      const words = selectedText.trim().split(/\s+/);
      if (words.length <= 4 && selectedText.length <= 50) {
        ui.popInstant.innerHTML = `<div class="lsb-instant-loading">Looking up "${window.LSB_GENUI.escapeHtml(selectedText)}"...</div>`;
        const lookupToken = selectedText;
        chrome.runtime.sendMessage({ type: 'LOOKUP_WEB', term: selectedText }, (resp) => {
          if (!state.popover.open || state.popover.selectedText !== lookupToken) return;
          if (resp?.ok && resp.result) {
            state.popover.webLookup = resp.result;
            renderWebLookupCard(ui.popInstant, resp.result);
          } else {
            ui.popInstant.innerHTML = `<div class="lsb-instant-hint">Select a quick action above or ask a question below.</div>`;
          }
        });
      } else {
        const preview = selectedText.length > 140 ? selectedText.slice(0, 137) + '...' : selectedText;
        ui.popInstant.innerHTML = `<div class="lsb-instant-quote">"${window.LSB_GENUI.escapeHtml(preview)}"</div>`;
      }
    }

    if (
      state.settings.autoExplainOnSelect &&
      (state.settings.apiKey || /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(state.settings.baseUrl))
    ) {
      sendPopoverAiMessage(
        `Explain "${selectedText}" clearly in context, including any symbols or math intuition involved.`,
        'Auto-explain'
      );
    }
  }

  function closeHighlightPopover() {
    abortPopoverStream();
    state.popover.open = false;
    if (ui.popover) ui.popover.style.display = 'none';
  }

  function renderGlossaryCard(container, g) {
    const esc = window.LSB_GENUI.escapeHtml;
    container.textContent = '';
    const card = document.createElement('div');
    card.className = 'lsb-gloss-card';
    card.innerHTML = `
      <div class="lsb-gloss-top">
        <strong>${esc(g.term)}</strong>
        <span class="lsb-gloss-cat">${esc(g.category)}</span>
      </div>
      <div class="lsb-gloss-sum">${window.LSB_GENUI.renderMarkdownHtml(g.summary)}</div>
      ${g.analogy ? `<div class="lsb-gloss-analogy"><span class="lsb-analogy-lbl">Rust / Go / TS</span>${window.LSB_GENUI.renderMarkdownHtml(g.analogy)}</div>` : ''}
    `;
    if (g.example) {
      card.appendChild(
        window.LSB_GENUI.createCodeCardEl(
          g.example,
          'lean',
          (txt) => {
            copyToClipboard(txt);
            showToast('Code copied');
          },
          (code) => runInSandbox(code)
        )
      );
    }
    container.appendChild(card);
  }

  function renderWebLookupCard(container, r) {
    const esc = window.LSB_GENUI.escapeHtml;
    container.innerHTML = `
      <div class="lsb-gloss-card">
        <div class="lsb-gloss-top">
          <strong>${esc(r.title)}</strong>
          <span class="lsb-gloss-cat">${esc(r.source)}${r.partOfSpeech ? ` · ${esc(r.partOfSpeech)}` : ''}</span>
        </div>
        <div class="lsb-gloss-sum">${esc(r.summary)}</div>
      </div>
    `;
  }

  // ---------------- Streaming AI Chat (Popover & Drawer) ----------------
  function abortPopoverStream() {
    if (state.popover.port) {
      try { state.popover.port.postMessage({ type: 'abort' }); } catch (_) {}
      try { state.popover.port.disconnect(); } catch (_) {}
      state.popover.port = null;
    }
    state.popover.streaming = false;
    if (ui.popSendBtn) {
      ui.popSendBtn.innerHTML = ICONS.send;
      ui.popSendBtn.title = 'Send';
    }
  }

  function sendPopoverAiMessage(promptText, displayLabel) {
    abortPopoverStream();
    // Clean up any previous unfinished empty turn so stacked "Thinking..." bubbles never appear
    const msgs = state.popover.messages;
    if (msgs.length >= 2 && msgs[msgs.length - 1].role === 'assistant' && !msgs[msgs.length - 1].content.trim()) {
      msgs.splice(-2, 2);
    }

    state.popover.messages.push({ role: 'user', content: promptText, display: displayLabel || promptText });
    const assistantMsg = { role: 'assistant', content: '' };
    state.popover.messages.push(assistantMsg);

    const msgNodes = renderChatThread(ui.popChat, state.popover.messages, {
      onFollowUp: (text) => sendPopoverAiMessage(text, text),
      onPinAnswer: (answerText) => {
        const rect = state.popover.anchorRect;
        const aRect = anchorEl.getBoundingClientRect();
        const px = rect ? Math.max(8, rect.right - aRect.left + 12) : 20;
        const py = rect ? Math.max(8, rect.top - aRect.top) : window.scrollY + 80;
        const cleanText = `[${state.popover.selectedText.slice(0, 40)}]\n${answerText.replace(/```genui[\s\S]*?```/g, '').trim()}`;
        createPinAt(px, py, cleanText, '#38bdf8', true);
        showToast('Pinned explanation to page');
      },
      onSaveAnswer: (answerText) => {
        const clean = answerText.replace(/```genui[\s\S]*?```/g, '').trim().slice(0, 460);
        saveToVocabDeck(state.popover.selectedText.slice(0, 120), clean, '');
      }
    });

    const activeBubble = msgNodes[msgNodes.length - 1];
    state.popover.streaming = true;
    ui.popSendBtn.innerHTML = ICONS.stop;
    ui.popSendBtn.title = 'Stop generating';

    const retryFn = () => {
      // Remove the failed user+assistant pair and re-send cleanly
      state.popover.messages.splice(-2, 2);
      sendPopoverAiMessage(promptText, displayLabel);
    };

    function resetSendBtn() {
      state.popover.streaming = false;
      ui.popSendBtn.innerHTML = ICONS.send;
      ui.popSendBtn.title = 'Send';
    }

    let port;
    try {
      port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
    } catch (err) {
      resetSendBtn();
      renderChatError(
        activeBubble.contentEl,
        'Lean Lens was reloaded in Chrome. Refresh this page once to reconnect.',
        { showReloadBtn: true }
      );
      return;
    }

    state.popover.port = port;
    let settled = false;

    port.onDisconnect.addListener(() => {
      if (settled) return;
      settled = true;
      state.popover.port = null;
      resetSendBtn();
      if (!assistantMsg.content.trim()) {
        const lastErr = chrome.runtime.lastError?.message || '';
        const isInvalidated = /invalidated|receiving end/i.test(lastErr);
        renderChatError(
          activeBubble.contentEl,
          isInvalidated
            ? 'Lean Lens was updated or reloaded. Refresh this tab to reconnect.'
            : `Connection closed before a reply arrived${lastErr ? `: ${lastErr}` : ''}.`,
          isInvalidated ? { showReloadBtn: true } : { onRetry: retryFn }
        );
      } else {
        activeBubble.actionsEl.style.display = 'flex';
      }
    });

    port.onMessage.addListener((ev) => {
      if (ev.type === 'delta') {
        assistantMsg.content += ev.text;
        window.LSB_GENUI.renderMessageInto(activeBubble.contentEl, assistantMsg.content, activeBubble.callbacks);
        ui.popChat.scrollTop = ui.popChat.scrollHeight;
      } else if (ev.type === 'done') {
        settled = true;
        resetSendBtn();
        if (!assistantMsg.content.trim()) {
          const reason = ev.finishReason === 'content_filter'
            ? 'The provider filtered this response.'
            : 'The model returned an empty response (it may have timed out or been blocked by SERV Guard).';
          renderChatError(activeBubble.contentEl, reason, { onRetry: retryFn, showSettingsBtn: true });
        } else {
          activeBubble.actionsEl.style.display = 'flex';
        }
        try { port.disconnect(); } catch (_) {}
        state.popover.port = null;
      } else if (ev.type === 'aborted') {
        settled = true;
        resetSendBtn();
        if (!assistantMsg.content.trim()) {
          activeBubble.contentEl.innerHTML = '<div class="lsb-thinking">Stopped.</div>';
        } else {
          activeBubble.actionsEl.style.display = 'flex';
        }
        try { port.disconnect(); } catch (_) {}
        state.popover.port = null;
      } else if (ev.type === 'error') {
        settled = true;
        resetSendBtn();
        renderChatError(activeBubble.contentEl, ev.message, {
          showSettingsBtn: ev.code === 'NO_API_KEY',
          onRetry: ev.code === 'NO_API_KEY' ? null : retryFn
        });
        try { port.disconnect(); } catch (_) {}
        state.popover.port = null;
      }
    });

    try {
      port.postMessage({
        type: 'chat',
        messages: state.popover.messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        pageContext: {
          title: getPageTitle(),
          url: location.href,
          selectedText: state.popover.selectedText,
          surroundingText: state.popover.surroundingText
        }
      });
    } catch (err) {
      settled = true;
      resetSendBtn();
      renderChatError(
        activeBubble.contentEl,
        'Lean Lens was reloaded in Chrome. Refresh this page once to reconnect.',
        { showReloadBtn: true }
      );
    }
  }

  function renderChatError(el, message, opts = {}) {
    const options = typeof opts === 'boolean' ? { showSettingsBtn: opts } : (opts || {});
    el.textContent = '';
    const box = document.createElement('div');
    box.className = 'lsb-err-box';
    const textDiv = document.createElement('div');
    textDiv.textContent = message;
    box.appendChild(textDiv);

    if (options.showSettingsBtn || options.showReloadBtn || options.onRetry) {
      const btnRow = document.createElement('div');
      btnRow.style.cssText = 'display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;';

      if (options.showReloadBtn) {
        const reloadBtn = document.createElement('button');
        reloadBtn.type = 'button';
        reloadBtn.className = 'lsb-genui-primary-btn';
        reloadBtn.textContent = 'Refresh Page';
        reloadBtn.addEventListener('click', () => location.reload());
        btnRow.appendChild(reloadBtn);
      }
      if (typeof options.onRetry === 'function') {
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'lsb-genui-primary-btn';
        retryBtn.textContent = 'Retry';
        retryBtn.addEventListener('click', () => options.onRetry());
        btnRow.appendChild(retryBtn);
      }
      if (options.showSettingsBtn) {
        const setBtn = document.createElement('button');
        setBtn.type = 'button';
        setBtn.className = 'lsb-genui-mini-btn';
        setBtn.textContent = 'Open AI Settings';
        setBtn.addEventListener('click', () => openDrawer('settings'));
        btnRow.appendChild(setBtn);
      }
      box.appendChild(btnRow);
    }
    el.appendChild(box);
  }

  function renderChatThread(container, messages, handlers) {
    container.textContent = '';
    const nodes = [];

    for (let i = 0; i < messages.length; i++) {
      const m = messages[i];
      const row = document.createElement('div');
      row.className = `lsb-msg lsb-msg-${m.role}`;

      if (m.role === 'user') {
        const bubble = document.createElement('div');
        bubble.className = 'lsb-user-bubble';
        bubble.textContent = m.display || m.content;
        row.appendChild(bubble);
        container.appendChild(row);
        nodes.push({ row, contentEl: bubble });
      } else {
        const bubble = document.createElement('div');
        bubble.className = 'lsb-ai-bubble';

        const contentEl = document.createElement('div');
        contentEl.className = 'lsb-ai-content';

        const callbacks = {
          onUserSubmit: (val) => handlers.onFollowUp(val),
          onCopy: (txt) => {
            copyToClipboard(txt);
            showToast('Code copied');
          },
          onRunLean: (code) => runInSandbox(code)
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
        pinBtn.addEventListener('click', () => handlers.onPinAnswer(m.content));

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'lsb-mini-act';
        copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
        copyBtn.addEventListener('click', () => {
          copyToClipboard(m.content.replace(/```genui[\s\S]*?```/g, '').trim());
          showToast('Answer copied');
        });

        actionsEl.append(pinBtn, copyBtn);

        if (handlers.onSaveAnswer) {
          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.className = 'lsb-mini-act';
          saveBtn.innerHTML = `${ICONS.plus}<span>Vocab</span>`;
          saveBtn.addEventListener('click', () => handlers.onSaveAnswer(m.content));
          actionsEl.appendChild(saveBtn);
        }

        bubble.append(contentEl, actionsEl);
        row.appendChild(bubble);
        container.appendChild(row);
        nodes.push({ row, contentEl, actionsEl, callbacks });
      }
    }

    container.scrollTop = container.scrollHeight;
    return nodes;
  }

  // ---------------- Build Resizable Slide-Out Study Drawer ----------------
  function buildStudyDrawer() {
    const drawer = document.createElement('aside');
    drawer.className = 'lsb-drawer';

    drawer.innerHTML = `
      <div class="lsb-drawer-resizer" title="Drag to resize width"></div>
      <div class="lsb-drawer-head">
        <div class="lsb-drawer-brand">
          <span class="lsb-brand-glyph">∀</span>
          <div>
            <div class="lsb-brand-title">Lean Lens</div>
            <div class="lsb-brand-sub">Study Board &amp; Tutor</div>
          </div>
        </div>
        <div class="lsb-drawer-head-btns">
          <button type="button" class="lsb-icon-btn lsb-drawer-expand" title="Expand drawer width">${ICONS.expand}</button>
          <button type="button" class="lsb-icon-btn lsb-drawer-close" title="Close (Esc)">${ICONS.close}</button>
        </div>
      </div>
      <div class="lsb-drawer-tabs">
        <button type="button" class="lsb-dtab active" data-tab="ai">${ICONS.sparkles}<span>Tutor</span></button>
        <button type="button" class="lsb-dtab" data-tab="sandbox">${ICONS.play}<span>Run</span></button>
        <button type="button" class="lsb-dtab" data-tab="vocab">${ICONS.vocab}<span>Vocab</span></button>
        <button type="button" class="lsb-dtab" data-tab="notes">${ICONS.notes}<span>Notes</span></button>
        <button type="button" class="lsb-dtab" data-tab="settings">${ICONS.settings}<span>Setup</span></button>
      </div>
      <div class="lsb-drawer-body">
        <!-- Tab 1: Page AI Tutor -->
        <div class="lsb-pane active is-empty" data-pane="ai">
          <div class="lsb-pane-toolbar lsb-ai-toolbar">
            <span class="lsb-pane-hint"><strong class="lsb-ctx-title"></strong></span>
            <div class="lsb-ai-toolbar-actions">
              <button type="button" class="lsb-mini-act lsb-drawer-history-btn" title="Saved chats">${ICONS.history}<span>History</span><span class="lsb-hist-badge" style="display:none"></span></button>
              <button type="button" class="lsb-mini-act lsb-drawer-clear-chat" title="Start a new chat">${ICONS.newChat}<span>New</span></button>
            </div>
          </div>

          <div class="lsb-history-panel" style="display:none">
            <div class="lsb-history-head">
              <span>Recent Chats</span>
              <button type="button" class="lsb-history-clear-all" style="display:none">Clear all</button>
            </div>
            <div class="lsb-history-list"></div>
          </div>

          <div class="lsb-ai-stage">
            <div class="lsb-ai-hero">
              <span class="lsb-hero-ctx"></span>
              <h2 class="lsb-hero-title">Ready when you are.</h2>
            </div>

            <div class="lsb-drawer-chat"></div>

            <form class="lsb-drawer-form">
              <div class="lsb-composer-pill">
                <input type="text" class="lsb-drawer-input" placeholder="Ask Lean Lens..." />
                <button type="submit" class="lsb-send-btn lsb-drawer-send" title="Send">${ICONS.send}</button>
              </div>
            </form>

            <div class="lsb-drawer-starters">
              <button type="button" class="lsb-starter-pill" data-starter="summary">Break down chapter</button>
              <button type="button" class="lsb-starter-pill" data-starter="compare">Compare Rust, Go &amp; TS</button>
              <button type="button" class="lsb-starter-pill" data-starter="quiz">Quick quiz</button>
            </div>
          </div>
        </div>

        <!-- Tab 2: Live Lean 4 Sandbox (Low-RAM Multi-Tab) -->
        <div class="lsb-pane" data-pane="sandbox">
          <div class="lsb-sandbox-tabs-bar">
            <div class="lsb-sandbox-tabs"></div>
            <button type="button" class="lsb-sandbox-add-tab" title="New Lean file tab (max 3 live tabs)">${ICONS.plus}</button>
          </div>
          <div class="lsb-sandbox-bar">
            <span class="lsb-sandbox-status">Lean 4 Live Sandbox · live.lean-lang.org</span>
            <div class="lsb-sandbox-actions">
              <button type="button" class="lsb-mini-act lsb-sandbox-theme" title="Toggle Sandbox Dark / Light theme">${ICONS.moonSm}<span>Dark</span></button>
              <button type="button" class="lsb-mini-act lsb-sandbox-clear" title="Clear active file without reloading">Clear</button>
              <button type="button" class="lsb-mini-act lsb-sandbox-starter" title="Reset active file to starter Lean 4 example">Starter</button>
              <a class="lsb-mini-act lsb-sandbox-ext" href="https://live.lean-lang.org/?theme=dark&wordWrap=true" target="_blank" rel="noopener" title="Open active tab in full browser tab">Full tab ${ICONS.extLink}</a>
            </div>
          </div>
          <div class="lsb-sandbox-stage"></div>
        </div>

        <!-- Tab 2: Vocab Deck -->
        <div class="lsb-pane" data-pane="vocab">
          <div class="lsb-pane-toolbar">
            <input type="search" class="lsb-search-input lsb-vocab-search" placeholder="Filter saved terms..." />
            <button type="button" class="lsb-mini-act lsb-export-vocab">Export .md</button>
          </div>
          <div class="lsb-vocab-list"></div>
        </div>

        <!-- Tab 3: Page Notes, Highlights & Progress -->
        <div class="lsb-pane" data-pane="notes">
          <div class="lsb-progress-card">
            <label class="lsb-check-row">
              <input type="checkbox" class="lsb-complete-cb" />
              <span>Mark this chapter complete</span>
            </label>
            <div class="lsb-progress-meta"></div>
          </div>
          <div class="lsb-pane-toolbar">
            <span class="lsb-pane-hint">Notes &amp; Highlights on this page</span>
            <button type="button" class="lsb-mini-act lsb-export-notes">Export .md</button>
          </div>
          <div class="lsb-notes-list"></div>
        </div>

        <!-- Tab 4: AI & Study Settings -->
        <div class="lsb-pane" data-pane="settings">
          <form class="lsb-settings-form">
            <label class="lsb-field">
              <span>AI Provider Preset</span>
              <select class="lsb-set-provider">
                <option value="openserv">SERV Reasoning (openserv.ai)</option>
                <option value="lmstudio">LM Studio (Local — Free)</option>
                <option value="ollama">Ollama (Local — Free)</option>
                <option value="openai">OpenAI</option>
                <option value="openrouter">OpenRouter</option>
                <option value="custom">Custom OpenAI-Compatible</option>
              </select>
            </label>

            <div class="lsb-quick-models"></div>

            <label class="lsb-field">
              <span>API Base URL</span>
              <input type="url" class="lsb-set-url" placeholder="https://inference-api.openserv.ai/v1" />
            </label>

            <label class="lsb-field">
              <span>Model ID</span>
              <input type="text" class="lsb-set-model" placeholder="gpt-5.4-mini" />
            </label>

            <label class="lsb-field">
              <span>API Key <small>(stored locally in Chrome only)</small></span>
              <div class="lsb-key-row">
                <input type="password" class="lsb-set-key" placeholder="Paste your SERV / API key..." />
                <button type="button" class="lsb-mini-act lsb-toggle-key">Show</button>
              </div>
            </label>

            <label class="lsb-field">
              <span>Preferred Analogy Languages</span>
              <input type="text" class="lsb-set-langs" placeholder="Rust, Go, TypeScript" />
            </label>

            <label class="lsb-check-row">
              <input type="checkbox" class="lsb-set-genui" />
              <span>Enable GenUI interactive cards (compare, steppers, quizzes, guided prompts)</span>
            </label>

            <label class="lsb-check-row">
              <input type="checkbox" class="lsb-set-auto" />
              <span>Auto-explain immediately when highlighting text</span>
            </label>

            <label class="lsb-field">
              <span>Extra Tutor Instructions <small>(optional)</small></span>
              <textarea class="lsb-set-custom" rows="3" placeholder="e.g. Always show a Go example first, include math notation explanations..."></textarea>
            </label>

            <div class="lsb-settings-actions">
              <button type="submit" class="lsb-genui-primary-btn">Save Settings</button>
              <button type="button" class="lsb-genui-mini-btn lsb-test-conn">Test Connection</button>
            </div>
            <div class="lsb-conn-status"></div>
          </form>
        </div>
      </div>
    `;

    ui.drawer = drawer;
    ui.aiPane = drawer.querySelector('.lsb-pane[data-pane="ai"]');
    ui.drawerExpandBtn = drawer.querySelector('.lsb-drawer-expand');
    ui.drawerStarters = drawer.querySelector('.lsb-drawer-starters');
    ui.drawerChat = drawer.querySelector('.lsb-drawer-chat');
    ui.drawerInput = drawer.querySelector('.lsb-drawer-input');
    ui.drawerSendBtn = drawer.querySelector('.lsb-drawer-send');
    ui.ctxTitle = drawer.querySelector('.lsb-ctx-title');
    ui.heroCtx = drawer.querySelector('.lsb-hero-ctx');
    ui.historyBtn = drawer.querySelector('.lsb-drawer-history-btn');
    ui.historyBadge = drawer.querySelector('.lsb-hist-badge');
    ui.historyPanel = drawer.querySelector('.lsb-history-panel');
    ui.historyList = drawer.querySelector('.lsb-history-list');
    ui.historyClearAll = drawer.querySelector('.lsb-history-clear-all');
    ui.vocabList = drawer.querySelector('.lsb-vocab-list');
    ui.vocabSearch = drawer.querySelector('.lsb-vocab-search');
    ui.notesList = drawer.querySelector('.lsb-notes-list');
    ui.completeCb = drawer.querySelector('.lsb-complete-cb');
    ui.progressMeta = drawer.querySelector('.lsb-progress-meta');
    ui.sandboxTabs = drawer.querySelector('.lsb-sandbox-tabs');
    ui.sandboxAddTabBtn = drawer.querySelector('.lsb-sandbox-add-tab');
    ui.sandboxStatus = drawer.querySelector('.lsb-sandbox-status');
    ui.sandboxThemeBtn = drawer.querySelector('.lsb-sandbox-theme');
    ui.sandboxExtLink = drawer.querySelector('.lsb-sandbox-ext');
    ui.sandboxStage = drawer.querySelector('.lsb-sandbox-stage');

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

    ui.sandboxThemeBtn.addEventListener('click', async () => {
      state.sandbox.theme = state.sandbox.theme === 'dark' ? 'light' : 'dark';
      saveGlobal('lsb_sandbox_theme', state.sandbox.theme);
      updateSandboxThemeBtn();
      for (const tab of state.sandbox.tabs) {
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

    drawer.querySelector('.lsb-sandbox-clear').addEventListener('click', async () => {
      const active = getActiveSandboxTab();
      if (!active) return;
      await replaceSandboxTabContent(active, '');
      showToast(`Cleared ${active.name}`);
    });

    drawer.querySelector('.lsb-sandbox-starter').addEventListener('click', async () => {
      const active = getActiveSandboxTab();
      if (active) {
        await replaceSandboxTabContent(active, DEFAULT_SANDBOX_CODE);
        showToast(`Loaded starter into ${active.name}`);
      } else {
        openSandboxTab();
      }
    });

    const pageTitleShort = getPageTitle().slice(0, 42);
    ui.ctxTitle.textContent = pageTitleShort;
    if (ui.heroCtx) ui.heroCtx.textContent = pageTitleShort;

    // Drag-to-resize handle on left edge of drawer
    const resizer = drawer.querySelector('.lsb-drawer-resizer');
    resizer.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      resizer.classList.add('dragging');
      drawer.classList.add('resizing');
      function onMove(ev) {
        const nextWidth = window.innerWidth - ev.clientX;
        applyDrawerWidth(nextWidth, false);
      }
      function onUp() {
        resizer.classList.remove('dragging');
        drawer.classList.remove('resizing');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        saveGlobal('lsb_drawer_width', state.drawerWidth);
      }
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // 1-click Expand / Compact width toggle
    ui.drawerExpandBtn.addEventListener('click', () => {
      if (state.drawerWidth >= 640) {
        applyDrawerWidth(Math.min(460, state.prevDrawerWidth || 460), true);
      } else {
        state.prevDrawerWidth = state.drawerWidth;
        applyDrawerWidth(Math.min(720, Math.floor(window.innerWidth * 0.58)), true);
      }
    });

    drawer.querySelector('.lsb-drawer-close').addEventListener('click', closeDrawer);
    drawer.querySelectorAll('.lsb-dtab').forEach((tab) => {
      tab.addEventListener('click', () => switchDrawerTab(tab.dataset.tab));
    });

    ui.historyBtn.addEventListener('click', () => {
      toggleChatHistoryPanel();
    });

    ui.historyClearAll.addEventListener('click', async () => {
      state.chatHistory = [];
      await saveGlobal('lsb_chat_history', []);
      renderChatHistoryList();
      showToast('Cleared chat history');
    });

    drawer.querySelector('.lsb-drawer-clear-chat').addEventListener('click', () => {
      startNewDrawerChat(true);
    });

    drawer.querySelectorAll('.lsb-drawer-starters .lsb-starter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const k = pill.dataset.starter;
        const langs = state.settings.analogyLanguages || 'Rust, Go, TypeScript';
        const prompts = {
          summary: `Break down "${getPageTitle()}" slowly and clearly in plain English. Teach ONE concept at a time: show a small Lean 4 code block and finish explaining it completely before moving to the next concept. Explain any unfamiliar symbols and include a small math example if math is involved.`,
          compare: `Take the main Lean 4 concept on "${getPageTitle()}" and compare it with ${langs} using a \`compare\` GenUI widget, explaining each difference clearly.`,
          quiz: `Give me 1 practical \`quiz\` GenUI widget checking whether I understood "${getPageTitle()}".`
        };
        sendDrawerAiMessage(prompts[k], pill.textContent.trim());
      });
    });

    drawer.querySelector('.lsb-drawer-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.drawerChat.streaming) {
        abortDrawerStream();
        return;
      }
      const q = ui.drawerInput.value.trim();
      if (!q) return;
      ui.drawerInput.value = '';
      sendDrawerAiMessage(q, q);
    });
    ui.drawerInput.addEventListener('keydown', (e) => e.stopPropagation());

    ui.vocabSearch.addEventListener('input', renderVocabTab);
    ui.vocabSearch.addEventListener('keydown', (e) => e.stopPropagation());
    drawer.querySelector('.lsb-export-vocab').addEventListener('click', exportVocabMarkdown);

    ui.completeCb.addEventListener('change', async () => {
      if (ui.completeCb.checked) {
        state.completed[PAGE_KEY] = { title: getPageTitle(), url: location.href, completedAt: Date.now() };
        showToast('Chapter marked complete');
      } else {
        delete state.completed[PAGE_KEY];
      }
      await saveGlobal('lsb_completed', state.completed);
      renderNotesTab();
    });
    drawer.querySelector('.lsb-export-notes').addEventListener('click', exportPageNotesMarkdown);

    ui.setProvider = drawer.querySelector('.lsb-set-provider');
    ui.quickModels = drawer.querySelector('.lsb-quick-models');
    ui.setUrl = drawer.querySelector('.lsb-set-url');
    ui.setModel = drawer.querySelector('.lsb-set-model');
    ui.setKey = drawer.querySelector('.lsb-set-key');
    ui.setLangs = drawer.querySelector('.lsb-set-langs');
    ui.setGenui = drawer.querySelector('.lsb-set-genui');
    ui.setAuto = drawer.querySelector('.lsb-set-auto');
    ui.setCustom = drawer.querySelector('.lsb-set-custom');
    ui.connStatus = drawer.querySelector('.lsb-conn-status');

    [ui.setUrl, ui.setModel, ui.setKey, ui.setLangs, ui.setCustom].forEach((el) => {
      el.addEventListener('keydown', (e) => e.stopPropagation());
    });

    ui.setProvider.addEventListener('change', () => {
      const preset = PROVIDER_PRESETS[ui.setProvider.value];
      if (preset) {
        if (preset.baseUrl) ui.setUrl.value = preset.baseUrl;
        if (preset.model) ui.setModel.value = preset.model;
        renderQuickModelChips(ui.setProvider.value);
      }
    });

    drawer.querySelector('.lsb-toggle-key').addEventListener('click', (e) => {
      const isPw = ui.setKey.type === 'password';
      ui.setKey.type = isPw ? 'text' : 'password';
      e.target.textContent = isPw ? 'Hide' : 'Show';
    });

    drawer.querySelector('.lsb-settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      state.settings = readSettingsForm();
      await saveGlobal('lsb_settings', state.settings);
      showToast('Settings saved locally');
      ui.connStatus.textContent = 'Saved locally in Chrome storage.';
      ui.connStatus.className = 'lsb-conn-status ok';
    });

    drawer.querySelector('.lsb-test-conn').addEventListener('click', async () => {
      const tempSettings = readSettingsForm();
      state.settings = tempSettings;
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

    shadow.appendChild(drawer);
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
      customInstructions: ui.setCustom.value
    };
  }

  function renderQuickModelChips(providerId) {
    const preset = PROVIDER_PRESETS[providerId];
    ui.quickModels.textContent = '';
    if (!preset?.quickModels?.length) return;
    const lbl = document.createElement('span');
    lbl.className = 'lsb-qm-label';
    lbl.textContent = 'Models:';
    ui.quickModels.appendChild(lbl);
    for (const m of preset.quickModels) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lsb-qm-chip';
      b.textContent = m;
      b.addEventListener('click', () => { ui.setModel.value = m; });
      ui.quickModels.appendChild(b);
    }
  }

  function populateSettingsForm() {
    ui.setProvider.value = state.settings.provider || 'openserv';
    ui.setUrl.value = state.settings.baseUrl || '';
    ui.setModel.value = state.settings.model || '';
    ui.setKey.value = state.settings.apiKey || '';
    ui.setLangs.value = state.settings.analogyLanguages || 'Rust, Go, TypeScript';
    ui.setGenui.checked = state.settings.enableGenUI !== false;
    ui.setAuto.checked = Boolean(state.settings.autoExplainOnSelect);
    ui.setCustom.value = state.settings.customInstructions || '';
    renderQuickModelChips(ui.setProvider.value);
  }

  const MAX_SANDBOX_TABS = 3;
  const SANDBOX_BRIDGE_CHANNEL = 'lean-lens-sandbox';
  const sandboxBridgePending = new Map();

  window.addEventListener('message', (ev) => {
    if (ev.origin !== 'https://live.lean-lang.org') return;
    const data = ev.data;
    if (!data || data.channel !== SANDBOX_BRIDGE_CHANNEL || !data.reqId) return;
    const pending = sandboxBridgePending.get(data.reqId);
    if (!pending) return;
    clearTimeout(pending.timer);
    sandboxBridgePending.delete(data.reqId);
    pending.resolve(data);
  });

  function sendSandboxBridgeCommand(tab, payload, timeoutMs = 450) {
    return new Promise((resolve) => {
      if (!tab?.iframeEl?.contentWindow) {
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
    ui.sandboxThemeBtn.innerHTML = `${isDark ? ICONS.moonSm : ICONS.sunSm}<span>${isDark ? 'Dark' : 'Light'}</span>`;
    ui.sandboxThemeBtn.title = isDark ? 'Switch Sandbox to Light theme' : 'Switch Sandbox to VS Code Dark theme';
  }

  function getActiveSandboxTab() {
    return state.sandbox.tabs.find((t) => t.id === state.sandbox.activeTabId) || null;
  }

  function nudgePopoverAwayFromDrawer() {
    if (!state.popover.open || !ui.popover) return;
    const drawerLeft = window.innerWidth - state.drawerWidth;
    const rect = ui.popover.getBoundingClientRect();
    if (rect.right <= drawerLeft - 10) return;

    const availW = drawerLeft - 22;
    if (availW >= 340) {
      const targetW = Math.min(rect.width, availW);
      ui.popover.style.width = `${Math.round(targetW)}px`;
      ui.popover.style.left = `${Math.max(10, Math.round(drawerLeft - targetW - 12))}px`;
    } else {
      ui.popover.style.left = '10px';
    }
  }

  function ensureSandboxDrawerOpen() {
    if (state.drawerWidth < 620) {
      state.prevDrawerWidth = state.drawerWidth;
      applyDrawerWidth(Math.min(720, Math.floor(window.innerWidth * 0.52)), false);
    }
    state.drawerOpen = true;
    ui.drawer.classList.add('open');
    ui.drawer.querySelectorAll('.lsb-dtab').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'sandbox'));
    ui.drawer.querySelectorAll('.lsb-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === 'sandbox'));
    state.drawerTab = 'sandbox';
    nudgePopoverAwayFromDrawer();
  }

  function updateSandboxBarMeta(tab) {
    if (!tab) return;
    if (ui.sandboxExtLink) {
      ui.sandboxExtLink.href = tab.url || 'https://live.lean-lang.org/?theme=dark&wordWrap=true';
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
    tab.loadSeq = (tab.loadSeq || 0) + 1;
    const seq = tab.loadSeq;

    if (!tab.iframeEl) return;
    // live.lean-lang.org only reads #code= on initial mount and ignores hash-only changes.
    // Bouncing through about:blank forces a clean remount whenever reload fallback is needed.
    const currentSrc = tab.iframeEl.getAttribute('src') || '';
    if (!currentSrc || currentSrc === 'about:blank') {
      tab.iframeEl.src = url;
    } else {
      tab.iframeEl.src = 'about:blank';
      setTimeout(() => {
        if (tab.loadSeq === seq && tab.iframeEl && tab.iframeEl.isConnected) {
          tab.iframeEl.src = url;
        }
      }, 45);
    }
  }

  async function replaceSandboxTabContent(tab, nextCode) {
    const res = await sendSandboxBridgeCommand(tab, { action: 'replace', code: nextCode });
    if (res?.ok) {
      tab.code = res.code;
      tab.url = window.LSB_GENUI.buildPlaygroundUrl(res.code, state.sandbox.theme || 'dark');
      updateSandboxBarMeta(tab);
      return true;
    }
    loadTabIframe(tab, nextCode, { allowEmpty: true });
    updateSandboxBarMeta(tab);
    return false;
  }

  function renderSandboxTabsBar() {
    if (!ui.sandboxTabs) return;
    ui.sandboxTabs.textContent = '';

    for (const tab of state.sandbox.tabs) {
      const btn = document.createElement('div');
      btn.className = `lsb-sandbox-tab${tab.id === state.sandbox.activeTabId ? ' active' : ''}`;
      btn.title = tab.kind === 'scratch'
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
      btn.appendChild(labelBtn);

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
        btn.appendChild(closeBtn);
      }

      ui.sandboxTabs.appendChild(btn);
    }

    if (ui.sandboxAddTabBtn) {
      const atMax = state.sandbox.tabs.length >= MAX_SANDBOX_TABS;
      ui.sandboxAddTabBtn.disabled = atMax;
      ui.sandboxAddTabBtn.title = atMax
        ? `Max ${MAX_SANDBOX_TABS} live tabs open — close one (×) to free RAM`
        : `New Lean file tab (${state.sandbox.tabs.length}/${MAX_SANDBOX_TABS})`;
    }
  }

  function createSandboxTab({ kind, name, code }) {
    const iframe = document.createElement('iframe');
    iframe.className = 'lsb-sandbox-iframe';
    iframe.title = `Lean 4 Live Sandbox — ${name}`;
    iframe.allow = 'clipboard-read; clipboard-write';
    ui.sandboxStage.appendChild(iframe);

    const tab = {
      id: uid('sbx'),
      kind,
      name,
      code: '',
      url: '',
      iframeEl: iframe,
      loadSeq: 0
    };
    state.sandbox.tabs.push(tab);
    loadTabIframe(tab, code);
    renderSandboxTabsBar();
    return tab;
  }

  function activateSandboxTab(tabId) {
    state.sandbox.activeTabId = tabId;
    let activeTab = null;
    for (const tab of state.sandbox.tabs) {
      const isActive = tab.id === tabId;
      if (tab.iframeEl) tab.iframeEl.classList.toggle('active', isActive);
      if (isActive) activeTab = tab;
    }
    renderSandboxTabsBar();
    if (activeTab) updateSandboxBarMeta(activeTab);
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
      const fresh = createSandboxTab({ kind: 'scratch', name: 'Scratch.lean', code: DEFAULT_SANDBOX_CODE });
      activateSandboxTab(fresh.id);
    } else if (state.sandbox.activeTabId === tabId) {
      const nextTab = state.sandbox.tabs[Math.max(0, idx - 1)];
      activateSandboxTab(nextTab.id);
    } else {
      renderSandboxTabsBar();
    }
    showToast(`Closed ${removed.name} (RAM freed)`);
  }

  function openSandboxTab() {
    updateSandboxThemeBtn();
    if (!state.sandbox.tabs.length) {
      const scratch = createSandboxTab({
        kind: 'scratch',
        name: 'Scratch.lean',
        code: DEFAULT_SANDBOX_CODE
      });
      activateSandboxTab(scratch.id);
    }
    ensureSandboxDrawerOpen();
  }

  function getOrCreatePreviewTab(initialCode) {
    let preview = state.sandbox.tabs.find((t) => t.kind === 'preview');
    if (preview) return { tab: preview, created: false };

    if (state.sandbox.tabs.length >= MAX_SANDBOX_TABS) {
      // Never overwrite Scratch.lean; repurpose the last custom tab if at max
      const victim = [...state.sandbox.tabs].reverse().find((t) => t.kind !== 'scratch');
      if (victim) {
        victim.kind = 'preview';
        victim.name = 'Preview.lean';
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
    activateSandboxTab(tab.id);
    ensureSandboxDrawerOpen();

    if (created) {
      showToast(`Running in ${tab.name}`);
      return;
    }

    // Try instant zero-reload append in Monaco (preserves manual edits & Lean LSP session!)
    const res = await sendSandboxBridgeCommand(tab, {
      action: 'append',
      code: snippet,
      divider: '---'
    });

    if (res?.ok) {
      tab.code = res.code;
      tab.url = window.LSB_GENUI.buildPlaygroundUrl(res.code, state.sandbox.theme || 'dark');
      updateSandboxBarMeta(tab);
      if (res.skipped) {
        showToast(`Already at end of ${tab.name}`);
      } else {
        const lines = res.lineCount || (res.code.trim() ? res.code.trim().split('\n').length : 0);
        showToast(`Appended to ${tab.name} (${lines} lines)`);
      }
      return;
    }

    // Automatic fallback if iframe is still booting
    const base = (tab.code || '').trim();
    const combined = !base
      ? snippet
      : base.endsWith(snippet)
        ? base
        : `${base}\n\n-- ---\n${snippet}`;
    loadTabIframe(tab, combined);
    updateSandboxBarMeta(tab);
    const lines = combined.split('\n').length;
    showToast(`Appended to ${tab.name} (${lines} lines)`);
  }

  function extractCleanLeanBlockText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.lsb-page-code-actions, .lsb-page-run-btn, .tactic-state, .hover-info, .tippy-box').forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\u00a0/g, ' ').replace(/\r\n/g, '\n').trim();
  }

  function enhancePageLeanBlocks() {
    const selectors = 'code.hl.lean.block, pre.language-lean, pre.lean:not(.lean-output)';
    document.querySelectorAll(selectors).forEach((el) => {
      if (el.dataset.lsbRunWired) return;
      if (el.classList.contains('lean-output')) return;
      if (el.closest('.lean-output, .eval-steps, .tactic-state, .tippy-box')) return;

      const sample = extractCleanLeanBlockText(el);
      if (!sample || sample.length < 3) return;

      el.dataset.lsbRunWired = '1';
      if (getComputedStyle(el).position === 'static') {
        el.style.position = 'relative';
      }

      const runBtn = document.createElement('button');
      runBtn.type = 'button';
      runBtn.className = 'lsb-page-run-btn';
      runBtn.title = 'Run in Preview.lean (appends below existing code without reloading)';
      runBtn.innerHTML = `${ICONS.play}<span>Run</span>`;

      runBtn.addEventListener('mousedown', (e) => e.stopPropagation());
      runBtn.addEventListener('mouseup', (e) => e.stopPropagation());
      runBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const code = extractCleanLeanBlockText(el);
        if (code) runInSandbox(code);
      });

      el.appendChild(runBtn);
    });
  }

  function openDrawer(tab = 'ai') {
    state.drawerOpen = true;
    ui.drawer.classList.add('open');
    switchDrawerTab(tab);
    if (tab === 'ai' && ui.drawerInput) {
      setTimeout(() => {
        if (state.drawerOpen && state.drawerTab === 'ai' && !state.drawerChat.historyOpen) {
          ui.drawerInput.focus({ preventScroll: true });
        }
      }, 120);
    }
  }

  function closeDrawer() {
    state.drawerOpen = false;
    ui.drawer.classList.remove('open');
  }

  function switchDrawerTab(tab) {
    state.drawerTab = tab;
    ui.drawer.querySelectorAll('.lsb-dtab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    ui.drawer.querySelectorAll('.lsb-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
    if (tab === 'sandbox') {
      if (!state.sandbox.tabs.length) {
        const scratch = createSandboxTab({
          kind: 'scratch',
          name: 'Scratch.lean',
          code: DEFAULT_SANDBOX_CODE
        });
        activateSandboxTab(scratch.id);
      }
      if (state.drawerWidth < 620) {
        state.prevDrawerWidth = state.drawerWidth;
        applyDrawerWidth(Math.min(720, Math.floor(window.innerWidth * 0.52)), false);
      }
      nudgePopoverAwayFromDrawer();
    }
    if (tab === 'vocab') renderVocabTab();
    if (tab === 'notes') renderNotesTab();
    if (tab === 'settings') populateSettingsForm();
  }

  function abortDrawerStream() {
    if (state.drawerChat.port) {
      try { state.drawerChat.port.postMessage({ type: 'abort' }); } catch (_) {}
      try { state.drawerChat.port.disconnect(); } catch (_) {}
      state.drawerChat.port = null;
    }
    state.drawerChat.streaming = false;
    if (ui.drawerSendBtn) {
      ui.drawerSendBtn.innerHTML = ICONS.send;
      ui.drawerSendBtn.title = 'Send';
    }
  }

  function updateTutorEmptyState() {
    if (!ui.aiPane) return;
    const isEmpty = state.drawerChat.messages.length === 0;
    ui.aiPane.classList.toggle('is-empty', isEmpty);
  }

  function startNewDrawerChat(notify = false) {
    abortDrawerStream();
    state.drawerChat.id = null;
    state.drawerChat.messages = [];
    if (ui.drawerChat) ui.drawerChat.textContent = '';
    if (state.drawerChat.historyOpen) toggleChatHistoryPanel(false);
    updateTutorEmptyState();
    renderChatHistoryList();
    if (notify) showToast('Started a fresh chat');
  }

  function toggleChatHistoryPanel(force) {
    const next = typeof force === 'boolean' ? force : !state.drawerChat.historyOpen;
    state.drawerChat.historyOpen = next;
    if (ui.historyPanel) ui.historyPanel.style.display = next ? 'flex' : 'none';
    if (ui.historyBtn) ui.historyBtn.classList.toggle('active', next);
    if (next) renderChatHistoryList();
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

  function persistCurrentDrawerChat() {
    const cleanMsgs = state.drawerChat.messages
      .filter((m) => m && typeof m.content === 'string' && (m.role === 'user' || m.content.trim().length > 0))
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, 16000),
        display: (m.display || m.content).slice(0, 400)
      }));
    if (!cleanMsgs.length) return;

    if (!state.drawerChat.id) {
      state.drawerChat.id = uid('chat');
    }

    const firstUser = cleanMsgs.find((m) => m.role === 'user');
    const rawTitle = (firstUser?.display || firstUser?.content || getPageTitle()).replace(/\s+/g, ' ').trim();
    const title = rawTitle.length > 64 ? rawTitle.slice(0, 61) + '...' : rawTitle;

    const entry = {
      id: state.drawerChat.id,
      title,
      pageTitle: getPageTitle().slice(0, 48),
      pageUrl: location.href,
      updatedAt: Date.now(),
      messages: cleanMsgs
    };

    state.chatHistory = [entry, ...state.chatHistory.filter((c) => c.id !== entry.id)].slice(0, 30);
    saveGlobal('lsb_chat_history', state.chatHistory);
    renderChatHistoryList();
  }

  function renderChatHistoryList() {
    if (ui.historyBadge) {
      const count = state.chatHistory.length;
      ui.historyBadge.textContent = String(count);
      ui.historyBadge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
    if (ui.historyClearAll) {
      ui.historyClearAll.style.display = state.chatHistory.length > 0 ? 'inline-flex' : 'none';
    }
    if (!ui.historyList) return;
    ui.historyList.textContent = '';

    if (!state.chatHistory.length) {
      ui.historyList.innerHTML = '<div class="lsb-history-empty">No saved chats yet. Your Tutor conversations will appear here automatically.</div>';
      return;
    }

    for (const chat of state.chatHistory) {
      const item = document.createElement('div');
      item.className = `lsb-history-item${chat.id === state.drawerChat.id ? ' active' : ''}`;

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
        await saveGlobal('lsb_chat_history', state.chatHistory);
        if (state.drawerChat.id === chat.id) {
          state.drawerChat.id = null;
        }
        renderChatHistoryList();
      });

      item.append(main, del);
      ui.historyList.appendChild(item);
    }
  }

  function openSavedChat(chatId) {
    const found = state.chatHistory.find((c) => c.id === chatId);
    if (!found) return;
    abortDrawerStream();
    state.drawerChat.id = found.id;
    state.drawerChat.messages = (found.messages || []).map((m) => ({
      role: m.role,
      content: m.content || '',
      display: m.display || m.content || ''
    }));
    toggleChatHistoryPanel(false);
    updateTutorEmptyState();
    renderChatThread(ui.drawerChat, state.drawerChat.messages, {
      onFollowUp: (val) => sendDrawerAiMessage(val, val),
      onPinAnswer: (answerText) => {
        const aRect = anchorEl.getBoundingClientRect();
        const py = Math.max(16, -aRect.top + 90);
        const clean = answerText.replace(/```genui[\s\S]*?```/g, '').trim();
        createPinAt(24, py, clean, '#38bdf8', true);
        showToast('Pinned answer to page');
      }
    });
    renderChatHistoryList();
  }

  function sendDrawerAiMessage(promptText, displayLabel) {
    abortDrawerStream();
    if (state.drawerChat.historyOpen) toggleChatHistoryPanel(false);
    const msgs = state.drawerChat.messages;
    if (msgs.length >= 2 && msgs[msgs.length - 1].role === 'assistant' && !msgs[msgs.length - 1].content.trim()) {
      msgs.splice(-2, 2);
    }

    state.drawerChat.messages.push({ role: 'user', content: promptText, display: displayLabel || promptText });
    const assistantMsg = { role: 'assistant', content: '' };
    state.drawerChat.messages.push(assistantMsg);
    updateTutorEmptyState();
    persistCurrentDrawerChat();

    const nodes = renderChatThread(ui.drawerChat, state.drawerChat.messages, {
      onFollowUp: (val) => sendDrawerAiMessage(val, val),
      onPinAnswer: (answerText) => {
        const aRect = anchorEl.getBoundingClientRect();
        const py = Math.max(16, -aRect.top + 90);
        const clean = answerText.replace(/```genui[\s\S]*?```/g, '').trim();
        createPinAt(24, py, clean, '#38bdf8', true);
        showToast('Pinned answer to page');
      }
    });

    const activeBubble = nodes[nodes.length - 1];
    state.drawerChat.streaming = true;
    ui.drawerSendBtn.innerHTML = ICONS.stop;
    ui.drawerSendBtn.title = 'Stop generating';

    const retryFn = () => {
      state.drawerChat.messages.splice(-2, 2);
      sendDrawerAiMessage(promptText, displayLabel);
    };

    function resetDrawerSendBtn() {
      state.drawerChat.streaming = false;
      ui.drawerSendBtn.innerHTML = ICONS.send;
      ui.drawerSendBtn.title = 'Send';
    }

    let port;
    try {
      port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
    } catch (err) {
      resetDrawerSendBtn();
      renderChatError(
        activeBubble.contentEl,
        'Lean Lens was reloaded in Chrome. Refresh this page once to reconnect.',
        { showReloadBtn: true }
      );
      return;
    }

    state.drawerChat.port = port;
    let settled = false;

    port.onDisconnect.addListener(() => {
      if (settled) return;
      settled = true;
      state.drawerChat.port = null;
      resetDrawerSendBtn();
      if (!assistantMsg.content.trim()) {
        const lastErr = chrome.runtime.lastError?.message || '';
        const isInvalidated = /invalidated|receiving end/i.test(lastErr);
        renderChatError(
          activeBubble.contentEl,
          isInvalidated
            ? 'Lean Lens was updated or reloaded. Refresh this tab to reconnect.'
            : `Connection closed before a reply arrived${lastErr ? `: ${lastErr}` : ''}.`,
          isInvalidated ? { showReloadBtn: true } : { onRetry: retryFn }
        );
      } else {
        activeBubble.actionsEl.style.display = 'flex';
        persistCurrentDrawerChat();
      }
    });

    port.onMessage.addListener((ev) => {
      if (ev.type === 'delta') {
        assistantMsg.content += ev.text;
        window.LSB_GENUI.renderMessageInto(activeBubble.contentEl, assistantMsg.content, activeBubble.callbacks);
        ui.drawerChat.scrollTop = ui.drawerChat.scrollHeight;
      } else if (ev.type === 'done') {
        settled = true;
        resetDrawerSendBtn();
        if (!assistantMsg.content.trim()) {
          const reason = ev.finishReason === 'content_filter'
            ? 'The provider filtered this response.'
            : 'The model returned an empty response (it may have timed out or been blocked by SERV Guard).';
          renderChatError(activeBubble.contentEl, reason, { onRetry: retryFn, showSettingsBtn: true });
        } else {
          activeBubble.actionsEl.style.display = 'flex';
          persistCurrentDrawerChat();
        }
        try { port.disconnect(); } catch (_) {}
        state.drawerChat.port = null;
      } else if (ev.type === 'aborted') {
        settled = true;
        resetDrawerSendBtn();
        if (!assistantMsg.content.trim()) {
          activeBubble.contentEl.innerHTML = '<div class="lsb-thinking">Stopped.</div>';
        } else {
          activeBubble.actionsEl.style.display = 'flex';
          persistCurrentDrawerChat();
        }
        try { port.disconnect(); } catch (_) {}
        state.drawerChat.port = null;
      } else if (ev.type === 'error') {
        settled = true;
        resetDrawerSendBtn();
        renderChatError(activeBubble.contentEl, ev.message, {
          showSettingsBtn: ev.code === 'NO_API_KEY',
          onRetry: ev.code === 'NO_API_KEY' ? null : retryFn
        });
        try { port.disconnect(); } catch (_) {}
        state.drawerChat.port = null;
      }
    });

    try {
      port.postMessage({
        type: 'chat',
        messages: state.drawerChat.messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
        pageContext: {
          title: getPageTitle(),
          url: location.href,
          surroundingText: getPageExcerpt()
        }
      });
    } catch (err) {
      settled = true;
      resetDrawerSendBtn();
      renderChatError(
        activeBubble.contentEl,
        'Lean Lens was reloaded in Chrome. Refresh this page once to reconnect.',
        { showReloadBtn: true }
      );
    }
  }

  // ---------------- Vocab Deck & Page Notes Tabs ----------------
  async function saveToVocabDeck(term, summary, analogy = '') {
    const cleanTerm = String(term || '').trim();
    if (!cleanTerm) return;
    const exists = state.vocab.find((v) => v.term.toLowerCase() === cleanTerm.toLowerCase());
    if (exists) {
      if (summary) exists.summary = summary;
      if (analogy) exists.analogy = analogy;
      showToast(`Updated "${cleanTerm}" in Vocab Deck`);
    } else {
      state.vocab.unshift({
        id: uid('voc'),
        term: cleanTerm,
        summary: summary || '',
        analogy: analogy || '',
        pageTitle: getPageTitle(),
        pageUrl: location.href,
        createdAt: Date.now()
      });
      showToast(`Saved "${cleanTerm}" to Vocab Deck`);
    }
    await saveGlobal('lsb_vocab', state.vocab);
    if (state.drawerOpen && state.drawerTab === 'vocab') renderVocabTab();
  }

  function renderVocabTab() {
    const q = (ui.vocabSearch.value || '').trim().toLowerCase();
    const list = state.vocab.filter(
      (v) => !q || v.term.toLowerCase().includes(q) || (v.summary || '').toLowerCase().includes(q)
    );
    ui.vocabList.textContent = '';

    if (!list.length) {
      ui.vocabList.innerHTML = `<div class="lsb-empty">No saved terms yet.<br/>Highlight any word or symbol on the page and click <strong>+ Deck</strong>.</div>`;
      return;
    }

    for (const v of list) {
      const card = document.createElement('div');
      card.className = 'lsb-item-card';

      const head = document.createElement('div');
      head.className = 'lsb-item-head';
      const title = document.createElement('strong');
      title.textContent = v.term;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'lsb-icon-btn';
      del.innerHTML = ICONS.close;
      del.title = 'Remove';
      del.addEventListener('click', async () => {
        state.vocab = state.vocab.filter((x) => x.id !== v.id);
        await saveGlobal('lsb_vocab', state.vocab);
        renderVocabTab();
      });
      head.append(title, del);

      const body = document.createElement('div');
      body.className = 'lsb-item-body';
      body.textContent = v.summary || '—';

      card.append(head, body);
      if (v.analogy) {
        const an = document.createElement('div');
        an.className = 'lsb-item-analogy';
        an.textContent = `Analogy: ${v.analogy}`;
        card.appendChild(an);
      }

      if (v.pageUrl) {
        const link = document.createElement('a');
        link.className = 'lsb-item-link';
        link.href = v.pageUrl;
        link.textContent = `From: ${v.pageTitle || v.pageUrl}`;
        card.appendChild(link);
      }

      ui.vocabList.appendChild(card);
    }
  }

  function renderNotesTab() {
    const totalDone = Object.keys(state.completed).length;
    ui.completeCb.checked = Boolean(state.completed[PAGE_KEY]);
    ui.progressMeta.textContent = `${totalDone} chapter${totalDone === 1 ? '' : 's'} completed · ${state.strokes.length} ink strokes on this page`;

    ui.notesList.textContent = '';

    if (!state.pins.length && !state.highlights.length) {
      ui.notesList.innerHTML = `<div class="lsb-empty">No sticky notes or highlights on this page yet.<br/>Press <strong>Alt + N</strong> to drop a note, or highlight text to mark it.</div>`;
      return;
    }

    for (const pin of state.pins) {
      const card = document.createElement('div');
      card.className = 'lsb-item-card clickable';
      card.style.borderLeft = `2.5px solid ${pin.color || '#facc15'}`;
      card.innerHTML = `<div class="lsb-item-head"><strong>Sticky Note</strong></div>`;
      const body = document.createElement('div');
      body.className = 'lsb-item-body';
      body.textContent = pin.text || '(Empty note)';
      card.appendChild(body);
      card.addEventListener('click', () => {
        if (state.annotationsHidden) toggleAnnotationsHidden(false);
        pin.expanded = true;
        renderAllPins();
        const aRect = anchorEl.getBoundingClientRect();
        window.scrollTo({ top: Math.max(0, window.scrollY + aRect.top + pin.y - 120), behavior: 'smooth' });
      });
      ui.notesList.appendChild(card);
    }

    const hlColors = { yellow: '#facc15', coral: '#fb7185', mint: '#4ade80' };
    const hlLabels = { yellow: 'Key Idea', coral: 'Revisit', mint: 'Mastered' };
    for (const hl of state.highlights) {
      const card = document.createElement('div');
      card.className = 'lsb-item-card clickable';
      card.style.borderLeft = `2.5px solid ${hlColors[hl.color] || '#facc15'}`;

      const head = document.createElement('div');
      head.className = 'lsb-item-head';
      const lbl = document.createElement('strong');
      lbl.textContent = hlLabels[hl.color] || 'Highlight';
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'lsb-icon-btn';
      del.innerHTML = ICONS.close;
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        removeHighlightById(hl.id);
      });
      head.append(lbl, del);

      const body = document.createElement('div');
      body.className = 'lsb-item-body';
      body.textContent = `"${hl.quote}"`;
      card.append(head, body);

      card.addEventListener('click', () => {
        const mark = anchorEl.querySelector(`mark.lsb-hl[data-lsb-hl-id="${hl.id}"]`);
        if (mark) mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      ui.notesList.appendChild(card);
    }
  }

  function exportVocabMarkdown() {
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
  }

  function exportPageNotesMarkdown() {
    const title = getPageTitle();
    const lines = [`# ${title}`, `Source: ${location.href}`, ''];
    if (state.highlights.length) {
      lines.push('## Highlights', '');
      for (const h of state.highlights) lines.push(`- [${h.color}] "${h.quote}"`);
      lines.push('');
    }
    if (state.pins.length) {
      lines.push('## Sticky Notes', '');
      for (const p of state.pins) lines.push(`- ${p.text.replace(/\n/g, '\n  ')}`);
      lines.push('');
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'notes';
    downloadMarkdown(`lean-lens-${slug}.md`, lines.join('\n'));
    showToast('Exported page notes (.md)');
  }

  // ---------------- Global Selection & Keyboard Listeners ----------------
  document.addEventListener('mouseup', (e) => {
    if (state.mode !== 'read') return;
    if (e.target === uiHost || e.target === pinsHost) return;
    if (e.target?.closest?.('.lsb-page-code-actions, .lsb-page-run-btn, .lsb-page-append-btn')) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (path.includes(uiHost) || path.includes(pinsHost)) return;

    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
      const text = sel.toString().replace(/\s+/g, ' ').trim();
      // Support single symbols (`|`), words, sentences, full paragraphs, and multi-line code blocks up to 4000 chars!
      if (!text || text.length < 1 || text.length > 4000) return;
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;
      openHighlightPopover(text, getSurroundingText(range), range, rect, null);
    }, 15);
  });

  document.addEventListener('mousedown', (e) => {
    if (!state.popover.open) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (path.includes(uiHost) || path.includes(pinsHost)) return;
    if (e.target?.closest?.('mark.lsb-hl, .lsb-page-run-btn')) return;
    closeHighlightPopover();
  });

  window.addEventListener('keydown', (e) => {
    const target = e.composedPath ? e.composedPath()[0] : e.target;
    const isTyping =
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

    if (e.key === 'Escape') {
      if (state.popover.open) closeHighlightPopover();
      else if (state.mode !== 'read') setMode('read');
      else if (state.drawerOpen) closeDrawer();
      return;
    }

    if (isTyping) return;

    if (e.altKey && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      setMode(state.mode === 'draw' ? 'read' : 'draw');
    } else if (e.altKey && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      setMode(state.mode === 'pin' ? 'read' : 'pin');
      if (state.mode === 'pin') showToast('Click anywhere on the page to pin a note');
    } else if (e.altKey && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      toggleAnnotationsHidden();
    } else if (e.altKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      openDrawer('ai');
    } else if (e.altKey && e.key.toLowerCase() === 'r') {
      e.preventDefault();
      openSandboxTab();
    } else if (e.altKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (state.drawerOpen) closeDrawer();
      else openDrawer(state.drawerTab);
    } else if (state.mode === 'draw' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redoStroke();
      else undoStroke();
    } else if (state.mode === 'draw' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      redoStroke();
    }
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'LSB_PING') {
      sendResponse({
        active: true,
        theme: state.theme,
        pinsCount: state.pins.length,
        highlightsCount: state.highlights.length,
        strokesCount: state.strokes.length,
        completedCount: Object.keys(state.completed).length,
        vocabCount: state.vocab.length
      });
      return;
    }
    if (msg.type === 'LSB_SET_THEME') {
      applyTheme(msg.theme);
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === 'LSB_OPEN_DRAWER') {
      if (msg.tab === 'sandbox') openSandboxTab();
      else openDrawer(msg.tab || 'ai');
      sendResponse({ ok: true });
      return;
    }
  });

  // ---------------- Boot ----------------
  (async function init() {
    await loadAllState();
    applyTheme(state.theme);
    applyDrawerWidth(state.drawerWidth, false);
    updateSandboxThemeBtn();
    updateTutorEmptyState();
    renderChatHistoryList();
    renderAllStrokes();
    renderAllPins();
    restoreAllHighlights();
    enhancePageLeanBlocks();
    updateReadingProgress();
  })();

  // ---------------- Pitch-Black ChatGPT-Inspired OLED UI Styles ----------------
  function getUiStyles() {
    return `
      :host {
        color-scheme: dark;
        --bg-base: #000000;
        --bg-panel: #000000;
        --bg-surface: #121212;
        --bg-elevated: #1a1a1a;
        --bg-hover: #222222;
        --border: rgba(255, 255, 255, 0.08);
        --border-hover: rgba(255, 255, 255, 0.16);
        --text-1: #f5f5f5;
        --text-2: #a3a3a3;
        --text-3: #737373;
        --accent: #38bdf8;
        --accent-soft: rgba(56, 189, 248, 0.14);
        --mono: "DejaVu Sans Mono", "Droid Sans Mono", "Cascadia Code", Consolas, monospace;
        --sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }

      * {
        box-sizing: border-box;
        font-family: var(--sans);
        scrollbar-width: thin;
        scrollbar-color: rgba(255, 255, 255, 0.16) transparent;
      }

      /* Refined thin dark scrollbars (never inherit light page scrollbars) */
      ::-webkit-scrollbar { width: 6px; height: 6px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-corner { background: transparent; }
      ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.16); border-radius: 999px; }
      ::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.28); }

      .lsb-capture { position: fixed; inset: 0; pointer-events: none; z-index: 1; touch-action: none; }
      .lsb-capture.active { pointer-events: auto; cursor: crosshair; }
      .lsb-capture.pin-cursor { cursor: cell; }
      .lsb-capture.eraser-cursor { cursor: not-allowed; }

      /* Floating Study Dock */
      .lsb-dock-wrap {
        position: fixed; right: 18px; bottom: 18px;
        display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
        pointer-events: none; z-index: 20;
      }
      .lsb-dock, .lsb-draw-subbar {
        pointer-events: auto;
        background: rgba(10, 10, 10, 0.92);
        backdrop-filter: blur(14px);
        border: 1px solid var(--border-hover);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.7), 0 1px 0 rgba(255, 255, 255, 0.04) inset;
        border-radius: 12px;
        padding: 4px 5px;
        display: flex; align-items: center; gap: 2px;
      }
      .lsb-dock-sep {
        width: 1px; height: 18px; background: var(--border); margin: 0 3px;
      }
      .lsb-draw-subbar {
        padding: 5px 8px; gap: 8px;
        display: none; flex-wrap: wrap; max-width: 92vw;
      }
      .lsb-draw-subbar.open { display: flex; }
      .lsb-sub-group {
        display: flex; align-items: center; gap: 3px;
        padding-right: 8px; border-right: 1px solid var(--border);
      }
      .lsb-sub-group:last-child { padding-right: 0; border-right: none; }

      .lsb-dock-btn, .lsb-sub-btn {
        width: 34px; height: 34px; border-radius: 8px; border: 1px solid transparent;
        background: transparent; color: var(--text-2);
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .lsb-sub-btn { width: 28px; height: 28px; border-radius: 7px; }
      .lsb-dock-btn:hover, .lsb-sub-btn:hover { background: var(--bg-hover); color: var(--text-1); }
      .lsb-dock-btn.active, .lsb-sub-btn.active {
        background: var(--accent-soft); color: var(--accent);
        border-color: rgba(56, 189, 248, 0.35);
      }
      .lsb-dock-ai { color: var(--text-1); background: rgba(255, 255, 255, 0.06); }
      .lsb-dock-ai:hover { background: rgba(255, 255, 255, 0.12); }
      .lsb-dock-run { color: var(--text-2); }
      .lsb-dock-run:hover { background: var(--bg-hover); color: var(--text-1); }
      .lsb-sub-btn:disabled { opacity: 0.3; cursor: not-allowed; }

      .lsb-color-dot {
        width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid rgba(0,0,0,0.55);
        cursor: pointer; padding: 0; transition: transform 0.12s ease; margin: 0 2px;
      }
      .lsb-color-dot:hover { transform: scale(1.16); }
      .lsb-color-dot.active { outline: 1.5px solid var(--text-1); outline-offset: 2px; }

      .lsb-size-btn {
        background: transparent; border: 1px solid var(--border);
        color: var(--text-2); border-radius: 6px; font-size: 11px; font-weight: 600;
        width: 24px; height: 24px; cursor: pointer;
      }
      .lsb-size-btn:hover { border-color: var(--border-hover); color: var(--text-1); }
      .lsb-size-btn.active { background: var(--text-1); color: #09090b; border-color: var(--text-1); }

      /* Highlight Popover */
      .lsb-popover {
        position: fixed; pointer-events: auto; z-index: 30;
        flex-direction: column;
        background: var(--bg-panel); color: var(--text-1);
        border: 1px solid var(--border-hover);
        border-radius: 12px;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255,255,255,0.03) inset;
        overflow: hidden;
      }
      .lsb-pop-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; background: var(--bg-surface);
        border-bottom: 1px solid var(--border);
        cursor: grab; user-select: none;
      }
      .lsb-pop-head:active { cursor: grabbing; }
      .lsb-pop-term-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .lsb-pop-glyph {
        width: 20px; height: 20px; border-radius: 5px;
        background: rgba(255,255,255,0.08); border: 1px solid var(--border-hover);
        color: var(--text-1); font-size: 12px; font-weight: 700;
        display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .lsb-pop-term {
        font-size: 12.5px; font-weight: 600; color: var(--text-1);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .lsb-pop-head-actions { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
      .lsb-hl-dot {
        width: 13px; height: 13px; border-radius: 50%; border: 1.5px solid rgba(0,0,0,0.45);
        cursor: pointer; padding: 0; transition: transform 0.12s ease;
      }
      .lsb-hl-dot.yellow { background: #facc15; }
      .lsb-hl-dot.coral { background: #fb7185; }
      .lsb-hl-dot.mint { background: #4ade80; }
      .lsb-hl-dot:hover { transform: scale(1.2); }

      .lsb-icon-btn {
        background: transparent; color: var(--text-2);
        border: 1px solid var(--border);
        border-radius: 6px; padding: 4px 7px; font-size: 11.5px; font-weight: 500;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .lsb-icon-btn:hover { background: var(--bg-hover); color: var(--text-1); border-color: var(--border-hover); }

      .lsb-pop-body {
        padding: 12px; overflow-y: auto; flex: 1;
        display: flex; flex-direction: column; gap: 10px;
      }
      .lsb-pop-edge-l, .lsb-pop-edge-r {
        position: absolute; top: 10px; bottom: 14px; width: 6px;
        cursor: col-resize; z-index: 34;
      }
      .lsb-pop-edge-l { left: -2px; }
      .lsb-pop-edge-r { right: -2px; }
      .lsb-pop-edge-l:hover, .lsb-pop-edge-r:hover { background: rgba(56, 189, 248, 0.35); }
      .lsb-pop-edge-b {
        position: absolute; left: 10px; right: 16px; bottom: -2px; height: 6px;
        cursor: row-resize; z-index: 34;
      }
      .lsb-pop-edge-b:hover { background: rgba(56, 189, 248, 0.35); }
      .lsb-pop-resizer {
        position: absolute; right: 2px; bottom: 2px; width: 14px; height: 14px;
        cursor: nwse-resize; opacity: 0.55; z-index: 35;
        background: linear-gradient(135deg, transparent 50%, var(--text-3) 50%, transparent 60%, var(--text-3) 70%, transparent 80%);
      }
      .lsb-pop-resizer:hover { opacity: 1; }

      .lsb-gloss-card {
        background: var(--bg-surface); border: 1px solid var(--border);
        border-radius: 9px; padding: 10px 12px; font-size: 12.8px; line-height: 1.58;
      }
      .lsb-gloss-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; gap: 6px; }
      .lsb-gloss-top strong { color: var(--text-1); font-size: 13.5px; }
      .lsb-gloss-cat {
        font-size: 10.5px; font-weight: 500; color: var(--text-2);
        background: rgba(255,255,255,0.06); border: 1px solid var(--border);
        padding: 1px 7px; border-radius: 5px;
      }
      .lsb-gloss-analogy {
        margin-top: 8px; padding: 7px 9px; border-radius: 7px;
        background: rgba(255,255,255,0.03); border-left: 2px solid var(--accent);
        font-size: 12.3px; color: var(--text-2);
      }
      .lsb-analogy-lbl {
        display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase;
        letter-spacing: 0.04em; color: var(--accent); margin-right: 6px;
      }
      .lsb-instant-loading, .lsb-instant-hint, .lsb-instant-quote {
        font-size: 12.2px; color: var(--text-2);
        background: var(--bg-surface); border: 1px solid var(--border);
        border-radius: 8px; padding: 8px 10px; line-height: 1.5;
      }
      .lsb-instant-quote { border-left: 2px solid var(--border-hover); font-style: italic; }

      .lsb-pop-chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .lsb-chip {
        background: var(--bg-surface); color: var(--text-1);
        border: 1px solid var(--border);
        border-radius: 7px; padding: 5px 10px; font-size: 12px; font-weight: 500; cursor: pointer;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .lsb-chip:hover { background: var(--bg-hover); border-color: var(--border-hover); }

      /* Chat Thread */
      .lsb-pop-chat, .lsb-drawer-chat { display: flex; flex-direction: column; gap: 16px; }
      .lsb-drawer-chat { flex: 1; overflow-y: auto; padding: 12px 14px 16px 14px; min-height: 0; }

      .lsb-msg-user { display: flex; justify-content: flex-end; }
      .lsb-user-bubble {
        background: #212121; color: var(--text-1);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 18px 18px 4px 18px; padding: 9px 14px;
        font-size: 13.3px; max-width: 84%; line-height: 1.5;
      }
      .lsb-ai-bubble {
        background: transparent;
        border-bottom: 1px solid var(--border);
        padding: 2px 2px 14px 2px;
        font-size: 13.5px; line-height: 1.66; color: #ededed;
      }
      .lsb-ai-actions {
        display: flex; gap: 6px; margin-top: 10px;
      }
      .lsb-mini-act {
        background: transparent; color: var(--text-2);
        border: 1px solid var(--border); border-radius: 999px;
        padding: 4px 10px; font-size: 11.5px; font-weight: 500; cursor: pointer;
        display: inline-flex; align-items: center; gap: 5px;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .lsb-mini-act:hover { background: var(--bg-hover); color: var(--text-1); border-color: var(--border-hover); }
      .lsb-mini-act.active { background: var(--bg-elevated); color: var(--text-1); border-color: var(--border-hover); }

      /* ChatGPT-Style Rounded Pill Composer */
      .lsb-pop-foot, .lsb-drawer-form {
        display: flex; padding: 10px 12px 12px 12px;
        background: var(--bg-panel);
      }
      .lsb-pop-foot { border-top: 1px solid var(--border); padding: 9px 10px; }
      .lsb-composer-pill {
        display: flex; align-items: center; gap: 8px; width: 100%;
        background: #1b1b1b;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 999px;
        padding: 5px 6px 5px 16px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.45);
        transition: border-color 0.15s ease, background 0.15s ease;
      }
      .lsb-composer-pill:focus-within {
        border-color: rgba(255, 255, 255, 0.28);
        background: #202020;
      }
      .lsb-pop-input, .lsb-drawer-input {
        flex: 1; background: transparent; color: var(--text-1);
        border: none; padding: 6px 0; font-size: 13.5px; outline: none; min-width: 0;
      }
      .lsb-search-input {
        flex: 1; background: var(--bg-surface); color: var(--text-1);
        border: 1px solid var(--border-hover); border-radius: 999px;
        padding: 7px 13px; font-size: 12.8px; outline: none;
        transition: border-color 0.14s ease;
      }
      .lsb-search-input:focus { border-color: rgba(255, 255, 255, 0.3); }
      .lsb-pop-input::placeholder, .lsb-drawer-input::placeholder, .lsb-search-input::placeholder { color: var(--text-3); }
      .lsb-send-btn {
        background: #ffffff; color: #000000;
        border: none; border-radius: 50%; width: 32px; height: 32px;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; flex-shrink: 0;
        transition: transform 0.12s ease, opacity 0.12s ease;
      }
      .lsb-send-btn:hover { opacity: 0.88; transform: scale(1.03); }

      .lsb-pop-links {
        display: flex; align-items: center; justify-content: space-between;
        padding: 6px 12px; background: var(--bg-base); font-size: 11.5px;
        border-top: 1px solid var(--border);
      }
      .lsb-pop-links-left { display: flex; gap: 12px; align-items: center; }
      .lsb-ext-link, .lsb-ext-btn {
        color: var(--text-3); text-decoration: none; background: none; border: none;
        cursor: pointer; font-size: 11.5px; padding: 2px 0;
        display: inline-flex; align-items: center; gap: 4px;
      }
      .lsb-ext-link:hover, .lsb-ext-btn:hover { color: var(--text-1); }

      /* Markdown Typography */
      .lsb-md-p { margin: 0 0 9px 0; }
      .lsb-md-p:last-child { margin-bottom: 0; }
      .lsb-md-h { margin: 14px 0 6px 0; color: var(--text-1); font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
      .lsb-md-h:first-child { margin-top: 0; }
      .lsb-md-hr { border: none; border-top: 1px solid var(--border); margin: 12px 0; }
      .lsb-md-list { margin: 4px 0 10px 0; padding-left: 18px; }
      .lsb-md-list li { margin-bottom: 4px; }
      .lsb-md-quote {
        margin: 8px 0; padding: 7px 11px; border-left: 2px solid var(--accent);
        background: rgba(255,255,255,0.03); border-radius: 0 6px 6px 0; color: #d4d4d8;
      }
      .lsb-inline-code {
        font-family: var(--mono);
        background: rgba(255,255,255,0.055); color: #9cdcfe;
        border: 1px solid rgba(255,255,255,0.06);
        padding: 1px 5px; border-radius: 4px; font-size: 0.89em;
      }

      /* VS Code Dark+ Code Editor Card */
      .lsb-code-card {
        margin: 10px 0; border-radius: 8px; overflow: hidden;
        background: #1e1e1e; border: 1px solid #303033;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
      }
      .lsb-code-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 6px 11px; background: #252526;
        border-bottom: 1px solid #303033;
      }
      .lsb-code-head-left { display: flex; align-items: center; gap: 8px; }
      .lsb-code-lang-pill {
        font-family: var(--mono); font-size: 11px; font-weight: 600;
        color: #cccccc; letter-spacing: 0.01em;
      }
      .lsb-code-lines-meta { font-size: 10.5px; color: #858585; }
      .lsb-code-head-actions { display: flex; align-items: center; gap: 4px; }
      .lsb-code-run-btn {
        background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.14); color: #e5e5e5;
        border-radius: 5px; padding: 2px 8px; font-size: 11px; font-weight: 500; cursor: pointer;
        display: inline-flex; align-items: center; gap: 4px;
        transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
      }
      .lsb-code-run-btn:hover {
        background: rgba(255, 255, 255, 0.16); border-color: rgba(255, 255, 255, 0.28); color: #ffffff;
      }
      .lsb-code-copy-btn {
        background: transparent; border: 1px solid transparent; color: #a1a1aa;
        border-radius: 5px; padding: 2px 7px; font-size: 11px; cursor: pointer;
        display: inline-flex; align-items: center; gap: 4px;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .lsb-code-copy-btn:hover { background: rgba(255,255,255,0.08); color: #f4f4f5; }
      .lsb-code-copy-btn.copied { color: #4ade80; }

      .lsb-code-block {
        margin: 0; padding: 11px 14px 11px 10px; overflow: hidden;
        white-space: normal;
        font-family: var(--mono); font-size: 13.5px; line-height: 1.58;
        font-variant-ligatures: none;
        -webkit-font-smoothing: antialiased;
        color: #d4d4d4; background: #1e1e1e;
      }
      .lsb-code-block code {
        font-family: inherit; display: block; white-space: normal;
        font-variant-ligatures: none;
      }
      .lsb-code-line { display: flex; gap: 12px; min-height: 1.58em; align-items: stretch; }
      .lsb-code-line.single { gap: 0; }
      .lsb-ln {
        min-width: 28px; padding-right: 10px; text-align: right; color: #858585;
        user-select: none; flex-shrink: 0; font-size: 12.5px; line-height: 1.58;
      }
      .lsb-lc {
        white-space: pre-wrap; overflow-wrap: break-word; word-break: break-word;
        flex: 1; min-width: 0; tab-size: 4;
      }
      .lsb-ig {
        display: inline-block;
        border-left: 1px solid #404040;
      }

      /* Authentic VS Code Dark+ Syntax Palette */
      .tok-comment { color: #6a9955; }
      .tok-string  { color: #ce9178; }
      .tok-command { color: #569cd6; }
      .tok-control { color: #c586c0; }
      .tok-keyword { color: #569cd6; }
      .tok-fn      { color: #dcdcaa; }
      .tok-type    { color: #4ec9b0; }
      .tok-tactic  { color: #c586c0; }
      .tok-builtin { color: #4ec9b0; }
      .tok-pascal  { color: #d4d4d4; }
      .tok-number  { color: #b5cea8; }
      .tok-bracket { color: #ffd700; }
      .tok-symbol  { color: #d4d4d4; }
      .tok-ident   { color: #9cdcfe; }

      /* GenUI Interactive Cards (Refined Monochrome Surface) */
      .lsb-genui-card {
        margin: 10px 0; padding: 11px 12px; border-radius: 10px;
        background: var(--bg-surface); border: 1px solid var(--border-hover);
      }
      .lsb-genui-loading { display: flex; align-items: center; gap: 8px; color: var(--text-2); font-size: 12px; }
      .lsb-genui-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
      .lsb-genui-tag {
        font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;
        background: rgba(255, 255, 255, 0.07); color: var(--text-2);
        border: 1px solid var(--border);
        padding: 1px 6px; border-radius: 4px;
      }
      .lsb-genui-title { font-weight: 600; font-size: 13px; color: var(--text-1); }
      .lsb-genui-sub { font-size: 12.2px; color: var(--text-2); margin-bottom: 9px; line-height: 1.5; }

      .lsb-genui-options { display: flex; flex-wrap: wrap; gap: 6px; }
      .lsb-genui-opt-btn {
        background: var(--bg-panel); color: var(--text-1); border: 1px solid var(--border-hover);
        border-radius: 7px; padding: 6px 11px; font-size: 12.2px; font-weight: 500; cursor: pointer;
        transition: all 0.12s ease; text-align: left;
      }
      .lsb-genui-opt-btn:hover { border-color: var(--accent); background: var(--bg-hover); }
      .lsb-genui-opt-btn.active { border-color: var(--accent); background: var(--accent-soft); color: var(--text-1); }
      .lsb-genui-submitted .lsb-genui-opt-btn { opacity: 0.55; cursor: default; }
      .lsb-genui-sent { margin-top: 7px; font-size: 11.5px; color: #4ade80; }

      .lsb-genui-input-row { display: flex; gap: 6px; margin-top: 8px; }
      .lsb-genui-text-input {
        flex: 1; background: var(--bg-base); color: var(--text-1); border: 1px solid var(--border-hover);
        border-radius: 7px; padding: 7px 10px; font-size: 12.5px; outline: none; font-family: var(--mono);
      }
      .lsb-genui-text-input:focus { border-color: var(--accent); }
      .lsb-genui-primary-btn {
        background: var(--text-1); color: #09090b;
        border: none; border-radius: 7px; padding: 6px 12px;
        font-size: 12px; font-weight: 600; cursor: pointer;
        transition: opacity 0.12s ease;
      }
      .lsb-genui-primary-btn:hover:not(:disabled) { opacity: 0.88; }
      .lsb-genui-primary-btn:disabled { opacity: 0.4; cursor: not-allowed; }
      .lsb-genui-mini-btn {
        background: var(--bg-panel); color: var(--text-2); border: 1px solid var(--border-hover);
        border-radius: 7px; padding: 5px 10px; font-size: 11.8px; font-weight: 500; cursor: pointer;
      }
      .lsb-genui-mini-btn:hover:not(:disabled) { color: var(--text-1); background: var(--bg-hover); }
      .lsb-genui-mini-btn:disabled { opacity: 0.35; cursor: not-allowed; }

      /* Compare tabs */
      .lsb-genui-tabbar {
        display: inline-flex; gap: 3px; padding: 3px; margin-bottom: 6px;
        background: var(--bg-base); border: 1px solid var(--border); border-radius: 8px;
        flex-wrap: wrap;
      }
      .lsb-genui-tab {
        background: transparent; color: var(--text-2); border: none;
        border-radius: 6px; padding: 4px 10px; font-size: 11.8px; font-weight: 500; cursor: pointer;
      }
      .lsb-genui-tab:hover { color: var(--text-1); }
      .lsb-genui-tab.active { background: var(--bg-hover); color: var(--text-1); font-weight: 600; }
      .lsb-genui-note { font-size: 12px; color: var(--text-2); margin-top: 6px; line-height: 1.5; }

      /* Stepper */
      .lsb-stepper-head { justify-content: space-between; gap: 8px; }
      .lsb-stepper-head-left { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
      .lsb-step-view-btn {
        background: transparent; color: var(--text-2); border: 1px solid var(--border);
        border-radius: 6px; padding: 3px 8px; font-size: 11px; font-weight: 500; cursor: pointer;
        flex-shrink: 0; transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .lsb-step-view-btn:hover { background: var(--bg-hover); color: var(--text-1); border-color: var(--border-hover); }

      .lsb-step-pills {
        display: flex; gap: 5px; margin: 2px 0 12px 0; flex-wrap: wrap;
      }
      .lsb-step-pill {
        min-width: 26px; height: 24px; padding: 0 7px; border-radius: 6px;
        background: var(--bg-panel); color: var(--text-3);
        border: 1px solid var(--border); font-size: 11.5px; font-weight: 600;
        font-family: var(--mono); cursor: pointer;
        transition: all 0.12s ease;
      }
      .lsb-step-pill:hover { color: var(--text-1); border-color: var(--border-hover); background: var(--bg-hover); }
      .lsb-step-pill.done { color: var(--text-2); border-color: rgba(255,255,255,0.14); }
      .lsb-step-pill.active {
        background: var(--text-1); color: #09090b; border-color: var(--text-1);
      }

      .lsb-genui-step-label {
        display: flex; align-items: center; gap: 8px;
        font-weight: 600; color: var(--text-1); font-size: 13.8px; margin-bottom: 8px;
      }
      .lsb-step-num {
        width: 20px; height: 20px; border-radius: 5px;
        background: rgba(56, 189, 248, 0.14); color: var(--accent);
        font-family: var(--mono); font-size: 11px; font-weight: 700;
        display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .lsb-genui-step-explain {
        font-size: 13.5px; color: #e4e4e7; margin-top: 8px; line-height: 1.68;
      }
      .lsb-step-all-item {
        padding: 12px 0; border-bottom: 1px solid var(--border);
      }
      .lsb-step-all-item:first-child { padding-top: 2px; }
      .lsb-step-all-item:last-child { border-bottom: none; padding-bottom: 2px; }
      .lsb-genui-step-controls {
        display: flex; align-items: center; justify-content: space-between;
        margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border);
      }
      .lsb-genui-step-counter { font-size: 11.5px; color: var(--text-3); font-family: var(--mono); }

      /* Quiz */
      .lsb-genui-quiz-list { display: flex; flex-direction: column; gap: 6px; }
      .lsb-genui-quiz-opt {
        text-align: left; background: var(--bg-panel); color: var(--text-1);
        border: 1px solid var(--border-hover); border-radius: 7px; padding: 8px 11px;
        font-size: 12.5px; cursor: pointer; transition: border-color 0.12s ease, background 0.12s ease;
      }
      .lsb-genui-quiz-opt:hover { border-color: var(--accent); background: var(--bg-hover); }
      .lsb-genui-quiz-opt.correct { background: rgba(34,197,94,0.14); border-color: #22c55e; color: #dcfce7; }
      .lsb-genui-quiz-opt.wrong { background: rgba(244,63,94,0.14); border-color: #f43f5e; color: #ffe4e6; }
      .lsb-genui-quiz-feedback { margin-top: 9px; font-size: 12.3px; line-height: 1.5; }
      .lsb-quiz-ok { color: #86efac; }
      .lsb-quiz-no { color: #fda4af; }

      /* Diagram */
      .lsb-genui-nodes { display: flex; gap: 6px; align-items: stretch; }
      .lsb-genui-nodes.vertical { flex-direction: column; }
      .lsb-genui-nodes.horizontal { flex-direction: row; flex-wrap: wrap; align-items: center; }
      .lsb-genui-node {
        background: var(--bg-panel); border: 1px solid var(--border-hover); border-radius: 8px;
        padding: 8px 10px; flex: 1; min-width: 110px;
      }
      .lsb-genui-node-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 12.3px; }
      .lsb-genui-node-badge {
        font-size: 10px; background: rgba(255,255,255,0.07); color: var(--text-2);
        padding: 1px 6px; border-radius: 4px;
      }
      .lsb-genui-node-body { margin-top: 4px; font-size: 11.8px; color: #d4d4d8; font-family: var(--mono); }
      .lsb-genui-arrow { text-align: center; color: var(--text-3); font-weight: 700; font-size: 13px; }

      /* Resizable Slide-out Drawer */
      .lsb-drawer {
        position: fixed; top: 0; right: 0; bottom: 0; width: 460px; max-width: 92vw;
        background: var(--bg-panel); color: var(--text-1);
        border-left: 1px solid var(--border-hover);
        box-shadow: -20px 0 56px rgba(0, 0, 0, 0.65);
        display: flex; flex-direction: column; pointer-events: auto; z-index: 25;
        transform: translateX(104%);
        transition: transform 0.22s cubic-bezier(.22,1,.36,1);
      }
      .lsb-drawer.open { transform: translateX(0); }
      .lsb-drawer.resizing { transition: none; user-select: none; }
      .lsb-drawer.resizing iframe { pointer-events: none; }

      .lsb-drawer-resizer {
        position: absolute; top: 0; left: -3px; bottom: 0; width: 7px;
        cursor: col-resize; z-index: 35;
      }
      .lsb-drawer-resizer::after {
        content: ""; position: absolute; top: 0; bottom: 0; left: 3px; width: 2px;
        background: transparent; transition: background 0.14s ease;
      }
      .lsb-drawer-resizer:hover::after,
      .lsb-drawer-resizer.dragging::after { background: var(--accent); }

      .lsb-drawer-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 14px; background: var(--bg-panel);
        border-bottom: 1px solid var(--border);
      }
      .lsb-drawer-brand { display: flex; align-items: center; gap: 10px; }
      .lsb-brand-glyph {
        width: 28px; height: 28px; border-radius: 7px;
        background: var(--bg-surface); border: 1px solid var(--border-hover);
        color: var(--text-1); font-size: 15px; font-weight: 700;
        display: flex; align-items: center; justify-content: center;
      }
      .lsb-brand-title { font-weight: 600; font-size: 13.8px; color: var(--text-1); letter-spacing: -0.01em; }
      .lsb-brand-sub { font-size: 11px; color: var(--text-3); }
      .lsb-drawer-head-btns { display: flex; gap: 5px; align-items: center; }

      .lsb-drawer-tabs {
        display: grid; grid-template-columns: repeat(5, 1fr);
        padding: 6px 8px 0 8px; gap: 2px;
        background: var(--bg-panel); border-bottom: 1px solid var(--border);
      }
      .lsb-dtab {
        background: transparent; border: none; color: var(--text-3);
        padding: 8px 2px 9px 2px; font-size: 11.5px; font-weight: 500; cursor: pointer;
        border-bottom: 2px solid transparent;
        display: inline-flex; align-items: center; justify-content: center; gap: 4px;
        transition: color 0.12s ease;
      }
      .lsb-dtab:hover { color: var(--text-1); }
      .lsb-dtab.active { color: var(--text-1); border-bottom-color: var(--text-1); font-weight: 600; }

      .lsb-drawer-body { flex: 1; overflow: hidden; display: flex; flex-direction: column; background: #000000; }
      .lsb-pane { display: none; flex-direction: column; flex: 1; overflow-y: auto; padding: 14px; gap: 12px; background: #000000; }
      .lsb-pane.active { display: flex; }

      /* Tutor Pane: ChatGPT Centered Empty State -> Docked Conversation */
      .lsb-pane[data-pane="ai"] { padding: 0; gap: 0; overflow: hidden; }
      .lsb-ai-toolbar {
        padding: 9px 14px; border-bottom: 1px solid var(--border); flex-shrink: 0;
        background: #000000;
      }
      .lsb-ai-toolbar-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .lsb-hist-badge {
        min-width: 16px; height: 16px; padding: 0 4px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.12); color: var(--text-1);
        font-size: 10px; font-weight: 600;
        align-items: center; justify-content: center;
      }

      .lsb-history-panel {
        flex-direction: column; max-height: 44%; border-bottom: 1px solid var(--border-hover);
        background: #080808; flex-shrink: 0; overflow: hidden;
      }
      .lsb-history-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 8px 14px; font-size: 11px; font-weight: 600; text-transform: uppercase;
        letter-spacing: 0.05em; color: var(--text-3);
        border-bottom: 1px solid var(--border);
      }
      .lsb-history-clear-all {
        background: none; border: none; color: var(--text-3); font-size: 11px;
        cursor: pointer; padding: 2px 4px; text-transform: none; letter-spacing: 0;
      }
      .lsb-history-clear-all:hover { color: #fb7185; }
      .lsb-history-list {
        overflow-y: auto; padding: 6px 8px; display: flex; flex-direction: column; gap: 2px;
      }
      .lsb-history-empty {
        text-align: center; color: var(--text-3); font-size: 12px; padding: 16px 12px; line-height: 1.5;
      }
      .lsb-history-item {
        display: flex; align-items: center; gap: 6px; border-radius: 8px;
        padding: 2px 4px 2px 0; transition: background 0.12s ease;
      }
      .lsb-history-item:hover { background: #161616; }
      .lsb-history-item.active { background: #1a1a1a; }
      .lsb-history-main {
        flex: 1; min-width: 0; text-align: left; background: none; border: none;
        padding: 6px 8px; cursor: pointer; display: flex; flex-direction: column; gap: 2px;
      }
      .lsb-history-title {
        font-size: 12.5px; font-weight: 500; color: var(--text-1);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .lsb-history-meta {
        font-size: 10.8px; color: var(--text-3);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .lsb-history-del {
        background: none; border: none; color: var(--text-3); cursor: pointer;
        width: 24px; height: 24px; border-radius: 6px; flex-shrink: 0;
        display: inline-flex; align-items: center; justify-content: center; opacity: 0.5;
      }
      .lsb-history-item:hover .lsb-history-del { opacity: 1; }
      .lsb-history-del:hover { background: rgba(255, 255, 255, 0.08); color: #fb7185; }

      .lsb-ai-stage {
        flex: 1; display: flex; flex-direction: column; min-height: 0; overflow: hidden;
        background: #000000;
      }
      .lsb-ai-hero {
        display: none; flex-direction: column; align-items: center; text-align: center; gap: 8px;
      }
      .lsb-hero-ctx {
        font-size: 11px; font-weight: 500; color: var(--text-3);
        background: #121212; border: 1px solid var(--border);
        border-radius: 999px; padding: 3px 10px; max-width: 90%;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .lsb-hero-title {
        margin: 0; font-size: 22px; font-weight: 500; letter-spacing: -0.025em;
        color: #f5f5f5; line-height: 1.25;
      }
      .lsb-drawer-starters {
        display: none; flex-wrap: wrap; justify-content: center; gap: 7px;
        max-width: 560px; width: 100%;
      }
      .lsb-starter-pill {
        background: #121212; color: var(--text-2); border: 1px solid var(--border);
        border-radius: 999px; padding: 6px 13px; font-size: 12px; font-weight: 500;
        cursor: pointer; transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .lsb-starter-pill:hover {
        background: #1e1e1e; color: var(--text-1); border-color: var(--border-hover);
      }

      /* Empty state: centered hero + pill composer + suggestion pills */
      .lsb-pane[data-pane="ai"].is-empty .lsb-ai-stage {
        justify-content: center; align-items: center;
        padding: 0 20px 36px 20px; gap: 18px;
      }
      .lsb-pane[data-pane="ai"].is-empty .lsb-ai-hero { display: flex; }
      .lsb-pane[data-pane="ai"].is-empty .lsb-drawer-chat { display: none; }
      .lsb-pane[data-pane="ai"].is-empty .lsb-drawer-form {
        width: 100%; max-width: 560px; padding: 0; border-top: none; background: transparent;
      }
      .lsb-pane[data-pane="ai"].is-empty .lsb-drawer-starters { display: flex; }

      /* Active chat state: composer cleanly docked at bottom */
      .lsb-pane[data-pane="ai"]:not(.is-empty) .lsb-drawer-form {
        border-top: 1px solid var(--border); flex-shrink: 0;
      }

      .lsb-pane[data-pane="sandbox"] { padding: 0; gap: 0; overflow: hidden; }
      .lsb-sandbox-tabs-bar {
        display: flex; align-items: flex-end; gap: 4px;
        padding: 6px 10px 0 10px; background: #000000;
        border-bottom: 1px solid var(--border); flex-shrink: 0;
      }
      .lsb-sandbox-tabs {
        display: flex; align-items: flex-end; gap: 2px; flex: 1; min-width: 0; overflow-x: auto;
      }
      .lsb-sandbox-tab {
        display: inline-flex; align-items: center; gap: 2px;
        background: transparent; color: var(--text-3);
        border: 1px solid transparent; border-bottom: none;
        border-radius: 6px 6px 0 0; padding: 0 4px 0 0;
        transition: background 0.12s ease, color 0.12s ease;
      }
      .lsb-sandbox-tab:hover { background: #111111; color: var(--text-2); }
      .lsb-sandbox-tab.active {
        background: #141414; color: var(--text-1);
        border-color: var(--border);
        margin-bottom: -1px; padding-bottom: 1px;
      }
      .lsb-sandbox-tab-label {
        background: none; border: none; color: inherit; cursor: pointer;
        display: inline-flex; align-items: center; gap: 6px;
        padding: 6px 9px; font-size: 11.5px; font-weight: 500;
        font-family: var(--mono); white-space: nowrap;
      }
      .lsb-sandbox-tab-ico {
        display: inline-flex; align-items: center; color: var(--text-3); flex-shrink: 0;
      }
      .lsb-sandbox-tab.active .lsb-sandbox-tab-ico { color: var(--text-2); }
      .lsb-sandbox-tab-close {
        background: none; border: none; color: var(--text-3); cursor: pointer;
        width: 19px; height: 19px; border-radius: 4px;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .lsb-sandbox-tab-close:hover { background: rgba(255, 255, 255, 0.1); color: var(--text-1); }
      .lsb-sandbox-add-tab {
        background: transparent; border: 1px solid var(--border); color: var(--text-2);
        width: 26px; height: 26px; border-radius: 6px; margin-bottom: 4px; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
        transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .lsb-sandbox-add-tab:hover:not(:disabled) {
        background: var(--bg-hover); color: var(--text-1); border-color: var(--border-hover);
      }
      .lsb-sandbox-add-tab:disabled { opacity: 0.35; cursor: not-allowed; }

      .lsb-sandbox-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 7px 12px; background: #141414;
        border-bottom: 1px solid var(--border); flex-shrink: 0;
      }
      .lsb-sandbox-status {
        font-size: 11.5px; color: var(--text-2);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .lsb-sandbox-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .lsb-sandbox-ext { text-decoration: none; }
      .lsb-sandbox-stage {
        flex: 1; position: relative; min-height: 0; background: #1e1e1e;
      }
      .lsb-sandbox-iframe {
        position: absolute; inset: 0; width: 100%; height: 100%; border: none;
        background: #1e1e1e; display: none;
      }
      .lsb-sandbox-iframe.active { display: block; }

      .lsb-pane-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .lsb-pane-hint { font-size: 12px; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .lsb-pane-hint strong { color: var(--text-2); font-weight: 500; }

      .lsb-item-card {
        background: var(--bg-surface); border: 1px solid var(--border); border-radius: 9px;
        padding: 10px 12px; display: flex; flex-direction: column; gap: 5px;
      }
      .lsb-item-card.clickable { cursor: pointer; transition: border-color 0.12s ease; }
      .lsb-item-card.clickable:hover { border-color: var(--border-hover); }
      .lsb-item-head { display: flex; justify-content: space-between; align-items: center; font-size: 12.8px; color: var(--text-1); }
      .lsb-item-body { font-size: 12.3px; color: var(--text-2); line-height: 1.5; white-space: pre-wrap; }
      .lsb-item-analogy { font-size: 11.8px; color: var(--accent); }
      .lsb-item-link { font-size: 11px; color: var(--text-3); text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .lsb-item-link:hover { color: var(--text-1); text-decoration: underline; }
      .lsb-empty { text-align: center; color: var(--text-3); font-size: 12.5px; padding: 32px 16px; line-height: 1.65; }

      .lsb-progress-card {
        background: var(--bg-surface); border: 1px solid var(--border); border-radius: 9px;
        padding: 10px 12px; display: flex; flex-direction: column; gap: 6px;
      }
      .lsb-progress-meta { font-size: 11.5px; color: var(--text-3); }
      .lsb-check-row { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; cursor: pointer; color: var(--text-1); }

      /* Settings Form */
      .lsb-settings-form { display: flex; flex-direction: column; gap: 12px; }
      .lsb-field { display: flex; flex-direction: column; gap: 5px; font-size: 12px; font-weight: 500; color: var(--text-2); }
      .lsb-field small { color: var(--text-3); font-weight: 400; }
      .lsb-field input, .lsb-field select, .lsb-field textarea {
        background: var(--bg-base); color: var(--text-1); border: 1px solid var(--border-hover);
        border-radius: 8px; padding: 8px 10px; font-size: 12.5px; outline: none;
      }
      .lsb-field input:focus, .lsb-field select:focus, .lsb-field textarea:focus { border-color: var(--accent); }
      .lsb-key-row { display: flex; gap: 6px; }
      .lsb-key-row input { flex: 1; }
      .lsb-quick-models { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
      .lsb-qm-label { font-size: 11px; color: var(--text-3); }
      .lsb-qm-chip {
        background: var(--bg-surface); color: var(--text-2); border: 1px solid var(--border);
        border-radius: 6px; padding: 3px 8px; font-size: 11px; font-family: var(--mono); cursor: pointer;
      }
      .lsb-qm-chip:hover { border-color: var(--border-hover); color: var(--text-1); background: var(--bg-hover); }
      .lsb-settings-actions { display: flex; gap: 8px; align-items: center; }
      .lsb-conn-status { font-size: 12px; min-height: 18px; color: var(--text-2); line-height: 1.45; }
      .lsb-conn-status.ok { color: #4ade80; }
      .lsb-conn-status.err { color: #fb7185; }

      .lsb-thinking { display: flex; align-items: center; gap: 8px; color: var(--text-3); font-size: 12.5px; }
      .lsb-spinner {
        width: 14px; height: 14px; border-radius: 50%;
        border: 2px solid rgba(255,255,255,0.14); border-top-color: var(--text-1);
        animation: lsb-spin 0.7s linear infinite; display: inline-block;
      }
      @keyframes lsb-spin { to { transform: rotate(360deg); } }
      .lsb-err-box {
        background: rgba(244,63,94,0.1); border: 1px solid rgba(244,63,94,0.35);
        color: #fecdd3; border-radius: 8px; padding: 9px 11px; font-size: 12.2px; line-height: 1.5;
      }
      .lsb-toast {
        position: fixed; left: 50%; bottom: 68px; transform: translateX(-50%) translateY(10px);
        background: #141414; color: var(--text-1); border: 1px solid var(--border-hover);
        border-radius: 999px; padding: 7px 15px; font-size: 12.3px; font-weight: 500;
        box-shadow: 0 12px 30px rgba(0,0,0,0.75);
        opacity: 0; pointer-events: none; transition: opacity 0.16s ease, transform 0.16s ease;
        z-index: 40;
      }
      .lsb-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    `;
  }
})();
