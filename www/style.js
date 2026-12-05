/* Jelly Drift — the Style Shop: players design the pet they swim with.
 *
 * Colour and pattern are free. Hats and eyewear can be tried on for free, then
 * cost pearls once and belong to the player. Every pet is offered its own
 * selection from the catalogue (5 hats and 3 eyewear); an item the player owns
 * can be worn by any pet whose selection includes it. A pet's look is saved
 * with it (owned[id].style) and is purely cosmetic.
 *
 * Two outfits are in play on this screen:
 *  - the worn outfit (saved): owned items only, changed straight away by a tap;
 *  - what is being tried: up to one unowned hat and one unowned eyewear item,
 *    shown on the big pet on top of the worn outfit. The Buy button pays for
 *    all of it at once; Remove or Done drops it again.
 */
(() => {
  'use strict';
  const C = window.Creatures, Pets = window.Pets;
  const $ = (id) => document.getElementById(id);

  const HUES = [0, 28, 50, 90, 140, 175, 200, 230, 265, 300, 330];
  const PATTERNS = [[null, 'Original'], ['none', 'Plain'], ['spots', 'Spots'], ['stripes', 'Stripes'], ['star', 'Stars'], ['bands', 'Bands']];
  // The whole catalogue: [id, name, price in pearls].
  // Swapped 2026-12-06: shark hood for the flower, diving helmet for the pearl tiara and propeller cap for the coral antlers (owners keep theirs: see Pets), plus the new jelly cap.
  const ALL_HATS = [['bow', 'Bow', 20], ['shark', 'Shark hood', 30], ['cap', 'Cap', 30], ['party', 'Party hat', 30], ['tophat', 'Top hat', 50],
    ['beanie', 'Beanie', 24], ['pirate', 'Pirate hat', 40], ['chef', 'Chef hat', 30], ['headphones', 'Headphones', 40], ['sailor', 'Sailor cap', 24],
    ['wizard', 'Wizard hat', 50], ['cowboy', 'Cowboy hat', 36], ['viking', 'Viking helmet', 44], ['straw', 'Straw hat', 24],
    ['starfish', 'Starfish clip', 24], ['shell', 'Shell crown', 36], ['diver', 'Diving helmet', 44], ['propeller', 'Propeller cap', 30], ['jellycap', 'Jelly cap', 36],
    ['captain', 'Captain hat', 40], ['bucket', 'Bucket hat', 24], ['crab', 'Crab buddy', 44], ['catears', 'Cat ears', 30]];
  const ALL_EYES = [['round', 'Glasses', 30], ['shades', 'Shades', 40], ['star', 'Star shades', 50], ['heart', 'Heart shades', 36],
    ['monocle', 'Monocle', 40], ['patch', 'Eye patch', 24], ['goggles', 'Goggles', 36],
    ['snorkel', 'Snorkel mask', 40], ['3d', '3D glasses', 30], ['cateye', 'Cat-eye glasses', 36]];
  const KEYS = ['hat', 'eyes'];
  // What one pet is offered: `count` items picked by its id (always the same
  // for that pet, different from its neighbours), plus whatever it wears now.
  function offer(all, petId, count, stride, hop, worn) {
    const out = [];
    for (let j = 0; j < count; j++) out.push(all[(petId * stride + j * hop) % all.length]);
    const mine = worn && all.find((it) => it[0] === worn);
    if (mine && !out.includes(mine)) out.unshift(mine);
    return out;
  }
  const hatsFor = (id, worn) => [[null, 'No hat', 0]].concat(offer(ALL_HATS, id, 5, 5, [3, 5, 1][Math.floor(id / ALL_HATS.length)] || 3, worn)); // the changing step keeps all 30 selections different
  const eyesFor = (id, worn) => [[null, 'No eyewear', 0]].concat(offer(ALL_EYES, id, 3, 2, 3, worn));
  const listFor = (key) => (key === 'hat' ? hatsFor : eyesFor)(petId(), look()[key]);

  // Tile captions: a check for Wearing, a lock for Need N more, a pearl before a price.
  const svg = (d) => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const ICON = {
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    lock: svg('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  };
  const PEARL = '<i class="pearl-ico" aria-hidden="true"></i>';
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const st = () => Pets.state;
  // The pet being dressed: the one you swim with, or the one picked in the Pet Nursery (Dress up).
  let forId = null;
  const petId = () => (forId != null && st().owned[forId] ? forId : st().selected);
  const pet = () => st().owned[petId()];
  const look = () => pet().style || {};
  const owns = (item) => !!(st().items && st().items[item]);

  let tab = 'hat';    // the category shown: 'hat', 'eyes' or 'colour'
  let trying = {};    // key -> { key, item, name, price }: unowned items on trial
  let flash = null;   // what just happened ("Wizard hat bought"), shown under the pet until the next tap
  let wiggleAt = -1;
  const tried = () => KEYS.filter((k) => trying[k]).map((k) => trying[k]);
  const total = () => tried().reduce((n, t) => n + t.price, 0);
  const shown = () => { // the look on the big pet: what it wears, plus what it's trying on
    const s = Object.assign({}, look());
    for (const k of KEYS) if (trying[k]) s[k] = trying[k].item;
    return s;
  };
  // "Top hat", "Cap and glasses"
  const names = (list) => list.map((t, i) => (i ? t.name.toLowerCase() : t.name)).join(' and ');
  const nameOf = (key, item) => { const it = listFor(key).find((x) => x[0] === item); return it ? it[1] : item; };

  function wear(key, value) {
    const p = pet(), style = Object.assign({}, p.style);
    if (value === null) delete style[key]; else style[key] = value;
    p.style = style;
    Pets.touch();
  }
  function change(key, value) { flash = null; wear(key, value); render(); }

  // A tap on a hat or eyewear tile.
  function tap(key, item, name, price) {
    flash = null;
    if (!item) { delete trying[key]; wear(key, null); }
    else if (owns(item)) { delete trying[key]; wear(key, item); wiggleAt = performance.now(); } // owned: on straight away
    else if (trying[key] && trying[key].item === item) delete trying[key]; // a second tap stops trying it
    else { trying[key] = { key, item, name, price }; wiggleAt = performance.now(); }
    render();
  }
  function remove() { trying = {}; flash = null; render(); }

  function buy() {
    const list = tried();
    if (!list.length) return;
    const s = st(), cost = total();
    if (cost > s.pearls) { flash = 'Play games to earn more pearls'; renderStatus(); return; }
    s.items = s.items || {};
    s.pearls -= cost;
    for (const t of list) { s.items[t.item] = 1; wear(t.key, t.item); }
    burst(); // before the bar hides
    trying = {};
    flash = names(list) + ' bought';
    render();
  }

  // ---------- pearl balance: counts down when something is bought ----------
  let showing = null, countRaf = 0;
  function setCount(target, instant) {
    const el = $('map-pearls'); // the one pearl pill, in the app's header
    cancelAnimationFrame(countRaf);
    if (instant || showing === null || target >= showing) { showing = target; el.textContent = target.toLocaleString('en-US'); return; }
    const from = showing, t0 = performance.now(), dur = Math.min(900, 300 + (from - target) * 20);
    $('app-pearls').classList.remove('drop'); void $('app-pearls').offsetWidth; $('app-pearls').classList.add('drop');
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      showing = Math.round(from + (target - from) * (1 - Math.pow(1 - k, 2)));
      el.textContent = showing.toLocaleString('en-US');
      if (k < 1) countRaf = requestAnimationFrame(step);
    };
    countRaf = requestAnimationFrame(step);
  }

  // ---------- item-only thumbnails ----------
  const thumbs = new Map();
  function cropDrawn(c, S) {
    const d = c.getContext('2d').getImageData(0, 0, S, S).data;
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (d[(y * S + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return x1 < 0 ? null : { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  function thumb(key, item) { // the item drawn large on its own, and the box around what was drawn
    const id = key + ':' + item;
    if (thumbs.has(id)) return thumbs.get(id);
    const S = 200, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.setTransform(5, 0, 0, 5, S / 2, S / 2);
    if (key === 'hat') C.hat(g, item, 0, 0, 1, 0); else C.eyewear(g, item, [0, 0, 7, 1, false, 3.4], { bare: true });
    const out = { c, box: cropDrawn(c, S) };
    thumbs.set(id, out);
    return out;
  }
  function drawThumb(cv, key, item) {
    const css = 64, dpr = Math.min(window.devicePixelRatio || 1, 3), px = Math.round(css * dpr);
    cv.width = cv.height = px;
    const g = cv.getContext('2d');
    if (!item) { // "No hat" / "No eyewear": a circle with a slash
      g.strokeStyle = '#8a84a8'; g.lineWidth = 3.2 * dpr; g.lineCap = 'round';
      const r = px * 0.26;
      g.beginPath(); g.arc(px / 2, px / 2, r, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(px / 2 - r * 0.7, px / 2 + r * 0.7); g.lineTo(px / 2 + r * 0.7, px / 2 - r * 0.7); g.stroke();
      return;
    }
    const { c, box } = thumb(key, item);
    if (!box) return;
    const room = px * 0.8, sc = Math.min(room / box.w, room / box.h);
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, box.x0, box.y0, box.w, box.h, (px - box.w * sc) / 2, (px - box.h * sc) / 2, box.w * sc, box.h * sc);
  }

  // ---------- the big preview: one fit per pet and stage, roomy enough for its tallest hat ----------
  const fits = new Map();
  let fitScratch = null;
  function previewFit(cp, base) {
    const id = cp.sp.id + ':' + cp.stage + ':' + JSON.stringify(base);
    if (fits.has(id)) return fits.get(id);
    const S = 256, K = S / 140;
    if (!fitScratch) { fitScratch = document.createElement('canvas'); fitScratch.width = fitScratch.height = S; }
    const g = fitScratch.getContext('2d', { willReadFrequently: true });
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const looks = [{}].concat(ALL_HATS.map((h) => ({ hat: h[0] })), ALL_EYES.map((e) => ({ eyes: e[0], hat: 'wizard' })));
    for (const extra of looks) { // every hat and eyewear, so the pet never jumps in size while trying things on
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S);
      g.setTransform(K, 0, 0, K, S / 2, S / 2);
      C.draw(g, cp.sp, cp.stage, 0, { style: Object.assign({}, base, extra) });
      const b = cropDrawn(fitScratch, S);
      if (!b) continue;
      x0 = Math.min(x0, b.x0); y0 = Math.min(y0, b.y0); x1 = Math.max(x1, b.x0 + b.w); y1 = Math.max(y1, b.y0 + b.h);
    }
    const out = x1 < 0 ? { cx: 0, cy: 0, w: 92, h: 92 }
      : { cx: ((x0 + x1) / 2 - S / 2) / K, cy: ((y0 + y1) / 2 - S / 2) / K, w: (x1 - x0) / K, h: (y1 - y0) / K };
    fits.set(id, out);
    return out;
  }

  // ---------- rendering ----------
  function button(cls, label, on, click) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls + (on ? ' on' : '');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (label) b.textContent = label;
    b.addEventListener('click', click);
    return b;
  }

  function shopRow(box, key) {
    const worn = look()[key] || null, onPet = shown()[key] || null, pearls = st().pearls;
    box.textContent = '';
    for (const [item, name, price] of listFor(key)) {
      const isTrying = !!(item && trying[key] && trying[key].item === item);
      const owned = item && owns(item), poor = item && !owned && price > pearls;
      const b = button('tile', '', onPet === item, () => tap(key, item, name, price));
      if (poor) b.classList.add('poor');
      const cv = document.createElement('canvas'), label = document.createElement('span'), note = document.createElement('span');
      label.className = 'name'; label.textContent = name;
      note.className = 'note';
      let said = '';
      if (worn === item) { note.classList.add('wearing'); note.innerHTML = ICON.check + 'Wearing'; said = 'wearing'; }
      else if (isTrying) { note.classList.add('trying'); note.textContent = 'Trying'; said = 'trying, ' + price + ' pearls'; }
      else if (!item) { /* nothing to say */ }
      else if (owned) { note.textContent = 'Owned'; said = 'owned'; }
      else if (poor) { note.innerHTML = ICON.lock + 'Need ' + (price - pearls) + ' more'; said = price + ' pearls, need ' + (price - pearls) + ' more'; }
      else { note.classList.add('price'); note.innerHTML = PEARL + price; said = price + ' pearls'; }
      b.append(cv, label, note);
      b.setAttribute('aria-label', name + (said ? ', ' + said : ''));
      box.append(b);
      drawThumb(cv, key, item);
    }
  }

  // The one status line, under the pet's name.
  function renderStatus() {
    const list = tried(), cur = look();
    let text;
    if (flash) text = flash;
    else if (list.length > 1) text = 'Trying on ' + list.length + ' items';
    else if (list.length) text = 'Trying on the ' + list[0].name.toLowerCase();
    else {
      const on = KEYS.filter((k) => cur[k]).map((k) => ({ name: nameOf(k, cur[k]) }));
      text = on.length ? 'Wearing the ' + names(on).toLowerCase() : 'Tap an item to try it on';
    }
    $('style-msg').textContent = text;
  }

  // The bar at the bottom: only while something is being tried.
  function renderBar() {
    const s = st(), list = tried(), cost = total(), buyBtn = $('style-buy');
    $('style-bar').classList.toggle('hidden', !list.length);
    if (!list.length) return;
    const short = cost - s.pearls;
    buyBtn.classList.toggle('short', short > 0);
    if (short > 0) {
      buyBtn.textContent = 'Need ' + plural(short, 'more pearl');
      $('style-left').textContent = '';
    } else {
      buyBtn.innerHTML = 'Buy for ' + PEARL + cost;
      buyBtn.setAttribute('aria-label', 'Buy for ' + plural(cost, 'pearl'));
      $('style-left').textContent = plural(s.pearls - cost, 'pearl') + ' left after';
    }
    if (short > 0) buyBtn.removeAttribute('aria-label');
  }

  function renderTabs(flat) {
    if (flat && tab === 'colour') tab = 'hat';
    $('style-seg-colour').classList.toggle('hidden', flat); // a pet drawn in the flat style keeps its own colours
    for (const b of document.querySelectorAll('#style-seg button')) b.setAttribute('aria-selected', b.dataset.tab === tab ? 'true' : 'false');
    $('style-hats').classList.toggle('hidden', tab !== 'hat');
    $('style-eyes').classList.toggle('hidden', tab !== 'eyes');
    $('style-colour').classList.toggle('hidden', tab !== 'colour');
  }

  function render() {
    const s = st(), cp = Pets.currentOf(petId()), cur = look();
    $('style-name').textContent = C.form(cp.sp, cp.stage).name;
    setCount(s.pearls);
    renderTabs(!!cp.sp.flat);

    const hues = $('style-hues');
    hues.textContent = '';
    const orig = button('swatch', 'Own', typeof cur.hue !== 'number', () => change('hue', null));
    orig.style.background = 'hsl(' + C.form(cp.sp, cp.stage).h1 + ',70%,45%)';
    orig.setAttribute('aria-label', 'Original colour');
    hues.append(orig);
    for (const h of HUES) {
      const b = button('swatch', '', cur.hue === h, () => change('hue', h));
      b.style.background = 'linear-gradient(hsl(' + h + ',78%,72%), hsl(' + h + ',65%,52%))';
      b.setAttribute('aria-label', 'Colour ' + (HUES.indexOf(h) + 1));
      hues.append(b);
    }

    const pats = $('style-patterns');
    pats.textContent = '';
    for (const [id, name] of PATTERNS) pats.append(button('chip', name, (cur.pattern || null) === id, () => change('pattern', id)));

    shopRow($('style-hats'), 'hat');
    shopRow($('style-eyes'), 'eyes');
    renderStatus();
    renderBar();
    renderArrows();
  }

  const PREVIEW = 140; // the canvas in the tank's bubble
  let raf = 0;
  function animate(now) {
    const cp = Pets.currentOf(petId()), worn = shown(), cv = $('style-big');
    const base = {}; if (typeof worn.hue === 'number') base.hue = worn.hue; if (worn.pattern) base.pattern = worn.pattern;
    const fit = previewFit(cp, base);
    const css = PREVIEW, dpr = Math.min(window.devicePixelRatio || 1, 3), px = Math.round(css * dpr);
    if (cv.width !== px) cv.width = cv.height = px;
    // The box that holds the pet with its tallest hat sits in the middle, its corners inside the circle with room to spare.
    const z = Math.min(3, (css * 0.9) / Math.hypot(fit.w, fit.h)) * dpr;
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px);
    const w = (now - wiggleAt) / 1000;
    const tilt = wiggleAt >= 0 && w < 0.45 && !still() ? Math.sin(w * 28) * 0.1 * (1 - w / 0.45) : 0; // a short wiggle when something goes on
    g.setTransform(z, 0, 0, z, px / 2, px / 2);
    g.rotate(tilt);
    g.translate(-fit.cx, -fit.cy);
    C.draw(g, cp.sp, cp.stage, now / 1000, { style: worn });
    raf = requestAnimationFrame(animate);
  }

  // A brief pearl burst from the Buy button.
  function burst() {
    if (still()) return;
    const fx = $('style-fx'), panel = $('style-panel').getBoundingClientRect(), b = $('style-buy').getBoundingClientRect();
    if (!b.width) return;
    const x = b.left + b.width / 2 - panel.left, y = b.top + b.height / 2 - panel.top;
    for (let i = 0; i < 12; i++) {
      const p = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, d = 50 + Math.random() * 70;
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      fx.append(p);
      setTimeout(() => p.remove(), 700);
    }
  }

  // The Shop tab's dot: an item you don't own costs more than the pearls you had at
  // your last visit but no more than you have now.
  const SEEN = 'jd_shop_seen';
  function seenPearls() { try { return parseInt(localStorage.getItem(SEEN) || '0', 10) || 0; } catch (e) { return 0; } }
  function markSeen() { try { localStorage.setItem(SEEN, String(st().pearls)); } catch (e) {} }
  function newlyAffordable() {
    const was = seenPearls(), now = st().pearls;
    return ALL_HATS.concat(ALL_EYES).some(([id, , price]) => !owns(id) && price > was && price <= now);
  }
  function open(id) {
    markSeen();
    // The Shop tab keeps its category between visits; id: dress that pet (else the last one dressed).
    if (id != null) forId = id;
    trying = {}; flash = null; // start with nothing on trial
    showing = null;
    document.body.classList.add('style-open');
    render();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
  }
  function close() {
    markSeen();
    document.body.classList.remove('style-open');
    trying = {}; flash = null; // leaving takes off anything not bought
    cancelAnimationFrame(raf);
    if (window.ReefMap) window.ReefMap.render();
    if (window.Pets && Pets.refresh) Pets.refresh(); // the nursery under it shows the new look
  }
  // The arrows beside the tank: dress your other pets without leaving the shop.
  function cycle(d) {
    const ids = C.SPECIES.filter((sp) => st().owned[sp.id]).map((sp) => sp.id);
    if (ids.length < 2) return;
    forId = ids[(ids.indexOf(petId()) + d + ids.length) % ids.length];
    trying = {}; flash = null; showing = null;
    render();
  }
  function renderArrows() {
    const many = Object.keys(st().owned).length > 1;
    $('style-prev').classList.toggle('hidden', !many); $('style-next').classList.toggle('hidden', !many);
  }
  $('style-prev').addEventListener('click', () => cycle(-1));
  $('style-next').addEventListener('click', () => cycle(1));
  $('style-buy').addEventListener('click', buy);
  $('style-cancel').addEventListener('click', remove);
  for (const b of document.querySelectorAll('#style-seg button')) b.addEventListener('click', () => { tab = b.dataset.tab; renderTabs(!!Pets.currentOf(petId()).sp.flat); });
  $('style').addEventListener('pointerdown', (e) => e.stopPropagation());

  window.StyleShop = { open, close, newlyAffordable };
})();
