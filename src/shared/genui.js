/* ==========================================================================
   Lean Lens — Safe Generative UI (GenUI) Parser, Syntax Highlighter,
   Markdown & Interactive Widget Renderer (MV3 CSP-safe, zero eval).
   ========================================================================== */
(function (root) {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------------- VS Code Dark+ Style Safe Syntax Highlighter ----------------
  const LANG_RULES = {
    lean: {
      comment: /--[^\n]*|\/-[\s\S]*?-\//,
      string: /s?"(?:\\.|[^"\\])*"/,
      command: /#(?:eval|check|print|reduce|guard_msgs|synth|help)\b/,
      control: /\b(?:if|then|else|match|with|return|do|by|for|while|in|fun|have|show|from)\b/,
      keyword: /\b(?:def|inductive|structure|where|theorem|lemma|example|let|import|namespace|end|open|deriving|class|instance|partial|abbrev|variable|section|mut|set_option|universe|export|private|protected|noncomputable|unsafe|mutual)\b/,
      tactic: /\b(?:rfl|simp|omega|rw|intro|intros|apply|exact|cases|induction|split|unfold|dsimp|constructor|sorry|decide|ring|linarith|aesop|trivial|assumption|contradiction|rcases|obtain|refine|calc)\b/,
      builtin: /\b(?:Nat|Int|Bool|String|Float|Char|Option|Except|List|Array|Unit|Empty|IO|Type|Prop|Sort|Repr|ToString|BEq|Ord|Add|Sub|Mul|Div|Decidable|Functor|Applicative|Monad|Fin|Vector|Prod|Sum|true|false|some|none|ok|error)\b/,
      pascal: /\b[A-Z][A-Za-z0-9_']*\b/,
      number: /\b\d+(?:\.\d+)?\b/,
      bracket: /[()[\]{}]/,
      symbol: /:=|=>|→|->|←|<-|∀|∃|λ|≤|>=|<=|≥|≠|::|\+\+|\||⟨|⟩|·|:|\+|-|\*|\/|=/,
      ident: /\b[a-z_][A-Za-z0-9_']*\b/
    },
    rust: {
      comment: /\/\/[^\n]*|\/\*[\s\S]*?\*\//,
      string: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])'/,
      command: /#\[[^\]]+\]|\b[a-z_][a-z0-9_]*!/,
      control: /\b(?:if|else|match|for|in|while|loop|return|async|await|break|continue)\b/,
      keyword: /\b(?:fn|struct|enum|impl|trait|let|mut|pub|use|mod|where|as|ref|move|const|static|type|unsafe|crate|super|self|dyn)\b/,
      builtin: /\b(?:Option|Result|Some|None|Ok|Err|Vec|String|Box|Rc|Arc|HashMap|usize|isize|u8|u16|u32|u64|u128|i8|i16|i32|i64|i128|f32|f64|bool|char|str|Self|true|false)\b/,
      pascal: /\b[A-Z][A-Za-z0-9_]*\b/,
      number: /\b(?:0x[0-9a-fA-F_]+|\d[\d_]*(?:\.\d+)?)\b/,
      bracket: /[()[\]{}]/,
      symbol: /=>|->|::|==|!=|<=|>=|&&|\|\||\||&|:|\+|-|\*|\/|=/,
      ident: /\b[a-z_][A-Za-z0-9_]*\b/
    },
    go: {
      comment: /\/\/[^\n]*|\/\*[\s\S]*?\*\//,
      string: /`[^`]*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/,
      control: /\b(?:return|if|else|for|range|switch|case|default|defer|go|select|break|continue|fallthrough|goto)\b/,
      keyword: /\b(?:func|type|struct|interface|package|import|var|const|chan|map)\b/,
      builtin: /\b(?:int|int8|int16|int32|int64|uint|uint8|uint16|uint32|uint64|uintptr|float32|float64|string|bool|byte|rune|error|any|comparable|true|false|nil|make|new|len|cap|append|copy|delete|panic|recover)\b/,
      pascal: /\b[A-Z][A-Za-z0-9_]*\b/,
      number: /\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b/,
      bracket: /[()[\]{}]/,
      symbol: /:=|<-|==|!=|<=|>=|&&|\|\||:|\+|-|\*|\/|=/,
      ident: /\b[a-z_][A-Za-z0-9_]*\b/
    },
    ts: {
      comment: /\/\/[^\n]*|\/\*[\s\S]*?\*\//,
      string: /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/,
      control: /\b(?:return|if|else|switch|case|default|async|await|try|catch|finally|throw|in|of|for|while)\b/,
      keyword: /\b(?:type|interface|function|const|let|var|class|extends|implements|new|export|import|from|as|typeof|keyof|readonly|enum|public|private|protected)\b/,
      builtin: /\b(?:string|number|boolean|void|never|unknown|any|object|bigint|symbol|Array|Record|Partial|Promise|Map|Set|true|false|null|undefined)\b/,
      pascal: /\b[A-Z][A-Za-z0-9_]*\b/,
      number: /\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b/,
      bracket: /[()[\]{}]/,
      symbol: /=>|===|!==|==|!=|<=|>=|\|\||&&|\?\?|\||:|\+|-|\*|\/|=/,
      ident: /\b[a-z_$][A-Za-z0-9_$]*\b/
    }
  };

  const FN_DECL_KEYWORDS = new Set(['def', 'theorem', 'lemma', 'fn', 'func', 'function']);
  const TYPE_DECL_KEYWORDS = new Set(['inductive', 'structure', 'struct', 'enum', 'type', 'interface', 'class', 'trait']);

  function resolveLangKey(rawLang) {
    const l = String(rawLang || '').toLowerCase().trim();
    if (!l || l === 'lean' || l === 'lean4' || l === 'lean 4') return 'lean';
    if (l === 'rs' || l === 'rust') return 'rust';
    if (l === 'go' || l === 'golang') return 'go';
    if (l === 'ts' || l === 'tsx' || l === 'typescript' || l === 'js' || l === 'jsx' || l === 'javascript') return 'ts';
    return 'lean';
  }

  function displayLangLabel(rawLang) {
    const l = String(rawLang || '').toLowerCase().trim();
    if (!l) return 'code';
    if (l === 'lean' || l === 'lean4' || l === 'lean 4') return 'Lean 4';
    if (l === 'rs' || l === 'rust') return 'Rust';
    if (l === 'ts' || l === 'typescript') return 'TypeScript';
    if (l === 'js' || l === 'javascript') return 'JavaScript';
    if (l === 'go' || l === 'golang') return 'Go';
    return l;
  }

  function highlightLineHtml(line, langKey) {
    const rules = LANG_RULES[langKey] || LANG_RULES.lean;
    const tokenOrder = [
      'comment', 'string', 'command', 'control', 'keyword',
      'tactic', 'builtin', 'pascal', 'number', 'bracket', 'symbol', 'ident'
    ].filter((k) => rules[k]);

    const combined = new RegExp(
      tokenOrder.map((k) => `(?<${k}>${rules[k].source})`).join('|'),
      'g'
    );

    let out = '';
    let lastIdx = 0;
    let expectKind = null; // 'fn' | 'type'
    let m;

    while ((m = combined.exec(line)) !== null) {
      if (m.index > lastIdx) {
        out += escapeHtml(line.slice(lastIdx, m.index));
      }
      const matched = m[0];
      let matchedKey = '';
      for (const k of tokenOrder) {
        if (m.groups && m.groups[k] !== undefined) {
          matchedKey = k;
          break;
        }
      }

      let cls = matchedKey ? `tok-${matchedKey}` : '';

      if (expectKind && (matchedKey === 'ident' || matchedKey === 'pascal')) {
        cls = expectKind === 'fn' ? 'tok-fn' : 'tok-type';
        expectKind = null;
      } else if (matchedKey === 'keyword') {
        if (FN_DECL_KEYWORDS.has(matched)) expectKind = 'fn';
        else if (TYPE_DECL_KEYWORDS.has(matched)) expectKind = 'type';
        else expectKind = null;
      } else if (matchedKey !== 'comment') {
        expectKind = null;
      }

      out += cls ? `<span class="${cls}">${escapeHtml(matched)}</span>` : escapeHtml(matched);
      lastIdx = combined.lastIndex;
    }

    if (lastIdx < line.length) {
      out += escapeHtml(line.slice(lastIdx));
    }
    return out || ' ';
  }

  const HIGHLIGHT_CACHE = new Map();
  const HIGHLIGHT_CACHE_MAX = 240;

  function buildHighlightedCodeHtml(rawCode, rawLang) {
    const langKey = resolveLangKey(rawLang);
    const cacheKey = `${langKey}\0${rawCode}`;
    const cached = HIGHLIGHT_CACHE.get(cacheKey);
    if (cached) {
      // Refresh LRU recency
      HIGHLIGHT_CACHE.delete(cacheKey);
      HIGHLIGHT_CACHE.set(cacheKey, cached);
      return cached;
    }

    const lines = String(rawCode || '')
      .replace(/\r\n/g, '\n')
      .replace(/\t/g, '    ')
      .replace(/\n+$/, '')
      .split('\n');

    // Widen cramped 2-space Lean indentation to clean 4-space breathing room (no vertical guide bars next to `|`)
    let minIndent = Infinity;
    for (const l of lines) {
      const m = l.match(/^( +)\S/);
      if (m && m[1].length < minIndent) minIndent = m[1].length;
    }
    const widenLeanIndent = langKey === 'lean' && minIndent === 2;

    const showLineNums = lines.length >= 4;
    const rows = lines.map((line, i) => {
      const leadMatch = line.match(/^( +)/);
      const rawLead = leadMatch ? leadMatch[1] : '';
      const displayLead = widenLeanIndent && rawLead ? ' '.repeat(rawLead.length * 2) : rawLead;
      const rest = rawLead ? line.slice(rawLead.length) : line;
      const highlighted = rest ? displayLead + highlightLineHtml(rest, langKey) : (displayLead || ' ');
      if (showLineNums) {
        return `<span class="lsb-code-line"><span class="lsb-ln">${i + 1}</span><span class="lsb-lc">${highlighted}</span></span>`;
      }
      return `<span class="lsb-code-line single"><span class="lsb-lc">${highlighted}</span></span>`;
    });
    // Join with '' (NOT '\n') so <pre> never renders extra ghost blank lines between flex rows!
    const result = { html: rows.join(''), lineCount: lines.length };
    if (HIGHLIGHT_CACHE.size >= HIGHLIGHT_CACHE_MAX) {
      const oldest = HIGHLIGHT_CACHE.keys().next().value;
      HIGHLIGHT_CACHE.delete(oldest);
    }
    HIGHLIGHT_CACHE.set(cacheKey, result);
    return result;
  }

  const COPY_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  const CHECK_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
  const PLAY_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;

  function isLeanLang(rawLang) {
    const l = String(rawLang || '').toLowerCase().trim();
    return l === 'lean' || l === 'lean4' || l === 'lean 4';
  }

  function buildPlaygroundUrl(code, theme = 'dark') {
    const mode = theme === 'light' ? 'light' : 'dark';
    const encoded = encodeURIComponent(String(code || '')).replace(/[()]/g, (c) => '%' + c.charCodeAt(0).toString(16));
    return `https://live.lean-lang.org/?theme=${mode}&wordWrap=true#code=${encoded}`;
  }

  function wireCodeBlockActions(el, callbacks = {}) {
    el.querySelectorAll('[data-lsb-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = decodeURIComponent(btn.dataset.lsbCopy || '');
        if (typeof callbacks.onCopy === 'function') {
          callbacks.onCopy(raw);
        } else if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(raw).catch(() => {});
        }
        btn.innerHTML = `${CHECK_SVG}<span>Copied</span>`;
        btn.classList.add('copied');
        setTimeout(() => {
          btn.innerHTML = `${COPY_SVG}<span>Copy</span>`;
          btn.classList.remove('copied');
        }, 1400);
      });
    });

    el.querySelectorAll('[data-lsb-run]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = decodeURIComponent(btn.dataset.lsbRun || '');
        if (typeof callbacks.onRunLean === 'function') {
          callbacks.onRunLean(raw);
        }
      });
    });
  }

  function createCodeCardEl(rawCode, rawLang, onCopy, onRunLean) {
    const wrap = document.createElement('div');
    wrap.className = 'lsb-code-card';

    const { html, lineCount } = buildHighlightedCodeHtml(rawCode, rawLang);
    const label = displayLangLabel(rawLang);

    const head = document.createElement('div');
    head.className = 'lsb-code-head';

    const left = document.createElement('div');
    left.className = 'lsb-code-head-left';
    left.innerHTML = `<span class="lsb-code-lang-pill">${escapeHtml(label)}</span>` +
      (lineCount >= 4 ? `<span class="lsb-code-lines-meta">${lineCount} lines</span>` : '');

    const actions = document.createElement('div');
    actions.className = 'lsb-code-head-actions';

    if (isLeanLang(rawLang) && typeof onRunLean === 'function') {
      const runBtn = document.createElement('button');
      runBtn.type = 'button';
      runBtn.className = 'lsb-code-run-btn';
      runBtn.title = 'Run in Preview.lean (appends below existing code without reloading)';
      runBtn.innerHTML = `${PLAY_SVG}<span>Run</span>`;
      runBtn.addEventListener('click', () => onRunLean(rawCode));
      actions.appendChild(runBtn);
    }

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'lsb-code-copy-btn';
    copyBtn.innerHTML = `${COPY_SVG}<span>Copy</span>`;
    copyBtn.addEventListener('click', () => {
      if (typeof onCopy === 'function') {
        onCopy(rawCode);
      } else if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(rawCode).catch(() => {});
      }
      copyBtn.innerHTML = `${CHECK_SVG}<span>Copied</span>`;
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.innerHTML = `${COPY_SVG}<span>Copy</span>`;
        copyBtn.classList.remove('copied');
      }, 1400);
    });

    actions.appendChild(copyBtn);
    head.append(left, actions);

    const pre = document.createElement('pre');
    pre.className = 'lsb-code-block';
    const code = document.createElement('code');
    code.innerHTML = html;
    pre.appendChild(code);

    wrap.append(head, pre);
    return wrap;
  }

  const GENUI_TYPES = new Set([
    'prompt_input', 'input', 'choices', 'compare', 'stepper', 'trace', 'quiz', 'diagram', 'slots'
  ]);

  const GENUI_TYPE_ALIASES = {
    prompt_input: 'prompt_input',
    input: 'prompt_input',
    choices: 'prompt_input',
    next_steps: 'prompt_input',
    nextsteps: 'prompt_input',
    actions: 'prompt_input',
    compare: 'compare',
    comparison: 'compare',
    code_compare: 'compare',
    'code-compare': 'compare',
    side_by_side: 'compare',
    'side-by-side': 'compare',
    diff: 'compare',
    languages: 'compare',
    stepper: 'stepper',
    trace: 'stepper',
    steps: 'stepper',
    walkthrough: 'stepper',
    evaluation: 'stepper',
    quiz: 'quiz',
    check: 'quiz',
    knowledge_check: 'quiz',
    'knowledge-check': 'quiz',
    multiple_choice: 'quiz',
    'multiple-choice': 'quiz',
    question: 'quiz',
    exercise: 'quiz',
    diagram: 'diagram',
    slots: 'diagram',
    flow: 'diagram',
    flowchart: 'diagram',
    visual: 'diagram',
    tree: 'diagram',
    hint_ladder: 'hint_ladder',
    'hint-ladder': 'hint_ladder',
    hints: 'hint_ladder',
    hint: 'hint_ladder',
    ladder: 'hint_ladder',
    socratic: 'hint_ladder',
    tactics: 'tactics',
    tactic: 'tactics',
    tactic_coach: 'tactics',
    'tactic-coach': 'tactics',
    proof_tactics: 'tactics'
  };

  function canonicalWidgetType(rawType) {
    const key = String(rawType || '').toLowerCase().trim().replace(/[\s-]+/g, '_');
    return GENUI_TYPE_ALIASES[key] || GENUI_TYPE_ALIASES[String(rawType || '').toLowerCase().trim()] || null;
  }

  function cleanXmlStepBody(body) {
    const cleaned = String(body || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/?(?:p|div)>/gi, '\n')
      .trim();
    let code = '';
    let lang = 'lean';
    const explain = cleaned.replace(/```([a-zA-Z0-9_ -]*)\n([\s\S]*?)```/g, (_, l, c) => {
      if (!code) {
        lang = (l || 'lean').trim();
        code = c.replace(/\n$/, '');
      }
      return '';
    }).replace(/\n{3,}/g, '\n\n').trim();
    return { code, lang, explain };
  }

  /**
   * Convert hallucinated XML `<stepper><step title="...">...</step></stepper>`
   * tags into real `genui` JSON blocks so the UI never displays raw XML.
   */
  function normalizeXmlWidgets(rawText) {
    let text = String(rawText || '');

    // Complete <stepper>...</stepper> blocks
    text = text.replace(/<stepper(?:\s+title="([^"]*)")?\s*>([\s\S]*?)<\/stepper>/gi, (_, stepperTitle, inner) => {
      const steps = [];
      const stepRe = /<step(?:\s+(?:title|label)="([^"]*)")?\s*>([\s\S]*?)<\/step>/gi;
      let sm;
      while ((sm = stepRe.exec(inner)) !== null) {
        const label = (sm[1] || `Step ${steps.length + 1}`).trim();
        const { code, lang, explain } = cleanXmlStepBody(sm[2]);
        steps.push({ label, code, lang, explain });
      }
      if (!steps.length) return inner;
      const spec = {
        type: 'stepper',
        title: (stepperTitle || 'Step-by-Step Breakdown').trim(),
        steps
      };
      return '\n```genui\n' + JSON.stringify(spec) + '\n```\n';
    });

    // Unclosed <stepper> currently streaming in
    const unclosedIdx = text.search(/<stepper(?:\s[^>]*)?>/i);
    if (unclosedIdx !== -1 && !/<\/stepper>/i.test(text.slice(unclosedIdx))) {
      text = text.slice(0, unclosedIdx) + '\n```genui\n';
    }

    return text;
  }

  /**
   * Scan forward from the start of a ```genui or ```json body, respecting JSON
   * string quotes and escapes so triple-backticks nested inside `"content": "```lean..."`
   * NEVER prematurely terminate the outer GenUI fence.
   */
  function findGenuiBlockEnd(text, bodyStart) {
    let inString = false;
    let escaped = false;
    let braceDepth = 0;
    let sawBrace = false;

    for (let i = bodyStart; i < text.length; i++) {
      const ch = text[i];

      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === '\\') {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }

      if (ch === '"') {
        inString = true;
        continue;
      }
      if (ch === '{') {
        braceDepth++;
        sawBrace = true;
        continue;
      }
      if (ch === '}') {
        braceDepth = Math.max(0, braceDepth - 1);
        continue;
      }

      // Closing ``` fence outside of any JSON string (either on its own line or right after closing })
      if (ch === '`' && text.slice(i, i + 3) === '```') {
        const atLineStart = i === bodyStart || text[i - 1] === '\n';
        if (atLineStart || (sawBrace && braceDepth === 0)) {
          let endIdx = i + 3;
          while (endIdx < text.length && (text[endIdx] === ' ' || text[endIdx] === '\t' || text[endIdx] === '\r')) {
            endIdx++;
          }
          if (text[endIdx] === '\n') endIdx++;
          return { bodyEnd: i, blockEnd: endIdx };
        }
      }
    }

    return null;
  }

  /**
   * Split raw AI markdown into an ordered sequence of segments:
   * - { type: 'markdown', content }
   * - { type: 'genui', spec, raw }
   * - { type: 'genui_streaming', raw }
   */
  function repairCorruptedGreekTokens(raw) {
    let s = String(raw || '');
    if (!s.includes('\uFFFD')) return s;
    // Upstream SSE gateways occasionally split 2-byte UTF-8 Greek letters (α, β) into \uFFFD\uFFFD
    s = s.replace(/(\(\s*α\s*:\s*Type\s*\)\s*\(\s*)\uFFFD+(\s*:\s*Type\s*\))/g, '$1β$2');
    s = s.replace(/([({]\s*)\uFFFD+(\s*:\s*Type\s*[)}])/g, '$1α$2');
    if (/\bType\b|α/.test(s)) {
      s = s.replace(/\uFFFD{2}/g, 'α');
    }
    return s;
  }

  function parseSegments(rawText) {
    const text = normalizeXmlWidgets(repairCorruptedGreekTokens(rawText)).replace(/\r\n/g, '\n');
    const segments = [];
    // Matches ```genui, ```genui:comparison, ```json, or bare widget fences like ```quiz, ```diagram, ```compare, ```stepper, ```hint_ladder, ```tactics
    const openRegex = /(?:^|\n)[ \t]*```(genui(?:[ \t]*[:_-][ \t]*[a-zA-Z0-9_:-]+|[ \t]+[a-zA-Z0-9_:-]+)?|json|quiz|check|diagram|compare|comparison|stepper|trace|prompt_input|hint_ladder|hints|ladder|tactics|tactic_coach)[ \t]*(?:\n|$)/gi;
    let lastIndex = 0;
    let match;

    while ((match = openRegex.exec(text)) !== null) {
      const rawFenceTag = match[1].trim().toLowerCase();
      const bareWidgetType = canonicalWidgetType(rawFenceTag);
      const isGenuiFence = rawFenceTag === 'genui' || rawFenceTag.startsWith('genui') || Boolean(bareWidgetType);
      const fenceSubtype = bareWidgetType
        ? bareWidgetType
        : rawFenceTag.startsWith('genui')
          ? rawFenceTag.replace(/^genui(?:[ \t]*[:_-][ \t]*|[ \t]+)?/, '').trim()
          : '';
      const fullStart = match[0].startsWith('\n') ? match.index + 1 : match.index;
      const bodyStart = openRegex.lastIndex;
      const found = findGenuiBlockEnd(text, bodyStart);

      if (!found) {
        const partialBody = text.slice(bodyStart);
        const looksGenui =
          isGenuiFence ||
          /"type"\s*:\s*"[a-z_-]+"/i.test(partialBody) ||
          /^\s*\{\s*"(prompt_input|compare|comparison|stepper|trace|quiz|check|diagram|slots|hint_ladder|hints|tactics)"\s*:\s*\{/i.test(partialBody) ||
          /"(languages|tabs|answerIndex|correctIndex|nodes|steps|hints|suggestions|tactics)"\s*:/i.test(partialBody);
        if (looksGenui) {
          const before = text.slice(lastIndex, fullStart).trim();
          if (before) segments.push({ type: 'markdown', content: before });
          segments.push({ type: 'genui_streaming', raw: text.slice(fullStart) });
          return segments;
        }
        // Regular unclosed json code block
        break;
      }

      const jsonStr = text.slice(bodyStart, found.bodyEnd).trim();
      const parsed = normalizeGenuiSpec(tryParseJson(jsonStr), fenceSubtype);
      const canonical = parsed && typeof parsed === 'object' ? canonicalWidgetType(parsed.type) : null;
      const isGenui = Boolean(
        parsed &&
        typeof parsed === 'object' &&
        (canonical || (isGenuiFence && !Array.isArray(parsed)))
      );

      if (!isGenui && !isGenuiFence) {
        // Normal JSON code block — keep as markdown and advance past it
        openRegex.lastIndex = found.blockEnd;
        continue;
      }

      if (fullStart > lastIndex) {
        const md = text.slice(lastIndex, fullStart).trim();
        if (md) segments.push({ type: 'markdown', content: md });
      }

      if (isGenui) {
        segments.push({ type: 'genui', spec: parsed, raw: jsonStr });
      } else {
        // Broken/unparseable genui fence: never dump ugly ```json raw syntax if avoidable
        segments.push({ type: 'markdown', content: extractReadableFromBrokenGenui(jsonStr) });
      }
      lastIndex = found.blockEnd;
      openRegex.lastIndex = found.blockEnd;
    }

    const tail = text.slice(lastIndex).trim();
    if (tail) segments.push({ type: 'markdown', content: tail });

    return segments;
  }

  function extractReadableFromBrokenGenui(rawStr) {
    const str = String(rawStr || '').trim();
    const lines = [];
    const titleMatch = str.match(/"(?:title|concept|question|heading)"\s*:\s*"([^"]+)"/i);
    if (titleMatch) lines.push(`**${titleMatch[1]}**`);
    const codeRe = /"code"\s*:\s*"((?:[^"\\]|\\.)*)"/gi;
    let m;
    while ((m = codeRe.exec(str)) !== null) {
      const code = m[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\').trim();
      if (code) lines.push('```lean\n' + code + '\n```');
    }
    if (lines.length) return lines.join('\n\n');
    return '';
  }

  function normalizeCompareTab(entry, fallbackLabel) {
    if (!entry || typeof entry !== 'object') return null;
    const code = String(entry.code ?? entry.snippet ?? entry.content ?? '');
    if (!code.trim()) return null;
    const lang = String(entry.language || entry.lang || entry.name || entry.label || entry.title || fallbackLabel || 'lean').trim();
    const label = String(entry.label || entry.name || entry.title || entry.lang || entry.language || fallbackLabel || lang).trim();
    const note = String(entry.note ?? entry.explanation ?? entry.description ?? '').trim();
    return { lang, label, code, note };
  }

  function inferWidgetTypeFromShape(spec) {
    if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return null;
    if (
      Array.isArray(spec.tabs) ||
      Array.isArray(spec.languages) ||
      Array.isArray(spec.panels) ||
      (spec.left && spec.right && (spec.left.code || spec.right.code)) ||
      (spec.before && spec.after && (spec.before.code || spec.after.code))
    ) {
      return 'compare';
    }
    if (
      (Array.isArray(spec.questions) && spec.questions.length > 0) ||
      ((spec.question || spec.prompt) &&
        (Array.isArray(spec.options) || Array.isArray(spec.choices) || Array.isArray(spec.answers)))
    ) {
      return 'quiz';
    }
    if (Array.isArray(spec.nodes) || Array.isArray(spec.boxes)) {
      return 'diagram';
    }
    if (Array.isArray(spec.hints) && spec.hints.length > 0) {
      return 'hint_ladder';
    }
    if (
      (Array.isArray(spec.suggestions) && spec.suggestions.length > 0) ||
      (Array.isArray(spec.tactics) && spec.tactics.length > 0)
    ) {
      return 'tactics';
    }
    if (Array.isArray(spec.steps) && spec.steps.length > 0) {
      return 'stepper';
    }
    if (Array.isArray(spec.examples) && spec.examples.some((e) => e && typeof e.code === 'string')) {
      return 'compare';
    }
    return null;
  }

  function normalizeGenuiSpec(parsed, fenceSubtype = '') {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return parsed;
    let spec = { ...parsed };

    // 1. Unwrap single-key wrapper objects models sometimes emit, e.g. {"quiz": { ... }} or {"comparison": { ... }}
    if (typeof spec.type !== 'string') {
      const keys = Object.keys(spec);
      if (keys.length === 1) {
        const k = keys[0];
        const mapped = canonicalWidgetType(k);
        const inner = spec[k];
        if (mapped && inner && typeof inner === 'object' && !Array.isArray(inner)) {
          spec = { type: mapped, ...inner };
        }
      }
    }

    // 2. Resolve canonical type from spec.type, fenceSubtype (e.g. ```genui:comparison), or JSON shape
    const explicitType = canonicalWidgetType(spec.type);
    const fenceType = canonicalWidgetType(fenceSubtype);
    const inferredType = inferWidgetTypeFromShape(spec);
    const resolvedType = explicitType || fenceType || inferredType;
    if (resolvedType) {
      spec.type = resolvedType;
    }

    // 3. Normalize common title aliases (`concept`, `heading`, `topic`)
    if (!spec.title) {
      const altTitle = spec.concept || spec.heading || spec.topic || '';
      if (typeof altTitle === 'string' && altTitle.trim()) {
        spec.title = altTitle.trim();
      }
    }

    if (typeof spec.type !== 'string') return spec;

    const kind = spec.type.toLowerCase();
    if (kind === 'compare') {
      const rawList = Array.isArray(spec.tabs)
        ? spec.tabs
        : Array.isArray(spec.languages)
          ? spec.languages
          : Array.isArray(spec.items)
            ? spec.items
            : Array.isArray(spec.examples)
              ? spec.examples
              : Array.isArray(spec.panels)
                ? spec.panels
                : [];
      let tabs = rawList.map((e, i) => normalizeCompareTab(e, `Tab ${i + 1}`)).filter(Boolean);
      if (!tabs.length && (spec.left || spec.right || spec.before || spec.after)) {
        tabs = [
          normalizeCompareTab(spec.left || spec.before, 'Before'),
          normalizeCompareTab(spec.right || spec.after, 'After')
        ].filter(Boolean);
      }
      if (tabs.length) {
        return { ...spec, tabs };
      }
    }

    if (kind === 'diagram' || kind === 'slots') {
      const rawNodes = Array.isArray(spec.nodes)
        ? spec.nodes
        : Array.isArray(spec.steps)
          ? spec.steps
          : Array.isArray(spec.items)
            ? spec.items
            : Array.isArray(spec.boxes)
              ? spec.boxes
              : [];
      if (rawNodes.length) {
        const nodes = rawNodes.map((n) => ({
          title: String(n?.title ?? n?.label ?? n?.name ?? n?.code ?? ''),
          badge: String(n?.badge ?? n?.tag ?? n?.value ?? ''),
          body: String(n?.body ?? n?.description ?? n?.text ?? n?.detail ?? n?.note ?? '')
        }));
        return { ...spec, nodes };
      }
    }

    if (kind === 'stepper' || kind === 'trace') {
      const rawSteps = Array.isArray(spec.steps) ? spec.steps : Array.isArray(spec.items) ? spec.items : [];
      if (rawSteps.length && !Array.isArray(spec.steps)) {
        return { ...spec, steps: rawSteps };
      }
    }

    if (kind === 'prompt_input' || kind === 'input' || kind === 'choices') {
      const rawOpts = Array.isArray(spec.options)
        ? spec.options
        : Array.isArray(spec.choices)
          ? spec.choices
          : Array.isArray(spec.buttons)
            ? spec.buttons
            : [];
      if (rawOpts.length && !Array.isArray(spec.options)) {
        return { ...spec, options: rawOpts };
      }
    }

    return spec;
  }

  function formatInlineCode(str) {
    return escapeHtml(str).replace(/`([^`]+)`/g, '<code class="lsb-inline-code">$1</code>');
  }

  function escapeRawNewlinesInJsonStrings(str) {
    let out = '';
    let inStr = false;
    let esc = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (inStr) {
        if (esc) {
          out += ch;
          esc = false;
        } else if (ch === '\\') {
          out += ch;
          esc = true;
        } else if (ch === '"') {
          out += ch;
          inStr = false;
        } else if (ch === '\n') {
          out += '\\n';
        } else if (ch === '\r') {
          // skip
        } else {
          out += ch;
        }
      } else {
        if (ch === '"') inStr = true;
        out += ch;
      }
    }
    return out;
  }

  function tryParseJson(str) {
    const raw = String(str || '').trim();
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (_) {}
    try {
      const cleaned = escapeRawNewlinesInJsonStrings(raw).replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(cleaned);
    } catch (_) {}
    return null;
  }

  function normalizeLatexSymbols(expr) {
    return String(expr || '')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\leftarrow\b/g, '←')
      .replace(/\\leftrightarrow\b/g, '↔')
      .replace(/\\mapsto\b/g, '↦')
      .replace(/\\Rightarrow\b/g, '⇒')
      .replace(/\\forall\b/g, '∀')
      .replace(/\\exists\b/g, '∃')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\times\b/g, '×')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\(?:le|leq)\b/g, '≤')
      .replace(/\\(?:ge|geq)\b/g, '≥')
      .replace(/\\(?:ne|neq)\b/g, '≠')
      .replace(/\\in\b/g, '∈')
      .replace(/\\mathbb\{N\}/g, 'ℕ')
      .replace(/\\mathbb\{Z\}/g, 'ℤ')
      .replace(/\\mathbb\{R\}/g, 'ℝ')
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\\mathrm\{([^}]*)\}/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * XSS-safe Markdown-to-HTML renderer (used for inline cards & unit tests).
   * Handles headings, horizontal rules (---), blockquotes, lists, bold, italic,
   * inline code, LaTeX-to-Unicode math blocks, <br/> normalization, and syntax-highlighted code blocks.
   */
  function renderMarkdownHtml(md) {
    const src = repairCorruptedGreekTokens(md).replace(/\r\n/g, '\n');
    const codeBlocks = [];
    const mathBlocks = [];
    const placeholderSrc = src
      .replace(/```([a-zA-Z0-9_ :+.#-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
        const idx = codeBlocks.length;
        codeBlocks.push({ lang: (lang || '').trim(), code: code.replace(/\n+$/, '') });
        return `\u0000CODEBLOCK_${idx}\u0000`;
      })
      // Convert display math \[ ... \] or $$ ... $$ into clean Unicode formula lines
      .replace(/(?:\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$)/g, (_, a, b) => {
        const idx = mathBlocks.length;
        mathBlocks.push(normalizeLatexSymbols(a !== undefined ? a : b));
        return `\n\u0000MATHBLOCK_${idx}\u0000\n`;
      })
      // Convert inline math \( ... \) into clean inline code with Unicode symbols
      .replace(/\\\(([^)\n]+)\\\)/g, (_, expr) => `\`${normalizeLatexSymbols(expr)}\``)
      // Normalize accidental <br/> tags emitted by models into real paragraph breaks
      .replace(/(?:<br\s*\/?>\s*)+/gi, '\n\n');

    const lines = placeholderSrc.split('\n');
    const out = [];
    let inUl = false;
    let inOl = false;

    function closeLists() {
      if (inUl) { out.push('</ul>'); inUl = false; }
      if (inOl) { out.push('</ol>'); inOl = false; }
    }

    function inlineFmt(line) {
      let s = escapeHtml(line);
      s = s.replace(/`([^`]+)`/g, '<code class="lsb-inline-code">$1</code>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
      return s;
    }

    function parseTableCells(rowLine) {
      let inner = rowLine.trim();
      if (inner.startsWith('|')) inner = inner.slice(1);
      if (inner.endsWith('|')) inner = inner.slice(0, -1);
      return inner.split('|').map((c) => c.trim());
    }

    function isTableSepLine(line) {
      return /^\|?[\s:]*-{2,}[\s:]*(?:\|[\s:]*-{2,}[\s:]*)+\|?$/.test((line || '').trim());
    }

    for (let li = 0; li < lines.length; li++) {
      const trimmed = lines[li].trim();

      const mathMatch = trimmed.match(/^\u0000MATHBLOCK_(\d+)\u0000$/);
      if (mathMatch) {
        closeLists();
        const expr = mathBlocks[Number(mathMatch[1])] || '';
        if (expr) {
          out.push(`<div class="lsb-math-line">${escapeHtml(expr)}</div>`);
        }
        continue;
      }

      const cbMatch = trimmed.match(/^\u0000CODEBLOCK_(\d+)\u0000$/);
      if (cbMatch) {
        closeLists();
        const block = codeBlocks[Number(cbMatch[1])];
        const { html, lineCount } = buildHighlightedCodeHtml(block.code, block.lang);
        const label = displayLangLabel(block.lang);
        const encoded = encodeURIComponent(block.code);
        const runBtnHtml = isLeanLang(block.lang)
          ? `<button type="button" class="lsb-code-run-btn" data-lsb-run="${encoded}" title="Run in Preview.lean (appends below existing code without reloading)">${PLAY_SVG}<span>Run</span></button>`
          : '';
        out.push(
          `<div class="lsb-code-card">` +
            `<div class="lsb-code-head">` +
              `<div class="lsb-code-head-left">` +
                `<span class="lsb-code-lang-pill">${escapeHtml(label)}</span>` +
                (lineCount >= 4 ? `<span class="lsb-code-lines-meta">${lineCount} lines</span>` : '') +
              `</div>` +
              `<div class="lsb-code-head-actions">` +
                runBtnHtml +
                `<button type="button" class="lsb-code-copy-btn" data-lsb-copy="${encoded}">${COPY_SVG}<span>Copy</span></button>` +
              `</div>` +
            `</div>` +
            `<pre class="lsb-code-block"><code>${html}</code></pre>` +
          `</div>`
        );
        continue;
      }

      if (!trimmed) {
        closeLists();
        continue;
      }

      // GFM Markdown tables (`| col1 | col2 |` followed by `|---|---|`)
      if (trimmed.includes('|') && li + 1 < lines.length && isTableSepLine(lines[li + 1])) {
        closeLists();
        const headers = parseTableCells(trimmed);
        li += 2; // advance past header + separator
        const bodyRows = [];
        while (li < lines.length && lines[li].trim() && lines[li].includes('|')) {
          bodyRows.push(parseTableCells(lines[li]));
          li++;
        }
        li--; // loop increment will advance to the next unprocessed line
        const thHtml = headers.map((h) => `<th>${inlineFmt(h)}</th>`).join('');
        const tbHtml = bodyRows
          .map((cells) => `<tr>${headers.map((_, idx) => `<td>${inlineFmt(cells[idx] ?? '')}</td>`).join('')}</tr>`)
          .join('');
        out.push(
          `<div class="lsb-table-wrap"><table class="lsb-md-table"><thead><tr>${thHtml}</tr></thead><tbody>${tbHtml}</tbody></table></div>`
        );
        continue;
      }

      // Horizontal rules (`---`, `***`, `___`)
      if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        closeLists();
        out.push('<hr class="lsb-md-hr" />');
        continue;
      }

      const hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (hMatch) {
        closeLists();
        const lvl = Math.min(hMatch[1].length + 2, 6);
        out.push(`<h${lvl} class="lsb-md-h">${inlineFmt(hMatch[2])}</h${lvl}>`);
        continue;
      }

      if (trimmed.startsWith('> ')) {
        closeLists();
        out.push(`<blockquote class="lsb-md-quote">${inlineFmt(trimmed.slice(2))}</blockquote>`);
        continue;
      }

      const ulMatch = trimmed.match(/^[-*]\s+(.*)$/);
      if (ulMatch) {
        if (inOl) { out.push('</ol>'); inOl = false; }
        if (!inUl) { out.push('<ul class="lsb-md-list">'); inUl = true; }
        out.push(`<li>${inlineFmt(ulMatch[1])}</li>`);
        continue;
      }

      const olMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (olMatch) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (!inOl) {
          const startNum = Number(olMatch[1]);
          const startAttr = startNum > 1 ? ` start="${startNum}"` : '';
          out.push(`<ol class="lsb-md-list"${startAttr}>`);
          inOl = true;
        }
        out.push(`<li>${inlineFmt(olMatch[2])}</li>`);
        continue;
      }

      closeLists();
      out.push(`<p class="lsb-md-p">${inlineFmt(trimmed)}</p>`);
    }

    closeLists();
    return out.join('');
  }

  /**
   * Render a full AI message (markdown + live interactive GenUI widgets) into a container.
   */
  function renderMessageInto(container, rawText, callbacks = {}) {
    const segments = parseSegments(rawText);
    const frag = document.createDocumentFragment();

    for (const seg of segments) {
      if (seg.type === 'markdown') {
        const div = document.createElement('div');
        div.className = 'lsb-md';
        div.innerHTML = renderMarkdownHtml(seg.content);
        wireCodeBlockActions(div, callbacks);
        frag.appendChild(div);
      } else if (seg.type === 'genui_streaming') {
        const loader = document.createElement('div');
        loader.className = 'lsb-genui-card lsb-genui-loading';
        loader.innerHTML = '<span class="lsb-spinner"></span><span>Preparing interactive card...</span>';
        frag.appendChild(loader);
      } else if (seg.type === 'genui') {
        const widget = buildWidget(seg.spec, callbacks);
        if (widget) frag.appendChild(widget);
      }
    }

    if (typeof container.replaceChildren === 'function') {
      container.replaceChildren(frag);
    } else {
      container.textContent = '';
      container.appendChild(frag);
    }
  }

  /**
   * Split a markdown segment into stable render chunks at blank lines that are
   * outside fenced code blocks. This lets streaming re-render only the growing
   * tail instead of the whole message on every token.
   */
  function splitStreamingMarkdownChunks(markdown) {
    const text = String(markdown || '');
    if (!text) return [];
    const lines = text.split('\n');
    const chunks = [];
    let cur = [];
    let inFence = false;
    let inDisplayMath = false;
    for (const line of lines) {
      const trimmed = line.trim();
      if (/^```/.test(trimmed)) {
        inFence = !inFence;
      } else if (!inFence) {
        if (trimmed === '$$') inDisplayMath = !inDisplayMath;
        else if (trimmed === '\\[') inDisplayMath = true;
        else if (trimmed === '\\]') inDisplayMath = false;
      }
      if (!inFence && !inDisplayMath && trimmed === '') {
        if (cur.length) {
          chunks.push(cur.join('\n'));
          cur = [];
        }
        continue;
      }
      cur.push(line);
    }
    if (cur.length) chunks.push(cur.join('\n'));
    return chunks;
  }

  /**
   * Incremental message renderer. Keeps a keyed list of rendered nodes and only
   * rebuilds items whose signature changed (the unstable streaming tail).
   */
  function createStreamingRenderer(container, callbacks = {}) {
    let rendered = [];
    let started = false;

    function buildMarkdownNode(content) {
      const div = document.createElement('div');
      div.className = 'lsb-md lsb-stream-chunk';
      div.innerHTML = renderMarkdownHtml(content);
      wireCodeBlockActions(div, callbacks);
      return div;
    }

    function buildLoadingNode() {
      const loader = document.createElement('div');
      loader.className = 'lsb-genui-card lsb-genui-loading';
      loader.innerHTML = '<span class="lsb-spinner"></span><span>Preparing interactive card...</span>';
      return loader;
    }

    function buildItems(rawText) {
      const items = [];
      for (const seg of parseSegments(rawText)) {
        if (seg.type === 'markdown') {
          for (const chunk of splitStreamingMarkdownChunks(seg.content)) {
            items.push({ sig: 'md\0' + chunk, build: () => buildMarkdownNode(chunk) });
          }
        } else if (seg.type === 'genui_streaming') {
          items.push({ sig: 'genui-streaming', build: buildLoadingNode });
        } else if (seg.type === 'genui') {
          const key = 'genui\0' + (seg.raw || '');
          items.push({ sig: key, build: () => buildWidget(seg.spec, callbacks) });
        }
      }
      return items;
    }

    function update(rawText) {
      if (!container) return;
      const items = buildItems(rawText);

      if (!started) {
        started = true;
        if (typeof container.replaceChildren === 'function') container.replaceChildren();
        else container.textContent = '';
      }

      let reuse = 0;
      const max = Math.min(items.length, rendered.length);
      while (reuse < max && rendered[reuse].node && rendered[reuse].sig === items[reuse].sig) reuse++;

      for (let i = rendered.length - 1; i >= reuse; i--) {
        const node = rendered[i].node;
        if (node && node.parentNode === container) container.removeChild(node);
      }

      const next = rendered.slice(0, reuse);
      const frag = document.createDocumentFragment();
      for (let i = reuse; i < items.length; i++) {
        let node = null;
        try {
          node = items[i].build();
        } catch (_) {
          node = null;
        }
        if (node) frag.appendChild(node);
        next.push({ sig: items[i].sig, node });
      }
      if (frag.childNodes.length) container.appendChild(frag);
      rendered = next;
    }

    function reset() {
      rendered = [];
      started = false;
    }

    function finalize(rawText) {
      try {
        renderMessageInto(container, rawText, callbacks);
      } catch (_) {}
      reset();
    }

    return { update, reset, finalize };
  }

  function buildWidget(spec, callbacks) {
    const type = canonicalWidgetType(spec.type) || String(spec.type || '').toLowerCase();
    switch (type) {
      case 'prompt_input':
        return buildPromptInputWidget(spec, callbacks);
      case 'compare':
        return buildCompareWidget(spec, callbacks);
      case 'stepper':
        return buildStepperWidget(spec, callbacks);
      case 'quiz':
        if (Array.isArray(spec.questions) && spec.questions.length > 0 && !Array.isArray(spec.options) && !Array.isArray(spec.choices)) {
          const stack = document.createElement('div');
          stack.className = 'lsb-quiz-stack';
          spec.questions.forEach((q) => {
            const card = buildQuizWidget(q, callbacks);
            if (card) stack.appendChild(card);
          });
          return stack.childElementCount ? stack : buildFallbackWidget(spec, callbacks);
        }
        return buildQuizWidget(spec, callbacks);
      case 'diagram':
        return buildDiagramWidget(spec, callbacks);
      case 'hint_ladder':
        return buildHintLadderWidget(spec, callbacks);
      case 'tactics':
        return buildTacticsWidget(spec, callbacks);
      default:
        return buildFallbackWidget(spec, callbacks);
    }
  }

  // ---- Widget 1: Guided Next-Step / User-Input Card (`prompt_input`) ----
  function buildPromptInputWidget(spec, callbacks) {
    const hasOptions = Array.isArray(spec.options) && spec.options.length > 0;
    const mode = spec.mode || (hasOptions ? 'single' : 'text');

    // Avoid rendering a confusing vague empty input box when the model forgot options AND subtitle
    if (!hasOptions && mode === 'text' && !spec.subtitle && (!spec.title || spec.title.length < 22)) {
      return null;
    }

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-prompt';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    const tagLabel = hasOptions ? 'Next step' : 'Try it';
    header.innerHTML = `<span class="lsb-genui-tag">${tagLabel}</span><span class="lsb-genui-title">${escapeHtml(spec.title || 'Continue')}</span>`;
    card.appendChild(header);

    if (spec.subtitle) {
      const sub = document.createElement('div');
      sub.className = 'lsb-genui-sub';
      sub.textContent = spec.subtitle;
      card.appendChild(sub);
    }

    let submitted = false;
    const selectedMulti = new Set();

    function fireSubmit(value) {
      const cleaned = String(value || '').trim();
      if (!cleaned || submitted) return;
      submitted = true;
      card.classList.add('lsb-genui-submitted');
      const status = document.createElement('div');
      status.className = 'lsb-genui-sent';
      status.textContent = `Sent: ${cleaned}`;
      card.appendChild(status);
      if (typeof callbacks.onUserSubmit === 'function') {
        callbacks.onUserSubmit(cleaned);
      }
    }

    if (hasOptions) {
      const optWrap = document.createElement('div');
      optWrap.className = 'lsb-genui-options';

      spec.options.forEach((opt) => {
        const label = typeof opt === 'string' ? opt : (opt.label || opt.text || String(opt));
        const val = typeof opt === 'string' ? opt : (opt.value || label);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lsb-genui-opt-btn';
        btn.textContent = label;

        btn.addEventListener('click', () => {
          if (submitted) return;
          if (mode === 'multi') {
            if (selectedMulti.has(val)) {
              selectedMulti.delete(val);
              btn.classList.remove('active');
            } else {
              selectedMulti.add(val);
              btn.classList.add('active');
            }
          } else {
            btn.classList.add('active');
            fireSubmit(val);
          }
        });
        optWrap.appendChild(btn);
      });

      card.appendChild(optWrap);

      if (mode === 'multi') {
        const sendMulti = document.createElement('button');
        sendMulti.type = 'button';
        sendMulti.className = 'lsb-genui-primary-btn';
        sendMulti.textContent = spec.submitLabel || 'Send Selected';
        sendMulti.addEventListener('click', () => {
          if (selectedMulti.size > 0) fireSubmit(Array.from(selectedMulti).join('; '));
        });
        card.appendChild(sendMulti);
      }
    }

    // Show inline text box ONLY for dedicated `text` exercises (or explicit allowCustom === true with no options)
    if (mode === 'text' || (!hasOptions && spec.allowCustom === true)) {
      const form = document.createElement('form');
      form.className = 'lsb-genui-input-row';

      const input = document.createElement(spec.multiline ? 'textarea' : 'input');
      if (!spec.multiline) input.type = 'text';
      else input.rows = 2;
      input.className = 'lsb-genui-text-input';
      input.placeholder = spec.placeholder || 'Type your answer or Lean code...';
      input.addEventListener('keydown', (e) => e.stopPropagation());

      const btn = document.createElement('button');
      btn.type = 'submit';
      btn.className = 'lsb-genui-primary-btn';
      btn.textContent = spec.submitLabel || 'Submit';

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (input.value.trim()) {
          fireSubmit(input.value.trim());
          input.disabled = true;
          btn.disabled = true;
        }
      });

      form.append(input, btn);
      card.appendChild(form);
    }

    return card;
  }

  // ---- Widget 2: Multi-Language Code Compare Card (`compare`) ----
  function buildCompareWidget(spec, callbacks) {
    const tabs = Array.isArray(spec.tabs) ? spec.tabs : [];
    if (!tabs.length) return buildFallbackWidget(spec, callbacks);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-compare';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    header.innerHTML = `<span class="lsb-genui-tag">Compare</span><span class="lsb-genui-title">${escapeHtml(spec.title || 'Language Comparison')}</span>`;
    card.appendChild(header);

    const tabBar = document.createElement('div');
    tabBar.className = 'lsb-genui-tabbar';

    const body = document.createElement('div');
    body.className = 'lsb-genui-compare-body';

    function renderTab(idx) {
      tabBar.querySelectorAll('button').forEach((b, i) => {
        b.classList.toggle('active', i === idx);
      });
      const t = tabs[idx];
      body.textContent = '';

      const codeCard = createCodeCardEl(t.code || '', t.lang || 'lean', callbacks.onCopy, callbacks.onRunLean);
      body.appendChild(codeCard);

      if (t.note) {
        const note = document.createElement('div');
        note.className = 'lsb-genui-note';
        note.innerHTML = formatInlineCode(t.note);
        body.appendChild(note);
      }
    }

    tabs.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lsb-genui-tab';
      btn.textContent = t.label || t.lang || `Tab ${idx + 1}`;
      btn.addEventListener('click', () => renderTab(idx));
      tabBar.appendChild(btn);
    });

    card.append(tabBar, body);
    renderTab(0);
    return card;
  }

  // ---- Widget 3: Step-by-Step Evaluation Tracer (`stepper`) ----
  function buildStepperWidget(spec, callbacks) {
    const steps = Array.isArray(spec.steps) ? spec.steps : [];
    if (!steps.length) return buildFallbackWidget(spec, callbacks);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-stepper';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head lsb-stepper-head';

    const headLeft = document.createElement('div');
    headLeft.className = 'lsb-stepper-head-left';
    headLeft.innerHTML = `<span class="lsb-genui-tag">Trace</span><span class="lsb-genui-title">${escapeHtml(spec.title || 'Step-by-Step Trace')}</span>`;

    const viewToggleBtn = document.createElement('button');
    viewToggleBtn.type = 'button';
    viewToggleBtn.className = 'lsb-step-view-btn';
    viewToggleBtn.textContent = 'View all';

    header.append(headLeft, viewToggleBtn);
    card.appendChild(header);

    // Clickable step progress pills (jump directly to any step!)
    const pillBar = document.createElement('div');
    pillBar.className = 'lsb-step-pills';
    const pillBtns = steps.map((st, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lsb-step-pill';
      b.textContent = String(i + 1);
      b.title = st.label || st.title || `Step ${i + 1}`;
      b.addEventListener('click', () => {
        idx = i;
        viewAll = false;
        render();
      });
      pillBar.appendChild(b);
      return b;
    });
    card.appendChild(pillBar);

    const stage = document.createElement('div');
    stage.className = 'lsb-genui-step-stage';
    card.appendChild(stage);

    const controls = document.createElement('div');
    controls.className = 'lsb-genui-step-controls';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'lsb-genui-mini-btn';
    prevBtn.textContent = '← Prev';

    const counter = document.createElement('span');
    counter.className = 'lsb-genui-step-counter';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'lsb-genui-primary-btn';
    nextBtn.textContent = 'Next →';

    controls.append(prevBtn, counter, nextBtn);
    card.appendChild(controls);

    let idx = 0;
    let viewAll = false;

    function buildStepBlock(st, stepIndex) {
      const wrap = document.createElement('div');
      wrap.className = 'lsb-step-item';

      const rawTitle = (st.label || st.title || '').trim();
      const cleanTitle = rawTitle.replace(/^(?:step\s*)?\d+[.):\s-]+/i, '').trim() || rawTitle;
      const lbl = document.createElement('div');
      lbl.className = 'lsb-genui-step-label';
      lbl.innerHTML = `<span class="lsb-step-num">${stepIndex + 1}</span><span>${escapeHtml(cleanTitle || `Step ${stepIndex + 1}`)}</span>`;
      wrap.appendChild(lbl);

      if (st.code) {
        wrap.appendChild(createCodeCardEl(st.code, st.lang || 'lean', callbacks.onCopy, callbacks.onRunLean));
      }

      const stepExplain = st.explain || st.content || st.description || st.text || st.note || '';
      if (stepExplain) {
        const exp = document.createElement('div');
        exp.className = 'lsb-genui-step-explain';
        exp.innerHTML = renderMarkdownHtml(stepExplain);
        wireCodeBlockActions(exp, callbacks);
        wrap.appendChild(exp);
      }

      return wrap;
    }

    function render() {
      stage.textContent = '';
      viewToggleBtn.textContent = viewAll ? 'Step view' : 'View all';
      pillBar.style.display = viewAll ? 'none' : 'flex';
      controls.style.display = viewAll ? 'none' : 'flex';

      if (viewAll) {
        steps.forEach((st, i) => {
          const item = buildStepBlock(st, i);
          item.classList.add('lsb-step-all-item');
          stage.appendChild(item);
        });
        return;
      }

      stage.appendChild(buildStepBlock(steps[idx], idx));

      pillBtns.forEach((b, i) => {
        b.classList.toggle('active', i === idx);
        b.classList.toggle('done', i < idx);
      });

      counter.textContent = `Step ${idx + 1} of ${steps.length}`;
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === steps.length - 1;
      nextBtn.textContent = idx === steps.length - 1 ? 'Done' : 'Next →';
    }

    viewToggleBtn.addEventListener('click', () => {
      viewAll = !viewAll;
      render();
    });
    prevBtn.addEventListener('click', () => {
      if (idx > 0) { idx--; render(); }
    });
    nextBtn.addEventListener('click', () => {
      if (idx < steps.length - 1) { idx++; render(); }
    });

    render();
    return card;
  }

  // ---- Widget 4: Quick-Check Quiz (`quiz`) ----
  function buildQuizWidget(spec, callbacks) {
    const rawOptions = Array.isArray(spec.options)
      ? spec.options
      : Array.isArray(spec.choices)
        ? spec.choices
        : Array.isArray(spec.answers)
          ? spec.answers
          : [];
    const options = rawOptions.map((opt) =>
      typeof opt === 'string' ? opt : String(opt?.label ?? opt?.text ?? opt?.value ?? opt ?? '')
    );
    if (!options.length) return buildFallbackWidget(spec, callbacks);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-quiz';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    header.innerHTML = `<span class="lsb-genui-tag">Check</span><span class="lsb-genui-title">${formatInlineCode(spec.question || spec.prompt || 'Quick check')}</span>`;
    card.appendChild(header);

    if (spec.code) {
      const codeWrap = document.createElement('div');
      codeWrap.className = 'lsb-quiz-code-wrap';
      codeWrap.appendChild(createCodeCardEl(spec.code, spec.lang || 'lean', callbacks.onCopy, callbacks.onRunLean));
      card.appendChild(codeWrap);
    }

    const list = document.createElement('div');
    list.className = 'lsb-genui-quiz-list';

    const actionRow = document.createElement('div');
    actionRow.className = 'lsb-genui-quiz-actions';

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'lsb-genui-primary-btn';
    checkBtn.textContent = spec.submitLabel || 'Check my answer';
    checkBtn.disabled = true;
    actionRow.appendChild(checkBtn);

    const feedback = document.createElement('div');
    feedback.className = 'lsb-genui-quiz-feedback';
    feedback.style.display = 'none';

    let correctIdx = 0;
    if (typeof spec.answerIndex === 'number') {
      correctIdx = spec.answerIndex;
    } else if (typeof spec.correctIndex === 'number') {
      correctIdx = spec.correctIndex;
    } else if (typeof spec.correctAnswerIndex === 'number') {
      correctIdx = spec.correctAnswerIndex;
    } else if (typeof spec.answer === 'number') {
      correctIdx = spec.answer;
    } else if (typeof spec.answer === 'string') {
      const foundIdx = options.findIndex((o) => o.trim().toLowerCase() === spec.answer.trim().toLowerCase());
      if (foundIdx >= 0) correctIdx = foundIdx;
    }
    if (correctIdx < 0 || correctIdx >= options.length) correctIdx = 0;

    let selectedIdx = -1;
    let answered = false;

    const optBtns = options.map((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lsb-genui-quiz-opt';
      btn.innerHTML = formatInlineCode(opt);
      btn.addEventListener('click', () => {
        if (answered) return;
        selectedIdx = i;
        optBtns.forEach((b, idx) => b.classList.toggle('selected', idx === i));
        checkBtn.disabled = false;
      });
      list.appendChild(btn);
      return btn;
    });

    checkBtn.addEventListener('click', () => {
      if (answered || selectedIdx < 0) return;
      answered = true;
      checkBtn.style.display = 'none';

      const chosenBtn = optBtns[selectedIdx];
      const chosenOpt = options[selectedIdx];
      const isCorrect = selectedIdx === correctIdx;

      optBtns.forEach((b) => b.classList.remove('selected'));
      chosenBtn.classList.add(isCorrect ? 'correct' : 'wrong');
      if (!isCorrect && optBtns[correctIdx]) {
        optBtns[correctIdx].classList.add('correct');
      }

      feedback.style.display = 'block';
      feedback.textContent = '';

      const msg = document.createElement('div');
      msg.className = isCorrect ? 'lsb-quiz-ok' : 'lsb-quiz-no';
      msg.innerHTML = (isCorrect ? 'Correct. ' : 'Not quite. ') + formatInlineCode(spec.explanation || '');
      feedback.appendChild(msg);

      const followBtns = document.createElement('div');
      followBtns.className = 'lsb-genui-quiz-follow';

      if (!isCorrect && typeof callbacks.onUserSubmit === 'function') {
        const whyBtn = document.createElement('button');
        whyBtn.type = 'button';
        whyBtn.className = 'lsb-genui-mini-btn';
        whyBtn.textContent = 'Explain why step by step →';
        whyBtn.addEventListener('click', () => {
          callbacks.onUserSubmit(`I chose "${chosenOpt}" for "${spec.question}" instead of "${options[correctIdx]}". Please explain why clearly with a concrete example.`);
          whyBtn.disabled = true;
        });
        followBtns.appendChild(whyBtn);
      }

      if (spec.nextPrompt && typeof callbacks.onUserSubmit === 'function') {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = isCorrect ? 'lsb-genui-primary-btn' : 'lsb-genui-mini-btn';
        nextBtn.textContent = `${String(spec.nextPrompt).trim()} →`;
        nextBtn.addEventListener('click', () => {
          callbacks.onUserSubmit(String(spec.nextPrompt).trim());
          nextBtn.disabled = true;
        });
        followBtns.appendChild(nextBtn);
      }

      if (followBtns.childElementCount > 0) {
        feedback.appendChild(followBtns);
      }
    });

    card.append(list, actionRow, feedback);
    return card;
  }

  // ---- Widget 5: Visual Slot / Flow Diagram (`diagram`) ----
  function buildDiagramWidget(spec, callbacks = {}) {
    const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
    if (!nodes.length) return buildFallbackWidget(spec, callbacks);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-diagram';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    header.innerHTML = `<span class="lsb-genui-tag">Diagram</span><span class="lsb-genui-title">${escapeHtml(spec.title || 'Visual Breakdown')}</span>`;
    card.appendChild(header);

    const track = document.createElement('div');
    track.className = 'lsb-genui-nodes ' + (spec.flow === 'horizontal' ? 'horizontal' : 'vertical');

    nodes.forEach((n, idx) => {
      const box = document.createElement('div');
      box.className = 'lsb-genui-node';

      const top = document.createElement('div');
      top.className = 'lsb-genui-node-top';
      top.innerHTML = `<strong>${escapeHtml(n.title || '')}</strong>${n.badge ? `<span class="lsb-genui-node-badge">${escapeHtml(n.badge)}</span>` : ''}`;
      box.appendChild(top);

      if (n.body) {
        const body = document.createElement('div');
        body.className = 'lsb-genui-node-body';
        body.innerHTML = escapeHtml(n.body).replace(/`([^`]+)`/g, '<code class="lsb-inline-code">$1</code>');
        box.appendChild(body);
      }

      track.appendChild(box);
      if (idx < nodes.length - 1) {
        const arrow = document.createElement('div');
        arrow.className = 'lsb-genui-arrow';
        arrow.textContent = spec.flow === 'horizontal' ? '→' : '↓';
        track.appendChild(arrow);
      }
    });

    card.appendChild(track);

    if (spec.caption) {
      const cap = document.createElement('div');
      cap.className = 'lsb-genui-diagram-caption';
      cap.textContent = String(spec.caption);
      card.appendChild(cap);
    }

    return card;
  }

  // ---- Widget 6: Socratic 3-Step Hint Ladder (`hint_ladder`) ----
  function buildHintLadderWidget(spec, callbacks = {}) {
    const rawHints = Array.isArray(spec.hints)
      ? spec.hints
      : Array.isArray(spec.levels)
        ? spec.levels
        : Array.isArray(spec.steps)
          ? spec.steps
          : [];
    const hints = rawHints
      .map((item, idx) => {
        if (typeof item === 'string') {
          return { label: `Hint ${idx + 1}`, body: item, code: '' };
        }
        if (!item || typeof item !== 'object') return null;
        const defaultLabels = ['Hint 1 · Direction', 'Hint 2 · Shape / Tactic', 'Hint 3 · Full Solution'];
        return {
          label: String(item.label || item.title || defaultLabels[idx] || `Hint ${idx + 1}`).trim(),
          body: String(item.body ?? item.text ?? item.explain ?? item.explanation ?? item.content ?? '').trim(),
          code: String(item.code ?? item.snippet ?? '').trim(),
          lang: String(item.lang || item.language || 'lean').trim()
        };
      })
      .filter((h) => h && (h.body || h.code));

    if (!hints.length) return buildFallbackWidget(spec, callbacks);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-hints';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head lsb-stepper-head';
    const headLeft = document.createElement('div');
    headLeft.className = 'lsb-stepper-head-left';
    headLeft.innerHTML = `<span class="lsb-genui-tag">Hint Ladder</span><span class="lsb-genui-title">${formatInlineCode(spec.title || 'Guided Hints')}</span>`;
    const counter = document.createElement('span');
    counter.className = 'lsb-genui-step-counter';
    header.append(headLeft, counter);
    card.appendChild(header);

    const listEl = document.createElement('div');
    listEl.className = 'lsb-hint-list';
    card.appendChild(listEl);

    const controls = document.createElement('div');
    controls.className = 'lsb-hint-controls';
    const revealBtn = document.createElement('button');
    revealBtn.type = 'button';
    revealBtn.className = 'lsb-genui-primary-btn';
    const revealAllBtn = document.createElement('button');
    revealAllBtn.type = 'button';
    revealAllBtn.className = 'lsb-genui-mini-btn';
    revealAllBtn.textContent = 'Reveal all';
    controls.append(revealBtn, revealAllBtn);
    card.appendChild(controls);

    let revealedCount = 1;

    function renderHints() {
      listEl.textContent = '';
      counter.textContent = `${revealedCount} / ${hints.length} revealed`;

      hints.forEach((h, idx) => {
        const unlocked = idx < revealedCount;
        const item = document.createElement('div');
        item.className = `lsb-hint-item${unlocked ? ' unlocked' : ' locked'}`;

        const top = document.createElement('div');
        top.className = 'lsb-hint-item-head';
        const num = document.createElement('span');
        num.className = 'lsb-step-num';
        num.textContent = String(idx + 1);
        const lbl = document.createElement('span');
        lbl.className = 'lsb-hint-label';
        lbl.textContent = h.label;
        top.append(num, lbl);

        if (!unlocked) {
          const lockTag = document.createElement('span');
          lockTag.className = 'lsb-hint-lock-tag';
          lockTag.textContent = idx === hints.length - 1 ? 'Solution locked' : 'Locked';
          top.appendChild(lockTag);
          item.appendChild(top);
          item.addEventListener('click', () => {
            revealedCount = Math.max(revealedCount, idx + 1);
            renderHints();
          });
          listEl.appendChild(item);
          return;
        }

        item.appendChild(top);
        if (h.body) {
          const bodyEl = document.createElement('div');
          bodyEl.className = 'lsb-hint-body';
          bodyEl.innerHTML = renderMarkdownHtml(h.body);
          wireCodeBlockActions(bodyEl, callbacks);
          item.appendChild(bodyEl);
        }
        if (h.code) {
          item.appendChild(createCodeCardEl(h.code, h.lang || 'lean', callbacks.onCopy, callbacks.onRunLean));
        }
        listEl.appendChild(item);
      });

      if (revealedCount >= hints.length) {
        controls.style.display = 'none';
      } else {
        controls.style.display = 'flex';
        const nextIdx = revealedCount;
        const isFinal = nextIdx === hints.length - 1;
        revealBtn.textContent = isFinal
          ? `Reveal Hint ${nextIdx + 1} (Solution)`
          : `Reveal Hint ${nextIdx + 1}`;
      }
    }

    revealBtn.addEventListener('click', () => {
      if (revealedCount < hints.length) {
        revealedCount++;
        renderHints();
      }
    });
    revealAllBtn.addEventListener('click', () => {
      revealedCount = hints.length;
      renderHints();
    });

    renderHints();
    return card;
  }

  // ---- Pure Lean 4 Compiler, Sorry & Goal-State Helpers ----
  function stripLeanComments(code) {
    let s = String(code || '');
    // Strip non-nested block comments /- ... -/ and line comments -- ...
    s = s.replace(/\/-[\s\S]*?-\//g, ' ');
    s = s.replace(/--[^\n]*/g, ' ');
    return s;
  }

  function hasLeanSorry(code) {
    const cleaned = stripLeanComments(code);
    return /\bsorry\b/.test(cleaned);
  }

  function extractGoalState(infoviewText) {
    const raw = String(infoviewText || '').replace(/\r\n/g, '\n').trim();
    if (!raw) return '';

    const lines = raw.split('\n').map((l) => l.trimEnd());
    const turnstileIdx = lines.findIndex((l) => /^\s*⊢/.test(l));
    if (turnstileIdx !== -1) {
      // Walk backward to include hypotheses right above ⊢, stopping at Infoview section headers
      let start = turnstileIdx;
      while (start > 0) {
        const prev = lines[start - 1].trim();
        if (!prev || /^(?:Tactic state|All messages|Messages|Expected type|No info found|\d+\s+goals?)$/i.test(prev)) {
          break;
        }
        if (/^(?:error|warning|info):/i.test(prev)) break;
        start--;
      }
      // Walk forward to capture multi-line goal conclusions or second goal if short
      let end = turnstileIdx + 1;
      while (end < lines.length && end - start < 10) {
        const cur = lines[end].trim();
        if (!cur || /^(?:All messages|Messages|Expected type|error:|warning:|info:)/i.test(cur)) break;
        end++;
      }
      return lines.slice(start, end).join('\n').trim();
    }

    if (/\b(?:No goals|Goals accomplished)\b/i.test(raw)) {
      return 'Goals accomplished';
    }
    return '';
  }

  function analyzeLeanInspection(inspected) {
    const diags = Array.isArray(inspected?.diagnostics) ? inspected.diagnostics : [];
    const infoview = String(inspected?.infoview || '').replace(/\r\n/g, '\n').trim();
    const goal = extractGoalState(infoview);
    const isBusy = /\b(?:checking|processing|elaborating|waiting for lean|starting lean server)\b/i.test(infoview) && !diags.length;

    const errors = [];
    for (const d of diags) {
      if (d && d.severity === 'error' && d.message) {
        errors.push(`Line ${d.line || 1}: ${String(d.message).trim()}`);
      }
    }

    if (!errors.length && infoview) {
      const errMatch = infoview.match(
        /(?:^|\n)([^\n]*\b(?:error:|unexpected token|unexpected end of input|expected command|expected token|expected '|type mismatch|application type mismatch|unknown identifier|unknown constant|unknown tactic|unknown namespace|failed to synthesize|unsolved goals|tactic '[^']+' failed|invalid field|invalid syntax|invalid dotted identifier|function expected|cannot be applied|missing cases|redundant alternative|don't know how to synthesize)[^\n]*(?:\n[^\n]{1,140})?)/i
      );
      if (errMatch) {
        errors.push(errMatch[1].trim());
      }
    }

    return {
      hasErrors: errors.length > 0,
      isBusy,
      errors,
      errorSummary: errors.join('\n').slice(0, 1200),
      goal
    };
  }

  function buildGoalDiff(beforeGoal, afterGoal, afterInspection) {
    const before = String(beforeGoal || '').trim();
    const after = String(afterGoal || '').trim();
    const analysis = afterInspection ? analyzeLeanInspection(afterInspection) : { hasErrors: false, errorSummary: '' };

    if (analysis.hasErrors) {
      return {
        status: 'error',
        before,
        after,
        error: analysis.errorSummary
      };
    }
    if (after === 'Goals accomplished' && before !== 'Goals accomplished') {
      return { status: 'solved', before, after, error: '' };
    }
    if (after && after !== before) {
      return { status: 'changed', before, after, error: '' };
    }
    return { status: 'unchanged', before, after, error: '' };
  }

  /**
   * Anti-cheat guard for Compiler-in-the-Loop Fix:
   * Rejects patches where an LLM tries to silence a compiler error by deleting
   * or commenting out the user's failing `#command` / declaration (e.g. deleting
   * `#eva main` instead of fixing it to `#eval main`) or sneaking in a new `sorry`.
   */
  function checkFixPreservesIntent(originalCode, fixedCode) {
    const stripComments = (src) =>
      String(src || '')
        .replace(/\/-[\s\S]*?-\//g, '')
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map((line) => line.replace(/--.*$/, ''));

    const origLines = stripComments(originalCode);
    const fixedLines = stripComments(fixedCode);

    const origText = origLines.join('\n');
    const fixedText = fixedLines.join('\n');

    // 1. Block introducing new `sorry` or `axiom` cheats
    const countSorry = (t) => (t.match(/\bsorry\b/g) || []).length;
    if (countSorry(fixedText) > countSorry(origText)) {
      return {
        ok: false,
        reason: 'Rejected: do not introduce `sorry` to silence a compiler or proof error. Fix the actual error instead.'
      };
    }

    // 2. Block deleting or commenting out `#...` commands (including typos like `#eva`, `#chek`, `#prnt`)
    const hashCmds = (lines) => lines.map((l) => l.trim()).filter((l) => /^#[A-Za-z_]/.test(l));
    const origHash = hashCmds(origLines);
    const fixedHash = hashCmds(fixedLines);
    if (origHash.length > 0 && fixedHash.length < origHash.length) {
      const missing = origHash.find((cmd) => !fixedHash.includes(cmd)) || origHash[origHash.length - 1];
      return {
        ok: false,
        reason: `Rejected: you removed or commented out \`${missing}\` instead of repairing it in place (for example fixing a typo like \`#eva\` → \`#eval\`). Keep every command and fix it in place.`
      };
    }

    // 3. Block deleting top-level declarations (def, theorem, lemma, structure, inductive, class, instance, abbrev, example)
    const declRe = /^\s*(?:(?:private|protected|noncomputable|partial|unsafe|local|scoped)\s+)*(def|theorem|lemma|structure|inductive|class|instance|abbrev|example)\b(?:\s+([A-Za-z_][A-Za-z0-9_']*))?/;
    const extractDecls = (lines) => {
      const list = [];
      for (const l of lines) {
        const m = declRe.exec(l);
        if (m) list.push(m[2] ? `${m[1]} ${m[2]}` : m[1]);
      }
      return list;
    };
    const origDecls = extractDecls(origLines);
    const fixedDecls = extractDecls(fixedLines);
    if (origDecls.length > 0 && fixedDecls.length < origDecls.length) {
      const missing = origDecls.find((d) => !fixedDecls.includes(d)) || origDecls[origDecls.length - 1];
      return {
        ok: false,
        reason: `Rejected: you deleted \`${missing}\` instead of fixing the error inside it. Preserve every declaration.`
      };
    }

    return { ok: true, reason: '' };
  }

  // ---- Widget 7: Interactive Tactic Coach (`tactics`) ----
  function buildTacticsWidget(spec, callbacks = {}) {
    const rawList = Array.isArray(spec.suggestions)
      ? spec.suggestions
      : Array.isArray(spec.tactics)
        ? spec.tactics
        : Array.isArray(spec.items)
          ? spec.items
          : [];
    const suggestions = rawList
      .map((item) => {
        if (typeof item === 'string') {
          return { tactic: item.trim(), why: '' };
        }
        if (!item || typeof item !== 'object') return null;
        const tactic = String(item.tactic ?? item.code ?? item.command ?? item.name ?? '').trim();
        const why = String(item.why ?? item.explain ?? item.explanation ?? item.effect ?? item.description ?? item.note ?? '').trim();
        return tactic ? { tactic, why } : null;
      })
      .filter(Boolean);

    if (!suggestions.length) return buildFallbackWidget(spec, callbacks);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-tactics';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    header.innerHTML = `<span class="lsb-genui-tag">Tactic Coach</span><span class="lsb-genui-title">${formatInlineCode(spec.title || 'Suggested Next Tactics')}</span>`;
    card.appendChild(header);

    if (spec.goal && String(spec.goal).trim()) {
      const goalBox = document.createElement('pre');
      goalBox.className = 'lsb-tactic-goal';
      goalBox.textContent = String(spec.goal).trim();
      card.appendChild(goalBox);
    }

    const listEl = document.createElement('div');
    listEl.className = 'lsb-tactic-list';

    const diffSlot = document.createElement('div');
    diffSlot.className = 'lsb-goal-diff-slot';
    diffSlot.style.display = 'none';

    function renderDiffResult(tactic, res) {
      diffSlot.style.display = 'block';
      diffSlot.textContent = '';

      const box = document.createElement('div');
      const status = res?.diff?.status || (res?.ok ? 'unchanged' : 'error');
      box.className = `lsb-goal-diff is-${status}`;

      const top = document.createElement('div');
      top.className = 'lsb-goal-diff-head';
      const titleSpan = document.createElement('span');
      titleSpan.className = 'lsb-goal-diff-title';
      if (status === 'solved') {
        titleSpan.innerHTML = `✓ Goals accomplished with <code class="lsb-inline-code">${escapeHtml(tactic.split('\n')[0].slice(0, 32))}</code>`;
      } else if (status === 'changed') {
        titleSpan.textContent = `Goal updated · inserted on line ${res.insertedLine || ''}`.trim();
      } else if (status === 'error') {
        titleSpan.textContent = 'Tactic reported a Lean error';
      } else {
        titleSpan.textContent = `Inserted on line ${res.insertedLine || ''} — check Infoview`.trim();
      }
      top.appendChild(titleSpan);

      if (res?.ok && typeof callbacks.onUndoSandbox === 'function') {
        const undoBtn = document.createElement('button');
        undoBtn.type = 'button';
        undoBtn.className = 'lsb-tactic-undo-btn';
        undoBtn.textContent = 'Undo';
        undoBtn.addEventListener('click', async () => {
          undoBtn.disabled = true;
          await callbacks.onUndoSandbox();
          diffSlot.style.display = 'none';
        });
        top.appendChild(undoBtn);
      }
      box.appendChild(top);

      if (status === 'changed' || status === 'solved') {
        if (res.diff.before) {
          const bRow = document.createElement('div');
          bRow.className = 'lsb-goal-diff-row is-before';
          bRow.innerHTML = `<span class="lsb-goal-diff-lbl">Before</span><pre class="lsb-goal-diff-pre">${escapeHtml(res.diff.before)}</pre>`;
          box.appendChild(bRow);
        }
        if (res.diff.after) {
          const aRow = document.createElement('div');
          aRow.className = 'lsb-goal-diff-row is-after';
          aRow.innerHTML = `<span class="lsb-goal-diff-lbl">After</span><pre class="lsb-goal-diff-pre">${escapeHtml(res.diff.after)}</pre>`;
          box.appendChild(aRow);
        }
      } else if (status === 'error' && (res?.diff?.error || res?.message)) {
        const errPre = document.createElement('pre');
        errPre.className = 'lsb-goal-diff-err';
        errPre.textContent = String(res.diff?.error || res.message).slice(0, 320);
        box.appendChild(errPre);
      }

      diffSlot.appendChild(box);
    }

    for (const item of suggestions) {
      const row = document.createElement('div');
      row.className = 'lsb-tactic-row';

      const top = document.createElement('div');
      top.className = 'lsb-tactic-top';

      const codeEl = document.createElement('code');
      codeEl.className = 'lsb-tactic-code';
      codeEl.innerHTML = highlightLineHtml(item.tactic.replace(/\n/g, ' ; '), 'lean');
      if (item.tactic.includes('\n')) {
        codeEl.textContent = item.tactic;
        codeEl.classList.add('is-multiline');
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      if (typeof callbacks.onInsertTactic === 'function') {
        btn.className = 'lsb-tactic-insert-btn';
        btn.textContent = '+ Insert';
        btn.title = 'Insert tactic at cursor in live Sandbox and compare ⊢ goal';
        btn.addEventListener('click', async () => {
          btn.disabled = true;
          const prevText = btn.textContent;
          btn.textContent = 'Applying...';
          try {
            const res = await callbacks.onInsertTactic(item.tactic);
            renderDiffResult(item.tactic, res);
          } finally {
            btn.disabled = false;
            btn.textContent = prevText;
          }
        });
      } else {
        btn.className = 'lsb-genui-mini-btn';
        btn.textContent = 'Copy';
        btn.addEventListener('click', () => {
          if (typeof callbacks.onCopy === 'function') callbacks.onCopy(item.tactic);
          btn.textContent = 'Copied';
          setTimeout(() => { btn.textContent = 'Copy'; }, 1200);
        });
      }

      top.append(codeEl, btn);
      row.appendChild(top);

      if (item.why) {
        const whyEl = document.createElement('div');
        whyEl.className = 'lsb-tactic-why';
        whyEl.innerHTML = formatInlineCode(item.why);
        row.appendChild(whyEl);
      }

      listEl.appendChild(row);
    }

    card.append(diffSlot, listEl);
    return card;
  }

  // ---- VS Code-Style Lean 4 Unicode Input Engine (`\to` -> `→`, `\alpha` -> `α`) ----
  const LEAN_SYMBOL_MAP = {
    // Arrows
    to: '→', r: '→', '->': '→', rightarrow: '→',
    l: '←', '<-': '←', leftarrow: '←', gets: '←',
    iff: '↔', lr: '↔', '<->': '↔', leftrightarrow: '↔',
    mapsto: '↦', '|->': '↦',
    '=>': '⇒', Ra: '⇒', Rightarrow: '⇒',
    // Greek letters
    a: 'α', alpha: 'α',
    b: 'β', beta: 'β',
    g: 'γ', gamma: 'γ',
    d: 'δ', delta: 'δ',
    e: 'ε', eps: 'ε', epsilon: 'ε',
    z: 'ζ', zeta: 'ζ',
    th: 'θ', theta: 'θ',
    la: 'λ', lam: 'λ', lambda: 'λ', fun: 'λ',
    m: 'μ', mu: 'μ',
    p: 'π', pi: 'π',
    rh: 'ρ', rho: 'ρ',
    s: 'σ', sigma: 'σ',
    t: 'τ', tau: 'τ',
    ph: 'φ', phi: 'φ',
    ps: 'ψ', psi: 'ψ',
    w: 'ω', omega: 'ω',
    G: 'Γ', Gamma: 'Γ',
    D: 'Δ', Delta: 'Δ',
    S: 'Σ', Sigma: 'Σ',
    W: 'Ω', Omega: 'Ω',
    // Logic & Proofs
    forall: '∀', all: '∀',
    exists: '∃', ex: '∃',
    vdash: '⊢', '|-': '⊢',
    and: '∧', '/\\': '∧',
    or: '∨', '\\/': '∨',
    not: '¬', neg: '¬',
    top: '⊤', bot: '⊥',
    qed: '∎',
    // Number Sets & Set Theory
    N: 'ℕ', Nat: 'ℕ', nat: 'ℕ',
    Z: 'ℤ', Int: 'ℤ', int: 'ℤ',
    Q: 'ℚ', Rat: 'ℚ',
    R: 'ℝ', Real: 'ℝ',
    C: 'ℂ',
    in: '∈', notin: '∉',
    sub: '⊆', subset: '⊆', subseteq: '⊆',
    cup: '∪', cap: '∩',
    empty: '∅', emptyset: '∅',
    // Relations & Operators
    le: '≤', '<=': '≤',
    ge: '≥', '>=': '≥',
    ne: '≠', '!=': '≠',
    times: '×', x: '×',
    comp: '∘', o: '∘',
    cdot: '·',
    equiv: '≡', approx: '≈',
    '<': '⟨', langle: '⟨',
    '>': '⟩', rangle: '⟩',
    oplus: '⊕', otimes: '⊗'
  };

  const LEAN_QUICK_SYMBOLS = [
    { sym: '→', code: '\\to', tip: 'Function arrow (\\to)' },
    { sym: 'α', code: '\\a', tip: 'Alpha type param (\\a)' },
    { sym: 'β', code: '\\b', tip: 'Beta type param (\\b)' },
    { sym: '∀', code: '\\forall', tip: 'For all (\\forall)' },
    { sym: '∃', code: '\\exists', tip: 'Exists (\\exists)' },
    { sym: '⊢', code: '\\|-', tip: 'Turnstile / Goal (\\|-)' },
    { sym: 'λ', code: '\\lam', tip: 'Lambda (\\lam)' },
    { sym: 'ℕ', code: '\\N', tip: 'Natural numbers (\\N)' },
    { sym: '≤', code: '\\le', tip: 'Less or equal (\\le)' },
    { sym: '≠', code: '\\ne', tip: 'Not equal (\\ne)' },
    { sym: '×', code: '\\x', tip: 'Product / times (\\x)' },
    { sym: '↔', code: '\\iff', tip: 'If and only if (\\iff)' },
    { sym: '∧', code: '\\and', tip: 'Logical and (\\and)' },
    { sym: '∨', code: '\\or', tip: 'Logical or (\\or)' },
    { sym: '¬', code: '\\not', tip: 'Logical not (\\not)' },
    { sym: '⟨', code: '\\<', tip: 'Left angle bracket (\\<)' },
    { sym: '⟩', code: '\\>', tip: 'Right angle bracket (\\>)' },
    { sym: '∘', code: '\\o', tip: 'Composition (\\o)' }
  ];

  function findPendingLeanAbbrev(value, cursorPos) {
    const str = String(value || '');
    const pos = typeof cursorPos === 'number' ? Math.max(0, Math.min(str.length, cursorPos)) : str.length;
    const before = str.slice(0, pos);
    const m = before.match(/\\([A-Za-z0-9_<>!=/|-]{1,16})$/);
    if (!m) return null;
    const abbrev = m[1];
    const symbol = LEAN_SYMBOL_MAP[abbrev];
    if (!symbol) return null;
    return {
      start: pos - m[0].length,
      end: pos,
      abbrev,
      symbol
    };
  }

  function expandLeanAbbrevAtCursor(value, cursorPos, appendSpace = false) {
    const pending = findPendingLeanAbbrev(value, cursorPos);
    if (!pending) return null;
    const str = String(value || '');
    const inserted = pending.symbol + (appendSpace ? ' ' : '');
    const nextText = str.slice(0, pending.start) + inserted + str.slice(pending.end);
    return {
      text: nextText,
      cursor: pending.start + inserted.length,
      symbol: pending.symbol,
      abbrev: pending.abbrev
    };
  }

  function attachLeanSymbolInput(inputEl, hintEl) {
    if (!inputEl || inputEl.dataset.lsbLeanSymWired) return;
    inputEl.dataset.lsbLeanSymWired = '1';

    function updateHint() {
      if (!hintEl) return;
      const pending = findPendingLeanAbbrev(inputEl.value, inputEl.selectionStart);
      if (!pending) {
        hintEl.style.display = 'none';
        hintEl.textContent = '';
        return;
      }
      hintEl.style.display = 'inline-flex';
      hintEl.innerHTML = `<span class="lsb-sym-hint-code">\\${escapeHtml(pending.abbrev)}</span><span class="lsb-sym-hint-arr">→</span><strong class="lsb-sym-hint-char">${escapeHtml(pending.symbol)}</strong><span class="lsb-sym-hint-key">Tab / Space</span>`;
    }

    function commitExpansion(appendSpace) {
      const res = expandLeanAbbrevAtCursor(inputEl.value, inputEl.selectionStart, appendSpace);
      if (!res) return false;
      inputEl.value = res.text;
      inputEl.setSelectionRange(res.cursor, res.cursor);
      updateHint();
      try { inputEl.dispatchEvent(new Event('input', { bubbles: true })); } catch (_) {}
      return true;
    }

    inputEl.addEventListener('input', updateHint);
    inputEl.addEventListener('click', updateHint);
    inputEl.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') updateHint();
    });
    inputEl.addEventListener('blur', () => {
      setTimeout(() => {
        if (hintEl) hintEl.style.display = 'none';
      }, 150);
    });
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' || e.key === ' ') {
        const pending = findPendingLeanAbbrev(inputEl.value, inputEl.selectionStart);
        if (pending) {
          e.preventDefault();
          commitExpansion(e.key === ' ');
        }
      }
    });

    if (hintEl) {
      hintEl.addEventListener('mousedown', (e) => {
        e.preventDefault();
        commitExpansion(false);
        inputEl.focus();
      });
    }
  }

  const VOICE_MIC_SVG =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>';
  const VOICE_STOP_SVG =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>';

  function mergeVoiceTranscript(baseText, finalText, interimText) {
    const base = String(baseText || '');
    const spoken = `${String(finalText || '')}${String(interimText || '')}`
      .replace(/\s+/g, ' ')
      .trimStart();
    if (!spoken) return base;
    if (!base) return spoken;
    const sep = /\s$/.test(base) ? '' : ' ';
    return `${base}${sep}${spoken}`;
  }

  function attachVoiceInput({
    inputEl,
    buttonEl,
    statusEl,
    onUpdate,
    onError,
    onPermissionNeeded,
    onListeningChange
  } = {}) {
    const SpeechRec = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;

    if (!SpeechRec || !inputEl || !buttonEl) {
      if (buttonEl) buttonEl.style.display = 'none';
      return {
        supported: false,
        isListening: () => false,
        stop: () => {},
        cancel: () => {}
      };
    }

    let recognition = null;
    let listening = false;
    let sessionId = 0;
    let basePrefix = '';

    function setListeningUi(active) {
      listening = Boolean(active);
      buttonEl.classList.toggle('is-listening', listening);
      buttonEl.setAttribute('aria-pressed', listening ? 'true' : 'false');
      buttonEl.innerHTML = listening ? VOICE_STOP_SVG : VOICE_MIC_SVG;
      buttonEl.title = listening ? 'Stop voice dictation' : 'Dictate with voice (Speech-to-Text)';
      if (statusEl) {
        statusEl.style.display = listening ? 'inline-flex' : 'none';
      }
      if (typeof onListeningChange === 'function') {
        try { onListeningChange(listening); } catch (_) {}
      }
    }

    setListeningUi(false);

    function finishRecognition(mode) {
      sessionId++;
      const rec = recognition;
      recognition = null;
      setListeningUi(false);
      if (rec) {
        try {
          if (mode === 'abort') rec.abort();
          else rec.stop();
        } catch (_) {}
      }
    }

    function startListening() {
      const mySession = ++sessionId;
      basePrefix = String(inputEl.value || '');

      let rec;
      try {
        rec = new SpeechRec();
      } catch (_) {
        if (typeof onError === 'function') onError('Speech recognition is unavailable in this browser.');
        return;
      }

      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = (typeof navigator !== 'undefined' && navigator.language) ? navigator.language : 'en-US';
      recognition = rec;

      rec.onstart = () => {
        if (mySession !== sessionId) return;
        setListeningUi(true);
        try { inputEl.focus(); } catch (_) {}
      };

      rec.onresult = (event) => {
        if (mySession !== sessionId) return;
        let finals = '';
        let interims = '';
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res?.[0]?.transcript || '';
          if (res?.isFinal) finals += text;
          else interims += text;
        }
        const merged = mergeVoiceTranscript(basePrefix, finals, interims);
        inputEl.value = merged;
        try {
          inputEl.setSelectionRange(merged.length, merged.length);
          inputEl.scrollTop = inputEl.scrollHeight;
        } catch (_) {}
        if (typeof onUpdate === 'function') onUpdate(merged);
      };

      rec.onerror = (event) => {
        if (mySession !== sessionId) return;
        const code = event?.error || 'unknown';
        finishRecognition('abort');
        if (code === 'aborted') return;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          if (typeof onPermissionNeeded === 'function') {
            onPermissionNeeded(code);
          } else if (typeof onError === 'function') {
            onError('Microphone permission is required for voice dictation.');
          }
          return;
        }
        const messages = {
          'no-speech': 'No speech detected — try speaking closer to your mic.',
          'audio-capture': 'No microphone found on this device.',
          network: 'Speech recognition requires an internet connection.'
        };
        if (typeof onError === 'function') {
          onError(messages[code] || `Voice dictation error (${code}).`);
        }
      };

      rec.onend = () => {
        if (mySession !== sessionId) return;
        recognition = null;
        setListeningUi(false);
      };

      try {
        setListeningUi(true);
        rec.start();
      } catch (err) {
        finishRecognition('abort');
        if (typeof onError === 'function') {
          onError(err?.message || 'Could not start voice dictation.');
        }
      }
    }

    buttonEl.addEventListener('click', () => {
      if (listening) {
        finishRecognition('stop');
        try { inputEl.focus(); } catch (_) {}
      } else {
        startListening();
      }
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => {
        if (listening) finishRecognition('abort');
      });
    }

    return {
      supported: true,
      isListening: () => listening,
      stop: () => finishRecognition('stop'),
      cancel: () => finishRecognition('abort')
    };
  }

  function buildFallbackWidget(spec, callbacks = {}) {
    // Presentation-safe fallback: NEVER dump raw JSON syntax onto the screen.
    if (!spec || typeof spec !== 'object') return null;

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-fallback';

    const title = spec.title || spec.concept || spec.heading || spec.question || '';
    if (title) {
      const header = document.createElement('div');
      header.className = 'lsb-genui-head';
      header.innerHTML = `<span class="lsb-genui-tag">Note</span><span class="lsb-genui-title">${formatInlineCode(String(title))}</span>`;
      card.appendChild(header);
    }

    let renderedAnything = Boolean(title);

    if (typeof spec.code === 'string' && spec.code.trim()) {
      card.appendChild(createCodeCardEl(spec.code, spec.lang || spec.language || 'lean', callbacks.onCopy, callbacks.onRunLean));
      renderedAnything = true;
    }

    const bodyText = spec.summary || spec.explanation || spec.description || spec.content || spec.body || spec.note || '';
    if (typeof bodyText === 'string' && bodyText.trim()) {
      const p = document.createElement('div');
      p.className = 'lsb-genui-note';
      p.innerHTML = renderMarkdownHtml(bodyText);
      wireCodeBlockActions(p, callbacks);
      card.appendChild(p);
      renderedAnything = true;
    }

    // If the object holds an array of sub-items with text/code, render them cleanly
    for (const val of Object.values(spec)) {
      if (!Array.isArray(val) || !val.length) continue;
      for (const item of val) {
        if (typeof item === 'string' && item.trim()) {
          const line = document.createElement('div');
          line.className = 'lsb-genui-note';
          line.innerHTML = formatInlineCode(item);
          card.appendChild(line);
          renderedAnything = true;
        } else if (item && typeof item === 'object') {
          if (typeof item.code === 'string' && item.code.trim()) {
            card.appendChild(createCodeCardEl(item.code, item.language || item.lang || item.name || 'lean', callbacks.onCopy, callbacks.onRunLean));
            renderedAnything = true;
          }
          const txt = item.explain || item.description || item.note || item.text || item.body || '';
          if (typeof txt === 'string' && txt.trim()) {
            const note = document.createElement('div');
            note.className = 'lsb-genui-note';
            note.innerHTML = formatInlineCode(txt);
            card.appendChild(note);
            renderedAnything = true;
          }
        }
      }
    }

    return renderedAnything ? card : null;
  }

  /**
   * Coalesce high-frequency SSE token bursts into smooth ~20fps frame renders
   * so long AI streams never thrash layout or steal CPU from Monaco / scrolling.
   */
  function createStreamScheduler(renderFn, minIntervalMs = 48) {
    let rafId = null;
    let timerId = null;
    let dirty = false;
    let lastRun = 0;

    function runNow() {
      rafId = null;
      timerId = null;
      if (!dirty) return;
      dirty = false;
      lastRun = Date.now();
      renderFn();
    }

    function schedule() {
      dirty = true;
      if (rafId !== null || timerId !== null) return;
      const elapsed = Date.now() - lastRun;
      if (elapsed >= minIntervalMs) {
        if (typeof requestAnimationFrame === 'function') {
          rafId = requestAnimationFrame(runNow);
        } else {
          timerId = setTimeout(runNow, 0);
        }
      } else {
        timerId = setTimeout(() => {
          timerId = null;
          if (!dirty) return;
          if (typeof requestAnimationFrame === 'function') {
            rafId = requestAnimationFrame(runNow);
          } else {
            runNow();
          }
        }, minIntervalMs - elapsed);
      }
    }

    function flush() {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (dirty) {
        dirty = false;
        lastRun = Date.now();
        renderFn();
      }
    }

    function cancel() {
      dirty = false;
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
    }

    return { schedule, flush, cancel };
  }

  const api = {
    parseSegments,
    renderMarkdownHtml,
    renderMessageInto,
    createStreamingRenderer,
    splitStreamingMarkdownChunks,
    highlightLineHtml,
    buildHighlightedCodeHtml,
    createCodeCardEl,
    buildPlaygroundUrl,
    isLeanLang,
    escapeHtml,
    createStreamScheduler,
    LEAN_SYMBOL_MAP,
    LEAN_QUICK_SYMBOLS,
    findPendingLeanAbbrev,
    expandLeanAbbrevAtCursor,
    attachLeanSymbolInput,
    mergeVoiceTranscript,
    attachVoiceInput,
    hasLeanSorry,
    extractGoalState,
    analyzeLeanInspection,
    buildGoalDiff,
    checkFixPreservesIntent
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.LSB_GENUI = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
