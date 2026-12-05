/* Jelly Drift — the reef map: the home screen, where players pick where to swim.
 *
 * Only the places you play are on the map: Sunny Reef, Duel Rock, The Abyss and
 * Friends Cove (locked), in a loose zigzag that fits on one screen. Tapping a
 * place selects it (a ring, your pet glides over); the start button under the
 * map, or a second tap on the place, goes there.
 *
 * This is also the app shell: one centred column with a shared header (title
 * and the one pearl pill) and a tab bar. The tab bar switches the whole screen
 * between Map, Pet Nursery, Style Shop and Shell House; each keeps its own
 * state (pet, category, scroll) while you are on another tab.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  const SPOTS = [
    { go: 'solo', name: 'Sunny Reef', cta: 'Swim at Sunny Reef', face: '#ffd6e7', art:
      // two branching corals, drawn like the reef in the game: a rounded trunk, arms that turn upward, round tips
      '<g fill="#ff7fa8"><rect x="-27" y="-24" width="12" height="42" rx="6"/><rect x="-37" y="-6" width="16" height="8" rx="4"/><rect x="-39" y="-22" width="8" height="22" rx="4"/>' +
      '<rect x="-19" y="-14" width="14" height="8" rx="4"/><rect x="-11" y="-30" width="8" height="22" rx="4"/></g>' +
      '<g fill="#ffc2d6"><circle cx="-21" cy="-25" r="6.5"/><circle cx="-35" cy="-23" r="5.5"/><circle cx="-7" cy="-31" r="5.5"/></g>' +
      '<g fill="#ff9a62"><rect x="13" y="-10" width="12" height="28" rx="6"/><rect x="21" y="2" width="15" height="8" rx="4"/><rect x="29" y="-12" width="8" height="20" rx="4"/>' +
      '<rect x="5" y="6" width="12" height="7" rx="3.5"/><rect x="5" y="-6" width="7" height="16" rx="3.5"/></g>' +
      '<g fill="#ffd2b8"><circle cx="19" cy="-11" r="6.5"/><circle cx="33" cy="-13" r="5.5"/><circle cx="8.5" cy="-7" r="4.5"/></g>' },
    { go: 'duel', name: 'Duel Rock', cta: 'Duel at Duel Rock', face: '#d9ecff', art:
      '<path d="M-36 18 Q-32 -12 -8 -17 Q22 -22 36 18Z" fill="#5d7f95"/><path d="M-22 4 Q-14 -10 2 -12" stroke="#8fb0c4" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-10 -14 L-20 -42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-20 -42 L-38 -35 L-17 -30Z" fill="#7fe3ff"/>' +
      '<path d="M10 -14 L20 -42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M20 -42 L38 -35 L17 -30Z" fill="#ff8a70"/>' },
    { go: 'death', name: 'The Abyss', cta: 'Dive into The Abyss', face: '#e3dcff', art:
      '<path d="M-40 18 Q-42 -36 0 -38 Q42 -36 40 18Z" fill="#2c3e55"/><path d="M-30 -8 Q-22 -28 -4 -31" stroke="#4a6585" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M-22 18 Q-22 -16 0 -16 Q22 -16 22 18Z" fill="#04121d"/>' +
      '<circle cx="-8" cy="-2" r="3.5" fill="#ffc94a"/><circle cx="8" cy="-2" r="3.5" fill="#ffc94a"/>' +
      '<path d="M-14 -13 l4 8 l4 -9 M2 -14 l4 9 l4 -8" stroke="#2c3e55" stroke-width="3" fill="none" stroke-linejoin="round"/>' },
    { go: 'soon', name: 'Friends Cove', face: '#e8ecf2', art:
      '<path d="M-34 18 Q-36 -6 -14 -10 Q-4 -24 12 -14 Q34 -12 34 18Z" fill="#9fb0bf"/>' +
      '<path d="M0 6 L0 -30" stroke="#8a7a6c" stroke-width="4" stroke-linecap="round"/><rect x="-16" y="-42" width="32" height="18" rx="4" fill="#b7a99b"/>' +
      '<text x="0" y="-28.5" font-size="13" font-weight="800" text-anchor="middle" fill="#f3efe9">?</text>' },
  ];
  const GAME = { solo: 1, duel: 1, death: 1 };
  const PET = 48;               // the pet beside the selected place
  const RING = 6;               // the selection ring around a disc (3px outline, 3px offset)
  const LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  let disc = 72;                // 72px, down to 64px when the screen is short (layout)
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  let selected = 'solo', laid = [], tab = 'map';
  const TITLES = { map: 'Map', nursery: 'Pet Nursery', shop: 'Style Shop', profile: 'Shell House' };
  const SCROLLER = { nursery: 'pets-scroll', shop: 'style-scroll', profile: 'profile-scroll' };
  const scrolled = {}; // each tab's scroll position, kept while you are on another tab

  function build() {
    const field = $('map-field');
    SPOTS.forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'spot' + (p.go === 'soon' ? ' soon' : '');
      b.dataset.go = p.go; b.style.setProperty('--face', p.face); b.style.setProperty('--i', i);
      if (p.go === 'soon') b.setAttribute('aria-disabled', 'true');
      b.innerHTML =
        '<span class="disc">' + (p.go === 'soon' ? LOCK.replace('<svg', '<svg aria-hidden="true"') : '<svg viewBox="-50 -54 100 100" aria-hidden="true">' + p.art + '</svg>') +
        '</span><span class="nm">' + p.name + '</span><span class="sb"></span>';
      b.addEventListener('click', () => tap(p.go));
      field.insertBefore(b, $('map-pet-spot'));
    });
    $('map-pet-spot').addEventListener('click', () => show('nursery', { pet: window.Pets.selected })); // the pet's own page in the Nursery
    $('evo-row').addEventListener('click', () => { if (evoId != null) show('nursery', { pet: evoId }); });
    $('map-go').addEventListener('click', () => enter(selected));
    $('home-btn').addEventListener('click', () => window.Home && window.Home.open());
    // the "coming soon" line clears on the next tap anywhere else
    $('map').addEventListener('pointerdown', (e) => { if (!e.target.closest('.spot.soon')) note(''); }, true);
    // tab bar
    for (const t of document.querySelectorAll('#tabbar button')) t.addEventListener('click', () => show(t.dataset.tab));
    // Shell House
    $('prof-signin').addEventListener('click', () => window.JellyAuth.open());
    $('prof-rename').addEventListener('click', () => rename(renderProfile));
    // the nickname editor
    $('rename-input').addEventListener('input', () => renameCheck(false));
    $('rename-dice').addEventListener('click', () => { $('rename-input').value = window.Game.newNickname(); renameCheck(false); $('rename-input').focus(); });
    $('rename-cancel').addEventListener('click', () => renameClose(false));
    $('rename-form').addEventListener('submit', (e) => { e.preventDefault(); renameClose(true); });
    $('rename').addEventListener('pointerdown', (e) => { e.stopPropagation(); if (e.target === $('rename')) renameClose(false); });
    $('rename').addEventListener('keydown', (e) => { if (e.key === 'Escape') renameClose(false); });
    $('prof-signout').addEventListener('click', () => document.body.classList.add('confirm-open'));
    $('confirm-cancel').addEventListener('click', () => document.body.classList.remove('confirm-open'));
    $('confirm-ok').addEventListener('click', () => { document.body.classList.remove('confirm-open'); window.JellyAuth.signOut(); });
    $('confirm').addEventListener('pointerdown', (e) => e.stopPropagation());
    window.addEventListener('resize', () => layout(false));
    // the build number is for debugging only
    if (/[?&]debug\b/.test(location.search)) $('map-build').textContent = 'build ' + (window.JELLY_VERSION || '?');
  }

  // Shallow to deep, top to bottom: Sunny Reef top left, Duel Rock lower on the right,
  // The Abyss lowest on the left, just above the start button. Friends Cove sits apart,
  // small, top right, level with Sunny Reef. Duel Rock's caption must end above The
  // Abyss's ring, so a band edge can run between them: if the space is short the discs
  // shrink toward 64px before anything overlaps. Then the four bands are fitted around them.
  const GAP = 12; // the third band, between Duel Rock's caption and The Abyss's ring
  function layout(glide) {
    const field = $('map-field'), w = field.clientWidth, h = field.clientHeight;
    if (!w || !h) return;
    const els = [...field.querySelectorAll('.spot')], el = (go) => els[SPOTS.findIndex((p) => p.go === go)];
    field.style.setProperty('--capw', Math.round(Math.min(168, w * 0.44)) + 'px');
    const xL = Math.round(w * 0.28), xD = Math.round(w * 0.64), xC = w - 46; // Friends Cove hugs the right edge, so Duel Rock can rise beside its words
    let at;
    for (disc of [72, 68, 64]) {
      field.style.setProperty('--disc', disc + 'px');
      const R = disc / 2, hs = el('solo').offsetHeight, hd = el('duel').offsetHeight, ha = el('death').offsetHeight;
      const cove = el('soon'), cr = cove.querySelector('.disc').offsetHeight / 2;
      const ySun = RING + R, coveEnd = ySun - cr + cove.offsetHeight;
      const yAby = h - (ha - R) - 2;
      // size for the worst case (either one's caption on two lines), so the discs don't change size as you pick
      const one = (b) => b.querySelector('.sb').offsetHeight < 20, extra = one(el('duel')) && one(el('death')) ? 15 : 0;
      const lo = Math.max(ySun + disc * 0.75, ySun - cr + cove.querySelector('.disc').offsetHeight + 4 + RING + R), hi = yAby - R - RING - GAP - (hd - R);
      at = { R, ySun, yAby, yDuel: lo <= hi ? (lo + hi) / 2 : hi, sunEnd: ySun - R + hs, coveEnd, duelEnd: 0 };
      at.duelEnd = at.yDuel - R + hd;
      if (lo <= hi - extra) break;
    }
    laid = [{ x: xL, y: at.ySun }, { x: xD, y: at.yDuel }, { x: xL, y: at.yAby }, { x: xC, y: at.ySun }];
    els.forEach((b, i) => { b.style.left = laid[i].x + 'px'; b.style.top = laid[i].y + 'px'; });
    // the bands, in the box's own coordinates
    const top = field.offsetTop, bands = $('map-bands').children;
    const b1 = top + (Math.max(at.sunEnd, at.coveEnd) + at.yDuel - at.R - RING) / 2;
    const b2 = top + at.duelEnd + 2, b3 = Math.max(b2, top + at.yAby - at.R - RING - 4);
    bands[0].style.height = b1 + 'px'; bands[1].style.height = (b2 - b1) + 'px'; bands[2].style.height = (b3 - b2) + 'px';
    // a place is "deep" once its words sit on the dark band: white caption, white ring
    els.forEach((b, i) => b.classList.toggle('deep', top + laid[i].y - at.R > b3));
    placePet(glide);
  }
  // The pet floats beside the selected place, on the side with more room, clear of every
  // name and caption (and of the card, which is above the field).
  function placePet(glide) {
    const i = SPOTS.findIndex((p) => p.go === selected), at = laid[i];
    if (!at) return;
    const field = $('map-field'), w = field.clientWidth, half = PET / 2, off = disc / 2 + RING + 2 + half;
    const boxes = [];
    field.querySelectorAll('.spot').forEach((b) => {
      for (const c of b.children) boxes.push([b.offsetLeft + c.offsetLeft, b.offsetTop + c.offsetTop, c.offsetWidth, c.offsetHeight]);
    });
    const bob = reduce() ? 0 : 4, v = half + bob + 2, u = half + 2; // it bobs 4px up and down
    const clear = (x, y) => x - half >= 0 && x + half <= w && y - half - bob >= 0 &&
      boxes.every(([l, t, bw, bh]) => x + u <= l || x - u >= l + bw || y + v <= t || y - v >= t + bh);
    const sides = at.x < w / 2 ? [1, -1] : [-1, 1];
    let side = sides[0], y = at.y;
    find: for (const dy of [0, -8, 8, -16, 16]) for (const s of sides) if (clear(at.x + s * off, at.y + dy)) { side = s; y = at.y + dy; break find; }
    const h = $('map-pet-spot');
    h.classList.toggle('glide', !!glide && !reduce());
    h.style.left = (at.x + side * off) + 'px';
    h.style.top = y + 'px';
    h.style.setProperty('--flip', side < 0 ? 1 : -1);
  }

  // On the map: each place shows its mode, and the selected one says what's next there,
  // from values the game already keeps (growth, the next coral reward, today's win bonuses).
  const MODE_NAMES = { solo: 'Solo swim', duel: '1 vs 1', death: 'Survival', soon: 'Coming soon' };
  function nextLine(go) {
    const P = window.Pets, wb = window.Game.winBonus;
    if (go === 'solo') {
      const g = P.growth(), m = P.nextMilestone(0), reward = plural(m[1], 'pearl') + ' at ' + m[0] + ' coral';
      return g && !g.ready ? 'Growth ' + g.passes + ' of ' + g.runs + ' · ' + reward : reward;
    }
    if (go === 'duel') return wb.left ? wb.left + ' of ' + wb.perDay + ' win bonuses left today' : 'Win bonuses done for today';
    if (go === 'death') return 'Up to ' + wb.deathPlayers + ' players · ' + (wb.left ? plural(wb.death, 'pearl') + ' to win' : 'win bonuses done for today');
    return MODE_NAMES[go];
  }

  // The start screen's card for the last place played still shows the best and the wins.
  function captions() {
    const G = window.Game;
    let best = 0;
    try { best = parseInt(localStorage.getItem('jd_best_coral') || '0', 10) || 0; } catch (e) {}
    return {
      solo: 'Solo swim' + (best > 0 ? ' · Best ' + best : ''),
      duel: '1 vs 1 · ' + plural(G.fights.duel || 0, 'win'),
      death: 'Survival · ' + plural(G.fights.death || 0, 'win'),
      soon: 'Coming soon',
    };
  }

  // The card under the header: today's goal, then (only when one waits) a pet ready to evolve.
  let evoId = null;
  function renderCard() {
    const P = window.Pets, d = P.daily();
    $('goal-text').textContent = 'Today: ' + d.text;
    const f = d.done ? 1 : d.runs === 1 ? Math.min(1, d.best / d.score) : d.passes / d.runs;
    $('goal-fill').style.width = (f * 100).toFixed(1) + '%';
    $('goal-cap').textContent = d.done ? 'Done' : d.runs === 1 ? 'Best today ' + d.best : d.passes + ' of ' + d.runs + ' swims';
    $('goal-amt').textContent = d.reward;
    $('goal-end').classList.toggle('hidden', d.done);
    $('goal-done').classList.toggle('hidden', !d.done);
    $('goal-row').setAttribute('aria-label', 'Today: ' + d.text + '. ' + (d.done ? 'Done' : $('goal-cap').textContent + '. Reward ' + plural(d.reward, 'pearl')));
    const ready = P.readyPets();
    evoId = ready.length ? ready[0] : null;
    $('evo-row').classList.toggle('hidden', evoId == null);
    if (evoId != null) {
      const name = P.nameOf(evoId), C = window.Creatures, pet = P.currentOf(evoId);
      $('evo-text').textContent = ready.length > 1 ? name + ' and ' + (ready.length - 1) + ' more are ready to evolve' : name + ' is ready to evolve';
      C.renderTo($('evo-pet'), pet.sp, pet.stage, { size: 28, style: pet.style, zoom: C.fitZoom(pet.sp, pet.stage, { style: pet.style, fill: 0.8 }) });
    }
    $('tab-nursery-dot').classList.toggle('hidden', evoId == null);
    $('tab-nursery').setAttribute('aria-label', 'Nursery' + (evoId != null ? ', a pet is ready to evolve' : ''));
  }

  function render(glide) {
    const pearls = window.Pets.state.pearls;
    $('map-pearls').textContent = Number(pearls).toLocaleString('en-US');
    renderCard();
    const cap = {};
    document.querySelectorAll('#map .spot').forEach((b) => {
      const go = b.dataset.go, on = go === selected, p = SPOTS.find((s) => s.go === go);
      cap[go] = on ? nextLine(go) : MODE_NAMES[go];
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
    if (tab === 'profile') renderProfile();
    if (tab === 'map' && document.body.classList.contains('map-open')) layout(glide); // captions and the card change the space
  }

  // ---------- nickname editor ----------
  // Players type any name they like; JellyChat.cleanName keeps it short, kind and
  // free of phone numbers and links. The dice fills in a random reef name.
  let renameDone = null, renameWas = '';
  function rename(done) {
    renameDone = done || null; renameWas = window.Game.nickname;
    $('rename-input').value = renameWas; renameCheck(false);
    document.body.classList.add('rename-open');
    setTimeout(() => { const i = $('rename-input'); i.focus(); i.select(); }, 30);
  }
  // Show the letter count, and why a name can't be used (the reason waits until Save, or until it's fixed).
  function renameCheck(saving) {
    const v = $('rename-input').value, r = window.JellyChat.cleanName(v), max = window.JellyChat.NAME_MAX;
    $('rename-count').textContent = v.trim().length + '/' + max;
    if (saving || !r.error || $('rename-err').textContent) $('rename-err').textContent = r.error && v.trim() ? r.error : (saving && r.error) || '';
    $('rename-save').disabled = !v.trim();
    return r;
  }
  function renameClose(save) {
    if (save) {
      const r = renameCheck(true);
      if (r.error) return;
      window.Game.setNickname(r.name);
    } else if (window.Game.nickname !== renameWas) window.Game.setNickname(renameWas); // the dice already saved a name: put the old one back
    document.body.classList.remove('rename-open');
    $('rename-input').blur();
    if (renameDone) renameDone(window.Game.nickname);
    renameDone = null;
  }

  // ---------- Shell House ----------
  function renderProfile() {
    const P = window.Pets, C = window.Creatures, auth = window.JellyAuth && window.JellyAuth.session;
    const pet = P.current();
    C.renderTo($('prof-pet'), pet.sp, pet.stage, { size: 110, style: pet.style, zoom: C.fitZoom(pet.sp, pet.stage, { style: pet.style, fill: 0.62 }) });
    $('prof-nick').textContent = window.Game.nickname;
    $('prof-with').textContent = 'Swimming with ' + P.nameOf(P.selected);
    let best = 0;
    try { best = parseInt(localStorage.getItem('jd_best_coral') || '0', 10) || 0; } catch (e) {}
    const f = window.Game.fights || {};
    $('stat-best').textContent = best.toLocaleString('en-US');
    $('stat-wins').textContent = ((f.duel || 0) + (f.team || 0) + (f.death || 0)).toLocaleString('en-US');
    $('stat-pets').textContent = Object.keys(P.state.owned).length + ' of ' + C.SPECIES.length;
    // Reef Rating: from online fights against real players (worked out by the server)
    $('stat-rating').textContent = '–'; $('stat-rank').textContent = 'Reef rating';
    if (window.Online && window.Online.myRating) window.Online.ready.then(() => window.Online.myRating()).then((rec) => {
      if (!rec) return;
      const k = window.JellyRating.rank(rec);
      $('stat-rating').textContent = k.placing ? k.played + ' of ' + k.of : k.r.toLocaleString('en-US');
      $('stat-rank').textContent = k.placing ? 'Placing fights' : k.name;
    });
    const signedIn = !!(auth && auth.mode === 'user');
    $('prof-acct').classList.toggle('hidden', !signedIn);
    $('prof-signin').classList.toggle('hidden', signedIn);
    $('prof-out-card').classList.toggle('hidden', !signedIn);
    if (signedIn) $('prof-via').textContent = 'Signed in with ' + ({ 'google.com': 'Google', 'facebook.com': 'Facebook', 'apple.com': 'Apple' }[auth.provider] || 'your account');
  }

  function note(text) { $('map-note').textContent = text; }
  function tap(go) {
    if (go === 'soon') { note('Friends Cove is coming soon'); return; }
    if (go === selected) { enter(go); return; }
    selected = go;
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} // a light tap where the phone supports it
    render(true);
  }
  function enter(go) {
    if (!GAME[go]) return;
    window.Game.setMode(go);
    close();
    window.Game.lobby(); // a mode with real players opens its lobby straight away
  }

  // ---------- tab bar: Map, Nursery, Shop, Profile ----------
  // A tab replaces the whole screen above the tab bar. opts.pet: open the
  // Nursery on that pet, or dress that pet in the Shop.
  function show(next, opts) {
    opts = opts || {};
    if (!document.body.classList.contains('map-open')) open();
    if (SCROLLER[tab]) scrolled[tab] = $(SCROLLER[tab]).scrollTop;
    const was = tab;
    tab = TITLES[next] ? next : 'map';
    if (was === 'shop' && tab !== 'shop') window.StyleShop.close(); // leaving takes off anything tried but not bought
    if (was === 'nursery' && tab !== 'nursery') window.Pets.close();
    $('map').dataset.tab = tab;
    $('app-title').textContent = TITLES[tab];
    $('app-sub').classList.toggle('hidden', tab !== 'map');
    for (const t of document.querySelectorAll('#tabbar button')) t.setAttribute('aria-selected', String(t.dataset.tab === tab));
    if (tab === 'nursery') window.Pets.open(opts.pet);
    if (tab === 'shop') window.StyleShop.open(opts.pet);
    render();
    // back where you were on this tab, unless something new was asked for
    if (SCROLLER[tab]) $(SCROLLER[tab]).scrollTop = opts.pet != null && tab !== was ? 0 : (scrolled[tab] || 0);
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
    if (tab !== 'map') show('map');
    render();
    const field = $('map-field');
    field.classList.remove('enter'); void field.offsetWidth; field.classList.add('enter');
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
    // back on the map after a first swim: the moment to offer sign-in (never on launch, never over the egg)
    if (window.JellyAuth) window.JellyAuth.maybeAsk();
  }
  function close() {
    if (tab === 'shop') window.StyleShop.close();
    if (tab === 'nursery') window.Pets.close();
    tab = 'map'; $('map').dataset.tab = 'map';
    $('app-title').textContent = TITLES.map; $('app-sub').classList.remove('hidden');
    for (const t of document.querySelectorAll('#tabbar button')) t.setAttribute('aria-selected', String(t.dataset.tab === 'map'));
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

  window.ReefMap = { open, close, render, show, checkForUpdate, rename, spots: SPOTS, captions, get selected() { return selected; }, get tab() { return tab; } };
  open();
})();
