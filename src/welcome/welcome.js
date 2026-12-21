/* ==========================================================================
   Lean 4 Lens — Welcome & Quick Setup Controller
   ========================================================================== */
(async function () {
  'use strict';

  const PRESETS = {
    gemini: {
      badge: 'Free Tier',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
      model: 'gemini-2.5-flash',
      keyPlaceholder: 'AIza...'
    },
    groq: {
      badge: 'Free Tier · Fast',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'llama-3.3-70b-versatile',
      keyPlaceholder: 'gsk_...'
    },
    openrouter: {
      badge: 'Multi-Model',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'anthropic/claude-sonnet-4-6',
      keyPlaceholder: 'sk-or-...'
    },
    openai: {
      badge: 'Direct API',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
      keyPlaceholder: 'sk-...'
    },
    anthropic: {
      badge: 'Direct API',
      baseUrl: 'https://api.anthropic.com/v1',
      model: 'claude-sonnet-4-6',
      keyPlaceholder: 'sk-ant-...'
    },
    openserv: {
      badge: 'Managed API',
      baseUrl: 'https://inference-api.openserv.ai/v1',
      model: 'gpt-5.4-mini',
      keyPlaceholder: 'Paste your SERV API key...'
    },
    ollama: {
      badge: 'Local · Free',
      baseUrl: 'http://localhost:11434/v1',
      model: 'qwen2.5-coder:7b',
      keyPlaceholder: 'Not needed for local Ollama'
    },
    lmstudio: {
      badge: 'Local · Free',
      baseUrl: 'http://localhost:1234/v1',
      model: 'local-model',
      keyPlaceholder: 'Not needed for LM Studio'
    }
  };

  const DEMO_GLOSSARY = {
    forall: {
      term: '∀  (Universal Quantifier)',
      text: 'Means "for every". Think of a generic parameter in Rust or TypeScript: a proof of ∀ n : Nat, P n works for every natural number n you pass in.'
    },
    arrow: {
      term: '→  (Function Type / Implication)',
      text: 'Builds a function type (α → α takes an α and returns an α). In proofs, P → Q means "if you have a proof of P, you can produce a proof of Q".'
    },
    defeq: {
      term: ':=  (Definition Binding)',
      text: 'Binds a name or theorem to its body or proof. Unlike = (which is a proposition asserting equality), := introduces the actual implementation.'
    }
  };

  const SYMBOL_ABBREVS = {
    '\\a': 'α',
    '\\alpha': 'α',
    '\\b': 'β',
    '\\beta': 'β',
    '\\->': '→',
    '\\to': '→',
    '\\forall': '∀',
    '\\exists': '∃',
    '\\vdash': '⊢',
    '\\|-': '⊢',
    '\\N': 'ℕ',
    '\\nat': 'ℕ',
    '\\l': 'λ',
    '\\lambda': 'λ',
    '\\le': '≤',
    '\\ge': '≥',
    '\\ne': '≠'
  };

  const versionPill = document.getElementById('versionPill');
  const form = document.getElementById('welcomeSetupForm');
  const providerEl = document.getElementById('wProvider');
  const providerBadge = document.getElementById('wProviderBadge');
  const modelEl = document.getElementById('wModel');
  const apiKeyEl = document.getElementById('wApiKey');
  const toggleKeyBtn = document.getElementById('wToggleKey');
  const saveBtn = document.getElementById('wSaveBtn');
  const saveOnlyBtn = document.getElementById('wSaveOnlyBtn');
  const statusEl = document.getElementById('wStatus');
  const demoPopTerm = document.getElementById('demoPopTerm');
  const demoPopText = document.getElementById('demoPopText');
  const symTryInput = document.getElementById('symTryInput');

  if (versionPill && chrome?.runtime?.getManifest) {
    versionPill.textContent = `v${chrome.runtime.getManifest().version}`;
  }

  // Light / Sepia / Dark theme toggle (Welcome page defaults to crisp Light)
  function applyPageTheme(theme, persist = false) {
    const valid = theme === 'sepia' || theme === 'dark' ? theme : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    document.querySelectorAll('[data-page-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.pageTheme === valid);
    });
    if (persist) {
      try { localStorage.setItem('lsb_welcome_theme', valid); } catch (_) {}
    }
  }

  try {
    applyPageTheme(localStorage.getItem('lsb_welcome_theme') || 'light', false);
  } catch (_) {
    applyPageTheme('light', false);
  }

  document.querySelectorAll('[data-page-theme]').forEach((btn) => {
    btn.addEventListener('click', () => applyPageTheme(btn.dataset.pageTheme, true));
  });

  // Interactive Hero Glossary Demo
  function showDemoSymbol(key) {
    const entry = DEMO_GLOSSARY[key];
    if (!entry) return;
    if (demoPopTerm) demoPopTerm.textContent = entry.term;
    if (demoPopText) demoPopText.textContent = entry.text;
    document.querySelectorAll('.demo-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.demoSym === key);
    });
  }

  document.querySelectorAll('[data-demo-sym]').forEach((el) => {
    el.addEventListener('click', () => showDemoSymbol(el.dataset.demoSym));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showDemoSymbol(el.dataset.demoSym);
      }
    });
  });

  // Live Backslash Symbol Expander Playground
  if (symTryInput) {
    symTryInput.addEventListener('keydown', (e) => {
      if (e.key !== ' ' && e.key !== 'Tab') return;
      const pos = symTryInput.selectionStart ?? symTryInput.value.length;
      const before = symTryInput.value.slice(0, pos);
      const match = before.match(/(\\[A-Za-z>-]+)$/);
      if (!match) return;
      const replacement = SYMBOL_ABBREVS[match[1]];
      if (!replacement) return;
      e.preventDefault();
      const start = pos - match[1].length;
      const suffix = e.key === ' ' ? ' ' : '';
      symTryInput.value =
        symTryInput.value.slice(0, start) +
        replacement +
        suffix +
        symTryInput.value.slice(pos);
      const nextPos = start + replacement.length + suffix.length;
      symTryInput.setSelectionRange(nextPos, nextPos);
    });
  }

  document.querySelectorAll('[data-insert-sym]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!symTryInput) return;
      const sym = btn.dataset.insertSym || '';
      const pos = symTryInput.selectionStart ?? symTryInput.value.length;
      symTryInput.value =
        symTryInput.value.slice(0, pos) + sym + ' ' + symTryInput.value.slice(pos);
      const nextPos = pos + sym.length + 1;
      symTryInput.focus();
      symTryInput.setSelectionRange(nextPos, nextPos);
    });
  });

  function setStatus(text, kind) {
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.className = 'conn-status' + (kind ? ` ${kind}` : '');
  }

  function applyPreset(providerId, preserveModel) {
    const preset = PRESETS[providerId] || PRESETS.gemini;
    if (providerBadge) providerBadge.textContent = preset.badge;
    if (apiKeyEl) apiKeyEl.placeholder = preset.keyPlaceholder;
    if (modelEl && (!preserveModel || !modelEl.value.trim())) {
      modelEl.value = preset.model;
    }
  }

  function buildOriginPattern(rawUrl) {
    try {
      const u = new URL(String(rawUrl || '').trim());
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
      return `${u.protocol}//${u.hostname}/*`;
    } catch (_) {
      return null;
    }
  }

  async function requestProviderPermission(baseUrl) {
    const origin = buildOriginPattern(baseUrl);
    if (!origin || !chrome?.permissions?.request) return { granted: true, origin };
    try {
      const already = await chrome.permissions.contains({ origins: [origin] });
      if (already) return { granted: true, origin };
      const granted = await chrome.permissions.request({ origins: [origin] });
      return { granted: Boolean(granted), origin };
    } catch (_) {
      return { granted: true, origin, unsupported: true };
    }
  }

  async function saveSettings(andTest) {
    const provider = providerEl.value;
    const preset = PRESETS[provider] || PRESETS.gemini;
    const model = modelEl.value.trim() || preset.model;
    const isLocal = provider === 'ollama' || provider === 'lmstudio';
    const apiKey = isLocal ? '' : apiKeyEl.value.trim();

    if (!isLocal && !apiKey) {
      setStatus('Paste your API key first (or choose Ollama / LM Studio for local models).', 'err');
      apiKeyEl.focus();
      return;
    }

    if (saveBtn) saveBtn.disabled = true;
    if (saveOnlyBtn) saveOnlyBtn.disabled = true;

    try {
      const perm = await requestProviderPermission(preset.baseUrl);
      if (!perm.granted) {
        setStatus(`✗ Host permission denied for ${perm.origin || preset.baseUrl}. Allow access when prompted so Lean 4 Lens can reach this provider.`, 'err');
        return;
      }
      const stored = await chrome.storage.local.get(['lsb_settings']);
      const merged = {
        ...(stored.lsb_settings || {}),
        provider,
        baseUrl: preset.baseUrl,
        model,
        apiKey
      };
      await chrome.storage.local.set({ lsb_settings: merged });

      if (!andTest) {
        setStatus('✓ Saved locally in Chrome storage. You are ready to study!', 'ok');
        return;
      }

      setStatus('Testing connection...', '');
      const res = await new Promise((resolve) => {
        chrome.runtime.sendMessage({ type: 'TEST_AI_CONNECTION', settings: merged }, (reply) => {
          if (chrome.runtime.lastError) {
            resolve({ ok: false, message: chrome.runtime.lastError.message });
          } else {
            resolve(reply || { ok: false, message: 'No response from background worker.' });
          }
        });
      });

      if (res?.ok) {
        setStatus(`✓ ${res.message}`, 'ok');
      } else {
        setStatus(`✗ ${res?.message || 'Connection test failed.'}`, 'err');
      }
    } finally {
      if (saveBtn) saveBtn.disabled = false;
      if (saveOnlyBtn) saveOnlyBtn.disabled = false;
    }
  }

  // Load any previously saved settings
  try {
    const data = await chrome.storage.local.get(['lsb_settings']);
    const saved = data.lsb_settings || {};
    if (saved.provider && PRESETS[saved.provider]) {
      providerEl.value = saved.provider;
      if (saved.model) modelEl.value = saved.model;
      if (saved.apiKey) apiKeyEl.value = saved.apiKey;
      applyPreset(saved.provider, true);
    } else {
      providerEl.value = 'gemini';
      applyPreset('gemini', false);
    }
  } catch (_) {
    applyPreset('gemini', false);
  }

  providerEl?.addEventListener('change', () => {
    if (apiKeyEl) apiKeyEl.value = '';
    applyPreset(providerEl.value, false);
    setStatus('', '');
  });

  toggleKeyBtn?.addEventListener('click', () => {
    const isPw = apiKeyEl.type === 'password';
    apiKeyEl.type = isPw ? 'text' : 'password';
    toggleKeyBtn.textContent = isPw ? 'Hide' : 'Show';
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings(true);
  });

  saveOnlyBtn?.addEventListener('click', () => {
    saveSettings(false);
  });
})();
