// ==UserScript==
// @name         Danonane Client DEV Loader
// @namespace    https://survev.io/
// @version      3.3.0
// @description  Test version of Danonane Client, from the dev branch. Switch the normal loader off while using it.
// @updateURL    https://raw.githubusercontent.com/dzidekus/Danonane-client/dev/Danonane-Client-Dev-Loader.user.js
// @downloadURL  https://raw.githubusercontent.com/dzidekus/Danonane-client/dev/Danonane-Client-Dev-Loader.user.js
// @match        *://survev.io/*
// @match        *://*.survev.io/*
// @match        https://www.youtube.com/embed/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// ==/UserScript==

(function () {
  'use strict';

  // Inside the music player that the client puts on survev.io: only measure the song's loudness.
  if (typeof location !== 'undefined' && location.hostname === 'www.youtube.com') {
    if (window.top !== window.self) listenToSong(unsafeWindow);
    return;
  }
  if (window.top !== window.self) return; // the client itself never runs in frames

  if (window.__danonaneLoaderRunning) return;
  window.__danonaneLoaderRunning = true;

  const clientUrl = 'https://raw.githubusercontent.com/dzidekus/Danonane-client/dev/Danonane-Client-latest.user.js';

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
        unsafeWindow.DANONANE_DEV = true;
        unsafeWindow.DANONANE_ASSETS = 'https://cdn.jsdelivr.net/gh/dzidekus/Danonane-client@dev/docs/assets/';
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

  // While the client draws its visualizer it asks for the song's levels about 30 times a second, and
  // each request is answered straight away. No timer drives this: browsers slow timers down to once a
  // second in a player that is off screen. Only numbers are passed back, only to survev.io.
  function listenToSong(page) {
    const SURVEV = /^https:\/\/([a-z0-9-]+\.)*survev\.io$/;
    let idle = 0;
    let ctx = null;
    let analyser = null;
    let source = null;
    let track = null;
    let songUrl = '';
    let freq = null;
    let wave = null;

    function stop() {
      track = null;
      source = null;
      analyser = null;
      ctx?.close().catch(() => {});
      ctx = null;
    }

    // Listens to a copy of the video's sound, so playback itself is never touched.
    function connect(video) {
      if (!ctx) {
        ctx = new page.AudioContext();
        analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.55;
        freq = new page.Uint8Array(analyser.frequencyBinCount);
        wave = new page.Uint8Array(analyser.fftSize);
      }
      if (track && track.readyState === 'live' && songUrl === video.currentSrc) return true;
      const audio = video.captureStream().getAudioTracks()[0];
      if (!audio) return false;
      source?.disconnect();
      source = ctx.createMediaStreamSource(new page.MediaStream([audio]));
      source.connect(analyser);
      track = audio;
      songUrl = video.currentSrc;
      return true;
    }

    // Average loudness (0..1) between two frequencies.
    function level(from, to) {
      const perBin = ctx.sampleRate / analyser.fftSize;
      const a = Math.max(1, Math.floor(from / perBin));
      const b = Math.min(freq.length - 1, Math.max(a + 1, Math.ceil(to / perBin)));
      let sum = 0;
      for (let i = a; i < b; i++) sum += freq[i];
      return sum / (b - a) / 255;
    }

    // When there is nothing to measure, say why, so the client can show it.
    function cannot(why, origin) {
      page.parent.postMessage({ danonane: 'status', why }, origin);
    }

    function answer(origin) {
      const video = document.querySelector('video');
      if (!video) return cannot('the player has no video yet', origin);
      if (video.paused) return cannot('the video is paused', origin);
      if (typeof video.captureStream !== 'function') return cannot('this browser does not support it (try Chrome or Edge)', origin);
      try {
        if (!connect(video)) return cannot('the video has no sound track yet', origin);
      } catch (error) {
        return cannot(String(error?.message || error).slice(0, 100), origin);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      analyser.getByteFrequencyData(freq);
      analyser.getByteTimeDomainData(wave);
      page.parent.postMessage({
        danonane: 'levels',
        live: true, // one answer per request (loaders before 3.2.0 sent these from a timer)
        // 48 steps from low notes to high ones, for the bars.
        bands: Array.from({ length: 48 }, (_, i) => level(40 * Math.pow(200, i / 50), 40 * Math.pow(200, (i + 2.4) / 50))),
        wave: Array.from({ length: 73 }, (_, i) => Math.abs(wave[Math.floor((i / 72) * (wave.length - 1))] - 128) / 128),
        bass: level(30, 160),
        mid: level(300, 2000),
        high: level(2500, 9000),
      }, origin);
    }

    page.addEventListener('message', (e) => {
      if (e.source !== page.parent || !SURVEV.test(e.origin) || e.data?.danonane !== 'listen') return;
      clearTimeout(idle);
      idle = setTimeout(stop, 2500); // the visualizer is no longer on screen
      answer(e.origin);
    });
  }
})();
