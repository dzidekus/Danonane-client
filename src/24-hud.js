  /* Draggable Overlays */
  function statRow(label) {
    const v = h('span', { class: 'v' }, '--');
    return { row: h('div', { class: 'stat' }, h('span', { class: 'k' }, label), v), v };
  }

  // Midnight: a changed counter drops into place.
  const clockFormat = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' });
  function setStat(el, text) {
    if (el.textContent === text) return;
    el.textContent = text;
    if (S.ui.variant !== 'modern') el.animate?.([{ transform: 'translateY(-7px)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
  }

  function placePanel(el, key) {
    if (!el || !S.pos[key]) return;
    const p = S.pos[key];
    const pad = 70;
    el.style.left = clamp(p.x, 0, Math.max(0, innerWidth - pad)) + 'px';
    el.style.top = clamp(p.y, 0, Math.max(0, innerHeight - 40)) + 'px';
    // On the right half of the screen the mini player flips, so the cover sits by the edge.
    if (key === 'musicHud') el.classList.toggle('mirrored', parseFloat(el.style.left) + (el.offsetWidth || 250) / 2 > innerWidth / 2);
  }

  function makeDraggable(el, key, handle) {
    const grabEl = handle || el;
    grabEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, select, input, .x, .pl-btn, .replay-pin')) return;
      if (!menuOpen && key !== 'playlistModal' && key !== 'replayHud') return;

      e.preventDefault();
      e.stopPropagation();
      const start = { x: e.clientX, y: e.clientY, px: S.pos[key].x, py: S.pos[key].y };
      try {
        grabEl.setPointerCapture(e.pointerId);
      } catch (_) {}
      const move = (ev) => {
        S.pos[key].x = Math.round(start.px + ev.clientX - start.x);
        S.pos[key].y = Math.round(start.py + ev.clientY - start.y);
        placePanel(el, key);
      };
      const up = () => {
        grabEl.removeEventListener('pointermove', move);
        grabEl.removeEventListener('pointerup', up);
        grabEl.removeEventListener('pointercancel', up);
        S.pos[key].x = clamp(S.pos[key].x, 0, Math.max(0, innerWidth - 40));
        S.pos[key].y = clamp(S.pos[key].y, 0, Math.max(0, innerHeight - 40));
        placePanel(el, key);
        save();
      };
      grabEl.addEventListener('pointermove', move);
      grabEl.addEventListener('pointerup', up);
      grabEl.addEventListener('pointercancel', up);
    });
  }

  // The grip in the counter box's corner (shown while the menu is open) drags it bigger or smaller.
  function makeResizable(grip, panel) {
    grip.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation(); // not a drag of the whole box
      const startX = e.clientX;
      const startY = e.clientY;
      const startSize = S.hud.statsSize;
      const rect = panel.getBoundingClientRect();
      try {
        grip.setPointerCapture(e.pointerId);
      } catch (_) {}
      const move = (ev) => {
        const grow = Math.max((rect.width + ev.clientX - startX) / rect.width, (rect.height + ev.clientY - startY) / rect.height);
        S.hud.statsSize = Math.round(clamp(startSize * grow, 60, 250));
        panel.style.setProperty('--size', String(S.hud.statsSize / 100));
      };
      const up = () => {
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('pointerup', up);
        grip.removeEventListener('pointercancel', up);
        save();
        if (menuOpen && activeTab === 'hud') renderTab();
      };
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', up);
      grip.addEventListener('pointercancel', up);
    });
    grip.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      S.hud.statsSize = 100;
      panel.style.setProperty('--size', '1');
      save();
      if (menuOpen && activeTab === 'hud') renderTab();
    });
  }

  /* Apply All Settings */
  function applyAll() {
    applyCss();
    if (!root) return;
    const modern = S.ui.variant === 'modern';
    root.classList.toggle('ui-modern', modern);
    if (ui.variantStyle) ui.variantStyle.textContent = EMOTE_CSS + MODERN_CSS + (modern ? '' : CLASSIC_CSS);
    root.style.setProperty('--accent', S.accent);
    root.style.setProperty('--scale', String(S.hud.scale / 100));
    root.style.setProperty('--ui-scale', String(clamp(S.ui.scale || 100, 50, 200) / 100));
    ui.stats.classList.toggle('row', !S.hud.statsVertical);
    ui.stats.classList.toggle('nobars', !S.hud.pingBars);
    ui.stats.style.setProperty('--size', String(clamp(S.hud.statsSize || 100, 60, 250) / 100));
    root.style.setProperty('--opacity', String(S.hud.opacity / 100));

    ui.fps.row.hidden = !S.hud.fps;
    ui.ping.row.hidden = !S.hud.ping;
    ui.match.row.hidden = !S.hud.matchTimer;
    ui.clock.row.hidden = !S.hud.clock;
    ui.stats.hidden = !(S.hud.fps || S.hud.ping || S.hud.matchTimer || S.hud.clock);
    ui.keys.hidden = !S.hud.keystrokes;
    ui.cps.hidden = !S.hud.cps;
    ui.hudMusic.hidden = !S.hud.musicHud;
    if (ui.emoteHud) ui.emoteHud.hidden = !S.hud.emoteHud;
    refreshEmoteHud();
    syncEmoteRelay();

    placePanel(ui.stats, 'stats');
    placePanel(ui.keys, 'keys');
    placePanel(ui.hudMusic, 'musicHud');
    placePanel(ui.playlistModal, 'playlistModal');
    placePanel(ui.replayHud, 'replayHud');
    placePanel(ui.specCard, 'specCard');
    if (ui.emoteHud) placePanel(ui.emoteHud, 'emoteHud');
    if (ui.liveFeed) { placePanel(ui.liveFeed, 'liveFeed'); matchTracker.updateLiveFeedHud(); }
    if (ui.hpLabel) ui.hpLabel.hidden = !S.hud.hpNumber;
    if (ui.boostLabel) ui.boostLabel.hidden = !S.hud.adrenalineNumber;

    applyVisuals();
    refreshReplayUI();
    updateServerDropdownPings();
    readBars();
    updatePreview();
    updateStats(ui.lastFps || 0);
    updateWeaponBorders();
  }

  /* Live Stats Loop */
  const clicks = [];
  function tone(el, cls) {
    el.classList.remove('good', 'ok', 'bad');
    if (cls) el.classList.add(cls);
  }

  function refreshCpsInstant() {
    const now = performance.now();
    while (clicks.length && now - clicks[0] > 1000) clicks.shift();
    if (ui.cps) ui.cps.textContent = 'CPS ' + clicks.length;
  }

  function updateStats(fps) {
    ui.lastFps = fps;
    ui.stats.classList.toggle('away', S.hud.onlyInGame && !net.gameWs);

    setStat(ui.fps.v, fps ? String(fps) : '--');
    tone(ui.fps.v, !fps ? '' : fps >= 90 ? 'good' : fps >= 50 ? 'ok' : 'bad');

    if (net.ping == null) {
      setStat(ui.ping.v, '--');
      tone(ui.ping.v, '');
    } else {
      setStat(ui.ping.v, net.ping + ' ms');
      tone(ui.ping.v, net.ping < 60 ? 'good' : net.ping < 120 ? 'ok' : 'bad');
    }

    setStat(ui.match.v, net.matchStart ? fmtTime((performance.now() - net.matchStart) / 1000) : '--:--');
    if (S.hud.clock) setStat(ui.clock.v, clockFormat.format(new Date()));

    refreshCpsInstant();
    if (music.playing || (menuOpen && activeTab === 'music') || S.hud.musicHud || S.music.showVideo) updateMusicUI();
    updateReplayHud();
    if (menuOpen && activeTab === 'debug') {
      renderDebugOverview();
      renderDebugActivity();
      renderTelemetry();
    }
  }

  function startLoop() {
    let frames = 0;
    let last = performance.now();
    const tick = (now) => {
      frames++;
      if (now - last >= 500) {
        updateStats(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      if (replay.active) updateReplayHud();
      if (menuOpen && activeTab === 'music' && ui.visualizerCanvas?.isConnected && now - (tick.lastVisualizer || 0) >= (S.ui.variant === 'modern' ? 33 : 16)) {
        tick.lastVisualizer = now;
        renderVisualizer(ui.visualizerCanvas);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* Health, Adrenaline & Spectator Corner Card */
  let bars = { hp: null, boost: [] };
  let observer = null;
  let vignetteEl = null;

  function isCurrentlySpectating() {
    return (
      isVisibleEl(document.getElementById('btn-spectate-next-player')) ||
      isVisibleEl(document.getElementById('btn-spectate-prev-player')) ||
      isVisibleEl(document.getElementById('ui-spectate-options'))
    );
  }

  function resolveBars() {
    const hpBar = document.getElementById('ui-health-actual');
    const boostHost = document.getElementById('ui-boost-counter');
    if (!hpBar || !boostHost) return false;

    const hpHost = hpBar.parentElement || document.getElementById('ui-health-container');
    const boost = Array.from(boostHost.querySelectorAll('.ui-boost-base .ui-bar-inner'));
    const changed = bars.hp !== hpBar || boost.length !== bars.boost.length;
    bars = { hp: hpBar, boost };

    if (!ui.hpLabel || !ui.hpLabel.isConnected) {
      ui.hpLabel = h('div', { class: 'pl-health-text' }, '100%');
      hpHost.style.position = 'relative';
      hpHost.appendChild(ui.hpLabel);
    }
    if (!ui.boostLabel || !ui.boostLabel.isConnected) {
      ui.boostLabel = h('div', { class: 'pl-boost-display' }, 'AD: 0%');
      boostHost.style.position = 'relative';
      boostHost.appendChild(ui.boostLabel);
    }

    if (!vignetteEl || !vignetteEl.isConnected) {
      vignetteEl = h('div', { id: 'pl-low-hp-vignette' });
      document.body.appendChild(vignetteEl);
    }

    ui.hpLabel.hidden = !S.hud.hpNumber;
    ui.boostLabel.hidden = !S.hud.adrenalineNumber;

    if (changed) {
      if (observer) observer.disconnect();
      observer = new MutationObserver(readBars);
      if (hpBar) observer.observe(hpBar, { attributes: true, attributeFilter: ['style'] });
      for (const el of boost) {
        if (el) observer.observe(el, { attributes: true, attributeFilter: ['style'] });
      }
    }
    return true;
  }

  function updateSpectatorCard(hp, avgBoost) {
    if (!ui.specCard) return;
    const wanted = S.hud.spectatorCard && !!net.gameWs;
    const isSpectating = wanted && isCurrentlySpectating();
    const showCard = wanted && (isSpectating || menuOpen);
    ui.specCard.hidden = !showCard;
    if (!showCard) return;

    const hpColor = hp <= 25 ? '#ff6b6b' : hp <= 50 ? '#ffd166' : '#4ade80';
    const specNameRaw = isSpectating
      ? (document.getElementById('ui-spectate-text')?.textContent?.trim() ||
         document.querySelector('#ui-spectate-options .ui-spectate-player-name')?.textContent?.trim() ||
         '')
      : '';
    const kills =
      document.getElementById('ui-kill-counter')?.textContent?.trim() ||
      document.querySelector('.js-ui-kills, .ui-kill-counter')?.textContent?.trim() ||
      '0';
    const alive =
      document.getElementById('ui-players-alive')?.textContent?.trim() ||
      document.getElementById('ui-alive-counter')?.textContent?.trim() ||
      document.querySelector('.js-ui-players-alive')?.textContent?.trim() ||
      '--';

    ui.specName.textContent = specNameRaw ? specNameRaw : 'SPECTATING';
    ui.specMeta.textContent = `${kills} K · ${alive} Alive`;
    ui.specHpFill.style.width = `${hp}%`;
    ui.specHpFill.style.background = hpColor;
    ui.specHpVal.textContent = `${hp}%`;
    ui.specAdFill.style.width = `${avgBoost}%`;
    ui.specAdVal.textContent = `${avgBoost}%`;
  }

  function readBars() {
    if (!bars.hp || !ui.hpLabel) {
      updateSpectatorCard(100, 0);
      return;
    }

    const hpRaw = parseFloat(bars.hp.style.width || '0');
    const hp = clamp(isNaN(hpRaw) ? 0 : Math.round(hpRaw), 0, 100);
    const hpText = `${hp}%`;
    if (ui.hpLabel.textContent !== hpText) ui.hpLabel.textContent = hpText;

    ui.hpLabel.style.color = hp <= 25 ? '#ff6b6b' : hp <= 50 ? '#ffd166' : '#ffffff';

    if (vignetteEl) {
      const active = S.hud.lowHpAlert && hp > 0 && hp <= 25;
      vignetteEl.classList.toggle('active', active);
    }

    const weights = [25, 25, 40, 10];
    let totalBoost = 0;
    bars.boost.forEach((bar, i) => {
      const w = parseFloat(bar?.style?.width || '0');
      if (!isNaN(w)) totalBoost += w * ((weights[i] || 25) / 100);
    });
    const avgBoost = clamp(Math.round(totalBoost), 0, 100);
    const boostText = `AD: ${avgBoost}%`;
    if (ui.boostLabel.textContent !== boostText) ui.boostLabel.textContent = boostText;

    updateSpectatorCard(hp, avgBoost);
  }

  /* Gun Caliber Borders */
  function updateWeaponBorders() {
    const slots = document.querySelectorAll('.ui-weapon-switch');
    if (!slots || !slots.length) return;

    for (const slot of slots) {
      const isGun = slot.id === 'ui-weapon-id-1' || slot.id === 'ui-weapon-id-2' || slot.dataset.slot === '0' || slot.dataset.slot === '1';

      if (!S.ui.weaponBorders || !isGun) {
        slot.style.border = '';
        slot.style.boxShadow = '';
        continue;
      }

      const name = slot.querySelector('.ui-weapon-name')?.textContent?.trim();
      const color = name ? WEAPON_COLORS[name] : null;

      if (color) {
        slot.style.border = `2px solid ${color}`;
        slot.style.borderRadius = '8px';
        slot.style.boxShadow = S.visuals.hudGlow ? `0 0 14px ${color}66` : '';
      } else {
        slot.style.border = '2px solid rgba(255, 255, 255, 0.15)';
        slot.style.boxShadow = '';
      }
    }
  }

  /* Input Monitoring & Hotkeys */
  function isTypingTarget(e) {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return true;
    const sae = shadow?.activeElement;
    if (sae && (sae.tagName === 'INPUT' || sae.tagName === 'TEXTAREA' || sae.isContentEditable)) return true;
    const ae = document.activeElement;
    return !!(ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable));
  }

  function installInput() {
    const handleKeyChange = (e, isDown) => {
      const code = e.code || '';
      const key = (e.key || '').toLowerCase();

      if (code === 'KeyW' || key === 'w' || code === 'ArrowUp') ui.kW.classList.toggle('on', isDown);
      if (code === 'KeyA' || key === 'a' || code === 'ArrowLeft') ui.kA.classList.toggle('on', isDown);
      if (code === 'KeyS' || key === 's' || code === 'ArrowDown') ui.kS.classList.toggle('on', isDown);
      if (code === 'KeyD' || key === 'd' || code === 'ArrowRight') ui.kD.classList.toggle('on', isDown);
    };

    const mk = { down: false, dirty: false };
    window.addEventListener(
      'keydown',
      (e) => {
        if (rebinding || booting) return;
        if (e.code === S.menuKey) {
          if (!e.repeat) {
            mk.down = true;
            mk.dirty = false;
          }
          return;
        }
        if (mk.down) mk.dirty = true;
        if (e.code === 'Escape') {
          if (vanillaModalOpen) {
            e.preventDefault();
            e.stopImmediatePropagation();
            setVanillaReplaysModal(false);
            return;
          }
          if (menuOpen) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (activeTab === 'chess') {
              if (chess.pendingPromo) { chess.pendingPromo = null; renderChessBoard(); return; }
              if (chess.premoveQueue.length > 0) { clearChessPremoves(); renderChessAll(); return; }
              if (chess.selectedSq !== -1) { chess.selectedSq = -1; chess.legalFromSelected = []; renderChessBoard(); return; }
            }
            setMenu(false);
            return;
          }
        }
        if (menuOpen && activeTab === 'chess' && !chess.review.open && !isTypingTarget(e)) {
          if (e.code === 'ArrowLeft') {
            e.preventDefault();
            e.stopImmediatePropagation();
            chess.viewPly = Math.max(0, chess.viewPly - 1);
            renderChessAll();
            return;
          } else if (e.code === 'ArrowRight') {
            e.preventDefault();
            e.stopImmediatePropagation();
            chess.viewPly = Math.min(chess.moves.length, chess.viewPly + 1);
            renderChessAll();
            return;
          } else if (e.code === 'KeyF' && !e.repeat) {
            e.preventDefault();
            e.stopImmediatePropagation();
            chess.flipped = !chess.flipped;
            renderChessBoard();
            return;
          }
        }
        if (!menuOpen && !vanillaModalOpen && !isTypingTarget(e)) {
          if (replay.active) {
            const speedHotkeys = { F1: 0.5, F2: 1, F3: 2, F4: 4, F5: 8, F6: 16 };
            if (e.code in speedHotkeys) {
              e.preventDefault();
              setReplaySpeed(speedHotkeys[e.code]);
            } else if (e.code === 'F7') {
              e.preventDefault();
              toggleReplayPause();
            } else if (e.code === 'ArrowLeft') {
              e.preventDefault();
              seekReplayTo(replay.virtualTimeMs - 5000);
            } else if (e.code === 'ArrowRight') {
              e.preventDefault();
              seekReplayTo(replay.virtualTimeMs + 5000);
            } else if (e.code === 'BracketLeft' && !e.repeat) {
              e.preventDefault();
              jumpToMarker(-1);
            } else if (e.code === 'BracketRight' && !e.repeat) {
              e.preventDefault();
              jumpToMarker(1);
            } else if (e.code === REPLAY_CINEMA_CODE && S.replay.cinemaHotkey && !e.repeat) {
              e.preventDefault();
              setCinemaMode(!replay.cinema);
            }
          } else if (replay.recording && net.gameWs && e.code === REPLAY_BOOKMARK_CODE && S.replay.bookmarkHotkey && !e.repeat) {
            const t = Math.max(0, Math.round(performance.now() - replay.recording.startPerf));
            replay.recording.markers.push({ t, type: 'bookmark', label: 'Bookmark' });
            toast(`Bookmark dropped at ${fmtShortDuration(t)}`);
          }
        }
        handleKeyChange(e, true);
      },
      true
    );

    window.addEventListener(
      'keyup',
      (e) => {
        handleKeyChange(e, false);
        if (e.code === S.menuKey && mk.down) {
          const clean = !mk.dirty;
          mk.down = false;
          if (clean && !rebinding) setMenu(!menuOpen);
        }
      },
      true
    );

    window.addEventListener(
      'mousedown',
      (e) => {
        if (e.button === 0) {
          ui.kL.classList.add('on');
          clicks.push(performance.now());
          refreshCpsInstant();
        } else if (e.button === 2) {
          ui.kR.classList.add('on');
        }
      },
      true
    );

    window.addEventListener(
      'mouseup',
      (e) => {
        if (e.button === 0) ui.kL.classList.remove('on');
        else if (e.button === 2) ui.kR.classList.remove('on');
      },
      true
    );

    window.addEventListener('blur', () => {
      [ui.kW, ui.kA, ui.kS, ui.kD, ui.kL, ui.kR].forEach((k) => k.classList.remove('on'));
      mk.down = false;
    });

    window.addEventListener('resize', () => {
      placePanel(ui.stats, 'stats');
      placePanel(ui.keys, 'keys');
      placePanel(ui.hudMusic, 'musicHud');
      placePanel(ui.playlistModal, 'playlistModal');
      placePanel(ui.replayHud, 'replayHud');
      placePanel(ui.specCard, 'specCard');
      if (ui.emoteHud) placePanel(ui.emoteHud, 'emoteHud');
      if (ui.liveFeed) placePanel(ui.liveFeed, 'liveFeed');
    });

    const onRegionChange = () => {
      if (!net.gameWs) startPing();
    };
    document.getElementById('server-select-main')?.addEventListener('change', onRegionChange);
    document.getElementById('team-server-select')?.addEventListener('change', onRegionChange);
  }

