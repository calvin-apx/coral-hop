/* Jelly Drift — the intro: "Jelly Drift" over the reef, every launch.
 *
 * It is the start screen itself (#home in index.html) before its buttons fade in, so the
 * reef stays put and the pet and title just move: nothing is swapped at the handover.
 * The first frame (the water, the reef and the title) is plain HTML and CSS, set up by the
 * two small scripts in index.html, so it shows before any file has loaded.
 *
 * - A returning player: their companion, dressed, swims in from the left and settles over the
 *   title. After 1.7 s, or once the game is ready if that takes longer, the pet and title slide
 *   up to their start-screen spot while the title shrinks, then the buttons fade in. No tap
 *   needed; a tap skips straight to the start screen.
 * - A new player: the egg drifts down under the title, "Tap to start" fades in, a tap shows
 *   one line and "Hatch the egg", which opens the hatch (Pets.hatchFirst) and then the
 *   start screen.
 * - Reduce Motion: nothing swims, drifts or slides; the settled scene, then a cross-fade.
 *
 * It runs right after pets.js (the pets can be drawn from then on), while the rest loads.
 */
(() => {
  'use strict';
  const d = document.documentElement, I = window.__intro || { t0: performance.now() };
  if (!d.classList.contains('intro')) return;
  const C = window.Creatures, P = window.Pets;
  const $ = (id) => document.getElementById(id);
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const MIN = 1700, SWIM = 1100, SLIDE = 700;
  const after = (ms, fn) => setTimeout(fn, Math.max(0, ms));
  const since = () => performance.now() - I.t0;

  // The save decides, not the guess made before it loaded (an old save can go back to the egg).
  const isNew = !!P.needsFirstEgg;
  if (d.classList.contains('intro-new') !== isNew) {
    d.classList.toggle('intro-new', isNew); d.classList.toggle('intro-back', !isNew); d.classList.toggle('intro-off', !isNew);
    I.place();
  }
  addEventListener('resize', () => I.place && I.place());

  // One soft bubble as the pet or egg arrives. The game has sound (game.js) but no sound
  // setting; 'ambient' keeps it quiet when the phone is on silent, and browsers allow no
  // sound before the first tap, so on a cold start it is often silent.
  function bubble() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const sess = navigator.audioSession, was = sess && sess.type;
      if (sess) sess.type = 'ambient';
      const a = new AC();
      const end = () => { a.close().catch(() => {}); if (sess && was) sess.type = was; };
      if (a.state !== 'running') { end(); return; }
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
      o.type = 'sine';
      o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(940, t + 0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.18);
      setTimeout(end, 400);
    } catch (e) {}
  }

  // The game is ready once every script has run and the start screen is there.
  let ready = false;
  const whenReady = (fn) => {
    const check = () => { if (window.Home && document.readyState !== 'loading') { ready = true; fn(); } };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check, { once: true }); else check();
  };

  function clear() { d.classList.remove('intro', 'intro-at', 'intro-off', 'intro-back', 'intro-new', 'intro-ask', 'intro-slide', 'intro-fade'); }

  if (!isNew) {
    // ---------- a returning player ----------
    // Draw the companion (hat and eyewear too) until the start screen's own loop takes over.
    const cv = $('home-pet');
    let zoom = 0;
    const draw = (now) => {
      if (window.Home || !d.classList.contains('intro')) return;
      const pet = P.current();
      if (!zoom) zoom = C.fitZoom(pet.sp, pet.stage, { style: pet.style, fill: 0.8 });
      C.renderTo(cv, pet.sp, pet.stage, { size: 150, t: now / 1000, style: pet.style, zoom });
      requestAnimationFrame(draw);
    };
    draw(performance.now());
    let done = false;
    // the slide up, the title shrinking with it, then the buttons fade in
    const finish = (skip) => {
      if (done) return;
      done = true;
      if (skip) { clear(); return; } // straight to the start screen; the buttons still fade in
      if (reduce) { // a cross-fade: the pair fades out, and back in at its start-screen spot
        d.classList.add('intro-fade');
        after(250, clear);
        return;
      }
      d.classList.add('intro-slide'); d.classList.remove('intro-at');
      after(SLIDE, clear);
    };
    // swim in a frame after the pet is first drawn
    let settled = 0; // time since launch when the pet has settled
    const swum = new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => {
      d.classList.remove('intro-off');
      settled = since() + (reduce ? 0 : SWIM);
      after(reduce ? 0 : SWIM * 0.75, bubble);
      res();
    })));
    document.addEventListener('pointerdown', () => { I.tapped = true; if (ready) finish(true); }, true);
    whenReady(() => {
      if (I.tapped) return finish(true);
      // 1.7 s from launch or once the pet has settled, whichever is later (now, if loading took longer)
      swum.then(() => after(Math.max(MIN, settled) - since(), () => finish(false)));
    });
  } else {
    // ---------- a new player: the egg, one tap, then the hatch ----------
    after((reduce ? 0 : 1200) - since(), bubble); // as the egg settles
    const ask = () => { if (!d.classList.contains('intro-ask')) d.classList.add('intro-ask'); };
    if (I.tapped) ask();
    document.addEventListener('pointerdown', (e) => {
      if (!d.classList.contains('intro-new') || e.target.closest('#intro-hatch')) return;
      ask();
    }, true);
    $('intro-hatch').addEventListener('click', () => {
      whenReady(() => {
        P.hatchFirst();         // the egg screen opens and cracks; "Let's swim" then opens the start screen
        clear();
        window.Home.close();
      });
    });
  }
})();
