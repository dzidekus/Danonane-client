// ==UserScript==
// @name         Danonane Client 8 Loader
// @namespace    https://survev.io/
// @version      3.0.0
// @description  Downloads the latest Danonane Client 8 automatically.
// @updateURL    https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Client-8-Loader.user.js
// @downloadURL  https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Client-8-Loader.user.js
// @match        *://survev.io/*
// @match        *://*.survev.io/*
// @run-at       document-start
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// ==/UserScript==

(function () {
  'use strict';

  if (window.__danonaneLoaderRunning) return;
  window.__danonaneLoaderRunning = true;

  const clientUrl = 'https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Client-latest.user.js';

  GM_xmlhttpRequest({
    method: 'GET',
    url: `${clientUrl}?cacheBust=${Date.now()}`,
    timeout: 15000,
    onload(response) {
      if (response.status < 200 || response.status >= 300) {
        console.error('[Danonane Loader] Client download failed:', response.status);
        return;
      }

      const source = response.responseText;
      if (!/DANONANE Client/i.test(source) || !/__pinklineLoaded/.test(source)) {
        console.error('[Danonane Loader] Downloaded file was not recognized as Danonane Client.');
        return;
      }

      try {
        // The client must run in the game's page context because it hooks
        // the page's WebSocket/fetch APIs and DOM.
        unsafeWindow.eval(`${source}\n//# sourceURL=danonane-client-latest.user.js`);
        console.info('[Danonane Loader] Latest client loaded.');
      } catch (error) {
        console.error('[Danonane Loader] Client execution failed:', error);
      }
    },
    onerror(error) {
      console.error('[Danonane Loader] Network error while downloading client:', error);
    },
    ontimeout() {
      console.error('[Danonane Loader] Client download timed out.');
    }
  });
})();
