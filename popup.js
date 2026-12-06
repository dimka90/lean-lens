/* ==========================================================================
   Lean Lens — Chrome Toolbar Popup Controller
   ========================================================================== */
(async function () {
  'use strict';

  const statusBadge = document.getElementById('statusBadge');
  const activateCard = document.getElementById('activateCard');
  const controlsWrap = document.getElementById('controlsWrap');
  const enableBtn = document.getElementById('enableBtn');
  const enableMsg = document.getElementById('enableMsg');
  const statChapters = document.getElementById('statChapters');
  const statVocab = document.getElementById('statVocab');
  const statPage = document.getElementById('statPage');

  let activeTab = null;

  async function getCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab || null;
  }

  function setThemeButtons(theme) {
    document.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.theme === theme);
    });
  }

  async function loadGlobalStats() {
    const data = await chrome.storage.local.get(['lsb_completed', 'lsb_vocab', 'lsb_theme']);
    statChapters.textContent = String(Object.keys(data.lsb_completed || {}).length);
    statVocab.textContent = String((data.lsb_vocab || []).length);
    setThemeButtons(data.lsb_theme || 'dark');
  }

  function pingTab(tabId) {
    return new Promise((resolve) => {
      chrome.tabs.sendMessage(tabId, { type: 'LSB_PING' }, (res) => {
        if (chrome.runtime.lastError || !res?.active) resolve(null);
        else resolve(res);
      });
    });
  }

  async function refresh() {
    await loadGlobalStats();
    activeTab = await getCurrentTab();
    if (!activeTab?.id) return;

    const info = await pingTab(activeTab.id);
    if (info) {
      statusBadge.textContent = 'Active';
      statusBadge.classList.add('on');
      activateCard.style.display = 'none';
      controlsWrap.style.display = 'block';
      setThemeButtons(info.theme || 'dark');
      statChapters.textContent = String(info.completedCount ?? 0);
      statVocab.textContent = String(info.vocabCount ?? 0);
      statPage.textContent = String((info.pinsCount || 0) + (info.highlightsCount || 0) + (info.strokesCount || 0));
    } else {
      statusBadge.textContent = 'Inactive';
      statusBadge.classList.remove('on');
      activateCard.style.display = 'block';
      controlsWrap.style.display = 'none';
      const isRestricted = /^(chrome|edge|about|chrome-extension):/i.test(activeTab.url || '');
      if (isRestricted) {
        enableBtn.disabled = true;
        enableMsg.textContent = 'Chrome restricts extensions on internal browser pages.';
      }
    }
  }

  enableBtn.addEventListener('click', () => {
    if (!activeTab?.id) return;
    enableBtn.disabled = true;
    enableMsg.className = 'msg';
    enableMsg.textContent = 'Activating Lean Lens...';
    chrome.runtime.sendMessage({ type: 'INJECT_TAB', tabId: activeTab.id }, async (res) => {
      if (res?.ok) {
        enableMsg.textContent = 'Enabled!';
        await refresh();
      } else {
        enableBtn.disabled = false;
        enableMsg.className = 'msg err';
        enableMsg.textContent = res?.message || 'Could not enable on this page.';
      }
    });
  });

  document.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!activeTab?.id) return;
      const theme = btn.dataset.theme;
      setThemeButtons(theme);
      chrome.tabs.sendMessage(activeTab.id, { type: 'LSB_SET_THEME', theme });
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

  await refresh();
})();
