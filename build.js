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

module.exports = { build, OUTPUT };

if (require.main === module) {
  fs.writeFileSync(OUTPUT, build());
  console.log('Built', path.basename(OUTPUT));
}
