# Gamepad Axis Inverter — Chrome Extension

A Chrome extension that fixes inverted gamepad stick axes directly in the browser. Built as a workaround for a known macOS bug where controllers report incorrect Y-axis polarity through the browser Gamepad API.

**Bug references this fixes:**
- [SDL Issue #11002](https://github.com/libsdl-org/SDL/issues/11002) — SDL gamepad axis inversion on macOS
- [r/macgaming thread](https://www.reddit.com/r/macgaming/comments/1gc9hpj/gamepad_stick_is_inverted_on_mac/) — widespread reports of inverted sticks on Mac

---

## What it does

Patches `Gamepad.prototype.axes` at the page level so every web game sees corrected input — no game-side settings needed. Per-stick controls:

- **Invert Y axis** (Up-Down) — Left stick and/or Right stick independently
- **Invert X axis** (Left-Right) — Left stick and/or Right stick independently
- **Dead zone** — filters out stick drift (0–100%)
- **Sensitivity** — scales input strength (0.1× – 2.0×)

Settings persist across sessions via `chrome.storage` and apply instantly to any open tab.

---

## Installation (Developer Mode)

The extension is not on the Chrome Web Store. Load it manually in under a minute:

**1. Clone the repo**
```bash
git clone https://github.com/apoorvkwatra/gamepad-mapper.git
cd gamepad-mapper
```

**2. Open Chrome Extensions**

Navigate to `chrome://extensions` in your browser.

**3. Enable Developer Mode**

Toggle **Developer mode** on in the top-right corner.

**4. Load the extension**

Click **"Load unpacked"** and select the cloned `gamepad-mapper` folder.

**5. Pin it (optional but recommended)**

Click the puzzle icon in the Chrome toolbar → pin **Gamepad Axis Inverter** so it's always one click away.

---

## How to use

1. Connect your controller
2. Open any web game that uses the Gamepad API
3. Click the extension icon in the toolbar
4. The popup shows live controller status and stick visualisation

![Extension popup showing controller connected with axis controls](controller.png)

5. Toggle the axes that are inverted on your controller — changes apply immediately, no reload needed

Watch the demo to see it in action:

https://github.com/apoorv-agnihotri/Gamepad-Mapper/raw/main/controller.mp4

> **Tip:** The left stick is shown highlighted with a dashed ring when active. Move your sticks to verify the direction is correct before starting a game.

---

## File overview

| File | Purpose |
|------|---------|
| `manifest.json` | Extension manifest (MV3) |
| `inject.js` | Content script — patches `Gamepad.prototype.axes` in page context |
| `bridge.js` | Content script — syncs saved config from `chrome.storage` into `localStorage` for `inject.js` |
| `popup.html/js` | Extension popup UI — toggles, sliders, live controller visualiser |

---

## Why a browser extension and not a system driver?

The axis inversion happens inside the browser's Gamepad API layer, not at the OS level. System tools like `controllermap` or joystick calibration utilities don't help because the browser ignores those corrections. Patching `Gamepad.prototype.axes` at `document_start` intercepts values before any game code runs — it's the only reliable fix short of a browser or SDL patch.

---

## Compatibility

- Chrome / Chromium-based browsers (Edge, Brave, Arc, etc.)
- Any web game using the [W3C Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API)
- All platforms — originally built for macOS but works on Windows and Linux too

---

## License

MIT
