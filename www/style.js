/* Jelly Drift — the Style Shop: players design the pet they swim with.
 *
 * Colour and pattern are free. Hats and eyewear cost pearls once, then belong
 * to the player and can be worn by any pet. A pet's look is saved with it
 * (owned[id].style) and is purely cosmetic.
 */
(() => {
  'use strict';
  const C = window.Creatures, Pets = window.Pets;
  const $ = (id) => document.getElementById(id);

  const HUES = [0, 28, 50, 90, 140, 175, 200, 230, 265, 300, 330];
  const PATTERNS = [[null, 'Original'], ['none', 'Plain'], ['spots', 'Spots'], ['stripes', 'Stripes'], ['star', 'Stars'], ['bands', 'Bands']];
  const HATS = [[null, 'No hat', 0], ['bow', 'Bow', 10], ['flower', 'Flower', 10], ['cap', 'Cap', 15], ['party', 'Party hat', 15], ['tophat', 'Top hat', 25]];
  const EYES = [[null, 'None', 0], ['round', 'Glasses', 15], ['shades', 'Shades', 20], ['star', 'Star shades', 25]];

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
      msg(name + ' is yours! Any of your pets can wear it.');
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
      C.renderTo(cv, cp.sp, cp.stage, { size: 54, style: preview });
    }
  }

  function render() {
    const s = st(), cp = Pets.current(), cur = look();
    $('style-name').textContent = C.form(cp.sp, cp.stage).name;
    $('style-count').textContent = s.pearls + (s.pearls === 1 ? ' pearl' : ' pearls') + ' · colours and patterns are free';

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

    shopRow($('style-hats'), HATS, 'hat');
    shopRow($('style-eyes'), EYES, 'eyes');
  }

  let raf = 0;
  function animate(now) {
    const cp = Pets.current();
    C.renderTo($('style-big'), cp.sp, cp.stage, { size: 132, t: now / 1000, style: cp.style });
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
