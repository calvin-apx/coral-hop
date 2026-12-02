/* Evolution clip for the evolution pop-up (#evo in www/index.html).
 * The pet is drawn by the game on top, so this is only what happens around it:
 * three pastel orbit rings spin up while small bubbles spiral in (the old form "charging"),
 * then at EVO_BURST_FRAME the rings open outward and a ring of bubbles flies off as the
 * new form appears. Flat colours, no glow; the circle is empty again by the end. */
import React from 'react';
import { Easing, interpolate, random, useCurrentFrame } from 'remotion';
import { toonGradient } from './egg';
import { FPS, Stage } from './EggHatch';

export const EVO_BURST_FRAME = 57; // 1.9 s, the moment the game shows the new form
export const EVO_FRAMES = 90;

const CY = 0.15; // camera centre
const PALETTE = ['#ffb3d1', '#c3b8ff', '#a6e9d4', '#9fdcff'];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const easeOut = Easing.out(Easing.cubic);

const RINGS = [
  { tilt: 1.22, turn: 0.0, color: PALETTE[0], r: 1.72 },
  { tilt: 1.12, turn: (2 * Math.PI) / 3, color: PALETTE[1], r: 1.8 },
  { tilt: 1.3, turn: (4 * Math.PI) / 3, color: PALETTE[2], r: 1.66 },
];

const Ring: React.FC<{ i: number; spin: number; scale: number; opacity: number }> = ({ i, spin, scale, opacity }) => {
  const { tilt, turn, color, r } = RINGS[i];
  const bead = spin * 1.6 + i * 2.1;
  return (
    <group position={[0, CY, 0]} rotation-z={turn + spin} scale={scale}>
      <group rotation-x={tilt}>
        <mesh>
          <torusGeometry args={[r, 0.045, 12, 120]} />
          <meshToonMaterial color={color} gradientMap={toonGradient()} transparent opacity={opacity} />
        </mesh>
        <mesh position={[Math.cos(bead) * r, Math.sin(bead) * r, 0]}>
          <sphereGeometry args={[0.12, 20, 14]} />
          <meshToonMaterial color={color} gradientMap={toonGradient()} transparent opacity={opacity} />
        </mesh>
      </group>
    </group>
  );
};

const Dot: React.FC<{ x: number; y: number; s: number; color: string; z?: number }> = ({ x, y, s, color, z = 1 }) =>
  s > 0 ? (
    <mesh position={[x, CY + y, z]} scale={s}>
      <circleGeometry args={[1, 32]} />
      <meshBasicMaterial color={color} />
    </mesh>
  ) : null;

export const Evolve: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const burst = (f - EVO_BURST_FRAME) / FPS; // seconds since the burst (negative before)

  // rings: fade in, spin faster and faster, then open outward and fade at the burst
  const spin = 2 * Math.PI * (0.25 * Math.min(t, 1.9) + 0.45 * Math.min(t, 1.9) ** 2) + Math.max(0, burst) * 9;
  const appear = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: easeOut });
  const open = interpolate(burst, [0, 0.3], [0, 1], { ...clamp, easing: easeOut });
  const ringScale = (0.7 + 0.3 * appear) * (1 + 0.3 * open) * (1 - 0.06 * interpolate(f, [44, EVO_BURST_FRAME], [0, 1], clamp));
  const ringOpacity = appear * (1 - open);

  return (
    <Stage>
      {ringOpacity > 0.01 && RINGS.map((_, i) => <Ring key={i} i={i} spin={spin} scale={ringScale} opacity={ringOpacity} />)}

      {/* bubbles spiralling in while it charges */}
      {Array.from({ length: 12 }, (_, i) => {
        const start = 4 + i * 4 + random(`is${i}`) * 3;
        const k = interpolate(f, [start, start + 16], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
        if (k <= 0 || k >= 1) return null;
        const a0 = random(`ia${i}`) * Math.PI * 2;
        const rad = 2.3 - 1.4 * k;
        const a = a0 + k * 1.6;
        return <Dot key={i} x={Math.cos(a) * rad} y={Math.sin(a) * rad} s={0.09 * Math.sin(Math.PI * k) + 0.03} color={PALETTE[i % 4]} />;
      })}

      {/* the burst: a flat wave ring and a ring of bubbles flying outward */}
      {burst >= 0 && burst < 0.5 && (
        <mesh position={[0, CY, 0.5]}>
          <ringGeometry
            args={[
              interpolate(burst, [0, 0.45], [0.8, 2.3], { ...clamp, easing: easeOut }),
              interpolate(burst, [0, 0.45], [0.95, 2.34], { ...clamp, easing: easeOut }),
              96,
            ]}
          />
          <meshBasicMaterial color={PALETTE[1]} transparent opacity={interpolate(burst, [0, 0.45], [1, 0], clamp)} />
        </mesh>
      )}
      {burst >= 0 &&
        Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.3;
          const life = 0.55 + random(`ol${i}`) * 0.2;
          const k = interpolate(burst, [0, life], [0, 1], { ...clamp, easing: easeOut });
          if (k >= 1) return null;
          const rad = 0.9 + 1.5 * k;
          const s = (0.1 + random(`os${i}`) * 0.06) * interpolate(k, [0, 0.15, 0.7, 1], [0, 1, 1, 0]);
          return <Dot key={i} x={Math.cos(a) * rad} y={Math.sin(a) * rad} s={s} color={PALETTE[i % 4]} />;
        })}
    </Stage>
  );
};
