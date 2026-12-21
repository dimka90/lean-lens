import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const glossary = require(path.join(ROOT, 'src/shared/glossary.js'));
const genui = require(path.join(ROOT, 'src/shared/genui.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log('Running Lean 4 Lens test suite...\n');

// 1. Manifest & file integrity
test('manifest.json is valid MV3 and all referenced assets exist', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.name, 'Lean 4 Lens');
  assert.ok(fs.existsSync(path.join(ROOT, manifest.background.service_worker)));
  assert.ok(fs.existsSync(path.join(ROOT, manifest.action.default_popup)));
  for (const p of Object.values(manifest.icons)) {
    assert.ok(fs.existsSync(path.join(ROOT, p)), `Missing icon: ${p}`);
  }
  for (const cs of manifest.content_scripts) {
    for (const f of [...(cs.css || []), ...(cs.js || [])]) {
      assert.ok(fs.existsSync(path.join(ROOT, f)), `Missing content script file: ${f}`);
    }
  }
  const bridge = manifest.content_scripts.find((cs) => (cs.js || []).includes('src/sandbox/bridge.js'));
  assert.ok(bridge, 'Expected src/sandbox/bridge.js content script in manifest');
  assert.equal(bridge.all_frames, true);
  assert.equal(bridge.world, 'MAIN');
  assert.ok(manifest.permissions.includes('sidePanel'), 'Expected sidePanel permission in manifest');
  assert.equal(manifest.host_permissions, undefined, 'API hosts should live in optional_host_permissions for minimal install prompt');
  assert.ok(manifest.optional_host_permissions.includes('https://api.anthropic.com/*'), 'Expected Anthropic optional host permission');
  assert.ok(manifest.optional_host_permissions.includes('https://generativelanguage.googleapis.com/*'), 'Expected Gemini optional host permission');
  assert.ok(manifest.optional_host_permissions.includes('https://api.groq.com/*'), 'Expected Groq optional host permission');
  assert.equal(manifest.side_panel?.default_path, 'src/sidepanel/sidepanel.html');
  assert.ok(fs.existsSync(path.join(ROOT, 'src/sidepanel/sidepanel.html')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/sidepanel/sidepanel.css')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/sidepanel/sidepanel.js')));
});

// 2. Offline Glossary tests
test('glossary resolves exact Lean 4 terms and aliases', () => {
  assert.equal(glossary.lookup('Nat')?.term, 'Nat');
  assert.equal(glossary.lookup('product types')?.term, 'structure');
  assert.equal(glossary.lookup('sum type')?.term, 'inductive');
  assert.equal(glossary.lookup('constructors')?.term, 'Constructor');
  assert.equal(glossary.lookup('curried')?.term, 'Currying');
  assert.equal(glossary.lookup('Nat.succ')?.term, 'Nat.succ');
  assert.equal(glossary.lookup('dot notation')?.term, 'Accessor');
  assert.equal(glossary.lookup('definitely_not_a_term_xyz'), null);
});

test('glossary entries include Rust and Go analogies', () => {
  const withGo = glossary.ENTRIES.filter((e) => /go/i.test(e.analogy || ''));
  const withRust = glossary.ENTRIES.filter((e) => /rust/i.test(e.analogy || ''));
  assert.ok(withGo.length >= 25, `Expected at least 25 Go analogies, got ${withGo.length}`);
  assert.ok(withRust.length >= 15, `Expected at least 15 Rust analogies, got ${withRust.length}`);
});

test('glossary resolves Lean 4 syntax symbols without stripping punctuation', () => {
  assert.equal(glossary.lookup('|')?.term, '|');
  assert.equal(glossary.lookup(':=')?.term, ':=');
  assert.equal(glossary.lookup(':')?.term, ':');
  assert.equal(glossary.lookup('→')?.term, '→');
  assert.equal(glossary.lookup('=>')?.term, '=>');
  assert.equal(glossary.lookup('∀')?.term, '∀');
  assert.equal(glossary.lookup('::')?.term, '::');
});

test('genui syntax highlighter tokenizes Lean 4, Rust, Go, and TypeScript safely', () => {
  const lean = genui.buildHighlightedCodeHtml('def double (n : Nat) : Nat :=\n    n + n', 'lean');
  assert.equal(lean.lineCount, 2);
  assert.ok(!lean.html.includes('</span>\n<span class="lsb-code-line">'), 'No raw newline between flex code rows');
  assert.ok(lean.html.includes('tok-keyword'));
  assert.ok(lean.html.includes('tok-fn'));
  assert.ok(lean.html.includes('tok-ident'));
  assert.ok(lean.html.includes('tok-bracket'));
  assert.ok(lean.html.includes('tok-builtin'));
  assert.ok(lean.html.includes('tok-symbol'));
  assert.ok(!lean.html.includes('lsb-ln'), 'Short 1-3 line snippets omit line numbers for a cleaner look');

  const rust = genui.buildHighlightedCodeHtml('#[derive(Debug)]\nenum Role {\n    Owner,\n    Editor,\n}\nfn main() { println!("hi"); }', 'rust');
  assert.ok(rust.html.includes('lsb-ln'), '4+ line snippets include line numbers');
  assert.ok(rust.html.includes('tok-command'));
  assert.ok(rust.html.includes('tok-keyword'));
  assert.ok(rust.html.includes('tok-type'));
  assert.ok(rust.html.includes('tok-fn'));
  assert.ok(rust.html.includes('tok-string'));

  const go = genui.buildHighlightedCodeHtml('type Point struct {\n    X float64\n}', 'go');
  assert.ok(go.html.includes('tok-keyword'));
  assert.ok(go.html.includes('tok-type'));
  assert.ok(go.html.includes('tok-builtin'));

  const xss = genui.highlightLineHtml('const x = "<img onerror=alert(1)>"', 'ts');
  assert.ok(!xss.includes('<img'));
  assert.ok(xss.includes('&lt;img'));
});

test('genui renders markdown horizontal rules (---) as <hr> instead of raw dashes', () => {
  const html = genui.renderMarkdownHtml('Intro\n\n---\n\nNext section');
  assert.ok(html.includes('<hr class="lsb-md-hr" />'));
  assert.ok(!html.includes('<p class="lsb-md-p">---</p>'));
});

test('genui auto-converts hallucinated XML <stepper> and strips <br/> cleanly', () => {
  const xmlReply = `Here is a stepper:
<stepper>
<step title="1) Big idea">
First paragraph.<br/><br/>Second paragraph.
\`\`\`lean
def id (x : Nat) : Nat := x
\`\`\`
</step>
<step title="2) Next">
Done!
</step>
</stepper>`;
  const segs = genui.parseSegments(xmlReply);
  const stepper = segs.find((s) => s.type === 'genui');
  assert.ok(stepper, 'Expected XML <stepper> to convert to genui stepper');
  assert.equal(stepper.spec.type, 'stepper');
  assert.equal(stepper.spec.steps.length, 2);
  assert.equal(stepper.spec.steps[0].label, '1) Big idea');
  assert.ok(stepper.spec.steps[0].code.includes('def id'));
  assert.ok(!stepper.spec.steps[0].explain.includes('<br'));

  const mdBr = genui.renderMarkdownHtml('Line one<br/><br/>Line two');
  assert.ok(!mdBr.includes('&lt;br'));
  assert.ok(mdBr.includes('Line one') && mdBr.includes('Line two'));
});

test('genui auto-upgrades ```json blocks with known GenUI types while preserving plain JSON', () => {
  const sample = '```json\n{"type":"quiz","question":"Q?","options":["A","B"],"answerIndex":0}\n```\n\n```json\n{"foo": 123}\n```';
  const segs = genui.parseSegments(sample);
  assert.equal(segs[0].type, 'genui');
  assert.equal(segs[0].spec.type, 'quiz');
  assert.equal(segs[1].type, 'markdown');
});

test('genui unwraps single-key wrapper widgets like {"quiz": {...}}', () => {
  const sample = '```json\n{"quiz":{"question":"What is pred 5?","options":["4","5"],"answerIndex":0}}\n```';
  const segs = genui.parseSegments(sample);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].type, 'genui');
  assert.equal(segs[0].spec.type, 'quiz');
  assert.equal(segs[0].spec.question, 'What is pred 5?');
  assert.deepEqual(segs[0].spec.options, ['4', '5']);
});

test('genui normalizes compare left/right and diagram item aliases', () => {
  const sample = `\`\`\`json
{
  "type": "compare",
  "left": { "language": "typescript", "label": "TypeScript / Rust", "code": "let paths: List<List<Point>>;" },
  "right": { "language": "lean", "label": "Lean 4", "code": "def paths : List (List Point)" }
}
\`\`\`

\`\`\`genui
{
  "type": "diagram",
  "title": "Currying",
  "items": [{ "label": "add 4", "tag": "1 arg", "description": "Nat → Nat" }]
}
\`\`\``;
  const segs = genui.parseSegments(sample);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].type, 'genui');
  assert.equal(segs[0].spec.tabs.length, 2);
  assert.equal(segs[0].spec.tabs[0].label, 'TypeScript / Rust');
  assert.equal(segs[0].spec.tabs[0].lang, 'typescript');
  assert.equal(segs[0].spec.tabs[1].lang, 'lean');
  assert.equal(segs[1].type, 'genui');
  assert.equal(segs[1].spec.nodes[0].title, 'add 4');
  assert.equal(segs[1].spec.nodes[0].badge, '1 arg');
  assert.equal(segs[1].spec.nodes[0].body, 'Nat → Nat');
});

test('genui parses ```genui:comparison fences with concept/languages and no type field', () => {
  const sample = `Unlike structures, inductive datatypes can have multiple constructors.

\`\`\`genui:comparison
{
  "concept": "Inductive Datatypes vs Enums",
  "languages": [
    { "name": "Lean 4", "code": "inductive Bool where\\n  | false : Bool\\n  | true : Bool" },
    { "name": "Rust", "code": "enum Bool {\\n  False,\\n  True,\\n}" }
  ]
}
\`\`\``;
  const segs = genui.parseSegments(sample);
  assert.equal(segs.length, 2);
  assert.equal(segs[1].type, 'genui');
  assert.equal(segs[1].spec.type, 'compare');
  assert.equal(segs[1].spec.title, 'Inductive Datatypes vs Enums');
  assert.equal(segs[1].spec.tabs.length, 2);
  assert.equal(segs[1].spec.tabs[0].label, 'Lean 4');
  assert.equal(segs[1].spec.tabs[1].label, 'Rust');
});

test('genui parses bare widget fences like ```quiz and ```diagram directly', () => {
  const sample = '```quiz\n{"question":"Which type?","options":["A","B"],"answerIndex":1}\n```';
  const segs = genui.parseSegments(sample);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].type, 'genui');
  assert.equal(segs[0].spec.type, 'quiz');
  assert.equal(segs[0].spec.answerIndex, 1);
});

test('genui repairs literal newlines inside JSON strings and infers quiz shape without type', () => {
  const sample = '```json\n{\n  "question": "What is Nat.zero?",\n  "choices": ["0", "1"],\n  "answerIndex": 0,\n  "explanation": "Line 1\nLine 2"\n}\n```';
  const segs = genui.parseSegments(sample);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].type, 'genui');
  assert.equal(segs[0].spec.type, 'quiz');
  assert.equal(segs[0].spec.question, 'What is Nat.zero?');
});

test('genui scanner handles triple-backtick code fences nested inside JSON strings', () => {
  const nested = `\`\`\`genui
{
  "type": "stepper",
  "title": "Why structures work",
  "steps": [
    {
      "title": "1) Lean 4 example",
      "content": "\`\`\`lean\\nstructure Person where\\n    name : String\\n    age : Nat\\n\`\`\`\\nExplanation here."
    },
    {
      "title": "2) Summary",
      "content": "Use inductive for choices."
    }
  ]
}
\`\`\``;
  const segs = genui.parseSegments(nested);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].type, 'genui');
  assert.equal(segs[0].spec.type, 'stepper');
  assert.equal(segs[0].spec.steps.length, 2);
  assert.ok(segs[0].spec.steps[0].content.includes('structure Person where'));
});

// 3. GenUI Parser tests
test('genui.parseSegments separates markdown and typed widget blocks', () => {
  const sample = `Here is how it works:

\`\`\`genui
{
  "type": "compare",
  "title": "Struct vs Go",
  "tabs": [
    { "lang": "Lean 4", "code": "structure Point where\\n  x : Float" },
    { "lang": "Go", "code": "type Point struct { X float64 }" }
  ]
}
\`\`\`

Now try this quick check:

\`\`\`genui
{
  "type": "prompt_input",
  "title": "Which part feels fuzzy?",
  "mode": "single",
  "options": ["Nat.succ", "Where k comes from"],
}
\`\`\``;

  const segs = genui.parseSegments(sample);
  assert.equal(segs.length, 4);
  assert.equal(segs[0].type, 'markdown');
  assert.equal(segs[1].type, 'genui');
  assert.equal(segs[1].spec.type, 'compare');
  assert.equal(segs[1].spec.tabs.length, 2);
  assert.equal(segs[2].type, 'markdown');
  assert.equal(segs[3].type, 'genui');
  assert.equal(segs[3].spec.type, 'prompt_input'); // Trailing comma tolerated!
  assert.equal(segs[3].spec.options.length, 2);
});

test('genui.parseSegments handles in-progress streaming genui fences gracefully', () => {
  const partial = `Intro text.\n\n\`\`\`genui\n{"type": "stepper", "steps": [{"label": "Ste`;
  const segs = genui.parseSegments(partial);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].type, 'markdown');
  assert.equal(segs[1].type, 'genui_streaming');
});

test('genui.parseSegments falls back safely on broken JSON', () => {
  const broken = 'Before\n\n```genui\n{not valid json at all\n```\n\nAfter';
  const segs = genui.parseSegments(broken);
  assert.equal(segs.length, 3);
  assert.equal(segs[1].type, 'markdown');
});

// 4. XSS-safe Markdown tests
test('genui.renderMarkdownHtml escapes raw HTML/XSS while preserving formatting', () => {
  const html = genui.renderMarkdownHtml('**Bold** and `Nat` and <script>alert(1)</script>');
  assert.ok(html.includes('<strong>Bold</strong>'));
  assert.ok(html.includes('<code class="lsb-inline-code">Nat</code>'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('genui.renderMarkdownHtml renders LaTeX display/inline math as crisp Unicode', () => {
  const html = genui.renderMarkdownHtml(
    'In math notation:\n\\[\nsucc : Nat \\rightarrow Nat\n\\]\nAnd inline \\( \\forall n \\in \\mathbb{N}, n \\le n \\).'
  );
  assert.ok(html.includes('<div class="lsb-math-line">succ : Nat → Nat</div>'));
  assert.ok(html.includes('<code class="lsb-inline-code">∀ n ∈ ℕ, n ≤ n</code>'));
  assert.ok(!html.includes('\\rightarrow'));
});

test('genui.renderMarkdownHtml preserves numbered list indices across code blocks', () => {
  const html = genui.renderMarkdownHtml(
    '1. First idea\n\n```lean\ndef x := 1\n```\n\n2. Second idea\n\n3. Third idea'
  );
  assert.ok(html.includes('<ol class="lsb-md-list"><li>First idea</li></ol>'));
  assert.ok(html.includes('<ol class="lsb-md-list" start="2"><li>Second idea</li></ol>'));
  assert.ok(html.includes('<ol class="lsb-md-list" start="3"><li>Third idea</li></ol>'));
});

test('genui.renderMarkdownHtml renders GFM Markdown tables cleanly', () => {
  const html = genui.renderMarkdownHtml(
    '| Lean | C# or Java style |\n|---|---|\n| `List Nat` | `List<Nat>` |\n| `List String` | `List<String>` |'
  );
  assert.ok(html.includes('<table class="lsb-md-table">'));
  assert.ok(html.includes('<th>Lean</th><th>C# or Java style</th>'));
  assert.ok(html.includes('<td><code class="lsb-inline-code">List Nat</code></td>'));
  assert.ok(!html.includes('|---|---|'));
});

test('genui repairs corrupted UTF-8 Greek type parameters (\\uFFFD\\uFFFD : Type)', () => {
  const html = genui.renderMarkdownHtml(
    '```lean\ninductive CustomList (\uFFFD\uFFFD : Type) where\n  | empty : CustomList α\n```'
  );
  assert.ok(html.includes('α'));
  assert.ok(!html.includes('\uFFFD'));
});

// 5. Live Lean 4 Sandbox tests
test('genui.buildPlaygroundUrl encodes code and respects dark/light themes', () => {
  const darkUrl = genui.buildPlaygroundUrl('def f (x : Nat) := x + 1', 'dark');
  assert.ok(darkUrl.startsWith('https://live.lean-lang.org/?theme=dark&wordWrap=true#code='));
  assert.ok(darkUrl.includes('%28') && darkUrl.includes('%29'), 'Escapes parentheses for lean4web URL safety');
  assert.equal(decodeURIComponent(darkUrl.split('#code=')[1]), 'def f (x : Nat) := x + 1');

  const sepiaUrl = genui.buildPlaygroundUrl('#eval 42', 'sepia');
  assert.ok(sepiaUrl.startsWith('https://live.lean-lang.org/?theme=dark&wordWrap=true#code='));

  const lightUrl = genui.buildPlaygroundUrl('#eval 42', 'light');
  assert.ok(lightUrl.startsWith('https://live.lean-lang.org/?theme=light&wordWrap=true#code='));
});

test('genui adds Run button only to Lean 4 code blocks and not Rust/Go/TS blocks', () => {
  assert.equal(genui.isLeanLang('lean'), true);
  assert.equal(genui.isLeanLang('Lean 4'), true);
  assert.equal(genui.isLeanLang('lean4'), true);
  assert.equal(genui.isLeanLang('rust'), false);
  assert.equal(genui.isLeanLang('go'), false);
  assert.equal(genui.isLeanLang('ts'), false);

  const md = '```lean\n#eval 1 + 2\n```\n\n```rust\nfn main() {}\n```\n\n```go\npackage main\n```';
  const html = genui.renderMarkdownHtml(md);
  const runMatches = html.match(/data-lsb-run="/g) || [];
  assert.equal(runMatches.length, 1, 'Expected exactly 1 Run button (only on the Lean block)');
  assert.ok(html.includes('lsb-code-run-btn'));
});

test('Simple / Deep default explanation mode is wired across Setup, Content, and Background', () => {
  const html = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.html'), 'utf8');
  assert.ok(html.includes('data-depth="simple"'));
  assert.ok(html.includes('data-depth="deep"'));

  for (const file of ['src/background/service-worker.js', 'src/sidepanel/sidepanel.js', 'src/content/content-script.js']) {
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.ok(src.includes("explainDepth: 'simple'"), `Expected explainDepth default in ${file}`);
  }
});

test('Power Off / Pause and Resume controls are wired across Popup, Content, Side Panel, and Theme CSS', () => {
  const popupHtml = fs.readFileSync(path.join(ROOT, 'src/popup/popup.html'), 'utf8');
  assert.ok(popupHtml.includes('id="powerSwitch"'));
  assert.ok(popupHtml.includes('id="resumeBtn"'));
  const popupJs = fs.readFileSync(path.join(ROOT, 'src/popup/popup.js'), 'utf8');
  assert.ok(popupJs.includes('lsb_paused'));
  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('applyPausedState'));
  assert.ok(contentJs.includes('lsb-dock-power'));
  const sidepanelJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(sidepanelJs.includes('changes.lsb_paused'));
  const darkCss = fs.readFileSync(path.join(ROOT, 'src/content/dark-theme.css'), 'utf8');
  assert.ok(darkCss.includes('html[data-lsb-paused="1"]'));
});

test('genui parses hint_ladder GenUI widgets and bare ```hints fences', () => {
  const sample = `\`\`\`genui
{
  "type": "hint_ladder",
  "title": "Hint Ladder: List.reverse",
  "hints": [
    { "label": "Hint 1 · Direction", "body": "Try structural induction on the list." },
    { "label": "Hint 2 · Shape", "body": "Split on nil and cons:", "code": "induction xs with\\n| nil => sorry\\n| cons x xs ih => sorry" },
    { "label": "Hint 3 · Solution", "body": "Close both goals:", "code": "induction xs with\\n| nil => simp\\n| cons x xs ih => simp [ih]" }
  ]
}
\`\`\``;
  const segs = genui.parseSegments(sample);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].type, 'genui');
  assert.equal(segs[0].spec.type, 'hint_ladder');
  assert.equal(segs[0].spec.hints.length, 3);

  const bare = '```hints\n{"title":"Quick","hints":["Step 1","Step 2"]}\n```';
  const bareSegs = genui.parseSegments(bare);
  assert.equal(bareSegs[0].type, 'genui');
  assert.equal(bareSegs[0].spec.type, 'hint_ladder');
});

test('genui expands VS Code-style Lean 4 backslash abbreviations at cursor', () => {
  const r1 = genui.expandLeanAbbrevAtCursor('Nat \\to', 7, true);
  assert.equal(r1.text, 'Nat → ');
  assert.equal(r1.symbol, '→');

  const r2 = genui.expandLeanAbbrevAtCursor('def f (\\a : Type) := x', 9, false);
  assert.equal(r2.text, 'def f (α : Type) := x');
  assert.equal(r2.cursor, 8);

  const r3 = genui.expandLeanAbbrevAtCursor('\\forall n : \\N, n \\le n', 7, true);
  assert.equal(r3.text, '∀  n : \\N, n \\le n');

  const r4 = genui.expandLeanAbbrevAtCursor('goal \\|- P', 8, false);
  assert.equal(r4.text, 'goal ⊢ P');
  assert.equal(genui.expandLeanAbbrevAtCursor('plain text', 10, false), null);
});

test('v2 features (Sandbox Coach, Rosetta Stone, Mastery Map) are wired cleanly', () => {
  const bridge = fs.readFileSync(path.join(ROOT, 'src/sandbox/bridge.js'), 'utf8');
  assert.ok(bridge.includes("msg.action === 'inspect'"));
  assert.ok(bridge.includes('readInfoviewText'));

  const spHtml = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.html'), 'utf8');
  assert.ok(spHtml.includes('lsb-rosetta-panel'));
  assert.ok(spHtml.includes('lsb-sandbox-coach'));
  assert.ok(spHtml.includes('data-notes-view="mastery"'));

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('runSandboxCoach'));
  assert.ok(spJs.includes('renderMasteryMap'));
  assert.ok(spJs.includes('setupDrawerLeanSymbols'));
});

test('genui.buildHighlightedCodeHtml caches repeated blocks (O(1) LRU hit) and stays bounded', () => {
  const sample = 'def fib : Nat → Nat\n  | 0 => 0\n  | 1 => 1\n  | n + 2 => fib (n + 1) + fib n';
  const first = genui.buildHighlightedCodeHtml(sample, 'lean');
  const second = genui.buildHighlightedCodeHtml(sample, 'lean');
  assert.strictEqual(first, second, 'Expected identical cached object reference on repeat call');

  // Exercise LRU eviction cleanly beyond max capacity without errors
  for (let i = 0; i < 260; i++) {
    genui.buildHighlightedCodeHtml(`def v${i} : Nat := ${i}`, 'lean');
  }
  const afterEvict = genui.buildHighlightedCodeHtml(sample, 'lean');
  assert.equal(afterEvict.html, first.html);
  assert.equal(afterEvict.lineCount, first.lineCount);
});

test('genui.createStreamScheduler coalesces burst updates and supports flush/cancel', () => {
  let runs = 0;
  const sched = genui.createStreamScheduler(() => {
    runs++;
  }, 60);

  // Burst 20 token updates then flush immediately -> should render exactly once
  for (let i = 0; i < 20; i++) sched.schedule();
  sched.flush();
  assert.equal(runs, 1, 'Expected 20 coalesced schedules + flush to render once');

  // Flushing when clean should be a no-op
  sched.flush();
  assert.equal(runs, 1, 'Expected clean flush to be a no-op');

  // Cancel discards pending dirty render cleanly
  sched.schedule();
  sched.cancel();
  sched.flush();
  assert.equal(runs, 1, 'Expected cancelled schedule not to render on flush');
});

test('genui.splitStreamingMarkdownChunks keeps fenced code and display math intact', () => {
  assert.deepEqual(genui.splitStreamingMarkdownChunks('One\n\nTwo'), ['One', 'Two']);

  const fenced = genui.splitStreamingMarkdownChunks(
    'Intro\n\n```lean\ntheorem a : True\n\ntheorem b : True\n```\n\nOutro'
  );
  assert.equal(fenced.length, 3);
  assert.ok(fenced[1].includes('theorem a') && fenced[1].includes('theorem b'));

  const math = genui.splitStreamingMarkdownChunks('a\n\n$$\nx + y\n\nz\n$$\n\nb');
  assert.equal(math.length, 3);
  assert.ok(math[1].includes('x + y') && math[1].includes('z'));

  const fencedDollar = genui.splitStreamingMarkdownChunks('```lean\n$$\n\ntheorem a : True\n```\n\nAfter');
  assert.equal(fencedDollar.length, 2, 'math delimiters inside code fences must not block later splits');
});

test('genui.createStreamingRenderer reuses stable chunks and rebuilds only the tail', () => {
  class FakeNode {
    constructor() {
      this.childNodes = [];
      this.parentNode = null;
      this.__frag = false;
    }
    appendChild(n) {
      if (n.__frag) {
        for (const c of n.childNodes.slice()) this.appendChild(c);
        n.childNodes = [];
        return n;
      }
      if (n.parentNode) n.parentNode.removeChild(n);
      n.parentNode = this;
      this.childNodes.push(n);
      return n;
    }
    removeChild(n) {
      const i = this.childNodes.indexOf(n);
      if (i >= 0) {
        this.childNodes.splice(i, 1);
        n.parentNode = null;
      }
      return n;
    }
    replaceChildren(...args) {
      for (const c of this.childNodes) c.parentNode = null;
      this.childNodes = [];
      for (const a of args) this.appendChild(a);
    }
  }
  class FakeEl extends FakeNode {
    constructor() {
      super();
      this.dataset = {};
      this.classList = { add() {}, remove() {}, toggle() {} };
    }
    set className(v) { this._className = v; }
    get className() { return this._className || ''; }
    set innerHTML(v) { this._html = String(v); }
    get innerHTML() { return this._html || ''; }
    querySelectorAll() { return []; }
  }

  const prevDoc = global.document;
  global.document = {
    createElement: () => new FakeEl(),
    createDocumentFragment: () => {
      const f = new FakeNode();
      f.__frag = true;
      return f;
    }
  };

  try {
    const container = new FakeEl();
    const renderer = genui.createStreamingRenderer(container);

    renderer.update('Alpha\n\nBeta');
    assert.equal(container.childNodes.length, 2);
    const first = container.childNodes[0];

    renderer.update('Alpha\n\nBeta grows');
    assert.equal(container.childNodes.length, 2);
    assert.equal(container.childNodes[0], first, 'stable leading chunk must be reused');
    const tail = container.childNodes[1];

    renderer.update('Alpha\n\nBeta grows\n\nGamma');
    assert.equal(container.childNodes.length, 3);
    assert.equal(container.childNodes[0], first);
    assert.equal(container.childNodes[1], tail, 'completed middle chunk must be reused');

    renderer.update('Alpha');
    assert.equal(container.childNodes.length, 1, 'shrinking output removes stale nodes');

    renderer.finalize('Alpha\n\nBeta\n\nGamma');
    assert.equal(container.childNodes.length, 1, 'finalize renders the whole markdown as one stable block');
    assert.equal(container.childNodes[0].className, 'lsb-md');

    renderer.update('Fresh');
    assert.equal(container.childNodes.length, 1);
    assert.equal(container.childNodes[0].className, 'lsb-md lsb-stream-chunk', 'renderer remains usable after finalize');
  } finally {
    if (prevDoc === undefined) delete global.document;
    else global.document = prevDoc;
  }
});

test('full-extension performance optimizations are wired cleanly across all modules', () => {
  const bridge = fs.readFileSync(path.join(ROOT, 'src/sandbox/bridge.js'), 'utf8');
  assert.ok(bridge.includes('cachedHandles'), 'Expected cached Monaco handles in src/sandbox/bridge.js');
  assert.ok(bridge.includes('applyMonacoPerfOptions'), 'Expected direct Monaco option tuning');
  assert.ok(bridge.includes('maxLines'), 'Expected rolling Preview.lean line cap');
  assert.ok(bridge.includes('contentChanged'), 'Expected live editor content sync from the sandbox');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('createStreamScheduler'), 'Expected coalesced streaming in src/sidepanel/sidepanel.js');
  assert.ok(spJs.includes('createStreamingRenderer'), 'Expected incremental streaming renderer in src/sidepanel/sidepanel.js');
  assert.ok(spJs.includes('scheduleVocabRender'), 'Expected debounced vocab search');
  assert.ok(spJs.includes('scheduleMasteryRender'), 'Expected debounced mastery sync');
  assert.ok(spJs.includes('readMasterySnapshot'), 'Expected scoped mastery storage snapshot');
  assert.ok(spJs.includes('chatStorageKey'), 'Expected per-chat storage keys');
  assert.ok(spJs.includes('deferLoad'), 'Expected lazy sandbox iframe loading');
  assert.ok(spJs.includes('chatRenderer.finalize'), 'Expected stable final chat render');
  assert.ok(spJs.includes('lsb_sandbox_state'), 'Expected persisted sandbox tabs and code');
  assert.ok(spJs.includes('handleSandboxContentChanged'), 'Expected live sandbox edit sync');
  assert.ok(spJs.includes('restoreSandboxState'), 'Expected sandbox tabs restored on boot');
  assert.ok(spJs.includes('lsb_active_tab'), 'Expected last open panel restored on boot');

  const spCss = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.css'), 'utf8');
  assert.ok(spCss.includes('contain: strict'), 'Expected strict containment on Monaco iframe stage');
  assert.ok(spCss.includes('content-visibility: auto'), 'Expected content-visibility on deck/note cards');
  assert.ok(!spCss.includes('backdrop-filter: blur(12px)'), 'Expected GPU blur removed from settings footer');

  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('createStreamScheduler'), 'Expected coalesced streaming in popover');
  assert.ok(contentJs.includes('createStreamingRenderer'), 'Expected incremental streaming renderer in popover');
  assert.ok(contentJs.includes('streamRenderer.finalize'), 'Expected stable final popover render');
  assert.ok(contentJs.includes('locateHighlightSlices'), 'Expected batched highlight slice lookup');
  assert.ok(contentJs.includes('progressRafPending'), 'Expected rAF-throttled reading progress');
  assert.ok(contentJs.includes('updateStrokeElementInPlace'), 'Expected in-place SVG stroke updates');
  assert.ok(contentJs.includes('EXCERPT_CACHE_TTL_MS'), 'Expected memoized page excerpt cache');

  const darkCss = fs.readFileSync(path.join(ROOT, 'src/content/dark-theme.css'), 'utf8');
  assert.ok(darkCss.includes('transform: scaleX(0)'), 'Expected GPU scaleX progress bar');

  const bgJs = fs.readFileSync(path.join(ROOT, 'src/background/service-worker.js'), 'utf8');
  assert.ok(bgJs.includes('cachedSettings'), 'Expected cached settings in service worker');
  assert.ok(bgJs.includes('MAX_HISTORY_MESSAGES'), 'Expected capped outbound chat context');
  assert.ok(bgJs.includes('WEB_LOOKUP_CACHE'), 'Expected web lookup LRU cache');
  assert.ok(bgJs.includes('flushChunkDelta'), 'Expected chunk-batched SSE IPC flushing');

  const glossJs = fs.readFileSync(path.join(ROOT, 'src/shared/glossary.js'), 'utf8');
  assert.ok(glossJs.includes('MULTI_WORD_ENTRIES'), 'Expected pre-indexed multi-word glossary table');

  const popJs = fs.readFileSync(path.join(ROOT, 'src/popup/popup.js'), 'utf8');
  assert.ok(popJs.includes('Promise.all'), 'Expected parallel startup queries in src/popup/popup.js');
});

test('sandbox eliminates duplicate scrollbars and overlays resizable collapsible Coach sheet', () => {
  const bridge = fs.readFileSync(path.join(ROOT, 'src/sandbox/bridge.js'), 'utf8');
  assert.ok(bridge.includes('html, body, #root, .app'), 'Expected outer viewport overflow lock in src/sandbox/bridge.js');
  assert.ok(bridge.includes('.infoview:has(> iframe)'), 'Expected duplicate infoview scrollbar removal');
  assert.ok(bridge.includes('polishInfoviewIframe'), 'Expected inner infoview dark scrollbar polish');
  assert.ok(bridge.includes('bindEditorResizeLayout'), 'Expected ResizeObserver Monaco layout sync');

  const spHtml = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.html'), 'utf8');
  assert.ok(spHtml.includes('lsb-coach-resizer'), 'Expected draggable Coach sheet resize grip');
  assert.ok(spHtml.includes('lsb-coach-toggle'), 'Expected minimize/expand Coach sheet toggle');

  const spCss = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.css'), 'utf8');
  assert.ok(spCss.includes('position: absolute; left: 0; right: 0; bottom: 0; z-index: 20'), 'Expected overlay Coach sheet inside sandbox stage');
  assert.ok(spCss.includes('overscroll-behavior: contain'), 'Expected isolated Coach sheet scroll');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('setCoachCollapsed'), 'Expected collapsible Coach sheet handler');
  assert.ok(spJs.includes('is-resizing-coach'), 'Expected iframe pointer-events guard during Coach drag resize');
  assert.ok(spJs.includes('forceHardReload'), 'Expected hard iframe reconnect fallback on dead Lean server');
  assert.ok(bridge.includes('server_stopped'), 'Expected dead server detection in sandbox-bridge restart');
  assert.ok(bridge.includes('observeInfoviewIframes'), 'Expected event-driven Infoview iframe observer');
  assert.ok(!bridge.includes('setInterval('), 'Expected no perpetual setInterval in sandbox bridge');
  assert.ok(bridge.includes('flushIfPending'), 'Expected pagehide/visibilitychange edit flush in sandbox bridge');
});

test('Chrome Web Store compliance, Delete All Data integrity, and sender hardening', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.ok(manifest.description.length <= 132, `manifest.description exceeds CWS 132-char limit (${manifest.description.length})`);
  assert.ok(
    !(manifest.optional_host_permissions || []).some((p) => p === '*://*/*' || p === '<all_urls>' || p === 'https://*/*' || p === 'http://*/*'),
    'Broad wildcard optional_host_permissions must be omitted'
  );
  assert.ok(fs.existsSync(path.join(ROOT, 'PRIVACY.md')), 'Expected PRIVACY.md in repo root');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('.lsb-delete-all-data'), 'Expected Delete All Data handler');
  assert.ok(!spJs.includes('setSandboxEmptyState'), 'Removed non-existent setSandboxEmptyState call');
  assert.ok(!spJs.includes('ui.chatLog'), 'Removed non-existent ui.chatLog reference');
  assert.ok(!spJs.includes('state.activeChatId'), 'Removed non-existent state.activeChatId reference');
  assert.ok(!spJs.includes('state.currentChat'), 'Removed non-existent state.currentChat reference');

  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('changes[PAGE_STORAGE_KEY]'), 'Expected open tabs to clear DOM marks when local data is deleted');

  const bgJs = fs.readFileSync(path.join(ROOT, 'src/background/service-worker.js'), 'utf8');
  assert.ok(bgJs.includes('isExtensionPageSender'), 'Expected extension-page sender validation for privileged actions');
  assert.ok(bgJs.includes('tab?.pendingUrl || tab?.url'), 'Expected pendingUrl fallback in INJECT_TAB');
});

test('UX upgrades: auto-growing multiline composer, adjustable font size, draggable dock, and frictionless Run boot', () => {
  const spHtml = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.html'), 'utf8');
  assert.ok(spHtml.includes('<textarea rows="1" class="lsb-drawer-input"'), 'Expected multiline textarea composer in Tutor');
  assert.ok(spHtml.includes('lsb-composer-actions'), 'Expected ChatGPT-style single-row capsule composer actions');
  assert.ok(!spHtml.includes('Ready when you are.'), 'Expected no generic centered hero heading in Tutor empty state');
  assert.ok(spHtml.includes('lsb-font-dec') && spHtml.includes('lsb-font-inc') && spHtml.includes('lsb-font-reset'), 'Expected Text size stepper in Setup');

  const spCss = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.css'), 'utf8');
  assert.ok(spCss.includes('--lsb-scale: 1'), 'Expected --lsb-scale CSS custom property in sidepanel.css');
  assert.ok(spCss.includes('calc(13.5px * var(--lsb-scale, 1))'), 'Expected scalable reading font sizes');
  assert.ok(spCss.includes('.lsb-font-control'), 'Expected font size stepper styles');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('autoResizeComposer'), 'Expected auto-resizing Tutor textarea handler');
  assert.ok(spJs.includes('ensureSandboxTabLoaded'), 'Expected active sandbox tab auto-load on switching to Run');
  assert.ok(spJs.includes('fontScale: 100'), 'Expected fontScale default in sidepanel.js');
  assert.ok(spJs.includes('applyFontScale'), 'Expected live font scale handler in sidepanel.js');
  assert.ok(spJs.includes("data.type === 'bridgeReady'"), 'Expected bridgeReady font-size sync');

  const popupHtml = fs.readFileSync(path.join(ROOT, 'src/popup/popup.html'), 'utf8');
  assert.ok(popupHtml.includes('id="fontDecBtn"') && popupHtml.includes('id="fontIncBtn"'), 'Expected quick Text Size stepper in toolbar popup');
  const popupJs = fs.readFileSync(path.join(ROOT, 'src/popup/popup.js'), 'utf8');
  assert.ok(popupJs.includes('updateFontScale'), 'Expected font scale persistence in popup.js');

  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('<textarea rows="1" class="lsb-pop-input"'), 'Expected multiline textarea composer in Highlight Popover');
  assert.ok(contentJs.includes('autoResizePopInput'), 'Expected auto-resizing popover textarea handler');
  assert.ok(contentJs.includes('lsb-dock-drag'), 'Expected draggable grip handle on floating dock');
  assert.ok(contentJs.includes('applyDockPosition') && contentJs.includes('lsb_dock_pos'), 'Expected persisted draggable dock positioning');
  assert.ok(contentJs.includes('subbar-below') && contentJs.includes('align-left'), 'Expected smart subbar flip/alignment for moved dock');
  assert.ok(contentJs.includes('applyFontScale') && contentJs.includes('fontScale: 100'), 'Expected live font scaling in content-script Shadow DOM');

  const bridgeJs = fs.readFileSync(path.join(ROOT, 'src/sandbox/bridge.js'), 'utf8');
  assert.ok(bridgeJs.includes("msg.action === 'setFontSize'"), 'Expected live Monaco editor fontSize bridge command');
  assert.ok(bridgeJs.includes("type: 'bridgeReady'"), 'Expected bridgeReady handshake from sandbox iframe');

  const bgJs = fs.readFileSync(path.join(ROOT, 'src/background/service-worker.js'), 'utf8');
  assert.ok(bgJs.includes('fontScale: 100'), 'Expected fontScale default in service-worker.js');
});

test('Speech-to-text merges transcripts cleanly and wires Tutor, Popover, and Side Panel mic permission helper', () => {
  assert.equal(genui.mergeVoiceTranscript('', 'explain Nat', ''), 'explain Nat');
  assert.equal(genui.mergeVoiceTranscript('Question:', 'how does', ' currying work'), 'Question: how does currying work');
  assert.equal(genui.mergeVoiceTranscript('Line 1\n', '  Line 2', ''), 'Line 1\nLine 2');
  assert.equal(genui.mergeVoiceTranscript('Keep me', '', ''), 'Keep me');

  const spHtml = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.html'), 'utf8');
  assert.ok(spHtml.includes('lsb-drawer-mic') && spHtml.includes('lsb-drawer-voice-status'), 'Expected mic button and listening indicator in Tutor');

  const spCss = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.css'), 'utf8');
  assert.ok(spCss.includes('.lsb-mic-btn.is-listening') && spCss.includes('lsb-voice-pulse'), 'Expected listening animation styles in sidepanel.css');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('attachVoiceInput') && spJs.includes('handleSidePanelMicPermission'), 'Expected voice input and Side Panel permission flow in sidepanel.js');
  assert.ok(spJs.includes('src/permissions/mic.html'), 'Expected Side Panel to open mic permission tab on first not-allowed');

  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('lsb-pop-mic') && contentJs.includes('attachVoiceInput'), 'Expected voice dictation in Highlight Popover');

  assert.ok(fs.existsSync(path.join(ROOT, 'src/permissions/mic.html')), 'Expected src/permissions/mic.html');
  assert.ok(fs.existsSync(path.join(ROOT, 'src/permissions/mic.js')), 'Expected src/permissions/mic.js');
});

test('genui detects sorry exercises accurately and ignores comments', () => {
  assert.equal(genui.hasLeanSorry('theorem t : 1 = 1 := by\n  sorry'), true);
  assert.equal(genui.hasLeanSorry('def f (n : Nat) : Nat := sorry'), true);
  assert.equal(genui.hasLeanSorry('-- sorry, this is just a comment\ndef f := 1'), false);
  assert.equal(genui.hasLeanSorry('/- sorry inside block comment -/\n#eval 1 + 1'), false);
  assert.equal(genui.hasLeanSorry('def sorryName := 42'), false);
});

test('genui extracts Lean 4 goal states, compiler diagnostics, and Before/After goal diffs', () => {
  const iv = 'Tactic state\n1 goal\nn : Nat\n⊢ n + 0 = n\nAll messages\n';
  assert.equal(genui.extractGoalState(iv), 'n : Nat\n⊢ n + 0 = n');
  assert.equal(genui.extractGoalState('No goals\n'), 'Goals accomplished');

  const okCheck = genui.analyzeLeanInspection({ diagnostics: [], infoview: 'No goals' });
  assert.equal(okCheck.hasErrors, false);
  assert.equal(okCheck.goal, 'Goals accomplished');

  const errCheck = genui.analyzeLeanInspection({
    diagnostics: [{ line: 3, severity: 'error', message: 'type mismatch' }],
    infoview: ''
  });
  assert.equal(errCheck.hasErrors, true);
  assert.ok(errCheck.errorSummary.includes('Line 3: type mismatch'));

  const syntaxErrCheck = genui.analyzeLeanInspection({
    diagnostics: [],
    infoview: "All Messages (1)\nMathlibDemo.lean:10:0\nunexpected token '#'; expected command"
  });
  assert.equal(syntaxErrCheck.hasErrors, true);
  assert.ok(syntaxErrCheck.errorSummary.includes("unexpected token '#'"));

  const bridge = fs.readFileSync(path.join(ROOT, 'src/sandbox/bridge.js'), 'utf8');
  assert.ok(bridge.includes('readInfoviewDiagnostics'), 'Expected DOM diagnostic extraction from lean4-infoview iframe');
  assert.ok(bridge.includes('squiggly-error'), 'Expected Monaco squiggly-error decoration fallback');

  const solvedDiff = genui.buildGoalDiff('n : Nat\n⊢ n + 0 = n', 'Goals accomplished', { diagnostics: [], infoview: 'No goals' });
  assert.equal(solvedDiff.status, 'solved');

  const changedDiff = genui.buildGoalDiff('n : Nat\n⊢ n + 0 = n', '⊢ 0 + 0 = 0', { diagnostics: [], infoview: '⊢ 0 + 0 = 0' });
  assert.equal(changedDiff.status, 'changed');

  const errDiff = genui.buildGoalDiff('⊢ P', '', { diagnostics: [{ line: 2, severity: 'error', message: "tactic 'rfl' failed" }], infoview: '' });
  assert.equal(errDiff.status, 'error');
});

test('genui parses tactics widgets and wires Tactic Insert and Solve across modules', () => {
  const sample = '```tactics\n{"title":"Next","goal":"⊢ n + 0 = n","suggestions":[{"tactic":"rfl","why":"Closes definitional equality"}]}\n```';
  const segs = genui.parseSegments(sample);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].type, 'genui');
  assert.equal(segs[0].spec.type, 'tactics');
  assert.equal(segs[0].spec.suggestions.length, 1);

  const bridge = fs.readFileSync(path.join(ROOT, 'src/sandbox/bridge.js'), 'utf8');
  assert.ok(bridge.includes("msg.action === 'insertTactic'"), 'Expected insertTactic bridge command');
  assert.ok(bridge.includes("msg.action === 'undo'"), 'Expected undo bridge command');
  assert.ok(bridge.includes("msg.action === 'focusSorry'"), 'Expected focusSorry bridge command');

  const spHtml = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.html'), 'utf8');
  assert.ok(!spHtml.includes('lsb-coach-fix'), 'Expected Fix button removed from Coach bar');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('insertTacticIntoSandbox'), 'Expected one-click tactic insert + goal diff');
  assert.ok(spJs.includes('solveExerciseInSandbox'), 'Expected sorry exercise loader');

  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('hasLeanSorry') && contentJs.includes('solveInSandbox'), 'Expected sorry detector and Solve button in content-script.js');

  const darkCss = fs.readFileSync(path.join(ROOT, 'src/content/dark-theme.css'), 'utf8');
  assert.ok(darkCss.includes('.lsb-page-run-btn.is-solve'), 'Expected Solve pill styles in dark-theme.css');
});

test('bundled Newsreader, IBM Plex Sans & JetBrains Mono fonts and Monograph Light/Sepia/Dark surfaces are wired cleanly', () => {
  const fontFiles = [
    'assets/fonts/newsreader-latin.woff2',
    'assets/fonts/ibm-plex-sans-latin.woff2',
    'assets/fonts/jetbrains-mono-latin.woff2'
  ];
  for (const rel of fontFiles) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing bundled font: ${rel}`);
    assert.ok(fs.statSync(full).size > 5000, `Font file looks empty or truncated: ${rel}`);
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  const war = manifest.web_accessible_resources || [];
  assert.ok(
    war.some((entry) => Array.isArray(entry.resources) && entry.resources.includes('assets/fonts/*.woff2')),
    'Expected assets/fonts/*.woff2 in manifest web_accessible_resources'
  );

  const spCss = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.css'), 'utf8');
  assert.ok(spCss.includes('../../assets/fonts/newsreader-latin.woff2'), 'Expected bundled Newsreader @font-face in sidepanel.css');
  assert.ok(spCss.includes('../../assets/fonts/ibm-plex-sans-latin.woff2'), 'Expected bundled IBM Plex Sans @font-face in sidepanel.css');
  assert.ok(spCss.includes('../../assets/fonts/jetbrains-mono-latin.woff2'), 'Expected bundled JetBrains Mono @font-face in sidepanel.css');
  assert.ok(spCss.includes('[data-theme="light"]') && spCss.includes('[data-theme="sepia"]'), 'Expected Light and Sepia theme tokens in sidepanel.css');
  assert.ok(!spCss.includes('linear-gradient(180deg, #3b82f6'), 'Expected no glossy blue gradient buttons in sidepanel.css');

  const popupHtml = fs.readFileSync(path.join(ROOT, 'src/popup/popup.html'), 'utf8');
  assert.ok(popupHtml.includes('../../assets/fonts/newsreader-latin.woff2'), 'Expected bundled Newsreader @font-face in popup.html');
  assert.ok(popupHtml.includes('../../assets/fonts/ibm-plex-sans-latin.woff2'), 'Expected bundled IBM Plex Sans @font-face in popup.html');

  const micHtml = fs.readFileSync(path.join(ROOT, 'src/permissions/mic.html'), 'utf8');
  assert.ok(micHtml.includes('../../assets/fonts/newsreader-latin.woff2'), 'Expected bundled Newsreader @font-face in mic.html');
  assert.ok(micHtml.includes('../../assets/fonts/ibm-plex-sans-latin.woff2'), 'Expected bundled IBM Plex Sans @font-face in mic.html');

  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('ensureBundledFonts'), 'Expected ensureBundledFonts() in content-script.js for Shadow DOM typography');
  assert.ok(!contentJs.includes('linear-gradient(180deg, #3b82f6'), 'Expected no glossy blue gradient buttons in content-script.js');
  assert.ok(!contentJs.includes('lsb-dock-run'), 'Expected redundant Run button removed from floating dock');
});

test('pre-store security, postMessage origin lock, URL validation, and performance hardening', () => {
  const bridge = fs.readFileSync(path.join(ROOT, 'src/sandbox/bridge.js'), 'utf8');
  assert.ok(bridge.includes('ancestorOrigins'), 'Expected ancestorOrigins check in bridge.js');
  assert.ok(bridge.includes('/^chrome-extension:\\/\\//.test(ev.origin'), 'Expected strict chrome-extension:// origin check in bridge.js');
  assert.ok(!bridge.includes(", '*')"), 'Expected zero wildcard postMessage targetOrigin in bridge.js');

  const sw = fs.readFileSync(path.join(ROOT, 'src/background/service-worker.js'), 'utf8');
  assert.ok(sw.includes('function validateEndpointUrl'), 'Expected HTTPS/localhost endpoint URL validation in service-worker.js');
  assert.ok(sw.includes('MAX_SINGLE_MESSAGE_CHARS'), 'Expected per-message payload size cap in service-worker.js');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('function safeHttpUrl'), 'Expected safeHttpUrl sanitizer for stored links in sidepanel.js');
  assert.ok(spJs.includes('noopener noreferrer'), 'Expected rel="noopener noreferrer" on external links in sidepanel.js');
  assert.ok(spJs.includes('bgReconnectDelay'), 'Expected exponential backoff on port reconnect in sidepanel.js');
  assert.ok(spJs.includes('if (sender?.id && sender.id !== chrome.runtime.id) return;'), 'Expected runtime sender check in sidepanel.js');
  assert.ok(spJs.includes('!tab.bridgeReady') && spJs.includes('iframe_not_ready'), 'Expected verified bridgeReady guard before sandbox postMessage');

  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('function escapeAttrValue'), 'Expected CSS attribute escaping for highlight IDs');
  assert.ok(contentJs.includes('dockResizeRaf'), 'Expected rAF throttling on window resize dock clamping');
  assert.ok(!contentJs.includes('PROVIDER_PRESETS'), 'Expected dead PROVIDER_PRESETS removed from content-script.js');
  assert.ok(contentJs.includes('if (sender?.id && sender.id !== chrome.runtime.id) return;'), 'Expected runtime sender check in content-script.js');

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  const warMatches = (manifest.web_accessible_resources || []).flatMap((e) => e.matches || []);
  assert.ok(!warMatches.includes('<all_urls>'), 'Expected tighter http/https web_accessible_resources matches instead of <all_urls>');
  assert.ok(warMatches.includes('https://*/*') && warMatches.includes('http://*/*'));
});

test('sandbox bridge smart Lean 4 auto-indent handles defs, match, blocks, comments, and autocomplete safely', () => {
  const bridgeSrc = fs.readFileSync(path.join(ROOT, 'src/sandbox/bridge.js'), 'utf8');

  let lines = [''];
  let cursor = { lineNumber: 1, column: 1 };
  let modelOpts = { tabSize: 4, indentSize: 4, insertSpaces: true };
  let suggestVisible = false;
  const keyListeners = [];
  const changeListeners = [];
  const microtasks = [];
  const windowListeners = new Map();

  const model = {
    getValue: () => lines.join('\n'),
    setValue: (txt) => { lines = String(txt).split('\n'); },
    getLineCount: () => lines.length,
    getLineContent: (ln) => lines[ln - 1] ?? '',
    getLineMaxColumn: (ln) => (lines[ln - 1] ?? '').length + 1,
    getFullModelRange: () => ({
      startLineNumber: 1,
      startColumn: 1,
      endLineNumber: lines.length,
      endColumn: (lines[lines.length - 1] ?? '').length + 1
    }),
    getOptions: () => ({ ...modelOpts }),
    updateOptions: (opts) => {
      if (typeof opts.tabSize === 'number') {
        modelOpts.tabSize = opts.tabSize;
        modelOpts.indentSize = opts.tabSize;
      }
      if (typeof opts.insertSpaces === 'boolean') modelOpts.insertSpaces = opts.insertSpaces;
    }
  };

  const editor = {
    getModel: () => model,
    getValue: () => model.getValue(),
    getPosition: () => ({ ...cursor }),
    setPosition: (pos) => { cursor = { ...pos }; },
    pushUndoStop: () => {},
    updateOptions: () => {},
    getDomNode: () => ({ isConnected: true }),
    onKeyDown: (cb) => { keyListeners.push(cb); },
    onDidChangeModelContent: (cb) => { changeListeners.push(cb); },
    executeEdits: (_src, edits) => {
      for (const e of edits) {
        const r = e.range;
        const before = (lines[r.startLineNumber - 1] ?? '').slice(0, r.startColumn - 1);
        const after = (lines[r.endLineNumber - 1] ?? '').slice(r.endColumn - 1);
        const inserted = (before + e.text + after).split('\n');
        lines.splice(r.startLineNumber - 1, r.endLineNumber - r.startLineNumber + 1, ...inserted);
        const endLine = r.startLineNumber + inserted.length - 1;
        const lastPart = inserted[inserted.length - 1];
        cursor = { lineNumber: endLine, column: lastPart.length - after.length + 1 };
      }
      return true;
    }
  };

  const leanMonaco = {
    updateVSCodeOptions: () => {},
    restart: () => {}
  };

  const codeviewEl = {
    __reactFiber$mock: {
      memoizedState: {
        memoizedState: editor,
        next: { memoizedState: leanMonaco, next: null }
      },
      return: null
    }
  };

  const mockParent = { postMessage: () => {} };
  const mockWindow = {
    parent: mockParent,
    location: {
      search: '?theme=dark',
      ancestorOrigins: ['chrome-extension://abcdefghijklmnop']
    },
    addEventListener: (type, fn) => {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    scrollTo: () => {}
  };

  const mockDoc = {
    documentElement: {
      classList: { toggle: () => {} },
      appendChild: () => {}
    },
    head: { appendChild: () => {} },
    body: null,
    getElementById: () => null,
    createElement: () => ({ id: '', textContent: '' }),
    querySelector: (sel) => {
      if (sel.includes('.codeview')) return codeviewEl;
      if (sel.includes('.suggest-widget.visible')) return suggestVisible ? {} : null;
      return null;
    },
    querySelectorAll: () => [],
    addEventListener: () => {}
  };

  const ctx = vm.createContext({
    window: mockWindow,
    document: mockDoc,
    location: mockWindow.location,
    URLSearchParams,
    Date,
    WeakSet,
    Set,
    Map,
    Array,
    RegExp,
    String,
    Number,
    Boolean,
    Math,
    Object,
    setTimeout: () => 1,
    clearTimeout: () => {},
    requestAnimationFrame: () => 1,
    queueMicrotask: (cb) => microtasks.push(cb)
  });

  vm.runInContext(bridgeSrc, ctx);

  // Trigger message handler 'ping' so bridge attaches bindLeanAutoIndent synchronously
  const msgHandlers = windowListeners.get('message') || [];
  assert.ok(msgHandlers.length >= 1, 'Expected bridge message listener');
  msgHandlers[0]({
    source: mockParent,
    origin: 'chrome-extension://abcdefghijklmnop',
    data: { channel: 'lean-lens-sandbox', reqId: 'r1', action: 'ping' }
  });

  // Model tabSize should be normalized to Lean 4 standard 2 spaces
  assert.equal(modelOpts.tabSize, 2);
  assert.equal(modelOpts.insertSpaces, true);

  function flushMicrotasks() {
    while (microtasks.length) {
      const fn = microtasks.shift();
      fn();
    }
  }

  function simulateEnter(initialLines, lineNum, colNum, opts = {}) {
    lines = [...initialLines];
    cursor = { lineNumber: lineNum, column: colNum };
    suggestVisible = Boolean(opts.suggestVisible);

    // 1. Keydown (unless testing paste/non-Enter edit)
    if (!opts.skipKeyDown) {
      const keyEvent = {
        browserEvent: {
          key: opts.key || 'Enter',
          code: opts.key === 'Tab' ? 'Tab' : 'Enter',
          keyCode: opts.key === 'Tab' ? 9 : 13,
          ctrlKey: Boolean(opts.ctrlKey),
          metaKey: Boolean(opts.metaKey),
          altKey: Boolean(opts.altKey),
          shiftKey: Boolean(opts.shiftKey),
          isComposing: Boolean(opts.isComposing)
        }
      };
      for (const fn of keyListeners) fn(keyEvent);
    }

    // 2. Simulate Monaco native Enter (preserves previous line leading whitespace)
    const curText = lines[lineNum - 1] ?? '';
    const prevLeading = (curText.match(/^[ \t]*/) || [''])[0];
    const insertText = opts.rawInsertText !== undefined ? opts.rawInsertText : `\n${prevLeading}`;
    const before = curText.slice(0, colNum - 1);
    const after = curText.slice(colNum - 1);
    const replacement = (before + insertText + after).split('\n');
    lines.splice(lineNum - 1, 1, ...replacement);
    cursor = {
      lineNumber: lineNum + replacement.length - 1,
      column: prevLeading.length + 1
    };

    // 3. Emit onDidChangeModelContent
    const changeEv = {
      isUndoing: Boolean(opts.isUndoing),
      isRedoing: Boolean(opts.isRedoing),
      isFlush: Boolean(opts.isFlush),
      changes: [
        {
          range: {
            startLineNumber: lineNum,
            startColumn: colNum,
            endLineNumber: lineNum,
            endColumn: colNum
          },
          text: insertText
        }
      ]
    };
    for (const fn of changeListeners) fn(changeEv);
    flushMicrotasks();
    return { lines: [...lines], cursor: { ...cursor } };
  }

  // Exact screenshot case: `def add1 (n : Nat) : Nat :=` + Enter -> 2-space indent
  let res = simulateEnter(['def add1 (n : Nat) : Nat :='], 1, 28);
  assert.deepEqual(res.lines, ['def add1 (n : Nat) : Nat :=', '  ']);
  assert.deepEqual(res.cursor, { lineNumber: 2, column: 3 });

  // Nested `match n with` + Enter -> 4-space indent
  res = simulateEnter(['def isZero (n : Nat) : Bool :=', '  match n with'], 2, 15);
  assert.deepEqual(res.lines, ['def isZero (n : Nat) : Bool :=', '  match n with', '    ']);
  assert.deepEqual(res.cursor, { lineNumber: 3, column: 5 });

  // Match arm `    | 0 =>` + Enter -> 6-space indent
  res = simulateEnter(['    | 0 =>'], 1, 11);
  assert.deepEqual(res.lines, ['    | 0 =>', '      ']);
  assert.deepEqual(res.cursor, { lineNumber: 2, column: 7 });

  // Complete single-line match arm `    | 0 => true` + Enter -> keeps 4 spaces (no extra indent)
  res = simulateEnter(['    | 0 => true'], 1, 16);
  assert.deepEqual(res.lines, ['    | 0 => true', '    ']);

  // Complete one-line def `def add1 (n : Nat) : Nat := n + 1` -> no extra indent
  res = simulateEnter(['def add1 (n : Nat) : Nat := n + 1'], 1, 34);
  assert.deepEqual(res.lines, ['def add1 (n : Nat) : Nat := n + 1', '']);

  // Pattern-matching def header without `:=` -> indents 2 spaces for `| ...`
  res = simulateEnter(['def isZero : Nat → Bool'], 1, 24);
  assert.deepEqual(res.lines, ['def isZero : Nat → Bool', '  ']);

  // `structure Point where`, `theorem ... := by`, `do`, `if ... then`, `else`, `inductive Color`
  assert.equal(simulateEnter(['structure Point where'], 1, 22).lines[1], '  ');
  assert.equal(simulateEnter(['theorem t : True := by'], 1, 23).lines[1], '  ');
  assert.equal(simulateEnter(['def main : IO Unit := do'], 1, 25).lines[1], '  ');
  assert.equal(simulateEnter(['  if n == 0 then'], 1, 17).lines[1], '    ');
  assert.equal(simulateEnter(['  else'], 1, 7).lines[1], '    ');
  assert.equal(simulateEnter(['inductive Color'], 1, 16).lines[1], '  ');

  // Finished `inductive Color deriving Repr` -> no extra indent
  assert.equal(simulateEnter(['inductive Color deriving Repr'], 1, 30).lines[1], '');

  // Line split right after `:=` moves body cleanly onto indented next line
  res = simulateEnter(['def add1 (n : Nat) : Nat := n + 1'], 1, 28);
  assert.deepEqual(res.lines, ['def add1 (n : Nat) : Nat :=', '  n + 1']);
  assert.deepEqual(res.cursor, { lineNumber: 2, column: 3 });

  // Trailing comment after `:=` still indents
  assert.equal(simulateEnter(['def add1 (n : Nat) : Nat := -- body'], 1, 36).lines[1], '  ');

  // Commented-out def and multi-line block comment must NOT indent
  assert.equal(simulateEnter(['-- def add1 (n : Nat) : Nat :='], 1, 31).lines[1], '');
  assert.equal(
    simulateEnter(['/- block comment', 'def add1 (n : Nat) : Nat :='], 2, 28).lines[2],
    ''
  );

  // Char literal `'"'` must not confuse comment/string scanner
  assert.equal(simulateEnter(["def isQuote (c : Char) : Bool := c == '\"'"], 1, 42).lines[1], '');

  // Safety guards: autocomplete open, Shift+Enter, Ctrl+Enter, undo, and paste must NOT auto-indent
  assert.equal(simulateEnter(['def f :='], 1, 9, { suggestVisible: true }).lines[1], '');
  assert.equal(simulateEnter(['def f :='], 1, 9, { shiftKey: true }).lines[1], '');
  assert.equal(simulateEnter(['def f :='], 1, 9, { ctrlKey: true }).lines[1], '');
  assert.equal(simulateEnter(['def f :='], 1, 9, { isUndoing: true }).lines[1], '');
  assert.equal(simulateEnter(['def f :='], 1, 9, { skipKeyDown: true }).lines[1], '');
  assert.equal(simulateEnter(['def f :='], 1, 9, { rawInsertText: '\n  \n' }).lines[1], '  ');
});

test('popover minimize-to-dock is wired cleanly while preserving ground-up Deep Dive explanations', () => {
  const contentJs = fs.readFileSync(path.join(ROOT, 'src/content/content-script.js'), 'utf8');
  assert.ok(contentJs.includes('lsb-pop-min'), 'Expected minimize button in highlight popover header');
  assert.ok(contentJs.includes('lsb-dock-pop-btn'), 'Expected minimized explanation toggle pill on floating dock');
  assert.ok(contentJs.includes('function minimizeHighlightPopover'), 'Expected minimizeHighlightPopover helper');
  assert.ok(contentJs.includes('function restoreHighlightPopover'), 'Expected restoreHighlightPopover helper');
  assert.ok(contentJs.includes('function updatePopoverDockButton'), 'Expected updatePopoverDockButton helper');
  assert.ok(contentJs.includes('if (!state.popover.open || state.popover.minimized) return;'), 'Expected mousedown outside to preserve minimized popover');
  assert.ok(contentJs.includes('if (state.popover.open && !state.popover.minimized) closeHighlightPopover();'), 'Expected Escape not to destroy a minimized popover');

  const swJs = fs.readFileSync(path.join(ROOT, 'src/background/service-worker.js'), 'utf8');
  assert.ok(swJs.includes('building up naturally from familiar basics'), 'Expected ground-up first-principles Deep Dive prompt preserved in service-worker.js');
});

test('v1.0.1 onboarding welcome page, onInstalled trigger, and on-demand provider permissions are wired cleanly', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'src/welcome/welcome.html')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/welcome/welcome.css')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/welcome/welcome.js')));

  const swJs = fs.readFileSync(path.join(ROOT, 'src/background/service-worker.js'), 'utf8');
  assert.ok(swJs.includes("details?.reason === 'install'"), 'Expected fresh-install check in onInstalled');
  assert.ok(swJs.includes('src/welcome/welcome.html'), 'Expected onInstalled to open welcome.html');

  const welcomeJs = fs.readFileSync(path.join(ROOT, 'src/welcome/welcome.js'), 'utf8');
  assert.ok(welcomeJs.includes('chrome.permissions.request'), 'Expected on-demand provider host permission request in welcome.js');
  assert.ok(!welcomeJs.includes('innerHTML'), 'Expected zero innerHTML sinks in welcome.js');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('requestProviderHostPermission'), 'Expected on-demand provider host permission request in sidepanel.js');

  const popupHtml = fs.readFileSync(path.join(ROOT, 'src/popup/popup.html'), 'utf8');
  const popupJs = fs.readFileSync(path.join(ROOT, 'src/popup/popup.js'), 'utf8');
  assert.ok(popupHtml.includes('id="openGuideBtn"'), 'Expected Quick Start & API Guide button in popup.html');
  assert.ok(popupJs.includes('src/welcome/welcome.html'), 'Expected popup to open welcome.html');
});

test('v1.0.1 council hardening: scoped popup theme selector, provider key isolation, permission denial & lastError guards', () => {
  const popupJs = fs.readFileSync(path.join(ROOT, 'src/popup/popup.js'), 'utf8');
  assert.ok(!popupJs.includes("querySelectorAll('[data-theme]')"), 'popup.js must not match <html data-theme> with unscoped [data-theme]');
  assert.ok(popupJs.includes("querySelectorAll('button[data-theme]')"), 'popup.js must scope theme queries to button[data-theme]');

  const welcomeJs = fs.readFileSync(path.join(ROOT, 'src/welcome/welcome.js'), 'utf8');
  assert.ok(welcomeJs.includes("if (apiKeyEl) apiKeyEl.value = '';"), 'welcome.js must clear API key on provider switch');
  assert.ok(welcomeJs.includes("const apiKey = isLocal ? '' : apiKeyEl.value.trim();"), 'welcome.js must not persist cloud keys for local providers');
  assert.ok(welcomeJs.includes('if (!perm.granted)'), 'welcome.js must gate save/test on host permission grant');

  const spJs = fs.readFileSync(path.join(ROOT, 'src/sidepanel/sidepanel.js'), 'utf8');
  assert.ok(spJs.includes('if (!perm.granted)'), 'sidepanel.js must gate save/test on host permission grant');
  assert.ok(spJs.includes("if (chrome.runtime.lastError)"), 'sidepanel.js must handle chrome.runtime.lastError in TEST_AI_CONNECTION');
});

console.log(`\nAll ${passed} tests passed!`);
