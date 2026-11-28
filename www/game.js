/* Jelly Drift — a one-tap reef flyer. */
(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  // Logical play field: fixed height, width follows the screen's aspect ratio.
  const H = 640;
  let W = 360;
  let scale = 1;

  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const cssH = vh;
    const cssW = Math.min(vw, vh * 0.75);
    W = Math.max(300, Math.round(H * cssW / cssH));
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    scale = canvas.height / H;
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- tuning ----------
  const GRAVITY = 1250;
  const PULSE = -390;
  const MAX_FALL = 480;
  const GAP_START = 175;
  const GAP_MIN = 135;
  const SPACING = 215;
  const REEF_W = 62;
  const SPEED_START = 135;
  const SPEED_MAX = 215;
  const FLOOR = H - 46;
  const JELLY_X = 96;
  const JELLY_R = 15;

  // ---------- storage ----------
  let best = 0;
  try { best = parseInt(localStorage.getItem('jd_best') || '0', 10) || 0; } catch (e) {}
  function saveBest() { try { localStorage.setItem('jd_best', String(best)); } catch (e) {} }

  // ---------- audio ----------
  let ac = null;
  function audio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { ac = new AC(); } catch (e) {} }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f0, f1, dur, type, vol) {
    const a = audio();
    if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    const t = a.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur);
  }
  const sfx = {
    pulse: () => tone(300, 620, 0.12, 'sine', 0.16),
    score: () => tone(880, 1320, 0.14, 'triangle', 0.13),
    pearl: () => { tone(1200, 1800, 0.1, 'sine', 0.13); setTimeout(() => tone(1600, 2400, 0.14, 'sine', 0.11), 70); },
    hit: () => tone(220, 55, 0.4, 'sawtooth', 0.2),
  };
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

  // ---------- state ----------
  const READY = 0, PLAY = 1, DEAD = 2;
  let state = READY;
  let time = 0;
  let jelly, reefs, pearls, bubbles, sparks, score, scroll, deadAt, newBest, flash;

  const rand = (a, b) => a + Math.random() * (b - a);

  function reset() {
    jelly = { y: H * 0.45, vy: 0, squash: 0, tilt: 0 };
    reefs = [];
    pearls = [];
    sparks = [];
    score = 0;
    scroll = 0;
    newBest = false;
    flash = 0;
    state = READY;
  }

  function speed() { return Math.min(SPEED_MAX, SPEED_START + score * 2.2); }
  function gapSize() { return Math.max(GAP_MIN, GAP_START - score * 1.3); }

  function spawnReef(x) {
    const gap = gapSize();
    const margin = 70;
    const gy = rand(margin + gap / 2, FLOOR - margin - gap / 2);
    const hue = [330, 12, 280, 195][Math.floor(Math.random() * 4)];
    const r = { x, gy, gap, hue, passed: false, seed: Math.random() * 100 };
    reefs.push(r);
    // A pearl floats midway to the next reef, off the easy line, every so often.
    if (reefs.length > 1 && Math.random() < 0.45) {
      pearls.push({ x: x - SPACING / 2 + REEF_W / 2, y: rand(110, FLOOR - 110), got: false });
    }
  }

  bubbles = [];
  for (let i = 0; i < 26; i++) {
    bubbles.push({ x: Math.random() * 500, y: Math.random() * H, r: rand(1.5, 5), v: rand(14, 42), w: Math.random() * 6 });
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rand(40, 190);
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.35, 0.8), t: 0, color });
    }
  }

  // ---------- input ----------
  function press() {
    if (document.body.classList.contains('auth-open')) return;
    audio();
    if (state === READY) {
      state = PLAY;
      document.body.classList.add('playing');
      spawnReef(W + 80);
      pulse();
    } else if (state === PLAY) {
      pulse();
    } else if (state === DEAD && time - deadAt > 0.6) {
      reset();
    }
  }
  function pulse() {
    jelly.vy = PULSE;
    jelly.squash = 1;
    sfx.pulse();
    for (let i = 0; i < 3; i++) {
      bubbles.push({ x: JELLY_X + rand(-8, 8), y: jelly.y + 16, r: rand(1.5, 3.5), v: rand(30, 60), w: Math.random() * 6, temp: true });
    }
  }
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) press(); }
  });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- update ----------
  function die() {
    state = DEAD;
    document.body.classList.remove('playing');
    deadAt = time;
    flash = 1;
    sfx.hit();
    buzz(60);
    burst(JELLY_X, jelly.y, '#ffd6f5', 18);
    if (score > best) { best = score; newBest = true; saveBest(); }
  }

  function update(dt) {
    time += dt;
    flash = Math.max(0, flash - dt * 4);

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y -= b.v * dt;
      b.x += Math.sin(time * 1.5 + b.w) * 8 * dt - (state === PLAY ? speed() * 0.15 * dt : 0);
      if (b.y < -10 || b.x < -10) {
        if (b.temp) bubbles.splice(i, 1);
        else { b.y = H + 10; b.x = Math.random() * (W + 40); }
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.96; s.vy *= 0.96;
      if (s.t > s.life) sparks.splice(i, 1);
    }

    jelly.squash = Math.max(0, jelly.squash - dt * 4);

    if (state === READY) {
      jelly.y = H * 0.45 + Math.sin(time * 2.2) * 9;
      scroll += SPEED_START * dt;
      return;
    }

    jelly.vy = Math.min(MAX_FALL, jelly.vy + GRAVITY * dt);
    jelly.y += jelly.vy * dt;
    jelly.tilt += ((jelly.vy / MAX_FALL) * 0.5 - jelly.tilt) * Math.min(1, dt * 8);

    if (state === DEAD) {
      if (jelly.y > FLOOR - JELLY_R) { jelly.y = FLOOR - JELLY_R; jelly.vy = 0; }
      return;
    }

    const v = speed();
    scroll += v * dt;
    for (const r of reefs) r.x -= v * dt;
    for (const p of pearls) p.x -= v * dt;
    while (reefs.length && reefs[0].x < -REEF_W - 20) reefs.shift();
    while (pearls.length && pearls[0].x < -30) pearls.shift();
    const last = reefs[reefs.length - 1];
    if (last.x < W + 80 - SPACING) spawnReef(last.x + SPACING);

    // scoring + collisions
    const jy = jelly.y, r = JELLY_R - 2;
    for (const f of reefs) {
      if (!f.passed && f.x + REEF_W < JELLY_X - r) {
        f.passed = true; score++; sfx.score();
      }
      const nx = Math.max(f.x, Math.min(JELLY_X, f.x + REEF_W));
      if (Math.abs(nx - JELLY_X) < r) {
        const top = f.gy - f.gap / 2, bot = f.gy + f.gap / 2;
        const dx = nx - JELLY_X;
        const reach = Math.sqrt(r * r - dx * dx);
        if (jy - reach < top || jy + reach > bot) { die(); return; }
      }
    }
    for (const p of pearls) {
      if (!p.got && Math.hypot(p.x - JELLY_X, p.y - jy) < JELLY_R + 11) {
        p.got = true; score += 2; sfx.pearl(); buzz(15);
        burst(p.x, p.y, '#fff7d6', 12);
      }
    }
    if (jy + r > FLOOR) { jelly.y = FLOOR - r; die(); return; }
    if (jy - r < 0) { jelly.y = r; jelly.vy = 0; }
  }

  // ---------- drawing ----------
  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1fb6c9');
    g.addColorStop(0.45, '#0e6f95');
    g.addColorStop(1, '#06283d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // light shafts
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 130 - scroll * 0.05) % (W + 260) + W + 260) % (W + 260) - 130;
      const a = 0.05 + 0.03 * Math.sin(time * 0.7 + i * 2);
      const lg = ctx.createLinearGradient(0, 0, 0, H * 0.8);
      lg.addColorStop(0, `rgba(200,255,250,${a})`);
      lg.addColorStop(1, 'rgba(200,255,250,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 46, 0); ctx.lineTo(x - 60, H * 0.8); ctx.lineTo(x - 150, H * 0.8);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // distant reef silhouettes (two parallax layers)
    hills(0.18, '#0b4f6e', FLOOR - 70, 46, 150);
    hills(0.35, '#083a55', FLOOR - 30, 34, 110);

    // far kelp
    ctx.strokeStyle = '#0a5a5e';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const span = W + 120;
      const x = ((i * 97 - scroll * 0.35) % span + span) % span - 60;
      const h = 70 + (i * 37) % 60;
      ctx.beginPath();
      ctx.moveTo(x, FLOOR);
      for (let s = 1; s <= 6; s++) {
        const yy = FLOOR - (h * s) / 6;
        ctx.lineTo(x + Math.sin(time * 1.3 + i + s * 0.8) * (3 + s * 1.5), yy);
      }
      ctx.stroke();
    }
  }

  function hills(par, color, baseY, amp, wave) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 10; x += 10) {
      const u = (x + scroll * par) / wave;
      const y = baseY - amp * (0.5 + 0.5 * Math.sin(u) * Math.cos(u * 0.37 + 1.3));
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 10, H);
    ctx.closePath(); ctx.fill();
  }

  function drawBubbles() {
    ctx.lineWidth = 1;
    for (const b of bubbles) {
      ctx.strokeStyle = 'rgba(220,250,255,0.45)';
      ctx.fillStyle = 'rgba(220,250,255,0.10)';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // A coral tower: rounded stone body with lumpy coral heads at the gap end.
  function drawCoral(x, y, w, h, hue, seed, fromTop) {
    if (h <= 0) return;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, `hsl(${hue},62%,62%)`);
    g.addColorStop(0.55, `hsl(${hue},58%,50%)`);
    g.addColorStop(1, `hsl(${hue},55%,34%)`);
    ctx.fillStyle = g;
    const yy = fromTop ? y - 30 : y;
    roundRect(x + 5, yy, w - 10, h + 30, 20);
    ctx.fill();

    // coral heads clustered at the tip
    const tip = fromTop ? y + h : y;
    const dir = fromTop ? -1 : 1;
    for (let i = 0; i < 4; i++) {
      const bx = x + 8 + (i * (w - 16)) / 3;
      const br = 12 + ((seed * (i + 3) * 7.3) % 7);
      const by = tip + dir * (6 + ((seed * (i + 1) * 3.1) % 6));
      ctx.fillStyle = `hsl(${hue},66%,${58 - i * 4}%)`;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
    // pores
    ctx.fillStyle = `hsla(${hue},50%,26%,0.45)`;
    const n = Math.floor(h / 26);
    for (let i = 0; i < n; i++) {
      const px = x + 14 + ((seed * 13 + i * 29) % (w - 28));
      const py = (fromTop ? y : y + 24) + i * 26 + ((seed * 7 + i * 11) % 9);
      if (py > y + 4 && py < y + h - 4) {
        ctx.beginPath(); ctx.arc(px, py, 2.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    // highlight
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(x + 10, fromTop ? y : y + 18, 6, Math.max(0, h - 22), 3);
    ctx.fill();
  }

  function drawReefs() {
    for (const r of reefs) {
      const top = r.gy - r.gap / 2, bot = r.gy + r.gap / 2;
      drawCoral(r.x, 0, REEF_W, top, r.hue, r.seed, true);
      drawCoral(r.x, bot, REEF_W, FLOOR - bot + 10, r.hue, r.seed + 3, false);
    }
  }

  function drawPearls() {
    for (const p of pearls) {
      if (p.got) continue;
      const y = p.y + Math.sin(time * 3 + p.x * 0.01) * 4;
      const glow = ctx.createRadialGradient(p.x, y, 2, p.x, y, 22);
      glow.addColorStop(0, 'rgba(255,250,220,0.55)');
      glow.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(p.x, y, 22, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createRadialGradient(p.x - 3, y - 3, 1, p.x, y, 9);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.6, '#f6ecd0');
      g.addColorStop(1, '#c9b48a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, y, 9, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawFloor() {
    const g = ctx.createLinearGradient(0, FLOOR, 0, H);
    g.addColorStop(0, '#e8c98a');
    g.addColorStop(1, '#b8915a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) {
      ctx.lineTo(x, FLOOR + Math.sin((x + scroll) / 22) * 3);
    }
    ctx.lineTo(W + 8, H);
    ctx.closePath(); ctx.fill();
    // pebbles & shells
    for (let i = 0; i < 9; i++) {
      const span = W + 80;
      const x = ((i * 71 - scroll) % span + span) % span - 40;
      ctx.fillStyle = i % 3 === 0 ? '#f6e7c4' : '#a37d4c';
      ctx.beginPath(); ctx.ellipse(x, FLOOR + 16 + (i * 13) % 20, 5 + (i % 3) * 2, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawJelly() {
    const x = JELLY_X, y = jelly.y;
    const dead = state === DEAD;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(dead ? Math.PI * 0.9 * Math.min(1, (time - deadAt) * 2) : jelly.tilt);
    const sq = jelly.squash;
    const sx = 1 + sq * 0.22, sy = 1 - sq * 0.2;

    // glow
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
    glow.addColorStop(0, 'rgba(255,170,240,0.35)');
    glow.addColorStop(1, 'rgba(255,170,240,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();

    // tentacles
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const tx = (i - 2) * 6.5 * sx;
      const len = (i % 2 ? 22 : 28) * (1 + sq * 0.25);
      ctx.strokeStyle = i % 2 ? 'rgba(255,190,240,0.85)' : 'rgba(200,150,255,0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(tx, 4);
      for (let s = 1; s <= 5; s++) {
        const k = s / 5;
        ctx.lineTo(tx + Math.sin(time * 6 + i * 1.3 + s * 1.1) * 3.5 * k - jelly.tilt * 10 * k, 4 + len * k);
      }
      ctx.stroke();
    }

    // bell
    ctx.scale(sx, sy);
    const g = ctx.createLinearGradient(0, -20, 0, 8);
    g.addColorStop(0, '#ffd0f4');
    g.addColorStop(0.6, '#f08ad8');
    g.addColorStop(1, '#b565e0');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-19, 6);
    ctx.bezierCurveTo(-21, -26, 21, -26, 19, 6);
    // scalloped hem
    for (let i = 0; i < 4; i++) {
      const x0 = 19 - i * 9.5;
      ctx.quadraticCurveTo(x0 - 4.75, 0, x0 - 9.5, 6);
    }
    ctx.closePath(); ctx.fill();

    // shine
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-8, -11, 4.5, 2.6, -0.6, 0, Math.PI * 2); ctx.fill();

    // face
    ctx.fillStyle = '#3a1b52';
    if (dead) {
      ctx.strokeStyle = '#3a1b52'; ctx.lineWidth = 1.8;
      for (const ex of [-6, 7]) {
        ctx.beginPath();
        ctx.moveTo(ex - 2.5, -6); ctx.lineTo(ex + 2.5, -1);
        ctx.moveTo(ex + 2.5, -6); ctx.lineTo(ex - 2.5, -1);
        ctx.stroke();
      }
    } else {
      const blink = (time % 3.2) < 0.12 ? 0.15 : 1;
      ctx.beginPath(); ctx.ellipse(-6, -3.5, 2.6, 3.2 * blink, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7, -3.5, 2.6, 3.2 * blink, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-5.2, -4.6, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7.8, -4.6, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a1b52'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0.5, -0.5, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    // cheeks
    ctx.fillStyle = 'rgba(255,90,150,0.35)';
    ctx.beginPath(); ctx.arc(-11, 0.5, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, 0.5, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSparks() {
    for (const s of sparks) {
      ctx.globalAlpha = 1 - s.t / s.life;
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const FONT = '"Trebuchet MS", "Avenir Next", "Segoe UI", system-ui, sans-serif';
  function text(str, x, y, size, color, weight) {
    ctx.font = `${weight || 800} ${size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, size * 0.16);
    ctx.strokeStyle = 'rgba(3,30,48,0.75)';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color || '#fff';
    ctx.fillText(str, x, y);
  }

  function drawHUD() {
    const cx = W / 2;
    if (state === PLAY) {
      text(String(score), cx, 74, 54, '#fff');
    } else if (state === READY) {
      text('Jelly Drift', cx, 170, 46, '#ffd0f4');
      text('a reef adventure', cx, 210, 16, '#c9f4ff', 600);
      const a = 0.6 + 0.4 * Math.sin(time * 4);
      ctx.globalAlpha = a;
      text('Tap to swim', cx, H * 0.66, 24, '#fff');
      ctx.globalAlpha = 1;
      text('Slip through the coral · grab pearls for +2', cx, H * 0.66 + 34, 13, '#c9f4ff', 600);
      if (best > 0) text('Best ' + best, cx, H * 0.66 + 66, 16, '#ffe9a8', 700);
    } else {
      const t = Math.min(1, (time - deadAt) * 2.5);
      const py = 150 + (1 - t) * (1 - t) * -200;
      ctx.fillStyle = 'rgba(3,30,48,0.72)';
      roundRect(cx - 125, py, 250, 220, 22); ctx.fill();
      ctx.strokeStyle = 'rgba(255,208,244,0.6)'; ctx.lineWidth = 2;
      roundRect(cx - 125, py, 250, 220, 22); ctx.stroke();
      text('Washed up!', cx, py + 40, 30, '#ffd0f4');
      text('Score', cx - 58, py + 88, 15, '#c9f4ff', 600);
      text(String(score), cx - 58, py + 122, 40, '#fff');
      text('Best', cx + 58, py + 88, 15, '#c9f4ff', 600);
      text(String(best), cx + 58, py + 122, 40, '#ffe9a8');
      if (newBest) text('New best!', cx, py + 160, 16, '#9dffb0', 700);
      if (time - deadAt > 0.6) {
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4);
        text('Tap to try again', cx, py + 192, 18, '#fff');
        ctx.globalAlpha = 1;
      }
    }
  }

  function draw() {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawBackground();
    drawBubbles();
    drawPearls();
    drawReefs();
    drawFloor();
    drawJelly();
    drawSparks();
    if (flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${flash * 0.6})`;
      ctx.fillRect(0, 0, W, H);
    }
    drawHUD();
  }

  // ---------- loop ----------
  let lastT = 0;
  function frame(t) {
    const dt = Math.min(0.033, (t - lastT) / 1000 || 0);
    lastT = t;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  reset();
  requestAnimationFrame(frame);

  // Test hook (harmless in production).
  window.__jelly = { get state() { return state; }, get score() { return score; }, get y() { return jelly.y; }, get reefs() { return reefs; }, press };
})();
