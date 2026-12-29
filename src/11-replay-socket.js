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

