'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = (name) => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

const CLIENT = 'Danonane-Client-latest.user.js';
const LOADER = 'Danonane-Client-8-Loader.user.js';
const client = read(CLIENT);
const loader = read(LOADER);

const meta = (source, key) => new RegExp(`^// @${key}\\s+(.+?)\\s*$`, 'm').exec(source)?.[1];

for (const [name, source] of [[CLIENT, client], [LOADER, loader]]) {
  test(`${name} has no syntax errors`, () => {
    new vm.Script(source, { filename: name });
  });

  test(`${name} has a complete userscript header`, () => {
    assert.match(source, /^\/\/ ==UserScript==/);
    assert.match(source, /^\/\/ ==\/UserScript==/m);
    for (const key of ['name', 'namespace', 'version', 'description', 'match']) {
      assert.ok(meta(source, key), `missing @${key}`);
    }
    assert.match(meta(source, 'version'), /^\d+\.\d+\.\d+$/);
  });
}

test('client version is the same everywhere', () => {
  const header = meta(client, 'version');
  assert.equal(/const VERSION = '([\d.]+)'/.exec(client)?.[1], header, 'const VERSION');
  assert.equal(/^## (\d+\.\d+\.\d+)/m.exec(read('CHANGELOG.md'))?.[1], header, 'top of CHANGELOG.md');
  assert.equal(/badge\/version-(\d+\.\d+\.\d+)/.exec(read('README.md'))?.[1], header, 'README.md');
});

test('loader version matches the README', () => {
  assert.equal(/badge\/loader-(\d+\.\d+\.\d+)/.exec(read('README.md'))?.[1], meta(loader, 'version'));
});

test('update check can find the version in the first 2 KB', () => {
  const head = Buffer.from(client, 'utf8').subarray(0, 2048).toString('utf8');
  assert.equal(/@version\s+([\d.]+)/.exec(head)?.[1], meta(client, 'version'));
});

// Runs the real loader with a fake download, without touching the network.
function runLoader(response) {
  const evaluated = [];
  const errors = [];
  let requested;
  vm.runInNewContext(loader, {
    window: {},
    console: { info() {}, error: (...args) => errors.push(args.join(' ')) },
    unsafeWindow: { eval: (code) => evaluated.push(code) },
    GM_xmlhttpRequest(options) {
      requested = options.url;
      options.onload(response);
    },
  });
  return { evaluated, errors, requested };
}

test('loader accepts and runs the current client', () => {
  const result = runLoader({ status: 200, responseText: client });
  assert.deepEqual(result.errors, []);
  assert.equal(result.evaluated.length, 1);
  assert.ok(result.evaluated[0].startsWith(client));
  assert.ok(result.requested.includes(CLIENT));
});

test('loader refuses a failed download or an unrelated file', () => {
  assert.equal(runLoader({ status: 404, responseText: client }).evaluated.length, 0);
  assert.equal(runLoader({ status: 200, responseText: '<html></html>' }).evaluated.length, 0);
});

test('inside the music player the loader only listens, and downloads nothing', () => {
  const listeners = [];
  const top = {};
  vm.runInNewContext(loader, {
    location: { hostname: 'www.youtube.com' },
    window: { top, self: {} },
    unsafeWindow: { addEventListener: (type) => listeners.push(type) },
    GM_xmlhttpRequest: () => assert.fail('nothing should be downloaded in the player'),
  });
  assert.deepEqual(listeners, ['message']);
});

test('the loader answers each request at once, without waiting for a timer', () => {
  const posts = [];
  let onMessage;
  class Analyser {
    fftSize = 2048;
    frequencyBinCount = 1024;
    getByteFrequencyData(a) { a.fill(128); }
    getByteTimeDomainData(a) { a.fill(128); }
  }
  class AudioContext {
    sampleRate = 48000;
    state = 'running';
    createAnalyser() { return new Analyser(); }
    createMediaStreamSource() { return { connect() {}, disconnect() {} }; }
    close() { return Promise.resolve(); }
  }
  const top = {};
  const video = { paused: false, currentSrc: 'song', captureStream: () => ({ getAudioTracks: () => [{ readyState: 'live' }] }) };
  const parent = { postMessage: (data, origin) => posts.push({ data, origin }) };
  vm.runInNewContext(loader, {
    location: { hostname: 'www.youtube.com' },
    window: { top, self: {} },
    document: { querySelector: () => video },
    // Timers never fire, like in a player the browser has slowed down.
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    unsafeWindow: {
      parent,
      AudioContext,
      Uint8Array,
      MediaStream: class {},
      addEventListener: (type, fn) => { onMessage = fn; },
    },
  });
  const listen = { source: parent, origin: 'https://survev.io', data: { danonane: 'listen' } };
  onMessage(listen);
  onMessage(listen);
  assert.equal(posts.length, 2);
  assert.equal(posts[0].origin, 'https://survev.io');
  assert.equal(posts[0].data.live, true);
  assert.equal(posts[0].data.bands.length, 48);
  onMessage({ ...listen, origin: 'https://example.com' });
  assert.equal(posts.length, 2);
});

test('the userscript matches src/ (run "node build.js" after editing)', () => {
  const { build, OUTPUT, DEMO } = require('../build.js');
  assert.ok(build().equals(fs.readFileSync(OUTPUT)), 'Danonane-Client-latest.user.js is out of date');
  assert.ok(build().equals(fs.readFileSync(DEMO)), 'docs/demo/client.js is out of date');
});

test('the website news matches CHANGELOG.md (run "node build.js" after editing)', () => {
  const { news, NEWS } = require('../build.js');
  assert.equal(fs.readFileSync(NEWS, 'utf8').replace(/\r/g, ''), news());
});

test('Valorant crosshair codes fill in the game defaults', () => {
  const sandbox = { S: {}, clamp: (v, a, b) => Math.min(b, Math.max(a, v)), atob, btoa };
  vm.runInNewContext(read('src/14-crosshairs.js') + ';this.parse = parseCrosshairCode; this.box = crosshairBox; this.svg = crosshairSVG;', sandbox);
  const { parse, box, svg } = sandbox;

  const defaults = parse('0');
  assert.deepEqual([defaults.innerLength, defaults.innerOffset, defaults.outerEnabled, defaults.outerOffset], [6, 3, true, 10]);

  const dot = parse('0;P;c;5;o;1;d;1;z;3;f;0;0b;0;1b;0');
  assert.deepEqual([dot.color, dot.dot, dot.dotSize, dot.innerEnabled, dot.outerEnabled], ['#00ffff', true, 3, false, false]);
  assert.equal((svg(dot).match(/fill="#00ffff"/g) || []).length, 1);

  const custom = parse('0;s;1;P;c;8;u;FF69B4FF;h;0;0l;0;0v;3;0g;1;0o;1;1b;0;A;c;1');
  assert.deepEqual([custom.color, custom.outline, custom.innerLength, custom.innerVerticalLength], ['#FF69B4', false, 0, 3]);

  assert.equal(box(custom) % 2, 0);
  assert.equal(parse('hello'), null);
  assert.equal(parse('0;P;c'), null);
});
