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
