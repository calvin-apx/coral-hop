/* Jelly Drift — real-player fights: lobbies, chat and live play. Empty seats
 * are filled with computer rivals that the host's phone swims.
 *
 * A fight happens in a room. Players get into one of three ways:
 *  - Quick match: join the open public room for that fight mode, or open one.
 *  - Create a friend room: a private room with a 4-letter code to share.
 *  - Join with code: enter a friend's code.
 * A room outlives a fight: when it ends, players come back to the same room,
 * with the same people and chat, and can go again.
 * In the room players see each other, chat, and mark themselves ready. When
 * two or more are in and everyone is ready, the room's host (whoever opened
 * it) freezes the line-up and sets a shared start time and reef seed. During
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
  // Someone alone in a room who is ready gets computer rivals after this long,
  // so a fight never waits forever. Empty seats in any fight are filled with them too.
  // Chat: players can type their own short messages or tap a friendly phrase.
  // A phrase is sent as its number and every phone shows its own copy of the words.
  // Typed messages are checked by the sender and again by every reader (so an
  // altered copy of the game can't skip it): rude words are starred out, and
  // anything that shares contact details (phone numbers, emails, links, social
  // apps) is not sent at all. Players can also mute anyone in the room.
  const PHRASES = ['Hi!', 'Good luck!', 'Have fun!', 'Ready?', 'Wait for me!', 'Let\'s go!', 'GG!', 'Nice swim!', 'Wow!', 'So close!', 'Again?', 'Bye!'];
  const CHAT_GAP = 1500; // at most one message per this many ms
  const CHAT_MAX = 60;   // letters in a typed message
  // Rude words, separated by commas. A word ending in * also catches longer words
  // that start with it; a space inside an entry matches any gap between words.
  const RUDE = ('fuck*,shit*,bitch*,bastard*,asshole*,ass,arse*,dick,dicks,dickhead*,cock,cocks,cunt*,pussy*,whore*,slut*,fag,fags,faggot*,' +
    'nigger*,nigga*,retard*,wank*,twat*,prick*,bollock*,piss*,crap*,damn*,douche*,motherf*,sex,sexy,porn*,nude*,naked*,boob*,tits,' +
    'penis*,vagina*,rape*,kys,stfu,wtf,milf*,hoe,hoes,thot*,kill yourself,kill urself,go die').split(',');
  const RUDE_RE = new RegExp(String.raw`\b(?:` + RUDE.map((w) => w.replace(/\*/g, '[a-z]*').replace(/ /g, String.raw`\s+`)).join('|') + String.raw`)\b`, 'g');
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', '$': 's', '!': 'i' };
  const CONTACT = [
    /(?:\d[\s.\-()]*){6,}/,                                  // phone numbers (six or more digits)
    /[^\s@]+@[^\s@]+\.[a-z]{2,}/i, /@[a-z0-9_.]{2,}/i,       // emails and @handles
    /https?:|www\.|\.(?:com|net|org|io|gg|me|ly|co|tv|app|xyz|link|be|us|uk|ph|info|site)\b/i, // links
    /\b(?:discord|insta(?:gram)?|snap(?:chat)?|tiktok|whats ?app|telegram|facebook|fb|messenger|kik|wechat|viber|roblox|youtube|twitter|phone number|my number|address|where do you live|how old|ur age|your age)\b/i,
  ];
  /** Tidy a typed message: { text } to show, or { blocked: true } if it shares contact details. */
  function cleanChat(raw) {
    const s = String(raw || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, CHAT_MAX);
    if (!s) return { text: '' };
    if (CONTACT.some((re) => re.test(s))) return { blocked: true };
    // Look for rude words in a copy with look-alike symbols swapped for letters
    // (same length, so the stars land on the right letters of the original).
    const plain = s.toLowerCase().replace(/[013457@$!]/g, (c) => LEET[c]);
    let out = s;
    plain.replace(RUDE_RE, (w, at) => { out = out.slice(0, at) + '*'.repeat(w.length) + out.slice(at + w.length); return w; });
    return { text: out };
  }
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O: easy to read aloud
  const VER = window.JELLY_VERSION || 0; // players on different builds are kept apart
  const room$ = (id) => 'rooms/' + id;
  const open$ = (mode) => 'open/' + mode + '-v' + VER;

  let be = null;   // backend
  let room = null; // the room we are in (lobby or fight)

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
      uid: user.uid,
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
    const r = room = { id: null, mode, cap, h, offs: [], host: false, hostId: null, code: null, started: false, players: {} };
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
      step = (r.code.length === 4 ? be.get(room$(r.id)) : Promise.resolve(null)).then((v) => {
        if (!v || v.start || !v.p || !v.p[v.host]) throw new Error('nocode');
        if (v.kick && v.kick[be.uid]) throw new Error('kicked'); // the host took you out of this room
        if ((v.ver || 0) !== VER) throw new Error('version');
        if (Object.keys(v.p).length >= v.cap) throw new Error('full');
        r.mode = v.mode; r.cap = v.cap; r.hostId = v.host;
      });
    } else {
      const myId = 'r' + now.toString(36) + Math.random().toString(36).slice(2, 8);
      step = be.tx(open$(mode), (cur) => {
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
        r.players = p || {};
        if (r.players[r.hostId]) r.sawHost = true;
        else if (!r.host && r.sawHost) return none(r, 'host'); // the host left
        if (r.players[be.uid]) r.sawMe = true;
        else if (!r.host && r.sawMe) return none(r, 'kicked'); // the host took us off the list
        if (r.launched) return;
        const ids = Object.keys(r.players).sort((a, b) => r.players[a].j - r.players[b].j);
        h.lobby({
          code: r.code, mode: r.mode, cap: r.cap, host: r.host, bots: !!h.bot && !r.code,
          canStart: r.host && !!lineUp(r),
          players: ids.map((id) => ({ id, name: r.players[id].name, ready: !!r.players[id].ready, me: id === be.uid, host: id === r.hostId, away: r.players[id].here === false, old: (r.players[id].ver || 0) !== VER })),
        });
      };
      r.offs.push(be.on(base + '/p', r.onPlayers));
      // A phrase arrives as its number; typed text is checked again here before it is shown.
      r.offs.push(be.onChild(base + '/chat', (key, m) => {
        if (!m || room !== r) return;
        let text = null;
        if (Number.isInteger(m.p) && PHRASES[m.p]) text = PHRASES[m.p];
        else if (typeof m.t === 'string') { const c = cleanChat(m.t); if (!c.blocked && c.text) text = c.text; }
        if (text) h.chat({ id: String(m.u || ''), name: String(m.n || '').slice(0, 16), text, mine: m.u === be.uid });
      }));
      r.offs.push(be.on(base + '/kick/' + be.uid, (v) => { if (v && room === r && !r.host) none(r, 'kicked'); }));
      r.offs.push(be.on(base + '/start', (info) => { if (info && room === r && !r.started) started(r, info); }));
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
    be.tx(open$(r.mode), (cur) => (!cur || cur.id === r.id || now - cur.ts >= FRESH
      ? { id: r.id, ts: now, n, host: be.uid } : cur)).then((cur) => {
      // Someone else opened a room at the same moment: if nobody joined ours, go to theirs.
      if (room === r && !r.started && cur && cur.id !== r.id && count(r) < 2) none(r, 'retry');
    });
  }

  // Who would swim if the host started now, or null if the fight can't start yet:
  // everyone in the lobby (besides the host, whose Start button is their "ready")
  // must be ready. Players still away in the last fight, or on another build
  // (an old copy can still get in with a code), are left out.
  function lineUp(r) {
    const ids = Object.keys(r.players).filter((id) => (r.players[id].ver || 0) === VER && r.players[id].here !== false)
      .sort((a, b) => r.players[a].j - r.players[b].j).slice(0, r.cap);
    if (!ids.includes(be.uid)) return null;
    if (!ids.every((id) => id === be.uid || r.players[id].ready)) return null;
    // Alone: only a public room fills up with computer rivals (in a friend room, a friend may still be typing the code).
    if (ids.length < 2 && !(r.h.bot && !r.code)) return null;
    return ids;
  }

  /** Host only: start the fight, if everyone is ready. False if it can't start. */
  function start() {
    const r = room;
    if (!r || !r.host || !r.mine || r.started || r.launched) return false;
    return launch(r);
  }

  /** Host only: take a player out of the lobby. They can't come back with the code. */
  function kick(id) {
    const r = room;
    if (!r || !r.host || !r.mine || r.started || id === be.uid || !r.players[id]) return false;
    const base = room$(r.id);
    be.set(base + '/kick/' + id, true);
    be.remove(base + '/p/' + id);
    return true;
  }

  // Host only: freeze the line-up and set the start.
  function launch(r) {
    const ids = lineUp(r);
    if (!ids) return false;
    r.launched = true;
    clearInterval(r.beat);
    clearOpen(r);
    const roster = ids.map((id, i) => ({ id, name: r.players[id].name, pet: r.players[id].pet, team: i % 2 }));
    // Fill the empty seats with computer rivals. The host's phone swims them and
    // publishes their moves like a player's, so everyone sees the same fight.
    if (r.h.bot) {
      const taken = new Set(roster.map((e) => e.name));
      for (let i = 0; roster.length < r.cap; i++) {
        const b = r.h.bot(taken);
        taken.add(b.name);
        roster.push({ id: 'bot' + i, name: b.name, pet: b.pet, team: roster.length % 2, bot: true });
      }
    }
    be.update(room$(r.id), { ts: be.now() }); // a room in use is not tidied away as an old one
    be.set(room$(r.id) + '/start', { at: be.now() + COUNTDOWN, seed: Math.floor(Math.random() * 2147483647), host: be.uid, roster });
    return true;
  }

  function started(r, info) {
    r.started = true;
    clearInterval(r.beat);
    if (!info.roster.some((e) => e.id === be.uid)) return none(r, 'full'); // got in a moment too late
    r.round = info.at; // each fight keeps its states apart from the last one's
    be.update(r.mine, { ready: false, here: false });
    if (r.stateOff) r.stateOff();
    r.stateOff = be.onChild(room$(r.id) + '/s/' + r.round, (id, v) => { if (id !== be.uid && v) r.h.state(id, v); });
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
    r.offs.forEach((off) => off());
    if (r.stateOff) r.stateOff();
    if (!r.id || !r.mine) return;
    // A host who leaves before any fight closes the room. After that, leaving
    // only takes yourself out, so a fight the others are still in is not cut off.
    if (r.host && !r.round) { be.remove(room$(r.id)); clearOpen(r); }
    else be.remove(r.mine);
  }

  function setReady(on) { if (room && room.mine && !room.started) be.set(room.mine + '/ready', !!on); }

  /** Say something: a phrase by its number, or typed text. Returns true when
   * sent, 'blocked' if the text shares contact details, false if too soon or empty. */
  let lastSaid = 0;
  function say(what) {
    if (!room || !room.mine) return false;
    let msg;
    if (typeof what === 'string') {
      const c = cleanChat(what);
      if (c.blocked) return 'blocked';
      if (!c.text) return false;
      msg = { t: c.text };
    } else if (Number.isInteger(what) && PHRASES[what]) msg = { p: what };
    else return false;
    const now = be.now();
    if (now - lastSaid < CHAT_GAP) return false; // no spamming
    lastSaid = now;
    const key = now.toString(36) + Math.random().toString(36).slice(2, 6);
    be.set(room$(room.id) + '/chat/' + key, Object.assign({ u: be.uid, n: room.me.name }, msg));
    return true;
  }

  /** Publish states keyed by player id. */
  function send(states) { if (room && room.started && room.round) be.update(room$(room.id) + '/s/' + room.round, states); }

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
    PHRASES, CHAT_MAX, cleanChat, join, cancel, leave: cancel, backToLobby, setReady, say, send, start, kick,
  };
})();
