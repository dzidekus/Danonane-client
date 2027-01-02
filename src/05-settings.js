  /* Region Mapping & Weapon Calibers (Guns Only) */
  const REGION_SERVERS = {
    eu: 'wss://eur.mathsiscoolfun.com:8001/ptc',
    na: 'wss://usr.mathsiscoolfun.com:8001/ptc',
    ru: 'wss://russia.mathsiscoolfun.com:8001/ptc',
    asia: 'wss://asr.mathsiscoolfun.com:8001/ptc',
    sa: 'wss://sa.mathsiscoolfun.com:8001/ptc',
  };

  const WEAPON_COLORS = {
    // 9mm (Amber Yellow)
    'MP5': '#FFAE00', 'MAC-10': '#FFAE00', 'UMP9': '#FFAE00', 'Vector': '#FFAE00',
    'CZ-3A1': '#FFAE00', 'VSS': '#FFAE00', 'M9': '#FFAE00', 'Dual M9': '#FFAE00',
    'M93R': '#FFAE00', 'Dual M93R': '#FFAE00', 'G18C': '#FFAE00', 'Dual G18C': '#FFAE00',
    'P30L': '#FFAE00', 'Dual P30L': '#FFAE00',

    // 5.56mm (Forest Green)
    'FAMAS': '#039E00', 'M416': '#039E00', 'M4A1-S': '#039E00', 'Mk 12 SPR': '#039E00',
    'L86A2': '#039E00', 'M249': '#039E00', 'QBB-97': '#039E00', 'Scout Elite': '#039E00',
    'IMD-2': '#039E00',

    // 7.62mm (Cobalt Blue)
    'AK-47': '#0066FF', 'SCAR-H': '#0066FF', 'AN-94': '#0066FF', 'Groza': '#0066FF',
    'Groza-S': '#0066FF', 'DP-28': '#0066FF', 'BAR M1918': '#0066FF', 'PKP Pecheneg': '#0066FF',
    'BLR 81': '#0066FF', 'Mosin-Nagant': '#0066FF', 'SV-98': '#0066FF', 'M39 EMR': '#0066FF',
    'SVD-63': '#0066FF', 'M1 Garand': '#0066FF', 'OT-38': '#0066FF', 'Dual OT-38': '#0066FF',
    'OTs-38': '#0066FF', 'Dual OTs-38': '#0066FF',

    // 12 Gauge (Crimson Red)
    'M870': '#FF0000', 'M1100': '#FF0000', 'MP220': '#FF0000', 'Saiga-12': '#FF0000',
    'SPAS-12': '#FF0000', 'SPAS-16': '#FF0000', 'M1014': '#FF0000', 'USAS-12': '#FF0000',
    'Super 90': '#FF0000',

    // .45 ACP (Purple)
    'Model 94': '#9D00FF', 'Mk45G': '#9D00FF', 'Peacemaker': '#9D00FF',
    'Dual Peacemaker': '#9D00FF', 'M1911': '#9D00FF', 'Dual M1911': '#9D00FF',
    'M1A1': '#9D00FF',

    // .308 Subsonic (Cyan)
    'AWM-S': '#00FFFF', 'SCAR-SSR': '#00FFFF',

    // .50 AE / Heavy (Silver)
    'DEagle 50': '#888888', 'Dual DEagle 50': '#888888', 'Barrett M107': '#888888',
    'S&W 500': '#888888', 'ASh-12': '#888888',

    // Specials
    'Flare Gun': '#FF5500', 'Potato Cannon': '#A56A2B', 'Potato SMG': '#A56A2B',
    'PMG-134': '#A56A2B', 'Rainbow Blaster': '#FF00FF'
  };

  /* Settings & Storage */
  const DEFAULTS = {
    midnightColor: true,
    menuKey: 'ShiftRight',
    accent: '#4f7cff',
    hud: {
      fps: true,
      ping: true,
      matchTimer: true,
      clock: false,
      onlyInGame: false,
      hpNumber: true,
      hpOffsetY: 16,
      adrenalineNumber: true,
      spectatorCard: true,
      barTextSize: 18,
      lowHpAlert: true,
      scale: 100,
      statsVertical: true,
      statsSize: 100,
      pingBars: true,
      opacity: 100,
      keystrokes: false,
      cps: true,
      musicHud: false,
      emoteHud: false,
      liveFeed: false,
    },
    pos: {
      stats: { x: 14, y: 14 },
      keys: { x: 14, y: 170 },
      musicHud: { x: 14, y: 310 },
      musicVideo: { x: 20, y: 20 },
      playlistModal: { x: 380, y: 100 },
      replayHud: { x: 14, y: 420 },
      specCard: { x: 14, y: 530 },
      emoteHud: { x: 14, y: 630 },
      liveFeed: { x: 14, y: 685 },
    },
    visuals: {
      hudGlow: false,
      themeLobbyButtons: false,
      killSound: false,
      killSoundType: 'ding',
      killSoundVolume: 60,
      wallpaperEnabled: true,
      wallpaperBlur: 0,
      wallpaperDim: 25,
      wallpaperOpacity: 100,
      wallpaperFit: 'cover',
      wallpaperUrl: '',
      wallpaperName: '',
      wallpaperMime: '',
      customTitle: true, // replace the SURVEV.IO logo on the main menu with the player's own text
      titleText: 'DANONANE CLIENT',
      particlesEnabled: false,
      particlesStyle: 'sakura',
      particlesUseAccent: false,
      particlesColor: '#ffb7d5',
      particlesOpacity: 75,
      particlesCount: 55,
      particlesSpeed: 100,
      particlesSize: 100,
      particlesGlow: true,
      particlesOnlyLobby: true,
      particlesDualColor: false,
      particlesSecondaryColor: '#7c5cff',
      particlesRainbow: false,
      particlesWind: 0,
      particlesDirection: 'default',
      particlesGlowStrength: 8,
      particlesMouseReact: 'none',
      particlesBlendMode: 'normal',
      particlesBlur: 0,
      killSoundPitch: 100,
      killSoundStreak: true,
      killSoundName: '',
    },
    crosshair: {
      enabled: false,
      style: 'cross',
      color: '#ffffff',
      outlineColor: '#000000',
      size: 24,
      thickness: 2,
      gap: 5,
    innerEnabled: true,
    innerLength: 7,
    innerVerticalLength: 7,
    innerThickness: 2,
    innerOffset: 5,
    innerOpacity: 1,
    outerEnabled: false,
    outerLength: 7,
    outerVerticalLength: 7,
    outerThickness: 2,
    outerOffset: 12,
    outerOpacity: 1,
    outlineWidth: 2.5,
    outlineOpacity: 1,
      dot: false,
      dotSize: 3,
    dotOpacity: 1,
      outline: true,
    },
    music: {
      playlists: [
        {
          id: 'pl_default',
          name: 'My Playlist',
          tracks: [],
        },
      ],
      activePlaylistId: 'pl_default',
      currentTrackIndex: 0,
      volume: 45,
      loop: false,
      autoNext: true,
      showVideo: false,
      vizStyle: 'waves',
    },
    randomName: {
      autoApply: true, // put a generated name straight into the game's name box
      last: '',
      fromList: false, // pick from the player's own names instead of making one up
      list: [],
    },
    replay: {
      autoRecord: true,
      maxSaved: 10,
      killMarkers: true,
      bookmarkHotkey: true,
      cinemaHotkey: true,
    },
    ui: {
      variant: 'classic',
      scale: 100,
      askVariant: true,
      weaponBorders: true,
      serverDropdownPing: true,
      lobbyReplaysBtn: true,
      hideSocials: true,
      hideAds: true,
      hideNews: false,
      hideKillfeed: false,
      hideKillLeader: false,
      postGamePill: true,
      updateCheck: true,
    },
    chess: {
      unlocked: false,
      boardTheme: 'green',
      botLevel: 'casual',
      timeControl: '3+2',
      playAs: 'random',
      premoves: true,
      autoQueen: false,
      sound: true,
      showDots: true,
      animationStyle: 'arcade',
      stayOnline: false,
      username: '',
      flipLocal: false,
    },
    emoteSfx: {
      enabled: true,
      volume: 65,
      syncOthers: false, // off until the player opts in, so new players are not hit with random sounds
      muteOthers: false,
      showPopup: true,
      linkWheel: true,
      showInLoadout: true,
      roomMode: 'match',
      roomCode: 'LOBBY',
    },
    debug: {
      captureConsole: true,
    },
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  function merge(base, incoming) {
    if (!isObj(incoming)) return base;
    for (const k of Object.keys(base)) {
      if (!(k in incoming)) continue;
      if (isObj(base[k])) merge(base[k], incoming[k]);
      else if (typeof incoming[k] === typeof base[k]) base[k] = incoming[k];
    }
    return base;
  }
  const getPath = (o, p) => p.split('.').reduce((a, k) => a[k], o);
  const setPath = (o, p, v) => {
    const ks = p.split('.');
    const last = ks.pop();
    ks.reduce((a, k) => a[k], o)[last] = v;
  };

  let S;
  let HAD_SETTINGS = false;
  try {
    HAD_SETTINGS = localStorage.getItem(STORE_KEY) !== null;
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    S = merge(clone(DEFAULTS), saved);
    // 2.9.5: UI 1 was redesigned. Move people still on its old default green to its new blue, once.
    if (!saved.midnightColor && S.ui.variant === 'classic' && S.accent.toLowerCase() === '#67a646') S.accent = '#4f7cff';
  } catch (_) {
    S = clone(DEFAULTS);
  }
  let saveTimer = 0;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(S));
      } catch (_) {}
    }, 200);
  }

