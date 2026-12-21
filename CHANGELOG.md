# Changelog

All notable changes to Danonane Client are listed here, newest first.

## [2.6.0-beta] - 2026-12-21
### Added
- **HD Map Engine (`__DANONANE_MAP_ENGINE__`):**
  - Live match minimap snapshot capturer saving exact per-seed island terrain, docks, rivers, bridges, buildings, bunkers, containers, and place labels locally.
  - Full 13-mode procedural fallback & preview palette support: `Winter (Snow)`, `Classic`, `Woods`, `Desert`, `Savannah`, `Cobalt`, `Potato`, `50v50 (Faction)`, `Halloween`, `Beach`, `Spring`, `Inferno`, and `Turkey`.
  - Red Zone danger mask + crisp white Safe Zone & dashed next-zone circle rendering.
  - Match Review modal control bar with live mode override selector (`Auto` / manual mode) and 1-click **Export PNG**.
- **Web Upgrader & Map Studio (`danonane-upgrader.html`):** Offline HTML tool to preview all 13 modes, inspect timelapse anchors, bump versions, syntax-check, and upgrade `Danonane-Client-latest.user.js`.

### Improved
- Fixed seasonal/event mode detection (e.g., **Winter / Snow** maps mislabeled as `CLASSIC` and rendered with bright green grass) using multi-signal DOM + pixel-color fingerprinting.

## 2.5.0 (beta)

### New
- **Post-Game Map Timelapse.** Records your match route, kills, red-zone gas circle, rivers, places, and mode-specific terrain (Classic, Woods, Desert, Cobalt, Winter, Halloween, Savannah, Potato, 50v50) and lets you scrub or replay your path with a glowing dot and trail.
- **Weapon & Combat Breakdown.** Tracks active weapon time, shots fired, and kills per weapon alongside total damage dealt, damage taken, damage/min, and damage/kill in the post-game Match Review modal.
- **Match History & Replay Map View.** Saves up to 15 recent match summaries locally under **Extras > Match History & Timelapse**, and adds a **🗺️ Map** button on saved replays in the **Replay** tab to view a timelapse from any saved replay.
- **Floating Post-Game Pill.** Displays a non-blocking **Match Review** button when a match ends (toggleable under **Interface**).

## 2.4.0 (beta)

### Fixed
- **Wallpaper only where it belongs.** The animated wallpaper now shows only on the main menu and in your team lobby. It used to also appear on the leaderboards and other survev.io pages that have no game menu. "Lobby only" particles follow the same rule.
- **Team pings are no longer emotes.** A ping used to be read as an unknown emote, which popped up "Could not recognise that emote automatically" and could save a fake emote entry. Pings are now recognised from the game's own packet and ignored by emote sounds. Ping icons are also skipped when the emote wheel is read.

### Changed
- The "Could not recognise that emote" hint shows at most once per session instead of once per emote.

### New
- **A real debug console.** The Debug tab log now also shows what the game prints to the browser console, uncaught errors and failed image/script loads. It keeps 600 lines of history.
- **Console tools.** Filter by level (info, warn, error, debug) or source, search, pause, auto-follow, copy the lines you see, save them as a `.txt` file, or clear them. The console area can be resized.
- **More live telemetry.** New cards for Emote sounds (emotes sent, pings ignored), Lobby wallpaper (and why it is shown or hidden), Game packets sent, and Client (uptime, log buffer, browser memory).
- A setting to turn off capturing the game's console output. Captured lines stay in memory only; they are never saved or sent anywhere.

### Privacy
- Copy diagnostics still hides private details and leaves game console output out of the report. "Copy shown" and "Save .txt" in the console copy the lines exactly as you see them (minus URL query strings), so check them before sharing.
- The privacy policy now describes the debug console.
- Version bumped to 2.4.0.

## 2.3.9 (beta)

### Faster
- **Quicker page load.** The loading screen used to sit on top of the game for about two seconds on every visit, even though nothing was really loading. It's gone. If you turned off "Ask which UI to load", you now get no loading screen at all. If it's on, the UI picker shows up right away.
- Saved replays, the custom kill sound and the server ping checks now wait until the browser is idle instead of fighting the game for resources while it loads.

### New
- **Playlist files.** Save a playlist to a file (💾 File) and load it back later (📂 File) from the playlist window. Handy for backups and for long playlists that are annoying to paste.
- **Update check.** Once a day the client can check GitHub for a newer version and tell you. It only reads the version number, and you can turn it off in Settings.

### Fixed
- **Copy Share Code** no longer says "copied to clipboard" when the browser blocked the copy. All copy buttons (share code, diagnostics, settings) now try the clipboard, then a fallback, and finally show a prompt with the text so you can copy it yourself.
- Importing a playlist (code or file) is safer. Broken tracks are skipped, bad codes are rejected before anything is saved, and overly long names are trimmed. Before, a bad code could leave a broken playlist behind.
- A wallpaper video blocked by the browser is no longer logged as an emote audio problem.

### Changed
- **Copy diagnostics** now hides private details (wallpaper link, playlist names, chess name, emote room code, game ids), so you can paste a report without thinking twice. Settings Export still copies everything, since it's meant for moving your setup.
- Version bumped to 2.3.9.
