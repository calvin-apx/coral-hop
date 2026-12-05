// Debug: draw every pet at every stage in test outfits and save a picture of it.
//   node scripts/wear-sheet.js out.png [outfits] [pets] [size]
// outfits: hat/eyes pairs, comma-separated, - for none (default "wizard/,/goggles,wizard/goggles":
// the tallest hat alone, the widest eyewear alone, both together). Uses the Chrome or
// Edge already on this computer, headless (set CHROME=path to pick one).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const out = path.resolve(process.argv[2] || 'wear-sheet.png');
const outfits = process.argv[3] || 'wizard/,/goggles,wizard/goggles', pets = process.argv[4] || '', size = +(process.argv[5] || 72);
const browser = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
if (!browser) throw new Error('No Chrome or Edge found: set CHROME=path');
const nOut = outfits.split(',').length, nPets = pets ? pets.split(',').length : 48;
const w = 16 + 110 + nOut * 4 * (size + 2) + (nOut - 1) * 12, h = 16 + 30 + nPets * (size + 2);
const url = 'file:///' + path.resolve(__dirname, 'wear-sheet.html').split(path.sep).join('/') + '?' + new URLSearchParams({ outfits, pets, size: String(size) });
execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--screenshot=' + out, '--window-size=' + w + ',' + h, url], { stdio: 'ignore' });
console.log('saved', out);
