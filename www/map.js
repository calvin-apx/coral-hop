/* Jelly Drift — the reef map: the home screen where players pick where to go.
 *
 * A step-by-step path, like a journey: round "step" buttons wind down the
 * screen, linked by a dotted trail. Your pet waits beside the way you last
 * played, and hops over to a new step when you pick it. The list scrolls on
 * short screens; a header card with your pearls stays on top.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  const W = 320;     // the path is laid out in a 320 px wide column, centred
  // Distance between steps. A step is ~128 px tall from 40 px above its centre
  // (disc, name pill, subtitle), and the next step's "current" ring reaches 49 px
  // above its centre, so anything under ~145 hides the subtitle.
  const STEP = 152;
  const TOP = 64;    // first step's centre, from the top of the path

  // face / base: each step is a flat pastel button standing on a darker edge.
  const SPOTS = [
    { go: 'solo', name: 'Sunny Reef', sub: 'Solo swim', face: '#ffd6e7', base: '#f2a5c6', art:
      '<rect x="-31" y="-30" width="18" height="48" rx="9" fill="#d86fd0"/><circle cx="-22" cy="-30" r="12" fill="#ff9fe0"/><circle cx="-31" cy="-22" r="7" fill="#f08ad8"/>' +
      '<rect x="13" y="-14" width="18" height="32" rx="9" fill="#e0664c"/><circle cx="22" cy="-14" r="12" fill="#ffb59f"/><circle cx="31" cy="-7" r="7" fill="#ff8a70"/>' +
      '<circle cx="0" cy="-10" r="6" fill="#fff7d6"/><circle cx="-2" cy="-12" r="2" fill="#fff"/>' },
    { go: 'duel', name: 'Duel Rock', sub: '1 vs 1', face: '#d9ecff', base: '#a3c6ec', art:
      '<path d="M-36 18 Q-32 -12 -8 -17 Q22 -22 36 18Z" fill="#5d7f95"/><path d="M-22 4 Q-14 -10 2 -12" stroke="#8fb0c4" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-10 -14 L-20 -42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-20 -42 L-38 -35 L-17 -30Z" fill="#7fe3ff"/>' +
      '<path d="M10 -14 L20 -42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M20 -42 L38 -35 L17 -30Z" fill="#ff8a70"/>' },
    { go: 'death', name: 'The Abyss', sub: 'Death match', face: '#e3dcff', base: '#b3a3ee', art:
      '<path d="M-40 18 Q-42 -36 0 -38 Q42 -36 40 18Z" fill="#2c3e55"/><path d="M-30 -8 Q-22 -28 -4 -31" stroke="#4a6585" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-22 18 Q-22 -16 0 -16 Q22 -16 22 18Z" fill="#04121d"/>' +
      '<circle cx="-8" cy="-2" r="3.5" fill="#ff5a5a"/><circle cx="8" cy="-2" r="3.5" fill="#ff5a5a"/>' +
      '<path d="M-14 -13 l4 8 l4 -9 M2 -14 l4 9 l4 -8" stroke="#2c3e55" stroke-width="3" fill="none" stroke-linejoin="round"/>' },
    { go: 'pets', name: 'Pet Nursery', sub: 'Pets and eggs', face: '#ffe0f2', base: '#efacd3', art: // an egg resting in an open shell
      '<path d="M-38 6 Q-34 32 0 34 Q34 32 38 6 Q0 18 -38 6Z" fill="#ff9fe0"/>' +
      '<path d="M-24 12 L-18 30 M-8 16 L-6 33 M8 16 L6 33 M24 12 L18 30" stroke="#d86fd0" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M0 -36 C-15 -36 -22 -12 -22 2 C-22 14 -12 20 0 20 C12 20 22 14 22 2 C22 -12 15 -36 0 -36Z" fill="#fff6dc"/>' +
      '<circle cx="-8" cy="-10" r="4" fill="#f6b93b"/><circle cx="9" cy="2" r="5" fill="#f6b93b"/><circle cx="6" cy="-20" r="2.6" fill="#f6b93b"/><circle cx="-10" cy="8" r="2.4" fill="#f6b93b"/>' +
      '<path d="M-38 6 Q0 20 38 6" stroke="#ffd0f4" stroke-width="4" fill="none" stroke-linecap="round"/>' },
    { go: 'account', name: 'Shell House', sub: 'Your profile', face: '#fff2c2', base: '#e8cc73', art:
      '<circle cx="0" cy="-10" r="28" fill="#f5c451"/><circle cx="0" cy="-10" r="19" fill="#ffd95e"/><circle cx="0" cy="-10" r="10" fill="#f5c451"/><circle cx="0" cy="-10" r="4" fill="#ffe9a8"/>' +
      '<path d="M-9 18 v-13 a9 9 0 0 1 18 0 v13Z" fill="#3a1b52"/><circle cx="5" cy="8" r="1.6" fill="#ffd95e"/>' },
    { go: 'style', name: 'Style Shop', sub: 'Design your pet', face: '#dff7ef', base: '#9bd9c3', art:
      '<rect x="-27" y="-12" width="54" height="30" rx="3" fill="#fff3fb"/><path d="M-8 18 v-15 a8 8 0 0 1 16 0 v15Z" fill="#7a5cc4"/>' +
      '<path d="M-32 -12 L-26 -30 L26 -30 L32 -12Z" fill="#ff9fe0"/><path d="M-13 -30 L-19 -12 L-6 -12 L-4 -30Z M4 -30 L6 -12 L19 -12 L13 -30Z" fill="#fff"/>' +
      '<path d="M0 -36 L-11 -43 L-11 -29Z M0 -36 L11 -43 L11 -29Z" fill="#ff5fa2"/><circle cx="0" cy="-36" r="3" fill="#c93677"/>' },
    { go: 'soon', name: 'Friends Cove', sub: 'Coming soon', face: '#e8ecf2', base: '#c3cad5', art:
      '<path d="M-34 18 Q-36 -6 -14 -10 Q-4 -24 12 -14 Q34 -12 34 18Z" fill="#9fb0bf"/>' +
      '<path d="M0 6 L0 -30" stroke="#8a7a6c" stroke-width="4" stroke-linecap="round"/><rect x="-16" y="-42" width="32" height="18" rx="4" fill="#b7a99b"/>' +
      '<text x="0" y="-28.5" font-size="13" font-weight="800" text-anchor="middle" fill="#f3efe9">?</text>' },
  ];
  const GAME = { solo: 1, duel: 1, death: 1 }; // steps that start a swim

  // The path zigzags evenly left and right, like a trail across the reef
  // (the first and last steps sit a little closer to the middle).
  const SWAY = 58;
  const posOf = (i) => {
    const end = i === 0 || i === SPOTS.length - 1 ? 0.55 : 1;
    return { x: Math.round(W / 2 + (i % 2 ? 1 : -1) * SWAY * end), y: TOP + i * STEP };
  };

  function trailPath() {
    let d = '';
    SPOTS.forEach((_, i) => {
      const p = posOf(i);
      if (!i) { d = 'M' + p.x + ' ' + p.y; return; }
      const q = posOf(i - 1), my = (q.y + p.y) / 2;
      d += ' C' + q.x + ' ' + my + ' ' + p.x + ' ' + my + ' ' + p.x + ' ' + p.y;
    });
    return d;
  }

  function build() {
    const path = $('map-path');
    path.style.height = (TOP + (SPOTS.length - 1) * STEP + 170) + 'px'; // room under the last step for the build tag, then the sand

    // The trail: little dots laid along the curve, which pop in one by one.
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('id', 'map-trail'); svg.setAttribute('width', W); svg.setAttribute('height', parseInt(path.style.height, 10));
    svg.setAttribute('aria-hidden', 'true');
    const guide = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    guide.setAttribute('d', trailPath());
    svg.append(guide); path.append(svg);
    const len = guide.getTotalLength();
    // a soft sandy road under the steps, with dots down its middle
    let dots = '<path class="road" d="' + trailPath() + '"/>';
    for (let l = 10; l < len - 4; l += 18) {
      const pt = guide.getPointAtLength(l);
      dots += '<circle class="dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="3.5" style="--d:' + (l / len * 0.9).toFixed(2) + 's"/>';
    }
    svg.innerHTML = dots;

    SPOTS.forEach((p, i) => {
      const at = posOf(i), b = document.createElement('button');
      b.type = 'button'; b.className = 'step' + (p.go === 'soon' ? ' soon' : '');
      b.dataset.go = p.go;
      b.style.left = at.x + 'px'; b.style.top = at.y + 'px';
      b.style.setProperty('--face', p.face); b.style.setProperty('--base', p.base); b.style.setProperty('--i', i);
      if (p.go === 'soon') { b.disabled = true; b.setAttribute('aria-label', p.name + ', coming soon'); }
      else b.setAttribute('aria-label', p.name + ': ' + p.sub);
      b.innerHTML =
        '<span class="disc"><svg viewBox="-50 -54 100 100" aria-hidden="true">' + p.art + '</svg>' +
        (p.go === 'soon' ? '<span class="lock" aria-hidden="true"></span>' : '') + '</span>' +
        '<span class="nm">' + p.name + '</span><span class="sb">' + p.sub + '</span>';
      b.addEventListener('click', () => visit(p.go, b));
      path.append(b);
    });

    const end = document.createElement('p');
    end.className = 'map-build'; end.style.top = (TOP + (SPOTS.length - 1) * STEP + 112) + 'px'; // clear of the last step's subtitle
    end.textContent = 'build ' + (window.JELLY_VERSION || '?');
    path.append(end);

    // the pet sits in a holder that can slide from step to step
    const holder = $('map-pet-spot');
    path.append(holder);
  }

  // Where the pet stands: beside the way you last played, on the open side.
  function petPlace(i) {
    const at = posOf(i), side = at.x >= W / 2 ? -1 : 1; // on the open side, snug against the disc
    return { x: Math.max(38, Math.min(W - 38, at.x + side * 84)), y: at.y - 2, flip: side < 0 ? 1 : -1 };
  }
  function placePet(i) {
    const p = petPlace(i), h = $('map-pet-spot');
    h.style.left = p.x + 'px'; h.style.top = p.y + 'px';
    h.style.setProperty('--flip', p.flip);
  }

  function render() {
    const G = window.Game, pearls = window.Pets.state.pearls;
    $('map-pearls').textContent = Number(pearls).toLocaleString('en-US');
    $('map-pearls').parentNode.setAttribute('aria-label', pearls + (pearls === 1 ? ' pearl' : ' pearls'));
    let cur = 0;
    document.querySelectorAll('#map .step').forEach((b, i) => {
      const go = b.dataset.go, spot = SPOTS[i], on = go === G.mode;
      if (on) cur = i;
      b.classList.toggle('current', on);
      const wins = G.fights[go];
      if (wins !== undefined) b.querySelector('.sb').textContent = spot.sub + ' · ' + wins + (wins === 1 ? ' win' : ' wins');
    });
    if (!busy) placePet(cur);
    return cur;
  }

  let raf = 0, zoomKey = '', zoom = 1;
  function animate(now) {
    const pet = window.Pets.current(), C = window.Creatures;
    // Pets are drawn at very different sizes; zoom each one so it reads clearly beside its step.
    const key = pet.sp.id + ':' + pet.stage + ':' + JSON.stringify(pet.style || {});
    if (key !== zoomKey) { zoomKey = key; zoom = C.fitZoom ? C.fitZoom(pet.sp, pet.stage, { style: pet.style, fill: 0.78 }) : 1; }
    C.renderTo($('map-pet'), pet.sp, pet.stage, { size: 76, t: now / 1000, style: pet.style, zoom });
    raf = requestAnimationFrame(animate);
  }
  // The web version stays open for days on a phone's Home Screen. Whenever the
  // player is back on the map (never mid-fight), check for a newer build and
  // load it, so two players are never fighting on different versions.
  let checked = 0;
  function checkForUpdate() {
    if (!window.JELLY_VERSION || !/^https?:$/.test(location.protocol) || Date.now() - checked < 60000) return;
    checked = Date.now();
    fetch('version.js?t=' + checked, { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).then((text) => {
      const m = /JELLY_VERSION\s*=\s*(\d+)/.exec(text);
      if (m && +m[1] > window.JELLY_VERSION && !/(playing|lobby-open)/.test(document.body.className)) location.reload();
    }).catch(() => {});
  }

  function open() {
    checkForUpdate();
    busy = false;
    const cur = render();
    document.body.classList.add('map-open');
    // replay the entrance: steps pop up and the trail fills in, top to bottom
    const path = $('map-path');
    path.classList.remove('enter'); void path.offsetWidth; path.classList.add('enter');
    // bring the step you're on into view
    const sc = $('map-scroll');
    sc.scrollTop = Math.max(0, posOf(cur).y + 110 - sc.clientHeight / 2);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
    // back on the map after a first swim: the moment to offer sign-in (never on launch, never over the egg)
    if (window.JellyAuth) window.JellyAuth.maybeAsk();
  }
  function close() {
    document.body.classList.remove('map-open');
    cancelAnimationFrame(raf);
  }

  // Picking a way to play: the pet hops over to that step first, then the
  // swim begins. Other steps (nursery, profile, shop) open straight away.
  let busy = false;
  function visit(go, b) {
    if (go === 'soon' || busy) return;
    if (go === 'pets') { window.Pets.open(); return; }
    if (go === 'account') { window.JellyAuth.open(); return; }
    if (go === 'style') { window.StyleShop.open(); return; }
    if (!GAME[go]) return;
    const i = SPOTS.findIndex((p) => p.go === go), h = $('map-pet-spot');
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (go === window.Game.mode || reduce) { window.Game.setMode(go); close(); return; }
    busy = true;
    document.querySelectorAll('#map .step').forEach((s) => s.classList.toggle('current', s === b));
    h.classList.remove('hop'); void h.offsetWidth; h.classList.add('hop');
    placePet(i);
    setTimeout(() => { busy = false; h.classList.remove('hop'); window.Game.setMode(go); close(); }, 650);
  }

  // Rising bubbles in the background: a few, slow, purely for life.
  function bubbles() {
    const deco = $('map-deco');
    for (let k = 0; k < 12; k++) {
      const s = document.createElement('span');
      s.className = 'bub';
      const size = 5 + ((k * 7) % 9);
      s.style.cssText = 'left:' + ((k * 37 + 11) % 100) + '%;width:' + size + 'px;height:' + size + 'px;' +
        'animation-duration:' + (9 + (k * 5) % 8) + 's;animation-delay:-' + ((k * 3.1) % 12).toFixed(1) + 's';
      deco.append(s);
    }
  }

  build();
  bubbles();
  // Pearls can change while the nursery is open on top of the map.
  $('pets-close').addEventListener('click', () => { if (document.body.classList.contains('map-open')) render(); });

  window.ReefMap = { open, close, render, checkForUpdate };
  open();
})();
