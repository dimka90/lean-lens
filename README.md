# ∀ Lean 4 Lens

**Read Lean 4 docs, run the code right next to the page, and actually understand what you're looking at — without juggling five tabs.**

👉 **[Install Lean 4 Lens from the Chrome Web Store](https://chromewebstore.google.com/detail/lean-4-lens/bacomleohamlkodjmfalpfiglpfajfjh)**

Lean 4 Lens is a Chrome extension built for software engineers (especially those coming from **Rust, Go, or TypeScript**) who are learning Lean 4. Open any chapter on [`lean-lang.org`](https://lean-lang.org/functional_programming_in_lean/), and Lean 4 Lens turns it into a calm, interactive study workspace with a live Lean 4 editor, an AI tutor, and persistent study notes right alongside the text.

---

## What Lean 4 Lens does

### 1. Highlight anything you don't recognize
Select a symbol (`:=`, `→`, `∀`, `⊢`, `×`), a term, or a whole function on the page:
- **Instant offline glossary:** Explains core Lean 4 concepts and syntax right away with Rust, Go, and TypeScript parallels (plus Dictionary and Wikipedia fallback for general terms).
- **Ask follow-ups on the spot:** Open a streaming AI conversation right in the highlight popup without losing your place. Switch between **Simple** and **Deep** explanations, compare Lean 4 side-by-side with Rust/Go/TS, trace evaluations step by step, or walk through a **3-step hint ladder** instead of getting spoiled.
- **Type math symbols like VS Code:** In any Tutor or popup input, type `\to`, `\a`, `\forall`, `\le`, or `\|-` followed by `Space` or `Tab` (or click the `λ` symbol bar) to insert `→`, `α`, `∀`, `≤`, and `⊢`.

### 2. Run Lean 4 code beside the chapter
Every Lean 4 code block on `lean-lang.org` — and inside every AI reply — gets a **Run** button:
- **Persistent Side Panel sandbox:** Clicking **Run** opens a live Lean 4 editor (powered by `live.lean-lang.org`) in Chrome's Side Panel, pushing the page cleanly to the left with zero overlap.
- **Keep your own scratchpad:** Your `Scratch.lean` tab stays untouched while clicked examples flow into `Preview.lean`. You can open up to 3 tabs, and your code auto-saves as you type so reloading Chrome never wipes your work.
- **Built-in Sandbox Coach:** Right below the editor, ask the Coach to **Explain** a compiler error, suggest **Tactics** for your current `⊢` goal, or give **3-Step Hints** in a resizable sheet without leaving the Run tab. You can also paste Rust, Go, TypeScript, or Python directly into the editor and hit **`→ Lean 4`** to translate it in place.
- **Rosetta Stone translator:** Open **Translate** inside the Tutor tab anytime to convert a snippet from Rust, Go, TypeScript, or Python into idiomatic, runnable Lean 4 with a side-by-side comparison.

### 3. Read comfortably and mark up the page
- **Clean Dark & Warm Sepia themes:** Styled natively for `lean-lang.org` with crisp Lean syntax colors and a subtle reading progress bar.
- **Highlights, sticky notes, and freehand ink:** Mark text as **Key Idea** (Yellow), **Revisit** (Blue), or **Mastered** (Green), pin draggable sticky notes beside any paragraph (`Alt + N`), or sketch arrows, boxes, and pen notes right on the page (`Alt + D`). Everything stays anchored to the page and saves automatically.
- **One-click off switch:** Toggle Lean 4 Lens off anytime from the floating dock or toolbar popup to restore the page completely.

### 4. Track what's sticking across chapters
- **Vocab Deck:** Save useful explanations and runnable examples into a searchable personal deck and export to Markdown whenever you want.
- **Mastery Map:** View your progress across every chapter you've studied, see everything you marked **Revisit** collected into one queue, jump straight into a **Drill in Tutor**, and check items off as **Mastered**.

---

## Where it works

Lean 4 Lens activates automatically on `lean-lang.org`, `leanprover.github.io`, and `leanprover-community.github.io`. On any other documentation site, click the Lean 4 Lens toolbar icon and hit **Enable on This Page**.

---

## Install (30 seconds)

No build step required.

1. Clone this repository:
   ```bash
   git clone https://github.com/dimka90/lean-lens.git
   ```
2. Open `chrome://extensions/` in Chrome, Brave, or Edge.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the `lean-lens` folder.
5. Visit [`https://lean-lang.org/functional_programming_in_lean/`](https://lean-lang.org/functional_programming_in_lean/) — dark mode, **Run** buttons, and the study dock will appear automatically.

---

## Connecting an AI provider (optional)

Themes, highlights, sticky notes, drawings, the offline glossary, and the live Lean 4 sandbox all work with **no API key**.

When you want the AI Tutor, Highlight explanations, Rosetta Stone, or Sandbox Coach:

1. Open the Side Panel and go to the **Setup** tab.
2. Pick a provider:
   - **SERV Reasoning** (`openserv.ai`) — pre-selected by default
   - **Claude (Anthropic)**, **OpenAI**, **OpenRouter**
   - **Google Gemini** or **Groq** (both have free tiers)
   - **Ollama** (`http://localhost:11434/v1`) or **LM Studio** (`http://localhost:1234/v1`) for 100% local models
   - Any custom OpenAI-compatible endpoint
3. Paste your API key (not needed for local Ollama / LM Studio) and click **Save Settings** → **Test Connection**.

---

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Alt + S` | Open Live Lean 4 Sandbox in Side Panel |
| `Alt + A` | Open AI Tutor in Side Panel |
| `Alt + R` | Jump straight to the Sandbox tab |
| `Alt + D` | Toggle Pen / Draw mode |
| `Alt + N` | Drop a Sticky Note on the page |
| `Alt + H` | Hide or show all ink and sticky notes |
| `Ctrl + Z` / `Ctrl + Y` | Undo / Redo stroke (while in Draw mode) |
| `Esc` | Close popup or exit Draw / Pin mode |

---

## Privacy & local data

Everything you create — highlights, sticky notes, drawings, vocab cards, chat history, sandbox files, and API keys — stays locally in Chrome storage (`chrome.storage.local`). There is no analytics, tracking, or backend server.

Page context is only sent to the AI provider you choose when you ask a question (or enable auto-explain). You can wipe all stored data in one click from **Setup → Privacy & Local Data → Delete All Local Data**. See [PRIVACY.md](./PRIVACY.md) for the full policy.

---

## Project structure & testing

```text
lean-lens/
├── manifest.json                      # Chrome Manifest V3 configuration
├── PRIVACY.md                         # Privacy policy
├── README.md
├── assets/
│   └── icons/                         # 16 / 48 / 128 px icons
├── scripts/
│   └── package.sh                     # Builds Chrome Web Store release zip into dist/
├── src/
│   ├── background/
│   │   └── service-worker.js          # Streaming AI client, Side Panel hub, web lookup, injector
│   ├── content/
│   │   ├── content-script.js          # Study dock, pen board, sticky notes, highlights, popover
│   │   └── dark-theme.css             # Native Verso dark & sepia themes
│   ├── sandbox/
│   │   └── bridge.js                  # live.lean-lang.org editor bridge (zero-reload, theme, sync)
│   ├── sidepanel/
│   │   ├── sidepanel.html             # Side Panel shell
│   │   ├── sidepanel.css              # Side Panel styles
│   │   └── sidepanel.js               # Tutor, Sandbox + Coach, Vocab, Mastery Map, Setup
│   ├── popup/
│   │   ├── popup.html                 # Toolbar popup UI
│   │   └── popup.js                   # Toolbar popup controller
│   └── shared/
│       ├── genui.js                   # CSP-safe Markdown, syntax highlighting & GenUI cards
│       └── glossary.js                # Offline Lean 4 & FP glossary
└── tests/
    └── run-tests.mjs                  # Zero-dependency Node test suite
```

Run tests or build a release zip locally:
```bash
node tests/run-tests.mjs
bash scripts/package.sh
```
