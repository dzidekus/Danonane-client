  /* Chess Game Loop, Premoves & Board Interactions */
  function resetChessGame(opts = {}) {
    chess.botSearchToken = (chess.botSearchToken || 0) + 1;
    chess.botDepthLabel = '';
    clearTimeout(chess.botTimer);
    clearTimeout(chess.premoveTimer);
    chess.premoveTimer = 0;
    chess.premoveFiring = false;
    if (chess.drag?.ghost) chess.drag.ghost.remove();
    chess.drag = null;
    chess.botThinking = false;
    if (!opts.keepOnline) {
      if (chess.online.active && !chess.result && chessNet.gameSub) {
        chessPublish(chessNet.gameSub, { type: chess.moves.length < 2 ? 'abort' : 'resign', gameId: chess.online.gameId, senderId: chessNet.id });
      }
      if (chessNet.gameSub) { chessUnsubscribe(chessNet.gameSub); chessNet.gameSub = ''; }
      chess.online = { active: false, gameId: '', oppId: '', oppName: 'Opponent', seqOut: 0, seqIn: 0, drawOfferedBy: null, rematchOfferedBy: null, lastChat: '', flagCheckSentAt: 0, flagCheckDeadline: 0 };
    }
    chess.mode = opts.mode || chess.mode || 'bot';
    chess.timeControl = opts.tc || S.chess.timeControl || '3+2';
    const tcObj = CHESS_TIME_CONTROLS[chess.timeControl] || CHESS_TIME_CONTROLS['3+2'];
    if (opts.myColor) chess.myColor = opts.myColor;
    else if (chess.mode === 'bot') {
      chess.myColor = S.chess.playAs === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : S.chess.playAs;
    } else if (chess.mode === 'local') {
      chess.myColor = 'w';
    }
    chess.flipped = chess.mode === 'local' ? false : chess.myColor === 'b';
    chess.startState = chessParseFEN(CHESS_START_FEN);
    chess.state = chessCloneState(chess.startState);
    chess.moves = [];
    chess.viewPly = 0;
    chess.selectedSq = -1;
    chess.legalFromSelected = [];
    chess.premoveQueue = [];
    chess.pendingPromo = null;
    chess.markedSquares.clear();
    chess.arrows = [];
    chess.result = null;
    chess.resultDismissed = false;
    chess.review.token++;
    chess.review = { open: false, busy: false, mode: chess.review.mode || 'fast', progress: 0, moves: [], selectedPly: 0, viewMode: 'after', pvIndex: 0, accuracy: { w: 0, b: 0 }, acpl: { w: 0, b: 0 }, perfElo: { w: 0, b: 0 }, counts: { w: {}, b: {} }, token: chess.review.token, exploreState: null, exploreSelected: -1, exploreLast: null, dragFrom: -1, suppressClick: false };
    const clockMs = chess.mode === 'bot' ? 0 : tcObj.baseMs;
    chess.clocks = { w: clockMs, b: clockMs, lastTick: performance.now(), lowTimeWarned: { w: false, b: false } };
    chessPublishPresence(false);
    renderChessAll();
    maybeScheduleBotMove();
  }

  function finishChessGame(winner, title, reason) {
    chess.botSearchToken = (chess.botSearchToken || 0) + 1;
    chess.botDepthLabel = '';
    clearTimeout(chess.botTimer);
    clearTimeout(chess.premoveTimer);
    chess.premoveTimer = 0;
    chess.premoveFiring = false;
    if (chess.drag?.ghost) chess.drag.ghost.remove();
    chess.drag = null;
    chess.botThinking = false;
    chess.premoveQueue = [];
    chess.pendingPromo = null;
    chess.selectedSq = -1;
    chess.legalFromSelected = [];
    chess.online.flagCheckSentAt = 0;
    chess.online.flagCheckDeadline = 0;
    chess.result = { winner, title, reason };
    chess.resultDismissed = false;
    playChessSound('gameover');
    chessPublishPresence(false);
    renderChessAll();
  }
  function chessReviewStats(rows) {
    const out = { accuracy: { w: 0, b: 0 }, acpl: { w: 0, b: 0 }, perfElo: { w: 0, b: 0 }, counts: { w: {}, b: {} } };
    for (const c of ['w', 'b']) {
      const side = rows.filter((r) => r.color === c), counts = {};
      for (const lbl of CHESS_REVIEW_LABELS) counts[lbl] = 0;
      let lossSum = 0, accSum = 0, accCount = 0;
      for (const r of side) { counts[r.label] = (counts[r.label] || 0) + 1; if (r.label !== 'Forced') { accSum += r.accuracy; accCount++; lossSum += Math.min(r.cpLoss, 600); } }
      const avgAcc = accCount ? accSum / accCount : 100, acpl = accCount ? Math.round(lossSum / accCount) : 0;
      const variance = accCount ? side.filter((r) => r.label !== 'Forced').reduce((s, r) => s + Math.pow(r.accuracy - avgAcc, 2), 0) / accCount : 0;
      const acc = accCount ? Math.round(clamp(avgAcc - Math.min(8, Math.sqrt(variance) * 0.08), 0, 100)) : 0;
      out.counts[c] = counts; out.accuracy[c] = acc; out.acpl[c] = acpl; out.perfElo[c] = accCount ? chessEstimatePerfElo(acc, acpl) : 0;
    }
    return out;
  }
  async function buildChessReview(modeOverride = null) {
    if (!chess.result || !chess.moves.length) return;
    const mode = modeOverride || chess.review.mode || 'fast', token = ++chess.review.token;
    chess.review = { open: true, busy: true, mode, progress: 0, moves: [], selectedPly: 0, viewMode: 'after', pvIndex: 0, accuracy: { w: 0, b: 0 }, acpl: { w: 0, b: 0 }, perfElo: { w: 0, b: 0 }, counts: { w: {}, b: {} }, token, exploreState: null, exploreSelected: -1, exploreLast: null, dragFrom: -1, suppressClick: false };
    renderChessAll(); await new Promise((resolve) => setTimeout(resolve, 25));
    const cfg = mode === 'deep' ? { depth: 7, timeMs: 220, multiPV: 2, quiesce: true } : { depth: 4, timeMs: 85, multiPV: 2, quiesce: true };
    const historyStates = [chessCloneState(chess.startState)], preEvals = [], totalPlies = chess.moves.length;
    let state = chessCloneState(chess.startState);
    for (let i = 0; i < totalPlies; i++) {
      if (token !== chess.review.token) return;
      const recorded = chess.moves[i];
      preEvals.push(chessAnalyzePosition(state, { ...cfg, historyStates }));
      chess.review.progress = Math.round(((i + 1) / (totalPlies + 1)) * 100);
      const legal = chessLegalMoves(state), played = legal.find((m) => m.from === recorded.from && m.to === recorded.to && (!m.promo || m.promo === (recorded.promo || 'q')));
      if (!played) break;
      chessMakeInPlace(state, played); historyStates.push(chessCloneState(state));
      if (i % 2 === 1 || i === totalPlies - 1) { renderChessReviewOverlay(); await new Promise((resolve) => setTimeout(resolve, 0)); }
    }
    if (token !== chess.review.token) return;
    const finalLegal = chessLegalMoves(state);
    const afterFinal = finalLegal.length ? chessAnalyzePosition(state, { depth: cfg.depth, timeMs: cfg.timeMs, multiPV: 1, quiesce: true, historyStates }) : null;
    const rows = []; state = chessCloneState(chess.startState); let prevOppDropWin = 0;
    for (let i = 0; i < preEvals.length; i++) {
      if (token !== chess.review.token) return;
      const recorded = chess.moves[i], legal = chessLegalMoves(state), played = legal.find((m) => m.from === recorded.from && m.to === recorded.to && (!m.promo || m.promo === (recorded.promo || 'q')));
      if (!played) break;
      const beforeState = chessCloneState(state), mover = beforeState.turn, opp = mover === 'w' ? 'b' : 'w', afterState = chessCloneState(state); chessMakeInPlace(afterState, played);
      const rBefore = preEvals[i], bestEntry = rBefore.best || { move: played, score: 0, pv: [] }, bestMv = bestEntry.move;
      const bestSan = chessReviewMoveSan(beforeState, bestMv, legal), bestSame = bestMv.from === played.from && bestMv.to === played.to && (bestMv.promo || null) === (played.promo || null);
      const scoreBefore = bestEntry.score, nextLegal = chessLegalMoves(afterState);
      const isMate = !nextLegal.length && chessIsAttacked(afterState.board, afterState.kingSq[opp], mover), isStalemate = !nextLegal.length && !isMate;
      const scoreAfter = isMate ? CHESS_MATE - 1 : (isStalemate || afterState.halfmove >= 100 || chessInsufficient(afterState.board)) ? 0 : (i + 1 < preEvals.length && preEvals[i + 1].best) ? -preEvals[i + 1].best.score : -(afterFinal?.best?.score || 0);
      const evalWhite = mover === 'w' ? scoreAfter : -scoreAfter, winBefore = chessCpToWinPct(scoreBefore), winAfter = chessCpToWinPct(scoreAfter);
      const winLoss = bestSame ? 0 : Math.max(0, winBefore - winAfter), cpLoss = bestSame ? 0 : Math.max(0, Math.round(scoreBefore - scoreAfter));
      const bestGapWin = rBefore.moves[1] ? Math.max(0, chessCpToWinPct(rBefore.moves[0].score) - chessCpToWinPct(rBefore.moves[1].score)) : 0;
      const mateBefore = chessMateDistance(scoreBefore), mateAfter = chessMateDistance(scoreAfter), book = chessOpeningBookEntryAt(afterState);
      const prevRec = i > 0 ? chess.moves[i - 1] : null, isForcedRecapture = !!(prevRec && prevRec.captured && played.cap && played.to === prevRec.to && rBefore.moves.length > 1 && bestGapWin > 25);
      const sacInfo = !isMate && !book ? chessIsTrueSacrifice(beforeState, played, afterState, winLoss, winAfter, isForcedRecapture) : null;
      let label;
      if (legal.length === 1) label = 'Forced';
      else if (isMate) label = 'Best';
      else if (book && winLoss <= 8 && !CHESS_BOOK_SKIP_STRONG.has(book.name)) label = 'Book';
      else if (mateAfter < 0) label = 'Blunder';
      else if (sacInfo) label = 'Brilliant';
      else if (bestSame && bestGapWin >= 15 && winAfter >= 45) label = 'Great';
      else if (prevOppDropWin >= 14 && !bestSame && winLoss >= 8) label = 'Miss';
      else if (bestSame || winLoss <= 0.6) label = 'Best';
      else if (winLoss <= 2.5) label = 'Excellent';
      else if (winLoss <= 6.0) label = 'Good';
      else if (winLoss <= 12.0) label = 'Inaccuracy';
      else if (winLoss <= 22.0) label = 'Mistake';
      else label = 'Blunder';
      const accuracy = (label === 'Book' && winLoss <= 6) || isMate || label === 'Forced' || bestSame ? 100 : (mateAfter < 0 && mateBefore >= 0 ? Math.min(15, chessMoveAccuracyFromWinLoss(winLoss)) : chessMoveAccuracyFromWinLoss(winLoss));
      const pv = Array.isArray(bestEntry.pv) ? bestEntry.pv : [], showAlternative = !bestSame && label !== 'Book' && label !== 'Forced' && label !== 'Brilliant' && winLoss > 2.5;
      const row = { ply: i + 1, color: mover, san: recorded.san, bestSan, bestFrom: bestMv.from, bestTo: bestMv.to, bestPromo: bestMv.promo || null, bestPieceType: beforeState.board[bestMv.from]?.t || null, playedFrom: played.from, playedTo: played.to, cpLoss, winLoss, accuracy, bestSame, showAlternative, eval: Math.round(evalWhite), label, pv, openingName: book?.name || '', openingEco: book?.eco || '', sacInfo };
      row.tip = chessBuildCoachCommentary({ label, color: mover, san: recorded.san, bestSan, beforeState, afterState, played, best: bestMv, scoreBefore, scoreAfter, winLoss, bestGapWin, mateBefore, mateAfter, openingName: row.openingName, openingEco: row.openingEco, pv, sacInfo });
      rows.push(row); prevOppDropWin = (label === 'Mistake' || label === 'Blunder' || label === 'Miss') ? winLoss : 0; chessMakeInPlace(state, played);
    }
    const stats = chessReviewStats(rows);
    Object.assign(chess.review, { moves: rows, accuracy: stats.accuracy, acpl: stats.acpl, perfElo: stats.perfElo, counts: stats.counts, busy: false, progress: 100, selectedPly: rows.length ? 1 : 0, viewMode: 'after', pvIndex: 0 });
    chess.viewPly = rows.length ? 1 : 0; renderChessAll();
  }
  function openChessReview() { if (!chess.result || !chess.moves.length) return; if (chess.review.moves.length && !chess.review.busy) { chess.review.open = true; renderChessAll(); return; } buildChessReview(); }
  function closeChessReview() { chess.review.open = false; renderChessAll(); }
  function selectChessReviewMove(ply, opts = {}) {
    const clamped = clamp(ply, 0, chess.moves.length), prev = chess.review.selectedPly;
    Object.assign(chess.review, { selectedPly: clamped, viewMode: opts.viewMode || 'after', pvIndex: 0, exploreState: null, exploreSelected: -1, exploreLast: null, dragFrom: -1, suppressClick: false });
    chess.viewPly = clamped; renderChessAll();
    const activeBtn = chess.ui?.reviewOverlay?.querySelector('.ch-review-move.selected'); if (activeBtn) activeBtn.scrollIntoView({ block: 'nearest' });
    if (chess.review.viewMode === 'after') { const step = clamped === prev + 1 ? chess.moves[clamped - 1] : clamped === prev - 1 ? chess.moves[prev - 1] : null; if (step) animateReviewPiecePath(clamped === prev + 1 ? step.from : step.to, clamped === prev + 1 ? step.to : step.from); }
  }
  function toggleChessReviewBest(mode) { const row = chess.review.moves.find((r) => r.ply === chess.review.selectedPly); if (!row) return; Object.assign(chess.review, { exploreState: null, exploreSelected: -1, exploreLast: null, viewMode: mode || (chess.review.viewMode === 'best' ? 'after' : 'best') }); chess.review.pvIndex = chess.review.viewMode === 'best' ? 1 : 0; renderChessReviewOverlay(); }
  function stepChessReviewPV(dir) { const row = chess.review.moves.find((r) => r.ply === chess.review.selectedPly); if (!row?.pv?.length) return; Object.assign(chess.review, { exploreState: null, exploreSelected: -1, exploreLast: null, viewMode: 'pv', pvIndex: clamp((chess.review.pvIndex || 0) + dir, 0, row.pv.length) }); renderChessReviewOverlay(); }
  function retryChessReviewMove() { const ply = chess.review.selectedPly; if (ply <= 0) return; Object.assign(chess.review, { exploreState: chessCloneState(getChessReviewState(ply - 1)), exploreSelected: -1, exploreLast: null, viewMode: 'after' }); renderChessReviewOverlay(); }
  function clearChessPremoves() {
    clearTimeout(chess.premoveTimer);
    chess.premoveTimer = 0;
    chess.premoveFiring = false;
    chess.premoveQueue = [];
    if (chess.pendingPromo?.isPremove) chess.pendingPromo = null;
    chess.selectedSq = -1;
    chess.legalFromSelected = [];
  }

  function buildVirtualPremoveBoard() {
    const board = chess.state.board.map((p) => (p ? { ...p } : null));
    const castling = { ...chess.state.castling };
    for (const pm of chess.premoveQueue) {
      const p = board[pm.from];
      if (!p || p.c !== chess.myColor) continue;
      board[pm.to] = pm.promo ? { c: p.c, t: pm.promo } : p;
      board[pm.from] = null;
      if (p.t === 'k' && Math.abs((pm.to & 7) - (pm.from & 7)) === 2) {
        if (pm.to === 62) { board[61] = board[63]; board[63] = null; }
        else if (pm.to === 58) { board[59] = board[56]; board[56] = null; }
        else if (pm.to === 6) { board[5] = board[7]; board[7] = null; }
        else if (pm.to === 2) { board[3] = board[0]; board[0] = null; }
      }
      if (pm.from === 60 || pm.to === 60) { castling.wK = false; castling.wQ = false; }
      if (pm.from === 4 || pm.to === 4) { castling.bK = false; castling.bQ = false; }
      if (pm.from === 63 || pm.to === 63) castling.wK = false;
      if (pm.from === 56 || pm.to === 56) castling.wQ = false;
      if (pm.from === 7 || pm.to === 7) castling.bK = false;
      if (pm.from === 0 || pm.to === 0) castling.bQ = false;
    }
    return { board, castling };
  }
  function getPremoveTargets(vBoard, castling, sq, myColor) {
    const p = vBoard[sq];
    if (!p || p.c !== myColor) return [];
    const r = sq >> 3, c = sq & 7;
    const targets = [];
    // Premove targets may include one of our pieces. If the opponent captures
    // that piece before the premove fires, the queued move becomes an automatic retake.
    const addPremoveTarget = (to) => {
      if (to >= 0 && to < 64) targets.push(to);
    };
    if (p.t === 'p') {
      const dir = myColor === 'w' ? -1 : 1;
      const startRow = myColor === 'w' ? 6 : 1;
      const nr = r + dir;
      if (nr >= 0 && nr < 8) {
        const forward = nr * 8 + c;
        if (!vBoard[forward]) targets.push(forward);
        if (c > 0) addPremoveTarget(nr * 8 + (c - 1));
        if (c < 7) addPremoveTarget(nr * 8 + (c + 1));
        if (r === startRow) {
          const r2 = r + dir * 2;
          const twoForward = r2 * 8 + c;
          if (!vBoard[forward] && !vBoard[twoForward]) targets.push(twoForward);
        }
      }
    } else if (p.t === 'n') {
      for (const [dr, dc] of CHESS_KNIGHT_DIRS) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) addPremoveTarget(nr * 8 + nc);
      }
    } else if (p.t === 'b' || p.t === 'r' || p.t === 'q') {
      const dirs = p.t === 'b' ? CHESS_BISHOP_DIRS : p.t === 'r' ? CHESS_ROOK_DIRS : CHESS_KING_DIRS;
      for (const [dr, dc] of dirs) {
        let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const to = nr * 8 + nc;
          if (vBoard[to]?.c === myColor) { targets.push(to); break; }
          targets.push(to);
          nr += dr; nc += dc;
        }
      }
    } else if (p.t === 'k') {
      for (const [dr, dc] of CHESS_KING_DIRS) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) addPremoveTarget(nr * 8 + nc);
      }
      if (myColor === 'w' && sq === 60) {
        if (castling.wK && vBoard[63]?.c === 'w' && vBoard[63]?.t === 'r') targets.push(62, 63);
        if (castling.wQ && vBoard[56]?.c === 'w' && vBoard[56]?.t === 'r') targets.push(58, 56);
      } else if (myColor === 'b' && sq === 4) {
        if (castling.bK && vBoard[7]?.c === 'b' && vBoard[7]?.t === 'r') targets.push(6, 7);
        if (castling.bQ && vBoard[0]?.c === 'b' && vBoard[0]?.t === 'r') targets.push(2, 0);
      }
    }
    return targets;
  }

  function chessVisibleIndex(sq) {
    const r = sq >> 3, c = sq & 7;
    const vr = chess.flipped ? 7 - r : r;
    const vc = chess.flipped ? 7 - c : c;
    return vr * 8 + vc;
  }

  function animateChessPiecePath(from, to) {
    const board = chess.ui?.board;
    if (!board) return;
    const target = chess.ui.squares[chessVisibleIndex(to)]?.querySelector('.ch-piece');
    if (!target) return;
    const size = board.getBoundingClientRect().width / 8;
    const fromIndex = chessVisibleIndex(from), toIndex = chessVisibleIndex(to);
    const dx = ((fromIndex & 7) - (toIndex & 7)) * size;
    const dy = (((fromIndex >> 3) - (toIndex >> 3)) * size);
    const arcade = S.chess.animationStyle === 'arcade';
    const duration = arcade ? 330 : S.chess.animationStyle === 'classic' ? 240 : 150;
    target.style.animation = 'none';
    target.style.transition = 'none';
    target.style.transform = `translate(${dx}px, ${dy}px) scale(${arcade ? 0.96 : 0.985})`;
    void target.getBoundingClientRect();
    target.style.opacity = '0.86';
    requestAnimationFrame(() => {
      if (!target.isConnected) return;
      target.style.transition = `transform ${duration}ms ${arcade ? 'cubic-bezier(.2,.8,.25,1)' : 'ease-out'}, opacity ${duration}ms ease-out`;
      target.style.transform = 'translate(0, 0) scale(1)';
      target.style.opacity = '1';
      setTimeout(() => {
        if (!target.isConnected) return;
        target.style.transition = '';
        target.style.transform = '';
        target.style.opacity = '';
      }, duration + 45);
    });
  }

  function animateChessMove(move) {
    animateChessPiecePath(move.from, move.to);
    if (move.castle === 'K') animateChessPiecePath(63, 61);
    else if (move.castle === 'Q') animateChessPiecePath(56, 59);
    else if (move.castle === 'k') animateChessPiecePath(7, 5);
    else if (move.castle === 'q') animateChessPiecePath(0, 3);
  }

  function applyChessMove(move, opts = {}) {
    if (chess.result) return;
    clearTimeout(chess.premoveTimer);
    chess.premoveTimer = 0;
    const stBefore = chessCloneState(chess.state);
    const legalBefore = chessLegalMoves(stBefore);
    const mover = stBefore.turn;
    const tcObj = CHESS_TIME_CONTROLS[chess.timeControl] || CHESS_TIME_CONTROLS['3+2'];
    if (chessClockEnabled() && chess.moves.length >= 1) {
      if (!opts.fromRemote && !opts.isPremove) {
        const elapsed = Math.max(0, performance.now() - chess.clocks.lastTick);
        chess.clocks[mover] = Math.max(0, chess.clocks[mover] - elapsed);
      }
      if (!opts.fromRemote) chess.clocks[mover] += tcObj.incMs;
    }
    chess.clocks.lastTick = performance.now();
    chess.premoveFiring = false;
    if (chess.online) {
      chess.online.flagCheckSentAt = 0;
      chess.online.flagCheckDeadline = 0;
    }

    const capturedPiece = move.ep ? { c: mover === 'w' ? 'b' : 'w', t: 'p' } : stBefore.board[move.to];
    chessMakeInPlace(chess.state, move);
    const pk = chessPosKey(chess.state);
    chess.state.posCounts[pk] = (chess.state.posCounts[pk] || 0) + 1;
    const san = chessMoveSAN(stBefore, move, legalBefore, chess.state);

    const prevEntry = chess.moves[chess.moves.length - 1];
    const capW = prevEntry ? [...prevEntry.capturedByW] : [];
    const capB = prevEntry ? [...prevEntry.capturedByB] : [];
    if (capturedPiece) {
      if (mover === 'w') capW.push(capturedPiece.t);
      else capB.push(capturedPiece.t);
    }

    const opp = chess.state.turn === 'w' ? 'b' : 'w';
    const isCheck = chessIsAttacked(chess.state.board, chess.state.kingSq[chess.state.turn], opp);
    chess.moves.push({
      from: move.from, to: move.to, promo: move.promo || null, san,
      stateAfter: chessCloneState(chess.state),
      capturedByW: capW, capturedByB: capB, captured: !!capturedPiece, isCheck,
    });
    chess.viewPly = chess.moves.length;
    chess.selectedSq = -1;
    chess.legalFromSelected = [];
    if (!opts.fromRemote || !chess.pendingPromo?.isPremove) chess.pendingPromo = null;
    if (chess.drag && opts.fromRemote) {
      if (chess.drag.ghost) chess.drag.ghost.remove();
      chess.drag = null;
    }
    if (chess.mode === 'local' && S.chess.flipLocal) chess.flipped = chess.state.turn === 'b';

    if (opts.isPremove) playChessSound('premove');
    else if (isCheck) playChessSound('check');
    else if (move.castle) playChessSound('castle');
    else if (move.promo) playChessSound('promote');
    else if (capturedPiece) playChessSound('capture');
    else playChessSound('move');

    if (chess.mode === 'online' && !opts.fromRemote && chessNet.gameSub) {
      chess.online.seqOut++;
      chessPublish(chessNet.gameSub, {
        type: 'move',
        gameId: chess.online.gameId,
        senderId: chessNet.id,
        seq: chess.online.seqOut,
        ply: chess.moves.length,
        from: move.from,
        to: move.to,
        promo: move.promo || null,
        moverMs: Math.max(0, Math.round(chess.clocks[mover])),
      });
    }

    const nextLegal = chessLegalMoves(chess.state);
    if (nextLegal.length === 0) {
      if (isCheck) { finishChessGame(mover, `${mover === 'w' ? 'White' : 'Black'} Won`, 'by Checkmate'); animateChessMove(move); return; }
      finishChessGame('draw', 'Draw', 'by Stalemate'); animateChessMove(move); return;
    }
    if (chess.state.halfmove >= 100) { finishChessGame('draw', 'Draw', 'by 50-Move Rule'); animateChessMove(move); return; }
    if (chess.state.posCounts[pk] >= 3) { finishChessGame('draw', 'Draw', 'by Threefold Repetition'); animateChessMove(move); return; }
    if (chessInsufficient(chess.state.board)) { finishChessGame('draw', 'Draw', 'by Insufficient Material'); animateChessMove(move); return; }

    renderChessAll();
    animateChessMove(move);

    // Execute queued premove with 0ms clock cost and tracked timer so it can always be cancelled cleanly
    if ((chess.mode === 'bot' || chess.mode === 'online') && chess.state.turn === chess.myColor && chess.premoveQueue.length > 0) {
      const nextPm = chess.premoveQueue.shift();
      const pmMatch = nextLegal.find((m) => m.from === nextPm.from && m.to === nextPm.to && (!m.promo || m.promo === (nextPm.promo || 'q')));
      if (pmMatch) {
        chess.premoveFiring = true;
        chess.premoveTimer = setTimeout(() => {
          chess.premoveTimer = 0;
          if (!chess.result && chess.state.turn === chess.myColor) {
            applyChessMove(pmMatch, { isPremove: true });
          } else {
            chess.premoveFiring = false;
          }
        }, 12);
        return;
      }
      clearChessPremoves();
      renderChessAll();
    }

    maybeScheduleBotMove();
  }
  function maybeScheduleBotMove() {
    if (chess.mode !== 'bot' || chess.result || chess.state.turn === chess.myColor || chess.botThinking) return;
    chess.botThinking = true;
    chess.botDepthLabel = '';
    const myToken = chess.botSearchToken = (chess.botSearchToken || 0) + 1;
    const botTurn = chess.state.turn;
    const cfg = CHESS_BOTS[S.chess.botLevel] || CHESS_BOTS.casual;
    renderChessAll();
    clearTimeout(chess.botTimer);
    const minD = cfg.delayMinMs || 700, maxD = cfg.delayMaxMs || Math.max(minD, 1400), targetDelay = minD + Math.random() * Math.max(0, maxD - minD);
    chess.botTimer = setTimeout(() => {
      if (myToken !== chess.botSearchToken || chess.mode !== 'bot' || chess.result || chess.state.turn !== botTurn) return;
      const historyStates = [chess.startState, ...chess.moves.map((m) => m.stateAfter)];
      if (cfg.asyncSearch) {
        const legal = chessLegalMoves(chess.state);
        if (!legal.length) { chess.botThinking = false; renderChessAll(); return; }
        const bookMv = legal.length === 1 ? legal[0] : chessPickBookMove(chess.state, cfg);
        if (bookMv) {
          chess.botTimer = setTimeout(() => {
            if (myToken !== chess.botSearchToken || chess.mode !== 'bot' || chess.result || chess.state.turn !== botTurn) return;
            chess.botThinking = false; chess.botDepthLabel = '';
            applyChessMove(bookMv);
          }, Math.min(targetDelay, 600));
          return;
        }
        const t0 = performance.now();
        chessAnalyzePositionAsync(
          chess.state,
          { depth: cfg.depth || 16, timeMs: cfg.timeMs || 1500, multiPV: 1, quiesce: true, contempt: cfg.contempt || 0, historyStates, isCancelled: () => myToken !== chess.botSearchToken || chess.mode !== 'bot' || !!chess.result || chess.state.turn !== botTurn },
          (d) => {
            chess.botDepthLabel = 'd' + d;
            const btn = chess.ui?.setupBox?.querySelector('.btn.active');
            if (btn) btn.textContent = 'Thinking… d' + d;
          },
          (res) => {
            const mv = res?.best?.move || legal[0];
            chess.botTimer = setTimeout(() => {
              if (myToken !== chess.botSearchToken || chess.mode !== 'bot' || chess.result || chess.state.turn !== botTurn) return;
              chess.botThinking = false; chess.botDepthLabel = '';
              if (mv) applyChessMove(mv); else renderChessAll();
            }, Math.max(0, targetDelay - (performance.now() - t0)));
          }
        );
        return;
      }
      const t0 = performance.now();
      const move = chessChooseBotMove(chess.state, cfg, historyStates);
      chess.botTimer = setTimeout(() => {
        if (myToken !== chess.botSearchToken || chess.mode !== 'bot' || chess.result || chess.state.turn !== botTurn) return;
        chess.botThinking = false; chess.botDepthLabel = '';
        if (move) applyChessMove(move); else renderChessAll();
      }, Math.max(0, targetDelay - (performance.now() - t0)));
    }, 35);
  }
  function chessCanInteract() {
    if (chess.result) return false;
    if (chess.viewPly !== chess.moves.length) return false;
    return true;
  }
  function isMyChessTurn() {
    return chess.mode === 'local' || chess.state.turn === chess.myColor;
  }
  function isPremoveMode() {
    return !chess.result && chess.viewPly === chess.moves.length && S.chess.premoves && (chess.mode === 'bot' || chess.mode === 'online') && chess.state.turn !== chess.myColor;
  }

  function chessCastleDropTarget(from, dropSq) {
    if (from === 60 && (dropSq === 63 || dropSq === 62)) return 62;
    if (from === 60 && (dropSq === 56 || dropSq === 58)) return 58;
    if (from === 4 && (dropSq === 7 || dropSq === 6)) return 6;
    if (from === 4 && (dropSq === 0 || dropSq === 2)) return 2;
    return dropSq;
  }

  function handleSquarePrimaryAction(sq) {
    if (chess.pendingPromo) { chess.pendingPromo = null; renderChessAll(); return; }
    if (chess.viewPly !== chess.moves.length) {
      chess.viewPly = chess.moves.length;
      renderChessAll();
      return;
    }
    if (!chessCanInteract()) return;

    const premoveActive = isPremoveMode();
    if (!isMyChessTurn() && !premoveActive) return;

    if (premoveActive) {
      const v = buildVirtualPremoveBoard();
      if (chess.selectedSq !== -1) {
        const targets = getPremoveTargets(v.board, v.castling, chess.selectedSq, chess.myColor);
        const targetSq = chessCastleDropTarget(chess.selectedSq, sq);
        if (targets.includes(sq) || (targetSq !== sq && targets.includes(targetSq))) {
          const piece = v.board[chess.selectedSq];
          const promoRow = chess.myColor === 'w' ? 0 : 7;
          if (piece?.t === 'p' && (targetSq >> 3) === promoRow) {
            if (S.chess.autoQueen) {
              chess.premoveQueue.push({ from: chess.selectedSq, to: targetSq, promo: 'q' });
              playChessSound('premove');
            } else {
              chess.pendingPromo = { from: chess.selectedSq, to: targetSq, isPremove: true };
            }
          } else {
            chess.premoveQueue.push({ from: chess.selectedSq, to: targetSq, promo: null });
            playChessSound('premove');
          }
          chess.selectedSq = -1;
          chess.legalFromSelected = [];
          renderChessAll();
          return;
        }
      }
      const clicked = v.board[sq];
      if (clicked && clicked.c === chess.myColor) {
        chess.selectedSq = chess.selectedSq === sq ? -1 : sq;
        chess.legalFromSelected = chess.selectedSq === -1 ? [] : getPremoveTargets(v.board, v.castling, sq, chess.myColor);
      } else {
        chess.selectedSq = -1;
        chess.legalFromSelected = [];
      }
      renderChessAll();
      return;
    }

    // Live Turn
    if (chess.selectedSq !== -1) {
      const targetSq = chessCastleDropTarget(chess.selectedSq, sq);
      const candidates = chess.legalFromSelected.filter((m) => m.to === targetSq);
      if (candidates.length > 0) {
        if (candidates.some((m) => m.promo)) {
          if (S.chess.autoQueen) {
            applyChessMove(candidates.find((m) => m.promo === 'q') || candidates[0]);
          } else {
            chess.pendingPromo = { from: chess.selectedSq, to: sq, isPremove: false, candidates };
            renderChessAll();
          }
        } else {
          applyChessMove(candidates[0]);
        }
        return;
      }
    }
    const piece = chess.state.board[sq];
    if (piece && piece.c === chess.state.turn) {
      if (chess.selectedSq === sq) {
        chess.selectedSq = -1;
        chess.legalFromSelected = [];
      } else {
        chess.selectedSq = sq;
        chess.legalFromSelected = chessLegalMoves(chess.state).filter((m) => m.from === sq);
      }
    } else {
      chess.selectedSq = -1;
      chess.legalFromSelected = [];
    }
    renderChessAll();
  }

  function finishChessDrag(dropSq) {
    const d = chess.drag;
    if (!d) return;
    if (d.ghost) d.ghost.remove();
    chess.drag = null;

    if (!d.active) {
      if (d.wasSelected) {
        chess.selectedSq = -1;
        chess.legalFromSelected = [];
        renderChessBoard();
      }
      return;
    }
    if (dropSq < 0 || dropSq === d.from) {
      chess.selectedSq = d.from;
      renderChessAll();
      return;
    }

    // The turn may have changed while the pointer was held. Re-check the
    // mode now so a stale premove drag becomes a normal legal move.
    const premoveNow = d.isPremove && isPremoveMode();
    if (premoveNow) {
      const v = buildVirtualPremoveBoard();
      const targets = getPremoveTargets(v.board, v.castling, d.from, chess.myColor);
      const targetSq = chessCastleDropTarget(d.from, dropSq);
      if (targets.includes(dropSq) || (targetSq !== dropSq && targets.includes(targetSq))) {
        const piece = v.board[d.from];
        const promoRow = chess.myColor === 'w' ? 0 : 7;
        if (piece?.t === 'p' && (targetSq >> 3) === promoRow) {
          if (S.chess.autoQueen) {
            chess.premoveQueue.push({ from: d.from, to: targetSq, promo: 'q' });
            playChessSound('premove');
          } else {
            chess.pendingPromo = { from: d.from, to: targetSq, isPremove: true };
          }
        } else {
          chess.premoveQueue.push({ from: d.from, to: targetSq, promo: null });
          playChessSound('premove');
        }
      }
      chess.selectedSq = -1;
      chess.legalFromSelected = [];
      renderChessAll();
      return;
    }

    const targetSq = chessCastleDropTarget(d.from, dropSq);
    const candidates = chessLegalMoves(chess.state).filter((m) => m.from === d.from && m.to === targetSq);
    if (candidates.length > 0) {
      if (candidates.some((m) => m.promo)) {
        if (S.chess.autoQueen) {
          applyChessMove(candidates.find((m) => m.promo === 'q') || candidates[0]);
        } else {
          chess.pendingPromo = { from: d.from, to: dropSq, isPremove: false, candidates };
          renderChessAll();
        }
      } else {
        applyChessMove(candidates[0]);
      }
    } else {
      chess.selectedSq = -1;
      chess.legalFromSelected = [];
      renderChessAll();
    }
  }

