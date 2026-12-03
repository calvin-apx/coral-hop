/* Jelly Drift — the reef map: the home screen, where players pick where to swim.
 *
 * Only the places you play are on the map: Sunny Reef, Duel Rock, The Abyss and
 * Friends Cove (locked), in a loose zigzag that fits on one screen. Tapping a
 * place selects it (a ring, your pet glides over); the start button under the
 * map, or a second tap on the place, goes there. The Pet Nursery, Style Shop
 * and Shell House are reached from the tab bar at the bottom, as sheets over
 * the map; closing a sheet comes back here.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  const SPOTS = [
    { go: 'solo', name: 'Sunny Reef', cta: 'Swim at Sunny Reef', face: '#ffd6e7', art:
      '<rect x="-31" y="-30" width="18" height="48" rx="9" fill="#d86fd0"/><circle cx="-22" cy="-30" r="12" fill="#ff9fe0"/><circle cx="-31" cy="-22" r="7" fill="#f08ad8"/>' +
      '<rect x="13" y="-14" width="18" height="32" rx="9" fill="#e0664c"/><circle cx="22" cy="-14" r="12" fill="#ffb59f"/><circle cx="31" cy="-7" r="7" fill="#ff8a70"/>' +
      '<circle cx="0" cy="-10" r="6" fill="#fff7d6"/><circle cx="-2" cy="-12" r="2" fill="#fff"/>' },
    { go: 'duel', name: 'Duel Rock', cta: 'Duel at Duel Rock', face: '#d9ecff', art:
      '<path d="M-36 18 Q-32 -12 -8 -17 Q22 -22 36 18Z" fill="#5d7f95"/><path d="M-22 4 Q-14 -10 2 -12" stroke="#8fb0c4" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-10 -14 L-20 -42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-20 -42 L-38 -35 L-17 -30Z" fill="#7fe3ff"/>' +
      '<path d="M10 -14 L20 -42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M20 -42 L38 -35 L17 -30Z" fill="#ff8a70"/>' },
    { go: 'death', name: 'The Abyss', cta: 'Dive into The Abyss', face: '#e3dcff', art:
      '<path d="M-40 18 Q-42 -36 0 -38 Q42 -36 40 18Z" fill="#2c3e55"/><path d="M-30 -8 Q-22 -28 -4 -31" stroke="#4a6585" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-22 18 Q-22 -16 0 -16 Q22 -16 22 18Z" fill="#04121d"/>' +
      '<circle cx="-8" cy="-2" r="3.5" fill="#ff5a5a"/><circle cx="8" cy="-2" r="3.5" fill="#ff5a5a"/>' +
      '<path d="M-14 -13 l4 8 l4 -9 M2 -14 l4 9 l4 -8" stroke="#2c3e55" stroke-width="3" fill="none" stroke-linejoin="round"/>' },
    { go: 'soon', name: 'Friends Cove', face: '#e8ecf2', art:
      '<path d="M-34 18 Q-36 -6 -14 -10 Q-4 -24 12 -14 Q34 -12 34 18Z" fill="#9fb0bf"/>' +
      '<path d="M0 6 L0 -30" stroke="#8a7a6c" stroke-width="4" stroke-linecap="round"/><rect x="-16" y="-42" width="32" height="18" rx="4" fill="#b7a99b"/>' +
      '<text x="0" y="-28.5" font-size="13" font-weight="800" text-anchor="middle" fill="#f3efe9">?</text>' },
  ];
  const GAME = { solo: 1, duel: 1, death: 1 };
  const DISC = 76, BLOCK = 132; // a place: the 76px disc, its name capsule and caption
  const PET = 60;               // the pet beside the selected place
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  let selected = 'solo', laid = [];

  function build() {
    const field = $('map-field');
    SPOTS.forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'spot' + (p.go === 'soon' ? ' soon' : '');
      b.dataset.go = p.go; b.style.setProperty('--face', p.face); b.style.setProperty('--i', i);
      if (p.go === 'soon') b.setAttribute('aria-disabled', 'true');
      b.innerHTML =
        '<span class="disc"><svg viewBox="-50 -54 100 100" aria-hidden="true">' + p.art + '</svg>' +
        (p.go === 'soon' ? '<span class="lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></span>' : '') +
        '</span><span class="nm">' + p.name + '</span><span class="sb"></span>';
      b.addEventListener('click', () => tap(p.go));
      field.insertBefore(b, $('map-pet-spot'));
    });
    $('map-pet-spot').addEventListener('click', () => window.Pets.open()); // the pet's own page in the Nursery
    $('map-go').addEventListener('click', () => enter(selected));
    // the "coming soon" line clears on the next tap anywhere else
    $('map').addEventListener('pointerdown', (e) => { if (!e.target.closest('.spot.soon')) note(''); }, true);
    // tab bar
    for (const t of document.querySelectorAll('#tabbar button')) t.addEventListener('click', () => openTab(t.dataset.tab));
    new MutationObserver(syncTabs).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', layout);
    // the build number is for debugging only
    if (/[?&]debug\b/.test(location.search)) $('map-build').textContent = 'build ' + (window.JELLY_VERSION || '?');
  }

  // A loose zigzag, two columns, sized to the space between the header and the start button.
  function layout() {
    const field = $('map-field'), w = field.clientWidth, h = field.clientHeight;
    if (!w || !h) return;
    const dx = Math.min(84, w * 0.22);
    const step = Math.max(64, Math.min(132, (h - BLOCK) / (SPOTS.length - 1)));
    const top = Math.max(0, (h - (step * (SPOTS.length - 1) + BLOCK)) / 2) + DISC / 2;
    laid = SPOTS.map((p, i) => ({ x: w / 2 + (i % 2 ? dx : -dx), y: top + i * step }));
    document.querySelectorAll('#map .spot').forEach((b, i) => { b.style.left = laid[i].x + 'px'; b.style.top = laid[i].y + 'px'; });
    placePet(false);
  }
  // The pet floats beside the selected place, on the side facing the middle.
  function placePet(glide) {
    const i = SPOTS.findIndex((p) => p.go === selected), at = laid[i];
    if (!at) return;
    const h = $('map-pet-spot'), side = at.x < $('map-field').clientWidth / 2 ? 1 : -1;
    h.classList.toggle('glide', !!glide && !reduce());
    h.style.left = (at.x + side * (DISC / 2 + PET / 2 + 2)) + 'px';
    h.style.top = at.y + 'px';
    h.style.setProperty('--flip', side < 0 ? 1 : -1);
  }

  function captions() {
    const G = window.Game;
    let best = 0;
    try { best = parseInt(localStorage.getItem('jd_best') || '0', 10) || 0; } catch (e) {}
    return {
      solo: 'Solo swim' + (best > 0 ? ' · Best ' + best : ''),
      duel: '1 vs 1 · ' + plural(G.fights.duel || 0, 'win'),
      death: 'Survival · ' + plural(G.fights.death || 0, 'win'),
      soon: 'Coming soon',
    };
  }

  function render() {
    const pearls = window.Pets.state.pearls, cap = captions();
    $('map-pearls').textContent = Number(pearls).toLocaleString('en-US');
    document.querySelectorAll('#map .spot').forEach((b) => {
      const go = b.dataset.go, on = go === selected, p = SPOTS.find((s) => s.go === go);
      b.classList.toggle('on', on);
      b.querySelector('.sb').textContent = cap[go];
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', p.name + ', ' + cap[go] + (go === 'soon' ? '' : on ? ', selected' : ''));
    });
    $('map-go').textContent = SPOTS.find((s) => s.go === selected).cta;
    // a dot on Shop when an item has become affordable since the last visit
    const dot = window.StyleShop && window.StyleShop.newlyAffordable && window.StyleShop.newlyAffordable();
    $('tab-shop-dot').classList.toggle('hidden', !dot);
    $('tab-shop').setAttribute('aria-label', 'Shop' + (dot ? ', something new you can afford' : ''));
  }

  function note(text) { $('map-note').textContent = text; }
  function tap(go) {
    if (go === 'soon') { note('Friends Cove is coming soon'); return; }
    if (go === selected) { enter(go); return; }
    selected = go;
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} // a light tap where the phone supports it
    render(); placePet(true);
  }
  function enter(go) {
    if (!GAME[go]) return;
    window.Game.setMode(go);
    close();
    window.Game.lobby(); // a mode with real players opens its lobby straight away
  }

  // ---------- tab bar: Map, Nursery, Shop, Profile ----------
  // The three non-map tabs open their screen as a sheet over the map; its Done
  // (or Shell House's own close) brings you back here, to the Map tab.
  function openTab(tab) {
    if (tab === 'nursery') window.Pets.open();
    else if (tab === 'shop') window.StyleShop.open();
    else if (tab === 'profile') window.JellyAuth.open();
    syncTabs();
  }
  function syncTabs() {
    const c = document.body.classList;
    const on = c.contains('pets-open') ? 'nursery' : c.contains('style-open') ? 'shop' : c.contains('auth-open') ? 'profile' : 'map';
    for (const t of document.querySelectorAll('#tabbar button')) t.setAttribute('aria-selected', String(t.dataset.tab === on));
    if (on === 'map' && c.contains('map-open')) render(); // pearls and badges may have changed on the sheet
  }

  let raf = 0, zoomKey = '', zoom = 1;
  function animate(now) {
    const pet = window.Pets.current(), C = window.Creatures;
    // Pets are drawn at very different sizes; zoom each one so it reads clearly beside its place.
    const key = pet.sp.id + ':' + pet.stage + ':' + JSON.stringify(pet.style || {});
    if (key !== zoomKey) { zoomKey = key; zoom = C.fitZoom ? C.fitZoom(pet.sp, pet.stage, { style: pet.style, fill: 0.8 }) : 1; }
    C.renderTo($('map-pet'), pet.sp, pet.stage, { size: PET, t: now / 1000, style: pet.style, zoom });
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
    // the last way you played, or Sunny Reef
    selected = GAME[window.Game.mode] ? window.Game.mode : 'solo';
    note('');
    document.body.classList.add('map-open');
    layout(); render(); syncTabs();
    const field = $('map-field');
    field.classList.remove('enter'); void field.offsetWidth; field.classList.add('enter');
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
    // back on the map after a first swim: the moment to offer sign-in (never on launch, never over the egg)
    if (window.JellyAuth) window.JellyAuth.maybeAsk();
  }
  function close() {
    document.body.classList.remove('map-open');
    cancelAnimationFrame(raf);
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

  window.ReefMap = { open, close, render, checkForUpdate, get selected() { return selected; } };
  open();
})();
