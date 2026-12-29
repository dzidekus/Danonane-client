  /* Diagnostics & Logging */
  // Every log line is a structured entry so the Debug tab can filter, search and export it.
  //   src 'client'  - this script's own messages
  //   src 'console' - what the game page itself prints to the browser console (kept in memory only)
  //   src 'error'   - uncaught errors, unhandled promises and failed resource loads
  const DEBUG_LEVELS = ['info', 'warn', 'error', 'debug'];
  const DEBUG_SOURCES = [['all', 'All sources'], ['client', 'Client'], ['console', 'Game console'], ['error', 'Errors']];
  const DEBUG_MAX_ENTRIES = 600;   // kept in memory
  const DEBUG_RENDER_MAX = 400;    // drawn at once, so a long session never slows the menu down
  const debugEntries = [];
  const debugStats = { total: 0, info: 0, warn: 0, error: 0, debug: 0, suppressed: 0, startedAt: Date.now() };
  const debugView = { levels: { info: true, warn: true, error: true, debug: true }, src: 'all', query: '', paused: false, follow: true };
  const ui = {};
  let debugSeq = 0;
  let debugRenderTimer = 0;

  const debugP2 = (n) => String(n).padStart(2, '0');
  function debugTime(t) {
    const d = new Date(t);
    return `${debugP2(d.getHours())}:${debugP2(d.getMinutes())}:${debugP2(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, '0')}`;
  }
  // Query strings can carry room codes or tokens, so they are dropped from anything that leaves the menu.
  const stripUrlQuery = (text) => String(text).replace(/(\b(?:wss?|https?|blob):\/\/[^\s?]+)\?\S*/g, '$1');
  function formatDebugEntry(e) {
    return `[${debugTime(e.t)}] [${e.level.toUpperCase()}] [${e.src}] ${e.msg}`;
  }
  function addDebugLog(msg, level = 'info', src = 'client') {
    const lv = DEBUG_LEVELS.includes(level) ? level : 'info';
    debugEntries.push({ id: ++debugSeq, t: Date.now(), level: lv, src, msg: String(msg) });
    debugStats.total++;
    debugStats[lv]++;
    if (debugEntries.length > DEBUG_MAX_ENTRIES) debugEntries.shift();
    scheduleDebugRender();
  }
  function debugEntryVisible(e) {
    if (!debugView.levels[e.level]) return false;
    if (debugView.src !== 'all' && e.src !== debugView.src) return false;
    return !debugView.query || `${e.src} ${e.level} ${e.msg}`.toLowerCase().includes(debugView.query);
  }
  const getVisibleDebugEntries = () => debugEntries.filter(debugEntryVisible);
  // Lines this script wrote plus real errors. Game console output is left out because it can hold private details.
  const getShareableDebugText = () => debugEntries.filter((e) => e.src !== 'console').slice(-100).map((e) => stripUrlQuery(formatDebugEntry(e))).join('\n');

  function scheduleDebugRender() {
    if (debugRenderTimer || !ui.debugLogEl || debugView.paused) return;
    debugRenderTimer = setTimeout(() => { debugRenderTimer = 0; renderDebugLog(); }, 120);
  }
  function renderDebugLog() {
    const el = ui.debugLogEl;
    if (!el) return;
    const list = getVisibleDebugEntries();
    const frag = document.createDocumentFragment();
    if (!list.length) {
      const row = document.createElement('div');
      row.className = 'log-line debug';
      row.textContent = debugEntries.length ? 'No log lines match the current filters.' : 'Waiting for log entries…';
      frag.appendChild(row);
    }
    for (const e of list.slice(-DEBUG_RENDER_MAX)) {
      const row = document.createElement('div');
      row.className = `log-line ${e.level} src-${e.src}`;
      const time = document.createElement('span');
      time.className = 'log-time';
      time.textContent = debugTime(e.t);
      const src = document.createElement('span');
      src.className = 'log-src';
      src.textContent = e.src === 'console' ? 'PAGE' : e.src === 'error' ? 'ERR' : 'CLIENT';
      const body = document.createElement('span');
      body.className = 'log-msg';
      body.textContent = e.msg;
      row.append(time, src, body);
      frag.appendChild(row);
    }
    // Keep the reader's place when they have scrolled up (not following the newest line).
    const prevTop = el.scrollTop;
    el.replaceChildren(frag);
    el.scrollTop = debugView.follow ? el.scrollHeight : prevTop;
    if (ui.debugCountEl) {
      ui.debugCountEl.textContent = `${list.length} of ${debugEntries.length} lines · ${debugStats.warn} warnings · ${debugStats.error} errors this session`
        + (debugStats.suppressed ? ` · ${debugStats.suppressed} flooded lines skipped` : '');
    }
  }
  function clearDebugLogs() {
    debugEntries.length = 0;
    renderDebugLog();
  }

  /* Live game console capture (in memory only; never saved or sent anywhere) */
  const consoleFlood = { windowStart: 0, count: 0 };
  // Lets lines through at a sane rate so a game that spams the console can't fill the buffer or slow the page down.
  function allowConsoleLine() {
    const now = Date.now();
    if (now - consoleFlood.windowStart > 1000) { consoleFlood.windowStart = now; consoleFlood.count = 0; }
    if (consoleFlood.count >= 40) { debugStats.suppressed++; return false; }
    consoleFlood.count++;
    return true;
  }
  function describeConsoleArg(a) {
    try {
      if (typeof a === 'string') return a;
      if (a instanceof Error) return a.stack ? a.stack.split('\n').slice(0, 3).join(' | ') : `${a.name}: ${a.message}`;
      if (a === null || a === undefined || (typeof a !== 'object' && typeof a !== 'function')) return String(a);
      if (typeof a === 'function') return `[function ${a.name || 'anonymous'}]`;
      if (Array.isArray(a)) return `[Array(${a.length})]`;
      if (a.nodeType === 1) return `<${String(a.tagName).toLowerCase()}${a.id ? '#' + a.id : ''}>`;
      // Plain objects: show a few primitive values without running any getters.
      const keys = Object.keys(a);
      const parts = keys.slice(0, 6).map((k) => {
        const v = Object.getOwnPropertyDescriptor(a, k)?.value;
        return typeof v === 'object' || typeof v === 'function' ? `${k}: …` : `${k}: ${String(v).slice(0, 40)}`;
      });
      return `{${parts.join(', ')}${keys.length > 6 ? ', …' : ''}}`;
    } catch (_) {
      return '[unreadable]';
    }
  }
  function captureConsoleLine(level, args) {
    if (!allowConsoleLine()) return;
    let list = Array.from(args);
    // console.log('%cstyled', 'css'): drop the %c markers and the CSS strings that follow them.
    if (typeof list[0] === 'string' && list[0].includes('%c')) {
      const n = (list[0].match(/%c/g) || []).length;
      list = [list[0].replace(/%c/g, ''), ...list.slice(1 + n)];
    }
    const msg = list.map(describeConsoleArg).join(' ').trim();
    if (!msg) return;
    addDebugLog(msg.length > 600 ? msg.slice(0, 600) + '…' : msg, level, 'console');
  }
  (function installConsoleCapture() {
    const levels = { log: 'info', info: 'info', debug: 'debug', warn: 'warn', error: 'error' };
    for (const [method, level] of Object.entries(levels)) {
      const original = console[method];
      if (typeof original !== 'function') continue;
      console[method] = function (...args) {
        try { if (S.debug.captureConsole) captureConsoleLine(level, args); } catch (_) {}
        return original.apply(this, args);
      };
    }
  })();

  window.addEventListener('error', (e) => {
    if (e.target && e.target !== window && (e.target.src || e.target.href)) {
      // A failed <img>/<script>/<video> load (these errors don't bubble, so this listener captures).
      if (allowConsoleLine()) addDebugLog(`Failed to load <${String(e.target.tagName).toLowerCase()}>: ${stripUrlQuery(e.target.currentSrc || e.target.src || e.target.href)}`, 'warn', 'error');
      return;
    }
    addDebugLog(`Uncaught Error: ${e.message} at ${stripUrlQuery(e.filename)}:${e.lineno}`, 'error', 'error');
  }, true);
  window.addEventListener('unhandledrejection', (e) => {
    addDebugLog(`Unhandled Promise: ${e.reason}`, 'error', 'error');
  });

