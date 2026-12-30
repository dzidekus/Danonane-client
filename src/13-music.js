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
        border: 2px solid var(--accent, #ff4fa3);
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
      const addBtn = h('button', { class: 'btn', style: 'padding:5px 8px;font-size:11px;' }, '＋ Add');
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        addTrackToPlaylist(ui.musicSearchPlaylist?.value || S.music.activePlaylistId, result, false);
      });
      const playBtn = h('button', { class: 'btn', style: 'padding:5px 8px;font-size:11px;' }, '▶');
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
    const playLabel = music.playing ? '⏸ Pause' : '▶ Play';
    if (ui.tabMPlayBtn && cache.tabPlay !== playLabel) { ui.tabMPlayBtn.textContent = playLabel; cache.tabPlay = playLabel; }
    if (ui.tabMTime && cache.tabTime !== timeStr) { ui.tabMTime.textContent = timeStr; cache.tabTime = timeStr; }
    if (ui.tabMSeek && music.duration > 0 && !ui.mSeekDragging) {
      const max = Math.floor(music.duration);
      const value = Math.floor(music.currentTime);
      if (cache.seekMax !== max) { ui.tabMSeek.max = max; cache.seekMax = max; }
      if (cache.seekValue !== value) { ui.tabMSeek.value = value; cache.seekValue = value; }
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
    if (ui.hudMTitle && cache.hudTitle !== titleStr) { ui.hudMTitle.textContent = titleStr; cache.hudTitle = titleStr; }
    if (ui.hudMTime && cache.hudTime !== timeStr) { ui.hudMTime.textContent = timeStr; cache.hudTime = timeStr; }
    const hudLabel = music.playing ? '⏸' : '▶';
    if (ui.hudMBtn && cache.hudPlay !== hudLabel) { ui.hudMBtn.textContent = hudLabel; cache.hudPlay = hudLabel; }

    const bridge = document.getElementById('pl-yt-light-bridge');
    if (bridge) {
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
  const VIZ_BARS = 48;
  const viz = { level: new Float32Array(VIZ_BARS), peak: new Float32Array(VIZ_BARS), energy: 0, last: 0 };

  // Midnight: layered light ribbons with sparks thrown off on the beat.
  const sparks = [];
  function renderAurora(ctx, w, hgt, t, dt, beat, vol, accent) {
    const mid = hgt / 2;
    const real = !!tap.analyser;
    const e = real ? 1 : viz.energy;
    const swell = real ? 0.1 + tap.bass * 0.9 + beat * 0.6 : 0.1 + e * (0.5 * vol + 0.4 * beat);
    // With real sound each ribbon follows its own range: bass, voices, highs.
    const gains = real ? [0.55 + tap.bass * 1.1, 0.35 + tap.mid * 1.4, 0.25 + tap.high * 2] : [1, 0.78, 0.56];
    const N = 72;
    const hue = ctx.createLinearGradient(0, 0, w, 0);
    hue.addColorStop(0, '#7b5cff');
    hue.addColorStop(0.5, accent);
    hue.addColorStop(1, '#38e1ff');
    ctx.globalCompositeOperation = 'lighter';
    let crest = [];
    for (let k = 0; k < 3; k++) {
      const top = [];
      for (let i = 0; i <= N; i++) {
        const x = i / N;
        const envelope = Math.pow(Math.sin(Math.PI * x), 1.4);
        const wave =
          0.62 +
          0.26 * Math.sin(x * (9 + k * 4) - t * (2.6 + k * 1.3) + k * 2) +
          0.16 * Math.sin(x * (23 - k * 3) + t * (4.1 + k));
        const sample = real ? Math.abs(tap.wave[Math.floor(x * (tap.wave.length - 1))] - 128) / 128 : 0;
        top.push([x * w, Math.max(0.6, Math.min(1, envelope * (wave * swell + sample * 0.9) * gains[k]) * (mid - 6))]);
      }
      if (!k) crest = top;
      ctx.beginPath();
      top.forEach(([x, a], i) => (i ? ctx.lineTo(x, mid - a) : ctx.moveTo(x, mid - a)));
      for (let i = top.length - 1; i >= 0; i--) ctx.lineTo(top[i][0], mid + top[i][1] * 0.72);
      ctx.closePath();
      ctx.globalAlpha = 0.24 + k * 0.08;
      ctx.fillStyle = hue;
      ctx.fill();
    }
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#e4ecff';
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    crest.forEach(([x, a], i) => (i ? ctx.lineTo(x, mid - a) : ctx.moveTo(x, mid - a)));
    ctx.stroke();

    if (e > 0.5 && sparks.length < 36 && Math.random() < dt * (6 + beat * 60)) {
      const [x, a] = crest[8 + Math.floor(Math.random() * (N - 16))];
      sparks.push({ x, y: mid - a, vx: (Math.random() - 0.5) * 18, vy: -8 - Math.random() * 22, life: 1 });
    }
    ctx.fillStyle = '#dbe6ff';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt * 1.1;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.globalAlpha = s.life;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 0.6 + s.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // Optional: listen to this tab's own sound, so the visualizer follows the real music.
  // The browser asks first, and the audio is only measured here: never recorded or sent anywhere.
  const tap = { stream: null, ctx: null, analyser: null, freq: null, wave: null, bass: 0, mid: 0, high: 0, floor: 0, hit: 0 };

  function stopSoundTap() {
    tap.stream?.getTracks().forEach((track) => track.stop());
    tap.ctx?.close().catch(() => {});
    Object.assign(tap, { stream: null, ctx: null, analyser: null, bass: 0, mid: 0, high: 0, floor: 0, hit: 0 });
    if (menuOpen && activeTab === 'music') renderTab();
  }

  async function startSoundTap() {
    if (!navigator.mediaDevices?.getDisplayMedia) return toast('This browser cannot share tab sound');
    let stream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true, selfBrowserSurface: 'include' });
    } catch (_) {
      return toast('Sharing was cancelled');
    }
    if (!stream.getAudioTracks().length) {
      stream.getTracks().forEach((track) => track.stop());
      return toast('No sound shared: pick this tab and turn on "Also share tab audio"');
    }
    stream.getVideoTracks().forEach((track) => track.stop()); // only the sound is needed
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    ctx.resume().catch(() => {});
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.55;
    ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(analyser);
    Object.assign(tap, { stream, ctx, analyser, freq: new Uint8Array(analyser.frequencyBinCount), wave: new Uint8Array(analyser.fftSize) });
    stream.getAudioTracks()[0].addEventListener('ended', stopSoundTap);
    if (menuOpen && activeTab === 'music') renderTab();
  }

  // Average loudness (0..1) between two frequencies.
  function bandLevel(from, to) {
    const perBin = tap.ctx.sampleRate / tap.analyser.fftSize;
    const a = Math.max(1, Math.floor(from / perBin));
    const b = Math.min(tap.freq.length - 1, Math.max(a + 1, Math.ceil(to / perBin)));
    let sum = 0;
    for (let i = a; i < b; i++) sum += tap.freq[i];
    return sum / (b - a) / 255;
  }

  function readSoundTap(dt) {
    tap.analyser.getByteFrequencyData(tap.freq);
    tap.analyser.getByteTimeDomainData(tap.wave);
    const bass = Math.pow(bandLevel(30, 160), 1.8);
    tap.hit = Math.max(tap.hit * Math.exp(-dt * 9), clamp((bass - tap.floor) * 5, 0, 1)); // a jump in bass is a beat
    tap.floor += (bass - tap.floor) * (1 - Math.exp(-dt * 6));
    tap.bass = bass;
    tap.mid = bandLevel(300, 2000);
    tap.high = bandLevel(2500, 9000);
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
    const real = !!tap.analyser;
    if (real) readSoundTap(dt);
    if (S.ui.variant !== 'modern') {
      renderAurora(ctx, w, hgt, t, dt, real ? tap.hit : beat * vol, vol, accent);
      return;
    }
    const gap = 3;
    const bw = (w - gap * (VIZ_BARS - 1)) / VIZ_BARS;
    const mid = (VIZ_BARS - 1) / 2;

    const fill = ctx.createLinearGradient(0, 0, 0, hgt);
    fill.addColorStop(0, '#ffffff');
    fill.addColorStop(0.38, accent);
    fill.addColorStop(0.62, accent);
    fill.addColorStop(1, '#ffffff');

    for (let i = 0; i < VIZ_BARS; i++) {
      const d = Math.abs(i - mid) / mid; // 0 in the centre, 1 at the edges
      const wave =
        0.5 + 0.24 * Math.sin(t * 5.1 + d * 9) + 0.17 * Math.sin(t * 8.3 - d * 17 + i * 0.35) + 0.09 * Math.sin(t * 13.7 + i * 1.9);
      const live = Math.max(0, wave * (1 - d * 0.62) + beat * 0.3 * (1 - d)) * vol;
      const idle = 0.045 + 0.035 * Math.sin(t * 1.6 - d * 5);
      // Real sound: low notes in the middle, high notes towards the edges.
      const target = real
        ? Math.min(1, 0.04 + Math.pow(bandLevel(40 * Math.pow(200, d * 0.96), 40 * Math.pow(200, d * 0.96 + 0.05)), 1.6) * 1.15)
        : Math.min(1, idle + (live - idle) * viz.energy);
      const speed = target > viz.level[i] ? 18 : 7; // fast attack, soft release
      viz.level[i] += (target - viz.level[i]) * (1 - Math.exp(-dt * speed));
      viz.peak[i] = Math.max(viz.level[i], viz.peak[i] - dt * 0.5);

      const x = i * (bw + gap);
      ctx.globalAlpha = 0.45 + 0.55 * Math.max(viz.energy, 0.2) * (1 - d * 0.35);
      ctx.fillStyle = fill;
      ctx.beginPath();
      const bh = Math.max(bw, viz.level[i] * (hgt - 4));
      ctx.roundRect(x, (hgt - bh) / 2, bw, bh, bw / 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

