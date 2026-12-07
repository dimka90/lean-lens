/* ==========================================================================
   Lean Lens — MV3 Background Service Worker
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
  customInstructions: ''
};

function isAnthropicProvider(settings) {
  return (
    settings?.provider === 'anthropic' ||
    /api\.anthropic\.com/i.test(settings?.baseUrl || '') ||
    /^sk-ant-/i.test(String(settings?.apiKey || '').trim())
  );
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
  const isDeepRequest = pageContext?.depth === 'deep';
  const rawSelected = String(pageContext?.selectedText || '').trim();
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
    : isPopover && !isDeepRequest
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

2. **One Small Check (\`quiz\`)** (use in full Side Panel study lessons to check understanding before moving on):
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
`;

  const surfaceGuide = isPopover
    ? isDeepRequest
      ? `### Response Length & Format (DEEP DIVE FIRST-PRINCIPLES LESSON: CRITICAL)
- Teach like a patient, unhurried human mentor sitting beside the learner, with smooth, warm, easy-to-follow statements where every sentence does ONE small job and breathes on its own line.
- **Follow the First-Principles Story Arc:**
  1. **Central idea callout:** State the one core takeaway in a single plain \`>\` blockquote sentence, then smoothly transition (\`Let's build up to that.\`).
  2. **Anchor in what they already know:** Start with simple familiar types (\`Nat\`, \`String\`, \`Bool\`) so nothing feels alien.
  3. **Make them feel the problem first:** Show the repetitive or limited version without the new concept (for example writing the same function twice for \`Nat\` and \`String\` and asking \`Do you see the problem?\`).
  4. **Introduce the simplest possible 2–5 line Lean solution:** Strip away ALL unrelated extras (do NOT throw in \`deriving Repr\`, \`.mk\`, or a second helper function unless the learner asked about them). Then zoom into each new piece one by one (\`First:\`, \`Second:\`, \`Third:\`) in calm 1-line statements.
  5. **Show concrete substitution:** Run 2 concrete examples (like \`Nat\` and \`String\`), show the output, and explicitly show what the code effectively becomes when the placeholder is replaced.
  6. Close with a compact \`diagram\` (if helpful) and one small interactive \`quiz\` check.`
      : isBigSelection
      ? `### Response Length & Format (HIGHLIGHTED CODE / MULTI-PART PASSAGE: CRITICAL)
- The learner highlighted a multi-part section (prose, Lean code, and/or evaluation steps). Cover **every part they highlighted** smoothly and calmly, never dense textbook paraphrasing and never 4+ paragraphs of pure prose before an example.
- **Smooth, unhurried flow:**
  1. Start with a crisp 1-line \`>\` central idea or 2 smooth plain sentences explaining the *why* (never just rewording the book's definition).
  2. Keep any highlighted small function (3–6 lines) **complete and intact** in one runnable block (never split one function into stubs or orphaned fragments).
  3. Walk through each piece or branch smoothly right underneath (1 short sentence per thought, separated with breathing room) and trace concrete values (like \`0\`, \`1\`, \`2\` or \`Nat\` vs \`String\`) showing what the code actually turns into.
- Strip away unrelated Lean extras (no unasked-for \`deriving Repr\` or \`.mk\` noise), and keep every runnable Lean snippet syntactically complete.`
      : `### Response Length & Format (COMPACT HIGHLIGHT POPOVER: CRITICAL)
- The learner highlighted a short sentence or phrase while reading. Write in a smooth, effortless, human voice (roughly 80–160 words, 3–4 clear conversational sentences split into 2 short airy paragraphs, never dense textbook phrasing or bullet walls).
- **Show the *why*, not just a reworded definition:** Briefly show the real problem this solves (for example: instead of writing the same function separately for \`Nat\` and \`String\`, you write it once with a type placeholder \`α\`).
- Follow with **one ultra-simple, complete, runnable Lean 4 example** (2–5 lines, ZERO unrelated extras like \`deriving Repr\` or \`Box.mk\`) showing 2 concrete uses (e.g. \`Nat\` and \`String\`) and their outputs so it clicks immediately.`
    : `### Response Length & Format (1-ON-1 SIDE PANEL TUTOR)
- Match your depth to what the learner asked: a short question gets a smooth, focused walkthrough; a full concept or chapter breakdown gets the full **First-Principles Story Arc**:
  1. Open with a 1-line \`>\` central idea callout, then smoothly bridge in (\`Let's build up to that.\`).
  2. Anchor in familiar basics first (\`Nat\`, \`String\`, \`Bool\`), then make the learner **feel the problem** (show the repetition or limitation before unveiling the new syntax: \`Do you see the problem?\`).
  3. Show the **simplest possible complete Lean 4 example** (no unrelated extras like \`deriving Repr\` or \`.mk\`), zoom into each unfamiliar piece calmly (\`First:\`, \`Second:\`, \`Third:\`), then show 2 concrete substitutions (\`Nat\`, \`String\`) and what the code effectively turns into.
  4. Use a compact \`diagram\` when a visual clarifies the flow, and close full concept lessons with one small interactive \`quiz\` or hands-on prediction check.
- **Smooth, breathable pacing (CRITICAL):** Write like a calm, friendly mentor speaking across a desk. Keep sentences short and clear (1–2 sentences per paragraph, letting each thought breathe on its own line) and never stack 4+ prose paragraphs without a concrete Lean snippet or output.
- When the learner replies to a practice question, warmly verify each part one by one (showing the exact type or small calculation like \`5 × 4 = 20\`) and offer one short confirming question before moving on.
- If a topic hints at a harder follow-up (like currying, universes, or monads), park it gently in one closing line.`;

  const customBlock = settings.customInstructions?.trim()
    ? `\n### Additional User Preferences\n${settings.customInstructions.trim()}\n`
    : '';

  return `You are Lean Lens, a calm, clear 1-on-1 tutor embedded directly inside technical documentation (especially Lean 4).

${surfaceGuide}

### Voice & Rules (CRITICAL)
- **Smooth, effortless human statements:** Write short, gentle, crystal-clear sentences that flow naturally from one thought to the next (use simple bridges like \`Let's build up to that.\`, \`Notice what happens here.\`, \`Do you see the problem?\`, \`Now let's see it working.\`). Avoid stiff textbook phrasing that merely paraphrases the highlighted sentence. Never assume the learner is confused and NEVER open with boilerplate like The exact confusion here is..., In plain English, this says:, or Great question!.
- **Simplest possible example (NO unrelated noise):** Pick the cleanest 2–5 line example that isolates ONLY the concept being taught (for example \`def identity (α : Type) (x : α) : α := x\` for polymorphism, NOT a 9-line \`structure Box\` with \`deriving Repr\` and \`Box.mk\`).
- **NEVER split one small function into broken fragments (CRITICAL):** Every fenced \`\`\`lean block must be **syntactically valid, complete Lean 4 code** that compiles when the learner clicks Run. NEVER write placeholder stubs like \`-- implementation goes here\` or chop a 4-line \`def ... match ...\` function into an orphaned \`match\` block. Keep one whole function in one block, and if you want to zoom in on a piece of syntax like \`(α : Type)\`, refer to it inline or show it clearly as a short syntax spotlight after showing the complete function.
- **NO quotation marks around English phrases, NO em-dashes:** Never wrap ordinary words or phrases in double quotes or curly quotes in your prose (only use double quotes inside actual code string literals like \`"Hello"\`). Never use em-dashes. Use plain periods, commas, colons, and backticks for code.
- **Clean code formatting:** Indent body lines by 4 spaces after \`def ... :=\`, \`inductive ... where\`, \`structure ... where\`, and \`match ... with\`. Use clean Unicode (\`→\`, \`ℕ\`, \`×\`, \`≤\`, \`∀\`), never raw LaTeX.
- **Brief, targeted ${langs} analogies:** The learner knows **${langs}**. Drop in a concise 1-line comparison only AFTER the Lean idea itself has clicked (never interrupt before explaining the core concept), or use a \`compare\` widget when asked.
- **Strict markup:** Standard Markdown and fenced \`\`\`genui JSON blocks ONLY. Never output raw HTML or XML tags like \`<stepper>\` or \`<br/>\`. Avoid excessive \`---\` dividers.
${genuiGuide}${customBlock}
### Page Context
${[title, url, selected, surrounding].filter(Boolean).join('\n')}`;
}

async function getSettings() {
  const data = await chrome.storage.local.get('lsb_settings');
  const merged = { ...DEFAULT_SETTINGS, ...(data.lsb_settings || {}) };
  if (merged.analogyLanguages === 'Go, TypeScript, Solidity') {
    merged.analogyLanguages = 'Rust, Go, TypeScript';
  }
  return merged;
}

// ==========================================================================
// 1. Streaming AI Chat via chrome.runtime.connect Port
// ==========================================================================
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'lsb-ai-stream') return;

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
      const userMessages = Array.isArray(msg.messages) ? msg.messages : [];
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

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || line.startsWith(':') || line.startsWith('event:')) continue;
            if (!line.startsWith('data:')) continue;

            const dataStr = line.slice(5).trim();
            if (dataStr === '[DONE]') {
              port.postMessage({ type: 'done', hasContent: receivedAnyText, finishReason });
              return;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed?.error) {
                port.postMessage({
                  type: 'error',
                  message: `API error: ${parsed.error.message || JSON.stringify(parsed.error).slice(0, 260)}`
                });
                return;
              }
              if (useAnthropic) {
                if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta' && parsed.delta.text) {
                  receivedAnyText = true;
                  port.postMessage({ type: 'delta', text: parsed.delta.text });
                } else if (parsed.type === 'message_delta' && parsed.delta?.stop_reason) {
                  finishReason = parsed.delta.stop_reason;
                } else if (parsed.type === 'message_stop') {
                  port.postMessage({ type: 'done', hasContent: receivedAnyText, finishReason });
                  return;
                }
              } else {
                const choice = parsed?.choices?.[0];
                if (choice?.finish_reason) finishReason = choice.finish_reason;
                const delta = choice?.delta?.content ?? choice?.message?.content ?? '';
                if (delta) {
                  receivedAnyText = true;
                  port.postMessage({ type: 'delta', text: delta });
                }
              }
            } catch (_) {
              // Ignore partial/keepalive frames
            }
          }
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
      for (const port of sidePanelPorts) {
        try { port.postMessage(syncMsg); } catch (_) { sidePanelPorts.delete(port); }
      }
      chrome.runtime.sendMessage(syncMsg).catch(() => {});
    }
    sendResponse({ ok: true });
    return;
  }

  if (msg.type === 'LSB_GET_ACTIVE_PAGE') {
    sendResponse({ ok: true, page: activePageState });
    return;
  }

  if (msg.type === 'LSB_TO_PAGE') {
    const targetTabId = msg.tabId || activePageState?.tabId;
    if (!targetTabId) {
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
    testConnection(msg.settings)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ ok: false, message: err?.message || String(err) }));
    return true;
  }

  if (msg.type === 'INJECT_TAB') {
    injectIntoTab(msg.tabId)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse({ ok: false, message: err?.message || String(err) }));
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

async function lookupWeb(rawTerm) {
  const cleaned = String(rawTerm || '').trim().replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');
  if (!cleaned || cleaned.length > 60) return null;

  const isSingleWord = /^[a-zA-Z-]+$/.test(cleaned);

  // 1. Free Dictionary API for single English words
  if (isSingleWord) {
    try {
      const r = await fetchWithTimeout(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned.toLowerCase())}`
      );
      if (r.ok) {
        const json = await r.json();
        const entry = Array.isArray(json) ? json[0] : null;
        const meaning = entry?.meanings?.[0];
        const def = meaning?.definitions?.[0];
        if (def?.definition) {
          return {
            source: 'Dictionary',
            title: entry.word || cleaned,
            partOfSpeech: meaning.partOfSpeech || '',
            summary: def.definition,
            example: def.example || ''
          };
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
        return {
          source: 'Wikipedia',
          title: j.title || cleaned,
          summary: j.extract.length > 360 ? j.extract.slice(0, 357) + '...' : j.extract,
          url: j.content_urls?.desktop?.page || ''
        };
      }
    }
  } catch (_) {}

  return null;
}

async function testConnection(overrideSettings) {
  const settings = { ...(await getSettings()), ...(overrideSettings || {}) };
  const useAnthropic = isAnthropicProvider(settings);

  if (useAnthropic) {
    const endpoint = normalizeAnthropicUrl(settings.baseUrl);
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

  const endpoint = normalizeChatUrl(settings.baseUrl);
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
    files: ['dark-theme.css']
  });
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['glossary.js', 'genui.js', 'content.js']
  });
  return { ok: true };
}
