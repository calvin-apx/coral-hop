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
  // Eggs get dearer with every pet you already own (see eggCost below).
  // Coral rewards, paid in every swim (solo or fight): each REWARD_EVERY coral passed
  // pays 4 + n / REWARD_EVERY pearls (50: 5, 100: 6, 150: 7 ... with no end), and
  // nothing below 50. A swim reaching 100 earns 5 + 6. Kept small on purpose: extras
  // stay within ~15 pearls a day so collecting all pets takes about 6 months.
  const REWARD_EVERY = 50;
  const rewardAt = (n) => (n >= REWARD_EVERY && n % REWARD_EVERY === 0 ? 4 + n / REWARD_EVERY : 0);
  function milestone(n) {
    const got = rewardAt(n);
    if (got) { s.pearls += got; save(); renderButton(); }
    return got;
  }
  /** The next coral reward after passing `passed` coral in this swim: [coral, pearls]. */
  const nextMilestone = (passed = 0) => {
    const at = (Math.floor(passed / REWARD_EVERY) + 1) * REWARD_EVERY;
    return [at, rewardAt(at)];
  };

  // Egg prices climb faster as the collection grows, so collecting all 30 pets takes
  // about 6 months of ~20 minutes a day (pet #2 costs 20, #11 167, #30 849).
  function eggCost() { const n = Object.keys(s.owned).length - 1; return 20 + 10 * n + Math.round(0.7 * n * n); }

  // What it takes to evolve *from* a given form (0-based) to the next. A staged
  // pet has three steps and then is done (null): its top form (Royal, Crown) is the goal.
  const STAGE_NAMES = ['Baby', 'Juvenile', 'Adult'];
  const stageName = (sp, st) => (st >= sp.stages - 1 ? sp.top : STAGE_NAMES[st]);
  // Runs that must reach the score (not in a row) for each step: Baby, Kid, Grown-up.
  // The owner found 4/8/10 runs too easy; these make a pet grow over about as long
  // as it takes to save for the next egg (balance-judge-report.md, third addendum).
  const STAGED_RULES = [{ score: 8, runs: 15 }, { score: 15, runs: 25 }, { score: 20, runs: 35 }]; // score = coral passed
  // Growing takes two steps: finish the runs (the pet is then "ready"), then pay
  // pearls in the Nursery to evolve. The price rises with each form.
  const EVO_COST = [15, 30, 50];
  function evolveCost(id) {
    const sp = species(id), st = s.owned[id].stage;
    return sp.stages ? EVO_COST[Math.min(st, EVO_COST.length - 1)] : Math.min(15 + 10 * st, 80);
  }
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
  function currentOf(id) { const pet = s.owned[id]; return { sp: species(id), stage: pet.stage, style: pet.style || null }; }
  function current() { return currentOf(s.selected); }
  function progress(id) {
    const pet = s.owned[id], r = rule(pet.stage, species(id));
    // null: fully evolved. ready: the runs are done and it waits for pearls.
    return r ? { score: r.score, runs: r.runs, passes: Math.min(pet.passes, r.runs), ready: pet.passes >= r.runs, cost: evolveCost(id) } : null;
  }
  // The growth line, in the Nursery's words ("Tuft growth: 3 of 4"). The result
  // card and the Nursery both read progress(), so they always agree.
  function progressText(id) {
    const p = progress(id);
    if (!p) return `Fully grown · ${species(id).top || 'Royal'} form`;
    const name = nameOf(id, s.owned[id].stage);
    if (p.ready) return `${name} is ready to evolve · ${p.cost} pearls`;
    return `${name} growth: ${p.passes} of ${p.runs}`;
  }

  // The daily goal: one a day from this fixed list, picked by the local date, so
  // everyone gets the same goal all day. Any swim counts (solo or fight), by coral
  // passed. It pays DAILY_REWARD pearls once, and starts over at local midnight.
  // 5 pearls: the size of the first coral reward, about a third of a day of fight bonuses.
  const DAILY_REWARD = 5;
  const DAILY_GOALS = [
    { text: 'Pass 15 coral in one swim', score: 15, runs: 1 },
    { text: 'Pass 10 coral in 3 swims', score: 10, runs: 3 },
    { text: 'Pass 25 coral in one swim', score: 25, runs: 1 },
    { text: 'Pass 15 coral in 2 swims', score: 15, runs: 2 },
    { text: 'Pass 30 coral in one swim', score: 30, runs: 1 },
  ];
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  /** Today's goal and how far along it is: { text, score, runs, best, passes, done, reward }. */
  function daily() {
    const d = new Date(), key = dayKey(d);
    if (!s.daily || s.daily.day !== key) s.daily = { day: key, best: 0, passes: 0, done: false };
    const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return Object.assign({ reward: DAILY_REWARD }, DAILY_GOALS[n % DAILY_GOALS.length], s.daily, { day: undefined });
  }
  function dailyRun(score) {
    const g = daily(), d = s.daily;
    d.best = Math.max(d.best, score);
    if (score >= g.score) d.passes = Math.min(g.runs, d.passes + 1);
    if (!d.done && d.passes >= g.runs) { d.done = true; s.pearls += DAILY_REWARD; return DAILY_REWARD; }
    return 0;
  }
  /** Pets whose swims are done and who wait to evolve: the companion first. */
  function readyPets() {
    const ids = Object.keys(s.owned).map(Number).filter((id) => { const p = progress(id); return p && p.ready; });
    return ids.sort((a, b) => (b === s.selected) - (a === s.selected));
  }

  /** Called by the game when a run ends. */
  function recordRun(score, pearls) {
    s.pearls += pearls;
    dailyRun(score);
    const id = s.selected, pet = s.owned[id], r = rule(pet.stage, species(id));
    let ready = false;
    const passed = !!r && score >= r.score && pet.passes < r.runs; // once ready, more runs don't count
    if (passed) {
      pet.passes++;
      ready = pet.passes >= r.runs; // it doesn't evolve yet: that costs pearls in the Nursery
    }
    save(); renderButton();
    // The Nursery opens on the pet that just swam, so its count is the one the result card showed.
    if (opened) { viewing = id; peek = null; }
    return { evolved: null, ready, passed, text: progressText(id) };
  }
  /** Pay pearls to evolve a pet whose runs are done. Shows the evolution; false if it can't. */
  function evolve(id) {
    const pet = s.owned[id], p = progress(id);
    if (!p || !p.ready || s.pearls < p.cost) return false;
    s.pearls -= p.cost;
    pet.stage++; pet.passes = 0;
    // Let the new form show its own colours and markings: a colour or
    // pattern picked in the Style Shop would otherwise hide the evolution.
    // Hats and eyewear stay on.
    if (pet.style) { delete pet.style.hue; delete pet.style.pattern; }
    save(); renderButton();
    if (window.ReefMap) window.ReefMap.render(); // the Nursery tab's dot clears once no pet waits to evolve
    showEvolution({ id, from: pet.stage - 1, to: pet.stage });
    return true;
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

  // ---------- the Pet Nursery: an iOS-style sheet with two tabs ----------
  // My pets: a strip of your pets, the one you're looking at, a card with its growth,
  // Dress up and About rows, and the mystery egg. Collection: all pets by family.
  let viewing = 0, raf = 0, tab = 'mine';
  let sub = null; // a detail view on top: 'grow' or 'about' (null: none)
  let peek = null; // a form tapped in the growth view, shown big (null: the current form)
  let hintId = null; // a locked pet tapped in the Collection
  let revealAt = 0; // after hatching, the new pet shows as a silhouette until this time
  let shownPearls = null, countRaf = 0;
  const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Stage names in the nursery, in words kids use; the top stage keeps its own title (Royal, Crown...).
  const KID_STAGES = ['Baby', 'Kid', 'Grown-up'];
  const kidStage = (sp, st) => (st >= sp.stages - 1 ? sp.top : KID_STAGES[st]);
  const FAMILIES = [
    ['Fish', ['clownfish', 'bluetang', 'gramma', 'firefish', 'banggai', 'goby', 'blenny', 'mandarin', 'yellowtang', 'chromis', 'pajama', 'tailspot', 'sixline', 'flasher', 'flame', 'beauty', 'foxface', 'lionfish', 'angel', 'seahorse', 'puffer', 'boxfish', 'idol', 'trigger']],
    ['Shrimp and crabs', ['cleaner', 'fireshrimp', 'peppermint', 'anemone', 'pistol', 'crab', 'coralband', 'bumblebee', 'squat', 'marble', 'camel', 'peacock']],
    ['Jellies', ['jelly', 'upsidedown', 'blubber', 'nettle', 'friedegg', 'lagoon', 'purplestripe', 'flowerhat', 'lionsmane', 'crystal', 'comb', 'boxjelly']],
  ];
  // "About the blue tang", but "About the Pacific sea nettle": place names keep their capital.
  const animalName = (sp) => (/^(Pacific|Banggai|Moorish)\b/.test(sp.label) ? sp.label : sp.label.charAt(0).toLowerCase() + sp.label.slice(1));
  const SHADE = '#9d94c4'; // undiscovered pets: a silhouette clearly darker than the white tile

  const fmt = (n) => Number(n).toLocaleString('en-US'); // 100,022
  function renderButton() {
    $('pets-label').textContent = fmt(s.pearls);
    $('pets-btn').setAttribute('aria-label', `${s.pearls} pearl${s.pearls === 1 ? '' : 's'} · open the Pet Nursery`);
  }
  // The balance in the header; it counts down after a hatch.
  function setPearls(animate) {
    const el = $('map-pearls'), to = s.pearls; // the one pearl pill, in the app's header
    cancelAnimationFrame(countRaf);
    if (!animate || shownPearls === null || reduceMotion()) { shownPearls = to; el.textContent = fmt(to); return; }
    const from = shownPearls, t0 = performance.now(), pill = $('app-pearls');
    pill.classList.remove('drop'); void pill.offsetWidth; pill.classList.add('drop');
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 650);
      el.textContent = fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) countRaf = requestAnimationFrame(step); else shownPearls = to;
    };
    countRaf = requestAnimationFrame(step);
  }

  function renderTabs() {
    for (const b of document.querySelectorAll('#pets-seg button')) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    $('tab-mine').classList.toggle('hidden', tab !== 'mine');
    $('tab-all').classList.toggle('hidden', tab !== 'all');
  }

  // smooth: glide to the pet (after a tap); otherwise jump there (when the sheet opens).
  function renderStrip(smooth) {
    const strip = $('pet-strip'), was = strip.scrollLeft;
    strip.textContent = '';
    // the companion first, then the rest in their usual order
    const list = C.SPECIES.filter((sp) => s.owned[sp.id]);
    list.sort((a, b) => (b.id === s.selected) - (a.id === s.selected));
    for (const sp of list) {
      const pet = s.owned[sp.id], mine = sp.id === s.selected;
      const b = document.createElement('button'), ring = document.createElement('span'), cv = document.createElement('canvas'), nm = document.createElement('span');
      b.type = 'button'; b.className = 'av' + (sp.id === viewing ? ' on' : '');
      b.setAttribute('aria-pressed', String(sp.id === viewing));
      b.setAttribute('aria-label', nameOf(sp.id, pet.stage) + (mine ? ', swimming with you' : ''));
      // the strip shows the pet's own name; the crown on the avatar shows its rank
      ring.className = 'ring'; nm.className = 'nm'; nm.textContent = C.shortName(sp, pet.stage);
      ring.append(cv);
      if (mine) { const dot = document.createElement('span'); dot.className = 'dot'; dot.setAttribute('role', 'img'); dot.setAttribute('aria-label', 'Swimming with you'); ring.append(dot); }
      b.append(ring, nm); strip.append(b);
      b.addEventListener('click', () => { viewing = sp.id; peek = null; msg(''); renderMine(true); $('pets-scroll').scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); }); // the strip sits under the tank: go up to see the pet
      C.renderTo(cv, sp, pet.stage, { size: 50, fit: true, pad: 0.12, mark: false, style: pet.style });
    }
    if (unowned().length) { // last: a new egg, which takes you to the egg card
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'av new';
      b.innerHTML = '<span class="ring"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></span></span><span class="nm">New egg</span>';
      b.addEventListener('click', () => $('egg-card').scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' }));
      strip.append(b);
    }
    strip.scrollLeft = was; // rebuilding the strip must not throw it back to the start
    centre(smooth);
  }
  function centre(smooth) {
    const strip = $('pet-strip'), on = strip.querySelector('.av.on');
    if (!on) return;
    const a = strip.getBoundingClientRect(), b = on.getBoundingClientRect();
    const left = strip.scrollLeft + (b.left + b.width / 2) - (a.left + a.width / 2);
    strip.scrollTo({ left: Math.max(0, left), behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' });
  }

  function renderHero() {
    const pet = s.owned[viewing], sp = species(viewing);
    $('pet-name').textContent = nameOf(viewing, pet.stage);
    $('pet-stage').textContent = kidStage(sp, pet.stage); // a tag beside the name
    $('pet-kind').textContent = sp.label;
    $('pets-own').textContent = Object.keys(s.owned).length + ' / ' + C.SPECIES.length;
    const info = (window.PetInfo || {})[sp.type];
    $('pet-fact').textContent = info && info.facts && info.facts[0] || '';
    const mine = viewing === s.selected;
    $('pet-use').classList.toggle('hidden', mine);
    $('pet-status').classList.toggle('hidden', !mine);
    const p = progress(viewing);
    // still growing: the rule, a bar and "N of M done"; fully grown: one row with a crown
    $('grow-on').classList.toggle('hidden', !p); $('grow-ico').classList.toggle('hidden', !p);
    $('grow-done').classList.toggle('hidden', !!p); $('grow-crown').classList.toggle('hidden', !!p);
    if (p) {
      $('pet-progress').textContent = p.ready ? 'Ready to evolve!' : `Complete ${p.runs} swims through ${p.score} corals to evolve`;
      $('pet-bar-fill').style.width = Math.round((p.passes / p.runs) * 100) + '%';
      $('pet-bar-text').textContent = p.ready ? `All ${p.runs} swims done · evolving costs ${p.cost} pearls` : `${p.passes} of ${p.runs} swims done`;
    } else $('grow-done').textContent = `Fully grown · ${sp.top} form`;
    // the Evolve button: only once the runs are done; greyed out until there are enough pearls
    const evo = $('pet-evolve'), short = p && p.ready ? p.cost - s.pearls : 0;
    evo.classList.toggle('hidden', !(p && p.ready));
    if (p && p.ready) {
      evo.classList.toggle('locked', short > 0);
      $('evo-price').textContent = p.cost;
      $('evo-label').textContent = short > 0 ? `Need ${short} more pearls to evolve` : 'Evolve';
      evo.setAttribute('aria-label', short > 0 ? `Evolve for ${p.cost} pearls. Need ${short} more` : `Evolve for ${p.cost} pearls`);
    }
    $('row-about').classList.toggle('hidden', !info);
    $('row-about-text').textContent = 'About the ' + animalName(sp);
  }

  function renderEgg() {
    const left = unowned().length, cost = eggCost(), short = cost - s.pearls, btn = $('pet-hatch');
    $('egg-card').classList.toggle('hidden', !left);
    $('done-card').classList.toggle('hidden', !!left);
    $('done-title').textContent = `All ${C.SPECIES.length} pets discovered`;
    $('egg-price').textContent = cost;
    btn.classList.toggle('locked', short > 0);
    btn.setAttribute('aria-label', short > 0 ? `Locked, ${cost} pearls. Need ${short} more` : `Hatch for ${cost} pearls`);
    $('egg-cap').textContent = short > 0 ? `Need ${short} more pearls` : 'Always a new friend';
  }

  function renderMine(smooth) { renderStrip(smooth); renderHero(); renderEgg(); if (sub) renderSub(); }

  function renderCollection() {
    const total = C.SPECIES.length, found = total - unowned().length;
    $('coll-head').textContent = `${found} of ${total} discovered`;
    const clue = hintId !== null && (window.PetInfo || {})[species(hintId).type];
    $('coll-hint').textContent = hintId === null ? '' : 'This one hatches from a mystery egg.' + (clue ? ' Clue: "' + clue.clue + '"' : '');
    const box = $('coll');
    box.textContent = '';
    const placed = new Set(), groups = FAMILIES.map(([name, types]) => [name, C.SPECIES.filter((sp) => types.includes(sp.type))]);
    groups.forEach(([, list]) => list.forEach((sp) => placed.add(sp.id)));
    const rest = C.SPECIES.filter((sp) => !placed.has(sp.id));
    if (rest.length) groups.push(['Other', rest]); // a pet added later without a family still shows
    for (const [name, list] of groups) {
      if (!list.length) continue;
      const head = document.createElement('div'); head.className = 'fam';
      head.innerHTML = '<h3></h3><span class="cap"></span>';
      head.firstChild.textContent = name;
      head.lastChild.textContent = `${list.filter((sp) => s.owned[sp.id]).length} of ${list.length}`;
      const grid = document.createElement('div'); grid.className = 'grid';
      box.append(head, grid);
      for (const sp of list) {
        const pet = s.owned[sp.id], b = document.createElement('button'), cv = document.createElement('canvas');
        b.type = 'button'; b.className = 'tile' + (hintId === sp.id ? ' on' : '');
        b.append(cv);
        if (pet) { const n = document.createElement('span'); n.textContent = nameOf(sp.id, pet.stage); b.append(n); }
        b.setAttribute('aria-label', pet ? nameOf(sp.id, pet.stage) : 'Mystery pet');
        b.addEventListener('click', () => {
          if (pet) { viewing = sp.id; peek = null; hintId = null; tab = 'mine'; msg(''); render(); $('pets-scroll').scrollTop = 0; return; }
          hintId = sp.id; renderCollection();
        });
        grid.append(b);
        C.renderTo(cv, sp, pet ? pet.stage : 0, { size: 58, fit: true, pad: pet ? 0.06 : 0.1, silhouette: !pet, shade: SHADE, mark: false, style: pet && pet.style });
      }
    }
  }

  // ---------- detail views: how it grows, and about the animal ----------
  function renderSub() {
    const pet = s.owned[viewing], sp = species(viewing);
    $('pet-sub').classList.toggle('hidden', !sub);
    if (!sub) return;
    $('sub-grow').classList.toggle('hidden', sub !== 'grow');
    $('sub-about').classList.toggle('hidden', sub !== 'about');
    if (sub === 'about') {
      const info = (window.PetInfo || {})[sp.type] || { home: '', food: '', facts: [] };
      $('sub-title').textContent = 'About the ' + animalName(sp);
      $('pet-home').textContent = info.home; $('pet-food').textContent = info.food;
      const ul = $('pet-facts'); ul.textContent = '';
      for (const fact of info.facts) { const li = document.createElement('li'); li.textContent = fact; ul.append(li); }
      return;
    }
    $('sub-title').textContent = 'How it grows';
    const shown = peek === null ? pet.stage : peek, p = progress(viewing);
    $('grow-name').textContent = nameOf(viewing, shown) + ' · ' + kidStage(sp, shown);
    $('grow-rule').textContent = !p ? `Fully grown. This is its ${sp.top} form.`
      : p.ready ? `All ${p.runs} swims done. Evolve it for ${p.cost} pearls.`
      : `Complete ${p.runs} swims through ${p.score} corals, then evolve it for ${p.cost} pearls. ${p.passes} of ${p.runs} swims done.`;
    const line = $('pet-line');
    line.textContent = '';
    const last = sp.stages ? sp.stages - 1 : pet.stage + 1;
    for (let st = 0; st <= last; st++) {
      const unknown = st > pet.stage;
      const slot = document.createElement(unknown ? 'div' : 'button'), cv = document.createElement('canvas'), label = document.createElement('span');
      slot.className = 'slot' + (st === pet.stage ? ' now' : '') + (peek === st && st !== pet.stage ? ' peek' : '');
      label.textContent = unknown ? '?' : kidStage(sp, st);
      if (unknown) slot.setAttribute('aria-label', 'A form still to come');
      else {
        slot.type = 'button';
        slot.setAttribute('aria-pressed', String(st === shown));
        slot.setAttribute('aria-label', nameOf(viewing, st) + ', ' + kidStage(sp, st));
        slot.addEventListener('click', () => { peek = (st === pet.stage || peek === st) ? null : st; renderSub(); });
      }
      slot.append(cv, label); line.append(slot);
      const look = st === pet.stage ? pet.style : null;
      C.renderTo(cv, sp, st, { size: 60, silhouette: unknown, style: look, zoom: C.fitZoom(sp, st, { style: look, fill: 0.78 }) });
      if (st < last) { const arrow = document.createElement('i'); arrow.textContent = '›'; arrow.setAttribute('aria-hidden', 'true'); line.append(arrow); }
    }
  }
  function openSub(which) { sub = which; peek = null; renderSub(); }
  function closeSub() { sub = null; peek = null; renderSub(); }

  function render() { renderTabs(); renderMine(); renderCollection(); renderButton(); setPearls(false); }
  function msg(text) { $('pets-msg').textContent = text || ''; }

  function animate(now) {
    const pet = s.owned[viewing], sp = species(viewing), t = now / 1000;
    if (now < revealAt) C.renderTo($('pet-big'), sp, pet.stage, { size: 140, t, silhouette: true, shade: SHADE, mark: false, zoom: C.fitZoom(sp, pet.stage, { fill: 0.62 }) });
    else C.renderTo($('pet-big'), sp, pet.stage, { size: 140, t, style: pet.style, zoom: C.fitZoom(sp, pet.stage, { style: pet.style, fill: 0.62 }) });
    if (sub === 'grow') {
      const st = peek === null ? pet.stage : peek, look = st === pet.stage ? pet.style : null; // a past form is shown plain
      C.renderTo($('grow-big'), sp, st, { size: 100, t, style: look, zoom: C.fitZoom(sp, st, { style: look, fill: 0.6 }) });
    }
    raf = requestAnimationFrame(animate);
  }

  // The Nursery tab. It keeps its state (pet, My pets or Collection, a detail
  // page) between visits; id: open on that pet's page instead.
  let opened = false;
  function open(id) {
    if (!opened || (id != null && s.owned[id])) {
      viewing = id != null && s.owned[id] ? id : s.selected; peek = null; hintId = null; sub = null; tab = 'mine'; msg('');
      opened = true;
    }
    if (!s.owned[viewing]) viewing = s.selected;
    revealAt = 0;
    document.body.classList.add('pets-open');
    render(); renderSub();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(animate);
  }
  function close() {
    document.body.classList.remove('pets-open');
    cancelAnimationFrame(raf);
  }
  // Hatch from the egg card. The pet is hatched (and saved) on the tap, so it is never lost;
  // then the same full-screen egg as a new player's first one cracks open to show who it is.
  let eggNew = null; // the pet bought from the egg card, waiting on the egg screen (null: a first egg)
  function hatchFromCard() {
    const short = eggCost() - s.pearls;
    if (short > 0) { msg('Play games to earn more pearls'); return; }
    const id = hatch();
    if (id === null) return;
    setPearls(true); renderButton(); msg('');
    eggNew = id;
    resetEgg('A mystery egg!', 'Who is inside?', 'Say hello');
    document.body.classList.add('egg-open');
    startEggVideo();
    setTimeout(() => $('egg-hatch').click(), reduceMotion() ? 0 : 700); // a moment of rocking, then it cracks
  }
  // After the egg screen closes: the Nursery shows the new pet, which pops in.
  function showNewPet(id) {
    const slow = !reduceMotion();
    viewing = id; peek = null; tab = 'mine'; closeSub();
    renderTabs(); renderMine(); renderCollection();
    $('pets-scroll').scrollTo({ top: 0, behavior: 'auto' });
    const big = $('pet-big');
    if (slow) { big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); }
    const label = animalName(species(id));
    msg(`You hatched ${nameOf(id, 0)}, ${/^[aeiou]/.test(label) ? 'an' : 'a'} ${label}`);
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
    if (!idle.getAttribute('src')) { // loaded once; later eggs reuse it
      idle.addEventListener('error', eggFallback);
      $('egg-burst').addEventListener('error', eggFallback);
      idle.src = 'video/egg-idle.mp4';
      $('egg-burst').src = 'video/egg-hatch.mp4';
    }
    idle.currentTime = 0;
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

  // Put the egg screen back to a whole egg, for a pet bought from the egg card.
  function resetEgg(title, sub, okText) {
    cancelAnimationFrame(eggRaf);
    const shell = $('egg-shell'), cv = $('egg-canvas');
    shell.classList.remove('cracking', 'hidden');
    $('egg-burst').classList.add('hidden'); $('egg-idle').classList.remove('hidden');
    cv.classList.add('hidden'); cv.classList.remove('pop');
    $('egg-hatch').disabled = false; $('egg-hatch').classList.add('hidden'); // it cracks by itself
    $('egg-ok').classList.add('hidden'); $('egg-ok').textContent = okText;
    $('egg-title').textContent = title; $('egg-sub').textContent = sub;
  }

  $('egg-hatch').addEventListener('click', () => {
    const btn = $('egg-hatch'), shell = $('egg-shell');
    btn.disabled = true;
    shell.classList.add('cracking');
    $('egg-title').textContent = 'It\'s hatching…';
    $('egg-sub').textContent = '';
    const bought = eggNew; // a pet already bought from the egg card, or null for a first egg
    const reveal = () => {
      let id = bought;
      if (id === null) {
        id = Math.floor(Math.random() * C.SPECIES.length);
        const kept = s; // pearls and bought items survive a reset
        s = { selected: id, pearls: kept.pearls || 0, owned: { [id]: { stage: 0, passes: 0 } }, gen: SAVE_GEN, ids: IDS };
        if (kept.items) s.items = kept.items;
        if (kept.milestones) s.milestones = kept.milestones;
        needsFirstEgg = false;
        save(); renderButton();
      }
      if (window.ReefMap) window.ReefMap.render();
      const cv = $('egg-canvas');
      shell.classList.add('hidden'); $('egg-stage').classList.remove('hidden');
      cv.classList.remove('hidden'); cv.classList.add('pop');
      btn.classList.add('hidden'); $('egg-ok').classList.remove('hidden');
      $('egg-title').textContent = 'It\'s ' + nameOf(id, 0) + '!';
      const label = species(id).label.toLowerCase(), info = (window.PetInfo || {})[species(id).type];
      $('egg-sub').textContent = (/^[aeiou]/.test(label) ? 'An ' : 'A ') + label + (bought === null ? ' · your very first pet.' : ' · new in your nursery.') + (info ? ' Fun fact: ' + info.facts[0] : ' Swim well together and it will evolve.');
      const tick = (now) => { C.renderTo(cv, species(id), 0, { size: 180, t: now / 1000, zoom: C.fitZoom(species(id), 0, { fill: 0.56 }) }); eggRaf = requestAnimationFrame(tick); };
      eggRaf = requestAnimationFrame(tick);
    };
    if (eggVideo) playEggHatch(reveal); else setTimeout(reveal, 1100);
  });
  $('egg-ok').addEventListener('click', () => {
    cancelAnimationFrame(eggRaf);
    $('egg-idle').pause(); $('egg-burst').pause();
    document.body.classList.remove('egg-open');
    if (eggNew !== null) { const id = eggNew; eggNew = null; showNewPet(id); }
  });
  $('egg').addEventListener('pointerdown', (e) => e.stopPropagation());

  // ---------- wire up ----------
  load();
  renderButton();
  $('evo-video').src = 'video/evolve.mp4'; // small; loaded early so the evolution starts on time
  if (needsFirstEgg) { document.body.classList.add('egg-open'); startEggVideo(); }
  $('pets-btn').addEventListener('click', () => window.ReefMap.show('nursery')); // the pearl pill over the game
  $('pet-use').addEventListener('click', () => {
    s.selected = viewing; save(); renderMine(true); renderButton();
    msg(`${nameOf(viewing, s.owned[viewing].stage)} is swimming with you now`);
    if (window.ReefMap) window.ReefMap.render();
  });
  $('pet-hatch').addEventListener('click', hatchFromCard);
  $('pet-evolve').addEventListener('click', () => {
    const p = progress(viewing);
    if (!p || !p.ready) return;
    if (s.pearls < p.cost) { msg(`Play games to earn ${p.cost - s.pearls} more pearls`); return; }
    const id = viewing;
    if (evolve(id)) { setPearls(true); msg(''); }
  });
  $('evo-ok').addEventListener('click', () => { if (document.body.classList.contains('pets-open')) renderMine(); });
  for (const b of document.querySelectorAll('#pets-seg button')) b.addEventListener('click', () => { tab = b.dataset.tab; msg(''); renderTabs(); $('pets-scroll').scrollTop = 0; });
  $('row-grow').addEventListener('click', () => openSub('grow'));
  $('row-done').addEventListener('click', () => { tab = 'all'; hintId = null; msg(''); renderTabs(); renderCollection(); $('pets-scroll').scrollTop = 0; });
  $('row-about').addEventListener('click', () => openSub('about'));
  $('sub-back').addEventListener('click', closeSub);
  // Dress up: switch to the Shop tab, dressing the pet you're looking at.
  $('row-dress').addEventListener('click', () => window.ReefMap.show('shop', { pet: viewing }));
  $('evo-ok').addEventListener('click', closeEvolution);
  for (const id of ['pets', 'evo']) $(id).addEventListener('pointerdown', (e) => e.stopPropagation());

  window.Pets = {
    current, currentOf, recordRun, evolve, showEvolution, rule, open, close,
    growth: () => progress(s.selected), // the companion's growth, as the Nursery shows it (null: fully grown)
    daily, readyPets,
    nameOf: (id) => nameOf(id, s.owned[id].stage),
    get selected() { return s.selected; },
    refresh() { if (document.body.classList.contains('pets-open')) { renderMine(); renderCollection(); setPearls(false); } }, milestone, nextMilestone, REWARD_EVERY,
    addPearls(n) { s.pearls += n; save(); renderButton(); },
    touch() { save(); renderButton(); }, // after the Style Shop changes the save
    get state() { return s; },
    get isBusy() { return /\b(pets|evo|egg)-open\b/.test(document.body.className); },
  };
})();
