  /* Menu Configuration Schema */
  const SWATCHES = ['#4f7cff', '#67a646', '#ff4fa3', '#a370ff', '#34d6ff', '#4ade80', '#ffb347', '#ff5c5c'];
  const THEME_PRESETS = [
    { name: 'Midnight Blue', accent: '#4f7cff', glow: false },
    { name: 'Vanilla Green', accent: '#67a646', glow: false },
    { name: 'Sakura Pink', accent: '#ff4fa3', glow: true },
    { name: 'Cyber Cyan', accent: '#34d6ff', glow: true },
    { name: 'Midnight Purple', accent: '#a370ff', glow: false },
    { name: 'Emerald', accent: '#4ade80', glow: false },
    { name: 'Crimson', accent: '#ff5c5c', glow: true },
    { name: 'Amber Gold', accent: '#ffb347', glow: false },
  ];

  const TABS = [
    {
      id: 'hud',
      name: 'HUD',
      rows: [
        { section: 'Performance Counters' },
        { type: 'toggle', path: 'hud.fps', label: 'FPS counter' },
        { type: 'toggle', path: 'hud.ping', label: 'Ping counter', hint: 'Real server ping (lobby + in-match)' },
        { type: 'toggle', path: 'hud.matchTimer', label: 'Match timer', hint: 'Elapsed match time' },
        { type: 'toggle', path: 'hud.clock', label: 'Local clock' },
        { type: 'toggle', path: 'hud.onlyInGame', label: 'Only show counters during a match' },
        { type: 'toggle', path: 'hud.liveFeed', label: 'Live match feed overlay', hint: 'Draggable in-match feed showing POI, HP/AD, kills, damage, and zone events' },
        { section: 'Health & Adrenaline' },
        { type: 'toggle', path: 'hud.hpNumber', label: 'Health percentage display' },
        { type: 'slider', path: 'hud.hpOffsetY', label: 'Health number vertical position', min: -30, max: 30, step: 1, unit: 'px' },
        { type: 'toggle', path: 'hud.adrenalineNumber', label: 'Adrenaline percentage display' },
        { type: 'toggle', path: 'hud.spectatorCard', label: 'Spectator side card', hint: 'Shows HP/AD bars & kills when spectating another player' },
        { type: 'slider', path: 'hud.barTextSize', label: 'Health text size', min: 12, max: 28, step: 1, unit: 'px' },
        { type: 'toggle', path: 'hud.lowHpAlert', label: 'Low HP warning vignette', hint: 'Red pulsing screen vignette below 25% HP' },
        { section: 'Overlay Customization' },
        { type: 'toggle', path: 'hud.statsVertical', label: 'Vertical counter box', hint: 'Turn off to put FPS, ping and timers side by side' },
        { type: 'slider', path: 'hud.statsSize', label: 'Counter box size', min: 60, max: 250, step: 5, unit: '%' },
        { type: 'toggle', path: 'hud.pingBars', label: 'Ping signal bars', hint: 'The three little lines next to the ping (Midnight, vertical box)' },
        { type: 'slider', path: 'hud.scale', label: 'HUD scale', min: 60, max: 160, step: 5, unit: '%' },
        { type: 'slider', path: 'hud.opacity', label: 'HUD opacity', min: 30, max: 100, step: 5, unit: '%' },
      ],
    },
    {
      id: 'visuals',
      name: 'Visuals',
      rows: [
        { section: 'Theme Presets & Glow' },
        { type: 'themePresets' },
        { type: 'toggle', path: 'visuals.hudGlow', label: 'HUD & Minimap Neon Glow', hint: 'Adds an accent glow around panels and minimap' },
        { type: 'toggle', path: 'visuals.themeLobbyButtons', label: 'Theme lobby buttons with accent', hint: 'Applies translucent dark glass + accent tint to lobby cards' },
        { section: 'Main Menu Title' },
        { type: 'toggle', path: 'visuals.customTitle', label: 'Replace the SURVEV.IO logo with my title' },
        { type: 'menuTitle' },
        { section: 'Custom Lobby Wallpaper' },
        { type: 'toggle', path: 'visuals.wallpaperEnabled', label: 'Enable custom lobby wallpaper', hint: 'Shows only in the main lobby — pauses automatically in matches' },
        { type: 'wallpaperManager' },
        { type: 'select', path: 'visuals.wallpaperFit', label: 'Wallpaper fit mode', options: [['cover', 'Cover (Fill Screen)'], ['contain', 'Contain (Fit Whole)'], ['fill', 'Stretch to Fill']] },
        { type: 'slider', path: 'visuals.wallpaperBlur', label: 'Wallpaper blur', min: 0, max: 24, step: 1, unit: 'px' },
        { type: 'slider', path: 'visuals.wallpaperDim', label: 'Wallpaper darken overlay', min: 0, max: 85, step: 5, unit: '%' },
        { type: 'slider', path: 'visuals.wallpaperOpacity', label: 'Wallpaper opacity', min: 15, max: 100, step: 5, unit: '%' },
        { section: 'Ambient Lobby Particles' },
        { type: 'toggle', path: 'visuals.particlesEnabled', label: 'Enable ambient particles', hint: 'Adds animated particles over your lobby (and wallpaper)' },
        {
          type: 'select', path: 'visuals.particlesStyle', label: 'Particle style',
          options: [
            ['sakura', '🌸 Sakura Petals'],
            ['snow', '❄️ Snowflakes'],
            ['embers', '🔥 Rising Embers'],
            ['rain', '🌧️ Rain Streaks'],
            ['fireflies', '✨ Fireflies'],
            ['dust', '💫 Ambient Dust'],
            ['stars', '⭐ Twinkling Stars'],
            ['hearts', '💖 Floating Hearts'],
            ['bubbles', '🫧 Bubbles'],
            ['confetti', '🎊 Confetti Ribbons'],
            ['matrix', '🟩 Matrix Code Rain'],
            ['leaves', '🍁 Autumn Leaves'],
            ['shooting', '🌠 Shooting Stars'],
            ['sparks', '⚡ Electric Sparks'],
          ],
        },
        { type: 'toggle', path: 'visuals.particlesUseAccent', label: 'Use theme accent color' },
        { type: 'color', path: 'visuals.particlesColor', label: 'Primary particle color' },
        { type: 'toggle', path: 'visuals.particlesDualColor', label: 'Two-tone color mix', hint: 'Randomly mixes Primary + Secondary colors across particles' },
        { type: 'color', path: 'visuals.particlesSecondaryColor', label: 'Secondary particle color' },
        { type: 'toggle', path: 'visuals.particlesRainbow', label: 'Rainbow multi-color mode', hint: 'Overrides primary/secondary colors with vibrant HSL hues' },
        { type: 'slider', path: 'visuals.particlesOpacity', label: 'Particle opacity', min: 5, max: 100, step: 5, unit: '%' },
        { type: 'slider', path: 'visuals.particlesCount', label: 'Particle amount', min: 10, max: 300, step: 5, unit: '' },
        { type: 'slider', path: 'visuals.particlesSpeed', label: 'Particle speed', min: 20, max: 250, step: 10, unit: '%' },
        { type: 'slider', path: 'visuals.particlesSize', label: 'Particle size', min: 40, max: 220, step: 10, unit: '%' },
        { type: 'slider', path: 'visuals.particlesWind', label: 'Wind horizontal drift', min: -100, max: 100, step: 10, unit: '%' },
        {
          type: 'select', path: 'visuals.particlesDirection', label: 'Flow direction',
          options: [
            ['default', 'Style Default'],
            ['down', 'Fall Down'],
            ['up', 'Float Up'],
            ['left', 'Blow Left'],
            ['right', 'Blow Right'],
            ['drift', 'Gentle Drift'],
          ],
        },
        {
          type: 'select', path: 'visuals.particlesMouseReact', label: 'Mouse interaction',
          options: [
            ['none', 'Off'],
            ['repel', 'Push Away (Repel)'],
            ['attract', 'Pull Toward (Attract)'],
          ],
        },
        {
          type: 'select', path: 'visuals.particlesBlendMode', label: 'Blend mode',
          options: [
            ['normal', 'Normal'],
            ['screen', 'Screen (Soft)'],
            ['lighter', 'Additive (Neon Glow)'],
          ],
        },
        { type: 'toggle', path: 'visuals.particlesGlow', label: 'Soft particle glow' },
        { type: 'slider', path: 'visuals.particlesGlowStrength', label: 'Glow strength', min: 0, max: 28, step: 1, unit: 'px' },
        { type: 'slider', path: 'visuals.particlesBlur', label: 'Depth blur', min: 0, max: 4, step: 0.5, unit: 'px' },
        { type: 'toggle', path: 'visuals.particlesOnlyLobby', label: 'Show particles only in lobby', hint: 'Off: keeps subtle particles floating during matches too' },
        { section: 'Killfeed & Kill Audio' },
        { type: 'toggle', path: 'visuals.killSound', label: 'Play sound on kill', hint: 'Plays audio whenever your kill counter increases' },
        {
          type: 'select', path: 'visuals.killSoundType', label: 'Kill sound style',
          options: [
            ['ding', 'Crisp Ding'],
            ['pop', 'Arcade Pop'],
            ['coin', 'Retro Coin'],
            ['chime', 'Soft Chime'],
            ['headshot', '🎯 Crisp Headshot'],
            ['glass', '💎 Crystal Glass'],
            ['laser', '🔫 Sci-Fi Laser'],
            ['bell', '🔔 Resonant Bell'],
            ['cod', '💥 Hitmarker Thud'],
            ['levelup', '⬆️ Level Up'],
            ['retro8bit', '👾 8-Bit Victory'],
            ['bass', '🔊 Sub Bass Drop'],
            ['katana', '⚔️ Katana Slash'],
            ['bubblepop', '🫧 Bubble Pop'],
            ['custom', '🎵 Custom Uploaded Audio'],
          ],
        },
        { type: 'slider', path: 'visuals.killSoundVolume', label: 'Kill sound volume', min: 10, max: 100, step: 5, unit: '%' },
        { type: 'slider', path: 'visuals.killSoundPitch', label: 'Kill sound pitch', min: 50, max: 180, step: 5, unit: '%' },
        { type: 'toggle', path: 'visuals.killSoundStreak', label: 'Escalate pitch on killstreaks', hint: 'Raises pitch slightly with each kill in a match' },
        { type: 'killSoundManager' },
      ],
    },
    {
      id: 'replay',
      name: 'Replay',
      rows: [
        { section: 'Replay Recorder & Player' },
        { type: 'toggle', path: 'replay.autoRecord', label: 'Auto-record matches', hint: 'Records binary game packets into IndexedDB automatically' },
        { type: 'toggle', path: 'ui.lobbyReplaysBtn', label: '"Replays" button in main menu', hint: 'Adds a vanilla Replays button below How to Play in the lobby' },
        { type: 'toggle', path: 'replay.killMarkers', label: 'Auto-pin kills on timeline', hint: 'Marks timestamps of your kills for quick jumping' },
        { type: 'toggle', path: 'replay.bookmarkHotkey', label: 'Bookmark hotkey (H key)', hint: 'Press H in a live match to drop a bookmark on the timeline' },
        { type: 'toggle', path: 'replay.cinemaHotkey', label: 'Cinema mode hotkey (J key)', hint: 'Press J during a replay to hide all UI for clean clips' },
        { type: 'slider', path: 'replay.maxSaved', label: 'Max saved normal replays', hint: 'Favourited replays (★) are exempt and never auto-deleted', min: 3, max: 30, step: 1, unit: '' },
        { section: 'Saved Recordings' },
        { type: 'replayManager' },
      ],
    },
    {
      id: 'music',
      name: 'Music',
      rows: [
        { section: 'Client Music Player' },
        { type: 'embeddedPlayer' },
        {
          type: 'buttons', label: 'Playlist Manager',
          buttons: [
            { text: 'Open playlist manager', run: () => setPlaylistModal(true) },
          ],
        },
        { type: 'note', text: 'Search YouTube music below, then add or play results directly from the client.' },
        { type: 'toggle', path: 'hud.musicHud', label: 'Show Mini-Player on HUD', hint: 'Interactive controller on your screen' },
        { type: 'toggle', path: 'music.autoNext', label: 'Auto-play next track' },
        { type: 'slider', path: 'music.volume', label: 'Music volume', min: 0, max: 100, step: 2, unit: '%' },
      ],
    },
    {
      id: 'changelog',
      name: 'Changelog',
      rows: [
        { type: 'note', text: 'What changed in Danonane Client. Your settings and saved replays stay local in this browser.' },
        {
          type: 'changelog',
          entries: [
            {
              version: '2.9.22',
              date: 'Current',
              title: 'Readable title',
              items: [
                'The main menu title is no longer cut in half.',
              ],
            },
            {
              version: '2.9.21',
              date: 'Previous',
              title: 'Wallpaper keeps moving',
              items: [
                'An animated wallpaper no longer stays frozen after creating or leaving a team.',
              ],
            },
            {
              version: '2.9.20',
              date: 'Previous',
              title: 'New look for the main menu',
              items: [
                'Your own title instead of the SURVEV.IO logo (Visuals tab).',
                'A retrowave sunset is now the default wallpaper.',
              ],
            },
            {
              version: '2.9.19',
              date: 'Previous',
              title: 'Random names in squads',
              items: [
                'Generating a name now renames you in a duo or squad lobby too.',
              ],
            },
            {
              version: '2.9.18',
              date: 'Earlier',
              title: 'Your own name list',
              items: [
                'Random username settings: let Generate pick from names you add yourself.',
              ],
            },
            {
              version: '2.9.17',
              date: 'Earlier',
              title: 'Random username',
              items: [
                'Generate a random username in the Extras tab and put it straight into the game.',
              ],
            },
            {
              version: '2.9.16',
              date: 'Earlier',
              title: 'Better mini player',
              items: [
                'Flips to face the middle when moved to the right side.',
                'Thin progress bar and scrolling song title.',
              ],
            },
            {
              version: '2.9.15',
              date: 'Earlier',
              title: 'Visualizer styles',
              items: [
                'Pick Waves, Bars or Line under the visualizer in the Music tab.',
                'Waves is the new default.',
              ],
            },
            {
              version: '2.9.14',
              date: 'Earlier',
              title: 'Team codes',
              items: [
                'Hear only your team\'s emote sounds with a team code.',
                'The Music tab now says why it can\'t hear a song (loader 3.3.0).',
              ],
            },
            {
              version: '2.9.13',
              date: 'Earlier',
              title: 'Quieter first start',
              items: [
                'Sharing and hearing other players\' emote sounds is now off by default.',
              ],
            },
            {
              version: '2.9.12',
              date: 'Earlier',
              title: 'No more flashing visualizer',
              items: [
                'Fixed the bars flashing on and off once a second.',
                'Update your loader to 3.2.0 to follow the real song.',
              ],
            },
            {
              version: '2.9.11',
              date: 'Earlier',
              title: 'A visualizer that moves',
              items: [
                'New bar visualizer that jumps with the beat.',
                'Quiet songs move as much as loud ones.',
              ],
            },
            {
              version: '2.9.10',
              date: 'Earlier',
              title: 'Built-in real sound',
              items: [
                'The visualizer follows the real song with loader 3.1.0; no extra script.',
                'Midnight sliders fill correctly while dragging.',
                'Calmer visualizer, and no pink outline on the video window in Midnight.',
              ],
            },
            {
              version: '2.9.9',
              date: 'Previous',
              title: 'Cleaner controls, no tab sharing',
              items: [
                'Midnight has new buttons, sliders and a tidier playlist manager.',
                'The visualizer follows the real song with the optional helper script, without sharing your tab.',
              ],
            },
            {
              version: '2.9.8',
              date: 'Previous',
              title: 'Real sound, resizing and Valorant codes',
              items: [
                'The visualizer can follow the real sound (Music tab, "Turn on").',
                'Resize the FPS and ping box, and switch off the ping bars.',
                'Valorant crosshair codes import properly.',
                'Less work while you play.',
              ],
            },
            {
              version: '2.9.7',
              date: 'Previous',
              title: 'UI scale and a new visualizer',
              items: [
                'The FPS and ping box is vertical by default; side by side is still an option in HUD.',
                'New UI scale setting from 50% to 200%.',
                'Midnight has a new music visualizer and more animations.',
              ],
            },
            {
              version: '2.9.6',
              date: 'Previous',
              title: 'Compact, animated Midnight',
              items: [
                'Midnight is smaller and tighter, with much more motion and a slim counter bar.',
                'Modern is now UI 1 and Midnight is UI 2, with an info button for each on the startup screen.',
              ],
            },
            {
              version: '2.9.5',
              date: 'Previous',
              title: 'Midnight UI',
              items: [
                'UI 1 is redesigned and renamed to Midnight: icon sidebar, grouped settings and a blue theme.',
                'Fixed the emote list being unstyled in UI 1.',
              ],
            },
            {
              version: '2.9.0',
              date: 'Previous',
              title: 'Match stats and What\'s New',
              items: [
                'Stats summary above Match History: wins, averages and your best match.',
                'A What\'s New card appears once after each update.',
              ],
            },
            {
              version: '2.8.6',
              date: 'Previous',
              title: 'Secret Fix',
              items: [
                'Fixed secret.',
              ],
            },
            {
              version: '2.8.5',
              date: 'Previous',
              title: 'Secret Update 👀',
              items: [
                'Added a secret feature.',
              ],
            },
            {
              version: '2.8.4',
              date: 'Previous',
              title: 'Clean Map Only, Player Marker Styles & Tactical Icons',
              items: [
                'Removed the procedural Vector Map renderer and map-source switcher in Match Review — Match Review now uses the clean captured game map directly.',
                'Added selectable Player Marker styles in Match Review (Survivr, Chevron, and Beacon) saved across sessions.',
                'Redesigned timelapse markers: directional enemy chevrons with FOV wedges, gold loot diamonds, dark grave badges, crosshair kill targets, end-of-match badge, and contrasted trails.',
              ],
            },
            {
              version: '2.8.3',
              date: 'Previous',
              title: 'Clean Game Map Capture, Live Feed & Emote Name Fix',
              items: [
                'Match Review now captures the clean offscreen WebGL/Canvas map texture directly as the match starts — no teammates, no reload/heal pie timers, and no gas rings baked into the map.',
                'Added a Live Match Feed & Telemetry Strip inside Match Review (live HP, AD, weapon, closest POI, distance, speed, plus combat/movement/zone filter & Live Sync auto-scroll) and an optional Live Match Feed HUD overlay.',
                'Fixed Emote Sounds showing stale or Chess nicknames instead of your active survev.io player name.',
              ],
            },
            {
              version: '2.8.2',
              date: 'Current',
              title: 'Stats & Map Hardening',
              items: [
                'The end-of-match stats are now looked for in every game packet, and the match-end screen is read as a second source (it reads each stat row by its label).',
                'Match Review explains when placement and damage were not captured, and the Debug tab gets a "Match report" line after every match (packets seen, player id, zone points, decode errors).',
                'The map picture is never painted over any more. If a reload/heal timer is on screen, the client waits for it to go away, and the timer check needs several signs at once so map labels cannot trigger it. The zone circle is only erased from the picture when it lines up exactly.',
              ],
            },
            {
              version: '2.8.1',
              date: 'Previous',
              title: 'Timelapse Stats, Zone & Map Fixes',
              items: [
                'Fixed: damage dealt/taken, time survived and placement were missing, and the safe zone was not tracked. The client now reads the end-of-match stats and the zone the way the game sends them. Matches recorded before this update keep their old (empty) numbers.',
                'Fixed: the saved map could contain a "Reloading" timer or the white zone circle from the moment you opened the map. The timer is now waited out (or painted over) and the zone circle is removed from the picture.',
                'Paths should be denser and smoother, because fewer game updates are skipped while reading your position.',
              ],
            },
            {
              version: '2.8.0',
              date: 'Older',
              title: 'Timelapse Overhaul',
              items: [
                'Smoother playback: your dot glides between samples, points the way you are moving, and the camera follows you smoothly when zoomed in.',
                'Your real captured map is now drawn at every zoom level and only used if it belongs to that match. Place names on the map are no longer mirrored upside down.',
                'See the safe zone and the next zone, kill pulses with kill numbers, a finish marker (🏆 for a win), a compass, a scale bar and grid coordinates.',
                'New trail styles: Fading, Full Path and Speed-coloured. Scroll to zoom, drag to pan, double-click to reset.',
                'Red ticks on the timeline show your kills. Jump with the Kill buttons, ±5s, the new Highlights list, or the keyboard (Space, arrows, [ ], Z, F, T, G, D, P, Enter). Speeds from 0.5x to 32x.',
                'Export the current frame as a PNG, or record the whole timelapse as a video file (made on your device, nothing is uploaded). New stats: distance and average speed.',
              ],
            },
            {
              version: '2.7.0',
              date: 'Older',
              title: 'Every Emote Is Known Automatically',
              items: [
                'The client now has the full emote list built in (all 189 emotes, with their icons and names). Upload a sound for any emote in Emote Sounds and use the emote in a match: it just works, with no scanning or "Link wheel" step.',
                'The game tells the client which emote you used by number, and the built-in list turns that number into the emote. The wheel is only used to double-check the list.',
                'Safety net: if the game is ever updated so its emote numbers no longer match, the client notices after a few emotes, switches the built-in list off for that session, and goes back to learning emotes from the wheel. The Debug tab shows how many emotes matched.',
                '"Link wheel" and "Scan Loadout" still work and are kept as the fallback.',
              ],
            },
            {
              version: '2.5.0',
              date: 'Previous',
              title: 'Post-Game Map Timelapse & Weapon Breakdown',
              items: [
                'Post-game Map Timelapse: records your match path, kills, red-zone gas circle, rivers, places, and mode terrain (Classic, Woods, Desert, Cobalt, Winter, Halloween, Savannah, Potato, 50v50) and lets you scrub or play back your route with a glowing trail dot.',
                'Weapon & Combat Breakdown: tracks active weapon time, shots fired, kills per weapon, total damage dealt/taken, damage/min, and damage/kill in the post-game Match Review modal.',
                'Match History: saves up to 15 recent match summaries locally under Extras > Match History & Timelapse, and adds a 🗺️ Map button to saved replays in the Replay tab to generate a timelapse from any saved replay.',
                'Added a non-blocking post-game Match Review pill after matches end (toggleable in Interface settings).',
              ],
            },
            {
              version: '2.4.0',
              date: 'Previous',
              title: 'Wallpaper Only In Lobby, Ping Fix & A Real Debug Console',
              items: [
                'The animated wallpaper now only shows on the main menu and in your team lobby. It no longer appears on the leaderboards, stats pages or anywhere else on survev.io, and "lobby only" particles follow the same rule.',
                'Team pings are no longer treated as emotes. They no longer trigger "Could not recognise that emote", never play an emote sound and never get saved as a fake emote. The ping is detected from the game\'s own packet, and ping icons are ignored when the wheel is read.',
                'The "Could not recognise that emote" hint now shows at most once per session instead of once per emote.',
                'Debug tab: the log is now a live console. It also shows what the game prints to the browser console, plus uncaught errors and failed image/script loads, with 600 lines of history.',
                'Debug console tools: filter by level (info, warn, error, debug) and by source, search, pause, auto-follow, copy, save as .txt and clear. Capturing game console output can be turned off, and it is kept in memory only.',
                'Debug telemetry has new cards: Emote sounds (emotes sent, pings ignored), Lobby wallpaper (why it is shown or hidden), Game packets sent, and Client (uptime, log buffer, browser memory).',
                'Copy diagnostics still hides private info and leaves game console output out of the report.',
              ],
            },
            {
              version: '2.3.9',
              date: 'Previous',
              title: 'Faster Loading, Playlist Files & Safer Copy Buttons',
              items: [
                'Faster page load: the fake 2-second loading screen is gone. With "Ask which UI to load" off there is no loading screen at all, and with it on the UI picker appears immediately.',
                'Saved replays, the custom kill sound and the server ping checks now load after the page is idle instead of competing with the game while it loads.',
                'Playlists can be saved to a file (Save file) and loaded from one (Open file) in the playlist window, next to the share code buttons.',
                'Copy Share Code no longer says it copied when the browser blocked the clipboard. All copy buttons now try the clipboard, then a fallback, then show a prompt so you can copy by hand.',
                'Importing a share code or file skips broken tracks, rejects bad codes before saving anything and trims overly long names.',
                'Copy diagnostics now hides private info (wallpaper link, playlists, chess name, emote room code, game ids) so it is safe to paste in a bug report.',
                'New option in Settings: check for a new version once a day (reads only the version number from GitHub, can be turned off).',
                'Fixed a blocked wallpaper video being logged as an emote audio problem.',
              ],
            },
            {
              version: '2.3.7',
              date: 'Previous',
              title: 'Emote Sounds: Cleaner List & Sturdier Recognition',
              items: [
                'Emote list now only shows real emotes with icons (the guessed placeholder emotes without icons and the "★ In-game emote" entries are hidden unless they already hold a sound).',
                'Emote recognition also falls back to the geometry of the open emote wheel, independent of its HTML structure.',
              ],
            },
            {
              version: '2.3.6',
              date: 'Previous',
              title: 'Emote Sounds: Automatic Emote Recognition',
              items: [
                'The client now reads which emote is under your cursor whenever you click/release in game and pairs it with the emote packet, so named emotes (Flag China, Angel, ...) are recognised automatically - upload a sound on the named emote and it just works, no linking.',
                'Once an emote is recognised it is remembered for good. The "★ In-game emote #N" entries only appear if automatic recognition fails for an emote.',
              ],
            },
            {
              version: '2.3.5',
              date: 'Previous',
              title: 'Link Named Emotes To Your In-Game Emotes',
              items: [
                'Every emote card now has a 🎯 button: click it, then use that emote once in a match and the client remembers which emote it is. After that you can upload the sound straight on the named emote (Flag China, Angel, ...).',
                '"Link wheel" in the Emote Sounds popup links your 4 equipped wheel emotes one after another - just use top, right, bottom, left in a match when the toast tells you.',
              ],
            },
            {
              version: '2.3.4',
              date: 'Previous',
              title: 'Emote Sounds: Per-Emote Slots From Game Packets',
              items: [
                'Every emote you use in a match now creates a "★ In-game emote #N" entry in the emote sound list (Loadout → Emote Sounds or Settings → Emotes). Upload a sound to it and it plays every time you send that emote - no wheel detection needed.',
                'A toast tells you when you use an emote that has no sound yet. Debug tab now also logs which mouse button was used.',
              ],
            },
            {
              version: '2.3.3',
              date: 'Previous',
              title: 'Emote Sounds: Reliable Triggering & Multiplayer Sync',
              items: [
                'Emote sounds now trigger from the game\'s own outgoing emote packet (works with the wheel, keybinds and any wheel layout) instead of relying only on the wheel HTML. The old wheel detection stays as a fallback.',
                'Sounds over 180 KB are now auto-compressed into a small mono copy for syncing, so teammates hear them too. Your own playback still uses the original file.',
                'Multiplayer relay: first emote is no longer lost while connecting, the sound is pushed to everyone in the match on first use, automatic reconnect with backoff, and the match channel no longer depends on the server hostname.',
                'Audio the browser blocks is retried on your next click/keypress, and relay/emote events are logged in the Debug tab.',
              ],
            },
            {
              version: '2.3.2',
              date: 'Previous',
              title: 'Loadout Popup & In-Game Emote Wheel Fix',
              items: [
                'Fixed Loadout Emote Sounds panel rendering behind the Loadout modal — now shows a clean top-right button that opens a centered popup above Loadout with a pinned Close button.',
                'Fixed in-game Emote Wheel auto-detection (handles 0x0 #ui-emotes container via child quarter bounds, elementsFromPoint hit-test, exact angle fallback, and saved Loadout equipped emotes).',
                'Logs emote wheel triggers and audio playback errors to Debug tab for easy troubleshooting.',
              ],
            },
            {
              version: '2.3.1',
              date: 'Previous',
              title: 'Emote Wheel Fix & Per-Emote Sound Search',
              items: [
                'Fixed in-game Emote Wheel detection: tracks live opacity highlights, cursor-angle fallback (with center cancel deadzone), pointerup/mouseup, and wheel-close MutationObserver.',
                'Added per-emote custom sound assignment with a live searchable catalog (auto-scans real game emote names & icons from Loadout → Emotes and in-game wheels).',
                'Per-emote sounds sync over P2P MQTT (≤180 KB chunked & cached) and fall back cleanly to Wheel Top/Right/Bottom/Left slots.',
              ],
            },
            {
              version: '2.3.0',
              date: 'Previous',
              title: 'Custom-Only Emote Sound Effects & Loadout Picker',
              items: [
                'Removed all built-in emote sounds — upload your own specific MP3/WAV/OGG/M4A/FLAC/AAC sound for each of the 6 emote slots.',
                'Added a native-styled Danonane Custom Emote Sounds panel right inside survev.io Loadout → Emotes (also synced with the Emotes tab and optional HUD bar).',
                'Added hash-cached, 16 KB chunked P2P MQTT audio sync so other Danonane users in the same match or Room Code hear your custom sounds (≤180 KB synced, up to 3 MB local).',
              ],
            },
            {
              version: '2.2.9',
              date: 'Previous',
              title: '14 Particles, Deep Customization & 14 Kill Sounds',
              items: [
                'Expanded Ambient Particles to 14 styles (added Stars, Hearts, Bubbles, Confetti, Matrix Rain, Autumn Leaves, Shooting Stars, and Electric Sparks).',
                'Added Dual-Color, Rainbow mode, Wind drift, Flow Direction, Mouse Repel/Attract, Blend Mode, Glow Strength, Depth Blur, and max 300 particles.',
                'Expanded Kill Sounds to 14 synthesized effects (added Headshot, Glass, Laser, Bell, Hitmarker, Level Up, 8-Bit, Bass Drop, Katana, Bubble Pop), custom MP3/WAV/OGG upload, Pitch slider, Killstreak Pitch Escalation, and Test Streak button.',
              ],
            },
            {
              version: '2.2.8',
              date: 'Previous',
              title: 'Wallpaper Click Fix & Ambient Particles',
              items: [
                'Fixed custom lobby wallpaper blocking clicks on lobby buttons (removed #start-overlay z-index lift and enforced pointer-events: none !important on wallpaper & particle layers).',
                'Added Ambient Lobby Particles (Sakura, Snow, Embers, Rain, Fireflies, Dust) in the Visuals tab with live Opacity, Amount, Speed, Size, Glow, Accent/Custom Color, and Lobby-Only controls.',
                'Particles auto-pause when entering matches (if Lobby-Only is on) or switching browser tabs.',
              ],
            },
            {
              version: '2.2.7',
              date: 'Previous',
              title: 'Custom Lobby Wallpaper',
              items: [
                'Added Custom Lobby Wallpaper in the Visuals tab: upload PNG/JPG/WebP/GIF or looping MP4/WebM videos (stored separately in DanonaneAssetsDB IndexedDB so replays stay untouched) or paste a direct URL.',
                'Added live Fit Mode (Cover/Contain/Stretch), Blur (edge-scaled), Darken Overlay, and Opacity controls with a thumbnail preview.',
                'Wallpaper hides and pauses videos automatically during matches for zero FPS impact.',
              ],
            },
            {
              version: '2.2.6',
              date: 'Previous',
              title: 'StockMax Super-Engine & Endgame Tables',
              items: [
                'Added StockMax (2700 · Super-Engine) above StockMini with non-blocking depth-sliced search (live depth readout) and a 24-ply opening book.',
                'Added analytical miniature endgame tables: K+P vs K (Rule of the Square, key squares, opposition, rook-pawn draws), K+B+N vs K (correct mating corner), wrong-color bishop RP draw, K+N+N draw, K+Q/K+R/K+BB corner drives, and opposite-colored bishop draw scaling.',
                'Upgraded engine search & eval: 256k transposition table, aspiration windows, countermove heuristic, pawn-to-7th extensions, depth-1 futility pruning, knight outposts, connected rooks, and Tarrasch rook-behind-passer rule.',
                'Added 12 deeper main-line openings and boosted Deep Game Review to depth 7.',
              ],
            },
            {
              version: '2.2.5',
              date: 'Previous',
              title: 'Chess Engine, Review & Multiplayer Overhaul',
              items: [
                'Upgraded chess engine: 128k transposition table, Zobrist hashing, PeSTO tapered eval, static exchange evaluation (SEE), null-move pruning, PVS, LMR, check extensions, and fixed in-check quiescence.',
                'Expanded to 14 distinct bots (250 Elo Martin to 2400 Elo StockMini) with icons, styles, descriptions, and opening repertoires.',
                'Replaced opening detection with 169 unique ECO-tagged lines supporting transpositions and live ply tracking.',
                'Overhauled Game Review & Coach: Win% accuracy, ACPL, Est. Elo, Fast/Deep modes, Brilliant/Great/Miss/Book/Forced ratings, tactical commentary, Best Move preview (B), PV line player, Retry mode, clickable eval graph, and full move breakdown.',
                'Fixed Game Review Close button clipping by mounting the overlay outside the transformed menu window with a locked header and dedicated scroll body, and fixed blank evaluation graph bars.',
                'Fixed online premoves (tracked timer, 0ms clock cost, castling cleanup, preserved promo picker) and added authoritative clock sync (moverMs, flag_check / flag_deny / timeout).',
              ],
            },
            {
              version: '2.2.3',
              date: 'Previous',
              title: 'Chess board fix',
              items: ['Fixed bug where the queen would appear on the king’s spot.'],
            },
            {
              version: '2.2.1',
              date: 'Previous',
              title: 'Review controls',
              items: ['Added a visible Close button and Escape shortcut to game review.'],
            },
            {
              version: '2.2',
              date: 'Previous',
              title: 'Chess review polish',
              items: [
                'Compare review candidates using the same reply search.',
                'Show suggested moves and arrows only for meaningful evaluation losses.',
                'Retain legal analysis moves, review navigation, opening names and castling controls.',
                'Brilliant ratings remain disabled until sacrifice analysis is reliable.',
              ],
            },
            {
              version: '2.1.13–2.1.14',
              date: 'Previous',
              title: 'Review corrections',
              items: [
                'Added immediate checkmate detection and removed unreliable Brilliant ratings.',
                'Reduced unnecessary coach suggestions and added review move transitions.',
              ],
            },
            {
              version: '2.1.7–2.1.12',
              date: 'Earlier',
              title: 'Chess lounge updates',
              items: [
                'Added untimed bot games, delayed bot replies and a local game review.',
                'Added accuracy summaries, evaluation graphs and move navigation.',
                'Added legal review exploration, castling drag support and opening names.',
              ],
            },
            {
              version: '2.1.6',
              date: 'Earlier',
              title: 'Hidden Easter Egg 👀',
              items: [
                'Added a secret interactive Easter egg hidden somewhere inside Extras.',
                'Fixed shadow input focus handling for hotkeys.',
              ],
            },
            {
              version: '2.1.5',
              date: 'Previous',
              title: 'Replay menu styling',
              items: [
                'Restyled menu replay actions to match the compact in-game replay controls.',
                'Kept the live Debug health dashboard and diagnostics copy button.',
              ],
            },
            {
              version: '2.1.4',
              date: 'Previous',
              title: 'Replay actions & diagnostics',
              items: [
                'Changed menu replay actions to a full-width responsive button grid.',
                'Reworked Debug into a live health dashboard with explanations and activity status.',
                'Kept the Copy diagnostics button and added a Clear logs action.',
              ],
            },
            {
              version: '2.1.2',
              date: 'Earlier',
              title: 'Replay compatibility & UI polish',
              items: [
                'Improved compatibility with older IndexedDB replay packet formats.',
                'Cleaned up timeline kill/bookmark pins and replay action cards.',
                'Added a beginner-friendly Changelog tab.',
              ],
            },
            {
              version: '2.1.1',
              date: 'Earlier',
              title: 'Replay stability',
              items: [
                'Fixed recordings being saved before asynchronous packets finished converting.',
                'Matched Survev’s ArrayBuffer replay socket behavior.',
                'Refined replay controls and timeline help in both UI styles.',
              ],
            },
            {
              version: '2.1.0',
              date: 'Earlier',
              title: 'Replay system',
              items: [
                'Added automatic match recording with local IndexedDB storage.',
                'Added kill/bookmark markers, speed controls, seeking, Cinema mode, and replay import/export.',
              ],
            },
            {
              version: '2.0.0',
              date: 'Earlier',
              title: 'Client redesign',
              items: [
                'Added Classic and Modern interface variants.',
                'Added customizable HUD, regional ping display, crosshair tools, themes, and diagnostics.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'emotes',
      name: 'Emotes',
      rows: [
        { section: 'Search Any Emote & Upload Custom Sound' },
        { type: 'note', text: `Broadcasting emote sounds as: "${getEmoteSenderName()}" (auto-synced with your current survev.io name). Open Loadout → Emotes once to load all emote names & icons.` },
        { type: 'emoteCatalogSearch' },
        { section: 'General & In-Game Wheel' },
        { type: 'toggle', path: 'emoteSfx.enabled', label: 'Enable custom emote sound effects' },
        { type: 'toggle', path: 'emoteSfx.showInLoadout', label: 'Show sound picker inside Loadout → Emotes' },
        { type: 'toggle', path: 'hud.emoteHud', label: 'Show draggable Quick Emote Bar on HUD' },
        { type: 'toggle', path: 'emoteSfx.linkWheel', label: 'Link to native in-game emote wheel', hint: 'Plays the sound for that exact emote (or wheel slot fallback)' },
        { type: 'slider', path: 'emoteSfx.volume', label: 'Emote sound volume', min: 5, max: 100, step: 5, unit: '%' },
        { section: 'Multiplayer Sync (Other Danonane Users)' },
        { type: 'toggle', path: 'emoteSfx.syncOthers', label: 'Share & hear others\' custom sounds' },
        { type: 'note', text: 'Off by default. Turn it on to hear other players and let them hear you.' },
        { type: 'toggle', path: 'emoteSfx.muteOthers', label: 'Mute incoming emote sounds' },
        { type: 'toggle', path: 'emoteSfx.showPopup', label: 'Show popup when someone plays a sound' },
        { type: 'emoteRoomControl' },
        { section: 'Wheel & Quick Slot Fallbacks (Alt+1..6 / Numpad 1..6)' },
        { type: 'emoteSlotsEditor' },
      ],
    },
    {
      id: 'crosshair',
      name: 'Crosshair',
      rows: [
        { type: 'preview' },
        { type: 'crosshairShare' },
        { type: 'toggle', path: 'crosshair.enabled', label: 'Use custom crosshair', hint: 'Replaces cursor in the play area' },
        {
          type: 'select', path: 'crosshair.style', label: 'Crosshair style',
          options: [
            ['cross', 'Classic Cross'],
            ['t-cross', 'T-Cross (No Top Arm)'],
            ['circle', 'Ring'],
            ['circle-dot', 'Ring + Center Dot'],
            ['dot', 'Precision Dot'],
            ['cross-dot', 'Cross + Center Dot'],
            ['box', 'Tactical Box'],
            ['box-dot', 'Box + Center Dot'],
            ['chevron', 'Chevron (Arrow)'],
            ['plus', 'Tight Plus (0 Gap)'],
            ['valorant', 'Valorant (lines and dot sliders)'],
          ],
        },
        { type: 'color', path: 'crosshair.color', label: 'Crosshair color' },
        { type: 'color', path: 'crosshair.outlineColor', label: 'Outline color' },
        { type: 'slider', path: 'crosshair.size', label: 'Reticle size', min: 8, max: 56, step: 2, unit: 'px' },
        { type: 'slider', path: 'crosshair.thickness', label: 'Line thickness', min: 1, max: 10, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.gap', label: 'Center gap', min: 0, max: 20, step: 1, unit: 'px' },
        { type: 'toggle', path: 'crosshair.dot', label: 'Include center dot' },
        { type: 'slider', path: 'crosshair.dotSize', label: 'Center dot size', min: 1, max: 8, step: 1, unit: 'px' },
        { type: 'toggle', path: 'crosshair.outline', label: 'High-contrast outline' },
        { section: 'Valorant-style Line Controls' },
        { type: 'toggle', path: 'crosshair.innerEnabled', label: 'Show inner lines' },
        { type: 'slider', path: 'crosshair.innerLength', label: 'Inner line length', min: 0, max: 40, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.innerVerticalLength', label: 'Inner vertical length', min: 0, max: 40, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.innerThickness', label: 'Inner line thickness', min: 1, max: 10, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.innerOffset', label: 'Inner line offset', min: 0, max: 30, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.innerOpacity', label: 'Inner line opacity', min: 0, max: 1, step: 0.05, unit: '' },
        { type: 'toggle', path: 'crosshair.outerEnabled', label: 'Show outer lines' },
        { type: 'slider', path: 'crosshair.outerLength', label: 'Outer line length', min: 0, max: 40, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.outerVerticalLength', label: 'Outer vertical length', min: 0, max: 40, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.outerThickness', label: 'Outer line thickness', min: 1, max: 10, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.outerOffset', label: 'Outer line offset', min: 0, max: 40, step: 1, unit: 'px' },
        { type: 'slider', path: 'crosshair.outerOpacity', label: 'Outer line opacity', min: 0, max: 1, step: 0.05, unit: '' },
        { type: 'slider', path: 'crosshair.outlineWidth', label: 'Outline thickness', min: 0, max: 8, step: 0.5, unit: 'px' },
        { type: 'slider', path: 'crosshair.outlineOpacity', label: 'Outline opacity', min: 0, max: 1, step: 0.05, unit: '' },
        { type: 'slider', path: 'crosshair.dotOpacity', label: 'Center dot opacity', min: 0, max: 1, step: 0.05, unit: '' },
      ],
    },
    {
      id: 'interface',
      name: 'Interface',
      rows: [
        { section: 'Game Enhancements' },
        { type: 'toggle', path: 'ui.serverDropdownPing', label: 'Live ping inside server dropdown', hint: 'Shows live ms latency next to each region in the lobby selector' },
        { type: 'toggle', path: 'ui.weaponBorders', label: 'Gun caliber borders (Guns Only)', hint: 'Highlights primary & secondary guns with their caliber color' },
        { type: 'toggle', path: 'ui.hideSocials', label: 'Hide social & coffee buttons', hint: 'Removes Discord, Ko-Fi, and promo links' },
        { type: 'toggle', path: 'ui.hideAds', label: 'Hide promo & banner ad boxes' },
        { type: 'toggle', path: 'ui.hideNews', label: 'Hide news feed' },
        { type: 'toggle', path: 'ui.hideKillfeed', label: 'Hide killfeed' },
        { type: 'toggle', path: 'ui.hideKillLeader', label: 'Hide kill leader panel' },
        { type: 'toggle', path: 'ui.postGamePill', label: 'Show post-game Match Review button', hint: 'Displays a floating Match Review & Map Timelapse button when a match ends' },
      ],
    },
    {
      id: 'extras',
      name: 'Extras',
      rows: [
        { section: 'Random Username' },
        { type: 'randomName' },
        { type: 'toggle', path: 'randomName.autoApply', label: 'Apply new names automatically', hint: 'A name change counts from your next match' },
        { section: 'Keystrokes Display' },
        { type: 'toggle', path: 'hud.keystrokes', label: 'Show keystrokes (WASD & Mouse buttons)' },
        { type: 'toggle', path: 'hud.cps', label: 'Clicks per second (CPS) counter' },
        { section: 'Match History & Map Timelapse' },
        { type: 'matchHistory' },
        { type: 'extrasSecret' },
      ],
    },
    {
      id: 'chess',
      name: '♞ Chess',
      secret: true,
      rows: [
        { type: 'chessArena' },
      ],
    },
    {
      id: 'debug',
      name: 'Debug',
      rows: [
        { section: 'System health & explanations' },
        { type: 'debugOverview' },
        { section: 'What is happening right now' },
        { type: 'debugActivity' },
        { section: 'Live telemetry' },
        { type: 'advancedTelemetry' },
        { section: 'Live console logs' },
        { type: 'toggle', path: 'debug.captureConsole', label: 'Capture the game\'s console output', hint: 'Adds what the game prints to the browser console to the log below. Kept in memory only: never saved or sent anywhere.' },
        { type: 'debugTerminal' },
        {
          type: 'buttons', label: 'Diagnostics export',
          buttons: [
            { text: '📋 Copy diagnostics (private info hidden)', run: () => exportDiagnostics() },
            { text: 'Clear logs', run: () => { clearDebugLogs(); toast('Debug logs cleared'); } },
          ],
        },
      ],
    },
    {
      id: 'settings',
      name: 'Settings',
      rows: [
        { section: 'Interface Style' },
        { type: 'uiVariant' },
        { type: 'uiScale' },
        { type: 'toggle', path: 'ui.askVariant', label: 'Ask which UI to load on page load', hint: 'Off: the loader goes straight to your last choice, with no loading screen' },
        { type: 'toggle', path: 'ui.updateCheck', label: 'Check for new versions once a day', hint: 'Reads the version number from GitHub. Turn off to never contact GitHub.' },
        { section: 'Theme Accent' },
        { type: 'swatches' },
        { type: 'color', path: 'accent', label: 'Custom accent color' },
        { section: 'Menu Shortcut' },
        { type: 'key', label: 'Toggle key', hint: 'Press on its own to open or close the menu' },
        { section: 'Profile Management' },
        {
          type: 'buttons', label: 'Settings profile',
          buttons: [
            { text: 'Export', run: () => exportCfg() },
            { text: 'Import', run: () => importCfg() },
            { text: 'Reset', run: () => resetCfg(), danger: true },
          ],
        },
      ],
    },
  ];

  // Keep the informational changelog out of the main workflow tabs.
  const changelogIndex = TABS.findIndex((tab) => tab.id === 'changelog');
  if (changelogIndex >= 0) TABS.push(TABS.splice(changelogIndex, 1)[0]);

  /* UI Builder */
  function commit(path, value) {
    setPath(S, path, value);
    if (path === 'crosshair.size' || path === 'crosshair.gap') {
      const c = S.crosshair;
      c.innerOffset = c.gap;
      c.innerLength = Math.max(1, c.size / 2 - c.innerOffset);
      c.innerVerticalLength = c.innerLength;
      if (!c.outerEnabled) c.outerOffset = c.innerOffset + c.innerLength;
    }
    save();
    applyAll();
  }

  function buildRow(r) {
    if (r.section) return h('div', { class: 'section' }, r.section);
    if (r.type === 'matchHistory') {
      const listWrap = h('div', { class: 'mr-hist-list' });
      const statsWrap = h('div');
      const drawHist = () => {
        listWrap.textContent = '';
        statsWrap.textContent = '';
        const list = loadMatchHistory();
        const stats = buildMatchStats(list);
        if (stats) statsWrap.append(stats);
        if (!list.length) {
          listWrap.append(h('div', { class: 'hint' }, 'No matches recorded yet. Finish a match or click 🗺️ Map on any saved replay!'));
          return;
        }
        list.forEach((m) => {
          const theme = getMapTheme(m.mapName);
          const sub = [
            theme.label,
            m.placement || '--',
            `${m.kills || 0} kills`,
            `${m.damageDealt || 0} dmg`,
            fmtShortDuration(m.durationMs || 0),
            new Date(m.createdAt || Date.now()).toLocaleString(),
          ].join(' · ');
          listWrap.append(h('div', { class: 'mr-hist-item' },
            h('div', { class: 'mr-hist-info' },
              h('div', { class: 'mr-hist-title' }, `${theme.label} · ${m.placement || 'Match'} (${m.kills || 0} kills)`),
              h('div', { class: 'mr-hist-sub' }, sub)
            ),
            h('button', {
              class: 'btn active',
              onclick: () => openMatchSummaryModal(m),
            }, '🗺️ Timelapse')
          ));
        });
      };
      drawHist();
      return h('div', { class: 'row', style: 'display:block;' },
        h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;' },
          h('span', { class: 'hint' }, 'Saved locally (last 15 matches)'),
          h('button', {
            class: 'btn danger',
            onclick: () => {
              clearMatchHistory();
              drawHist();
              toast('Match history cleared');
            },
          }, 'Clear History')
        ),
        statsWrap,
        listWrap
      );
    }
    if (r.type === 'randomName') {
      const shown = h('div', { class: 't', style: 'font-size:18px;' }, S.randomName.last || 'Press Generate');
      const use = () => {
        const done = applyUsername(S.randomName.last);
        toast(done ? `Your name is now ${S.randomName.last}` : 'Saved. Reload the page to see it in the name box.');
      };
      const useBtn = h('button', { class: 'btn', onclick: use }, 'Use this name');
      const copyBtn = h('button', {
        class: 'btn',
        onclick: () => navigator.clipboard?.writeText(S.randomName.last).then(() => toast('Name copied'), () => toast('Could not copy the name')),
      }, 'Copy');
      useBtn.disabled = copyBtn.disabled = !S.randomName.last;
      const generate = h('button', {
        class: 'btn active',
        onclick: () => {
          const { fromList, list, last } = S.randomName;
          const name = fromList ? pickUsername(list, last) : randomUsername(last);
          if (!name) {
            panel.hidden = false;
            return toast('Add a name to your list first');
          }
          S.randomName.last = name;
          save();
          shown.textContent = S.randomName.last;
          useBtn.disabled = copyBtn.disabled = false;
          if (S.randomName.autoApply) use();
        },
      }, 'Generate');

      const line = (...kids) => h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;' }, ...kids);
      const panel = h('div', {});
      panel.hidden = !ui.nameSettingsOpen;
      const settings = h('button', {
        class: 'btn',
        onclick: () => { panel.hidden = !panel.hidden; ui.nameSettingsOpen = !panel.hidden; },
      }, '⚙ Settings');

      const names = h('div', {});
      const input = h('input', { type: 'text', placeholder: 'Type a name', style: 'width:180px;' });
      const drawList = () => {
        const { fromList, list } = S.randomName;
        randomBtn.classList.toggle('active', !fromList);
        listBtn.classList.toggle('active', fromList);
        names.hidden = !fromList;
        names.replaceChildren(
          line(input, h('button', { class: 'btn', onclick: add }, 'Add')),
          h('div', { class: 'hint', style: 'margin-top:8px;' }, list.length ? 'Click a name to remove it.' : 'Your list is empty. Add a few names; commas add several at once.'),
          line(...list.map((name) => h('button', {
            class: 'btn',
            title: 'Remove',
            onclick: () => { S.randomName.list = list.filter((other) => other !== name); save(); drawList(); },
          }, name + ' ✕')))
        );
      };
      const add = () => {
        S.randomName.list = addUsernames(S.randomName.list, input.value);
        input.value = '';
        save(); drawList(); input.focus();
      };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
      const choose = (fromList) => { S.randomName.fromList = fromList; save(); drawList(); };
      const randomBtn = h('button', { class: 'btn', onclick: () => choose(false) }, 'Random names');
      const listBtn = h('button', { class: 'btn', onclick: () => choose(true) }, 'My list');
      drawList();
      panel.append(line(h('span', { class: 'hint' }, 'Generate picks from'), randomBtn, listBtn), names);

      return h('div', { class: 'row', style: 'display:block;' },
        shown,
        line(generate, useBtn, copyBtn, settings),
        panel
      );
    }
    if (r.type === 'extrasSecret') {
      const btn = h('button', {
        class: 'ch-secret-btn',
        title: S.chess.unlocked ? 'Open Secret Chess Lounge' : '?',
        onclick: () => {
          const firstTime = !S.chess.unlocked;
          S.chess.unlocked = true;
          save();
          if (ui.tabBtns.chess) ui.tabBtns.chess.hidden = false;
          if (firstTime) {
            playChessSound('promote');
            toast('♞ Secret unlocked: Chess Lounge!');
          }
          activeTab = 'chess';
          renderTab();
        },
      }, '♞');
      return h('div', { class: 'ch-secret-wrap' },
        h('span', { class: 'ch-secret-hint' }, S.chess.unlocked ? 'Secret discovered · Grandmaster Lounge' : 'More extras coming soon…'),
        btn
      );
    }
    if (r.type === 'chessArena') {
      return ensureChessUI();
    }
    if (r.type === 'note') return h('div', { class: 'note' }, r.text);
    if (r.type === 'changelog') {
      const wrap = h('div', { class: 'changelog-list' });
      for (const entry of r.entries || []) {
        const items = h('ul', { class: 'changelog-items' });
        for (const item of entry.items || []) items.append(h('li', {}, item));
        wrap.append(
          h('article', { class: 'changelog-card' },
            h('div', { class: 'changelog-card-head' },
              h('span', { class: 'changelog-version' }, 'v' + entry.version),
              h('span', { class: 'changelog-date' }, entry.date || '')
            ),
            h('div', { class: 'changelog-title' }, entry.title || ''),
            items
          )
        );
      }
      return wrap;
    }
    if (r.type === 'preview') {
      ui.previewImg = h('img', { alt: 'Crosshair Preview' });
      updatePreview();
      return h('div', { class: 'preview' }, ui.previewImg);
    }
    if (r.type === 'swatches') {
      const wrap = h('div', { class: 'swatches' });
      for (const c of SWATCHES) {
        const b = h('button', { class: 'sw' + (S.accent.toLowerCase() === c ? ' sel' : ''), style: 'background:' + c, title: c });
        b.addEventListener('click', () => {
          commit('accent', c);
          renderTab();
        });
        wrap.append(b);
      }
      return h('div', { class: 'row' }, h('div', { class: 'lbl' }, h('div', { class: 't' }, 'Accent presets')), wrap);
    }

    if (r.type === 'uiScale') {
      const wrap = h('div', { class: 'ctl ui-scales' });
      for (const pct of [50, 75, 100, 125, 150, 175, 200]) {
        wrap.append(h('button', {
          class: 'btn' + (S.ui.scale === pct ? ' active' : ''),
          onclick: () => {
            S.ui.scale = pct;
            save();
            applyAll();
            renderTab();
          },
        }, pct + '%'));
      }
      return h('div', { class: 'row ui-scale-row' }, h('div', { class: 'lbl' }, h('div', { class: 't' }, 'UI scale'), h('div', { class: 'hint' }, 'Size of the menu and the on-screen boxes')), wrap);
    }

    if (r.type === 'uiVariant') {
      const wrap = h('div', { class: 'ctl' });
      for (const [id, name] of [['modern', 'UI 1 · Modern'], ['classic', 'UI 2 · Midnight']]) {
        wrap.append(h('button', {
          class: 'btn' + (S.ui.variant === id ? ' active' : ''),
          onclick: () => {
            setVariant(id);
            renderTab();
          },
        }, name));
      }
      return h('div', { class: 'row' }, h('div', { class: 'lbl' }, h('div', { class: 't' }, 'UI variant'), h('div', { class: 'hint' }, 'Same features, different look')), wrap);
    }

    if (r.type === 'emoteCatalogSearch') {
      const sInp = h('input', { type: 'search', placeholder: 'Search emote name (e.g. happy, angry, sunglasses, flag)…', value: emoteNet.search });
      const grid = h('div', { class: 'em-cat-grid' });
      ui.emCatGrid = grid;
      sInp.addEventListener('input', () => { emoteNet.search = sInp.value; renderEmoteCatalogGrid(grid); });
      const filters = [['all', 'All'], ['set', 'With Sound'], ['unset', 'No Sound']];
      const fRow = h('div', { class: 'em-filter-row' });
      const drawFilters = () => {
        fRow.replaceChildren(
          ...filters.map(([fid, lbl]) => h('button', {
            class: 'btn' + (emoteNet.filter === fid ? ' active' : ''),
            onclick: () => { emoteNet.filter = fid; drawFilters(); renderEmoteCatalogGrid(grid); },
          }, fid === 'set' ? `${lbl} (${emoteByKey.size})` : lbl)),
          h('button', {
            class: 'btn',
            style: 'margin-left:auto;',
            onclick: () => { scanEmoteCatalogFromDOM(false); renderEmoteCatalogGrid(grid); },
          }, '↻ Scan Loadout')
        );
      };
      drawFilters();
      renderEmoteCatalogGrid(grid);
      return h('div', { class: 'row', style: 'display:block;' },
        h('div', { class: 'em-search-bar' }, sInp),
        fRow,
        grid
      );
    }
    if (r.type === 'emoteRoomControl') {
      const team = S.emoteSfx.roomMode === 'room';
      const codeInput = h('input', {
        type: 'text',
        value: team ? S.emoteSfx.roomCode : '',
        placeholder: 'Team code',
        maxlength: 16,
        style: 'width:140px;text-transform:uppercase;',
      });
      const useTeam = (code) => {
        S.emoteSfx.roomMode = 'room';
        S.emoteSfx.roomCode = code;
        S.emoteSfx.syncOthers = true; // joining a team means you want to hear it
        save(); syncEmoteRelay(); renderTab();
      };
      const join = () => {
        const code = codeInput.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16);
        if (!code || code === 'LOBBY') return toast('Type the code your teammate gave you');
        useTeam(code);
        toast('Joined team ' + code);
      };
      codeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') join(); });
      const pick = (label, on, onclick) => h('button', { class: 'btn' + (on ? ' active' : ''), onclick }, label);
      const line = (...kids) => h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;' }, ...kids);
      ui.emoteStatus = h('span', { class: 'chip' }, 'Offline');
      setTimeout(refreshEmoteStatusUI, 0);
      return h('div', { class: 'row', style: 'display:block;' },
        h('div', { class: 'lbl' }, h('div', { class: 't' }, 'Who you hear')),
        line(
          pick('Everyone in my match', !team, () => { S.emoteSfx.roomMode = 'match'; save(); syncEmoteRelay(); renderTab(); }),
          pick('Only my team', team, () => useTeam(S.emoteSfx.roomCode && S.emoteSfx.roomCode !== 'LOBBY' ? S.emoteSfx.roomCode : newTeamCode()))
        ),
        team
          ? h('div', { class: 'hint', style: 'margin-top:8px;' }, `Your team code is ${S.emoteSfx.roomCode}. Send it to your teammates; they type it below and press Join.`)
          : h('div', { class: 'hint', style: 'margin-top:8px;' }, 'Have a code from a teammate? Type it and press Join.'),
        line(
          codeInput,
          pick('Join', false, join),
          pick('New code', false, () => useTeam(newTeamCode())),
          team ? pick('Copy code', false, () => navigator.clipboard?.writeText(S.emoteSfx.roomCode).then(() => toast('Code copied'), () => toast('Could not copy the code'))) : null
        ),
        line(
          ui.emoteStatus,
          pick('📡 Test Sync', false, () => {
            const mid = 'p_' + emoteNet.id + '_' + Date.now().toString(36);
            const sent = emotePublish({ t: 'ping', mid, senderId: emoteNet.id, name: getEmoteSenderName() });
            toast(sent ? '📡 Test ping sent' : 'Not connected yet. Is sharing switched on?');
          }),
          pick('Switch server', false, () => { disconnectEmoteRelay(); emoteNet.brokerIdx = (emoteNet.brokerIdx + 1) % CHESS_MQTT_BROKERS.length; syncEmoteRelay(); })
        )
      );
    }
    if (r.type === 'emoteSlotsEditor') {
      const wrap = h('div', { class: 'em-slot-list' });
      for (let i = 0; i < EMOTE_SLOT_COUNT; i++) {
        const m = EMOTE_SLOT_META[i], s = emoteSlots[i];
        const fi = h('input', { type: 'file', accept: 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.webm', style: 'display:none;' });
        fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (f) saveCustomEmoteSlotFile(i, f); fi.value = ''; });
        const meta = h('div', { class: 'em-slot-meta' + (s ? ' set' : ''), title: s ? s.name : '' },
          s ? `${s.name} · ${fmtBytes(s.size)} · ${s.synced ? 'Synced' : 'Local (>180 KB)'}` : 'No fallback sound');
        const actions = h('div', { class: 'em-slot-actions' },
          h('button', { class: 'btn active', onclick: () => fi.click() }, s ? 'Replace' : 'Upload'),
          h('button', { class: 'btn', disabled: !s, onclick: () => triggerEmoteSfx(i) }, '▶'),
          h('button', { class: 'btn danger', disabled: !s, onclick: () => clearCustomEmoteSlot(i) }, '×')
        );
        wrap.append(h('div', { class: 'em-slot-row' }, fi, h('span', { class: 'em-slot-key' }, `${m.short} ${m.name} (${m.hk})`), meta, actions));
      }
      return wrap;
    }

    if (r.type === 'killSoundManager') {
      const ksFile = h('input', { type: 'file', accept: 'audio/*,.mp3,.wav,.ogg,.m4a', style: 'display:none;' });
      ksFile.addEventListener('change', () => {
        const f = ksFile.files && ksFile.files[0];
        if (f) saveCustomKillSound(f);
        ksFile.value = '';
      });
      ui.ksStatus = h('div', { class: 'hint', style: 'margin-top:6px;' }, 'Checking custom audio…');
      const btns = h(
        'div',
        { style: 'display:flex;gap:6px;flex-wrap:wrap;' },
        h('button', { class: 'btn active', onclick: () => ksFile.click() }, '🎵 Upload Audio'),
        h('button', { class: 'btn', onclick: () => playKillSound(null, 0) }, '🔊 Test Sound'),
        h('button', {
          class: 'btn',
          onclick: () => {
            playKillSound(null, 0);
            setTimeout(() => playKillSound(null, 2), 260);
            setTimeout(() => playKillSound(null, 5), 520);
          },
        }, '🔥 Test Streak'),
        h('button', { class: 'btn danger', onclick: () => clearCustomKillSound() }, 'Remove Custom')
      );
      const box = h('div', { class: 'row', style: 'display:block;' }, ksFile, btns, ui.ksStatus);
      setTimeout(refreshKillSoundUI, 0);
      return box;
    }
    if (r.type === 'menuTitle') {
      const input = h('input', { type: 'text', value: S.visuals.titleText, maxlength: 24, placeholder: 'Your title', style: 'width:100%;' });
      input.addEventListener('input', () => {
        S.visuals.titleText = input.value;
        save();
        applyCss();
      });
      return h('div', { class: 'row', style: 'display:block;' }, input);
    }
    if (r.type === 'wallpaperManager') {
      const fileInput = h('input', {
        type: 'file',
        accept: 'image/*,video/mp4,video/webm,video/ogg',
        style: 'display:none;',
      });
      fileInput.addEventListener('change', () => {
        const f = fileInput.files && fileInput.files[0];
        if (f) saveLobbyWallpaperFile(f);
        fileInput.value = '';
      });
      ui.wpUrlInput = h('input', {
        type: 'text',
        placeholder: 'Or paste direct image / GIF / MP4 URL…',
        value: S.visuals.wallpaperUrl || '',
        style: 'flex:1;min-width:0;',
      });
      const applyUrl = () => {
        const clean = sanitizeWallpaperUrl(ui.wpUrlInput.value);
        if (!clean) {
          toast('Enter a valid https:// image or video URL');
          return;
        }
        const prev = wpState.objectUrl;
        wpState.objectUrl = '';
        wpState.mime = '';
        wpState.size = 0;
        S.visuals.wallpaperUrl = clean;
        S.visuals.wallpaperName = '';
        S.visuals.wallpaperMime = '';
        S.visuals.wallpaperEnabled = true;
        save();
        applyCss();
        syncLobbyWallpaper();
        refreshWallpaperManagerUI();
        if (prev) setTimeout(() => URL.revokeObjectURL(prev), 500);
        toast('Wallpaper URL applied!');
      };
      ui.wpUrlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') applyUrl(); });
      ui.wpStatus = h('div', { class: 'hint', style: 'margin-top:6px;' }, 'Loading wallpaper status…');
      ui.wpPreview = h('div', { style: 'display:none;height:110px;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,.12);margin-top:8px;background:#12101a;' });
      const topBtns = h(
        'div',
        { style: 'display:flex;gap:7px;flex-wrap:wrap;margin-bottom:7px;' },
        h('button', { class: 'btn active', onclick: () => fileInput.click() }, '🖼 Upload Image / GIF / Video'),
        h('button', { class: 'btn', onclick: applyUrl }, 'Apply URL'),
        h('button', { class: 'btn danger', onclick: () => clearLobbyWallpaper() }, 'Remove')
      );
      const box = h('div', { class: 'row', style: 'display:block;' }, fileInput, topBtns, h('div', { style: 'display:flex;gap:6px;' }, ui.wpUrlInput), ui.wpStatus, ui.wpPreview);
      setTimeout(refreshWallpaperManagerUI, 0);
      return box;
    }
    if (r.type === 'themePresets') {
      const wrap = h('div', { style: 'display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;' });
      for (const p of THEME_PRESETS) {
        const isCurrent = S.accent.toLowerCase() === p.accent.toLowerCase();
        const b = h('button', {
          class: 'btn' + (isCurrent ? ' active' : ''),
          style: `padding: 6px 11px; font-size: 12px; border-left: 3px solid ${p.accent};`,
          onclick: () => {
            S.accent = p.accent;
            S.visuals.hudGlow = p.glow;
            save();
            applyAll();
            renderTab();
            toast(`Applied "${p.name}" theme`);
          },
        }, p.name);
        wrap.append(b);
      }
      return wrap;
    }

    if (r.type === 'replayManager') {
      const wrap = h('div', {});
      const favCount = replay.list.filter((x) => x.favorite).length;
      const normCount = replay.list.length - favCount;

      const topActions = h(
        'div',
        { style: 'display:flex; gap:8px; margin-bottom:10px; align-items:center;' },
        h('button', { class: 'btn rbtn', onclick: () => ui.replayFileInput?.click() }, 'Import Replay (.svrep / .json / .har)'),
        h('button', {
          class: 'btn rbtn danger',
          onclick: () => {
            if (normCount > 0 && window.confirm(`Delete all ${normCount} non-favourite replays? (Favourites stay safe)`)) {
              clearNonFavoriteReplaysDB();
              renderTab();
              toast('Non-favourite replays cleared');
            } else if (normCount === 0) {
              toast('No non-favourite replays to clear');
            }
          },
        }, 'Clear Non-Favourites')
      );
      wrap.append(topActions);

      wrap.append(
        h('div', { class: 'note', style: 'padding-bottom:8px;' }, `Favourites: ${favCount} (unlimited) · Recent slots used: ${normCount} / ${S.replay.maxSaved} · Storage: ${fmtBytes(totalReplayBytes())}`)
      );

      const searchInput = h('input', {
        type: 'text',
        placeholder: 'Search replays by name, server, or weapon…',
        value: replay.search,
        style: 'width:100%;',
      });
      searchInput.addEventListener('input', () => {
        replay.search = searchInput.value;
        renderReplayListOnly(listWrap);
      });

      const pillsWrap = h('div', { class: 'replay-pills' });
      const filters = [
        ['all', 'All'],
        ['fav', 'Favourites'],
        ['win', 'Wins (#1)'],
        ['highkills', '5+ Kills'],
      ];
      filters.forEach(([fid, flabel]) => {
        const pb = h('button', {
          class: 'btn' + (replay.filter === fid ? ' active' : ''),
          onclick: () => {
            replay.filter = fid;
            pillsWrap.querySelectorAll('.btn').forEach((b, idx) => {
              b.classList.toggle('active', filters[idx][0] === fid);
            });
            renderReplayListOnly(listWrap);
          },
        }, flabel);
        pillsWrap.append(pb);
      });

      const sortSel = h('select', { style: 'margin-left:auto;' }, SORT_OPTIONS.map(([v, t]) => h('option', { value: v }, t)));
      sortSel.value = replay.sort;
      sortSel.addEventListener('change', () => {
        replay.sort = sortSel.value;
        renderReplayListOnly(listWrap);
      });
      pillsWrap.append(sortSel);

      const listWrap = h('div', {});
      wrap.append(h('div', { class: 'replay-filter-bar' }, searchInput, pillsWrap), listWrap);
      renderReplayListOnly(listWrap);

      wrap.append(h('div', { class: 'note' }, 'Hotkeys — Live: H (Bookmark) | Replay: F1-F6 (Speed), F7 (Pause / Restart when finished), Left/Right (-5s / +5s), [ and ] (Prev / Next pin), J (Cinema Mode).'));
      return wrap;
    }

    if (r.type === 'crosshairShare') {
      const input = h('input', {
        type: 'text',
        placeholder: 'Paste a Valorant or Danonane crosshair code…',
        style: 'width:100%; min-width:0; margin-bottom:7px;',
      });
      const status = h('div', { class: 'hint', style: 'margin-bottom:7px;' }, 'Valorant codes keep their lines, dot, outline and colour. Movement and firing spread are not animated.');
      const applyBtn = h('button', { class: 'btn', style: 'padding:6px 10px;' }, '📥 Apply Code');
      applyBtn.addEventListener('click', () => {
        const next = parseCrosshairCode(input.value);
        if (!next) {
          status.textContent = 'That code was not recognized.';
          toast('Invalid crosshair code');
          return;
        }
        S.crosshair = { ...S.crosshair, ...next, enabled: true };
        save();
        applyAll();
        toast('Crosshair imported');
        renderTab();
      });
      const copyBtn = h('button', { class: 'btn', style: 'padding:6px 10px;' }, '📋 Copy Current Code');
      copyBtn.addEventListener('click', async () => {
        const code = crosshairShareCode();
        input.value = code;
        status.textContent = (await copyText(code)) ? 'Copied. Paste this code anywhere to share it.' : 'Code placed in the box; copy it manually.';
      });
      const actions = h('div', { style: 'display:flex; gap:7px; flex-wrap:wrap;' }, applyBtn, copyBtn);
      return h('div', { class: 'row', style: 'display:block;' }, h('div', { class: 'lbl', style: 'margin-bottom:7px;' }, h('div', { class: 't' }, 'Crosshair codes'), h('div', { class: 'hint' }, 'Paste a Valorant crosshair code or a Danonane code copied from a friend.')), input, status, actions);
    }

    if (r.type === 'embeddedPlayer') {
      const track = getCurrentTrack();
      const thumbUrl = track && track.id ? `https://img.youtube.com/vi/${track.id}/mqdefault.jpg` : '';
      ui.tabMThumb = h('img', { class: 'music-tab-thumb', src: thumbUrl, style: `display: ${thumbUrl ? 'block' : 'none'};` });
      ui.tabMTitle = h('div', { class: 'music-tab-title' }, track ? track.title : 'No Track Selected');
      ui.tabMAuthor = h('div', { class: 'music-tab-author' }, track ? track.author : 'Add a song below');

      const meta = h('div', { class: 'music-tab-meta' }, ui.tabMTitle, ui.tabMAuthor);
      const topCard = h('div', { class: 'music-tab-card' }, ui.tabMThumb, meta);
      ui.visualizerCanvas = h('canvas', { class: 'pl-visualizer' });

      ui.tabMSeek = h('input', { type: 'range', style: 'flex:1; accent-color: var(--accent);', min: 0, max: 100, value: 0 });
      ui.tabMSeek.addEventListener('input', () => { ui.mSeekDragging = true; });
      ui.tabMSeek.addEventListener('change', () => {
        ui.mSeekDragging = false;
        if (music.player && music.ready) music.player.seekTo(Number(ui.tabMSeek.value), true);
      });
      ui.tabMTime = h('div', { style: 'font-size:11px; min-width:70px; text-align:right;' }, '00:00 / 00:00');
      const seekRow = h('div', { style: 'display:flex; align-items:center; gap:8px; margin-bottom:8px;' }, ui.tabMSeek, ui.tabMTime);

      const prevBtn = setLabel(h('button', { class: 'btn', title: 'Previous' }), 'prev');
      prevBtn.addEventListener('click', () => prevTrack());

      ui.tabMPlayBtn = setLabel(h('button', { class: 'btn', style: 'padding: 6px 16px;' }), music.playing ? 'pause' : 'play', music.playing ? 'Pause' : 'Play');
      ui.tabMPlayBtn.addEventListener('click', () => togglePlayPause());

      const nextBtn = setLabel(h('button', { class: 'btn', title: 'Next' }), 'next');
      nextBtn.addEventListener('click', () => nextTrack());

      ui.tabMLoopBtn = setLabel(h('button', { class: 'btn' + (S.music.loop ? ' active' : '') }), 'loop', 'Loop');
      ui.tabMLoopBtn.addEventListener('click', () => {
        S.music.loop = !S.music.loop;
        ui.tabMLoopBtn.classList.toggle('active', S.music.loop);
        save();
      });

      const videoBtn = setLabel(h('button', { class: 'btn' }), 'video', 'Video');
      videoBtn.addEventListener('click', () => {
        S.music.showVideo = !S.music.showVideo;
        updateMusicUI();
        save();
      });

      const ctrls = h('div', { style: 'display:flex; align-items:center; justify-content:center; gap:8px; margin-bottom:12px;' }, prevBtn, ui.tabMPlayBtn, nextBtn, ui.tabMLoopBtn, videoBtn);

      const clientInput = h('input', { type: 'text', placeholder: 'Paste YouTube link or Video ID…', style: 'flex:1;' });
      const addBtn = setLabel(h('button', { class: 'btn', style: 'padding: 6px 12px;' }), 'plus', 'Add');
      addBtn.addEventListener('click', () => {
        if (clientInput.value) {
          addTrackToActivePlaylist(clientInput.value, false);
          clientInput.value = '';
        }
      });
      const playNowBtn = setLabel(h('button', { class: 'btn', style: 'padding: 6px 12px;' }), 'play', 'Play now');
      playNowBtn.addEventListener('click', () => {
        if (clientInput.value) {
          addTrackToActivePlaylist(clientInput.value, true);
          clientInput.value = '';
        }
      });
      const inputRow = h('div', { style: 'display:flex; gap:6px; margin-bottom:12px;' }, clientInput, addBtn, playNowBtn);

      ui.musicSearchInput = h('input', { type: 'search', placeholder: 'Search YouTube music…', autocomplete: 'off', style: 'flex:1; min-width:0;' });
      ui.musicSearchPlaylist = h('select', { style: 'min-width:130px;' });
      refreshMusicSearchPlaylists();
      ui.musicSearchStatus = h('div', { class: 'hint', style: 'margin:6px 0;' }, 'Search results stay inside the client. Choose a playlist before pressing Add.');
      ui.musicSearchResults = h('div', { style: 'max-height:260px; overflow-y:auto;' });
      const searchBtn = setLabel(h('button', { class: 'btn', style: 'padding:6px 10px;' }), 'search', 'Search');
      searchBtn.addEventListener('click', () => searchMusic(ui.musicSearchInput.value));
      ui.musicSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') searchBtn.click();
      });
      const searchRow = h('div', { style: 'display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;' }, ui.musicSearchInput, ui.musicSearchPlaylist, searchBtn);
      const searchBox = h('div', { style: 'padding:9px 10px; margin-top:8px; border-radius:8px; background:rgba(0,0,0,.22);' }, h('div', { style: 'font-size:12px;font-weight:700;margin-bottom:2px;' }, 'Search music'), searchRow, ui.musicSearchStatus, ui.musicSearchResults);

      const tapHint = h('div', { class: 'hint' });
      const tapRow = h('div', { class: 'row viz-tap' }, h('div', { class: 'lbl' }, h('div', { class: 't' }, 'React to the real song'), tapHint));
      ui.vizStatus = () => {
        tapHint.textContent = soundStatus();
      };
      ui.vizStatus();
      const styleButtons = [['waves', 'Waves'], ['bars', 'Bars'], ['line', 'Line']].map(([id, label]) => {
        const btn = h('button', { class: 'btn' + (S.music.vizStyle === id ? ' active' : '') }, label);
        btn.addEventListener('click', () => {
          S.music.vizStyle = id;
          styleButtons.forEach((other) => other.classList.toggle('active', other === btn));
          save();
        });
        return btn;
      });
      const styleRow = h('div', { style: 'display:flex; align-items:center; justify-content:center; gap:8px; margin:8px 0;' }, h('span', { class: 'hint' }, 'Style'), ...styleButtons);

      return h('div', {}, topCard, ui.visualizerCanvas, styleRow, tapRow, seekRow, ctrls, inputRow, searchBox);
    }

    if (r.type === 'advancedTelemetry') {
      ui.debugGrid = h('div', { class: 'debug-grid' });
      renderTelemetry();
      return ui.debugGrid;
    }

    if (r.type === 'debugTerminal') {
      ui.debugLogEl = h('div', { class: 'debug-term' });
      ui.debugCountEl = h('div', { class: 'hint debug-count' });

      const levelBtns = DEBUG_LEVELS.map((lv) => {
        const b = h('button', { class: 'btn' + (debugView.levels[lv] ? ' active' : ''), title: `Show or hide ${lv} lines` }, lv);
        b.addEventListener('click', () => { debugView.levels[lv] = !debugView.levels[lv]; b.classList.toggle('active', debugView.levels[lv]); renderDebugLog(); });
        return b;
      });
      const srcSel = h('select', {}, DEBUG_SOURCES.map(([v, t]) => h('option', { value: v }, t)));
      srcSel.value = debugView.src;
      srcSel.addEventListener('change', () => { debugView.src = srcSel.value; renderDebugLog(); });
      const search = h('input', { type: 'search', placeholder: 'Filter log lines…', value: debugView.query, style: 'flex:1 1 120px; min-width:100px;' });
      search.addEventListener('input', () => { debugView.query = search.value.trim().toLowerCase(); renderDebugLog(); });

      const pauseBtn = h('button', { class: 'btn' + (debugView.paused ? ' active' : ''), title: 'Freeze the view so you can read it; lines keep being recorded' }, debugView.paused ? '▶ Resume' : '⏸ Pause');
      pauseBtn.addEventListener('click', () => {
        debugView.paused = !debugView.paused;
        pauseBtn.classList.toggle('active', debugView.paused);
        pauseBtn.textContent = debugView.paused ? '▶ Resume' : '⏸ Pause';
        if (!debugView.paused) renderDebugLog();
      });
      const followBtn = h('button', { class: 'btn' + (debugView.follow ? ' active' : ''), title: 'Keep scrolled to the newest line' }, '⤓ Follow');
      followBtn.addEventListener('click', () => {
        debugView.follow = !debugView.follow;
        followBtn.classList.toggle('active', debugView.follow);
        if (debugView.follow) ui.debugLogEl.scrollTop = ui.debugLogEl.scrollHeight;
      });
      // Scrolling up stops following; scrolling back to the bottom resumes it.
      ui.debugLogEl.addEventListener('scroll', () => {
        const el = ui.debugLogEl;
        const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        if (atBottom !== debugView.follow) { debugView.follow = atBottom; followBtn.classList.toggle('active', atBottom); }
      }, { passive: true });

      const visibleText = () => getVisibleDebugEntries().map((e) => stripUrlQuery(formatDebugEntry(e))).join('\n');
      const copyBtn = h('button', { class: 'btn', title: 'Copy the lines currently shown' }, 'Copy shown');
      copyBtn.addEventListener('click', async () => {
        const text = visibleText();
        if (!text) { toast('No log lines to copy'); return; }
        if (await copyText(text)) toast('Log lines copied');
        else window.prompt('Copy log lines:', text);
      });
      const saveBtn = h('button', { class: 'btn', title: 'Download the lines currently shown as a .txt file' }, 'Save .txt');
      saveBtn.addEventListener('click', () => {
        const text = visibleText();
        if (!text) { toast('No log lines to save'); return; }
        const url = URL.createObjectURL(new Blob([text + '\n'], { type: 'text/plain' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `danonane-log-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      });
      const clearBtn = h('button', { class: 'btn danger' }, 'Clear');
      clearBtn.addEventListener('click', () => { clearDebugLogs(); toast('Debug logs cleared'); });

      setTimeout(() => { renderDebugLog(); if (ui.debugLogEl) ui.debugLogEl.scrollTop = ui.debugLogEl.scrollHeight; }, 0);
      return h('div', { class: 'debug-console' },
        h('div', { class: 'debug-toolbar' }, levelBtns, srcSel, search),
        h('div', { class: 'debug-toolbar' }, pauseBtn, followBtn, copyBtn, saveBtn, clearBtn),
        ui.debugLogEl,
        ui.debugCountEl,
        h('div', { class: 'hint' }, 'Lines from the game console are shown as-is, so check them before you share them. Copy diagnostics leaves them out.')
      );
    }
    if (r.type === 'debugOverview') {
      ui.debugOverview = h('div', { class: 'debug-overview' });
      renderDebugOverview();
      return ui.debugOverview;
    }
    if (r.type === 'debugActivity') {
      ui.debugActivity = h('div', { class: 'debug-activity' });
      renderDebugActivity();
      return ui.debugActivity;
    }

    const label = h(
      'div',
      { class: 'lbl' },
      h('div', { class: 't' }, r.label),
      r.hint ? h('div', { class: 'hint' }, r.hint) : null
    );

    switch (r.type) {
      case 'toggle': {
        const input = h('input', { type: 'checkbox' });
        input.checked = !!getPath(S, r.path);
        input.addEventListener('change', () => {
          commit(r.path, input.checked);
        });
        return h('label', { class: 'row' }, label, h('span', { class: 'switch' }, input, h('i')));
      }
      case 'slider': {
        const val = h('span', { class: 'val' });
        const input = h('input', { type: 'range', min: r.min, max: r.max, step: r.step || 1 });
        input.value = getPath(S, r.path);
        const show = () => (val.textContent = input.value + (r.unit || ''));
        show();
        paintRange(input);
        input.addEventListener('input', () => {
          show();
          commit(r.path, Number(input.value));
          if (r.path === 'music.volume' && music.player && music.ready) {
            music.player.setVolume(Number(input.value));
          }
        });
        return h('div', { class: 'row' }, label, h('span', { class: 'ctl' }, input, val));
      }
      case 'color': {
        const input = h('input', { type: 'color' });
        input.value = getPath(S, r.path);
        input.addEventListener('input', () => commit(r.path, input.value));
        return h('div', { class: 'row' }, label, input);
      }
      case 'select': {
        const sel = h('select', {}, r.options.map(([v, t]) => h('option', { value: v }, t)));
        sel.value = getPath(S, r.path);
        sel.addEventListener('change', () => commit(r.path, sel.value));
        return h('div', { class: 'row' }, label, sel);
      }
      case 'key': {
        const btn = h('button', { class: 'btn' }, keyName(S.menuKey));
        btn.addEventListener('click', () => {
          btn.textContent = 'Press any key…';
          rebinding = true;
          const onKey = (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            window.removeEventListener('keydown', onKey, true);
            rebinding = false;
            if (e.code !== 'Escape') {
              S.menuKey = e.code;
              save();
              toast('Menu shortcut set to ' + keyName(S.menuKey));
            }
            btn.textContent = keyName(S.menuKey);
          };
          window.addEventListener('keydown', onKey, true);
        });
        return h('div', { class: 'row' }, label, btn);
      }
      case 'buttons': {
        const wrap = h('div', { class: 'ctl' });
        for (const b of r.buttons) {
          wrap.append(h('button', { class: 'btn' + (b.danger ? ' danger' : ''), onclick: b.run }, b.text));
        }
        return h('div', { class: 'row' }, label, wrap);
      }
    }
    return h('div');
  }

  function renderTelemetry() {
    if (!ui.debugGrid) return;
    const text = (sel) => document.querySelector(sel)?.textContent || '';
    const alive = text('#ui-players-alive') || text('#ui-alive-counter') || text('.ui-players-alive');
    const ms = (v) => (v ? v + ' ms' : '--');
    const ago = (t) => fmtShortDuration(Date.now() - t) + ' ago';
    const wpSrc = getWallpaperSource();
    const topTypes = [...emoteNet.outCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, n]) => `#${t} ×${n}`).join('  ');
    const mem = performance && performance.memory ? performance.memory.usedJSHeapSize : 0;
    const card = (title, status, tone, lines) =>
      h(
        'div',
        { class: 'debug-box' },
        h('div', { class: 'debug-head' }, h('span', {}, title), status ? h('span', { class: 'chip ' + tone }, status) : null),
        lines.map(([k, v]) => h('div', { class: 'debug-kv' }, h('span', {}, k), h('b', { title: String(v) }, String(v))))
      );
    ui.debugGrid.replaceChildren(
      card('Network', replay.active ? 'Replay' : net.gameWs ? 'In match' : 'Lobby', replay.active || net.gameWs ? 'on' : '', [
        ['Ping', net.ping != null ? net.ping + ' ms' : 'Probing'],
        ['Jitter', net.maxPing > net.minPing ? net.maxPing - net.minPing + ' ms' : '0 ms'],
        ['Min / Max', `${net.minPing === 9999 ? 0 : net.minPing} / ${net.maxPing} ms`],
      ]),
      card('Match', net.gameWs ? 'Live' : 'Idle', net.gameWs ? 'on' : '', [
        ['Alive', alive || '--'],
        ['Kills', text('#ui-kill-counter') || '0'],
        ['Time', net.matchStart ? fmtTime((performance.now() - net.matchStart) / 1000) : '--:--'],
      ]),
      card('Weapons', '', '', [
        ['Slot 1', text('#ui-weapon-id-1 .ui-weapon-name') || 'None'],
        ['Slot 2', text('#ui-weapon-id-2 .ui-weapon-name') || 'None'],
      ]),
      card('Replay engine', replay.recording ? 'Recording' : 'Idle', replay.recording ? 'on' : '', [
        ['Saved', replay.list.length],
        ['Favourites', replay.list.filter((x) => x.favorite).length],
        ['Packets', replay.recording ? replay.recording.packets.length : 0],
      ]),
      card('Regional ping', '', '', [
        ['Europe', ms(net.regionPings.eu)],
        ['North America', ms(net.regionPings.na)],
        ['Russia', ms(net.regionPings.ru)],
        ['Asia', ms(net.regionPings.asia)],
      ]),
      card('Music engine', music.ready ? 'Ready' : 'Starting', music.ready ? 'on' : '', [
        ['Tracks', getActivePlaylist().tracks.length],
        ['Loop', S.music.loop ? 'On' : 'Off'],
        ['Volume', S.music.volume + '%'],
      ]),
      card('Emote sounds', S.emoteSfx.enabled ? 'On' : 'Off', S.emoteSfx.enabled ? 'on' : '', [
        ['Built-in emote table', `${builtinEmoteById.size} emotes · ${isEmoteTableTrusted() ? 'in use' : 'switched off'}`],
        ['Table vs wheel', `${emoteNet.tableMatches} match · ${emoteNet.tableMismatches} differ`],
        ['Extra ids learned', emoteNet.idToKey.size],
        ['Emotes sent', `${emoteNet.emoteCount}${emoteNet.lastEmoteAt ? ' · ' + ago(emoteNet.lastEmoteAt) : ''}`],
        ['Pings ignored', `${emoteNet.pingCount}${emoteNet.lastPingAt ? ' · ' + ago(emoteNet.lastPingAt) : ''}`],
        ['Sync channel', emoteNet.status],
      ]),
      card('Lobby wallpaper', wpState.lastActive ? 'Showing' : S.visuals.wallpaperEnabled ? 'Hidden' : 'Off', wpState.lastActive ? 'on' : '', [
        ['Why', wpState.reason || '--'],
        ['Media', wpSrc.src ? (wpSrc.isVideo ? 'Video' : 'Image') : 'None'],
        ['Page', location.pathname || '/'],
      ]),
      card('Game packets sent', net.gameWs ? 'Live' : 'Idle', net.gameWs ? 'on' : '', [
        ['Total this session', emoteNet.outTotal],
        ['Busiest types', topTypes || '--'],
        ['Types seen', emoteNet.seenOutTypes.size],
      ]),
      card('Client', 'v' + VERSION, '', [
        ['Running for', fmtTime((Date.now() - debugStats.startedAt) / 1000)],
        ['Log buffer', `${debugEntries.length} / ${DEBUG_MAX_ENTRIES}`],
        ['Browser memory', mem ? fmtBytes(mem) : 'Not exposed'],
      ])
    );
  }

  function getDebugChecks() {
    const healthHook = document.querySelector('#ui-health-actual, #ui-health-container, #ui-health');
    const killHook = document.querySelector('#ui-kill-counter, .js-ui-kills, .ui-kill-counter');
    const storageOk = typeof indexedDB !== 'undefined';
    const pingKnown = net.ping != null || Object.keys(net.regionPings).length > 0;
    return [
      replay.active
        ? ['Replay playback', 'PLAYING', 'on', 'The fake replay socket is streaming recorded server packets into the game client.']
        : replay.recording
          ? ['Replay recorder', 'CAPTURING', 'on', `Recording ${replay.recording.packets.length} packets. It will save when the game socket closes.`]
          : !S.replay.autoRecord
            ? ['Replay recorder', 'OFF', 'warn', 'Auto-record is disabled. Enable it in the Replay tab before starting a match.']
            : ['Replay recorder', 'WAITING', 'warn', 'No live game socket is open. Start a match and recording will begin automatically.'],
      net.gameWs
        ? ['Game connection', 'CONNECTED', 'on', `Connected to ${net.gameUrl || 'the selected game server'}.`]
        : ['Game connection', 'IDLE', 'warn', 'There is no game socket right now. This is normal while you are in the lobby.'],
      storageOk
        ? ['Replay storage', 'AVAILABLE', 'on', `${replay.list.length} saved replay${replay.list.length === 1 ? '' : 's'} loaded from IndexedDB.`]
        : ['Replay storage', 'UNAVAILABLE', 'error', 'This browser does not expose IndexedDB, so replays cannot be saved locally.'],
      net.gameWs && !healthHook
        ? ['Health hook', 'MISSING', 'error', 'The game health element was not found. The game may have changed its UI selectors, so HP HUD values may not update.']
        : ['Game UI hooks', healthHook || killHook ? 'FOUND' : 'WAITING', healthHook || killHook ? 'on' : 'warn', healthHook || killHook ? 'The expected health/kill elements are available.' : 'The lobby does not expose in-game HUD elements yet.'],
      net.gameWs && !pingKnown
        ? ['Network ping', 'WAITING', 'warn', 'The match socket has not produced a ping sample yet. Wait a moment or try another region.']
        : net.ping != null && net.ping >= 150
          ? ['Network ping', 'HIGH', 'error', `Current ping is ${net.ping} ms. Replay recording is unaffected, but live gameplay may feel delayed.`]
          : ['Network ping', net.ping != null ? 'OK' : 'IDLE', net.ping != null ? 'on' : 'warn', net.ping != null ? `Current ping is ${net.ping} ms.` : 'No active ping sample is available in the lobby.'],
    ];
  }

  function renderDebugOverview() {
    if (!ui.debugOverview) return;
    ui.debugOverview.replaceChildren(
      ...getDebugChecks().map(([title, status, tone, explanation]) =>
        h('div', { class: 'debug-explain' },
          h('div', { class: 'debug-explain-head' }, h('b', {}, title), h('span', { class: 'chip ' + tone }, status)),
          h('div', { class: 'debug-explain-text' }, explanation)
        )
      )
    );
  }

  function renderDebugActivity() {
    if (!ui.debugActivity) return;
    const lines = [];
    if (replay.active) {
      const total = replay.activeData?.durationMs || 0;
      lines.push(`Replay is ${replay.seeking ? 'seeking' : replay.finished ? 'finished' : replay.paused ? 'paused' : 'playing'} at ${fmtShortDuration(replay.virtualTimeMs)} / ${fmtShortDuration(total)}.`);
    } else if (replay.recording) {
      lines.push(`Recording live match data: ${replay.recording.packets.length} packets, ${fmtShortDuration(replay.recording.durationMs)} elapsed.`);
    } else if (net.gameWs) {
      lines.push(`Connected to ${net.gameUrl || 'the game server'}; replay recording is ${S.replay.autoRecord ? 'armed' : 'disabled'}.`);
    } else {
      lines.push('Client is idle in the lobby. Start a match to activate game-only hooks.');
    }
    if (replay.recording?.pendingPackets) lines.push(`${replay.recording.pendingPackets} packet conversion${replay.recording.pendingPackets === 1 ? '' : 's'} still pending.`);
    if (net.ping != null) lines.push(`Network sample: ${net.ping} ms ping${net.maxPing > net.minPing ? `, ${net.maxPing - net.minPing} ms jitter range` : ''}.`);
    if (music.playing) lines.push(`Music is playing: ${getCurrentTrack()?.title || 'current track'}.`);
    const lastClientLog = [...debugEntries].reverse().find((e) => e.src !== 'console');
    if (lastClientLog) lines.push(`Latest log: ${lastClientLog.msg}`);
    if (emoteNet.lastPingAt || emoteNet.lastEmoteAt) {
      lines.push(`Last in-game action: ${emoteNet.lastPingAt > emoteNet.lastEmoteAt ? 'a team ping (ignored by emote sounds)' : 'an emote'}.`);
    }

    ui.debugActivity.replaceChildren(
      ...lines.map((line, i) => h('div', { class: 'debug-activity-line' }, h('span', { class: 'debug-activity-dot ' + (i === 0 ? 'on' : '') }), line))
    );
  }

  function getFilteredReplays() {
    let displayList = [...replay.list];
    if (replay.fileReplay && !displayList.some((x) => x.id === replay.fileReplay.id)) {
      displayList.unshift(replay.fileReplay);
    }

    const q = (replay.search || '').trim().toLowerCase();
    const filtered = displayList.filter((rec) => {
      if (replay.filter === 'fav' && !rec.favorite) return false;
      if (replay.filter === 'win' && (!rec.meta || rec.meta.placement !== '#1')) return false;
      if (replay.filter === 'highkills' && (!rec.meta || (rec.meta.kills || 0) < 5)) return false;
      if (q) {
        const hay = [
          rec.name || '',
          rec.host || '',
          ...(rec.meta?.weapons || []),
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const sorted = filtered.slice();
    if (replay.sort === 'oldest') sorted.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    else if (replay.sort === 'longest') sorted.sort((a, b) => (b.durationMs || 0) - (a.durationMs || 0));
    else if (replay.sort === 'kills') sorted.sort((a, b) => ((b.meta && b.meta.kills) || 0) - ((a.meta && a.meta.kills) || 0));
    return sorted;
  }

  function renderReplayListOnly(container) {
    container.textContent = '';
    const displayList = getFilteredReplays();

    if (!displayList.length) {
      container.append(h('div', { class: 'note' }, 'No matching replays found.'));
      return;
    }

    displayList.forEach((rec) => {
      const m = rec.meta || {};
      const metaBits = [];
      if (m.kills > 0) metaBits.push(`${m.kills} Kills`);
      if (m.placement) metaBits.push(m.placement);
      if (m.weapons && m.weapons.length) metaBits.push(m.weapons.join(' + '));
      metaBits.push(`${fmtBytes(replayBytes(rec))}`);
      metaBits.push(new Date(rec.createdAt).toLocaleString());

      const replayTitle = rec.name || `Match replay · ${m.kills || 0} kills · ${fmtShortDuration(rec.durationMs)}`;
      if (rec.favorite) metaBits.unshift('★ Favourite');
      const info = h(
        'div',
        { class: 'lbl' },
        h('div', { class: 't replay-card-title' }, replayTitle),
        h('div', { class: 'hint' }, metaBits.join(' · '))
      );
      const btns = h(
        'div',
        { class: 'ctl replay-card-actions', style: 'gap:6px;' },
        h('button', {
          class: 'btn rbtn primary',
          onclick: (e) => {
            e.stopPropagation();
            setMenu(false);
            if (rec === replay.fileReplay) replay.mode = 'file';
            else { replay.mode = 'recent'; replay.selectedId = rec.id; }
            refreshReplayUI();
            setTimeout(() => triggerWatchReplay(rec), 60);
          },
        }, 'Watch'),
        h('button', {
          class: 'btn rbtn',
          title: 'Open Map Timelapse & Weapon Breakdown from this replay',
          onclick: (e) => {
            e.stopPropagation();
            const sum = extractMatchSummaryFromPackets(rec.packets, rec.meta, rec.createdAt, rec.durationMs);
            if (!sum || !sum.trail.length) {
              toast('No map/trail packets found in this replay');
              return;
            }
            openMatchSummaryModal(sum);
          },
        }, '🗺️ Map'),
        h('button', {
          class: 'btn rbtn star' + (rec.favorite ? ' fav-on' : ''),
          title: rec.favorite ? 'Unfavourite' : 'Favourite (Never auto-deleted)',
          onclick: (e) => { e.stopPropagation(); toggleReplayFavorite(rec); },
        }, rec.favorite ? '★' : '☆'),
        h('button', { class: 'btn rbtn', title: 'Rename Replay', onclick: (e) => { e.stopPropagation(); renameReplay(rec); } }, 'Rename'),
        h('button', { class: 'btn rbtn', title: 'Download .svrep', onclick: (e) => { e.stopPropagation(); downloadReplayFile(rec); } }, 'Save'),
        h('button', {
          class: 'btn rbtn danger',
          title: 'Delete Replay',
          onclick: async (e) => {
            e.stopPropagation();
            if (rec === replay.fileReplay) {
              replay.fileReplay = null;
              replay.mode = 'record';
              refreshReplayUI();
            } else {
              await deleteReplayFromDB(rec.id);
            }
            renderTab();
          },
        }, 'Delete')
      );
      info.classList.add('replay-card-info');
      container.append(h('div', { class: 'row replay-card' }, info, btns));
    });
  }

  let renderedTab = null;
  function renderTab() {
    const tab = TABS.find((t) => t.id === activeTab) || TABS[0];
    const changed = renderedTab !== tab.id;
    const scroll = changed ? 0 : ui.content.scrollTop;
    renderedTab = tab.id;
    if (ui.win) ui.win.classList.toggle('chess-mode', tab.id === 'chess');
    if (ui.tabBtns.chess) ui.tabBtns.chess.hidden = !S.chess.unlocked;
    ui.title.textContent = tab.id === 'chess' ? 'GRANDMASTER LOUNGE' : tab.name.toUpperCase();
    ui.content.textContent = '';
    ui.previewImg = null;
    ui.debugGrid = null;
    ui.debugLogEl = null;
    ui.debugCountEl = null;
    ui.debugOverview = null;
    ui.debugActivity = null;
    for (const r of tab.rows) ui.content.append(buildRow(r));
    ui.content.querySelectorAll('input[type=range]').forEach(paintRange);
    for (const [id, btn] of Object.entries(ui.tabBtns)) btn.classList.toggle('active', id === activeTab);
    ui.content.scrollTop = scroll;
    ui.content.classList.remove('enter');
    ui.title.classList.remove('enter');
    if (changed) {
      [...ui.content.children].forEach((el, i) => el.style.setProperty('--i', Math.min(i, 10)));
      void ui.content.offsetWidth; // restart the animation
      ui.content.classList.add('enter');
      ui.title.classList.add('enter');
      if (tab.id === 'music') {
        music.uiCache = Object.create(null);
        if (getCurrentTrack()) loadYouTubeIframeAPI();
        updateMusicUI();
      }
    }
  }

  function updatePreview() {
    if (ui.previewImg) ui.previewImg.src = crosshairURI(S.crosshair);
  }

