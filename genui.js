/* ==========================================================================
   Lean Lens — Safe Generative UI (GenUI) Parser, Markdown & Widget Renderer
   MV3 CSP-safe: renders typed interactive UI widgets from ```genui JSON
   blocks with zero eval() or arbitrary script execution.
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

  /**
   * Split raw AI markdown into an ordered sequence of segments:
   * - { type: 'markdown', content }
   * - { type: 'genui', spec, raw }
   * - { type: 'genui_streaming', raw }
   */
  function parseSegments(rawText) {
    const text = String(rawText || '');
    const segments = [];
    const fenceRegex = /```genui\s*\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = fenceRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        const md = text.slice(lastIndex, match.index).trim();
        if (md) segments.push({ type: 'markdown', content: md });
      }
      const jsonStr = match[1].trim();
      const parsed = tryParseJson(jsonStr);
      if (parsed && typeof parsed === 'object' && parsed.type) {
        segments.push({ type: 'genui', spec: parsed, raw: jsonStr });
      } else {
        // Fallback: if model emitted invalid JSON, keep readable text rather than crashing
        segments.push({ type: 'markdown', content: '```json\n' + jsonStr + '\n```' });
      }
      lastIndex = fenceRegex.lastIndex;
    }

    const tail = text.slice(lastIndex);
    // Detect an unclosed ```genui block currently streaming in
    const openIdx = tail.search(/```genui(?:\s|\n|$)/);
    if (openIdx !== -1) {
      const before = tail.slice(0, openIdx).trim();
      if (before) segments.push({ type: 'markdown', content: before });
      segments.push({ type: 'genui_streaming', raw: tail.slice(openIdx) });
    } else {
      const trimmed = tail.trim();
      if (trimmed) segments.push({ type: 'markdown', content: trimmed });
    }

    return segments;
  }

  function tryParseJson(str) {
    try {
      return JSON.parse(str);
    } catch (_) {
      // Tolerate trailing commas occasionally emitted by LLMs
      try {
        const cleaned = str.replace(/,\s*([}\]])/g, '$1');
        return JSON.parse(cleaned);
      } catch (__) {
        return null;
      }
    }
  }

  /**
   * Minimal, XSS-safe Markdown-to-HTML renderer for tutor explanations.
   */
  function renderMarkdownHtml(md) {
    const src = String(md || '').replace(/\r\n/g, '\n');
    // Extract fenced code blocks first so inline formatting never touches code
    const codeBlocks = [];
    const placeholderSrc = src.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: lang || '', code: code.replace(/\n$/, '') });
      return `\u0000CODEBLOCK_${idx}\u0000`;
    });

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
      // Inline code
      s = s.replace(/`([^`]+)`/g, '<code class="lsb-inline-code">$1</code>');
      // Bold
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      // Italic
      s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
      return s;
    }

    for (const rawLine of lines) {
      const line = rawLine;
      const trimmed = line.trim();

      const cbMatch = trimmed.match(/^\u0000CODEBLOCK_(\d+)\u0000$/);
      if (cbMatch) {
        closeLists();
        const block = codeBlocks[Number(cbMatch[1])];
        const langBadge = block.lang ? `<span class="lsb-code-lang">${escapeHtml(block.lang)}</span>` : '';
        out.push(
          `<div class="lsb-code-wrap">${langBadge}<pre class="lsb-code-block"><code>${escapeHtml(block.code)}</code></pre></div>`
        );
        continue;
      }

      if (!trimmed) {
        closeLists();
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

      const olMatch = trimmed.match(/^\d+\.\s+(.*)$/);
      if (olMatch) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        if (!inOl) { out.push('<ol class="lsb-md-list">'); inOl = true; }
        out.push(`<li>${inlineFmt(olMatch[1])}</li>`);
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
   * @param {HTMLElement} container
   * @param {string} rawText
   * @param {{ onUserSubmit?: (msg: string) => void, onCopy?: (txt: string) => void }} callbacks
   */
  function renderMessageInto(container, rawText, callbacks = {}) {
    container.textContent = '';
    const segments = parseSegments(rawText);

    for (const seg of segments) {
      if (seg.type === 'markdown') {
        const div = document.createElement('div');
        div.className = 'lsb-md';
        div.innerHTML = renderMarkdownHtml(seg.content);
        container.appendChild(div);
      } else if (seg.type === 'genui_streaming') {
        const loader = document.createElement('div');
        loader.className = 'lsb-genui-card lsb-genui-loading';
        loader.innerHTML = '<span class="lsb-spinner"></span><span>Building interactive widget...</span>';
        container.appendChild(loader);
      } else if (seg.type === 'genui') {
        const widget = buildWidget(seg.spec, callbacks);
        if (widget) container.appendChild(widget);
      }
    }
  }

  function buildWidget(spec, callbacks) {
    const type = String(spec.type || '').toLowerCase();
    switch (type) {
      case 'prompt_input':
      case 'input':
      case 'choices':
        return buildPromptInputWidget(spec, callbacks);
      case 'compare':
        return buildCompareWidget(spec, callbacks);
      case 'stepper':
      case 'trace':
        return buildStepperWidget(spec);
      case 'quiz':
        return buildQuizWidget(spec, callbacks);
      case 'diagram':
      case 'slots':
        return buildDiagramWidget(spec);
      default:
        return buildFallbackWidget(spec);
    }
  }

  // ---- Widget 1: Interactive User-Input / Choice Card (`prompt_input`) ----
  function buildPromptInputWidget(spec, callbacks) {
    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-prompt';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    header.innerHTML = `<span class="lsb-genui-tag">Interactive Prompt</span><span class="lsb-genui-title">${escapeHtml(spec.title || 'Your turn')}</span>`;
    card.appendChild(header);

    if (spec.subtitle) {
      const sub = document.createElement('div');
      sub.className = 'lsb-genui-sub';
      sub.textContent = spec.subtitle;
      card.appendChild(sub);
    }

    const mode = spec.mode || (Array.isArray(spec.options) && spec.options.length ? 'single' : 'text');
    let submitted = false;
    const selectedMulti = new Set();

    function fireSubmit(value) {
      const cleaned = String(value || '').trim();
      if (!cleaned || submitted) return;
      submitted = true;
      card.classList.add('lsb-genui-submitted');
      const status = document.createElement('div');
      status.className = 'lsb-genui-sent';
      status.textContent = `Sent: "${cleaned}"`;
      card.appendChild(status);
      if (typeof callbacks.onUserSubmit === 'function') {
        callbacks.onUserSubmit(cleaned);
      }
    }

    if (Array.isArray(spec.options) && spec.options.length > 0) {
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
          if (selectedMulti.size > 0) {
            fireSubmit(Array.from(selectedMulti).join('; '));
          }
        });
        card.appendChild(sendMulti);
      }
    }

    // Inline text/code input (always shown for `text` mode or when `allowCustom` != false)
    if (mode === 'text' || spec.allowCustom !== false) {
      const form = document.createElement('form');
      form.className = 'lsb-genui-input-row';

      const input = document.createElement(spec.multiline ? 'textarea' : 'input');
      if (!spec.multiline) input.type = 'text';
      else input.rows = 2;
      input.className = 'lsb-genui-text-input';
      input.placeholder = spec.placeholder || (mode === 'text' ? 'Type your answer or code here...' : 'Or type your own reply...');

      const btn = document.createElement('button');
      btn.type = 'submit';
      btn.className = 'lsb-genui-primary-btn';
      btn.textContent = spec.submitLabel || 'Send';

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (input.value.trim()) {
          fireSubmit(input.value.trim());
          input.disabled = true;
          btn.disabled = true;
        }
      });

      form.appendChild(input);
      form.appendChild(btn);
      card.appendChild(form);
    }

    return card;
  }

  // ---- Widget 2: Side-by-Side Language Comparison (`compare`) ----
  function buildCompareWidget(spec, callbacks) {
    const tabs = Array.isArray(spec.tabs) ? spec.tabs : [];
    if (!tabs.length) return buildFallbackWidget(spec);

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

    let activeIdx = 0;

    function renderTab(idx) {
      activeIdx = idx;
      tabBar.querySelectorAll('button').forEach((b, i) => {
        b.classList.toggle('active', i === idx);
      });
      const t = tabs[idx];
      body.textContent = '';

      const pre = document.createElement('pre');
      pre.className = 'lsb-code-block';
      const code = document.createElement('code');
      code.textContent = t.code || '';
      pre.appendChild(code);
      body.appendChild(pre);

      const foot = document.createElement('div');
      foot.className = 'lsb-genui-compare-foot';

      const note = document.createElement('span');
      note.className = 'lsb-genui-note';
      note.textContent = t.note || '';
      foot.appendChild(note);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'lsb-genui-mini-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', () => {
        if (typeof callbacks.onCopy === 'function') callbacks.onCopy(t.code || '');
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1200);
      });
      foot.appendChild(copyBtn);
      body.appendChild(foot);
    }

    tabs.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lsb-genui-tab';
      btn.textContent = t.lang || `Tab ${idx + 1}`;
      btn.addEventListener('click', () => renderTab(idx));
      tabBar.appendChild(btn);
    });

    card.appendChild(tabBar);
    card.appendChild(body);
    renderTab(0);
    return card;
  }

  // ---- Widget 3: Interactive Step-by-Step Evaluation Tracer (`stepper`) ----
  function buildStepperWidget(spec) {
    const steps = Array.isArray(spec.steps) ? spec.steps : [];
    if (!steps.length) return buildFallbackWidget(spec);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-stepper';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    header.innerHTML = `<span class="lsb-genui-tag">Step Trace</span><span class="lsb-genui-title">${escapeHtml(spec.title || 'Step-by-Step Trace')}</span>`;
    card.appendChild(header);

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
    nextBtn.textContent = 'Next Step →';

    controls.appendChild(prevBtn);
    controls.appendChild(counter);
    controls.appendChild(nextBtn);
    card.appendChild(controls);

    let idx = 0;

    function renderStep() {
      const st = steps[idx];
      stage.textContent = '';

      const lbl = document.createElement('div');
      lbl.className = 'lsb-genui-step-label';
      lbl.textContent = `Step ${idx + 1}: ${st.label || ''}`;
      stage.appendChild(lbl);

      if (st.code) {
        const pre = document.createElement('pre');
        pre.className = 'lsb-code-block';
        const code = document.createElement('code');
        code.textContent = st.code;
        pre.appendChild(code);
        stage.appendChild(pre);
      }

      if (st.explain) {
        const exp = document.createElement('div');
        exp.className = 'lsb-genui-step-explain';
        exp.textContent = st.explain;
        stage.appendChild(exp);
      }

      counter.textContent = `${idx + 1} / ${steps.length}`;
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === steps.length - 1;
      nextBtn.textContent = idx === steps.length - 1 ? 'Done ✓' : 'Next Step →';
    }

    prevBtn.addEventListener('click', () => {
      if (idx > 0) { idx--; renderStep(); }
    });
    nextBtn.addEventListener('click', () => {
      if (idx < steps.length - 1) { idx++; renderStep(); }
    });

    renderStep();
    return card;
  }

  // ---- Widget 4: Interactive Mini-Quiz (`quiz`) ----
  function buildQuizWidget(spec, callbacks) {
    const options = Array.isArray(spec.options) ? spec.options : [];
    if (!options.length) return buildFallbackWidget(spec);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-quiz';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    header.innerHTML = `<span class="lsb-genui-tag">Quick Check</span><span class="lsb-genui-title">${escapeHtml(spec.question || 'Check your understanding')}</span>`;
    card.appendChild(header);

    const list = document.createElement('div');
    list.className = 'lsb-genui-quiz-list';

    const feedback = document.createElement('div');
    feedback.className = 'lsb-genui-quiz-feedback';
    feedback.style.display = 'none';

    const correctIdx = typeof spec.answerIndex === 'number' ? spec.answerIndex : 0;
    let answered = false;

    options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lsb-genui-quiz-opt';
      btn.textContent = String(opt);
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const isCorrect = i === correctIdx;
        btn.classList.add(isCorrect ? 'correct' : 'wrong');
        if (!isCorrect && list.children[correctIdx]) {
          list.children[correctIdx].classList.add('correct');
        }
        feedback.style.display = 'block';
        feedback.textContent = '';

        const msg = document.createElement('div');
        msg.className = isCorrect ? 'lsb-quiz-ok' : 'lsb-quiz-no';
        msg.textContent = (isCorrect ? '✓ Spot on! ' : '✗ Not quite — ') + (spec.explanation || '');
        feedback.appendChild(msg);

        if (!isCorrect && typeof callbacks.onUserSubmit === 'function') {
          const whyBtn = document.createElement('button');
          whyBtn.type = 'button';
          whyBtn.className = 'lsb-genui-mini-btn';
          whyBtn.style.marginTop = '6px';
          whyBtn.textContent = 'Ask tutor to explain why →';
          whyBtn.addEventListener('click', () => {
            callbacks.onUserSubmit(`I picked "${opt}" for "${spec.question}" instead of "${options[correctIdx]}". Can you explain why slowly?`);
            whyBtn.disabled = true;
          });
          feedback.appendChild(whyBtn);
        }
      });
      list.appendChild(btn);
    });

    card.appendChild(list);
    card.appendChild(feedback);
    return card;
  }

  // ---- Widget 5: Visual Slot / Flow Diagram (`diagram`) ----
  function buildDiagramWidget(spec) {
    const nodes = Array.isArray(spec.nodes) ? spec.nodes : [];
    if (!nodes.length) return buildFallbackWidget(spec);

    const card = document.createElement('div');
    card.className = 'lsb-genui-card lsb-genui-diagram';

    const header = document.createElement('div');
    header.className = 'lsb-genui-head';
    header.innerHTML = `<span class="lsb-genui-tag">Visual</span><span class="lsb-genui-title">${escapeHtml(spec.title || 'Visual Breakdown')}</span>`;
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
        body.textContent = n.body;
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
    return card;
  }

  function buildFallbackWidget(spec) {
    const pre = document.createElement('pre');
    pre.className = 'lsb-code-block';
    pre.textContent = JSON.stringify(spec, null, 2);
    return pre;
  }

  const api = {
    parseSegments,
    renderMarkdownHtml,
    renderMessageInto,
    escapeHtml
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.LSB_GENUI = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
