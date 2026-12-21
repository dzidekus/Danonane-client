# Changelog

All notable changes to Danonane Client are listed here, newest first.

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
