  /* Custom-Only Emote SFX v2.3.1 (Per-Emote Search + Fixed Wheel + MQTT) */
  const CUSTOM_EMOTE_AUDIO_PREFIX = 'emote_slot_';
  const CUSTOM_EMOTE_KEY_PREFIX = 'emote_key:';
  const EMOTE_CATALOG_KEY = 'danonane.emoteCatalog.v1';
  const EMOTE_SLOT_COUNT = 6;
  const EMOTE_MAX_LOCAL_BYTES = 3 * 1024 * 1024;
  const EMOTE_MAX_SYNC_BYTES = 180 * 1024;
  const EMOTE_CHUNK_CHARS = 16000;
  const EMOTE_MAX_REMOTE_CACHE = 28;
  const EMOTE_MIME_RE = /^audio\/(mpeg|mp3|wav|x-wav|wave|ogg|webm|mp4|aac|x-m4a|flac)$/i;
  const EMOTE_TOPIC_PREFIX = 'danonane/emote/v2/';
  const EMOTE_MSG_TYPE = 13;                    // survev MsgType.Emote (client -> server)
  const EMOTE_IDMAP_KEY = 'danonane.emoteIdMap.v1';
  const EMOTE_SYNC_TARGET_BYTES = 172 * 1024;   // compressed sync copy must fit below EMOTE_MAX_SYNC_BYTES
  const EMOTE_SLOT_META = [
    { short: '↑', dir: 'top',    name: 'Wheel Top',    hk: 'Alt+1' },
    { short: '→', dir: 'right',  name: 'Wheel Right',  hk: 'Alt+2' },
    { short: '↓', dir: 'bottom', name: 'Wheel Bottom', hk: 'Alt+3' },
    { short: '←', dir: 'left',   name: 'Wheel Left',   hk: 'Alt+4' },
    { short: '5', dir: '',       name: 'Quick Slot 5', hk: 'Alt+5' },
    { short: '6', dir: '',       name: 'Quick Slot 6', hk: 'Alt+6' },
  ];
  const DIR_TO_SLOT = { top: 0, right: 1, bottom: 2, left: 3 };

  // Built-in emote id table, generated from the open-source survev game definitions (survev/survev @ 740d7bf).
  // The game sends every emote as a numeric id (its position in the game's object list), so with this table
  // the client knows which emote was used straight from the packet: no scanning or "link wheel" step needed.
  // One row per emote: id|icon key|name|icon file ('' when the emote has no unique icon).
  const BUILTIN_EMOTE_TABLE = `109|emote-medical-healthkit|Medical Healthkit|emote-medical-healthkit
110|ammo-box|Ammo Box|ammo-box
111|ammo-9mm|Ammo 9mm|ammo-9mm
112|ammo-12gauge|Ammo 12gauge|ammo-12gauge
113|ammo-762mm|Ammo 762mm|ammo-762mm
114|ammo-556mm|Ammo 556mm|ammo-556mm
115|ammo-50ae|Ammo 50ae|ammo-50ae
116|ammo-308sub|Ammo 308sub|ammo-308sub
117|ammo-flare|Ammo Flare|ammo-flare
118|ammo-45acp|Ammo 45acp|ammo-45acp
119|loot|Loot|
120|trick-nothing|Trick Nothing|
121|trick-size|Trick Size|
122|trick-m9|Trick M9|
123|trick-chatty|Trick Chatty|
124|trick-drain|Trick Drain|
125|treat-9mm|Treat 9mm|
126|treat-12g|Treat 12g|
127|treat-556|Treat 556|
128|treat-762|Treat 762|
129|treat-super|Treat Super|
130|bugle-inspiration-red|Bugle Inspiration Red|bugle-inspiration-red
131|bugle-final-red|Bugle Final Red|bugle-final-red
132|bugle-inspiration-blue|Bugle Inspiration Blue|bugle-inspiration-blue
133|bugle-final-blue|Bugle Final Blue|bugle-final-blue
134|thumbs-up|Thumbs Up|thumbs-up
135|face-sad|Sad Face|face-sad
136|face-happy|Happy Face|face-happy
137|face-boffy|Boffy|face-boffy
138|face-sadboffy|Sad Boffy|face-sadboffy
139|surviv|Surviv Logo|surviv
140|gg|GG|gg
141|question|Question Mark|question
142|tombstone|Tombstone|tombstone
143|face-joy|Joyful Face|face-joy
144|face-sob|Sobbing Face|face-sob
145|face-thinking|Thonk|face-thinking
146|flag-united-states-of-america|Flag United States|flag-united-states-of-america
147|flag-thailand|Flag Thailand|flag-thailand
148|flag-germany|Flag Germany|flag-germany
149|flag-france|Flag France|flag-france
150|flag-south-korea|Flag South Korea|flag-south-korea
151|flag-brazil|Flag Brazil|flag-brazil
152|flag-canada|Flag Canada|flag-canada
153|flag-spain|Flag Spain|flag-spain
154|flag-russia|Flag Russia|flag-russia
155|flag-mexico|Flag Mexico|flag-mexico
156|flag-republic-of-poland|Flag Poland|flag-republic-of-poland
157|flag-united-kingdom|Flag United Kingdom|flag-united-kingdom
158|flag-colombia|Flag Colombia|flag-colombia
159|flag-ukraine|Flag Ukraine|flag-ukraine
160|flag-turkey|Flag Turkey|flag-turkey
161|flag-philippines|Flag Philippines|flag-philippines
162|flag-czech-republic|Flag Czechia|flag-czech-republic
163|flag-peru|Flag Peru|flag-peru
164|flag-austria|Flag Austria|flag-austria
165|flag-argentina|Flag Argentina|flag-argentina
166|flag-japan|Flag Japan|flag-japan
167|flag-venezuela|Flag Venezuela|flag-venezuela
168|flag-vietnam|Flag Vietnam|flag-vietnam
169|flag-switzerland|Flag Switzerland|flag-switzerland
170|flag-netherlands|Flag Netherlands|flag-netherlands
171|flag-china|Flag China|flag-china
172|flag-taiwan|Flag Taiwan|flag-taiwan
173|flag-chile|Flag Chile|flag-chile
174|flag-australia|Flag Australia|flag-australia
175|flag-denmark|Flag Denmark|flag-denmark
176|flag-italy|Flag Italy|flag-italy
177|flag-sweden|Flag Sweden|flag-sweden
178|flag-ecuador|Flag Ecuador|flag-ecuador
179|flag-slovakia|Flag Slovakia|flag-slovakia
180|flag-hungary|Flag Hungary|flag-hungary
181|flag-romania|Flag Romania|flag-romania
182|flag-hong-kong|Flag Hong Kong|flag-hong-kong
183|flag-indonesia|Flag Indonesia|flag-indonesia
184|flag-finland|Flag Finland|flag-finland
185|flag-norway|Flag Norway|flag-norway
186|flag-bosnia-and-herzegovina|Flag Bosnia|flag-bosnia-and-herzegovina
187|flag-libya|Flag Libya|flag-libya
188|heart|Heart|heart
189|sleepy|Zzz|sleepy
190|flex|Flex|flex
191|face-angry|Angry Face|face-angry
192|face-upsidedown|Upside Down Face|face-upsidedown
193|teabag|Teabag|teabag
194|face-alien|Alien Face|face-alien
195|flag-belarus|Flag Belarus|flag-belarus
196|flag-belgium|Flag Belgium|flag-belgium
197|flag-kazakhstan|Flag Kazakhstan|flag-kazakhstan
198|egg|Egg|egg
199|police|Police Insignia|police
200|face-dab|Dab Face|face-dab
201|flag-malaysia|Flag Malaysia|flag-malaysia
202|flag-new-zealand|Flag New Zealand|flag-new-zealand
203|logo-surviv|PARMA|logo-surviv
204|logo-egg|The Egg|logo-egg
205|logo-swine|The Swine|logo-swine
206|logo-hydra|The Hydra|logo-hydra
207|logo-storm|The Storm|logo-storm
208|flag-honduras|Flag Honduras|flag-honduras
209|logo-caduceus|The Caduceus|logo-caduceus
210|face-imp|Imp Face|face-imp
211|face-monocle|Monocole Face|face-monocle
212|face-sunglass|Sunglasses Face|face-sunglass
213|face-headshot|Headshot!|face-headshot
214|potato|Potato|potato
215|tomato|Tomato|tomato
216|cake|Cake|cake
217|leek|Leek|leek
218|eggplant|Eggplant|eggplant
219|baguette|Baguette|baguette
220|chick|Chick|chick
221|flag-bolivia|Flag Bolivia|flag-bolivia
222|flag-croatia|Flag Croatia|flag-croatia
223|flag-india|Flag India|flag-india
224|flag-georgia|Flag Georgia|flag-georgia
225|flag-greece|Flag Greece|flag-greece
226|flag-guatemala|Flag Guatemala|flag-guatemala
227|flag-portugal|Flag Portugal|flag-portugal
228|flag-serbia|Flag Serbia|flag-serbia
229|flag-singapore|Flag Singapore|flag-singapore
230|flag-trinidad-and-tobago|Flag Trinidad and Tobago|flag-trinidad-and-tobago
231|flag-uruguay|Flag Uruguay|flag-uruguay
232|logo-conch|The Conch|logo-conch
233|pineapple|Pineapple|pineapple
234|coconut|Coconut|coconut
235|crab|Crab|crab
236|whale|Whale|whale
237|logo-meteor|The Meteor|logo-meteor
238|salt|Salt Shaker|salt
239|face-disappoint|Disappointed Face|face-disappoint
240|logo-crossing|The Crossing|logo-crossing
241|fish|Fish|fish
242|campfire|Campfire|campfire
243|chicken-dinner|Chicken Dinner|chicken-dinner
244|cattle|Cattle Skull|cattle
245|ice-cream|Ice Cream|ice-cream
246|cupcake|Cupcake|cupcake
247|donut|Donut|donut
248|logo-hatchet|The Hatchet|logo-hatchet
249|acorn|Acorn|acorn
250|leaf|Leaf|leaf
251|trunk|Tree Trunk|trunk
252|forest|Forest|forest
253|pumpkin|Pumpkin|pumpkin
254|candy-corn|Candy Corn|candy-corn
255|pilgrim-hat|Pilgrim|pilgrim-hat
256|turkey-animal|Turkey|turkey-animal
257|face-heart|Heart Face|face-heart
258|logo-chrysanthemum|The Chrysanthemum|logo-chrysanthemum
259|santa-hat|Santa Hat|santa-hat
260|snowman|Snowman|snowman
261|snowflake|Snowflake|snowflake
262|flag-morocco|Flag Morocco|flag-morocco
263|flag-estonia|Flag Estonia|flag-estonia
264|flag-algeria|Flag Algeria|flag-algeria
265|flag-egypt|Flag Egypt|flag-egypt
266|flag-azerbaijan|Flag Azerbaijan|flag-azerbaijan
267|flag-albania|Flag Albania|flag-albania
268|flag-lithuania|Flag Lithuania|flag-lithuania
269|flag-latvia|Flag Latvia|flag-latvia
270|flag-united-arab-emirates|Flag United Arab Emirates|flag-united-arab-emirates
271|flag-dominican-republic|Flag Dominican Republic|flag-dominican-republic
272|flag-palestine|Flag Palestine|flag-palestine
273|flag-iran|Flag Iran|flag-iran
274|flag-lebanon|Flag Lebanon|flag-lebanon
275|flag-yemen|Flag Yemen|flag-yemen
276|flag-transgender|Flag Transgender|flag-transgender
277|flag-pride|Flag Pride|flag-pride
278|flag-lesbian|Flag Lesbian|flag-lesbian
279|flag-gay|Flag Gay|flag-gay
280|flag-asexual|Flag Asexual|flag-asexual
281|flag-nonbinary|Flag Non-Binary|flag-nonbinary
282|flag-bisexual|Flag Bisexual|flag-bisexual
283|logo-cloud|The Cloud|logo-cloud
284|ghost-base|Ghost|ghost-base
285|face-bandaged|Bandaged Face|face-bandaged
286|face-picasso|Picasso Face|face-picasso
287|face-poo|Poo Face|face-poo
288|ok|Ok|ok
289|rainbow|Rainbow|rainbow
290|logo-twins|The Twins|logo-twins
291|antisocial|Antisocial|antisocial
292|timeout|Timeout!|timeout
293|face-traumatized|Traumatized Face|face-traumatized
294|bruh|b r u h|bruh
295|face-flattered|Flattered Face|face-flattered
296|face-salute|Saluting Face|face-salute
297|face-screaming|Screaming Face|face-screaming`;
  const builtinEmoteById = new Map();   // id -> { id, key, name, imgUrl }
  const builtinEmoteKeys = new Set();
  for (const line of BUILTIN_EMOTE_TABLE.split('\n')) {
    const [idStr, key, name, icon] = line.split('|');
    const id = Number(idStr);
    if (!Number.isInteger(id) || !key) continue;
    builtinEmoteById.set(id, { id, key, name, imgUrl: icon ? `/img/emotes/${icon}.svg` : '' });
    builtinEmoteKeys.add(key);
  }

  // Starter catalog of classic survev.io / surviv.io emotes (auto-scanner adds exact DOM keys + real icons!)
  const STARTER_EMOTE_CATALOG = [
    ['face-happy', 'Happy Face'], ['face-sad', 'Sad Face'], ['face-angry', 'Angry Face'],
    ['face-sunglasses', 'Sunglasses / Cool'], ['face-joy', 'Joy / Laugh'], ['face-sob', 'Sob / Crying'],
    ['face-thinking', 'Thinking'], ['face-upsidedown', 'Upside Down'], ['face-awe', 'Awe / Wow'],
    ['face-flushed', 'Flushed'], ['face-disappointed', 'Disappointed'], ['face-ghost', 'Ghost'],
    ['face-poo', 'Poo Face'], ['face-bandaged', 'Bandaged Face'], ['face-monocle', 'Monocle'],
    ['face-sleepy', 'Sleepy'], ['face-wink', 'Wink'], ['face-smile', 'Smile'],
    ['face-smirk', 'Smirk'], ['face-skull', 'Skull'], ['face-cowboy', 'Cowboy'],
    ['face-devil', 'Devil'], ['face-angel', 'Angel'], ['face-nerd', 'Nerd'],
    ['thumbs-up', 'Thumbs Up'], ['thumbs-down', 'Thumbs Down'], ['ok', 'OK Sign'],
    ['question', 'Question Mark'], ['exclamation', 'Exclamation'], ['tombstone', 'Tombstone'],
    ['skull', 'Skull & Crossbones'], ['heart', 'Heart'], ['surviv', 'Surviv Logo'],
    ['chicken', 'Chicken'], ['crown', 'Crown'], ['fire', 'Fire'], ['dab', 'Dab'],
    ['gg', 'GG'], ['pan', 'Pan'], ['potato', 'Potato'], ['egg', 'Egg'],
    ['salt', 'Salt'], ['wave', 'Wave'], ['eyes', 'Eyes'], ['clown', 'Clown'],
    ['flag-poland', 'Flag: Poland'], ['flag-usa', 'Flag: USA'], ['flag-china', 'Flag: China'],
    ['flag-germany', 'Flag: Germany'], ['flag-france', 'Flag: France'], ['flag-uk', 'Flag: UK'],
    ['flag-russia', 'Flag: Russia'], ['flag-brazil', 'Flag: Brazil'], ['flag-japan', 'Flag: Japan'],
    ['flag-korea', 'Flag: Korea'], ['flag-canada', 'Flag: Canada'], ['flag-mexico', 'Flag: Mexico'],
    ['flag-spain', 'Flag: Spain'], ['flag-italy', 'Flag: Italy'], ['flag-ukraine', 'Flag: Ukraine'],
  ].map(([key, name]) => ({ key, name, imgUrl: '' }));

  const emoteSlots = new Array(EMOTE_SLOT_COUNT).fill(null);
  const emoteByKey = new Map();       // emoteKey -> { key, hash, name, label, mime, size, objectUrl, synced, b64 }
  const emoteCatalog = new Map();     // emoteKey -> { key, name, imgUrl }
  const emoteRemoteCache = new Map(); // hash -> { objectUrl, mime, name, ts }
  const emoteIncomingChunks = new Map();
  const emotePendingPlay = new Map();
  const emoteRequested = new Map();
  const emoteSentAudioAt = new Map();

  for (const e of STARTER_EMOTE_CATALOG) emoteCatalog.set(e.key, { ...e });
  for (const e of builtinEmoteById.values()) emoteCatalog.set(e.key, { key: e.key, name: e.name, imgUrl: e.imgUrl });
  try {
    const savedCat = JSON.parse(localStorage.getItem(EMOTE_CATALOG_KEY) || '[]');
    if (Array.isArray(savedCat)) {
      for (const e of savedCat) {
        if (e && typeof e.key === 'string' && e.key) {
          const k = e.key.toLowerCase();
          const prev = emoteCatalog.get(k);
          emoteCatalog.set(k, { key: k, name: String(e.name || prev?.name || k), imgUrl: String(e.imgUrl || prev?.imgUrl || '') });
        }
      }
    }
  } catch (_) {}

  const emoteNet = {
    id: 'em_' + Math.random().toString(36).slice(2, 10),
    ws: null,
    status: 'offline',
    brokerIdx: 0,
    rxBuf: new Uint8Array(0),
    pktId: 1,
    pingTimer: 0,
    topic: '',
    extraTopics: [],
    topics: new Set(),
    seenPlayIds: new Map(),
    lastSentAt: 0,
    lastWheelFireAt: 0,
    lastFrom: new Map(),
    hooksInstalled: false,
    loaded: false,
    loadoutEl: null,
    loadoutSig: '',
    search: '',
    filter: 'all', // 'all' | 'set' | 'unset'
    wheelObserver: null,
    observedWheel: null,
    wheelOpen: false,
    lastHoverDir: '',
    lastHoverKey: '',
    lastHoverName: '',
    lastHoverImg: '',
    lastHoverAt: 0,
    mx: 0,
    my: 0,
    // v2.3.3
    seenOutTypes: new Set(),
    netSeen: false,
    idToKey: new Map(),
    domTimer: 0,
    lastGestureKey: '',
    lastGestureDir: '',
    lastGestureAt: 0,
    rmbDownX: 0,
    rmbDownY: 0,
    rmbDownAt: 0,
    rmbUpX: 0,
    rmbUpY: 0,
    rmbUpAt: 0,
    outbox: [],
    announced: new Set(),
    nextConnectAt: 0,
    failStreak: 0,
    blockedAudio: null,
    gestureBound: false,
    toldIds: new Set(),
    linkQueue: [],
    snapKey: '',
    snapAt: 0,
    snapDebug: '',
    snapGeo: '',
    lastDownBtn: -1,
    lastDownAt: 0,
    lastSnapMoveAt: 0,
    // Packet statistics (shown in the Debug tab) and ping separation
    outTotal: 0,
    outCounts: new Map(),
    emoteCount: 0,
    lastEmoteAt: 0,
    pingCount: 0,
    lastPingAt: 0,
    toldUnknown: false,
    // Built-in id table health: wheel readings that agree / disagree with it
    tableMatches: 0,
    tableMismatches: 0,
    tableLoggedBad: false,
  };
  try {
    const savedMap = JSON.parse(localStorage.getItem(EMOTE_IDMAP_KEY) || '[]');
    if (Array.isArray(savedMap)) for (const [id, key] of savedMap) if (Number.isInteger(id) && typeof key === 'string' && key) emoteNet.idToKey.set(id, key);
  } catch (_) {}
  function persistEmoteIdMap() {
    try { localStorage.setItem(EMOTE_IDMAP_KEY, JSON.stringify([...emoteNet.idToKey.entries()].slice(-300))); } catch (_) {}
  }

  let saveCatTimer = 0;
  function persistEmoteCatalog() {
    clearTimeout(saveCatTimer);
    saveCatTimer = setTimeout(() => {
      try {
        const arr = [...emoteCatalog.values()].filter((e) => !builtinEmoteKeys.has(e.key)).slice(0, 260);
        localStorage.setItem(EMOTE_CATALOG_KEY, JSON.stringify(arr));
      } catch (_) {}
    }, 350);
  }

  function normEmoteKey(k) {
    return String(k || '').toLowerCase().replace(/^(emote[_-]|img[_-])/i, '').replace(/[^a-z0-9]/g, '');
  }

  function emoteSimpleHash(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36);
  }

  function emoteHashBytes(u8) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < u8.length; i++) { h ^= u8[i]; h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36) + '_' + u8.length.toString(36);
  }

  function emoteCleanLabel(raw) {
    return String(raw || 'sound').replace(/\.[^.]+$/, '').replace(/[^\w\s.\-!?]/g, '').trim().slice(0, 22) || 'sound';
  }

  function prettifyEmoteKey(k) {
    return String(k || '')
      .replace(/^(emote[_-]|img[_-])/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b\w/g, (ch) => ch.toUpperCase()) || String(k || 'Emote');
  }

  function recordEmoteInCatalog(info) {
    if (!info || !info.key) return;
    const k = String(info.key).toLowerCase().slice(0, 48);
    if (!k || /^(top|right|bottom|left|middle|close|lock|blank|win|death)$/i.test(k)) return;
    const prev = emoteCatalog.get(k);
    const nextName = info.name && info.name !== k ? info.name : (prev?.name || prettifyEmoteKey(k));
    const nextImg = info.imgUrl || prev?.imgUrl || '';
    if (!prev || (nextImg && !prev.imgUrl) || (nextName && prev.name === prettifyEmoteKey(k) && nextName !== prev.name)) {
      emoteCatalog.set(k, { key: k, name: nextName, imgUrl: nextImg });
      persistEmoteCatalog();
    }
  }

  function extractEmoteFromEl(el) {
    if (!el) return null;
    if (isPingWheelEl(el)) return null; // ping wheel icons are not emotes
    const ds = el.dataset || {};
    const attrKey = ds.emote || ds.type || ds.id || ds.name || '';
    const imgEl = (el.matches?.('.ui-emote-image, .customize-item-image, .customize-list-item-image, img') ? el : el.querySelector?.('.ui-emote-image, .customize-item-image, .customize-list-item-image, img')) || el;
    let rawUrl = '';
    if (imgEl.tagName === 'IMG') {
      rawUrl = imgEl.currentSrc || imgEl.getAttribute('src') || '';
    } else {
      const bg = imgEl.style?.backgroundImage || getComputedStyle(imgEl).backgroundImage || '';
      const m = bg.match(/url\(["']?([^"')]+)["']?\)/i);
      if (m) rawUrl = m[1];
    }
    let slug = '';
    if (rawUrl && !rawUrl.startsWith('data:')) {
      const file = rawUrl.split('?')[0].split('#')[0].split('/').pop() || '';
      slug = file.replace(/\.(svg|png|webp|img|jpe?g|gif)$/i, '').toLowerCase();
    }
    if (slug === 'close' || slug === 'lock' || slug === 'blank') return null;
    const rawKey = slug || (attrKey && !/^(top|right|bottom|left|middle|win|death)$/i.test(attrKey) ? String(attrKey).toLowerCase() : '');
    if (!rawKey || /^ping([-_]|$)/.test(rawKey)) return null;
    const titleTxt = el.getAttribute?.('title') || el.getAttribute?.('aria-label') || el.querySelector?.('.customize-list-item-name, .name')?.textContent || '';
    const name = titleTxt.trim() ? titleTxt.trim().slice(0, 36) : prettifyEmoteKey(rawKey);
    return { key: rawKey, name, imgUrl: rawUrl };
  }

  function scanEmoteCatalogFromDOM(silent = true) {
    let added = 0;
    const before = emoteCatalog.size;
    const modal = document.getElementById('modal-customize');
    if (modal && isLoadoutEmotesCategoryOpen(modal)) {
      const items = modal.querySelectorAll('.customize-list-item, #customize-emote-wheel .ui-emote-parent, #customize-emote-autos .ui-emote-parent');
      for (const el of items) {
        const info = extractEmoteFromEl(el);
        if (info) recordEmoteInCatalog(info);
      }
    }
    const wheels = document.querySelectorAll('#ui-emotes, #ui-emote-wheel, .ui-emote-wheel');
    for (const w of wheels) {
      if (!w || w.id === 'ui-consumables' || w.id === 'customize-emote-wheel' || w.id === 'customize-emote-autos') continue;
      for (const p of w.querySelectorAll('.ui-emote-parent')) {
        const info = extractEmoteFromEl(p);
        if (info) recordEmoteInCatalog(info);
      }
    }
    added = emoteCatalog.size - before;
    if (!silent) toast(added > 0 ? `Found ${added} new emote${added === 1 ? '' : 's'}! (${emoteCatalog.size} total)` : `Catalog synced (${emoteCatalog.size} emotes). Open Loadout → Emotes to scan all!`);
    return added;
  }

  function getSoundForEmoteKey(emoteKey) {
    if (!emoteKey) return null;
    if (emoteByKey.has(emoteKey)) return emoteByKey.get(emoteKey);
    const n = normEmoteKey(emoteKey);
    if (!n) return null;
    for (const [k, v] of emoteByKey.entries()) {
      if (normEmoteKey(k) === n) return v;
    }
    return null;
  }

  function getEmoteSenderName() {
    const clean = (s) => String(s || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 18);
    for (const sel of ['#player-name-input-solo', '#player-name-input-team', '#start-menu .player-name-input', '#team-menu .player-name-input']) {
      const el = document.querySelector(sel);
      if (el && isVisibleEl(el)) {
        const v = clean(el.value);
        if (v) return v;
      }
    }
    const accEl = document.querySelector('#account-player-name, .account-player-name');
    if (accEl) {
      const acc = clean(accEl.textContent);
      if (acc && !/^(log\s*in|sign\s*in|account|guest)$/i.test(acc)) return acc;
    }
    try {
      const cfg = JSON.parse(localStorage.getItem('surviv_config') || '{}');
      const cfgName = clean(cfg?.playerName);
      if (cfgName) return cfgName;
    } catch (_) {}
    for (const sel of ['#player-name-input-solo', '#player-name-input-team']) {
      const v = clean(document.querySelector(sel)?.value);
      if (v) return v;
    }
    return clean(S.chess?.username) || 'Danonane';
  }

  // A short random code; letters and digits that are easy to confuse are left out.
  function newTeamCode() {
    const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    return 'T-' + [...crypto.getRandomValues(new Uint8Array(6))].map((n) => abc[n % abc.length]).join('');
  }

  function getEmoteTopicInfo() {
    if (S.emoteSfx.roomMode === 'match' && net.gameWs && net.gameUrl && !replay.active) {
      let gameId = '';
      let fallbackKey = String(net.gameUrl);
      try {
        const u = new URL(net.gameUrl, location.href);
        gameId = u.searchParams.get('gameId') || net.lastFindGameId || '';
        fallbackKey = u.host + u.pathname + u.search;
      } catch (_) {}
      const seedTopic = net.mapSeedKey ? (EMOTE_TOPIC_PREFIX + 'seed/' + emoteSimpleHash(net.mapSeedKey)) : '';
      const matchTopic = gameId ? (EMOTE_TOPIC_PREFIX + 'match/' + emoteSimpleHash(gameId)) : '';
      const primary = seedTopic || matchTopic || (EMOTE_TOPIC_PREFIX + 'match/' + emoteSimpleHash(fallbackKey));
      const extra = (seedTopic && matchTopic && seedTopic !== matchTopic) ? [matchTopic] : [];
      return { topic: primary, extra, label: 'Match' };
    }
    const code = String(S.emoteSfx.roomCode || 'LOBBY').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'LOBBY';
    return { topic: EMOTE_TOPIC_PREFIX + 'room/' + code, extra: [], label: 'Room: ' + code };
  }

  let activeEmoteAudio = null;
  function playCustomAudioUrl(url, isRetry) {
    if (!url || !S.emoteSfx.enabled || replay.active) return;

    // Emote sounds share one playback channel. A new emote cuts off the
    // previous sound so rapid wheel use never stacks several sounds.
    if (activeEmoteAudio) {
      const previous = activeEmoteAudio;
      activeEmoteAudio = null;
      try { previous.pause(); previous.currentTime = 0; } catch (_) {}
    }

    let a = null;
    try {
      a = new Audio(url);
      activeEmoteAudio = a;
      const clearIfCurrent = () => {
        if (activeEmoteAudio === a) activeEmoteAudio = null;
      };
      a.addEventListener('ended', clearIfCurrent, { once: true });
      a.addEventListener('error', clearIfCurrent, { once: true });
      a.volume = clamp((Number(S.emoteSfx.volume) || 65) / 100, 0.05, 1);
      const p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          clearIfCurrent();
          addDebugLog('Emote audio blocked: ' + ((err && err.message) || err) + (isRetry ? '' : ' (will retry on next click/key)'), 'warn');
          if (!isRetry) emoteNet.blockedAudio = { url, at: Date.now() };
        });
      }
    } catch (err) {
      if (a && activeEmoteAudio === a) activeEmoteAudio = null;
      addDebugLog('Emote audio error: ' + ((err && err.message) || err), 'warn');
    }
  }
  // Browsers block audio that starts without a recent user gesture. Retry the last blocked sound on the next one.
  function bindAudioGestureRetry() {
    if (emoteNet.gestureBound) return;
    emoteNet.gestureBound = true;
    const retry = () => {
      const b = emoteNet.blockedAudio;
      if (!b) return;
      emoteNet.blockedAudio = null;
      if (Date.now() - b.at < 4000) playCustomAudioUrl(b.url, true);
    };
    window.addEventListener('pointerdown', retry, { capture: true, passive: true });
    window.addEventListener('keydown', retry, { capture: true, passive: true });
  }

  function findLocalEmoteByHash(hash) {
    if (!hash) return null;
    for (const v of emoteByKey.values()) {
      if (v && v.hash === hash) return v;
    }
    for (let i = 0; i < EMOTE_SLOT_COUNT; i++) {
      const s = emoteSlots[i];
      if (s && s.hash === hash) return s;
    }
    return null;
  }

  // Build a mono 16-bit WAV (<= EMOTE_SYNC_TARGET_BYTES) from any audio file the browser can decode.
  function encodeWavMono16(samples, sampleRate) {
    const n = samples.length;
    const buf = new ArrayBuffer(44 + n * 2);
    const dv = new DataView(buf);
    const wr = (o, str) => { for (let i = 0; i < str.length; i++) dv.setUint8(o + i, str.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sampleRate, true); dv.setUint32(28, sampleRate * 2, true);
    dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const v = Math.max(-1, Math.min(1, samples[i]));
      dv.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    return new Uint8Array(buf);
  }

  async function makeCompressedSyncBytes(srcBytes) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Ctx || !Off) throw new Error('Web Audio unavailable');
    const ctx = new Ctx();
    let decoded;
    try {
      decoded = await ctx.decodeAudioData(srcBytes.buffer.slice(srcBytes.byteOffset, srcBytes.byteOffset + srcBytes.byteLength));
    } finally {
      try { ctx.close(); } catch (_) {}
    }
    const maxBytes = EMOTE_SYNC_TARGET_BYTES - 44;
    let sr = 8000;
    for (const cand of [22050, 16000, 12000, 8000]) {
      if (decoded.duration * cand * 2 <= maxBytes) { sr = cand; break; }
    }
    const maxSec = maxBytes / (sr * 2);
    const sec = Math.min(decoded.duration, maxSec);
    const frames = Math.max(1, Math.floor(sec * sr));
    const off = new Off(1, frames, sr);
    const src = off.createBufferSource();
    src.buffer = decoded;
    src.connect(off.destination);
    src.start(0);
    const rendered = await off.startRendering();
    const data = rendered.getChannelData(0).slice();
    if (sec < decoded.duration) { // trimmed: short fade-out so it does not click
      const fade = Math.min(data.length, Math.floor(sr * 0.08));
      for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade;
    }
    return encodeWavMono16(data, sr);
  }

  // Everything needed to play locally + relay to teammates, built from a stored IndexedDB record.
  async function buildEmoteEntryFromRecord(rec, key) {
    const bytes = new Uint8Array(await rec.blob.arrayBuffer());
    const mime = rec.mime || rec.blob.type || 'audio/mpeg';
    let syncBytes = null, syncMime = mime, compressed = false;
    if (bytes.length <= EMOTE_MAX_SYNC_BYTES) {
      syncBytes = bytes;
    } else if (rec.syncBlob) {
      syncBytes = new Uint8Array(await rec.syncBlob.arrayBuffer());
      syncMime = rec.syncMime || 'audio/wav';
      compressed = true;
    } else {
      try {
        syncBytes = await makeCompressedSyncBytes(bytes);
        syncMime = 'audio/wav';
        compressed = true;
        rec.syncBlob = new Blob([syncBytes], { type: 'audio/wav' });
        rec.syncMime = 'audio/wav';
        try { // cache so we only compress once
          const db = await assetsIdbOpen();
          await new Promise((resolve) => {
            const tx = db.transaction(ASSETS_STORE, 'readwrite');
            tx.objectStore(ASSETS_STORE).put(rec);
            tx.oncomplete = () => resolve(); tx.onerror = () => resolve();
          });
        } catch (_) {}
      } catch (err) {
        addDebugLog('Emote sound too large to sync and could not be compressed: ' + ((err && err.message) || err), 'warn');
      }
    }
    if (syncBytes && syncBytes.length > EMOTE_MAX_SYNC_BYTES) syncBytes = null;
    const synced = !!syncBytes;
    const entry = {
      hash: synced ? emoteHashBytes(syncBytes) : (rec.hash || emoteHashBytes(bytes)),
      name: rec.name || 'sound',
      label: emoteCleanLabel(rec.name),
      mime,
      syncMime,
      size: bytes.length,
      objectUrl: URL.createObjectURL(rec.blob),
      synced,
      compressed,
      b64: synced ? uint8ToBase64(syncBytes) : '',
    };
    if (key) entry.key = key;
    return entry;
  }

  async function loadCustomEmoteSlots() {
    if (emoteNet.loaded) return;
    emoteNet.loaded = true;
    try {
      const db = await assetsIdbOpen();
      const all = await new Promise((resolve) => {
        const tx = db.transaction(ASSETS_STORE, 'readonly');
        const req = tx.objectStore(ASSETS_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
      for (const rec of all) {
        if (!rec || !rec.blob || typeof rec.id !== 'string') continue;
        try {
          if (rec.id.startsWith(CUSTOM_EMOTE_AUDIO_PREFIX)) {
            const idx = Number(rec.id.slice(CUSTOM_EMOTE_AUDIO_PREFIX.length));
            if (!Number.isInteger(idx) || idx < 0 || idx >= EMOTE_SLOT_COUNT) continue;
            emoteSlots[idx] = await buildEmoteEntryFromRecord(rec, '');
          } else if (rec.id.startsWith(CUSTOM_EMOTE_KEY_PREFIX)) {
            const key = rec.id.slice(CUSTOM_EMOTE_KEY_PREFIX.length).toLowerCase();
            if (!key) continue;
            emoteByKey.set(key, await buildEmoteEntryFromRecord(rec, key));
            recordEmoteInCatalog({ key, name: rec.emoteName || prettifyEmoteKey(key) });
          }
        } catch (err) {
          addDebugLog('Emote sound load error (' + rec.id + '): ' + ((err && err.message) || err), 'warn');
        }
        refreshAllEmoteUIs();
      }
    } catch (err) {
      addDebugLog('Emote audio DB load error: ' + err.message, 'warn');
    }
    refreshAllEmoteUIs();
  }

  async function saveAudioEntry(id, extra, file) {
    if (!file) return null;
    const okType = /^audio\//i.test(file.type || '') || /\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i.test(file.name || '');
    if (!okType) { toast('Unsupported audio file. Use MP3, WAV, OGG, M4A, FLAC, or AAC.'); return null; }
    if (file.size > EMOTE_MAX_LOCAL_BYTES) { toast('File too large (max 3 MB).'); return null; }
    let bytes;
    try { bytes = new Uint8Array(await file.arrayBuffer()); } catch (err) { toast('Could not read audio file: ' + err.message); return null; }
    const mime = EMOTE_MIME_RE.test(file.type || '') ? file.type : 'audio/mpeg';
    const rec = { id, ...extra, blob: file, mime, name: file.name || 'sound.mp3', size: bytes.length, hash: emoteHashBytes(bytes) };
    let entry;
    try { entry = await buildEmoteEntryFromRecord(rec, ''); } catch (err) { toast('Could not process sound: ' + err.message); return null; }
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).put(rec); // rec now also carries the compressed sync copy when needed
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) { toast('Could not save sound: ' + err.message); return null; }
    return entry;
  }

  async function saveCustomEmoteSlotFile(idx, file) {
    if (idx < 0 || idx >= EMOTE_SLOT_COUNT) return;
    const obj = await saveAudioEntry(CUSTOM_EMOTE_AUDIO_PREFIX + idx, { slot: idx }, file);
    if (!obj) return;
    const prev = emoteSlots[idx]?.objectUrl;
    emoteSlots[idx] = obj;
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 600);
    emoteNet.loadoutSig = '';
    refreshAllEmoteUIs();
    playCustomAudioUrl(obj.objectUrl);
    toast(`${EMOTE_SLOT_META[idx].name} set: ${obj.label} (${obj.synced ? (obj.compressed ? 'synced, auto-compressed' : 'synced') : 'local only'})`);
  }

  async function saveCustomEmoteForKey(emoteKey, emoteName, file) {
    const k = String(emoteKey || '').toLowerCase();
    if (!k) return;
    const obj = await saveAudioEntry(CUSTOM_EMOTE_KEY_PREFIX + k, { emoteKey: k, emoteName: emoteName || prettifyEmoteKey(k) }, file);
    if (!obj) return;
    obj.key = k;
    const prev = emoteByKey.get(k)?.objectUrl;
    emoteByKey.set(k, obj);
    recordEmoteInCatalog({ key: k, name: emoteName || prettifyEmoteKey(k) });
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 600);
    emoteNet.loadoutSig = '';
    refreshAllEmoteUIs();
    playCustomAudioUrl(obj.objectUrl);
    toast(`${emoteName || k} set: ${obj.label} (${obj.synced ? (obj.compressed ? 'synced, auto-compressed' : 'synced') : 'local only'})`);
  }

  async function clearDbKey(id) {
    try {
      const db = await assetsIdbOpen();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(ASSETS_STORE, 'readwrite');
        tx.objectStore(ASSETS_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  }

  async function clearCustomEmoteSlot(idx) {
    await clearDbKey(CUSTOM_EMOTE_AUDIO_PREFIX + idx);
    const prev = emoteSlots[idx]?.objectUrl;
    emoteSlots[idx] = null;
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 600);
    emoteNet.loadoutSig = '';
    refreshAllEmoteUIs();
    toast(`${EMOTE_SLOT_META[idx].name} cleared`);
  }

  async function clearCustomEmoteForKey(emoteKey) {
    const k = String(emoteKey || '').toLowerCase();
    await clearDbKey(CUSTOM_EMOTE_KEY_PREFIX + k);
    const prev = emoteByKey.get(k)?.objectUrl;
    emoteByKey.delete(k);
    if (prev) setTimeout(() => URL.revokeObjectURL(prev), 600);
    emoteNet.loadoutSig = '';
    refreshAllEmoteUIs();
    toast(`Cleared sound for ${emoteCatalog.get(k)?.name || k}`);
  }

  function getEmoteStatusBadge() {
    const info = getEmoteTopicInfo();
    if (!S.emoteSfx.enabled || !S.emoteSfx.syncOthers) return ['Local only', ''];
    const hostUrl = CHESS_MQTT_BROKERS[emoteNet.brokerIdx % CHESS_MQTT_BROKERS.length] || '';
    const brokerShort = hostUrl.includes('emqx') ? 'emqx' : hostUrl.includes('hivemq') ? 'hivemq' : 'mosquitto';
    const chanTag = info.label === 'Match' ? `Match #${info.topic.slice(-5)}` : info.label;
    if (emoteNet.status === 'online') return [`${chanTag} · ${brokerShort}`, 'on'];
    if (emoteNet.status === 'connecting') return [`Connecting (${brokerShort})…`, 'warn'];
    if (emoteNet.status === 'error') return [`Relay offline (${brokerShort})`, 'error'];
    return ['Offline', ''];
  }

  function refreshEmoteStatusUI() {
    const [txt, tone] = getEmoteStatusBadge();
    if (ui.emoteStatus && ui.emoteStatus.isConnected) { ui.emoteStatus.className = 'chip ' + tone; ui.emoteStatus.textContent = txt; }
    const loChip = document.getElementById('pl-lo-status');
    if (loChip) { loChip.className = 'pl-lo-chip ' + tone; loChip.textContent = txt; }
  }

  function disconnectEmoteRelay() {
    clearInterval(emoteNet.pingTimer);
    if (emoteNet.ws) {
      try { if (emoteNet.ws.readyState === 1) emoteNet.ws.send(new Uint8Array([0xe0, 0x00])); emoteNet.ws.close(); } catch (_) {}
    }
    emoteNet.ws = null; emoteNet.status = 'offline'; emoteNet.topic = ''; emoteNet.extraTopics = []; emoteNet.topics.clear(); emoteNet.rxBuf = new Uint8Array(0);
    refreshEmoteStatusUI();
  }

  function sendEmoteRaw(bytes) {
    if (!emoteNet.ws || emoteNet.ws.readyState !== 1) return false;
    try { emoteNet.ws.send(bytes); return true; } catch (_) { return false; }
  }

  function getActiveEmoteTopics() {
    return [emoteNet.topic, ...(emoteNet.extraTopics || [])].filter(Boolean);
  }

  function syncEmoteRelay() {
    if (!S.emoteSfx.enabled || !S.emoteSfx.syncOthers || replay.active) {
      if (emoteNet.ws) disconnectEmoteRelay(); else refreshEmoteStatusUI();
      return;
    }
    const info = getEmoteTopicInfo();
    const wantList = [info.topic, ...(info.extra || [])].filter(Boolean);
    const wantSet = new Set(wantList);
    if (emoteNet.status === 'online' && emoteNet.ws && emoteNet.ws.readyState === 1) {
      const toUnsub = [...emoteNet.topics].filter((t) => !wantSet.has(t));
      const toSub = wantList.filter((t) => !emoteNet.topics.has(t));
      if (toUnsub.length || toSub.length || emoteNet.topic !== info.topic) {
        if (toUnsub.length) sendEmoteRaw(mqttBuildUnsubscribe(emoteNet.pktId++, toUnsub));
        if (toSub.length) sendEmoteRaw(mqttBuildSubscribe(emoteNet.pktId++, toSub));
        emoteNet.topic = info.topic;
        emoteNet.extraTopics = info.extra || [];
        emoteNet.topics = wantSet;
        addDebugLog('Emote relay channels: ' + wantList.map((t) => t.replace(EMOTE_TOPIC_PREFIX, '')).join(' + '));
        flushEmoteOutbox();
      }
      refreshEmoteStatusUI();
      return;
    }
    if (emoteNet.ws && (emoteNet.ws.readyState === 0 || emoteNet.ws.readyState === 1)) return;
    if (Date.now() < emoteNet.nextConnectAt) return;
    const url = CHESS_MQTT_BROKERS[emoteNet.brokerIdx % CHESS_MQTT_BROKERS.length];
    emoteNet.status = 'connecting'; emoteNet.rxBuf = new Uint8Array(0); refreshEmoteStatusUI();
    let ws, connectedOnce = false;
    try { ws = new NativeWS(url, ['mqtt']); ws.binaryType = 'arraybuffer'; } catch (_) { emoteNet.status = 'error'; emoteNet.nextConnectAt = Date.now() + 4000; refreshEmoteStatusUI(); return; }
    emoteNet.ws = ws;
    const timer = setTimeout(() => { if (!connectedOnce && emoteNet.ws === ws) { try { ws.close(); } catch (_) {} } }, 6000);
    ws.onopen = () => { if (emoteNet.ws === ws) sendEmoteRaw(mqttBuildConnect('dnem2_' + emoteNet.id + '_' + Math.floor(Math.random() * 999), '', '')); };
    ws.onmessage = async (ev) => {
      if (emoteNet.ws !== ws) return;
      let chunk;
      if (ev.data instanceof ArrayBuffer) chunk = new Uint8Array(ev.data);
      else if (ev.data instanceof Blob) chunk = new Uint8Array(await ev.data.arrayBuffer());
      else return;
      const merged = new Uint8Array(emoteNet.rxBuf.length + chunk.length);
      merged.set(emoteNet.rxBuf, 0); merged.set(chunk, emoteNet.rxBuf.length);
      emoteNet.rxBuf = mqttParseFrames(merged, (pkt) => {
        if (pkt.type === 2) {
          if (pkt.body && pkt.body.length >= 2 && pkt.body[1] !== 0) {
            addDebugLog('Emote relay refused by ' + url + ' (code ' + pkt.body[1] + ')', 'warn');
            try { ws.close(); } catch (_) {}
            return;
          }
          clearTimeout(timer); connectedOnce = true; emoteNet.status = 'online'; emoteNet.failStreak = 0;
          const curInfo = getEmoteTopicInfo();
          const curList = [curInfo.topic, ...(curInfo.extra || [])].filter(Boolean);
          emoteNet.topic = curInfo.topic; emoteNet.extraTopics = curInfo.extra || []; emoteNet.topics = new Set(curList);
          sendEmoteRaw(mqttBuildSubscribe(emoteNet.pktId++, curList));
          addDebugLog('Emote relay online via ' + url.replace(/^wss?:\/\//, '').split('/')[0] + ' · ' + curInfo.label);
          clearInterval(emoteNet.pingTimer);
          emoteNet.pingTimer = setInterval(() => { if (emoteNet.status === 'online') sendEmoteRaw(new Uint8Array([0xc0, 0x00])); }, 20000);
          refreshEmoteStatusUI();
          flushEmoteOutbox();
        } else if (pkt.type === 3) handleIncomingEmotePacket(pkt.topic, pkt.payload);
      });
    };
    ws.onerror = () => clearTimeout(timer);
    ws.onclose = () => {
      clearTimeout(timer); if (emoteNet.ws !== ws) return;
      emoteNet.ws = null; emoteNet.topic = ''; emoteNet.extraTopics = []; emoteNet.topics.clear(); clearInterval(emoteNet.pingTimer);
      if (!connectedOnce) {
        emoteNet.failStreak++;
        addDebugLog('Emote relay could not connect to ' + url.replace(/^wss?:\/\//, '').split('/')[0] + ' — trying next broker', 'warn');
        emoteNet.brokerIdx = (emoteNet.brokerIdx + 1) % CHESS_MQTT_BROKERS.length;
        emoteNet.status = 'connecting';
        emoteNet.nextConnectAt = Date.now() + Math.min(8000, 300 + emoteNet.failStreak * 700);
      } else {
        addDebugLog('Emote relay connection dropped — reconnecting', 'warn');
        emoteNet.status = 'error';
        emoteNet.nextConnectAt = Date.now() + 1200;
      }
      refreshEmoteStatusUI();
    };
  }

  function emotePublish(obj) {
    syncEmoteRelay();
    const payload = JSON.stringify(obj);
    const targets = getActiveEmoteTopics();
    if (emoteNet.status === 'online' && targets.length) {
      let sent = false;
      for (const t of targets) { if (sendEmoteRaw(mqttBuildPublish(t, payload, false))) sent = true; }
      if (sent) return true;
    }
    emoteNet.outbox.push({ payload, at: Date.now() });
    if (emoteNet.outbox.length > 8) emoteNet.outbox.shift();
    syncEmoteRelay();
    return false;
  }

  function flushEmoteOutbox() {
    const targets = getActiveEmoteTopics();
    if (emoteNet.status !== 'online' || !targets.length || !emoteNet.outbox.length) return;
    const now = Date.now();
    const items = emoteNet.outbox.splice(0);
    for (const it of items) {
      if (now - it.at > 6000) continue;
      for (const t of targets) sendEmoteRaw(mqttBuildPublish(t, it.payload, false));
    }
  }

  function emoteSendAudioChunks(local, targetId, targetTopics = null) {
    if (!local || !local.synced || !local.b64) return;
    const total = Math.ceil(local.b64.length / EMOTE_CHUNK_CHARS);
    if (total < 1 || total > 20) return;
    const destList = Array.isArray(targetTopics) && targetTopics.length ? targetTopics : getActiveEmoteTopics();
    for (let i = 0; i < total; i++) {
      const part = local.b64.slice(i * EMOTE_CHUNK_CHARS, (i + 1) * EMOTE_CHUNK_CHARS);
      setTimeout(() => {
        if (emoteNet.status === 'online') {
          const msgStr = JSON.stringify({ t: 'chunk', senderId: emoteNet.id, targetId, hash: local.hash, mime: local.syncMime || local.mime, name: local.label, idx: i, total, data: part });
          for (const t of destList) {
            if (emoteNet.topics.has(t)) sendEmoteRaw(mqttBuildPublish(t, msgStr, false));
          }
        }
      }, i * 30);
    }
  }

  function handleIncomingEmotePacket(topic, payloadStr) {
    if (!emoteNet.topics.has(topic) || !S.emoteSfx.enabled || replay.active) return;
    let msg; try { msg = JSON.parse(payloadStr); } catch (_) { return; }
    if (!msg || typeof msg !== 'object' || msg.senderId === emoteNet.id) return;

    if (msg.t === 'play') {
      if (S.emoteSfx.muteOthers) return;
      if (typeof msg.hash !== 'string' || !/^[a-z0-9_]{3,28}$/i.test(msg.hash)) return;
      const now = performance.now();
      if (msg.mid) {
        if (emoteNet.seenPlayIds.has(msg.mid)) return;
        if (emoteNet.seenPlayIds.size > 150) emoteNet.seenPlayIds.clear();
        emoteNet.seenPlayIds.set(msg.mid, now);
      }
      const prev = emoteNet.lastFrom.get(msg.senderId) || 0;
      if (now - prev < 250) return;
      if (emoteNet.lastFrom.size > 100) emoteNet.lastFrom.clear();
      emoteNet.lastFrom.set(msg.senderId, now);
      const safeName = String(msg.name || 'Danonane Player').replace(/[^\w\s.\-!?]/g, '').slice(0, 18) || 'Player';
      const safeLabel = emoteCleanLabel(msg.label || 'emote');
      const local = findLocalEmoteByHash(msg.hash), cached = emoteRemoteCache.get(msg.hash);
      const hitUrl = local?.objectUrl || cached?.objectUrl;
      addDebugLog(`Emote sound from ${safeName}: ${safeLabel}${hitUrl ? '' : ' (downloading)'}`);
      if (hitUrl) {
        if (cached) cached.ts = Date.now();
        playCustomAudioUrl(hitUrl);
        if (S.emoteSfx.showPopup) toast(`🔊 ${safeName}: ${safeLabel}`);
        return;
      }
      emotePendingPlay.set(msg.hash, { name: safeName, label: safeLabel, at: Date.now() });
      setTimeout(() => {
        const pend = emotePendingPlay.get(msg.hash);
        if (!pend || emoteRemoteCache.has(msg.hash)) return;
        const t = performance.now();
        if (t - (emoteRequested.get(msg.hash) || 0) < 2500) return;
        emoteRequested.set(msg.hash, t);
        if (emoteNet.status === 'online' && emoteNet.topics.has(topic)) {
          sendEmoteRaw(mqttBuildPublish(topic, JSON.stringify({ t: 'need', senderId: emoteNet.id, targetId: msg.senderId, hash: msg.hash, ts: Date.now() }), false));
        }
      }, 220);
    } else if (msg.t === 'ping') {
      if (msg.mid) {
        if (emoteNet.seenPlayIds.has(msg.mid)) return;
        emoteNet.seenPlayIds.set(msg.mid, performance.now());
      }
      const who = String(msg.name || 'Player').replace(/[^\w\s.\-!?]/g, '').slice(0, 18) || 'Player';
      addDebugLog(`Emote sync test received from ${who} on ${topic.replace(EMOTE_TOPIC_PREFIX, '')}`);
      toast(`📡 Sync OK — heard ${who} on ${topic.replace(EMOTE_TOPIC_PREFIX, '')}`);
    } else if (msg.t === 'need') {
      if (msg.targetId !== emoteNet.id) return;
      const local = findLocalEmoteByHash(msg.hash);
      if (!local || !local.synced || !local.b64) return;
      const rk = msg.senderId + ':' + msg.hash, now = performance.now();
      if (now - (emoteSentAudioAt.get(rk) || 0) < 1200) return;
      emoteSentAudioAt.set(rk, now); if (emoteSentAudioAt.size > 120) emoteSentAudioAt.clear();
      emoteSendAudioChunks(local, msg.senderId, [topic]);
    } else if (msg.t === 'chunk') {
      if (msg.targetId !== emoteNet.id && msg.targetId !== '*') return;
      if (typeof msg.hash !== 'string' || !/^[a-z0-9_]{3,28}$/i.test(msg.hash)) return;
      if (findLocalEmoteByHash(msg.hash) || emoteRemoteCache.has(msg.hash)) return;
      if (typeof msg.data !== 'string' || msg.data.length > EMOTE_CHUNK_CHARS + 64) return;
      const total = Number(msg.total), idx = Number(msg.idx);
      if (!Number.isInteger(total) || !Number.isInteger(idx) || total < 1 || total > 20 || idx < 0 || idx >= total) return;
      const mime = EMOTE_MIME_RE.test(msg.mime || '') ? msg.mime : 'audio/mpeg';
      const nowMs = Date.now();
      for (const [k, v] of emoteIncomingChunks.entries()) if (nowMs - v.createdAt > 15000) emoteIncomingChunks.delete(k);
      const ck = msg.senderId + ':' + msg.hash;
      let entry = emoteIncomingChunks.get(ck);
      if (!entry) { entry = { total, got: 0, parts: new Array(total), mime, name: emoteCleanLabel(msg.name), hash: msg.hash, createdAt: nowMs }; emoteIncomingChunks.set(ck, entry); }
      if (!entry.parts[idx]) { entry.parts[idx] = msg.data; entry.got++; }
      if (entry.got === entry.total) {
        emoteIncomingChunks.delete(ck);
        try {
          const bytes = base64ToUint8(entry.parts.join(''));
          if (!bytes.length || bytes.length > EMOTE_MAX_SYNC_BYTES + 1024) return;
          const url = URL.createObjectURL(new Blob([bytes], { type: entry.mime }));
          if (emoteRemoteCache.size >= EMOTE_MAX_REMOTE_CACHE) {
            let oldK = null, oldTs = Infinity;
            for (const [k, v] of emoteRemoteCache.entries()) if (v.ts < oldTs) { oldTs = v.ts; oldK = k; }
            if (oldK) { URL.revokeObjectURL(emoteRemoteCache.get(oldK).objectUrl); emoteRemoteCache.delete(oldK); }
          }
          emoteRemoteCache.set(entry.hash, { objectUrl: url, mime: entry.mime, name: entry.name, ts: Date.now() });
          addDebugLog(`Received emote sound "${entry.name}" (${fmtBytes(bytes.length)})`);
          const pend = emotePendingPlay.get(entry.hash); emotePendingPlay.delete(entry.hash);
          if (pend && Date.now() - pend.at < 8000 && !S.emoteSfx.muteOthers) { playCustomAudioUrl(url); if (S.emoteSfx.showPopup) toast(`🔊 ${pend.name}: ${pend.label}`); }
        } catch (_) {}
      }
    }
  }

  function playAndBroadcastEmoteObj(obj, emoteKey = '') {
    if (!obj || !obj.objectUrl || !S.emoteSfx.enabled || replay.active) return;
    const now = performance.now();
    if (now - emoteNet.lastSentAt < 500) return;
    emoteNet.lastSentAt = now;
    playCustomAudioUrl(obj.objectUrl);
    if (S.emoteSfx.syncOthers && obj.synced && obj.hash) {
      const mid = emoteNet.id + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
      emotePublish({
        t: 'play', mid, senderId: emoteNet.id, name: getEmoteSenderName(),
        emoteKey: emoteKey || '', hash: obj.hash, mime: obj.syncMime || obj.mime, label: obj.label, ts: Date.now(),
      });
      const primaryTopic = emoteNet.topic || getActiveEmoteTopics()[0];
      if (primaryTopic) {
        const ak = primaryTopic + '|' + obj.hash;
        if (!emoteNet.announced.has(ak)) {
          emoteNet.announced.add(ak);
          if (emoteNet.announced.size > 200) emoteNet.announced.clear();
          setTimeout(() => emoteSendAudioChunks(obj, '*', [primaryTopic]), 60);
        }
      }
    } else if (S.emoteSfx.syncOthers && !obj.synced) {
      addDebugLog('Emote sound is local only (too large and could not be compressed) — other players will not hear it', 'warn');
    }
  }

  function triggerEmoteSfx(slotIdx) {
    playAndBroadcastEmoteObj(emoteSlots[slotIdx], '');
  }

  function triggerEmoteForKeyOrDir(emoteKey, dir, altKey) {
    const now = performance.now();
    if (now - emoteNet.lastWheelFireAt < 320) return;
    emoteNet.lastWheelFireAt = now;
    const eqKey = (dir && dir in DIR_TO_SLOT && emoteNet.equippedKeys) ? emoteNet.equippedKeys[DIR_TO_SLOT[dir]] : '';
    const useKey = emoteKey || eqKey;
    const specific = (useKey ? getSoundForEmoteKey(useKey) : null) || (altKey ? getSoundForEmoteKey(altKey) : null);
    const fallback = (dir && dir in DIR_TO_SLOT) ? emoteSlots[DIR_TO_SLOT[dir]] : null;
    const chosen = specific || fallback;
    addDebugLog(`Emote wheel: ${emoteKey || altKey || 'unknown'} (${dir || '?'})${specific ? ' [emote SFX]' : fallback ? ' [slot fallback]' : ' [no sound set]'}`);
    if (chosen) playAndBroadcastEmoteObj(chosen, emoteKey || altKey || '');
  }

  function getFilteredEmoteCatalog(query, filter) {
    const q = String(query || '').trim().toLowerCase();
    const list = [...emoteCatalog.values()].filter((e) => {
      const hasSfx = !!getSoundForEmoteKey(e.key);
      const mm = /^id(\d+)$/.exec(e.key);
      if (mm && !hasSfx) return false;              // unrecognised-emote placeholders: only shown once they hold a sound
      if (!mm && !e.imgUrl && !hasSfx) return false; // guessed starter emotes without an icon
      if (filter === 'set' && !hasSfx) return false;
      if (filter === 'unset' && hasSfx) return false;
      if (q && !e.name.toLowerCase().includes(q) && !e.key.toLowerCase().includes(q)) return false;
      return true;
    });
    list.sort((a, b) => {
      const ha = getSoundForEmoteKey(a.key) ? 1 : 0, hb = getSoundForEmoteKey(b.key) ? 1 : 0;
      if (ha !== hb) return hb - ha;
      const ia = /^id\d+$/.test(a.key) ? 0 : 1, ib = /^id\d+$/.test(b.key) ? 0 : 1;
      if (ia !== ib) return ia - ib;
      return a.name.localeCompare(b.name);
    });
    return list;
  }

  function refreshEmoteHud() {
    if (!ui.emoteHud) return;
    ui.emoteHud.replaceChildren(
      ...EMOTE_SLOT_META.map((m, idx) => {
        const s = emoteSlots[idx];
        return h('button', {
          class: 'em-hud-btn' + (s ? '' : ' empty'),
          title: s ? `${m.name} (${m.hk}): ${s.name}` : `${m.name} (${m.hk}): no sound uploaded`,
          onclick: (e) => { e.stopPropagation(); triggerEmoteSfx(idx); },
        }, s ? `${m.short} ${s.label.slice(0, 6)}` : m.short);
      })
    );
  }

  function renderEmoteCatalogGrid(gridEl) {
    if (!gridEl) return;
    const list = getFilteredEmoteCatalog(emoteNet.search, emoteNet.filter);
    gridEl.textContent = '';
    if (!list.length) {
      gridEl.append(h('div', { class: 'hint', style: 'padding:12px;' }, 'No matching emotes. Try a different search or filter.'));
      return;
    }
    for (const em of list.slice(0, 260)) {
      const sfx = getSoundForEmoteKey(em.key);
      const ico = h('div', { class: 'em-cat-ico' });
      if (em.imgUrl) {
        const im = h('img', { src: em.imgUrl, alt: '', loading: 'lazy' });
        im.addEventListener('error', () => { ico.textContent = em.name.slice(0, 2).toUpperCase(); });
        ico.append(im);
      } else {
        ico.textContent = em.name.slice(0, 2).toUpperCase();
      }
      const fi = h('input', { type: 'file', accept: 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.webm', style: 'display:none;' });
      fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (f) saveCustomEmoteForKey(em.key, em.name, f); fi.value = ''; });
      const meta = h('div', { class: 'em-cat-meta' },
        h('div', { class: 'em-cat-name', title: em.key }, em.name),
        h('div', { class: 'em-cat-sub' + (sfx ? ' set' : ''), title: sfx ? sfx.name : em.key }, sfx ? `${sfx.label} · ${fmtBytes(sfx.size)}${sfx.synced ? '' : ' (local)'}` : em.key)
      );
      const btns = h('div', { class: 'em-cat-btns' },
        h('button', { class: 'btn active', onclick: () => fi.click() }, sfx ? '↻' : 'Upload'),
        /^id\d+$/.test(em.key) ? null : h('button', { class: 'btn', title: 'Link: click, then use this emote once in a match', onclick: () => startEmoteLink([em.key]) }, '🎯'),
        sfx ? h('button', { class: 'btn', onclick: () => playAndBroadcastEmoteObj(sfx, em.key) }, '▶') : null,
        sfx ? h('button', { class: 'btn danger', onclick: () => clearCustomEmoteForKey(em.key) }, '×') : null
      );
      gridEl.append(h('div', { class: 'em-cat-card' + (sfx ? ' has-sfx' : '') }, fi, ico, meta, btns));
    }
  }

  function refreshAllEmoteUIs() {
    refreshEmoteHud();
    refreshEmoteStatusUI();
    emoteNet.loadoutSig = '';
    syncLoadoutEmotePanel();
    if (menuOpen && activeTab === 'emotes' && ui.emCatGrid?.isConnected) renderEmoteCatalogGrid(ui.emCatGrid);
    else if (menuOpen && activeTab === 'emotes') renderTab();
  }

  function isLoadoutEmotesCategoryOpen(modal) {
    if (!modal) return false;
    if (isVisibleEl(modal.querySelector('#customize-emote-wheel')) || isVisibleEl(modal.querySelector('#customize-emote-autos'))) return true;
    const sel = modal.querySelector('.modal-customize-cat-selected');
    if (sel) {
      const hay = [sel.dataset?.idx, sel.dataset?.category, sel.id, sel.getAttribute('title'), sel.getAttribute('aria-label'), sel.textContent, sel.innerHTML].join(' ');
      if (/emote/i.test(hay)) return true;
    }
    return false;
  }

  function renderLoadoutCatalogList(container) {
    if (!container) return;
    const list = getFilteredEmoteCatalog(emoteNet.search, emoteNet.filter);
    container.textContent = '';
    if (!list.length) {
      container.append(h('div', { class: 'pl-lo-note' }, 'No matching emotes.'));
      return;
    }
    for (const em of list.slice(0, 90)) {
      const sfx = getSoundForEmoteKey(em.key);
      const card = document.createElement('div');
      card.className = 'pl-lo-cat-card' + (sfx ? ' has-sfx' : '');
      const ico = document.createElement('div'); ico.className = 'pl-lo-cat-ico';
      if (em.imgUrl) {
        const im = document.createElement('img'); im.src = em.imgUrl; im.alt = ''; im.loading = 'lazy';
        im.addEventListener('error', () => { ico.textContent = em.name.slice(0, 2).toUpperCase(); });
        ico.append(im);
      } else ico.textContent = em.name.slice(0, 2).toUpperCase();

      const fi = document.createElement('input');
      fi.type = 'file'; fi.accept = 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.webm'; fi.style.display = 'none';
      fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (f) saveCustomEmoteForKey(em.key, em.name, f); fi.value = ''; });

      const meta = document.createElement('div'); meta.className = 'pl-lo-cat-meta';
      const nm = document.createElement('div'); nm.className = 'pl-lo-cat-name'; nm.textContent = em.name; nm.title = em.key;
      const sub = document.createElement('div'); sub.className = 'pl-lo-cat-sub' + (sfx ? ' set' : '');
      const lid = linkedIdForKey(em.key);
      sub.textContent = (sfx ? `${sfx.label} · ${sfx.synced ? 'SYNC' : 'LOCAL'}` : 'No sound') + (lid != null ? ` · linked #${lid}` : '');
      meta.append(nm, sub);

      const up = document.createElement('button'); up.className = 'pl-lo-btn up'; up.textContent = sfx ? '↻' : '📁'; up.title = 'Upload custom sound'; up.style.flex = '0 0 auto';
      up.onclick = () => fi.click();
      card.append(fi, ico, meta, up);
      if (!/^id\d+$/.test(em.key)) {
        const lk = document.createElement('button'); lk.className = 'pl-lo-btn'; lk.textContent = '🎯'; lk.style.flex = '0 0 auto';
        lk.title = 'Link: click, then use this emote once in a match';
        lk.onclick = () => { emoteNet.loadoutOpen = false; syncLoadoutEmotePanel(); startEmoteLink([em.key]); };
        card.append(lk);
      }
      if (sfx) {
        const pl = document.createElement('button'); pl.className = 'pl-lo-btn'; pl.textContent = '▶';
        pl.onclick = () => playAndBroadcastEmoteObj(sfx, em.key);
        const dl = document.createElement('button'); dl.className = 'pl-lo-btn del'; dl.textContent = '×';
        dl.onclick = () => clearCustomEmoteForKey(em.key);
        card.append(pl, dl);
      }
      container.append(card);
    }
  }

  function saveEquippedFromLoadoutWheel() {
    const wheel = document.getElementById('customize-emote-wheel');
    if (!wheel) return;
    if (!Array.isArray(emoteNet.equippedKeys)) emoteNet.equippedKeys = ['', '', '', ''];
    let changed = false;
    for (const p of wheel.querySelectorAll('.ui-emote-parent')) {
      const slotAttr = String(p.dataset?.slot || p.dataset?.key || p.id || p.className || '').toLowerCase();
      const idx = slotAttr.includes('top') ? 0 : slotAttr.includes('right') ? 1 : slotAttr.includes('bottom') ? 2 : slotAttr.includes('left') ? 3 : -1;
      if (idx < 0) continue;
      const info = extractEmoteFromEl(p);
      if (info && info.key) {
        if (emoteNet.equippedKeys[idx] !== info.key) {
          emoteNet.equippedKeys[idx] = info.key;
          changed = true;
        }
        recordEmoteInCatalog(info);
      }
    }
    if (changed) {
      try { localStorage.setItem('danonane.equippedEmotes.v1', JSON.stringify(emoteNet.equippedKeys)); } catch (_) {}
    }
  }
  function ensureLoadoutPopupElements() {
    if (!emoteNet.toggleBtn || !emoteNet.toggleBtn.isConnected) {
      const btn = document.createElement('button');
      btn.id = 'pl-lo-toggle-btn';
      btn.type = 'button';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        emoteNet.loadoutOpen = !emoteNet.loadoutOpen;
        emoteNet.loadoutSig = '';
        syncLoadoutEmotePanel();
      });
      document.body.appendChild(btn);
      emoteNet.toggleBtn = btn;
    }
    if (!emoteNet.backdrop || !emoteNet.backdrop.isConnected) {
      const bd = document.createElement('div');
      bd.id = 'pl-lo-backdrop';
      bd.addEventListener('click', (e) => {
        e.stopPropagation();
        if (e.target === bd) {
          emoteNet.loadoutOpen = false;
          syncLoadoutEmotePanel();
        }
      });
      ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'wheel'].forEach((ev) =>
        bd.addEventListener(ev, (e) => e.stopPropagation(), ev === 'wheel' ? { passive: true } : false)
      );
      const card = document.createElement('div');
      card.id = 'pl-loadout-emote-sfx';
      card.addEventListener('click', (e) => e.stopPropagation());
      bd.appendChild(card);
      document.body.appendChild(bd);
      emoteNet.backdrop = bd;
      emoteNet.loadoutEl = card;
      emoteNet.loadoutSig = '';
    }
    if (!emoteNet.escBound) {
      emoteNet.escBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && emoteNet.loadoutOpen) {
          e.preventDefault();
          e.stopImmediatePropagation();
          emoteNet.loadoutOpen = false;
          syncLoadoutEmotePanel();
        }
      }, true);
    }
  }

  function syncLoadoutEmotePanel() {
    if (!document.body) return;
    // Keep slot identities fresh even when the loadout category is closed.
    const wheel = document.getElementById('customize-emote-wheel');
    if (wheel) saveEquippedFromLoadoutWheel();
    const modal = document.getElementById('modal-customize');
    const inLoadoutEmotes = !!S.emoteSfx.showInLoadout && !!modal && isVisibleEl(modal) && isLoadoutEmotesCategoryOpen(modal);
    if (!inLoadoutEmotes) {
      emoteNet.loadoutOpen = false;
      if (emoteNet.toggleBtn) emoteNet.toggleBtn.style.display = 'none';
      if (emoteNet.backdrop) emoteNet.backdrop.style.display = 'none';
      return;
    }

    ensureLoadoutPopupElements();
    scanEmoteCatalogFromDOM(true);

    emoteNet.toggleBtn.style.display = 'inline-flex';
    const setCount = emoteByKey.size + emoteSlots.filter(Boolean).length;
    emoteNet.toggleBtn.textContent = setCount > 0 ? `🎵 Emote Sounds (${setCount})` : '🎵 Emote Sounds';

    if (!emoteNet.loadoutOpen) {
      emoteNet.backdrop.style.display = 'none';
      return;
    }
    emoteNet.backdrop.style.display = 'flex';

    const sig = emoteSlots.map((s) => s ? s.hash : '-').join('|') + '|' + emoteByKey.size + '|' + emoteCatalog.size + `|${S.emoteSfx.volume}|${S.emoteSfx.muteOthers ? 1 : 0}|${S.emoteSfx.roomCode}|${emoteNet.filter}`;
    if (emoteNet.loadoutSig === sig) { refreshEmoteStatusUI(); return; }
    emoteNet.loadoutSig = sig;

    const [stTxt, stTone] = getEmoteStatusBadge();
    const volInp = document.createElement('input');
    volInp.type = 'range'; volInp.min = '5'; volInp.max = '100'; volInp.step = '5';
    volInp.value = String(S.emoteSfx.volume || 65);
    volInp.style.cssText = 'width:80px;accent-color:var(--pl-accent,#67a646);cursor:pointer;';
    volInp.addEventListener('input', () => { S.emoteSfx.volume = Number(volInp.value); save(); });

    const roomInp = document.createElement('input');
    roomInp.type = 'text'; roomInp.className = 'pl-lo-room'; roomInp.maxLength = 16;
    roomInp.value = S.emoteSfx.roomCode || 'LOBBY'; roomInp.placeholder = 'LOBBY';
    const applyRoom = () => {
      const clean = roomInp.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'LOBBY';
      S.emoteSfx.roomCode = clean; roomInp.value = clean;
      S.emoteSfx.roomMode = clean === 'LOBBY' ? 'match' : 'room';
      save(); syncEmoteRelay();
      toast('Emote room set to ' + clean);
    };
    roomInp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') applyRoom(); });

    const muteBtn = document.createElement('button'); muteBtn.className = 'pl-lo-btn' + (S.emoteSfx.muteOthers ? ' del' : '');
    muteBtn.textContent = S.emoteSfx.muteOthers ? '🔇 Muted' : '🔊 Others';
    muteBtn.onclick = () => { S.emoteSfx.muteOthers = !S.emoteSfx.muteOthers; save(); emoteNet.loadoutSig = ''; syncLoadoutEmotePanel(); };

    const setRoomBtn = document.createElement('button'); setRoomBtn.className = 'pl-lo-btn'; setRoomBtn.textContent = 'Set'; setRoomBtn.onclick = applyRoom;
    const statusChip = document.createElement('span'); statusChip.id = 'pl-lo-status'; statusChip.className = 'pl-lo-chip ' + stTone; statusChip.textContent = stTxt;
    const closeBtn = document.createElement('button'); closeBtn.className = 'pl-lo-close'; closeBtn.textContent = '✕ Close';
    closeBtn.onclick = () => { emoteNet.loadoutOpen = false; syncLoadoutEmotePanel(); };

    const head = document.createElement('div'); head.className = 'pl-lo-head';
    const ttl = document.createElement('span'); ttl.className = 'pl-lo-title'; ttl.textContent = '🎵 Danonane Custom Emote Sounds';
    const ctls = document.createElement('div'); ctls.className = 'pl-lo-controls';
    ctls.append(document.createTextNode('Vol'), volInp, muteBtn, document.createTextNode('Room'), roomInp, setRoomBtn, statusChip, closeBtn);
    head.append(ttl, ctls);

    const scroll = document.createElement('div'); scroll.className = 'pl-lo-scroll';
    const catList = document.createElement('div'); catList.className = 'pl-lo-cat-grid';
    const searchInp = document.createElement('input');
    searchInp.type = 'search'; searchInp.className = 'pl-lo-search'; searchInp.placeholder = 'Search any emote name (e.g. sunglasses, angry, flag, bruh)…';
    searchInp.value = emoteNet.search;
    searchInp.addEventListener('keydown', (e) => e.stopPropagation());
    searchInp.addEventListener('input', () => { emoteNet.search = searchInp.value; renderLoadoutCatalogList(catList); });
    const scanBtn = document.createElement('button'); scanBtn.className = 'pl-lo-btn'; scanBtn.textContent = '↻ Scan';
    scanBtn.onclick = () => { scanEmoteCatalogFromDOM(false); saveEquippedFromLoadoutWheel(); renderLoadoutCatalogList(catList); };
    const filterAll = document.createElement('button'); filterAll.className = 'pl-lo-btn' + (emoteNet.filter === 'all' ? ' active' : ''); filterAll.textContent = 'All';
    const filterSet = document.createElement('button'); filterSet.className = 'pl-lo-btn' + (emoteNet.filter === 'set' ? ' active' : ''); filterSet.textContent = `With Sound (${emoteByKey.size})`;
    filterAll.onclick = () => { emoteNet.filter = 'all'; emoteNet.loadoutSig = ''; syncLoadoutEmotePanel(); };
    filterSet.onclick = () => { emoteNet.filter = 'set'; emoteNet.loadoutSig = ''; syncLoadoutEmotePanel(); };
    const sRow = document.createElement('div'); sRow.className = 'pl-lo-search-row';
    const linkWheelBtn = document.createElement('button'); linkWheelBtn.className = 'pl-lo-btn'; linkWheelBtn.textContent = '🎯 Link wheel';
    linkWheelBtn.title = 'Link your 4 equipped wheel emotes: use top, right, bottom, left in a match';
    linkWheelBtn.onclick = () => { saveEquippedFromLoadoutWheel(); emoteNet.loadoutOpen = false; syncLoadoutEmotePanel(); startEmoteLink((emoteNet.equippedKeys || []).slice(0, 4)); };
    sRow.append(searchInp, filterAll, filterSet, scanBtn, linkWheelBtn);
    renderLoadoutCatalogList(catList);

    const slotLbl = document.createElement('div'); slotLbl.className = 'pl-lo-section-lbl';
    slotLbl.textContent = 'Wheel Position Fallbacks (used automatically if that specific emote has no sound)';
    const grid = document.createElement('div'); grid.className = 'pl-lo-grid';
    for (let i = 0; i < 4; i++) {
      const m = EMOTE_SLOT_META[i], s = emoteSlots[i];
      const eq = emoteNet.equippedKeys?.[i] ? ` · ${emoteCatalog.get(emoteNet.equippedKeys[i])?.name || emoteNet.equippedKeys[i]}` : '';
      const card = document.createElement('div'); card.className = 'pl-lo-slot';
      const lbl = document.createElement('div'); lbl.className = 'pl-lo-slot-lbl'; lbl.textContent = `${m.short} ${m.name} (${m.hk})${eq}`;
      const fn = document.createElement('div'); fn.className = 'pl-lo-slot-file';
      fn.textContent = s ? `${s.label} · ${fmtBytes(s.size)} · ${s.synced ? 'SYNCED' : 'LOCAL'}` : 'No fallback';
      const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.webm'; fi.style.display = 'none';
      fi.addEventListener('change', () => { const f = fi.files && fi.files[0]; if (f) saveCustomEmoteSlotFile(i, f); fi.value = ''; });
      const upBtn = document.createElement('button'); upBtn.className = 'pl-lo-btn up'; upBtn.textContent = s ? '↻ Replace' : '📁 Upload'; upBtn.onclick = () => fi.click();
      const plBtn = document.createElement('button'); plBtn.className = 'pl-lo-btn'; plBtn.textContent = '▶'; plBtn.disabled = !s; plBtn.onclick = () => triggerEmoteSfx(i);
      const dlBtn = document.createElement('button'); dlBtn.className = 'pl-lo-btn del'; dlBtn.textContent = '×'; dlBtn.disabled = !s; dlBtn.onclick = () => clearCustomEmoteSlot(i);
      const btns = document.createElement('div'); btns.className = 'pl-lo-slot-btns'; btns.append(upBtn, plBtn, dlBtn);
      card.append(fi, lbl, fn, btns); grid.append(card);
    }

    const note = document.createElement('div'); note.className = 'pl-lo-note';
    note.textContent = 'No built-in sounds — upload your own MP3/WAV/OGG. Sounds auto-sync (large files are compressed for sharing) to other Danonane users in your match or room.';
    scroll.append(sRow, catList, slotLbl, grid, note);
    emoteNet.loadoutEl.replaceChildren(head, scroll);
  }

