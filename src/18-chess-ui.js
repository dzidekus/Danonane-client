  /* Chess UI Builder & Updater */
  function fmtChessClock(ms, timed) {
    if (!timed) return '∞';
    const clamped = Math.max(0, ms);
    if (clamped < 20000) {
      const s = Math.floor(clamped / 1000);
      const tenths = Math.floor((clamped % 1000) / 100);
      return `0:${pad2(s)}.${tenths}`;
    }
    const totalSec = Math.ceil(clamped / 1000);
    return `${Math.floor(totalSec / 60)}:${pad2(totalSec % 60)}`;
  }

  function chessSqFromPoint(clientX, clientY) {
    const boardEl = chess.ui?.board;
    if (!boardEl) return -1;
    const rect = boardEl.getBoundingClientRect();
    if (clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return -1;
    const colVis = Math.floor(((clientX - rect.left) / rect.width) * 8);
    const rowVis = Math.floor(((clientY - rect.top) / rect.height) * 8);
    const r = chess.flipped ? 7 - rowVis : rowVis;
    const c = chess.flipped ? 7 - colVis : colVis;
    return clamp(r, 0, 7) * 8 + clamp(c, 0, 7);
  }

  function ensureChessUI() {
    if (chess.ui && chess.ui.root.isConnected) return chess.ui.root;

    const topBar = h('div', { class: 'ch-pbar top' });
    const botBar = h('div', { class: 'ch-pbar bot' });
    const boardEl = h('div', { class: 'ch-board' });
    const arrowSvg = svgEl('svg', { viewBox: '0 0 800 800', class: 'ch-arrows' });
    const promoPopup = h('div', { class: 'ch-promo', hidden: true });
    const resultBanner = h('div', { class: 'ch-result-overlay', hidden: true });
    const boardWrap = h('div', { class: 'ch-board-wrap' }, boardEl, arrowSvg, promoPopup, resultBanner);
    const openingBar = h('div', { class: 'ch-opening-bar' });
    const premoveStrip = h('div', { class: 'ch-premove-strip', hidden: true });

    const squares = [];
    for (let i = 0; i < 64; i++) {
      const sq = h('div', { class: 'ch-sq' });
      boardEl.append(sq);
      squares.push(sq);
    }

    boardEl.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
    boardEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const sq = chessSqFromPoint(e.clientX, e.clientY);
      if (sq < 0) return;

      if (e.button === 2) {
        if (chess.premoveQueue.length > 0) {
          clearChessPremoves();
          renderChessAll();
          return;
        }
        chess.rightDragFrom = sq;
        return;
      }

      if (e.button !== 0) return;
      if (chess.markedSquares.size || chess.arrows.length) {
        chess.markedSquares.clear();
        chess.arrows = [];
        renderChessArrows();
        renderChessBoard();
      }
      if (chess.pendingPromo || chess.result || chess.viewPly !== chess.moves.length) {
        handleSquarePrimaryAction(sq);
        return;
      }

      const premoveActive = isPremoveMode();
      const activeBoard = premoveActive ? buildVirtualPremoveBoard().board : chess.state.board;
      const piece = activeBoard[sq];
      const ownColor = premoveActive ? chess.myColor : chess.state.turn;

      if (piece && piece.c === ownColor && (isMyChessTurn() || premoveActive)) {
        const wasSelected = chess.selectedSq === sq;
        const v = premoveActive ? buildVirtualPremoveBoard() : null;
        chess.selectedSq = sq;
        chess.legalFromSelected = premoveActive
          ? getPremoveTargets(v.board, v.castling, sq, chess.myColor)
          : chessLegalMoves(chess.state).filter((m) => m.from === sq);
        const ghost = h('div', { class: 'ch-drag-ghost' }, createChessPieceSvg(piece.c, piece.t));
        const sqSize = boardEl.getBoundingClientRect().width / 8;
        ghost.style.width = sqSize + 'px';
        ghost.style.height = sqSize + 'px';
        ghost.style.left = (e.clientX - sqSize / 2) + 'px';
        ghost.style.top = (e.clientY - sqSize / 2) + 'px';

        chess.drag = {
          from: sq, piece, isPremove: premoveActive, wasSelected,
          startX: e.clientX, startY: e.clientY, active: false, ghost,
        };
        try { boardEl.setPointerCapture(e.pointerId); } catch (_) {}
        renderChessBoard();
      } else {
        handleSquarePrimaryAction(sq);
      }
    });

    boardEl.addEventListener('pointermove', (e) => {
      const d = chess.drag;
      if (!d) return;
      const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
      if (!d.active && dx * dx + dy * dy > 25) {
        d.active = true;
        shadow.append(d.ghost);
        renderChessBoard();
      }
      if (d.active) {
        const w = parseFloat(d.ghost.style.width) || 52;
        d.ghost.style.left = (e.clientX - w / 2) + 'px';
        d.ghost.style.top = (e.clientY - w / 2) + 'px';
      }
    });

    boardEl.addEventListener('pointerup', (e) => {
      const sq = chessSqFromPoint(e.clientX, e.clientY);
      if (e.button === 2 && chess.rightDragFrom >= 0) {
        const from = chess.rightDragFrom;
        chess.rightDragFrom = -1;
        if (sq >= 0) {
          if (sq === from) {
            if (chess.markedSquares.has(sq)) chess.markedSquares.delete(sq);
            else chess.markedSquares.add(sq);
            renderChessBoard();
          } else {
            const idx = chess.arrows.findIndex((a) => a.from === from && a.to === sq);
            if (idx >= 0) chess.arrows.splice(idx, 1);
            else chess.arrows.push({ from, to: sq });
            renderChessArrows();
          }
        }
        return;
      }
      if (e.button === 0 && chess.drag) {
        finishChessDrag(sq);
      }
    });

    boardEl.addEventListener('pointercancel', () => {
      if (chess.drag) finishChessDrag(-1);
      chess.rightDragFrom = -1;
    });

    const leftCol = h('div', { class: 'ch-left' }, topBar, openingBar, boardWrap, botBar, premoveStrip);

    // Right sidebar controls
    const modeBar = h('div', { class: 'ch-mode-tabs' });
    const modePlayBtn = h('button', { class: 'btn ch-mode-btn' }, '🤖 vs Bot');
    const modeOnlineBtn = h('button', { class: 'btn ch-mode-btn' }, '⚔ Challenge');
    const modeLocalBtn = h('button', { class: 'btn ch-mode-btn' }, '👥 Pass & Play');
    modeBar.append(modePlayBtn, modeOnlineBtn, modeLocalBtn);

    const setupBox = h('div', { class: 'ch-setup-box' });
    const onlineBox = h('div', { class: 'ch-online-box', hidden: true });
    const chatBox = h('div', { class: 'ch-chat-box', hidden: true });
    const movesBox = h('div', { class: 'ch-moves-box' });
    const navBar = h('div', { class: 'ch-nav-bar' });
    const actionBar = h('div', { class: 'ch-action-bar' });
    const prefsBar = h('div', { class: 'ch-prefs-bar' });
    const reviewOverlay = h('div', { class: 'ch-review-overlay', hidden: true });
    reviewOverlay.addEventListener('click', (event) => { if (event.target === reviewOverlay) closeChessReview(); });
    document.addEventListener('keydown', (event) => {
      if (!chess.review.open || isTypingTarget(event)) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); closeChessReview(); }
      else if (chess.review.busy) return;
      else if (event.code === 'ArrowLeft') { event.preventDefault(); event.stopImmediatePropagation(); if (chess.review.viewMode === 'pv' && chess.review.pvIndex > 0) stepChessReviewPV(-1); else selectChessReviewMove(chess.review.selectedPly - 1); }
      else if (event.code === 'ArrowRight') { event.preventDefault(); event.stopImmediatePropagation(); if (chess.review.viewMode === 'pv') stepChessReviewPV(1); else selectChessReviewMove(chess.review.selectedPly + 1); }
      else if (event.code === 'Home') { event.preventDefault(); event.stopImmediatePropagation(); selectChessReviewMove(0); }
      else if (event.code === 'End') { event.preventDefault(); event.stopImmediatePropagation(); selectChessReviewMove(chess.review.moves.length); }
      else if (event.code === 'KeyF' && !event.repeat) { event.preventDefault(); event.stopImmediatePropagation(); chess.flipped = !chess.flipped; renderChessReviewOverlay(); }
      else if (event.code === 'KeyB' && !event.repeat) { event.preventDefault(); event.stopImmediatePropagation(); toggleChessReviewBest(); }
    }, true);
    const rightCol = h('div', { class: 'ch-right' }, modeBar, setupBox, onlineBox, chatBox, movesBox, navBar, actionBar, prefsBar);
    const arena = h('div', { class: 'ch-arena' }, leftCol, rightCol);
    ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'keydown', 'keyup', 'keypress'].forEach((ev) => reviewOverlay.addEventListener(ev, (e) => e.stopPropagation()));
    reviewOverlay.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
    if (shadow && !reviewOverlay.isConnected) shadow.append(reviewOverlay);

    modePlayBtn.addEventListener('click', () => {
      chess.mode = 'bot';
      resetChessGame({ mode: 'bot' });
    });
    modeOnlineBtn.addEventListener('click', () => {
      chess.mode = 'online';
      chessConnectRelay();
      renderChessAll();
    });
    modeLocalBtn.addEventListener('click', () => {
      chess.mode = 'local';
      resetChessGame({ mode: 'local' });
    });

    chess.ui = {
      root: arena,
      topBar, botBar, openingBar, board: boardEl, squares, arrowSvg, promoPopup, resultBanner, premoveStrip,
      modePlayBtn, modeOnlineBtn, modeLocalBtn,
      setupBox, onlineBox, chatBox, movesBox, navBar, actionBar, prefsBar, reviewOverlay,
    };
    renderChessAll();
    return arena;
  }

  function chessRenderPlayerBar(barEl, color, isTop) {
    const timed = chessClockEnabled();
    const isActiveTurn = !chess.result && chess.state.turn === color && (chess.moves.length >= 1 || color === 'w');
    const isBotSide = chess.mode === 'bot' && color !== chess.myColor;
    const botInfo = CHESS_BOTS[S.chess.botLevel] || CHESS_BOTS.casual;

    let name = color === 'w' ? 'White' : 'Black';
    let badge = '';
    if (chess.mode === 'bot') {
      if (isBotSide) { name = `${botInfo.name}`; badge = `${botInfo.elo} · ${botInfo.style}`; }
      else { name = getChessUsername(); badge = 'You'; }
    } else if (chess.mode === 'online') {
      if (color === chess.myColor) { name = getChessUsername(); badge = 'You'; }
      else { name = chess.online.active ? chess.online.oppName : 'Waiting…'; badge = 'Opponent'; }
    } else {
      badge = color === 'w' ? 'P1' : 'P2';
    }

    const viewEntry = chess.viewPly > 0 ? chess.moves[chess.viewPly - 1] : null;
    const captured = viewEntry ? (color === 'w' ? viewEntry.capturedByW : viewEntry.capturedByB) : [];
    const curState = viewEntry ? viewEntry.stateAfter : chess.startState;
    let wMat = 0, bMat = 0;
    for (const p of curState.board) {
      if (!p || p.t === 'k') continue;
      if (p.c === 'w') wMat += CHESS_PIECE_VAL[p.t];
      else bMat += CHESS_PIECE_VAL[p.t];
    }
    const diff = Math.round(((color === 'w' ? wMat - bMat : bMat - wMat)) / 100);
    const sortedCap = captured.slice().sort((a, b) => CHESS_PIECE_VAL[b] - CHESS_PIECE_VAL[a]);
    const capWrap = h('div', { class: 'ch-cap-row' });
    for (const t of sortedCap) {
      const icon = h('span', { class: 'ch-cap-ico' }, createChessPieceSvg(color === 'w' ? 'b' : 'w', t));
      capWrap.append(icon);
    }
    if (diff > 0) capWrap.append(h('span', { class: 'ch-mat-lead' }, '+' + diff));

    const ms = chess.clocks[color];
    const clockEl = h('div', {
      class: 'ch-clock' + (isActiveTurn ? ' active' : '') + (timed && ms < 20000 ? ' low' : ''),
    }, fmtChessClock(ms, timed));
    clockEl.hidden = !timed;

    const avatar = h('div', { class: 'ch-avatar ' + color, title: isBotSide ? botInfo.desc : '' }, isBotSide ? (botInfo.icon || '🤖') : (color === 'w' ? '♔' : '♚'));
    barEl.replaceChildren(
      avatar,
      h('div', { class: 'ch-pinfo' },
        h('div', { class: 'ch-pname-row' }, h('span', { class: 'ch-pname' }, name), badge ? h('span', { class: 'ch-pbadge' }, badge) : null),
        capWrap
      ),
      clockEl
    );
  }

  function renderChessArrows() {
    const svg = chess.ui?.arrowSvg;
    if (!svg) return;
    svg.replaceChildren();
    if (!chess.arrows.length) return;
    const defs = svgEl('defs', {},
      svgEl('marker', { id: 'ch-arrowhead', markerWidth: 4, markerHeight: 4, refX: 2.6, refY: 2, orient: 'auto' },
        svgEl('polygon', { points: '0 0, 4 2, 0 4', fill: 'rgba(255, 170, 0, 0.85)' })
      )
    );
    svg.append(defs);
    const center = (sq) => {
      const r = sq >> 3, c = sq & 7;
      const vr = chess.flipped ? 7 - r : r;
      const vc = chess.flipped ? 7 - c : c;
      return [vc * 100 + 50, vr * 100 + 50];
    };
    for (const a of chess.arrows) {
      const [x1, y1] = center(a.from);
      const [x2, y2] = center(a.to);
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ex = x2 - (dx / len) * 18, ey = y2 - (dy / len) * 18;
      svg.append(svgEl('line', {
        x1, y1, x2: ex, y2: ey,
        stroke: 'rgba(255, 170, 0, 0.82)',
        'stroke-width': 18,
        'stroke-linecap': 'round',
        'marker-end': 'url(#ch-arrowhead)',
      }));
    }
  }

  function renderChessBoard() {
    const u = chess.ui;
    if (!u) return;
    const theme = CHESS_BOARD_THEMES[S.chess.boardTheme] || CHESS_BOARD_THEMES.green;
    const animationStyle = ['arcade', 'classic', 'minimal'].includes(S.chess.animationStyle) ? S.chess.animationStyle : 'arcade';
    u.board.classList.remove('ch-anim-arcade', 'ch-anim-classic', 'ch-anim-minimal');
    u.board.classList.add('ch-anim-' + animationStyle);
    u.board.style.setProperty('--ch-light', theme.light);
    u.board.style.setProperty('--ch-dark', theme.dark);
    u.board.style.setProperty('--ch-coord-l', theme.coordLight);
    u.board.style.setProperty('--ch-coord-d', theme.coordDark);

    const isLive = chess.viewPly === chess.moves.length;
    const viewEntry = chess.viewPly > 0 ? chess.moves[chess.viewPly - 1] : null;
    const viewState = viewEntry ? viewEntry.stateAfter : chess.startState;
    const premoveActive = isPremoveMode() && chess.premoveQueue.length > 0;
    const displayBoard = (isLive && premoveActive) ? buildVirtualPremoveBoard().board : viewState.board;
    const opp = viewState.turn === 'w' ? 'b' : 'w';
    const checkKingSq = chessIsAttacked(viewState.board, viewState.kingSq[viewState.turn], opp) ? viewState.kingSq[viewState.turn] : -1;

    const premoveSquares = new Set();
    if (isLive) {
      for (const pm of chess.premoveQueue) { premoveSquares.add(pm.from); premoveSquares.add(pm.to); }
    }

    const legalTargets = new Set();
    if (isLive && chess.selectedSq >= 0) {
      if (isPremoveMode()) {
        for (const to of chess.legalFromSelected) legalTargets.add(to);
      } else {
        for (const m of chess.legalFromSelected) legalTargets.add(m.to);
      }
    }

    for (let vis = 0; vis < 64; vis++) {
      const vr = vis >> 3, vc = vis & 7;
      const r = chess.flipped ? 7 - vr : vr;
      const c = chess.flipped ? 7 - vc : vc;
      const sq = r * 8 + c;
      const sqEl = u.squares[vis];
      const isLight = ((r + c) & 1) === 0;
      const isLast = viewEntry && (viewEntry.from === sq || viewEntry.to === sq);
      const isLastTo = viewEntry && viewEntry.to === sq;
      const isSel = isLive && chess.selectedSq === sq;
      const isMark = chess.markedSquares.has(sq);
      const isPre = premoveSquares.has(sq);
      const isCheck = sq === checkKingSq;

      sqEl.className = 'ch-sq ' + (isLight ? 'light' : 'dark')
        + (isLast ? ' last' : '')
        + (isLastTo ? ' last-to' + (viewEntry.captured ? ' capture' : '') : '')
        + (isSel ? ' sel' : '')
        + (isMark ? ' mark' : '')
        + (isPre ? ' premove' : '')
        + (isCheck ? ' check' : '');
      sqEl.textContent = '';

      if (vc === 0) sqEl.append(h('span', { class: 'ch-coord rank' }, CHESS_RANKS[r]));
      if (vr === 7) sqEl.append(h('span', { class: 'ch-coord file' }, CHESS_FILES[c]));

      const piece = displayBoard[sq];
      const hideDragged = chess.drag && chess.drag.active && chess.drag.from === sq;
      if (piece && !hideDragged) {
        const pw = h('div', { class: 'ch-piece' + (premoveSquares.has(sq) ? ' premoved' : '') }, createChessPieceSvg(piece.c, piece.t));
        sqEl.append(pw);
      }

      if (S.chess.showDots && legalTargets.has(sq)) {
        const isCap = !!piece;
        sqEl.append(h('div', { class: 'ch-hint ' + (isCap ? 'cap' : 'dot') + (isPremoveMode() ? ' pre' : '') }));
      }
    }

    // Promotion picker
    if (chess.pendingPromo) {
      const { to, isPremove, candidates } = chess.pendingPromo;
      const r = to >> 3, c = to & 7;
      const vc = chess.flipped ? 7 - c : c;
      const vr = chess.flipped ? 7 - r : r;
      const promoColor = isPremove ? chess.myColor : chess.state.turn;
      u.promoPopup.style.left = (vc * 12.5) + '%';
      u.promoPopup.style.top = vr === 0 ? '0%' : '50%';
      u.promoPopup.replaceChildren(
        ...['q', 'n', 'r', 'b'].map((pr) =>
          h('button', {
            class: 'ch-promo-btn',
            onclick: (e) => {
              e.stopPropagation();
              const pp = chess.pendingPromo;
              chess.pendingPromo = null;
              if (pp.isPremove) {
                chess.premoveQueue.push({ from: pp.from, to: pp.to, promo: pr });
                playChessSound('premove');
                renderChessAll();
              } else {
                const chosen = (pp.candidates || []).find((m) => m.promo === pr);
                if (chosen) applyChessMove(chosen);
              }
            },
          }, createChessPieceSvg(promoColor, pr))
        )
      );
      u.promoPopup.hidden = false;
    } else {
      u.promoPopup.hidden = true;
    }

    // Result banner overlay
    if (chess.result && !chess.resultDismissed) {
      u.resultBanner.replaceChildren(
        h('div', { class: 'ch-result-card' },
          h('button', { class: 'ch-res-x', onclick: () => { chess.resultDismissed = true; renderChessBoard(); } }, '✕'),
          h('div', { class: 'ch-res-title' }, chess.result.title),
          h('div', { class: 'ch-res-reason' }, chess.result.reason),
          h('div', { class: 'ch-res-btns' },
            h('button', {
              class: 'btn active',
              onclick: openChessReview,
            }, '📊 Review Game'),
            h('button', {
              class: 'btn active',
              onclick: () => triggerChessRematch(),
            }, chess.mode === 'online' && chess.online.rematchOfferedBy === 'opp' ? 'Accept Rematch' : 'Rematch'),
            h('button', {
              class: 'btn',
              onclick: () => resetChessGame({ mode: chess.mode }),
            }, 'New Game')
          )
        )
      );
      u.resultBanner.hidden = false;
    } else {
      u.resultBanner.hidden = true;
    }

    // Premove strip
    if (chess.premoveQueue.length > 0 && !chess.result) {
      u.premoveStrip.replaceChildren(
        h('span', {}, `${chess.premoveQueue.length} premove${chess.premoveQueue.length > 1 ? 's' : ''} queued · Right-click board to cancel`),
        h('button', { class: 'btn ch-mini-btn', onclick: () => { clearChessPremoves(); renderChessAll(); } }, 'Clear')
      );
      u.premoveStrip.hidden = false;
    } else {
      u.premoveStrip.hidden = true;
    }

    renderChessArrows();
    const topColor = chess.flipped ? 'w' : 'b';
    const botColor = chess.flipped ? 'b' : 'w';
    chessRenderPlayerBar(u.topBar, topColor, true);
    chessRenderPlayerBar(u.botBar, botColor, false);
  }

  function triggerChessRematch() {
    if (chess.mode === 'online' && chess.online.active && chessNet.gameSub) {
      if (chess.online.rematchOfferedBy === 'opp') {
        const nextId = 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        chessPublish(chessNet.gameSub, { type: 'rematch_accept', gameId: chess.online.gameId, senderId: chessNet.id, nextGameId: nextId });
        const nextMyColor = chess.myColor === 'w' ? 'b' : 'w';
        startOnlineChessMatch({ gameId: nextId, myColor: nextMyColor, oppId: chess.online.oppId, oppName: chess.online.oppName, tc: chess.timeControl });
      } else {
        chess.online.rematchOfferedBy = 'me';
        const nextId = 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        chessPublish(chessNet.gameSub, { type: 'rematch_offer', gameId: chess.online.gameId, senderId: chessNet.id, nextGameId: nextId });
        toast('Rematch offer sent!');
        renderChessAll();
      }
      return;
    }
    const nextColor = chess.mode === 'bot' ? (chess.myColor === 'w' ? 'b' : 'w') : 'w';
    resetChessGame({ mode: chess.mode, myColor: nextColor });
  }

  function chessRenderOnlinePanel() {
    const u = chess.ui;
    if (!u) return;
    if (chess.mode !== 'online') {
      u.onlineBox.hidden = true;
      return;
    }
    u.onlineBox.hidden = false;
    const statusMap = {
      offline: ['Offline', ''],
      connecting: ['Connecting…', 'warn'],
      online: [`Online · ${chessNet.peers.size} other${chessNet.peers.size === 1 ? '' : 's'}`, 'on'],
      error: ['Relay unreachable', 'error'],
    };
    const [stText, stTone] = statusMap[chessNet.status] || statusMap.offline;

    const activeFocusId = shadow?.activeElement?.dataset?.chField || '';
    const nameInput = h('input', {
      type: 'text',
      value: S.chess.username || '',
      placeholder: getChessUsername(),
      maxlength: 16,
      'data-ch-field': 'username',
      style: 'flex:1; min-width:0; padding:5px 8px; font-size:12px;',
    });
    nameInput.addEventListener('input', () => {
      S.chess.username = nameInput.value.slice(0, 16);
      save();
    });
    nameInput.addEventListener('blur', () => chessPublishPresence(false));

    const stayCheck = h('input', { type: 'checkbox' });
    stayCheck.checked = !!S.chess.stayOnline;
    stayCheck.addEventListener('change', () => {
      S.chess.stayOnline = stayCheck.checked;
      save();
    });

    const codeInput = h('input', {
      type: 'text',
      placeholder: 'Enter code…',
      maxlength: 8,
      'data-ch-field': 'roomcode',
      style: 'width:98px; padding:5px 8px; font-size:12px; text-transform:uppercase;',
    });
    codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') joinChessRoomCode(codeInput.value);
    });

    const peersList = h('div', { class: 'ch-peers-list' });
    const peers = [...chessNet.peers.values()].sort((a, b) => (a.status === 'idle' ? -1 : 1) - (b.status === 'idle' ? -1 : 1));
    if (!peers.length) {
      peersList.append(h('div', { class: 'ch-empty-note' }, chessNet.status === 'online' ? 'No other Danonane players online right now. Share a Challenge Code with a friend!' : 'Connect to the relay to see online players.'));
    } else {
      for (const p of peers) {
        const isWait = chessNet.pendingOutgoing?.toId === p.id;
        peersList.append(
          h('div', { class: 'ch-peer-row' },
            h('div', { class: 'ch-peer-meta' },
              h('span', { class: 'ch-peer-dot ' + (p.status === 'idle' ? 'idle' : 'busy') }),
              h('span', { class: 'ch-peer-name' }, p.name || 'Player'),
              h('span', { class: 'ch-peer-st' }, p.status === 'playing' ? 'In Game' : 'Idle')
            ),
            h('button', {
              class: 'btn ch-mini-btn' + (isWait ? ' active' : ''),
              disabled: p.status === 'playing',
              onclick: () => sendDirectChessChallenge(p),
            }, isWait ? 'Invited…' : '⚔ Challenge')
          )
        );
      }
    }

    const tcSel = h('select', { style: 'padding:4px 6px; font-size:11px;' },
      Object.entries(CHESS_TIME_CONTROLS).map(([k, v]) => h('option', { value: k }, v.label))
    );
    tcSel.value = S.chess.timeControl || '3+2';
    tcSel.addEventListener('change', () => { S.chess.timeControl = tcSel.value; save(); chessPublishPresence(false); });

    const colorSel = h('select', { style: 'padding:4px 6px; font-size:11px;' },
      [['random', 'Random'], ['w', 'White'], ['b', 'Black']].map(([k, v]) => h('option', { value: k }, v))
    );
    colorSel.value = S.chess.playAs || 'random';
    colorSel.addEventListener('change', () => { S.chess.playAs = colorSel.value; save(); });

    const children = [
      h('div', { class: 'ch-online-head' },
        h('span', { class: 'chip ' + stTone }, stText),
        chessNet.status === 'error' || chessNet.status === 'offline'
          ? h('button', { class: 'btn ch-mini-btn', onclick: () => chessConnectRelay(true) }, 'Reconnect')
          : h('button', { class: 'btn ch-mini-btn', onclick: () => chessConnectRelay(true), title: chessNet.brokerName }, 'Switch Relay')
      ),
      h('div', { class: 'ch-inline-row' }, h('span', { class: 'ch-mini-lbl' }, 'Name'), nameInput, tcSel, colorSel),
      h('div', { class: 'ch-inline-row' },
        h('button', { class: 'btn ch-mini-btn', onclick: () => createChessRoomCode() }, chessNet.roomCode ? `Code: ${chessNet.roomCode}` : '🎲 Create Code'),
        codeInput,
        h('button', { class: 'btn ch-mini-btn', onclick: () => joinChessRoomCode(codeInput.value) }, 'Join')
      ),
      h('label', { class: 'ch-stay-online' }, stayCheck, 'Notify me of challenges even when Chess tab is closed'),
      peersList,
    ];
    u.onlineBox.replaceChildren(...children);
    if (activeFocusId === 'username') nameInput.focus();
    else if (activeFocusId === 'roomcode') codeInput.focus();
  }

  function getChessReviewState(ply) { return !ply ? chess.startState : (chess.moves[ply - 1]?.stateAfter || chess.state); }
  function getChessReviewPVState(row, steps) {
    const base = chessCloneState(getChessReviewState(row.ply - 1)); let last = null;
    for (let i = 0; i < Math.min(steps, (row.pv || []).length); i++) {
      const pvMv = row.pv[i], mv = chessLegalMoves(base).find((m) => m.from === pvMv.from && m.to === pvMv.to && (m.promo || null) === (pvMv.promo || null));
      if (!mv) break; chessMakeInPlace(base, mv); last = { from: mv.from, to: mv.to };
    }
    return { state: base, lastMove: last };
  }
  function getChessReviewExploreState() {
    if (chess.review.exploreState) return chess.review.exploreState;
    const row = chess.review.moves.find((r) => r.ply === chess.review.selectedPly);
    if (row && chess.review.viewMode === 'best') return getChessReviewState(row.ply - 1);
    if (row && chess.review.viewMode === 'pv') return getChessReviewPVState(row, chess.review.pvIndex).state;
    return getChessReviewState(chess.review.selectedPly);
  }
  function applyChessReviewMove(from, to) {
    const state = getChessReviewExploreState(), legal = chessLegalMoves(state);
    const move = legal.find((m) => m.from === from && m.to === to && (!m.promo || m.promo === 'q')) || legal.find((m) => m.from === from && m.to === to);
    if (!move) return false;
    const next = chessCloneState(state); chessMakeInPlace(next, move);
    Object.assign(chess.review, { exploreState: next, exploreLast: { from: move.from, to: move.to }, exploreSelected: -1 });
    renderChessAll(); animateReviewPiecePath(move.from, move.to); return true;
  }
  function selectChessReviewSquare(sq) {
    if (chess.review.exploreSelected >= 0 && applyChessReviewMove(chess.review.exploreSelected, sq)) return;
    const state = getChessReviewExploreState(); chess.review.exploreSelected = state.board[sq]?.c === state.turn ? sq : -1; renderChessAll();
  }
  function chessReviewSqFromPoint(event, board) {
    const rect = board.getBoundingClientRect(), col = clamp(Math.floor(((event.clientX - rect.left) / rect.width) * 8), 0, 7), row = clamp(Math.floor(((event.clientY - rect.top) / rect.height) * 8), 0, 7);
    return (chess.flipped ? 7 - row : row) * 8 + (chess.flipped ? 7 - col : col);
  }
  function animateReviewPiecePath(from, to) {
    const board = chess.ui?.reviewOverlay?.querySelector('.ch-review-board'), target = board?.children[chessVisibleIndex(to)]?.querySelector('.ch-review-piece');
    if (!board || !target) return;
    const size = board.getBoundingClientRect().width / 8, fi = chessVisibleIndex(from), ti = chessVisibleIndex(to);
    const dx = ((fi & 7) - (ti & 7)) * size, dy = ((fi >> 3) - (ti >> 3)) * size, dur = S.chess.animationStyle === 'arcade' ? 300 : S.chess.animationStyle === 'classic' ? 220 : 140;
    target.style.transition = 'none'; target.style.transform = `translate(${dx}px, ${dy}px) scale(.97)`; void target.getBoundingClientRect();
    requestAnimationFrame(() => { if (!target.isConnected) return; target.style.transition = `transform ${dur}ms cubic-bezier(.2,.8,.25,1)`; target.style.transform = 'translate(0,0) scale(1)'; setTimeout(() => { if (target.isConnected) { target.style.transition = ''; target.style.transform = ''; } }, dur + 45); });
  }
  function createChessReviewBoard(ply) {
    const exploring = !!chess.review.exploreState || chess.review.exploreSelected >= 0, rawRow = chess.review.moves.find((r) => r.ply === ply) || null;
    const showingBest = !exploring && rawRow && chess.review.viewMode === 'best', showingPV = !exploring && rawRow && chess.review.viewMode === 'pv';
    let state, lastMove;
    if (chess.review.exploreState) { state = chess.review.exploreState; lastMove = chess.review.exploreLast; }
    else if (showingBest) { state = getChessReviewState(ply - 1); lastMove = null; }
    else if (showingPV) { const pvInfo = getChessReviewPVState(rawRow, chess.review.pvIndex); state = pvInfo.state; lastMove = pvInfo.lastMove; }
    else { state = getChessReviewState(ply); lastMove = ply > 0 ? chess.moves[ply - 1] : null; }
    const reviewRow = (!exploring && !showingPV && !showingBest) ? rawRow : null;
    const legalTargets = new Set(chess.review.exploreSelected >= 0 ? chessLegalMoves(state).filter((m) => m.from === chess.review.exploreSelected).map((m) => m.to) : []);
    const board = h('div', { class: 'ch-review-board' }), theme = CHESS_BOARD_THEMES[S.chess.boardTheme] || CHESS_BOARD_THEMES.green;
    board.style.setProperty('--ch-light', theme.light); board.style.setProperty('--ch-dark', theme.dark); board.style.setProperty('--ch-coord-l', theme.coordLight); board.style.setProperty('--ch-coord-d', theme.coordDark);
    for (let vis = 0; vis < 64; vis++) {
      const vr = vis >> 3, vc = vis & 7, r = chess.flipped ? 7 - vr : vr, c = chess.flipped ? 7 - vc : vc, sq = r * 8 + c;
      const cell = h('div', { class: 'ch-review-sq ' + (((r + c) & 1) ? 'dark' : 'light') + (chess.review.exploreSelected === sq ? ' selected' : '') + (legalTargets.has(sq) ? ' legal-target' : '') });
      if (lastMove && (lastMove.from === sq || lastMove.to === sq)) cell.classList.add('last-move');
      if (vc === 0) cell.append(h('span', { class: 'ch-review-coord rank' }, CHESS_RANKS[r]));
      if (vr === 7) cell.append(h('span', { class: 'ch-review-coord file' }, CHESS_FILES[c]));
      const piece = state.board[sq];
      if (piece) cell.append(h('div', { class: 'ch-review-piece' }, createChessPieceSvg(piece.c, piece.t)));
      if (reviewRow && reviewRow.playedTo === sq) cell.append(h('span', { class: 'ch-review-grade ' + reviewRow.label.toLowerCase(), title: reviewRow.label }, chessReviewIcon(reviewRow.label)));
      if (legalTargets.has(sq)) cell.append(h('span', { class: 'ch-review-legal-dot' }));
      board.append(cell);
    }
    board.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; const sq = chessReviewSqFromPoint(e, board), st = getChessReviewExploreState(); if (st.board[sq]?.c === st.turn) { chess.review.dragFrom = sq; try { board.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); } });
    board.addEventListener('pointerup', (e) => { if (e.button !== 0 || chess.review.dragFrom < 0) return; const from = chess.review.dragFrom, to = chessReviewSqFromPoint(e, board); chess.review.dragFrom = -1; chess.review.suppressClick = true; if (!applyChessReviewMove(from, to)) selectChessReviewSquare(to); setTimeout(() => { chess.review.suppressClick = false; }, 0); e.preventDefault(); });
    board.addEventListener('pointercancel', () => { chess.review.dragFrom = -1; });
    board.addEventListener('click', (e) => { if (!chess.review.suppressClick) selectChessReviewSquare(chessReviewSqFromPoint(e, board)); });
    const drawBestArrow = rawRow && rawRow.showAlternative && (showingBest || (!exploring && !showingPV && state.board[rawRow.bestFrom]?.c === rawRow.color && state.board[rawRow.bestFrom]?.t === rawRow.bestPieceType));
    if (drawBestArrow) {
      const arrowSvg = svgEl('svg', { viewBox: '0 0 800 800', class: 'ch-review-arrow' });
      const ctr = (sq) => [(chess.flipped ? 7 - (sq & 7) : (sq & 7)) * 100 + 50, (chess.flipped ? 7 - (sq >> 3) : (sq >> 3)) * 100 + 50];
      const [x1, y1] = ctr(rawRow.bestFrom), [x2, y2] = ctr(rawRow.bestTo), dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, col = showingBest ? '#4ade80' : 'rgba(74,222,128,0.78)';
      arrowSvg.append(svgEl('defs', {}, svgEl('marker', { id: 'ch-review-arrowhead', markerWidth: 5, markerHeight: 5, refX: 3.2, refY: 2.5, orient: 'auto' }, svgEl('polygon', { points: '0 0, 5 2.5, 0 5', fill: col }))), svgEl('line', { x1, y1, x2: x2 - (dx / len) * 20, y2: y2 - (dy / len) * 20, stroke: col, 'stroke-width': showingBest ? 16 : 12, 'stroke-dasharray': showingBest ? '' : '24 16', 'stroke-linecap': 'round', 'marker-end': 'url(#ch-review-arrowhead)' }));
      board.append(arrowSvg);
    }
    return board;
  }
  function createChessReviewGraph(rows) {
    const graph = h('div', { class: 'ch-review-graph' }); graph.append(h('div', { class: 'ch-review-graph-zero' }));
    for (const row of rows) {
      const pos = row.eval >= 0, mag = clamp(Math.abs(row.eval) / 700 * 50, 4, 48);
      graph.append(h('button', { type: 'button', class: 'ch-review-graph-bar ' + (pos ? 'white' : 'black') + (row.ply === chess.review.selectedPly ? ' active' : ''), style: `height:${mag}%;transform:translateY(${pos ? '-50%' : '50%'});`, title: `Move ${Math.ceil(row.ply / 2)}${row.color === 'w' ? '.' : '...'}${row.san} (${row.label}) · ${chessReviewEvalText(row.eval)}`, onclick: () => selectChessReviewMove(row.ply) }));
    }
    return graph;
  }
  function createChessReviewBreakdown() {
    const keys = [
      ['Brilliant','!!','brilliant'],['Great','!','great'],['Best','★','best'],['Excellent','✓','excellent'],
      ['Good','·','good'],['Book','📖','book'],['Inaccuracy','?!','inaccuracy'],['Mistake','?','mistake'],
      ['Miss','×','miss'],['Blunder','??','blunder'],
    ], table = h('div', { class: 'ch-review-breakdown' });
    for (const [label, icon, cls] of keys) {
      const wc = chess.review.counts?.w?.[label] || 0, bc = chess.review.counts?.b?.[label] || 0;
      if (!wc && !bc) continue;
      table.append(h('div', { class: 'ch-rb-row' }, h('span', { class: 'ch-rb-num' }, String(wc)), h('span', { class: 'ch-rb-tag ' + cls }, `${icon} ${label}`), h('span', { class: 'ch-rb-num' }, String(bc))));
    }
    return table;
  }
  function renderChessReviewOverlay() {
    const overlay = chess.ui?.reviewOverlay; if (!overlay) return;
    if (!chess.review.open) { overlay.hidden = true; overlay.replaceChildren(); return; }
    overlay.hidden = false;
    const rows = chess.review.moves || [], selected = rows.find((r) => r.ply === chess.review.selectedPly) || (chess.review.selectedPly === 0 ? null : rows[rows.length - 1]), selectedPly = selected ? selected.ply : 0;
    const moveButtons = rows.map((row) => h('button', { class: 'ch-review-move' + (selected && row.ply === selected.ply ? ' selected' : ''), onclick: () => selectChessReviewMove(row.ply) }, h('span', { class: 'ch-review-num' }, `${Math.ceil(row.ply / 2)}${row.color === 'w' ? '.' : '...'}`), h('span', { class: 'ch-review-san' }, row.san), h('span', { class: 'ch-review-label ' + row.label.toLowerCase() }, `${chessReviewIcon(row.label)} ${row.label}`), h('span', { class: 'ch-review-acc' }, `${row.accuracy}%`)));
    const evalScore = selected ? selected.eval : 0, md = chessMateDistance(evalScore), evalFill = clamp(50 - (md > 0 ? 50 : md < 0 ? -50 : evalScore / 1400 * 50), 5, 95);
    const pvChips = selected && selected.pv?.length && selected.showAlternative ? h('div', { class: 'ch-review-pv' }, h('span', { class: 'ch-review-pv-lbl' }, 'Best line:'), ...selected.pv.slice(0, 6).map((step, idx) => h('button', { type: 'button', class: 'ch-review-pv-btn' + (chess.review.viewMode === 'pv' && chess.review.pvIndex === idx + 1 ? ' active' : ''), onclick: () => { Object.assign(chess.review, { exploreState: null, exploreSelected: -1, viewMode: 'pv', pvIndex: idx + 1 }); renderChessReviewOverlay(); } }, step.san))) : null;
    const coachActions = selected && !chess.review.busy ? h('div', { class: 'ch-review-coach-btns' }, selected.showAlternative ? h('button', { type: 'button', class: 'btn ch-mini-btn' + (chess.review.viewMode === 'best' ? ' active' : ''), onclick: () => toggleChessReviewBest() }, chess.review.viewMode === 'best' ? '↩ Show Played' : `💡 Show ${selected.bestSan} (B)`) : null, selected.showAlternative && selected.pv?.length ? h('button', { type: 'button', class: 'btn ch-mini-btn', onclick: () => stepChessReviewPV(1) }, chess.review.viewMode === 'pv' ? `Next PV (${chess.review.pvIndex}/${selected.pv.length})` : '▶ Best Line') : null, selected.showAlternative ? h('button', { type: 'button', class: 'btn ch-mini-btn', onclick: retryChessReviewMove }, '↺ Retry') : null, chess.review.exploreState || chess.review.viewMode !== 'after' ? h('button', { type: 'button', class: 'btn ch-mini-btn active', onclick: () => selectChessReviewMove(selectedPly) }, 'Return') : null) : null;
    const coach = chess.review.exploreState ? h('div', { class: 'ch-review-coach' }, h('div', { class: 'ch-review-coach-title' }, 'Analysis Board'), h('div', { class: 'ch-review-coach-text' }, 'Try alternative legal moves freely for both sides.'), coachActions) : chess.review.busy ? h('div', { class: 'ch-review-loading' }, h('span', { class: 'ch-review-spinner' }), h('div', { style: 'flex:1;' }, h('div', {}, `Analyzing position… ${chess.review.progress || 0}%`), h('div', { class: 'ch-review-pbar' }, h('div', { class: 'ch-review-pbar-fill', style: `width:${chess.review.progress || 0}%` })))) : h('div', { class: 'ch-review-coach' }, h('div', { class: 'ch-review-coach-title' }, selected ? `Coach · Move ${Math.ceil(selected.ply / 2)}${selected.color === 'w' ? '.' : '...'}${selected.san}` : 'Coach'), selected ? h('div', { class: 'ch-review-live-grade ' + selected.label.toLowerCase() }, `${chessReviewIcon(selected.label)} ${selected.label} · ${selected.accuracy}% acc`) : null, h('div', { class: 'ch-review-coach-text' }, selected ? selected.tip : 'Pick a move from the list or click the evaluation graph.'), pvChips, coachActions);
    const modeSwitch = h('div', { class: 'ch-review-modes' }, h('button', { type: 'button', class: 'btn ch-mini-btn' + (chess.review.mode === 'fast' ? ' active' : ''), onclick: () => buildChessReview('fast') }, 'Fast'), h('button', { type: 'button', class: 'btn ch-mini-btn' + (chess.review.mode === 'deep' ? ' active' : ''), onclick: () => buildChessReview('deep') }, 'Deep'), h('button', { type: 'button', class: 'btn ch-mini-btn', title: 'Flip review board (F)', onclick: () => { chess.flipped = !chess.flipped; renderChessReviewOverlay(); } }, '⇅'), h('button', { class: 'ch-review-close', type: 'button', 'aria-label': 'Close game review', onclick: closeChessReview }, '✕ Close'));
    const wElo = chess.review.perfElo?.w ? `~${chess.review.perfElo.w}` : '—', bElo = chess.review.perfElo?.b ? `~${chess.review.perfElo.b}` : '—';
    overlay.replaceChildren(
      h('div', { class: 'ch-review-card' },
        h('div', { class: 'ch-review-head' },
          h('div', {},
            h('div', { class: 'ch-review-title' }, 'Game Review'),
            h('div', { class: 'ch-review-subtitle' }, chess.review.busy ? `${chess.review.mode === 'deep' ? 'Deep' : 'Fast'} multi-PV analysis` : `Win% accuracy · ACPL · Est. Elo (${chess.review.mode === 'deep' ? 'Deep d7' : 'Fast d4'})`)
          ),
          modeSwitch
        ),
        h('div', { class: 'ch-review-scroll' },
          h('div', { class: 'ch-review-accuracy' },
            h('div', { class: 'ch-review-player white' }, h('div', {}, h('span', {}, 'White'), h('div', { class: 'ch-rp-sub' }, `ACPL ${chess.review.acpl?.w ?? 0} · Est. ${wElo}`)), h('strong', {}, `${chess.review.accuracy.w || 0}%`)),
            h('div', { class: 'ch-review-player black' }, h('div', {}, h('span', {}, 'Black'), h('div', { class: 'ch-rp-sub' }, `ACPL ${chess.review.acpl?.b ?? 0} · Est. ${bElo}`)), h('strong', {}, `${chess.review.accuracy.b || 0}%`))
          ),
          h('div', { class: 'ch-review-stage' },
            h('div', { class: 'ch-review-evalbar' },
              h('div', { class: 'ch-review-eval-black', style: `height:${evalFill}%;` }),
              h('span', { class: 'ch-review-eval-text' }, chessReviewEvalText(evalScore))
            ),
            createChessReviewBoard(selectedPly),
            h('div', { class: 'ch-review-side' },
              h('div', { class: 'ch-review-side-title' }, 'Evaluation (click bar to jump)'),
              createChessReviewGraph(rows),
              coach,
              !chess.review.busy ? createChessReviewBreakdown() : null
            )
          ),
          h('div', { class: 'ch-review-nav' },
            h('button', { class: 'btn ch-review-nav-btn', title: 'Start (Home)', disabled: selectedPly <= 0, onclick: () => selectChessReviewMove(0) }, '⏮'),
            h('button', { class: 'btn ch-review-nav-btn', title: 'Previous (←)', disabled: selectedPly <= 0, onclick: () => selectChessReviewMove(selectedPly - 1) }, '←'),
            h('span', { class: 'ch-review-nav-label' }, selectedPly ? `Move ${selectedPly} / ${rows.length}` : 'Starting position'),
            h('button', { class: 'btn ch-review-nav-btn', title: 'Next (→)', disabled: selectedPly >= rows.length, onclick: () => selectChessReviewMove(selectedPly + 1) }, '→'),
            h('button', { class: 'btn ch-review-nav-btn', title: 'End (End)', disabled: selectedPly >= rows.length, onclick: () => selectChessReviewMove(rows.length) }, '⏭')
          ),
          h('div', { class: 'ch-review-list' }, moveButtons.length ? moveButtons : h('div', { class: 'ch-empty-note' }, 'Moves will appear here once analysis completes.'))
        )
      )
    );

  }
  function renderChessAll() {
    const u = chess.ui;
    if (!u) return;
    u.modePlayBtn.classList.toggle('active', chess.mode === 'bot');
    u.modeOnlineBtn.classList.toggle('active', chess.mode === 'online');
    u.modeLocalBtn.classList.toggle('active', chess.mode === 'local');

    // Setup box (Bot or Local)
    if (chess.mode === 'bot') {
      u.setupBox.hidden = false;
      const activeBot = CHESS_BOTS[S.chess.botLevel] || CHESS_BOTS.casual;
      const botSel = h('select', { style: 'flex:1; min-width:0; padding:5px 8px; font-size:12px;' }, Object.entries(CHESS_BOTS).map(([k, b]) => h('option', { value: k }, `${b.icon || '🤖'} ${b.name} (${b.elo}) · ${b.style}`)));
      botSel.value = CHESS_BOTS[S.chess.botLevel] ? S.chess.botLevel : 'casual';
      botSel.addEventListener('change', () => { S.chess.botLevel = botSel.value; save(); resetChessGame({ mode: 'bot' }); });
      const colSel = h('select', { style: 'padding:5px 6px; font-size:12px;' }, [['random', '🎲'], ['w', '♔ W'], ['b', '♚ B']].map(([k, v]) => h('option', { value: k }, v)));
      colSel.value = S.chess.playAs || 'random';
      colSel.addEventListener('change', () => { S.chess.playAs = colSel.value; save(); resetChessGame({ mode: 'bot' }); });
      u.setupBox.replaceChildren(h('div', { class: 'ch-inline-row' }, botSel, colSel), h('div', { class: 'ch-bot-meta-desc' }, `${activeBot.icon || '🤖'} ${activeBot.desc}`), h('div', { class: 'ch-inline-row' }, h('span', { class: 'ch-bot-clock-note' }, '⏱ Bot games are untimed'), h('button', { class: 'btn active ch-mini-btn', style: 'flex:1;', onclick: () => resetChessGame({ mode: 'bot' }) }, chess.botThinking ? (chess.botDepthLabel ? 'Thinking… ' + chess.botDepthLabel : 'Thinking…') : 'New Bot Game')));
    } else if (chess.mode === 'local') {
      u.setupBox.hidden = false;
      const tcSel = h('select', { style: 'flex:1; padding:5px 6px; font-size:12px;' },
        Object.entries(CHESS_TIME_CONTROLS).map(([k, v]) => h('option', { value: k }, v.label))
      );
      tcSel.value = S.chess.timeControl || '3+2';
      tcSel.addEventListener('change', () => { S.chess.timeControl = tcSel.value; save(); resetChessGame({ mode: 'local' }); });
      const flipCheck = h('input', { type: 'checkbox' });
      flipCheck.checked = !!S.chess.flipLocal;
      flipCheck.addEventListener('change', () => { S.chess.flipLocal = flipCheck.checked; save(); });
      u.setupBox.replaceChildren(
        h('div', { class: 'ch-inline-row' }, tcSel, h('button', { class: 'btn active ch-mini-btn', onclick: () => resetChessGame({ mode: 'local' }) }, 'New Local Game')),
        h('label', { class: 'ch-stay-online' }, flipCheck, 'Auto-flip board after each turn')
      );
    } else {
      u.setupBox.hidden = true;
    }

    chessRenderOnlinePanel();

    // Online draw offer / quick chat box
    if (chess.mode === 'online' && chess.online.active) {
      u.chatBox.hidden = false;
      const nodes = [];
      if (chess.online.drawOfferedBy === 'opp' && !chess.result) {
        nodes.push(
          h('div', { class: 'ch-draw-banner' },
            h('span', {}, `${chess.online.oppName} offers a draw`),
            h('button', { class: 'btn active ch-mini-btn', onclick: () => { chessPublish(chessNet.gameSub, { type: 'draw_accept', gameId: chess.online.gameId, senderId: chessNet.id }); finishChessGame('draw', 'Draw', 'by Mutual Agreement'); } }, 'Accept'),
            h('button', { class: 'btn danger ch-mini-btn', onclick: () => { chess.online.drawOfferedBy = null; chessPublish(chessNet.gameSub, { type: 'draw_decline', gameId: chess.online.gameId, senderId: chessNet.id }); renderChessAll(); } }, 'Decline')
          )
        );
      }
      const chatPills = ['GLHF!', 'Nice move!', 'GG!', 'Rematch?'].map((txt) =>
        h('button', {
          class: 'btn ch-chat-pill',
          onclick: () => {
            chessPublish(chessNet.gameSub, { type: 'chat', gameId: chess.online.gameId, senderId: chessNet.id, text: txt });
            chess.online.lastChat = `You: ${txt}`;
            renderChessAll();
          },
        }, txt)
      );
      nodes.push(h('div', { class: 'ch-chat-row' }, ...chatPills));
      if (chess.online.lastChat) nodes.push(h('div', { class: 'ch-chat-log' }, chess.online.lastChat));
      u.chatBox.replaceChildren(...nodes);
    } else {
      u.chatBox.hidden = true;
    }

    // Move list
    const pairs = [];
    for (let i = 0; i < chess.moves.length; i += 2) {
      const mW = chess.moves[i];
      const mB = chess.moves[i + 1];
      const row = h('div', { class: 'ch-move-row' },
        h('span', { class: 'ch-mnum' }, (i / 2 + 1) + '.'),
        h('button', {
          class: 'ch-mbtn' + (chess.viewPly === i + 1 ? ' cur' : ''),
          onclick: () => { chess.viewPly = i + 1; renderChessAll(); },
        }, mW.san),
        mB ? h('button', {
          class: 'ch-mbtn' + (chess.viewPly === i + 2 ? ' cur' : ''),
          onclick: () => { chess.viewPly = i + 2; renderChessAll(); },
        }, mB.san) : h('span', { class: 'ch-mbtn empty' }, '')
      );
      pairs.push(row);
    }
    if (!pairs.length) pairs.push(h('div', { class: 'ch-empty-note' }, 'Make a move on the board to begin. Right-click squares/drag for arrows, or queue premoves on your opponent’s turn.'));
    u.movesBox.replaceChildren(...pairs);
    if (chess.viewPly === chess.moves.length) u.movesBox.scrollTop = u.movesBox.scrollHeight;

    // Navigation bar
    u.navBar.replaceChildren(
      h('button', { class: 'btn ch-nav-btn', title: 'First move', disabled: chess.viewPly === 0, onclick: () => { chess.viewPly = 0; renderChessAll(); } }, '⏮'),
      h('button', { class: 'btn ch-nav-btn', title: 'Previous move (Left Arrow)', disabled: chess.viewPly === 0, onclick: () => { chess.viewPly = Math.max(0, chess.viewPly - 1); renderChessAll(); } }, '◀'),
      h('button', { class: 'btn ch-nav-btn', title: 'Next move (Right Arrow)', disabled: chess.viewPly >= chess.moves.length, onclick: () => { chess.viewPly = Math.min(chess.moves.length, chess.viewPly + 1); renderChessAll(); } }, '▶'),
      h('button', { class: 'btn ch-nav-btn', title: 'Live position', disabled: chess.viewPly >= chess.moves.length, onclick: () => { chess.viewPly = chess.moves.length; renderChessAll(); } }, '⏭'),
      h('button', { class: 'btn ch-nav-btn', title: 'Flip board (F)', onclick: () => { chess.flipped = !chess.flipped; renderChessBoard(); } }, '⇅')
    );

    // Match actions
    const actBtns = [];
    if (!chess.result) {
      if (chess.mode === 'online' && chess.online.active) {
        actBtns.push(h('button', {
          class: 'btn ch-mini-btn',
          disabled: chess.online.drawOfferedBy === 'me' || chess.moves.length < 2,
          onclick: () => {
            chess.online.drawOfferedBy = 'me';
            chessPublish(chessNet.gameSub, { type: 'draw_offer', gameId: chess.online.gameId, senderId: chessNet.id });
            toast('Draw offer sent');
            renderChessAll();
          },
        }, chess.online.drawOfferedBy === 'me' ? 'Draw Sent' : '½ Draw'));
      }
      actBtns.push(h('button', {
        class: 'btn danger ch-mini-btn',
        disabled: chess.moves.length === 0 && chess.mode !== 'online',
        onclick: () => {
          if (chess.mode === 'online' && chess.online.active) {
            if (chess.moves.length < 2) {
              chessPublish(chessNet.gameSub, { type: 'abort', gameId: chess.online.gameId, senderId: chessNet.id });
              finishChessGame('draw', 'Game Aborted', 'You aborted the game');
            } else {
              chessPublish(chessNet.gameSub, { type: 'resign', gameId: chess.online.gameId, senderId: chessNet.id });
              const winner = chess.myColor === 'w' ? 'b' : 'w';
              finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'You resigned');
            }
          } else {
            const loser = chess.mode === 'local' ? chess.state.turn : chess.myColor;
            const winner = loser === 'w' ? 'b' : 'w';
            finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'by Resignation');
          }
        },
      }, chess.moves.length < 2 && chess.mode === 'online' ? '✖ Abort' : '🏳 Resign'));
    } else {
      actBtns.push(
        h('button', { class: 'btn active ch-mini-btn', onclick: openChessReview }, '📊 Review'),
        h('button', { class: 'btn active ch-mini-btn', onclick: () => triggerChessRematch() }, chess.mode === 'online' && chess.online.rematchOfferedBy === 'opp' ? 'Accept Rematch' : '↻ Rematch'),
        h('button', { class: 'btn ch-mini-btn', onclick: () => resetChessGame({ mode: chess.mode }) }, 'New Game')
      );
    }
    u.actionBar.replaceChildren(...actBtns);

    // Quick settings strip
    const themeSel = h('select', { style: 'padding:3px 6px; font-size:11px;' },
      Object.entries(CHESS_BOARD_THEMES).map(([k, t]) => h('option', { value: k }, t.name))
    );
    themeSel.value = S.chess.boardTheme || 'green';
    themeSel.addEventListener('change', () => { S.chess.boardTheme = themeSel.value; save(); renderChessBoard(); });

    const animSel = h('select', { class: 'ch-animation-select', title: 'Piece animation style' },
      [['arcade', 'Arcade motion'], ['classic', 'Classic motion'], ['minimal', 'Minimal motion']].map(([k, label]) => h('option', { value: k }, label))
    );
    animSel.value = S.chess.animationStyle || 'arcade';
    animSel.addEventListener('change', () => { S.chess.animationStyle = animSel.value; save(); renderChessBoard(); });

    const togglePill = (key, label) => h('button', {
      class: 'btn ch-mini-btn' + (S.chess[key] ? ' active' : ''),
      onclick: () => { S.chess[key] = !S.chess[key]; save(); renderChessAll(); },
    }, label);

    u.prefsBar.replaceChildren(
      themeSel,
      animSel,
      togglePill('premoves', 'Premove'),
      togglePill('autoQueen', 'Auto-Q'),
      togglePill('sound', '🔊'),
      h('button', {
        class: 'btn ch-mini-btn',
        title: 'Re-hide the secret Chess tab from the sidebar',
        onclick: () => {
          S.chess.unlocked = false;
          save();
          if (ui.tabBtns.chess) ui.tabBtns.chess.hidden = true;
          activeTab = 'extras';
          renderTab();
          toast('Secret Chess tab hidden again');
        },
      }, 'Hide Tab')
    );

    const opening = chessOpeningInfo(chess.viewPly);
    u.openingBar.replaceChildren(
      h('span', { class: 'ch-opening-kicker' }, opening.eco || 'OPENING'),
      h('span', { class: 'ch-opening-name', title: opening.name }, opening.name),
      opening.ply ? h('span', { class: 'ch-opening-ply' }, `${opening.ply} ply`) : null
    );
    renderChessBoard();
    renderChessReviewOverlay();
  }

  function tickChessClocks() {
    if (!chess.ui || chess.result || !chessClockEnabled()) return;
    const tcObj = CHESS_TIME_CONTROLS[chess.timeControl] || CHESS_TIME_CONTROLS['3+2'];
    if (!tcObj.baseMs || chess.moves.length < 1 || chess.premoveFiring) {
      chess.clocks.lastTick = performance.now();
      return;
    }
    const now = performance.now();
    const dt = Math.max(0, now - chess.clocks.lastTick);
    chess.clocks.lastTick = now;
    const active = chess.state.turn;
    chess.clocks[active] = Math.max(0, chess.clocks[active] - dt);

    if (chess.clocks[active] < 10000 && !chess.clocks.lowTimeWarned[active] && (chess.mode === 'local' || active === chess.myColor)) {
      chess.clocks.lowTimeWarned[active] = true;
      playChessSound('lowtime');
    }

    if (chess.clocks[active] <= 0) {
      const winner = active === 'w' ? 'b' : 'w';
      if (chess.mode === 'online' && chess.online.active && chessNet.gameSub) {
        if (active === chess.myColor) {
          chessPublish(chessNet.gameSub, { type: 'timeout', gameId: chess.online.gameId, senderId: chessNet.id, loser: chess.myColor, ply: chess.moves.length });
          if (chessTimeoutDraw(chess.state.board, winner)) finishChessGame('draw', 'Draw', 'Timeout vs Insufficient Material');
          else finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'on Time');
          return;
        }
        if (!chess.online.flagCheckSentAt) {
          chess.online.flagCheckSentAt = now;
          chess.online.flagCheckDeadline = now + 2500;
          chessPublish(chessNet.gameSub, { type: 'flag_check', gameId: chess.online.gameId, senderId: chessNet.id, ply: chess.moves.length });
        } else if (now >= chess.online.flagCheckDeadline) {
          chessPublish(chessNet.gameSub, { type: 'timeout', gameId: chess.online.gameId, senderId: chessNet.id, loser: active, ply: chess.moves.length });
          if (chessTimeoutDraw(chess.state.board, winner)) finishChessGame('draw', 'Draw', 'Timeout vs Insufficient Material');
          else finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'on Time');
          return;
        }
      } else {
        if (chessTimeoutDraw(chess.state.board, winner)) finishChessGame('draw', 'Draw', 'Timeout vs Insufficient Material');
        else finishChessGame(winner, `${winner === 'w' ? 'White' : 'Black'} Won`, 'on Time');
        return;
      }
    }

    if (menuOpen && activeTab === 'chess') {
      const topColor = chess.flipped ? 'w' : 'b';
      const botColor = chess.flipped ? 'b' : 'w';
      const updateBarClock = (bar, col) => {
        const cl = bar?.querySelector('.ch-clock');
        if (cl) {
          cl.textContent = fmtChessClock(chess.clocks[col], true);
          cl.classList.toggle('low', chess.clocks[col] < 20000);
        }
      };
      updateBarClock(chess.ui.topBar, topColor);
      updateBarClock(chess.ui.botBar, botColor);
    }
  }
