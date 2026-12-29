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

