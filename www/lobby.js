/* Jelly Drift — the lobby screen: get into a room, see who is there, chat,
 * and say you're ready. It only draws and reports taps; game.js talks to
 * Online and tells this screen what to show.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEEP = 40; // chat lines kept on screen
  let h = null, ready = false;
  // Players this phone has muted (by player id). Kept between visits.
  const muted = new Set();
  try { for (const id of JSON.parse(localStorage.jd_muted || '[]')) muted.add(String(id)); } catch (e) { /* no storage */ }
  function setMuted(id, on) {
    if (on) muted.add(id); else muted.delete(id);
    try { localStorage.jd_muted = JSON.stringify([...muted].slice(-100)); } catch (e) { /* no storage */ }
    if (on) for (const p of document.querySelectorAll('#lobby-chat p')) if (p.dataset.u === id) p.remove(); // hide what they already said
  }

  function show(room) {
    $('lobby-pick').classList.toggle('hidden', room);
    $('lobby-room').classList.toggle('hidden', !room);
  }
  function busy(on) { for (const b of document.querySelectorAll('#lobby-pick button')) b.disabled = on; }

  /** h: quick() · create() · join(code) · ready(on) · start() · kick(id) · say(phraseNumber or text) · leave() · name() · rename() */
  // keep: coming back to the room we were already in, so show it (and its chat) as it was.
  function open(title, handlers, keep) {
    h = handlers;
    $('lobby-title').textContent = title;
    if (keep) show(true); else pick('');
    document.body.classList.add('lobby-open');
  }
  function close() { document.body.classList.remove('lobby-open'); h = null; }

  /** Back to the three ways in, with an optional message. */
  function pick(message) {
    show(false); busy(false);
    if (h && h.name) $('lobby-nick').textContent = h.name();
    $('lobby-msg').textContent = message || '';
    $('lobby-chat').textContent = '';
    ready = false;
  }

  // Copy the room code so it can be pasted into a message to a friend.
  let copiedUntil = 0;
  function copyCode(code, btn) {
    const done = () => {
      copiedUntil = Date.now() + 2000;
      btn.textContent = 'Copied!';
      setTimeout(() => { if (btn.isConnected) btn.textContent = 'Copy'; }, 2000);
    };
    const old = () => { // older phones: copy through a hidden text box
      const t = document.createElement('textarea');
      t.value = code; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* not allowed */ }
      t.remove();
      if (ok) done(); else $('lobby-msg').textContent = 'Could not copy. The code is ' + code + '.';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, old);
    else old();
  }
  // A pasted code is cleaned up: "dwgw", "D W G W" or a whole message with the code in it all work.
  function cleanCode(text) {
    const s = String(text || '');
    const word = s.match(/\b[A-Z](?: ?[A-Z]){3}\b/); // four capital letters, maybe spaced out
    return (word ? word[0] : s).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  }

  /** info: { code, cap, host, canStart, bots, players: [{ id, name, ready, me, host, away, old }] } */
  function room(info, title) {
    show(true);
    if (title) $('lobby-title').textContent = title;
    const line = $('lobby-code-line');
    line.textContent = '';
    if (info.code) {
      const b = document.createElement('b'), copy = document.createElement('button');
      b.textContent = info.code;
      copy.type = 'button'; copy.className = 'mini lobby-copy'; copy.textContent = Date.now() < copiedUntil ? 'Copied!' : 'Copy'; // the room redraws often, so remember the 'Copied!'
      copy.setAttribute('aria-label', 'Copy the room code');
      copy.addEventListener('click', () => copyCode(info.code, copy));
      const tip = document.createElement('small');
      tip.textContent = 'Copy it and send it to your friend';
      line.append('Room code ', b, copy, tip);
    } else line.textContent = 'Public room · anyone can join';

    const list = $('lobby-players');
    list.textContent = '';
    for (const p of info.players) {
      const li = document.createElement('li'), tag = document.createElement('span');
      li.textContent = p.name + (p.me ? ' (you)' : '');
      // The host has no ready button: their Start button is how they say they're ready.
      tag.textContent = p.old ? 'Old version · must reload the game' : p.away ? 'Still in the fight' : p.host ? 'Host' : p.ready ? 'Ready' : 'Not ready';
      if ((p.ready || p.host) && !p.old && !p.away) li.className = 'ready';
      li.append(tag);
      if (!p.me) { // anyone can mute anyone else: their messages stop showing on this phone
        const quiet = document.createElement('button'), on = muted.has(p.id);
        quiet.type = 'button'; quiet.className = 'mini lobby-mute' + (on ? ' on' : '');
        quiet.textContent = on ? 'Muted' : 'Mute';
        quiet.setAttribute('aria-pressed', on ? 'true' : 'false');
        quiet.setAttribute('aria-label', (on ? 'Unmute ' : 'Mute ') + p.name);
        quiet.addEventListener('click', () => {
          const now = !muted.has(p.id);
          setMuted(p.id, now);
          quiet.classList.toggle('on', now); quiet.textContent = now ? 'Muted' : 'Mute';
          quiet.setAttribute('aria-pressed', now ? 'true' : 'false');
          quiet.setAttribute('aria-label', (now ? 'Unmute ' : 'Mute ') + p.name);
        });
        tag.append(quiet);
      }
      if (info.host && !p.me && !p.away) { // the host can take anyone else out of the room
        const out = document.createElement('button');
        out.type = 'button'; out.className = 'mini lobby-kick'; out.textContent = 'Remove';
        out.setAttribute('aria-label', 'Remove ' + p.name);
        out.addEventListener('click', () => { if (h && h.kick) { out.disabled = true; h.kick(p.id); } });
        tag.append(out);
      }
      list.append(li);
      if (p.me) ready = p.ready;
    }
    const current = info.players.filter((p) => !p.old && !p.away);
    const away = info.players.some((p) => p.away);
    const n = current.length, others = current.filter((p) => !p.host), waiting = others.filter((p) => !p.ready).length;
    let status;
    if (n < 2 && away) status = 'Waiting for the others to finish their fight…';
    else if (n < 2 && info.host && info.bots) status = 'Wait for another player, or start now with computer rivals.';
    else if (n < 2) status = 'Waiting for another player… (' + n + ' of ' + info.cap + ')';
    else if (waiting) status = (others.length - waiting) + ' of ' + others.length + ' ready · ' + (info.host ? 'you can start once everyone is ready' : 'the host starts the fight once everyone is ready');
    else status = info.host ? 'Everyone is ready. Tap Start!' : 'Everyone is ready. Waiting for the host to start…';
    $('lobby-status').textContent = status;
    const btn = $('lobby-ready');
    btn.classList.toggle('hidden', !!info.host);
    btn.textContent = ready ? 'Not ready after all' : "I'm ready";
    btn.classList.toggle('egg', ready); btn.classList.toggle('use', !ready);
    const go = $('lobby-start');
    go.classList.toggle('hidden', !info.host);
    go.disabled = !info.canStart;
    go.textContent = info.bots && n < 2 ? 'Start with computer rivals' : 'Start the fight';
  }

  /** m: { id, name, text, mine } */
  function chat(m) {
    if (m.id && !m.mine && muted.has(m.id)) return; // muted on this phone
    const box = $('lobby-chat'), p = document.createElement('p'), b = document.createElement('b');
    b.textContent = m.name + ': ';
    p.append(b, m.text);
    if (m.mine) p.className = 'mine';
    if (m.id) p.dataset.u = m.id;
    box.append(p);
    while (box.children.length > KEEP) box.firstChild.remove();
    box.scrollTop = box.scrollHeight;
  }

  $('lobby-quick').addEventListener('click', () => { if (h) { busy(true); $('lobby-msg').textContent = 'Finding a room…'; h.quick(); } });
  $('lobby-create').addEventListener('click', () => { if (h) { busy(true); h.create(); } });
  $('lobby-join').addEventListener('click', () => {
    const code = cleanCode($('lobby-code').value);
    if (!h) return;
    if (code.length !== 4) { $('lobby-msg').textContent = 'Type the 4-letter code your friend gave you.'; return; }
    busy(true); $('lobby-msg').textContent = 'Joining…';
    h.join(code);
  });
  const codeBox = $('lobby-code');
  codeBox.addEventListener('paste', (e) => {
    const text = e.clipboardData && e.clipboardData.getData('text');
    if (text == null) return;
    e.preventDefault();
    codeBox.value = cleanCode(text);
    $('lobby-msg').textContent = '';
  });
  codeBox.addEventListener('input', () => {
    const v = codeBox.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (v !== codeBox.value) codeBox.value = v;
  });
  codeBox.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('lobby-join').click(); });
  $('lobby-ready').addEventListener('click', () => { if (h) h.ready(!ready); });
  $('lobby-start').addEventListener('click', (e) => { if (h && h.start && !e.currentTarget.disabled) h.start(); });
  // Quick phrases (Online.PHRASES), one tap each.
  const phrases = $('lobby-phrases');
  (window.Online && window.Online.PHRASES || []).forEach((words, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = words;
    b.addEventListener('click', () => {
      if (!h || phrases.classList.contains('wait')) return;
      if (h.say(n) === false) return;
      phrases.classList.add('wait'); // a short pause between phrases, so nobody floods the room
      setTimeout(() => phrases.classList.remove('wait'), 1500);
    });
    phrases.append(b);
  });
  const SAFE = 'Be kind. Never share your real name, phone number, address or other apps.';
  let warnTimer = 0;
  function warn(text) {
    const el = $('lobby-safe');
    el.textContent = text; el.classList.add('warn');
    clearTimeout(warnTimer);
    warnTimer = setTimeout(() => { el.textContent = SAFE; el.classList.remove('warn'); }, 4000);
  }
  // Typing: short messages, checked by Online before they go out.
  $('lobby-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const box = $('lobby-say'), text = box.value;
    if (!h || !text.trim()) return;
    const sent = h.say(text);
    if (sent === 'blocked') { warn('Not sent: no phone numbers, emails, links or other apps in chat.'); return; }
    if (sent === false) return; // too soon after the last one: keep the text so they can send it again
    box.value = '';
  });
  $('lobby-rename').addEventListener('click', () => { if (h && h.rename) $('lobby-nick').textContent = h.rename(); });
  $('lobby-leave').addEventListener('click', () => { if (h) h.leave(); });
  $('lobby').addEventListener('pointerdown', (e) => e.stopPropagation());

  window.Lobby = { open, close, pick, room, chat };
})();
