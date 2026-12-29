  /* Fixed v2.3.3 In-Game Emote Wheel Tracker (Fixes 0x0 Anchor!) */
  function isWheelVisible(w) {
    if (!w || !w.isConnected) return false;
    let cur = w;
    for (let i = 0; i < 4 && cur && cur.nodeType === 1; i++, cur = cur.parentElement) {
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') === 0) return false;
    }
    // Check child quarter rects because survev.io anchors #ui-emotes as a 0x0 element!
    for (const p of w.querySelectorAll('.ui-emote-parent')) {
      const r = p.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return true;
    }
    const rw = w.getBoundingClientRect();
    return rw.width > 0 && rw.height > 0;
  }

  function getWheelBounds(w) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of w.querySelectorAll('.ui-emote-parent')) {
      const r = p.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        if (r.left < minX) minX = r.left;
        if (r.top < minY) minY = r.top;
        if (r.right > maxX) maxX = r.right;
        if (r.bottom > maxY) maxY = r.bottom;
      }
    }
    if (minX < Infinity) return { width: maxX - minX, height: maxY - minY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
    const r = w.getBoundingClientRect();
    return { width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  }

  function findActiveGameEmoteWheel() {
    const candidates = document.querySelectorAll('#ui-emotes, #ui-emote-wheel, #ui-emotes-wheel, .ui-emote-wheel');
    for (const w of candidates) {
      if (!w || w.id === 'ui-consumables' || w.id === 'customize-emote-wheel' || w.id === 'customize-emote-autos') continue;
      if (w.closest('#modal-customize') || isPingWheelEl(w)) continue;
      if (isWheelVisible(w)) return w;
    }
    for (const p of document.querySelectorAll('.ui-emote-parent')) {
      if (p.closest('#modal-customize, #ui-consumables, #customize-emote-wheel, #customize-emote-autos') || isPingWheelEl(p)) continue;
      const r = p.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && p.parentElement && isWheelVisible(p.parentElement)) return p.parentElement;
    }
    return null;
  }

  function dirFromQuarterEl(el) {
    const k = String(el.dataset?.key || el.dataset?.slot || el.id || el.className || '').toLowerCase();
    if (k.includes('middle')) return 'middle';
    if (k.includes('top')) return 'top';
    if (k.includes('right')) return 'right';
    if (k.includes('bottom')) return 'bottom';
    if (k.includes('left')) return 'left';
    return '';
  }

  function detectHoveredWheelQuarter(wheel, mx, my) {
    if (!wheel) return null;
    const parents = wheel.querySelectorAll('.ui-emote-parent');
    // Layer 1: Native .ui-emote-hl highlight — only trusted when exactly one quarter is highlighted
    // (if every highlight is "visible" by default it tells us nothing).
    const hlHits = [];
    for (const p of parents) {
      const hl = p.querySelector('.ui-emote-hl');
      if (!hl) continue;
      const cs = getComputedStyle(hl);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.15) hlHits.push(p);
    }
    if (hlHits.length === 1) {
      const dir = dirFromQuarterEl(hlHits[0]);
      if (dir) return { dir, info: dir === 'middle' ? null : extractEmoteFromEl(hlHits[0]) };
    }
    // Layer 2: Direct hit-test under cursor
    if (typeof document.elementsFromPoint === 'function') {
      for (const el of document.elementsFromPoint(mx, my)) {
        const p = el.closest?.('.ui-emote-parent');
        if (p && wheel.contains(p)) {
          const dir = dirFromQuarterEl(p);
          if (dir) return { dir, info: dir === 'middle' ? null : extractEmoteFromEl(p) };
        }
      }
    }
    // Layer 3: Exact union-bounds angle math (with center × cancel deadzone)
    const b = getWheelBounds(wheel);
    if (!b.width || !b.height) return null;
    const dx = mx - b.cx, dy = my - b.cy;
    if (Math.hypot(dx, dy) < Math.max(22, b.width * 0.14)) return { dir: 'middle', info: null };
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const dir = (deg >= -135 && deg < -45) ? 'top' : (deg >= -45 && deg < 45) ? 'right' : (deg >= 45 && deg < 135) ? 'bottom' : 'left';
    const matchP = [...parents].find((p) => dirFromQuarterEl(p) === dir);
    return { dir, info: matchP ? extractEmoteFromEl(matchP) : null };
  }

  function updateWheelHoverState(wheel) {
    if (!wheel) return;
    emoteNet.wheelOpen = true;
    const res = detectHoveredWheelQuarter(wheel, emoteNet.mx, emoteNet.my);
    if (!res) return;
    emoteNet.lastHoverDir = res.dir;
    emoteNet.lastHoverAt = Date.now();
    if (res.dir === 'middle') {
      emoteNet.lastHoverKey = '';
      emoteNet.lastHoverName = '';
      return;
    }
    if (res.info && res.info.key) {
      recordEmoteInCatalog(res.info);
      emoteNet.lastHoverKey = res.info.key;
      emoteNet.lastHoverName = res.info.name;
    } else if (res.dir in DIR_TO_SLOT && emoteNet.equippedKeys?.[DIR_TO_SLOT[res.dir]]) {
      emoteNet.lastHoverKey = emoteNet.equippedKeys[DIR_TO_SLOT[res.dir]];
    }
    if (emoteNet.observedWheel !== wheel) {
      if (emoteNet.wheelObserver) emoteNet.wheelObserver.disconnect();
      emoteNet.observedWheel = wheel;
      emoteNet.wheelObserver = new MutationObserver(() => {
        if (emoteNet.wheelOpen && !isWheelVisible(wheel)) {
          emoteNet.wheelOpen = false;
          if (emoteNet.lastHoverDir && emoteNet.lastHoverDir !== 'middle' && Date.now() - emoteNet.lastHoverAt < 900) {
            finishWheelGesture(emoteNet.lastHoverKey, emoteNet.lastHoverDir);
          }
          emoteNet.lastHoverDir = '';
          emoteNet.lastHoverKey = '';
        }
      });
      emoteNet.wheelObserver.observe(wheel, { attributes: true, attributeFilter: ['style', 'class'] });
    }
  }

  /* v2.3.3: trigger from the game's own outgoing emote packet */
  function hookOutgoingEmotes(ws) {
    if (!ws || ws.__dnEmoteHooked || typeof ws.send !== 'function') return;
    ws.__dnEmoteHooked = true;
    emoteNet.seenOutTypes.clear();
    const origSend = ws.send;
    ws.send = function (data) {
      try { inspectOutgoingGamePacket(data); } catch (_) {}
      return origSend.apply(this, arguments);
    };
  }

  function inspectOutgoingGamePacket(data) {
    let b = null;
    if (data instanceof ArrayBuffer) b = new Uint8Array(data);
    else if (ArrayBuffer.isView(data)) b = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    if (!b || !b.length) return;
    const type = b[0];
    emoteNet.outTotal++;
    emoteNet.outCounts.set(type, (emoteNet.outCounts.get(type) || 0) + 1);
    if (!emoteNet.seenOutTypes.has(type)) {
      emoteNet.seenOutTypes.add(type);
      addDebugLog(`Game packet type ${type} first sent (${b.length} bytes)${type === EMOTE_MSG_TYPE ? ' [emote or ping]' : ''}`);
    }
    if (type !== EMOTE_MSG_TYPE || b.length < 7 || b.length > 24) return;
    // Bit layout: 8 type | 16 x | 16 y | 10 emote id | 1 isPing
    // The isPing bit is bit 2 of byte 6. Team pings travel in the same packet as emotes, so
    // they have to be told apart here before anything treats them as an emote.
    const typeId = (b[5] | (b[6] << 8)) & 0x3ff;
    if ((b[6] >> 2) & 1) onOutgoingPing(typeId);
    else onOutgoingEmote(typeId);
  }

  // A team ping is not an emote: it must never play a sound, link an emote, learn an id or ask the
  // player to "teach" anything. All wheel/cursor state captured while the ping wheel was open is dropped
  // so it can't leak into the next real emote.
  function onOutgoingPing(typeId) {
    emoteNet.pingCount++;
    emoteNet.lastPingAt = Date.now();
    clearTimeout(emoteNet.domTimer);
    emoteNet.lastGestureKey = ''; emoteNet.lastGestureDir = ''; emoteNet.lastGestureAt = 0;
    emoteNet.snapKey = ''; emoteNet.snapAt = 0;
    emoteNet.rmbUpAt = 0;
    emoteNet.lastHoverDir = ''; emoteNet.lastHoverKey = ''; emoteNet.lastHoverName = '';
    emoteNet.wheelOpen = false;
    addDebugLog(`Team ping sent (ping id ${typeId}) - ignored by emote sounds`);
  }

  // True for anything that belongs to the ping wheel instead of the emote wheel. Only the element itself
  // and its two nearest ancestors are checked, so a far-away wrapper can never make the emote wheel look like a ping wheel.
  function isPingWheelEl(el) {
    for (let n = el, i = 0; n && n.nodeType === 1 && i < 3; n = n.parentElement, i++) {
      const tag = (n.id || '') + ' ' + (typeof n.className === 'string' ? n.className : '');
      if (/(^|[^a-z])ping/i.test(tag)) return true;
    }
    return false;
  }

  // DOM-structure-agnostic: whatever emote icon is under the cursor right now (the wheel is open at click/release time).
  function snapEmoteAtPoint(x, y) {
    if (typeof document.elementsFromPoint !== 'function') return;
    const els = document.elementsFromPoint(x, y);
    const dbg = [];
    for (const el of els) {
      if (!el || el.closest?.('#Danonane-root, #modal-customize, #pl-loadout-emote-sfx, #pl-lo-backdrop')) continue;
      if (dbg.length < 5) dbg.push((el.tagName || '?').toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''));
      const parent = el.closest?.('.ui-emote-parent');
      if (!parent || parent.closest?.('#modal-customize, #customize-emote-wheel, #customize-emote-autos')) continue;
      const info = extractEmoteFromEl(parent);
      if (info && info.key) {
        emoteNet.snapKey = info.key;
        emoteNet.snapAt = Date.now();
        recordEmoteInCatalog(info);
        const dir = dirFromQuarterEl(parent);
        if (dir && dir !== 'middle') {
          emoteNet.lastGestureKey = info.key;
          emoteNet.lastGestureDir = dir;
          emoteNet.lastGestureAt = Date.now();
        }
        return;
      }
    }
    if (snapWheelGeometric(x, y)) return;
    emoteNet.snapDebug = dbg.join(' > ') + ' | ' + emoteNet.snapGeo;
  }
  // Fallback: find every visible in-game wheel quarter and pick the one under / in the direction of the pointer.
  function snapWheelGeometric(x, y) {
    const parents = [...document.querySelectorAll('.ui-emote-parent')].filter((p) => !p.closest('#modal-customize, #customize-emote-wheel, #customize-emote-autos, #Danonane-root') && !isPingWheelEl(p));
    const vis = parents.map((p) => ({ p, r: p.getBoundingClientRect() })).filter((o) => o.r.width > 0 && o.r.height > 0);
    emoteNet.snapGeo = `emote parents ${parents.length}, visible ${vis.length}`;
    if (!vis.length) return false;
    let hit = vis.find((o) => x >= o.r.left && x <= o.r.right && y >= o.r.top && y <= o.r.bottom);
    if (!hit && vis.length > 1) {
      const cx = vis.reduce((a, o) => a + o.r.left + o.r.width / 2, 0) / vis.length;
      const cy = vis.reduce((a, o) => a + o.r.top + o.r.height / 2, 0) / vis.length;
      const ang = Math.atan2(y - cy, x - cx);
      let bd = Infinity;
      for (const o of vis) {
        const a = Math.atan2(o.r.top + o.r.height / 2 - cy, o.r.left + o.r.width / 2 - cx);
        let d = Math.abs(a - ang); d = Math.min(d, Math.PI * 2 - d);
        if (d < bd) { bd = d; hit = o; }
      }
    }
    if (!hit) return false;
    const info = extractEmoteFromEl(hit.p);
    if (!info || !info.key) return false;
    emoteNet.snapKey = info.key; emoteNet.snapAt = Date.now(); recordEmoteInCatalog(info);
    return true;
  }

  function startEmoteLink(keys) {
    const list = keys.filter(Boolean);
    if (!list.length) { toast('No emotes to link yet - open Loadout → Emotes first.'); return; }
    emoteNet.linkQueue = list.slice();
    toast(`Close this and use "${emoteCatalog.get(list[0])?.name || list[0]}" in a match now`);
  }
  function linkedIdForKey(key) {
    for (const [id, k] of emoteNet.idToKey.entries()) if (k === key) return id;
    return null;
  }

  function dirFromDelta(dx, dy) {
    if (Math.hypot(dx, dy) < 22) return 'middle';
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    return (deg >= -135 && deg < -45) ? 'top' : (deg >= -45 && deg < 45) ? 'right' : (deg >= 45 && deg < 135) ? 'bottom' : 'left';
  }

  // The built-in table for this emote id, or null when the id is unknown or the table has been switched off.
  function getBuiltinEmote(emoteId) {
    if (!isEmoteTableTrusted()) return null;
    return builtinEmoteById.get(emoteId) || null;
  }
  // Switched off once the wheel disagrees with it at least 3 times, and more often than it agrees.
  function isEmoteTableTrusted() {
    return !(emoteNet.tableMismatches >= 3 && emoteNet.tableMismatches > emoteNet.tableMatches);
  }
  function checkEmoteTable(emoteId, observedKey) {
    const row = builtinEmoteById.get(emoteId);
    if (!row || !observedKey) return;
    if (normEmoteKey(row.key) === normEmoteKey(observedKey)) { emoteNet.tableMatches++; return; }
    emoteNet.tableMismatches++;
    addDebugLog(`Emote table disagrees with the wheel for id ${emoteId}: table says "${row.key}", wheel says "${observedKey}"`, 'warn');
    if (!isEmoteTableTrusted() && !emoteNet.tableLoggedBad) {
      emoteNet.tableLoggedBad = true;
      addDebugLog('The game\'s emote ids no longer match the built-in table (the game was probably updated). Using wheel scanning instead for this session.', 'warn');
      toast('Emote ids changed in the game. Falling back to wheel linking until the client is updated.');
    }
  }

  function onOutgoingEmote(emoteId) {
    emoteNet.emoteCount++;
    emoteNet.lastEmoteAt = Date.now();
    if (!S.emoteSfx.enabled || !S.emoteSfx.linkWheel || replay.active) return;
    emoteNet.netSeen = true;
    if (emoteNet.linkQueue.length) {
      const lk = emoteNet.linkQueue.shift();
      emoteNet.idToKey.set(emoteId, lk);
      persistEmoteIdMap();
      const nm = (n) => emoteCatalog.get(n)?.name || n;
      toast(`Linked #${emoteId} → ${nm(lk)}` + (emoteNet.linkQueue.length ? ` · now use: ${nm(emoteNet.linkQueue[0])}` : ''));
      emoteNet.loadoutSig = ''; refreshAllEmoteUIs();
    }
    clearTimeout(emoteNet.domTimer); // the packet is authoritative, drop the delayed wheel-HTML fallback
    const now = Date.now();
    const fresh = now - emoteNet.lastGestureAt < 1500;
    let dir = fresh ? emoteNet.lastGestureDir : '';
    let hoverKey = fresh ? emoteNet.lastGestureKey : '';
    if (!hoverKey && now - emoteNet.snapAt < 1200) hoverKey = emoteNet.snapKey;
    if (!dir && emoteNet.rmbUpAt && now - emoteNet.rmbUpAt < 1200 && emoteNet.rmbUpAt >= emoteNet.rmbDownAt) {
      // No wheel HTML to read: the wheel is centred where the right button went down, so the release angle gives the slot.
      const d = dirFromDelta(emoteNet.rmbUpX - emoteNet.rmbDownX, emoteNet.rmbUpY - emoteNet.rmbDownY);
      if (d !== 'middle') dir = d;
    }
    const eqKey = (dir && dir in DIR_TO_SLOT) ? (emoteNet.equippedKeys?.[DIR_TO_SLOT[dir]] || '') : '';
    const observedKey = hoverKey || (dir && eqKey) || '';
    // The built-in id table is exact, so it decides which emote this was. Whatever the wheel showed is only
    // used to double-check the table: if the live game ever stops agreeing with it, the table is switched off
    // for this session and the older "read the wheel and learn it" behaviour takes over again.
    checkEmoteTable(emoteId, observedKey);
    const builtin = getBuiltinEmote(emoteId);
    // Prefer the current wheel slot when available; saved ID maps can be stale
    // after changing loadout. Learn every confident match automatically.
    let key = (builtin && builtin.key) || observedKey || emoteNet.idToKey.get(emoteId) || '';
    const previousKey = emoteNet.idToKey.get(emoteId);
    if (key && !builtin && previousKey !== key) {
      emoteNet.idToKey.set(emoteId, key);
      persistEmoteIdMap();
      emoteNet.loadoutSig = '';
      refreshAllEmoteUIs();
      addDebugLog('Auto-linked emote id ' + emoteId + ' -> ' + key);
    }
    const idKey = 'id' + emoteId;
    const isNew = !key && !emoteCatalog.has(idKey);
    if (!key) recordEmoteInCatalog({ key: idKey, name: '★ In-game emote #' + emoteId });
    if (!key && emoteNet.snapDebug) addDebugLog('Could not recognise emote; under cursor: ' + emoteNet.snapDebug, 'warn');
    addDebugLog(`Emote packet sent (id ${emoteId}${key ? ', ' + key : ''}${dir ? ', ' + dir : ''}; last click btn ${emoteNet.lastDownBtn} ${emoteNet.lastDownAt ? now - emoteNet.lastDownAt : '?'}ms ago)`);
    if (isNew) { emoteNet.loadoutSig = ''; refreshAllEmoteUIs(); }
    // Only ever nag once per session, and never for pings (those never reach this function).
    if (!key && !getSoundForEmoteKey(idKey) && !emoteNet.toldIds.has(emoteId)) {
      emoteNet.toldIds.add(emoteId);
      if (!emoteNet.toldUnknown) {
        emoteNet.toldUnknown = true;
        toast('Could not recognise that emote automatically. Open Emote Sounds → 🎯 Link wheel to teach it once.');
      }
    }
    triggerEmoteForKeyOrDir(key, dir, idKey);
  }

  // Wheel closed over a quarter: remember it for the packet handler; if no packet ever shows up, fall back to the HTML-based guess.
  function finishWheelGesture(key, dir) {
    emoteNet.lastGestureKey = key || '';
    emoteNet.lastGestureDir = dir || '';
    emoteNet.lastGestureAt = Date.now();
    if (emoteNet.netSeen) return;
    clearTimeout(emoteNet.domTimer);
    emoteNet.domTimer = setTimeout(() => triggerEmoteForKeyOrDir(key, dir), 150);
  }

  function installEmoteHooks() {
    if (emoteNet.hooksInstalled) return;
    emoteNet.hooksInstalled = true;
    bindAudioGestureRetry();
    try {
      const eq = JSON.parse(localStorage.getItem('danonane.equippedEmotes.v1') || '["","","",""]');
      if (Array.isArray(eq) && eq.length === 4) emoteNet.equippedKeys = eq;
    } catch (_) { emoteNet.equippedKeys = ['', '', '', '']; }

    const onTrack = (e) => {
      emoteNet.mx = e.clientX; emoteNet.my = e.clientY;
      if (e.type === 'pointerdown' || e.type === 'mousedown') { emoteNet.lastDownBtn = e.button; emoteNet.lastDownAt = Date.now(); try { snapEmoteAtPoint(e.clientX, e.clientY); } catch (_) {} }
      else if (e.type === 'pointermove' || e.type === 'mousemove') {
        const now = performance.now();
        if (now - emoteNet.lastSnapMoveAt >= 32) {
          emoteNet.lastSnapMoveAt = now;
          try { snapEmoteAtPoint(e.clientX, e.clientY); } catch (_) {}
        }
      }
      if (e.button === 2 && (e.type === 'pointerdown' || e.type === 'mousedown')) {
        emoteNet.rmbDownX = e.clientX; emoteNet.rmbDownY = e.clientY; emoteNet.rmbDownAt = Date.now();
      }
      if (!S.emoteSfx.enabled || !S.emoteSfx.linkWheel || !net.gameWs || replay.active || menuOpen || vanillaModalOpen) return;
      const w = findActiveGameEmoteWheel();
      if (w) updateWheelHoverState(w);
    };
    window.addEventListener('pointerdown', onTrack, { capture: true, passive: true });
    window.addEventListener('mousedown', onTrack, { capture: true, passive: true });
    window.addEventListener('pointermove', onTrack, { capture: true, passive: true });
    window.addEventListener('mousemove', onTrack, { capture: true, passive: true });

    const onRelease = (e) => {
      emoteNet.mx = e.clientX; emoteNet.my = e.clientY;
      if (e.button === 2) { emoteNet.rmbUpX = e.clientX; emoteNet.rmbUpY = e.clientY; emoteNet.rmbUpAt = Date.now(); }
      try { snapEmoteAtPoint(e.clientX, e.clientY); } catch (_) {}
      if (!S.emoteSfx.enabled || !S.emoteSfx.linkWheel || !net.gameWs || replay.active || menuOpen || vanillaModalOpen) return;
      const w = findActiveGameEmoteWheel();
      if (w) updateWheelHoverState(w);
      if (emoteNet.lastHoverDir && emoteNet.lastHoverDir !== 'middle' && Date.now() - emoteNet.lastHoverAt < 900) {
        if (w || emoteNet.wheelOpen) {
          finishWheelGesture(emoteNet.lastHoverKey, emoteNet.lastHoverDir);
          emoteNet.wheelOpen = false;
          emoteNet.lastHoverDir = '';
          emoteNet.lastHoverKey = '';
        }
      }
    };
    window.addEventListener('pointerup', onRelease, true);
    window.addEventListener('mouseup', onRelease, true);

    window.addEventListener('keydown', (e) => {
      if (rebinding || booting || isTypingTarget(e) || replay.active || !S.emoteSfx.enabled || e.repeat) return;
      if (e.altKey && !e.ctrlKey && /^Digit[1-6]$/.test(e.code)) {
        e.preventDefault();
        triggerEmoteSfx(Number(e.code.slice(5)) - 1);
      } else if (/^Numpad[1-6]$/.test(e.code) && !menuOpen && !vanillaModalOpen) {
        triggerEmoteSfx(Number(e.code.slice(6)) - 1);
      }
    }, true);
  }

  function setMenu(open) {
    menuOpen = open;
    root.classList.toggle('open', open);
    if (!open) { setPlaylistModal(false); if (chess.review?.open) closeChessReview(); }
    applyCss();
    if (open) {
      renderedTab = null;
      renderTab();
    }
    readBars();
  }

