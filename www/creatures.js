/* Jelly Drift — the pets.
 *
 * 30 species across 6 body types. Every species evolves without limit:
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
    ['jelly', ['Pip', 'Pulsa', 'Lumara'], 315, 275, 'spots'],
    ['jelly', ['Bloop', 'Bloomer', 'Bellarose'], 20, 340, 'none'],
    ['jelly', ['Glim', 'Glowette', 'Halora'], 175, 205, 'star'],
    ['jelly', ['Zap', 'Zapple', 'Voltide'], 52, 190, 'stripes'],
    ['jelly', ['Frill', 'Frillow', 'Frillentine'], 150, 215, 'spots'],
    ['fish', ['Finn', 'Finley', 'Finnarch'], 28, 50, 'stripes'],
    ['fish', ['Dart', 'Dartlin', 'Dartagon'], 200, 232, 'none'],
    ['fish', ['Coralie', 'Coralisa', 'Coraqueen'], 345, 20, 'spots'],
    ['fish', ['Mote', 'Minnox', 'Leviamote'], 135, 100, 'stripes'],
    ['fish', ['Blink', 'Blinka', 'Blinkstar'], 265, 300, 'star'],
    ['puffer', ['Puff', 'Puffle', 'Puffernaut'], 48, 30, 'spots'],
    ['puffer', ['Spike', 'Spikard', 'Spikolossus'], 10, 40, 'none'],
    ['puffer', ['Bub', 'Bubbon', 'Bubbarian'], 185, 160, 'star'],
    ['puffer', ['Pom', 'Pompom', 'Pomperor'], 320, 290, 'stripes'],
    ['puffer', ['Nettle', 'Nettlor', 'Nettlord'], 95, 130, 'spots'],
    ['squid', ['Ink', 'Inkwell', 'Inkmaster'], 250, 280, 'none'],
    ['squid', ['Squib', 'Squibble', 'Squidmiral'], 0, 25, 'spots'],
    ['squid', ['Noodle', 'Noodlet', 'Noodragon'], 40, 15, 'stripes'],
    ['squid', ['Wisp', 'Wispin', 'Wisperion'], 190, 260, 'star'],
    ['squid', ['Kelpie', 'Kelpling', 'Kelpthorn'], 130, 160, 'stripes'],
    ['crab', ['Snip', 'Snipper', 'Snipzilla'], 5, 30, 'none'],
    ['crab', ['Clack', 'Clacker', 'Clackjaw'], 210, 190, 'spots'],
    ['crab', ['Pebble', 'Pebbler', 'Boulderclaw'], 35, 20, 'spots'],
    ['crab', ['Scuttle', 'Scuttler', 'Scuttleking'], 285, 320, 'stripes'],
    ['crab', ['Nib', 'Nibbler', 'Nibsidian'], 160, 200, 'star'],
    ['turtle', ['Shelly', 'Shellby', 'Shellossus'], 120, 90, 'none'],
    ['turtle', ['Tumble', 'Tumbler', 'Tidaltum'], 195, 170, 'stripes'],
    ['turtle', ['Mossy', 'Mossback', 'Mossarch'], 85, 60, 'spots'],
    ['turtle', ['Dome', 'Domino', 'Domerald'], 150, 45, 'star'],
    ['turtle', ['Ember', 'Emberlin', 'Emberdome'], 15, 45, 'stripes'],
  ];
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

  const SPECIES = RAW.map((r, i) => ({
    id: i, type: r[0], names: r[1], h1: r[2], h2: r[3], pattern: r[4], crest: CRESTS[i % 4],
    shape: SHAPES[(i * 7 + 3) % 4], eyes: EYES[(i * 3 + 1) % 4], mouth: MOUTHS[(i * 5 + 2) % 4],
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
    if (stage < 3) {
      f = {
        name: sp.names[stage], h1: sp.h1, h2: sp.h2,
        pattern: stage >= 1 ? sp.pattern : 'none',
        crest: stage >= 2 ? sp.crest : null,
        crest2: null, finish: 'gloss', spark: 'diamond',
        sparks: stage >= 2 ? 3 : 0, rings: 0, grow: stage,
        extra: stage >= 1 ? sp.extra : null, extra2: null, mark: 'none',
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
      f.extra2 = pick(EXTRAS.filter((e) => e !== sp.extra));
      f.mark = pick(MARKS);
      // A second decoration is kept only when the two don't sit on the same
      // spot: wings go at the sides and a halo floats above, so either can
      // join another; a crown, horns and a lure would pile up on each other.
      const apart = (k) => k === 'wings' || k === 'halo';
      if (f.crest2 === f.crest || !(apart(f.crest) || apart(f.crest2))) f.crest2 = null;
    }
    f.sx = sp.shape[0]; f.sy = sp.shape[1]; f.eyes = sp.eyes; f.mouth = sp.mouth;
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
  function face(ctx, x, y, g, o, t, P, sc) {
    lastFace = [x, y, g, sc || 1];
    const F = curF || {};
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc || 1, sc || 1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (F.mark === 'mask') {
      ctx.fillStyle = P.ink; ctx.globalAlpha = 0.2;
      ctx.beginPath(); ctx.ellipse(0, 0, g + 6.5, 5.2, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (o.dead) {
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8;
      for (const ex of [-g, g]) {
        ctx.beginPath();
        ctx.moveTo(ex - 2.5, -2.5); ctx.lineTo(ex + 2.5, 2.5);
        ctx.moveTo(ex + 2.5, -2.5); ctx.lineTo(ex - 2.5, 2.5);
        ctx.stroke();
      }
    } else {
      const eyes = F.eyes || 'dot', blink = (t % 3.2) < 0.12 ? 0.15 : 1;
      if (eyes === 'happy') { // closed, smiling eyes
        ctx.strokeStyle = P.ink; ctx.lineWidth = 1.7;
        for (const ex of [-g, g]) { ctx.beginPath(); ctx.arc(ex, 1.4, 2.8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
      } else {
        const big = eyes === 'big', rx = big ? 3.5 : 2.6, ry = (big ? 4.3 : 3.2) * blink;
        ctx.fillStyle = P.ink;
        for (const ex of [-g, g]) { ctx.beginPath(); ctx.ellipse(ex, 0, rx, ry, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#fff';
        for (const ex of [-g, g]) { ctx.beginPath(); ctx.arc(ex + 0.8, -1.1, big ? 1.35 : 0.9, 0, TAU); ctx.fill(); }
        if (eyes === 'sparkle' && blink === 1) {
          for (const ex of [-g, g]) { ctx.beginPath(); ctx.arc(ex - 0.9, 1.3, 0.55, 0, TAU); ctx.fill(); }
          ctx.strokeStyle = P.ink; ctx.lineWidth = 1.1;
          for (const sd of [-1, 1]) { // lashes
            ctx.beginPath();
            ctx.moveTo(sd * (g + 2), -2.4); ctx.lineTo(sd * (g + 4), -4.2);
            ctx.moveTo(sd * (g + 2.6), -0.6); ctx.lineTo(sd * (g + 4.8), -1.4);
            ctx.stroke();
          }
        }
      }
      const mouth = F.mouth || 'smile';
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
    }
    ctx.fillStyle = 'rgba(255,90,150,0.35)';
    for (const ex of [-g - 5, g + 5]) { ctx.beginPath(); ctx.arc(ex, 4, 2.4, 0, TAU); ctx.fill(); }
    if (F.mark === 'gem') {
      ctx.fillStyle = P.d; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(2.4, -8); ctx.lineTo(0, -5); ctx.lineTo(-2.4, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (F.mark === 'freckles') {
      ctx.fillStyle = P.ink; ctx.globalAlpha = 0.45;
      for (const sd of [-1, 1]) for (const [dx, dy] of [[0, 0], [1.8, 1.2], [-1.6, 1.4]]) {
        ctx.beginPath(); ctx.arc(sd * (g - 0.5) + dx, 5.4 + dy, 0.55, 0, TAU); ctx.fill();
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
    }
    ctx.restore();
  }
  function eyewear(ctx, kind, fc) {
    const g = fc[2];
    ctx.save();
    ctx.translate(fc[0], fc[1]); ctx.scale(fc[3], fc[3]);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (kind === 'round') {
      ctx.strokeStyle = '#3a1b52'; ctx.lineWidth = 1.4; ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (const ex of [-g, g]) { ctx.beginPath(); ctx.arc(ex, 0, 4.8, 0, TAU); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-g + 4.8, 0); ctx.lineTo(g - 4.8, 0); ctx.stroke();
    } else if (kind === 'shades') {
      ctx.fillStyle = '#1b1b2b';
      for (const ex of [-g, g]) { ctx.beginPath(); ctx.ellipse(ex, 0.5, 5.4, 4, 0, 0, TAU); ctx.fill(); }
      ctx.fillRect(-g, -2.4, g * 2, 1.8);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
      for (const ex of [-g, g]) { ctx.beginPath(); ctx.moveTo(ex - 2.5, -1); ctx.lineTo(ex, -2); ctx.stroke(); }
    } else if (kind === 'star') {
      ctx.fillStyle = '#ffd95e'; ctx.strokeStyle = '#c99a1e'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-g + 3, 0); ctx.lineTo(g - 3, 0); ctx.stroke();
      for (const ex of [-g, g]) { starPath(ctx, ex, 0, 6.2); ctx.fill(); ctx.stroke(); }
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

  // ---------- body types ----------
  const BODY = {
    jelly(ctx, f, P, t, o) {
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

    fish(ctx, f, P, t, o) {
      const g = f.grow, wag = Math.sin(t * 8) * 0.35;
      ctx.fillStyle = P.c;
      ctx.save(); ctx.translate(-17, 0); ctx.rotate(wag);
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(-13 - g * 3, -10 - g * 2); ctx.lineTo(-8, 0); ctx.lineTo(-13 - g * 3, 10 + g * 2); ctx.closePath(); ctx.fill();
      if (g >= 2) {
        ctx.strokeStyle = P.d; ctx.lineWidth = 2; ctx.lineCap = 'round';
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-10, s * 6); ctx.quadraticCurveTo(-22, s * 14 + Math.sin(t * 5) * 3, -30, s * 8); ctx.stroke(); }
      }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(-9, -11); ctx.quadraticCurveTo(-2, -24 - g * 4, 9, -11); ctx.closePath(); ctx.fill();
      if (g >= 1) { ctx.beginPath(); ctx.moveTo(-6, 11); ctx.quadraticCurveTo(-2, 19 + g * 2, 6, 11); ctx.closePath(); ctx.fill(); }
      const path = () => { ctx.beginPath(); ctx.ellipse(0, 0, 20, 13.5, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -14, 14);
      ctx.fillStyle = P.c;
      ctx.save(); ctx.translate(-4, 5); ctx.rotate(0.5 + Math.sin(t * 9) * 0.3);
      ctx.beginPath(); ctx.ellipse(-4, 0, 6, 3, 0, 0, TAU); ctx.fill(); ctx.restore();
      shine(ctx, -6, -8);
      face(ctx, 8, -2, 5, o, t, P);
      return [2, -13];
    },

    puffer(ctx, f, P, t, o) {
      const g = f.grow, n = 8 + g * 4, len = 5 + g * 2, puff = 1 + Math.sin(t * 3) * 0.03;
      ctx.fillStyle = g >= 2 ? P.c : P.b;
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n + 0.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.16) * 15, Math.sin(a - 0.16) * 15);
        ctx.lineTo(Math.cos(a) * (15 + len) * puff, Math.sin(a) * (15 + len) * puff);
        ctx.lineTo(Math.cos(a + 0.16) * 15, Math.sin(a + 0.16) * 15);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = P.c;
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-24, -6 + Math.sin(t * 8) * 2); ctx.lineTo(-24, 6 + Math.sin(t * 8) * 2); ctx.closePath(); ctx.fill();
      const path = () => { ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); };
      fillBody(ctx, path, f, P, -16, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(0, 8, 10, 6, 0, 0, TAU); ctx.fill();
      shine(ctx, -7, -9);
      face(ctx, 1, -3, 6.5, o, t, P);
      return [0, -16];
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

    crab(ctx, f, P, t, o) {
      const g = f.grow;
      ctx.strokeStyle = P.b; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const k = Math.sin(t * 9 + i * 1.4 + (s > 0 ? 0 : 1.5)) * 2.5;
          ctx.beginPath(); ctx.moveTo(s * (13 - i * 3), 9); ctx.lineTo(s * (22 - i * 2), 16 + i * 2 + k); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(s * 15, -3); ctx.lineTo(s * 23, -11); ctx.stroke();
      }
      const snap = 0.25 + Math.abs(Math.sin(t * 4)) * 0.3;
      for (const s of [-1, 1]) {
        const r = 6 + g * 1.6;
        ctx.save(); ctx.translate(s * 25, -14); ctx.scale(s, 1);
        ctx.fillStyle = P.c;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -Math.PI / 2 + snap, Math.PI * 1.5 - 0.1); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      if (g >= 1) {
        ctx.fillStyle = P.c;
        for (let i = 0; i < 3 + (g >= 2 ? 2 : 0); i++) {
          const n = 3 + (g >= 2 ? 2 : 0), x = -12 + (i * 24) / (n - 1);
          ctx.beginPath();
          if (g >= 2) { ctx.moveTo(x - 4, -8); ctx.lineTo(x, -17); ctx.lineTo(x + 4, -8); ctx.closePath(); }
          else ctx.arc(x, -9, 4, 0, TAU);
          ctx.fill();
        }
      }
      const path = () => { ctx.beginPath(); ctx.ellipse(0, 2, 20, 13, 0, 0, TAU); };
      fillBody(ctx, path, f, P, -11, 15);
      shine(ctx, -9, -5);
      face(ctx, 0, 0, 6.5, o, t, P);
      return [0, -12];
    },

    turtle(ctx, f, P, t, o) {
      const g = f.grow, flap = Math.sin(t * 7) * 0.45;
      ctx.fillStyle = P.c;
      ctx.beginPath(); ctx.moveTo(-17, 2); ctx.lineTo(-25, 7); ctx.lineTo(-16, 8); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(7, 7); ctx.rotate(0.9 + flap);
      ctx.beginPath(); ctx.ellipse(8, 0, 10 + g, 4.2, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(-11, 7); ctx.rotate(2.1 - flap * 0.7);
      ctx.beginPath(); ctx.ellipse(6, 0, 7, 3.4, 0, 0, TAU); ctx.fill(); ctx.restore();
      // head
      const hg = ctx.createLinearGradient(0, -12, 0, 6);
      hg.addColorStop(0, P.d); hg.addColorStop(1, P.c);
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(17, -3, 9, 0, TAU); ctx.fill();
      // belly
      ctx.fillStyle = P.d;
      ctx.beginPath(); ctx.ellipse(-2, 6, 17, 5, 0, 0, TAU); ctx.fill();
      if (g >= 2) {
        ctx.fillStyle = P.c;
        for (const x of [-11, -2, 7]) { ctx.beginPath(); ctx.moveTo(x - 4, -14); ctx.lineTo(x, -25); ctx.lineTo(x + 4, -14); ctx.closePath(); ctx.fill(); }
      }
      const path = () => { ctx.beginPath(); ctx.moveTo(-20, 5); ctx.bezierCurveTo(-20, -24, 14, -24, 14, 5); ctx.closePath(); };
      fillBody(ctx, path, f, P, -18, 6);
      if (g >= 1) {
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-10, 4); ctx.lineTo(-7, -6); ctx.lineTo(1, -6); ctx.lineTo(4, 4);
        ctx.moveTo(-7, -6); ctx.lineTo(-11, -13); ctx.moveTo(1, -6); ctx.lineTo(5, -13);
        ctx.stroke();
      }
      shine(ctx, -10, -11);
      face(ctx, 18, -4, 3.6, o, t, P, 0.8);
      return [17, -11, 0.7];
    },
  };

  /** Draw a pet centred on the current origin. o: { squash, tilt, dead, scale, style } */
  function draw(ctx, sp, stage, t, o) {
    o = o || {};
    const st = o.style || null;
    const f = styled(form(sp, stage), st), P = palette(f);
    const size = (1 + Math.min(stage, 2) * 0.09) * (o.scale || 1);
    const sq = o.squash || 0;
    ctx.save();
    ctx.scale(size, size);
    aura(ctx, f, P, t);
    ctx.scale((1 + sq * 0.22) * (f.sx || 1), (1 - sq * 0.2) * (f.sy || 1));
    const B = BOX[sp.type];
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
    if (canvas.width !== Math.round(css * dpr)) { canvas.width = canvas.height = Math.round(css * dpr); }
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
      c.fillStyle = '#04202f';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = 'rgba(201,244,255,0.75)';
      c.font = `800 ${canvas.width * 0.34}px "Trebuchet MS", system-ui, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('?', canvas.width / 2, canvas.height / 2);
    }
  }

  window.Creatures = { SPECIES, form, draw, renderTo };
})();
