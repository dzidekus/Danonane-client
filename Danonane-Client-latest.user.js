// ==UserScript==
// @name         Danonane Client 8 (BETA)
// @namespace    https://survev.io/
// @version      2.9.22
// @description  Clean, customizable QoL client for survev.io: Real ping + FPS, HP & Adrenaline, Spectator Stats Card, Theme Glow, Kill Sound, Live Ping in Server Dropdown, Vanilla Replays Menu in Main Lobby, Music Search, Embedded YouTube Player & Visualizer, Crosshair Code Import, gun caliber borders, 0ms CPS, Replay System, Post-Game Map Timelapse & Weapon Breakdown, Chess Review, automatic emote sound linking, and single-playback emote audio. Menu: Right Shift.
// @author       Dzidekus
// @match        *://survev.io/*
// @match        *://*.survev.io/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==

// === DANONANE_MAP_ENGINE_START ===
(function initDanonaneMapEngine() {
  if (window.__DANONANE_MAP_ENGINE__ && window.__DANONANE_MAP_ENGINE__.build === '2.8.3-r1') return;

  const STORAGE_SNAP_KEY = 'danonane_map_snapshots_v2';
  const STORAGE_PREF_KEY = 'danonane_map_prefs_v1';
  const MAX_SNAPSHOTS = 20;

  const MODE_ALIASES = {
    main: 'classic', normal: 'classic', standard: 'classic', solo: 'classic', duo: 'classic', squad: 'classic',
    snow: 'winter', xmas: 'winter', christmas: 'winter', holiday: 'winter', woods_snow: 'winter', main_snow: 'winter',
    '50v50': 'faction', big: 'faction',
    spooky: 'halloween', spook: 'halloween',
    summer: 'beach',
    thanksgiving: 'turkey'
  };

  const MODE_PALETTES = {
    winter: {
      label: 'WINTER', ocean: '#135059', oceanGrid: '#0e3f47', beach: '#ccb775', beachEdge: '#a79355',
      ground: '#b7bab8', groundGrid: '#a5a8a7', river: '#226774', riverBank: '#8d7c55',
      tree: '#647f52', treeDark: '#476138', rock: '#5f6363', dock: '#6d4c2d',
      asphalt: '#686c6f', roofRed: '#691919', roofDark: '#2f3742', roofBrown: '#5c4134', roofGreen: '#3d5836'
    },
    classic: {
      label: 'CLASSIC', ocean: '#14557a', oceanGrid: '#0f4463', beach: '#d7be72', beachEdge: '#b59c56',
      ground: '#7da33d', groundGrid: '#6f9334', river: '#297a96', riverBank: '#9b8552',
      tree: '#4b7a2c', treeDark: '#365b1e', rock: '#646666', dock: '#704f30',
      asphalt: '#6b6f72', roofRed: '#6d1717', roofDark: '#2d3640', roofBrown: '#614436', roofGreen: '#395a2b'
    },
    woods: {
      label: 'WOODS', ocean: '#144b66', oceanGrid: '#0f3b52', beach: '#b6a367', beachEdge: '#94824c',
      ground: '#4b7329', groundGrid: '#3f6321', river: '#216178', riverBank: '#7c6e46',
      tree: '#2b5218', treeDark: '#1c380f', rock: '#585b59', dock: '#664628',
      asphalt: '#595d5e', roofRed: '#5c1818', roofDark: '#283038', roofBrown: '#533b2d', roofGreen: '#294821'
    },
    desert: {
      label: 'DESERT', ocean: '#195e75', oceanGrid: '#124c60', beach: '#dfc484', beachEdge: '#bc9f5f',
      ground: '#cfa96a', groundGrid: '#be9758', river: '#2c7b8c', riverBank: '#a8844c',
      tree: '#7a7a3a', treeDark: '#5b5b28', rock: '#7d6e5c', dock: '#7b5835',
      asphalt: '#7c7468', roofRed: '#78261d', roofDark: '#3d3935', roofBrown: '#6f4e37', roofGreen: '#5a6334'
    },
    savannah: {
      label: 'SAVANNAH', ocean: '#16576c', oceanGrid: '#114557', beach: '#d4bc73', beachEdge: '#b09853',
      ground: '#9fa347', groundGrid: '#8f933c', river: '#277285', riverBank: '#94824f',
      tree: '#66722d', treeDark: '#49531d', rock: '#6d695f', dock: '#735331',
      asphalt: '#6e6d66', roofRed: '#6e211b', roofDark: '#35383c', roofBrown: '#634733', roofGreen: '#4e5f2d'
    },
    cobalt: {
      label: 'COBALT', ocean: '#113d59', oceanGrid: '#0c2f46', beach: '#949da6', beachEdge: '#737c85',
      ground: '#5b748a', groundGrid: '#4e657a', river: '#1d5a7a', riverBank: '#6f7780',
      tree: '#3a556a', treeDark: '#283d4e', rock: '#4b5661', dock: '#5c4e43',
      asphalt: '#4a5561', roofRed: '#5d2630', roofDark: '#222d38', roofBrown: '#494240', roofGreen: '#2f4e52'
    },
    potato: {
      label: 'POTATO', ocean: '#14557a', oceanGrid: '#0f4463', beach: '#d2b970', beachEdge: '#ae9652',
      ground: '#7a9c3e', groundGrid: '#6c8c35', river: '#287691', riverBank: '#917d4f',
      tree: '#527c2e', treeDark: '#3b5c1f', rock: '#6c6356', dock: '#6e4d2e',
      asphalt: '#696c6e', roofRed: '#6e1e1e', roofDark: '#2f3742', roofBrown: '#634535', roofGreen: '#42612d'
    },
    faction: {
      label: '50v50', ocean: '#124b6b', oceanGrid: '#0d3c57', beach: '#cdb36b', beachEdge: '#a8904e',
      ground: '#6c8f37', groundGrid: '#5f7f2f', river: '#236b88', riverBank: '#8c794c',
      tree: '#416b25', treeDark: '#2e4e19', rock: '#5f6262', dock: '#6b4b2b',
      asphalt: '#64686b', roofRed: '#751818', roofDark: '#253952', roofBrown: '#5d4232', roofGreen: '#355628'
    },
    halloween: {
      label: 'HALLOWEEN', ocean: '#161224', oceanGrid: '#100d1b', beach: '#6c5848', beachEdge: '#4f3f33',
      ground: '#473642', groundGrid: '#3b2c37', river: '#292140', riverBank: '#59453a',
      tree: '#5c3926', treeDark: '#3e2518', rock: '#4b454d', dock: '#4e3528',
      asphalt: '#3e3740', roofRed: '#5d141b', roofDark: '#221e29', roofBrown: '#462c24', roofGreen: '#313d29'
    },
    beach: {
      label: 'BEACH', ocean: '#0f6b8c', oceanGrid: '#0b5875', beach: '#e7cf85', beachEdge: '#c6ad63',
      ground: '#94b54a', groundGrid: '#83a33e', river: '#1f85a6', riverBank: '#c8b06b',
      tree: '#598b34', treeDark: '#3d6620', rock: '#787670', dock: '#855f38',
      asphalt: '#74787a', roofRed: '#852424', roofDark: '#314252', roofBrown: '#73533c', roofGreen: '#487035'
    },
    spring: {
      label: 'SPRING', ocean: '#155c78', oceanGrid: '#104961', beach: '#dcc682', beachEdge: '#b8a260',
      ground: '#8cb353', groundGrid: '#7da247', river: '#287e99', riverBank: '#9a8758',
      tree: '#b06f90', treeDark: '#874c6b', rock: '#6a6d6c', dock: '#755333',
      asphalt: '#6e7275', roofRed: '#78222a', roofDark: '#303945', roofBrown: '#664939', roofGreen: '#486b3a'
    },
    inferno: {
      label: 'INFERNO', ocean: '#2b1715', oceanGrid: '#21100f', beach: '#694534', beachEdge: '#4f3124',
      ground: '#52352b', groundGrid: '#452b22', river: '#a8391c', riverBank: '#3d251e',
      tree: '#3a2621', treeDark: '#261814', rock: '#483f3d', dock: '#4d3023',
      asphalt: '#3e3533', roofRed: '#7d1b15', roofDark: '#241e1e', roofBrown: '#472a20', roofGreen: '#3b3324'
    },
    turkey: {
      label: 'TURKEY', ocean: '#144f66', oceanGrid: '#0f3e52', beach: '#cfaf6b', beachEdge: '#ab8d4f',
      ground: '#8c7d3b', groundGrid: '#7c6e32', river: '#246b7d', riverBank: '#856d44',
      tree: '#9c5627', treeDark: '#733b17', rock: '#666159', dock: '#6e4c2c',
      asphalt: '#67645e', roofRed: '#6e2318', roofDark: '#333438', roofBrown: '#5e422f', roofGreen: '#525729'
    }
  };

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(STORAGE_PREF_KEY) || '{}'); } catch (_) { return {}; }
  }
  function savePrefs(patch) {
    const next = Object.assign({ modeOverride: 'auto', dimAlpha: 0 }, loadPrefs(), patch);
    try { localStorage.setItem(STORAGE_PREF_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  function normalizeMode(raw) {
    if (!raw) return null;
    const s = String(raw).toLowerCase().trim();
    for (const k of Object.keys(MODE_PALETTES)) {
      if (s === k || s.includes(k)) return k;
    }
    for (const [alias, target] of Object.entries(MODE_ALIASES)) {
      if (s === alias || s.includes(alias)) return target;
    }
    return null;
  }

  function classifyColorPixel(r, g, b) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), sat = max - min;
    if (r > 152 && g > 152 && b > 152 && sat < 24) return 'winter';
    if (r > 170 && g > 130 && b < 125 && r > b + 35) return 'desert';
    if (r > 125 && g > 130 && b < 95 && Math.abs(r - g) < 30) return 'savannah';
    if (g > r + 15 && g > b + 15 && g < 130) return 'woods';
    if (b > r + 12 && b > g && max < 165) return 'cobalt';
    if (r < 95 && g < 80 && b < 90) return 'halloween';
    if (g > r + 15 && g > b + 20) return 'classic';
    return null;
  }

  function detectMode(opts = {}) {
    const prefs = loadPrefs();
    if (prefs.modeOverride && prefs.modeOverride !== 'auto' && MODE_PALETTES[prefs.modeOverride]) {
      return prefs.modeOverride;
    }
    if (opts.hint) {
      const h = normalizeMode(opts.hint);
      if (h && h !== 'classic') return h;
    }
    if (window.__SURVEV_MAP_MODE__) {
      const cached = normalizeMode(window.__SURVEV_MAP_MODE__);
      if (cached) return cached;
    }
    const snap = getBestSnapshotRecord(opts.tsMs);
    if (snap && snap.mode) return snap.mode;
    return normalizeMode(opts.hint) || 'classic';
  }

  let snapCacheMem = null;
  const imgObjCache = new Map();

  function getSnapshots() {
    if (snapCacheMem) return snapCacheMem;
    try { snapCacheMem = JSON.parse(localStorage.getItem(STORAGE_SNAP_KEY) || '[]'); } catch (_) { snapCacheMem = []; }
    return snapCacheMem;
  }

  function getBestSnapshotRecord(tsMs) {
    const list = getSnapshots();
    if (!list.length) return null;
    if (!tsMs) return list[0];
    let best = list[0], bestDiff = Infinity;
    for (const item of list) {
      const diff = Math.abs(item.ts - tsMs);
      if (diff < bestDiff) { best = item; bestDiff = diff; }
    }
    return best;
  }

  function getBestSnapshotImg(tsMs) {
    const rec = getBestSnapshotRecord(tsMs);
    if (!rec || !rec.dataUrl) return null;
    let img = imgObjCache.get(rec.dataUrl);
    if (!img) {
      img = new Image();
      img.src = rec.dataUrl;
      imgObjCache.set(rec.dataUrl, img);
    }
    return img;
  }

  // === ZERO-LAG GAME MAP STEALER ===
  let currentMatchId = 0;
  let capturedQuality = 0;
  let pendingCapture = null;

  function findMainGameCanvas() {
    const list = document.getElementsByTagName('canvas');
    let best = null, bestArea = 0;
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (c.__dnTimelapse) continue;
      const area = c.width * c.height;
      if (area > bestArea && c.width >= 300 && c.height >= 300) {
        best = c; bestArea = area;
      }
    }
    return best;
  }

  function findBigMapEdges(arr, len) {
    // Look for uniform ocean band or black border inside the centered square
    const isDark = i => arr[i * 4] < 18 && arr[i * 4 + 1] < 18 && arr[i * 4 + 2] < 18;
    const isUniformRun = idx => {
      const r = arr[idx * 4], g = arr[idx * 4 + 1], b = arr[idx * 4 + 2];
      for (let k = 1; k <= 4; k++) {
        const j = (idx + k) * 4;
        if (Math.abs(arr[j] - r) > 8 || Math.abs(arr[j + 1] - g) > 8 || Math.abs(arr[j + 2] - b) > 8) return false;
      }
      return !(r < 12 && g < 12 && b < 12);
    };
    let start = 0, end = len - 1;
    for (let i = 0; i < 65; i++) {
      if ((isDark(i) && isUniformRun(i + 2)) || isUniformRun(i)) { start = i + (isDark(i) ? 1 : 0); break; }
    }
    for (let i = len - 1; i > len - 66; i--) {
      if (isDark(i) && isUniformRun(i - 5)) { end = i - 1; break; }
    }
    return [start, end];
  }

  function cropSquareFromCapture(srcCanvas, kind) {
    const w = srcCanvas.width, h = srcCanvas.height;
    const out = document.createElement('canvas');
    out.width = 512; out.height = 512;
    const octx = out.getContext('2d');

    if (kind === 'big') {
      const side = Math.min(w, h);
      const sx0 = Math.floor((w - side) / 2);
      const sy0 = Math.floor((h - side) / 2);
      const tmp = document.createElement('canvas');
      tmp.width = 256; tmp.height = 256;
      const tctx = tmp.getContext('2d', { willReadFrequently: true });
      tctx.drawImage(srcCanvas, sx0, sy0, side, side, 0, 0, 256, 256);

      const midRow = tctx.getImageData(0, 128, 256, 1).data;
      const midCol = tctx.getImageData(128, 0, 1, 256).data;
      const [left, right] = findBigMapEdges(midRow, 256);
      const [top, bottom] = findBigMapEdges(midCol, 256);

      if (right - left > 140 && bottom - top > 140) {
        const rx = sx0 + Math.floor((left / 256) * side);
        const ry = sy0 + Math.floor((top / 256) * side);
        const sq = Math.floor(((Math.min(right - left, bottom - top)) / 256) * side);
        octx.drawImage(srcCanvas, rx, ry, sq, sq, 0, 0, 512, 512);
        return out;
      }
      octx.drawImage(srcCanvas, sx0, sy0, side, side, 0, 0, 512, 512);
      return out;
    }

    const dpr = window.devicePixelRatio || 1;
    const cssW = w / dpr, cssH = h / dpr;
    const scale = Math.min(1, Math.max(0.75, Math.min(1, cssW / 1280)) * Math.max(0.75, Math.min(1, cssH / 1024)));
    const miniPx = Math.round((cssW < 768 ? 144 : 256) * scale * dpr);
    const margin = Math.round(16 * scale * dpr);
    const sx = Math.max(0, margin + 2);
    const sy = Math.max(0, h - margin - miniPx + 2);
    const sz = Math.max(64, miniPx - 4);
    octx.drawImage(srcCanvas, sx, sy, sz, sz, 0, 0, 512, 512);
    return out;
  }

  function detectModeFromCaptured(canvas) {
    try {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const pts = [[120, 120], [390, 120], [120, 390], [390, 390], [256, 200]];
      const votes = {};
      for (const [x, y] of pts) {
        const p = ctx.getImageData(x, y, 1, 1).data;
        const m = classifyColorPixel(p[0], p[1], p[2]);
        if (m) votes[m] = (votes[m] || 0) + 1;
      }
      let best = null, maxV = 0;
      for (const [k, v] of Object.entries(votes)) {
        if (v > maxV) { best = k; maxV = v; }
      }
      if (best) return best;
    } catch (_) {}
    return 'classic';
  }

  function storeCapturedCanvas(outCanvas, quality, clean = false) {
    const captureMatchId = currentMatchId || Date.now();
    setTimeout(() => {
      try {
        const dataUrl = outCanvas.toDataURL('image/webp', clean ? 0.88 : 0.84);
        const mode = detectModeFromCaptured(outCanvas);
        window.__SURVEV_MAP_MODE__ = mode;
        const list = getSnapshots().slice();
        const rec = { matchId: captureMatchId, ts: Date.now(), mode, quality, clean: !!clean, dataUrl };
        if (list.length && list[0].matchId === captureMatchId) {
          if (quality >= (list[0].quality || 1)) list[0] = rec;
        } else {
          list.unshift(rec);
        }
        snapCacheMem = list.slice(0, MAX_SNAPSHOTS);
        while (snapCacheMem.length) {
          try { localStorage.setItem(STORAGE_SNAP_KEY, JSON.stringify(snapCacheMem)); break; }
          catch (_) { if (snapCacheMem.length <= 1) break; snapCacheMem.pop(); }
        }
      } catch (_) {}
    }, 40);
  }

  let cleanCaptureArmedUntil = 0;
  let fboCapturesThisMatch = 0;
  const isCleanArmed = () => Date.now() < cleanCaptureArmedUntil && fboCapturesThisMatch < 4;
  function startNewMapCaptureMatch(id) {
    const nextId = Number(id) || Date.now();
    if (currentMatchId && Math.abs(nextId - currentMatchId) < 8000) return;
    currentMatchId = nextId;
    capturedQuality = 0;
    fboCapturesThisMatch = 0;
    bigRetries = 0;
    window.__SURVEV_MAP_MODE__ = null;
    cleanCaptureArmedUntil = Date.now() + 18000;
  }
  window.__DANONANE_NEW_MATCH__ = startNewMapCaptureMatch;
  window.__DANONANE_ARM_MAP_CAPTURE__ = () => { if (fboCapturesThisMatch < 4) cleanCaptureArmedUntil = Date.now() + 18000; };

  function checkMapProbeColors(c0, c1, c2, c3, m0, m1) {
    const corners = [c0, c1, c2, c3].filter((p) => p[3] >= 235 && (p[0] + p[1] + p[2]) >= 20);
    if (corners.length < 3) return null;
    let ocean = null;
    for (let i = 0; i < corners.length && !ocean; i++) {
      for (let j = i + 1; j < corners.length; j++) {
        if (Math.abs(corners[i][0] - corners[j][0]) <= 20 && Math.abs(corners[i][1] - corners[j][1]) <= 20 && Math.abs(corners[i][2] - corners[j][2]) <= 20) {
          ocean = corners[i]; break;
        }
      }
    }
    if (!ocean) return null;
    const interiors = [m0, m1].filter((p) => p[3] >= 235);
    return interiors.some((p) => Math.abs(p[0] - ocean[0]) + Math.abs(p[1] - ocean[1]) + Math.abs(p[2] - ocean[2]) >= 26) ? ocean : null;
  }

  function autoShouldFlipY(rctx, w, h, oceanRgb) {
    try {
      const info = window.__DN_MAP_RIVERS__;
      if (!info?.rivers?.length || !info.mw || !info.mh) return false;
      const pts = [];
      for (const rv of info.rivers) {
        if (!rv.pts?.length) continue;
        const step = Math.max(1, Math.floor(rv.pts.length / 8));
        for (let i = 0; i < rv.pts.length && pts.length < 24; i += step) pts.push({ nx: rv.pts[i].x / info.mw, ny: rv.pts[i].y / info.mh });
      }
      if (pts.length < 3) return false;
      const img = rctx.getImageData(0, 0, w, h).data;
      const distAt = (nx, ny) => {
        const px = Math.max(0, Math.min(w - 1, Math.round(nx * (w - 1))));
        const py = Math.max(0, Math.min(h - 1, Math.round(ny * (h - 1))));
        const idx = (py * w + px) * 4;
        return Math.abs(img[idx] - oceanRgb[0]) + Math.abs(img[idx + 1] - oceanRgb[1]) + Math.abs(img[idx + 2] - oceanRgb[2]);
      };
      let scoreNoFlip = 0, scoreFlip = 0;
      for (const pt of pts) { const cy = 1 - pt.ny; scoreNoFlip += distAt(pt.nx, cy); scoreFlip += distAt(pt.nx, 1 - cy); }
      return scoreFlip + 30 * pts.length < scoreNoFlip;
    } catch (_) { return false; }
  }

  function finalizeCleanRawCanvas(raw, w, h, oceanRgb) {
    const flipY = autoShouldFlipY(raw.getContext('2d', { willReadFrequently: true }), w, h, oceanRgb);
    const out = document.createElement('canvas');
    out.width = 640; out.height = 640;
    const octx = out.getContext('2d');
    octx.imageSmoothingEnabled = true; octx.imageSmoothingQuality = 'high';
    if (flipY) { octx.save(); octx.translate(0, 640); octx.scale(1, -1); octx.drawImage(raw, 0, 0, 640, 640); octx.restore(); }
    else octx.drawImage(raw, 0, 0, 640, 640);
    capturedQuality = 3; fboCapturesThisMatch++; bigRetries = 0;
    storeCapturedCanvas(out, 3, true);
  }

  (function installCleanMapTextureHooks() {
    const texMeta = new WeakMap(), rbMeta = new WeakMap(), fbMeta = new WeakMap();
    const boundTex2D = new WeakMap(), boundRb = new WeakMap(), curDrawFb = new WeakMap(), curReadFb = new WeakMap(), origBindMap = new WeakMap();

    const tryCaptureCanvasSource = (src, w, h) => {
      try {
        if (!isCleanArmed() || w < 384 || w > 4096 || Math.abs(w - h) > 4) return;
        const gc = findMainGameCanvas();
        if (src === gc || src.__dnTimelapse) return;
        const probe = document.createElement('canvas');
        probe.width = 128; probe.height = 128;
        const pctx = probe.getContext('2d', { willReadFrequently: true });
        pctx.drawImage(src, 0, 0, 128, 128);
        const px = (x, y) => pctx.getImageData(x, y, 1, 1).data;
        const ocean = checkMapProbeColors(px(3, 3), px(124, 3), px(3, 124), px(124, 124), px(64, 64), px(46, 52));
        if (!ocean) return;
        const raw = document.createElement('canvas');
        raw.width = w; raw.height = h;
        raw.getContext('2d').drawImage(src, 0, 0, w, h);
        finalizeCleanRawCanvas(raw, w, h, ocean);
      } catch (_) {}
    };

    const tryCaptureFbo = (gl, fb, w, h, bindAsRead, origBindFb) => {
      if (!isCleanArmed() || !fb || w < 384 || w > 4096 || Math.abs(w - h) > 4) return;
      const gc = findMainGameCanvas();
      if (gc && w === gc.width && h === gc.height) return;
      let prevRead = null, switchedRead = false;
      try {
        if (gl.isContextLost?.()) return;
        if (bindAsRead && gl.READ_FRAMEBUFFER) {
          prevRead = curReadFb.get(gl) || null;
          origBindFb.call(gl, gl.READ_FRAMEBUFFER, fb);
          switchedRead = true;
        }
        const rd = (x, y) => { const o = new Uint8Array(4); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, o); return o; };
        const ocean = checkMapProbeColors(rd(6, 6), rd(w - 7, 6), rd(6, h - 7), rd(w - 7, h - 7), rd(w >> 1, h >> 1), rd(Math.round(w * 0.36), Math.round(h * 0.42)));
        if (!ocean) return;
        const buf = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
        const raw = document.createElement('canvas');
        raw.width = w; raw.height = h;
        const rctx = raw.getContext('2d');
        const imgData = rctx.createImageData(w, h);
        imgData.data.set(buf);
        rctx.putImageData(imgData, 0, 0);
        finalizeCleanRawCanvas(raw, w, h, ocean);
      } catch (_) {}
      finally { if (switchedRead && gl.READ_FRAMEBUFFER) { try { origBindFb.call(gl, gl.READ_FRAMEBUFFER, prevRead); } catch (_) {} } }
    };

    const resolveFbSize = (fb) => {
      const info = fbMeta.get(fb);
      return !info ? null : info.tex ? texMeta.get(info.tex) : info.rb ? rbMeta.get(info.rb) : null;
    };

    for (const Ctx of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
      if (!Ctx?.prototype || Ctx.prototype.__dnMapHooked) continue;
      Ctx.prototype.__dnMapHooked = true;
      const p = Ctx.prototype;
      const oBindTex = p.bindTexture;
      p.bindTexture = function(target, tex) { if (target === this.TEXTURE_2D) boundTex2D.set(this, tex); return oBindTex.apply(this, arguments); };
      if (p.bindRenderbuffer) {
        const oBindRb = p.bindRenderbuffer;
        p.bindRenderbuffer = function(target, rb) { if (target === this.RENDERBUFFER) boundRb.set(this, rb); return oBindRb.apply(this, arguments); };
      }
      const oTexImg = p.texImage2D;
      p.texImage2D = function(...args) {
        try {
          if (args[0] === this.TEXTURE_2D && args[1] === 0) {
            let w = 0, h = 0;
            if (args.length >= 9) { w = Number(args[3]) || 0; h = Number(args[4]) || 0; }
            else if (args.length === 6 && args[5]) {
              const s = args[5]; w = Number(s.videoWidth || s.width || 0); h = Number(s.videoHeight || s.height || 0);
              if (isCleanArmed() && w >= 384 && Math.abs(w - h) <= 4 && ((typeof HTMLCanvasElement !== 'undefined' && s instanceof HTMLCanvasElement) || (typeof OffscreenCanvas !== 'undefined' && s instanceof OffscreenCanvas) || (typeof ImageBitmap !== 'undefined' && s instanceof ImageBitmap))) {
                tryCaptureCanvasSource(s, w, h);
              }
            }
            const tex = boundTex2D.get(this);
            if (tex && w > 0 && h > 0) texMeta.set(tex, { w, h });
          }
        } catch (_) {}
        return oTexImg.apply(this, arguments);
      };
      if (p.texStorage2D) {
        const oTexStore = p.texStorage2D;
        p.texStorage2D = function(target, levels, ifmt, width, height) {
          try { if (target === this.TEXTURE_2D && width > 0 && height > 0) { const t = boundTex2D.get(this); if (t) texMeta.set(t, { w: Number(width), h: Number(height) }); } } catch (_) {}
          return oTexStore.apply(this, arguments);
        };
      }
      if (p.renderbufferStorage) {
        const oRbStore = p.renderbufferStorage;
        p.renderbufferStorage = function(target, ifmt, width, height) {
          try { const rb = boundRb.get(this); if (rb && width > 0 && height > 0) rbMeta.set(rb, { w: Number(width), h: Number(height) }); } catch (_) {}
          return oRbStore.apply(this, arguments);
        };
      }
      if (p.renderbufferStorageMultisample) {
        const oRbMs = p.renderbufferStorageMultisample;
        p.renderbufferStorageMultisample = function(target, samples, ifmt, width, height) {
          try { const rb = boundRb.get(this); if (rb && width > 0 && height > 0) rbMeta.set(rb, { w: Number(width), h: Number(height) }); } catch (_) {}
          return oRbMs.apply(this, arguments);
        };
      }
      const oFbTex = p.framebufferTexture2D;
      p.framebufferTexture2D = function(target, att, textarget, tex) {
        try { if (att === this.COLOR_ATTACHMENT0) { const fb = target === this.READ_FRAMEBUFFER ? curReadFb.get(this) : curDrawFb.get(this); if (fb) fbMeta.set(fb, { tex }); } } catch (_) {}
        return oFbTex.apply(this, arguments);
      };
      if (p.framebufferRenderbuffer) {
        const oFbRb = p.framebufferRenderbuffer;
        p.framebufferRenderbuffer = function(target, att, rbtarget, rb) {
          try { if (att === this.COLOR_ATTACHMENT0) { const fb = target === this.READ_FRAMEBUFFER ? curReadFb.get(this) : curDrawFb.get(this); if (fb && !fbMeta.get(fb)?.tex) fbMeta.set(fb, { rb }); } } catch (_) {}
          return oFbRb.apply(this, arguments);
        };
      }
      const oBindFb = p.bindFramebuffer;
      origBindMap.set(p, oBindFb);
      p.bindFramebuffer = function(target, fb) {
        try {
          if (isCleanArmed() && (target === this.FRAMEBUFFER || target === this.DRAW_FRAMEBUFFER)) {
            const prevFb = curDrawFb.get(this);
            if (prevFb && prevFb !== fb) {
              const sz = resolveFbSize(prevFb);
              if (sz && sz.w >= 384 && Math.abs(sz.w - sz.h) <= 4) tryCaptureFbo(this, prevFb, sz.w, sz.h, target === this.DRAW_FRAMEBUFFER, oBindFb);
            }
          }
        } catch (_) {}
        const ret = oBindFb.apply(this, arguments);
        if (target === this.FRAMEBUFFER) { curDrawFb.set(this, fb || null); curReadFb.set(this, fb || null); }
        else if (target === this.DRAW_FRAMEBUFFER) curDrawFb.set(this, fb || null);
        else if (target === this.READ_FRAMEBUFFER) curReadFb.set(this, fb || null);
        return ret;
      };
      if (p.blitFramebuffer) {
        const oBlit = p.blitFramebuffer;
        p.blitFramebuffer = function() {
          const ret = oBlit.apply(this, arguments);
          try {
            if (isCleanArmed()) {
              const drawFb = curDrawFb.get(this);
              const sz = drawFb && resolveFbSize(drawFb);
              if (sz && sz.w >= 384 && Math.abs(sz.w - sz.h) <= 4) tryCaptureFbo(this, drawFb, sz.w, sz.h, true, origBindMap.get(p) || p.bindFramebuffer);
            }
          } catch (_) {}
          return ret;
        };
      }
    }
  })();

  // The game draws its own overlays (reload / heal pie timer, zone circles) onto the same canvas as the
  // map, so a screenshot would carry them into every timelapse. These helpers find and remove them.
  function isBigMapOpen() {
    const el = document.getElementById('big-map-close') || document.getElementById('ui-map-container');
    return !!(el && el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none');
  }

  function lumAt(d, w, x, y) {
    const i = (Math.round(y) * w + Math.round(x)) * 4;
    return d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
  }

  // Returns the pie timer centre (canvas px) if one is drawn, else null. Several independent signs must
  // all be present (dark disc, white arc, white digits, dark label bar below) so that map labels, white
  // roofs or dark water are not mistaken for it.
  function findPieTimer(ctx, w, h, dpr) {
    const cx = Math.round(w / 2);
    const y0 = Math.max(60 * dpr, Math.round(h * 0.2)), y1 = Math.min(h - 130 * dpr, Math.round(h * 0.46));
    if (y1 <= y0) return null;
    const x0 = Math.max(0, cx - Math.round(150 * dpr));
    const top = Math.max(0, Math.round(y0 - 60 * dpr));
    const bandW = Math.min(w - x0, Math.round(300 * dpr));
    const bandH = Math.min(h - top, Math.round(y1 - y0 + 150 * dpr));
    let img;
    try { img = ctx.getImageData(x0, top, bandW, bandH); } catch (_) { return null; }
    const d = img.data, bw = img.width, ox = cx - x0, oy = top;
    const L = (x, y) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= bw || y >= img.height) return 128;
      return lumAt(d, bw, x, y);
    };
    let best = null, bestScore = 0;
    for (let cy = y0; cy <= y1; cy += Math.max(2, Math.round(2 * dpr))) {
      let inner = 0, outer = 0, white = 0, dark = 0;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const li = L(ox + Math.cos(a) * 18 * dpr, cy - oy + Math.sin(a) * 18 * dpr);
        inner += li; if (li < 110) dark++;
        outer += L(ox + Math.cos(a) * 54 * dpr, cy - oy + Math.sin(a) * 54 * dpr);
      }
      for (let k = 0; k < 36; k++) {
        const a = (k / 36) * Math.PI * 2;
        if (L(ox + Math.cos(a) * 35 * dpr, cy - oy + Math.sin(a) * 35 * dpr) > 238) white++;
      }
      inner /= 12; outer /= 12;
      if (!(outer - inner > 30 && dark >= 10 && white >= 3 && white <= 30)) continue;
      // the label bar under the timer is darker than the map on both of its sides
      const by = cy - oy + 87.5 * dpr;
      let bar = 0, side = 0;
      for (let k = -4; k <= 4; k++) { bar += L(ox + k * 8 * dpr, by); }
      for (let k = 0; k < 5; k++) { side += L(ox - (110 + k * 6) * dpr, by) + L(ox + (110 + k * 6) * dpr, by); }
      bar /= 9; side /= 10;
      if (side - bar < 18) continue;
      const score = (outer - inner) + white * 6 + (side - bar);
      if (score > bestScore) { bestScore = score; best = { x: cx, y: cy }; }
    }
    return best;
  }

  // Draws over the white zone circle(s) the big map shows, using the zone the tracker recorded.
  function removeZoneRings(out) {
    const g = window.__DN_GAS__;
    if (!g || !g.mw || !g.mh) return;
    try {
      const ctx = out.getContext('2d', { willReadFrequently: true });
      const S = out.width;
      const img = ctx.getImageData(0, 0, S, S), d = img.data;
      const isWhite = (i) => d[i] > 205 && d[i + 1] > 205 && d[i + 2] > 205 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 45;
      const circles = [];
      if (g.r > 0) circles.push({ x: g.x, y: g.y, r: g.r });
      if (g.nr > 0) circles.push({ x: g.nx, y: g.ny, r: g.nr });
      for (const c of circles) {
        const cx = (c.x / g.mw) * S, cy = S - (c.y / g.mh) * S, rad = (c.r / g.mw) * S;
        if (rad < 8) continue;
        // Only touch the picture when a ring really is there (the crop may not line up exactly).
        let hit = 0, tot = 0;
        for (let k = 0; k < 180; k++) {
          const a = (k / 180) * Math.PI * 2;
          let any = false, inside = false;
          for (let dd = -3; dd <= 3 && !any; dd++) {
            const x = Math.round(cx + Math.cos(a) * (rad + dd)), y = Math.round(cy + Math.sin(a) * (rad + dd));
            if (x < 0 || y < 0 || x >= S || y >= S) break;
            inside = true;
            if (isWhite((y * S + x) * 4)) any = true;
          }
          if (inside) { tot++; if (any) hit++; }
        }
        if (tot < 40 || hit / tot < 0.6) continue;
        const steps = Math.ceil(rad * 6.2832 * 3);
        for (let k = 0; k < steps; k++) {
          const a = (k / steps) * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a);
          const at = (dd) => {
            const x = Math.round(cx + nx * (rad + dd)), y = Math.round(cy + ny * (rad + dd));
            return x < 0 || y < 0 || x >= S || y >= S ? -1 : (y * S + x) * 4;
          };
          const ia = at(-7), ib = at(7);
          if (ia < 0 || ib < 0 || isWhite(ia) || isWhite(ib)) continue;
          for (let dd = -4; dd <= 4; dd++) {
            const i = at(dd);
            if (i < 0 || !isWhite(i)) continue;
            const t = (dd + 7) / 14;
            for (let ch = 0; ch < 3; ch++) d[i + ch] = d[ia + ch] * (1 - t) + d[ib + ch] * t;
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    } catch (_) {}
  }

  let bigRetries = 0;
  function performCapture(kind) {
    const gc = findMainGameCanvas();
    if (!gc) return;
    const q = kind === 'big' ? 2 : 1;
    if (q <= capturedQuality) return;
    let src = gc, quality = q;
    if (kind === 'big') {
      src = document.createElement('canvas');
      src.width = gc.width; src.height = gc.height;
      const sctx = src.getContext('2d', { willReadFrequently: true });
      sctx.drawImage(gc, 0, 0);
      const timer = findPieTimer(src.getContext('2d', { willReadFrequently: true }), src.width, src.height, window.devicePixelRatio || 1);
      if (timer) {
        if (bigRetries < 8 && isBigMapOpen()) {
          bigRetries++;
          setTimeout(() => { if (isBigMapOpen()) pendingCapture = 'big'; }, 450);
        }
        return;
      }
    }
    const out = cropSquareFromCapture(src, kind);
    if (kind === 'big') removeZoneRings(out);
    try {
      const p = out.getContext('2d').getImageData(12, 12, 1, 1).data;
      if (p[3] < 200) return;
    } catch (_) { return; }
    capturedQuality = q;
    if (q >= 2) bigRetries = 0;
    storeCapturedCanvas(out, q, false);
  }

  if (!window.__DANONANE_RAF_HOOKED__) {
    window.__DANONANE_RAF_HOOKED__ = true;
    const origRAF = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = function(cb) {
      if (!pendingCapture) return origRAF(cb);
      const kind = pendingCapture;
      pendingCapture = null;
      return origRAF(function(ts) {
        cb(ts);
        try { performCapture(kind); } catch (_) {}
      });
    };
  }

  function isMatchActive() {
    const g = document.getElementById('ui-game');
    if (g) return getComputedStyle(g).display !== 'none';
    const menu = document.getElementById('start-menu') || document.getElementById('ui-start-overlay');
    if (menu && getComputedStyle(menu).display !== 'none') return false;
    const hp = document.getElementById('ui-health-counter') || document.getElementById('ui-top-left');
    return !!(hp && hp.getClientRects().length > 0);
  }

  let matchWasActive = false;
  setInterval(() => {
    const active = isMatchActive();
    if (active && !matchWasActive) {
      startNewMapCaptureMatch(Date.now());
      setTimeout(() => {
        if (isMatchActive() && capturedQuality < 1) pendingCapture = 'mini';
      }, 6500);
    }
    matchWasActive = active;
  }, 1500);

  let lastBigTrigger = 0;
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyM' || e.code === 'KeyG') {
      const now = Date.now();
      if (now - lastBigTrigger > 3000 && capturedQuality < 2 && isMatchActive()) {
        lastBigTrigger = now;
        bigRetries = 0;
        setTimeout(() => { pendingCapture = 'big'; }, 90);
      }
    }
  }, { passive: true });

  // === FALLBACK 13-MODE VECTOR RENDERER ===
  function makeRng(seed) {
    let s = (seed >>> 0) || 133742;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  const PLACES_STANDARD = [
    { name: 'Tarkhany', x: 112, y: 82 }, { name: 'Sweatbath', x: 602, y: 122 },
    { name: 'Ranchito Pollo', x: 356, y: 185 }, { name: 'Ytyk-Kyuyol', x: 162, y: 278 },
    { name: 'Fowl Forest', x: 520, y: 342 }, { name: 'The Killpit', x: 376, y: 452 },
    { name: 'Pineapple', x: 146, y: 562 }, { name: 'Todesfelde', x: 584, y: 604 }
  ];
  const PLACES_HALLOWEEN = [
    { name: 'Tarscary', x: 112, y: 82 }, { name: 'Bloodbath', x: 602, y: 122 },
    { name: 'Ranchito Muerto', x: 356, y: 185 }, { name: 'Strashnyy Prizrak', x: 162, y: 278 },
    { name: 'Haunted Hollow', x: 520, y: 342 }, { name: 'The Killpit', x: 376, y: 452 },
    { name: 'Pumpkin', x: 146, y: 562 }, { name: 'Fields of Death', x: 584, y: 604 }
  ];

  function drawJaggedIsland(ctx, pad, size, rng, fill, stroke, lw) {
    const steps = 48, min = pad, max = size - pad;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = min + (max - min) * (i / steps), y = min + (rng() - 0.5) * 8;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let i = 1; i <= steps; i++) {
      const y = min + (max - min) * (i / steps), x = max + (rng() - 0.5) * 8;
      ctx.lineTo(x, y);
    }
    for (let i = 1; i <= steps; i++) {
      const x = max - (max - min) * (i / steps), y = max + (rng() - 0.5) * 8;
      ctx.lineTo(x, y);
    }
    for (let i = 1; i < steps; i++) {
      const y = max - (max - min) * (i / steps), x = min + (rng() - 0.5) * 8;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
  }

  function renderDetailedMapBase(ctx, canvasSize, opts = {}) {
    const mode = MODE_PALETTES[opts.mode] ? opts.mode : 'classic';
    const pal = MODE_PALETTES[mode];
    const mapSize = opts.mapSize || 720;
    const s = canvasSize / mapSize;
    ctx.save();
    if (opts.zoom && opts.zoom > 1 && opts.focus) {
      ctx.translate(canvasSize / 2, canvasSize / 2);
      ctx.scale(opts.zoom, opts.zoom);
      ctx.translate(-opts.focus.x * s, -opts.focus.y * s);
    }

    if (opts.snapshotImg && opts.snapshotImg.complete && opts.snapshotImg.naturalWidth > 0) {
      ctx.drawImage(opts.snapshotImg, 0, 0, canvasSize, canvasSize);
    } else {
      const rng = makeRng(opts.seed || 20261221);
      ctx.fillStyle = pal.ocean;
      ctx.fillRect(0, 0, canvasSize, canvasSize);
      ctx.strokeStyle = pal.oceanGrid;
      ctx.lineWidth = Math.max(1, s);
      for (let g = 0; g <= mapSize; g += 45) {
        ctx.beginPath(); ctx.moveTo(g * s, 0); ctx.lineTo(g * s, canvasSize); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g * s); ctx.lineTo(canvasSize, g * s); ctx.stroke();
      }
      drawJaggedIsland(ctx, 42 * s, canvasSize, rng, pal.beach, pal.beachEdge, 2 * s);
      drawJaggedIsland(ctx, 56 * s, canvasSize, rng, pal.ground, null, 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(58 * s, 58 * s, (mapSize - 116) * s, (mapSize - 116) * s);
      ctx.clip();
      ctx.strokeStyle = pal.groundGrid;
      ctx.lineWidth = Math.max(0.8, 0.9 * s);
      for (let g = 45; g < mapSize; g += 45) {
        ctx.beginPath(); ctx.moveTo(g * s, 55 * s); ctx.lineTo(g * s, (mapSize - 55) * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(55 * s, g * s); ctx.lineTo((mapSize - 55) * s, g * s); ctx.stroke();
      }
      ctx.restore();

      const docks = [
        { x: 560, y: 12, w: 6, h: 36, bx: 553, by: 4, color: '#f4b24e' },
        { x: 18, y: 580, w: 34, h: 6, bx: 12, by: 573, color: '#f4b24e' },
        { x: 110, y: 668, w: 6, h: 36, bx: 103, by: 696, color: '#f4b24e' },
        { x: 378, y: 668, w: 6, h: 36, bx: 371, by: 696, color: '#f4b24e' },
        { x: 422, y: 668, w: 6, h: 36, bx: 415, by: 696, color: '#8ab058' }
      ];
      docks.forEach(d => {
        ctx.fillStyle = pal.dock;
        ctx.fillRect(d.x * s, d.y * s, d.w * s, d.h * s);
        ctx.fillStyle = d.color;
        ctx.fillRect(d.bx * s, d.by * s, 18 * s, 18 * s);
      });

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const drawRiver = (pts, width) => {
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p[0] * s, p[1] * s) : ctx.lineTo(p[0] * s, p[1] * s));
        ctx.strokeStyle = pal.riverBank; ctx.lineWidth = (width + 10) * s; ctx.stroke();
        ctx.strokeStyle = pal.river; ctx.lineWidth = width * s; ctx.stroke();
      };
      if (mode === 'faction') {
        drawRiver([[44, 355], [220, 368], [410, 345], [560, 362], [676, 352]], 34);
        [155, 360, 565].forEach(bx => {
          ctx.fillStyle = pal.dock;
          ctx.fillRect((bx - 12) * s, 328 * s, 24 * s, 56 * s);
        });
      } else {
        drawRiver([[46, 322], [116, 386], [235, 422], [356, 488], [442, 594], [520, 674]], 26);
        ctx.save(); ctx.translate(295 * s, 455 * s); ctx.rotate(0.48);
        ctx.fillStyle = pal.dock; ctx.fillRect(-10 * s, -22 * s, 20 * s, 44 * s);
        ctx.restore();
      }

      if (opts.showBuildings !== false) {
        ctx.fillStyle = pal.asphalt; ctx.fillRect(534 * s, 290 * s, 134 * s, 122 * s);
        ctx.fillStyle = '#e5c93a'; ctx.fillRect(664 * s, 304 * s, 6 * s, 96 * s);
        ctx.fillStyle = pal.roofDark;
        ctx.fillRect(552 * s, 304 * s, 52 * s, 26 * s);
        ctx.fillRect(612 * s, 304 * s, 42 * s, 26 * s);
        ctx.fillRect(584 * s, 376 * s, 68 * s, 26 * s);
        ctx.fillStyle = '#b44141';
        ctx.fillRect(560 * s, 344 * s, 16 * s, 8 * s);
        ctx.fillRect(622 * s, 348 * s, 16 * s, 8 * s);
        ctx.fillStyle = pal.roofBrown; ctx.fillRect(104 * s, 152 * s, 46 * s, 36 * s);
        ctx.fillStyle = pal.roofDark;
        ctx.fillRect(272 * s, 174 * s, 84 * s, 28 * s);
        ctx.fillRect(306 * s, 156 * s, 26 * s, 20 * s);
        ctx.fillStyle = pal.roofRed;
        ctx.fillRect(344 * s, 72 * s, 30 * s, 28 * s);
        ctx.fillRect(386 * s, 78 * s, 28 * s, 30 * s);
        ctx.fillRect(404 * s, 294 * s, 56 * s, 54 * s);
        ctx.fillStyle = pal.river; ctx.fillRect(236 * s, 522 * s, 28 * s, 38 * s);
        ctx.fillStyle = pal.roofGreen;
        ctx.fillRect(130 * s, 424 * s, 28 * s, 44 * s);
        ctx.fillRect(444 * s, 396 * s, 26 * s, 44 * s);
        ctx.fillStyle = pal.roofRed;
        ctx.fillRect(476 * s, 490 * s, 28 * s, 30 * s);
        ctx.fillRect(590 * s, 498 * s, 30 * s, 30 * s);
        [[148, 118], [568, 198], [546, 286], [242, 616], [548, 434]].forEach(([bx, by]) => {
          ctx.beginPath(); ctx.arc(bx * s, by * s, 9 * s, 0, Math.PI * 2);
          ctx.fillStyle = '#383a3b'; ctx.fill();
        });
      }

      for (let i = 0; i < 240; i++) {
        const tx = (68 + rng() * (mapSize - 136)) * s;
        const ty = (68 + rng() * (mapSize - 136)) * s;
        const type = rng();
        if (type < 0.62) {
          ctx.beginPath(); ctx.arc(tx, ty, (3.2 + rng() * 3.8) * s, 0, Math.PI * 2);
          ctx.fillStyle = rng() > 0.45 ? pal.tree : pal.treeDark; ctx.fill();
        } else if (type < 0.85) {
          ctx.beginPath(); ctx.arc(tx, ty, (2.4 + rng() * 2.5) * s, 0, Math.PI * 2);
          ctx.fillStyle = pal.rock; ctx.fill();
        } else {
          ctx.fillStyle = pal.dock; ctx.fillRect(tx, ty, 4.5 * s, 4.5 * s);
        }
      }

      if (opts.showPlaces !== false) {
        const places = mode === 'halloween' ? PLACES_HALLOWEEN : PLACES_STANDARD;
        ctx.font = `700 ${Math.max(10, Math.round(13 * s))}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        places.forEach(pl => {
          ctx.lineWidth = 3 * s;
          ctx.strokeStyle = 'rgba(0,0,0,0.72)';
          ctx.strokeText(pl.name, pl.x * s, pl.y * s);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(pl.name, pl.x * s, pl.y * s);
        });
      }
    }

    if (opts.dimAlpha && opts.dimAlpha > 0) {
      ctx.fillStyle = `rgba(9, 10, 16, ${opts.dimAlpha})`;
      ctx.fillRect(0, 0, canvasSize, canvasSize);
    }
    ctx.restore();
  }

  function renderZoneOverlay(ctx, canvasSize, zone, mapSize = 720, zoomOpts = {}) {
    if (!zone || !zone.r) return;
    const s = canvasSize / mapSize;
    ctx.save();
    if (zoomOpts.zoom && zoomOpts.zoom > 1 && zoomOpts.focus) {
      ctx.translate(canvasSize / 2, canvasSize / 2);
      ctx.scale(zoomOpts.zoom, zoomOpts.zoom);
      ctx.translate(-zoomOpts.focus.x * s, -zoomOpts.focus.y * s);
    }
    ctx.beginPath();
    ctx.rect(-mapSize * s, -mapSize * s, mapSize * 3 * s, mapSize * 3 * s);
    ctx.arc(zone.x * s, zone.y * s, zone.r * s, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(204, 24, 38, 0.28)';
    ctx.fill('evenodd');
    ctx.beginPath();
    ctx.arc(zone.x * s, zone.y * s, zone.r * s, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = Math.max(1.5, 2 * s);
    ctx.stroke();
    if (zone.nextR) {
      ctx.setLineDash([6 * s, 5 * s]);
      ctx.beginPath();
      ctx.arc(zone.nextX * s, zone.nextY * s, zone.nextR * s, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = Math.max(1, 1.3 * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  // === INSTANCE-ONLY HOOK FOR MATCH REVIEW TIMELAPSE CANVAS ===
  function hookTimelapseCanvasInstance(canvas, modalRoot) {
    if (canvas.__dnTimelapse) return;
    canvas.__dnTimelapse = true;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const orig = {
      clearRect: ctx.clearRect.bind(ctx),
      fillRect: ctx.fillRect.bind(ctx),
      beginPath: ctx.beginPath.bind(ctx),
      moveTo: ctx.moveTo.bind(ctx),
      lineTo: ctx.lineTo.bind(ctx),
      rect: ctx.rect.bind(ctx),
      arc: ctx.arc.bind(ctx),
      fill: ctx.fill.bind(ctx),
      stroke: ctx.stroke.bind(ctx)
    };

    const st = {
      drewBase: false,
      seenDotOrTrail: false,
      polyCount: 0,
      hasArc: false,
      allAxis: true,
      maxChain: 0,
      pts: [],
      coordSize: canvas.clientWidth || canvas.width
    };
    let lastX = 0, lastY = 0, chain = 0;

    function isFullCover(w, h) {
      const cw = canvas.width, ch = canvas.height;
      const dw = canvas.clientWidth || cw, dh = canvas.clientHeight || ch;
      return (w >= cw * 0.85 && h >= ch * 0.85) || (w >= dw * 0.85 && h >= dh * 0.85);
    }

    function resetFrame() {
      st.drewBase = false;
      st.seenDotOrTrail = false;
      st.polyCount = 0;
      st.hasArc = false;
      st.allAxis = true;
      st.maxChain = 0;
      st.pts = [];
      chain = 0;
    }

    function drawUpgradedBase(coordSize) {
      const prefs = loadPrefs();
      const modeKey = detectMode({ hint: modalRoot.__dnDetectedMode || 'classic' });
      const snapImg = getBestSnapshotImg(modalRoot.__dnMatchTs);
      renderDetailedMapBase(ctx, coordSize, {
        mode: modeKey,
        snapshotImg: snapImg,
        mapSize: 720,
        dimAlpha: prefs.dimAlpha || 0,
        showPlaces: true,
        showBuildings: true
      });
      st.drewBase = true;
    }

    ctx.clearRect = function(x, y, w, h) {
      if (isFullCover(w, h)) resetFrame();
      return orig.clearRect(x, y, w, h);
    };

    ctx.fillRect = function(x, y, w, h) {
      if (!st.seenDotOrTrail && isFullCover(w, h)) {
        resetFrame();
        const modeKey = detectMode({ hint: modalRoot.__dnDetectedMode || 'classic' });
        const pal = MODE_PALETTES[modeKey] || MODE_PALETTES.classic;
        const prev = ctx.fillStyle;
        ctx.fillStyle = pal.ocean;
        orig.fillRect(x, y, w, h);
        ctx.fillStyle = prev;
        return;
      }
      return orig.fillRect(x, y, w, h);
    };

    ctx.beginPath = function() {
      st.hasArc = false;
      st.allAxis = true;
      st.maxChain = 0;
      st.pts = [];
      chain = 0;
      return orig.beginPath();
    };

    ctx.moveTo = function(x, y) {
      lastX = x; lastY = y; chain = 0;
      if (!st.seenDotOrTrail && st.pts.length < 240) st.pts.push([x, y]);
      return orig.moveTo(x, y);
    };

    ctx.lineTo = function(x, y) {
      chain++;
      if (chain > st.maxChain) st.maxChain = chain;
      if (Math.abs(x - lastX) > 0.6 && Math.abs(y - lastY) > 0.6) st.allAxis = false;
      lastX = x; lastY = y;
      if (!st.seenDotOrTrail && st.pts.length < 240) st.pts.push([x, y]);
      return orig.lineTo(x, y);
    };

    ctx.rect = function(x, y, w, h) {
      if (!st.seenDotOrTrail && st.pts.length < 240) {
        st.pts.push([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
        st.maxChain = Math.max(st.maxChain, 4);
      }
      return orig.rect(x, y, w, h);
    };

    ctx.arc = function(x, y, r, sa, ea, ccw) {
      st.hasArc = true;
      st.seenDotOrTrail = true;
      if (!st.drewBase) {
        drawUpgradedBase(st.coordSize || canvas.clientWidth || canvas.width);
        orig.beginPath();
        orig.arc(x, y, r, sa, ea, ccw);
      }
      return orig.arc(x, y, r, sa, ea, ccw);
    };

    ctx.fill = function(...args) {
      if (!st.seenDotOrTrail && !st.hasArc && st.pts.length >= 4 && (!args.length || args[0] === 'nonzero')) {
        let minX = Infinity, maxX = -Infinity;
        for (let i = 0; i < st.pts.length; i++) {
          if (st.pts[i][0] < minX) minX = st.pts[i][0];
          if (st.pts[i][0] > maxX) maxX = st.pts[i][0];
        }
        const span = maxX - minX;
        const refSize = st.coordSize || canvas.clientWidth || canvas.width;
        if (span >= refSize * 0.65) {
          st.coordSize = Math.round(minX + maxX) || refSize;
          st.polyCount++;
          if (st.polyCount >= 2 && !st.drewBase) drawUpgradedBase(st.coordSize);
          orig.beginPath();
          return;
        }
      }
      st.seenDotOrTrail = true;
      return orig.fill(...args);
    };

    ctx.stroke = function(...args) {
      if (!st.seenDotOrTrail && !st.hasArc && st.allAxis && st.maxChain === 1 && st.pts.length >= 2) {
        orig.beginPath();
        return;
      }
      if (!st.hasArc && st.pts.length >= 2) {
        st.seenDotOrTrail = true;
        if (!st.drewBase) {
          drawUpgradedBase(st.coordSize || canvas.clientWidth || canvas.width);
          orig.beginPath();
          orig.moveTo(st.pts[0][0], st.pts[0][1]);
          for (let i = 1; i < st.pts.length; i++) orig.lineTo(st.pts[i][0], st.pts[i][1]);
        }
      }
      return orig.stroke(...args);
    };
  }

  function refreshModalRender(modalRoot) {
    const rng = modalRoot.querySelector('input[type="range"]');
    if (rng) rng.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function enhanceMatchReviewModal(canvas) {
    let modalRoot = canvas.parentElement;
    for (let i = 0; i < 6 && modalRoot; i++) {
      if (modalRoot.textContent && modalRoot.textContent.includes('Match Review & Map Timelapse')) break;
      modalRoot = modalRoot.parentElement;
    }
    if (!modalRoot || !modalRoot.textContent.includes('Match Review & Map Timelapse')) return;

    const snap = getBestSnapshotRecord(Date.now());
    const realMode = snap ? snap.mode : detectMode({});
    modalRoot.__dnDetectedMode = realMode;
    modalRoot.__dnMatchTs = snap ? snap.ts : Date.now();

    hookTimelapseCanvasInstance(canvas, modalRoot);

    if (modalRoot.dataset.dnEnhanced === '1') return;
    modalRoot.dataset.dnEnhanced = '1';

    const modeLabel = (MODE_PALETTES[realMode] || MODE_PALETTES.classic).label;
    const walker = document.createTreeWalker(modalRoot, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.trim() === 'CLASSIC') node.nodeValue = modeLabel;
      else if (node.nodeValue.includes('MAP TIMELAPSE (CLASSIC)')) {
        node.nodeValue = node.nodeValue.replace('CLASSIC', modeLabel);
      }
    }

    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;padding:6px 9px;background:#1c192b;border:1px solid #352f4d;border-radius:10px;font-size:12px;color:#e6e1f7;';
    const prefs = loadPrefs();

    const status = document.createElement('span');
    status.style.cssText = snap ? 'color:#38d98a;font-weight:700;' : 'color:#f5b942;font-weight:700;';
    status.textContent = snap ? `Real Map Captured (${modeLabel})` : `HD Fallback (${modeLabel} — tap M in-game to capture exact map)`;

    const select = document.createElement('select');
    select.style.cssText = 'background:#100f18;color:#fff;border:1px solid #3c3657;border-radius:6px;padding:3px 6px;font-size:12px;';
    [['auto', 'Mode: Auto'], ...Object.entries(MODE_PALETTES).map(([k, v]) => [k, 'Mode: ' + v.label])].forEach(([val, lbl]) => {
      const opt = document.createElement('option');
      opt.value = val; opt.textContent = lbl;
      if ((prefs.modeOverride || 'auto') === val) opt.selected = true;
      select.appendChild(opt);
    });
    select.onchange = () => { savePrefs({ modeOverride: select.value }); refreshModalRender(modalRoot); };

    const dimBtn = document.createElement('button');
    dimBtn.textContent = `Dim: ${Math.round((prefs.dimAlpha || 0) * 100)}%`;
    dimBtn.style.cssText = 'background:#28233c;color:#fff;border:1px solid #3c3657;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:12px;';
    dimBtn.onclick = () => {
      const cur = loadPrefs().dimAlpha || 0;
      const next = cur === 0 ? 0.25 : cur === 0.25 ? 0.45 : 0;
      savePrefs({ dimAlpha: next });
      dimBtn.textContent = `Dim: ${Math.round(next * 100)}%`;
      refreshModalRender(modalRoot);
    };

    const exportBtn = document.createElement('button');
    exportBtn.textContent = 'Export PNG';
    exportBtn.style.cssText = 'margin-left:auto;background:#ff4d94;color:#fff;border:none;border-radius:6px;padding:4px 9px;cursor:pointer;font-weight:600;font-size:12px;';
    exportBtn.onclick = () => {
      const a = document.createElement('a');
      a.download = `danonane-timelapse-${Date.now()}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };

    bar.append(status, select, dimBtn, exportBtn);
    canvas.parentElement.insertBefore(bar, canvas);
    refreshModalRender(modalRoot);
  }

  setInterval(() => {
    const canvases = document.getElementsByTagName('canvas');
    if (canvases.length <= 1) return;
    for (let i = 0; i < canvases.length; i++) {
      const c = canvases[i];
      if (!c.__dnTimelapse && c.width >= 300 && c.height >= 300 && Math.abs(c.width - c.height) <= 20) {
        enhanceMatchReviewModal(c);
      }
    }
  }, 700);

  window.__DANONANE_MAP_ENGINE__ = {
    version: '2.8.3',
    build: '2.8.3-r1',
    getCurrentMatchId: () => currentMatchId,
    MODE_PALETTES,
    normalizeMode,
    detectMode,
    getSnapshots,
    getBestSnapshotImg,
    getBestSnapshotRecord,
    loadPrefs,
    savePrefs,
    renderDetailedMapBase,
    renderZoneOverlay,
    getDimAlpha: () => loadPrefs().dimAlpha || 0
  };
})();
// === DANONANE_MAP_ENGINE_END ===


(function () {
  'use strict';
  if (window.__pinklineLoaded) return;
  window.__pinklineLoaded = true;

  const VERSION = '2.9.22';
  const STORE_KEY = 'pinkline.settings.v6';
  const FINDGAME_CACHE_KEY = 'pinkline.findgame.v2cache';
  const REPLAY_BOOKMARK_CODE = 'KeyH';
  const REPLAY_CINEMA_CODE = 'KeyJ';
  const NativeWS = window.WebSocket;
  const NativeFetch = window.fetch;

  /* Diagnostics & Logging */
  // Every log line is a structured entry so the Debug tab can filter, search and export it.
  //   src 'client'  - this script's own messages
  //   src 'console' - what the game page itself prints to the browser console (kept in memory only)
  //   src 'error'   - uncaught errors, unhandled promises and failed resource loads
  const DEBUG_LEVELS = ['info', 'warn', 'error', 'debug'];
  const DEBUG_SOURCES = [['all', 'All sources'], ['client', 'Client'], ['console', 'Game console'], ['error', 'Errors']];
  const DEBUG_MAX_ENTRIES = 600;   // kept in memory
  const DEBUG_RENDER_MAX = 400;    // drawn at once, so a long session never slows the menu down
  const debugEntries = [];
  const debugStats = { total: 0, info: 0, warn: 0, error: 0, debug: 0, suppressed: 0, startedAt: Date.now() };
  const debugView = { levels: { info: true, warn: true, error: true, debug: true }, src: 'all', query: '', paused: false, follow: true };
  const ui = {};
  let debugSeq = 0;
  let debugRenderTimer = 0;

  const debugP2 = (n) => String(n).padStart(2, '0');
  function debugTime(t) {
    const d = new Date(t);
    return `${debugP2(d.getHours())}:${debugP2(d.getMinutes())}:${debugP2(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}`;
  }
  // Query strings can carry room codes or tokens, so they are dropped from anything that leaves the menu.
  const stripUrlQuery = (text) => String(text).replace(/(\b(?:wss?|https?|blob):\/\/[^\s?]+)\?\S*/g, '$1');
  function formatDebugEntry(e) {
    return `[${debugTime(e.t)}] [${e.level.toUpperCase()}] [${e.src}] ${e.msg}`;
  }
  function addDebugLog(msg, level = 'info', src = 'client') {
    const lv = DEBUG_LEVELS.includes(level) ? level : 'info';
    debugEntries.push({ id: ++debugSeq, t: Date.now(), level: lv, src, msg: String(msg) });
    debugStats.total++;
    debugStats[lv]++;
    if (debugEntries.length > DEBUG_MAX_ENTRIES) debugEntries.shift();
    scheduleDebugRender();
  }
  function debugEntryVisible(e) {
    if (!debugView.levels[e.level]) return false;
    if (debugView.src !== 'all' && e.src !== debugView.src) return false;
    return !debugView.query || `${e.src} ${e.level} ${e.msg}`.toLowerCase().includes(debugView.query);
  }
  const getVisibleDebugEntries = () => debugEntries.filter(debugEntryVisible);
  // Lines this script wrote plus real errors. Game console output is left out because it can hold private details.
  const getShareableDebugText = () => debugEntries.filter((e) => e.src !== 'console').slice(-100).map((e) => stripUrlQuery(formatDebugEntry(e))).join('\n');

  function scheduleDebugRender() {
    if (debugRenderTimer || !ui.debugLogEl || debugView.paused) return;
    debugRenderTimer = setTimeout(() => { debugRenderTimer = 0; renderDebugLog(); }, 120);
  }
  function renderDebugLog() {
    const el = ui.debugLogEl;
    if (!el) return;
    const list = getVisibleDebugEntries();
    const frag = document.createDocumentFragment();
    if (!list.length) {
      const row = document.createElement('div');
      row.className = 'log-line debug';
      row.textContent = debugEntries.length ? 'No log lines match the current filters.' : 'Waiting for log entries…';
      frag.appendChild(row);
    }
    for (const e of list.slice(-DEBUG_RENDER_MAX)) {
      const row = document.createElement('div');
      row.className = `log-line ${e.level} src-${e.src}`;
      const time = document.createElement('span');
      time.className = 'log-time';
      time.textContent = debugTime(e.t);
      const src = document.createElement('span');
      src.className = 'log-src';
      src.textContent = e.src === 'console' ? 'PAGE' : e.src === 'error' ? 'ERR' : 'CLIENT';
      const body = document.createElement('span');
      body.className = 'log-msg';
      body.textContent = e.msg;
      row.append(time, src, body);
      frag.appendChild(row);
    }
    // Keep the reader's place when they have scrolled up (not following the newest line).
    const prevTop = el.scrollTop;
    el.replaceChildren(frag);
    el.scrollTop = debugView.follow ? el.scrollHeight : prevTop;
    if (ui.debugCountEl) {
      ui.debugCountEl.textContent = `${list.length} of ${debugEntries.length} lines · ${debugStats.warn} warnings · ${debugStats.error} errors this session`
        + (debugStats.suppressed ? ` · ${debugStats.suppressed} flooded lines skipped` : '');
    }
  }
  function clearDebugLogs() {
    debugEntries.length = 0;
    renderDebugLog();
  }

  /* Live game console capture (in memory only; never saved or sent anywhere) */
  const consoleFlood = { windowStart: 0, count: 0 };
  // Lets lines through at a sane rate so a game that spams the console can't fill the buffer or slow the page down.
  function allowConsoleLine() {
    const now = Date.now();
    if (now - consoleFlood.windowStart > 1000) { consoleFlood.windowStart = now; consoleFlood.count = 0; }
    if (consoleFlood.count >= 40) { debugStats.suppressed++; return false; }
    consoleFlood.count++;
    return true;
  }
  function describeConsoleArg(a) {
    try {
      if (typeof a === 'string') return a;
      if (a instanceof Error) return a.stack ? a.stack.split('\n').slice(0, 3).join(' | ') : `${a.name}: ${a.message}`;
      if (a === null || a === undefined || (typeof a !== 'object' && typeof a !== 'function')) return String(a);
      if (typeof a === 'function') return `[function ${a.name || 'anonymous'}]`;
      if (Array.isArray(a)) return `[Array(${a.length})]`;
      if (a.nodeType === 1) return `<${String(a.tagName).toLowerCase()}${a.id ? '#' + a.id : ''}>`;
      // Plain objects: show a few primitive values without running any getters.
      const keys = Object.keys(a);
      const parts = keys.slice(0, 6).map((k) => {
        const v = Object.getOwnPropertyDescriptor(a, k)?.value;
        return typeof v === 'object' || typeof v === 'function' ? `${k}: …` : `${k}: ${String(v).slice(0, 40)}`;
      });
      return `{${parts.join(', ')}${keys.length > 6 ? ', …' : ''}}`;
    } catch (_) {
      return '[unreadable]';
    }
  }
  function captureConsoleLine(level, args) {
    if (!allowConsoleLine()) return;
    let list = Array.from(args);
    // console.log('%cstyled', 'css'): drop the %c markers and the CSS strings that follow them.
    if (typeof list[0] === 'string' && list[0].includes('%c')) {
      const n = (list[0].match(/%c/g) || []).length;
      list = [list[0].replace(/%c/g, ''), ...list.slice(1 + n)];
    }
    const msg = list.map(describeConsoleArg).join(' ').trim();
    if (!msg) return;
    addDebugLog(msg.length > 600 ? msg.slice(0, 600) + '…' : msg, level, 'console');
  }
  (function installConsoleCapture() {
    const levels = { log: 'info', info: 'info', debug: 'debug', warn: 'warn', error: 'error' };
    for (const [method, level] of Object.entries(levels)) {
      const original = console[method];
      if (typeof original !== 'function') continue;
      console[method] = function (...args) {
        try { if (S.debug.captureConsole) captureConsoleLine(level, args); } catch (_) {}
        return original.apply(this, args);
      };
    }
  })();

  window.addEventListener('error', (e) => {
    if (e.target && e.target !== window && (e.target.src || e.target.href)) {
      // A failed <img>/<script>/<video> load (these errors don't bubble, so this listener captures).
      if (allowConsoleLine()) addDebugLog(`Failed to load <${String(e.target.tagName).toLowerCase()}>: ${stripUrlQuery(e.target.currentSrc || e.target.src || e.target.href)}`, 'warn', 'error');
      return;
    }
    addDebugLog(`Uncaught Error: ${e.message} at ${stripUrlQuery(e.filename)}:${e.lineno}`, 'error', 'error');
  }, true);
  window.addEventListener('unhandledrejection', (e) => {
    addDebugLog(`Unhandled Promise: ${e.reason}`, 'error', 'error');
  });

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

  /* Helpers */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // Run non-urgent startup work once the browser is idle so it doesn't compete with the game loading.
  const whenIdle = (fn, timeout = 3000) => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => fn(), { timeout });
    else setTimeout(fn, 1500);
  };
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtTime = (sec) => {
    if (isNaN(sec) || sec < 0) return '00:00';
    return pad2(Math.floor(sec / 60)) + ':' + pad2(Math.floor(sec % 60));
  };
  const fmtShortDuration = (ms) => {
    const sec = Math.max(0, Math.floor((ms || 0) / 1000));
    return Math.floor(sec / 60) + ':' + pad2(sec % 60);
  };
  const fmtBytes = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const replayBytes = (rec) => {
    let n = 0;
    for (const p of rec.packets || []) n += p.d ? p.d.byteLength || p.d.length || 0 : 0;
    return n;
  };
  const totalReplayBytes = () => replay.list.reduce((a, r) => a + replayBytes(r), 0);
  const SORT_OPTIONS = [
    ['newest', 'Newest'],
    ['oldest', 'Oldest'],
    ['longest', 'Longest'],
    ['kills', 'Most kills'],
  ];
  const keyName = (code) =>
    code
      .replace(/^Key/, '')
      .replace(/^Digit/, '')
      .replace(/^(Shift|Control|Alt)(Left|Right)$/, '$2 $1')
      .replace(/([a-z])([A-Z])/g, '$1 $2');

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }

  // Line icons for buttons, drawn in the text colour (emoji look different on every computer).
  const ICONS = {
    play: 'M7 5l12 7-12 7z', pause: 'M8 5v14M16 5v14', prev: 'M18 6l-9 6 9 6zM6 6v12', next: 'M6 6l9 6-9 6zM18 6v12',
    loop: 'M17 3l3 3-3 3M4 12V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 12v3a3 3 0 0 1-3 3H4', video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3z',
    plus: 'M12 5v14M5 12h14', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', edit: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', share: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', paste: 'M12 4v11M8 11l4 4 4-4M5 17v3h14v-3',
    save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', folder: 'M3 6h6l2 2h10v11H3z', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6', list: 'M4 6h11M4 12h11M4 18h7M18 14v7M14.5 17.5h7',
  };

  function setLabel(el, name, text) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'ico ico-' + name + (text ? ' lead' : ''));
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', ICONS[name]);
    svg.append(path);
    el.replaceChildren(svg);
    if (text) el.append(document.createTextNode(text));
    return el;
  }

  // Fills a slider's track up to its thumb (the Midnight look).
  function paintRange(input) {
    const min = Number(input.min) || 0;
    const max = input.max === '' ? 100 : Number(input.max);
    const fill = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--fill', fill + '%');
  }

  function isVisibleEl(el) {
    if (!el || !el.isConnected) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function uint8ToBase64(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUint8(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function normalizePacketBytes(raw) {
    if (raw instanceof Uint8Array) return raw;
    if (raw instanceof ArrayBuffer) return new Uint8Array(raw);
    if (ArrayBuffer.isView(raw)) return new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
    if (Array.isArray(raw)) return new Uint8Array(raw);
    if (typeof raw === 'string') {
      try { return base64ToUint8(raw); } catch (_) {}
    }
    if (raw && typeof raw === 'object') {
      const keys = Object.keys(raw);
      const len = keys.length;
      const out = new Uint8Array(len);
      for (let i = 0; i < len; i++) out[i] = raw[i] & 255;
      return out;
    }
    return new Uint8Array(0);
  }

  /* Random username */
  const NAME_FIRST = ['Silent', 'Rapid', 'Lucky', 'Frozen', 'Shadow', 'Neon', 'Turbo', 'Sneaky', 'Cosmic', 'Mighty', 'Crimson', 'Electric', 'Sleepy', 'Golden', 'Rogue', 'Pixel', 'Iron', 'Wild', 'Ghost', 'Solar'];
  const NAME_SECOND = ['Fox', 'Wolf', 'Panda', 'Falcon', 'Tiger', 'Otter', 'Raven', 'Shark', 'Viper', 'Badger', 'Lynx', 'Yeti', 'Comet', 'Ninja', 'Pilot', 'Wizard', 'Rhino', 'Gecko', 'Moose', 'Penguin'];
  const NAME_MAX = 16; // survev.io's limit

  function randomUsername(previous) {
    const below = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
    const name = NAME_FIRST[below(NAME_FIRST.length)] + NAME_SECOND[below(NAME_SECOND.length)];
    const full = (name + (10 + below(90))).slice(0, NAME_MAX);
    return full === previous ? randomUsername(previous) : full;
  }

  // One of the player's own names, not the same one twice in a row. Empty list gives ''.
  function pickUsername(list, previous) {
    const others = list.filter((name) => name !== previous);
    const from = others.length ? others : list;
    return from.length ? from[crypto.getRandomValues(new Uint32Array(1))[0] % from.length] : '';
  }

  // Adds the typed names (commas separate several) to the list, without repeats.
  function addUsernames(list, typed) {
    const next = [...list];
    for (const part of typed.split(',')) {
      const name = part.trim().slice(0, NAME_MAX);
      if (name && !next.includes(name) && next.length < 50) next.push(name);
    }
    return next;
  }

  // In a team, survev.io keeps its own copy of your name. Do what a player does: click your own
  // name, type the new one and press the tick.
  function renameInTeam(name) {
    const list = document.querySelector('#team-menu-member-list');
    if (!list) return false;
    list.querySelector('.name-self')?.click(); // swaps your name for a text box
    const box = list.querySelector('.name-self-input');
    if (!box) return false;
    box.value = name;
    list.querySelector('.icon-submit-name-change')?.click();
    return true;
  }

  // Puts the name in the game's own name boxes, and fires the events the game saves it on.
  // Returns false when there is no name box on the page.
  function applyUsername(name) {
    const boxes = document.querySelectorAll('#player-name-input-solo, #player-name-input-team');
    for (const box of boxes) {
      box.value = name;
      for (const type of ['input', 'change', 'keyup', 'blur']) box.dispatchEvent(new Event(type, { bubbles: true }));
    }
    try {
      const config = JSON.parse(localStorage.getItem('surviv_config') || '{}');
      config.playerName = name;
      localStorage.setItem('surviv_config', JSON.stringify(config));
    } catch (_) {}
    const inTeam = renameInTeam(name); // last, so the team gets it after the start-screen box has saved
    return inTeam || boxes.length > 0;
  }
  /* Post-Game Map Timelapse & Weapon Breakdown Engine */
  const MATCH_HISTORY_KEY = 'pinkline.matches.v1';
  const MAX_MATCH_HISTORY = 15;
  const SURVEV_MSG = { JOINED: 5, UPDATE: 6, KILL: 7, GAME_OVER: 8, MAP: 10, PLAYER_STATS: 14 };
  const SURVEV_PARTIAL_SIZES = { 1: 6, 2: 6, 3: 4, 4: 8, 5: 4, 6: 2, 7: 0, 8: 0, 9: 8, 10: 5, 11: 1 };

  const MAP_THEMES = {
    main:      { label: 'Classic',    ocean: '#1b476b', deepOcean: '#143754', beach: '#cfb276', grass: '#6f9c42', grassAlt: '#648f3a', grid: 'rgba(255,255,255,0.06)', river: '#27669c', riverBank: '#b59d65', trail: '#38bdf8' },
    woods:     { label: 'Woods',      ocean: '#16374a', deepOcean: '#102938', beach: '#a39162', grass: '#3b662f', grassAlt: '#325928', grid: 'rgba(255,255,255,0.05)', river: '#205570', riverBank: '#8a7a52', trail: '#86efac' },
    desert:    { label: 'Desert',     ocean: '#25556e', deepOcean: '#1b4054', beach: '#d9ba7b', grass: '#c29754', grassAlt: '#b38948', grid: 'rgba(0,0,0,0.08)',       river: '#326f8a', riverBank: '#b3955a', trail: '#fef08a' },
    cobalt:    { label: 'Cobalt',     ocean: '#16304d', deepOcean: '#0f2338', beach: '#8096ab', grass: '#446687', grassAlt: '#3a5978', grid: 'rgba(255,255,255,0.07)', river: '#25507d', riverBank: '#6c8196', trail: '#67e8f9' },
    faction:   { label: '50v50',      ocean: '#194366', deepOcean: '#12324d', beach: '#c4ab74', grass: '#59853b', grassAlt: '#4f7834', grid: 'rgba(255,255,255,0.06)', river: '#275c8f', riverBank: '#ab9461', trail: '#f472b6' },
    snow:      { label: 'Winter',     ocean: '#1f435c', deepOcean: '#173347', beach: '#b8cad6', grass: '#d7e4ed', grassAlt: '#c6d6e3', grid: 'rgba(15,23,42,0.08)',    river: '#3d799e', riverBank: '#9cb2c2', trail: '#fb7185' },
    winter:    { label: 'Winter',     ocean: '#1f435c', deepOcean: '#173347', beach: '#b8cad6', grass: '#d7e4ed', grassAlt: '#c6d6e3', grid: 'rgba(15,23,42,0.08)',    river: '#3d799e', riverBank: '#9cb2c2', trail: '#fb7185' },
    halloween: { label: 'Halloween',  ocean: '#19152b', deepOcean: '#110e1f', beach: '#5c4a59', grass: '#372845', grassAlt: '#2e213b', grid: 'rgba(255,255,255,0.06)', river: '#472a57', riverBank: '#4f3f4d', trail: '#fb923c' },
    savannah:  { label: 'Savannah',   ocean: '#1f4a63', deepOcean: '#16374a', beach: '#ccb06c', grass: '#9c8a3e', grassAlt: '#8c7b34', grid: 'rgba(0,0,0,0.07)',       river: '#2c6687', riverBank: '#b09658', trail: '#fde047' },
    potato:    { label: 'Potato',     ocean: '#1b476b', deepOcean: '#143754', beach: '#c9af73', grass: '#6f913d', grassAlt: '#638235', grid: 'rgba(255,255,255,0.06)', river: '#27669c', riverBank: '#b09862', trail: '#facc15' },
    spring:    { label: 'Spring',     ocean: '#1d4b70', deepOcean: '#153854', beach: '#d6be85', grass: '#74a84f', grassAlt: '#669644', grid: 'rgba(255,255,255,0.06)', river: '#2c6ea3', riverBank: '#bda772', trail: '#f9a8d4' },
    turkey:    { label: 'Turkey',     ocean: '#1b4366', deepOcean: '#13314a', beach: '#c9a66b', grass: '#7c8a3c', grassAlt: '#6e7a34', grid: 'rgba(255,255,255,0.06)', river: '#275e8c', riverBank: '#b08f5a', trail: '#fb923c' },
  };

  function getMapTheme(mapName) {
    const raw = String(mapName || 'main').toLowerCase().trim();
    for (const [k, v] of Object.entries(MAP_THEMES)) {
      if (raw === k || raw.includes(k)) return v;
    }
    const clean = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : 'Classic';
    return { ...MAP_THEMES.main, label: clean };
  }

  class SurvevBitReader {
    constructor(bytes) {
      this.bytes = bytes;
      this.bitIndex = 0;
    }
    readBits(n) {
      if (n <= 0) return 0;
      if (this.bitIndex + n > this.bytes.length * 8) throw new RangeError('EOF');
      let val = 0;
      for (let i = 0; i < n; i++) {
        if ((this.bytes[this.bitIndex >> 3] >> (this.bitIndex & 7)) & 1) val |= (1 << i);
        this.bitIndex++;
      }
      return val >>> 0;
    }
    readBoolean() { return this.readBits(1) === 1; }
    readUint8() { return this.readBits(8); }
    readUint16() { return this.readBits(16); }
    readUint32() { return this.readBits(32); }
    readFloat32() {
      const align = this.bitIndex & 7;
      if (align) this.bitIndex += 8 - align;
      if (this.bitIndex + 32 > this.bytes.length * 8) throw new RangeError('EOF');
      const dv = new DataView(this.bytes.buffer, this.bytes.byteOffset + (this.bitIndex >> 3), 4);
      this.bitIndex += 32;
      return dv.getFloat32(0, true);
    }
    readFloat(min, max, bits) {
      const range = (1 << bits) - 1;
      return min + (this.readBits(bits) / range) * (max - min);
    }
    readMapPos(bits = 16) {
      return { x: this.readFloat(0, 1024, bits), y: this.readFloat(0, 1024, bits) };
    }
    readVec(minX, minY, maxX, maxY, bits) {
      return { x: this.readFloat(minX, maxX, bits), y: this.readFloat(minY, maxY, bits) };
    }
    readUnitVec(bits = 8) {
      return this.readVec(-1.0001, -1.0001, 1.0001, 1.0001, bits);
    }
    readString(maxLen) {
      let out = '';
      if (maxLen != null) {
        let ended = false;
        for (let i = 0; i < maxLen; i++) {
          const c = this.readUint8();
          if (c === 0) ended = true;
          if (!ended) out += String.fromCharCode(c);
        }
        return out;
      }
      while (true) {
        const c = this.readUint8();
        if (c === 0) break;
        out += String.fromCharCode(c);
      }
      return out;
    }
    readAlignToNextByte() {
      const off = 8 - (this.bitIndex & 7);
      if (off < 8) this.bitIndex += off;
    }
    skipBytes(n) {
      this.bitIndex += n * 8;
      if (this.bitIndex > this.bytes.length * 8) throw new RangeError('EOF');
    }
  }

  function decodeSurvevPacket(bytes, state) {
    if (!bytes || bytes.length < 2) return null;
    const r = new SurvevBitReader(bytes);
    const msgType = r.readUint8();

    if (msgType === SURVEV_MSG.JOINED) {
      const teamMode = r.readUint8();
      const playerId = r.readUint16();
      if (playerId) state.playerId = playerId;
      state.teamMode = teamMode;
      return { kind: 'joined', playerId, teamMode };
    }

    if (msgType === SURVEV_MSG.MAP) {
      const mapName = r.readString(24).replace(/\0.*$/, '').trim() || 'main';
      const seed = r.readUint32();
      const width = r.readUint16();
      const height = r.readUint16();
      const shoreInset = r.readUint16();
      const grassInset = r.readUint16();
      const map = { mapName, seed, width, height, shoreInset, grassInset, rivers: [], places: [], objs: [] };
      const startBit = r.bitIndex;
      const layouts = [
        { loopedBits: 8, alignRiver: false },
        { loopedBits: 1, alignRiver: true },
        { loopedBits: 1, alignRiver: false },
        { loopedBits: 8, alignRiver: true },
      ];
      for (const cfg of layouts) {
        r.bitIndex = startBit;
        const rivers = [], places = [];
        let ok = true;
        try {
          const riverCount = r.readUint8();
          if (riverCount > 24) throw new RangeError('rivers');
          for (let i = 0; i < riverCount; i++) {
            const w = r.readUint8();
            const looped = !!r.readBits(cfg.loopedBits);
            const ptCount = r.readUint8();
            if (ptCount > 128) throw new RangeError('pts');
            const pts = [];
            for (let j = 0; j < ptCount; j++) pts.push(r.readMapPos(16));
            if (cfg.alignRiver) r.readAlignToNextByte();
            rivers.push({ w, looped, pts });
          }
          const placeCount = r.readUint8();
          if (placeCount > 40) throw new RangeError('places');
          for (let i = 0; i < placeCount; i++) {
            const name = r.readString();
            if (!name || name.length > 48 || /[^\x20-\x7e]/.test(name)) throw new RangeError('placeName');
            const pos = r.readVec(0, 0, 1, 1, 16);
            places.push({ name, x: pos.x, y: pos.y });
          }
        } catch (_) { ok = false; }
        if (ok) {
          map.rivers = rivers;
          map.places = places;
          try {
            const objCount = r.readUint16();
            for (let i = 0; i < objCount && i < 2500; i++) {
              const pos = r.readMapPos(16);
              const scale = r.readFloat(0.125, 2.5, 8);
              r.readBits(12);
              const ori = r.readBits(2);
              r.readAlignToNextByte();
              map.objs.push({ x: +pos.x.toFixed(1), y: +pos.y.toFixed(1), s: +scale.toFixed(2), o: ori });
            }
          } catch (_) {}
          break;
        }
      }
      state.map = map;
      try {
        window.__DN_MAP_RIVERS__ = { mw: width || 720, mh: height || 720, rivers: map.rivers };
        window.__DANONANE_ARM_MAP_CAPTURE__?.();
      } catch (_) {}
      return { kind: 'map', map };
    }

    if (msgType === SURVEV_MSG.GAME_OVER) {
      r.readUint8(); // teamId
      const teamRank = r.readUint8();
      r.readUint8(); // gameOver
      r.readUint8(); // winningTeamId
      const count = r.readUint8();
      const rows = [];
      for (let i = 0; i < count; i++) {
        rows.push({
          playerId: r.readUint16(),
          timeAlive: r.readUint16(),
          kills: r.readUint8(),
          dead: !!r.readUint8(),
          damageDealt: r.readUint16(),
          damageTaken: r.readUint16(),
        });
      }
      return { kind: 'gameover', teamRank, rows };
    }

    if (msgType === SURVEV_MSG.PLAYER_STATS) {
      const row = {
        playerId: r.readUint16(),
        timeAlive: r.readUint16(),
        kills: r.readUint8(),
        dead: !!r.readUint8(),
        damageDealt: r.readUint16(),
        damageTaken: r.readUint16(),
      };
      return { kind: 'playerstats', row };
    }

    if (msgType === SURVEV_MSG.UPDATE) {
      const flags = r.readUint16();
      if (flags & 1) {
        const delCount = r.readUint16();
        r.skipBytes(delCount * 2);
      }

      const enemies = [];
      const loot = [];
      const bodies = [];
      const obstacles = [];
      let pos = null;

      // Every object starts with: type(8) id(16) <partial data> [align] and, for newly seen
      // objects, <full data> [align]. Layout follows survev's objectSerializeFns.
      const readPart = (objType, objId) => {
        switch (objType) {
          case 1: { // Player
            const p = r.readMapPos(16);
            const dir = r.readUnitVec(8);
            if (objId === state.playerId) pos = p;
            else enemies.push({ id: objId, x: +p.x.toFixed(1), y: +p.y.toFixed(1), dx: +dir.x.toFixed(2), dy: +dir.y.toFixed(2) });
            break;
          }
          case 2: { // Obstacle
            const p = r.readMapPos(16);
            const ori = r.readBits(2);
            const sc = r.readFloat(0.125, 2.5, 8);
            obstacles.push({ id: objId, x: +p.x.toFixed(1), y: +p.y.toFixed(1), s: +sc.toFixed(2), o: ori });
            break;
          }
          case 3: { // Loot
            const p = r.readMapPos(16);
            loot.push({ id: objId, x: +p.x.toFixed(1), y: +p.y.toFixed(1) });
            break;
          }
          case 4: r.readMapPos(16); r.readBits(12); r.readBits(2); break; // LootSpawner (unused)
          case 5: { // DeadBody
            const p = r.readMapPos(16);
            bodies.push({ id: objId, x: +p.x.toFixed(1), y: +p.y.toFixed(1) });
            break;
          }
          case 6: { // Building: ceilingDead, occupied, ceilingDamaged, hasPuzzle [solved, errSeq]
            r.readBits(3);
            if (r.readBoolean()) { r.readBits(1); r.readBits(7); }
            break;
          }
          case 7: case 8: break; // Structure, Decal: nothing in the partial data
          case 9: r.readMapPos(16); r.readBits(10); r.readBits(14); break; // Projectile
          case 10: r.readMapPos(16); r.readBits(8); break; // Smoke
          case 11: r.readBits(8); break; // Airdrop
          default: throw new RangeError('unknown object type');
        }
      };
      const readFull = (objType) => {
        switch (objType) {
          case 1: { // Player
            r.readBits(50); // outfit, backpack, helmet, chest, activeWeapon (10 bits each)
            r.readBits(2); r.readBits(2); // layer, dead+downed
            r.readBits(4); r.readBits(3); // animType, animSeq
            r.readBits(3); r.readBits(3); // actionType, actionSeq
            r.readBits(3); // wearingPan, healEffect, lastStandEffect
            if (r.readBoolean()) { r.readBits(2); r.readBits(10); } // frozen
            if (r.readBoolean()) { r.readBits(2); r.readBits(3); } // haste
            if (r.readBoolean()) r.readBits(10); // action item
            if (r.readBoolean()) r.readBits(8); // scale
            if (r.readBoolean()) r.readBits(10); // role
            if (r.readBoolean()) { // perks
              const n = r.readBits(3);
              for (let i = 0; i < n; i++) { r.readBits(10); r.readBits(1); }
            }
            break;
          }
          case 2: { // Obstacle
            r.readBits(8); r.readBits(12); r.readBits(2); r.readBits(1);
            if (r.readBoolean()) r.readBits(8); // door: open, canUse, locked, seq(5)
            if (r.readBoolean()) r.readBits(8); // button: onOff, canUse, seq(6)
            if (r.readBoolean()) r.readBits(16); // puzzle piece parent
            if (r.readBoolean()) r.readBits(16); // skin player id
            break;
          }
          case 3: { // Loot
            r.readBits(10); r.readBits(8); r.readBits(2); r.readBits(2);
            if (r.readBoolean()) r.readBits(16);
            break;
          }
          case 4: break;
          case 5: r.readBits(8); r.readBits(16); break; // DeadBody
          case 6: r.readMapPos(16); r.readBits(12); r.readBits(2); r.readBits(2); break; // Building
          case 7: { // Structure
            r.readMapPos(16); r.readBits(12); r.readBits(2); r.readBits(2);
            r.readBits(16); r.readBits(16); // two layer object ids
            break;
          }
          case 8: r.readMapPos(16); r.readBits(8); r.readBits(12); r.readBits(2); r.readBits(2); r.readBits(8); break; // Decal
          case 9: r.readBits(10); r.readBits(2); break; // Projectile
          case 10: r.readBits(2); r.readBits(6); break; // Smoke
          case 11: r.readMapPos(16); break; // Airdrop
          default: throw new RangeError('unknown object type');
        }
      };

      try {
        if (flags & 2) {
          const n = r.readUint16();
          if (n > 4000) throw new RangeError('too many objects');
          for (let i = 0; i < n; i++) {
            const objType = r.readUint8();
            const objId = r.readUint16();
            readPart(objType, objId);
            r.readAlignToNextByte();
            readFull(objType);
            r.readAlignToNextByte();
          }
        }
        const partCount = r.readUint16();
        if (partCount > 4000) throw new RangeError('too many objects');
        for (let i = 0; i < partCount; i++) {
          const objType = r.readUint8();
          const objId = r.readUint16();
          readPart(objType, objId);
          r.readAlignToNextByte();
        }
      } catch (_) {
        // Keep what was read before the problem; the zone data after it cannot be trusted.
        state.updateErrors = (state.updateErrors || 0) + 1;
        return { kind: 'update', pos, enemies, loot, bodies, obstacles, gasData: null, gasT: null };
      }

      if (flags & 4) {
        const apid = r.readUint16();
        if (!state.playerId && apid) state.playerId = apid;
      }

      // Active player data (health, boost, zoom, action, inventory, weapons, spectators)
      let gasData = null;
      let gasT = null;
      let healthVal = null;
      let boostVal = null;
      try {
        if (r.readBoolean()) healthVal = Math.round(r.readFloat(0, 100, 8));
        if (r.readBoolean()) boostVal = Math.round(r.readFloat(0, 100, 8));
        if (r.readBoolean()) r.readBits(8);
        if (r.readBoolean()) r.readBits(32);
        if (r.readBoolean()) { // inventory: scope + 25 bag items
          r.readBits(10);
          for (let i = 0; i < 25; i++) { if (r.readBoolean()) r.readBits(9); }
        }
        if (r.readBoolean()) r.readBits(74);
        if (r.readBoolean()) r.readBits(8);
        r.readAlignToNextByte();
        if (flags & 8) {
          const mode = r.readUint8();
          const duration = r.readFloat32();
          const posOld = r.readMapPos(16);
          const posNew = r.readMapPos(16);
          const radOld = r.readFloat(0, 2048, 16);
          const radNew = r.readFloat(0, 2048, 16);
          gasData = { mode, duration, posOld, posNew, radOld, radNew };
        }
        if (flags & 16) gasT = r.readFloat(0, 1, 16);
      } catch (_) { gasData = null; gasT = null; }

      return { kind: 'update', pos, enemies, loot, bodies, obstacles, gasData, gasT, health: healthVal, boost: boostVal };
    }

    return null;
  }

  // The game packs several messages into one frame: Update first, then Kill / GameOver /
  // PlayerStats and so on. Reading all of the Update just to find them is fragile, so the end-of-match
  // messages are located by their exact layout and our own player id.
  function scanTrailingStats(bytes, playerId) {
    const out = [];
    const n = bytes.length;
    if (!playerId || n < 12) return out;
    const lo = playerId & 255, hi = (playerId >> 8) & 255;
    for (let i = 1; i < n - 10; i++) {
      const b = bytes[i];
      if (b === 14 && bytes[i + 1] === lo && bytes[i + 2] === hi && i + 11 <= n && bytes[i + 6] <= 1) {
        const row = {
          playerId,
          timeAlive: bytes[i + 3] | (bytes[i + 4] << 8),
          kills: bytes[i + 5],
          dead: bytes[i + 6] === 1,
          damageDealt: bytes[i + 7] | (bytes[i + 8] << 8),
          damageTaken: bytes[i + 9] | (bytes[i + 10] << 8),
        };
        if (row.damageDealt < 30000 && row.damageTaken < 30000 && row.timeAlive < 7200) out.push({ kind: 'playerstats', row });
      } else if (b === 8) {
        const count = bytes[i + 5];
        if (count < 1 || count > 80 || bytes[i + 3] > 1 || i + 6 + count * 10 > n) continue;
        const rows = [];
        let ok = true, mine = false;
        for (let k = 0; k < count; k++) {
          const o = i + 6 + k * 10;
          if (bytes[o + 5] > 1) { ok = false; break; }
          const row = {
            playerId: bytes[o] | (bytes[o + 1] << 8),
            timeAlive: bytes[o + 2] | (bytes[o + 3] << 8),
            kills: bytes[o + 4],
            dead: bytes[o + 5] === 1,
            damageDealt: bytes[o + 6] | (bytes[o + 7] << 8),
            damageTaken: bytes[o + 8] | (bytes[o + 9] << 8),
          };
          if (row.playerId === playerId) mine = true;
          rows.push(row);
        }
        if (ok && mine && bytes[i + 2] <= 100) out.push({ kind: 'gameover', teamRank: bytes[i + 2], rows });
      }
    }
    return out;
  }

  function loadMatchHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(MATCH_HISTORY_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function compactSummaryForStorage(summary) {
    // Keep stored summary comfortably inside localStorage quota while preserving trails, enemies, and loot.
    const trail = (summary.trail || []).filter((_, i, a) => a.length <= 700 || i === a.length - 1 || i % Math.ceil(a.length / 700) === 0);
    const enemySnaps = (summary.enemySnaps || []).filter((_, i, a) => a.length <= 450 || i === a.length - 1 || i % Math.ceil(a.length / 450) === 0);
    const hpSamples = (summary.hpSamples || []).filter((_, i, a) => a.length <= 200 || i === a.length - 1 || i % Math.ceil(a.length / 200) === 0);
    const feedEvents = (summary.feedEvents || []).slice(0, 180);
    const weaponTimeline = (summary.weaponTimeline || []).slice(0, 100);
    const lootItems = (summary.lootItems || []).slice(0, 320);
    const obstacles = (summary.obstacles || []).slice(0, 350);
    const mapCopy = summary.map ? { ...summary.map, objs: (summary.map.objs || []).slice(0, 900) } : undefined;
    return { ...summary, map: mapCopy, trail, enemySnaps, hpSamples, feedEvents, weaponTimeline, lootItems, obstacles };
  }

  function saveMatchSummaryToHistory(summary) {
    if (!summary || (!summary.trail?.length && !summary.durationMs)) return;
    const compact = compactSummaryForStorage(summary);
    const list = loadMatchHistory().filter((m) => m && m.id !== compact.id);
    list.unshift(compact);
    if (list.length > MAX_MATCH_HISTORY) list.length = MAX_MATCH_HISTORY;
    try {
      localStorage.setItem(MATCH_HISTORY_KEY, JSON.stringify(list));
    } catch (_) {
      while (list.length > 2) {
        list.pop();
        try { localStorage.setItem(MATCH_HISTORY_KEY, JSON.stringify(list)); break; } catch (_) {}
      }
    }
  }

  function clearMatchHistory() {
    try { localStorage.removeItem(MATCH_HISTORY_KEY); } catch (_) {}
  }

  function extractMatchSummaryFromPackets(packets, meta = {}, createdAt = Date.now(), durationMs = 0) {
    const state = { playerId: 0, teamMode: 1, map: null };
    const trail = [];
    const enemySnaps = [];
    const lootMap = new Map();
    const bodyMap = new Map();
    const obsMap = new Map();
    const gasSnaps = [];
    let lastPos = null;
    let lastTrailT = -1000;
    let lastEnemyT = -1000;
    let lastGasT = -1000;
    const hpSamples = [];
    const feedEvents = [];
    let lastHpR = 100, lastBoostR = 0, lastHpTR = -1000, lastZoneMR = null, droppedR = false;
    let curGas = null;
    let curGasVal = 0;
    let kills = Number(meta?.kills) || 0;
    let placement = String(meta?.placement || '');
    let damageDealt = 0;
    let damageTaken = 0;
    let timeAlive = Math.round((durationMs || 0) / 1000);

    for (const pkt of packets || []) {
      const bytes = normalizePacketBytes(pkt?.d);
      if (!bytes.length) continue;
      const t = Math.max(0, Number(pkt.t) || 0);
      let decoded = null;
      try { decoded = decodeSurvevPacket(bytes, state); } catch (_) { decoded = null; }
      {
        for (const ex of scanTrailingStats(bytes, state.playerId)) {
          if (ex.kind === 'gameover') {
            if (!placement && ex.teamRank > 0) placement = `#${ex.teamRank}`;
            const mine = ex.rows.find((row) => row.playerId === state.playerId) || ex.rows[0];
            if (mine) {
              damageDealt = Math.max(damageDealt, mine.damageDealt || 0);
              damageTaken = Math.max(damageTaken, mine.damageTaken || 0);
              kills = Math.max(kills, mine.kills || 0);
              if (mine.timeAlive > 0) timeAlive = mine.timeAlive;
            }
          } else {
            damageDealt = Math.max(damageDealt, ex.row.damageDealt || 0);
            damageTaken = Math.max(damageTaken, ex.row.damageTaken || 0);
            kills = Math.max(kills, ex.row.kills || 0);
            if (ex.row.timeAlive > 0) timeAlive = ex.row.timeAlive;
          }
        }
      }
      if (!decoded) continue;

      if (decoded.kind === 'gameover') {
        if (!placement && decoded.teamRank > 0) placement = `#${decoded.teamRank}`;
        const mine = decoded.rows.find((row) => row.playerId === state.playerId) || decoded.rows[0];
        if (mine) {
          damageDealt = Math.max(damageDealt, mine.damageDealt || 0);
          damageTaken = Math.max(damageTaken, mine.damageTaken || 0);
          kills = Math.max(kills, mine.kills || 0);
          if (mine.timeAlive > 0) timeAlive = mine.timeAlive;
        }
      } else if (decoded.kind === 'playerstats') {
        if (!state.playerId || decoded.row.playerId === state.playerId) {
          damageDealt = Math.max(damageDealt, decoded.row.damageDealt || 0);
          damageTaken = Math.max(damageTaken, decoded.row.damageTaken || 0);
          kills = Math.max(kills, decoded.row.kills || 0);
          if (decoded.row.timeAlive > 0) timeAlive = decoded.row.timeAlive;
        }
      } else if (decoded.kind === 'update') {
        if (decoded.pos) {
          if (!droppedR) {
            droppedR = true;
            const poi = findNearestPoiForMap(state.map, decoded.pos.x, decoded.pos.y);
            feedEvents.push({ t, cat: 'move', icon: '🚀', text: poi ? `Dropped near ${poi}` : 'Dropped into the match' });
          }
          const dist = lastPos ? Math.hypot(decoded.pos.x - lastPos.x, decoded.pos.y - lastPos.y) : 999;
          if (t - lastTrailT >= 250 || dist >= 2.5) {
            lastPos = decoded.pos;
            lastTrailT = t;
            trail.push({ t, x: +decoded.pos.x.toFixed(2), y: +decoded.pos.y.toFixed(2) });
          }
        }
        if (decoded.health != null || decoded.boost != null) {
          const hp = decoded.health != null ? decoded.health : lastHpR;
          const ad = decoded.boost != null ? decoded.boost : lastBoostR;
          const dHp = hp - lastHpR;
          if (dHp <= -8 && lastHpR > 0 && feedEvents.length < 180) feedEvents.push({ t, cat: 'combat', icon: '🩸', text: `Took ${Math.abs(dHp)} dmg (${hp}% HP)` });
          else if (dHp >= 10 && feedEvents.length < 180) feedEvents.push({ t, cat: 'move', icon: '🩹', text: `Healed +${dHp} HP (${hp}% HP)` });
          if (Math.abs(hp - lastHpR) >= 2 || Math.abs(ad - lastBoostR) >= 3 || t - lastHpTR >= 2000) {
            lastHpTR = t; hpSamples.push({ t, hp, ad });
          }
          lastHpR = hp; lastBoostR = ad;
        }
        if (decoded.gasData && decoded.gasData.mode !== lastZoneMR && feedEvents.length < 180) {
          if (decoded.gasData.mode === 2) feedEvents.push({ t, cat: 'zone', icon: '☣️', text: 'Red zone closing' });
          else if (decoded.gasData.mode === 1 && lastZoneMR != null) feedEvents.push({ t, cat: 'zone', icon: '🟢', text: 'New safe zone holding' });
          lastZoneMR = decoded.gasData.mode;
        }
        if (decoded.enemies?.length && t - lastEnemyT >= 350) {
          lastEnemyT = t;
          enemySnaps.push({
            t,
            pts: decoded.enemies.slice(0, 12).map((e) => [e.x, e.y, e.dx, e.dy]),
          });
        }
        for (const lt of decoded.loot || []) {
          const prev = lootMap.get(lt.id);
          if (prev) { prev.lastT = t; prev.x = lt.x; prev.y = lt.y; }
          else if (lootMap.size < 450) lootMap.set(lt.id, { x: lt.x, y: lt.y, firstT: t, lastT: t });
        }
        for (const bd of decoded.bodies || []) {
          if (!bodyMap.has(bd.id) && bodyMap.size < 120) bodyMap.set(bd.id, { x: bd.x, y: bd.y, t });
        }
        for (const ob of decoded.obstacles || []) {
          if (!obsMap.has(ob.id) && obsMap.size < 450) obsMap.set(ob.id, { x: ob.x, y: ob.y, s: ob.s, o: ob.o });
        }
        if (decoded.gasData) curGas = decoded.gasData;
        if (decoded.gasT != null) curGasVal = decoded.gasT;
        if (curGas && (decoded.gasData || (decoded.gasT != null && t - lastGasT >= 600))) {
          lastGasT = t;
          const gt = curGas.mode === 2 ? curGasVal : 0;
          const x = curGas.posOld.x + (curGas.posNew.x - curGas.posOld.x) * gt;
          const y = curGas.posOld.y + (curGas.posNew.y - curGas.posOld.y) * gt;
          const rad = curGas.radOld + (curGas.radNew - curGas.radOld) * gt;
          gasSnaps.push({ t, x: +x.toFixed(1), y: +y.toFixed(1), r: +rad.toFixed(1), mode: curGas.mode, nx: +curGas.posNew.x.toFixed(1), ny: +curGas.posNew.y.toFixed(1), nr: +curGas.radNew.toFixed(1) });
        }
      }
    }

    const weapons = Array.isArray(meta?.weapons)
      ? meta.weapons.map((name) => ({ name: String(name), shots: 0, kills: 0, heldMs: 0 }))
      : [];

    return {
      id: 'm_' + createdAt,
      createdAt,
      durationMs: Math.max(durationMs || 0, timeAlive * 1000, trail.length ? trail[trail.length - 1].t : 0),
      mapName: state.map?.mapName || 'main',
      map: state.map || { mapName: 'main', seed: 1, width: 720, height: 720, shoreInset: 48, grassInset: 18, rivers: [], places: [], objs: [] },
      placement,
      kills,
      damageDealt,
      damageTaken,
      timeAlive,
      trail,
      enemySnaps,
      hpSamples,
      feedEvents,
      weaponTimeline: [],
      lootItems: [...lootMap.values()],
      bodies: [...bodyMap.values()],
      obstacles: [...obsMap.values()],
      gasSnaps,
      killEvents: [],
      weapons,
      fromReplay: true,
    };
  }

  function findNearestPoiForMap(map, x, y, maxDist = 145) {
    if (!map?.places?.length || !Number.isFinite(x) || !Number.isFinite(y)) return '';
    const mw = Math.max(200, Number(map.width) || 720), mh = Math.max(200, Number(map.height) || 720);
    let best = '', bestD = maxDist;
    for (const pl of map.places) {
      if (!pl?.name) continue;
      const d = Math.hypot(x - pl.x * mw, y - (mh - pl.y * mh));
      if (d < bestD) { bestD = d; best = pl.name; }
    }
    return best;
  }

  const matchTracker = {
    active: false, id: '', snapMatchId: 0, createdAt: 0, startPerf: 0, lastPollAt: 0,
    lastActiveWeapon: '', lastClipAmmo: null, lastPos: null,
    lastTrailT: -1000, lastEnemyT: -1000, lastGasT: -1000, lastHpSampleT: -1000,
    lastHp: 100, lastBoost: 0, lastEnemyCount: 0, lastEnemyFeedT: -10000,
    shotBurstWeapon: '', shotBurstCount: 0, shotBurstAt: 0,
    droppedLogged: false, endLogged: false, lastZoneMode: null, seenKillfeed: new Set(),
    curGas: null, curGasVal: 0, pktState: { playerId: 0, teamMode: 1, map: null },
    trail: [], enemySnaps: [], hpSamples: [], feedEvents: [], weaponTimeline: [],
    lootMap: new Map(), bodyMap: new Map(), obsMap: new Map(), gasSnaps: [], killEvents: [],
    weapons: Object.create(null), kills: 0, placement: '', damageDealt: 0, damageTaken: 0,
    timeAlive: 0, finalized: false, lastSummary: null, pillDismissed: false,

    start() {
      const nowMs = Date.now();
      this.active = true; this.id = 'm_' + nowMs; this.createdAt = nowMs; this.snapMatchId = nowMs;
      try { window.__DANONANE_NEW_MATCH__?.(nowMs); } catch (_) {}
      this.startPerf = performance.now(); this.lastPollAt = this.startPerf;
      this.lastActiveWeapon = ''; this.lastClipAmmo = null; this.lastPos = null;
      this.lastTrailT = -1000; this.lastEnemyT = -1000; this.lastGasT = -1000; this.lastHpSampleT = -1000;
      this.lastHp = 100; this.lastBoost = 0; this.lastEnemyCount = 0; this.lastEnemyFeedT = -10000;
      this.shotBurstWeapon = ''; this.shotBurstCount = 0; this.shotBurstAt = 0;
      this.droppedLogged = false; this.endLogged = false; this.lastZoneMode = null; this.seenKillfeed = new Set();
      this.curGas = null; this.curGasVal = 0; this.pktState = { playerId: 0, teamMode: 1, map: null };
      this.trail = []; this.enemySnaps = []; this.hpSamples = [{ t: 0, hp: 100, ad: 0 }]; this.feedEvents = []; this.weaponTimeline = [];
      this.lootMap = new Map(); this.bodyMap = new Map(); this.obsMap = new Map(); this.gasSnaps = [];
      window.__DN_GAS__ = null; this.killEvents = []; this.weapons = Object.create(null);
      this.kills = 0; this.placement = ''; this.damageDealt = 0; this.damageTaken = 0; this.timeAlive = 0;
      this.finalized = false; this.endScreenLogged = false; this.frames = 0; this.noIdFrames = 0; this.pillDismissed = false;
      if (ui.matchPill) ui.matchPill.hidden = true;
      this.updateLiveFeedHud();
    },

    pushFeed(cat, icon, text, tOverride = null, extra = {}) {
      const t = tOverride != null ? tOverride : Math.max(0, Math.round(performance.now() - this.startPerf));
      if (this.feedEvents.length < 240) this.feedEvents.push({ t, cat, icon, text, ...extra });
      this.updateLiveFeedHud();
    },

    flushShotBurst() {
      if (this.shotBurstCount > 0 && this.shotBurstWeapon) {
        const n = this.shotBurstCount, w = this.shotBurstWeapon;
        const t = Math.max(0, Math.round(this.shotBurstAt - this.startPerf));
        this.shotBurstCount = 0;
        this.pushFeed('combat', '💥', `Fired ${n} shot${n === 1 ? '' : 's'} (${w})`, t);
      }
    },

    updateLiveFeedHud() {
      if (!ui.liveFeed) return;
      const show = !!S.hud.liveFeed && ((this.active && !!net.gameWs && !replay.active) || menuOpen);
      ui.liveFeed.hidden = !show;
      if (!show) return;
      const poi = this.lastPos ? findNearestPoiForMap(this.pktState.map, this.lastPos.x, this.lastPos.y) : '';
      const zoneTxt = this.curGas ? (this.curGas.mode === 2 ? 'Closing' : 'Holding') : 'Safe';
      if (ui.liveFeedMeta) ui.liveFeedMeta.textContent = `❤️ ${this.lastHp}% · ⚡ ${this.lastBoost}%${poi ? ' · 📍 ' + poi : ''} · ☣ ${zoneTxt}`;
      if (ui.liveFeedRows) {
        const recent = this.feedEvents.slice(-5);
        ui.liveFeedRows.replaceChildren(...(recent.length ? recent.map((ev) => h('div', { class: 'lf-row ' + (ev.cat || 'move') }, h('span', { class: 'lf-t' }, fmtShortDuration(ev.t)), h('span', { class: 'lf-msg' }, `${ev.icon} ${ev.text}`))) : [h('div', { class: 'lf-empty' }, net.gameWs ? 'Waiting for match activity…' : 'Live Feed activates in-match')]));
      }
    },

    applyEndStats(decoded) {
      if (decoded.kind === 'gameover') {
        if (decoded.teamRank > 0) this.placement = `#${decoded.teamRank}`;
        const mine = decoded.rows.find((row) => row.playerId === this.pktState.playerId) || decoded.rows[0];
        if (mine) {
          this.damageDealt = Math.max(this.damageDealt, mine.damageDealt || 0);
          this.damageTaken = Math.max(this.damageTaken, mine.damageTaken || 0);
          this.kills = Math.max(this.kills, mine.kills || 0);
          if (mine.timeAlive > 0) this.timeAlive = mine.timeAlive;
        }
        addDebugLog(`Match stats: ${this.placement || '?'} · ${this.damageDealt} dealt · ${this.damageTaken} taken · ${this.kills} kills`);
        this.finalize(true);
      } else if (decoded.kind === 'playerstats') {
        if (!this.pktState.playerId || decoded.row.playerId === this.pktState.playerId) {
          this.damageDealt = Math.max(this.damageDealt, decoded.row.damageDealt || 0);
          this.damageTaken = Math.max(this.damageTaken, decoded.row.damageTaken || 0);
          this.kills = Math.max(this.kills, decoded.row.kills || 0);
          if (decoded.row.timeAlive > 0) this.timeAlive = decoded.row.timeAlive;
          addDebugLog(`Player stats: ${this.damageDealt} dealt · ${this.damageTaken} taken · ${this.kills} kills`);
        }
      }
    },

    onPacket(raw) {
      if (!this.active) return;
      const bytes = normalizePacketBytes(raw);
      if (!bytes.length) return;
      const t = Math.max(0, Math.round(performance.now() - this.startPerf));
      let decoded = null;
      try { decoded = decodeSurvevPacket(bytes, this.pktState); } catch (_) { decoded = null; }
      this.frames = (this.frames || 0) + 1;
      if (!this.pktState.playerId && decoded && decoded.kind === 'update') this.noIdFrames = (this.noIdFrames || 0) + 1;
      for (const extra of scanTrailingStats(bytes, this.pktState.playerId)) this.applyEndStats(extra);
      if (!decoded) return;

      if (decoded.kind === 'map') {
        net.mapSeedKey = `${decoded.map.mapName}:${decoded.map.seed}:${decoded.map.width}x${decoded.map.height}`;
        syncEmoteRelay();
        addDebugLog(`Map decoded: ${decoded.map.mapName} (${decoded.map.width}x${decoded.map.height}, ${decoded.map.rivers.length} rivers, ${decoded.map.places.length} places, ${decoded.map.objs.length} objs)`);
      } else if (decoded.kind === 'gameover' || decoded.kind === 'playerstats') {
        this.applyEndStats(decoded);
      } else if (decoded.kind === 'update') {
        if (decoded.pos) {
          if (!this.droppedLogged) {
            this.droppedLogged = true;
            const poi = findNearestPoiForMap(this.pktState.map, decoded.pos.x, decoded.pos.y);
            this.pushFeed('move', '🚀', poi ? `Dropped near ${poi}` : 'Dropped into the match', t);
          }
          const dist = this.lastPos ? Math.hypot(decoded.pos.x - this.lastPos.x, decoded.pos.y - this.lastPos.y) : 999;
          if (t - this.lastTrailT >= 250 || dist >= 2.5) {
            this.lastPos = decoded.pos;
            this.lastTrailT = t;
            this.trail.push({ t, x: +decoded.pos.x.toFixed(2), y: +decoded.pos.y.toFixed(2) });
          }
        }
        if (decoded.health != null || decoded.boost != null) {
          const hp = decoded.health != null ? decoded.health : this.lastHp;
          const ad = decoded.boost != null ? decoded.boost : this.lastBoost;
          const dHp = hp - this.lastHp;
          if (dHp <= -8 && this.lastHp > 0) this.pushFeed('combat', '🩸', `Took ${Math.abs(dHp)} dmg (${hp}% HP)`, t);
          else if (dHp >= 10) this.pushFeed('move', '🩹', `Healed +${dHp} HP (${hp}% HP)`, t);
          if (Math.abs(hp - this.lastHp) >= 2 || Math.abs(ad - this.lastBoost) >= 3 || t - this.lastHpSampleT >= 2000) {
            this.lastHpSampleT = t; this.hpSamples.push({ t, hp, ad });
          }
          this.lastHp = hp; this.lastBoost = ad;
        }
        if (decoded.enemies?.length && t - this.lastEnemyT >= 350) {
          this.lastEnemyT = t;
          this.enemySnaps.push({ t, pts: decoded.enemies.slice(0, 12).map((e) => [e.x, e.y, e.dx, e.dy]) });
          if (this.lastEnemyCount === 0 || t - this.lastEnemyFeedT >= 8000) {
            this.lastEnemyFeedT = t;
            const poi = this.lastPos ? findNearestPoiForMap(this.pktState.map, this.lastPos.x, this.lastPos.y) : '';
            const n = decoded.enemies.length;
            this.pushFeed('move', '👀', `Spotted ${n} ${n === 1 ? 'enemy' : 'enemies'}${poi ? ' near ' + poi : ''}`, t);
          }
        }
        this.lastEnemyCount = decoded.enemies ? decoded.enemies.length : 0;
        for (const lt of decoded.loot || []) {
          const prev = this.lootMap.get(lt.id);
          if (prev) { prev.lastT = t; prev.x = lt.x; prev.y = lt.y; }
          else if (this.lootMap.size < 450) this.lootMap.set(lt.id, { x: lt.x, y: lt.y, firstT: t, lastT: t });
        }
        for (const bd of decoded.bodies || []) {
          if (!this.bodyMap.has(bd.id) && this.bodyMap.size < 120) this.bodyMap.set(bd.id, { x: bd.x, y: bd.y, t });
        }
        for (const ob of decoded.obstacles || []) {
          if (!this.obsMap.has(ob.id) && this.obsMap.size < 450) this.obsMap.set(ob.id, { x: ob.x, y: ob.y, s: ob.s, o: ob.o });
        }
        if (decoded.gasData) {
          this.curGas = decoded.gasData;
          if (decoded.gasData.mode !== this.lastZoneMode) {
            if (decoded.gasData.mode === 2) this.pushFeed('zone', '☣️', 'Red zone closing', t);
            else if (decoded.gasData.mode === 1 && this.lastZoneMode != null) this.pushFeed('zone', '🟢', 'New safe zone holding', t);
            this.lastZoneMode = decoded.gasData.mode;
          }
        }
        if (decoded.gasT != null) this.curGasVal = decoded.gasT;
        if (this.curGas && (decoded.gasData || (decoded.gasT != null && t - this.lastGasT >= 600))) {
          this.lastGasT = t;
          const gt = this.curGas.mode === 2 ? this.curGasVal : 0;
          const x = this.curGas.posOld.x + (this.curGas.posNew.x - this.curGas.posOld.x) * gt;
          const y = this.curGas.posOld.y + (this.curGas.posNew.y - this.curGas.posOld.y) * gt;
          const rad = this.curGas.radOld + (this.curGas.radNew - this.curGas.radOld) * gt;
          this.gasSnaps.push({ t, x: +x.toFixed(1), y: +y.toFixed(1), r: +rad.toFixed(1), mode: this.curGas.mode, nx: +this.curGas.posNew.x.toFixed(1), ny: +this.curGas.posNew.y.toFixed(1), nr: +this.curGas.radNew.toFixed(1) });
          try { window.__DN_GAS__ = Object.assign({}, this.gasSnaps[this.gasSnaps.length - 1], { mw: this.pktState.map?.width || 720, mh: this.pktState.map?.height || 720, mid: this.id }); } catch (_) {}
        }
      }
    },

    ensureWeapon(name) {
      if (!name) return null;
      if (!this.weapons[name]) {
        this.weapons[name] = { name, shots: 0, kills: 0, heldMs: 0 };
      }
      return this.weapons[name];
    },

    recordKill(killNum) {
      if (!this.active) return;
      this.kills = Math.max(this.kills, killNum);
      const t = Math.max(0, Math.round(performance.now() - this.startPerf));
      const wName = this.lastActiveWeapon || 'Unknown';
      const wRec = this.ensureWeapon(wName);
      if (wRec) wRec.kills++;
      this.killEvents.push({ t, killNum, weapon: wName, x: this.lastPos ? +this.lastPos.x.toFixed(2) : null, y: this.lastPos ? +this.lastPos.y.toFixed(2) : null });
      const poi = this.lastPos ? findNearestPoiForMap(this.pktState.map, this.lastPos.x, this.lastPos.y) : '';
      this.flushShotBurst();
      this.pushFeed('combat', '💀', `Kill #${killNum}${wName !== 'Unknown' ? ' · ' + wName : ''}${poi ? ' near ' + poi : ''}`, t, { kill: true });
    },

    pollDom() {
      if (!this.active || replay.active) { this.updateLiveFeedHud(); return; }
      const now = performance.now();
      const t = Math.max(0, Math.round(now - this.startPerf));
      const dt = clamp(Math.round(now - this.lastPollAt), 0, 1000);
      this.lastPollAt = now;
      if (this.shotBurstCount > 0 && now - this.shotBurstAt > 950) this.flushShotBurst();

      const slots = [...document.querySelectorAll('.ui-weapon-switch')];
      let activeSlot = slots.find((el) => el.classList.contains('active') || el.classList.contains('selected'));
      if (!activeSlot && slots.length) {
        activeSlot = slots.reduce((best, el) => {
          const op = parseFloat(getComputedStyle(el).opacity || '0');
          return !best || op > best.op ? { el, op } : best;
        }, null)?.el || null;
      }
      const wName = activeSlot?.querySelector('.ui-weapon-name')?.textContent?.trim() || '';
      if (wName) {
        const wRec = this.ensureWeapon(wName);
        if (wRec) wRec.heldMs += dt;
        if (wName !== this.lastActiveWeapon) {
          this.flushShotBurst();
          this.weaponTimeline.push({ t, name: wName });
          if (wName !== 'Fists') this.pushFeed('move', '🔫', `Equipped ${wName}`, t);
        }
        const clipEl = document.getElementById('ui-current-clip') || document.querySelector('.ui-ammo-in-clip, #ui-ammo-current');
        const clipVal = clipEl ? parseInt(clipEl.textContent || '', 10) : NaN;
        if (wName === this.lastActiveWeapon && !isNaN(clipVal) && this.lastClipAmmo != null && clipVal < this.lastClipAmmo) {
          const diff = this.lastClipAmmo - clipVal;
          if (diff > 0 && diff <= 12 && wRec) {
            wRec.shots += diff;
            if (this.shotBurstWeapon !== wName) { this.flushShotBurst(); this.shotBurstWeapon = wName; }
            this.shotBurstCount += diff; this.shotBurstAt = now;
          }
        }
        this.lastClipAmmo = isNaN(clipVal) ? null : clipVal;
        this.lastActiveWeapon = wName;
      }

      const kfWrap = document.getElementById('ui-killfeed-wrapper');
      if (kfWrap && this.seenKillfeed.size < 90) {
        for (const el of kfWrap.querySelectorAll('.killfeed-text, .killfeed-div')) {
          if (el.classList.contains('killfeed-div') && el.querySelector('.killfeed-text')) continue;
          const line = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (!line || line.length < 3 || this.seenKillfeed.has(line)) continue;
          this.seenKillfeed.add(line);
          this.pushFeed('combat', '📰', line.slice(0, 72), t);
        }
      }

      if (bars.hp && t - this.lastHpSampleT >= 1500) {
        const hpRaw = parseFloat(bars.hp.style.width || '');
        if (!isNaN(hpRaw)) {
          this.lastHp = clamp(Math.round(hpRaw), 0, 100);
          this.lastHpSampleT = t;
          this.hpSamples.push({ t, hp: this.lastHp, ad: this.lastBoost });
        }
      }
      this.updateLiveFeedHud();

      const statsBox = document.getElementById('ui-stats') || document.getElementById('ui-stats-container') || document.querySelector('.ui-stats-container');
      if (statsBox && isVisibleEl(statsBox)) {
        const rankEl = document.querySelector('#ui-stats-header .ui-stats-header-value, .ui-stats-header-rank, #ui-stats-rank');
        const rankTxt = rankEl?.textContent?.trim() || '';
        const rankMatch = rankTxt.match(/#\d+/);
        if (!this.placement && rankMatch) {
          this.placement = rankMatch[0];
        } else if (!this.placement) {
          const winBanner = document.getElementById('ui-stats-logo');
          if (winBanner && isVisibleEl(winBanner) && /winner|chicken/i.test(winBanner.textContent || '')) {
            this.placement = '#1';
          }
        }
        const playerCard = statsBox.querySelector('.ui-stats-info-player.ui-stats-info-status') || statsBox.querySelector('.ui-stats-info-player') || statsBox;
        const txt = playerCard.textContent || statsBox.textContent || '';
        // Each stat is a pair of divs inside .ui-stats-info: [label][value]
        const pairs = [...playerCard.querySelectorAll('.ui-stats-info')].map((el) => ({
          label: (el.children[0]?.textContent || '').trim(),
          value: (el.children[1]?.textContent || '').trim(),
        }));
        const num = (v) => parseInt(String(v).replace(/[^\d]/g, ''), 10) || 0;
        const find = (re) => pairs.find((p) => re.test(p.label));
        const dealt = find(/dealt/i), taken = find(/taken/i), alive = find(/surviv|alive/i), killsP = find(/kill/i);
        let dd = dealt ? num(dealt.value) : 0;
        let dt2 = taken ? num(taken.value) : 0;
        if (!dealt) { const m = txt.match(/Damage\s*Dealt[:\s]*([\d,]+)/i) || txt.match(/([\d,]+)\s*Damage\s*Dealt/i); if (m) dd = num(m[1]); }
        if (!taken) { const m = txt.match(/Damage\s*Taken[:\s]*([\d,]+)/i) || txt.match(/([\d,]+)\s*Damage\s*Taken/i); if (m) dt2 = num(m[1]); }
        this.damageDealt = Math.max(this.damageDealt, dd);
        this.damageTaken = Math.max(this.damageTaken, dt2);
        if (killsP) this.kills = Math.max(this.kills, num(killsP.value));
        if (alive) {
          const tm = alive.value.match(/(\d+):(\d+)/);
          if (tm && !this.timeAlive) this.timeAlive = parseInt(tm[1], 10) * 60 + parseInt(tm[2], 10);
        }
        if (!this.endScreenLogged) {
          this.endScreenLogged = true;
          addDebugLog(`End screen read: ${this.placement || '?'} · ${this.damageDealt} dealt · ${this.damageTaken} taken · ${pairs.length} stat rows`);
        }
        this.finalize(true);
      }
    },

    buildSummary() {
      const durationMs = Math.max(
        this.timeAlive * 1000,
        this.trail.length ? this.trail[this.trail.length - 1].t : 0,
        Math.round(performance.now() - this.startPerf)
      );
      const weapons = Object.values(this.weapons)
        .filter((w) => w.name && (w.shots > 0 || w.kills > 0 || w.heldMs >= 1500))
        .sort((a, b) => (b.kills - a.kills) || (b.shots - a.shots) || (b.heldMs - a.heldMs));
      return {
        id: this.id || ('m_' + Date.now()),
        snapMatchId: this.snapMatchId || (window.__DANONANE_MAP_ENGINE__?.getCurrentMatchId?.() || 0),
        createdAt: this.createdAt || Date.now(),
        durationMs,
        mapName: this.pktState.map?.mapName || 'main',
        map: this.pktState.map || { mapName: 'main', seed: 1, width: 720, height: 720, shoreInset: 48, grassInset: 18, rivers: [], places: [], objs: [] },
        placement: this.placement || '',
        kills: this.kills || 0,
        damageDealt: this.damageDealt || 0,
        damageTaken: this.damageTaken || 0,
        timeAlive: this.timeAlive || Math.round(durationMs / 1000),
        trail: this.trail.slice(),
        enemySnaps: this.enemySnaps.slice(),
        hpSamples: this.hpSamples.slice(),
        feedEvents: this.feedEvents.slice(),
        weaponTimeline: this.weaponTimeline.slice(),
        lootItems: [...this.lootMap.values()],
        bodies: [...this.bodyMap.values()],
        obstacles: [...this.obsMap.values()],
        gasSnaps: this.gasSnaps.slice(),
        killEvents: this.killEvents.slice(),
        weapons,
      };
    },

    finalize(showPill = true) {
      if (!this.active) return;
      this.flushShotBurst();
      const pre = this.buildSummary();
      if (!pre.trail.length && pre.durationMs < 3000) return;
      if (!this.endLogged && (this.placement || !net.gameWs)) {
        this.endLogged = true;
        const isW = String(this.placement || '').replace(/[^0-9]/g, '') === '1';
        this.pushFeed('combat', isW ? '🏆' : '⚰️', isW ? 'Winner winner!' : `Eliminated${this.placement ? ' · ' + this.placement : ''}`, pre.durationMs);
      }
      const summary = this.buildSummary();
      this.lastSummary = summary;
      if (!this.finalized) {
        this.finalized = true;
        saveMatchSummaryToHistory(summary);
        if (menuOpen && activeTab === 'extras') renderTab();
      } else {
        saveMatchSummaryToHistory(summary);
      }
      if (showPill && S.ui.postGamePill && !this.pillDismissed && ui.matchPill) {
        const theme = getMapTheme(summary.mapName);
        ui.matchPillText.textContent = `Match Review · ${theme.label}${summary.placement ? ' ' + summary.placement : ''} · ${summary.kills}K`;
        ui.matchPill.hidden = false;
      }
    },

    finish() {
      if (!this.active) return;
      try {
        const sm = this.buildSummary();
        addDebugLog(`Match report: ${this.frames || 0} frames · player id ${this.pktState.playerId || 'unknown'} · ${sm.trail.length} path points · ${sm.gasSnaps.length} zone points · update decode errors ${this.pktState.updateErrors || 0} · stats ${sm.damageDealt}/${sm.damageTaken} · placement ${sm.placement || 'none'}`, sm.damageDealt || sm.placement ? 'info' : 'warn');
      } catch (_) {}
      this.finalize(true);
      this.active = false;
      this.updateLiveFeedHud();
    },
  };

  let mrPlaybackRaf = 0;
  function stopMatchTimelapseLoop() {
    if (typeof mrCleanup === 'function') { const c = mrCleanup; mrCleanup = null; try { c(); } catch (_) {} }
    if (mrPlaybackRaf) {
      cancelAnimationFrame(mrPlaybackRaf);
      mrPlaybackRaf = 0;
    }
  }

  function buildOrganicIslandPoints(minX, minY, maxX, maxY, seed, amp) {
    let s = (Number(seed) || 1337) >>> 0;
    const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const pts = [];
    const segs = 28;
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      pts.push({ x: minX + (maxX - minX) * t, y: maxY + (rand() - 0.5) * amp });
    }
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      pts.push({ x: maxX + (rand() - 0.5) * amp, y: maxY - (maxY - minY) * t });
    }
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      pts.push({ x: maxX - (maxX - minX) * t, y: minY + (rand() - 0.5) * amp });
    }
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      pts.push({ x: minX + (rand() - 0.5) * amp, y: minY + (maxY - minY) * t });
    }
    return pts;
  }

  // ---- Timelapse viewer (2.8.0) -------------------------------------------------
  let mrCleanup = null;
  const TL_SPEEDS = [0.5, 1, 2, 4, 8, 16, 32];
  const TL_PRESETS = [1, 2.6, 4.2];

  function tlEngine() { return window.__DANONANE_MAP_ENGINE__ || {}; }

  // Pick the captured map that belongs to this match (exact matchId first, then timestamp).
  function tlFindSnapshot(summary) {
    const eng = tlEngine();
    if (eng.getSnapshots && summary.snapMatchId) {
      const exact = eng.getSnapshots().find((r) => r && r.matchId === summary.snapMatchId && r.dataUrl);
      if (exact) return exact;
    }
    if (!eng.getBestSnapshotRecord) return null;
    const ref = Number(summary.createdAt) || 0;
    if (!ref) return null;
    const rec = eng.getBestSnapshotRecord(ref);
    if (!rec || !rec.dataUrl) return null;
    const span = 25 * 60 * 1000 + (Number(summary.durationMs) || 0);
    if (Math.abs((Number(rec.ts) || 0) - ref) > span) return null;
    return rec;
  }

  function tlBisect(arr, t, key) {
    // index of the last element with arr[i][key] <= t (-1 if none)
    let lo = 0, hi = arr.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid][key] <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  }

  function openMatchSummaryModal(summary) {
    if (!summary || !ui.matchReviewOverlay) return;
    stopMatchTimelapseLoop();

    const theme = getMapTheme(summary.mapName);
    const map = summary.map || { width: 720, height: 720, shoreInset: 48, grassInset: 18, rivers: [], places: [], objs: [] };
    const mw = Math.max(200, Number(map.width) || 720);
    const mh = Math.max(200, Number(map.height) || 720);
    const trail = (summary.trail || []).filter((p) => p && Number.isFinite(p.t) && Number.isFinite(p.x) && Number.isFinite(p.y));
    const totalMs = Math.max(1000, Number(summary.durationMs) || (trail.length ? trail[trail.length - 1].t : 1000));
    const survSec = Math.max(1, summary.timeAlive || Math.round(totalMs / 1000));
    const dpm = summary.damageDealt ? Math.round((summary.damageDealt / survSec) * 60) : 0;
    const dpk = summary.kills > 0 && summary.damageDealt ? Math.round(summary.damageDealt / summary.kills) : summary.damageDealt;
    const isWin = String(summary.placement || '').replace(/[^0-9]/g, '') === '1';

    // ---- Precomputed data ----
    const cum = new Float64Array(trail.length); // cumulative distance (world units)
    for (let i = 1; i < trail.length; i++) cum[i] = cum[i - 1] + Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
    const totalDist = trail.length ? cum[trail.length - 1] : 0;
    const segSpeed = new Float32Array(trail.length); // units/sec arriving at point i
    let maxSpeed = 1;
    for (let i = 1; i < trail.length; i++) {
      const dt = Math.max(1, trail[i].t - trail[i - 1].t);
      segSpeed[i] = ((cum[i] - cum[i - 1]) / dt) * 1000;
      if (segSpeed[i] < 80 && segSpeed[i] > maxSpeed) maxSpeed = segSpeed[i];
    }
    const kills = (summary.killEvents || []).filter((k) => k && Number.isFinite(k.t)).sort((a, b) => a.t - b.t);
    const gasList = (summary.gasSnaps || []).filter((g) => g && Number.isFinite(g.t) && Number.isFinite(g.r) && g.r >= 0 && g.r <= 1500);
    const enemySnaps = summary.enemySnaps || [];
    const lootItems = summary.lootItems || [];
    const bodies = summary.bodies || [];

    const hpSamples = (summary.hpSamples || []).filter((p) => p && Number.isFinite(p.t)).sort((a, b) => a.t - b.t);
    const weaponTimeline = (summary.weaponTimeline || []).filter((w) => w && Number.isFinite(w.t)).sort((a, b) => a.t - b.t);
    const hpAt = (t) => (!hpSamples.length ? null : hpSamples[Math.max(0, tlBisect(hpSamples, t, 't'))]);
    const weaponAt = (t) => { const i = tlBisect(weaponTimeline, t, 't'); return i >= 0 ? weaponTimeline[i].name : ''; };

    const rawFeed = Array.isArray(summary.feedEvents) && summary.feedEvents.length ? summary.feedEvents.slice() : null;
    const events = rawFeed || [{ t: 0, cat: 'move', icon: '🚀', text: 'Dropped in' }];
    if (!rawFeed) {
      kills.forEach((k, i) => events.push({ t: k.t, cat: 'combat', icon: '💀', text: `Kill #${k.killNum || i + 1}${k.weapon && k.weapon !== 'Unknown' ? ' · ' + k.weapon : ''}`, kill: true }));
      let lastGasMode = null;
      for (const g of gasList) {
        if (g.mode !== lastGasMode) {
          if (g.mode === 2) events.push({ t: g.t, cat: 'zone', icon: '☣️', text: 'Zone closing' });
          else if (g.mode === 1 && lastGasMode != null) events.push({ t: g.t, cat: 'zone', icon: '🟢', text: 'New safe zone' });
          lastGasMode = g.mode;
        }
      }
      events.push({ t: totalMs, cat: 'combat', icon: isWin ? '🏆' : '⚰️', text: isWin ? 'Winner winner!' : `Eliminated${summary.placement ? ' · ' + summary.placement : ''}` });
    }
    events.sort((a, b) => a.t - b.t);

    const snapRec = tlFindSnapshot(summary);
    const snapIsClean = !!(snapRec && (snapRec.clean || (snapRec.quality || 0) >= 3));
    let snapImg = null;
    if (snapRec) {
      snapImg = new Image();
      snapImg.onload = () => { needsDraw = true; };
      snapImg.src = snapRec.dataUrl;
    }
    const prefs = (tlEngine().loadPrefs && tlEngine().loadPrefs()) || {};

    ui.mrTitle.textContent = '';
    ui.mrTitle.append(
      document.createTextNode('📊 Match Review & Map Timelapse '),
      h('span', { class: 'mr-mode-badge' }, theme.label)
    );
    ui.mrSub.textContent = `${new Date(summary.createdAt || Date.now()).toLocaleString()} · ${mw}×${mh} map · ${trail.length} path samples · ${enemySnaps.length} enemy ticks · ${lootItems.length} loot spots`;
    ui.mrBody.textContent = '';

    const kpi = (lbl, val) => h('div', { class: 'mr-kpi' }, h('div', { class: 'mr-kpi-lbl' }, lbl), h('div', { class: 'mr-kpi-val' }, String(val)));
    const activeSec = Math.max(1, totalMs / 1000);
    const kpiRow = h('div', { class: 'mr-kpis' },
      kpi('Placement', summary.placement || '--'),
      kpi('Kills', summary.kills || 0),
      kpi('Damage Dealt', summary.damageDealt || 0),
      kpi('Damage Taken', summary.damageTaken || 0),
      kpi('Survived', fmtShortDuration(survSec * 1000)),
      kpi('Dmg / Min', dpm),
      kpi('Dmg / Kill', dpk || 0),
      kpi('Distance', totalDist ? `${Math.round(totalDist)}m` : '--'),
      kpi('Avg Speed', totalDist ? `${(totalDist / activeSec).toFixed(1)} m/s` : '--')
    );

    // ---- State ----
    const st = {
      t: 0, playing: trail.length > 1, speed: 4,
      trailMode: 'fade', // fade | full | speed
      zoom: 1, follow: true,
      cam: { x: mw / 2, y: mh / 2 },
      showEnemies: true, showLoot: true, showGrid: true,
      playerStyle: ['survivr', 'chevron', 'beacon'].includes(prefs.playerStyle) ? prefs.playerStyle : 'survivr',
      feedLiveSync: true,
      feedFilter: 'all',
      dim: Number(prefs.dimAlpha) || 0,
      recording: null,
    };
    let needsDraw = true;
    if (!st.playing) st.t = totalMs;

    // ---- DOM ----
    const canvas = h('canvas', { class: 'mr-canvas' });
    canvas.__dnTimelapse = true; // we draw the base ourselves; keeps the legacy canvas hook away
    const canvasWrap = h('div', { class: 'mr-canvas-wrap' }, canvas);
    const timeLabel = h('span', { class: 'hint' }, `00:00 / ${fmtShortDuration(totalMs)}`);
    const scrub = h('input', { type: 'range', class: 'mr-scrub', min: 0, max: totalMs, value: st.t, step: 10 });
    const ticks = h('div', { class: 'mr-ticks' });
    for (const k of kills) ticks.append(h('i', { style: `left:${(k.t / totalMs) * 100}%` }));
    const scrubWrap = h('div', { class: 'mr-scrub-wrap' }, ticks, scrub);

    const mkBtn = (label, title, fn, cls) => {
      const b = h('button', { class: 'btn' + (cls ? ' ' + cls : ''), title: title || '' }, label);
      b.addEventListener('click', fn);
      return b;
    };
    const setTime = (t) => { st.t = clamp(t, 0, totalMs); scrub.value = Math.round(st.t); needsDraw = true; };
    const playBtn = mkBtn(st.playing ? '⏸ Pause' : '▶ Play', 'Play / pause (Space)', () => togglePlay(), 'active');
    function togglePlay() {
      st.playing = !st.playing;
      if (st.playing && st.t >= totalMs) setTime(0);
      playBtn.textContent = st.playing ? '⏸ Pause' : '▶ Play';
    }
    const replayBtn = mkBtn('↺ Replay', 'Restart (Home)', () => { setTime(0); st.playing = true; playBtn.textContent = '⏸ Pause'; });
    const seekKill = (dir) => {
      const cur = st.t;
      let target = null;
      if (dir > 0) target = kills.find((k) => k.t > cur + 400);
      else { for (let i = kills.length - 1; i >= 0; i--) if (kills[i].t < cur - 1200) { target = kills[i]; break; } }
      if (target) setTime(Math.max(0, target.t - 2500));
    };
    const prevKillBtn = mkBtn('⏮ Kill', 'Previous kill ([)', () => seekKill(-1));
    const nextKillBtn = mkBtn('Kill ⏭', 'Next kill (])', () => seekKill(1));
    const back5 = mkBtn('−5s', 'Back 5 seconds (←)', () => setTime(st.t - 5000));
    const fwd5 = mkBtn('+5s', 'Forward 5 seconds (→)', () => setTime(st.t + 5000));

    const speedSel = h('select', { class: 'mr-sel', title: 'Playback speed (↑ / ↓)' });
    TL_SPEEDS.forEach((sp) => speedSel.append(h('option', { value: String(sp) }, `${sp}x`)));
    speedSel.value = String(st.speed);
    speedSel.addEventListener('change', () => { st.speed = Number(speedSel.value) || 1; });
    const cycleSpeed = (dir) => {
      const i = clamp(TL_SPEEDS.indexOf(st.speed) + dir, 0, TL_SPEEDS.length - 1);
      st.speed = TL_SPEEDS[i];
      speedSel.value = String(st.speed);
    };

    const zoomLabel = () => (st.zoom <= 1.01 ? 'Zoom: Full' : `Zoom: ${st.zoom.toFixed(1)}x`);
    const zoomBtn = mkBtn(zoomLabel(), 'Cycle zoom presets (Z). Mouse wheel zooms freely.', () => {
      const idx = TL_PRESETS.findIndex((p) => Math.abs(p - st.zoom) < 0.05);
      setZoom(TL_PRESETS[(idx + 1) % TL_PRESETS.length]);
    });
    const followBtn = mkBtn('🎯 Follow', 'Camera follows you. Drag the map to pan freely (F).', () => { st.follow = !st.follow; syncUi(); });
    const trailBtn = mkBtn('Trail: Fading', 'Cycle trail style (T)', () => {
      st.trailMode = st.trailMode === 'fade' ? 'full' : st.trailMode === 'full' ? 'speed' : 'fade';
      syncUi();
    });
    const enemyBtn = mkBtn('🔴 Enemies', 'Toggle enemies (E)', () => { st.showEnemies = !st.showEnemies; syncUi(); }, 'active');
    const lootBtn = mkBtn('🟡 Loot', 'Toggle loot (L)', () => { st.showLoot = !st.showLoot; syncUi(); }, 'active');
    const gridBtn = mkBtn('▦ Grid', 'Toggle grid (G)', () => { st.showGrid = !st.showGrid; syncUi(); }, 'active');
    const dimBtn = mkBtn('', 'Dim the map so paths stand out (D)', () => cycleDim());
    const fsBtn = mkBtn('⛶ Fullscreen', 'Fullscreen map (Enter)', () => toggleFullscreen());
    const pngBtn = mkBtn('📷 PNG', 'Save the current frame as an image (P)', () => exportPng());
    const vidBtn = mkBtn('🎬 Video', 'Record the whole timelapse as a video file', () => toggleRecording());

    function setZoom(z) {
      st.zoom = clamp(z, 1, 8);
      if (st.zoom <= 1.01) { st.zoom = 1; }
      syncUi();
    }
    function cycleDim() {
      st.dim = st.dim === 0 ? 0.25 : st.dim === 0.25 ? 0.45 : 0;
      try { tlEngine().savePrefs && tlEngine().savePrefs({ dimAlpha: st.dim }); } catch (_) {}
      syncUi();
    }
    function syncUi() {
      zoomBtn.textContent = zoomLabel();
      zoomBtn.classList.toggle('active', st.zoom > 1);
      followBtn.classList.toggle('active', st.follow);
      trailBtn.textContent = st.trailMode === 'fade' ? 'Trail: Fading' : st.trailMode === 'full' ? 'Trail: Full Path' : 'Trail: Speed';
      enemyBtn.classList.toggle('active', st.showEnemies);
      lootBtn.classList.toggle('active', st.showLoot);
      gridBtn.classList.toggle('active', st.showGrid);
      dimBtn.textContent = `Dim: ${Math.round(st.dim * 100)}%`;
      needsDraw = true;
    }

    const statusChip = h('span', {
      class: 'mr-chip ' + (snapIsClean ? 'ok' : 'warn'),
      title: snapIsClean ? 'Clean offscreen game map texture (no teammates or HUD overlays)' : (snapImg ? 'Captured minimap/big-map snapshot' : 'No game map captured for this match'),
    }, snapIsClean ? 'Clean Game Map' : (snapImg ? 'Captured Map' : 'No Map Captured'));

    const playerStyleSel = h('select', { class: 'mr-sel', title: 'Player marker style' },
      h('option', { value: 'survivr' }, 'You: Survivr'),
      h('option', { value: 'chevron' }, 'You: Chevron'),
      h('option', { value: 'beacon' }, 'You: Beacon')
    );
    playerStyleSel.value = st.playerStyle;
    playerStyleSel.addEventListener('change', () => {
      st.playerStyle = playerStyleSel.value;
      try { tlEngine().savePrefs && tlEngine().savePrefs({ playerStyle: st.playerStyle }); } catch (_) {}
      needsDraw = true;
    });

    const liveStrip = h('div', { class: 'mr-live-strip' }, 'Ready…');
    const legend = h('div', { class: 'hint', style: 'display:flex;gap:10px;flex-wrap:wrap;font-size:10.5px;' },
      '🔵 You', '🔺 Enemies', '◆ Loot', '🎯 Kills', '⭕ Safe zone', '┅ Next zone',
      h('span', { style: 'opacity:.7' }, 'Space play · ←/→ ±5s · ↑/↓ speed · [ ] kills · wheel zoom · drag pan · dbl-click reset')
    );

    const mapBox = h('div', { class: 'mr-box' },
      h('div', { class: 'mr-box-title' }, h('span', {}, `🗺️ Map Timelapse (${theme.label})`), h('span', { style: 'display:flex;gap:8px;align-items:center' }, statusChip, timeLabel)),
      liveStrip,
      canvasWrap,
      scrubWrap,
      h('div', { class: 'mr-ctrls' }, playBtn, replayBtn, back5, fwd5, prevKillBtn, nextKillBtn, speedSel),
      h('div', { class: 'mr-ctrls' }, zoomBtn, followBtn, trailBtn, enemyBtn, lootBtn, gridBtn, dimBtn, playerStyleSel),
      h('div', { class: 'mr-ctrls' }, fsBtn, pngBtn, vidBtn),
      legend
    );

    // ---- Right column ----
    const wList = h('div', { class: 'mr-wlist' });
    const weapons = summary.weapons || [];
    if (!weapons.length) {
      wList.append(h('div', { class: 'hint' }, 'No weapon usage recorded for this match.'));
    } else {
      const maxScore = Math.max(1, ...weapons.map((w) => (w.kills * 100) + w.shots + Math.round(w.heldMs / 1000)));
      weapons.forEach((w) => {
        const col = WEAPON_COLORS[w.name] || 'var(--accent)';
        const score = (w.kills * 100) + w.shots + Math.round(w.heldMs / 1000);
        const pct = Math.max(8, Math.round((score / maxScore) * 100));
        wList.append(h('div', { class: 'mr-wrow' },
          h('div', { class: 'mr-wtop' },
            h('span', { class: 'mr-wname' }, h('span', { class: 'mr-wdot', style: `background:${col};` }), w.name),
            h('span', {}, `${w.kills || 0} kills`)
          ),
          h('div', { class: 'mr-wmeta' },
            h('span', {}, `Shots: ${w.shots || 0}`),
            h('span', {}, `Held: ${fmtShortDuration(w.heldMs || 0)}`)
          ),
          h('div', { class: 'mr-wbar' }, h('div', { class: 'mr-wbar-fill', style: `width:${pct}%;background:${col};` }))
        ));
      });
    }
    const weaponBox = h('div', { class: 'mr-box' },
      h('div', { class: 'mr-box-title' }, h('span', {}, '🔫 Weapon & Combat Breakdown'), h('span', { class: 'hint' }, `${weapons.length} tracked`)),
      wList,
      h('div', { class: 'hint', style: 'margin-top:4px;line-height:1.4;' },
        'Total damage dealt/taken comes from match stats. Shots fired, active time, and kills are tracked live per equipped weapon.'
      )
    );

    const evList = h('div', { class: 'mr-events mr-feed-scroll' });
    const feedModeBtn = mkBtn('📡 Live Sync', 'Show events as playback reaches them vs all events at once', () => {
      st.feedLiveSync = !st.feedLiveSync;
      feedModeBtn.textContent = st.feedLiveSync ? '📡 Live Sync' : '📜 Show All';
      feedModeBtn.classList.toggle('active', st.feedLiveSync);
      syncFeedList(true);
    }, 'active');
    const feedFilterBtns = [['all', 'All'], ['combat', 'Combat'], ['move', 'Moves'], ['zone', 'Zone']].map(([fid, lbl]) => {
      const b = mkBtn(lbl, '', () => {
        st.feedFilter = fid;
        feedFilterBtns.forEach((x, idx) => x.classList.toggle('active', ['all', 'combat', 'move', 'zone'][idx] === fid));
        syncFeedList(true);
      }, fid === 'all' ? 'active' : '');
      b.style.cssText = 'padding:3px 8px;font-size:11px;';
      return b;
    });
    feedModeBtn.style.cssText = 'padding:3px 8px;font-size:11px;';

    const evRows = events.map((ev) => {
      const row = h('button', { class: 'mr-ev', title: 'Jump to this moment' },
        h('span', { class: 'mr-ev-t' }, fmtShortDuration(ev.t)), h('span', {}, `${ev.icon} ${ev.text}`));
      row.addEventListener('click', () => { setTime(Math.max(0, ev.t - (ev.kill ? 2500 : 0))); });
      evList.append(row);
      return { ev, row };
    });

    let lastFeedLatestIdx = -1;
    function syncFeedList(forceScroll = false) {
      let latestIdx = -1;
      for (let i = 0; i < evRows.length; i++) {
        const { ev, row } = evRows[i];
        const catOk = st.feedFilter === 'all' || (ev.cat || 'move') === st.feedFilter;
        const past = ev.t <= st.t + 50;
        row.hidden = !catOk || (st.feedLiveSync && !past);
        row.classList.toggle('future', !st.feedLiveSync && !past);
        if (catOk && past) latestIdx = i;
      }
      for (let i = 0; i < evRows.length; i++) evRows[i].row.classList.toggle('now', i === latestIdx);
      if ((forceScroll || (st.playing && latestIdx !== lastFeedLatestIdx)) && latestIdx >= 0) {
        evRows[latestIdx].row.scrollIntoView({ block: 'nearest' });
      }
      lastFeedLatestIdx = latestIdx;
    }

    const eventBox = h('div', { class: 'mr-box' },
      h('div', { class: 'mr-box-title' }, h('span', {}, '📡 Live Match Feed'), feedModeBtn),
      h('div', { class: 'mr-feed-ctrls' }, ...feedFilterBtns),
      evList
    );
    syncFeedList(true);

    const noStats = !summary.placement && !summary.damageDealt && !summary.damageTaken;
    const statsHint = noStats ? h('div', { class: 'hint', style: 'margin:-6px 0 10px;' }, 'Placement and damage were not captured for this match. They are only available when the match ends (you die or win) while the client is running, and for matches recorded with 2.8.1 or newer.') : null;
    ui.mrBody.append(kpiRow, ...(statsHint ? [statsHint] : []), h('div', { class: 'mr-grid' }, mapBox, h('div', { style: 'display:flex;flex-direction:column;gap:14px;min-width:0;' }, weaponBox, eventBox)));
    ui.matchReviewOverlay.hidden = false;
    syncUi();

    // ---- Rendering ----

    // Player pose at time t: interpolated position + smoothed heading.
    const poseAt = (t) => {
      if (!trail.length) return { x: mw / 2, y: mh / 2, a: 0, i: -1, dist: 0, spd: 0 };
      let i = tlBisect(trail, t, 't');
      if (i < 0) return { x: trail[0].x, y: trail[0].y, a: 0, i: 0, dist: 0, spd: 0 };
      const a = trail[i];
      const b = trail[Math.min(i + 1, trail.length - 1)];
      let f = 0;
      if (b !== a && b.t > a.t) f = clamp((t - a.t) / (b.t - a.t), 0, 1);
      // Do not glide across big gaps (e.g. teleports / missing samples)
      if (b.t - a.t > 4000) f = 0;
      const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
      // heading from a short look-back window for stability
      const j = Math.max(0, tlBisect(trail, t - 900, 't'));
      let ang = 0;
      const dx = x - trail[j].x, dy = y - trail[j].y;
      if (Math.hypot(dx, dy) > 0.4) ang = Math.atan2(dy, dx);
      else if (b !== a) ang = Math.atan2(b.y - a.y, b.x - a.x);
      const dist = cum[i] + (i + 1 < trail.length ? (cum[i + 1] - cum[i]) * f : 0);
      return { x, y, a: ang, i, dist, spd: segSpeed[Math.min(i + 1, trail.length - 1)] || 0 };
    };

    const gasAt = (t) => {
      const i = tlBisect(gasList, t, 't');
      return i >= 0 ? gasList[i] : null;
    };

    // opts: {size, t, zoom, cam:{x,y}, hud:bool}
    function renderFrame(ctx, size, o) {
      const u = size / 520;
      const t = o.t;
      const zoom = o.zoom;
      const viewW = mw / zoom, viewH = mh / zoom;
      const camX = zoom <= 1 ? 0 : clamp(o.cam.x - viewW / 2, 0, mw - viewW);
      const camY = zoom <= 1 ? 0 : clamp(o.cam.y - viewH / 2, 0, mh - viewH);
      const toX = (wx) => ((wx - camX) / viewW) * size;
      const toY = (wy) => size - ((wy - camY) / viewH) * size;
      const sc = size / viewW; // pixels per world unit
      const lvl = Math.sqrt(zoom);
      const pose = poseAt(t);

      // 1. Base map (clean captured game map, or dark tactical grid when unavailable)
      ctx.fillStyle = theme.ocean;
      ctx.fillRect(0, 0, size, size);
      const haveImg = snapImg && snapImg.complete && snapImg.naturalWidth > 0;
      if (haveImg) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(snapImg, toX(0), toY(mh), mw * sc, mh * sc);
      } else {
        const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.1, size / 2, size / 2, size * 0.78);
        g.addColorStop(0, theme.ocean);
        g.addColorStop(1, theme.deepOcean || '#0b1826');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
      }
      if (o.dim > 0) { ctx.fillStyle = `rgba(6,8,14,${o.dim})`; ctx.fillRect(0, 0, size, size); }

      // 2. Grid with coordinates (A-H / 1-8, y-up like the in-game map)
      if (o.grid) {
        const n = 8, stepW = mw / n;
        ctx.strokeStyle = haveImg ? 'rgba(255,255,255,0.10)' : theme.grid; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let g = 1; g < n; g++) {
          const gx = toX(g * stepW), gy = toY(g * (mh / n));
          ctx.moveTo(gx, 0); ctx.lineTo(gx, size); ctx.moveTo(0, gy); ctx.lineTo(size, gy);
        }
        ctx.stroke();
        if (zoom <= 1.01) {
          ctx.font = `700 ${Math.round(9 * u + 2)}px system-ui,sans-serif`;
          ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.textAlign = 'center';
          for (let g = 0; g < n; g++) {
            ctx.fillText(String.fromCharCode(65 + g), toX((g + 0.5) * stepW), 11 * u + 2);
            ctx.fillText(String(g + 1), 9 * u + 2, toY((g + 0.5) * (mh / n)) + 3);
          }
        }
      }

      // 3. Place names (map data is image-oriented: y runs top-down, so flip into world-up)
      ctx.font = `700 ${Math.round(clamp(9 + lvl * 1.2, 9, 14) * u + 1)}px system-ui,-apple-system,sans-serif`;
      ctx.textAlign = 'center';
      for (const pl of map.places || []) {
        if (!pl.name) continue;
        const px = toX(pl.x * mw), py = toY(mh - pl.y * mh);
        if (px < -50 || py < -20 || px > size + 50 || py > size + 20) continue;
        ctx.lineWidth = 3 * u; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineJoin = 'round';
        ctx.strokeText(pl.name, px, py);
        ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText(pl.name, px, py);
      }

      // 4. Loot (crisp gold diamonds) + bodies (subtle dark grave badges)
      if (o.loot) {
        const lr = clamp(2.1 * lvl, 2.0, 3.8) * Math.max(1, u);
        const lootPath = new Path2D();
        for (const lt of lootItems) {
          if (lt.firstT > t || lt.lastT + 15000 < t) continue;
          const lx = toX(lt.x), ly = toY(lt.y);
          if (lx < -8 || ly < -8 || lx > size + 8 || ly > size + 8) continue;
          lootPath.moveTo(lx, ly - lr); lootPath.lineTo(lx + lr, ly);
          lootPath.lineTo(lx, ly + lr); lootPath.lineTo(lx - lr, ly); lootPath.closePath();
        }
        ctx.save();
        ctx.globalAlpha = 0.84;
        ctx.lineWidth = 1.5 * Math.max(1, u); ctx.strokeStyle = 'rgba(10,12,18,0.88)'; ctx.stroke(lootPath);
        ctx.fillStyle = '#fbbf24'; ctx.fill(lootPath);
        ctx.restore();

        const br = clamp(3.4 * lvl, 3.2, 5.2) * Math.max(1, u);
        for (const bd of bodies) {
          if (bd.t > t) continue;
          const bx = toX(bd.x), by = toY(bd.y);
          if (bx < -10 || by < -10 || bx > size + 10 || by > size + 10) continue;
          ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(15,18,28,0.78)'; ctx.fill();
          ctx.strokeStyle = 'rgba(248,113,113,0.7)'; ctx.lineWidth = 1 * Math.max(1, u); ctx.stroke();
          const d = br * 0.48;
          ctx.beginPath(); ctx.moveTo(bx - d, by - d); ctx.lineTo(bx + d, by + d);
          ctx.moveTo(bx + d, by - d); ctx.lineTo(bx - d, by + d);
          ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 1.2 * Math.max(1, u); ctx.stroke();
        }
      }

      // 5. Zone: current + next
      const gas = gasAt(t);
      if (gas && gas.r > 0) {
        const gx = toX(gas.x), gy = toY(gas.y), gr = gas.r * sc;
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, size, size); ctx.arc(gx, gy, gr, 0, Math.PI * 2, true);
        ctx.fillStyle = 'rgba(220,38,38,0.24)'; ctx.fill();
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(248,113,113,0.92)'; ctx.lineWidth = 2 * Math.max(1, u); ctx.stroke();
        if (gas.nr > 0 && gas.nr < gas.r - 0.5) {
          ctx.beginPath(); ctx.arc(toX(gas.nx), toY(gas.ny), gas.nr * sc, 0, Math.PI * 2);
          ctx.setLineDash([6 * u, 5 * u]); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6 * Math.max(1, u); ctx.stroke();
        }
        ctx.restore();
      }

      // 6. Enemies (tactical directional chevrons + soft FOV wedge)
      if (o.enemies && enemySnaps.length) {
        const si = tlBisect(enemySnaps, t, 't');
        const sn = si >= 0 ? enemySnaps[si] : null;
        if (sn && t - sn.t <= 1800) {
          const er = clamp(4.6 * lvl, 4.4, 7.2) * Math.max(1, u);
          for (const e of sn.pts || []) {
            const ex = toX(e[0]), ey = toY(e[1]);
            if (ex < -16 || ey < -16 || ex > size + 16 || ey > size + 16) continue;
            const dx = e[2] || 0, dy = e[3] || 0;
            const hasDir = Math.hypot(dx, dy) > 0.05;
            const ang = hasDir ? Math.atan2(-dy, dx) : 0;
            ctx.save(); ctx.translate(ex, ey);
            if (hasDir) {
              ctx.rotate(ang);
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, er * 2.5, -0.38, 0.38); ctx.closePath();
              ctx.fillStyle = 'rgba(239,68,68,0.18)'; ctx.fill();
            }
            ctx.beginPath();
            ctx.moveTo(er * 1.45, 0); ctx.lineTo(-er * 0.95, er * 0.95); ctx.lineTo(-er * 0.45, 0); ctx.lineTo(-er * 0.95, -er * 0.95); ctx.closePath();
            ctx.fillStyle = '#ff4757'; ctx.fill();
            ctx.lineWidth = 1.5 * Math.max(1, u); ctx.strokeStyle = '#11131c'; ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, er * 0.28, 0, Math.PI * 2); ctx.fillStyle = '#ffe4e6'; ctx.fill();
            ctx.restore();
          }
        }
      }

      // 7. Trail (contrasted backing stroke + colored foreground)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (trail.length > 1 && pose.i >= 0) {
        const tailMs = 28000;
        const startIdx = o.trailMode === 'fade' ? Math.max(0, tlBisect(trail, t - tailMs, 't')) : 0;
        const endIdx = pose.i;
        const buckets = o.trailMode === 'full' ? 1 : o.trailMode === 'speed' ? 6 : 8;
        const paths = Array.from({ length: buckets }, () => new Path2D());
        const has = new Array(buckets).fill(false);
        for (let i = Math.max(1, startIdx + 1); i <= endIdx; i++) {
          const a = trail[i - 1], b = trail[i];
          if (b.t - a.t > 8000) continue;
          let k = 0;
          if (o.trailMode === 'fade') k = clamp(Math.floor(((t - b.t) / tailMs) * buckets), 0, buckets - 1);
          else if (o.trailMode === 'speed') k = clamp(Math.floor((segSpeed[i] / maxSpeed) * buckets), 0, buckets - 1);
          paths[k].moveTo(toX(a.x), toY(a.y)); paths[k].lineTo(toX(b.x), toY(b.y)); has[k] = true;
        }
        const last = trail[endIdx];
        const liveK = o.trailMode === 'fade' ? 0 : o.trailMode === 'speed' ? clamp(Math.floor((pose.spd / maxSpeed) * buckets), 0, buckets - 1) : 0;
        paths[liveK].moveTo(toX(last.x), toY(last.y)); paths[liveK].lineTo(toX(pose.x), toY(pose.y)); has[liveK] = true;
        const base = Math.max(1, u);
        for (let k = buckets - 1; k >= 0; k--) {
          if (!has[k]) continue;
          let lw = 2.4 * lvl * base, al = 0.88, col = theme.trail;
          if (o.trailMode === 'fade') {
            const fr = 1 - (k + 0.5) / buckets;
            al = clamp(0.18 + fr * 0.8, 0.18, 0.98); lw = (1.5 + fr * 2.4) * lvl * base;
          } else if (o.trailMode === 'speed') {
            const f = (k + 0.5) / buckets;
            al = 0.96; col = `hsl(${Math.round(210 - f * 210)},92%,58%)`; lw = 2.6 * lvl * base;
          }
          ctx.globalAlpha = al * 0.52; ctx.strokeStyle = 'rgba(6,10,18,0.9)'; ctx.lineWidth = lw + 2 * base; ctx.stroke(paths[k]);
          ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(paths[k]);
        }
        ctx.globalAlpha = 1;
      }

      // 8. Kill markers: crosshair target emblem + pill label
      for (const ke of kills) {
        if (ke.t > t || ke.x == null || ke.y == null) continue;
        const kx = toX(ke.x), ky = toY(ke.y);
        if (kx < -30 || ky < -30 || kx > size + 30 || ky > size + 30) continue;
        const age = t - ke.t;
        if (age < 1400) {
          const p = age / 1400;
          ctx.beginPath(); ctx.arc(kx, ky, (7 + p * 28) * u, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(254,240,138,${(1 - p) * 0.9})`; ctx.lineWidth = 2.2 * u; ctx.stroke();
        }
        const kr = 6.2 * Math.max(1, u);
        ctx.beginPath(); ctx.arc(kx, ky, kr, 0, Math.PI * 2);
        ctx.fillStyle = '#18131d'; ctx.fill();
        ctx.lineWidth = 1.8 * Math.max(1, u); ctx.strokeStyle = '#ff4d6d'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(kx - kr * 0.55, ky); ctx.lineTo(kx + kr * 0.55, ky);
        ctx.moveTo(kx, ky - kr * 0.55); ctx.lineTo(kx, ky + kr * 0.55);
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.4 * Math.max(1, u); ctx.stroke();
        if (zoom > 1.7 || age < 4000) {
          const lbl = `#${ke.killNum || ''}`;
          ctx.font = `800 ${Math.round(8.5 * u + 2)}px system-ui,sans-serif`;
          const tw = ctx.measureText(lbl).width + 8 * u, th = 12 * u + 2;
          ctx.fillStyle = 'rgba(15,12,22,0.88)';
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(kx - tw / 2, ky - kr - th - 3 * u, tw, th, 4 * u) : ctx.rect(kx - tw / 2, ky - kr - th - 3 * u, tw, th); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(lbl, kx, ky - kr - th / 2 - 2.5 * u);
          ctx.textBaseline = 'alphabetic';
        }
      }

      // 9. Player: selectable marker style (Survivr / Chevron / Beacon) + end badge
      if (trail.length) {
        const hx = toX(pose.x), hy = toY(pose.y);
        const hr = clamp(6.0 * lvl, 5.8, 9.2) * Math.max(1, u);
        const ended = t >= totalMs - 1;
        const pCol = ended && !isWin ? '#94a3b8' : theme.trail;
        const pStyle = o.playerStyle || st.playerStyle || 'survivr';
        const haloR = hr * 2.15 + Math.sin(t / 240) * hr * 0.14;
        const grad = ctx.createRadialGradient(hx, hy, hr * 0.25, hx, hy, haloR);
        grad.addColorStop(0, 'rgba(255,255,255,0.34)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(hx, hy, haloR, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(-pose.a);
        if (pStyle === 'chevron') {
          ctx.beginPath();
          ctx.moveTo(hr * 1.65, 0); ctx.lineTo(-hr * 1.05, hr * 1.05); ctx.lineTo(-hr * 0.45, 0); ctx.lineTo(-hr * 1.05, -hr * 1.05); ctx.closePath();
          ctx.fillStyle = pCol; ctx.fill();
          ctx.lineWidth = 2 * Math.max(1, u); ctx.strokeStyle = '#0c0f18'; ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, hr * 0.34, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
        } else if (pStyle === 'beacon') {
          ctx.beginPath(); ctx.arc(0, 0, hr * 1.25, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(12,15,24,0.68)'; ctx.fill();
          ctx.lineWidth = 1.8 * Math.max(1, u); ctx.strokeStyle = pCol; ctx.stroke();
          if (!ended) {
            ctx.beginPath(); ctx.moveTo(hr * 0.55, 0); ctx.lineTo(hr * 1.95, 0);
            ctx.lineWidth = 2.6 * Math.max(1, u); ctx.strokeStyle = '#fff'; ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(0, 0, hr * 0.56, 0, Math.PI * 2);
          ctx.fillStyle = pCol; ctx.fill();
          ctx.lineWidth = 1.4 * Math.max(1, u); ctx.strokeStyle = '#fff'; ctx.stroke();
        } else {
          if (!ended && (pose.spd > 0.5 || pose.i < trail.length - 1)) {
            ctx.beginPath();
            ctx.moveTo(hr * 1.85, 0); ctx.lineTo(hr * 0.35, hr * 0.72); ctx.lineTo(hr * 0.35, -hr * 0.72); ctx.closePath();
            ctx.fillStyle = '#ffffff'; ctx.fill();
            ctx.lineWidth = 1.6 * Math.max(1, u); ctx.strokeStyle = '#0c0f18'; ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(0, 0, hr * 0.94, 0, Math.PI * 2);
          ctx.fillStyle = pCol; ctx.fill();
          ctx.lineWidth = 2.1 * Math.max(1, u); ctx.strokeStyle = '#0c0f18'; ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, hr * 0.58, 0, Math.PI * 2);
          ctx.lineWidth = 1.3 * Math.max(1, u); ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.stroke();
        }
        ctx.restore();

        if (ended) {
          const badge = isWin ? '🏆 WIN' : `☠ ${summary.placement || 'OUT'}`;
          ctx.font = `800 ${Math.round(9 * u + 2)}px system-ui,sans-serif`;
          const bw = ctx.measureText(badge).width + 12 * u, bh = 15 * u + 2;
          ctx.fillStyle = isWin ? 'rgba(245,185,66,0.92)' : 'rgba(15,16,24,0.88)';
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(hx - bw / 2, hy - hr * 2.1 - bh, bw, bh, 5 * u) : ctx.rect(hx - bw / 2, hy - hr * 2.1 - bh, bw, bh); ctx.fill();
          ctx.strokeStyle = isWin ? '#fff' : '#f87171'; ctx.lineWidth = 1.2 * u; ctx.stroke();
          ctx.fillStyle = isWin ? '#181408' : '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(badge, hx, hy - hr * 2.1 - bh / 2 + 0.5);
          ctx.textBaseline = 'alphabetic';
        }
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(size * 0.15, size * 0.44, size * 0.7, 36 * u);
        ctx.fillStyle = '#fff'; ctx.font = `600 ${Math.round(12 * u + 1)}px system-ui,sans-serif`; ctx.textAlign = 'center';
        ctx.fillText('No path points captured for this match', size / 2, size * 0.44 + 22 * u);
      }

      // 10. HUD
      if (o.hud) {
        const fs = Math.round(11 * u + 2);
        ctx.font = `800 ${fs}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        const killsNow = kills.filter((k) => k.t <= t).length;
        const zoneTxt = gas && gas.r > 0 ? (gas.mode === 2 ? 'Zone closing' : 'Zone holding') : 'No zone yet';
        const chips = [`⏱ ${fmtShortDuration(t)}`, `💀 ${killsNow}/${kills.length}`, `📏 ${Math.round(pose.dist)}m`, `☣ ${zoneTxt}`];
        let cx0 = 8 * u + 2;
        const cy0 = 8 * u + 2, chH = fs + 9 * u;
        for (const c of chips) {
          const w = ctx.measureText(c).width + 14 * u;
          ctx.fillStyle = 'rgba(8,10,18,0.66)';
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx0, cy0, w, chH, chH / 2) : ctx.rect(cx0, cy0, w, chH); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.fillText(c, cx0 + 7 * u, cy0 + chH / 2 + 0.5);
          cx0 += w + 5 * u;
        }
        ctx.textBaseline = 'alphabetic';
        // compass + scale bar
        ctx.fillStyle = 'rgba(8,10,18,0.66)';
        const cr = 14 * u + 2, ccx = size - cr - 8 * u, ccy = cr + 8 * u + 2;
        ctx.beginPath(); ctx.arc(ccx, ccy, cr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fca5a5'; ctx.font = `800 ${Math.round(9 * u + 3)}px system-ui,sans-serif`; ctx.textAlign = 'center';
        ctx.fillText('N', ccx, ccy - 2 * u); ctx.fillStyle = '#fff'; ctx.fillText('▲', ccx, ccy + cr * 0.7);
        const nice = [10, 20, 25, 50, 100, 200, 250].find((v) => v * sc >= 44 * u) || 250;
        const sbw = nice * sc, sbx = 10 * u + 2, sby = size - 14 * u;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2 * u; ctx.beginPath();
        ctx.moveTo(sbx, sby - 4 * u); ctx.lineTo(sbx, sby); ctx.lineTo(sbx + sbw, sby); ctx.lineTo(sbx + sbw, sby - 4 * u); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = `700 ${Math.round(9 * u + 2)}px system-ui,sans-serif`;
        ctx.lineWidth = 3 * u; ctx.strokeStyle = 'rgba(0,0,0,0.7)';
        ctx.strokeText(`${nice} m`, sbx + 2, sby - 7 * u); ctx.fillText(`${nice} m`, sbx + 2, sby - 7 * u);
      }
      return pose;
    }

    const drawMain = () => {
      const rect = canvas.getBoundingClientRect();
      const size = Math.max(240, Math.round(rect.width || 420));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(size * dpr) || canvas.height !== Math.round(size * dpr)) {
        canvas.width = Math.round(size * dpr); canvas.height = Math.round(size * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pose = renderFrame(ctx, size, {
        t: st.t, zoom: st.zoom, cam: st.cam, dim: st.dim, grid: st.showGrid, loot: st.showLoot,
        enemies: st.showEnemies, trailMode: st.trailMode, hud: true,
      });
      timeLabel.textContent = `${fmtShortDuration(st.t)} / ${fmtShortDuration(totalMs)}`;
      const hpNow = hpAt(st.t);
      const wNow = weaponAt(st.t);
      const poiNow = findNearestPoiForMap(map, pose.x, pose.y);
      liveStrip.textContent = [
        poiNow ? `📍 ${poiNow}` : '📍 Wilderness',
        hpNow ? `❤️ ${hpNow.hp}%` : null,
        hpNow ? `⚡ ${hpNow.ad}%` : null,
        wNow ? `🔫 ${wNow}` : null,
        `📏 ${Math.round(pose.dist)}m`,
        `💨 ${pose.spd.toFixed(1)} m/s`,
      ].filter(Boolean).join(' · ');
      syncFeedList(false);
    };

    // ---- Interaction ----
    scrub.addEventListener('input', () => { st.t = Number(scrub.value) || 0; needsDraw = true; });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault(); e.stopPropagation();
      const f = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      if (st.zoom <= 1.01 && e.deltaY > 0) return;
      if (st.zoom <= 1.01) st.follow = true;
      setZoom(st.zoom * f);
    }, { passive: false });
    let drag = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (st.zoom <= 1.01 || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, cx: st.cam.x, cy: st.cam.y };
      st.follow = false; syncUi();
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const size = canvas.getBoundingClientRect().width || 1;
      st.cam.x = drag.cx - ((e.clientX - drag.x) / size) * (mw / st.zoom);
      st.cam.y = drag.cy + ((e.clientY - drag.y) / size) * (mh / st.zoom);
      needsDraw = true;
    });
    const endDrag = () => { drag = null; canvas.style.cursor = ''; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('dblclick', () => { st.zoom = 1; st.follow = true; st.cam = { x: mw / 2, y: mh / 2 }; syncUi(); });
    canvas.addEventListener('click', () => { if (!drag) { /* click toggles play like a video */ } });

    const toggleFullscreen = () => {
      try {
        if (document.fullscreenElement) document.exitFullscreen();
        else (canvasWrap.requestFullscreen || canvasWrap.webkitRequestFullscreen).call(canvasWrap);
      } catch (_) {}
    };

    const downloadBlob = (blob, name) => {
      const a = document.createElement('a');
      a.download = name; a.href = URL.createObjectURL(blob);
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    const exportPng = () => {
      const size = 1440;
      const oc = document.createElement('canvas'); oc.width = oc.height = size;
      renderFrame(oc.getContext('2d'), size, {
        t: st.t, zoom: st.zoom, cam: st.cam, dim: st.dim, grid: st.showGrid, loot: st.showLoot,
        enemies: st.showEnemies, trailMode: st.trailMode, hud: true,
      });
      oc.toBlob((b) => { if (b) downloadBlob(b, `danonane-timelapse-${Date.now()}.png`); }, 'image/png');
    };

    const toggleRecording = () => {
      if (st.recording) { st.recording.cancel(); return; }
      if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
        toast('Video export is not supported in this browser — use PNG instead.');
        return;
      }
      const size = 1080;
      const oc = document.createElement('canvas'); oc.width = oc.height = size;
      const octx = oc.getContext('2d');
      const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((m) => MediaRecorder.isTypeSupported(m));
      let rec;
      try { rec = new MediaRecorder(oc.captureStream(30), mime ? { mimeType: mime, videoBitsPerSecond: 8_000_000 } : undefined); }
      catch (err) { toast('Could not start video export.'); return; }
      const chunks = [];
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
      const wasPlaying = st.playing; st.playing = false; playBtn.textContent = '▶ Play';
      // Aim for a video that is at most ~75s long regardless of match length.
      const rate = Math.max(st.speed, totalMs / 75000);
      const cam = { x: st.zoom > 1 ? poseAt(0).x : mw / 2, y: st.zoom > 1 ? poseAt(0).y : mh / 2 };
      let t = 0, last = performance.now(), raf = 0, cancelled = false, tail = 0;
      const finish = () => {
        cancelAnimationFrame(raf);
        rec.onstop = () => {
          st.recording = null; vidBtn.textContent = '🎬 Video'; vidBtn.classList.remove('danger');
          st.playing = wasPlaying; playBtn.textContent = st.playing ? '⏸ Pause' : '▶ Play';
          if (!cancelled && chunks.length) {
            const ext = (rec.mimeType || mime || 'video/webm').includes('mp4') ? 'mp4' : 'webm';
            downloadBlob(new Blob(chunks, { type: rec.mimeType || mime || 'video/webm' }), `danonane-timelapse-${Date.now()}.${ext}`);
            toast('Timelapse video saved.');
          }
        };
        try { rec.stop(); } catch (_) { st.recording = null; }
      };
      st.recording = { cancel: () => { cancelled = true; finish(); } };
      vidBtn.classList.add('danger');
      rec.start(250);
      const loop = (now) => {
        const dt = Math.min(100, now - last); last = now;
        if (t < totalMs) t = Math.min(totalMs, t + dt * rate); else tail += dt;
        const p = poseAt(t);
        if (st.zoom > 1) {
          const k = 1 - Math.exp(-dt / 220);
          cam.x += (p.x - cam.x) * k; cam.y += (p.y - cam.y) * k;
        }
        renderFrame(octx, size, { t, zoom: st.zoom, cam, dim: st.dim, grid: st.showGrid, loot: st.showLoot, enemies: st.showEnemies, trailMode: st.trailMode, hud: true });
        vidBtn.textContent = `⏹ Stop (${Math.round((t / totalMs) * 100)}%)`;
        if (tail > 1200) { finish(); return; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    };

    // Keyboard shortcuts — only while this viewer is open.
    const onKey = (e) => {
      if (ui.matchReviewOverlay.hidden) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.composedPath && e.composedPath()[0] && e.composedPath()[0].tagName) || '';
      if (tag === 'SELECT') return;
      const onRange = tag === 'INPUT';
      let handled = true;
      switch (e.code) {
        case 'Space': togglePlay(); break;
        case 'ArrowLeft': if (onRange) return; setTime(st.t - 5000); break;
        case 'ArrowRight': if (onRange) return; setTime(st.t + 5000); break;
        case 'ArrowUp': cycleSpeed(1); break;
        case 'ArrowDown': cycleSpeed(-1); break;
        case 'BracketLeft': seekKill(-1); break;
        case 'BracketRight': seekKill(1); break;
        case 'Home': setTime(0); break;
        case 'End': setTime(totalMs); break;
        case 'Equal': case 'NumpadAdd': setZoom(st.zoom * 1.25); break;
        case 'Minus': case 'NumpadSubtract': setZoom(st.zoom / 1.25); break;
        case 'KeyZ': zoomBtn.click(); break;
        case 'KeyF': st.follow = !st.follow; syncUi(); break;
        case 'KeyT': trailBtn.click(); break;
        case 'KeyE': enemyBtn.click(); break;
        case 'KeyL': lootBtn.click(); break;
        case 'KeyG': gridBtn.click(); break;
        case 'KeyD': cycleDim(); break;
        case 'KeyP': exportPng(); break;
        case 'Enter': toggleFullscreen(); break;
        case 'Escape':
          if (document.fullscreenElement) return;
          ui.matchReviewOverlay.hidden = true; stopMatchTimelapseLoop(); break;
        default: handled = false;
      }
      if (handled) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }
    };
    window.addEventListener('keydown', onKey, true);

    // ---- Main loop ----
    let lastFrame = performance.now();
    const loop = (now) => {
      if (ui.matchReviewOverlay.hidden) { stopMatchTimelapseLoop(); return; }
      const dt = Math.min(250, now - lastFrame); lastFrame = now;
      if (st.playing && !st.recording) {
        st.t = Math.min(totalMs, st.t + dt * st.speed);
        scrub.value = Math.round(st.t);
        if (st.t >= totalMs) { st.playing = false; playBtn.textContent = '▶ Play'; }
        needsDraw = true;
      }
      // Smooth follow camera
      if (st.zoom > 1.01) {
        const p = poseAt(st.t);
        if (st.follow) {
          const k = st.playing ? 1 - Math.exp(-dt / 160) : 1;
          const nx = st.cam.x + (p.x - st.cam.x) * k, ny = st.cam.y + (p.y - st.cam.y) * k;
          if (Math.abs(nx - st.cam.x) > 0.01 || Math.abs(ny - st.cam.y) > 0.01) { st.cam.x = nx; st.cam.y = ny; needsDraw = true; }
        }
      } else { st.cam.x = mw / 2; st.cam.y = mh / 2; }
      const curW = canvas.getBoundingClientRect().width;
      if (curW !== loop.lastW) { loop.lastW = curW; needsDraw = true; }
      if (needsDraw || kills.some((k) => st.t >= k.t && st.t - k.t < 1400)) { needsDraw = false; drawMain(); }
      mrPlaybackRaf = requestAnimationFrame(loop);
    };
    mrCleanup = () => {
      window.removeEventListener('keydown', onKey, true);
      if (st.recording) st.recording.cancel();
      if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (_) {} }
    };
    drawMain();
    mrPlaybackRaf = requestAnimationFrame(loop);
  }

  /* Web Audio Kill Sound Synthesizer */
  let audioCtx = null;
  function getAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  const CUSTOM_KS_KEY = 'custom_kill_sound';
  const ksState = { objectUrl: '', mime: '', size: 0, noiseBuf: null, loaded: false };

  function getNoiseBuf(ctx) {
    if (ksState.noiseBuf && ksState.noiseBuf.sampleRate === ctx.sampleRate) return ksState.noiseBuf;
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    ksState.noiseBuf = buf;
    return buf;
  }

  async function loadCustomKillSound() {
    if (ksState.loaded) return;
    ksState.loaded = true;
    try {
      const db = await assetsIdbOpen();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readonly');
        const req = tx.objectStore(ASSETS_STORE).get(CUSTOM_KS_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (rec && rec.blob) {
        if (ksState.objectUrl) URL.revokeObjectURL(ksState.objectUrl);
        ksState.objectUrl = URL.createObjectURL(rec.blob);
        ksState.mime = rec.mime || rec.blob.type || '';
        ksState.size = Number(rec.size || rec.blob.size || 0);
        if (!S.visuals.killSoundName && rec.name) S.visuals.killSoundName = rec.name;
      }
    } catch (_) {}
    refreshKillSoundUI();
  }

  async function saveCustomKillSound(file) {
    if (!file) return;
    if (!/^audio\//i.test(file.type || '') && !/\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(file.name || '')) {
      toast('Unsupported audio file. Use MP3, WAV, OGG, or M4A.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('Audio file too large (max 5 MB).');
      return;
    }
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).put({ id: CUSTOM_KS_KEY, blob: file, mime: file.type || 'audio/mpeg', name: file.name || 'kill-sound', size: file.size || 0 });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      toast('Could not save kill sound: ' + err.message);
      return;
    }
    const prev = ksState.objectUrl;
    ksState.objectUrl = URL.createObjectURL(file);
    ksState.mime = file.type || 'audio/mpeg';
    ksState.size = file.size || 0;
    S.visuals.killSoundName = file.name || 'kill-sound';
    S.visuals.killSoundType = 'custom';
    S.visuals.killSound = true;
    save();
    refreshKillSoundUI();
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 500);
    toast('Custom kill sound saved!');
    playKillSound('custom', 0);
  }

  async function clearCustomKillSound() {
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).delete(CUSTOM_KS_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
    const prev = ksState.objectUrl;
    ksState.objectUrl = '';
    ksState.mime = '';
    ksState.size = 0;
    S.visuals.killSoundName = '';
    if (S.visuals.killSoundType === 'custom') S.visuals.killSoundType = 'ding';
    save();
    refreshKillSoundUI();
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 500);
    toast('Custom kill sound removed');
  }

  function refreshKillSoundUI() {
    if (!ui.ksStatus || !ui.ksStatus.isConnected) return;
    if (ksState.objectUrl) {
      ui.ksStatus.textContent = `Custom audio: ${S.visuals.killSoundName || 'uploaded file'}${ksState.size ? ' (' + fmtBytes(ksState.size) + ')' : ''}`;
    } else {
      ui.ksStatus.textContent = 'No custom audio uploaded (using built-in synth sounds).';
    }
  }

  function playKillSound(forceType, streakOverride) {
    try {
      const type = forceType || S.visuals.killSoundType || 'ding';
      const basePitch = clamp((Number(S.visuals.killSoundPitch) || 100) / 100, 0.5, 1.8);
      const streakIdx = typeof streakOverride === 'number'
        ? Math.max(0, Math.min(10, streakOverride))
        : (S.visuals.killSoundStreak && !forceType ? Math.min(10, Math.max(0, (net.lastKills || 1) - 1)) : 0);
      const pm = basePitch * (1 + streakIdx * 0.045);

      if (type === 'custom' && ksState.objectUrl) {
        const a = new Audio(ksState.objectUrl);
        a.volume = clamp((S.visuals.killSoundVolume || 60) / 100, 0.05, 1);
        a.playbackRate = clamp(pm, 0.5, 2.0);
        a.play().catch(() => {});
        return;
      }

      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vol = clamp((S.visuals.killSoundVolume || 60) / 100, 0.05, 1) * 0.35;
      const tone = (wave, f1, f2, dur, gainMul = 1, delay = 0) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = wave;
        o.frequency.setValueAtTime(Math.max(25, f1 * pm), now + delay);
        if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(25, f2 * pm), now + delay + dur);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol * gainMul, now + delay + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + delay); o.stop(now + delay + dur + 0.02);
      };
      const noiseBurst = (freq, q, dur, gainMul = 1, delay = 0) => {
        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuf(ctx);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass'; f.frequency.setValueAtTime(Math.max(80, freq * pm), now + delay); f.Q.value = q;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol * gainMul, now + delay);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        src.connect(f); f.connect(g); g.connect(ctx.destination);
        src.start(now + delay); src.stop(now + delay + dur + 0.02);
      };

      switch (type === 'custom' ? 'ding' : type) {
        case 'ding':
          tone('sine', 1046.5, 1567.98, 0.22, 1);
          break;
        case 'pop':
          tone('triangle', 420, 880, 0.12, 1);
          break;
        case 'coin':
          tone('square', 987.77, 987.77, 0.065, 0.45, 0);
          tone('square', 1318.51, 1318.51, 0.19, 0.45, 0.068);
          break;
        case 'headshot':
          noiseBurst(3400, 1.8, 0.055, 1.1, 0);
          tone('triangle', 260, 72, 0.09, 1.0, 0);
          tone('sine', 2100, 1750, 0.14, 0.55, 0.01);
          break;
        case 'glass':
          tone('triangle', 1567.98, 1567.98, 0.18, 0.55, 0);
          tone('sine', 2093.0, 2093.0, 0.22, 0.5, 0.03);
          tone('sine', 2637.02, 2637.02, 0.28, 0.45, 0.06);
          break;
        case 'laser':
          tone('sawtooth', 1480, 155, 0.18, 0.45, 0);
          tone('sine', 920, 110, 0.16, 0.4, 0);
          break;
        case 'bell':
          tone('sine', 587.33, 587.33, 0.55, 0.9, 0);
          tone('sine', 1421.3, 1408, 0.36, 0.35, 0);
          break;
        case 'cod':
          noiseBurst(2200, 2.2, 0.04, 1.2, 0);
          tone('triangle', 165, 58, 0.085, 1.1, 0);
          break;
        case 'levelup':
          tone('triangle', 523.25, 523.25, 0.09, 0.7, 0);
          tone('triangle', 659.25, 659.25, 0.09, 0.75, 0.06);
          tone('triangle', 783.99, 783.99, 0.11, 0.8, 0.12);
          tone('sine', 1046.5, 1046.5, 0.24, 0.85, 0.18);
          break;
        case 'retro8bit':
          tone('square', 523.25, 659.25, 0.07, 0.4, 0);
          tone('square', 783.99, 1046.5, 0.14, 0.42, 0.075);
          break;
        case 'bass':
          tone('sine', 160, 38, 0.28, 1.35, 0);
          tone('triangle', 110, 48, 0.18, 0.65, 0);
          break;
        case 'katana':
          noiseBurst(1600, 0.9, 0.16, 1.1, 0);
          tone('sine', 2450, 1280, 0.18, 0.55, 0.015);
          break;
        case 'bubblepop':
          tone('sine', 330, 1080, 0.085, 0.95, 0);
          tone('sine', 1320, 1760, 0.07, 0.4, 0.055);
          break;
        default:
          tone('sine', 587.33, 880, 0.32, 1);
          break;
      }
    } catch (_) {}
  }

  /* IndexedDB Storage (Replays + Uploaded Visual Assets) */
  const REPLAY_DB_NAME = 'DanonaneReplaysDB';
  const REPLAY_STORE = 'replays';
  let armTimeout = 0;
  let vanillaModalOpen = false;
  const replay = {
    mode: 'record', // 'record' | 'recent' | 'file'
    armedOneShot: false,
    list: [],
    selectedId: null,
    fileReplay: null,
    recording: null,
    active: false,
    activeSocket: null,
    activeData: null,
    paused: false,
    seeking: false,
    cinema: false,
    pendingSeekMs: 0,
    speed: 1,
    virtualTimeMs: 0,
    packetIndex: 0,
    finished: false,
    filter: 'all', // 'all' | 'fav' | 'win' | 'highkills'
    search: '',
    sort: 'newest',
  };

  // Keep replay records internally consistent. IndexedDB can restore typed
  // arrays as ArrayBuffers/normal objects depending on browser and version.
  // Invalid or empty packets make the fake socket stall, so repair them at
  // every import/load boundary instead of leaving that work to playback.
  function normalizeReplayRecord(rec, fallbackHost = 'survev.io') {
    if (!rec || !Array.isArray(rec.packets)) return null;
    const packets = [];
    let lastT = 0;
    for (const raw of rec.packets) {
      if (!raw) continue;
      const bytes = normalizePacketBytes(raw.d);
      if (!bytes.length) continue;
      const t = Math.max(lastT, Math.round(Number(raw.t) || 0));
      packets.push({ t, d: bytes });
      lastT = t;
    }
    if (!packets.length) return null;
    return {
      id: String(rec.id || 'rec_' + Date.now()),
      name: String(rec.name || ''),
      favorite: !!rec.favorite,
      host: String(rec.host || fallbackHost),
      createdAt: Number(rec.createdAt) || Date.now(),
      durationMs: Math.max(lastT, Math.round(Number(rec.durationMs) || 0)),
      markers: Array.isArray(rec.markers)
        ? rec.markers
            .map((m) => ({
              t: clamp(Math.round(Number(m?.t) || 0), 0, Math.max(lastT, Number(rec.durationMs) || 0)),
              type: m?.type === 'bookmark' ? 'bookmark' : 'kill',
              label: String(m?.label || (m?.type === 'bookmark' ? 'Bookmark' : 'Kill')),
            }))
            .sort((a, b) => a.t - b.t)
        : [],
      meta: {
        kills: Math.max(0, Math.round(Number(rec.meta?.kills) || 0)),
        placement: String(rec.meta?.placement || ''),
        weapons: Array.isArray(rec.meta?.weapons) ? rec.meta.weapons.map(String).slice(0, 8) : [],
      },
      packets,
    };
  }

  async function normalizeReplayRecordAsync(rec, fallbackHost = 'survev.io') {
    if (!rec || !Array.isArray(rec.packets)) return null;
    const packets = [];
    for (const packet of rec.packets) {
      if (!packet) continue;
      let data = packet.d;
      if (typeof Blob !== 'undefined' && data instanceof Blob) {
        try {
          data = new Uint8Array(await data.arrayBuffer());
        } catch (_) {
          data = new Uint8Array(0);
        }
      }
      packets.push({ t: packet.t, d: data });
    }
    return normalizeReplayRecord({ ...rec, packets }, fallbackHost);
  }

  function idbOpen() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
      const req = indexedDB.open(REPLAY_DB_NAME, 2);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(REPLAY_STORE)) {
          db.createObjectStore(REPLAY_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function sortReplayList() {
    replay.list.sort((a, b) => {
      const fa = a.favorite ? 1 : 0;
      const fb = b.favorite ? 1 : 0;
      if (fa !== fb) return fb - fa;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  async function loadSavedReplays() {
    try {
      const db = await idbOpen();
      const items = await new Promise((resolve, reject) => {
        const tx = db.transaction(REPLAY_STORE, 'readonly');
        const req = tx.objectStore(REPLAY_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });

      const repairedItems = [];
      for (const raw of items) {
        const rec = await normalizeReplayRecordAsync(raw, raw?.host || 'survev.io');
        if (!rec) continue;
        repairedItems.push(rec);
        const needsRepair =
          rec.packets.length !== raw.packets.length ||
          raw.packets.some((p, i) => !(p?.d instanceof Uint8Array) || Number(p?.t) !== rec.packets[i]?.t);
        if (needsRepair) {
          addDebugLog(`Auto-repaired replay data for "${formatReplayLabel(rec)}"`);
          try {
            const txW = db.transaction(REPLAY_STORE, 'readwrite');
            txW.objectStore(REPLAY_STORE).put(rec);
          } catch (_) {}
        }
      }

      const loadedIds = new Set(repairedItems.map((r) => r.id));
      replay.list = repairedItems.concat(replay.list.filter((r) => !loadedIds.has(r.id)));
      sortReplayList();
      if (!replay.selectedId && replay.list.length) replay.selectedId = replay.list[0].id;
      refreshReplayUI();
    } catch (err) {
      addDebugLog(`Replay DB load error: ${err.message}`, 'warn');
    }
  }

  async function saveReplayToDB(rec) {
    rec = normalizeReplayRecord(rec, rec?.host || 'survev.io');
    if (!rec) {
      addDebugLog('Skipped saving an empty or invalid replay', 'warn');
      return;
    }
    rec.favorite = !!rec.favorite;
    rec.name = rec.name || '';
    rec.markers = Array.isArray(rec.markers) ? rec.markers : [];
    rec.meta = rec.meta || { kills: 0, placement: '', weapons: [] };
    if (!replay.list.some((r) => r.id === rec.id)) {
      replay.list.unshift(rec);
    }

    const favorites = replay.list.filter((r) => r.favorite);
    const normals = replay.list.filter((r) => !r.favorite);
    normals.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    const maxN = clamp(S.replay.maxSaved || 10, 1, 50);
    const removed = normals.splice(maxN);
    replay.list = [...favorites, ...normals];
    sortReplayList();
    replay.selectedId = rec.id;

    try {
      const db = await idbOpen();
      const tx = db.transaction(REPLAY_STORE, 'readwrite');
      const store = tx.objectStore(REPLAY_STORE);
      store.put(rec);
      for (const old of removed) store.delete(old.id);
    } catch (err) {
      addDebugLog(`Replay DB save error: ${err.message}`, 'warn');
    }
    refreshReplayUI();
  }

  async function updateReplayInDB(rec) {
    if (!rec) return;
    sortReplayList();
    try {
      const db = await idbOpen();
      const tx = db.transaction(REPLAY_STORE, 'readwrite');
      tx.objectStore(REPLAY_STORE).put(rec);
    } catch (err) {
      addDebugLog(`Replay DB update error: ${err.message}`, 'warn');
    }
    refreshReplayUI();
  }

  async function deleteReplayFromDB(id, skipConfirm = false) {
    const target = replay.list.find((r) => r.id === id);
    if (!target) return;
    if (!skipConfirm && target.favorite) {
      if (!window.confirm(`"${formatReplayLabel(target)}" is favourited. Delete it anyway?`)) return;
    }
    replay.list = replay.list.filter((r) => r.id !== id);
    if (replay.selectedId === id) {
      replay.selectedId = replay.list.length ? replay.list[0].id : null;
    }
    try {
      const db = await idbOpen();
      const tx = db.transaction(REPLAY_STORE, 'readwrite');
      tx.objectStore(REPLAY_STORE).delete(id);
    } catch (_) {}
    refreshReplayUI();
  }

  async function clearNonFavoriteReplaysDB() {
    const favorites = replay.list.filter((r) => r.favorite);
    const toDelete = replay.list.filter((r) => !r.favorite);
    replay.list = favorites;
    replay.selectedId = replay.list.length ? replay.list[0].id : null;
    try {
      const db = await idbOpen();
      const tx = db.transaction(REPLAY_STORE, 'readwrite');
      const store = tx.objectStore(REPLAY_STORE);
      for (const old of toDelete) store.delete(old.id);
    } catch (_) {}
    refreshReplayUI();
  }

  function toggleReplayFavorite(rec) {
    if (!rec) return;
    if (rec === replay.fileReplay && !replay.list.some((r) => r.id === rec.id)) {
      rec.favorite = true;
      replay.fileReplay = null;
      replay.mode = 'recent';
      saveReplayToDB(rec);
      toast('Imported replay saved & favourited ★');
      return;
    }
    rec.favorite = !rec.favorite;
    updateReplayInDB(rec);
    toast(rec.favorite ? 'Added to Favourites ★' : 'Removed from Favourites');
  }

  function renameReplay(rec) {
    if (!rec) return;
    const next = window.prompt('Enter replay name (leave blank to reset to default):', rec.name || '');
    if (next === null) return;
    rec.name = next.trim();
    if (rec === replay.fileReplay && !replay.list.some((r) => r.id === rec.id)) {
      replay.fileReplay = null;
      replay.mode = 'recent';
      saveReplayToDB(rec);
    } else if (replay.list.some((r) => r.id === rec.id)) {
      updateReplayInDB(rec);
    } else {
      refreshReplayUI();
    }
    toast(rec.name ? `Renamed to "${rec.name}"` : 'Replay name reset');
  }

  function formatReplayLabel(rec) {
    if (!rec) return 'No recording';
    const star = rec.favorite ? '★ ' : '';
    const dur = fmtShortDuration(rec.durationMs);
    const metaParts = [];
    if (rec.meta && rec.meta.kills > 0) metaParts.push(`${rec.meta.kills}K`);
    if (rec.meta && rec.meta.placement) metaParts.push(rec.meta.placement);
    const metaSuffix = metaParts.length ? ` · ${metaParts.join(' ')}` : '';

    if (rec.name) {
      return `${star}${rec.name} (${dur}${metaSuffix})`;
    }
    const d = new Date(rec.createdAt || Date.now());
    const hhmm = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    const host = rec.host || 'survev.io';
    return `${star}${dur}${metaSuffix} ${hhmm} ${host}`;
  }

  function getActiveSelectedReplay() {
    if (replay.mode === 'file' && replay.fileReplay) return replay.fileReplay;
    if (replay.selectedId) {
      const found = replay.list.find((r) => r.id === replay.selectedId);
      if (found) return found;
    }
    return replay.fileReplay || replay.list[0] || null;
  }

  // A replay only starts when the user explicitly pressed Watch (one-shot, expires).
  // It must NEVER stay armed afterwards, or normal Play presses would run a replay.
  function isReplayArmed() {
    return !!replay.armedOneShot && !!replay.activeData;
  }

  function downloadReplayFile(rec) {
    if (!rec || !rec.packets || !rec.packets.length) {
      toast('Nothing to save');
      return;
    }
    const payload = {
      format: 'danonane-replay-v1',
      id: rec.id,
      name: rec.name || '',
      favorite: !!rec.favorite,
      host: rec.host,
      createdAt: rec.createdAt,
      durationMs: rec.durationMs,
      markers: rec.markers || [],
      meta: rec.meta || { kills: 0, placement: '', weapons: [] },
      packets: rec.packets.map((p) => [p.t, uint8ToBase64(normalizePacketBytes(p.d))]),
    };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const safeName = rec.name ? rec.name.replace(/[^a-z0-9_-]+/gi, '_') : new Date(rec.createdAt || Date.now()).toISOString().slice(0, 19).replace(/[:T]/g, '-');
    a.href = url;
    a.download = `survev-replay-${safeName}.svrep`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Replay file downloaded!');
  }

  function parseImportedReplayText(text, filename) {
    const json = JSON.parse(text);

    if (json && json.format === 'danonane-replay-v1' && Array.isArray(json.packets)) {
      const packets = json.packets.map(([t, b64]) => ({ t: Number(t) || 0, d: base64ToUint8(b64) }));
      const normalized = normalizeReplayRecord({
        id: json.id || 'file_' + Date.now(),
        name: json.name || '',
        favorite: !!json.favorite,
        host: json.host || filename || 'file',
        createdAt: json.createdAt || Date.now(),
        durationMs: json.durationMs || (packets.length ? packets[packets.length - 1].t : 0),
        markers: Array.isArray(json.markers) ? json.markers : [],
        meta: json.meta || { kills: 0, placement: '', weapons: [] },
        packets,
      }, filename || 'file');
      if (!normalized) throw new Error('Replay contains no valid packets');
      return normalized;
    }

    const entries = json?.log?.entries;
    if (Array.isArray(entries)) {
      for (const entry of entries) {
        const msgs = entry._webSocketMessages;
        if (!Array.isArray(msgs) || msgs.length < 5) continue;
        const incoming = msgs.filter((m) => m.type === 'receive' && m.data);
        if (incoming.length < 5) continue;
        const t0 = incoming[0].time || 0;
        const packets = incoming.map((m) => ({
          t: Math.max(0, Math.round(((m.time || t0) - t0) * 1000)),
          d: base64ToUint8(m.data),
        }));
        let host = filename || 'har-replay';
        try {
          host = new URL(entry.request.url).host;
        } catch (_) {}
        const normalized = normalizeReplayRecord({
          id: 'har_' + Date.now(),
          name: '',
          favorite: false,
          host,
          createdAt: Date.now(),
          durationMs: packets.length ? packets[packets.length - 1].t : 0,
          markers: [],
          meta: { kills: 0, placement: '', weapons: [] },
          packets,
        }, host);
        if (normalized) return normalized;
      }
    }

    throw new Error('Unsupported replay format');
  }

  function loadReplayFileObject(file, autoPlay = false) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseImportedReplayText(String(reader.result || ''), file.name);
        replay.fileReplay = parsed;
        replay.mode = 'file';
        refreshReplayUI();
        toast(`Loaded replay (${fmtShortDuration(parsed.durationMs)})`);
        if (autoPlay) triggerWatchReplay(parsed);
      } catch (err) {
        toast('Invalid replay file: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  function findStartButton() {
    const ids = ['btn-start-mode-0', 'btn-start-mode-1', 'btn-start-mode-2'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el && el.offsetParent !== null && !el.disabled && !el.classList.contains('btn-disabled')) {
        return el;
      }
    }
    return document.querySelector('[id^="btn-start-mode-"]:not([disabled]):not(.btn-disabled)');
  }

  function triggerWatchReplay(targetRec, seekMs = 0) {
    const rec = targetRec || getActiveSelectedReplay();
    if (!rec || !rec.packets || !rec.packets.length) {
      toast('Select or load a replay first!');
      return;
    }
    if (net.gameWs) {
      toast('Exit current match before starting a replay');
      return;
    }
    replay.activeData = rec;
    replay.pendingSeekMs = seekMs;
    replay.armedOneShot = true;
    clearTimeout(armTimeout);
    armTimeout = setTimeout(() => {
      replay.armedOneShot = false;
    }, 15000);

    const btn = findStartButton();
    if (btn) {
      addDebugLog(`Starting replay via #${btn.id}`);
      toast(seekMs > 0 ? `Seeking to ${fmtShortDuration(seekMs)}…` : 'Starting replay…');
      btn.click();
    } else {
      toast('Replay armed! Click Play Solo / Squad to start.');
    }
  }

  function setReplaySpeed(spd) {
    if (!replay.activeSocket) return;
    replay.activeSocket.setSpeed(spd);
    replay.speed = spd;
    updateReplayHud();
  }

  function toggleReplayPause() {
    if (!replay.activeSocket) return;
    if (replay.finished) {
      restartReplay();
      return;
    }
    replay.activeSocket.togglePause();
    updateReplayHud();
  }

  function setCinemaMode(on) {
    replay.cinema = !!on && replay.active;
    document.documentElement.classList.toggle('pl-cinema-mode', replay.cinema);
    if (root) root.classList.toggle('cinema', replay.cinema);
    if (ui.rhCinemaBtn) ui.rhCinemaBtn.classList.toggle('active', replay.cinema);
  }

  function jumpToMarker(dir) {
    if (!replay.active || !replay.activeData) return;
    const markers = replay.activeData.markers || [];
    if (!markers.length) {
      toast('No kill/bookmark markers in this replay');
      return;
    }
    const cur = replay.virtualTimeMs;
    const sorted = [...markers].sort((a, b) => a.t - b.t);
    if (dir > 0) {
      const next = sorted.find((m) => m.t > cur + 3200);
      if (next) seekReplayTo(Math.max(0, next.t - 2500));
      else toast('No later markers');
    } else {
      const prevs = sorted.filter((m) => m.t < cur - 500);
      if (prevs.length) {
        const prev = prevs[prevs.length - 1];
        seekReplayTo(Math.max(0, prev.t - 2500));
      } else {
        toast('No earlier markers');
      }
    }
  }

  function seekReplayTo(targetMs) {
    if (!replay.active || !replay.activeSocket || !replay.activeData) return;
    const total = replay.activeData.durationMs || 0;
    targetMs = clamp(Math.round(targetMs), 0, total);

    if (targetMs >= replay.virtualTimeMs) {
      replay.activeSocket.seekForwardTo(targetMs);
      return;
    }

    const rec = replay.activeData;
    const wasCinema = replay.cinema;
    exitReplay(true);
    let attempts = 0;
    const pollLobby = setInterval(() => {
      attempts++;
      const modalOk = document.querySelector('#modal-notification .modal-footer .btn, #ui-modal-disconnect .btn-confirm');
      if (modalOk && modalOk.offsetParent !== null) modalOk.click();

      const startBtn = findStartButton();
      const menuWrap = document.getElementById('start-menu-wrapper');
      const menuVisible = !menuWrap || menuWrap.style.display !== 'none';

      if (!net.gameWs && startBtn && startBtn.offsetParent !== null && menuVisible) {
        clearInterval(pollLobby);
        triggerWatchReplay(rec, targetMs);
        if (wasCinema) setTimeout(() => setCinemaMode(true), 200);
      } else if (attempts > 40) {
        clearInterval(pollLobby);
        toast('Could not auto-restart for backward seek');
      }
    }, 100);
  }

  function restartReplay() {
    if (!replay.active) return;
    seekReplayTo(0);
  }

  function exitReplay(silent = false) {
    const quitBtn =
      document.getElementById('btn-game-quit') ||
      document.querySelector('.btn-quit') ||
      document.getElementById('btn-stats-quit');

    setCinemaMode(false);
    if (replay.activeSocket) {
      try {
        replay.activeSocket.close(1000, 'Exited replay');
      } catch (_) {}
    }
    replay.active = false;
    replay.activeSocket = null;
    replay.armedOneShot = false;
    replay.seeking = false;
    updateReplayHud();

    if (quitBtn) {
      try {
        quitBtn.click();
      } catch (_) {}
    }
    if (!silent) {
      setTimeout(() => {
        const modalOk = document.querySelector('#modal-notification .modal-footer .btn, #ui-modal-disconnect .btn-confirm');
        if (modalOk && modalOk.offsetParent !== null) modalOk.click();
      }, 150);
    }
  }

  /* FakeReplayWebSocket */
  class FakeReplayWebSocket extends EventTarget {
    constructor(url, recData) {
      super();
      this.url = url;
      this.protocol = '';
      this.extensions = '';
      this.bufferedAmount = 0;
      // Survev's WebsocketConnection explicitly consumes ArrayBuffer frames.
      // Matching the native default here avoids a Blob conversion race while
      // the game is attaching its handlers to the replay socket.
      this.binaryType = 'arraybuffer';
      this.readyState = 0;
      this.CONNECTING = 0;
      this.OPEN = 1;
      this.CLOSING = 2;
      this.CLOSED = 3;

      this._handlers = { open: null, message: null, error: null, close: null };
      this._rec = recData;
      this._startedStream = false;
      this._timer = 0;
      this._seekTimer = 0;
      this._lastReal = 0;

      clearTimeout(armTimeout);
      replay.active = true;
      replay.activeSocket = this;
      replay.paused = false;
      replay.seeking = false;
      replay.speed = 1;
      replay.virtualTimeMs = 0;
      replay.packetIndex = 0;
      replay.finished = false;
      replay.armedOneShot = false;

      addDebugLog(`Replay WebSocket starting (${recData.packets.length} packets, ${fmtShortDuration(recData.durationMs)})`);

      setTimeout(() => {
        if (this.readyState !== 0) return;
        this.readyState = 1;
        this._emit('open', new Event('open'));
        renderTimelineMarkers();
        updateReplayHud();

        setTimeout(() => {
          if (this.readyState === 1 && !this._startedStream) this._beginStream();
        }, 120);
      }, 25);
    }

    get onopen() { return this._handlers.open; }
    set onopen(fn) { this._handlers.open = fn; }
    get onmessage() { return this._handlers.message; }
    set onmessage(fn) { this._handlers.message = fn; }
    get onerror() { return this._handlers.error; }
    set onerror(fn) { this._handlers.error = fn; }
    get onclose() { return this._handlers.close; }
    set onclose(fn) { this._handlers.close = fn; }

    _emit(type, event) {
      const fn = this._handlers[type];
      if (typeof fn === 'function') {
        try {
          fn.call(this, event);
        } catch (err) {
          addDebugLog(`Replay handler error (${type}): ${err.message}`, 'error');
        }
      }
      this.dispatchEvent(event);
    }

    _dispatchPacket(pkt) {
      const bytes = normalizePacketBytes(pkt.d);
      if (!bytes.length) return;
      const payload = this.binaryType === 'blob' ? new Blob([bytes]) : bytes.slice().buffer;
      this._emit('message', new MessageEvent('message', { data: payload }));
    }

    _beginStream() {
      if (this._startedStream || this.readyState !== 1) return;
      this._startedStream = true;
      this._lastReal = performance.now();

      const pkts = this._rec.packets;
      if (pkts.length && pkts[0].t > 100) {
        replay.virtualTimeMs = pkts[0].t - 20;
      }

      if (replay.pendingSeekMs > 0) {
        const target = replay.pendingSeekMs;
        replay.pendingSeekMs = 0;
        while (replay.packetIndex < pkts.length && replay.packetIndex < 3) {
          this._dispatchPacket(pkts[replay.packetIndex]);
          replay.virtualTimeMs = pkts[replay.packetIndex].t;
          replay.packetIndex++;
        }
        setTimeout(() => {
          if (this.readyState === 1) this.seekForwardTo(target);
        }, 90);
      }

      this._timer = setInterval(() => this._tick(), 10);
    }

    _tick() {
      if (this.readyState !== 1) {
        clearInterval(this._timer);
        return;
      }
      const now = performance.now();
      if (replay.paused || replay.finished || replay.seeking) {
        this._lastReal = now;
        return;
      }

      const dt = now - this._lastReal;
      this._lastReal = now;
      replay.virtualTimeMs += dt * replay.speed;

      const pkts = this._rec.packets;
      let processed = 0;
      while (replay.packetIndex < pkts.length && pkts[replay.packetIndex].t <= replay.virtualTimeMs) {
        this._dispatchPacket(pkts[replay.packetIndex]);
        replay.packetIndex++;
        processed++;
        if (processed >= 250) break;
      }

      if (replay.packetIndex >= pkts.length && !replay.finished) {
        replay.finished = true;
        updateReplayHud();
        toast('Replay finished! Drag timeline back, Restart, or Exit.');
      }
    }

    seekForwardTo(targetMs) {
      if (this.readyState !== 1) return;
      clearTimeout(this._seekTimer);
      replay.seeking = true;
      replay.finished = false;
      updateReplayHud();

      const pkts = this._rec.packets;
      const step = () => {
        if (this.readyState !== 1) {
          replay.seeking = false;
          return;
        }
        let batch = 0;
        while (replay.packetIndex < pkts.length && pkts[replay.packetIndex].t <= targetMs && batch < 300) {
          this._dispatchPacket(pkts[replay.packetIndex]);
          replay.virtualTimeMs = pkts[replay.packetIndex].t;
          replay.packetIndex++;
          batch++;
        }

        if (replay.packetIndex < pkts.length && pkts[replay.packetIndex].t <= targetMs) {
          updateReplayHud();
          this._seekTimer = setTimeout(step, 0);
        } else {
          replay.virtualTimeMs = targetMs;
          replay.seeking = false;
          this._lastReal = performance.now();
          if (replay.packetIndex >= pkts.length) replay.finished = true;
          updateReplayHud();
        }
      };
      step();
    }

    setSpeed(spd) {
      const now = performance.now();
      if (!replay.paused && !replay.finished && !replay.seeking && this._startedStream) {
        replay.virtualTimeMs += (now - this._lastReal) * replay.speed;
      }
      this._lastReal = now;
      replay.speed = spd;
    }

    togglePause() {
      const now = performance.now();
      if (!replay.paused && !replay.finished && !replay.seeking && this._startedStream) {
        replay.virtualTimeMs += (now - this._lastReal) * replay.speed;
      }
      this._lastReal = now;
      replay.paused = !replay.paused;
    }

    send(_data) {
      if (this.readyState === 1 && !this._startedStream) {
        setTimeout(() => this._beginStream(), 15);
      }
    }

    close(code = 1000, reason = '') {
      if (this.readyState === 3) return;
      clearInterval(this._timer);
      clearTimeout(this._seekTimer);
      this.readyState = 3;
      replay.active = false;
      replay.seeking = false;
      setCinemaMode(false);
      if (replay.activeSocket === this) replay.activeSocket = null;
      updateReplayHud();
      this._emit('close', new CloseEvent('close', { code, reason, wasClean: true }));
    }
  }

  /* Network Intercepts (find_game pass-through + WebSocket + Multi-Region Ping) */
  function extractUrl(input) {
    if (typeof input === 'string') return input;
    if (input && typeof input.url === 'string') return input.url;
    if (input && typeof input.href === 'string') return input.href;
    try {
      return String(input || '');
    } catch (_) {
      return '';
    }
  }

  function isFindGameUrl(url) {
    return typeof url === 'string' && url.toLowerCase().includes('find_game');
  }

  window.fetch = function (input, init) {
    const url = extractUrl(input);
    if (isFindGameUrl(url)) {
      return NativeFetch.apply(this, arguments)
        .then((resp) => {
          try {
            resp.clone().text().then((txt) => {
              if (txt && txt.startsWith('{')) {
                try {
                  localStorage.setItem(FINDGAME_CACHE_KEY, txt);
                } catch (_) {}
                const parsedFg = JSON.parse(txt);
                const fgId = parsedFg?.res?.[0]?.gameId || parsedFg?.gameId || '';
                if (fgId) net.lastFindGameId = String(fgId);
                addDebugLog(`find_game resolved (${url}) -> keys: ${Object.keys(parsedFg).join(',')}`);
              }
            }).catch(() => {});
          } catch (_) {}
          return resp;
        })
        .catch((err) => {
          if (isReplayArmed()) {
            const cached = localStorage.getItem(FINDGAME_CACHE_KEY);
            if (cached) {
              addDebugLog('Using cached find_game response for offline Replay');
              return new Response(cached, {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
              });
            }
          }
          throw err;
        });
    }
    return NativeFetch.apply(this, arguments);
  };

  if (window.XMLHttpRequest && !XMLHttpRequest.prototype.__dnFindGameHooked) {
    XMLHttpRequest.prototype.__dnFindGameHooked = true;
    const oOpen = XMLHttpRequest.prototype.open;
    const oSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function(method, url) {
      this.__dnUrl = extractUrl(url);
      return oOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function() {
      if (isFindGameUrl(this.__dnUrl)) {
        this.addEventListener('load', () => {
          try {
            const txt = String(this.responseText || '');
            if (txt.startsWith('{')) {
              const fg = JSON.parse(txt);
              const fgId = fg?.res?.[0]?.gameId || fg?.gameId || '';
              if (fgId) {
                net.lastFindGameId = String(fgId);
                syncEmoteRelay();
              }
            }
          } catch (_) {}
        });
      }
      return oSend.apply(this, arguments);
    };
  }

  const net = {
    gameWs: null,
    gameUrl: null,
    lastFindGameId: '',
    mapSeedKey: '',
    ptcWs: null,
    ping: null,
    minPing: 9999,
    maxPing: 0,
    samples: [],
    matchStart: 0,
    regionPings: {},
    lastKills: 0,
  };
  let pingTimer = 0;
  let pingProbeTimeout = 0;
  let pingGen = 0;

  const origLog = console.log;
  console.log = function (...args) {
    try {
      if (args.length >= 6 && args[0] === 'region' && args[4] === 'ping') {
        const region = String(args[1]);
        const sec = parseFloat(args[5]);
        if (!isNaN(sec) && sec < 5) {
          const ms = Math.round(sec * 1000);
          net.regionPings[region] = ms;
          if (!net.gameWs && (net.ping == null || region === 'eu')) {
            net.ping = ms;
          }
          updateServerDropdownPings();
        }
      }
    } catch (_) {}
    return origLog.apply(console, args);
  };

  function stopPing() {
    pingGen++;
    clearTimeout(pingTimer);
    clearTimeout(pingProbeTimeout);
    pingTimer = 0;
    pingProbeTimeout = 0;
    if (net.ptcWs) {
      try {
        net.ptcWs.onopen = net.ptcWs.onmessage = net.ptcWs.onerror = net.ptcWs.onclose = null;
        net.ptcWs.close();
      } catch (_) {}
      net.ptcWs = null;
    }
  }

  function resolvePtcUrl() {
    if (net.gameUrl && !net.gameUrl.includes('replay.local')) {
      try {
        const u = new URL(net.gameUrl, location.href);
        const proto = u.protocol === 'ws:' ? 'ws:' : 'wss:';
        return `${proto}//${u.host}/ptc`;
      } catch (_) {}
    }
    const region =
      document.getElementById('server-select-main')?.value ||
      document.getElementById('team-server-select')?.value ||
      'eu';
    return REGION_SERVERS[region] || REGION_SERVERS.eu;
  }

  function startPing() {
    stopPing();
    const gen = pingGen;
    const targetUrl = resolvePtcUrl();

    let ws;
    try {
      ws = new NativeWS(targetUrl);
    } catch (err) {
      pingTimer = setTimeout(() => gen === pingGen && startPing(), 3000);
      return;
    }
    ws.binaryType = 'arraybuffer';
    net.ptcWs = ws;

    let sentAt = 0;
    let awaitingProbe = false;
    const scheduleProbe = (delay = 1000) => {
      clearTimeout(pingTimer);
      pingTimer = setTimeout(probe, delay);
    };
    const probe = () => {
      if (gen !== pingGen || ws.readyState !== 1) return;
      awaitingProbe = true;
      sentAt = performance.now();
      clearTimeout(pingProbeTimeout);
      pingProbeTimeout = setTimeout(() => {
        if (gen !== pingGen || ws.readyState !== 1 || !awaitingProbe) return;
        awaitingProbe = false;
        scheduleProbe(250);
      }, 2500);
      try {
        ws.send(new ArrayBuffer(1));
      } catch (_) {
        awaitingProbe = false;
      }
    };

    ws.onopen = () => probe();
    ws.onmessage = () => {
      if (gen !== pingGen || !awaitingProbe) return;
      awaitingProbe = false;
      clearTimeout(pingProbeTimeout);
      const rtt = Math.round(performance.now() - sentAt);
      if (rtt <= 0 || rtt >= 3000) {
        scheduleProbe(250);
        return;
      }
      net.samples.push(rtt);
      if (net.samples.length > 12) net.samples.shift();
      const recent = net.samples.slice(-9).sort((a, b) => a - b);
      net.ping = recent[Math.floor(recent.length / 2)];
      net.minPing = Math.min(net.minPing, rtt);
      net.maxPing = Math.max(net.maxPing, rtt);
      scheduleProbe(1000);
    };

    const onErrorOrClose = () => {
      if (gen !== pingGen) return;
      pingTimer = setTimeout(() => gen === pingGen && startPing(), 3000);
    };
    ws.onerror = onErrorOrClose;
    ws.onclose = onErrorOrClose;
  }

  function probeAllRegions() {
    if (net.gameWs || !S.ui.serverDropdownPing || music.playing) return;
    for (const [reg, url] of Object.entries(REGION_SERVERS)) {
      try {
        const pws = new NativeWS(url);
        pws.binaryType = 'arraybuffer';
        let t0 = 0;
        const killer = setTimeout(() => {
          try { pws.close(); } catch (_) {}
        }, 4000);
        pws.onopen = () => {
          t0 = performance.now();
          try { pws.send(new ArrayBuffer(1)); } catch (_) {}
        };
        pws.onmessage = () => {
          clearTimeout(killer);
          const ms = Math.round(performance.now() - t0);
          if (!isNaN(ms) && ms > 0 && ms < 3000) {
            net.regionPings[reg] = ms;
            updateServerDropdownPings();
          }
          try { pws.close(); } catch (_) {}
        };
        pws.onerror = () => clearTimeout(killer);
      } catch (_) {}
    }
  }

  function isPlaySocket(url) {
    if (typeof url !== 'string') return false;
    if (url.includes('/ptc') || url.includes('/team_v2')) return false;
    return url.includes('/play') || url.includes('gameId=');
  }

  function onGameSocket(ws, url, isReplaySock) {
    addDebugLog(`Game socket established: ${url}${isReplaySock ? ' [REPLAY]' : ''}`);
    net.gameWs = ws;
    net.gameUrl = url;
    net.lastKills = 0;
    setVanillaReplaysModal(false);
    if (!isReplaySock) {
      try { hookOutgoingEmotes(ws); } catch (_) {}
      ws.addEventListener('message', (ev) => {
        if (ev.data instanceof Blob) {
          ev.data.arrayBuffer().then((buf) => matchTracker.onPacket(buf)).catch(() => {});
        } else {
          matchTracker.onPacket(ev.data);
        }
      });
    }

    let rec = null;
    let finishRecording = () => {};
    if (!isReplaySock && S.replay.autoRecord) {
      let hostLabel = 'survev.io';
      try {
        hostLabel = new URL(url, location.href).host;
      } catch (_) {}
      rec = {
        id: 'rec_' + Date.now(),
        name: '',
        favorite: false,
        host: hostLabel,
        createdAt: Date.now(),
        startPerf: performance.now(),
        durationMs: 0,
        markers: [],
        meta: { kills: 0, placement: '', weapons: [] },
        packets: [],
        pendingPackets: 0,
        closeRequested: false,
        saved: false,
      };
      replay.recording = rec;

      finishRecording = () => {
        if (!rec || rec.saved || !rec.closeRequested || rec.pendingPackets > 0) return;
        rec.saved = true;
        const savedObj = normalizeReplayRecord({
          id: rec.id,
          name: rec.name,
          favorite: false,
          host: rec.host,
          createdAt: rec.createdAt,
          durationMs: rec.durationMs,
          markers: rec.markers,
          meta: rec.meta,
          packets: rec.packets,
        }, rec.host);
        if (savedObj && savedObj.packets.length >= 10 && savedObj.durationMs >= 1000) {
          saveReplayToDB(savedObj);
          addDebugLog(`Saved match replay (${fmtShortDuration(savedObj.durationMs)}, ${savedObj.packets.length} packets)`);
        } else {
          addDebugLog('Discarded replay with too little valid data', 'warn');
        }
        if (replay.recording === rec) replay.recording = null;
      };

      ws.addEventListener('message', (ev) => {
        if (!rec || !S.replay.autoRecord) return;
        const t = Math.max(0, Math.round(performance.now() - rec.startPerf));
        if (ev.data instanceof Blob) {
          const entry = { t, d: new Uint8Array(0) };
          rec.packets.push(entry);
          rec.pendingPackets++;
          rec.durationMs = t;
          ev.data.arrayBuffer().then((buf) => {
            entry.d = new Uint8Array(buf);
          }).catch(() => {
            entry.d = new Uint8Array(0);
          }).finally(() => {
            rec.pendingPackets = Math.max(0, rec.pendingPackets - 1);
            finishRecording();
          });
        } else {
          // Keep a view of the socket buffer during recording. IndexedDB still
          // clones it when the replay is saved, but this avoids cloning every
          // packet on the game's hot message path.
          const bytes = normalizePacketBytes(ev.data);
          if (!bytes.length) return;
          rec.packets.push({ t, d: bytes });
          rec.durationMs = t;
        }
      });
    }

    ws.addEventListener('open', () => {
      if (net.gameWs !== ws) return;
      if (rec) rec.startPerf = performance.now();
      net.matchStart = performance.now();
      net.lastKills = 0;
      net.mapSeedKey = '';
      if (!isReplaySock) {
        emoteNet.announced.clear();
        matchTracker.start(url);
        startPing();
        syncEmoteRelay();
      }
      applyVisuals();
      refreshReplayUI();
    });

    ws.addEventListener('close', () => {
      if (rec) {
        rec.closeRequested = true;
        finishRecording();
      }

      if (net.gameWs !== ws) return;
      if (!isReplaySock) matchTracker.finish();
      net.gameWs = null;
      net.gameUrl = null;
      net.mapSeedKey = '';
      net.lastFindGameId = '';
      net.matchStart = 0;
      net.lastKills = 0;
      syncEmoteRelay();
      if (isReplaySock) {
        replay.active = false;
        replay.activeSocket = null;
        setCinemaMode(false);
        updateReplayHud();
      }
      startPing();
      applyVisuals();
      refreshReplayUI();
    });
  }

  window.WebSocket = new Proxy(NativeWS, {
    construct(target, args) {
      const url = String(args[0] || '');
      if (isPlaySocket(url) && isReplayArmed()) {
        const rec = replay.activeData;
        if (rec && rec.packets && rec.packets.length) {
          addDebugLog(`WebSocket intercepted for Replay (${url})`);
          const fakeWs = new FakeReplayWebSocket(url, rec);
          onGameSocket(fakeWs, url, true);
          return fakeWs;
        }
      }
      const ws = Reflect.construct(target, args);
      try {
        if (isPlaySocket(url)) {
          onGameSocket(ws, url, false);
        }
      } catch (_) {}
      return ws;
    },
  });

  /* YouTube Music Engine (Light DOM Bridge) */
  const music = {
    player: null,
    apiLoading: false,
    pendingPlay: false,
    loadedTrackId: null,
    ready: false,
    playing: false,
    duration: 0,
    currentTime: 0,
    playlistModalOpen: false,
    lastSyncAt: 0,
    uiCache: Object.create(null),
    searchToken: 0,
    ignoreEndedUntil: 0,
  };

  const MUSIC_SEARCH_APIS = [
    { base: 'https://yt-api.faizankhichi.me/', type: 'youtube-search' },
    { base: 'https://pipedapi.kavin.rocks', type: 'piped' },
  ];

  function extractYTId(input) {
    if (!input) return null;
    const trimmed = input.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : null;
  }

  function getActivePlaylist() {
    if (!S.music.playlists || !S.music.playlists.length) {
      S.music.playlists = clone(DEFAULTS.music.playlists);
    }
    let pl = S.music.playlists.find((p) => p.id === S.music.activePlaylistId);
    if (!pl) {
      pl = S.music.playlists[0];
      S.music.activePlaylistId = pl.id;
    }
    return pl;
  }

  function getCurrentTrack() {
    const pl = getActivePlaylist();
    if (!pl.tracks.length) return null;
    const idx = clamp(S.music.currentTrackIndex || 0, 0, pl.tracks.length - 1);
    return pl.tracks[idx];
  }

  function setupLightDomBridge() {
    let bridge = document.getElementById('pl-yt-light-bridge');
    if (!bridge) {
      bridge = document.createElement('div');
      bridge.id = 'pl-yt-light-bridge';
      bridge.style.cssText = `
        position: fixed;
        left: -9999px;
        top: 20px;
        width: 240px;
        height: 140px;
        z-index: 2147483647;
        border-radius: 12px;
        overflow: hidden;
        pointer-events: auto;
        box-shadow: 0 0 25px rgba(0,0,0,0.85);
        border: 1px solid #4f7cff;
        opacity: 0;
        transform: translateY(14px);
        transition: transform 0.22s ease, opacity 0.22s ease, left 0s linear 0.22s, top 0s linear 0.22s;
      `;
      const target = document.createElement('div');
      target.id = 'pl-yt-iframe-target';
      target.style.cssText = 'width:100%;height:100%;pointer-events:none;';
      bridge.appendChild(target);
      const dragShield = document.createElement('div');
      dragShield.id = 'pl-yt-drag-shield';
      dragShield.title = 'Drag video window';
      dragShield.style.cssText = 'position:absolute;inset:0;z-index:2;cursor:move;background:transparent;pointer-events:auto;';
      dragShield.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        const startX = event.clientX;
        const startY = event.clientY;
        const pos = S.pos.musicVideo || (S.pos.musicVideo = { x: 20, y: 20 });
        const originX = Number(pos.x) || 20;
        const originY = Number(pos.y) || 20;
        dragShield.setPointerCapture?.(event.pointerId);
        const move = (moveEvent) => {
          pos.x = clamp(originX + moveEvent.clientX - startX, 0, Math.max(0, window.innerWidth - bridge.offsetWidth));
          pos.y = clamp(originY + moveEvent.clientY - startY, 0, Math.max(0, window.innerHeight - bridge.offsetHeight));
          bridge.style.left = `${pos.x}px`;
          bridge.style.top = `${pos.y}px`;
        };
        const end = () => {
          dragShield.removeEventListener('pointermove', move);
          dragShield.removeEventListener('pointerup', end);
          dragShield.removeEventListener('pointercancel', end);
          save();
        };
        dragShield.addEventListener('pointermove', move);
        dragShield.addEventListener('pointerup', end);
        dragShield.addEventListener('pointercancel', end);
      });
      bridge.appendChild(dragShield);
      (document.body || document.documentElement).appendChild(bridge);
    }
    return bridge;
  }

  function loadYouTubeIframeAPI() {
    if (!getCurrentTrack() || music.player || music.apiLoading) return;
    music.apiLoading = true;
    setupLightDomBridge();
    if (window.YT && window.YT.Player) {
      music.apiLoading = false;
      initYTPlayer();
      return;
    }
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
    window.onYouTubeIframeAPIReady = () => {
      music.apiLoading = false;
      initYTPlayer();
    };
  }

  function initYTPlayer() {
    if (music.player || !window.YT || !window.YT.Player) {
      music.apiLoading = false;
      return;
    }
    const track = getCurrentTrack();
    if (!track) {
      music.apiLoading = false;
      return;
    }
    const initialId = track.id;
    music.loadedTrackId = initialId;

    try {
      music.player = new window.YT.Player('pl-yt-iframe-target', {
        height: '140',
        width: '240',
        videoId: initialId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          origin: location.origin,
        },
        events: {
          onReady: (e) => {
            music.apiLoading = false;
            music.ready = true;
            addDebugLog('YouTube Player Ready & Attached to Light DOM');
            e.target.setVolume(S.music.volume);
            if (typeof e.target.setPlaybackQuality === 'function') e.target.setPlaybackQuality('small');
            if (music.pendingPlay) {
              music.pendingPlay = false;
              const current = getCurrentTrack();
              if (current) {
                music.loadedTrackId = current.id;
                e.target.loadVideoById(current.id);
                e.target.playVideo();
              }
            }
            updateMusicUI();
          },
          onStateChange: (e) => {
            music.playing = e.data === 1;
            if (e.data === 0) {
              if (performance.now() < music.ignoreEndedUntil) {
                updateMusicUI();
                return;
              }
              if (S.music.loop) {
                music.player.seekTo(0);
                music.player.playVideo();
              } else if (S.music.autoNext) {
                nextTrack();
              }
            }
            updateMusicUI();
          },
          onError: (e) => {
            addDebugLog(`YouTube playback error: ${e.data}`, 'warn');
          },
        },
      });
    } catch (err) {
      music.apiLoading = false;
      addDebugLog(`YT Player init error: ${err.message}`, 'error');
    }
  }

  function playTrackByIndex(idx) {
    const pl = getActivePlaylist();
    if (!pl.tracks.length) {
      stopMusicPlayback();
      return;
    }
    S.music.currentTrackIndex = clamp(idx, 0, pl.tracks.length - 1);
    save();
    const track = getCurrentTrack();
    if (!track) return;
    music.ignoreEndedUntil = 0;
    music.loadedTrackId = track.id;

    if (music.player && music.ready) {
      music.player.loadVideoById(track.id);
      music.player.playVideo();
    } else {
      music.pendingPlay = true;
      loadYouTubeIframeAPI();
    }
    updateMusicUI();
    if (music.playlistModalOpen) renderPlaylistModal();
  }

  function nextTrack() {
    const pl = getActivePlaylist();
    if (!pl.tracks.length) return;
    const nextIdx = (S.music.currentTrackIndex + 1) % pl.tracks.length;
    playTrackByIndex(nextIdx);
  }

  function prevTrack() {
    const pl = getActivePlaylist();
    if (!pl.tracks.length) return;
    const prevIdx = (S.music.currentTrackIndex - 1 + pl.tracks.length) % pl.tracks.length;
    playTrackByIndex(prevIdx);
  }

  function togglePlayPause() {
    const track = getCurrentTrack();
    if (!track) {
      toast('Your playlist is empty! Add a song first.');
      return;
    }
    if (!music.player || !music.ready) {
      music.pendingPlay = true;
      loadYouTubeIframeAPI();
      toast('Connecting to YouTube…');
      return;
    }
    if (music.playing) {
      music.player.pauseVideo();
    } else {
      if (music.loadedTrackId !== track.id) {
        music.loadedTrackId = track.id;
        music.player.loadVideoById(track.id);
      }
      music.player.playVideo();
    }
  }

  function stopMusicPlayback() {
    music.ignoreEndedUntil = performance.now() + 1000;
    music.pendingPlay = false;
    music.loadedTrackId = null;
    if (music.player && music.ready) {
      try { music.player.stopVideo(); } catch (_) {}
    }
    music.playing = false;
    music.currentTime = 0;
    music.duration = 0;
    music.lastSyncAt = 0;
    updateMusicUI();
  }

  function addTrackToActivePlaylist(urlOrId, playImmediately = false, metadata = null) {
    const id = extractYTId(urlOrId);
    if (!id) {
      toast('Invalid YouTube URL or Video ID');
      return;
    }
    const pl = getActivePlaylist();
    const newTrack = {
      id,
      title: metadata?.title || 'Loading info…',
      author: metadata?.author || 'YouTube',
    };
    pl.tracks.push(newTrack);
    const newIndex = pl.tracks.length - 1;
    save();
    toast('Track added to playlist!');

    if (!metadata) {
      fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${id}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.title) {
            newTrack.title = data.title;
            newTrack.author = data.author_name || 'YouTube';
            save();
            if (music.playlistModalOpen) renderPlaylistModal();
            updateMusicUI();
          }
        })
        .catch(() => {});
    }

    if (playImmediately) {
      playTrackByIndex(newIndex);
    }
    if (music.playlistModalOpen) renderPlaylistModal();
    updateMusicUI();
  }

  function addTrackToPlaylist(playlistId, result, playImmediately = false) {
    if (playlistId === S.music.activePlaylistId) {
      addTrackToActivePlaylist(result.id, playImmediately, result);
      return;
    }
    const playlist = S.music.playlists.find((item) => item.id === playlistId);
    if (!playlist) return;
    playlist.tracks.push({ id: result.id, title: result.title || 'Untitled video', author: result.author || 'YouTube' });
    save();
    if (music.playlistModalOpen) renderPlaylistModal();
    toast(`Added to "${playlist.name}"`);
  }

  function searchText(value) {
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map(searchText).filter(Boolean).join('');
    if (value && typeof value === 'object') {
      if (typeof value.text === 'string') return value.text;
      if (typeof value.simpleText === 'string') return value.simpleText;
      if (Array.isArray(value.runs)) return value.runs.map(searchText).join('');
      if (typeof value.name === 'string') return value.name;
      if (typeof value.title === 'string') return value.title;
      if (value.title && typeof value.title === 'object') return searchText(value.title);
    }
    return '';
  }

  function searchThumbnail(value) {
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return searchThumbnail(value[0]);
    if (value && typeof value === 'object') {
      return value.url || value.src || value.thumbnails?.[0]?.url || '';
    }
    return '';
  }

  function searchMusicResultId(item) {
    if (item && (item.videoId || item.id)) return String(item.videoId || item.id);
    const raw = String(item?.url || item?.link || '');
    return raw.match(/[?&]v=([\w-]{11})/)?.[1] || raw.match(/\/watch(?:\?v=|\/)([\w-]{11})/)?.[1] || raw.match(/\/([\w-]{11})(?:\?|$)/)?.[1] || null;
  }

  function formatSearchDuration(seconds) {
    if (typeof seconds === 'string' && seconds.includes(':')) return seconds;
    const n = Number(seconds);
    if (!Number.isFinite(n) || n <= 0) return '';
    return fmtTime(n);
  }

  function refreshMusicSearchPlaylists() {
    if (!ui.musicSearchPlaylist) return;
    const selected = ui.musicSearchPlaylist.value || S.music.activePlaylistId;
    ui.musicSearchPlaylist.textContent = '';
    for (const playlist of S.music.playlists || []) {
      ui.musicSearchPlaylist.append(h('option', { value: playlist.id }, playlist.name));
    }
    ui.musicSearchPlaylist.value = (S.music.playlists || []).some((playlist) => playlist.id === selected)
      ? selected
      : S.music.activePlaylistId;
  }

  function renderMusicSearchResults(results) {
    if (!ui.musicSearchResults) return;
    ui.musicSearchResults.textContent = '';
    for (const result of results) {
      const thumb = h('img', {
        src: result.thumbnail || `https://img.youtube.com/vi/${result.id}/mqdefault.jpg`,
        alt: '',
        loading: 'lazy',
        style: 'width:72px;height:42px;object-fit:cover;border-radius:5px;background:#181814;flex:0 0 auto;',
      });
      thumb.addEventListener('error', () => { thumb.style.visibility = 'hidden'; });
      const duration = result.duration ? ` · ${formatSearchDuration(result.duration)}` : '';
      const info = h(
        'div',
        { style: 'min-width:0;flex:1;cursor:pointer;' },
        h('div', { style: 'font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, result.title),
        h('div', { style: 'font-size:10px;color:rgba(255,255,255,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' }, `${result.author || 'YouTube'}${duration}`)
      );
      const addBtn = setLabel(h('button', { class: 'btn', style: 'padding:5px 8px;font-size:11px;' }), 'plus', 'Add');
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        addTrackToPlaylist(ui.musicSearchPlaylist?.value || S.music.activePlaylistId, result, false);
      });
      const playBtn = setLabel(h('button', { class: 'btn', style: 'padding:5px 8px;font-size:11px;', title: 'Play' }), 'play');
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        addTrackToActivePlaylist(result.id, true, result);
      });
      info.addEventListener('click', () => addTrackToActivePlaylist(result.id, true, result));
      ui.musicSearchResults.append(h('div', { style: 'display:flex;align-items:center;gap:7px;padding:6px 7px;margin-top:4px;border-radius:6px;background:rgba(0,0,0,.25);' }, thumb, info, playBtn, addBtn));
    }
  }

  async function searchMusic(query) {
    const q = String(query || '').trim();
    if (!ui.musicSearchResults || !ui.musicSearchStatus) return;
    if (q.length < 2) {
      ui.musicSearchStatus.textContent = 'Type at least two characters to search.';
      ui.musicSearchResults.textContent = '';
      return;
    }

    const token = ++music.searchToken;
    ui.musicSearchStatus.textContent = 'Searching YouTube…';
    ui.musicSearchResults.textContent = '';
    let items = null;
    for (const source of MUSIC_SEARCH_APIS) {
      try {
        const url = source.type === 'youtube-search'
          ? `${source.base}?q=${encodeURIComponent(q)}&type=video`
          : `${source.base}/search?q=${encodeURIComponent(q)}&filter=videos&page=1`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Search returned ${response.status}`);
        const data = await response.json();
        items = Array.isArray(data) ? data : data.items || data.results || [];
        if (items.length) break;
      } catch (_) {}
    }
    if (token !== music.searchToken) return;

    const results = (items || [])
      .map((item) => {
        const id = searchMusicResultId(item);
        if (!id) return null;
        return {
          id,
          title: searchText(item.title) || 'Untitled video',
          author: searchText(item.uploaderName || item.uploader || item.author || item.channel) || 'YouTube',
          thumbnail: searchThumbnail(item.thumbnail || item.thumbnailUrl || item.videoThumbnails || item.thumbnails),
          duration: searchText(item.duration || item.lengthSeconds || item.length) || item.duration || item.lengthSeconds || item.length || 0,
        };
      })
      .filter(Boolean)
      .slice(0, 10);

    if (!results.length) {
      ui.musicSearchStatus.textContent = 'No results or search service unavailable. Try another search.';
      return;
    }
    ui.musicSearchStatus.textContent = `${results.length} result${results.length === 1 ? '' : 's'} · click a title to play`;
    renderMusicSearchResults(results);
  }

  function updateMusicUI() {
    const now = performance.now();
    const shouldSync = music.playing || (menuOpen && activeTab === 'music') || S.hud.musicHud || S.music.showVideo;
    if (music.player && music.ready && shouldSync && now - music.lastSyncAt >= 450) {
      try {
        music.currentTime = music.player.getCurrentTime() || 0;
        music.duration = music.player.getDuration() || 0;
        music.lastSyncAt = now;
      } catch (_) {}
    }
    const cache = music.uiCache;
    const track = getCurrentTrack();
    const thumbUrl = track && track.id ? `https://img.youtube.com/vi/${track.id}/mqdefault.jpg` : '';
    const titleStr = track ? track.title : 'No Track Selected';
    const authorStr = track ? track.author : 'Add a song below';
    const timeStr = `${fmtTime(music.currentTime)} / ${fmtTime(music.duration)}`;

    if (ui.tabMThumb && cache.tabThumb !== thumbUrl) {
      ui.tabMThumb.src = thumbUrl;
      ui.tabMThumb.style.display = thumbUrl ? 'block' : 'none';
      cache.tabThumb = thumbUrl;
    }
    if (ui.tabMTitle && cache.tabTitle !== titleStr) { ui.tabMTitle.textContent = titleStr; cache.tabTitle = titleStr; }
    if (ui.tabMAuthor && cache.tabAuthor !== authorStr) { ui.tabMAuthor.textContent = authorStr; cache.tabAuthor = authorStr; }
    const playLabel = music.playing ? 'Pause' : 'Play';
    if (ui.tabMPlayBtn && cache.tabPlay !== playLabel) { setLabel(ui.tabMPlayBtn, playLabel.toLowerCase(), playLabel); cache.tabPlay = playLabel; }
    if (ui.tabMTime && cache.tabTime !== timeStr) { ui.tabMTime.textContent = timeStr; cache.tabTime = timeStr; }
    if (ui.tabMSeek && music.duration > 0 && !ui.mSeekDragging) {
      const max = Math.floor(music.duration);
      const value = Math.floor(music.currentTime);
      if (cache.seekMax !== max) { ui.tabMSeek.max = max; cache.seekMax = max; }
      if (cache.seekValue !== value) { ui.tabMSeek.value = value; cache.seekValue = value; }
      paintRange(ui.tabMSeek);
    }
    if (ui.tabMLoopBtn) {
      const loop = !!S.music.loop;
      if (cache.loop !== loop) { ui.tabMLoopBtn.classList.toggle('active', loop); cache.loop = loop; }
    }

    if (ui.hudMThumb && cache.hudThumb !== thumbUrl) {
      ui.hudMThumb.src = thumbUrl;
      ui.hudMThumb.style.display = thumbUrl ? 'block' : 'none';
      cache.hudThumb = thumbUrl;
    }
    if (ui.hudMTitle && cache.hudTitle !== titleStr) {
      ui.hudMTitle.replaceChildren(h('span', {}, titleStr));
      cache.hudTitle = titleStr;
      cache.hudScroll = null;
    }
    // A title too long for the box slides back and forth. It can only be measured while the box is shown.
    if (ui.hudMTitle && cache.hudScroll !== titleStr && ui.hudMTitle.clientWidth) {
      const extra = ui.hudMTitle.firstChild.scrollWidth - ui.hudMTitle.clientWidth;
      ui.hudMTitle.classList.toggle('scroll', extra > 2);
      ui.hudMTitle.style.setProperty('--shift', `${-extra}px`);
      ui.hudMTitle.style.setProperty('--time', `${6 + extra / 18}s`);
      cache.hudScroll = titleStr;
    }
    if (ui.hudMFill) {
      const done = music.duration > 0 ? Math.round(clamp(music.currentTime / music.duration, 0, 1) * 1000) / 1000 : 0;
      if (cache.hudDone !== done) { ui.hudMFill.style.transform = `scaleX(${done})`; cache.hudDone = done; }
    }
    if (ui.hudMTime && cache.hudTime !== timeStr) { ui.hudMTime.textContent = timeStr; cache.hudTime = timeStr; }
    const hudLabel = music.playing ? 'pause' : 'play';
    if (ui.hudMBtn && cache.hudPlay !== hudLabel) { setLabel(ui.hudMBtn, hudLabel); cache.hudPlay = hudLabel; }

    const bridge = document.getElementById('pl-yt-light-bridge');
    if (bridge) {
      const edge = (S.ui.variant === 'modern' ? '2px' : '1px') + ' solid ' + S.accent;
      if (cache.bridgeEdge !== edge) {
        bridge.style.border = edge;
        cache.bridgeEdge = edge;
      }
      const show = !!S.music.showVideo;
      if (cache.bridgeShow !== show) {
        bridge.style.transitionDelay = show ? '0s, 0s, 0s' : '0s, 0s, 0.22s';
        const pos = S.pos.musicVideo || (S.pos.musicVideo = { x: 20, y: 20 });
        bridge.style.left = show ? `${Number(pos.x) || 20}px` : '-9999px';
        bridge.style.top = show ? `${Number(pos.y) || 20}px` : '20px';
        bridge.style.opacity = show ? '1' : '0';
        bridge.style.transform = show ? 'none' : 'translateY(14px)';
        cache.bridgeShow = show;
      }
    }
  }

  function setPlaylistModal(open) {
    music.playlistModalOpen = open;
    ui.playlistModal.classList.toggle('open', open);
    if (open) {
      refreshMusicSearchPlaylists();
      renderPlaylistModal();
      placePanel(ui.playlistModal, 'playlistModal');
    }
  }

  /* Procedural Audio Visualizer Engine */
  // YouTube's iframe is cross-origin, so its audio can't be analysed: the motion is simulated.
  // The visualizer: one set of loudness steps (low notes first), drawn in the style the player picked.
  const VIZ_STEPS = 48;
  const viz = { level: new Float32Array(VIZ_STEPS), slow: new Float32Array(VIZ_STEPS), slower: new Float32Array(VIZ_STEPS), energy: 0, phase: 0, last: 0 };

  // Real sound comes from the loader script, which also runs inside the YouTube player and sends
  // loudness numbers back. Without them the movement is simulated.
  const tap = { levels: [], floor: [], low: [], bass: 0, peak: 0.2, flux: 0, hit: 0, at: -1e9, asked: -1e9, checked: -1e9, oldAt: -1e9, why: '', whyAt: -1e9, playingSince: 0 };
  // A short gap (buffering, the next song) must not flip back to the simulated movement and back.
  const hearing = () => performance.now() - tap.at < 3000;
  const oldLoader = () => performance.now() - tap.oldAt < 3000;

  // What to tell the player in the Music tab.
  function soundStatus() {
    const now = performance.now();
    if (hearing()) return 'The visualizer is following the song.';
    if (oldLoader()) return 'Update your loader to 3.3.0 to follow the real song.';
    if (now - tap.whyAt < 3000) return `The loader is running, but it can't hear the song: ${tap.why}`;
    if (tap.playingSince && now - tap.playingSince > 4000) {
      return 'Not hearing the song. Check that the loader is version 3.3.0 and switched on, then refresh the page.';
    }
    return 'Play a song and it follows along. Needs loader 3.3.0 or newer.';
  }
  const playerWindow = () => music.player?.getIframe?.()?.contentWindow || null;

  window.addEventListener('message', (e) => {
    if (e.origin !== 'https://www.youtube.com' || e.source !== playerWindow()) return;
    if (e.data?.danonane === 'status') {
      tap.why = String(e.data.why || '').slice(0, 120);
      tap.whyAt = performance.now();
      return;
    }
    if (e.data?.danonane !== 'levels') return;
    const { bands, live } = e.data;
    // Loaders before 3.2.0 can be slowed to one update a second, which makes the bars flash on and off.
    if (!live) {
      tap.oldAt = performance.now();
      return;
    }
    if (Array.isArray(bands)) takeLevels(bands.slice(0, 48).map((v) => clamp(Number(v) || 0, 0, 1)));
  });

  // Turns raw loudness into movement. The range is learned from the song itself, so a quiet song
  // (or a low volume) moves as much as a loud one, and what stands out right now stands tall.
  function takeLevels(raw) {
    const loudest = Math.max(...raw);
    tap.peak = Math.max(loudest, tap.peak * 0.992, 0.12);
    tap.levels = raw.map((v, i) => {
      const floor = tap.floor[i] ?? v;
      tap.floor[i] = v < floor ? v : floor + (v - floor) * 0.02;
      const standsOut = (v - tap.floor[i]) / Math.max(0.1, tap.peak - tap.floor[i]);
      return loudest < 0.02 ? 0 : clamp(0.3 * (v / tap.peak) ** 3 + 0.85 * standsOut, 0, 1);
    });
    // A beat is a sudden rise in the low notes compared with how much they usually move.
    const low = raw.slice(0, 12);
    const rise = low.reduce((sum, v, i) => sum + Math.max(0, v - (tap.low[i] ?? v)), 0) / low.length;
    tap.low = low;
    if (rise > tap.flux * 1.7 + 0.012) tap.hit = 1;
    tap.flux += (rise - tap.flux) * 0.08;
    tap.bass = tap.levels.slice(0, 12).reduce((sum, v) => sum + v, 0) / 12;
    tap.at = performance.now();
  }

  // Called every frame the visualizer is drawn: asks for new levels and picks out beats.
  function readSoundTap(dt) {
    const now = performance.now();
    // One request gets one answer, so ask about 30 times a second.
    if (now - tap.asked >= 30) {
      tap.asked = now;
      playerWindow()?.postMessage({ danonane: 'listen' }, 'https://www.youtube.com');
    }
    if (now - tap.checked > 1000) {
      tap.checked = now;
      tap.playingSince = music.playing ? tap.playingSince || now : 0;
      ui.vizStatus?.();
    }
    if (!hearing()) return false;
    tap.hit *= Math.exp(-dt * 7);
    if (now - tap.at > 150) tap.levels = tap.levels.map((v) => v * Math.exp(-dt * 5)); // nothing new: settle down
    return true;
  }

  // Average loudness around position p (0..1), over a stretch of the given width.
  function levelAt(levels, p, width) {
    const from = clamp(Math.floor((p - width / 2) * VIZ_STEPS), 0, VIZ_STEPS - 1);
    const to = clamp(Math.ceil((p + width / 2) * VIZ_STEPS), from + 1, VIZ_STEPS);
    let sum = 0;
    for (let i = from; i < to; i++) sum += levels[i];
    return sum / (to - from);
  }

  // Waves: three soft filled lines layered over each other.
  function drawWaves(ctx, w, hgt, dt, accent) {
    const points = 15;
    const back = S.ui.variant === 'modern' ? ['#b15cff', '#ff9ad0'] : ['#8a63ff', '#38e1ff'];
    const layers = [
      { levels: viz.slower, size: 1, color: accent, shift: 0 },
      { levels: viz.slow, size: 0.78, color: back[0], shift: 0.07 },
      { levels: viz.level, size: 0.58, color: back[1], shift: -0.07 },
    ];
    for (const layer of layers) {
      const at = Array.from({ length: points }, (_, i) => {
        const p = i / (points - 1);
        const edge = Math.sin(Math.PI * (0.08 + p * 0.84)); // taper towards both sides
        const level = levelAt(layer.levels, clamp(p + layer.shift, 0, 1), 1 / points);
        return [p * w, hgt - 6 - level * layer.size * (hgt - 14) * (0.35 + 0.65 * edge)];
      });
      ctx.beginPath();
      ctx.moveTo(0, hgt);
      ctx.lineTo(...at[0]);
      for (let i = 1; i < points - 1; i++) {
        ctx.quadraticCurveTo(...at[i], (at[i][0] + at[i + 1][0]) / 2, (at[i][1] + at[i + 1][1]) / 2);
      }
      ctx.lineTo(...at[points - 1]);
      ctx.lineTo(w, hgt);
      ctx.fillStyle = layer.color;
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // Bars: a few wide ones in the accent colour.
  function drawBars(ctx, w, hgt, dt, accent) {
    const count = 24;
    const step = (w - 24) / count;
    ctx.fillStyle = accent;
    for (let i = 0; i < count; i++) {
      const tall = Math.max(3, levelAt(viz.level, (i + 0.5) / count, 1 / count) * (hgt - 16));
      ctx.beginPath();
      ctx.roundRect(12 + i * step + step * 0.12, hgt - 7 - tall, step * 0.76, tall, 3);
      ctx.fill();
    }
  }

  // Line: one glowing line that swings harder where the song is louder.
  function drawLine(ctx, w, hgt, dt, accent, loudness) {
    viz.phase += dt * (2 + loudness * 14);
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const p = i / 200;
      const swing = levelAt(viz.level, p, 0.08) * (hgt / 2 - 8) * Math.sin(Math.PI * p) ** 0.5;
      const y = hgt / 2 + Math.sin(p * 80 - viz.phase) * swing;
      if (i) ctx.lineTo(p * w, y);
      else ctx.moveTo(0, y);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function renderVisualizer(canvas) {
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.clientWidth;
    const hgt = canvas.clientHeight;
    if (!w || !hgt) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(hgt * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(hgt * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, hgt);

    const now = performance.now();
    const dt = Math.min(0.05, (now - (viz.last || now)) / 1000);
    viz.last = now;
    const t = now / 1000;
    viz.energy += ((music.playing ? 1 : 0) - viz.energy) * (1 - Math.exp(-dt * 4));
    const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 8);
    const vol = 0.45 + 0.55 * (S.music.volume / 100);

    const accent = S.accent;
    const real = readSoundTap(dt);
    let total = 0;
    for (let i = 0; i < VIZ_STEPS; i++) {
      const p = i / (VIZ_STEPS - 1); // 0 is the lowest note, 1 the highest
      let target;
      if (real) {
        // The very lowest steps read nearly the same, so start a little higher. Highs are quieter, so lift them.
        target = Math.min(1, (1 + p * 1.3) * (tap.levels[4 + Math.floor(p ** 0.9 * 34)] || 0) ** 1.1);
      } else {
        // Without the real song: a few humps that wander about, so it never settles into one shape.
        let wave = 0.12 + 0.1 * Math.sin(t * 7.3 + i * 0.9) + 0.07 * Math.sin(t * 11.1 - i * 0.53);
        for (let k = 0; k < 3; k++) {
          const at = 0.5 + 0.42 * Math.sin(t * (0.53 + k * 0.31) + k * 2.1);
          wave += (0.34 + 0.22 * Math.sin(t * (2.9 + k * 1.3) + k)) * Math.exp(-(((p - at) * 7) ** 2));
        }
        target = Math.min(1, 0.04 + viz.energy * vol * Math.max(0, wave + beat * 0.35 * (1 - p)));
      }
      const speed = target > viz.level[i] ? 24 : 8; // jump up with the sound, fall back smoothly
      viz.level[i] += (target - viz.level[i]) * (1 - Math.exp(-dt * speed));
      // The two back waves trail behind the front one.
      viz.slow[i] += (viz.level[i] - viz.slow[i]) * (1 - Math.exp(-dt * 7));
      viz.slower[i] += (viz.level[i] - viz.slower[i]) * (1 - Math.exp(-dt * 3));
      total += viz.level[i];
    }
    const draw = { bars: drawBars, line: drawLine }[S.music.vizStyle] || drawWaves;
    draw(ctx, w, hgt, dt, accent, total / VIZ_STEPS);
  }

  /* Custom Crosshairs (10 Styles) */
  // Valorant's own geometry: square-ended lines measured from the centre, each with its own outline.
  function valorantRects(c) {
    const rects = [];
    const lines = (enabled, offset, length, vertical, thickness, opacity) => {
      if (!enabled || !(thickness > 0)) return;
      const t = Math.round(thickness);
      const o = Math.round(offset);
      const odd = t % 2;
      const side = -Math.floor(t / 2);
      const len = Math.round(length);
      const vlen = Math.round(vertical);
      if (len > 0) rects.push([-o - len, side, len, t, opacity], [o + odd, side, len, t, opacity]);
      if (vlen > 0) rects.push([side, -o - vlen, t, vlen, opacity], [side, o + odd, t, vlen, opacity]);
    };
    lines(c.innerEnabled !== false, c.innerOffset, c.innerLength, c.innerVerticalLength, c.innerThickness, c.innerOpacity);
    lines(c.outerEnabled === true, c.outerOffset, c.outerLength, c.outerVerticalLength, c.outerThickness, c.outerOpacity);
    if (c.dot) {
      const z = Math.round(c.dotSize) || 2;
      rects.push([-Math.floor(z / 2), -Math.floor(z / 2), z, z, c.dotOpacity]);
    }
    return rects;
  }

  // Side length of the cursor image. The cursor hotspot is exactly half of it.
  function crosshairBox(c) {
    if (c.style === 'valorant') {
      const reach = Math.max(1, ...valorantRects(c).map(([x, y, w, ht]) => Math.max(-x, -y, x + w, y + ht)));
      return (Math.ceil(reach + (c.outline ? Number(c.outlineWidth) || 0 : 0)) + 2) * 2;
    }
    const num = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
    const half = (Number(c.size) || 24) / 2;
    const gap = Number(c.gap) || 0;
    const inner = Math.max(0, num(c.innerOffset, gap));
    const length = Math.max(0, num(c.innerLength, half - gap));
    const vertical = Math.max(0, num(c.innerVerticalLength, length));
    const outer = Math.max(0, num(c.outerOffset, inner + length));
    const outerLength = c.outerEnabled ? Math.max(num(c.outerLength, length), num(c.outerVerticalLength, length)) : 0;
    const reach = Math.max(half, inner + Math.max(length, vertical), c.outerEnabled ? outer + outerLength : 0);
    return Math.ceil((reach * 2 + (Number(c.thickness) || 2) + 16) / 2) * 2;
  }

  function valorantSVG(c) {
    const box = crosshairBox(c);
    const m = box / 2;
    const rects = valorantRects(c);
    const ow = Number(c.outlineWidth) || 0;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${box}" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges">`;
    if (c.outline && ow > 0) {
      for (const [x, y, w, ht] of rects) {
        out += `<rect x="${m + x - ow / 2}" y="${m + y - ow / 2}" width="${w + ow}" height="${ht + ow}" fill="none" stroke="${c.outlineColor || '#000000'}" stroke-width="${ow}" opacity="${c.outlineOpacity ?? 1}"/>`;
      }
    }
    for (const [x, y, w, ht, opacity] of rects) {
      out += `<rect x="${m + x}" y="${m + y}" width="${w}" height="${ht}" fill="${c.color}" opacity="${opacity ?? 1}"/>`;
    }
    return out + '</svg>';
  }

  function crosshairSVG(c) {
    if (c.style === 'valorant') return valorantSVG(c);
    const t = Number(c.thickness) || 2;
    const g = Number(c.gap) || 0;
    const half = (Number(c.size) || 24) / 2;
    const innerEnabled = c.innerEnabled !== false;
    const finiteOr = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
    const innerLength = Math.max(0, finiteOr(c.innerLength, Math.max(0, half - g)));
    const innerVerticalLength = Math.max(0, finiteOr(c.innerVerticalLength, innerLength));
    const innerThickness = Math.max(1, finiteOr(c.innerThickness, t));
    const innerOffset = Math.max(0, Number.isFinite(Number(c.innerOffset)) ? Number(c.innerOffset) : g);
    const outerEnabled = c.outerEnabled === true;
    const outerLength = Math.max(0, finiteOr(c.outerLength, innerLength));
    const outerVerticalLength = Math.max(0, finiteOr(c.outerVerticalLength, outerLength));
    const outerThickness = Math.max(1, finiteOr(c.outerThickness, t));
    const outerOffset = Math.max(0, Number.isFinite(Number(c.outerOffset)) ? Number(c.outerOffset) : innerOffset + innerLength);
    const box = crosshairBox(c);
    const m = box / 2;
    const dotR = Math.max(1, (c.dotSize || t) * 0.75);
    const outlineW = Math.max(0, Math.min(8, finiteOr(c.outlineWidth, 2.5)));

    const renderElements = (color, strokeW, overallOpacity = 1) => {
      let out = `<g fill="${color}" stroke="${color}" stroke-width="${strokeW}" opacity="${overallOpacity}">`;
      const lineSet = (enabled, offset, length, verticalLength, thickness, opacity, skipTop = false) => {
        if (!enabled) return '';
        const parsedOpacity = Number(opacity);
        const alpha = Number.isFinite(parsedOpacity) ? Math.max(0, Math.min(1, parsedOpacity)) : 1;
        let lines = `<g opacity="${alpha}">`;
        lines += `<rect x="${m - offset - length}" y="${m - thickness / 2}" width="${length}" height="${thickness}"/>`;
        lines += `<rect x="${m + offset}" y="${m - thickness / 2}" width="${length}" height="${thickness}"/>`;
        if (!skipTop) lines += `<rect x="${m - thickness / 2}" y="${m - offset - verticalLength}" width="${thickness}" height="${verticalLength}"/>`;
        lines += `<rect x="${m - thickness / 2}" y="${m + offset}" width="${thickness}" height="${verticalLength}"/>`;
        return lines + '</g>';
      };

      switch (c.style) {
        case 'cross':
          out += lineSet(innerEnabled, innerOffset, innerLength, innerVerticalLength, innerThickness, c.innerOpacity);
          out += lineSet(outerEnabled, outerOffset, outerLength, outerVerticalLength, outerThickness, c.outerOpacity);
          break;
        case 'cross-dot':
          out += lineSet(innerEnabled, innerOffset, innerLength, innerVerticalLength, innerThickness, c.innerOpacity);
          out += lineSet(outerEnabled, outerOffset, outerLength, outerVerticalLength, outerThickness, c.outerOpacity);
          out += `<circle cx="${m}" cy="${m}" r="${dotR}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
          break;
        case 't-cross':
          out += lineSet(innerEnabled, innerOffset, innerLength, innerVerticalLength, innerThickness, c.innerOpacity, true);
          out += lineSet(outerEnabled, outerOffset, outerLength, outerVerticalLength, outerThickness, c.outerOpacity, true);
          break;
        case 'circle':
          out += `<circle cx="${m}" cy="${m}" r="${Math.max(1, half - t / 2)}" fill="none" stroke-width="${t + strokeW}"/>`;
          break;
        case 'circle-dot':
          out += `<circle cx="${m}" cy="${m}" r="${Math.max(1, half - t / 2)}" fill="none" stroke-width="${t + strokeW}"/>`;
          out += `<circle cx="${m}" cy="${m}" r="${dotR}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
          break;
        case 'box':
          out += `<rect x="${m - half}" y="${m - half}" width="${half * 2}" height="${half * 2}" fill="none" stroke-width="${t + strokeW}"/>`;
          break;
        case 'box-dot':
          out += `<rect x="${m - half}" y="${m - half}" width="${half * 2}" height="${half * 2}" fill="none" stroke-width="${t + strokeW}"/>`;
          out += `<circle cx="${m}" cy="${m}" r="${dotR}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
          break;
        case 'chevron':
          out += `<path d="M ${m - half} ${m + half / 2} L ${m} ${m - half / 2} L ${m + half} ${m + half / 2}" fill="none" stroke-width="${t + strokeW}" stroke-linejoin="round" stroke-linecap="round"/>`;
          break;
        case 'plus':
          out += `<rect x="${m - half * 0.7}" y="${m - t / 2}" width="${half * 1.4}" height="${t}"/>`;
          out += `<rect x="${m - t / 2}" y="${m - half * 0.7}" width="${t}" height="${half * 1.4}"/>`;
          break;
        case 'dot':
        default:
          out += `<circle cx="${m}" cy="${m}" r="${Math.max(1.5, t * 1.25)}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
          break;
      }

      if (c.dot && c.style !== 'circle-dot' && c.style !== 'cross-dot' && c.style !== 'box-dot' && c.style !== 'dot') {
        out += `<circle cx="${m}" cy="${m}" r="${dotR}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
      }
      return out + '</g>';
    };

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${box}" viewBox="0 0 ${box} ${box}">` +
      (c.outline ? renderElements(c.outlineColor || '#000000', outlineW, c.outlineOpacity ?? 1) : '') +
      renderElements(c.color, 0) +
      '</svg>'
    );
  }

  const crosshairURI = (c) => 'data:image/svg+xml,' + encodeURIComponent(crosshairSVG(c));
  function cursorCss(c) {
    const center = crosshairBox(c) / 2;
    return `url("${crosshairURI(c)}") ${center} ${center}, crosshair`;
  }

  function sanitizeCrosshair(raw) {
    const allowedStyles = new Set(['cross', 't-cross', 'circle', 'circle-dot', 'dot', 'cross-dot', 'box', 'box-dot', 'chevron', 'plus', 'valorant']);
    const hex = (value, fallback) => /^#[0-9a-f]{6}$/i.test(String(value || '')) ? String(value) : fallback;
    const n = (value, fallback, min, max) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? clamp(parsed, min, max) : fallback;
    };
    return {
      style: allowedStyles.has(raw?.style) ? raw.style : 'cross',
      color: hex(raw?.color, '#ffffff'),
      outlineColor: hex(raw?.outlineColor, '#000000'),
      size: Math.round(n(raw?.size, 24, 8, 56) / 2) * 2,
      thickness: Math.round(n(raw?.thickness, 2, 1, 10)),
      gap: Math.round(n(raw?.gap, 5, 0, 20)),
      innerEnabled: raw?.innerEnabled !== false,
      innerLength: n(raw?.innerLength, 7, 0, 40),
      innerVerticalLength: n(raw?.innerVerticalLength, n(raw?.innerLength, 7, 0, 40), 0, 40),
      innerThickness: n(raw?.innerThickness, 2, 1, 10),
      innerOffset: n(raw?.innerOffset, n(raw?.gap, 5, 0, 20), 0, 30),
      innerOpacity: n(raw?.innerOpacity, 1, 0, 1),
      outerEnabled: raw?.outerEnabled === true,
      outerLength: n(raw?.outerLength, 7, 0, 40),
      outerVerticalLength: n(raw?.outerVerticalLength, n(raw?.outerLength, 7, 0, 40), 0, 40),
      outerThickness: n(raw?.outerThickness, 2, 1, 10),
      outerOffset: n(raw?.outerOffset, 12, 0, 40),
      outerOpacity: n(raw?.outerOpacity, 1, 0, 1),
      outlineWidth: n(raw?.outlineWidth, 2.5, 0, 8),
      outlineOpacity: n(raw?.outlineOpacity, 1, 0, 1),
      dot: !!raw?.dot,
      dotSize: Math.round(n(raw?.dotSize, 3, 1, 8)),
      dotOpacity: n(raw?.dotOpacity, 1, 0, 1),
      outline: raw?.outline !== false,
    };
  }

  function crosshairShareCode(c = S.crosshair) {
    const payload = sanitizeCrosshair(c);
    return 'DN1:' + btoa(JSON.stringify(payload));
  }

  function parseCrosshairCode(input) {
    const code = String(input || '').trim().replace(/^`|`$/g, '');
    if (!code) return null;

    if (/^DN1:/i.test(code)) {
      try {
        return sanitizeCrosshair(JSON.parse(atob(code.slice(4))));
      } catch (_) {
        return null;
      }
    }

    return parseValorantCode(code);
  }

  // A Valorant profile code only lists what differs from the game's defaults, so every setting needs one.
  function parseValorantCode(code) {
    const tokens = code.split(';').map((part) => part.trim()).filter(Boolean);
    if (tokens[0] !== '0') return null;
    const sections = { general: {}, P: {}, A: {}, S: {} };
    let section = 'general';
    for (let i = 1; i < tokens.length; i++) {
      if (tokens[i] === 'P' || tokens[i] === 'A' || tokens[i] === 'S') section = tokens[i];
      else if (i + 1 < tokens.length) sections[section][tokens[i]] = tokens[++i];
      else return null; // a key with no value: the code was cut off
    }
    const primary = sections.P;
    const number = (key, fallback) => {
      const value = Number(primary[key] ?? fallback);
      return Number.isFinite(value) ? value : fallback;
    };
    const flag = (key, fallback) => number(key, fallback ? 1 : 0) === 1;
    const colorMap = ['#ffffff', '#00ff00', '#7fff00', '#dfff00', '#ffff00', '#00ffff', '#ff00ff', '#ff0000'];
    let color = colorMap[number('c', 0)] || '#ffffff';
    if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(primary.u || '') && (number('c', 0) === 8 || flag('b', false))) {
      color = '#' + primary.u.slice(0, 6);
    }
    const line = (i, length, offset, opacity) => {
      const horizontal = number(i + 'l', length);
      const thickness = number(i + 't', 2);
      return {
        enabled: flag(i + 'b', true) && thickness > 0 && number(i + 'a', opacity) > 0,
        length: horizontal,
        vertical: flag(i + 'g', false) ? number(i + 'v', length) : horizontal,
        thickness,
        offset: number(i + 'o', offset),
        opacity: number(i + 'a', opacity),
      };
    };
    const inner = line('0', 6, 3, 0.8);
    const outer = line('1', 2, 10, 0.35);

    return sanitizeCrosshair({
      style: 'valorant',
      color,
      outlineColor: '#000000',
      innerEnabled: inner.enabled,
      innerLength: inner.length,
      innerVerticalLength: inner.vertical,
      innerThickness: inner.thickness,
      innerOffset: inner.offset,
      innerOpacity: inner.opacity,
      outerEnabled: outer.enabled,
      outerLength: outer.length,
      outerVerticalLength: outer.vertical,
      outerThickness: outer.thickness,
      outerOffset: outer.offset,
      outerOpacity: outer.opacity,
      outline: flag('h', true),
      outlineWidth: number('t', 1),
      outlineOpacity: number('o', 0.5),
      dot: flag('d', false),
      dotSize: number('z', 2),
      dotOpacity: number('a', 1),
    });
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  /* Secret Chess Lounge (Engine, Premoves, Bot AI & Online Challenges) */
  const CHESS_FILES = 'abcdefgh';
  const CHESS_RANKS = '87654321';
  const CHESS_PIECE_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const CHESS_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const CHESS_TIME_CONTROLS = {
    unlimited: { label: 'Unlimited', baseMs: 0, incMs: 0 },
    '1+0': { label: '1 | 0 Bullet', baseMs: 60000, incMs: 0 },
    '3+0': { label: '3 | 0 Blitz', baseMs: 180000, incMs: 0 },
    '3+2': { label: '3 | 2 Blitz', baseMs: 180000, incMs: 2000 },
    '5+0': { label: '5 | 0 Blitz', baseMs: 300000, incMs: 0 },
    '10+0': { label: '10 | 0 Rapid', baseMs: 600000, incMs: 0 },
  };
  const CHESS_BOARD_THEMES = {
    green: { name: 'Green', light: '#eeeed2', dark: '#769656', coordLight: '#769656', coordDark: '#eeeed2' },
    walnut: { name: 'Walnut', light: '#f0d9b5', dark: '#b58863', coordLight: '#b58863', coordDark: '#f0d9b5' },
    ice: { name: 'Icy Blue', light: '#dee3e6', dark: '#8ca2ad', coordLight: '#8ca2ad', coordDark: '#dee3e6' },
    neon: { name: 'Danonane', light: '#2d2b3a', dark: 'color-mix(in srgb, var(--accent) 52%, #181622)', coordLight: '#b7b3cc', coordDark: '#eceaf8' },
  };
  // ECO-tagged opening lines compiled into a transposition-safe position map & weighted book.
  const CHESS_OPENINGS = [
    ['A00','Anderssen Opening','a3'], ['A00','Sokolsky (Polish) Opening','b4'], ['A00','Sokolsky: Outflank','b4 c6'],
    ['A00','Barnes Opening','f3'], ['A00','Grob Attack','g4'], ['A00','Van Geet Opening','Nc3'],
    ['A00',"King's Fianchetto",'g3'], ['A01','Nimzo-Larsen Attack','b3'], ['A01','Nimzo-Larsen: Modern','b3 e5'],
    ['A01','Nimzo-Larsen: Classical','b3 d5'], ['A02',"Bird's Opening",'f4'], ['A03',"Bird's: Dutch Variation",'f4 d5'],
    ['A04','Réti Opening','Nf3'], ['A05','Réti: Zukertort','Nf3 Nf6'], ['A06','Réti: Main Line','Nf3 d5'],
    ['A07',"King's Indian Attack",'Nf3 d5 g3'], ['A09','Réti Gambit','Nf3 d5 c4'], ['A10','English Opening','c4'],
    ['A13','English: Agincourt','c4 e6'], ['A15','English: Anglo-Indian','c4 Nf6'], ['A20','English: Reversed Sicilian','c4 e5'],
    ['A22','English: Two Knights','c4 e5 Nc3 Nf6'], ['A28','English: Four Knights','c4 e5 Nc3 Nf6 Nf3 Nc6'],
    ['A30','English: Symmetrical','c4 c5'], ['A40',"Queen's Pawn Game",'d4'], ['A41','Wade / Old Indian','d4 d6'],
    ['A43','Old Benoni Defense','d4 c5'], ['A45','Indian Defense','d4 Nf6'], ['A45','Trompowsky Attack','d4 Nf6 Bg5'],
    ['A46','Torre Attack','d4 Nf6 Nf3 e6 Bg5'], ['A48','London System (Indian)','d4 Nf6 Nf3 g6 Bf4'],
    ['A50','Indian Game','d4 Nf6 c4'], ['A51','Budapest Gambit','d4 Nf6 c4 e5'],
    ['A52','Budapest Gambit Accepted','d4 Nf6 c4 e5 dxe5 Ng4'], ['A53','Old Indian Defense','d4 Nf6 c4 d6'],
    ['A56','Benoni Defense','d4 Nf6 c4 c5 d5'], ['A57','Benko Gambit','d4 Nf6 c4 c5 d5 b5'],
    ['A60','Modern Benoni Defense','d4 Nf6 c4 c5 d5 e6'], ['A80','Dutch Defense','d4 f5'],
    ['A84','Dutch: Classical','d4 f5 c4 Nf6'], ['A87','Dutch: Leningrad','d4 f5 c4 Nf6 g3 g6 Bg2 Bg7'],
    ['A90','Dutch: Stonewall','d4 f5 c4 Nf6 g3 e6 Bg2 d5'],
    ['B00',"King's Pawn Game",'e4'], ['B00','St. George Defense','e4 a6'], ['B00',"Owen's Defense",'e4 b6'],
    ['B00','Nimzowitsch Defense','e4 Nc6'], ['B01','Scandinavian Defense','e4 d5'],
    ['B01','Scandinavian: Main Line','e4 d5 exd5 Qxd5 Nc3 Qa5'], ['B01','Scandinavian: Modern','e4 d5 exd5 Nf6'],
    ['B02',"Alekhine's Defense",'e4 Nf6'], ['B03',"Alekhine's: Exchange",'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6'],
    ['B03',"Alekhine's: Four Pawns",'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4'], ['B06','Modern Defense','e4 g6'],
    ['B07','Pirc Defense','e4 d6 d4 Nf6 Nc3'], ['B09','Pirc: Austrian Attack','e4 d6 d4 Nf6 Nc3 g6 f4'],
    ['B10','Caro-Kann Defense','e4 c6'], ['B12','Caro-Kann: Advance','e4 c6 d4 d5 e5'],
    ['B12','Caro-Kann: Fantasy','e4 c6 d4 d5 f3'], ['B13','Caro-Kann: Exchange','e4 c6 d4 d5 exd5 cxd5'],
    ['B14','Caro-Kann: Panov-Botvinnik','e4 c6 d4 d5 exd5 cxd5 c4'],
    ['B15','Caro-Kann: Main Line','e4 c6 d4 d5 Nc3 dxe4 Nxe4'],
    ['B17','Caro-Kann: Karpov','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7'],
    ['B18','Caro-Kann: Classical','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5'],
    ['B20','Sicilian Defense','e4 c5'], ['B21','Sicilian: Smith-Morra Gambit','e4 c5 d4 cxd4 c3'],
    ['B22','Sicilian: Alapin','e4 c5 c3'], ['B23','Sicilian: Closed','e4 c5 Nc3'],
    ['B23','Sicilian: Grand Prix Attack','e4 c5 Nc3 Nc6 f4'], ['B27','Sicilian Defense (Nf3)','e4 c5 Nf3'],
    ['B27','Sicilian: Hyperaccelerated Dragon','e4 c5 Nf3 g6'], ['B30','Sicilian: Old / Nc6','e4 c5 Nf3 Nc6'],
    ['B30','Sicilian: Rossolimo','e4 c5 Nf3 Nc6 Bb5'], ['B32','Sicilian: Open (Nc6)','e4 c5 Nf3 Nc6 d4'],
    ['B33','Sicilian: Sveshnikov','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5'],
    ['B35','Sicilian: Accelerated Dragon','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6'],
    ['B40','Sicilian: French Variation','e4 c5 Nf3 e6'], ['B40','Sicilian: Open (e6)','e4 c5 Nf3 e6 d4'],
    ['B41','Sicilian: Kan','e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6'],
    ['B46','Sicilian: Taimanov','e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6'],
    ['B50','Sicilian: Modern / d6','e4 c5 Nf3 d6'], ['B50','Sicilian: Open (d6)','e4 c5 Nf3 d6 d4'],
    ['B51','Sicilian: Moscow','e4 c5 Nf3 d6 Bb5+'],
    ['B56','Sicilian: Classical','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6'],
    ['B70','Sicilian: Dragon','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6'],
    ['B80','Sicilian: Scheveningen','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6'],
    ['B90','Sicilian: Najdorf','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'],
    ['C00','French Defense','e4 e6'], ['C01','French: Exchange','e4 e6 d4 d5 exd5 exd5'],
    ['C02','French: Advance','e4 e6 d4 d5 e5'], ['C03','French: Tarrasch','e4 e6 d4 d5 Nd2'],
    ['C11','French: Classical','e4 e6 d4 d5 Nc3 Nf6'], ['C15','French: Winawer','e4 e6 d4 d5 Nc3 Bb4'],
    ['C20',"King's Pawn: Open Game",'e4 e5'], ['C20','Bongcloud Attack','e4 e5 Ke2'],
    ['C21','Center Game','e4 e5 d4 exd4'], ['C21','Danish Gambit','e4 e5 d4 exd4 c3'],
    ['C23',"Bishop's Opening",'e4 e5 Bc4'], ['C25','Vienna Game','e4 e5 Nc3'],
    ['C29','Vienna Gambit','e4 e5 Nc3 Nf6 f4'], ['C30',"King's Gambit",'e4 e5 f4'],
    ['C30',"King's Gambit Declined",'e4 e5 f4 Bc5'], ['C33',"King's Gambit Accepted",'e4 e5 f4 exf4'],
    ['C40',"King's Knight Opening",'e4 e5 Nf3'], ['C41','Philidor Defense','e4 e5 Nf3 d6'],
    ['C42',"Petrov's Defense",'e4 e5 Nf3 Nf6'], ['C42',"Petrov's: Stafford Gambit",'e4 e5 Nf3 Nf6 Nxe5 Nc6'],
    ['C44',"King's Knight Opening (Nc6)",'e4 e5 Nf3 Nc6'], ['C44','Scotch Gambit','e4 e5 Nf3 Nc6 d4 exd4 Bc4'],
    ['C45','Scotch Game','e4 e5 Nf3 Nc6 d4'], ['C46','Three Knights Game','e4 e5 Nf3 Nc6 Nc3'],
    ['C47','Four Knights Game','e4 e5 Nf3 Nc6 Nc3 Nf6'], ['C47','Four Knights: Scotch','e4 e5 Nf3 Nc6 Nc3 Nf6 d4'],
    ['C48','Four Knights: Spanish','e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5'], ['C50','Italian Game','e4 e5 Nf3 Nc6 Bc4'],
    ['C50','Italian: Giuoco Pianissimo','e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6'],
    ['C51','Italian: Evans Gambit','e4 e5 Nf3 Nc6 Bc4 Bc5 b4'],
    ['C53','Italian: Giuoco Piano','e4 e5 Nf3 Nc6 Bc4 Bc5 c3'],
    ['C55','Italian: Two Knights','e4 e5 Nf3 Nc6 Bc4 Nf6'],
    ['C57','Italian: Fried Liver Attack','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7'],
    ['C60','Ruy Lopez (Spanish)','e4 e5 Nf3 Nc6 Bb5'], ['C63','Ruy Lopez: Schliemann','e4 e5 Nf3 Nc6 Bb5 f5'],
    ['C64','Ruy Lopez: Classical','e4 e5 Nf3 Nc6 Bb5 Bc5'], ['C65','Ruy Lopez: Berlin','e4 e5 Nf3 Nc6 Bb5 Nf6'],
    ['C68','Ruy Lopez: Exchange','e4 e5 Nf3 Nc6 Bb5 a6 Bxc6'], ['C70','Ruy Lopez: Morphy','e4 e5 Nf3 Nc6 Bb5 a6'],
    ['C78','Ruy Lopez: Morphy (O-O)','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O'],
    ['C84','Ruy Lopez: Closed','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7'],
    ['C89','Ruy Lopez: Marshall Attack','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5'],
    ['D00',"Queen's Pawn: Double Pawn",'d4 d5'], ['D01','Richter-Veresov Attack','d4 d5 Nc3 Nf6 Bg5'],
    ['D02',"Queen's Pawn: Zukertort",'d4 d5 Nf3'], ['D02',"Queen's Pawn: Nf3/Nf6",'d4 d5 Nf3 Nf6'],
    ['D02','London System','d4 d5 Nf3 Nf6 Bf4'], ['D05','Colle System','d4 d5 Nf3 Nf6 e3'],
    ['D06',"Queen's Gambit",'d4 d5 c4'], ['D07','Chigorin Defense','d4 d5 c4 Nc6'],
    ['D08','Albin Countergambit','d4 d5 c4 e5'], ['D10','Slav Defense','d4 d5 c4 c6'],
    ['D13','Slav: Exchange','d4 d5 c4 c6 cxd5 cxd5'], ['D15','Slav: Main Line','d4 d5 c4 c6 Nf3 Nf6 Nc3'],
    ['D20',"Queen's Gambit Accepted",'d4 d5 c4 dxc4'], ['D30',"Queen's Gambit Declined",'d4 d5 c4 e6'],
    ['D31',"QGD: Queen's Knight",'d4 d5 c4 e6 Nc3'], ['D31','QGD: Semi-Slav Setup','d4 d5 c4 e6 Nc3 c6'],
    ['D35','QGD: Exchange','d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5'], ['D37','QGD: Three Knights','d4 d5 c4 e6 Nc3 Nf6'],
    ['D37','QGD: Main Line (Nf3)','d4 d5 c4 e6 Nc3 Nf6 Nf3'],
    ['D38','QGD: Ragozin','d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4'],
    ['D41','QGD: Semi-Tarrasch','d4 d5 c4 e6 Nc3 Nf6 Nf3 c5'],
    ['D43','Semi-Slav Defense','d4 d5 c4 c6 Nf3 Nf6 Nc3 e6'],
    ['D53','QGD: Orthodox Defense','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7'],
    ['D70','Grünfeld Defense','d4 Nf6 c4 g6 Nc3 d5'], ['D80','Grünfeld: Three Knights','d4 Nf6 c4 g6 Nc3'],
    ['D85','Grünfeld: Exchange','d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3'],
    ['E00','East Indian','d4 Nf6 c4 e6'], ['E00','Catalan Opening','d4 Nf6 c4 e6 g3'],
    ['E04','Catalan: Open','d4 Nf6 c4 e6 g3 d5 Bg2 dxc4'], ['E10','Indian: Nf3 Setup','d4 Nf6 c4 e6 Nf3'],
    ['E11','Bogo-Indian Defense','d4 Nf6 c4 e6 Nf3 Bb4+'], ['E12',"Queen's Indian Defense",'d4 Nf6 c4 e6 Nf3 b6'],
    ['E20','Indian: Nc3 Setup','d4 Nf6 c4 e6 Nc3'], ['E20','Nimzo-Indian Defense','d4 Nf6 c4 e6 Nc3 Bb4'],
    ['E32','Nimzo-Indian: Classical','d4 Nf6 c4 e6 Nc3 Bb4 Qc2'],
    ['E41','Nimzo-Indian: Rubinstein','d4 Nf6 c4 e6 Nc3 Bb4 e3'],
    ['E60',"King's Indian Defense",'d4 Nf6 c4 g6'], ['E70',"King's Indian: Main Line",'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6'],
    ['E76',"King's Indian: Four Pawns",'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4'],
    ['E80',"King's Indian: Sämisch",'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3'],
    ['E91',"King's Indian: Classical",'d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2'],
    ['B92','Sicilian: Najdorf (Be2)','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3'],
    ['B96','Sicilian: Najdorf (Bg5)','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4'],
    ['B76','Sicilian: Dragon (Yugoslav)','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2'],
    ['B33','Sicilian: Sveshnikov (Ndb5)','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3'],
    ['C65','Ruy Lopez: Berlin Endgame','e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8'],
    ['C88','Ruy Lopez: Closed (Anti-Marshall)','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4'],
    ['C18','French: Winawer (Main)','e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3'],
    ['B19','Caro-Kann: Classical (Main)','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7'],
    ['D45','Semi-Slav: Meran Setup','d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5'],
    ['E05','Catalan: Open Main Line','d4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 Be7 O-O O-O Qc2'],
    ['D85','Grünfeld: Exchange (Main)','d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5'],
    ['D02','London System: Main Line','d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nbd2'],
  ].map(([eco, name, line]) => ({ eco, name, moves: line.split(' ') }));

  const CHESS_BOOK_SKIP_STRONG = new Set([
    'Bongcloud Attack', 'Barnes Opening', 'Grob Attack', 'Anderssen Opening',
    "Petrov's: Stafford Gambit", 'Italian: Fried Liver Attack',
  ]);

  const CHESS_BOTS = {
    martin:       { name:'Martin',    icon:'🤪', elo:250,  style:'Chaos',       desc:'Randomly pushes pieces',       depth:1,  timeMs:60,  bookDepth:0,  noise:140, blunderPct:0.72, topPool:8, contempt:0,   delayMinMs:700,  delayMaxMs:1200, repertoire:[] },
    caleb:        { name:'Caleb',     icon:'🐣', elo:450,  style:'Novice',      desc:'Sees captures, misses defense', depth:1,  timeMs:70,  bookDepth:0,  noise:95,  blunderPct:0.50, topPool:5, contempt:0,   delayMinMs:750,  delayMaxMs:1300, repertoire:[] },
    beginner:     { name:'Ella',      icon:'🙂', elo:650,  style:'Beginner',    desc:'Basic captures & development',  depth:2,  timeMs:80,  bookDepth:2,  noise:75,  blunderPct:0.36, topPool:4, contempt:0,   delayMinMs:800,  delayMaxMs:1400, repertoire:['Italian',"Queen's Gambit"] },
    bram:         { name:'Bram',      icon:'🔥', elo:850,  style:'Gambiteer',   desc:'Reckless gambits & attacks',    depth:2,  timeMs:100, bookDepth:4,  noise:55,  blunderPct:0.25, topPool:3, contempt:35,  delayMinMs:850,  delayMaxMs:1500, repertoire:['Danish',"King's Gambit",'Evans','Stafford','Smith-Morra'] },
    casual:       { name:'Leo',       icon:'😎', elo:1050, style:'Casual',      desc:'Solid basics, rare blunders',   depth:3,  timeMs:120, bookDepth:4,  noise:42,  blunderPct:0.14, topPool:3, contempt:0,   delayMinMs:900,  delayMaxMs:1550, repertoire:['Italian','Scotch','QGD','Sicilian'] },
    nora:         { name:'Nora',      icon:'🛡️', elo:1200, style:'Solid',       desc:'Safe king & London/Caro-Kann',  depth:3,  timeMs:150, bookDepth:6,  noise:30,  blunderPct:0.08, topPool:2, contempt:-10, delayMinMs:950,  delayMaxMs:1650, repertoire:['London','Caro-Kann','Slav','QGD'] },
    intermediate: { name:'Sven',      icon:'🎯', elo:1350, style:'Balanced',    desc:'Sound tactics & middlegame',    depth:4,  timeMs:180, bookDepth:6,  noise:22,  blunderPct:0.04, topPool:2, contempt:5,   delayMinMs:1000, delayMaxMs:1750, repertoire:['Ruy Lopez','Italian','Sicilian',"Queen's Gambit"] },
    mila:         { name:'Mila',      icon:'⚡', elo:1500, style:'Attacker',    desc:'Sharp Sicilians & KID storms',  depth:4,  timeMs:220, bookDepth:8,  noise:16,  blunderPct:0.02, topPool:2, contempt:30,  delayMinMs:1050, delayMaxMs:1850, repertoire:['Sicilian',"King's Indian",'Evans','Vienna'] },
    club:         { name:'Nelson',    icon:'🎩', elo:1650, style:'Club',        desc:'Sharp tactics, active pieces',  depth:5,  timeMs:260, bookDepth:8,  noise:12,  blunderPct:0,    topPool:1, contempt:15,  delayMinMs:1100, delayMaxMs:1950, repertoire:['Ruy Lopez','Sicilian','Nimzo-Indian','QGD'] },
    viktor:       { name:'Viktor',    icon:'🏛️', elo:1800, style:'Positional',  desc:'Endgames, files & bishop pair', depth:5,  timeMs:320, bookDepth:10, noise:8,   blunderPct:0,    topPool:1, contempt:-5,  delayMinMs:1150, delayMaxMs:2050, repertoire:['Catalan','English','Réti','QGD','Caro-Kann','Berlin'] },
    anya:         { name:'Anya',      icon:'🗡️', elo:1950, style:'Tactician',   desc:'Punishes every loose piece',    depth:6,  timeMs:380, bookDepth:10, noise:4,   blunderPct:0,    topPool:1, contempt:15,  delayMinMs:1200, delayMaxMs:2150, repertoire:['Najdorf','Ruy Lopez','Grünfeld','Nimzo-Indian'] },
    master:       { name:'MasterBot', icon:'👑', elo:2100, style:'Master',      desc:'Full search + deep theory',     depth:7,  timeMs:480, bookDepth:12, noise:0,   blunderPct:0,    topPool:1, contempt:10,  delayMinMs:1250, delayMaxMs:2250, repertoire:[] },
    kaspar:       { name:'Kaspar',    icon:'🐉', elo:2250, style:'Grandmaster', desc:'Aggressive GM repertoire',      depth:8,  timeMs:620, bookDepth:14, noise:0,   blunderPct:0,    topPool:1, contempt:28,  delayMinMs:1350, delayMaxMs:2400, repertoire:['Najdorf',"King's Indian",'Grünfeld','Scotch','Ruy Lopez'] },
    stockmini:    { name:'StockMini', icon:'🧠', elo:2400, style:'Engine',       desc:'Strong engine + endgame tables',   depth:11, timeMs:850,  bookDepth:18, noise:0, blunderPct:0, topPool:1, contempt:0, delayMinMs:1200, delayMaxMs:2100, repertoire:[] },
    stockmax:     { name:'StockMax',  icon:'⚛️', elo:2700, style:'Super-Engine', desc:'Deep sliced search + full tables', depth:16, timeMs:1500, bookDepth:24, noise:0, blunderPct:0, topPool:1, contempt:0, delayMinMs:700,  delayMaxMs:1200, asyncSearch:true, repertoire:[] },
  };

  // PeSTO-tuned tapered middlegame & endgame values/PSTs (White perspective, a8=0..h1=63)
  const CHESS_MG_VAL = { p: 82, n: 337, b: 365, r: 477, q: 1025, k: 0 };
  const CHESS_EG_VAL = { p: 94, n: 281, b: 297, r: 512, q: 936, k: 0 };
  const CHESS_PHASE_W = { p: 0, n: 1, b: 1, r: 2, q: 4, k: 0 };
  const CHESS_PST_MG = {
    p:[0,0,0,0,0,0,0,0,98,134,61,95,68,126,34,-11,-6,7,26,31,65,56,25,-20,-14,13,6,21,23,12,17,-23,-27,-2,-5,12,17,6,10,-25,-26,-4,-4,-10,3,3,33,-12,-35,-1,-20,-23,-15,24,38,-22,0,0,0,0,0,0,0,0],
    n:[-167,-89,-34,-49,61,-97,-15,-107,-73,-41,72,36,23,62,7,-17,-47,60,37,65,84,129,73,44,-9,17,19,53,37,69,18,22,-13,4,16,13,28,19,21,-8,-23,-9,12,10,19,17,25,-16,-29,-53,-12,-3,-1,18,-14,-19,-105,-21,-58,-33,-17,-28,-19,-23],
    b:[-29,4,-82,-37,-25,-42,7,-8,-26,16,-18,-13,30,59,18,-47,-16,37,43,40,35,50,37,-2,-4,5,19,50,37,37,7,-2,-6,13,13,26,34,12,10,4,0,15,15,15,14,27,18,10,4,15,16,0,7,21,33,1,-33,-3,-14,-21,-13,-12,-39,-21],
    r:[32,42,32,51,63,9,31,43,27,32,58,62,80,67,26,44,-5,19,26,36,17,45,61,16,-24,-11,7,26,24,35,-8,-20,-36,-26,-12,-1,9,-7,6,-23,-45,-25,-16,-17,3,0,-5,-33,-44,-16,-20,-9,-1,11,-6,-71,-19,-13,1,17,16,7,-37,-26],
    q:[-28,0,29,12,59,44,43,45,-24,-39,-5,1,-16,57,28,54,-13,-17,7,8,29,56,47,57,-27,-27,-16,-16,-1,17,-2,1,-9,-26,-9,-10,-2,-4,3,-3,-14,2,-11,-2,-5,2,14,5,-35,-8,11,2,8,15,-3,1,-1,-18,-9,10,-15,-25,-31,-50],
    k:[-65,23,16,-15,-56,-34,2,13,29,-1,-20,-7,-8,-4,-38,-29,-9,24,2,-16,-20,6,22,-22,-17,-20,-12,-27,-30,-25,-14,-36,-49,-1,-27,-39,-46,-44,-33,-51,-14,-14,-22,-46,-44,-30,-15,-27,1,7,-8,-64,-43,-16,9,8,-15,36,12,-54,8,-28,24,14],
  };
  const CHESS_PST_EG = {
    p:[0,0,0,0,0,0,0,0,178,173,158,134,147,132,165,187,94,100,85,67,56,53,82,84,32,24,13,5,-2,4,17,17,13,9,-3,-7,-7,-8,3,-1,4,7,-6,1,0,-5,-1,-8,13,8,8,10,13,0,2,-7,0,0,0,0,0,0,0,0],
    n:[-58,-38,-13,-28,-31,-27,-63,-99,-25,-8,-25,-2,-9,-25,-24,-52,-24,-20,10,9,-1,-9,-19,-41,-17,3,22,22,22,11,8,-18,-18,-6,16,25,16,17,4,-18,-23,-3,-1,15,10,-3,-20,-22,-42,-20,-10,-5,-2,-20,-23,-44,-29,-51,-23,-15,-22,-18,-50,-64],
    b:[-14,-21,-11,-8,-7,-9,-17,-24,-8,-4,7,-12,-3,-13,-4,-14,2,-8,0,-1,-2,6,0,4,-3,9,12,9,14,10,3,2,-6,3,13,19,7,10,-3,-9,-12,-3,8,10,13,3,-7,-15,-14,-18,-7,-1,4,-9,-15,-27,-23,-9,-23,-5,-9,-16,-5,-17],
    r:[13,10,18,15,12,12,8,5,11,13,13,11,-3,3,8,3,7,7,7,5,4,-3,-5,-3,4,3,13,1,2,1,-1,2,3,5,8,4,-5,-6,-8,-11,-4,0,-5,-1,-7,-12,-8,-16,-6,-6,0,2,-9,-9,-11,-3,-9,2,3,-1,-5,-13,4,-20],
    q:[-9,22,22,27,27,19,10,20,-17,20,32,41,58,25,30,0,-20,6,9,49,47,35,19,9,3,22,24,45,57,40,57,36,-18,28,19,47,31,34,39,23,-16,-27,15,6,9,17,10,5,-22,-23,-30,-16,-16,-23,-36,-32,-33,-28,-22,-43,-5,-32,-20,-41],
    k:[-74,-35,-18,-18,-11,15,4,-17,-12,17,14,17,17,38,23,11,10,17,23,15,20,45,44,13,-8,22,24,27,26,33,26,3,-18,-4,21,24,27,23,9,-11,-19,-3,11,21,23,16,7,-9,-27,-11,4,13,14,4,-5,-17,-53,-34,-21,-11,-28,-14,-24,-43],
  };
  const CHESS_PST_K_EG = CHESS_PST_EG.k;
  const CHESS_KNIGHT_DIRS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const CHESS_BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const CHESS_ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const CHESS_KING_DIRS = [...CHESS_BISHOP_DIRS, ...CHESS_ROOK_DIRS];

  const CHESS_PIECE_IDX = { wp:0, wn:1, wb:2, wr:3, wq:4, wk:5, bp:6, bn:7, bb:8, br:9, bq:10, bk:11 };
  const CHESS_ZOBRIST = (() => {
    let seed = 0x9e3779b9;
    const next = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
    const pHi = new Uint32Array(768), pLo = new Uint32Array(768), cHi = new Uint32Array(16), cLo = new Uint32Array(16), epHi = new Uint32Array(9), epLo = new Uint32Array(9);
    for (let i = 0; i < 768; i++) { pHi[i] = next(); pLo[i] = next(); }
    for (let i = 0; i < 16; i++) { cHi[i] = next(); cLo[i] = next(); }
    for (let i = 0; i < 9; i++) { epHi[i] = next(); epLo[i] = next(); }
    return { pHi, pLo, cHi, cLo, epHi, epLo, sHi: next(), sLo: next() };
  })();
  const chessCastleMask = (c) => (c.wK ? 1 : 0) | (c.wQ ? 2 : 0) | (c.bK ? 4 : 0) | (c.bQ ? 8 : 0);
  const chessPIdx = (p) => CHESS_PIECE_IDX[p.c + p.t];
  function chessHasEpCapture(st) {
    if (st.ep < 0) return false;
    const r = st.ep >> 3, c = st.ep & 7, pr = st.turn === 'w' ? r + 1 : r - 1;
    if (pr < 0 || pr >= 8) return false;
    for (const dc of [-1, 1]) { const nc = c + dc; if (nc >= 0 && nc < 8) { const p = st.board[pr * 8 + nc]; if (p && p.c === st.turn && p.t === 'p') return true; } }
    return false;
  }
  function chessComputeHash(st) {
    let hi = 0, lo = 0;
    for (let sq = 0; sq < 64; sq++) { const p = st.board[sq]; if (!p) continue; const idx = chessPIdx(p) * 64 + sq; hi ^= CHESS_ZOBRIST.pHi[idx]; lo ^= CHESS_ZOBRIST.pLo[idx]; }
    const cm = chessCastleMask(st.castling); hi ^= CHESS_ZOBRIST.cHi[cm]; lo ^= CHESS_ZOBRIST.cLo[cm];
    if (st.ep >= 0) { const f = st.ep & 7; hi ^= CHESS_ZOBRIST.epHi[f]; lo ^= CHESS_ZOBRIST.epLo[f]; }
    if (st.turn === 'b') { hi ^= CHESS_ZOBRIST.sHi; lo ^= CHESS_ZOBRIST.sLo; }
    st.hashHi = hi >>> 0; st.hashLo = lo >>> 0; return [st.hashHi, st.hashLo];
  }
  const CHESS_TT_SIZE = 1 << 18, CHESS_TT_MASK = CHESS_TT_SIZE - 1, CHESS_TT_EXACT = 1, CHESS_TT_LOWER = 2, CHESS_TT_UPPER = 3, CHESS_MATE = 100000, CHESS_MATE_BOUND = 90000;
  const CHESS_PROMO_DECODE = [null, 'q', 'r', 'b', 'n'], CHESS_PROMO_ENCODE = { q: 1, r: 2, b: 3, n: 4 };
  const chessPackMove = (m) => ((m.from & 63) | ((m.to & 63) << 6) | (((m.promo ? CHESS_PROMO_ENCODE[m.promo] : 0) & 7) << 12));
  const chessTT = {
    kHi: new Uint32Array(CHESS_TT_SIZE), kLo: new Uint32Array(CHESS_TT_SIZE), depth: new Int8Array(CHESS_TT_SIZE), flag: new Uint8Array(CHESS_TT_SIZE), age: new Uint8Array(CHESS_TT_SIZE), score: new Int32Array(CHESS_TT_SIZE), move: new Uint16Array(CHESS_TT_SIZE), gen: 1,
    clear() { this.flag.fill(0); this.gen = 1; },
    probe(hi, lo) { const i = hi & CHESS_TT_MASK; return this.flag[i] && this.kHi[i] === hi && this.kLo[i] === lo ? i : -1; },
    store(hi, lo, depth, flag, score, pk) {
      const i = hi & CHESS_TT_MASK, same = this.flag[i] && this.kHi[i] === hi && this.kLo[i] === lo;
      if (!this.flag[i] || this.age[i] !== this.gen || depth >= this.depth[i] || (same && flag === CHESS_TT_EXACT)) { this.kHi[i] = hi; this.kLo[i] = lo; this.depth[i] = depth; this.flag[i] = flag; this.age[i] = this.gen; this.score[i] = score; if (pk || !same) this.move[i] = pk; }
    },
  };
  const chessSqName = (sq) => CHESS_FILES[sq & 7] + CHESS_RANKS[sq >> 3];
  function chessParseSq(s) { if (!s || s.length < 2) return -1; const c = CHESS_FILES.indexOf(s[0]), r = CHESS_RANKS.indexOf(s[1]); return r < 0 || c < 0 ? -1 : r * 8 + c; }
  function chessPosKey(st) { let b = ''; for (let i = 0; i < 64; i++) { const p = st.board[i]; b += p ? (p.c === 'w' ? p.t.toUpperCase() : p.t) : '.'; } const c = (st.castling.wK ? 'K' : '') + (st.castling.wQ ? 'Q' : '') + (st.castling.bK ? 'k' : '') + (st.castling.bQ ? 'q' : ''); return `${b}|${st.turn}|${c || '-'}|${chessHasEpCapture(st) ? st.ep : -1}`; }
  function chessParseFEN(fen) {
    const parts = fen.trim().split(/\s+/), board = new Array(64).fill(null), rows = parts[0].split('/'), kingSq = { w: -1, b: -1 };
    for (let r = 0; r < 8; r++) { let c = 0; for (const ch of rows[r]) { if (ch >= '1' && ch <= '8') c += Number(ch); else { const color = ch === ch.toUpperCase() ? 'w' : 'b', type = ch.toLowerCase(), sq = r * 8 + c; board[sq] = { c: color, t: type }; if (type === 'k') kingSq[color] = sq; c++; } } }
    const turn = parts[1] === 'b' ? 'b' : 'w', castStr = parts[2] || '-', castling = { wK: castStr.includes('K'), wQ: castStr.includes('Q'), bK: castStr.includes('k'), bQ: castStr.includes('q') };
    const ep = parts[3] && parts[3] !== '-' ? chessParseSq(parts[3]) : -1;
    const state = { board, turn, castling, ep, halfmove: Number(parts[4] || 0), fullmove: Number(parts[5] || 1), kingSq, hashHi: 0, hashLo: 0, posCounts: Object.create(null) };
    chessComputeHash(state); state.posCounts[chessPosKey(state)] = 1; return state;
  }
  function chessCloneState(st) {
    const clone = { board: st.board.map((p) => (p ? { c: p.c, t: p.t } : null)), turn: st.turn, castling: { ...st.castling }, ep: st.ep, halfmove: st.halfmove, fullmove: st.fullmove, kingSq: { ...st.kingSq }, hashHi: st.hashHi >>> 0, hashLo: st.hashLo >>> 0, posCounts: { ...st.posCounts } };
    if (!clone.hashHi && !clone.hashLo) chessComputeHash(clone);
    return clone;
  }
  function chessIsAttacked(board, sq, byColor) {
    if (sq < 0) return false;
    const r = sq >> 3, c = sq & 7;
    const pawnRow = byColor === 'w' ? r + 1 : r - 1;
    if (pawnRow >= 0 && pawnRow < 8) {
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (nc >= 0 && nc < 8) {
          const p = board[pawnRow * 8 + nc];
          if (p && p.c === byColor && p.t === 'p') return true;
        }
      }
    }
    for (const [dr, dc] of CHESS_KNIGHT_DIRS) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p && p.c === byColor && p.t === 'n') return true;
      }
    }
    for (const [dr, dc] of CHESS_KING_DIRS) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p && p.c === byColor && p.t === 'k') return true;
      }
    }
    for (const [dr, dc] of CHESS_BISHOP_DIRS) {
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p) { if (p.c === byColor && (p.t === 'b' || p.t === 'q')) return true; break; }
        nr += dr; nc += dc;
      }
    }
    for (const [dr, dc] of CHESS_ROOK_DIRS) {
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p) { if (p.c === byColor && (p.t === 'r' || p.t === 'q')) return true; break; }
        nr += dr; nc += dc;
      }
    }
    return false;
  }

  function chessPseudoMoves(st, onlyCaptures = false) {
    const moves = [];
    const us = st.turn, them = us === 'w' ? 'b' : 'w', board = st.board;
    const dir = us === 'w' ? -1 : 1, startRow = us === 'w' ? 6 : 1, promoRow = us === 'w' ? 0 : 7;
    for (let sq = 0; sq < 64; sq++) {
      const p = board[sq];
      if (!p || p.c !== us) continue;
      const r = sq >> 3, c = sq & 7;
      if (p.t === 'p') {
        const fwdRow = r + dir;
        if (fwdRow >= 0 && fwdRow < 8) {
          const fwdSq = fwdRow * 8 + c;
          if (!board[fwdSq]) {
            if (fwdRow === promoRow) {
              for (const pr of ['q', 'r', 'b', 'n']) moves.push({ from: sq, to: fwdSq, promo: pr });
            } else if (!onlyCaptures) {
              moves.push({ from: sq, to: fwdSq });
              if (r === startRow) {
                const dblSq = (r + dir * 2) * 8 + c;
                if (!board[dblSq]) moves.push({ from: sq, to: dblSq, dbl: true });
              }
            }
          }
          for (const dc of [-1, 1]) {
            const nc = c + dc;
            if (nc < 0 || nc >= 8) continue;
            const capSq = fwdRow * 8 + nc;
            const target = board[capSq];
            if (target && target.c === them) {
              if (fwdRow === promoRow) {
                for (const pr of ['q', 'r', 'b', 'n']) moves.push({ from: sq, to: capSq, promo: pr, cap: true });
              } else {
                moves.push({ from: sq, to: capSq, cap: true });
              }
            } else if (capSq === st.ep) {
              moves.push({ from: sq, to: capSq, ep: true, cap: true });
            }
          }
        }
      } else if (p.t === 'n') {
        for (const [dr, dc] of CHESS_KNIGHT_DIRS) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          const to = nr * 8 + nc, target = board[to];
          if (!target) { if (!onlyCaptures) moves.push({ from: sq, to }); }
          else if (target.c === them) moves.push({ from: sq, to, cap: true });
        }
      } else if (p.t === 'b' || p.t === 'r' || p.t === 'q') {
        const dirs = p.t === 'b' ? CHESS_BISHOP_DIRS : p.t === 'r' ? CHESS_ROOK_DIRS : CHESS_KING_DIRS;
        for (const [dr, dc] of dirs) {
          let nr = r + dr, nc = c + dc;
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const to = nr * 8 + nc, target = board[to];
            if (!target) { if (!onlyCaptures) moves.push({ from: sq, to }); }
            else { if (target.c === them) moves.push({ from: sq, to, cap: true }); break; }
            nr += dr; nc += dc;
          }
        }
      } else if (p.t === 'k') {
        for (const [dr, dc] of CHESS_KING_DIRS) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          const to = nr * 8 + nc, target = board[to];
          if (!target) { if (!onlyCaptures) moves.push({ from: sq, to }); }
          else if (target.c === them) moves.push({ from: sq, to, cap: true });
        }
        if (!onlyCaptures) {
          if (us === 'w' && sq === 60) {
            if (st.castling.wK && !board[61] && !board[62] && board[63]?.c === 'w' && board[63]?.t === 'r'
              && !chessIsAttacked(board, 60, 'b') && !chessIsAttacked(board, 61, 'b') && !chessIsAttacked(board, 62, 'b')) {
              moves.push({ from: 60, to: 62, castle: 'K' });
            }
            if (st.castling.wQ && !board[59] && !board[58] && !board[57] && board[56]?.c === 'w' && board[56]?.t === 'r'
              && !chessIsAttacked(board, 60, 'b') && !chessIsAttacked(board, 59, 'b') && !chessIsAttacked(board, 58, 'b')) {
              moves.push({ from: 60, to: 58, castle: 'Q' });
            }
          } else if (us === 'b' && sq === 4) {
            if (st.castling.bK && !board[5] && !board[6] && board[7]?.c === 'b' && board[7]?.t === 'r'
              && !chessIsAttacked(board, 4, 'w') && !chessIsAttacked(board, 5, 'w') && !chessIsAttacked(board, 6, 'w')) {
              moves.push({ from: 4, to: 6, castle: 'k' });
            }
            if (st.castling.bQ && !board[3] && !board[2] && !board[1] && board[0]?.c === 'b' && board[0]?.t === 'r'
              && !chessIsAttacked(board, 4, 'w') && !chessIsAttacked(board, 3, 'w') && !chessIsAttacked(board, 2, 'w')) {
              moves.push({ from: 4, to: 2, castle: 'q' });
            }
          }
        }
      }
    }
    return moves;
  }

  function chessMakeInPlace(st, move) {
    const us = st.turn, them = us === 'w' ? 'b' : 'w', piece = st.board[move.from], captured = st.board[move.to];
    let epCapSq = -1, epCapPiece = null;
    const prevHashHi = st.hashHi >>> 0, prevHashLo = st.hashLo >>> 0, prevCM = chessCastleMask(st.castling);
    const undo = { from: move.from, to: move.to, piece, captured, epCapSq: -1, epCapPiece: null, prevCastling: { ...st.castling }, prevEp: st.ep, prevHalfmove: st.halfmove, prevFullmove: st.fullmove, prevKingSq: { ...st.kingSq }, castle: move.castle || null, prevHashHi, prevHashLo };
    let hi = prevHashHi ^ CHESS_ZOBRIST.cHi[prevCM], lo = prevHashLo ^ CHESS_ZOBRIST.cLo[prevCM];
    if (st.ep >= 0) { const f = st.ep & 7; hi ^= CHESS_ZOBRIST.epHi[f]; lo ^= CHESS_ZOBRIST.epLo[f]; }
    const fIdx = chessPIdx(piece) * 64 + move.from; hi ^= CHESS_ZOBRIST.pHi[fIdx]; lo ^= CHESS_ZOBRIST.pLo[fIdx];
    if (captured) { const cIdx = chessPIdx(captured) * 64 + move.to; hi ^= CHESS_ZOBRIST.pHi[cIdx]; lo ^= CHESS_ZOBRIST.pLo[cIdx]; }
    const placed = move.promo ? { c: us, t: move.promo } : piece;
    st.board[move.to] = placed; st.board[move.from] = null;
    const tIdx = chessPIdx(placed) * 64 + move.to; hi ^= CHESS_ZOBRIST.pHi[tIdx]; lo ^= CHESS_ZOBRIST.pLo[tIdx];
    if (move.ep) { epCapSq = us === 'w' ? move.to + 8 : move.to - 8; epCapPiece = st.board[epCapSq]; st.board[epCapSq] = null; undo.epCapSq = epCapSq; undo.epCapPiece = epCapPiece; const eIdx = chessPIdx(epCapPiece) * 64 + epCapSq; hi ^= CHESS_ZOBRIST.pHi[eIdx]; lo ^= CHESS_ZOBRIST.pLo[eIdx]; }
    if (move.castle) { const rFrom = move.castle === 'K' ? 63 : move.castle === 'Q' ? 56 : move.castle === 'k' ? 7 : 0, rTo = move.castle === 'K' ? 61 : move.castle === 'Q' ? 59 : move.castle === 'k' ? 5 : 3, rook = st.board[rFrom]; st.board[rTo] = rook; st.board[rFrom] = null; const rf = chessPIdx(rook) * 64 + rFrom, rt = chessPIdx(rook) * 64 + rTo; hi ^= CHESS_ZOBRIST.pHi[rf] ^ CHESS_ZOBRIST.pHi[rt]; lo ^= CHESS_ZOBRIST.pLo[rf] ^ CHESS_ZOBRIST.pLo[rt]; }
    if (piece.t === 'k') st.kingSq[us] = move.to;
    if (move.from === 60 || move.to === 60) { st.castling.wK = false; st.castling.wQ = false; }
    if (move.from === 4 || move.to === 4) { st.castling.bK = false; st.castling.bQ = false; }
    if (move.from === 63 || move.to === 63) st.castling.wK = false;
    if (move.from === 56 || move.to === 56) st.castling.wQ = false;
    if (move.from === 7 || move.to === 7) st.castling.bK = false;
    if (move.from === 0 || move.to === 0) st.castling.bQ = false;
    const newCM = chessCastleMask(st.castling); hi ^= CHESS_ZOBRIST.cHi[newCM]; lo ^= CHESS_ZOBRIST.cLo[newCM];
    st.ep = move.dbl ? (us === 'w' ? move.to + 8 : move.to - 8) : -1;
    if (st.ep >= 0) { const f = st.ep & 7; hi ^= CHESS_ZOBRIST.epHi[f]; lo ^= CHESS_ZOBRIST.epLo[f]; }
    st.halfmove = (piece.t === 'p' || captured || move.ep) ? 0 : st.halfmove + 1;
    if (us === 'b') st.fullmove++;
    st.turn = them; st.hashHi = (hi ^ CHESS_ZOBRIST.sHi) >>> 0; st.hashLo = (lo ^ CHESS_ZOBRIST.sLo) >>> 0;
    return undo;
  }
  function chessUnmakeInPlace(st, undo) {
    const us = st.turn === 'w' ? 'b' : 'w';
    st.turn = us; st.castling = undo.prevCastling; st.ep = undo.prevEp; st.halfmove = undo.prevHalfmove; st.fullmove = undo.prevFullmove; st.kingSq = undo.prevKingSq; st.hashHi = undo.prevHashHi; st.hashLo = undo.prevHashLo;
    st.board[undo.from] = undo.piece; st.board[undo.to] = undo.captured;
    if (undo.epCapSq !== -1) st.board[undo.epCapSq] = undo.epCapPiece;
    if (undo.castle === 'K') { st.board[63] = st.board[61]; st.board[61] = null; }
    else if (undo.castle === 'Q') { st.board[56] = st.board[59]; st.board[59] = null; }
    else if (undo.castle === 'k') { st.board[7] = st.board[5]; st.board[5] = null; }
    else if (undo.castle === 'q') { st.board[0] = st.board[3]; st.board[3] = null; }
  }
  function chessMakeNullMove(st) {
    const undo = { prevEp: st.ep, prevHalfmove: st.halfmove, prevHashHi: st.hashHi >>> 0, prevHashLo: st.hashLo >>> 0 };
    let hi = undo.prevHashHi, lo = undo.prevHashLo;
    if (st.ep >= 0) { const f = st.ep & 7; hi ^= CHESS_ZOBRIST.epHi[f]; lo ^= CHESS_ZOBRIST.epLo[f]; }
    st.ep = -1; st.halfmove++; st.turn = st.turn === 'w' ? 'b' : 'w';
    st.hashHi = (hi ^ CHESS_ZOBRIST.sHi) >>> 0; st.hashLo = (lo ^ CHESS_ZOBRIST.sLo) >>> 0;
    return undo;
  }
  function chessUnmakeNullMove(st, undo) { st.turn = st.turn === 'w' ? 'b' : 'w'; st.ep = undo.prevEp; st.halfmove = undo.prevHalfmove; st.hashHi = undo.prevHashHi; st.hashLo = undo.prevHashLo; }
  function chessLegalMoves(st, onlyCaptures = false) {
    const pseudo = chessPseudoMoves(st, onlyCaptures);
    const legal = [];
    const us = st.turn, them = us === 'w' ? 'b' : 'w';
    for (const m of pseudo) {
      const u = chessMakeInPlace(st, m);
      const ok = !chessIsAttacked(st.board, st.kingSq[us], them);
      chessUnmakeInPlace(st, u);
      if (ok) legal.push(m);
    }
    return legal;
  }

  function chessInsufficient(board) {
    const pcs = { w: [], b: [] };
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (p && p.t !== 'k') pcs[p.c].push({ t: p.t, sq: i });
    }
    const wt = pcs.w, bt = pcs.b;
    if (!wt.length && !bt.length) return true;
    if (wt.length === 1 && !bt.length && (wt[0].t === 'b' || wt[0].t === 'n')) return true;
    if (bt.length === 1 && !wt.length && (bt[0].t === 'b' || bt[0].t === 'n')) return true;
    if (wt.length === 1 && bt.length === 1 && wt[0].t === 'b' && bt[0].t === 'b') {
      return (((wt[0].sq >> 3) + (wt[0].sq & 7)) & 1) === (((bt[0].sq >> 3) + (bt[0].sq & 7)) & 1);
    }
    return false;
  }

  function chessTimeoutDraw(board, winnerColor) {
    let hasMatingPiece = false;
    let minors = 0;
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (!p || p.c !== winnerColor || p.t === 'k') continue;
      if (p.t === 'p' || p.t === 'r' || p.t === 'q') { hasMatingPiece = true; break; }
      minors++;
    }
    if (hasMatingPiece || minors >= 2) return false;
    if (minors === 0) return true;
    // With 1 minor piece, only a draw if the timed-out side also has no non-king pieces
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (p && p.c !== winnerColor && p.t !== 'k') return false;
    }
    return true;
  }

  function chessMoveSAN(stBefore, move, legalBefore, stAfter) {
    const opp = stAfter.turn === 'w' ? 'b' : 'w';
    const inChk = chessIsAttacked(stAfter.board, stAfter.kingSq[stAfter.turn], opp);
    const suffix = inChk ? (chessLegalMoves(stAfter).length === 0 ? '#' : '+') : '';
    if (move.castle === 'K' || move.castle === 'k') return 'O-O' + suffix;
    if (move.castle === 'Q' || move.castle === 'q') return 'O-O-O' + suffix;
    const p = stBefore.board[move.from];
    let san = '';
    if (p.t === 'p') {
      if (move.cap) san += CHESS_FILES[move.from & 7] + 'x';
      san += chessSqName(move.to);
      if (move.promo) san += '=' + move.promo.toUpperCase();
    } else {
      san += p.t.toUpperCase();
      const ambig = legalBefore.filter((m) => m.to === move.to && m.from !== move.from && stBefore.board[m.from]?.t === p.t);
      if (ambig.length) {
        const sameFile = ambig.some((m) => (m.from & 7) === (move.from & 7));
        const sameRank = ambig.some((m) => (m.from >> 3) === (move.from >> 3));
        if (!sameFile) san += CHESS_FILES[move.from & 7];
        else if (!sameRank) san += CHESS_RANKS[move.from >> 3];
        else san += chessSqName(move.from);
      }
      if (move.cap) san += 'x';
      san += chessSqName(move.to);
    }
    return san + suffix;
  }

  const CHESS_OPENING_POS_MAP = new Map(), CHESS_OPENING_BOOK = new Map();
  const chessOpeningBoardKey = (st) => chessPosKey(st);
  function chessMatchSanMove(st, legal, sanRaw) {
    const san = sanRaw.replace(/[+#?!]+$/g, '');
    if (san === 'O-O' || san === '0-0') return legal.find((m) => m.castle === 'K' || m.castle === 'k') || null;
    if (san === 'O-O-O' || san === '0-0-0') return legal.find((m) => m.castle === 'Q' || m.castle === 'q') || null;
    const promoM = san.match(/=([QRBN])/i), promo = promoM ? promoM[1].toLowerCase() : null;
    const clean = san.replace(/=([QRBN])/i, '').replace(/x/g, '');
    let pieceType = 'p', disambig = '', destStr = '';
    if (/^[NBRQK]/.test(clean)) { pieceType = clean[0].toLowerCase(); destStr = clean.slice(-2); disambig = clean.slice(1, -2); }
    else { destStr = clean.slice(-2); disambig = clean.slice(0, -2); }
    const to = chessParseSq(destStr); if (to < 0) return null;
    return legal.find((m) => {
      if (m.to !== to) return false;
      const p = st.board[m.from];
      if (!p || p.t !== pieceType || (m.promo || null) !== promo) return false;
      if (disambig) { const f = CHESS_FILES[m.from & 7], r = CHESS_RANKS[m.from >> 3]; if (disambig.length === 1) { if (f !== disambig && r !== disambig) return false; } else if (f + r !== disambig) return false; }
      return true;
    }) || null;
  }
  function chessInitOpenings() {
    for (const op of CHESS_OPENINGS) {
      const st = chessParseFEN(CHESS_START_FEN);
      for (let i = 0; i < op.moves.length; i++) {
        const san = op.moves[i], mv = chessMatchSanMove(st, chessLegalMoves(st), san); if (!mv) break;
        const bk = chessOpeningBoardKey(st); let entries = CHESS_OPENING_BOOK.get(bk);
        if (!entries) { entries = []; CHESS_OPENING_BOOK.set(bk, entries); }
        const packed = chessPackMove(mv); let ex = entries.find((e) => e.packed === packed);
        if (!ex) { ex = { from: mv.from, to: mv.to, promo: mv.promo || null, packed, san, weight: 0, names: [] }; entries.push(ex); }
        ex.weight++; if (!ex.names.includes(op.name)) ex.names.push(op.name);
        chessMakeInPlace(st, mv);
        if (i === op.moves.length - 1) CHESS_OPENING_POS_MAP.set(chessOpeningBoardKey(st), { eco: op.eco, name: op.name, ply: i + 1 });
      }
    }
  }
  chessInitOpenings();
  function chessOpeningInfo(targetPly = null) {
    const maxPly = targetPly == null ? chess.viewPly : clamp(targetPly, 0, chess.moves.length);
    for (let ply = maxPly; ply >= 1; ply--) { const st = chess.moves[ply - 1]?.stateAfter; if (!st) continue; const found = CHESS_OPENING_POS_MAP.get(chessOpeningBoardKey(st)); if (found) return { eco: found.eco, name: found.name, ply }; }
    return { eco: '', name: maxPly ? 'Opening position' : 'Starting position', ply: 0 };
  }
  const chessOpeningBookEntryAt = (st) => CHESS_OPENING_POS_MAP.get(chessOpeningBoardKey(st)) || null;
  const chessOpeningPrefixMatches = (seq, op) => seq.length <= op.moves.length && seq.every((s, i) => s === op.moves[i]);
  const chessOpeningBookMove = (prior, san, mv) => CHESS_OPENINGS.some((op) => chessOpeningPrefixMatches([...prior, san], op)) ? mv : null;
  function chessPickBookMove(st, cfg) {
    const maxBookPly = cfg.bookDepth || 0; if (maxBookPly <= 0 || (st.fullmove - 1) * 2 + (st.turn === 'b' ? 1 : 0) >= maxBookPly) return null;
    const entries = CHESS_OPENING_BOOK.get(chessOpeningBoardKey(st)); if (!entries || !entries.length) return null;
    const legal = chessLegalMoves(st), isStrong = (cfg.elo || 0) >= 1300, cands = [];
    for (const e of entries) {
      const mv = legal.find((m) => m.from === e.from && m.to === e.to && (m.promo || null) === (e.promo || null)); if (!mv) continue;
      if (isStrong && e.names.every((n) => CHESS_BOOK_SKIP_STRONG.has(n))) continue;
      let w = e.weight;
      if (cfg.repertoire?.length && e.names.some((n) => cfg.repertoire.some((tag) => n.toLowerCase().includes(tag.toLowerCase())))) w = w * 4 + 3;
      cands.push({ mv, w });
    }
    if (!cands.length) return null;
    let r = Math.random() * cands.reduce((s, x) => s + x.w, 0);
    for (const x of cands) { r -= x.w; if (r <= 0) return x.mv; }
    return cands[0].mv;
  }
  function chessSmallestAttacker(board, sq, byColor) {
    const r = sq >> 3, c = sq & 7, pr = byColor === 'w' ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) { for (const dc of [-1, 1]) { const nc = c + dc; if (nc >= 0 && nc < 8) { const i = pr * 8 + nc, p = board[i]; if (p && p.c === byColor && p.t === 'p') return i; } } }
    for (const [dr, dc] of CHESS_KNIGHT_DIRS) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const i = nr * 8 + nc, p = board[i]; if (p && p.c === byColor && p.t === 'n') return i; } }
    let queenSq = -1;
    for (const [dr, dc] of CHESS_BISHOP_DIRS) { let nr = r + dr, nc = c + dc; while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const i = nr * 8 + nc, p = board[i]; if (p) { if (p.c === byColor) { if (p.t === 'b') return i; if (p.t === 'q' && queenSq < 0) queenSq = i; } break; } nr += dr; nc += dc; } }
    for (const [dr, dc] of CHESS_ROOK_DIRS) { let nr = r + dr, nc = c + dc; while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const i = nr * 8 + nc, p = board[i]; if (p) { if (p.c === byColor) { if (p.t === 'r') return i; if (p.t === 'q' && queenSq < 0) queenSq = i; } break; } nr += dr; nc += dc; } }
    if (queenSq >= 0) return queenSq;
    for (const [dr, dc] of CHESS_KING_DIRS) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const i = nr * 8 + nc, p = board[i]; if (p && p.c === byColor && p.t === 'k') return i; } }
    return -1;
  }
  function chessSEE(st, move) {
    const val = (t) => (t === 'k' ? 20000 : CHESS_PIECE_VAL[t] || 0);
    const board = st.board.slice(), to = move.to, moving = board[move.from]; if (!moving) return 0;
    const gains = [(move.ep ? 100 : (board[to] ? val(board[to].t) : 0)) + (move.promo ? val(move.promo) - 100 : 0)];
    let side = st.turn === 'w' ? 'b' : 'w';
    const placed = move.promo ? { c: st.turn, t: move.promo } : moving;
    board[move.from] = null; if (move.ep) board[st.turn === 'w' ? to + 8 : to - 8] = null; board[to] = placed;
    let curVal = val(placed.t), depth = 1;
    while (depth < 16) {
      const attSq = chessSmallestAttacker(board, to, side); if (attSq < 0) break;
      const att = board[attSq]; gains.push(curVal - gains[depth - 1]);
      if (Math.max(-gains[depth - 1], gains[depth]) < 0) break;
      board[attSq] = null; board[to] = att; curVal = val(att.t); side = side === 'w' ? 'b' : 'w'; depth++;
    }
    while (--depth > 0) gains[depth - 1] = -Math.max(-gains[depth - 1], gains[depth]);
    return gains[0];
  }
  function chessHasNonPawnMaterial(st, color) { for (let i = 0; i < 64; i++) { const p = st.board[i]; if (p && p.c === color && p.t !== 'p' && p.t !== 'k') return true; } return false; }
  const _evWPf = new Int8Array(8), _evBPf = new Int8Array(8), _evWP = new Int8Array(8), _evBP = new Int8Array(8), _evWR = new Int8Array(10), _evBR = new Int8Array(10);
  const _evPassMG = [0, 5, 10, 20, 38, 68, 115, 0], _evPassEG = [0, 8, 16, 34, 65, 115, 190, 0];
  const _sqCheb = (a, b) => Math.max(Math.abs((a >> 3) - (b >> 3)), Math.abs((a & 7) - (b & 7)));
  const _sqManh = (a, b) => Math.abs((a >> 3) - (b >> 3)) + Math.abs((a & 7) - (b & 7));
  const _edgeDist = (sq) => Math.min(sq >> 3, 7 - (sq >> 3), sq & 7, 7 - (sq & 7));
  const _centerDist = (sq) => Math.abs((sq >> 3) - 3.5) + Math.abs((sq & 7) - 3.5);
  const _isLightSq = (sq) => (((sq >> 3) + (sq & 7)) & 1) === 0;

  // Analytical miniature endgame table / theoretical recognizer (<= 6 pieces or pure opposite-colored bishops).
  // Returns { score } from White's perspective or { scale } for drawish fortresses.
  function chessEndgameTableEval(st, counts) {
    const { total, wp, bp, wn, bn, wb, bb, wr, br, wq, bq, wbColor, bbColor, wnSq, bnSq } = counts;
    const wk = st.kingSq.w, bk = st.kingSq.b;
    if (wk < 0 || bk < 0) return null;

    // 1. K+N+N vs K (cannot force checkmate)
    if (total === 4 && ((wn === 2 && !wp && !wb && !wr && !wq && !bp && !bn && !bb && !br && !bq) || (bn === 2 && !bp && !bb && !br && !bq && !wp && !wn && !wb && !wr && !wq))) {
      return { score: 0 };
    }

    // 2. K+P vs K (Rule of the Square, rook-pawn corner draw, key squares & opposition)
    if (total === 3 && ((wp === 1 && !bp && !wn && !wb && !wr && !wq && !bn && !bb && !br && !bq) || (bp === 1 && !wp && !wn && !wb && !wr && !wq && !bn && !bb && !br && !bq))) {
      const isW = wp === 1;
      const psq = isW ? _evWP[0] : _evBP[0];
      const pr = psq >> 3, pc = psq & 7;
      const ak = isW ? wk : bk, dk = isW ? bk : wk;
      const promoSq = isW ? pc : (56 + pc);
      const distPromo = isW ? pr : (7 - pr);
      const stepsToPromo = distPromo === 6 ? 5 : distPromo;
      const turnBonus = st.turn === (isW ? 'w' : 'b') ? 0 : 1;
      const dDefToPromo = _sqCheb(dk, promoSq);
      const ownKingBlocks = (ak & 7) === pc && (isW ? (ak >> 3) < pr : (ak >> 3) > pr);

      // Unstoppable passed pawn (Rule of the Square)
      if (!ownKingBlocks && dDefToPromo > stepsToPromo + turnBonus) {
        const sc = 780 + (7 - distPromo) * 28;
        return { score: isW ? sc : -sc };
      }

      // Rook pawn draw when defending king reaches promotion corner area or cuts off attacking king
      if (pc === 0 || pc === 7) {
        const dAttToCorner = _sqCheb(ak, promoSq);
        if (dDefToPromo <= 1 || (dDefToPromo < dAttToCorner && dDefToPromo <= stepsToPromo + turnBonus)) {
          return { score: isW ? 12 : -12 };
        }
      }

      // Key squares & direct opposition (ranks mapped 1..6 from own 2nd to 7th rank)
      const ar = ak >> 3, ac = ak & 7, dr = dk >> 3, dc = dk & 7;
      const adv = isW ? (7 - pr) : pr;
      const atkAdv = isW ? (7 - ar) : ar;
      const defAdv = isW ? (7 - dr) : dr;
      const sameOpp = (Math.abs(ar - dr) === 2 && ac === dc) || (Math.abs(ac - dc) === 2 && ar === dr);
      const hasOpp = sameOpp && st.turn !== (isW ? 'w' : 'b');

      let keyWin = false;
      if (adv <= 3) {
        if (atkAdv >= adv + 2 && Math.abs(ac - pc) <= 1) keyWin = true;
      } else if (adv === 4) {
        if (atkAdv >= 5 && Math.abs(ac - pc) <= 1) keyWin = true;
      } else if (adv === 5) {
        if ((atkAdv >= 6 && Math.abs(ac - pc) <= 1) || (atkAdv === 5 && Math.abs(ac - pc) <= 1 && hasOpp)) keyWin = true;
      } else if (adv === 6) {
        if (_sqCheb(ak, promoSq) <= 1 && dDefToPromo > 1) keyWin = true;
      }
      if (keyWin) {
        const sc = 480 + adv * 38 - _sqManh(ak, psq) * 4;
        return { score: isW ? sc : -sc };
      }
      if (dc === pc && defAdv > adv && defAdv <= 7) {
        const sc = 55 + adv * 14 - (defAdv - adv) * 8;
        return { score: isW ? sc : -sc };
      }
      return null;
    }

    // 3. K+B+RP vs K (wrong-colored bishop corner draw)
    if (total === 4 && ((wb === 1 && wp === 1 && !wn && !wr && !wq && !bp && !bn && !bb && !br && !bq) || (bb === 1 && bp === 1 && !bn && !br && !bq && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wp === 1;
      const psq = isW ? _evWP[0] : _evBP[0], pc = psq & 7;
      if (pc === 0 || pc === 7) {
        const promoSq = isW ? pc : (56 + pc);
        const bIsLight = isW ? wbColor : bbColor;
        const dk = isW ? bk : wk;
        if (bIsLight !== _isLightSq(promoSq) && _sqCheb(dk, promoSq) <= 1) {
          return { score: isW ? 10 : -10 };
        }
      }
    }

    // 4. K+Q vs K
    if (total === 3 && ((wq === 1 && !wp && !wn && !wb && !wr && !bp && !bn && !bb && !br && !bq) || (bq === 1 && !bp && !bn && !bb && !br && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wq === 1, ak = isW ? wk : bk, dk = isW ? bk : wk;
      const sc = 1100 + _centerDist(dk) * 28 + (14 - _sqManh(ak, dk)) * 12 + (3 - _edgeDist(dk)) * 30;
      return { score: isW ? sc : -sc };
    }

    // 5. K+R vs K
    if (total === 3 && ((wr === 1 && !wp && !wn && !wb && !wq && !bp && !bn && !bb && !br && !bq) || (br === 1 && !bp && !bn && !bb && !bq && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wr === 1, ak = isW ? wk : bk, dk = isW ? bk : wk;
      const sc = 760 + _centerDist(dk) * 32 + (14 - _sqManh(ak, dk)) * 14 + (3 - _edgeDist(dk)) * 38;
      return { score: isW ? sc : -sc };
    }

    // 6. K+B+B vs K
    if (total === 4 && ((wb === 2 && !wp && !wn && !wr && !wq && !bp && !bn && !bb && !br && !bq) || (bb === 2 && !bp && !bn && !br && !bq && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wb === 2, ak = isW ? wk : bk, dk = isW ? bk : wk;
      const sc = 760 + _centerDist(dk) * 35 + (14 - _sqManh(ak, dk)) * 14 + (3 - _edgeDist(dk)) * 36;
      return { score: isW ? sc : -sc };
    }

    // 7. K+B+N vs K (exact mating corner matching bishop's square color!)
    if (total === 4 && ((wb === 1 && wn === 1 && !wp && !wr && !wq && !bp && !bn && !bb && !br && !bq) || (bb === 1 && bn === 1 && !bp && !br && !bq && !wp && !wn && !wb && !wr && !wq))) {
      const isW = wb === 1, ak = isW ? wk : bk, dk = isW ? bk : wk, nSq = isW ? wnSq : bnSq;
      const bIsLight = isW ? wbColor : bbColor;
      const c1 = bIsLight ? 0 : 56, c2 = bIsLight ? 63 : 7;
      const w1 = bIsLight ? 56 : 0, w2 = bIsLight ? 7 : 63;
      const dCorner = Math.min(_sqCheb(dk, c1), _sqCheb(dk, c2));
      const dWrong = Math.min(_sqCheb(dk, w1), _sqCheb(dk, w2));
      const sc = 740 + (7 - dCorner) * 58 + (14 - _sqManh(ak, dk)) * 14 + (3 - _edgeDist(dk)) * 22 - (dWrong <= 1 ? 120 : 0) - (nSq >= 0 ? _sqManh(nSq, dk) * 3 : 0);
      return { score: isW ? sc : -sc };
    }

    // 8. Pure opposite-colored bishops endgame scaling (strong draw tendency)
    if (!wq && !bq && !wr && !br && !wn && !bn && wb === 1 && bb === 1 && wbColor !== bbColor) {
      return { scale: Math.abs(wp - bp) <= 2 ? 0.48 : 0.72 };
    }

    return null;
  }

  function chessEvaluate(st) {
    let mgW = 0, egW = 0, phase = 0, wb = 0, bb = 0, wn = 0, bn = 0, wr = 0, br = 0, wq = 0, bq = 0, wm = 0, bm = 0;
    let wbColor = false, bbColor = false, wnSq = -1, bnSq = -1;
    let wPc = 0, bPc = 0, wRc = 0, bRc = 0, wMinorsHome = 0, bMinorsHome = 0, wQMoved = false, bQMoved = false, total = 0;
    _evWPf.fill(0); _evBPf.fill(0); const board = st.board;
    for (let sq = 0; sq < 64; sq++) {
      const p = board[sq]; if (!p) continue; total++;
      const r = sq >> 3, c = sq & 7, t = p.t, isW = p.c === 'w', idx = isW ? sq : ((7 - r) * 8 + c);
      const mg = CHESS_MG_VAL[t] + CHESS_PST_MG[t][idx], eg = CHESS_EG_VAL[t] + CHESS_PST_EG[t][idx];
      if (isW) { mgW += mg; egW += eg; wm += CHESS_MG_VAL[t]; } else { mgW -= mg; egW -= eg; bm += CHESS_MG_VAL[t]; }
      phase += CHESS_PHASE_W[t];
      if (t === 'p') { if (isW) { _evWPf[c]++; if (wPc < 8) _evWP[wPc++] = sq; } else { _evBPf[c]++; if (bPc < 8) _evBP[bPc++] = sq; } }
      else if (t === 'b') { if (isW) { wb++; wbColor = _isLightSq(sq); if (sq === 58 || sq === 61) wMinorsHome++; } else { bb++; bbColor = _isLightSq(sq); if (sq === 2 || sq === 5) bMinorsHome++; } }
      else if (t === 'n') { if (isW) { wn++; wnSq = sq; if (sq === 57 || sq === 62) wMinorsHome++; } else { bn++; bnSq = sq; if (sq === 1 || sq === 6) bMinorsHome++; } }
      else if (t === 'r') { if (isW) { wr++; if (wRc < 10) _evWR[wRc++] = sq; } else { br++; if (bRc < 10) _evBR[bRc++] = sq; } }
      else if (t === 'q') { if (isW) { wq++; if (sq !== 59) wQMoved = true; } else { bq++; if (sq !== 3) bQMoved = true; } }
    }

    if (total <= 6 || (!wq && !bq && !wr && !br && !wn && !bn && wb === 1 && bb === 1 && wbColor !== bbColor)) {
      const tb = chessEndgameTableEval(st, { total, wp: wPc, bp: bPc, wn, bn, wb, bb, wr, br, wq, bq, wbColor, bbColor, wnSq, bnSq });
      if (tb && typeof tb.score === 'number') return (st.turn === 'w' ? tb.score : -tb.score) + 10;
      if (tb && typeof tb.scale === 'number') {
        const pC = Math.min(24, phase), sc = ((mgW * pC + egW * (24 - pC)) / 24) * tb.scale;
        return (st.turn === 'w' ? (sc | 0) : -(sc | 0)) + 10;
      }
    }

    if (wb >= 2) { mgW += 30; egW += 50; } if (bb >= 2) { mgW -= 30; egW -= 50; }
    for (let f = 0; f < 8; f++) {
      const wf = _evWPf[f], bf = _evBPf[f];
      if (wf > 1) { mgW -= 12 * (wf - 1); egW -= 20 * (wf - 1); } if (bf > 1) { mgW += 12 * (bf - 1); egW += 20 * (bf - 1); }
      if (wf > 0 && (f === 0 || !_evWPf[f - 1]) && (f === 7 || !_evWPf[f + 1])) { mgW -= 14 * wf; egW -= 18 * wf; }
      if (bf > 0 && (f === 0 || !_evBPf[f - 1]) && (f === 7 || !_evBPf[f + 1])) { mgW += 14 * bf; egW += 18 * bf; }
    }

    let wOn2nd = false, bOn7th = false;
    const wPassFiles = [0, 0, 0, 0, 0, 0, 0, 0], bPassFiles = [0, 0, 0, 0, 0, 0, 0, 0];
    const wk = st.kingSq.w, bk = st.kingSq.b;
    for (let i = 0; i < wPc; i++) {
      const sq = _evWP[i], r = sq >> 3, c = sq & 7; if (r === 6) wOn2nd = true;
      let passed = true; for (let j = 0; j < bPc; j++) { const o = _evBP[j]; if ((o >> 3) < r && Math.abs((o & 7) - c) <= 1) { passed = false; break; } }
      if (passed) {
        wPassFiles[c] = r + 1;
        const a = 7 - r; mgW += _evPassMG[a]; egW += _evPassEG[a] + (r > 0 && !board[sq - 8] ? a * 4 : 0);
        if (phase <= 10 && wk >= 0 && bk >= 0) egW += Math.min(20, _sqCheb(bk, sq) * 3) - Math.min(16, _sqCheb(wk, sq) * 2);
      }
      if (r < 7) { const l = c > 0 ? board[sq + 7] : null, rt = c < 7 ? board[sq + 9] : null; if ((l && l.c === 'w' && l.t === 'p') || (rt && rt.c === 'w' && rt.t === 'p')) { mgW += 6; egW += 10; } }
    }
    for (let i = 0; i < bPc; i++) {
      const sq = _evBP[i], r = sq >> 3, c = sq & 7; if (r === 1) bOn7th = true;
      let passed = true; for (let j = 0; j < wPc; j++) { const o = _evWP[j]; if ((o >> 3) > r && Math.abs((o & 7) - c) <= 1) { passed = false; break; } }
      if (passed) {
        bPassFiles[c] = r + 1;
        const a = r; mgW -= _evPassMG[a]; egW -= _evPassEG[a] + (r < 7 && !board[sq + 8] ? a * 4 : 0);
        if (phase <= 10 && wk >= 0 && bk >= 0) egW -= Math.min(20, _sqCheb(wk, sq) * 3) - Math.min(16, _sqCheb(bk, sq) * 2);
      }
      if (r > 0) { const l = c > 0 ? board[sq - 9] : null, rt = c < 7 ? board[sq - 7] : null; if ((l && l.c === 'b' && l.t === 'p') || (rt && rt.c === 'b' && rt.t === 'p')) { mgW -= 6; egW -= 10; } }
    }

    // Knight outposts (ranks 4-6, pawn-supported, safe from enemy pawns)
    if (wn || bn) {
      for (let sq = 16; sq < 48; sq++) {
        const p = board[sq]; if (!p || p.t !== 'n') continue;
        const r = sq >> 3, c = sq & 7;
        if (p.c === 'w' && r >= 2 && r <= 4) {
          const sup = (c > 0 && board[sq + 7]?.c === 'w' && board[sq + 7]?.t === 'p') || (c < 7 && board[sq + 9]?.c === 'w' && board[sq + 9]?.t === 'p');
          if (sup) { let att = false; for (let j = 0; j < bPc; j++) { const o = _evBP[j]; if ((o >> 3) < r && Math.abs((o & 7) - c) === 1) { att = true; break; } } if (!att) { mgW += 22; egW += 15; } }
        } else if (p.c === 'b' && r >= 3 && r <= 5) {
          const sup = (c > 0 && board[sq - 9]?.c === 'b' && board[sq - 9]?.t === 'p') || (c < 7 && board[sq - 7]?.c === 'b' && board[sq - 7]?.t === 'p');
          if (sup) { let att = false; for (let j = 0; j < wPc; j++) { const o = _evWP[j]; if ((o >> 3) > r && Math.abs((o & 7) - c) === 1) { att = true; break; } } if (!att) { mgW -= 22; egW -= 15; } }
        }
      }
    }

    // Rooks: open/semi-open files, 7th rank, Tarrasch Rule (behind passed pawns), connected rooks
    for (let i = 0; i < wRc; i++) {
      const sq = _evWR[i], r = sq >> 3, c = sq & 7;
      if (!_evWPf[c]) { mgW += _evBPf[c] ? 12 : 22; egW += _evBPf[c] ? 6 : 12; }
      if (r === 1 && ((bk >> 3) === 0 || bOn7th)) { mgW += 18; egW += 28; }
      if (wPassFiles[c] && r > wPassFiles[c] - 1) egW += 22;
      if (bPassFiles[c] && r < bPassFiles[c] - 1) egW += 16;
    }
    if (wRc === 2 && ((_evWR[0] >> 3) === (_evWR[1] >> 3) || (_evWR[0] & 7) === (_evWR[1] & 7))) {
      const a = _evWR[0], b = _evWR[1], step = (a >> 3) === (b >> 3) ? (b > a ? 1 : -1) : (b > a ? 8 : -8);
      let clear = true; for (let k = a + step; k !== b; k += step) { if (board[k]) { clear = false; break; } }
      if (clear) { mgW += 14; egW += 10; }
    }
    for (let i = 0; i < bRc; i++) {
      const sq = _evBR[i], r = sq >> 3, c = sq & 7;
      if (!_evBPf[c]) { mgW -= _evWPf[c] ? 12 : 22; egW -= _evWPf[c] ? 6 : 12; }
      if (r === 6 && ((wk >> 3) === 7 || wOn2nd)) { mgW -= 18; egW -= 28; }
      if (bPassFiles[c] && r < bPassFiles[c] - 1) egW -= 22;
      if (wPassFiles[c] && r > wPassFiles[c] - 1) egW -= 16;
    }
    if (bRc === 2 && ((_evBR[0] >> 3) === (_evBR[1] >> 3) || (_evBR[0] & 7) === (_evBR[1] & 7))) {
      const a = _evBR[0], b = _evBR[1], step = (a >> 3) === (b >> 3) ? (b > a ? 1 : -1) : (b > a ? 8 : -8);
      let clear = true; for (let k = a + step; k !== b; k += step) { if (board[k]) { clear = false; break; } }
      if (clear) { mgW -= 14; egW -= 10; }
    }

    if (wk >= 0 && (wk >> 3) >= 6) { for (let df = -1; df <= 1; df++) { const f = (wk & 7) + df; if (f < 0 || f > 7) continue; const p1 = board[48 + f], p2 = board[40 + f]; if (p1 && p1.c === 'w' && p1.t === 'p') mgW += 12; else if (p2 && p2.c === 'w' && p2.t === 'p') mgW += 6; else if (!_evWPf[f]) mgW -= _evBPf[f] ? 12 : 22; } }
    if (bk >= 0 && (bk >> 3) <= 1) { for (let df = -1; df <= 1; df++) { const f = (bk & 7) + df; if (f < 0 || f > 7) continue; const p1 = board[8 + f], p2 = board[16 + f]; if (p1 && p1.c === 'b' && p1.t === 'p') mgW -= 12; else if (p2 && p2.c === 'b' && p2.t === 'p') mgW -= 6; else if (!_evBPf[f]) mgW += _evWPf[f] ? 12 : 22; } }
    if (phase >= 18) { if (wQMoved && wMinorsHome >= 3) mgW -= 18; if (bQMoved && bMinorsHome >= 3) mgW += 18; if (st.castling.wK || st.castling.wQ) mgW += 12; if (st.castling.bK || st.castling.bQ) mgW -= 12; }
    const pC = Math.min(24, phase);
    if (pC <= 6 && wk >= 0 && bk >= 0 && Math.abs(wm - bm) >= 400) {
      const dist = _sqManh(wk, bk);
      if (wm > bm) egW += _centerDist(bk) * 14 + (14 - dist) * 5;
      else egW -= _centerDist(wk) * 14 + (14 - dist) * 5;
    }
    const scoreW = ((mgW * pC + egW * (24 - pC)) / 24) | 0;
    return (st.turn === 'w' ? scoreW : -scoreW) + 10;
  }

  const _emptyHist = new Int32Array(4096);
  const chessCreateSearchCtx = (timeMs, contempt = 0) => ({ deadline: performance.now() + Math.max(20, timeMs || 250), nodes: 0, aborted: false, contempt, killers: Array.from({ length: 64 }, () => [0, 0]), history: [new Int32Array(4096), new Int32Array(4096)], counterMoves: new Uint16Array(4096), repStack: [] });
  function chessScoreMove(st, m, ttPacked, cmPacked, killers, histArr) {
    const packed = chessPackMove(m);
    if (packed === ttPacked) return 2000000;
    if (m.promo) return 1500000 + (CHESS_PIECE_VAL[m.promo] || 0) + (m.cap ? 500 : 0);
    if (m.cap) {
      const vic = m.ep ? 100 : (CHESS_PIECE_VAL[st.board[m.to]?.t || 'p'] || 0), att = CHESS_PIECE_VAL[st.board[m.from]?.t || 'p'] || 0;
      if (vic >= att) return 1000000 + vic * 10 - att;
      const see = chessSEE(st, m); return see >= 0 ? 900000 + see + vic : -200000 + see;
    }
    if (packed === killers[0]) return 500000; if (packed === killers[1]) return 480000;
    if (cmPacked && packed === cmPacked) return 460000;
    if (m.castle) return 200000;
    return histArr[(m.from << 6) | m.to];
  }
  function chessOrderMovesCtx(st, moves, ttPacked, cmPacked, ply, ctx) {
    if (moves.length <= 1) return moves;
    const killers = (ctx && ctx.killers[ply]) || [0, 0], histArr = (ctx && ctx.history[st.turn === 'w' ? 0 : 1]) || _emptyHist;
    const scores = new Int32Array(moves.length);
    for (let i = 0; i < moves.length; i++) scores[i] = chessScoreMove(st, moves[i], ttPacked, cmPacked, killers, histArr);
    const idxs = moves.map((_, i) => i); idxs.sort((a, b) => scores[b] - scores[a]); return idxs.map((i) => moves[i]);
  }
  function chessOrderMoves(board, moves) {
    return moves.sort((a, b) => {
      const sa = (a.cap ? 10 * (CHESS_PIECE_VAL[board[a.to]?.t || 'p'] || 0) - (CHESS_PIECE_VAL[board[a.from]?.t || 'p'] || 0) + 1000 : 0) + (a.promo ? (CHESS_PIECE_VAL[a.promo] || 0) + 900 : 0) + (a.castle ? 60 : 0);
      const sb = (b.cap ? 10 * (CHESS_PIECE_VAL[board[b.to]?.t || 'p'] || 0) - (CHESS_PIECE_VAL[board[b.from]?.t || 'p'] || 0) + 1000 : 0) + (b.promo ? (CHESS_PIECE_VAL[b.promo] || 0) + 900 : 0) + (b.castle ? 60 : 0);
      return sb - sa;
    });
  }
  function chessFindMateInOne(st) {
    const us = st.turn, them = us === 'w' ? 'b' : 'w', legal = chessLegalMoves(st);
    for (let i = 0; i < legal.length; i++) { const m = legal[i], u = chessMakeInPlace(st, m); const mate = chessIsAttacked(st.board, st.kingSq[them], us) && !chessLegalMoves(st).length; chessUnmakeInPlace(st, u); if (mate) return m; }
    return null;
  }
  function chessIsRepetition(st, ctx) {
    const hi = st.hashHi >>> 0, lo = st.hashLo >>> 0, stack = ctx.repStack;
    for (let i = stack.length - 4; i >= 0; i -= 2) { if (stack[i] === hi && stack[i + 1] === lo) return true; if ((stack.length - 2 - i) >= st.halfmove * 2) break; }
    return false;
  }
  function chessQuiesce(st, alpha, beta, ply, qDepth, ctx) {
    if ((++ctx.nodes & 1023) === 0 && performance.now() > ctx.deadline) { ctx.aborted = true; return 0; }
    if (ctx.aborted) return 0;
    const us = st.turn, them = us === 'w' ? 'b' : 'w', inCheck = chessIsAttacked(st.board, st.kingSq[us], them);
    let standPat = -CHESS_MATE;
    if (!inCheck) { standPat = chessEvaluate(st); if (standPat >= beta) return beta; if (standPat > alpha) alpha = standPat; if (qDepth <= 0) return alpha; }
    else if (ply >= 56) return chessEvaluate(st);
    const moves = chessOrderMovesCtx(st, chessLegalMoves(st, !inCheck), 0, 0, ply, ctx);
    if (inCheck && !moves.length) return -CHESS_MATE + ply;
    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      if (!inCheck && !m.promo) { const vic = m.ep ? 100 : (CHESS_PIECE_VAL[st.board[m.to]?.t || 'p'] || 0); if (standPat + vic + 200 < alpha || chessSEE(st, m) < 0) continue; }
      const u = chessMakeInPlace(st, m), score = -chessQuiesce(st, -beta, -alpha, ply + 1, qDepth - 1, ctx); chessUnmakeInPlace(st, u);
      if (ctx.aborted) return 0; if (score >= beta) return beta; if (score > alpha) alpha = score;
    }
    return alpha;
  }
  const chessScoreToTT = (s, ply) => (s > CHESS_MATE_BOUND ? s + ply : s < -CHESS_MATE_BOUND ? s - ply : s);
  const chessScoreFromTT = (s, ply) => (s > CHESS_MATE_BOUND ? s - ply : s < -CHESS_MATE_BOUND ? s + ply : s);
  function chessAlphaBeta(st, depth, ply, alpha, beta, useQuiesce, ctx, allowNull = true, prevKey = -1) {
    if ((++ctx.nodes & 1023) === 0 && performance.now() > ctx.deadline) { ctx.aborted = true; return 0; }
    if (ctx.aborted) return 0;
    if (ply > 0) { if (st.halfmove >= 100 || chessIsRepetition(st, ctx)) return (ply & 1) ? ctx.contempt : -ctx.contempt; if (chessInsufficient(st.board)) return 0; }
    const us = st.turn, them = us === 'w' ? 'b' : 'w', inCheck = chessIsAttacked(st.board, st.kingSq[us], them);
    if (inCheck && ply < 40) depth++;
    if (depth <= 0) return useQuiesce ? chessQuiesce(st, alpha, beta, ply, 6, ctx) : chessEvaluate(st);
    const origAlpha = alpha, isPV = (beta - alpha) > 1, hi = st.hashHi >>> 0, lo = st.hashLo >>> 0, ttIdx = chessTT.probe(hi, lo);
    let ttMove = 0;
    if (ttIdx >= 0) {
      ttMove = chessTT.move[ttIdx];
      if (!isPV && ply > 0 && chessTT.depth[ttIdx] >= depth) {
        const ts = chessScoreFromTT(chessTT.score[ttIdx], ply), flag = chessTT.flag[ttIdx];
        if (flag === CHESS_TT_EXACT || (flag === CHESS_TT_LOWER && ts >= beta) || (flag === CHESS_TT_UPPER && ts <= alpha)) return ts;
      }
    }
    let staticEval = 0, staticEvalValid = false;
    if (!inCheck && !isPV && ply > 0 && Math.abs(beta) < CHESS_MATE_BOUND) {
      staticEval = chessEvaluate(st); staticEvalValid = true;
      if (depth <= 2 && staticEval - 95 * depth >= beta) return staticEval;
      if (allowNull && depth >= 3 && staticEval >= beta && chessHasNonPawnMaterial(st, us)) {
        const R = depth >= 6 ? 3 : 2, nu = chessMakeNullMove(st); ctx.repStack.push(st.hashHi >>> 0, st.hashLo >>> 0);
        const ns = -chessAlphaBeta(st, depth - 1 - R, ply + 1, -beta, -beta + 1, useQuiesce, ctx, false, -1);
        ctx.repStack.pop(); ctx.repStack.pop(); chessUnmakeNullMove(st, nu);
        if (ctx.aborted) return 0; if (ns >= beta && ns < CHESS_MATE_BOUND) return beta;
      }
    }
    const legal = chessLegalMoves(st); if (!legal.length) return inCheck ? (-CHESS_MATE + ply) : 0;
    const cmMove = prevKey >= 0 ? ctx.counterMoves[prevKey] : 0;
    const ordered = chessOrderMovesCtx(st, legal, ttMove, cmMove, ply, ctx);
    let bestScore = -CHESS_MATE - 1, bestPacked = 0; const histIdx = us === 'w' ? 0 : 1;
    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i], packed = chessPackMove(m), isQuiet = !m.cap && !m.promo, curKey = (m.from << 6) | m.to;
      const u = chessMakeInPlace(st, m); ctx.repStack.push(st.hashHi >>> 0, st.hashLo >>> 0);
      const placed = st.board[m.to];
      const ext = (placed && placed.t === 'p' && (us === 'w' ? (m.to >> 3) === 1 : (m.to >> 3) === 6) && ply < 40) ? 1 : 0;
      const givesCheck = chessIsAttacked(st.board, st.kingSq[them], us);
      // Depth-1 futility pruning on clearly hopeless quiet moves
      if (i > 0 && depth === 1 && !inCheck && !isPV && !givesCheck && !ext && isQuiet && staticEvalValid && Math.abs(alpha) < CHESS_MATE_BOUND && staticEval + 180 <= alpha) {
        ctx.repStack.pop(); ctx.repStack.pop(); chessUnmakeInPlace(st, u);
        continue;
      }
      let score;
      if (i === 0) score = -chessAlphaBeta(st, depth - 1 + ext, ply + 1, -beta, -alpha, useQuiesce, ctx, true, curKey);
      else {
        let red = (depth >= 3 && i >= 3 && isQuiet && !inCheck && !givesCheck && !ext && packed !== ctx.killers[ply][0] && packed !== ctx.killers[ply][1] && packed !== cmMove) ? ((i >= 10 && depth >= 5) ? 2 : 1) : 0;
        score = -chessAlphaBeta(st, depth - 1 - red + ext, ply + 1, -alpha - 1, -alpha, useQuiesce, ctx, true, curKey);
        if (red > 0 && score > alpha && !ctx.aborted) score = -chessAlphaBeta(st, depth - 1 + ext, ply + 1, -alpha - 1, -alpha, useQuiesce, ctx, true, curKey);
        if (score > alpha && score < beta && !ctx.aborted) score = -chessAlphaBeta(st, depth - 1 + ext, ply + 1, -beta, -alpha, useQuiesce, ctx, true, curKey);
      }
      ctx.repStack.pop(); ctx.repStack.pop(); chessUnmakeInPlace(st, u);
      if (ctx.aborted) return 0;
      if (score > bestScore) {
        bestScore = score; bestPacked = packed;
        if (score > alpha) {
          alpha = score;
          if (alpha >= beta) {
            if (isQuiet) {
              if (ctx.killers[ply][0] !== packed) { ctx.killers[ply][1] = ctx.killers[ply][0]; ctx.killers[ply][0] = packed; }
              if (prevKey >= 0) ctx.counterMoves[prevKey] = packed;
              ctx.history[histIdx][curKey] = Math.min(300000, ctx.history[histIdx][curKey] + depth * depth);
            }
            break;
          }
        }
      }
    }
    chessTT.store(hi, lo, depth, bestScore <= origAlpha ? CHESS_TT_UPPER : bestScore >= beta ? CHESS_TT_LOWER : CHESS_TT_EXACT, chessScoreToTT(bestScore, ply), bestPacked);
    return bestScore;
  }
  function chessExtractPV(st, maxLen = 6) {
    const work = chessCloneState(st), seen = new Set(), pv = [];
    for (let i = 0; i < maxLen; i++) {
      const key = `${work.hashHi}:${work.hashLo}`; if (seen.has(key)) break; seen.add(key);
      const idx = chessTT.probe(work.hashHi >>> 0, work.hashLo >>> 0); if (idx < 0 || !chessTT.move[idx]) break;
      const pk = chessTT.move[idx], from = pk & 63, to = (pk >> 6) & 63, promo = CHESS_PROMO_DECODE[(pk >> 12) & 7];
      const legal = chessLegalMoves(work), mv = legal.find((m) => m.from === from && m.to === to && (m.promo || null) === (promo || null)); if (!mv) break;
      const before = chessCloneState(work); chessMakeInPlace(work, mv);
      pv.push({ from: mv.from, to: mv.to, promo: mv.promo || null, san: chessMoveSAN(before, mv, legal, work) });
    }
    return pv;
  }
  function chessSeedRepStack(st, historyStates = null) {
    const stack = [];
    if (historyStates?.length) {
      for (let i = 0; i < historyStates.length; i++) {
        const hs = historyStates[i]; if (hs.hashHi == null) chessComputeHash(hs);
        if (i === historyStates.length - 1 && (hs.hashHi >>> 0) === (st.hashHi >>> 0) && (hs.hashLo >>> 0) === (st.hashLo >>> 0)) continue;
        stack.push(hs.hashHi >>> 0, hs.hashLo >>> 0);
      }
    }
    stack.push(st.hashHi >>> 0, st.hashLo >>> 0); return stack;
  }
  function chessSearchRootDepth(work, ordered, d, multiPV, useQuiesce, ctx, lastScore) {
    const scored = []; let alpha = -CHESS_MATE - 1;
    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i], curKey = (m.from << 6) | m.to, u = chessMakeInPlace(work, m);
      ctx.repStack.push(work.hashHi >>> 0, work.hashLo >>> 0);
      let score;
      if (i === 0 && multiPV === 1 && d >= 4 && Math.abs(lastScore) < CHESS_MATE_BOUND) {
        let delta = 45, lo = lastScore - delta, hi = lastScore + delta;
        while (true) {
          score = -chessAlphaBeta(work, d - 1, 1, -hi, -lo, useQuiesce, ctx, true, curKey);
          if (ctx.aborted) break;
          if (score <= lo && delta <= 400) { delta *= 2; lo = Math.max(-CHESS_MATE - 1, lastScore - delta); continue; }
          if (score >= hi && delta <= 400) { delta *= 2; hi = Math.min(CHESS_MATE + 1, lastScore + delta); continue; }
          if (score <= lo || score >= hi) score = -chessAlphaBeta(work, d - 1, 1, -CHESS_MATE - 1, CHESS_MATE + 1, useQuiesce, ctx, true, curKey);
          break;
        }
      } else if (i < multiPV || d <= 1) {
        score = -chessAlphaBeta(work, d - 1, 1, -CHESS_MATE - 1, CHESS_MATE + 1, useQuiesce, ctx, true, curKey);
      } else if (multiPV === 1) {
        score = -chessAlphaBeta(work, d - 1, 1, -alpha - 1, -alpha, useQuiesce, ctx, true, curKey);
        if (score > alpha && !ctx.aborted) score = -chessAlphaBeta(work, d - 1, 1, -CHESS_MATE - 1, -alpha, useQuiesce, ctx, true, curKey);
      } else {
        const bound = scored.length >= multiPV ? scored[multiPV - 1].score : alpha;
        score = -chessAlphaBeta(work, d - 1, 1, -bound - 1, -bound, useQuiesce, ctx, true, curKey);
        if (score > bound && !ctx.aborted) score = -chessAlphaBeta(work, d - 1, 1, -CHESS_MATE - 1, -bound, useQuiesce, ctx, true, curKey);
      }
      ctx.repStack.pop(); ctx.repStack.pop(); chessUnmakeInPlace(work, u);
      if (ctx.aborted) return null;
      scored.push({ move: m, score });
      if (score > alpha) { alpha = score; if (multiPV > 1 && scored.length > 1) scored.sort((a, b) => b.score - a.score); }
      else if (multiPV > 1 && scored.length >= multiPV && score > scored[multiPV - 1].score) scored.sort((a, b) => b.score - a.score);
    }
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }
  function chessBuildAnalyzeResult(st, legal, work, lastComplete, multiPV, lastDepth, nodes) {
    const pvLine = lastComplete.length ? chessExtractPV(work, 6) : [];
    const results = lastComplete.map((x, idx) => {
      if (idx === 0) return { move: x.move, score: x.score, pv: pvLine };
      if (idx >= multiPV) return { move: x.move, score: x.score, pv: [] };
      const tmp = chessCloneState(st); chessMakeInPlace(tmp, x.move);
      const u = chessMakeInPlace(work, x.move), tail = chessExtractPV(work, 5); chessUnmakeInPlace(work, u);
      return { move: x.move, score: x.score, pv: [{ from: x.move.from, to: x.move.to, promo: x.move.promo || null, san: chessMoveSAN(st, x.move, legal, tmp) }, ...tail] };
    });
    return { best: results[0] || null, moves: results, depth: lastDepth, nodes };
  }
  function chessAnalyzePosition(st, opts = {}) {
    const legal = chessLegalMoves(st); if (!legal.length) return { best: null, moves: [], depth: 0, nodes: 0 };
    const work = chessCloneState(st), maxDepth = opts.depth || 4, multiPV = Math.min(opts.multiPV || 1, legal.length), useQuiesce = opts.quiesce !== false;
    const ctx = chessCreateSearchCtx(opts.timeMs || 200, opts.contempt || 0); ctx.repStack = chessSeedRepStack(work, opts.historyStates);
    chessTT.gen = ((chessTT.gen + 1) & 255) || 1;
    let lastComplete = null, lastDepth = 0, lastScore = 0;
    const ttRoot = chessTT.probe(work.hashHi >>> 0, work.hashLo >>> 0);
    let ordered = chessOrderMovesCtx(work, legal.slice(), ttRoot >= 0 ? chessTT.move[ttRoot] : 0, 0, 0, ctx);
    for (let d = 1; d <= maxDepth; d++) {
      const scored = chessSearchRootDepth(work, ordered, d, multiPV, useQuiesce, ctx, lastScore);
      if (!scored) break;
      lastComplete = scored; lastDepth = d; lastScore = scored[0].score; ordered = scored.map((x) => x.move);
      chessTT.store(work.hashHi >>> 0, work.hashLo >>> 0, d, CHESS_TT_EXACT, chessScoreToTT(lastScore, 0), chessPackMove(scored[0].move));
      if (multiPV === 1 && (lastScore === CHESS_MATE - 1 || (lastScore > CHESS_MATE_BOUND && d >= 2))) break;
      if (performance.now() > ctx.deadline) break;
    }
    if (!lastComplete) lastComplete = ordered.map((m) => ({ move: m, score: 0 }));
    return chessBuildAnalyzeResult(st, legal, work, lastComplete, multiPV, lastDepth, ctx.nodes);
  }
  function chessAnalyzePositionAsync(st, opts, onProgress, onDone) {
    const legal = chessLegalMoves(st);
    if (!legal.length) { onDone({ best: null, moves: [], depth: 0, nodes: 0 }); return; }
    const work = chessCloneState(st), maxDepth = opts.depth || 12, multiPV = Math.min(opts.multiPV || 1, legal.length), useQuiesce = opts.quiesce !== false;
    const ctx = chessCreateSearchCtx(opts.timeMs || 1500, opts.contempt || 0); ctx.repStack = chessSeedRepStack(work, opts.historyStates);
    chessTT.gen = ((chessTT.gen + 1) & 255) || 1;
    let lastComplete = null, lastDepth = 0, lastScore = 0;
    const ttRoot = chessTT.probe(work.hashHi >>> 0, work.hashLo >>> 0);
    let ordered = chessOrderMovesCtx(work, legal.slice(), ttRoot >= 0 ? chessTT.move[ttRoot] : 0, 0, 0, ctx);
    const runDepth = (d) => {
      if (opts.isCancelled?.()) return;
      const scored = chessSearchRootDepth(work, ordered, d, multiPV, useQuiesce, ctx, lastScore);
      if (opts.isCancelled?.()) return;
      if (scored) {
        lastComplete = scored; lastDepth = d; lastScore = scored[0].score; ordered = scored.map((x) => x.move);
        chessTT.store(work.hashHi >>> 0, work.hashLo >>> 0, d, CHESS_TT_EXACT, chessScoreToTT(lastScore, 0), chessPackMove(scored[0].move));
        if (onProgress) onProgress(d);
      }
      const done = !scored || ctx.aborted || d >= maxDepth || performance.now() > ctx.deadline || (multiPV === 1 && (lastScore === CHESS_MATE - 1 || (lastScore > CHESS_MATE_BOUND && d >= 2)));
      if (done) {
        if (!lastComplete) lastComplete = ordered.map((m) => ({ move: m, score: 0 }));
        onDone(chessBuildAnalyzeResult(st, legal, work, lastComplete, multiPV, lastDepth, ctx.nodes));
      } else {
        setTimeout(() => runDepth(d + 1), 0);
      }
    };
    setTimeout(() => runDepth(1), 0);
  }
  function chessChooseBotMove(st, cfg, historyStates = null) {
    const legal = chessLegalMoves(st); if (!legal.length) return null; if (legal.length === 1) return legal[0];
    const bookMv = chessPickBookMove(st, cfg); if (bookMv) return bookMv;
    const res = chessAnalyzePosition(st, { depth: cfg.depth || 4, timeMs: cfg.timeMs || 260, multiPV: Math.max(1, Math.min(legal.length, cfg.topPool || 1)), quiesce: cfg.quiesce !== false, contempt: cfg.contempt || 0, historyStates });
    const scored = res.moves; if (!scored?.length) return legal[0];
    if (cfg.blunderPct && Math.random() < cfg.blunderPct) {
      const safe = scored.filter((x) => x.score > -CHESS_MATE_BOUND), src = safe.length >= 2 ? safe : scored;
      if ((cfg.elo || 0) <= 500 && src.length > 2 && Math.random() < 0.55) { const half = src.slice(Math.min(1, src.length - 1), Math.min(src.length, 10)); return half[Math.floor(Math.random() * half.length)].move; }
      const pool = src.slice(0, Math.min(src.length, cfg.topPool || 4)); return pool[Math.floor(Math.random() * pool.length)].move;
    }
    if (cfg.noise) { const close = scored.filter((x) => scored[0].score - x.score <= cfg.noise); if (close.length > 1) return close[Math.floor(Math.random() * close.length)].move; }
    return scored[0].move;
  }
  const CHESS_REVIEW_LABELS = ['Brilliant', 'Great', 'Best', 'Excellent', 'Good', 'Book', 'Forced', 'Inaccuracy', 'Mistake', 'Miss', 'Blunder'];
  const chessCpToWinPct = (s) => s >= CHESS_MATE_BOUND ? 100 : s <= -CHESS_MATE_BOUND ? 0 : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamp(s, -2500, 2500))) - 1);
  const chessMoveAccuracyFromWinLoss = (wl) => Math.round(clamp(103.1668 * Math.exp(-0.04354 * Math.max(0, wl)) - 3.1669, 0, 100));
  const chessEstimatePerfElo = (acc, acpl) => {
    if (acc >= 98 && acpl <= 10) return 2600;
    const fromAcc = 150 + Math.pow(clamp(acc, 0, 100) / 100, 2.5) * 2400;
    const fromCp = 2550 - Math.min(2150, Math.sqrt(Math.max(0, acpl)) * 118);
    return Math.round(clamp(Math.min(fromAcc, fromCp + 350) * 0.45 + fromCp * 0.55, 250, 2700) / 25) * 25;
  };
  const chessMateDistance = (s) => s >= CHESS_MATE_BOUND ? Math.max(1, Math.ceil((CHESS_MATE - s) / 2)) : s <= -CHESS_MATE_BOUND ? -Math.max(1, Math.ceil((CHESS_MATE + s) / 2)) : 0;
  const chessReviewEvalText = (s) => { const md = chessMateDistance(s); if (md > 0) return `M${md}`; if (md < 0) return `−M${-md}`; const p = s / 100; return `${p >= 0 ? '+' : ''}${p.toFixed(1)}`; };
  const chessSquareNamePiece = (t) => ({ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' })[t] || 'piece';
  const chessReviewIcon = (l) => ({ Brilliant: '!!', Great: '!', Best: '★', Excellent: '✓', Good: '·', Book: '📖', Forced: '→', Inaccuracy: '?!', Mistake: '?', Miss: '×', Blunder: '??' })[l] || '·';
  function chessReviewMoveSan(st, move, legal) { const after = chessCloneState(st); chessMakeInPlace(after, move); return chessMoveSAN(st, move, legal, after); }
  function chessDetectFork(stateAfter, sq, color) {
    const piece = stateAfter.board[sq]; if (!piece || piece.c !== color) return [];
    const opp = color === 'w' ? 'b' : 'w', r = sq >> 3, c = sq & 7, hit = [];
    const check = (tr, tc) => {
      if (tr < 0 || tr >= 8 || tc < 0 || tc >= 8) return;
      const tsq = tr * 8 + tc, tp = stateAfter.board[tsq]; if (!tp || tp.c !== opp) return;
      if (tp.t === 'k' || tp.t === 'q' || tp.t === 'r' || (CHESS_PIECE_VAL[tp.t] || 0) > (CHESS_PIECE_VAL[piece.t] || 0) || (tp.t !== 'p' && !chessIsAttacked(stateAfter.board, tsq, opp))) hit.push({ sq: tsq, t: tp.t });
    };
    if (piece.t === 'n') { for (const [dr, dc] of CHESS_KNIGHT_DIRS) check(r + dr, c + dc); }
    else if (piece.t === 'p') { const d = color === 'w' ? -1 : 1; check(r + d, c - 1); check(r + d, c + 1); }
    else { const dirs = piece.t === 'b' ? CHESS_BISHOP_DIRS : piece.t === 'r' ? CHESS_ROOK_DIRS : CHESS_KING_DIRS; for (const [dr, dc] of dirs) { let nr = r + dr, nc = c + dc; while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) { const tp = stateAfter.board[nr * 8 + nc]; if (tp) { if (tp.c === opp) check(nr, nc); break; } nr += dr; nc += dc; } } }
    return hit.length >= 2 ? hit : [];
  }
  function chessFindHangingAfter(stateAfter, color) {
    const worst = { sq: -1, t: null, loss: 0, bySan: '' }, legalOpp = chessLegalMoves(stateAfter, true); let fullLegal = null;
    for (let i = 0; i < legalOpp.length; i++) {
      const m = legalOpp[i], victim = m.ep ? 'p' : stateAfter.board[m.to]?.t; if (!victim || victim === 'p') continue;
      const gain = chessSEE(stateAfter, m);
      if (gain >= 220 && gain > worst.loss) { if (!fullLegal) fullLegal = chessLegalMoves(stateAfter); worst.sq = m.to; worst.t = victim; worst.loss = gain; worst.bySan = chessReviewMoveSan(stateAfter, m, fullLegal); }
    }
    return worst.sq >= 0 ? worst : null;
  }
  function chessIsTrueSacrifice(before, played, after, winLoss, winAfter, isForcedRecap) {
    if (isForcedRecap || winAfter < 42 || winLoss > 2.2) return null;
    const moving = before.board[played.from]; if (!moving || moving.t === 'p' || moving.t === 'k') return null;
    const replies = chessLegalMoves(after); if (!replies.length) return null;
    const oppTakes = replies.filter((m) => m.to === played.to);
    if (oppTakes.length) { const capVal = played.ep ? 100 : (CHESS_PIECE_VAL[before.board[played.to]?.t] || 0); if (Math.max(...oppTakes.map((m) => chessSEE(after, m))) - capVal >= 180) return { kind: 'direct', piece: moving.t, sq: played.to }; }
    const h = chessFindHangingAfter(after, moving.c);
    return h && h.loss >= 260 ? { kind: 'counter', piece: h.t, sq: h.sq, bySan: h.bySan } : null;
  }
  function chessBuildCoachCommentary(ctx) {
    const { label, color, san, bestSan, beforeState, afterState, played, best, scoreAfter, winLoss, bestGapWin, mateBefore, mateAfter, openingName, openingEco, sacInfo } = ctx;
    const opp = color === 'w' ? 'b' : 'w';
    if (label === 'Forced') return `Only legal move — ${san} is forced here.`;
    if (label === 'Book') return `Book move in the ${openingEco ? `${openingName} [${openingEco}]` : openingName}. Keep developing smoothly and fighting for the center.`;
    if (!chessLegalMoves(afterState).length && chessIsAttacked(afterState.board, afterState.kingSq[opp], color)) return `Checkmate! ${san} ends the game.`;
    if (mateAfter > 0 && label === 'Best') return `Forced mate in ${mateAfter}! ${san} keeps up a decisive attack.`;
    if (mateAfter < 0) return mateBefore < 0 ? `Still facing mate in ${-mateAfter}; ${bestSan} held out longer.` : `Allows a forced checkmate in ${-mateAfter}! ${bestSan} kept the king alive.`;
    if (mateBefore > 0 && mateAfter <= 0) return `Missed a forced mate in ${mateBefore} with ${bestSan}!`;
    if (label === 'Brilliant') return sacInfo?.kind === 'counter' ? `Brilliant counter-attack! ${san} ignores the hanging ${chessSquareNamePiece(sacInfo.piece)} on ${chessSqName(sacInfo.sq)} to seize control.` : `Brilliant ${chessSquareNamePiece(sacInfo?.piece || beforeState.board[played.from]?.t)} sacrifice! ${san} gives up material to keep a crushing position.`;
    if (label === 'Great') return `Great find! ${san} was the only move keeping your advantage (next best lost ${Math.round(bestGapWin)}% win chance).`;
    if (label === 'Best' || label === 'Excellent') {
      const fk = chessDetectFork(afterState, played.to, color); if (fk.length >= 2) return `${san} is a strong fork attacking the ${fk.slice(0, 2).map((x) => chessSquareNamePiece(x.t)).join(' and ')}!`;
      if (played.castle) return `${san} tucks your king away safely and connects the rooks.`;
      if (played.promo) return `Promotes a pawn into a ${chessSquareNamePiece(played.promo)}!`;
      if (played.cap && chessSEE(beforeState, played) >= 250) return `Sharp capture! ${san} wins clean material.`;
      if (label === 'Best') return scoreAfter <= -250 ? `Top defensive choice — ${san} puts up the best resistance here.` : `Top engine choice — ${san} keeps maximum pressure in this position.`;
      return `Strong move. ${san} keeps almost the exact same evaluation as ${bestSan}.`;
    }
    if (label === 'Miss' || label === 'Blunder' || label === 'Mistake' || label === 'Inaccuracy') {
      const hanging = chessFindHangingAfter(afterState, color), bAfter = chessCloneState(beforeState); chessMakeInPlace(bAfter, best);
      const bFork = chessDetectFork(bAfter, best.to, color);
      if (bFork.length >= 2) return `${label === 'Miss' ? 'You missed' : 'There was'} a fork with ${bestSan}, attacking the ${bFork.slice(0, 2).map((x) => chessSquareNamePiece(x.t)).join(' and ')}!`;
      if (hanging && (label === 'Blunder' || label === 'Mistake')) return `Leaves your ${chessSquareNamePiece(hanging.t)} on ${chessSqName(hanging.sq)} vulnerable to ${hanging.bySan}. ${bestSan} was much safer.`;
      if (best.cap) { const tgt = beforeState.board[best.to]?.t || (best.ep ? 'p' : ''); if (tgt && chessSEE(beforeState, best) >= 100) return `${label === 'Miss' ? 'Missed' : 'Overlooked'} winning the ${chessSquareNamePiece(tgt)} on ${chessSqName(best.to)} with ${bestSan}.`; }
      const mp = beforeState.board[played.from];
      if (mp?.t === 'k' && !played.castle && (color === 'w' ? (beforeState.castling.wK || beforeState.castling.wQ) : (beforeState.castling.bK || beforeState.castling.bQ))) return `Moving the king gave up castling rights. ${bestSan} kept your king safer.`;
      if (best.castle) return `Castling (${bestSan}) would have secured your king and brought the rook into play.`;
      if (label === 'Miss') return `Your opponent gave you a chance, and ${bestSan} punished it best.`;
      if (label === 'Blunder') return `Big swing (−${Math.round(winLoss)}% win chance). ${bestSan} keeps things far more solid.`;
      if (label === 'Mistake') return `Gives up ground (−${Math.round(winLoss)}% win chance). Prefer ${bestSan} here.`;
      return `Slightly imprecise. ${bestSan} fights more actively for the position.`;
    }
    return `${san} is solid and keeps the game moving in the right direction.`;
  }
  /* Chess.com Audio Synthesizer */
  function playChessSound(kind) {
    if (!S.chess.sound) return;
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const tone = (type, f1, f2, dur, vol, delay = 0) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f1, now + delay);
        if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + delay + dur);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol, now + delay + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };
      if (kind === 'move') {
        tone('triangle', 220, 125, 0.065, 0.24);
      } else if (kind === 'capture') {
        tone('square', 340, 110, 0.08, 0.14);
        tone('triangle', 190, 95, 0.09, 0.22);
      } else if (kind === 'castle') {
        tone('triangle', 220, 130, 0.06, 0.22, 0);
        tone('triangle', 250, 140, 0.065, 0.22, 0.075);
      } else if (kind === 'check') {
        tone('sine', 640, 520, 0.14, 0.2);
        tone('triangle', 320, 180, 0.09, 0.18);
      } else if (kind === 'promote') {
        tone('sine', 523.25, 659.25, 0.1, 0.18, 0);
        tone('sine', 783.99, 1046.5, 0.16, 0.18, 0.07);
      } else if (kind === 'premove') {
        tone('sine', 420, 320, 0.045, 0.12);
      } else if (kind === 'lowtime') {
        tone('sine', 880, 740, 0.08, 0.12);
      } else if (kind === 'challenge') {
        tone('sine', 587.33, 587.33, 0.11, 0.16, 0);
        tone('sine', 880, 880, 0.18, 0.18, 0.11);
      } else if (kind === 'gameover') {
        tone('triangle', 523.25, 523.25, 0.12, 0.18, 0);
        tone('triangle', 659.25, 659.25, 0.12, 0.18, 0.11);
        tone('triangle', 783.99, 783.99, 0.26, 0.2, 0.22);
      }
    } catch (_) {}
  }

  /* Crisp Inline SVG Staunton Chess Pieces */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, ...kids) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, String(v));
    for (const kid of kids) if (kid) el.append(kid);
    return el;
  }

  function createChessPieceSvg(color, type) {
    const isW = color === 'w';
    const fill = isW ? '#ffffff' : '#1f1f24';
    const stroke = isW ? '#1d1d22' : '#101014';
    const inner = isW ? '#1d1d22' : '#ececef';
    const rootSvg = svgEl('svg', { viewBox: '0 0 45 45', class: 'ch-piece-svg' });

    if (type === 'p') {
      rootSvg.append(
        svgEl('path', {
          d: 'M22.5,9 C19.5,9 17.5,11.2 17.5,14 C17.5,15.6 18.2,17 19.3,17.9 C16.7,19.3 15.2,22.2 15.2,25.5 C15.2,27.9 16.3,30.1 17.9,31.5 L13.5,36.5 L31.5,36.5 L27.1,31.5 C28.7,30.1 29.8,27.9 29.8,25.5 C29.8,22.2 28.3,19.3 25.7,17.9 C26.8,17 27.5,15.6 27.5,14 C27.5,11.2 25.5,9 22.5,9 Z',
          fill, stroke, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        }),
        svgEl('rect', { x: 11.5, y: 36.5, width: 22, height: 3.5, rx: 1.5, fill, stroke, 'stroke-width': 1.5 })
      );
    } else if (type === 'r') {
      rootSvg.append(
        svgEl('path', {
          d: 'M11,10 L15,10 L15,13.5 L19.5,13.5 L19.5,10 L25.5,10 L25.5,13.5 L30,13.5 L30,10 L34,10 L34,16.5 L30.5,19.5 L30.5,31 L33.5,34.5 L33.5,39.5 L11.5,39.5 L11.5,34.5 L14.5,31 L14.5,19.5 L11,16.5 Z',
          fill, stroke, 'stroke-width': 1.6, 'stroke-linejoin': 'round',
        }),
        svgEl('path', { d: 'M14.5,19.5 L30.5,19.5 M14.5,31 L30.5,31 M12,35.5 L33,35.5', stroke: inner, 'stroke-width': 1.2, fill: 'none', opacity: isW ? 0.55 : 0.7 })
      );
    } else if (type === 'n') {
      rootSvg.append(
        svgEl('path', {
          d: 'M22,10 C19,10 15.5,11.5 13.5,15 C11.5,18.5 10.5,21.5 11,24.5 C11.4,26.8 13.5,27.5 15.5,26.5 C17.5,25.5 19,23.5 21,23 C19.5,26.5 15,29.5 14,35.5 L33,35.5 C33.5,27 32,16.5 26,12 L25,8.5 L21.5,10 Z',
          fill, stroke, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        }),
        svgEl('rect', { x: 11.5, y: 35.5, width: 23, height: 4, rx: 1.5, fill, stroke, 'stroke-width': 1.5 }),
        svgEl('circle', { cx: 16.2, cy: 16.8, r: 1.3, fill: inner })
      );
    } else if (type === 'b') {
      rootSvg.append(
        svgEl('circle', { cx: 22.5, cy: 7.5, r: 2.3, fill, stroke, 'stroke-width': 1.4 }),
        svgEl('path', {
          d: 'M22.5,10 C17,13.5 14.2,19 14.2,24.2 C14.2,27.8 16.2,30.5 18.5,31.8 L14,36 L31,36 L26.5,31.8 C28.8,30.5 30.8,27.8 30.8,24.2 C30.8,19 28,13.5 22.5,10 Z',
          fill, stroke, 'stroke-width': 1.6, 'stroke-linejoin': 'round',
        }),
        svgEl('path', { d: 'M18.5,22 L26.5,22 M22.5,18 L22.5,26', stroke: inner, 'stroke-width': 1.5, 'stroke-linecap': 'round' }),
        svgEl('rect', { x: 11.5, y: 36, width: 22, height: 3.8, rx: 1.5, fill, stroke, 'stroke-width': 1.5 })
      );
    } else if (type === 'q') {
      rootSvg.append(
        svgEl('path', {
          d: 'M9,14 L14,26 L16,12 L21,24.5 L22.5,10.5 L24,24.5 L29,12 L31,26 L36,14 L32.5,32 L12.5,32 Z',
          fill, stroke, 'stroke-width': 1.5, 'stroke-linejoin': 'round',
        }),
        svgEl('rect', { x: 11, y: 32, width: 23, height: 4, rx: 1.2, fill, stroke, 'stroke-width': 1.5 }),
        svgEl('rect', { x: 10, y: 36, width: 25, height: 3.8, rx: 1.5, fill, stroke, 'stroke-width': 1.5 }),
        ...[9, 16, 22.5, 29, 36].map((cx, i) => svgEl('circle', { cx, cy: [13, 11, 9.5, 11, 13][i], r: 1.8, fill, stroke, 'stroke-width': 1.2 }))
      );
    } else if (type === 'k') {
      rootSvg.append(
        svgEl('path', { d: 'M22.5,6.5 L22.5,13.5 M19,9.5 L26,9.5', stroke: isW ? '#1d1d22' : '#ececef', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
        svgEl('path', {
          d: 'M22.5,14 C19.5,14 17.5,16.2 17.5,18 C14,15.5 9.5,17.5 10,22.5 C10.4,26.8 14,30 16,32 L29,32 C31,30 34.6,26.8 35,22.5 C35.5,17.5 31,15.5 27.5,18 C27.5,16.2 25.5,14 22.5,14 Z',
          fill, stroke, 'stroke-width': 1.6, 'stroke-linejoin': 'round',
        }),
        svgEl('path', { d: 'M22.5,17.5 L22.5,31', stroke: inner, 'stroke-width': 1.2, opacity: 0.7 }),
        svgEl('rect', { x: 12, y: 32, width: 21, height: 4, rx: 1.2, fill, stroke, 'stroke-width': 1.5 }),
        svgEl('rect', { x: 10.5, y: 36, width: 24, height: 3.8, rx: 1.5, fill, stroke, 'stroke-width': 1.5 })
      );
    }
    return rootSvg;
  }

  /* Pure-JS MQTT 3.1.1 Over WebSocket Relay */
  const CHESS_MQTT_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081',
  ];
  const CHESS_TOPIC_PREFIX = 'danonane/chess/v1/';
  const chessTe = new TextEncoder();
  const chessTd = new TextDecoder();

  function mqttVarInt(n) {
    const out = [];
    do {
      let b = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) b |= 0x80;
      out.push(b);
    } while (n > 0);
    return out;
  }
  function mqttStr(s) {
    const b = chessTe.encode(s);
    return [(b.length >> 8) & 0xff, b.length & 0xff, ...b];
  }
  function mqttBuildConnect(clientId, willTopic, willPayload) {
    const vh = [0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, willTopic ? 0x26 : 0x02, 0x00, 30];
    const pl = [...mqttStr(clientId)];
    if (willTopic) {
      pl.push(...mqttStr(willTopic));
      const wb = chessTe.encode(willPayload || '');
      pl.push((wb.length >> 8) & 0xff, wb.length & 0xff, ...wb);
    }
    const rem = vh.length + pl.length;
    return new Uint8Array([0x10, ...mqttVarInt(rem), ...vh, ...pl]);
  }
  function mqttBuildSubscribe(pid, topics) {
    const body = [(pid >> 8) & 0xff, pid & 0xff];
    for (const t of topics) body.push(...mqttStr(t), 0x00);
    return new Uint8Array([0x82, ...mqttVarInt(body.length), ...body]);
  }
  function mqttBuildUnsubscribe(pid, topics) {
    const body = [(pid >> 8) & 0xff, pid & 0xff];
    for (const t of topics) body.push(...mqttStr(t));
    return new Uint8Array([0xa2, ...mqttVarInt(body.length), ...body]);
  }
  function mqttBuildPublish(topic, msg, retain = false) {
    const tb = chessStrBytes(topic);
    const pb = chessTe.encode(msg);
    const rem = tb.length + pb.length;
    const vi = mqttVarInt(rem);
    const out = new Uint8Array(1 + vi.length + rem);
    out[0] = 0x30 | (retain ? 0x01 : 0x00);
    out.set(vi, 1);
    out.set(tb, 1 + vi.length);
    out.set(pb, 1 + vi.length + tb.length);
    return out;
  }
  function chessStrBytes(s) {
    const b = chessTe.encode(s);
    const out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 0xff;
    out[1] = b.length & 0xff;
    out.set(b, 2);
    return out;
  }
  function mqttParseFrames(buf, onPkt) {
    let off = 0;
    while (off + 2 <= buf.length) {
      const hdr = buf[off];
      let mult = 1, remLen = 0, idx = off + 1, ok = false;
      while (idx < buf.length) {
        const enc = buf[idx++];
        remLen += (enc & 127) * mult;
        if ((enc & 128) === 0) { ok = true; break; }
        mult *= 128;
        if (mult > 128 * 128 * 128) return new Uint8Array(0);
      }
      if (!ok || idx + remLen > buf.length) break;
      const pktType = hdr >> 4;
      const body = buf.subarray(idx, idx + remLen);
      if (pktType === 3 && body.length >= 2) {
        const tLen = (body[0] << 8) | body[1];
        const topic = chessTd.decode(body.subarray(2, 2 + tLen));
        let pStart = 2 + tLen;
        if (((hdr >> 1) & 3) > 0) pStart += 2;
        onPkt({ type: 3, topic, payload: chessTd.decode(body.subarray(pStart)) });
      } else {
        onPkt({ type: pktType, body });
      }
      off = idx + remLen;
    }
    return buf.subarray(off);
  }

  /* Chess State & Multiplayer Controller */
  const chessNet = {
    id: 'dn_' + Math.random().toString(36).slice(2, 10),
    ws: null,
    status: 'offline', // 'offline' | 'connecting' | 'online' | 'error'
    brokerIdx: 0,
    brokerName: '',
    rxBuf: new Uint8Array(0),
    pktId: 1,
    pingTimer: 0,
    presenceTimer: 0,
    peers: new Map(), // id -> { id, name, status, tc, ts }
    pendingOutgoing: null, // { toId, toName, gameId, tc, hostColor, ts }
    pendingIncoming: null, // { fromId, fromName, gameId, tc, hostColor, ts, timer }
    roomCode: '',
    roomSub: '',
    gameSub: '',
  };

  const chess = {
    mode: 'bot', // 'bot' | 'online' | 'local'
    subTab: 'play', // 'play' | 'online' | 'moves'
    state: chessParseFEN(CHESS_START_FEN),
    startState: chessParseFEN(CHESS_START_FEN),
    moves: [], // { from, to, promo, san, stateAfter, capturedByW, capturedByB, isCheck }
    viewPly: 0,
    myColor: 'w',
    flipped: false,
    selectedSq: -1,
    legalFromSelected: [],
    premoveQueue: [], // [{ from, to, promo }]
    pendingPromo: null, // { from, to, isPremove }
    markedSquares: new Set(),
    arrows: [], // [{ from, to }]
    drag: null, // { from, piece, isPremove, startX, startY, active, ghost }
    rightDragFrom: -1,
    result: null, // { winner: 'w'|'b'|'draw', title, reason }
    resultDismissed: false,
    review: { open: false, busy: false, mode: 'fast', progress: 0, moves: [], selectedPly: 0, viewMode: 'after', pvIndex: 0, accuracy: { w: 0, b: 0 }, acpl: { w: 0, b: 0 }, perfElo: { w: 0, b: 0 }, counts: { w: {}, b: {} }, token: 0, exploreState: null, exploreSelected: -1, exploreLast: null, dragFrom: -1, suppressClick: false },
    clocks: { w: 180000, b: 180000, lastTick: 0, lowTimeWarned: { w: false, b: false } },
    timeControl: '3+2',
    botTimer: 0,
    botThinking: false,
    premoveTimer: 0,
    premoveFiring: false,
    online: {
      active: false,
      gameId: '',
      oppId: '',
      oppName: 'Opponent',
      seqOut: 0,
      seqIn: 0,
      drawOfferedBy: null,
      rematchOfferedBy: null,
      lastChat: '',
      flagCheckSentAt: 0,
      flagCheckDeadline: 0,
    },
    ui: null,
  };

  function chessClockEnabled() {
    return chess.mode !== 'bot' && (CHESS_TIME_CONTROLS[chess.timeControl] || CHESS_TIME_CONTROLS['3+2']).baseMs > 0;
  }

  function getChessUsername() {
    const custom = (S.chess.username || '').trim();
    if (custom) return custom.slice(0, 16);
    const survevInput = document.querySelector('#player-name-input-solo');
    const val = survevInput && survevInput.value ? survevInput.value.trim() : '';
    if (val) return val.slice(0, 16);
    return 'Player-' + chessNet.id.slice(-4).toUpperCase();
  }

  function chessSendRaw(bytes) {
    if (!chessNet.ws || chessNet.ws.readyState !== 1) return false;
    try { chessNet.ws.send(bytes); return true; } catch (_) { return false; }
  }
  function chessPublish(topic, obj, retain = false) {
    const msg = obj === '' ? '' : JSON.stringify(obj);
    return chessSendRaw(mqttBuildPublish(topic, msg, retain));
  }
  function chessSubscribe(topics) {
    const list = Array.isArray(topics) ? topics : [topics];
    return chessSendRaw(mqttBuildSubscribe(chessNet.pktId++, list));
  }
  function chessUnsubscribe(topics) {
    const list = Array.isArray(topics) ? topics : [topics];
    return chessSendRaw(mqttBuildUnsubscribe(chessNet.pktId++, list));
  }

  function chessPublishPresence(clear = false) {
    if (chessNet.status !== 'online') return;
    const topic = CHESS_TOPIC_PREFIX + 'presence/' + chessNet.id;
    if (clear) {
      chessPublish(topic, '', true);
      return;
    }
    chessPublish(topic, {
      id: chessNet.id,
      name: getChessUsername(),
      status: chess.online.active && !chess.result ? 'playing' : 'idle',
      tc: S.chess.timeControl || '3+2',
      ts: Date.now(),
    }, true);
  }

  function chessDisconnectRelay() {
    clearInterval(chessNet.pingTimer);
    clearInterval(chessNet.presenceTimer);
    if (chessNet.ws && chessNet.ws.readyState === 1) {
      chessPublishPresence(true);
      try { chessSendRaw(new Uint8Array([0xe0, 0x00])); } catch (_) {}
      try { chessNet.ws.close(); } catch (_) {}
    }
    chessNet.ws = null;
    chessNet.status = 'offline';
    chessNet.rxBuf = new Uint8Array(0);
    chessRenderOnlinePanel();
  }

  function chessConnectRelay(forceRotate = false) {
    if (chessNet.ws && (chessNet.ws.readyState === 0 || chessNet.ws.readyState === 1)) return;
    if (forceRotate) chessNet.brokerIdx = (chessNet.brokerIdx + 1) % CHESS_MQTT_BROKERS.length;
    const url = CHESS_MQTT_BROKERS[chessNet.brokerIdx];
    let hostLabel = url;
    try { hostLabel = new URL(url).hostname; } catch (_) {}
    chessNet.brokerName = hostLabel;
    chessNet.status = 'connecting';
    chessNet.rxBuf = new Uint8Array(0);
    chessRenderOnlinePanel();

    let ws;
    let connectedOnce = false;
    try {
      ws = new NativeWS(url, ['mqtt']);
      ws.binaryType = 'arraybuffer';
    } catch (_) {
      chessNet.status = 'error';
      chessRenderOnlinePanel();
      return;
    }
    chessNet.ws = ws;

    const connectTimer = setTimeout(() => {
      if (!connectedOnce && chessNet.ws === ws) {
        try { ws.close(); } catch (_) {}
      }
    }, 5000);

    ws.onopen = () => {
      if (chessNet.ws !== ws) return;
      const clientId = 'danonane_' + chessNet.id + '_' + Math.floor(Math.random() * 999);
      const willTopic = CHESS_TOPIC_PREFIX + 'presence/' + chessNet.id;
      chessSendRaw(mqttBuildConnect(clientId, willTopic, ''));
    };

    ws.onmessage = async (ev) => {
      if (chessNet.ws !== ws) return;
      let chunk;
      if (ev.data instanceof ArrayBuffer) chunk = new Uint8Array(ev.data);
      else if (ev.data instanceof Blob) chunk = new Uint8Array(await ev.data.arrayBuffer());
      else return;

      const merged = new Uint8Array(chessNet.rxBuf.length + chunk.length);
      merged.set(chessNet.rxBuf, 0);
      merged.set(chunk, chessNet.rxBuf.length);

      chessNet.rxBuf = mqttParseFrames(merged, (pkt) => {
        if (pkt.type === 2) { // CONNACK
          clearTimeout(connectTimer);
          connectedOnce = true;
          chessNet.status = 'online';
          const subs = [
            CHESS_TOPIC_PREFIX + 'presence/+',
            CHESS_TOPIC_PREFIX + 'inbox/' + chessNet.id,
          ];
          if (chessNet.roomSub) subs.push(chessNet.roomSub);
          if (chessNet.gameSub) subs.push(chessNet.gameSub);
          chessSubscribe(subs);
          chessPublishPresence(false);
          clearInterval(chessNet.pingTimer);
          chessNet.pingTimer = setInterval(() => {
            if (chessNet.status === 'online') chessSendRaw(new Uint8Array([0xc0, 0x00]));
          }, 22000);
          clearInterval(chessNet.presenceTimer);
          chessNet.presenceTimer = setInterval(() => {
            chessPrunePeers();
            chessPublishPresence(false);
          }, 15000);
          chessRenderOnlinePanel();
        } else if (pkt.type === 3) {
          handleChessMqttMessage(pkt.topic, pkt.payload);
        }
      });
    };

    ws.onerror = () => {
      clearTimeout(connectTimer);
    };

    ws.onclose = () => {
      clearTimeout(connectTimer);
      if (chessNet.ws !== ws) return;
      chessNet.ws = null;
      clearInterval(chessNet.pingTimer);
      clearInterval(chessNet.presenceTimer);
      if (!connectedOnce && chessNet.brokerIdx < CHESS_MQTT_BROKERS.length - 1) {
        chessNet.status = 'connecting';
        chessNet.brokerIdx++;
        setTimeout(() => chessConnectRelay(false), 300);
      } else {
        chessNet.status = 'error';
      }
      chessRenderOnlinePanel();
    };
  }

  function chessPrunePeers() {
    const cutoff = Date.now() - 45000;
    let changed = false;
    for (const [id, p] of chessNet.peers.entries()) {
      if (p.ts < cutoff) { chessNet.peers.delete(id); changed = true; }
    }
    if (changed) chessRenderOnlinePanel();
  }

  function handleChessMqttMessage(topic, payloadStr) {
    if (!topic.startsWith(CHESS_TOPIC_PREFIX)) return;
    const sub = topic.slice(CHESS_TOPIC_PREFIX.length);
    if (sub.startsWith('presence/')) {
      const pid = sub.slice('presence/'.length);
      if (pid === chessNet.id) return;
      if (!payloadStr) {
        chessNet.peers.delete(pid);
      } else {
        try {
          const data = JSON.parse(payloadStr);
          if (data && data.id && data.id !== chessNet.id) {
            chessNet.peers.set(data.id, { ...data, ts: Date.now() });
          }
        } catch (_) {}
      }
      chessRenderOnlinePanel();
      return;
    }

    let msg;
    try { msg = JSON.parse(payloadStr); } catch (_) { return; }
    if (!msg || typeof msg !== 'object') return;

    if (sub === 'inbox/' + chessNet.id) {
      if (msg.type === 'challenge' && msg.fromId !== chessNet.id) {
        if (chess.online.active && !chess.result) {
          chessPublish(CHESS_TOPIC_PREFIX + 'inbox/' + msg.fromId, { type: 'decline', gameId: msg.gameId, fromId: chessNet.id, reason: 'busy' });
          return;
        }
        showIncomingChessChallenge(msg);
      } else if (msg.type === 'accept' && chessNet.pendingOutgoing && chessNet.pendingOutgoing.gameId === msg.gameId) {
        const out = chessNet.pendingOutgoing;
        chessNet.pendingOutgoing = null;
        startOnlineChessMatch({
          gameId: out.gameId,
          myColor: out.hostColor,
          oppId: msg.fromId,
          oppName: msg.fromName || out.toName,
          tc: out.tc,
        });
        toast(`⚔ ${msg.fromName || 'Opponent'} accepted your challenge!`);
      } else if (msg.type === 'decline' && chessNet.pendingOutgoing && chessNet.pendingOutgoing.gameId === msg.gameId) {
        const name = chessNet.pendingOutgoing.toName;
        chessNet.pendingOutgoing = null;
        toast(msg.reason === 'busy' ? `${name} is already in a chess match` : `${name} declined your challenge`);
        chessRenderOnlinePanel();
      }
      return;
    }

    if (chessNet.roomSub && topic === chessNet.roomSub) {
      if (msg.type === 'room_join' && chessNet.roomCode && msg.guestId !== chessNet.id) {
        const hostColor = S.chess.playAs === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : S.chess.playAs;
        const gameId = 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        const tc = S.chess.timeControl || '3+2';
        chessPublish(chessNet.roomSub, {
          type: 'room_start',
          gameId,
          hostId: chessNet.id,
          hostName: getChessUsername(),
          guestId: msg.guestId,
          guestName: msg.guestName || 'Guest',
          tc,
          hostColor,
        });
        const codeUsed = chessNet.roomCode;
        leaveChessRoom();
        startOnlineChessMatch({ gameId, myColor: hostColor, oppId: msg.guestId, oppName: msg.guestName || 'Guest', tc });
        toast(`⚔ ${msg.guestName || 'Opponent'} joined code ${codeUsed}!`);
      } else if (msg.type === 'room_start' && msg.guestId === chessNet.id) {
        const myCol = msg.hostColor === 'w' ? 'b' : 'w';
        leaveChessRoom();
        startOnlineChessMatch({ gameId: msg.gameId, myColor: myCol, oppId: msg.hostId, oppName: msg.hostName || 'Host', tc: msg.tc });
        toast(`⚔ Joined ${msg.hostName || 'Host'}'s chess match!`);
      }
      return;
    }

    if (chessNet.gameSub && topic === chessNet.gameSub && msg.senderId !== chessNet.id) {
      handleOnlineGamePacket(msg);
    }
  }

  function showIncomingChessChallenge(msg) {
    clearTimeout(chessNet.pendingIncoming?.timer);
    const tcLabel = (CHESS_TIME_CONTROLS[msg.tc] || CHESS_TIME_CONTROLS['3+2']).label;
    chessNet.pendingIncoming = {
      ...msg,
      timer: setTimeout(() => {
        if (chessNet.pendingIncoming?.gameId === msg.gameId) dismissIncomingChessChallenge();
      }, 30000),
    };
    playChessSound('challenge');
    if (ui.chessInvite) {
      ui.chessInvite.replaceChildren(
        h('div', { class: 'ch-inv-head' }, h('span', {}, '♞ CHESS CHALLENGE'), h('span', { class: 'ch-inv-tc' }, tcLabel)),
        h('div', { class: 'ch-inv-msg' }, h('b', {}, msg.fromName || 'Danonane Player'), ' wants to play!'),
        h('div', { class: 'ch-inv-actions' },
          h('button', {
            class: 'btn active',
            onclick: () => acceptIncomingChessChallenge(),
          }, 'Accept'),
          h('button', {
            class: 'btn danger',
            onclick: () => declineIncomingChessChallenge(),
          }, 'Decline')
        )
      );
      ui.chessInvite.hidden = false;
    }
  }

  function dismissIncomingChessChallenge() {
    if (chessNet.pendingIncoming?.timer) clearTimeout(chessNet.pendingIncoming.timer);
    chessNet.pendingIncoming = null;
    if (ui.chessInvite) ui.chessInvite.hidden = true;
  }

  function acceptIncomingChessChallenge() {
    const inv = chessNet.pendingIncoming;
    if (!inv) return;
    dismissIncomingChessChallenge();
    if (!S.chess.unlocked) {
      S.chess.unlocked = true;
      save();
      if (ui.tabBtns.chess) ui.tabBtns.chess.hidden = false;
    }
    chessPublish(CHESS_TOPIC_PREFIX + 'inbox/' + inv.fromId, {
      type: 'accept',
      gameId: inv.gameId,
      fromId: chessNet.id,
      fromName: getChessUsername(),
    });
    const myColor = inv.hostColor === 'w' ? 'b' : 'w';
    startOnlineChessMatch({
      gameId: inv.gameId,
      myColor,
      oppId: inv.fromId,
      oppName: inv.fromName || 'Opponent',
      tc: inv.tc,
    });
    setMenu(true);
    activeTab = 'chess';
    renderTab();
  }

  function declineIncomingChessChallenge() {
    const inv = chessNet.pendingIncoming;
    if (!inv) return;
    dismissIncomingChessChallenge();
    chessPublish(CHESS_TOPIC_PREFIX + 'inbox/' + inv.fromId, {
      type: 'decline',
      gameId: inv.gameId,
      fromId: chessNet.id,
    });
  }

  function leaveChessRoom() {
    if (chessNet.roomSub) {
      chessUnsubscribe(chessNet.roomSub);
      chessNet.roomSub = '';
    }
    chessNet.roomCode = '';
  }

  function createChessRoomCode() {
    chessConnectRelay();
    leaveChessRoom();
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    chessNet.roomCode = code;
    chessNet.roomSub = CHESS_TOPIC_PREFIX + 'room/' + code;
    if (chessNet.status === 'online') chessSubscribe(chessNet.roomSub);
    chessRenderOnlinePanel();
    copyText(code).then((ok) => {
      toast(ok ? `Challenge code ${code} copied!` : `Challenge code: ${code}`);
    });
  }

  function joinChessRoomCode(rawCode) {
    const code = (rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4) { toast('Enter a valid challenge code'); return; }
    chessConnectRelay();
    leaveChessRoom();
    chessNet.roomSub = CHESS_TOPIC_PREFIX + 'room/' + code;
    const sendJoin = () => {
      chessSubscribe(chessNet.roomSub);
      chessPublish(chessNet.roomSub, { type: 'room_join', guestId: chessNet.id, guestName: getChessUsername() });
      toast(`Joining code ${code}…`);
    };
    if (chessNet.status === 'online') sendJoin();
    else {
      const waitInt = setInterval(() => {
        if (chessNet.status === 'online') { clearInterval(waitInt); sendJoin(); }
        else if (chessNet.status === 'error') { clearInterval(waitInt); toast('Relay offline, could not join'); }
      }, 200);
      setTimeout(() => clearInterval(waitInt), 6000);
    }
  }

  function sendDirectChessChallenge(peer) {
    if (!peer || peer.id === chessNet.id) return;
    chessConnectRelay();
    const tc = S.chess.timeControl || '3+2';
    const hostColor = S.chess.playAs === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : S.chess.playAs;
    const gameId = 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    chessNet.pendingOutgoing = { toId: peer.id, toName: peer.name, gameId, tc, hostColor, ts: Date.now() };
    chessPublish(CHESS_TOPIC_PREFIX + 'inbox/' + peer.id, {
      type: 'challenge',
      gameId,
      fromId: chessNet.id,
      fromName: getChessUsername(),
      tc,
      hostColor,
    });
    toast(`Challenge sent to ${peer.name}!`);
    chessRenderOnlinePanel();
  }

  function startOnlineChessMatch({ gameId, myColor, oppId, oppName, tc }) {
    if (chessNet.gameSub) chessUnsubscribe(chessNet.gameSub);
    chessNet.gameSub = CHESS_TOPIC_PREFIX + 'game/' + gameId;
    if (chessNet.status === 'online') chessSubscribe(chessNet.gameSub);
    chess.mode = 'online';
    chess.subTab = 'play';
    chess.online = {
      active: true,
      gameId,
      oppId,
      oppName: oppName || 'Opponent',
      seqOut: 0,
      seqIn: 0,
      drawOfferedBy: null,
      rematchOfferedBy: null,
      lastChat: '',
      flagCheckSentAt: 0,
      flagCheckDeadline: 0,
    };
    resetChessGame({ mode: 'online', myColor, tc: tc || S.chess.timeControl || '3+2', keepOnline: true });
    chessPublishPresence(false);
  }

  function handleOnlineGamePacket(msg) {
    if (msg.gameId !== chess.online.gameId) return;
    const remoteColor = chess.myColor === 'w' ? 'b' : 'w';
    if (msg.type === 'move') {
      if (typeof msg.seq === 'number' && msg.seq <= chess.online.seqIn) return;
      if (chess.result) return;
      if (chess.state.turn === chess.myColor) return;
      const legal = chessLegalMoves(chess.state);
      const match = legal.find((m) => m.from === msg.from && m.to === msg.to && (!m.promo || m.promo === (msg.promo || 'q')));
      if (!match) return;
      chess.online.seqIn = msg.seq || (chess.online.seqIn + 1);
      chess.online.flagCheckSentAt = 0;
      chess.online.flagCheckDeadline = 0;
      // Trust ONLY the sender's authoritative clock for themselves — never overwrite our own clock with stale remote time.
      if (typeof msg.moverMs === 'number') {
        chess.clocks[remoteColor] = Math.max(0, msg.moverMs);
      } else {
        const legacyKey = remoteColor === 'w' ? 'whiteMs' : 'blackMs';
        if (typeof msg[legacyKey] === 'number') chess.clocks[remoteColor] = Math.max(0, msg[legacyKey]);
      }
      chess.online.drawOfferedBy = null;
      applyChessMove(match, { fromRemote: true });
    } else if (msg.type === 'flag_check') {
      if (chess.result) return;
      if (typeof msg.ply === 'number' && msg.ply !== chess.moves.length) return;
      if (chess.state.turn !== chess.myColor) return;
      if (chess.clocks[chess.myColor] <= 0 && !chess.premoveFiring) {
        const winner = remoteColor;
        chessPublish(chessNet.gameSub, { type: 'timeout', gameId: chess.online.gameId, senderId: chessNet.id, loser: chess.myColor, ply: chess.moves.length });
        if (chessTimeoutDraw(chess.state.board, winner)) finishChessGame('draw', 'Draw', 'Timeout vs Insufficient Material');
        else finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'on Time');
      } else {
        chessPublish(chessNet.gameSub, { type: 'flag_deny', gameId: chess.online.gameId, senderId: chessNet.id, ply: chess.moves.length, moverMs: Math.max(50, Math.round(chess.clocks[chess.myColor])) });
      }
    } else if (msg.type === 'flag_deny') {
      if (chess.result) return;
      if (typeof msg.ply === 'number' && msg.ply !== chess.moves.length) return;
      if (chess.state.turn !== remoteColor) return;
      if (typeof msg.moverMs === 'number') chess.clocks[remoteColor] = Math.max(50, msg.moverMs);
      chess.online.flagCheckSentAt = 0;
      chess.online.flagCheckDeadline = 0;
      chess.clocks.lastTick = performance.now();
    } else if (msg.type === 'timeout') {
      if (chess.result) return;
      if (typeof msg.ply === 'number' && msg.ply < chess.moves.length) return;
      if (msg.loser !== 'w' && msg.loser !== 'b') return;
      const winner = msg.loser === 'w' ? 'b' : 'w';
      if (chessTimeoutDraw(chess.state.board, winner)) finishChessGame('draw', 'Draw', 'Timeout vs Insufficient Material');
      else finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'on Time');
    } else if (msg.type === 'resign') {
      if (chess.result) return;
      const winner = chess.myColor;
      finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, `${chess.online.oppName} resigned`);
    } else if (msg.type === 'abort') {
      if (chess.result) return;
      finishChessGame('draw', 'Game Aborted', `${chess.online.oppName} aborted the game`);
    } else if (msg.type === 'draw_offer') {
      if (chess.result) return;
      chess.online.drawOfferedBy = 'opp';
      toast(`${chess.online.oppName} offered a draw`);
      renderChessAll();
    } else if (msg.type === 'draw_accept') {
      if (chess.result) return;
      finishChessGame('draw', 'Draw', 'by Mutual Agreement');
    } else if (msg.type === 'draw_decline') {
      chess.online.drawOfferedBy = null;
      toast(`${chess.online.oppName} declined the draw`);
      renderChessAll();
    } else if (msg.type === 'rematch_offer') {
      if (chess.online.rematchOfferedBy === 'me') {
        const nextMyColor = chess.myColor === 'w' ? 'b' : 'w';
        const nextId = msg.nextGameId || ('g_' + Date.now().toString(36));
        startOnlineChessMatch({ gameId: nextId, myColor: nextMyColor, oppId: chess.online.oppId, oppName: chess.online.oppName, tc: chess.timeControl });
      } else {
        chess.online.rematchOfferedBy = 'opp';
        toast(`${chess.online.oppName} wants a rematch!`);
        renderChessAll();
      }
    } else if (msg.type === 'rematch_accept') {
      const nextMyColor = chess.myColor === 'w' ? 'b' : 'w';
      startOnlineChessMatch({ gameId: msg.nextGameId, myColor: nextMyColor, oppId: chess.online.oppId, oppName: chess.online.oppName, tc: chess.timeControl });
    } else if (msg.type === 'chat' && msg.text) {
      chess.online.lastChat = `${chess.online.oppName}: ${String(msg.text).slice(0, 40)}`;
      renderChessAll();
    }
  }
  /* Chess Game Loop, Premoves & Board Interactions */
  function resetChessGame(opts = {}) {
    chess.botSearchToken = (chess.botSearchToken || 0) + 1;
    chess.botDepthLabel = '';
    clearTimeout(chess.botTimer);
    clearTimeout(chess.premoveTimer);
    chess.premoveTimer = 0;
    chess.premoveFiring = false;
    if (chess.drag?.ghost) chess.drag.ghost.remove();
    chess.drag = null;
    chess.botThinking = false;
    if (!opts.keepOnline) {
      if (chess.online.active && !chess.result && chessNet.gameSub) {
        chessPublish(chessNet.gameSub, { type: chess.moves.length < 2 ? 'abort' : 'resign', gameId: chess.online.gameId, senderId: chessNet.id });
      }
      if (chessNet.gameSub) { chessUnsubscribe(chessNet.gameSub); chessNet.gameSub = ''; }
      chess.online = { active: false, gameId: '', oppId: '', oppName: 'Opponent', seqOut: 0, seqIn: 0, drawOfferedBy: null, rematchOfferedBy: null, lastChat: '', flagCheckSentAt: 0, flagCheckDeadline: 0 };
    }
    chess.mode = opts.mode || chess.mode || 'bot';
    chess.timeControl = opts.tc || S.chess.timeControl || '3+2';
    const tcObj = CHESS_TIME_CONTROLS[chess.timeControl] || CHESS_TIME_CONTROLS['3+2'];
    if (opts.myColor) chess.myColor = opts.myColor;
    else if (chess.mode === 'bot') {
      chess.myColor = S.chess.playAs === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : S.chess.playAs;
    } else if (chess.mode === 'local') {
      chess.myColor = 'w';
    }
    chess.flipped = chess.mode === 'local' ? false : chess.myColor === 'b';
    chess.startState = chessParseFEN(CHESS_START_FEN);
    chess.state = chessCloneState(chess.startState);
    chess.moves = [];
    chess.viewPly = 0;
    chess.selectedSq = -1;
    chess.legalFromSelected = [];
    chess.premoveQueue = [];
    chess.pendingPromo = null;
    chess.markedSquares.clear();
    chess.arrows = [];
    chess.result = null;
    chess.resultDismissed = false;
    chess.review.token++;
    chess.review = { open: false, busy: false, mode: chess.review.mode || 'fast', progress: 0, moves: [], selectedPly: 0, viewMode: 'after', pvIndex: 0, accuracy: { w: 0, b: 0 }, acpl: { w: 0, b: 0 }, perfElo: { w: 0, b: 0 }, counts: { w: {}, b: {} }, token: chess.review.token, exploreState: null, exploreSelected: -1, exploreLast: null, dragFrom: -1, suppressClick: false };
    const clockMs = chess.mode === 'bot' ? 0 : tcObj.baseMs;
    chess.clocks = { w: clockMs, b: clockMs, lastTick: performance.now(), lowTimeWarned: { w: false, b: false } };
    chessPublishPresence(false);
    renderChessAll();
    maybeScheduleBotMove();
  }

  function finishChessGame(winner, title, reason) {
    chess.botSearchToken = (chess.botSearchToken || 0) + 1;
    chess.botDepthLabel = '';
    clearTimeout(chess.botTimer);
    clearTimeout(chess.premoveTimer);
    chess.premoveTimer = 0;
    chess.premoveFiring = false;
    if (chess.drag?.ghost) chess.drag.ghost.remove();
    chess.drag = null;
    chess.botThinking = false;
    chess.premoveQueue = [];
    chess.pendingPromo = null;
    chess.selectedSq = -1;
    chess.legalFromSelected = [];
    chess.online.flagCheckSentAt = 0;
    chess.online.flagCheckDeadline = 0;
    chess.result = { winner, title, reason };
    chess.resultDismissed = false;
    playChessSound('gameover');
    chessPublishPresence(false);
    renderChessAll();
  }
  function chessReviewStats(rows) {
    const out = { accuracy: { w: 0, b: 0 }, acpl: { w: 0, b: 0 }, perfElo: { w: 0, b: 0 }, counts: { w: {}, b: {} } };
    for (const c of ['w', 'b']) {
      const side = rows.filter((r) => r.color === c), counts = {};
      for (const lbl of CHESS_REVIEW_LABELS) counts[lbl] = 0;
      let lossSum = 0, accSum = 0, accCount = 0;
      for (const r of side) { counts[r.label] = (counts[r.label] || 0) + 1; if (r.label !== 'Forced') { accSum += r.accuracy; accCount++; lossSum += Math.min(r.cpLoss, 600); } }
      const avgAcc = accCount ? accSum / accCount : 100, acpl = accCount ? Math.round(lossSum / accCount) : 0;
      const variance = accCount ? side.filter((r) => r.label !== 'Forced').reduce((s, r) => s + Math.pow(r.accuracy - avgAcc, 2), 0) / accCount : 0;
      const acc = accCount ? Math.round(clamp(avgAcc - Math.min(8, Math.sqrt(variance) * 0.08), 0, 100)) : 0;
      out.counts[c] = counts; out.accuracy[c] = acc; out.acpl[c] = acpl; out.perfElo[c] = accCount ? chessEstimatePerfElo(acc, acpl) : 0;
    }
    return out;
  }
  async function buildChessReview(modeOverride = null) {
    if (!chess.result || !chess.moves.length) return;
    const mode = modeOverride || chess.review.mode || 'fast', token = ++chess.review.token;
    chess.review = { open: true, busy: true, mode, progress: 0, moves: [], selectedPly: 0, viewMode: 'after', pvIndex: 0, accuracy: { w: 0, b: 0 }, acpl: { w: 0, b: 0 }, perfElo: { w: 0, b: 0 }, counts: { w: {}, b: {} }, token, exploreState: null, exploreSelected: -1, exploreLast: null, dragFrom: -1, suppressClick: false };
    renderChessAll(); await new Promise((resolve) => setTimeout(resolve, 25));
    const cfg = mode === 'deep' ? { depth: 7, timeMs: 220, multiPV: 2, quiesce: true } : { depth: 4, timeMs: 85, multiPV: 2, quiesce: true };
    const historyStates = [chessCloneState(chess.startState)], preEvals = [], totalPlies = chess.moves.length;
    let state = chessCloneState(chess.startState);
    for (let i = 0; i < totalPlies; i++) {
      if (token !== chess.review.token) return;
      const recorded = chess.moves[i];
      preEvals.push(chessAnalyzePosition(state, { ...cfg, historyStates }));
      chess.review.progress = Math.round(((i + 1) / (totalPlies + 1)) * 100);
      const legal = chessLegalMoves(state), played = legal.find((m) => m.from === recorded.from && m.to === recorded.to && (!m.promo || m.promo === (recorded.promo || 'q')));
      if (!played) break;
      chessMakeInPlace(state, played); historyStates.push(chessCloneState(state));
      if (i % 2 === 1 || i === totalPlies - 1) { renderChessReviewOverlay(); await new Promise((resolve) => setTimeout(resolve, 0)); }
    }
    if (token !== chess.review.token) return;
    const finalLegal = chessLegalMoves(state);
    const afterFinal = finalLegal.length ? chessAnalyzePosition(state, { depth: cfg.depth, timeMs: cfg.timeMs, multiPV: 1, quiesce: true, historyStates }) : null;
    const rows = []; state = chessCloneState(chess.startState); let prevOppDropWin = 0;
    for (let i = 0; i < preEvals.length; i++) {
      if (token !== chess.review.token) return;
      const recorded = chess.moves[i], legal = chessLegalMoves(state), played = legal.find((m) => m.from === recorded.from && m.to === recorded.to && (!m.promo || m.promo === (recorded.promo || 'q')));
      if (!played) break;
      const beforeState = chessCloneState(state), mover = beforeState.turn, opp = mover === 'w' ? 'b' : 'w', afterState = chessCloneState(state); chessMakeInPlace(afterState, played);
      const rBefore = preEvals[i], bestEntry = rBefore.best || { move: played, score: 0, pv: [] }, bestMv = bestEntry.move;
      const bestSan = chessReviewMoveSan(beforeState, bestMv, legal), bestSame = bestMv.from === played.from && bestMv.to === played.to && (bestMv.promo || null) === (played.promo || null);
      const scoreBefore = bestEntry.score, nextLegal = chessLegalMoves(afterState);
      const isMate = !nextLegal.length && chessIsAttacked(afterState.board, afterState.kingSq[opp], mover), isStalemate = !nextLegal.length && !isMate;
      const scoreAfter = isMate ? CHESS_MATE - 1 : (isStalemate || afterState.halfmove >= 100 || chessInsufficient(afterState.board)) ? 0 : (i + 1 < preEvals.length && preEvals[i + 1].best) ? -preEvals[i + 1].best.score : -(afterFinal?.best?.score || 0);
      const evalWhite = mover === 'w' ? scoreAfter : -scoreAfter, winBefore = chessCpToWinPct(scoreBefore), winAfter = chessCpToWinPct(scoreAfter);
      const winLoss = bestSame ? 0 : Math.max(0, winBefore - winAfter), cpLoss = bestSame ? 0 : Math.max(0, Math.round(scoreBefore - scoreAfter));
      const bestGapWin = rBefore.moves[1] ? Math.max(0, chessCpToWinPct(rBefore.moves[0].score) - chessCpToWinPct(rBefore.moves[1].score)) : 0;
      const mateBefore = chessMateDistance(scoreBefore), mateAfter = chessMateDistance(scoreAfter), book = chessOpeningBookEntryAt(afterState);
      const prevRec = i > 0 ? chess.moves[i - 1] : null, isForcedRecapture = !!(prevRec && prevRec.captured && played.cap && played.to === prevRec.to && rBefore.moves.length > 1 && bestGapWin > 25);
      const sacInfo = !isMate && !book ? chessIsTrueSacrifice(beforeState, played, afterState, winLoss, winAfter, isForcedRecapture) : null;
      let label;
      if (legal.length === 1) label = 'Forced';
      else if (isMate) label = 'Best';
      else if (book && winLoss <= 8 && !CHESS_BOOK_SKIP_STRONG.has(book.name)) label = 'Book';
      else if (mateAfter < 0) label = 'Blunder';
      else if (sacInfo) label = 'Brilliant';
      else if (bestSame && bestGapWin >= 15 && winAfter >= 45) label = 'Great';
      else if (prevOppDropWin >= 14 && !bestSame && winLoss >= 8) label = 'Miss';
      else if (bestSame || winLoss <= 0.6) label = 'Best';
      else if (winLoss <= 2.5) label = 'Excellent';
      else if (winLoss <= 6.0) label = 'Good';
      else if (winLoss <= 12.0) label = 'Inaccuracy';
      else if (winLoss <= 22.0) label = 'Mistake';
      else label = 'Blunder';
      const accuracy = (label === 'Book' && winLoss <= 6) || isMate || label === 'Forced' || bestSame ? 100 : (mateAfter < 0 && mateBefore >= 0 ? Math.min(15, chessMoveAccuracyFromWinLoss(winLoss)) : chessMoveAccuracyFromWinLoss(winLoss));
      const pv = Array.isArray(bestEntry.pv) ? bestEntry.pv : [], showAlternative = !bestSame && label !== 'Book' && label !== 'Forced' && label !== 'Brilliant' && winLoss > 2.5;
      const row = { ply: i + 1, color: mover, san: recorded.san, bestSan, bestFrom: bestMv.from, bestTo: bestMv.to, bestPromo: bestMv.promo || null, bestPieceType: beforeState.board[bestMv.from]?.t || null, playedFrom: played.from, playedTo: played.to, cpLoss, winLoss, accuracy, bestSame, showAlternative, eval: Math.round(evalWhite), label, pv, openingName: book?.name || '', openingEco: book?.eco || '', sacInfo };
      row.tip = chessBuildCoachCommentary({ label, color: mover, san: recorded.san, bestSan, beforeState, afterState, played, best: bestMv, scoreBefore, scoreAfter, winLoss, bestGapWin, mateBefore, mateAfter, openingName: row.openingName, openingEco: row.openingEco, pv, sacInfo });
      rows.push(row); prevOppDropWin = (label === 'Mistake' || label === 'Blunder' || label === 'Miss') ? winLoss : 0; chessMakeInPlace(state, played);
    }
    const stats = chessReviewStats(rows);
    Object.assign(chess.review, { moves: rows, accuracy: stats.accuracy, acpl: stats.acpl, perfElo: stats.perfElo, counts: stats.counts, busy: false, progress: 100, selectedPly: rows.length ? 1 : 0, viewMode: 'after', pvIndex: 0 });
    chess.viewPly = rows.length ? 1 : 0; renderChessAll();
  }
  function openChessReview() { if (!chess.result || !chess.moves.length) return; if (chess.review.moves.length && !chess.review.busy) { chess.review.open = true; renderChessAll(); return; } buildChessReview(); }
  function closeChessReview() { chess.review.open = false; renderChessAll(); }
  function selectChessReviewMove(ply, opts = {}) {
    const clamped = clamp(ply, 0, chess.moves.length), prev = chess.review.selectedPly;
    Object.assign(chess.review, { selectedPly: clamped, viewMode: opts.viewMode || 'after', pvIndex: 0, exploreState: null, exploreSelected: -1, exploreLast: null, dragFrom: -1, suppressClick: false });
    chess.viewPly = clamped; renderChessAll();
    const activeBtn = chess.ui?.reviewOverlay?.querySelector('.ch-review-move.selected'); if (activeBtn) activeBtn.scrollIntoView({ block: 'nearest' });
    if (chess.review.viewMode === 'after') { const step = clamped === prev + 1 ? chess.moves[clamped - 1] : clamped === prev - 1 ? chess.moves[prev - 1] : null; if (step) animateReviewPiecePath(clamped === prev + 1 ? step.from : step.to, clamped === prev + 1 ? step.to : step.from); }
  }
  function toggleChessReviewBest(mode) { const row = chess.review.moves.find((r) => r.ply === chess.review.selectedPly); if (!row) return; Object.assign(chess.review, { exploreState: null, exploreSelected: -1, exploreLast: null, viewMode: mode || (chess.review.viewMode === 'best' ? 'after' : 'best') }); chess.review.pvIndex = chess.review.viewMode === 'best' ? 1 : 0; renderChessReviewOverlay(); }
  function stepChessReviewPV(dir) { const row = chess.review.moves.find((r) => r.ply === chess.review.selectedPly); if (!row?.pv?.length) return; Object.assign(chess.review, { exploreState: null, exploreSelected: -1, exploreLast: null, viewMode: 'pv', pvIndex: clamp((chess.review.pvIndex || 0) + dir, 0, row.pv.length) }); renderChessReviewOverlay(); }
  function retryChessReviewMove() { const ply = chess.review.selectedPly; if (ply <= 0) return; Object.assign(chess.review, { exploreState: chessCloneState(getChessReviewState(ply - 1)), exploreSelected: -1, exploreLast: null, viewMode: 'after' }); renderChessReviewOverlay(); }
  function clearChessPremoves() {
    clearTimeout(chess.premoveTimer);
    chess.premoveTimer = 0;
    chess.premoveFiring = false;
    chess.premoveQueue = [];
    if (chess.pendingPromo?.isPremove) chess.pendingPromo = null;
    chess.selectedSq = -1;
    chess.legalFromSelected = [];
  }

  function buildVirtualPremoveBoard() {
    const board = chess.state.board.map((p) => (p ? { ...p } : null));
    const castling = { ...chess.state.castling };
    for (const pm of chess.premoveQueue) {
      const p = board[pm.from];
      if (!p || p.c !== chess.myColor) continue;
      board[pm.to] = pm.promo ? { c: p.c, t: pm.promo } : p;
      board[pm.from] = null;
      if (p.t === 'k' && Math.abs((pm.to & 7) - (pm.from & 7)) === 2) {
        if (pm.to === 62) { board[61] = board[63]; board[63] = null; }
        else if (pm.to === 58) { board[59] = board[56]; board[56] = null; }
        else if (pm.to === 6) { board[5] = board[7]; board[7] = null; }
        else if (pm.to === 2) { board[3] = board[0]; board[0] = null; }
      }
      if (pm.from === 60 || pm.to === 60) { castling.wK = false; castling.wQ = false; }
      if (pm.from === 4 || pm.to === 4) { castling.bK = false; castling.bQ = false; }
      if (pm.from === 63 || pm.to === 63) castling.wK = false;
      if (pm.from === 56 || pm.to === 56) castling.wQ = false;
      if (pm.from === 7 || pm.to === 7) castling.bK = false;
      if (pm.from === 0 || pm.to === 0) castling.bQ = false;
    }
    return { board, castling };
  }
  function getPremoveTargets(vBoard, castling, sq, myColor) {
    const p = vBoard[sq];
    if (!p || p.c !== myColor) return [];
    const r = sq >> 3, c = sq & 7;
    const targets = [];
    // Premove targets may include one of our pieces. If the opponent captures
    // that piece before the premove fires, the queued move becomes an automatic retake.
    const addPremoveTarget = (to) => {
      if (to >= 0 && to < 64) targets.push(to);
    };
    if (p.t === 'p') {
      const dir = myColor === 'w' ? -1 : 1;
      const startRow = myColor === 'w' ? 6 : 1;
      const nr = r + dir;
      if (nr >= 0 && nr < 8) {
        const forward = nr * 8 + c;
        if (!vBoard[forward]) targets.push(forward);
        if (c > 0) addPremoveTarget(nr * 8 + (c - 1));
        if (c < 7) addPremoveTarget(nr * 8 + (c + 1));
        if (r === startRow) {
          const r2 = r + dir * 2;
          const twoForward = r2 * 8 + c;
          if (!vBoard[forward] && !vBoard[twoForward]) targets.push(twoForward);
        }
      }
    } else if (p.t === 'n') {
      for (const [dr, dc] of CHESS_KNIGHT_DIRS) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) addPremoveTarget(nr * 8 + nc);
      }
    } else if (p.t === 'b' || p.t === 'r' || p.t === 'q') {
      const dirs = p.t === 'b' ? CHESS_BISHOP_DIRS : p.t === 'r' ? CHESS_ROOK_DIRS : CHESS_KING_DIRS;
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const to = nr * 8 + nc;
          if (vBoard[to]?.c === myColor) { targets.push(to); break; }
          targets.push(to);
          nr += dr; nc += dc;
        }
      }
    } else if (p.t === 'k') {
      for (const [dr, dc] of CHESS_KING_DIRS) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) addPremoveTarget(nr * 8 + nc);
      }
      if (myColor === 'w' && sq === 60) {
        if (castling.wK && vBoard[63]?.c === 'w' && vBoard[63]?.t === 'r') targets.push(62, 63);
        if (castling.wQ && vBoard[56]?.c === 'w' && vBoard[56]?.t === 'r') targets.push(58, 56);
      } else if (myColor === 'b' && sq === 4) {
        if (castling.bK && vBoard[7]?.c === 'b' && vBoard[7]?.t === 'r') targets.push(6, 7);
        if (castling.bQ && vBoard[0]?.c === 'b' && vBoard[0]?.t === 'r') targets.push(2, 0);
      }
    }
    return targets;
  }

  function chessVisibleIndex(sq) {
    const r = sq >> 3, c = sq & 7;
    const vr = chess.flipped ? 7 - r : r;
    const vc = chess.flipped ? 7 - c : c;
    return vr * 8 + vc;
  }

  function animateChessPiecePath(from, to) {
    const board = chess.ui?.board;
    if (!board) return;
    const target = chess.ui.squares[chessVisibleIndex(to)]?.querySelector('.ch-piece');
    if (!target) return;
    const size = board.getBoundingClientRect().width / 8;
    const fromIndex = chessVisibleIndex(from), toIndex = chessVisibleIndex(to);
    const dx = ((fromIndex & 7) - (toIndex & 7)) * size;
    const dy = (((fromIndex >> 3) - (toIndex >> 3)) * size);
    const arcade = S.chess.animationStyle === 'arcade';
    const duration = arcade ? 330 : S.chess.animationStyle === 'classic' ? 240 : 150;
    target.style.animation = 'none';
    target.style.transition = 'none';
    target.style.transform = `translate(${dx}px, ${dy}px) scale(${arcade ? 0.96 : 0.985})`;
    void target.getBoundingClientRect();
    target.style.opacity = '0.86';
    requestAnimationFrame(() => {
      if (!target.isConnected) return;
      target.style.transition = `transform ${duration}ms ${arcade ? 'cubic-bezier(.2,.8,.25,1)' : 'ease-out'}, opacity ${duration}ms ease-out`;
      target.style.transform = 'translate(0, 0) scale(1)';
      target.style.opacity = '1';
      setTimeout(() => {
        if (!target.isConnected) return;
        target.style.transition = '';
        target.style.transform = '';
        target.style.opacity = '';
      }, duration + 45);
    });
  }

  function animateChessMove(move) {
    animateChessPiecePath(move.from, move.to);
    if (move.castle === 'K') animateChessPiecePath(63, 61);
    else if (move.castle === 'Q') animateChessPiecePath(56, 59);
    else if (move.castle === 'k') animateChessPiecePath(7, 5);
    else if (move.castle === 'q') animateChessPiecePath(0, 3);
  }

  function applyChessMove(move, opts = {}) {
    if (chess.result) return;
    clearTimeout(chess.premoveTimer);
    chess.premoveTimer = 0;
    const stBefore = chessCloneState(chess.state);
    const legalBefore = chessLegalMoves(stBefore);
    const mover = stBefore.turn;
    const tcObj = CHESS_TIME_CONTROLS[chess.timeControl] || CHESS_TIME_CONTROLS['3+2'];
    if (chessClockEnabled() && chess.moves.length >= 1) {
      if (!opts.fromRemote && !opts.isPremove) {
        const elapsed = Math.max(0, performance.now() - chess.clocks.lastTick);
        chess.clocks[mover] = Math.max(0, chess.clocks[mover] - elapsed);
      }
      if (!opts.fromRemote) chess.clocks[mover] += tcObj.incMs;
    }
    chess.clocks.lastTick = performance.now();
    chess.premoveFiring = false;
    if (chess.online) {
      chess.online.flagCheckSentAt = 0;
      chess.online.flagCheckDeadline = 0;
    }

    const capturedPiece = move.ep ? { c: mover === 'w' ? 'b' : 'w', t: 'p' } : stBefore.board[move.to];
    chessMakeInPlace(chess.state, move);
    const pk = chessPosKey(chess.state);
    chess.state.posCounts[pk] = (chess.state.posCounts[pk] || 0) + 1;
    const san = chessMoveSAN(stBefore, move, legalBefore, chess.state);

    const prevEntry = chess.moves[chess.moves.length - 1];
    const capW = prevEntry ? [...prevEntry.capturedByW] : [];
    const capB = prevEntry ? [...prevEntry.capturedByB] : [];
    if (capturedPiece) {
      if (mover === 'w') capW.push(capturedPiece.t);
      else capB.push(capturedPiece.t);
    }

    const opp = chess.state.turn === 'w' ? 'b' : 'w';
    const isCheck = chessIsAttacked(chess.state.board, chess.state.kingSq[chess.state.turn], opp);
    chess.moves.push({
      from: move.from, to: move.to, promo: move.promo || null, san,
      stateAfter: chessCloneState(chess.state),
      capturedByW: capW, capturedByB: capB, captured: !!capturedPiece, isCheck,
    });
    chess.viewPly = chess.moves.length;
    chess.selectedSq = -1;
    chess.legalFromSelected = [];
    if (!opts.fromRemote || !chess.pendingPromo?.isPremove) chess.pendingPromo = null;
    if (chess.drag && opts.fromRemote) {
      if (chess.drag.ghost) chess.drag.ghost.remove();
      chess.drag = null;
    }
    if (chess.mode === 'local' && S.chess.flipLocal) chess.flipped = chess.state.turn === 'b';

    if (opts.isPremove) playChessSound('premove');
    else if (isCheck) playChessSound('check');
    else if (move.castle) playChessSound('castle');
    else if (move.promo) playChessSound('promote');
    else if (capturedPiece) playChessSound('capture');
    else playChessSound('move');

    if (chess.mode === 'online' && !opts.fromRemote && chessNet.gameSub) {
      chess.online.seqOut++;
      chessPublish(chessNet.gameSub, {
        type: 'move',
        gameId: chess.online.gameId,
        senderId: chessNet.id,
        seq: chess.online.seqOut,
        ply: chess.moves.length,
        from: move.from,
        to: move.to,
        promo: move.promo || null,
        moverMs: Math.max(0, Math.round(chess.clocks[mover])),
      });
    }

    const nextLegal = chessLegalMoves(chess.state);
    if (nextLegal.length === 0) {
      if (isCheck) { finishChessGame(mover, `${mover === 'w' ? 'White' : 'Black'} Won`, 'by Checkmate'); animateChessMove(move); return; }
      finishChessGame('draw', 'Draw', 'by Stalemate'); animateChessMove(move); return;
    }
    if (chess.state.halfmove >= 100) { finishChessGame('draw', 'Draw', 'by 50-Move Rule'); animateChessMove(move); return; }
    if (chess.state.posCounts[pk] >= 3) { finishChessGame('draw', 'Draw', 'by Threefold Repetition'); animateChessMove(move); return; }
    if (chessInsufficient(chess.state.board)) { finishChessGame('draw', 'Draw', 'by Insufficient Material'); animateChessMove(move); return; }

    renderChessAll();
    animateChessMove(move);

    // Execute queued premove with 0ms clock cost and tracked timer so it can always be cancelled cleanly
    if ((chess.mode === 'bot' || chess.mode === 'online') && chess.state.turn === chess.myColor && chess.premoveQueue.length > 0) {
      const nextPm = chess.premoveQueue.shift();
      const pmMatch = nextLegal.find((m) => m.from === nextPm.from && m.to === nextPm.to && (!m.promo || m.promo === (nextPm.promo || 'q')));
      if (pmMatch) {
        chess.premoveFiring = true;
        chess.premoveTimer = setTimeout(() => {
          chess.premoveTimer = 0;
          if (!chess.result && chess.state.turn === chess.myColor) {
            applyChessMove(pmMatch, { isPremove: true });
          } else {
            chess.premoveFiring = false;
          }
        }, 12);
        return;
      }
      clearChessPremoves();
      renderChessAll();
    }

    maybeScheduleBotMove();
  }
  function maybeScheduleBotMove() {
    if (chess.mode !== 'bot' || chess.result || chess.state.turn === chess.myColor || chess.botThinking) return;
    chess.botThinking = true;
    chess.botDepthLabel = '';
    const myToken = chess.botSearchToken = (chess.botSearchToken || 0) + 1;
    const botTurn = chess.state.turn;
    const cfg = CHESS_BOTS[S.chess.botLevel] || CHESS_BOTS.casual;
    renderChessAll();
    clearTimeout(chess.botTimer);
    const minD = cfg.delayMinMs || 700, maxD = cfg.delayMaxMs || Math.max(minD, 1400), targetDelay = minD + Math.random() * Math.max(0, maxD - minD);
    chess.botTimer = setTimeout(() => {
      if (myToken !== chess.botSearchToken || chess.mode !== 'bot' || chess.result || chess.state.turn !== botTurn) return;
      const historyStates = [chess.startState, ...chess.moves.map((m) => m.stateAfter)];
      if (cfg.asyncSearch) {
        const legal = chessLegalMoves(chess.state);
        if (!legal.length) { chess.botThinking = false; renderChessAll(); return; }
        const bookMv = legal.length === 1 ? legal[0] : chessPickBookMove(chess.state, cfg);
        if (bookMv) {
          chess.botTimer = setTimeout(() => {
            if (myToken !== chess.botSearchToken || chess.mode !== 'bot' || chess.result || chess.state.turn !== botTurn) return;
            chess.botThinking = false; chess.botDepthLabel = '';
            applyChessMove(bookMv);
          }, Math.min(targetDelay, 600));
          return;
        }
        const t0 = performance.now();
        chessAnalyzePositionAsync(
          chess.state,
          { depth: cfg.depth || 16, timeMs: cfg.timeMs || 1500, multiPV: 1, quiesce: true, contempt: cfg.contempt || 0, historyStates, isCancelled: () => myToken !== chess.botSearchToken || chess.mode !== 'bot' || !!chess.result || chess.state.turn !== botTurn },
          (d) => {
            chess.botDepthLabel = 'd' + d;
            const btn = chess.ui?.setupBox?.querySelector('.btn.active');
            if (btn) btn.textContent = 'Thinking… d' + d;
          },
          (res) => {
            const mv = res?.best?.move || legal[0];
            chess.botTimer = setTimeout(() => {
              if (myToken !== chess.botSearchToken || chess.mode !== 'bot' || chess.result || chess.state.turn !== botTurn) return;
              chess.botThinking = false; chess.botDepthLabel = '';
              if (mv) applyChessMove(mv); else renderChessAll();
            }, Math.max(0, targetDelay - (performance.now() - t0)));
          }
        );
        return;
      }
      const t0 = performance.now();
      const move = chessChooseBotMove(chess.state, cfg, historyStates);
      chess.botTimer = setTimeout(() => {
        if (myToken !== chess.botSearchToken || chess.mode !== 'bot' || chess.result || chess.state.turn !== botTurn) return;
        chess.botThinking = false; chess.botDepthLabel = '';
        if (move) applyChessMove(move); else renderChessAll();
      }, Math.max(0, targetDelay - (performance.now() - t0)));
    }, 35);
  }
  function chessCanInteract() {
    if (chess.result) return false;
    if (chess.viewPly !== chess.moves.length) return false;
    return true;
  }
  function isMyChessTurn() {
    return chess.mode === 'local' || chess.state.turn === chess.myColor;
  }
  function isPremoveMode() {
    return !chess.result && chess.viewPly === chess.moves.length && S.chess.premoves && (chess.mode === 'bot' || chess.mode === 'online') && chess.state.turn !== chess.myColor;
  }

  function chessCastleDropTarget(from, dropSq) {
    if (from === 60 && (dropSq === 63 || dropSq === 62)) return 62;
    if (from === 60 && (dropSq === 56 || dropSq === 58)) return 58;
    if (from === 4 && (dropSq === 7 || dropSq === 6)) return 6;
    if (from === 4 && (dropSq === 0 || dropSq === 2)) return 2;
    return dropSq;
  }

  function handleSquarePrimaryAction(sq) {
    if (chess.pendingPromo) { chess.pendingPromo = null; renderChessAll(); return; }
    if (chess.viewPly !== chess.moves.length) {
      chess.viewPly = chess.moves.length;
      renderChessAll();
      return;
    }
    if (!chessCanInteract()) return;

    const premoveActive = isPremoveMode();
    if (!isMyChessTurn() && !premoveActive) return;

    if (premoveActive) {
      const v = buildVirtualPremoveBoard();
      if (chess.selectedSq !== -1) {
        const targets = getPremoveTargets(v.board, v.castling, chess.selectedSq, chess.myColor);
        const targetSq = chessCastleDropTarget(chess.selectedSq, sq);
        if (targets.includes(sq) || (targetSq !== sq && targets.includes(targetSq))) {
          const piece = v.board[chess.selectedSq];
          const promoRow = chess.myColor === 'w' ? 0 : 7;
          if (piece?.t === 'p' && (targetSq >> 3) === promoRow) {
            if (S.chess.autoQueen) {
              chess.premoveQueue.push({ from: chess.selectedSq, to: targetSq, promo: 'q' });
              playChessSound('premove');
            } else {
              chess.pendingPromo = { from: chess.selectedSq, to: targetSq, isPremove: true };
            }
          } else {
            chess.premoveQueue.push({ from: chess.selectedSq, to: targetSq, promo: null });
            playChessSound('premove');
          }
          chess.selectedSq = -1;
          chess.legalFromSelected = [];
          renderChessAll();
          return;
        }
      }
      const clicked = v.board[sq];
      if (clicked && clicked.c === chess.myColor) {
        chess.selectedSq = chess.selectedSq === sq ? -1 : sq;
        chess.legalFromSelected = chess.selectedSq === -1 ? [] : getPremoveTargets(v.board, v.castling, sq, chess.myColor);
      } else {
        chess.selectedSq = -1;
        chess.legalFromSelected = [];
      }
      renderChessAll();
      return;
    }

    // Live Turn
    if (chess.selectedSq !== -1) {
      const targetSq = chessCastleDropTarget(chess.selectedSq, sq);
      const candidates = chess.legalFromSelected.filter((m) => m.to === targetSq);
      if (candidates.length > 0) {
        if (candidates.some((m) => m.promo)) {
          if (S.chess.autoQueen) {
            applyChessMove(candidates.find((m) => m.promo === 'q') || candidates[0]);
          } else {
            chess.pendingPromo = { from: chess.selectedSq, to: sq, isPremove: false, candidates };
            renderChessAll();
          }
        } else {
          applyChessMove(candidates[0]);
        }
        return;
      }
    }
    const piece = chess.state.board[sq];
    if (piece && piece.c === chess.state.turn) {
      if (chess.selectedSq === sq) {
        chess.selectedSq = -1;
        chess.legalFromSelected = [];
      } else {
        chess.selectedSq = sq;
        chess.legalFromSelected = chessLegalMoves(chess.state).filter((m) => m.from === sq);
      }
    } else {
      chess.selectedSq = -1;
      chess.legalFromSelected = [];
    }
    renderChessAll();
  }

  function finishChessDrag(dropSq) {
    const d = chess.drag;
    if (!d) return;
    if (d.ghost) d.ghost.remove();
    chess.drag = null;

    if (!d.active) {
      if (d.wasSelected) {
        chess.selectedSq = -1;
        chess.legalFromSelected = [];
        renderChessBoard();
      }
      return;
    }
    if (dropSq < 0 || dropSq === d.from) {
      chess.selectedSq = d.from;
      renderChessAll();
      return;
    }

    // The turn may have changed while the pointer was held. Re-check the
    // mode now so a stale premove drag becomes a normal legal move.
    const premoveNow = d.isPremove && isPremoveMode();
    if (premoveNow) {
      const v = buildVirtualPremoveBoard();
      const targets = getPremoveTargets(v.board, v.castling, d.from, chess.myColor);
      const targetSq = chessCastleDropTarget(d.from, dropSq);
      if (targets.includes(dropSq) || (targetSq !== dropSq && targets.includes(targetSq))) {
        const piece = v.board[d.from];
        const promoRow = chess.myColor === 'w' ? 0 : 7;
        if (piece?.t === 'p' && (targetSq >> 3) === promoRow) {
          if (S.chess.autoQueen) {
            chess.premoveQueue.push({ from: d.from, to: targetSq, promo: 'q' });
            playChessSound('premove');
          } else {
            chess.pendingPromo = { from: d.from, to: targetSq, isPremove: true };
          }
        } else {
          chess.premoveQueue.push({ from: d.from, to: targetSq, promo: null });
          playChessSound('premove');
        }
      }
      chess.selectedSq = -1;
      chess.legalFromSelected = [];
      renderChessAll();
      return;
    }

    const targetSq = chessCastleDropTarget(d.from, dropSq);
    const candidates = chessLegalMoves(chess.state).filter((m) => m.from === d.from && m.to === targetSq);
    if (candidates.length > 0) {
      if (candidates.some((m) => m.promo)) {
        if (S.chess.autoQueen) {
          applyChessMove(candidates.find((m) => m.promo === 'q') || candidates[0]);
        } else {
          chess.pendingPromo = { from: d.from, to: dropSq, isPremove: false, candidates };
          renderChessAll();
        }
      } else {
        applyChessMove(candidates[0]);
      }
    } else {
      chess.selectedSq = -1;
      chess.legalFromSelected = [];
      renderChessAll();
    }
  }

  /* Chess UI Builder & Updater */
  function fmtChessClock(ms, timed) {
    if (!timed) return '∞';
    const clamped = Math.max(0, ms);
    if (clamped < 20000) {
      const s = Math.floor(clamped / 1000);
      const tenths = Math.floor((clamped % 1000) / 100);
      return `0:${pad2(s)}.${tenths}`;
    }
    const totalSec = Math.ceil(clamped / 1000);
    return `${Math.floor(totalSec / 60)}:${pad2(totalSec % 60)}`;
  }

  function chessSqFromPoint(clientX, clientY) {
    const boardEl = chess.ui?.board;
    if (!boardEl) return -1;
    const rect = boardEl.getBoundingClientRect();
    if (clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return -1;
    const colVis = Math.floor(((clientX - rect.left) / rect.width) * 8);
    const rowVis = Math.floor(((clientY - rect.top) / rect.height) * 8);
    const r = chess.flipped ? 7 - rowVis : rowVis;
    const c = chess.flipped ? 7 - colVis : colVis;
    return clamp(r, 0, 7) * 8 + clamp(c, 0, 7);
  }

  function ensureChessUI() {
    if (chess.ui && chess.ui.root.isConnected) return chess.ui.root;

    const topBar = h('div', { class: 'ch-pbar top' });
    const botBar = h('div', { class: 'ch-pbar bot' });
    const boardEl = h('div', { class: 'ch-board' });
    const arrowSvg = svgEl('svg', { viewBox: '0 0 800 800', class: 'ch-arrows' });
    const promoPopup = h('div', { class: 'ch-promo', hidden: true });
    const resultBanner = h('div', { class: 'ch-result-overlay', hidden: true });
    const boardWrap = h('div', { class: 'ch-board-wrap' }, boardEl, arrowSvg, promoPopup, resultBanner);
    const openingBar = h('div', { class: 'ch-opening-bar' });
    const premoveStrip = h('div', { class: 'ch-premove-strip', hidden: true });

    const squares = [];
    for (let i = 0; i < 64; i++) {
      const sq = h('div', { class: 'ch-sq' });
      boardEl.append(sq);
      squares.push(sq);
    }

    boardEl.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
    boardEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const sq = chessSqFromPoint(e.clientX, e.clientY);
      if (sq < 0) return;

      if (e.button === 2) {
        if (chess.premoveQueue.length > 0) {
          clearChessPremoves();
          renderChessAll();
          return;
        }
        chess.rightDragFrom = sq;
        return;
      }

      if (e.button !== 0) return;
      if (chess.markedSquares.size || chess.arrows.length) {
        chess.markedSquares.clear();
        chess.arrows = [];
        renderChessArrows();
        renderChessBoard();
      }
      if (chess.pendingPromo || chess.result || chess.viewPly !== chess.moves.length) {
        handleSquarePrimaryAction(sq);
        return;
      }

      const premoveActive = isPremoveMode();
      const activeBoard = premoveActive ? buildVirtualPremoveBoard().board : chess.state.board;
      const piece = activeBoard[sq];
      const ownColor = premoveActive ? chess.myColor : chess.state.turn;

      if (piece && piece.c === ownColor && (isMyChessTurn() || premoveActive)) {
        const wasSelected = chess.selectedSq === sq;
        const v = premoveActive ? buildVirtualPremoveBoard() : null;
        chess.selectedSq = sq;
        chess.legalFromSelected = premoveActive
          ? getPremoveTargets(v.board, v.castling, sq, chess.myColor)
          : chessLegalMoves(chess.state).filter((m) => m.from === sq);
        const ghost = h('div', { class: 'ch-drag-ghost' }, createChessPieceSvg(piece.c, piece.t));
        const sqSize = boardEl.getBoundingClientRect().width / 8;
        ghost.style.width = sqSize + 'px';
        ghost.style.height = sqSize + 'px';
        ghost.style.left = (e.clientX - sqSize / 2) + 'px';
        ghost.style.top = (e.clientY - sqSize / 2) + 'px';

        chess.drag = {
          from: sq, piece, isPremove: premoveActive, wasSelected,
          startX: e.clientX, startY: e.clientY, active: false, ghost,
        };
        try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
        renderChessBoard();
      } else {
        handleSquarePrimaryAction(sq);
      }
    });

    boardEl.addEventListener('pointermove', (e) => {
      const d = chess.drag;
      if (!d) return;
      const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
      if (!d.active && dx * dx + dy * dy > 25) {
        d.active = true;
        shadow.append(d.ghost);
        renderChessBoard();
      }
      if (d.active) {
        const w = parseFloat(d.ghost.style.width) || 52;
        d.ghost.style.left = (e.clientX - w / 2) + 'px';
        d.ghost.style.top = (e.clientY - w / 2) + 'px';
      }
    });

    boardEl.addEventListener('pointerup', (e) => {
      const sq = chessSqFromPoint(e.clientX, e.clientY);
      if (e.button === 2 && chess.rightDragFrom >= 0) {
        const from = chess.rightDragFrom;
        chess.rightDragFrom = -1;
        if (sq >= 0) {
          if (sq === from) {
            if (chess.markedSquares.has(sq)) chess.markedSquares.delete(sq);
            else chess.markedSquares.add(sq);
            renderChessBoard();
          } else {
            const idx = chess.arrows.findIndex((a) => a.from === from && a.to === sq);
            if (idx >= 0) chess.arrows.splice(idx, 1);
            else chess.arrows.push({ from, to: sq });
            renderChessArrows();
          }
        }
        return;
      }
      if (e.button === 0 && chess.drag) {
        finishChessDrag(sq);
      }
    });

    boardEl.addEventListener('pointercancel', () => {
      if (chess.drag) finishChessDrag(-1);
      chess.rightDragFrom = -1;
    });

    const leftCol = h('div', { class: 'ch-left' }, topBar, openingBar, boardWrap, botBar, premoveStrip);

    // Right sidebar controls
    const modeBar = h('div', { class: 'ch-mode-tabs' });
    const modePlayBtn = h('button', { class: 'btn ch-mode-btn' }, '🤖 vs Bot');
    const modeOnlineBtn = h('button', { class: 'btn ch-mode-btn' }, '⚔ Challenge');
    const modeLocalBtn = h('button', { class: 'btn ch-mode-btn' }, '👥 Pass & Play');
    modeBar.append(modePlayBtn, modeOnlineBtn, modeLocalBtn);

    const setupBox = h('div', { class: 'ch-setup-box' });
    const onlineBox = h('div', { class: 'ch-online-box', hidden: true });
    const chatBox = h('div', { class: 'ch-chat-box', hidden: true });
    const movesBox = h('div', { class: 'ch-moves-box' });
    const navBar = h('div', { class: 'ch-nav-bar' });
    const actionBar = h('div', { class: 'ch-action-bar' });
    const prefsBar = h('div', { class: 'ch-prefs-bar' });
    const reviewOverlay = h('div', { class: 'ch-review-overlay', hidden: true });
    reviewOverlay.addEventListener('click', (event) => { if (event.target === reviewOverlay) closeChessReview(); });
    document.addEventListener('keydown', (event) => {
      if (!chess.review.open || isTypingTarget(event)) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); closeChessReview(); }
      else if (chess.review.busy) return;
      else if (event.code === 'ArrowLeft') { event.preventDefault(); event.stopImmediatePropagation(); if (chess.review.viewMode === 'pv' && chess.review.pvIndex > 0) stepChessReviewPV(-1); else selectChessReviewMove(chess.review.selectedPly - 1); }
      else if (event.code === 'ArrowRight') { event.preventDefault(); event.stopImmediatePropagation(); if (chess.review.viewMode === 'pv') stepChessReviewPV(1); else selectChessReviewMove(chess.review.selectedPly + 1); }
      else if (event.code === 'Home') { event.preventDefault(); event.stopImmediatePropagation(); selectChessReviewMove(0); }
      else if (event.code === 'End') { event.preventDefault(); event.stopImmediatePropagation(); selectChessReviewMove(chess.review.moves.length); }
      else if (event.code === 'KeyF' && !event.repeat) { event.preventDefault(); event.stopImmediatePropagation(); chess.flipped = !chess.flipped; renderChessReviewOverlay(); }
      else if (event.code === 'KeyB' && !event.repeat) { event.preventDefault(); event.stopImmediatePropagation(); toggleChessReviewBest(); }
    }, true);
    const rightCol = h('div', { class: 'ch-right' }, modeBar, setupBox, onlineBox, chatBox, movesBox, navBar, actionBar, prefsBar);
    const arena = h('div', { class: 'ch-arena' }, leftCol, rightCol);
    ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'keydown', 'keyup', 'keypress'].forEach((ev) => reviewOverlay.addEventListener(ev, (e) => e.stopPropagation()));
    reviewOverlay.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    if (shadow && !reviewOverlay.isConnected) shadow.append(reviewOverlay);

    modePlayBtn.addEventListener('click', () => {
      chess.mode = 'bot';
      resetChessGame({ mode: 'bot' });
    });
    modeOnlineBtn.addEventListener('click', () => {
      chess.mode = 'online';
      chessConnectRelay();
      renderChessAll();
    });
    modeLocalBtn.addEventListener('click', () => {
      chess.mode = 'local';
      resetChessGame({ mode: 'local' });
    });

    chess.ui = {
      root: arena,
      topBar, botBar, openingBar, board: boardEl, squares, arrowSvg, promoPopup, resultBanner, premoveStrip,
      modePlayBtn, modeOnlineBtn, modeLocalBtn,
      setupBox, onlineBox, chatBox, movesBox, navBar, actionBar, prefsBar, reviewOverlay,
    };
    renderChessAll();
    return arena;
  }

  function chessRenderPlayerBar(barEl, color, isTop) {
    const timed = chessClockEnabled();
    const isActiveTurn = !chess.result && chess.state.turn === color && (chess.moves.length >= 1 || color === 'w');
    const isBotSide = chess.mode === 'bot' && color !== chess.myColor;
    const botInfo = CHESS_BOTS[S.chess.botLevel] || CHESS_BOTS.casual;

    let name = color === 'w' ? 'White' : 'Black';
    let badge = '';
    if (chess.mode === 'bot') {
      if (isBotSide) { name = `${botInfo.name}`; badge = `${botInfo.elo} · ${botInfo.style}`; }
      else { name = getChessUsername(); badge = 'You'; }
    } else if (chess.mode === 'online') {
      if (color === chess.myColor) { name = getChessUsername(); badge = 'You'; }
      else { name = chess.online.active ? chess.online.oppName : 'Waiting…'; badge = 'Opponent'; }
    } else {
      badge = color === 'w' ? 'P1' : 'P2';
    }

    const viewEntry = chess.viewPly > 0 ? chess.moves[chess.viewPly - 1] : null;
    const captured = viewEntry ? (color === 'w' ? viewEntry.capturedByW : viewEntry.capturedByB) : [];
    const curState = viewEntry ? viewEntry.stateAfter : chess.startState;
    let wMat = 0, bMat = 0;
    for (const p of curState.board) {
      if (!p || p.t === 'k') continue;
      if (p.c === 'w') wMat += CHESS_PIECE_VAL[p.t];
      else bMat += CHESS_PIECE_VAL[p.t];
    }
    const diff = Math.round(((color === 'w' ? wMat - bMat : bMat - wMat)) / 100);
    const sortedCap = captured.slice().sort((a, b) => CHESS_PIECE_VAL[b] - CHESS_PIECE_VAL[a]);
    const capWrap = h('div', { class: 'ch-cap-row' });
    for (const t of sortedCap) {
      const icon = h('span', { class: 'ch-cap-ico' }, createChessPieceSvg(color === 'w' ? 'b' : 'w', t));
      capWrap.append(icon);
    }
    if (diff > 0) capWrap.append(h('span', { class: 'ch-mat-lead' }, '+' + diff));

    const ms = chess.clocks[color];
    const clockEl = h('div', {
      class: 'ch-clock' + (isActiveTurn ? ' active' : '') + (timed && ms < 20000 ? ' low' : ''),
    }, fmtChessClock(ms, timed));
    clockEl.hidden = !timed;

    const avatar = h('div', { class: 'ch-avatar ' + color, title: isBotSide ? botInfo.desc : '' }, isBotSide ? (botInfo.icon || '🤖') : (color === 'w' ? '♔' : '♚'));
    barEl.replaceChildren(
      avatar,
      h('div', { class: 'ch-pinfo' },
        h('div', { class: 'ch-pname-row' }, h('span', { class: 'ch-pname' }, name), badge ? h('span', { class: 'ch-pbadge' }, badge) : null),
        capWrap
      ),
      clockEl
    );
  }

  function renderChessArrows() {
    const svg = chess.ui?.arrowSvg;
    if (!svg) return;
    svg.replaceChildren();
    if (!chess.arrows.length) return;
    const defs = svgEl('defs', {},
      svgEl('marker', { id: 'ch-arrowhead', markerWidth: 4, markerHeight: 4, refX: 2.6, refY: 2, orient: 'auto' },
        svgEl('polygon', { points: '0 0, 4 2, 0 4', fill: 'rgba(255, 170, 0, 0.85)' })
      )
    );
    svg.append(defs);
    const center = (sq) => {
      const r = sq >> 3, c = sq & 7;
      const vr = chess.flipped ? 7 - r : r;
      const vc = chess.flipped ? 7 - c : c;
      return [vc * 100 + 50, vr * 100 + 50];
    };
    for (const a of chess.arrows) {
      const [x1, y1] = center(a.from);
      const [x2, y2] = center(a.to);
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ex = x2 - (dx / len) * 18, ey = y2 - (dy / len) * 18;
      svg.append(svgEl('line', {
        x1, y1, x2: ex, y2: ey,
        stroke: 'rgba(255, 170, 0, 0.82)',
        'stroke-width': 18,
        'stroke-linecap': 'round',
        'marker-end': 'url(#ch-arrowhead)',
      }));
    }
  }

  function renderChessBoard() {
    const u = chess.ui;
    if (!u) return;
    const theme = CHESS_BOARD_THEMES[S.chess.boardTheme] || CHESS_BOARD_THEMES.green;
    const animationStyle = ['arcade', 'classic', 'minimal'].includes(S.chess.animationStyle) ? S.chess.animationStyle : 'arcade';
    u.board.classList.remove('ch-anim-arcade', 'ch-anim-classic', 'ch-anim-minimal');
    u.board.classList.add('ch-anim-' + animationStyle);
    u.board.style.setProperty('--ch-light', theme.light);
    u.board.style.setProperty('--ch-dark', theme.dark);
    u.board.style.setProperty('--ch-coord-l', theme.coordLight);
    u.board.style.setProperty('--ch-coord-d', theme.coordDark);

    const isLive = chess.viewPly === chess.moves.length;
    const viewEntry = chess.viewPly > 0 ? chess.moves[chess.viewPly - 1] : null;
    const viewState = viewEntry ? viewEntry.stateAfter : chess.startState;
    const premoveActive = isPremoveMode() && chess.premoveQueue.length > 0;
    const displayBoard = (isLive && premoveActive) ? buildVirtualPremoveBoard().board : viewState.board;
    const opp = viewState.turn === 'w' ? 'b' : 'w';
    const checkKingSq = chessIsAttacked(viewState.board, viewState.kingSq[viewState.turn], opp) ? viewState.kingSq[viewState.turn] : -1;

    const premoveSquares = new Set();
    if (isLive) {
      for (const pm of chess.premoveQueue) { premoveSquares.add(pm.from); premoveSquares.add(pm.to); }
    }

    const legalTargets = new Set();
    if (isLive && chess.selectedSq >= 0) {
      if (isPremoveMode()) {
        for (const to of chess.legalFromSelected) legalTargets.add(to);
      } else {
        for (const m of chess.legalFromSelected) legalTargets.add(m.to);
      }
    }

    for (let vis = 0; vis < 64; vis++) {
      const vr = vis >> 3, vc = vis & 7;
      const r = chess.flipped ? 7 - vr : vr;
      const c = chess.flipped ? 7 - vc : vc;
      const sq = r * 8 + c;
      const sqEl = u.squares[vis];
      const isLight = ((r + c) & 1) === 0;
      const isLast = viewEntry && (viewEntry.from === sq || viewEntry.to === sq);
      const isLastTo = viewEntry && viewEntry.to === sq;
      const isSel = isLive && chess.selectedSq === sq;
      const isMark = chess.markedSquares.has(sq);
      const isPre = premoveSquares.has(sq);
      const isCheck = sq === checkKingSq;

      sqEl.className = 'ch-sq ' + (isLight ? 'light' : 'dark')
        + (isLast ? ' last' : '')
        + (isLastTo ? ' last-to' + (viewEntry.captured ? ' capture' : '') : '')
        + (isSel ? ' sel' : '')
        + (isMark ? ' mark' : '')
        + (isPre ? ' premove' : '')
        + (isCheck ? ' check' : '');
      sqEl.textContent = '';

      if (vc === 0) sqEl.append(h('span', { class: 'ch-coord rank' }, CHESS_RANKS[r]));
      if (vr === 7) sqEl.append(h('span', { class: 'ch-coord file' }, CHESS_FILES[c]));

      const piece = displayBoard[sq];
      const hideDragged = chess.drag && chess.drag.active && chess.drag.from === sq;
      if (piece && !hideDragged) {
        const pw = h('div', { class: 'ch-piece' + (premoveSquares.has(sq) ? ' premoved' : '') }, createChessPieceSvg(piece.c, piece.t));
        sqEl.append(pw);
      }

      if (S.chess.showDots && legalTargets.has(sq)) {
        const isCap = !!piece;
        sqEl.append(h('div', { class: 'ch-hint ' + (isCap ? 'cap' : 'dot') + (isPremoveMode() ? ' pre' : '') }));
      }
    }

    // Promotion picker
    if (chess.pendingPromo) {
      const { to, isPremove, candidates } = chess.pendingPromo;
      const r = to >> 3, c = to & 7;
      const vc = chess.flipped ? 7 - c : c;
      const vr = chess.flipped ? 7 - r : r;
      const promoColor = isPremove ? chess.myColor : chess.state.turn;
      u.promoPopup.style.left = (vc * 12.5) + '%';
      u.promoPopup.style.top = vr === 0 ? '0%' : '50%';
      u.promoPopup.replaceChildren(
        ...['q', 'n', 'r', 'b'].map((pr) =>
          h('button', {
            class: 'ch-promo-btn',
            onclick: (e) => {
              e.stopPropagation();
              const pp = chess.pendingPromo;
              chess.pendingPromo = null;
              if (pp.isPremove) {
                chess.premoveQueue.push({ from: pp.from, to: pp.to, promo: pr });
                playChessSound('premove');
                renderChessAll();
              } else {
                const chosen = (pp.candidates || []).find((m) => m.promo === pr);
                if (chosen) applyChessMove(chosen);
              }
            },
          }, createChessPieceSvg(promoColor, pr))
        )
      );
      u.promoPopup.hidden = false;
    } else {
      u.promoPopup.hidden = true;
    }

    // Result banner overlay
    if (chess.result && !chess.resultDismissed) {
      u.resultBanner.replaceChildren(
        h('div', { class: 'ch-result-card' },
          h('button', { class: 'ch-res-x', onclick: () => { chess.resultDismissed = true; renderChessBoard(); } }, '✕'),
          h('div', { class: 'ch-res-title' }, chess.result.title),
          h('div', { class: 'ch-res-reason' }, chess.result.reason),
          h('div', { class: 'ch-res-btns' },
            h('button', {
              class: 'btn active',
              onclick: openChessReview,
            }, '📊 Review Game'),
            h('button', {
              class: 'btn active',
              onclick: () => triggerChessRematch(),
            }, chess.mode === 'online' && chess.online.rematchOfferedBy === 'opp' ? 'Accept Rematch' : 'Rematch'),
            h('button', {
              class: 'btn',
              onclick: () => resetChessGame({ mode: chess.mode }),
            }, 'New Game')
          )
        )
      );
      u.resultBanner.hidden = false;
    } else {
      u.resultBanner.hidden = true;
    }

    // Premove strip
    if (chess.premoveQueue.length > 0 && !chess.result) {
      u.premoveStrip.replaceChildren(
        h('span', {}, `${chess.premoveQueue.length} premove${chess.premoveQueue.length > 1 ? 's' : ''} queued · Right-click board to cancel`),
        h('button', { class: 'btn ch-mini-btn', onclick: () => { clearChessPremoves(); renderChessAll(); } }, 'Clear')
      );
      u.premoveStrip.hidden = false;
    } else {
      u.premoveStrip.hidden = true;
    }

    renderChessArrows();
    const topColor = chess.flipped ? 'w' : 'b';
    const botColor = chess.flipped ? 'b' : 'w';
    chessRenderPlayerBar(u.topBar, topColor, true);
    chessRenderPlayerBar(u.botBar, botColor, false);
  }

  function triggerChessRematch() {
    if (chess.mode === 'online' && chess.online.active && chessNet.gameSub) {
      if (chess.online.rematchOfferedBy === 'opp') {
        const nextId = 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        chessPublish(chessNet.gameSub, { type: 'rematch_accept', gameId: chess.online.gameId, senderId: chessNet.id, nextGameId: nextId });
        const nextMyColor = chess.myColor === 'w' ? 'b' : 'w';
        startOnlineChessMatch({ gameId: nextId, myColor: nextMyColor, oppId: chess.online.oppId, oppName: chess.online.oppName, tc: chess.timeControl });
      } else {
        chess.online.rematchOfferedBy = 'me';
        const nextId = 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        chessPublish(chessNet.gameSub, { type: 'rematch_offer', gameId: chess.online.gameId, senderId: chessNet.id, nextGameId: nextId });
        toast('Rematch offer sent!');
        renderChessAll();
      }
      return;
    }
    const nextColor = chess.mode === 'bot' ? (chess.myColor === 'w' ? 'b' : 'w') : 'w';
    resetChessGame({ mode: chess.mode, myColor: nextColor });
  }

  function chessRenderOnlinePanel() {
    const u = chess.ui;
    if (!u) return;
    if (chess.mode !== 'online') {
      u.onlineBox.hidden = true;
      return;
    }
    u.onlineBox.hidden = false;
    const statusMap = {
      offline: ['Offline', ''],
      connecting: ['Connecting…', 'warn'],
      online: [`Online · ${chessNet.peers.size} other${chessNet.peers.size === 1 ? '' : 's'}`, 'on'],
      error: ['Relay unreachable', 'error'],
    };
    const [stText, stTone] = statusMap[chessNet.status] || statusMap.offline;

    const activeFocusId = shadow?.activeElement?.dataset?.chField || '';
    const nameInput = h('input', {
      type: 'text',
      value: S.chess.username || '',
      placeholder: getChessUsername(),
      maxlength: 16,
      'data-ch-field': 'username',
      style: 'flex:1; min-width:0; padding:5px 8px; font-size:12px;',
    });
    nameInput.addEventListener('input', () => {
      S.chess.username = nameInput.value.slice(0, 16);
      save();
    });
    nameInput.addEventListener('blur', () => chessPublishPresence(false));

    const stayCheck = h('input', { type: 'checkbox' });
    stayCheck.checked = !!S.chess.stayOnline;
    stayCheck.addEventListener('change', () => {
      S.chess.stayOnline = stayCheck.checked;
      save();
    });

    const codeInput = h('input', {
      type: 'text',
      placeholder: 'Enter code…',
      maxlength: 8,
      'data-ch-field': 'roomcode',
      style: 'width:98px; padding:5px 8px; font-size:12px; text-transform:uppercase;',
    });
    codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') joinChessRoomCode(codeInput.value);
    });

    const peersList = h('div', { class: 'ch-peers-list' });
    const peers = [...chessNet.peers.values()].sort((a, b) => (a.status === 'idle' ? -1 : 1) - (b.status === 'idle' ? -1 : 1));
    if (!peers.length) {
      peersList.append(h('div', { class: 'ch-empty-note' }, chessNet.status === 'online' ? 'No other Danonane players online right now. Share a Challenge Code with a friend!' : 'Connect to the relay to see online players.'));
    } else {
      for (const p of peers) {
        const isWait = chessNet.pendingOutgoing?.toId === p.id;
        peersList.append(
          h('div', { class: 'ch-peer-row' },
            h('div', { class: 'ch-peer-meta' },
              h('span', { class: 'ch-peer-dot ' + (p.status === 'idle' ? 'idle' : 'busy') }),
              h('span', { class: 'ch-peer-name' }, p.name || 'Player'),
              h('span', { class: 'ch-peer-st' }, p.status === 'playing' ? 'In Game' : 'Idle')
            ),
            h('button', {
              class: 'btn ch-mini-btn' + (isWait ? ' active' : ''),
              disabled: p.status === 'playing',
              onclick: () => sendDirectChessChallenge(p),
            }, isWait ? 'Invited…' : '⚔ Challenge')
          )
        );
      }
    }

    const tcSel = h('select', { style: 'padding:4px 6px; font-size:11px;' },
      Object.entries(CHESS_TIME_CONTROLS).map(([k, v]) => h('option', { value: k }, v.label))
    );
    tcSel.value = S.chess.timeControl || '3+2';
    tcSel.addEventListener('change', () => { S.chess.timeControl = tcSel.value; save(); chessPublishPresence(false); });

    const colorSel = h('select', { style: 'padding:4px 6px; font-size:11px;' },
      [['random', 'Random'], ['w', 'White'], ['b', 'Black']].map(([k, v]) => h('option', { value: k }, v))
    );
    colorSel.value = S.chess.playAs || 'random';
    colorSel.addEventListener('change', () => { S.chess.playAs = colorSel.value; save(); });

    const children = [
      h('div', { class: 'ch-online-head' },
        h('span', { class: 'chip ' + stTone }, stText),
        chessNet.status === 'error' || chessNet.status === 'offline'
          ? h('button', { class: 'btn ch-mini-btn', onclick: () => chessConnectRelay(true) }, 'Reconnect')
          : h('button', { class: 'btn ch-mini-btn', onclick: () => chessConnectRelay(true), title: chessNet.brokerName }, 'Switch Relay')
      ),
      h('div', { class: 'ch-inline-row' }, h('span', { class: 'ch-mini-lbl' }, 'Name'), nameInput, tcSel, colorSel),
      h('div', { class: 'ch-inline-row' },
        h('button', { class: 'btn ch-mini-btn', onclick: () => createChessRoomCode() }, chessNet.roomCode ? `Code: ${chessNet.roomCode}` : '🎲 Create Code'),
        codeInput,
        h('button', { class: 'btn ch-mini-btn', onclick: () => joinChessRoomCode(codeInput.value) }, 'Join')
      ),
      h('label', { class: 'ch-stay-online' }, stayCheck, 'Notify me of challenges even when Chess tab is closed'),
      peersList,
    ];
    u.onlineBox.replaceChildren(...children);
    if (activeFocusId === 'username') nameInput.focus();
    else if (activeFocusId === 'roomcode') codeInput.focus();
  }

  function getChessReviewState(ply) { return !ply ? chess.startState : (chess.moves[ply - 1]?.stateAfter || chess.state); }
  function getChessReviewPVState(row, steps) {
    const base = chessCloneState(getChessReviewState(row.ply - 1)); let last = null;
    for (let i = 0; i < Math.min(steps, (row.pv || []).length); i++) {
      const pvMv = row.pv[i], mv = chessLegalMoves(base).find((m) => m.from === pvMv.from && m.to === pvMv.to && (m.promo || null) === (pvMv.promo || null));
      if (!mv) break; chessMakeInPlace(base, mv); last = { from: mv.from, to: mv.to };
    }
    return { state: base, lastMove: last };
  }
  function getChessReviewExploreState() {
    if (chess.review.exploreState) return chess.review.exploreState;
    const row = chess.review.moves.find((r) => r.ply === chess.review.selectedPly);
    if (row && chess.review.viewMode === 'best') return getChessReviewState(row.ply - 1);
    if (row && chess.review.viewMode === 'pv') return getChessReviewPVState(row, chess.review.pvIndex).state;
    return getChessReviewState(chess.review.selectedPly);
  }
  function applyChessReviewMove(from, to) {
    const state = getChessReviewExploreState(), legal = chessLegalMoves(state);
    const move = legal.find((m) => m.from === from && m.to === to && (!m.promo || m.promo === 'q')) || legal.find((m) => m.from === from && m.to === to);
    if (!move) return false;
    const next = chessCloneState(state); chessMakeInPlace(next, move);
    Object.assign(chess.review, { exploreState: next, exploreLast: { from: move.from, to: move.to }, exploreSelected: -1 });
    renderChessAll(); animateReviewPiecePath(move.from, move.to); return true;
  }
  function selectChessReviewSquare(sq) {
    if (chess.review.exploreSelected >= 0 && applyChessReviewMove(chess.review.exploreSelected, sq)) return;
    const state = getChessReviewExploreState(); chess.review.exploreSelected = state.board[sq]?.c === state.turn ? sq : -1; renderChessAll();
  }
  function chessReviewSqFromPoint(event, board) {
    const rect = board.getBoundingClientRect(), col = clamp(Math.floor(((event.clientX - rect.left) / rect.width) * 8), 0, 7), row = clamp(Math.floor(((event.clientY - rect.top) / rect.height) * 8), 0, 7);
    return (chess.flipped ? 7 - row : row) * 8 + (chess.flipped ? 7 - col : col);
  }
  function animateReviewPiecePath(from, to) {
    const board = chess.ui?.reviewOverlay?.querySelector('.ch-review-board'), target = board?.children[chessVisibleIndex(to)]?.querySelector('.ch-review-piece');
    if (!board || !target) return;
    const size = board.getBoundingClientRect().width / 8, fi = chessVisibleIndex(from), ti = chessVisibleIndex(to);
    const dx = ((fi & 7) - (ti & 7)) * size, dy = ((fi >> 3) - (ti >> 3)) * size, dur = S.chess.animationStyle === 'arcade' ? 300 : S.chess.animationStyle === 'classic' ? 220 : 140;
    target.style.transition = 'none'; target.style.transform = `translate(${dx}px, ${dy}px) scale(.97)`; void target.getBoundingClientRect();
    requestAnimationFrame(() => { if (!target.isConnected) return; target.style.transition = `transform ${dur}ms cubic-bezier(.2,.8,.25,1)`; target.style.transform = 'translate(0,0) scale(1)'; setTimeout(() => { if (target.isConnected) { target.style.transition = ''; target.style.transform = ''; } }, dur + 45); });
  }
  function createChessReviewBoard(ply) {
    const exploring = !!chess.review.exploreState || chess.review.exploreSelected >= 0, rawRow = chess.review.moves.find((r) => r.ply === ply) || null;
    const showingBest = !exploring && rawRow && chess.review.viewMode === 'best', showingPV = !exploring && rawRow && chess.review.viewMode === 'pv';
    let state, lastMove;
    if (chess.review.exploreState) { state = chess.review.exploreState; lastMove = chess.review.exploreLast; }
    else if (showingBest) { state = getChessReviewState(ply - 1); lastMove = null; }
    else if (showingPV) { const pvInfo = getChessReviewPVState(rawRow, chess.review.pvIndex); state = pvInfo.state; lastMove = pvInfo.lastMove; }
    else { state = getChessReviewState(ply); lastMove = ply > 0 ? chess.moves[ply - 1] : null; }
    const reviewRow = (!exploring && !showingPV && !showingBest) ? rawRow : null;
    const legalTargets = new Set(chess.review.exploreSelected >= 0 ? chessLegalMoves(state).filter((m) => m.from === chess.review.exploreSelected).map((m) => m.to) : []);
    const board = h('div', { class: 'ch-review-board' }), theme = CHESS_BOARD_THEMES[S.chess.boardTheme] || CHESS_BOARD_THEMES.green;
    board.style.setProperty('--ch-light', theme.light); board.style.setProperty('--ch-dark', theme.dark); board.style.setProperty('--ch-coord-l', theme.coordLight); board.style.setProperty('--ch-coord-d', theme.coordDark);
    for (let vis = 0; vis < 64; vis++) {
      const vr = vis >> 3, vc = vis & 7, r = chess.flipped ? 7 - vr : vr, c = chess.flipped ? 7 - vc : vc, sq = r * 8 + c;
      const cell = h('div', { class: 'ch-review-sq ' + (((r + c) & 1) ? 'dark' : 'light') + (chess.review.exploreSelected === sq ? ' selected' : '') + (legalTargets.has(sq) ? ' legal-target' : '') });
      if (lastMove && (lastMove.from === sq || lastMove.to === sq)) cell.classList.add('last-move');
      if (vc === 0) cell.append(h('span', { class: 'ch-review-coord rank' }, CHESS_RANKS[r]));
      if (vr === 7) cell.append(h('span', { class: 'ch-review-coord file' }, CHESS_FILES[c]));
      const piece = state.board[sq];
      if (piece) cell.append(h('div', { class: 'ch-review-piece' }, createChessPieceSvg(piece.c, piece.t)));
      if (reviewRow && reviewRow.playedTo === sq) cell.append(h('span', { class: 'ch-review-grade ' + reviewRow.label.toLowerCase(), title: reviewRow.label }, chessReviewIcon(reviewRow.label)));
      if (legalTargets.has(sq)) cell.append(h('span', { class: 'ch-review-legal-dot' }));
      board.append(cell);
    }
    board.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; const sq = chessReviewSqFromPoint(e, board), st = getChessReviewExploreState(); if (st.board[sq]?.c === st.turn) { chess.review.dragFrom = sq; try { board.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); } });
    board.addEventListener('pointerup', (e) => { if (e.button !== 0 || chess.review.dragFrom < 0) return; const from = chess.review.dragFrom, to = chessReviewSqFromPoint(e, board); chess.review.dragFrom = -1; chess.review.suppressClick = true; if (!applyChessReviewMove(from, to)) selectChessReviewSquare(to); setTimeout(() => { chess.review.suppressClick = false; }, 0); e.preventDefault(); });
    board.addEventListener('pointercancel', () => { chess.review.dragFrom = -1; });
    board.addEventListener('click', (e) => { if (!chess.review.suppressClick) selectChessReviewSquare(chessReviewSqFromPoint(e, board)); });
    const drawBestArrow = rawRow && rawRow.showAlternative && (showingBest || (!exploring && !showingPV && state.board[rawRow.bestFrom]?.c === rawRow.color && state.board[rawRow.bestFrom]?.t === rawRow.bestPieceType));
    if (drawBestArrow) {
      const arrowSvg = svgEl('svg', { viewBox: '0 0 800 800', class: 'ch-review-arrow' });
      const ctr = (sq) => [(chess.flipped ? 7 - (sq & 7) : (sq & 7)) * 100 + 50, (chess.flipped ? 7 - (sq >> 3) : (sq >> 3)) * 100 + 50];
      const [x1, y1] = ctr(rawRow.bestFrom), [x2, y2] = ctr(rawRow.bestTo), dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, col = showingBest ? '#4ade80' : 'rgba(74,222,128,0.78)';
      arrowSvg.append(svgEl('defs', {}, svgEl('marker', { id: 'ch-review-arrowhead', markerWidth: 5, markerHeight: 5, refX: 3.2, refY: 2.5, orient: 'auto' }, svgEl('polygon', { points: '0 0, 5 2.5, 0 5', fill: col }))), svgEl('line', { x1, y1, x2: x2 - (dx / len) * 20, y2: y2 - (dy / len) * 20, stroke: col, 'stroke-width': showingBest ? 16 : 12, 'stroke-dasharray': showingBest ? '' : '24 16', 'stroke-linecap': 'round', 'marker-end': 'url(#ch-review-arrowhead)' }));
      board.append(arrowSvg);
    }
    return board;
  }
  function createChessReviewGraph(rows) {
    const graph = h('div', { class: 'ch-review-graph' }); graph.append(h('div', { class: 'ch-review-graph-zero' }));
    for (const row of rows) {
      const pos = row.eval >= 0, mag = clamp(Math.abs(row.eval) / 700 * 50, 4, 48);
      graph.append(h('button', { type: 'button', class: 'ch-review-graph-bar ' + (pos ? 'white' : 'black') + (row.ply === chess.review.selectedPly ? ' active' : ''), style: `height:${mag}%;transform:translateY(${pos ? '-50%' : '50%'});`, title: `Move ${Math.ceil(row.ply / 2)}${row.color === 'w' ? '.' : '...'}${row.san} (${row.label}) · ${chessReviewEvalText(row.eval)}`, onclick: () => selectChessReviewMove(row.ply) }));
    }
    return graph;
  }
  function createChessReviewBreakdown() {
    const keys = [
      ['Brilliant','!!','brilliant'],['Great','!','great'],['Best','★','best'],['Excellent','✓','excellent'],
      ['Good','·','good'],['Book','📖','book'],['Inaccuracy','?!','inaccuracy'],['Mistake','?','mistake'],
      ['Miss','×','miss'],['Blunder','??','blunder'],
    ], table = h('div', { class: 'ch-review-breakdown' });
    for (const [label, icon, cls] of keys) {
      const wc = chess.review.counts?.w?.[label] || 0, bc = chess.review.counts?.b?.[label] || 0;
      if (!wc && !bc) continue;
      table.append(h('div', { class: 'ch-rb-row' }, h('span', { class: 'ch-rb-num' }, String(wc)), h('span', { class: 'ch-rb-tag ' + cls }, `${icon} ${label}`), h('span', { class: 'ch-rb-num' }, String(bc))));
    }
    return table;
  }
  function renderChessReviewOverlay() {
    const overlay = chess.ui?.reviewOverlay; if (!overlay) return;
    if (!chess.review.open) { overlay.hidden = true; overlay.replaceChildren(); return; }
    overlay.hidden = false;
    const rows = chess.review.moves || [], selected = rows.find((r) => r.ply === chess.review.selectedPly) || (chess.review.selectedPly === 0 ? null : rows[rows.length - 1]), selectedPly = selected ? selected.ply : 0;
    const moveButtons = rows.map((row) => h('button', { class: 'ch-review-move' + (selected && row.ply === selected.ply ? ' selected' : ''), onclick: () => selectChessReviewMove(row.ply) }, h('span', { class: 'ch-review-num' }, `${Math.ceil(row.ply / 2)}${row.color === 'w' ? '.' : '...'}`), h('span', { class: 'ch-review-san' }, row.san), h('span', { class: 'ch-review-label ' + row.label.toLowerCase() }, `${chessReviewIcon(row.label)} ${row.label}`), h('span', { class: 'ch-review-acc' }, `${row.accuracy}%`)));
    const evalScore = selected ? selected.eval : 0, md = chessMateDistance(evalScore), evalFill = clamp(50 - (md > 0 ? 50 : md < 0 ? -50 : evalScore / 1400 * 50), 5, 95);
    const pvChips = selected && selected.pv?.length && selected.showAlternative ? h('div', { class: 'ch-review-pv' }, h('span', { class: 'ch-review-pv-lbl' }, 'Best line:'), ...selected.pv.slice(0, 6).map((step, idx) => h('button', { type: 'button', class: 'ch-review-pv-btn' + (chess.review.viewMode === 'pv' && chess.review.pvIndex === idx + 1 ? ' active' : ''), onclick: () => { Object.assign(chess.review, { exploreState: null, exploreSelected: -1, viewMode: 'pv', pvIndex: idx + 1 }); renderChessReviewOverlay(); } }, step.san))) : null;
    const coachActions = selected && !chess.review.busy ? h('div', { class: 'ch-review-coach-btns' }, selected.showAlternative ? h('button', { type: 'button', class: 'btn ch-mini-btn' + (chess.review.viewMode === 'best' ? ' active' : ''), onclick: () => toggleChessReviewBest() }, chess.review.viewMode === 'best' ? '↩ Show Played' : `💡 Show ${selected.bestSan} (B)`) : null, selected.showAlternative && selected.pv?.length ? h('button', { type: 'button', class: 'btn ch-mini-btn', onclick: () => stepChessReviewPV(1) }, chess.review.viewMode === 'pv' ? `Next PV (${chess.review.pvIndex}/${selected.pv.length})` : '▶ Best Line') : null, selected.showAlternative ? h('button', { type: 'button', class: 'btn ch-mini-btn', onclick: retryChessReviewMove }, '↺ Retry') : null, chess.review.exploreState || chess.review.viewMode !== 'after' ? h('button', { type: 'button', class: 'btn ch-mini-btn active', onclick: () => selectChessReviewMove(selectedPly) }, 'Return') : null) : null;
    const coach = chess.review.exploreState ? h('div', { class: 'ch-review-coach' }, h('div', { class: 'ch-review-coach-title' }, 'Analysis Board'), h('div', { class: 'ch-review-coach-text' }, 'Try alternative legal moves freely for both sides.'), coachActions) : chess.review.busy ? h('div', { class: 'ch-review-loading' }, h('span', { class: 'ch-review-spinner' }), h('div', { style: 'flex:1;' }, h('div', {}, `Analyzing position… ${chess.review.progress || 0}%`), h('div', { class: 'ch-review-pbar' }, h('div', { class: 'ch-review-pbar-fill', style: `width:${chess.review.progress || 0}%` })))) : h('div', { class: 'ch-review-coach' }, h('div', { class: 'ch-review-coach-title' }, selected ? `Coach · Move ${Math.ceil(selected.ply / 2)}${selected.color === 'w' ? '.' : '...'}${selected.san}` : 'Coach'), selected ? h('div', { class: 'ch-review-live-grade ' + selected.label.toLowerCase() }, `${chessReviewIcon(selected.label)} ${selected.label} · ${selected.accuracy}% acc`) : null, h('div', { class: 'ch-review-coach-text' }, selected ? selected.tip : 'Pick a move from the list or click the evaluation graph.'), pvChips, coachActions);
    const modeSwitch = h('div', { class: 'ch-review-modes' }, h('button', { type: 'button', class: 'btn ch-mini-btn' + (chess.review.mode === 'fast' ? ' active' : ''), onclick: () => buildChessReview('fast') }, 'Fast'), h('button', { type: 'button', class: 'btn ch-mini-btn' + (chess.review.mode === 'deep' ? ' active' : ''), onclick: () => buildChessReview('deep') }, 'Deep'), h('button', { type: 'button', class: 'btn ch-mini-btn', title: 'Flip review board (F)', onclick: () => { chess.flipped = !chess.flipped; renderChessReviewOverlay(); } }, '⇅'), h('button', { class: 'ch-review-close', type: 'button', 'aria-label': 'Close game review', onclick: closeChessReview }, '✕ Close'));
    const wElo = chess.review.perfElo?.w ? `~${chess.review.perfElo.w}` : '—', bElo = chess.review.perfElo?.b ? `~${chess.review.perfElo.b}` : '—';
    overlay.replaceChildren(
      h('div', { class: 'ch-review-card' },
        h('div', { class: 'ch-review-head' },
          h('div', {},
            h('div', { class: 'ch-review-title' }, 'Game Review'),
            h('div', { class: 'ch-review-subtitle' }, chess.review.busy ? `${chess.review.mode === 'deep' ? 'Deep' : 'Fast'} multi-PV analysis` : `Win% accuracy · ACPL · Est. Elo (${chess.review.mode === 'deep' ? 'Deep d7' : 'Fast d4'})`)
          ),
          modeSwitch
        ),
        h('div', { class: 'ch-review-scroll' },
          h('div', { class: 'ch-review-accuracy' },
            h('div', { class: 'ch-review-player white' }, h('div', {}, h('span', {}, 'White'), h('div', { class: 'ch-rp-sub' }, `ACPL ${chess.review.acpl?.w ?? 0} · Est. ${wElo}`)), h('strong', {}, `${chess.review.accuracy.w || 0}%`)),
            h('div', { class: 'ch-review-player black' }, h('div', {}, h('span', {}, 'Black'), h('div', { class: 'ch-rp-sub' }, `ACPL ${chess.review.acpl?.b ?? 0} · Est. ${bElo}`)), h('strong', {}, `${chess.review.accuracy.b || 0}%`))
          ),
          h('div', { class: 'ch-review-stage' },
            h('div', { class: 'ch-review-evalbar' },
              h('div', { class: 'ch-review-eval-black', style: `height:${evalFill}%;` }),
              h('span', { class: 'ch-review-eval-text' }, chessReviewEvalText(evalScore))
            ),
            createChessReviewBoard(selectedPly),
            h('div', { class: 'ch-review-side' },
              h('div', { class: 'ch-review-side-title' }, 'Evaluation (click bar to jump)'),
              createChessReviewGraph(rows),
              coach,
              !chess.review.busy ? createChessReviewBreakdown() : null
            )
          ),
          h('div', { class: 'ch-review-nav' },
            h('button', { class: 'btn ch-review-nav-btn', title: 'Start (Home)', disabled: selectedPly <= 0, onclick: () => selectChessReviewMove(0) }, '⏮'),
            h('button', { class: 'btn ch-review-nav-btn', title: 'Previous (←)', disabled: selectedPly <= 0, onclick: () => selectChessReviewMove(selectedPly - 1) }, '←'),
            h('span', { class: 'ch-review-nav-label' }, selectedPly ? `Move ${selectedPly} / ${rows.length}` : 'Starting position'),
            h('button', { class: 'btn ch-review-nav-btn', title: 'Next (→)', disabled: selectedPly >= rows.length, onclick: () => selectChessReviewMove(selectedPly + 1) }, '→'),
            h('button', { class: 'btn ch-review-nav-btn', title: 'End (End)', disabled: selectedPly >= rows.length, onclick: () => selectChessReviewMove(rows.length) }, '⏭')
          ),
          h('div', { class: 'ch-review-list' }, moveButtons.length ? moveButtons : h('div', { class: 'ch-empty-note' }, 'Moves will appear here once analysis completes.'))
        )
      )
    );

  }
  function renderChessAll() {
    const u = chess.ui;
    if (!u) return;
    u.modePlayBtn.classList.toggle('active', chess.mode === 'bot');
    u.modeOnlineBtn.classList.toggle('active', chess.mode === 'online');
    u.modeLocalBtn.classList.toggle('active', chess.mode === 'local');

    // Setup box (Bot or Local)
    if (chess.mode === 'bot') {
      u.setupBox.hidden = false;
      const activeBot = CHESS_BOTS[S.chess.botLevel] || CHESS_BOTS.casual;
      const botSel = h('select', { style: 'flex:1; min-width:0; padding:5px 8px; font-size:12px;' }, Object.entries(CHESS_BOTS).map(([k, b]) => h('option', { value: k }, `${b.icon || '🤖'} ${b.name} (${b.elo}) · ${b.style}`)));
      botSel.value = CHESS_BOTS[S.chess.botLevel] ? S.chess.botLevel : 'casual';
      botSel.addEventListener('change', () => { S.chess.botLevel = botSel.value; save(); resetChessGame({ mode: 'bot' }); });
      const colSel = h('select', { style: 'padding:5px 6px; font-size:12px;' }, [['random', '🎲'], ['w', '♔ W'], ['b', '♚ B']].map(([k, v]) => h('option', { value: k }, v)));
      colSel.value = S.chess.playAs || 'random';
      colSel.addEventListener('change', () => { S.chess.playAs = colSel.value; save(); resetChessGame({ mode: 'bot' }); });
      u.setupBox.replaceChildren(h('div', { class: 'ch-inline-row' }, botSel, colSel), h('div', { class: 'ch-bot-meta-desc' }, `${activeBot.icon || '🤖'} ${activeBot.desc}`), h('div', { class: 'ch-inline-row' }, h('span', { class: 'ch-bot-clock-note' }, '⏱ Bot games are untimed'), h('button', { class: 'btn active ch-mini-btn', style: 'flex:1;', onclick: () => resetChessGame({ mode: 'bot' }) }, chess.botThinking ? (chess.botDepthLabel ? 'Thinking… ' + chess.botDepthLabel : 'Thinking…') : 'New Bot Game')));
    } else if (chess.mode === 'local') {
      u.setupBox.hidden = false;
      const tcSel = h('select', { style: 'flex:1; padding:5px 6px; font-size:12px;' },
        Object.entries(CHESS_TIME_CONTROLS).map(([k, v]) => h('option', { value: k }, v.label))
      );
      tcSel.value = S.chess.timeControl || '3+2';
      tcSel.addEventListener('change', () => { S.chess.timeControl = tcSel.value; save(); resetChessGame({ mode: 'local' }); });
      const flipCheck = h('input', { type: 'checkbox' });
      flipCheck.checked = !!S.chess.flipLocal;
      flipCheck.addEventListener('change', () => { S.chess.flipLocal = flipCheck.checked; save(); });
      u.setupBox.replaceChildren(
        h('div', { class: 'ch-inline-row' }, tcSel, h('button', { class: 'btn active ch-mini-btn', onclick: () => resetChessGame({ mode: 'local' }) }, 'New Local Game')),
        h('label', { class: 'ch-stay-online' }, flipCheck, 'Auto-flip board after each turn')
      );
    } else {
      u.setupBox.hidden = true;
    }

    chessRenderOnlinePanel();

    // Online draw offer / quick chat box
    if (chess.mode === 'online' && chess.online.active) {
      u.chatBox.hidden = false;
      const nodes = [];
      if (chess.online.drawOfferedBy === 'opp' && !chess.result) {
        nodes.push(
          h('div', { class: 'ch-draw-banner' },
            h('span', {}, `${chess.online.oppName} offers a draw`),
            h('button', { class: 'btn active ch-mini-btn', onclick: () => { chessPublish(chessNet.gameSub, { type: 'draw_accept', gameId: chess.online.gameId, senderId: chessNet.id }); finishChessGame('draw', 'Draw', 'by Mutual Agreement'); } }, 'Accept'),
            h('button', { class: 'btn danger ch-mini-btn', onclick: () => { chess.online.drawOfferedBy = null; chessPublish(chessNet.gameSub, { type: 'draw_decline', gameId: chess.online.gameId, senderId: chessNet.id }); renderChessAll(); } }, 'Decline')
          )
        );
      }
      const chatPills = ['GLHF!', 'Nice move!', 'GG!', 'Rematch?'].map((txt) =>
        h('button', {
          class: 'btn ch-chat-pill',
          onclick: () => {
            chessPublish(chessNet.gameSub, { type: 'chat', gameId: chess.online.gameId, senderId: chessNet.id, text: txt });
            chess.online.lastChat = `You: ${txt}`;
            renderChessAll();
          },
        }, txt)
      );
      nodes.push(h('div', { class: 'ch-chat-row' }, ...chatPills));
      if (chess.online.lastChat) nodes.push(h('div', { class: 'ch-chat-log' }, chess.online.lastChat));
      u.chatBox.replaceChildren(...nodes);
    } else {
      u.chatBox.hidden = true;
    }

    // Move list
    const pairs = [];
    for (let i = 0; i < chess.moves.length; i += 2) {
      const mW = chess.moves[i];
      const mB = chess.moves[i + 1];
      const row = h('div', { class: 'ch-move-row' },
        h('span', { class: 'ch-mnum' }, (i / 2 + 1) + '.'),
        h('button', {
          class: 'ch-mbtn' + (chess.viewPly === i + 1 ? ' cur' : ''),
          onclick: () => { chess.viewPly = i + 1; renderChessAll(); },
        }, mW.san),
        mB ? h('button', {
          class: 'ch-mbtn' + (chess.viewPly === i + 2 ? ' cur' : ''),
          onclick: () => { chess.viewPly = i + 2; renderChessAll(); },
        }, mB.san) : h('span', { class: 'ch-mbtn empty' }, '')
      );
      pairs.push(row);
    }
    if (!pairs.length) pairs.push(h('div', { class: 'ch-empty-note' }, 'Make a move on the board to begin. Right-click squares/drag for arrows, or queue premoves on your opponent’s turn.'));
    u.movesBox.replaceChildren(...pairs);
    if (chess.viewPly === chess.moves.length) u.movesBox.scrollTop = u.movesBox.scrollHeight;

    // Navigation bar
    u.navBar.replaceChildren(
      h('button', { class: 'btn ch-nav-btn', title: 'First move', disabled: chess.viewPly === 0, onclick: () => { chess.viewPly = 0; renderChessAll(); } }, '⏮'),
      h('button', { class: 'btn ch-nav-btn', title: 'Previous move (Left Arrow)', disabled: chess.viewPly === 0, onclick: () => { chess.viewPly = Math.max(0, chess.viewPly - 1); renderChessAll(); } }, '◀'),
      h('button', { class: 'btn ch-nav-btn', title: 'Next move (Right Arrow)', disabled: chess.viewPly >= chess.moves.length, onclick: () => { chess.viewPly = Math.min(chess.moves.length, chess.viewPly + 1); renderChessAll(); } }, '▶'),
      h('button', { class: 'btn ch-nav-btn', title: 'Live position', disabled: chess.viewPly >= chess.moves.length, onclick: () => { chess.viewPly = chess.moves.length; renderChessAll(); } }, '⏭'),
      h('button', { class: 'btn ch-nav-btn', title: 'Flip board (F)', onclick: () => { chess.flipped = !chess.flipped; renderChessBoard(); } }, '⇅')
    );

    // Match actions
    const actBtns = [];
    if (!chess.result) {
      if (chess.mode === 'online' && chess.online.active) {
        actBtns.push(h('button', {
          class: 'btn ch-mini-btn',
          disabled: chess.online.drawOfferedBy === 'me' || chess.moves.length < 2,
          onclick: () => {
            chess.online.drawOfferedBy = 'me';
            chessPublish(chessNet.gameSub, { type: 'draw_offer', gameId: chess.online.gameId, senderId: chessNet.id });
            toast('Draw offer sent');
            renderChessAll();
          },
        }, chess.online.drawOfferedBy === 'me' ? 'Draw Sent' : '½ Draw'));
      }
      actBtns.push(h('button', {
        class: 'btn danger ch-mini-btn',
        disabled: chess.moves.length === 0 && chess.mode !== 'online',
        onclick: () => {
          if (chess.mode === 'online' && chess.online.active) {
            if (chess.moves.length < 2) {
              chessPublish(chessNet.gameSub, { type: 'abort', gameId: chess.online.gameId, senderId: chessNet.id });
              finishChessGame('draw', 'Game Aborted', 'You aborted the game');
            } else {
              chessPublish(chessNet.gameSub, { type: 'resign', gameId: chess.online.gameId, senderId: chessNet.id });
              const winner = chess.myColor === 'w' ? 'b' : 'w';
              finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'You resigned');
            }
          } else {
            const loser = chess.mode === 'local' ? chess.state.turn : chess.myColor;
            const winner = loser === 'w' ? 'b' : 'w';
            finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'by Resignation');
          }
        },
      }, chess.moves.length < 2 && chess.mode === 'online' ? '✖ Abort' : '🏳 Resign'));
    } else {
      actBtns.push(
        h('button', { class: 'btn active ch-mini-btn', onclick: openChessReview }, '📊 Review'),
        h('button', { class: 'btn active ch-mini-btn', onclick: () => triggerChessRematch() }, chess.mode === 'online' && chess.online.rematchOfferedBy === 'opp' ? 'Accept Rematch' : '↻ Rematch'),
        h('button', { class: 'btn ch-mini-btn', onclick: () => resetChessGame({ mode: chess.mode }) }, 'New Game')
      );
    }
    u.actionBar.replaceChildren(...actBtns);

    // Quick settings strip
    const themeSel = h('select', { style: 'padding:3px 6px; font-size:11px;' },
      Object.entries(CHESS_BOARD_THEMES).map(([k, t]) => h('option', { value: k }, t.name))
    );
    themeSel.value = S.chess.boardTheme || 'green';
    themeSel.addEventListener('change', () => { S.chess.boardTheme = themeSel.value; save(); renderChessBoard(); });

    const animSel = h('select', { class: 'ch-animation-select', title: 'Piece animation style' },
      [['arcade', 'Arcade motion'], ['classic', 'Classic motion'], ['minimal', 'Minimal motion']].map(([k, label]) => h('option', { value: k }, label))
    );
    animSel.value = S.chess.animationStyle || 'arcade';
    animSel.addEventListener('change', () => { S.chess.animationStyle = animSel.value; save(); renderChessBoard(); });

    const togglePill = (key, label) => h('button', {
      class: 'btn ch-mini-btn' + (S.chess[key] ? ' active' : ''),
      onclick: () => { S.chess[key] = !S.chess[key]; save(); renderChessAll(); },
    }, label);

    u.prefsBar.replaceChildren(
      themeSel,
      animSel,
      togglePill('premoves', 'Premove'),
      togglePill('autoQueen', 'Auto-Q'),
      togglePill('sound', '🔊'),
      h('button', {
        class: 'btn ch-mini-btn',
        title: 'Re-hide the secret Chess tab from the sidebar',
        onclick: () => {
          S.chess.unlocked = false;
          save();
          if (ui.tabBtns.chess) ui.tabBtns.chess.hidden = true;
          activeTab = 'extras';
          renderTab();
          toast('Secret Chess tab hidden again');
        },
      }, 'Hide Tab')
    );

    const opening = chessOpeningInfo(chess.viewPly);
    u.openingBar.replaceChildren(
      h('span', { class: 'ch-opening-kicker' }, opening.eco || 'OPENING'),
      h('span', { class: 'ch-opening-name', title: opening.name }, opening.name),
      opening.ply ? h('span', { class: 'ch-opening-ply' }, `${opening.ply} ply`) : ''
    );
    renderChessBoard();
    renderChessReviewOverlay();
  }

  function tickChessClocks() {
    if (!chess.ui || chess.result || !chessClockEnabled()) return;
    const tcObj = CHESS_TIME_CONTROLS[chess.timeControl] || CHESS_TIME_CONTROLS['3+2'];
    if (!tcObj.baseMs || chess.moves.length < 1 || chess.premoveFiring) {
      chess.clocks.lastTick = performance.now();
      return;
    }
    const now = performance.now();
    const dt = Math.max(0, now - chess.clocks.lastTick);
    chess.clocks.lastTick = now;
    const active = chess.state.turn;
    chess.clocks[active] = Math.max(0, chess.clocks[active] - dt);

    if (chess.clocks[active] < 10000 && !chess.clocks.lowTimeWarned[active] && (chess.mode === 'local' || active === chess.myColor)) {
      chess.clocks.lowTimeWarned[active] = true;
      playChessSound('lowtime');
    }

    if (chess.clocks[active] <= 0) {
      const winner = active === 'w' ? 'b' : 'w';
      if (chess.mode === 'online' && chess.online.active && chessNet.gameSub) {
        if (active === chess.myColor) {
          chessPublish(chessNet.gameSub, { type: 'timeout', gameId: chess.online.gameId, senderId: chessNet.id, loser: chess.myColor, ply: chess.moves.length });
          if (chessTimeoutDraw(chess.state.board, winner)) finishChessGame('draw', 'Draw', 'Timeout vs Insufficient Material');
          else finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'on Time');
          return;
        }
        if (!chess.online.flagCheckSentAt) {
          chess.online.flagCheckSentAt = now;
          chess.online.flagCheckDeadline = now + 2500;
          chessPublish(chessNet.gameSub, { type: 'flag_check', gameId: chess.online.gameId, senderId: chessNet.id, ply: chess.moves.length });
        } else if (now >= chess.online.flagCheckDeadline) {
          chessPublish(chessNet.gameSub, { type: 'timeout', gameId: chess.online.gameId, senderId: chessNet.id, loser: active, ply: chess.moves.length });
          if (chessTimeoutDraw(chess.state.board, winner)) finishChessGame('draw', 'Draw', 'Timeout vs Insufficient Material');
          else finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'on Time');
          return;
        }
      } else {
        if (chessTimeoutDraw(chess.state.board, winner)) finishChessGame('draw', 'Draw', 'Timeout vs Insufficient Material');
        else finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'on Time');
        return;
      }
    }

    if (menuOpen && activeTab === 'chess') {
      const topColor = chess.flipped ? 'w' : 'b';
      const botColor = chess.flipped ? 'b' : 'w';
      const updateBarClock = (bar, col) => {
        const cl = bar?.querySelector('.ch-clock');
        if (cl) {
          cl.textContent = fmtChessClock(chess.clocks[col], true);
          cl.classList.toggle('low', chess.clocks[col] < 20000);
        }
      };
      updateBarClock(chess.ui.topBar, topColor);
      updateBarClock(chess.ui.botBar, botColor);
    }
  }
  /* Shared by both UIs */
  const EMOTE_CSS = `
/* Custom Emote Sound Effects HUD & Searchable Library */
:host(.cinema) .emote-hud { opacity: 0 !important; pointer-events: none !important; }
.emote-hud { display: flex; align-items: center; gap: 5px; padding: 6px 8px; pointer-events: auto !important; }
.em-hud-btn { all: unset; cursor: pointer; min-width: 34px; height: 32px; padding: 0 7px; display: flex; align-items: center; justify-content: center; border-radius: 6px; font-size: 12px; font-weight: 800; background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.1); transition: transform .1s, background .14s; white-space: nowrap; }
.em-hud-btn:hover { background: color-mix(in srgb, var(--accent) 42%, transparent); transform: translateY(-2px); }
.em-hud-btn:active { transform: scale(0.92); }
.em-hud-btn.empty { opacity: 0.38; }
.em-search-bar { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
.em-search-bar input { flex: 1; min-width: 170px; }
.em-filter-row { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
.em-filter-row .btn { padding: 4px 10px; font-size: 11.5px; }
.em-cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 6px; max-height: 290px; overflow-y: auto; padding-right: 3px; }
.em-cat-grid::-webkit-scrollbar { width: 6px; }
.em-cat-grid::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.em-cat-card { display: flex; align-items: center; gap: 8px; padding: 8px 9px; border-radius: 7px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.09); }
.em-cat-card.has-sfx { border-color: color-mix(in srgb, var(--accent) 65%, transparent); }
.em-cat-ico { width: 32px; height: 32px; border-radius: 5px; background: rgba(255,255,255,0.06); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: rgba(255,255,255,0.75); overflow: hidden; flex-shrink: 0; }
.em-cat-ico img { width: 100%; height: 100%; object-fit: contain; display: block; }
.em-cat-meta { flex: 1; min-width: 0; }
.em-cat-name { font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.em-cat-sub { font-size: 10.5px; color: rgba(255,255,255,0.52); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.em-cat-sub.set { color: #b8f5c8; font-weight: 700; }
.em-cat-btns { display: flex; gap: 4px; flex-shrink: 0; }
.em-cat-btns .btn { padding: 4px 8px; font-size: 11px; }
.em-slot-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 6px; }
.em-slot-row { display: grid; grid-template-columns: 126px minmax(0, 1fr) auto; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 7px; background: rgba(0,0,0,0.32); border: 1px solid rgba(255,255,255,0.09); }
.em-slot-key { font-size: 11.5px; font-weight: 800; color: rgba(255,255,255,0.82); }
.em-slot-meta { min-width: 0; font-size: 11.5px; color: rgba(255,255,255,0.58); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.em-slot-meta.set { color: #b8f5c8; font-weight: 700; }
.em-slot-actions { display: flex; align-items: center; gap: 5px; }
.em-slot-actions .btn { padding: 5px 9px; font-size: 11.5px; }
@media (max-width: 600px) { .em-slot-row { grid-template-columns: 1fr; } }
`;

  /* UI 1 (Midnight, saved as 'classic'): layered on top of Modern, so every part is styled in both */
  const CLASSIC_CSS = `
* { font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif; }
.backdrop { background: rgba(4,5,8,0.66); backdrop-filter: blur(3px); }
.win { grid-template-columns: 208px 1fr; color: #d9dce6; background: #0b0d13; border: 6px solid #151923; border-radius: 22px; box-shadow: 0 30px 90px rgba(0,0,0,0.75); }
.side { padding: 14px 12px 8px; background: #0d1017; border-right: 1px solid #1c202c; overflow-y: auto; scrollbar-width: none; }
.side::-webkit-scrollbar { display: none; }
.logo { font-size: 17px; font-weight: 800; letter-spacing: 0.14em; padding: 0 8px; text-shadow: none; background: none; color: #fff; }
.ver { font-size: 10px; letter-spacing: 0.1em; padding: 2px 8px 12px; margin-bottom: 4px; border-bottom: 1px solid #1c202c; }
.tab { position: relative; display: flex; align-items: center; gap: 11px; flex-shrink: 0; padding: 5px 10px; margin-bottom: 1px; border: 0; border-radius: 9px; font-size: 13.5px; font-weight: 500; background: transparent; color: #a3a8b8; }
.tab::before { content: ''; position: static; scale: 1; border-radius: 0; width: 17px; height: 17px; flex: 0 0 auto; background: currentColor; -webkit-mask: var(--ico) center / contain no-repeat; mask: var(--ico) center / contain no-repeat; }
.tab:hover { background: #141823; color: #fff; filter: none; translate: none; }
.tab:active { transform: none; border: 0; }
.tab.active { background: #171c29; color: #fff; }
.tab.active::before { background: var(--accent); }
.tab[data-tab="hud"], .tab[data-tab="crosshair"], .tab[data-tab="debug"] { margin-top: 20px; }
.tab[data-tab="hud"]::after, .tab[data-tab="crosshair"]::after, .tab[data-tab="debug"]::after { position: absolute; left: 10px; top: -16px; font-size: 10px; letter-spacing: 0.1em; font-weight: 700; color: #575d6e; }
.tab[data-tab="hud"]::after { content: 'GAME'; }
.tab[data-tab="crosshair"]::after { content: 'COMMON'; }
.tab[data-tab="debug"]::after { content: 'CLIENT'; }
.tab[data-tab="hud"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2214%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%2021h8M7%209h4M7%2013h7%22/%3E%3C/svg%3E"); }
.tab[data-tab="visuals"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2216%22%20rx%3D%222%22/%3E%3Ccircle%20cx%3D%229%22%20cy%3D%2210%22%20r%3D%221.5%22/%3E%3Cpath%20d%3D%22M21%2016l-5-5-9%209%22/%3E%3C/svg%3E"); }
.tab[data-tab="replay"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%2012a8%208%200%201%200%202.5-5.8M4%204v5h5%22/%3E%3C/svg%3E"); }
.tab[data-tab="music"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M9%2018V5l11-2v13%22/%3E%3Ccircle%20cx%3D%226%22%20cy%3D%2218%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2216%22%20r%3D%223%22/%3E%3C/svg%3E"); }
.tab[data-tab="emotes"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%229%22/%3E%3Cpath%20d%3D%22M8%2014s1.500%202%204%202%204-2%204-2M9%209h.01M15%209h.01%22/%3E%3C/svg%3E"); }
.tab[data-tab="crosshair"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%228%22/%3E%3Cpath%20d%3D%22M12%202v5M12%2017v5M2%2012h5M17%2012h5%22/%3E%3C/svg%3E"); }
.tab[data-tab="interface"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2216%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M3%209h18M9%209v11%22/%3E%3C/svg%3E"); }
.tab[data-tab="extras"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%203l9%205-9%205-9-5%209-5zM3%2013l9%205%209-5%22/%3E%3C/svg%3E"); }
.tab[data-tab="chess"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7%2021h10M8%2017h8M9%2017c3-4-2-5%200-8l3-5%205%206-2%202-3-1c3%202%203%204%203%206%22/%3E%3C/svg%3E"); }
.tab[data-tab="debug"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%2017l6-5-6-5M13%2018h7%22/%3E%3C/svg%3E"); }
.tab[data-tab="settings"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%207h16M4%2017h16%22/%3E%3Ccircle%20cx%3D%229%22%20cy%3D%227%22%20r%3D%222.500%22/%3E%3Ccircle%20cx%3D%2215%22%20cy%3D%2217%22%20r%3D%222.500%22/%3E%3C/svg%3E"); }
.tab[data-tab="changelog"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6%203h9l4%204v14H6zM9%2011h7M9%2015h7%22/%3E%3C/svg%3E"); }
.tab[data-tab="chess"]::before { display: none; }
.hint-foot { color: #575d6e; }
.hint-foot b { color: var(--accent); }
.head { padding: 13px 18px; background: transparent; border-bottom: 1px solid #1c202c; }
.head h2 { font-size: 15px; font-weight: 700; letter-spacing: 0.02em; text-transform: none; text-shadow: none; }
.x { border: 0; background: transparent; color: #7c8294; border-radius: 8px; }
.x:hover { background: #171c29; }
.content { padding: 2px 18px 18px; }
.content::-webkit-scrollbar-thumb { background: #262b3a; border-radius: 8px; }
.section { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #6b7183; border: 0; padding: 0; margin: 16px 6px 8px; }
.row { margin: 0; padding: 10px 14px; min-height: 44px; border-radius: 0; background: #11141d; border: 1px solid #1c202c; border-bottom: 0; }
.row:hover { background: #141824; }
:not(.row) + .row { border-radius: 12px 12px 0 0; }
.row:not(:has(+ .row)) { border-bottom: 1px solid #1c202c; border-radius: 0 0 12px 12px; margin-bottom: 8px; }
:not(.row) + .row:not(:has(+ .row)) { border-radius: 12px; }
.lbl .t { font-size: 13.5px; font-weight: 500; }
.lbl .hint { font-size: 11.5px; color: #6b7183; }
.switch i { width: 36px; height: 20px; border: 0; border-radius: 20px; background: #05060a; }
.switch i::after { top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: #767d90; }
.switch input:checked + i { background: color-mix(in srgb, var(--accent) 45%, #05060a); }
.switch input:checked + i::after { left: 19px; background: var(--accent); }
input[type=range], .replay-timeline { accent-color: var(--accent) !important; }
input[type=text], input[type=search], .em-search-bar input, select { background: #0b0d13; color: #d9dce6; border: 1px solid #232838; border-radius: 8px; }
input[type=text]:focus, select:focus { border-color: var(--accent); }
input[type=color] { border: 0; border-radius: 7px; }
.panel, .panel.replay-hud { background: rgba(11,13,19,0.82); }
.pl-modal, .ch-result-card, .ch-invite { background: #0b0d13; border-color: #232838; }
.em-search-bar input { padding: 7px 10px; font-size: 13px; outline: none; }
.btn { border: 1px solid #232838; border-radius: 8px; font-weight: 600; background: #151a26; color: #d9dce6; }
.btn:hover { border-color: var(--accent); filter: none; translate: none; }
.btn:active { transform: none; }
.btn.active { background: color-mix(in srgb, var(--accent) 22%, #151a26) !important; border-color: var(--accent) !important; }
.sw { border-radius: 50%; }
.note, .changelog-card, .debug-box, .debug-explain, .debug-activity, .music-tab-card, .pl-visualizer, .em-cat-card, .em-slot-row { border-radius: 12px; }
.changelog-card, .debug-box, .debug-explain, .debug-activity, .music-tab-card, .pl-visualizer, .em-cat-card, .em-slot-row { background: #11141d; border-color: #1c202c; }
.debug-term { background: #07080c; border-color: #1c202c; border-radius: 12px; }
.chip { border: 0; border-radius: 20px; background: #1c202c; }
.chip.on { background: color-mix(in srgb, var(--accent) 70%, transparent); }
.toast { background: #11141d; border: 1px solid #232838; border-radius: 10px; }
/* compact window */
.win { width: min(720px, calc(94vw / var(--ui-scale, 1))); height: min(500px, calc(92vh / var(--ui-scale, 1))); grid-template-columns: 164px 1fr; border-width: 1px; border-color: #202534; border-radius: 14px; }
.side { padding: 12px 8px 6px; }
.logo { font-size: 14px; }
.ver { font-size: 9px; padding-bottom: 8px; }
.tab { padding: 4px 9px; gap: 9px; font-size: 12.5px; border-radius: 7px; }
.tab::before { width: 14px; height: 14px; }
.tab[data-tab="hud"], .tab[data-tab="crosshair"], .tab[data-tab="debug"] { margin-top: 17px; }
.tab[data-tab="hud"]::after, .tab[data-tab="crosshair"]::after, .tab[data-tab="debug"]::after { top: -14px; font-size: 9px; }
.hint-foot { font-size: 10px; padding: 6px; }
.head { padding: 8px 14px; }
.head h2 { font-size: 13px; }
.x { width: 26px; height: 26px; }
.content { padding: 0 14px 14px; }
.section { font-size: 10px; margin: 12px 4px 6px; }
.row { padding: 6px 12px; min-height: 36px; }
.lbl .t { font-size: 12.5px; }
.lbl .hint { font-size: 10.5px; margin-top: 0; }
.btn { padding: 5px 11px; font-size: 12px; }
.switch i { width: 30px; height: 17px; }
.switch i::after { width: 11px; height: 11px; }
.switch input:checked + i::after { left: 16px; }
/* motion */
.win::before { content: ''; position: absolute; z-index: 5; left: 0; top: 0; width: 40%; height: 2px; background: linear-gradient(90deg, transparent, var(--accent), #fff, var(--accent), transparent); pointer-events: none; }
:host(.open) .win { animation: mn-open 0.42s cubic-bezier(0.16, 1, 0.3, 1); }
:host(.open) .win::before { animation: mn-sweep 2.8s cubic-bezier(0.6, 0, 0.4, 1) infinite; }
@keyframes mn-open { from { opacity: 0; scale: 0.9; filter: blur(10px); clip-path: inset(45% 0 45% 0 round 14px); } to { clip-path: inset(0 0 0 0 round 14px); } }
@keyframes mn-sweep { from { translate: -100% 0; } to { translate: 250% 0; } }
:host(.open) .tab { animation: mn-slide 0.35s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
:host(.open) .tab:nth-of-type(2n) { animation-delay: 0.04s; }
:host(.open) .tab:nth-of-type(n+6) { animation-delay: 0.09s; }
:host(.open) .tab:nth-of-type(n+10) { animation-delay: 0.14s; }
@keyframes mn-slide { from { opacity: 0; translate: -14px 0; } }
.tab, .tab::before, .row, .btn, .x { transition: background-color 0.18s, color 0.18s, box-shadow 0.22s, border-color 0.18s, translate 0.22s cubic-bezier(0.3, 1.6, 0.5, 1), scale 0.22s cubic-bezier(0.3, 1.6, 0.5, 1), rotate 0.3s; }
.tab:hover { translate: 3px 0; }
.tab:hover::before { rotate: -12deg; scale: 1.2; }
.tab.active { box-shadow: inset 2px 0 0 var(--accent), inset 22px 0 24px -22px var(--accent); }
.tab.active::before { animation: mn-pop 0.45s cubic-bezier(0.3, 1.8, 0.5, 1); }
@keyframes mn-pop { from { scale: 0.3; rotate: -90deg; } }
.content.enter > * { animation: mn-row 0.4s cubic-bezier(0.16, 1, 0.3, 1) backwards; animation-delay: calc(var(--i, 0) * 30ms); }
@keyframes mn-row { from { opacity: 0; translate: 26px 0; filter: blur(4px); } }
.row:hover { box-shadow: inset 2px 0 0 var(--accent), inset 60px 0 50px -50px color-mix(in srgb, var(--accent) 45%, transparent); }
.switch input:checked + i { animation: mn-ping 0.5s ease-out; }
@keyframes mn-ping { from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 80%, transparent); } to { box-shadow: 0 0 0 9px transparent; } }
.switch:active i::after { width: 15px; }
.btn:hover { translate: 0 -2px; box-shadow: 0 6px 16px -6px var(--accent); }
.btn:active, .x:active { scale: 0.92; }
.x:hover { rotate: 90deg; }
/* on-screen counters: a card by default, a slim pill when set side by side */
.panel.stats { border: 1px solid rgba(255,255,255,0.09); overflow: hidden; }
.panel.stats .stat { flex-direction: row-reverse; align-items: baseline; justify-content: flex-end; gap: 6px; }
.panel.stats .k { font-size: 8.5px; align-self: baseline; }
.panel.stats .v { display: inline-block; min-width: 3ch; font-size: 13px; }
.panel.stats:not(.row) { min-width: 128px; padding: 7px 12px 7px 15px; border-radius: 12px; }
.panel.stats:not(.row) .v { min-width: 76px; white-space: nowrap; font-size: 17px; line-height: 1.35; text-align: left; }
.panel.stats:not(.row) .stat + .stat { border-top: 1px solid rgba(255,255,255,0.05); }
.panel.stats:not(.row)::before { content: ''; position: absolute; left: 0; top: 0; height: 100%; width: 2px; background: linear-gradient(180deg, transparent, var(--accent), #fff, var(--accent), transparent); will-change: transform; animation: mn-rail 2.2s linear infinite; }
:host(.open) .panel.stats:not(.row)::after { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none; background: linear-gradient(115deg, transparent 38%, var(--accent) 47%, #dfe9ff 50%, var(--accent) 53%, transparent 62%) 0 0 / 300% 100%; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: mn-sheen 3.6s linear infinite; }
.panel.stats:not(.row) .stat.ping::after { content: ''; order: -1; width: 13px; height: 10px; margin-left: auto; align-self: center; color: #5b6275; background: linear-gradient(currentColor 0 0) 0 100% / 3px 40%, linear-gradient(currentColor 0 0) 50% 100% / 3px 70%, linear-gradient(currentColor 0 0) 100% 100% / 3px 100%; background-repeat: no-repeat; }
.panel.stats .stat.ping:has(.good)::after { color: #7dffb0; }
.panel.stats .stat.ping:has(.ok)::after { color: #ffd166; }
.panel.stats .stat.ping:has(.bad)::after { color: #ff6b6b; }
@keyframes mn-rail { from { transform: translateY(-100%); } to { transform: translateY(100%); } }
@keyframes mn-sheen { from { background-position: 100% 0; } to { background-position: 0 0; } }
.panel.stats.row:not(.away), :host(.open) .panel.stats.row { display: flex; align-items: center; gap: 12px; padding: 5px 14px 5px 11px; border-radius: 999px; }
.panel.stats.row::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 8px var(--accent); animation: mn-beat 1.6s ease-in-out infinite; }
.panel.stats.row::after { content: ''; position: absolute; left: 0; bottom: 0; width: 45%; height: 1px; background: linear-gradient(90deg, transparent, var(--accent), transparent); animation: mn-sweep 2.4s linear infinite; }
@keyframes mn-beat { 50% { scale: 1.6; opacity: 0.45; } }
.panel.keys, .panel.replay-hud, .panel.hud-music { border: 1px solid rgba(255,255,255,0.09); border-radius: 12px; }
.key { transition: background 0.05s, scale 0.14s cubic-bezier(0.3, 1.8, 0.5, 1), box-shadow 0.14s; }
.key.on { scale: 0.9; }
.toast { border-radius: 999px; }
/* light that follows the pointer, shimmering logo, lines that draw in */
.win { background: radial-gradient(360px 260px at var(--mx, 75%) var(--my, 0%), color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%), #0b0d13; }
.side { background: rgba(13,16,23,0.55); }
.row { background: rgba(17,20,29,0.78); }
.row:hover { background: rgba(23,28,42,0.88); }
.logo { background: linear-gradient(100deg, #fff 35%, var(--accent) 45%, #b9ccff 50%, var(--accent) 55%, #fff 65%) 100% 0 / 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; }
:host(.open) .logo { animation: mn-shine 4.5s ease-in-out infinite; }
@keyframes mn-shine { 0% { background-position: 100% 0; } 55%, 100% { background-position: 0 0; } }
.section { display: flex; align-items: center; gap: 10px; }
.section::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 55%, transparent), transparent); transform-origin: left; }
.content.enter .section::after { animation: mn-draw 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s backwards; }
@keyframes mn-draw { from { scale: 0 1; } }
.head h2.enter { animation: mn-title 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes mn-title { from { opacity: 0; letter-spacing: 0.35em; filter: blur(6px); } }
.switch input:checked + i::after { box-shadow: 0 0 10px var(--accent); }
.pl-visualizer { box-sizing: border-box !important; width: 100%; height: 108px; padding: 0; border-radius: 12px; background: linear-gradient(180deg, #090b11, #0d1120); border-color: #1c2234; }
/* buttons: flat, even height, quiet until pointed at */
.btn { display: inline-flex; align-items: center; justify-content: center; min-height: 30px; white-space: nowrap; letter-spacing: 0.01em; border-color: rgba(255,255,255,0.07); background: rgba(255,255,255,0.045); color: #c9cfdd; }
.btn[hidden] { display: none; }
.btn:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); color: #fff; }
.btn.active { color: #fff; }
.btn:disabled { opacity: 0.3; pointer-events: none; }
.btn.danger:hover { background: rgba(255,88,110,0.16); border-color: rgba(255,88,110,0.6); box-shadow: 0 6px 16px -8px #ff586e; }
.pl-icon { width: 30px; padding: 0 !important; }
.pl-icon .ico { margin: 0; }
.pl-play { background: var(--accent); border-color: var(--accent); color: #fff; }
.pl-tools { padding-bottom: 10px; border-bottom: 1px solid #1b2030; }
.pl-tools .btn { min-height: 26px; background: transparent; border-color: transparent; color: #8b93a8; }
.pl-tools .btn:hover { background: rgba(255,255,255,0.06); border-color: transparent; color: #fff; }
.pl-tools .btn.danger { margin-left: auto; }
.pl-tools .btn.danger:hover { color: #ff8595; background: rgba(255,88,110,0.12); }
/* playlist window */
input[type=text], input[type=search] { border-radius: 8px; }
.pl-search-row input { padding: 7px 10px; }
.pl-head h3 { color: #fff; text-transform: none; font-size: 14px; letter-spacing: 0.01em; }
.pl-head { border-bottom-color: #1b2030; }
.pl-item { background: transparent; border-color: transparent; }
.pl-item:hover { background: rgba(255,255,255,0.04); }
.pl-btn { display: grid; place-items: center; width: 26px; height: 26px; min-width: 0; padding: 0; border: 0; border-radius: 7px; background: transparent; color: #7d869c; }
.pl-btn:hover { background: color-mix(in srgb, var(--accent) 22%, transparent); color: #fff; filter: none; }
.pl-btn .ico { margin: 0; }
/* sliders: thin track filled up to a small glowing thumb */
input[type=range] { -webkit-appearance: none; appearance: none; height: 18px; background: transparent; }
input[type=range]::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: linear-gradient(90deg, var(--accent) var(--fill, 0%), rgba(255,255,255,0.1) var(--fill, 0%)); }
input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; margin-top: -4px; border-radius: 50%; border: 0; background: #fff; box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 45%, transparent); transition: box-shadow 0.18s, scale 0.18s; }
input[type=range]:hover::-webkit-slider-thumb { scale: 1.2; box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 55%, transparent), 0 0 12px var(--accent); }
select { -webkit-appearance: none; appearance: none; cursor: pointer; padding-right: 28px !important; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%238b93a8' stroke-width='1.6'/%3E%3C/svg%3E") !important; background-repeat: no-repeat !important; background-position: right 10px center !important; }
`;

  /* UI 2 (Modern): overrides layered on top of the Classic styles */
  const MODERN_CSS = `
.panel, .panel.replay-hud { background: rgba(12,10,18,0.84); border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid var(--accent); border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
:host(.glow) .panel { box-shadow: 0 8px 24px rgba(0,0,0,0.45), 0 0 18px color-mix(in srgb, var(--accent) 42%, transparent); }
.backdrop { background: radial-gradient(ellipse at center, rgba(24,10,34,0.55), rgba(5,3,10,0.8)); backdrop-filter: blur(4px); }
.win { grid-template-columns: 200px 1fr; color: #ecebf1; background: rgba(14,12,20,0.98); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; box-shadow: 0 30px 90px rgba(0,0,0,0.7), 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent); }
.side { scrollbar-width: none; }
.side::-webkit-scrollbar { display: none; }
.side { padding: 20px 12px 14px; background: linear-gradient(180deg, rgba(255,255,255,0.035), rgba(255,255,255,0)); border-right: 1px solid rgba(255,255,255,0.06); }
.logo { font-weight: 800; letter-spacing: 0.2em; padding: 0 10px 4px; text-shadow: none; background: linear-gradient(90deg, var(--accent), #fff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.ver { color: rgba(255,255,255,0.35); padding: 0 10px 18px; }
.tab { position: relative; padding: 9px 14px; margin-bottom: 3px; border: 0; border-radius: 9px; font-size: 13.5px; font-weight: 400; letter-spacing: 0.06em; background: transparent; color: rgba(255,255,255,0.65); }
.tab:hover { background: rgba(255,255,255,0.05); color: #fff; }
.tab:active { transform: none; border: 0; }
.tab.active { background: color-mix(in srgb, var(--accent) 16%, transparent); color: #fff; font-weight: 700; }
.tab::before { content: ''; position: absolute; left: 0; top: 9px; bottom: 9px; width: 3px; border-radius: 3px; background: var(--accent); scale: 1 0; transition: scale 0.25s cubic-bezier(0.3,1.5,0.5,1); }
.tab.active::before { scale: 1 1; }
.hint-foot { color: rgba(255,255,255,0.35); }
.hint-foot b { color: var(--accent); }
.head { padding: 18px 22px 10px; background: transparent; border: 0; }
.head h2 { font-size: 20px; text-shadow: none; }
.x { border: 0; border-radius: 8px; background: transparent; color: rgba(255,255,255,0.55); }
.x:hover { background: rgba(255,255,255,0.08); }
.content { padding: 4px 22px 22px; }
.content::-webkit-scrollbar-thumb, .pl-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 8px; }
.section { font-size: 11px; letter-spacing: 0.18em; color: var(--accent); border: 0; padding: 0; margin: 16px 4px 8px; }
.row { padding: 10px 14px; border-radius: 11px; background: rgba(255,255,255,0.035); border: 1px solid transparent; }
.row:hover { background: rgba(255,255,255,0.06); border-color: color-mix(in srgb, var(--accent) 22%, transparent); }
.changelog-card { background: rgba(255,255,255,0.035); border-color: color-mix(in srgb, var(--accent) 32%, transparent); }
.lbl .t { font-weight: 600; letter-spacing: 0.02em; }
.lbl .hint { color: rgba(255,255,255,0.42); }
.switch i { border: 0; border-radius: 11px; background: #2b2735; }
.switch i::after { top: 3px; left: 3px; border-radius: 50%; background: #8d8799; }
.switch input:checked + i { background: var(--accent); }
.switch input:checked + i::after { left: 21px; }
input[type=range], .replay-timeline { accent-color: var(--accent) !important; }
input[type=text], input[type=search], input:not([type]), select { background: #221f2c; color: #fff; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; }
input[type=text]:focus, select:focus { border-color: var(--accent); }
input[type=color] { border: 0; border-radius: 7px; }
.btn { border: 0; border-radius: 8px; font-weight: 600; background: rgba(255,255,255,0.08); }
.btn:hover { background: color-mix(in srgb, var(--accent) 35%, transparent); filter: none; }
.btn:active { transform: none; border: 0; }
.btn.active { background: var(--accent) !important; box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 60%, transparent); }
.btn.danger:hover { background: rgba(255,80,80,0.35); }
.sw { border-radius: 50%; }
.sw:hover { scale: 1.15; }
.music-tab-card, .pl-visualizer { border-radius: 12px; background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.05); }
.debug-box { background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.05); border-radius: 12px; }
.debug-head { border-color: rgba(255,255,255,0.06); }
.chip { border: 0; border-radius: 20px; background: rgba(255,255,255,0.09); }
.chip.on { background: color-mix(in srgb, var(--accent) 80%, transparent); }
.debug-term { background: #0c0a12; border-color: rgba(255,255,255,0.08); border-radius: 12px; }
.pl-modal { background: rgba(14,11,22,0.98); border: 1px solid color-mix(in srgb, var(--accent) 50%, transparent); border-radius: 16px; box-shadow: 0 25px 70px rgba(0,0,0,0.7), 0 0 35px color-mix(in srgb, var(--accent) 30%, transparent); }
.pl-head { background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.06); }
.pl-head h3 { color: var(--accent); }
.pl-item { border-radius: 8px; background: rgba(255,255,255,0.03); border-color: transparent; }
.pl-item.active, .pl-item.drag-over { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent); }
.pl-item-title:hover { color: var(--accent); }
.pl-btn { border: 0; background: rgba(255,255,255,0.08); }
.replay-badge, .rh-btn.active, .rh-btn.play { background: var(--accent); border: 0; }
.replay-badge { border-radius: 5px; }
.rh-btn { border: 0; border-radius: 7px; background: rgba(255,255,255,0.1); }
.rh-btn:active { border: 0; }
.rh-btn.danger { background: rgba(255,80,80,0.45); }
.toast { background: rgba(14,12,20,0.94); border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); border-radius: 10px; }
.ch-setup-box, .ch-online-box, .ch-moves-box, .ch-chat-box, .ch-pbar { background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.08); border-radius: 11px; }
.ch-clock { background: rgba(255,255,255,0.08); border-radius: 7px; }
.ch-clock.active { background: #fff; color: #16141f; }
.ch-clock.active.low { background: #ff4757; color: #fff; }
.ch-result-card, .ch-invite { background: rgba(14,12,20,0.98); border-color: color-mix(in srgb, var(--accent) 50%, transparent); border-radius: 14px; }
`;

  const MODERN_PAGE_CSS = `
.pl-vr-modal { background: rgba(14,12,20,0.98); border: 1px solid color-mix(in srgb, var(--pl-accent) 40%, transparent); border-radius: 16px; }
.pl-vr-head { background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.07); }
.pl-vr-head h3 { color: var(--pl-accent); text-shadow: none; }
.pl-vr-subtitle { color: rgba(255,255,255,0.46); }
.pl-vr-guide { border-color: rgba(255,255,255,0.08); border-left-color: var(--pl-accent); background: rgba(255,255,255,0.035); }
.pl-vr-guide b { color: #fff; }
.pl-vr-item { background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.05); border-radius: 11px; }
.pl-vr-search, .pl-vr-sort { background: #221f2c; border-color: rgba(255,255,255,0.1); border-radius: 8px; }
.pl-vr-search:focus { border-color: var(--pl-accent); }
.pl-vr-btn { background: rgba(255,255,255,0.08); border: 0; border-radius: 8px; }
.pl-vr-btn.green, .pl-vr-btn.active { background: var(--pl-accent); }
.pl-vr-btn.fav-on { background: rgba(255,209,102,0.2); }
`;

  /* Page Global CSS & Vanilla Replays Modal (Light DOM) */
  const gstyle = document.createElement('style');
  gstyle.id = 'pinkline-global-style';
  (document.head || document.documentElement).appendChild(gstyle);
  let menuOpen = false;

  const STATIC_CSS = `
.pl-health-text {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%) translateY(var(--pl-hp-offset-y, 16px));
  height: 22px;
  line-height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: 'Roboto Condensed', 'Segoe UI', Arial, sans-serif;
  font-size: var(--pl-bar-text-size, 18px);
  font-weight: 800;
  letter-spacing: 0.5px;
  z-index: 15;
  pointer-events: none;
  text-shadow: 0 1px 4px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9);
  user-select: none;
}
.pl-boost-display {
  position: absolute;
  bottom: 25px;
  right: 335px;
  color: #FF901A;
  background-color: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(4px);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 144, 26, 0.35);
  font-family: 'Roboto Condensed', Arial, sans-serif;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.5px;
  z-index: 10;
  text-align: center;
  pointer-events: none;
  user-select: none;
  box-shadow: 0 4px 12px rgba(0,0,0,0.45);
}
#pl-low-hp-vignette {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 99;
  box-shadow: inset 0 0 80px rgba(255, 0, 0, 0.55);
  opacity: 0;
  transition: opacity 0.25s ease-in-out;
}
#pl-low-hp-vignette.active {
  opacity: 1;
  animation: pl-vignette-pulse 1.1s infinite alternate;
}
@keyframes pl-vignette-pulse {
  from { opacity: 0.35; }
  to { opacity: 0.8; }
}
/* Native Main Menu Replays Button */
#btn-help.pl-has-replays {
  margin-bottom: 8px !important;
}
#pl-lobby-replays-btn {
  display: block;
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  background-color: #506478;
  border-bottom: 2px solid #2f3b47;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  cursor: pointer;
}
#pl-lobby-replays-btn:hover {
  filter: brightness(1.08);
}

/* Vanilla survev.io-styled Replays Modal */
#pl-vanilla-replays-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Roboto Condensed', Arial, sans-serif;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s ease, visibility 0s linear 0.2s;
}
#pl-vanilla-replays-backdrop.open {
  opacity: 1;
  visibility: visible;
  transition: opacity 0.2s ease;
}
#pl-vanilla-replays-backdrop .pl-vr-modal {
  transform: translateY(14px) scale(0.96);
  transition: transform 0.2s ease;
}
#pl-vanilla-replays-backdrop.open .pl-vr-modal {
  transform: none;
  transition: transform 0.3s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.pl-vr-modal {
  width: min(640px, 94vw);
  max-height: 82vh;
  background: #272722;
  border: 2px solid #141411;
  border-radius: 8px;
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #fff;
}
.pl-vr-head {
  background: #3d4034;
  border-bottom: 2px solid #1a1b15;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pl-vr-head h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  text-shadow: 0 2px 0 rgba(0,0,0,0.45);
}
.pl-vr-title-wrap { min-width: 0; }
.pl-vr-subtitle { margin-top: 3px; color: rgba(255,255,255,0.58); font-size: 12px; font-weight: 400; text-transform: none; letter-spacing: 0; }
.pl-vr-guide { margin: 0 0 12px; padding: 9px 11px; border: 1px solid rgba(255,255,255,0.1); border-left: 3px solid var(--accent, var(--pl-accent, #4f7cff)); border-radius: 6px; background: rgba(0,0,0,0.2); color: rgba(255,255,255,0.68); font-size: 12px; line-height: 1.35; }
.pl-vr-guide b { color: #fff; }
.pl-vr-close {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 5px;
  color: #ddd;
  font-size: 16px;
  font-weight: 700;
  width: 30px;
  height: 30px;
  cursor: pointer;
}
.pl-vr-close:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
}
.pl-vr-body {
  padding: 14px 16px;
  overflow-y: auto;
  flex: 1;
}
.pl-vr-body::-webkit-scrollbar { width: 8px; }
.pl-vr-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.pl-vr-toolbar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.pl-vr-search {
  flex: 1;
  min-width: 180px;
  background: #181814;
  color: #fff;
  border: 1px solid #44453a;
  border-radius: 5px;
  padding: 7px 10px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
}
.pl-vr-search:focus {
  border-color: var(--accent, var(--pl-accent, #4f7cff));
}
.pl-vr-pills {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.pl-vr-btn {
  background: #3d3e35;
  color: #fff;
  border: 1px solid #1b1b17;
  border-bottom: 2px solid #181814;
  border-radius: 5px;
  padding: 6px 11px;
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
}
.pl-vr-btn:hover { filter: brightness(1.12); }
.pl-vr-btn.green {
  background: var(--accent, var(--pl-accent, #4f7cff));
  border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000);
}
.pl-vr-btn.active {
  background: var(--accent, var(--pl-accent, #4f7cff));
  border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000);
}
.pl-vr-btn.fav-on {
  background: #7c6423;
  color: #ffd166;
  border-bottom-color: #4a3b12;
}
.pl-vr-btn.danger:hover {
  background: #8a3434;
}
.pl-vr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 0 12px;
  line-height: 1;
  white-space: nowrap;
}
.pl-vr-btn.pl-vr-star {
  width: 30px;
  padding: 0;
  font-size: 16px;
}
.pl-vr-item-btns { align-items: center; }
.pl-vr-sort { margin-left: auto; background: #181814; color: #fff; border: 1px solid #44453a; border-radius: 5px; height: 30px; padding: 0 8px; font-size: 13px; font-family: inherit; font-weight: 700; outline: none; }
.pl-vr-meta-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.65);
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.pl-vr-item {
  display: flex;
  align-items: stretch;
  flex-direction: column;
  gap: 10px;
  background: rgba(0, 0, 0, 0.34);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  padding: 9px 12px;
  margin-bottom: 7px;
}
.pl-vr-item-info { min-width: 0; width: 100%; }
.pl-vr-item-title {
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pl-vr-item-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.55);
  margin-top: 2px;
}
.pl-vr-item-btns {
  display: flex;
  gap: 5px;
  width: 100%;
  justify-content: flex-end;
  flex-wrap: wrap;
}
@media (max-width: 680px) {
  .pl-vr-modal { width: min(94vw, 520px); max-height: 90vh; }
  .pl-vr-item { align-items: flex-start; flex-direction: column; }
  .pl-vr-item-btns { width: 100%; flex-wrap: wrap; }
}

/* Danonane Custom Emote Sounds — Top-Right Button & Centered Popup above Loadout */
#pl-lo-toggle-btn {
  position: fixed;
  top: 14px;
  right: 14px;
  z-index: 2147483000;
  display: none;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  background: #3d4034;
  border: 2px solid #1a1b15;
  border-bottom: 3px solid var(--pl-accent, var(--accent, var(--pl-accent, #4f7cff)));
  border-radius: 7px;
  color: #fff;
  font-family: 'Roboto Condensed', 'Segoe UI', Arial, sans-serif;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0,0,0,0.65);
}
#pl-lo-toggle-btn:hover { filter: brightness(1.12); }
#pl-lo-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483001;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 18px;
  overflow: hidden;
  background: rgba(6, 5, 11, 0.78);
  backdrop-filter: blur(5px);
}
#pl-loadout-emote-sfx {
  width: min(900px, 95vw);
  max-height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #1a1b16;
  border: 2px solid #11120e;
  border-top: 3px solid var(--pl-accent, var(--accent, var(--pl-accent, #4f7cff)));
  border-radius: 10px;
  color: #fff;
  font-family: 'Roboto Condensed', 'Segoe UI', Arial, sans-serif;
  font-size: 13px;
  box-shadow: 0 22px 60px rgba(0,0,0,0.85);
}
.pl-lo-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  background: #2b2e24;
  border-bottom: 2px solid #141510;
}
.pl-lo-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 12px 14px 14px; }
.pl-lo-scroll::-webkit-scrollbar, .pl-lo-cat-grid::-webkit-scrollbar { width: 7px; }
.pl-lo-scroll::-webkit-scrollbar-thumb, .pl-lo-cat-grid::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.22); border-radius: 4px; }
.pl-lo-title { font-weight: 800; font-size: 15px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--pl-accent, color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 75%, #fff)); }
.pl-lo-controls { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 11.5px; color: rgba(255,255,255,0.82); }
.pl-lo-chip { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 3px 8px; border-radius: 4px; background: #4a4b42; color: #eee; }
.pl-lo-chip.on { background: var(--accent, var(--pl-accent, #4f7cff)); color: #fff; }
.pl-lo-chip.warn { background: #806b2c; color: #ffe29a; }
.pl-lo-chip.error { background: #873e46; color: #ffd1d1; }
.pl-lo-close { appearance: none; cursor: pointer; padding: 5px 11px; border: 1px solid rgba(255,105,172,0.75); border-radius: 5px; background: #362230; color: #fff; font: 800 12px inherit; }
.pl-lo-close:hover { background: #5e2f4b; }
.pl-lo-search-row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-bottom: 8px; }
.pl-lo-search { flex: 1; min-width: 170px; background: #141410; color: #fff; border: 1px solid #44453a; border-radius: 4px; padding: 6px 10px; font-size: 12.5px; font-family: inherit; outline: none; }
.pl-lo-search:focus { border-color: var(--pl-accent, var(--accent, var(--pl-accent, #4f7cff))); }
.pl-lo-cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 6px; max-height: 290px; overflow-y: auto; margin-bottom: 10px; padding-right: 4px; }
.pl-lo-cat-card { display: flex; align-items: center; gap: 7px; padding: 6px 8px; border-radius: 5px; background: rgba(0,0,0,0.42); border: 1px solid rgba(255,255,255,0.1); }
.pl-lo-cat-card.has-sfx { border-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 78%, transparent); }
.pl-lo-cat-ico { width: 28px; height: 28px; border-radius: 4px; background: rgba(255,255,255,0.06); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; overflow: hidden; flex-shrink: 0; }
.pl-lo-cat-ico img { width: 100%; height: 100%; object-fit: contain; display: block; }
.pl-lo-cat-meta { flex: 1; min-width: 0; }
.pl-lo-cat-name { font-size: 11.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-lo-cat-sub { font-size: 10px; color: rgba(255,255,255,0.55); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-lo-cat-sub.set { color: #b8f5c8; font-weight: 700; }
.pl-lo-section-lbl { font-size: 10.5px; font-weight: 800; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.05em; margin: 8px 0 5px; }
.pl-lo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(195px, 1fr)); gap: 6px; }
.pl-lo-slot { display: flex; flex-direction: column; gap: 4px; padding: 7px 8px; border-radius: 5px; background: rgba(0,0,0,0.38); border: 1px solid rgba(255,255,255,0.1); }
.pl-lo-slot-lbl { font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.9); text-transform: uppercase; }
.pl-lo-slot-file { font-size: 11px; color: rgba(255,255,255,0.58); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-lo-slot-btns { display: flex; gap: 4px; margin-top: 2px; }
.pl-lo-btn { appearance: none; cursor: pointer; border: 0; border-bottom: 2px solid #22231c; border-radius: 3px; background: #4a4b42; color: #fff; font-family: inherit; font-size: 11.5px; font-weight: 700; padding: 4px 8px; line-height: 1.2; }
.pl-lo-btn:hover { filter: brightness(1.14); }
.pl-lo-btn.up, .pl-lo-btn.active { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.pl-lo-btn.up { flex: 1; }
.pl-lo-btn.del:hover { background: #8a3434; }
.pl-lo-btn:disabled { opacity: 0.35; cursor: default; }
.pl-lo-note { margin-top: 8px; font-size: 11px; color: rgba(255,255,255,0.52); }
.pl-lo-room { width: 78px; background: #141410; color: #fff; border: 1px solid #44453a; border-radius: 4px; padding: 3px 6px; font-size: 11px; text-transform: uppercase; font-family: inherit; }
html.pl-cinema-mode #ui-top-left,
html.pl-cinema-mode #ui-top-right,
html.pl-cinema-mode #ui-bottom-center-0,
html.pl-cinema-mode #ui-bottom-center-left,
html.pl-cinema-mode #ui-bottom-center-right,
html.pl-cinema-mode #ui-weapon-container,
html.pl-cinema-mode #ui-health-container,
html.pl-cinema-mode #ui-boost-counter,
html.pl-cinema-mode #ui-map-wrapper,
html.pl-cinema-mode #ui-killfeed-wrapper,
html.pl-cinema-mode #ui-kill-leader-container,
html.pl-cinema-mode #ui-leaderboard-wrapper,
html.pl-cinema-mode #ui-top-center-scopes-wrapper,
html.pl-cinema-mode #ui-bottom-center-1,
html.pl-cinema-mode #ui-emote-button,
html.pl-cinema-mode #ui-game,
html.pl-cinema-mode #ui-center,
html.pl-cinema-mode #ui-spectate-options-wrapper,
html.pl-cinema-mode #ui-spectate-options,
html.pl-cinema-mode .ui-stats-container {
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity 0.2s ease;
}
`;

  const CLEANUP_CSS = `
#social-share-block-wrapper, #social-share-block, .account-social,
#btn-social-discord, #btn-social-kofi, a[href*="discord"], a[href*="ko-fi"], a[href*="kofi"],
.social-share, .social-icon, .social-icons, .social-share-block,
#ad-block-left, .ad-block-header, .ad-block-left-center, .ad-block-right-center,
.ad-block-leaderboard-bottom, .ad-block-loadouts-left, .ad-block-med-rect,
.ui-stats-ad-container, #ui-stats-ad-container-desktop, #ui-stats-ad-container-mobile,
#survevio_728x90, #publift-widget-sticky_footer-styles, #publift-widget-sticky_footer,
#leaderboard-front, #adunit, ins.adsbygoogle, iframe[id^="google_ads"], iframe[src*="doubleclick"] {
  display: none !important;
}
`;

  function applyCss() {
    let css =
      STATIC_CSS +
      `:root { --pl-bar-text-size: ${S.hud.barTextSize}px; --pl-hp-offset-y: ${S.hud.hpOffsetY}px; --pl-accent: ${S.accent}; }\n`;
    if (S.ui.hideAds || S.ui.hideSocials) css += CLEANUP_CSS;
    if (S.ui.hideNews) css += '#news-wrapper { display: none !important; }\n';
    if (S.ui.hideKillfeed) css += '#ui-killfeed-wrapper { display: none !important; }\n';
    if (S.ui.hideKillLeader) css += '#ui-kill-leader-container { display: none !important; }\n';

    const title = String(S.visuals.titleText || '').replace(/[\r\n\\"<>]/g, '').trim();
    if (S.visuals.customTitle && title) {
      css += `
#start-row-header { background-image: none !important; position: relative; }
#start-row-header::after {
  content: "${title}";
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  white-space: nowrap; pointer-events: none;
  /* The game gives this area a tiny line height, which cut the letters in half. */
  display: block; width: max-content; line-height: 1.4;
  font-family: 'Roboto Condensed', 'Arial Narrow', Arial, sans-serif;
  font-size: clamp(26px, ${Math.min(5, 75 / title.length).toFixed(2)}vw, 64px); font-weight: 900; font-style: italic; letter-spacing: 0.04em;
  background: linear-gradient(180deg, #ffffff 20%, #ffb3e6 55%, #ff3fa4);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 0 2px #2a0a46) drop-shadow(0 3px 0 #2a0a46) drop-shadow(0 0 16px rgba(255, 63, 164, 0.8));
  padding: 0 0.15em;
}
`;
    }

    if (S.visuals.themeLobbyButtons) {
      css += `
#start-menu, #pass-block, #account-panel {
  background-color: rgba(16, 12, 24, 0.78) !important;
  backdrop-filter: blur(8px) !important;
  border: 1px solid color-mix(in srgb, var(--pl-accent) 45%, transparent) !important;
  box-shadow: 0 8px 28px rgba(0,0,0,0.45) !important;
}
#btn-start-mode-0, #btn-start-mode-1, #btn-start-mode-2,
#btn-customize, #pl-lobby-replays-btn, #start-bottom-right .btn-darken, #start-top-right .btn-darken,
#btn-join-team, #btn-create-team {
  background-color: color-mix(in srgb, var(--pl-accent) 68%, #181422) !important;
  border: 1px solid color-mix(in srgb, var(--pl-accent) 85%, #ffffff) !important;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--pl-accent) 30%, transparent) !important;
}
#btn-start-mode-0:hover, #btn-start-mode-1:hover, #btn-start-mode-2:hover,
#btn-customize:hover, #pl-lobby-replays-btn:hover, #btn-join-team:hover, #btn-create-team:hover,
#start-bottom-right .btn-darken:hover, #start-top-right .btn-darken:hover {
  filter: brightness(1.12);
}
`;
    }
    if (S.visuals.wallpaperEnabled || S.visuals.particlesEnabled) {
      css += `
#pl-lobby-wallpaper {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none !important;
  opacity: var(--pl-wp-opacity, 1);
  display: none;
}
#pl-lobby-wallpaper *,
#pl-wp-dim,
#pl-lobby-particles {
  pointer-events: none !important;
}
body.pl-wp-active #pl-lobby-wallpaper {
  display: block;
}
#pl-lobby-wallpaper img,
#pl-lobby-wallpaper video {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: var(--pl-wp-fit, cover);
  filter: blur(var(--pl-wp-blur, 0px));
  transform: scale(var(--pl-wp-scale, 1));
  transform-origin: center;
}
#pl-wp-dim {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, var(--pl-wp-dim, 0.25));
}
body.pl-wp-active #background {
  background-image: none !important;
  background-color: #0e0c14 !important;
}
body.pl-wp-active #background::before,
body.pl-wp-active #background::after {
  opacity: 0 !important;
}
#pl-lobby-particles {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  display: none;
}
#pl-lobby-particles.pl-pt-ingame {
  z-index: 1;
}
`;
    }
    if (S.visuals.hudGlow) {
      css += `
#ui-map-wrapper {
  box-shadow: 0 0 18px color-mix(in srgb, var(--pl-accent) 55%, transparent) !important;
  border-color: var(--pl-accent) !important;
}
`;
    }
    if (S.crosshair.enabled && !menuOpen && !vanillaModalOpen) {
      const gameCursor = cursorCss(S.crosshair);
      css += `#game-area-wrapper, #game-area-wrapper canvas, #game-area-wrapper * { cursor: ${gameCursor} !important; }\n`;
    }
    css += MODERN_PAGE_CSS;
    if (S.ui.variant !== 'modern') css += '.pl-vr-modal { background: #0b0d13; border-color: #232838; }\n';
    gstyle.textContent = css;
  }
  applyCss();

  /* Shadow DOM Styles */
  const SHADOW_CSS = `
:host { all: initial; }
* { box-sizing: border-box; font-family: 'Roboto Condensed', 'Segoe UI', system-ui, -apple-system, sans-serif; }
[hidden] { display: none !important; }

.panel {
  position: fixed;
  z-index: 2;
  pointer-events: none;
  transform-origin: top left;
  transform: scale(calc(var(--scale, 1) * var(--ui-scale, 1) * var(--size, 1)));
  opacity: var(--opacity, 1);
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(0, 0, 0, 0.45);
  border-radius: 4px;
  padding: 7px 12px;
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.03em;
  user-select: none;
}
:host(.glow) .panel {
  box-shadow: 0 8px 24px rgba(0,0,0,0.45), 0 0 18px color-mix(in srgb, var(--accent) 42%, transparent);
}
.panel.away { display: none; }
.panel.stats.row:not(.away), :host(.open) .panel.stats.row { display: flex; gap: 14px; }
.ico { width: 13px; height: 13px; flex: none; vertical-align: -2px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.ico-play, .ico-prev, .ico-next { fill: currentColor; }
.ico.lead { margin-right: 6px; }
.pl-tools { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.pl-tools .btn { padding: 4px 9px; font-size: 11px; }
.pl-top-bar .btn { padding: 6px 10px; font-size: 12px; }
.grip { display: none; position: absolute; right: 2px; bottom: 2px; width: 11px; height: 11px; cursor: nwse-resize; border-right: 2px solid var(--accent); border-bottom: 2px solid var(--accent); border-radius: 0 0 6px 0; }
:host(.open) .grip { display: block; }
.panel.stats.nobars .stat.ping::after { display: none !important; }
.ui-scales { display: flex; flex-wrap: wrap; gap: 4px; }
.content .hint { font-size: 11.5px; }
.ui-scale-row { flex-wrap: wrap; }
:host(.open) .panel { pointer-events: auto; cursor: move; outline: 1px dashed var(--accent); outline-offset: 2px; }
:host(.open) .panel.away { display: block; }
.stat { display: flex; justify-content: space-between; gap: 16px; line-height: 1.55; }
.k { color: rgba(255, 255, 255, 0.55); font-size: 11px; letter-spacing: 0.14em; align-self: center; }
.v { min-width: 44px; text-align: right; font-variant-numeric: tabular-nums; }
.good { color: #7dffb0; } .ok { color: #ffd166; } .bad { color: #ff6b6b; }

.kgrid { display: grid; grid-template-columns: repeat(3, 36px); gap: 4px; }
.key { height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.08); font-size: 12px; transition: background 0.04s, color 0.04s, box-shadow 0.04s; }
.key.on { background: var(--accent); color: #fff; border-color: transparent; box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 70%, transparent); }
.key.w { grid-column: 2; } .key.a { grid-column: 1; grid-row: 2; } .key.s { grid-column: 2; grid-row: 2; } .key.d { grid-column: 3; grid-row: 2; }
.key.l { grid-column: 1 / 3; grid-row: 3; } .key.r { grid-column: 3; grid-row: 3; }
.cps { margin-top: 6px; text-align: center; font-size: 11px; letter-spacing: 0.14em; color: rgba(255, 255, 255, 0.6); }

/* Cinema Mode */
:host(.cinema) .stats,
:host(.cinema) .keys,
:host(.cinema) .spec-card,
:host(.cinema) .hud-music {
  opacity: 0 !important;
  pointer-events: none !important;
}
:host(.cinema) .replay-hud {
  opacity: 0;
  pointer-events: auto !important;
  transition: opacity 0.2s ease;
}
:host(.cinema) .replay-hud:hover {
  opacity: 1;
  pointer-events: auto !important;
}

/* In-Game Replay HUD (vanilla survev look) */
.btn.fav-on { color: #ffd166 !important; background: rgba(255, 209, 102, 0.18) !important; }
.panel.replay-hud {
  pointer-events: auto !important;
  width: 440px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: none;
  border: 2px solid rgba(0, 0, 0, 0.6);
  border-radius: 4px;
  box-shadow: none;
  font-weight: 700;
}
.replay-hud-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; cursor: move; }
.replay-title { display: flex; align-items: center; gap: 7px; min-width: 0; }
.replay-title-text { font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; opacity: 0.78; white-space: nowrap; }
.replay-hud-help { color: rgba(255,255,255,0.56); font-size: 10px; font-weight: 400; line-height: 1.25; }
.replay-badge {
  background: var(--accent, var(--pl-accent, #4f7cff)); color: #fff; font-size: 11px; font-weight: 800;
  padding: 3px 8px; border-radius: 3px; letter-spacing: 0.08em;
  border-bottom: 2px solid color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); text-transform: uppercase;
}
.replay-timeline-wrap { position: relative; width: 100%; padding-top: 4px; }
.replay-tip { position: absolute; top: -16px; transform: translateX(-50%); background: rgba(0,0,0,0.85); color: #fff; padding: 1px 6px; border-radius: 3px; font-size: 11px; pointer-events: none; z-index: 4; white-space: nowrap; }
.replay-markers { position: relative; height: 10px; margin: 0 6px 2px; }
.replay-pin {
  all: unset; position: absolute; top: 0; width: 9px; height: 9px; border-radius: 50%;
  transform: translateX(-50%); cursor: pointer; background: #ff6073;
  border: 2px solid rgba(255,255,255,0.9); box-shadow: 0 1px 5px rgba(0,0,0,0.75); transition: transform 0.12s, filter 0.12s;
}
.replay-pin.bookmark { background: #ffd166; border-radius: 2px; transform: translateX(-50%) rotate(45deg); }
.replay-pin:hover { transform: translateX(-50%) scale(1.45); filter: brightness(1.15); z-index: 3; }
.replay-pin.bookmark:hover { transform: translateX(-50%) rotate(45deg) scale(1.3); }
.replay-timeline { width: 100% !important; height: 6px; margin: 0; accent-color: var(--accent, var(--pl-accent, #4f7cff)); cursor: pointer; }
.replay-row { display: flex; align-items: center; gap: 4px; }
.replay-row.spread { justify-content: space-between; }
.replay-speeds { display: flex; gap: 3px; }
.rh-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 36px; height: 26px; padding: 0 9px;
  background: #7f7f7f; color: #fff;
  border-bottom: 2px solid #4a4a4a; border-radius: 3px;
  font-size: 12px; font-weight: 700; white-space: nowrap;
}
.rh-btn:hover { filter: brightness(1.12); }
.rh-btn:active { transform: translateY(1px); border-bottom-width: 1px; }
.rh-btn.active { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.rh-btn.play { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); min-width: 56px; }
.rh-btn.danger { background: #a63a3a; border-bottom-color: #6b2222; }
.rh-btn.speed { min-width: 32px; padding: 0 6px; font-size: 11px; }

/* Replay Search & Filter Bar */
.replay-filter-bar { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
.replay-pills { display: flex; gap: 6px; flex-wrap: wrap; }
.replay-pills .btn { padding: 5px 10px; font-size: 11.5px; }
.rbtn { min-width: 34px; height: 30px; padding: 0 12px !important; font-size: 12px !important; display: inline-flex !important; align-items: center; justify-content: center; white-space: nowrap; }
.rbtn.star { width: 30px; min-width: 30px; padding: 0 !important; font-size: 16px !important; }
.replay-card { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 14px; }
.replay-card-info { width: auto; min-width: 0; }
.replay-card-title { font-size: 13px; line-height: 1.25; }
.replay-card-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: nowrap; width: auto; gap: 5px !important; }
.replay-card-actions .rbtn { width: auto; min-width: 54px !important; height: 28px; padding: 0 10px !important; }
.replay-card-actions .rbtn.star { width: 32px; min-width: 32px !important; padding: 0 !important; }
.rbtn.primary { background: var(--accent); color: #fff; }
.rbtn.primary:hover { filter: brightness(1.12); }
@media (max-width: 560px) {
  .replay-card { grid-template-columns: 1fr; gap: 9px; }
  .replay-card-actions { justify-content: flex-start; flex-wrap: wrap; width: 100%; }
}
.changelog-list { display: flex; flex-direction: column; gap: 10px; }
.changelog-card { padding: 13px 14px; border: 1px solid rgba(255,255,255,0.09); border-left: 3px solid var(--accent); border-radius: 10px; background: rgba(255,255,255,0.035); }
.changelog-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.changelog-version { color: var(--accent); font-weight: 800; letter-spacing: 0.06em; }
.changelog-date { color: rgba(255,255,255,0.42); font-size: 11px; }
.changelog-title { margin-top: 5px; font-size: 14px; font-weight: 700; }
.changelog-items { margin: 8px 0 0 17px; padding: 0; color: rgba(255,255,255,0.64); font-size: 12px; line-height: 1.45; }
.changelog-items li + li { margin-top: 3px; }

/* Spectator Health & Adrenaline Card */
.spec-card {
  width: 225px;
  padding: 9px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.spec-head { display: flex; justify-content: space-between; align-items: center; font-size: 11px; letter-spacing: 0.08em; }
.spec-name { color: var(--accent); font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 135px; }
.spec-meta { color: rgba(255,255,255,0.6); font-size: 10px; }
.spec-bar-row { display: flex; align-items: center; gap: 8px; font-size: 11px; }
.spec-bar-lbl { width: 22px; color: rgba(255,255,255,0.65); font-size: 10px; }
.spec-bar-track { flex: 1; height: 7px; border-radius: 4px; background: rgba(255,255,255,0.12); overflow: hidden; }
.spec-bar-hp { height: 100%; width: 100%; background: #4ade80; transition: width 0.08s linear, background 0.15s; }
.spec-bar-ad { height: 100%; width: 0%; background: #ff901a; transition: width 0.08s linear; }
.spec-bar-val { width: 32px; text-align: right; font-variant-numeric: tabular-nums; font-size: 11px; }

/* HUD Mini Player */
.hud-music {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 250px;
  pointer-events: auto !important;
  cursor: pointer;
}
.hud-mthumb { width: 36px; height: 36px; border-radius: 6px; object-fit: cover; background: #222; }
.hud-minfo { flex: 1; min-width: 0; }
.hud-mtitle { font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 700; }
.hud-mtime { font-size: 10px; color: rgba(255,255,255,0.5); }
.hud-mbtns { display: flex; gap: 4px; }
.hud-mbtn { all: unset; cursor: pointer; padding: 4px 6px; border-radius: 6px; background: rgba(255,255,255,0.1); font-size: 11px; transition: background 0.1s; }
.hud-mbtn:hover { background: color-mix(in srgb, var(--accent) 40%, transparent); }
.hud-music { overflow: hidden; }
.hud-mtitle span { display: inline-block; }
.hud-mtitle.scroll span { animation: hud-title var(--time) ease-in-out infinite alternate; }
@keyframes hud-title { 0%, 18% { transform: translateX(0); } 82%, 100% { transform: translateX(var(--shift)); } }
.hud-mbar { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: rgba(255,255,255,0.08); }
.hud-mfill { height: 100%; background: var(--accent); transform-origin: left; transform: scaleX(0); transition: transform 0.45s linear; }
.hud-music.mirrored { flex-direction: row-reverse; }
.hud-music.mirrored .hud-minfo { text-align: right; }
.hud-music.mirrored .hud-mtitle.scroll { text-align: left; }

/* Embedded Tab Music Card */
.music-tab-card {
  display: flex; gap: 14px; align-items: center;
  background: rgba(255,255,255,0.04); border-radius: 12px;
  padding: 12px; margin-bottom: 8px; border: 1px solid rgba(255,255,255,0.06);
}
.music-tab-thumb { width: 72px; height: 72px; border-radius: 8px; object-fit: cover; background: #222; box-shadow: 0 4px 14px rgba(0,0,0,0.5); }
.music-tab-meta { flex: 1; min-width: 0; }
.music-tab-title { font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.music-tab-author { font-size: 12px; color: rgba(255,255,255,0.45); margin-top: 3px; }
.pl-visualizer { box-sizing: content-box !important; width: calc(100% - 22px); height: 52px; display: block; border-radius: 5px; margin: 0 0 8px; padding: 6px 10px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.08); }

/* Dedicated Playlist GUI Modal (vanilla style) */
.pl-modal {
  position: fixed; z-index: 10;
  width: min(560px, calc(100vw - 28px)); max-height: min(680px, calc(100vh - 28px));
  display: flex; flex-direction: column;
  overflow: hidden; color: #fff;
  background: #272722;
  border: 2px solid #141411;
  border-radius: 6px;
  box-shadow: 0 18px 50px rgba(0,0,0,0.8);
  opacity: 0; visibility: hidden; transform: translateY(10px) scale(0.95);
  pointer-events: none; transition: opacity 0.18s ease, transform 0.18s ease, visibility 0s linear 0.18s;
}
.pl-modal.open { opacity: 1; visibility: visible; transform: none; pointer-events: auto; transition: opacity 0.2s ease, transform 0.3s cubic-bezier(0.2, 1.3, 0.4, 1); }
.pl-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 14px; background: #3d4034;
  border-bottom: 2px solid #1a1b15; cursor: move; user-select: none;
}
.pl-head h3 { margin: 0; font-size: 15px; letter-spacing: 0.06em; color: #fff; font-weight: 700; text-transform: uppercase; }
.pl-body { padding: 14px; overflow-y: auto; flex: 1; min-height: 0; }
.pl-body::-webkit-scrollbar { width: 6px; }
.pl-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 6px; }

.pl-top-bar { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; }
.pl-top-bar select { flex: 1; }
.pl-search-row { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.pl-search-row input { flex: 1; min-width: 0; }
.pl-summary { font-size: 11px; color: rgba(255,255,255,0.5); white-space: nowrap; }
.pl-list { margin-top: 8px; }
.pl-item {
  display: flex; align-items: center; gap: 8px;
  padding: 7px 8px; border-radius: 7px;
  background: rgba(0,0,0,0.34); margin-bottom: 4px;
  border: 1px solid rgba(255,255,255,0.08); cursor: grab; transition: background 0.1s, border-color 0.1s, opacity 0.1s;
  user-select: none;
}
.pl-item:active { cursor: grabbing; }
.pl-item.dragging { opacity: 0.35; }
.pl-item.drag-over { border-top: 2px solid var(--accent, var(--pl-accent, #4f7cff)); background: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 18%, transparent); }
.pl-item.active { border-color: var(--accent, var(--pl-accent, #4f7cff)); background: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 16%, transparent); }
.pl-thumb { width: 54px; height: 34px; flex: 0 0 auto; object-fit: cover; border-radius: 4px; background: #181814; }
.pl-item-meta { flex: 1; min-width: 0; cursor: pointer; }
.pl-item-title { min-width: 0; font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-item-author { margin-top: 2px; font-size: 10px; color: rgba(255,255,255,0.48); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-item-title:hover { color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 75%, #fff); }
.pl-item-actions { display: flex; align-items: center; gap: 3px; flex-shrink: 0; }
.pl-btn { all: unset; cursor: pointer; min-width: 24px; padding: 4px 6px; text-align: center; border-radius: 3px; font-size: 10px; background: #4a4b42; border-bottom: 2px solid #2a2b25; }
.pl-btn:hover { filter: brightness(1.15); }
.pl-btn:disabled { opacity: 0.25; cursor: default; }
@media (max-width: 520px) {
  .pl-top-bar select { flex-basis: 100%; }
  .pl-top-bar .btn { flex: 1; }
  .pl-item-actions .move-btn { display: none; }
}

/* Main Settings Window (vanilla survev style) */
.backdrop { position: fixed; inset: 0; z-index: 1; background: rgba(0, 0, 0, 0.62); opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.22s ease, visibility 0s linear 0.22s; }
:host(.open) .backdrop { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity 0.22s ease; }

.win {
  position: fixed; z-index: 3; left: 50%; top: 50%;
  width: min(860px, calc(94vw / var(--ui-scale, 1))); height: min(600px, calc(92vh / var(--ui-scale, 1))); max-height: calc(92vh / var(--ui-scale, 1));
  display: grid; grid-template-columns: 190px 1fr;
  overflow: hidden; color: #fff;
  background: #272722;
  border: 2px solid #141411;
  border-radius: 6px;
  box-shadow: 0 18px 50px rgba(0,0,0,0.8);
  opacity: 0; visibility: hidden; transform: translate(-50%, -46%) scale(calc(var(--ui-scale, 1) * 0.95));
  pointer-events: none; transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.4, 0, 1, 1), visibility 0s linear 0.2s;
}
:host(.open) .win { opacity: 1; visibility: visible; transform: translate(-50%, -50%) scale(var(--ui-scale, 1)); pointer-events: auto; transition: opacity 0.2s ease, transform 0.32s cubic-bezier(0.2, 1.25, 0.4, 1); }
.side { display: flex; flex-direction: column; padding: 14px 10px; background: #1d1e19; border-right: 2px solid #141411; }
.logo { font-weight: 700; font-size: 22px; letter-spacing: 0.12em; padding: 0 6px 2px; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,0.5); }
.ver { font-size: 11px; letter-spacing: 0.12em; color: rgba(255,255,255,0.4); padding: 0 6px 14px; }
.tab { all: unset; cursor: pointer; display: block; box-sizing: border-box; padding: 8px 12px; margin-bottom: 5px; border-radius: 3px; font-size: 14px; font-weight: 700; color: #fff; background: #4a4b42; border-bottom: 2px solid #2a2b25; }
.tab:hover { filter: brightness(1.12); }
.tab:active { transform: translateY(1px); border-bottom-width: 1px; }
.tab.active { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.hint-foot { margin-top: auto; padding: 8px 6px; font-size: 11px; line-height: 1.5; color: rgba(255,255,255,0.4); }
.hint-foot b { color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 75%, #fff); font-weight: 700; }

.main { display: flex; flex-direction: column; min-width: 0; min-height: 0; height: 100%; overflow: hidden; }
.head { display: flex; align-items: center; justify-content: space-between; padding: 12px 18px; background: #3d4034; border-bottom: 2px solid #1a1b15; }
.head h2 { margin: 0; font-size: 18px; letter-spacing: 0.06em; font-weight: 700; text-transform: uppercase; text-shadow: 0 2px 0 rgba(0,0,0,0.45); }
.x { all: unset; cursor: pointer; width: 30px; height: 30px; box-sizing: border-box; border-radius: 5px; display: flex; align-items: center; justify-content: center; color: #ddd; font-size: 15px; font-weight: 700; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.15); }
.x:hover { background: rgba(255,255,255,0.15); color: #fff; }

.content { flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 6px 18px 18px; }
.content::-webkit-scrollbar { width: 8px; }
.content::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.section { font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 75%, #fff); margin: 16px 2px 8px; padding-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.1); font-weight: 700; }
.note { font-size: 12px; line-height: 1.55; color: rgba(255,255,255,0.55); padding: 6px 6px 2px; }
.row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 9px 12px; margin-bottom: 6px; border-radius: 5px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.08); }
.row:hover { background: rgba(0,0,0,0.44); }
.lbl .t { font-size: 14px; font-weight: 700; }
.lbl .hint { font-size: 12px; color: rgba(255,255,255,0.5); margin-top: 2px; }
.ctl { display: flex; align-items: center; gap: 10px; }
.val { min-width: 46px; text-align: right; font-size: 12px; color: rgba(255,255,255,0.7); font-variant-numeric: tabular-nums; }

.switch input { display: none; }
.switch i { display: block; width: 40px; height: 22px; border-radius: 4px; background: #181814; border: 1px solid #44453a; position: relative; transition: background 0.12s; cursor: pointer; box-sizing: border-box; }
.switch i::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 2px; background: #8a8b80; transition: left 0.12s, background 0.12s; }
.switch input:checked + i { background: var(--accent, var(--pl-accent, #4f7cff)); border-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.switch input:checked + i::after { left: 20px; background: #fff; }
input[type=range] { accent-color: var(--accent, var(--pl-accent, #4f7cff)); width: 170px; cursor: pointer; }
input[type=color] { width: 38px; height: 26px; border: 1px solid #44453a; border-radius: 4px; background: none; padding: 0; cursor: pointer; }
input[type=text] { background: #181814; color: #fff; border: 1px solid #44453a; border-radius: 5px; padding: 7px 10px; font-size: 13px; outline: none; }
input[type=text]:focus { border-color: var(--accent, var(--pl-accent, #4f7cff)); }
select { background: #181814; color: #fff; border: 1px solid #44453a; border-radius: 5px; padding: 6px 10px; font-size: 13px; outline: none; }
select:focus { border-color: var(--accent, var(--pl-accent, #4f7cff)); }
.btn { all: unset; cursor: pointer; box-sizing: border-box; padding: 7px 14px; border-radius: 3px; font-size: 13px; font-weight: 700; background: #4a4b42; color: #fff; border-bottom: 2px solid #2a2b25; text-align: center; }
.btn:hover { filter: brightness(1.15); }
.btn:active { transform: translateY(1px); border-bottom-width: 1px; }
.btn.active { background: var(--accent, var(--pl-accent, #4f7cff)) !important; border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000) !important; color: #fff !important; }
.btn.danger:hover { background: #8a3434; border-bottom-color: #5a2020; }
.swatches { display: flex; gap: 7px; }
.sw { all: unset; cursor: pointer; width: 22px; height: 22px; border-radius: 4px; border: 2px solid transparent; }
.sw:hover { filter: brightness(1.2); } .sw.sel { border-color: #fff; }

.preview { display: flex; align-items: center; justify-content: center; height: 130px; margin: 6px 0 8px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.06); background: conic-gradient(#2a2733 25%, #1f1c28 0 50%, #2a2733 0 75%, #1f1c28 0) 0 0 / 22px 22px; }

.debug-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.debug-overview { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.debug-explain { min-width: 0; padding: 9px 11px; border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid rgba(255,255,255,0.2); border-radius: 6px; background: rgba(0,0,0,0.28); }
.debug-explain-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; }
.debug-explain-text { margin-top: 5px; color: rgba(255,255,255,0.58); font-size: 11px; line-height: 1.4; }
.debug-activity { display: flex; flex-direction: column; gap: 5px; padding: 9px 11px; border: 1px solid rgba(255,255,255,0.08); border-radius: 6px; background: rgba(0,0,0,0.28); }
.debug-activity-line { display: flex; align-items: flex-start; gap: 8px; color: rgba(255,255,255,0.72); font-size: 12px; line-height: 1.4; }
.debug-activity-dot { width: 7px; height: 7px; flex: 0 0 auto; margin-top: 4px; border-radius: 50%; background: #777; box-shadow: 0 0 0 2px rgba(255,255,255,0.06); }
.debug-activity-dot.on { background: var(--accent); box-shadow: 0 0 8px color-mix(in srgb, var(--accent) 70%, transparent); }
.debug-box { min-width: 0; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.08); border-radius: 5px; padding: 9px 12px; }
.debug-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; padding-bottom: 6px; margin-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.08); }
.chip { font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; padding: 2px 7px; border-radius: 3px; background: #4a4b42; border-bottom: 2px solid #2a2b25; }
.chip.on { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.chip.warn { background: #806b2c; border-bottom-color: #5e4d1c; color: #ffe29a; }
.chip.error { background: #873e46; border-bottom-color: #5b252b; color: #ffd1d1; }
.debug-kv { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; line-height: 1.75; color: rgba(255,255,255,0.5); }
.debug-kv b { color: #fff; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.debug-term { background: #181814; border: 1px solid #44453a; border-radius: 5px; padding: 8px 4px; margin-bottom: 6px; height: 190px; overflow-y: auto; }
.debug-term::-webkit-scrollbar { width: 8px; }
.debug-term::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.log-line { font-family: ui-monospace, Consolas, monospace; font-size: 11px; line-height: 1.6; padding: 0 8px; color: rgba(255,255,255,0.72); white-space: pre-wrap; word-break: break-word; border-left: 2px solid transparent; }
.log-line.warn { color: #ffd166; border-left-color: #ffd166; }
.log-line.error { color: #ff8a8a; border-left-color: #ff6b6b; background: rgba(255,107,107,0.08); }
.log-line.debug { color: rgba(255,255,255,0.45); }
.log-time { color: rgba(255,255,255,0.38); margin-right: 8px; font-variant-numeric: tabular-nums; }
.log-src { display: inline-block; min-width: 46px; margin-right: 8px; font-size: 9px; font-weight: 700; letter-spacing: 0.08em; color: var(--accent); }
.log-line.src-console .log-src { color: #7fb3ff; }
.log-line.src-error .log-src { color: #ff8a8a; }
.debug-term { height: 260px; min-height: 120px; resize: vertical; }
.debug-console { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.debug-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.debug-toolbar .btn { text-transform: capitalize; }
.debug-count { margin: 0 2px; }

.toast {
  position: fixed; z-index: 20; left: 50%; bottom: 42px;
  transform: translate(-50%, 10px); opacity: 0; pointer-events: none;
  padding: 9px 18px; border-radius: 4px; background: rgba(0, 0, 0, 0.82);
  border: 2px solid #141411;
  color: #fff; font-size: 13px; font-weight: 700; letter-spacing: 0.03em;
  transition: opacity 0.22s ease, transform 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.toast.show { opacity: 1; transform: translate(-50%, 0); }

/* Motion */
.content.enter > * { animation: row-in 0.28s cubic-bezier(0.2, 0.8, 0.3, 1) backwards; animation-delay: calc(var(--i, 0) * 22ms); }
.head h2.enter { animation: title-in 0.25s ease; }
@keyframes row-in { from { opacity: 0; translate: 0 10px; } }
@keyframes title-in { from { opacity: 0; translate: -8px 0; } }
.panel:not([hidden]) { animation: panel-in 0.25s ease; }
@keyframes panel-in { from { opacity: 0; translate: 0 8px; } }
.tab, .btn, .x, .sw, .hud-mbtn, .pl-btn { transition: background-color 0.15s, filter 0.15s, translate 0.15s, scale 0.1s, box-shadow 0.15s; }
.tab:hover { translate: 3px 0; }
.btn:hover { translate: 0 -1px; }
.btn:active, .x:active, .sw:active, .hud-mbtn:active { scale: 0.95; }
.switch i, .switch i::after { transition: left 0.22s cubic-bezier(0.3, 1.5, 0.5, 1), background-color 0.18s, border-color 0.18s !important; }
.row { transition: background-color 0.15s, border-color 0.15s; }
@media (prefers-reduced-motion: reduce) { *, *::after { animation-duration: 0.01ms !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; } }

/* Secret Easter Egg Trigger & Chess.com Arena */
.ch-secret-wrap { margin-top: 26px; display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 6px; border: 1px dashed rgba(255,255,255,0.07); opacity: 0.45; transition: opacity 0.2s, border-color 0.2s; }
.ch-secret-wrap:hover { opacity: 0.95; border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
.ch-secret-hint { font-size: 11px; color: rgba(255,255,255,0.48); letter-spacing: 0.04em; }
.ch-secret-btn { all: unset; cursor: pointer; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 6px; font-size: 17px; color: rgba(255,255,255,0.75); background: rgba(255,255,255,0.06); transition: transform 0.16s, background-color 0.16s, color 0.16s, box-shadow 0.16s; }
.ch-secret-btn:hover { transform: scale(1.14) rotate(-6deg); background: var(--accent); color: #fff; box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 60%, transparent); }

.win.chess-mode { width: min(1040px, calc(96vw / var(--ui-scale, 1))); height: min(690px, calc(94vh / var(--ui-scale, 1))); }
.win.chess-mode .content { overflow-y: auto; padding-top: 10px; }
.ch-arena { position: relative; display: grid; grid-template-columns: auto minmax(280px, 1fr); gap: 14px; align-items: start; }
@media (max-width: 820px) { .ch-arena { grid-template-columns: 1fr; } }

.ch-left { display: flex; flex-direction: column; gap: 6px; align-items: center; }
.ch-pbar { width: min(456px, 50vh, 84vw); min-width: 272px; display: flex; align-items: center; gap: 9px; padding: 6px 9px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.09); border-radius: 6px; }
.ch-opening-bar { width: min(456px, 50vh, 84vw); min-width: 272px; min-height: 23px; box-sizing: border-box; display: flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 6px; background: rgba(0,0,0,0.28); border: 1px solid rgba(255,255,255,0.07); }
.ch-opening-kicker { font-size: 8px; font-weight: 900; letter-spacing: .12em; color: var(--accent); }
.ch-opening-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.84); }
.ch-opening-ply { margin-left: auto; font-size: 9px; color: rgba(255,255,255,0.42); font-variant-numeric: tabular-nums; }
.ch-avatar { width: 28px; height: 28px; border-radius: 5px; display: flex; align-items: center; justify-content: center; font-size: 16px; background: rgba(255,255,255,0.1); flex-shrink: 0; }
.ch-avatar.w { background: #e8e6df; color: #1d1d20; }
.ch-avatar.b { background: #26252b; color: #f5f5f5; border: 1px solid rgba(255,255,255,0.16); }
.ch-pinfo { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.ch-pname-row { display: flex; align-items: center; gap: 6px; }
.ch-pname { font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ch-pbadge { font-size: 10px; padding: 1px 5px; border-radius: 4px; background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.75); }
.ch-cap-row { display: flex; align-items: center; flex-wrap: wrap; min-height: 15px; gap: 1px; }
.ch-cap-ico { width: 14px; height: 14px; display: inline-flex; }
.ch-cap-ico .ch-piece-svg { width: 100%; height: 100%; }
.ch-mat-lead { font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.68); margin-left: 3px; }
.ch-clock { font-family: ui-monospace, Consolas, monospace; font-size: 15px; font-weight: 800; padding: 5px 10px; border-radius: 5px; background: rgba(0,0,0,0.45); color: rgba(255,255,255,0.55); min-width: 68px; text-align: center; font-variant-numeric: tabular-nums; }
.ch-clock.active { background: #f2f2ef; color: #1a1a1d; box-shadow: 0 2px 10px rgba(0,0,0,0.35); }
.ch-clock.low { color: #ff6b6b; }
.ch-clock.active.low { background: #d63031; color: #fff; animation: ch-pulse 0.8s infinite alternate; }
@keyframes ch-pulse { from { opacity: 1; } to { opacity: 0.72; } }

.ch-board-wrap { position: relative; width: min(456px, 50vh, 84vw); height: min(456px, 50vh, 84vw); min-width: 272px; min-height: 272px; border-radius: 4px; overflow: hidden; box-shadow: 0 12px 32px rgba(0,0,0,0.55); border: 2px solid rgba(0,0,0,0.55); user-select: none; }
.ch-board { display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); width: 100%; height: 100%; touch-action: none; }
.ch-sq { position: relative; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.ch-sq.light { background: var(--ch-light, #eeeed2); }
.ch-sq.dark { background: var(--ch-dark, #769656); }
.ch-sq.last::before, .ch-sq.sel::before, .ch-sq.mark::before, .ch-sq.premove::before { content: ''; position: absolute; inset: 0; pointer-events: none; }
.ch-sq.last::before { background: rgba(236, 54, 91, 0.12); box-shadow: inset 0 0 0 3px rgba(236, 54, 91, 0.94); }
.ch-sq.sel::before { background: rgba(245, 246, 130, 0.72); }
.ch-sq.premove::before { background: rgba(244, 67, 54, 0.56); }
.ch-sq.mark::before { background: rgba(235, 97, 80, 0.76); }
.ch-sq.check { background-image: radial-gradient(circle, rgba(255, 45, 35, 0.95) 0%, rgba(255, 45, 35, 0.55) 45%, transparent 74%) !important; }

.ch-coord { position: absolute; font-size: 10px; font-weight: 800; line-height: 1; pointer-events: none; z-index: 1; }
.ch-coord.rank { top: 3px; left: 3px; }
.ch-coord.file { bottom: 2px; right: 3px; }
.ch-sq.light .ch-coord { color: var(--ch-coord-l, #769656); }
.ch-sq.dark .ch-coord { color: var(--ch-coord-d, #eeeed2); }

.ch-piece { position: relative; z-index: 2; width: 88%; height: 88%; display: flex; align-items: center; justify-content: center; pointer-events: none; }
.ch-piece.premoved { opacity: 0.88; filter: drop-shadow(0 0 4px rgba(244,67,54,0.6)); }
.ch-piece-svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.35)); }
.ch-drag-ghost { position: fixed; z-index: 30; pointer-events: none; display: flex; align-items: center; justify-content: center; transform: scale(1.12); filter: drop-shadow(0 6px 12px rgba(0,0,0,0.5)); }

.ch-hint { position: absolute; z-index: 3; pointer-events: none; border-radius: 50%; }
.ch-hint.dot { width: 30%; height: 30%; background: rgba(0, 0, 0, 0.18); }
.ch-hint.cap { width: 86%; height: 86%; border: 4.5px solid rgba(0, 0, 0, 0.18); }
.ch-hint.dot.pre { background: rgba(244, 67, 54, 0.45); }
.ch-hint.cap.pre { border-color: rgba(244, 67, 54, 0.48); }

.ch-arrows { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 4; }
.ch-promo { position: absolute; z-index: 6; width: 12.5%; height: 50%; display: flex; flex-direction: column; background: #fff; border-radius: 5px; box-shadow: 0 8px 24px rgba(0,0,0,0.75); overflow: hidden; }
.ch-promo-btn { all: unset; cursor: pointer; flex: 1; display: flex; align-items: center; justify-content: center; padding: 3px; }
.ch-promo-btn:hover { background: #e2e8f0; }

.ch-result-overlay { position: absolute; inset: 0; z-index: 7; background: rgba(0,0,0,0.42); display: flex; align-items: center; justify-content: center; padding: 16px; }
.ch-result-card { position: relative; width: min(260px, 90%); padding: 18px 16px; background: #262522; border: 2px solid #141411; border-radius: 10px; text-align: center; box-shadow: 0 16px 40px rgba(0,0,0,0.75); }
.ch-res-x { all: unset; cursor: pointer; position: absolute; top: 8px; right: 10px; font-size: 13px; color: rgba(255,255,255,0.6); }
.ch-res-x:hover { color: #fff; }
.ch-res-title { font-size: 20px; font-weight: 800; color: #fff; }
.ch-res-reason { font-size: 12px; color: rgba(255,255,255,0.65); margin: 4px 0 14px; }
.ch-res-btns { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
.ch-res-btns .btn { flex: 1 1 96px; min-width: 0; }

.ch-premove-strip { width: min(456px, 50vh, 84vw); display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 10px; border-radius: 5px; background: rgba(244, 67, 54, 0.22); border: 1px solid rgba(244, 67, 54, 0.45); font-size: 11px; color: #ffd6d2; }

.ch-right { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ch-bot-clock-note { flex: 1; min-width: 135px; font-size: 11px; color: rgba(255,255,255,0.58); }
.ch-animation-select { min-width: 112px; padding: 3px 6px; font-size: 11px; }
.ch-mode-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }
.ch-mode-btn { padding: 6px 8px !important; font-size: 12px !important; }
.ch-setup-box, .ch-online-box, .ch-chat-box { display: flex; flex-direction: column; gap: 7px; padding: 9px 10px; border-radius: 6px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.08); }
.ch-inline-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.ch-mini-lbl { font-size: 11px; color: rgba(255,255,255,0.55); font-weight: 700; }
.ch-mini-btn { padding: 4px 9px !important; font-size: 11.5px !important; }
.ch-online-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ch-stay-online { display: flex; align-items: center; gap: 6px; font-size: 11px; color: rgba(255,255,255,0.68); cursor: pointer; }
.ch-stay-online input { accent-color: var(--accent); }
.ch-peers-list { max-height: 125px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
.ch-peer-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 8px; border-radius: 5px; background: rgba(255,255,255,0.04); }
.ch-peer-meta { display: flex; align-items: center; gap: 6px; min-width: 0; }
.ch-peer-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.ch-peer-dot.idle { background: #4ade80; box-shadow: 0 0 6px #4ade80; }
.ch-peer-dot.busy { background: #ffd166; }
.ch-peer-name { font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 115px; }
.ch-peer-st { font-size: 10px; color: rgba(255,255,255,0.48); }
.ch-empty-note { font-size: 11.5px; line-height: 1.45; color: rgba(255,255,255,0.5); padding: 4px 2px; }

.ch-draw-banner { display: flex; align-items: center; gap: 6px; font-size: 12px; padding: 6px 8px; border-radius: 5px; background: rgba(255, 209, 102, 0.14); border: 1px solid rgba(255, 209, 102, 0.35); }
.ch-draw-banner span { flex: 1; font-weight: 700; color: #ffe29a; }
.ch-chat-row { display: flex; gap: 4px; flex-wrap: wrap; }
.ch-chat-pill { padding: 3px 7px !important; font-size: 10.5px !important; }
.ch-chat-log { font-size: 11px; color: rgba(255,255,255,0.72); padding-top: 2px; }

.ch-moves-box { height: 185px; overflow-y: auto; padding: 6px 8px; border-radius: 6px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 2px; }
.ch-moves-box::-webkit-scrollbar, .ch-peers-list::-webkit-scrollbar { width: 6px; }
.ch-moves-box::-webkit-scrollbar-thumb, .ch-peers-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.ch-move-row { display: grid; grid-template-columns: 30px 1fr 1fr; gap: 4px; align-items: center; }
.ch-mnum { font-size: 11px; color: rgba(255,255,255,0.4); font-variant-numeric: tabular-nums; }
.ch-mbtn { all: unset; cursor: pointer; padding: 3px 6px; border-radius: 4px; font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.85); }
.ch-mbtn:hover { background: rgba(255,255,255,0.1); }
.ch-mbtn.cur { background: color-mix(in srgb, var(--accent) 45%, transparent); color: #fff; }
.ch-mbtn.empty { cursor: default; }
.ch-mbtn.empty:hover { background: transparent; }

.ch-nav-bar, .ch-action-bar, .ch-prefs-bar { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.ch-nav-btn { flex: 1; padding: 5px 6px !important; font-size: 12px !important; }
.ch-nav-btn:disabled { opacity: 0.35; cursor: default; }

/* Chess.com-inspired arcade landing effects. The style selector changes only presentation. */
@keyframes ch-arcade-land {
  0% { opacity: 0.45; transform: translateY(-3px) scale(0.94); }
  65% { opacity: 1; transform: translateY(1px) scale(1.025); }
  100% { transform: translateY(0) scale(1); }
}
@keyframes ch-classic-land {
  0% { opacity: 0; transform: translateY(-5px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes ch-capture-flash {
  0% { opacity: 0.35; transform: scale(0.88); }
  100% { opacity: 0; transform: scale(1.05); }
}
.ch-board.ch-anim-arcade .ch-sq.last-to .ch-piece { animation: none; }
.ch-board.ch-anim-classic .ch-sq.last-to .ch-piece { animation: none; }
.ch-board.ch-anim-minimal .ch-sq.last-to .ch-piece { animation: none; }
.ch-sq.last-to.capture::after { content: ''; position: absolute; z-index: 1; width: 80%; height: 80%; border: 2px solid rgba(236,54,91,0.58); border-radius: 50%; pointer-events: none; animation: ch-capture-flash 180ms ease-out both; }

/* Post-game local coach / review panel. */
.ch-bot-meta-desc{font-size:11px;color:rgba(255,255,255,0.62);line-height:1.3;padding:0 2px}
.ch-review-overlay{position:fixed;inset:0;z-index:100;pointer-events:auto;display:flex;align-items:center;justify-content:center;padding:14px;overflow:hidden;background:rgba(7,6,12,0.8);backdrop-filter:blur(6px)}
.ch-review-overlay[hidden]{display:none}
.ch-review-card{width:min(920px,calc(100vw - 28px));max-height:100%;display:flex;flex-direction:column;overflow:hidden;padding:0;color:#fff;background:rgba(19,17,28,0.99);border:1px solid color-mix(in srgb,var(--accent) 50%,transparent);border-radius:13px;box-shadow:0 18px 55px rgba(0,0,0,0.72)}
.ch-review-head{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:13px 16px;background:rgba(19,17,28,0.99);border-bottom:1px solid rgba(255,255,255,0.08);z-index:12}
.ch-review-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:12px 16px 16px;display:flex;flex-direction:column;gap:10px}
.ch-review-card .ch-review-scroll>*{flex-shrink:0}
.ch-review-scroll::-webkit-scrollbar{width:7px}.ch-review-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.2);border-radius:4px}
.ch-review-modes{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ch-review-close{appearance:none;cursor:pointer;padding:6px 12px;border:1px solid rgba(255,105,172,0.75);border-radius:7px;background:#302333;color:#fff;font:inherit;font-size:12px;font-weight:800}
.ch-review-close:hover,.ch-review-close:focus-visible{background:#63344f;outline:2px solid #ff69ac}
.ch-review-title{font-size:19px;font-weight:850;letter-spacing:.02em}
.ch-review-subtitle{margin-top:2px;font-size:11px;color:rgba(255,255,255,0.5)}
.ch-review-accuracy{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ch-review-player{display:flex;align-items:center;justify-content:space-between;padding:8px 11px;border-radius:8px;background:rgba(255,255,255,0.06);font-size:12px;font-weight:700;color:rgba(255,255,255,0.8)}
.ch-rp-sub{font-size:10px;font-weight:500;color:rgba(255,255,255,0.48);margin-top:1px;font-variant-numeric:tabular-nums}
.ch-review-player strong{font-size:20px;color:#fff;font-variant-numeric:tabular-nums}
.ch-review-player.white strong{color:#f7f4e8}.ch-review-player.black strong{color:#ff7ec1}
.ch-review-stage{display:grid;grid-template-columns:28px minmax(280px,1.12fr) minmax(250px,.82fr);gap:11px;align-items:start;min-height:0}
.ch-review-evalbar{position:relative;align-self:stretch;min-height:320px;overflow:hidden;border-radius:5px;background:#f2f2ef;border:1px solid rgba(0,0,0,0.55)}
.ch-review-eval-black{position:absolute;inset:0 0 auto;background:#24232a;transition:height .2s ease}
.ch-review-eval-text{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;transform:rotate(180deg);font:800 9px ui-monospace,Consolas,monospace;color:#ff7ec1;mix-blend-mode:difference}
.ch-review-board{position:relative;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);aspect-ratio:1;width:100%;max-width:500px;justify-self:center;border:2px solid rgba(0,0,0,0.55);box-shadow:0 8px 22px rgba(0,0,0,0.45);overflow:hidden}
.ch-review-sq{position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ch-review-sq.light{background:var(--ch-light,#eeeed2)}.ch-review-sq.dark{background:var(--ch-dark,#769656)}
.ch-review-sq.last-move{box-shadow:inset 0 0 0 2px rgba(236,54,91,0.95);background-image:linear-gradient(rgba(236,54,91,0.14),rgba(236,54,91,0.14))}
.ch-review-sq.selected{box-shadow:inset 0 0 0 3px #ff3e9e}
.ch-review-sq.legal-target{background-image:radial-gradient(circle,rgba(255,62,158,0.72) 0 10%,transparent 11%)}
.ch-review-sq.legal-target:has(.ch-review-piece){background-image:none}
.ch-review-sq.legal-target:has(.ch-review-piece)::after{content:'';position:absolute;inset:5%;border:3px solid rgba(255,62,158,0.8);border-radius:50%;pointer-events:none}
.ch-review-piece{width:87%;height:87%;display:flex;align-items:center;justify-content:center}.ch-review-piece .ch-piece-svg{width:100%;height:100%}
.ch-review-arrow{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none}
.ch-review-grade{position:absolute;top:2px;right:2px;z-index:5;min-width:17px;height:17px;padding:0 3px;display:flex;align-items:center;justify-content:center;border-radius:999px;font-size:9px;font-weight:900;line-height:1;box-shadow:0 1px 4px rgba(0,0,0,0.5)}
.ch-review-grade.brilliant,.ch-review-label.brilliant,.ch-review-live-grade.brilliant,.ch-rb-tag.brilliant{color:#0b2622;background:#2dd4bf}
.ch-review-grade.great,.ch-review-label.great,.ch-review-live-grade.great,.ch-rb-tag.great{color:#0c2238;background:#60a5fa}
.ch-review-grade.best,.ch-review-label.best,.ch-review-live-grade.best,.ch-rb-tag.best,.ch-review-grade.excellent,.ch-review-label.excellent,.ch-review-live-grade.excellent,.ch-rb-tag.excellent{color:#16301e;background:#96e072}
.ch-review-grade.good,.ch-review-label.good,.ch-review-live-grade.good,.ch-rb-tag.good{color:#eff7d2;background:#628f49}
.ch-review-grade.book,.ch-review-label.book,.ch-review-live-grade.book,.ch-rb-tag.book{color:#362712;background:#d6b98c}
.ch-review-grade.forced,.ch-review-label.forced,.ch-review-live-grade.forced{color:#e2e8f0;background:#475569}
.ch-review-grade.inaccuracy,.ch-review-label.inaccuracy,.ch-review-live-grade.inaccuracy,.ch-rb-tag.inaccuracy{color:#2f2510;background:#ffd166}
.ch-review-grade.mistake,.ch-review-label.mistake,.ch-review-live-grade.mistake,.ch-rb-tag.mistake{color:#351f0c;background:#f59e0b}
.ch-review-grade.miss,.ch-review-label.miss,.ch-review-live-grade.miss,.ch-rb-tag.miss{color:#fff;background:#fb7185}
.ch-review-grade.blunder,.ch-review-label.blunder,.ch-review-live-grade.blunder,.ch-rb-tag.blunder{color:#fff;background:#ef476f}
.ch-review-coord{position:absolute;z-index:1;font-size:7px;font-weight:800;line-height:1;pointer-events:none}
.ch-review-coord.rank{top:2px;left:2px}.ch-review-coord.file{right:2px;bottom:1px}
.ch-review-sq.light .ch-review-coord{color:var(--ch-coord-l,#769656)}.ch-review-sq.dark .ch-review-coord{color:var(--ch-coord-d,#eeeed2)}
.ch-review-side{min-width:0;display:flex;flex-direction:column;gap:8px}
.ch-review-side-title{font-size:10px;font-weight:800;color:rgba(255,255,255,0.52);text-transform:uppercase;letter-spacing:.08em}
.ch-review-graph{position:relative;display:flex;align-items:center;gap:2px;height:96px;min-height:96px;padding:0 5px;overflow:hidden;border-radius:7px;background:linear-gradient(#24232a 0 49.5%,#f2f2ef 49.5% 50.5%,#f2f2ef 50.5%);border:1px solid rgba(255,255,255,0.12)}
.ch-review-graph-zero{position:absolute;left:0;right:0;top:50%;border-top:1px solid rgba(0,0,0,0.35);pointer-events:none}
.ch-review-graph-bar{all:unset;display:block;position:relative;flex:1;min-width:3px;max-width:11px;min-height:4px;z-index:1;border-radius:2px;cursor:pointer;opacity:.88;transition:opacity .12s,filter .12s}
.ch-review-graph-bar:hover,.ch-review-graph-bar.active{opacity:1;filter:brightness(1.15);outline:1px solid var(--accent)}
.ch-review-graph-bar.white{background:#f3f0e2}.ch-review-graph-bar.black{background:#ff5b91}
.ch-review-coach,.ch-review-loading{min-height:56px;padding:10px 11px;border-radius:8px;background:color-mix(in srgb,var(--accent) 13%,transparent);border:1px solid color-mix(in srgb,var(--accent) 28%,transparent)}
.ch-review-coach-title{font-size:11px;font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:.06em}
.ch-review-coach-text{margin-top:5px;font-size:12px;line-height:1.4;color:rgba(255,255,255,0.85)}
.ch-review-live-grade{display:inline-flex;margin-top:5px;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:900}
.ch-review-pv{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:7px}
.ch-review-pv-lbl{font-size:10px;font-weight:700;color:rgba(255,255,255,0.58);margin-right:2px}
.ch-review-pv-btn{all:unset;cursor:pointer;padding:2px 6px;border-radius:4px;font-size:10.5px;font-weight:700;background:rgba(255,255,255,0.09);color:#e8e6df}
.ch-review-pv-btn:hover,.ch-review-pv-btn.active{background:#4ade80;color:#102418}
.ch-review-coach-btns{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.ch-review-loading{display:flex;align-items:center;gap:10px;color:rgba(255,255,255,0.75);font-size:12px}
.ch-review-pbar{margin-top:6px;height:5px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden}
.ch-review-pbar-fill{height:100%;background:var(--accent);transition:width .12s linear}
.ch-review-spinner{width:14px;height:14px;flex-shrink:0;border:2px solid rgba(255,255,255,0.22);border-top-color:var(--accent);border-radius:50%;animation:ch-review-spin .8s linear infinite}
@keyframes ch-review-spin{to{transform:rotate(360deg)}}
.ch-review-breakdown{display:flex;flex-direction:column;gap:3px;padding:8px 9px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08)}
.ch-rb-row{display:grid;grid-template-columns:28px 1fr 28px;align-items:center;gap:6px;font-size:10.5px}
.ch-rb-num{text-align:center;font-weight:800;font-variant-numeric:tabular-nums;color:rgba(255,255,255,0.85)}
.ch-rb-tag{text-align:center;padding:2px 6px;border-radius:999px;font-size:9.5px;font-weight:800}
.ch-review-list{min-height:0;max-height:210px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;padding-right:3px}
.ch-review-list::-webkit-scrollbar{width:6px}.ch-review-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.2);border-radius:4px}
.ch-review-nav{display:flex;align-items:center;justify-content:center;gap:6px}
.ch-review-nav-btn{min-width:38px;padding:5px 10px !important;font-size:14px !important}
.ch-review-nav-label{min-width:112px;text-align:center;font-size:11px;font-weight:800;color:rgba(255,255,255,0.6)}
.ch-review-move{all:unset;box-sizing:border-box;display:grid;grid-template-columns:42px minmax(54px,1fr) auto 46px;align-items:center;gap:7px;width:100%;padding:6px 8px;border-radius:6px;cursor:pointer;background:rgba(255,255,255,0.045);color:rgba(255,255,255,0.8);font-size:11px}
.ch-review-move:hover,.ch-review-move.selected{background:color-mix(in srgb,var(--accent) 24%,transparent);color:#fff}
.ch-review-num{color:rgba(255,255,255,0.4);font-variant-numeric:tabular-nums}.ch-review-san{font-weight:800}
.ch-review-label{justify-self:start;padding:2px 7px;border-radius:999px;font-size:9.5px;font-weight:800}
.ch-review-acc{justify-self:end;color:rgba(255,255,255,0.56);font-variant-numeric:tabular-nums}
@media(max-width:720px){.ch-review-overlay{padding:8px}.ch-review-card{width:calc(100vw - 16px);max-height:calc(100vh - 16px);padding:11px}.ch-review-stage{grid-template-columns:20px minmax(180px,1fr)}.ch-review-evalbar{min-height:220px}.ch-review-side{grid-column:1/-1}}
.ch-invite { position: fixed; top: 18px; right: 18px; z-index: 25; width: 270px; padding: 12px 14px; border-radius: 8px; background: #262522; border: 2px solid var(--accent); box-shadow: 0 14px 36px rgba(0,0,0,0.75); color: #fff; pointer-events: auto; animation: panel-in 0.22s ease; }
.ch-inv-head { display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: var(--accent); margin-bottom: 5px; }
.ch-inv-tc { color: rgba(255,255,255,0.65); }
.ch-inv-msg { font-size: 13px; margin-bottom: 10px; line-height: 1.35; }
.ch-inv-actions { display: flex; gap: 8px; }
.ch-inv-actions .btn { flex: 1; padding: 6px 10px; font-size: 12px; }

/* Post-Game Map Timelapse & Weapon Breakdown */
.mr-pill { position: fixed; right: 18px; bottom: 18px; z-index: 45; pointer-events: auto; display: flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 999px; background: rgba(16, 16, 22, 0.94); border: 1px solid color-mix(in srgb, var(--accent) 65%, transparent); color: #fff; font: 700 12px system-ui, -apple-system, sans-serif; box-shadow: 0 12px 32px rgba(0,0,0,0.62); cursor: pointer; backdrop-filter: blur(8px); transition: transform .15s ease, border-color .15s ease; }
.mr-pill:hover { transform: translateY(-2px); border-color: var(--accent); }
.mr-pill[hidden] { display: none; }
.mr-stats { margin-bottom: 10px; }
.mr-stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-bottom: 6px; }
.mr-stat { padding: 8px 4px; border-radius: 8px; background: rgba(255,255,255,0.05); text-align: center; }
.mr-stat-value { font-size: 16px; font-weight: 700; color: var(--accent); }
.mr-stat-label { font-size: 10px; opacity: 0.65; }
.whats-new { position: fixed; right: 18px; bottom: 18px; z-index: 46; pointer-events: auto; width: 300px; box-sizing: border-box; padding: 14px 16px; border-radius: 12px; background: rgba(16, 16, 22, 0.96); border: 1px solid color-mix(in srgb, var(--accent) 65%, transparent); color: #fff; font: 12px system-ui, -apple-system, sans-serif; box-shadow: 0 12px 32px rgba(0,0,0,0.62); }
.whats-new-title { font-weight: 700; font-size: 14px; color: var(--accent); }
.whats-new ul { margin: 8px 0 12px; padding-left: 18px; line-height: 1.5; }
.whats-new-actions { display: flex; justify-content: flex-end; gap: 8px; }
.mr-pill-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 8px var(--accent); }
.mr-pill-x { all: unset; margin-left: 4px; padding: 0 4px; opacity: 0.6; font-size: 13px; cursor: pointer; }
.mr-pill-x:hover { opacity: 1; }
.mr-overlay { position: fixed; inset: 0; z-index: 105; pointer-events: auto; display: flex; align-items: center; justify-content: center; padding: 14px; background: rgba(7,6,12,0.82); backdrop-filter: blur(6px); }
.mr-overlay[hidden] { display: none; }
.mr-card { width: min(960px, calc(100vw - 28px)); max-height: calc(100vh - 28px); display: flex; flex-direction: column; overflow: hidden; border-radius: 13px; background: rgba(19, 17, 28, 0.99); border: 1px solid color-mix(in srgb, var(--accent) 50%, transparent); box-shadow: 0 20px 60px rgba(0,0,0,0.78); color: #fff; }
.mr-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 13px 16px; border-bottom: 1px solid rgba(255,255,255,0.08); flex-wrap: wrap; }
.mr-title { font-size: 17px; font-weight: 800; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mr-mode-badge { font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 24%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent); color: #fff; text-transform: uppercase; letter-spacing: 0.05em; }
.mr-sub { font-size: 11px; color: rgba(255,255,255,0.52); margin-top: 2px; }
.mr-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 12px; }
.mr-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
.mr-kpi { padding: 9px 11px; border-radius: 9px; background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.08); }
.mr-kpi-lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.52); }
.mr-kpi-val { font-size: 18px; font-weight: 800; margin-top: 2px; font-variant-numeric: tabular-nums; }
.mr-grid { display: grid; grid-template-columns: minmax(290px, 1.08fr) minmax(260px, 0.92fr); gap: 14px; align-items: start; }
@media (max-width: 780px) { .mr-grid { grid-template-columns: 1fr; } }
.mr-box { padding: 11px 12px; border-radius: 10px; background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 9px; }
.mr-box-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: rgba(255,255,255,0.65); display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.mr-canvas-wrap { position: relative; width: 100%; aspect-ratio: 1; border-radius: 8px; overflow: hidden; border: 1px solid rgba(255,255,255,0.12); background: #0e1726; }
.mr-canvas { width: 100%; height: 100%; display: block; }
.mr-ctrls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mr-scrub { flex: 1 1 100%; accent-color: var(--accent); cursor: pointer; }
.mr-wlist { display: flex; flex-direction: column; gap: 7px; }
.mr-wrow { padding: 8px 10px; border-radius: 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); }
.mr-wtop { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 700; }
.mr-wname { display: flex; align-items: center; gap: 7px; }
.mr-wdot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
.mr-wmeta { font-size: 11px; color: rgba(255,255,255,0.64); font-variant-numeric: tabular-nums; margin-top: 3px; display: flex; gap: 10px; flex-wrap: wrap; }
.mr-wbar { height: 5px; border-radius: 999px; background: rgba(255,255,255,0.09); overflow: hidden; margin-top: 6px; }
.mr-wbar-fill { height: 100%; border-radius: 999px; }
.mr-scrub-wrap { position: relative; flex: 1 1 100%; }
.mr-scrub-wrap .mr-scrub { width: 100%; margin: 0; position: relative; }
.mr-ticks { position: absolute; left: 0; right: 0; top: 0; bottom: 0; pointer-events: none; }
.mr-ticks i { position: absolute; top: 2px; bottom: 2px; width: 3px; margin-left: -1px; border-radius: 2px; background: #ef4444; box-shadow: 0 0 4px rgba(239,68,68,.8); }
.mr-sel { background: rgba(255,255,255,0.08); color: #fff; border: 1px solid rgba(255,255,255,0.18); border-radius: 7px; padding: 4px 6px; font-size: 12px; }
.mr-chip { font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 999px; text-transform: none; letter-spacing: 0; }
.mr-chip.ok { background: rgba(56,217,138,.18); color: #38d98a; }
.mr-chip.warn { background: rgba(245,185,66,.18); color: #f5b942; }
.mr-events { display: flex; flex-direction: column; gap: 3px; max-height: 220px; overflow-y: auto; }
.mr-ev { display: flex; gap: 10px; align-items: center; text-align: left; padding: 5px 8px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.07); background: rgba(255,255,255,0.04); color: #fff; font-size: 12px; cursor: pointer; }
.mr-ev:hover { background: rgba(255,255,255,0.1); }
.mr-ev-t { font-variant-numeric: tabular-nums; color: rgba(255,255,255,0.55); min-width: 40px; }
.mr-canvas-wrap:fullscreen { display: flex; align-items: center; justify-content: center; background: #000; border-radius: 0; border: 0; aspect-ratio: auto; }
.mr-canvas-wrap:fullscreen .mr-canvas { width: min(100vw, 100vh); height: min(100vw, 100vh); }
.mr-hist-list { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
.mr-hist-item { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border-radius: 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); }
.mr-hist-info { min-width: 0; }
.mr-hist-title { font-size: 12.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mr-hist-sub { font-size: 11px; color: rgba(255,255,255,0.58); margin-top: 2px; }
.mr-live-strip { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.85); padding: 5px 8px; border-radius: 7px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09); font-variant-numeric: tabular-nums; }
.mr-feed-ctrls { display: flex; gap: 5px; flex-wrap: wrap; }
.mr-ev.future { opacity: 0.42; }
.mr-ev.now { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 20%, transparent); }
:host(.cinema) .live-feed { opacity: 0 !important; pointer-events: none !important; }
.live-feed { width: 285px; padding: 8px 10px; display: flex; flex-direction: column; gap: 5px; }
.lf-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: var(--accent); }
.lf-meta { color: rgba(255,255,255,0.72); font-weight: 700; letter-spacing: 0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lf-rows { display: flex; flex-direction: column; gap: 3px; }
.lf-row { display: flex; gap: 6px; font-size: 11px; line-height: 1.3; padding: 3px 6px; border-radius: 4px; background: rgba(255,255,255,0.04); }
.lf-row.combat { border-left: 2px solid #ff6b6b; }
.lf-row.zone { border-left: 2px solid #ffd166; }
.lf-row.move { border-left: 2px solid var(--accent); }
.lf-t { color: rgba(255,255,255,0.45); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.lf-msg { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lf-empty { font-size: 11px; color: rgba(255,255,255,0.48); }
`;


  let root, shadow;
  let rebinding = false;
  let activeTab = 'hud';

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

  /* Main Menu Replays Button & Vanilla survev.io-styled Replays Modal */
  function updateServerDropdownPings() {
    const selects = [
      document.getElementById('server-select-main'),
      document.getElementById('team-server-select'),
    ];
    for (const sel of selects) {
      if (!sel) continue;
      for (const opt of sel.options) {
        const curText = opt.textContent || '';
        const stripIdx = curText.lastIndexOf(' · ');
        if (stripIdx !== -1 && /\d+\s*ms$/.test(curText.slice(stripIdx + 3))) {
          if (opt.dataset.plOrig !== curText.slice(0, stripIdx)) opt.dataset.plOrig = curText.slice(0, stripIdx);
        } else if (opt.dataset.plOrig !== curText) {
          opt.dataset.plOrig = curText;
        }

        const orig = opt.dataset.plOrig || curText;
        if (!S.ui.serverDropdownPing) {
          if (opt.textContent !== orig) opt.textContent = orig;
          continue;
        }
        const reg = opt.value;
        const ms = net.regionPings[reg];
        if (ms != null) {
          const nextTxt = `${orig} · ${ms} ms`;
          if (opt.textContent !== nextTxt) opt.textContent = nextTxt;
        }
      }
    }
  }

  function updateLobbyReplaysButton() {
    const helpBtn = document.getElementById('btn-help');
    const existing = document.getElementById('pl-lobby-replays-btn');
    if (!S.ui.lobbyReplaysBtn || !!net.gameWs) {
      if (existing) existing.style.display = 'none';
      if (helpBtn) helpBtn.classList.remove('pl-has-replays');
      return;
    }

    if (!helpBtn || !helpBtn.parentElement) return;
    helpBtn.classList.add('pl-has-replays');

    const countLabel = replay.list.length ? `Replays (${replay.list.length})` : 'Replays';
    if (existing) {
      existing.style.display = '';
      if (existing.textContent !== countLabel) existing.textContent = countLabel;
      return;
    }

    const btn = document.createElement('a');
    btn.id = 'pl-lobby-replays-btn';
    btn.className = helpBtn.className.replace(/\bpl-has-replays\b/g, '').trim() || 'btn-darken menu-option';
    btn.textContent = countLabel;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setVanillaReplaysModal(true);
    });
    helpBtn.insertAdjacentElement('afterend', btn);
  }

  function ensureVanillaReplaysModal() {
    if (ui.vrBackdrop) return;

    ui.vrSearch = h('input', {
      type: 'text',
      class: 'pl-vr-search',
      placeholder: 'Search replays by name, server, or weapon…',
    });
    ui.vrSearch.addEventListener('input', () => {
      replay.search = ui.vrSearch.value;
      renderVanillaReplaysList();
    });

    const chooseBtn = h('button', {
      class: 'pl-vr-btn',
      onclick: () => ui.replayFileInput?.click(),
    }, '📂 Import replay');

    const clearBtn = h('button', {
      class: 'pl-vr-btn danger',
      onclick: () => {
        const normCount = replay.list.filter((x) => !x.favorite).length;
        if (normCount > 0 && window.confirm(`Delete all ${normCount} non-favourite replays? (Favourites stay safe)`)) {
          clearNonFavoriteReplaysDB();
          toast('Non-favourite replays cleared');
        } else if (normCount === 0) {
          toast('No non-favourite replays to clear');
        }
      },
    }, 'Clear Normal');

    ui.vrPills = h('div', { class: 'pl-vr-pills' });
    const filters = [
      ['all', 'All'],
      ['fav', 'Favourites'],
      ['win', 'Wins (#1)'],
      ['highkills', '5+ Kills'],
    ];
    filters.forEach(([fid, flabel]) => {
      ui.vrPills.append(h('button', {
        class: 'pl-vr-btn' + (replay.filter === fid ? ' active' : ''),
        'data-fid': fid,
        onclick: () => {
          replay.filter = fid;
          renderVanillaReplaysModal();
        },
      }, flabel));
    });

    ui.vrSort = h('select', { class: 'pl-vr-sort', title: 'Sort replays' }, SORT_OPTIONS.map(([v, t]) => h('option', { value: v }, t)));
    ui.vrSort.value = replay.sort;
    ui.vrSort.addEventListener('change', () => {
      replay.sort = ui.vrSort.value;
      renderVanillaReplaysList();
    });
    ui.vrPills.append(ui.vrSort);

    ui.vrAutoRecBtn = h('button', {
      class: 'pl-vr-btn',
      onclick: () => {
        S.replay.autoRecord = !S.replay.autoRecord;
        save();
        renderVanillaReplaysModal();
      },
    });

    ui.vrMetaText = h('span', {});
    ui.vrList = h('div', {});

    const closeBtn = h('button', {
      class: 'pl-vr-close',
      onclick: () => setVanillaReplaysModal(false),
    }, '×');

    const modal = h(
      'div',
      { class: 'pl-vr-modal' },
      h('div', { class: 'pl-vr-head' },
        h('div', { class: 'pl-vr-title-wrap' },
          h('h3', {}, 'Replays'),
          h('div', { class: 'pl-vr-subtitle' }, 'Watch, organize, and save your matches')
        ),
        closeBtn
      ),
      h(
        'div',
        { class: 'pl-vr-body' },
        h('div', { class: 'pl-vr-guide' },
          h('b', {}, 'New here? '),
          'Auto-record saves completed matches locally. Select a replay, then press Watch to open it.'
        ),
        h('div', { class: 'pl-vr-toolbar' }, ui.vrSearch, chooseBtn, clearBtn),
        ui.vrPills,
        h('div', { class: 'pl-vr-meta-bar' }, ui.vrMetaText, ui.vrAutoRecBtn),
        ui.vrList
      )
    );
    modal.addEventListener('click', (e) => e.stopPropagation());

    ui.vrBackdrop = h('div', { id: 'pl-vanilla-replays-backdrop' }, modal);
    ui.vrBackdrop.addEventListener('click', (e) => {
      if (e.target === ui.vrBackdrop) setVanillaReplaysModal(false);
    });
    document.body.appendChild(ui.vrBackdrop);
  }

  function renderVanillaReplaysList() {
    if (!ui.vrList) return;
    ui.vrList.textContent = '';

    const displayList = getFilteredReplays();
    if (!displayList.length) {
      ui.vrList.append(h('div', { style: 'text-align:center; padding: 28px 12px; color: rgba(255,255,255,0.5); font-size: 14px;' },
        'No replays found. Play a match with Auto-Record ON, or use Import replay to load a .svrep file.'));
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

      const row = h(
        'div',
        { class: 'pl-vr-item' },
        h(
          'div',
          { class: 'pl-vr-item-info' },
          h('div', { class: 'pl-vr-item-title' }, formatReplayLabel(rec)),
          h('div', { class: 'pl-vr-item-sub' }, metaBits.join(' · '))
        ),
        h(
          'div',
          { class: 'pl-vr-item-btns' },
          h('button', {
            class: 'pl-vr-btn green',
            onclick: () => {
              setVanillaReplaysModal(false);
              if (rec === replay.fileReplay) replay.mode = 'file';
              else {
                replay.mode = 'recent';
                replay.selectedId = rec.id;
              }
              setTimeout(() => triggerWatchReplay(rec), 40);
            },
          }, 'Watch'),
          h('button', {
            class: 'pl-vr-btn pl-vr-star' + (rec.favorite ? ' fav-on' : ''),
            title: rec.favorite ? 'Unfavourite' : 'Favourite (Exempt from auto-delete)',
            onclick: () => toggleReplayFavorite(rec),
          }, rec.favorite ? '★' : '☆'),
          h('button', { class: 'pl-vr-btn', title: 'Rename', onclick: () => renameReplay(rec) }, 'Rename'),
          h('button', { class: 'pl-vr-btn', title: 'Save .svrep file', onclick: () => downloadReplayFile(rec) }, 'Save'),
          h('button', {
            class: 'pl-vr-btn danger',
            title: 'Delete',
            onclick: async () => {
              if (rec === replay.fileReplay) {
                replay.fileReplay = null;
                replay.mode = 'record';
                refreshReplayUI();
              } else {
                await deleteReplayFromDB(rec.id);
              }
            },
          }, 'Delete')
        )
      );
      ui.vrList.append(row);
    });
  }

  function renderVanillaReplaysModal() {
    if (!ui.vrBackdrop) return;
    if (ui.vrSearch && ui.vrSearch.value !== replay.search) {
      ui.vrSearch.value = replay.search;
    }
    if (ui.vrPills) {
      ui.vrPills.querySelectorAll('.pl-vr-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-fid') === replay.filter);
      });
    }
    const favCount = replay.list.filter((x) => x.favorite).length;
    const normCount = replay.list.length - favCount;
    if (ui.vrMetaText) {
      ui.vrMetaText.textContent = `Favourites: ${favCount} (unlimited) · Recent: ${normCount} / ${S.replay.maxSaved} · ${fmtBytes(totalReplayBytes())}`;
    }
    if (ui.vrAutoRecBtn) {
      ui.vrAutoRecBtn.textContent = `Auto-Record: ${S.replay.autoRecord ? 'ON' : 'OFF'}`;
      ui.vrAutoRecBtn.classList.toggle('green', !!S.replay.autoRecord);
    }
    renderVanillaReplaysList();
  }

  function setVanillaReplaysModal(open) {
    ensureVanillaReplaysModal();
    vanillaModalOpen = !!open;
    ui.vrBackdrop.classList.toggle('open', vanillaModalOpen);
    applyCss();
    if (vanillaModalOpen) renderVanillaReplaysModal();
  }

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

  /* Replay UI Updaters (In-Game Interactive Timeline + Pins) */
  function renderTimelineMarkers() {
    if (!ui.rhMarkers) return;
    ui.rhMarkers.textContent = '';
    if (!replay.active || !replay.activeData) return;
    const markers = replay.activeData.markers || [];
    const total = Math.max(1, replay.activeData.durationMs || 1);

    for (const m of markers) {
      const pct = clamp((m.t / total) * 100, 0, 100);
      const pin = h('button', {
        class: 'replay-pin' + (m.type === 'bookmark' ? ' bookmark' : ''),
        style: `left: ${pct.toFixed(2)}%;`,
        title: `${fmtShortDuration(m.t)} · ${m.label || (m.type === 'bookmark' ? 'Bookmark' : 'Kill')}`,
        onclick: (e) => {
          e.stopPropagation();
          seekReplayTo(Math.max(0, m.t - 2500));
        },
      });
      ui.rhMarkers.append(pin);
    }
  }

  function refreshReplayUI() {
    updateLobbyReplaysButton();
    if (vanillaModalOpen) renderVanillaReplaysModal();
    if (menuOpen && activeTab === 'replay') renderTab();
    updateReplayHud();
  }

  function updateReplayHud() {
    if (!ui.replayHud) return;
    ui.replayHud.hidden = !replay.active;
    if (!replay.active || !replay.activeData) return;

    const totalMs = Math.max(1, replay.activeData.durationMs || 1);
    const curMs = clamp(replay.virtualTimeMs, 0, totalMs);

    if (ui.rhBadge) {
      ui.rhBadge.textContent = replay.seeking ? 'SEEKING…' : replay.finished ? 'FINISHED' : 'REPLAY';
    }
    if (ui.rhTime && !ui.rhDragging) {
      ui.rhTime.textContent = `${fmtShortDuration(curMs)} / ${fmtShortDuration(totalMs)}`;
    }
    if (ui.rhTimeline && !ui.rhDragging) {
      ui.rhTimeline.max = totalMs;
      ui.rhTimeline.value = Math.round(curMs);
    }
    if (ui.rhPauseBtn) {
      ui.rhPauseBtn.textContent = replay.finished ? 'Replay' : replay.paused ? 'Play' : 'Pause';
      ui.rhPauseBtn.title = replay.finished ? 'Restart replay' : 'Pause / Resume (F7)';
    }
    if (ui.rhSpeedBtns) {
      for (const [spd, btn] of Object.entries(ui.rhSpeedBtns)) {
        btn.classList.toggle('active', Number(spd) === replay.speed);
      }
    }
  }

  /* Playlist Modal Renderer with Drag & Drop */
  let draggedTrackIdx = null;
  let playlistSearch = '';

  function renderPlaylistModal() {
    const pl = getActivePlaylist();
    ui.plSelect.innerHTML = '';
    S.music.playlists.forEach((p) => {
      const opt = h('option', { value: p.id }, p.name + ` (${p.tracks.length})`);
      if (p.id === S.music.activePlaylistId) opt.selected = true;
      ui.plSelect.appendChild(opt);
    });

    if (ui.plSearch && ui.plSearch.value !== playlistSearch) ui.plSearch.value = playlistSearch;
    const query = playlistSearch;
    const visibleTracks = pl.tracks
      .map((track, idx) => ({ track, idx }))
      .filter(({ track }) => {
        if (!query) return true;
        return [track.title, track.author, track.id].some((value) => String(value || '').toLowerCase().includes(query));
      });
    if (ui.plSummary) {
      ui.plSummary.textContent = query ? `${visibleTracks.length}/${pl.tracks.length} tracks` : `${pl.tracks.length} track${pl.tracks.length === 1 ? '' : 's'}`;
    }

    ui.plList.innerHTML = '';
    if (!pl.tracks.length) {
      ui.plList.append(h('div', { class: 'note', style: 'text-align:center; padding: 20px 0;' }, 'Your playlist is empty.\nPaste a YouTube link above to add music!'));
    } else if (!visibleTracks.length) {
      ui.plList.append(h('div', { class: 'note', style: 'text-align:center; padding: 20px 0;' }, `No tracks match “${playlistSearch}”.`));
    } else {
      const moveTrack = (from, to) => {
        if (to < 0 || to >= pl.tracks.length || from === to) return;
        const moved = pl.tracks.splice(from, 1)[0];
        pl.tracks.splice(to, 0, moved);
        if (S.music.currentTrackIndex === from) S.music.currentTrackIndex = to;
        else if (S.music.currentTrackIndex === to) S.music.currentTrackIndex = from;
        else if (from < S.music.currentTrackIndex && to >= S.music.currentTrackIndex) S.music.currentTrackIndex--;
        else if (from > S.music.currentTrackIndex && to <= S.music.currentTrackIndex) S.music.currentTrackIndex++;
        save();
        renderPlaylistModal();
        updateMusicUI();
      };

      visibleTracks.forEach(({ track, idx }) => {
        const isActive = idx === S.music.currentTrackIndex;
        const dragHandle = h('span', { style: 'cursor: grab; opacity: 0.5; margin-right: 4px;' }, '⠿');
        const thumb = h('img', { class: 'pl-thumb', src: track.id ? `https://img.youtube.com/vi/${track.id}/mqdefault.jpg` : '', alt: '', loading: 'lazy' });
        thumb.addEventListener('error', () => { thumb.style.visibility = 'hidden'; });
        const titleEl = h('div', { class: 'pl-item-title' }, (isActive ? '▶ ' : '') + (track.title || 'Untitled video'));
        const authorEl = h('div', { class: 'pl-item-author' }, track.author || track.id || 'YouTube');
        const meta = h('div', { class: 'pl-item-meta' }, titleEl, authorEl);
        meta.addEventListener('click', () => playTrackByIndex(idx));

        const playBtn = setLabel(h('button', { class: 'pl-btn', title: 'Play this track' }), 'play');
        playBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          playTrackByIndex(idx);
        });
        const upBtn = setLabel(h('button', { class: 'pl-btn move-btn', title: 'Move up' }), 'up');
        upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', (e) => { e.stopPropagation(); moveTrack(idx, idx - 1); });
        const downBtn = setLabel(h('button', { class: 'pl-btn move-btn', title: 'Move down' }), 'down');
        downBtn.disabled = idx === pl.tracks.length - 1;
        downBtn.addEventListener('click', (e) => { e.stopPropagation(); moveTrack(idx, idx + 1); });

        const delBtn = setLabel(h('button', { class: 'pl-btn', title: 'Remove Track' }), 'trash');
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const oldCurrent = S.music.currentTrackIndex;
          const removedCurrent = pl.id === S.music.activePlaylistId && oldCurrent === idx;
          pl.tracks.splice(idx, 1);
          if (oldCurrent > idx) S.music.currentTrackIndex = oldCurrent - 1;
          else if (oldCurrent === idx) S.music.currentTrackIndex = Math.min(idx, Math.max(0, pl.tracks.length - 1));
          else S.music.currentTrackIndex = Math.min(oldCurrent, Math.max(0, pl.tracks.length - 1));
          if (removedCurrent) stopMusicPlayback();
          save();
          renderPlaylistModal();
          updateMusicUI();
        });

        const actions = h('div', { class: 'pl-item-actions' }, playBtn, upBtn, downBtn, delBtn);
        const row = h(
          'div',
          { class: 'pl-item' + (isActive ? ' active' : ''), draggable: 'true' },
          dragHandle,
          thumb,
          meta,
          actions
        );

        row.addEventListener('dragstart', (e) => {
          draggedTrackIdx = idx;
          row.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
        });
        row.addEventListener('dragover', (e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          row.classList.add('drag-over');
        });
        row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
        row.addEventListener('drop', (e) => {
          e.preventDefault();
          row.classList.remove('drag-over');
          if (draggedTrackIdx !== null && draggedTrackIdx !== idx) {
            moveTrack(draggedTrackIdx, idx);
          }
        });
        row.addEventListener('dragend', () => {
          row.classList.remove('dragging');
          draggedTrackIdx = null;
          shadow.querySelectorAll('.pl-item').forEach((el) => el.classList.remove('drag-over'));
        });

        ui.plList.append(row);
      });
    }
  }

  async function exportPlaylistShareCode() {
    const pl = getActivePlaylist();
    const data = { name: pl.name, tracks: pl.tracks.map((t) => ({ id: t.id, title: t.title, author: t.author })) };
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
    if (await copyText(code)) toast('Share Code copied to clipboard!');
    else window.prompt('Copy playlist share code:', code);
  }

  const PLAYLIST_ID_RE = /^[\w-]{11}$/;

  // Turns untrusted playlist data (share code or file) into a safe { name, tracks } object, or throws.
  function sanitizeImportedPlaylist(decoded) {
    if (!decoded || typeof decoded.name !== 'string' || !decoded.name || !Array.isArray(decoded.tracks)) throw new Error('bad shape');
    const tracks = decoded.tracks
      .filter((t) => t && typeof t.id === 'string' && PLAYLIST_ID_RE.test(t.id))
      .map((t) => ({
        id: t.id,
        title: String(t.title || 'Untitled video').slice(0, 200),
        author: String(t.author || 'YouTube').slice(0, 120),
      }));
    if (decoded.tracks.length && !tracks.length) throw new Error('no valid tracks');
    return { name: decoded.name.slice(0, 80), tracks };
  }

  function addImportedPlaylist(decoded) {
    const clean = sanitizeImportedPlaylist(decoded);
    const id = 'pl_' + Date.now();
    S.music.playlists.push({ id, name: clean.name + ' (Imported)', tracks: clean.tracks });
    S.music.activePlaylistId = id;
    S.music.currentTrackIndex = 0;
    save();
    renderPlaylistModal();
    playTrackByIndex(0);
    return clean.tracks.length;
  }

  function importPlaylistShareCode() {
    const code = window.prompt('Paste Playlist Share Code:');
    if (!code) return;
    try {
      addImportedPlaylist(JSON.parse(decodeURIComponent(escape(atob(code.trim())))));
      toast('Playlist imported successfully!');
    } catch (_) {
      toast('Invalid Playlist Share Code');
    }
  }

  function exportPlaylistFile() {
    const pl = getActivePlaylist();
    const payload = {
      format: 'danonane-playlist',
      version: 1,
      name: pl.name,
      tracks: pl.tracks.map((t) => ({ id: t.id, title: t.title, author: t.author })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = String(pl.name || 'playlist').replace(/[^a-z0-9_-]+/gi, '_').slice(0, 60) || 'playlist';
    a.href = url;
    a.download = `danonane-playlist-${safeName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Playlist file downloaded!');
  }

  async function importPlaylistFile(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast('Playlist file is too large (max 2 MB)');
      return;
    }
    try {
      const count = addImportedPlaylist(JSON.parse(await file.text()));
      toast(`Playlist imported (${count} track${count === 1 ? '' : 's'})`);
    } catch (_) {
      toast('Invalid playlist file');
    }
  }

  /* Diagnostics & Profile Export */
  // A copy of the settings that is safe to paste in a bug report: no URLs, names, room codes or playlists.
  function redactedSettings() {
    const safe = clone(S);
    const hide = (v) => (v ? '[hidden]' : '');
    safe.visuals.wallpaperUrl = hide(safe.visuals.wallpaperUrl);
    safe.visuals.wallpaperName = hide(safe.visuals.wallpaperName);
    safe.visuals.killSoundName = hide(safe.visuals.killSoundName);
    safe.chess.username = hide(safe.chess.username);
    safe.emoteSfx.roomCode = hide(safe.emoteSfx.roomCode);
    safe.music.playlists = safe.music.playlists.map((pl) => ({ name: '[hidden]', tracks: pl.tracks.length }));
    return safe;
  }

  async function exportDiagnostics() {
    const stripQuery = (text) => String(text).replace(/(wss?:\/\/[^\s?]+)\?\S*/g, '$1');
    const diag = [
      `DANONANE CLIENT DIAGNOSTICS`,
      `Version: ${VERSION}`,
      `Date: ${new Date().toISOString()}`,
      `Ping: ${net.ping != null ? net.ping + 'ms' : 'Unknown'} (Min: ${net.minPing}ms, Max: ${net.maxPing}ms)`,
      `Game Socket: ${net.gameUrl ? stripQuery(net.gameUrl) : 'Lobby'}`,
      `Saved Replays: ${replay.list.length} (${replay.list.filter(r => r.favorite).length} fav)`,
      `Health Hook: ${document.getElementById('ui-health-actual') ? 'OK' : 'Missing'}`,
      `Playlists: ${S.music.playlists.length} | Tracks: ${getActivePlaylist().tracks.length}`,
      `Privacy: wallpaper, playlist, chess name and room code details are hidden in this report.`,
      `Settings JSON:\n${JSON.stringify(redactedSettings(), null, 2)}`,
      `Recent Logs (client messages and errors only; game console output is not included):\n${getShareableDebugText()}`,
    ].join('\n');

    if (await copyText(diag)) toast('Diagnostics copied to clipboard!');
    else window.prompt('Copy diagnostics:', diag);
  }

  async function exportCfg() {
    const txt = JSON.stringify(S);
    if (await copyText(txt)) toast('Settings copied to clipboard');
    else window.prompt('Copy Danonane settings JSON:', txt);
  }
  function importCfg() {
    const txt = window.prompt('Paste settings JSON:');
    if (!txt) return;
    try {
      S = merge(clone(DEFAULTS), JSON.parse(txt));
      save();
      applyAll();
      renderTab();
      toast('Settings successfully imported');
    } catch (_) {
      toast('Invalid settings JSON');
    }
  }
  const UPDATE_URL = 'https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Client-latest.user.js';
  const UPDATE_CHECK_KEY = 'pinkline.updatecheck.v1';
  const versionParts = (v) => String(v).split('.').map((n) => parseInt(n, 10) || 0);
  function isNewerVersion(remote, local) {
    const a = versionParts(remote);
    const b = versionParts(local);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const d = (a[i] || 0) - (b[i] || 0);
      if (d) return d > 0;
    }
    return false;
  }

  // Reads only the first chunk of the script from GitHub (the version is in its header), at most once a day.
  async function checkForUpdate() {
    if (!S.ui.updateCheck) return;
    try {
      const last = Number(localStorage.getItem(UPDATE_CHECK_KEY)) || 0;
      if (Date.now() - last < 24 * 60 * 60 * 1000) return;
      localStorage.setItem(UPDATE_CHECK_KEY, String(Date.now()));
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      let head = '';
      try {
        const res = await NativeFetch(UPDATE_URL, { cache: 'no-store', signal: ctrl.signal, headers: { Range: 'bytes=0-2047' } });
        if (!res.ok) return;
        if (res.body && res.body.getReader) {
          const reader = res.body.getReader();
          const { value } = await reader.read();
          reader.cancel().catch(() => {});
          head = new TextDecoder().decode(value || new Uint8Array(0));
        } else {
          head = (await res.text()).slice(0, 2048);
        }
      } finally {
        clearTimeout(timer);
      }
      const remote = /@version\s+([\d.]+)/.exec(head)?.[1];
      if (!remote) return;
      if (isNewerVersion(remote, VERSION)) {
        addDebugLog(`Update available: v${remote} (running v${VERSION})`);
        toast(`Update available: v${remote} (you have v${VERSION}). Loader users: just refresh.`);
      } else {
        addDebugLog(`Client is up to date (v${VERSION})`);
      }
    } catch (_) {}
  }

  function resetCfg() {
    if (!window.confirm('Reset all Danonane settings back to default?')) return;
    S = clone(DEFAULTS);
    save();
    applyAll();
    renderTab();
    toast('Settings reset to defaults');
  }

  let toastTimer = 0;
  function toast(msg) {
    if (!ui.toast) return;
    ui.toast.textContent = msg;
    ui.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast?.classList.remove('show'), 2600);
  }

  /* Draggable Overlays */
  function statRow(label) {
    const v = h('span', { class: 'v' }, '--');
    return { row: h('div', { class: 'stat' }, h('span', { class: 'k' }, label), v), v };
  }

  // Midnight: a changed counter drops into place.
  const clockFormat = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' });
  function setStat(el, text) {
    if (el.textContent === text) return;
    el.textContent = text;
    if (S.ui.variant !== 'modern') el.animate?.([{ transform: 'translateY(-7px)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
  }

  function placePanel(el, key) {
    if (!el || !S.pos[key]) return;
    const p = S.pos[key];
    const pad = 70;
    el.style.left = clamp(p.x, 0, Math.max(0, innerWidth - pad)) + 'px';
    el.style.top = clamp(p.y, 0, Math.max(0, innerHeight - 40)) + 'px';
    // On the right half of the screen the mini player flips, so the cover sits by the edge.
    if (key === 'musicHud') el.classList.toggle('mirrored', parseFloat(el.style.left) + (el.offsetWidth || 250) / 2 > innerWidth / 2);
  }

  function makeDraggable(el, key, handle) {
    const grabEl = handle || el;
    grabEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, select, input, .x, .pl-btn, .replay-pin')) return;
      if (!menuOpen && key !== 'playlistModal' && key !== 'replayHud') return;

      e.preventDefault();
      e.stopPropagation();
      const start = { x: e.clientX, y: e.clientY, px: S.pos[key].x, py: S.pos[key].y };
      try {
        grabEl.setPointerCapture(e.pointerId);
      } catch (_) {}
      const move = (ev) => {
        S.pos[key].x = Math.round(start.px + ev.clientX - start.x);
        S.pos[key].y = Math.round(start.py + ev.clientY - start.y);
        placePanel(el, key);
      };
      const up = () => {
        grabEl.removeEventListener('pointermove', move);
        grabEl.removeEventListener('pointerup', up);
        grabEl.removeEventListener('pointercancel', up);
        S.pos[key].x = clamp(S.pos[key].x, 0, Math.max(0, innerWidth - 40));
        S.pos[key].y = clamp(S.pos[key].y, 0, Math.max(0, innerHeight - 40));
        placePanel(el, key);
        save();
      };
      grabEl.addEventListener('pointermove', move);
      grabEl.addEventListener('pointerup', up);
      grabEl.addEventListener('pointercancel', up);
    });
  }

  // The grip in the counter box's corner (shown while the menu is open) drags it bigger or smaller.
  function makeResizable(grip, panel) {
    grip.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation(); // not a drag of the whole box
      const startX = e.clientX;
      const startY = e.clientY;
      const startSize = S.hud.statsSize;
      const rect = panel.getBoundingClientRect();
      try {
        grip.setPointerCapture(e.pointerId);
      } catch (_) {}
      const move = (ev) => {
        const grow = Math.max((rect.width + ev.clientX - startX) / rect.width, (rect.height + ev.clientY - startY) / rect.height);
        S.hud.statsSize = Math.round(clamp(startSize * grow, 60, 250));
        panel.style.setProperty('--size', String(S.hud.statsSize / 100));
      };
      const up = () => {
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('pointerup', up);
        grip.removeEventListener('pointercancel', up);
        save();
        if (menuOpen && activeTab === 'hud') renderTab();
      };
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', up);
      grip.addEventListener('pointercancel', up);
    });
    grip.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      S.hud.statsSize = 100;
      panel.style.setProperty('--size', '1');
      save();
      if (menuOpen && activeTab === 'hud') renderTab();
    });
  }

  /* Apply All Settings */
  function applyAll() {
    applyCss();
    if (!root) return;
    const modern = S.ui.variant === 'modern';
    root.classList.toggle('ui-modern', modern);
    if (ui.variantStyle) ui.variantStyle.textContent = EMOTE_CSS + MODERN_CSS + (modern ? '' : CLASSIC_CSS);
    root.style.setProperty('--accent', S.accent);
    root.style.setProperty('--scale', String(S.hud.scale / 100));
    root.style.setProperty('--ui-scale', String(clamp(S.ui.scale || 100, 50, 200) / 100));
    ui.stats.classList.toggle('row', !S.hud.statsVertical);
    ui.stats.classList.toggle('nobars', !S.hud.pingBars);
    ui.stats.style.setProperty('--size', String(clamp(S.hud.statsSize || 100, 60, 250) / 100));
    root.style.setProperty('--opacity', String(S.hud.opacity / 100));

    ui.fps.row.hidden = !S.hud.fps;
    ui.ping.row.hidden = !S.hud.ping;
    ui.match.row.hidden = !S.hud.matchTimer;
    ui.clock.row.hidden = !S.hud.clock;
    ui.stats.hidden = !(S.hud.fps || S.hud.ping || S.hud.matchTimer || S.hud.clock);
    ui.keys.hidden = !S.hud.keystrokes;
    ui.cps.hidden = !S.hud.cps;
    ui.hudMusic.hidden = !S.hud.musicHud;
    if (ui.emoteHud) ui.emoteHud.hidden = !S.hud.emoteHud;
    refreshEmoteHud();
    syncEmoteRelay();

    placePanel(ui.stats, 'stats');
    placePanel(ui.keys, 'keys');
    placePanel(ui.hudMusic, 'musicHud');
    placePanel(ui.playlistModal, 'playlistModal');
    placePanel(ui.replayHud, 'replayHud');
    placePanel(ui.specCard, 'specCard');
    if (ui.emoteHud) placePanel(ui.emoteHud, 'emoteHud');
    if (ui.liveFeed) { placePanel(ui.liveFeed, 'liveFeed'); matchTracker.updateLiveFeedHud(); }
    if (ui.hpLabel) ui.hpLabel.hidden = !S.hud.hpNumber;
    if (ui.boostLabel) ui.boostLabel.hidden = !S.hud.adrenalineNumber;

    applyVisuals();
    refreshReplayUI();
    updateServerDropdownPings();
    readBars();
    updatePreview();
    updateStats(ui.lastFps || 0);
    updateWeaponBorders();
  }

  /* Live Stats Loop */
  const clicks = [];
  function tone(el, cls) {
    el.classList.remove('good', 'ok', 'bad');
    if (cls) el.classList.add(cls);
  }

  function refreshCpsInstant() {
    const now = performance.now();
    while (clicks.length && now - clicks[0] > 1000) clicks.shift();
    if (ui.cps) ui.cps.textContent = 'CPS ' + clicks.length;
  }

  function updateStats(fps) {
    ui.lastFps = fps;
    ui.stats.classList.toggle('away', S.hud.onlyInGame && !net.gameWs);

    setStat(ui.fps.v, fps ? String(fps) : '--');
    tone(ui.fps.v, !fps ? '' : fps >= 90 ? 'good' : fps >= 50 ? 'ok' : 'bad');

    if (net.ping == null) {
      setStat(ui.ping.v, '--');
      tone(ui.ping.v, '');
    } else {
      setStat(ui.ping.v, net.ping + ' ms');
      tone(ui.ping.v, net.ping < 60 ? 'good' : net.ping < 120 ? 'ok' : 'bad');
    }

    setStat(ui.match.v, net.matchStart ? fmtTime((performance.now() - net.matchStart) / 1000) : '--:--');
    if (S.hud.clock) setStat(ui.clock.v, clockFormat.format(new Date()));

    refreshCpsInstant();
    if (music.playing || (menuOpen && activeTab === 'music') || S.hud.musicHud || S.music.showVideo) updateMusicUI();
    updateReplayHud();
    if (menuOpen && activeTab === 'debug') {
      renderDebugOverview();
      renderDebugActivity();
      renderTelemetry();
    }
  }

  function startLoop() {
    let frames = 0;
    let last = performance.now();
    const tick = (now) => {
      frames++;
      if (now - last >= 500) {
        updateStats(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      if (replay.active) updateReplayHud();
      if (menuOpen && activeTab === 'music' && ui.visualizerCanvas?.isConnected && now - (tick.lastVisualizer || 0) >= (S.ui.variant === 'modern' ? 33 : 16)) {
        tick.lastVisualizer = now;
        renderVisualizer(ui.visualizerCanvas);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* Health, Adrenaline & Spectator Corner Card */
  let bars = { hp: null, boost: [] };
  let observer = null;
  let vignetteEl = null;

  function isCurrentlySpectating() {
    return (
      isVisibleEl(document.getElementById('btn-spectate-next-player')) ||
      isVisibleEl(document.getElementById('btn-spectate-prev-player')) ||
      isVisibleEl(document.getElementById('ui-spectate-options'))
    );
  }

  function resolveBars() {
    const hpBar = document.getElementById('ui-health-actual');
    const boostHost = document.getElementById('ui-boost-counter');
    if (!hpBar || !boostHost) return false;

    const hpHost = hpBar.parentElement || document.getElementById('ui-health-container');
    const boost = Array.from(boostHost.querySelectorAll('.ui-boost-base .ui-bar-inner'));
    const changed = bars.hp !== hpBar || boost.length !== bars.boost.length;
    bars = { hp: hpBar, boost };

    if (!ui.hpLabel || !ui.hpLabel.isConnected) {
      ui.hpLabel = h('div', { class: 'pl-health-text' }, '100%');
      hpHost.style.position = 'relative';
      hpHost.appendChild(ui.hpLabel);
    }
    if (!ui.boostLabel || !ui.boostLabel.isConnected) {
      ui.boostLabel = h('div', { class: 'pl-boost-display' }, 'AD: 0%');
      boostHost.style.position = 'relative';
      boostHost.appendChild(ui.boostLabel);
    }

    if (!vignetteEl || !vignetteEl.isConnected) {
      vignetteEl = h('div', { id: 'pl-low-hp-vignette' });
      document.body.appendChild(vignetteEl);
    }

    ui.hpLabel.hidden = !S.hud.hpNumber;
    ui.boostLabel.hidden = !S.hud.adrenalineNumber;

    if (changed) {
      if (observer) observer.disconnect();
      observer = new MutationObserver(readBars);
      if (hpBar) observer.observe(hpBar, { attributes: true, attributeFilter: ['style'] });
      for (const el of boost) {
        if (el) observer.observe(el, { attributes: true, attributeFilter: ['style'] });
      }
    }
    return true;
  }

  function updateSpectatorCard(hp, avgBoost) {
    if (!ui.specCard) return;
    const wanted = S.hud.spectatorCard && !!net.gameWs;
    const isSpectating = wanted && isCurrentlySpectating();
    const showCard = wanted && (isSpectating || menuOpen);
    ui.specCard.hidden = !showCard;
    if (!showCard) return;

    const hpColor = hp <= 25 ? '#ff6b6b' : hp <= 50 ? '#ffd166' : '#4ade80';
    const specNameRaw = isSpectating
      ? (document.getElementById('ui-spectate-text')?.textContent?.trim() ||
         document.querySelector('#ui-spectate-options .ui-spectate-player-name')?.textContent?.trim() ||
         '')
      : '';
    const kills =
      document.getElementById('ui-kill-counter')?.textContent?.trim() ||
      document.querySelector('.js-ui-kills, .ui-kill-counter')?.textContent?.trim() ||
      '0';
    const alive =
      document.getElementById('ui-players-alive')?.textContent?.trim() ||
      document.getElementById('ui-alive-counter')?.textContent?.trim() ||
      document.querySelector('.js-ui-players-alive')?.textContent?.trim() ||
      '--';

    ui.specName.textContent = specNameRaw ? specNameRaw : 'SPECTATING';
    ui.specMeta.textContent = `${kills} K · ${alive} Alive`;
    ui.specHpFill.style.width = `${hp}%`;
    ui.specHpFill.style.background = hpColor;
    ui.specHpVal.textContent = `${hp}%`;
    ui.specAdFill.style.width = `${avgBoost}%`;
    ui.specAdVal.textContent = `${avgBoost}%`;
  }

  function readBars() {
    if (!bars.hp || !ui.hpLabel) {
      updateSpectatorCard(100, 0);
      return;
    }

    const hpRaw = parseFloat(bars.hp.style.width || '0');
    const hp = clamp(isNaN(hpRaw) ? 0 : Math.round(hpRaw), 0, 100);
    const hpText = `${hp}%`;
    if (ui.hpLabel.textContent !== hpText) ui.hpLabel.textContent = hpText;

    ui.hpLabel.style.color = hp <= 25 ? '#ff6b6b' : hp <= 50 ? '#ffd166' : '#ffffff';

    if (vignetteEl) {
      const active = S.hud.lowHpAlert && hp > 0 && hp <= 25;
      vignetteEl.classList.toggle('active', active);
    }

    const weights = [25, 25, 40, 10];
    let totalBoost = 0;
    bars.boost.forEach((bar, i) => {
      const w = parseFloat(bar?.style?.width || '0');
      if (!isNaN(w)) totalBoost += w * ((weights[i] || 25) / 100);
    });
    const avgBoost = clamp(Math.round(totalBoost), 0, 100);
    const boostText = `AD: ${avgBoost}%`;
    if (ui.boostLabel.textContent !== boostText) ui.boostLabel.textContent = boostText;

    updateSpectatorCard(hp, avgBoost);
  }

  /* Gun Caliber Borders */
  function updateWeaponBorders() {
    const slots = document.querySelectorAll('.ui-weapon-switch');
    if (!slots || !slots.length) return;

    for (const slot of slots) {
      const isGun = slot.id === 'ui-weapon-id-1' || slot.id === 'ui-weapon-id-2' || slot.dataset.slot === '0' || slot.dataset.slot === '1';

      if (!S.ui.weaponBorders || !isGun) {
        slot.style.border = '';
        slot.style.boxShadow = '';
        continue;
      }

      const name = slot.querySelector('.ui-weapon-name')?.textContent?.trim();
      const color = name ? WEAPON_COLORS[name] : null;

      if (color) {
        slot.style.border = `2px solid ${color}`;
        slot.style.borderRadius = '8px';
        slot.style.boxShadow = S.visuals.hudGlow ? `0 0 14px ${color}66` : '';
      } else {
        slot.style.border = '2px solid rgba(255, 255, 255, 0.15)';
        slot.style.boxShadow = '';
      }
    }
  }

  /* Input Monitoring & Hotkeys */
  function isTypingTarget(e) {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return true;
    const sae = shadow?.activeElement;
    if (sae && (sae.tagName === 'INPUT' || sae.tagName === 'TEXTAREA' || sae.isContentEditable)) return true;
    const ae = document.activeElement;
    return !!(ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable));
  }

  function installInput() {
    const handleKeyChange = (e, isDown) => {
      const code = e.code || '';
      const key = (e.key || '').toLowerCase();

      if (code === 'KeyW' || key === 'w' || code === 'ArrowUp') ui.kW.classList.toggle('on', isDown);
      if (code === 'KeyA' || key === 'a' || code === 'ArrowLeft') ui.kA.classList.toggle('on', isDown);
      if (code === 'KeyS' || key === 's' || code === 'ArrowDown') ui.kS.classList.toggle('on', isDown);
      if (code === 'KeyD' || key === 'd' || code === 'ArrowRight') ui.kD.classList.toggle('on', isDown);
    };

    const mk = { down: false, dirty: false };
    window.addEventListener(
      'keydown',
      (e) => {
        if (rebinding || booting) return;
        if (e.code === S.menuKey) {
          if (!e.repeat) {
            mk.down = true;
            mk.dirty = false;
          }
          return;
        }
        if (mk.down) mk.dirty = true;
        if (e.code === 'Escape') {
          if (vanillaModalOpen) {
            e.preventDefault();
            e.stopImmediatePropagation();
            setVanillaReplaysModal(false);
            return;
          }
          if (menuOpen) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (activeTab === 'chess') {
              if (chess.pendingPromo) { chess.pendingPromo = null; renderChessBoard(); return; }
              if (chess.premoveQueue.length > 0) { clearChessPremoves(); renderChessAll(); return; }
              if (chess.selectedSq !== -1) { chess.selectedSq = -1; chess.legalFromSelected = []; renderChessBoard(); return; }
            }
            setMenu(false);
            return;
          }
        }
        if (menuOpen && activeTab === 'chess' && !chess.review.open && !isTypingTarget(e)) {
          if (e.code === 'ArrowLeft') {
            e.preventDefault();
            e.stopImmediatePropagation();
            chess.viewPly = Math.max(0, chess.viewPly - 1);
            renderChessAll();
            return;
          } else if (e.code === 'ArrowRight') {
            e.preventDefault();
            e.stopImmediatePropagation();
            chess.viewPly = Math.min(chess.moves.length, chess.viewPly + 1);
            renderChessAll();
            return;
          } else if (e.code === 'KeyF' && !e.repeat) {
            e.preventDefault();
            e.stopImmediatePropagation();
            chess.flipped = !chess.flipped;
            renderChessBoard();
            return;
          }
        }
        if (!menuOpen && !vanillaModalOpen && !isTypingTarget(e)) {
          if (replay.active) {
            const speedHotkeys = { F1: 0.5, F2: 1, F3: 2, F4: 4, F5: 8, F6: 16 };
            if (e.code in speedHotkeys) {
              e.preventDefault();
              setReplaySpeed(speedHotkeys[e.code]);
            } else if (e.code === 'F7') {
              e.preventDefault();
              toggleReplayPause();
            } else if (e.code === 'ArrowLeft') {
              e.preventDefault();
              seekReplayTo(replay.virtualTimeMs - 5000);
            } else if (e.code === 'ArrowRight') {
              e.preventDefault();
              seekReplayTo(replay.virtualTimeMs + 5000);
            } else if (e.code === 'BracketLeft' && !e.repeat) {
              e.preventDefault();
              jumpToMarker(-1);
            } else if (e.code === 'BracketRight' && !e.repeat) {
              e.preventDefault();
              jumpToMarker(1);
            } else if (e.code === REPLAY_CINEMA_CODE && S.replay.cinemaHotkey && !e.repeat) {
              e.preventDefault();
              setCinemaMode(!replay.cinema);
            }
          } else if (replay.recording && net.gameWs && e.code === REPLAY_BOOKMARK_CODE && S.replay.bookmarkHotkey && !e.repeat) {
            const t = Math.max(0, Math.round(performance.now() - replay.recording.startPerf));
            replay.recording.markers.push({ t, type: 'bookmark', label: 'Bookmark' });
            toast(`Bookmark dropped at ${fmtShortDuration(t)}`);
          }
        }
        handleKeyChange(e, true);
      },
      true
    );

    window.addEventListener(
      'keyup',
      (e) => {
        handleKeyChange(e, false);
        if (e.code === S.menuKey && mk.down) {
          const clean = !mk.dirty;
          mk.down = false;
          if (clean && !rebinding) setMenu(!menuOpen);
        }
      },
      true
    );

    window.addEventListener(
      'mousedown',
      (e) => {
        if (e.button === 0) {
          ui.kL.classList.add('on');
          clicks.push(performance.now());
          refreshCpsInstant();
        } else if (e.button === 2) {
          ui.kR.classList.add('on');
        }
      },
      true
    );

    window.addEventListener(
      'mouseup',
      (e) => {
        if (e.button === 0) ui.kL.classList.remove('on');
        else if (e.button === 2) ui.kR.classList.remove('on');
      },
      true
    );

    window.addEventListener('blur', () => {
      [ui.kW, ui.kA, ui.kS, ui.kD, ui.kL, ui.kR].forEach((k) => k.classList.remove('on'));
      mk.down = false;
    });

    window.addEventListener('resize', () => {
      placePanel(ui.stats, 'stats');
      placePanel(ui.keys, 'keys');
      placePanel(ui.hudMusic, 'musicHud');
      placePanel(ui.playlistModal, 'playlistModal');
      placePanel(ui.replayHud, 'replayHud');
      placePanel(ui.specCard, 'specCard');
      if (ui.emoteHud) placePanel(ui.emoteHud, 'emoteHud');
      if (ui.liveFeed) placePanel(ui.liveFeed, 'liveFeed');
    });

    const onRegionChange = () => {
      if (!net.gameWs) startPing();
    };
    document.getElementById('server-select-main')?.addEventListener('change', onRegionChange);
    document.getElementById('team-server-select')?.addEventListener('change', onRegionChange);
  }

  /* Custom-Only Emote SFX v2.3.1 (Per-Emote Search + Fixed Wheel + MQTT) */
  const CUSTOM_EMOTE_AUDIO_PREFIX = 'emote_slot_';
  const CUSTOM_EMOTE_KEY_PREFIX = 'emote_key:';
  const EMOTE_CATALOG_KEY = 'danonane.emoteCatalog.v1';
  const EMOTE_SLOT_COUNT = 6;
  const EMOTE_MAX_LOCAL_BYTES = 3 * 1024 * 1024;
  const EMOTE_MAX_SYNC_BYTES = 180 * 1024;
  const EMOTE_CHUNK_CHARS = 16000;
  const EMOTE_MAX_REMOTE_CACHE = 28;
  const EMOTE_MIME_RE = /^audio\/(mpeg|mp3|wav|x-wav|wave|ogg|webm|mp4|aac|x-m4a|flac)$/i;
  const EMOTE_TOPIC_PREFIX = 'danonane/emote/v2/';
  const EMOTE_MSG_TYPE = 13;                    // survev MsgType.Emote (client -> server)
  const EMOTE_IDMAP_KEY = 'danonane.emoteIdMap.v1';
  const EMOTE_SYNC_TARGET_BYTES = 172 * 1024;   // compressed sync copy must fit below EMOTE_MAX_SYNC_BYTES
  const EMOTE_SLOT_META = [
    { short: '↑', dir: 'top',    name: 'Wheel Top',    hk: 'Alt+1' },
    { short: '→', dir: 'right',  name: 'Wheel Right',  hk: 'Alt+2' },
    { short: '↓', dir: 'bottom', name: 'Wheel Bottom', hk: 'Alt+3' },
    { short: '←', dir: 'left',   name: 'Wheel Left',   hk: 'Alt+4' },
    { short: '5', dir: '',       name: 'Quick Slot 5', hk: 'Alt+5' },
    { short: '6', dir: '',       name: 'Quick Slot 6', hk: 'Alt+6' },
  ];
  const DIR_TO_SLOT = { top: 0, right: 1, bottom: 2, left: 3 };

  // Built-in emote id table, generated from the open-source survev game definitions (survev/survev @ 740d7bf).
  // The game sends every emote as a numeric id (its position in the game's object list), so with this table
  // the client knows which emote was used straight from the packet: no scanning or "link wheel" step needed.
  // One row per emote: id|icon key|name|icon file ('' when the emote has no unique icon).
  const BUILTIN_EMOTE_TABLE = `109|emote-medical-healthkit|Medical Healthkit|emote-medical-healthkit
110|ammo-box|Ammo Box|ammo-box
111|ammo-9mm|Ammo 9mm|ammo-9mm
112|ammo-12gauge|Ammo 12gauge|ammo-12gauge
113|ammo-762mm|Ammo 762mm|ammo-762mm
114|ammo-556mm|Ammo 556mm|ammo-556mm
115|ammo-50ae|Ammo 50ae|ammo-50ae
116|ammo-308sub|Ammo 308sub|ammo-308sub
117|ammo-flare|Ammo Flare|ammo-flare
118|ammo-45acp|Ammo 45acp|ammo-45acp
119|loot|Loot|
120|trick-nothing|Trick Nothing|
121|trick-size|Trick Size|
122|trick-m9|Trick M9|
123|trick-chatty|Trick Chatty|
124|trick-drain|Trick Drain|
125|treat-9mm|Treat 9mm|
126|treat-12g|Treat 12g|
127|treat-556|Treat 556|
128|treat-762|Treat 762|
129|treat-super|Treat Super|
130|bugle-inspiration-red|Bugle Inspiration Red|bugle-inspiration-red
131|bugle-final-red|Bugle Final Red|bugle-final-red
132|bugle-inspiration-blue|Bugle Inspiration Blue|bugle-inspiration-blue
133|bugle-final-blue|Bugle Final Blue|bugle-final-blue
134|thumbs-up|Thumbs Up|thumbs-up
135|face-sad|Sad Face|face-sad
136|face-happy|Happy Face|face-happy
137|face-boffy|Boffy|face-boffy
138|face-sadboffy|Sad Boffy|face-sadboffy
139|surviv|Surviv Logo|surviv
140|gg|GG|gg
141|question|Question Mark|question
142|tombstone|Tombstone|tombstone
143|face-joy|Joyful Face|face-joy
144|face-sob|Sobbing Face|face-sob
145|face-thinking|Thonk|face-thinking
146|flag-united-states-of-america|Flag United States|flag-united-states-of-america
147|flag-thailand|Flag Thailand|flag-thailand
148|flag-germany|Flag Germany|flag-germany
149|flag-france|Flag France|flag-france
150|flag-south-korea|Flag South Korea|flag-south-korea
151|flag-brazil|Flag Brazil|flag-brazil
152|flag-canada|Flag Canada|flag-canada
153|flag-spain|Flag Spain|flag-spain
154|flag-russia|Flag Russia|flag-russia
155|flag-mexico|Flag Mexico|flag-mexico
156|flag-republic-of-poland|Flag Poland|flag-republic-of-poland
157|flag-united-kingdom|Flag United Kingdom|flag-united-kingdom
158|flag-colombia|Flag Colombia|flag-colombia
159|flag-ukraine|Flag Ukraine|flag-ukraine
160|flag-turkey|Flag Turkey|flag-turkey
161|flag-philippines|Flag Philippines|flag-philippines
162|flag-czech-republic|Flag Czechia|flag-czech-republic
163|flag-peru|Flag Peru|flag-peru
164|flag-austria|Flag Austria|flag-austria
165|flag-argentina|Flag Argentina|flag-argentina
166|flag-japan|Flag Japan|flag-japan
167|flag-venezuela|Flag Venezuela|flag-venezuela
168|flag-vietnam|Flag Vietnam|flag-vietnam
169|flag-switzerland|Flag Switzerland|flag-switzerland
170|flag-netherlands|Flag Netherlands|flag-netherlands
171|flag-china|Flag China|flag-china
172|flag-taiwan|Flag Taiwan|flag-taiwan
173|flag-chile|Flag Chile|flag-chile
174|flag-australia|Flag Australia|flag-australia
175|flag-denmark|Flag Denmark|flag-denmark
176|flag-italy|Flag Italy|flag-italy
177|flag-sweden|Flag Sweden|flag-sweden
178|flag-ecuador|Flag Ecuador|flag-ecuador
179|flag-slovakia|Flag Slovakia|flag-slovakia
180|flag-hungary|Flag Hungary|flag-hungary
181|flag-romania|Flag Romania|flag-romania
182|flag-hong-kong|Flag Hong Kong|flag-hong-kong
183|flag-indonesia|Flag Indonesia|flag-indonesia
184|flag-finland|Flag Finland|flag-finland
185|flag-norway|Flag Norway|flag-norway
186|flag-bosnia-and-herzegovina|Flag Bosnia|flag-bosnia-and-herzegovina
187|flag-libya|Flag Libya|flag-libya
188|heart|Heart|heart
189|sleepy|Zzz|sleepy
190|flex|Flex|flex
191|face-angry|Angry Face|face-angry
192|face-upsidedown|Upside Down Face|face-upsidedown
193|teabag|Teabag|teabag
194|face-alien|Alien Face|face-alien
195|flag-belarus|Flag Belarus|flag-belarus
196|flag-belgium|Flag Belgium|flag-belgium
197|flag-kazakhstan|Flag Kazakhstan|flag-kazakhstan
198|egg|Egg|egg
199|police|Police Insignia|police
200|face-dab|Dab Face|face-dab
201|flag-malaysia|Flag Malaysia|flag-malaysia
202|flag-new-zealand|Flag New Zealand|flag-new-zealand
203|logo-surviv|PARMA|logo-surviv
204|logo-egg|The Egg|logo-egg
205|logo-swine|The Swine|logo-swine
206|logo-hydra|The Hydra|logo-hydra
207|logo-storm|The Storm|logo-storm
208|flag-honduras|Flag Honduras|flag-honduras
209|logo-caduceus|The Caduceus|logo-caduceus
210|face-imp|Imp Face|face-imp
211|face-monocle|Monocole Face|face-monocle
212|face-sunglass|Sunglasses Face|face-sunglass
213|face-headshot|Headshot!|face-headshot
214|potato|Potato|potato
215|tomato|Tomato|tomato
216|cake|Cake|cake
217|leek|Leek|leek
218|eggplant|Eggplant|eggplant
219|baguette|Baguette|baguette
220|chick|Chick|chick
221|flag-bolivia|Flag Bolivia|flag-bolivia
222|flag-croatia|Flag Croatia|flag-croatia
223|flag-india|Flag India|flag-india
224|flag-georgia|Flag Georgia|flag-georgia
225|flag-greece|Flag Greece|flag-greece
226|flag-guatemala|Flag Guatemala|flag-guatemala
227|flag-portugal|Flag Portugal|flag-portugal
228|flag-serbia|Flag Serbia|flag-serbia
229|flag-singapore|Flag Singapore|flag-singapore
230|flag-trinidad-and-tobago|Flag Trinidad and Tobago|flag-trinidad-and-tobago
231|flag-uruguay|Flag Uruguay|flag-uruguay
232|logo-conch|The Conch|logo-conch
233|pineapple|Pineapple|pineapple
234|coconut|Coconut|coconut
235|crab|Crab|crab
236|whale|Whale|whale
237|logo-meteor|The Meteor|logo-meteor
238|salt|Salt Shaker|salt
239|face-disappoint|Disappointed Face|face-disappoint
240|logo-crossing|The Crossing|logo-crossing
241|fish|Fish|fish
242|campfire|Campfire|campfire
243|chicken-dinner|Chicken Dinner|chicken-dinner
244|cattle|Cattle Skull|cattle
245|ice-cream|Ice Cream|ice-cream
246|cupcake|Cupcake|cupcake
247|donut|Donut|donut
248|logo-hatchet|The Hatchet|logo-hatchet
249|acorn|Acorn|acorn
250|leaf|Leaf|leaf
251|trunk|Tree Trunk|trunk
252|forest|Forest|forest
253|pumpkin|Pumpkin|pumpkin
254|candy-corn|Candy Corn|candy-corn
255|pilgrim-hat|Pilgrim|pilgrim-hat
256|turkey-animal|Turkey|turkey-animal
257|face-heart|Heart Face|face-heart
258|logo-chrysanthemum|The Chrysanthemum|logo-chrysanthemum
259|santa-hat|Santa Hat|santa-hat
260|snowman|Snowman|snowman
261|snowflake|Snowflake|snowflake
262|flag-morocco|Flag Morocco|flag-morocco
263|flag-estonia|Flag Estonia|flag-estonia
264|flag-algeria|Flag Algeria|flag-algeria
265|flag-egypt|Flag Egypt|flag-egypt
266|flag-azerbaijan|Flag Azerbaijan|flag-azerbaijan
267|flag-albania|Flag Albania|flag-albania
268|flag-lithuania|Flag Lithuania|flag-lithuania
269|flag-latvia|Flag Latvia|flag-latvia
270|flag-united-arab-emirates|Flag United Arab Emirates|flag-united-arab-emirates
271|flag-dominican-republic|Flag Dominican Republic|flag-dominican-republic
272|flag-palestine|Flag Palestine|flag-palestine
273|flag-iran|Flag Iran|flag-iran
274|flag-lebanon|Flag Lebanon|flag-lebanon
275|flag-yemen|Flag Yemen|flag-yemen
276|flag-transgender|Flag Transgender|flag-transgender
277|flag-pride|Flag Pride|flag-pride
278|flag-lesbian|Flag Lesbian|flag-lesbian
279|flag-gay|Flag Gay|flag-gay
280|flag-asexual|Flag Asexual|flag-asexual
281|flag-nonbinary|Flag Non-Binary|flag-nonbinary
282|flag-bisexual|Flag Bisexual|flag-bisexual
283|logo-cloud|The Cloud|logo-cloud
284|ghost-base|Ghost|ghost-base
285|face-bandaged|Bandaged Face|face-bandaged
286|face-picasso|Picasso Face|face-picasso
287|face-poo|Poo Face|face-poo
288|ok|Ok|ok
289|rainbow|Rainbow|rainbow
290|logo-twins|The Twins|logo-twins
291|antisocial|Antisocial|antisocial
292|timeout|Timeout!|timeout
293|face-traumatized|Traumatized Face|face-traumatized
294|bruh|b r u h|bruh
295|face-flattered|Flattered Face|face-flattered
296|face-salute|Saluting Face|face-salute
297|face-screaming|Screaming Face|face-screaming`;
  const builtinEmoteById = new Map();   // id -> { id, key, name, imgUrl }
  const builtinEmoteKeys = new Set();
  for (const line of BUILTIN_EMOTE_TABLE.split('\n')) {
    const [idStr, key, name, icon] = line.split('|');
    const id = Number(idStr);
    if (!Number.isInteger(id) || !key) continue;
    builtinEmoteById.set(id, { id, key, name, imgUrl: icon ? `/img/emotes/${icon}.svg` : '' });
    builtinEmoteKeys.add(key);
  }

  // Starter catalog of classic survev.io / surviv.io emotes (auto-scanner adds exact DOM keys + real icons!)
  const STARTER_EMOTE_CATALOG = [
    ['face-happy', 'Happy Face'], ['face-sad', 'Sad Face'], ['face-angry', 'Angry Face'],
    ['face-sunglasses', 'Sunglasses / Cool'], ['face-joy', 'Joy / Laugh'], ['face-sob', 'Sob / Crying'],
    ['face-thinking', 'Thinking'], ['face-upsidedown', 'Upside Down'], ['face-awe', 'Awe / Wow'],
    ['face-flushed', 'Flushed'], ['face-disappointed', 'Disappointed'], ['face-ghost', 'Ghost'],
    ['face-poo', 'Poo Face'], ['face-bandaged', 'Bandaged Face'], ['face-monocle', 'Monocle'],
    ['face-sleepy', 'Sleepy'], ['face-wink', 'Wink'], ['face-smile', 'Smile'],
    ['face-smirk', 'Smirk'], ['face-skull', 'Skull'], ['face-cowboy', 'Cowboy'],
    ['face-devil', 'Devil'], ['face-angel', 'Angel'], ['face-nerd', 'Nerd'],
    ['thumbs-up', 'Thumbs Up'], ['thumbs-down', 'Thumbs Down'], ['ok', 'OK Sign'],
    ['question', 'Question Mark'], ['exclamation', 'Exclamation'], ['tombstone', 'Tombstone'],
    ['skull', 'Skull & Crossbones'], ['heart', 'Heart'], ['surviv', 'Surviv Logo'],
    ['chicken', 'Chicken'], ['crown', 'Crown'], ['fire', 'Fire'], ['dab', 'Dab'],
    ['gg', 'GG'], ['pan', 'Pan'], ['potato', 'Potato'], ['egg', 'Egg'],
    ['salt', 'Salt'], ['wave', 'Wave'], ['eyes', 'Eyes'], ['clown', 'Clown'],
    ['flag-poland', 'Flag: Poland'], ['flag-usa', 'Flag: USA'], ['flag-china', 'Flag: China'],
    ['flag-germany', 'Flag: Germany'], ['flag-france', 'Flag: France'], ['flag-uk', 'Flag: UK'],
    ['flag-russia', 'Flag: Russia'], ['flag-brazil', 'Flag: Brazil'], ['flag-japan', 'Flag: Japan'],
    ['flag-korea', 'Flag: Korea'], ['flag-canada', 'Flag: Canada'], ['flag-mexico', 'Flag: Mexico'],
    ['flag-spain', 'Flag: Spain'], ['flag-italy', 'Flag: Italy'], ['flag-ukraine', 'Flag: Ukraine'],
  ].map(([key, name]) => ({ key, name, imgUrl: '' }));

  const emoteSlots = new Array(EMOTE_SLOT_COUNT).fill(null);
  const emoteByKey = new Map();       // emoteKey -> { key, hash, name, label, mime, size, objectUrl, synced, b64 }
  const emoteCatalog = new Map();     // emoteKey -> { key, name, imgUrl }
  const emoteRemoteCache = new Map(); // hash -> { objectUrl, mime, name, ts }
  const emoteIncomingChunks = new Map();
  const emotePendingPlay = new Map();
  const emoteRequested = new Map();
  const emoteSentAudioAt = new Map();

  for (const e of STARTER_EMOTE_CATALOG) emoteCatalog.set(e.key, { ...e });
  for (const e of builtinEmoteById.values()) emoteCatalog.set(e.key, { key: e.key, name: e.name, imgUrl: e.imgUrl });
  try {
    const savedCat = JSON.parse(localStorage.getItem(EMOTE_CATALOG_KEY) || '[]');
    if (Array.isArray(savedCat)) {
      for (const e of savedCat) {
        if (e && typeof e.key === 'string' && e.key) {
          const k = e.key.toLowerCase();
          const prev = emoteCatalog.get(k);
          emoteCatalog.set(k, { key: k, name: String(e.name || prev?.name || k), imgUrl: String(e.imgUrl || prev?.imgUrl || '') });
        }
      }
    }
  } catch (_) {}

  const emoteNet = {
    id: 'em_' + Math.random().toString(36).slice(2, 10),
    ws: null,
    status: 'offline',
    brokerIdx: 0,
    rxBuf: new Uint8Array(0),
    pktId: 1,
    pingTimer: 0,
    topic: '',
    extraTopics: [],
    topics: new Set(),
    seenPlayIds: new Map(),
    lastSentAt: 0,
    lastWheelFireAt: 0,
    lastFrom: new Map(),
    hooksInstalled: false,
    loaded: false,
    loadoutEl: null,
    loadoutSig: '',
    search: '',
    filter: 'all', // 'all' | 'set' | 'unset'
    wheelObserver: null,
    observedWheel: null,
    wheelOpen: false,
    lastHoverDir: '',
    lastHoverKey: '',
    lastHoverName: '',
    lastHoverImg: '',
    lastHoverAt: 0,
    mx: 0,
    my: 0,
    // v2.3.3
    seenOutTypes: new Set(),
    netSeen: false,
    idToKey: new Map(),
    domTimer: 0,
    lastGestureKey: '',
    lastGestureDir: '',
    lastGestureAt: 0,
    rmbDownX: 0,
    rmbDownY: 0,
    rmbDownAt: 0,
    rmbUpX: 0,
    rmbUpY: 0,
    rmbUpAt: 0,
    outbox: [],
    announced: new Set(),
    nextConnectAt: 0,
    failStreak: 0,
    blockedAudio: null,
    gestureBound: false,
    toldIds: new Set(),
    linkQueue: [],
    snapKey: '',
    snapAt: 0,
    snapDebug: '',
    snapGeo: '',
    lastDownBtn: -1,
    lastDownAt: 0,
    lastSnapMoveAt: 0,
    // Packet statistics (shown in the Debug tab) and ping separation
    outTotal: 0,
    outCounts: new Map(),
    emoteCount: 0,
    lastEmoteAt: 0,
    pingCount: 0,
    lastPingAt: 0,
    toldUnknown: false,
    // Built-in id table health: wheel readings that agree / disagree with it
    tableMatches: 0,
    tableMismatches: 0,
    tableLoggedBad: false,
  };
  try {
    const savedMap = JSON.parse(localStorage.getItem(EMOTE_IDMAP_KEY) || '[]');
    if (Array.isArray(savedMap)) for (const [id, key] of savedMap) if (Number.isInteger(id) && typeof key === 'string' && key) emoteNet.idToKey.set(id, key);
  } catch (_) {}
  function persistEmoteIdMap() {
    try { localStorage.setItem(EMOTE_IDMAP_KEY, JSON.stringify([...emoteNet.idToKey.entries()].slice(-300))); } catch (_) {}
  }

  let saveCatTimer = 0;
  function persistEmoteCatalog() {
    clearTimeout(saveCatTimer);
    saveCatTimer = setTimeout(() => {
      try {
        const arr = [...emoteCatalog.values()].filter((e) => !builtinEmoteKeys.has(e.key)).slice(0, 260);
        localStorage.setItem(EMOTE_CATALOG_KEY, JSON.stringify(arr));
      } catch (_) {}
    }, 350);
  }

  function normEmoteKey(k) {
    return String(k || '').toLowerCase().replace(/^(emote[_-]|img[_-])/i, '').replace(/[^a-z0-9]/g, '');
  }

  function emoteSimpleHash(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36);
  }

  function emoteHashBytes(u8) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < u8.length; i++) { h ^= u8[i]; h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36) + '_' + u8.length.toString(36);
  }

  function emoteCleanLabel(raw) {
    return String(raw || 'sound').replace(/\.[^.]+$/, '').replace(/[^\w\s.\-!?]/g, '').trim().slice(0, 22) || 'sound';
  }

  function prettifyEmoteKey(k) {
    return String(k || '')
      .replace(/^(emote[_-]|img[_-])/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b\w/g, (ch) => ch.toUpperCase()) || String(k || 'Emote');
  }

  function recordEmoteInCatalog(info) {
    if (!info || !info.key) return;
    const k = String(info.key).toLowerCase().slice(0, 48);
    if (!k || /^(top|right|bottom|left|middle|close|lock|blank|win|death)$/i.test(k)) return;
    const prev = emoteCatalog.get(k);
    const nextName = info.name && info.name !== k ? info.name : (prev?.name || prettifyEmoteKey(k));
    const nextImg = info.imgUrl || prev?.imgUrl || '';
    if (!prev || (nextImg && !prev.imgUrl) || (nextName && prev.name === prettifyEmoteKey(k) && nextName !== prev.name)) {
      emoteCatalog.set(k, { key: k, name: nextName, imgUrl: nextImg });
      persistEmoteCatalog();
    }
  }

  function extractEmoteFromEl(el) {
    if (!el) return null;
    if (isPingWheelEl(el)) return null; // ping wheel icons are not emotes
    const ds = el.dataset || {};
    const attrKey = ds.emote || ds.type || ds.id || ds.name || '';
    const imgEl = (el.matches?.('.ui-emote-image, .customize-item-image, .customize-list-item-image, img') ? el : el.querySelector?.('.ui-emote-image, .customize-item-image, .customize-list-item-image, img')) || el;
    let rawUrl = '';
    if (imgEl.tagName === 'IMG') {
      rawUrl = imgEl.currentSrc || imgEl.getAttribute('src') || '';
    } else {
      const bg = imgEl.style?.backgroundImage || getComputedStyle(imgEl).backgroundImage || '';
      const m = bg.match(/url\(["']?([^"')]+)["']?\)/i);
      if (m) rawUrl = m[1];
    }
    let slug = '';
    if (rawUrl && !rawUrl.startsWith('data:')) {
      const file = rawUrl.split('?')[0].split('#')[0].split('/').pop() || '';
      slug = file.replace(/\.(svg|png|webp|img|jpe?g|gif)$/i, '').toLowerCase();
    }
    if (slug === 'close' || slug === 'lock' || slug === 'blank') return null;
    const rawKey = slug || (attrKey && !/^(top|right|bottom|left|middle|win|death)$/i.test(attrKey) ? String(attrKey).toLowerCase() : '');
    if (!rawKey || /^ping([-_]|$)/.test(rawKey)) return null;
    const titleTxt = el.getAttribute?.('title') || el.getAttribute?.('aria-label') || el.querySelector?.('.customize-list-item-name, .name')?.textContent || '';
    const name = titleTxt.trim() ? titleTxt.trim().slice(0, 36) : prettifyEmoteKey(rawKey);
    return { key: rawKey, name, imgUrl: rawUrl };
  }

  function scanEmoteCatalogFromDOM(silent = true) {
    let added = 0;
    const before = emoteCatalog.size;
    const modal = document.getElementById('modal-customize');
    if (modal && isLoadoutEmotesCategoryOpen(modal)) {
      const items = modal.querySelectorAll('.customize-list-item, #customize-emote-wheel .ui-emote-parent, #customize-emote-autos .ui-emote-parent');
      for (const el of items) {
        const info = extractEmoteFromEl(el);
        if (info) recordEmoteInCatalog(info);
      }
    }
    const wheels = document.querySelectorAll('#ui-emotes, #ui-emote-wheel, .ui-emote-wheel');
    for (const w of wheels) {
      if (!w || w.id === 'ui-consumables' || w.id === 'customize-emote-wheel' || w.id === 'customize-emote-autos') continue;
      for (const p of w.querySelectorAll('.ui-emote-parent')) {
        const info = extractEmoteFromEl(p);
        if (info) recordEmoteInCatalog(info);
      }
    }
    added = emoteCatalog.size - before;
    if (!silent) toast(added > 0 ? `Found ${added} new emote${added === 1 ? '' : 's'}! (${emoteCatalog.size} total)` : `Catalog synced (${emoteCatalog.size} emotes). Open Loadout → Emotes to scan all!`);
    return added;
  }

  function getSoundForEmoteKey(emoteKey) {
    if (!emoteKey) return null;
    if (emoteByKey.has(emoteKey)) return emoteByKey.get(emoteKey);
    const n = normEmoteKey(emoteKey);
    if (!n) return null;
    for (const [k, v] of emoteByKey.entries()) {
      if (normEmoteKey(k) === n) return v;
    }
    return null;
  }

  function getEmoteSenderName() {
    const clean = (s) => String(s || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 18);
    for (const sel of ['#player-name-input-solo', '#player-name-input-team', '#start-menu .player-name-input', '#team-menu .player-name-input']) {
      const el = document.querySelector(sel);
      if (el && isVisibleEl(el)) {
        const v = clean(el.value);
        if (v) return v;
      }
    }
    const accEl = document.querySelector('#account-player-name, .account-player-name');
    if (accEl) {
      const acc = clean(accEl.textContent);
      if (acc && !/^(log\s*in|sign\s*in|account|guest)$/i.test(acc)) return acc;
    }
    try {
      const cfg = JSON.parse(localStorage.getItem('surviv_config') || '{}');
      const cfgName = clean(cfg?.playerName);
      if (cfgName) return cfgName;
    } catch (_) {}
    for (const sel of ['#player-name-input-solo', '#player-name-input-team']) {
      const v = clean(document.querySelector(sel)?.value);
      if (v) return v;
    }
    return clean(S.chess?.username) || 'Danonane';
  }

  // A short random code; letters and digits that are easy to confuse are left out.
  function newTeamCode() {
    const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    return 'T-' + [...crypto.getRandomValues(new Uint8Array(6))].map((n) => abc[n % abc.length]).join('');
  }

  function getEmoteTopicInfo() {
    if (S.emoteSfx.roomMode === 'match' && net.gameWs && net.gameUrl && !replay.active) {
      let gameId = '';
      let fallbackKey = String(net.gameUrl);
      try {
        const u = new URL(net.gameUrl, location.href);
        gameId = u.searchParams.get('gameId') || net.lastFindGameId || '';
        fallbackKey = u.host + u.pathname + u.search;
      } catch (_) {}
      const seedTopic = net.mapSeedKey ? (EMOTE_TOPIC_PREFIX + 'seed/' + emoteSimpleHash(net.mapSeedKey)) : '';
      const matchTopic = gameId ? (EMOTE_TOPIC_PREFIX + 'match/' + emoteSimpleHash(gameId)) : '';
      const primary = seedTopic || matchTopic || (EMOTE_TOPIC_PREFIX + 'match/' + emoteSimpleHash(fallbackKey));
      const extra = (seedTopic && matchTopic && seedTopic !== matchTopic) ? [matchTopic] : [];
      return { topic: primary, extra, label: 'Match' };
    }
    const code = String(S.emoteSfx.roomCode || 'LOBBY').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'LOBBY';
    return { topic: EMOTE_TOPIC_PREFIX + 'room/' + code, extra: [], label: 'Room: ' + code };
  }

  let activeEmoteAudio = null;
  function playCustomAudioUrl(url, isRetry) {
    if (!url || !S.emoteSfx.enabled || replay.active) return;

    // Emote sounds share one playback channel. A new emote cuts off the
    // previous sound so rapid wheel use never stacks several sounds.
    if (activeEmoteAudio) {
      const previous = activeEmoteAudio;
      activeEmoteAudio = null;
      try { previous.pause(); previous.currentTime = 0; } catch (_) {}
    }

    let a = null;
    try {
      a = new Audio(url);
      activeEmoteAudio = a;
      const clearIfCurrent = () => {
        if (activeEmoteAudio === a) activeEmoteAudio = null;
      };
      a.addEventListener('ended', clearIfCurrent, { once: true });
      a.addEventListener('error', clearIfCurrent, { once: true });
      a.volume = clamp((Number(S.emoteSfx.volume) || 65) / 100, 0.05, 1);
      const p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          clearIfCurrent();
          addDebugLog('Emote audio blocked: ' + ((err && err.message) || err) + (isRetry ? '' : ' (will retry on next click/key)'), 'warn');
          if (!isRetry) emoteNet.blockedAudio = { url, at: Date.now() };
        });
      }
    } catch (err) {
      if (a && activeEmoteAudio === a) activeEmoteAudio = null;
      addDebugLog('Emote audio error: ' + ((err && err.message) || err), 'warn');
    }
  }
  // Browsers block audio that starts without a recent user gesture. Retry the last blocked sound on the next one.
  function bindAudioGestureRetry() {
    if (emoteNet.gestureBound) return;
    emoteNet.gestureBound = true;
    const retry = () => {
      const b = emoteNet.blockedAudio;
      if (!b) return;
      emoteNet.blockedAudio = null;
      if (Date.now() - b.at < 4000) playCustomAudioUrl(b.url, true);
    };
    window.addEventListener('pointerdown', retry, { capture: true, passive: true });
    window.addEventListener('keydown', retry, { capture: true, passive: true });
  }

  function findLocalEmoteByHash(hash) {
    if (!hash) return null;
    for (const v of emoteByKey.values()) {
      if (v && v.hash === hash) return v;
    }
    for (let i = 0; i < EMOTE_SLOT_COUNT; i++) {
      const s = emoteSlots[i];
      if (s && s.hash === hash) return s;
    }
    return null;
  }

  // Build a mono 16-bit WAV (<= EMOTE_SYNC_TARGET_BYTES) from any audio file the browser can decode.
  function encodeWavMono16(samples, sampleRate) {
    const n = samples.length;
    const buf = new ArrayBuffer(44 + n * 2);
    const dv = new DataView(buf);
    const wr = (o, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(o + i, str.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sampleRate, true); dv.setUint32(28, sampleRate * 2, true);
    dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const v = Math.max(-1, Math.min(1, samples[i]));
      dv.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    return new Uint8Array(buf);
  }

  async function makeCompressedSyncBytes(srcBytes) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Ctx || !Off) throw new Error('Web Audio unavailable');
    const ctx = new Ctx();
    let decoded;
    try {
      decoded = await ctx.decodeAudioData(srcBytes.buffer.slice(srcBytes.byteOffset, srcBytes.byteOffset + srcBytes.byteLength));
    } finally {
      try { ctx.close(); } catch (_) {}
    }
    const maxBytes = EMOTE_SYNC_TARGET_BYTES - 44;
    let sr = 8000;
    for (const cand of [22050, 16000, 12000, 8000]) {
      if (decoded.duration * cand * 2 <= maxBytes) { sr = cand; break; }
    }
    const maxSec = maxBytes / (sr * 2);
    const sec = Math.min(decoded.duration, maxSec);
    const frames = Math.max(1, Math.floor(sec * sr));
    const off = new Off(1, frames, sr);
    const src = off.createBufferSource();
    src.buffer = decoded;
    src.connect(off.destination);
    src.start(0);
    const rendered = await off.startRendering();
    const data = rendered.getChannelData(0).slice();
    if (sec < decoded.duration) { // trimmed: short fade-out so it does not click
      const fade = Math.min(data.length, Math.floor(sr * 0.08));
      for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade;
    }
    return encodeWavMono16(data, sr);
  }

  // Everything needed to play locally + relay to teammates, built from a stored IndexedDB record.
  async function buildEmoteEntryFromRecord(rec, key) {
    const bytes = new Uint8Array(await rec.blob.arrayBuffer());
    const mime = rec.mime || rec.blob.type || 'audio/mpeg';
    let syncBytes = null, syncMime = mime, compressed = false;
    if (bytes.length <= EMOTE_MAX_SYNC_BYTES) {
      syncBytes = bytes;
    } else if (rec.syncBlob) {
      syncBytes = new Uint8Array(await rec.syncBlob.arrayBuffer());
      syncMime = rec.syncMime || 'audio/wav';
      compressed = true;
    } else {
      try {
        syncBytes = await makeCompressedSyncBytes(bytes);
        syncMime = 'audio/wav';
        compressed = true;
        rec.syncBlob = new Blob([syncBytes], { type: 'audio/wav' });
        rec.syncMime = 'audio/wav';
        try { // cache so we only compress once
          const db = await assetsIdbOpen();
          await new Promise((resolve) => {
            const tx = db.transaction(ASSETS_STORE, 'readwrite');
            tx.objectStore(ASSETS_STORE).put(rec);
            tx.oncomplete = () => resolve(); tx.onerror = () => resolve();
          });
        } catch (_) {}
      } catch (err) {
        addDebugLog('Emote sound too large to sync and could not be compressed: ' + ((err && err.message) || err), 'warn');
      }
    }
    if (syncBytes && syncBytes.length > EMOTE_MAX_SYNC_BYTES) syncBytes = null;
    const synced = !!syncBytes;
    const entry = {
      hash: synced ? emoteHashBytes(syncBytes) : (rec.hash || emoteHashBytes(bytes)),
      name: rec.name || 'sound',
      label: emoteCleanLabel(rec.name),
      mime,
      syncMime,
      size: bytes.length,
      objectUrl: URL.createObjectURL(rec.blob),
      synced,
      compressed,
      b64: synced ? uint8ToBase64(syncBytes) : '',
    };
    if (key) entry.key = key;
    return entry;
  }

  async function loadCustomEmoteSlots() {
    if (emoteNet.loaded) return;
    emoteNet.loaded = true;
    try {
      const db = await assetsIdbOpen();
      const all = await new Promise((resolve) => {
        const tx = db.transaction(ASSETS_STORE, 'readonly');
        const req = tx.objectStore(ASSETS_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
      for (const rec of all) {
        if (!rec || !rec.blob || typeof rec.id !== 'string') continue;
        try {
          if (rec.id.startsWith(CUSTOM_EMOTE_AUDIO_PREFIX)) {
            const idx = Number(rec.id.slice(CUSTOM_EMOTE_AUDIO_PREFIX.length));
            if (!Number.isInteger(idx) || idx < 0 || idx >= EMOTE_SLOT_COUNT) continue;
            emoteSlots[idx] = await buildEmoteEntryFromRecord(rec, '');
          } else if (rec.id.startsWith(CUSTOM_EMOTE_KEY_PREFIX)) {
            const key = rec.id.slice(CUSTOM_EMOTE_KEY_PREFIX.length).toLowerCase();
            if (!key) continue;
            emoteByKey.set(key, await buildEmoteEntryFromRecord(rec, key));
            recordEmoteInCatalog({ key, name: rec.emoteName || prettifyEmoteKey(key) });
          }
        } catch (err) {
          addDebugLog('Emote sound load error (' + rec.id + '): ' + ((err && err.message) || err), 'warn');
        }
        refreshAllEmoteUIs();
      }
    } catch (err) {
      addDebugLog('Emote audio DB load error: ' + err.message, 'warn');
    }
    refreshAllEmoteUIs();
  }

  async function saveAudioEntry(id, extra, file) {
    if (!file) return null;
    const okType = /^audio\//i.test(file.type || '') || /\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i.test(file.name || '');
    if (!okType) { toast('Unsupported audio file. Use MP3, WAV, OGG, M4A, FLAC, or AAC.'); return null; }
    if (file.size > EMOTE_MAX_LOCAL_BYTES) { toast('File too large (max 3 MB).'); return null; }
    let bytes;
    try { bytes = new Uint8Array(await file.arrayBuffer()); } catch (err) { toast('Could not read audio file: ' + err.message); return null; }
    const mime = EMOTE_MIME_RE.test(file.type || '') ? file.type : 'audio/mpeg';
    const rec = { id, ...extra, blob: file, mime, name: file.name || 'sound.mp3', size: bytes.length, hash: emoteHashBytes(bytes) };
    let entry;
    try { entry = await buildEmoteEntryFromRecord(rec, ''); } catch (err) { toast('Could not process sound: ' + err.message); return null; }
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).put(rec); // rec now also carries the compressed sync copy when needed
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) { toast('Could not save sound: ' + err.message); return null; }
    return entry;
  }

  async function saveCustomEmoteSlotFile(idx, file) {
    if (idx < 0 || idx >= EMOTE_SLOT_COUNT) return;
    const obj = await saveAudioEntry(CUSTOM_EMOTE_AUDIO_PREFIX + idx, { slot: idx }, file);
    if (!obj) return;
    const prev = emoteSlots[idx]?.objectUrl;
    emoteSlots[idx] = obj;
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 600);
    emoteNet.loadoutSig = '';
    refreshAllEmoteUIs();
    playCustomAudioUrl(obj.objectUrl);
    toast(`${EMOTE_SLOT_META[idx].name} set: ${obj.label} (${obj.synced ? (obj.compressed ? 'synced, auto-compressed' : 'synced') : 'local only'})`);
  }

  async function saveCustomEmoteForKey(emoteKey, emoteName, file) {
    const k = String(emoteKey || '').toLowerCase();
    if (!k) return;
    const obj = await saveAudioEntry(CUSTOM_EMOTE_KEY_PREFIX + k, { emoteKey: k, emoteName: emoteName || prettifyEmoteKey(k) }, file);
    if (!obj) return;
    obj.key = k;
    const prev = emoteByKey.get(k)?.objectUrl;
    emoteByKey.set(k, obj);
    recordEmoteInCatalog({ key: k, name: emoteName || prettifyEmoteKey(k) });
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 600);
    emoteNet.loadoutSig = '';
    refreshAllEmoteUIs();
    playCustomAudioUrl(obj.objectUrl);
    toast(`${emoteName || k} set: ${obj.label} (${obj.synced ? (obj.compressed ? 'synced, auto-compressed' : 'synced') : 'local only'})`);
  }

  async function clearDbKey(id) {
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  }

  async function clearCustomEmoteSlot(idx) {
    await clearDbKey(CUSTOM_EMOTE_AUDIO_PREFIX + idx);
    const prev = emoteSlots[idx]?.objectUrl;
    emoteSlots[idx] = null;
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 600);
    emoteNet.loadoutSig = '';
    refreshAllEmoteUIs();
    toast(`${EMOTE_SLOT_META[idx].name} cleared`);
  }

  async function clearCustomEmoteForKey(emoteKey) {
    const k = String(emoteKey || '').toLowerCase();
    await clearDbKey(CUSTOM_EMOTE_KEY_PREFIX + k);
    const prev = emoteByKey.get(k)?.objectUrl;
    emoteByKey.delete(k);
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 600);
    emoteNet.loadoutSig = '';
    refreshAllEmoteUIs();
    toast(`Cleared sound for ${emoteCatalog.get(k)?.name || k}`);
  }

  function getEmoteStatusBadge() {
    const info = getEmoteTopicInfo();
    if (!S.emoteSfx.enabled || !S.emoteSfx.syncOthers) return ['Local only', ''];
    const hostUrl = CHESS_MQTT_BROKERS[emoteNet.brokerIdx % CHESS_MQTT_BROKERS.length] || '';
    const brokerShort = hostUrl.includes('emqx') ? 'emqx' : hostUrl.includes('hivemq') ? 'hivemq' : 'mosquitto';
    const chanTag = info.label === 'Match' ? `Match #${info.topic.slice(-5)}` : info.label;
    if (emoteNet.status === 'online') return [`${chanTag} · ${brokerShort}`, 'on'];
    if (emoteNet.status === 'connecting') return [`Connecting (${brokerShort})…`, 'warn'];
    if (emoteNet.status === 'error') return [`Relay offline (${brokerShort})`, 'error'];
    return ['Offline', ''];
  }

  function refreshEmoteStatusUI() {
    const [txt, tone] = getEmoteStatusBadge();
    if (ui.emoteStatus && ui.emoteStatus.isConnected) { ui.emoteStatus.className = 'chip ' + tone; ui.emoteStatus.textContent = txt; }
    const loChip = document.getElementById('pl-lo-status');
    if (loChip) { loChip.className = 'pl-lo-chip ' + tone; loChip.textContent = txt; }
  }

  function disconnectEmoteRelay() {
    clearInterval(emoteNet.pingTimer);
    if (emoteNet.ws) {
      try { if (emoteNet.ws.readyState === 1) emoteNet.ws.send(new Uint8Array([0xe0, 0x00])); emoteNet.ws.close(); } catch (_) {}
    }
    emoteNet.ws = null; emoteNet.status = 'offline'; emoteNet.topic = ''; emoteNet.extraTopics = []; emoteNet.topics.clear(); emoteNet.rxBuf = new Uint8Array(0);
    refreshEmoteStatusUI();
  }

  function sendEmoteRaw(bytes) {
    if (!emoteNet.ws || emoteNet.ws.readyState !== 1) return false;
    try { emoteNet.ws.send(bytes); return true; } catch (_) { return false; }
  }

  function getActiveEmoteTopics() {
    return [emoteNet.topic, ...(emoteNet.extraTopics || [])].filter(Boolean);
  }

  function syncEmoteRelay() {
    if (!S.emoteSfx.enabled || !S.emoteSfx.syncOthers || replay.active) {
      if (emoteNet.ws) disconnectEmoteRelay(); else refreshEmoteStatusUI();
      return;
    }
    const info = getEmoteTopicInfo();
    const wantList = [info.topic, ...(info.extra || [])].filter(Boolean);
    const wantSet = new Set(wantList);
    if (emoteNet.status === 'online' && emoteNet.ws && emoteNet.ws.readyState === 1) {
      const toUnsub = [...emoteNet.topics].filter((t) => !wantSet.has(t));
      const toSub = wantList.filter((t) => !emoteNet.topics.has(t));
      if (toUnsub.length || toSub.length || emoteNet.topic !== info.topic) {
        if (toUnsub.length) sendEmoteRaw(mqttBuildUnsubscribe(emoteNet.pktId++, toUnsub));
        if (toSub.length) sendEmoteRaw(mqttBuildSubscribe(emoteNet.pktId++, toSub));
        emoteNet.topic = info.topic;
        emoteNet.extraTopics = info.extra || [];
        emoteNet.topics = wantSet;
        addDebugLog('Emote relay channels: ' + wantList.map((t) => t.replace(EMOTE_TOPIC_PREFIX, '')).join(' + '));
        flushEmoteOutbox();
      }
      refreshEmoteStatusUI();
      return;
    }
    if (emoteNet.ws && (emoteNet.ws.readyState === 0 || emoteNet.ws.readyState === 1)) return;
    if (Date.now() < emoteNet.nextConnectAt) return;
    const url = CHESS_MQTT_BROKERS[emoteNet.brokerIdx % CHESS_MQTT_BROKERS.length];
    emoteNet.status = 'connecting'; emoteNet.rxBuf = new Uint8Array(0); refreshEmoteStatusUI();
    let ws, connectedOnce = false;
    try { ws = new NativeWS(url, ['mqtt']); ws.binaryType = 'arraybuffer'; } catch (_) { emoteNet.status = 'error'; emoteNet.nextConnectAt = Date.now() + 4000; refreshEmoteStatusUI(); return; }
    emoteNet.ws = ws;
    const timer = setTimeout(() => { if (!connectedOnce && emoteNet.ws === ws) { try { ws.close(); } catch (_) {} } }, 6000);
    ws.onopen = () => { if (emoteNet.ws === ws) sendEmoteRaw(mqttBuildConnect('dnem2_' + emoteNet.id + '_' + Math.floor(Math.random() * 999), '', '')); };
    ws.onmessage = async (ev) => {
      if (emoteNet.ws !== ws) return;
      let chunk;
      if (ev.data instanceof ArrayBuffer) chunk = new Uint8Array(ev.data);
      else if (ev.data instanceof Blob) chunk = new Uint8Array(await ev.data.arrayBuffer());
      else return;
      const merged = new Uint8Array(emoteNet.rxBuf.length + chunk.length);
      merged.set(emoteNet.rxBuf, 0); merged.set(chunk, emoteNet.rxBuf.length);
      emoteNet.rxBuf = mqttParseFrames(merged, (pkt) => {
        if (pkt.type === 2) {
          if (pkt.body && pkt.body.length >= 2 && pkt.body[1] !== 0) {
            addDebugLog('Emote relay refused by ' + url + ' (code ' + pkt.body[1] + ')', 'warn');
            try { ws.close(); } catch (_) {}
            return;
          }
          clearTimeout(timer); connectedOnce = true; emoteNet.status = 'online'; emoteNet.failStreak = 0;
          const curInfo = getEmoteTopicInfo();
          const curList = [curInfo.topic, ...(curInfo.extra || [])].filter(Boolean);
          emoteNet.topic = curInfo.topic; emoteNet.extraTopics = curInfo.extra || []; emoteNet.topics = new Set(curList);
          sendEmoteRaw(mqttBuildSubscribe(emoteNet.pktId++, curList));
          addDebugLog('Emote relay online via ' + url.replace(/^wss?:\/\//, '').split('/')[0] + ' · ' + curInfo.label);
          clearInterval(emoteNet.pingTimer);
          emoteNet.pingTimer = setInterval(() => { if (emoteNet.status === 'online') sendEmoteRaw(new Uint8Array([0xc0, 0x00])); }, 20000);
          refreshEmoteStatusUI();
          flushEmoteOutbox();
        } else if (pkt.type === 3) handleIncomingEmotePacket(pkt.topic, pkt.payload);
      });
    };
    ws.onerror = () => clearTimeout(timer);
    ws.onclose = () => {
      clearTimeout(timer); if (emoteNet.ws !== ws) return;
      emoteNet.ws = null; emoteNet.topic = ''; emoteNet.extraTopics = []; emoteNet.topics.clear(); clearInterval(emoteNet.pingTimer);
      if (!connectedOnce) {
        emoteNet.failStreak++;
        addDebugLog('Emote relay could not connect to ' + url.replace(/^wss?:\/\//, '').split('/')[0] + ' — trying next broker', 'warn');
        emoteNet.brokerIdx = (emoteNet.brokerIdx + 1) % CHESS_MQTT_BROKERS.length;
        emoteNet.status = 'connecting';
        emoteNet.nextConnectAt = Date.now() + Math.min(8000, 300 + emoteNet.failStreak * 700);
      } else {
        addDebugLog('Emote relay connection dropped — reconnecting', 'warn');
        emoteNet.status = 'error';
        emoteNet.nextConnectAt = Date.now() + 1200;
      }
      refreshEmoteStatusUI();
    };
  }

  function emotePublish(obj) {
    syncEmoteRelay();
    const payload = JSON.stringify(obj);
    const targets = getActiveEmoteTopics();
    if (emoteNet.status === 'online' && targets.length) {
      let sent = false;
      for (const t of targets) { if (sendEmoteRaw(mqttBuildPublish(t, payload, false))) sent = true; }
      if (sent) return true;
    }
    emoteNet.outbox.push({ payload, at: Date.now() });
    if (emoteNet.outbox.length > 8) emoteNet.outbox.shift();
    syncEmoteRelay();
    return false;
  }

  function flushEmoteOutbox() {
    const targets = getActiveEmoteTopics();
    if (emoteNet.status !== 'online' || !targets.length || !emoteNet.outbox.length) return;
    const now = Date.now();
    const items = emoteNet.outbox.splice(0);
    for (const it of items) {
      if (now - it.at > 6000) continue;
      for (const t of targets) sendEmoteRaw(mqttBuildPublish(t, it.payload, false));
    }
  }

  function emoteSendAudioChunks(local, targetId, targetTopics = null) {
    if (!local || !local.synced || !local.b64) return;
    const total = Math.ceil(local.b64.length / EMOTE_CHUNK_CHARS);
    if (total < 1 || total > 20) return;
    const destList = Array.isArray(targetTopics) && targetTopics.length ? targetTopics : getActiveEmoteTopics();
    for (let i = 0; i < total; i++) {
      const part = local.b64.slice(i * EMOTE_CHUNK_CHARS, (i + 1) * EMOTE_CHUNK_CHARS);
      setTimeout(() => {
        if (emoteNet.status === 'online') {
          const msgStr = JSON.stringify({ t: 'chunk', senderId: emoteNet.id, targetId, hash: local.hash, mime: local.syncMime || local.mime, name: local.label, idx: i, total, data: part });
          for (const t of destList) {
            if (emoteNet.topics.has(t)) sendEmoteRaw(mqttBuildPublish(t, msgStr, false));
          }
        }
      }, i * 30);
    }
  }

  function handleIncomingEmotePacket(topic, payloadStr) {
    if (!emoteNet.topics.has(topic) || !S.emoteSfx.enabled || replay.active) return;
    let msg; try { msg = JSON.parse(payloadStr); } catch (_) { return; }
    if (!msg || typeof msg !== 'object' || msg.senderId === emoteNet.id) return;

    if (msg.t === 'play') {
      if (S.emoteSfx.muteOthers) return;
      if (typeof msg.hash !== 'string' || !/^[a-z0-9_]{3,28}$/i.test(msg.hash)) return;
      const now = performance.now();
      if (msg.mid) {
        if (emoteNet.seenPlayIds.has(msg.mid)) return;
        if (emoteNet.seenPlayIds.size > 150) emoteNet.seenPlayIds.clear();
        emoteNet.seenPlayIds.set(msg.mid, now);
      }
      const prev = emoteNet.lastFrom.get(msg.senderId) || 0;
      if (now - prev < 250) return;
      if (emoteNet.lastFrom.size > 100) emoteNet.lastFrom.clear();
      emoteNet.lastFrom.set(msg.senderId, now);
      const safeName = String(msg.name || 'Danonane Player').replace(/[^\w\s.\-!?]/g, '').slice(0, 18) || 'Player';
      const safeLabel = emoteCleanLabel(msg.label || 'emote');
      const local = findLocalEmoteByHash(msg.hash), cached = emoteRemoteCache.get(msg.hash);
      const hitUrl = local?.objectUrl || cached?.objectUrl;
      addDebugLog(`Emote sound from ${safeName}: ${safeLabel}${hitUrl ? '' : ' (downloading)'}`);
      if (hitUrl) {
        if (cached) cached.ts = Date.now();
        playCustomAudioUrl(hitUrl);
        if (S.emoteSfx.showPopup) toast(`🔊 ${safeName}: ${safeLabel}`);
        return;
      }
      emotePendingPlay.set(msg.hash, { name: safeName, label: safeLabel, at: Date.now() });
      setTimeout(() => {
        const pend = emotePendingPlay.get(msg.hash);
        if (!pend || emoteRemoteCache.has(msg.hash)) return;
        const t = performance.now();
        if (t - (emoteRequested.get(msg.hash) || 0) < 2500) return;
        emoteRequested.set(msg.hash, t);
        if (emoteNet.status === 'online' && emoteNet.topics.has(topic)) {
          sendEmoteRaw(mqttBuildPublish(topic, JSON.stringify({ t: 'need', senderId: emoteNet.id, targetId: msg.senderId, hash: msg.hash, ts: Date.now() }), false));
        }
      }, 220);
    } else if (msg.t === 'ping') {
      if (msg.mid) {
        if (emoteNet.seenPlayIds.has(msg.mid)) return;
        emoteNet.seenPlayIds.set(msg.mid, performance.now());
      }
      const who = String(msg.name || 'Player').replace(/[^\w\s.\-!?]/g, '').slice(0, 18) || 'Player';
      addDebugLog(`Emote sync test received from ${who} on ${topic.replace(EMOTE_TOPIC_PREFIX, '')}`);
      toast(`📡 Sync OK — heard ${who} on ${topic.replace(EMOTE_TOPIC_PREFIX, '')}`);
    } else if (msg.t === 'need') {
      if (msg.targetId !== emoteNet.id) return;
      const local = findLocalEmoteByHash(msg.hash);
      if (!local || !local.synced || !local.b64) return;
      const rk = msg.senderId + ':' + msg.hash, now = performance.now();
      if (now - (emoteSentAudioAt.get(rk) || 0) < 1200) return;
      emoteSentAudioAt.set(rk, now); if (emoteSentAudioAt.size > 120) emoteSentAudioAt.clear();
      emoteSendAudioChunks(local, msg.senderId, [topic]);
    } else if (msg.t === 'chunk') {
      if (msg.targetId !== emoteNet.id && msg.targetId !== '*') return;
      if (typeof msg.hash !== 'string' || !/^[a-z0-9_]{3,28}$/i.test(msg.hash)) return;
      if (findLocalEmoteByHash(msg.hash) || emoteRemoteCache.has(msg.hash)) return;
      if (typeof msg.data !== 'string' || msg.data.length > EMOTE_CHUNK_CHARS + 64) return;
      const total = Number(msg.total), idx = Number(msg.idx);
      if (!Number.isInteger(total) || !Number.isInteger(idx) || total < 1 || total > 20 || idx < 0 || idx >= total) return;
      const mime = EMOTE_MIME_RE.test(msg.mime || '') ? msg.mime : 'audio/mpeg';
      const nowMs = Date.now();
      for (const [k, v] of emoteIncomingChunks.entries()) if (nowMs - v.createdAt > 15000) emoteIncomingChunks.delete(k);
      const ck = msg.senderId + ':' + msg.hash;
      let entry = emoteIncomingChunks.get(ck);
      if (!entry) { entry = { total, got: 0, parts: new Array(total), mime, name: emoteCleanLabel(msg.name), hash: msg.hash, createdAt: nowMs }; emoteIncomingChunks.set(ck, entry); }
      if (!entry.parts[idx]) { entry.parts[idx] = msg.data; entry.got++; }
      if (entry.got === entry.total) {
        emoteIncomingChunks.delete(ck);
        try {
          const bytes = base64ToUint8(entry.parts.join(''));
          if (!bytes.length || bytes.length > EMOTE_MAX_SYNC_BYTES + 1024) return;
          const url = URL.createObjectURL(new Blob([bytes], { type: entry.mime }));
          if (emoteRemoteCache.size >= EMOTE_MAX_REMOTE_CACHE) {
            let oldK = null, oldTs = Infinity;
            for (const [k, v] of emoteRemoteCache.entries()) if (v.ts < oldTs) { oldTs = v.ts; oldK = k; }
            if (oldK) { URL.revokeObjectURL(emoteRemoteCache.get(oldK).objectUrl); emoteRemoteCache.delete(oldK); }
          }
          emoteRemoteCache.set(entry.hash, { objectUrl: url, mime: entry.mime, name: entry.name, ts: Date.now() });
          addDebugLog(`Received emote sound "${entry.name}" (${fmtBytes(bytes.length)})`);
          const pend = emotePendingPlay.get(entry.hash); emotePendingPlay.delete(entry.hash);
          if (pend && Date.now() - pend.at < 8000 && !S.emoteSfx.muteOthers) { playCustomAudioUrl(url); if (S.emoteSfx.showPopup) toast(`🔊 ${pend.name}: ${pend.label}`); }
        } catch (_) {}
      }
    }
  }

  function playAndBroadcastEmoteObj(obj, emoteKey = '') {
    if (!obj || !obj.objectUrl || !S.emoteSfx.enabled || replay.active) return;
    const now = performance.now();
    if (now - emoteNet.lastSentAt < 500) return;
    emoteNet.lastSentAt = now;
    playCustomAudioUrl(obj.objectUrl);
    if (S.emoteSfx.syncOthers && obj.synced && obj.hash) {
      const mid = emoteNet.id + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
      emotePublish({
        t: 'play', mid, senderId: emoteNet.id, name: getEmoteSenderName(),
        emoteKey: emoteKey || '', hash: obj.hash, mime: obj.syncMime || obj.mime, label: obj.label, ts: Date.now(),
      });
      const primaryTopic = emoteNet.topic || getActiveEmoteTopics()[0];
      if (primaryTopic) {
        const ak = primaryTopic + '|' + obj.hash;
        if (!emoteNet.announced.has(ak)) {
          emoteNet.announced.add(ak);
          if (emoteNet.announced.size > 200) emoteNet.announced.clear();
          setTimeout(() => emoteSendAudioChunks(obj, '*', [primaryTopic]), 60);
        }
      }
    } else if (S.emoteSfx.syncOthers && !obj.synced) {
      addDebugLog('Emote sound is local only (too large and could not be compressed) — other players will not hear it', 'warn');
    }
  }

  function triggerEmoteSfx(slotIdx) {
    playAndBroadcastEmoteObj(emoteSlots[slotIdx], '');
  }

  function triggerEmoteForKeyOrDir(emoteKey, dir, altKey) {
    const now = performance.now();
    if (now - emoteNet.lastWheelFireAt < 320) return;
    emoteNet.lastWheelFireAt = now;
    const eqKey = (dir && dir in DIR_TO_SLOT && emoteNet.equippedKeys) ? emoteNet.equippedKeys[DIR_TO_SLOT[dir]] : '';
    const useKey = emoteKey || eqKey;
    const specific = (useKey ? getSoundForEmoteKey(useKey) : null) || (altKey ? getSoundForEmoteKey(altKey) : null);
    const fallback = (dir && dir in DIR_TO_SLOT) ? emoteSlots[DIR_TO_SLOT[dir]] : null;
    const chosen = specific || fallback;
    addDebugLog(`Emote wheel: ${emoteKey || altKey || 'unknown'} (${dir || '?'})${specific ? ' [emote SFX]' : fallback ? ' [slot fallback]' : ' [no sound set]'}`);
    if (chosen) playAndBroadcastEmoteObj(chosen, emoteKey || altKey || '');
  }

  function getFilteredEmoteCatalog(query, filter) {
    const q = String(query || '').trim().toLowerCase();
    const list = [...emoteCatalog.values()].filter((e) => {
      const hasSfx = !!getSoundForEmoteKey(e.key);
      const mm = /^id(\d+)$/.exec(e.key);
      if (mm && !hasSfx) return false;              // unrecognised-emote placeholders: only shown once they hold a sound
      if (!mm && !e.imgUrl && !hasSfx) return false; // guessed starter emotes without an icon
      if (filter === 'set' && !hasSfx) return false;
      if (filter === 'unset' && hasSfx) return false;
      if (q && !e.name.toLowerCase().includes(q) && !e.key.toLowerCase().includes(q)) return false;
      return true;
    });
    list.sort((a, b) => {
      const ha = getSoundForEmoteKey(a.key) ? 1 : 0, hb = getSoundForEmoteKey(b.key) ? 1 : 0;
      if (ha !== hb) return hb - ha;
      const ia = /^id\d+$/.test(a.key) ? 0 : 1, ib = /^id\d+$/.test(b.key) ? 0 : 1;
      if (ia !== ib) return ia - ib;
      return a.name.localeCompare(b.name);
    });
    return list;
  }

  function refreshEmoteHud() {
    if (!ui.emoteHud) return;
    ui.emoteHud.replaceChildren(
      ...EMOTE_SLOT_META.map((m, idx) => {
        const s = emoteSlots[idx];
        return h('button', {
          class: 'em-hud-btn' + (s ? '' : ' empty'),
          title: s ? `${m.name} (${m.hk}): ${s.name}` : `${m.name} (${m.hk}): no sound uploaded`,
          onclick: (e) => { e.stopPropagation(); triggerEmoteSfx(idx); },
        }, s ? `${m.short} ${s.label.slice(0, 6)}` : m.short);
      })
    );
  }

  function renderEmoteCatalogGrid(gridEl) {
    if (!gridEl) return;
    const list = getFilteredEmoteCatalog(emoteNet.search, emoteNet.filter);
    gridEl.textContent = '';
    if (!list.length) {
      gridEl.append(h('div', { class: 'hint', style: 'padding:12px;' }, 'No matching emotes. Try a different search or filter.'));
      return;
    }
    for (const em of list.slice(0, 260)) {
      const sfx = getSoundForEmoteKey(em.key);
      const ico = h('div', { class: 'em-cat-ico' });
      if (em.imgUrl) {
        const im = h('img', { src: em.imgUrl, alt: '', loading: 'lazy' });
        im.addEventListener('error', () => { ico.textContent = em.name.slice(0, 2).toUpperCase(); });
        ico.append(im);
      } else {
        ico.textContent = em.name.slice(0, 2).toUpperCase();
      }
      const fi = h('input', { type: 'file', accept: 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.webm', style: 'display:none;' });
      fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (f) saveCustomEmoteForKey(em.key, em.name, f); fi.value = ''; });
      const meta = h('div', { class: 'em-cat-meta' },
        h('div', { class: 'em-cat-name', title: em.key }, em.name),
        h('div', { class: 'em-cat-sub' + (sfx ? ' set' : ''), title: sfx ? sfx.name : em.key }, sfx ? `${sfx.label} · ${fmtBytes(sfx.size)}${sfx.synced ? '' : ' (local)'}` : em.key)
      );
      const btns = h('div', { class: 'em-cat-btns' },
        h('button', { class: 'btn active', onclick: () => fi.click() }, sfx ? '↻' : 'Upload'),
        /^id\d+$/.test(em.key) ? null : h('button', { class: 'btn', title: 'Link: click, then use this emote once in a match', onclick: () => startEmoteLink([em.key]) }, '🎯'),
        sfx ? h('button', { class: 'btn', onclick: () => playAndBroadcastEmoteObj(sfx, em.key) }, '▶') : null,
        sfx ? h('button', { class: 'btn danger', onclick: () => clearCustomEmoteForKey(em.key) }, '×') : null
      );
      gridEl.append(h('div', { class: 'em-cat-card' + (sfx ? ' has-sfx' : '') }, fi, ico, meta, btns));
    }
  }

  function refreshAllEmoteUIs() {
    refreshEmoteHud();
    refreshEmoteStatusUI();
    emoteNet.loadoutSig = '';
    syncLoadoutEmotePanel();
    if (menuOpen && activeTab === 'emotes' && ui.emCatGrid?.isConnected) renderEmoteCatalogGrid(ui.emCatGrid);
    else if (menuOpen && activeTab === 'emotes') renderTab();
  }

  function isLoadoutEmotesCategoryOpen(modal) {
    if (!modal) return false;
    if (isVisibleEl(modal.querySelector('#customize-emote-wheel')) || isVisibleEl(modal.querySelector('#customize-emote-autos'))) return true;
    const sel = modal.querySelector('.modal-customize-cat-selected');
    if (sel) {
      const hay = [sel.dataset?.idx, sel.dataset?.category, sel.id, sel.getAttribute('title'), sel.getAttribute('aria-label'), sel.textContent, sel.innerHTML].join(' ');
      if (/emote/i.test(hay)) return true;
    }
    return false;
  }

  function renderLoadoutCatalogList(container) {
    if (!container) return;
    const list = getFilteredEmoteCatalog(emoteNet.search, emoteNet.filter);
    container.textContent = '';
    if (!list.length) {
      container.append(h('div', { class: 'pl-lo-note' }, 'No matching emotes.'));
      return;
    }
    for (const em of list.slice(0, 90)) {
      const sfx = getSoundForEmoteKey(em.key);
      const card = document.createElement('div');
      card.className = 'pl-lo-cat-card' + (sfx ? ' has-sfx' : '');
      const ico = document.createElement('div'); ico.className = 'pl-lo-cat-ico';
      if (em.imgUrl) {
        const im = document.createElement('img'); im.src = em.imgUrl; im.alt = ''; im.loading = 'lazy';
        im.addEventListener('error', () => { ico.textContent = em.name.slice(0, 2).toUpperCase(); });
        ico.append(im);
      } else ico.textContent = em.name.slice(0, 2).toUpperCase();

      const fi = document.createElement('input');
      fi.type = 'file'; fi.accept = 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.webm'; fi.style.display = 'none';
      fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (f) saveCustomEmoteForKey(em.key, em.name, f); fi.value = ''; });

      const meta = document.createElement('div'); meta.className = 'pl-lo-cat-meta';
      const nm = document.createElement('div'); nm.className = 'pl-lo-cat-name'; nm.textContent = em.name; nm.title = em.key;
      const sub = document.createElement('div'); sub.className = 'pl-lo-cat-sub' + (sfx ? ' set' : '');
      const lid = linkedIdForKey(em.key);
      sub.textContent = (sfx ? `${sfx.label} · ${sfx.synced ? 'SYNC' : 'LOCAL'}` : 'No sound') + (lid != null ? ` · linked #${lid}` : '');
      meta.append(nm, sub);

      const up = document.createElement('button'); up.className = 'pl-lo-btn up'; up.textContent = sfx ? '↻' : '📁'; up.title = 'Upload custom sound'; up.style.flex = '0 0 auto';
      up.onclick = () => fi.click();
      card.append(fi, ico, meta, up);
      if (!/^id\d+$/.test(em.key)) {
        const lk = document.createElement('button'); lk.className = 'pl-lo-btn'; lk.textContent = '🎯'; lk.style.flex = '0 0 auto';
        lk.title = 'Link: click, then use this emote once in a match';
        lk.onclick = () => { emoteNet.loadoutOpen = false; syncLoadoutEmotePanel(); startEmoteLink([em.key]); };
        card.append(lk);
      }
      if (sfx) {
        const pl = document.createElement('button'); pl.className = 'pl-lo-btn'; pl.textContent = '▶';
        pl.onclick = () => playAndBroadcastEmoteObj(sfx, em.key);
        const dl = document.createElement('button'); dl.className = 'pl-lo-btn del'; dl.textContent = '×';
        dl.onclick = () => clearCustomEmoteForKey(em.key);
        card.append(pl, dl);
      }
      container.append(card);
    }
  }

  function saveEquippedFromLoadoutWheel() {
    const wheel = document.getElementById('customize-emote-wheel');
    if (!wheel) return;
    if (!Array.isArray(emoteNet.equippedKeys)) emoteNet.equippedKeys = ['', '', '', ''];
    let changed = false;
    for (const p of wheel.querySelectorAll('.ui-emote-parent')) {
      const slotAttr = String(p.dataset?.slot || p.dataset?.key || p.id || p.className || '').toLowerCase();
      const idx = slotAttr.includes('top') ? 0 : slotAttr.includes('right') ? 1 : slotAttr.includes('bottom') ? 2 : slotAttr.includes('left') ? 3 : -1;
      if (idx < 0) continue;
      const info = extractEmoteFromEl(p);
      if (info && info.key) {
        if (emoteNet.equippedKeys[idx] !== info.key) {
          emoteNet.equippedKeys[idx] = info.key;
          changed = true;
        }
        recordEmoteInCatalog(info);
      }
    }
    if (changed) {
      try { localStorage.setItem('danonane.equippedEmotes.v1', JSON.stringify(emoteNet.equippedKeys)); } catch (_) {}
    }
  }
  function ensureLoadoutPopupElements() {
    if (!emoteNet.toggleBtn || !emoteNet.toggleBtn.isConnected) {
      const btn = document.createElement('button');
      btn.id = 'pl-lo-toggle-btn';
      btn.type = 'button';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        emoteNet.loadoutOpen = !emoteNet.loadoutOpen;
        emoteNet.loadoutSig = '';
        syncLoadoutEmotePanel();
      });
      document.body.appendChild(btn);
      emoteNet.toggleBtn = btn;
    }
    if (!emoteNet.backdrop || !emoteNet.backdrop.isConnected) {
      const bd = document.createElement('div');
      bd.id = 'pl-lo-backdrop';
      bd.addEventListener('click', (e) => {
        e.stopPropagation();
        if (e.target === bd) {
          emoteNet.loadoutOpen = false;
          syncLoadoutEmotePanel();
        }
      });
      ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'wheel'].forEach((ev) =>
        bd.addEventListener(ev, (e) => e.stopPropagation(), ev === 'wheel' ? { passive: true } : false)
      );
      const card = document.createElement('div');
      card.id = 'pl-loadout-emote-sfx';
      card.addEventListener('click', (e) => e.stopPropagation());
      bd.appendChild(card);
      document.body.appendChild(bd);
      emoteNet.backdrop = bd;
      emoteNet.loadoutEl = card;
      emoteNet.loadoutSig = '';
    }
    if (!emoteNet.escBound) {
      emoteNet.escBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && emoteNet.loadoutOpen) {
          e.preventDefault();
          e.stopImmediatePropagation();
          emoteNet.loadoutOpen = false;
          syncLoadoutEmotePanel();
        }
      }, true);
    }
  }

  function syncLoadoutEmotePanel() {
    if (!document.body) return;
    // Keep slot identities fresh even when the loadout category is closed.
    const wheel = document.getElementById('customize-emote-wheel');
    if (wheel) saveEquippedFromLoadoutWheel();
    const modal = document.getElementById('modal-customize');
    const inLoadoutEmotes = !!S.emoteSfx.showInLoadout && !!modal && isVisibleEl(modal) && isLoadoutEmotesCategoryOpen(modal);
    if (!inLoadoutEmotes) {
      emoteNet.loadoutOpen = false;
      if (emoteNet.toggleBtn) emoteNet.toggleBtn.style.display = 'none';
      if (emoteNet.backdrop) emoteNet.backdrop.style.display = 'none';
      return;
    }

    ensureLoadoutPopupElements();
    scanEmoteCatalogFromDOM(true);

    emoteNet.toggleBtn.style.display = 'inline-flex';
    const setCount = emoteByKey.size + emoteSlots.filter(Boolean).length;
    emoteNet.toggleBtn.textContent = setCount > 0 ? `🎵 Emote Sounds (${setCount})` : '🎵 Emote Sounds';

    if (!emoteNet.loadoutOpen) {
      emoteNet.backdrop.style.display = 'none';
      return;
    }
    emoteNet.backdrop.style.display = 'flex';

    const sig = emoteSlots.map((s) => s ? s.hash : '-').join('|') + '|' + emoteByKey.size + '|' + emoteCatalog.size + `|${S.emoteSfx.volume}|${S.emoteSfx.muteOthers ? 1 : 0}|${S.emoteSfx.roomCode}|${emoteNet.filter}`;
    if (emoteNet.loadoutSig === sig) { refreshEmoteStatusUI(); return; }
    emoteNet.loadoutSig = sig;

    const [stTxt, stTone] = getEmoteStatusBadge();
    const volInp = document.createElement('input');
    volInp.type = 'range'; volInp.min = '5'; volInp.max = '100'; volInp.step = '5';
    volInp.value = String(S.emoteSfx.volume || 65);
    volInp.style.cssText = 'width:80px;accent-color:var(--pl-accent,#67a646);cursor:pointer;';
    volInp.addEventListener('input', () => { S.emoteSfx.volume = Number(volInp.value); save(); });

    const roomInp = document.createElement('input');
    roomInp.type = 'text'; roomInp.className = 'pl-lo-room'; roomInp.maxLength = 16;
    roomInp.value = S.emoteSfx.roomCode || 'LOBBY'; roomInp.placeholder = 'LOBBY';
    const applyRoom = () => {
      const clean = roomInp.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'LOBBY';
      S.emoteSfx.roomCode = clean; roomInp.value = clean;
      S.emoteSfx.roomMode = clean === 'LOBBY' ? 'match' : 'room';
      save(); syncEmoteRelay();
      toast('Emote room set to ' + clean);
    };
    roomInp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') applyRoom(); });

    const muteBtn = document.createElement('button'); muteBtn.className = 'pl-lo-btn' + (S.emoteSfx.muteOthers ? ' del' : '');
    muteBtn.textContent = S.emoteSfx.muteOthers ? '🔇 Muted' : '🔊 Others';
    muteBtn.onclick = () => { S.emoteSfx.muteOthers = !S.emoteSfx.muteOthers; save(); emoteNet.loadoutSig = ''; syncLoadoutEmotePanel(); };

    const setRoomBtn = document.createElement('button'); setRoomBtn.className = 'pl-lo-btn'; setRoomBtn.textContent = 'Set'; setRoomBtn.onclick = applyRoom;
    const statusChip = document.createElement('span'); statusChip.id = 'pl-lo-status'; statusChip.className = 'pl-lo-chip ' + stTone; statusChip.textContent = stTxt;
    const closeBtn = document.createElement('button'); closeBtn.className = 'pl-lo-close'; closeBtn.textContent = '✕ Close';
    closeBtn.onclick = () => { emoteNet.loadoutOpen = false; syncLoadoutEmotePanel(); };

    const head = document.createElement('div'); head.className = 'pl-lo-head';
    const ttl = document.createElement('span'); ttl.className = 'pl-lo-title'; ttl.textContent = '🎵 Danonane Custom Emote Sounds';
    const ctls = document.createElement('div'); ctls.className = 'pl-lo-controls';
    ctls.append(document.createTextNode('Vol'), volInp, muteBtn, document.createTextNode('Room'), roomInp, setRoomBtn, statusChip, closeBtn);
    head.append(ttl, ctls);

    const scroll = document.createElement('div'); scroll.className = 'pl-lo-scroll';
    const catList = document.createElement('div'); catList.className = 'pl-lo-cat-grid';
    const searchInp = document.createElement('input');
    searchInp.type = 'search'; searchInp.className = 'pl-lo-search'; searchInp.placeholder = 'Search any emote name (e.g. sunglasses, angry, flag, bruh)…';
    searchInp.value = emoteNet.search;
    searchInp.addEventListener('keydown', (e) => e.stopPropagation());
    searchInp.addEventListener('input', () => { emoteNet.search = searchInp.value; renderLoadoutCatalogList(catList); });
    const scanBtn = document.createElement('button'); scanBtn.className = 'pl-lo-btn'; scanBtn.textContent = '↻ Scan';
    scanBtn.onclick = () => { scanEmoteCatalogFromDOM(false); saveEquippedFromLoadoutWheel(); renderLoadoutCatalogList(catList); };
    const filterAll = document.createElement('button'); filterAll.className = 'pl-lo-btn' + (emoteNet.filter === 'all' ? ' active' : ''); filterAll.textContent = 'All';
    const filterSet = document.createElement('button'); filterSet.className = 'pl-lo-btn' + (emoteNet.filter === 'set' ? ' active' : ''); filterSet.textContent = `With Sound (${emoteByKey.size})`;
    filterAll.onclick = () => { emoteNet.filter = 'all'; emoteNet.loadoutSig = ''; syncLoadoutEmotePanel(); };
    filterSet.onclick = () => { emoteNet.filter = 'set'; emoteNet.loadoutSig = ''; syncLoadoutEmotePanel(); };
    const sRow = document.createElement('div'); sRow.className = 'pl-lo-search-row';
    const linkWheelBtn = document.createElement('button'); linkWheelBtn.className = 'pl-lo-btn'; linkWheelBtn.textContent = '🎯 Link wheel';
    linkWheelBtn.title = 'Link your 4 equipped wheel emotes: use top, right, bottom, left in a match';
    linkWheelBtn.onclick = () => { saveEquippedFromLoadoutWheel(); emoteNet.loadoutOpen = false; syncLoadoutEmotePanel(); startEmoteLink((emoteNet.equippedKeys || []).slice(0, 4)); };
    sRow.append(searchInp, filterAll, filterSet, scanBtn, linkWheelBtn);
    renderLoadoutCatalogList(catList);

    const slotLbl = document.createElement('div'); slotLbl.className = 'pl-lo-section-lbl';
    slotLbl.textContent = 'Wheel Position Fallbacks (used automatically if that specific emote has no sound)';
    const grid = document.createElement('div'); grid.className = 'pl-lo-grid';
    for (let i = 0; i < 4; i++) {
      const m = EMOTE_SLOT_META[i], s = emoteSlots[i];
      const eq = emoteNet.equippedKeys?.[i] ? ` · ${emoteCatalog.get(emoteNet.equippedKeys[i])?.name || emoteNet.equippedKeys[i]}` : '';
      const card = document.createElement('div'); card.className = 'pl-lo-slot';
      const lbl = document.createElement('div'); lbl.className = 'pl-lo-slot-lbl'; lbl.textContent = `${m.short} ${m.name} (${m.hk})${eq}`;
      const fn = document.createElement('div'); fn.className = 'pl-lo-slot-file';
      fn.textContent = s ? `${s.label} · ${fmtBytes(s.size)} · ${s.synced ? 'SYNCED' : 'LOCAL'}` : 'No fallback';
      const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.webm'; fi.style.display = 'none';
      fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (f) saveCustomEmoteSlotFile(i, f); fi.value = ''; });
      const upBtn = document.createElement('button'); upBtn.className = 'pl-lo-btn up'; upBtn.textContent = s ? '↻ Replace' : '📁 Upload'; upBtn.onclick = () => fi.click();
      const plBtn = document.createElement('button'); plBtn.className = 'pl-lo-btn'; plBtn.textContent = '▶'; plBtn.disabled = !s; plBtn.onclick = () => triggerEmoteSfx(i);
      const dlBtn = document.createElement('button'); dlBtn.className = 'pl-lo-btn del'; dlBtn.textContent = '×'; dlBtn.disabled = !s; dlBtn.onclick = () => clearCustomEmoteSlot(i);
      const btns = document.createElement('div'); btns.className = 'pl-lo-slot-btns'; btns.append(upBtn, plBtn, dlBtn);
      card.append(fi, lbl, fn, btns); grid.append(card);
    }

    const note = document.createElement('div'); note.className = 'pl-lo-note';
    note.textContent = 'No built-in sounds — upload your own MP3/WAV/OGG. Sounds auto-sync (large files are compressed for sharing) to other Danonane users in your match or room.';
    scroll.append(sRow, catList, slotLbl, grid, note);
    emoteNet.loadoutEl.replaceChildren(head, scroll);
  }

  /* Fixed v2.3.3 In-Game Emote Wheel Tracker (Fixes 0x0 Anchor!) */
  function isWheelVisible(w) {
    if (!w || !w.isConnected) return false;
    let cur = w;
    for (let i = 0; i < 4 && cur && cur.nodeType === 1; i++, cur = cur.parentElement) {
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') === 0) return false;
    }
    // Check child quarter rects because survev.io anchors #ui-emotes as a 0x0 element!
    for (const p of w.querySelectorAll('.ui-emote-parent')) {
      const r = p.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return true;
    }
    const rw = w.getBoundingClientRect();
    return rw.width > 0 && rw.height > 0;
  }

  function getWheelBounds(w) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of w.querySelectorAll('.ui-emote-parent')) {
      const r = p.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        if (r.left < minX) minX = r.left;
        if (r.top < minY) minY = r.top;
        if (r.right > maxX) maxX = r.right;
        if (r.bottom > maxY) maxY = r.bottom;
      }
    }
    if (minX < Infinity) return { width: maxX - minX, height: maxY - minY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
    const r = w.getBoundingClientRect();
    return { width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  }

  function findActiveGameEmoteWheel() {
    const candidates = document.querySelectorAll('#ui-emotes, #ui-emote-wheel, #ui-emotes-wheel, .ui-emote-wheel');
    for (const w of candidates) {
      if (!w || w.id === 'ui-consumables' || w.id === 'customize-emote-wheel' || w.id === 'customize-emote-autos') continue;
      if (w.closest('#modal-customize') || isPingWheelEl(w)) continue;
      if (isWheelVisible(w)) return w;
    }
    for (const p of document.querySelectorAll('.ui-emote-parent')) {
      if (p.closest('#modal-customize, #ui-consumables, #customize-emote-wheel, #customize-emote-autos') || isPingWheelEl(p)) continue;
      const r = p.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && p.parentElement && isWheelVisible(p.parentElement)) return p.parentElement;
    }
    return null;
  }

  function dirFromQuarterEl(el) {
    const k = String(el.dataset?.key || el.dataset?.slot || el.id || el.className || '').toLowerCase();
    if (k.includes('middle')) return 'middle';
    if (k.includes('top')) return 'top';
    if (k.includes('right')) return 'right';
    if (k.includes('bottom')) return 'bottom';
    if (k.includes('left')) return 'left';
    return '';
  }

  function detectHoveredWheelQuarter(wheel, mx, my) {
    if (!wheel) return null;
    const parents = wheel.querySelectorAll('.ui-emote-parent');
    // Layer 1: Native .ui-emote-hl highlight — only trusted when exactly one quarter is highlighted
    // (if every highlight is "visible" by default it tells us nothing).
    const hlHits = [];
    for (const p of parents) {
      const hl = p.querySelector('.ui-emote-hl');
      if (!hl) continue;
      const cs = getComputedStyle(hl);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.15) hlHits.push(p);
    }
    if (hlHits.length === 1) {
      const dir = dirFromQuarterEl(hlHits[0]);
      if (dir) return { dir, info: dir === 'middle' ? null : extractEmoteFromEl(hlHits[0]) };
    }
    // Layer 2: Direct hit-test under cursor
    if (typeof document.elementsFromPoint === 'function') {
      for (const el of document.elementsFromPoint(mx, my)) {
        const p = el.closest?.('.ui-emote-parent');
        if (p && wheel.contains(p)) {
          const dir = dirFromQuarterEl(p);
          if (dir) return { dir, info: dir === 'middle' ? null : extractEmoteFromEl(p) };
        }
      }
    }
    // Layer 3: Exact union-bounds angle math (with center × cancel deadzone)
    const b = getWheelBounds(wheel);
    if (!b.width || !b.height) return null;
    const dx = mx - b.cx, dy = my - b.cy;
    if (Math.hypot(dx, dy) < Math.max(22, b.width * 0.14)) return { dir: 'middle', info: null };
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const dir = (deg >= -135 && deg < -45) ? 'top' : (deg >= -45 && deg < 45) ? 'right' : (deg >= 45 && deg < 135) ? 'bottom' : 'left';
    const matchP = [...parents].find((p) => dirFromQuarterEl(p) === dir);
    return { dir, info: matchP ? extractEmoteFromEl(matchP) : null };
  }

  function updateWheelHoverState(wheel) {
    if (!wheel) return;
    emoteNet.wheelOpen = true;
    const res = detectHoveredWheelQuarter(wheel, emoteNet.mx, emoteNet.my);
    if (!res) return;
    emoteNet.lastHoverDir = res.dir;
    emoteNet.lastHoverAt = Date.now();
    if (res.dir === 'middle') {
      emoteNet.lastHoverKey = '';
      emoteNet.lastHoverName = '';
      return;
    }
    if (res.info && res.info.key) {
      recordEmoteInCatalog(res.info);
      emoteNet.lastHoverKey = res.info.key;
      emoteNet.lastHoverName = res.info.name;
    } else if (res.dir in DIR_TO_SLOT && emoteNet.equippedKeys?.[DIR_TO_SLOT[res.dir]]) {
      emoteNet.lastHoverKey = emoteNet.equippedKeys[DIR_TO_SLOT[res.dir]];
    }
    if (emoteNet.observedWheel !== wheel) {
      if (emoteNet.wheelObserver) emoteNet.wheelObserver.disconnect();
      emoteNet.observedWheel = wheel;
      emoteNet.wheelObserver = new MutationObserver(() => {
        if (emoteNet.wheelOpen && !isWheelVisible(wheel)) {
          emoteNet.wheelOpen = false;
          if (emoteNet.lastHoverDir && emoteNet.lastHoverDir !== 'middle' && Date.now() - emoteNet.lastHoverAt < 900) {
            finishWheelGesture(emoteNet.lastHoverKey, emoteNet.lastHoverDir);
          }
          emoteNet.lastHoverDir = '';
          emoteNet.lastHoverKey = '';
        }
      });
      emoteNet.wheelObserver.observe(wheel, { attributes: true, attributeFilter: ['style', 'class'] });
    }
  }

  /* v2.3.3: trigger from the game's own outgoing emote packet */
  function hookOutgoingEmotes(ws) {
    if (!ws || ws.__dnEmoteHooked || typeof ws.send !== 'function') return;
    ws.__dnEmoteHooked = true;
    emoteNet.seenOutTypes.clear();
    const origSend = ws.send;
    ws.send = function (data) {
      try { inspectOutgoingGamePacket(data); } catch (_) {}
      return origSend.apply(this, arguments);
    };
  }

  function inspectOutgoingGamePacket(data) {
    let b = null;
    if (data instanceof ArrayBuffer) b = new Uint8Array(data);
    else if (ArrayBuffer.isView(data)) b = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    if (!b || !b.length) return;
    const type = b[0];
    emoteNet.outTotal++;
    emoteNet.outCounts.set(type, (emoteNet.outCounts.get(type) || 0) + 1);
    if (!emoteNet.seenOutTypes.has(type)) {
      emoteNet.seenOutTypes.add(type);
      addDebugLog(`Game packet type ${type} first sent (${b.length} bytes)${type === EMOTE_MSG_TYPE ? ' [emote or ping]' : ''}`);
    }
    if (type !== EMOTE_MSG_TYPE || b.length < 7 || b.length > 24) return;
    // Bit layout: 8 type | 16 x | 16 y | 10 emote id | 1 isPing
    // The isPing bit is bit 2 of byte 6. Team pings travel in the same packet as emotes, so
    // they have to be told apart here before anything treats them as an emote.
    const typeId = (b[5] | (b[6] << 8)) & 0x3ff;
    if ((b[6] >> 2) & 1) onOutgoingPing(typeId);
    else onOutgoingEmote(typeId);
  }

  // A team ping is not an emote: it must never play a sound, link an emote, learn an id or ask the
  // player to "teach" anything. All wheel/cursor state captured while the ping wheel was open is dropped
  // so it can't leak into the next real emote.
  function onOutgoingPing(typeId) {
    emoteNet.pingCount++;
    emoteNet.lastPingAt = Date.now();
    clearTimeout(emoteNet.domTimer);
    emoteNet.lastGestureKey = ''; emoteNet.lastGestureDir = ''; emoteNet.lastGestureAt = 0;
    emoteNet.snapKey = ''; emoteNet.snapAt = 0;
    emoteNet.rmbUpAt = 0;
    emoteNet.lastHoverDir = ''; emoteNet.lastHoverKey = ''; emoteNet.lastHoverName = '';
    emoteNet.wheelOpen = false;
    addDebugLog(`Team ping sent (ping id ${typeId}) - ignored by emote sounds`);
  }

  // True for anything that belongs to the ping wheel instead of the emote wheel. Only the element itself
  // and its two nearest ancestors are checked, so a far-away wrapper can never make the emote wheel look like a ping wheel.
  function isPingWheelEl(el) {
    for (let n = el, i = 0; n && n.nodeType === 1 && i < 3; n = n.parentElement, i++) {
      const tag = (n.id || '') + ' ' + (typeof n.className === 'string' ? n.className : '');
      if (/(^|[^a-z])ping/i.test(tag)) return true;
    }
    return false;
  }

  // DOM-structure-agnostic: whatever emote icon is under the cursor right now (the wheel is open at click/release time).
  function snapEmoteAtPoint(x, y) {
    if (typeof document.elementsFromPoint !== 'function') return;
    const els = document.elementsFromPoint(x, y);
    const dbg = [];
    for (const el of els) {
      if (!el || el.closest?.('#Danonane-root, #modal-customize, #pl-loadout-emote-sfx, #pl-lo-backdrop')) continue;
      if (dbg.length < 5) dbg.push((el.tagName || '?').toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''));
      const parent = el.closest?.('.ui-emote-parent');
      if (!parent || parent.closest?.('#modal-customize, #customize-emote-wheel, #customize-emote-autos')) continue;
      const info = extractEmoteFromEl(parent);
      if (info && info.key) {
        emoteNet.snapKey = info.key;
        emoteNet.snapAt = Date.now();
        recordEmoteInCatalog(info);
        const dir = dirFromQuarterEl(parent);
        if (dir && dir !== 'middle') {
          emoteNet.lastGestureKey = info.key;
          emoteNet.lastGestureDir = dir;
          emoteNet.lastGestureAt = Date.now();
        }
        return;
      }
    }
    if (snapWheelGeometric(x, y)) return;
    emoteNet.snapDebug = dbg.join(' > ') + ' | ' + emoteNet.snapGeo;
  }
  // Fallback: find every visible in-game wheel quarter and pick the one under / in the direction of the pointer.
  function snapWheelGeometric(x, y) {
    const parents = [...document.querySelectorAll('.ui-emote-parent')].filter((p) => !p.closest('#modal-customize, #customize-emote-wheel, #customize-emote-autos, #Danonane-root') && !isPingWheelEl(p));
    const vis = parents.map((p) => ({ p, r: p.getBoundingClientRect() })).filter((o) => o.r.width > 0 && o.r.height > 0);
    emoteNet.snapGeo = `emote parents ${parents.length}, visible ${vis.length}`;
    if (!vis.length) return false;
    let hit = vis.find((o) => x >= o.r.left && x <= o.r.right && y >= o.r.top && y <= o.r.bottom);
    if (!hit && vis.length > 1) {
      const cx = vis.reduce((a, o) => a + o.r.left + o.r.width / 2, 0) / vis.length;
      const cy = vis.reduce((a, o) => a + o.r.top + o.r.height / 2, 0) / vis.length;
      const ang = Math.atan2(y - cy, x - cx);
      let bd = Infinity;
      for (const o of vis) {
        const a = Math.atan2(o.r.top + o.r.height / 2 - cy, o.r.left + o.r.width / 2 - cx);
        let d = Math.abs(a - ang); d = Math.min(d, Math.PI * 2 - d);
        if (d < bd) { bd = d; hit = o; }
      }
    }
    if (!hit) return false;
    const info = extractEmoteFromEl(hit.p);
    if (!info || !info.key) return false;
    emoteNet.snapKey = info.key; emoteNet.snapAt = Date.now(); recordEmoteInCatalog(info);
    return true;
  }

  function startEmoteLink(keys) {
    const list = keys.filter(Boolean);
    if (!list.length) { toast('No emotes to link yet - open Loadout → Emotes first.'); return; }
    emoteNet.linkQueue = list.slice();
    toast(`Close this and use "${emoteCatalog.get(list[0])?.name || list[0]}" in a match now`);
  }
  function linkedIdForKey(key) {
    for (const [id, k] of emoteNet.idToKey.entries()) if (k === key) return id;
    return null;
  }

  function dirFromDelta(dx, dy) {
    if (Math.hypot(dx, dy) < 22) return 'middle';
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    return (deg >= -135 && deg < -45) ? 'top' : (deg >= -45 && deg < 45) ? 'right' : (deg >= 45 && deg < 135) ? 'bottom' : 'left';
  }

  // The built-in table for this emote id, or null when the id is unknown or the table has been switched off.
  function getBuiltinEmote(emoteId) {
    if (!isEmoteTableTrusted()) return null;
    return builtinEmoteById.get(emoteId) || null;
  }
  // Switched off once the wheel disagrees with it at least 3 times, and more often than it agrees.
  function isEmoteTableTrusted() {
    return !(emoteNet.tableMismatches >= 3 && emoteNet.tableMismatches > emoteNet.tableMatches);
  }
  function checkEmoteTable(emoteId, observedKey) {
    const row = builtinEmoteById.get(emoteId);
    if (!row || !observedKey) return;
    if (normEmoteKey(row.key) === normEmoteKey(observedKey)) { emoteNet.tableMatches++; return; }
    emoteNet.tableMismatches++;
    addDebugLog(`Emote table disagrees with the wheel for id ${emoteId}: table says "${row.key}", wheel says "${observedKey}"`, 'warn');
    if (!isEmoteTableTrusted() && !emoteNet.tableLoggedBad) {
      emoteNet.tableLoggedBad = true;
      addDebugLog('The game\'s emote ids no longer match the built-in table (the game was probably updated). Using wheel scanning instead for this session.', 'warn');
      toast('Emote ids changed in the game. Falling back to wheel linking until the client is updated.');
    }
  }

  function onOutgoingEmote(emoteId) {
    emoteNet.emoteCount++;
    emoteNet.lastEmoteAt = Date.now();
    if (!S.emoteSfx.enabled || !S.emoteSfx.linkWheel || replay.active) return;
    emoteNet.netSeen = true;
    if (emoteNet.linkQueue.length) {
      const lk = emoteNet.linkQueue.shift();
      emoteNet.idToKey.set(emoteId, lk);
      persistEmoteIdMap();
      const nm = (n) => emoteCatalog.get(n)?.name || n;
      toast(`Linked #${emoteId} → ${nm(lk)}` + (emoteNet.linkQueue.length ? ` · now use: ${nm(emoteNet.linkQueue[0])}` : ''));
      emoteNet.loadoutSig = ''; refreshAllEmoteUIs();
    }
    clearTimeout(emoteNet.domTimer); // the packet is authoritative, drop the delayed wheel-HTML fallback
    const now = Date.now();
    const fresh = now - emoteNet.lastGestureAt < 1500;
    let dir = fresh ? emoteNet.lastGestureDir : '';
    let hoverKey = fresh ? emoteNet.lastGestureKey : '';
    if (!hoverKey && now - emoteNet.snapAt < 1200) hoverKey = emoteNet.snapKey;
    if (!dir && emoteNet.rmbUpAt && now - emoteNet.rmbUpAt < 1200 && emoteNet.rmbUpAt >= emoteNet.rmbDownAt) {
      // No wheel HTML to read: the wheel is centred where the right button went down, so the release angle gives the slot.
      const d = dirFromDelta(emoteNet.rmbUpX - emoteNet.rmbDownX, emoteNet.rmbUpY - emoteNet.rmbDownY);
      if (d !== 'middle') dir = d;
    }
    const eqKey = (dir && dir in DIR_TO_SLOT) ? (emoteNet.equippedKeys?.[DIR_TO_SLOT[dir]] || '') : '';
    const observedKey = hoverKey || (dir && eqKey) || '';
    // The built-in id table is exact, so it decides which emote this was. Whatever the wheel showed is only
    // used to double-check the table: if the live game ever stops agreeing with it, the table is switched off
    // for this session and the older "read the wheel and learn it" behaviour takes over again.
    checkEmoteTable(emoteId, observedKey);
    const builtin = getBuiltinEmote(emoteId);
    // Prefer the current wheel slot when available; saved ID maps can be stale
    // after changing loadout. Learn every confident match automatically.
    let key = (builtin && builtin.key) || observedKey || emoteNet.idToKey.get(emoteId) || '';
    const previousKey = emoteNet.idToKey.get(emoteId);
    if (key && !builtin && previousKey !== key) {
      emoteNet.idToKey.set(emoteId, key);
      persistEmoteIdMap();
      emoteNet.loadoutSig = '';
      refreshAllEmoteUIs();
      addDebugLog('Auto-linked emote id ' + emoteId + ' -> ' + key);
    }
    const idKey = 'id' + emoteId;
    const isNew = !key && !emoteCatalog.has(idKey);
    if (!key) recordEmoteInCatalog({ key: idKey, name: '★ In-game emote #' + emoteId });
    if (!key && emoteNet.snapDebug) addDebugLog('Could not recognise emote; under cursor: ' + emoteNet.snapDebug, 'warn');
    addDebugLog(`Emote packet sent (id ${emoteId}${key ? ', ' + key : ''}${dir ? ', ' + dir : ''}; last click btn ${emoteNet.lastDownBtn} ${emoteNet.lastDownAt ? now - emoteNet.lastDownAt : '?'}ms ago)`);
    if (isNew) { emoteNet.loadoutSig = ''; refreshAllEmoteUIs(); }
    // Only ever nag once per session, and never for pings (those never reach this function).
    if (!key && !getSoundForEmoteKey(idKey) && !emoteNet.toldIds.has(emoteId)) {
      emoteNet.toldIds.add(emoteId);
      if (!emoteNet.toldUnknown) {
        emoteNet.toldUnknown = true;
        toast('Could not recognise that emote automatically. Open Emote Sounds → 🎯 Link wheel to teach it once.');
      }
    }
    triggerEmoteForKeyOrDir(key, dir, idKey);
  }

  // Wheel closed over a quarter: remember it for the packet handler; if no packet ever shows up, fall back to the HTML-based guess.
  function finishWheelGesture(key, dir) {
    emoteNet.lastGestureKey = key || '';
    emoteNet.lastGestureDir = dir || '';
    emoteNet.lastGestureAt = Date.now();
    if (emoteNet.netSeen) return;
    clearTimeout(emoteNet.domTimer);
    emoteNet.domTimer = setTimeout(() => triggerEmoteForKeyOrDir(key, dir), 150);
  }

  function installEmoteHooks() {
    if (emoteNet.hooksInstalled) return;
    emoteNet.hooksInstalled = true;
    bindAudioGestureRetry();
    try {
      const eq = JSON.parse(localStorage.getItem('danonane.equippedEmotes.v1') || '["","","",""]');
      if (Array.isArray(eq) && eq.length === 4) emoteNet.equippedKeys = eq;
    } catch (_) { emoteNet.equippedKeys = ['', '', '', '']; }

    const onTrack = (e) => {
      emoteNet.mx = e.clientX; emoteNet.my = e.clientY;
      const listening = S.emoteSfx.enabled && S.emoteSfx.linkWheel && !!net.gameWs && !replay.active && !menuOpen && !vanillaModalOpen;
      if (e.type === 'pointerdown' || e.type === 'mousedown') { emoteNet.lastDownBtn = e.button; emoteNet.lastDownAt = Date.now(); try { snapEmoteAtPoint(e.clientX, e.clientY); } catch (_) {} }
      if (e.button === 2 && (e.type === 'pointerdown' || e.type === 'mousedown')) {
        emoteNet.rmbDownX = e.clientX; emoteNet.rmbDownY = e.clientY; emoteNet.rmbDownAt = Date.now();
      }
      if (!listening) return;
      const moving = e.type === 'pointermove';
      if (moving) {
        const now = performance.now();
        if (now - emoteNet.lastSnapMoveAt < 32) return;
        emoteNet.lastSnapMoveAt = now;
      }
      const w = findActiveGameEmoteWheel();
      if (!w) return;
      if (moving) {
        try { snapEmoteAtPoint(e.clientX, e.clientY); } catch (_) {}
      }
      updateWheelHoverState(w);
    };
    window.addEventListener('pointerdown', onTrack, { capture: true, passive: true });
    window.addEventListener('mousedown', onTrack, { capture: true, passive: true });
    window.addEventListener('pointermove', onTrack, { capture: true, passive: true });

    const onRelease = (e) => {
      emoteNet.mx = e.clientX; emoteNet.my = e.clientY;
      if (e.button === 2) { emoteNet.rmbUpX = e.clientX; emoteNet.rmbUpY = e.clientY; emoteNet.rmbUpAt = Date.now(); }
      try { snapEmoteAtPoint(e.clientX, e.clientY); } catch (_) {}
      if (!S.emoteSfx.enabled || !S.emoteSfx.linkWheel || !net.gameWs || replay.active || menuOpen || vanillaModalOpen) return;
      const w = findActiveGameEmoteWheel();
      if (w) updateWheelHoverState(w);
      if (emoteNet.lastHoverDir && emoteNet.lastHoverDir !== 'middle' && Date.now() - emoteNet.lastHoverAt < 900) {
        if (w || emoteNet.wheelOpen) {
          finishWheelGesture(emoteNet.lastHoverKey, emoteNet.lastHoverDir);
          emoteNet.wheelOpen = false;
          emoteNet.lastHoverDir = '';
          emoteNet.lastHoverKey = '';
        }
      }
    };
    window.addEventListener('pointerup', onRelease, true);
    window.addEventListener('mouseup', onRelease, true);

    window.addEventListener('keydown', (e) => {
      if (rebinding || booting || isTypingTarget(e) || replay.active || !S.emoteSfx.enabled || e.repeat) return;
      if (e.altKey && !e.ctrlKey && /^Digit[1-6]$/.test(e.code)) {
        e.preventDefault();
        triggerEmoteSfx(Number(e.code.slice(5)) - 1);
      } else if (/^Numpad[1-6]$/.test(e.code) && !menuOpen && !vanillaModalOpen) {
        triggerEmoteSfx(Number(e.code.slice(6)) - 1);
      }
    }, true);
  }

  function setMenu(open) {
    menuOpen = open;
    root.classList.toggle('open', open);
    if (!open) { setPlaylistModal(false); if (chess.review?.open) closeChessReview(); }
    applyCss();
    if (open) {
      renderedTab = null;
      renderTab();
    }
    readBars();
  }

  /* Match stats summary + "What's new" card (2.9.0) */
  const SEEN_VERSION_KEY = 'danonane.seenVersion';

  function summarizeMatches(list) {
    const matches = list.filter(Boolean);
    if (!matches.length) return null;
    const num = (v) => Number(v) || 0;
    const average = (key) => matches.reduce((sum, m) => sum + num(m[key]), 0) / matches.length;
    const best = matches.reduce((a, b) =>
      (num(b.kills) - num(a.kills) || num(b.damageDealt) - num(a.damageDealt)) > 0 ? b : a);
    return {
      count: matches.length,
      wins: matches.filter((m) => String(m.placement || '').replace(/[^0-9]/g, '') === '1').length,
      avgKills: average('kills'),
      avgDamage: average('damageDealt'),
      avgSurvivalMs: average('durationMs'),
      best,
    };
  }

  function buildMatchStats(list) {
    const s = summarizeMatches(list);
    if (!s) return null;
    const cell = (label, value) => h('div', { class: 'mr-stat' },
      h('div', { class: 'mr-stat-value' }, value),
      h('div', { class: 'mr-stat-label' }, label));
    return h('div', { class: 'mr-stats' },
      h('div', { class: 'mr-stats-grid' },
        cell('Matches', String(s.count)),
        cell('Wins', String(s.wins)),
        cell('Avg kills', s.avgKills.toFixed(1)),
        cell('Avg damage', String(Math.round(s.avgDamage))),
        cell('Avg survival', fmtShortDuration(s.avgSurvivalMs))),
      h('div', { class: 'hint' },
        `Best match: ${s.best.kills || 0} kills, ${s.best.damageDealt || 0} damage (${new Date(s.best.createdAt || Date.now()).toLocaleDateString()})`));
  }

  // Shown once after an update. A brand new install has no saved settings, so it sees nothing.
  function showWhatsNew(shadow) {
    let seen = null;
    try {
      seen = localStorage.getItem(SEEN_VERSION_KEY);
      localStorage.setItem(SEEN_VERSION_KEY, VERSION);
    } catch (_) {
      return;
    }
    if (seen ? !isNewerVersion(VERSION, seen) : !HAD_SETTINGS) return;
    const entry = TABS.find((t) => t.id === 'changelog')?.rows
      .find((r) => r.type === 'changelog')?.entries
      .find((e) => e.version === VERSION);
    if (!entry) return;

    const card = h('div', { class: 'whats-new' });
    const close = () => card.remove();
    card.append(
      h('div', { class: 'whats-new-title' }, `What's new in v${VERSION}`),
      h('ul', {}, ...entry.items.map((item) => h('li', {}, item))),
      h('div', { class: 'whats-new-actions' },
        h('button', { class: 'btn', onclick: () => { close(); activeTab = 'changelog'; setMenu(true); } }, 'Full changelog'),
        h('button', { class: 'btn active', onclick: close }, 'Got it')));
    // keep clicks on the card from reaching the game underneath
    for (const type of ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup']) {
      card.addEventListener(type, (e) => e.stopPropagation());
    }
    shadow.append(card);
    setTimeout(close, 30000); // never stay on screen into a match
  }

  /* Boot Loader & UI Variant Picker */
  const VARIANT_ACCENT = { classic: '#4f7cff', modern: '#ff4fa3' };

  function setVariant(id) {
    const prev = S.ui.variant;
    // Swap the accent only if it is still the previous style's default; custom colours are kept.
    if (S.accent.toLowerCase() === VARIANT_ACCENT[prev === id ? (id === 'modern' ? 'classic' : 'modern') : prev]) {
      S.accent = VARIANT_ACCENT[id];
    }
    S.ui.variant = id;
    save();
    applyAll();
  }

  const BOOT_CSS = `
.boot { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(5,6,10,0.9); pointer-events: auto; color: #fff; transition: opacity 0.35s ease; animation: boot-fade 0.25s ease; }
.boot.out { opacity: 0; pointer-events: none; }
.boot.out .boot-card { translate: 0 -12px; scale: 0.96; }
.boot-card { width: min(520px, 100%); max-height: 100%; overflow: auto; padding: 24px; text-align: center; background: #0d1017; border: 2px solid #232838; border-radius: 8px; box-shadow: 0 20px 60px rgba(0,0,0,0.8); transition: translate 0.35s ease, scale 0.35s ease; animation: boot-pop 0.4s cubic-bezier(0.2,1.3,0.4,1); }
.boot-logo { font-size: 30px; font-weight: 800; letter-spacing: 0.22em; text-shadow: 0 3px 0 rgba(0,0,0,0.5); }
.boot-sub { font-size: 12px; letter-spacing: 0.14em; color: rgba(255,255,255,0.45); margin: 4px 0 18px; }
.boot-stage { animation: boot-pop 0.35s cubic-bezier(0.2,1.2,0.4,1); }
.boot-track { height: 12px; padding: 2px; border-radius: 4px; background: #07080c; border: 1px solid #232838; }
.boot-fill { height: 100%; width: 0%; border-radius: 2px; background: repeating-linear-gradient(135deg, #4f7cff 0 8px, #3a63e0 8px 16px); background-size: 22.6px 100%; animation: boot-stripes 0.6s linear infinite; }
.boot-status { display: flex; justify-content: space-between; margin-top: 8px; font-size: 12px; color: rgba(255,255,255,0.6); font-variant-numeric: tabular-nums; }
.boot-choices { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.boot-choice { all: unset; box-sizing: border-box; cursor: pointer; display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 8px; background: rgba(0,0,0,0.34); border: 2px solid rgba(255,255,255,0.1); transition: translate 0.18s ease, border-color 0.18s, box-shadow 0.18s; }
.boot-choice:hover, .boot-choice:focus-visible { translate: 0 -4px; box-shadow: 0 10px 24px rgba(0,0,0,0.5); }
.boot-choice.classic:hover, .boot-choice.classic:focus-visible, .boot-choice.classic.last { border-color: #4f7cff; }
.boot-choice.modern:hover, .boot-choice.modern:focus-visible, .boot-choice.modern.last { border-color: #ff4fa3; }
.mock { display: grid; grid-template-columns: 30% 1fr; height: 92px; overflow: hidden; border-radius: 4px; background: #0d1017; border: 1px solid #232838; }
.mock > div { display: flex; flex-direction: column; gap: 5px; padding: 7px; }
.mock > div:first-child { background: #11141d; }
.mock i { display: block; height: 9px; border-radius: 2px; background: #232838; }
.mock > div:first-child i:nth-child(2) { background: #3a63e0; }
.mock > div:last-child i { height: 16px; background: #151a26; }
.modern .mock { background: #0e0c14; border-color: #3a2234; border-radius: 10px; }
.modern .mock > div:first-child { background: #16131d; }
.modern .mock i { border-radius: 6px; background: #231f2c; }
.modern .mock > div:first-child i:nth-child(2) { background: #ff4fa3; }
.modern .mock > div:last-child i { background: #1a1722; }
.boot-option { position: relative; display: flex; }
.boot-option > .boot-choice { flex: 1; }
.boot-info { all: unset; box-sizing: border-box; position: absolute; top: 4px; right: 4px; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; border-radius: 50%; cursor: pointer; font: italic 700 13px Georgia, serif; color: #fff; background: #151a26; border: 1px solid rgba(255,255,255,0.35); transition: scale 0.18s cubic-bezier(0.3,1.8,0.5,1), background 0.15s; }
.boot-info:hover, .boot-info:focus-visible { scale: 1.2; background: #4f7cff; }
.boot-about { margin-top: 12px; padding: 10px 14px; text-align: left; font-size: 13px; line-height: 1.5; color: rgba(255,255,255,0.75); background: #11141d; border: 1px solid #232838; border-radius: 8px; animation: boot-pop 0.3s ease; }
.boot-about b { display: block; color: #fff; }
.boot-name { font-size: 16px; font-weight: 800; }
.boot-desc { font-size: 12px; color: rgba(255,255,255,0.5); }
.boot-remember { display: flex; align-items: center; justify-content: center; gap: 7px; margin-top: 16px; font-size: 12px; color: rgba(255,255,255,0.6); cursor: pointer; }
.boot-remember input { accent-color: #4f7cff; }
@keyframes boot-fade { from { opacity: 0; } }
@keyframes boot-pop { from { opacity: 0; translate: 0 14px; scale: 0.96; } }
@keyframes boot-stripes { to { background-position: 22.6px 0; } }
`;

  let booting = false;
  function runBootSequence() {
    // No fake loading screen: with the picker off, go straight to the saved UI without blocking the page.
    if (!S.ui.askVariant) {
      setVariant(S.ui.variant);
      toast(`${S.ui.variant === 'modern' ? 'UI 1' : 'UI 2'} loaded · Press ${keyName(S.menuKey)} for settings`);
      showWhatsNew(shadow);
      return;
    }
    booting = true;
    const stage = h('div', { class: 'boot-stage' });
    const card = h('div', { class: 'boot-card' }, h('div', { class: 'boot-logo' }, 'DANONANE'), h('div', { class: 'boot-sub' }, 'CLIENT v' + VERSION + (window.DANONANE_DEV ? ' DEV' : '')), stage);
    const overlay = h('div', { class: 'boot' }, card);
    ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'wheel'].forEach((ev) =>
      overlay.addEventListener(ev, (e) => e.stopPropagation())
    );
    shadow.append(overlay);

    let onKey = null;
    let done = false;
    const finish = (id) => {
      if (done) return;
      done = true;
      booting = false;
      if (onKey) window.removeEventListener('keydown', onKey, true);
      setVariant(id);
      overlay.classList.add('out');
      setTimeout(() => overlay.remove(), 400);
      showWhatsNew(shadow);
      toast(`${id === 'modern' ? 'UI 1' : 'UI 2'} loaded · Press ${keyName(S.menuKey)} for settings`);
    };

    const showPicker = () => {
      const remember = h('input', { type: 'checkbox' });
      const choice = (id, name, desc) => {
        const side = h('div', {}, h('i'), h('i'), h('i'), h('i'));
        const body = h('div', {}, h('i'), h('i'), h('i'));
        return h('button', {
          class: `boot-choice ${id}` + (S.ui.variant === id ? ' last' : ''),
          onclick: () => {
            if (remember.checked) S.ui.askVariant = false;
            finish(id);
          },
        }, h('div', { class: 'mock' }, side, body), h('div', { class: 'boot-name' }, name), h('div', { class: 'boot-desc' }, desc));
      };
      const about = h('div', { class: 'boot-about', hidden: true });
      const withInfo = (card, name, text) => h('div', { class: 'boot-option' }, card,
        h('button', {
          class: 'boot-info', title: 'About ' + name, 'aria-label': 'About ' + name,
          onclick: () => {
            const open = about.hidden || about.dataset.name !== name;
            about.hidden = !open;
            about.dataset.name = name;
            about.replaceChildren(h('b', {}, name), h('span', {}, text));
          },
        }, 'i'));
      const one = choice('modern', 'Load UI 1', 'Modern');
      const two = choice('classic', 'Load UI 2', 'Midnight');
      stage.replaceWith(
        h('div', { class: 'boot-stage' },
          h('div', { class: 'boot-choices' },
            withInfo(one, 'Modern', 'The intended Danonane look: dark glass, soft glow and roomy settings that are easy to read.'),
            withInfo(two, 'Midnight', 'Minimalistic and compact: a smaller window, tighter settings, a neat counter card and lots of motion.')),
          about,
          h('label', { class: 'boot-remember' }, remember, "Remember my choice (change it later in Settings)"))
      );
      onKey = (e) => {
        let id = null;
        if (e.code === 'Digit1' || e.code === 'Numpad1') id = 'modern';
        else if (e.code === 'Digit2' || e.code === 'Numpad2') id = 'classic';
        else if (e.code === 'Escape') id = S.ui.variant;
        if (!id) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        (id === 'modern' ? one : two).click();
      };
      window.addEventListener('keydown', onKey, true);
    };

    showPicker();
  }

  /* Mount & Initialize */
  function mount() {
    addDebugLog('Mounting Danonane Client DOM...');
    root = document.createElement('div');
    root.id = 'Danonane-root';
    root.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483646;pointer-events:none;';
    shadow = root.attachShadow({ mode: 'open' });
    ui.variantStyle = h('style');
    shadow.append(h('style', {}, SHADOW_CSS), ui.variantStyle, h('style', {}, BOOT_CSS));

    ui.fps = statRow('FPS');
    ui.ping = statRow('PING');
    ui.ping.row.classList.add('ping');
    ui.match = statRow('MATCH');
    ui.clock = statRow('TIME');
    const statsGrip = h('div', { class: 'grip', title: 'Drag to resize, double-click to reset' });
    ui.stats = h('div', { class: 'panel stats' }, ui.fps.row, ui.ping.row, ui.match.row, ui.clock.row, statsGrip);
    makeResizable(statsGrip, ui.stats);

    ui.kW = h('div', { class: 'key w' }, 'W');
    ui.kA = h('div', { class: 'key a' }, 'A');
    ui.kS = h('div', { class: 'key s' }, 'S');
    ui.kD = h('div', { class: 'key d' }, 'D');
    ui.kL = h('div', { class: 'key l' }, 'LMB');
    ui.kR = h('div', { class: 'key r' }, 'RMB');
    ui.cps = h('div', { class: 'cps' }, 'CPS 0');
    ui.keys = h('div', { class: 'panel keys' }, h('div', { class: 'kgrid' }, ui.kW, ui.kA, ui.kS, ui.kD, ui.kL, ui.kR), ui.cps);

    // Spectator Side Stats Card
    ui.specName = h('span', { class: 'spec-name' }, 'SPECTATING');
    ui.specMeta = h('span', { class: 'spec-meta' }, '0 K · -- Alive');
    ui.specHpFill = h('div', { class: 'spec-bar-hp' });
    ui.specHpVal = h('span', { class: 'spec-bar-val' }, '100%');
    ui.specAdFill = h('div', { class: 'spec-bar-ad' });
    ui.specAdVal = h('span', { class: 'spec-bar-val' }, '0%');
    ui.specCard = h(
      'div',
      { class: 'panel spec-card', hidden: true },
      h('div', { class: 'spec-head' }, ui.specName, ui.specMeta),
      h('div', { class: 'spec-bar-row' }, h('span', { class: 'spec-bar-lbl' }, 'HP'), h('div', { class: 'spec-bar-track' }, ui.specHpFill), ui.specHpVal),
      h('div', { class: 'spec-bar-row' }, h('span', { class: 'spec-bar-lbl' }, 'AD'), h('div', { class: 'spec-bar-track' }, ui.specAdFill), ui.specAdVal)
    );
    makeDraggable(ui.specCard, 'specCard');

    // Hidden file input for Replay loading
    ui.replayFileInput = h('input', {
      type: 'file',
      accept: '.svrep,.json,.har',
      style: 'display:none;',
    });
    ui.replayFileInput.addEventListener('change', () => {
      const f = ui.replayFileInput.files && ui.replayFileInput.files[0];
      if (f) loadReplayFileObject(f, false);
      ui.replayFileInput.value = '';
    });

    // In-Game Replay Control HUD with Kill/Bookmark Timeline Pins + Cinema Mode
    ui.rhBadge = h('span', { class: 'replay-badge' }, 'REPLAY');
    ui.rhTime = h('span', { style: 'font-variant-numeric: tabular-nums; opacity:0.85;' }, '0:00 / 0:00');
    const rhTitle = h('div', { class: 'replay-title' }, ui.rhBadge, h('span', { class: 'replay-title-text' }, 'Timeline'));
    const rhTop = h('div', { class: 'replay-hud-top' }, rhTitle, ui.rhTime);
    const rhHelp = h('div', { class: 'replay-hud-help' }, 'Drag to seek · click red kill dots or gold bookmarks · J toggles cinema mode');

    ui.rhMarkers = h('div', { class: 'replay-markers' });
    ui.rhTimeline = h('input', { type: 'range', class: 'replay-timeline', min: 0, max: 1000, value: 0 });
    ui.rhTimeline.addEventListener('input', () => {
      ui.rhDragging = true;
      const total = replay.activeData?.durationMs || 0;
      if (ui.rhTime) {
        ui.rhTime.textContent = `${fmtShortDuration(Number(ui.rhTimeline.value))} / ${fmtShortDuration(total)}`;
      }
    });
    ui.rhTimeline.addEventListener('change', () => {
      ui.rhDragging = false;
      seekReplayTo(Number(ui.rhTimeline.value));
    });

    ui.rhTip = h('div', { class: 'replay-tip', hidden: true }, '0:00');
    const rhTimelineWrap = h('div', { class: 'replay-timeline-wrap' }, ui.rhTip, ui.rhMarkers, ui.rhTimeline);
    rhTimelineWrap.addEventListener('mousemove', (e) => {
      const r = ui.rhTimeline.getBoundingClientRect();
      const pct = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
      ui.rhTip.hidden = false;
      ui.rhTip.style.left = pct * 100 + '%';
      ui.rhTip.textContent = fmtShortDuration(pct * (replay.activeData?.durationMs || 0));
    });
    rhTimelineWrap.addEventListener('mouseleave', () => { ui.rhTip.hidden = true; });

    const mkBtn = (cls, text, title, fn) => {
      const b = h('button', { class: 'rh-btn ' + cls, title }, text);
      b.addEventListener('click', fn);
      return b;
    };

    const rhPrevPinBtn = mkBtn('', 'Prev Pin', 'Previous kill / bookmark', () => jumpToMarker(-1));
    const rhBack10Btn = mkBtn('', '-10s', 'Back 10 seconds', () => seekReplayTo(replay.virtualTimeMs - 10000));
    ui.rhPauseBtn = mkBtn('play', 'Pause', 'Pause / Resume (F7)', () => toggleReplayPause());
    const rhFwd10Btn = mkBtn('', '+10s', 'Forward 10 seconds', () => seekReplayTo(replay.virtualTimeMs + 10000));
    const rhNextPinBtn = mkBtn('', 'Next Pin', 'Next kill / bookmark', () => jumpToMarker(1));
    const rhRestartBtn = mkBtn('', 'Restart', 'Restart replay', () => restartReplay());
    ui.rhCinemaBtn = mkBtn('', 'Cinema', 'Cinema mode (J)', () => setCinemaMode(!replay.cinema));
    const rhExitBtn = mkBtn('danger', 'Exit', 'Exit replay', () => exitReplay(false));

    ui.rhSpeedBtns = {};
    const speedWrap = h('div', { class: 'replay-speeds' });
    [0.5, 1, 2, 4, 8, 16].forEach((spd) => {
      const b = mkBtn('speed' + (spd === 1 ? ' active' : ''), spd + 'x', 'Speed ' + spd + 'x', () => setReplaySpeed(spd));
      ui.rhSpeedBtns[spd] = b;
      speedWrap.append(b);
    });

    ui.replayHud = h(
      'div',
      { class: 'panel replay-hud', hidden: true },
      rhTop,
      rhHelp,
      rhTimelineWrap,
      h('div', { class: 'replay-row spread' }, rhPrevPinBtn, rhBack10Btn, ui.rhPauseBtn, rhFwd10Btn, rhNextPinBtn),
      h('div', { class: 'replay-row spread' }, speedWrap, h('div', { class: 'replay-row' }, rhRestartBtn, ui.rhCinemaBtn, rhExitBtn))
    );
    makeDraggable(ui.replayHud, 'replayHud', rhTop);

    // Interactive HUD Mini Player
    ui.hudMThumb = h('img', { class: 'hud-mthumb', src: '', style: 'display:none;' });
    ui.hudMTitle = h('div', { class: 'hud-mtitle' }, 'No Track');
    ui.hudMTime = h('div', { class: 'hud-mtime' }, '00:00 / 00:00');
    ui.hudMPrev = setLabel(h('button', { class: 'hud-mbtn', title: 'Previous' }), 'prev');
    ui.hudMPrev.addEventListener('click', (e) => { e.stopPropagation(); prevTrack(); });
    ui.hudMBtn = setLabel(h('button', { class: 'hud-mbtn', title: 'Play / Pause' }), 'play');
    ui.hudMBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePlayPause(); });
    ui.hudMNext = setLabel(h('button', { class: 'hud-mbtn', title: 'Next' }), 'next');
    ui.hudMNext.addEventListener('click', (e) => { e.stopPropagation(); nextTrack(); });

    ui.hudMFill = h('div', { class: 'hud-mfill' });

    ui.hudMusic = h(
      'div',
      { class: 'panel hud-music', title: 'Click to open Music settings' },
      ui.hudMThumb,
      h('div', { class: 'hud-minfo' }, ui.hudMTitle, ui.hudMTime),
      h('div', { class: 'hud-mbtns' }, ui.hudMPrev, ui.hudMBtn, ui.hudMNext),
      h('div', { class: 'hud-mbar' }, ui.hudMFill)
    );
    ui.hudMusic.addEventListener('click', () => {
      setMenu(true);
      activeTab = 'music';
      renderTab();
    });
// ZIZI WAS HERE
    makeDraggable(ui.stats, 'stats');
    makeDraggable(ui.keys, 'keys');
    makeDraggable(ui.hudMusic, 'musicHud');
    ui.emoteHud = h('div', { class: 'panel emote-hud', hidden: true });
    refreshEmoteHud();
    makeDraggable(ui.emoteHud, 'emoteHud');

    ui.liveFeedMeta = h('span', { class: 'lf-meta' }, 'Waiting…');
    ui.liveFeedRows = h('div', { class: 'lf-rows' });
    ui.liveFeed = h('div', { class: 'panel live-feed', hidden: true }, h('div', { class: 'lf-head' }, h('span', {}, 'LIVE FEED'), ui.liveFeedMeta), ui.liveFeedRows);
    makeDraggable(ui.liveFeed, 'liveFeed');

    /* Dedicated Playlist Manager GUI Modal */
    const plHeadTitle = h('h3', {}, 'Playlist manager');
    ui.plCloseBtn = h('button', { class: 'x' }, '✕');
    ui.plCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setPlaylistModal(false);
    });
    const plHead = h('div', { class: 'pl-head' }, plHeadTitle, ui.plCloseBtn);

    ui.plSelect = h('select');
    ui.plSelect.addEventListener('change', () => {
      S.music.activePlaylistId = ui.plSelect.value;
      S.music.currentTrackIndex = 0;
      save();
      renderPlaylistModal();
      playTrackByIndex(0);
    });

    const newPlBtn = setLabel(h('button', { class: 'btn pl-icon' }), 'plus');
    newPlBtn.title = 'Create New Playlist';
    newPlBtn.addEventListener('click', () => {
      const name = window.prompt('Enter new playlist name:');
      if (!name) return;
      const id = 'pl_' + Date.now();
      S.music.playlists.push({ id, name, tracks: [] });
      S.music.activePlaylistId = id;
      S.music.currentTrackIndex = 0;
      save();
      renderPlaylistModal();
    });

    const renamePlBtn = setLabel(h('button', { class: 'btn pl-icon' }), 'edit');
    renamePlBtn.title = 'Rename Current Playlist';
    renamePlBtn.addEventListener('click', () => {
      const pl = getActivePlaylist();
      const name = window.prompt('Rename playlist to:', pl.name);
      if (!name) return;
      pl.name = name;
      save();
      renderPlaylistModal();
    });

    const sharePlBtn = setLabel(h('button', { class: 'btn pl-tool' }), 'share', 'Share code');
    sharePlBtn.title = 'Share Playlist Code';
    sharePlBtn.addEventListener('click', () => exportPlaylistShareCode());

    const importPlBtn = setLabel(h('button', { class: 'btn pl-tool' }), 'paste', 'Paste code');
    importPlBtn.title = 'Import Playlist Code';
    importPlBtn.addEventListener('click', () => importPlaylistShareCode());

    const exportFileBtn = setLabel(h('button', { class: 'btn pl-tool' }), 'save', 'Save file');
    exportFileBtn.title = 'Download this playlist as a file';
    exportFileBtn.addEventListener('click', () => exportPlaylistFile());

    ui.playlistFileInput = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none;' });
    ui.playlistFileInput.addEventListener('change', () => {
      const f = ui.playlistFileInput.files && ui.playlistFileInput.files[0];
      if (f) importPlaylistFile(f);
      ui.playlistFileInput.value = '';
    });
    const importFileBtn = setLabel(h('button', { class: 'btn pl-tool' }), 'folder', 'Open file');
    importFileBtn.title = 'Import a playlist from a file';
    importFileBtn.addEventListener('click', () => ui.playlistFileInput.click());

    const delPlBtn = setLabel(h('button', { class: 'btn danger pl-icon' }), 'trash');
    delPlBtn.title = 'Delete Playlist';
    delPlBtn.addEventListener('click', () => {
      if (S.music.playlists.length <= 1) {
        toast('Cannot delete the only playlist');
        return;
      }
      if (!window.confirm('Delete this playlist?')) return;
      const idx = S.music.playlists.findIndex((p) => p.id === S.music.activePlaylistId);
      if (idx !== -1) {
        if (S.music.playlists[idx].id === S.music.activePlaylistId) stopMusicPlayback();
        S.music.playlists.splice(idx, 1);
        S.music.activePlaylistId = S.music.playlists[0].id;
        S.music.currentTrackIndex = 0;
        save();
        renderPlaylistModal();
        playTrackByIndex(0);
      }
    });

    const clearTracksBtn = setLabel(h('button', { class: 'btn danger pl-tool' }), 'trash', 'Clear');
    clearTracksBtn.title = 'Remove every track from the current playlist';
    clearTracksBtn.addEventListener('click', () => {
      const pl = getActivePlaylist();
      if (!pl.tracks.length) return;
      if (!window.confirm(`Clear all ${pl.tracks.length} tracks from "${pl.name}"?`)) return;
      pl.tracks = [];
      S.music.currentTrackIndex = 0;
      if (pl.id === S.music.activePlaylistId) stopMusicPlayback();
      save();
      renderPlaylistModal();
      updateMusicUI();
    });

    const playFirstBtn = setLabel(h('button', { class: 'btn pl-play' }), 'play', 'Play');
    playFirstBtn.title = 'Play the first track in the current playlist';
    playFirstBtn.addEventListener('click', () => playTrackByIndex(0));

    const plTopBar = h('div', { class: 'pl-top-bar' }, ui.plSelect, playFirstBtn, newPlBtn, renamePlBtn, delPlBtn);
    const plTools = h('div', { class: 'pl-tools' }, sharePlBtn, importPlBtn, exportFileBtn, importFileBtn, ui.playlistFileInput, clearTracksBtn);

    ui.plSearch = h('input', { type: 'search', placeholder: 'Search this playlist…', autocomplete: 'off' });
    ui.plSummary = h('span', { class: 'pl-summary' }, '0 tracks');
    ui.plSearch.addEventListener('input', () => {
      playlistSearch = ui.plSearch.value.trim().toLowerCase();
      renderPlaylistModal();
    });
    const plSearchRow = h('div', { class: 'pl-search-row' }, ui.plSearch, ui.plSummary);

    const trackInput = h('input', { type: 'text', placeholder: 'Paste YouTube link or Video ID…', style: 'flex: 1;' });
    const addTrackBtn = setLabel(h('button', { class: 'btn', style: 'padding: 6px 12px;' }), 'plus', 'Add');
    addTrackBtn.addEventListener('click', () => {
      if (trackInput.value) {
        addTrackToActivePlaylist(trackInput.value, false);
        trackInput.value = '';
      }
    });
    const playNowBtn = setLabel(h('button', { class: 'btn', style: 'padding: 6px 12px;' }), 'play', 'Add & play');
    playNowBtn.addEventListener('click', () => {
      if (trackInput.value) {
        addTrackToActivePlaylist(trackInput.value, true);
        trackInput.value = '';
      }
    });
    trackInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTrackBtn.click();
    });
    const addTrackBar = h('div', { style: 'display: flex; gap: 6px; margin-bottom: 12px;' }, trackInput, addTrackBtn, playNowBtn);

    ui.plList = h('div', { class: 'pl-list' });
    const plBody = h('div', { class: 'pl-body' }, plTopBar, plTools, plSearchRow, addTrackBar, ui.plList);
    ui.playlistModal = h('div', { class: 'pl-modal' }, plHead, plBody);
    makeDraggable(ui.playlistModal, 'playlistModal', plHead);

    /* Main Settings Menu */
    root.addEventListener('input', (e) => {
      const input = e.composedPath()[0]; // e.target is only the menu's outer element here
      if (input?.type === 'range') paintRange(input);
    }, true);
    const backdrop = h('div', { class: 'backdrop' });
    ui.tabBtns = {};
    const side = h('div', { class: 'side' }, h('div', { class: 'logo' }, 'DANONANE'), h('div', { class: 'ver' }, 'CLIENT v' + VERSION + (window.DANONANE_DEV ? ' DEV' : '')));
    for (const t of TABS) {
      const b = h('button', { class: 'tab', 'data-tab': t.id }, t.name);
      if (t.secret && !S.chess.unlocked) b.hidden = true;
      b.addEventListener('click', () => {
        activeTab = t.id;
        renderTab();
      });
      ui.tabBtns[t.id] = b;
      side.append(b);
    }
    ui.hintFoot = h('div', { class: 'hint-foot' });
    side.append(ui.hintFoot);

    ui.title = h('h2', {}, 'HUD');
    ui.content = h('div', { class: 'content' });
    const closeBtn = h('button', { class: 'x', title: 'Close' }, '✕');
    closeBtn.addEventListener('click', () => setMenu(false));
    const main = h('div', { class: 'main' }, h('div', { class: 'head' }, ui.title, closeBtn), ui.content);
    const win = h('div', { class: 'win' }, side, main);
    ui.win = win;
    ui.toast = h('div', { class: 'toast' });
    ui.chessInvite = h('div', { class: 'ch-invite', hidden: true });

    ui.matchPillText = h('span', {}, 'Match Review & Map Timelapse');
    const pillClose = h('button', {
      class: 'mr-pill-x',
      title: 'Dismiss',
      onclick: (e) => {
        e.stopPropagation();
        matchTracker.pillDismissed = true;
        ui.matchPill.hidden = true;
      },
    }, '✕');
    ui.matchPill = h('div', { class: 'mr-pill', hidden: true }, h('span', { class: 'mr-pill-dot' }), ui.matchPillText, pillClose);
    ui.matchPill.addEventListener('click', () => {
      if (matchTracker.lastSummary) openMatchSummaryModal(matchTracker.lastSummary);
    });

    ui.mrTitle = h('div', { class: 'mr-title' }, 'Match Review');
    ui.mrSub = h('div', { class: 'mr-sub' });
    const mrClose = h('button', {
      class: 'x',
      title: 'Close',
      onclick: () => {
        ui.matchReviewOverlay.hidden = true;
        stopMatchTimelapseLoop();
      },
    }, '✕');
    ui.mrBody = h('div', { class: 'mr-scroll' });
    const mrCard = h('div', { class: 'mr-card' }, h('div', { class: 'mr-head' }, h('div', {}, ui.mrTitle, ui.mrSub), mrClose), ui.mrBody);
    ui.matchReviewOverlay = h('div', { class: 'mr-overlay', hidden: true }, mrCard);
    ui.matchReviewOverlay.addEventListener('click', (e) => {
      if (e.target === ui.matchReviewOverlay) {
        ui.matchReviewOverlay.hidden = true;
        stopMatchTimelapseLoop();
      }
    });

    const isolate = (el, evs) => evs.forEach((ev) => el.addEventListener(ev, (e) => e.stopPropagation()));
    isolate(backdrop, ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup']);
    isolate(win, ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'keydown', 'keyup', 'keypress']);
    isolate(ui.playlistModal, ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'keydown', 'keyup', 'keypress']);
    isolate(ui.chessInvite, ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup']);
    isolate(ui.hudMusic, ['mousedown', 'mouseup', 'click', 'dblclick']);
    isolate(ui.emoteHud, ['mousedown', 'mouseup', 'click', 'dblclick', 'pointerdown', 'pointerup']);
    isolate(ui.liveFeed, ['mousedown', 'mouseup', 'click', 'dblclick', 'pointerdown', 'pointerup']);
    isolate(ui.replayHud, ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup']);
    isolate(ui.specCard, ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup']);
    isolate(ui.matchPill, ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup']);
    isolate(ui.matchReviewOverlay, ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'keydown', 'keyup', 'keypress']);
    ui.matchReviewOverlay.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });

    win.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    // Midnight: the soft light in the window follows the pointer.
    let light = null;
    win.addEventListener('pointermove', (e) => {
      if (S.ui.variant === 'modern') return;
      const queued = light;
      light = e;
      if (queued) return; // one update per frame is enough
      requestAnimationFrame(() => {
        const r = win.getBoundingClientRect();
        win.style.setProperty('--mx', ((light.clientX - r.left) / r.width) * 100 + '%');
        win.style.setProperty('--my', ((light.clientY - r.top) / r.height) * 100 + '%');
        light = null;
      });
    }, { passive: true });
    ui.playlistModal.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });

    shadow.append(
      backdrop,
      ui.stats,
      ui.keys,
      ui.hudMusic,
      ui.emoteHud,
      ui.liveFeed,
      ui.specCard,
      ui.replayHud,
      ui.replayFileInput,
      win,
      ui.playlistModal,
      ui.chessInvite,
      ui.matchPill,
      ui.matchReviewOverlay,
      ui.toast
    );
    document.body.appendChild(root);

    const refreshHint = () => {
      ui.hintFoot.textContent = '';
      ui.hintFoot.append(h('b', {}, keyName(S.menuKey)), ' toggles this menu.');
    };
    refreshHint();
    setInterval(refreshHint, 2000);

    resolveBars();
    applyAll();
    installInput();
    startLoop();
    startPing();
    setTimeout(probeAllRegions, 4000);
    setInterval(probeAllRegions, 60000);
    whenIdle(loadSavedReplays);
    loadLobbyWallpaper();
    whenIdle(loadCustomKillSound);
    loadCustomEmoteSlots();

    setInterval(() => {
      resolveBars();
      readBars();
      updateWeaponBorders();
      checkKillEventsAndKillfeed();
      matchTracker.pollDom();
      updateServerDropdownPings();
      updateLobbyReplaysButton();
      syncLobbyWallpaper();
      syncLobbyParticles();
      syncEmoteRelay();
      syncLoadoutEmotePanel();
    }, 350);

    setInterval(tickChessClocks, 100);
    if (S.chess.unlocked && S.chess.stayOnline) chessConnectRelay();
    installEmoteHooks();
    syncEmoteRelay();
    window.addEventListener('beforeunload', () => { chessDisconnectRelay(); disconnectEmoteRelay(); });

    addDebugLog(`DANONANE Client v${VERSION} mounted cleanly.`);
    runBootSequence();
    setTimeout(() => whenIdle(checkForUpdate), 8000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
