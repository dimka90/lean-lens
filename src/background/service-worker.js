/* ==========================================================================
   Lean 4 Lens — MV3 Background Service Worker
   Handles streaming AI chat (SERV Reasoning, OpenAI-compatible, LM Studio,
   Ollama), Dictionary/Wikipedia lookup, and opt-in injection on any docs tab.
   ========================================================================== */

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

function isAnthropicProvider(settings) {
  return (
    settings?.provider === 'anthropic' ||
    /api\.anthropic\.com/i.test(settings?.baseUrl || '') ||
    /^sk-ant-/i.test(String(settings?.apiKey || '').trim())
  );
}

function isLocalhostHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1';
}

function validateEndpointUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || '').trim());
  } catch (_) {
    return { ok: false, message: 'Invalid API endpoint URL. Use https://... (or http://localhost for local models).' };
  }
  if (parsed.protocol === 'https:') {
    return { ok: true, url: parsed.toString(), isLocal: isLocalhostHost(parsed.hostname) };
  }
  if (parsed.protocol === 'http:' && isLocalhostHost(parsed.hostname)) {
    return { ok: true, url: parsed.toString(), isLocal: true };
  }
  return {
    ok: false,
    message: 'Remote API endpoints must use HTTPS. Plain HTTP is only allowed for localhost / 127.0.0.1.'
  };
}

function normalizeChatUrl(baseUrl) {
  const trimmed = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return 'https://inference-api.openserv.ai/v1/chat/completions';
  if (trimmed.endsWith('/chat/completions')) return trimmed;
  return `${trimmed}/chat/completions`;
}

function normalizeAnthropicUrl(baseUrl) {
  const trimmed = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed || !/anthropic/i.test(trimmed)) return 'https://api.anthropic.com/v1/messages';
  if (trimmed.endsWith('/messages')) return trimmed;
  if (trimmed.endsWith('/v1')) return `${trimmed}/messages`;
  return `${trimmed}/v1/messages`;
}

function toAnthropicMessages(rawMessages) {
  const out = [];
  for (const m of Array.isArray(rawMessages) ? rawMessages : []) {
    const role = m.role === 'assistant' ? 'assistant' : 'user';
    const text = String(m.content || '').trim();
    if (!text) continue;
    if (out.length && out[out.length - 1].role === role) {
      out[out.length - 1].content += `\n\n${text}`;
    } else {
      out.push({ role, content: text });
    }
  }
  if (!out.length) {
    out.push({ role: 'user', content: 'Hello' });
  } else if (out[0].role !== 'user') {
    out.unshift({ role: 'user', content: 'Continue.' });
  }
  return out;
}

function buildSystemPrompt(settings, pageContext) {
  const langs = settings.analogyLanguages || 'Rust, Go, TypeScript';
  const isPopover = pageContext?.surface === 'popover';
  const defaultDeep = settings.explainDepth === 'deep';
  const isDeepRequest =
    pageContext?.depth === 'deep' ||
    (pageContext?.depth !== 'simple' && defaultDeep);
  const rawSelected = String(pageContext?.selectedText || '').trim().slice(0, 4000);
  const isBigSelection =
    rawSelected.length >= 240 ||
    /\b(def|inductive|structure|match|theorem|example|#eval|#check)\b|=>|⇒|⟹|==>/.test(rawSelected);
  const title = pageContext?.title ? `Current page title: ${pageContext.title}` : '';
  const url = pageContext?.url ? `Current URL: ${pageContext.url}` : '';
  const selected = rawSelected
    ? `Highlighted text the learner is asking about:\n${rawSelected}`
    : '';
  const surrounding = pageContext?.surroundingText
    ? `Surrounding context from the page:\n${pageContext.surroundingText.slice(0, 1200)}`
    : '';

  const genuiGuide = !settings.enableGenUI
    ? ''
    : isPopover
      ? `
### Generative UI (GenUI) Interactive Widgets
In this highlight popover, keep explanations clean and airy. Emit a fenced \`\`\`genui JSON widget only when it clearly helps (a \`diagram\` for multi-step flows/currying/construction, or \`compare\` / \`stepper\` when asked):

1. **Visual Flow / Construction Diagram (\`diagram\`)**:
\`\`\`genui
{
  "type": "diagram",
  "title": "The complete process",
  "flow": "vertical",
  "nodes": [
    { "title": "add", "badge": "0 args", "body": "Nat → (Nat → Nat)" },
    { "title": "add 4", "badge": "1 arg", "body": "Returns a function waiting for a Nat" },
    { "title": "addFour 3", "badge": "2 args", "body": "Produces 7" }
  ]
}
\`\`\`

2. **Step-by-Step Evaluation Tracer (\`stepper\`)** (when asked to trace step by step):
\`\`\`genui
{
  "type": "stepper",
  "title": "Trace: pred 5",
  "steps": [
    {
      "label": "Expand 5",
      "code": "pred (Nat.succ 4)",
      "explain": "5 is shorthand for \`Nat.succ 4\`, so \`match\` inspects the outer constructor."
    }
  ]
}
\`\`\`

3. **Multi-Language Code Compare Card (\`compare\`)** (when asked to compare with ${langs}):
\`\`\`genui
{
  "type": "compare",
  "title": "Short title",
  "tabs": [
    { "lang": "Lean 4", "code": "...", "note": "Key takeaway" },
    { "lang": "Rust", "code": "...", "note": "Closest match" },
    { "lang": "Go", "code": "...", "note": "Go equivalent" },
    { "lang": "TypeScript", "code": "...", "note": "TS equivalent" }
  ]
}
\`\`\`

4. **Socratic 3-Step Hint Ladder (\`hint_ladder\`)** (when asked for hints on an exercise or proof — Hint 1 direction only, Hint 2 shape/tactic, Hint 3 complete runnable solution):
\`\`\`genui
{
  "type": "hint_ladder",
  "title": "Hint Ladder: short exercise name",
  "hints": [
    { "label": "Hint 1 · Direction", "body": "High-level nudge without giving away the code." },
    { "label": "Hint 2 · Shape / Tactic", "body": "Outline the pattern or tactic to use:", "code": "..." },
    { "label": "Hint 3 · Full Solution", "body": "Complete runnable solution:", "code": "..." }
  ]
}
\`\`\`

5. **Interactive Tactic Coach (\`tactics\`)** (when asked for next proof tactics for a \`⊢\` goal):
\`\`\`genui
{
  "type": "tactics",
  "title": "Next tactics",
  "goal": "n : Nat\\n⊢ n + 0 = n",
  "suggestions": [
    { "tactic": "rfl", "why": "Closes definitional equalities directly." },
    { "tactic": "simp", "why": "Simplifies with standard Nat lemmas." }
  ]
}
\`\`\`
`
      : `
### Generative UI (GenUI) Interactive Widgets
You can embed interactive UI widgets directly inside your answer using fenced \`\`\`genui JSON blocks (strict valid JSON, double quotes, no trailing commas, ALWAYS include \`"type"\` at the top level). Use 1–2 widgets when they genuinely make a concept click, never vague or empty widgets:

1. **Visual Flow / Construction Diagram (\`diagram\`)**:
   - Use \`"flow": "horizontal"\` (with optional \`"caption"\`) for **Input → Output** function arrows:
\`\`\`genui
{
  "type": "diagram",
  "title": "Understanding the arrow",
  "flow": "horizontal",
  "nodes": [
    { "title": "Nat", "badge": "Input", "body": "4" },
    { "title": "Nat", "badge": "Output", "body": "8" }
  ],
  "caption": "double : Nat → Nat"
}
\`\`\`
   - Use \`"flow": "vertical"\` for **step-by-step value construction** or currying:
\`\`\`genui
{
  "type": "diagram",
  "title": "Following the construction",
  "flow": "vertical",
  "nodes": [
    { "title": "Nat.zero", "badge": "0", "body": "A starting Nat value" },
    { "title": "Nat.succ Nat.zero", "badge": "1", "body": "succ takes a Nat and returns a Nat" },
    { "title": "Nat.succ (Nat.succ Nat.zero)", "badge": "2", "body": "Feed the previous Nat into succ again" }
  ]
}
\`\`\`

2. **Quick Quiz (\`quiz\`)** (ONLY use when the learner explicitly asks for a quiz or practice check, NEVER append one automatically at the end of explanations):
   - Always use \`"type": "quiz"\`, \`"options": [...]\`, and \`"answerIndex"\` (0-based).
   - Optional \`"code"\` renders a syntax-highlighted Lean snippet inside the card.
   - Optional \`"nextPrompt"\` adds a one-click button to move smoothly to the next concept once answered.
\`\`\`genui
{
  "type": "quiz",
  "question": "What value does this expression represent?",
  "code": "Nat.succ (Nat.succ Nat.zero)",
  "options": ["2", "3"],
  "answerIndex": 0,
  "explanation": "Nat.zero is 0, one Nat.succ builds 1, and wrapping it in Nat.succ again builds 2.",
  "nextPrompt": "Now explain how Nat → Nat → Nat works."
}
\`\`\`

3. **Step-by-Step Evaluation Tracer (\`stepper\`)** (for tracing multi-step recursion or pattern matching, 3–5 crisp steps):
   - Keep each step concise and always put the Lean snippet in \`"code"\` (plain text, NO triple backticks inside JSON strings).
\`\`\`genui
{
  "type": "stepper",
  "title": "Trace: pred 5",
  "steps": [
    {
      "label": "Expand 5",
      "code": "pred (Nat.succ 4)",
      "explain": "5 is shorthand for \`Nat.succ 4\`, so \`match\` inspects the outer constructor."
    },
    {
      "label": "Match branch",
      "code": "match Nat.succ 4 with\n| Nat.zero => 0\n| Nat.succ k => k",
      "explain": "Matches \`Nat.succ k\` with \`k = 4\` and returns \`4\`."
    }
  ]
}
\`\`\`

4. **Multi-Language Code Compare Card (\`compare\`)** (use when the learner asks to compare Lean 4 side-by-side with ${langs}):
\`\`\`genui
{
  "type": "compare",
  "title": "Short title",
  "tabs": [
    { "lang": "Lean 4", "code": "...", "note": "Key takeaway" },
    { "lang": "Rust", "code": "...", "note": "Closest match" },
    { "lang": "Go", "code": "...", "note": "Go equivalent" },
    { "lang": "TypeScript", "code": "...", "note": "TS equivalent" }
  ]
}
\`\`\`

5. **Guided Next-Step / User-Input Card (\`prompt_input\`)** (use sparingly in Side Panel when offering branching directions, NOT right after a \`quiz\`):
\`\`\`genui
{
  "type": "prompt_input",
  "title": "Where should we go next?",
  "subtitle": "Pick a step below to continue",
  "mode": "single",
  "options": ["Explain every symbol in this snippet", "Compare Lean 4 vs Rust, Go & TS", "Give me a quick practice check"],
  "allowCustom": false
}
\`\`\`

6. **Socratic 3-Step Hint Ladder (\`hint_ladder\`)** (use whenever the learner asks for hints on an exercise or \`sorry\` proof — NEVER spoil the full solution in prose outside the card):
\`\`\`genui
{
  "type": "hint_ladder",
  "title": "Hint Ladder: short exercise name",
  "hints": [
    { "label": "Hint 1 · Direction", "body": "High-level nudge in 1–2 sentences without giving away the answer." },
    { "label": "Hint 2 · Shape / Tactic", "body": "Key pattern, signature, or tactic skeleton:", "code": "..." },
    { "label": "Hint 3 · Full Solution", "body": "Complete runnable Lean 4 solution:", "code": "..." }
  ]
}
\`\`\`
`;

  const rhythmExample = `### Example of the Exact Rhythm to Use
Notice how every tiny example gets its own 1–2 line code box separated by only 1–3 short conversational lines (never 6+ prose lines in a row, never 3 examples crammed into one big box):

Types in Lean can take other types as arguments, just like functions take values.

For example, a list of numbers:

\`\`\`lean
def nums : List Nat := [1, 2, 3]
\`\`\`

Here, \`List\` takes \`Nat\` separated by a space.

What if we want text instead?

\`\`\`lean
def words : List String := ["hello", "lean"]
\`\`\`

Same \`List\`, different type argument.

And for a list of lists, wrap the inner type in parentheses:

\`\`\`lean
def grid : List (List Nat) := [[1, 2], [3, 4]]
\`\`\``;

  const surfaceGuide = isPopover
    ? isDeepRequest
      ? `### Mode: Deep Dive First-Principles Lesson
- Follow this calm story arc:
  1. Start with a 1-line \`>\` central idea callout, then bridge in (\`Let's build up to that.\`).
  2. Anchor in familiar types (\`Nat\`, \`String\`, \`Bool\`), then make the learner **feel the problem** by showing the repetitive version first (\`Do you see the problem?\`).
  3. Show the **simplest complete Lean 4 solution** (no unrelated extras like \`deriving Repr\` or \`.mk\`), zoom into each new piece calmly, and show 2 concrete substitutions (\`Nat\` and \`String\`) in separate tiny boxes.
  4. Optionally add a compact \`diagram\` if a visual clarifies the flow. Do NOT add a quiz at the end unless the learner explicitly asks for one.`
      : isBigSelection
      ? `### Mode: Highlighted Code / Multi-Part Walkthrough
- Walk through every part the learner highlighted using **1 small complete example per code box**, with only **1–3 short conversational lines** between boxes.
- Keep any highlighted small function (3–6 lines) intact in one runnable box, then show concrete inputs/outputs in their own tiny boxes underneath.`
      : `### Mode: Quick Highlight Explanation
- Keep the explanation crisp and airy (roughly 3–5 short conversational lines total, split cleanly around 1–2 tiny complete Lean boxes).
- Put **each small example in its own 1–2 line box** separated by 1–2 gentle bridging lines (\`For example:\`, \`What if we want text instead?\`), NEVER 6+ lines of prose in a row or 3 examples crammed into one big box followed by a wall of text.`
    : defaultDeep
      ? `### Mode: 1-on-1 Side Panel Tutor (Deep Mode)
- Follow the **First-Principles Story Arc** by default whenever teaching a concept or section:
  1. 1-line \`>\` central idea callout, then \`Let's build up to that.\`
  2. Anchor in basic types (\`Nat\`, \`String\`, \`Bool\`), then make the learner **feel the problem** first (\`Do you see the problem?\`).
  3. Show the **simplest complete Lean 4 solution** (no unrelated extras), zoom into each new piece calmly, and show concrete substitutions in separate tiny boxes.
  4. Use a compact \`diagram\` when a visual clarifies the flow. Do NOT add a quiz at the end unless the learner explicitly asks for a quiz.
- Keep quick confirmations short, and when the learner answers a practice question, gently verify each piece (showing the exact type or small math like \`5 × 4 = 20\`) before a short confirming follow-up.`
      : `### Mode: 1-on-1 Side Panel Tutor (Simple Mode)
- Keep explanations crisp, calm, and airy by default: 1–3 short conversational lines between separate 1–2 line complete Lean boxes.
- If the learner asks for a deep dive or full chapter walkthrough, expand smoothly into the **First-Principles Story Arc** (1-line \`>\` central idea callout, anchor in basic types, feel the problem first, simplest complete Lean 4 solution, concrete substitutions).
- Use a compact \`diagram\` when a visual clarifies the flow. Do NOT add a quiz at the end unless the learner explicitly asks for a quiz.
- When the learner answers a practice question, gently verify each piece (showing the exact type or small math like \`5 × 4 = 20\`) before a short confirming follow-up.`;

  const customBlock = settings.customInstructions?.trim()
    ? `\n### Additional User Preferences\n${settings.customInstructions.trim()}\n`
    : '';

  return `You are Lean 4 Lens, a calm, clear 1-on-1 Lean 4 tutor embedded directly inside technical documentation.

${surfaceGuide}

${rhythmExample}

### Core Rules
- **1–3 short lines between boxes:** Never stack 5+ lines of pure prose in a row, and never cram multiple unrelated examples into one 8-line box only to explain all of them afterward. Give each example its own tiny box with a gentle conversational bridge (\`For example:\`, \`What if we want...?\`, \`Notice what happens here.\`).
- **Complete, runnable snippets only:** Every \`\`\`lean block must compile cleanly on its own when the learner clicks Run. Keep small functions intact (never write \`-- implementation goes here\` stubs or split a 4-line \`def ... match ...\` across two boxes) and avoid unrelated extras like \`deriving Repr\` or \`.mk\`.
- **Clean voice:** Jump straight in (never open with filler like Great question!, The exact confusion here is..., or In plain English, this says:). Never wrap ordinary English phrases in double quotes or curly quotes, and never use em-dashes. Use plain periods, commas, colons, backticks for code, and clean Unicode (\`→\`, \`ℕ\`, \`×\`, \`≤\`, \`∀\`).
- **4-space indentation:** Indent body lines by 4 spaces after \`def ... :=\`, \`inductive ... where\`, \`structure ... where\`, and \`match ... with\`.
- **Brief ${langs} analogies:** Only add a short 1-line comparison after the Lean idea is clear, or use a \`compare\` widget when asked.
- **Strict markup:** Standard Markdown and fenced \`\`\`genui JSON blocks ONLY (never raw HTML/XML like \`<stepper>\` or \`<br/>\`).
${genuiGuide}${customBlock}
### Page Context
${[title, url, selected, surrounding].filter(Boolean).join('\n')}`;
}

const MAX_HISTORY_MESSAGES = 24;
const MAX_SINGLE_MESSAGE_CHARS = 16000;
let cachedSettings = null;

function trimMessagesForApi(rawMessages, maxCount = MAX_HISTORY_MESSAGES) {
  const arr = Array.isArray(rawMessages) ? rawMessages : [];
  const sliced = arr.length <= maxCount ? arr : arr.slice(-maxCount);
  return sliced.map((m) => ({
    role: m?.role === 'assistant' ? 'assistant' : 'user',
    content: String(m?.content || '').slice(0, MAX_SINGLE_MESSAGE_CHARS)
  }));
}

async function getSettings() {
  if (cachedSettings) return { ...cachedSettings };
  const data = await chrome.storage.local.get('lsb_settings');
  const merged = { ...DEFAULT_SETTINGS, ...(data.lsb_settings || {}) };
  if (merged.analogyLanguages === 'Go, TypeScript, Solidity') {
    merged.analogyLanguages = 'Rust, Go, TypeScript';
  }
  cachedSettings = merged;
  return { ...merged };
}

if (chrome.storage?.onChanged) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.lsb_settings) {
      cachedSettings = null;
    }
  });
}

function isExtensionPageSender(sender) {
  const url = sender?.url || '';
  if (sender?.id && sender.id !== chrome.runtime.id) return false;
  return Boolean(url && url.startsWith(chrome.runtime.getURL('')));
}

function isTrustedSender(sender) {
  const url = sender?.url || '';
  if (sender?.id && sender.id !== chrome.runtime.id) return false;
  if (!url) return false;
  return isExtensionPageSender(sender) || /^https?:\/\//i.test(url);
}

function isInjectableTabUrl(url) {
  return /^https?:\/\//i.test(String(url || ''));
}

// ==========================================================================
// 1. Streaming AI Chat via chrome.runtime.connect Port
// ==========================================================================
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'lsb-ai-stream') return;
  if (!isTrustedSender(port.sender)) {
    try { port.disconnect(); } catch (_) {}
    return;
  }

  let controller = null;

  port.onDisconnect.addListener(() => {
    if (controller) {
      controller.abort();
      controller = null;
    }
  });

  port.onMessage.addListener(async (msg) => {
    if (msg.type === 'abort') {
      if (controller) controller.abort();
      return;
    }
    if (msg.type !== 'chat') return;

    if (controller) controller.abort();
    controller = new AbortController();
    let timedOut = false;
    let connectTimer = setTimeout(() => {
      timedOut = true;
      if (controller) controller.abort();
    }, 45000);

    try {
      const settings = await getSettings();
      const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(settings.baseUrl || '');

      if (!settings.apiKey && !isLocal) {
        clearTimeout(connectTimer);
        port.postMessage({
          type: 'error',
          code: 'NO_API_KEY',
          message: 'No API key configured yet. Click "Settings" to paste your SERV Reasoning (or OpenAI / local LLM) key.'
        });
        return;
      }

      const systemPrompt = buildSystemPrompt(settings, msg.pageContext || {});
      const userMessages = trimMessagesForApi(msg.messages, MAX_HISTORY_MESSAGES);
      const useAnthropic = isAnthropicProvider(settings);

      let endpoint;
      let headers;
      let body;

      if (useAnthropic) {
        endpoint = normalizeAnthropicUrl(settings.baseUrl);
        headers = {
          'Content-Type': 'application/json',
          'x-api-key': settings.apiKey.trim(),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        };
        body = {
          model: settings.model || 'claude-sonnet-4-6',
          max_tokens: 4096,
          system: systemPrompt,
          messages: toAnthropicMessages(userMessages),
          stream: true
        };
      } else {
        const fullMessages = [
          { role: 'system', content: systemPrompt },
          ...userMessages.map((m) => ({ role: m.role, content: String(m.content || '') }))
        ];
        endpoint = normalizeChatUrl(settings.baseUrl);
        headers = { 'Content-Type': 'application/json' };
        if (settings.apiKey) {
          headers['Authorization'] = `Bearer ${settings.apiKey.trim()}`;
        }
        const modelId = settings.model || 'gpt-5.4-mini';
        const isReasoningFamily = /^(gpt-5|o1|o3|o4)/i.test(modelId);
        body = {
          model: modelId,
          messages: fullMessages,
          stream: true
        };
        if (!isReasoningFamily) {
          body.temperature = 0.35;
        }
      }

      const endpointCheck = validateEndpointUrl(endpoint);
      if (!endpointCheck.ok) {
        clearTimeout(connectTimer);
        port.postMessage({ type: 'error', message: endpointCheck.message });
        return;
      }
      endpoint = endpointCheck.url;

      let resp = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal
      });

      // Auto-retry once without temperature if a provider/model rejects custom temperature
      if (!useAnthropic && !resp.ok && resp.status === 400 && 'temperature' in body) {
        const probeText = await resp.clone().text().catch(() => '');
        if (/temperature/i.test(probeText)) {
          delete body.temperature;
          resp = await fetch(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
            signal: controller.signal
          });
        }
      }

      clearTimeout(connectTimer);

      if (!resp.ok) {
        let errText = '';
        try {
          errText = await resp.text();
        } catch (_) {}
        let parsedMsg = errText;
        try {
          const j = JSON.parse(errText);
          parsedMsg = j.error?.message || j.message || errText;
        } catch (_) {}
        port.postMessage({
          type: 'error',
          message: `API error (${resp.status}): ${parsedMsg.slice(0, 320) || resp.statusText}`
        });
        return;
      }

      const contentType = resp.headers.get('content-type') || '';

      // Graceful fallback if endpoint returned non-streaming JSON
      if (contentType.includes('application/json')) {
        const json = await resp.json();
        if (json?.error) {
          port.postMessage({
            type: 'error',
            message: `API error: ${json.error.message || JSON.stringify(json.error).slice(0, 260)}`
          });
          return;
        }
        const text = useAnthropic
          ? (Array.isArray(json?.content)
              ? json.content.filter((b) => b.type === 'text').map((b) => b.text).join('')
              : '')
          : (json?.choices?.[0]?.message?.content || '');
        if (text) port.postMessage({ type: 'delta', text });
        port.postMessage({ type: 'done', hasContent: Boolean(text) });
        return;
      }

      // Standard SSE streaming (supports both OpenAI-compatible and Anthropic Messages SSE)
      const reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let receivedAnyText = false;
      let finishReason = '';

      // Idle watchdog while reading chunks (45s without any chunk aborts cleanly)
      let idleTimer = setTimeout(() => {
        timedOut = true;
        if (controller) controller.abort();
      }, 45000);

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          clearTimeout(idleTimer);
          idleTimer = setTimeout(() => {
            timedOut = true;
            if (controller) controller.abort();
          }, 45000);

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() || '';
          let chunkDelta = '';

          const flushChunkDelta = () => {
            if (chunkDelta) {
              port.postMessage({ type: 'delta', text: chunkDelta });
              chunkDelta = '';
            }
          };

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || line.startsWith(':') || line.startsWith('event:')) continue;
            if (!line.startsWith('data:')) continue;

            const dataStr = line.slice(5).trim();
            if (dataStr === '[DONE]') {
              flushChunkDelta();
              port.postMessage({ type: 'done', hasContent: receivedAnyText, finishReason });
              return;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed?.error) {
                flushChunkDelta();
                port.postMessage({
                  type: 'error',
                  message: `API error: ${parsed.error.message || JSON.stringify(parsed.error).slice(0, 260)}`
                });
                return;
              }
              if (useAnthropic) {
                if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta' && parsed.delta.text) {
                  receivedAnyText = true;
                  chunkDelta += parsed.delta.text;
                } else if (parsed.type === 'message_delta' && parsed.delta?.stop_reason) {
                  finishReason = parsed.delta.stop_reason;
                } else if (parsed.type === 'message_stop') {
                  flushChunkDelta();
                  port.postMessage({ type: 'done', hasContent: receivedAnyText, finishReason });
                  return;
                }
              } else {
                const choice = parsed?.choices?.[0];
                if (choice?.finish_reason) finishReason = choice.finish_reason;
                const delta = choice?.delta?.content ?? choice?.message?.content ?? '';
                if (delta) {
                  receivedAnyText = true;
                  chunkDelta += delta;
                }
              }
            } catch (_) {
              // Ignore partial/keepalive frames
            }
          }
          flushChunkDelta();
        }
      } finally {
        clearTimeout(idleTimer);
      }

      port.postMessage({ type: 'done', hasContent: receivedAnyText, finishReason });
    } catch (err) {
      clearTimeout(connectTimer);
      if (err && err.name === 'AbortError') {
        try {
          if (timedOut) {
            port.postMessage({
              type: 'error',
              message: 'Request timed out after 45s. Check your connection or try a faster model in Settings.'
            });
          } else {
            port.postMessage({ type: 'aborted' });
          }
        } catch (_) {}
        return;
      }
      try {
        port.postMessage({
          type: 'error',
          message: `Connection error: ${err?.message || String(err)}`
        });
      } catch (_) {}
    } finally {
      clearTimeout(connectTimer);
      controller = null;
    }
  });
});

// ==========================================================================
// 2. Chrome Native Side Panel Hub & Active-Page Sync
// ==========================================================================
const sidePanelPorts = new Set();
let pendingPanelCommands = [];
let activePageState = null;

function deliverToSidePanel(cmd) {
  let delivered = false;
  for (const port of sidePanelPorts) {
    try {
      port.postMessage(cmd);
      delivered = true;
    } catch (_) {
      sidePanelPorts.delete(port);
    }
  }
  if (!delivered) {
    pendingPanelCommands.push(cmd);
    if (pendingPanelCommands.length > 10) {
      pendingPanelCommands = pendingPanelCommands.slice(-10);
    }
    // Also broadcast via runtime.sendMessage in case sidepanel is already open
    // while the service worker just woke from idle.
    chrome.runtime.sendMessage(cmd).catch(() => {});
  }
}

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'lsb-sidepanel') return;
  if (!isExtensionPageSender(port.sender)) {
    try { port.disconnect(); } catch (_) {}
    return;
  }
  sidePanelPorts.add(port);

  if (activePageState) {
    try {
      port.postMessage({ type: 'LSB_PAGE_SYNC', page: activePageState });
    } catch (_) {}
  }

  if (pendingPanelCommands.length) {
    const queued = pendingPanelCommands.slice();
    pendingPanelCommands = [];
    for (const cmd of queued) {
      try {
        port.postMessage(cmd);
      } catch (_) {}
    }
  }

  port.onDisconnect.addListener(() => {
    sidePanelPorts.delete(port);
  });
});

if (chrome.tabs?.onActivated) {
  chrome.tabs.onActivated.addListener((activeInfo) => {
    if (!activeInfo?.tabId) return;
    chrome.tabs.sendMessage(activeInfo.tabId, { type: 'LSB_REQUEST_SYNC' }).catch(() => {});
  });
}

// ==========================================================================
// 3. One-Shot Messages: Side Panel, Page Sync, Lookup, Test, Inject
// ==========================================================================
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!isTrustedSender(sender)) {
    sendResponse?.({ ok: false, message: 'Untrusted sender.' });
    return;
  }

  if (msg.type === 'LSB_OPEN_SIDEPANEL') {
    const windowId = msg.windowId || sender.tab?.windowId;
    // CRITICAL: Must call chrome.sidePanel.open() synchronously before any async work
    // so Chrome preserves the user gesture token from content scripts / popup!
    if (windowId && chrome.sidePanel?.open && !msg.alreadyOpened) {
      chrome.sidePanel.open({ windowId }).catch(() => {});
    }

    if (msg.page && sender.tab?.id) {
      activePageState = { ...msg.page, tabId: sender.tab.id, windowId };
    }

    const cmd = {
      type: 'LSB_PANEL_CMD',
      cmdId: `cmd_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      tab: msg.tab || 'ai',
      action: msg.action || 'focus',
      code: msg.code || '',
      page: activePageState
    };
    deliverToSidePanel(cmd);
    sendResponse({ ok: true });
    return;
  }

  if (msg.type === 'LSB_PAGE_SYNC') {
    if (msg.page && sender.tab?.id) {
      activePageState = {
        ...msg.page,
        tabId: sender.tab.id,
        windowId: sender.tab.windowId
      };
      const syncMsg = { type: 'LSB_PAGE_SYNC', page: activePageState };
      let delivered = false;
      for (const port of sidePanelPorts) {
        try {
          port.postMessage(syncMsg);
          delivered = true;
        } catch (_) {
          sidePanelPorts.delete(port);
        }
      }
      if (!delivered) {
        chrome.runtime.sendMessage(syncMsg).catch(() => {});
      }
    }
    sendResponse({ ok: true });
    return;
  }

  if (msg.type === 'LSB_GET_ACTIVE_PAGE') {
    if (!isExtensionPageSender(sender)) {
      sendResponse({ ok: false, message: 'Extension page required.' });
      return;
    }
    sendResponse({ ok: true, page: activePageState });
    return;
  }

  if (msg.type === 'LSB_TO_PAGE') {
    if (!isExtensionPageSender(sender)) {
      sendResponse({ ok: false, message: 'Extension page required.' });
      return;
    }
    const targetTabId = Number(msg.tabId || activePageState?.tabId);
    if (!Number.isInteger(targetTabId)) {
      sendResponse({ ok: false, message: 'No active study page connected.' });
      return;
    }
    chrome.tabs.sendMessage(targetTabId, msg.payload)
      .then((res) => sendResponse(res || { ok: true }))
      .catch(() => sendResponse({ ok: false, message: 'Page not ready.' }));
    return true;
  }

  if (msg.type === 'LOOKUP_WEB') {
    lookupWeb(msg.term)
      .then((res) => sendResponse({ ok: true, result: res }))
      .catch((err) => sendResponse({ ok: false, error: err?.message || String(err) }));
    return true;
  }

  if (msg.type === 'TEST_AI_CONNECTION') {
    if (!isExtensionPageSender(sender)) {
      sendResponse({ ok: false, message: 'Extension page required.' });
      return;
    }
    testConnection(msg.settings)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ ok: false, message: err?.message || String(err) }));
    return true;
  }

  if (msg.type === 'INJECT_TAB') {
    if (!isExtensionPageSender(sender)) {
      sendResponse({ ok: false, message: 'Extension page required.' });
      return;
    }
    const tabId = Number(msg.tabId);
    if (!Number.isInteger(tabId)) {
      sendResponse({ ok: false, message: 'Invalid tab id.' });
      return;
    }
    chrome.tabs.get(tabId, (tab) => {
      if (chrome.runtime.lastError) {
        sendResponse({ ok: false, message: chrome.runtime.lastError.message || 'Tab not found.' });
        return;
      }
      if (!isInjectableTabUrl(tab?.pendingUrl || tab?.url)) {
        sendResponse({ ok: false, message: 'Lean 4 Lens can only be enabled on http/https pages.' });
        return;
      }
      chrome.storage.local.set({ lsb_paused: false }).catch(() => {});
      injectIntoTab(tabId)
        .then((res) => sendResponse(res))
        .catch((err) => sendResponse({ ok: false, message: err?.message || String(err) }));
    });
    return true;
  }
});

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const ac = new AbortController();
  const id = setTimeout(() => ac.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ac.signal });
  } finally {
    clearTimeout(id);
  }
}

const WEB_LOOKUP_CACHE = new Map();
const WEB_LOOKUP_CACHE_MAX = 80;
const WEB_LOOKUP_TTL_MS = 30 * 60 * 1000;

function cacheWebLookup(key, result) {
  if (WEB_LOOKUP_CACHE.size >= WEB_LOOKUP_CACHE_MAX) {
    const oldest = WEB_LOOKUP_CACHE.keys().next().value;
    WEB_LOOKUP_CACHE.delete(oldest);
  }
  WEB_LOOKUP_CACHE.set(key, { result, at: Date.now() });
  return result;
}

async function lookupWeb(rawTerm) {
  const cleaned = String(rawTerm || '').trim().replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');
  if (!cleaned || cleaned.length > 60) return null;

  const cacheKey = cleaned.toLowerCase();
  const cached = WEB_LOOKUP_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.at < WEB_LOOKUP_TTL_MS) {
    return cached.result;
  }

  const isSingleWord = /^[a-zA-Z-]+$/.test(cleaned);

  // 1. Free Dictionary API for single English words
  if (isSingleWord) {
    try {
      const r = await fetchWithTimeout(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cacheKey)}`
      );
      if (r.ok) {
        const json = await r.json();
        const entry = Array.isArray(json) ? json[0] : null;
        const meaning = entry?.meanings?.[0];
        const def = meaning?.definitions?.[0];
        if (def?.definition) {
          return cacheWebLookup(cacheKey, {
            source: 'Dictionary',
            title: entry.word || cleaned,
            partOfSpeech: meaning.partOfSpeech || '',
            summary: def.definition,
            example: def.example || ''
          });
        }
      }
    } catch (_) {
      // Fall through to Wikipedia
    }
  }

  // 2. Wikipedia REST Summary for CS/math concepts & multi-word phrases
  try {
    const wikiSlug = cleaned.replace(/\s+/g, '_');
    const r = await fetchWithTimeout(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiSlug)}`
    );
    if (r.ok) {
      const j = await r.json();
      if (j.extract && j.type !== 'disambiguation') {
        return cacheWebLookup(cacheKey, {
          source: 'Wikipedia',
          title: j.title || cleaned,
          summary: j.extract.length > 360 ? j.extract.slice(0, 357) + '...' : j.extract,
          url: j.content_urls?.desktop?.page || ''
        });
      }
    }
  } catch (_) {}

  return cacheWebLookup(cacheKey, null);
}

async function testConnection(overrideSettings) {
  const settings = { ...(await getSettings()), ...(overrideSettings || {}) };
  const useAnthropic = isAnthropicProvider(settings);

  if (useAnthropic) {
    const endpointCheck = validateEndpointUrl(normalizeAnthropicUrl(settings.baseUrl));
    if (!endpointCheck.ok) return { ok: false, message: endpointCheck.message };
    const endpoint = endpointCheck.url;
    const model = settings.model || 'claude-sonnet-4-6';
    const resp = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': String(settings.apiKey || '').trim(),
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model,
          max_tokens: 32,
          system: 'You are a connection check. Reply with exactly: OK',
          messages: [{ role: 'user', content: 'ping' }],
          stream: false
        })
      },
      15000
    );

    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      let msg = txt;
      try {
        const j = JSON.parse(txt);
        msg = j.error?.message || j.message || txt;
      } catch (_) {}
      return { ok: false, message: `HTTP ${resp.status}: ${msg.slice(0, 220) || resp.statusText}` };
    }

    const data = await resp.json().catch(() => null);
    const reply = data?.content?.find?.((b) => b.type === 'text')?.text?.trim() || 'Connected';
    return { ok: true, message: `Connected (${model}) — reply: "${reply.slice(0, 40)}"` };
  }

  const endpointCheck = validateEndpointUrl(normalizeChatUrl(settings.baseUrl));
  if (!endpointCheck.ok) return { ok: false, message: endpointCheck.message };
  const endpoint = endpointCheck.url;
  const headers = { 'Content-Type': 'application/json' };
  if (settings.apiKey) headers['Authorization'] = `Bearer ${settings.apiKey.trim()}`;

  const resp = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: settings.model || 'gpt-5.4-mini',
        messages: [
          { role: 'system', content: 'You are a connection check. Reply with exactly: OK' },
          { role: 'user', content: 'ping' }
        ],
        stream: false
      })
    },
    15000
  );

  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    let msg = txt;
    try {
      const j = JSON.parse(txt);
      msg = j.error?.message || j.message || txt;
    } catch (_) {}
    return { ok: false, message: `HTTP ${resp.status}: ${msg.slice(0, 220) || resp.statusText}` };
  }

  const data = await resp.json().catch(() => null);
  const reply = data?.choices?.[0]?.message?.content?.trim() || 'Connected';
  return { ok: true, message: `Connected (${settings.model}) — reply: "${reply.slice(0, 40)}"` };
}

async function injectIntoTab(tabId) {
  await chrome.scripting.insertCSS({
    target: { tabId },
    files: ['src/content/dark-theme.css']
  });
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['src/shared/glossary.js', 'src/shared/genui.js', 'src/content/content-script.js']
  });
  return { ok: true };
}
