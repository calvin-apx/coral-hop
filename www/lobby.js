/* Jelly Drift — the lobby screen: get into a room, see who is there, chat,
 * and say you're ready. It only draws and reports taps; game.js talks to
 * Online and tells this screen what to show.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEEP = 40; // chat lines kept on screen
  let h = null, ready = false;

  function show(room) {
    $('lobby-pick').classList.toggle('hidden', room);
    $('lobby-room').classList.toggle('hidden', !room);
  }
  function busy(on) { for (const b of document.querySelectorAll('#lobby-pick button')) b.disabled = on; }

  /** h: quick() · create() · join(code) · ready(on) · say(phraseNumber) · leave() · name() · rename() */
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

  /** info: { code, cap, players: [{ name, ready, me, host }] } */
  function room(info, title) {
    show(true);
    if (title) $('lobby-title').textContent = title;
    const line = $('lobby-code-line');
    line.textContent = '';
    if (info.code) {
      const b = document.createElement('b');
      b.textContent = info.code;
      line.append('Room code ', b, ' · share it with your friend');
    } else line.textContent = 'Public room · anyone can join';

    const list = $('lobby-players');
    list.textContent = '';
    for (const p of info.players) {
      const li = document.createElement('li'), tag = document.createElement('span');
      li.textContent = p.name + (p.me ? ' (you)' : '') + (p.host ? ' · host' : '');
      tag.textContent = p.old ? 'Old version · must reload the game' : p.away ? 'Still in the fight' : p.ready ? 'Ready' : 'Not ready';
      if (p.ready && !p.old && !p.away) li.className = 'ready';
      li.append(tag);
      list.append(li);
      if (p.me) ready = p.ready;
    }
    const current = info.players.filter((p) => !p.old && !p.away);
    const away = info.players.some((p) => p.away);
    const n = current.length, waiting = current.filter((p) => !p.ready).length;
    let status;
    if (n < 2 && away) status = 'Waiting for the others to finish their fight…';
    else if (n < 2 && info.bots && info.botsIn != null) status = 'Waiting for another player… computer rivals join in ' + info.botsIn + ' s';
    else if (n < 2 && info.bots) status = "Tap I'm ready. If nobody turns up, computer rivals join in.";
    else if (n < 2) status = 'Waiting for another player… (' + n + ' of ' + info.cap + ')';
    else if (waiting) status = 'The fight starts when everyone is ready (' + n + ' of ' + info.cap + ' here)';
    else status = 'Everyone is ready. Starting…';
    $('lobby-status').textContent = status;
    const btn = $('lobby-ready');
    btn.textContent = ready ? 'Not ready after all' : "I'm ready";
    btn.classList.toggle('egg', ready); btn.classList.toggle('use', !ready);
  }

  /** m: { name, text, mine } */
  function chat(m) {
    const box = $('lobby-chat'), p = document.createElement('p'), b = document.createElement('b');
    b.textContent = m.name + ': ';
    p.append(b, m.text);
    if (m.mine) p.className = 'mine';
    box.append(p);
    while (box.children.length > KEEP) box.firstChild.remove();
    box.scrollTop = box.scrollHeight;
  }

  $('lobby-quick').addEventListener('click', () => { if (h) { busy(true); $('lobby-msg').textContent = 'Finding a room…'; h.quick(); } });
  $('lobby-create').addEventListener('click', () => { if (h) { busy(true); h.create(); } });
  $('lobby-join').addEventListener('click', () => {
    const code = $('lobby-code').value.trim();
    if (!h) return;
    if (code.length !== 4) { $('lobby-msg').textContent = 'Type the 4-letter code your friend gave you.'; return; }
    busy(true); $('lobby-msg').textContent = 'Joining…';
    h.join(code);
  });
  $('lobby-ready').addEventListener('click', () => { if (h) h.ready(!ready); });
  // Chat is a row of friendly phrases (Online.PHRASES); there is nowhere to type.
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
  $('lobby-rename').addEventListener('click', () => { if (h && h.rename) $('lobby-nick').textContent = h.rename(); });
  $('lobby-leave').addEventListener('click', () => { if (h) h.leave(); });
  $('lobby').addEventListener('pointerdown', (e) => e.stopPropagation());

  window.Lobby = { open, close, pick, room, chat };
})();
