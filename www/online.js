/* Jelly Drift — real-player fights.
 *
 * Players who pick the same fight mode within a few seconds of each other are
 * put in one room. Whoever opened the room is its host: after a short wait the
 * host freezes the line-up, fills empty spots with computer players and sets a
 * shared start time and reef seed. During the fight every player publishes
 * their own position, score and alive flag a few times a second.
 *
 * Two backends share one small interface:
 *  - Firebase Realtime Database, used when firebase-config.js holds a config.
 *  - A same-browser stand-in (open the game with ?net=local in two tabs) so
 *    the matchmaking can be tried without any server.
 * With neither, Online.enabled is false and fights use computer rivals only.
 */
(() => {
  'use strict';
  const WAIT = 6000;      // how long a host waits for others to join
  const JOIN_BY = 4500;   // a room accepts joiners this long after opening
  const COUNTDOWN = 3500; // line-up frozen → fight starts
  const room$ = (id) => 'rooms/' + id;

  let be = null;   // backend
  let room = null; // the room being searched for or played in

  // ---------- Firebase backend ----------
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = () => rej(new Error('could not load ' + src));
      document.head.append(s);
    });
  }
  async function firebaseBackend(cfg) {
    // Vendored from the firebase npm package (13.4.0).
    for (const part of ['app', 'auth', 'database']) await loadScript('vendor/firebase-' + part + '-compat.js');
    const fb = window.firebase;
    fb.initializeApp(cfg);
    const cred = await fb.auth().signInAnonymously();
    const db = fb.database();
    let offset = 0;
    db.ref('.info/serverTimeOffset').on('value', (s) => { offset = s.val() || 0; });
    return {
      uid: cred.user.uid,
      now: () => Date.now() + offset,
      set: (p, v) => db.ref(p).set(v),
      update: (p, v) => db.ref(p).update(v),
      remove: (p) => db.ref(p).remove(),
      tx: (p, fn) => db.ref(p).transaction(fn).then((r) => r.snapshot.val()),
      on(p, cb) { const r = db.ref(p), h = r.on('value', (s) => cb(s.val())); return () => r.off('value', h); },
      onChild(p, cb) {
        const r = db.ref(p), h = (s) => cb(s.key, s.val());
        r.on('child_added', h); r.on('child_changed', h);
        return () => { r.off('child_added', h); r.off('child_changed', h); };
      },
      dropOnDisconnect: (p) => db.ref(p).onDisconnect().remove(),
      sweep(p, before) {
        db.ref(p).orderByChild('ts').endAt(before).limitToFirst(5).once('value', (s) => s.forEach((c) => { c.ref.remove(); }));
      },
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
      set: (p, v) => write((t) => put(t, p, v)),
      update: (p, v) => write((t) => { for (const k in v) put(t, p + '/' + k, v[k]); }),
      remove: (p) => write((t) => put(t, p, null)),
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

  // ---------- matchmaking ----------
  function clearOpen(r) { be.tx('open/' + r.mode, (cur) => (cur && cur.id === r.id ? null : cur)); }

  /**
   * Look for players for `mode` (room size `cap`).
   * me: { name, pet: { id, stage } }
   * h:  lobby(count) · start(info) · none() · state(id, value) · bot(i) → { name, pet }
   */
  function find(mode, cap, me, h) {
    cancel();
    const now = be.now();
    const myId = 'r' + now.toString(36) + Math.random().toString(36).slice(2, 8);
    const r = room = { id: null, mode, cap, h, offs: [], host: false, started: false, players: {} };
    me = { name: me.name, pet: me.pet, j: now };
    be.sweep('rooms', now - 3600000); // tidy rooms left over from old fights
    be.tx('open/' + mode, (cur) => {
      if (cur && cur.n < cap && now - cur.ts < JOIN_BY && cur.host !== be.uid) return { id: cur.id, ts: cur.ts, n: cur.n + 1, host: cur.host };
      return { id: myId, ts: now, n: 1, host: be.uid };
    }).then((slot) => {
      r.id = slot.id; r.host = slot.id === myId; r.hostId = slot.host;
      if (r.cancelled) { if (r.host) clearOpen(r); return; }
      const mine = room$(r.id) + '/p/' + be.uid;
      if (r.host) be.set(room$(r.id), { ts: now, mode, p: { [be.uid]: me } });
      else be.set(mine, me);
      be.dropOnDisconnect(mine);
      r.timer = setTimeout(() => { if (r.host) launch(r); else none(r); }, r.host ? WAIT : Math.max(3000, slot.ts + WAIT + 4000 - now));
      r.offs.push(be.on(room$(r.id) + '/p', (p) => {
        if (room !== r || r.started) return;
        r.players = p || {};
        const n = Object.keys(r.players).length;
        if (n) h.lobby(n);
        if (r.players[r.hostId]) r.sawHost = true;
        else if (!r.host && r.sawHost) return none(r); // the host walked away
        if (r.host && n >= cap) launch(r);
      }));
      r.offs.push(be.on(room$(r.id) + '/start', (info) => { if (info && room === r && !r.started) started(r, info); }));
    }).catch((e) => { console.warn('Matchmaking failed:', e && e.message); none(r); });
  }

  // Host only: freeze the line-up and set the start.
  function launch(r) {
    if (room !== r || r.started || r.launched) return;
    r.launched = true;
    clearTimeout(r.timer);
    clearOpen(r);
    const ids = Object.keys(r.players).sort((a, b) => r.players[a].j - r.players[b].j).slice(0, r.cap);
    if (ids.length < 2) { be.remove(room$(r.id)); return none(r); }
    const roster = ids.map((id, i) => ({ id, name: r.players[id].name, pet: r.players[id].pet, team: i % 2 }));
    for (let i = roster.length; i < r.cap; i++) roster.push(Object.assign({ id: 'b' + i, bot: true, team: i % 2 }, r.h.bot(i)));
    be.set(room$(r.id) + '/start', { at: be.now() + COUNTDOWN, seed: Math.floor(Math.random() * 2147483647), host: be.uid, roster });
  }

  function started(r, info) {
    r.started = true;
    clearTimeout(r.timer);
    if (!info.roster.some((e) => e.id === be.uid)) return none(r); // joined a moment too late
    r.offs.push(be.onChild(room$(r.id) + '/s', (id, v) => { if (id !== be.uid && v) r.h.state(id, v); }));
    r.h.start(info);
  }

  function none(r) {
    if (room !== r) return;
    cancel();
    r.h.none();
  }

  /** Stop searching, or leave the current fight. */
  function cancel() {
    const r = room;
    if (!r) return;
    room = null;
    clearTimeout(r.timer);
    r.offs.forEach((off) => off());
    if (!r.id) { r.cancelled = true; return; }
    if (r.started) return;
    if (r.host) { be.remove(room$(r.id)); clearOpen(r); }
    else be.remove(room$(r.id) + '/p/' + be.uid);
  }

  /** Publish states keyed by player (or host-run bot) id. */
  function send(states) { if (room && room.started) be.update(room$(room.id) + '/s', states); }

  const ready = (async () => {
    try {
      if (/[?&]net=local\b/.test(location.search)) be = localBackend('u' + Math.random().toString(36).slice(2, 8));
      else if (window.JELLY_FIREBASE) be = await firebaseBackend(window.JELLY_FIREBASE);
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
    find, cancel, leave: cancel, send,
  };
})();
