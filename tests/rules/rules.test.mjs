// The database rules (database.rules.json), checked in the Firebase emulator:
//  1. rule by rule: what each kind of player may and may not do;
//  2. the web game's real online.js: friend room, quick match, computer rivals;
//  3. the phone app's real online.ts (APP_SRC, default ../jelly-drift-native), and the two together;
//  4. worker.js against the same database: rating only signed-in accounts, no fake 'bot' seats,
//     and the hourly tidy-up;
//  5. worker.js /api/forget ("Delete everything") against the database and the auth emulator.
// Run from tests/rules: npm install, then npm test (needs Java for the emulator).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import compat from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/database';
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, signInAnonymously } from 'firebase/auth';
import {
  getDatabase, connectDatabaseEmulator, ref, get, set, update, remove, runTransaction, onValue, onChildAdded,
  onChildChanged, onDisconnect, query, orderByChild, endAt, limitToFirst,
} from 'firebase/database';
import * as esbuild from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.join(here, '..', '..');
const require = createRequire(import.meta.url);
const PROJECT = 'demo-jelly-drift', NS = PROJECT; // the namespace rules-unit-testing uses
const [DB_HOST, DB_PORT] = (process.env.FIREBASE_DATABASE_EMULATOR_HOST || '127.0.0.1:9123').split(':');
const AUTH_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9124';
const DB_URL = `http://${DB_HOST}:${DB_PORT}?ns=${NS}`;
const VER = 308;
const APP_SRC = process.env.APP_SRC || path.join(repo, '..', 'jelly-drift-native');
// app builds from before src/net/guards.ts (QA BUG-001) crash on junk room data; the rules now refuse it
const APP_GUARDED = fs.existsSync(path.join(APP_SRC, 'src', 'net', 'guards.ts'));

let passed = 0, failed = 0;
const results = [];
async function check(name, fn) {
  try { await fn(); passed++; results.push('ok   ' + name); } catch (e) { failed++; results.push('FAIL ' + name + ' — ' + (e && e.message ? e.message.split('\n')[0] : e)); }
}
const ok = (v, msg) => { if (!v) throw new Error(msg || 'expected true'); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = 8000, what = 'condition') {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await fn()) return; await sleep(50); }
  throw new Error('timed out waiting for ' + what);
}

const env = await initializeTestEnvironment({
  projectId: PROJECT,
  database: { host: DB_HOST, port: +DB_PORT, rules: fs.readFileSync(process.env.RULES || path.join(repo, 'database.rules.json'), 'utf8') },
});
const as = (uid) => env.authenticatedContext(uid).database();
const anon = () => env.unauthenticatedContext().database();
const seed = (fn) => env.withSecurityRulesDisabled((c) => fn(c.database()));
// read a path as the database's owner (withSecurityRulesDisabled doesn't hand values back)
const peek = async (p) => { let v; await seed((db) => db.ref(p).once('value').then((x) => { v = x.val(); })); return v; };

// ---------- 1. rule by rule ----------
async function ruleChecks() {
  await env.clearDatabase();
  const A = as('alice'), B = as('bob'), C = as('carol'), D = as('dave');

  await check('users: own save with jd_* text and at', () => assertSucceeds(A.ref('users/alice/save').set({ jd_pets: '{}', jd_streak: '{"n":1}', at: 1 })));
  await check('users: someone else\'s save, read or write', async () => { await assertFails(B.ref('users/alice/save').once('value')); await assertFails(B.ref('users/alice/save').set({ jd_pets: '{}' })); });
  await check('users: wrong shapes (number value, non-jd key, other branch)', async () => {
    await assertFails(A.ref('users/alice/save').set({ jd_pets: 5 }));
    await assertFails(A.ref('users/alice/save').set({ evil: 'x' }));
    await assertFails(A.ref('users/alice/other').set('x'));
    await assertFails(A.ref('users/alice/save/jd_pets').set('x'.repeat(100001)));
  });
  await check('not signed in: nothing', async () => { await assertFails(anon().ref('ratings/alice').once('value')); await assertFails(anon().ref('rooms/cABCD').once('value')); });
  await check('ratings: readable, never writable by players', async () => { await assertSucceeds(A.ref('ratings/bob').once('value')); await assertFails(A.ref('ratings/alice').set({ r: 3000, n: 99 })); });
  await check('open slot: right shape only', async () => {
    await assertSucceeds(A.ref('open/duel-v308').set({ id: 'rX', ts: 1, n: 1, host: 'alice-s1' }));
    await assertFails(A.ref('open/duel-v308').set({ junk: 1 }));
  });
  await check('rooms: can\'t be listed', () => assertFails(A.ref('rooms').once('value')));

  const T1 = String(Date.now() + 3500), T2 = String(Date.now() + 4500);
  const entry = (id, extra) => ({ id, name: 'Sunny Jelly', pet: { id: 0, stage: 0 }, team: 0, ...extra });
  const room = { ts: Date.now(), ver: VER, mode: 'duel', cap: 4, host: 'alice-s1', code: 'ABCD', p: { 'alice-s1': { name: 'Sunny Jelly', pet: { id: 0, stage: 0, style: null }, j: Date.now(), ready: false, here: true, ver: VER } } };
  await check('rooms: open one as its host', () => assertSucceeds(A.ref('rooms/cABCD').set(room)));
  await check('rooms: open one as someone else', () => assertFails(B.ref('rooms/cWXYZ').set({ ...room, host: 'alice-s1' })));
  await check('rooms: read one by its id', () => assertSucceeds(B.ref('rooms/cABCD').once('value')));
  await check('rooms: a guest can\'t overwrite or delete the room', async () => { await assertFails(B.ref('rooms/cABCD').remove()); await assertFails(B.ref('rooms/cABCD').set({ ...room, host: 'bob-s2' })); await assertFails(B.ref('rooms/cABCD/host').set('bob-s2')); });
  const bobSeat = { name: 'Brave Tang', pet: { id: 3, stage: 1, style: null }, j: Date.now(), ready: false, here: true, ver: VER };
  await check('seat: take, ready, leave your own', async () => {
    await assertSucceeds(B.ref('rooms/cABCD/p/bob-s2').set(bobSeat));
    await assertSucceeds(B.ref('rooms/cABCD/p/bob-s2/ready').set(true));
    await assertSucceeds(B.ref('rooms/cABCD/p/bob-s2').update({ ready: false, here: false }));
  });
  await check('seat: not someone else\'s, not in a room that isn\'t there, not a long name', async () => {
    await assertFails(B.ref('rooms/cABCD/p/alice-s1/ready').set(true));
    await assertFails(B.ref('rooms/cNONE/p/bob-s2').set(bobSeat));
    await assertFails(B.ref('rooms/cABCD/p/bob-s9').set({ ...bobSeat, name: 'x'.repeat(25) }));
  });
  await check('friend room: only the host starts, writes the line-up, kicks', async () => {
    await assertFails(B.ref('rooms/cABCD/start').set({ at: 9, seed: 1, host: 'bob-s2', roster: [] }));
    await assertFails(B.ref('rooms/cABCD/fights/' + T1).set({ mode: 'duel', host: 'bob-s2', roster: [entry('bob-s2')] }));
    await assertFails(B.ref('rooms/cABCD/kick/alice-s1').set(true));
    await assertSucceeds(A.ref('rooms/cABCD').update({ ts: Date.now() }));
    await assertSucceeds(A.ref('rooms/cABCD/fights/' + T1).set({ mode: 'duel', host: 'alice-s1', roster: [entry('alice-s1'), entry('bob-s2', { team: 1 })] }));
    await assertSucceeds(A.ref('rooms/cABCD/start').set({ at: +T1, seed: 1, host: 'alice-s1', roster: [entry('alice-s1'), entry('bob-s2', { team: 1 })] }));
    await assertFails(A.ref('rooms/cABCD/fights/' + T1).set({ mode: 'duel', host: 'alice-s1', roster: [entry('alice-s1')] }));
  });
  await check('fight reports: your own; computer rivals only by the host', async () => {
    await assertSucceeds(B.ref('rooms/cABCD/s/' + T1).update({ 'bob-s2': { y: 1, d: 10, t: 1, s: 0, a: 1, w: 0 } }));
    await assertFails(B.ref('rooms/cABCD/s/' + T1 + '/alice-s1').set({ d: 1 }));
    await assertFails(B.ref('rooms/cABCD/s/' + T1 + '/bot0').set({ d: 1 }));
    await assertFails(D.ref('rooms/cABCD/s/' + T1 + '/bot7').set({ d: 1 }));
    await assertSucceeds(A.ref('rooms/cABCD/s/' + T1).update({ bot0: { d: 5 }, 'alice-s1': { d: 5 } }));
  });
  await check('host kicks a guest', async () => { await assertSucceeds(A.ref('rooms/cABCD/kick/bob-s2').set(true)); await assertSucceeds(A.ref('rooms/cABCD/p/bob-s2').remove()); });

  // public room: a waiting guest may start it when the host's phone is silent (stand-in)
  await seed((db) => db.ref('rooms/rPUB').set({ ...room, code: '', host: 'alice-s1' }));
  await check('public room: a guest stands in to start, then swims the computer rivals', async () => {
    await assertSucceeds(C.ref('rooms/rPUB/p/carol-s3').set({ ...bobSeat, name: 'Lucky Goby' }));
    await assertSucceeds(C.ref('rooms/rPUB').update({ ts: Date.now() }));
    await assertSucceeds(C.ref('rooms/rPUB/fights/' + T2).set({ mode: 'team', host: 'carol-s3', roster: [entry('carol-s3'), entry('bot0', { bot: true, team: 1 })] }));
    await assertSucceeds(C.ref('rooms/rPUB/start').set({ at: +T2, seed: 1, host: 'carol-s3', roster: [entry('carol-s3'), entry('bot0', { bot: true, team: 1 })] }));
    await assertSucceeds(C.ref('rooms/rPUB/s/' + T2 + '/bot0').set({ d: 3 }));
    await assertFails(D.ref('rooms/rPUB/s/' + T2 + '/bot0').set({ d: 3 }));
    await assertFails(C.ref('rooms/rPUB').remove());
  });
  // QA BUG-018: junk and spam in public rooms is refused; the game's own writes still go through
  await check('public room: junk is refused (far-future ts, junk start/fights, stuffed or petless seats, late-made seats, junk reports)', async () => {
    await assertFails(C.ref('rooms/rPUB/ts').set(9e15));
    await assertSucceeds(C.ref('rooms/rPUB/ts').set(Date.now()));
    await assertFails(D.ref('rooms/rPUB/start').set({ at: 'x', roster: 'junk' }));
    await assertFails(D.ref('rooms/rPUB/start').set({ at: Date.now() + 3500, seed: 1, host: 'dave-s4', roster: [{ id: 'dave-s4', name: 'x'.repeat(50000), pet: { id: 0 } }] }));
    await assertFails(D.ref('rooms/rPUB/fights/' + (Date.now() + 9000)).set({ mode: 'duel', host: 'dave-s4', roster: 'junk' }));
    await assertFails(D.ref('rooms/rPUB/fights/abc').set({ mode: 'duel', host: 'dave-s4', roster: [entry('dave-s4')] }));
    await assertFails(D.ref('rooms/rPUB/p/dave-s4').set({ ...bobSeat, pet: null }));
    await assertFails(D.ref('rooms/rPUB/p/dave-s4').set({ ...bobSeat, junk: 'x'.repeat(50000) }));
    await assertFails(D.ref('rooms/rPUB/p/dave-s4').set({ ...bobSeat, j: 0 })); // jumping the queue
    await assertSucceeds(D.ref('rooms/rPUB/p/dave-s4').set({ ...bobSeat, j: Date.now() }));
    await assertFails(D.ref('rooms/rPUB/p/dave-s4/j').set(0));
    await assertSucceeds(D.ref('rooms/rPUB/p/dave-s4/ready').set(true));
    await assertFails(D.ref('rooms/rPUB/s/' + T2 + '/dave-s4').set({ d: 1, junk: 'x'.repeat(50000) }));
    await assertFails(D.ref('rooms/rPUB/junk').set('x'));
  });
  await check('open slot: only its host keeps or closes it; others may join it (+1) or take it over once quiet', async () => {
    const now = Date.now();
    await seed((db) => db.ref('open/duel-v308').set({ id: 'rA', ts: now, n: 1, host: 'alice-s1' }));
    await assertFails(D.ref('open/duel-v308').set({ id: 'rFAKE', ts: now, n: 1, host: 'dave-s4' }));
    await assertFails(D.ref('open/duel-v308').remove());
    await assertFails(D.ref('open/duel-v308').set({ id: 'rA', ts: now, n: 5, host: 'alice-s1' }));
    await assertSucceeds(B.ref('open/duel-v308').set({ id: 'rA', ts: now, n: 2, host: 'alice-s1' }));
    await assertSucceeds(A.ref('open/duel-v308').set({ id: 'rA', ts: now + 1, n: 2, host: 'alice-s1' }));
    await seed((db) => db.ref('open/duel-v308').set({ id: 'rA', ts: now - 20000, n: 1, host: 'alice-s1' }));
    await assertFails(D.ref('open/duel-v308').set({ id: 'rD', ts: now, n: 1, host: 'alice-s1' })); // can't open one in someone else's name
    await assertSucceeds(D.ref('open/duel-v308').set({ id: 'rD', ts: now, n: 1, host: 'dave-s4' }));
    await assertSucceeds(D.ref('open/duel-v308').remove());
  });

  const say = (db, key, m) => db.ref('rooms/cABCD/chat/' + key).set(m);
  await check('chat: a public room takes phrases, never typed words (strangers: phrases only)', async () => {
    await assertSucceeds(C.ref('rooms/rPUB/chat/q1').set({ u: 'carol-s3', n: 'Lucky Goby', p: 0 }));
    await assertFails(C.ref('rooms/rPUB/chat/q2').set({ u: 'carol-s3', n: 'Lucky Goby', t: 'hello' }));
  });
  await check('chat: phrases and plain typing as yourself (friend room)', async () => {
    await assertSucceeds(say(B, 'k1', { u: 'bob-s2', n: 'Brave Tang', p: 3 }));
    await assertSucceeds(say(B, 'k2', { u: 'bob-s2', n: 'Brave Tang', t: 'see you at the rock' }));
  });
  await check('chat: not as someone else, not twice under one key, not in a missing room', async () => {
    await assertFails(say(B, 'k3', { u: 'alice-s1', n: 'Sunny Jelly', p: 1 }));
    await assertFails(say(B, 'k1', { u: 'bob-s2', n: 'Brave Tang', p: 4 }));
    await assertFails(B.ref('rooms/cNONE/chat/k1').set({ u: 'bob-s2', n: 'Brave Tang', p: 1 }));
  });
  // the database and the game block the same typed texts (chat-rules.js BLOCK and BLOCK_DB)
  const chat = require(path.join(repo, 'rules', 'chat-rules.js'));
  const texts = ['see you at the rock', 'see www.reef.com', 'visit reef.com', 'reef.com!', 'reef.common', 'me@mail.com', '@reefking hi', 'hi @reefking',
    'hi @ home', 'call 0917 123 4567', 'my score 123456', 'http://x', 'lol.io is fun', 'e-mail me', 'go go go'];
  let k = 10;
  for (const t of texts) {
    await check('chat: database agrees with the game on "' + t + '"', async () => {
      const gameBlocks = !chat.allowed({ u: 'bob-s2', n: 'Brave Tang', t }, true); // cABCD is a friend room
      const p = say(B, 'k' + k++, { u: 'bob-s2', n: 'Brave Tang', t });
      if (gameBlocks) await assertFails(p); else await assertSucceeds(p);
    });
  }
}

// ---------- 2. the web game's online.js ----------
function webClient(name) {
  const app = compat.initializeApp({ apiKey: 'demo-key', projectId: PROJECT, databaseURL: `https://${NS}.firebaseio.com` }, name);
  app.auth().useEmulator('http://' + AUTH_HOST, { disableWarnings: true });
  app.database().useEmulator(DB_HOST, +DB_PORT);
  const store = new Map();
  const window = {
    JELLY_VERSION: VER,
    Creatures: { SPECIES: Array.from({ length: 48 }, (_, id) => ({ id, stages: 4 })) },
    JellyFirebase: Promise.resolve({ auth: () => app.auth(), database: () => app.database() }),
    sessionStorage: { getItem: (k) => store.get(k) || null, setItem: (k, v) => store.set(k, String(v)) },
  };
  window.window = window;
  const ctx = vm.createContext({ window, location: { search: '', protocol: 'http:', hostname: 'localhost' }, sessionStorage: window.sessionStorage, console, setTimeout, clearTimeout, setInterval, clearInterval, Promise, fetch: () => Promise.reject(new Error('no rating server in tests')) });
  for (const f of ['chat-rules.js', 'guards.js', 'rating.js', 'online.js']) vm.runInContext(fs.readFileSync(path.join(repo, 'www', f), 'utf8'), ctx, { filename: f });
  return { Online: window.Online, app };
}

// ---------- 3. the phone app's online.ts ----------
async function loadAppOnline() {
  const entry = path.join(APP_SRC, 'src', 'net', 'online.ts');
  if (!fs.existsSync(entry)) return null;
  const out = path.join(here, '.build', 'app-online.mjs');
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, alias: { '@': path.join(APP_SRC, 'src') }, logLevel: 'error' });
  return import(pathToFileURL(out).href + '?t=' + Date.now());
}
// the same as the app's net/fbBackend.ts, on Node
function appBackend(name) {
  const app = initializeApp({ apiKey: 'demo-key', projectId: PROJECT, databaseURL: `https://${NS}.firebaseio.com` }, name);
  const auth = getAuth(app); connectAuthEmulator(auth, 'http://' + AUTH_HOST, { disableWarnings: true });
  const db = getDatabase(app); connectDatabaseEmulator(db, DB_HOST, +DB_PORT);
  const seat = Math.random().toString(36).slice(2, 8).padEnd(6, '0');
  return async () => {
    if (!auth.currentUser) await signInAnonymously(auth);
    let offset = 0;
    onValue(ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
    const r = (p) => ref(db, p);
    return {
      get uid() { return auth.currentUser.uid + '-' + seat; },
      now: () => Date.now() + offset,
      set: (p, v) => set(r(p), v), remove: (p) => remove(r(p)), update: (p, v) => update(r(p), v),
      get: (p) => get(r(p)).then((s) => s.val()),
      tx: (p, fn) => runTransaction(r(p), fn).then((t) => t.snapshot.val()),
      on(p, cb) { return onValue(r(p), (s) => cb(s.val())); },
      onChild(p, cb) { const a = onChildAdded(r(p), (s) => cb(s.key, s.val())); const c = onChildChanged(r(p), (s) => cb(s.key, s.val())); return () => { a(); c(); }; },
      dropOnDisconnect: (p) => { void onDisconnect(r(p)).remove(); },
      // what the app does today: with rooms unlistable this is turned down, quietly
      sweep(p, before) { get(query(r(p), orderByChild('ts'), endAt(before), limitToFirst(5))).then((s) => s.forEach((c) => { void remove(c.ref); })).catch(() => {}); },
    };
  };
}

// a player: their online module, and what it has been told
function player(Online, name) {
  const seen = { lobby: null, chat: [], start: null, none: null, states: {} };
  const me = { name, pet: { id: 0, stage: 0, style: null } };
  const h = {
    lobby: (i) => { seen.lobby = i; }, chat: (m) => { seen.chat.push(m); }, start: (i) => { seen.start = i; },
    none: (w) => { seen.none = w; }, state: (id, v) => { seen.states[id] = v; },
    bot: (taken) => ({ name: 'Rival ' + taken.size, pet: { id: 1, stage: 0, style: null } }),
  };
  return { Online, seen, me, h, join: (how, mode = 'duel', cap = 4) => Online.join(how, mode, cap, me, h) };
}

// a friend room from creating it to playing again and leaving; then quick match; then rivals
async function flows(label, makeA, makeB) {
  await env.clearDatabase();
  const A = player(await makeA(), 'Sunny Jelly'), B = player(await makeB(), 'Brave Tang');
  await A.Online.ready; await B.Online.ready;
  await check(label + ': both reach the database', () => ok(A.Online.enabled && B.Online.enabled, 'online is off'));

  await check(label + ': friend room — create, join by code, chat, ready, start, swim, play again', async () => {
    A.join({ kind: 'create' });
    await until(() => A.seen.lobby && A.seen.lobby.code, 8000, 'host lobby');
    B.join({ kind: 'code', code: A.seen.lobby.code });
    await until(() => B.seen.lobby && B.seen.lobby.players.length === 2 && A.seen.lobby.players.length === 2, 8000, 'both seated');
    ok(A.Online.say(1), 'phrase not sent'); await sleep(1100);
    ok(B.Online.sayText('see you at the rock'), 'typed not sent');
    await until(() => A.seen.chat.some((m) => m.typed && !m.mine) && B.seen.chat.some((m) => !m.typed && !m.mine), 8000, 'chat both ways');
    B.Online.setReady(true);
    await until(() => A.seen.lobby.canStart, 8000, 'start offered');
    ok(A.Online.start(false), 'host could not start');
    await until(() => A.seen.start && B.seen.start, 8000, 'start reached both');
    await sleep(200);
    A.Online.send({ [A.Online.uid]: { y: 1, v: 0, d: 50, t: A.Online.now(), s: 0, a: 1, w: 0 } });
    B.Online.send({ [B.Online.uid]: { y: 2, v: 0, d: 60, t: B.Online.now(), s: 0, a: 1, w: 0 } });
    await until(() => A.seen.states[B.Online.uid] && B.seen.states[A.Online.uid], 8000, 'states both ways');
    ok(A.Online.backToLobby() && B.Online.backToLobby(), 'back to lobby');
    await until(() => A.seen.lobby.players.length === 2 && !A.seen.none && !B.seen.none, 8000, 'same room again');
  });
  await check(label + ': both leave → no seats left behind', async () => {
    const code = A.seen.lobby.code;
    A.Online.cancel(); B.Online.cancel();
    await sleep(500);
    const v = await peek('rooms/c' + code + '/p');
    ok(!v || !Object.keys(v).length, 'seats left behind: ' + JSON.stringify(v));
  });
  await check(label + ': kicked guest is taken out and can\'t come back with the code', async () => {
    A.seen.lobby = null; B.seen.lobby = null; B.seen.none = null;
    A.join({ kind: 'create' });
    await until(() => A.seen.lobby && A.seen.lobby.code, 8000, 'host lobby');
    const code = A.seen.lobby.code;
    B.join({ kind: 'code', code });
    await until(() => A.seen.lobby.players.length === 2, 8000, 'guest seated');
    ok(A.Online.kick(B.Online.uid), 'kick refused');
    await until(() => B.seen.none === 'kicked', 8000, 'guest told');
    B.seen.none = null; B.join({ kind: 'code', code });
    await until(() => B.seen.none === 'kicked', 8000, 'rejoin refused');
    A.Online.cancel(); B.Online.cancel(); await sleep(300);
  });
  if (/app/.test(label) && !APP_GUARDED) results.push('skip ' + label + ': junk check (this app build has no guards.ts)');
  else await check(label + ': junk from a stranger (a petless seat, a broken start) is ignored by the host', async () => {
    A.seen.start = null; A.seen.lobby = null; A.seen.none = null;
    A.join({ kind: 'public' });
    await until(() => A.seen.lobby, 8000, 'in a public room');
    const slot = Object.values((await peek('open')) || {}).find((s) => s && s.host === A.Online.uid);
    ok(slot, 'no open slot');
    // written as the database's owner: what an older, unchecked database (or a hole) would let through
    await seed((db) => db.ref('rooms/' + slot.id).update({ 'p/evil-zzzzzz': { name: { x: 1 }, pet: null, j: 1, ver: VER, here: true }, start: { at: 'x', roster: 'junk' } }));
    await sleep(800);
    ok(!A.seen.start && !A.seen.none, 'the broken start was used: ' + JSON.stringify(A.seen.start || A.seen.none));
    const evil = A.seen.lobby && A.seen.lobby.players.find((p) => p.id === 'evil-zzzzzz');
    ok(!evil || (evil.pet && typeof evil.pet.id === 'number' && typeof evil.name === 'string'), 'a bad seat reached the lobby as it was: ' + JSON.stringify(evil));
    await seed((db) => db.ref('rooms/' + slot.id).update({ start: null, 'p/evil-zzzzzz': null }));
    A.Online.cancel(); await sleep(300);
  });
  await check(label + ': quick match — two players meet and it starts when the guest is ready', async () => {
    A.seen.start = B.seen.start = null; A.seen.lobby = B.seen.lobby = null; A.seen.none = B.seen.none = null;
    A.join({ kind: 'public' });
    await until(() => A.seen.lobby, 8000, 'first player in');
    B.join({ kind: 'public' });
    await until(() => B.seen.lobby && B.seen.lobby.players.length === 2, 8000, 'second player in the same room');
    // strangers: a phrase goes through; typed words never reach the other player
    const before = A.seen.chat.length;
    B.Online.sayText('hello stranger');
    await sleep(1100);
    ok(B.Online.say(0), 'phrase not sent');
    await until(() => A.seen.chat.slice(before).some((m) => !m.typed && !m.mine), 8000, 'phrase in a public room');
    await sleep(300);
    ok(!A.seen.chat.slice(before).some((m) => m.typed), 'typed words reached a stranger');
    B.Online.setReady(true);
    await until(() => A.seen.start && B.seen.start, 12000, 'public start');
    A.Online.cancel(); B.Online.cancel(); await sleep(300);
  });
  await check(label + ': alone against computer rivals — host reports the rivals\' swims', async () => {
    A.seen.start = null; A.seen.lobby = null;
    A.join({ kind: 'create' });
    await until(() => A.seen.lobby, 8000, 'lobby');
    ok(A.Online.start(true), 'could not start with rivals');
    await until(() => A.seen.start, 8000, 'start');
    const bot = A.seen.start.roster.find((e) => e.bot);
    ok(bot, 'no rival in the line-up');
    await A.Online.send({ [A.Online.uid]: { d: 5, t: A.Online.now(), a: 1 }, [bot.id]: { d: 6, t: A.Online.now(), a: 1 } });
    await sleep(500);
    const id = 'c' + A.seen.lobby.code;
    const s = await peek('rooms/' + id + '/s/' + A.seen.start.at);
    ok(s && s[bot.id] && s[A.Online.uid], 'reports not saved: ' + JSON.stringify(s));
    A.Online.cancel(); await sleep(300);
  });
}

// ---------- 4. worker.js ----------
async function workerChecks() {
  await env.clearDatabase();
  // worker.js talks REST with the database secret; here the same requests go to the emulator as its owner
  const realFetch = globalThis.fetch;
  globalThis.fetch = (u, opts = {}) => {
    const url = new URL(String(u));
    if (!/firebasedatabase\.app$/.test(url.hostname)) return realFetch(u, opts);
    url.searchParams.delete('auth');
    url.searchParams.set('ns', NS);
    const headers = { ...(opts.headers || {}), Authorization: 'Bearer owner' };
    const to = `http://${DB_HOST}:${DB_PORT}${url.pathname}?${url.searchParams}`;
    return realFetch(to, { ...opts, headers }).then((r) => { if (process.env.DEBUG) console.log(opts.method || 'GET', to, r.status); return r; });
  };
  const worker = (await import(pathToFileURL(path.join(repo, 'worker.js')).href)).default;
  const envW = { FIREBASE_SECRET: 'test' };
  const rate = (room, at) => worker.fetch(new Request('https://x/api/rate', { method: 'POST', body: JSON.stringify({ room, at }) }), envW).then((r) => r.json());
  const at = Date.now() - 60000, t = at + 40000;
  const good = { d: 5000, s: 12, a: 0, w: 1, t }, beaten = { d: 3000, s: 8, a: 0, w: 0, t };
  await seed(async (db) => {
    await db.ref().update({
      'users/alice/save': { jd_pets: '{}', at: 1 }, 'users/bob/save': { jd_pets: '{}', at: 1 },
      ['rooms/cAAAA/fights/' + at]: { mode: 'duel', host: 'alice-s1', roster: [{ id: 'alice-s1' }, { id: 'bob-s2' }] },
      ['rooms/cAAAA/s/' + at]: { 'alice-s1': good, 'bob-s2': beaten },
      ['rooms/cBBBB/fights/' + at]: { mode: 'duel', host: 'alice-s1', roster: [{ id: 'alice-s1' }, { id: 'bot7' }] },
      ['rooms/cBBBB/s/' + at]: { 'alice-s1': good, bot7: beaten },
      ['rooms/cCCCC/fights/' + at]: { mode: 'duel', host: 'alice-s1', roster: [{ id: 'alice-s1' }, { id: 'guest9-s3' }] },
      ['rooms/cCCCC/s/' + at]: { 'alice-s1': good, 'guest9-s3': beaten },
      'rooms/rOLD': { ts: Date.now() - 7200000, host: 'x-1', code: '' },
      'rooms/rNEW': { ts: Date.now(), host: 'x-1', code: '' },
      'pairs/2020-01-01/a_b': 1,
      'rated/old1': { at: 1, ts: Date.now() - 3 * 86400000, skip: 'x' },
    });
  });
  await check('worker: two signed-in accounts are rated', async () => {
    const v = await rate('cAAAA', at);
    ok(v.changes && v.changes['alice-s1'] && v.changes['bob-s2'], JSON.stringify(v));
    const r = await peek('ratings/alice');
    ok(r && r.r > 1000, 'rating not saved');
  });
  await check('worker: a made-up "bot7" seat never counts', async () => { const v = await rate('cBBBB', at); ok(v.skip, JSON.stringify(v)); });
  await check('worker: a guest (no account save) isn\'t rated', async () => { const v = await rate('cCCCC', at); ok(/sign in/.test(v.skip || ''), JSON.stringify(v)); });
  await check('worker: the hourly tidy removes old rooms, old pair counts and old rated records only', async () => {
    let done; await worker.scheduled({}, envW, { waitUntil: (p) => { done = p; } }); await done;
    const v = await peek('/');
    ok(!v.rooms.rOLD && v.rooms.rNEW && !(v.pairs && v.pairs['2020-01-01']), JSON.stringify({ rooms: Object.keys(v.rooms), pairs: v.pairs && Object.keys(v.pairs) }));
    ok(v.rated && !v.rated.old1 && Object.keys(v.rated).length >= 1, 'rated: ' + JSON.stringify(v.rated && Object.keys(v.rated)));
  });
  globalThis.fetch = realFetch;
}

// ---------- 5. /api/forget: "Delete everything" ----------
async function forgetChecks() {
  await env.clearDatabase();
  const realFetch = globalThis.fetch;
  globalThis.fetch = (u, opts = {}) => {
    const url = new URL(String(u));
    if (!/firebasedatabase\.app$/.test(url.hostname)) return realFetch(u, opts);
    url.searchParams.delete('auth');
    url.searchParams.set('ns', NS);
    return realFetch(`http://${DB_HOST}:${DB_PORT}${url.pathname}?${url.searchParams}`, { ...opts, headers: { ...(opts.headers || {}), Authorization: 'Bearer owner' } });
  };
  const mod = await import(pathToFileURL(path.join(repo, 'worker.js')).href);
  const envW = { FIREBASE_SECRET: 'test' };
  // a stand-in for Google's signing key: tokens signed here, checked by the real verifyIdToken
  const { subtle } = globalThis.crypto;
  const pair = await subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const pub = { ...(await subtle.exportKey('jwk', pair.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const mint = async (claims, kid = 'k1') => {
    const now = Math.floor(Date.now() / 1000);
    const body = enc({ alg: 'RS256', kid, typ: 'JWT' }) + '.' + enc({ iss: 'https://securetoken.google.com/' + PROJECT, aud: PROJECT, iat: now, auth_time: now, exp: now + 3600, firebase: { sign_in_provider: 'anonymous', identities: {} }, user_id: claims.sub, ...claims });
    return body + '.' + Buffer.from(await subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, Buffer.from(body))).toString('base64url');
  };
  const deps = { project: PROJECT, keys: async () => [pub], identity: 'http://' + AUTH_HOST + '/identitytoolkit.googleapis.com', apiKey: 'demo-key' };
  const forget = (token) => mod.forget(new Request('https://x/api/forget', { method: 'POST', headers: token ? { Authorization: 'Bearer ' + token } : {} }), envW, deps)
    .then(async (r) => ({ status: r.status, body: await r.json() }));
  // a real sign-in account in the auth emulator
  const signUp = await realFetch(deps.identity + '/v1/accounts:signUp?key=demo-key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) }).then((r) => r.json());
  const U = signUp.localId, X = 'otheruid';
  const now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
  await seed((db) => db.ref().update({
    ['users/' + U + '/save']: { jd_pets: '{}', at: 1 }, ['users/' + X + '/save']: { jd_pets: '{}', at: 1 },
    ['ratings/' + U]: { r: 1010, n: 1, name: 'Sunny Jelly' }, ['ratings/' + X]: { r: 990, n: 1, name: 'Brave Tang' },
    'rooms/rHOST': { ts: now, host: U + '-s1', code: '', p: { [U + '-s1']: { name: 'Sunny Jelly' }, [X + '-s2']: { name: 'Brave Tang' } } },
    'rooms/cWXYZ': { ts: now, host: X + '-s2', code: 'WXYZ', p: { [U + '-s3']: { name: 'Sunny Jelly' }, [X + '-s2']: { name: 'Brave Tang' } },
      chat: { m1: { u: U + '-s3', n: 'Sunny Jelly', t: 'hi' }, m2: { u: X + '-s2', n: 'Brave Tang', p: 0 } }, kick: { [U + '-s3']: true } },
    'open/duel-v308': { id: 'rHOST', ts: now, n: 1, host: U + '-s1' }, 'open/team-v308': { id: 'rT', ts: now, n: 1, host: X + '-s2' },
    ['pairs/' + day + '/' + [U, X].sort().join('_')]: 1, ['pairs/' + day + '/a_b']: 1,
    'rated/f1': { at: 1, ts: now, changes: { [U + '-s1']: { from: 1000, to: 1010 }, [X + '-s2']: { from: 1000, to: 990 } } },
    'rated/f2': { at: 2, ts: now, changes: { 'a-1': {}, 'b-2': {} } },
  }));
  await check('forget: no token, a forged token, someone else\'s project, or a run-out token → 401, nothing deleted', async () => {
    const good = await mint({ sub: U });
    const forged = good.slice(0, -6) + (good.endsWith('AAAAAA') ? 'BBBBBB' : 'AAAAAA');
    for (const t of [null, 'junk', forged, await mint({ sub: U, aud: 'other' }), await mint({ sub: U, exp: Math.floor(Date.now() / 1000) - 10 }), await mint({ sub: U }, 'unknown-kid')]) {
      const r = await forget(t);
      ok(r.status === 401 && r.body.error && r.body.error.code === 'sign-in', JSON.stringify(r));
    }
    ok(await peek('users/' + U + '/save'), 'save was deleted by a bad call');
  });
  await check('forget: deletes the save, rating, hosted room, seat, chat, kick, open slot, pairs and rated records; then the sign-in account', async () => {
    const r = await forget(await mint({ sub: U }));
    ok(r.status === 200 && r.body.ok && r.body.account === 'deleted', JSON.stringify(r));
    const v = await peek('/');
    const left = JSON.stringify(v);
    ok(!left.includes(U), 'still there: ' + left);
    ok(v.users[X] && v.ratings[X] && v.rooms.cWXYZ.p[X + '-s2'] && v.rooms.cWXYZ.chat.m2 && v.open['team-v308'] && v.pairs[day].a_b && v.rated.f2, 'took other players\' data: ' + left);
    const look = await realFetch(deps.identity + '/v1/accounts:lookup?key=demo-key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: signUp.idToken }) }).then((x) => x.json());
    ok(!look.users || !look.users.length, 'sign-in account still there: ' + JSON.stringify(look));
  });
  await check('forget: calling again is safe and answers the same', async () => {
    const r = await forget(await mint({ sub: U }));
    ok(r.status === 200 && r.body.ok && r.body.account === 'deleted', JSON.stringify(r));
  });
  await check('forget: the Worker answers OPTIONS with Authorization allowed (browser pre-check)', async () => {
    const r = await mod.default.fetch(new Request('https://x/api/forget', { method: 'OPTIONS' }), envW);
    ok(r.status === 204 && /Authorization/.test(r.headers.get('Access-Control-Allow-Headers')), String(r.status));
  });
  globalThis.fetch = realFetch;
}

// ---------- run ----------
try {
  await ruleChecks();
  await flows('web + web', async () => webClient('w1').Online, async () => webClient('w2').Online);
  const appMod = await loadAppOnline().catch((e) => { results.push('FAIL app online.ts would not build — ' + e.message.split('\n')[0]); failed++; return null; });
  if (appMod) {
    const appOnline = (n) => appMod.createOnline(appBackend(n), { ver: VER });
    await flows('app + app', async () => appOnline('a1'), async () => appOnline('a2'));
    await flows('web host + app guest', async () => webClient('w3').Online, async () => appOnline('a3'));
    await flows('app host + web guest', async () => appOnline('a4'), async () => webClient('w4').Online);
  } else if (!failed) results.push('skip app online.ts: not found at ' + APP_SRC);
  await workerChecks();
  await forgetChecks();
} catch (e) {
  failed++; results.push('FAIL run stopped — ' + (e && e.stack || e));
}
console.log('\n' + results.join('\n') + `\n\n${passed} passed, ${failed} failed`);
await env.cleanup().catch(() => {});
process.exit(failed ? 1 : 0);
