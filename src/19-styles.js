  /* Shared by both UIs */
  const EMOTE_CSS = `
/* Custom Emote Sound Effects HUD & Searchable Library */
:host(.cinema) .emote-hud { opacity: 0 !important; pointer-events: none !important; }
.emote-hud { display: flex; align-items: center; gap: 5px; padding: 6px 8px; pointer-events: auto !important; }
.em-hud-btn { all: unset; cursor: pointer; min-width: 34px; height: 32px; padding: 0 7px; display: flex; align-items: center; justify-content: center; border-radius: 6px; font-size: 12px; font-weight: 800; background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.1); transition: transform .1s, background .14s; white-space: nowrap; }
.em-hud-btn:hover { background: color-mix(in srgb, var(--accent) 42%, transparent); transform: translateY(-2px); }
.em-hud-btn:active { transform: scale(0.92); }
.em-hud-btn.empty { opacity: 0.38; }
.em-search-bar { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
.em-search-bar input { flex: 1; min-width: 170px; }
.em-filter-row { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; margin-bottom: 8px; }
.em-filter-row .btn { padding: 4px 10px; font-size: 11.5px; }
.em-cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 6px; max-height: 290px; overflow-y: auto; padding-right: 3px; }
.em-cat-grid::-webkit-scrollbar { width: 6px; }
.em-cat-grid::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.em-cat-card { display: flex; align-items: center; gap: 8px; padding: 8px 9px; border-radius: 7px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.09); }
.em-cat-card.has-sfx { border-color: color-mix(in srgb, var(--accent) 65%, transparent); }
.em-cat-ico { width: 32px; height: 32px; border-radius: 5px; background: rgba(255,255,255,0.06); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: rgba(255,255,255,0.75); overflow: hidden; flex-shrink: 0; }
.em-cat-ico img { width: 100%; height: 100%; object-fit: contain; display: block; }
.em-cat-meta { flex: 1; min-width: 0; }
.em-cat-name { font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.em-cat-sub { font-size: 10.5px; color: rgba(255,255,255,0.52); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.em-cat-sub.set { color: #b8f5c8; font-weight: 700; }
.em-cat-btns { display: flex; gap: 4px; flex-shrink: 0; }
.em-cat-btns .btn { padding: 4px 8px; font-size: 11px; }
.em-slot-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 6px; }
.em-slot-row { display: grid; grid-template-columns: 126px minmax(0, 1fr) auto; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 7px; background: rgba(0,0,0,0.32); border: 1px solid rgba(255,255,255,0.09); }
.em-slot-key { font-size: 11.5px; font-weight: 800; color: rgba(255,255,255,0.82); }
.em-slot-meta { min-width: 0; font-size: 11.5px; color: rgba(255,255,255,0.58); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.em-slot-meta.set { color: #b8f5c8; font-weight: 700; }
.em-slot-actions { display: flex; align-items: center; gap: 5px; }
.em-slot-actions .btn { padding: 5px 9px; font-size: 11.5px; }
@media (max-width: 600px) { .em-slot-row { grid-template-columns: 1fr; } }
`;

  /* UI 1 (Midnight, saved as 'classic'): layered on top of Modern, so every part is styled in both */
  const CLASSIC_CSS = `
* { font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif; }
.backdrop { background: rgba(4,5,8,0.66); backdrop-filter: blur(3px); }
.win { grid-template-columns: 208px 1fr; color: #d9dce6; background: #0b0d13; border: 6px solid #151923; border-radius: 22px; box-shadow: 0 30px 90px rgba(0,0,0,0.75); }
.side { padding: 14px 12px 8px; background: #0d1017; border-right: 1px solid #1c202c; overflow-y: auto; scrollbar-width: none; }
.side::-webkit-scrollbar { display: none; }
.logo { font-size: 17px; font-weight: 800; letter-spacing: 0.14em; padding: 0 8px; text-shadow: none; background: none; color: #fff; }
.ver { font-size: 10px; letter-spacing: 0.1em; padding: 2px 8px 12px; margin-bottom: 4px; border-bottom: 1px solid #1c202c; }
.tab { position: relative; display: flex; align-items: center; gap: 11px; flex-shrink: 0; padding: 5px 10px; margin-bottom: 1px; border: 0; border-radius: 9px; font-size: 13.5px; font-weight: 500; background: transparent; color: #a3a8b8; }
.tab::before { content: ''; position: static; scale: 1; border-radius: 0; width: 17px; height: 17px; flex: 0 0 auto; background: currentColor; -webkit-mask: var(--ico) center / contain no-repeat; mask: var(--ico) center / contain no-repeat; }
.tab:hover { background: #141823; color: #fff; filter: none; translate: none; }
.tab:active { transform: none; border: 0; }
.tab.active { background: #171c29; color: #fff; }
.tab.active::before { background: var(--accent); }
.tab[data-tab="hud"], .tab[data-tab="crosshair"], .tab[data-tab="debug"] { margin-top: 20px; }
.tab[data-tab="hud"]::after, .tab[data-tab="crosshair"]::after, .tab[data-tab="debug"]::after { position: absolute; left: 10px; top: -16px; font-size: 10px; letter-spacing: 0.1em; font-weight: 700; color: #575d6e; }
.tab[data-tab="hud"]::after { content: 'GAME'; }
.tab[data-tab="crosshair"]::after { content: 'COMMON'; }
.tab[data-tab="debug"]::after { content: 'CLIENT'; }
.tab[data-tab="hud"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2214%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M8%2021h8M7%209h4M7%2013h7%22/%3E%3C/svg%3E"); }
.tab[data-tab="visuals"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2216%22%20rx%3D%222%22/%3E%3Ccircle%20cx%3D%229%22%20cy%3D%2210%22%20r%3D%221.5%22/%3E%3Cpath%20d%3D%22M21%2016l-5-5-9%209%22/%3E%3C/svg%3E"); }
.tab[data-tab="replay"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%2012a8%208%200%201%200%202.5-5.8M4%204v5h5%22/%3E%3C/svg%3E"); }
.tab[data-tab="music"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M9%2018V5l11-2v13%22/%3E%3Ccircle%20cx%3D%226%22%20cy%3D%2218%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%2216%22%20r%3D%223%22/%3E%3C/svg%3E"); }
.tab[data-tab="emotes"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%229%22/%3E%3Cpath%20d%3D%22M8%2014s1.500%202%204%202%204-2%204-2M9%209h.01M15%209h.01%22/%3E%3C/svg%3E"); }
.tab[data-tab="crosshair"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%228%22/%3E%3Cpath%20d%3D%22M12%202v5M12%2017v5M2%2012h5M17%2012h5%22/%3E%3C/svg%3E"); }
.tab[data-tab="interface"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2216%22%20rx%3D%222%22/%3E%3Cpath%20d%3D%22M3%209h18M9%209v11%22/%3E%3C/svg%3E"); }
.tab[data-tab="extras"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%203l9%205-9%205-9-5%209-5zM3%2013l9%205%209-5%22/%3E%3C/svg%3E"); }
.tab[data-tab="chess"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7%2021h10M8%2017h8M9%2017c3-4-2-5%200-8l3-5%205%206-2%202-3-1c3%202%203%204%203%206%22/%3E%3C/svg%3E"); }
.tab[data-tab="debug"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%2017l6-5-6-5M13%2018h7%22/%3E%3C/svg%3E"); }
.tab[data-tab="settings"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%207h16M4%2017h16%22/%3E%3Ccircle%20cx%3D%229%22%20cy%3D%227%22%20r%3D%222.500%22/%3E%3Ccircle%20cx%3D%2215%22%20cy%3D%2217%22%20r%3D%222.500%22/%3E%3C/svg%3E"); }
.tab[data-tab="changelog"] { --ico: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6%203h9l4%204v14H6zM9%2011h7M9%2015h7%22/%3E%3C/svg%3E"); }
.tab[data-tab="chess"]::before { display: none; }
.hint-foot { color: #575d6e; }
.hint-foot b { color: var(--accent); }
.head { padding: 13px 18px; background: transparent; border-bottom: 1px solid #1c202c; }
.head h2 { font-size: 15px; font-weight: 700; letter-spacing: 0.02em; text-transform: none; text-shadow: none; }
.x { border: 0; background: transparent; color: #7c8294; border-radius: 8px; }
.x:hover { background: #171c29; }
.content { padding: 2px 18px 18px; }
.content::-webkit-scrollbar-thumb { background: #262b3a; border-radius: 8px; }
.section { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #6b7183; border: 0; padding: 0; margin: 16px 6px 8px; }
.row { margin: 0; padding: 10px 14px; min-height: 44px; border-radius: 0; background: #11141d; border: 1px solid #1c202c; border-bottom: 0; }
.row:hover { background: #141824; }
:not(.row) + .row { border-radius: 12px 12px 0 0; }
.row:not(:has(+ .row)) { border-bottom: 1px solid #1c202c; border-radius: 0 0 12px 12px; margin-bottom: 8px; }
:not(.row) + .row:not(:has(+ .row)) { border-radius: 12px; }
.lbl .t { font-size: 13.5px; font-weight: 500; }
.lbl .hint { font-size: 11.5px; color: #6b7183; }
.switch i { width: 36px; height: 20px; border: 0; border-radius: 20px; background: #05060a; }
.switch i::after { top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: #767d90; }
.switch input:checked + i { background: color-mix(in srgb, var(--accent) 45%, #05060a); }
.switch input:checked + i::after { left: 19px; background: var(--accent); }
input[type=range], .replay-timeline { accent-color: var(--accent) !important; }
input[type=text], input[type=search], .em-search-bar input, select { background: #0b0d13; color: #d9dce6; border: 1px solid #232838; border-radius: 8px; }
input[type=text]:focus, select:focus { border-color: var(--accent); }
input[type=color] { border: 0; border-radius: 7px; }
.panel, .panel.replay-hud { background: rgba(11,13,19,0.82); }
.pl-modal, .ch-result-card, .ch-invite { background: #0b0d13; border-color: #232838; }
.em-search-bar input { padding: 7px 10px; font-size: 13px; outline: none; }
.btn { border: 1px solid #232838; border-radius: 8px; font-weight: 600; background: #151a26; color: #d9dce6; }
.btn:hover { border-color: var(--accent); filter: none; translate: none; }
.btn:active { transform: none; }
.btn.active { background: color-mix(in srgb, var(--accent) 22%, #151a26) !important; border-color: var(--accent) !important; }
.sw { border-radius: 50%; }
.note, .changelog-card, .debug-box, .debug-explain, .debug-activity, .music-tab-card, .pl-visualizer, .em-cat-card, .em-slot-row { border-radius: 12px; }
.changelog-card, .debug-box, .debug-explain, .debug-activity, .music-tab-card, .pl-visualizer, .em-cat-card, .em-slot-row { background: #11141d; border-color: #1c202c; }
.debug-term { background: #07080c; border-color: #1c202c; border-radius: 12px; }
.chip { border: 0; border-radius: 20px; background: #1c202c; }
.chip.on { background: color-mix(in srgb, var(--accent) 70%, transparent); }
.toast { background: #11141d; border: 1px solid #232838; border-radius: 10px; }
/* compact window */
.win { width: min(720px, calc(94vw / var(--ui-scale, 1))); height: min(500px, calc(92vh / var(--ui-scale, 1))); grid-template-columns: 164px 1fr; border-width: 1px; border-color: #202534; border-radius: 14px; }
.side { padding: 12px 8px 6px; }
.logo { font-size: 14px; }
.ver { font-size: 9px; padding-bottom: 8px; }
.tab { padding: 4px 9px; gap: 9px; font-size: 12.5px; border-radius: 7px; }
.tab::before { width: 14px; height: 14px; }
.tab[data-tab="hud"], .tab[data-tab="crosshair"], .tab[data-tab="debug"] { margin-top: 17px; }
.tab[data-tab="hud"]::after, .tab[data-tab="crosshair"]::after, .tab[data-tab="debug"]::after { top: -14px; font-size: 9px; }
.hint-foot { font-size: 10px; padding: 6px; }
.head { padding: 8px 14px; }
.head h2 { font-size: 13px; }
.x { width: 26px; height: 26px; }
.content { padding: 0 14px 14px; }
.section { font-size: 10px; margin: 12px 4px 6px; }
.row { padding: 6px 12px; min-height: 36px; }
.lbl .t { font-size: 12.5px; }
.lbl .hint { font-size: 10.5px; margin-top: 0; }
.btn { padding: 5px 11px; font-size: 12px; }
.switch i { width: 30px; height: 17px; }
.switch i::after { width: 11px; height: 11px; }
.switch input:checked + i::after { left: 16px; }
/* motion */
.win::before { content: ''; position: absolute; z-index: 5; left: 0; top: 0; width: 40%; height: 2px; background: linear-gradient(90deg, transparent, var(--accent), #fff, var(--accent), transparent); pointer-events: none; }
:host(.open) .win { animation: mn-open 0.42s cubic-bezier(0.16, 1, 0.3, 1); }
:host(.open) .win::before { animation: mn-sweep 2.8s cubic-bezier(0.6, 0, 0.4, 1) infinite; }
@keyframes mn-open { from { opacity: 0; scale: 0.9; filter: blur(10px); clip-path: inset(45% 0 45% 0 round 14px); } to { clip-path: inset(0 0 0 0 round 14px); } }
@keyframes mn-sweep { from { translate: -100% 0; } to { translate: 250% 0; } }
:host(.open) .tab { animation: mn-slide 0.35s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
:host(.open) .tab:nth-of-type(2n) { animation-delay: 0.04s; }
:host(.open) .tab:nth-of-type(n+6) { animation-delay: 0.09s; }
:host(.open) .tab:nth-of-type(n+10) { animation-delay: 0.14s; }
@keyframes mn-slide { from { opacity: 0; translate: -14px 0; } }
.tab, .tab::before, .row, .btn, .x { transition: background-color 0.18s, color 0.18s, box-shadow 0.22s, border-color 0.18s, translate 0.22s cubic-bezier(0.3, 1.6, 0.5, 1), scale 0.22s cubic-bezier(0.3, 1.6, 0.5, 1), rotate 0.3s; }
.tab:hover { translate: 3px 0; }
.tab:hover::before { rotate: -12deg; scale: 1.2; }
.tab.active { box-shadow: inset 2px 0 0 var(--accent), inset 22px 0 24px -22px var(--accent); }
.tab.active::before { animation: mn-pop 0.45s cubic-bezier(0.3, 1.8, 0.5, 1); }
@keyframes mn-pop { from { scale: 0.3; rotate: -90deg; } }
.content.enter > * { animation: mn-row 0.4s cubic-bezier(0.16, 1, 0.3, 1) backwards; animation-delay: calc(var(--i, 0) * 30ms); }
@keyframes mn-row { from { opacity: 0; translate: 26px 0; filter: blur(4px); } }
.row:hover { box-shadow: inset 2px 0 0 var(--accent), inset 60px 0 50px -50px color-mix(in srgb, var(--accent) 45%, transparent); }
.switch input:checked + i { animation: mn-ping 0.5s ease-out; }
@keyframes mn-ping { from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 80%, transparent); } to { box-shadow: 0 0 0 9px transparent; } }
.switch:active i::after { width: 15px; }
.btn:hover { translate: 0 -2px; box-shadow: 0 6px 16px -6px var(--accent); }
.btn:active, .x:active { scale: 0.92; }
.x:hover { rotate: 90deg; }
/* on-screen counters: a card by default, a slim pill when set side by side */
.panel.stats { border: 1px solid rgba(255,255,255,0.09); overflow: hidden; }
.panel.stats .stat { flex-direction: row-reverse; align-items: baseline; justify-content: flex-end; gap: 6px; }
.panel.stats .k { font-size: 8.5px; align-self: baseline; }
.panel.stats .v { display: inline-block; min-width: 3ch; font-size: 13px; }
.panel.stats:not(.row) { min-width: 128px; padding: 7px 12px 7px 15px; border-radius: 12px; }
.panel.stats:not(.row) .v { min-width: 76px; white-space: nowrap; font-size: 17px; line-height: 1.35; text-align: left; }
.panel.stats:not(.row) .stat + .stat { border-top: 1px solid rgba(255,255,255,0.05); }
.panel.stats:not(.row)::before { content: ''; position: absolute; left: 0; top: 0; height: 100%; width: 2px; background: linear-gradient(180deg, transparent, var(--accent), #fff, var(--accent), transparent); will-change: transform; animation: mn-rail 2.2s linear infinite; }
:host(.open) .panel.stats:not(.row)::after { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none; background: linear-gradient(115deg, transparent 38%, var(--accent) 47%, #dfe9ff 50%, var(--accent) 53%, transparent 62%) 0 0 / 300% 100%; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: mn-sheen 3.6s linear infinite; }
.panel.stats:not(.row) .stat.ping::after { content: ''; order: -1; width: 13px; height: 10px; margin-left: auto; align-self: center; color: #5b6275; background: linear-gradient(currentColor 0 0) 0 100% / 3px 40%, linear-gradient(currentColor 0 0) 50% 100% / 3px 70%, linear-gradient(currentColor 0 0) 100% 100% / 3px 100%; background-repeat: no-repeat; }
.panel.stats .stat.ping:has(.good)::after { color: #7dffb0; }
.panel.stats .stat.ping:has(.ok)::after { color: #ffd166; }
.panel.stats .stat.ping:has(.bad)::after { color: #ff6b6b; }
@keyframes mn-rail { from { transform: translateY(-100%); } to { transform: translateY(100%); } }
@keyframes mn-sheen { from { background-position: 100% 0; } to { background-position: 0 0; } }
.panel.stats.row:not(.away), :host(.open) .panel.stats.row { display: flex; align-items: center; gap: 12px; padding: 5px 14px 5px 11px; border-radius: 999px; }
.panel.stats.row::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 8px var(--accent); animation: mn-beat 1.6s ease-in-out infinite; }
.panel.stats.row::after { content: ''; position: absolute; left: 0; bottom: 0; width: 45%; height: 1px; background: linear-gradient(90deg, transparent, var(--accent), transparent); animation: mn-sweep 2.4s linear infinite; }
@keyframes mn-beat { 50% { scale: 1.6; opacity: 0.45; } }
.panel.keys, .panel.replay-hud, .panel.hud-music { border: 1px solid rgba(255,255,255,0.09); border-radius: 12px; }
.key { transition: background 0.05s, scale 0.14s cubic-bezier(0.3, 1.8, 0.5, 1), box-shadow 0.14s; }
.key.on { scale: 0.9; }
.toast { border-radius: 999px; }
/* light that follows the pointer, shimmering logo, lines that draw in */
.win { background: radial-gradient(360px 260px at var(--mx, 75%) var(--my, 0%), color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%), #0b0d13; }
.side { background: rgba(13,16,23,0.55); }
.row { background: rgba(17,20,29,0.78); }
.row:hover { background: rgba(23,28,42,0.88); }
.logo { background: linear-gradient(100deg, #fff 35%, var(--accent) 45%, #b9ccff 50%, var(--accent) 55%, #fff 65%) 100% 0 / 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; }
:host(.open) .logo { animation: mn-shine 4.5s ease-in-out infinite; }
@keyframes mn-shine { 0% { background-position: 100% 0; } 55%, 100% { background-position: 0 0; } }
.section { display: flex; align-items: center; gap: 10px; }
.section::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 55%, transparent), transparent); transform-origin: left; }
.content.enter .section::after { animation: mn-draw 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s backwards; }
@keyframes mn-draw { from { scale: 0 1; } }
.head h2.enter { animation: mn-title 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
@keyframes mn-title { from { opacity: 0; letter-spacing: 0.35em; filter: blur(6px); } }
.switch input:checked + i::after { box-shadow: 0 0 10px var(--accent); }
.pl-visualizer { box-sizing: border-box !important; width: 100%; height: 108px; padding: 0; border-radius: 12px; background: linear-gradient(180deg, #090b11, #0d1120); border-color: #1c2234; }
/* buttons: flat, even height, quiet until pointed at */
.btn { display: inline-flex; align-items: center; justify-content: center; min-height: 30px; white-space: nowrap; letter-spacing: 0.01em; border-color: rgba(255,255,255,0.07); background: rgba(255,255,255,0.045); color: #c9cfdd; }
.btn[hidden] { display: none; }
.btn:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); color: #fff; }
.btn.active { color: #fff; }
.btn:disabled { opacity: 0.3; pointer-events: none; }
.btn.danger:hover { background: rgba(255,88,110,0.16); border-color: rgba(255,88,110,0.6); box-shadow: 0 6px 16px -8px #ff586e; }
.pl-icon { width: 30px; padding: 0 !important; }
.pl-icon .ico { margin: 0; }
.pl-play { background: var(--accent); border-color: var(--accent); color: #fff; }
.pl-tools { padding-bottom: 10px; border-bottom: 1px solid #1b2030; }
.pl-tools .btn { min-height: 26px; background: transparent; border-color: transparent; color: #8b93a8; }
.pl-tools .btn:hover { background: rgba(255,255,255,0.06); border-color: transparent; color: #fff; }
.pl-tools .btn.danger { margin-left: auto; }
.pl-tools .btn.danger:hover { color: #ff8595; background: rgba(255,88,110,0.12); }
/* playlist window */
input[type=text], input[type=search] { border-radius: 8px; }
.pl-search-row input { padding: 7px 10px; }
.pl-head h3 { color: #fff; text-transform: none; font-size: 14px; letter-spacing: 0.01em; }
.pl-head { border-bottom-color: #1b2030; }
.pl-item { background: transparent; border-color: transparent; }
.pl-item:hover { background: rgba(255,255,255,0.04); }
.pl-btn { display: grid; place-items: center; width: 26px; height: 26px; min-width: 0; padding: 0; border: 0; border-radius: 7px; background: transparent; color: #7d869c; }
.pl-btn:hover { background: color-mix(in srgb, var(--accent) 22%, transparent); color: #fff; filter: none; }
.pl-btn .ico { margin: 0; }
/* sliders: thin track filled up to a small glowing thumb */
input[type=range] { -webkit-appearance: none; appearance: none; height: 18px; background: transparent; }
input[type=range]::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: linear-gradient(90deg, var(--accent) var(--fill, 0%), rgba(255,255,255,0.1) var(--fill, 0%)); }
input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 12px; margin-top: -4px; border-radius: 50%; border: 0; background: #fff; box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 45%, transparent); transition: box-shadow 0.18s, scale 0.18s; }
input[type=range]:hover::-webkit-slider-thumb { scale: 1.2; box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 55%, transparent), 0 0 12px var(--accent); }
select { -webkit-appearance: none; appearance: none; cursor: pointer; padding-right: 28px !important; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%238b93a8' stroke-width='1.6'/%3E%3C/svg%3E") !important; background-repeat: no-repeat !important; background-position: right 10px center !important; }
`;

  /* UI 2 (Modern): overrides layered on top of the Classic styles */
  const MODERN_CSS = `
.panel, .panel.replay-hud { background: rgba(12,10,18,0.84); border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid var(--accent); border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
:host(.glow) .panel { box-shadow: 0 8px 24px rgba(0,0,0,0.45), 0 0 18px color-mix(in srgb, var(--accent) 42%, transparent); }
.backdrop { background: radial-gradient(ellipse at center, rgba(24,10,34,0.55), rgba(5,3,10,0.8)); backdrop-filter: blur(4px); }
.win { grid-template-columns: 200px 1fr; color: #ecebf1; background: rgba(14,12,20,0.98); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; box-shadow: 0 30px 90px rgba(0,0,0,0.7), 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent); }
.side { scrollbar-width: none; }
.side::-webkit-scrollbar { display: none; }
.side { padding: 20px 12px 14px; background: linear-gradient(180deg, rgba(255,255,255,0.035), rgba(255,255,255,0)); border-right: 1px solid rgba(255,255,255,0.06); }
.logo { font-weight: 800; letter-spacing: 0.2em; padding: 0 10px 4px; text-shadow: none; background: linear-gradient(90deg, var(--accent), #fff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.ver { color: rgba(255,255,255,0.35); padding: 0 10px 18px; }
.tab { position: relative; padding: 9px 14px; margin-bottom: 3px; border: 0; border-radius: 9px; font-size: 13.5px; font-weight: 400; letter-spacing: 0.06em; background: transparent; color: rgba(255,255,255,0.65); }
.tab:hover { background: rgba(255,255,255,0.05); color: #fff; }
.tab:active { transform: none; border: 0; }
.tab.active { background: color-mix(in srgb, var(--accent) 16%, transparent); color: #fff; font-weight: 700; }
.tab::before { content: ''; position: absolute; left: 0; top: 9px; bottom: 9px; width: 3px; border-radius: 3px; background: var(--accent); scale: 1 0; transition: scale 0.25s cubic-bezier(0.3,1.5,0.5,1); }
.tab.active::before { scale: 1 1; }
.hint-foot { color: rgba(255,255,255,0.35); }
.hint-foot b { color: var(--accent); }
.head { padding: 18px 22px 10px; background: transparent; border: 0; }
.head h2 { font-size: 20px; text-shadow: none; }
.x { border: 0; border-radius: 8px; background: transparent; color: rgba(255,255,255,0.55); }
.x:hover { background: rgba(255,255,255,0.08); }
.content { padding: 4px 22px 22px; }
.content::-webkit-scrollbar-thumb, .pl-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 8px; }
.section { font-size: 11px; letter-spacing: 0.18em; color: var(--accent); border: 0; padding: 0; margin: 16px 4px 8px; }
.row { padding: 10px 14px; border-radius: 11px; background: rgba(255,255,255,0.035); border: 1px solid transparent; }
.row:hover { background: rgba(255,255,255,0.06); border-color: color-mix(in srgb, var(--accent) 22%, transparent); }
.changelog-card { background: rgba(255,255,255,0.035); border-color: color-mix(in srgb, var(--accent) 32%, transparent); }
.lbl .t { font-weight: 600; letter-spacing: 0.02em; }
.lbl .hint { color: rgba(255,255,255,0.42); }
.switch i { border: 0; border-radius: 11px; background: #2b2735; }
.switch i::after { top: 3px; left: 3px; border-radius: 50%; background: #8d8799; }
.switch input:checked + i { background: var(--accent); }
.switch input:checked + i::after { left: 21px; }
input[type=range], .replay-timeline { accent-color: var(--accent) !important; }
input[type=text], input[type=search], input:not([type]), select { background: #221f2c; color: #fff; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; }
input[type=text]:focus, select:focus { border-color: var(--accent); }
input[type=color] { border: 0; border-radius: 7px; }
.btn { border: 0; border-radius: 8px; font-weight: 600; background: rgba(255,255,255,0.08); }
.btn:hover { background: color-mix(in srgb, var(--accent) 35%, transparent); filter: none; }
.btn:active { transform: none; border: 0; }
.btn.active { background: var(--accent) !important; box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 60%, transparent); }
.btn.danger:hover { background: rgba(255,80,80,0.35); }
.sw { border-radius: 50%; }
.sw:hover { scale: 1.15; }
.music-tab-card, .pl-visualizer { border-radius: 12px; background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.05); }
.debug-box { background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.05); border-radius: 12px; }
.debug-head { border-color: rgba(255,255,255,0.06); }
.chip { border: 0; border-radius: 20px; background: rgba(255,255,255,0.09); }
.chip.on { background: color-mix(in srgb, var(--accent) 80%, transparent); }
.debug-term { background: #0c0a12; border-color: rgba(255,255,255,0.08); border-radius: 12px; }
.pl-modal { background: rgba(14,11,22,0.98); border: 1px solid color-mix(in srgb, var(--accent) 50%, transparent); border-radius: 16px; box-shadow: 0 25px 70px rgba(0,0,0,0.7), 0 0 35px color-mix(in srgb, var(--accent) 30%, transparent); }
.pl-head { background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.06); }
.pl-head h3 { color: var(--accent); }
.pl-item { border-radius: 8px; background: rgba(255,255,255,0.03); border-color: transparent; }
.pl-item.active, .pl-item.drag-over { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent); }
.pl-item-title:hover { color: var(--accent); }
.pl-btn { border: 0; background: rgba(255,255,255,0.08); }
.replay-badge, .rh-btn.active, .rh-btn.play { background: var(--accent); border: 0; }
.replay-badge { border-radius: 5px; }
.rh-btn { border: 0; border-radius: 7px; background: rgba(255,255,255,0.1); }
.rh-btn:active { border: 0; }
.rh-btn.danger { background: rgba(255,80,80,0.45); }
.toast { background: rgba(14,12,20,0.94); border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); border-radius: 10px; }
.ch-setup-box, .ch-online-box, .ch-moves-box, .ch-chat-box, .ch-pbar { background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.08); border-radius: 11px; }
.ch-clock { background: rgba(255,255,255,0.08); border-radius: 7px; }
.ch-clock.active { background: #fff; color: #16141f; }
.ch-clock.active.low { background: #ff4757; color: #fff; }
.ch-result-card, .ch-invite { background: rgba(14,12,20,0.98); border-color: color-mix(in srgb, var(--accent) 50%, transparent); border-radius: 14px; }
`;

  const MODERN_PAGE_CSS = `
.pl-vr-modal { background: rgba(14,12,20,0.98); border: 1px solid color-mix(in srgb, var(--pl-accent) 40%, transparent); border-radius: 16px; }
.pl-vr-head { background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.07); }
.pl-vr-head h3 { color: var(--pl-accent); text-shadow: none; }
.pl-vr-subtitle { color: rgba(255,255,255,0.46); }
.pl-vr-guide { border-color: rgba(255,255,255,0.08); border-left-color: var(--pl-accent); background: rgba(255,255,255,0.035); }
.pl-vr-guide b { color: #fff; }
.pl-vr-item { background: rgba(255,255,255,0.035); border-color: rgba(255,255,255,0.05); border-radius: 11px; }
.pl-vr-search, .pl-vr-sort { background: #221f2c; border-color: rgba(255,255,255,0.1); border-radius: 8px; }
.pl-vr-search:focus { border-color: var(--pl-accent); }
.pl-vr-btn { background: rgba(255,255,255,0.08); border: 0; border-radius: 8px; }
.pl-vr-btn.green, .pl-vr-btn.active { background: var(--pl-accent); }
.pl-vr-btn.fav-on { background: rgba(255,209,102,0.2); }
`;

  /* Page Global CSS & Vanilla Replays Modal (Light DOM) */
  const gstyle = document.createElement('style');
  gstyle.id = 'pinkline-global-style';
  (document.head || document.documentElement).appendChild(gstyle);
  let menuOpen = false;

  const STATIC_CSS = `
.pl-health-text {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%) translateY(var(--pl-hp-offset-y, 16px));
  height: 22px;
  line-height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: 'Roboto Condensed', 'Segoe UI', Arial, sans-serif;
  font-size: var(--pl-bar-text-size, 18px);
  font-weight: 800;
  letter-spacing: 0.5px;
  z-index: 15;
  pointer-events: none;
  text-shadow: 0 1px 4px rgba(0,0,0,0.95), 0 0 3px rgba(0,0,0,0.9);
  user-select: none;
}
.pl-boost-display {
  position: absolute;
  bottom: 25px;
  right: 335px;
  color: #FF901A;
  background-color: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(4px);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 144, 26, 0.35);
  font-family: 'Roboto Condensed', Arial, sans-serif;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.5px;
  z-index: 10;
  text-align: center;
  pointer-events: none;
  user-select: none;
  box-shadow: 0 4px 12px rgba(0,0,0,0.45);
}
#pl-low-hp-vignette {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 99;
  box-shadow: inset 0 0 80px rgba(255, 0, 0, 0.55);
  opacity: 0;
  transition: opacity 0.25s ease-in-out;
}
#pl-low-hp-vignette.active {
  opacity: 1;
  animation: pl-vignette-pulse 1.1s infinite alternate;
}
@keyframes pl-vignette-pulse {
  from { opacity: 0.35; }
  to { opacity: 0.8; }
}
/* Native Main Menu Replays Button */
#btn-help.pl-has-replays {
  margin-bottom: 8px !important;
}
#pl-lobby-replays-btn {
  display: block;
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  background-color: #506478;
  border-bottom: 2px solid #2f3b47;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  cursor: pointer;
}
#pl-lobby-replays-btn:hover {
  filter: brightness(1.08);
}

/* Vanilla survev.io-styled Replays Modal */
#pl-vanilla-replays-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Roboto Condensed', Arial, sans-serif;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s ease, visibility 0s linear 0.2s;
}
#pl-vanilla-replays-backdrop.open {
  opacity: 1;
  visibility: visible;
  transition: opacity 0.2s ease;
}
#pl-vanilla-replays-backdrop .pl-vr-modal {
  transform: translateY(14px) scale(0.96);
  transition: transform 0.2s ease;
}
#pl-vanilla-replays-backdrop.open .pl-vr-modal {
  transform: none;
  transition: transform 0.3s cubic-bezier(0.2, 1.3, 0.4, 1);
}
.pl-vr-modal {
  width: min(640px, 94vw);
  max-height: 82vh;
  background: #272722;
  border: 2px solid #141411;
  border-radius: 8px;
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #fff;
}
.pl-vr-head {
  background: #3d4034;
  border-bottom: 2px solid #1a1b15;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pl-vr-head h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  text-shadow: 0 2px 0 rgba(0,0,0,0.45);
}
.pl-vr-title-wrap { min-width: 0; }
.pl-vr-subtitle { margin-top: 3px; color: rgba(255,255,255,0.58); font-size: 12px; font-weight: 400; text-transform: none; letter-spacing: 0; }
.pl-vr-guide { margin: 0 0 12px; padding: 9px 11px; border: 1px solid rgba(255,255,255,0.1); border-left: 3px solid var(--accent, var(--pl-accent, #4f7cff)); border-radius: 6px; background: rgba(0,0,0,0.2); color: rgba(255,255,255,0.68); font-size: 12px; line-height: 1.35; }
.pl-vr-guide b { color: #fff; }
.pl-vr-close {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 5px;
  color: #ddd;
  font-size: 16px;
  font-weight: 700;
  width: 30px;
  height: 30px;
  cursor: pointer;
}
.pl-vr-close:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
}
.pl-vr-body {
  padding: 14px 16px;
  overflow-y: auto;
  flex: 1;
}
.pl-vr-body::-webkit-scrollbar { width: 8px; }
.pl-vr-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.pl-vr-toolbar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.pl-vr-search {
  flex: 1;
  min-width: 180px;
  background: #181814;
  color: #fff;
  border: 1px solid #44453a;
  border-radius: 5px;
  padding: 7px 10px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
}
.pl-vr-search:focus {
  border-color: var(--accent, var(--pl-accent, #4f7cff));
}
.pl-vr-pills {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.pl-vr-btn {
  background: #3d3e35;
  color: #fff;
  border: 1px solid #1b1b17;
  border-bottom: 2px solid #181814;
  border-radius: 5px;
  padding: 6px 11px;
  font-size: 13px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
}
.pl-vr-btn:hover { filter: brightness(1.12); }
.pl-vr-btn.green {
  background: var(--accent, var(--pl-accent, #4f7cff));
  border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000);
}
.pl-vr-btn.active {
  background: var(--accent, var(--pl-accent, #4f7cff));
  border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000);
}
.pl-vr-btn.fav-on {
  background: #7c6423;
  color: #ffd166;
  border-bottom-color: #4a3b12;
}
.pl-vr-btn.danger:hover {
  background: #8a3434;
}
.pl-vr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 0 12px;
  line-height: 1;
  white-space: nowrap;
}
.pl-vr-btn.pl-vr-star {
  width: 30px;
  padding: 0;
  font-size: 16px;
}
.pl-vr-item-btns { align-items: center; }
.pl-vr-sort { margin-left: auto; background: #181814; color: #fff; border: 1px solid #44453a; border-radius: 5px; height: 30px; padding: 0 8px; font-size: 13px; font-family: inherit; font-weight: 700; outline: none; }
.pl-vr-meta-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.65);
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.pl-vr-item {
  display: flex;
  align-items: stretch;
  flex-direction: column;
  gap: 10px;
  background: rgba(0, 0, 0, 0.34);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  padding: 9px 12px;
  margin-bottom: 7px;
}
.pl-vr-item-info { min-width: 0; width: 100%; }
.pl-vr-item-title {
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pl-vr-item-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.55);
  margin-top: 2px;
}
.pl-vr-item-btns {
  display: flex;
  gap: 5px;
  width: 100%;
  justify-content: flex-end;
  flex-wrap: wrap;
}
@media (max-width: 680px) {
  .pl-vr-modal { width: min(94vw, 520px); max-height: 90vh; }
  .pl-vr-item { align-items: flex-start; flex-direction: column; }
  .pl-vr-item-btns { width: 100%; flex-wrap: wrap; }
}

/* Danonane Custom Emote Sounds — Top-Right Button & Centered Popup above Loadout */
#pl-lo-toggle-btn {
  position: fixed;
  top: 14px;
  right: 14px;
  z-index: 2147483000;
  display: none;
  align-items: center;
  gap: 7px;
  padding: 9px 15px;
  background: #3d4034;
  border: 2px solid #1a1b15;
  border-bottom: 3px solid var(--pl-accent, var(--accent, var(--pl-accent, #4f7cff)));
  border-radius: 7px;
  color: #fff;
  font-family: 'Roboto Condensed', 'Segoe UI', Arial, sans-serif;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0,0,0,0.65);
}
#pl-lo-toggle-btn:hover { filter: brightness(1.12); }
#pl-lo-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483001;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 18px;
  overflow: hidden;
  background: rgba(6, 5, 11, 0.78);
  backdrop-filter: blur(5px);
}
#pl-loadout-emote-sfx {
  width: min(900px, 95vw);
  max-height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #1a1b16;
  border: 2px solid #11120e;
  border-top: 3px solid var(--pl-accent, var(--accent, var(--pl-accent, #4f7cff)));
  border-radius: 10px;
  color: #fff;
  font-family: 'Roboto Condensed', 'Segoe UI', Arial, sans-serif;
  font-size: 13px;
  box-shadow: 0 22px 60px rgba(0,0,0,0.85);
}
.pl-lo-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 11px 14px;
  background: #2b2e24;
  border-bottom: 2px solid #141510;
}
.pl-lo-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 12px 14px 14px; }
.pl-lo-scroll::-webkit-scrollbar, .pl-lo-cat-grid::-webkit-scrollbar { width: 7px; }
.pl-lo-scroll::-webkit-scrollbar-thumb, .pl-lo-cat-grid::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.22); border-radius: 4px; }
.pl-lo-title { font-weight: 800; font-size: 15px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--pl-accent, color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 75%, #fff)); }
.pl-lo-controls { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 11.5px; color: rgba(255,255,255,0.82); }
.pl-lo-chip { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 3px 8px; border-radius: 4px; background: #4a4b42; color: #eee; }
.pl-lo-chip.on { background: var(--accent, var(--pl-accent, #4f7cff)); color: #fff; }
.pl-lo-chip.warn { background: #806b2c; color: #ffe29a; }
.pl-lo-chip.error { background: #873e46; color: #ffd1d1; }
.pl-lo-close { appearance: none; cursor: pointer; padding: 5px 11px; border: 1px solid rgba(255,105,172,0.75); border-radius: 5px; background: #362230; color: #fff; font: 800 12px inherit; }
.pl-lo-close:hover { background: #5e2f4b; }
.pl-lo-search-row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-bottom: 8px; }
.pl-lo-search { flex: 1; min-width: 170px; background: #141410; color: #fff; border: 1px solid #44453a; border-radius: 4px; padding: 6px 10px; font-size: 12.5px; font-family: inherit; outline: none; }
.pl-lo-search:focus { border-color: var(--pl-accent, var(--accent, var(--pl-accent, #4f7cff))); }
.pl-lo-cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 6px; max-height: 290px; overflow-y: auto; margin-bottom: 10px; padding-right: 4px; }
.pl-lo-cat-card { display: flex; align-items: center; gap: 7px; padding: 6px 8px; border-radius: 5px; background: rgba(0,0,0,0.42); border: 1px solid rgba(255,255,255,0.1); }
.pl-lo-cat-card.has-sfx { border-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 78%, transparent); }
.pl-lo-cat-ico { width: 28px; height: 28px; border-radius: 4px; background: rgba(255,255,255,0.06); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; overflow: hidden; flex-shrink: 0; }
.pl-lo-cat-ico img { width: 100%; height: 100%; object-fit: contain; display: block; }
.pl-lo-cat-meta { flex: 1; min-width: 0; }
.pl-lo-cat-name { font-size: 11.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-lo-cat-sub { font-size: 10px; color: rgba(255,255,255,0.55); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-lo-cat-sub.set { color: #b8f5c8; font-weight: 700; }
.pl-lo-section-lbl { font-size: 10.5px; font-weight: 800; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.05em; margin: 8px 0 5px; }
.pl-lo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(195px, 1fr)); gap: 6px; }
.pl-lo-slot { display: flex; flex-direction: column; gap: 4px; padding: 7px 8px; border-radius: 5px; background: rgba(0,0,0,0.38); border: 1px solid rgba(255,255,255,0.1); }
.pl-lo-slot-lbl { font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.9); text-transform: uppercase; }
.pl-lo-slot-file { font-size: 11px; color: rgba(255,255,255,0.58); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-lo-slot-btns { display: flex; gap: 4px; margin-top: 2px; }
.pl-lo-btn { appearance: none; cursor: pointer; border: 0; border-bottom: 2px solid #22231c; border-radius: 3px; background: #4a4b42; color: #fff; font-family: inherit; font-size: 11.5px; font-weight: 700; padding: 4px 8px; line-height: 1.2; }
.pl-lo-btn:hover { filter: brightness(1.14); }
.pl-lo-btn.up, .pl-lo-btn.active { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.pl-lo-btn.up { flex: 1; }
.pl-lo-btn.del:hover { background: #8a3434; }
.pl-lo-btn:disabled { opacity: 0.35; cursor: default; }
.pl-lo-note { margin-top: 8px; font-size: 11px; color: rgba(255,255,255,0.52); }
.pl-lo-room { width: 78px; background: #141410; color: #fff; border: 1px solid #44453a; border-radius: 4px; padding: 3px 6px; font-size: 11px; text-transform: uppercase; font-family: inherit; }
html.pl-cinema-mode #ui-top-left,
html.pl-cinema-mode #ui-top-right,
html.pl-cinema-mode #ui-bottom-center-0,
html.pl-cinema-mode #ui-bottom-center-left,
html.pl-cinema-mode #ui-bottom-center-right,
html.pl-cinema-mode #ui-weapon-container,
html.pl-cinema-mode #ui-health-container,
html.pl-cinema-mode #ui-boost-counter,
html.pl-cinema-mode #ui-map-wrapper,
html.pl-cinema-mode #ui-killfeed-wrapper,
html.pl-cinema-mode #ui-kill-leader-container,
html.pl-cinema-mode #ui-leaderboard-wrapper,
html.pl-cinema-mode #ui-top-center-scopes-wrapper,
html.pl-cinema-mode #ui-bottom-center-1,
html.pl-cinema-mode #ui-emote-button,
html.pl-cinema-mode #ui-game,
html.pl-cinema-mode #ui-center,
html.pl-cinema-mode #ui-spectate-options-wrapper,
html.pl-cinema-mode #ui-spectate-options,
html.pl-cinema-mode .ui-stats-container {
  opacity: 0 !important;
  pointer-events: none !important;
  transition: opacity 0.2s ease;
}
`;

  const CLEANUP_CSS = `
#social-share-block-wrapper, #social-share-block, .account-social,
#btn-social-discord, #btn-social-kofi, a[href*="discord"], a[href*="ko-fi"], a[href*="kofi"],
.social-share, .social-icon, .social-icons, .social-share-block,
#ad-block-left, .ad-block-header, .ad-block-left-center, .ad-block-right-center,
.ad-block-leaderboard-bottom, .ad-block-loadouts-left, .ad-block-med-rect,
.ui-stats-ad-container, #ui-stats-ad-container-desktop, #ui-stats-ad-container-mobile,
#survevio_728x90, #publift-widget-sticky_footer-styles, #publift-widget-sticky_footer,
#leaderboard-front, #adunit, ins.adsbygoogle, iframe[id^="google_ads"], iframe[src*="doubleclick"] {
  display: none !important;
}
`;

  function applyCss() {
    let css =
      STATIC_CSS +
      `:root { --pl-bar-text-size: ${S.hud.barTextSize}px; --pl-hp-offset-y: ${S.hud.hpOffsetY}px; --pl-accent: ${S.accent}; }\n`;
    if (S.ui.hideAds || S.ui.hideSocials) css += CLEANUP_CSS;
    if (S.ui.hideNews) css += '#news-wrapper { display: none !important; }\n';
    if (S.ui.hideKillfeed) css += '#ui-killfeed-wrapper { display: none !important; }\n';
    if (S.ui.hideKillLeader) css += '#ui-kill-leader-container { display: none !important; }\n';

    const title = String(S.visuals.titleText || '').replace(/[\r\n\\"<>]/g, '').trim();
    if (S.visuals.customTitle && title) {
      css += `
#start-row-header { background-image: none !important; position: relative; }
#start-row-header::after {
  content: "${title}";
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  white-space: nowrap; pointer-events: none;
  /* The game gives this area a tiny line height, which cut the letters in half. */
  display: block; width: max-content; line-height: 1.4;
  font-family: 'Roboto Condensed', 'Arial Narrow', Arial, sans-serif;
  font-size: clamp(26px, ${Math.min(5, 75 / title.length).toFixed(2)}vw, 64px); font-weight: 900; font-style: italic; letter-spacing: 0.04em;
  background: linear-gradient(180deg, #ffffff 20%, #ffb3e6 55%, #ff3fa4);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 0 2px #2a0a46) drop-shadow(0 3px 0 #2a0a46) drop-shadow(0 0 16px rgba(255, 63, 164, 0.8));
  padding: 0 0.15em;
}
`;
    }

    if (S.visuals.themeLobbyButtons) {
      css += `
#start-menu, #pass-block, #account-panel {
  background-color: rgba(16, 12, 24, 0.78) !important;
  backdrop-filter: blur(8px) !important;
  border: 1px solid color-mix(in srgb, var(--pl-accent) 45%, transparent) !important;
  box-shadow: 0 8px 28px rgba(0,0,0,0.45) !important;
}
#btn-start-mode-0, #btn-start-mode-1, #btn-start-mode-2,
#btn-customize, #pl-lobby-replays-btn, #start-bottom-right .btn-darken, #start-top-right .btn-darken,
#btn-join-team, #btn-create-team {
  background-color: color-mix(in srgb, var(--pl-accent) 68%, #181422) !important;
  border: 1px solid color-mix(in srgb, var(--pl-accent) 85%, #ffffff) !important;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--pl-accent) 30%, transparent) !important;
}
#btn-start-mode-0:hover, #btn-start-mode-1:hover, #btn-start-mode-2:hover,
#btn-customize:hover, #pl-lobby-replays-btn:hover, #btn-join-team:hover, #btn-create-team:hover,
#start-bottom-right .btn-darken:hover, #start-top-right .btn-darken:hover {
  filter: brightness(1.12);
}
`;
    }
    if (S.visuals.wallpaperEnabled || S.visuals.particlesEnabled) {
      css += `
#pl-lobby-wallpaper {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none !important;
  opacity: var(--pl-wp-opacity, 1);
  display: none;
}
#pl-lobby-wallpaper *,
#pl-wp-dim,
#pl-lobby-particles {
  pointer-events: none !important;
}
body.pl-wp-active #pl-lobby-wallpaper {
  display: block;
}
#pl-lobby-wallpaper img,
#pl-lobby-wallpaper video {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: var(--pl-wp-fit, cover);
  filter: blur(var(--pl-wp-blur, 0px));
  transform: scale(var(--pl-wp-scale, 1));
  transform-origin: center;
}
#pl-wp-dim {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, var(--pl-wp-dim, 0.25));
}
body.pl-wp-active #background {
  background-image: none !important;
  background-color: #0e0c14 !important;
}
body.pl-wp-active #background::before,
body.pl-wp-active #background::after {
  opacity: 0 !important;
}
#pl-lobby-particles {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  display: none;
}
#pl-lobby-particles.pl-pt-ingame {
  z-index: 1;
}
`;
    }
    if (S.visuals.hudGlow) {
      css += `
#ui-map-wrapper {
  box-shadow: 0 0 18px color-mix(in srgb, var(--pl-accent) 55%, transparent) !important;
  border-color: var(--pl-accent) !important;
}
`;
    }
    if (S.crosshair.enabled && !menuOpen && !vanillaModalOpen) {
      const gameCursor = cursorCss(S.crosshair);
      css += `#game-area-wrapper, #game-area-wrapper canvas, #game-area-wrapper * { cursor: ${gameCursor} !important; }\n`;
    }
    css += MODERN_PAGE_CSS;
    if (S.ui.variant !== 'modern') css += '.pl-vr-modal { background: #0b0d13; border-color: #232838; }\n';
    gstyle.textContent = css;
  }
  applyCss();

  /* Shadow DOM Styles */
  const SHADOW_CSS = `
:host { all: initial; }
* { box-sizing: border-box; font-family: 'Roboto Condensed', 'Segoe UI', system-ui, -apple-system, sans-serif; }
[hidden] { display: none !important; }

.panel {
  position: fixed;
  z-index: 2;
  pointer-events: none;
  transform-origin: top left;
  transform: scale(calc(var(--scale, 1) * var(--ui-scale, 1) * var(--size, 1)));
  opacity: var(--opacity, 1);
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(0, 0, 0, 0.45);
  border-radius: 4px;
  padding: 7px 12px;
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.03em;
  user-select: none;
}
:host(.glow) .panel {
  box-shadow: 0 8px 24px rgba(0,0,0,0.45), 0 0 18px color-mix(in srgb, var(--accent) 42%, transparent);
}
.panel.away { display: none; }
.panel.stats.row:not(.away), :host(.open) .panel.stats.row { display: flex; gap: 14px; }
.ico { width: 13px; height: 13px; flex: none; vertical-align: -2px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.ico-play, .ico-prev, .ico-next { fill: currentColor; }
.ico.lead { margin-right: 6px; }
.pl-tools { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.pl-tools .btn { padding: 4px 9px; font-size: 11px; }
.pl-top-bar .btn { padding: 6px 10px; font-size: 12px; }
.grip { display: none; position: absolute; right: 2px; bottom: 2px; width: 11px; height: 11px; cursor: nwse-resize; border-right: 2px solid var(--accent); border-bottom: 2px solid var(--accent); border-radius: 0 0 6px 0; }
:host(.open) .grip { display: block; }
.panel.stats.nobars .stat.ping::after { display: none !important; }
.ui-scales { display: flex; flex-wrap: wrap; gap: 4px; }
.content .hint { font-size: 11.5px; }
.ui-scale-row { flex-wrap: wrap; }
:host(.open) .panel { pointer-events: auto; cursor: move; outline: 1px dashed var(--accent); outline-offset: 2px; }
:host(.open) .panel.away { display: block; }
.stat { display: flex; justify-content: space-between; gap: 16px; line-height: 1.55; }
.k { color: rgba(255, 255, 255, 0.55); font-size: 11px; letter-spacing: 0.14em; align-self: center; }
.v { min-width: 44px; text-align: right; font-variant-numeric: tabular-nums; }
.good { color: #7dffb0; } .ok { color: #ffd166; } .bad { color: #ff6b6b; }

.kgrid { display: grid; grid-template-columns: repeat(3, 36px); gap: 4px; }
.key { height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.08); font-size: 12px; transition: background 0.04s, color 0.04s, box-shadow 0.04s; }
.key.on { background: var(--accent); color: #fff; border-color: transparent; box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 70%, transparent); }
.key.w { grid-column: 2; } .key.a { grid-column: 1; grid-row: 2; } .key.s { grid-column: 2; grid-row: 2; } .key.d { grid-column: 3; grid-row: 2; }
.key.l { grid-column: 1 / 3; grid-row: 3; } .key.r { grid-column: 3; grid-row: 3; }
.cps { margin-top: 6px; text-align: center; font-size: 11px; letter-spacing: 0.14em; color: rgba(255, 255, 255, 0.6); }

/* Cinema Mode */
:host(.cinema) .stats,
:host(.cinema) .keys,
:host(.cinema) .spec-card,
:host(.cinema) .hud-music {
  opacity: 0 !important;
  pointer-events: none !important;
}
:host(.cinema) .replay-hud {
  opacity: 0;
  pointer-events: auto !important;
  transition: opacity 0.2s ease;
}
:host(.cinema) .replay-hud:hover {
  opacity: 1;
  pointer-events: auto !important;
}

/* In-Game Replay HUD (vanilla survev look) */
.btn.fav-on { color: #ffd166 !important; background: rgba(255, 209, 102, 0.18) !important; }
.panel.replay-hud {
  pointer-events: auto !important;
  width: 440px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: none;
  border: 2px solid rgba(0, 0, 0, 0.6);
  border-radius: 4px;
  box-shadow: none;
  font-weight: 700;
}
.replay-hud-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13px; cursor: move; }
.replay-title { display: flex; align-items: center; gap: 7px; min-width: 0; }
.replay-title-text { font-size: 12px; letter-spacing: 0.04em; text-transform: uppercase; opacity: 0.78; white-space: nowrap; }
.replay-hud-help { color: rgba(255,255,255,0.56); font-size: 10px; font-weight: 400; line-height: 1.25; }
.replay-badge {
  background: var(--accent, var(--pl-accent, #4f7cff)); color: #fff; font-size: 11px; font-weight: 800;
  padding: 3px 8px; border-radius: 3px; letter-spacing: 0.08em;
  border-bottom: 2px solid color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); text-transform: uppercase;
}
.replay-timeline-wrap { position: relative; width: 100%; padding-top: 4px; }
.replay-tip { position: absolute; top: -16px; transform: translateX(-50%); background: rgba(0,0,0,0.85); color: #fff; padding: 1px 6px; border-radius: 3px; font-size: 11px; pointer-events: none; z-index: 4; white-space: nowrap; }
.replay-markers { position: relative; height: 10px; margin: 0 6px 2px; }
.replay-pin {
  all: unset; position: absolute; top: 0; width: 9px; height: 9px; border-radius: 50%;
  transform: translateX(-50%); cursor: pointer; background: #ff6073;
  border: 2px solid rgba(255,255,255,0.9); box-shadow: 0 1px 5px rgba(0,0,0,0.75); transition: transform 0.12s, filter 0.12s;
}
.replay-pin.bookmark { background: #ffd166; border-radius: 2px; transform: translateX(-50%) rotate(45deg); }
.replay-pin:hover { transform: translateX(-50%) scale(1.45); filter: brightness(1.15); z-index: 3; }
.replay-pin.bookmark:hover { transform: translateX(-50%) rotate(45deg) scale(1.3); }
.replay-timeline { width: 100% !important; height: 6px; margin: 0; accent-color: var(--accent, var(--pl-accent, #4f7cff)); cursor: pointer; }
.replay-row { display: flex; align-items: center; gap: 4px; }
.replay-row.spread { justify-content: space-between; }
.replay-speeds { display: flex; gap: 3px; }
.rh-btn {
  all: unset; box-sizing: border-box; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 36px; height: 26px; padding: 0 9px;
  background: #7f7f7f; color: #fff;
  border-bottom: 2px solid #4a4a4a; border-radius: 3px;
  font-size: 12px; font-weight: 700; white-space: nowrap;
}
.rh-btn:hover { filter: brightness(1.12); }
.rh-btn:active { transform: translateY(1px); border-bottom-width: 1px; }
.rh-btn.active { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.rh-btn.play { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); min-width: 56px; }
.rh-btn.danger { background: #a63a3a; border-bottom-color: #6b2222; }
.rh-btn.speed { min-width: 32px; padding: 0 6px; font-size: 11px; }

/* Replay Search & Filter Bar */
.replay-filter-bar { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
.replay-pills { display: flex; gap: 6px; flex-wrap: wrap; }
.replay-pills .btn { padding: 5px 10px; font-size: 11.5px; }
.rbtn { min-width: 34px; height: 30px; padding: 0 12px !important; font-size: 12px !important; display: inline-flex !important; align-items: center; justify-content: center; white-space: nowrap; }
.rbtn.star { width: 30px; min-width: 30px; padding: 0 !important; font-size: 16px !important; }
.replay-card { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 14px; }
.replay-card-info { width: auto; min-width: 0; }
.replay-card-title { font-size: 13px; line-height: 1.25; }
.replay-card-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: nowrap; width: auto; gap: 5px !important; }
.replay-card-actions .rbtn { width: auto; min-width: 54px !important; height: 28px; padding: 0 10px !important; }
.replay-card-actions .rbtn.star { width: 32px; min-width: 32px !important; padding: 0 !important; }
.rbtn.primary { background: var(--accent); color: #fff; }
.rbtn.primary:hover { filter: brightness(1.12); }
@media (max-width: 560px) {
  .replay-card { grid-template-columns: 1fr; gap: 9px; }
  .replay-card-actions { justify-content: flex-start; flex-wrap: wrap; width: 100%; }
}
.changelog-list { display: flex; flex-direction: column; gap: 10px; }
.changelog-card { padding: 13px 14px; border: 1px solid rgba(255,255,255,0.09); border-left: 3px solid var(--accent); border-radius: 10px; background: rgba(255,255,255,0.035); }
.changelog-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.changelog-version { color: var(--accent); font-weight: 800; letter-spacing: 0.06em; }
.changelog-date { color: rgba(255,255,255,0.42); font-size: 11px; }
.changelog-title { margin-top: 5px; font-size: 14px; font-weight: 700; }
.changelog-items { margin: 8px 0 0 17px; padding: 0; color: rgba(255,255,255,0.64); font-size: 12px; line-height: 1.45; }
.changelog-items li + li { margin-top: 3px; }

/* Spectator Health & Adrenaline Card */
.spec-card {
  width: 225px;
  padding: 9px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.spec-head { display: flex; justify-content: space-between; align-items: center; font-size: 11px; letter-spacing: 0.08em; }
.spec-name { color: var(--accent); font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 135px; }
.spec-meta { color: rgba(255,255,255,0.6); font-size: 10px; }
.spec-bar-row { display: flex; align-items: center; gap: 8px; font-size: 11px; }
.spec-bar-lbl { width: 22px; color: rgba(255,255,255,0.65); font-size: 10px; }
.spec-bar-track { flex: 1; height: 7px; border-radius: 4px; background: rgba(255,255,255,0.12); overflow: hidden; }
.spec-bar-hp { height: 100%; width: 100%; background: #4ade80; transition: width 0.08s linear, background 0.15s; }
.spec-bar-ad { height: 100%; width: 0%; background: #ff901a; transition: width 0.08s linear; }
.spec-bar-val { width: 32px; text-align: right; font-variant-numeric: tabular-nums; font-size: 11px; }

/* HUD Mini Player */
.hud-music {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 250px;
  pointer-events: auto !important;
  cursor: pointer;
}
.hud-mthumb { width: 36px; height: 36px; border-radius: 6px; object-fit: cover; background: #222; }
.hud-minfo { flex: 1; min-width: 0; }
.hud-mtitle { font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 700; }
.hud-mtime { font-size: 10px; color: rgba(255,255,255,0.5); }
.hud-mbtns { display: flex; gap: 4px; }
.hud-mbtn { all: unset; cursor: pointer; padding: 4px 6px; border-radius: 6px; background: rgba(255,255,255,0.1); font-size: 11px; transition: background 0.1s; }
.hud-mbtn:hover { background: color-mix(in srgb, var(--accent) 40%, transparent); }
.hud-music { overflow: hidden; }
.hud-mtitle span { display: inline-block; }
.hud-mtitle.scroll span { animation: hud-title var(--time) ease-in-out infinite alternate; }
@keyframes hud-title { 0%, 18% { transform: translateX(0); } 82%, 100% { transform: translateX(var(--shift)); } }
.hud-mbar { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: rgba(255,255,255,0.08); }
.hud-mfill { height: 100%; background: var(--accent); transform-origin: left; transform: scaleX(0); transition: transform 0.45s linear; }
.hud-music.mirrored { flex-direction: row-reverse; }
.hud-music.mirrored .hud-minfo { text-align: right; }
.hud-music.mirrored .hud-mtitle.scroll { text-align: left; }

/* Embedded Tab Music Card */
.music-tab-card {
  display: flex; gap: 14px; align-items: center;
  background: rgba(255,255,255,0.04); border-radius: 12px;
  padding: 12px; margin-bottom: 8px; border: 1px solid rgba(255,255,255,0.06);
}
.music-tab-thumb { width: 72px; height: 72px; border-radius: 8px; object-fit: cover; background: #222; box-shadow: 0 4px 14px rgba(0,0,0,0.5); }
.music-tab-meta { flex: 1; min-width: 0; }
.music-tab-title { font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.music-tab-author { font-size: 12px; color: rgba(255,255,255,0.45); margin-top: 3px; }
.pl-visualizer { box-sizing: content-box !important; width: calc(100% - 22px); height: 52px; display: block; border-radius: 5px; margin: 0 0 8px; padding: 6px 10px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.08); }

/* Dedicated Playlist GUI Modal (vanilla style) */
.pl-modal {
  position: fixed; z-index: 10;
  width: min(560px, calc(100vw - 28px)); max-height: min(680px, calc(100vh - 28px));
  display: flex; flex-direction: column;
  overflow: hidden; color: #fff;
  background: #272722;
  border: 2px solid #141411;
  border-radius: 6px;
  box-shadow: 0 18px 50px rgba(0,0,0,0.8);
  opacity: 0; visibility: hidden; transform: translateY(10px) scale(0.95);
  pointer-events: none; transition: opacity 0.18s ease, transform 0.18s ease, visibility 0s linear 0.18s;
}
.pl-modal.open { opacity: 1; visibility: visible; transform: none; pointer-events: auto; transition: opacity 0.2s ease, transform 0.3s cubic-bezier(0.2, 1.3, 0.4, 1); }
.pl-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 14px; background: #3d4034;
  border-bottom: 2px solid #1a1b15; cursor: move; user-select: none;
}
.pl-head h3 { margin: 0; font-size: 15px; letter-spacing: 0.06em; color: #fff; font-weight: 700; text-transform: uppercase; }
.pl-body { padding: 14px; overflow-y: auto; flex: 1; min-height: 0; }
.pl-body::-webkit-scrollbar { width: 6px; }
.pl-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 6px; }

.pl-top-bar { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; }
.pl-top-bar select { flex: 1; }
.pl-search-row { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.pl-search-row input { flex: 1; min-width: 0; }
.pl-summary { font-size: 11px; color: rgba(255,255,255,0.5); white-space: nowrap; }
.pl-list { margin-top: 8px; }
.pl-item {
  display: flex; align-items: center; gap: 8px;
  padding: 7px 8px; border-radius: 7px;
  background: rgba(0,0,0,0.34); margin-bottom: 4px;
  border: 1px solid rgba(255,255,255,0.08); cursor: grab; transition: background 0.1s, border-color 0.1s, opacity 0.1s;
  user-select: none;
}
.pl-item:active { cursor: grabbing; }
.pl-item.dragging { opacity: 0.35; }
.pl-item.drag-over { border-top: 2px solid var(--accent, var(--pl-accent, #4f7cff)); background: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 18%, transparent); }
.pl-item.active { border-color: var(--accent, var(--pl-accent, #4f7cff)); background: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 16%, transparent); }
.pl-thumb { width: 54px; height: 34px; flex: 0 0 auto; object-fit: cover; border-radius: 4px; background: #181814; }
.pl-item-meta { flex: 1; min-width: 0; cursor: pointer; }
.pl-item-title { min-width: 0; font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-item-author { margin-top: 2px; font-size: 10px; color: rgba(255,255,255,0.48); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-item-title:hover { color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 75%, #fff); }
.pl-item-actions { display: flex; align-items: center; gap: 3px; flex-shrink: 0; }
.pl-btn { all: unset; cursor: pointer; min-width: 24px; padding: 4px 6px; text-align: center; border-radius: 3px; font-size: 10px; background: #4a4b42; border-bottom: 2px solid #2a2b25; }
.pl-btn:hover { filter: brightness(1.15); }
.pl-btn:disabled { opacity: 0.25; cursor: default; }
@media (max-width: 520px) {
  .pl-top-bar select { flex-basis: 100%; }
  .pl-top-bar .btn { flex: 1; }
  .pl-item-actions .move-btn { display: none; }
}

/* Main Settings Window (vanilla survev style) */
.backdrop { position: fixed; inset: 0; z-index: 1; background: rgba(0, 0, 0, 0.62); opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.22s ease, visibility 0s linear 0.22s; }
:host(.open) .backdrop { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity 0.22s ease; }

.win {
  position: fixed; z-index: 3; left: 50%; top: 50%;
  width: min(860px, calc(94vw / var(--ui-scale, 1))); height: min(600px, calc(92vh / var(--ui-scale, 1))); max-height: calc(92vh / var(--ui-scale, 1));
  display: grid; grid-template-columns: 190px 1fr;
  overflow: hidden; color: #fff;
  background: #272722;
  border: 2px solid #141411;
  border-radius: 6px;
  box-shadow: 0 18px 50px rgba(0,0,0,0.8);
  opacity: 0; visibility: hidden; transform: translate(-50%, -46%) scale(calc(var(--ui-scale, 1) * 0.95));
  pointer-events: none; transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.4, 0, 1, 1), visibility 0s linear 0.2s;
}
:host(.open) .win { opacity: 1; visibility: visible; transform: translate(-50%, -50%) scale(var(--ui-scale, 1)); pointer-events: auto; transition: opacity 0.2s ease, transform 0.32s cubic-bezier(0.2, 1.25, 0.4, 1); }
.side { display: flex; flex-direction: column; padding: 14px 10px; background: #1d1e19; border-right: 2px solid #141411; }
.logo { font-weight: 700; font-size: 22px; letter-spacing: 0.12em; padding: 0 6px 2px; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,0.5); }
.ver { font-size: 11px; letter-spacing: 0.12em; color: rgba(255,255,255,0.4); padding: 0 6px 14px; }
.tab { all: unset; cursor: pointer; display: block; box-sizing: border-box; padding: 8px 12px; margin-bottom: 5px; border-radius: 3px; font-size: 14px; font-weight: 700; color: #fff; background: #4a4b42; border-bottom: 2px solid #2a2b25; }
.tab:hover { filter: brightness(1.12); }
.tab:active { transform: translateY(1px); border-bottom-width: 1px; }
.tab.active { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.hint-foot { margin-top: auto; padding: 8px 6px; font-size: 11px; line-height: 1.5; color: rgba(255,255,255,0.4); }
.hint-foot b { color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 75%, #fff); font-weight: 700; }

.main { display: flex; flex-direction: column; min-width: 0; min-height: 0; height: 100%; overflow: hidden; }
.head { display: flex; align-items: center; justify-content: space-between; padding: 12px 18px; background: #3d4034; border-bottom: 2px solid #1a1b15; }
.head h2 { margin: 0; font-size: 18px; letter-spacing: 0.06em; font-weight: 700; text-transform: uppercase; text-shadow: 0 2px 0 rgba(0,0,0,0.45); }
.x { all: unset; cursor: pointer; width: 30px; height: 30px; box-sizing: border-box; border-radius: 5px; display: flex; align-items: center; justify-content: center; color: #ddd; font-size: 15px; font-weight: 700; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.15); }
.x:hover { background: rgba(255,255,255,0.15); color: #fff; }

.content { flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 6px 18px 18px; }
.content::-webkit-scrollbar { width: 8px; }
.content::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.section { font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 75%, #fff); margin: 16px 2px 8px; padding-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.1); font-weight: 700; }
.note { font-size: 12px; line-height: 1.55; color: rgba(255,255,255,0.55); padding: 6px 6px 2px; }
.row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 9px 12px; margin-bottom: 6px; border-radius: 5px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.08); }
.row:hover { background: rgba(0,0,0,0.44); }
.lbl .t { font-size: 14px; font-weight: 700; }
.lbl .hint { font-size: 12px; color: rgba(255,255,255,0.5); margin-top: 2px; }
.ctl { display: flex; align-items: center; gap: 10px; }
.val { min-width: 46px; text-align: right; font-size: 12px; color: rgba(255,255,255,0.7); font-variant-numeric: tabular-nums; }

.switch input { display: none; }
.switch i { display: block; width: 40px; height: 22px; border-radius: 4px; background: #181814; border: 1px solid #44453a; position: relative; transition: background 0.12s; cursor: pointer; box-sizing: border-box; }
.switch i::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 2px; background: #8a8b80; transition: left 0.12s, background 0.12s; }
.switch input:checked + i { background: var(--accent, var(--pl-accent, #4f7cff)); border-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.switch input:checked + i::after { left: 20px; background: #fff; }
input[type=range] { accent-color: var(--accent, var(--pl-accent, #4f7cff)); width: 170px; cursor: pointer; }
input[type=color] { width: 38px; height: 26px; border: 1px solid #44453a; border-radius: 4px; background: none; padding: 0; cursor: pointer; }
input[type=text] { background: #181814; color: #fff; border: 1px solid #44453a; border-radius: 5px; padding: 7px 10px; font-size: 13px; outline: none; }
input[type=text]:focus { border-color: var(--accent, var(--pl-accent, #4f7cff)); }
select { background: #181814; color: #fff; border: 1px solid #44453a; border-radius: 5px; padding: 6px 10px; font-size: 13px; outline: none; }
select:focus { border-color: var(--accent, var(--pl-accent, #4f7cff)); }
.btn { all: unset; cursor: pointer; box-sizing: border-box; padding: 7px 14px; border-radius: 3px; font-size: 13px; font-weight: 700; background: #4a4b42; color: #fff; border-bottom: 2px solid #2a2b25; text-align: center; }
.btn:hover { filter: brightness(1.15); }
.btn:active { transform: translateY(1px); border-bottom-width: 1px; }
.btn.active { background: var(--accent, var(--pl-accent, #4f7cff)) !important; border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000) !important; color: #fff !important; }
.btn.danger:hover { background: #8a3434; border-bottom-color: #5a2020; }
.swatches { display: flex; gap: 7px; }
.sw { all: unset; cursor: pointer; width: 22px; height: 22px; border-radius: 4px; border: 2px solid transparent; }
.sw:hover { filter: brightness(1.2); } .sw.sel { border-color: #fff; }

.preview { display: flex; align-items: center; justify-content: center; height: 130px; margin: 6px 0 8px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.06); background: conic-gradient(#2a2733 25%, #1f1c28 0 50%, #2a2733 0 75%, #1f1c28 0) 0 0 / 22px 22px; }

.debug-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.debug-overview { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.debug-explain { min-width: 0; padding: 9px 11px; border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid rgba(255,255,255,0.2); border-radius: 6px; background: rgba(0,0,0,0.28); }
.debug-explain-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; }
.debug-explain-text { margin-top: 5px; color: rgba(255,255,255,0.58); font-size: 11px; line-height: 1.4; }
.debug-activity { display: flex; flex-direction: column; gap: 5px; padding: 9px 11px; border: 1px solid rgba(255,255,255,0.08); border-radius: 6px; background: rgba(0,0,0,0.28); }
.debug-activity-line { display: flex; align-items: flex-start; gap: 8px; color: rgba(255,255,255,0.72); font-size: 12px; line-height: 1.4; }
.debug-activity-dot { width: 7px; height: 7px; flex: 0 0 auto; margin-top: 4px; border-radius: 50%; background: #777; box-shadow: 0 0 0 2px rgba(255,255,255,0.06); }
.debug-activity-dot.on { background: var(--accent); box-shadow: 0 0 8px color-mix(in srgb, var(--accent) 70%, transparent); }
.debug-box { min-width: 0; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.08); border-radius: 5px; padding: 9px 12px; }
.debug-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; padding-bottom: 6px; margin-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.08); }
.chip { font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; padding: 2px 7px; border-radius: 3px; background: #4a4b42; border-bottom: 2px solid #2a2b25; }
.chip.on { background: var(--accent, var(--pl-accent, #4f7cff)); border-bottom-color: color-mix(in srgb, var(--accent, var(--pl-accent, #4f7cff)) 60%, #000); }
.chip.warn { background: #806b2c; border-bottom-color: #5e4d1c; color: #ffe29a; }
.chip.error { background: #873e46; border-bottom-color: #5b252b; color: #ffd1d1; }
.debug-kv { display: flex; justify-content: space-between; gap: 10px; font-size: 12px; line-height: 1.75; color: rgba(255,255,255,0.5); }
.debug-kv b { color: #fff; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.debug-term { background: #181814; border: 1px solid #44453a; border-radius: 5px; padding: 8px 4px; margin-bottom: 6px; height: 190px; overflow-y: auto; }
.debug-term::-webkit-scrollbar { width: 8px; }
.debug-term::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.log-line { font-family: ui-monospace, Consolas, monospace; font-size: 11px; line-height: 1.6; padding: 0 8px; color: rgba(255,255,255,0.72); white-space: pre-wrap; word-break: break-word; border-left: 2px solid transparent; }
.log-line.warn { color: #ffd166; border-left-color: #ffd166; }
.log-line.error { color: #ff8a8a; border-left-color: #ff6b6b; background: rgba(255,107,107,0.08); }
.log-line.debug { color: rgba(255,255,255,0.45); }
.log-time { color: rgba(255,255,255,0.38); margin-right: 8px; font-variant-numeric: tabular-nums; }
.log-src { display: inline-block; min-width: 46px; margin-right: 8px; font-size: 9px; font-weight: 700; letter-spacing: 0.08em; color: var(--accent); }
.log-line.src-console .log-src { color: #7fb3ff; }
.log-line.src-error .log-src { color: #ff8a8a; }
.debug-term { height: 260px; min-height: 120px; resize: vertical; }
.debug-console { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.debug-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.debug-toolbar .btn { text-transform: capitalize; }
.debug-count { margin: 0 2px; }

.toast {
  position: fixed; z-index: 20; left: 50%; bottom: 42px;
  transform: translate(-50%, 10px); opacity: 0; pointer-events: none;
  padding: 9px 18px; border-radius: 4px; background: rgba(0, 0, 0, 0.82);
  border: 2px solid #141411;
  color: #fff; font-size: 13px; font-weight: 700; letter-spacing: 0.03em;
  transition: opacity 0.22s ease, transform 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.toast.show { opacity: 1; transform: translate(-50%, 0); }

/* Motion */
.content.enter > * { animation: row-in 0.28s cubic-bezier(0.2, 0.8, 0.3, 1) backwards; animation-delay: calc(var(--i, 0) * 22ms); }
.head h2.enter { animation: title-in 0.25s ease; }
@keyframes row-in { from { opacity: 0; translate: 0 10px; } }
@keyframes title-in { from { opacity: 0; translate: -8px 0; } }
.panel:not([hidden]) { animation: panel-in 0.25s ease; }
@keyframes panel-in { from { opacity: 0; translate: 0 8px; } }
.tab, .btn, .x, .sw, .hud-mbtn, .pl-btn { transition: background-color 0.15s, filter 0.15s, translate 0.15s, scale 0.1s, box-shadow 0.15s; }
.tab:hover { translate: 3px 0; }
.btn:hover { translate: 0 -1px; }
.btn:active, .x:active, .sw:active, .hud-mbtn:active { scale: 0.95; }
.switch i, .switch i::after { transition: left 0.22s cubic-bezier(0.3, 1.5, 0.5, 1), background-color 0.18s, border-color 0.18s !important; }
.row { transition: background-color 0.15s, border-color 0.15s; }
@media (prefers-reduced-motion: reduce) { *, *::after { animation-duration: 0.01ms !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; } }

/* Secret Easter Egg Trigger & Chess.com Arena */
.ch-secret-wrap { margin-top: 26px; display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 6px; border: 1px dashed rgba(255,255,255,0.07); opacity: 0.45; transition: opacity 0.2s, border-color 0.2s; }
.ch-secret-wrap:hover { opacity: 0.95; border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
.ch-secret-hint { font-size: 11px; color: rgba(255,255,255,0.48); letter-spacing: 0.04em; }
.ch-secret-btn { all: unset; cursor: pointer; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border-radius: 6px; font-size: 17px; color: rgba(255,255,255,0.75); background: rgba(255,255,255,0.06); transition: transform 0.16s, background-color 0.16s, color 0.16s, box-shadow 0.16s; }
.ch-secret-btn:hover { transform: scale(1.14) rotate(-6deg); background: var(--accent); color: #fff; box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 60%, transparent); }

.win.chess-mode { width: min(1040px, calc(96vw / var(--ui-scale, 1))); height: min(690px, calc(94vh / var(--ui-scale, 1))); }
.win.chess-mode .content { overflow-y: auto; padding-top: 10px; }
.ch-arena { position: relative; display: grid; grid-template-columns: auto minmax(280px, 1fr); gap: 14px; align-items: start; }
@media (max-width: 820px) { .ch-arena { grid-template-columns: 1fr; } }

.ch-left { display: flex; flex-direction: column; gap: 6px; align-items: center; }
.ch-pbar { width: min(456px, 50vh, 84vw); min-width: 272px; display: flex; align-items: center; gap: 9px; padding: 6px 9px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.09); border-radius: 6px; }
.ch-opening-bar { width: min(456px, 50vh, 84vw); min-width: 272px; min-height: 23px; box-sizing: border-box; display: flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 6px; background: rgba(0,0,0,0.28); border: 1px solid rgba(255,255,255,0.07); }
.ch-opening-kicker { font-size: 8px; font-weight: 900; letter-spacing: .12em; color: var(--accent); }
.ch-opening-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.84); }
.ch-opening-ply { margin-left: auto; font-size: 9px; color: rgba(255,255,255,0.42); font-variant-numeric: tabular-nums; }
.ch-avatar { width: 28px; height: 28px; border-radius: 5px; display: flex; align-items: center; justify-content: center; font-size: 16px; background: rgba(255,255,255,0.1); flex-shrink: 0; }
.ch-avatar.w { background: #e8e6df; color: #1d1d20; }
.ch-avatar.b { background: #26252b; color: #f5f5f5; border: 1px solid rgba(255,255,255,0.16); }
.ch-pinfo { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.ch-pname-row { display: flex; align-items: center; gap: 6px; }
.ch-pname { font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ch-pbadge { font-size: 10px; padding: 1px 5px; border-radius: 4px; background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.75); }
.ch-cap-row { display: flex; align-items: center; flex-wrap: wrap; min-height: 15px; gap: 1px; }
.ch-cap-ico { width: 14px; height: 14px; display: inline-flex; }
.ch-cap-ico .ch-piece-svg { width: 100%; height: 100%; }
.ch-mat-lead { font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.68); margin-left: 3px; }
.ch-clock { font-family: ui-monospace, Consolas, monospace; font-size: 15px; font-weight: 800; padding: 5px 10px; border-radius: 5px; background: rgba(0,0,0,0.45); color: rgba(255,255,255,0.55); min-width: 68px; text-align: center; font-variant-numeric: tabular-nums; }
.ch-clock.active { background: #f2f2ef; color: #1a1a1d; box-shadow: 0 2px 10px rgba(0,0,0,0.35); }
.ch-clock.low { color: #ff6b6b; }
.ch-clock.active.low { background: #d63031; color: #fff; animation: ch-pulse 0.8s infinite alternate; }
@keyframes ch-pulse { from { opacity: 1; } to { opacity: 0.72; } }

.ch-board-wrap { position: relative; width: min(456px, 50vh, 84vw); height: min(456px, 50vh, 84vw); min-width: 272px; min-height: 272px; border-radius: 4px; overflow: hidden; box-shadow: 0 12px 32px rgba(0,0,0,0.55); border: 2px solid rgba(0,0,0,0.55); user-select: none; }
.ch-board { display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); width: 100%; height: 100%; touch-action: none; }
.ch-sq { position: relative; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.ch-sq.light { background: var(--ch-light, #eeeed2); }
.ch-sq.dark { background: var(--ch-dark, #769656); }
.ch-sq.last::before, .ch-sq.sel::before, .ch-sq.mark::before, .ch-sq.premove::before { content: ''; position: absolute; inset: 0; pointer-events: none; }
.ch-sq.last::before { background: rgba(236, 54, 91, 0.12); box-shadow: inset 0 0 0 3px rgba(236, 54, 91, 0.94); }
.ch-sq.sel::before { background: rgba(245, 246, 130, 0.72); }
.ch-sq.premove::before { background: rgba(244, 67, 54, 0.56); }
.ch-sq.mark::before { background: rgba(235, 97, 80, 0.76); }
.ch-sq.check { background-image: radial-gradient(circle, rgba(255, 45, 35, 0.95) 0%, rgba(255, 45, 35, 0.55) 45%, transparent 74%) !important; }

.ch-coord { position: absolute; font-size: 10px; font-weight: 800; line-height: 1; pointer-events: none; z-index: 1; }
.ch-coord.rank { top: 3px; left: 3px; }
.ch-coord.file { bottom: 2px; right: 3px; }
.ch-sq.light .ch-coord { color: var(--ch-coord-l, #769656); }
.ch-sq.dark .ch-coord { color: var(--ch-coord-d, #eeeed2); }

.ch-piece { position: relative; z-index: 2; width: 88%; height: 88%; display: flex; align-items: center; justify-content: center; pointer-events: none; }
.ch-piece.premoved { opacity: 0.88; filter: drop-shadow(0 0 4px rgba(244,67,54,0.6)); }
.ch-piece-svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.35)); }
.ch-drag-ghost { position: fixed; z-index: 30; pointer-events: none; display: flex; align-items: center; justify-content: center; transform: scale(1.12); filter: drop-shadow(0 6px 12px rgba(0,0,0,0.5)); }

.ch-hint { position: absolute; z-index: 3; pointer-events: none; border-radius: 50%; }
.ch-hint.dot { width: 30%; height: 30%; background: rgba(0, 0, 0, 0.18); }
.ch-hint.cap { width: 86%; height: 86%; border: 4.5px solid rgba(0, 0, 0, 0.18); }
.ch-hint.dot.pre { background: rgba(244, 67, 54, 0.45); }
.ch-hint.cap.pre { border-color: rgba(244, 67, 54, 0.48); }

.ch-arrows { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 4; }
.ch-promo { position: absolute; z-index: 6; width: 12.5%; height: 50%; display: flex; flex-direction: column; background: #fff; border-radius: 5px; box-shadow: 0 8px 24px rgba(0,0,0,0.75); overflow: hidden; }
.ch-promo-btn { all: unset; cursor: pointer; flex: 1; display: flex; align-items: center; justify-content: center; padding: 3px; }
.ch-promo-btn:hover { background: #e2e8f0; }

.ch-result-overlay { position: absolute; inset: 0; z-index: 7; background: rgba(0,0,0,0.42); display: flex; align-items: center; justify-content: center; padding: 16px; }
.ch-result-card { position: relative; width: min(260px, 90%); padding: 18px 16px; background: #262522; border: 2px solid #141411; border-radius: 10px; text-align: center; box-shadow: 0 16px 40px rgba(0,0,0,0.75); }
.ch-res-x { all: unset; cursor: pointer; position: absolute; top: 8px; right: 10px; font-size: 13px; color: rgba(255,255,255,0.6); }
.ch-res-x:hover { color: #fff; }
.ch-res-title { font-size: 20px; font-weight: 800; color: #fff; }
.ch-res-reason { font-size: 12px; color: rgba(255,255,255,0.65); margin: 4px 0 14px; }
.ch-res-btns { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
.ch-res-btns .btn { flex: 1 1 96px; min-width: 0; }

.ch-premove-strip { width: min(456px, 50vh, 84vw); display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 10px; border-radius: 5px; background: rgba(244, 67, 54, 0.22); border: 1px solid rgba(244, 67, 54, 0.45); font-size: 11px; color: #ffd6d2; }

.ch-right { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ch-bot-clock-note { flex: 1; min-width: 135px; font-size: 11px; color: rgba(255,255,255,0.58); }
.ch-animation-select { min-width: 112px; padding: 3px 6px; font-size: 11px; }
.ch-mode-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }
.ch-mode-btn { padding: 6px 8px !important; font-size: 12px !important; }
.ch-setup-box, .ch-online-box, .ch-chat-box { display: flex; flex-direction: column; gap: 7px; padding: 9px 10px; border-radius: 6px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.08); }
.ch-inline-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.ch-mini-lbl { font-size: 11px; color: rgba(255,255,255,0.55); font-weight: 700; }
.ch-mini-btn { padding: 4px 9px !important; font-size: 11.5px !important; }
.ch-online-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ch-stay-online { display: flex; align-items: center; gap: 6px; font-size: 11px; color: rgba(255,255,255,0.68); cursor: pointer; }
.ch-stay-online input { accent-color: var(--accent); }
.ch-peers-list { max-height: 125px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
.ch-peer-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 8px; border-radius: 5px; background: rgba(255,255,255,0.04); }
.ch-peer-meta { display: flex; align-items: center; gap: 6px; min-width: 0; }
.ch-peer-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.ch-peer-dot.idle { background: #4ade80; box-shadow: 0 0 6px #4ade80; }
.ch-peer-dot.busy { background: #ffd166; }
.ch-peer-name { font-size: 12px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 115px; }
.ch-peer-st { font-size: 10px; color: rgba(255,255,255,0.48); }
.ch-empty-note { font-size: 11.5px; line-height: 1.45; color: rgba(255,255,255,0.5); padding: 4px 2px; }

.ch-draw-banner { display: flex; align-items: center; gap: 6px; font-size: 12px; padding: 6px 8px; border-radius: 5px; background: rgba(255, 209, 102, 0.14); border: 1px solid rgba(255, 209, 102, 0.35); }
.ch-draw-banner span { flex: 1; font-weight: 700; color: #ffe29a; }
.ch-chat-row { display: flex; gap: 4px; flex-wrap: wrap; }
.ch-chat-pill { padding: 3px 7px !important; font-size: 10.5px !important; }
.ch-chat-log { font-size: 11px; color: rgba(255,255,255,0.72); padding-top: 2px; }

.ch-moves-box { height: 185px; overflow-y: auto; padding: 6px 8px; border-radius: 6px; background: rgba(0,0,0,0.34); border: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 2px; }
.ch-moves-box::-webkit-scrollbar, .ch-peers-list::-webkit-scrollbar { width: 6px; }
.ch-moves-box::-webkit-scrollbar-thumb, .ch-peers-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 4px; }
.ch-move-row { display: grid; grid-template-columns: 30px 1fr 1fr; gap: 4px; align-items: center; }
.ch-mnum { font-size: 11px; color: rgba(255,255,255,0.4); font-variant-numeric: tabular-nums; }
.ch-mbtn { all: unset; cursor: pointer; padding: 3px 6px; border-radius: 4px; font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.85); }
.ch-mbtn:hover { background: rgba(255,255,255,0.1); }
.ch-mbtn.cur { background: color-mix(in srgb, var(--accent) 45%, transparent); color: #fff; }
.ch-mbtn.empty { cursor: default; }
.ch-mbtn.empty:hover { background: transparent; }

.ch-nav-bar, .ch-action-bar, .ch-prefs-bar { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.ch-nav-btn { flex: 1; padding: 5px 6px !important; font-size: 12px !important; }
.ch-nav-btn:disabled { opacity: 0.35; cursor: default; }

/* Chess.com-inspired arcade landing effects. The style selector changes only presentation. */
@keyframes ch-arcade-land {
  0% { opacity: 0.45; transform: translateY(-3px) scale(0.94); }
  65% { opacity: 1; transform: translateY(1px) scale(1.025); }
  100% { transform: translateY(0) scale(1); }
}
@keyframes ch-classic-land {
  0% { opacity: 0; transform: translateY(-5px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes ch-capture-flash {
  0% { opacity: 0.35; transform: scale(0.88); }
  100% { opacity: 0; transform: scale(1.05); }
}
.ch-board.ch-anim-arcade .ch-sq.last-to .ch-piece { animation: none; }
.ch-board.ch-anim-classic .ch-sq.last-to .ch-piece { animation: none; }
.ch-board.ch-anim-minimal .ch-sq.last-to .ch-piece { animation: none; }
.ch-sq.last-to.capture::after { content: ''; position: absolute; z-index: 1; width: 80%; height: 80%; border: 2px solid rgba(236,54,91,0.58); border-radius: 50%; pointer-events: none; animation: ch-capture-flash 180ms ease-out both; }

/* Post-game local coach / review panel. */
.ch-bot-meta-desc{font-size:11px;color:rgba(255,255,255,0.62);line-height:1.3;padding:0 2px}
.ch-review-overlay{position:fixed;inset:0;z-index:100;pointer-events:auto;display:flex;align-items:center;justify-content:center;padding:14px;overflow:hidden;background:rgba(7,6,12,0.8);backdrop-filter:blur(6px)}
.ch-review-overlay[hidden]{display:none}
.ch-review-card{width:min(920px,calc(100vw - 28px));max-height:100%;display:flex;flex-direction:column;overflow:hidden;padding:0;color:#fff;background:rgba(19,17,28,0.99);border:1px solid color-mix(in srgb,var(--accent) 50%,transparent);border-radius:13px;box-shadow:0 18px 55px rgba(0,0,0,0.72)}
.ch-review-head{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:13px 16px;background:rgba(19,17,28,0.99);border-bottom:1px solid rgba(255,255,255,0.08);z-index:12}
.ch-review-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:12px 16px 16px;display:flex;flex-direction:column;gap:10px}
.ch-review-card .ch-review-scroll>*{flex-shrink:0}
.ch-review-scroll::-webkit-scrollbar{width:7px}.ch-review-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.2);border-radius:4px}
.ch-review-modes{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.ch-review-close{appearance:none;cursor:pointer;padding:6px 12px;border:1px solid rgba(255,105,172,0.75);border-radius:7px;background:#302333;color:#fff;font:inherit;font-size:12px;font-weight:800}
.ch-review-close:hover,.ch-review-close:focus-visible{background:#63344f;outline:2px solid #ff69ac}
.ch-review-title{font-size:19px;font-weight:850;letter-spacing:.02em}
.ch-review-subtitle{margin-top:2px;font-size:11px;color:rgba(255,255,255,0.5)}
.ch-review-accuracy{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ch-review-player{display:flex;align-items:center;justify-content:space-between;padding:8px 11px;border-radius:8px;background:rgba(255,255,255,0.06);font-size:12px;font-weight:700;color:rgba(255,255,255,0.8)}
.ch-rp-sub{font-size:10px;font-weight:500;color:rgba(255,255,255,0.48);margin-top:1px;font-variant-numeric:tabular-nums}
.ch-review-player strong{font-size:20px;color:#fff;font-variant-numeric:tabular-nums}
.ch-review-player.white strong{color:#f7f4e8}.ch-review-player.black strong{color:#ff7ec1}
.ch-review-stage{display:grid;grid-template-columns:28px minmax(280px,1.12fr) minmax(250px,.82fr);gap:11px;align-items:start;min-height:0}
.ch-review-evalbar{position:relative;align-self:stretch;min-height:320px;overflow:hidden;border-radius:5px;background:#f2f2ef;border:1px solid rgba(0,0,0,0.55)}
.ch-review-eval-black{position:absolute;inset:0 0 auto;background:#24232a;transition:height .2s ease}
.ch-review-eval-text{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;writing-mode:vertical-rl;transform:rotate(180deg);font:800 9px ui-monospace,Consolas,monospace;color:#ff7ec1;mix-blend-mode:difference}
.ch-review-board{position:relative;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);aspect-ratio:1;width:100%;max-width:500px;justify-self:center;border:2px solid rgba(0,0,0,0.55);box-shadow:0 8px 22px rgba(0,0,0,0.45);overflow:hidden}
.ch-review-sq{position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ch-review-sq.light{background:var(--ch-light,#eeeed2)}.ch-review-sq.dark{background:var(--ch-dark,#769656)}
.ch-review-sq.last-move{box-shadow:inset 0 0 0 2px rgba(236,54,91,0.95);background-image:linear-gradient(rgba(236,54,91,0.14),rgba(236,54,91,0.14))}
.ch-review-sq.selected{box-shadow:inset 0 0 0 3px #ff3e9e}
.ch-review-sq.legal-target{background-image:radial-gradient(circle,rgba(255,62,158,0.72) 0 10%,transparent 11%)}
.ch-review-sq.legal-target:has(.ch-review-piece){background-image:none}
.ch-review-sq.legal-target:has(.ch-review-piece)::after{content:'';position:absolute;inset:5%;border:3px solid rgba(255,62,158,0.8);border-radius:50%;pointer-events:none}
.ch-review-piece{width:87%;height:87%;display:flex;align-items:center;justify-content:center}.ch-review-piece .ch-piece-svg{width:100%;height:100%}
.ch-review-arrow{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none}
.ch-review-grade{position:absolute;top:2px;right:2px;z-index:5;min-width:17px;height:17px;padding:0 3px;display:flex;align-items:center;justify-content:center;border-radius:999px;font-size:9px;font-weight:900;line-height:1;box-shadow:0 1px 4px rgba(0,0,0,0.5)}
.ch-review-grade.brilliant,.ch-review-label.brilliant,.ch-review-live-grade.brilliant,.ch-rb-tag.brilliant{color:#0b2622;background:#2dd4bf}
.ch-review-grade.great,.ch-review-label.great,.ch-review-live-grade.great,.ch-rb-tag.great{color:#0c2238;background:#60a5fa}
.ch-review-grade.best,.ch-review-label.best,.ch-review-live-grade.best,.ch-rb-tag.best,.ch-review-grade.excellent,.ch-review-label.excellent,.ch-review-live-grade.excellent,.ch-rb-tag.excellent{color:#16301e;background:#96e072}
.ch-review-grade.good,.ch-review-label.good,.ch-review-live-grade.good,.ch-rb-tag.good{color:#eff7d2;background:#628f49}
.ch-review-grade.book,.ch-review-label.book,.ch-review-live-grade.book,.ch-rb-tag.book{color:#362712;background:#d6b98c}
.ch-review-grade.forced,.ch-review-label.forced,.ch-review-live-grade.forced{color:#e2e8f0;background:#475569}
.ch-review-grade.inaccuracy,.ch-review-label.inaccuracy,.ch-review-live-grade.inaccuracy,.ch-rb-tag.inaccuracy{color:#2f2510;background:#ffd166}
.ch-review-grade.mistake,.ch-review-label.mistake,.ch-review-live-grade.mistake,.ch-rb-tag.mistake{color:#351f0c;background:#f59e0b}
.ch-review-grade.miss,.ch-review-label.miss,.ch-review-live-grade.miss,.ch-rb-tag.miss{color:#fff;background:#fb7185}
.ch-review-grade.blunder,.ch-review-label.blunder,.ch-review-live-grade.blunder,.ch-rb-tag.blunder{color:#fff;background:#ef476f}
.ch-review-coord{position:absolute;z-index:1;font-size:7px;font-weight:800;line-height:1;pointer-events:none}
.ch-review-coord.rank{top:2px;left:2px}.ch-review-coord.file{right:2px;bottom:1px}
.ch-review-sq.light .ch-review-coord{color:var(--ch-coord-l,#769656)}.ch-review-sq.dark .ch-review-coord{color:var(--ch-coord-d,#eeeed2)}
.ch-review-side{min-width:0;display:flex;flex-direction:column;gap:8px}
.ch-review-side-title{font-size:10px;font-weight:800;color:rgba(255,255,255,0.52);text-transform:uppercase;letter-spacing:.08em}
.ch-review-graph{position:relative;display:flex;align-items:center;gap:2px;height:96px;min-height:96px;padding:0 5px;overflow:hidden;border-radius:7px;background:linear-gradient(#24232a 0 49.5%,#f2f2ef 49.5% 50.5%,#f2f2ef 50.5%);border:1px solid rgba(255,255,255,0.12)}
.ch-review-graph-zero{position:absolute;left:0;right:0;top:50%;border-top:1px solid rgba(0,0,0,0.35);pointer-events:none}
.ch-review-graph-bar{all:unset;display:block;position:relative;flex:1;min-width:3px;max-width:11px;min-height:4px;z-index:1;border-radius:2px;cursor:pointer;opacity:.88;transition:opacity .12s,filter .12s}
.ch-review-graph-bar:hover,.ch-review-graph-bar.active{opacity:1;filter:brightness(1.15);outline:1px solid var(--accent)}
.ch-review-graph-bar.white{background:#f3f0e2}.ch-review-graph-bar.black{background:#ff5b91}
.ch-review-coach,.ch-review-loading{min-height:56px;padding:10px 11px;border-radius:8px;background:color-mix(in srgb,var(--accent) 13%,transparent);border:1px solid color-mix(in srgb,var(--accent) 28%,transparent)}
.ch-review-coach-title{font-size:11px;font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:.06em}
.ch-review-coach-text{margin-top:5px;font-size:12px;line-height:1.4;color:rgba(255,255,255,0.85)}
.ch-review-live-grade{display:inline-flex;margin-top:5px;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:900}
.ch-review-pv{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:7px}
.ch-review-pv-lbl{font-size:10px;font-weight:700;color:rgba(255,255,255,0.58);margin-right:2px}
.ch-review-pv-btn{all:unset;cursor:pointer;padding:2px 6px;border-radius:4px;font-size:10.5px;font-weight:700;background:rgba(255,255,255,0.09);color:#e8e6df}
.ch-review-pv-btn:hover,.ch-review-pv-btn.active{background:#4ade80;color:#102418}
.ch-review-coach-btns{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.ch-review-loading{display:flex;align-items:center;gap:10px;color:rgba(255,255,255,0.75);font-size:12px}
.ch-review-pbar{margin-top:6px;height:5px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden}
.ch-review-pbar-fill{height:100%;background:var(--accent);transition:width .12s linear}
.ch-review-spinner{width:14px;height:14px;flex-shrink:0;border:2px solid rgba(255,255,255,0.22);border-top-color:var(--accent);border-radius:50%;animation:ch-review-spin .8s linear infinite}
@keyframes ch-review-spin{to{transform:rotate(360deg)}}
.ch-review-breakdown{display:flex;flex-direction:column;gap:3px;padding:8px 9px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08)}
.ch-rb-row{display:grid;grid-template-columns:28px 1fr 28px;align-items:center;gap:6px;font-size:10.5px}
.ch-rb-num{text-align:center;font-weight:800;font-variant-numeric:tabular-nums;color:rgba(255,255,255,0.85)}
.ch-rb-tag{text-align:center;padding:2px 6px;border-radius:999px;font-size:9.5px;font-weight:800}
.ch-review-list{min-height:0;max-height:210px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;padding-right:3px}
.ch-review-list::-webkit-scrollbar{width:6px}.ch-review-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.2);border-radius:4px}
.ch-review-nav{display:flex;align-items:center;justify-content:center;gap:6px}
.ch-review-nav-btn{min-width:38px;padding:5px 10px !important;font-size:14px !important}
.ch-review-nav-label{min-width:112px;text-align:center;font-size:11px;font-weight:800;color:rgba(255,255,255,0.6)}
.ch-review-move{all:unset;box-sizing:border-box;display:grid;grid-template-columns:42px minmax(54px,1fr) auto 46px;align-items:center;gap:7px;width:100%;padding:6px 8px;border-radius:6px;cursor:pointer;background:rgba(255,255,255,0.045);color:rgba(255,255,255,0.8);font-size:11px}
.ch-review-move:hover,.ch-review-move.selected{background:color-mix(in srgb,var(--accent) 24%,transparent);color:#fff}
.ch-review-num{color:rgba(255,255,255,0.4);font-variant-numeric:tabular-nums}.ch-review-san{font-weight:800}
.ch-review-label{justify-self:start;padding:2px 7px;border-radius:999px;font-size:9.5px;font-weight:800}
.ch-review-acc{justify-self:end;color:rgba(255,255,255,0.56);font-variant-numeric:tabular-nums}
@media(max-width:720px){.ch-review-overlay{padding:8px}.ch-review-card{width:calc(100vw - 16px);max-height:calc(100vh - 16px);padding:11px}.ch-review-stage{grid-template-columns:20px minmax(180px,1fr)}.ch-review-evalbar{min-height:220px}.ch-review-side{grid-column:1/-1}}
.ch-invite { position: fixed; top: 18px; right: 18px; z-index: 25; width: 270px; padding: 12px 14px; border-radius: 8px; background: #262522; border: 2px solid var(--accent); box-shadow: 0 14px 36px rgba(0,0,0,0.75); color: #fff; pointer-events: auto; animation: panel-in 0.22s ease; }
.ch-inv-head { display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: var(--accent); margin-bottom: 5px; }
.ch-inv-tc { color: rgba(255,255,255,0.65); }
.ch-inv-msg { font-size: 13px; margin-bottom: 10px; line-height: 1.35; }
.ch-inv-actions { display: flex; gap: 8px; }
.ch-inv-actions .btn { flex: 1; padding: 6px 10px; font-size: 12px; }

/* Post-Game Map Timelapse & Weapon Breakdown */
.mr-pill { position: fixed; right: 18px; bottom: 18px; z-index: 45; pointer-events: auto; display: flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 999px; background: rgba(16, 16, 22, 0.94); border: 1px solid color-mix(in srgb, var(--accent) 65%, transparent); color: #fff; font: 700 12px system-ui, -apple-system, sans-serif; box-shadow: 0 12px 32px rgba(0,0,0,0.62); cursor: pointer; backdrop-filter: blur(8px); transition: transform .15s ease, border-color .15s ease; }
.mr-pill:hover { transform: translateY(-2px); border-color: var(--accent); }
.mr-pill[hidden] { display: none; }
.mr-stats { margin-bottom: 10px; }
.mr-stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-bottom: 6px; }
.mr-stat { padding: 8px 4px; border-radius: 8px; background: rgba(255,255,255,0.05); text-align: center; }
.mr-stat-value { font-size: 16px; font-weight: 700; color: var(--accent); }
.mr-stat-label { font-size: 10px; opacity: 0.65; }
.whats-new { position: fixed; right: 18px; bottom: 18px; z-index: 46; pointer-events: auto; width: 300px; box-sizing: border-box; padding: 14px 16px; border-radius: 12px; background: rgba(16, 16, 22, 0.96); border: 1px solid color-mix(in srgb, var(--accent) 65%, transparent); color: #fff; font: 12px system-ui, -apple-system, sans-serif; box-shadow: 0 12px 32px rgba(0,0,0,0.62); }
.whats-new-title { font-weight: 700; font-size: 14px; color: var(--accent); }
.whats-new ul { margin: 8px 0 12px; padding-left: 18px; line-height: 1.5; }
.whats-new-actions { display: flex; justify-content: flex-end; gap: 8px; }
.mr-pill-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 8px var(--accent); }
.mr-pill-x { all: unset; margin-left: 4px; padding: 0 4px; opacity: 0.6; font-size: 13px; cursor: pointer; }
.mr-pill-x:hover { opacity: 1; }
.mr-overlay { position: fixed; inset: 0; z-index: 105; pointer-events: auto; display: flex; align-items: center; justify-content: center; padding: 14px; background: rgba(7,6,12,0.82); backdrop-filter: blur(6px); }
.mr-overlay[hidden] { display: none; }
.mr-card { width: min(960px, calc(100vw - 28px)); max-height: calc(100vh - 28px); display: flex; flex-direction: column; overflow: hidden; border-radius: 13px; background: rgba(19, 17, 28, 0.99); border: 1px solid color-mix(in srgb, var(--accent) 50%, transparent); box-shadow: 0 20px 60px rgba(0,0,0,0.78); color: #fff; }
.mr-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 13px 16px; border-bottom: 1px solid rgba(255,255,255,0.08); flex-wrap: wrap; }
.mr-title { font-size: 17px; font-weight: 800; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mr-mode-badge { font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 24%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent); color: #fff; text-transform: uppercase; letter-spacing: 0.05em; }
.mr-sub { font-size: 11px; color: rgba(255,255,255,0.52); margin-top: 2px; }
.mr-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 12px; }
.mr-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
.mr-kpi { padding: 9px 11px; border-radius: 9px; background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.08); }
.mr-kpi-lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.52); }
.mr-kpi-val { font-size: 18px; font-weight: 800; margin-top: 2px; font-variant-numeric: tabular-nums; }
.mr-grid { display: grid; grid-template-columns: minmax(290px, 1.08fr) minmax(260px, 0.92fr); gap: 14px; align-items: start; }
@media (max-width: 780px) { .mr-grid { grid-template-columns: 1fr; } }
.mr-box { padding: 11px 12px; border-radius: 10px; background: rgba(255,255,255,0.035); border: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 9px; }
.mr-box-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.07em; color: rgba(255,255,255,0.65); display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.mr-canvas-wrap { position: relative; width: 100%; aspect-ratio: 1; border-radius: 8px; overflow: hidden; border: 1px solid rgba(255,255,255,0.12); background: #0e1726; }
.mr-canvas { width: 100%; height: 100%; display: block; }
.mr-ctrls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mr-scrub { flex: 1 1 100%; accent-color: var(--accent); cursor: pointer; }
.mr-wlist { display: flex; flex-direction: column; gap: 7px; }
.mr-wrow { padding: 8px 10px; border-radius: 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); }
.mr-wtop { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 700; }
.mr-wname { display: flex; align-items: center; gap: 7px; }
.mr-wdot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
.mr-wmeta { font-size: 11px; color: rgba(255,255,255,0.64); font-variant-numeric: tabular-nums; margin-top: 3px; display: flex; gap: 10px; flex-wrap: wrap; }
.mr-wbar { height: 5px; border-radius: 999px; background: rgba(255,255,255,0.09); overflow: hidden; margin-top: 6px; }
.mr-wbar-fill { height: 100%; border-radius: 999px; }
.mr-scrub-wrap { position: relative; flex: 1 1 100%; }
.mr-scrub-wrap .mr-scrub { width: 100%; margin: 0; position: relative; }
.mr-ticks { position: absolute; left: 0; right: 0; top: 0; bottom: 0; pointer-events: none; }
.mr-ticks i { position: absolute; top: 2px; bottom: 2px; width: 3px; margin-left: -1px; border-radius: 2px; background: #ef4444; box-shadow: 0 0 4px rgba(239,68,68,.8); }
.mr-sel { background: rgba(255,255,255,0.08); color: #fff; border: 1px solid rgba(255,255,255,0.18); border-radius: 7px; padding: 4px 6px; font-size: 12px; }
.mr-chip { font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 999px; text-transform: none; letter-spacing: 0; }
.mr-chip.ok { background: rgba(56,217,138,.18); color: #38d98a; }
.mr-chip.warn { background: rgba(245,185,66,.18); color: #f5b942; }
.mr-events { display: flex; flex-direction: column; gap: 3px; max-height: 220px; overflow-y: auto; }
.mr-ev { display: flex; gap: 10px; align-items: center; text-align: left; padding: 5px 8px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.07); background: rgba(255,255,255,0.04); color: #fff; font-size: 12px; cursor: pointer; }
.mr-ev:hover { background: rgba(255,255,255,0.1); }
.mr-ev-t { font-variant-numeric: tabular-nums; color: rgba(255,255,255,0.55); min-width: 40px; }
.mr-canvas-wrap:fullscreen { display: flex; align-items: center; justify-content: center; background: #000; border-radius: 0; border: 0; aspect-ratio: auto; }
.mr-canvas-wrap:fullscreen .mr-canvas { width: min(100vw, 100vh); height: min(100vw, 100vh); }
.mr-hist-list { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; }
.mr-hist-item { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border-radius: 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); }
.mr-hist-info { min-width: 0; }
.mr-hist-title { font-size: 12.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mr-hist-sub { font-size: 11px; color: rgba(255,255,255,0.58); margin-top: 2px; }
.mr-live-strip { font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.85); padding: 5px 8px; border-radius: 7px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09); font-variant-numeric: tabular-nums; }
.mr-feed-ctrls { display: flex; gap: 5px; flex-wrap: wrap; }
.mr-ev.future { opacity: 0.42; }
.mr-ev.now { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 20%, transparent); }
:host(.cinema) .live-feed { opacity: 0 !important; pointer-events: none !important; }
.live-feed { width: 285px; padding: 8px 10px; display: flex; flex-direction: column; gap: 5px; }
.lf-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: var(--accent); }
.lf-meta { color: rgba(255,255,255,0.72); font-weight: 700; letter-spacing: 0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lf-rows { display: flex; flex-direction: column; gap: 3px; }
.lf-row { display: flex; gap: 6px; font-size: 11px; line-height: 1.3; padding: 3px 6px; border-radius: 4px; background: rgba(255,255,255,0.04); }
.lf-row.combat { border-left: 2px solid #ff6b6b; }
.lf-row.zone { border-left: 2px solid #ffd166; }
.lf-row.move { border-left: 2px solid var(--accent); }
.lf-t { color: rgba(255,255,255,0.45); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.lf-msg { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lf-empty { font-size: 11px; color: rgba(255,255,255,0.48); }
`;


  let root, shadow;
  let rebinding = false;
  let activeTab = 'hud';

