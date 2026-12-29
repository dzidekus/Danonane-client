  /* Post-Game Map Timelapse & Weapon Breakdown Engine */
  const MATCH_HISTORY_KEY = 'pinkline.matches.v1';
  const MAX_MATCH_HISTORY = 15;
  const SURVEV_MSG = { JOINED: 5, UPDATE: 6, KILL: 7, GAME_OVER: 8, MAP: 10, PLAYER_STATS: 14 };
  const SURVEV_PARTIAL_SIZES = { 1: 6, 2: 6, 3: 4, 4: 8, 5: 4, 6: 2, 7: 0, 8: 0, 9: 8, 10: 5, 11: 1 };

  const MAP_THEMES = {
    main:      { label: 'Classic',    ocean: '#1b476b', deepOcean: '#143754', beach: '#cfb276', grass: '#6f9c42', grassAlt: '#648f3a', grid: 'rgba(255,255,255,0.06)', river: '#27669c', riverBank: '#b59d65', trail: '#38bdf8' },
    woods:     { label: 'Woods',      ocean: '#16374a', deepOcean: '#102938', beach: '#a39162', grass: '#3b662f', grassAlt: '#325928', grid: 'rgba(255,255,255,0.05)', river: '#205570', riverBank: '#8a7a52', trail: '#86efac' },
    desert:    { label: 'Desert',     ocean: '#25556e', deepOcean: '#1b4054', beach: '#d9ba7b', grass: '#c29754', grassAlt: '#b38948', grid: 'rgba(0,0,0,0.08)',       river: '#326f8a', riverBank: '#b3955a', trail: '#fef08a' },
    cobalt:    { label: 'Cobalt',     ocean: '#16304d', deepOcean: '#0f2338', beach: '#8096ab', grass: '#446687', grassAlt: '#3a5978', grid: 'rgba(255,255,255,0.07)', river: '#25507d', riverBank: '#6c8196', trail: '#67e8f9' },
    faction:   { label: '50v50',      ocean: '#194366', deepOcean: '#12324d', beach: '#c4ab74', grass: '#59853b', grassAlt: '#4f7834', grid: 'rgba(255,255,255,0.06)', river: '#275c8f', riverBank: '#ab9461', trail: '#f472b6' },
    snow:      { label: 'Winter',     ocean: '#1f435c', deepOcean: '#173347', beach: '#b8cad6', grass: '#d7e4ed', grassAlt: '#c6d6e3', grid: 'rgba(15,23,42,0.08)',    river: '#3d799e', riverBank: '#9cb2c2', trail: '#fb7185' },
    winter:    { label: 'Winter',     ocean: '#1f435c', deepOcean: '#173347', beach: '#b8cad6', grass: '#d7e4ed', grassAlt: '#c6d6e3', grid: 'rgba(15,23,42,0.08)',    river: '#3d799e', riverBank: '#9cb2c2', trail: '#fb7185' },
    halloween: { label: 'Halloween',  ocean: '#19152b', deepOcean: '#110e1f', beach: '#5c4a59', grass: '#372845', grassAlt: '#2e213b', grid: 'rgba(255,255,255,0.06)', river: '#472a57', riverBank: '#4f3f4d', trail: '#fb923c' },
    savannah:  { label: 'Savannah',   ocean: '#1f4a63', deepOcean: '#16374a', beach: '#ccb06c', grass: '#9c8a3e', grassAlt: '#8c7b34', grid: 'rgba(0,0,0,0.07)',       river: '#2c6687', riverBank: '#b09658', trail: '#fde047' },
    potato:    { label: 'Potato',     ocean: '#1b476b', deepOcean: '#143754', beach: '#c9af73', grass: '#6f913d', grassAlt: '#638235', grid: 'rgba(255,255,255,0.06)', river: '#27669c', riverBank: '#b09862', trail: '#facc15' },
    spring:    { label: 'Spring',     ocean: '#1d4b70', deepOcean: '#153854', beach: '#d6be85', grass: '#74a84f', grassAlt: '#669644', grid: 'rgba(255,255,255,0.06)', river: '#2c6ea3', riverBank: '#bda772', trail: '#f9a8d4' },
    turkey:    { label: 'Turkey',     ocean: '#1b4366', deepOcean: '#13314a', beach: '#c9a66b', grass: '#7c8a3c', grassAlt: '#6e7a34', grid: 'rgba(255,255,255,0.06)', river: '#275e8c', riverBank: '#b08f5a', trail: '#fb923c' },
  };

  function getMapTheme(mapName) {
    const raw = String(mapName || 'main').toLowerCase().trim();
    for (const [k, v] of Object.entries(MAP_THEMES)) {
      if (raw === k || raw.includes(k)) return v;
    }
    const clean = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : 'Classic';
    return { ...MAP_THEMES.main, label: clean };
  }

  class SurvevBitReader {
    constructor(bytes) {
      this.bytes = bytes;
      this.bitIndex = 0;
    }
    readBits(n) {
      if (n <= 0) return 0;
      if (this.bitIndex + n > this.bytes.length * 8) throw new RangeError('EOF');
      let val = 0;
      for (let i = 0; i < n; i++) {
        if ((this.bytes[this.bitIndex >> 3] >> (this.bitIndex & 7)) & 1) val |= (1 << i);
        this.bitIndex++;
      }
      return val >>> 0;
    }
    readBoolean() { return this.readBits(1) === 1; }
    readUint8() { return this.readBits(8); }
    readUint16() { return this.readBits(16); }
    readUint32() { return this.readBits(32); }
    readFloat32() {
      const align = this.bitIndex & 7;
      if (align) this.bitIndex += 8 - align;
      if (this.bitIndex + 32 > this.bytes.length * 8) throw new RangeError('EOF');
      const dv = new DataView(this.bytes.buffer, this.bytes.byteOffset + (this.bitIndex >> 3), 4);
      this.bitIndex += 32;
      return dv.getFloat32(0, true);
    }
    readFloat(min, max, bits) {
      const range = (1 << bits) - 1;
      return min + (this.readBits(bits) / range) * (max - min);
    }
    readMapPos(bits = 16) {
      return { x: this.readFloat(0, 1024, bits), y: this.readFloat(0, 1024, bits) };
    }
    readVec(minX, minY, maxX, maxY, bits) {
      return { x: this.readFloat(minX, maxX, bits), y: this.readFloat(minY, maxY, bits) };
    }
    readUnitVec(bits = 8) {
      return this.readVec(-1.0001, -1.0001, 1.0001, 1.0001, bits);
    }
    readString(maxLen) {
      let out = '';
      if (maxLen != null) {
        let ended = false;
        for (let i = 0; i < maxLen; i++) {
          const c = this.readUint8();
          if (c === 0) ended = true;
          if (!ended) out += String.fromCharCode(c);
        }
        return out;
      }
      while (true) {
        const c = this.readUint8();
        if (c === 0) break;
        out += String.fromCharCode(c);
      }
      return out;
    }
    readAlignToNextByte() {
      const off = 8 - (this.bitIndex & 7);
      if (off < 8) this.bitIndex += off;
    }
    skipBytes(n) {
      this.bitIndex += n * 8;
      if (this.bitIndex > this.bytes.length * 8) throw new RangeError('EOF');
    }
  }

  function decodeSurvevPacket(bytes, state) {
    if (!bytes || bytes.length < 2) return null;
    const r = new SurvevBitReader(bytes);
    const msgType = r.readUint8();

    if (msgType === SURVEV_MSG.JOINED) {
      const teamMode = r.readUint8();
      const playerId = r.readUint16();
      if (playerId) state.playerId = playerId;
      state.teamMode = teamMode;
      return { kind: 'joined', playerId, teamMode };
    }

    if (msgType === SURVEV_MSG.MAP) {
      const mapName = r.readString(24).replace(/\0.*$/, '').trim() || 'main';
      const seed = r.readUint32();
      const width = r.readUint16();
      const height = r.readUint16();
      const shoreInset = r.readUint16();
      const grassInset = r.readUint16();
      const map = { mapName, seed, width, height, shoreInset, grassInset, rivers: [], places: [], objs: [] };
      const startBit = r.bitIndex;
      const layouts = [
        { loopedBits: 8, alignRiver: false },
        { loopedBits: 1, alignRiver: true },
        { loopedBits: 1, alignRiver: false },
        { loopedBits: 8, alignRiver: true },
      ];
      for (const cfg of layouts) {
        r.bitIndex = startBit;
        const rivers = [], places = [];
        let ok = true;
        try {
          const riverCount = r.readUint8();
          if (riverCount > 24) throw new RangeError('rivers');
          for (let i = 0; i < riverCount; i++) {
            const w = r.readUint8();
            const looped = !!r.readBits(cfg.loopedBits);
            const ptCount = r.readUint8();
            if (ptCount > 128) throw new RangeError('pts');
            const pts = [];
            for (let j = 0; j < ptCount; j++) pts.push(r.readMapPos(16));
            if (cfg.alignRiver) r.readAlignToNextByte();
            rivers.push({ w, looped, pts });
          }
          const placeCount = r.readUint8();
          if (placeCount > 40) throw new RangeError('places');
          for (let i = 0; i < placeCount; i++) {
            const name = r.readString();
            if (!name || name.length > 48 || /[^\x20-\x7e]/.test(name)) throw new RangeError('placeName');
            const pos = r.readVec(0, 0, 1, 1, 16);
            places.push({ name, x: pos.x, y: pos.y });
          }
        } catch (_) { ok = false; }
        if (ok) {
          map.rivers = rivers;
          map.places = places;
          try {
            const objCount = r.readUint16();
            for (let i = 0; i < objCount && i < 2500; i++) {
              const pos = r.readMapPos(16);
              const scale = r.readFloat(0.125, 2.5, 8);
              r.readBits(12);
              const ori = r.readBits(2);
              r.readAlignToNextByte();
              map.objs.push({ x: +pos.x.toFixed(1), y: +pos.y.toFixed(1), s: +scale.toFixed(2), o: ori });
            }
          } catch (_) {}
          break;
        }
      }
      state.map = map;
      try {
        window.__DN_MAP_RIVERS__ = { mw: width || 720, mh: height || 720, rivers: map.rivers };
        window.__DANONANE_ARM_MAP_CAPTURE__?.();
      } catch (_) {}
      return { kind: 'map', map };
    }

    if (msgType === SURVEV_MSG.GAME_OVER) {
      r.readUint8(); // teamId
      const teamRank = r.readUint8();
      r.readUint8(); // gameOver
      r.readUint8(); // winningTeamId
      const count = r.readUint8();
      const rows = [];
      for (let i = 0; i < count; i++) {
        rows.push({
          playerId: r.readUint16(),
          timeAlive: r.readUint16(),
          kills: r.readUint8(),
          dead: !!r.readUint8(),
          damageDealt: r.readUint16(),
          damageTaken: r.readUint16(),
        });
      }
      return { kind: 'gameover', teamRank, rows };
    }

    if (msgType === SURVEV_MSG.PLAYER_STATS) {
      const row = {
        playerId: r.readUint16(),
        timeAlive: r.readUint16(),
        kills: r.readUint8(),
        dead: !!r.readUint8(),
        damageDealt: r.readUint16(),
        damageTaken: r.readUint16(),
      };
      return { kind: 'playerstats', row };
    }

    if (msgType === SURVEV_MSG.UPDATE) {
      const flags = r.readUint16();
      if (flags & 1) {
        const delCount = r.readUint16();
        r.skipBytes(delCount * 2);
      }

      const enemies = [];
      const loot = [];
      const bodies = [];
      const obstacles = [];
      let pos = null;

      // Every object starts with: type(8) id(16) <partial data> [align] and, for newly seen
      // objects, <full data> [align]. Layout follows survev's objectSerializeFns.
      const readPart = (objType, objId) => {
        switch (objType) {
          case 1: { // Player
            const p = r.readMapPos(16);
            const dir = r.readUnitVec(8);
            if (objId === state.playerId) pos = p;
            else enemies.push({ id: objId, x: +p.x.toFixed(1), y: +p.y.toFixed(1), dx: +dir.x.toFixed(2), dy: +dir.y.toFixed(2) });
            break;
          }
          case 2: { // Obstacle
            const p = r.readMapPos(16);
            const ori = r.readBits(2);
            const sc = r.readFloat(0.125, 2.5, 8);
            obstacles.push({ id: objId, x: +p.x.toFixed(1), y: +p.y.toFixed(1), s: +sc.toFixed(2), o: ori });
            break;
          }
          case 3: { // Loot
            const p = r.readMapPos(16);
            loot.push({ id: objId, x: +p.x.toFixed(1), y: +p.y.toFixed(1) });
            break;
          }
          case 4: r.readMapPos(16); r.readBits(12); r.readBits(2); break; // LootSpawner (unused)
          case 5: { // DeadBody
            const p = r.readMapPos(16);
            bodies.push({ id: objId, x: +p.x.toFixed(1), y: +p.y.toFixed(1) });
            break;
          }
          case 6: { // Building: ceilingDead, occupied, ceilingDamaged, hasPuzzle [solved, errSeq]
            r.readBits(3);
            if (r.readBoolean()) { r.readBits(1); r.readBits(7); }
            break;
          }
          case 7: case 8: break; // Structure, Decal: nothing in the partial data
          case 9: r.readMapPos(16); r.readBits(10); r.readBits(14); break; // Projectile
          case 10: r.readMapPos(16); r.readBits(8); break; // Smoke
          case 11: r.readBits(8); break; // Airdrop
          default: throw new RangeError('unknown object type');
        }
      };
      const readFull = (objType) => {
        switch (objType) {
          case 1: { // Player
            r.readBits(50); // outfit, backpack, helmet, chest, activeWeapon (10 bits each)
            r.readBits(2); r.readBits(2); // layer, dead+downed
            r.readBits(4); r.readBits(3); // animType, animSeq
            r.readBits(3); r.readBits(3); // actionType, actionSeq
            r.readBits(3); // wearingPan, healEffect, lastStandEffect
            if (r.readBoolean()) { r.readBits(2); r.readBits(10); } // frozen
            if (r.readBoolean()) { r.readBits(2); r.readBits(3); } // haste
            if (r.readBoolean()) r.readBits(10); // action item
            if (r.readBoolean()) r.readBits(8); // scale
            if (r.readBoolean()) r.readBits(10); // role
            if (r.readBoolean()) { // perks
              const n = r.readBits(3);
              for (let i = 0; i < n; i++) { r.readBits(10); r.readBits(1); }
            }
            break;
          }
          case 2: { // Obstacle
            r.readBits(8); r.readBits(12); r.readBits(2); r.readBits(1);
            if (r.readBoolean()) r.readBits(8); // door: open, canUse, locked, seq(5)
            if (r.readBoolean()) r.readBits(8); // button: onOff, canUse, seq(6)
            if (r.readBoolean()) r.readBits(16); // puzzle piece parent
            if (r.readBoolean()) r.readBits(16); // skin player id
            break;
          }
          case 3: { // Loot
            r.readBits(10); r.readBits(8); r.readBits(2); r.readBits(2);
            if (r.readBoolean()) r.readBits(16);
            break;
          }
          case 4: break;
          case 5: r.readBits(8); r.readBits(16); break; // DeadBody
          case 6: r.readMapPos(16); r.readBits(12); r.readBits(2); r.readBits(2); break; // Building
          case 7: { // Structure
            r.readMapPos(16); r.readBits(12); r.readBits(2); r.readBits(2);
            r.readBits(16); r.readBits(16); // two layer object ids
            break;
          }
          case 8: r.readMapPos(16); r.readBits(8); r.readBits(12); r.readBits(2); r.readBits(2); r.readBits(8); break; // Decal
          case 9: r.readBits(10); r.readBits(2); break; // Projectile
          case 10: r.readBits(2); r.readBits(6); break; // Smoke
          case 11: r.readMapPos(16); break; // Airdrop
          default: throw new RangeError('unknown object type');
        }
      };

      try {
        if (flags & 2) {
          const n = r.readUint16();
          if (n > 4000) throw new RangeError('too many objects');
          for (let i = 0; i < n; i++) {
            const objType = r.readUint8();
            const objId = r.readUint16();
            readPart(objType, objId);
            r.readAlignToNextByte();
            readFull(objType);
            r.readAlignToNextByte();
          }
        }
        const partCount = r.readUint16();
        if (partCount > 4000) throw new RangeError('too many objects');
        for (let i = 0; i < partCount; i++) {
          const objType = r.readUint8();
          const objId = r.readUint16();
          readPart(objType, objId);
          r.readAlignToNextByte();
        }
      } catch (_) {
        // Keep what was read before the problem; the zone data after it cannot be trusted.
        state.updateErrors = (state.updateErrors || 0) + 1;
        return { kind: 'update', pos, enemies, loot, bodies, obstacles, gasData: null, gasT: null };
      }

      if (flags & 4) {
        const apid = r.readUint16();
        if (!state.playerId && apid) state.playerId = apid;
      }

      // Active player data (health, boost, zoom, action, inventory, weapons, spectators)
      let gasData = null;
      let gasT = null;
      let healthVal = null;
      let boostVal = null;
      try {
        if (r.readBoolean()) healthVal = Math.round(r.readFloat(0, 100, 8));
        if (r.readBoolean()) boostVal = Math.round(r.readFloat(0, 100, 8));
        if (r.readBoolean()) r.readBits(8);
        if (r.readBoolean()) r.readBits(32);
        if (r.readBoolean()) { // inventory: scope + 25 bag items
          r.readBits(10);
          for (let i = 0; i < 25; i++) { if (r.readBoolean()) r.readBits(9); }
        }
        if (r.readBoolean()) r.readBits(74);
        if (r.readBoolean()) r.readBits(8);
        r.readAlignToNextByte();
        if (flags & 8) {
          const mode = r.readUint8();
          const duration = r.readFloat32();
          const posOld = r.readMapPos(16);
          const posNew = r.readMapPos(16);
          const radOld = r.readFloat(0, 2048, 16);
          const radNew = r.readFloat(0, 2048, 16);
          gasData = { mode, duration, posOld, posNew, radOld, radNew };
        }
        if (flags & 16) gasT = r.readFloat(0, 1, 16);
      } catch (_) { gasData = null; gasT = null; }

      return { kind: 'update', pos, enemies, loot, bodies, obstacles, gasData, gasT, health: healthVal, boost: boostVal };
    }

    return null;
  }

  // The game packs several messages into one frame: Update first, then Kill / GameOver /
  // PlayerStats and so on. Reading all of the Update just to find them is fragile, so the end-of-match
  // messages are located by their exact layout and our own player id.
  function scanTrailingStats(bytes, playerId) {
    const out = [];
    const n = bytes.length;
    if (!playerId || n < 12) return out;
    const lo = playerId & 255, hi = (playerId >> 8) & 255;
    for (let i = 1; i < n - 10; i++) {
      const b = bytes[i];
      if (b === 14 && bytes[i + 1] === lo && bytes[i + 2] === hi && i + 11 <= n && bytes[i + 6] <= 1) {
        const row = {
          playerId,
          timeAlive: bytes[i + 3] | (bytes[i + 4] << 8),
          kills: bytes[i + 5],
          dead: bytes[i + 6] === 1,
          damageDealt: bytes[i + 7] | (bytes[i + 8] << 8),
          damageTaken: bytes[i + 9] | (bytes[i + 10] << 8),
        };
        if (row.damageDealt < 30000 && row.damageTaken < 30000 && row.timeAlive < 7200) out.push({ kind: 'playerstats', row });
      } else if (b === 8) {
        const count = bytes[i + 5];
        if (count < 1 || count > 80 || bytes[i + 3] > 1 || i + 6 + count * 10 > n) continue;
        const rows = [];
        let ok = true, mine = false;
        for (let k = 0; k < count; k++) {
          const o = i + 6 + k * 10;
          if (bytes[o + 5] > 1) { ok = false; break; }
          const row = {
            playerId: bytes[o] | (bytes[o + 1] << 8),
            timeAlive: bytes[o + 2] | (bytes[o + 3] << 8),
            kills: bytes[o + 4],
            dead: bytes[o + 5] === 1,
            damageDealt: bytes[o + 6] | (bytes[o + 7] << 8),
            damageTaken: bytes[o + 8] | (bytes[o + 9] << 8),
          };
          if (row.playerId === playerId) mine = true;
          rows.push(row);
        }
        if (ok && mine && bytes[i + 2] <= 100) out.push({ kind: 'gameover', teamRank: bytes[i + 2], rows });
      }
    }
    return out;
  }

  function loadMatchHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(MATCH_HISTORY_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function compactSummaryForStorage(summary) {
    // Keep stored summary comfortably inside localStorage quota while preserving trails, enemies, and loot.
    const trail = (summary.trail || []).filter((_, i, a) => a.length <= 700 || i === a.length - 1 || i % Math.ceil(a.length / 700) === 0);
    const enemySnaps = (summary.enemySnaps || []).filter((_, i, a) => a.length <= 450 || i === a.length - 1 || i % Math.ceil(a.length / 450) === 0);
    const hpSamples = (summary.hpSamples || []).filter((_, i, a) => a.length <= 200 || i === a.length - 1 || i % Math.ceil(a.length / 200) === 0);
    const feedEvents = (summary.feedEvents || []).slice(0, 180);
    const weaponTimeline = (summary.weaponTimeline || []).slice(0, 100);
    const lootItems = (summary.lootItems || []).slice(0, 320);
    const obstacles = (summary.obstacles || []).slice(0, 350);
    const mapCopy = summary.map ? { ...summary.map, objs: (summary.map.objs || []).slice(0, 900) } : undefined;
    return { ...summary, map: mapCopy, trail, enemySnaps, hpSamples, feedEvents, weaponTimeline, lootItems, obstacles };
  }

  function saveMatchSummaryToHistory(summary) {
    if (!summary || (!summary.trail?.length && !summary.durationMs)) return;
    const compact = compactSummaryForStorage(summary);
    const list = loadMatchHistory().filter((m) => m && m.id !== compact.id);
    list.unshift(compact);
    if (list.length > MAX_MATCH_HISTORY) list.length = MAX_MATCH_HISTORY;
    try {
      localStorage.setItem(MATCH_HISTORY_KEY, JSON.stringify(list));
    } catch (_) {
      while (list.length > 2) {
        list.pop();
        try { localStorage.setItem(MATCH_HISTORY_KEY, JSON.stringify(list)); break; } catch (_) {}
      }
    }
  }

  function clearMatchHistory() {
    try { localStorage.removeItem(MATCH_HISTORY_KEY); } catch (_) {}
  }

  function extractMatchSummaryFromPackets(packets, meta = {}, createdAt = Date.now(), durationMs = 0) {
    const state = { playerId: 0, teamMode: 1, map: null };
    const trail = [];
    const enemySnaps = [];
    const lootMap = new Map();
    const bodyMap = new Map();
    const obsMap = new Map();
    const gasSnaps = [];
    let lastPos = null;
    let lastTrailT = -1000;
    let lastEnemyT = -1000;
    let lastGasT = -1000;
    const hpSamples = [];
    const feedEvents = [];
    let lastHpR = 100, lastBoostR = 0, lastHpTR = -1000, lastZoneMR = null, droppedR = false;
    let curGas = null;
    let curGasVal = 0;
    let kills = Number(meta?.kills) || 0;
    let placement = String(meta?.placement || '');
    let damageDealt = 0;
    let damageTaken = 0;
    let timeAlive = Math.round((durationMs || 0) / 1000);

    for (const pkt of packets || []) {
      const bytes = normalizePacketBytes(pkt?.d);
      if (!bytes.length) continue;
      const t = Math.max(0, Number(pkt.t) || 0);
      let decoded = null;
      try { decoded = decodeSurvevPacket(bytes, state); } catch (_) { decoded = null; }
      {
        for (const ex of scanTrailingStats(bytes, state.playerId)) {
          if (ex.kind === 'gameover') {
            if (!placement && ex.teamRank > 0) placement = `#${ex.teamRank}`;
            const mine = ex.rows.find((row) => row.playerId === state.playerId) || ex.rows[0];
            if (mine) {
              damageDealt = Math.max(damageDealt, mine.damageDealt || 0);
              damageTaken = Math.max(damageTaken, mine.damageTaken || 0);
              kills = Math.max(kills, mine.kills || 0);
              if (mine.timeAlive > 0) timeAlive = mine.timeAlive;
            }
          } else {
            damageDealt = Math.max(damageDealt, ex.row.damageDealt || 0);
            damageTaken = Math.max(damageTaken, ex.row.damageTaken || 0);
            kills = Math.max(kills, ex.row.kills || 0);
            if (ex.row.timeAlive > 0) timeAlive = ex.row.timeAlive;
          }
        }
      }
      if (!decoded) continue;

      if (decoded.kind === 'gameover') {
        if (!placement && decoded.teamRank > 0) placement = `#${decoded.teamRank}`;
        const mine = decoded.rows.find((row) => row.playerId === state.playerId) || decoded.rows[0];
        if (mine) {
          damageDealt = Math.max(damageDealt, mine.damageDealt || 0);
          damageTaken = Math.max(damageTaken, mine.damageTaken || 0);
          kills = Math.max(kills, mine.kills || 0);
          if (mine.timeAlive > 0) timeAlive = mine.timeAlive;
        }
      } else if (decoded.kind === 'playerstats') {
        if (!state.playerId || decoded.row.playerId === state.playerId) {
          damageDealt = Math.max(damageDealt, decoded.row.damageDealt || 0);
          damageTaken = Math.max(damageTaken, decoded.row.damageTaken || 0);
          kills = Math.max(kills, decoded.row.kills || 0);
          if (decoded.row.timeAlive > 0) timeAlive = decoded.row.timeAlive;
        }
      } else if (decoded.kind === 'update') {
        if (decoded.pos) {
          if (!droppedR) {
            droppedR = true;
            const poi = findNearestPoiForMap(state.map, decoded.pos.x, decoded.pos.y);
            feedEvents.push({ t, cat: 'move', icon: '🚀', text: poi ? `Dropped near ${poi}` : 'Dropped into the match' });
          }
          const dist = lastPos ? Math.hypot(decoded.pos.x - lastPos.x, decoded.pos.y - lastPos.y) : 999;
          if (t - lastTrailT >= 250 || dist >= 2.5) {
            lastPos = decoded.pos;
            lastTrailT = t;
            trail.push({ t, x: +decoded.pos.x.toFixed(2), y: +decoded.pos.y.toFixed(2) });
          }
        }
        if (decoded.health != null || decoded.boost != null) {
          const hp = decoded.health != null ? decoded.health : lastHpR;
          const ad = decoded.boost != null ? decoded.boost : lastBoostR;
          const dHp = hp - lastHpR;
          if (dHp <= -8 && lastHpR > 0 && feedEvents.length < 180) feedEvents.push({ t, cat: 'combat', icon: '🩸', text: `Took ${Math.abs(dHp)} dmg (${hp}% HP)` });
          else if (dHp >= 10 && feedEvents.length < 180) feedEvents.push({ t, cat: 'move', icon: '🩹', text: `Healed +${dHp} HP (${hp}% HP)` });
          if (Math.abs(hp - lastHpR) >= 2 || Math.abs(ad - lastBoostR) >= 3 || t - lastHpTR >= 2000) {
            lastHpTR = t; hpSamples.push({ t, hp, ad });
          }
          lastHpR = hp; lastBoostR = ad;
        }
        if (decoded.gasData && decoded.gasData.mode !== lastZoneMR && feedEvents.length < 180) {
          if (decoded.gasData.mode === 2) feedEvents.push({ t, cat: 'zone', icon: '☣️', text: 'Red zone closing' });
          else if (decoded.gasData.mode === 1 && lastZoneMR != null) feedEvents.push({ t, cat: 'zone', icon: '🟢', text: 'New safe zone holding' });
          lastZoneMR = decoded.gasData.mode;
        }
        if (decoded.enemies?.length && t - lastEnemyT >= 350) {
          lastEnemyT = t;
          enemySnaps.push({
            t,
            pts: decoded.enemies.slice(0, 12).map((e) => [e.x, e.y, e.dx, e.dy]),
          });
        }
        for (const lt of decoded.loot || []) {
          const prev = lootMap.get(lt.id);
          if (prev) { prev.lastT = t; prev.x = lt.x; prev.y = lt.y; }
          else if (lootMap.size < 450) lootMap.set(lt.id, { x: lt.x, y: lt.y, firstT: t, lastT: t });
        }
        for (const bd of decoded.bodies || []) {
          if (!bodyMap.has(bd.id) && bodyMap.size < 120) bodyMap.set(bd.id, { x: bd.x, y: bd.y, t });
        }
        for (const ob of decoded.obstacles || []) {
          if (!obsMap.has(ob.id) && obsMap.size < 450) obsMap.set(ob.id, { x: ob.x, y: ob.y, s: ob.s, o: ob.o });
        }
        if (decoded.gasData) curGas = decoded.gasData;
        if (decoded.gasT != null) curGasVal = decoded.gasT;
        if (curGas && (decoded.gasData || (decoded.gasT != null && t - lastGasT >= 600))) {
          lastGasT = t;
          const gt = curGas.mode === 2 ? curGasVal : 0;
          const x = curGas.posOld.x + (curGas.posNew.x - curGas.posOld.x) * gt;
          const y = curGas.posOld.y + (curGas.posNew.y - curGas.posOld.y) * gt;
          const rad = curGas.radOld + (curGas.radNew - curGas.radOld) * gt;
          gasSnaps.push({ t, x: +x.toFixed(1), y: +y.toFixed(1), r: +rad.toFixed(1), mode: curGas.mode, nx: +curGas.posNew.x.toFixed(1), ny: +curGas.posNew.y.toFixed(1), nr: +curGas.radNew.toFixed(1) });
        }
      }
    }

    const weapons = Array.isArray(meta?.weapons)
      ? meta.weapons.map((name) => ({ name: String(name), shots: 0, kills: 0, heldMs: 0 }))
      : [];

    return {
      id: 'm_' + createdAt,
      createdAt,
      durationMs: Math.max(durationMs || 0, timeAlive * 1000, trail.length ? trail[trail.length - 1].t : 0),
      mapName: state.map?.mapName || 'main',
      map: state.map || { mapName: 'main', seed: 1, width: 720, height: 720, shoreInset: 48, grassInset: 18, rivers: [], places: [], objs: [] },
      placement,
      kills,
      damageDealt,
      damageTaken,
      timeAlive,
      trail,
      enemySnaps,
      hpSamples,
      feedEvents,
      weaponTimeline: [],
      lootItems: [...lootMap.values()],
      bodies: [...bodyMap.values()],
      obstacles: [...obsMap.values()],
      gasSnaps,
      killEvents: [],
      weapons,
      fromReplay: true,
    };
  }

  function findNearestPoiForMap(map, x, y, maxDist = 145) {
    if (!map?.places?.length || !Number.isFinite(x) || !Number.isFinite(y)) return '';
    const mw = Math.max(200, Number(map.width) || 720), mh = Math.max(200, Number(map.height) || 720);
    let best = '', bestD = maxDist;
    for (const pl of map.places) {
      if (!pl?.name) continue;
      const d = Math.hypot(x - pl.x * mw, y - (mh - pl.y * mh));
      if (d < bestD) { bestD = d; best = pl.name; }
    }
    return best;
  }

  const matchTracker = {
    active: false, id: '', snapMatchId: 0, createdAt: 0, startPerf: 0, lastPollAt: 0,
    lastActiveWeapon: '', lastClipAmmo: null, lastPos: null,
    lastTrailT: -1000, lastEnemyT: -1000, lastGasT: -1000, lastHpSampleT: -1000,
    lastHp: 100, lastBoost: 0, lastEnemyCount: 0, lastEnemyFeedT: -10000,
    shotBurstWeapon: '', shotBurstCount: 0, shotBurstAt: 0,
    droppedLogged: false, endLogged: false, lastZoneMode: null, seenKillfeed: new Set(),
    curGas: null, curGasVal: 0, pktState: { playerId: 0, teamMode: 1, map: null },
    trail: [], enemySnaps: [], hpSamples: [], feedEvents: [], weaponTimeline: [],
    lootMap: new Map(), bodyMap: new Map(), obsMap: new Map(), gasSnaps: [], killEvents: [],
    weapons: Object.create(null), kills: 0, placement: '', damageDealt: 0, damageTaken: 0,
    timeAlive: 0, finalized: false, lastSummary: null, pillDismissed: false,

    start() {
      const nowMs = Date.now();
      this.active = true; this.id = 'm_' + nowMs; this.createdAt = nowMs; this.snapMatchId = nowMs;
      try { window.__DANONANE_NEW_MATCH__?.(nowMs); } catch (_) {}
      this.startPerf = performance.now(); this.lastPollAt = this.startPerf;
      this.lastActiveWeapon = ''; this.lastClipAmmo = null; this.lastPos = null;
      this.lastTrailT = -1000; this.lastEnemyT = -1000; this.lastGasT = -1000; this.lastHpSampleT = -1000;
      this.lastHp = 100; this.lastBoost = 0; this.lastEnemyCount = 0; this.lastEnemyFeedT = -10000;
      this.shotBurstWeapon = ''; this.shotBurstCount = 0; this.shotBurstAt = 0;
      this.droppedLogged = false; this.endLogged = false; this.lastZoneMode = null; this.seenKillfeed = new Set();
      this.curGas = null; this.curGasVal = 0; this.pktState = { playerId: 0, teamMode: 1, map: null };
      this.trail = []; this.enemySnaps = []; this.hpSamples = [{ t: 0, hp: 100, ad: 0 }]; this.feedEvents = []; this.weaponTimeline = [];
      this.lootMap = new Map(); this.bodyMap = new Map(); this.obsMap = new Map(); this.gasSnaps = [];
      window.__DN_GAS__ = null; this.killEvents = []; this.weapons = Object.create(null);
      this.kills = 0; this.placement = ''; this.damageDealt = 0; this.damageTaken = 0; this.timeAlive = 0;
      this.finalized = false; this.endScreenLogged = false; this.frames = 0; this.noIdFrames = 0; this.pillDismissed = false;
      if (ui.matchPill) ui.matchPill.hidden = true;
      this.updateLiveFeedHud();
    },

    pushFeed(cat, icon, text, tOverride = null, extra = {}) {
      const t = tOverride != null ? tOverride : Math.max(0, Math.round(performance.now() - this.startPerf));
      if (this.feedEvents.length < 240) this.feedEvents.push({ t, cat, icon, text, ...extra });
      this.updateLiveFeedHud();
    },

    flushShotBurst() {
      if (this.shotBurstCount > 0 && this.shotBurstWeapon) {
        const n = this.shotBurstCount, w = this.shotBurstWeapon;
        const t = Math.max(0, Math.round(this.shotBurstAt - this.startPerf));
        this.shotBurstCount = 0;
        this.pushFeed('combat', '💥', `Fired ${n} shot${n === 1 ? '' : 's'} (${w})`, t);
      }
    },

    updateLiveFeedHud() {
      if (!ui.liveFeed) return;
      const show = !!S.hud.liveFeed && ((this.active && !!net.gameWs && !replay.active) || menuOpen);
      ui.liveFeed.hidden = !show;
      if (!show) return;
      const poi = this.lastPos ? findNearestPoiForMap(this.pktState.map, this.lastPos.x, this.lastPos.y) : '';
      const zoneTxt = this.curGas ? (this.curGas.mode === 2 ? 'Closing' : 'Holding') : 'Safe';
      if (ui.liveFeedMeta) ui.liveFeedMeta.textContent = `❤️ ${this.lastHp}% · ⚡ ${this.lastBoost}%${poi ? ' · 📍 ' + poi : ''} · ☣ ${zoneTxt}`;
      if (ui.liveFeedRows) {
        const recent = this.feedEvents.slice(-5);
        ui.liveFeedRows.replaceChildren(...(recent.length ? recent.map((ev) => h('div', { class: 'lf-row ' + (ev.cat || 'move') }, h('span', { class: 'lf-t' }, fmtShortDuration(ev.t)), h('span', { class: 'lf-msg' }, `${ev.icon} ${ev.text}`))) : [h('div', { class: 'lf-empty' }, net.gameWs ? 'Waiting for match activity…' : 'Live Feed activates in-match')]));
      }
    },

    applyEndStats(decoded) {
      if (decoded.kind === 'gameover') {
        if (decoded.teamRank > 0) this.placement = `#${decoded.teamRank}`;
        const mine = decoded.rows.find((row) => row.playerId === this.pktState.playerId) || decoded.rows[0];
        if (mine) {
          this.damageDealt = Math.max(this.damageDealt, mine.damageDealt || 0);
          this.damageTaken = Math.max(this.damageTaken, mine.damageTaken || 0);
          this.kills = Math.max(this.kills, mine.kills || 0);
          if (mine.timeAlive > 0) this.timeAlive = mine.timeAlive;
        }
        addDebugLog(`Match stats: ${this.placement || '?'} · ${this.damageDealt} dealt · ${this.damageTaken} taken · ${this.kills} kills`);
        this.finalize(true);
      } else if (decoded.kind === 'playerstats') {
        if (!this.pktState.playerId || decoded.row.playerId === this.pktState.playerId) {
          this.damageDealt = Math.max(this.damageDealt, decoded.row.damageDealt || 0);
          this.damageTaken = Math.max(this.damageTaken, decoded.row.damageTaken || 0);
          this.kills = Math.max(this.kills, decoded.row.kills || 0);
          if (decoded.row.timeAlive > 0) this.timeAlive = decoded.row.timeAlive;
          addDebugLog(`Player stats: ${this.damageDealt} dealt · ${this.damageTaken} taken · ${this.kills} kills`);
        }
      }
    },

    onPacket(raw) {
      if (!this.active) return;
      const bytes = normalizePacketBytes(raw);
      if (!bytes.length) return;
      const t = Math.max(0, Math.round(performance.now() - this.startPerf));
      let decoded = null;
      try { decoded = decodeSurvevPacket(bytes, this.pktState); } catch (_) { decoded = null; }
      this.frames = (this.frames || 0) + 1;
      if (!this.pktState.playerId && decoded && decoded.kind === 'update') this.noIdFrames = (this.noIdFrames || 0) + 1;
      for (const extra of scanTrailingStats(bytes, this.pktState.playerId)) this.applyEndStats(extra);
      if (!decoded) return;

      if (decoded.kind === 'map') {
        net.mapSeedKey = `${decoded.map.mapName}:${decoded.map.seed}:${decoded.map.width}x${decoded.map.height}`;
        syncEmoteRelay();
        addDebugLog(`Map decoded: ${decoded.map.mapName} (${decoded.map.width}x${decoded.map.height}, ${decoded.map.rivers.length} rivers, ${decoded.map.places.length} places, ${decoded.map.objs.length} objs)`);
      } else if (decoded.kind === 'gameover' || decoded.kind === 'playerstats') {
        this.applyEndStats(decoded);
      } else if (decoded.kind === 'update') {
        if (decoded.pos) {
          if (!this.droppedLogged) {
            this.droppedLogged = true;
            const poi = findNearestPoiForMap(this.pktState.map, decoded.pos.x, decoded.pos.y);
            this.pushFeed('move', '🚀', poi ? `Dropped near ${poi}` : 'Dropped into the match', t);
          }
          const dist = this.lastPos ? Math.hypot(decoded.pos.x - this.lastPos.x, decoded.pos.y - this.lastPos.y) : 999;
          if (t - this.lastTrailT >= 250 || dist >= 2.5) {
            this.lastPos = decoded.pos;
            this.lastTrailT = t;
            this.trail.push({ t, x: +decoded.pos.x.toFixed(2), y: +decoded.pos.y.toFixed(2) });
          }
        }
        if (decoded.health != null || decoded.boost != null) {
          const hp = decoded.health != null ? decoded.health : this.lastHp;
          const ad = decoded.boost != null ? decoded.boost : this.lastBoost;
          const dHp = hp - this.lastHp;
          if (dHp <= -8 && this.lastHp > 0) this.pushFeed('combat', '🩸', `Took ${Math.abs(dHp)} dmg (${hp}% HP)`, t);
          else if (dHp >= 10) this.pushFeed('move', '🩹', `Healed +${dHp} HP (${hp}% HP)`, t);
          if (Math.abs(hp - this.lastHp) >= 2 || Math.abs(ad - this.lastBoost) >= 3 || t - this.lastHpSampleT >= 2000) {
            this.lastHpSampleT = t; this.hpSamples.push({ t, hp, ad });
          }
          this.lastHp = hp; this.lastBoost = ad;
        }
        if (decoded.enemies?.length && t - this.lastEnemyT >= 350) {
          this.lastEnemyT = t;
          this.enemySnaps.push({ t, pts: decoded.enemies.slice(0, 12).map((e) => [e.x, e.y, e.dx, e.dy]) });
          if (this.lastEnemyCount === 0 || t - this.lastEnemyFeedT >= 8000) {
            this.lastEnemyFeedT = t;
            const poi = this.lastPos ? findNearestPoiForMap(this.pktState.map, this.lastPos.x, this.lastPos.y) : '';
            const n = decoded.enemies.length;
            this.pushFeed('move', '👀', `Spotted ${n} ${n === 1 ? 'enemy' : 'enemies'}${poi ? ' near ' + poi : ''}`, t);
          }
        }
        this.lastEnemyCount = decoded.enemies ? decoded.enemies.length : 0;
        for (const lt of decoded.loot || []) {
          const prev = this.lootMap.get(lt.id);
          if (prev) { prev.lastT = t; prev.x = lt.x; prev.y = lt.y; }
          else if (this.lootMap.size < 450) this.lootMap.set(lt.id, { x: lt.x, y: lt.y, firstT: t, lastT: t });
        }
        for (const bd of decoded.bodies || []) {
          if (!this.bodyMap.has(bd.id) && this.bodyMap.size < 120) this.bodyMap.set(bd.id, { x: bd.x, y: bd.y, t });
        }
        for (const ob of decoded.obstacles || []) {
          if (!this.obsMap.has(ob.id) && this.obsMap.size < 450) this.obsMap.set(ob.id, { x: ob.x, y: ob.y, s: ob.s, o: ob.o });
        }
        if (decoded.gasData) {
          this.curGas = decoded.gasData;
          if (decoded.gasData.mode !== this.lastZoneMode) {
            if (decoded.gasData.mode === 2) this.pushFeed('zone', '☣️', 'Red zone closing', t);
            else if (decoded.gasData.mode === 1 && this.lastZoneMode != null) this.pushFeed('zone', '🟢', 'New safe zone holding', t);
            this.lastZoneMode = decoded.gasData.mode;
          }
        }
        if (decoded.gasT != null) this.curGasVal = decoded.gasT;
        if (this.curGas && (decoded.gasData || (decoded.gasT != null && t - this.lastGasT >= 600))) {
          this.lastGasT = t;
          const gt = this.curGas.mode === 2 ? this.curGasVal : 0;
          const x = this.curGas.posOld.x + (this.curGas.posNew.x - this.curGas.posOld.x) * gt;
          const y = this.curGas.posOld.y + (this.curGas.posNew.y - this.curGas.posOld.y) * gt;
          const rad = this.curGas.radOld + (this.curGas.radNew - this.curGas.radOld) * gt;
          this.gasSnaps.push({ t, x: +x.toFixed(1), y: +y.toFixed(1), r: +rad.toFixed(1), mode: this.curGas.mode, nx: +this.curGas.posNew.x.toFixed(1), ny: +this.curGas.posNew.y.toFixed(1), nr: +this.curGas.radNew.toFixed(1) });
          try { window.__DN_GAS__ = Object.assign({}, this.gasSnaps[this.gasSnaps.length - 1], { mw: this.pktState.map?.width || 720, mh: this.pktState.map?.height || 720, mid: this.id }); } catch (_) {}
        }
      }
    },

    ensureWeapon(name) {
      if (!name) return null;
      if (!this.weapons[name]) {
        this.weapons[name] = { name, shots: 0, kills: 0, heldMs: 0 };
      }
      return this.weapons[name];
    },

    recordKill(killNum) {
      if (!this.active) return;
      this.kills = Math.max(this.kills, killNum);
      const t = Math.max(0, Math.round(performance.now() - this.startPerf));
      const wName = this.lastActiveWeapon || 'Unknown';
      const wRec = this.ensureWeapon(wName);
      if (wRec) wRec.kills++;
      this.killEvents.push({ t, killNum, weapon: wName, x: this.lastPos ? +this.lastPos.x.toFixed(2) : null, y: this.lastPos ? +this.lastPos.y.toFixed(2) : null });
      const poi = this.lastPos ? findNearestPoiForMap(this.pktState.map, this.lastPos.x, this.lastPos.y) : '';
      this.flushShotBurst();
      this.pushFeed('combat', '💀', `Kill #${killNum}${wName !== 'Unknown' ? ' · ' + wName : ''}${poi ? ' near ' + poi : ''}`, t, { kill: true });
    },

    pollDom() {
      if (!this.active || replay.active) { this.updateLiveFeedHud(); return; }
      const now = performance.now();
      const t = Math.max(0, Math.round(now - this.startPerf));
      const dt = clamp(Math.round(now - this.lastPollAt), 0, 1000);
      this.lastPollAt = now;
      if (this.shotBurstCount > 0 && now - this.shotBurstAt > 950) this.flushShotBurst();

      const slots = [...document.querySelectorAll('.ui-weapon-switch')];
      let activeSlot = slots.find((el) => el.classList.contains('active') || el.classList.contains('selected'));
      if (!activeSlot && slots.length) {
        activeSlot = slots.reduce((best, el) => {
          const op = parseFloat(getComputedStyle(el).opacity || '0');
          return !best || op > best.op ? { el, op } : best;
        }, null)?.el || null;
      }
      const wName = activeSlot?.querySelector('.ui-weapon-name')?.textContent?.trim() || '';
      if (wName) {
        const wRec = this.ensureWeapon(wName);
        if (wRec) wRec.heldMs += dt;
        if (wName !== this.lastActiveWeapon) {
          this.flushShotBurst();
          this.weaponTimeline.push({ t, name: wName });
          if (wName !== 'Fists') this.pushFeed('move', '🔫', `Equipped ${wName}`, t);
        }
        const clipEl = document.getElementById('ui-current-clip') || document.querySelector('.ui-ammo-in-clip, #ui-ammo-current');
        const clipVal = clipEl ? parseInt(clipEl.textContent || '', 10) : NaN;
        if (wName === this.lastActiveWeapon && !isNaN(clipVal) && this.lastClipAmmo != null && clipVal < this.lastClipAmmo) {
          const diff = this.lastClipAmmo - clipVal;
          if (diff > 0 && diff <= 12 && wRec) {
            wRec.shots += diff;
            if (this.shotBurstWeapon !== wName) { this.flushShotBurst(); this.shotBurstWeapon = wName; }
            this.shotBurstCount += diff; this.shotBurstAt = now;
          }
        }
        this.lastClipAmmo = isNaN(clipVal) ? null : clipVal;
        this.lastActiveWeapon = wName;
      }

      const kfWrap = document.getElementById('ui-killfeed-wrapper');
      if (kfWrap && this.seenKillfeed.size < 90) {
        for (const el of kfWrap.querySelectorAll('.killfeed-text, .killfeed-div')) {
          if (el.classList.contains('killfeed-div') && el.querySelector('.killfeed-text')) continue;
          const line = (el.textContent || '').replace(/\s+/g, ' ').trim();
          if (!line || line.length < 3 || this.seenKillfeed.has(line)) continue;
          this.seenKillfeed.add(line);
          this.pushFeed('combat', '📰', line.slice(0, 72), t);
        }
      }

      if (bars.hp && t - this.lastHpSampleT >= 1500) {
        const hpRaw = parseFloat(bars.hp.style.width || '');
        if (!isNaN(hpRaw)) {
          this.lastHp = clamp(Math.round(hpRaw), 0, 100);
          this.lastHpSampleT = t;
          this.hpSamples.push({ t, hp: this.lastHp, ad: this.lastBoost });
        }
      }
      this.updateLiveFeedHud();

      const statsBox = document.getElementById('ui-stats') || document.getElementById('ui-stats-container') || document.querySelector('.ui-stats-container');
      if (statsBox && isVisibleEl(statsBox)) {
        const rankEl = document.querySelector('#ui-stats-header .ui-stats-header-value, .ui-stats-header-rank, #ui-stats-rank');
        const rankTxt = rankEl?.textContent?.trim() || '';
        const rankMatch = rankTxt.match(/#\d+/);
        if (!this.placement && rankMatch) {
          this.placement = rankMatch[0];
        } else if (!this.placement) {
          const winBanner = document.getElementById('ui-stats-logo');
          if (winBanner && isVisibleEl(winBanner) && /winner|chicken/i.test(winBanner.textContent || '')) {
            this.placement = '#1';
          }
        }
        const playerCard = statsBox.querySelector('.ui-stats-info-player.ui-stats-info-status') || statsBox.querySelector('.ui-stats-info-player') || statsBox;
        const txt = playerCard.textContent || statsBox.textContent || '';
        // Each stat is a pair of divs inside .ui-stats-info: [label][value]
        const pairs = [...playerCard.querySelectorAll('.ui-stats-info')].map((el) => ({
          label: (el.children[0]?.textContent || '').trim(),
          value: (el.children[1]?.textContent || '').trim(),
        }));
        const num = (v) => parseInt(String(v).replace(/[^\d]/g, ''), 10) || 0;
        const find = (re) => pairs.find((p) => re.test(p.label));
        const dealt = find(/dealt/i), taken = find(/taken/i), alive = find(/surviv|alive/i), killsP = find(/kill/i);
        let dd = dealt ? num(dealt.value) : 0;
        let dt2 = taken ? num(taken.value) : 0;
        if (!dealt) { const m = txt.match(/Damage\s*Dealt[:\s]*([\d,]+)/i) || txt.match(/([\d,]+)\s*Damage\s*Dealt/i); if (m) dd = num(m[1]); }
        if (!taken) { const m = txt.match(/Damage\s*Taken[:\s]*([\d,]+)/i) || txt.match(/([\d,]+)\s*Damage\s*Taken/i); if (m) dt2 = num(m[1]); }
        this.damageDealt = Math.max(this.damageDealt, dd);
        this.damageTaken = Math.max(this.damageTaken, dt2);
        if (killsP) this.kills = Math.max(this.kills, num(killsP.value));
        if (alive) {
          const tm = alive.value.match(/(\d+):(\d+)/);
          if (tm && !this.timeAlive) this.timeAlive = parseInt(tm[1], 10) * 60 + parseInt(tm[2], 10);
        }
        if (!this.endScreenLogged) {
          this.endScreenLogged = true;
          addDebugLog(`End screen read: ${this.placement || '?'} · ${this.damageDealt} dealt · ${this.damageTaken} taken · ${pairs.length} stat rows`);
        }
        this.finalize(true);
      }
    },

    buildSummary() {
      const durationMs = Math.max(
        this.timeAlive * 1000,
        this.trail.length ? this.trail[this.trail.length - 1].t : 0,
        Math.round(performance.now() - this.startPerf)
      );
      const weapons = Object.values(this.weapons)
        .filter((w) => w.name && (w.shots > 0 || w.kills > 0 || w.heldMs >= 1500))
        .sort((a, b) => (b.kills - a.kills) || (b.shots - a.shots) || (b.heldMs - a.heldMs));
      return {
        id: this.id || ('m_' + Date.now()),
        snapMatchId: this.snapMatchId || (window.__DANONANE_MAP_ENGINE__?.getCurrentMatchId?.() || 0),
        createdAt: this.createdAt || Date.now(),
        durationMs,
        mapName: this.pktState.map?.mapName || 'main',
        map: this.pktState.map || { mapName: 'main', seed: 1, width: 720, height: 720, shoreInset: 48, grassInset: 18, rivers: [], places: [], objs: [] },
        placement: this.placement || '',
        kills: this.kills || 0,
        damageDealt: this.damageDealt || 0,
        damageTaken: this.damageTaken || 0,
        timeAlive: this.timeAlive || Math.round(durationMs / 1000),
        trail: this.trail.slice(),
        enemySnaps: this.enemySnaps.slice(),
        hpSamples: this.hpSamples.slice(),
        feedEvents: this.feedEvents.slice(),
        weaponTimeline: this.weaponTimeline.slice(),
        lootItems: [...this.lootMap.values()],
        bodies: [...this.bodyMap.values()],
        obstacles: [...this.obsMap.values()],
        gasSnaps: this.gasSnaps.slice(),
        killEvents: this.killEvents.slice(),
        weapons,
      };
    },

    finalize(showPill = true) {
      if (!this.active) return;
      this.flushShotBurst();
      const pre = this.buildSummary();
      if (!pre.trail.length && pre.durationMs < 3000) return;
      if (!this.endLogged && (this.placement || !net.gameWs)) {
        this.endLogged = true;
        const isW = String(this.placement || '').replace(/[^0-9]/g, '') === '1';
        this.pushFeed('combat', isW ? '🏆' : '⚰️', isW ? 'Winner winner!' : `Eliminated${this.placement ? ' · ' + this.placement : ''}`, pre.durationMs);
      }
      const summary = this.buildSummary();
      this.lastSummary = summary;
      if (!this.finalized) {
        this.finalized = true;
        saveMatchSummaryToHistory(summary);
        if (menuOpen && activeTab === 'extras') renderTab();
      } else {
        saveMatchSummaryToHistory(summary);
      }
      if (showPill && S.ui.postGamePill && !this.pillDismissed && ui.matchPill) {
        const theme = getMapTheme(summary.mapName);
        ui.matchPillText.textContent = `Match Review · ${theme.label}${summary.placement ? ' ' + summary.placement : ''} · ${summary.kills}K`;
        ui.matchPill.hidden = false;
      }
    },

    finish() {
      if (!this.active) return;
      try {
        const sm = this.buildSummary();
        addDebugLog(`Match report: ${this.frames || 0} frames · player id ${this.pktState.playerId || 'unknown'} · ${sm.trail.length} path points · ${sm.gasSnaps.length} zone points · update decode errors ${this.pktState.updateErrors || 0} · stats ${sm.damageDealt}/${sm.damageTaken} · placement ${sm.placement || 'none'}`, sm.damageDealt || sm.placement ? 'info' : 'warn');
      } catch (_) {}
      this.finalize(true);
      this.active = false;
      this.updateLiveFeedHud();
    },
  };

  let mrPlaybackRaf = 0;
  function stopMatchTimelapseLoop() {
    if (typeof mrCleanup === 'function') { const c = mrCleanup; mrCleanup = null; try { c(); } catch (_) {} }
    if (mrPlaybackRaf) {
      cancelAnimationFrame(mrPlaybackRaf);
      mrPlaybackRaf = 0;
    }
  }

  function buildOrganicIslandPoints(minX, minY, maxX, maxY, seed, amp) {
    let s = (Number(seed) || 1337) >>> 0;
    const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const pts = [];
    const segs = 28;
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      pts.push({ x: minX + (maxX - minX) * t, y: maxY + (rand() - 0.5) * amp });
    }
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      pts.push({ x: maxX + (rand() - 0.5) * amp, y: maxY - (maxY - minY) * t });
    }
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      pts.push({ x: maxX - (maxX - minX) * t, y: minY + (rand() - 0.5) * amp });
    }
    for (let i = 0; i < segs; i++) {
      const t = i / segs;
      pts.push({ x: minX + (rand() - 0.5) * amp, y: minY + (maxY - minY) * t });
    }
    return pts;
  }

