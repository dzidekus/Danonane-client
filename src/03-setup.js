// === DANONANE_MAP_ENGINE_END ===


(function () {
  'use strict';
  if (window.__pinklineLoaded) return;
  window.__pinklineLoaded = true;

  const VERSION = '2.9.11';
  const STORE_KEY = 'pinkline.settings.v6';
  const FINDGAME_CACHE_KEY = 'pinkline.findgame.v2cache';
  const REPLAY_BOOKMARK_CODE = 'KeyH';
  const REPLAY_CINEMA_CODE = 'KeyJ';
  const NativeWS = window.WebSocket;
  const NativeFetch = window.fetch;

