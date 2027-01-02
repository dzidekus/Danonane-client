# Changelog

All notable changes to Danonane Client are documented in this file.

## 2.9.22 (beta)
- Fixed the main menu title being cut in half and hard to read over the sun.

## 2.9.21 (beta)
- An animated wallpaper restarts when you enter or leave a team lobby, and whenever it freezes.

## 2.9.20 (beta)
- The main menu shows your own title (DANONANE CLIENT) instead of the SURVEV.IO logo. Change or turn it off in the Visuals tab.
- A retrowave sunset is the default wallpaper for new players. Already using the client? Turn on "Enable custom lobby wallpaper" in the Visuals tab.

## 2.9.19 (beta)
- Random username now works in a duo or squad lobby.

## 2.9.18 (beta)
- Random username: in its Settings you can add your own names and let Generate pick from them.

## 2.9.17 (beta)
- Random username: press Generate in the Extras tab and it goes straight into the game's name box.

## 2.9.16 (beta)
- Mini player: flips when you move it to the right side of the screen, shows a thin progress bar and scrolls long song titles.

## 2.9.15 (beta)
- Visualizer styles: Waves (new default), Bars and Line. Pick one under the visualizer in the Music tab.

## 2.9.14 (beta)
- Emotes: choose "Only my team" and share a team code to hear only your teammates.
- The Music tab says why the visualizer can't hear a song. Update your loader to 3.3.0 for this.

## 2.9.13 (beta)
- Sharing and hearing other players' emote sounds is now off by default for new players. Turn it on in the Emotes tab. If you already use the client, your setting stays as it was.

## 2.9.12 (beta)
- Fixed the visualizer flashing on and off once a second: the browser was slowing down the loader inside the hidden music player.
- **Update your loader to 3.2.0** so the visualizer follows the real song. With an older loader it uses the simulated movement.

## 2.9.11 (beta)
- New music visualizer: sharp bars that jump with the beat, low notes in the middle.
- Quiet songs and low volume now move as much as loud ones.

## 2.9.10 (beta)
- No second script needed: the loader (3.1.0) now lets the music visualizer follow the real song.
- The visualizer no longer jumps between real and simulated movement.
- Fixed Midnight sliders where the blue fill did not follow the knob.
- The visualizer moves more calmly.
- Fixed the pink outline around the music video window in Midnight.

## 2.9.9 (beta)
- Midnight has new buttons, sliders, drop-downs and a tidier playlist manager.
- Emoji on the music and playlist buttons are now matching line icons.
- The visualizer no longer asks you to share your tab. To follow the real song, install the optional `Danonane-Visualizer-Helper.user.js`.

## 2.9.8 (beta)
- The music visualizer can follow the real sound: press "Turn on" in the Music tab and share this tab's audio.
- Resize the FPS and ping box by dragging its corner while the menu is open, or with the new size slider. The ping bars can be switched off.
- Valorant crosshair codes now import properly, including the settings a code leaves at Valorant's defaults.
- Fixed the cursor crosshair sitting slightly off centre with some settings.
- Less work while you play: no blur behind the on-screen boxes, and moving the mouse no longer checks the whole page for the emote wheel.

## 2.9.7 (beta)
- The FPS and ping box is now vertical by default. Turn off "Vertical counter box" in HUD to get the side-by-side bar.
- New UI scale setting from 50% to 200% in Settings.
- Midnight has a new music visualizer, a light that follows your mouse and more animations.

## 2.9.6 (beta)
- Midnight is smaller and tighter, with much more motion and a slim FPS and ping bar.
- Modern is now UI 1 and Midnight is UI 2 (keys 1 and 2 on the startup screen follow).
- An info button on the startup screen describes each style.

## 2.9.5 (beta)
- UI 1 is redesigned and renamed to Midnight: icon sidebar, grouped settings and a new blue theme. If you were on its old green, it switches to blue once; you can pick green again in Settings.
- Fixed the emote list being unstyled in UI 1.
- Fixed a white scrollbar in the Midnight sidebar.
- Green parts in pop-ups, replay controls and playlists now follow your theme colour in both styles.

## 2.9.0 (beta)
- Stats summary above Match History: wins, average kills, damage and survival, and your best match.
- A "What's new" card appears once after each update.

## 2.8.6 (beta)
- Fixed the secret feature.

## 2.8.5 (beta)
- Added a secret feature.

## 2.8.4 (beta)
- **Clean Game Map Only:** Removed the procedural Vector map renderer and map-source switcher in Match Review so timelapses always use the clean captured game map directly.
- **Multi-Format `MAP` Parser:** Hardened `SURVEV_MSG.MAP` river/place decoding across bit-layout variations.
- **Selectable Player Marker Styles:** Added a **You: Survivr / Chevron / Beacon** marker style picker in Match Review (saved locally across sessions and used in PNG/Video exports).
- **Tactical Timelapse Markers:** Replaced plain circles with directional enemy chevrons (including subtle FOV wedges), compact gold loot diamonds, dark grave badges, crosshair kill targets, an end-of-match status badge, and dark-outlined trails.

## 2.8.3 (beta)
- **Clean WebGL/Canvas Map Capture:** Captures the game's clean offscreen map texture automatically at match start instead of screenshotting the composite screen canvas — keeping teammates, reload/heal pie timers, and zone circles out of saved maps.
- **Live Match Feed & Telemetry Strip:** Decodes live HP and Adrenaline/Boost from match packets and tracks weapon swaps, shot bursts, damage/healing, enemy sightings, live killfeed lines, and zone updates inside Match Review (`Live Sync` / `Show All` + `All / Combat / Moves / Zone` filters) alongside a live telemetry strip (`POI · HP · AD · Weapon · Distance · Speed`).
- **Live Match Feed HUD:** Added an optional draggable `Live match feed overlay` toggle in HUD settings.
- **Emote Sender Name Fix:** Fixed Emote Sounds broadcasting stale nicknames or Chess usernames instead of your active `survev.io` player name.

## 2.8.3 (beta)
- **Clean Game Map Capture:** Match Review now captures the game's clean offscreen WebGL/Canvas map texture at match start instead of screenshotting the composite screen canvas — eliminating teammates, reload/heal pie timers, and zone circles from captured maps.
- **Map Source Switcher:** Match Review now lets you toggle between `Clean Game Map` and `Vector Map` (and defaults older legacy screenshots to the upgraded vector map with oriented building rendering).
- **Live Match Feed & Telemetry Strip:**
  - Decodes live HP and Adrenaline/Boost from match packets and tracks weapon swaps, shot bursts, damage/healing, enemy sightings, live killfeed lines, and zone transitions.
  - Replaced the static Highlights box in Match Review with a streaming **Live Match Feed** (`Live Sync` / `Show All` + `All / Combat / Moves / Zone` filters) and a live telemetry bar (`📍 POI · ❤️ HP · ⚡ AD · 🔫 Weapon · 📏 Distance · 💨 Speed`).
  - Added an optional draggable **Live Match Feed** HUD overlay (`HUD → Live match feed overlay`).
- **Emote Sender Name Fix:** Fixed Emote Sounds broadcasting stale names or Chess nicknames instead of your active `survev.io` player name (now checks live visible name inputs, logged-in account name, and `surviv_config.playerName` first).

## 2.8.2 (beta)

### Fixes
- End-of-match stats (placement, damage dealt/taken, time survived) are looked for in every game packet, and the match-end screen is read as a second source, row by row.
- The map picture is no longer painted over. The reload-timer check now needs several signs at once (so map labels or white roofs cannot trigger it) and, if a timer is on screen, the client waits for it to go away instead of patching the picture. The zone circle is only erased from the picture when it lines up exactly.

### Features
- Match Review explains when stats were not captured.
- The Debug tab logs a **Match report** after each match: packets seen, player id, path and zone points, decode errors and the stats found. If stats are still missing, this line shows why.

### Privacy
- No new network requests or stored data.

## 2.8.1 (beta)

### Fixes
- **Match stats work again.** Damage dealt, damage taken, time survived and placement were empty. The game sends these in the same packet as the regular updates and the client only read the first message in each packet. It now finds them, and the match-end screen is read as a backup.
- **The safe zone is tracked.** The zone circle size was read in the wrong number format, so no zone was ever recorded. The update decoder now follows the game's real format for all object types, which also stops it from dropping position updates (so paths are denser and smoother).
- **No more "Reloading" on the map.** The map picture is taken from the game screen, so a reload or heal timer, or the white zone circle, could end up in it. The client now waits for the timer to go away (or paints over it) and removes the zone circle from the picture.

### Notes
- Matches recorded with an older version keep their old empty stats and have no zone.
- Not tested in a live game match yet. The decoder was checked against packets built from the game's source code, and the overlay removal on a generated picture.

### Privacy
- No new network requests or stored data.

## 2.8.0 (beta)

### Features
- **Timelapse overhaul.** The Match Review timelapse is rebuilt: the player dot glides smoothly between samples and shows its heading, and the follow camera eases instead of snapping.
- Safe zone and **next zone** (dashed) are shown, kills pulse with their kill number, and the end of the run is marked (🏆 for a win). Added a compass, scale bar, grid coordinates and a HUD with time, kills, distance and zone state.
- Trail styles: **Fading**, **Full Path** and **Speed**-coloured.
- Mouse wheel zoom, drag to pan, **Follow** toggle, double-click to reset, and **Fullscreen**.
- Kill ticks on the timeline, **Kill** previous/next buttons, **±5s** buttons, a clickable **Highlights** list, and speeds from 0.5x to 32x.
- Keyboard shortcuts while the viewer is open: Space, arrows, `[` `]`, `Z`, `F`, `T`, `E`, `L`, `G`, `D`, `P`, Enter, Esc.
- **Export PNG** (high resolution) and **Video** export: record the whole timelapse as a WebM file, made locally on your device.
- New stats: distance travelled and average speed.

### Fixes
### Fixes
- Place names on the map were mirrored vertically; they now sit in the right place.
- The captured minimap is now drawn correctly when zoomed in, and is only used if it was captured around the time of that match.

### Notes
- Newly recorded matches also store the next zone. Older saved matches still play, just without the dashed next-zone circle.
- Not tested in a live game match yet; it was checked with a headless browser using a generated match.

### Privacy
- No new network requests or stored data. Video and PNG export happen on your device.

## 2.7.0 (beta)

### Features
- **Every emote is known automatically.** The client now has the full emote list built in (all 189 emotes, with names and icons), generated from the open-source survev game definitions. Upload a sound for any emote under **Emote Sounds** and use the emote in a match. No scanning or **Link wheel** step is needed.
- All emotes now appear in the Emote Sounds list with their icons, so you can attach a sound to any of them before you ever use it.

### Improvements
- The game reports each emote as a number. The built-in list turns that number into the emote, so the choice no longer depends on reading the emote wheel.
- **Safety net:** the wheel is still read to double-check the list. If the game is updated and its emote numbers stop matching, the client notices after a few emotes, switches the built-in list off for that session, and goes back to learning emotes from the wheel.
- Debug tab: the **Emote sounds** card shows how many emotes the built-in list holds, whether it is in use, and how many emotes matched the wheel.
- **Link wheel** and **Scan Loadout** are kept as the fallback.

### Privacy
- The emote list is built into the script, so this change adds no new network requests. Built-in emotes are not saved to browser storage.
- The privacy policy now describes the debug console again.

## 2.6.1 (beta)

### Features
- Added **Live Game Map Capture** that records the randomly generated island layout directly from survev.io (minimap capture at match start and full-resolution capture when pressing `M` or `G`) and renders it inside **Match Review & Map Timelapse**.
- Added **13-Mode Fallback & Color Detection** supporting **Winter**, **Classic**, **Woods**, **Desert**, **Savannah**, **Cobalt**, **Potato**, **50v50**, **Halloween**, **Beach**, **Spring**, **Inferno**, and **Turkey** with terrain grids, rivers, bridges, docks, landmark buildings, bunkers, trees/rocks, and place labels.
- Added a **Match Review Modal Toolbar** with automatic/manual mode selection, background dimming (`0%`, `25%`, `45%`) for trail contrast, and 1-click **Export PNG**.

### Improvements
- Replaced the flat Match Review terrain base while keeping live path trails, zoom/pan transforms, enemy proximity ticks, kill markers, loot spots, and map objects aligned on top.
- Replaced heavy page-wide DOM observation with lightweight single-frame capture and modal-only canvas hooking to prevent gameplay stutters.

### Fixes
- Fixed seasonal/event mode detection (such as **Winter**) so maps are no longer mislabeled and styled as **Classic**.
- Fixed DPI scaling and batched grid-line suppression inside the Match Review canvas hook.

## 2.5.0 (beta)

### Features
- Added **Match Review & Map Timelapse**, an automatic post-game review modal with mode-aware island rendering, river/shoreline geometry, landmark place labels, red-zone circles, a glowing player movement trail dot, live enemy proximity ticks, kill skull markers, and small loot spots.
- Added **Weapon & Combat Breakdown** inside Match Review tracking shots fired, active held time, and kills per weapon alongside match damage dealt/taken, placement, survival time, and DMG/min/kill metrics.
- Added **Local Match History** under **Extras** storing the last 15 matches with per-match weapon summaries and instant **Map Review** reopening.
- Added a **🗺️ Map** timelapse action button to saved replays in the Replays tab.
- Added a non-blocking **Match Review** pill on the post-game screen (toggleable via **Interface → Show Post-Game Match Review Pill**).

### Improvements
- Added full-map vs. player-follow zoom, fading vs. full movement trails, enemy/loot layer toggles, and `1x`–`16x` playback speeds in the timelapse viewer.
- Updated default settings and version metadata to **2.5.0**.

### Fixes
- Fixed post-game review overlays so they never block clicking Play Again or exiting back to the lobby.
- Fixed match tracking edge cases when switching weapons, throwing grenades, or exiting early.

## 2.4.0 (beta)

### Features
- Added automatic **Match History** recording and **Replays** tab playback controls with cinema mode (`J`) and bookmarks (`H`).
- Added **Spectator Stats** in the lobby and in-game spectator overlays.

### Improvements
- Updated **Loader** to version **3.0.0** with faster script caching and cleaner error fallback messaging.
- Refined the **Settings Menu** layout, tab navigation, and slider responsiveness.
- Improved keybind customization and added support for disabling the menu hotkey.

### Fixes
- Fixed menu background dimming and scroll behavior on smaller viewports.
- Fixed YouTube playlist playback state after refreshing or switching tabs.
- Fixed HUD widget positioning drift when resizing the browser window.

## 2.3.0 (beta)

### Features
- Added **Weapon Caliber Borders** and customizable slot highlight styles.
- Added **Low-Health Alerts**, custom **Kill Sounds**, and **Emote Sounds**.
- Added **Keystrokes** and **Clicks Per Second (CPS)** widgets to the in-game HUD.
- Added **Live Debug Console** diagnostics under **Extras**.

### Improvements
- Improved **Custom Crosshairs** with cleaner centering and opacity controls.
- Improved **Lobby Themes**, custom uploaded wallpapers, and background particle effects.

### Fixes
- Fixed sound overlapping when multiple eliminations happen quickly.
- Fixed custom crosshair scaling when changing browser zoom levels.

## 2.2.0 (beta)

### Features
- Added **YouTube Music Player** with playlist support and an interactive **Audio Visualizer**.
- Added **Lobby Background** image/video upload with local IndexedDB persistence.
- Added **Replay Import/Export** for sharing saved match files.
- Added optional **Chess Lounge** under **Extras**.

### Improvements
- Redesigned **In-Game HUD** cards with FPS, ping, match timer, health, and adrenaline bars.
- Improved **Update Checker** to check GitHub at most once per day (toggleable in Settings).
- Updated privacy documentation in `PRIVACY.md`.
- Improved Tampermonkey/Violentmonkey compatibility across Chromium and Firefox browsers.

### Fixes
- Fixed HUD timers pausing incorrectly during spectator transitions.
- Fixed local storage quota handling when uploading large background assets.
- Fixed settings menu toggle conflicts while typing in chat or search inputs.

## 2.1.1

- Added `PRIVACY.md` and updated `README.md` with accurate data and privacy notes.
- Updated repository links and references to `dzidekus/Danonane-client`.
- Verified Loader `3.0.0` compatibility with standalone build `2.1.1`.

## 2.1.0 (beta)

### Features
- Added **Lobby Themes** and **Particle Effects** customization.
- Added **HUD Layout Presets** and draggable widget positioning.
- Added **Replay Bookmarks** (`H`) and **Cinema Mode** (`J`).
- Added initial **Spectator Overlay** enhancements.

### Improvements
- Improved loader startup speed and reduced script initialization overhead.
- Improved settings persistence and added reset-to-defaults confirmation.

### Fixes
- Fixed rare menu rendering glitches when entering a match quickly after loading.
- Fixed settings hotkey detection on non-US keyboard layouts.

## 2.0.0 (beta)

### Highlights
- Complete rewrite of **Danonane Client** with modular settings tabs (**Interface**, **HUD**, **Combat**, **Replays**, **Music**, **Lobby**, **Extras**).
- Introduced the lightweight **Danonane Client Loader** architecture for automatic GitHub updates.
- Added **Match Recording & Replays** foundation.
- Added **Custom Crosshairs**, **Kill Sounds**, and **Weapon Slot Styling**.
- Added **FPS, Ping, Health, and Adrenaline** HUD monitors.
- Added **YouTube Music Integration** and **Audio Visualizer**.
- Added **Custom Wallpapers** and **Lobby Visual Enhancements**.
- Added **Right Shift** quick-toggle menu (rebindable).

## 1.0.0

- Initial public beta release of Danonane Client for `survev.io`.
- Added basic in-game FPS/ping HUD overlay.
- Added custom crosshair overlay and basic visual tweaks.
- Added initial settings panel and local configuration storage.
- Added standalone userscript distribution.
