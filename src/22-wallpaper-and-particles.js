  /* Custom Lobby Wallpaper (IndexedDB Assets + URL + Live Video Pause) */
  const ASSETS_DB_NAME = 'DanonaneAssetsDB';
  const ASSETS_STORE = 'assets';
  const WP_ASSET_KEY = 'lobby_wallpaper';
  // Shown until the player uploads or links their own.
  // The dev script carries its own copy of the video, because it can't download from the private repo.
  const DEFAULT_WALLPAPER = window.DANONANE_WALLPAPER || 'https://dzidekus.github.io/Danonane-client/assets/wallpaper.mp4';
  const wpState = {
    objectUrl: '',
    mime: '',
    size: 0,
    lastSrc: '',
    lastIsVideo: false,
    el: null,
    img: null,
    vid: null,
    dim: null,
    loaded: false,
    checked: false, // true once we know whether there is an uploaded file
    place: '', // main menu or team lobby
    time: -1, // video position at the last check, and how many checks it has stood still
    stuck: 0,
    reason: '',
    lastActive: null,
  };

  function assetsIdbOpen() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
      const req = indexedDB.open(ASSETS_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(ASSETS_STORE)) {
          db.createObjectStore(ASSETS_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function sanitizeWallpaperUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^(https?:\/\/|data:image\/|blob:)/i.test(s)) return s;
    return '';
  }

  function getWallpaperSource() {
    if (wpState.objectUrl) {
      return {
        src: wpState.objectUrl,
        isVideo: String(wpState.mime || S.visuals.wallpaperMime || '').startsWith('video/'),
        label: S.visuals.wallpaperName || 'Uploaded file',
      };
    }
    const url = sanitizeWallpaperUrl(S.visuals.wallpaperUrl);
    if (url) {
      return {
        src: url,
        isVideo: /\.(mp4|webm|ogg)(\?|#|$)/i.test(url),
        label: url,
      };
    }
    // Wait for the saved upload to load, so the default doesn't flash in front of it.
    if (!wpState.checked) return { src: '', isVideo: false, label: 'None' };
    return { src: DEFAULT_WALLPAPER, isVideo: true, label: 'Default (retrowave sunset)' };
  }

  async function loadLobbyWallpaper() {
    if (wpState.loaded) return;
    wpState.loaded = true;
    try {
      const db = await assetsIdbOpen();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readonly');
        const req = tx.objectStore(ASSETS_STORE).get(WP_ASSET_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (rec && rec.blob) {
        if (wpState.objectUrl) URL.revokeObjectURL(wpState.objectUrl);
        wpState.objectUrl = URL.createObjectURL(rec.blob);
        wpState.mime = rec.mime || rec.blob.type || '';
        wpState.size = Number(rec.size || rec.blob.size || 0);
        if (!S.visuals.wallpaperName && rec.name) S.visuals.wallpaperName = rec.name;
        if (!S.visuals.wallpaperMime && wpState.mime) S.visuals.wallpaperMime = wpState.mime;
        addDebugLog('Loaded saved lobby wallpaper from DanonaneAssetsDB');
      }
    } catch (err) {
      addDebugLog('Wallpaper DB load error: ' + err.message, 'warn');
    }
    wpState.checked = true;
    refreshWallpaperManagerUI();
    syncLobbyWallpaper();
  }

  async function saveLobbyWallpaperFile(file) {
    if (!file) return;
    const isImg = /^image\//i.test(file.type || '') || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name || '');
    const isVid = /^video\/(mp4|webm|ogg)/i.test(file.type || '') || /\.(mp4|webm|ogg)$/i.test(file.name || '');
    if (!isImg && !isVid) {
      toast('Unsupported file type. Use PNG, JPG, WebP, GIF, MP4, or WebM.');
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      toast('File too large (max 30 MB). Try compressing it first.');
      return;
    }
    const mime = file.type || (isVid ? 'video/mp4' : 'image/png');
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).put({ id: WP_ASSET_KEY, blob: file, mime, name: file.name || 'wallpaper', size: file.size || 0 });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      toast('Could not save wallpaper: ' + err.message);
      return;
    }
    const prevUrl = wpState.objectUrl;
    wpState.objectUrl = URL.createObjectURL(file);
    wpState.mime = mime;
    wpState.size = file.size || 0;
    S.visuals.wallpaperUrl = '';
    S.visuals.wallpaperName = file.name || 'wallpaper';
    S.visuals.wallpaperMime = mime;
    S.visuals.wallpaperEnabled = true;
    save();
    applyCss();
    syncLobbyWallpaper();
    refreshWallpaperManagerUI();
    if (prevUrl) setTimeout(() => URL.revokeObjectURL(prevUrl), 500);
    toast('Lobby wallpaper saved!');
  }

  async function clearLobbyWallpaper() {
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).delete(WP_ASSET_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
    const prevUrl = wpState.objectUrl;
    wpState.objectUrl = '';
    wpState.mime = '';
    wpState.size = 0;
    wpState.lastSrc = '';
    S.visuals.wallpaperUrl = '';
    S.visuals.wallpaperName = '';
    S.visuals.wallpaperMime = '';
    S.visuals.wallpaperEnabled = false;
    if (wpState.img) wpState.img.removeAttribute('src');
    if (wpState.vid) {
      try { wpState.vid.pause(); } catch (_) {}
      wpState.vid.removeAttribute('src');
      wpState.vid.load();
    }
    save();
    applyCss();
    syncLobbyWallpaper();
    refreshWallpaperManagerUI();
    if (prevUrl) setTimeout(() => URL.revokeObjectURL(prevUrl), 500);
    toast('Lobby wallpaper removed');
  }

  function ensureWallpaperLayer() {
    const bgHost = document.getElementById('background') || document.body;
    if (!bgHost) return null;
    if (!wpState.el || !wpState.el.isConnected) {
      const el = document.createElement('div');
      el.id = 'pl-lobby-wallpaper';
      el.style.pointerEvents = 'none';
      const img = document.createElement('img');
      img.id = 'pl-wp-img';
      img.alt = '';
      img.style.display = 'none';
      img.addEventListener('error', () => {
        if (S.visuals.wallpaperEnabled && getWallpaperSource().src && !wpState.lastIsVideo) {
          toast('Wallpaper image failed to load (use a direct link or upload file)');
        }
      });
      const vid = document.createElement('video');
      vid.id = 'pl-wp-vid';
      vid.autoplay = true;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.style.display = 'none';
      vid.addEventListener('error', () => {
        if (S.visuals.wallpaperEnabled && getWallpaperSource().src && wpState.lastIsVideo) {
          toast('Wallpaper video failed to load (try MP4/WebM upload)');
        }
      });
      const dim = document.createElement('div');
      dim.id = 'pl-wp-dim';
      el.append(img, vid, dim);
      wpState.el = el;
      wpState.img = img;
      wpState.vid = vid;
      wpState.dim = dim;
    }
    if (wpState.el.parentElement !== bgHost || bgHost.firstChild !== wpState.el) {
      bgHost.insertBefore(wpState.el, bgHost.firstChild);
    }
    return wpState.el;
  }

  // Where lobby visuals (wallpaper, "lobby only" particles) may show: the main menu and the team lobby
  // on the game page. Other survev.io pages (leaderboards/stats, etc.) have no start menu at all, so a
  // missing menu must count as "not a lobby" instead of "lobby".
  function getLobbyContext() {
    if (net.gameWs) return { ok: false, reason: 'In a match' };
    const path = String(location.pathname || '/').toLowerCase().replace(/\/+$/, '');
    if (path && path !== '/index.html') return { ok: false, reason: `Not the game page (${path})` };
    const menuWrap = document.getElementById('start-menu-wrapper');
    if (!menuWrap) return { ok: false, reason: 'Main menu not found' };
    const cs = getComputedStyle(menuWrap);
    if (cs.display === 'none' || cs.visibility === 'hidden') return { ok: false, reason: 'Menu hidden' };
    const team = document.getElementById('team-menu');
    return { ok: true, reason: team && isVisibleEl(team) ? 'Team lobby' : 'Main menu' };
  }

  function syncLobbyWallpaper() {
    if (!document.body) return;
    const { src, isVideo } = getWallpaperSource();
    const lobby = getLobbyContext();
    const active = !!S.visuals.wallpaperEnabled && !!src && lobby.ok;
    wpState.reason = !S.visuals.wallpaperEnabled ? 'Wallpaper off' : !src ? 'No wallpaper set' : lobby.reason;
    if (wpState.lastActive !== active) {
      wpState.lastActive = active;
      addDebugLog(`Lobby wallpaper ${active ? 'shown' : 'hidden'}: ${wpState.reason}`);
    }

    document.body.classList.toggle('pl-wp-active', active);
    if (!active) {
      if (wpState.vid && !wpState.vid.paused) {
        try { wpState.vid.pause(); } catch (_) {}
      }
      if (wpState.el) wpState.el.style.display = 'none';
      return;
    }

    const el = ensureWallpaperLayer();
    if (!el) return;
    el.style.display = 'block';

    // Going into or out of a team lobby can leave an animated wallpaper frozen, so start it afresh.
    if (wpState.place && wpState.place !== lobby.reason) wpState.lastSrc = '';
    wpState.place = lobby.reason;

    const blur = clamp(Number(S.visuals.wallpaperBlur) || 0, 0, 24);
    const dim = clamp(Number(S.visuals.wallpaperDim) || 0, 0, 85) / 100;
    const opacity = clamp(Number(S.visuals.wallpaperOpacity) || 100, 15, 100) / 100;
    const fit = ['cover', 'contain', 'fill'].includes(S.visuals.wallpaperFit) ? S.visuals.wallpaperFit : 'cover';
    const scale = blur > 0 && fit === 'cover' ? (1 + blur * 0.012).toFixed(3) : '1';
    el.style.setProperty('--pl-wp-blur', blur + 'px');
    el.style.setProperty('--pl-wp-dim', String(dim));
    el.style.setProperty('--pl-wp-opacity', String(opacity));
    el.style.setProperty('--pl-wp-fit', fit);
    el.style.setProperty('--pl-wp-scale', scale);

    if (wpState.lastSrc !== src || wpState.lastIsVideo !== isVideo) {
      wpState.lastSrc = src;
      wpState.lastIsVideo = isVideo;
      if (isVideo) {
        wpState.img.style.display = 'none';
        wpState.img.removeAttribute('src');
        wpState.vid.style.display = 'block';
        wpState.vid.src = src;
      } else {
        try { wpState.vid.pause(); } catch (_) {}
        wpState.vid.style.display = 'none';
        wpState.vid.removeAttribute('src');
        wpState.img.style.display = 'block';
        wpState.img.src = src;
      }
    }
    // The same if the video stops moving for about a second for any other reason.
    if (isVideo && !document.hidden) {
      const now = wpState.vid.currentTime;
      wpState.stuck = now === wpState.time ? wpState.stuck + 1 : 0;
      wpState.time = now;
      if (wpState.stuck >= 3) {
        wpState.stuck = 0;
        addDebugLog(`Lobby wallpaper froze (paused ${wpState.vid.paused}, state ${wpState.vid.readyState}), restarting`, 'warn');
        wpState.vid.load();
      }
    }
    if (isVideo && wpState.vid.paused) {
      const p = wpState.vid.play();
      if (p && typeof p.catch === 'function') p.catch((err) => addDebugLog('Wallpaper video blocked: ' + err.message, 'warn'));
    }
  }

  function refreshWallpaperManagerUI() {
    if (!ui.wpStatus || !ui.wpStatus.isConnected) return;
    const { src, isVideo, label } = getWallpaperSource();
    if (!src) {
      ui.wpStatus.textContent = 'No wallpaper set. Upload an image/GIF/video or paste a direct URL.';
    } else if (wpState.objectUrl) {
      const sz = wpState.size ? ` (${fmtBytes(wpState.size)})` : '';
      ui.wpStatus.textContent = `Active file: ${label}${sz} · ${isVideo ? 'Video' : 'Image'} · stored in IndexedDB`;
    } else if (src === DEFAULT_WALLPAPER) {
      ui.wpStatus.textContent = 'Default wallpaper. Upload a file or paste a link to use your own.';
    } else {
      ui.wpStatus.textContent = `Active URL: ${label.length > 64 ? label.slice(0, 61) + '…' : label}`;
    }
    if (ui.wpPreview && ui.wpPreview.isConnected) {
      ui.wpPreview.textContent = '';
      if (src) {
        if (isVideo) {
          const v = document.createElement('video');
          v.src = src; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
          v.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
          ui.wpPreview.append(v);
        } else {
          const im = document.createElement('img');
          im.src = src; im.alt = '';
          im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
          ui.wpPreview.append(im);
        }
        ui.wpPreview.style.display = 'block';
      } else {
        ui.wpPreview.style.display = 'none';
      }
    }
    if (ui.wpUrlInput && ui.wpUrlInput.isConnected && !wpState.objectUrl) {
      ui.wpUrlInput.value = S.visuals.wallpaperUrl || '';
    }
  }

  /* Ambient Lobby Particles Engine (14 Styles, Wind, Mouse, Colors) */
  const MATRIX_CHARS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ';
  const PARTICLE_STYLES = ['sakura', 'snow', 'embers', 'rain', 'fireflies', 'dust', 'stars', 'hearts', 'bubbles', 'confetti', 'matrix', 'leaves', 'shooting', 'sparks'];
  const ptState = {
    canvas: null,
    ctx: null,
    raf: 0,
    last: 0,
    w: 0,
    h: 0,
    items: [],
    style: '',
    active: false,
    bound: false,
    mx: -9999,
    my: -9999,
    mActive: false,
  };

  function resizeParticlesCanvas() {
    if (!ptState.canvas || !ptState.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ptState.w = window.innerWidth || 1280;
    ptState.h = window.innerHeight || 720;
    ptState.canvas.width = Math.round(ptState.w * dpr);
    ptState.canvas.height = Math.round(ptState.h * dpr);
    ptState.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnParticle(style, w, h, randomPos) {
    const x = Math.random() * w;
    const base = { hue: Math.random() * 360, alt: Math.random() < 0.5, rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 3.4, sway: Math.random() * Math.PI * 2, vsway: 1.0 + Math.random() * 1.8, phase: Math.random() * Math.PI * 2, vphase: 1.2 + Math.random() * 2.4 };
    if (style === 'sakura') return { ...base, x, y: randomPos ? Math.random() * h : -18 - Math.random() * 40, vx: 14 + Math.random() * 28, vy: 30 + Math.random() * 44, size: 5 + Math.random() * 5, alpha: 0.45 + Math.random() * 0.5 };
    if (style === 'snow') return { ...base, x, y: randomPos ? Math.random() * h : -12 - Math.random() * 30, vx: (Math.random() - 0.5) * 18, vy: 20 + Math.random() * 36, size: 1.6 + Math.random() * 2.8, alpha: 0.35 + Math.random() * 0.55 };
    if (style === 'embers') return { ...base, x, y: randomPos ? Math.random() * h : h + 12 + Math.random() * 30, vx: (Math.random() - 0.5) * 28, vy: -(36 + Math.random() * 64), size: 1.6 + Math.random() * 2.6, alpha: 0.45 + Math.random() * 0.55 };
    if (style === 'rain') return { ...base, x: Math.random() * (w + 180), y: randomPos ? Math.random() * h : -30 - Math.random() * 120, vx: -110 - Math.random() * 35, vy: 460 + Math.random() * 240, size: 11 + Math.random() * 12, alpha: 0.22 + Math.random() * 0.4 };
    if (style === 'fireflies') return { ...base, x, y: Math.random() * h, vx: (Math.random() - 0.5) * 22, vy: (Math.random() - 0.5) * 20, size: 2.0 + Math.random() * 2.5, alpha: 0.4 + Math.random() * 0.6 };
    if (style === 'stars') return { ...base, x, y: Math.random() * h, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 3.5 + Math.random() * 5.0, vrot: (Math.random() - 0.5) * 0.6, alpha: 0.45 + Math.random() * 0.55 };
    if (style === 'hearts') return { ...base, x, y: randomPos ? Math.random() * h : h + 18 + Math.random() * 35, vx: (Math.random() - 0.5) * 20, vy: -(28 + Math.random() * 38), size: 6 + Math.random() * 6, vrot: (Math.random() - 0.5) * 1.1, alpha: 0.4 + Math.random() * 0.55 };
    if (style === 'bubbles') return { ...base, x, y: randomPos ? Math.random() * h : h + 22 + Math.random() * 40, vx: (Math.random() - 0.5) * 16, vy: -(24 + Math.random() * 36), size: 5 + Math.random() * 10, alpha: 0.25 + Math.random() * 0.45 };
    if (style === 'confetti') return { ...base, x, y: randomPos ? Math.random() * h : -16 - Math.random() * 45, vx: (Math.random() - 0.5) * 32, vy: 55 + Math.random() * 65, size: 5 + Math.random() * 5, tilt: Math.random() * Math.PI * 2, vtilt: 3 + Math.random() * 5, alpha: 0.6 + Math.random() * 0.4 };
    if (style === 'matrix') return { ...base, x: Math.floor(Math.random() * Math.max(1, Math.floor(w / 14))) * 14, y: randomPos ? Math.random() * h : -20 - Math.random() * 180, vx: 0, vy: 110 + Math.random() * 170, size: 12, ch: MATRIX_CHARS[(Math.random() * MATRIX_CHARS.length) | 0], alpha: 0.5 + Math.random() * 0.5 };
    if (style === 'leaves') return { ...base, x, y: randomPos ? Math.random() * h : -20 - Math.random() * 50, vx: 18 + Math.random() * 36, vy: 34 + Math.random() * 48, size: 6 + Math.random() * 6, alpha: 0.5 + Math.random() * 0.45 };
    if (style === 'shooting') return { ...base, x: randomPos ? Math.random() * w : Math.random() * w * 1.2 + w * 0.1, y: randomPos ? Math.random() * h : -40 - Math.random() * 200, vx: -260 - Math.random() * 180, vy: 170 + Math.random() * 130, size: 42 + Math.random() * 46, alpha: 0.55 + Math.random() * 0.45 };
    if (style === 'sparks') return { ...base, x, y: Math.random() * h, vx: (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 180), vy: (Math.random() - 0.5) * 180, size: 10 + Math.random() * 14, life: 0.35 + Math.random() * 0.8, alpha: 0.6 + Math.random() * 0.4 };
    return { ...base, x, y: Math.random() * h, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14, size: 2.4 + Math.random() * 5.6, alpha: 0.14 + Math.random() * 0.28 };
  }

  function ensureParticlesCanvas(onlyLobby) {
    const bgEl = document.getElementById('background');
    const host = (onlyLobby && bgEl) ? bgEl : document.body;
    if (!host) return null;
    if (!ptState.canvas || !ptState.canvas.isConnected) {
      const c = document.createElement('canvas');
      c.id = 'pl-lobby-particles';
      c.style.pointerEvents = 'none';
      ptState.canvas = c;
      ptState.ctx = c.getContext('2d');
      resizeParticlesCanvas();
    }
    if (!ptState.bound) {
      ptState.bound = true;
      window.addEventListener('resize', resizeParticlesCanvas);
      document.addEventListener('visibilitychange', syncLobbyParticles);
      window.addEventListener('mousemove', (e) => { ptState.mx = e.clientX; ptState.my = e.clientY; ptState.mActive = true; }, { passive: true });
      window.addEventListener('mouseleave', () => { ptState.mActive = false; }, { passive: true });
    }
    if (ptState.canvas.parentElement !== host) {
      if (host === bgEl && wpState.el && wpState.el.parentElement === bgEl) {
        bgEl.insertBefore(ptState.canvas, wpState.el.nextSibling);
      } else {
        host.insertBefore(ptState.canvas, host.firstChild);
      }
    }
    ptState.canvas.classList.toggle('pl-pt-ingame', !onlyLobby);
    return ptState.canvas;
  }

  function particleColorFor(p, baseColor, style) {
    if (S.visuals.particlesRainbow || style === 'confetti' && !S.visuals.particlesUseAccent && S.visuals.particlesColor === '#ffb7d5') {
      return `hsl(${Math.round(p.hue)}, 90%, 70%)`;
    }
    if (S.visuals.particlesDualColor && p.alt) return S.visuals.particlesSecondaryColor || '#7c5cff';
    return baseColor;
  }

  function stepParticles(now) {
    if (!ptState.active || !ptState.ctx || !ptState.canvas) { ptState.raf = 0; return; }
    const dt = Math.min(0.05, Math.max(0.001, (now - (ptState.last || now)) / 1000));
    ptState.last = now;

    const ctx = ptState.ctx, w = ptState.w, hgt = ptState.h, style = ptState.style;
    const globalAlpha = clamp((Number(S.visuals.particlesOpacity) || 75) / 100, 0.05, 1);
    const speedMul = clamp((Number(S.visuals.particlesSpeed) || 100) / 100, 0.2, 2.5);
    const sizeMul = clamp((Number(S.visuals.particlesSize) || 100) / 100, 0.4, 2.2);
    const wind = (Number(S.visuals.particlesWind) || 0) * 1.4;
    const dir = S.visuals.particlesDirection || 'default';
    const mouseMode = S.visuals.particlesMouseReact || 'none';
    const useGlow = !!S.visuals.particlesGlow;
    const glowPx = clamp(Number(S.visuals.particlesGlowStrength) ?? 8, 0, 28);
    const baseColor = S.visuals.particlesUseAccent ? S.accent : (S.visuals.particlesColor || '#ffb7d5');

    ctx.clearRect(0, 0, w, hgt);
    ctx.shadowBlur = useGlow ? glowPx : 0;

    for (let i = 0; i < ptState.items.length; i++) {
      const p = ptState.items[i];
      p.sway += p.vsway * dt * speedMul;
      p.phase += p.vphase * dt * speedMul;
      p.rot += p.vrot * dt * speedMul;

      let vx = p.vx + wind, vy = p.vy;
      if (dir === 'down') vy = Math.max(20, Math.abs(p.vy));
      else if (dir === 'up') vy = -Math.max(20, Math.abs(p.vy));
      else if (dir === 'left') { vx = -Math.max(28, Math.abs(p.vy) * 0.7) + wind; vy = p.vy * 0.12; }
      else if (dir === 'right') { vx = Math.max(28, Math.abs(p.vy) * 0.7) + wind; vy = p.vy * 0.12; }
      else if (dir === 'drift') { vx = p.vx * 0.45 + wind; vy = p.vy * 0.18; }

      if (style === 'sakura' || style === 'snow' || style === 'embers' || style === 'hearts' || style === 'bubbles' || style === 'leaves') {
        vx += Math.sin(p.sway) * (style === 'snow' ? 14 : 24);
      }
      p.x += vx * dt * speedMul;
      p.y += vy * dt * speedMul;

      if (mouseMode !== 'none' && ptState.mActive) {
        const dx = p.x - ptState.mx, dy = p.y - ptState.my, d2 = dx * dx + dy * dy;
        if (d2 > 4 && d2 < 18225) {
          const d = Math.sqrt(d2), f = (1 - d / 135) * 180 * dt, sign = mouseMode === 'repel' ? 1 : -1;
          p.x += (dx / d) * f * sign; p.y += (dy / d) * f * sign;
        }
      }

      if (style === 'sparks') {
        p.life -= dt * speedMul;
        if (p.life <= 0 || p.x < -30 || p.x > w + 30 || p.y < -30 || p.y > hgt + 30) Object.assign(p, spawnParticle(style, w, hgt, true));
      } else if (style === 'shooting') {
        if (p.y > hgt + 90 || p.x < -120 || p.x > w + 240) Object.assign(p, spawnParticle(style, w, hgt, false));
      } else {
        if (p.y > hgt + 32) { p.y = -24; p.x = Math.random() * w; }
        else if (p.y < -32) { p.y = hgt + 24; p.x = Math.random() * w; }
        if (p.x > w + 40) p.x = -26;
        else if (p.x < -40) p.x = w + 26;
      }

      const col = particleColorFor(p, baseColor, style);
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      if (useGlow) ctx.shadowColor = col;

      let alpha = p.alpha * globalAlpha;
      if (style === 'embers' || style === 'fireflies' || style === 'stars') alpha *= 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(p.phase));
      ctx.globalAlpha = clamp(alpha, 0, 1);

      const s = p.size * sizeMul;
      if (style === 'sakura') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.52, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else if (style === 'leaves') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.72, s, 0); ctx.quadraticCurveTo(0, s * 0.72, -s, 0); ctx.fill(); ctx.restore();
      } else if (style === 'hearts') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.25);
        ctx.beginPath();
        ctx.moveTo(0, s * 0.35);
        ctx.bezierCurveTo(s * 0.9, -s * 0.25, s * 0.75, -s * 0.95, 0, -s * 0.35);
        ctx.bezierCurveTo(-s * 0.75, -s * 0.95, -s * 0.9, -s * 0.25, 0, s * 0.35);
        ctx.fill(); ctx.restore();
      } else if (style === 'bubbles') {
        ctx.lineWidth = Math.max(1, 1.3 * sizeMul);
        ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x - s * 0.32, p.y - s * 0.32, Math.max(1, s * 0.2), 0, Math.PI * 2); ctx.fill();
      } else if (style === 'confetti') {
        p.tilt += p.vtilt * dt * speedMul;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.max(0.2, Math.abs(Math.cos(p.tilt))));
        ctx.fillRect(-s * 0.7, -s * 0.38, s * 1.4, s * 0.76); ctx.restore();
      } else if (style === 'stars') {
        const ri = s * 0.28;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4 + p.rot, rad = k % 2 === 0 ? s : ri;
          const sx = p.x + Math.cos(ang) * rad, sy = p.y + Math.sin(ang) * rad;
          if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.closePath(); ctx.fill();
      } else if (style === 'matrix') {
        if (Math.random() < 0.03) p.ch = MATRIX_CHARS[(Math.random() * MATRIX_CHARS.length) | 0];
        ctx.font = `700 ${Math.max(9, Math.round(12 * sizeMul))}px ui-monospace, Consolas, monospace`;
        ctx.fillText(p.ch, p.x, p.y);
        ctx.globalAlpha = clamp(alpha * 0.45, 0, 1);
        ctx.fillText(MATRIX_CHARS[(i + (now >> 7)) % MATRIX_CHARS.length], p.x, p.y - 13 * sizeMul);
        ctx.globalAlpha = clamp(alpha * 0.2, 0, 1);
        ctx.fillText(MATRIX_CHARS[(i * 3 + (now >> 7)) % MATRIX_CHARS.length], p.x, p.y - 26 * sizeMul);
      } else if (style === 'shooting') {
        const mag = Math.hypot(vx, vy) || 1, tx = (vx / mag) * s, ty = (vy / mag) * s;
        const grad = ctx.createLinearGradient(p.x, p.y, p.x - tx, p.y - ty);
        grad.addColorStop(0, col); grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad; ctx.lineWidth = Math.max(1.5, 2.3 * sizeMul); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - tx, p.y - ty); ctx.stroke();
      } else if (style === 'rain' || style === 'sparks') {
        const mag = Math.hypot(vx, vy) || 1, tx = (vx / mag) * s, ty = (vy / mag) * s;
        ctx.lineWidth = Math.max(1, (style === 'sparks' ? 1.6 : 1.25) * sizeMul);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - tx, p.y - ty); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ptState.raf = requestAnimationFrame(stepParticles);
  }

  function syncLobbyParticles() {
    if (!document.body) return;
    const onlyLobby = S.visuals.particlesOnlyLobby !== false;
    const inLobby = getLobbyContext().ok;
    const active = !!S.visuals.particlesEnabled && !document.hidden && (!onlyLobby || inLobby);

    ptState.active = active;
    if (!active) {
      if (ptState.raf) { cancelAnimationFrame(ptState.raf); ptState.raf = 0; }
      if (ptState.ctx && ptState.canvas) ptState.ctx.clearRect(0, 0, ptState.w, ptState.h);
      if (ptState.canvas) ptState.canvas.style.display = 'none';
      return;
    }

    const canvas = ensureParticlesCanvas(onlyLobby);
    if (!canvas) return;
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvas.style.mixBlendMode = ['normal', 'screen', 'lighter'].includes(S.visuals.particlesBlendMode) ? S.visuals.particlesBlendMode : 'normal';
    const blur = clamp(Number(S.visuals.particlesBlur) || 0, 0, 4);
    canvas.style.filter = blur > 0 ? `blur(${blur}px)` : '';

    const style = PARTICLE_STYLES.includes(S.visuals.particlesStyle) ? S.visuals.particlesStyle : 'sakura';
    const want = clamp(Math.round(Number(S.visuals.particlesCount) || 55), 10, 300);

    if (ptState.style !== style) {
      ptState.style = style;
      ptState.items = Array.from({ length: want }, () => spawnParticle(style, ptState.w || window.innerWidth, ptState.h || window.innerHeight, true));
    } else if (ptState.items.length < want) {
      while (ptState.items.length < want) ptState.items.push(spawnParticle(style, ptState.w || window.innerWidth, ptState.h || window.innerHeight, true));
    } else if (ptState.items.length > want) {
      ptState.items.length = want;
    }

    if (!ptState.raf) {
      ptState.last = performance.now();
      ptState.raf = requestAnimationFrame(stepParticles);
    }
  }

  function applyVisuals() {
    if (root) {
      root.classList.toggle('glow', !!S.visuals.hudGlow);
    }
    syncLobbyWallpaper();
    syncLobbyParticles();
  }

  function checkKillEventsAndKillfeed() {
    if (!net.gameWs) return;

    const killEl = document.getElementById('ui-kill-counter') || document.querySelector('.js-ui-kills, .ui-kill-counter');
    if (killEl) {
      const curKills = parseInt(killEl.textContent || '0', 10);
      if (!isNaN(curKills) && curKills > net.lastKills) {
        net.lastKills = curKills;
        if (!replay.active) matchTracker.recordKill(curKills);
        if (S.visuals.killSound) playKillSound();
        if (replay.recording && !replay.active && S.replay.killMarkers) {
          const t = Math.max(0, Math.round(performance.now() - replay.recording.startPerf));
          replay.recording.markers.push({ t, type: 'kill', label: `Kill #${curKills}` });
          replay.recording.meta.kills = curKills;
        }
      }
    }

    if (replay.recording && !replay.active) {
      const w1 = document.querySelector('#ui-weapon-id-1 .ui-weapon-name')?.textContent?.trim();
      const w2 = document.querySelector('#ui-weapon-id-2 .ui-weapon-name')?.textContent?.trim();
      const guns = [w1, w2].filter((w) => w && w !== 'Fists');
      if (guns.length) replay.recording.meta.weapons = guns;

      const rankEl = document.querySelector('.ui-stats-header-rank, #ui-stats-rank');
      const rankTxt = rankEl?.textContent?.trim() || '';
      if (rankTxt && /^#\d+/.test(rankTxt)) {
        replay.recording.meta.placement = rankTxt.match(/^#\d+/)[0];
      } else {
        const winBanner = document.getElementById('ui-stats-logo');
        if (winBanner && isVisibleEl(winBanner) && /winner|chicken/i.test(winBanner.textContent || '')) {
          replay.recording.meta.placement = '#1';
        }
      }
    }
  }

