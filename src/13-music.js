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

