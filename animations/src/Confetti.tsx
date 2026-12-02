/* Win celebration: pastel confetti and a few dots shot from the two bottom corners,
 * fluttering down over the result card. It plays over the game, so it needs transparency.
 * Transparent WebM doesn't play on iOS, so this is rendered as a "stacked alpha" MP4:
 * the top half is the colour (on black), the bottom half is the alpha mask (white on black).
 * The game recombines the two with a tiny WebGL shader (www/celebrate.js).
 * ConfettiPreview shows it over a backdrop, for review only. */
import React from 'react';
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { toonGradient } from './egg';
import { FPS } from './EggHatch';

export const CW = 432;
export const CH = 768;
export const CONFETTI_FRAMES = 96;

const COLORS = ['#ff9fc6', '#c3b8ff', '#a6e9d4', '#9fdcff', '#ffc9a3', '#ffe08a'];
const G = 5; // gravity
const K = 1.8; // air drag
const HALF_H = 10 * Math.tan((20 * Math.PI) / 180); // camera fov 40 at z 10

// closed-form flight with drag: launched at v0, settling into a gentle fall of G/K
const flight = (v0: number, t: number) => ((v0 + G / K) / K) * (1 - Math.exp(-K * t)) - (G / K) * t;

const PIECES = Array.from({ length: 70 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const r = (k: string) => random(`${k}${i}`);
  return {
    x0: side * (2.1 + r('x') * 0.3),
    vx: -side * (0.8 + r('vx') * 5.5),
    vy: 11 + r('vy') * 9,
    delay: r('d') * 0.18,
    color: COLORS[Math.floor(r('c') * COLORS.length)],
    dot: r('k') < 0.17,
    spin: [2 + r('sa') * 6, 1 + r('sb') * 5, r('sc') * 4],
    size: 0.85 + r('s') * 0.45,
    sway: r('w') * Math.PI * 2,
  };
});

// mode: 'colour' (on black), 'mask' (white on black) or 'clear' (transparent, for the preview)
const Scene: React.FC<{ mode: 'colour' | 'mask' | 'clear' }> = ({ mode }) => {
  const f = useCurrentFrame();
  const shrink = interpolate(f, [CONFETTI_FRAMES - 22, CONFETTI_FRAMES - 4], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <ThreeCanvas flat gl={{ alpha: mode === 'clear' }} width={CW} height={CH} camera={{ fov: 40, position: [0, 0, 10] }}>
      {mode !== 'clear' && <color attach="background" args={['#000000']} />}
      <ambientLight intensity={Math.PI * 0.62} />
      <directionalLight position={[-3, 4, 6]} intensity={Math.PI * 0.38} />
      {PIECES.map((p, i) => {
        const t = f / FPS - p.delay;
        const s = p.size * shrink;
        if (t <= 0 || s <= 0) return null;
        const flutter = t > 0.6 ? Math.sin(t * 3 + p.sway) * 0.25 : 0;
        const x = p.x0 + (p.vx / K) * (1 - Math.exp(-K * t)) + flutter;
        const y = -HALF_H - 0.3 + flight(p.vy, t);
        const rot: [number, number, number] = p.dot ? [0, 0, 0] : [t * p.spin[0], t * p.spin[1], t * p.spin[2] + p.sway];
        return (
          <mesh key={i} position={[x, y, 0]} rotation={rot} scale={s}>
            {p.dot ? <circleGeometry args={[0.075, 24]} /> : <planeGeometry args={[0.2, 0.11]} />}
            {mode === 'mask' ? (
              <meshBasicMaterial color="#ffffff" side={2} />
            ) : (
              <meshToonMaterial color={p.color} gradientMap={toonGradient()} side={2} />
            )}
          </mesh>
        );
      })}
    </ThreeCanvas>
  );
};

// the file the game uses: colour on top, alpha below (432 x 1536)
export const ConfettiStacked: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <div style={{ position: 'absolute', top: 0, left: 0, width: CW, height: CH }}>
      <Scene mode="colour" />
    </div>
    <div style={{ position: 'absolute', top: CH, left: 0, width: CW, height: CH }}>
      <Scene mode="mask" />
    </div>
  </AbsoluteFill>
);

// for review: the confetti over a game screenshot (public/preview-bg.jpg, not committed)
export const ConfettiPreview: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile('preview-bg.jpg')} style={{ width: CW, height: CH, objectFit: 'cover' }} />
    <AbsoluteFill>
      <Scene mode="clear" />
    </AbsoluteFill>
  </AbsoluteFill>
);
