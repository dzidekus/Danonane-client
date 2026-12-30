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

