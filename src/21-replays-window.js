  /* Main Menu Replays Button & Vanilla survev.io-styled Replays Modal */
  function updateServerDropdownPings() {
    const selects = [
      document.getElementById('server-select-main'),
      document.getElementById('team-server-select'),
    ];
    for (const sel of selects) {
      if (!sel) continue;
      for (const opt of sel.options) {
        const curText = opt.textContent || '';
        const stripIdx = curText.lastIndexOf(' · ');
        if (stripIdx !== -1 && /\d+\s*ms$/.test(curText.slice(stripIdx + 3))) {
          if (opt.dataset.plOrig !== curText.slice(0, stripIdx)) opt.dataset.plOrig = curText.slice(0, stripIdx);
        } else if (opt.dataset.plOrig !== curText) {
          opt.dataset.plOrig = curText;
        }

        const orig = opt.dataset.plOrig || curText;
        if (!S.ui.serverDropdownPing) {
          if (opt.textContent !== orig) opt.textContent = orig;
          continue;
        }
        const reg = opt.value;
        const ms = net.regionPings[reg];
        if (ms != null) {
          const nextTxt = `${orig} · ${ms} ms`;
          if (opt.textContent !== nextTxt) opt.textContent = nextTxt;
        }
      }
    }
  }

  function updateLobbyReplaysButton() {
    const helpBtn = document.getElementById('btn-help');
    const existing = document.getElementById('pl-lobby-replays-btn');
    if (!S.ui.lobbyReplaysBtn || !!net.gameWs) {
      if (existing) existing.style.display = 'none';
      if (helpBtn) helpBtn.classList.remove('pl-has-replays');
      return;
    }

    if (!helpBtn || !helpBtn.parentElement) return;
    helpBtn.classList.add('pl-has-replays');

    const countLabel = replay.list.length ? `Replays (${replay.list.length})` : 'Replays';
    if (existing) {
      existing.style.display = '';
      if (existing.textContent !== countLabel) existing.textContent = countLabel;
      return;
    }

    const btn = document.createElement('a');
    btn.id = 'pl-lobby-replays-btn';
    btn.className = helpBtn.className.replace(/\bpl-has-replays\b/g, '').trim() || 'btn-darken menu-option';
    btn.textContent = countLabel;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setVanillaReplaysModal(true);
    });
    helpBtn.insertAdjacentElement('afterend', btn);
  }

  function ensureVanillaReplaysModal() {
    if (ui.vrBackdrop) return;

    ui.vrSearch = h('input', {
      type: 'text',
      class: 'pl-vr-search',
      placeholder: 'Search replays by name, server, or weapon…',
    });
    ui.vrSearch.addEventListener('input', () => {
      replay.search = ui.vrSearch.value;
      renderVanillaReplaysList();
    });

    const chooseBtn = h('button', {
      class: 'pl-vr-btn',
      onclick: () => ui.replayFileInput?.click(),
    }, '📂 Import replay');

    const clearBtn = h('button', {
      class: 'pl-vr-btn danger',
      onclick: () => {
        const normCount = replay.list.filter((x) => !x.favorite).length;
        if (normCount > 0 && window.confirm(`Delete all ${normCount} non-favourite replays? (Favourites stay safe)`)) {
          clearNonFavoriteReplaysDB();
          toast('Non-favourite replays cleared');
        } else if (normCount === 0) {
          toast('No non-favourite replays to clear');
        }
      },
    }, 'Clear Normal');

    ui.vrPills = h('div', { class: 'pl-vr-pills' });
    const filters = [
      ['all', 'All'],
      ['fav', 'Favourites'],
      ['win', 'Wins (#1)'],
      ['highkills', '5+ Kills'],
    ];
    filters.forEach(([fid, flabel]) => {
      ui.vrPills.append(h('button', {
        class: 'pl-vr-btn' + (replay.filter === fid ? ' active' : ''),
        'data-fid': fid,
        onclick: () => {
          replay.filter = fid;
          renderVanillaReplaysModal();
        },
      }, flabel));
    });

    ui.vrSort = h('select', { class: 'pl-vr-sort', title: 'Sort replays' }, SORT_OPTIONS.map(([v, t]) => h('option', { value: v }, t)));
    ui.vrSort.value = replay.sort;
    ui.vrSort.addEventListener('change', () => {
      replay.sort = ui.vrSort.value;
      renderVanillaReplaysList();
    });
    ui.vrPills.append(ui.vrSort);

    ui.vrAutoRecBtn = h('button', {
      class: 'pl-vr-btn',
      onclick: () => {
        S.replay.autoRecord = !S.replay.autoRecord;
        save();
        renderVanillaReplaysModal();
      },
    });

    ui.vrMetaText = h('span', {});
    ui.vrList = h('div', {});

    const closeBtn = h('button', {
      class: 'pl-vr-close',
      onclick: () => setVanillaReplaysModal(false),
    }, '×');

    const modal = h(
      'div',
      { class: 'pl-vr-modal' },
      h('div', { class: 'pl-vr-head' },
        h('div', { class: 'pl-vr-title-wrap' },
          h('h3', {}, 'Replays'),
          h('div', { class: 'pl-vr-subtitle' }, 'Watch, organize, and save your matches')
        ),
        closeBtn
      ),
      h(
        'div',
        { class: 'pl-vr-body' },
        h('div', { class: 'pl-vr-guide' },
          h('b', {}, 'New here? '),
          'Auto-record saves completed matches locally. Select a replay, then press Watch to open it.'
        ),
        h('div', { class: 'pl-vr-toolbar' }, ui.vrSearch, chooseBtn, clearBtn),
        ui.vrPills,
        h('div', { class: 'pl-vr-meta-bar' }, ui.vrMetaText, ui.vrAutoRecBtn),
        ui.vrList
      )
    );
    modal.addEventListener('click', (e) => e.stopPropagation());

    ui.vrBackdrop = h('div', { id: 'pl-vanilla-replays-backdrop' }, modal);
    ui.vrBackdrop.addEventListener('click', (e) => {
      if (e.target === ui.vrBackdrop) setVanillaReplaysModal(false);
    });
    document.body.appendChild(ui.vrBackdrop);
  }

  function renderVanillaReplaysList() {
    if (!ui.vrList) return;
    ui.vrList.textContent = '';

    const displayList = getFilteredReplays();
    if (!displayList.length) {
      ui.vrList.append(h('div', { style: 'text-align:center; padding: 28px 12px; color: rgba(255,255,255,0.5); font-size: 14px;' },
        'No replays found. Play a match with Auto-Record ON, or use Import replay to load a .svrep file.'));
      return;
    }

    displayList.forEach((rec) => {
      const m = rec.meta || {};
      const metaBits = [];
      if (m.kills > 0) metaBits.push(`${m.kills} Kills`);
      if (m.placement) metaBits.push(m.placement);
      if (m.weapons && m.weapons.length) metaBits.push(m.weapons.join(' + '));
      metaBits.push(`${fmtBytes(replayBytes(rec))}`);
      metaBits.push(new Date(rec.createdAt).toLocaleString());

      const row = h(
        'div',
        { class: 'pl-vr-item' },
        h(
          'div',
          { class: 'pl-vr-item-info' },
          h('div', { class: 'pl-vr-item-title' }, formatReplayLabel(rec)),
          h('div', { class: 'pl-vr-item-sub' }, metaBits.join(' · '))
        ),
        h(
          'div',
          { class: 'pl-vr-item-btns' },
          h('button', {
            class: 'pl-vr-btn green',
            onclick: () => {
              setVanillaReplaysModal(false);
              if (rec === replay.fileReplay) replay.mode = 'file';
              else {
                replay.mode = 'recent';
                replay.selectedId = rec.id;
              }
              setTimeout(() => triggerWatchReplay(rec), 40);
            },
          }, 'Watch'),
          h('button', {
            class: 'pl-vr-btn pl-vr-star' + (rec.favorite ? ' fav-on' : ''),
            title: rec.favorite ? 'Unfavourite' : 'Favourite (Exempt from auto-delete)',
            onclick: () => toggleReplayFavorite(rec),
          }, rec.favorite ? '★' : '☆'),
          h('button', { class: 'pl-vr-btn', title: 'Rename', onclick: () => renameReplay(rec) }, 'Rename'),
          h('button', { class: 'pl-vr-btn', title: 'Save .svrep file', onclick: () => downloadReplayFile(rec) }, 'Save'),
          h('button', {
            class: 'pl-vr-btn danger',
            title: 'Delete',
            onclick: async () => {
              if (rec === replay.fileReplay) {
                replay.fileReplay = null;
                replay.mode = 'record';
                refreshReplayUI();
              } else {
                await deleteReplayFromDB(rec.id);
              }
            },
          }, 'Delete')
        )
      );
      ui.vrList.append(row);
    });
  }

  function renderVanillaReplaysModal() {
    if (!ui.vrBackdrop) return;
    if (ui.vrSearch && ui.vrSearch.value !== replay.search) {
      ui.vrSearch.value = replay.search;
    }
    if (ui.vrPills) {
      ui.vrPills.querySelectorAll('.pl-vr-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-fid') === replay.filter);
      });
    }
    const favCount = replay.list.filter((x) => x.favorite).length;
    const normCount = replay.list.length - favCount;
    if (ui.vrMetaText) {
      ui.vrMetaText.textContent = `Favourites: ${favCount} (unlimited) · Recent: ${normCount} / ${S.replay.maxSaved} · ${fmtBytes(totalReplayBytes())}`;
    }
    if (ui.vrAutoRecBtn) {
      ui.vrAutoRecBtn.textContent = `Auto-Record: ${S.replay.autoRecord ? 'ON' : 'OFF'}`;
      ui.vrAutoRecBtn.classList.toggle('green', !!S.replay.autoRecord);
    }
    renderVanillaReplaysList();
  }

  function setVanillaReplaysModal(open) {
    ensureVanillaReplaysModal();
    vanillaModalOpen = !!open;
    ui.vrBackdrop.classList.toggle('open', vanillaModalOpen);
    applyCss();
    if (vanillaModalOpen) renderVanillaReplaysModal();
  }

