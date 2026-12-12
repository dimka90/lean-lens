/* ==========================================================================
   Lean 4 Lens — One-Time Microphone Permission Helper for Side Panel Dictation
   Chrome suppresses initial mic prompts inside Side Panels; granting once in
   this extension tab unlocks instant 1-click speech-to-text in the Side Panel.
   ========================================================================== */
(function () {
  'use strict';

  const orb = document.getElementById('orb');
  const title = document.getElementById('title');
  const status = document.getElementById('status');
  const allowBtn = document.getElementById('allowBtn');
  const hint = document.getElementById('hint');

  const CHECK_SVG =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  async function requestMic() {
    if (!navigator.mediaDevices?.getUserMedia) {
      orb.className = 'orb err';
      title.textContent = 'Microphone unavailable';
      status.textContent = 'Your browser does not expose microphone access on this page.';
      allowBtn.disabled = true;
      return;
    }

    allowBtn.disabled = true;
    allowBtn.textContent = 'Waiting for permission...';

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => {
        try { t.stop(); } catch (_) {}
      });
      orb.className = 'orb ok';
      orb.innerHTML = CHECK_SVG;
      title.textContent = 'Microphone enabled';
      status.textContent = 'Voice dictation is ready in the Lean 4 Lens Side Panel. Returning you to your page...';
      allowBtn.textContent = 'Close Tab';
      allowBtn.disabled = false;
      allowBtn.onclick = () => window.close();
      hint.textContent = 'Click the microphone button in Lean 4 Lens Tutor anytime to dictate.';
      setTimeout(() => {
        try { window.close(); } catch (_) {}
      }, 950);
    } catch (err) {
      orb.className = 'orb err';
      title.textContent = 'Microphone permission needed';
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
      status.textContent = denied
        ? 'Permission was dismissed or blocked. Click the tune/lock icon in Chrome’s address bar, allow Microphone, then click retry below.'
        : `Could not access microphone (${err?.message || 'check your audio device'}).`;
      allowBtn.disabled = false;
      allowBtn.textContent = 'Retry Microphone Access';
    }
  }

  allowBtn.addEventListener('click', requestMic);
  requestMic();
})();
