/* Jelly Drift — a one-tap reef flyer. */
(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  // Logical play field: fixed height, width follows the screen's aspect ratio.
  const H = 640;
  let W = 360;
  let scale = 1;

  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const cssH = vh;
    const cssW = Math.min(vw, vh * 0.75);
    W = Math.max(300, Math.round(H * cssW / cssH));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    scale = canvas.height / H;
    // Where the canvas sits on the page, so real buttons can be laid over the result card.
    const rect = canvas.getBoundingClientRect();
    view = { x: rect.left, y: rect.top, k: cssH / H };
    // The result card sits just below the top bar over the game; it must never
    // slide under the bar, even on short screens.
    const bar = document.getElementById('topbar');
    const below = bar ? (bar.getBoundingClientRect().bottom + 12) * H / cssH : 0;
    cardTop = Math.round(Math.min(200, Math.max(130, below)));
    barBottom = bar ? bar.getBoundingClientRect().bottom : 56;
    // The home indicator's strip, read from the CSS safe-area inset.
    if (!probe) {
      probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
      document.body.appendChild(probe);
    }
    safeBottom = parseFloat(getComputedStyle(probe).paddingBottom) || 0;
    safeTop = parseFloat(getComputedStyle(probe).paddingTop) || 0;
    lastActions = '';
  }
  let cardTop = 150, view = { x: 0, y: 0, k: 1 }, lastActions = '', probe = null, barBottom = 56, safeBottom = 0, safeTop = 0;
  // Screen points (CSS px) to play-field units, for sizes given in points.
  const pt = (n) => n / view.k;
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  window.addEventListener('resize', resize);
  resize();

  // ---------- tuning ----------
  const GRAVITY = 1250;
  const PULSE = -390;
  const MAX_FALL = 480;
  const GAP_START = 175;
  const GAP_MIN = 135;
  const SPACING = 260; // from one coral to the next: about 200 of open water between them (was 215, which felt cramped)
  const MAX_CLIMB = 160, MAX_DROP = 210; // most a gap may sit above / below the previous one
  const REEF_W = 62;
  const SPEED_START = 135;
  const SPEED_MAX = 215;
  const FLOOR = H - 46;
  const JELLY_X = 96;
  const JELLY_R = 15;
  // Before a fight the pets wait a little lower than in a solo swim, so their
  // name tags (and "YOU") clear the line that says what kind of fight it is.
  const FIGHT_Y = H * 0.5;

  // ---------- storage ----------
  let best = 0;
  // The best is coral passed. The old 'jd_best' also counted pearls (+2 each), so it starts again.
  try { best = parseInt(localStorage.getItem('jd_best_coral') || '0', 10) || 0; } catch (e) {}
  function saveBest() { try { localStorage.setItem('jd_best_coral', String(best)); } catch (e) {} }

  // ---------- audio ----------
  let ac = null;
  function audio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { ac = new AC(); } catch (e) {} }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f0, f1, dur, type, vol) {
    const a = audio();
    if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    const t = a.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur);
  }
  const sfx = {
    pulse: () => tone(300, 620, 0.12, 'sine', 0.16),
    score: () => tone(880, 1320, 0.14, 'triangle', 0.13),
    pearl: () => { tone(1200, 1800, 0.1, 'sine', 0.13); setTimeout(() => tone(1600, 2400, 0.14, 'sine', 0.11), 70); },
    hit: () => tone(220, 55, 0.4, 'sawtooth', 0.2),
  };
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

  // ---------- state ----------
  const READY = 0, PLAY = 1, DEAD = 2;
  let state = READY;
  let time = 0;
  let jelly, reefs, pearls, bubbles, sparks, score, scroll, deadAt, newBest, shake, runPearls, runResult;
  let cleared = 0, runReward = 0, toast = null; // obstacles passed this swim, milestone pearls won, the banner
  // Where this swim's pearls came from, for the result card: picked up, a coral reward
  // (Pets.milestone, once each), a fight win. Passing coral pays nothing by itself.
  // The parts always add up to the total shown.
  function pearlParts(bonus) {
    const out = [];
    if (runPearls) out.push(runPearls + ' picked up');
    if (runReward) out.push(runReward + ' reward');
    if (bonus) out.push(bonus + ' win bonus');
    return out;
  }
  let reefCount = 0, won = false, evoPending = false;
  // A solo swim opens with the pet shrinking from the centre of the start screen
  // to its play spot (INTRO seconds) before the first coral comes.
  const INTRO = 0.5;
  let intro = null; // { at, from: { x, y, s } } while that plays
  const SHOW_REWARD_AT = 25; // the coral reward (first at 50) is shown once the best score reaches this
  let goal = null, goalAt = 0, bestAt = 0; // this swim's next pearl reward [obstacles, pearls], when it was won, when the best was passed

  // ---------- fights ----------
  // Everyone swims the same reef at once. Rivals are computer-controlled for
  // now; each bot below is the seam where a real player's inputs will plug in.
  const MODES = {
    solo: { label: 'Solo swim', blurb: 'a reef adventure' },
    duel: { label: '1 vs 1', blurb: '1 vs 1 · last pet swimming wins', online: '1 vs 1 · highest score wins', rivals: 1, allies: 0, bonus: 1 },
    team: { label: 'Team fight', blurb: 'Team fight · 3 vs 3 · best total wins', rivals: 3, allies: 2, bonus: 2 },
    death: { label: 'Survival', blurb: 'Survival · 8 pets · 1 survivor', online: 'Survival · up to 8 · highest score wins', rivals: 7, allies: 0, bonus: 3 },
  };
  const BOT_NAMES = ['Mako', 'Rin', 'Tide', 'Juno', 'Kai', 'Nori', 'Sol', 'Reef', 'Ola', 'Zed', 'Miso', 'Bex', 'Tavi', 'Lumi', 'Oki', 'Dune'];
  const FIGHT_SCALE = 1;
  const BOT_HATS = ['bow', 'flower', 'cap', 'party', 'tophat', 'beanie', 'pirate', 'chef', 'sailor', 'wizard', 'cowboy', 'viking', 'straw', 'starfish', 'shell', 'tiara', 'coral'];
  const BOT_X = [-34, 30, -58, 54, -16, 76, -78];
  // Real players are drawn a little behind us, never ahead: news of where they
  // are always arrives slightly late, so "behind" is the only place we can show
  // their true path without guessing.
  const TRAIL_BACK = [34, 58, 20, 78, 46, 68, 26];
  let mode = 'solo', match = null;
  let fights = { duel: 0, team: 0, death: 0 };
  // Fights must not be a pearl farm: a win only pays if you scored at
  // least BONUS_MIN_SCORE in it, and only BONUS_PER_DAY wins pay each day.
  // A fight ends the moment the last rival crashes, often early, so the bar is low
  // (it was 10, and most fairly won duels paid nothing); the daily limit stops farming.
  const BONUS_MIN_SCORE = 5, BONUS_PER_DAY = 5; // with bonuses of 1-3, fights pay 15 pearls a day at most
  function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function paidToday() { return fights.day === today() ? (fights.paid || 0) : 0; }
  try {
    const m = localStorage.getItem('jd_mode'); if (MODES[m] && m !== 'team') mode = m;
    Object.assign(fights, JSON.parse(localStorage.getItem('jd_fights') || '{}'));
  } catch (e) {}
  function saveFights() { try { localStorage.setItem('jd_fights', JSON.stringify(fights)); localStorage.setItem('jd_mode', mode); } catch (e) {} }

  function newMatch() {
    const m = MODES[mode];
    if (!m.rivals) return null;
    const mine = window.Pets.current().stage;
    const names = BOT_NAMES.slice().sort(() => Math.random() - 0.5);
    const all = window.Creatures.SPECIES;
    const bots = [];
    // Computer rivals only exist while real-player fights are switched off.
    const count = Online.enabled ? 0 : m.allies + m.rivals;
    for (let i = 0; i < count; i++) {
      bots.push({
        name: names[i], ally: i < m.allies,
        x: JELLY_X + BOT_X[i], y: FIGHT_Y, vy: 0, squash: 0, tilt: 0,
        alive: true, deadAt: 0, score: 0, lastN: -1, aim: 0, aimN: -1,
        sp: all[Math.floor(Math.random() * all.length)],
        stage: Math.max(0, mine + Math.floor(Math.random() * 3) - 1),
        style: Math.random() < 0.4 ? { hat: BOT_HATS[Math.floor(Math.random() * BOT_HATS.length)] } : null,
        slip: 0.02 + Math.random() * 0.07, // chance to misjudge any one gap
        phase: Math.random() * 6,
      });
    }
    return { bots, over: false, result: null, endedAt: 0, spectate: 0, dist: 0 };
  }

  // ---------- real-player fights ----------
  // When Online is enabled, tapping to fight opens the lobby (lobby.js), where
  // players gather in a room, chat and ready up. In the fight each of them is
  // an entry in match.bots (remote: true) driven by what their phone publishes.
  const Online = window.Online;
  const FIRST_REEF = 560, SEND_EVERY = 0.08, STALE = 4;
  const PREDICT_MAX = 0.4; // seconds of network delay we are willing to predict across
  let net = null; // { phase: 'lobby' | 'count' | 'live', startAt, real, sentAt }
  function seeded(a) {
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Online, everyone is known by a made-up reef nickname, never their real name
  // (not even the one on their Google account). It is kept on the phone and can
  // be re-rolled, or typed in freely (checked by JellyChat.cleanName), in the lobby or Shell House.
  const NICK_A = ['Sunny', 'Bubbly', 'Zippy', 'Sleepy', 'Happy', 'Brave', 'Speedy', 'Wiggly', 'Sparkly', 'Jolly', 'Swift', 'Cosy', 'Lucky', 'Breezy', 'Glowy', 'Tiny'];
  // the animals are the game's own pets (the 30 famous aquarium animals)
  const NICK_B = ['Jelly', 'Clownfish', 'Tang', 'Goby', 'Blenny', 'Mandarin', 'Chromis', 'Wrasse', 'Firefish', 'Foxface', 'Lionfish', 'Angelfish', 'Seahorse', 'Shrimp', 'Crab', 'Cardinal'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // The nickname is read from storage once and then kept in memory, so the name
  // the lobby shows is always the one sent to the room. (Before, every call read
  // storage again: with storage blocked each call rolled a brand-new name, and
  // a second tab tapping "New name" changed this tab's name behind its back.)
  let nick = '';
  function newNickname() {
    let name;
    do name = pick(NICK_A) + ' ' + pick(NICK_B); while (name === nick); // a new name is always a different one
    nick = name;
    try { localStorage.setItem('jd_nick', name); } catch (e) {}
    return name;
  }
  /** Use a name the player typed. { name } once saved, or { error } saying why not. */
  function setNickname(raw) {
    const r = window.JellyChat.cleanName(raw);
    if (r.error) return r;
    nick = r.name;
    try { localStorage.setItem('jd_nick', nick); } catch (e) {}
    return r;
  }
  function playerName() {
    if (nick) return nick;
    let name = '';
    try { name = localStorage.getItem('jd_nick') || ''; } catch (e) {}
    // a made-up nickname from before the pets changed (e.g. 'Cosy Squid') gets a new one;
    // a name the player typed is kept, as long as it still passes the name check
    const parts = name.split(' '), made = parts.length === 2 && NICK_A.includes(parts[0]);
    if (name && made && !NICK_B.includes(parts[1])) name = '';
    if (name && !made && window.JellyChat && window.JellyChat.cleanName(name).error) name = '';
    if (name) { nick = name; return name; }
    return newNickname();
  }
  // A computer rival for an online fight (the host's phone swims it).
  function makeBot(taken) {
    const all = window.Creatures.SPECIES, mine = window.Pets.current().stage;
    const names = BOT_NAMES.filter((n) => !taken.has(n));
    const sp = pick(all);
    return {
      name: names.length ? pick(names) : 'Rival',
      pet: {
        id: sp.id,
        stage: Math.max(0, Math.min((sp.stages || 99) - 1, mine + Math.floor(Math.random() * 3) - 1)),
        style: Math.random() < 0.4 ? { hat: pick(BOT_HATS) } : {},
      },
    };
  }
  function onlineMatch(info) {
    const me = info.roster.find((r) => r.id === Online.uid);
    const all = window.Creatures.SPECIES, bots = [];
    for (const r of info.roster) {
      if (r === me) continue;
      const i = bots.length, off = TRAIL_BACK[i % TRAIL_BACK.length], home = JELLY_X - off;
      bots.push({
        id: r.id, name: r.name, human: !r.bot, cpu: !!r.bot, remote: !(r.bot && info.host === Online.uid),
        ally: mode === 'team' && r.team === me.team,
        x: home, home, y: FIGHT_Y, ty: FIGHT_Y, d: null, vy: 0, squash: 0, tilt: 0,
        alive: true, deadAt: 0, score: 0, lastN: -1, aim: 0, aimN: -1, seen: 0, trail: [], off, back: off,
        sp: all[r.pet.id % all.length], stage: r.pet.stage, style: r.pet.style || null,
        slip: 0.02 + Math.random() * 0.07, phase: i * 0.9,
      });
    }
    return { bots, over: false, result: null, endedAt: 0, spectate: 0, dist: 0, online: true, rng: seeded(info.seed) };
  }
  const LOBBY_MESSAGES = {
    nocode: 'No room with that code. Check the letters.',
    full: 'That room is full.',
    version: 'You and your friend have different versions of the game. Both reload the page, then try again.',
    host: 'The host left the room.',
    kicked: 'The host removed you from the room. Ask the host for a new room.',
    error: 'Could not connect. Check your internet and try again.',
  };
  let room = null; // the room we are in, from getting in until leaving it (it outlives a fight)
  // What the lobby sheet says for this mode.
  function lobbyOpts() {
    const M = MODES[mode], cap = M.rivals + M.allies + 1;
    return {
      title: M.label, cap, noun: mode === 'duel' ? 'duel' : 'swim',
      caption: mode === 'duel' ? 'Last one swimming wins.' : 'Up to ' + cap + ' players. Last one swimming wins.',
    };
  }
  const ranks = {}; // seat id → "Seahorse 1,124" (kept for the session; ratings change after fights only)
  function rankText(rec) {
    if (!rec) return '';
    const k = window.JellyRating.rank(rec);
    return k.placing ? 'Placing' : k.name + ' ' + k.r.toLocaleString('en-US');
  }
  function openLobby() {
    net = { phase: 'lobby' };
    const mine = room = {};
    const inLobby = () => room === mine && net && net.phase === 'lobby';
    const enter = (how) => {
      mine.how = how; // how this duel started, for Play again
      const m = MODES[mode], pet = window.Pets.current();
      Online.join(how, mode, m.rivals + m.allies + 1, { name: playerName(), pet: { id: pet.sp.id, stage: pet.stage, style: Object.assign({}, pet.style) } }, {
        lobby(info) {
          if (!inLobby()) return;
          if (info.mode !== mode && MODES[info.mode]) { // a friend's code can lead to another kind of fight
            mode = info.mode; saveFights(); match = newMatch(); renderFightMenu();
            window.Lobby.open(lobbyOpts(), mine.buttons, true);
          }
          mine.info = info;
          // Each player's rank, read from the saved ratings (only the server writes them).
          const need = info.players.filter((p) => !(p.id in ranks)).map((p) => p.id);
          for (const p of info.players) p.rank = ranks[p.id] || '';
          window.Lobby.room(info);
          if (need.length && Online.ratingsOf) {
            need.forEach((id) => { ranks[id] = ''; });
            Online.ratingsOf(need).then((recs) => {
              for (const id of need) ranks[id] = rankText(recs[id]);
              if (inLobby() && mine.info && need.some((id) => ranks[id])) this.lobby(mine.info); // the latest line-up
            });
          }
        },
        chat(msg) { if (room === mine) window.Lobby.chat(msg); }, // kept even mid-fight, to read on coming back
        start(info) {
          if (!inLobby()) return;
          match = onlineMatch(info);
          const cpu = info.roster.filter((r) => r.bot).length;
          net = { phase: 'count', startAt: info.at, real: info.roster.length - 1 - cpu, cpu, sentAt: 0 };
          window.Lobby.close();
          document.body.classList.add('playing');
        },
        none(why) {
          if (room !== mine) return;
          if (why === 'retry') { enter(how); return; }
          net = { phase: 'lobby' };
          if (!document.body.classList.contains('lobby-open')) window.Lobby.open(lobbyOpts(), mine.buttons);
          window.Lobby.pick(LOBBY_MESSAGES[why] || LOBBY_MESSAGES.error, why);
        },
        bot: makeBot, // computer rivals for empty seats (asked for by the host's phone only)
        state(id, v) {
          const b = match && match.online && match.bots.find((x) => x.id === id && x.remote);
          if (!b) return;
          b.d = v.d; b.score = v.s; b.seen = time;
          if (v.w) b.won = true; // they won: they stop sending soon, which must not read as leaving
          if (v.a && b.trail) b.trail.push({ d: v.d, y: v.y, v: v.v || 0 }); // where along the reef, how high, how fast
          if (!v.a && !b.gone) { b.gone = true; b.goneAt = time; b.dd = v.d; }
        },
      });
    };
    mine.buttons = {
      quick: () => enter({ kind: 'public' }),
      create: () => enter({ kind: 'create' }),
      join: (code) => enter({ kind: 'code', code }),
      start: (bots) => Online.start(bots),
      ready: (on) => Online.setReady(on), // a player says they're set; only the host starts
      kick: (id) => Online.kick(id),
      say: (n) => Online.say(n),
      sayText: (t) => Online.sayText(t),
      name: playerName,
      rename: newNickname,
      pet: () => window.Pets.current(),
      leave() { Online.cancel(); if (room === mine) net = { phase: 'lobby' }; }, // out of the room, still in the lobby
      exit() { reset(); window.ReefMap.open(); }, // Cancel: back to the map (reset leaves the room and closes the sheet)
    };
    window.Lobby.open(lobbyOpts(), mine.buttons);
  }
  // From the map: a mode with real players goes straight to its lobby.
  function lobby() {
    if (!match) return;
    const m = mode;
    Online.ready.then((on) => { if (on && mode === m && state === READY && !net && match) openLobby(); });
  }
  // After a fight with real players: back to the same room, same people, same chat.
  function returnToLobby() {
    const mine = room;
    reset(true);
    net = { phase: 'lobby' };
    window.Lobby.open(lobbyOpts(), mine.buttons, true);
    if (!Online.backToLobby()) { window.Lobby.pick(LOBBY_MESSAGES.host); }
  }
  function publish() {
    if (!net || net.phase !== 'live' || !match || time - net.sentAt < SEND_EVERY) return;
    if (match.over && !match.keep && time - match.endedAt > 2) return;
    net.sentAt = time;
    const out = {};
    out[Online.uid] = { y: Math.round(jelly.y), v: Math.round(jelly.vy), d: Math.round(match.myD != null ? match.myD : match.dist), t: Online.now(), s: score, a: state === PLAY || won ? 1 : 0, w: won ? 1 : 0 };
    for (const b of match.bots) {
      if (!b.remote) out[b.id] = { y: Math.round(b.y), d: Math.round(b.alive ? match.dist : b.dd), s: b.score, a: b.alive ? 1 : 0 };
    }
    Online.send(out);
  }
  function teamTotals() {
    let us = score, them = 0;
    for (const b of match.bots) { if (b.ally) us += b.score; else them += b.score; }
    return { us, them };
  }
  function botDie(b) {
    b.alive = false; b.deadAt = time; b.dd = b.remote && b.d != null ? b.d : match.dist;
  }

  function updateBots(dt, moving) {
    const R = JELLY_R - 2;
    for (const b of match.bots) {
      b.squash = Math.max(0, b.squash - dt * 4);
      if (state === READY) { b.y = FIGHT_Y + Math.sin(time * 2.2 + b.phase) * 9; continue; }
      // The fight is decided, or this one won it: float in place.
      if (b.alive && ((match.over && !match.keep) || b.won)) { b.tilt *= 0.9; b.y += Math.sin(time * 2.2 + b.phase) * 0.2; continue; }
      if (b.remote && b.alive) { // a real player (or a bot the host runs): follow what they publish
        // Everyone swims the same reef at the same pace. A rival is drawn a few
        // steps behind us, at exactly the height they had at that point of the
        // reef, so they are seen going through each gap just as they did. If
        // their news is running late they drop back a little further rather
        // than being guessed at.
        const here = match.dist, tr = b.trail || [];
        const last = tr[tr.length - 1];
        const late = last ? Math.max(0, here - last.d) : 0;
        b.back += (Math.max(b.off, Math.min(late + 6, 90)) - b.back) * Math.min(1, dt * 3);
        const at = here - b.back; // the point of the reef they are drawn at
        while (tr.length > 2 && tr[1].d < at) tr.shift();
        let nowY = b.y;
        if (last) {
          if (last.d <= at) { // later than we allow for: carry their last move forward
            const age = Math.min(PREDICT_MAX, (at - last.d) / Math.max(60, speed()));
            const fall = Math.min(MAX_FALL, last.v + GRAVITY * age);
            nowY = last.y + (last.v + fall) / 2 * age;
          } else {
            let i = tr.length - 1;
            while (i > 0 && tr[i - 1].d > at) i--;
            const a = tr[i - 1], c = tr[i];
            nowY = a ? a.y + (c.y - a.y) * (at - a.d) / Math.max(1, c.d - a.d) : c.y;
          }
          nowY = Math.max(JELLY_R, Math.min(FLOOR - JELLY_R, nowY));
        }
        if (b.gone && (at >= b.dd - 4 || time - b.goneAt > 1.5)) { const dd = b.dd; botDie(b); b.dd = dd; continue; }
        const py = b.y;
        b.y += (nowY - b.y) * Math.min(1, dt * 18);
        const lean = Math.max(-1, Math.min(1, (b.y - py) / (dt || 0.016) / MAX_FALL));
        b.tilt += (lean * 0.5 - b.tilt) * Math.min(1, dt * 8);
        b.x += (JELLY_X - b.back - b.x) * Math.min(1, dt * 10);
        if (!b.gone && time - b.seen > STALE) { b.gone = true; botDie(b); } // gone quiet: closed the game or lost signal
        continue;
      }
      b.vy = Math.min(MAX_FALL, b.vy + GRAVITY * dt);
      b.y += b.vy * dt;
      b.tilt += ((b.vy / MAX_FALL) * 0.5 - b.tilt) * Math.min(1, dt * 8);
      if (!b.alive) {
        if (b.y > FLOOR - JELLY_R) { b.y = FLOOR - JELLY_R; b.vy = 0; }
        if (moving) b.x -= speed() * dt;
        continue;
      }
      const target = reefs.find((f) => f.x + REEF_W > b.x - R);
      if (target && b.aimN !== target.n) {
        b.aimN = target.n;
        const fumble = Math.random() < b.slip + target.n * 0.004;
        b.aim = target.gy + 20 + rand(-10, 10) + (fumble ? (Math.random() < 0.5 ? -1 : 1) * rand(70, 110) : 0);
      }
      if (b.y > (target ? b.aim : H * 0.45) && b.vy > -260) { b.vy = PULSE; b.squash = 1; }
      if (b.y - R < 0) { b.y = R; b.vy = 0; }
      if (b.y + R > FLOOR) { b.y = FLOOR - R; botDie(b); continue; }
      for (const f of reefs) {
        if (f.n > b.lastN && f.x + REEF_W < b.x - R) { b.lastN = f.n; b.score++; }
        const nx = Math.max(f.x, Math.min(b.x, f.x + REEF_W)), dx = nx - b.x;
        if (Math.abs(dx) < R) {
          const reach = Math.sqrt(R * R - dx * dx);
          if (b.y - reach < f.gy - f.gap / 2 || b.y + reach > f.gy + f.gap / 2) { botDie(b); break; }
        }
      }
    }
  }

  function checkMatch() {
    if (!match || match.over) return;
    const playerAlive = state === PLAY;
    const rivals = match.bots.filter((b) => !b.ally), allies = match.bots.filter((b) => b.ally);
    const up = (b) => b.alive && !b.gone; // really still swimming
    const rivalsAlive = rivals.filter(up).length;
    let res = null;
    if (mode === 'team') {
      const { us, them } = teamTotals();
      const usAlive = playerAlive || allies.some(up);
      if (!usAlive && !rivalsAlive) res = { win: us > them, draw: us === them };
      else if (!rivalsAlive && us > them) res = { win: true };
      else if (!usAlive && them > us) res = { win: false };
      if (res) { res.us = us; res.them = them; }
    } else if (match.online) {
      // Online: the last one swimming wins (the owner's rule), at once, with no coral
      // target. Places go by how far each swam. Each phone reports how far it got, so
      // every phone reaches the same result whatever the internet delay.
      // Distances are compared rounded, exactly as publish() sends them, so a near tie
      // reads the same on every phone (a draw, not a different winner on each).
      const myD = Math.round(match.myD != null ? match.myD : match.dist);
      const far = (b) => (up(b) ? Infinity : Math.round((b.dd != null ? b.dd : b.d) || 0));
      if (playerAlive) {
        if (!rivalsAlive) res = { win: true, place: 1 };
      } else {
        // We're out. Someone shown as still swimming may have crashed just before us
        // and their news is on its way: wait until they go out or are seen past us.
        const pending = rivals.some((b) => up(b) && !b.won && (b.d || 0) <= myD);
        if (!pending) {
          const ahead = rivals.filter((b) => far(b) > myD).length;
          const level = rivals.filter((b) => !up(b) && far(b) === myD).length;
          res = { win: !ahead && !level, draw: !ahead && level > 0, place: ahead + 1 };
        }
      }
      if (res) res.of = rivals.length + 1;
    } else {
      // Computer rivals: the last pet swimming wins. Once they are all out, keep
      // swimming to the win-bonus score; crashing on that lap still wins.
      if (!playerAlive) res = rivalsAlive ? { win: false, place: rivalsAlive + 1 } : { win: true, place: 1 };
      else if (!rivalsAlive) {
        if (score >= BONUS_MIN_SCORE) res = { win: true, place: 1 };
        else lapToast(BONUS_MIN_SCORE);
      }
      if (res) res.of = rivals.length + 1;
    }
    if (!res) return;
    match.over = true; match.result = res; match.endedAt = time;
    // Reef Rating: fights against real players count. The server waits until
    // everyone has finished, then answers with the new rating.
    if (match.online && match.bots.some((b) => b.human) && Online.rate) {
      const m = match;
      Online.rate().then((v) => { m.rating = v; if (match === m && duelShown) { duelShown = false; showDuelResult(true); } });
    }
    res.bonus = 0;
    if (res.win) {
      if (window.Celebrate) window.Celebrate.play(); // confetti for a fight win
      if (window.Lobby) window.Lobby.haptic('success');
      fights[mode]++;
      // Against real players, winning is enough for you, but at least one of them must
      // have passed BONUS_MIN_SCORE corals: a second phone or tab crashed on purpose
      // can't farm it. Against computer rivals your win must pass BONUS_MIN_SCORE.
      const vsPlayers = match.online && match.bots.some((b) => b.human);
      if (vsPlayers && !match.bots.some((b) => b.human && b.score >= BONUS_MIN_SCORE)) res.note = 'The win bonus pays when a rival passes ' + BONUS_MIN_SCORE + ' corals';
      else if (!vsPlayers && score < BONUS_MIN_SCORE) res.note = 'Pass ' + BONUS_MIN_SCORE + ' corals in a ' + (mode === 'duel' ? 'duel' : 'swim') + ' to earn the win bonus';
      else if (paidToday() >= BONUS_PER_DAY) res.note = 'Daily win bonuses used up · back tomorrow';
      else {
        res.bonus = MODES[mode].bonus;
        fights.paid = paidToday() + 1; fights.day = today();
        window.Pets.addPearls(res.bonus);
      }
      saveFights();
      if (playerAlive) win(); else sfx.pearl();
    }
  }
  function lapToast(target) {
    if (match.lap === target) return;
    match.lap = target;
    toast = { text: 'Last one swimming! Reach ' + target, at: time };
  }
  function win() {
    state = DEAD; won = true; deadAt = time;
    if (match && match.myD == null) match.myD = match.dist;
    if (net) net.sentAt = -9;
    document.body.classList.remove('playing');
    sfx.pearl(); buzz(30);
    endRun();
  }
  function setMode(m) { mode = m; saveFights(); reset(); renderFightMenu(); }

  const rand = (a, b) => a + Math.random() * (b - a);

  // keepRoom: start a fresh run but stay in the online room we are in.
  function reset(keepRoom) {
    if (!keepRoom) {
      if (net || room) Online.leave();
      net = null; room = null;
      if (window.Lobby) window.Lobby.close();
      if (window.ReefMap) window.ReefMap.checkForUpdate(); // between fights is a safe moment to pick up a new build
    }
    jelly = { y: H * 0.45, vy: 0, squash: 0, tilt: 0 };
    reefs = [];
    pearls = [];
    sparks = [];
    score = 0;
    scroll = 0;
    newBest = false;
    if (window.Celebrate) window.Celebrate.stop();
    shake = 0;
    runPearls = 0;
    runResult = null;
    cleared = 0; runReward = 0; toast = null;
    intro = null; goal = null; goalAt = 0; bestAt = 0;
    reefCount = 0;
    won = false;
    state = READY;
    match = newMatch();
  }

  // Solo and bot fights get harder with your score. Online everyone must face
  // the same reef at the same pace, so there it follows distance swum instead.
  function pace() { return match && match.online ? Math.max(0, (match.dist - (FIRST_REEF - JELLY_X)) / SPACING) * 1.9 : cleared; } // obstacles passed: grabbing pearls must not make the swim harder
  function speed() { return Math.min(SPEED_MAX, SPEED_START + pace() * 2.2); }
  function gapSize() { return Math.max(GAP_MIN, GAP_START - (match && match.online ? reefCount * 1.9 : cleared) * 1.3); }

  function spawnReef(x) {
    // Online fights draw from the room's shared seed so every player gets the same reef.
    const R = match && match.rng ? match.rng : Math.random;
    const between = (a, b) => a + R() * (b - a);
    const gap = gapSize();
    const margin = 70;
    let gy = between(margin + gap / 2, FLOOR - margin - gap / 2);
    // Keep each gap within reach of the one before it. Swimming up is slower
    // than sinking, so the allowed climb is smaller than the allowed drop;
    // without this, some reefs were a wall that every player hit together.
    const prev = reefs[reefs.length - 1];
    if (prev) gy = Math.max(prev.gy - MAX_CLIMB, Math.min(prev.gy + MAX_DROP, gy));
    const hue = [330, 12, 280, 195][Math.floor(R() * 4)];
    const r = { x, gy, gap, hue, passed: false, seed: R() * 100, n: reefCount++ };
    reefs.push(r);
    // A pearl floats midway to the next reef, off the easy line, every so often.
    if (r.n > 0 && R() < 0.45) {
      pearls.push({ x: x - SPACING / 2 + REEF_W / 2, y: between(110, FLOOR - 110), got: false });
    }
  }

  bubbles = [];
  for (let i = 0; i < 26; i++) {
    bubbles.push({ x: Math.random() * 500, y: Math.random() * H, r: rand(1.5, 5), v: rand(14, 42), w: Math.random() * 6 });
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rand(40, 190);
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.35, 0.8), t: 0, color });
    }
  }

  // ---------- input ----------
  function press() {
    if (/\b((auth|pets|evo|map|style|lobby|egg)-open|duel-result|duel-menu)\b/.test(document.body.className)) return;
    audio();
    if (net && net.phase !== 'live') return; // in the lobby, or counting down
    if (state === READY) {
      if (match && Online.enabled) openLobby(); else begin();
    } else if (state === PLAY) {
      if (!intro) pulse();
    } else if (resultReady()) {
      again(false);
    }
  }
  // The result card's buttons (and a tap on the game) wait until the card has
  // landed and the fight is decided.
  function resultReady() {
    return state === DEAD && !evoPending && time - deadAt > 0.6 && (!match || (match.over && time - match.endedAt > 0.8));
  }
  // "Swim again" / "Rematch" / "Back to lobby". From the button, a solo swim starts straight away.
  function again(fromButton) {
    if (match && match.online && room && Online.inRoom) { returnToLobby(); return; }
    reset();
    if (fromButton && !match) begin();
  }
  function begin() {
    state = PLAY;
    document.body.classList.add('playing');
    if (match) for (const b of match.bots) b.seen = time;
    if (!match) {
      // Solo: the big pet on the start screen shrinks to its play spot first.
      const L = soloLayout();
      intro = { at: time, from: { x: W / 2, y: L.petY, s: L.petS } };
      goal = best >= SHOW_REWARD_AT ? window.Pets.nextMilestone(0) : null; // new players don't need a far-off target
      buzz(10); // a light tap where the phone supports it
      return;
    }
    go();
  }
  function go() {
    spawnReef(match && match.online ? FIRST_REEF : W + 80);
    pulse();
  }
  function pulse() {
    jelly.vy = PULSE;
    jelly.squash = 1;
    sfx.pulse();
    for (let i = 0; i < 3; i++) {
      bubbles.push({ x: JELLY_X + rand(-8, 8), y: jelly.y + 16, r: rand(1.5, 3.5), v: rand(30, 60), w: Math.random() * 6, temp: true });
    }
  }
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
  window.addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) return; // typing in chat, or a button's own Space or Enter
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) press(); }
  });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- update ----------
  function die() {
    state = DEAD;
    document.body.classList.remove('playing');
    deadAt = time;
    if (match) match.myD = match.dist;
    if (net) net.sentAt = -9; // tell the others right away
    shake = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1; // a short, gentle shake instead of a white flash
    sfx.hit();
    buzz(60);
    endRun();
    checkMatch();
  }
  // A swim still going when the app is hidden is noted, so that if the app is then
  // closed, the swim still counts toward growth the next time it opens.
  const OPEN_RUN = 'jd_open_run';
  function openRun(on) {
    try { if (on) localStorage.setItem(OPEN_RUN, String(score)); else localStorage.removeItem(OPEN_RUN); } catch (e) {}
  }
  function keepClosedRun() {
    let left = null;
    try { left = localStorage.getItem(OPEN_RUN); localStorage.removeItem(OPEN_RUN); } catch (e) {}
    if (left !== null && window.Pets) window.Pets.recordRun(parseInt(left, 10) || 0, 0);
  }
  function endRun() {
    if (score > best) { best = score; newBest = true; saveBest(); }
    if (newBest && !match && window.Celebrate) window.Celebrate.play(); // a solo new best gets confetti
    runResult = window.Pets.recordRun(score, 0); // picked-up pearls were banked as they were grabbed
    openRun(false);
    try { localStorage.setItem('jd_ran', '1'); } catch (e) {} // sign-in is offered after the first run (auth.js)
    if (runResult.evolved) {
      // The reveal waits a moment so the crash can be seen. Until it shows, a
      // tap must not start the next run, or the reveal would cover it.
      const ev = runResult.evolved;
      evoPending = true;
      setTimeout(() => { evoPending = false; window.Pets.showEvolution(ev); }, 1100);
    }
  }

  function advanceWorld(dt) {
    const v = speed();
    scroll += v * dt;
    if (match) match.dist += v * dt;
    for (const r of reefs) r.x -= v * dt;
    for (const p of pearls) p.x -= v * dt;
    while (reefs.length && reefs[0].x < -REEF_W - 120) reefs.shift();
    while (pearls.length && pearls[0].x < -30) pearls.shift();
    const last = reefs[reefs.length - 1];
    if (last.x < W + 80 - SPACING) spawnReef(last.x + SPACING);
  }

  function update(dt) {
    time += dt;
    shake = Math.max(0, shake - dt * 3.5);

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y -= b.v * dt;
      b.x += Math.sin(time * 1.5 + b.w) * 8 * dt - (state === PLAY ? speed() * 0.15 * dt : 0);
      if (b.y < -10 || b.x < -10) {
        if (b.temp) bubbles.splice(i, 1);
        else { b.y = H + 10; b.x = Math.random() * (W + 40); }
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.96; s.vy *= 0.96;
      if (s.t > s.life) sparks.splice(i, 1);
    }

    jelly.squash = Math.max(0, jelly.squash - dt * 4);

    if (state === READY) {
      jelly.y = match ? FIGHT_Y + Math.sin(time * 2.2) * 9 : H * 0.45;
      scroll += SPEED_START * dt;
      if (match) updateBots(dt, false);
      if (net && net.phase === 'count' && Online.now() >= net.startAt) {
        net.phase = 'live'; net.simT = 0;
        begin();
      }
      return;
    }

    if (intro) {
      scroll += SPEED_START * dt;
      if (time - intro.at >= INTRO) { intro = null; go(); }
      return;
    }

    if (won) {
      jelly.tilt *= 0.9;
      jelly.y += Math.sin(time * 2.2) * 0.2;
    } else {
      jelly.vy = Math.min(MAX_FALL, jelly.vy + GRAVITY * dt);
      jelly.y += jelly.vy * dt;
      jelly.tilt += ((jelly.vy / MAX_FALL) * 0.5 - jelly.tilt) * Math.min(1, dt * 8);
    }

    if (state === DEAD) {
      if (!won && jelly.y > FLOOR - JELLY_R) { jelly.y = FLOOR - JELLY_R; jelly.vy = 0; }
      if (!match) return;
      if (match.over) {
        // Keep the reef moving while anyone still swims (computer rivals too: the host's
        // phone swims those for everyone), so they can be watched to the end.
        match.keep = !!match.online && time - match.endedAt < 90 && match.bots.some((b) => b.alive && !b.won);
        if (match.keep) advanceWorld(dt);
        updateBots(dt, match.keep);
        return;
      }
      // The player is out but the fight isn't decided: play it out (sped up
      // against bots; real players are watched at their real pace).
      for (let i = 0; i < (match.online ? 1 : 3) && !match.over; i++) {
        advanceWorld(dt); updateBots(dt, true); checkMatch();
      }
      match.spectate += dt;
      if (!match.over && match.spectate > (match.online ? 60 : 20)) {
        for (const b of match.bots) if (b.alive) botDie(b);
        checkMatch();
      }
      return;
    }

    advanceWorld(dt);
    if (match) updateBots(dt, true);

    // scoring + collisions
    const jy = jelly.y, r = JELLY_R - 2;
    for (const f of reefs) {
      if (!f.passed && f.x + REEF_W < JELLY_X - r) {
        f.passed = true; score++; sfx.score();
        cleared++;
        const got = window.Pets.milestone(cleared);
        if (got) {
          runReward += got; setTimeout(sfx.pearl, 120); buzz(40);
          if (match) toast = { text: cleared + ' obstacles!  +' + got + ' pearls', at: time };
          else goalAt = time;
        }
      }
      // a moment after a reward is won, the bar moves on to the next one
      if (goal && goalAt && time - goalAt > 1.6) { goal = window.Pets.nextMilestone(cleared); goalAt = 0; }
      const nx = Math.max(f.x, Math.min(JELLY_X, f.x + REEF_W));
      if (Math.abs(nx - JELLY_X) < r) {
        const top = f.gy - f.gap / 2, bot = f.gy + f.gap / 2;
        const dx = nx - JELLY_X;
        const reach = Math.sqrt(r * r - dx * dx);
        if (jy - reach < top || jy + reach > bot) { die(); return; }
      }
    }
    for (const p of pearls) {
      if (!p.got && Math.hypot(p.x - JELLY_X, p.y - jy) < JELLY_R + 11) {
        p.got = true; runPearls++; sfx.pearl(); buzz(15); // a pearl is currency only: the score is coral passed
        window.Pets.addPearls(1); // banked now, so closing the app mid-swim never loses it
        burst(p.x, p.y, '#fff7d6', 12);
      }
    }
    if (jy + r > FLOOR) { jelly.y = FLOOR - r; die(); return; }
    if (jy - r < 0) { jelly.y = r; jelly.vy = 0; }
    if (!match && best > 0 && score > best && !bestAt) bestAt = time;
    checkMatch();
  }

  // ---------- drawing ----------
  // The play area is drawn in a flat style: solid colours and simple rounded
  // shapes, with no gradients, glows or textures.
  const TAU = Math.PI * 2;
  function wave(color, baseY, amp, len, par) { // a band of deeper water with a gently wavy top
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, baseY + Math.sin((x + scroll * par) / len) * amp);
    ctx.lineTo(W + 12, H); ctx.closePath(); ctx.fill();
  }
  function drawBackground() {
    ctx.fillStyle = '#5cc9ec';
    ctx.fillRect(0, 0, W, H);
    wave('#45b8e3', H * 0.4, 10, 170, 0.05);
    wave('#33a6d8', H * 0.68, 12, 130, 0.1);

    ctx.fillStyle = '#2a93c8'; // distant rounded mounds
    for (let i = 0; i < 6; i++) {
      const span = W + 220, x = ((i * 150 - scroll * 0.2) % span + span) % span - 110, r = 44 + (i * 23) % 34;
      ctx.beginPath(); ctx.arc(x, FLOOR - 4 + r * 0.42, r, 0, TAU); ctx.fill();
    }

    ctx.fillStyle = 'rgba(38,176,140,0.6)'; // kelp: plain rounded blades that sway
    for (let i = 0; i < 6; i++) {
      const span = W + 120, x = ((i * 113 - scroll * 0.35) % span + span) % span - 60;
      const h = 58 + (i * 37) % 52, sway = Math.sin(time * 1.2 + i) * 5;
      ctx.beginPath(); ctx.moveTo(x - 5, FLOOR + 4);
      ctx.quadraticCurveTo(x - 8 + sway, FLOOR - h * 0.5, x + sway, FLOOR - h);
      ctx.quadraticCurveTo(x + 8 + sway, FLOOR - h * 0.5, x + 5, FLOOR + 4);
      ctx.closePath(); ctx.fill();
    }
  }

  function drawBubbles() {
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    for (const b of bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); }
  }

  function roundRect(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // A coral tower: one flat rounded column with a few buds at the open end.
  const REEF_COLORS = { 330: ['#ff8fb1', '#ffc4d6'], 12: ['#ff9f6b', '#ffd2b3'], 280: ['#b596ff', '#ded2ff'], 195: ['#4fcfc2', '#b9f0e9'] };
  function drawCoral(x, y, w, h, hue, seed, fromTop) {
    if (h <= 0) return;
    const c = REEF_COLORS[hue] || REEF_COLORS[330];
    const tip = fromTop ? y + h : y, dir = fromTop ? -1 : 1;
    ctx.fillStyle = c[1]; // buds, peeking out from behind the end of the column
    for (let i = 0; i < 3; i++) {
      const bx = x + 13 + i * ((w - 26) / 2), br = 8 + ((seed * (i + 3) * 7.3) % 4);
      ctx.beginPath(); ctx.arc(bx, tip - dir * (4 + ((seed * (i + 1) * 3.1) % 5)), br, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = c[0];
    // two or three short arms on the sides, away from the open end (so never in the gap);
    // decoration only, the hit area is still the plain column
    const far = fromTop ? 0 : FLOOR, room = Math.abs(far - tip) - 34;
    if (room > 20) {
      const n = room > 90 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const left = (i + Math.floor(seed)) % 2 === 0;
        const along = 34 + room * ((i + 0.5 + ((seed * (i + 2) * 5.7) % 0.6) - 0.3) / n); // distance from the open end
        const by = tip + dir * along, ax = left ? x + 2 : x + w - 2, out = left ? -1 : 1, len = 10 + ((seed * (i + 4)) % 4);
        roundRect(Math.min(ax, ax + out * (len + 5)), by - 5, len + 5, 10, 5); ctx.fill();         // the arm
        roundRect(ax + out * len - 5, by - 18, 10, 23, 5); ctx.fill();                             // it turns upward, like branching coral
        ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(ax + out * len, by - 18, 5.5, 0, TAU); ctx.fill(); ctx.fillStyle = c[0];
      }
    }
    roundRect(x + 2, fromTop ? y - 40 : y, w - 4, h + 40, 14); ctx.fill(); // the far end runs off the screen
    ctx.fillStyle = 'rgba(255,255,255,0.24)'; // one soft stripe
    roundRect(x + 11, fromTop ? y + 4 : y + 16, 7, Math.max(0, h - 22), 3.5); ctx.fill();
  }

  function drawReefs() {
    for (const r of reefs) {
      const top = r.gy - r.gap / 2, bot = r.gy + r.gap / 2;
      drawCoral(r.x, 0, REEF_W, top, r.hue, r.seed, true);
      drawCoral(r.x, bot, REEF_W, FLOOR - bot + 10, r.hue, r.seed + 3, false);
    }
  }

  function drawPearls() {
    for (const p of pearls) {
      if (p.got) continue;
      const y = p.y + Math.sin(time * 3 + p.x * 0.01) * 4;
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(p.x, y, 15, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(p.x, y, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x - 3, y - 3, 2.8, 0, TAU); ctx.fill();
    }
  }

  function drawFloor() {
    ctx.fillStyle = '#f5d78f';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, FLOOR + Math.sin((x + scroll) / 22) * 3);
    ctx.lineTo(W + 8, H);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 9; i++) { // pebbles and shells
      const span = W + 80, x = ((i * 71 - scroll) % span + span) % span - 40;
      ctx.fillStyle = i % 3 === 0 ? '#fff3cf' : '#e7bf72';
      ctx.beginPath(); ctx.ellipse(x, FLOOR + 16 + (i * 13) % 20, 5 + (i % 3) * 2, 3, 0, 0, TAU); ctx.fill();
    }
  }

  // How big a pet is drawn in a fight. In a duel both pets are about 64pt across,
  // like a solo swim; in the crowded modes they keep the smaller FIGHT_SCALE.
  // Only the drawing grows: hit areas and physics are the same.
  function fightScale(sp, stage, style) {
    if (mode !== 'duel') return FIGHT_SCALE;
    return window.Creatures.swimZoom(sp, stage, { style }) * pt(64) / 46;
  }
  // A white capsule with a name in it, centred on x, y (12pt navy).
  function nameTag(str, x, y, bg, color) {
    ctx.font = `600 ${pt(12)}px ${FONT}`;
    const w = Math.min(ctx.measureText(str).width, pt(110)) + pt(16), h = pt(20);
    ctx.fillStyle = bg || 'rgba(255,255,255,0.92)'; roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color || NAVY;
    ctx.fillText(str, x, y + 0.5, pt(110));
  }
  const TAG_UP = () => (mode === 'duel' ? pt(46) : 40); // name tags sit just above the pet
  // While a duel counts down, the two pets wait side by side with a gap; once it
  // starts, the rival slides back to its place just behind you.
  const SIDE_GAP = () => pt(96);
  function sideBy() {
    if (mode !== 'duel' || !net) return 0;
    if (net.phase === 'count') return 1;
    if (net.phase !== 'live') return 0;
    const k = (Online.now() - net.startAt) / 600;
    return k >= 1 ? 0 : 1 - k * k;
  }
  function drawBots() {
    if (!match) return;
    const side = sideBy(), counting = state === READY && net && net.phase === 'count';
    for (const b of match.bots) {
      if (b.x < -50) continue;
      if (!b.sc || b.scK !== view.k) { b.sc = fightScale(b.sp, b.stage, b.style); b.scK = view.k; }
      ctx.save();
      ctx.translate(side ? b.x + (JELLY_X + SIDE_GAP() - b.x) * side : b.x, b.y);
      // rivals are ghosted, so your own pet always reads first (not while waiting to start)
      ctx.globalAlpha = counting ? 1 : b.alive ? 0.55 : 0.3;
      ctx.save();
      ctx.rotate(b.alive ? b.tilt : Math.PI * 0.9 * Math.min(1, (time - b.deadAt) * 2));
      window.Creatures.draw(ctx, b.sp, b.stage, time + b.phase, { squash: b.squash, tilt: b.tilt, dead: !b.alive, scale: b.sc, style: b.style });
      ctx.restore();
      ctx.globalAlpha = 1;
      // the name tag sits centred right above the pet and goes where it goes
      const tagY = -TAG_UP() - ((b.style || {}).hat ? pt(8) : 0);
      if (b.alive && (mode !== 'death' || b.human)) nameTag(b.name, 0, tagY, b.ally ? '#dff7ef' : '#ffffff');
      ctx.restore();
    }
    // "You" only while counting down; once the swim starts your pet is the one that isn't ghosted
    if (state === READY && net && net.phase === 'count') {
      const up = TAG_UP() + ((window.Pets.current().style || {}).hat ? pt(8) : 0);
      nameTag('You', JELLY_X, jelly.y - up, ACCENT, '#ffffff');
    }
  }

  // In a solo swim the pet is drawn about 64pt across, so its outfit shows. Only the
  // drawing grows: the hit area (JELLY_R) and the physics are the same as before.
  function runScale() {
    const pet = window.Pets.current();
    return window.Creatures.swimZoom(pet.sp, pet.stage, { style: pet.style }) * pt(64) / 46;
  }
  function drawJelly() {
    const dead = state === DEAD && !won;
    const pet = window.Pets.current();
    const one = (x, y, sc, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(dead ? Math.PI * 0.9 * Math.min(1, (time - deadAt) * 2) : jelly.tilt);
      window.Creatures.draw(ctx, pet.sp, pet.stage, time, { squash: jelly.squash, tilt: jelly.tilt, dead, scale: sc, style: pet.style });
      ctx.restore();
    };
    if (!match && state === READY) { // the start screen: big and centred, with a slow bob
      const L = soloLayout();
      one(W / 2, L.petY + (calm() ? 0 : Math.sin(time * 1.6) * 5), L.petS, 1);
      return;
    }
    if (intro) {
      const k = Math.min(1, (time - intro.at) / INTRO), f = intro.from;
      const to = runScale();
      if (calm()) { one(f.x, f.y, f.s, 1 - k); one(JELLY_X, jelly.y, to, k); return; } // a cross-fade, nothing moves
      const e = 1 - Math.pow(1 - k, 3); // ease out
      one(f.x + (JELLY_X - f.x) * e, f.y + (jelly.y - f.y) * e, f.s + (to - f.s) * e, 1);
      return;
    }
    one(JELLY_X, jelly.y, match ? (mode === 'duel' ? runScale() : FIGHT_SCALE) : runScale(), 1);
  }

  function drawSparks() {
    for (const s of sparks) {
      ctx.globalAlpha = 1 - s.t / s.life;
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif';
  // Text on a card: plain, with no dark edge (text() is for words drawn straight onto the water).
  function plain(str, x, y, size, color, weight) {
    ctx.font = `${weight || 700} ${size}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = color || '#1c1c1e';
    ctx.fillText(str, x, y);
  }
  // Words drawn straight onto the water: flat ink, no outline, like the map header.
  const INK = '#2d2a45', ACCENT = '#6a5ae2', MUTED = '#6e6a8a', GOOD = '#1b7a60';
  function text(str, x, y, size, color, weight) { plain(str, x, y, size, color || INK, weight || 700); }
  // A flat white pill with a word on it (the ready screen's call to action).
  function pill(str, x, y, size, color, bg) {
    ctx.font = `700 ${size}px ${FONT}`;
    const w = ctx.measureText(str).width + size * 2.2, h = size * 2.3;
    ctx.fillStyle = bg || '#ffffff'; roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    plain(str, x, y + 1, size, color, 700);
  }
  // Each mode's badge colour (deep enough for white text), echoing its stop on the map.
  const MODE_INK = { solo: '#b83268', duel: '#2b6aa8', team: '#1b7a60', death: '#5646d0' };
  // A small white chip with an icon drawn at its left; returns its width (measure with draw = false).
  function chip(str, x, y, icon, draw) {
    ctx.font = `700 13px ${FONT}`;
    const w = ctx.measureText(str).width + 46, h = 30;
    if (draw === false) return w;
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; roundRect(x, y - h / 2, w, h, h / 2); ctx.fill();
    icon(x + 17, y);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(str, x + 30, y + 1);
    return w;
  }
  function trophyIcon(x, y, color) {
    ctx.fillStyle = color || '#f2b233';
    ctx.beginPath(); ctx.moveTo(x - 6, y - 7); ctx.lineTo(x + 6, y - 7); ctx.lineTo(x + 5, y - 1); ctx.quadraticCurveTo(x, y + 4, x - 5, y - 1); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 1.2, y + 1, 2.4, 4); roundRect(x - 4.5, y + 4.5, 9, 3, 1.5); ctx.fill();
    ctx.strokeStyle = color || '#f2b233'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x - 6, y - 4, 2.6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 6, y - 4, 2.6, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  }
  function pearlIcon(x, y) {
    ctx.fillStyle = '#ffcf6b'; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - 2, y - 2, 2.2, 0, TAU); ctx.fill();
  }

  // ---------- the solo start screen (iOS clean) ----------
  const NAVY = '#12304a'; // all words on the water: 6:1 or better on every band of it, no outlines
  // A plain navy label with a small navy icon at its left; returns its width (measure with draw = false).
  function label(str, x, y, icon, draw) {
    ctx.font = `500 ${pt(14)}px ${FONT}`;
    const w = ctx.measureText(str).width + pt(22);
    if (draw === false) return w;
    icon(x + pt(8), y);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = NAVY; ctx.fillText(str, x + pt(22), y + 1);
    return w;
  }
  function sproutIcon(x, y) {
    ctx.strokeStyle = NAVY; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x, y - 2); ctx.stroke();
    ctx.fillStyle = NAVY;
    ctx.beginPath(); ctx.ellipse(x - 4, y - 3, 4.5, 2.4, -0.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 4, y - 5, 4.5, 2.4, 0.6, 0, TAU); ctx.fill();
  }
  function navyTrophy(x, y) { const keep = ctx.fillStyle; trophyIcon(x, y, NAVY); ctx.fillStyle = keep; }
  // The tallest kelp blade reaches 102 units above the sand (drawBackground); the start
  // screen keeps clear of it, with a little open water to spare.
  const KELP_TOP = FLOOR - 102 - 10;
  // The start screen is one centred column: title, subtitle, pet, name, button, hint,
  // labels. It sits between the top bar and the kelp; on short screens the pet
  // shrinks (down to 100pt) before anything may overlap. Play-field units.
  function soloLayout() {
    const top = (barBottom + 12) / view.k, bottom = KELP_TOP;
    const rows = [['title', 30], ['gap', 2], ['sub', 18], ['gap', 18], ['pet', 0], ['gap', 8], ['name', 20], ['gap', 20], ['btn', 52], ['gap', 14], ['hint', 18], ['gap', 6], ['labels', 18]];
    const fixed = rows.reduce((a, [, h]) => a + pt(h), 0);
    const petH = Math.max(pt(100), Math.min(pt(130), bottom - top - fixed));
    let y = top + Math.max(0, (bottom - top - fixed - petH) / 2);
    const at = {};
    for (const [k, h] of rows) { const hh = k === 'pet' ? petH : pt(h); at[k] = y + hh / 2; y += hh; }
    const pet = window.Pets.current();
    // measured at half size, so the zoom limit for tiny baby drawings never caps it
    const petS = window.Creatures.fitZoom(pet.sp, pet.stage, { fill: 0.5, style: pet.style }) * petH / 46;
    return { titleY: at.title, subY: at.sub, petY: at.pet, petS, nameY: at.name, btnY: at.btn, btnH: pt(52), howY: at.hint, goalY: at.labels };
  }
  function drawSoloStart() {
    const cx = W / 2, L = soloLayout();
    plain('Solo swim', cx, L.titleY, pt(26), NAVY, 500);
    plain('A reef adventure', cx, L.subY, pt(14), NAVY, 400);
    plain(window.Pets.nameOf(window.Pets.selected), cx, L.nameY, pt(16), NAVY, 500);
    // the one filled button: at most 320pt wide, 40pt from the edges on a phone; a slow pulse
    const k = calm() ? 1 : 1 + Math.sin(time * 2.4) * 0.018;
    const bw = Math.min(pt(320), W - pt(80)) * k, bh = L.btnH * k;
    ctx.fillStyle = ACCENT; roundRect(cx - bw / 2, L.btnY - bh / 2, bw, bh, bh / 2); ctx.fill();
    plain('Tap to swim', cx, L.btnY + 1, pt(17), '#ffffff', 600);
    plain('Tap to swim up. Dodge the coral.', cx, L.howY, pt(14), NAVY, 400);
    const g = window.Pets.growth(), items = [];
    if (g) items.push([g.ready ? 'Ready to evolve' : 'Growth ' + g.passes + ' of ' + g.runs, sproutIcon]);
    if (best > 0) items.push(['Best ' + best, navyTrophy]);
    const gap = pt(22);
    let x = cx - (items.reduce((a, [t, i]) => a + label(t, 0, 0, i, false), 0) + gap * (items.length - 1)) / 2;
    for (const [t, i] of items) x += label(t, x, L.goalY, i) + gap;
  }
  // In a solo swim: one white capsule at the top, above the coral, with the score on
  // the left and the bar toward this swim's pearl reward on the right. The reward
  // counts obstacles passed (Pets.milestone), not score, so the caption says so.
  // Its size is fixed, so it never moves as the score grows.
  function capsuleBox() {
    const h = pt(56), w = goal ? Math.min(pt(260), W - pt(32)) : pt(96);
    return { x: W / 2 - w / 2, y: (safeTop + 10) / view.k, w, h };
  }
  function drawSoloRun() {
    const B = capsuleBox(), cy = B.y + B.h / 2;
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; roundRect(B.x, B.y, B.w, B.h, pt(18)); ctx.fill();
    const slot = goal ? pt(72) : B.w;
    plain(String(score), B.x + slot / 2, cy + 1, pt(30), NAVY, 500);
    if (goal) {
      const bx = B.x + slot, bw = B.w - slot - pt(16), bh = pt(8), by = cy - pt(9);
      const from = goal[0] - window.Pets.REWARD_EVERY; // the bar runs from the last reward to the next
      const f = goalAt ? 1 : Math.max(0, Math.min(1, (cleared - from) / (goal[0] - from)));
      // a single soft pulse when the reward is reached
      const pk = goalAt && !calm() ? Math.max(0, 1 - (time - goalAt) / 0.5) : 0, grow = Math.sin(pk * Math.PI) * pt(2);
      ctx.fillStyle = '#dde6ef'; roundRect(bx, by - bh / 2 - grow, bw, bh + grow * 2, bh / 2 + grow); ctx.fill();
      if (f > 0) { ctx.fillStyle = '#f2b233'; roundRect(bx, by - bh / 2 - grow, Math.max(bh, bw * f), bh + grow * 2, bh / 2 + grow); ctx.fill(); }
      // The big number is the coral passed, the same count the reward uses:
      // "32 / 50 coral · 5 pearls".
      const cap = goalAt ? goal[1] + ' pearls won' : Math.min(cleared, goal[0]) + ' / ' + goal[0] + ' coral · ' + goal[1] + ' pearls';
      ctx.font = `500 ${pt(12)}px ${FONT}`;
      const ty = cy + pt(11);
      pearlIcon(bx + 6, ty);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = NAVY;
      ctx.fillText(cap, bx + 15, ty + 0.5, bw - 15);
    }
    if (bestAt && time - bestAt < 2.2) {
      const k = (time - bestAt) / 2.2;
      ctx.globalAlpha = k < 0.75 ? 1 : (1 - k) / 0.25;
      plain('New best', W / 2, B.y + B.h + pt(22), pt(17), NAVY, 600);
      ctx.globalAlpha = 1;
    }
  }

  // A pet's face in a small circle (the duel capsule's avatars).
  function avatar(sp, stage, style, x, y, r, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = '#e3f3ff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.translate(x, y + r * 0.08);
    window.Creatures.draw(ctx, sp, stage, time, { scale: window.Creatures.fitZoom(sp, stage, { fill: 0.5, style }) * r * 1.7 / 46, style });
    ctx.restore();
  }
  // In a duel: the pause button on the left and one white capsule beside it, like a
  // solo swim's. You on the left, a grey "vs", your rival on the right. Its size is
  // fixed, so nothing moves as scores grow. Both sit a little below the top safe area.
  const DUEL_TOP = () => (Math.max(safeTop, 12) + 14) / view.k;
  function drawDuelRun() {
    const b = match.bots[0], pet = window.Pets.current();
    const left = pt(16 + 36 + 10), right = W - pt(16); // clear of the pause button
    const w = Math.min(pt(320), right - left), h = pt(56), x = left + (right - left - w) / 2, y = DUEL_TOP(), cy = y + h / 2;
    placePause(true, pt(16 + 18), cy);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; roundRect(x, y, w, h, pt(18)); ctx.fill();
    const r = pt(18), out = !b.alive || b.gone;
    avatar(pet.sp, pet.stage, pet.style, x + pt(10) + r, cy, r);
    avatar(b.sp, b.stage, b.style, x + w - pt(10) - r, cy, r, out ? 0.45 : 1);
    const room = w / 2 - pt(10) - r * 2 - pt(8) - pt(16); // text width each side, clear of the "vs"
    ctx.textBaseline = 'middle';
    ctx.font = `500 ${pt(12)}px ${FONT}`; ctx.fillStyle = MUTED;
    ctx.textAlign = 'left'; ctx.fillText('You', x + pt(18) + r * 2, cy - pt(11), room);
    ctx.textAlign = 'right'; ctx.fillText(b.name, x + w - pt(18) - r * 2, cy - pt(11), room);
    ctx.font = `600 ${pt(24)}px ${FONT}`; ctx.fillStyle = NAVY;
    ctx.textAlign = 'left'; ctx.fillText(String(score), x + pt(18) + r * 2, cy + pt(8));
    ctx.fillStyle = out ? MUTED : NAVY;
    ctx.textAlign = 'right'; ctx.fillText(String(b.score), x + w - pt(18) - r * 2, cy + pt(8));
    plain('vs', x + w / 2, cy + 1, pt(14), '#8e8aa6', 500);
    if (toast && time - toast.at < 2.6) { // a milestone banner under the capsule, which floats up and fades
      const k = (time - toast.at) / 2.6;
      ctx.globalAlpha = k < 0.8 ? 1 : (1 - k) / 0.2;
      pill(toast.text, x + w / 2, y + h + pt(28) - k * 14, 16, GOOD);
      ctx.globalAlpha = 1;
    }
  }
  // Counting down to an online start: the number, who you're up against and what
  // wins. The two pets wait in the water below with their name tags.
  function drawCountdown() {
    const cx = W / 2, top = (safeTop + 16) / view.k;
    const title = mode === 'duel' && match && match.bots[0] ? 'You vs ' + match.bots[0].name : MODES[mode].label;
    plain(title, cx, top + pt(22), pt(24), NAVY, 600);
    plain('Last one swimming wins.', cx, top + pt(52), pt(15), NAVY, 400);
    if (net.cpu) { // only when a computer rival swims: plain text right under what wins
      const who = (net.real ? net.real + ' player' + (net.real === 1 ? '' : 's') + ' and ' : '') + net.cpu + ' computer rival' + (net.cpu === 1 ? '' : 's');
      plain('Against ' + who, cx, top + pt(74), pt(15), NAVY, 400);
    }
    const n = Math.max(1, Math.ceil((net.startAt - Online.now()) / 1000));
    const dy = Math.min(FIGHT_Y - pt(120), top + pt(150));
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, dy, pt(44), 0, TAU); ctx.fill();
    plain(String(n), cx, dy + 2, pt(52), ACCENT, 700);
  }

  // Reef Rating after an online fight: "Seahorse 1,124 (+18)", or while placing
  // "Placing 2 of 5 (+40)". Empty while the server hasn't answered, or if the
  // fight didn't count.
  function ratingText() {
    const v = match && match.rating;
    if (!v || !v.mine) return '';
    const R = window.JellyRating, k = R.rank({ r: v.mine.to, n: v.mine.n }), dl = v.mine.to - v.mine.from;
    const delta = '(' + (dl >= 0 ? '+' : '−') + Math.abs(dl) + ')';
    return k.placing ? 'Placing ' + k.played + ' of ' + k.of + ' ' + delta : k.name + ' ' + k.r.toLocaleString('en-US') + ' ' + delta;
  }

  // ---------- a duel's result card (index.html #duel-result) ----------
  // Both players side by side, what was won, and two ways on. The back arrow and
  // the pearl pill hide while it shows.
  let duelShown = false;
  function showDuelResult(show) {
    if (show === duelShown) return;
    duelShown = show;
    document.body.classList.toggle('duel-result', show);
    if (!show) return;
    const res = match.result, b = match.bots[0], pet = window.Pets.current(), C = window.Creatures;
    $('dr-title').textContent = res.win ? 'You won' : res.draw ? "It's a tie" : b.name + ' won this one';
    // Online the last one swimming wins, so coral can be level: say what decided it.
    // A win that paid no bonus says why (the rival passed too few corals, or the daily cap).
    const level = match.online && !res.draw && score === b.score ? (res.win ? 'Same coral, you swam further' : 'Same coral, ' + b.name + ' swam further') : '';
    const why = [level, res.note].filter(Boolean).join('. ');
    $('dr-why').textContent = why;
    $('dr-why').style.display = why ? '' : 'none';
    C.renderTo($('dr-me-pet'), pet.sp, pet.stage, { size: 64, fit: true, pad: 0.12, mark: false, style: pet.style || null });
    C.renderTo($('dr-them-pet'), b.sp, b.stage, { size: 64, fit: true, pad: 0.12, mark: false, style: b.style || null });
    $('dr-me-score').textContent = score;
    $('dr-them-score').textContent = b.score;
    $('dr-them-name').textContent = b.name;
    $('dr-me-score').classList.toggle('win', !!res.win);
    $('dr-them-score').classList.toggle('win', !res.win && !res.draw);
    const won = runPearls + (res.bonus || 0) + runReward;
    $('dr-pearls').style.display = won > 0 ? '' : 'none';
    $('dr-pearls-text').textContent = won + (won === 1 ? ' pearl won' : ' pearls won');
    // duel runs count toward growth (Pets.recordRun), in the Nursery's words
    $('dr-grow').textContent = runResult ? runResult.text : '';
    $('dr-grow').style.display = runResult ? '' : 'none';
    const n = fights.duel || 0;
    $('dr-wins').textContent = n + (n === 1 ? ' win' : ' wins') + ' at Duel Rock';
    const rt = ratingText();
    $('dr-rating').textContent = rt;
    $('dr-rating').style.display = rt ? '' : 'none';
    setTimeout(() => { if (duelShown) $('dr-again').focus({ preventScroll: true }); }, 0);
  }
  // Play again: a friend room goes back to the same room (the host starts the
  // rematch once the friend is back too); a quick match looks for a new public
  // room; a duel with a computer rival on this phone starts straight away.
  function playAgain() {
    const how = room && room.how;
    if (match.online && how && how.kind !== 'public' && Online.inRoom) { returnToLobby(); return; }
    if (match.online) {
      reset(); openLobby();
      if (how && how.kind === 'public') window.Lobby.quick();
      return;
    }
    reset(); begin();
  }

  // ---------- a duel's pause button (index.html #duel-pause) ----------
  // Online the duel can't stop for one player, so the card only offers to leave;
  // against a computer rival on this phone it really pauses.
  let paused = false, lastPause = '';
  function placePause(show, x, y) {
    const key = show ? Math.round(x) + ',' + Math.round(y) : '';
    if (key === lastPause) return;
    lastPause = key;
    document.body.classList.toggle('duel-on', !!show);
    if (!show) { closeDuelMenu(); return; }
    const btn = $('duel-pause');
    btn.style.left = (view.x + x * view.k - 22) + 'px';
    btn.style.top = (view.y + y * view.k - 22) + 'px';
  }
  function openDuelMenu() {
    if (state !== PLAY || !match) return;
    paused = !match.online;
    $('dm-leave').textContent = 'Leave duel';
    $('dm-title').textContent = match.online ? 'Leave the duel?' : 'Paused';
    $('dm-text').textContent = match.online ? 'The duel keeps going while this is open.' : '';
    document.body.classList.add('duel-menu');
    $('dm-keep').focus({ preventScroll: true });
  }
  // The app went to the background mid-swim: pause it (solo and computer fights),
  // with the same card, so coming back never drops you in mid-air.
  function pauseForBackground() {
    if (state !== PLAY || (match && match.online)) return;
    paused = true;
    $('dm-title').textContent = 'Paused';
    $('dm-text').textContent = '';
    $('dm-leave').textContent = match ? 'Leave ' + (mode === 'duel' ? 'duel' : 'fight') : 'End swim';
    document.body.classList.add('duel-menu');
  }
  function closeDuelMenu() {
    paused = false;
    document.body.classList.remove('duel-menu');
  }

  // The result card's two real buttons, laid over the canvas card (index.html #result-actions).
  function placeActions(show, x, y, w, h, primary) {
    const key = show ? [x, y, w, h, primary].join() : '';
    if (key === lastActions) return;
    lastActions = key;
    document.body.classList.toggle('result-on', !!show);
    if (!show) return;
    const box = document.getElementById('result-actions');
    box.style.left = (view.x + x * view.k) + 'px';
    box.style.top = (view.y + y * view.k) + 'px';
    box.style.width = (w * view.k) + 'px';
    document.getElementById('res-again').textContent = primary;
  }

  function drawHUD() {
    const cx = W / 2;
    if (state !== DEAD) { placeActions(false); showDuelResult(false); }
    if (!(state === PLAY && mode === 'duel' && match && !intro)) placePause(false);
    if (state === PLAY && intro) {
      // nothing over the water while the pet takes its place
    } else if (state === PLAY && !match) {
      drawSoloRun();
    } else if (state === PLAY && mode === 'duel') {
      drawDuelRun();
    } else if (state === PLAY) {
      // Survival and team fights: the score and how the fight stands sit on one white
      // capsule at the top, like the solo swim's, so they read over any water or coral.
      let line = '';
      if (match) {
        if (mode === 'team') { const t = teamTotals(); line = 'Your team ' + t.us + '  ·  Rivals ' + t.them; }
        else if (mode === 'duel') { const b = match.bots[0]; line = b.name + ': ' + b.score + (b.alive && !b.gone ? '' : ' · out'); }
        else line = 'Still swimming: ' + (1 + match.bots.filter((b) => b.alive).length) + ' of ' + (match.bots.length + 1);
      }
      ctx.font = `600 ${pt(13)}px ${FONT}`;
      const bw = Math.max(pt(96), ctx.measureText(line).width + pt(36)), bh = line ? pt(72) : pt(56);
      const bx = cx - bw / 2, by = (safeTop + 10) / view.k;
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; roundRect(bx, by, bw, bh, pt(18)); ctx.fill();
      plain(String(score), cx, by + pt(line ? 26 : 29), pt(30), NAVY, 500);
      if (line) plain(line, cx, by + bh - pt(16), pt(13), NAVY, 600);
      if (toast && time - toast.at < 2.6) { // a milestone banner, which floats up and fades
        const k = (time - toast.at) / 2.6;
        ctx.globalAlpha = k < 0.8 ? 1 : (1 - k) / 0.2;
        pill(toast.text, cx, (match ? 160 : 140) - k * 14, 16, GOOD);
        ctx.globalAlpha = 1;
      }
    } else if (state === READY && !match) {
      drawSoloStart();
    } else if (state === READY && net && net.phase === 'count') {
      drawCountdown();
    } else if (state === READY) {
      // No big title here: the map header already names the game. Just what
      // kind of swim this is, the pet, and one clear call to action.
      // The mode as a coloured badge, what wins underneath in smaller type.
      const M = MODES[mode], line = (Online.enabled && M.online) || M.blurb;
      pill(M.label, cx, 192, 16, '#ffffff', MODE_INK[mode] || ACCENT);
      text(match ? line.split(' · ').slice(1).join(' · ') : 'A reef adventure', cx, 228, 14, INK, 600);
      if (net && net.phase === 'count') {
        // the countdown number sits on a white disc, the line-up on a chip under it
        const cy = H * 0.66;
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy - 4, 36, 0, TAU); ctx.fill();
        plain(String(Math.max(1, Math.ceil((net.startAt - Online.now()) / 1000))), cx, cy - 2, 42, ACCENT, 800);
        const who = [];
        if (net.real) who.push(net.real + ' player' + (net.real === 1 ? '' : 's'));
        if (net.cpu) who.push(net.cpu + ' computer rival' + (net.cpu === 1 ? '' : 's'));
        pill('Against ' + who.join(' + '), cx, cy + 58, 13, INK, 'rgba(255,255,255,0.92)');
      } else {
        pill(!match ? 'Tap to swim' : Online.enabled ? 'Tap to enter the lobby' : 'Tap to fight', cx, H * 0.66, 19, ACCENT);
        // next reward and best score as two chips side by side
        const nm = best >= SHOW_REWARD_AT ? window.Pets.nextMilestone(0) : null, chips = [];
        if (nm) chips.push(['+' + nm[1] + ' pearls at ' + nm[0], pearlIcon]);
        if (best > 0) chips.push(['Best ' + best, trophyIcon]);
        const cy = H * 0.66 + 52, gap = 8;
        let x = cx - (chips.reduce((a, [t, i]) => a + chip(t, 0, 0, i, false), 0) + gap * (chips.length - 1)) / 2;
        for (const [t, i] of chips) x += chip(t, x, cy, i) + gap;
        // how to play, only while the player is new
        if (best < 10) text('Tap to rise · slip through the coral', cx, cy + (chips.length ? 34 : 0), 12, 'rgba(45,42,69,0.78)', 600);
      }
    } else if (mode === 'duel' && match) {
      // a duel's result is its own card (index.html #duel-result); until the rival
      // finishes, just a line saying so
      placeActions(false);
      showDuelResult(!!match.result && resultReady());
      if (!match.result) plain('Waiting for ' + match.bots[0].name + ' to finish', cx, cardTop + 20, 17, NAVY, 500);
    } else {
      const t = Math.min(1, (time - deadAt) * 2.5);
      const py = cardTop + (1 - t) * (1 - t) * -200;
      let title = 'Washed up!', detail = newBest ? 'New best!' : '', bonus = 0, waiting = false, note = '';
      if (match) {
        const res = match.result, ord = (n) => n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || (n % 100 > 10 && n % 100 < 14) ? 0 : n % 10]);
        if (!res) { waiting = true; title = 'Still swimming…'; }
        else if (res.win) title = mode === 'team' ? 'Your team wins!' : 'Victory!';
        else if (res.draw) title = 'A draw!';
        else title = mode === 'death' ? ord(res.place) + ' place' : 'Defeated';
        if (mode === 'team') { const t = teamTotals(); detail = 'Your team ' + t.us + '  ·  Rivals ' + t.them; }
        else if (mode === 'duel') detail = 'You ' + score + '  ·  ' + match.bots[0].name + ' ' + match.bots[0].score;
        else if (res) detail = 'Finished ' + ord(res.place) + ' of ' + res.of;
        if (res && ratingText()) detail += '  ·  ' + ratingText();
        if (res) bonus = res.bonus;
        if (res && res.note) note = res.note;
      }
      const won = match && match.result && match.result.win;
      // Lay the card out top to bottom first, so it is as tall as what it holds
      // and its buttons (48 css px tall) always fit inside it.
      const CW = 270, btnH = Math.max(40, 48 / view.k);
      let y = 162;
      const rows = [];
      if (detail) { rows.push(['detail', y]); y += 24; }
      if (runResult) {
        rows.push(['pearls', y]); y += 24;
        if (pearlParts(bonus).length > 1) { rows.push(['parts', y]); y += 20; }
        rows.push(['progress', y]); y += 22;
        if (note) { rows.push(['note', y]); y += 20; }
      }
      const btnY = y + 8, cardH = btnY + btnH + 18;
      // A plain white card with a soft shadow, in the clean iOS manner.
      ctx.save(); ctx.shadowColor = 'rgba(80,70,140,0.25)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#ffffff'; roundRect(cx - CW / 2, py, CW, cardH, 28); ctx.fill();
      ctx.restore();
      plain(title, cx, py + 40, title.length > 12 ? 23 : 28, won ? '#35c29b' : '#2d2a45', 700);
      // score and best each sit on their own pastel tile
      ctx.fillStyle = '#ece7ff'; roundRect(cx - 107, py + 66, 100, 76, 18); ctx.fill();
      ctx.fillStyle = '#ffe6ef'; roundRect(cx + 7, py + 66, 100, 76, 18); ctx.fill();
      plain('Coral', cx - 57, py + 84, 12, ACCENT, 700);
      plain(String(score), cx - 57, py + 115, 36, '#2d2a45', 700);
      plain('Best', cx + 57, py + 84, 12, '#d9457f', 700);
      plain(String(best), cx + 57, py + 115, 36, '#2d2a45', 700);
      for (const [kind, ry] of rows) {
        if (kind === 'detail') plain(detail, cx, py + ry, 14, won || newBest ? GOOD : INK, 600);
        else if (kind === 'pearls') {
          const all = runPearls + bonus + runReward;
          const str = '+' + all + ' pearl' + (all === 1 ? '' : 's') + ' earned';
          ctx.font = `600 14px ${FONT}`;
          const w = ctx.measureText(str).width;
          pearlIcon(cx - w / 2 - 5, py + ry);
          plain(str, cx + 6, py + ry, 14, INK, 600);
        } else if (kind === 'parts') plain(pearlParts(bonus).join('  ·  '), cx, py + ry, 12, MUTED, 500);
        else if (kind === 'progress') plain(runResult.ready ? 'Ready to evolve! Open the Nursery' : runResult.text, cx, py + ry, 13, runResult.passed || runResult.ready ? GOOD : MUTED, runResult.ready ? 700 : 500);
        else plain(note, cx, py + ry, 12, MUTED, 500);
      }
      // the buttons appear once the card has landed and the fight is decided
      placeActions(t >= 1 && !waiting && resultReady(), cx - CW / 2 + 18, py + btnY, CW - 36, btnH,
        !match ? 'Swim again' : match.online ? 'Back to lobby' : 'Rematch');
    }
  }

  function draw() {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.save();
    if (shake > 0) {
      // zoom in a touch while shaking so the edges never show
      const k = shake * shake, z = 1 + 0.03 * k;
      ctx.translate(W / 2 + Math.sin(time * 70) * 4 * k, H / 2 + Math.cos(time * 55) * 3 * k);
      ctx.scale(z, z);
      ctx.translate(-W / 2, -H / 2);
    }
    drawBackground();
    drawBubbles();
    drawPearls();
    drawReefs();
    drawFloor();
    drawBots();
    drawJelly();
    drawSparks();
    ctx.restore();
    drawHUD();
  }

  // ---------- loop ----------
  let lastT = 0;
  function frame(t) {
    const real = (t - lastT) / 1000 || 0;
    lastT = t;
    if (net && net.phase === 'live' && match && match.online && state !== READY) {
      // Online, every player's race must follow the same clock, however fast
      // or slow their phone draws. Advance to where the shared clock says we
      // should be, in small steps so the physics stay the same for everyone.
      let need = Math.min(0.25, (Online.now() - net.startAt) / 1000 - net.simT);
      while (need > 0.0005) {
        const step = Math.min(1 / 60, need);
        update(step);
        net.simT += step; need -= step;
      }
    } else if (!paused) update(Math.min(0.033, real));
    publish();
    draw();
    requestAnimationFrame(frame);
  }

  // ---------- map ----------
  // The reef map (map.js) is where a way to play is chosen.
  const $ = (id) => document.getElementById(id);
  function renderFightMenu() {
    if (window.ReefMap) window.ReefMap.render();
  }
  $('fight-btn').addEventListener('click', () => window.ReefMap.open());
  // The result card's buttons. "Map" leaves an online room too (reset does that).
  $('res-again').addEventListener('click', () => { if (resultReady()) { audio(); again(true); } });
  $('res-map').addEventListener('click', () => { if (resultReady()) { reset(); window.ReefMap.open(); } });
  $('dr-again').addEventListener('click', () => { if (resultReady() && duelShown) { audio(); playAgain(); } });
  $('dr-map').addEventListener('click', () => { if (resultReady() && duelShown) { reset(); window.ReefMap.open(); } });
  // the pause button's taps never reach the game as a swim tap
  $('duel-pause').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('duel-pause').addEventListener('click', openDuelMenu);
  $('dm-keep').addEventListener('click', closeDuelMenu);
  $('dm-leave').addEventListener('click', () => {
    const solo = !match && state === PLAY;
    closeDuelMenu();
    if (solo) { die(); return; } // a solo swim ends where it is, and still counts
    reset(); window.ReefMap.open();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    if (state === PLAY) openRun(true);
    pauseForBackground();
  });
  window.addEventListener('pagehide', () => { if (state === PLAY) openRun(true); });
  keepClosedRun();
  window.Game = { setMode, lobby, newNickname, setNickname, get nickname() { return playerName(); }, get mode() { return mode; }, get fights() { return fights; },
    // read-only, for the map's captions: win bonuses still paid today (shared by every fight), and what each pays
    get winBonus() { return { left: Math.max(0, BONUS_PER_DAY - paidToday()), perDay: BONUS_PER_DAY, duel: MODES.duel.bonus, death: MODES.death.bonus, deathPlayers: MODES.death.rivals + 1 }; } };

  // Once we know real-player fights are on, clear the computer rivals off the start screen.
  Online.ready.then((on) => { if (on && state === READY && !net) reset(); renderFightMenu(); });

  reset();
  renderFightMenu();
  requestAnimationFrame(frame);

  // Test hook (harmless in production).
  window.__jelly = { get state() { return state; }, get score() { return score; }, get y() { return jelly.y; }, get reefs() { return reefs; }, get match() { return match; }, get mode() { return mode; }, get won() { return won; }, get net() { return net; }, get jelly() { return jelly; }, setMode, press };
})();
