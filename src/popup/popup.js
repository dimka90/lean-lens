/* ==========================================================================
   Lean 4 Lens — Chrome Toolbar Popup Controller
   ========================================================================== */
(async function () {
  'use strict';

  const statusBadge = document.getElementById('statusBadge');
  const statusText = document.getElementById('statusText');
  const siteSub = document.getElementById('siteSub');
  const powerSwitch = document.getElementById('powerSwitch');
  const pausedCard = document.getElementById('pausedCard');
  const pausedMeta = document.getElementById('pausedMeta');
  const resumeBtn = document.getElementById('resumeBtn');
  const activateCard = document.getElementById('activateCard');
  const controlsWrap = document.getElementById('controlsWrap');
  const sidePanelCard = document.getElementById('sidePanelCard');
  const statsCard = document.getElementById('statsCard');
  const shortcutsCard = document.getElementById('shortcutsCard');
  const enableBtn = document.getElementById('enableBtn');
  const enableMsg = document.getElementById('enableMsg');
  const statChapters = document.getElementById('statChapters');
  const statVocab = document.getElementById('statVocab');
  const statPage = document.getElementById('statPage');
  const fontDecBtn = document.getElementById('fontDecBtn');
  const fontResetBtn = document.getElementById('fontResetBtn');
  const fontIncBtn = document.getElementById('fontIncBtn');

  let activeTab = null;
  let isPaused = false;
  let globalChapters = 0;
  let globalVocab = 0;
  let currentFontScale = 100;

  function clampFontScale(val) {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return 100;
    return Math.max(80, Math.min(150, Math.round(n / 10) * 10));
  }

  function renderFontScaleUi(scale) {
    currentFontScale = clampFontScale(scale);
    if (fontResetBtn) fontResetBtn.textContent = `${currentFontScale}%`;
    if (fontDecBtn) fontDecBtn.disabled = currentFontScale <= 80;
    if (fontIncBtn) fontIncBtn.disabled = currentFontScale >= 150;
  }

  async function updateFontScale(nextScale) {
    const next = clampFontScale(nextScale);
    renderFontScaleUi(next);
    const data = await chrome.storage.local.get(['lsb_settings']);
    const merged = { ...(data.lsb_settings || {}), fontScale: next };
    await chrome.storage.local.set({ lsb_settings: merged });
  }

  async function getCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab || null;
  }

  function formatSiteHost(url) {
    try {
      const u = new URL(url || '');
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        return u.hostname.replace(/^www\./, '');
      }
    } catch (_) {}
    return 'Study Board & Tutor';
  }

  function setStatus(mode, label) {
    statusBadge.classList.remove('on', 'off');
    if (mode) statusBadge.classList.add(mode);
    if (statusText) statusText.textContent = label;
  }

  function setThemeButtons(theme) {
    const valid = theme === 'light' || theme === 'sepia' ? theme : 'dark';
    document.documentElement.setAttribute('data-theme', valid);
    document.querySelectorAll('button[data-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === valid);
    });
  }

  async function loadGlobalStats() {
    const data = await chrome.storage.local.get(['lsb_completed', 'lsb_vocab', 'lsb_theme', 'lsb_paused', 'lsb_settings']);
    isPaused = Boolean(data.lsb_paused);
    globalChapters = Object.keys(data.lsb_completed || {}).length;
    globalVocab = (data.lsb_vocab || []).length;
    if (powerSwitch) powerSwitch.checked = !isPaused;
    statChapters.textContent = String(globalChapters);
    statVocab.textContent = String(globalVocab);
    setThemeButtons(data.lsb_theme || 'dark');
    renderFontScaleUi(data.lsb_settings?.fontScale);
  }

  function pingTab(tabId) {
    return new Promise((resolve) => {
      chrome.tabs.sendMessage(tabId, { type: 'LSB_PING' }, (res) => {
        if (chrome.runtime.lastError || !res) resolve(null);
        else resolve(res);
      });
    });
  }

  async function setPaused(nextPaused) {
    isPaused = Boolean(nextPaused);
    if (powerSwitch) powerSwitch.checked = !isPaused;
    await chrome.storage.local.set({ lsb_paused: isPaused });
    if (activeTab?.id) {
      chrome.tabs.sendMessage(activeTab.id, { type: 'LSB_SET_PAUSED', paused: isPaused }, () => {
        void chrome.runtime.lastError;
      });
    }
    await refresh();
  }

  async function refresh() {
    const [, tab] = await Promise.all([loadGlobalStats(), getCurrentTab()]);
    activeTab = tab;
    if (siteSub) {
      siteSub.textContent = formatSiteHost(activeTab?.url);
    }

    if (isPaused) {
      setStatus('off', 'Off');
      if (pausedCard) pausedCard.style.display = 'flex';
      if (pausedMeta) {
        pausedMeta.textContent = `${globalVocab} saved vocab · ${globalChapters} chapter${globalChapters === 1 ? '' : 's'} done`;
      }
      activateCard.style.display = 'none';
      controlsWrap.style.display = 'none';
      if (sidePanelCard) sidePanelCard.style.display = 'none';
      if (statsCard) statsCard.style.display = 'none';
      if (shortcutsCard) shortcutsCard.style.display = 'none';
      return;
    }

    if (pausedCard) pausedCard.style.display = 'none';
    if (sidePanelCard) sidePanelCard.style.display = 'block';
    if (statsCard) statsCard.style.display = 'grid';
    if (shortcutsCard) shortcutsCard.style.display = 'block';

    if (!activeTab?.id) return;

    const info = await pingTab(activeTab.id);
    if (info && info.active) {
      setStatus('on', 'Active');
      activateCard.style.display = 'none';
      controlsWrap.style.display = 'block';
      setThemeButtons(info.theme || 'dark');
      statChapters.textContent = String(info.completedCount ?? globalChapters);
      statVocab.textContent = String(info.vocabCount ?? globalVocab);
      statPage.textContent = String((info.pinsCount || 0) + (info.highlightsCount || 0) + (info.strokesCount || 0));
    } else {
      setStatus('', 'Inactive');
      activateCard.style.display = 'block';
      controlsWrap.style.display = 'none';
      statPage.textContent = '0';
      const isRestricted = /^(chrome|edge|about|chrome-extension):/i.test(activeTab.url || '');
      if (isRestricted) {
        enableBtn.disabled = true;
        enableMsg.textContent = 'Chrome restricts extensions on internal browser pages.';
      } else {
        enableBtn.disabled = false;
        enableMsg.textContent = '';
      }
    }
  }

  if (powerSwitch) {
    powerSwitch.addEventListener('change', () => {
      setPaused(!powerSwitch.checked);
    });
  }

  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => {
      setPaused(false);
    });
  }

  enableBtn.addEventListener('click', () => {
    if (!activeTab?.id) return;
    enableBtn.disabled = true;
    enableMsg.className = 'msg';
    enableMsg.textContent = 'Activating Lean 4 Lens...';
    chrome.runtime.sendMessage({ type: 'INJECT_TAB', tabId: activeTab.id }, async (res) => {
      if (res?.ok) {
        enableMsg.textContent = '';
        await refresh();
      } else {
        enableBtn.disabled = false;
        enableMsg.className = 'msg err';
        enableMsg.textContent = res?.message || 'Could not enable on this page.';
      }
    });
  });

  document.querySelectorAll('button[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      setThemeButtons(theme);
      chrome.storage.local.set({ lsb_theme: theme });
      if (activeTab?.id) {
        chrome.tabs.sendMessage(activeTab.id, { type: 'LSB_SET_THEME', theme }, () => {
          void chrome.runtime.lastError;
        });
      }
    });
  });

  document.querySelectorAll('[data-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.open || 'ai';
      const windowId = activeTab?.windowId;
      // Open native Chrome Side Panel synchronously inside the user click gesture!
      if (windowId && chrome.sidePanel?.open) {
        chrome.sidePanel.open({ windowId }).catch(() => {});
      }
      chrome.runtime.sendMessage({
        type: 'LSB_OPEN_SIDEPANEL',
        tab,
        windowId,
        alreadyOpened: true
      });
      if (activeTab?.id) {
        chrome.tabs.sendMessage(activeTab.id, { type: 'LSB_REQUEST_SYNC' }).catch?.(() => {});
      }
      window.close();
    });
  });

  if (fontDecBtn) fontDecBtn.addEventListener('click', () => updateFontScale(currentFontScale - 10));
  if (fontResetBtn) fontResetBtn.addEventListener('click', () => updateFontScale(100));
  if (fontIncBtn) fontIncBtn.addEventListener('click', () => updateFontScale(currentFontScale + 10));

  const openGuideBtn = document.getElementById('openGuideBtn');
  if (openGuideBtn) {
    openGuideBtn.addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL('src/welcome/welcome.html') });
      window.close();
    });
  }

  await refresh();
})();
