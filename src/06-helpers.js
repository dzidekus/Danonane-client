  /* Helpers */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // Run non-urgent startup work once the browser is idle so it doesn't compete with the game loading.
  const whenIdle = (fn, timeout = 3000) => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => fn(), { timeout });
    else setTimeout(fn, 1500);
  };
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtTime = (sec) => {
    if (isNaN(sec) || sec < 0) return '00:00';
    return pad2(Math.floor(sec / 60)) + ':' + pad2(Math.floor(sec % 60));
  };
  const fmtShortDuration = (ms) => {
    const sec = Math.max(0, Math.floor((ms || 0) / 1000));
    return Math.floor(sec / 60) + ':' + pad2(sec % 60);
  };
  const fmtBytes = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const replayBytes = (rec) => {
    let n = 0;
    for (const p of rec.packets || []) n += p.d ? p.d.byteLength || p.d.length || 0 : 0;
    return n;
  };
  const totalReplayBytes = () => replay.list.reduce((a, r) => a + replayBytes(r), 0);
  const SORT_OPTIONS = [
    ['newest', 'Newest'],
    ['oldest', 'Oldest'],
    ['longest', 'Longest'],
    ['kills', 'Most kills'],
  ];
  const keyName = (code) =>
    code
      .replace(/^Key/, '')
      .replace(/^Digit/, '')
      .replace(/^(Shift|Control|Alt)(Left|Right)$/, '$2 $1')
      .replace(/([a-z])([A-Z])/g, '$1 $2');

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }

  function isVisibleEl(el) {
    if (!el || !el.isConnected) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function uint8ToBase64(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUint8(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function normalizePacketBytes(raw) {
    if (raw instanceof Uint8Array) return raw;
    if (raw instanceof ArrayBuffer) return new Uint8Array(raw);
    if (ArrayBuffer.isView(raw)) return new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
    if (Array.isArray(raw)) return new Uint8Array(raw);
    if (typeof raw === 'string') {
      try { return base64ToUint8(raw); } catch (_) {}
    }
    if (raw && typeof raw === 'object') {
      const keys = Object.keys(raw);
      const len = keys.length;
      const out = new Uint8Array(len);
      for (let i = 0; i < len; i++) out[i] = raw[i] & 255;
      return out;
    }
    return new Uint8Array(0);
  }

