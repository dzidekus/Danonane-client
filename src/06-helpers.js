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

  // Line icons for buttons, drawn in the text colour (emoji look different on every computer).
  const ICONS = {
    play: 'M7 5l12 7-12 7z', pause: 'M8 5v14M16 5v14', prev: 'M18 6l-9 6 9 6zM6 6v12', next: 'M6 6l9 6-9 6zM18 6v12',
    loop: 'M17 3l3 3-3 3M4 12V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 12v3a3 3 0 0 1-3 3H4', video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3z',
    plus: 'M12 5v14M5 12h14', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', edit: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', share: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', paste: 'M12 4v11M8 11l4 4 4-4M5 17v3h14v-3',
    save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', folder: 'M3 6h6l2 2h10v11H3z', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6', list: 'M4 6h11M4 12h11M4 18h7M18 14v7M14.5 17.5h7',
  };

  function setLabel(el, name, text) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'ico ico-' + name + (text ? ' lead' : ''));
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', ICONS[name]);
    svg.append(path);
    el.replaceChildren(svg);
    if (text) el.append(document.createTextNode(text));
    return el;
  }

  // Fills a slider's track up to its thumb (the Midnight look).
  function paintRange(input) {
    const min = Number(input.min) || 0;
    const max = input.max === '' ? 100 : Number(input.max);
    const fill = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--fill', fill + '%');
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

  /* Random username */
  const NAME_FIRST = ['Silent', 'Rapid', 'Lucky', 'Frozen', 'Shadow', 'Neon', 'Turbo', 'Sneaky', 'Cosmic', 'Mighty', 'Crimson', 'Electric', 'Sleepy', 'Golden', 'Rogue', 'Pixel', 'Iron', 'Wild', 'Ghost', 'Solar'];
  const NAME_SECOND = ['Fox', 'Wolf', 'Panda', 'Falcon', 'Tiger', 'Otter', 'Raven', 'Shark', 'Viper', 'Badger', 'Lynx', 'Yeti', 'Comet', 'Ninja', 'Pilot', 'Wizard', 'Rhino', 'Gecko', 'Moose', 'Penguin'];
  const NAME_MAX = 16; // survev.io's limit

  function randomUsername(previous) {
    const below = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
    const name = NAME_FIRST[below(NAME_FIRST.length)] + NAME_SECOND[below(NAME_SECOND.length)];
    const full = (name + (10 + below(90))).slice(0, NAME_MAX);
    return full === previous ? randomUsername(previous) : full;
  }

  // One of the player's own names, not the same one twice in a row. Empty list gives ''.
  function pickUsername(list, previous) {
    const others = list.filter((name) => name !== previous);
    const from = others.length ? others : list;
    return from.length ? from[crypto.getRandomValues(new Uint32Array(1))[0] % from.length] : '';
  }

  // Adds the typed names (commas separate several) to the list, without repeats.
  function addUsernames(list, typed) {
    const next = [...list];
    for (const part of typed.split(',')) {
      const name = part.trim().slice(0, NAME_MAX);
      if (name && !next.includes(name) && next.length < 50) next.push(name);
    }
    return next;
  }

  // In a team, survev.io keeps its own copy of your name. Do what a player does: click your own
  // name, type the new one and press the tick.
  function renameInTeam(name) {
    const list = document.querySelector('#team-menu-member-list');
    if (!list) return false;
    list.querySelector('.name-self')?.click(); // swaps your name for a text box
    const box = list.querySelector('.name-self-input');
    if (!box) return false;
    box.value = name;
    list.querySelector('.icon-submit-name-change')?.click();
    return true;
  }

  // Puts the name in the game's own name boxes, and fires the events the game saves it on.
  // Returns false when there is no name box on the page.
  function applyUsername(name) {
    const boxes = document.querySelectorAll('#player-name-input-solo, #player-name-input-team');
    for (const box of boxes) {
      box.value = name;
      for (const type of ['input', 'change', 'keyup', 'blur']) box.dispatchEvent(new Event(type, { bubbles: true }));
    }
    try {
      const config = JSON.parse(localStorage.getItem('surviv_config') || '{}');
      config.playerName = name;
      localStorage.setItem('surviv_config', JSON.stringify(config));
    } catch (_) {}
    const inTeam = renameInTeam(name); // last, so the team gets it after the start-screen box has saved
    return inTeam || boxes.length > 0;
  }
