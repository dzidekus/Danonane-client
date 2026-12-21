# Danonane Client

Danonane Client is a customizable quality-of-life userscript for [survev.io](https://survev.io/). The current release is **2.3.9 (beta)**. See the [changelog](CHANGELOG.md) for what's new.

## Features

- In-game HUD for FPS, ping, match time, health, adrenaline, keystrokes, and clicks per second
- Replay recording, playback controls, bookmarks, and replay import/export
- Customizable crosshairs, weapon caliber borders, and kill sounds
- YouTube music player with playlists and an audio visualizer
- Spectator stats, lobby themes, and custom emote sound effects
- Optional chess lounge and post-game review tools

## Install

Install either script with a userscript manager such as Tampermonkey or Violentmonkey:

- **Recommended:** [`Danonane-Client-8-Loader.user.js`](Danonane-Client-8-Loader.user.js) downloads the latest client from this repository when you visit survev.io.
- **Standalone:** [`Danonane-Client-latest.user.js`](Danonane-Client-latest.user.js) installs the client directly. Update it manually when a new version is released.

After installation, open or refresh [survev.io](https://survev.io/). The client is enabled on survev.io pages.

## Controls

- **Right Shift** opens or closes the settings menu. Change the hotkey in settings.
- **H** adds a replay bookmark by default.
- **J** toggles replay cinema mode by default.

Replay hotkeys can be turned on or off in the replay settings.

## Data and compatibility

Settings are stored in the browser for survev.io. Replays and uploaded client assets are stored locally in IndexedDB. This is a beta userscript and may need updates if survev.io changes.
