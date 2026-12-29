'use strict';

// Joins the files in src/ (in name order) into the userscript that people install.
// Run it after every change:  node build.js

const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, 'src');
const OUTPUT = path.join(__dirname, 'Danonane-Client-latest.user.js');

function build() {
  const names = fs.readdirSync(SRC).filter((name) => name.endsWith('.js')).sort();
  return Buffer.concat(names.map((name) => fs.readFileSync(path.join(SRC, name))));
}

// The website's live demo runs a copy of the same file.
const DEMO = path.join(__dirname, 'docs', 'demo', 'client.js');

// The website's "What's new" list is the newest three entries of CHANGELOG.md.
const NEWS = path.join(__dirname, 'docs', 'news.js');

function news() {
  const text = fs.readFileSync(path.join(__dirname, 'CHANGELOG.md'), 'utf8').replace(/\r/g, '');
  const entries = text.split(/^## /m).slice(1, 4).map((block) => {
    const [version, ...lines] = block.split('\n');
    const items = lines.filter((line) => line.startsWith('- ')).map((line) => line.slice(2).replace(/[*`]/g, ''));
    return { version, items };
  });
  return `window.NEWS = ${JSON.stringify(entries, null, 2)};\n`;
}

module.exports = { build, OUTPUT, DEMO, news, NEWS };

if (require.main === module) {
  fs.writeFileSync(OUTPUT, build());
  fs.writeFileSync(DEMO, build());
  fs.writeFileSync(NEWS, news());
  console.log('Built', path.basename(OUTPUT));
}
