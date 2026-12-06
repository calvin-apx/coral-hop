/* Jelly Drift — the opening screen: the front door the intro (intro.js) turns into.
 *
 * Your pet bobbing over the logo, one big Play button that starts a solo swim at
 * Sunny Reef (your best there shown under it), then rows for Multiplayer (Duel
 * Rock and The Abyss), the Nursery and the Style Shop. It sits over the reef map (which is already open underneath), so
 * every button just closes it and hands over to the map or a tab. The home
 * button on the map brings it back. A brand-new player comes here once their
 * first egg has hatched. The reef at the bottom, the bubbles and the water are
 * in index.html, the same ones behind the intro.
 */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const C = window.Creatures, Pets = window.Pets;

  // Play is the solo swim; the places you swim with others are behind Multiplayer
  const soloSpot = () => window.ReefMap.spots.find((s) => s.go === 'solo') || window.ReefMap.spots[0];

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
    // Play starts a solo swim: the place, with your best there
    const spot = soloSpot(), cap = window.ReefMap.captions()[spot.go] || '';
    const did = cap.split(' · ').slice(1).join(' · ');
    $('home-play-sub').textContent = spot.name + (did ? ' · ' + did : '');
    $('home-play').setAttribute('aria-label', 'Play at ' + spot.name + (did ? ', ' + did : ''));
  }

  let raf = 0, zoomKey = '', zoom = 1;
  function animate(now) {
    const pet = Pets.current();
    const key = pet.sp.id + ':' + pet.stage + ':' + JSON.stringify(pet.style || {});
    if (key !== zoomKey) { zoomKey = key; zoom = C.fitZoom(pet.sp, pet.stage, { style: pet.style, fill: 0.8 }); }
    // drawn at the intro's 150pt, shown at 120: sharp while the intro scales it up
    C.renderTo($('home-pet'), pet.sp, pet.stage, { size: 150, t: now / 1000, style: pet.style, zoom });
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

  // Play: straight to the start of a solo swim (the other places are behind Multiplayer and on the Map tab)
  $('home-play').addEventListener('click', () => { go('map'); pick(soloSpot().go); $('map-go').click(); });
  $('home-multi').addEventListener('click', () => { go('map'); pick('duel'); });
  $('home-nursery').addEventListener('click', () => go('nursery'));
  $('home-shop').addEventListener('click', () => go('shop'));
  $('home-me').addEventListener('click', () => go('profile'));
  $('home').addEventListener('pointerdown', (e) => e.stopPropagation()); // taps here never reach the game


  window.Home = { open, close, render };
  // On launch: the intro is this screen, before its buttons fade in.
  open();
})();
