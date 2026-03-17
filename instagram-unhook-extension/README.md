# Instagram Unhook Extension

A Manifest V3 browser extension for Edge/Chromium that removes addictive Instagram UI triggers while preserving intentional usage patterns.

## Features

- 20 independent toggles (ads, reels, explore, likes/comments, stories, messages, recommendations, etc.)
- Feed length limiting (10/20/30)
- Intent gate prompt
- Session timer badge
- Dynamic Instagram DOM handling via `MutationObserver`
- Persistent preferences via `chrome.storage.sync`

## Development install (Edge)

1. Open `edge://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `instagram-unhook-extension` folder

## Files

- `manifest.json` – extension manifest and permissions
- `popup.html` – control panel UI
- `styles.css` – popup styling
- `popup.js` – settings + tab messaging
- `content.js` – Instagram DOM behavior
- `background.js` – lifecycle worker
