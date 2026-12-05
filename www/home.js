/* Jelly Drift — the opening screen: the front door the intro video fades into.
 *
 * Your pet bobbing over the logo, one big Play button, then rows for
 * Multiplayer, the Nursery and the Style Shop, and a card for the place you
 * last swam. It sits over the reef map (which is already open underneath), so
 * every button just closes it and hands over to the map or a tab. The home
 * button on the map brings it back. A brand-new player, who is hatching their
 * first egg, skips it.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const C = window.Creatures, Pets = window.Pets;
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const TROPHY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4.5a5 5 0 0 1-10 0zM7 6H4.5a3 3 0 0 0 3.2 4M17 6h2.5a3 3 0 0 1-3.2 4M12 13.5V17m-3.5 3.5h7a1.5 1.5 0 0 0-1.5-3.5h-4a1.5 1.5 0 0 0-1.5 3.5z" fill="#f2b233" stroke="#d99a1e" stroke-width="1.2" stroke-linejoin="round"/></svg>';

  const lastSpot = () => {
    const M = window.ReefMap, mode = window.Game.mode;
    return M.spots.find((s) => s.go === mode && s.go !== 'soon') || M.spots[0];
  };

  function render() {
    const P = Pets, pet = P.current(), pearls = P.state.pearls;
    $('home-pearls').textContent = Number(pearls).toLocaleString('en-US');
    $('home-nick').textContent = window.Game.nickname || 'You';
    $('home-with').textContent = 'With ' + P.nameOf(P.selected);
    C.renderTo($('home-pet-mini'), pet.sp, pet.stage, { size: 40, style: pet.style, zoom: C.fitZoom(pet.sp, pet.stage, { style: pet.style, fill: 0.7 }) });
    const owned = Object.keys(P.state.owned).length;
    $('home-nursery-sub').textContent = owned + ' of ' + C.SPECIES.length + ' pets found';
    const dot = window.StyleShop && window.StyleShop.newlyAffordable && window.StyleShop.newlyAffordable();
    $('home-shop-dot').classList.toggle('hidden', !dot);
    // the place you last swam, with what you did there
    const spot = lastSpot(), cap = window.ReefMap.captions()[spot.go] || '';
    const art = $('home-spot-art');
    art.style.setProperty('--face', spot.face);
    art.innerHTML = '<svg viewBox="-50 -54 100 100">' + spot.art + '</svg>';
    $('home-spot-name').textContent = spot.name;
    $('home-spot-best').innerHTML = (/Best|win/.test(cap) ? TROPHY : '') + '<span></span>';
    $('home-spot-best').lastChild.textContent = cap.split(' · ').slice(1).join(' · ') || cap;
    $('home-spot').setAttribute('aria-label', 'Swim again at ' + spot.name + (cap ? ', ' + cap : ''));
  }

  let raf = 0, zoomKey = '', zoom = 1;
  // the two reef friends drifting over the reef: a clownfish swimming along and a little jelly
  const friends = [['.f1', 'clownfish'], ['.f2', 'jelly']].map(([q, ty]) => [document.querySelector('#home-floor ' + q), C.SPECIES.find((s) => s.type === ty)]);
  function animate(now) {
    const pet = Pets.current();
    const key = pet.sp.id + ':' + pet.stage + ':' + JSON.stringify(pet.style || {});
    if (key !== zoomKey) { zoomKey = key; zoom = C.fitZoom(pet.sp, pet.stage, { style: pet.style, fill: 0.8 }); }
    C.renderTo($('home-pet'), pet.sp, pet.stage, { size: 120, t: now / 1000, style: pet.style, zoom });
    friends.forEach(([cv, sp], i) => { if (sp) C.renderTo(cv, sp, 1, { size: 44, t: now / 1000 + i * 1.7, zoom: C.fitZoom(sp, 1, { fill: 0.85 }) }); });
    raf = requestAnimationFrame(animate);
  }

  function open() {
    render();
    document.body.classList.add('home-open');
    $('home-box').scrollTop = 0;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
  }
  function close() {
    document.body.classList.remove('home-open');
    cancelAnimationFrame(raf);
  }
  // leave for a tab of the map (Map, Nursery, Shop, Profile)
  function go(tab) { close(); window.ReefMap.show(tab); }
  // pick a place on the map; tapping the place already picked starts the swim
  function pick(go) { const b = document.querySelector('#map .spot[data-go="' + go + '"]'); if (b && window.ReefMap.selected !== go) b.click(); }

  $('home-play').addEventListener('click', () => go('map'));
  $('home-multi').addEventListener('click', () => { go('map'); pick('duel'); });
  $('home-nursery').addEventListener('click', () => go('nursery'));
  $('home-shop').addEventListener('click', () => go('shop'));
  $('home-me').addEventListener('click', () => go('profile'));
  $('home-spot').addEventListener('click', () => { const s = lastSpot(); go('map'); pick(s.go); $('map-go').click(); });
  $('home').addEventListener('pointerdown', (e) => e.stopPropagation()); // taps here never reach the game

  // Rising bubbles, like the map's.
  const deco = $('home-deco');
  for (let k = 0; k < 10; k++) {
    const s = document.createElement('span'), size = 5 + ((k * 7) % 9);
    s.className = 'bub';
    s.style.cssText = 'left:' + ((k * 41 + 7) % 100) + '%;width:' + size + 'px;height:' + size + 'px;' +
      'animation-duration:' + (9 + (k * 5) % 8) + 's;animation-delay:-' + ((k * 3.3) % 12).toFixed(1) + 's';
    deco.append(s);
  }
  if (reduce()) deco.textContent = '';

  window.Home = { open, close, render };
  // On launch, under the intro video; not over a first egg that is waiting to hatch.
  if (!document.body.classList.contains('egg-open')) open();
})();
