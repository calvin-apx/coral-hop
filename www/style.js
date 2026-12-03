/* Jelly Drift — the Style Shop: players design the pet they swim with.
 *
 * Colour and pattern are free. Hats and eyewear cost pearls once, then belong
 * to the player. Every pet is offered its own selection from the catalogue
 * (5 hats and 3 eyewear), so the shop looks different for each pet; an item
 * the player owns can be worn by any pet whose selection includes it. A pet's
 * look is saved with it (owned[id].style) and is purely cosmetic.
 */
(() => {
  'use strict';
  const C = window.Creatures, Pets = window.Pets;
  const $ = (id) => document.getElementById(id);

  const HUES = [0, 28, 50, 90, 140, 175, 200, 230, 265, 300, 330];
  const PATTERNS = [[null, 'Original'], ['none', 'Plain'], ['spots', 'Spots'], ['stripes', 'Stripes'], ['star', 'Stars'], ['bands', 'Bands']];
  // The whole catalogue: [id, name, price in pearls].
  const ALL_HATS = [['bow', 'Bow', 10], ['flower', 'Flower', 10], ['cap', 'Cap', 15], ['party', 'Party hat', 15], ['tophat', 'Top hat', 25],
    ['beanie', 'Beanie', 12], ['pirate', 'Pirate hat', 20], ['chef', 'Chef hat', 15], ['headphones', 'Headphones', 20], ['sailor', 'Sailor cap', 12],
    ['wizard', 'Wizard hat', 25], ['cowboy', 'Cowboy hat', 18], ['viking', 'Viking helmet', 22], ['straw', 'Straw hat', 12]];
  const ALL_EYES = [['round', 'Glasses', 15], ['shades', 'Shades', 20], ['star', 'Star shades', 25], ['heart', 'Heart shades', 18],
    ['monocle', 'Monocle', 20], ['patch', 'Eye patch', 12], ['goggles', 'Goggles', 18]];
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
  const eyesFor = (id, worn) => [[null, 'None', 0]].concat(offer(ALL_EYES, id, 3, 2, 3, worn));

  const st = () => Pets.state;
  const pet = () => st().owned[st().selected];
  const look = () => pet().style || {};
  function msg(text) { $('style-msg').textContent = text || ''; }

  function change(key, value) {
    const p = pet(), style = Object.assign({}, p.style);
    if (value === null) delete style[key]; else style[key] = value;
    p.style = style;
    Pets.touch();
    render();
  }

  function wear(key, item, name, price) {
    const s = st();
    s.items = s.items || {};
    if (item && !s.items[item]) {
      if (s.pearls < price) { msg('You need ' + (price - s.pearls) + ' more pearl' + (price - s.pearls === 1 ? '' : 's') + ' for the ' + name.toLowerCase() + '.'); return; }
      s.pearls -= price; s.items[item] = 1;
      msg(name + ' is yours to keep!');
    } else msg('');
    change(key, item);
  }

  function button(cls, label, on, click) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls + (on ? ' on' : '');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (label) b.textContent = label;
    b.addEventListener('click', click);
    return b;
  }

  function shopRow(box, list, key) {
    const cur = look()[key] || null, cp = Pets.current(), items = st().items || {};
    box.textContent = '';
    // one zoom for the whole row, measured without hat or eyewear, so every tile shows the pet at the same size
    const base = Object.assign({}, look()); delete base.hat; delete base.eyes;
    const tileZoom = C.fitZoom(cp.sp, cp.stage, { style: base, fill: 0.6 });
    for (const [item, name, price] of list) {
      const b = button('tile', '', cur === item, () => wear(key, item, name, price));
      const cv = document.createElement('canvas'), label = document.createElement('span'), cost = document.createElement('small');
      label.textContent = name;
      cost.textContent = !item ? ' ' : items[item] ? 'Owned' : price + ' pearls';
      b.append(cv, label, cost);
      b.setAttribute('aria-label', name + (item && !items[item] ? ', ' + price + ' pearls' : ''));
      box.append(b);
      const preview = Object.assign({}, look());
      if (item) preview[key] = item; else delete preview[key];
      C.renderTo(cv, cp.sp, cp.stage, { size: 54, style: preview, zoom: tileZoom });
    }
  }

  function render() {
    const s = st(), cp = Pets.current(), cur = look();
    $('style-name').textContent = C.form(cp.sp, cp.stage).name;
    $('style-count').textContent = s.pearls + (s.pearls === 1 ? ' pearl' : ' pearls') + ' · every pet has its own selection';
    // A pet drawn in the flat style keeps its own colours, so it is only offered hats and eyewear.
    for (const id of ['style-h-colour', 'style-hues', 'style-h-pattern', 'style-patterns']) $(id).classList.toggle('hidden', !!cp.sp.flat);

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

    shopRow($('style-hats'), hatsFor(s.selected, cur.hat), 'hat');
    shopRow($('style-eyes'), eyesFor(s.selected, cur.eyes), 'eyes');
  }

  let raf = 0;
  function animate(now) {
    const cp = Pets.current();
    C.renderTo($('style-big'), cp.sp, cp.stage, { size: 132, t: now / 1000, style: cp.style, zoom: C.fitZoom(cp.sp, cp.stage, { style: cp.style, fill: 0.58 }) });
    raf = requestAnimationFrame(animate);
  }
  function open() {
    msg('');
    document.body.classList.add('style-open');
    render();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
  }
  function close() {
    document.body.classList.remove('style-open');
    cancelAnimationFrame(raf);
    if (window.ReefMap) window.ReefMap.render();
  }

  $('style-close').addEventListener('click', close);
  $('style').addEventListener('pointerdown', (e) => e.stopPropagation());

  window.StyleShop = { open, close };
})();
