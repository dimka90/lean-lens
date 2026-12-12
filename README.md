# ∀ Lean Lens

**Dark mode, interactive color-pen study board, persistent highlights, sticky notes, offline Lean 4 glossary, and an inline multi-turn GenUI AI tutor** for [`lean-lang.org`](https://lean-lang.org/functional_programming_in_lean/) and any technical documentation site.

Built for software engineers learning Lean 4 (with built-in **Rust**, **Go**, and **TypeScript** analogies).

---

## Features

- **Native Dark & Warm Sepia Themes** — Overrides Verso's `--verso-*` CSS variables directly on `lean-lang.org` with readable Tokyo Night / Gruvbox-inspired Lean syntax colors (no blurry color-invert hacks), plus a top reading progress bar.
- **Interactive Vector Study Board (`Alt + D`)** — Anchor-locked SVG overlay that scrolls with paragraphs and stays aligned when resizing the sidebar or window:
  - Color pen (5 colors, 3 stroke widths), translucent highlighter, straight arrow, rounded box/frame, single-stroke eraser
  - Undo (`Ctrl + Z`) / Redo (`Ctrl + Y`) / Clear (undoable)
  - Auto-saved per page URL in `chrome.storage.local`
  - Hide/show all ink & pins anytime (`Alt + H`)
- **Anchored Sticky Notes (`Alt + N`)** — Click anywhere on a page to drop a draggable, color-coded sticky note — or click **📌 Pin to Page** on any AI tutor reply to stick that explanation right beside the paragraph.
- **Persistent Text Highlights** — Highlight any text in Yellow (*Key Idea*), Coral (*Confused / Revisit*), or Mint (*Mastered*). Restored cleanly across page reloads.
- **Instant Highlight Popup + Inline Multi-Turn GenUI Tutor** — Highlight any word, phrase, or code snippet without leaving the page:
  - **Layer 1 (0ms offline):** Built-in Lean 4 & FP glossary with **Rust / Go / TypeScript** analogies + live Dictionary & Wikipedia fallback for general terms.
  - **Layer 2 (Interactive Multi-Turn AI Chat):** Ask follow-up questions in a live streaming thread right inside the popup (or open the full-page AI Tutor drawer with `Alt + A`).
  - **Generative UI (GenUI) Widgets:** The AI dynamically renders interactive widgets right inside its reply:
    - `prompt_input` — clickable choice pills, multi-selects, or inline text/code inputs that send your reply straight back to the tutor
    - `compare` — tabbed side-by-side **Lean 4 | Rust | Go | TypeScript** code cards
    - `stepper` — interactive step-by-step evaluation tracer (`← Prev` / `Next Step →`)
    - `quiz` — quick understanding checks with instant feedback and *"Ask tutor to explain why"*
    - `diagram` — visual slot & currying flow cards
- **Native Chrome Side Panel (`Alt + S`)** — Runs your **Tutor**, **Live Lean 4 Sandbox**, **Vocab Deck**, **Page Notes & Chapter Progress**, and **Setup** in Chrome's built-in Side Panel. Chrome pushes the docs page cleanly to the left with zero text overlap, and your chat + live Lean 4 Monaco session stay open without reloading when you navigate across chapters.
- **Live Lean 4 Sandbox (`Alt + R`)** — Click **▶ Run** on any Lean 4 code block on `lean-lang.org` or inside any AI tutor / glossary / compare / stepper card to append it directly into `Preview.lean` inside the Side Panel with zero iframe reload, VS Code Dark Modern syntax colors, a separate protected `Scratch.lean` tab (up to 3 live tabs), and a 1-click **Clear** button.
- **Works on Lean docs out of the box** — Auto-enabled on `lean-lang.org`, `leanprover.github.io`, and `leanprover-community.github.io`. You can also enable it manually from the toolbar popup on other http/https docs pages (best-effort).

---

## Install in Chrome / Brave / Edge (30 seconds)

No build step required!

1. Clone this repo:
   ```bash
   git clone https://github.com/dimka90/lean-lens.git
   ```
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the `lean-lens` folder.
5. Open [`https://lean-lang.org/functional_programming_in_lean/`](https://lean-lang.org/functional_programming_in_lean/) — dark mode and the floating bottom-right study dock activate automatically!

---

## Connect SERV Reasoning (or Local / OpenAI-Compatible LLM)

1. Click the **📚** icon in the bottom-right dock → **⚙️ Setup** tab (or click the Lean Lens icon in your browser toolbar → **⚙️ SERV / AI Key**).
2. **SERV Reasoning (`openserv.ai`)** is pre-selected by default:
   - Base URL: `https://inference-api.openserv.ai/v1`
   - Quick-pick models: `gpt-5.4-mini`, `claude-fable-5`, `gemini-3.1-pro-preview`, `gpt-5.6-sol`
3. Create an API key in `console.openserv.ai` → **API Keys** and paste it into the **API Key** field *(stored locally in Chrome's `chrome.storage.local` only — sent only to the provider endpoint you configure when you use AI features)*.
4. Click **Save Settings** → **Test Connection**. Use **Delete All Local Data** in Setup to remove local settings, chats, vocab, notes, and sandbox state.

Also works out of the box with **Claude (Anthropic)** (`sk-ant-...`), **OpenAI (ChatGPT)**, **Google Gemini (free tier)**, **Groq (free tier)**, **OpenRouter**, **LM Studio** (`http://localhost:1234/v1`), **Ollama** (`http://localhost:11434/v1`), or any OpenAI-compatible endpoint.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Alt + D` | Toggle Color Pen / Draw Mode |
| `Alt + N` | Drop a Sticky Note Pin |
| `Alt + H` | Hide / Show all ink and sticky notes |
| `Alt + A` | Open AI Tutor in Side Panel |
| `Alt + R` | Open Live Lean 4 Sandbox in Side Panel |
| `Alt + S` | Open Lean Lens Side Panel |
| `Ctrl + Z` / `Ctrl + Y` | Undo / Redo drawing stroke (in Draw Mode) |
| `Esc` | Close popup / exit Draw or Pin Mode / close drawer |

---

## Privacy & Data

See [PRIVACY.md](./PRIVACY.md). Lean Lens stores study data locally in Chrome storage and only sends page context to your configured AI provider when you use AI features (or when auto-explain is enabled).

## Project Structure & Testing

```text
lean-lens/
├── manifest.json
├── README.md
├── assets/
│   └── icons/                         # 16/48/128 ∀ PNG icons
├── src/
│   ├── background/
│   │   └── service-worker.js          # MV3 service worker: streaming, side panel hub, injection
│   ├── content/
│   │   ├── content-script.js          # Dock, SVG pen board, sticky notes, highlights, popover
│   │   └── dark-theme.css             # Native Verso dark/sepia themes + highlight marks
│   ├── sandbox/
│   │   └── bridge.js                  # MAIN-world live.lean-lang.org bridge (zero-reload/theme)
│   ├── sidepanel/
│   │   ├── sidepanel.html             # Native Chrome Side Panel shell
│   │   ├── sidepanel.css              # Side panel styles
│   │   └── sidepanel.js               # Tutor, chat history, sandbox tabs, vocab, notes, setup
│   ├── popup/
│   │   ├── popup.html                 # Browser toolbar popup UI
│   │   └── popup.js                   # Toolbar popup controller
│   └── shared/
│       ├── genui.js                   # CSP-safe GenUI parser, markdown, widgets
│       └── glossary.js                 # Offline Lean 4 & FP glossary
└── tests/
    └── run-tests.mjs                  # Zero-dependency Node unit tests
```

Run tests locally:
```bash
node tests/run-tests.mjs
```
