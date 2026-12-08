/* Jelly Drift — the lobby sheet for real-player duels. Three views share it:
 *  - pick: who you are, Quick match, and a friend room (create one, or join with a code)
 *  - code: four letter boxes for a friend's room code
 *  - room: the room code to share, the seats, the start button, a message box,
 *    then, in a public room, every preset phrase; in a friend room, a field to type a short message
 * It only draws and reports taps; game.js talks to Online and tells this
 * sheet what to show.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let h = null, view = 'pick', busy = null, info = null;
  let known = null;        // player ids already seen in this room (a new one pops in)
  let present = null;      // player id → nickname, for "joined" and "left" lines
  let lastFrom = null;     // who sent the last bubble in the box (a run shares one name)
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
    $('lobby').classList.toggle('in-room', v === 'room');
    if (v !== 'room') { info = null; known = null; present = null; clearChat(); } // messages last as long as the room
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
  let tallest = 0; // the visible height with no keyboard up
  function fitKeyboard() {
    const box = $('lobby');
    if (!vv || !document.body.classList.contains('lobby-open')) { box.style.top = ''; box.style.height = ''; box.classList.remove('typing'); return; }
    box.style.top = vv.offsetTop + 'px'; box.style.height = vv.height + 'px';
    tallest = Math.max(tallest, vv.height, window.innerHeight);
    // Typing with the keyboard up: the field sits right above the keyboard with the
    // message box above it. The safety line steps aside until the keyboard
    // goes, and the code row may scroll off the top.
    const typing = document.activeElement === $('lobby-text') && vv.height < tallest - 120;
    box.classList.toggle('typing', typing);
    if (typing) { const p = $('lobby-panel'); p.scrollTop = p.scrollHeight; }
  }
  if (vv) { vv.addEventListener('resize', fitKeyboard); vv.addEventListener('scroll', fitKeyboard); }

  /** The first view, with an optional message (a failed code goes back to the code view instead). */
  function pick(message, why) {
    const fromCode = busy === 'code' && (why === 'nocode' || why === 'full');
    idle();
    if (fromCode) { codeView(message); return; }
    show('pick');
    setTitle(opts.title || '1 vs 1');
    $('lobby-cap').textContent = opts.caption || 'Last one swimming wins.';
    $('lobby-quick-cap').textContent = 'Joins a public room. It starts once everyone is ready.';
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
    const cap = $('lobby-codecap');
    const done = () => { // the caption says "Copied" for a moment
      copiedUntil = Date.now() + 1600;
      cap.textContent = 'Copied'; cap.classList.add('copied');
      setTimeout(() => { if (Date.now() >= copiedUntil) { cap.textContent = 'Code'; cap.classList.remove('copied'); } }, 1650);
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
    else if (p.me) { sub.textContent = p.host ? 'You · Host' : p.ready ? 'You · Ready' : 'You'; if (p.host || p.ready) sub.className = p.host ? 'host' : 'ready'; }
    else if (p.host) sub.textContent = 'Host';
    else if (p.ready) { sub.textContent = 'Ready'; sub.className = 'ready'; }
    g.append(b);
    if (p.rank && !p.old) sub.textContent = sub.textContent ? sub.textContent + ' · ' + p.rank : p.rank; // Reef Rating
    if (sub.textContent) g.append(sub);
    row.append(av, g);
    // In a friend room the host can take anyone else out. Not in a public room: there
    // Quick match would only send them straight back (or move the host to them), and
    // strangers can simply leave.
    if (info && info.host && info.code && !p.me && !p.away) {
      const out = document.createElement('button');
      out.type = 'button'; out.className = 'lb-text lobby-kick'; out.textContent = 'Remove';
      out.setAttribute('aria-label', 'Remove ' + p.name);
      out.addEventListener('click', () => { if (h && h.kick) { out.remove(); h.kick(p.id); } });
      row.append(out);
    }
    return row;
  }

  /** i: { code, cap, host, canStart, bots, players: [{ id, name, pet, me, host, ready, away, old }] } */
  function room(i) {
    const first = view !== 'room';
    idle();
    show('room');
    info = i;
    if (first) known = null;
    setTitle(i.code ? 'Friend room' : 'Public room');
    const noun = opts.noun || 'duel';
    const current = i.players.filter((p) => !p.old && !p.away);
    const n = current.length;

    $('lobby-codecard').classList.toggle('hidden', !i.code);
    if (i.code) {
      const show = $('lobby-code-show');
      if (show.dataset.code !== i.code) {
        show.dataset.code = i.code; show.textContent = '';
        for (const ch of i.code) { const s = document.createElement('span'); s.textContent = ch; show.append(s); }
        show.setAttribute('aria-label', 'Room code ' + i.code.split('').join(' ') + '. Tap to copy');
      }
    }

    $('lobby-count').textContent = 'Players · ' + i.players.length + ' of ' + i.cap;
    const list = $('lobby-players');
    list.textContent = '';
    for (const p of i.players) list.append(seat(p));
    for (let k = i.players.length; k < i.cap; k++) list.append(seat(null));
    known = new Set(i.players.map((p) => p.id));
    // someone came or went: a grey line in the message box (not for those already here)
    const now = new Map(i.players.map((p) => [p.id, p]));
    if (present) {
      for (const [id, p] of now) if (!present.has(id) && !p.me) note(p.name + ' joined');
      for (const [id, name] of present) if (!now.has(id)) note(name + ' left');
    }
    present = new Map(i.players.map((p) => [p.id, p.name]));

    const startBtn = $('lobby-start'), bots = $('lobby-bots');
    startBtn.textContent = 'Start the ' + noun;
    bots.textContent = i.cap > 2 ? 'Play computer rivals instead' : 'Play a computer rival instead';
    startBtn.classList.toggle('hidden', !(i.host && i.canStart));
    bots.classList.toggle('hidden', !(i.host && !i.canStart && n < 2 && i.bots));
    // Players say they're ready; once everyone is, the host gets Start.
    const me = i.players.find((p) => p.me);
    const readyBtn = $('lobby-ready'), amReady = !!(me && me.ready);
    readyBtn.classList.toggle('hidden', !!i.host || !me || me.away || me.old);
    readyBtn.textContent = amReady ? 'Ready ✓ · tap to undo' : "I'm ready";
    readyBtn.setAttribute('aria-pressed', String(amReady));
    const guests = current.filter((p) => !p.host), set = guests.filter((p) => p.ready).length;
    const away = i.players.some((p) => p.away);
    let status = '';
    if (n < 2 && away) status = 'Waiting for the others to finish their ' + noun + '…';
    // A public room starts by itself once everyone is ready; a friend room waits for its host.
    else if (i.host && guests.length) status = set === guests.length ? 'Everyone is ready' : set + ' of ' + guests.length + ' ready · ' + (i.code ? 'Start shows when everyone is' : 'Starts when everyone is');
    else if (!i.host && n >= 2) status = !i.code ? (amReady ? 'Starts when everyone is ready' : "Tap I'm ready to start")
      : amReady ? 'Waiting for the host to start' : "Tap I'm ready, then the host starts";
    $('lobby-status').textContent = status;
    $('lobby-status').classList.toggle('hidden', !status);
    // Strangers (public room) talk with the preset phrases only; friends (a room code) type.
    $('lobby-phrases').classList.toggle('hidden', !!i.code);
    $('lobby-typebox').classList.toggle('hidden', !i.code);
  }

  // ---------- the message box ----------
  // Every message in the order it came, newest at the bottom, one line each:
  // the sender's name in their colour, then what they said (a game-style chat log).
  const box = $('lobby-chat');
  function clearChat() {
    box.textContent = '';
    const e = document.createElement('p'); e.className = 'lb-empty'; e.id = 'lobby-chat-empty'; e.textContent = 'Say hi while you wait.';
    box.append(e);
    lastFrom = null;
  }
  // Add to the box. It follows the newest message unless the player has scrolled up to read.
  function add(...els) {
    const atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
    const empty = $('lobby-chat-empty');
    if (empty) empty.remove();
    box.append(...els);
    if (atEnd) box.scrollTop = box.scrollHeight;
  }
  function note(text) {
    const p = document.createElement('p'); p.className = 'lb-note'; p.textContent = text;
    lastFrom = null;
    add(p);
  }
  // Each player's name keeps one colour for the whole room (yours is the accent).
  const NAME_COLOURS = ['#d9457f', '#2f8f6b', '#c2622d', '#3a6fd8', '#9b4fd1', '#a07800', '#0f8a9d', '#c0392b'];
  function nameColour(id) {
    let n = 0;
    for (const ch of String(id)) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
    return NAME_COLOURS[n % NAME_COLOURS.length];
  }
  /** m: { id, name, text, typed, mine } — one message, into the box, as a line: "Name: words". */
  function chat(m) {
    if (!m || !m.id || view !== 'room') return;
    const line = document.createElement('p');
    line.className = 'lb-msg ' + (m.mine ? 'mine' : 'them');
    const who = document.createElement('b'); who.className = 'lb-name'; who.textContent = m.name + ':';
    who.style.color = m.mine ? 'var(--accent)' : nameColour(m.id);
    const said = document.createElement('span'); said.className = 'lb-said'; said.textContent = ' ' + m.text;
    line.append(who, said);
    lastFrom = m.id;
    add(line);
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
  $('lobby-rename').addEventListener('click', () => { window.ReefMap.rename((name) => { $('lobby-nick').textContent = name; }); });
  $('lobby-code-show').addEventListener('click', () => { if (info && info.code) copyCode(info.code); });
  $('lobby-share').addEventListener('click', () => { if (info && info.code) shareCode(info.code); });
  $('lobby-start').addEventListener('click', () => { if (h && h.start) h.start(false); });
  $('lobby-ready').addEventListener('click', () => {
    if (!h || !h.ready) return;
    const on = $('lobby-ready').getAttribute('aria-pressed') !== 'true';
    $('lobby-ready').setAttribute('aria-pressed', String(on)); // shows at once; the room confirms
    $('lobby-ready').textContent = on ? 'Ready ✓ · tap to undo' : "I'm ready";
    haptic(on ? 'success' : 'light');
    h.ready(on);
  });
  $('lobby-bots').addEventListener('click', () => { if (h && h.start) h.start(true); });
  $('lobby-leave').addEventListener('click', () => {
    if (!h) return;
    if (view === 'pick') { if (busy) h.leave(); h.exit(); }
    else if (view === 'code') { if (busy) h.leave(); pick(''); }
    else { h.leave(); pick(''); }
  });
  // Preset phrases (Online.PHRASES), one tap each, in public rooms.
  const phrases = $('lobby-phrases');
  (window.Online && window.Online.PHRASES || []).forEach((words, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = words;
    b.addEventListener('click', () => { if (h) h.say(n); }); // too soon after the last one: Online skips it
    phrases.append(b);
  });
  // Typing (friend rooms). Send and Return both send, and the keyboard stays up.
  const SAFE = $('lobby-safe').textContent;
  function safeLine(err) {
    const s = $('lobby-safe');
    s.textContent = err || SAFE; s.classList.toggle('err', !!err);
  }
  $('lobby-type').addEventListener('submit', (e) => {
    e.preventDefault();
    const field = $('lobby-text');
    if (!field.value.trim()) { safeLine('Type a message first.'); field.focus(); return; }
    if (h && h.sayText && h.sayText(field.value)) field.value = ''; // turned down: kept, quietly, to change
  });
  $('lobby-text').addEventListener('input', () => safeLine(''));
  $('lobby-text').addEventListener('focus', () => setTimeout(fitKeyboard, 50));
  $('lobby-text').addEventListener('blur', () => setTimeout(fitKeyboard, 50));
  // tapping Send must not take the focus from the field, or the keyboard would close
  $('lobby-send').addEventListener('pointerdown', (e) => { if (document.activeElement === $('lobby-text')) e.preventDefault(); });
  $('lobby').addEventListener('pointerdown', (e) => e.stopPropagation());

  // Quick match straight away (Play again after a quick-match duel).
  function quick() { pick(''); $('lobby-quick').click(); }

  window.Lobby = { open, close, pick, room, chat, haptic, quick };
})();
