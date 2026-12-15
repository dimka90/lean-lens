/* ==========================================================================
   Lean 4 Lens — Live Sandbox Bridge (injected into live.lean-lang.org iframes)
   1. Upgrades Monaco from stripped-down "Visual Studio Dark" to full VS Code
      "Default Dark Modern" / "Default Light Modern" (warm yellow declarations,
      sky-blue variables/fields, sharp DejaVu Sans Mono + JuliaMono Unicode).
   2. Enables instant zero-reload append, clear, replace, and theme switching
      without restarting the Lean 4 server or losing manual edits.
   ========================================================================== */
(function () {
  'use strict';

  // Only run when embedded inside a Chrome extension iframe (never touch standalone tabs or third-party embeds)
  if (!window.parent || window.parent === window) return;
  const initialParentOrigin = (() => {
    try {
      const ao = window.location?.ancestorOrigins;
      if (ao && ao.length > 0) return String(ao[0] || '');
    } catch (_) {}
    return '';
  })();
  if (initialParentOrigin && !/^chrome-extension:\/\//.test(initialParentOrigin)) return;
  if (window.__LSB_SANDBOX_BRIDGE__) return;
  window.__LSB_SANDBOX_BRIDGE__ = true;

  const CHANNEL = 'lean-lens-sandbox';
  let verifiedParentOrigin = /^chrome-extension:\/\//.test(initialParentOrigin) ? initialParentOrigin : '';

  function postToParent(payload) {
    if (!verifiedParentOrigin) return;
    try {
      window.parent.postMessage({ channel: CHANNEL, ...payload }, verifiedParentOrigin);
    } catch (_) {}
  }

  const styledInstances = new WeakSet();
  const tunedEditors = new WeakSet();
  const watchedEditors = new WeakSet();
  const autoIndentBoundEditors = new WeakSet();

  // ---------------- Smart Lean 4 Auto-Indent on Enter ----------------
  // Scans a single Lean 4 line while respecting strings, Char literals, line comments (--),
  // and nested block comments (/- ... -/). Returns code outside comments plus ending block-comment depth.
  function scanLeanLine(line, startBlockDepth = 0) {
    let out = '';
    let inString = false;
    let escaped = false;
    let blockDepth = startBlockDepth;
    const s = String(line || '');

    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      const next = s[i + 1];

      if (inString) {
        out += ch;
        if (escaped) {
          escaped = false;
        } else if (ch === '\\') {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }

      if (blockDepth > 0) {
        if (ch === '/' && next === '-') {
          blockDepth++;
          i++;
        } else if (ch === '-' && next === '/') {
          blockDepth--;
          i++;
        }
        continue;
      }

      if (ch === '"') {
        inString = true;
        out += ch;
        continue;
      }

      // Skip Lean Char literals ('a', '"', '\'') without mistaking identifier primes (n', foo')
      if (ch === "'" && (i === 0 || !/[A-Za-z0-9_']/.test(s[i - 1]))) {
        if (next === '\\' && i + 3 < s.length && s[i + 3] === "'") {
          out += s.slice(i, i + 4);
          i += 3;
          continue;
        }
        if (next && next !== "'" && i + 2 < s.length && s[i + 2] === "'") {
          out += s.slice(i, i + 3);
          i += 2;
          continue;
        }
      }

      if (ch === '/' && next === '-') {
        blockDepth++;
        i++;
        continue;
      }

      if (ch === '-' && next === '-') {
        break;
      }

      out += ch;
    }

    return { code: out, endBlockDepth: blockDepth };
  }

  function getBlockCommentDepthBeforeLine(model, lineNum) {
    let depth = 0;
    const start = Math.max(1, lineNum - 250);
    for (let ln = start; ln < lineNum; ln++) {
      const text = model.getLineContent(ln);
      if (depth === 0 && !text.includes('/-')) continue;
      depth = scanLeanLine(text, depth).endBlockDepth;
    }
    return depth;
  }

  const LEAN_INDENT_KEYWORD_END_RE =
    /(?:^|[\s()[\]{}])(?:by|where|with|do|then|else|calc|try|finally|repeat|mutual|fun)$/;
  const LEAN_DECL_HEADER_RE =
    /^(?:@\[[^\]]*\]\s+)*(?:(?:private|protected|partial|noncomputable|unsafe|local|scoped|nonrec)\s+)*(?:def|theorem|lemma|abbrev|instance|inductive|coinductive|structure|class|example|macro_rules)\b/;

  function shouldIncreaseLeanIndent(rawLine, startBlockDepth = 0) {
    const code = scanLeanLine(rawLine, startBlockDepth).code.trim();
    if (!code) return false;
    // Block-opening operators, tactic bullet, or unclosed opening delimiters
    if (/:=$|=>$|^·$|[(\[{]$/.test(code)) return true;
    // Block-opening Lean 4 keywords (match ... with, := by, structure ... where, do, if ... then, else, etc.)
    if (LEAN_INDENT_KEYWORD_END_RE.test(code)) return true;
    // Function/type declaration header without inline body (e.g. pattern-matching `def f : Nat → Nat` or `inductive T`)
    if (
      LEAN_DECL_HEADER_RE.test(code) &&
      !code.includes(':=') &&
      !/\b(?:where|deriving)\b/.test(code) &&
      !/\bend$/.test(code)
    ) {
      return true;
    }
    return false;
  }

  function bindLeanAutoIndent(editor) {
    if (!editor || autoIndentBoundEditors.has(editor)) return;
    if (typeof editor.onDidChangeModelContent !== 'function') return;
    autoIndentBoundEditors.add(editor);

    let lastPlainEnterAt = 0;
    let applyingIndent = false;

    const markIfPlainEnter = (ev) => {
      const raw = ev?.browserEvent || ev;
      if (!raw) return;
      const isEnter =
        raw.key === 'Enter' ||
        raw.code === 'Enter' ||
        raw.code === 'NumpadEnter' ||
        raw.keyCode === 13;
      if (!isEnter) {
        lastPlainEnterAt = 0;
        return;
      }
      if (raw.ctrlKey || raw.metaKey || raw.altKey || raw.shiftKey || raw.isComposing) {
        lastPlainEnterAt = 0;
        return;
      }
      // Never interfere when Monaco's autocomplete suggest popup is accepting a completion
      try {
        if (document.querySelector('.monaco-editor .suggest-widget.visible')) {
          lastPlainEnterAt = 0;
          return;
        }
      } catch (_) {}
      lastPlainEnterAt = Date.now();
    };

    if (typeof editor.onKeyDown === 'function') {
      editor.onKeyDown(markIfPlainEnter);
    } else if (typeof editor.getDomNode === 'function') {
      const dom = editor.getDomNode();
      if (dom && typeof dom.addEventListener === 'function') {
        dom.addEventListener('keydown', markIfPlainEnter, true);
      }
    }

    const enforceLeanTabOptions = () => {
      try {
        const model = editor.getModel();
        if (model && typeof model.updateOptions === 'function') {
          model.updateOptions({ tabSize: 2, insertSpaces: true });
        }
      } catch (_) {}
    };
    enforceLeanTabOptions();
    if (typeof editor.onDidChangeModel === 'function') {
      editor.onDidChangeModel(enforceLeanTabOptions);
    }

    editor.onDidChangeModelContent((ev) => {
      if (applyingIndent) return;
      if (!lastPlainEnterAt || Date.now() - lastPlainEnterAt > 250) return;
      lastPlainEnterAt = 0;

      if (!ev || ev.isUndoing || ev.isRedoing || ev.isFlush) return;
      const changes = Array.isArray(ev.changes) ? ev.changes : [];
      if (changes.length !== 1) return;

      const change = changes[0];
      if (!change || typeof change.text !== 'string') return;
      // Only trigger on a single plain newline edit (never paste, autocomplete, or brace-pair "\n  \n")
      if (!/^\r?\n[ \t]*$/.test(change.text)) return;

      const prevLineNum = change.range?.startLineNumber;
      if (!prevLineNum || prevLineNum < 1) return;
      const newLineNum = prevLineNum + 1;

      const model = editor.getModel();
      if (!model || newLineNum > model.getLineCount()) return;

      const prevLine = model.getLineContent(prevLineNum);
      const startBlockDepth = getBlockCommentDepthBeforeLine(model, prevLineNum);
      if (!shouldIncreaseLeanIndent(prevLine, startBlockDepth)) return;

      const opts = typeof model.getOptions === 'function' ? model.getOptions() : null;
      const insertSpaces = opts ? opts.insertSpaces !== false : true;
      const indentSize = opts && Number.isFinite(opts.indentSize) && opts.indentSize > 0 ? opts.indentSize : 2;
      const indentUnit = insertSpaces ? ' '.repeat(indentSize) : '\t';
      const prevLeading = (prevLine.match(/^[ \t]*/) || [''])[0];
      const desiredIndent = prevLeading + indentUnit;

      const applyIndent = () => {
        try {
          const liveModel = editor.getModel();
          if (!liveModel || liveModel !== model || newLineNum > liveModel.getLineCount()) return;
          const pos = typeof editor.getPosition === 'function' ? editor.getPosition() : null;
          if (pos && pos.lineNumber !== newLineNum) return;

          const newLineText = liveModel.getLineContent(newLineNum);
          const curLeading = (newLineText.match(/^[ \t]*/) || [''])[0];
          if (curLeading.length >= desiredIndent.length) return;

          applyingIndent = true;
          try {
            editor.executeEdits('lean-lens-autoindent', [
              {
                range: {
                  startLineNumber: newLineNum,
                  startColumn: 1,
                  endLineNumber: newLineNum,
                  endColumn: curLeading.length + 1
                },
                text: desiredIndent,
                forceMoveMarkers: true
              }
            ]);
            editor.setPosition({
              lineNumber: newLineNum,
              column: desiredIndent.length + 1
            });
          } finally {
            applyingIndent = false;
          }
        } catch (_) {
          applyingIndent = false;
        }
      };

      if (typeof queueMicrotask === 'function') {
        queueMicrotask(applyIndent);
      } else {
        setTimeout(applyIndent, 0);
      }
    });
  }

  // Push live editor edits up to the Side Panel (debounced, with flush on hide/unload)
  function bindContentSync(editor) {
    if (!editor || watchedEditors.has(editor) || typeof editor.onDidChangeModelContent !== 'function') return;
    watchedEditors.add(editor);
    let timer = null;
    const emitNow = () => {
      clearTimeout(timer);
      timer = null;
      try {
        const model = editor.getModel();
        if (!model) return;
        postToParent({
          type: 'contentChanged',
          code: model.getValue(),
          lineCount: model.getLineCount()
        });
      } catch (_) {}
    };
    editor.onDidChangeModelContent(() => {
      clearTimeout(timer);
      timer = setTimeout(emitNow, 150);
    });
    const flushIfPending = () => {
      if (timer !== null) emitNow();
    };
    window.addEventListener('pagehide', flushIfPending);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushIfPending();
    });
    postToParent({ type: 'bridgeReady' });
  }
  let cachedHandles = { editor: null, leanMonaco: null };
  let desiredMode = new URLSearchParams(location.search).get('theme') === 'light' ? 'light' : 'dark';
  let desiredFontSize = 14;

  function clampEditorFontSize(sz) {
    const n = Math.round(Number(sz));
    return Number.isFinite(n) ? Math.max(10, Math.min(24, n)) : 14;
  }

  function isMonacoEditor(obj) {
    return Boolean(
      obj &&
      typeof obj === 'object' &&
      typeof obj.getModel === 'function' &&
      typeof obj.getValue === 'function' &&
      typeof obj.executeEdits === 'function' &&
      typeof obj.setPosition === 'function'
    );
  }

  function isLeanMonaco(obj) {
    return Boolean(
      obj &&
      typeof obj === 'object' &&
      typeof obj.updateVSCodeOptions === 'function' &&
      typeof obj.restart === 'function'
    );
  }

  function getReactFiber(el) {
    if (!el) return null;
    const keys = Object.keys(el);
    for (let i = 0; i < keys.length; i++) {
      if (keys[i].startsWith('__reactFiber$')) {
        return el[keys[i]];
      }
    }
    return null;
  }

  function scanFiberHooks(fiber, out) {
    let hook = fiber?.memoizedState;
    let guard = 0;
    while (hook && guard < 45) {
      const val = hook.memoizedState;
      if (!out.editor && isMonacoEditor(val)) out.editor = val;
      if (!out.leanMonaco && isLeanMonaco(val)) out.leanMonaco = val;
      if (out.editor && out.leanMonaco) return;
      hook = hook.next;
      guard++;
    }
  }

  function findLeanHandles() {
    // Fast O(1) path: reuse cached live Monaco & LeanMonaco handles instead of walking 250 React fibers
    if (
      cachedHandles.editor &&
      cachedHandles.leanMonaco &&
      typeof cachedHandles.editor.getModel === 'function' &&
      cachedHandles.editor.getModel() &&
      (typeof cachedHandles.editor.getDomNode !== 'function' || cachedHandles.editor.getDomNode()?.isConnected)
    ) {
      return cachedHandles;
    }

    const out = { editor: null, leanMonaco: null };

    // 1. Walk up from the Monaco mount container (.codeview) to the App component fiber
    const codeview = document.querySelector('.codeview, .monaco-editor');
    let f = getReactFiber(codeview);
    let up = 0;
    while (f && up < 30) {
      scanFiberHooks(f, out);
      if (out.editor && out.leanMonaco) {
        cachedHandles = out;
        return out;
      }
      f = f.return;
      up++;
    }

    // 2. Fallback: BFS from #root fiber
    const rootEl = document.getElementById('root');
    const rootFiber = getReactFiber(rootEl) || getReactFiber(rootEl?.firstElementChild);
    if (!rootFiber) return out;

    const queue = [rootFiber];
    const visited = new Set();
    let steps = 0;
    while (queue.length && steps < 250) {
      const cur = queue.shift();
      if (!cur || visited.has(cur)) continue;
      visited.add(cur);
      steps++;

      scanFiberHooks(cur, out);
      if (out.editor && out.leanMonaco) {
        cachedHandles = out;
        return out;
      }

      if (cur.child) queue.push(cur.child);
      if (cur.sibling) queue.push(cur.sibling);
    }

    if (out.editor || out.leanMonaco) {
      cachedHandles = out;
    }
    return out;
  }

  const SCROLLBAR_CSS = `
    html.lsb-dark-modern {
      color-scheme: dark !important;
    }
    html.lsb-dark-modern ::-webkit-scrollbar {
      width: 8px !important;
      height: 8px !important;
    }
    html.lsb-dark-modern ::-webkit-scrollbar-button {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
    html.lsb-dark-modern ::-webkit-scrollbar-track,
    html.lsb-dark-modern ::-webkit-scrollbar-corner {
      background: transparent !important;
    }
    html.lsb-dark-modern ::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.22) !important;
      border: 2px solid transparent !important;
      background-clip: content-box !important;
      border-radius: 999px !important;
    }
    html.lsb-dark-modern ::-webkit-scrollbar-thumb:hover {
      background: rgba(255, 255, 255, 0.42) !important;
      background-clip: content-box !important;
    }
  `;

  // The Infoview (bottom panel) is a same-origin iframe built by lean4monaco. lean4monaco
  // OVERWRITES that iframe's <html class> on every theme update, which wipes any class we add.
  // Once the class is gone the iframe stops declaring "dark" while the page around it does,
  // and the browser paints the iframe with an opaque white canvas. So none of this CSS may depend
  // on a class: it targets plain html/body and uses the --vscode-* vars lean4monaco already sets.
  const INFOVIEW_DARK_CSS = `
    :root { color-scheme: dark !important; }
    html, body, #root {
      background-color: var(--vscode-editor-background, #1f1f1f) !important;
      color: var(--vscode-editor-foreground, #cccccc) !important;
    }
  `;
  const INFOVIEW_SCROLLBAR_CSS = SCROLLBAR_CSS.split('html.lsb-dark-modern ').join('');

  const watchedInfoviewFrames = new WeakSet();

  function polishInfoviewIframe(mode) {
    const isDark = mode !== 'light';
    document.querySelectorAll('.infoview iframe, #infopane iframe').forEach((ifr) => {
      if (!watchedInfoviewFrames.has(ifr)) {
        watchedInfoviewFrames.add(ifr);
        ifr.addEventListener('load', () => polishInfoviewIframe(desiredMode));
      }
      try {
        const doc = ifr.contentDocument;
        if (!doc || !doc.documentElement) return;
        let st = doc.getElementById('lsb-infoview-polish');
        if (!st) {
          st = doc.createElement('style');
          st.id = 'lsb-infoview-polish';
          (doc.head || doc.documentElement).appendChild(st);
        }
        const fontPct = Math.round((desiredFontSize / 14) * 100);
        const fontRule = desiredFontSize !== 14 ? `body { font-size: ${fontPct}% !important; }` : '';
        const css = `
          html, body { overscroll-behavior: contain !important; }
          ${fontRule}
          ${isDark ? INFOVIEW_SCROLLBAR_CSS + INFOVIEW_DARK_CSS : ''}
        `;
        if (st.textContent !== css) st.textContent = css;
      } catch (_) {}
    });
  }

  // Event-driven Infoview observer: re-applies polish only when lean4monaco mounts/rebuilds an iframe (zero idle timer wakeups)
  function observeInfoviewIframes() {
    if (typeof MutationObserver !== 'function') return;
    let rafPending = false;
    const schedule = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        polishInfoviewIframe(desiredMode);
      });
    };
    const root = document.body || document.documentElement;
    if (!root) return;
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.addedNodes && m.addedNodes.length) {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1 && (node.tagName === 'IFRAME' || node.querySelector?.('iframe'))) {
              schedule();
              return;
            }
          }
        }
      }
    });
    mo.observe(root, { childList: true, subtree: true });
  }
  if (document.body) {
    observeInfoviewIframes();
  } else {
    document.addEventListener('DOMContentLoaded', observeInfoviewIframes, { once: true });
  }

  function ensurePolishStyle(mode) {
    let style = document.getElementById('lsb-sandbox-polish');
    if (!style) {
      style = document.createElement('style');
      style.id = 'lsb-sandbox-polish';
      style.textContent = `
        /* Lock outer live.lean-lang.org viewport so it NEVER spawns redundant outer scrollbars */
        html, body, #root, .app {
          height: 100% !important;
          max-height: 100% !important;
          overflow: hidden !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        .editor {
          flex: 1 1 0% !important;
          min-height: 0 !important;
          overflow: hidden !important;
        }
        .codeview-wrapper, .codeview, #infopane-container, #infopane {
          min-height: 0 !important;
          min-width: 0 !important;
          overflow: hidden !important;
        }
        #infopane {
          height: 100% !important;
        }
        /* Eliminate duplicate wrapper scrollbar around the Infoview iframe */
        .infoview {
          min-height: 0 !important;
          height: 100% !important;
          overscroll-behavior: contain !important;
        }
        .infoview:has(> iframe) {
          overflow: hidden !important;
        }
        .infoview > iframe {
          display: block !important;
          width: 100% !important;
          height: 100% !important;
          border: none !important;
        }
        /* Dark wrapper behind the Infoview so no white flashes around the iframe */
        html.lsb-dark-modern .infoview,
        html.lsb-dark-modern #infopane,
        html.lsb-dark-modern #infopane-container {
          background-color: #1f1f1f !important;
        }
        /* Compact the live.lean-lang.org top navbar inside the Side Panel to maximize editor height */
        .site-header .navbar {
          padding: 2px 6px !important;
        }
        .site-header .navbar-container {
          margin: 0 4px !important;
        }
        nav {
          min-height: 26px !important;
          flex-wrap: nowrap !important;
          padding-top: 0 !important;
          padding-bottom: 0 !important;
          font-size: 12px !important;
        }
        nav .logo, nav svg.logo, nav img[alt*="Lean" i] {
          height: 14px !important;
          max-height: 14px !important;
          padding: 3px 6px !important;
        }
        nav .nav-link, nav select, nav button {
          padding: 4px 6px !important;
          font-size: 12px !important;
          line-height: 1.2 !important;
        }
        nav .nav-link svg {
          width: 13px !important;
          height: 13px !important;
        }
        nav .dropdown-content .nav-link {
          padding: 6px 10px !important;
        }
        ${SCROLLBAR_CSS}
      `;
      (document.head || document.documentElement).appendChild(style);
    }
    document.documentElement.classList.toggle('lsb-dark-modern', mode !== 'light');
    try { window.scrollTo(0, 0); } catch (_) {}
    polishInfoviewIframe(mode);
  }
  ensurePolishStyle(desiredMode);

  let resizeObserverBound = false;
  function bindEditorResizeLayout(editor) {
    if (resizeObserverBound || typeof ResizeObserver !== 'function') return;
    const host = document.querySelector('.codeview-wrapper, .codeview');
    if (!host) return;
    resizeObserverBound = true;
    let rafId = null;
    const ro = new ResizeObserver(() => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        try {
          const live = findLeanHandles().editor || editor;
          if (live && typeof live.layout === 'function') live.layout();
        } catch (_) {}
      });
    });
    ro.observe(host);
  }

  function applyMonacoPerfOptions(editor) {
    if (!editor || tunedEditors.has(editor) || typeof editor.updateOptions !== 'function') return false;
    tunedEditors.add(editor);
    try {
      editor.updateOptions({
        fontSize: desiredFontSize,
        minimap: { enabled: false },
        folding: false,
        smoothScrolling: false,
        cursorSmoothCaretAnimation: 'off',
        occurrencesHighlight: 'off',
        selectionHighlight: false,
        renderWhitespace: 'none',
        codeLens: false,
        links: false,
        overviewRulerLanes: 0,
        wordBasedSuggestions: 'off',
        quickSuggestionsDelay: 250,
        hover: { delay: 350 },
        scrollBeyondLastLine: false,
        scrollbar: {
          verticalScrollbarSize: 8,
          horizontalScrollbarSize: 8,
          useShadows: false
        }
      });
      bindEditorResizeLayout(editor);
      return true;
    } catch (_) {
      return false;
    }
  }

  function applyModernVSCodeTheme(leanMonaco, mode, editor) {
    if (!leanMonaco) return false;
    const isLight = mode === 'light';
    try {
      leanMonaco.updateVSCodeOptions({
        'workbench.colorTheme': isLight ? 'Default Light Modern' : 'Default Dark Modern',
        'editor.fontFamily': "'DejaVu Sans Mono', 'JuliaMono', 'Noto Color Emoji', monospace",
        'editor.fontSize': desiredFontSize,
        'editor.fontLigatures': false,
        'editor.tabSize': 2,
        'editor.insertSpaces': true,
        'editor.detectIndentation': false,
        'editor.semanticHighlighting.enabled': true,
        // Trim heavy Monaco visual features that cause typing/scroll lag inside a narrow Side Panel
        'editor.minimap.enabled': false,
        'editor.folding': false,
        'editor.smoothScrolling': false,
        'editor.cursorSmoothCaretAnimation': 'off',
        'editor.occurrencesHighlight': 'off',
        'editor.selectionHighlight': false,
        'editor.renderWhitespace': 'none',
        'editor.codeLens': false,
        'editor.links': false,
        'editor.overviewRulerLanes': 0,
        'editor.wordBasedSuggestions': 'off',
        'editor.quickSuggestionsDelay': 250,
        'editor.hover.delay': 350
      });
      if (editor) applyMonacoPerfOptions(editor);
      ensurePolishStyle(mode);
      return true;
    } catch (_) {
      return false;
    }
  }

  // Upgrade live.lean-lang.org's default "Visual Studio Dark" to full VS Code "Default Dark Modern"
  // and apply low-latency Monaco options automatically as soon as LeanMonaco mounts.
  function watchForInitialThemeUpgrade() {
    let attempts = 0;
    function poll() {
      attempts++;
      const { editor, leanMonaco } = findLeanHandles();
      if (leanMonaco && !styledInstances.has(leanMonaco)) {
        styledInstances.add(leanMonaco);
        applyModernVSCodeTheme(leanMonaco, desiredMode, editor);
      }
      if (editor && !tunedEditors.has(editor)) {
        applyMonacoPerfOptions(editor);
      }
      if (editor) {
        bindContentSync(editor);
        bindLeanAutoIndent(editor);
      }
      polishInfoviewIframe(desiredMode);
      const hasInfoviewStyle = Array.from(document.querySelectorAll('.infoview iframe, #infopane iframe')).every((ifr) => {
        try {
          return Boolean(ifr.contentDocument?.getElementById('lsb-infoview-polish'));
        } catch (_) {
          return true;
        }
      });
      if (leanMonaco && editor && styledInstances.has(leanMonaco) && tunedEditors.has(editor) && watchedEditors.has(editor) && autoIndentBoundEditors.has(editor) && hasInfoviewStyle && attempts >= 3) {
        return;
      }
      if (attempts < 60) {
        setTimeout(poll, attempts < 16 ? 220 : 450);
      }
    }
    setTimeout(poll, 180);
  }
  watchForInitialThemeUpgrade();

  function applyBufferText(editor, nextText, focusEnd) {
    const model = editor.getModel();
    if (!model) return null;

    const prevText = String(model.getValue() || '').replace(/\r\n/g, '\n');
    const normalizedNext = String(nextText || '').replace(/\r\n/g, '\n');

    // Locate the first line that changed so Replace/Fix keeps the patched line in view & evaluated in Infoview
    let firstChangedLine = 1;
    if (!focusEnd && prevText.trim() && normalizedNext.trim()) {
      const prevLines = prevText.split('\n');
      const nextLines = normalizedNext.split('\n');
      const maxLen = Math.max(prevLines.length, nextLines.length);
      for (let i = 0; i < maxLen; i++) {
        if ((prevLines[i] ?? '') !== (nextLines[i] ?? '')) {
          firstChangedLine = Math.min(i + 1, nextLines.length);
          break;
        }
      }
    }

    const fullRange = model.getFullModelRange();
    editor.pushUndoStop();
    const ok = editor.executeEdits('lean-lens', [
      { range: fullRange, text: nextText, forceMoveMarkers: true }
    ]);
    editor.pushUndoStop();

    if (!ok) {
      model.setValue(nextText);
    }

    const lineCount = model.getLineCount();
    if (focusEnd && lineCount >= 1) {
      let targetLine = lineCount;
      while (targetLine > 1 && !model.getLineContent(targetLine).trim()) {
        targetLine--;
      }
      const col = model.getLineMaxColumn(targetLine);
      editor.setPosition({ lineNumber: targetLine, column: col });
      if (typeof editor.revealLineInCenter === 'function') {
        editor.revealLineInCenter(targetLine);
      }
    } else if (lineCount >= 1) {
      const targetLine = Math.max(1, Math.min(lineCount, firstChangedLine));
      const col = targetLine > 1 ? model.getLineMaxColumn(targetLine) : 1;
      editor.setPosition({ lineNumber: targetLine, column: col });
      if (typeof editor.revealLineInCenter === 'function') {
        editor.revealLineInCenter(targetLine);
      } else if (typeof editor.revealLine === 'function') {
        editor.revealLine(targetLine);
      }
    }

    return {
      code: model.getValue(),
      lineCount
    };
  }

  function readInfoviewText() {
    const chunks = [];
    const seen = new Set();

    function collectFromDoc(doc) {
      if (!doc) return;
      const selectors = [
        '.infoview',
        '[class*="infoview" i]',
        '[class*="info-view" i]',
        '.lean4-infoview',
        '#infoview'
      ];
      for (const sel of selectors) {
        doc.querySelectorAll(sel).forEach((el) => {
          if (seen.has(el)) return;
          seen.add(el);
          // Check for nested same-origin infoview iframe inside the container
          el.querySelectorAll('iframe').forEach((ifr) => {
            try {
              const innerText = (ifr.contentDocument?.body?.innerText || '').trim();
              if (innerText) chunks.push(innerText);
            } catch (_) {}
          });
          const txt = (el.innerText || '').trim();
          if (txt) chunks.push(txt);
        });
      }
    }

    collectFromDoc(document);

    // Fallback: inspect any same-origin iframes (live.lean-lang.org mounts the React Infoview in an iframe)
    if (!chunks.length) {
      document.querySelectorAll('iframe').forEach((ifr) => {
        try {
          const txt = (ifr.contentDocument?.body?.innerText || '').trim();
          if (txt) chunks.push(txt);
        } catch (_) {}
      });
    }

    // Deduplicate overlapping ancestor/child captures by keeping the longest clean text
    const cleaned = chunks
      .map((t) =>
        t
          .replace(/\r\n/g, '\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim()
      )
      .filter(Boolean);

    if (!cleaned.length) return '';
    // Prefer the richest capture without duplicating identical blocks
    cleaned.sort((a, b) => b.length - a.length);
    return cleaned[0].slice(0, 2600);
  }

  function readInfoviewDiagnostics() {
    const out = [];
    const seen = new Set();

    function scanDoc(doc) {
      if (!doc) return;
      doc.querySelectorAll('details').forEach((details) => {
        const summary = details.querySelector(':scope > summary') || details.querySelector('summary');
        if (!summary) return;
        const sevEl = summary.querySelector('.error, .warning, .information, .hint');
        if (!sevEl) return;

        const cls = sevEl.classList;
        const severity = cls.contains('error')
          ? 'error'
          : cls.contains('warning')
            ? 'warning'
            : cls.contains('information')
              ? 'info'
              : 'hint';

        const headerText = (sevEl.textContent || summary.textContent || '').trim();
        const locMatch = /:(\d+):(\d+)/.exec(headerText);
        const line = locMatch ? Number(locMatch[1]) : 1;
        const col = locMatch ? Number(locMatch[2]) : 0;

        const pre = details.querySelector('pre');
        let message = (pre?.innerText || pre?.textContent || '').trim();
        if (!message) {
          const clone = details.cloneNode(true);
          clone.querySelector('summary')?.remove();
          message = (clone.innerText || clone.textContent || '').trim();
        }
        message = message.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        if (!message) return;

        const key = `${severity}|${line}|${col}|${message}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push({ line, col, severity, message: message.slice(0, 600) });
      });
    }

    scanDoc(document);
    document.querySelectorAll('.infoview iframe, #infopane iframe, iframe').forEach((ifr) => {
      try {
        scanDoc(ifr.contentDocument);
      } catch (_) {}
    });

    return out.slice(0, 16);
  }

  function readDiagnostics(editor, model) {
    const results = [];
    const seen = new Set();

    const addDiag = (d) => {
      const key = `${d.severity}|${d.line}|${d.message}`;
      if (seen.has(key)) return;
      seen.add(key);
      results.push(d);
    };

    // 1. Global Monaco markers API (when exposed)
    try {
      const monacoApi = window.monaco;
      if (monacoApi?.editor?.getModelMarkers && model?.uri) {
        const markers = monacoApi.editor.getModelMarkers({ resource: model.uri }) || [];
        for (const m of markers.slice(0, 12)) {
          addDiag({
            line: m.startLineNumber,
            col: m.startColumn,
            severity: m.severity >= 8 ? 'error' : m.severity >= 4 ? 'warning' : 'info',
            message: String(m.message || '').trim()
          });
        }
      }
    } catch (_) {}

    // 2. Live lean4-infoview DOM diagnostics (authoritative in live.lean-lang.org ES-module bundles)
    try {
      for (const d of readInfoviewDiagnostics()) {
        addDiag(d);
      }
    } catch (_) {}

    // 3. Monaco model red-squiggle decorations fallback (even if Infoview is collapsed/paused)
    try {
      if (typeof model?.getAllDecorations === 'function') {
        const decs = model.getAllDecorations() || [];
        const coveredErrorLines = new Set(
          results.filter((d) => d.severity === 'error').map((d) => d.line)
        );
        for (const dec of decs) {
          const cls = `${dec?.options?.className || ''} ${dec?.options?.inlineClassName || ''}`;
          if (!/squiggly-error|cdr-error/i.test(cls)) continue;
          const line = dec?.range?.startLineNumber || 1;
          if (coveredErrorLines.has(line)) continue;
          coveredErrorLines.add(line);
          const hoverVal = dec?.options?.hoverMessage;
          const hoverMsg = Array.isArray(hoverVal)
            ? hoverVal.map((h) => h?.value || '').filter(Boolean).join('\n')
            : (hoverVal?.value || '');
          const lineSrc = typeof model.getLineContent === 'function' ? model.getLineContent(line).trim() : '';
          addDiag({
            line,
            col: dec?.range?.startColumn || 1,
            severity: 'error',
            message: hoverMsg.trim() || `Compiler error on line ${line}${lineSrc ? `: ${lineSrc}` : ''}`
          });
        }
      }
    } catch (_) {}

    return results.slice(0, 16);
  }

  window.addEventListener('message', (ev) => {
    if (ev.source !== window.parent) return;
    if (!/^chrome-extension:\/\//.test(ev.origin || '')) return;
    if (verifiedParentOrigin && ev.origin !== verifiedParentOrigin) return;
    verifiedParentOrigin = ev.origin;
    const msg = ev.data;
    if (!msg || msg.channel !== CHANNEL) return;

    const reply = (payload) => {
      postToParent({ reqId: msg.reqId, ...payload });
    };

    const { editor, leanMonaco } = findLeanHandles();

    if (msg.action === 'setTheme') {
      desiredMode = msg.theme === 'light' ? 'light' : 'dark';
      if (leanMonaco) {
        styledInstances.add(leanMonaco);
        const ok = applyModernVSCodeTheme(leanMonaco, desiredMode, editor);
        reply({ ok });
      } else {
        reply({ ok: false, reason: 'leanmonaco_not_ready' });
      }
      return;
    }

    if (msg.action === 'setFontSize') {
      desiredFontSize = clampEditorFontSize(msg.fontSize);
      try {
        if (leanMonaco && typeof leanMonaco.updateVSCodeOptions === 'function') {
          leanMonaco.updateVSCodeOptions({ 'editor.fontSize': desiredFontSize });
        }
        if (editor && typeof editor.updateOptions === 'function') {
          editor.updateOptions({ fontSize: desiredFontSize });
        }
      } catch (_) {}
      polishInfoviewIframe(desiredMode);
      reply({ ok: true, fontSize: desiredFontSize });
      return;
    }

    if (msg.action === 'restart') {
      const ivText = readInfoviewText();
      const serverDead = /lean server has stopped|stopped unexpectedly|disconnected/i.test(ivText);
      const clients = typeof leanMonaco?.clientProvider?.getClients === 'function'
        ? leanMonaco.clientProvider.getClients()
        : [];
      const hasLiveClient = Array.isArray(clients) && clients.length > 0;

      if (!serverDead && hasLiveClient && leanMonaco && typeof leanMonaco.restart === 'function') {
        try {
          cachedHandles = { editor: null, leanMonaco: null };
          leanMonaco.restart();
          reply({ ok: true, mode: 'soft' });
        } catch (_) {
          reply({ ok: false, reason: 'restart_failed' });
        }
      } else {
        // Dead WebSocket / recycled container: tell Side Panel to hard-reload iframe cleanly (preserving code)
        reply({ ok: false, reason: serverDead ? 'server_stopped' : 'no_active_client' });
      }
      return;
    }

    if (!editor || !editor.getModel()) {
      reply({ ok: false, reason: 'editor_not_ready' });
      return;
    }

    if (leanMonaco && !styledInstances.has(leanMonaco)) {
      styledInstances.add(leanMonaco);
      applyModernVSCodeTheme(leanMonaco, desiredMode, editor);
    } else if (editor && !tunedEditors.has(editor)) {
      applyMonacoPerfOptions(editor);
    }
    bindContentSync(editor);
    bindLeanAutoIndent(editor);

    if (msg.action === 'ping') {
      reply({ ok: true });
      return;
    }

    if (msg.action === 'get') {
      const model = editor.getModel();
      reply({ ok: true, code: model.getValue(), lineCount: model.getLineCount() });
      return;
    }

    if (msg.action === 'inspect') {
      const model = editor.getModel();
      const pos = typeof editor.getPosition === 'function' ? editor.getPosition() : null;
      const cursorLine = pos?.lineNumber || 1;
      const cursorColumn = pos?.column || 1;
      const lineCount = model.getLineCount();
      const safeLine = Math.max(1, Math.min(lineCount, cursorLine));
      const cursorLineText = typeof model.getLineContent === 'function' ? model.getLineContent(safeLine) : '';
      const infoview = readInfoviewText();
      const diagnostics = readDiagnostics(editor, model);
      reply({
        ok: true,
        code: model.getValue(),
        lineCount,
        cursorLine: safeLine,
        cursorColumn,
        cursorLineText,
        infoview,
        diagnostics
      });
      return;
    }

    if (msg.action === 'append') {
      const snippet = String(msg.code || '').replace(/\r\n/g, '\n').trim();
      if (!snippet) {
        reply({ ok: false, reason: 'empty_snippet' });
        return;
      }

      const current = String(editor.getValue() || '').replace(/\r\n/g, '\n');
      const trimmedCurrent = current.trim();
      let nextText;
      let skipped = false;

      if (!trimmedCurrent) {
        nextText = `${snippet}\n`;
      } else if (trimmedCurrent.endsWith(snippet)) {
        nextText = current;
        skipped = true;
      } else {
        const divider = msg.divider ? `-- ${msg.divider}` : '-- ---';
        let base = current.replace(/\s+$/, '');
        // Keep Preview.lean lean (~150 lines max) so Lean 4 doesn't re-elaborate 400 old lines on every keystroke
        const maxLines = typeof msg.maxLines === 'number' && msg.maxLines > 20 ? msg.maxLines : 150;
        const dividerSep = `\n\n${divider}\n`;
        if (base.split('\n').length + snippet.split('\n').length > maxLines && base.includes(dividerSep)) {
          const blocks = base.split(dividerSep);
          while (blocks.length > 1 && blocks.join(dividerSep).split('\n').length + snippet.split('\n').length > maxLines) {
            blocks.shift();
          }
          base = blocks.join(dividerSep);
        }
        nextText = `${base}${dividerSep}${snippet}\n`;
      }

      if (skipped) {
        const model = editor.getModel();
        const lineCount = model.getLineCount();
        let targetLine = lineCount;
        while (targetLine > 1 && !model.getLineContent(targetLine).trim()) targetLine--;
        editor.setPosition({ lineNumber: targetLine, column: model.getLineMaxColumn(targetLine) });
        if (typeof editor.revealLineInCenter === 'function') editor.revealLineInCenter(targetLine);
        reply({ ok: true, skipped: true, code: model.getValue(), lineCount });
        return;
      }

      const res = applyBufferText(editor, nextText, true);
      if (res) {
        reply({ ok: true, code: res.code, lineCount: res.lineCount });
      } else {
        reply({ ok: false, reason: 'apply_failed' });
      }
      return;
    }

    if (msg.action === 'replace') {
      const nextText = String(msg.code || '').replace(/\r\n/g, '\n');
      const res = applyBufferText(editor, nextText, false);
      if (res) {
        reply({ ok: true, code: res.code, lineCount: res.lineCount });
      } else {
        reply({ ok: false, reason: 'apply_failed' });
      }
      return;
    }

    if (msg.action === 'undo') {
      try {
        if (typeof editor.trigger === 'function') {
          editor.trigger('lean-lens', 'undo', null);
        }
        const model = editor.getModel();
        reply({
          ok: true,
          code: model ? model.getValue() : '',
          lineCount: model ? model.getLineCount() : 0
        });
      } catch (_) {
        reply({ ok: false, reason: 'undo_failed' });
      }
      return;
    }

    if (msg.action === 'focusSorry') {
      const model = editor.getModel();
      const total = model.getLineCount();
      let foundLine = -1;
      let foundCol = 1;
      for (let ln = 1; ln <= total; ln++) {
        const text = model.getLineContent(ln);
        const codePart = text.replace(/--.*$/, '');
        const m = /\bsorry\b/.exec(codePart);
        if (m) {
          foundLine = ln;
          foundCol = m.index + 1;
          break;
        }
      }
      if (foundLine > 0) {
        editor.setPosition({ lineNumber: foundLine, column: foundCol });
        if (typeof editor.revealLineInCenter === 'function') {
          editor.revealLineInCenter(foundLine);
        }
        reply({ ok: true, line: foundLine, column: foundCol });
      } else {
        reply({ ok: false, reason: 'no_sorry' });
      }
      return;
    }

    if (msg.action === 'insertTactic') {
      const tactic = String(msg.tactic || '').replace(/\r\n/g, '\n').trim();
      if (!tactic) {
        reply({ ok: false, reason: 'empty_tactic' });
        return;
      }
      const model = editor.getModel();
      const pos = typeof editor.getPosition === 'function' ? editor.getPosition() : { lineNumber: model.getLineCount(), column: 1 };
      const lineNum = Math.max(1, Math.min(model.getLineCount(), pos?.lineNumber || 1));
      const lineText = model.getLineContent(lineNum);
      const codePart = lineText.replace(/--.*$/, '');
      const sorryMatch = /\bsorry\b/.exec(codePart);

      let editRange;
      let insertText;
      let targetLine = lineNum;

      if (sorryMatch) {
        const leading = (lineText.match(/^[ \t]*/) || [''])[0];
        const formatted = tactic
          .split('\n')
          .map((l, idx) => (idx === 0 ? l : leading + l))
          .join('\n');
        editRange = {
          startLineNumber: lineNum,
          startColumn: sorryMatch.index + 1,
          endLineNumber: lineNum,
          endColumn: sorryMatch.index + 1 + sorryMatch[0].length
        };
        insertText = formatted;
        targetLine = lineNum + tactic.split('\n').length - 1;
      } else if (!lineText.trim()) {
        // Empty line: inherit indentation from nearest non-empty line above
        let indent = '  ';
        for (let ln = lineNum - 1; ln >= 1; ln--) {
          const prev = model.getLineContent(ln);
          if (prev.trim()) {
            const baseIndent = (prev.match(/^[ \t]*/) || [''])[0];
            indent = /(?:\bby|=>)\s*$/.test(prev.replace(/--.*$/, '').trimEnd())
              ? `${baseIndent}  `
              : baseIndent;
            break;
          }
        }
        insertText = tactic
          .split('\n')
          .map((l) => indent + l)
          .join('\n');
        editRange = {
          startLineNumber: lineNum,
          startColumn: 1,
          endLineNumber: lineNum,
          endColumn: model.getLineMaxColumn(lineNum)
        };
        targetLine = lineNum + tactic.split('\n').length - 1;
      } else {
        const baseIndent = (lineText.match(/^[ \t]*/) || [''])[0];
        const trimmedCode = codePart.trimEnd();
        const indent = /(?:\bby|=>)\s*$/.test(trimmedCode) ? `${baseIndent}  ` : baseIndent;
        const formatted = tactic
          .split('\n')
          .map((l) => indent + l)
          .join('\n');
        const endCol = model.getLineMaxColumn(lineNum);
        editRange = {
          startLineNumber: lineNum,
          startColumn: endCol,
          endLineNumber: lineNum,
          endColumn: endCol
        };
        insertText = `\n${formatted}`;
        targetLine = lineNum + tactic.split('\n').length;
      }

      editor.pushUndoStop();
      const ok = editor.executeEdits('lean-lens-tactic', [
        { range: editRange, text: insertText, forceMoveMarkers: true }
      ]);
      editor.pushUndoStop();

      if (!ok) {
        reply({ ok: false, reason: 'insert_failed' });
        return;
      }

      const finalLine = Math.max(1, Math.min(model.getLineCount(), targetLine));
      const finalCol = model.getLineMaxColumn(finalLine);
      editor.setPosition({ lineNumber: finalLine, column: finalCol });
      if (typeof editor.revealLineInCenter === 'function') {
        editor.revealLineInCenter(finalLine);
      }
      reply({
        ok: true,
        code: model.getValue(),
        lineCount: model.getLineCount(),
        insertedLine: finalLine
      });
    }
  });
})();
