/* ==========================================================================
   Lean Lens — Interactive Study Board, Sticky Notes, Persistent Highlights,
   and Inline Multi-Turn GenUI AI Tutor (Shadow DOM isolated).
   ========================================================================== */
(function () {
  'use strict';

  if (window.__LSB_LOADED__) return;
  window.__LSB_LOADED__ = true;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PAGE_KEY = location.origin + location.pathname.replace(/\/+$/, '');
  const PAGE_STORAGE_KEY = `lsb_page:${PAGE_KEY}`;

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
    { id: 'chalk', hex: '#f8fafc', label: 'Chalk' }
  ];

  const DEFAULT_SETTINGS = {
    provider: 'openserv',
    baseUrl: 'https://inference-api.openserv.ai/v1',
    model: 'gpt-5.4-mini',
    apiKey: '',
    analogyLanguages: 'Go, TypeScript, Solidity',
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
    drawerTab: 'ai', // 'ai' | 'vocab' | 'notes' | 'settings'
    settings: { ...DEFAULT_SETTINGS },
    strokes: [],
    undoStack: [],
    redoStack: [],
    pins: [],
    highlights: [],
    vocab: [],
    completed: {},
    // Active selection popover state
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
    // Slide-out drawer Page AI Tutor chat state
    drawerChat: {
      messages: [],
      streaming: false,
      port: null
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
    return raw.slice(0, 2600);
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

  // ---------------- Storage Persistence ----------------
  let savePageTimer = null;
  function scheduleSavePageData() {
    clearTimeout(savePageTimer);
    savePageTimer = setTimeout(() => {
      chrome.storage.local.set({
        [PAGE_STORAGE_KEY]: {
          strokes: state.strokes,
          pins: state.pins,
          highlights: state.highlights
        }
      });
    }, 220);
  }

  async function saveGlobal(key, value) {
    await chrome.storage.local.set({ [key]: value });
  }

  async function loadAllState() {
    const data = await chrome.storage.local.get([
      'lsb_theme',
      'lsb_settings',
      'lsb_vocab',
      'lsb_completed',
      PAGE_STORAGE_KEY
    ]);
    state.theme = data.lsb_theme || 'dark';
    state.settings = { ...DEFAULT_SETTINGS, ...(data.lsb_settings || {}) };
    state.vocab = Array.isArray(data.lsb_vocab) ? data.lsb_vocab : [];
    state.completed = data.lsb_completed && typeof data.lsb_completed === 'object' ? data.lsb_completed : {};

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
      const icons = { dark: '🌙', sepia: '📜', light: '☀️' };
      const labels = { dark: 'Dark', sepia: 'Sepia', light: 'Light' };
      ui.themeBtn.textContent = icons[theme] || '🌙';
      ui.themeBtn.title = `Theme: ${labels[theme] || theme} (click to switch)`;
    }
    saveGlobal('lsb_theme', theme);
  }

  // ---------------- DOM Mounts (Anchor + Shadow Roots) ----------------
  const anchorEl = getContentAnchor();

  // 1. Top reading progress bar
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
  window.addEventListener('resize', updateReadingProgress, { passive: true });

  // 2. Vector SVG board anchored inside prose container
  const svgLayer = document.createElementNS(SVG_NS, 'svg');
  svgLayer.id = 'lsb-svg-layer';
  anchorEl.appendChild(svgLayer);

  // 3. Sticky Note Pins layer anchored inside prose container (with its own Shadow DOM!)
  const pinsHost = document.createElement('div');
  pinsHost.id = 'lsb-pins-layer';
  const pinsShadow = pinsHost.attachShadow({ mode: 'open' });
  anchorEl.appendChild(pinsHost);

  const pinsStyle = document.createElement('style');
  pinsStyle.textContent = `
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .pin-wrap { position: absolute; pointer-events: auto; z-index: 50; }
    .pin-dot {
      width: 28px; height: 28px; border-radius: 50% 50% 50% 4px;
      border: 2px solid rgba(15, 20, 30, 0.85);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      transform: translate(-4px, -24px);
      transition: transform 0.14s ease, box-shadow 0.14s ease;
      user-select: none;
    }
    .pin-dot:hover { transform: translate(-4px, -26px) scale(1.1); box-shadow: 0 6px 16px rgba(0,0,0,0.55); }
    .pin-card {
      position: absolute; top: 8px; left: 0;
      width: 270px; border-radius: 10px;
      background: #151d2e; color: #e2e8f0;
      border: 1px solid #334155;
      box-shadow: 0 14px 36px rgba(0,0,0,0.55);
      overflow: hidden; z-index: 60;
    }
    .pin-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 6px 8px; cursor: grab; user-select: none;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .pin-head:active { cursor: grabbing; }
    .pin-colors { display: flex; gap: 5px; align-items: center; }
    .pin-swatch {
      width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid rgba(0,0,0,0.45);
      cursor: pointer; padding: 0;
    }
    .pin-swatch.active { outline: 2px solid #fff; outline-offset: 1px; }
    .pin-actions { display: flex; gap: 4px; }
    .pin-btn {
      background: transparent; border: none; color: #cbd5e1; cursor: pointer;
      width: 22px; height: 22px; border-radius: 5px; font-size: 13px;
      display: flex; align-items: center; justify-content: center;
    }
    .pin-btn:hover { background: rgba(255,255,255,0.12); color: #fff; }
    .pin-textarea {
      width: 100%; min-height: 92px; max-height: 240px; resize: vertical;
      background: transparent; color: #e2e8f0; border: none; outline: none;
      padding: 8px 10px; font-size: 12.5px; line-height: 1.48;
    }
    .pin-textarea::placeholder { color: #64748b; }
  `;
  pinsShadow.appendChild(pinsStyle);
  const pinsContainer = document.createElement('div');
  pinsShadow.appendChild(pinsContainer);

  // 4. Main Floating UI Shadow Host (Dock, Draw Capture, Popover, Slide-out Drawer, Toast)
  const uiHost = document.createElement('div');
  uiHost.id = 'lsb-shadow-host';
  uiHost.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483645;';
  const shadow = uiHost.attachShadow({ mode: 'open' });
  document.documentElement.appendChild(uiHost);

  const uiStyle = document.createElement('style');
  uiStyle.textContent = getUiStyles();
  shadow.appendChild(uiStyle);

  // Capture overlay (only pointer-events:auto during Draw or Pin mode!)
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
      if (stroke.tool === 'highlighter') {
        path.setAttribute('stroke-opacity', '0.34');
      }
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
      const headLen = Math.max(10, stroke.width * 3.6);
      const a1 = angle - Math.PI / 6;
      const a2 = angle + Math.PI / 6;
      const p1x = x2 - headLen * Math.cos(a1);
      const p1y = y2 - headLen * Math.sin(a1);
      const p2x = x2 - headLen * Math.cos(a2);
      const p2y = y2 - headLen * Math.sin(a2);

      const poly = document.createElementNS(SVG_NS, 'polygon');
      poly.setAttribute(
        'points',
        `${x2.toFixed(1)},${y2.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`
      );
      poly.setAttribute('fill', stroke.color);
      g.appendChild(poly);
      return g;
    }

    if (stroke.tool === 'box') {
      const rect = document.createElementNS(SVG_NS, 'rect');
      const rx = Math.min(stroke.x1, stroke.x2);
      const ry = Math.min(stroke.y1, stroke.y2);
      const rw = Math.abs(stroke.x2 - stroke.x1);
      const rh = Math.abs(stroke.y2 - stroke.y1);
      rect.setAttribute('x', rx.toFixed(1));
      rect.setAttribute('y', ry.toFixed(1));
      rect.setAttribute('width', rw.toFixed(1));
      rect.setAttribute('height', rh.toFixed(1));
      rect.setAttribute('rx', '6');
      rect.setAttribute('stroke', stroke.color);
      rect.setAttribute('stroke-width', String(stroke.width));
      rect.setAttribute('fill', stroke.color);
      rect.setAttribute('fill-opacity', '0.07');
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
        if (distToSegment(px, py, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) <= r) {
          return true;
        }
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
      const onEdge =
        distToSegment(px, py, minX, minY, maxX, minY) <= radius ||
        distToSegment(px, py, maxX, minY, maxX, maxY) <= radius ||
        distToSegment(px, py, maxX, maxY, minX, maxY) <= radius ||
        distToSegment(px, py, minX, maxY, minX, minY) <= radius;
      return onEdge;
    }
    return false;
  }

  // Pointer capture for Draw & Pin modes
  let activeDraft = null;
  let activeDraftEl = null;
  let isErasing = false;
  let erasedInGesture = false;

  function toAnchorCoords(e) {
    const rect = anchorEl.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  captureLayer.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const pt = toAnchorCoords(e);

    if (state.mode === 'pin') {
      createPinAt(pt.x, pt.y, '', '#facc15', true);
      setMode('read');
      showToast('Sticky note pinned!');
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
      dot.textContent = '📌';
      dot.title = pin.text ? pin.text.slice(0, 80) : 'Click to open sticky note';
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
        card.style.borderTop = `3px solid ${pin.color || '#facc15'}`;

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
        delBtn.textContent = '×';
        delBtn.title = 'Delete sticky note';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          state.pins = state.pins.filter((p) => p.id !== pin.id);
          renderAllPins();
          scheduleSavePageData();
          if (state.drawerOpen && state.drawerTab === 'notes') renderNotesTab();
        });

        actions.appendChild(collapseBtn);
        actions.appendChild(delBtn);
        head.appendChild(swatches);
        head.appendChild(actions);

        // Drag sticky note by its header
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
        ta.placeholder = 'Write your study note here...';
        ta.value = pin.text || '';
        ta.addEventListener('input', () => {
          pin.text = ta.value;
          scheduleSavePageData();
        });
        ta.addEventListener('keydown', (e) => e.stopPropagation());

        card.appendChild(head);
        card.appendChild(ta);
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

    // Gather prefix/suffix context for resilient re-anchoring across reloads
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
      // Fallback via text search if selection crossed complex inline tags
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
    if (matchPos === -1) {
      matchPos = full.indexOf(hl.quote);
    }
    if (matchPos === -1) return false;

    const matchEnd = matchPos + hl.quote.length;
    // Wrap intersecting segments inside each text node safely (works across inline elements!)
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

  // Click an existing highlight to inspect, recolor, ask AI, or delete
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
    ui.hideBtn.textContent = state.annotationsHidden ? '🙈' : '👁️';
    ui.hideBtn.title = state.annotationsHidden ? 'Show ink & sticky notes (Alt+H)' : 'Hide ink & sticky notes (Alt+H)';
  }

  // ---------------- Build Floating Study Dock ----------------
  function buildFloatingDock() {
    const dockWrap = document.createElement('div');
    dockWrap.className = 'lsb-dock-wrap';

    // Draw sub-toolbar (appears above dock when Draw Mode is active)
    const subbar = document.createElement('div');
    subbar.className = 'lsb-draw-subbar';

    const tools = [
      { id: 'pen', icon: '✏️', tip: 'Color Pen' },
      { id: 'highlighter', icon: '🖍️', tip: 'Highlighter' },
      { id: 'arrow', icon: '↗️', tip: 'Straight Arrow' },
      { id: 'box', icon: '⬜', tip: 'Box / Frame' },
      { id: 'eraser', icon: '🧹', tip: 'Stroke Eraser' }
    ];

    const toolGroup = document.createElement('div');
    toolGroup.className = 'lsb-sub-group';
    const toolButtons = {};
    for (const t of tools) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lsb-sub-btn' + (state.tool === t.id ? ' active' : '');
      b.textContent = t.icon;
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

    // Colors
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

    // Stroke sizes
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

    // Undo / Redo / Clear
    const actionGroup = document.createElement('div');
    actionGroup.className = 'lsb-sub-group';

    ui.undoBtn = document.createElement('button');
    ui.undoBtn.type = 'button';
    ui.undoBtn.className = 'lsb-sub-btn';
    ui.undoBtn.textContent = '↩️';
    ui.undoBtn.title = 'Undo (Ctrl+Z)';
    ui.undoBtn.disabled = true;
    ui.undoBtn.addEventListener('click', undoStroke);

    ui.redoBtn = document.createElement('button');
    ui.redoBtn.type = 'button';
    ui.redoBtn.className = 'lsb-sub-btn';
    ui.redoBtn.textContent = '↪️';
    ui.redoBtn.title = 'Redo (Ctrl+Y)';
    ui.redoBtn.disabled = true;
    ui.redoBtn.addEventListener('click', redoStroke);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'lsb-sub-btn';
    clearBtn.textContent = '🗑️';
    clearBtn.title = 'Clear drawings on this page (undoable)';
    clearBtn.addEventListener('click', () => {
      if (!state.strokes.length) return;
      pushUndoSnapshot();
      state.strokes = [];
      renderAllStrokes();
      scheduleSavePageData();
      showToast('Page ink cleared (Ctrl+Z to undo)');
    });

    actionGroup.appendChild(ui.undoBtn);
    actionGroup.appendChild(ui.redoBtn);
    actionGroup.appendChild(clearBtn);
    subbar.appendChild(actionGroup);

    // Main compact pill dock
    const dock = document.createElement('div');
    dock.className = 'lsb-dock';

    ui.themeBtn = document.createElement('button');
    ui.themeBtn.type = 'button';
    ui.themeBtn.className = 'lsb-dock-btn';
    ui.themeBtn.textContent = '🌙';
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
    ui.drawBtn.textContent = '✏️';
    ui.drawBtn.title = 'Toggle Color Pen Board (Alt+D)';
    ui.drawBtn.addEventListener('click', () => setMode(state.mode === 'draw' ? 'read' : 'draw'));

    ui.pinBtn = document.createElement('button');
    ui.pinBtn.type = 'button';
    ui.pinBtn.className = 'lsb-dock-btn';
    ui.pinBtn.textContent = '📌';
    ui.pinBtn.title = 'Drop Sticky Note Pin (Alt+N)';
    ui.pinBtn.addEventListener('click', () => {
      const next = state.mode === 'pin' ? 'read' : 'pin';
      setMode(next);
      if (next === 'pin') showToast('Click anywhere on the page to drop a Sticky Note');
    });

    ui.hideBtn = document.createElement('button');
    ui.hideBtn.type = 'button';
    ui.hideBtn.className = 'lsb-dock-btn';
    ui.hideBtn.textContent = '👁️';
    ui.hideBtn.title = 'Hide / Show ink & sticky notes (Alt+H)';
    ui.hideBtn.addEventListener('click', () => toggleAnnotationsHidden());

    const aiDockBtn = document.createElement('button');
    aiDockBtn.type = 'button';
    aiDockBtn.className = 'lsb-dock-btn lsb-dock-ai';
    aiDockBtn.textContent = '✨';
    aiDockBtn.title = 'Open AI GenUI Tutor (Alt+A)';
    aiDockBtn.addEventListener('click', () => openDrawer('ai'));

    const drawerBtn = document.createElement('button');
    drawerBtn.type = 'button';
    drawerBtn.className = 'lsb-dock-btn';
    drawerBtn.textContent = '📚';
    drawerBtn.title = 'Open Study Drawer & Settings (Alt+S)';
    drawerBtn.addEventListener('click', () => {
      if (state.drawerOpen) closeDrawer();
      else openDrawer(state.drawerTab);
    });

    dock.append(ui.themeBtn, ui.drawBtn, ui.pinBtn, ui.hideBtn, aiDockBtn, drawerBtn);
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
          <span class="lsb-pop-badge">∀ Lean Lens</span>
          <span class="lsb-pop-term"></span>
        </div>
        <div class="lsb-pop-head-actions">
          <button type="button" class="lsb-hl-dot yellow" data-hl-color="yellow" title="Highlight Yellow (Key Idea)"></button>
          <button type="button" class="lsb-hl-dot coral" data-hl-color="coral" title="Highlight Coral (Confused / Revisit)"></button>
          <button type="button" class="lsb-hl-dot mint" data-hl-color="mint" title="Highlight Mint (Got It!)"></button>
          <button type="button" class="lsb-icon-btn lsb-pop-del-hl" title="Remove Highlight" style="display:none">🗑️</button>
          <button type="button" class="lsb-icon-btn lsb-pop-save" title="Save word to Vocab Deck">+ Deck</button>
          <button type="button" class="lsb-icon-btn lsb-pop-close" title="Close (Esc)">×</button>
        </div>
      </div>
      <div class="lsb-pop-body">
        <div class="lsb-pop-instant"></div>
        <div class="lsb-pop-chips">
          <button type="button" class="lsb-chip" data-prompt="explain">✨ Explain clearly</button>
          <button type="button" class="lsb-chip" data-prompt="analogy">🔄 Go / TS / Sol analogy</button>
          <button type="button" class="lsb-chip" data-prompt="trace">👣 Trace step-by-step</button>
          <button type="button" class="lsb-chip" data-prompt="simpler">🧒 Explain simpler</button>
        </div>
        <div class="lsb-pop-chat"></div>
      </div>
      <form class="lsb-pop-foot">
        <input type="text" class="lsb-pop-input" placeholder="Ask anything about this (follow-ups supported)..." />
        <button type="submit" class="lsb-send-btn">Ask</button>
      </form>
      <div class="lsb-pop-links">
        <a class="lsb-ext-link lsb-link-lean" target="_blank" rel="noopener">Lean Docs ↗</a>
        <a class="lsb-ext-link lsb-link-google" target="_blank" rel="noopener">Google ↗</a>
        <button type="button" class="lsb-ext-btn lsb-pop-open-settings">⚙️ AI Settings</button>
      </div>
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
    ui.popLinkLean = pop.querySelector('.lsb-link-lean');
    ui.popLinkGoogle = pop.querySelector('.lsb-link-google');

    // Drag popover by its header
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

    pop.querySelector('.lsb-pop-close').addEventListener('click', closeHighlightPopover);
    pop.querySelector('.lsb-pop-open-settings').addEventListener('click', () => openDrawer('settings'));

    // Highlight color buttons
    pop.querySelectorAll('.lsb-hl-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const color = btn.dataset.hlColor;
        if (state.popover.existingHighlightId) {
          recolorHighlightById(state.popover.existingHighlightId, color);
          showToast('Highlight color updated');
        } else if (state.popover.range) {
          const hl = applyHighlightToRange(state.popover.range, color);
          if (hl) {
            state.popover.existingHighlightId = hl.id;
            ui.popDelHl.style.display = 'inline-flex';
            window.getSelection()?.removeAllRanges();
            showToast('Text highlighted & saved!');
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

    // Save to vocab deck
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

    // Quick AI chips
    pop.querySelectorAll('.lsb-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const kind = chip.dataset.prompt;
        const term = state.popover.selectedText;
        const langs = state.settings.analogyLanguages || 'Go, TypeScript, Solidity';
        const prompts = {
          explain: `Explain "${term}" as clearly as possible in the context of this paragraph. Include a short example and an interactive prompt_input asking if anything still feels fuzzy.`,
          analogy: `Explain "${term}" by comparing Lean 4 side-by-side with ${langs}. Use a \`compare\` GenUI card!`,
          trace: `Trace "${term}" step by step using a \`stepper\` GenUI card so I can click through each step.`,
          simpler: `Explain "${term}" even more simply — plain everyday English, zero jargon, and a tiny 2-line example.`
        };
        sendPopoverAiMessage(prompts[kind] || prompts.explain, chip.textContent.trim());
      });
    });

    // Follow-up form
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

    ui.popTerm.textContent = selectedText.length > 42 ? selectedText.slice(0, 39) + '...' : selectedText;
    ui.popDelHl.style.display = existingHighlightId ? 'inline-flex' : 'none';
    ui.popChat.textContent = '';
    ui.popInput.value = '';
    ui.popSendBtn.textContent = 'Ask';

    ui.popLinkLean.href = `https://lean-lang.org/doc/reference/latest/?q=${encodeURIComponent(selectedText)}`;
    ui.popLinkGoogle.href = `https://www.google.com/search?q=${encodeURIComponent(`lean 4 ${selectedText}`)}`;

    // Position cleanly within viewport
    const popW = Math.min(430, window.innerWidth - 20);
    ui.popover.style.width = `${popW}px`;
    ui.popover.style.display = 'flex';

    let left = rect.left + rect.width / 2 - popW / 2;
    left = Math.max(10, Math.min(window.innerWidth - popW - 10, left));
    let top = rect.bottom + 10;
    if (top + 360 > window.innerHeight && rect.top > 240) {
      top = Math.max(12, rect.top - 320);
    } else if (top + 220 > window.innerHeight) {
      top = Math.max(12, window.innerHeight - 360);
    }
    ui.popover.style.left = `${Math.round(left)}px`;
    ui.popover.style.top = `${Math.round(top)}px`;

    // Instant Layer 1: Offline Lean 4 / FP Glossary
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
            ui.popInstant.innerHTML = `<div class="lsb-instant-hint">Click <strong>✨ Explain clearly</strong> or type a question below for an instant AI explanation in context.</div>`;
          }
        });
      } else {
        ui.popInstant.innerHTML = `<div class="lsb-instant-hint">Snippet selected — click <strong>✨ Explain clearly</strong>, <strong>👣 Trace step-by-step</strong>, or ask any question below.</div>`;
      }
    }

    // Optional Auto-explain on highlight
    if (state.settings.autoExplainOnSelect && (state.settings.apiKey || /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(state.settings.baseUrl))) {
      sendPopoverAiMessage(
        `Explain "${selectedText}" as clearly as possible in the context of this paragraph.`,
        '✨ Auto-explain'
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
    container.innerHTML = `
      <div class="lsb-gloss-card">
        <div class="lsb-gloss-top">
          <strong>${esc(g.term)}</strong>
          <span class="lsb-gloss-cat">${esc(g.category)} · Offline Glossary</span>
        </div>
        <div class="lsb-gloss-sum">${window.LSB_GENUI.renderMarkdownHtml(g.summary)}</div>
        ${g.analogy ? `<div class="lsb-gloss-analogy"><strong>Go / TS / Sol analogy:</strong> ${window.LSB_GENUI.renderMarkdownHtml(g.analogy)}</div>` : ''}
        ${g.example ? `<pre class="lsb-code-block"><code>${esc(g.example)}</code></pre>` : ''}
      </div>
    `;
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

  // ---------------- Streaming AI Chat (Shared for Popover & Drawer) ----------------
  function abortPopoverStream() {
    if (state.popover.port) {
      try { state.popover.port.postMessage({ type: 'abort' }); } catch (_) {}
      try { state.popover.port.disconnect(); } catch (_) {}
      state.popover.port = null;
    }
    state.popover.streaming = false;
    if (ui.popSendBtn) ui.popSendBtn.textContent = 'Ask';
  }

  function sendPopoverAiMessage(promptText, displayLabel) {
    abortPopoverStream();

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
        showToast('Pinned AI answer to page!');
      },
      onSaveAnswer: (answerText) => {
        const clean = answerText.replace(/```genui[\s\S]*?```/g, '').trim().slice(0, 460);
        saveToVocabDeck(state.popover.selectedText.slice(0, 120), clean, '');
      }
    });

    const activeBubble = msgNodes[msgNodes.length - 1];
    state.popover.streaming = true;
    ui.popSendBtn.textContent = 'Stop';

    const port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
    state.popover.port = port;

    port.onMessage.addListener((ev) => {
      if (ev.type === 'delta') {
        assistantMsg.content += ev.text;
        window.LSB_GENUI.renderMessageInto(activeBubble.contentEl, assistantMsg.content, activeBubble.callbacks);
        ui.popChat.scrollTop = ui.popChat.scrollHeight;
      } else if (ev.type === 'done' || ev.type === 'aborted') {
        state.popover.streaming = false;
        ui.popSendBtn.textContent = 'Ask';
        activeBubble.actionsEl.style.display = 'flex';
        try { port.disconnect(); } catch (_) {}
        state.popover.port = null;
      } else if (ev.type === 'error') {
        state.popover.streaming = false;
        ui.popSendBtn.textContent = 'Ask';
        renderChatError(activeBubble.contentEl, ev.message, ev.code === 'NO_API_KEY');
        try { port.disconnect(); } catch (_) {}
        state.popover.port = null;
      }
    });

    port.postMessage({
      type: 'chat',
      messages: state.popover.messages
        .slice(0, -1)
        .map((m) => ({ role: m.role, content: m.content })),
      pageContext: {
        title: getPageTitle(),
        url: location.href,
        selectedText: state.popover.selectedText,
        surroundingText: state.popover.surroundingText
      }
    });
  }

  function renderChatError(el, message, showSettingsBtn) {
    el.textContent = '';
    const box = document.createElement('div');
    box.className = 'lsb-err-box';
    box.textContent = message;
    if (showSettingsBtn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lsb-genui-primary-btn';
      btn.style.marginTop = '8px';
      btn.textContent = 'Open AI Settings ⚙️';
      btn.addEventListener('click', () => openDrawer('settings'));
      box.appendChild(document.createElement('br'));
      box.appendChild(btn);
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
            showToast('Code copied!');
          }
        };

        if (m.content) {
          window.LSB_GENUI.renderMessageInto(contentEl, m.content, callbacks);
        } else {
          contentEl.innerHTML = '<div class="lsb-thinking"><span class="lsb-spinner"></span> Thinking clearly...</div>';
        }

        const actionsEl = document.createElement('div');
        actionsEl.className = 'lsb-ai-actions';
        actionsEl.style.display = m.content ? 'flex' : 'none';

        const pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = 'lsb-mini-act';
        pinBtn.textContent = '📌 Pin to Page';
        pinBtn.addEventListener('click', () => handlers.onPinAnswer(m.content));

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'lsb-mini-act';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', () => {
          copyToClipboard(m.content.replace(/```genui[\s\S]*?```/g, '').trim());
          showToast('Answer copied!');
        });

        actionsEl.append(pinBtn, copyBtn);

        if (handlers.onSaveAnswer) {
          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.className = 'lsb-mini-act';
          saveBtn.textContent = '+ Vocab Deck';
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

  // ---------------- Build Slide-Out Study Drawer (4 Tabs) ----------------
  function buildStudyDrawer() {
    const drawer = document.createElement('aside');
    drawer.className = 'lsb-drawer';

    drawer.innerHTML = `
      <div class="lsb-drawer-head">
        <div class="lsb-drawer-brand">
          <span class="lsb-brand-glyph">∀</span>
          <div>
            <div class="lsb-brand-title">Lean Lens</div>
            <div class="lsb-brand-sub">Study Board &amp; GenUI Tutor</div>
          </div>
        </div>
        <button type="button" class="lsb-icon-btn lsb-drawer-close" title="Close (Esc)">×</button>
      </div>
      <div class="lsb-drawer-tabs">
        <button type="button" class="lsb-dtab active" data-tab="ai">✨ Tutor</button>
        <button type="button" class="lsb-dtab" data-tab="vocab">📚 Vocab</button>
        <button type="button" class="lsb-dtab" data-tab="notes">📝 Notes</button>
        <button type="button" class="lsb-dtab" data-tab="settings">⚙️ Setup</button>
      </div>
      <div class="lsb-drawer-body">
        <!-- Tab 1: Page AI Tutor -->
        <div class="lsb-pane active" data-pane="ai">
          <div class="lsb-pane-toolbar">
            <span class="lsb-pane-hint">Ask anything about <strong>this chapter</strong></span>
            <button type="button" class="lsb-mini-act lsb-drawer-clear-chat">New Chat</button>
          </div>
          <div class="lsb-drawer-starters">
            <button type="button" class="lsb-chip" data-starter="summary">📖 Break down this chapter simply</button>
            <button type="button" class="lsb-chip" data-starter="compare">🔄 Compare this page with Go &amp; TS</button>
            <button type="button" class="lsb-chip" data-starter="quiz">🎯 Quiz me on this page</button>
          </div>
          <div class="lsb-drawer-chat"></div>
          <form class="lsb-drawer-form">
            <input type="text" class="lsb-drawer-input" placeholder="Ask your tutor anything..." />
            <button type="submit" class="lsb-send-btn lsb-drawer-send">Send</button>
          </form>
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
              <span>Mark this chapter complete ✅</span>
            </label>
            <div class="lsb-progress-meta"></div>
          </div>
          <div class="lsb-pane-toolbar">
            <span class="lsb-pane-hint">Sticky Notes &amp; Highlights on this page</span>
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
              <input type="text" class="lsb-set-langs" placeholder="Go, TypeScript, Solidity" />
            </label>

            <label class="lsb-check-row">
              <input type="checkbox" class="lsb-set-genui" />
              <span>Enable GenUI interactive widgets (quizzes, steppers, compare cards, input prompts)</span>
            </label>

            <label class="lsb-check-row">
              <input type="checkbox" class="lsb-set-auto" />
              <span>Auto-explain immediately when highlighting text</span>
            </label>

            <label class="lsb-field">
              <span>Extra Tutor Instructions <small>(optional)</small></span>
              <textarea class="lsb-set-custom" rows="3" placeholder="e.g. Always show a Go example first, keep answers concise..."></textarea>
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
    ui.drawerChat = drawer.querySelector('.lsb-drawer-chat');
    ui.drawerInput = drawer.querySelector('.lsb-drawer-input');
    ui.drawerSendBtn = drawer.querySelector('.lsb-drawer-send');
    ui.vocabList = drawer.querySelector('.lsb-vocab-list');
    ui.vocabSearch = drawer.querySelector('.lsb-vocab-search');
    ui.notesList = drawer.querySelector('.lsb-notes-list');
    ui.completeCb = drawer.querySelector('.lsb-complete-cb');
    ui.progressMeta = drawer.querySelector('.lsb-progress-meta');

    drawer.querySelector('.lsb-drawer-close').addEventListener('click', closeDrawer);
    drawer.querySelectorAll('.lsb-dtab').forEach((tab) => {
      tab.addEventListener('click', () => switchDrawerTab(tab.dataset.tab));
    });

    // Tab 1: Drawer AI chat events
    drawer.querySelector('.lsb-drawer-clear-chat').addEventListener('click', () => {
      abortDrawerStream();
      state.drawerChat.messages = [];
      ui.drawerChat.textContent = '';
      showToast('Started a fresh chat');
    });

    drawer.querySelectorAll('.lsb-drawer-starters .lsb-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const k = chip.dataset.starter;
        const langs = state.settings.analogyLanguages || 'Go, TypeScript, Solidity';
        const prompts = {
          summary: `Break down the main ideas of this chapter ("${getPageTitle()}") slowly and clearly in plain English. Then include a \`prompt_input\` widget asking which part I want to zoom into first.`,
          compare: `Take the main Lean 4 concept on this page ("${getPageTitle()}") and compare it with ${langs} using a \`compare\` GenUI widget.`,
          quiz: `Give me 1 short, practical \`quiz\` GenUI widget testing whether I understood "${getPageTitle()}".`
        };
        sendDrawerAiMessage(prompts[k], chip.textContent.trim());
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

    // Tab 2: Vocab events
    ui.vocabSearch.addEventListener('input', renderVocabTab);
    ui.vocabSearch.addEventListener('keydown', (e) => e.stopPropagation());
    drawer.querySelector('.lsb-export-vocab').addEventListener('click', exportVocabMarkdown);

    // Tab 3: Notes & Chapter Complete events
    ui.completeCb.addEventListener('change', async () => {
      if (ui.completeCb.checked) {
        state.completed[PAGE_KEY] = { title: getPageTitle(), url: location.href, completedAt: Date.now() };
        showToast('Chapter marked complete! ✅');
      } else {
        delete state.completed[PAGE_KEY];
      }
      await saveGlobal('lsb_completed', state.completed);
      renderNotesTab();
    });
    drawer.querySelector('.lsb-export-notes').addEventListener('click', exportPageNotesMarkdown);

    // Tab 4: Settings events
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
      showToast('Settings saved locally!');
      ui.connStatus.textContent = '✓ Saved locally in Chrome storage.';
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
      analogyLanguages: ui.setLangs.value.trim() || 'Go, TypeScript, Solidity',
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
    lbl.textContent = 'Quick pick:';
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
    ui.setLangs.value = state.settings.analogyLanguages || 'Go, TypeScript, Solidity';
    ui.setGenui.checked = state.settings.enableGenUI !== false;
    ui.setAuto.checked = Boolean(state.settings.autoExplainOnSelect);
    ui.setCustom.value = state.settings.customInstructions || '';
    renderQuickModelChips(ui.setProvider.value);
  }

  function openDrawer(tab = 'ai') {
    state.drawerOpen = true;
    ui.drawer.classList.add('open');
    switchDrawerTab(tab);
  }

  function closeDrawer() {
    state.drawerOpen = false;
    ui.drawer.classList.remove('open');
  }

  function switchDrawerTab(tab) {
    state.drawerTab = tab;
    ui.drawer.querySelectorAll('.lsb-dtab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    ui.drawer.querySelectorAll('.lsb-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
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
    if (ui.drawerSendBtn) ui.drawerSendBtn.textContent = 'Send';
  }

  function sendDrawerAiMessage(promptText, displayLabel) {
    abortDrawerStream();
    state.drawerChat.messages.push({ role: 'user', content: promptText, display: displayLabel || promptText });
    const assistantMsg = { role: 'assistant', content: '' };
    state.drawerChat.messages.push(assistantMsg);

    const nodes = renderChatThread(ui.drawerChat, state.drawerChat.messages, {
      onFollowUp: (val) => sendDrawerAiMessage(val, val),
      onPinAnswer: (answerText) => {
        const aRect = anchorEl.getBoundingClientRect();
        const py = Math.max(16, -aRect.top + 90);
        const clean = answerText.replace(/```genui[\s\S]*?```/g, '').trim();
        createPinAt(24, py, clean, '#38bdf8', true);
        showToast('Pinned AI answer to current scroll position!');
      }
    });

    const activeBubble = nodes[nodes.length - 1];
    state.drawerChat.streaming = true;
    ui.drawerSendBtn.textContent = 'Stop';

    const port = chrome.runtime.connect({ name: 'lsb-ai-stream' });
    state.drawerChat.port = port;

    port.onMessage.addListener((ev) => {
      if (ev.type === 'delta') {
        assistantMsg.content += ev.text;
        window.LSB_GENUI.renderMessageInto(activeBubble.contentEl, assistantMsg.content, activeBubble.callbacks);
        ui.drawerChat.scrollTop = ui.drawerChat.scrollHeight;
      } else if (ev.type === 'done' || ev.type === 'aborted') {
        state.drawerChat.streaming = false;
        ui.drawerSendBtn.textContent = 'Send';
        activeBubble.actionsEl.style.display = 'flex';
        try { port.disconnect(); } catch (_) {}
        state.drawerChat.port = null;
      } else if (ev.type === 'error') {
        state.drawerChat.streaming = false;
        ui.drawerSendBtn.textContent = 'Send';
        renderChatError(activeBubble.contentEl, ev.message, ev.code === 'NO_API_KEY');
        try { port.disconnect(); } catch (_) {}
        state.drawerChat.port = null;
      }
    });

    port.postMessage({
      type: 'chat',
      messages: state.drawerChat.messages
        .slice(0, -1)
        .map((m) => ({ role: m.role, content: m.content })),
      pageContext: {
        title: getPageTitle(),
        url: location.href,
        surroundingText: getPageExcerpt()
      }
    });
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
      showToast(`Saved "${cleanTerm}" to Vocab Deck 📚`);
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
      ui.vocabList.innerHTML = `<div class="lsb-empty">No saved terms yet.<br/>Highlight any unfamiliar word on the page and click <strong>+ Deck</strong>!</div>`;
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
      del.textContent = '×';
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
    ui.progressMeta.textContent = `${totalDone} chapter${totalDone === 1 ? '' : 's'} marked complete · ${state.strokes.length} ink strokes on this page`;

    ui.notesList.textContent = '';

    if (!state.pins.length && !state.highlights.length) {
      ui.notesList.innerHTML = `<div class="lsb-empty">No sticky notes or text highlights on this page yet.<br/>Press <strong>Alt+N</strong> to pin a note, or highlight text to mark it!</div>`;
      return;
    }

    for (const pin of state.pins) {
      const card = document.createElement('div');
      card.className = 'lsb-item-card clickable';
      card.style.borderLeft = `3px solid ${pin.color || '#facc15'}`;
      card.innerHTML = `<div class="lsb-item-head"><strong>📌 Sticky Note</strong></div>`;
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
    const hlLabels = { yellow: 'Key Idea', coral: 'Revisit / Confused', mint: 'Mastered' };
    for (const hl of state.highlights) {
      const card = document.createElement('div');
      card.className = 'lsb-item-card clickable';
      card.style.borderLeft = `3px solid ${hlColors[hl.color] || '#facc15'}`;

      const head = document.createElement('div');
      head.className = 'lsb-item-head';
      const lbl = document.createElement('strong');
      lbl.textContent = `🖍️ ${hlLabels[hl.color] || 'Highlight'}`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'lsb-icon-btn';
      del.textContent = '×';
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
      for (const h of state.highlights) {
        lines.push(`- [${h.color}] "${h.quote}"`);
      }
      lines.push('');
    }
    if (state.pins.length) {
      lines.push('## Sticky Notes', '');
      for (const p of state.pins) {
        lines.push(`- ${p.text.replace(/\n/g, '\n  ')}`);
      }
      lines.push('');
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'notes';
    downloadMarkdown(`lean-lens-${slug}.md`, lines.join('\n'));
    showToast('Exported page notes (.md)');
  }

  // ---------------- Global Selection & Keyboard Listeners ----------------
  document.addEventListener('mouseup', (e) => {
    if (state.mode !== 'read') return;
    // Ignore clicks inside our own shadow hosts
    if (e.target === uiHost || e.target === pinsHost) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (path.includes(uiHost) || path.includes(pinsHost)) return;

    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
      const text = sel.toString().replace(/\s+/g, ' ').trim();
      if (!text || text.length < 1 || text.length > 600) return;
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;
      openHighlightPopover(text, getSurroundingText(range), range, rect, null);
    }, 15);
  });

  // Close popover when clicking outside on the page (without selecting new text)
  document.addEventListener('mousedown', (e) => {
    if (!state.popover.open) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (path.includes(uiHost) || path.includes(pinsHost)) return;
    if (e.target?.closest?.('mark.lsb-hl')) return;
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

  // Listen for theme/open commands from the toolbar popup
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
      openDrawer(msg.tab || 'ai');
      sendResponse({ ok: true });
      return;
    }
  });

  // ---------------- Boot ----------------
  (async function init() {
    await loadAllState();
    applyTheme(state.theme);
    renderAllStrokes();
    renderAllPins();
    restoreAllHighlights();
    updateReadingProgress();
  })();

  // ---------------- Shadow DOM CSS ----------------
  function getUiStyles() {
    return `
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif; }

      .lsb-capture {
        position: fixed; inset: 0; pointer-events: none; z-index: 1;
        touch-action: none;
      }
      .lsb-capture.active { pointer-events: auto; cursor: crosshair; }
      .lsb-capture.pin-cursor { cursor: cell; }
      .lsb-capture.eraser-cursor { cursor: not-allowed; }

      /* Floating Dock */
      .lsb-dock-wrap {
        position: fixed; right: 18px; bottom: 18px;
        display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
        pointer-events: none; z-index: 20;
      }
      .lsb-dock, .lsb-draw-subbar {
        pointer-events: auto;
        background: rgba(15, 21, 34, 0.94);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(148, 163, 184, 0.22);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.48);
        border-radius: 999px;
        padding: 5px 7px;
        display: flex; align-items: center; gap: 4px;
      }
      .lsb-draw-subbar {
        border-radius: 14px; padding: 6px 8px; gap: 8px;
        display: none; flex-wrap: wrap; max-width: 92vw;
      }
      .lsb-draw-subbar.open { display: flex; }
      .lsb-sub-group {
        display: flex; align-items: center; gap: 4px;
        padding-right: 8px; border-right: 1px solid rgba(148, 163, 184, 0.18);
      }
      .lsb-sub-group:last-child { padding-right: 0; border-right: none; }

      .lsb-dock-btn, .lsb-sub-btn {
        width: 36px; height: 36px; border-radius: 50%; border: none;
        background: transparent; color: #e2e8f0; font-size: 16px;
        cursor: pointer; display: flex; align-items: center; justify-content: center;
        transition: background 0.14s ease, transform 0.12s ease;
      }
      .lsb-sub-btn { width: 30px; height: 30px; border-radius: 8px; font-size: 14px; }
      .lsb-dock-btn:hover, .lsb-sub-btn:hover { background: rgba(148, 163, 184, 0.18); }
      .lsb-dock-btn.active, .lsb-sub-btn.active {
        background: rgba(56, 189, 248, 0.24);
        box-shadow: inset 0 0 0 1.5px #38bdf8;
      }
      .lsb-dock-ai {
        background: linear-gradient(135deg, rgba(56,189,248,0.28), rgba(167,139,250,0.32));
        box-shadow: inset 0 0 0 1px rgba(167,139,250,0.5);
      }
      .lsb-sub-btn:disabled { opacity: 0.35; cursor: not-allowed; }

      .lsb-color-dot {
        width: 18px; height: 18px; border-radius: 50%; border: 2px solid rgba(0,0,0,0.5);
        cursor: pointer; padding: 0; transition: transform 0.12s ease;
      }
      .lsb-color-dot:hover { transform: scale(1.15); }
      .lsb-color-dot.active { outline: 2px solid #fff; outline-offset: 2px; }

      .lsb-size-btn {
        background: transparent; border: 1px solid rgba(148,163,184,0.25);
        color: #cbd5e1; border-radius: 6px; font-size: 11px; font-weight: 600;
        width: 24px; height: 24px; cursor: pointer;
      }
      .lsb-size-btn.active { background: #38bdf8; color: #0b1120; border-color: #38bdf8; }

      /* Highlight Lookup + Inline Multi-Turn AI Popover */
      .lsb-popover {
        position: fixed; pointer-events: auto; z-index: 30;
        flex-direction: column; max-height: 74vh;
        background: #111827; color: #e2e8f0;
        border: 1px solid rgba(148, 163, 184, 0.26);
        border-radius: 14px;
        box-shadow: 0 20px 55px rgba(0, 0, 0, 0.65);
        overflow: hidden;
      }
      .lsb-pop-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; background: #161f33;
        border-bottom: 1px solid rgba(148, 163, 184, 0.16);
        cursor: grab; user-select: none;
      }
      .lsb-pop-head:active { cursor: grabbing; }
      .lsb-pop-term-wrap { display: flex; align-items: center; gap: 7px; min-width: 0; }
      .lsb-pop-badge {
        font-size: 10px; font-weight: 700; letter-spacing: 0.03em;
        background: rgba(56, 189, 248, 0.18); color: #7dd3fc;
        padding: 2px 6px; border-radius: 999px; white-space: nowrap;
      }
      .lsb-pop-term {
        font-size: 13px; font-weight: 600; color: #f8fafc;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .lsb-pop-head-actions { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
      .lsb-hl-dot {
        width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid rgba(0,0,0,0.45);
        cursor: pointer; padding: 0;
      }
      .lsb-hl-dot.yellow { background: #facc15; }
      .lsb-hl-dot.coral { background: #fb7185; }
      .lsb-hl-dot.mint { background: #4ade80; }
      .lsb-hl-dot:hover { transform: scale(1.18); }

      .lsb-icon-btn {
        background: rgba(148,163,184,0.12); color: #cbd5e1;
        border: 1px solid rgba(148,163,184,0.18);
        border-radius: 6px; padding: 3px 7px; font-size: 11.5px; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .lsb-icon-btn:hover { background: rgba(148,163,184,0.24); color: #fff; }

      .lsb-pop-body {
        padding: 10px 12px; overflow-y: auto; flex: 1;
        display: flex; flex-direction: column; gap: 10px;
      }
      .lsb-gloss-card {
        background: #182236; border: 1px solid rgba(125,211,252,0.22);
        border-radius: 10px; padding: 9px 11px; font-size: 12.5px; line-height: 1.5;
      }
      .lsb-gloss-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; gap: 6px; }
      .lsb-gloss-cat { font-size: 10.5px; color: #7dd3fc; background: rgba(56,189,248,0.12); padding: 2px 7px; border-radius: 999px; }
      .lsb-gloss-analogy {
        margin-top: 6px; padding: 6px 8px; border-radius: 7px;
        background: rgba(167,139,250,0.1); border-left: 2.5px solid #a78bfa;
        font-size: 12px;
      }
      .lsb-instant-loading, .lsb-instant-hint {
        font-size: 12px; color: #94a3b8;
        background: rgba(30,41,59,0.55); border-radius: 8px; padding: 7px 10px;
      }

      .lsb-pop-chips, .lsb-drawer-starters { display: flex; flex-wrap: wrap; gap: 6px; }
      .lsb-chip {
        background: rgba(56,189,248,0.11); color: #bae6fd;
        border: 1px solid rgba(56,189,248,0.28);
        border-radius: 999px; padding: 4px 10px; font-size: 11.5px; cursor: pointer;
        transition: background 0.14s ease;
      }
      .lsb-chip:hover { background: rgba(56,189,248,0.24); color: #fff; }

      .lsb-pop-chat, .lsb-drawer-chat {
        display: flex; flex-direction: column; gap: 10px;
      }
      .lsb-drawer-chat { flex: 1; overflow-y: auto; padding-right: 2px; }

      .lsb-msg-user { display: flex; justify-content: flex-end; }
      .lsb-user-bubble {
        background: #1d4ed8; color: #f8fafc;
        border-radius: 12px 12px 3px 12px; padding: 7px 11px;
        font-size: 12.5px; max-width: 88%; line-height: 1.45;
      }
      .lsb-ai-bubble {
        background: #172033; border: 1px solid rgba(148,163,184,0.18);
        border-radius: 12px 12px 12px 3px; padding: 10px 12px;
        font-size: 12.8px; line-height: 1.55; color: #e2e8f0;
      }
      .lsb-ai-actions {
        display: flex; gap: 6px; margin-top: 8px; padding-top: 7px;
        border-top: 1px solid rgba(148,163,184,0.12);
      }
      .lsb-mini-act {
        background: rgba(148,163,184,0.12); color: #cbd5e1;
        border: 1px solid rgba(148,163,184,0.2); border-radius: 6px;
        padding: 3px 8px; font-size: 11px; cursor: pointer;
      }
      .lsb-mini-act:hover { background: rgba(56,189,248,0.2); color: #fff; border-color: rgba(56,189,248,0.45); }

      .lsb-pop-foot, .lsb-drawer-form {
        display: flex; gap: 6px; padding: 8px 10px;
        background: #141c2d; border-top: 1px solid rgba(148,163,184,0.16);
      }
      .lsb-pop-input, .lsb-drawer-input, .lsb-search-input {
        flex: 1; background: #0d1320; color: #f8fafc;
        border: 1px solid #334155; border-radius: 8px;
        padding: 7px 10px; font-size: 12.5px; outline: none;
      }
      .lsb-pop-input:focus, .lsb-drawer-input:focus, .lsb-search-input:focus { border-color: #38bdf8; }
      .lsb-send-btn {
        background: linear-gradient(135deg, #38bdf8, #818cf8);
        color: #0b1120; font-weight: 700; border: none;
        border-radius: 8px; padding: 0 13px; font-size: 12.5px; cursor: pointer;
      }
      .lsb-send-btn:hover { filter: brightness(1.08); }

      .lsb-pop-links {
        display: flex; align-items: center; justify-content: space-between;
        padding: 5px 12px; background: #0e1422; font-size: 11px;
        border-top: 1px solid rgba(148,163,184,0.1);
      }
      .lsb-ext-link, .lsb-ext-btn {
        color: #94a3b8; text-decoration: none; background: none; border: none;
        cursor: pointer; font-size: 11px; padding: 2px 4px;
      }
      .lsb-ext-link:hover, .lsb-ext-btn:hover { color: #7dd3fc; }

      /* Markdown Rendering */
      .lsb-md-p { margin: 0 0 7px 0; }
      .lsb-md-p:last-child { margin-bottom: 0; }
      .lsb-md-h { margin: 8px 0 4px 0; color: #f8fafc; font-size: 13.5px; }
      .lsb-md-list { margin: 4px 0 8px 0; padding-left: 18px; }
      .lsb-md-list li { margin-bottom: 3px; }
      .lsb-md-quote {
        margin: 6px 0; padding: 5px 9px; border-left: 3px solid #38bdf8;
        background: rgba(56,189,248,0.08); border-radius: 0 6px 6px 0; color: #cbd5e1;
      }
      .lsb-inline-code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        background: rgba(125,211,252,0.14); color: #bae6fd;
        padding: 1px 4px; border-radius: 4px; font-size: 0.92em;
      }
      .lsb-code-wrap { position: relative; margin: 7px 0; }
      .lsb-code-lang {
        position: absolute; top: 5px; right: 8px; font-size: 10px;
        color: #64748b; text-transform: uppercase;
      }
      .lsb-code-block {
        margin: 6px 0; padding: 9px 10px; border-radius: 8px;
        background: #0c1220; border: 1px solid #26334a;
        overflow-x: auto; font-size: 11.8px; line-height: 1.45;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        color: #d6e4ff; white-space: pre;
      }

      /* GenUI Interactive Widgets */
      .lsb-genui-card {
        margin: 9px 0; padding: 10px 11px; border-radius: 10px;
        background: #101829; border: 1px solid rgba(129, 140, 248, 0.35);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
      }
      .lsb-genui-loading { display: flex; align-items: center; gap: 8px; color: #94a3b8; font-size: 12px; }
      .lsb-genui-head { display: flex; align-items: center; gap: 7px; margin-bottom: 7px; flex-wrap: wrap; }
      .lsb-genui-tag {
        font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
        background: rgba(129, 140, 248, 0.22); color: #c7d2fe;
        padding: 2px 6px; border-radius: 5px;
      }
      .lsb-genui-title { font-weight: 600; font-size: 12.8px; color: #f8fafc; }
      .lsb-genui-sub { font-size: 12px; color: #94a3b8; margin-bottom: 8px; }

      .lsb-genui-options { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
      .lsb-genui-opt-btn {
        background: #1a243b; color: #e2e8f0; border: 1px solid #334155;
        border-radius: 8px; padding: 6px 10px; font-size: 12px; cursor: pointer;
        transition: all 0.14s ease; text-align: left;
      }
      .lsb-genui-opt-btn:hover { border-color: #38bdf8; background: #1e2d4d; }
      .lsb-genui-opt-btn.active { border-color: #38bdf8; background: rgba(56,189,248,0.22); color: #fff; }
      .lsb-genui-submitted .lsb-genui-opt-btn { opacity: 0.65; cursor: default; }
      .lsb-genui-sent { margin-top: 6px; font-size: 11.5px; color: #4ade80; }

      .lsb-genui-input-row { display: flex; gap: 6px; margin-top: 6px; }
      .lsb-genui-text-input {
        flex: 1; background: #0a101d; color: #f8fafc; border: 1px solid #334155;
        border-radius: 7px; padding: 6px 9px; font-size: 12px; outline: none;
      }
      .lsb-genui-text-input:focus { border-color: #38bdf8; }
      .lsb-genui-primary-btn {
        background: linear-gradient(135deg, #38bdf8, #818cf8); color: #0b1120;
        border: none; border-radius: 7px; padding: 6px 11px;
        font-size: 12px; font-weight: 700; cursor: pointer;
      }
      .lsb-genui-primary-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .lsb-genui-mini-btn {
        background: #1e293b; color: #cbd5e1; border: 1px solid #334155;
        border-radius: 7px; padding: 5px 10px; font-size: 11.5px; cursor: pointer;
      }
      .lsb-genui-mini-btn:hover:not(:disabled) { border-color: #38bdf8; color: #fff; }
      .lsb-genui-mini-btn:disabled { opacity: 0.4; cursor: not-allowed; }

      /* Compare tabs */
      .lsb-genui-tabbar { display: flex; gap: 4px; margin-bottom: 6px; flex-wrap: wrap; }
      .lsb-genui-tab {
        background: #161f33; color: #94a3b8; border: 1px solid #293548;
        border-radius: 6px; padding: 4px 9px; font-size: 11.5px; font-weight: 600; cursor: pointer;
      }
      .lsb-genui-tab.active { background: #38bdf8; color: #0b1120; border-color: #38bdf8; }
      .lsb-genui-compare-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 4px; }
      .lsb-genui-note { font-size: 11.5px; color: #94a3b8; }

      /* Stepper */
      .lsb-genui-step-label { font-weight: 600; color: #7dd3fc; font-size: 12.2px; margin-bottom: 4px; }
      .lsb-genui-step-explain { font-size: 12.2px; color: #cbd5e1; margin-top: 5px; }
      .lsb-genui-step-controls { display: flex; align-items: center; justify-content: space-between; margin-top: 9px; }
      .lsb-genui-step-counter { font-size: 11.5px; color: #94a3b8; }

      /* Quiz */
      .lsb-genui-quiz-list { display: flex; flex-direction: column; gap: 5px; }
      .lsb-genui-quiz-opt {
        text-align: left; background: #182236; color: #e2e8f0;
        border: 1px solid #2f3e59; border-radius: 7px; padding: 7px 10px;
        font-size: 12.2px; cursor: pointer;
      }
      .lsb-genui-quiz-opt:hover { border-color: #38bdf8; }
      .lsb-genui-quiz-opt.correct { background: rgba(74,222,128,0.18); border-color: #4ade80; color: #dcfce7; }
      .lsb-genui-quiz-opt.wrong { background: rgba(251,113,133,0.18); border-color: #fb7185; color: #ffe4e6; }
      .lsb-genui-quiz-feedback { margin-top: 8px; font-size: 12px; }
      .lsb-quiz-ok { color: #86efac; }
      .lsb-quiz-no { color: #fda4af; }

      /* Diagram */
      .lsb-genui-nodes { display: flex; gap: 6px; align-items: stretch; }
      .lsb-genui-nodes.vertical { flex-direction: column; }
      .lsb-genui-nodes.horizontal { flex-direction: row; flex-wrap: wrap; align-items: center; }
      .lsb-genui-node {
        background: #162033; border: 1px solid #334155; border-radius: 8px;
        padding: 7px 9px; flex: 1; min-width: 110px;
      }
      .lsb-genui-node-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 12px; }
      .lsb-genui-node-badge {
        font-size: 10px; background: rgba(56,189,248,0.18); color: #7dd3fc;
        padding: 1px 6px; border-radius: 999px;
      }
      .lsb-genui-node-body {
        margin-top: 4px; font-size: 11.5px; color: #cbd5e1;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      }
      .lsb-genui-arrow { text-align: center; color: #38bdf8; font-weight: 700; font-size: 14px; }

      /* Slide-out Drawer */
      .lsb-drawer {
        position: fixed; top: 0; right: 0; bottom: 0; width: 420px; max-width: 94vw;
        background: #0f1523; color: #e2e8f0;
        border-left: 1px solid rgba(148,163,184,0.2);
        box-shadow: -16px 0 48px rgba(0,0,0,0.6);
        display: flex; flex-direction: column; pointer-events: auto; z-index: 25;
        transform: translateX(104%); transition: transform 0.22s cubic-bezier(.22,1,.36,1);
      }
      .lsb-drawer.open { transform: translateX(0); }
      .lsb-drawer-head {
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 14px; background: #141c2e;
        border-bottom: 1px solid rgba(148,163,184,0.16);
      }
      .lsb-drawer-brand { display: flex; align-items: center; gap: 10px; }
      .lsb-brand-glyph {
        width: 32px; height: 32px; border-radius: 9px;
        background: linear-gradient(135deg, #0ea5e9, #6366f1);
        color: #fff; font-size: 18px; font-weight: 800;
        display: flex; align-items: center; justify-content: center;
      }
      .lsb-brand-title { font-weight: 700; font-size: 14px; color: #f8fafc; }
      .lsb-brand-sub { font-size: 11px; color: #94a3b8; }

      .lsb-drawer-tabs {
        display: grid; grid-template-columns: repeat(4, 1fr);
        background: #121a2b; border-bottom: 1px solid rgba(148,163,184,0.16);
      }
      .lsb-dtab {
        background: transparent; border: none; color: #94a3b8;
        padding: 9px 4px; font-size: 12px; font-weight: 600; cursor: pointer;
        border-bottom: 2px solid transparent;
      }
      .lsb-dtab:hover { color: #e2e8f0; }
      .lsb-dtab.active { color: #7dd3fc; border-bottom-color: #38bdf8; background: rgba(56,189,248,0.06); }

      .lsb-drawer-body { flex: 1; overflow: hidden; display: flex; flex-direction: column; }
      .lsb-pane { display: none; flex-direction: column; flex: 1; overflow-y: auto; padding: 12px; gap: 10px; }
      .lsb-pane.active { display: flex; }
      .lsb-pane[data-pane="ai"] { padding-bottom: 0; }
      .lsb-pane[data-pane="ai"] .lsb-drawer-form { margin: 0 -12px; }

      .lsb-pane-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .lsb-pane-hint { font-size: 12px; color: #94a3b8; }

      .lsb-item-card {
        background: #161f33; border: 1px solid #26334a; border-radius: 9px;
        padding: 9px 11px; display: flex; flex-direction: column; gap: 5px;
      }
      .lsb-item-card.clickable { cursor: pointer; }
      .lsb-item-card.clickable:hover { border-color: #38bdf8; }
      .lsb-item-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #f8fafc; }
      .lsb-item-body { font-size: 12.2px; color: #cbd5e1; line-height: 1.45; white-space: pre-wrap; }
      .lsb-item-analogy { font-size: 11.5px; color: #c4b5fd; }
      .lsb-item-link { font-size: 11px; color: #7dd3fc; text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .lsb-item-link:hover { text-decoration: underline; }
      .lsb-empty {
        text-align: center; color: #64748b; font-size: 12.5px;
        padding: 28px 16px; line-height: 1.6;
      }

      .lsb-progress-card {
        background: #162033; border: 1px solid #26344d; border-radius: 10px;
        padding: 10px 12px; display: flex; flex-direction: column; gap: 6px;
      }
      .lsb-progress-meta { font-size: 11.5px; color: #94a3b8; }
      .lsb-check-row { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; cursor: pointer; color: #e2e8f0; }

      /* Settings Form */
      .lsb-settings-form { display: flex; flex-direction: column; gap: 11px; }
      .lsb-field { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #cbd5e1; }
      .lsb-field small { color: #64748b; }
      .lsb-field input, .lsb-field select, .lsb-field textarea {
        background: #0b111e; color: #f8fafc; border: 1px solid #334155;
        border-radius: 8px; padding: 7px 9px; font-size: 12.5px; outline: none;
      }
      .lsb-field input:focus, .lsb-field select:focus, .lsb-field textarea:focus { border-color: #38bdf8; }
      .lsb-key-row { display: flex; gap: 6px; }
      .lsb-key-row input { flex: 1; }
      .lsb-quick-models { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
      .lsb-qm-label { font-size: 11px; color: #94a3b8; }
      .lsb-qm-chip {
        background: #182236; color: #7dd3fc; border: 1px solid #2c3e5e;
        border-radius: 6px; padding: 2px 7px; font-size: 11px; cursor: pointer;
      }
      .lsb-qm-chip:hover { border-color: #38bdf8; background: #1e2d4a; }
      .lsb-settings-actions { display: flex; gap: 8px; align-items: center; }
      .lsb-conn-status { font-size: 12px; min-height: 18px; color: #94a3b8; }
      .lsb-conn-status.ok { color: #4ade80; }
      .lsb-conn-status.err { color: #fb7185; }

      /* Spinner, Error & Toast */
      .lsb-thinking { display: flex; align-items: center; gap: 8px; color: #94a3b8; font-size: 12.2px; }
      .lsb-spinner {
        width: 14px; height: 14px; border-radius: 50%;
        border: 2px solid rgba(125,211,252,0.25); border-top-color: #38bdf8;
        animation: lsb-spin 0.7s linear infinite; display: inline-block;
      }
      @keyframes lsb-spin { to { transform: rotate(360deg); } }
      .lsb-err-box {
        background: rgba(251,113,133,0.12); border: 1px solid rgba(251,113,133,0.4);
        color: #fecdd3; border-radius: 8px; padding: 8px 10px; font-size: 12px;
      }
      .lsb-toast {
        position: fixed; left: 50%; bottom: 72px; transform: translateX(-50%) translateY(12px);
        background: #0f172a; color: #f8fafc; border: 1px solid #38bdf8;
        border-radius: 999px; padding: 7px 14px; font-size: 12.5px; font-weight: 500;
        box-shadow: 0 10px 28px rgba(0,0,0,0.5);
        opacity: 0; pointer-events: none; transition: opacity 0.18s ease, transform 0.18s ease;
        z-index: 40;
      }
      .lsb-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    `;
  }
})();
