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
