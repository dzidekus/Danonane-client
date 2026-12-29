  /* Match stats summary + "What's new" card (2.9.0) */
  const SEEN_VERSION_KEY = 'danonane.seenVersion';

  function summarizeMatches(list) {
    const matches = list.filter(Boolean);
    if (!matches.length) return null;
    const num = (v) => Number(v) || 0;
    const average = (key) => matches.reduce((sum, m) => sum + num(m[key]), 0) / matches.length;
    const best = matches.reduce((a, b) =>
      (num(b.kills) - num(a.kills) || num(b.damageDealt) - num(a.damageDealt)) > 0 ? b : a);
    return {
      count: matches.length,
      wins: matches.filter((m) => String(m.placement || '').replace(/[^0-9]/g, '') === '1').length,
      avgKills: average('kills'),
      avgDamage: average('damageDealt'),
      avgSurvivalMs: average('durationMs'),
      best,
    };
  }

  function buildMatchStats(list) {
    const s = summarizeMatches(list);
    if (!s) return null;
    const cell = (label, value) => h('div', { class: 'mr-stat' },
      h('div', { class: 'mr-stat-value' }, value),
      h('div', { class: 'mr-stat-label' }, label));
    return h('div', { class: 'mr-stats' },
      h('div', { class: 'mr-stats-grid' },
        cell('Matches', String(s.count)),
        cell('Wins', String(s.wins)),
        cell('Avg kills', s.avgKills.toFixed(1)),
        cell('Avg damage', String(Math.round(s.avgDamage))),
        cell('Avg survival', fmtShortDuration(s.avgSurvivalMs))),
      h('div', { class: 'hint' },
        `Best match: ${s.best.kills || 0} kills, ${s.best.damageDealt || 0} damage (${new Date(s.best.createdAt || Date.now()).toLocaleDateString()})`));
  }

  // Shown once after an update. A brand new install has no saved settings, so it sees nothing.
  function showWhatsNew(shadow) {
    let seen = null;
    try {
      seen = localStorage.getItem(SEEN_VERSION_KEY);
      localStorage.setItem(SEEN_VERSION_KEY, VERSION);
    } catch (_) {
      return;
    }
    if (seen ? !isNewerVersion(VERSION, seen) : !HAD_SETTINGS) return;
    const entry = TABS.find((t) => t.id === 'changelog')?.rows
      .find((r) => r.type === 'changelog')?.entries
      .find((e) => e.version === VERSION);
    if (!entry) return;

    const card = h('div', { class: 'whats-new' });
    const close = () => card.remove();
    card.append(
      h('div', { class: 'whats-new-title' }, `What's new in v${VERSION}`),
      h('ul', {}, ...entry.items.map((item) => h('li', {}, item))),
      h('div', { class: 'whats-new-actions' },
        h('button', { class: 'btn', onclick: () => { close(); activeTab = 'changelog'; setMenu(true); } }, 'Full changelog'),
        h('button', { class: 'btn active', onclick: close }, 'Got it')));
    // keep clicks on the card from reaching the game underneath
    for (const type of ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup']) {
      card.addEventListener(type, (e) => e.stopPropagation());
    }
    shadow.append(card);
    setTimeout(close, 30000); // never stay on screen into a match
  }

