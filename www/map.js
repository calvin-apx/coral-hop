/* Jelly Drift — the reef map: the home screen where players pick where to go.
 *
 * Drawn as one SVG (480 x 640, cropped at the sides on narrow phones, so
 * everything tappable stays within x 100..380). Each spot either picks a way
 * to play or opens another screen.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const SAND = '<ellipse cx="0" cy="19" rx="48" ry="12" fill="#b8915a"/><ellipse cx="0" cy="16" rx="48" ry="12" fill="#e8c98a"/>';

  const SPOTS = [
    { go: 'solo', x: 150, y: 150, name: 'Sunny Reef', sub: 'Solo swim', art:
      '<rect x="-31" y="-30" width="18" height="48" rx="9" fill="#d86fd0"/><circle cx="-22" cy="-30" r="12" fill="#ff9fe0"/><circle cx="-31" cy="-22" r="7" fill="#f08ad8"/>' +
      '<rect x="13" y="-14" width="18" height="32" rx="9" fill="#e0664c"/><circle cx="22" cy="-14" r="12" fill="#ffb59f"/><circle cx="31" cy="-7" r="7" fill="#ff8a70"/>' +
      '<circle cx="0" cy="-10" r="6" fill="#fff7d6"/><circle cx="-2" cy="-12" r="2" fill="#fff"/>' },
    { go: 'duel', x: 332, y: 205, name: 'Duel Rock', sub: '1 vs 1', art:
      '<path d="M-36 18 Q-32 -12 -8 -17 Q22 -22 36 18Z" fill="#5d7f95"/><path d="M-22 4 Q-14 -10 2 -12" stroke="#8fb0c4" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-10 -14 L-20 -42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-20 -42 L-38 -35 L-17 -30Z" fill="#7fe3ff"/>' +
      '<path d="M10 -14 L20 -42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M20 -42 L38 -35 L17 -30Z" fill="#ff8a70"/>' },
    { go: 'team', x: 148, y: 270, name: 'Team Wreck', sub: '3 vs 3', art:
      '<path d="M0 -4 L0 -42" stroke="#6b4329" stroke-width="4" stroke-linecap="round"/><path d="M3 -40 L28 -24 L3 -14Z" fill="#f6e7c4"/>' +
      '<path d="M-40 -6 L40 -6 L27 18 L-27 18Z" fill="#8a5a3c"/><path d="M-40 -6 L40 -6 L37 0 L-37 0Z" fill="#a9744f"/>' +
      '<circle cx="-22" cy="8" r="4" fill="#7fe3ff"/><circle cx="-11" cy="8" r="4" fill="#7fe3ff"/><circle cx="0" cy="8" r="4" fill="#7fe3ff"/>' +
      '<circle cx="11" cy="8" r="4" fill="#ff8a70"/><circle cx="22" cy="8" r="4" fill="#ff8a70"/>' },
    { go: 'death', x: 332, y: 325, name: 'The Abyss', sub: 'Death match', art:
      '<path d="M-40 18 Q-42 -36 0 -38 Q42 -36 40 18Z" fill="#2c3e55"/><path d="M-30 -8 Q-22 -28 -4 -31" stroke="#4a6585" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-22 18 Q-22 -16 0 -16 Q22 -16 22 18Z" fill="#04121d"/>' +
      '<circle cx="-8" cy="-2" r="3.5" fill="#ff5a5a"/><circle cx="8" cy="-2" r="3.5" fill="#ff5a5a"/>' +
      '<path d="M-14 -13 l4 8 l4 -9 M2 -14 l4 9 l4 -8" stroke="#2c3e55" stroke-width="3" fill="none" stroke-linejoin="round"/>' },
    { go: 'pets', x: 148, y: 390, name: 'Pet Nursery', sub: 'Pets and eggs', art:
      '<path d="M-36 4 Q-32 -38 0 -38 Q32 -38 36 4 Q0 -8 -36 4Z" fill="#ff9fe0"/>' +
      '<path d="M0 -36 L0 -8 M-17 -31 L-10 -7 M17 -31 L10 -7 M-29 -18 L-22 -3 M29 -18 L22 -3" stroke="#d86fd0" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M-36 6 Q0 36 36 6 Q0 16 -36 6Z" fill="#ffd0f4"/>' +
      '<ellipse cx="-11" cy="5" rx="8" ry="10" fill="#ffe9a8"/><circle cx="-13" cy="3" r="2" fill="#f5c451"/><circle cx="-8" cy="9" r="1.6" fill="#f5c451"/>' +
      '<ellipse cx="10" cy="6" rx="7" ry="9" fill="#c9f4ff"/><circle cx="12" cy="4" r="1.8" fill="#7fe3ff"/>' },
    { go: 'account', x: 332, y: 445, name: 'Shell House', sub: 'Your profile', art:
      '<circle cx="0" cy="-10" r="28" fill="#f5c451"/><circle cx="0" cy="-10" r="19" fill="#ffd95e"/><circle cx="0" cy="-10" r="10" fill="#f5c451"/><circle cx="0" cy="-10" r="4" fill="#ffe9a8"/>' +
      '<path d="M-9 18 v-13 a9 9 0 0 1 18 0 v13Z" fill="#3a1b52"/><circle cx="5" cy="8" r="1.6" fill="#ffd95e"/>' },
    { go: 'style', x: 148, y: 510, name: 'Style Shop', sub: 'Design your pet', art:
      '<rect x="-27" y="-12" width="54" height="30" rx="3" fill="#fff3fb"/><path d="M-8 18 v-15 a8 8 0 0 1 16 0 v15Z" fill="#7a5cc4"/>' +
      '<path d="M-32 -12 L-26 -30 L26 -30 L32 -12Z" fill="#ff9fe0"/><path d="M-13 -30 L-19 -12 L-6 -12 L-4 -30Z M4 -30 L6 -12 L19 -12 L13 -30Z" fill="#fff"/>' +
      '<path d="M0 -36 L-11 -43 L-11 -29Z M0 -36 L11 -43 L11 -29Z" fill="#ff5fa2"/><circle cx="0" cy="-36" r="3" fill="#c93677"/>' },
    { go: 'soon', x: 332, y: 565, name: 'Friends Cove', sub: 'Coming soon', art:
      '<path d="M-34 18 Q-36 -6 -14 -10 Q-4 -24 12 -14 Q34 -12 34 18Z" fill="#52778a"/>' +
      '<path d="M0 6 L0 -30" stroke="#6b4329" stroke-width="4" stroke-linecap="round"/><rect x="-16" y="-42" width="32" height="18" rx="4" fill="#a9744f"/>' +
      '<text x="0" y="-28.5" font-size="13" font-weight="800" text-anchor="middle" fill="#f6e7c4">?</text>' },
  ];

  function kelp(x, h, lean) {
    let d = 'M' + x + ' 640';
    for (let i = 1; i <= 5; i++) d += ' Q' + (x + (i % 2 ? lean : -lean)) + ' ' + (640 - h * (i - 0.5) / 5) + ' ' + x + ' ' + (640 - h * i / 5);
    return '<path d="' + d + '" stroke="#0a5a5e" stroke-width="7" fill="none" stroke-linecap="round"/>';
  }

  function build() {
    let s = '<defs><linearGradient id="mp-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25bcd0"/><stop offset="0.5" stop-color="#0f7598"/><stop offset="1" stop-color="#06283d"/></linearGradient></defs>' +
      '<rect width="480" height="640" fill="url(#mp-sea)"/>' +
      '<path d="M90 0 L150 0 L60 520 L-40 520Z M300 0 L350 0 L270 480 L190 480Z M430 0 L470 0 L420 420 L360 420Z" fill="#c8fffa" opacity="0.06"/>' +
      '<path d="M0 640 L0 590 Q60 560 120 588 Q200 620 280 592 Q380 560 480 596 L480 640Z" fill="#083a55"/>';
    for (const [x, h, l] of [[22, 210, 12], [50, 130, 9], [78, 260, 14], [408, 240, 13], [436, 150, 10], [462, 280, 14]]) s += kelp(x, h, l);
    for (const [x, y, r] of [[40, 120, 4], [64, 300, 3], [30, 430, 5], [440, 90, 5], [418, 300, 3], [452, 470, 4], [240, 120, 3], [232, 470, 4], [70, 520, 3]]) {
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="rgba(220,250,255,0.12)" stroke="rgba(220,250,255,0.45)"/>';
    }
    // the trail that links the spots
    s += '<path d="M150 150 Q250 130 332 205 Q250 225 148 270 Q250 270 332 325 Q250 345 148 390 Q250 390 332 445 Q250 465 148 510 Q250 520 332 565" stroke="rgba(255,255,255,0.38)" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round" fill="none"/>';
    s += '<text x="240" y="58" class="mp-title">Jelly Drift</text><text x="240" y="84" class="mp-ask">Where to today?</text>' +
      '<g transform="translate(240 106)"><rect id="map-pearls-box" x="-52" y="-11" width="104" height="22" rx="11" fill="rgba(3,30,48,0.6)" stroke="rgba(255,233,168,0.55)"/><text id="map-pearls" x="0" y="4.5" class="mp-pearls"></text></g>';
    for (const p of SPOTS) {
      const w = Math.round(p.name.length * 7 + 24);
      s += '<g class="spot' + (p.go === 'soon' ? ' soon' : '') + '" data-go="' + p.go + '" transform="translate(' + p.x + ' ' + p.y + ')"' +
        (p.go === 'soon' ? ' aria-label="' + p.name + ', coming soon"' : ' tabindex="0" role="button" aria-label="' + p.name + ': ' + p.sub + '"') + '>' +
        '<rect x="-56" y="-46" width="112" height="112" fill="transparent"/>' + SAND + p.art +
        '<rect class="pill" x="' + (-w / 2) + '" y="26" width="' + w + '" height="21" rx="10.5"/>' +
        '<text class="mp-name" x="0" y="41">' + p.name + '</text><text class="mp-sub" x="0" y="60">' + p.sub + '</text></g>';
    }
    s += '<text x="240" y="634" class="mp-build">build ' + (window.JELLY_VERSION || '?') + '</text>';
    $('map-svg').innerHTML = s;
  }

  function render() {
    const G = window.Game, pearls = window.Pets.state.pearls;
    $('map-pearls').textContent = pearls + (pearls === 1 ? ' pearl' : ' pearls');
    for (const g of document.querySelectorAll('#map .spot')) {
      const go = g.dataset.go, spot = SPOTS.find((p) => p.go === go);
      g.classList.toggle('current', go === G.mode);
      const wins = G.fights[go];
      if (wins !== undefined) g.querySelector('.mp-sub').textContent = spot.sub + ' · ' + wins + (wins === 1 ? ' win' : ' wins');
    }
  }

  let raf = 0;
  function animate(now) {
    const pet = window.Pets.current();
    window.Creatures.renderTo($('map-pet'), pet.sp, pet.stage, { size: 60, t: now / 1000, style: pet.style });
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
      if (m && +m[1] > window.JELLY_VERSION && !/(playing|lobby-open)/.test(document.body.className)) location.reload();
    }).catch(() => {});
  }

  function open() {
    checkForUpdate();
    render();
    document.body.classList.add('map-open');
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
  }
  function close() {
    document.body.classList.remove('map-open');
    cancelAnimationFrame(raf);
  }

  function visit(go) {
    if (go === 'soon') return;
    if (go === 'pets') { window.Pets.open(); return; }
    if (go === 'account') { window.JellyAuth.open(); return; }
    if (go === 'style') { window.StyleShop.open(); return; }
    window.Game.setMode(go);
    close();
  }

  build();
  for (const g of document.querySelectorAll('#map .spot')) {
    g.addEventListener('click', () => visit(g.dataset.go));
    g.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); visit(g.dataset.go); } });
  }
  // Pearls can change while the nursery is open on top of the map.
  $('pets-close').addEventListener('click', () => { if (document.body.classList.contains('map-open')) render(); });

  window.ReefMap = { open, close, render, checkForUpdate };
  open();
})();
