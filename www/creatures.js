/* Jelly Drift — the pets.
 *
 * 48 species, each its own animal: the list of 30 famous aquarium animals,
 * with Mochi the moon jellyfish (the mascot, once called Pip) among them,
 * plus the pufferfish and yellow boxfish (added 2026-12-03 to fill the grid), and
 * more shrimp, crabs, jellies and fish (added 2026-12-04).
 * Every one is drawn in the flat style with four
 * designed stages (Baby, Juvenile, Adult, then Royal or another top title).
 *
 * Everything is drawn with canvas paths, centred on (0,0), facing right,
 * inside roughly a 40-unit radius.
 */
(() => {
  'use strict';
  const TAU = Math.PI * 2;

  // A pet's id is its place in this list: the list of famous aquarium animals in
  // order, with Mochi (the moon jellyfish) moved to the front.
  const RAW = [
    ['jelly', ['Mochi', 'Mochiko', 'Mochira', 'Crown Mochira'], 315, 275, 'spots'],
    ['clownfish', ['Tango', 'Tangelo', 'Tangerine', 'Royal Tangerine'], 24, 40, 'none'],
    ['bluetang', ['Azzu', 'Azurel', 'Azurine', 'Royal Azurine'], 220, 50, 'none'],
    ['gramma', ['Plumi', 'Plumette', 'Plumora', 'Regal Plumora'], 275, 48, 'none'],
    ['firefish', ['Flick', 'Flicker', 'Flickara', 'Royal Flickara'], 12, 45, 'none'],
    ['banggai', ['Bangi', 'Banglet', 'Bangora', 'Royal Bangora'], 220, 240, 'none'],
    ['goby', ['Gobi', 'Gobbit', 'Gobbelo', 'Royal Gobbelo'], 45, 200, 'none'],
    ['blenny', ['Tuft', 'Tufty', 'Tuftwick', 'Royal Tuftwick'], 100, 80, 'none'],
    ['mandarin', ['Mandi', 'Mandel', 'Mandora', 'Emperor Mandora'], 215, 25, 'none'],
    ['yellowtang', ['Lemi', 'Lemmet', 'Lemora', 'Royal Lemora'], 48, 40, 'none'],
    ['chromis', ['Mint', 'Minnet', 'Mintora', 'Royal Mintora'], 168, 205, 'none'],
    ['pajama', ['Jammy', 'Jamlet', 'Jamora', 'Royal Jamora'], 75, 18, 'none'],
    ['tailspot', ['Speck', 'Specklet', 'Speckora', 'Royal Speckora'], 48, 220, 'none'],
    ['sixline', ['Sixie', 'Sixlet', 'Sixora', 'Royal Sixora'], 248, 28, 'none'],
    ['flasher', ['Flash', 'Flashet', 'Flashora', 'Royal Flashora'], 5, 228, 'none'],
    ['flame', ['Ember', 'Embrel', 'Embora', 'Royal Embora'], 8, 225, 'none'],
    ['beauty', ['Bella', 'Bellet', 'Bellora', 'Royal Bellora'], 238, 25, 'none'],
    ['foxface', ['Foxy', 'Foxlet', 'Foxora', 'Royal Foxora'], 48, 300, 'none'],
    ['lionfish', ['Leo', 'Leonel', 'Leonora', 'Royal Leonora'], 6, 30, 'none'],
    ['cleaner', ['Sudsy', 'Sudlet', 'Sudora', 'Royal Sudora'], 38, 3, 'none'],
    ['fireshrimp', ['Rubi', 'Rubet', 'Rubora', 'Royal Rubora'], 352, 0, 'none'],
    ['peppermint', ['Pepper', 'Peplet', 'Peppora', 'Royal Peppora'], 356, 8, 'none'],
    ['anemone', ['Wiggle', 'Wigglet', 'Wiggora', 'Royal Wiggora'], 28, 212, 'none'],
    ['pistol', ['Snap', 'Snaplet', 'Snappora', 'Royal Snappora'], 36, 22, 'none'],
    ['angel', ['Halo', 'Haloette', 'Halomir', 'Imperial Halomir'], 225, 50, 'none'],
    ['seahorse', ['Pony', 'Ponette', 'Ponorah', 'Royal Ponorah'], 8, 20, 'none'],
    ['crab', ['Snip', 'Snipper', 'Snippora', 'Royal Snippora'], 140, 150, 'none'],
    ['upsidedown', ['Flip', 'Fliplet', 'Flippora', 'Royal Flippora'], 180, 165, 'none'],
    ['blubber', ['Blubby', 'Blublet', 'Blubbora', 'Royal Blubbora'], 225, 250, 'none'],
    ['nettle', ['Nettie', 'Nettlet', 'Nettora', 'Royal Nettora'], 32, 8, 'none'],
    // added after the list, so every earlier pet keeps its id
    ['puffer', ['Puffy', 'Pufflet', 'Puffora', 'Royal Puffora'], 40, 35, 'none'],
    ['boxfish', ['Boxy', 'Boxlet', 'Boxora', 'Royal Boxora'], 50, 210, 'none'],
    // added 2026-12-04 to fill the shrimp and jelly rows
    ['coralband', ['Bandi', 'Bandit', 'Bandora', 'Royal Bandora'], 352, 255, 'none'],
    ['bumblebee', ['Bumble', 'Bumblet', 'Bumbora', 'Royal Bumbora'], 48, 255, 'none'],
    ['friedegg', ['Yolky', 'Yolklet', 'Yolkora', 'Royal Yolkora'], 42, 45, 'none'],
    ['lagoon', ['Dotty', 'Dotlet', 'Dottora', 'Royal Dottora'], 30, 35, 'none'],
    ['purplestripe', ['Violet', 'Violette', 'Violora', 'Royal Violora'], 285, 300, 'none'],
    ['flowerhat', ['Posy', 'Poslet', 'Posora', 'Royal Posora'], 195, 330, 'none'],
    // added 2026-12-04: two fish, two crabs, two shrimp and four jellies
    ['idol', ['Idi', 'Idolet', 'Idora', 'Royal Idora'], 48, 0, 'none'],
    ['trigger', ['Trig', 'Triglet', 'Triggora', 'Royal Triggora'], 230, 48, 'none'],
    ['squat', ['Squatty', 'Squatlet', 'Squatora', 'Royal Squatora'], 25, 270, 'none'],
    ['marble', ['Marbles', 'Marblet', 'Marblora', 'Royal Marblora'], 130, 25, 'none'],
    ['camel', ['Humpy', 'Humplet', 'Humpora', 'Royal Humpora'], 8, 0, 'none'],
    ['peacock', ['Punch', 'Punchlet', 'Punchora', 'Royal Punchora'], 145, 25, 'none'],
    ['lionsmane', ['Mane', 'Manelet', 'Manora', 'Royal Manora'], 20, 10, 'none'],
    ['crystal', ['Glint', 'Glintlet', 'Glintora', 'Royal Glintora'], 195, 150, 'none'],
    ['comb', ['Prism', 'Prismet', 'Prismora', 'Royal Prismora'], 280, 190, 'none'],
    ['boxjelly', ['Cubby', 'Cublet', 'Cubora', 'Royal Cubora'], 215, 220, 'none'],
  ];
  // Saves made before 2026-12-03 used the ids of this older list (the old glossy pets
  // were removed then). pets.js uses it to move those saves over to the new ids.
  // (The harlequin shrimp and hermit crab were taken out the same day.)
  const OLD_TYPES = ['jelly', 'dumbo', 'firefly', 'mantis', 'cuttlefish', 'seaangel', 'krill', 'scallop', 'copepod', 'bobtail', 'seahare', 'conch', 'clam', 'yeti', 'spidercrab', 'squid', 'octopus', 'slug', 'vampire', 'isopod', 'crab', 'lobster', 'snail', 'hermit', 'fiddler', 'nautilus', 'barnacle', 'limpet', 'cowrie', 'shrimp', 'clownfish', 'bluetang', 'gramma', 'banggai', 'firefish', 'blenny', 'goby', 'mandarin', 'angel', 'seahorse', 'yellowtang', 'chromis', 'pajama', 'tailspot', 'sixline', 'flasher', 'flame', 'beauty', 'foxface', 'lionfish', 'cleaner', 'fireshrimp', 'peppermint', 'anemone', 'pistol', 'harlequin', 'upsidedown', 'blubber', 'nettle'];
  // Which new pet takes the place of each removed one (at the same stage).
  const RETIRED = { dumbo: 'upsidedown', firefly: 'firefish', mantis: 'pistol', cuttlefish: 'mandarin', seaangel: 'blubber', krill: 'fireshrimp', scallop: 'anemone', copepod: 'cleaner', bobtail: 'banggai', seahare: 'blenny', conch: 'yellowtang', clam: 'gramma', yeti: 'crab', spidercrab: 'peppermint', squid: 'nettle', octopus: 'lionfish', slug: 'flasher', vampire: 'beauty', isopod: 'goby', lobster: 'flame', snail: 'tailspot', fiddler: 'sixline', nautilus: 'foxface', barnacle: 'chromis', limpet: 'pajama', cowrie: 'bluetang', shrimp: 'clownfish', harlequin: 'angel', hermit: 'seahorse' };
  // Pets redrawn in the flat style with a fixed number of designed stages
  // (Baby, Juvenile, Adult, then a top stage). They stop evolving at the last one.
  const STAGED = { clownfish: 4, jelly: 4, bluetang: 4, gramma: 4, banggai: 4, firefish: 4, blenny: 4, goby: 4, mandarin: 4, angel: 4, seahorse: 4, yellowtang: 4, chromis: 4, pajama: 4, tailspot: 4, sixline: 4, flasher: 4, flame: 4, beauty: 4, foxface: 4, lionfish: 4, cleaner: 4, fireshrimp: 4, peppermint: 4, anemone: 4, pistol: 4, crab: 4, upsidedown: 4, blubber: 4, nettle: 4, puffer: 4, boxfish: 4, coralband: 4, bumblebee: 4, friedegg: 4, lagoon: 4, purplestripe: 4, flowerhat: 4, idol: 4, trigger: 4, squat: 4, marble: 4, camel: 4, peacock: 4, lionsmane: 4, crystal: 4, comb: 4, boxjelly: 4 };
  // What the top stage is called, when 'Royal' doesn't fit the animal.
  const TOPS = { jelly: 'Crown', gramma: 'Regal', mandarin: 'Emperor', angel: 'Imperial' };
  // Every pet's Royal crown: gold with a band, little balls on its three points and a
  // red jewel, drawn with its base at the origin (callers translate and rotate first).
  function crownShape(ctx) {
    ctx.fillStyle = '#ffc83d';
    ctx.beginPath(); ctx.moveTo(-4, 0.5); ctx.lineTo(-4.4, -3.8); ctx.lineTo(-2, -2); ctx.lineTo(0, -4.8); ctx.lineTo(2, -2); ctx.lineTo(4.4, -3.8); ctx.lineTo(4, 0.5); ctx.closePath(); ctx.fill();
    for (const [x, y] of [[-4.4, -3.9], [0, -4.9], [4.4, -3.9]]) E(ctx, x, y, 0.9, 0.9); // little balls on the points
    ctx.fillStyle = '#f0a91e'; ctx.fillRect(-4, -0.8, 8, 1.5); // the band
    ctx.fillStyle = '#ff5a7a'; E(ctx, 0, -1.6, 0.9, 0.9); // a red jewel
  }
  const CRESTS = ['crown', 'horns', 'halo', 'lure', 'wings'];
  const PATTERNS = ['spots', 'stripes', 'star', 'none', 'bands'];
  const SPARKS = ['diamond', 'star', 'bubble', 'flame'];
  const FINISHES = ['gloss', 'pastel', 'neon', 'deep'];
  const TITLES = ['Astral', 'Abyssal', 'Prism', 'Storm', 'Ember', 'Frost', 'Solar', 'Lunar', 'Coral', 'Tidal',
    'Mythic', 'Phantom', 'Crystal', 'Thunder', 'Aurora', 'Void', 'Radiant', 'Ancient', 'Nova', 'Eternal'];

  // What makes one pet look different from another of the same body type:
  // its build, eyes, mouth and one extra body part. These are fixed per
  // species (its identity through every form); evolved forms add more on top.
  const SHAPES = [[1, 1], [1.14, 0.92], [0.92, 1.12], [1.1, 1.08]]; // regular, wide, tall, chubby
  const EYES = ['dot', 'big', 'happy', 'sparkle'];
  const MOUTHS = ['smile', 'open', 'fang', 'cat'];
  const EXTRAS = ['spikes', 'fins', 'tail', 'ears', 'tuft', 'whiskers'];
  const MARKS = ['none', 'gem', 'mask', 'freckles', 'none'];

  // What each kind is called on the pet screen.
  const LABELS = {
    jelly: 'Moon jellyfish',
    crab: 'Red reef crab',
    clownfish: 'Clownfish',
    bluetang: 'Blue tang',
    gramma: 'Royal gramma',
    banggai: 'Banggai cardinalfish',
    firefish: 'Firefish',
    blenny: 'Blenny',
    goby: 'Yellow watchman goby',
    mandarin: 'Mandarin fish',
    angel: 'Emperor angelfish',
    seahorse: 'Seahorse',
    yellowtang: 'Yellow tang',
    chromis: 'Blue-green chromis',
    pajama: 'Pajama cardinalfish',
    tailspot: 'Tailspot blenny',
    sixline: 'Six line wrasse',
    flasher: 'Flasher wrasse',
    flame: 'Flame angelfish',
    beauty: 'Coral beauty',
    foxface: 'Foxface',
    lionfish: 'Lionfish',
    cleaner: 'Cleaner shrimp',
    fireshrimp: 'Fire shrimp',
    peppermint: 'Peppermint shrimp',
    anemone: 'Sexy anemone shrimp',
    pistol: 'Tiger pistol shrimp',
    upsidedown: 'Upside-down jellyfish',
    blubber: 'Blue blubber jellyfish',
    nettle: 'Pacific sea nettle',
    puffer: 'Pufferfish',
    boxfish: 'Yellow boxfish',
    coralband: 'Coral banded shrimp',
    bumblebee: 'Bumblebee shrimp',
    friedegg: 'Fried egg jellyfish',
    lagoon: 'Spotted lagoon jellyfish',
    purplestripe: 'Purple-striped jellyfish',
    flowerhat: 'Flower hat jellyfish',
    idol: "Moorish idol",
    trigger: "Clown triggerfish",
    squat: "Squat shrimp",
    marble: "Marble shrimp",
    camel: "Camel shrimp",
    peacock: "Peacock mantis shrimp",
    lionsmane: "Lion's mane jellyfish",
    crystal: "Crystal jellyfish",
    comb: "Comb jelly",
    boxjelly: "Box jellyfish",
  };

  // A few animals are known for their eyes, so those are not left to the usual rotation.
  const FIXED_EYES = { mantis: 'big' };

  const SPECIES = RAW.map((r, i) => ({
    id: i, type: r[0], label: LABELS[r[0]] || r[0], stages: STAGED[r[0]] || 0, flat: !!STAGED[r[0]], top: TOPS[r[0]] || 'Royal', names: r[1], h1: r[2], h2: r[3], pattern: r[4], crest: CRESTS[i % 4],
    shape: SHAPES[(i * 7 + 3) % 4], eyes: FIXED_EYES[r[0]] || EYES[(i * 3 + 1) % 4], mouth: MOUTHS[(i * 5 + 2) % 4],
    extra: EXTRAS[(i * 11 + 4) % 6],
  }));

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function roman(n) {
    const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let s = '';
    for (const [v, r] of m) while (n >= v) { s += r; n -= v; }
    return s;
  }

  // What a given form of a species looks like and is called. Deterministic.
  const formCache = new Map();
  function form(sp, stage) {
    const key = sp.id * 100000 + stage;
    let f = formCache.get(key);
    if (f) return f;
    if (sp.stages) { // a designed line: one drawing per stage, nothing random
      const st = Math.min(stage, sp.stages - 1);
      f = {
        name: sp.names[st], h1: sp.h1, h2: sp.h2, pattern: 'none', crest: null, crest2: null, finish: 'gloss',
        spark: 'diamond', sparks: 0, rings: 0, grow: st, tier: st, extra: null, extra2: null, mark: 'none', flat: true,
      };
    } else if (stage < 3) {
      f = {
        name: sp.names[stage], h1: sp.h1, h2: sp.h2,
        pattern: stage >= 1 ? sp.pattern : 'none',
        crest: stage >= 2 ? sp.crest : null,
        crest2: null, finish: 'gloss', spark: 'diamond',
        sparks: stage >= 2 ? 3 : 0, rings: 0, grow: stage,
        extra: null, extra2: null, mark: 'none',
      };
    } else {
      const r = rng(key * 7919 + 13);
      const k = stage - 3;
      const pick = (arr) => arr[Math.floor(r() * arr.length)];
      // Offset the title by species so two pets on the same form differ.
      const title = TITLES[(k + sp.id * 7) % TITLES.length];
      const tier = Math.floor(k / TITLES.length) + 1;
      const h1 = Math.floor(r() * 360);
      f = {
        name: title + ' ' + sp.names[2] + (tier > 1 ? ' ' + roman(tier) : ''),
        h1, h2: (h1 + 40 + Math.floor(r() * 200)) % 360,
        pattern: pick(PATTERNS), crest: pick(CRESTS), crest2: r() < 0.5 ? pick(CRESTS) : null,
        finish: pick(FINISHES), spark: pick(SPARKS),
        sparks: 3 + Math.min(5, Math.floor(k / 2) + Math.floor(r() * 2)),
        rings: 1 + Math.min(2, Math.floor(k / 4)),
        grow: 2 + Math.min(2, Math.floor(r() * 3)),
        extra: sp.extra,
      };
      // New draws go last so the colours and crests of existing forms stay as they were.
      pick(EXTRAS); // (kept so later draws, and so existing forms, stay the same)
      f.mark = pick(MARKS);
      // Borrowed body parts (ears, spikes, tails) are switched off: now that every
      // pet is its own animal they only cluttered the evolved forms.
      f.extra = null; f.extra2 = null;
      // A second decoration is kept only when the two don't sit on the same
      // spot: wings go at the sides and a halo floats above, so either can
      // join another; a crown, horns and a lure would pile up on each other.
      const apart = (k) => k === 'wings' || k === 'halo';
      if (f.crest2 === f.crest || !(apart(f.crest) || apart(f.crest2))) f.crest2 = null;
    }
    f.sx = sp.shape[0]; f.sy = sp.shape[1]; f.eyes = sp.eyes; f.mouth = sp.mouth;
    if (f.flat) f.sx = f.sy = 1; // its drawings already have the proportions they need
    formCache.set(key, f);
    return f;
  }

  function palette(f) {
    const fin = {
      gloss: [78, 72, 65, 54], pastel: [62, 82, 50, 68], neon: [100, 62, 95, 48], deep: [58, 50, 60, 32],
    }[f.finish];
    return {
      a: `hsl(${f.h1},${fin[0]}%,${fin[1]}%)`,
      b: `hsl(${f.h1},${fin[2]}%,${fin[3]}%)`,
      c: `hsl(${f.h2},74%,60%)`,
      d: `hsl(${f.h2},85%,80%)`,
      ink: `hsl(${f.h1},45%,16%)`,
      glow: `hsla(${f.h2},90%,75%,`,
    };
  }

  // ---------- shared parts ----------
  let lastFace = null; // where the last face was drawn, so eyewear can sit on it
  let lastHead = null; // where a hat sits on the head: [x, y, scale, angle]
  let lastFront = null; // a body part to draw again in front of the hat (set by the body, in draw()'s frame)
  let baseM = null; // the transform draw() puts hats and eyewear in
  // Map a point from wherever the body is drawing into draw()'s accessory frame.
  function mapPt(ctx, x, y) {
    if (!baseM || !ctx.getTransform) return [x, y, 1, 0];
    const m = baseM.inverse().multiply(ctx.getTransform()), q = m.transformPoint(new DOMPoint(x, y));
    return [q.x, q.y, Math.hypot(m.a, m.b), Math.atan2(m.b, m.a)];
  }
  // A face, in draw()'s frame: [x, y, half the gap between the eyes (0 side-on), scale, side-on,
  // eye radius, radius of the white ring round the eye (0: none), blink (1 open)]. Eyewear is sized
  // from the eye radius, and the pupil is drawn again on top of the lens.
  function faceAt(ctx, fc) { const q = mapPt(ctx, fc[0], fc[1]); return [q[0], q[1], fc[2], fc[3] * q[2], fc[4], fc[5] || 2.4, fc[6] || 0, fc[7] == null ? 1 : fc[7]]; }
  function headAt(ctx, x, y, rot, sc) { const q = mapPt(ctx, x, y); lastHead = [q[0], q[1], sc * q[2], rot + q[3]]; }
  let curF = null; // the form being drawn, so the face can read its features
  // side: the pet is seen in profile, so it shows one eye, with the mouth and
  // blush moved toward the front of the face (pets face right).
  function face(ctx, x, y, g, o, t, P, sc, side) {
    lastFace = faceAt(ctx, [x, y, side ? 0 : g, sc || 1, !!side]);
    const F = curF || {};
    const xs = side ? [0] : [-g, g], k = side ? 1.3 : 1; // a lone eye is drawn a little bigger
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc || 1, sc || 1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (F.mark === 'mask') {
      ctx.fillStyle = P.ink; ctx.globalAlpha = 0.2;
      ctx.beginPath(); ctx.ellipse(0, 0, side ? 6.5 : g + 6.5, 5.2 * k, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (o.dead) {
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8;
      for (const ex of xs) {
        ctx.beginPath();
        ctx.moveTo(ex - 2.5 * k, -2.5 * k); ctx.lineTo(ex + 2.5 * k, 2.5 * k);
        ctx.moveTo(ex + 2.5 * k, -2.5 * k); ctx.lineTo(ex - 2.5 * k, 2.5 * k);
        ctx.stroke();
      }
    } else {
      const eyes = F.eyes || 'dot', blink = (t % 3.2) < 0.12 ? 0.15 : 1;
      if (eyes === 'happy') { // closed, smiling eyes
        ctx.strokeStyle = P.ink; ctx.lineWidth = 1.7;
        for (const ex of xs) { ctx.beginPath(); ctx.arc(ex, 1.4, 2.8 * k, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
      } else {
        const big = eyes === 'big', rx = (big ? 3.5 : 2.6) * k, ry = (big ? 4.3 : 3.2) * k * blink;
        ctx.fillStyle = P.ink;
        for (const ex of xs) { ctx.beginPath(); ctx.ellipse(ex, 0, rx, ry, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#fff';
        for (const ex of xs) { ctx.beginPath(); ctx.arc(ex + 0.8 * k, -1.1 * k, (big ? 1.35 : 0.9) * k, 0, TAU); ctx.fill(); }
        if (eyes === 'sparkle' && blink === 1) {
          for (const ex of xs) { ctx.beginPath(); ctx.arc(ex - 0.9 * k, 1.3 * k, 0.55 * k, 0, TAU); ctx.fill(); }
          ctx.strokeStyle = P.ink; ctx.lineWidth = 1.1;
          for (const sd of side ? [-1] : [-1, 1]) { // lashes (a profile has them on the back edge of the eye)
            const base = side ? rx - 0.6 : g + 2;
            ctx.beginPath();
            ctx.moveTo(sd * base, -2.4 * k); ctx.lineTo(sd * (base + 2), -4.2 * k);
            ctx.moveTo(sd * (base + 0.6), -0.6); ctx.lineTo(sd * (base + 2.8), -1.4);
            ctx.stroke();
          }
        }
      }
      const mouth = F.mouth || 'smile';
      ctx.save();
      if (side) { // toward the front, and always clear of the eye
        const eyeR = ((F.eyes || 'dot') === 'big' ? 3.5 : 2.6) * k;
        ctx.translate(Math.max(4.5, g + 1.5, eyeR + 3.1), 1.4); ctx.scale(0.85, 0.85);
      }
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.4;
      if (mouth === 'open') {
        ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(0, 4, 1.9, 2.2, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ff8fb0'; ctx.beginPath(); ctx.ellipse(0, 4.9, 1.1, 0.9, 0, 0, TAU); ctx.fill();
      } else if (mouth === 'cat') {
        ctx.beginPath(); ctx.arc(-1.5, 3.1, 1.5, 0, Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(1.5, 3.1, 1.5, 0, Math.PI); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(0, 3, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        if (mouth === 'fang') {
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.moveTo(0.6, 5.2); ctx.lineTo(2.2, 4.6); ctx.lineTo(1.5, 7); ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(255,90,150,0.35)';
    if (side) { ctx.beginPath(); ctx.arc(-1.5, 6.6, 2.5, 0, TAU); ctx.fill(); }
    else for (const ex of [-g - 5, g + 5]) { ctx.beginPath(); ctx.arc(ex, 4, 2.4, 0, TAU); ctx.fill(); }
    if (F.mark === 'gem') {
      ctx.fillStyle = P.d; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(2.4, -8); ctx.lineTo(0, -5); ctx.lineTo(-2.4, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (F.mark === 'freckles') {
      ctx.fillStyle = P.ink; ctx.globalAlpha = 0.45;
      for (const fx of side ? [3.5] : [-(g - 0.5), g - 0.5]) for (const [dx, dy] of [[0, 0], [1.8, 1.2], [-1.6, 1.4]]) {
        ctx.beginPath(); ctx.arc(fx + dx, 5.4 + dy, 0.55, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // ---------- extra body parts ----------
  // Rough size of each body type, so extras can be placed on any of them.
  const BOX = {
    jelly: { hw: 19, top: -20, cy: -6, cx: 0 }, fish: { hw: 20, top: -13, cy: 0, cx: 0 },
    puffer: { hw: 16, top: -16, cy: 0, cx: 0 }, squid: { hw: 13, top: -25, cy: -5, cx: 0 },
    crab: { hw: 20, top: -11, cy: 2, cx: 0 }, turtle: { hw: 17, top: -17, cy: -4, cx: -3 },
  };
  const BOX_ANY = { hw: 18, top: -15, cy: 0, cx: 0 };
  // Parts that sit behind the body.
  function extraBack(ctx, kind, B, P, t) {
    if (!kind) return;
    const { hw, top, cy, cx } = B;
    if (kind === 'spikes') {
      ctx.fillStyle = P.c;
      for (let i = -2; i <= 2; i++) {
        const x = cx + i * hw * 0.3, y = top + 5 + Math.abs(i) * 2.6;
        ctx.beginPath(); ctx.moveTo(x - 3.6, y); ctx.lineTo(x, y - 10 + Math.abs(i) * 1.6); ctx.lineTo(x + 3.6, y); ctx.closePath(); ctx.fill();
      }
    } else if (kind === 'fins') {
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.9;
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(cx + sd * (hw - 2), cy); ctx.rotate(sd * (0.35 + Math.sin(t * 5) * 0.18));
        ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(sd * 12, -10, sd * 14, 2); ctx.quadraticCurveTo(sd * 6, 3, 0, 4); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    } else if (kind === 'tail') {
      const wag = Math.sin(t * 4) * 3, ex = cx - hw - 15, ey = cy + 2 + wag;
      ctx.strokeStyle = P.c; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - hw + 3, cy + 3); ctx.quadraticCurveTo(cx - hw - 8, cy + 11 + wag, ex, ey); ctx.stroke();
      ctx.fillStyle = P.d;
      ctx.beginPath(); ctx.moveTo(ex - 4.5, ey); ctx.lineTo(ex, ey - 4); ctx.lineTo(ex + 3.5, ey); ctx.lineTo(ex, ey + 4); ctx.closePath(); ctx.fill();
    } else if (kind === 'ears') {
      for (const sd of [-1, 1]) {
        ctx.fillStyle = P.b; ctx.beginPath(); ctx.arc(cx + sd * hw * 0.62, top + 3, 6.4, 0, TAU); ctx.fill();
        ctx.fillStyle = P.d; ctx.beginPath(); ctx.arc(cx + sd * hw * 0.62, top + 3, 3.2, 0, TAU); ctx.fill();
      }
    }
  }
  // Parts that sit in front of the body.
  function extraFront(ctx, kind, B, P, t) {
    if (!kind) return;
    const { hw, top, cy, cx } = B;
    ctx.lineCap = 'round';
    if (kind === 'tuft') {
      ctx.strokeStyle = P.d; ctx.lineWidth = 2.2;
      for (const i of [-1, 0, 1]) {
        ctx.beginPath(); ctx.moveTo(cx + i * 2, top + 3);
        ctx.quadraticCurveTo(cx + i * 5, top - 5, cx + i * 7 + Math.sin(t * 3 + i) * 1.3, top - 9 + Math.abs(i) * 2); ctx.stroke();
      }
    } else if (kind === 'whiskers' && lastFace) {
      const [fx, fy, g, sc] = lastFace;
      ctx.strokeStyle = P.d; ctx.lineWidth = 1.1;
      for (const sd of [-1, 1]) for (const dy of [-1.2, 1.6]) {
        ctx.beginPath(); ctx.moveTo(fx + sd * (g + 6) * sc, fy + (4 + dy * 0.4) * sc); ctx.lineTo(fx + sd * (g + 13) * sc, fy + (4 + dy * 2) * sc); ctx.stroke();
      }
    }
  }

  function starPath(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }

  // Drawn inside the body's clip region.
  function pattern(ctx, f, P) {
    const n = f.grow;
    if (f.pattern === 'spots') {
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.7;
      const pts = [[-10, -12, 3.2], [7, -15, 2.6], [13, -6, 2.2], [-15, -3, 2.4], [0, -19, 2], [-4, 11, 2.6], [11, 9, 2]];
      for (let i = 0; i < Math.min(pts.length, 3 + n * 2); i++) {
        ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], pts[i][2], 0, TAU); ctx.fill();
      }
    } else if (f.pattern === 'stripes') {
      ctx.strokeStyle = P.c; ctx.globalAlpha = 0.5; ctx.lineWidth = 3.2;
      for (const x of [-12, -4, 12]) {
        ctx.beginPath(); ctx.moveTo(x - 3, -34); ctx.quadraticCurveTo(x + 4, 0, x - 3, 34); ctx.stroke();
      }
    } else if (f.pattern === 'bands') {
      ctx.strokeStyle = P.d; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
      for (const y of [-14, 9]) {
        ctx.beginPath(); ctx.moveTo(-34, y + 2); ctx.quadraticCurveTo(0, y - 4, 34, y + 2); ctx.stroke();
      }
    } else if (f.pattern === 'star') {
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.85;
      starPath(ctx, -10, -11, 4.2); ctx.fill();
      if (n >= 2) { starPath(ctx, 11, -13, 3); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  function crest(ctx, kind, x, y, P, t, sc) {
    if (!kind) return;
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc || 1, sc || 1);
    if (kind === 'crown') {
      ctx.fillStyle = '#ffd95e'; ctx.strokeStyle = '#c99a1e'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-8, 1); ctx.lineTo(-9, -8); ctx.lineTo(-4, -3); ctx.lineTo(0, -10); ctx.lineTo(4, -3); ctx.lineTo(9, -8); ctx.lineTo(8, 1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.c; ctx.beginPath(); ctx.arc(0, -3, 1.6, 0, TAU); ctx.fill();
    } else if (kind === 'horns') {
      ctx.fillStyle = P.d; ctx.strokeStyle = P.b; ctx.lineWidth = 1;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 4, 2); ctx.quadraticCurveTo(s * 13, -2, s * 11, -12); ctx.quadraticCurveTo(s * 7, -4, s * 9, 3);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    } else if (kind === 'halo') {
      const bob = Math.sin(t * 3) * 1.2;
      ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 2.4;
      ctx.shadowColor = '#ffe98a'; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.ellipse(0, -7 + bob, 9, 3, 0, 0, TAU); ctx.stroke();
    } else if (kind === 'lure') {
      const sway = Math.sin(t * 2.5) * 2;
      ctx.strokeStyle = P.b; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 1); ctx.quadraticCurveTo(2, -14, 12 + sway, -12); ctx.stroke();
      ctx.fillStyle = P.d; ctx.shadowColor = P.d; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(12 + sway, -12, 3, 0, TAU); ctx.fill();
    } else if (kind === 'wings') {
      const flap = Math.sin(t * 7) * 0.25;
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.85;
      for (const s of [-1, 1]) {
        ctx.save(); ctx.scale(s, 1); ctx.rotate(-0.3 + flap);
        ctx.beginPath(); ctx.moveTo(3, 2); ctx.quadraticCurveTo(10, -14, 20, -10); ctx.quadraticCurveTo(13, -6, 16, -1); ctx.quadraticCurveTo(9, -2, 3, 2);
        ctx.fill(); ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- player styling (Style Shop) ----------
  // style: { hue, pattern, hat, eyes } — all optional, chosen by the player.
  function styled(f, st) {
    if (!st) return f;
    const out = Object.assign({}, f);
    if (typeof st.hue === 'number') {
      // The picked colour comes with a neighbouring shade for fins and tentacles
      // and a clean glossy finish, whatever the form itself rolled. Keeping the
      // form's own second colour gave clashes such as a red body on green legs.
      out.h1 = st.hue; out.h2 = (st.hue + 35) % 360; out.finish = 'gloss';
    }
    if (st.pattern) out.pattern = st.pattern;
    // A hat takes the place of whatever the form grew on its head (crown, horns,
    // halo, lure, wings). Stacking both made evolved pets look cluttered.
    if (st.hat) { out.crest = null; out.crest2 = null; }
    return out;
  }
  // Hats that were swapped out (2026-12-06) draw as the hat that replaced them, e.g. for an online rival on an older build.
  const HAT_RENAMED = { flower: 'shark', tiara: 'diver', coral: 'propeller' };
  let hatTime = 1; // the clock for hats that move (the propeller, the bubble, the jelly's tentacles); draw() sets it
  function hat(ctx, kind, x, y, sc, rot) {
    kind = HAT_RENAMED[kind] || kind;
    ctx.save();
    ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(sc || 1, sc || 1);
    ctx.lineJoin = 'round';
    if (kind === 'bow') {
      ctx.fillStyle = '#ff5fa2'; ctx.strokeStyle = '#c93677'; ctx.lineWidth = 1;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(s * 11, -10); ctx.lineTo(s * 11, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#c93677'; ctx.beginPath(); ctx.arc(0, -3, 3, 0, TAU); ctx.fill();
    } else if (kind === 'cap') {
      ctx.fillStyle = '#2f7fd6'; ctx.beginPath(); ctx.ellipse(9, -1, 9, 2.6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#4aa3ff'; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -10, 1.6, 0, TAU); ctx.fill();
    } else if (kind === 'party') {
      ctx.fillStyle = '#ffd95e'; ctx.beginPath(); ctx.moveTo(-7, 1); ctx.lineTo(7, 1); ctx.lineTo(0, -18); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = '#4aa3ff'; ctx.lineWidth = 2.4;
      for (const yy of [-3, -9, -15]) { ctx.beginPath(); ctx.moveTo(-9, yy + 3); ctx.lineTo(9, yy - 3); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#ff5fa2'; ctx.beginPath(); ctx.arc(0, -18, 3, 0, TAU); ctx.fill();
    } else if (kind === 'tophat') {
      ctx.fillStyle = '#2b2440';
      ctx.beginPath(); ctx.rect(-7, -17, 14, 16); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -1, 12, 2.6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff5fa2'; ctx.fillRect(-7, -7, 14, 3);
    } else if (kind === 'beanie') {
      ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(0, -1, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe1e1'; ctx.beginPath(); ctx.rect(-10.5, -4, 21, 4.2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -12, 3.2, 0, TAU); ctx.fill();
    } else if (kind === 'pirate') {
      ctx.translate(0, 2.6); // the brim curves up: lower it so the middle rests on the head
      ctx.fillStyle = '#2b2440';
      ctx.beginPath(); ctx.moveTo(-14, 1); ctx.quadraticCurveTo(0, -5, 14, 1); ctx.lineTo(9, -11); ctx.quadraticCurveTo(0, -17, -9, -11); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd95e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-13, 0.5); ctx.quadraticCurveTo(0, -5.5, 13, 0.5); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -8.5, 2.6, 0, TAU); ctx.fill(); ctx.fillRect(-1.6, -6.6, 3.2, 1.8);
    } else if (kind === 'chef') {
      ctx.fillStyle = '#c9c1e3'; // a soft lilac edge, so the white hat shows on white
      for (const q of [[-5.5, -13, 6.4], [0, -15.5, 7.4], [5.5, -13, 6.4]]) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.rect(-8.7, -11, 17.4, 12.2); ctx.fill();
      ctx.fillStyle = '#fff';
      for (const q of [[-5.5, -13, 5.2], [0, -15.5, 6.2], [5.5, -13, 5.2]]) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.rect(-7.5, -11, 15, 11); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-7.5, -3.5); ctx.lineTo(7.5, -3.5); ctx.stroke();
    } else if (kind === 'headphones') {
      ctx.strokeStyle = '#2b2440'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 7, 14, Math.PI * 1.17, Math.PI * 1.83); ctx.stroke();
      for (const sd of [-1, 1]) { ctx.fillStyle = '#ff5fa2'; ctx.beginPath(); ctx.ellipse(sd * 12.5, 3, 3.6, 5.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2b2440'; ctx.beginPath(); ctx.ellipse(sd * 13.6, 3, 1.5, 3.6, 0, 0, TAU); ctx.fill(); }
    } else if (kind === 'sailor') {
      ctx.fillStyle = '#c9c1e3'; ctx.beginPath(); ctx.ellipse(0, -7, 11.7, 5.8, 0, 0, TAU); ctx.fill(); // a soft lilac edge, so the white hat shows
      ctx.beginPath(); ctx.rect(-9.7, -6, 19.4, 7.2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -7, 10.5, 4.6, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.rect(-8.5, -6, 17, 6); ctx.fill();
      ctx.fillStyle = '#2f5fd6'; ctx.beginPath(); ctx.rect(-8.5, -3.2, 17, 2.6); ctx.fill();
      ctx.fillStyle = '#ffd95e'; ctx.beginPath(); ctx.arc(0, -7.5, 1.7, 0, TAU); ctx.fill();
    } else if (kind === 'wizard') {
      ctx.fillStyle = '#6b4fd8';
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-3, -12, 4, -25); ctx.quadraticCurveTo(6, -10, 9, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4a34a8'; ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 3.2, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd95e'; starPath(ctx, 0.5, -9, 3); ctx.fill(); starPath(ctx, 3.2, -17, 1.7); ctx.fill();
    } else if (kind === 'cowboy') {
      ctx.fillStyle = '#a9744f';
      ctx.beginPath(); ctx.moveTo(-16, -3); ctx.quadraticCurveTo(-8, 4, 0, 1); ctx.quadraticCurveTo(8, 4, 16, -3); ctx.quadraticCurveTo(8, 1, 0, -1.5); ctx.quadraticCurveTo(-8, 1, -16, -3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8a5a3c';
      ctx.beginPath(); ctx.moveTo(-7.5, 0); ctx.quadraticCurveTo(-8.5, -13, -3, -12.5); ctx.quadraticCurveTo(0, -9.5, 3, -12.5); ctx.quadraticCurveTo(8.5, -13, 7.5, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd95e'; ctx.beginPath(); ctx.rect(-7.6, -4, 15.2, 2.2); ctx.fill();
    } else if (kind === 'viking') {
      ctx.fillStyle = '#f6efdc'; ctx.strokeStyle = '#cdbf9a'; ctx.lineWidth = 0.8;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 7, -5); ctx.quadraticCurveTo(sd * 17, -6, sd * 15, -17); ctx.quadraticCurveTo(sd * 11.5, -9, sd * 8, -1.5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#9aa7b4'; ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6f7d8b'; ctx.beginPath(); ctx.rect(-10, -2.2, 20, 2.6); ctx.fill(); ctx.beginPath(); ctx.rect(-1.3, -10, 2.6, 10); ctx.fill();
    } else if (kind === 'straw') {
      ctx.fillStyle = '#f0d48a'; ctx.beginPath(); ctx.ellipse(0, -0.5, 16.5, 3.8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e6c264'; ctx.beginPath(); ctx.arc(0, -1.5, 8.5, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.rect(-8.4, -4.4, 16.8, 2.4); ctx.fill();
    // ---- sea things, made for the reef ----
    } else if (kind === 'starfish') { // a starfish clipped on at a jaunty angle
      ctx.translate(2, -6); ctx.rotate(0.25);
      ctx.fillStyle = '#ff8a4c'; ctx.strokeStyle = '#d9622a'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4 : 9.5; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd2b0'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; ctx.beginPath(); ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 1, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, 0, 1.4, 0, TAU); ctx.fill();
    } else if (kind === 'shell') { // a scallop shell worn like a crown
      ctx.fillStyle = '#f7a48b'; ctx.strokeStyle = '#d9735a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-3.5, 0);
      for (let i = 0; i <= 6; i++) { const a = Math.PI + 0.2 + (i * (Math.PI - 0.4)) / 6, b = Math.PI + 0.2 + ((i + 0.5) * (Math.PI - 0.4)) / 6; ctx.lineTo(Math.cos(a) * 12, -2 + Math.sin(a) * 13); if (i < 6) ctx.quadraticCurveTo(Math.cos(b) * 14.5, -2 + Math.sin(b) * 15.5, Math.cos(a + (Math.PI - 0.4) / 6) * 12, -2 + Math.sin(a + (Math.PI - 0.4) / 6) * 13); }
      ctx.lineTo(3.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.1;
      for (let i = 1; i < 6; i++) { const a = Math.PI + 0.2 + (i * (Math.PI - 0.4)) / 6; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(Math.cos(a) * 11, -2 + Math.sin(a) * 12); ctx.stroke(); }
      ctx.fillStyle = '#d9735a'; ctx.beginPath(); ctx.rect(-4.5, -1.5, 9, 3); ctx.fill();
    } else if (kind === 'shark') { // a shark hood: a blue beanie with a fin on top and white teeth round the brim
      ctx.fillStyle = '#5b8fd9';
      ctx.beginPath(); ctx.moveTo(-3, -9.4); ctx.quadraticCurveTo(-2, -16, 4.5, -19); ctx.quadraticCurveTo(2.6, -13, 4.6, -8.6); ctx.closePath(); ctx.fill(); // the fin
      ctx.fillStyle = '#6fa3ee'; ctx.beginPath(); ctx.arc(0, 0.5, 11, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e2536e'; ctx.beginPath(); ctx.rect(-11, -3.4, 22, 3.9); ctx.fill(); // the open mouth round the brim
      ctx.fillStyle = '#ffffff'; // a row of white teeth, pointing down
      for (let i = 0; i < 6; i++) { const x = -9.2 + i * 3.68; ctx.beginPath(); ctx.moveTo(x - 1.6, -3.4); ctx.lineTo(x + 1.6, -3.4); ctx.lineTo(x, -0.6); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#4a78bd'; for (const x of [5, 7.2]) { ctx.beginPath(); ctx.rect(x, -8.4, 0.9, 3.6); ctx.fill(); } // gills
    } else if (kind === 'propeller') { // a kid's cap in four colours with a propeller that spins
      const Q = ['#ff6b6b', '#ffd95e', '#4aa3ff', '#5fd08a'];
      for (let i = 0; i < 4; i++) { ctx.fillStyle = Q[i]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 10, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#2f7fd6'; ctx.beginPath(); ctx.ellipse(8, -0.6, 7, 2.2, 0, 0, TAU); ctx.fill(); // a short peak
      ctx.fillStyle = '#8a8fa6'; ctx.beginPath(); ctx.rect(-0.7, -14, 1.4, 4.4); ctx.fill();
      const c = Math.cos(hatTime * 14), w = Math.sign(c || 1) * (2.5 + Math.abs(c) * 5); // the blades, turning (never quite edge-on)
      ctx.fillStyle = '#ff5fa2'; ctx.beginPath(); ctx.ellipse(w / 2, -14, Math.abs(w / 2) + 0.4, 1.4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c93677'; ctx.beginPath(); ctx.ellipse(-w / 2, -14, Math.abs(w / 2) + 0.4, 1.4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd95e'; ctx.beginPath(); ctx.arc(0, -14, 1.5, 0, TAU); ctx.fill();
    } else if (kind === 'diver') { // the top of an old brass diving helmet, with a porthole and a rising bubble
      ctx.fillStyle = '#b97d22'; ctx.beginPath(); ctx.rect(-11.5, -3, 23, 3.4); ctx.fill(); // the collar
      ctx.fillStyle = '#e8ae3e'; ctx.beginPath(); ctx.arc(0, -2.6, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b97d22'; ctx.beginPath(); ctx.arc(0, -7, 4.6, 0, TAU); ctx.fill(); // the porthole
      ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.arc(0, -7, 3.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-1.1, -8.1, 1, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffe3a1'; for (const x of [-8, -4, 4, 8]) { ctx.beginPath(); ctx.arc(x, -1.3, 0.8, 0, TAU); ctx.fill(); } // rivets
      const b = (hatTime * 0.6) % 1; // a bubble floating up from the top
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 - b * 0.7) + ')'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(3 + Math.sin(b * 6) * 1, -14 - b * 7, 1.6 + b * 0.8, 0, TAU); ctx.stroke();
    } else if (kind === 'jellycap') { // a tiny pink jellyfish sitting on the head
      ctx.strokeStyle = '#ffb3d1'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (const x of [-8.5, -5, 5, 8.5]) { // short wiggly tentacles over the brim, at the sides only
        ctx.beginPath(); ctx.moveTo(x, -1);
        for (let k = 1; k <= 4; k++) ctx.lineTo(x + Math.sin(hatTime * 3 + x + k) * 0.9, -1 + k * 1.4);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff9cc6'; ctx.beginPath(); ctx.moveTo(10, -1);
      ctx.bezierCurveTo(10.4, -16, -10.4, -16, -10, -1);
      for (let i = 0; i < 4; i++) { const x1 = -10 + ((i + 1) * 20) / 4; ctx.quadraticCurveTo(x1 - 2.5, 1.6, x1, -1); }
      ctx.fill();
      ctx.fillStyle = '#ffc4dc'; ctx.beginPath(); ctx.ellipse(-4, -9, 2.4, 1.5, -0.5, 0, TAU); ctx.fill(); // a soft highlight
      ctx.fillStyle = '#2b2440'; for (const x of [-2.6, 2.6]) { ctx.beginPath(); ctx.arc(x, -5.5, 1.1, 0, TAU); ctx.fill(); } // its own little face
      ctx.strokeStyle = '#2b2440'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, -4.6, 1, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // ---- added 2026-12-06 ----
    } else if (kind === 'captain') { // a ship captain's cap: white top, navy band, black peak and a gold anchor
      ctx.fillStyle = '#1f2a44'; ctx.beginPath(); ctx.ellipse(6, 0, 8, 2.2, 0.1, 0, TAU); ctx.fill(); // the peak
      ctx.fillStyle = '#c9c1e3'; ctx.beginPath(); ctx.ellipse(0, -8.5, 12.6, 4.4, 0, 0, TAU); ctx.fill(); // a soft edge, so the white shows on white
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, -8.5, 11.6, 3.6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2a3a66'; ctx.beginPath(); ctx.moveTo(-9.5, -7); ctx.lineTo(9.5, -7); ctx.lineTo(8.5, -0.5); ctx.lineTo(-8.5, -0.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd95e'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -1.8); ctx.moveTo(-1.6, -4.6); ctx.lineTo(1.6, -4.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -3.2, 1.8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else if (kind === 'bucket') { // a soft bucket hat with a floppy brim
      ctx.fillStyle = '#2bb3a3'; ctx.beginPath(); ctx.moveTo(-14, 1.5); ctx.quadraticCurveTo(0, -5, 14, 1.5); ctx.quadraticCurveTo(0, -1, -14, 1.5); ctx.fill(); // the brim, sloping down
      ctx.fillStyle = '#4fd1c0'; ctx.beginPath(); ctx.moveTo(-9, -1.5); ctx.quadraticCurveTo(-8.5, -12, 0, -12); ctx.quadraticCurveTo(8.5, -12, 9, -1.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd95e'; ctx.beginPath(); ctx.rect(-8.8, -4.8, 17.6, 2.4); ctx.fill();
      ctx.fillStyle = '#ffffff'; for (const [x, y] of [[-4, -8.5], [3.5, -9.5], [0, -6.8]]) { ctx.beginPath(); ctx.arc(x, y, 0.9, 0, TAU); ctx.fill(); }
    } else if (kind === 'crab') { // a small crab silhouette riding on top: a body, two claws and two eye dots, in coral orange (not the reds of the pets)
      const wave = Math.sin(hatTime * 4) * 0.8, CO = '#ff8a4c';
      ctx.fillStyle = CO;
      for (const sd of [-1, 1]) { E(ctx, sd * 8.6, -9 + (sd > 0 ? wave : -wave) * 0.5, 2.8, 2.6); E(ctx, sd * 7, -5.5, 1.2, 2.6, sd * -0.5); } // claws on short arms
      ctx.beginPath(); ctx.ellipse(0, -3.8, 7.6, 4.4, 0, Math.PI, 0); ctx.quadraticCurveTo(0, -1.4, -7.6, -3.8); ctx.fill(); // the body
      ctx.fillStyle = '#2b2440'; for (const sd of [-1, 1]) E(ctx, sd * 2.4, -5.4, 0.9, 0.9); // eye dots
    } else if (kind === 'catears') { // a headband with two cat ears
      ctx.strokeStyle = '#3a3150'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 7, 11.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#3a3150'; ctx.beginPath(); ctx.moveTo(sd * 3, -3.4); ctx.lineTo(sd * 8.5, -13); ctx.lineTo(sd * 10.4, -1.6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ff9cc6'; ctx.beginPath(); ctx.moveTo(sd * 5, -4); ctx.lineTo(sd * 8.3, -10); ctx.lineTo(sd * 9.2, -3); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }
  // Headphones on a pet seen side-on: one cup over the ear behind the eye, the band over the head.
  function sidePhones(ctx, fc, hd) {
    const sc = hd[2], cx = fc[0] - 10 * sc, cy = fc[1] - 1 * sc;
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = '#2b2440'; ctx.lineWidth = 2.6 * sc;
    ctx.beginPath(); ctx.moveTo(cx, cy - 3.5 * sc); ctx.quadraticCurveTo(cx + 1 * sc, hd[1] - 5 * sc, hd[0] + 2 * sc, hd[1] - 1 * sc); ctx.stroke();
    ctx.fillStyle = '#ff5fa2'; ctx.beginPath(); ctx.ellipse(cx, cy, 3.4 * sc, 4.6 * sc, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2b2440'; ctx.beginPath(); ctx.ellipse(cx - 1 * sc, cy, 1.4 * sc, 2.9 * sc, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function eyewear(ctx, kind, fc, o) {
    o = o || {};
    // Drawn round the eye, sized from its radius: a frame about 1.4 times the eye, a lens tinted
    // no more than 30%, and the pupil and its highlight drawn again on top, so the eye still shows.
    // Back to front: straps and arms, then lens and frame, then the pupil.
    const er = fc[5] || 2.4, R = er * 1.4, g = fc[2], side = fc[4], xs = side ? [0] : [-g, g];
    const low = er + 0.1; // nothing reaches lower than this below the eye, so the mouth stays clear
    const blink = fc[7] == null ? 1 : fc[7];
    ctx.save();
    ctx.translate(fc[0], fc[1]); ctx.scale(fc[3], fc[3]);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const arms = (col, w, y) => { // side-on: one arm back toward the head; face-on: a bridge and two arms out to the sides
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      if (side) { ctx.moveTo(-R * 0.9, y); ctx.lineTo(-R - 4.5, y - 1.2); }
      else {
        if (g - R > 0.3) { ctx.moveTo(-g + R * 0.95, y); ctx.lineTo(g - R * 0.95, y); }
        ctx.moveTo(-g - R * 0.9, y); ctx.lineTo(-g - R - 3, y - 0.8); ctx.moveTo(g + R * 0.9, y); ctx.lineTo(g + R + 3, y - 0.8);
      }
      ctx.stroke();
    };
    const lens = (path, fill, col, w) => { for (const ex of xs) { path(ex); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); } };
    const circle = (r) => (ex) => { ctx.beginPath(); ctx.arc(ex, 0, r, 0, TAU); };
    let showPupil = xs.slice(); // the eyes whose pupil is drawn on top again
    if (kind === 'round') {
      arms('#3a1b52', 1.1, -0.2); lens(circle(R), 'rgba(255,255,255,0.25)', '#3a1b52', 1.2);
    } else if (kind === 'shades') {
      arms('#1b1b2b', 1.4, -R * 0.45);
      lens((ex) => { ctx.beginPath(); ctx.ellipse(ex, 0.2, R * 1.1, R * 0.92, 0, 0, TAU); }, 'rgba(27,27,43,0.3)', '#1b1b2b', 1.7);
    } else if (kind === 'star') {
      arms('#c99a1e', 1.1, 0);
      lens((ex) => starPath(ctx, ex, 0, R * 1.3), 'rgba(255,217,94,0.3)', '#e0a92a', 1.3);
    } else if (kind === 'heart') {
      arms('#c93677', 1.1, -0.3);
      lens((ex) => { const r = R * 1.15; ctx.beginPath(); ctx.moveTo(ex, r * 1.0);
        ctx.bezierCurveTo(ex - r * 1.5, -r * 0.05, ex - r * 0.75, -r * 1.15, ex, -r * 0.4);
        ctx.bezierCurveTo(ex + r * 0.75, -r * 1.15, ex + r * 1.5, -r * 0.05, ex, r * 1.0); ctx.closePath(); }, 'rgba(255,95,162,0.3)', '#c93677', 1.2);
    } else if (kind === 'monocle') {
      const ex = xs[xs.length - 1]; // the eye nearer the front
      ctx.strokeStyle = '#d9a520'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(ex + R * 0.7, R * 0.7); ctx.quadraticCurveTo(ex + R + 2.5, R + 4, ex + R * 0.6, R + 7.5); ctx.stroke(); // its chain
      ctx.beginPath(); ctx.arc(ex, 0, R, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(); ctx.strokeStyle = '#d9a520'; ctx.lineWidth = 1.4; ctx.stroke();
    } else if (kind === 'patch') {
      if (side) { // one eye shows: the patch is flipped up onto the brow, so the eye still shows
        const py = -R - 1.6;
        ctx.strokeStyle = '#1b1b2b'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(-R * 0.6, py + 0.4); ctx.lineTo(-R - 5, py - 0.8); ctx.moveTo(R * 0.7, py + 0.2); ctx.lineTo(R + 1.6, py + 1.4); ctx.stroke(); // its strap
        ctx.save(); ctx.translate(0, py); ctx.rotate(-0.12);
        ctx.fillStyle = '#1b1b2b'; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.95, R * 0.55, 0, 0, TAU); ctx.fill();
        ctx.restore();
      } else { // two eyes: the patch goes over one and the other still shows
        const ex = xs[0];
        ctx.strokeStyle = '#1b1b2b'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(ex - R - 3, -R * 0.9); ctx.lineTo(ex + R * 0.6, -R * 0.5); ctx.stroke();
        ctx.fillStyle = '#1b1b2b'; ctx.beginPath(); ctx.ellipse(ex, 0.2, R * 0.95, R * 0.85, 0, 0, TAU); ctx.fill();
        showPupil = xs.slice(1);
      }
    } else if (kind === 'goggles') { // swim goggles: thick teal rims and a strap
      arms('#2b2440', 1.5, 0);
      lens(circle(R * 1.08), 'rgba(127,227,255,0.3)', '#19a8a0', 2);
    } else if (kind === 'snorkel') { // a diving mask round the eye(s), with a snorkel tube at the back
      const w = side ? R * 1.2 : g + R * 1.05, h = R * 1.1, tx = side ? -w - 1.3 : w + 1.3;
      ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(tx, h * 0.4); ctx.lineTo(tx, -h - 6); ctx.stroke();
      ctx.fillStyle = '#ffd95e'; ctx.beginPath(); ctx.arc(tx, -h - 7, 1.7, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#2b2440'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w - 3.5, -0.8); if (!side) { ctx.moveTo(w, 0); ctx.lineTo(w + 3.5, -0.8); } ctx.stroke();
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-w, -h, w * 2, h + low, low * 0.9); else ctx.rect(-w, -h, w * 2, h + low);
      ctx.fillStyle = 'rgba(190,240,255,0.3)'; ctx.fill(); ctx.strokeStyle = '#ff5fa2'; ctx.lineWidth = 1.9; ctx.stroke();
    } else if (kind === '3d') { // paper 3D glasses: a white frame, one red lens and one blue
      arms('#ffffff', 1.4, -R * 0.5);
      xs.forEach((ex, i) => {
        const bot = Math.min(R * 0.85, low);
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(ex - R, -R * 0.95, R * 2, R * 0.95 + bot, 1); else ctx.rect(ex - R, -R * 0.95, R * 2, R * 0.95 + bot);
        ctx.fillStyle = side || i ? 'rgba(60,190,255,0.3)' : 'rgba(255,70,80,0.3)'; ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
      });
    } else if (kind === 'cateye') { // pink cat-eye glasses, swept up at the outer corners
      arms('#e0408f', 1.1, -0.4);
      for (const ex of xs) {
        const s2 = side ? -1 : Math.sign(ex) || 1, r = R; // s2: the outer side
        ctx.beginPath(); ctx.moveTo(ex - s2 * r * 0.25, -r * 0.8);
        ctx.quadraticCurveTo(ex + s2 * r * 0.9, -r * 1.0, ex + s2 * r * 1.35, -r * 1.25);
        ctx.quadraticCurveTo(ex + s2 * r * 1.15, r * 0.95, ex, r * 0.9);
        ctx.quadraticCurveTo(ex - s2 * r * 1.05, r * 0.85, ex - s2 * r * 1.0, -r * 0.1);
        ctx.quadraticCurveTo(ex - s2 * r * 0.85, -r * 0.75, ex - s2 * r * 0.25, -r * 0.8);
        ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(); ctx.strokeStyle = '#e0408f'; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }
    if (!o.dead && !o.bare) for (const ex of showPupil) { // the pupil and its highlight, on top of the lens
      ctx.fillStyle = '#2b2440'; E(ctx, ex, 0, er, er * 1.12 * blink);
      if (blink === 1) { ctx.fillStyle = '#ffffff'; E(ctx, ex + er * 0.3, -er * 0.38, er * 0.32, er * 0.32); }
    }
    ctx.restore();
  }

  function aura(ctx, f, P, t) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 40);
    g.addColorStop(0, P.glow + (0.3 + f.rings * 0.08) + ')');
    g.addColorStop(1, P.glow + '0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.fill();

    for (let i = 0; i < f.rings; i++) {
      ctx.strokeStyle = P.glow + (0.35 - i * 0.08) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 30 + i * 5, 11 + i * 3, 0.5 * (i % 2 ? -1 : 1) + Math.sin(t + i) * 0.15, 0, TAU);
      ctx.stroke();
    }
    for (let i = 0; i < f.sparks; i++) {
      const a = t * 1.4 + (i * TAU) / f.sparks;
      const x = Math.cos(a) * 30, y = Math.sin(a) * 26;
      const s = 2.2 + Math.sin(t * 4 + i) * 0.7;
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.9;
      if (f.spark === 'star') { starPath(ctx, x, y, s * 1.5); ctx.fill(); }
      else if (f.spark === 'bubble') {
        ctx.globalAlpha = 0.6; ctx.strokeStyle = P.d; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.stroke();
      } else if (f.spark === 'flame') {
        ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.quadraticCurveTo(x + s * 1.3, y, x, y + s); ctx.quadraticCurveTo(x - s * 1.3, y, x, y - s * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function fillBody(ctx, path, f, P, y0, y1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, P.a); g.addColorStop(1, P.b);
    ctx.fillStyle = g;
    path(); ctx.fill();
    ctx.save(); path(); ctx.clip(); pattern(ctx, f, P); ctx.restore();
  }
  function shine(ctx, x, y) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(x, y, 4.5, 2.6, -0.6, 0, TAU); ctx.fill();
  }
  function wavy(ctx, x, y, len, t, phase, amp, lean) {
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let s = 1; s <= 5; s++) {
      const k = s / 5;
      ctx.lineTo(x + Math.sin(t * 6 + phase + s * 1.1) * amp * k - lean * k, y + len * k);
    }
    ctx.stroke();
  }

  // ---------- small effects ----------
  // A four-pointed glint.
  function glint(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, rr = i % 2 ? r * 0.24 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }
  // ---------- body types ----------
  // Small drawing helpers: a filled ellipse, and a filled polygon.
  const E = (ctx, x, y, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fill(); };
  const T = (ctx, ...pts) => {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath(); ctx.fill();
  };
  // A paler underside, drawn inside the body shape.
  function belly(ctx, path, color, x, y, rx, ry, alpha) {
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = color; ctx.globalAlpha = alpha || 0.5; E(ctx, x, y, rx, ry);
    ctx.restore();
  }
  function headBall(ctx, P, x, y, r) {
    const hg = ctx.createLinearGradient(0, y - r, 0, y + r);
    hg.addColorStop(0, P.a); hg.addColorStop(1, P.b);
    ctx.fillStyle = hg; E(ctx, x, y, r, r);
  }

  // Mochi the moon jellyfish, flat style, seen from the front: 0 baby, 1 juvenile,
  // 2 adult, 3 crown. A pale see-through pink bell. Baby: a little round bell with
  // three stubby tentacles. Juvenile: a frilled rim with a fringe of many short fine
  // tentacles. Adult: the moon jelly's four horseshoe rings on top of the bell, and
  // two ruffled arms in the middle. Crown: a small crown.
  function flatJelly(ctx, f, t, o) {
    const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
    const W = [12, 15, 18, 20][T], H = [12, 14.5, 17, 19][T], rim = 3;
    const BELL = '#ffc9df', DEEP = '#f590bf', TENT = '#ffd9e8', RING = '#ec86b9', INK = '#2b2440';
    const pulse = 1 + Math.sin(t * 3) * 0.035, sw = (o.tilt || 0) * 8;
    const n = [3, 11, 13, 15][T], len = [7, 7, 8, 9][T];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = TENT; ctx.lineWidth = [3, 1.4, 1.4, 1.4][T]; // tentacles, behind the bell: a short fine fringe once grown
    for (let i = 0; i < n; i++) {
      const x0 = (i - (n - 1) / 2) * ((W * (T ? 1.9 : 1.6)) / (n - 1 || 1)), L = len * (i % 2 ? 0.8 : 1);
      ctx.beginPath(); ctx.moveTo(x0, rim);
      for (let s = 1; s <= 6; s++) {
        const k = s / 6;
        ctx.lineTo(x0 + Math.sin(t * 3 + i * 1.3 + k * 4) * 1.6 * k - sw * k, rim + L * k);
      }
      ctx.stroke();
    }
    if (T >= 2) { // ruffled arms: rows of soft round lobes
      ctx.fillStyle = DEEP;
      for (const sd of [-1, 1]) {
        const ax = sd * W * 0.18, al = [0, 0, 15, 18][T];
        for (let s = 0; s <= 6; s++) {
          const k = s / 6, r = 3.2 - k * 1.6;
          E(ctx, ax + Math.sin(t * 2.6 + k * 4 + sd) * 2 * k - sw * k + sd * k * 2, rim + 1 + k * al, r, r);
        }
      }
    }
    ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse); // the bell
    ctx.fillStyle = BELL; ctx.beginPath(); ctx.moveTo(W, 0);
    ctx.bezierCurveTo(W * 1.02, -H * 1.3, -W * 1.02, -H * 1.3, -W, 0);
    if (T === 0) ctx.quadraticCurveTo(0, 3.5, W, 0);
    else { // a frilled rim of little scallops
      const m = [0, 5, 6, 7][T];
      for (let i = 0; i < m; i++) { const x1 = -W + ((i + 1) * 2 * W) / m; ctx.quadraticCurveTo(x1 - W / m, 5.5, x1, 0); }
    }
    ctx.fill();
    if (T >= 2) { // the four horseshoe rings showing through the top of the bell
      ctx.strokeStyle = RING; ctx.lineWidth = 1.5;
      const cy = -H * 0.7; // a little four-leaf clover in the middle of the bell
      for (const [dx, dy] of [[-2.3, -1.9], [2.3, -1.9], [-2.3, 1.7], [2.3, 1.7]]) { ctx.beginPath(); ctx.ellipse(dx, cy + dy, 1.9, 1.6, 0, 0, TAU); ctx.stroke(); }
    }
    ctx.restore();
    const top = rim - H * 0.98 * pulse;
    if (T === 3 && !o.noCrown) { // a small plain crown on top of the bell (a hat replaces it)
      ctx.save(); ctx.translate(0, top + 1.5); ctx.fillStyle = '#ffc83d';
      crownShape(ctx);
      ctx.restore();
    }
    jellyFace(ctx, W * 0.32, rim - H * 0.42 * pulse, t, o, { T, er: 2.3, cheek: 'rgba(255,90,140,0.4)' }); // face
    return [0, top - 1];
  }

  const BODY = {
    jelly(ctx, f, P, t, o) {
      if (f.flat) return flatJelly(ctx, f, t, o);
      const n = 5 + f.grow;
      ctx.lineCap = 'round'; ctx.lineWidth = 2.6;
      for (let i = 0; i < n; i++) {
        const tx = (i - (n - 1) / 2) * (34 / n);
        ctx.strokeStyle = i % 2 ? P.d : P.c;
        wavy(ctx, tx, 4, (i % 2 ? 20 : 26) * (1 + f.grow * 0.12), t, i * 1.3, 3.5, (o.tilt || 0) * 10);
      }
      if (f.grow >= 1) {
        ctx.fillStyle = P.c;
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-16 + i * 8, 7, 4.6, 0, TAU); ctx.fill(); }
      }
      const path = () => {
        ctx.beginPath(); ctx.moveTo(-19, 6); ctx.bezierCurveTo(-21, -26, 21, -26, 19, 6);
        for (let i = 0; i < 4; i++) { const x0 = 19 - i * 9.5; ctx.quadraticCurveTo(x0 - 4.75, 0, x0 - 9.5, 6); }
        ctx.closePath();
      };
      fillBody(ctx, path, f, P, -20, 8);
      shine(ctx, -8, -12);
      face(ctx, 0.5, -3.5, 6.5, o, t, P);
      return [0, -19];
    },

    // A staged pet in the flat style: f.tier picks the stage (0 baby, 1 juvenile,
    // 2 adult, 3 royal) and each stage is its own drawing. Solid colours, simple
    // rounded shapes, and no outlines, gradients, shine or glow.
    clownfish(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow)), royal = T === 3;
      const L = [13, 16, 19, 21][T], Hh = [11, 12.5, 14, 15][T];
      const OR = '#ff8a3d', OD = '#f0681f', WH = '#ffffff', INK = '#2b2440';
      const wag = Math.sin(t * 6) * 0.22;

      const tw = [8, 10, 12, 17][T], th = [7, 9, 11, 15][T]; // tail: a soft rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = OD;
      ctx.beginPath(); ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(-tw * 0.4, -th * 1.25, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 0.55, 0, -tw, th * 0.8);
      ctx.quadraticCurveTo(-tw * 0.4, th * 1.25, 3, 0); ctx.fill();
      ctx.restore();

      const dh = [4, 7, 9, 14][T]; // back fin: a low bump that grows, with a dip once adult
      ctx.fillStyle = OD;
      ctx.beginPath(); ctx.moveTo(-L * 0.5, -Hh * 0.6); ctx.quadraticCurveTo(-L * 0.3, -Hh - dh * 1.3, L * 0.05, -Hh - dh * 0.5);
      if (T >= 2) { ctx.quadraticCurveTo(L * 0.12, -Hh - dh * 0.1, L * 0.2, -Hh - dh * 0.6); ctx.quadraticCurveTo(L * 0.42, -Hh - dh * 0.5, L * 0.45, -Hh * 0.6); }
      else ctx.quadraticCurveTo(L * 0.35, -Hh - dh * 0.3, L * 0.4, -Hh * 0.6);
      ctx.closePath(); ctx.fill();
      if (T >= 1) { // belly fin
        const d = [0, 5, 7, 10][T];
        ctx.fillStyle = OD; ctx.beginPath(); ctx.moveTo(-L * 0.3, Hh * 0.7); ctx.quadraticCurveTo(-L * 0.25, Hh + d * 1.2, L * 0.08, Hh * 0.75); ctx.closePath(); ctx.fill();
      }

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = OR; body(); ctx.fill();
      ctx.save(); body(); ctx.clip(); ctx.fillStyle = WH; // plain white bands: one, two, then three
      [[0.05], [0.18, -0.42], [0.22, -0.22, -0.66], [0.24, -0.2, -0.64]][T].forEach((bx, i) => {
        const x = bx * L, w = [5, 5, 5, 5.4][T] * (i === 2 ? 0.7 : 1);
        ctx.beginPath(); ctx.moveTo(x - w / 2, -Hh - 2); ctx.quadraticCurveTo(x - w / 2 + 2.5, 0, x - w / 2, Hh + 2);
        ctx.lineTo(x + w / 2, Hh + 2); ctx.quadraticCurveTo(x + w / 2 + 2.5, 0, x + w / 2, -Hh - 2); ctx.closePath(); ctx.fill();
      });
      ctx.restore();

      ctx.fillStyle = OD; // side fin
      ctx.save(); ctx.translate(-L * 0.08, Hh * 0.32); ctx.rotate(0.5 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.5, 4.2, 5, 5.6][T], [2.2, 2.6, 3, 3.3][T]); ctx.restore();

      headAt(ctx, L * 0.5, -Hh * 0.84, 0.42, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (royal && !o.noCrown) { // a small plain crown, sitting on its head
        ctx.save(); ctx.translate(L * 0.5, -Hh * 0.84); ctx.rotate(0.42);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.56, 0.6, 0.63, 0.64][T], ey = -Hh * 0.12, er = 2.6, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // a simple face
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 2.2); ctx.lineTo(ex + 2.2, ey + 2.2); ctx.moveTo(ex + 2.2, ey - 2.2); ctx.lineTo(ex - 2.2, ey + 2.2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ex + er + 1.8, ey + er + 0.6, 1.8, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.2, ey + er + 2.8, 1.8, 1.3); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);

      return [L * 0.1, -Hh - 1];
    },

    // Blue tang, flat style, side view. Real blue tangs are yellow when tiny, so
    // Baby is a little yellow fish; Juvenile turns blue with a yellow tail; Adult
    // gets the black 'palette' marking; Royal gets a small plain crown.
    bluetang(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow)), baby = T === 0;
      const L = [13, 16, 19, 21][T], Hh = [11.5, 13.5, 15.5, 16.5][T];
      const BLUE = '#3f7cf0', BLUED = '#2450c2', YEL = '#ffd23f', YELD = '#f7b21a', BLK = '#26243c', WH = '#ffffff', INK = '#2b2440';
      const body = baby ? YEL : BLUE, fin = baby ? YELD : BLUED;
      const wag = Math.sin(t * 6) * 0.2;

      const tw = [7, 9, 11, 12][T], th = [8, 10, 12, 13][T]; // tail: a crescent
      ctx.save(); ctx.translate(-L + 2, 0); ctx.rotate(wag);
      ctx.fillStyle = baby ? YELD : YEL;
      ctx.beginPath(); ctx.moveTo(2, -2.5);
      ctx.quadraticCurveTo(-tw * 0.5, -th * 0.6, -tw, -th); ctx.quadraticCurveTo(-tw * 0.55, 0, -tw, th);
      ctx.quadraticCurveTo(-tw * 0.5, th * 0.6, 2, 2.5); ctx.closePath(); ctx.fill();
      ctx.restore();

      const fh = [3, 4.5, 5.5, 6.5][T]; // long fins along the back and the belly
      ctx.fillStyle = fin;
      ctx.beginPath(); ctx.moveTo(-L * 0.85, -Hh * 0.45);
      ctx.quadraticCurveTo(-L * 0.4, -Hh - fh * 1.4, L * 0.35, -Hh * 0.75); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-L * 0.85, Hh * 0.45);
      ctx.quadraticCurveTo(-L * 0.35, Hh + fh * 1.1, L * 0.2, Hh * 0.8); ctx.closePath(); ctx.fill();

      const path = () => { // a tall oval with a small snout at the front
        ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU);
        ctx.moveTo(L * 0.7, Hh * 0.1); ctx.ellipse(L * 0.86, Hh * 0.12, L * 0.2, Hh * 0.3, 0, 0, TAU);
      };
      ctx.fillStyle = body; path(); ctx.fill();
      if (T >= 2) { // the black 'palette' marking, with a blue patch inside it
        ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); ctx.clip();
        ctx.fillStyle = BLK;
        ctx.beginPath();
        ctx.moveTo(L * 0.36, -Hh * 0.5);
        ctx.quadraticCurveTo(-L * 0.2, -Hh * 0.78, -L * 1.05, -Hh * 0.3);
        ctx.lineTo(-L * 1.05, Hh * 0.22);
        ctx.quadraticCurveTo(-L * 0.6, Hh * 0.4, -L * 0.15, Hh * 0.02);
        ctx.quadraticCurveTo(L * 0.15, -Hh * 0.22, L * 0.36, -Hh * 0.5);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = BLUE; E(ctx, -L * 0.52, -Hh * 0.12, L * 0.26, Hh * 0.13, -0.08);
        ctx.restore();
      }

      ctx.fillStyle = baby ? YELD : YEL; // side fin
      ctx.save(); ctx.translate(L * 0.2, Hh * 0.42); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.4, 4.2, 5, 5.4][T], [2.1, 2.6, 3, 3.2][T]); ctx.restore();

      headAt(ctx, L * 0.42, -Hh * 0.9, 0.38, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.42, -Hh * 0.9); ctx.rotate(0.38);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.5, 0.55, 0.58, 0.6][T], ey = -Hh * 0.2, er = 2.5, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 2.2); ctx.lineTo(ex + 2.2, ey + 2.2); ctx.moveTo(ex + 2.2, ey - 2.2); ctx.lineTo(ex - 2.2, ey + 2.2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(L * 0.9, Hh * 0.12, 1.7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 3, 1.8, 1.3); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.1, -Hh - 1];
    },

    // Royal gramma, flat style, side view: a purple front and a yellow back.
    // Baby: a little two-tone fish. Juvenile: long flowing fins. Adult: the black
    // spot at the front of its back fin. Regal: a small plain crown.
    gramma(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [9.5, 10.5, 11.5, 12.5][T];
      const PUR = '#b05cf0', PURD = '#8a3ad2', YEL = '#ffd23f', YELD = '#f2a516', BLK = '#26243c', WH = '#ffffff', INK = '#2b2440';
      const wag = Math.sin(t * 6) * 0.2, cut = -L * 0.12; // where purple turns to yellow
      const split = (path, front, back) => { // fill a shape yellow behind the cut and purple in front of it
        ctx.fillStyle = back; path(); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.moveTo(cut + Hh * 0.25, -60); ctx.lineTo(cut - Hh * 0.25, 60); ctx.lineTo(80, 60); ctx.lineTo(80, -60); ctx.closePath(); ctx.clip();
        ctx.fillStyle = front; path(); ctx.fill(); ctx.restore();
      };

      const tw = [7, 9, 11, 12][T], th = [6, 8, 9.5, 10.5][T]; // tail: a soft rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = YELD;
      ctx.beginPath(); ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.75); ctx.quadraticCurveTo(-tw * 1.15, 0, -tw, th * 0.75);
      ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); ctx.fill();
      ctx.restore();

      const dh = [2.5, 5, 6, 7][T], tr = [0, 5, 7, 8][T]; // back and belly fins; from Juvenile they trail back past the body
      const dorsal = () => {
        ctx.beginPath(); ctx.moveTo(L * 0.38, -Hh * 0.8);
        ctx.quadraticCurveTo(L * 0.2, -Hh - dh, 0, -Hh - dh);
        ctx.quadraticCurveTo(-L * 0.3, -Hh - dh * 1.02, -L * 0.55, -Hh * 0.8 - dh * 0.95);
        ctx.quadraticCurveTo(-L * 0.85, -Hh * 0.6 - dh * 0.5, -L * 0.9 - tr, -Hh * 0.35);
        ctx.lineTo(-L * 0.7, -Hh * 0.5); ctx.closePath();
      };
      split(dorsal, PURD, YELD);
      if (T >= 1) {
        const anal = () => {
          ctx.beginPath(); ctx.moveTo(-L * 0.05, Hh * 0.85);
          ctx.quadraticCurveTo(-L * 0.25, Hh + dh * 0.7, -L * 0.5, Hh * 0.75 + dh * 0.8);
          ctx.quadraticCurveTo(-L * 0.8, Hh * 0.55 + dh * 0.4, -L * 0.9 - tr, Hh * 0.35);
          ctx.lineTo(-L * 0.7, Hh * 0.5); ctx.closePath();
        };
        split(anal, PURD, YELD);
        ctx.fillStyle = PURD; // long belly fin under the chest
        ctx.save(); ctx.translate(L * 0.3, Hh * 0.8); ctx.rotate(0.35 + Math.sin(t * 4) * 0.12);
        ctx.beginPath(); ctx.moveTo(-2.2, 0); ctx.quadraticCurveTo(-2, dh * 1.1, -5, dh * 1.5); ctx.quadraticCurveTo(1.5, dh * 0.8, 2.5, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      if (T >= 2) { ctx.fillStyle = BLK; E(ctx, L * 0.14, -Hh - dh * 0.3, 1.9, 1.9); } // the black spot on the back fin

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      split(body, PUR, YEL);

      ctx.fillStyle = PURD; // side fin
      ctx.save(); ctx.translate(L * 0.15, Hh * 0.3); ctx.rotate(0.5 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.2, 3.8, 4.5, 4.9][T], [2, 2.3, 2.7, 2.9][T]); ctx.restore();

      headAt(ctx, L * 0.55, -Hh * 0.92, 0.4, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.55, -Hh * 0.92); ctx.rotate(0.4);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.56, 0.6, 0.63, 0.64][T], ey = -Hh * 0.15, er = 2.5, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 2.2); ctx.lineTo(ex + 2.2, ey + 2.2); ctx.moveTo(ex + 2.2, ey - 2.2); ctx.lineTo(ex - 2.2, ey + 2.2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ex + er + 1.8, ey + er + 0.8, 1.7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,140,190,0.6)'; E(ctx, ex - 1.4, ey + er + 2.8, 1.8, 1.3); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.15, -Hh - 1];
    },

    // Banggai cardinalfish, flat style, side view: a silver fish with bold black
    // bars and tall pointed fins. Baby: one bar. Juvenile: a second bar through
    // the eye and tall fins. Adult: the third bar and its white dots. Royal: a crown.
    banggai(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [11, 13, 14.5, 15.5][T];
      const SIL = '#d5ddea', FIN = '#b8c4d6', BLK = '#2f2d45', WH = '#ffffff', INK = '#2b2440';
      const wag = Math.sin(t * 6) * 0.2, sway = Math.sin(t * 3) * 0.06;
      const dots = (pts) => { if (T < 2) return; ctx.fillStyle = WH; for (const [x, y, r] of pts) E(ctx, x, y, r || 1.1, r || 1.1); };

      const tw = [7, 9, 11, 12][T], th = [7, 9, 11, 12][T]; // tail: forked
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = FIN;
      ctx.beginPath(); ctx.moveTo(3, -2.5);
      ctx.quadraticCurveTo(-tw * 0.5, -th * 0.7, -tw - 1, -th); ctx.quadraticCurveTo(-tw * 0.55, 0, -tw - 1, th);
      ctx.quadraticCurveTo(-tw * 0.5, th * 0.7, 3, 2.5); ctx.closePath(); ctx.fill();
      ctx.restore();

      const d1 = [4, 10, 13, 14][T], d2 = [3, 9, 13, 14.5][T], sweep = [0, 4, 7, 8][T]; // tall fins on the back and belly
      ctx.fillStyle = BLK; // the first back fin, dark and pointed
      ctx.save(); ctx.translate(L * 0.18, -Hh * 0.85); ctx.rotate(sway);
      ctx.beginPath(); ctx.moveTo(-L * 0.22, 2); ctx.quadraticCurveTo(-L * 0.05, -d1 * 0.6, -2, -d1); ctx.quadraticCurveTo(L * 0.06, -d1 * 0.4, L * 0.16, 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = FIN; // the second back fin and the belly fin, sweeping back
      for (const sd of [-1, 1]) {
        const d = sd < 0 ? d2 : d2 * 0.9;
        ctx.save(); ctx.translate(-L * 0.25, sd * Hh * 0.8); ctx.rotate(-sd * sway);
        ctx.beginPath(); ctx.moveTo(L * 0.12, 0); ctx.quadraticCurveTo(L * 0.05, sd * d, -L * 0.25 - sweep, sd * (d + 1));
        ctx.quadraticCurveTo(-L * 0.25, sd * d * 0.4, -L * 0.42, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = SIL; body(); ctx.fill();
      const ex = L * [0.55, 0.58, 0.6, 0.6][T], ey = -Hh * 0.18, er = 2.4;
      ctx.save(); body(); ctx.clip(); ctx.fillStyle = BLK; // bold black bars: one, then through the eye, then at the tail
      const ww = [5.5, 5.5, 6, 6.4][T];
      const bars = [[-L * 0.02], [-L * 0.12, ex], [-L * 0.15, ex, -L * 0.74], [-L * 0.15, ex, -L * 0.74]][T];
      for (const bx of bars) { const w = bx === ex ? ww + 1.5 : ww; // the bar through the eye is a little wider so the eye sits inside it
        ctx.beginPath(); ctx.moveTo(bx - w / 2 + 1, -Hh - 2); ctx.quadraticCurveTo(bx - w / 2 - 1, 0, bx - w / 2 + 1, Hh + 2);
        ctx.lineTo(bx + w / 2 + 1, Hh + 2); ctx.quadraticCurveTo(bx + w / 2 - 1, 0, bx + w / 2 + 1, -Hh - 2); ctx.closePath(); ctx.fill();
      }
      dots([[-L * 0.3, -Hh * 0.35], [-L * 0.45, Hh * 0.1], [-L * 0.28, Hh * 0.45], [-L * 0.52, -Hh * 0.45], [-L * 0.2, Hh * 0.05], [-L * 0.48, Hh * 0.55]]);
      ctx.restore();

      ctx.fillStyle = BLK; // long dark fin under the chest
      ctx.save(); ctx.translate(L * 0.3, Hh * 0.78); ctx.rotate(0.3 + Math.sin(t * 4) * 0.12);
      const pl = [3, 7, 9, 10][T];
      ctx.beginPath(); ctx.moveTo(-2.2, 0); ctx.quadraticCurveTo(-2, pl, -4.5, pl * 1.3); ctx.quadraticCurveTo(1.5, pl * 0.7, 2.5, 0); ctx.closePath(); ctx.fill();
      dots([[-1.6, pl * 0.6, 0.9], [-3.2, pl * 1.05, 0.9]]);
      ctx.restore();
      ctx.fillStyle = FIN; // side fin
      ctx.save(); ctx.translate(L * 0.0, Hh * 0.25); ctx.rotate(0.5 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.4, 4, 4.8, 5.2][T], [2.1, 2.5, 2.9, 3.1][T]); ctx.restore();

      headAt(ctx, L * 0.6, -Hh * 0.82, 0.45, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.6, -Hh * 0.82); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, ringed in white so it shows on the black bar
      ctx.fillStyle = T >= 1 ? WH : SIL; E(ctx, ex, ey, er + 1.2, er + 1.2);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      if (!o.dead) { ctx.beginPath(); ctx.arc(L * 0.86, Hh * 0.18, 1.7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, L * 0.8, Hh * 0.42, 1.8, 1.3); // cheek, in front of the bar
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1.2, blink]);
      return [L * 0.15, -Hh - 1];
    },

    // Firefish, flat style, side view: a slim fish with a yellow head, a cream
    // body and a fiery orange-red back end. Baby: a little slim fish. Juvenile:
    // the tall spike fin it flicks. Adult: long red fins at the back. Royal: a crown.
    firefish(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [7.5, 8.5, 9.5, 10][T];
      const HEAD = '#ffe08a', CREAM = '#fff0dc', PEACH = '#ffad73', RED = '#ff5a3c', REDD = '#e8432e', SPK = '#ffd166', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2;

      const tw = [6, 8, 10, 11][T], th = [5.5, 7, 8.5, 9][T]; // tail: a soft rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = RED;
      ctx.beginPath(); ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.2, 0, -tw, th * 0.8);
      ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); ctx.fill();
      ctx.restore();

      const rh = [2, 3, 7, 8][T], rl = [0, 0, 5, 6][T]; // fins at the back: low, then long and red from Adult
      ctx.fillStyle = T >= 2 ? REDD : PEACH;
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(-L * 0.05, sd * Hh * 0.8);
        ctx.quadraticCurveTo(-L * 0.35, sd * (Hh + rh * 1.1), -L * 0.8 - rl, sd * (Hh * 0.55 + rh * 0.6));
        ctx.lineTo(-L * 0.75, sd * Hh * 0.35); ctx.closePath(); ctx.fill();
      }

      if (T >= 1) { // the tall spike fin, with a red tip, flicking now and then
        const sh = [0, 15, 18, 19][T], flick = Math.sin(t * 2.2) > 0.85 ? -0.35 : Math.sin(t * 2) * 0.06;
        ctx.save(); ctx.translate(L * 0.14, -Hh * 0.82); ctx.rotate(-0.22 + flick);
        const spike = () => { ctx.beginPath(); ctx.moveTo(-2.6, 1.5); ctx.quadraticCurveTo(-1.6, -sh * 0.55, -2.4, -sh); ctx.quadraticCurveTo(-1.2, -sh * 1.04, -0.4, -sh * 0.92); ctx.quadraticCurveTo(0.6, -sh * 0.45, 2.6, 1.5); ctx.closePath(); };
        ctx.fillStyle = SPK; spike(); ctx.fill();
        ctx.save(); spike(); ctx.clip(); ctx.fillStyle = RED; ctx.fillRect(-5, -sh - 2, 10, sh * 0.32 + 2); ctx.restore();
        ctx.restore();
      } else { // just a small bump for now
        ctx.fillStyle = SPK; ctx.beginPath(); ctx.moveTo(L * 0.1, -Hh * 0.8); ctx.quadraticCurveTo(L * 0.25, -Hh - 4, L * 0.4, -Hh * 0.75); ctx.closePath(); ctx.fill();
      }

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = CREAM; body(); ctx.fill();
      ctx.save(); body(); ctx.clip(); // colour steps from head to tail
      ctx.fillStyle = HEAD; ctx.beginPath(); ctx.moveTo(L * 0.38, -Hh - 1); ctx.quadraticCurveTo(L * 0.26, 0, L * 0.38, Hh + 1); ctx.lineTo(L + 1, Hh + 1); ctx.lineTo(L + 1, -Hh - 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(-L * 0.3, -Hh - 1); ctx.quadraticCurveTo(-L * 0.45, 0, -L * 0.3, Hh + 1); ctx.lineTo(-L - 1, Hh + 1); ctx.lineTo(-L - 1, -Hh - 1); ctx.closePath(); ctx.fill();
      ctx.restore();

      ctx.fillStyle = PEACH; // side fin
      ctx.save(); ctx.translate(L * 0.22, Hh * 0.3); ctx.rotate(0.5 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3, 3.5, 4.1, 4.4][T], [1.8, 2.1, 2.4, 2.6][T]); ctx.restore();

      headAt(ctx, L * 0.62, -Hh * 0.88, 0.45, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown, just in front of the spike (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.62, -Hh * 0.88); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.6, 0.64, 0.66, 0.67][T], ey = -Hh * 0.18, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ex + er + 1.7, ey + er + 0.6, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.2, ey + er + 2.4, 1.6, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.55, -Hh - 1];
    },

    // Blenny, flat style, side view: a sage-green fish with a big round head,
    // eyes up high and a wide smile. Baby: a little round-headed fish. Juvenile:
    // the feathery tufts above its eye and a long back fin. Adult: soft spots. Royal: a crown.
    blenny(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [7.5, 8.5, 9.5, 10][T], R = Hh * 1.2;
      const BOD = '#a8cc8c', FIN = '#86ad6c', SPOT = '#7fa465', BEL = '#d6ebc4', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2, hx = L * 0.52; // the head is a big circle at the front

      const tw = [6, 8, 9, 10][T], th = [5, 6.5, 7.5, 8][T]; // tail: a soft rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = FIN;
      ctx.beginPath(); ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.2, 0, -tw, th * 0.8);
      ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); ctx.fill();
      ctx.restore();

      const dh = [2.5, 4.5, 5.5, 6][T]; // back fin: short on a baby, then running all along the back
      ctx.fillStyle = FIN; ctx.beginPath();
      if (T === 0) { ctx.moveTo(-L * 0.4, -Hh * 0.7); ctx.quadraticCurveTo(-L * 0.1, -Hh - dh * 1.2, L * 0.2, -Hh * 0.75); }
      else {
        ctx.moveTo(-L * 0.85, -Hh * 0.35);
        for (let i = 0; i <= 5; i++) { const x = -L * 0.75 + i * L * 0.19; ctx.quadraticCurveTo(x - L * 0.06, -Hh - dh * 1.3, x + L * 0.04, -Hh - dh * 0.55); }
        ctx.lineTo(L * 0.35, -Hh * 0.7);
      }
      ctx.closePath(); ctx.fill();

      const body = () => { ctx.beginPath(); ctx.ellipse(-L * 0.12, Hh * 0.05, L * 0.88, Hh, 0, 0, TAU); ctx.moveTo(hx + R, -Hh * 0.05); ctx.arc(hx, -Hh * 0.05, R, 0, TAU); };
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      ctx.fillStyle = BEL; E(ctx, L * 0.05, Hh * 1.05, L * 0.9, Hh * 0.38); // pale belly
      if (T >= 2) { ctx.fillStyle = SPOT; [[-0.6, -0.35, 1.6], [-0.35, 0.05, 1.9], [-0.1, -0.45, 1.7], [-0.75, 0.15, 1.3], [0.12, 0.0, 1.5], [-0.45, -0.6, 1.2]].forEach(([x, y, r]) => E(ctx, x * L, y * Hh, r, r)); }
      ctx.restore();

      ctx.fillStyle = FIN; // side fin
      ctx.save(); ctx.translate(L * 0.15, Hh * 0.35); ctx.rotate(0.6 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.2, 3.8, 4.4, 4.7][T], [2, 2.3, 2.6, 2.8][T]); ctx.restore();

      const ex = hx + R * 0.25, ey = -Hh * 0.05 - R * 0.42, er = 2.4, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, high on the head
      if (T >= 1) { // feathery tufts above the eye
        ctx.fillStyle = FIN;
        for (const [dx, h, a] of [[-1.2, [0, 5, 6, 6.5][T], -0.25], [1.4, [0, 4, 5, 5.5][T], 0.2]]) {
          ctx.save(); ctx.translate(ex + dx, ey - er - 0.5); ctx.rotate(a + Math.sin(t * 3 + dx) * 0.08);
          ctx.beginPath(); ctx.moveTo(-1, 0.5); ctx.lineTo(-0.6, -h); ctx.lineTo(0.6, -h); ctx.lineTo(1, 0.5); ctx.closePath(); ctx.fill();
          E(ctx, -1.2, -h * 0.55, 1.1, 0.7, -0.5); E(ctx, 1.2, -h * 0.75, 1.1, 0.7, 0.5); E(ctx, 0, -h, 1.2, 1.2);
          ctx.restore();
        }
      }
      headAt(ctx, hx - R * 0.55, -Hh * 0.05 - R * 0.82, -0.15, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown behind the tufts (a hat replaces it)
        ctx.save(); ctx.translate(hx - R * 0.55, -Hh * 0.05 - R * 0.82); ctx.rotate(-0.15);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
      }
      if (!o.dead) { // a wide smile on the blunt face
        ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(hx + R * 0.62, -Hh * 0.05 + R * 0.25, 2.3, 0.15 * Math.PI, 0.8 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 3.2, 1.8, 1.3); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [hx - R * 0.2, -Hh * 0.05 - R - (T >= 1 ? 3 : 0)];
    },

    // Mandarin fish, flat style, side view: a chunky bright-blue fish with a
    // big round head and orange squiggles. Baby: a little blue fish with orange
    // dots. Juvenile: the wavy orange lines and big fan fins. Adult: the tall
    // spiky sail on its back. Emperor: a small crown.
    mandarin(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [8, 9, 10, 10.5][T], R = Hh * 1.12;
      const BLU = '#3d86f2', BLUD = '#2a66cf', ORA = '#ff8a3d', ORAD = '#f26b1f', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2, hx = L * 0.45, hy = -Hh * 0.08;

      const tw = [6, 8, 9.5, 10.5][T], th = [5.5, 7, 8, 8.5][T]; // tail: a rounded fan, orange with a blue band
      ctx.save(); ctx.translate(-L + 3, Hh * 0.1); ctx.rotate(wag);
      const tail = () => { ctx.beginPath(); ctx.moveTo(3, 0); ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.25, 0, -tw, th * 0.8); ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); };
      ctx.fillStyle = ORA; tail(); ctx.fill();
      if (T >= 1) { ctx.save(); tail(); ctx.clip(); ctx.fillStyle = BLUD; ctx.fillRect(-tw * 0.75, -th * 2, tw * 0.3, th * 4); ctx.restore(); }
      ctx.restore();

      ctx.fillStyle = ORAD; // the low soft fin along the back
      ctx.beginPath(); ctx.moveTo(-L * 0.8, -Hh * 0.35); ctx.quadraticCurveTo(-L * 0.45, -Hh - [2.5, 4, 4.5, 5][T] * 1.3, -L * 0.05, -Hh * 0.8); ctx.closePath(); ctx.fill();
      if (T >= 2) { // the tall spiky sail
        const sh = [0, 0, 12, 13.5][T], sway = Math.sin(t * 2.5) * 0.05;
        ctx.save(); ctx.translate(L * 0.08, -Hh * 0.85); ctx.rotate(-0.15 + sway);
        ctx.fillStyle = ORAD;
        ctx.beginPath(); ctx.moveTo(-5, 2); ctx.quadraticCurveTo(-6, -sh * 0.75, -2, -sh); ctx.quadraticCurveTo(3, -sh * 1.05, 4.5, -sh * 0.55); ctx.quadraticCurveTo(5.5, -sh * 0.2, 5, 2); ctx.closePath(); ctx.fill(); // one tall rounded sail
        ctx.restore();
      }

      const body = () => { ctx.beginPath(); ctx.ellipse(-L * 0.12, Hh * 0.1, L * 0.88, Hh, 0, 0, TAU); ctx.moveTo(hx + R, hy); ctx.arc(hx, hy, R, 0, TAU); };
      ctx.fillStyle = BLU; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      if (T === 0) { ctx.fillStyle = ORA; [[-0.55, -0.2], [-0.25, 0.35], [-0.05, -0.35], [0.2, 0.4], [-0.75, 0.3]].forEach(([x, y]) => E(ctx, x * L, y * Hh, 1.5, 1.5)); }
      else { // wavy orange lines
        ctx.strokeStyle = ORA; ctx.lineWidth = [0, 2, 2.2, 2.3][T]; ctx.lineCap = 'round';
        const rows = T === 1 ? [-0.5, 0.05, 0.6] : [-0.62, -0.18, 0.26, 0.7];
        rows.forEach((ry, i) => {
          ctx.beginPath();
          for (let x = -L * 1.05; x <= hx - R * 0.55; x += 1.5) ctx.lineTo(x, ry * Hh + Hh * 0.05 + Math.sin(x * 0.55 + i * 1.7) * 1.4);
          ctx.stroke();
        });
      }
      ctx.restore();

      if (T >= 1) { // big fan fin under the chest, orange with a blue middle
        const fr = [0, 4.5, 5.5, 6][T];
        ctx.save(); ctx.translate(L * 0.2, Hh * 0.85); ctx.rotate(0.25 + Math.sin(t * 4) * 0.12);
        ctx.fillStyle = ORA; E(ctx, -1, fr * 0.7, fr * 0.75, fr);
        ctx.restore();
      }
      ctx.fillStyle = '#8fc0ff'; // side fin
      ctx.save(); ctx.translate(L * 0.05, Hh * 0.3); ctx.rotate(0.6 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.2, 3.8, 4.4, 4.7][T], [2, 2.3, 2.6, 2.8][T]); ctx.restore();

      headAt(ctx, hx + R * 0.15, hy - R * 0.95, 0.2, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown on the big head (a hat replaces it)
        ctx.save(); ctx.translate(hx + R * 0.15, hy - R * 0.95); ctx.rotate(0.2);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = hx + R * 0.3, ey = hy - R * 0.35, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, up high
      ctx.fillStyle = ORA; E(ctx, ex, ey, er + 1.1, er + 1.1); // an orange ring, as the real fish has
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(hx + R * 0.72, hy + R * 0.28, 1.6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,120,160,0.6)'; E(ctx, ex - 1, ey + er + 3.4, 1.8, 1.3); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1.1, blink]);
      return [hx, hy - R - 0.5];
    },

    // Emperor angelfish, flat style, side view: a round disc of a fish. Like the
    // real one, the young are navy with white rings and the grown-ups turn blue
    // with yellow stripes. Baby: one ring. Juvenile: rings all over and bigger fins.
    // Adult: yellow stripes, a dark eye mask and a yellow tail. Imperial: a crown.
    angel(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow)), adult = T >= 2;
      const L = [12, 15, 17.5, 19.5][T], Hh = [11, 13, 15, 16][T];
      const NAV = '#2c3f8e', NAVD = '#22316f', BLU = '#3b63d4', BLUD = '#2d4fb3', YEL = '#ffd23f', LBL = '#8fd0ff', MASK = '#1d275a', FACE = '#e3edff', INK = '#2b2440', WH = '#ffffff';
      const body1 = adult ? BLU : NAV, fin1 = adult ? BLUD : NAVD, wag = Math.sin(t * 6) * 0.2;

      const tw = [6, 7.5, 9, 10][T], th = [6, 7.5, 9, 9.5][T]; // tail: a rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = adult ? YEL : fin1;
      ctx.beginPath(); ctx.moveTo(3, 0); ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.2, 0, -tw, th * 0.8); ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); ctx.fill();
      ctx.restore();

      const fh = [3, 5.5, 6.5, 7][T]; // rounded back and belly fins that follow the body round
      ctx.fillStyle = fin1;
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * 0.25, sd * Hh * 0.85);
        ctx.quadraticCurveTo(-L * 0.25, sd * (Hh + fh * 1.3), -L * 0.85, sd * Hh * 0.35);
        ctx.lineTo(-L * 0.6, 0); ctx.closePath(); ctx.fill();
      }

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); ctx.moveTo(L * 0.7, Hh * 0.15); ctx.ellipse(L * 0.85, Hh * 0.15, L * 0.22, Hh * 0.32, 0, 0, TAU); };
      ctx.fillStyle = body1; body(); ctx.fill();
      const ex = L * [0.52, 0.55, 0.56, 0.57][T], ey = -Hh * 0.2, er = 2.4;
      ctx.save(); body(); ctx.clip();
      ctx.lineCap = 'round';
      if (!adult) { // white and pale-blue rings, centred toward the tail
        const rings = T === 0 ? [L * 0.75] : [L * 0.5, L * 0.85, L * 1.2]; // arcs around a point near the tail, as on the real young
        rings.forEach((r, i) => { ctx.strokeStyle = i % 2 ? LBL : WH; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(-L * 0.95, Hh * 0.05, r, 0, TAU); ctx.stroke(); });
      } else {
        ctx.strokeStyle = YEL; ctx.lineWidth = 1.7; // thin yellow stripes, gently slanted
        for (let y = -Hh * 1.1; y <= Hh * 1.1; y += 3.4) { ctx.beginPath(); ctx.moveTo(-L * 1.05, y + L * 0.18); ctx.quadraticCurveTo(-L * 0.2, y - 1, ex - 3, y - L * 0.08); ctx.stroke(); }
        ctx.fillStyle = LBL; ctx.fillRect(ex - 4.6, -Hh * 2, 9.2, Hh * 4); // the eye mask, edged in pale blue
        ctx.fillStyle = MASK; ctx.fillRect(ex - 3.6, -Hh * 2, 7.2, Hh * 4);
        ctx.fillStyle = NAVD; E(ctx, ex - 6.5, Hh * 0.35, 3.5, Hh * 0.55); // the dark patch behind the head
      }
      ctx.restore();

      ctx.fillStyle = adult ? YEL : LBL; // side fin
      ctx.save(); ctx.translate(L * 0.18, Hh * 0.35); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.2, 3.8, 4.4, 4.7][T], [2, 2.3, 2.6, 2.8][T]); ctx.restore();

      headAt(ctx, L * 0.42, -Hh * 0.9, 0.35, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.42, -Hh * 0.9); ctx.rotate(0.35);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, ringed in white so it shows on the dark body
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 1.1, er + 1.1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = FACE; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; // a pale smile, so it shows on the dark body
        ctx.beginPath(); ctx.arc(L * 0.88, Hh * 0.2, 1.7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,150,0.55)'; E(ctx, L * 0.78, Hh * 0.42, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1.1, blink]);
      return [L * 0.1, -Hh - 1];
    },

    // Seahorse, flat style, side view, upright: a coral seahorse with a long
    // snout and a curled tail. One drawing, scaled up stage by stage. Baby: a tiny
    // sea pony. Juvenile: pale rings across its belly and a longer curl. Adult:
    // little knobs along its back. Royal: a small crown.
    seahorse(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const s = [0.86, 1, 1.1, 1.18][T];
      const BOD = '#ff8f7a', DEEP = '#f0705c', LITE = '#ffc8b4', FIN = '#ffb39b', INK = '#2b2440', WH = '#ffffff';
      ctx.save(); ctx.scale(s, s); ctx.translate(0, -2); ctx.rotate(Math.sin(t * 2) * 0.05); // a gentle bob

      // the curled tail: soft round steps that get thinner and roll up
      ctx.fillStyle = DEEP;
      const curl = T === 0 ? 1.1 : 1.6, pts = [];
      for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([-1 - Math.sin(u * Math.PI) * 3 + u * 2, 8 + u * 10]); }
      for (let i = 0; i <= 22; i++) { const u = i / 22, a = Math.PI - u * Math.PI * curl, r = 4 - u * 2.6; pts.push([5 + Math.cos(a) * r, 18.5 - Math.sin(a) * r]); }
      pts.forEach(([x, y], i) => { const w = 3.4 - (i / pts.length) * 2.3; E(ctx, x, y, w, w); });

      ctx.fillStyle = FIN; // the little back fin, fluttering
      ctx.save(); ctx.translate(-6.5, 1); ctx.rotate(-0.3 + Math.sin(t * 12) * 0.15);
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(-6, -3, -5.5, 1); ctx.quadraticCurveTo(-5, 4, 0, 4); ctx.closePath(); ctx.fill();
      ctx.restore();

      const body = () => {
        ctx.beginPath(); ctx.moveTo(-2, -11);
        ctx.bezierCurveTo(-8.5, -6, -8.5, 6, -2, 9.5); ctx.bezierCurveTo(3.5, 11.5, 8.5, 4, 6.5, -4);
        ctx.bezierCurveTo(5.5, -8, 4.5, -10, 2, -11); ctx.closePath();
      };
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      ctx.fillStyle = LITE; E(ctx, 4.5, 1, 4, 9); // a paler belly
      if (T >= 1) { ctx.strokeStyle = BOD; ctx.lineWidth = 1.1; for (const y of [-5, -1.5, 2, 5.5]) { ctx.beginPath(); ctx.moveTo(-1, y - 1); ctx.quadraticCurveTo(4, y + 1.2, 9, y - 0.5); ctx.stroke(); } } // rings across the belly
      ctx.restore();
      if (T >= 2) { ctx.fillStyle = DEEP; [[-3.5, -9.2], [-6, -5.5], [-7.2, -1], [-7, 3.5], [-5, 7.3]].forEach(([x, y]) => E(ctx, x, y, 1.3, 1.3)); } // knobs along the back

      ctx.fillStyle = BOD; // the head and the long snout
      E(ctx, 2, -14.5, 5.6, 5, -0.2);
      ctx.strokeStyle = BOD; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6, -14.3); ctx.lineTo(12.2, -13.2); ctx.stroke();
      ctx.fillStyle = DEEP; E(ctx, 0.5, -19.2, 2.2, 1.6, -0.3); // a small bump on top of the head

      headAt(ctx, 0.5, -20, -0.1, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(0.5, -20); ctx.rotate(-0.1);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = 2.6, ey = -15.2, er = 2.1, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.1; // a tiny smile at the end of the snout
        ctx.beginPath(); ctx.arc(11.6, -13.2, 1.3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,90,130,0.45)'; E(ctx, 3.2, -11.6, 1.7, 1.2); // cheek
      ctx.restore();
      lastFace = faceAt(ctx, [ex * s, ey * s, 0, s, true, er, 0, blink]);
      return [0.5 * s, (-20 - 2) * s];
    },

    // Yellow tang, flat style, side view: a bright yellow disc with a pointed
    // snout. Baby: a little round yellow fish. Juvenile: the tall back and belly
    // fins that make it a tall disc. Adult: the white spine by its tail. Royal: a crown.
    yellowtang(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [12, 14.5, 17, 19][T], Hh = [11, 12.5, 14, 15][T];
      const YEL = '#ffd23f', YELD = '#f3b510', WH = '#ffffff', INK = '#2b2440';
      const wag = Math.sin(t * 6) * 0.2;

      const tw = [7, 9, 10.5, 11.5][T], th = [7, 9.5, 11, 12][T]; // tail: a crescent
      ctx.save(); ctx.translate(-L + 2, 0); ctx.rotate(wag);
      ctx.fillStyle = YELD;
      ctx.beginPath(); ctx.moveTo(2, -2.5);
      ctx.quadraticCurveTo(-tw * 0.5, -th * 0.6, -tw, -th); ctx.quadraticCurveTo(-tw * 0.55, 0, -tw, th);
      ctx.quadraticCurveTo(-tw * 0.5, th * 0.6, 2, 2.5); ctx.closePath(); ctx.fill();
      ctx.restore();

      const fh = [2.5, 9, 10.5, 11][T]; // back and belly fins: low on a baby, then tall
      ctx.fillStyle = YELD;
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * 0.35, sd * Hh * 0.8);
        ctx.quadraticCurveTo(-L * 0.2, sd * (Hh + fh * 1.6), -L * 0.88, sd * Hh * 0.3);
        ctx.lineTo(-L * 0.6, 0); ctx.closePath(); ctx.fill();
      }

      ctx.fillStyle = YEL; // the body and the pointed snout
      E(ctx, 0, 0, L, Hh);
      E(ctx, L * 0.92, Hh * 0.3, L * 0.24, Hh * 0.15, 0.4);
      if (T >= 2) { // the white spine by the tail: a small thorn pointing forward
        ctx.fillStyle = WH; ctx.beginPath(); ctx.moveTo(-L * 0.9, Hh * 0.12); ctx.quadraticCurveTo(-L * 0.8, Hh * 0.02, -L * 0.66, Hh * 0.1); ctx.quadraticCurveTo(-L * 0.8, Hh * 0.2, -L * 0.9, Hh * 0.12); ctx.fill();
      }

      ctx.fillStyle = YELD; // side fin
      ctx.save(); ctx.translate(L * 0.15, Hh * 0.3); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.3, 4, 4.7, 5.1][T], [2, 2.5, 2.9, 3.1][T]); ctx.restore();

      headAt(ctx, L * 0.42, -Hh * 0.92, 0.38, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.42, -Hh * 0.92); ctx.rotate(0.38);
        ctx.fillStyle = '#ffb02e';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.48, 0.5, 0.52, 0.53][T], ey = -Hh * 0.22, er = 2.4, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 2.2); ctx.lineTo(ex + 2.2, ey + 2.2); ctx.moveTo(ex + 2.2, ey - 2.2); ctx.lineTo(ex - 2.2, ey + 2.2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile at the tip of the snout
        ctx.beginPath(); ctx.arc(L * 1.0, Hh * 0.3, 1.4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1, ey + er + 3, 1.8, 1.3); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.1, -Hh - 1];
    },

    // Pufferfish, flat style, side view: a sandy little fish with a cream belly and
    // a round pouty mouth. Baby: a small plump oval. Juvenile: brown spots on its
    // back. Adult: puffed up into a round ball with short spines all over. Royal: a crown.
    puffer(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const puffed = T >= 2, breathe = puffed ? 1 + Math.sin(t * 2.2) * 0.025 : 1;
      const L = [11, 13, 15, 16.5][T] * breathe, Hh = [8.5, 10.5, 15, 16.5][T] * breathe;
      const BODYC = '#f4c766', DARK = '#e2a845', CREAM = '#fff2d2', SPOT = '#b98544', LIP = '#ef8f7d', WH = '#ffffff', INK = '#2b2440';
      const wag = Math.sin(t * 6) * 0.25;

      const tw = [6, 7, 7.5, 8][T], th = [5, 6, 6.5, 7][T]; // a small round tail fan
      ctx.save(); ctx.translate(-L + 1, 0); ctx.rotate(wag); ctx.fillStyle = DARK;
      ctx.beginPath(); ctx.moveTo(1.5, -1.6); ctx.quadraticCurveTo(-tw, -th * 1.3, -tw, 0); ctx.quadraticCurveTo(-tw, th * 1.3, 1.5, 1.6); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = DARK; // little back and belly fins near the tail
      E(ctx, -L * 0.55, -Hh * 0.82, 3, 2, -0.5); E(ctx, -L * 0.55, Hh * 0.82, 3, 2, 0.5);

      if (puffed) { // short spines poking out all round (not over the face)
        ctx.fillStyle = DARK; const n = 18;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + 0.1;
          if (Math.cos(a) > 0.82) continue; // keep the mouth clear
          const cx = Math.cos(a), cy = Math.sin(a), px = -cy, py = cx;
          ctx.beginPath();
          ctx.moveTo(cx * (L - 1) + px * 1.6, cy * (Hh - 1) + py * 1.6);
          ctx.lineTo(cx * (L + 3.2), cy * (Hh + 3.2));
          ctx.lineTo(cx * (L - 1) - px * 1.6, cy * (Hh - 1) - py * 1.6);
          ctx.closePath(); ctx.fill();
        }
      }

      ctx.save(); // the body, with a cream belly and spots on the back
      ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, Math.PI * 2);
      ctx.fillStyle = BODYC; ctx.fill(); ctx.clip();
      ctx.fillStyle = CREAM; E(ctx, 0, Hh * 0.75, L * 1.1, Hh * 0.6);
      if (T >= 1) {
        ctx.fillStyle = SPOT;
        [[-0.55, -0.45], [-0.2, -0.65], [0.15, -0.72], [-0.6, -0.05], [-0.25, -0.25], [0.1, -0.35], [-0.85, -0.35]]
          .forEach(([x, y], i) => E(ctx, L * x, Hh * y, i % 2 ? 1.2 : 1.6, i % 2 ? 1.2 : 1.6));
      }
      ctx.restore();

      ctx.fillStyle = DARK; // side fin
      ctx.save(); ctx.translate(L * 0.1, Hh * 0.2); ctx.rotate(0.5 + Math.sin(t * 8) * 0.3);
      E(ctx, -2.6, 0, [2.8, 3.3, 3.8, 4][T], [1.8, 2.1, 2.4, 2.6][T]); ctx.restore();

      ctx.fillStyle = LIP; E(ctx, L * 0.97, Hh * 0.12, 1.7, 1.5); // the round pouty mouth
      ctx.fillStyle = '#c8604f'; E(ctx, L * 0.99 + 0.3, Hh * 0.12, 0.7, 0.8);

      headAt(ctx, L * 0.3, -Hh * 0.95, 0.3, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.3, -Hh * 0.95); ctx.rotate(0.3);
        ctx.fillStyle = '#ffb02e';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.5, 0.52, 0.5, 0.5][T], ey = -Hh * [0.28, 0.28, 0.22, 0.22][T], er = 2.4, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 2.2); ctx.lineTo(ex + 2.2, ey + 2.2); ctx.moveTo(ex + 2.2, ey - 2.2); ctx.lineTo(ex - 2.2, ey + 2.2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 3, 1.8, 1.3); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [0, -Hh - (puffed ? 4 : 1)];
    },

    // Yellow boxfish, flat style, side view: a small rounded box with tiny
    // fluttering fins and a little pouty mouth. Baby: a bright yellow cube with
    // black dots. Juvenile: a longer box with more dots. Adult: the grown-up
    // colours, mustard with pale blue spots. Royal: a crown.
    boxfish(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [9.5, 12, 14.5, 15.5][T], Hh = [9, 10, 11.5, 12][T], r = [6, 6, 6.5, 7][T];
      const grown = T >= 2;
      const BODYC = grown ? '#e8c33c' : '#ffd93b', FIN = grown ? '#d4a82a' : '#f2bd1d', DOT = grown ? '#a9dcf5' : '#2b2440';
      const LIP = '#ef8f7d', WH = '#ffffff', INK = '#2b2440';
      const flut = Math.sin(t * 12);

      ctx.save(); ctx.translate(-L + 1, 0); ctx.rotate(Math.sin(t * 5) * 0.2); ctx.fillStyle = FIN; // a rounded tail fan
      const tw = [5.5, 7, 8, 8.5][T], th = [5, 6, 7, 7.5][T];
      ctx.beginPath(); ctx.moveTo(1.5, -1.8); ctx.quadraticCurveTo(-tw * 0.6, -th, -tw, -th * 0.7); ctx.quadraticCurveTo(-tw * 1.15, 0, -tw, th * 0.7); ctx.quadraticCurveTo(-tw * 0.6, th, 1.5, 1.8); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = FIN; // tiny back and belly fins that flutter
      E(ctx, -L * 0.5, -Hh - 1.2, 2.8, 2 + flut * 0.5, -0.3); E(ctx, -L * 0.5, Hh + 1.2, 2.8, 2 - flut * 0.5, 0.3);

      ctx.save(); // the box body
      ctx.beginPath();
      ctx.moveTo(-L + r, -Hh); ctx.lineTo(L - r, -Hh); ctx.quadraticCurveTo(L, -Hh, L, -Hh + r);
      ctx.lineTo(L, Hh - r); ctx.quadraticCurveTo(L, Hh, L - r, Hh); ctx.lineTo(-L + r, Hh);
      ctx.quadraticCurveTo(-L, Hh, -L, Hh - r); ctx.lineTo(-L, -Hh + r); ctx.quadraticCurveTo(-L, -Hh, -L + r, -Hh); ctx.closePath();
      ctx.fillStyle = BODYC; ctx.fill(); ctx.clip();
      ctx.fillStyle = FIN; ctx.fillRect(-L, Hh * 0.55, L * 2, Hh); // a flat underside
      const spots = T === 0
        ? [[-0.45, -0.5], [0.05, -0.62], [-0.55, 0.2], [-0.05, 0.05], [0.4, 0.42]]
        : [[-0.62, -0.55], [-0.25, -0.68], [0.12, -0.7], [-0.72, -0.05], [-0.38, -0.2], [0.0, -0.1], [-0.55, 0.38], [-0.18, 0.4], [0.2, 0.42], [0.5, 0.45]];
      for (const [x, y] of spots) {
        const sr = grown ? 1.7 : (T === 0 ? 1.5 : 1.3);
        ctx.fillStyle = DOT; E(ctx, L * x, Hh * y, sr, sr);
        if (grown) { ctx.fillStyle = INK; E(ctx, L * x, Hh * y, 0.6, 0.6); } // a dark dot in each blue spot
      }
      ctx.restore();

      ctx.fillStyle = FIN; // side fin, fluttering fast
      ctx.save(); ctx.translate(L * 0.15, Hh * 0.25); ctx.rotate(0.4 + flut * 0.4);
      E(ctx, -2.4, 0, [2.6, 3, 3.4, 3.6][T], [1.7, 2, 2.2, 2.4][T]); ctx.restore();

      ctx.fillStyle = LIP; E(ctx, L + 0.6, Hh * 0.3, 1.6, 1.4); // the little pouty mouth
      ctx.fillStyle = '#c8604f'; E(ctx, L + 1.1, Hh * 0.3, 0.6, 0.7);

      headAt(ctx, L * 0.25, -Hh - 0.5, 0.15, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.25, -Hh - 0.5); ctx.rotate(0.15);
        ctx.fillStyle = '#ffb02e';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * 0.55, ey = -Hh * 0.3, er = 2.4, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 2.2); ctx.lineTo(ex + 2.2, ey + 2.2); ctx.moveTo(ex + 2.2, ey - 2.2); ctx.lineTo(ex - 2.2, ey + 2.2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 3.2, 1.8, 1.3); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [0, -Hh - 2];
    },

    // Yellow watchman goby, flat style, side view: a long bright-yellow goby
    // with a big round head. Baby: a little yellow goby with low fins. Juvenile:
    // two tall back fins, the front one like a sail. Adult: pale blue spots on
    // its head and body, and blue edges on its fins. Royal: a crown.
    goby(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [6.5, 7.5, 8.5, 9][T];
      const YEL = '#ffcc33', YELD = '#f2a91a', BLU = '#6cc7ff', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2;

      const tw = [6, 8, 9.5, 10.5][T], th = [5, 6.5, 7.5, 8][T]; // tail: a soft rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      const tail = () => { ctx.beginPath(); ctx.moveTo(3, 0); ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.25, 0, -tw, th * 0.8); ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); };
      ctx.fillStyle = YELD; tail(); ctx.fill();
      ctx.restore();

      // back fins: one low fin on a baby, then a tall sail at the front and a long fin behind it
      const fin = (x0, x1, h, peak) => { ctx.beginPath(); ctx.moveTo(x0, -Hh * 0.6); ctx.quadraticCurveTo(x0 + (x1 - x0) * peak * 0.4, -Hh - h * 1.25, x0 + (x1 - x0) * peak, -Hh - h); ctx.quadraticCurveTo(x1, -Hh - h * 0.75, x1, -Hh * 0.6); ctx.closePath(); };
      const fins = T === 0 ? [[-L * 0.45, L * 0.15, 2.5, 0.5]] : [[-L * 0.08, L * 0.42, [0, 7, 8.5, 9][T], 0.45], [-L * 0.8, -L * 0.14, [0, 3.5, 4.5, 5][T], 0.5]];
      for (const [x0, x1, h, pk] of fins) {
        ctx.fillStyle = YELD; fin(x0, x1, h, pk); ctx.fill();
        if (T >= 2) { ctx.save(); fin(x0, x1, h, pk); ctx.clip(); ctx.fillStyle = BLU; ctx.fillRect(x0 - 2, -Hh - h * 1.4, x1 - x0 + 4, h * 0.85); ctx.restore(); } // blue fin edges
      }
      ctx.fillStyle = YELD; // belly fin
      ctx.beginPath(); ctx.moveTo(-L * 0.7, Hh * 0.6); ctx.quadraticCurveTo(-L * 0.4, Hh + [2, 3.5, 4.5, 5][T], -L * 0.05, Hh * 0.7); ctx.closePath(); ctx.fill();

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); ctx.ellipse(L * 0.5, -Hh * 0.05, L * 0.48, Hh * 1.08, 0, 0, TAU); };
      ctx.fillStyle = YEL; body(); ctx.fill(); // a long body and a big round head
      if (T >= 2) { // pale blue spots on the head and body (kept clear of the eye and mouth)
        ctx.save(); body(); ctx.clip(); ctx.fillStyle = BLU;
        [[0.4, 0.5], [0.18, -0.3], [0.0, 0.3], [-0.25, -0.2], [-0.5, 0.2], [-0.72, -0.1], [0.42, -0.7]].forEach(([x, y]) => E(ctx, L * x, Hh * y, 1.25, 1.25));
        ctx.restore();
      }

      ctx.fillStyle = YELD; // side fin
      ctx.save(); ctx.translate(L * 0.25, Hh * 0.35); ctx.rotate(0.6 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3, 3.5, 4.1, 4.4][T], [1.8, 2.1, 2.4, 2.6][T]); ctx.restore();

      headAt(ctx, L * 0.8, -Hh * 1.0, 0.45, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.8, -Hh * 1.0); ctx.rotate(0.45);
        ctx.fillStyle = '#ffb02e';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.62, 0.66, 0.68, 0.69][T], ey = -Hh * 0.3, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, set high on the head
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile low on the blunt face
        ctx.beginPath(); ctx.arc(L * 0.9, Hh * 0.35, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 3.2, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.6, -Hh * 1.1 - 1];
    },

    // Blue-green chromis, flat style, side view: a small oval minty fish.
    // Baby: a little mint fish with a rounded tail. Juvenile: the deep forked
    // tail and a pointed back fin. Adult: its blue back, fading to mint below.
    // Royal: a crown.
    chromis(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 16, 17.5][T], Hh = [8.5, 10, 11.5, 12.5][T];
      const MINT = '#6fe0c8', MINTD = '#45c2b4', BLUE = '#4aa8e8', BEL = '#c4f5e6', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2;

      ctx.save(); ctx.translate(-L + 2, 0); ctx.rotate(wag); ctx.fillStyle = MINTD;
      if (T === 0) { // a small rounded tail
        ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(-3, -6.5, -7, -5); ctx.quadraticCurveTo(-8.5, 0, -7, 5); ctx.quadraticCurveTo(-3, 6.5, 2, 0); ctx.fill();
      } else { // the deep fork: two pointed lobes
        const tw = [0, 10, 11.5, 12.5][T], th = [0, 9, 10.5, 11.5][T];
        ctx.beginPath(); ctx.moveTo(2, -2.5);
        ctx.quadraticCurveTo(-tw * 0.4, -th * 0.5, -tw, -th); ctx.quadraticCurveTo(-tw * 0.7, -th * 0.35, -tw * 0.45, 0);
        ctx.quadraticCurveTo(-tw * 0.7, th * 0.35, -tw, th); ctx.quadraticCurveTo(-tw * 0.4, th * 0.5, 2, 2.5); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = MINTD; // back fin: low and round on a baby, then pointed
      ctx.beginPath(); ctx.moveTo(L * 0.4, -Hh * 0.8);
      if (T === 0) ctx.quadraticCurveTo(-L * 0.1, -Hh - 4, -L * 0.6, -Hh * 0.5);
      else { const h = [0, 5, 6, 6.5][T]; ctx.quadraticCurveTo(L * 0.05, -Hh - h * 0.9, -L * 0.3, -Hh - h); ctx.quadraticCurveTo(-L * 0.55, -Hh - h * 0.4, -L * 0.8, -Hh * 0.4); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = MINTD; // belly fin
      ctx.beginPath(); ctx.moveTo(L * 0.1, Hh * 0.85); ctx.quadraticCurveTo(-L * 0.25, Hh + [3, 5.5, 6.5, 7][T], -L * 0.6, Hh * 0.55); ctx.closePath(); ctx.fill();

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = T >= 2 ? BLUE : MINT; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      if (T >= 2) { ctx.fillStyle = MINT; E(ctx, L * 0.04, Hh * 0.32, L * 1.03, Hh); } // the blue back: a crescent that follows the top of the body
      ctx.fillStyle = BEL; E(ctx, L * 0.1, Hh * 1.0, L * 0.95, Hh * 0.45); // pale belly
      ctx.restore();

      ctx.fillStyle = MINTD; // side fin
      ctx.save(); ctx.translate(L * 0.2, Hh * 0.25); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.2, 3.8, 4.4, 4.8][T], [2, 2.4, 2.7, 2.9][T]); ctx.restore();

      headAt(ctx, L * 0.45, -Hh * 0.9, 0.4, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.45, -Hh * 0.9); ctx.rotate(0.4);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.5, 0.52, 0.54, 0.55][T], ey = -Hh * 0.12, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.88, Hh * 0.22, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1, ey + er + 3, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.35, -Hh - 1];
    },

    // Pajama cardinalfish, flat style, side view: a tall round fish in three
    // parts, a lime face, a dark belt and a pale back half. Baby: a little pale
    // fish with a lime face. Juvenile: the dark belt across its middle. Adult:
    // orange polka dots on its back half. Royal: a crown.
    pajama(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 15.5, 17][T], Hh = [9, 10.5, 12, 13][T];
      const PALE = '#f3efe6', LIME = '#c9e266', BELT = '#5b4040', DOT = '#ff7a45', FIN = '#dcd5c6', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2;

      const tw = [6, 8, 9, 10][T], th = [6, 8, 9, 10][T]; // tail: a small fork
      ctx.save(); ctx.translate(-L + 2, 0); ctx.rotate(wag); ctx.fillStyle = FIN;
      ctx.beginPath(); ctx.moveTo(2, -2.5); ctx.quadraticCurveTo(-tw * 0.4, -th * 0.5, -tw, -th); ctx.quadraticCurveTo(-tw * 0.75, 0, -tw, th);
      ctx.quadraticCurveTo(-tw * 0.4, th * 0.5, 2, 2.5); ctx.closePath(); ctx.fill();
      ctx.restore();

      ctx.fillStyle = FIN; // two rounded back fins and a belly fin
      const fin = (x0, x1, h) => { ctx.beginPath(); ctx.moveTo(x0, -Hh * 0.7); ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.2, -Hh - h * 1.2, (x0 + x1) / 2, -Hh - h); ctx.quadraticCurveTo(x1, -Hh - h * 0.8, x1, -Hh * 0.6); ctx.closePath(); ctx.fill(); };
      fin(-L * 0.05, L * 0.4, [3, 5.5, 6.5, 7][T]); fin(-L * 0.7, -L * 0.15, [2, 4.5, 5.5, 6][T]);
      ctx.beginPath(); ctx.moveTo(L * 0.1, Hh * 0.8); ctx.quadraticCurveTo(-L * 0.25, Hh + [3, 5, 6, 6.5][T], -L * 0.55, Hh * 0.6); ctx.closePath(); ctx.fill();

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = PALE; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      ctx.fillStyle = LIME; E(ctx, L * 1.05, -Hh * 0.05, L * 0.75, Hh * 1.3); // the lime face
      if (T >= 1) { // the dark belt across the middle
        ctx.fillStyle = BELT; ctx.beginPath();
        ctx.moveTo(-L * 0.12, -Hh * 1.2); ctx.quadraticCurveTo(-L * 0.24, 0, -L * 0.12, Hh * 1.2);
        ctx.lineTo(L * 0.26, Hh * 1.2); ctx.quadraticCurveTo(L * 0.14, 0, L * 0.26, -Hh * 1.2); ctx.closePath(); ctx.fill();
      }
      if (T >= 2) { ctx.fillStyle = DOT; [[-0.4, -0.5], [-0.62, -0.05], [-0.42, 0.45], [-0.8, 0.4], [-0.82, -0.42], [-0.3, 0.02]].forEach(([x, y]) => E(ctx, L * x, Hh * y, 1.5, 1.5)); } // orange polka dots
      ctx.restore();

      ctx.fillStyle = '#a9c94a'; // side fin, on the lime face
      ctx.save(); ctx.translate(L * 0.52, Hh * 0.62); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3, 3.6, 4.2, 4.6][T], [1.9, 2.3, 2.6, 2.8][T]); ctx.restore();

      headAt(ctx, L * 0.55, -Hh * 0.88, 0.45, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.55, -Hh * 0.88); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.56, 0.58, 0.6, 0.6][T], ey = -Hh * 0.18, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.88, Hh * 0.22, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 0.5, ey + er + 3, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.45, -Hh - 1];
    },

    // Tailspot blenny, flat style, side view: a slim fish with a blunt round
    // head, grey at the front. Baby: a little grey fish. Juvenile: its back half
    // turns bright yellow and a long smooth fin runs along its back. Adult: the
    // dark spot at the base of its tail. Royal: a crown.
    tailspot(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [6.5, 7.5, 8.5, 9][T];
      const GRY = '#8f9bb3', GRYD = '#76829c', YEL = '#ffd23f', YELD = '#f2b01a', BEL = '#dfe4ee', SPOT = '#4a3550', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2, back = T >= 1; // from the juvenile on, the back half is yellow

      const tw = [6, 8, 9, 10][T], th = [5, 6.5, 7.5, 8][T]; // tail: a soft rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = back ? YELD : GRYD;
      ctx.beginPath(); ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.2, 0, -tw, th * 0.8);
      ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); ctx.fill();
      ctx.restore();

      ctx.beginPath(); // back fin: short on a baby, then one long smooth fin
      if (T === 0) { ctx.fillStyle = GRYD; ctx.moveTo(-L * 0.4, -Hh * 0.7); ctx.quadraticCurveTo(-L * 0.1, -Hh - 3.2, L * 0.2, -Hh * 0.75); }
      else {
        const dh = [0, 3.5, 4, 4.5][T];
        ctx.fillStyle = YELD; ctx.moveTo(-L * 0.8, -Hh * 0.5);
        ctx.quadraticCurveTo(-L * 0.72, -Hh - dh * 0.9, -L * 0.5, -Hh - dh * 0.8); ctx.lineTo(L * 0.05, -Hh - dh);
        ctx.quadraticCurveTo(L * 0.3, -Hh - dh, L * 0.42, -Hh * 0.6);
      }
      ctx.closePath(); ctx.fill();
      if (T >= 1) { ctx.save(); ctx.beginPath(); ctx.rect(L * 0.12, -Hh * 3, L, Hh * 3); ctx.clip(); ctx.fillStyle = GRYD; // the front of the back fin is grey
        ctx.beginPath(); ctx.moveTo(-L * 0.8, -Hh * 0.5); const dh = [0, 3.5, 4, 4.5][T];
        ctx.quadraticCurveTo(-L * 0.72, -Hh - dh * 0.9, -L * 0.5, -Hh - dh * 0.8); ctx.lineTo(L * 0.05, -Hh - dh);
        ctx.quadraticCurveTo(L * 0.3, -Hh - dh, L * 0.42, -Hh * 0.6); ctx.closePath(); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = back ? YELD : GRYD; // belly fin
      ctx.beginPath(); ctx.moveTo(-L * 0.75, Hh * 0.55); ctx.quadraticCurveTo(-L * 0.4, Hh + [2, 3.5, 4, 4.5][T], -L * 0.05, Hh * 0.7); ctx.closePath(); ctx.fill();

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); ctx.ellipse(L * 0.6, 0, L * 0.38, Hh * 0.98, 0, 0, TAU); };
      ctx.fillStyle = GRY; body(); ctx.fill(); // a slim body and a blunt round head
      ctx.save(); body(); ctx.clip();
      if (back) { ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(-L * 1.2, -Hh * 2); ctx.lineTo(L * 0.18, -Hh * 2); ctx.quadraticCurveTo(-L * 0.02, 0, L * 0.18, Hh * 2); ctx.lineTo(-L * 1.2, Hh * 2); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = BEL; E(ctx, L * 0.45, Hh * 1.0, L * 0.5, Hh * 0.42); // pale chin and throat
      if (T >= 2) { ctx.fillStyle = SPOT; E(ctx, -L * 0.86, 0, 1.8, Hh * 0.42); } // the dark spot by the tail
      ctx.restore();

      ctx.fillStyle = GRYD; // side fin
      ctx.save(); ctx.translate(L * 0.3, Hh * 0.35); ctx.rotate(0.6 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3, 3.5, 4.1, 4.4][T], [1.8, 2.1, 2.4, 2.6][T]); ctx.restore();

      headAt(ctx, L * 0.72, -Hh * 0.98, 0.4, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.72, -Hh * 0.98); ctx.rotate(0.4);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.62, 0.66, 0.68, 0.69][T], ey = -Hh * 0.28, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, high on the head
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile low on the blunt face
        ctx.beginPath(); ctx.arc(L * 0.9, Hh * 0.32, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 3, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.55, -Hh * 1.05 - 1];
    },

    // Six line wrasse, flat style, side view: a slim violet-blue fish with a
    // pointed face. Baby: a little violet fish. Juvenile: the six thin orange
    // lines along its body. Adult: its green tail and a long back fin. Royal: a crown.
    sixline(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [6.5, 7.5, 8.5, 9][T];
      const VIO = '#6c63d8', VIOD = '#5148b8', ORA = '#ffa04d', GRN = '#5cc98a', GRND = '#45ad74', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2, green = T >= 2;

      const tw = [6, 8, 9, 10][T], th = [5, 6.5, 7.5, 8][T]; // tail: a soft rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = green ? GRN : VIOD;
      ctx.beginPath(); ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.15, 0, -tw, th * 0.8);
      ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); ctx.fill();
      ctx.restore();

      ctx.fillStyle = VIOD; ctx.beginPath(); // back fin: short, then one long low fin
      if (T < 2) { ctx.moveTo(-L * 0.4, -Hh * 0.7); ctx.quadraticCurveTo(-L * 0.1, -Hh - [2.5, 3.5][T] * 1.2, L * 0.25, -Hh * 0.75); }
      else { const dh = [0, 0, 3.2, 3.6][T]; ctx.moveTo(-L * 0.75, -Hh * 0.55); ctx.bezierCurveTo(-L * 0.6, -Hh - dh * 1.1, L * 0.2, -Hh - dh * 1.1, L * 0.42, -Hh * 0.65); } // a low rounded fin along the back
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-L * 0.75, Hh * 0.55); ctx.quadraticCurveTo(-L * 0.35, Hh + [2, 3.5, 4, 4.5][T], 0, Hh * 0.7); ctx.closePath(); ctx.fill(); // belly fin

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = VIO; body(); ctx.fill();
      if (T >= 1) { // the six thin orange lines, kept off the face
        ctx.save(); body(); ctx.clip(); ctx.beginPath(); ctx.rect(-L * 1.2, -Hh * 2, L * 1.62, Hh * 4); ctx.clip();
        ctx.strokeStyle = ORA; ctx.lineWidth = Hh * 0.1; ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const y = -Hh * 0.75 + i * Hh * 0.3; ctx.beginPath(); ctx.moveTo(-L * 1.1, y * 0.9); ctx.quadraticCurveTo(0, y * 1.05, L * 0.4, y * 0.85); ctx.stroke(); }
        ctx.restore();
      }

      ctx.fillStyle = VIOD; // side fin
      ctx.save(); ctx.translate(L * 0.3, Hh * 0.35); ctx.rotate(0.6 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3, 3.5, 4.1, 4.4][T], [1.8, 2.1, 2.4, 2.6][T]); ctx.restore();

      headAt(ctx, L * 0.62, -Hh * 0.92, 0.42, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.62, -Hh * 0.92); ctx.rotate(0.42);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.6, 0.63, 0.65, 0.66][T], ey = -Hh * 0.15, er = 2.2, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, ringed so it shows on the violet
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = '#ffe2c4'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; // a pale smile, so it shows on the violet
        ctx.beginPath(); ctx.arc(L * 0.9, Hh * 0.22, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,130,170,0.6)'; E(ctx, ex - 0.5, ey + er + 3.2, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
      return [L * 0.45, -Hh - 1];
    },

    // McCosker's flasher wrasse, flat style, side view: a slim red-orange fish.
    // Baby: a little red fish. Juvenile: its yellow belly. Adult: the tall blue
    // sail on its back that it flashes, and long blue belly fins. Royal: a crown.
    flasher(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [13, 16, 19, 21][T], Hh = [6.5, 7.5, 8.5, 9][T];
      const RED = '#ff6a5c', REDD = '#e14f47', YEL = '#ffd45a', BLU = '#5b7cf0', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2, sail = T >= 2, flash = 1 + Math.max(0, Math.sin(t * 1.3)) * 0.18; // the sail lifts now and then

      const tw = [6, 8, 9.5, 10.5][T], th = [5, 6.5, 7.5, 8][T]; // tail: a soft rounded fan
      ctx.save(); ctx.translate(-L + 3, 0); ctx.rotate(wag);
      ctx.fillStyle = REDD;
      ctx.beginPath(); ctx.moveTo(3, 0);
      ctx.quadraticCurveTo(-tw * 0.4, -th * 1.2, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.15, 0, -tw, th * 0.8);
      ctx.quadraticCurveTo(-tw * 0.4, th * 1.2, 3, 0); ctx.fill();
      ctx.restore();

      ctx.beginPath(); // back fin: low and red, then the tall blue sail
      if (!sail) { ctx.fillStyle = REDD; ctx.moveTo(-L * 0.5, -Hh * 0.7); ctx.quadraticCurveTo(-L * 0.1, -Hh - [3, 4][T] * 1.2, L * 0.3, -Hh * 0.75); }
      else {
        const sh = [0, 0, 9, 10][T] * flash; ctx.fillStyle = BLU;
        ctx.moveTo(-L * 0.72, -Hh * 0.55);
        ctx.quadraticCurveTo(-L * 0.6, -Hh - sh * 0.7, -L * 0.25, -Hh - sh); ctx.quadraticCurveTo(L * 0.1, -Hh - sh * 0.95, L * 0.35, -Hh * 0.65);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = sail ? BLU : REDD; // belly fin: long and blue on the adult
      ctx.beginPath(); ctx.moveTo(L * 0.15, Hh * 0.7);
      if (sail) ctx.quadraticCurveTo(-L * 0.05, Hh + 7, -L * 0.3, Hh + 6); else ctx.quadraticCurveTo(-L * 0.25, Hh + [2, 3.5][T], -L * 0.55, Hh * 0.6);
      ctx.lineTo(-L * 0.1, Hh * 0.6); ctx.closePath(); ctx.fill();

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = RED; body(); ctx.fill();
      if (T >= 1) { ctx.save(); body(); ctx.clip(); ctx.fillStyle = YEL; E(ctx, 0, Hh * 1.05, L * 1.05, Hh * 0.55); ctx.restore(); } // the yellow belly

      ctx.fillStyle = REDD; // side fin
      ctx.save(); ctx.translate(L * 0.3, Hh * 0.2); ctx.rotate(0.6 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3, 3.5, 4.1, 4.4][T], [1.8, 2.1, 2.4, 2.6][T]); ctx.restore();

      headAt(ctx, L * 0.66, -Hh * 0.9, 0.42, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.66, -Hh * 0.9); ctx.rotate(0.42);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.6, 0.63, 0.65, 0.66][T], ey = -Hh * 0.15, er = 2.2, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.9, Hh * 0.2, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,190,200,0.7)'; E(ctx, ex - 0.5, ey + er + 3, 1.7, 1.2); // cheek, a little paler so it shows on red
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.55, -Hh - 1];
    },

    // Flame angelfish, flat style, side view: a round fiery red fish with an
    // orange middle. Baby: a little red-orange fish. Juvenile: thin dark bars
    // down its sides. Adult: blue edges on its back and belly fins. Royal: a crown.
    flame(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 15.5, 17][T], Hh = [9, 10.5, 12, 13][T];
      const RED = '#ff4f3a', REDD = '#e03a2c', ORA = '#ff9a3c', BAR = '#5a1f33', BLU = '#4a7cf0', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2;

      const tw = [5.5, 7, 8, 8.5][T], th = [5.5, 7, 8, 8.5][T]; // tail: a rounded fan
      ctx.save(); ctx.translate(-L + 2, 0); ctx.rotate(wag); ctx.fillStyle = REDD;
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(-tw * 0.4, -th * 1.1, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.2, 0, -tw, th * 0.8); ctx.quadraticCurveTo(-tw * 0.4, th * 1.1, 2, 0); ctx.fill();
      ctx.restore();

      // back and belly fins sweep back towards the tail
      const fh = [2.5, 5, 6, 6.5][T];
      const fin = (sd, k) => { const h = fh * k; ctx.beginPath(); ctx.moveTo(L * 0.3, sd * Hh * 0.8); ctx.bezierCurveTo(L * 0.05, sd * (Hh + h * 1.1), -L * 0.55, sd * (Hh + h * 1.4), -L * (0.85 + 0.15 * k), sd * Hh * 0.45); ctx.lineTo(-L * 0.5, 0); ctx.closePath(); };
      for (const sd of [-1, 1]) {
        if (T >= 2) { ctx.fillStyle = BLU; fin(sd, 1.3); ctx.fill(); } // blue edges round the back and belly fins
        ctx.fillStyle = REDD; fin(sd, 1); ctx.fill();
      }

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = RED; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      ctx.fillStyle = ORA; E(ctx, -L * 0.05, Hh * 0.1, L * 0.55, Hh * 0.55); // the orange middle, like the heart of a flame
      if (T >= 1) { ctx.strokeStyle = BAR; ctx.lineWidth = [0, 0.9, 1, 1.1][T]; ctx.lineCap = 'round'; // thin dark bars down the sides
        for (const x of [-0.58, -0.32, -0.06, 0.2]) { ctx.beginPath(); ctx.moveTo(L * x, -Hh * 1.1); ctx.quadraticCurveTo(L * (x - 0.05), 0, L * x, Hh * 1.1); ctx.stroke(); } }
      ctx.restore();

      ctx.fillStyle = REDD; // side fin
      ctx.save(); ctx.translate(L * 0.3, Hh * 0.3); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3, 3.6, 4.2, 4.6][T], [1.9, 2.3, 2.6, 2.8][T]); ctx.restore();

      headAt(ctx, L * 0.5, -Hh * 0.9, 0.45, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 0.9); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.55, 0.57, 0.58, 0.58][T], ey = -Hh * 0.2, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.88, Hh * 0.2, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,200,200,0.7)'; E(ctx, ex - 0.5, ey + er + 3, 1.7, 1.2); // cheek, paler so it shows on red
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.45, -Hh - 1];
    },

    // Coral beauty angelfish, flat style, side view: a round deep-blue fish with
    // a glowing orange middle. Baby: a little blue fish with an orange patch.
    // Juvenile: long back and belly fins that sweep to the tail. Adult: thin blue
    // lines across the orange. Royal: a crown.
    beauty(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 15.5, 17][T], Hh = [9, 10.5, 12, 13][T];
      const BLU = '#4b4fc9', BLUD = '#3a3aa8', ORA = '#ff8a3d', LINE = '#5b5fd6', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2;

      const tw = [5.5, 7, 8, 8.5][T], th = [5.5, 7, 8, 8.5][T]; // tail: a rounded fan
      ctx.save(); ctx.translate(-L + 2, 0); ctx.rotate(wag); ctx.fillStyle = BLUD;
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(-tw * 0.4, -th * 1.1, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.2, 0, -tw, th * 0.8); ctx.quadraticCurveTo(-tw * 0.4, th * 1.1, 2, 0); ctx.fill();
      ctx.restore();

      const fh = [1.5, 5, 6, 6.5][T]; // back and belly fins: small on a baby, then long and swept back to a point
      ctx.fillStyle = BLUD;
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * 0.3, sd * Hh * 0.8);
        if (T === 0) ctx.quadraticCurveTo(-L * 0.2, sd * (Hh + fh * 2), -L * 0.6, sd * Hh * 0.6);
        else ctx.bezierCurveTo(L * 0.05, sd * (Hh + fh * 1.1), -L * 0.6, sd * (Hh + fh * 1.5), -L * 1.05, sd * Hh * 0.55);
        ctx.lineTo(-L * 0.5, 0); ctx.closePath(); ctx.fill();
      }

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = BLU; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      const orange = () => { ctx.beginPath(); ctx.ellipse(L * 0.05, Hh * 0.02, L * 0.92, Hh * 0.6, 0, 0, TAU); };
      ctx.fillStyle = ORA; orange(); ctx.fill(); // the glowing orange middle
      if (T >= 2) { ctx.save(); orange(); ctx.clip(); ctx.strokeStyle = LINE; ctx.lineWidth = 0.9; // thin blue lines across the orange
        for (const x of [-0.6, -0.4, -0.2, 0, 0.2]) { ctx.beginPath(); ctx.moveTo(L * x, -Hh); ctx.quadraticCurveTo(L * (x - 0.06), 0, L * x, Hh); ctx.stroke(); }
        ctx.restore(); }
      ctx.restore();

      ctx.fillStyle = BLUD; // side fin
      ctx.save(); ctx.translate(L * 0.32, Hh * 0.32); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3, 3.6, 4.2, 4.6][T], [1.9, 2.3, 2.6, 2.8][T]); ctx.restore();

      headAt(ctx, L * 0.5, -Hh * 0.9, 0.45, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 0.9); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.6, 0.62, 0.63, 0.63][T], ey = -Hh * 0.22, er = 2.2, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, ringed so it shows
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = '#ffd9b8'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; // a pale smile, so it shows on the blue
        ctx.beginPath(); ctx.arc(L * 0.88, Hh * 0.2, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,140,180,0.65)'; E(ctx, ex + 0.5, ey + er + 3.2, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
      return [L * 0.45, -Hh - 1];
    },

    // Foxface rabbitfish, flat style, side view: a bright yellow oval fish with
    // a pointed snout. Baby: a little yellow fish. Juvenile: the fox mask, a
    // white face with a dark band through the eye and a dark chest. Adult: the
    // spiky fin along its back. Royal: a crown.
    foxface(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [12, 14.5, 17, 18.5][T], Hh = [8.5, 10, 11.5, 12.5][T];
      const YEL = '#ffd23f', YELD = '#f2b01a', FACE = '#fffaf0', MASK = '#3a2b3a', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2, mask = T >= 1;

      const tw = [6, 8, 9, 10][T], th = [6, 8, 9, 10][T]; // tail: a shallow fork
      ctx.save(); ctx.translate(-L + 2, 0); ctx.rotate(wag); ctx.fillStyle = YELD;
      ctx.beginPath(); ctx.moveTo(2, -2.5); ctx.quadraticCurveTo(-tw * 0.4, -th * 0.5, -tw, -th); ctx.quadraticCurveTo(-tw * 0.75, 0, -tw, th);
      ctx.quadraticCurveTo(-tw * 0.4, th * 0.5, 2, 2.5); ctx.closePath(); ctx.fill();
      ctx.restore();

      ctx.fillStyle = YELD; // back fin: low and smooth, then a row of soft spikes
      ctx.beginPath(); ctx.moveTo(L * 0.3, -Hh * 0.8);
      if (T < 2) ctx.quadraticCurveTo(-L * 0.2, -Hh - [2.5, 4][T] * 1.2, -L * 0.75, -Hh * 0.45);
      else { const sh = [0, 0, 4, 4.5][T]; for (let i = 0; i < 6; i++) { const x = L * 0.3 - (i + 0.5) * L * 0.17; ctx.quadraticCurveTo(x + L * 0.03, -Hh - sh * (1 - i * 0.08), x, -Hh - sh * (1 - i * 0.08)); ctx.quadraticCurveTo(x - L * 0.02, -Hh - sh * 0.3, x - L * 0.085, -Hh * (0.92 - i * 0.04)); } ctx.lineTo(-L * 0.8, -Hh * 0.4); } // soft rounded spikes
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(L * 0.1, Hh * 0.85); ctx.quadraticCurveTo(-L * 0.3, Hh + [3, 4.5, 5.5, 6][T], -L * 0.75, Hh * 0.45); ctx.closePath(); ctx.fill(); // belly fin

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); ctx.ellipse(L * 0.88, Hh * 0.12, L * 0.24, Hh * 0.3, 0.2, 0, TAU); };
      ctx.fillStyle = YEL; body(); ctx.fill(); // the oval body and the pointed snout
      const ex = L * [0.52, 0.55, 0.57, 0.58][T], ey = -Hh * 0.22, er = 2.2;
      if (mask) {
        ctx.save(); body(); ctx.clip();
        ctx.fillStyle = FACE; ctx.beginPath(); ctx.moveTo(L * 0.3, -Hh * 1.2); ctx.quadraticCurveTo(L * 0.15, 0, L * 0.3, Hh * 1.2); ctx.lineTo(L * 1.3, Hh * 1.2); ctx.lineTo(L * 1.3, -Hh * 1.2); ctx.closePath(); ctx.fill(); // white face
        ctx.strokeStyle = MASK; ctx.lineWidth = Hh * 0.32; ctx.lineCap = 'round'; // the dark band through the eye
        ctx.beginPath(); ctx.moveTo(L * 0.32, -Hh * 1.05); ctx.lineTo(ex, ey); ctx.lineTo(L * 1.05, Hh * 0.05); ctx.stroke();
        ctx.fillStyle = MASK; E(ctx, L * 0.5, Hh * 0.85, L * 0.2, Hh * 0.38); // the dark chest
        ctx.restore();
      }

      ctx.fillStyle = YELD; // side fin
      ctx.save(); ctx.translate(L * 0.2, Hh * 0.3); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25);
      E(ctx, -3, 0, [3.2, 3.8, 4.4, 4.8][T], [2, 2.4, 2.7, 2.9][T]); ctx.restore();

      headAt(ctx, L * 0.7, -Hh * 0.82, 0.5, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.7, -Hh * 0.82); ctx.rotate(0.5);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, ringed so it shows on the dark band
      if (mask) { ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1); }
      if (o.dead) {
        ctx.strokeStyle = mask ? WH : INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile under the snout
        ctx.beginPath(); ctx.arc(L * 0.98, Hh * 0.33, 1.4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, L * 0.74, Hh * 0.35, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
      return [L * 0.62, -Hh * 0.95 - 1];
    },

    // Lionfish, flat style, side view: a cream fish with red-brown stripes.
    // Baby: a little striped fish. Juvenile: big fan-shaped side fins like
    // wings. Adult: tall feathery spines along its back. Royal: a crown.
    lionfish(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [12, 14.5, 17, 18.5][T], Hh = [8, 9.5, 11, 12][T];
      const CRM = '#fff1e0', RED = '#d9483b', REDL = '#f7a08f', REDD = '#b8342c', INK = '#2b2440', WH = '#ffffff';
      const wag = Math.sin(t * 6) * 0.2, sway = Math.sin(t * 2.2) * 0.08;

      const tw = [6, 7.5, 8.5, 9][T], th = [5.5, 7, 8, 8.5][T]; // tail: a rounded fan
      ctx.save(); ctx.translate(-L + 2, 0); ctx.rotate(wag); ctx.fillStyle = REDL;
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(-tw * 0.4, -th * 1.1, -tw, -th * 0.8); ctx.quadraticCurveTo(-tw * 1.2, 0, -tw, th * 0.8); ctx.quadraticCurveTo(-tw * 0.4, th * 1.1, 2, 0); ctx.fill();
      ctx.restore();

      if (T >= 2) { // tall feathery spines along the back, swaying a little
        const sh = [0, 0, 15, 17][T];
        for (let i = 0; i < 6; i++) {
          const x = L * 0.3 - i * L * 0.18, h = sh * (1 - i * 0.11), a = -0.45 + sway;
          const tx = x + Math.sin(a) * h, ty = -Hh * 0.75 - Math.cos(a) * h;
          ctx.strokeStyle = RED; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x, -Hh * 0.6); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.fillStyle = REDL; ctx.beginPath(); ctx.moveTo(x - 1.5, -Hh * 0.7); ctx.quadraticCurveTo(x + Math.sin(a) * h * 0.5 - 2.5, -Hh * 0.75 - h * 0.5, tx, ty); ctx.lineTo(x + 1, -Hh * 0.7); ctx.closePath(); ctx.fill(); // a soft feathery web behind each spine
        }
      } else { ctx.fillStyle = REDL; ctx.beginPath(); ctx.moveTo(L * 0.3, -Hh * 0.8); ctx.quadraticCurveTo(-L * 0.2, -Hh - [3, 4][T] * 1.2, -L * 0.7, -Hh * 0.5); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = REDL; // belly fin
      ctx.beginPath(); ctx.moveTo(-L * 0.05, Hh * 0.85); ctx.quadraticCurveTo(-L * 0.35, Hh + [3, 4, 5, 5.5][T], -L * 0.7, Hh * 0.5); ctx.closePath(); ctx.fill();

      const body = () => { ctx.beginPath(); ctx.ellipse(0, 0, L, Hh, 0, 0, TAU); };
      ctx.fillStyle = CRM; body(); ctx.fill();
      ctx.save(); body(); ctx.clip(); ctx.fillStyle = RED; // red-brown stripes, kept off the face
      for (const x of [-0.85, -0.55, -0.25, 0.05, 0.33]) { ctx.beginPath(); ctx.moveTo(L * x, -Hh * 1.2); ctx.quadraticCurveTo(L * (x + 0.08), 0, L * x, Hh * 1.2); ctx.lineTo(L * (x + 0.12), Hh * 1.2); ctx.quadraticCurveTo(L * (x + 0.2), 0, L * (x + 0.12), -Hh * 1.2); ctx.closePath(); ctx.fill(); }
      ctx.restore();

      if (T >= 1) { // the big fan-shaped side fin, like a wing, with dark rays
        const fr = [0, 13, 16, 17.5][T];
        ctx.save(); ctx.translate(L * 0.3, Hh * 0.3); ctx.rotate(Math.sin(t * 3) * 0.12);
        ctx.fillStyle = REDL; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, fr, Math.PI * 0.45, Math.PI * 1.0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = REDD; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
        for (let k = 1; k <= 4; k++) { const a = Math.PI * (0.45 + k * 0.11); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * fr * 0.92, Math.sin(a) * fr * 0.92); ctx.stroke(); }
        ctx.restore();
      } else {
        ctx.fillStyle = REDL; ctx.save(); ctx.translate(L * 0.25, Hh * 0.3); ctx.rotate(0.55 + Math.sin(t * 7) * 0.25); E(ctx, -3, 0, 3.2, 2); ctx.restore();
      }

      headAt(ctx, L * 0.68, -Hh * 0.82, 0.5, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.68, -Hh * 0.82); ctx.rotate(0.5);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * [0.6, 0.62, 0.64, 0.65][T], ey = -Hh * 0.2, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.9, Hh * 0.22, 1.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex + 0.5, ey + er + 3, 1.7, 1.2); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, 0, blink]);
      return [L * 0.62, -Hh * 0.95 - 1];
    },

    // Scarlet skunk cleaner shrimp, flat style, side view: a curved golden shrimp
    // with a fan tail and little legs. Baby: a small golden shrimp with short
    // feelers. Juvenile: the red band along its back. Adult: the white stripe down
    // the red band and long white feelers. Royal: a crown.
    cleaner(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 16, 17.5][T], Hh = [7.5, 9, 10, 10.5][T];
      const BOD = '#ffc46b', BODD = '#f2a33a', RED = '#e8413a', WH = '#ffffff', INK = '#2b2440';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15;

      // feelers: short on a baby, then long white whips arching back over the body
      ctx.lineCap = 'round';
      if (T < 2) { ctx.strokeStyle = BODD; ctx.lineWidth = 1;
        for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.35); ctx.quadraticCurveTo(L * 1.25, -Hh * (1 + k * 0.4), L * (1.35 + k * 0.1), -Hh * (1.4 + k * 0.5) + wav * 4); ctx.stroke(); } }
      else { ctx.strokeStyle = WH; ctx.lineWidth = 1.3;
        for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.35); ctx.bezierCurveTo(L * 1.5, -Hh * (1.6 + k * 0.5), L * 0.6, -Hh * (3 + k * 0.4) + wav * 6, -L * (0.3 + k * 0.35), -Hh * (2.4 + k * 0.3) + wav * 8); ctx.stroke(); } }

      // tail fan: three rounded paddles
      ctx.fillStyle = BODD;
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05);
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); E(ctx, 4.8, 0, 5.2, 2.5); ctx.restore(); }
      if (T >= 2) { ctx.fillStyle = WH; for (const a of [-0.55, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a); E(ctx, 6.2, 0, 1, 1); ctx.restore(); } } // white spots on the tail
      ctx.restore();

      ctx.strokeStyle = BODD; ctx.lineWidth = 1.2; // little walking legs
      for (let i = 0; i < 5; i++) { const x = L * (0.5 - i * 0.2), sw = (i % 2 ? kick : -kick) * 1; ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x + 0.8 + sw, Hh * 0.75 + 2.2); ctx.stroke(); }

      const topEdge = () => { ctx.moveTo(L * 0.9, -Hh * 0.1); ctx.bezierCurveTo(L * 0.75, -Hh * 1.15, -L * 0.35, -Hh * 1.25, -L * 0.85, -Hh * 0.25); };
      const body = () => { ctx.beginPath(); topEdge(); ctx.lineTo(-L * 0.85, Hh * 0.3); ctx.bezierCurveTo(-L * 0.3, Hh * 0.7, L * 0.55, Hh * 0.9, L * 0.9, -Hh * 0.1); ctx.closePath(); };
      ctx.fillStyle = BOD; body(); ctx.fill();
      if (T >= 1) { // the red band along the back, with a white stripe down it on the adult
        ctx.save(); body(); ctx.clip();
        ctx.strokeStyle = RED; ctx.lineWidth = Hh * 1.3; ctx.beginPath(); topEdge(); ctx.stroke();
        if (T >= 2) { ctx.strokeStyle = WH; ctx.lineWidth = Hh * 0.14; ctx.save(); ctx.translate(0, Hh * 0.3); ctx.beginPath(); topEdge(); ctx.stroke(); ctx.restore(); }
        ctx.restore();
      }
      ctx.fillStyle = BODD; // a tiny cleaning claw at the front
      ctx.save(); ctx.translate(L * 0.62, Hh * 0.85); ctx.rotate(0.5 + kick * 0.1); E(ctx, 2.2, 0, 2.6, 1.3); ctx.restore();

      headAt(ctx, L * 0.5, -Hh * 1.05, 0.3, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 1.05); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * 0.68, ey = -Hh * 0.45, er = 2.1, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, ringed so it shows on the red band
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.1; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.86, Hh * 0.12, 1.3, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 2.8, 1.6, 1.1); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
      return [L * 0.5, -Hh * 1.0 - 1];
    },

    // Blood red fire shrimp, flat style, side view: a deep red curved shrimp with
    // a fan tail. Baby: a small red shrimp with short feelers. Juvenile: bright
    // white legs. Adult: little white dots over its body and long white feelers.
    // Royal: a crown.
    fireshrimp(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 16, 17.5][T], Hh = [7.5, 9, 10, 10.5][T];
      const BOD = '#d7263d', BODD = '#a3162b', WH = '#ffffff', INK = '#2b2440';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15;

      // feelers: short and red on a baby, then long white whips arching back
      ctx.lineCap = 'round';
      if (T < 2) { ctx.strokeStyle = BODD; ctx.lineWidth = 1;
        for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.35); ctx.quadraticCurveTo(L * 1.25, -Hh * (1 + k * 0.4), L * (1.35 + k * 0.1), -Hh * (1.4 + k * 0.5) + wav * 4); ctx.stroke(); } }
      else { ctx.strokeStyle = WH; ctx.lineWidth = 1.3;
        for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.35); ctx.bezierCurveTo(L * 1.5, -Hh * (1.6 + k * 0.5), L * 0.6, -Hh * (3 + k * 0.4) + wav * 6, -L * (0.3 + k * 0.35), -Hh * (2.4 + k * 0.3) + wav * 8); ctx.stroke(); } }

      // tail fan: three rounded paddles
      ctx.fillStyle = BODD;
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05);
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); E(ctx, 4.8, 0, 5.2, 2.5); ctx.restore(); }
      ctx.restore();

      // walking legs: red on a baby, bright white from the juvenile on
      ctx.strokeStyle = T >= 1 ? WH : BODD; ctx.lineWidth = T >= 1 ? 1.5 : 1.2;
      for (let i = 0; i < 5; i++) { const x = L * (0.5 - i * 0.2), sw = (i % 2 ? kick : -kick) * 1; ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x + 0.8 + sw, Hh * 0.75 + 2.6); ctx.stroke(); }

      const body = () => { ctx.beginPath(); ctx.moveTo(L * 0.9, -Hh * 0.1); ctx.bezierCurveTo(L * 0.75, -Hh * 1.15, -L * 0.35, -Hh * 1.25, -L * 0.85, -Hh * 0.25); ctx.lineTo(-L * 0.85, Hh * 0.3); ctx.bezierCurveTo(-L * 0.3, Hh * 0.7, L * 0.55, Hh * 0.9, L * 0.9, -Hh * 0.1); ctx.closePath(); };
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip(); // shell segments across the back half
      ctx.strokeStyle = BODD; ctx.lineWidth = 1.3;
      for (const x of [-0.6, -0.38, -0.16]) { ctx.beginPath(); ctx.moveTo(L * x - 1, -Hh * 1.3); ctx.quadraticCurveTo(L * x + 2.5, 0, L * x - 0.5, Hh * 1.2); ctx.stroke(); }
      ctx.restore();
      if (T >= 2) { // little white dots scattered over the body
        ctx.fillStyle = WH;
        [[-0.5, -0.35], [-0.27, 0.1], [-0.05, -0.55], [0.12, -0.05], [0.32, 0.25], [-0.7, 0.0]].forEach(([x, y]) => E(ctx, L * x, Hh * y, 0.85, 0.85));
      }
      ctx.strokeStyle = BODD; ctx.lineWidth = 1.5; // the arm out to a tiny claw, with a white tip once grown
      ctx.beginPath(); ctx.moveTo(L * 0.55, Hh * 0.35); ctx.lineTo(L * 0.66, Hh * 0.8); ctx.stroke();
      ctx.fillStyle = BODD;
      ctx.save(); ctx.translate(L * 0.62, Hh * 0.85); ctx.rotate(0.5 + kick * 0.1); E(ctx, 2.2, 0, 2.6, 1.3);
      if (T >= 1) { ctx.fillStyle = WH; E(ctx, 4.2, 0, 0.9, 0.9); }
      ctx.restore();

      headAt(ctx, L * 0.5, -Hh * 1.05, 0.3, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 1.05); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * 0.68, ey = -Hh * 0.45, er = 2.1, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye, ringed so it shows on the red
      ctx.fillStyle = BOD; // a short pointed nose spike above the face
      ctx.beginPath(); ctx.moveTo(L * 0.7, -Hh * 0.75); ctx.lineTo(L * 1.12, -Hh * 0.55); ctx.lineTo(L * 0.82, -Hh * 0.38); ctx.closePath(); ctx.fill();
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = '#ffd6de'; ctx.lineWidth = 1.1; // a pale smile, so it shows on the red
        ctx.beginPath(); ctx.arc(L * 0.86, Hh * 0.12, 1.3, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,170,190,0.55)'; E(ctx, ex - 1.5, ey + er + 2.8, 1.6, 1.1); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
      return [L * 0.5, -Hh * 1.0 - 1];
    },

    // Peppermint shrimp, flat style, side view: a pale pink curved shrimp with a
    // fan tail. Baby: a small pale shrimp with short feelers. Juvenile: thin red
    // candy stripes along its body. Adult: long red feelers and red-banded legs.
    // Royal: a crown.
    peppermint(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 16, 17.5][T], Hh = [7.5, 9, 10, 10.5][T];
      const BOD = '#ffe1dc', BODD = '#f5bdb6', RED = '#e2434d', WH = '#ffffff', INK = '#2b2440';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15;

      // feelers: short and pink on a baby, then long red whips arching back
      ctx.lineCap = 'round';
      if (T < 2) { ctx.strokeStyle = BODD; ctx.lineWidth = 1;
        for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.35); ctx.quadraticCurveTo(L * 1.25, -Hh * (1 + k * 0.4), L * (1.35 + k * 0.1), -Hh * (1.4 + k * 0.5) + wav * 4); ctx.stroke(); } }
      else { ctx.strokeStyle = RED; ctx.lineWidth = 1.2;
        for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.35); ctx.bezierCurveTo(L * 1.5, -Hh * (1.6 + k * 0.5), L * 0.6, -Hh * (3 + k * 0.4) + wav * 6, -L * (0.3 + k * 0.35), -Hh * (2.4 + k * 0.3) + wav * 8); ctx.stroke(); } }

      // tail fan: three rounded paddles, with red tips once striped
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05);
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); ctx.fillStyle = BODD; E(ctx, 4.8, 0, 5.2, 2.5); if (T >= 1) { ctx.fillStyle = RED; E(ctx, 7, 0, 1.6, 1.1); } ctx.restore(); }
      ctx.restore();

      // walking legs: pale, with a red band from the adult on
      ctx.lineWidth = 1.3;
      for (let i = 0; i < 5; i++) {
        const x = L * (0.5 - i * 0.2), sw = (i % 2 ? kick : -kick) * 1, x2 = x + 0.8 + sw, y2 = Hh * 0.75 + 2.4;
        ctx.strokeStyle = BODD; ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x2, y2); ctx.stroke();
        if (T >= 2) { ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(x + (x2 - x) * 0.45, Hh * 0.4 + (y2 - Hh * 0.4) * 0.45); ctx.lineTo(x + (x2 - x) * 0.7, Hh * 0.4 + (y2 - Hh * 0.4) * 0.7); ctx.stroke(); }
      }

      const topEdge = () => { ctx.moveTo(L * 0.9, -Hh * 0.1); ctx.bezierCurveTo(L * 0.75, -Hh * 1.15, -L * 0.35, -Hh * 1.25, -L * 0.85, -Hh * 0.25); };
      const body = () => { ctx.beginPath(); topEdge(); ctx.lineTo(-L * 0.85, Hh * 0.3); ctx.bezierCurveTo(-L * 0.3, Hh * 0.7, L * 0.55, Hh * 0.9, L * 0.9, -Hh * 0.1); ctx.closePath(); };
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      ctx.strokeStyle = BODD; ctx.lineWidth = 1.3; // shell segments across the back half
      for (const x of [-0.6, -0.38, -0.16]) { ctx.beginPath(); ctx.moveTo(L * x - 1, -Hh * 1.3); ctx.quadraticCurveTo(L * x + 2.5, 0, L * x - 0.5, Hh * 1.2); ctx.stroke(); }
      if (T >= 1) { // thin red candy stripes running along the body
        ctx.beginPath(); ctx.rect(-L * 2, -Hh * 3, L * 2.45, Hh * 6); ctx.clip(); // stop short of the face
        ctx.strokeStyle = RED; ctx.lineWidth = 1.1;
        for (const k of [0.3, 0.62, 0.94]) { ctx.save(); ctx.translate(-L * 0.04, Hh * k); ctx.beginPath(); topEdge(); ctx.stroke(); ctx.restore(); }
      }
      ctx.restore();
      ctx.strokeStyle = BODD; ctx.lineWidth = 1.5; // the arm out to a tiny claw
      ctx.beginPath(); ctx.moveTo(L * 0.55, Hh * 0.35); ctx.lineTo(L * 0.66, Hh * 0.8); ctx.stroke();
      ctx.fillStyle = BODD;
      ctx.save(); ctx.translate(L * 0.62, Hh * 0.85); ctx.rotate(0.5 + kick * 0.1); E(ctx, 2.2, 0, 2.6, 1.3);
      if (T >= 1) { ctx.fillStyle = RED; E(ctx, 4.2, 0, 0.9, 0.9); }
      ctx.restore();

      headAt(ctx, L * 0.5, -Hh * 1.05, 0.3, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 1.05); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      ctx.fillStyle = BODD; // a short pointed nose spike above the face
      ctx.beginPath(); ctx.moveTo(L * 0.7, -Hh * 0.75); ctx.lineTo(L * 1.12, -Hh * 0.55); ctx.lineTo(L * 0.82, -Hh * 0.38); ctx.closePath(); ctx.fill();
      const ex = L * 0.68, ey = -Hh * 0.45, er = 2.1, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.1; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.86, Hh * 0.12, 1.3, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 2.8, 1.6, 1.1); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
      return [L * 0.5, -Hh * 1.0 - 1];
    },

    // Sexy anemone shrimp, flat style, side view: a little orange shrimp that
    // holds its tail up over its back and wiggles it. Baby: a small orange shrimp
    // with its tail held low. Juvenile: the tail lifted high over its back.
    // Adult: white patches with thin blue rims. Royal: a crown.
    anemone(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [10, 12, 13.5, 14.5][T], Hh = [7, 8, 9, 9.5][T];
      const BOD = '#ec8a34', BODD = '#c8691f', WH = '#ffffff', BLU = '#3d8ff0', INK = '#2b2440';
      const kick = Math.sin(t * 8), wig = Math.sin(t * 4) * 0.12;
      const patchAt = (x, y, r) => { if (T >= 2) { ctx.fillStyle = BLU; E(ctx, x, y, r + 0.7, r * 0.8 + 0.7); ctx.fillStyle = WH; E(ctx, x, y, r, r * 0.8); } };

      // the tail: one smooth tapering curve that bends up over the back, then a fan
      const bend = T === 0 ? 0.6 : 2.1, S = L * 1.35, N = 16, pts = [];
      let x = -L * 0.05, y = -Hh * 0.05, a = Math.PI;
      for (let i = 0; i <= N; i++) { const u = i / N; pts.push([x, y, a, Hh * (0.6 - 0.3 * u)]); a += bend / N + wig * 0.06 * u; x += Math.cos(a) * S / N; y += Math.sin(a) * S / N; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); // tail fan
      ctx.fillStyle = BODD;
      for (const b of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(b); E(ctx, 3.4, 0, 4.2, 2.1); ctx.restore(); }
      ctx.restore();
      ctx.fillStyle = BOD; pts.forEach(([px, py, , w]) => E(ctx, px, py, w, w));
      ctx.strokeStyle = BODD; ctx.lineWidth = 1.1; // segment lines across the tail
      for (const i of [5, 10, 14]) { const [px, py, pa, w] = pts[i], nx = -Math.sin(pa), ny = Math.cos(pa); ctx.beginPath(); ctx.moveTo(px + nx * w * 0.9, py + ny * w * 0.9); ctx.lineTo(px - nx * w * 0.9, py - ny * w * 0.9); ctx.stroke(); }
      patchAt(pts[8][0], pts[8][1], 1.5); patchAt(pts[13][0], pts[13][1], 1.1);

      ctx.strokeStyle = BODD; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // little walking legs
      for (let i = 0; i < 4; i++) { const lx = L * (0.55 - i * 0.22), sw = (i % 2 ? kick : -kick); ctx.beginPath(); ctx.moveTo(lx, Hh * 0.4); ctx.lineTo(lx + 0.6 + sw, Hh * 0.95 + 1.5); ctx.stroke(); }

      ctx.fillStyle = BOD; E(ctx, L * 0.3, 0, L * 0.62, Hh * 0.68); // the front body
      patchAt(L * 0.12, -Hh * 0.3, 1.8); patchAt(L * 0.0, Hh * 0.28, 1.2);
      ctx.fillStyle = BOD; // a short nose spike
      ctx.beginPath(); ctx.moveTo(L * 0.62, -Hh * 0.55); ctx.lineTo(L * 1.12, -Hh * 0.42); ctx.lineTo(L * 0.8, -Hh * 0.2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = BODD; ctx.lineWidth = 1; // short feelers
      for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.8, -Hh * 0.3); ctx.quadraticCurveTo(L * 1.2, -Hh * (0.9 + k * 0.4), L * (1.35 + k * 0.08), -Hh * (1.25 + k * 0.45) + wig * 6); ctx.stroke(); }

      headAt(ctx, L * 0.58, -Hh * 0.78, 0.3, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.58, -Hh * 0.78); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * 0.62, ey = -Hh * 0.18, er = 2, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.1; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.86, Hh * 0.3, 1.2, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.2, ey + er + 2.6, 1.5, 1.05); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
      return [L * 0.58, -Hh * 0.72 - 1];
    },

    // Tiger pistol shrimp, flat style, side view: a cream shrimp with a fan tail
    // and a snapping claw. Baby: a small cream shrimp with a little claw.
    // Juvenile: brown tiger bands across its body and tail. Adult: one huge
    // snapping claw held out in front. Royal: a crown.
    pistol(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 15, 16][T], Hh = [7, 8.5, 9.5, 10][T];
      const BOD = '#fbe6c4', BODD = '#ecc995', BAND = '#b45f2c', CLAW = '#f2a157', WH = '#ffffff', INK = '#2b2440';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15;
      const snap = (t % 2.6) < 0.18 ? 1 : 0; // the claw snaps shut now and then

      ctx.lineCap = 'round'; // short feelers
      ctx.strokeStyle = BAND; ctx.lineWidth = 1;
      for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.4); ctx.quadraticCurveTo(L * 1.25, -Hh * (1 + k * 0.4), L * (1.4 + k * 0.1), -Hh * (1.35 + k * 0.5) + wav * 4); ctx.stroke(); }

      // tail fan: three rounded paddles, banded once grown
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05);
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); ctx.fillStyle = BODD; E(ctx, 4.8, 0, 5.2, 2.5); if (T >= 1) { ctx.fillStyle = BAND; E(ctx, 4.2, 0, 1.3, 2.2); } ctx.restore(); }
      ctx.restore();

      ctx.strokeStyle = BODD; ctx.lineWidth = 1.2; // little walking legs
      for (let i = 0; i < 5; i++) { const x = L * (0.4 - i * 0.2), sw = (i % 2 ? kick : -kick) * 1; ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x + 0.8 + sw, Hh * 0.75 + 2.2); ctx.stroke(); }

      const body = () => { ctx.beginPath(); ctx.moveTo(L * 0.9, -Hh * 0.1); ctx.bezierCurveTo(L * 0.75, -Hh * 1.15, -L * 0.35, -Hh * 1.25, -L * 0.85, -Hh * 0.25); ctx.lineTo(-L * 0.85, Hh * 0.3); ctx.bezierCurveTo(-L * 0.3, Hh * 0.7, L * 0.55, Hh * 0.9, L * 0.9, -Hh * 0.1); ctx.closePath(); };
      ctx.fillStyle = BOD; body(); ctx.fill();
      if (T >= 1) { // brown tiger bands across the body
        ctx.save(); body(); ctx.clip();
        ctx.strokeStyle = BAND; ctx.lineWidth = Hh * 0.2;
        for (const x of [-0.55, -0.25, 0.05]) { ctx.beginPath(); ctx.moveTo(L * x - 1, -Hh * 1.3); ctx.quadraticCurveTo(L * x + 2.5, 0, L * x - 0.5, Hh * 1.2); ctx.stroke(); }
        ctx.restore();
      }

      // the snapping claw: small on the young, then huge and held out in front
      const cr = [3, 3.8, 7, 7.5][T], cx = L * 0.78 + cr * 0.5, cy = Hh * 0.72 + cr * 0.2;
      ctx.strokeStyle = CLAW; ctx.lineWidth = T >= 2 ? 2.4 : 1.6;
      ctx.beginPath(); ctx.moveTo(L * 0.5, Hh * 0.35); ctx.lineTo(cx - cr * 0.7, cy); ctx.stroke();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.15);
      ctx.fillStyle = CLAW; E(ctx, cr * 0.95, cr * 0.2, cr * 0.65, cr * 0.24); // the fixed lower finger
      ctx.fillStyle = BAND; // the upper finger, opening and snapping shut
      ctx.save(); ctx.translate(cr * 0.45, -cr * 0.22); ctx.rotate(snap ? 0.05 : -0.4); E(ctx, cr * 0.55, 0, cr * 0.62, cr * 0.25); ctx.restore();
      ctx.fillStyle = CLAW; E(ctx, 0, 0, cr * 0.85, cr * 0.6); // the round palm
      ctx.restore();

      headAt(ctx, L * 0.5, -Hh * 1.05, 0.3, [0.8, 0.9, 1, 1.08][T]); // where a hat sits
      if (T === 3 && !o.noCrown) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 1.05); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const ex = L * 0.66, ey = -Hh * 0.45, er = 2, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.1; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.86, -Hh * 0.02, 1.2, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 2.6, 1.5, 1.05); // cheek
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
      return [L * 0.5, -Hh * 1.0 - 1];
    },

    // Red reef crab, flat style, front view: a round red crab (once the emerald
    // crab) with two eyes on short stalks and chunky legs. Baby: a small red crab
    // with little red claws. Juvenile: claws with pale spoon-shaped tips.
    // Adult: darker red bumps over its shell. Royal: a crown.
    crab(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [9, 11, 13, 13.8][T], H = [7, 8.5, 9.5, 10][T];
      const GRN = '#f26b5b', GRND = '#c94a3e', LEG = '#e05a4b', TIP = '#fff0d2', WH = '#ffffff', INK = '#2b2440';
      const bob = Math.sin(t * 3) * 0.6, snip = Math.sin(t * 5) * 0.12;
      ctx.save(); ctx.translate(0, bob);

      // short chunky legs, two a side, tucked close to the shell and stepping in turn
      ctx.strokeStyle = LEG; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) {
        const st = Math.sin(t * 7 + i * 2 + (sd > 0 ? 1 : 0)) * 0.8, by = H * (0.05 + i * 0.38);
        const bx = sd * W * 0.8, kx = sd * (W + 2.2), ky = by + 0.8 + st * 0.3, fx = sd * (W + 3), fy = by + 4 + st;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(kx, ky, fx, fy); ctx.stroke();
      }

      // eye stalks, set wide so a crown fits between them
      const g = W * 0.5, ey = -H * 1.22;
      ctx.strokeStyle = GRND; ctx.lineWidth = 2;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * g * 0.85, -H * 0.75); ctx.lineTo(sd * g, ey + 1.5); ctx.stroke(); }

      // the shell: wide and round, a little flatter underneath
      ctx.fillStyle = GRN;
      ctx.beginPath(); ctx.moveTo(-W, H * 0.1);
      ctx.bezierCurveTo(-W * 1.02, -H * 1.15, W * 1.02, -H * 1.15, W, H * 0.1);
      ctx.bezierCurveTo(W * 0.9, H * 0.85, -W * 0.9, H * 0.85, -W, H * 0.1); ctx.closePath(); ctx.fill();
      if (T >= 2) { ctx.fillStyle = GRND; [[-0.55, -0.45], [0.55, -0.45], [-0.25, -0.7], [0.25, -0.7], [-0.75, 0.05], [0.75, 0.05]].forEach(([x, y]) => E(ctx, W * x, H * y, 1.2, 1.1)); } // bumps

      // claws held up in front, spoon tips once grown
      const cr = [2.6, 3.3, 4, 4.3][T];
      for (const sd of [-1, 1]) {
        ctx.strokeStyle = GRND; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(sd * W * 0.6, H * 0.45); ctx.lineTo(sd * W * 0.55, H * 0.85); ctx.stroke();
        ctx.save(); ctx.translate(sd * W * 0.5, H * 0.95); ctx.rotate(sd * (-0.35 + snip));
        ctx.fillStyle = GRND; E(ctx, 0, 0, cr, cr * 0.72);
        ctx.fillStyle = T >= 1 ? TIP : GRND; // two short fingers with rounded spoon tips
        E(ctx, sd * cr * 0.35, -cr * 0.85, cr * 0.32, cr * 0.42); E(ctx, -sd * cr * 0.3, -cr * 0.8, cr * 0.28, cr * 0.38);
        ctx.restore();
      }

      if (T === 3 && !o.noCrown) { // a small plain crown between the eye stalks (a hat replaces it)
        ctx.save(); ctx.translate(0, -H * 0.9); ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      const er = 1.9, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // two small eyes on the stalks
      ctx.fillStyle = WH; for (const sd of [-1, 1]) E(ctx, sd * g, ey, er + 0.9, er + 0.9);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        for (const sd of [-1, 1]) { const ex = sd * g; ctx.beginPath(); ctx.moveTo(ex - 1.6, ey - 1.6); ctx.lineTo(ex + 1.6, ey + 1.6); ctx.moveTo(ex + 1.6, ey - 1.6); ctx.lineTo(ex - 1.6, ey + 1.6); ctx.stroke(); }
      } else {
        ctx.fillStyle = INK; for (const sd of [-1, 1]) E(ctx, sd * g, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; for (const sd of [-1, 1]) E(ctx, sd * g + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; // a smile on the shell
        ctx.beginPath(); ctx.arc(0, -H * 0.2, 1.8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.45)'; for (const sd of [-1, 1]) E(ctx, sd * W * 0.38, -H * 0.12, 1.8, 1.2); // cheeks
      ctx.restore();
      headAt(ctx, 0, ey + bob - er - 1.6, 0, [0.72, 0.8, 0.86, 0.9][T]); // a hat perches on the eye stalks, clear of the eyes
      lastFace = faceAt(ctx, [0, ey + bob, g, 1, false, er, er + 0.9, blink]);
      return [0, -H * 0.9 - 1 + bob];
    },

    // Upside-down jellyfish, flat style, front view: it lies on its back, so its
    // bell is a round dish at the bottom with the face on it, and its frilly arms
    // grow up like a little sea plant. Baby: a small dish with a few stubby arms.
    // Juvenile: bushy frilly arm clusters. Adult: pale blue-white beads among the
    // arms. Royal: a crown on top.
    upsidedown(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [11, 13, 15, 16][T], D = [7, 8, 9, 9.5][T];
      const BELL = '#a9dde3', BELLD = '#86c7cf', ARM = '#5bb5a6', ARMD = '#3f9488', BEAD = '#ffffff', BEADB = '#a6e4ff', INK = '#2b2440';
      const pulse = 1 + Math.sin(t * 2.4) * 0.05;
      const y0 = 4; // the rim of the dish

      // the arms: soft lobed arms fanning up and out from the dish, each with a frilly tip
      const arms = T === 0 ? [-0.6, 0, 0.6] : [-1, -0.6, -0.2, 0.2, 0.6, 1];
      const segs = T === 0 ? 2 : 4, r0 = T === 0 ? 2.4 : 2.6, step = T === 0 ? 2.8 : [0, 3, 3.3, 3.4][T];
      const tops = [];
      arms.forEach((k, i) => {
        let a = -Math.PI / 2 + k * 1.05, x = W * k * 0.45, y = y0 - 1;
        const col = i % 2 ? ARM : ARMD;
        for (let j = 0; j < segs; j++) {
          a += Math.sin(t * 2 + i * 1.3 + j * 0.6) * 0.06;
          x += Math.cos(a) * step; y += Math.sin(a) * step;
          ctx.fillStyle = col; E(ctx, x, y, r0 * (1 - j * 0.08), r0 * (1 - j * 0.08));
        }
        const tr = T === 0 ? 2.6 : 3; // the frilly tip: a little cluster of round lobes
        x += Math.cos(a) * tr * 0.9; y += Math.sin(a) * tr * 0.9;
        ctx.fillStyle = col; for (const b of [-1.1, 0, 1.1]) E(ctx, x + Math.cos(a + b) * tr * 0.6, y + Math.sin(a + b) * tr * 0.6, tr * 0.62, tr * 0.62);
        if (T >= 2) { ctx.fillStyle = BEADB; E(ctx, x, y, 1.4, 1.4); ctx.fillStyle = BEAD; E(ctx, x, y, 0.85, 0.85); } // a pale bead in each tip
        tops.push([x, y, tr]);
      });

      // the bell: a round dish lying upside down, with a scalloped rim on top
      ctx.save(); ctx.translate(0, y0); ctx.scale(1, pulse);
      ctx.fillStyle = BELL;
      ctx.beginPath(); ctx.moveTo(-W, 0);
      ctx.bezierCurveTo(-W * 1.02, D * 1.45, W * 1.02, D * 1.45, W, 0);
      const m = 6; for (let i = 0; i < m; i++) { const x1 = W - ((i + 1) * 2 * W) / m; ctx.quadraticCurveTo(x1 + W / m, -2.4, x1, 0); }
      ctx.fill();
      ctx.fillStyle = BELLD; for (let i = 0; i < 5; i++) E(ctx, -W * 0.7 + i * W * 0.35, D * 0.95, 1.1, 0.8); // little spots along the bottom
      ctx.restore();

      const top = Math.min(...tops.map(([, y, r]) => y - r));
      headAt(ctx, 0, y0 - 0.8, 0, [0.7, 0.78, 0.84, 0.88][T]); // a hat sits on the rim of the dish, in front of the arms
      if (T === 3 && !o.noCrown) { // the crown sits on the rim too (a hat replaces it)
        ctx.save(); ctx.translate(0, y0 - 0.3); ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      jellyFace(ctx, W * 0.32, y0 + D * 0.38 * pulse, t, o, { T, cheek: 'rgba(255,90,140,0.4)' }); // face on the dish
      return [0, top];
    },

    // Blue blubber jellyfish, flat style, front view: a tall, firm blue dome with
    // a chunky bundle of short frilly arms underneath and no long tentacles.
    // Baby: a small blue bell with a stubby bundle of arms. Juvenile: thick frilly
    // arms. Adult: a speckled mosaic of pale spots on the bell. Royal: a crown.
    blubber(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [11, 13.5, 15.5, 16.5][T], H = [12, 14.5, 17, 18][T], rim = 2;
      const BELL = '#6f95ee', BELLD = '#5a7fdc', DOT = '#a9c1f7', ARM = '#9a8ff0', FRILL = '#c9c0ff', WH = '#ffffff', INK = '#2b2440';
      const pulse = 1 + Math.sin(t * 3) * 0.04, sw = (o.tilt || 0) * 6;

      // thick wavy arms under the bell, with frilly lobes along both sides once grown
      const xs = T === 0 ? [-0.3, 0.3] : [-0.55, -0.19, 0.19, 0.55];
      const len = [6, 12, 14, 15][T], th = [3.4, 3.6, 4, 4.2][T];
      xs.forEach((cx, i) => {
        const pts = [];
        for (let j = 0; j <= 6; j++) { const k = j / 6; pts.push([W * cx * (1 - k * 0.25) + Math.sin(t * 2.4 + i * 1.3 + k * 4) * 1.4 * k - sw * k, rim + 1 + k * len]); }
        if (T >= 1) { // frills: soft lobes along both sides of the arm
          ctx.fillStyle = FRILL;
          pts.forEach(([x, y], j) => { if (j > 0) { const r = th * 0.62 * (1 - j / 9); E(ctx, x - th * 0.55, y, r, r); E(ctx, x + th * 0.55, y + 0.8, r, r); } });
        }
        ctx.strokeStyle = ARM; ctx.lineWidth = th; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      });

      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse); // the bell: a tall firm dome
      ctx.fillStyle = BELLD; E(ctx, 0, 0.3, W * 0.9, 2.6); // the underside of the rim
      ctx.fillStyle = BELL; ctx.beginPath(); ctx.moveTo(W, 0);
      ctx.bezierCurveTo(W * 1.08, -H * 1.36, -W * 1.08, -H * 1.36, -W, 0);
      ctx.quadraticCurveTo(0, 2.4, W, 0); ctx.fill();
      if (T >= 2) { // a speckled mosaic of pale spots
        ctx.fillStyle = DOT;
        [[-0.62, -0.3], [-0.72, -0.62], [-0.38, -0.8], [0, -0.92], [0.38, -0.8], [0.72, -0.62], [0.62, -0.3], [-0.2, -0.62], [0.2, -0.62], [-0.85, -0.12], [0.85, -0.12]]
          .forEach(([x, y], i) => E(ctx, W * x, H * y, i % 3 ? 1.1 : 1.5, i % 3 ? 1.1 : 1.5));
      }
      ctx.restore();
      const top = rim - H * 1.02 * pulse;
      if (T === 3 && !o.noCrown) { // a small plain crown on top of the bell (a hat replaces it)
        ctx.save(); ctx.translate(0, top + 1.5); ctx.fillStyle = '#ffc83d';
        crownShape(ctx);
        ctx.restore();
      }
      jellyFace(ctx, W * 0.3, rim - H * 0.4 * pulse, t, o, { T, er: 2.2, ring: true, smile: '#eef3ff', cheek: 'rgba(255,140,190,0.55)' }); // face, eye rings so it shows on the blue
      return [0, top - 1];
    },

    // Pacific sea nettle, flat style, front view: a golden-amber bell with short thin
    // orange tentacles and long pale ribbon arms trailing down the middle.
    // Baby: a small amber bell with a few short tentacles. Juvenile: long tentacles
    // and the pale ribbon arms. Adult: darker stripes running down the bell. Royal: a crown.
    nettle(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [11, 13, 15, 16][T], H = [10, 12, 13.5, 14.5][T], rim = 0;
      const BELL = '#f5a53a', BELLD = '#d9822a', STRIPE = '#c96a22', TENT = '#e8782a', RIB = '#fff1d6', RIBD = '#f6d9a8', WH = '#ffffff', INK = '#2b2440';
      const pulse = 1 + Math.sin(t * 3) * 0.05, sw = (o.tilt || 0) * 6;

      // thin orange tentacles from the rim, kept short so the bell leads
      const nt = [4, 6, 7, 7][T], tl = [6, 12, 15, 16][T];
      ctx.strokeStyle = TENT; ctx.lineWidth = T ? 1.2 : 1.4; ctx.lineCap = 'round';
      for (let i = 0; i < nt; i++) {
        const x0 = -W * 0.85 + (i * 2 * W * 0.85) / (nt - 1);
        ctx.beginPath(); ctx.moveTo(x0, rim + 1);
        for (let k = 1; k <= 8; k++) { const q = k / 8; ctx.lineTo(x0 * (1 + q * 0.12) + Math.sin(t * 2.2 + i * 1.7 + q * 6) * 2.8 * q - sw * q, rim + 1 + q * tl); }
        ctx.stroke();
      }
      if (T >= 1) { // pale ribbon arms trailing down the middle, wavy and frilled
        [-0.22, 0.22].forEach((cx, i) => {
          const pts = []; const len = [0, 12, 14, 15][T];
          for (let k = 0; k <= 10; k++) { const q = k / 10; pts.push([W * cx + Math.sin(t * 2 + i * 2 + q * 6) * 2.2 * q - sw * q, rim + 1 + q * len]); }
          ctx.fillStyle = RIBD; pts.forEach(([x, y], k) => { if (k && k % 2 === 0) { const r = 2.2 * (1 - k / 14); E(ctx, x + (k % 4 ? 2 : -2), y, r, r * 0.8); } });
          ctx.strokeStyle = RIB; ctx.lineWidth = 3.4 - 0; ctx.lineJoin = 'round';
          ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
        });
      }

      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse); // the bell: a round dome
      ctx.fillStyle = BELLD; E(ctx, 0, 0.4, W * 0.92, 2.4);
      ctx.fillStyle = BELL; ctx.beginPath(); ctx.moveTo(W, 0);
      ctx.bezierCurveTo(W * 1.05, -H * 1.3, -W * 1.05, -H * 1.3, -W, 0);
      ctx.quadraticCurveTo(0, 2.2, W, 0); ctx.fill();
      if (T >= 2) { // a darker scalloped band round the rim, and a dark dot on top
        ctx.fillStyle = STRIPE; const m = 8;
        for (let i = 0; i < m; i++) { const x = -W * 0.94 + (i + 0.5) * (W * 1.88) / m, y = -0.5 - Math.abs(x / W) ** 2 * 1.4; E(ctx, x, y, W * 0.12, 1.5); }
        E(ctx, 0, -H * 0.86, 2.2, 1.6);
      }
      ctx.restore();
      const top = rim - H * 0.98 * pulse;
      if (T === 3 && !o.noCrown) { // a small plain crown on top of the bell (a hat replaces it)
        ctx.save(); ctx.translate(0, top + 1.5); ctx.fillStyle = '#ffd84a';
        crownShape(ctx);
        ctx.restore();
      }
      jellyFace(ctx, W * 0.28, rim - H * 0.42 * pulse, t, o, { T, cheek: 'rgba(255,90,110,0.45)' }); // face
      return [0, top - 1];
    },

    // Coral banded shrimp, flat style, side view: a pale shrimp with bold red bands,
    // lilac legs and long claws held out in front. Baby: a small pale shrimp with
    // two pink bands. Juvenile: bold red bands and small claws. Adult: long banded
    // claws and long white feelers. Royal: a crown.
    coralband(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 15.5, 17][T], Hh = [7, 8.5, 9.5, 10][T];
      const BOD = '#fff1ec', BODD = '#ecd3cf', RED = '#d8344a', PINK = '#f3a3ae', LEG = '#a497e6';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15;
      shrimpFeelers(ctx, L, Hh, T, wav, BODD, '#ffffff', 3);
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05); // tail fan, red-tipped once banded
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); ctx.fillStyle = BODD; E(ctx, 4.8, 0, 5.2, 2.5); ctx.fillStyle = T ? RED : PINK; E(ctx, 6.6, 0, 1.8, 1.6); ctx.restore(); }
      ctx.restore();
      ctx.strokeStyle = LEG; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // thin lilac walking legs
      for (let i = 0; i < 5; i++) { const x = L * (0.4 - i * 0.2), sw = (i % 2 ? kick : -kick); ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x + 0.8 + sw, Hh * 0.75 + 2.4); ctx.stroke(); }
      const body = shrimpBody(ctx, L, Hh);
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip(); // wide bands across the body
      ctx.strokeStyle = T ? RED : PINK; ctx.lineWidth = Hh * (T ? 0.42 : 0.3);
      for (const x of (T ? [-0.62, -0.28, 0.06, 0.38] : [-0.45, 0.02])) { ctx.beginPath(); ctx.moveTo(L * x - 1, -Hh * 1.3); ctx.quadraticCurveTo(L * x + 2.5, 0, L * x - 0.5, Hh * 1.2); ctx.stroke(); }
      ctx.restore();
      // claws: a stub on a baby, small on a juvenile, then long banded claws held out front
      const len = [3, 6, 13, 14.5][T], ang = -0.3 + kick * 0.04;
      for (const far of (T >= 2 ? [1, 0] : [0])) {
        const ax = L * 0.55 - far * 1.5, ay = Hh * 0.45, bx = L * (T >= 2 ? 1.0 : 0.8) - far * 1.5, by = Hh * 0.8 - far;
        ctx.strokeStyle = far ? BODD : BOD; ctx.lineWidth = T >= 2 ? 2.2 : 1.8; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        ctx.save(); ctx.translate(bx, by); ctx.rotate(ang - far * 0.15);
        ctx.fillStyle = far ? BODD : BOD; E(ctx, len * 0.45, 0, len * 0.45, T >= 2 ? 2.2 : 1.8);
        E(ctx, len * 0.92, -0.9, len * 0.2, 0.75, -0.2); E(ctx, len * 0.92, 0.9, len * 0.2, 0.75, 0.2);
        if (T >= 1) { ctx.fillStyle = RED; E(ctx, len * 0.3, 0, len * 0.08, 1.85); if (T >= 2) E(ctx, len * 0.66, 0, len * 0.07, 1.6); }
        ctx.restore();
      }
      return shrimpHead(ctx, L, Hh, T, t, o, { ring: false, nose: BODD });
    },

    // Bumblebee shrimp, flat style, side view: a tiny chubby dark shrimp striped
    // yellow like a bee. Baby: a small dark shrimp with one yellow band. Juvenile:
    // yellow bands all along and a yellow tail. Adult: little white dots, orange claw
    // tips and long feelers. Royal: a crown.
    bumblebee(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [9.5, 11, 12.5, 13.5][T], Hh = [7.5, 8.8, 9.8, 10.3][T];
      const BOD = '#3d3552', BODD = '#2c2640', YEL = '#ffd23f', WH = '#ffffff', ORA = '#ff8a3d';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15;
      shrimpFeelers(ctx, L, Hh, T, wav, BODD, ORA, 2);
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05); // tail fan: dark, then yellow
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); ctx.fillStyle = T ? YEL : BODD; E(ctx, 4.4, 0, 4.8, 2.4); ctx.restore(); }
      ctx.restore();
      ctx.strokeStyle = BODD; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const x = L * (0.45 - i * 0.2), sw = (i % 2 ? kick : -kick); ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x + 0.8 + sw, Hh * 0.75 + 2); ctx.stroke(); }
      const body = shrimpBody(ctx, L, Hh);
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      ctx.strokeStyle = YEL; ctx.lineWidth = Hh * 0.34;
      for (const x of (T ? [-0.6, -0.22, 0.16] : [-0.2])) { ctx.beginPath(); ctx.moveTo(L * x - 1, -Hh * 1.3); ctx.quadraticCurveTo(L * x + 2.5, 0, L * x - 0.5, Hh * 1.2); ctx.stroke(); }
      if (T >= 2) { ctx.fillStyle = WH; [[-0.42, -0.45], [-0.02, -0.6], [-0.42, 0.15], [0.32, -0.75], [-0.8, -0.1]].forEach(([x, y]) => E(ctx, L * x, Hh * y, 0.8, 0.8)); }
      ctx.restore();
      ctx.save(); ctx.translate(L * 0.62, Hh * 0.85); ctx.rotate(0.5 + kick * 0.1); // a chubby little claw
      ctx.fillStyle = BODD; E(ctx, 2.4, 0, 2.8, 1.5); if (T >= 2) { ctx.fillStyle = ORA; E(ctx, 4.6, 0, 1.1, 1.1); }
      ctx.restore();
      return shrimpHead(ctx, L, Hh, T, t, o, { ring: true, smile: '#fff3c4', nose: BODD });
    },

    // Fried egg jellyfish, flat style, front view: a creamy white disc with a big
    // yellow "yolk" dome in the middle and short stubby arms underneath.
    // Baby: a small disc with a little yolk and three stubs. Juvenile: a big round
    // yolk and a row of stubby arms. Adult: purple knobs on the arms and a ring of
    // dots round the yolk. Royal: a crown.
    friedegg(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [12, 14.5, 16.5, 17.5][T], H = [4.5, 5.5, 6, 6.5][T], Y = [6.2, 7.6, 8.4, 8.8][T], rim = 3;
      const BELL = '#fff4d8', BELLD = '#ecd49c', YOLK = '#ffb732', YOLKD = '#f0961c', ARM = '#efd497', KNOB = '#8f7ee8', DOT = '#e9c372';
      const pulse = 1 + Math.sin(t * 3) * 0.04, sw = (o.tilt || 0) * 6;
      const xs = T === 0 ? [-0.4, 0, 0.4] : [-0.7, -0.42, -0.14, 0.14, 0.42, 0.7], len = [4, 7, 8, 8.5][T];
      ctx.lineCap = 'round';
      xs.forEach((cx, i) => { // stubby arms, each ending in a knob
        const x0 = W * cx, x1 = x0 + Math.sin(t * 2.4 + i) * 1.2 - sw, y1 = rim + 1.5 + len - Math.abs(cx) * 2;
        ctx.strokeStyle = ARM; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, rim + 1); ctx.quadraticCurveTo(x0 * 1.05, rim + len * 0.6, x1, y1); ctx.stroke();
        ctx.fillStyle = T >= 2 ? KNOB : ARM; E(ctx, x1, y1 + 0.6, 2, 2);
        if (T >= 2) { ctx.fillStyle = '#ffffff'; E(ctx, x1 - 0.5, y1, 0.6, 0.6); }
      });
      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse);
      ctx.fillStyle = BELLD; E(ctx, 0, 0.4, W * 0.92, 2.4);
      ctx.fillStyle = BELL; ctx.beginPath(); ctx.moveTo(W, 0); // a wide, low disc
      ctx.bezierCurveTo(W * 1.02, -H * 1.35, -W * 1.02, -H * 1.35, -W, 0); ctx.quadraticCurveTo(0, 2.2, W, 0); ctx.fill();
      if (T >= 2) { ctx.fillStyle = DOT; for (let i = 0; i < 8; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 8; E(ctx, Math.cos(a) * (Y + 3.2), -H * 0.55 + Math.sin(a) * 2.2 + 0.8, 1, 0.8); } }
      ctx.fillStyle = YOLKD; E(ctx, 0, -H * 0.72, Y, Y * 0.82); // the yolk dome
      ctx.fillStyle = YOLK; E(ctx, 0, -H * 0.88, Y * 0.97, Y * 0.8);
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; E(ctx, -Y * 0.45, -H * 0.88 - Y * 0.45, Y * 0.22, Y * 0.13, -0.5);
      ctx.restore();
      const top = rim + (-H * 0.88 - Y * 0.8) * pulse;
      if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, top + 1.5, 0, 1.1);
      jellyFace(ctx, Y * 0.42, rim - H * 0.8 * pulse, t, o, { T, er: 1.8, cheek: 'rgba(255,90,90,0.4)' });
      return [0, top - 1];
    },

    // Spotted lagoon jellyfish, flat style, front view: a round tan bell covered in
    // white spots, over a chunky bundle of frilly arms that end in little clubs.
    // Baby: a small plain tan bell with stubby arms. Juvenile: white spots and
    // frilly arms. Adult: more spots and white clubs on the arm tips. Royal: a crown.
    lagoon(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [11, 13.5, 15, 16][T], H = [11, 13, 14.5, 15.5][T], rim = 1;
      const BELL = '#c99766', BELLD = '#a57447', SPOT = '#fff5e4', ARM = '#b07f52', FRILL = '#dcb88c', CLUB = '#fbefd9';
      const pulse = 1 + Math.sin(t * 3) * 0.04, sw = (o.tilt || 0) * 6;
      const xs = T === 0 ? [-0.3, 0.3] : [-0.5, -0.17, 0.17, 0.5], len = [6, 11, 13, 14][T];
      xs.forEach((cx, i) => {
        const pts = [];
        for (let j = 0; j <= 6; j++) { const k = j / 6; pts.push([W * cx * (1 - k * 0.3) + Math.sin(t * 2.2 + i * 1.4 + k * 4) * 1.3 * k - sw * k, rim + 1 + k * len]); }
        if (T >= 1) { ctx.fillStyle = FRILL; pts.forEach(([x, y], j) => { if (j > 0 && j < 6) { const r = 1.9 * (1 - j / 10); E(ctx, x - 1.8, y, r, r); E(ctx, x + 1.8, y + 0.8, r, r); } }); }
        ctx.strokeStyle = ARM; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        if (T >= 2) { const [x, y] = pts[6]; ctx.fillStyle = CLUB; E(ctx, x, y + 2, 1.9, 3); }
      });
      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse);
      ctx.fillStyle = BELLD; E(ctx, 0, 0.3, W * 0.9, 2.5);
      ctx.fillStyle = BELL; ctx.beginPath(); ctx.moveTo(W, 0);
      ctx.bezierCurveTo(W * 1.06, -H * 1.33, -W * 1.06, -H * 1.33, -W, 0); ctx.quadraticCurveTo(0, 2.4, W, 0); ctx.fill();
      if (T >= 1) {
        ctx.fillStyle = SPOT;
        const sp = [[-0.6, -0.25, 1.6], [0.62, -0.28, 1.5], [-0.3, -0.75, 1.4], [0.32, -0.78, 1.5], [0, -0.95, 1.2], [-0.8, -0.55, 1.1], [0.8, -0.55, 1.1]];
        const more = [[-0.12, -0.55, 0.9], [0.5, -0.55, 0.9], [-0.5, -0.5, 0.9], [-0.85, -0.15, 0.8], [0.85, -0.15, 0.8], [0.15, -0.3, 0.8]];
        sp.concat(T >= 2 ? more : []).forEach(([x, y, r]) => { if (Math.abs(y + 0.4) > 0.12 || Math.abs(x) > 0.45) E(ctx, W * x, H * y, r, r); });
      }
      ctx.restore();
      const top = rim - H * 1.0 * pulse;
      if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, top + 1.5, 0, 1.1);
      jellyFace(ctx, W * 0.3, rim - H * 0.4 * pulse, t, o, { T, cheek: 'rgba(255,90,110,0.45)' });
      return [0, top - 1];
    },

    // Purple-striped jellyfish, flat style, front view: a pale lilac bell with purple
    // stripes spreading from the top like wheel spokes, dark purple tentacles and
    // frilly pink arms. Baby: a small pale bell with short tentacles. Juvenile: the
    // purple stripes. Adult: long tentacles and long frilly pink arms. Royal: a crown.
    purplestripe(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [11, 13, 15, 16][T], H = [10, 12, 13.5, 14.5][T], rim = 0;
      const BELL = '#ead6f3', BELLD = '#cfb2e0', STRIPE = '#9349bd', TENT = '#7b2f7e', RIB = '#f9d3e8', RIBD = '#eeb0d3';
      const pulse = 1 + Math.sin(t * 3) * 0.05, sw = (o.tilt || 0) * 6;
      const nt = [4, 6, 8, 8][T], tl = [8, 14, 24, 26][T];
      ctx.strokeStyle = TENT; ctx.lineWidth = T ? 1.2 : 1.6; ctx.lineCap = 'round';
      for (let i = 0; i < nt; i++) {
        const x0 = -W * 0.85 + (i * 2 * W * 0.85) / (nt - 1);
        ctx.beginPath(); ctx.moveTo(x0, rim + 1);
        for (let k = 1; k <= 8; k++) { const q = k / 8; ctx.lineTo(x0 * (1 + q * 0.1) + Math.sin(t * 2.2 + i * 1.7 + q * 6) * 2.6 * q - sw * q, rim + 1 + q * tl); }
        ctx.stroke();
      }
      if (T >= 2) { // long frilly pink arms down the middle
        [-0.2, 0.2].forEach((cx, i) => {
          const pts = [], len = [0, 0, 21, 23][T];
          for (let k = 0; k <= 10; k++) { const q = k / 10; pts.push([W * cx + Math.sin(t * 2 + i * 2 + q * 6) * 2.2 * q - sw * q, rim + 1 + q * len]); }
          ctx.fillStyle = RIBD; pts.forEach(([x, y], k) => { if (k && k % 2 === 0) { const r = 2.3 * (1 - k / 14); E(ctx, x + (k % 4 ? 2 : -2), y, r, r * 0.8); } });
          ctx.strokeStyle = RIB; ctx.lineWidth = 3.4; ctx.lineJoin = 'round';
          ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        });
      }
      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse);
      ctx.fillStyle = BELLD; E(ctx, 0, 0.4, W * 0.92, 2.4);
      const bell = () => { ctx.beginPath(); ctx.moveTo(W, 0); ctx.bezierCurveTo(W * 1.05, -H * 1.3, -W * 1.05, -H * 1.3, -W, 0); ctx.quadraticCurveTo(0, 2.2, W, 0); };
      ctx.fillStyle = BELL; bell(); ctx.fill();
      if (T >= 1) { // stripes spreading out from the top, like wheel spokes
        ctx.save(); bell(); ctx.clip(); ctx.strokeStyle = STRIPE; ctx.lineWidth = 1.5;
        const n = T >= 2 ? 9 : 7;
        for (let i = 0; i < n; i++) { const x = -W * 1.05 + (i + 0.5) * (W * 2.1) / n; ctx.beginPath(); ctx.moveTo(x * 0.12, -H * 0.97); ctx.quadraticCurveTo(x * 0.7, -H * 0.75, x, 1); ctx.stroke(); }
        ctx.restore();
      }
      ctx.restore();
      const top = rim - H * 0.98 * pulse;
      if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, top + 1.5, 0, 1.1);
      jellyFace(ctx, W * 0.28, rim - H * 0.42 * pulse, t, o, { T, ring: T >= 1, cheek: 'rgba(255,90,150,0.45)' });
      return [0, top - 1];
    },

    // Flower hat jellyfish, flat style, front view: a clear pale-blue bell with
    // curly tentacles sticking out all over it, like flowers on a hat.
    // Baby: a small bell with a few short curly tentacles at the rim. Juvenile:
    // curly tentacles all over the bell. Adult: bright pink and purple tips and
    // thin lines down the bell. Royal: a crown.
    flowerhat(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [10, 12, 13.5, 14.5][T], H = [10, 11.5, 13, 14][T], rim = 2;
      const BELL = '#b8e1f0', BELLD = '#93c9dc', LINE = '#86c1d4', STEM = '#e2cf3e', TIP = '#ff5fa8', TIP2 = '#a45be0';
      const pulse = 1 + Math.sin(t * 3) * 0.05, sw = (o.tilt || 0) * 6;
      // where tentacles grow: round the rim on a baby, then all over the bell (not the very top, where a crown sits)
      const spots = T === 0 ? [[-0.75, 1], [-0.25, 1], [0.25, 1], [0.75, 1]]
        : [[-0.85, 1], [-0.45, 1], [0, 1], [0.45, 1], [0.85, 1], [-1.0, 0.45], [1.0, 0.45], [-0.88, -0.25], [0.88, -0.25], [-0.62, -0.7], [0.62, -0.7]];
      const tl = [8, 8, 9.5, 10][T];
      spots.forEach(([sx, sy], i) => {
        const bx = W * sx * (sy < 1 ? 0.95 : 0.85), by = sy === 1 ? rim + 1 : rim - H * (0.5 - sy * 0.5) * 1.05;
        let a = sy === 1 ? Math.PI / 2 + sx * 0.5 : Math.atan2(by - rim + H * 0.3, bx) ;
        let x = bx, y = by; const pts = [[x, y]], curl = (i % 2 ? 1 : -1) * 0.35;
        for (let k = 0; k < 7; k++) { a += curl * (k > 3 ? 1.6 : 0.4) + Math.sin(t * 2 + i) * 0.04; x += Math.cos(a) * tl / 7; y += Math.sin(a) * tl / 7; pts.push([x - sw * (k / 7), y]); }
        ctx.strokeStyle = STEM; ctx.lineWidth = T ? 1.4 : 1.7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); pts.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
        const [ex, ey] = pts[pts.length - 1];
        ctx.fillStyle = T >= 2 ? (i % 2 ? TIP2 : TIP) : STEM; E(ctx, ex, ey, T >= 2 ? 1.5 : 1, T >= 2 ? 1.5 : 1);
      });
      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse);
      ctx.fillStyle = BELLD; E(ctx, 0, 0.3, W * 0.9, 2.3);
      const bell = () => { ctx.beginPath(); ctx.moveTo(W, 0); ctx.bezierCurveTo(W * 1.05, -H * 1.32, -W * 1.05, -H * 1.32, -W, 0); ctx.quadraticCurveTo(0, 2.2, W, 0); };
      ctx.fillStyle = BELL; bell(); ctx.fill();
      if (T >= 2) { ctx.save(); bell(); ctx.clip(); ctx.strokeStyle = LINE; ctx.lineWidth = 0.9; for (const x of [-0.75, -0.4, 0.4, 0.75]) { ctx.beginPath(); ctx.moveTo(W * x * 0.25, -H); ctx.quadraticCurveTo(W * x * 0.85, -H * 0.6, W * x, 1); ctx.stroke(); } ctx.restore(); }
      ctx.restore();
      const top = rim - H * 1.0 * pulse;
      if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, top + 1.5, 0, 1.1);
      jellyFace(ctx, W * 0.3, rim - H * 0.42 * pulse, t, o, { T, cheek: 'rgba(255,100,170,0.45)' });
      return [0, top - 1];
    },

    // Moorish idol, flat style, side view: a tall triangle of a fish, its forehead
    // sloping up into a high back fin, with broad slanted black and cream stripes,
    // a yellow patch toward the tail and a pointed snout. Baby: a small fish with
    // one black stripe. Juvenile: both stripes and a taller fin. Adult: a long
    // white streamer off the fin tip and an orange saddle on the snout. Royal: a crown.
    idol(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [9.5, 10.5, 11.5, 12][T], Hh = [8.5, 9.5, 10.2, 10.6][T], fh = [1.45, 1.75, 1.85, 1.9][T];
      const YEL = '#ffd23f', BLK = '#2f2a3d', CR = '#fff6dc', EDGE = '#e8d29a', ORA = '#ff9a3c';
      const wag = Math.sin(t * 6) * 0.18, wave = Math.sin(t * 3), flap = Math.sin(t * 7);
      const D = [-L * 0.4, -Hh * fh], S = [L * 1.2, Hh * 0.12];
      ctx.save(); ctx.translate(-L * 0.78, 0); ctx.rotate(wag); // tail: a small fan, black with a cream edge
      ctx.fillStyle = BLK; ctx.beginPath(); ctx.moveTo(1, -2.4); ctx.quadraticCurveTo(-3, -4.5, -6, -5.5); ctx.quadraticCurveTo(-4.6, 0, -6, 5.5); ctx.quadraticCurveTo(-3, 4.5, 1, 2.4); ctx.closePath(); ctx.fill();
      if (T >= 1) { ctx.strokeStyle = CR; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6, -5.5); ctx.quadraticCurveTo(-4.6, 0, -6, 5.5); ctx.stroke(); }
      ctx.restore();
      if (T >= 2) { // the long white streamer, trailing back off the fin tip
        ctx.strokeStyle = CR; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(D[0] + 1, D[1] + 1); ctx.bezierCurveTo(D[0] - L * 0.35, D[1] + 0.5, D[0] - L * 0.75, D[1] + Hh * 0.3 + wave, D[0] - L * 1.0, D[1] + Hh * 0.95 + wave * 1.5); ctx.stroke();
        ctx.strokeStyle = '#e6d6a8'; ctx.lineWidth = 0.8; ctx.stroke();
      }
      ctx.fillStyle = BLK; ctx.beginPath(); ctx.moveTo(L * 0.45, Hh * 0.6); ctx.lineTo(L * 0.3, Hh * 1.25 + flap * 0.3); ctx.lineTo(L * 0.15, Hh * 0.65); ctx.closePath(); ctx.fill(); // the little fin under the chest
      const body = () => { ctx.beginPath(); ctx.moveTo(S[0], S[1]);
        ctx.quadraticCurveTo(L * 0.8, -Hh * 0.55, L * 0.3, -Hh * 0.95); // the forehead
        ctx.quadraticCurveTo(-L * 0.05, -Hh * 1.25, D[0], D[1]); // up to the fin tip
        ctx.quadraticCurveTo(-L * 0.5, -Hh * 0.7, -L * 0.8, -Hh * 0.3); // the back edge down to the tail
        ctx.lineTo(-L * 0.8, Hh * 0.3);
        ctx.quadraticCurveTo(-L * 0.55, Hh * 0.9, -L * 0.42, Hh * 1.45); // the fin under the tail end
        ctx.quadraticCurveTo(0, Hh * 1.15, L * 0.45, Hh * 0.82); // the belly
        ctx.quadraticCurveTo(L * 1.0, Hh * 0.55, S[0], S[1]); ctx.closePath(); };
      ctx.fillStyle = CR; body(); ctx.fill(); ctx.strokeStyle = EDGE; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.save(); body(); ctx.clip();
      const k = 0.45, yT = -Hh * 2.2, yB = Hh * 1.8;
      const band = (u0, u1) => { ctx.beginPath(); ctx.moveTo(L * u0 + k * yT, yT); ctx.lineTo(L * u1 + k * yT, yT); ctx.lineTo(L * u1 + k * yB, yB); ctx.lineTo(L * u0 + k * yB, yB); ctx.closePath(); ctx.fill(); };
      ctx.fillStyle = YEL; band(-2, T >= 1 ? -0.48 : -0.12); // yellow toward the tail
      ctx.fillStyle = BLK; band(0.18, 0.55); // the stripe just behind the eye, rising into the fin
      if (T >= 1) band(-0.48, -0.16); // the second stripe
      if (T >= 2) { ctx.fillStyle = ORA; E(ctx, L * 1.0, -Hh * 0.08, 2.2, 1.1, 0.35); } // the orange saddle on the snout
      ctx.restore();
      if (T >= 1) { ctx.fillStyle = YEL; ctx.save(); ctx.translate(L * 0.1, Hh * 0.18); ctx.rotate(0.5 + flap * 0.2); E(ctx, -1.8, 0, 2.6, 1.3); ctx.restore(); } // small yellow side fin
      return fishFace(ctx, T, t, o, { ex: L * 0.68, ey: -Hh * 0.18, er: 2.2, ring: false, mx: L * 1.08, my: Hh * 0.12, hx: L * 0.38, hy: -Hh * 1.08, rot: 0.35, cx: L * 0.62, cy: -Hh * 0.62, crot: 0.3, top: [D[0], D[1] - 1] });
    },

    // Clown triggerfish, flat style, side view: a long navy fish with a pointed
    // snout and yellow lips, big white spots along its lower side, a yellow
    // leopard saddle behind its eye and yellow fins near its tail. Baby: a small
    // navy fish with a few white spots. Juvenile: more spots, yellow lips, the
    // white bar under its eye and yellow fins. Adult: the leopard saddle and the
    // trigger spine on its back. Royal: a crown.
    trigger(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 15, 16][T], Hh = [7.5, 8.6, 9.3, 9.7][T];
      const NAVY = '#262c52', NAVYD = '#181c3a', WH = '#ffffff', YEL = '#ffd23f', YELD = '#e8a81e';
      const wag = Math.sin(t * 6) * 0.2, flap = Math.sin(t * 7), fin = Math.sin(t * 5);
      ctx.save(); ctx.translate(-L * 0.88, 0); ctx.rotate(wag); // tail: a fan with a yellow band and a dark edge
      ctx.fillStyle = NAVYD; ctx.beginPath(); ctx.moveTo(1.5, -2.4); ctx.quadraticCurveTo(-3, -5.5, -7.5, -6.2); ctx.quadraticCurveTo(-6, 0, -7.5, 6.2); ctx.quadraticCurveTo(-3, 5.5, 1.5, 2.4); ctx.closePath(); ctx.fill();
      if (T >= 1) { ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(-0.5, -2.8); ctx.quadraticCurveTo(-3, -4.6, -5.4, -5); ctx.quadraticCurveTo(-4.2, 0, -5.4, 5); ctx.quadraticCurveTo(-3, 4.6, -0.5, 2.8); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = T >= 1 ? YEL : NAVYD; // the soft fins on the back and belly, near the tail
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-L * 0.05, sd * Hh * 0.82); ctx.quadraticCurveTo(-L * 0.4, sd * (Hh + 3.8 + fin * sd * 0.5), -L * 0.72, sd * Hh * 0.42); ctx.closePath(); ctx.fill(); }
      if (T >= 2) { ctx.fillStyle = NAVYD; ctx.beginPath(); ctx.moveTo(L * 0.32, -Hh * 0.85); ctx.lineTo(L * 0.18, -Hh - 4.2); ctx.lineTo(L * 0.12, -Hh * 0.7); ctx.lineTo(L * 0.02, -Hh - 2.2); ctx.lineTo(-L * 0.02, -Hh * 0.85); ctx.closePath(); ctx.fill(); } // the trigger spine
      const body = () => { ctx.beginPath(); ctx.moveTo(L * 1.08, Hh * 0.1);
        ctx.quadraticCurveTo(L * 0.85, -Hh * 0.75, L * 0.35, -Hh * 0.98); ctx.bezierCurveTo(-L * 0.2, -Hh * 1.12, -L * 0.7, -Hh * 0.75, -L * 0.92, -Hh * 0.22);
        ctx.lineTo(-L * 0.92, Hh * 0.22); ctx.bezierCurveTo(-L * 0.7, Hh * 0.8, -L * 0.2, Hh * 1.1, L * 0.35, Hh * 0.95);
        ctx.quadraticCurveTo(L * 0.85, Hh * 0.75, L * 1.08, Hh * 0.1); ctx.closePath(); };
      ctx.fillStyle = NAVY; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      if (T >= 1) { // the yellow saddle behind the eye, dotted like a leopard from the adult on
        ctx.fillStyle = YEL; ctx.beginPath(); ctx.ellipse(L * 0.05, -Hh * 0.62, L * (T >= 2 ? 0.38 : 0.28), Hh * (T >= 2 ? 0.42 : 0.32), -0.1, 0, TAU); ctx.fill();
        if (T >= 2) { ctx.fillStyle = NAVY; [[-0.22, -0.4], [-0.08, -0.5], [0.06, -0.42], [0.2, -0.5], [0.32, -0.4], [-0.18, -0.68], [-0.03, -0.74], [0.12, -0.7], [0.26, -0.66], [-0.28, -0.56], [0.38, -0.56], [0.05, -0.92], [-0.12, -0.9]].forEach(([x, y], i) => { ctx.beginPath(); ctx.ellipse(L * x + L * 0.03, Hh * y, 1.0, 0.65, i % 2 ? 0.6 : -0.4, 0, TAU); ctx.fill(); }); }
      }
      ctx.fillStyle = WH; // big white spots along the lower side and toward the tail
      const spots = T === 0 ? [[-0.35, 0.5, 1.9], [0.05, 0.55, 1.8], [-0.62, 0.1, 1.5]]
        : [[0.42, 0.64, 2.2], [0.06, 0.7, 2.7], [-0.3, 0.62, 2.6], [-0.6, 0.36, 2.1], [0.24, 0.26, 2.2], [-0.1, 0.24, 2.5], [-0.44, -0.02, 2.1], [-0.72, -0.22, 1.5]];
      spots.forEach(([x, y, r]) => E(ctx, L * x, Hh * y, r, r * 0.9));
      if (T >= 1) { ctx.fillStyle = YEL; E(ctx, L * 1.02, Hh * 0.1, 2.4, 2.2); ctx.fillStyle = YELD; E(ctx, L * 1.1, Hh * 0.1, 1.1, 1.3); } // the yellow lips
      ctx.restore();
      if (T >= 1) { ctx.strokeStyle = WH; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(L * 0.55, -Hh * 0.02); ctx.quadraticCurveTo(L * 0.75, Hh * 0.05, L * 0.86, -Hh * 0.08); ctx.stroke(); } // the white bar under the eye
      ctx.fillStyle = T >= 1 ? '#c9cde6' : NAVYD; ctx.save(); ctx.translate(L * 0.3, Hh * 0.05); ctx.rotate(0.4 + flap * 0.25); E(ctx, -2, 0, 2.8, 1.5); ctx.restore(); // small side fin behind the gill
      return fishFace(ctx, T, t, o, { ex: L * 0.6, ey: -Hh * 0.35, er: 2.2, ring: true, mx: L * 1.0, my: Hh * 0.02, smile: '#2b2440', hx: L * 0.42, hy: -Hh * 1.15, rot: 0.25, cx: L * 0.6, cy: -Hh * 0.82, crot: 0.3, top: [L * 0.2, -Hh - 1] });
    },

    // Squat shrimp, flat style, side view: a little orange-brown shrimp covered in
    // white spots with purple rims, that holds its tail up high and wiggles it.
    // Baby: a small brown shrimp with a few white spots. Juvenile: more spots, tail up.
    // Adult: purple rims round the spots and the tail held right up. Royal: a crown.
    squat(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [10, 12, 13.5, 14.5][T], Hh = [7, 8, 9, 9.5][T];
      const BOD = '#d27a3c', BODD = '#a8582a', WH = '#ffffff', RIM = '#8a5ad8';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15, wig = Math.sin(t * 5) * 0.18, up = [0.3, 0.7, 1.0, 1.0][T];
      shrimpFeelers(ctx, L, Hh, T, wav, BODD, BODD, 2);
      // the tail, lifted up behind and wiggling
      ctx.save(); ctx.translate(-L * 0.8, -Hh * 0.2); ctx.rotate(up + wig);
      ctx.fillStyle = BOD; E(ctx, -2.5, 0, 4, 3);
      for (const a of [-0.5, 0, 0.5]) { ctx.save(); ctx.translate(-5.5, 0); ctx.rotate(Math.PI + a); ctx.fillStyle = BODD; E(ctx, 3.6, 0, 4, 2.1); if (T >= 1) { ctx.fillStyle = WH; E(ctx, 4.5, 0, 1.1, 1.1); } ctx.restore(); }
      ctx.restore();
      ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.strokeStyle = BODD;
      for (let i = 0; i < 4; i++) { const x = L * (0.4 - i * 0.22), sw = (i % 2 ? kick : -kick); ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x + 0.8 + sw, Hh * 0.75 + 2.4); ctx.stroke(); }
      const body = shrimpBody(ctx, L, Hh);
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip(); // white spots, rimmed in purple from the adult on
      const sp = T === 0 ? [[-0.4, -0.45, 1.8], [0.15, -0.6, 1.6], [-0.1, 0.1, 1.5]] : [[-0.6, -0.3, 1.9], [-0.25, -0.65, 2.1], [0.15, -0.7, 1.8], [-0.35, 0.15, 1.7], [0.05, -0.1, 1.9], [0.42, -0.35, 1.5], [0.3, 0.35, 1.4]];
      for (const [x, y, r] of sp) { if (T >= 2) { ctx.fillStyle = RIM; E(ctx, L * x, Hh * y, r * 0.85 + 0.6, r * 0.85 + 0.6); } ctx.fillStyle = WH; E(ctx, L * x, Hh * y, r * 0.85, r * 0.85); }
      ctx.restore();
      ctx.fillStyle = BODD; ctx.save(); ctx.translate(L * 0.62, Hh * 0.85); ctx.rotate(0.5 + kick * 0.1); E(ctx, 2.2, 0, 2.6, 1.3); ctx.restore();
      return shrimpHead(ctx, L, Hh, T, t, o, { ring: false, nose: BODD });
    },

    // Marble shrimp, flat style, side view: a green shrimp with brown marbling and
    // tiny white dots, little hairy tufts along its back and, when grown, very
    // long thin front claws. Baby: a small green shrimp. Juvenile: the marbling and
    // back tufts. Adult: the long front claws and white dots. Royal: a crown.
    marble(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [10.5, 13, 14.5, 15.5][T], Hh = [7, 8.5, 9.2, 9.6][T];
      const BOD = '#6fb27a', BODD = '#4a8a58', MAR = '#a8683e', WH = '#ffffff';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15, reach = Math.sin(t * 2) * 0.8;
      shrimpFeelers(ctx, L, Hh, T, wav, BODD, BODD, 2);
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05);
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); ctx.fillStyle = BODD; E(ctx, 4.6, 0, 5, 2.4); if (T >= 1) { ctx.fillStyle = MAR; E(ctx, 6, 0, 1.6, 1); } ctx.restore(); }
      ctx.restore();
      ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.strokeStyle = BODD;
      for (let i = 0; i < 5; i++) { const x = L * (0.45 - i * 0.2), sw = (i % 2 ? kick : -kick); ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x + 0.8 + sw, Hh * 0.75 + 2.4); ctx.stroke(); }
      if (T >= 2) { // the long thin front claws, reaching forward
        ctx.strokeStyle = BODD; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(L * 0.6, Hh * 0.5); ctx.quadraticCurveTo(L * 1.05, Hh * 1.0, L * 1.45 + reach, Hh * 0.55); ctx.stroke();
        ctx.fillStyle = MAR; E(ctx, L * 1.5 + reach, Hh * 0.5, 2.2, 1.2, -0.3);
        ctx.strokeStyle = MAR; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L * 1.5 + reach + 1.5, Hh * 0.42); ctx.lineTo(L * 1.5 + reach + 3.2, Hh * 0.2); ctx.moveTo(L * 1.5 + reach + 1.5, Hh * 0.58); ctx.lineTo(L * 1.5 + reach + 3.4, Hh * 0.62); ctx.stroke();
      }
      const body = shrimpBody(ctx, L, Hh);
      if (T >= 1) { ctx.fillStyle = BODD; for (const x of [-0.5, -0.2, 0.1]) { ctx.beginPath(); ctx.moveTo(L * x - 1.5, -Hh * 0.95); ctx.lineTo(L * x, -Hh * 1.35 + Math.sin(t * 3 + x * 9) * 0.6); ctx.lineTo(L * x + 1.5, -Hh * 0.95); ctx.closePath(); ctx.fill(); } } // hairy back tufts
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      if (T >= 1) { ctx.fillStyle = MAR; [[-0.55, -0.4, 3, 2], [-0.1, -0.75, 3.4, 1.8], [0.05, 0.25, 2.6, 1.6], [-0.45, 0.25, 2.2, 1.4], [0.45, -0.55, 2, 1.5]].forEach(([x, y, rx, ry]) => E(ctx, L * x, Hh * y, rx, ry, 0.5)); }
      if (T >= 2) { ctx.fillStyle = WH; [[-0.7, -0.1], [-0.3, -0.25], [0.2, -0.4], [-0.15, 0.4], [0.3, 0.1], [-0.5, -0.75]].forEach(([x, y]) => E(ctx, L * x, Hh * y, 0.7, 0.7)); }
      ctx.restore();
      if (T < 2) { ctx.fillStyle = BODD; ctx.save(); ctx.translate(L * 0.62, Hh * 0.85); ctx.rotate(0.5 + kick * 0.1); E(ctx, 2.2, 0, 2.6, 1.3); ctx.restore(); }
      return shrimpHead(ctx, L, Hh, T, t, o, { ring: false, nose: BODD });
    },

    // Camel shrimp, flat style, side view: a red shrimp with a humped back and
    // white stripes. Baby: a small orange-red shrimp. Juvenile: the hump and white
    // stripes. Adult: a nose that bends up, long red feelers and white-banded legs.
    // Royal: a crown.
    camel(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [10.5, 13, 15, 16.5][T], Hh = [7, 8.5, 9.5, 10][T];
      const BOD = T ? '#e5503c' : '#f07a4a', BODD = '#c23c2c', WH = '#ffffff';
      const kick = Math.sin(t * 8), wav = Math.sin(t * 2.5) * 0.15;
      shrimpFeelers(ctx, L, Hh, T, wav, BODD, '#e5503c', 2);
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05);
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); ctx.fillStyle = BODD; E(ctx, 4.8, 0, 5.2, 2.5); if (T >= 1) { ctx.fillStyle = WH; E(ctx, 5.5, 0, 2.2, 0.6); } ctx.restore(); }
      ctx.restore();
      ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const x = L * (0.45 - i * 0.2), sw = (i % 2 ? kick : -kick), x2 = x + 0.8 + sw, y2 = Hh * 0.75 + 2.4;
        ctx.strokeStyle = BODD; ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x2, y2); ctx.stroke();
        if (T >= 2) { ctx.strokeStyle = WH; ctx.beginPath(); ctx.moveTo(x + (x2 - x) * 0.5, Hh * 0.4 + (y2 - Hh * 0.4) * 0.5); ctx.lineTo(x + (x2 - x) * 0.7, Hh * 0.4 + (y2 - Hh * 0.4) * 0.7); ctx.stroke(); } }
      const body = shrimpBody(ctx, L, Hh);
      ctx.fillStyle = BOD; body(); ctx.fill();
      if (T >= 1) { ctx.fillStyle = BOD; E(ctx, -L * 0.12, -Hh * 0.95, L * 0.3, Hh * 0.42); } // the hump
      if (T >= 1) { ctx.save(); body(); ctx.rect(-L * 0.42, -Hh * 1.4, L * 0.6, Hh * 0.6); ctx.clip(); ctx.strokeStyle = WH; ctx.lineWidth = 1.1; // white stripes slanting down the body
        for (const x of [-0.7, -0.45, -0.2, 0.05, 0.3]) { ctx.beginPath(); ctx.moveTo(L * x + 2, -Hh * 1.4); ctx.lineTo(L * x - 1.5, Hh * 0.9); ctx.stroke(); }
        ctx.restore(); }
      ctx.fillStyle = BODD; ctx.save(); ctx.translate(L * 0.62, Hh * 0.85); ctx.rotate(0.5 + kick * 0.1); E(ctx, 2.2, 0, 2.6, 1.3); ctx.restore();
      const head = shrimpHead(ctx, L, Hh, T, t, o, { ring: false, nose: T >= 2 ? null : BODD });
      if (T >= 2) { ctx.fillStyle = BODD; ctx.beginPath(); ctx.moveTo(L * 0.72, -Hh * 0.72); ctx.quadraticCurveTo(L * 1.05, -Hh * 0.7, L * 1.2, -Hh * 1.15); ctx.lineTo(L * 0.85, -Hh * 0.45); ctx.closePath(); ctx.fill(); } // the nose bends up
      return head;
    },

    // Peacock mantis shrimp, flat style, side view: a long green shrimp made of segments,
    // a small eye at the top front of its head, two short antennae, and a pair of red club
    // claws folded under its chin like boxing gloves. Legs are the body's darker green, so the
    // clubs and the tail carry the colour. Baby: a plain green shrimp with a small plain tail
    // and small clubs. Juvenile: dark spots on its head. Adult: the peacock tail fan, blue with
    // red eyespots. Royal: a crown.
    peacock(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 15.5, 16.5][T], Hh = [5.5, 6.5, 7.2, 7.6][T];
      const GRN = '#3fbf7a', GRND = '#2a9a5f', RED = '#e8414f', REDD = '#c02c3c', BLU = '#4a7cf0', BLUL = '#7fa6ff', INK = '#2b2440', WH = '#ffffff';
      const kick = Math.sin(t * 8), wig = Math.sin(t * 3) * 0.06;
      ctx.save(); ctx.translate(-L * 0.95, Hh * 0.1); ctx.rotate(wig); // tail: small and plain, then the blue peacock fan
      const fan = T >= 2, fl = fan ? 4.8 : [3.6, 4.2][T], fw = fan ? 2.1 : 1.7;
      for (const a of (fan ? [-0.7, -0.25, 0.25, 0.7] : [-0.45, 0, 0.45])) {
        ctx.save(); ctx.rotate(Math.PI + a); ctx.fillStyle = fan ? (Math.abs(a) > 0.4 ? BLU : BLUL) : GRND; E(ctx, fl * 0.92, 0, fl, fw);
        if (fan) { ctx.fillStyle = RED; E(ctx, fl * 1.45, 0, 1, 1); }
        ctx.restore();
      }
      ctx.restore();
      ctx.strokeStyle = GRND; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; // legs, in the darker green
      for (let i = 0; i < 6; i++) { const x = L * (0.3 - i * 0.2), sw = (i % 2 ? kick : -kick) * 0.8; ctx.beginPath(); ctx.moveTo(x, Hh * 0.6); ctx.lineTo(x + 0.6 + sw, Hh + 2); ctx.stroke(); }
      ctx.fillStyle = GRND; E(ctx, 0, Hh * 0.15, L, Hh * 0.9); // the body: segments overlapping, tail to head
      ctx.fillStyle = GRN;
      for (let i = 0; i < 5; i++) { const x = -L * 0.82 + i * L * 0.3; E(ctx, x, -Hh * 0.05, L * 0.2, Hh * (0.75 + Math.min(i, 3) * 0.06)); }
      ctx.strokeStyle = GRND; ctx.lineWidth = 0.9; for (let i = 0; i < 4; i++) { const x = -L * 0.67 + i * L * 0.3; ctx.beginPath(); ctx.moveTo(x, -Hh * 0.7); ctx.quadraticCurveTo(x + 1.2, 0, x, Hh * 0.6); ctx.stroke(); }
      const hx = L * 0.8, hy = -Hh * 0.2, hrx = L * 0.34, hry = Hh * 0.95; // the head segment
      ctx.fillStyle = GRN; E(ctx, hx, hy, hrx, hry);
      if (T >= 1) { ctx.fillStyle = GRND; [[0.62, -0.75], [0.76, -0.95], [0.7, -0.35], [0.88, -0.6], [0.56, -0.2]].forEach(([x, y]) => E(ctx, L * x, Hh * y, 0.75, 0.75)); } // head spots
      // the club claws, folded under the chin like a pair of boxing gloves: the far one, then the near one
      // each is a short arm bent at one joint, ending in a big round club held up in front
      const cr = [1.7, 2, 2.2, 2.3][T];
      for (const far of [1, 0]) {
        const col = far ? REDD : RED, bob = kick * 0.12 * (far ? -1 : 1);
        const cx = far ? L * 0.7 : L * 0.95, cy = (far ? Hh * 1.0 : Hh * 1.1) + bob, r = cr * (far ? 0.92 : 1.08);
        ctx.strokeStyle = col; ctx.lineWidth = 0.9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(cx - L * 0.12, Hh * 0.6); ctx.lineTo(cx - L * 0.1, cy + r * 0.3); ctx.lineTo(cx - r * 0.9, cy); ctx.stroke(); // the arm, bent at one joint
        ctx.fillStyle = col; E(ctx, cx, cy, r * 1.12, r); // the club, round like a boxing glove
      }
      // a small eye at the top front of the head, on a very short stalk
      const ex = L * 1.0, ey = -Hh * 0.72, er = 2, blink = (t % 3.4) < 0.12 ? 0.15 : 1;
      ctx.fillStyle = GRND; E(ctx, L * 0.95, -Hh * 0.55, 1.6, 1.6); // the stalk's base
      headAt(ctx, L * 0.58, -Hh * 0.98, -0.05, (hrx * 2.1) / 20); // the hat sits on top of the head, behind the eye; 20 x size is the head's width
      if (T === 3 && !o.noCrown) tinyCrown(ctx, L * 0.62, -Hh * 1.0, -0.05, 0.95);
      ctx.fillStyle = WH; E(ctx, ex, ey, er + 0.9, er + 0.9);
      if (o.dead) { ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ex - 1.6, ey - 1.6); ctx.lineTo(ex + 1.6, ey + 1.6); ctx.moveTo(ex + 1.6, ey - 1.6); ctx.lineTo(ex - 1.6, ey + 1.6); ctx.stroke(); }
      else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(L * 1.1, Hh * 0.08, 1.2, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke(); // mouth, clear of eye and clubs
      }
      lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 0.9, blink]);
      // two short rounded antennae at the front of the head; drawn again after a hat so they sit in front of it
      const ant = [[L * 1.12, -Hh * 0.62, L * 1.42, -Hh * 1.2], [L * 1.16, -Hh * 0.45, L * 1.5, -Hh * 0.82]].map(([x0, y0, x1, y1]) => {
        const p = mapPt(ctx, x0, y0), q = mapPt(ctx, x1, y1); return [p[0], p[1], q[0], q[1], p[2]];
      });
      const antennae = (c, m) => { c.strokeStyle = GRND; c.lineCap = 'round'; for (const [x0, y0, x1, y1, k] of ant) { c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 0.6 * k, x1, y1); c.stroke(); } };
      if (baseM) { ctx.save(); ctx.setTransform(baseM); antennae(ctx); ctx.restore(); lastFront = antennae; }
      return [L * 0.6, -Hh * 1.1];
    },

    // Lion's mane jellyfish, flat style, front view: a red-orange bell with a
    // scalloped rim and a great mane of thin tentacles. Baby: a small orange bell
    // with a few tentacles. Juvenile: the scalloped rim and a thick mane. Adult: a
    // long deep red mane and frilly arms. Royal: a crown.
    lionsmane(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [11, 13.5, 15.5, 16.5][T], H = [9.5, 11, 12.5, 13][T], rim = 0;
      const BELL = '#f2763a', BELLD = '#d9572a', MANE = ['#f6b26b', '#e8823e', '#c8473a'][Math.min(T, 2)], MANE2 = '#ffd9a0', ARM = '#ffc59a';
      const pulse = 1 + Math.sin(t * 3) * 0.05, sw = (o.tilt || 0) * 6;
      const nt = [5, 14, 18, 18][T], tl = [8, 16, 22, 24][T];
      ctx.lineCap = 'round';
      for (let i = 0; i < nt; i++) { // the mane: many thin wavy tentacles
        const q0 = i / (nt - 1), x0 = -W * 0.9 + q0 * W * 1.8, len = tl * (0.75 + ((i * 7) % 5) * 0.08);
        ctx.strokeStyle = i % 3 === 1 && T ? MANE2 : MANE; ctx.lineWidth = T ? 0.9 : 1.4;
        ctx.beginPath(); ctx.moveTo(x0, rim + 1);
        for (let k = 1; k <= 8; k++) { const q = k / 8; ctx.lineTo(x0 * (1 + q * 0.15) + Math.sin(t * 2 + i * 1.1 + q * 5) * 2.2 * q - sw * q, rim + 1 + q * len); }
        ctx.stroke();
      }
      if (T >= 2) { ctx.fillStyle = ARM; for (const cx of [-0.18, 0.18]) for (let k = 0; k < 5; k++) E(ctx, W * cx + Math.sin(t * 2 + k) * 1.5 - sw * k / 5, rim + 3 + k * 3, 2.4 - k * 0.3, 1.8); } // frilly arms
      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse);
      if (T >= 1) { ctx.fillStyle = BELLD; const m = 8; for (let i = 0; i < m; i++) E(ctx, -W + (i + 0.5) * (2 * W) / m, 0.6, W / m * 1.05, 2.2); } // scalloped lobes
      else { ctx.fillStyle = BELLD; E(ctx, 0, 0.4, W * 0.9, 2.3); }
      ctx.fillStyle = BELL; ctx.beginPath(); ctx.moveTo(W, 0); ctx.bezierCurveTo(W * 1.05, -H * 1.3, -W * 1.05, -H * 1.3, -W, 0); ctx.quadraticCurveTo(0, 2, W, 0); ctx.fill();
      if (T >= 2) { ctx.fillStyle = BELLD; E(ctx, 0, -H * 0.85, 2.6, 1.8); for (const x of [-0.6, 0.6]) E(ctx, W * x, -H * 0.55, 1.4, 1.1); }
      ctx.restore();
      const top = rim - H * 0.98 * pulse;
      if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, top + 1.5, 0, 1.1);
      jellyFace(ctx, W * 0.28, rim - H * 0.42 * pulse, t, o, { T, cheek: 'rgba(255,200,200,0.55)' });
      return [0, top - 2.4, 0.86];
    },

    // Crystal jellyfish, flat style, front view: a clear, wide dome with thin lines
    // running down it like the spokes of an umbrella, and a ring of glowing green
    // dots round the rim. Baby: a small clear dome with short tentacles. Juvenile:
    // the spokes. Adult: the glowing dots and many fine tentacles. Royal: a crown.
    crystal(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [11, 13.5, 15.5, 16.5][T], H = [8, 9.5, 10.5, 11][T], rim = 1;
      const BELL = '#d5eef8', BELLD = '#a9d6ea', LINE = '#8fc6de', TENT = '#a9d6ea', GLOW = '#56e0a8', GLOWL = '#c6ffe6';
      const pulse = 1 + Math.sin(t * 3) * 0.05, sw = (o.tilt || 0) * 6;
      const nt = [5, 9, 15, 15][T], tl = [7, 10, 14, 15][T];
      ctx.strokeStyle = TENT; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
      for (let i = 0; i < nt; i++) { const x0 = -W * 0.92 + (i * W * 1.84) / (nt - 1); ctx.beginPath(); ctx.moveTo(x0, rim + 1);
        for (let k = 1; k <= 6; k++) { const q = k / 6; ctx.lineTo(x0 + Math.sin(t * 2.4 + i + q * 5) * 1.6 * q - sw * q, rim + 1 + q * tl); } ctx.stroke(); }
      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse);
      ctx.fillStyle = BELLD; E(ctx, 0, 0.4, W * 0.94, 2.2);
      const bell = () => { ctx.beginPath(); ctx.moveTo(W, 0); ctx.bezierCurveTo(W * 1.02, -H * 1.3, -W * 1.02, -H * 1.3, -W, 0); ctx.quadraticCurveTo(0, 2, W, 0); };
      ctx.fillStyle = BELL; bell(); ctx.fill();
      if (T >= 1) { ctx.save(); bell(); ctx.clip(); ctx.strokeStyle = LINE; ctx.lineWidth = 0.8; const n = T >= 2 ? 13 : 9;
        for (let i = 0; i < n; i++) { const x = -W + (i + 0.5) * (2 * W) / n; ctx.beginPath(); ctx.moveTo(x * 0.15, -H * 0.97); ctx.quadraticCurveTo(x * 0.75, -H * 0.7, x, 1); ctx.stroke(); }
        ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; E(ctx, 0, -H * 0.55, W * 0.28, H * 0.2); }
      if (T >= 2) { const m = 11; for (let i = 0; i < m; i++) { const x = -W * 0.92 + (i * W * 1.84) / (m - 1), y = 0.4, g = 0.7 + 0.3 * Math.sin(t * 4 + i); ctx.fillStyle = GLOWL; E(ctx, x, y, 1.5 * g, 1.5 * g); ctx.fillStyle = GLOW; E(ctx, x, y, 0.9, 0.9); } }
      ctx.restore();
      const top = rim - H * 0.98 * pulse;
      if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, top + 1.5, 0, 1.1);
      jellyFace(ctx, W * 0.3, rim - H * 0.45 * pulse, t, o, { T, cheek: 'rgba(255,120,170,0.45)' });
      return [0, top - 2.4, 0.86];
    },

    // Comb jelly, flat style, front view: a clear egg-shaped blob with rows of tiny
    // combs that flash rainbow colours. Baby: a small clear blob with two rainbow
    // rows. Juvenile: four rainbow rows. Adult: two long feathery tentacles. Royal: a crown.
    comb(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [8, 9.5, 10.5, 11][T], H = [10, 12, 13.5, 14][T];
      const BODY = '#f3e9ff', BODYD = '#ddcbf5', TENT = '#f4a6cf', RAIN = ['#ff6b8a', '#ffb347', '#ffe066', '#6ee7a0', '#5cc8ff', '#a78bfa'];
      const pulse = 1 + Math.sin(t * 2.5) * 0.03, sw = (o.tilt || 0) * 6;
      if (T >= 2) { for (const sd of [-1, 1]) { // two long feathery tentacles
        const pts = []; for (let k = 0; k <= 10; k++) { const q = k / 10; pts.push([sd * W * 0.55 + sd * q * 4 + Math.sin(t * 2 + q * 6 + sd) * 2.5 * q - sw * q, H * 0.6 + q * 22]); }
        ctx.strokeStyle = TENT; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
        ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        ctx.lineWidth = 0.7; pts.forEach(([x, y], k) => { if (k && k < 10) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sd * 2.2, y + 1.2); ctx.stroke(); } });
      } }
      ctx.save(); ctx.scale(1, pulse);
      ctx.fillStyle = BODYD; E(ctx, 0, 0.6, W, H);
      ctx.fillStyle = BODY; E(ctx, 0, 0, W * 0.96, H * 0.97);
      const rows = T === 0 ? [-0.5, 0.5] : [-0.82, -0.32, 0.32, 0.82];
      rows.forEach((rx, ri) => { for (let k = 0; k < 9; k++) { const q = (k + 0.5) / 9, y = -H * 0.88 + q * H * 1.76, half = Math.sqrt(Math.max(0, 1 - (y / H) ** 2));
        const c = RAIN[(k + ri * 2 + Math.floor(t * 6)) % RAIN.length]; ctx.fillStyle = c; E(ctx, W * rx * half * 0.92, y, 0.95, 0.75); } });
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; E(ctx, -W * 0.35, -H * 0.55, W * 0.16, H * 0.12, -0.4);
      ctx.restore();
      const top = -H * pulse;
      if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, top + 1.5, 0, 1.05);
      jellyFace(ctx, W * 0.32, -H * 0.05, t, o, { T, er: 1.9, cheek: 'rgba(255,110,170,0.45)' });
      return [0, top - 1];
    },

    // Box jellyfish, flat style, front view: a pale blue bell shaped like a rounded
    // box, with a bundle of tentacles at each corner. Baby: a small box with a short
    // tentacle at each corner. Juvenile: a bundle of long tentacles at each corner.
    // Adult: little dark eyes in a row along the sides. Royal: a crown.
    boxjelly(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [9.5, 11.5, 13, 13.5][T], H = [10, 12, 13.5, 14][T], rim = 2;
      const BELL = '#c9e0ff', BELLD = '#9fc2f2', TENT = '#86a9e6', DARK = '#3b4a7a';
      const pulse = 1 + Math.sin(t * 3) * 0.04, sw = (o.tilt || 0) * 6;
      const per = [1, 3, 3, 4][T], tl = [8, 18, 22, 24][T];
      ctx.strokeStyle = TENT; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      for (const cx of [-1, -0.38, 0.38, 1]) { for (let j = 0; j < per; j++) { const x0 = W * cx * 0.92 + (j - (per - 1) / 2) * 1.2; ctx.beginPath(); ctx.moveTo(x0, rim + 1);
        for (let k = 1; k <= 8; k++) { const q = k / 8; ctx.lineTo(x0 + Math.sin(t * 2 + cx * 3 + j + q * 5) * 2 * q - sw * q, rim + 1 + q * tl * (1 - j * 0.06)); } ctx.stroke(); }
        ctx.fillStyle = BELLD; E(ctx, W * cx * 0.92, rim + 0.8, 1.8, 1.3); } // the little pad each bundle hangs from
      ctx.save(); ctx.translate(0, rim); ctx.scale(1, pulse);
      ctx.fillStyle = BELLD; ctx.beginPath(); ctx.roundRect(-W, -H * 1.05, W * 2, H * 1.05 + 1.2, [W * 0.55, W * 0.55, 3, 3]); ctx.fill();
      ctx.fillStyle = BELL; ctx.beginPath(); ctx.roundRect(-W * 0.88, -H * 1.02, W * 1.76, H * 1.02, [W * 0.5, W * 0.5, 2, 2]); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; E(ctx, -W * 0.45, -H * 0.72, W * 0.14, H * 0.16, 0.2);
      if (T >= 2) { ctx.fillStyle = DARK; for (const x of [-0.94, 0.94]) for (const y of [-0.25, -0.5]) E(ctx, W * x, H * y, 0.75, 0.75); }
      ctx.restore();
      const top = rim - H * 1.05 * pulse;
      if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, top + 1.5, 0, 1.1);
      jellyFace(ctx, W * 0.32, rim - H * 0.42 * pulse, t, o, { T, cheek: 'rgba(255,120,170,0.45)' });
      return [0, top - 1];
    },
  };

  // ---------- shared parts for the later flat shrimp and jellies ----------
  // A side-view fish face: where a hat sits, the crown, one eye (ringed on dark
  // fish), a smile and a cheek. k: { ex, ey, er, ring, mx, my, smile, hx, hy, rot, top }
  function fishFace(ctx, T, t, o, k) {
    const INK = '#2b2440', WH = '#ffffff', { ex, ey, er } = k, blink = (t % 3.4) < 0.12 ? 0.15 : 1;
    headAt(ctx, k.hx, k.hy, k.rot, [0.8, 0.9, 1, 1.08][T]);
    if (T === 3 && !o.noCrown) tinyCrown(ctx, k.cx != null ? k.cx : k.hx, k.cy != null ? k.cy : k.hy, k.crot != null ? k.crot : k.rot, 1);
    if (k.ring) { ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1); }
    if (o.dead) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - 2.2, ey - 2.2); ctx.lineTo(ex + 2.2, ey + 2.2); ctx.moveTo(ex + 2.2, ey - 2.2); ctx.lineTo(ex - 2.2, ey + 2.2); ctx.stroke();
    } else {
      ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.15 * blink);
      if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
      ctx.strokeStyle = k.smile || INK; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(k.mx, k.my, 1.4, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1, ey + er + 3, 1.8, 1.3);
    lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, k.ring ? er + 1 : 0, blink]);
    return k.top;
  }
  // Front-view crab parts (the red reef crab's build): legs, eye stalks, shell, face.
  function crabLegs(ctx, W, H, t, col) {
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) {
      const st = Math.sin(t * 7 + i * 2 + (sd > 0 ? 1 : 0)) * 0.8, by = H * (0.05 + i * 0.38);
      ctx.beginPath(); ctx.moveTo(sd * W * 0.8, by); ctx.quadraticCurveTo(sd * (W + 2.2), by + 0.8 + st * 0.3, sd * (W + 3), by + 4 + st); ctx.stroke();
    }
  }
  function crabStalks(ctx, W, H, col) {
    const g = W * 0.5, ey = -H * 1.22;
    ctx.strokeStyle = col; ctx.lineWidth = 2;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * g * 0.85, -H * 0.75); ctx.lineTo(sd * g, ey + 1.5); ctx.stroke(); }
  }
  function crabShell(ctx, W, H, fill) {
    ctx.beginPath(); ctx.moveTo(-W, H * 0.1);
    ctx.bezierCurveTo(-W * 1.02, -H * 1.15, W * 1.02, -H * 1.15, W, H * 0.1);
    ctx.bezierCurveTo(W * 0.9, H * 0.85, -W * 0.9, H * 0.85, -W, H * 0.1); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function crabFace(ctx, W, H, bob, T, t, o, cs) {
    const INK = '#2b2440', WH = '#ffffff', g = W * 0.5, ey = -H * 1.22 + bob, er = 1.9, blink = (t % 3.4) < 0.12 ? 0.15 : 1;
    if (T === 3 && !o.noCrown) tinyCrown(ctx, 0, -H * 0.9 + bob, 0, cs || 1);
    ctx.fillStyle = WH; for (const sd of [-1, 1]) E(ctx, sd * g, ey, er + 0.9, er + 0.9);
    if (o.dead) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      for (const sd of [-1, 1]) { const ex = sd * g; ctx.beginPath(); ctx.moveTo(ex - 1.6, ey - 1.6); ctx.lineTo(ex + 1.6, ey + 1.6); ctx.moveTo(ex + 1.6, ey - 1.6); ctx.lineTo(ex - 1.6, ey + 1.6); ctx.stroke(); }
    } else {
      ctx.fillStyle = INK; for (const sd of [-1, 1]) E(ctx, sd * g, ey, er, er * 1.1 * blink);
      if (blink === 1) { ctx.fillStyle = WH; for (const sd of [-1, 1]) E(ctx, sd * g + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, -H * 0.2 + bob, 1.8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,110,140,0.45)'; for (const sd of [-1, 1]) E(ctx, sd * W * 0.38, -H * 0.12 + bob, 1.8, 1.2);
    headAt(ctx, 0, ey - er - 1.6, 0, [0.72, 0.8, 0.86, 0.9][T]);
    lastFace = faceAt(ctx, [0, ey, g, 1, false, er, er + 0.9, blink]);
    return [0, -H * 0.9 - 1 + bob];
  }
  // A small plain crown (a hat replaces it); s scales it.
  function tinyCrown(ctx, x, y, rot, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); ctx.fillStyle = '#ffc83d';
    crownShape(ctx);
    ctx.restore();
  }
  // Shrimp feelers: short on a baby and juvenile, then n long whips arching back.
  function shrimpFeelers(ctx, L, Hh, T, wav, short, long, n) {
    ctx.lineCap = 'round';
    if (T < 2) { ctx.strokeStyle = short; ctx.lineWidth = 1;
      for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.35); ctx.quadraticCurveTo(L * 1.25, -Hh * (1 + k * 0.4), L * (1.35 + k * 0.1), -Hh * (1.4 + k * 0.5) + wav * 4); ctx.stroke(); } }
    else { ctx.strokeStyle = long; ctx.lineWidth = 1.2;
      for (let k = 0; k < n; k++) { ctx.beginPath(); ctx.moveTo(L * 0.85, -Hh * 0.35); ctx.bezierCurveTo(L * 1.5, -Hh * (1.6 + k * 0.5), L * 0.6, -Hh * (3 + k * 0.4) + wav * 6, -L * (0.3 + k * 0.35), -Hh * (2.4 + k * 0.3) + wav * 8); ctx.stroke(); } }
  }
  // The curved shrimp body, as a path-builder (call it, then fill or clip).
  function shrimpBody(ctx, L, Hh) {
    return () => { ctx.beginPath(); ctx.moveTo(L * 0.9, -Hh * 0.1); ctx.bezierCurveTo(L * 0.75, -Hh * 1.15, -L * 0.35, -Hh * 1.25, -L * 0.85, -Hh * 0.25);
      ctx.lineTo(-L * 0.85, Hh * 0.3); ctx.bezierCurveTo(-L * 0.3, Hh * 0.7, L * 0.55, Hh * 0.9, L * 0.9, -Hh * 0.1); ctx.closePath(); };
  }
  // A shrimp's hat spot, crown, nose spike, one eye, smile and cheek. Returns the top point.
  function shrimpHead(ctx, L, Hh, T, t, o, k) {
    const INK = '#2b2440', WH = '#ffffff';
    headAt(ctx, L * 0.5, -Hh * 1.05, 0.3, [0.8, 0.9, 1, 1.08][T]);
    if (T === 3 && !o.noCrown) tinyCrown(ctx, L * 0.5, -Hh * 1.05, 0.3, 1);
    if (k.nose) { ctx.fillStyle = k.nose; ctx.beginPath(); ctx.moveTo(L * 0.7, -Hh * 0.75); ctx.lineTo(L * 1.12, -Hh * 0.55); ctx.lineTo(L * 0.82, -Hh * 0.38); ctx.closePath(); ctx.fill(); }
    const ex = L * 0.68, ey = -Hh * 0.45, er = 2.1, blink = (t % 3.4) < 0.12 ? 0.15 : 1;
    ctx.fillStyle = WH; E(ctx, ex, ey, er + 1, er + 1);
    if (o.dead) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke();
    } else {
      ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
      if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
      ctx.strokeStyle = k.smile || INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(L * 0.86, Hh * 0.12, 1.3, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.5, ey + er + 2.8, 1.6, 1.1);
    lastFace = faceAt(ctx, [ex, ey, 0, 1, true, er, er + 1, blink]);
    return [L * 0.5, -Hh * 1.0 - 1];
  }
  // A front-view jelly face: two eyes g apart from the middle at height ey, a smile and cheeks.
  // A jelly's face. k.T is its stage: a baby gets big sparkly eyes set a little wider and
  // lower, a tiny smile and rosy cheeks, so it reads as a baby; a juvenile a little of that.
  function jellyFace(ctx, g, ey, t, o, k) {
    const T = k.T == null ? 2 : k.T, boost = [1.38, 1.16, 1, 1][T], er0 = k.er || 2.1;
    const INK = '#2b2440', WH = '#ffffff', er = er0 * boost, blink = (t % 3.4) < 0.12 ? 0.15 : 1;
    g *= [1.12, 1.05, 1, 1][T]; ey += er0 * (boost - 1) * 0.5;
    if (k.ring) { ctx.fillStyle = WH; for (const ex of [-g, g]) E(ctx, ex, ey, er + 0.9, er + 0.9); }
    if (o.dead) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      for (const ex of [-g, g]) { ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke(); }
    } else {
      ctx.fillStyle = INK; for (const ex of [-g, g]) E(ctx, ex, ey, er, er * 1.1 * blink);
      if (blink === 1) {
        ctx.fillStyle = WH; for (const ex of [-g, g]) E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.34, er * 0.34);
        if (T <= 1) for (const ex of [-g, g]) E(ctx, ex - er * 0.32, ey + er * 0.4, er * 0.16, er * 0.16); // a second little sparkle
      }
      ctx.strokeStyle = k.smile || INK; ctx.lineWidth = 1.2;
      const sr = er0 * (T ? 0.8 : 0.62); // a baby's smile stays tiny
      ctx.beginPath(); ctx.arc(0, ey + er + 0.3, sr, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    const cs = [1.25, 1.1, 1, 1][T];
    ctx.fillStyle = k.cheek; for (const ex of [-g - er - 1.3, g + er + 1.3]) E(ctx, ex, ey + er + 0.7, 1.9 * cs, 1.3 * cs);
    lastFace = faceAt(ctx, [0, ey, g, 1, false, er, k.ring ? er + 0.9 : 0, blink]);
  }


  // How a hat sits on a pet seen side-on: its size, a shift (in hat units) and a forward tip.
  // A fish's hat is sunk onto the head; the seahorse's small upright head takes a smaller
  // hat set higher and further back, clear of its eye.
  // Pets with a small head for their size wear smaller hats (hat) and smaller eyewear (eyes).
  const SHRIMP_FIT = { hat: 0.85, eyes: 0.72 };
  const WEAR_FIT = {
    coralband: SHRIMP_FIT, bumblebee: SHRIMP_FIT, camel: { hat: 0.85, eyes: 0.6 }, squat: SHRIMP_FIT, marble: SHRIMP_FIT,
    cleaner: SHRIMP_FIT, fireshrimp: SHRIMP_FIT, peppermint: SHRIMP_FIT, pistol: SHRIMP_FIT,
    friedegg: { hat: 0.72, eyes: 1 }, // the hat sits on the small yolk, not the wide disc
    comb: { hat: 0.8, eyes: 1 },
  };
  // How wide the part of each hat that sits on the head is, at scale 1 (its brim, or its base if it has no brim).
  const HAT_BASE = { bow: 20, shark: 22, cap: 20, party: 14, tophat: 24, beanie: 21, pirate: 28, chef: 17.4, headphones: 26, sailor: 21,
    wizard: 27, cowboy: 32, viking: 20, straw: 33, starfish: 17, shell: 24, diver: 23, propeller: 20, jellycap: 21, captain: 22,
    bucket: 28, crab: 20, catears: 22 };
  const HAT_FIT = { fish: { k: 0.74, dx: -0.6, dy: 2.4, tip: 0.12 }, seahorse: { k: 0.58, dx: -2.2, dy: -1.2, tip: 0.05 }, peacock: { k: 1, dx: 0, dy: 0.6, tip: 0 } };

  /** Draw a pet centred on the current origin. o: { squash, tilt, dead, scale, style } */
  function draw(ctx, sp, stage, t, o) {
    o = o || {};
    hatTime = t || 0;
    const st = o.style || null;
    const f = styled(form(sp, stage), st), P = palette(f);
    const size = (f.flat ? 1 : 1 + Math.min(stage, 2) * 0.09) * (o.scale || 1); // staged pets grow in their own drawings
    const sq = o.squash || 0;
    ctx.save();
    ctx.scale(size, size);
    baseM = ctx.getTransform ? ctx.getTransform() : null; lastHead = null; lastFace = null; lastFront = null;
    // A hat replaces the royal crown; eyewear sits round the eye, so the crown stays with it.
    o = Object.assign({}, o, { noCrown: !!(st && st.hat) }); // a hat replaces the royal crown; eyewear sits round the eye, clear of it
    if (!f.flat) aura(ctx, f, P, t);
    ctx.scale((1 + sq * 0.22) * (f.sx || 1), (1 - sq * 0.2) * (f.sy || 1));
    const B = BOX[sp.type] || BOX_ANY;
    curF = f;
    extraBack(ctx, f.extra, B, P, t);
    extraBack(ctx, f.extra2, B, P, t + 0.7);
    const top = BODY[sp.type](ctx, f, P, t, o);
    const topQ = mapPt(ctx, top[0], top[1]);
    extraFront(ctx, f.extra, B, P, t);
    extraFront(ctx, f.extra2, B, P, t + 0.7);
    // With two decorations, a halo is lifted clear of the other one.
    const lift = (k) => (k === 'halo' && f.crest && f.crest2 ? -9 * (top[2] || 1) : 0);
    if (f.crest2) crest(ctx, f.crest2, top[0], top[1] + lift(f.crest2), P, t + 1, top[2]);
    crest(ctx, f.crest, top[0], top[1] + lift(f.crest), P, t, top[2]);
    if (baseM) ctx.setTransform(baseM); // hats and eyewear go in the plain frame, at the spots the body reported
    const sg = Math.max(0, Math.min(3, stage));
    // Eyewear first, round the eye: the pupil is drawn again on top of the lens.
    if (st && st.eyes && lastFace) eyewear(ctx, st.eyes, lastFace, { dead: o.dead });
    // Then the hat, on the head. Each pet reports its head as [x, y, size, angle], where 20 x size is
    // about the width of its head; every hat is scaled so the part that sits on the head (its brim
    // or base, HAT_BASE) spans about 1.1 head widths.
    if (st && st.hat) {
      const hg = [0.78, 0.88, 0.96, 1][sg] * ((WEAR_FIT[sp.type] || {}).hat || 1); // babies and small-headed pets have smaller heads
      if (lastHead) lastHead = [lastHead[0], lastHead[1], lastHead[2] * hg, lastHead[3]];
      const fitHat = (k) => (k * 20 * 1.1) / (HAT_BASE[HAT_RENAMED[st.hat] || st.hat] || 22);
      if (st.hat === 'headphones' && lastFace && lastFace[4] && lastHead) sidePhones(ctx, lastFace, sp.type === 'seahorse' ? [lastHead[0], lastHead[1], lastHead[2] * 0.65, lastHead[3]] : lastHead);
      else if (lastHead && lastFace && lastFace[4]) { // side-on: the head point is shifted and tipped to sit on a profile head
        const fit = HAT_FIT[sp.type] || HAT_FIT.fish, k = lastHead[2] * fit.k;
        hat(ctx, st.hat, lastHead[0] + fit.dx * k, lastHead[1] + fit.dy * k, fitHat(k), lastHead[3] * 0.6 + fit.tip);
      }
      else if (lastHead) hat(ctx, st.hat, lastHead[0], lastHead[1], fitHat(lastHead[2]), lastHead[3] * 0.6);
      else { // a jelly with no head point: the hat rests on the top of the bell
        const k = (top[2] || 1) * topQ[2] * [0.66, 0.8, 0.92, 1][sg] * ((WEAR_FIT[sp.type] || {}).hat || 1);
        hat(ctx, st.hat, topQ[0], topQ[1] + 1.6 * k, fitHat(k));
      }
    }
    if (lastFront) { ctx.save(); lastFront(ctx); ctx.restore(); } // body parts that sit in front of a hat (the mantis shrimp's antennae)
    ctx.restore();
  }

  // Draw a pet so that what was actually drawn fills a square canvas of side `px`
  // (with a little margin). Baby forms are drawn small in the shared 92-unit box,
  // so a fixed scale leaves them tiny in a collection tile.
  let fitScratch = null;
  const FIT_S = 256, FIT_K = FIT_S / 120; // a roomier box than 92, so tall hats and fins are not cut off
  // Draw the pet large off screen and find the box around what was drawn (scratch pixels).
  function measure(sp, stage, opts) {
    const S = FIT_S;
    if (!fitScratch) { fitScratch = document.createElement('canvas'); fitScratch.width = fitScratch.height = S; }
    const f = fitScratch.getContext('2d', { willReadFrequently: true });
    f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, S, S);
    f.setTransform(FIT_K, 0, 0, FIT_K, S / 2, S / 2);
    draw(f, sp, stage, opts.t != null ? opts.t : STILL_T, { style: opts.style });
    const d = f.getImageData(0, 0, S, S).data;
    let x0 = S, y0 = S, x1 = -1, y1 = -1, ink = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (d[(y * S + x) * 4 + 3] > 24) { ink++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return x1 < 0 ? null : { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, ink };
  }
  /** How much to zoom a pet so what is drawn fills `fill` of its 92-unit box (for renderTo's zoom). */
  const SWIM_INK = 4000; // how much ink (pixels in the measuring canvas) every pet covers in a swim: about a typical fish
  const zoomCache = new Map();
  function fitZoom(sp, stage, opts) {
    opts = opts || {};
    const key = sp.id + ':' + stage + ':' + (opts.fill || 0.8) + ':' + JSON.stringify(opts.style || {});
    if (zoomCache.has(key)) return zoomCache.get(key);
    const b = measure(sp, stage, opts);
    const z = b ? Math.min(2.4, (92 * (opts.fill || 0.8)) / (Math.max(b.w, b.h) / FIT_K)) : 1;
    zoomCache.set(key, z);
    return z;
  }
  /** How much to zoom a pet in a swim so every pet looks about as big as the others: sized by
   *  how much of it is drawn (its ink), not by its longest side, so a round jelly is not drawn
   *  much bigger than a long thin fish. Never longer than `max` of the 92-unit box. */
  const swimCache = new Map();
  const JELLIES = new Set(['jelly', 'upsidedown', 'blubber', 'nettle', 'friedegg', 'lagoon', 'purplestripe', 'flowerhat', 'lionsmane', 'crystal', 'comb', 'boxjelly']);
  const JELLY_SWIM = [0.72, 0.82, 0.9, 0.94]; // baby, juvenile, adult, royal
  function swimZoom(sp, stage, opts) {
    opts = opts || {};
    const key = sp.id + ':' + stage + ':' + JSON.stringify(opts.style || {});
    if (swimCache.has(key)) return swimCache.get(key);
    const b = measure(sp, stage, opts);
    let z = 1;
    if (b) {
      const fit = (92 * 0.5) / (Math.max(b.w, b.h) / FIT_K); // the old size: longest side fitted to half the box
      z = Math.sqrt(SWIM_INK / b.ink); // the same ink as every other pet
      z = Math.min(z, fit * 1.12, 2.4); // a thin pet grows a little at most, so it never gets too long
      if (JELLIES.has(sp.type)) z *= JELLY_SWIM[Math.max(0, Math.min(3, stage))]; // jellies swim smaller, babies smallest
    }
    swimCache.set(key, z);
    return z;
  }
  const centreCache = new Map();
  function centreOf(sp, stage, opts) { // the middle of what is drawn, in drawing units from the pet's origin
    const key = sp.id + ':' + stage + ':' + JSON.stringify(opts.style || {});
    if (centreCache.has(key)) return centreCache.get(key);
    const b = measure(sp, stage, { style: opts.style });
    const c = b ? [(b.x0 + b.w / 2 - FIT_S / 2) / FIT_K, (b.y0 + b.h / 2 - FIT_S / 2) / FIT_K] : [0, 3];
    centreCache.set(key, c);
    return c;
  }
  function fitInto(c, px, sp, stage, opts) {
    const b = measure(sp, stage, opts);
    if (!b) return;
    const { x0, y0, w, h } = b, room = px * (1 - 2 * (opts.pad == null ? 0.1 : opts.pad));
    const sc = Math.min(room / w, room / h, (px * 0.95) / 40); // don't blow tiny drawings up past a sensible size
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingQuality = 'high';
    c.drawImage(fitScratch, x0, y0, w, h, (px - w * sc) / 2, (px - h * sc) / 2, w * sc, h * sc);
  }

  /** Render a pet into its own small canvas (collection tiles, evolution line). */
  // A still picture (no opts.t) is drawn at this moment of the animation. Not 0: every
  // pet blinks at the start of its cycle, so at t = 0 they all looked asleep.
  const STILL_T = 1;
  function renderTo(canvas, sp, stage, opts) {
    opts = opts || {};
    const css = opts.size || canvas.clientWidth || 64;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (canvas.width !== Math.round(css * dpr) || canvas.height !== canvas.width) { canvas.width = canvas.height = Math.round(css * dpr); }
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, canvas.width, canvas.height);
    if (opts.fit) fitInto(c, canvas.width, sp, stage, opts);
    else {
      const k = ((css * dpr) / 92) * (opts.zoom || 1);
      // A zoomed pet is centred on what is actually drawn (with what it wears), not on its origin,
      // so a long low pet does not sit in the top half of its tile.
      const ctr = opts.zoom ? centreOf(sp, stage, opts) : [0, 3];
      c.setTransform(k, 0, 0, k, canvas.width / 2 - ctr[0] * k, canvas.height / 2 - ctr[1] * k);
      draw(c, sp, stage, opts.t != null ? opts.t : STILL_T, { style: opts.style });
    }
    if (opts.silhouette && opts.mark === false) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = opts.shade || '#ddd6f7';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalCompositeOperation = 'source-over';
    } else if (opts.silhouette) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = '#ddd6f7'; // a soft lilac shape on the light panels
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#8b7bf7';
      c.font = `800 ${canvas.width * 0.34}px "Trebuchet MS", system-ui, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('?', canvas.width / 2, canvas.height / 2);
    }
  }

  /**
   * Draw one designed stage of a creature that is not (yet) a pet in the game.
   * Used by the design preview page. look: { h1, h2, eyes, mouth, pattern }.
   */
  function previewTo(canvas, type, tier, opts) {
    opts = opts || {};
    const css = opts.size || canvas.clientWidth || 64, dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (canvas.width !== Math.round(css * dpr) || canvas.height !== canvas.width) canvas.width = canvas.height = Math.round(css * dpr);
    const c = canvas.getContext('2d'), look = opts.look || {};
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
    const k = (css * dpr) / 92;
    c.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2 - 2 * k);
    const f = {
      name: '', h1: look.h1 == null ? 24 : look.h1, h2: look.h2 == null ? 44 : look.h2, pattern: look.pattern || 'none',
      crest: null, crest2: null, finish: look.finish || 'gloss', spark: tier >= 3 ? 'star' : 'diamond',
      sparks: 0, rings: 0, grow: tier, tier, // designed stages bring their own effects
      extra: null, extra2: null, mark: 'none', sx: 1, sy: 1, eyes: look.eyes || 'big', mouth: look.mouth || 'smile',
      flat: !!opts.flat,
    };
    const P = palette(f), t = opts.t || 0;
    c.save();
    if (opts.zoom) c.scale(opts.zoom, opts.zoom);
    if (tier < 3 && !opts.flat) aura(c, f, P, t); // the flat style has no glow at all
    curF = f;
    BODY[type](c, f, P, t, {});
    c.restore();
  }

  // A pet's own name without its rank: the top form's name is the rank (sp.top, e.g.
  // "Royal") followed by the form before it ("Royal Sudora" = "Royal" + "Sudora"),
  // so the short name is that earlier form's name. Other forms have no prefix.
  function shortName(sp, stage) {
    const st = sp.stages ? Math.min(stage, sp.stages - 1) : stage, name = form(sp, stage).name;
    return sp.stages && st === sp.stages - 1 && st > 0 && name === sp.top + ' ' + sp.names[st - 1] ? sp.names[st - 1] : name;
  }
  window.Creatures = { SPECIES, OLD_TYPES, RETIRED, form, shortName, draw, renderTo, previewTo, fitZoom, swimZoom, _measure: measure, hat, eyewear, HAT_RENAMED }; // hat and eyewear: the Style Shop draws item-only thumbnails
})();
