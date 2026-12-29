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

test('the userscript matches src/ (run "node build.js" after editing)', () => {
  const { build, OUTPUT, DEMO } = require('../build.js');
  assert.ok(build().equals(fs.readFileSync(OUTPUT)), 'Danonane-Client-latest.user.js is out of date');
  assert.ok(build().equals(fs.readFileSync(DEMO)), 'docs/demo/client.js is out of date');
});

test('the website news matches CHANGELOG.md (run "node build.js" after editing)', () => {
  const { news, NEWS } = require('../build.js');
  assert.equal(fs.readFileSync(NEWS, 'utf8').replace(/\r/g, ''), news());
});
