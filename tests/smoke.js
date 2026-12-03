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

  await step('first launch: the egg alone, no sign-in sheet', async () => {
    const r = await run(`return { body: document.body.className, online: Online.enabled, ver: window.JELLY_VERSION };`);
    check(/egg-open/.test(r.body) && !/auth-open/.test(r.body), 'expected the egg and no sign-in sheet, got "' + r.body + '"');
    check(!r.online, 'Firebase should be blocked in the test');
    await run(`document.getElementById('egg-hatch').click();
      await __until(() => !document.getElementById('egg-ok').classList.contains('hidden')); document.getElementById('egg-ok').click();`);
    const s = await run(`return { body: document.body.className, save: JSON.parse(localStorage.jd_pets) };`);
    check(s.body === 'map-open', 'after hatching only the map should be open, got "' + s.body + '"');
    check(Object.keys(s.save.owned).length === 1, 'one pet should be saved');
    const asked = await run(`localStorage.jd_ran = '1'; ReefMap.open(); const on = document.body.classList.contains('auth-open');
      document.getElementById('btn-guest').click(); return on;`);
    check(asked, 'after the first run, opening the map should offer sign-in');
    return 'build ' + r.ver;
  });

  await step('map: tabs open their sheets, places select then enter', async () => {
    await run(`
      const tab = (t) => document.querySelector('#tabbar [data-tab="' + t + '"]').click();
      const spot = (go) => document.querySelector('#map .spot[data-go="' + go + '"]');
      tab('nursery'); await __until(() => document.body.classList.contains('pets-open')); document.getElementById('pets-close').click();
      tab('shop'); await __until(() => document.body.classList.contains('style-open')); document.getElementById('style-close').click();
      tab('profile'); await __until(() => document.body.classList.contains('auth-open')); document.getElementById('btn-guest').click();
      await __until(() => document.querySelector('#tabbar [aria-selected="true"]').dataset.tab === 'map', 2000); // closing a sheet comes back to the Map tab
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
      return { score, after: J.state, best: +localStorage.jd_best };`);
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
      Pets.addPearls(30); StyleShop.open(); // every hat costs 25 pearls or less
      const tiles = () => [...document.querySelectorAll('#style-hats .tile')];
      const eyeTiles = () => [...document.querySelectorAll('#style-eyes .tile')];
      const buy = document.getElementById('style-buy'), msg = () => document.getElementById('style-msg').textContent;
      const price = (t) => +t.getAttribute('aria-label').match(/([0-9]+) pearls/)[1];
      const before = Pets.state.pearls; tiles()[1].click(); // a tap only tries it on
      const tried = Pets.state.pearls === before && !(Pets.current().style || {}).hat && /Buy for/.test(buy.textContent);
      // a hat and eyewear together: the Buy button adds both prices up
      const sum = price(tiles()[1]) + price(eyeTiles()[1]); eyeTiles()[1].click();
      const both = msg() === 'Trying on 2 items' && (sum > before ? buy.textContent.includes('Need ' + (sum - before) + ' more') : buy.textContent.includes(String(sum)));
      // Done with unbought items on puts the worn outfit back
      document.getElementById('style-close').click();
      const reverted = document.body.classList.contains('style-open') && /not bought/.test(msg()) && !(Pets.current().style || {}).hat && document.getElementById('style-bar').classList.contains('hidden');
      tiles()[1].click(); buy.click();
      const bought = Pets.state.pearls < before && !!(Pets.current().style || {}).hat && /bought/.test(msg());
      const one = (id) => document.querySelectorAll('#' + id + ' .note.wearing').length === 1;
      const wearing = one('style-hats') && one('style-eyes');
      const locked = [...document.querySelectorAll('#style .tile')].every((t) => { const l = t.getAttribute('aria-label') || '';
        const m = l.match(/([0-9]+) pearls/); return !m || /owned|wearing/.test(l) || t.classList.contains('poor') === (+m[1] > Pets.state.pearls); });
      Pets.state.pearls = 0; tiles()[tiles().length - 1].click();
      const refused = !buy.disabled && /more pearl/.test(buy.textContent); buy.click();
      const hint = /earn more pearls/.test(msg());
      StyleShop.close();
      return { tried, both, reverted, bought, wearing, locked, refused, hint, pearls: Pets.state.pearls };`);
    check(r.tried, 'tapping a hat should try it on without taking pearls');
    check(r.both, 'trying a hat and eyewear should add up both prices');
    check(r.reverted, 'Done with unbought items should put the worn outfit back');
    check(r.bought, 'Buy should take pearls and put the hat on');
    check(r.wearing, 'each category should show exactly one Wearing caption');
    check(r.locked, 'items costing more than the balance should be locked');
    check(r.refused && r.hint && r.pearls === 0, 'buying with no pearls should be refused with a hint');
  });

  await step('Pet Nursery: hatch and switch pets', async () => {
    const r = await run(`Pets.addPearls(100); Pets.open(); document.getElementById('pet-hatch').click();
      // the egg screen cracks open by itself, then "Say hello" goes back to the Nursery
      await __until(() => !document.getElementById('egg-ok').classList.contains('hidden'), 8000);
      const title = document.getElementById('egg-title').textContent;
      document.getElementById('egg-ok').click();
      document.getElementById('pet-use').click(); const sel = Pets.state.selected; Pets.close();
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
    check(r.body === 'map-open', 'returning player should land on the map only, got "' + r.body + '"');
  });

  await step('online (local stand-in): friend room, paste code, chat and filter, fight, back to lobby', async () => {
    await run(`localStorage.removeItem('jd_localnet'); localStorage.jd_mode = 'duel';`);
    await go(base + '/__two.html');
    const r = await run(`
      const [A, B] = ['A', 'B'].map((id) => document.getElementById(id).contentWindow);
      await __until(() => A.__jelly && B.__jelly && A.Online.uid && B.Online.uid);
      await A.Online.ready; await B.Online.ready;
      const $ = (w, id) => w.document.getElementById(id);
      for (const w of [A, B]) { w.ReefMap.close(); w.__jelly.press(); }
      $(A, 'lobby-create').click();
      const code = (await __until(() => $(A, 'lobby-code-line').querySelector('b'))).textContent;
      { // paste the code the way a friend might: inside a message, letters spaced out
        const dt = new B.DataTransfer(); dt.setData('text/plain', 'Room code ' + code.split('').join(' ') + ' join me!');
        $(B, 'lobby-code').dispatchEvent(new B.ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
        if ($(B, 'lobby-code').value !== code) throw new Error('pasted code came out as ' + $(B, 'lobby-code').value);
      }
      $(B, 'lobby-join').click();
      await __until(() => $(A, 'lobby-players').children.length === 2);
      A.document.querySelectorAll('#lobby-phrases button')[0].click(); // chat is preset phrases: [0] is 'Hi!'
      await __until(() => /Hi!/.test($(B, 'lobby-chat').textContent));
      // typed chat: rude words are starred out, contact details are not sent
      $(B, 'lobby-say').value = 'call me 0917 123 4567'; $(B, 'lobby-send').click();
      if (!/Not sent/.test($(B, 'lobby-safe').textContent)) throw new Error('a phone number was not blocked');
      $(B, 'lobby-say').value = 'what the fuck, good luck'; $(B, 'lobby-send').click();
      await __until(() => $(A, 'lobby-chat').textContent.includes('what the ****, good luck'));
      if (/0917/.test($(A, 'lobby-chat').textContent)) throw new Error('a phone number reached the other player');
      // The host (A) starts the fight, and only once B is ready.
      const early = $(A, 'lobby-start').disabled && !$(A, 'lobby-start').classList.contains('hidden');
      $(B, 'lobby-ready').click();
      await __until(() => !$(A, 'lobby-start').disabled);
      if (!early || !$(B, 'lobby-start').classList.contains('hidden')) throw new Error('only the host should have Start, and only once all are ready');
      await new Promise((ok) => setTimeout(ok, 600));
      if (A.__jelly.net.phase !== 'lobby') throw new Error('the fight should wait for the host');
      $(A, 'lobby-start').click();
      await __until(() => A.__jelly.net && A.__jelly.net.phase === 'live' && B.__jelly.net.phase === 'live', 8000);
      __pilot(A, true);
      await __until(() => A.__jelly.match.over && B.__jelly.match.over, 30000);
      __pilot(A, false);
      const ra = A.__jelly.match.result, rb = B.__jelly.match.result;
      await __until(() => A.__jelly.state === 2);
      await new Promise((ok) => setTimeout(ok, 1500));
      A.__jelly.press(); B.__jelly.press();
      await __until(() => A.document.body.classList.contains('lobby-open') && B.document.body.classList.contains('lobby-open'));
      await __until(() => $(A, 'lobby-players').children.length === 2 && !/fight/.test($(A, 'lobby-players').textContent), 5000);
      return { code, ra, rb, chat: $(A, 'lobby-chat').textContent };`);
    check(r.ra.win !== r.rb.win || (r.ra.draw && r.rb.draw), 'both players should agree on the winner: ' + JSON.stringify([r.ra, r.rb]));
    check(/Hi!/.test(r.chat), 'chat should still be there after the fight');
    return 'room ' + r.code + ', A ' + (r.ra.win ? 'won' : 'lost');
  });

  await step('online (local stand-in): host removes a player, who cannot rejoin', async () => {
    await run(`localStorage.removeItem('jd_localnet'); localStorage.jd_mode = 'duel';`);
    await go(base + '/__two.html');
    const r = await run(`
      const [A, B] = ['A', 'B'].map((id) => document.getElementById(id).contentWindow);
      await __until(() => A.__jelly && B.__jelly && A.Online.uid && B.Online.uid);
      await A.Online.ready; await B.Online.ready;
      const $ = (w, id) => w.document.getElementById(id);
      for (const w of [A, B]) { w.ReefMap.close(); w.__jelly.press(); }
      $(A, 'lobby-create').click();
      const code = (await __until(() => $(A, 'lobby-code-line').querySelector('b'))).textContent;
      $(B, 'lobby-code').value = code; $(B, 'lobby-join').click();
      await __until(() => $(A, 'lobby-players').children.length === 2);
      if (B.document.querySelector('.lobby-kick')) throw new Error('only the host gets Remove buttons');
      A.document.querySelector('.lobby-kick').click();
      await __until(() => /removed you/.test($(B, 'lobby-msg').textContent));
      await __until(() => $(A, 'lobby-players').children.length === 1);
      $(B, 'lobby-code').value = code; $(B, 'lobby-join').click();
      await __until(() => /removed you/.test($(B, 'lobby-msg').textContent) && !$(B, 'lobby-pick').classList.contains('hidden'));
      await new Promise((ok) => setTimeout(ok, 400));
      return { left: $(A, 'lobby-players').children.length, msg: $(B, 'lobby-msg').textContent };`);
    check(r.left === 1, 'the removed player should stay out of the room');
    return r.msg;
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
