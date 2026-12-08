// Jelly Drift smoke test: `node tests/smoke.js`
//
// Needs nothing installed: it serves www/ itself, starts the Chrome or Edge
// already on this computer in headless mode, and drives the game over the
// DevTools protocol (Node 22+ has WebSocket built in). Firebase is blocked,
// so it never touches the live database: solo and bot fights run with
// computer rivals, and online play uses the ?net=local stand-in, with two
// copies of the game side by side in iframes on one page.
//
// It checks the main flows run without throwing; it is not a full test of
// the rules. Set CHROME=path\to\chrome.exe to pick the browser.
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..', 'www');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const TWO = '<!doctype html><body style="margin:0;display:flex">' +
  '<iframe id="A" src="/?net=local" style="width:375px;height:780px;border:0"></iframe>' +
  '<iframe id="B" src="/?net=local" style="width:375px;height:780px;border:0"></iframe></body>';

function serve() {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/__two.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(TWO); }
    const file = path.normalize(path.join(ROOT, p === '/' ? 'index.html' : p));
    if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

function findBrowser() {
  const c = [process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  const hit = c.find((p) => p && fs.existsSync(p));
  if (!hit) throw new Error('No Chrome or Edge found. Set CHROME to its path.');
  return hit;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jd-smoke-'));
  const proc = spawn(findBrowser(), ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir,
    '--no-first-run', '--no-default-browser-check', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--autoplay-policy=no-user-gesture-required', '--window-size=800,820', 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await sleep(100);
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
  const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  const page = list.find((t) => t.type === 'page');
  return { proc, dir, ws: page.webSocketDebuggerUrl };
}

function connect(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const waiting = new Map(), errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && waiting.has(m.id)) {
      const { ok, fail } = waiting.get(m.id); waiting.delete(m.id);
      m.error ? fail(new Error(m.error.message)) : ok(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errors.push((d.exception && d.exception.description) || d.text);
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push('console.error: ' + m.params.args.map((a) => a.value || a.description).join(' '));
    }
  };
  const send = (method, params = {}) => new Promise((ok, fail) => { waiting.set(++id, { ok, fail }); ws.send(JSON.stringify({ id, method, params })); });
  // Evaluate an async function body in the page and return its JSON result.
  async function run(body) {
    const r = await send('Runtime.evaluate', { expression: '(async () => {' + body + '})()', awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    return r.result.value;
  }
  return new Promise((ok) => { ws.onopen = () => ok({ send, run, errors, close: () => ws.close() }); });
}

// Helpers injected into every page: wait for a condition, and an autopilot that steers through the gaps.
const HELPERS = `
  window.__until = (fn, ms = 20000) => new Promise((ok, fail) => { const t0 = Date.now(); const t = setInterval(() => {
    let v; try { v = fn(); } catch (e) {} if (v) { clearInterval(t); ok(v); } else if (Date.now() - t0 > ms) { clearInterval(t); fail(new Error('timed out waiting for ' + fn)); } }, 25); });
  window.__pilot = (w, on) => { clearInterval(w.__ap); if (!on) return; w.__ap = setInterval(() => { const J = w.__jelly; if (J.state !== 1) return;
    const f = J.reefs.find((f) => f.x + 62 > 83); if (J.y > (f ? f.gy + 18 : 300) && J.jelly.vy > -100) J.press(); }, 16); };
`;

const results = [];
async function step(name, fn) {
  const t0 = Date.now();
  try { const info = await fn(); results.push({ name, ok: true }); console.log('  ok   ' + name + (info ? '  (' + info + ')' : '') + '  ' + (Date.now() - t0) + 'ms'); }
  catch (e) { results.push({ name, ok: false }); console.log('  FAIL ' + name + ': ' + e.message); }
}
function check(cond, what) { if (!cond) throw new Error(what); }

(async () => {
  const server = await serve();
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await launch();
  const cdp = await connect(b.ws);
  const { send, run } = cdp;
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
  await send('Network.setBlockedURLs', { urls: ['*firebase-config.js', '*googleapis.com*', '*firebaseio.com*', '*firebasedatabase.app*'] });
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
  const go = async (url) => { await send('Page.navigate', { url }); await sleep(300); await run('await new Promise((ok) => document.readyState === "complete" ? ok() : addEventListener("load", ok));'); await run(HELPERS); await run('if (window.Online) await Online.ready;'); };
  console.log('Jelly Drift smoke test on ' + base);

  await go(base + '/');
  await run('localStorage.clear();');
  await go(base + '/');

  await step('first launch: the egg on the intro, one tap, then the hatch; no sign-in sheet', async () => {
    const r = await run(`return { html: document.documentElement.className, body: document.body.className, online: Online.enabled, ver: window.JELLY_VERSION,
      egg: getComputedStyle(document.getElementById('intro-new')).display };`);
    check(/intro-new/.test(r.html) && r.egg === 'flex' && !/auth-open|egg-open/.test(r.body), 'expected the intro with the egg and no sign-in sheet, got "' + r.html + ' / ' + r.body + '"');
    check(!r.online, 'Firebase should be blocked in the test');
    // a tap anywhere shows "Hatch the egg", which opens the egg screen; it cracks by itself
    await run(`document.getElementById('home-box').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await __until(() => document.getElementById('intro-hatch').offsetParent); document.getElementById('intro-hatch').click();
      await __until(() => !document.getElementById('egg-ok').classList.contains('hidden'), 8000); document.getElementById('egg-ok').click();`);
    const s = await run(`return { html: document.documentElement.className, body: document.body.className, save: JSON.parse(localStorage.jd_pets) };`);
    check(s.body === 'map-open home-open' && !/intro/.test(s.html), 'after hatching the start screen should be open, got "' + s.html + ' / ' + s.body + '"');
    check(Object.keys(s.save.owned).length === 1, 'one pet should be saved');
    const asked = await run(`localStorage.jd_ran = '1'; ReefMap.open(); const on = document.body.classList.contains('auth-open');
      document.getElementById('btn-guest').click(); return on;`);
    check(asked, 'after the first run, opening the map should offer sign-in');
    return 'build ' + r.ver;
  });

  await step('app shell: tabs switch whole screens, one header and pearl pill, nothing under the tab bar', async () => {
    const r = await run(`
      if (document.body.classList.contains('home-open')) { Home.close(); ReefMap.show('map'); } // from the start screen to the map (Play now starts a swim)
      const tab = (t) => document.querySelector('#tabbar [data-tab="' + t + '"]').click();
      const seen = (el) => !!el && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';
      const out = {};
      const pill0 = document.getElementById('app-pearls').getBoundingClientRect();
      for (const [t, id] of [['nursery', 'pets'], ['shop', 'style'], ['profile', 'profile'], ['map', 'map-field']]) {
        tab(t); await new Promise((ok) => setTimeout(ok, 60));
        const bar = document.getElementById('tabbar').getBoundingClientRect(), box = document.getElementById(id).getBoundingClientRect();
        const pill = document.getElementById('app-pearls').getBoundingClientRect();
        out[t] = {
          shown: seen(document.getElementById(id)), mapHidden: t === 'map' || !seen(document.getElementById('map-field')),
          pills: [...document.querySelectorAll('.pearl-pill')].filter(seen).length, pillStill: pill.top === pill0.top && pill.left === pill0.left,
          clear: box.bottom <= bar.top + 0.5, sheetChrome: !!document.querySelector('.grabber, #pets-close, #style-close'),
          title: document.getElementById('app-title').textContent, sheets: /(auth|pets-sheet)-open/.test(document.body.className),
          email: /@[a-z]/i.test(document.getElementById('map').innerText),
        };
      }
      // Dress up lands on the Shop tab with that pet
      tab('nursery'); document.querySelectorAll('#pet-strip .av')[0].click();
      const pet = document.getElementById('pet-name').textContent; document.getElementById('row-dress').click();
      out.dress = ReefMap.tab === 'shop' && document.getElementById('style-name').textContent === pet;
      // each tab keeps its state
      document.querySelector('#style-seg [data-tab="eyes"]').click(); tab('nursery'); document.querySelector('#pets-seg [data-tab="all"]').click();
      tab('profile'); tab('shop'); out.keepShop = document.querySelector('#style-seg [aria-selected="true"]').dataset.tab === 'eyes';
      tab('nursery'); out.keepNursery = document.querySelector('#pets-seg [aria-selected="true"]').dataset.tab === 'all';
      document.querySelector('#pets-seg [data-tab="mine"]').click(); document.querySelector('#style-seg [data-tab="hat"]').click();
      tab('map');
      const w = document.getElementById('map-box').getBoundingClientRect().width, tw = document.getElementById('tabbar').getBoundingClientRect().width;
      out.width = w <= 430 && tw <= w;
      return out;`);
    for (const t of ['nursery', 'shop', 'profile', 'map']) {
      const o = r[t];
      check(o.shown && o.mapHidden, t + ': its screen should replace the map');
      check(o.pills === 1 && o.pillStill, t + ': exactly one pearl pill, in the same place');
      check(o.clear, t + ': nothing should sit under the tab bar');
      check(!o.sheetChrome && !o.sheets, t + ': no grabber, Done or sheet');
      check(!o.email, t + ': no email address on screen');
    }
    check(r.profile.title === 'Shell House' && r.nursery.title === 'Pet Nursery' && r.shop.title === 'Style Shop', 'tab titles');
    check(r.dress, 'Dress up should land on the Shop tab with that pet');
    check(r.keepShop && r.keepNursery, 'each tab should keep its state');
    check(r.width, 'the column and tab bar should be no wider than 430px');
  });

  await step('map: places select then enter', async () => {
    await run(`
      const spot = (go) => document.querySelector('#map .spot[data-go="' + go + '"]');
      spot('soon').click();
      if (ReefMap.selected === 'soon') throw new Error('Friends Cove should not be selectable');
      if (!/coming soon/.test(document.getElementById('map-note').textContent)) throw new Error('Friends Cove should say it is coming soon');
      spot('duel').click();
      if (!document.body.classList.contains('map-open') || ReefMap.selected !== 'duel') throw new Error('a first tap should select, not enter');
      if (document.getElementById('map-go').textContent !== 'Duel at Duel Rock') throw new Error('the button should name the selected place');
      spot('duel').click(); await __until(() => !document.body.classList.contains('map-open') && Game.mode === 'duel', 3000);
      document.getElementById('fight-btn').click(); await __until(() => document.body.classList.contains('map-open'));
      spot('solo').click(); document.getElementById('map-go').click();
      await __until(() => !document.body.classList.contains('map-open') && Game.mode === 'solo', 3000);
      if (/Death match|build [0-9]/.test(document.getElementById('map').innerText)) throw new Error('no "Death match" or build number on the map');`);
  });

  await step('solo swim: score, crash, result, retry', async () => {
    const r = await run(`const J = __jelly; J.press(); __pilot(window, true);
      await __until(() => J.score >= 3 || J.state === 2, 30000); __pilot(window, false);
      await __until(() => J.state === 2); const score = J.score;
      await new Promise((ok) => setTimeout(ok, 800)); J.press();
      return { score, after: J.state, best: +localStorage.jd_best_coral };`);
    check(r.score >= 3, 'autopilot should pass a few reefs, got ' + r.score);
    check(r.after === 0, 'a tap after the result card should start a new run');
    check(r.best >= r.score, 'best score should be saved');
    return 'score ' + r.score;
  });

  await step('result card: Swim again and Map buttons, clear of the top bar', async () => {
    const r = await run(`const J = __jelly;
      J.press(); await __until(() => J.state === 2);
      await __until(() => document.body.classList.contains('result-on'), 5000);
      const box = document.getElementById('result-actions').getBoundingClientRect();
      const bar = document.getElementById('topbar').getBoundingClientRect();
      document.getElementById('res-again').click(); const again = J.state;
      await __until(() => J.state === 2); await __until(() => document.body.classList.contains('result-on'), 5000);
      document.getElementById('res-map').click();
      const map = document.body.classList.contains('map-open'); ReefMap.close();
      return { again, h: box.height, gap: box.top - bar.bottom, map };`);
    check(r.again === 1, '"Swim again" should start a run straight away');
    check(r.h >= 44, 'result buttons should be at least 44px tall, got ' + r.h);
    check(r.gap > 0, 'the top bar should never cover the result card');
    check(r.map, '"Map" should open the map');
  });

  await step('Style Shop: try on, buy, wear, not enough pearls', async () => {
    const r = await run(`Pets.state.items = {}; Pets.state.owned[Pets.state.selected].style = {}; Pets.state.pearls = 0;
      Pets.addPearls(60); ReefMap.show('shop'); // every hat costs 50 pearls or less
      const tiles = () => [...document.querySelectorAll('#style-hats .tile')];
      const eyeTiles = () => [...document.querySelectorAll('#style-eyes .tile')];
      const buy = document.getElementById('style-buy'), msg = () => document.getElementById('style-msg').textContent;
      const price = (t) => +t.getAttribute('aria-label').match(/([0-9]+) pearls/)[1];
      const before = Pets.state.pearls; tiles()[1].click(); // a tap only tries it on
      const tried = Pets.state.pearls === before && !(Pets.current().style || {}).hat && /Buy for/.test(buy.textContent);
      // a hat and eyewear together: the Buy button adds both prices up
      const sum = price(tiles()[1]) + price(eyeTiles()[1]); eyeTiles()[1].click();
      const both = msg() === 'Trying on 2 items' && (sum > before ? buy.textContent.includes('Need ' + (sum - before) + ' more') : buy.textContent.includes(String(sum)));
      // leaving the Shop tab with unbought items on puts the worn outfit back
      ReefMap.show('profile'); ReefMap.show('shop');
      const reverted = document.body.classList.contains('style-open') && !(Pets.current().style || {}).hat && document.getElementById('style-bar').classList.contains('hidden');
      tiles()[1].click(); buy.click();
      const bought = Pets.state.pearls < before && !!(Pets.current().style || {}).hat && /bought/.test(msg());
      const one = (id) => document.querySelectorAll('#' + id + ' .note.wearing').length === 1;
      const wearing = one('style-hats') && one('style-eyes');
      const locked = [...document.querySelectorAll('#style .tile')].every((t) => { const l = t.getAttribute('aria-label') || '';
        const m = l.match(/([0-9]+) pearls/); return !m || /owned|wearing/.test(l) || t.classList.contains('poor') === (+m[1] > Pets.state.pearls); });
      Pets.state.pearls = 0; tiles()[tiles().length - 1].click();
      const refused = !buy.disabled && /more pearl/.test(buy.textContent); buy.click();
      const hint = /earn more pearls/.test(msg());
      ReefMap.close();
      return { tried, both, reverted, bought, wearing, locked, refused, hint, pearls: Pets.state.pearls };`);
    check(r.tried, 'tapping a hat should try it on without taking pearls');
    check(r.both, 'trying a hat and eyewear should add up both prices');
    check(r.reverted, 'leaving the Shop with unbought items should put the worn outfit back');
    check(r.bought, 'Buy should take pearls and put the hat on');
    check(r.wearing, 'each category should show exactly one Wearing caption');
    check(r.locked, 'items costing more than the balance should be locked');
    check(r.refused && r.hint && r.pearls === 0, 'buying with no pearls should be refused with a hint');
  });

  await step('Pet Nursery: hatch and switch pets', async () => {
    const r = await run(`Pets.addPearls(100); ReefMap.show('nursery'); document.getElementById('pet-hatch').click();
      // the egg screen cracks open by itself, then "Say hello" goes back to the Nursery
      await __until(() => !document.getElementById('egg-ok').classList.contains('hidden'), 8000);
      const title = document.getElementById('egg-title').textContent;
      document.getElementById('egg-ok').click();
      document.getElementById('pet-use').click(); const sel = Pets.state.selected; ReefMap.close();
      return { owned: Object.keys(Pets.state.owned).length, sel, title, body: document.body.className };`);
    check(r.owned === 2, 'hatching should add a second pet');
    check(/^It's /.test(r.title) && !/egg-open/.test(r.body), 'the egg screen should reveal the pet and close');
    return r.title;
  });

  await step('evolving: runs done, then pay pearls in the Nursery', async () => {
    const r = await run(`const id = Pets.state.selected, pet = Pets.state.owned[id], g = Pets.growth();
      // finish the runs with scores below the bar and above it
      for (let i = 0; i < g.runs; i++) Pets.recordRun(g.score, 0);
      const ready = Pets.growth().ready, stage0 = pet.stage, cost = Pets.growth().cost;
      Pets.state.pearls = cost - 1; // one short: the button can't evolve it
      Pets.open(); document.getElementById('pet-evolve').click();
      const refused = pet.stage === stage0 && !document.body.classList.contains('evo-open');
      Pets.state.pearls = cost + 5; Pets.refresh();
      document.getElementById('pet-evolve').click();
      await __until(() => !document.getElementById('evo-ok').classList.contains('hidden'), 6000);
      const title = document.getElementById('evo-title').textContent; document.getElementById('evo-ok').click();
      Pets.close();
      return { ready, refused, stage0, stage: pet.stage, pearls: Pets.state.pearls, title, body: document.body.className };`);
    check(r.ready, 'the pet should be ready after its runs');
    check(r.refused, 'evolving should need enough pearls');
    check(r.stage === r.stage0 + 1 && r.pearls === 5, 'evolving should cost the pearls and raise the stage, got stage ' + r.stage + ', pearls ' + r.pearls);
    check(/evolved into/.test(r.title) && !/evo-open/.test(r.body), 'evolution pop-up should show and close');
    return r.title;
  });

  await step('duel: no pause button; going to the background pauses a computer duel', async () => {
    const r = await run(`const J = __jelly; J.setMode('duel'); J.press();
      await __until(() => J.state === 1);
      const button = !!document.getElementById('duel-pause');
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.visibilityState;
      const open = document.body.classList.contains('duel-menu');
      const y0 = J.jelly.y; await new Promise((ok) => setTimeout(ok, 400));
      const frozen = J.jelly.y === y0;
      document.getElementById('dm-keep').click();
      await new Promise((ok) => setTimeout(ok, 300));
      const waits = J.jelly.y === y0; // frozen until the first tap
      J.press(); await new Promise((ok) => setTimeout(ok, 200));
      const moving = J.jelly.y !== y0;
      return { button, open, frozen, waits, moving, menu: document.body.classList.contains('duel-menu') };`);
    check(!r.button, 'a duel has no pause button');
    check(r.open, 'going to the background opens the pause card');
    check(r.frozen && r.waits && r.moving && !r.menu, 'a computer duel pauses; after Keep playing it waits for a tap, then goes on: ' + JSON.stringify(r));
  });

  for (const mode of ['duel', 'death']) {
    await step('bot fight: ' + mode, async () => {
      const r = await run(`const J = __jelly; J.setMode('${mode}'); const bots = J.match.bots.length; J.press();
        await __until(() => J.state === 2); await __until(() => J.match.over, 30000);
        return { bots, res: J.match.result };`);
      check(r.bots === (mode === 'duel' ? 1 : 7), 'wrong number of bots: ' + r.bots);
      check(r.res && typeof r.res.win === 'boolean', 'fight should end with a result');
      return 'place ' + r.res.place + ' of ' + r.res.of;
    });
  }

  await step('saved progress survives a reload', async () => {
    const before = await run(`return localStorage.jd_pets;`);
    await go(base + '/');
    const r = await run(`return { save: localStorage.jd_pets, body: document.body.className, mode: Game.mode };`);
    check(r.save === before, 'save changed on reload');
    check(r.body === 'map-open home-open', 'returning player should land on the opening screen over the map, got "' + r.body + '"');
    // the intro moves on to the start screen by itself, with no tap
    const t = await run(`await __until(() => !document.documentElement.classList.contains('intro'), 6000); return Math.round(performance.now() - __intro.t0);`);
    return 'intro over by itself after ' + t + 'ms';
  });

  // shared by the two online checks: the lobby's helpers inside each test page
  const LOBBY_HELPERS = `
      const [A, B] = ['A', 'B'].map((id) => document.getElementById(id).contentWindow);
      await __until(() => A.__jelly && B.__jelly && A.Online.uid && B.Online.uid);
      await A.Online.ready; await B.Online.ready;
      const $ = (w, id) => w.document.getElementById(id);
      const seats = (w) => w.document.querySelectorAll('#lobby-players .lb-seat:not(.empty)').length;
      const shown = (w, id) => !$(w, id).classList.contains('hidden');
      // a friend pastes the code the way it might arrive: inside a message, letters spaced out
      const enterCode = (w, code) => {
        $(w, 'lobby-join').click();
        const dt = new w.DataTransfer(); dt.setData('text/plain', 'Room code ' + code.split('').join(' ') + ' join me');
        w.document.querySelector('#lobby-boxes input').dispatchEvent(new w.ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      };
      for (const w of [A, B]) { w.ReefMap.close(); w.__jelly.press(); }
      $(A, 'lobby-create').click();
      const code = await __until(() => $(A, 'lobby-code-show').dataset.code);`;

  await step('chat rules: one shared list, database rules in sync, filter blocks contact details', async () => {
    const chat = require('../www/chat-rules.js');
    const { execFileSync } = require('child_process');
    execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'make-rules.js'), '--check']);
    const r = await run(`return { same: JSON.stringify(Online.PHRASES) === JSON.stringify(JellyChat.PHRASES), max: Online.TEXT_MAX };`);
    const rules = fs.readFileSync(path.join(__dirname, '..', 'database.rules.json'), 'utf8');
    check(r.same && rules.includes("val() <= " + (chat.PHRASES.length - 1) + ' '), 'the game and the database rules should read one phrase list');
    for (const bad of ['call 0917 123 4567', 'see www.reef.com', 'me@mail.com', 'x'.repeat(81)]) check(chat.cleanText(bad).blocked, 'should block: ' + bad);
    check(chat.cleanText('see you at the rock').text === 'see you at the rock', 'plain words go through');
    check(!chat.allowed({ u: 'a', n: 'b', t: 'hi' }, false) && chat.allowed({ u: 'a', n: 'b', t: 'hi' }, true) && chat.allowed({ u: 'a', n: 'b', p: 0 }, false), 'typed in friend rooms only, phrases everywhere');
    check(rules.includes("code').val().length === 4"), 'the database rules should allow typing in friend rooms only');
    return r.max + ' letters';
  });

  await step('account save: device and account progress merge, nothing lost, pearls counted like a bank', async () => {
    const C = require('../www/cloud.js');
    const pc = { gen: 9, ids: 9, selected: 3, pearls: 120, owned: { 3: { stage: 2, passes: 1 }, 5: { stage: 0, passes: 4 } }, items: { tophat: 1 } };
    const phone = { gen: 9, ids: 9, selected: 7, pearls: 40, owned: { 7: { stage: 1, passes: 0 }, 5: { stage: 1, passes: 0 } }, items: { heart: 1 } };
    const m = C.merge({ jd_pets: JSON.stringify(phone), jd_best_coral: '12', jd_fights: JSON.stringify({ duel: 2, day: 'd', paid: 1 }), jd_nick: 'Phone Jelly', at: 200 },
      { jd_pets: JSON.stringify(pc), jd_best_coral: '30', jd_fights: JSON.stringify({ duel: 5, death: 1, day: 'd', paid: 3 }), jd_nick: 'PC Jelly', at: 100 });
    const p = JSON.parse(m.save.jd_pets), fi = JSON.parse(m.save.jd_fights);
    check(Object.keys(p.owned).sort().join() === '3,5,7' && p.owned[5].stage === 1 && p.owned[3].stage === 2, 'every pet from both, at the higher stage: ' + JSON.stringify(p.owned));
    check(p.items.tophat && p.items.heart, 'items bought on either device are kept');
    check(p.pearls === 160 && p.selected === 7 && m.save.jd_nick === 'Phone Jelly', 'a device that never synced brings all its pearls; pet and name from the device played last: ' + p.pearls);
    // a synced device: the account's pearls plus what this device earned since (here 300 → 340, the account got +20 elsewhere)
    const pet1 = (pearls) => JSON.stringify({ gen: 9, ids: 9, selected: 5, pearls, owned: { 5: { stage: 1 } } });
    check(C.merge({ jd_pets: pet1(340), at: 1 }, { jd_pets: pet1(320), at: 9 }, 300).save.pearls === 360, 'pearls earned on both devices are both kept');
    check(C.merge({ jd_pets: pet1(250), at: 9 }, { jd_pets: pet1(300), at: 1 }, 300).save.pearls === 250, 'pearls spent on this device stay spent');
    check(C.merge({ jd_pets: pet1(0), at: 999 }, { jd_pets: pet1(500), at: 1 }, 0).save.pearls === 500, 'a new device never wipes the account pearls');
    check(m.save.jd_best_coral === '30' && fi.duel === 5 && fi.death === 1 && fi.paid === 3, 'the higher best and win counts: ' + m.save.jd_fights);
    check(m.hereChanged && m.thereChanged, 'both sides get the merged save');
    const fresh = C.merge({}, { jd_pets: JSON.stringify(pc), at: 100 });
    check(fresh.save.jd_pets === JSON.stringify(pc) && fresh.hereChanged && !fresh.thereChanged, 'a new device takes the account save as it is');
    const rules = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'database.rules.json'), 'utf8')).rules;
    check(rules.users.$uid['.write'].includes('auth.uid === $uid'), 'each account writes only its own save');
    // the phone app saves more keys than this game knows: they stay in the account, never deleted
    const kept = C.merge({ jd_best_coral: '5', at: 2 }, { jd_best_coral: '3', jd_corals: '{"owned":["fan"]}', jd_streak: '{"n":4}', at: 1 }, 0);
    check(kept.save.jd_corals === '{"owned":["fan"]}' && kept.save.jd_streak === '{"n":4}', 'the app\'s own keys are carried over: ' + JSON.stringify(kept.save));
    check(!('evil' in C.merge({ at: 1 }, { evil: 'x', at: 1 }, 0).save), 'only jd_ keys are carried over');
    const r = await run(`return { cloud: !!window.JellyCloud, saved: document.getElementById('prof-saved').textContent };`);
    check(r.cloud && /account/.test(r.saved), 'the account save is loaded in the game');
    return Object.keys(p.owned).length + ' pets';
  });

  await step('reef rating: fair fights only, Elo changes, ranks, server-only writes', async () => {
    const R = require('../www/rating.js');
    const fight = { at: 0, mode: 'duel', roster: [{ id: 'aaa-x1' }, { id: 'bbb-y2' }, { id: 'bot0', bot: true }] };
    const ok = { 'aaa-x1': { d: 3000, s: 9, a: 0, w: 1, t: 20000 }, 'bbb-y2': { d: 2900, s: 8, a: 0, t: 19000 } };
    const st = R.standings(fight, ok, 60000);
    check(st.players && st.players[0].acc === 'aaa' && st.players[0].place === 1 && st.players.length === 2, 'winner first, computer rivals left out: ' + JSON.stringify(st));
    const ch = R.rate(st.players, {});
    check(ch.aaa.to === 1032 && ch.bbb.to === 968, 'a new player beating a new player while placing: +32/−32: ' + JSON.stringify(ch));
    const later = R.rate(st.players, { aaa: { r: 1000, n: 9 }, bbb: { r: 1200, n: 9 } });
    check(later.aaa.to - 1000 > 16 && later.bbb.to - 1200 > -32, 'beating a stronger player gains more than 16: ' + JSON.stringify(later));
    check(R.standings(fight, { 'aaa-x1': ok['aaa-x1'], 'bbb-y2': { d: 600, s: 0, a: 0, t: 6000 } }, 60000).skip, 'no rating when the loser passed under 5 corals');
    check(R.standings({ at: 0, roster: [{ id: 'aaa-x1' }, { id: 'aaa-x2' }] }, { 'aaa-x1': ok['aaa-x1'], 'aaa-x2': { d: 2000, s: 6, t: 20000 } }, 60000).skip, 'no rating for one account in two tabs');
    check(R.standings(fight, { 'aaa-x1': { d: 90000, s: 9, w: 1, t: 20000 }, 'bbb-y2': ok['bbb-y2'] }, 60000).skip, 'no rating for an impossible distance');
    check(R.standings(fight, { 'aaa-x1': { d: 1000, s: 2, a: 1, t: 59000 }, 'bbb-y2': ok['bbb-y2'] }, 60000) === null, 'waits while someone still swims');
    check(R.rank({ r: 1130, n: 9 }).name === 'Seahorse' && R.rank({ r: 1000, n: 2 }).placing, 'ranks by rating, Placing for the first 5 fights');
    // a made-up "player" in the line-up (named like a computer rival, or not shaped like a seat) never counts
    const fake = { at: 0, mode: 'duel', roster: [{ id: 'aaa-x1' }, { id: 'bot7' }, { id: 'nobody' }] };
    check(R.standings(fake, { 'aaa-x1': ok['aaa-x1'], bot7: ok['bbb-y2'], nobody: ok['bbb-y2'] }, 60000).skip === 'one account', 'fake seats are never rated');
    const rules = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'database.rules.json'), 'utf8')).rules;
    check(rules.ratings && !rules.ratings['.write'] && /auth.uid/.test(JSON.stringify(rules.rooms.$room.s)), 'ratings are read-only to players; each player writes only their own fight reports');
    const r = await run(`
      Lobby.open({ title: '1 vs 1' }, {}); Lobby.room({ code: 'ABCD', cap: 2, host: true, players: [
        { id: 'a', name: 'Me', pet: { id: 0, stage: 0 }, me: true, host: true, rank: 'Seahorse 1,130' },
        { id: 'b', name: 'Pal', pet: { id: 1, stage: 0 }, rank: 'Placing' }] });
      const t = [...document.querySelectorAll('#lobby-players .lb-seat small')].map((e) => e.textContent);
      Lobby.close(); return t;`);
    check(r[0] === 'You · Host · Seahorse 1,130' && r[1] === 'Placing', 'the lobby shows ranks: ' + JSON.stringify(r));
    return ch.aaa.to + ' / ' + ch.bbb.to;
  });

  await step('online (local stand-in): friend room, typing, duel, result card, play again', async () => {
    await run(`localStorage.removeItem('jd_localnet'); localStorage.jd_mode = 'duel';`);
    await go(base + '/__two.html');
    const r = await run(LOBBY_HELPERS + `
      if (!shown(A, 'lobby-bots') || shown(A, 'lobby-start')) throw new Error('alone, the host should be offered a computer rival, not Start');
      if (!shown(A, 'lobby-typebox')) throw new Error('a friend room should have the text field');
      if (!/Say hi while you wait/.test($(A, 'lobby-chat').textContent)) throw new Error('an empty message box says so');
      // alone, the sender still sees their own phrase straight away, on the right
      const rowH = A.document.querySelector('#lobby-players .lb-seat').offsetHeight;
      if (shown(A, 'lobby-phrases')) throw new Error('a friend room types: no preset phrase buttons');
      $(A, 'lobby-text').value = 'Hi'; $(A, 'lobby-send').click();
      const msgs = (w) => [...w.document.querySelectorAll('#lobby-chat .lb-msg')].map((e) => (e.classList.contains('mine') ? '>' : '<') + e.querySelector('.lb-said').textContent.trim());
      if (msgs(A).join() !== '>Hi') throw new Error('the sender should see their own phrase at once: ' + msgs(A));
      await new Promise((ok) => setTimeout(ok, 1200)); // B joins later: what came before is not shown to B
      enterCode(B, code);
      await __until(() => seats(A) === 2 && seats(B) === 2);
      await __until(() => /joined/.test($(A, 'lobby-chat').textContent));
      const names = (w) => [...w.document.querySelectorAll('#lobby-players .lb-seat b')].map((e) => e.textContent);
      await new Promise((ok) => setTimeout(ok, 1100));
      $(A, 'lobby-text').value = 'Good luck'; $(A, 'lobby-send').click();
      await __until(() => msgs(B).includes('<Good luck'));
      // B types: into the box on both screens, in the order sent; contact details never go out
      await new Promise((ok) => setTimeout(ok, 1100));
      $(B, 'lobby-text').value = 'see you at the rock'; $(B, 'lobby-send').click();
      await __until(() => msgs(A).includes('<see you at the rock'));
      if (msgs(A).join() !== '>Hi,>Good luck,<see you at the rock' || msgs(B).join() !== '<Good luck,>see you at the rock') throw new Error('order or sides: ' + msgs(A) + ' / ' + msgs(B));
      if ([...A.document.querySelectorAll('#lobby-players .lb-seat')].some((e) => e.offsetHeight !== rowH)) throw new Error('player rows should keep their height');
      if (A.document.querySelector('#lobby-players .say, #lobby-players .lb-msg')) throw new Error('no messages in the players card');
      // Send with nothing typed says so in place of the safety line
      $(B, 'lobby-send').click();
      if ($(B, 'lobby-safe').textContent !== 'Type a message first.') throw new Error('empty send: ' + $(B, 'lobby-safe').textContent);
      await new Promise((ok) => setTimeout(ok, 1100));
      $(B, 'lobby-text').value = 'call me 0917 123 4567'; $(B, 'lobby-send').click();
      if ($(B, 'lobby-text').value !== 'call me 0917 123 4567') throw new Error('a message that is turned down stays in the field');
      // nothing outside the rules shows, even written straight into the room
      const net = JSON.parse(localStorage.jd_localnet), rid = 'c' + code;
      net.rooms[rid].chat = Object.assign(net.rooms[rid].chat || {}, { zz1: { u: B.Online.uid, n: 'x', t: 'mail me at a@b.com' }, zz2: { u: B.Online.uid, n: 'x', p: 99 } });
      localStorage.jd_localnet = JSON.stringify(net); new BroadcastChannel('jd_localnet').postMessage(1);
      await new Promise((ok) => setTimeout(ok, 400));
      if (/0917|a@b/.test(A.document.getElementById('lobby-panel').textContent)) throw new Error('contact details reached the other player');
      // twenty messages scroll inside the box; the sheet does not grow
      const sheetH = $(A, 'lobby-panel').offsetHeight, boxH = $(A, 'lobby-chat').offsetHeight;
      for (let k = 0; k < 20; k++) A.Lobby.chat({ id: B.Online.uid, name: 'x', text: 'message ' + k + ' with a verylongwordthatmustwrapinsidethebubbleandnevergetoutofit', mine: k % 2 === 0 });
      const c = $(A, 'lobby-chat');
      if ($(A, 'lobby-panel').offsetHeight !== sheetH || c.offsetHeight !== boxH) throw new Error('the sheet or box grew: ' + [sheetH, $(A, 'lobby-panel').offsetHeight, boxH, c.offsetHeight]);
      if (c.scrollHeight <= c.clientHeight || c.scrollTop + c.clientHeight < c.scrollHeight - 2) throw new Error('the box should scroll to the newest');
      if ([...c.querySelectorAll('.lb-msg')].some((e) => e.scrollWidth > e.clientWidth + 1)) throw new Error('a message line overflows');
      const before = names(A);
      // both seats filled: no Start until the guest is ready (and no computer rival offer)
      if (shown(A, 'lobby-start') || shown(A, 'lobby-bots')) throw new Error('the host cannot start before the guest is ready');
      if (A.Online.start(false)) throw new Error('starting before everyone is ready should be refused');
      if (shown(B, 'lobby-start') || shown(A, 'lobby-ready') || !shown(B, 'lobby-ready')) throw new Error('the guest gets I am ready, the host gets Start');
      if (!/^0 of 1 ready/.test($(A, 'lobby-status').textContent)) throw new Error('the host sees who is ready: ' + $(A, 'lobby-status').textContent);
      // the guest says they're ready: both screens show it; only the host can start
      $(B, 'lobby-ready').click();
      await __until(() => /Ready/.test(A.document.querySelectorAll('#lobby-players .lb-seat')[1].textContent));
      await __until(() => shown(A, 'lobby-start'));
      if ($(A, 'lobby-status').textContent !== 'Everyone is ready') throw new Error('host status: ' + $(A, 'lobby-status').textContent);
      if (!/You · Ready/.test($(B, 'lobby-players').textContent) || $(B, 'lobby-ready').getAttribute('aria-pressed') !== 'true') throw new Error('the guest sees themself ready');
      if (shown(B, 'lobby-start') || !/Waiting for the host to start/.test($(B, 'lobby-status').textContent)) throw new Error('the guest should wait for the host');
      if (A.document.querySelector('#lobby button:disabled')) throw new Error('no button should be shown disabled');
      await new Promise((ok) => setTimeout(ok, 400));
      if (A.__jelly.net.phase !== 'lobby') throw new Error('the duel should wait for the host');
      $(A, 'lobby-start').click();
      await __until(() => A.__jelly.net && A.__jelly.net.phase === 'live' && B.__jelly.net.phase === 'live', 8000);
      __pilot(A, true);
      await __until(() => A.__jelly.match.over && B.__jelly.match.over, 30000);
      __pilot(A, false);
      const ra = A.__jelly.match.result, rb = B.__jelly.match.result;
      // the result card: both players, a winner, no Best, Play again and Back to map
      await __until(() => A.document.body.classList.contains('duel-result') && B.document.body.classList.contains('duel-result'), 8000);
      const card = $(A, 'duel-result').textContent;
      if (/Best|fight|Back to lobby|!/.test(card)) throw new Error('the result card has old words: ' + card);
      if (!/You won|won this one|It's a tie/.test($(A, 'dr-title').textContent)) throw new Error('headline: ' + $(A, 'dr-title').textContent);
      if (getComputedStyle($(A, 'topbar')).visibility !== 'hidden') throw new Error('the back arrow and pearls should hide behind the result card');
      const them = $(A, 'dr-them-name').textContent;
      $(A, 'dr-again').click(); $(B, 'dr-again').click();
      await __until(() => A.document.body.classList.contains('lobby-open') && B.document.body.classList.contains('lobby-open'));
      await __until(() => seats(A) === 2 && !/Still in the/.test($(A, 'lobby-players').textContent), 5000);
      if (!msgs(A).includes('<see you at the rock')) throw new Error('messages should stay for the life of the room');
      const after = names(A);
      if (JSON.stringify(before) !== JSON.stringify(after)) throw new Error('names changed: ' + before + ' → ' + after);
      if (!before.includes(them)) throw new Error('the result card should name the rival as the room did: ' + them);
      if (shown(A, 'lobby-start') || $(B, 'lobby-ready').getAttribute('aria-pressed') === 'true') throw new Error('after a fight everyone says ready again');
      return { code, ra, rb };`);
    check(r.ra.win !== r.rb.win || (r.ra.draw && r.rb.draw), 'both players should agree on the winner: ' + JSON.stringify([r.ra, r.rb]));
    return 'room ' + r.code + ', A ' + (r.ra.win ? 'won' : 'lost');
  });

  await step('online (local stand-in): a public room has preset phrases only, no code, and starts when everyone is ready', async () => {
    await run(`localStorage.removeItem('jd_localnet'); localStorage.jd_mode = 'duel';`);
    await go(base + '/__two.html');
    const r = await run(`
      const A = document.getElementById('A').contentWindow;
      await __until(() => A.__jelly && A.Online.uid); await A.Online.ready;
      A.ReefMap.close(); A.__jelly.press();
      A.document.getElementById('lobby-quick').click();
      await __until(() => A.document.getElementById('lobby-title').textContent === 'Public room');
      const typing = !A.document.getElementById('lobby-typebox').classList.contains('hidden');
      const code = !A.document.getElementById('lobby-codecard').classList.contains('hidden');
      const roomy = A.document.getElementById('lobby-chat').offsetHeight >= 100;
      const phraseButtons = A.document.querySelectorAll('#lobby-phrases:not(.hidden) button').length;
      const typedSent = !!A.Online.sayText('hello');
      A.document.querySelector('#lobby-phrases button').click();
      await __until(() => /Hi/.test(A.document.getElementById('lobby-chat').textContent), 3000);
      const sent = !/hello/.test(A.document.getElementById('lobby-chat').textContent);
      const panel = A.document.getElementById('lobby-panel').getBoundingClientRect();
      const who = (A.document.querySelector('#lobby-chat .lb-msg.mine .lb-name') || {}).textContent || '';
      // a stranger joins by Quick match: the host gets no Remove button in a public room
      const B = document.getElementById('B').contentWindow;
      await __until(() => B.__jelly && B.Online.uid); await B.Online.ready;
      B.ReefMap.close(); B.__jelly.press();
      B.document.getElementById('lobby-quick').click();
      await __until(() => A.document.querySelectorAll('#lobby-players .lb-seat:not(.empty)').length === 2, 8000);
      const kick = !!A.document.querySelector('.lobby-kick') || !!A.Online.kick(B.Online.uid);
      // nobody has to press Start: once the guest is ready, a public room starts by itself
      const ask = B.document.getElementById('lobby-status').textContent;
      B.document.getElementById('lobby-ready').click();
      await __until(() => A.document.body.classList.contains('playing') && B.document.body.classList.contains('playing'), 8000);
      return { typing, phraseButtons, typedSent, code, roomy, sent, who, kick, ask, bottom: Math.round(panel.bottom), h: A.innerHeight, top: Math.round(panel.top) };`);
    check(!r.kick, 'no Remove in a public room');
    check(/Tap I'm ready to start/.test(r.ask), 'a public room guest is told it starts when ready: ' + r.ask);
    check(!r.typing && !r.typedSent && r.phraseButtons === 12 && r.sent && !r.code && r.roomy, 'a public room: phrase buttons that send, no text field, no code row: ' + JSON.stringify(r));
    check(/^.+:$/.test(r.who), 'each message line starts with the sender name: ' + JSON.stringify(r.who));
    check(r.bottom === r.h && r.top >= 0, 'the sheet should sit on the bottom edge: ' + JSON.stringify(r));
  });

  await step('online (local stand-in): wrong code, then host removes a player, who cannot rejoin', async () => {
    await run(`localStorage.removeItem('jd_localnet'); localStorage.jd_mode = 'duel';`);
    await go(base + '/__two.html');
    const r = await run(LOBBY_HELPERS + `
      const wrong = code === 'ZZZZ' ? 'YYYY' : 'ZZZZ';
      enterCode(B, wrong);
      await __until(() => /No room with that code/.test($(B, 'lobby-code-msg').textContent));
      if (shown(B, 'lobby-pick') || [...B.document.querySelectorAll('#lobby-boxes input')].some((i) => i.value)) throw new Error('a wrong code should stay on the code step with the boxes cleared');
      $(B, 'lobby-leave').click(); // Back
      enterCode(B, code);
      await __until(() => seats(A) === 2);
      if (B.document.querySelector('.lobby-kick')) throw new Error('only the host gets Remove buttons');
      A.document.querySelector('.lobby-kick').click();
      await __until(() => /removed you/.test($(B, 'lobby-msg').textContent));
      await __until(() => seats(A) === 1);
      enterCode(B, code);
      await __until(() => /removed you/.test($(B, 'lobby-msg').textContent) && shown(B, 'lobby-pick'));
      await new Promise((ok) => setTimeout(ok, 400));
      return { left: seats(A), msg: $(B, 'lobby-msg').textContent };`);
    check(r.left === 1, 'the removed player should stay out of the room');
    return r.msg;
  });

  await step('online (local stand-in): two players in a Survival room swim with no computer rivals', async () => {
    await run(`localStorage.removeItem('jd_localnet'); localStorage.jd_mode = 'death';`);
    await go(base + '/__two.html');
    const r = await run(LOBBY_HELPERS + `
      enterCode(B, code);
      await __until(() => seats(A) === 2 && seats(B) === 2);
      $(B, 'lobby-ready').click();
      await __until(() => shown(A, 'lobby-start'));
      $(A, 'lobby-start').click();
      await __until(() => A.__jelly.match && A.__jelly.match.online && B.__jelly.match && B.__jelly.match.online, 8000);
      const who = (w) => w.__jelly.match.bots.map((b) => (b.cpu ? 'cpu' : 'human'));
      const out = { a: who(A), b: who(B) };
      A.__jelly.reset && A.__jelly.reset(); B.__jelly.reset && B.__jelly.reset();
      return out;`);
    check(r.a.join() === 'human' && r.b.join() === 'human', 'each phone should face only the other player: ' + JSON.stringify(r));
    return 'A vs B, no computer rivals';
  });

  await step('nickname: players type their own name, kept kind and safe', async () => {
    await go(base + '/');
    const r = await run(`if (document.body.classList.contains('auth-open')) document.getElementById('btn-guest').click();
      if (document.body.classList.contains('egg-open')) { document.getElementById('egg-hatch').click(); await __until(() => !document.getElementById('egg-ok').classList.contains('hidden'), 8000); document.getElementById('egg-ok').click(); }
      ReefMap.show('profile'); document.getElementById('prof-rename').click();
      const box = document.getElementById('rename-input'), err = () => document.getElementById('rename-err').textContent;
      const opened = document.body.classList.contains('rename-open') && box.value === Game.nickname;
      const before = Game.nickname, tries = {};
      for (const n of ['Sh1t Head', 'call 5551234567', 'x', 'f.u.c.k']) { box.value = n; box.dispatchEvent(new Event('input')); document.getElementById('rename-save').click(); tries[n] = err(); }
      const refused = Game.nickname === before && document.body.classList.contains('rename-open') && Object.values(tries).every(Boolean);
      document.getElementById('rename-dice').click(); const rolled = box.value; document.getElementById('rename-cancel').click();
      const undone = Game.nickname === before && rolled !== before;
      document.getElementById('prof-rename').click(); box.value = '  Grape   Jelly '; box.dispatchEvent(new Event('input'));
      document.getElementById('rename-form').requestSubmit();
      const saved = Game.nickname, shown = document.getElementById('prof-nick').textContent, closed = !document.body.classList.contains('rename-open');
      ReefMap.close();
      return { opened, refused, tries, undone, saved, shown, closed, stored: localStorage.jd_nick };`);
    check(r.opened, 'Change nickname should open the editor with the current name');
    check(r.refused, 'rude names, phone numbers and too-short names should be refused: ' + JSON.stringify(r.tries));
    check(r.undone, 'Cancel after the dice should keep the old name');
    check(r.saved === 'Grape Jelly' && r.shown === r.saved && r.stored === r.saved && r.closed, 'a typed name should be tidied, saved and shown: ' + JSON.stringify(r));
    return r.saved;
  });

  await step('nickname: the lobby shows the name the room gets', async () => {
    await run(`localStorage.removeItem('jd_localnet');`);
    await go(base + '/__two.html');
    const r = await run(`
      const A = document.getElementById('A').contentWindow;
      await __until(() => A.__jelly && A.Online.uid); await A.Online.ready;
      A.ReefMap.close(); A.__jelly.press();
      await __until(() => A.document.getElementById('lobby-nick').textContent);
      const shownName = A.document.getElementById('lobby-nick').textContent;
      localStorage.jd_nick = 'Tiny Crab'; // another tab re-rolling must not change this one
      A.document.getElementById('lobby-create').click();
      const me = await __until(() => A.document.querySelector('#lobby-players .lb-seat b'));
      return { shownName, inRoom: me.textContent };`);
    check(r.shownName && r.shownName === r.inRoom, 'lobby said ' + r.shownName + ', room says ' + r.inRoom);
    return r.inRoom;
  });

  // The Expo app (mobile/): the page asks the app to sign in with Google, and
  // signs Firebase in with the ID token it hands back. A pretend app and a
  // pretend Firebase stand in, on this page load only.
  await step('Expo app: Google sign-in hands the token to the page; no pop-up', async () => {
    const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
      if (!/apptest/.test(location.search)) return;
      window.__posted = []; window.__answer = null;
      window.JellyDriftApp = { app: 'expo', platform: 'ios', signIn: ['google.com'] };
      window.ReactNativeWebView = { postMessage(s) { const m = JSON.parse(s); __posted.push(m);
        setTimeout(() => JellyAuth.appResult(Object.assign({ id: m.id }, __answer)), 50); } };
      const snap = { val: () => null, forEach() {}, key: null };
      const ref = () => new Proxy(function () {}, { get: (t, k) => k === 'then' ? undefined
        : k === 'once' ? (...a) => { const cb = a.find((x) => typeof x === 'function'); if (cb) cb(snap); return Promise.resolve(snap); }
        : k === 'transaction' ? () => Promise.resolve({ committed: false, snapshot: snap })
        : k === 'on' ? (e, cb) => cb : () => ref() });
      let user = null; const subs = [];
      const tell = () => subs.slice().forEach((f) => f(user));
      const auth = { get currentUser() { return user; },
        onAuthStateChanged(cb) { subs.push(cb); setTimeout(() => cb(user)); return () => { const i = subs.indexOf(cb); if (i >= 0) subs.splice(i, 1); }; },
        async signInAnonymously() { user = { uid: 'anon1', isAnonymous: true }; tell(); return { user }; },
        async signInWithCredential(c) { window.__cred = c; user = { uid: 'g1', isAnonymous: false, displayName: 'Test Jelly', providerData: [{ providerId: 'google.com' }] }; tell(); return { user }; },
        async signInWithPopup() { window.__popup = true; throw new Error('auth/popup-blocked'); },
        async signOut() { user = null; tell(); } };
      const authFn = () => auth;
      authFn.GoogleAuthProvider = Object.assign(function () {}, { credential: (idToken, accessToken) => ({ providerId: 'google.com', idToken, accessToken }) });
      authFn.FacebookAuthProvider = function () {}; authFn.OAuthProvider = function () {};
      const fb = Promise.resolve({ auth: authFn, database: () => ({ ref }) });
      Object.defineProperty(window, 'JellyFirebase', { get: () => fb, set() {}, configurable: true });
    })();` });
    try {
      await go(base + '/?net=local&apptest');
      const r = await run(`
        await window.JellyFirebase; await new Promise((ok) => setTimeout(ok, 100));
        const hidden = (id) => document.getElementById(id).classList.contains('hidden');
        const buttons = { google: !hidden('btn-google'), facebook: !hidden('btn-facebook'), apple: !hidden('btn-apple') };
        const m = () => document.getElementById('auth-msg').textContent;
        JellyAuth.open();
        __answer = { cancelled: true };
        document.getElementById('btn-google').click();
        await __until(() => /cancelled/.test(m()), 3000);
        const cancelled = m(), stillGuest = !JellyAuth.session || JellyAuth.session.mode !== 'user';
        __answer = { error: 'not-set-up' };
        document.getElementById('btn-google').click();
        await __until(() => /not ready/.test(m()), 3000);
        const notReady = m();
        __answer = { idToken: 'test-id-token', accessToken: 'test-access' };
        document.getElementById('btn-google').click();
        await __until(() => JellyAuth.session && JellyAuth.session.mode === 'user', 3000);
        const s = JellyAuth.session;
        return { buttons, posted: __posted, cancelled, stillGuest, notReady, cred: window.__cred, popup: !!window.__popup,
          name: s.name, provider: s.provider, closed: !JellyAuth.isOpen, chip: document.getElementById('account-name').textContent };`);
      check(r.buttons.google && !r.buttons.facebook && !r.buttons.apple, 'in the app only Google should be offered: ' + JSON.stringify(r.buttons));
      check(r.posted.length === 3 && r.posted.every((m) => m.type === 'jd-sign-in' && m.provider === 'google.com'), 'each tap should ask the app: ' + JSON.stringify(r.posted));
      check(r.cancelled === 'Sign-in cancelled.' && r.stillGuest, 'backing out should say cancelled and stay a guest: ' + r.cancelled);
      check(/Google sign-in is not ready in this app/.test(r.notReady) && !/pop-up|browser blocked/i.test(r.notReady), 'an app without Google set up should say so: ' + r.notReady);
      check(!r.popup, 'the app must never open the web pop-up');
      check(r.cred && r.cred.providerId === 'google.com' && r.cred.idToken === 'test-id-token' && r.cred.accessToken === 'test-access', 'Firebase should get the Google token: ' + JSON.stringify(r.cred));
      check(r.name === 'Test Jelly' && r.provider === 'google.com' && r.closed && r.chip === 'Test Jelly', 'signed in, the sheet closes and the chip shows the name: ' + JSON.stringify(r));
      await run(`await JellyAuth.signOut();`);
      return 'signed in as ' + r.name;
    } finally {
      await send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
      await run(`localStorage.removeItem('jd_session');`);
    }
  });

  await step('no uncaught errors', async () => {
    check(!cdp.errors.length, cdp.errors.length + ' error(s):\n    ' + cdp.errors.join('\n    '));
  });

  cdp.close(); b.proc.kill(); server.close();
  try { fs.rmSync(b.dir, { recursive: true, force: true }); } catch (e) {}
  const failed = results.filter((r) => !r.ok).length;
  console.log(failed ? '\n' + failed + ' of ' + results.length + ' checks failed' : '\nAll ' + results.length + ' checks passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
