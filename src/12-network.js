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

