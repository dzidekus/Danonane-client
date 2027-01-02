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
