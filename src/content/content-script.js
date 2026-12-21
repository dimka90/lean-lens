/* ==========================================================================
   Lean 4 Lens — Professional Study Board, Vector Annotations, Sticky Notes,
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
    sparkles: svgIcon('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', 15),
    panel: svgIcon('<rect x="3" y="4" width="18" height="16" rx="3" fill="currentColor" fill-opacity="0.1"/><path d="M15 4v16"/>', 15),
    settings: svgIcon('<line x1="21" x2="14" y1="6" y2="6"/><line x1="10" x2="3" y1="6" y2="6"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="18" y2="18"/><line x1="12" x2="3" y1="18" y2="18"/><circle cx="12" cy="6" r="2" fill="currentColor" fill-opacity="0.2"/><circle cx="10" cy="12" r="2" fill="currentColor" fill-opacity="0.2"/><circle cx="14" cy="18" r="2" fill="currentColor" fill-opacity="0.2"/>', 14),
    close: svgIcon('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 14),
    minimize: svgIcon('<line x1="5" y1="12" x2="19" y2="12"/>', 14),
    expand: svgIcon('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>', 14),
    shrink: svgIcon('<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>', 14),
    copy: svgIcon('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 13),
    plus: svgIcon('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', 13),
    send: svgIcon('<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>', 16),
    stop: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5"/></svg>',
    play: svgIcon('<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>', 15),
    extLink: svgIcon('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>', 12),
    layers: svgIcon('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', 13),
    power: svgIcon('<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>', 15),
    mic: svgIcon('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>', 15),
    grip: '<svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="3" r="1.2"/><circle cx="7" cy="3" r="1.2"/><circle cx="3" cy="8" r="1.2"/><circle cx="7" cy="8" r="1.2"/><circle cx="3" cy="13" r="1.2"/><circle cx="7" cy="13" r="1.2"/></svg>'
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
    explainDepth: 'simple',
    fontScale: 100,
    customInstructions: ''
  };

  // ---------------- Application State ----------------
  const state = {
    paused: false,
    theme: 'dark',
    mode: 'read', // 'read' | 'draw' | 'pin'
    tool: 'pen',  // 'pen' | 'highlighter' | 'arrow' | 'box' | 'eraser'
    color: '#38bdf8',
    strokeWidth: 3,
    annotationsHidden: false,
    popoverWidth: 480,
    dockPos: null,
    settings: { ...DEFAULT_SETTINGS },
    strokes: [],
    undoStack: [],
    redoStack: [],
    pins: [],
    highlights: [],
    vocab: [],
    completed: {},
    popover: {
      open: false,
      minimized: false,
      interacted: false,
      selectedText: '',
      surroundingText: '',
      range: null,
      anchorRect: null,
      existingHighlightId: null,
      messages: [],
      streaming: false,
      port: null,
      scheduler: null,
      glossaryEntry: null,
      webLookup: null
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

  const EXCERPT_CACHE_TTL_MS = 60000;
  let excerptCache = { href: '', text: '', at: 0 };

  function getPageExcerpt() {
    const now = Date.now();
    if (excerptCache.href === location.href && now - excerptCache.at < EXCERPT_CACHE_TTL_MS) {
      return excerptCache.text;
    }
    const anchor = getContentAnchor();
    const raw = (anchor.innerText || '').replace(/\s+/g, ' ').trim();
    const text = raw.slice(0, 3000);
    excerptCache = { href: location.href, text, at: now };
    return text;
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
      syncPageToSidePanel();
    }, 220);
  }

  async function saveGlobal(key, value) {
    try {
      await chrome.storage.local.set({ [key]: value });
    } catch (_) {}
  }

  async function loadAllState() {
    const data = await chrome.storage.local.get([
      'lsb_paused',
      'lsb_theme',
      'lsb_settings',
      'lsb_vocab',
      'lsb_completed',
      'lsb_popover_width',
      'lsb_dock_pos',
      PAGE_STORAGE_KEY
    ]);
    state.paused = Boolean(data.lsb_paused);
    state.theme = data.lsb_theme || 'dark';
    state.settings = { ...DEFAULT_SETTINGS, ...(data.lsb_settings || {}) };
    if (state.settings.analogyLanguages === 'Go, TypeScript, Solidity') {
      state.settings.analogyLanguages = 'Rust, Go, TypeScript';
      saveGlobal('lsb_settings', state.settings);
    }
    state.vocab = Array.isArray(data.lsb_vocab) ? data.lsb_vocab : [];
    state.completed = data.lsb_completed && typeof data.lsb_completed === 'object' ? data.lsb_completed : {};
    if (typeof data.lsb_popover_width === 'number' && Number.isFinite(data.lsb_popover_width)) {
      state.popoverWidth = Math.max(360, Math.min(860, Math.round(data.lsb_popover_width)));
    }
    if (data.lsb_dock_pos && typeof data.lsb_dock_pos === 'object') {
      state.dockPos = data.lsb_dock_pos;
    } else {
      state.dockPos = null;
    }

    const pageData = data[PAGE_STORAGE_KEY] || {};
    state.strokes = Array.isArray(pageData.strokes) ? pageData.strokes : [];
    state.pins = Array.isArray(pageData.pins) ? pageData.pins : [];
    state.highlights = Array.isArray(pageData.highlights) ? pageData.highlights : [];
  }

  function applyFontScale(scale) {
    const num = Number(scale);
    const clamped = Number.isFinite(num) && num > 0
      ? Math.max(80, Math.min(150, Math.round(num / 10) * 10))
      : 100;
    const factor = String(clamped / 100);
    if (uiHost) uiHost.style.setProperty('--lsb-scale', factor);
    if (pinsHost) pinsHost.style.setProperty('--lsb-scale', factor);
  }

  function applyTheme(theme, opts = {}) {
    state.theme = theme;
    if (uiHost) {
      uiHost.setAttribute('data-theme', theme === 'light' || theme === 'sepia' ? theme : 'dark');
    }
    if (state.paused) {
      document.documentElement.removeAttribute('data-lsb-theme');
    } else if (theme === 'light') {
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
    if (!opts.skipSave) {
      saveGlobal('lsb_theme', theme);
    }
  }

  function applyPausedState(paused, opts = {}) {
    const next = Boolean(paused);
    state.paused = next;
    if (next) {
      abortPopoverStream();
      closeHighlightPopover();
      if (state.mode !== 'read') setMode('read');
      document.documentElement.setAttribute('data-lsb-paused', '1');
      document.documentElement.removeAttribute('data-lsb-theme');
      if (ui.dockWrap) ui.dockWrap.style.display = 'none';
      if (opts.notify) {
        showToast('Lean 4 Lens turned off — click toolbar icon to turn back on');
      }
    } else {
      document.documentElement.removeAttribute('data-lsb-paused');
      applyTheme(state.theme, { skipSave: true });
      if (ui.dockWrap) ui.dockWrap.style.display = 'flex';
      enhancePageLeanBlocks();
      updateReadingProgress();
      syncPageToSidePanel();
      if (opts.notify) {
        showToast('Lean 4 Lens resumed');
      }
    }
  }

  // ---------------- DOM Mounts (Anchor + Shadow Roots) ----------------
  const anchorEl = getContentAnchor();

  const progressBar = document.createElement('div');
  progressBar.id = 'lsb-reading-progress';
  document.documentElement.appendChild(progressBar);

  let progressRafPending = false;
  function flushReadingProgress() {
    progressRafPending = false;
    if (state.paused) return;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  function updateReadingProgress() {
    if (state.paused || progressRafPending) return;
    progressRafPending = true;
    requestAnimationFrame(flushReadingProgress);
  }
  window.addEventListener('scroll', updateReadingProgress, { passive: true });
  window.addEventListener('resize', updateReadingProgress, { passive: true });

  const svgLayer = document.createElementNS(SVG_NS, 'svg');
  svgLayer.id = 'lsb-svg-layer';
  anchorEl.appendChild(svgLayer);

  const pinsHost = document.createElement('div');
  pinsHost.id = 'lsb-pins-layer';
  const pinsShadow = pinsHost.attachShadow({ mode: 'open' });
  anchorEl.appendChild(pinsHost);

  const pinsStyle = document.createElement('style');
  pinsStyle.textContent = `
    * { box-sizing: border-box; font-family: 'LeanLensSans', 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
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
      padding: 9px 11px; font-size: calc(12.5px * var(--lsb-scale, 1)); line-height: 1.55;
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

  (function ensureBundledFonts() {
    try {
      if (document.getElementById('lsb-bundled-fonts')) return;
      if (!chrome?.runtime?.getURL) return;
      const st = document.createElement('style');
      st.id = 'lsb-bundled-fonts';
      st.textContent = `
        @font-face {
          font-family: 'LeanLensSerif';
          font-style: normal; font-weight: 200 800; font-display: swap;
          src: url('${chrome.runtime.getURL('assets/fonts/newsreader-latin.woff2')}') format('woff2');
        }
        @font-face {
          font-family: 'LeanLensSans';
          font-style: normal; font-weight: 100 700; font-display: swap;
          src: url('${chrome.runtime.getURL('assets/fonts/ibm-plex-sans-latin.woff2')}') format('woff2');
        }
        @font-face {
          font-family: 'LeanLensMono';
          font-style: normal; font-weight: 100 800; font-display: swap;
          src: url('${chrome.runtime.getURL('assets/fonts/jetbrains-mono-latin.woff2')}') format('woff2');
        }
      `;
      (document.head || document.documentElement).appendChild(st);
    } catch (_) {}
  })();

  const uiStyle = document.createElement('style');
  uiStyle.textContent = getUiStyles();
  shadow.appendChild(uiStyle);

  const captureLayer = document.createElement('div');
  captureLayer.className = 'lsb-capture';
  shadow.appendChild(captureLayer);

  const ui = {};
  buildFloatingDock();
  buildHighlightPopover();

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

  function updateStrokeElementInPlace(el, stroke) {
    if (!el || !stroke) return;
    if (stroke.tool === 'box') {
      el.setAttribute('x', Math.min(stroke.x1, stroke.x2).toFixed(1));
      el.setAttribute('y', Math.min(stroke.y1, stroke.y2).toFixed(1));
      el.setAttribute('width', Math.abs(stroke.x2 - stroke.x1).toFixed(1));
      el.setAttribute('height', Math.abs(stroke.y2 - stroke.y1).toFixed(1));
      return;
    }
    if (stroke.tool === 'arrow') {
      const { x1, y1, x2, y2 } = stroke;
      const line = el.firstChild;
      const poly = el.lastChild;
      if (line) {
        line.setAttribute('x2', x2.toFixed(1));
        line.setAttribute('y2', y2.toFixed(1));
      }
      if (poly) {
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const headLen = Math.max(10, stroke.width * 3.5);
        const a1 = angle - Math.PI / 6;
        const a2 = angle + Math.PI / 6;
        poly.setAttribute(
          'points',
          `${x2.toFixed(1)},${y2.toFixed(1)} ${(x2 - headLen * Math.cos(a1)).toFixed(1)},${(y2 - headLen * Math.sin(a1)).toFixed(1)} ${(x2 - headLen * Math.cos(a2)).toFixed(1)},${(y2 - headLen * Math.sin(a2)).toFixed(1)}`
        );
      }
    }
  }

  function renderAllStrokes() {
    const frag = document.createDocumentFragment();
    for (const s of state.strokes) {
      const el = createStrokeElement(s);
      if (el) frag.appendChild(el);
    }
    svgLayer.replaceChildren(frag);
  }

  function pushUndoSnapshot() {
    state.undoStack.push(state.strokes.slice());
    if (state.undoStack.length > 60) state.undoStack.shift();
    state.redoStack = [];
    updateUndoRedoButtons();
  }

  function undoStroke() {
    if (!state.undoStack.length) return;
    state.redoStack.push(state.strokes.slice());
    state.strokes = state.undoStack.pop();
    renderAllStrokes();
    scheduleSavePageData();
    updateUndoRedoButtons();
  }

  function redoStroke() {
    if (!state.redoStack.length) return;
    state.undoStack.push(state.strokes.slice());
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
  let draftAnchorRect = null;
  let draftPathRaf = null;
  let isErasing = false;
  let erasedInGesture = false;

  function toAnchorCoords(e, cachedRect) {
    const rect = cachedRect || anchorEl.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  captureLayer.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    draftAnchorRect = anchorEl.getBoundingClientRect();
    const pt = toAnchorCoords(e, draftAnchorRect);

    if (state.mode === 'pin') {
      draftAnchorRect = null;
      createPinAt(pt.x, pt.y, '', '#facc15', true);
      setMode('read');
      showToast('Sticky note pinned');
      return;
    }

    if (state.mode !== 'draw') {
      draftAnchorRect = null;
      return;
    }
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
    if (!isErasing && (!activeDraft || !activeDraftEl)) return;
    const pt = toAnchorCoords(e, draftAnchorRect);

    if (isErasing) {
      eraseAt(pt.x, pt.y);
      return;
    }

    if (activeDraft.tool === 'pen' || activeDraft.tool === 'highlighter') {
      const last = activeDraft.points[activeDraft.points.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) < 2.2) return;
      activeDraft.points.push(pt);
      if (draftPathRaf === null) {
        draftPathRaf = requestAnimationFrame(() => {
          draftPathRaf = null;
          if (activeDraft && activeDraftEl) {
            activeDraftEl.setAttribute('d', pointsToSmoothPath(activeDraft.points));
          }
        });
      }
    } else if (activeDraft.tool === 'arrow' || activeDraft.tool === 'box') {
      activeDraft.x2 = pt.x;
      activeDraft.y2 = pt.y;
      updateStrokeElementInPlace(activeDraftEl, activeDraft);
    }
  });

  function finishPointerGesture() {
    draftAnchorRect = null;
    if (draftPathRaf !== null) {
      cancelAnimationFrame(draftPathRaf);
      draftPathRaf = null;
    }
    if (isErasing) {
      isErasing = false;
      erasedInGesture = false;
      return;
    }
    if (!activeDraft) return;
    if ((activeDraft.tool === 'pen' || activeDraft.tool === 'highlighter') && activeDraftEl) {
      activeDraftEl.setAttribute('d', pointsToSmoothPath(activeDraft.points));
    }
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
    const removed = state.strokes[idx];
    state.strokes.splice(idx, 1);
    const el = removed ? svgLayer.querySelector(`[data-stroke-id="${removed.id}"]`) : null;
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    } else {
      renderAllStrokes();
    }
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
    return pin;
  }

  function renderAllPins() {
    const pinColors = ['#facc15', '#38bdf8', '#fb7185', '#4ade80'];
    const frag = document.createDocumentFragment();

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

      frag.appendChild(wrap);
    }
    pinsContainer.replaceChildren(frag);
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

  function buildNormalizedTextIndex(root) {
    const BLOCK_TAGS = new Set([
      'P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
      'PRE', 'BLOCKQUOTE', 'SECTION', 'ARTICLE', 'TR', 'DT', 'DD'
    ]);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = (p.tagName || '').toUpperCase();
        if (tag === 'SCRIPT' || tag === 'STYLE') return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('#lsb-svg-layer, #lsb-pins-layer, #lsb-shadow-host, .lsb-page-code-actions, .lsb-page-run-btn, mark.lsb-hl')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const chars = [];
    const nodes = [];
    const offsets = [];
    let lastBlock = null;
    let lastWasSpace = true;
    let n;

    while ((n = walker.nextNode())) {
      const val = n.nodeValue;
      let blk = n.parentElement;
      while (blk && blk !== root && !BLOCK_TAGS.has(blk.tagName)) {
        blk = blk.parentElement;
      }
      if (lastBlock && blk && blk !== lastBlock && !lastWasSpace) {
        chars.push(' ');
        nodes.push(null);
        offsets.push(-1);
        lastWasSpace = true;
      }
      lastBlock = blk;

      for (let i = 0; i < val.length; i++) {
        const ch = val[i];
        if (/\s/.test(ch)) {
          if (!lastWasSpace) {
            chars.push(' ');
            nodes.push(n);
            offsets.push(i);
            lastWasSpace = true;
          }
        } else {
          chars.push(ch);
          nodes.push(n);
          offsets.push(i);
          lastWasSpace = false;
        }
      }
    }

    return { text: chars.join(''), nodes, offsets };
  }

  function wrapSingleTextRange(range, id, color) {
    try {
      const node = range.startContainer;
      if (!node || node.nodeType !== Node.TEXT_NODE || node !== range.endContainer) {
        const mark = document.createElement('mark');
        mark.className = 'lsb-hl';
        mark.dataset.lsbHlId = id;
        mark.dataset.lsbColor = color;
        range.surroundContents(mark);
        return true;
      }
      const start = Math.max(0, range.startOffset);
      const end = Math.min(node.nodeValue.length, range.endOffset);
      if (end <= start) return false;

      let target = node;
      if (start > 0) target = target.splitText(start);
      if (end - start < target.nodeValue.length) target.splitText(end - start);

      const mark = document.createElement('mark');
      mark.className = 'lsb-hl';
      mark.dataset.lsbHlId = id;
      mark.dataset.lsbColor = color;
      target.parentNode.insertBefore(mark, target);
      mark.appendChild(target);
      return true;
    } catch (_) {
      return false;
    }
  }

  function highlightRangeDirect(range, id, color) {
    if (!range || range.collapsed) return false;
    try {
      if (range.startContainer === range.endContainer && range.startContainer.nodeType === Node.TEXT_NODE) {
        return wrapSingleTextRange(range, id, color);
      }

      const root =
        range.commonAncestorContainer.nodeType === Node.TEXT_NODE
          ? range.commonAncestorContainer.parentNode
          : range.commonAncestorContainer;
      if (!root) return false;

      const slices = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
          const p = node.parentElement;
          if (!p || p.closest('#lsb-svg-layer, #lsb-pins-layer, #lsb-shadow-host, .lsb-page-code-actions, .lsb-page-run-btn, script, style, mark.lsb-hl')) {
            return NodeFilter.FILTER_REJECT;
          }
          try {
            return range.intersectsNode(node) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
          } catch (_) {
            return NodeFilter.FILTER_REJECT;
          }
        }
      });

      let node;
      while ((node = walker.nextNode())) {
        const start = node === range.startContainer ? range.startOffset : 0;
        const end = node === range.endContainer ? range.endOffset : node.nodeValue.length;
        if (end > start && node.nodeValue.slice(start, end).trim().length > 0) {
          slices.push({ node, start, end });
        }
      }

      if (!slices.length) return false;
      let wrappedCount = 0;
      for (let i = slices.length - 1; i >= 0; i--) {
        const { node: tn, start, end } = slices[i];
        const r = document.createRange();
        r.setStart(tn, start);
        r.setEnd(tn, end);
        if (wrapSingleTextRange(r, id, color)) wrappedCount++;
      }
      return wrappedCount > 0;
    } catch (_) {
      return false;
    }
  }

  function extractCleanRangeText(range) {
    if (!range || range.collapsed) return '';
    try {
      const frag = range.cloneContents();
      frag.querySelectorAll('.lsb-page-code-actions, .lsb-page-run-btn, .tactic-state, .hover-info, .tippy-box, script, style').forEach((n) => n.remove());
      const BLOCK_TAGS = new Set(['P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'PRE', 'BLOCKQUOTE', 'SECTION', 'ARTICLE', 'TR', 'DT', 'DD', 'BR']);
      const parts = [];
      function walk(node, inPre) {
        if (node.nodeType === Node.TEXT_NODE) {
          const t = (node.nodeValue || '').replace(/\u00a0/g, ' ');
          if (t) parts.push(t);
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
        const tag = node.tagName || '';
        const isBlock = BLOCK_TAGS.has(tag) || (tag === 'CODE' && node.classList?.contains('block'));
        if (tag === 'BR') {
          parts.push('\n');
          return;
        }
        if (isBlock && parts.length && !parts[parts.length - 1].endsWith('\n')) {
          parts.push('\n');
        }
        const nextPre = inPre || tag === 'PRE' || (tag === 'CODE' && node.classList?.contains('block'));
        for (const child of node.childNodes) {
          walk(child, nextPre);
        }
        if (isBlock && parts.length && !parts[parts.length - 1].endsWith('\n')) {
          parts.push('\n');
        }
      }
      walk(frag, false);
      return parts
        .join('')
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    } catch (_) {
      return range.toString().replace(/\r\n/g, '\n').trim();
    }
  }

  function trimAtWordBoundary(str, maxLen) {
    const clean = String(str || '').replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    const slice = clean.slice(0, maxLen);
    const lastSpace = slice.lastIndexOf(' ');
    const cut = lastSpace > Math.floor(maxLen * 0.6) ? slice.slice(0, lastSpace) : slice;
    return cut.replace(/[,;:\-–—]+$/, '').trim() + '…';
  }

  function cleanVocabSummary(raw, maxLen = 4000) {
    let text = String(raw || '').replace(/```genui[\s\S]*?```/g, '').trim();
    if (text.length > maxLen) {
      const slice = text.slice(0, maxLen);
      const cutAt = Math.max(slice.lastIndexOf('\n\n'), slice.lastIndexOf('. '));
      text = (cutAt > maxLen * 0.5 ? slice.slice(0, cutAt + 1) : slice.slice(0, slice.lastIndexOf(' ') || maxLen)).trim();
      const fenceCount = (text.match(/```/g) || []).length;
      if (fenceCount % 2 === 1) text += '\n```';
    }
    return text;
  }

  function applyHighlightToRange(range, color, fallbackQuote = '', surroundingHint = '') {
    const rawQuote = (range && !range.collapsed ? extractCleanRangeText(range) : fallbackQuote || '').trim();
    const quote = rawQuote.replace(/\s+/g, ' ').trim();
    if (!quote) return null;

    let prefix = '';
    let suffix = '';
    const normHint = String(surroundingHint || '').replace(/\s+/g, ' ').trim();
    const hintIdx = normHint ? normHint.indexOf(quote) : -1;
    if (hintIdx >= 0) {
      prefix = normHint.slice(Math.max(0, hintIdx - 32), hintIdx);
      suffix = normHint.slice(hintIdx + quote.length, hintIdx + quote.length + 32);
    } else {
      const { text: normFull } = buildNormalizedTextIndex(anchorEl);
      const idx = normFull.indexOf(quote);
      prefix = idx >= 0 ? normFull.slice(Math.max(0, idx - 32), idx) : '';
      suffix = idx >= 0 ? normFull.slice(idx + quote.length, idx + quote.length + 32) : '';
    }

    const hl = {
      id: uid('hl'),
      quote,
      prefix,
      suffix,
      color,
      createdAt: Date.now()
    };

    const ok = (range && !range.collapsed && highlightRangeDirect(range, hl.id, hl.color)) || restoreSingleHighlight(hl);
    if (!ok) return null;

    state.highlights.push(hl);
    scheduleSavePageData();
    return hl;
  }

  function locateHighlightSlices(index, hl, claimed) {
    if (!index || !hl || !hl.quote) return null;
    const normQuote = String(hl.quote).replace(/\s+/g, ' ').trim();
    if (!normQuote) return null;

    const full = index.text;
    const normPrefix = String(hl.prefix || '').replace(/\s+/g, ' ');
    const normSuffix = String(hl.suffix || '').replace(/\s+/g, ' ');
    const needle = (normPrefix || normSuffix) ? normPrefix + normQuote + normSuffix : '';

    const overlapsClaimed = (start, end) => {
      if (!claimed || !claimed.length) return false;
      for (const c of claimed) {
        if (start < c.end && end > c.start) return true;
      }
      return false;
    };

    let matchPos = -1;
    let from = 0;
    while (from <= full.length) {
      let candidate = -1;
      if (needle) {
        const ctxIdx = full.indexOf(needle, from);
        if (ctxIdx !== -1) candidate = ctxIdx + normPrefix.length;
      }
      if (candidate === -1) {
        const qIdx = full.indexOf(normQuote, from);
        if (qIdx !== -1) candidate = qIdx;
      }
      if (candidate === -1) break;
      const candidateEnd = candidate + normQuote.length;
      if (!overlapsClaimed(candidate, candidateEnd)) {
        matchPos = candidate;
        break;
      }
      from = candidate + 1;
    }
    if (matchPos === -1) return null;

    const matchEnd = matchPos + normQuote.length;
    if (claimed) claimed.push({ start: matchPos, end: matchEnd });
    const nodeBounds = new Map();
    for (let i = matchPos; i < matchEnd && i < index.nodes.length; i++) {
      const node = index.nodes[i];
      if (!node) continue;
      const offset = index.offsets[i];
      const cur = nodeBounds.get(node);
      if (!cur) {
        nodeBounds.set(node, { start: offset, end: offset + 1, pos: i });
      } else {
        if (offset < cur.start) cur.start = offset;
        if (offset + 1 > cur.end) cur.end = offset + 1;
      }
    }

    const slices = [];
    for (const [node, b] of nodeBounds) {
      if (b.end > b.start) slices.push({ node, start: b.start, end: b.end, pos: b.pos });
    }
    if (!slices.length) return null;
    return { matchPos, slices };
  }

  function applyHighlightSlices(slices, hl) {
    let wrappedCount = 0;
    const ordered = slices.slice().sort((a, b) => b.pos - a.pos);
    for (const { node, start, end } of ordered) {
      if (end <= start) continue;
      const r = document.createRange();
      r.setStart(node, start);
      r.setEnd(node, end);
      if (wrapSingleTextRange(r, hl.id, hl.color)) wrappedCount++;
    }
    return wrappedCount;
  }

  function restoreSingleHighlight(hl) {
    if (!hl || !hl.quote) return false;
    const match = locateHighlightSlices(buildNormalizedTextIndex(anchorEl), hl);
    if (!match) return false;
    return applyHighlightSlices(match.slices, hl) > 0;
  }

  function restoreAllHighlights() {
    if (!state.highlights.length) return;
    const existingIds = new Set();
    anchorEl.querySelectorAll('mark.lsb-hl[data-lsb-hl-id]').forEach((m) => {
      if (m.dataset.lsbHlId) existingIds.add(m.dataset.lsbHlId);
    });
    const pending = state.highlights.filter((hl) => !existingIds.has(hl.id));
    if (!pending.length) return;

    const index = buildNormalizedTextIndex(anchorEl);
    const claimed = [];
    const jobs = [];
    for (const hl of pending) {
      const match = locateHighlightSlices(index, hl, claimed);
      if (match) jobs.push({ hl, matchPos: match.matchPos, slices: match.slices });
    }
    jobs.sort((a, b) => b.matchPos - a.matchPos);

    for (const job of jobs) {
      applyHighlightSlices(job.slices, job.hl);
    }
  }

  function findHighlightIdInRange(range) {
    if (!range) return null;
    try {
      const sc = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      const ec = range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement;
      const direct = sc?.closest?.('mark.lsb-hl') || ec?.closest?.('mark.lsb-hl');
      if (direct?.dataset?.lsbHlId) return direct.dataset.lsbHlId;
      const marks = document.querySelectorAll('mark.lsb-hl');
      for (const m of marks) {
        if (range.intersectsNode(m) && m.dataset.lsbHlId) return m.dataset.lsbHlId;
      }
    } catch (_) {}
    return null;
  }

  function escapeAttrValue(val) {
    const str = String(val ?? '');
    if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
      return CSS.escape(str);
    }
    return str.replace(/["\\]/g, '\\$&');
  }

  function removeHighlightById(hlId) {
    const marks = document.querySelectorAll(`mark.lsb-hl[data-lsb-hl-id="${escapeAttrValue(hlId)}"]`);
    marks.forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
      parent.removeChild(mark);
      parent.normalize();
    });
    state.highlights = state.highlights.filter((h) => h.id !== hlId);
    scheduleSavePageData();
  }

  function clearAllHighlightsOnPage() {
    const ids = state.highlights.map((h) => h.id);
    for (const id of ids) {
      const marks = document.querySelectorAll(`mark.lsb-hl[data-lsb-hl-id="${escapeAttrValue(id)}"]`);
      marks.forEach((mark) => {
        const parent = mark.parentNode;
        if (!parent) return;
        while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
        parent.removeChild(mark);
        parent.normalize();
      });
    }
    state.highlights = [];
    if (state.popover.open) {
      state.popover.existingHighlightId = null;
      updatePopoverHighlightUi();
    }
    scheduleSavePageData();
  }

  function recolorHighlightById(hlId, color) {
    const hl = state.highlights.find((h) => h.id === hlId);
    if (!hl) return;
    hl.color = color;
    document.querySelectorAll(`mark.lsb-hl[data-lsb-hl-id="${escapeAttrValue(hlId)}"]`).forEach((m) => {
      m.dataset.lsbColor = color;
    });
    scheduleSavePageData();
  }

  document.addEventListener('click', (e) => {
    if (state.paused || state.mode !== 'read') return;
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

    const dragHandle = document.createElement('div');
    dragHandle.className = 'lsb-dock-drag';
    dragHandle.innerHTML = ICONS.grip;
    dragHandle.title = 'Drag to move dock (double-click to reset)';
    dragHandle.setAttribute('aria-label', 'Drag to move dock');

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

    const drawerBtn = document.createElement('button');
    drawerBtn.type = 'button';
    drawerBtn.className = 'lsb-dock-btn';
    drawerBtn.innerHTML = ICONS.panel;
    drawerBtn.title = 'Open Lean 4 Lens Side Panel (Alt+S)';
    drawerBtn.addEventListener('click', () => openSidePanel('sandbox'));

    ui.popDockBtn = document.createElement('button');
    ui.popDockBtn.type = 'button';
    ui.popDockBtn.className = 'lsb-dock-pop-btn';
    ui.popDockBtn.innerHTML = `<span class="lsb-dock-pop-dot" aria-hidden="true"></span><span class="lsb-dock-pop-glyph" aria-hidden="true">∀</span><span class="lsb-dock-pop-lbl"></span>`;
    ui.popDockLbl = ui.popDockBtn.querySelector('.lsb-dock-pop-lbl');
    ui.popDockBtn.title = 'Toggle minimized explanation';
    ui.popDockBtn.addEventListener('click', () => {
      if (!state.popover.open) return;
      if (state.popover.minimized) restoreHighlightPopover();
      else minimizeHighlightPopover();
    });

    const powerDivider = document.createElement('span');
    powerDivider.className = 'lsb-dock-sep';

    const powerBtn = document.createElement('button');
    powerBtn.type = 'button';
    powerBtn.className = 'lsb-dock-btn lsb-dock-power';
    powerBtn.innerHTML = ICONS.power;
    powerBtn.title = 'Turn off Lean 4 Lens (re-enable anytime from toolbar icon)';
    powerBtn.addEventListener('click', () => {
      applyPausedState(true, { notify: true });
      saveGlobal('lsb_paused', true);
    });

    dock.append(
      dragHandle,
      ui.themeBtn,
      ui.drawBtn,
      ui.pinBtn,
      ui.hideBtn,
      divider,
      aiDockBtn,
      drawerBtn,
      ui.popDockBtn,
      powerDivider,
      powerBtn
    );
    ui.drawSubbar = subbar;
    ui.dockWrap = dockWrap;
    ui.dock = dock;
    ui.dockDrag = dragHandle;
    dockWrap.append(subbar, dock);
    shadow.appendChild(dockWrap);

    function startDockDrag(e) {
      if (e.button !== 0) return;
      e.preventDefault();
      const rect = dockWrap.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const origLeft = rect.left;
      const origTop = rect.top;
      const w = rect.width || 340;
      const h = rect.height || 46;
      const margin = 10;
      let moved = false;
      let lastLeft = origLeft;
      let lastTop = origTop;

      dockWrap.classList.add('is-dragging');
      try { dragHandle.setPointerCapture(e.pointerId); } catch (_) {}

      function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 3) return;
        moved = true;
        const maxX = Math.max(margin, window.innerWidth - w - margin);
        const maxY = Math.max(margin, window.innerHeight - h - margin);
        lastLeft = Math.max(margin, Math.min(maxX, origLeft + dx));
        lastTop = Math.max(margin, Math.min(maxY, origTop + dy));
        dockWrap.style.left = `${Math.round(lastLeft)}px`;
        dockWrap.style.top = `${Math.round(lastTop)}px`;
        dockWrap.style.right = 'auto';
        dockWrap.style.bottom = 'auto';
        dockWrap.classList.toggle('subbar-below', lastTop < 96);
        dockWrap.classList.toggle('align-left', lastLeft + w / 2 < window.innerWidth / 2);
      }

      function onUp() {
        dockWrap.classList.remove('is-dragging');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        if (!moved) return;
        const maxX = Math.max(margin, window.innerWidth - w - margin);
        const maxY = Math.max(margin, window.innerHeight - h - margin);
        const rx = maxX > margin ? (lastLeft - margin) / (maxX - margin) : 1;
        const ry = maxY > margin ? (lastTop - margin) / (maxY - margin) : 1;
        state.dockPos = {
          left: Math.round(lastLeft),
          top: Math.round(lastTop),
          rx: Math.max(0, Math.min(1, Number(rx.toFixed(4)))),
          ry: Math.max(0, Math.min(1, Number(ry.toFixed(4))))
        };
        saveGlobal('lsb_dock_pos', state.dockPos);
      }

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }

    dragHandle.addEventListener('pointerdown', startDockDrag);
    dock.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || e.target === dragHandle || dragHandle.contains(e.target)) return;
      startDockDrag(e);
    });
    dragHandle.addEventListener('dblclick', (e) => {
      e.preventDefault();
      state.dockPos = null;
      applyDockPosition(null);
      try { chrome.storage.local.remove('lsb_dock_pos'); } catch (_) {}
      showToast('Dock reset to bottom-right');
    });
  }

  function applyDockPosition(pos) {
    if (!ui.dockWrap) return;
    if (!pos || typeof pos !== 'object') {
      ui.dockWrap.style.left = '';
      ui.dockWrap.style.top = '';
      ui.dockWrap.style.right = '';
      ui.dockWrap.style.bottom = '';
      ui.dockWrap.classList.remove('subbar-below', 'align-left');
      return;
    }
    const margin = 10;
    const rect = ui.dockWrap.getBoundingClientRect();
    const w = rect.width || 340;
    const h = rect.height || 46;
    const maxX = Math.max(margin, window.innerWidth - w - margin);
    const maxY = Math.max(margin, window.innerHeight - h - margin);

    const rawLeft = typeof pos.rx === 'number' && Number.isFinite(pos.rx)
      ? margin + Math.max(0, Math.min(1, pos.rx)) * (maxX - margin)
      : Number(pos.left);
    const rawTop = typeof pos.ry === 'number' && Number.isFinite(pos.ry)
      ? margin + Math.max(0, Math.min(1, pos.ry)) * (maxY - margin)
      : Number(pos.top);
    if (!Number.isFinite(rawLeft) || !Number.isFinite(rawTop)) {
      applyDockPosition(null);
      return;
    }

    const left = Math.max(margin, Math.min(maxX, rawLeft));
    const top = Math.max(margin, Math.min(maxY, rawTop));
    ui.dockWrap.style.left = `${Math.round(left)}px`;
    ui.dockWrap.style.top = `${Math.round(top)}px`;
    ui.dockWrap.style.right = 'auto';
    ui.dockWrap.style.bottom = 'auto';
    ui.dockWrap.classList.toggle('subbar-below', top < 96);
    ui.dockWrap.classList.toggle('align-left', left + w / 2 < window.innerWidth / 2);
  }

  let dockResizeRaf = false;
  window.addEventListener('resize', () => {
    if (!state.dockPos || dockResizeRaf) return;
    dockResizeRaf = true;
    requestAnimationFrame(() => {
      dockResizeRaf = false;
      if (state.dockPos) applyDockPosition(state.dockPos);
    });
  }, { passive: true });

  // ---------------- Shared Highlight Prompt Builders ----------------
  function buildExplainPrompt(term) {
    const isBig =
      term.length >= 240 ||
      /\b(def|inductive|structure|match|theorem|example|#eval|#check)\b|=>|⇒|⟹|==>/.test(term);
    if (isBig) {
      return `Walk through this highlighted section clearly and concisely using small runnable Lean 4 examples where helpful (no unexplained extra helper methods):\n\n${term}`;
    }
    return `Explain this highlighted text plainly and concisely with a tiny runnable Lean 4 example if helpful (stick to basic syntax):\n\n${term}`;
  }

  function buildDeepDivePrompt(term) {
    return `Explain this highlighted text thoroughly from first principles using only basic Lean 4 building blocks (no surprise library methods without explaining them) and short runnable examples:\n\n${term}`;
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
          <div class="lsb-hl-pill" title="Highlight color">
            <span class="lsb-hl-ico">${ICONS.highlighter}</span>
            <button type="button" class="lsb-hl-swatch yellow" data-hl-color="yellow" title="Highlight Yellow (Key Idea) — click again to clear"></button>
            <button type="button" class="lsb-hl-swatch blue" data-hl-color="blue" title="Highlight Blue (Revisit / Note) — click again to clear"></button>
            <button type="button" class="lsb-hl-swatch mint" data-hl-color="mint" title="Highlight Green (Mastered) — click again to clear"></button>
          </div>
          <button type="button" class="lsb-icon-btn lsb-pop-del-hl" title="Clear highlight" style="display:none">${ICONS.trash}<span>Clear</span></button>
          <button type="button" class="lsb-icon-btn lsb-pop-save" title="Save to Vocab Deck">${ICONS.plus}<span>Deck</span></button>
          <button type="button" class="lsb-icon-btn lsb-pop-min" title="Minimize to dock (keep explanation)">${ICONS.minimize}</button>
          <button type="button" class="lsb-icon-btn lsb-pop-expand" title="Expand / Compact width">${ICONS.expand}</button>
          <button type="button" class="lsb-icon-btn lsb-pop-close" title="Close (Esc)">${ICONS.close}</button>
        </div>
      </div>
      <div class="lsb-pop-body">
        <div class="lsb-pop-instant"></div>
        <div class="lsb-pop-chips">
          <button type="button" class="lsb-chip" data-prompt="explain">Explain simply</button>
          <button type="button" class="lsb-chip" data-prompt="deep">Deep dive</button>
          <button type="button" class="lsb-chip" data-prompt="hints">3-step hints</button>
          <button type="button" class="lsb-chip" data-prompt="symbols">Symbols &amp; Math</button>
          <button type="button" class="lsb-chip" data-prompt="analogy">Rust / Go / TS</button>
          <button type="button" class="lsb-chip" data-prompt="trace">Step-by-step</button>
        </div>
        <div class="lsb-pop-chat"></div>
      </div>
      <form class="lsb-pop-foot">
        <div class="lsb-composer-wrap">
          <div class="lsb-sym-hint lsb-pop-sym-hint" style="display:none"></div>
          <span class="lsb-voice-status lsb-pop-voice-status" style="display:none"><span class="lsb-voice-dot" aria-hidden="true"></span><span>Listening...</span></span>
          <div class="lsb-sym-palette lsb-pop-sym-palette" style="display:none"></div>
          <div class="lsb-composer-pill">
            <button type="button" class="lsb-sym-toggle lsb-pop-sym-toggle" title="Insert Lean 4 Unicode symbols (or type \to, \a, \forall)">λ</button>
            <textarea rows="1" class="lsb-pop-input" placeholder="Ask a follow-up..."></textarea>
            <div class="lsb-composer-actions">
              <button type="button" class="lsb-mic-btn lsb-pop-mic" title="Dictate with voice (Speech-to-Text)" aria-label="Voice dictation" aria-pressed="false">${ICONS.mic}</button>
              <button type="submit" class="lsb-send-btn" title="Send (Enter · Shift+Enter for new line)">${ICONS.send}</button>
            </div>
          </div>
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
    ui.popBody = pop.querySelector('.lsb-pop-body');
    ui.popInstant = pop.querySelector('.lsb-pop-instant');
    ui.popChat = pop.querySelector('.lsb-pop-chat');
    ui.popForm = pop.querySelector('.lsb-pop-foot');
    ui.popInput = pop.querySelector('.lsb-pop-input');
    ui.popSymHint = pop.querySelector('.lsb-pop-sym-hint');
    ui.popSymPalette = pop.querySelector('.lsb-pop-sym-palette');
    ui.popSymToggle = pop.querySelector('.lsb-pop-sym-toggle');
    ui.popMicBtn = pop.querySelector('.lsb-pop-mic');
    ui.popVoiceStatus = pop.querySelector('.lsb-pop-voice-status');
    ui.popSendBtn = pop.querySelector('.lsb-send-btn');
    ui.popDelHl = pop.querySelector('.lsb-pop-del-hl');
    ui.popSaveBtn = pop.querySelector('.lsb-pop-save');
    ui.popMinBtn = pop.querySelector('.lsb-pop-min');
    ui.popExpandBtn = pop.querySelector('.lsb-pop-expand');
    ui.popLinkLean = pop.querySelector('.lsb-link-lean');
    ui.popLinkGoogle = pop.querySelector('.lsb-link-google');

    function autoResizePopInput() {
      if (!ui.popInput) return;
      if (!ui.popInput.value) {
        ui.popInput.style.height = '';
        ui.popInput.style.overflowY = 'hidden';
        return;
      }
      if (ui.popInput.clientWidth < 40) return;
      ui.popInput.style.height = 'auto';
      const maxH = 128;
      const nextH = Math.min(ui.popInput.scrollHeight || 0, maxH);
      if (nextH > 0) ui.popInput.style.height = `${nextH}px`;
      ui.popInput.style.overflowY = (ui.popInput.scrollHeight || 0) > maxH ? 'auto' : 'hidden';
    }
    ui.autoResizePopInput = autoResizePopInput;

    // Once the user touches, scrolls, or types inside the popover, keep it open until × or Esc
    pop.addEventListener('pointerdown', () => { state.popover.interacted = true; });
    pop.addEventListener('wheel', () => { state.popover.interacted = true; }, { passive: true });
    ui.popInput.addEventListener('input', () => {
      state.popover.interacted = true;
      autoResizePopInput();
    });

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

    ui.popMinBtn?.addEventListener('click', minimizeHighlightPopover);
    pop.querySelector('.lsb-pop-close').addEventListener('click', closeHighlightPopover);
    pop.querySelector('.lsb-pop-open-settings').addEventListener('click', () => openDrawer('settings'));

    pop.querySelectorAll('.lsb-hl-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        const color = btn.dataset.hlColor;
        if (state.popover.existingHighlightId) {
          const existing = state.highlights.find((h) => h.id === state.popover.existingHighlightId);
          if (existing && existing.color === color) {
            removeHighlightById(existing.id);
            state.popover.existingHighlightId = null;
            updatePopoverHighlightUi();
            showToast('Highlight cleared');
          } else {
            recolorHighlightById(state.popover.existingHighlightId, color);
            updatePopoverHighlightUi();
            showToast('Highlight updated');
          }
        } else {
          const hl = applyHighlightToRange(
            state.popover.range,
            color,
            state.popover.selectedText,
            state.popover.surroundingText
          );
          if (hl) {
            state.popover.existingHighlightId = hl.id;
            updatePopoverHighlightUi();
            window.getSelection()?.removeAllRanges();
            showToast('Text highlighted');
          } else {
            showToast('Could not highlight this selection');
          }
        }
      });
    });

    ui.popDelHl.addEventListener('click', () => {
      if (state.popover.existingHighlightId) {
        removeHighlightById(state.popover.existingHighlightId);
        state.popover.existingHighlightId = null;
        updatePopoverHighlightUi();
        showToast('Highlight cleared');
      }
    });

    ui.popSaveBtn.addEventListener('click', () => {
      const term = trimAtWordBoundary(state.popover.selectedText, 84);
      const lastAssistant = [...state.popover.messages].reverse().find((m) => m.role === 'assistant');
      const summary =
        (lastAssistant && cleanVocabSummary(lastAssistant.content)) ||
        state.popover.glossaryEntry?.summary ||
        state.popover.webLookup?.summary ||
        trimAtWordBoundary(state.popover.surroundingText, 280);
      const analogy = state.popover.glossaryEntry?.analogy || '';
      saveToVocabDeck(term, summary, analogy);
    });

    pop.querySelectorAll('.lsb-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const kind = chip.dataset.prompt;
        const term = state.popover.selectedText;
        const langs = state.settings.analogyLanguages || 'Rust, Go, TypeScript';
        const prompts = {
          explain: buildExplainPrompt(term),
          deep: buildDeepDivePrompt(term),
          hints: `Give me a Socratic 3-step \`hint_ladder\` GenUI card for this highlighted exercise, proof, or concept so I can work through it without spoilers up front (Hint 1: direction only, Hint 2: pattern or tactic skeleton, Hint 3: complete runnable Lean 4 solution):\n\n${term}`,
          symbols: `Explain the tricky math wording or symbols (such as |, :=, :, →, =>, ∀, ≤) in this text clearly and briefly, with one small concrete example:\n\n${term}`,
          analogy: `Briefly summarize what this means in 1–2 plain sentences, then compare Lean 4 side-by-side with ${langs} using a fenced \`\`\`genui JSON \`compare\` card (NEVER XML tags):\n\n${term}`,
          trace: `Briefly explain what this means in 1–2 plain sentences, then trace it step by step using a fenced \`\`\`genui JSON \`stepper\` card (NEVER XML tags):\n\n${term}`
        };
        sendPopoverAiMessage(
          prompts[kind] || prompts.explain,
          chip.textContent.trim(),
          { depth: kind === 'deep' ? 'deep' : 'simple' }
        );
      });
    });

    ui.popForm.addEventListener('submit', (e) => {
      e.preventDefault();
      ui.popVoice?.cancel?.();
      if (state.popover.streaming) {
        abortPopoverStream();
        return;
      }
      const q = ui.popInput.value.trim();
      if (!q) return;
      ui.popInput.value = '';
      autoResizePopInput();
      sendPopoverAiMessage(q, q);
    });

    if (window.LSB_GENUI?.attachVoiceInput && ui.popInput && ui.popMicBtn) {
      ui.popVoice = window.LSB_GENUI.attachVoiceInput({
        inputEl: ui.popInput,
        buttonEl: ui.popMicBtn,
        statusEl: ui.popVoiceStatus,
        onUpdate: () => {
          state.popover.interacted = true;
          autoResizePopInput();
        },
        onError: (msg) => showToast(msg),
        onPermissionNeeded: () => {
          showToast('Allow microphone access for this site (or use voice in the Side Panel)');
        }
      });
    }

    ui.popInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        if (typeof ui.popForm.requestSubmit === 'function') {
          ui.popForm.requestSubmit();
        } else {
          ui.popForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
      }
    });

    if (window.LSB_GENUI?.attachLeanSymbolInput) {
      window.LSB_GENUI.attachLeanSymbolInput(ui.popInput, ui.popSymHint);
      if (ui.popSymPalette && ui.popSymToggle) {
        ui.popSymPalette.textContent = '';
        for (const item of window.LSB_GENUI.LEAN_QUICK_SYMBOLS || []) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'lsb-sym-key';
          b.textContent = item.sym;
          b.title = item.tip;
          b.addEventListener('mousedown', (e) => {
            e.preventDefault();
            const start = ui.popInput.selectionStart ?? ui.popInput.value.length;
            const end = ui.popInput.selectionEnd ?? ui.popInput.value.length;
            ui.popInput.value = ui.popInput.value.slice(0, start) + item.sym + ui.popInput.value.slice(end);
            const pos = start + item.sym.length;
            ui.popInput.focus();
            ui.popInput.setSelectionRange(pos, pos);
            autoResizePopInput();
          });
          ui.popSymPalette.appendChild(b);
        }
        let popPaletteOpen = false;
        ui.popSymToggle.addEventListener('click', () => {
          popPaletteOpen = !popPaletteOpen;
          ui.popSymPalette.style.display = popPaletteOpen ? 'flex' : 'none';
          ui.popSymToggle.classList.toggle('active', popPaletteOpen);
          if (popPaletteOpen) ui.popInput.focus();
        });
      }
    }

    shadow.appendChild(pop);
  }

  function updatePopoverHighlightUi() {
    if (!ui.popover || !ui.popDelHl) return;
    const hlId = state.popover.existingHighlightId;
    const hl = hlId ? state.highlights.find((h) => h.id === hlId) : null;
    ui.popDelHl.style.display = hl ? 'inline-flex' : 'none';
    ui.popover.querySelectorAll('.lsb-hl-swatch').forEach((swatch) => {
      swatch.classList.toggle('active', Boolean(hl && swatch.dataset.hlColor === hl.color));
    });
  }

  function updatePopoverDockButton() {
    if (!ui.popDockBtn) return;
    const isOpen = Boolean(state.popover.open);
    const isMin = Boolean(isOpen && state.popover.minimized);
    const isStreaming = Boolean(isOpen && state.popover.streaming);
    ui.popDockBtn.classList.toggle('visible', isOpen);
    ui.popDockBtn.classList.toggle('is-minimized', isMin);
    ui.popDockBtn.classList.toggle('is-streaming', isStreaming);
    ui.popDockBtn.setAttribute('aria-pressed', String(!isMin));
    if (isOpen) {
      const flat = String(state.popover.selectedText || '').replace(/\s+/g, ' ').trim();
      const shortLbl = flat.length > 13 ? flat.slice(0, 12).trimEnd() + '…' : (flat || 'Card');
      if (ui.popDockLbl) ui.popDockLbl.textContent = shortLbl;
      const preview = flat.length > 64 ? flat.slice(0, 61) + '...' : flat;
      ui.popDockBtn.title = isMin
        ? `Restore explanation: "${preview}"`
        : `Minimize explanation to dock: "${preview}"`;
    }
    if (state.dockPos) {
      applyDockPosition(state.dockPos);
    }
  }

  function minimizeHighlightPopover() {
    if (!state.popover.open) return;
    ui.popVoice?.cancel?.();
    state.popover.minimized = true;
    state.popover.interacted = true;
    if (ui.popover) ui.popover.style.display = 'none';
    updatePopoverDockButton();
  }

  function restoreHighlightPopover() {
    if (!state.popover.open) return;
    state.popover.minimized = false;
    state.popover.interacted = true;
    if (ui.popover) {
      ui.popover.style.display = 'flex';
      const rect = ui.popover.getBoundingClientRect();
      const popW = rect.width || Math.min(state.popoverWidth || 480, window.innerWidth - 20);
      const curLeft = Number.parseFloat(ui.popover.style.left);
      const curTop = Number.parseFloat(ui.popover.style.top);
      const clampedLeft = Math.max(10, Math.min(window.innerWidth - popW - 10, Number.isFinite(curLeft) ? curLeft : 20));
      const clampedTop = Math.max(10, Math.min(window.innerHeight - 120, Number.isFinite(curTop) ? curTop : 40));
      ui.popover.style.left = `${Math.round(clampedLeft)}px`;
      ui.popover.style.top = `${Math.round(clampedTop)}px`;
    }
    updatePopoverDockButton();
  }

  function openHighlightPopover(selectedText, surroundingText, range, rect, existingHighlightId = null) {
    const resolvedHlId = existingHighlightId || findHighlightIdInRange(range);
    // Clicking the same minimized highlight restores its existing explanation instead of wiping it
    if (
      state.popover.open &&
      state.popover.minimized &&
      ((resolvedHlId && state.popover.existingHighlightId === resolvedHlId) ||
        (!resolvedHlId && state.popover.selectedText === selectedText && state.popover.messages.length > 0))
    ) {
      restoreHighlightPopover();
      return;
    }

    abortPopoverStream();
    state.popover = {
      open: true,
      minimized: false,
      interacted: false,
      selectedText,
      surroundingText,
      range: range ? range.cloneRange() : null,
      anchorRect: rect,
      existingHighlightId: resolvedHlId,
      messages: [],
      streaming: false,
      port: null,
      scheduler: null,
      glossaryEntry: null,
      webLookup: null
    };

    const flatSelected = selectedText.replace(/\s+/g, ' ').trim();
    ui.popTerm.textContent = flatSelected.length > 44 ? flatSelected.slice(0, 41) + '...' : flatSelected;
    updatePopoverHighlightUi();
    ui.popChat.textContent = '';
    ui.popInput.value = '';
    ui.autoResizePopInput?.();
    ui.popSendBtn.innerHTML = ICONS.send;
    ui.popSendBtn.title = 'Send';

    ui.popLinkLean.href = `https://lean-lang.org/doc/reference/latest/?q=${encodeURIComponent(flatSelected.slice(0, 120))}`;
    ui.popLinkGoogle.href = `https://www.google.com/search?q=${encodeURIComponent(`lean 4 ${flatSelected.slice(0, 120)}`)}`;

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
    updatePopoverDockButton();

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
        const preview = flatSelected.length > 140 ? flatSelected.slice(0, 137) + '...' : flatSelected;
        ui.popInstant.innerHTML = `<div class="lsb-instant-quote">${window.LSB_GENUI.escapeHtml(preview)}</div>`;
      }
    }

    const isDeepDefault = state.settings.explainDepth === 'deep';
    const primaryKey = isDeepDefault ? 'deep' : 'explain';
    const primaryLabel = isDeepDefault ? 'Deep dive' : 'Explain simply';
    ui.popover.querySelectorAll('.lsb-chip').forEach((chip) => {
      chip.classList.toggle('lsb-chip-primary', chip.dataset.prompt === primaryKey);
    });

    const hasAiConfigured = Boolean(
      state.settings.apiKey || /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(state.settings.baseUrl)
    );
    if (state.settings.autoExplainOnSelect && hasAiConfigured) {
      const autoPrompt = isDeepDefault
        ? buildDeepDivePrompt(selectedText)
        : buildExplainPrompt(selectedText);
      sendPopoverAiMessage(
        autoPrompt,
        isDeepDefault ? 'Auto-explain · Deep' : 'Auto-explain · Simple',
        { depth: isDeepDefault ? 'deep' : 'simple' }
      );
    } else if (ui.popChat) {
      ui.popChat.textContent = '';
      const hint = document.createElement('div');
      hint.className = 'lsb-pop-idle-hint';
      if (hasAiConfigured) {
        const copy = document.createElement('span');
        copy.textContent = `Click "${primaryLabel}" above or ask below to start`;
        const sep = document.createElement('span');
        sep.className = 'lsb-idle-sep';
        sep.textContent = '·';
        const autoBtn = document.createElement('button');
        autoBtn.type = 'button';
        autoBtn.className = 'lsb-idle-action';
        autoBtn.textContent = 'Enable Auto-explain';
        autoBtn.addEventListener('click', () => {
          state.popover.interacted = true;
          state.settings.autoExplainOnSelect = true;
          saveGlobal('lsb_settings', state.settings);
          showToast('Auto-explain enabled');
          const prompt = isDeepDefault
            ? buildDeepDivePrompt(state.popover.selectedText)
            : buildExplainPrompt(state.popover.selectedText);
          sendPopoverAiMessage(
            prompt,
            isDeepDefault ? 'Auto-explain · Deep' : 'Auto-explain · Simple',
            { depth: isDeepDefault ? 'deep' : 'simple' }
          );
        });
        hint.append(copy, sep, autoBtn);
      } else {
        const copy = document.createElement('span');
        copy.textContent = 'Add a free API key (or Ollama) for AI explanations';
        const sep = document.createElement('span');
        sep.className = 'lsb-idle-sep';
        sep.textContent = '·';
        const setupBtn = document.createElement('button');
        setupBtn.type = 'button';
        setupBtn.className = 'lsb-idle-action';
        setupBtn.textContent = 'Open Setup';
        setupBtn.addEventListener('click', () => {
          chrome.runtime.sendMessage({ type: 'LSB_OPEN_SIDEPANEL', tab: 'settings' });
        });
        hint.append(copy, sep, setupBtn);
      }
      ui.popChat.appendChild(hint);
    }
  }

  function closeHighlightPopover() {
    ui.popVoice?.cancel?.();
    abortPopoverStream();
    state.popover.open = false;
    state.popover.minimized = false;
    if (ui.popover) ui.popover.style.display = 'none';
    updatePopoverDockButton();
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
    if (state.popover.scheduler) {
      state.popover.scheduler.cancel();
      state.popover.scheduler = null;
    }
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
    updatePopoverDockButton();
  }

  function sendPopoverAiMessage(promptText, displayLabel, opts = {}) {
    abortPopoverStream();
    const explicitDepth = opts.depth === 'deep' || opts.depth === 'simple' ? opts.depth : null;
    const rawMsg = String(displayLabel || promptText || '');
    const regexWantsDeep =
      /\b(deep\s*dive|go\s+deeper|more\s+detail|in\s+detail|explain\s+more|don'?t\s+understand|elaborate|break\s+it\s+down|from\s+scratch)\b/i.test(rawMsg);
    const regexWantsSimple =
      /\b(simply|simple|briefly|short|quick|tldr|tl;dr|summarize|summary)\b/i.test(rawMsg);
    const depth =
      explicitDepth ||
      (regexWantsDeep
        ? 'deep'
        : regexWantsSimple
          ? 'simple'
          : state.settings.explainDepth === 'deep'
            ? 'deep'
            : 'simple');
    // Clean up any previous unfinished empty turn so stacked "Thinking..." bubbles never appear
    const msgs = state.popover.messages;
    if (msgs.length >= 2 && msgs[msgs.length - 1].role === 'assistant' && !msgs[msgs.length - 1].content.trim()) {
      msgs.splice(-2, 2);
    }

    state.popover.messages.push({ role: 'user', content: promptText, display: displayLabel || promptText });
    const assistantMsg = { role: 'assistant', content: '', depth };
    state.popover.messages.push(assistantMsg);

    const msgNodes = renderChatThread(ui.popChat, state.popover.messages, {
      onFollowUp: (text) => sendPopoverAiMessage(text, text),
      onGoDeeper: () => {
        const term = state.popover.selectedText;
        sendPopoverAiMessage(buildDeepDivePrompt(term), 'Go deeper', { depth: 'deep' });
      },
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
        const clean = cleanVocabSummary(answerText);
        saveToVocabDeck(trimAtWordBoundary(state.popover.selectedText, 84), clean, '');
      }
    });

    const activeBubble = msgNodes[msgNodes.length - 1];
    state.popover.streaming = true;
    ui.popSendBtn.innerHTML = ICONS.stop;
    ui.popSendBtn.title = 'Stop generating';
    updatePopoverDockButton();

    const retryFn = () => {
      // Remove the failed user+assistant pair and re-send cleanly
      state.popover.messages.splice(-2, 2);
      sendPopoverAiMessage(promptText, displayLabel, { depth });
    };

    function resetSendBtn() {
      state.popover.streaming = false;
      ui.popSendBtn.innerHTML = ICONS.send;
      ui.popSendBtn.title = 'Send';
      updatePopoverDockButton();
    }

    let port;
    try {
      port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
    } catch (err) {
      resetSendBtn();
      renderChatError(
        activeBubble.contentEl,
        'Lean 4 Lens was reloaded in Chrome. Refresh this page once to reconnect.',
        { showReloadBtn: true }
      );
      return;
    }

    state.popover.port = port;
    const streamRenderer = window.LSB_GENUI.createStreamingRenderer(activeBubble.contentEl, activeBubble.callbacks);
    const streamScheduler = window.LSB_GENUI.createStreamScheduler(() => {
      const scroller = ui.popBody || ui.popChat;
      const wasNearBottom = !scroller || (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 90);
      streamRenderer.update(assistantMsg.content);
      if (scroller && wasNearBottom) {
        scroller.scrollTop = scroller.scrollHeight;
      }
    }, 48);
    state.popover.scheduler = streamScheduler;
    let settled = false;

    port.onDisconnect.addListener(() => {
      if (settled) return;
      settled = true;
      streamScheduler.flush();
      state.popover.scheduler = null;
      state.popover.port = null;
      resetSendBtn();
      if (!assistantMsg.content.trim()) {
        const lastErr = chrome.runtime.lastError?.message || '';
        const isInvalidated = /invalidated|receiving end/i.test(lastErr);
        renderChatError(
          activeBubble.contentEl,
          isInvalidated
            ? 'Lean 4 Lens was updated or reloaded. Refresh this tab to reconnect.'
            : `Connection closed before a reply arrived${lastErr ? `: ${lastErr}` : ''}.`,
          isInvalidated ? { showReloadBtn: true } : { onRetry: retryFn }
        );
      } else {
        streamRenderer.finalize(assistantMsg.content);
        activeBubble.actionsEl.style.display = 'flex';
      }
    });

    port.onMessage.addListener((ev) => {
      if (ev.type === 'delta') {
        assistantMsg.content += ev.text;
        streamScheduler.schedule();
      } else if (ev.type === 'done') {
        settled = true;
        streamScheduler.flush();
        state.popover.scheduler = null;
        resetSendBtn();
        if (!assistantMsg.content.trim()) {
          const reason = ev.finishReason === 'content_filter'
            ? 'The provider filtered this response.'
            : 'The model returned an empty response (it may have timed out or been blocked by SERV Guard).';
          renderChatError(activeBubble.contentEl, reason, { onRetry: retryFn, showSettingsBtn: true });
        } else {
          streamRenderer.finalize(assistantMsg.content);
          const scroller = ui.popBody || ui.popChat;
          const wasNearBottom = !scroller || (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 110);
          activeBubble.actionsEl.style.display = 'flex';
          if (scroller && wasNearBottom) {
            scroller.scrollTop = scroller.scrollHeight;
          }
        }
        try { port.disconnect(); } catch (_) {}
        state.popover.port = null;
      } else if (ev.type === 'aborted') {
        settled = true;
        streamScheduler.flush();
        state.popover.scheduler = null;
        resetSendBtn();
        if (!assistantMsg.content.trim()) {
          activeBubble.contentEl.innerHTML = '<div class="lsb-thinking">Stopped.</div>';
        } else {
          streamRenderer.finalize(assistantMsg.content);
          activeBubble.actionsEl.style.display = 'flex';
        }
        try { port.disconnect(); } catch (_) {}
        state.popover.port = null;
      } else if (ev.type === 'error') {
        settled = true;
        streamScheduler.cancel();
        state.popover.scheduler = null;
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
          surface: 'popover',
          depth,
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
        'Lean 4 Lens was reloaded in Chrome. Refresh this page once to reconnect.',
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
    const nodes = [];
    const frag = document.createDocumentFragment();

    for (let i = 0; i < messages.length; i++) {
      const m = messages[i];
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

        // Show 1-click "Go deeper" on quick replies so the user can expand any 2-line answer on demand
        if (handlers.onGoDeeper && m.depth !== 'deep') {
          const deepBtn = document.createElement('button');
          deepBtn.type = 'button';
          deepBtn.className = 'lsb-mini-act';
          deepBtn.title = 'Get a detailed step-by-step walkthrough with examples';
          deepBtn.innerHTML = `${ICONS.layers}<span>Go deeper</span>`;
          deepBtn.addEventListener('click', () => handlers.onGoDeeper());
          actionsEl.appendChild(deepBtn);
        }

        bubble.append(contentEl, actionsEl);
        row.appendChild(bubble);
        frag.appendChild(row);
        nodes.push({ row, contentEl, actionsEl, callbacks });
      }
    }

    container.replaceChildren(frag);
    const scroller = container === ui.popChat && ui.popBody ? ui.popBody : container;
    if (scroller) {
      scroller.scrollTop = scroller.scrollHeight;
      requestAnimationFrame(() => { scroller.scrollTop = scroller.scrollHeight; });
    }
    return nodes;
  }

  // ---------------- Native Chrome Side Panel Bridge ----------------
  function buildPageSnapshot() {
    return {
      title: getPageTitle(),
      url: location.href,
      pageKey: PAGE_KEY,
      excerpt: getPageExcerpt(),
      pins: state.pins,
      highlights: state.highlights,
      strokesCount: state.strokes.length
    };
  }

  let syncPageTimer = null;
  function flushSyncPageToSidePanel() {
    syncPageTimer = null;
    try {
      chrome.runtime.sendMessage({
        type: "LSB_PAGE_SYNC",
        page: buildPageSnapshot()
      }).catch?.(() => {});
    } catch (_) {}
  }

  function syncPageToSidePanel(opts = {}) {
    clearTimeout(syncPageTimer);
    if (opts && opts.immediate) {
      flushSyncPageToSidePanel();
      return;
    }
    syncPageTimer = setTimeout(flushSyncPageToSidePanel, 120);
  }

  function openSidePanel(tab = "ai", action = "focus", code = "") {
    try {
      chrome.runtime.sendMessage({
        type: "LSB_OPEN_SIDEPANEL",
        tab,
        action,
        code,
        page: buildPageSnapshot()
      }).catch?.(() => {});
    } catch (_) {
      showToast("Refresh this page once to reconnect Lean 4 Lens");
    }
  }

  function openDrawer(tab = "ai") {
    openSidePanel(tab, "focus");
  }

  function openSandboxTab() {
    openSidePanel("sandbox", "focus");
  }

  function runInSandbox(rawCode) {
    const snippet = String(rawCode || "").replace(/\r\n/g, "\n").trim();
    if (!snippet) {
      openSidePanel("sandbox", "focus");
      return;
    }
    openSidePanel("sandbox", "run", snippet);
    showToast("Sent to Lean 4 Side Panel");
  }

  function solveInSandbox(rawCode) {
    const snippet = String(rawCode || "").replace(/\r\n/g, "\n").trim();
    if (!snippet) {
      openSidePanel("sandbox", "focus");
      return;
    }
    openSidePanel("sandbox", "solve", snippet);
    showToast("Exercise sent to Lean 4 Sandbox");
  }

  function extractCleanLeanBlockText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll(".lsb-page-code-actions, .lsb-page-run-btn, .tactic-state, .hover-info, .tippy-box").forEach((n) => n.remove());
    return (clone.textContent || "").replace(/\u00a0/g, " ").replace(/\r\n/g, "\n").trim();
  }

  function enhancePageLeanBlocks() {
    const selectors = "code.hl.lean.block, pre.language-lean, pre.lean:not(.lean-output)";
    document.querySelectorAll(selectors).forEach((el) => {
      if (el.dataset.lsbRunWired) return;
      if (el.classList.contains("lean-output")) return;
      if (el.closest(".lean-output, .eval-steps, .tactic-state, .tippy-box")) return;

      const sample = extractCleanLeanBlockText(el);
      if (!sample || sample.length < 3) return;

      const isSorryExercise = Boolean(window.LSB_GENUI?.hasLeanSorry?.(sample));

      el.dataset.lsbRunWired = "1";
      if (getComputedStyle(el).position === "static") {
        el.style.position = "relative";
      }

      const runBtn = document.createElement("button");
      runBtn.type = "button";
      runBtn.className = isSorryExercise ? "lsb-page-run-btn is-solve" : "lsb-page-run-btn";
      runBtn.title = isSorryExercise
        ? "Practice this sorry exercise in Sandbox (jumps cursor to sorry for live ⊢ goal & Tactics/Hints)"
        : "Run in Lean 4 Lens Side Panel (appends cleanly without reloading)";
      runBtn.innerHTML = isSorryExercise ? `${ICONS.sparkles}<span>Solve</span>` : `${ICONS.play}<span>Run</span>`;

      runBtn.addEventListener("mousedown", (e) => e.stopPropagation());
      runBtn.addEventListener("mouseup", (e) => e.stopPropagation());
      runBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const code = extractCleanLeanBlockText(el);
        if (!code) return;
        if (isSorryExercise) solveInSandbox(code);
        else runInSandbox(code);
      });

      el.appendChild(runBtn);
    });
  }

  async function saveToVocabDeck(term, summary, analogy = "") {
    const cleanTerm = String(term || "").trim();
    if (!cleanTerm) return;
    const exists = state.vocab.find((v) => v.term.toLowerCase() === cleanTerm.toLowerCase());
    if (exists) {
      if (summary) exists.summary = summary;
      if (analogy) exists.analogy = analogy;
      showToast(`Updated "${cleanTerm}" in Vocab Deck`);
    } else {
      state.vocab.unshift({
        id: uid("voc"),
        term: cleanTerm,
        summary: summary || "",
        analogy: analogy || "",
        pageTitle: getPageTitle(),
        pageUrl: location.href,
        createdAt: Date.now()
      });
      showToast(`Saved "${cleanTerm}" to Vocab Deck`);
    }
    await saveGlobal("lsb_vocab", state.vocab);
  }

  // ---------------- Global Selection & Keyboard Listeners ----------------
  document.addEventListener("mouseup", (e) => {
    if (state.paused) return;
    if (state.mode !== "read") return;
    if (state.popover.streaming) return;
    if (e.target === uiHost || e.target === pinsHost) return;
    if (e.target?.closest?.(".lsb-page-code-actions, .lsb-page-run-btn")) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (path.includes(uiHost) || path.includes(pinsHost)) return;

    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      const text = extractCleanRangeText(range);
      if (!text || text.length < 1 || text.length > 4000) return;
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;
      openHighlightPopover(text, getSurroundingText(range), range, rect, null);
    }, 15);
  });

  document.addEventListener("mousedown", (e) => {
    if (!state.popover.open || state.popover.minimized) return;
    // Never dismiss while the user is actively using or reading the popover — only × or Esc closes it
    if (state.popover.interacted || state.popover.messages.length > 0 || state.popover.streaming) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (path.includes(uiHost) || path.includes(pinsHost)) return;
    if (e.target?.closest?.("mark.lsb-hl, .lsb-page-run-btn")) return;
    closeHighlightPopover();
  });

  window.addEventListener("keydown", (e) => {
    if (state.paused) return;
    const target = e.composedPath ? e.composedPath()[0] : e.target;
    const isTyping =
      target &&
      (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

    if (e.key === "Escape") {
      if (state.popover.open && !state.popover.minimized) closeHighlightPopover();
      else if (state.mode !== "read") setMode("read");
      return;
    }

    if (isTyping) return;

    if (e.altKey && e.key.toLowerCase() === "d") {
      e.preventDefault();
      setMode(state.mode === "draw" ? "read" : "draw");
    } else if (e.altKey && e.key.toLowerCase() === "n") {
      e.preventDefault();
      setMode(state.mode === "pin" ? "read" : "pin");
      if (state.mode === "pin") showToast("Click anywhere on the page to pin a note");
    } else if (e.altKey && e.key.toLowerCase() === "h") {
      e.preventDefault();
      toggleAnnotationsHidden();
    } else if (e.altKey && e.key.toLowerCase() === "a") {
      e.preventDefault();
      openSidePanel("ai");
    } else if (e.altKey && e.key.toLowerCase() === "r") {
      e.preventDefault();
      openSidePanel("sandbox");
    } else if (e.altKey && e.key.toLowerCase() === "s") {
      e.preventDefault();
      openSidePanel("sandbox");
    } else if (state.mode === "draw" && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) redoStroke();
      else undoStroke();
    } else if (state.mode === "draw" && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      redoStroke();
    }
  });

  window.addEventListener("focus", () => syncPageToSidePanel());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncPageToSidePanel();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.lsb_paused) {
      const nextPaused = Boolean(changes.lsb_paused.newValue);
      if (nextPaused !== state.paused) {
        applyPausedState(nextPaused);
      }
    }
    if (changes.lsb_theme) {
      applyTheme(changes.lsb_theme.newValue || "dark", { skipSave: true });
    }
    if (changes.lsb_settings) {
      state.settings = { ...DEFAULT_SETTINGS, ...(changes.lsb_settings.newValue || {}) };
      applyFontScale(state.settings.fontScale);
    }
    if (changes.lsb_dock_pos) {
      state.dockPos = changes.lsb_dock_pos.newValue && typeof changes.lsb_dock_pos.newValue === "object"
        ? changes.lsb_dock_pos.newValue
        : null;
      applyDockPosition(state.dockPos);
    }
    if (changes.lsb_vocab) {
      state.vocab = Array.isArray(changes.lsb_vocab.newValue) ? changes.lsb_vocab.newValue : [];
    }
    if (changes.lsb_completed) {
      state.completed = changes.lsb_completed.newValue || {};
    }
    if (changes[PAGE_STORAGE_KEY] && changes[PAGE_STORAGE_KEY].newValue === undefined) {
      clearTimeout(savePageTimer);
      savePageTimer = null;
      document.querySelectorAll("mark.lsb-hl").forEach((mark) => {
        const parent = mark.parentNode;
        if (!parent) return;
        while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
        parent.removeChild(mark);
        parent.normalize();
      });
      state.strokes = [];
      state.undoStack = [];
      state.redoStack = [];
      state.pins = [];
      state.highlights = [];
      if (state.popover.open) {
        state.popover.existingHighlightId = null;
        updatePopoverHighlightUi();
      }
      renderAllStrokes();
      renderAllPins();
      updateUndoRedoButtons();
      syncPageToSidePanel();
    }
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (sender?.id && sender.id !== chrome.runtime.id) return;
    if (msg.type === "LSB_PING") {
      sendResponse({
        active: !state.paused,
        paused: state.paused,
        theme: state.theme,
        pinsCount: state.pins.length,
        highlightsCount: state.highlights.length,
        strokesCount: state.strokes.length,
        completedCount: Object.keys(state.completed).length,
        vocabCount: state.vocab.length
      });
      return;
    }
    if (msg.type === "LSB_SET_PAUSED") {
      applyPausedState(Boolean(msg.paused));
      sendResponse({ ok: true, paused: state.paused });
      return;
    }
    if (msg.type === "LSB_SET_THEME") {
      applyTheme(msg.theme);
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "LSB_REQUEST_SYNC") {
      syncPageToSidePanel({ immediate: true });
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "LSB_OPEN_DRAWER") {
      openSidePanel(msg.tab || "ai");
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "LSB_PIN_ANSWER") {
      const aRect = anchorEl.getBoundingClientRect();
      const py = Math.max(16, -aRect.top + 90);
      createPinAt(24, py, String(msg.text || ""), "#38bdf8", true);
      showToast("Pinned answer to page");
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "LSB_SCROLL_TO_PIN") {
      const pin = state.pins.find((p) => p.id === msg.pinId);
      if (pin) {
        if (state.annotationsHidden) toggleAnnotationsHidden(false);
        pin.expanded = true;
        renderAllPins();
        const aRect = anchorEl.getBoundingClientRect();
        window.scrollTo({ top: Math.max(0, window.scrollY + aRect.top + pin.y - 120), behavior: "smooth" });
      }
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "LSB_SCROLL_TO_HL") {
      const mark = anchorEl.querySelector(`mark.lsb-hl[data-lsb-hl-id="${escapeAttrValue(msg.hlId)}"]`);
      if (mark) mark.scrollIntoView({ behavior: "smooth", block: "center" });
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "LSB_REMOVE_HL") {
      removeHighlightById(msg.hlId);
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "LSB_RECOLOR_HL") {
      recolorHighlightById(msg.hlId, msg.color || "mint");
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "LSB_CLEAR_ALL_HL") {
      clearAllHighlightsOnPage();
      showToast("Cleared all highlights on this page");
      sendResponse({ ok: true });
      return;
    }
  });

  // ---------------- Boot ----------------
  (async function init() {
    await loadAllState();
    applyFontScale(state.settings.fontScale);
    renderAllStrokes();
    renderAllPins();
    restoreAllHighlights();
    if (state.paused) {
      applyPausedState(true);
    } else {
      applyTheme(state.theme, { skipSave: true });
      if (state.dockPos) applyDockPosition(state.dockPos);
      enhancePageLeanBlocks();
      updateReadingProgress();
      syncPageToSidePanel();
    }
  })();

  // ---------------- Pitch-Black ChatGPT-Inspired OLED UI Styles ----------------
  function getUiStyles() {
    return `
      :host {
        color-scheme: dark;
        --bg-base: #0b0c0f;
        --bg-panel: #0f1014;
        --bg-surface: #14161b;
        --bg-elevated: #1c1e25;
        --bg-hover: #252832;
        --border: rgba(255, 255, 255, 0.1);
        --border-hover: rgba(255, 255, 255, 0.2);
        --text-1: #ffffff;
        --text-2: #b0b4c0;
        --text-3: #828796;
        --accent: #93c5fd;
        --accent-soft: rgba(147, 197, 253, 0.14);
        --serif: 'LeanLensSerif', 'Newsreader', Georgia, serif;
        --mono: 'LeanLensMono', 'JetBrains Mono', "DejaVu Sans Mono", Consolas, monospace;
        --sans: 'LeanLensSans', 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        --lsb-scale: 1;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }

      :host([data-theme="light"]) {
        color-scheme: light;
        --bg-base: #f8fafc;
        --bg-panel: #ffffff;
        --bg-surface: #ffffff;
        --bg-elevated: #eef2f7;
        --bg-hover: #e2e8f0;
        --border: rgba(15, 23, 42, 0.11);
        --border-hover: rgba(15, 23, 42, 0.22);
        --text-1: #0f172a;
        --text-2: #475569;
        --text-3: #64748b;
        --accent: #1d4ed8;
        --accent-soft: rgba(29, 78, 216, 0.09);
      }

      :host([data-theme="sepia"]) {
        color-scheme: light;
        --bg-base: #f1e8d6;
        --bg-panel: #f8f2e6;
        --bg-surface: #f8f2e6;
        --bg-elevated: #e6dac3;
        --bg-hover: #ddd0b7;
        --border: rgba(54, 41, 24, 0.14);
        --border-hover: rgba(54, 41, 24, 0.26);
        --text-1: #241c12;
        --text-2: #5c4d3b;
        --text-3: #6f5f4b;
        --accent: #1e40af;
        --accent-soft: rgba(30, 64, 175, 0.1);
      }

      * {
        box-sizing: border-box;
        font-family: var(--sans);
      }

      /* Clean modern dark scrollbars (no legacy OS arrows) */
      ::-webkit-scrollbar { width: 9px; height: 8px; }
      ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-corner { background: transparent; }
      ::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.3);
        border: 2px solid transparent;
        background-clip: content-box;
        border-radius: 999px;
      }
      ::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.52); background-clip: content-box; }

      .lsb-capture { position: fixed; inset: 0; pointer-events: none; z-index: 1; touch-action: none; }
      .lsb-capture.active { pointer-events: auto; cursor: crosshair; }
      .lsb-capture.pin-cursor { cursor: cell; }
      .lsb-capture.eraser-cursor { cursor: not-allowed; }

      /* Floating Study Dock (Draggable anywhere on screen) */
      .lsb-dock-wrap {
        position: fixed; right: 18px; bottom: 18px;
        display: flex; align-items: center;
        pointer-events: none; z-index: 20;
      }
      .lsb-dock, .lsb-draw-subbar {
        pointer-events: auto;
        background: rgba(18, 18, 21, 0.96);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.52);
        border-radius: 13px;
        padding: 6px 8px;
        display: flex; align-items: center; gap: 3px;
      }
      .lsb-dock-wrap.is-dragging .lsb-dock {
        border-color: rgba(255, 255, 255, 0.32);
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.7);
      }
      .lsb-dock-drag {
        width: 16px; height: 28px; border-radius: 7px;
        display: inline-flex; align-items: center; justify-content: center;
        color: #71717a; cursor: grab; touch-action: none; user-select: none;
        flex-shrink: 0; margin-right: 1px;
        transition: color 0.14s ease, background 0.14s ease;
      }
      .lsb-dock-drag svg { width: 9px; height: 14px; }
      .lsb-dock-drag:hover { color: #d4d4d8; background: rgba(255, 255, 255, 0.06); }
      .lsb-dock-wrap.is-dragging .lsb-dock-drag { cursor: grabbing; color: #ffffff; }
      .lsb-dock-sep {
        width: 1px; height: 18px; background: rgba(255, 255, 255, 0.11); margin: 0 3px;
      }
      .lsb-draw-subbar {
        position: absolute; bottom: calc(100% + 7px); right: 0;
        padding: 6px 8px; gap: 7px;
        display: none; flex-wrap: nowrap; width: max-content; max-width: 92vw;
      }
      .lsb-dock-wrap.align-left .lsb-draw-subbar { right: auto; left: 0; }
      .lsb-dock-wrap.subbar-below .lsb-draw-subbar { bottom: auto; top: calc(100% + 7px); }
      .lsb-draw-subbar.open { display: flex; }
      .lsb-sub-group {
        display: flex; align-items: center; gap: 3px;
        padding-right: 7px; border-right: 1px solid var(--border);
      }
      .lsb-sub-group:last-child { padding-right: 0; border-right: none; }

      .lsb-dock-btn, .lsb-sub-btn {
        width: 32px; height: 32px; border-radius: 8px; border: 1px solid transparent;
        background: transparent; color: var(--text-2);
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
      }
      .lsb-dock-btn svg { width: 15.5px; height: 15.5px; }
      .lsb-sub-btn { width: 28px; height: 28px; border-radius: 7px; }
      .lsb-sub-btn svg { width: 14.5px; height: 14.5px; }
      .lsb-dock-btn:hover, .lsb-sub-btn:hover { background: rgba(255, 255, 255, 0.08); color: #ffffff; }
      .lsb-dock-btn:active, .lsb-sub-btn:active { transform: scale(0.95); }
      .lsb-dock-btn.active, .lsb-sub-btn.active {
        background: #27272d; color: #ffffff;
        border-color: rgba(255, 255, 255, 0.22);
      }
      .lsb-dock-ai {
        color: #0b0b0c; background: #ffffff; border-color: #ffffff;
      }
      .lsb-dock-ai:hover { background: #e4e4e7; color: #0b0b0c; }
      .lsb-dock-pop-btn {
        display: none; align-items: center; gap: 6px;
        height: 32px; max-width: 140px; padding: 0 10px;
        border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.14);
        background: #202025; color: #e4e4e7;
        font-size: 11.8px; font-weight: 500; font-family: inherit;
        cursor: pointer; white-space: nowrap; overflow: hidden;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
      }
      .lsb-dock-pop-btn.visible { display: inline-flex; }
      .lsb-dock-pop-btn:hover { background: #2a2a31; color: #ffffff; border-color: rgba(255, 255, 255, 0.28); }
      .lsb-dock-pop-btn:active { transform: scale(0.96); }
      .lsb-dock-pop-btn.is-minimized {
        background: #ffffff; color: #0b0b0c; border-color: #ffffff;
      }
      .lsb-dock-pop-btn.is-minimized:hover { background: #e4e4e7; color: #0b0b0c; }
      .lsb-dock-pop-dot {
        width: 5px; height: 5px; border-radius: 50%;
        background: currentColor; opacity: 0.7; flex-shrink: 0;
      }
      .lsb-dock-pop-btn.is-minimized .lsb-dock-pop-dot { background: #16a34a; opacity: 1; }
      .lsb-dock-pop-btn.is-streaming .lsb-dock-pop-dot {
        background: #38bdf8; opacity: 1;
        animation: lsbDotPulse 1.1s ease-in-out infinite;
      }
      .lsb-dock-pop-glyph { font-size: 11px; font-weight: 700; flex-shrink: 0; }
      .lsb-dock-pop-lbl {
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      @keyframes lsbDotPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.35; transform: scale(0.75); }
      }
      .lsb-dock-power { color: #71717a; }
      .lsb-dock-power:hover {
        background: rgba(244, 63, 94, 0.14);
        color: #fda4af;
        border-color: rgba(244, 63, 94, 0.3);
      }
      .lsb-sub-btn:disabled { opacity: 0.3; cursor: not-allowed; }

      .lsb-color-dot {
        width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid rgba(0,0,0,0.55);
        cursor: pointer; padding: 0; transition: transform 0.12s ease; margin: 0 2px;
      }
      .lsb-color-dot:hover { transform: scale(1.16); }
      .lsb-color-dot.active { outline: 1.5px solid var(--text-1); outline-offset: 2px; }

      .lsb-size-btn {
        background: transparent; border: 1px solid var(--border);
        color: var(--text-2); border-radius: 7px; font-size: 11px; font-weight: 600;
        width: 24px; height: 24px; cursor: pointer;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
      }
      .lsb-size-btn:hover { border-color: var(--border-hover); color: var(--text-1); }
      .lsb-size-btn.active {
        background: #ffffff; color: #0b0b0c; border-color: #ffffff;
      }

      /* Highlight Popover */
      .lsb-popover {
        position: fixed; pointer-events: auto; z-index: 30;
        flex-direction: column;
        background: #111113; color: var(--text-1);
        border: 1px solid rgba(255, 255, 255, 0.11);
        border-radius: 14px;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
        overflow: hidden;
      }
      .lsb-pop-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 10px 12px;
        background: #151518;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        cursor: grab; user-select: none;
      }
      .lsb-pop-head:active { cursor: grabbing; }
      .lsb-pop-term-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .lsb-pop-glyph {
        width: 22px; height: 22px; border-radius: 50%;
        background: #202024; border: 1px solid rgba(255, 255, 255, 0.12);
        color: #ffffff; font-size: 12px; font-weight: 600;
        display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .lsb-pop-term {
        font-size: calc(12.5px * var(--lsb-scale, 1)); font-weight: 600; color: var(--text-1);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .lsb-pop-head-actions { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
      .lsb-hl-pill {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 3px 7px 3px 6px; border-radius: 7px;
        background: #141417; border: 1px solid #26262a;
      }
      .lsb-hl-ico {
        display: inline-flex; align-items: center; color: #71717a;
        margin-right: 1px;
      }
      .lsb-hl-ico svg { width: 12px; height: 12px; }
      .lsb-hl-swatch {
        width: 14px; height: 10px; border-radius: 3px;
        border: 1px solid rgba(0,0,0,0.4);
        cursor: pointer; padding: 0; transition: transform 0.12s ease, opacity 0.12s ease;
      }
      .lsb-hl-swatch.yellow { background: #facc15; }
      .lsb-hl-swatch.blue { background: #38bdf8; }
      .lsb-hl-swatch.mint { background: #4ade80; }
      .lsb-hl-swatch:hover { transform: scale(1.16); }
      .lsb-hl-swatch.active { outline: 1.5px solid #ffffff; outline-offset: 1.5px; }

      .lsb-icon-btn {
        background: #1b1b1f;
        color: var(--text-2);
        border: 1px solid rgba(255, 255, 255, 0.085);
        border-radius: 8px; padding: 4.5px 8px; font-size: 11.5px; font-weight: 500;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
      }
      .lsb-icon-btn:hover { background: var(--bg-hover); color: #ffffff; border-color: rgba(255, 255, 255, 0.18); }
      .lsb-icon-btn:active { transform: scale(0.96); }

      .lsb-pop-body {
        padding: 12px 10px 12px 12px; margin-right: 4px;
        overflow-y: auto; flex: 1;
        display: flex; flex-direction: column; gap: 10px;
        contain: layout style;
      }
      .lsb-pop-edge-l, .lsb-pop-edge-r {
        position: absolute; top: 10px; bottom: 14px; width: 4px;
        cursor: col-resize; z-index: 34;
      }
      .lsb-pop-edge-l { left: 0; }
      .lsb-pop-edge-r { right: 0; }
      .lsb-pop-edge-l:hover, .lsb-pop-edge-r:hover { background: rgba(255, 255, 255, 0.2); }
      .lsb-pop-edge-b {
        position: absolute; left: 10px; right: 16px; bottom: -2px; height: 6px;
        cursor: row-resize; z-index: 34;
      }
      .lsb-pop-edge-b:hover { background: rgba(255, 255, 255, 0.2); }
      .lsb-pop-resizer {
        position: absolute; right: 2px; bottom: 2px; width: 14px; height: 14px;
        cursor: nwse-resize; opacity: 0.55; z-index: 35;
        background: linear-gradient(135deg, transparent 50%, var(--text-3) 50%, transparent 60%, var(--text-3) 70%, transparent 80%);
      }
      .lsb-pop-resizer:hover { opacity: 1; }

      .lsb-gloss-card {
        background: var(--bg-surface); border: 1px solid var(--border);
        border-radius: 9px; padding: 10px 12px; font-size: calc(12.8px * var(--lsb-scale, 1)); line-height: 1.58;
      }
      .lsb-gloss-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; gap: 6px; }
      .lsb-gloss-top strong { color: var(--text-1); font-size: calc(13.5px * var(--lsb-scale, 1)); }
      .lsb-gloss-cat {
        font-size: 10.5px; font-weight: 500; color: var(--text-2);
        background: rgba(255,255,255,0.06); border: 1px solid var(--border);
        padding: 1px 7px; border-radius: 5px;
      }
      .lsb-gloss-analogy {
        margin-top: 8px; padding: 7px 9px; border-radius: 7px;
        background: rgba(255,255,255,0.03); border-left: 2px solid var(--accent);
        font-size: calc(12.3px * var(--lsb-scale, 1)); color: var(--text-2);
      }
      .lsb-analogy-lbl {
        display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase;
        letter-spacing: 0.04em; color: var(--accent); margin-right: 6px;
      }
      .lsb-instant-loading, .lsb-instant-hint, .lsb-instant-quote {
        font-size: calc(12.2px * var(--lsb-scale, 1)); color: var(--text-2);
        background: var(--bg-surface); border: 1px solid var(--border);
        border-radius: 8px; padding: 8px 10px; line-height: 1.5;
      }
      .lsb-instant-quote { border-left: 2px solid var(--border-hover); font-style: italic; }

      .lsb-pop-chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .lsb-chip {
        background: #1a1a1e; color: #e4e4e7;
        border: 1px solid rgba(255, 255, 255, 0.085);
        border-radius: 8px; padding: 5.5px 11px; font-size: calc(12px * var(--lsb-scale, 1)); font-weight: 500; cursor: pointer;
        transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
      }
      .lsb-chip:hover {
        background: #25252b; border-color: rgba(255, 255, 255, 0.22); color: #ffffff;
      }
      .lsb-chip:active { transform: scale(0.97); }
      .lsb-chip.lsb-chip-primary {
        background: #ffffff; color: #0b0c0f; border-color: #ffffff; font-weight: 600;
      }
      .lsb-chip.lsb-chip-primary:hover {
        background: #e5e7eb; border-color: #e5e7eb; color: #0b0c0f;
      }
      .lsb-pop-idle-hint {
        display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
        font-size: calc(11.8px * var(--lsb-scale, 1)); color: var(--text-2);
        padding: 4px 2px 2px 2px; line-height: 1.45;
      }
      .lsb-idle-sep { color: var(--text-3); }
      .lsb-idle-action {
        background: none; border: none; padding: 0; margin: 0;
        color: var(--accent); font: inherit; font-weight: 600;
        cursor: pointer; text-decoration: underline; text-underline-offset: 2px;
      }
      .lsb-idle-action:hover { opacity: 0.85; }

      /* Chat Thread */
      .lsb-pop-chat, .lsb-drawer-chat { display: flex; flex-direction: column; gap: 16px; contain: layout style; }
      .lsb-drawer-chat { flex: 1; overflow-y: auto; padding: 12px 14px 16px 14px; min-height: 0; }

      .lsb-msg-user { display: flex; justify-content: flex-end; }
      .lsb-user-bubble {
        background: #212121; color: var(--text-1);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 18px 18px 4px 18px; padding: 9px 14px;
        font-size: calc(13.3px * var(--lsb-scale, 1)); max-width: 84%; line-height: 1.5;
        white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word;
      }
      .lsb-ai-bubble {
        background: transparent;
        border-bottom: 1px solid var(--border);
        padding: 2px 2px 14px 2px;
        font-size: calc(13.5px * var(--lsb-scale, 1)); line-height: 1.66; color: #ededed;
      }
      .lsb-ai-actions {
        display: flex; gap: 6px; margin-top: 10px;
      }
      .lsb-mini-act {
        background: #1b1b1f;
        color: var(--text-2);
        border: 1px solid rgba(255, 255, 255, 0.085);
        border-radius: 999px;
        padding: 4.5px 11px; font-size: 11.5px; font-weight: 500; cursor: pointer;
        display: inline-flex; align-items: center; gap: 5px;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease, transform 0.1s ease;
      }
      .lsb-mini-act:hover { background: var(--bg-hover); color: #ffffff; border-color: var(--border-hover); }
      .lsb-mini-act:active { transform: scale(0.97); }
      .lsb-mini-act.active { background: #ffffff; color: #0b0b0c; border-color: #ffffff; }

      /* Modern Rounded Pill Composer */
      .lsb-pop-foot, .lsb-drawer-form {
        display: flex; padding: 10px 12px 12px 12px;
        background: var(--bg-panel);
      }
      .lsb-pop-foot { border-top: 1px solid var(--border); padding: 9px 10px; }
      .lsb-composer-wrap {
        position: relative; width: 100%;
        display: flex; flex-direction: column; gap: 6px;
      }
      .lsb-sym-hint {
        align-self: flex-start;
        display: inline-flex; align-items: center; gap: 6px;
        background: #18181c; border: 1px solid rgba(255, 255, 255, 0.24);
        border-radius: 8px; padding: 3.5px 9px; font-size: 11.5px; color: #e4e4e7;
        cursor: pointer; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
      }
      .lsb-sym-hint-code { font-family: var(--mono); color: #a1a1aa; }
      .lsb-sym-hint-arr { color: #52525b; }
      .lsb-sym-hint-char { font-family: var(--mono); font-size: 13px; color: #ffffff; font-weight: 600; }
      .lsb-sym-hint-key {
        font-size: 10px; color: #71717a; background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.08); border-radius: 4px; padding: 1px 5px;
      }
      .lsb-sym-palette {
        display: flex; flex-wrap: wrap; gap: 4px;
        padding: 6px; border-radius: 10px;
        background: #141417; border: 1px solid rgba(255, 255, 255, 0.09);
      }
      .lsb-sym-key {
        min-width: 26px; height: 24px; padding: 0 5px; border-radius: 6px;
        background: #1c1c20; color: #e4e4e7; border: 1px solid rgba(255, 255, 255, 0.08);
        font-family: var(--mono); font-size: 12.5px; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
      }
      .lsb-sym-key:hover { background: #ffffff; border-color: #ffffff; color: #0b0b0c; }
      .lsb-sym-toggle {
        width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
        background: transparent; border: 1px solid transparent; color: #a1a1aa;
        font-family: var(--mono); font-size: 14px; font-weight: 500; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
      }
      .lsb-sym-toggle:hover { background: rgba(255,255,255,0.08); color: #ffffff; }
      .lsb-sym-toggle.active { background: #ffffff; border-color: #ffffff; color: #0b0b0c; }
      .lsb-composer-pill {
        display: flex; align-items: flex-end; gap: 6px; width: 100%;
        background: #1a1a1e;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 26px;
        padding: 5px 6px 5px 7px;
        transition: border-color 0.15s ease, background 0.15s ease;
      }
      .lsb-composer-pill:focus-within {
        border-color: rgba(255, 255, 255, 0.28);
        background: #1d1d22;
      }
      .lsb-pop-input, .lsb-drawer-input {
        flex: 1; background: transparent; color: var(--text-1);
        border: none; padding: 6px 2px; margin: 0;
        font-size: calc(13.5px * var(--lsb-scale, 1)); line-height: 1.48;
        height: calc(1.48em + 12px); min-height: 32px; outline: none; min-width: 0;
        resize: none; overflow-y: hidden; max-height: 128px;
        white-space: pre-wrap; overflow-wrap: break-word; word-break: break-word;
      }
      .lsb-pop-input::placeholder, .lsb-drawer-input::placeholder {
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .lsb-composer-actions {
        display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0;
      }
      .lsb-mic-btn {
        width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
        background: transparent; border: 1px solid transparent; color: #a1a1aa;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, transform 0.1s ease;
      }
      .lsb-mic-btn:hover { background: rgba(255, 255, 255, 0.08); color: #ffffff; }
      .lsb-mic-btn:active { transform: scale(0.95); }
      .lsb-mic-btn.is-listening {
        background: rgba(244, 63, 94, 0.22);
        border-color: rgba(251, 113, 133, 0.65);
        color: #fda4af;
        box-shadow: 0 0 0 3px rgba(244, 63, 94, 0.18);
      }
      .lsb-mic-btn.is-listening:hover {
        background: rgba(244, 63, 94, 0.28);
        color: #ffe4e6;
      }
      .lsb-voice-status {
        align-self: flex-start;
        display: inline-flex; align-items: center; gap: 6px;
        font-size: 11.4px; font-weight: 500; color: #fda4af;
        padding: 2px 8px; border-radius: 999px;
        background: rgba(244, 63, 94, 0.1);
        border: 1px solid rgba(251, 113, 133, 0.24);
      }
      .lsb-voice-dot {
        width: 6.5px; height: 6.5px; border-radius: 50%; background: #fb7185; flex-shrink: 0;
        animation: lsb-voice-pulse 1.2s ease-in-out infinite;
      }
      @keyframes lsb-voice-pulse {
        0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 rgba(251, 113, 133, 0.55); }
        50% { opacity: 0.7; transform: scale(0.92); box-shadow: 0 0 0 4px rgba(251, 113, 133, 0); }
      }
      .lsb-search-input {
        flex: 1; background: var(--bg-surface); color: var(--text-1);
        border: 1px solid var(--border-hover); border-radius: 999px;
        padding: 7px 13px; font-size: 12.8px; outline: none;
        transition: border-color 0.14s ease;
      }
      .lsb-search-input:focus { border-color: rgba(255, 255, 255, 0.35); }
      .lsb-pop-input::placeholder, .lsb-drawer-input::placeholder, .lsb-search-input::placeholder { color: var(--text-3); }
      .lsb-send-btn {
        background: #ffffff; color: #0b0b0c; border: none;
        border-radius: 50%; width: 32px; height: 32px;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; flex-shrink: 0;
        transition: background 0.14s ease, transform 0.1s ease;
      }
      .lsb-send-btn:hover { background: #e4e4e7; }
      .lsb-send-btn:active { transform: scale(0.95); }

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
      .lsb-md-p { margin: 0 0 13px 0; line-height: 1.68; }
      .lsb-md-p:last-child { margin-bottom: 0; }
      .lsb-md.lsb-stream-chunk + .lsb-md.lsb-stream-chunk { margin-top: 13px; }
      .lsb-md-h { margin: 20px 0 9px 0; color: var(--text-1); font-size: calc(14.8px * var(--lsb-scale, 1)); font-weight: 600; letter-spacing: -0.01em; }
      .lsb-md-h:first-child { margin-top: 0; }
      .lsb-md-hr { border: none; border-top: 1px solid var(--border); margin: 16px 0; }
      .lsb-md-list { margin: 4px 0 13px 0; padding-left: 18px; }
      .lsb-md-list li { margin-bottom: 5px; line-height: 1.62; }
      .lsb-md-quote {
        margin: 12px 0 14px 0; padding: 9px 14px; border-left: 2px solid rgba(255, 255, 255, 0.45);
        background: rgba(255, 255, 255, 0.03); border-radius: 0 8px 8px 0; color: #f4f4f5; line-height: 1.62;
      }
      .lsb-table-wrap {
        margin: 12px 0; overflow-x: auto;
        border: 1px solid var(--border-hover); border-radius: 9px; background: #0d0d0f;
      }
      .lsb-md-table {
        width: 100%; border-collapse: collapse; font-size: calc(12.5px * var(--lsb-scale, 1)); text-align: left;
      }
      .lsb-md-table th {
        padding: 8px 11px; font-weight: 600; color: var(--text-1);
        background: #161619; border-bottom: 1px solid var(--border-hover);
      }
      .lsb-md-table td {
        padding: 7px 11px; color: #e4e4e7; border-bottom: 1px solid var(--border);
      }
      .lsb-md-table tbody tr:last-child td { border-bottom: none; }
      .lsb-inline-code {
        font-family: var(--mono);
        background: rgba(255,255,255,0.055); color: #9cdcfe;
        border: 1px solid rgba(255,255,255,0.06);
        padding: 1px 5px; border-radius: 4px; font-size: 0.89em;
      }

      /* VS Code Dark+ Code Editor Card */
      .lsb-code-card {
        margin: 14px 0; border-radius: 10px; overflow: hidden;
        background: #1e1e1e; border: 1px solid #2e2e32;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
        contain: layout style;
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
        font-family: var(--mono); font-size: calc(13.5px * var(--lsb-scale, 1)); line-height: 1.58;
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
        user-select: none; flex-shrink: 0; font-size: calc(12.5px * var(--lsb-scale, 1)); line-height: 1.58;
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
      .lsb-genui-title { font-weight: 600; font-size: calc(13px * var(--lsb-scale, 1)); color: var(--text-1); }
      .lsb-genui-sub { font-size: calc(12.2px * var(--lsb-scale, 1)); color: var(--text-2); margin-bottom: 9px; line-height: 1.5; }

      .lsb-genui-options { display: flex; flex-wrap: wrap; gap: 6px; }
      .lsb-genui-opt-btn {
        background: var(--bg-panel); color: var(--text-1); border: 1px solid var(--border-hover);
        border-radius: 7px; padding: 6px 11px; font-size: calc(12.2px * var(--lsb-scale, 1)); font-weight: 500; cursor: pointer;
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
        background: #ffffff; color: #0b0b0c; border: none;
        border-radius: 999px; padding: 6.5px 14px;
        font-size: 12px; font-weight: 600; letter-spacing: -0.01em; cursor: pointer;
        transition: background 0.14s ease, transform 0.1s ease;
      }
      .lsb-genui-primary-btn:hover:not(:disabled) { background: #e4e4e7; }
      .lsb-genui-primary-btn:active:not(:disabled) { transform: scale(0.98); }
      .lsb-genui-primary-btn:disabled { opacity: 0.4; cursor: not-allowed; }
      .lsb-genui-mini-btn {
        background: #1c1c20; color: #e4e4e7; border: 1px solid rgba(255, 255, 255, 0.09);
        border-radius: 8px; padding: 5px 11px; font-size: 11.8px; font-weight: 500; cursor: pointer;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
      }
      .lsb-genui-mini-btn:hover:not(:disabled) { color: #ffffff; background: #26262c; border-color: rgba(255, 255, 255, 0.18); }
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
      .lsb-genui-note { font-size: calc(12px * var(--lsb-scale, 1)); color: var(--text-2); margin-top: 6px; line-height: 1.5; }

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
        background: #ffffff; color: #0b0b0c; border-color: #ffffff;
      }

      .lsb-genui-step-label {
        display: flex; align-items: center; gap: 8px;
        font-weight: 600; color: var(--text-1); font-size: calc(13.8px * var(--lsb-scale, 1)); margin-bottom: 8px;
      }
      .lsb-step-num {
        width: 20px; height: 20px; border-radius: 5px;
        background: #232328; color: #ffffff; border: 1px solid rgba(255, 255, 255, 0.1);
        font-family: var(--mono); font-size: 11px; font-weight: 600;
        display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .lsb-genui-step-explain {
        font-size: calc(13.5px * var(--lsb-scale, 1)); color: #e4e4e7; margin-top: 8px; line-height: 1.68;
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

      .lsb-math-line {
        margin: 8px 0; padding: 9px 12px; text-align: center;
        background: #141414; border: 1px solid var(--border); border-radius: 8px;
        font-family: var(--mono); font-size: calc(13.5px * var(--lsb-scale, 1)); color: var(--text-1); letter-spacing: 0.01em;
      }

      /* Quiz */
      .lsb-quiz-code-wrap { margin-bottom: 8px; }
      .lsb-quiz-code-wrap .lsb-code-card { margin: 0; }
      .lsb-genui-quiz-list { display: flex; flex-direction: column; gap: 6px; }
      .lsb-genui-quiz-opt {
        text-align: left; background: var(--bg-panel); color: var(--text-1);
        border: 1px solid var(--border-hover); border-radius: 7px; padding: 8px 11px;
        font-size: calc(12.8px * var(--lsb-scale, 1)); cursor: pointer; transition: border-color 0.12s ease, background 0.12s ease;
      }
      .lsb-genui-quiz-opt:hover { border-color: rgba(255,255,255,0.34); background: var(--bg-hover); }
      .lsb-genui-quiz-opt.selected {
        border-color: rgba(255, 255, 255, 0.55);
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff; font-weight: 500;
      }
      .lsb-genui-quiz-opt.correct { background: rgba(34,197,94,0.14); border-color: #22c55e; color: #dcfce7; }
      .lsb-genui-quiz-opt.wrong { background: rgba(244,63,94,0.14); border-color: #f43f5e; color: #ffe4e6; }
      .lsb-genui-quiz-actions { margin-top: 9px; display: flex; align-items: center; gap: 8px; }
      .lsb-genui-quiz-feedback { margin-top: 9px; font-size: calc(12.5px * var(--lsb-scale, 1)); line-height: 1.55; }
      .lsb-genui-quiz-follow { margin-top: 9px; display: flex; flex-wrap: wrap; gap: 6px; }
      .lsb-quiz-ok { color: #86efac; }
      .lsb-quiz-no { color: #fda4af; }

      /* Diagram */
      .lsb-genui-nodes { display: flex; gap: 6px; align-items: stretch; }
      .lsb-genui-nodes.vertical { flex-direction: column; }
      .lsb-genui-nodes.horizontal { flex-direction: row; flex-wrap: wrap; align-items: center; }
      .lsb-genui-node {
        background: var(--bg-panel); border: 1px solid var(--border-hover); border-radius: 8px;
        padding: 9px 11px; flex: 1; min-width: 110px;
      }
      .lsb-genui-node-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: calc(12.5px * var(--lsb-scale, 1)); font-family: var(--mono); }
      .lsb-genui-node-badge {
        font-size: 10.5px; font-family: var(--mono); background: rgba(255,255,255,0.08); color: var(--text-2);
        padding: 1px 6px; border-radius: 4px; flex-shrink: 0;
      }
      .lsb-genui-node-body { margin-top: 5px; font-size: calc(12.3px * var(--lsb-scale, 1)); color: #d4d4d8; line-height: 1.45; }
      .lsb-genui-arrow { text-align: center; color: var(--text-3); font-weight: 700; font-size: 13px; }
      .lsb-genui-diagram-caption {
        margin-top: 9px; padding-top: 8px; border-top: 1px solid var(--border);
        text-align: center; font-family: var(--mono); font-size: calc(12px * var(--lsb-scale, 1)); color: var(--text-2);
      }

      /* Hint Ladder Widget */
      .lsb-hint-list { display: flex; flex-direction: column; gap: 7px; }
      .lsb-hint-item {
        background: #101015; border: 1px solid rgba(255, 255, 255, 0.085);
        border-radius: 9px; padding: 9px 11px;
        transition: border-color 0.14s ease, background 0.14s ease;
      }
      .lsb-hint-item.locked { cursor: pointer; opacity: 0.72; }
      .lsb-hint-item.locked:hover { opacity: 1; border-color: rgba(255, 255, 255, 0.24); background: #17171b; }
      .lsb-hint-item-head { display: flex; align-items: center; gap: 8px; }
      .lsb-hint-label { font-size: calc(12.6px * var(--lsb-scale, 1)); font-weight: 600; color: var(--text-1); flex: 1; }
      .lsb-hint-lock-tag {
        font-size: 10.5px; color: #71717a; background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.08); border-radius: 999px; padding: 1.5px 7px;
      }
      .lsb-hint-body { margin-top: 7px; font-size: calc(12.8px * var(--lsb-scale, 1)); color: #d4d4d8; line-height: 1.6; }
      .lsb-hint-body .lsb-md-p { margin: 0 0 6px 0; }
      .lsb-hint-body .lsb-md-p:last-child { margin-bottom: 0; }
      .lsb-hint-controls { display: flex; align-items: center; gap: 8px; margin-top: 10px; }

      /* Tactic Coach Widget */
      .lsb-tactic-goal {
        margin: 0 0 9px 0; padding: 7px 10px; border-radius: 8px;
        background: #0a0a0c; border: 1px solid rgba(255, 255, 255, 0.085);
        font-family: var(--mono); font-size: calc(11.8px * var(--lsb-scale, 1)); line-height: 1.48;
        color: #e4e4e7; white-space: pre-wrap; overflow-x: auto;
      }
      .lsb-tactic-list { display: flex; flex-direction: column; gap: 7px; }
      .lsb-tactic-row {
        background: #101016; border: 1px solid rgba(255, 255, 255, 0.085);
        border-radius: 9px; padding: 8px 10px;
        display: flex; flex-direction: column; gap: 5px;
      }
      .lsb-tactic-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
      .lsb-tactic-code {
        font-family: var(--mono); font-size: calc(12.2px * var(--lsb-scale, 1)); line-height: 1.45;
        color: #e4e4e7; background: #181820; border: 1px solid rgba(255, 255, 255, 0.07);
        border-radius: 6px; padding: 3px 7px; min-width: 0; overflow-wrap: anywhere;
      }
      .lsb-tactic-code.is-multiline { white-space: pre-wrap; display: block; flex: 1; }
      .lsb-tactic-why { font-size: calc(12px * var(--lsb-scale, 1)); color: var(--text-2); line-height: 1.5; }

      .lsb-thinking { display: flex; align-items: center; gap: 8px; color: var(--text-3); font-size: 12.5px; }
      .lsb-spinner {
        width: 14px; height: 14px; border-radius: 50%;
        border: 2px solid rgba(255,255,255,0.14); border-top-color: var(--text-1);
        animation: lsb-spin 0.7s linear infinite; display: inline-block;
      }
      @keyframes lsb-spin { to { transform: rotate(360deg); } }
      .lsb-err-box {
        background: rgba(244,63,94,0.1); border: 1px solid rgba(244,63,94,0.35);
        color: #fecdd3; border-radius: 8px; padding: 9px 11px; font-size: calc(12.2px * var(--lsb-scale, 1)); line-height: 1.5;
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

      /* Monograph Typography & Light / Sepia Deck + Popover Surfaces */
      .lsb-pop-term,
      .lsb-pop-glyph,
      .lsb-dock-pop-glyph,
      .lsb-md h1,
      .lsb-md h2,
      .lsb-md h3 {
        font-family: var(--serif);
      }
      .lsb-pop-term { font-size: calc(15.5px * var(--lsb-scale, 1)); font-weight: 600; letter-spacing: -0.015em; }

      :host([data-theme="light"]) .lsb-dock,
      :host([data-theme="light"]) .lsb-draw-subbar,
      :host([data-theme="sepia"]) .lsb-dock,
      :host([data-theme="sepia"]) .lsb-draw-subbar {
        background: var(--bg-panel);
        border-color: var(--border-hover);
        box-shadow: 0 12px 30px rgba(15, 23, 42, 0.14);
      }
      :host([data-theme="light"]) .lsb-dock-sep,
      :host([data-theme="sepia"]) .lsb-dock-sep {
        background: var(--border);
      }
      :host([data-theme="light"]) .lsb-dock-btn:hover,
      :host([data-theme="light"]) .lsb-sub-btn:hover,
      :host([data-theme="sepia"]) .lsb-dock-btn:hover,
      :host([data-theme="sepia"]) .lsb-sub-btn:hover {
        background: var(--bg-elevated);
        color: var(--text-1);
      }
      :host([data-theme="light"]) .lsb-dock-btn.active,
      :host([data-theme="light"]) .lsb-sub-btn.active,
      :host([data-theme="sepia"]) .lsb-dock-btn.active,
      :host([data-theme="sepia"]) .lsb-sub-btn.active {
        background: var(--bg-elevated);
        color: var(--text-1);
        border-color: var(--border-hover);
      }
      :host([data-theme="light"]) .lsb-dock-ai,
      :host([data-theme="sepia"]) .lsb-dock-ai,
      :host([data-theme="light"]) .lsb-dock-pop-btn.is-minimized,
      :host([data-theme="sepia"]) .lsb-dock-pop-btn.is-minimized {
        background: var(--text-1);
        color: var(--bg-panel);
        border-color: var(--text-1);
      }
      :host([data-theme="light"]) .lsb-dock-pop-btn,
      :host([data-theme="sepia"]) .lsb-dock-pop-btn {
        background: var(--bg-elevated);
        color: var(--text-1);
        border-color: var(--border-hover);
      }
      :host([data-theme="light"]) .lsb-popover,
      :host([data-theme="sepia"]) .lsb-popover {
        background: var(--bg-panel);
        border-color: var(--border-hover);
        box-shadow: 0 20px 48px rgba(15, 23, 42, 0.18);
        color: var(--text-1);
      }
      :host([data-theme="light"]) .lsb-pop-head,
      :host([data-theme="sepia"]) .lsb-pop-head,
      :host([data-theme="light"]) .lsb-pop-foot,
      :host([data-theme="sepia"]) .lsb-pop-foot {
        background: var(--bg-panel);
        border-color: var(--border);
      }
      :host([data-theme="light"]) .lsb-pop-glyph,
      :host([data-theme="sepia"]) .lsb-pop-glyph {
        background: var(--text-1);
        color: var(--bg-panel);
        border-color: var(--text-1);
      }
      :host([data-theme="light"]) .lsb-icon-btn,
      :host([data-theme="sepia"]) .lsb-icon-btn,
      :host([data-theme="light"]) .lsb-chip:not(.lsb-chip-primary),
      :host([data-theme="sepia"]) .lsb-chip:not(.lsb-chip-primary),
      :host([data-theme="light"]) .lsb-composer-pill,
      :host([data-theme="sepia"]) .lsb-composer-pill {
        background: var(--bg-elevated);
        color: var(--text-1);
        border-color: var(--border);
      }
      :host([data-theme="light"]) .lsb-chip.lsb-chip-primary,
      :host([data-theme="sepia"]) .lsb-chip.lsb-chip-primary {
        background: var(--text-1);
        color: var(--bg-panel);
        border-color: var(--text-1);
      }
      :host([data-theme="light"]) .lsb-chip.lsb-chip-primary:hover,
      :host([data-theme="sepia"]) .lsb-chip.lsb-chip-primary:hover {
        opacity: 0.88;
      }
      :host([data-theme="light"]) .lsb-icon-btn:hover,
      :host([data-theme="sepia"]) .lsb-icon-btn:hover,
      :host([data-theme="light"]) .lsb-chip:hover,
      :host([data-theme="sepia"]) .lsb-chip:hover {
        background: var(--bg-hover);
        color: var(--text-1);
        border-color: var(--border-hover);
      }
      :host([data-theme="light"]) .lsb-pop-ai-bubble,
      :host([data-theme="sepia"]) .lsb-pop-ai-bubble,
      :host([data-theme="light"]) .lsb-md,
      :host([data-theme="sepia"]) .lsb-md {
        color: var(--text-1);
      }
      :host([data-theme="light"]) .lsb-pop-user-bubble,
      :host([data-theme="sepia"]) .lsb-pop-user-bubble {
        background: var(--bg-elevated);
        color: var(--text-1);
        border-color: var(--border);
      }
      :host([data-theme="light"]) .lsb-pop-send,
      :host([data-theme="sepia"]) .lsb-pop-send {
        background: var(--text-1);
        color: var(--bg-panel);
      }
      :host([data-theme="light"]) .lsb-toast,
      :host([data-theme="sepia"]) .lsb-toast {
        background: var(--text-1);
        color: var(--bg-panel);
        border-color: var(--text-1);
        box-shadow: 0 12px 28px rgba(15, 23, 42, 0.2);
      }
    `;
  }
})();
