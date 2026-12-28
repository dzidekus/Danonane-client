# Danonane Client

Danonane Client is a customizable quality-of-life userscript for [survev.io](https://survev.io/).

- **Client:** 2.8.6 (beta)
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

## New in 2.8.6

- Fixed the secret feature

## Also in 2.8.5

- Added a secret feature 👀

## Also in 2.8.4

- Removed the procedural Vector map and map-source switcher in Match Review so timelapses always use the clean captured game map directly
- Hardened `MAP` packet river/place decoding across layout variations
- Added a selectable **Player Marker** style in Match Review (**Survivr**, **Chevron**, or **Beacon**) saved across sessions
- Redesigned timelapse markers with directional enemy chevrons (showing facing direction), gold loot diamonds, dark grave badges, crosshair kill targets, end-of-match badges, and high-contrast trails

## Also in 2.8.3

- Match Review now captures the game's clean offscreen WebGL/Canvas map texture at match start, keeping teammates, reload/heal timers, and zone circles out of the saved map
- Added a **Live Match Feed** and live telemetry strip inside Match Review (HP, adrenaline, weapon, closest POI, distance, speed, plus combat/movement/zone filters and Live Sync) and an optional draggable **Live Match Feed** HUD overlay
- Fixed Emote Sounds showing stale nicknames or Chess usernames instead of your live survev.io player name

## Also in 2.8.2

- Stricter and more tolerant reading of match-end stats, with a Debug "Match report" line
- The saved map picture is no longer painted over

## Also in 2.8.1

- Match Review now shows damage dealt/taken, time survived and placement
- The safe zone is recorded and shown in the timelapse
- The saved map no longer contains the reload timer or the white zone circle

## Also in 2.8.0

- Rebuilt Match Review timelapse: smooth movement, heading arrow, safe zone and next zone, kill pulses, compass, scale bar and grid
- Zoom with the mouse wheel, drag to pan, trail styles, kill markers on the timeline, a Highlights list and keyboard shortcuts
- Export a PNG or record the whole timelapse as a video, all on your device
- Fixed mirrored place names and the map image when zoomed in

## Also in 2.7.0

- Every emote is now built in: upload a sound for any emote and it works, with no scanning or linking step
- All emotes show up in the Emote Sounds list with their icons
- Automatic fallback to wheel linking if the game ever changes its emote numbers

## Also in 2.6.1

- Live in-game map capture from survev.io replacing the flat Match Review timelapse canvas with your real randomly generated match map
- Automatic mode color detection and 13-mode palette support (`Winter`, `Classic`, `Woods`, `Desert`, `Savannah`, `Cobalt`, `Potato`, `50v50`, `Halloween`, `Beach`, `Spring`, `Inferno`, and `Turkey`)
- Match Review modal toolbar with background dimming (`0%`, `25%`, `45%`) for trail visibility and 1-click **Export PNG**
- Zero-observer capture hook to keep gameplay free of stutters

See [CHANGELOG.md](CHANGELOG.md) for the complete release notes.

## Features

- **In-game HUD:** FPS, ping, match time, health, adrenaline, keystrokes, clicks per second, and optional live match feed
- **Replays:** Recording, playback, cinema mode, bookmarks, and replay import/export
- **Post-Game Review:** Clean captured in-game map timelapse with selectable player marker styles, tactical enemy/loot/kill markers, live match feed, telemetry strip, plus weapon shots, kills, and damage breakdown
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
