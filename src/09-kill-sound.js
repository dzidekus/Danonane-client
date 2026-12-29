  /* Web Audio Kill Sound Synthesizer */
  let audioCtx = null;
  function getAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  const CUSTOM_KS_KEY = 'custom_kill_sound';
  const ksState = { objectUrl: '', mime: '', size: 0, noiseBuf: null, loaded: false };

  function getNoiseBuf(ctx) {
    if (ksState.noiseBuf && ksState.noiseBuf.sampleRate === ctx.sampleRate) return ksState.noiseBuf;
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    ksState.noiseBuf = buf;
    return buf;
  }

  async function loadCustomKillSound() {
    if (ksState.loaded) return;
    ksState.loaded = true;
    try {
      const db = await assetsIdbOpen();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readonly');
        const req = tx.objectStore(ASSETS_STORE).get(CUSTOM_KS_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (rec && rec.blob) {
        if (ksState.objectUrl) URL.revokeObjectURL(ksState.objectUrl);
        ksState.objectUrl = URL.createObjectURL(rec.blob);
        ksState.mime = rec.mime || rec.blob.type || '';
        ksState.size = Number(rec.size || rec.blob.size || 0);
        if (!S.visuals.killSoundName && rec.name) S.visuals.killSoundName = rec.name;
      }
    } catch (_) {}
    refreshKillSoundUI();
  }

  async function saveCustomKillSound(file) {
    if (!file) return;
    if (!/^audio\//i.test(file.type || '') && !/\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(file.name || '')) {
      toast('Unsupported audio file. Use MP3, WAV, OGG, or M4A.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('Audio file too large (max 5 MB).');
      return;
    }
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).put({ id: CUSTOM_KS_KEY, blob: file, mime: file.type || 'audio/mpeg', name: file.name || 'kill-sound', size: file.size || 0 });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      toast('Could not save kill sound: ' + err.message);
      return;
    }
    const prev = ksState.objectUrl;
    ksState.objectUrl = URL.createObjectURL(file);
    ksState.mime = file.type || 'audio/mpeg';
    ksState.size = file.size || 0;
    S.visuals.killSoundName = file.name || 'kill-sound';
    S.visuals.killSoundType = 'custom';
    S.visuals.killSound = true;
    save();
    refreshKillSoundUI();
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 500);
    toast('Custom kill sound saved!');
    playKillSound('custom', 0);
  }

  async function clearCustomKillSound() {
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).delete(CUSTOM_KS_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
    const prev = ksState.objectUrl;
    ksState.objectUrl = '';
    ksState.mime = '';
    ksState.size = 0;
    S.visuals.killSoundName = '';
    if (S.visuals.killSoundType === 'custom') S.visuals.killSoundType = 'ding';
    save();
    refreshKillSoundUI();
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 500);
    toast('Custom kill sound removed');
  }

  function refreshKillSoundUI() {
    if (!ui.ksStatus || !ui.ksStatus.isConnected) return;
    if (ksState.objectUrl) {
      ui.ksStatus.textContent = `Custom audio: ${S.visuals.killSoundName || 'uploaded file'}${ksState.size ? ' (' + fmtBytes(ksState.size) + ')' : ''}`;
    } else {
      ui.ksStatus.textContent = 'No custom audio uploaded (using built-in synth sounds).';
    }
  }

  function playKillSound(forceType, streakOverride) {
    try {
      const type = forceType || S.visuals.killSoundType || 'ding';
      const basePitch = clamp((Number(S.visuals.killSoundPitch) || 100) / 100, 0.5, 1.8);
      const streakIdx = typeof streakOverride === 'number'
        ? Math.max(0, Math.min(10, streakOverride))
        : (S.visuals.killSoundStreak && !forceType ? Math.min(10, Math.max(0, (net.lastKills || 1) - 1)) : 0);
      const pm = basePitch * (1 + streakIdx * 0.045);

      if (type === 'custom' && ksState.objectUrl) {
        const a = new Audio(ksState.objectUrl);
        a.volume = clamp((S.visuals.killSoundVolume || 60) / 100, 0.05, 1);
        a.playbackRate = clamp(pm, 0.5, 2.0);
        a.play().catch(() => {});
        return;
      }

      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vol = clamp((S.visuals.killSoundVolume || 60) / 100, 0.05, 1) * 0.35;
      const tone = (wave, f1, f2, dur, gainMul = 1, delay = 0) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = wave;
        o.frequency.setValueAtTime(Math.max(25, f1 * pm), now + delay);
        if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(25, f2 * pm), now + delay + dur);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(vol * gainMul, now + delay + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + delay); o.stop(now + delay + dur + 0.02);
      };
      const noiseBurst = (freq, q, dur, gainMul = 1, delay = 0) => {
        const src = ctx.createBufferSource();
        src.buffer = getNoiseBuf(ctx);
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass'; f.frequency.setValueAtTime(Math.max(80, freq * pm), now + delay); f.Q.value = q;
        const g = ctx.createGain();
        g.gain.setValueAtTime(vol * gainMul, now + delay);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        src.connect(f); f.connect(g); g.connect(ctx.destination);
        src.start(now + delay); src.stop(now + delay + dur + 0.02);
      };

      switch (type === 'custom' ? 'ding' : type) {
        case 'ding':
          tone('sine', 1046.5, 1567.98, 0.22, 1);
          break;
        case 'pop':
          tone('triangle', 420, 880, 0.12, 1);
          break;
        case 'coin':
          tone('square', 987.77, 987.77, 0.065, 0.45, 0);
          tone('square', 1318.51, 1318.51, 0.19, 0.45, 0.068);
          break;
        case 'headshot':
          noiseBurst(3400, 1.8, 0.055, 1.1, 0);
          tone('triangle', 260, 72, 0.09, 1.0, 0);
          tone('sine', 2100, 1750, 0.14, 0.55, 0.01);
          break;
        case 'glass':
          tone('triangle', 1567.98, 1567.98, 0.18, 0.55, 0);
          tone('sine', 2093.0, 2093.0, 0.22, 0.5, 0.03);
          tone('sine', 2637.02, 2637.02, 0.28, 0.45, 0.06);
          break;
        case 'laser':
          tone('sawtooth', 1480, 155, 0.18, 0.45, 0);
          tone('sine', 920, 110, 0.16, 0.4, 0);
          break;
        case 'bell':
          tone('sine', 587.33, 587.33, 0.55, 0.9, 0);
          tone('sine', 1421.3, 1408, 0.36, 0.35, 0);
          break;
        case 'cod':
          noiseBurst(2200, 2.2, 0.04, 1.2, 0);
          tone('triangle', 165, 58, 0.085, 1.1, 0);
          break;
        case 'levelup':
          tone('triangle', 523.25, 523.25, 0.09, 0.7, 0);
          tone('triangle', 659.25, 659.25, 0.09, 0.75, 0.06);
          tone('triangle', 783.99, 783.99, 0.11, 0.8, 0.12);
          tone('sine', 1046.5, 1046.5, 0.24, 0.85, 0.18);
          break;
        case 'retro8bit':
          tone('square', 523.25, 659.25, 0.07, 0.4, 0);
          tone('square', 783.99, 1046.5, 0.14, 0.42, 0.075);
          break;
        case 'bass':
          tone('sine', 160, 38, 0.28, 1.35, 0);
          tone('triangle', 110, 48, 0.18, 0.65, 0);
          break;
        case 'katana':
          noiseBurst(1600, 0.9, 0.16, 1.1, 0);
          tone('sine', 2450, 1280, 0.18, 0.55, 0.015);
          break;
        case 'bubblepop':
          tone('sine', 330, 1080, 0.085, 0.95, 0);
          tone('sine', 1320, 1760, 0.07, 0.4, 0.055);
          break;
        default:
          tone('sine', 587.33, 880, 0.32, 1);
          break;
      }
    } catch (_) {}
  }

