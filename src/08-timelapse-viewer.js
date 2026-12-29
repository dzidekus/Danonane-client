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

