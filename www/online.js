/* Jelly Drift — real-player fights: lobbies, chat and live play. Empty seats
 * are filled with computer rivals that the host's phone swims.
 *
 * A fight happens in a room. Players get into one of three ways:
 *  - Quick match: join the open public room for that fight mode, or open one.
 *  - Create a friend room: a private room with a 4-letter code to share.
 *  - Join with code: enter a friend's code.
 * A room outlives a fight: when it ends, players come back to the same room,
 * with the same people and chat, and can go again.
 * In the room players see each other and can send preset phrases (and, in a
 * friend room, short typed messages: see chat-rules.js). When two
 * or more are in, or when the host picks computer rivals, the host (whoever
 * opened the room) freezes the line-up and sets a shared start time and reef seed. During
 * the fight every player publishes their own position, score and alive flag
 * a few times a second.
 *
 * Two backends share one small interface:
 *  - Firebase Realtime Database, used when firebase-config.js holds a config.
 *  - A same-browser stand-in (open the game with ?net=local in two tabs) so
 *    it can be tried without any server.
 * With neither, Online.enabled is false.
 */
(() => {
  'use strict';
  const BEAT = 2500;      // how often a public room's host says "still open"
  const FRESH = 8000;     // a public room whose host has been quiet this long is ignored
  const COUNTDOWN = 3500; // line-up frozen → fight starts
  const STAND_IN = 10000; // public room, everyone ready, host silent this long → a guest starts it
  // Empty seats in any fight are filled with computer rivals.
  // Chat rules live in chat-rules.js (window.JellyChat), which the database rules
  // are built from too. Preset phrases work in every room and are sent as their
  // number; typed messages only in friend rooms. Every reader checks each
  // message again with the same test, so nothing else is ever shown.
  const { PHRASES, NAME_MAX, cleanText, allowed } = window.JellyChat;
  // Everything read from a room is checked first (guards.js): a bad seat, start, position or
  // slot from a stranger's altered copy is ignored, never half-used (QA BUG-015).
  const G = window.JellyGuards;
  const CHAT_GAP = 1000; // at most one message per this many ms
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O: easy to read aloud
  const VER = window.JELLY_VERSION || 0; // players on different builds are kept apart
  const room$ = (id) => 'rooms/' + id;
  const open$ = (mode) => 'open/' + mode + '-v' + VER;

  let be = null;   // backend
  let room = null; // the room we are in (lobby or fight)

  // A player id is the account id plus a code for this copy of the game. The
  // same account signed in on two phones, or open in two tabs, shares one
  // account id; with the account id alone both copies took one seat, so the
  // second to join renamed the first and their messages looked like one
  // player's. The code is kept for the tab's life, so a reload keeps the seat.
  function seatCode() {
    let c = '';
    try { c = sessionStorage.getItem('jd_seat') || ''; } catch (e) {}
    if (!/^[a-z0-9]{6}$/.test(c)) {
      c = Math.random().toString(36).slice(2, 8).padEnd(6, '0');
      try { sessionStorage.setItem('jd_seat', c); } catch (e) {}
    }
    return c;
  }

  // ---------- Firebase backend ----------
  async function firebaseBackend() {
    const fb = await window.JellyFirebase;
    if (!fb) return null;
    // Use the signed-in account if there is one; guests get an anonymous id.
    const known = await new Promise((res) => { const off = fb.auth().onAuthStateChanged((u) => { off(); res(u); }); });
    const user = known || (await fb.auth().signInAnonymously()).user;
    const db = fb.database();
    let offset = 0;
    db.ref('.info/serverTimeOffset').on('value', (s) => { offset = s.val() || 0; });
    return {
      uid: user.uid + '-' + seatCode(),
      now: () => Date.now() + offset,
      set: (p, v) => db.ref(p).set(v),
      remove: (p) => db.ref(p).remove(),
      update: (p, v) => db.ref(p).update(v),
      get: (p) => db.ref(p).once('value').then((s) => s.val()),
      tx: (p, fn) => db.ref(p).transaction(fn).then((r) => r.snapshot.val()),
      on(p, cb) { const r = db.ref(p), h = r.on('value', (s) => cb(s.val())); return () => r.off('value', h); },
      onChild(p, cb) {
        const r = db.ref(p), h = (s) => cb(s.key, s.val());
        r.on('child_added', h); r.on('child_changed', h);
        return () => { r.off('child_added', h); r.off('child_changed', h); };
      },
      dropOnDisconnect: (p) => db.ref(p).onDisconnect().remove(),
      // Rooms can't be listed by players (that would show every friend room's code), so old
      // rooms are tidied away by the server instead (worker.js, every hour).
      sweep() {},
    };
  }

  // ---------- same-browser stand-in (testing only) ----------
  function localBackend(uid) {
    const KEY = 'jd_localnet', ch = new BroadcastChannel(KEY), subs = new Set();
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
    const get = (t, p) => p.split('/').reduce((o, k) => (o == null ? undefined : o[k]), t);
    const put = (t, p, v) => {
      const ks = p.split('/'), last = ks.pop();
      let o = t;
      for (const k of ks) o = (o[k] && typeof o[k] === 'object') ? o[k] : (o[k] = {});
      if (v == null) delete o[last]; else o[last] = v;
    };
    const val = (v) => (v === undefined ? null : v);
    const fire = () => { const t = read(); for (const s of subs) s(t); };
    const write = (fn) => { const t = read(); fn(t); localStorage.setItem(KEY, JSON.stringify(t)); ch.postMessage(1); fire(); };
    ch.onmessage = fire;
    return {
      uid, now: () => Date.now(),
      set(p, v) {
        // the same check the database rules make: sent as yourself, a phrase, or typed in a friend room
        const m = /^rooms\/([^/]+)\/chat\/[^/]+$/.exec(p);
        if (m && v != null && !(v.u === uid && allowed(v, String(get(read(), 'rooms/' + m[1] + '/code') || '').length === 4))) return Promise.reject(new Error('PERMISSION_DENIED'));
        write((t) => put(t, p, v));
        return Promise.resolve();
      },
      update: (p, v) => write((t) => { for (const k in v) put(t, p + '/' + k, v[k]); }),
      remove: (p) => write((t) => put(t, p, null)),
      get: (p) => Promise.resolve(val(get(read(), p))),
      tx(p, fn) { let out; write((t) => { out = fn(val(get(t, p))); put(t, p, out); }); return Promise.resolve(val(out)); },
      on(p, cb) {
        let last;
        const s = (t) => { const j = JSON.stringify(val(get(t, p))); if (j !== last) { last = j; cb(JSON.parse(j)); } };
        subs.add(s); s(read());
        return () => subs.delete(s);
      },
      onChild(p, cb) {
        const last = {};
        const s = (t) => {
          const o = get(t, p) || {};
          for (const k in o) { const j = JSON.stringify(o[k]); if (j !== last[k]) { last[k] = j; cb(k, o[k]); } }
        };
        subs.add(s); s(read());
        return () => subs.delete(s);
      },
      dropOnDisconnect() {},
      sweep(p, before) { write((t) => { const o = get(t, p) || {}; for (const k in o) if (!(o[k].ts > before)) delete o[k]; }); },
    };
  }

  // ---------- rooms ----------
  function clearOpen(r) { if (!r.code) be.tx(open$(r.mode), (cur) => (cur && cur.id === r.id ? null : cur)); }
  const count = (r) => Object.keys(r.players).length;

  /**
   * Get into a room.
   * how: { kind: 'public' } | { kind: 'create' } | { kind: 'code', code }
   * me:  { name, pet: { id, stage, style } }
   * h:   lobby(info) · chat(message) · start(info) · none(why) · state(id, value)
   *      why: 'nocode' | 'full' | 'version' | 'host' | 'kicked' | 'retry' | 'error'
   */
  function join(how, mode, cap, me, h) {
    cancel();
    const now = be.now();
    const r = room = { id: null, mode, cap, h, offs: [], shown: new Set(), host: false, hostId: null, code: null, started: false, players: {} };
    r.me = { name: me.name, pet: me.pet, j: now, ready: false, here: true, ver: VER }; // here: in the lobby, not off in a fight
    be.sweep('rooms', now - 3600000); // tidy rooms left over from old fights
    let step;
    if (how.kind === 'create') {
      r.code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
      r.id = 'c' + r.code; r.host = true; r.hostId = be.uid;
      step = Promise.resolve();
    } else if (how.kind === 'code') {
      r.code = String(how.code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
      r.id = 'c' + r.code;
      step = (r.code.length === 4 ? be.get(room$(r.id)) : Promise.resolve(null)).then((raw) => {
        const v = G.asRoomHead(raw);
        if (!v || v.started || !v.players.includes(v.host)) throw new Error('nocode');
        if (v.kicked[be.uid]) throw new Error('kicked'); // the host took you out of this room
        if (v.ver !== VER) throw new Error('version');
        if (v.players.length >= v.cap) throw new Error('full');
        r.mode = v.mode; r.cap = v.cap; r.hostId = v.host;
      });
    } else {
      const myId = 'r' + now.toString(36) + Math.random().toString(36).slice(2, 8);
      step = be.tx(open$(mode), (raw) => {
        const cur = G.asSlot(raw); // a broken slot counts as none: we open our own
        if (cur && cur.n < cap && now - cur.ts < FRESH && cur.host !== be.uid) return { id: cur.id, ts: cur.ts, n: cur.n + 1, host: cur.host };
        return { id: myId, ts: now, n: 1, host: be.uid };
      }).then((slot) => { r.id = slot.id; r.host = slot.id === myId; r.hostId = slot.host; });
    }
    step.then(() => {
      if (room !== r) { if (r.host) clearOpen(r); return; } // left while getting in
      const base = room$(r.id), mine = base + '/p/' + be.uid;
      if (r.host) be.set(base, { ts: now, ver: VER, mode: r.mode, cap: r.cap, host: be.uid, code: r.code || '', p: { [be.uid]: r.me } });
      else be.set(mine, r.me);
      be.dropOnDisconnect(mine);
      r.mine = mine;
      if (r.host && !r.code) r.beat = setInterval(() => beat(r), BEAT);
      r.onPlayers = (p) => {
        if (room !== r || r.started) return;
        r.players = G.asPlayers(p);
        if (r.players[r.hostId]) r.sawHost = true;
        else if (!r.host && r.sawHost) return none(r, 'host'); // the host left
        if (r.players[be.uid]) r.sawMe = true;
        else if (!r.host && r.sawMe) return none(r, 'kicked'); // the host took us off the list
        if (r.launched) return;
        autoStart(r);
        if (r.launched) return;
        const ids = Object.keys(r.players).sort((a, b) => r.players[a].j - r.players[b].j);
        h.lobby({
          code: r.code, mode: r.mode, cap: r.cap, host: r.host, bots: !!h.bot,
          canStart: r.host && !!lineUp(r, false),
          players: ids.map((id) => ({ id, name: r.players[id].name, pet: r.players[id].pet, me: id === be.uid, host: id === r.hostId, ready: !!r.players[id].ready, away: r.players[id].here === false, old: (r.players[id].ver || 0) !== VER })),
        });
      };
      r.offs.push(be.on(base + '/p', r.onPlayers));
      // A phrase arrives as its number; typed words only count in a friend room.
      // Anything else is ignored. Our own messages were shown when sent.
      r.offs.push(be.onChild(base + '/chat', (key, m) => {
        if (room !== r || r.shown.has(key) || !allowed(m, !!r.code)) return;
        // only what was said after we came in (a message's key starts with when it was sent)
        if (parseInt(key.slice(0, -4), 36) < r.me.j - 1000) return;
        const text = 'p' in m ? PHRASES[m.p] : cleanText(m.t).text;
        if (!text) return;
        r.shown.add(key);
        h.chat({ id: m.u, name: G.asName(m.n), text, typed: !('p' in m), mine: m.u === be.uid });
      }));
      r.offs.push(be.on(base + '/kick/' + be.uid, (v) => { if (v && room === r && !r.host) none(r, 'kicked'); }));
      r.offs.push(be.on(base + '/start', (raw) => {
        const info = G.asStart(raw); // a broken start is skipped: the room stays as it was
        if (info && room === r && !r.started) started(r, info);
      }));
    }).catch((e) => {
      const why = e && /^(nocode|full|version|kicked)$/.test(e.message) ? e.message : 'error';
      if (why === 'error') console.warn('Could not get into a room:', e && e.message);
      r.id = null; // nothing of ours to clean up
      none(r, why);
    });
  }

  // Host of a public room, while it waits: keep it advertised as open.
  function beat(r) {
    if (room !== r || r.started) return;
    const n = Math.max(1, count(r)), now = be.now();
    be.tx(open$(r.mode), (raw) => { const cur = G.asSlot(raw); return !cur || cur.id === r.id || now - cur.ts >= FRESH
      ? { id: r.id, ts: now, n, host: be.uid } : cur; }).then((raw) => { const cur = G.asSlot(raw);
      // Someone else opened a room at the same moment: if nobody joined ours, go to theirs.
      if (room === r && !r.started && cur && cur.id !== r.id && count(r) < 2) none(r, 'retry');
    });
  }

  // Who would swim if the host started now, or null if it can't start yet.
  // Players still away in the last fight, or on another build (an old copy can
  // still get in with a code), are left out. Alone, the host can only start by
  // choosing computer rivals (bots: true). With others in, every one of them must
  // have said they're ready before the host can start. The host never says so;
  // a guest standing in for a silent host (public rooms) doesn't wait for them.
  function lineUp(r, bots) {
    const ids = Object.keys(r.players).filter((id) => (r.players[id].ver || 0) === VER && r.players[id].here !== false)
      .sort((a, b) => r.players[a].j - r.players[b].j).slice(0, r.cap);
    if (!ids.includes(be.uid)) return null;
    if (ids.length < 2 && !(bots && r.h.bot)) return null;
    if (ids.length >= 2 && ids.some((id) => id !== be.uid && id !== r.hostId && !r.players[id].ready)) return null;
    return ids;
  }

  // Public rooms start by themselves: strangers shouldn't wait on a host who
  // walked away. Once every guest is ready the host's phone starts at once; if it
  // doesn't (asleep, in another app), the longest-waiting guest starts instead.
  function autoStart(r) {
    clearTimeout(r.standIn);
    if (r.code || r.started || r.launched || room !== r) return;
    if (r.host) { if (lineUp(r, false)) launch(r, false); return; }
    const ids = lineUp(r, false);
    if (!ids || !r.players[be.uid] || !r.players[be.uid].ready) return;
    if (ids.find((id) => id !== r.hostId) !== be.uid) return; // another guest waited longer
    r.standIn = setTimeout(() => {
      if (room === r && !r.started && !r.launched && lineUp(r, false)) launch(r, false);
    }, STAND_IN);
  }

  /** Host only: start. bots: true to start alone against computer rivals. False if it can't start. */
  function start(bots) {
    const r = room;
    if (!r || !r.host || !r.mine || r.started || r.launched) return false;
    return launch(r, !!bots);
  }

  /** Host only: take a player out of the lobby. They can't come back with the code. */
  function kick(id) {
    const r = room;
    if (!r || !r.host || !r.mine || !r.code || r.started || id === be.uid || !r.players[id]) return false; // friend rooms only
    const base = room$(r.id);
    be.set(base + '/kick/' + id, true);
    be.remove(base + '/p/' + id);
    return true;
  }

  // Host only: freeze the line-up and set the start.
  function launch(r, bots) {
    const ids = lineUp(r, bots);
    if (!ids) return false;
    r.launched = true;
    clearInterval(r.beat);
    clearOpen(r);
    const roster = ids.map((id, i) => ({ id, name: r.players[id].name, pet: r.players[id].pet, team: i % 2 }));
    // Real players swim only with each other. Computer rivals fill the seats only when
    // the host chose them (alone), or add one to even up a team fight with an odd count.
    // The host's phone swims them and publishes their moves like a player's.
    const want = bots ? r.cap : r.mode === 'team' && roster.length % 2 ? roster.length + 1 : roster.length;
    if (r.h.bot) {
      const taken = new Set(roster.map((e) => e.name));
      for (let i = 0; roster.length < want; i++) {
        const b = r.h.bot(taken);
        taken.add(b.name);
        roster.push({ id: 'bot' + i, name: b.name, pet: b.pet, team: roster.length % 2, bot: true });
      }
    }
    be.update(room$(r.id), { ts: be.now() }); // a room in use is not tidied away as an old one
    const at = be.now() + COUNTDOWN;
    // The line-up again, kept after the fight for the rating server (start is
    // cleared between fights). Written once: nobody can change it afterwards.
    be.set(room$(r.id) + '/fights/' + at, { mode: r.mode, host: be.uid, roster });
    be.set(room$(r.id) + '/start', { at, seed: Math.floor(Math.random() * 2147483647), host: be.uid, roster });
    return true;
  }

  function started(r, info) {
    r.started = true;
    clearTimeout(r.standIn);
    clearInterval(r.beat);
    if (!info.roster.some((e) => e.id === be.uid)) return none(r, 'full'); // got in a moment too late
    r.round = info.at; // each fight keeps its states apart from the last one's
    be.update(r.mine, { ready: false, here: false });
    if (r.stateOff) r.stateOff();
    r.stateOff = be.onChild(room$(r.id) + '/s/' + r.round, (id, raw) => {
      const v = G.asState(raw);
      if (id !== be.uid && v && info.roster.some((e) => e.id === id)) r.h.state(id, v); // only those in the line-up
    });
    r.h.start(info);
  }

  /** After a fight: step back into the same room's lobby. False if the room is gone. */
  function backToLobby() {
    const r = room;
    if (!r || !r.mine || !r.started) return false;
    r.started = false; r.launched = false;
    if (r.stateOff) { r.stateOff(); r.stateOff = null; }
    const base = room$(r.id);
    be.update(r.mine, { ready: false, here: true });
    if (r.host) be.remove(base + '/start'); // so friends can join with the code between fights
    be.get(base + '/p').then((players) => { if (room === r && !r.started) r.onPlayers(players); });
    return true;
  }

  // This room came to nothing; the game decides what to show.
  function none(r, why) {
    if (room !== r) return;
    cancel();
    r.h.none(why);
  }

  /** Leave the lobby or the current fight. */
  function cancel() {
    const r = room;
    if (!r) return;
    room = null;
    clearInterval(r.beat);
    clearTimeout(r.standIn);
    r.offs.forEach((off) => off());
    if (r.stateOff) r.stateOff();
    if (!r.id || !r.mine) return;
    // A host who leaves before any fight closes the room. After that, leaving
    // only takes yourself out, so a fight the others are still in is not cut off.
    if (r.host && !r.round) { be.remove(room$(r.id)); clearOpen(r); }
    else be.remove(r.mine);
  }

  function setReady(on) { if (room && room.mine && !room.started) be.set(room.mine + '/ready', !!on); }

  // Send a chat message. The sender sees it at once, even alone in the room;
  // if the database turns it down it fails quietly, with a note in the console.
  let lastSaid = 0;
  function post(body, text) {
    const r = room, now = be.now();
    if (now - lastSaid < CHAT_GAP) return false; // no spamming
    lastSaid = now;
    const key = now.toString(36) + Math.random().toString(36).slice(2, 6).padEnd(4, '0'); // always 4 letters after the time
    const m = Object.assign({ u: be.uid, n: String(r.me.name).slice(0, NAME_MAX) }, body);
    r.shown.add(key);
    r.h.chat({ id: m.u, name: m.n, text, typed: !('p' in m), mine: true });
    Promise.resolve(be.set(room$(r.id) + '/chat/' + key, m))
      .catch((e) => console.warn('Chat message not sent:', (e && e.message) || e, m));
    return true;
  }
  /** Say one of the preset phrases, by its number. True when sent, false if too soon or not a phrase. */
  function say(n) {
    if (!room || !room.mine || !Number.isInteger(n) || !PHRASES[n]) return false;
    return post({ p: n }, PHRASES[n]);
  }
  /** Friend rooms only: send typed words. True when sent; false if empty, too soon or turned down. */
  function sayText(raw) {
    if (!room || !room.mine || !room.code) return false; // friend rooms only: strangers get the phrases
    const c = cleanText(raw);
    if (c.blocked) { console.warn('Chat message not sent: it has ' + (c.blocked === 'long' ? 'too many letters' : 'a ' + c.blocked)); return false; }
    if (!c.text) return false;
    return post({ t: c.text }, c.text);
  }

  /** Publish states keyed by player id. */
  function send(states) { if (room && room.started && room.round) be.update(room$(room.id) + '/s/' + room.round, states); }

  // ---------- Reef Rating (rating.js) ----------
  // The server works ratings out (worker.js /api/rate); the game only asks and shows.
  const API = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? '' : 'https://jelly-drift.jelly-drift.workers.dev'; // the app (capacitor://) and local tests ask the live server
  const R = window.JellyRating;
  const mineAcc = () => (be ? R.account(be.uid) : null);

  /** Your saved rating record ({ r, n }) or null (not rated yet). */
  function myRating() { return be ? be.get('ratings/' + mineAcc()).then(G.asRating).catch(() => null) : Promise.resolve(null); }
  /** Rating records for seat ids: { id: { r, n } | null }. */
  function ratingsOf(ids) {
    if (!be) return Promise.resolve({});
    return Promise.all(ids.map((id) => be.get('ratings/' + R.account(id)).then(G.asRating).catch(() => null))).then((v) => Object.fromEntries(ids.map((id, i) => [id, v[i]])));
  }

  // The same-browser stand-in has no server: work it out here, with the same rules.
  function rateHere(roomId, at) {
    return Promise.all([be.get(room$(roomId) + '/fights/' + at), be.get(room$(roomId) + '/s/' + at), be.get('rated/' + roomId + '_' + at)]).then(([fight, states, done]) => {
      if (done) return done;
      const st = R.standings(fight && Object.assign({ at }, fight), states || {}, be.now());
      if (!st) return { pending: true };
      if (st.skip) return { skip: st.skip };
      const recs = {};
      return Promise.all(st.players.map((p) => be.get('ratings/' + p.acc).then((v) => { recs[p.acc] = v || {}; }))).then(() => {
        const ch = R.rate(st.players, recs), out = { at, changes: {} };
        for (const p of st.players) {
          out.changes[p.id] = { from: ch[p.acc].from, to: ch[p.acc].to, n: ch[p.acc].n, place: p.place };
          be.set('ratings/' + p.acc, { r: ch[p.acc].to, n: ch[p.acc].n });
        }
        be.set('rated/' + roomId + '_' + at, out);
        return out;
      });
    });
  }

  /**
   * After an online fight: ask for the new ratings. Resolves with
   * { mine: { from, to, n, place } } when rated, { skip: why } when the fight
   * doesn't count, or null (no answer: offline, not set up, gave up waiting).
   */
  function rate() {
    const r = room;
    if (!be || !r || !r.id || !r.round) return Promise.resolve(null);
    const id = r.id, at = r.round, uid = be.uid, local = /[?&]net=local\b/.test(location.search);
    const ask = () => (local ? rateHere(id, at) : fetch(API + '/api/rate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: id, at }),
    }).then((res) => (res.ok || res.status === 202 ? res.json() : null)));
    const tries = (n) => ask().then((v) => {
      if (v && (v.pending || v.busy) && n > 0) return new Promise((ok) => setTimeout(ok, 3000)).then(() => tries(n - 1));
      if (!v || v.pending || v.busy) return null;
      if (v.skip) return { skip: v.skip };
      return v.changes && v.changes[uid] ? { mine: v.changes[uid] } : { skip: 'not in this fight' };
    });
    return tries(30).catch(() => null);
  }

  const ready = (async () => {
    try {
      if (/[?&]net=local\b/.test(location.search)) be = localBackend('u' + Math.random().toString(36).slice(2, 8));
      else be = await firebaseBackend();
    } catch (e) {
      console.warn('Real-player fights are off:', e && e.message);
      be = null;
    }
    return !!be;
  })();

  window.Online = {
    ready,
    get enabled() { return !!be; },
    get uid() { return be && be.uid; },
    now: () => (be ? be.now() : Date.now()),
    get inRoom() { return !!(room && room.mine); },
    PHRASES, TEXT_MAX: window.JellyChat.TEXT_MAX, get friendRoom() { return !!(room && room.code); },
    join, cancel, leave: cancel, backToLobby, setReady, say, sayText, send, start, kick,
    rate, myRating, ratingsOf,
  };
})();
