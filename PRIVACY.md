# Privacy Policy for Danonane Client

Last updated: 2026-12-30

This Privacy Policy explains what data Danonane Client stores locally in your browser and when optional network requests or online features may send data outside your device.

## Scope

This policy applies to the Danonane Client userscript (`Danonane-Client-latest.user.js`) and the Danonane Client Loader (`Danonane-Client-8-Loader.user.js`) when used on [survev.io](https://survev.io/).

## Data stored locally in your browser

Danonane Client stores configuration and user-created content locally in your browser:

- **Client settings:** UI preferences, HUD layout, keybinds, crosshair options, and feature toggles saved in `localStorage` or userscript storage.

- **Saved replays and match-review snapshots:** Replay metadata and recorded match telemetry stored in browser storage (including IndexedDB and `localStorage`).

- **Captured map snapshots and viewer preferences:** In-game map snapshots (`danonane_map_snapshots_v2`, up to 14 recent matches) and Match Review map display preferences (`danonane_map_prefs_v1`, such as manual mode override and background dim level) stored locally in `localStorage`.

- **Saved lobby background images/videos and custom audio files:** Uploaded media stored locally (including IndexedDB storage when used).

- **Last seen version:** The client version you last ran (`danonane.seenVersion`), stored in `localStorage` so the "What's new" card shows once per update.

- **Cached remote script data or timestamps:** Data used by the loader and daily version check.

Local data stays in your browser until you clear it, reset settings, delete saved replays or assets, or remove browser site data.

## Debug console

The Debug tab keeps a short, live log in memory for the current page session. It contains the client's own messages, errors, and, unless you turn it off in the Debug tab, whatever the game prints to your browser console. This log is not saved to browser storage and is not sent anywhere. It disappears when you reload or close the page, or when you press Clear.

Game console output can occasionally include details you would not want to share. It is only copied or saved to a file when you press **Copy shown** or **Save .txt**, and URL query strings are removed from those copies. **Copy diagnostics** leaves game console output out. Review anything you copy before posting it.

## Network requests made by the client

- **Loader script fetching:** When enabled, `Danonane-Client-8-Loader.user.js` fetches `Danonane-Client-latest.user.js` from GitHub when survev.io opens.

- **Optional daily update check:** When enabled in Settings, the client requests version metadata from GitHub at most once per day. This check can be disabled in Settings.

- **Local map capture and PNG export:** Capturing match map snapshots and exporting Match Review map images run entirely locally in your browser and make no external network requests.

- **Tab audio (optional):** If you press "Turn on" for "React to the real sound" in the Music tab, your browser asks you to share the tab. The sound is only measured to draw the visualizer. It is not recorded, saved or sent anywhere, and it stops when you press Stop or close the page.

- **Third-party media embeds:** Using the optional YouTube music player loads content from YouTube subject to YouTube's own privacy policy.

## Optional online and interactive features

Optional online features (such as lobby/extra multiplayer integrations when explicitly used) may exchange selected session data or user-chosen assets with their respective service or participating players. These features are inactive unless you choose to use them.

## Changes to this policy

Updates to Danonane Client that introduce new storage keys or network behavior will be documented in this file and reflected in [CHANGELOG.md](CHANGELOG.md).
