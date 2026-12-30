// ==UserScript==
// @name         Danonane Visualizer Helper
// @namespace    https://survev.io/
// @version      1.0.0
// @description  Optional: lets the Danonane Client music visualizer follow the real song, without sharing your tab.
// @author       Dzidekus
// @updateURL    https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Visualizer-Helper.user.js
// @downloadURL  https://raw.githubusercontent.com/dzidekus/Danonane-client/main/Danonane-Visualizer-Helper.user.js
// @match        https://www.youtube.com/embed/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

// Runs inside the music player that the client puts on survev.io. While the client is drawing
// its visualizer, this measures how loud the song is and passes only those numbers back.
(function () {
  'use strict';
  if (window.parent === window) return; // only ever inside an embedded player

  const SURVEV = /^https:\/\/([a-z0-9-]+\.)*survev\.io$/;
  let origin = '';
  let until = 0;
  let timer = 0;
  let ctx = null;
  let analyser = null;
  let source = null;
  let track = null;
  let songUrl = '';
  let freq = null;
  let wave = null;

  function stop() {
    clearInterval(timer);
    timer = 0;
    track = null;
    source = null;
    analyser = null;
    ctx?.close().catch(() => {});
    ctx = null;
  }

  // Listens to a copy of the video's sound, so playback itself is never touched.
  function connect(video) {
    if (!ctx) {
      ctx = new AudioContext();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.55;
      freq = new Uint8Array(analyser.frequencyBinCount);
      wave = new Uint8Array(analyser.fftSize);
    }
    if (track && track.readyState === 'live' && songUrl === video.currentSrc) return true;
    const audio = video.captureStream().getAudioTracks()[0];
    if (!audio) return false;
    source?.disconnect();
    source = ctx.createMediaStreamSource(new MediaStream([audio]));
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

  function tick() {
    if (Date.now() > until) return stop(); // the visualizer is no longer on screen
    const video = document.querySelector('video');
    if (!video || video.paused || typeof video.captureStream !== 'function') return;
    try {
      if (!connect(video)) return;
    } catch (_) {
      return;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    analyser.getByteFrequencyData(freq);
    analyser.getByteTimeDomainData(wave);
    window.parent.postMessage({
      danonane: 'levels',
      // 48 steps from low notes to high ones, for the bars.
      bands: Array.from({ length: 48 }, (_, i) => level(40 * Math.pow(200, i / 50), 40 * Math.pow(200, (i + 2.4) / 50))),
      wave: Array.from({ length: 73 }, (_, i) => Math.abs(wave[Math.floor((i / 72) * (wave.length - 1))] - 128) / 128),
      bass: level(30, 160),
      mid: level(300, 2000),
      high: level(2500, 9000),
    }, origin);
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || !SURVEV.test(e.origin) || e.data?.danonane !== 'listen') return;
    origin = e.origin;
    until = Date.now() + 2500;
    if (!timer) timer = setInterval(tick, 33);
  });
})();
