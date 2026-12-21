# Danonane Client

Danonane Client is a customizable quality-of-life userscript for [survev.io](https://survev.io/).

- **Client:** 2.5.0 (beta)
- **Loader:** 3.0.0
- **Release notes:** [CHANGELOG.md](CHANGELOG.md)

The loader is the recommended installation. It stays small and downloads the latest client whenever you visit survev.io, so client updates do not require reinstalling the userscript.

## Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Open the script you want to install:

| Installation | Script | Updates |
| --- | --- | --- |
| **Recommended** | [`Danonane-Client-8-Loader.user.js`](Danonane-Client-8-Loader.user.js) | Loads the current client automatically from GitHub |
| **Standalone** | [`Danonane-Client-latest.user.js`](Danonane-Client-latest.user.js) | Update this userscript manually |

3. Confirm the userscript-manager installation prompt.
4. Open or refresh [survev.io](https://survev.io/). The client runs only on survev.io pages.

## New in 2.5.0

- Post-game Map Timelapse with mode-aware terrain, rivers, places, red-zone circle, and a glowing player trail dot
- Weapon & Combat Breakdown tracking shots fired, active time, and kills per weapon plus damage dealt/taken
- Local Match History under **Extras** (last 15 matches) and a **🗺️ Map** timelapse button on saved replays
- Non-blocking post-game **Match Review** pill (toggleable in **Interface**)

See [CHANGELOG.md](CHANGELOG.md) for the complete release notes.

## Features

- **In-game HUD:** FPS, ping, match time, health, adrenaline, keystrokes, and clicks per second
- **Replays:** Recording, playback, cinema mode, bookmarks, and replay import/export
- **Post-Game Review:** Mode-aware map timelapse with player movement trail plus weapon shots, kills, and damage breakdown
- **Combat visuals:** Custom crosshairs, weapon caliber borders, kill sounds, and low-health alerts
- **Music:** YouTube playlists, an embedded player, and an audio visualizer
- **Lobby and spectator tools:** Lobby themes, spectator stats, emote sounds, wallpapers, and particles
- **Extras:** Optional chess lounge, post-game review tools, and a live debug console with diagnostics

## Controls

| Control | Default action |
| --- | --- |
| Right Shift | Open or close the settings menu |
| H | Add a replay bookmark |
| J | Toggle replay cinema mode |

The settings menu hotkey and replay hotkeys can be changed or disabled in settings.

## Data and privacy

- Settings are saved locally in the browser.
- Replays and uploaded assets are stored locally. Optional online features may share selected data or assets with their service or other participants.
- The loader downloads the latest client script from GitHub when the game page opens.
- The optional update check reads only the latest userscript version from GitHub once per day.
- The update check can be disabled in Settings.

See the [Privacy Policy](PRIVACY.md) for details about local storage and optional online features.

Danonane Client is a beta userscript. Game updates may require a matching client update.

## Troubleshooting

- **Tampermonkey does not run the script:** In your browser's extension settings, open Tampermonkey's details and turn on **Allow User Scripts**. Then refresh survev.io.
- **The client did not appear:** Refresh survev.io and confirm the userscript is enabled for `survev.io` and subdomains.
- **The loader could not load:** Check that the userscript manager has network access and try refreshing the page.
- **A feature stopped working after a game update:** Reload once, then update or reinstall the loader/standalone script.
- **You want to return to a previous build:** Install the standalone script to use a fixed client version.
