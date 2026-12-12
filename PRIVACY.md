# Lean 4 Lens Privacy Policy

Last updated: 2026-12-12

Lean 4 Lens is a Chrome extension for studying Lean 4 documentation. This policy describes what data the extension handles.

## Data stored locally

Lean 4 Lens stores the following data in `chrome.storage.local` on your device:

- Settings (provider/base URL/model, optional API key, explanation preferences, custom instructions)
- Vocabulary deck and chapter completion state
- Per-page study data (highlights, sticky notes, drawings/strokes)
- Tutor chat history and sandbox state/active tab
- UI state such as paused/theme preferences

This data stays in your browser unless you remove it.

## Data sent to third parties

Lean 4 Lens only sends data to third-party services when you use features that require them:

- **AI provider (user-configured):** When you use Tutor/Explain/Test Connection, Lean 4 Lens sends your prompt/messages and relevant page context (page title/URL, selected text, and/or surrounding excerpt) to the API endpoint you configured. If auto-explain is enabled, selecting text on a page can trigger an AI request automatically.
- **Dictionary lookup:** When web lookup is used, the selected term is sent to `https://api.dictionaryapi.dev/`.
- **Wikipedia lookup:** When web lookup is used, the selected term is sent to `https://en.wikipedia.org/`.
- **Lean sandbox:** The sandbox loads `https://live.lean-lang.org/` in an iframe when you open/use it. Code you run in the sandbox is handled by that site.
- **Voice dictation (optional):** Only when you click the microphone button, Lean 4 Lens uses Chrome's built-in Web Speech API to transcribe your speech into the input box. Lean 4 Lens does not record, store, or upload audio files.

Lean 4 Lens does not include built-in analytics, ads, or tracking.

## API keys

If you enter an API key, it is stored locally in Chrome extension storage on your device and used only to authenticate requests to the provider you selected.

## Data retention and deletion

Data remains in local browser storage until you delete it. You can delete Lean 4 Lens local data from the side panel **Setup > Privacy & Local Data > Delete All Local Data**, or by removing the extension / clearing extension storage.

## Your choices

- Do not configure an AI provider/API key if you do not want AI requests.
- Disable auto-explain if you do not want selection-triggered AI requests.
- Avoid using web lookup/sandbox features if you do not want those external requests.

## Contact

For support or privacy questions, open an issue at: https://github.com/dimka90/lean-lens/issues
