/* Jelly Drift — the pets.
 *
 * 59 species, each its own animal: cephalopods, other mollusks and
 * crustaceans, twenty reef fish, plus Mochi the jellyfish (the mascot, once called Pip). Every species
 * evolves without limit:
 * forms 1-3 are hand-named, and every form after that is generated from a
 * seed (species + form number), so its colours, pattern, crest and aura are
 * always the same for every player but never repeat.
 *
 * Everything is drawn with canvas paths, centred on (0,0), facing right,
 * inside roughly a 40-unit radius.
 */
(() => {
  'use strict';
  const TAU = Math.PI * 2;

  const RAW = [
    ['jelly', ['Mochi', 'Mochiko', 'Mochira', 'Crown Mochira'], 315, 275, 'spots'],
    ['dumbo', ['Bloop', 'Bloomer', 'Bellarose'], 20, 340, 'none'],
    ['firefly', ['Glim', 'Glowette', 'Halora'], 175, 205, 'star'],
    ['mantis', ['Zap', 'Zapple', 'Voltide'], 52, 190, 'stripes'],
    ['cuttlefish', ['Frill', 'Frillow', 'Frillentine'], 150, 215, 'spots'],
    ['seaangel', ['Finn', 'Finley', 'Finnarch'], 28, 50, 'stripes'],
    ['krill', ['Dart', 'Dartlin', 'Dartagon'], 200, 232, 'none'],
    ['scallop', ['Coralie', 'Coralisa', 'Coraqueen'], 345, 20, 'spots'],
    ['copepod', ['Mote', 'Minnox', 'Leviamote'], 135, 100, 'stripes'],
    ['bobtail', ['Blink', 'Blinka', 'Blinkstar'], 265, 300, 'star'],
    ['seahare', ['Puff', 'Puffle', 'Puffernaut'], 48, 30, 'spots'],
    ['conch', ['Spike', 'Spikard', 'Spikolossus'], 10, 40, 'none'],
    ['clam', ['Bub', 'Bubbon', 'Bubbarian'], 185, 160, 'star'],
    ['yeti', ['Pom', 'Pompom', 'Pomperor'], 320, 290, 'stripes'],
    ['spidercrab', ['Nettle', 'Nettlor', 'Nettlord'], 95, 130, 'spots'],
    ['squid', ['Ink', 'Inkwell', 'Inkmaster'], 250, 280, 'none'],
    ['octopus', ['Squib', 'Squibble', 'Squidmiral'], 0, 25, 'spots'],
    ['slug', ['Noodle', 'Noodlet', 'Noodragon'], 40, 15, 'stripes'],
    ['vampire', ['Wisp', 'Wispin', 'Wisperion'], 190, 260, 'star'],
    ['isopod', ['Kelpie', 'Kelpling', 'Kelpthorn'], 130, 160, 'stripes'],
    ['crab', ['Snip', 'Snipper', 'Snippora', 'Royal Snippora'], 140, 150, 'none'],
    ['lobster', ['Clack', 'Clacker', 'Clackjaw'], 210, 190, 'spots'],
    ['snail', ['Pebble', 'Pebbler', 'Boulderclaw'], 35, 20, 'spots'],
    ['hermit', ['Scuttle', 'Scuttler', 'Scuttlora', 'Royal Scuttlora'], 215, 20, 'none'],
    ['fiddler', ['Nib', 'Nibbler', 'Nibsidian'], 160, 200, 'star'],
    ['nautilus', ['Shelly', 'Shellby', 'Shellossus'], 120, 90, 'none'],
    ['barnacle', ['Tumble', 'Tumbler', 'Tidaltum'], 195, 170, 'stripes'],
    ['limpet', ['Mossy', 'Mossback', 'Mossarch'], 85, 60, 'spots'],
    ['cowrie', ['Dome', 'Domino', 'Domerald'], 150, 45, 'star'],
    ['shrimp', ['Ember', 'Emberlin', 'Emberdome'], 15, 45, 'stripes'],
    ['clownfish', ['Tango', 'Tangelo', 'Tangerine', 'Royal Tangerine'], 24, 40, 'none'],
    ['bluetang', ['Azzu', 'Azurel', 'Azurine', 'Royal Azurine'], 220, 50, 'none'],
    ['gramma', ['Plumi', 'Plumette', 'Plumora', 'Regal Plumora'], 275, 48, 'none'],
    ['banggai', ['Bangi', 'Banglet', 'Bangora', 'Royal Bangora'], 220, 240, 'none'],
    ['firefish', ['Flick', 'Flicker', 'Flickara', 'Royal Flickara'], 12, 45, 'none'],
    ['blenny', ['Tuft', 'Tufty', 'Tuftwick', 'Royal Tuftwick'], 100, 80, 'none'],
    ['goby', ['Gobi', 'Gobbit', 'Gobbelo', 'Royal Gobbelo'], 45, 200, 'none'],
    ['mandarin', ['Mandi', 'Mandel', 'Mandora', 'Emperor Mandora'], 215, 25, 'none'],
    ['angel', ['Halo', 'Haloette', 'Halomir', 'Imperial Halomir'], 225, 50, 'none'],
    ['seahorse', ['Pony', 'Ponette', 'Ponorah', 'Royal Ponorah'], 8, 20, 'none'],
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
    ['harlequin', ['Harley', 'Harlet', 'Harlora', 'Royal Harlora'], 330, 260, 'none'],
    ['upsidedown', ['Flip', 'Fliplet', 'Flippora', 'Royal Flippora'], 180, 165, 'none'],
    ['blubber', ['Blubby', 'Blublet', 'Blubbora', 'Royal Blubbora'], 225, 250, 'none'],
    ['nettle', ['Nettie', 'Nettlet', 'Nettora', 'Royal Nettora'], 32, 8, 'none'],
  ];
  // Pets redrawn in the flat style with a fixed number of designed stages
  // (Baby, Juvenile, Adult, then a top stage). They stop evolving at the last one.
  const STAGED = { clownfish: 4, jelly: 4, bluetang: 4, gramma: 4, banggai: 4, firefish: 4, blenny: 4, goby: 4, mandarin: 4, angel: 4, seahorse: 4, yellowtang: 4, chromis: 4, pajama: 4, tailspot: 4, sixline: 4, flasher: 4, flame: 4, beauty: 4, foxface: 4, lionfish: 4, cleaner: 4, fireshrimp: 4, peppermint: 4, anemone: 4, pistol: 4, harlequin: 4, hermit: 4, crab: 4, upsidedown: 4, blubber: 4, nettle: 4 };
  // What the top stage is called, when 'Royal' doesn't fit the animal.
  const TOPS = { jelly: 'Crown', gramma: 'Regal', mandarin: 'Emperor', angel: 'Imperial' };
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
    jelly: 'Moon jellyfish', dumbo: 'Dumbo octopus', firefly: 'Firefly squid', mantis: 'Mantis shrimp', cuttlefish: 'Cuttlefish',
    seaangel: 'Sea angel', krill: 'Krill', scallop: 'Scallop', copepod: 'Copepod', bobtail: 'Bobtail squid',
    seahare: 'Sea hare', conch: 'Conch', clam: 'Clam', yeti: 'Yeti crab', spidercrab: 'Spider crab',
    squid: 'Squid', octopus: 'Octopus', slug: 'Sea slug', vampire: 'Vampire squid', isopod: 'Isopod',
    crab: 'Red reef crab', lobster: 'Lobster', snail: 'Sea snail', hermit: 'Blue leg hermit crab', fiddler: 'Fiddler crab',
    nautilus: 'Nautilus', barnacle: 'Barnacle', limpet: 'Limpet', cowrie: 'Cowrie', shrimp: 'Shrimp', clownfish: 'Clownfish', bluetang: 'Blue tang', gramma: 'Royal gramma', banggai: 'Banggai cardinalfish', firefish: 'Firefish', blenny: 'Blenny', goby: 'Yellow watchman goby', mandarin: 'Mandarin fish', angel: 'Emperor angelfish', seahorse: 'Seahorse', yellowtang: 'Yellow tang', chromis: 'Blue-green chromis', pajama: 'Pajama cardinalfish', tailspot: 'Tailspot blenny', sixline: 'Six line wrasse', flasher: 'Flasher wrasse', flame: 'Flame angelfish', beauty: 'Coral beauty', foxface: 'Foxface', lionfish: 'Lionfish', cleaner: 'Cleaner shrimp', fireshrimp: 'Fire shrimp', peppermint: 'Peppermint shrimp', anemone: 'Sexy anemone shrimp', pistol: 'Tiger pistol shrimp', harlequin: 'Harlequin shrimp', upsidedown: 'Upside-down jellyfish', blubber: 'Blue blubber jellyfish', nettle: 'Pacific sea nettle',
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
  let curF = null; // the form being drawn, so the face can read its features
  // side: the pet is seen in profile, so it shows one eye, with the mouth and
  // blush moved toward the front of the face (pets face right).
  function face(ctx, x, y, g, o, t, P, sc, side) {
    lastFace = [x, y, side ? 0 : g, sc || 1, !!side];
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
  function hat(ctx, kind, x, y, sc) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc || 1, sc || 1);
    ctx.lineJoin = 'round';
    if (kind === 'bow') {
      ctx.fillStyle = '#ff5fa2'; ctx.strokeStyle = '#c93677'; ctx.lineWidth = 1;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(s * 11, -10); ctx.lineTo(s * 11, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#c93677'; ctx.beginPath(); ctx.arc(0, -3, 3, 0, TAU); ctx.fill();
    } else if (kind === 'flower') {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 5;
        ctx.beginPath(); ctx.arc(4 + Math.cos(a) * 5, -5 + Math.sin(a) * 5, 4, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#ffd95e'; ctx.beginPath(); ctx.arc(4, -5, 3, 0, TAU); ctx.fill();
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
      ctx.fillStyle = '#2b2440';
      ctx.beginPath(); ctx.moveTo(-14, 1); ctx.quadraticCurveTo(0, -5, 14, 1); ctx.lineTo(9, -11); ctx.quadraticCurveTo(0, -17, -9, -11); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd95e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-13, 0.5); ctx.quadraticCurveTo(0, -5.5, 13, 0.5); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -8.5, 2.6, 0, TAU); ctx.fill(); ctx.fillRect(-1.6, -6.6, 3.2, 1.8);
    } else if (kind === 'chef') {
      ctx.fillStyle = '#fff';
      for (const q of [[-5.5, -13, 5.2], [0, -15.5, 6.2], [5.5, -13, 5.2]]) { ctx.beginPath(); ctx.arc(q[0], q[1], q[2], 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.rect(-7.5, -11, 15, 11); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-7.5, -3.5); ctx.lineTo(7.5, -3.5); ctx.stroke();
    } else if (kind === 'headphones') {
      ctx.strokeStyle = '#2b2440'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 7, 14, Math.PI * 1.17, Math.PI * 1.83); ctx.stroke();
      for (const sd of [-1, 1]) { ctx.fillStyle = '#ff5fa2'; ctx.beginPath(); ctx.ellipse(sd * 12.5, 3, 3.6, 5.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2b2440'; ctx.beginPath(); ctx.ellipse(sd * 13.6, 3, 1.5, 3.6, 0, 0, TAU); ctx.fill(); }
    } else if (kind === 'sailor') {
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
    }
    ctx.restore();
  }
  function eyewear(ctx, kind, fc) {
    const g = fc[2], side = fc[4], xs = side ? [0] : [-g, g], k = side ? 1.3 : 1; // one lens on a profile
    ctx.save();
    ctx.translate(fc[0], fc[1]); ctx.scale(fc[3], fc[3]);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (kind === 'round') {
      ctx.strokeStyle = '#3a1b52'; ctx.lineWidth = 1.4; ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (const ex of xs) { ctx.beginPath(); ctx.arc(ex, 0, 4.8 * k, 0, TAU); ctx.fill(); ctx.stroke(); }
      ctx.beginPath();
      if (side) { ctx.moveTo(-4.8 * k, 0); ctx.lineTo(-4.8 * k - 5, -1.5); } // the arm going back over the ear
      else { ctx.moveTo(-g + 4.8, 0); ctx.lineTo(g - 4.8, 0); }
      ctx.stroke();
    } else if (kind === 'shades') {
      ctx.fillStyle = '#1b1b2b';
      for (const ex of xs) { ctx.beginPath(); ctx.ellipse(ex, 0.5, 5.4 * k, 4 * k, 0, 0, TAU); ctx.fill(); }
      if (side) ctx.fillRect(-5.4 * k - 5, -2.4, 6, 1.8); else ctx.fillRect(-g, -2.4, g * 2, 1.8);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
      for (const ex of xs) { ctx.beginPath(); ctx.moveTo(ex - 2.5, -1); ctx.lineTo(ex, -2); ctx.stroke(); }
    } else if (kind === 'star') {
      ctx.fillStyle = '#ffd95e'; ctx.strokeStyle = '#c99a1e'; ctx.lineWidth = 1;
      ctx.beginPath();
      if (side) { ctx.moveTo(-5, 0); ctx.lineTo(-11, -1.5); } else { ctx.moveTo(-g + 3, 0); ctx.lineTo(g - 3, 0); }
      ctx.stroke();
      for (const ex of xs) { starPath(ctx, ex, 0, 6.2 * k); ctx.fill(); ctx.stroke(); }
    } else if (kind === 'heart') {
      ctx.strokeStyle = '#c93677'; ctx.lineWidth = 1.2; ctx.fillStyle = 'rgba(255,95,162,0.78)';
      ctx.beginPath();
      if (side) { ctx.moveTo(-5.5, -0.5); ctx.lineTo(-11.5, -2); } else { ctx.moveTo(-g + 4.5, -0.5); ctx.lineTo(g - 4.5, -0.5); }
      ctx.stroke();
      for (const ex of xs) {
        const r = 5.6 * k;
        ctx.beginPath(); ctx.moveTo(ex, r * 0.9);
        ctx.bezierCurveTo(ex - r * 1.5, -r * 0.1, ex - r * 0.75, -r * 1.15, ex, -r * 0.4);
        ctx.bezierCurveTo(ex + r * 0.75, -r * 1.15, ex + r * 1.5, -r * 0.1, ex, r * 0.9);
        ctx.fill(); ctx.stroke();
      }
    } else if (kind === 'monocle') {
      const ex = xs[xs.length - 1]; // worn on the eye nearer the front
      ctx.strokeStyle = '#d9a520'; ctx.lineWidth = 1.5; ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.arc(ex, 0, 5 * k, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(ex + 3.4 * k, 3.7 * k); ctx.quadraticCurveTo(ex + 7, 10, ex + 3, 14); ctx.stroke(); // its chain
    } else if (kind === 'patch') {
      const ex = xs[0];
      ctx.strokeStyle = '#1b1b2b'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(ex - 9, -6); ctx.lineTo(ex + (side ? 7 : g * 2 + 7), -1.5); ctx.stroke(); // the strap
      ctx.fillStyle = '#1b1b2b'; ctx.beginPath(); ctx.ellipse(ex, 0.3, 4.9 * k, 4.3 * k, 0, 0, TAU); ctx.fill();
    } else if (kind === 'goggles') {
      const w = (side ? 5.6 : g + 5.6) * (side ? k : 1), h = 5.2 * k;
      ctx.strokeStyle = '#2b2440'; ctx.lineWidth = 1.6; // strap
      ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w - 4.5, -0.8); if (!side) { ctx.moveTo(w, 0); ctx.lineTo(w + 4.5, -0.8); } ctx.stroke();
      ctx.fillStyle = 'rgba(127,227,255,0.42)'; ctx.strokeStyle = '#19a8a0'; ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-w, -h, w * 2, h * 2, h); else ctx.rect(-w, -h, w * 2, h * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-w + 3, -h + 2.4); ctx.lineTo(-w + 6.5, -h + 1.6); ctx.stroke();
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
    if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown on top of the bell (a hat replaces it)
      ctx.save(); ctx.translate(0, top + 1.5); ctx.fillStyle = '#ffc83d';
      ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const g = W * 0.32, ey = rim - H * 0.42 * pulse, er = 2.3, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // face
    if (o.dead) {
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      for (const ex of [-g, g]) { ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke(); }
    } else {
      ctx.fillStyle = INK; for (const ex of [-g, g]) E(ctx, ex, ey, er, er * 1.15 * blink);
      if (blink === 1) { ctx.fillStyle = '#fff'; for (const ex of [-g, g]) E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
      ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(0, ey + 2.2, 1.9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,90,140,0.4)'; for (const ex of [-g - 3.6, g + 3.6]) E(ctx, ex, ey + 3.2, 2, 1.4); // cheeks
    lastFace = [0, ey, g, 1, false];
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

    squid(ctx, f, P, t, o) {
      const g = f.grow, n = 4 + g * 2;
      ctx.lineCap = 'round'; ctx.lineWidth = 2.8;
      for (let i = 0; i < n; i++) {
        ctx.strokeStyle = i % 2 ? P.c : P.d;
        wavy(ctx, -10 + (i * 20) / (n - 1), 7, 18 + g * 3 + (i % 2) * 4, t, i * 1.7, 3, (o.tilt || 0) * 10);
      }
      if (g >= 2) {
        ctx.strokeStyle = P.c; ctx.lineWidth = 2; ctx.fillStyle = P.d;
        for (const s of [-1, 1]) {
          const ex = s * 15 + Math.sin(t * 3 + s) * 3, ey = 38;
          ctx.beginPath(); ctx.moveTo(s * 8, 7); ctx.quadraticCurveTo(s * 20, 22, ex, ey); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(ex, ey, 2.6, 4, 0, 0, TAU); ctx.fill();
        }
      }
      const top = -26 - g * 2, flap = Math.sin(t * 6) * 2;
      ctx.fillStyle = P.c;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(s * 8, -16); ctx.lineTo(s * (20 + g * 2), -9 + flap); ctx.lineTo(s * 11, -2); ctx.closePath(); ctx.fill();
      }
      const path = () => {
        ctx.beginPath(); ctx.moveTo(-13, 8);
        ctx.quadraticCurveTo(-15, -10, 0, top); ctx.quadraticCurveTo(15, -10, 13, 8); ctx.quadraticCurveTo(0, 13, -13, 8);
      };
      fillBody(ctx, path, f, P, top, 10);
      shine(ctx, -5, -14);
      face(ctx, 0, 0, 6, o, t, P);
      return [0, top + 2];
    },

    shrimp(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.fillStyle = P.c; T(ctx, -14, 17, -24, 15, -21, 24, -14, 22); // tail fan
      [[2, 0, 9], [-5, 3, 8], [-11, 8, 7], [-14, 14, 6]].forEach((q, i) => { ctx.fillStyle = i % 2 ? P.b : P.a; E(ctx, q[0], q[1], q[2], q[2] * 0.85); });
      ctx.strokeStyle = P.c; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(2 - i * 4, 7 + i * 1.5); ctx.lineTo(4 - i * 4 + Math.sin(t * 9 + i) * 1.5, 13 + i * 1.5); ctx.stroke(); }
      ctx.strokeStyle = P.d; ctx.lineWidth = 1.3; // feelers
      for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(15, -8); ctx.quadraticCurveTo(26, -18 - k * 6, 34 + g * 2, -8 - k * 10 + Math.sin(t * 3 + k) * 2); ctx.stroke(); }
      const path = () => { ctx.beginPath(); ctx.arc(9, -4, 9.5, 0, TAU); };
      fillBody(ctx, path, f, P, -14, 6);
      shine(ctx, 5, -9);
      face(ctx, 11, -4, 3.6, o, t, P, 0.85, true);
      return [8, -13, 0.8];
    },

    dumbo(ctx, f, P, t, o) {
      const g = f.grow, flap = Math.sin(t * 5) * 0.3;
      ctx.fillStyle = P.c; // the ear fins it is named for
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 15, -13); ctx.rotate(sd * (0.5 + flap)); E(ctx, sd * 6, 0, 8 + g, 5.5); ctx.restore(); }
      ctx.fillStyle = P.b; // short webbed arms
      for (let i = 0; i < 5; i++) E(ctx, -14 + i * 7, 11 + Math.sin(t * 4 + i) * 1.2, 4.6, 5 + g * 0.6);
      const path = () => { ctx.beginPath(); ctx.ellipse(0, -3, 18, 15, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -18, 12);
      shine(ctx, -8, -11);
      face(ctx, 0, -2, 7, o, t, P);
      return [0, -18];
    },

    firefly(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.lineCap = 'round'; ctx.lineWidth = 2.2;
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = i % 2 ? P.c : P.b; wavy(ctx, -7 + i * 2.8, 8, 12 + (i % 2) * 3, t, i * 1.3, 2, (o.tilt || 0) * 8); }
      ctx.strokeStyle = P.c; ctx.lineWidth = 1.6; // two long arms with glowing tips
      const tips = [];
      for (const sd of [-1, 1]) {
        const ex = sd * (11 + Math.sin(t * 3 + sd) * 2), ey = 30 + g * 2;
        ctx.beginPath(); ctx.moveTo(sd * 5, 8); ctx.quadraticCurveTo(sd * 15, 20, ex, ey); ctx.stroke();
        tips.push([ex, ey]);
      }
      ctx.fillStyle = P.c; T(ctx, -9, -21, 0, -35 - g, 9, -21, 0, -17); // tail fin
      const path = () => { ctx.beginPath(); ctx.moveTo(-9, 8); ctx.quadraticCurveTo(-13, -12, 0, -30); ctx.quadraticCurveTo(13, -12, 9, 8); ctx.quadraticCurveTo(0, 12, -9, 8); };
      fillBody(ctx, path, f, P, -30, 10);
      ctx.save(); ctx.fillStyle = P.d; ctx.shadowColor = P.d; ctx.shadowBlur = 7; // its lights
      const dots = [[-4, -18], [3, -22], [5, -11], [-6, -9], [0, -14]].concat(tips);
      dots.forEach((q, i) => { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 4 + i * 1.9); E(ctx, q[0], q[1], i > 4 ? 2.4 : 1.5, i > 4 ? 2.4 : 1.5); });
      ctx.restore();
      face(ctx, 0, 0, 5, o, t, P, 0.95);
      return [0, -31];
    },

    mantis(ctx, f, P, t, o) {
      const g = f.grow;
      [[-0.6, P.c], [0, P.d], [0.6, P.c]].forEach((q) => { // a bright fan of a tail
        ctx.save(); ctx.translate(-21, 7); ctx.rotate(q[0] + Math.sin(t * 4) * 0.08);
        ctx.fillStyle = q[1]; E(ctx, -7 - g * 0.5, 0, 8.5 + g * 0.6, 4.2); ctx.restore();
      });
      ctx.strokeStyle = P.c; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; // a row of little legs
      for (let i = 0; i < 5; i++) { const x = -17 + i * 5.6; ctx.beginPath(); ctx.moveTo(x, 8 - i * 0.9); ctx.lineTo(x - 1.5 + Math.sin(t * 10 + i) * 1.8, 15.5 - i * 0.6); ctx.stroke(); }
      [[-18, 6, 6.2], [-13, 3.6, 7.2], [-7, 1.6, 8], [-1, 0.2, 8.6], [5, -0.8, 9]].forEach((q, i) => { // overlapping armour plates, arching up to the head
        ctx.fillStyle = i % 2 ? P.a : P.b; E(ctx, q[0], q[1], q[2] * 0.74, q[2]);
        ctx.fillStyle = P.d; ctx.globalAlpha = 0.75; E(ctx, q[0] + 0.5, q[1] - q[2] * 0.5, 1.9, 1.3); ctx.globalAlpha = 1;
      });
      ctx.strokeStyle = P.c; ctx.lineWidth = 1.4; // feelers
      for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(21, -8); ctx.quadraticCurveTo(28, -15 - k * 5, 33 + g, -7 - k * 9 + Math.sin(t * 3 + k) * 1.5); ctx.stroke(); }
      ctx.fillStyle = P.d; E(ctx, 23.5, -3, 5.5, 2.6, -0.35); // the paddle beside its face
      const path = () => { ctx.beginPath(); ctx.ellipse(13, -3, 12, 10.5, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -13, 8);
      // Seen from the side, so one of its famous big round eyes, sitting on top of the head.
      ctx.fillStyle = P.d; E(ctx, 15, -13.5, 7.6, 7.6);
      ctx.fillStyle = '#fff'; E(ctx, 15, -13.5, 6.2, 6.2);
      const punch = Math.max(0, Math.sin(t * 5)) * 3.5; // folded clubs it punches with
      ctx.fillStyle = P.c; E(ctx, 16, 7, 6, 4, 0.5);
      ctx.fillStyle = P.d; E(ctx, 21 + punch, 10.5, 6.2 + g * 0.5, 4.8, -0.2);
      ctx.fillStyle = P.c; E(ctx, 24 + punch, 10.3, 2.3, 2.3);
      shine(ctx, 5, -6);
      face(ctx, 15, -13.5, 4.7, o, t, P, 1, true);
      return [14, -21, 0.9];
    },

    cuttlefish(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.fillStyle = P.c; ctx.beginPath(); ctx.moveTo(-27, 0); // the rippling fin that runs along its side
      for (let i = 0; i <= 28; i++) { // many small steps, so the edge reads as soft waves
        const x = -26 + i * 1.25, edge = 2 + Math.min(6, (x + 26) * 0.22);
        ctx.lineTo(x, edge + 6.5 + g * 0.6 + Math.sin(i * 0.7 + t * 5) * 2);
      }
      ctx.lineTo(10, 3); ctx.closePath(); ctx.fill();
      ctx.lineCap = 'round'; // a bunch of thick arms trailing from its face
      [[27, -3], [29, 4], [27, 11], [22, 16], [16, 18]].forEach((e, i) => {
        const w = Math.sin(t * 4 + i * 0.9) * 2;
        ctx.strokeStyle = i % 2 ? P.c : P.b; ctx.lineWidth = 6.6 - i * 0.45;
        ctx.beginPath(); ctx.moveTo(14, 3); ctx.quadraticCurveTo(e[0] - 7, e[1] - 5 + i * 1.6, e[0] + g * 0.8 + w * 0.5, e[1] + w); ctx.stroke();
      });
      const path = () => { // shield-shaped body, pointed at the back
        ctx.beginPath(); ctx.moveTo(-25, 1);
        ctx.quadraticCurveTo(-13, -17, 5, -14); ctx.quadraticCurveTo(13, -5, 9, 7); ctx.quadraticCurveTo(-8, 11, -25, 1);
      };
      fillBody(ctx, path, f, P, -15, 9);
      ctx.save(); path(); ctx.clip(); ctx.strokeStyle = P.d; ctx.globalAlpha = 0.45; ctx.lineWidth = 2.4; // zebra stripes on its back
      for (let i = 0; i < 5; i++) { const x = -19 + i * 5.5; ctx.beginPath(); ctx.moveTo(x - 2, -17); ctx.quadraticCurveTo(x + 4, -8, x - 1, 1); ctx.stroke(); }
      ctx.restore();
      headBall(ctx, P, 12, -1, 10.5);
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.6; E(ctx, 6, -8.5, 1.5, 1.2); E(ctx, 9.5, -10, 1.1, 0.9); E(ctx, 12.5, -9.6, 0.9, 0.8); ctx.globalAlpha = 1; // freckles
      shine(ctx, -9, -8);
      face(ctx, 14, -1.5, 4.3, o, t, P, 0.92, true);
      return [9, -13, 0.9];
    },

    seaangel(ctx, f, P, t, o) {
      const g = f.grow, flap = Math.sin(t * 7) * 0.5;
      ctx.fillStyle = P.c; ctx.globalAlpha = 0.85; // wings
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 6, -2); ctx.rotate(sd * (-0.3 + flap)); E(ctx, sd * 9, 0, 10 + g, 4.5); ctx.restore(); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = P.b; T(ctx, -5, -17, -4, -23 - g, -1, -18); T(ctx, 5, -17, 4, -23 - g, 1, -18); // little horns
      const path = () => { ctx.beginPath(); ctx.moveTo(0, 23); ctx.bezierCurveTo(-9, 10, -11, -2, -9, -10); ctx.bezierCurveTo(-9, -22, 9, -22, 9, -10); ctx.bezierCurveTo(11, -2, 9, 10, 0, 23); };
      ctx.globalAlpha = 0.82; fillBody(ctx, path, f, P, -20, 22); ctx.globalAlpha = 1;
      ctx.save(); ctx.fillStyle = P.d; ctx.shadowColor = P.d; ctx.shadowBlur = 8; ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 3); E(ctx, 0, 5, 3.4, 7); ctx.restore(); // glowing heart
      shine(ctx, -4, -15);
      face(ctx, 0, -9, 4.4, o, t, P, 0.9);
      return [0, -20, 0.85];
    },

    krill(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.strokeStyle = P.d; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // feelers
      for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(15, -6); ctx.quadraticCurveTo(24, -14 - k * 5, 31 + g, -4 - k * 9 + Math.sin(t * 3 + k) * 2); ctx.stroke(); }
      ctx.strokeStyle = P.c; ctx.lineWidth = 1.3; // a fringe of swimming legs
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(6 - i * 3.6, 4); ctx.lineTo(4.5 - i * 3.6 + Math.sin(t * 12 + i * 0.8) * 1.8, 11); ctx.stroke(); }
      ctx.fillStyle = P.c; T(ctx, -20, 1, -29 - g, -4, -26, 2, -29 - g, 8);
      ctx.globalAlpha = 0.88;
      [[-17, 1, 4.2], [-11, 0.4, 5], [-5, 0, 5.8], [1, -0.6, 6.4]].forEach((q, i) => { ctx.fillStyle = i % 2 ? P.b : P.a; E(ctx, q[0], q[1], q[2] * 0.85, q[2]); });
      ctx.globalAlpha = 1;
      ctx.save(); ctx.fillStyle = P.d; ctx.shadowColor = P.d; ctx.shadowBlur = 6; // lights along the belly
      for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.4); E(ctx, -16 + i * 6, 4.5, 1.3, 1.3); }
      ctx.restore();
      const path = () => { ctx.beginPath(); ctx.arc(9, -2, 8.5, 0, TAU); };
      fillBody(ctx, path, f, P, -11, 7);
      shine(ctx, 5, -7);
      face(ctx, 11, -2, 3.4, o, t, P, 0.8, true);
      return [9, -11, 0.75];
    },

    scallop(ctx, f, P, t, o) {
      const g = f.grow, clap = Math.abs(Math.sin(t * 2.2)) * 2;
      ctx.fillStyle = P.c; T(ctx, -6, 12, -14, 16, -6, 17); T(ctx, 6, 12, 14, 16, 6, 17); // hinge wings
      ctx.fillStyle = P.b; E(ctx, 0, 8 + clap, 18, 6); // lower shell
      const path = () => { ctx.beginPath(); ctx.moveTo(-6, 13 - clap); ctx.lineTo(-21, 0 - clap); ctx.bezierCurveTo(-23, -27 - g, 23, -27 - g, 21, 0 - clap); ctx.lineTo(6, 13 - clap); ctx.closePath(); };
      fillBody(ctx, path, f, P, -22, 13);
      ctx.save(); path(); ctx.clip(); ctx.strokeStyle = P.b; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.6; // ribs
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 1.6, 13); ctx.lineTo(i * 8, -24); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = P.d; // the row of tiny eyes along the rim
      for (let i = -2; i <= 2; i++) E(ctx, i * 6.5, -19 + Math.abs(i) * 2.6 - g - clap, 1.4, 1.4);
      shine(ctx, -9, -12);
      face(ctx, 0, -3 - clap, 6.2, o, t, P);
      return [0, -21];
    },

    copepod(ctx, f, P, t, o) {
      const g = f.grow, wave = Math.sin(t * 3) * 3;
      ctx.lineCap = 'round';
      for (const sd of [-1, 1]) { // the long bristly feelers it rows with
        const a = [sd * 6, -13], c = [sd * 16, -25], b = [sd * (33 + g * 2), -12 + wave * sd];
        ctx.strokeStyle = P.c; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke();
        ctx.strokeStyle = P.d; ctx.lineWidth = 1;
        for (const k of [0.3, 0.48, 0.66, 0.84, 1]) {
          const u = 1 - k, x = u * u * a[0] + 2 * u * k * c[0] + k * k * b[0], y = u * u * a[1] + 2 * u * k * c[1] + k * k * b[1];
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sd * 1.2, y - 4.5); ctx.moveTo(x, y); ctx.lineTo(x + sd * 1.8, y + 3.5); ctx.stroke();
        }
        ctx.strokeStyle = P.d; ctx.lineWidth = 1.7; // and a short second pair
        ctx.beginPath(); ctx.moveTo(sd * 8, -9); ctx.quadraticCurveTo(sd * 14, -10, sd * 18, -5 + wave * 0.3); ctx.stroke();
      }
      if (g >= 2) { // grown ones carry clusters of eggs
        ctx.fillStyle = P.d;
        for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) E(ctx, sd * (7.5 + (i % 2) * 2.4), 15 + i * 2.8, 2.8, 2.8);
      }
      [[14, 5.4], [18.6, 4.6], [23, 3.8]].forEach((q, i) => { ctx.fillStyle = i % 2 ? P.c : P.b; E(ctx, 0, q[0], q[1], 3.2); }); // jointed tail
      for (const sd of [-1, 1]) { // ending in a fork with bristles
        const ex = sd * 6, ey = 29.5 + g * 0.6; // kept short so the tail fits inside small tiles
        ctx.strokeStyle = P.b; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(sd * 1.5, 25); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = P.d; ctx.lineWidth = 1;
        for (const k of [-0.25, 0.1, 0.45]) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + sd * k * 8 + Math.sin(t * 4 + k) * 0.8, ey + 6); ctx.stroke(); }
      }
      const path = () => { ctx.beginPath(); ctx.moveTo(0, -16); ctx.bezierCurveTo(16, -16, 14, 3, 5, 13); ctx.lineTo(-5, 13); ctx.bezierCurveTo(-14, 3, -16, -16, 0, -16); };
      fillBody(ctx, path, f, P, -16, 13);
      ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1.2; // body segments
      for (const y of [2.5, 6.5, 10]) { ctx.beginPath(); ctx.moveTo(-14, y - 1); ctx.quadraticCurveTo(0, y + 2.5, 14, y - 1); ctx.stroke(); }
      ctx.restore();
      shine(ctx, -5, -11);
      face(ctx, 0, -6, 5, o, t, P);
      return [0, -16];
    },

    bobtail(ctx, f, P, t, o) {
      const g = f.grow, flap = Math.sin(t * 6) * 0.35;
      ctx.fillStyle = P.c; // round ear fins
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 15, -9); ctx.rotate(sd * flap); E(ctx, sd * 4, 0, 6.5 + g * 0.6, 5); ctx.restore(); }
      ctx.lineCap = 'round'; ctx.lineWidth = 5; // stubby arms
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = i % 2 ? P.c : P.b; const x = -10 + i * 4; ctx.beginPath(); ctx.moveTo(x, 8); ctx.quadraticCurveTo(x + Math.sin(t * 4 + i) * 2, 14, x + (i - 2.5) * 0.8, 17 + g); ctx.stroke(); }
      const path = () => { ctx.beginPath(); ctx.ellipse(0, -4, 16.5, 15, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -19, 11);
      ctx.fillStyle = P.d; // shimmering freckles
      [[-9, -13], [-3, -16], [5, -15], [10, -11], [-12, -7], [12, -5]].forEach((q, i) => { ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 3 + i); E(ctx, q[0], q[1], 1.3, 1.3); });
      ctx.globalAlpha = 1;
      shine(ctx, -7, -12);
      face(ctx, 0, -2, 7, o, t, P);
      return [0, -19];
    },

    seahare(ctx, f, P, t, o) {
      const g = f.grow;
      for (const [x, rot] of [[11, 0.15], [17, 0.5]]) { // bunny-ear feelers
        const w = Math.sin(t * 3 + x) * 0.1;
        ctx.fillStyle = P.b; E(ctx, x, -15, 3, 8 + g, rot + w); ctx.fillStyle = P.d; E(ctx, x, -15, 1.4, 5 + g, rot + w);
      }
      ctx.fillStyle = P.c; ctx.beginPath(); // ruffled flaps on the back
      for (let i = 0; i <= 12; i++) ctx.lineTo(-18 + i * 2.2, -9 - Math.abs(Math.sin(i * 1.3 + t * 3)) * (4 + g));
      ctx.lineTo(8, 0); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fill();
      const path = () => { ctx.beginPath(); ctx.moveTo(-21, 10); ctx.bezierCurveTo(-25, -6, -6, -13, 6, -8); ctx.bezierCurveTo(14, -12, 23, -6, 21, 4); ctx.quadraticCurveTo(21, 10, 14, 10); ctx.closePath(); };
      fillBody(ctx, path, f, P, -12, 10);
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.5; E(ctx, -2, 9.4, 18, 2.2); ctx.globalAlpha = 1;
      shine(ctx, -6, -5);
      face(ctx, 13, 0, 3.9, o, t, P, 0.88, true);
      return [2, -11, 0.85];
    },

    conch(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.fillStyle = P.c; // the soft animal peeking out
      E(ctx, 15, 8, 8, 5);
      ctx.strokeStyle = P.c; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (const dx of [0, 5]) { const tx = 15 + dx + Math.sin(t * 3 + dx) * 0.8; ctx.beginPath(); ctx.moveTo(14 + dx, 4); ctx.lineTo(tx, -4); ctx.stroke(); ctx.fillStyle = P.d; E(ctx, tx, -4, 1.9, 1.9); }
      ctx.fillStyle = P.c; // spikes on the crown
      for (let i = 0; i < 4 + Math.min(g, 2); i++) { const x = -15 + i * 6.5; T(ctx, x - 3.4, -10 + Math.abs(i - 2) * 1.5, x, -22 - g + Math.abs(i - 2) * 2, x + 3.4, -10 + Math.abs(i - 2) * 1.5); }
      T(ctx, -18, 4, -29, 9, -17, 10); // the pointed tail of the shell
      const path = () => { ctx.beginPath(); ctx.moveTo(-20, 6); ctx.quadraticCurveTo(-16, -15, 2, -16); ctx.quadraticCurveTo(18, -13, 20, 2); ctx.quadraticCurveTo(14, 13, -2, 12); ctx.quadraticCurveTo(-14, 12, -20, 6); };
      fillBody(ctx, path, f, P, -16, 12);
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.75; E(ctx, 8, 5, 9.5, 5, -0.15); ctx.globalAlpha = 1; // pink lip
      shine(ctx, -8, -9);
      face(ctx, 8, 4, 3.6, o, t, P, 0.8, true);
      return [-3, -17];
    },

    clam(ctx, f, P, t, o) {
      const g = f.grow, open = 2 + Math.abs(Math.sin(t * 1.8)) * 3;
      const lower = () => { ctx.beginPath(); ctx.moveTo(-20, 4); ctx.quadraticCurveTo(-20, 19, 0, 19); ctx.quadraticCurveTo(20, 19, 20, 4); ctx.closePath(); };
      ctx.fillStyle = P.b; lower(); ctx.fill();
      ctx.fillStyle = P.ink; ctx.globalAlpha = 0.55; E(ctx, 0, 4, 18, 4.5); ctx.globalAlpha = 1; // inside
      ctx.fillStyle = P.d; E(ctx, 0, 6, 13, 3.4);
      ctx.save(); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 6 + g * 2; E(ctx, 0, 3, 4 + g * 0.4, 4 + g * 0.4); ctx.restore(); // the pearl
      const path = () => { ctx.beginPath(); ctx.moveTo(-20, 2 - open); ctx.bezierCurveTo(-21, -26 - open, 21, -26 - open, 20, 2 - open); ctx.closePath(); };
      fillBody(ctx, path, f, P, -22 - open, 2);
      ctx.save(); path(); ctx.clip(); ctx.strokeStyle = P.b; ctx.globalAlpha = 0.4; ctx.lineWidth = 1.6;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 2, 2 - open); ctx.lineTo(i * 8, -26 - open); ctx.stroke(); }
      ctx.restore();
      shine(ctx, -9, -13 - open);
      face(ctx, 0, -9 - open, 6, o, t, P);
      return [0, -19 - open];
    },

    yeti(ctx, f, P, t, o) {
      const g = f.grow, wave = Math.sin(t * 3) * 0.18;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = P.b; ctx.lineWidth = 1.7; // two long feelers that curl over at the tip
      for (const sd of [-1, 1]) {
        const tx = sd * (9 + Math.sin(t * 2.5 + sd) * 1.2), ty = -27 - g;
        ctx.beginPath(); ctx.moveTo(sd * 4.5, -14); ctx.quadraticCurveTo(sd * 4, -24, tx, ty);
        ctx.arc(tx + sd * 2.4, ty + 0.4, 2.4, sd > 0 ? Math.PI : 0, sd > 0 ? Math.PI * 2.6 : -Math.PI * 1.6, sd < 0); ctx.stroke();
      }
      ctx.fillStyle = P.b; // small pointed walking legs
      for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) {
        const k = Math.sin(t * 9 + i * 1.7 + sd) * 1.2, x = sd * (6 + i * 6);
        T(ctx, x - sd * 2, 8, x + sd * 2.4, 9 - i, x + sd * (3 + i * 2), 17 + k - i * 1.5);
      }
      for (const sd of [-1, 1]) { // an arm on each side: a claw at the end, wrapped in a puff of wool
        ctx.save(); ctx.translate(sd * 14, 2); ctx.rotate(sd * (0.15 + wave));
        ctx.fillStyle = P.b; // the two-pronged claw
        T(ctx, sd * 8, -3.5, sd * (17 + g * 0.5), -6.5, sd * 13, -1); T(ctx, sd * 8, 3, sd * (17 + g * 0.5), 3.5, sd * 13, -0.5);
        ctx.fillStyle = P.d; // the wool
        const r = 4.6 + g * 0.35;
        [[2, 0, r * 1.25], [-1.5, -4, r], [5, -3.5, r * 0.95], [7.5, 1.5, r * 0.9], [3.5, 4.5, r], [-2, 3.5, r * 0.9]].forEach((q) => E(ctx, sd * q[0], q[1], q[2], q[2]));
        ctx.restore();
      }
      const path = () => { ctx.beginPath(); ctx.ellipse(0, -3, 14.5, 13, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -16, 10);
      shine(ctx, -6, -11);
      face(ctx, 0, -3, 6, o, t, P);
      return [0, -16];
    },

    spidercrab(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.strokeStyle = P.b; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { // very long, thin legs
        const step = Math.sin(t * 6 + i * 1.5 + (sd > 0 ? 0 : 1.6)) * 2.5;
        ctx.beginPath(); ctx.moveTo(sd * 8, -1 + i * 2.5); ctx.lineTo(sd * (17 + i * 3.5), -17 + i * 7 - g); ctx.lineTo(sd * (25 + i * 2.5 + g), 16 + i * 2 + step); ctx.stroke();
      }
      ctx.fillStyle = P.c; for (const sd of [-1, 1]) E(ctx, sd * 7, 10, 4, 2.8, sd * 0.6); // small claws
      for (const x of [-7, 0, 7]) T(ctx, x - 3, -11, x, -17 - g, x + 3, -11); // knobbly top
      const path = () => { ctx.beginPath(); ctx.ellipse(0, -1, 12, 11.5, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -13, 11);
      shine(ctx, -5, -7);
      face(ctx, 0, -1, 5, o, t, P);
      return [0, -14];
    },

    vampire(ctx, f, P, t, o) {
      const g = f.grow, n = 5, tips = [];
      ctx.fillStyle = P.c; // the two little ear fins near the top of its head
      for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 11, -22); ctx.rotate(sd * (0.45 + Math.sin(t * 6) * 0.3)); E(ctx, sd * 6, 0, 7 + g * 0.6, 3.6); ctx.restore(); }
      // Its arms are joined by skin into a cloak that billows as it swims.
      for (let i = 0; i < n; i++) {
        const k = (i / (n - 1)) * 2 - 1;
        tips.push([k * (25 + g * 1.5) + Math.sin(t * 2.5 + i) * 1.5, 23 + g - Math.abs(k) * 6 + Math.sin(t * 3 + i * 1.3) * 2]);
      }
      ctx.fillStyle = P.c;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(tips[0][0], tips[0][1]);
      for (let i = 1; i < n; i++) { // the hem dips in between each pair of arm tips
        const a = tips[i - 1], b = tips[i];
        ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8, b[0], b[1]);
      }
      ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.b; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; // the arms, showing through the cloak
      for (const q of tips) { ctx.beginPath(); ctx.moveTo(q[0] * 0.22, 1); ctx.quadraticCurveTo(q[0] * 0.75, 9, q[0], q[1]); ctx.stroke(); }
      ctx.save(); ctx.fillStyle = P.d; ctx.shadowColor = P.d; ctx.shadowBlur = 7; // glowing arm tips
      tips.forEach((q, i) => { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4 + i * 1.7); E(ctx, q[0], q[1], 1.9, 1.9); });
      ctx.restore();
      const path = () => { ctx.beginPath(); ctx.ellipse(0, -11, 13.5, 16.5, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -27, 6);
      ctx.fillStyle = P.b; ctx.globalAlpha = 0.5; // freckles on its head
      E(ctx, -5, -23, 2.1, 1.6); E(ctx, 3, -25, 1.5, 1.2); E(ctx, 8, -20, 1.8, 1.4); E(ctx, -9, -18, 1.3, 1.1);
      ctx.globalAlpha = 1;
      shine(ctx, -6, -19);
      face(ctx, 0, -6, 6.5, o, t, P);
      return [0, -27];
    },

    isopod(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.strokeStyle = P.c; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const x = -15 + i * 5; ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x - 1 + Math.sin(t * 11 + i * 0.9) * 1.8, 14); ctx.stroke(); }
      ctx.strokeStyle = P.d; ctx.lineWidth = 1.4; // feelers
      for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(17, -2); ctx.quadraticCurveTo(25, -10 - k * 5, 29 + g, -4 - k * 8 + Math.sin(t * 3 + k) * 1.5); ctx.stroke(); }
      const path = () => { ctx.beginPath(); ctx.moveTo(-21, 9); ctx.bezierCurveTo(-22, -18 - g, 22, -18 - g, 21, 9); ctx.closePath(); };
      fillBody(ctx, path, f, P, -13, 9);
      ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1.5; // armour plates
      for (const x of [-13, -7, -1, 5]) { ctx.beginPath(); ctx.moveTo(x - 1, -16); ctx.quadraticCurveTo(x + 4, -3, x - 1, 10); ctx.stroke(); }
      ctx.restore();
      shine(ctx, -9, -7);
      face(ctx, 12, 0, 3.8, o, t, P, 0.88, true);
      return [0, -12];
    },

    fiddler(ctx, f, P, t, o) {
      const g = f.grow, wave = Math.sin(t * 3) * 0.35;
      ctx.lineCap = 'round';
      ctx.strokeStyle = P.b; ctx.lineWidth = 2.8;
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(sd * (12 - i * 3), 10); ctx.lineTo(sd * (21 - i * 2), 17 + i * 2 + Math.sin(t * 9 + i + sd) * 2); ctx.stroke(); }
      ctx.strokeStyle = P.b; ctx.lineWidth = 2; // eyes on stalks
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 5, -6); ctx.lineTo(sd * 6.5, -17); ctx.stroke(); ctx.fillStyle = P.d; E(ctx, sd * 6.5, -18.5, 2.8, 2.8); }
      ctx.fillStyle = P.c; E(ctx, -17, 3, 4.5, 3.5, 0.5); // the little claw
      ctx.save(); ctx.translate(15, 1); ctx.rotate(-0.5 + wave); // the giant one it waves
      ctx.strokeStyle = P.b; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -7); ctx.stroke();
      ctx.fillStyle = P.c; const r = 11 + g * 1.6, snap = 0.25 + Math.abs(Math.sin(t * 4)) * 0.3;
      ctx.beginPath(); ctx.moveTo(15, -12); ctx.arc(15, -12, r, -Math.PI / 2 + snap, Math.PI * 1.5 - 0.1); ctx.closePath(); ctx.fill();
      ctx.restore();
      const path = () => { ctx.beginPath(); ctx.ellipse(0, 3, 16, 11, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -9, 14);
      shine(ctx, -7, -3);
      face(ctx, 0, 2, 6, o, t, P);
      return [0, -9];
    },

    barnacle(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.strokeStyle = P.c; ctx.lineWidth = 2; ctx.lineCap = 'round'; // feathery legs sweeping the water
      for (let i = 0; i < 5 + Math.min(g, 2); i++) {
        const k = i - (4 + Math.min(g, 2)) / 2, sweep = Math.sin(t * 4 + i * 0.5) * 3;
        ctx.beginPath(); ctx.moveTo(k * 2, -8); ctx.quadraticCurveTo(k * 5 + sweep, -18, k * 6.5 + sweep * 1.6, -26 - g); ctx.stroke();
      }
      ctx.fillStyle = P.ink; ctx.globalAlpha = 0.6; E(ctx, 0, -8, 9, 3.4); ctx.globalAlpha = 1;
      const path = () => { ctx.beginPath(); ctx.moveTo(-19, 17); ctx.lineTo(-9.5, -8); ctx.quadraticCurveTo(0, -4, 9.5, -8); ctx.lineTo(19, 17); ctx.quadraticCurveTo(0, 21, -19, 17); };
      fillBody(ctx, path, f, P, -8, 18);
      ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.4; // plates
      for (const k of [-1, -0.35, 0.35, 1]) { ctx.beginPath(); ctx.moveTo(k * 8, -8); ctx.lineTo(k * 16, 19); ctx.stroke(); }
      ctx.restore();
      shine(ctx, -7, 0);
      face(ctx, 0, 7, 5.5, o, t, P);
      return [0, -9];
    },

    limpet(ctx, f, P, t, o) {
      const g = f.grow, peek = Math.sin(t * 2) * 1.2;
      ctx.fillStyle = P.c; E(ctx, 0, 11 + peek, 16, 8); // the soft foot peeking out
      face(ctx, 0, 13 + peek, 5.4, o, t, P, 0.85);
      const path = () => { ctx.beginPath(); ctx.moveTo(-21, 7); ctx.quadraticCurveTo(-8, -18, 0, -21 - g); ctx.quadraticCurveTo(8, -18, 21, 7); ctx.quadraticCurveTo(0, 12, -21, 7); };
      fillBody(ctx, path, f, P, -21, 9);
      ctx.save(); path(); ctx.clip(); ctx.strokeStyle = P.b; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.5; // ridges from the peak
      for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(0, -21 - g); ctx.lineTo(i * 6, 12); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = P.d; // a little moss
      [[-9, -4], [6, -9], [11, 0], [-3, -13]].slice(0, 1 + g).forEach((q) => { E(ctx, q[0], q[1], 2.4, 1.8); E(ctx, q[0] + 2.2, q[1] + 1, 1.6, 1.3); });
      shine(ctx, -6, -9);
      return [0, -21 - g];
    },

    cowrie(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.fillStyle = P.d; ctx.beginPath(); // frilly mantle around the base
      for (let i = 0; i <= 14; i++) ctx.lineTo(-19 + i * 2.7, 9 + Math.abs(Math.sin(i * 1.5 + t * 3)) * (3.5 + g * 0.5));
      ctx.lineTo(19, 4); ctx.lineTo(-19, 4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.c; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; // feelers
      for (const sd of [-1, 1]) { const tx = sd * (9 + Math.sin(t * 3 + sd) * 1.2); ctx.beginPath(); ctx.moveTo(sd * 6, 8); ctx.lineTo(tx, 17); ctx.stroke(); ctx.fillStyle = P.c; E(ctx, tx, 17, 1.7, 1.7); }
      const path = () => { ctx.beginPath(); ctx.ellipse(0, -2, 19.5, 14.5, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -16, 12);
      ctx.save(); path(); ctx.clip(); ctx.fillStyle = P.c; ctx.globalAlpha = 0.45; // leopard spots
      [[-12, -9, 2.6], [-4, -13, 2], [6, -12, 2.8], [13, -6, 2.2], [-15, -1, 2], [15, 2, 1.8], [0, -8, 1.6]].forEach((q) => E(ctx, q[0], q[1], q[2], q[2] * 0.8));
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; E(ctx, -7, -11, 7, 3.2, -0.5); // high gloss
      face(ctx, 0, 0, 6.5, o, t, P);
      return [0, -16];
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

      if (royal) { // a small plain crown, sitting on its head
        ctx.save(); ctx.translate(L * 0.5, -Hh * 0.84); ctx.rotate(0.42);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];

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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.42, -Hh * 0.9); ctx.rotate(0.38);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.55, -Hh * 0.92); ctx.rotate(0.4);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.6, -Hh * 0.82); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown, just in front of the spike (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.62, -Hh * 0.88); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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
      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown behind the tufts (a hat replaces it)
        ctx.save(); ctx.translate(hx - R * 0.55, -Hh * 0.05 - R * 0.82); ctx.rotate(-0.15);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown on the big head (a hat replaces it)
        ctx.save(); ctx.translate(hx + R * 0.15, hy - R * 0.95); ctx.rotate(0.2);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.42, -Hh * 0.9); ctx.rotate(0.35);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(0.5, -20); ctx.rotate(-0.1);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex * s, (ey - 2) * s, 0, s, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.42, -Hh * 0.92); ctx.rotate(0.38);
        ctx.fillStyle = '#ffb02e';
        ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
      return [L * 0.1, -Hh - 1];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.8, -Hh * 1.0); ctx.rotate(0.45);
        ctx.fillStyle = '#ffb02e';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.45, -Hh * 0.9); ctx.rotate(0.4);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.55, -Hh * 0.88); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.72, -Hh * 0.98); ctx.rotate(0.4);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.62, -Hh * 0.92); ctx.rotate(0.42);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.66, -Hh * 0.9); ctx.rotate(0.42);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 0.9); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 0.9); ctx.rotate(0.45);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.7, -Hh * 0.82); ctx.rotate(0.5);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.68, -Hh * 0.82); ctx.rotate(0.5);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 1.05); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 1.05); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 1.05); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.58, -Hh * 0.78); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.5, -Hh * 1.05); ctx.rotate(0.3);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [ex, ey, 0, 1, true];
      return [L * 0.5, -Hh * 1.0 - 1];
    },

    // Harlequin shrimp, flat style, side view: a cream-white shrimp with little
    // leaf-shaped feelers. Baby: a small white shrimp with stubby claws. Juvenile:
    // big pink spots with violet rims. Adult: huge flat petal claws held up in
    // front, spotted too. Royal: a crown.
    harlequin(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const L = [11, 13.5, 15.5, 16.5][T], Hh = [7.5, 9, 10, 10.5][T];
      const BOD = '#fbeedb', BODD = '#e2c9ad', PINK = '#ff74b4', VIO = '#4a2f9a', WH = '#ffffff', INK = '#2b2440';
      const kick = Math.sin(t * 8), sway = Math.sin(t * 2.2) * 0.12;
      const spot = (x, y, r) => { ctx.fillStyle = VIO; E(ctx, x, y, r + 0.4, r + 0.4); ctx.fillStyle = PINK; E(ctx, x, y, r, r); }; // a small round pink spot with a thin dark edge

      // tail fan: three rounded paddles
      ctx.save(); ctx.translate(-L * 0.82, Hh * 0.05);
      for (const a of [-0.55, 0, 0.55]) { ctx.save(); ctx.rotate(Math.PI + a + Math.sin(t * 5) * 0.08); ctx.fillStyle = BODD; E(ctx, 4.8, 0, 5.2, 2.5); ctx.restore(); }
      ctx.restore();

      ctx.strokeStyle = BODD; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; // little walking legs
      for (let i = 0; i < 5; i++) { const x = L * (0.4 - i * 0.2), sw = (i % 2 ? kick : -kick) * 1; ctx.beginPath(); ctx.moveTo(x, Hh * 0.4); ctx.lineTo(x + 0.8 + sw, Hh * 0.75 + 2.2); ctx.stroke(); }

      // the far claw, behind the body
      const cr = [2.6, 3.2, 8.5, 9][T];
      const claw = (bx, by, rot, far) => {
        ctx.strokeStyle = BODD; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(L * 0.55, Hh * 0.3); ctx.lineTo(bx, by); ctx.stroke();
        ctx.save(); ctx.translate(bx, by); ctx.rotate(rot);
        ctx.fillStyle = far ? BODD : BOD; E(ctx, cr * 0.85, 0, cr, cr * 0.52);
        if (T >= 2) { spot(cr * 0.6, -cr * 0.15, cr * 0.1); spot(cr * 1.0, cr * 0.18, cr * 0.1); spot(cr * 1.35, -cr * 0.16, cr * 0.09); }
        ctx.restore();
      };
      if (T >= 2) claw(L * 0.82, -Hh * 0.2, -1.5 + sway, true);

      const body = () => { ctx.beginPath(); ctx.moveTo(L * 0.9, -Hh * 0.1); ctx.bezierCurveTo(L * 0.75, -Hh * 1.15, -L * 0.35, -Hh * 1.25, -L * 0.85, -Hh * 0.25); ctx.lineTo(-L * 0.85, Hh * 0.3); ctx.bezierCurveTo(-L * 0.3, Hh * 0.7, L * 0.55, Hh * 0.9, L * 0.9, -Hh * 0.1); ctx.closePath(); };
      ctx.fillStyle = BOD; body(); ctx.fill();
      ctx.save(); body(); ctx.clip();
      ctx.strokeStyle = BODD; ctx.lineWidth = 1.2; // shell segments across the back half
      for (const x of [-0.6, -0.38, -0.16]) { ctx.beginPath(); ctx.moveTo(L * x - 1, -Hh * 1.3); ctx.quadraticCurveTo(L * x + 2.5, 0, L * x - 0.5, Hh * 1.2); ctx.stroke(); }
      if (T >= 1) [[-0.7, -0.05], [-0.52, -0.48], [-0.46, 0.26], [-0.28, -0.12], [-0.14, -0.56], [-0.06, 0.34], [0.1, -0.3], [0.3, -0.62], [0.32, 0.22]].forEach(([x, y], i) => spot(L * x, Hh * y, Hh * (i % 3 ? 0.1 : 0.12))); // many small spots
      ctx.restore();

      ctx.fillStyle = BODD; // little leaf-shaped feelers on the head
      for (const k of [0, 1]) { ctx.save(); ctx.translate(L * (0.62 + k * 0.08), -Hh * (0.82 + k * 0.04)); ctx.rotate(-1.35 + k * 0.3 + sway); E(ctx, 2.6, 0, 3, 1.3); ctx.restore(); }

      if (T >= 2) claw(L * 0.95, -Hh * 0.05, -1.15 - sway, false); // the near claw: a big flat petal held up
      else claw(L * 0.78, Hh * 0.75, 0.3, false); // a stubby little claw on the young

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown (a hat replaces it)
        ctx.save(); ctx.translate(L * 0.25, -Hh * 1.12); ctx.rotate(0.12);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const ex = L * 0.6, ey = -Hh * 0.42, er = 2.1, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // one eye
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke();
      } else {
        ctx.fillStyle = INK; E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.1; // a little smile
        ctx.beginPath(); ctx.arc(L * 0.8, -Hh * 0.05, 1.2, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,110,140,0.5)'; E(ctx, ex - 1.2, ey + er + 2.6, 1.5, 1.05); // cheek
      lastFace = [ex, ey, 0, 1, true];
      return [L * 0.25, -Hh * 1.08 - 1];
    },

    // Blue leg hermit crab, flat style, side view: a soft blue little crab with an
    // orange eye stalk and red feelers, coming out of a round spiral snail shell.
    // Baby: a small crab in a small plain shell. Juvenile: bright blue jointed
    // legs with orange joints. Adult: an orange spiral and speckles on the shell.
    // Royal: a crown on top of the shell.
    hermit(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const s = [0.74, 0.84, 0.95, 1][T];
      const SH = '#e3b67a', SHD = '#b9854c', BANDC = '#f07a3a', OPEN = '#4a3226';
      const BOD = '#7d93e0', BODD = '#5f78cc', TIP = '#ff8a3d', RED = '#e9502f';
      const LEG = T >= 1 ? '#3a8cf0' : '#a9b6cc', LEGD = T >= 1 ? '#2a68c0' : '#8a97ad';
      const WH = '#ffffff', INK = '#2b2440';
      const kick = Math.sin(t * 7), bob = Math.sin(t * 3) * 0.5;
      ctx.save(); ctx.scale(s, s); ctx.translate(-1, 1);

      const leg = (bx, by, i, col, joint) => { // a jointed leg: up to the knee, then down to the foot
        const sw = (i % 2 ? kick : -kick) * 1.1;
        const kx = bx + 3.2 + sw * 0.4, ky = by + 3, fx = bx + 1.2 + sw, fy = by + 9;
        ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
        if (joint) { ctx.fillStyle = TIP; E(ctx, kx, ky, 1.2, 1.2); E(ctx, fx, fy, 1.1, 1.1); }
      };
      for (let i = 0; i < 2; i++) leg(5 + i * 4.5, 3.5, i + 1, LEGD, false); // far legs

      // the shell: a big round spiral snail shell on its back, opening facing forward
      ctx.save(); ctx.translate(0, bob);
      const cx = -5, cy = -3, R = 11.5;
      ctx.fillStyle = SH; E(ctx, cx, cy, R, R * 0.95);
      ctx.fillStyle = SH; E(ctx, cx - 7, cy + 6, 6, 4.5, 0.4); // the shell's lip trailing behind
      ctx.strokeStyle = T >= 2 ? BANDC : SHD; ctx.lineWidth = T >= 2 ? 2.8 : 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); // the spiral groove, winding in to the middle
      for (let i = 0; i <= 60; i++) { const k = i / 60, ang = -0.4 + k * TAU * 2.1, r = 8.6 * (1 - k) + 0.6; const x = cx - 0.8 + Math.cos(ang) * r, y = cy - 0.8 + Math.sin(ang) * r * 0.95; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      if (T >= 2) { ctx.fillStyle = SHD; [[-12, -9], [-1, -12.5], [3.5, -5], [-14, 2]].forEach(([x, y]) => E(ctx, x, y, 1, 1)); } // speckles
      ctx.fillStyle = OPEN; E(ctx, 5, 2.5, 6.2, 7.5, 0.25); // the dark opening the crab comes out of
      ctx.restore();

      ctx.strokeStyle = RED; ctx.lineWidth = 1.1; // red feelers
      for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(12, -4); ctx.quadraticCurveTo(18 + k * 2, -12 - k * 2, 23 + k, -9 + k * 5 + bob); ctx.stroke(); }
      ctx.strokeStyle = TIP; ctx.lineWidth = 2.2; // two orange eye stalks
      ctx.beginPath(); ctx.moveTo(6.8, -3); ctx.lineTo(5.3, -9.5); ctx.moveTo(10.2, -3); ctx.lineTo(11.7, -9.5); ctx.stroke();

      for (let i = 0; i < 3; i++) leg(3.5 + i * 4.2, 4.5, i, LEG, T >= 1); // near legs, bent at the knee
      ctx.fillStyle = BOD; E(ctx, 8, 1, 7, 5.8); // the crab's front, coming out of the shell
      const claw = (x, y, rx, ry, rot) => { // a claw with an orange tip
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
        ctx.fillStyle = BODD; E(ctx, 0, 0, rx, ry);
        ctx.fillStyle = TIP; E(ctx, rx * 0.95, ry * 0.1, rx * 0.5, ry * 0.45);
        ctx.restore();
      };
      claw(17, 5.5, 3, 2.2, 0.3 + kick * 0.05);
      claw(18, 1, 4.2, 3.1, 0.05 + kick * 0.08); // the bigger claw

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown on the shell (a hat replaces it)
        ctx.save(); ctx.translate(-5.5, -13.5 + bob); ctx.rotate(-0.05);
        ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const fx = 8.5, g = 3.2, ey = -10.5, er = 2.2, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // two eyes on the stalks, looking at you
      ctx.fillStyle = WH; for (const ex of [fx - g, fx + g]) E(ctx, ex, ey, er + 1, er + 1);
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        for (const ex of [fx - g, fx + g]) { ctx.beginPath(); ctx.moveTo(ex - 1.6, ey - 1.6); ctx.lineTo(ex + 1.6, ey + 1.6); ctx.moveTo(ex + 1.6, ey - 1.6); ctx.lineTo(ex - 1.6, ey + 1.6); ctx.stroke(); }
      } else {
        ctx.fillStyle = INK; for (const ex of [fx - g, fx + g]) E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; for (const ex of [fx - g, fx + g]) E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; // a big smile on the body
        ctx.beginPath(); ctx.arc(fx, -0.2, 2, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,150,180,0.6)'; for (const x of [fx - 4.4, fx + 4.4]) E(ctx, x, 0.8, 1.5, 1.05); // cheeks
      ctx.restore();
      lastFace = [8.5 * s, -10.5 * s, 3.2, s, false];
      return [-5.5 * s, -14 * s];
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

      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown between the eye stalks (a hat replaces it)
        ctx.save(); ctx.translate(0, -H * 0.9); ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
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
      lastFace = [0, ey + bob, g, 1, false];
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
      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown on top of the arms (a hat replaces it)
        ctx.save(); ctx.translate(0, top + 1); ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5, 1); ctx.lineTo(-5.6, -5.5); ctx.lineTo(-2.5, -2.5); ctx.lineTo(0, -6.8); ctx.lineTo(2.5, -2.5); ctx.lineTo(5.6, -5.5); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const g = W * 0.32, ey = y0 + D * 0.38 * pulse, er = 2.1, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // face on the dish
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        for (const ex of [-g, g]) { ctx.beginPath(); ctx.moveTo(ex - 1.8, ey - 1.8); ctx.lineTo(ex + 1.8, ey + 1.8); ctx.moveTo(ex + 1.8, ey - 1.8); ctx.lineTo(ex - 1.8, ey + 1.8); ctx.stroke(); }
      } else {
        ctx.fillStyle = INK; for (const ex of [-g, g]) E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = '#fff'; for (const ex of [-g, g]) E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, ey + 1.6, 1.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,90,140,0.4)'; for (const ex of [-g - 3.2, g + 3.2]) E(ctx, ex, ey + 2.4, 1.8, 1.2); // cheeks
      lastFace = [0, ey, g, 1, false];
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
      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown on top of the bell (a hat replaces it)
        ctx.save(); ctx.translate(0, top + 1.5); ctx.fillStyle = '#ffc83d';
        ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const g = W * 0.3, ey = rim - H * 0.4 * pulse, er = 2.2, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // face
      ctx.fillStyle = WH; for (const ex of [-g, g]) E(ctx, ex, ey, er + 0.9, er + 0.9); // eye rings, so the eyes show on the blue
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        for (const ex of [-g, g]) { ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke(); }
      } else {
        ctx.fillStyle = INK; for (const ex of [-g, g]) E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; for (const ex of [-g, g]) E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = '#eef3ff'; ctx.lineWidth = 1.3; // a pale smile, so it shows on the blue
        ctx.beginPath(); ctx.arc(0, ey + 2.6, 1.9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,140,190,0.55)'; for (const ex of [-g - 3.8, g + 3.8]) E(ctx, ex, ey + 3.2, 2, 1.4); // cheeks
      lastFace = [0, ey, g, 1, false];
      return [0, top - 1];
    },

    // Pacific sea nettle, flat style, front view: a golden-amber bell with long thin
    // red tentacles and long pale ribbon arms trailing down the middle.
    // Baby: a small amber bell with a few short tentacles. Juvenile: long tentacles
    // and the pale ribbon arms. Adult: darker stripes running down the bell. Royal: a crown.
    nettle(ctx, f, P, t, o) {
      const T = Math.max(0, Math.min(3, f.tier != null ? f.tier : f.grow));
      const W = [11, 13, 15, 16][T], H = [10, 12, 13.5, 14.5][T], rim = 0;
      const BELL = '#f5a53a', BELLD = '#d9822a', STRIPE = '#c96a22', TENT = '#c8473a', RIB = '#fff1d6', RIBD = '#f6d9a8', WH = '#ffffff', INK = '#2b2440';
      const pulse = 1 + Math.sin(t * 3) * 0.05, sw = (o.tilt || 0) * 6;

      // long thin red tentacles from the rim
      const nt = [4, 6, 7, 7][T], tl = [9, 20, 24, 26][T];
      ctx.strokeStyle = TENT; ctx.lineWidth = T ? 1.3 : 1.8; ctx.lineCap = 'round';
      for (let i = 0; i < nt; i++) {
        const x0 = -W * 0.85 + (i * 2 * W * 0.85) / (nt - 1);
        ctx.beginPath(); ctx.moveTo(x0, rim + 1);
        for (let k = 1; k <= 8; k++) { const q = k / 8; ctx.lineTo(x0 * (1 + q * 0.12) + Math.sin(t * 2.2 + i * 1.7 + q * 6) * 2.8 * q - sw * q, rim + 1 + q * tl); }
        ctx.stroke();
      }
      if (T >= 1) { // pale ribbon arms trailing down the middle, wavy and frilled
        [-0.22, 0.22].forEach((cx, i) => {
          const pts = []; const len = [0, 18, 21, 23][T];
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
      if (T === 3 && !(o.style && o.style.hat)) { // a small plain crown on top of the bell (a hat replaces it)
        ctx.save(); ctx.translate(0, top + 1.5); ctx.fillStyle = '#ffd84a';
        ctx.beginPath(); ctx.moveTo(-5.5, 1); ctx.lineTo(-6.2, -6); ctx.lineTo(-2.8, -2.8); ctx.lineTo(0, -7.4); ctx.lineTo(2.8, -2.8); ctx.lineTo(6.2, -6); ctx.lineTo(5.5, 1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const g = W * 0.28, ey = rim - H * 0.42 * pulse, er = 2.1, blink = (t % 3.4) < 0.12 ? 0.15 : 1; // face
      if (o.dead) {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        for (const ex of [-g, g]) { ctx.beginPath(); ctx.moveTo(ex - 2, ey - 2); ctx.lineTo(ex + 2, ey + 2); ctx.moveTo(ex + 2, ey - 2); ctx.lineTo(ex - 2, ey + 2); ctx.stroke(); }
      } else {
        ctx.fillStyle = INK; for (const ex of [-g, g]) E(ctx, ex, ey, er, er * 1.1 * blink);
        if (blink === 1) { ctx.fillStyle = WH; for (const ex of [-g, g]) E(ctx, ex + er * 0.3, ey - er * 0.38, er * 0.32, er * 0.32); }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, ey + 2.4, 1.7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,90,110,0.45)'; for (const ex of [-g - 3.4, g + 3.4]) E(ctx, ex, ey + 2.8, 1.9, 1.3); // cheeks
      lastFace = [0, ey, g, 1, false];
      return [0, top - 1];
    },

    octopus(ctx, f, P, t, o) {
      const g = f.grow, n = 6 + (g >= 2 ? 2 : 0);
      ctx.lineCap = 'round'; ctx.lineWidth = 5;
      for (let i = 0; i < n; i++) {
        const k = (i / (n - 1)) * 2 - 1;
        const ex = k * (24 + g * 2), ey = 16 + Math.cos(k * 1.4) * 6 + Math.sin(t * 4 + i) * 2;
        ctx.strokeStyle = i % 2 ? P.c : P.b;
        ctx.beginPath(); ctx.moveTo(k * 11, 4); ctx.quadraticCurveTo(k * 20, 6 + (1 - Math.abs(k)) * 10, ex, ey); ctx.stroke();
        ctx.fillStyle = P.d; E(ctx, ex, ey, 2, 2);
      }
      const path = () => { ctx.beginPath(); ctx.moveTo(-17, 4); ctx.bezierCurveTo(-21, -28, 21, -28, 17, 4); ctx.quadraticCurveTo(0, 10, -17, 4); };
      fillBody(ctx, path, f, P, -22, 8);
      shine(ctx, -7, -15);
      face(ctx, 0, -4, 6.5, o, t, P);
      return [0, -21];
    },

    slug(ctx, f, P, t, o) {
      const g = f.grow, n = 4 + Math.min(g, 2);
      ctx.strokeStyle = P.b; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (const dx of [0, 5]) { // feelers
        const tx = 13 + dx + Math.sin(t * 3 + dx);
        ctx.beginPath(); ctx.moveTo(10 + dx, -8); ctx.lineTo(tx, -17); ctx.stroke();
        ctx.fillStyle = P.d; E(ctx, tx, -17, 2, 2);
      }
      for (let i = 0; i < n; i++) { // frills along the back
        ctx.fillStyle = i % 2 ? P.d : P.c;
        ctx.save(); ctx.translate(-16 + i * (22 / (n - 1)), -5); ctx.rotate(Math.sin(t * 3 + i) * 0.25 - 0.2);
        ctx.beginPath(); ctx.moveTo(-3.2, 3); ctx.quadraticCurveTo(0, -14 - g, 3.2, 3); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const path = () => { ctx.beginPath(); ctx.moveTo(-23, 9); ctx.bezierCurveTo(-24, -8, 10, -14, 20, -2); ctx.quadraticCurveTo(24, 6, 18, 9); ctx.closePath(); };
      fillBody(ctx, path, f, P, -10, 9);
      ctx.fillStyle = P.d; ctx.globalAlpha = 0.5; E(ctx, -2, 8.6, 19, 2.2); ctx.globalAlpha = 1;
      shine(ctx, -4, -5);
      face(ctx, 12, 0, 3.6, o, t, P, 0.85, true);
      return [8, -10, 0.8];
    },

    lobster(ctx, f, P, t, o) {
      const g = f.grow, snap = 0.2 + Math.abs(Math.sin(t * 4)) * 0.3;
      ctx.lineCap = 'round';
      ctx.strokeStyle = P.d; ctx.lineWidth = 1.3; // feelers
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 4, -13); ctx.quadraticCurveTo(sd * 14, -31, sd * (23 + g * 2), -25 + Math.sin(t * 3 + sd) * 2); ctx.stroke(); }
      ctx.strokeStyle = P.b; ctx.lineWidth = 2.6;
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(sd * 10, -2 + i * 5); ctx.lineTo(sd * 19, 2 + i * 6 + Math.sin(t * 9 + i + sd) * 1.5); ctx.stroke();
      }
      ctx.fillStyle = P.b; E(ctx, 0, 15, 9, 5); E(ctx, 0, 20, 7, 4);
      ctx.fillStyle = P.c; T(ctx, -9, 22, -5, 30, 0, 25, 5, 30, 9, 22); // tail fan
      for (const sd of [-1, 1]) { // big claws
        ctx.strokeStyle = P.b; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(sd * 9, -8); ctx.lineTo(sd * 20, -14); ctx.stroke();
        ctx.save(); ctx.translate(sd * 25, -18); ctx.scale(sd, 1);
        ctx.fillStyle = P.c; const r = 8 + g * 1.5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -Math.PI / 2 + snap, Math.PI * 1.5 - 0.1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const path = () => { ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 15, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -15, 15);
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.2;
      for (const y of [6, 10]) { ctx.beginPath(); ctx.moveTo(-9, y); ctx.quadraticCurveTo(0, y + 3, 9, y); ctx.stroke(); }
      shine(ctx, -5, -9);
      face(ctx, 0, -4, 5.2, o, t, P);
      return [0, -15];
    },

    snail(ctx, f, P, t, o) {
      const g = f.grow, r0 = 14 + g * 0.6;
      ctx.fillStyle = P.c; // the foot
      ctx.beginPath(); ctx.moveTo(-20, 11); ctx.quadraticCurveTo(-22, 5, -12, 5); ctx.lineTo(12, 5); ctx.quadraticCurveTo(22, 6, 21, 11); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = P.c; ctx.lineWidth = 2; ctx.lineCap = 'round'; // eye stalks
      for (const dx of [-2, 4]) {
        const tx = 14 + dx * 1.4 + Math.sin(t * 3 + dx) * 0.8;
        ctx.beginPath(); ctx.moveTo(14 + dx, -5); ctx.lineTo(tx, -14); ctx.stroke();
        ctx.fillStyle = P.d; E(ctx, tx, -14, 2, 2);
      }
      E(ctx, 15, 1, 8, 7.5); // head, in the foot's colour
      ctx.fillStyle = P.c; E(ctx, 15, 1, 8, 7.5);
      const path = () => { ctx.beginPath(); ctx.arc(-4, -5, r0, 0, TAU); };
      fillBody(ctx, path, f, P, -19, 10);
      ctx.strokeStyle = P.d; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.8; // the spiral
      ctx.beginPath();
      for (let a = 0; a < TAU * 1.8; a += 0.25) { const r = 1 + a; ctx.lineTo(-4 + Math.cos(a) * r, -5 + Math.sin(a) * r); }
      ctx.stroke(); ctx.globalAlpha = 1;
      shine(ctx, -9, -12);
      face(ctx, 15, 1, 3, o, t, P, 0.75, true);
      return [-4, -19];
    },

    nautilus(ctx, f, P, t, o) {
      const g = f.grow, r0 = 16 + g * 0.5;
      ctx.strokeStyle = P.c; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      for (let i = 0; i < 5 + g; i++) { ctx.beginPath(); ctx.moveTo(13, 8); ctx.quadraticCurveTo(22, 6 + i * 2, 26 + Math.sin(t * 4 + i) * 2, 1 + i * 3.4); ctx.stroke(); }
      ctx.fillStyle = P.c; E(ctx, 12, 5, 9, 8);
      const path = () => { ctx.beginPath(); ctx.arc(-3, -2, r0, 0, TAU); };
      fillBody(ctx, path, f, P, -18, 14);
      ctx.save(); path(); ctx.clip(); // shell stripes
      ctx.strokeStyle = P.c; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.5; ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(-1 + Math.cos(a) * 22, Math.sin(a) * 22); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = P.d; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-1, 0, 5.5, 0, TAU * 0.8); ctx.stroke();
      shine(ctx, -10, -11);
      face(ctx, 13, 4, 3.2, o, t, P, 0.8, true);
      return [-3, -18];
    },

  };

  /** Draw a pet centred on the current origin. o: { squash, tilt, dead, scale, style } */
  function draw(ctx, sp, stage, t, o) {
    o = o || {};
    const st = o.style || null;
    const f = styled(form(sp, stage), st), P = palette(f);
    const size = (f.flat ? 1 : 1 + Math.min(stage, 2) * 0.09) * (o.scale || 1); // staged pets grow in their own drawings
    const sq = o.squash || 0;
    ctx.save();
    ctx.scale(size, size);
    if (!f.flat) aura(ctx, f, P, t);
    ctx.scale((1 + sq * 0.22) * (f.sx || 1), (1 - sq * 0.2) * (f.sy || 1));
    const B = BOX[sp.type] || BOX_ANY;
    curF = f;
    extraBack(ctx, f.extra, B, P, t);
    extraBack(ctx, f.extra2, B, P, t + 0.7);
    const top = BODY[sp.type](ctx, f, P, t, o);
    extraFront(ctx, f.extra, B, P, t);
    extraFront(ctx, f.extra2, B, P, t + 0.7);
    // With two decorations, a halo is lifted clear of the other one.
    const lift = (k) => (k === 'halo' && f.crest && f.crest2 ? -9 * (top[2] || 1) : 0);
    if (f.crest2) crest(ctx, f.crest2, top[0], top[1] + lift(f.crest2), P, t + 1, top[2]);
    crest(ctx, f.crest, top[0], top[1] + lift(f.crest), P, t, top[2]);
    if (st && st.eyes && lastFace) eyewear(ctx, st.eyes, lastFace);
    if (st && st.hat) hat(ctx, st.hat, top[0], top[1], top[2]);
    ctx.restore();
  }

  /** Render a pet into its own small canvas (collection tiles, evolution line). */
  function renderTo(canvas, sp, stage, opts) {
    opts = opts || {};
    const css = opts.size || canvas.clientWidth || 64;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (canvas.width !== Math.round(css * dpr) || canvas.height !== canvas.width) { canvas.width = canvas.height = Math.round(css * dpr); }
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, canvas.width, canvas.height);
    const k = (css * dpr) / 92;
    c.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2 - 3 * k);
    draw(c, sp, stage, opts.t || 0, { style: opts.style });
    if (opts.silhouette) {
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

  window.Creatures = { SPECIES, form, draw, renderTo, previewTo };
})();
