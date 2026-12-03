/* Jelly Drift — the lobby sheet for real-player duels. Three views share it:
 *  - pick: who you are, Quick match, and a friend room (create one, or join with a code)
 *  - code: four letter boxes for a friend's room code
 *  - room: the room code to share, the seats, the start button, preset phrases
 *    and (friend rooms only) a field to type a short message
 * It only draws and reports taps; game.js talks to Online and tells this
 * sheet what to show.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const SAY_FOR = 4000; // how long a phrase shows under its sender's row
  const KEEP_TYPED = 3; // typed messages stay; the last this many per player
  let h = null, view = 'pick', busy = null, info = null;
  let known = null;        // player ids already seen in this room (a new one pops in)
  const said = new Map();  // player id → { typed: [text], phrase: { text, at, until } }
  const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // A light tap when someone joins, a success buzz on a win. Native app only
  // (with the @capacitor/haptics plugin); the web version stays quiet.
  function haptic(kind) {
    try {
      const cap = window.Capacitor, H = cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.Haptics;
      if (!H) return;
      if (kind === 'success') H.notification({ type: 'SUCCESS' }); else H.impact({ style: 'LIGHT' });
    } catch (e) { /* no haptics */ }
  }

  function petCanvas(canvas, pet, size) {
    const C = window.Creatures;
    if (!C || !pet) return;
    const sp = pet.sp || C.SPECIES[(pet.id || 0) % C.SPECIES.length];
    if (sp) C.renderTo(canvas, sp, pet.stage || 0, { size, fit: true, pad: 0.12, mark: false, style: pet.style || null });
  }

  function show(v) {
    view = v;
    $('lobby-pick').classList.toggle('hidden', v !== 'pick');
    $('lobby-codeview').classList.toggle('hidden', v !== 'code');
    $('lobby-room').classList.toggle('hidden', v !== 'room');
    $('lobby-leave').textContent = v === 'pick' ? 'Cancel' : v === 'code' ? 'Back' : 'Leave';
    if (v !== 'room') { info = null; known = null; said.clear(); }
  }
  function setTitle(t) { $('lobby-title').textContent = t; }
  function idle() {
    busy = null;
    const q = $('lobby-quick');
    q.textContent = 'Quick match'; q.removeAttribute('aria-busy');
  }

  /** h: quick() · create() · join(code) · start(bots) · kick(id) · say(n) · sayText(text) · leave() · exit() · name() · rename() · pet()
   *  opts: { title, caption, noun ('duel'), cap } */
  // keep: coming back to the room we were already in, so show it as it was.
  let opts = {};
  function open(o, handlers, keep) {
    h = handlers; opts = o || {};
    if (keep) show('room'); else pick('');
    document.body.classList.add('lobby-open');
    fitKeyboard();
  }
  function close() { document.body.classList.remove('lobby-open'); h = null; idle(); $('lobby-text').blur(); }

  // The sheet sits on the bottom of the visible part of the screen. When the
  // keyboard opens, that part gets shorter and the sheet rides up with it in
  // the same frame, instead of the page scrolling and the sheet jumping.
  const vv = window.visualViewport;
  function fitKeyboard() {
    const box = $('lobby');
    if (!vv || !document.body.classList.contains('lobby-open')) { box.style.top = ''; box.style.height = ''; return; }
    box.style.top = vv.offsetTop + 'px'; box.style.height = vv.height + 'px';
  }
  if (vv) { vv.addEventListener('resize', fitKeyboard); vv.addEventListener('scroll', fitKeyboard); }

  /** The first view, with an optional message (a failed code goes back to the code view instead). */
  function pick(message, why) {
    const fromCode = busy === 'code' && (why === 'nocode' || why === 'full');
    idle();
    if (fromCode) { codeView(message); return; }
    show('pick');
    setTitle(opts.title || '1 vs 1');
    $('lobby-cap').textContent = opts.caption || 'Highest score wins.';
    $('lobby-quick-cap').textContent = 'Joins a public room. ' + ((opts.cap || 2) > 2 ? 'Computer rivals fill the empty places' : 'A computer rival steps in') + ' if nobody turns up.';
    if (h && h.name) $('lobby-nick').textContent = h.name();
    if (h && h.pet) petCanvas($('lobby-me-pet'), h.pet(), 44);
    const msg = $('lobby-msg');
    msg.textContent = message || '';
    msg.classList.toggle('err', !!message);
  }

  // ---------- joining with a code ----------
  const boxes = [...document.querySelectorAll('#lobby-boxes input')];
  function codeView(error) {
    show('code');
    setTitle('Join a room');
    for (const b of boxes) b.value = '';
    const msg = $('lobby-code-msg');
    msg.textContent = error || ''; msg.classList.toggle('err', !!error);
    setTimeout(() => { if (view === 'code') boxes[0].focus(); }, 30);
  }
  // A pasted code is cleaned up: "dwgw", "D W G W" or a whole message with the code in it all work.
  function cleanCode(text) {
    const s = String(text || '');
    const word = s.match(/\b[A-Z](?: ?[A-Z]){3}\b/); // four capital letters, maybe spaced out
    return (word ? word[0] : s).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  }
  // Put letters in the boxes from box i on, then move to the next empty box or join.
  function fill(i, letters) {
    for (const ch of letters) { if (i > 3) break; boxes[i++].value = ch; }
    const code = boxes.map((b) => b.value).join('');
    const msg = $('lobby-code-msg');
    if (code.length === 4) {
      if (!h || busy) return;
      busy = 'code';
      msg.textContent = 'Joining…'; msg.classList.remove('err');
      boxes.forEach((b) => b.blur());
      h.join(code);
    } else {
      msg.textContent = ''; msg.classList.remove('err');
      boxes[Math.min(i, 3)].focus();
    }
  }
  boxes.forEach((box, i) => {
    box.addEventListener('input', () => {
      const v = box.value.toUpperCase().replace(/[^A-Z]/g, '');
      box.value = '';
      if (v) fill(i, v.length > 1 ? cleanCode(v) || v.slice(0, 4) : v);
    });
    box.addEventListener('paste', (e) => {
      const text = e.clipboardData && e.clipboardData.getData('text');
      if (text == null) return;
      e.preventDefault();
      const code = cleanCode(text);
      if (code) fill(code.length === 4 ? 0 : i, code);
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && i > 0) { e.preventDefault(); boxes[i - 1].value = ''; boxes[i - 1].focus(); }
      else if (e.key === 'ArrowLeft' && i > 0) boxes[i - 1].focus();
      else if (e.key === 'ArrowRight' && i < 3) boxes[i + 1].focus();
    });
    box.addEventListener('focus', () => box.select());
  });

  // ---------- the room ----------
  let copiedUntil = 0;
  function copyCode(code) {
    const btn = $('lobby-copy');
    const done = () => {
      copiedUntil = Date.now() + 2000;
      btn.textContent = 'Copied';
      setTimeout(() => { if (Date.now() >= copiedUntil) btn.textContent = 'Copy'; }, 2050);
    };
    const old = () => { // older phones: copy through a hidden text box
      const t = document.createElement('textarea');
      t.value = code; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* not allowed */ }
      t.remove();
      if (ok) done(); else $('lobby-status').textContent = 'The room code is ' + code.split('').join(' ') + '.';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, old);
    else old();
  }
  // The system share sheet (native plugin, or the browser's), else copy.
  function shareCode(code) {
    const text = 'Join my Jelly Drift ' + (opts.noun || 'duel') + '. The room code is ' + code + '.';
    try {
      const cap = window.Capacitor, S = cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.Share;
      if (S) { S.share({ title: 'Jelly Drift', text, dialogTitle: 'Share the room code' }).catch(() => {}); return; }
      if (navigator.share) { navigator.share({ title: 'Jelly Drift', text }).catch(() => {}); return; }
    } catch (e) { /* fall back to copying */ }
    copyCode(code);
  }

  function seat(p) {
    const row = document.createElement('div');
    row.className = 'lb-row lb-seat';
    if (!p) {
      row.classList.add('empty');
      const w = document.createElement('span'); w.className = 'lb-wait'; w.setAttribute('aria-hidden', 'true'); w.append(document.createElement('i'));
      const g = document.createElement('span'); g.className = 'grow';
      const b = document.createElement('b'); b.textContent = 'Waiting for a player…';
      g.append(b); row.append(w, g);
      return row;
    }
    row.dataset.id = p.id;
    const av = document.createElement('canvas'); av.className = 'lb-av'; av.setAttribute('aria-hidden', 'true');
    petCanvas(av, p.pet, 40);
    if (known && !known.has(p.id) && !p.me) { if (!calm()) av.classList.add('pop'); haptic('light'); } // someone just joined
    const g = document.createElement('span'); g.className = 'grow';
    const b = document.createElement('b'); b.textContent = p.name;
    const sub = document.createElement('small');
    if (p.old) sub.textContent = 'Needs to reload the game';
    else if (p.away) sub.textContent = 'Still in the ' + (opts.noun || 'duel');
    else if (p.me) { sub.textContent = p.host ? 'You · Host' : 'You'; if (p.host) sub.className = 'host'; }
    else if (p.host) sub.textContent = 'Host';
    g.append(b);
    if (sub.textContent) g.append(sub);
    row.append(av, g);
    // what they said: typed lines stay, a phrase shows for a moment after them
    const s = said.get(p.id), now = Date.now();
    if (s) {
      for (const t of s.typed) { const q = document.createElement('span'); q.className = 'say typed'; q.textContent = t; g.append(q); }
      if (s.phrase && now < s.phrase.until) {
        const q = document.createElement('span'); q.className = 'say';
        q.textContent = s.phrase.text;
        // the row is redrawn often: carry on the pop-in and fade-out from where they were
        q.style.animationDelay = -(now - s.phrase.at) / 1000 + 's, ' + (s.phrase.until - now - 300) / 1000 + 's';
        g.append(q);
      }
    }
    if (info && info.host && !p.me && !p.away) { // the host can take anyone else out of the room
      const out = document.createElement('button');
      out.type = 'button'; out.className = 'lb-text lobby-kick'; out.textContent = 'Remove';
      out.setAttribute('aria-label', 'Remove ' + p.name);
      out.addEventListener('click', () => { if (h && h.kick) { out.remove(); h.kick(p.id); } });
      row.append(out);
    }
    return row;
  }

  /** i: { code, cap, host, canStart, bots, players: [{ id, name, pet, me, host, away, old }] } */
  function room(i) {
    const first = view !== 'room';
    idle();
    show('room');
    info = i;
    if (first) known = null;
    setTitle(i.code ? 'Friend room' : 'Public room');
    const noun = opts.noun || 'duel';
    const current = i.players.filter((p) => !p.old && !p.away);
    const n = current.length, full = i.players.length >= i.cap;

    $('lobby-codecard').classList.toggle('hidden', !i.code);
    if (i.code) {
      const show = $('lobby-code-show');
      if (show.dataset.code !== i.code) {
        show.dataset.code = i.code; show.textContent = '';
        for (const ch of i.code) { const s = document.createElement('span'); s.textContent = ch; show.append(s); }
        show.setAttribute('aria-label', 'Room code ' + i.code.split('').join(' '));
      }
      $('lobby-copy').textContent = Date.now() < copiedUntil ? 'Copied' : 'Copy';
      $('lobby-share').className = full ? 'lb-tint' : 'lb-fill';
    }

    $('lobby-count').textContent = 'Players · ' + i.players.length + ' of ' + i.cap;
    const list = $('lobby-players');
    list.textContent = '';
    for (const p of i.players) list.append(seat(p));
    for (let k = i.players.length; k < i.cap; k++) list.append(seat(null));
    known = new Set(i.players.map((p) => p.id));

    const startBtn = $('lobby-start'), bots = $('lobby-bots');
    startBtn.textContent = 'Start the ' + noun;
    bots.textContent = i.cap > 2 ? 'Play computer rivals instead' : 'Play a computer rival instead';
    startBtn.classList.toggle('hidden', !(i.host && i.canStart));
    bots.classList.toggle('hidden', !(i.host && !i.canStart && n < 2 && i.bots));
    const away = i.players.some((p) => p.away);
    let status = '';
    if (n < 2 && away) status = 'Waiting for the others to finish their ' + noun + '…';
    else if (!i.host && n >= 2) status = 'Waiting for the host to start';
    $('lobby-status').textContent = status;
    $('lobby-status').classList.toggle('hidden', !status);
    // typing only in a friend room (one with a code); public rooms keep to the phrases
    $('lobby-typebox').classList.toggle('hidden', !i.code);
    if (!i.code) $('lobby-text').value = '';
  }

  /** m: { id, name, text, typed, mine } — shown under the sender's row. A phrase shows
   *  for a moment and a newer one takes its place; typed lines stay (the last few). */
  function chat(m) {
    if (!m || !m.id || view !== 'room') return;
    const s = said.get(m.id) || { typed: [], phrase: null };
    said.set(m.id, s);
    if (m.typed) {
      s.typed.push(m.text);
      if (s.typed.length > KEEP_TYPED) s.typed.shift();
    } else {
      const at = Date.now();
      s.phrase = { text: m.text, at, until: at + SAY_FOR };
      setTimeout(() => {
        if (s.phrase && Date.now() >= s.phrase.until) { s.phrase = null; if (info && view === 'room') room(info); }
      }, SAY_FOR + 50);
    }
    if (info) room(info);
  }

  // ---------- taps ----------
  $('lobby-quick').addEventListener('click', () => {
    if (!h || busy) return;
    busy = 'quick';
    const q = $('lobby-quick'); q.textContent = 'Finding a room…'; q.setAttribute('aria-busy', 'true');
    $('lobby-msg').textContent = '';
    h.quick();
  });
  $('lobby-create').addEventListener('click', () => {
    if (!h || busy) return;
    busy = 'create'; $('lobby-msg').textContent = ''; $('lobby-msg').classList.remove('err');
    h.create();
  });
  $('lobby-join').addEventListener('click', () => { if (h && !busy) codeView(''); });
  $('lobby-rename').addEventListener('click', () => { if (h && h.rename) $('lobby-nick').textContent = h.rename(); });
  $('lobby-copy').addEventListener('click', () => { if (info && info.code) copyCode(info.code); });
  $('lobby-share').addEventListener('click', () => { if (info && info.code) shareCode(info.code); });
  $('lobby-start').addEventListener('click', () => { if (h && h.start) h.start(false); });
  $('lobby-bots').addEventListener('click', () => { if (h && h.start) h.start(true); });
  $('lobby-leave').addEventListener('click', () => {
    if (!h) return;
    if (view === 'pick') { if (busy) h.leave(); h.exit(); }
    else if (view === 'code') { if (busy) h.leave(); pick(''); }
    else { h.leave(); pick(''); }
  });
  // Preset phrases (Online.PHRASES), one tap each.
  const phrases = $('lobby-phrases');
  (window.Online && window.Online.PHRASES || []).forEach((words, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = words;
    b.addEventListener('click', () => { if (h) h.say(n); }); // too soon after the last one: Online skips it
    phrases.append(b);
  });
  // Typing (friend rooms). Send is always there; with nothing typed it does nothing.
  $('lobby-type').addEventListener('submit', (e) => {
    e.preventDefault();
    const field = $('lobby-text');
    if (h && h.sayText && h.sayText(field.value)) field.value = ''; // turned down: kept, quietly, to change
  });
  $('lobby').addEventListener('pointerdown', (e) => e.stopPropagation());

  // Quick match straight away (Play again after a quick-match duel).
  function quick() { pick(''); $('lobby-quick').click(); }

  window.Lobby = { open, close, pick, room, chat, haptic, quick };
})();
