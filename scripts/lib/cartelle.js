'use strict';

// Pagine in cartella (/il-fiore/, /maple-farm/...): ogni cartella del repo con
// un index.html versionato. Da git, cosi' export/ e le cartelle locali restano fuori.
const { execFileSync } = require('child_process');
const path = require('path');

module.exports = execFileSync('git', ['ls-files', '*/index.html'], { cwd: path.join(__dirname, '..', '..'), encoding: 'utf8' })
  .trim().split('\n').map((f) => path.posix.dirname(f));
