// Writes www/version.js with a build number (the count of git commits), so a
// copy of the game that is already open can tell when a newer one is live.
// Run before every deploy: `npm run deploy` does it for you.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const build = parseInt(execSync('git rev-list --count HEAD', { cwd: path.join(__dirname, '..') }).toString().trim(), 10) + 1;
fs.writeFileSync(path.join(__dirname, '..', 'www', 'version.js'),
  '/* Written by scripts/stamp-version.js. Do not edit by hand. */\nwindow.JELLY_VERSION = ' + build + ';\n');
console.log('Build ' + build);
