/* Jelly Drift — pet collection, eggs and evolution.
 *
 * - A new player hatches a first egg and gets one of the pets at random.
 *   Pearls collected in runs are banked and spent on more mystery eggs, each
 *   hatching a pet you don't own yet.
 * - A pet evolves by "passing" runs: reach the target score with it a set
 *   number of times. Targets rise with each form and never run out.
 * - Forms you haven't reached are only ever shown as silhouettes.
 */
(() => {
  'use strict';
  const C = window.Creatures;
  const $ = (id) => document.getElementById(id);
  const KEY = 'jd_pets';
  // Raise this number to send every player back to the first egg, once. Their
  // pets are cleared; pearls and bought Style Shop items are kept, and the old
  // save is left on the device under KEY + '_before_reset'.
  const SAVE_GEN = 2;
  // Which list of pet ids a save uses. 2: the list after the old glossy pets were
  // removed (2026-12-03). A save without it is moved over once by moveToNewIds().
  const IDS = 2;
  // Eggs get dearer with every pet you already own: 20, 30, 40 ... 300 for the last one.
  // One-time rewards for obstacles passed in a single swim. Each pays once per
  // player, ever: reaching 50 again (or 90, short of 100) pays nothing.
  const MILESTONES = [[10, 2], [25, 3], [50, 5], [100, 10], [150, 15], [200, 20], [250, 25], [300, 30]];
  function milestone(n) {
    const m = MILESTONES.find(([at]) => at === n);
    s.milestones = s.milestones || {};
    if (!m || s.milestones[n]) return 0;
    s.milestones[n] = 1; s.pearls += m[1];
    save(); renderButton();
    return m[1];
  }
  const nextMilestone = () => MILESTONES.find(([at]) => !(s.milestones || {})[at]) || null;

  function eggCost() { return 20 + 10 * (Object.keys(s.owned).length - 1); }

  // What it takes to evolve *from* a given form (0-based) to the next. A staged
  // pet has three steps and then is done (null): its top form (Royal, Crown) is the goal.
  const STAGE_NAMES = ['Baby', 'Juvenile', 'Adult'];
  const stageName = (sp, st) => (st >= sp.stages - 1 ? sp.top : STAGE_NAMES[st]);
  const STAGED_RULES = [{ score: 10, runs: 4 }, { score: 20, runs: 8 }, { score: 30, runs: 12 }];
  function rule(stage, sp) {
    if (sp && sp.stages) return stage < sp.stages - 1 ? STAGED_RULES[stage] : null;
    return { score: Math.min(10 + stage * 5, 40), runs: Math.min(3 + stage, 10) };
  }

  let s, needsFirstEgg = false;
  function fresh() { return { selected: 0, pearls: 0, owned: { 0: { stage: 0, passes: 0 } }, gen: SAVE_GEN, ids: IDS }; }

  // Moves a save from the old ids to the new list. Pets still in the game keep
  // their stage and progress. Each removed pet becomes a new pet the player
  // doesn't own yet, at the same stage (capped at the top stage): first the one
  // picked for it in Creatures.RETIRED, else a random one. If the player already
  // owns every pet, they get pearls instead. The old save is kept on the device.
  function moveToNewIds(old, raw) {
    try { localStorage.setItem(KEY + '_before_new_ids', raw); } catch (e) {}
    const idOf = {}; C.SPECIES.forEach((sp) => { idOf[sp.type] = sp.id; });
    const owned = {}, removed = [];
    let selected = null, refund = 0;
    for (const [oldId, pet] of Object.entries(old.owned)) {
      const type = C.OLD_TYPES[oldId];
      if (type && idOf[type] != null) {
        const id = idOf[type], top = C.SPECIES[id].stages - 1;
        owned[id] = pet.stage > top ? Object.assign({}, pet, { stage: top, passes: 0 }) : pet;
        if (+oldId === old.selected) selected = id;
      }
      else removed.push([+oldId, type, pet]);
    }
    for (const [oldId, type, pet] of removed) {
      let id = idOf[C.RETIRED[type]];
      if (id == null || owned[id]) {
        const free = C.SPECIES.filter((sp) => !owned[sp.id]);
        id = free.length ? free[Math.floor(Math.random() * free.length)].id : null;
      }
      if (id == null) { refund += 100 * ((pet.stage || 0) + 1); continue; }
      const sp = C.SPECIES[id];
      owned[id] = { stage: Math.min(pet.stage || 0, sp.stages - 1), passes: 0 };
      if (pet.style) owned[id].style = pet.style;
      if (oldId === old.selected) selected = id;
    }
    const ids = Object.keys(owned).map(Number);
    if (!ids.length) return null; // nothing left to keep: start from the egg
    const out = Object.assign({}, old, { owned, ids: IDS, pearls: (old.pearls || 0) + refund });
    out.selected = selected != null && owned[selected] ? selected : ids[0];
    return out;
  }
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); s = JSON.parse(raw || 'null'); } catch (e) { s = null; }
    if (s && s.owned && (s.gen || 1) < SAVE_GEN) { // an older save: back to the egg
      try { localStorage.setItem(KEY + '_before_reset', raw); } catch (e) {}
      const kept = fresh();
      kept.pearls = s.pearls || 0;
      if (s.items) kept.items = s.items;
      if (s.milestones) kept.milestones = s.milestones;
      s = kept; needsFirstEgg = true;
      return;
    }
    if (s && s.owned && (s.ids || 1) < IDS) {
      const moved = moveToNewIds(s, raw);
      if (moved) { s = moved; save(); }
      else { const kept = fresh(); kept.pearls = s.pearls || 0; if (s.items) kept.items = s.items; if (s.milestones) kept.milestones = s.milestones; s = kept; needsFirstEgg = true; return; }
    }
    // No save yet: a stand-in is used until the player hatches their first egg.
    if (!s || !s.owned || !s.owned[s.selected]) { s = fresh(); needsFirstEgg = true; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  const species = (id) => C.SPECIES[id];
  const nameOf = (id, stage) => C.form(species(id), stage).name;
  function current() { const pet = s.owned[s.selected]; return { sp: species(s.selected), stage: pet.stage, style: pet.style || null }; }
  function progress(id) {
    const pet = s.owned[id], r = rule(pet.stage, species(id));
    return r ? { score: r.score, runs: r.runs, passes: pet.passes } : null; // null: fully evolved
  }
  function progressText(id) {
    const p = progress(id);
    return p ? `Next form: score ${p.score}+ · ${p.passes}/${p.runs} runs` : `${species(id).top || 'Royal'} · fully evolved`;
  }

  /** Called by the game when a run ends. */
  function recordRun(score, pearls) {
    s.pearls += pearls;
    const id = s.selected, pet = s.owned[id], r = rule(pet.stage, species(id));
    let evolved = null;
    const passed = !!r && score >= r.score;
    if (passed) {
      pet.passes++;
      if (pet.passes >= r.runs) {
        pet.stage++; pet.passes = 0;
        // Let the new form show its own colours and markings: a colour or
        // pattern picked in the Style Shop would otherwise hide the evolution.
        // Hats and eyewear stay on.
        if (pet.style) { delete pet.style.hue; delete pet.style.pattern; }
        evolved = { id, from: pet.stage - 1, to: pet.stage };
      }
    }
    save(); renderButton();
    return { evolved, passed, text: progressText(id) };
  }

  function unowned() { return C.SPECIES.filter((sp) => !s.owned[sp.id]).map((sp) => sp.id); }
  function hatch() {
    const pool = unowned();
    if (s.pearls < eggCost() || !pool.length) return null;
    const id = pool[Math.floor(Math.random() * pool.length)];
    s.pearls -= eggCost();
    s.owned[id] = { stage: 0, passes: 0 };
    save();
    return id;
  }

  // ---------- collection screen ----------
  let viewing = 0, raf = 0;
  let peek = null; // a past form tapped in the evolution line, shown big (null: the current form)
  let clueId = null; // a locked pet whose mystery clue is showing (null: show the About card instead)

  function renderButton() {
    $('pets-label').textContent = s.pearls;
    $('pets-btn').setAttribute('aria-label', `${s.pearls} pearl${s.pearls === 1 ? '' : 's'} · open the Pet Nursery`);
  }

  function renderGrid() {
    const grid = $('pets-grid');
    grid.textContent = '';
    // the pets you own come first, then the ones still to discover
    const order = C.SPECIES.filter((sp) => s.owned[sp.id]).concat(C.SPECIES.filter((sp) => !s.owned[sp.id]));
    for (const sp of order) {
      const pet = s.owned[sp.id];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile' + (pet ? '' : ' locked') + (sp.id === s.selected ? ' selected' : '') + (sp.id === (clueId === null ? viewing : clueId) ? ' viewing' : '');
      const cv = document.createElement('canvas');
      b.append(cv);
      if (pet) { // an undiscovered pet is just its silhouette, no label
        const label = document.createElement('span');
        label.textContent = nameOf(sp.id, pet.stage);
        b.append(label);
      } else {
        const q = document.createElement('i');
        q.className = 'q'; q.textContent = '?'; q.setAttribute('aria-hidden', 'true');
        b.append(q);
      }
      b.setAttribute('aria-label', pet ? nameOf(sp.id, pet.stage) : 'Mystery pet, tap for a clue');
      b.addEventListener('click', () => {
        msg('');
        if (!s.owned[sp.id]) { // locked: show its mystery clue, right above the grid
          clueId = sp.id; render();
          $('pet-clue').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          return;
        }
        viewing = sp.id; peek = null; clueId = null; render();
      });
      grid.append(b);
      C.renderTo(cv, sp, pet ? pet.stage : 0, { size: 64, fit: true, pad: pet ? 0.06 : 0.12, silhouette: !pet, mark: false, style: pet && pet.style });
    }
  }

  function renderDetail() {
    const pet = s.owned[viewing], sp = species(viewing), shown = peek === null ? pet.stage : peek;
    $('pet-name').textContent = nameOf(viewing, shown);
    $('pet-stage').textContent = (sp.stages ? stageName(sp, Math.min(shown, sp.stages - 1)) : `Form ${shown + 1}`) + ` · ${sp.label}`;
    const p = progress(viewing);
    $('pet-progress').textContent = p ? `Next form: score ${p.score}+ in a run` : `Fully evolved. This is its ${sp.top} form.`;
    $('pet-bar-fill').style.width = (p ? Math.round((p.passes / p.runs) * 100) : 100) + '%';
    $('pet-bar-text').textContent = p ? `${p.passes} / ${p.runs} runs` : sp.top;

    // The line so far, then the unknown that comes next.
    const line = $('pet-line');
    line.textContent = '';
    const first = Math.max(0, pet.stage - 3);
    const last = sp.stages ? Math.min(pet.stage + 1, sp.stages - 1) : pet.stage + 1; // nothing comes after the top stage
    for (let st = first; st <= last; st++) {
      const unknown = st > pet.stage;
      // a form you have reached is a button: tap it to see it big (tap again, or the current form, to go back)
      const slot = document.createElement(unknown ? 'div' : 'button');
      slot.className = 'slot' + (st === pet.stage ? ' now' : '') + (peek === st && st !== pet.stage ? ' peek' : '');
      if (!unknown) {
        slot.type = 'button';
        slot.setAttribute('aria-pressed', String(st === (peek === null ? pet.stage : peek)));
        slot.addEventListener('click', () => { peek = (st === pet.stage || peek === st) ? null : st; renderDetail(); });
      }
      const cv = document.createElement('canvas');
      const label = document.createElement('span');
      label.textContent = unknown ? '' : nameOf(viewing, st);
      if (unknown) slot.setAttribute('aria-label', 'Next form: still a mystery');
      slot.append(cv, label);
      line.append(slot);
      const look = st === pet.stage ? pet.style : null;
      C.renderTo(cv, sp, st, { size: 52, silhouette: unknown, style: look, zoom: C.fitZoom(sp, st, { style: look, fill: 0.8 }) }); // the current form wears its Style Shop look
      if (st <= pet.stage && st < last) { const arrow = document.createElement('i'); arrow.textContent = '›'; line.append(arrow); }
    }
    line.scrollLeft = line.scrollWidth;

    // the pet you already swim with gets a status label, not a disabled button
    const use = $('pet-use'), mine = viewing === s.selected;
    use.classList.toggle('hidden', mine);
    $('pet-status').classList.toggle('hidden', !mine);
    use.textContent = 'Swim with ' + nameOf(viewing, pet.stage);

    const left = unowned().length, egg = $('pet-hatch');
    // with every pet found, a status label replaces the egg button (not a disabled button)
    egg.classList.toggle('hidden', !left);
    $('pets-done').classList.toggle('hidden', !!left);
    egg.disabled = !left || s.pearls < eggCost();
    egg.textContent = s.pearls < eggCost() ? `Collect ${eggCost()} pearls to hatch an egg` : `Hatch a mystery egg · ${eggCost()} pearls`;
    $('pets-count').textContent = `${C.SPECIES.length - left} / ${C.SPECIES.length} discovered · ${s.pearls} pearls`;

    // About the pet you're looking at; or, after tapping a locked one, its mystery clue.
    const all = window.PetInfo || {}, info = all[sp.type], clue = clueId !== null && all[species(clueId).type];
    $('pet-about').classList.toggle('hidden', !info || !!clue);
    $('pet-clue').classList.toggle('hidden', !clue);
    if (clue) $('pet-clue-text').textContent = '"' + clue.clue + '"';
    if (info) {
      $('pet-about-title').textContent = 'About the ' + sp.label.toLowerCase();
      $('pet-home').textContent = info.home;
      $('pet-food').textContent = info.food;
      const ul = $('pet-facts');
      ul.textContent = '';
      for (const fact of info.facts) { const li = document.createElement('li'); li.textContent = fact; ul.append(li); }
    }
  }

  function render() { renderGrid(); renderDetail(); renderButton(); }
  function msg(text) { $('pets-msg').textContent = text || ''; }

  function animate(now) {
    const pet = s.owned[viewing];
    const st = peek === null ? pet.stage : peek; // a past form is shown plain, without its Style Shop look
    const sp = species(viewing), look = st === pet.stage ? pet.style : null;
    C.renderTo($('pet-big'), sp, st, { size: 132, t: now / 1000, style: look, zoom: C.fitZoom(sp, st, { style: look, fill: 0.58 }) });
    raf = requestAnimationFrame(animate);
  }

  function open() {
    viewing = s.selected; peek = null; clueId = null; msg('');
    document.body.classList.add('pets-open');
    render();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
  }
  function close() {
    document.body.classList.remove('pets-open');
    cancelAnimationFrame(raf);
  }

  // ---------- evolution reveal ----------
  let evoRaf = 0;
  // Rings and bubbles behind the pet come from a video (www/video/evolve.mp4, made in animations/);
  // its burst is at 1.9 s, the same moment the new form is shown. Without video the pet animates alone.
  function playEvoVideo() {
    const v = $('evo-video'), stage = $('evo-stage');
    const off = () => { v.pause(); v.classList.add('hidden'); stage.classList.remove('playing'); };
    off();
    if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !v.canPlayType('video/mp4')) return;
    v.onerror = off;
    v.currentTime = 0;
    v.classList.remove('hidden'); stage.classList.add('playing'); // the reveal waits on the video from now on
    const p = v.play();
    if (p && p.catch) p.catch(off);
  }
  function showEvolution(ev) {
    const sp = species(ev.id), cv = $('evo-canvas');
    const oldName = nameOf(ev.id, ev.from), newName = nameOf(ev.id, ev.to);
    const start = performance.now();
    $('evo-title').textContent = `What? ${oldName} is changing…`;
    $('evo-sub').textContent = '';
    $('evo-ok').classList.add('hidden');
    cv.classList.remove('revealed'); cv.classList.add('charging');
    document.body.classList.add('evo-open');
    playEvoVideo();
    let revealed = false;
    const tick = (now) => {
      const el = now - start;
      const vid = $('evo-stage').classList.contains('playing') ? $('evo-video') : null;
      if (!revealed && (vid ? vid.currentTime >= 1.9 || vid.ended || el > 4000 : el > 1900)) {
        revealed = true;
        cv.classList.remove('charging'); cv.classList.add('revealed');
        $('evo-title').textContent = `${oldName} evolved into ${newName}!`;
        $('evo-sub').textContent = !sp.stages ? `Form ${ev.to + 1} · what comes next is still a mystery`
          : ev.to >= sp.stages - 1 ? `${sp.top} · its final form` : `${stageName(sp, ev.to)} · it has more growing to do`;
        $('evo-ok').classList.remove('hidden');
      }
      const est = revealed ? ev.to : ev.from, elook = s.owned[ev.id].style;
      C.renderTo(cv, sp, est, { size: 180, t: now / 1000, style: elook, zoom: C.fitZoom(sp, est, { style: elook, fill: 0.56 }) });
      evoRaf = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(evoRaf); evoRaf = requestAnimationFrame(tick);
  }
  function closeEvolution() {
    cancelAnimationFrame(evoRaf);
    $('evo-video').pause();
    document.body.classList.remove('evo-open');
  }

  // ---------- a new player's first egg ----------
  let eggRaf = 0;
  // The egg plays as a video (www/video, made in animations/) when it can: a rocking loop,
  // then the hatch clip, whose shell bursts at EGG_BURST seconds; the pet is drawn on top
  // from then on. If video is off (reduced motion) or fails, the CSS egg is used instead.
  const EGG_BURST = 43 / 30;
  let eggVideo = false;
  function eggFallback() {
    if (!eggVideo) return;
    eggVideo = false;
    $('egg-idle').pause(); $('egg-burst').pause();
    $('egg-stage').classList.add('hidden'); $('egg-stage').classList.remove('playing');
    $('egg-shell').classList.remove('hidden');
  }
  function startEggVideo() {
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const idle = $('egg-idle');
    if (reduce || !idle.canPlayType('video/mp4')) return;
    eggVideo = true;
    $('egg-shell').classList.add('hidden');
    $('egg-stage').classList.remove('hidden'); $('egg-stage').classList.add('playing');
    idle.addEventListener('error', eggFallback);
    $('egg-burst').addEventListener('error', eggFallback);
    idle.src = 'video/egg-idle.mp4';
    $('egg-burst').src = 'video/egg-hatch.mp4';
    const p = idle.play();
    if (p && p.catch) p.catch(eggFallback); // e.g. autoplay blocked in Low Power Mode
  }
  // calls reveal() when the hatch clip reaches the burst; any failure reveals straight away
  function playEggHatch(reveal) {
    const idle = $('egg-idle'), burst = $('egg-burst');
    let done = false;
    const go = () => { if (!done) { done = true; reveal(); } };
    const fail = () => { if (done) return; eggFallback(); setTimeout(go, 1100); };
    burst.addEventListener('error', fail, { once: true });
    burst.currentTime = 0;
    const p = burst.play();
    const shown = () => { burst.classList.remove('hidden'); idle.classList.add('hidden'); idle.pause(); };
    if (p && p.then) p.then(shown, fail); else shown();
    const watch = () => {
      if (done || !eggVideo) return;
      if (burst.currentTime >= EGG_BURST || burst.ended) return go();
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
    setTimeout(go, 4000); // never leave the player waiting on a stuck video
  }

  $('egg-hatch').addEventListener('click', () => {
    const btn = $('egg-hatch'), shell = $('egg-shell');
    btn.disabled = true;
    shell.classList.add('cracking');
    $('egg-title').textContent = 'It\'s hatching…';
    $('egg-sub').textContent = '';
    const reveal = () => {
      const id = Math.floor(Math.random() * C.SPECIES.length);
      const kept = s; // pearls and bought items survive a reset
      s = { selected: id, pearls: kept.pearls || 0, owned: { [id]: { stage: 0, passes: 0 } }, gen: SAVE_GEN, ids: IDS };
      if (kept.items) s.items = kept.items;
      if (kept.milestones) s.milestones = kept.milestones;
      needsFirstEgg = false;
      save(); renderButton();
      if (window.ReefMap) window.ReefMap.render();
      const cv = $('egg-canvas');
      shell.classList.add('hidden'); $('egg-stage').classList.remove('hidden');
      cv.classList.remove('hidden'); cv.classList.add('pop');
      btn.classList.add('hidden'); $('egg-ok').classList.remove('hidden');
      $('egg-title').textContent = 'It\'s ' + nameOf(id, 0) + '!';
      const label = species(id).label.toLowerCase(), info = (window.PetInfo || {})[species(id).type];
      $('egg-sub').textContent = (/^[aeiou]/.test(label) ? 'An ' : 'A ') + label + ' · your very first pet.' + (info ? ' Fun fact: ' + info.facts[0] : ' Swim well together and it will evolve.');
      const tick = (now) => { C.renderTo(cv, species(id), 0, { size: 180, t: now / 1000, zoom: C.fitZoom(species(id), 0, { fill: 0.56 }) }); eggRaf = requestAnimationFrame(tick); };
      eggRaf = requestAnimationFrame(tick);
    };
    if (eggVideo) playEggHatch(reveal); else setTimeout(reveal, 1100);
  });
  $('egg-ok').addEventListener('click', () => {
    cancelAnimationFrame(eggRaf);
    $('egg-idle').pause(); $('egg-burst').pause();
    document.body.classList.remove('egg-open');
  });
  $('egg').addEventListener('pointerdown', (e) => e.stopPropagation());

  // ---------- wire up ----------
  load();
  renderButton();
  $('evo-video').src = 'video/evolve.mp4'; // small; loaded early so the evolution starts on time
  if (needsFirstEgg) { document.body.classList.add('egg-open'); startEggVideo(); }
  $('pets-btn').addEventListener('click', open);
  $('pets-close').addEventListener('click', close);
  $('pet-use').addEventListener('click', () => { s.selected = viewing; save(); render(); });
  $('pet-hatch').addEventListener('click', () => {
    const id = hatch();
    if (id === null) return;
    viewing = id; peek = null; clueId = null;
    render();
    msg(`The egg hatched… it's ${nameOf(id, 0)}!`);
    $('pets-panel').scrollTop = 0;
  });
  $('evo-ok').addEventListener('click', closeEvolution);
  for (const id of ['pets', 'evo']) $(id).addEventListener('pointerdown', (e) => e.stopPropagation());

  window.Pets = {
    current, recordRun, showEvolution, rule, open, close, milestone, nextMilestone, MILESTONES,
    addPearls(n) { s.pearls += n; save(); renderButton(); },
    touch() { save(); renderButton(); }, // after the Style Shop changes the save
    get state() { return s; },
    get isBusy() { return /\b(pets|evo|egg)-open\b/.test(document.body.className); },
  };
})();
