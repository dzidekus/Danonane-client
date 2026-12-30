<div align="center">

<img src=".github/assets/logo.png" alt="Danonane Client logo" width="360">

**A customizable quality-of-life userscript for [survev.io](https://survev.io/)**

[![Version](https://img.shields.io/badge/version-2.9.9_beta-ff4fa3?style=for-the-badge)](CHANGELOG.md)
[![Loader](https://img.shields.io/badge/loader-3.0.0-7b61ff?style=for-the-badge)](#installation)
[![License](https://img.shields.io/badge/license-MIT-5cb100?style=for-the-badge)](LICENSE)
[![Checks](https://github.com/dzidekus/Danonane-client/actions/workflows/test.yml/badge.svg)](https://github.com/dzidekus/Danonane-client/actions/workflows/test.yml)

</div>

**[Install the loader](https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Client-8-Loader.user.js)** (recommended) · [Screenshots](#screenshots) · [Features](#features) · [Controls](#controls) · [Changelog](CHANGELOG.md) · [Privacy](PRIVACY.md) · [Troubleshooting](#troubleshooting) · [Contributing](CONTRIBUTING.md) · [License](LICENSE)

The loader is the recommended installation. It stays small and downloads the latest client whenever you visit survev.io, so client updates do not require reinstalling the userscript.

## Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Click the script you want to install:

| Installation | Script | Updates |
| --- | --- | --- |
| **Recommended** | [`Danonane-Client-8-Loader.user.js`](https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Client-8-Loader.user.js) | Loads the current client automatically from GitHub |
| **Standalone** | [`Danonane-Client-latest.user.js`](https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Client-latest.user.js) | Update this userscript manually |

3. Confirm the userscript-manager installation prompt.
4. Open or refresh [survev.io](https://survev.io/). The client runs only on survev.io pages.

> **Beta software.** The loader runs whatever version is currently on the `main` branch, so updates reach you without a prompt.

## Screenshots

<div align="center">

<img src=".github/assets/settings.png" alt="Settings menu showing the HUD options" width="700">

<sub>Settings menu</sub>

<img src=".github/assets/showcase.gif" alt="Animated tour of the client menu and Match Review" width="700">

<sub>A quick tour of the client (sped up). This footage is from an older version of the client, so it may look a little different. It is only updated now and then.</sub>

</div>

## Features

- **In-game HUD:** FPS, ping, match time, health, adrenaline, keystrokes, clicks per second, and optional live match feed
- **Replays:** Recording, playback, cinema mode, bookmarks, and replay import/export
- **Post-Game Review:** Clean captured in-game map timelapse with selectable player marker styles, tactical enemy/loot/kill markers, live match feed, telemetry strip, plus weapon shots, kills, and damage breakdown
- **Combat visuals:** Custom crosshairs, weapon caliber borders, kill sounds, and low-health alerts
- **Music:** YouTube playlists, an embedded player, and an audio visualizer
- **Lobby and spectator tools:** Lobby themes, spectator stats, emote sounds, wallpapers, and particles
- **Extras:** Optional chess lounge, post-game review tools, and a live debug console with diagnostics

### Optional: visualizer that follows the song

Without it the music visualizer moves on its own. To make it follow the real song, open [Danonane-Visualizer-Helper.user.js](https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Visualizer-Helper.user.js), install it in your userscript manager, then reload survev.io and play a song.

## Controls

| Control | Default action |
| --- | --- |
| Right Shift | Open or close the settings menu |
| H | Add a replay bookmark |
| J | Toggle replay cinema mode |

The settings menu hotkey and replay hotkeys can be changed or disabled in settings.

## Contributing and license

See [CONTRIBUTING.md](CONTRIBUTING.md) to report bugs or propose changes. Released under the [MIT License](LICENSE).

## Data and privacy

- Settings are saved locally in the browser.
- Replays, captured map snapshots, Match Review viewer preferences, and uploaded assets are stored locally. Optional online features may share selected data or assets with their service or other participants.
- The loader downloads the latest client script from GitHub when the game page opens.
- The optional update check reads only the latest userscript version from GitHub once per day.
- The update check can be disabled in Settings.

See the [Privacy Policy](PRIVACY.md) for details about local storage and optional online features.

Danonane Client is a beta userscript. Game updates may require a matching client update.

## Troubleshooting

- **Tampermonkey does not run the script:** In your browser's extension settings, open Tampermonkey's details and turn on **Allow User Scripts**. Then refresh survev.io.
- **The client did not appear:** Refresh survev.io and confirm the userscript is enabled for `survev.io` and subdomains.
- **The loader could not load:** Check that the userscript manager has network access and try refreshing the page.
- **Timelapse did not capture the map layout:** Clean map textures are captured automatically at match start; if a capture was missed, tap `M` or `G` briefly once during a match to capture the big map snapshot.
- **A feature stopped working after a game update:** Reload once, then update or reinstall the loader/standalone script.
- **You want to return to a previous build:** Install the standalone script to use a fixed client version.
