/* Egg clips for the first-egg pop-up (#egg in www/index.html).
 * EggIdle  – a seamless loop of the egg rocking gently, shown before the player taps.
 * EggHatch – shakes, cracks in three steps, squashes, then bursts apart. The circle is
 *            empty again at the end: the game draws the new pet on top at BURST_FRAME. */
import React from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { COLORS, Crack, HH, Lights, Shadow, ShellPiece } from './egg';

export const SIZE = 480;
export const FPS = 30;
export const IDLE_FRAMES = 40;
export const BURST_FRAME = 43;
export const HATCH_FRAMES = 84;

const BASE = -1.25; // y of the bottom of the egg
export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
    <ThreeCanvas flat width={SIZE} height={SIZE} camera={{ fov: 30, position: [0, 0.15, 7.8] }}>
      <color attach="background" args={[COLORS.bg]} />
      <Lights />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);

const WholeEgg: React.FC<{ crack?: number }> = ({ crack = 0 }) => (
  <>
    <ShellPiece name="top" />
    <ShellPiece name="left" />
    <ShellPiece name="right" />
    <Crack progress={crack} />
  </>
);

export const EggIdle: React.FC = () => {
  const f = useCurrentFrame();
  const rot = 0.105 * Math.sin((2 * Math.PI * f) / IDLE_FRAMES); // ±6°, like the CSS wobble
  return (
    <Stage>
      <Shadow y={BASE} scale={1} />
      <group position={[0, BASE, 0]} rotation-z={rot}>
        <group position={[0, HH, 0]}>
          <WholeEgg />
        </group>
      </group>
    </Stage>
  );
};

const ease = Easing.bezier(0.33, 0, 0.2, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// a little hop each time the crack grows
const hop = (f: number, at: number) => {
  const t = (f - at) / 7;
  return t > 0 && t < 1 ? 0.13 * Math.sin(Math.PI * t) : 0;
};

// one flying piece: launched at the burst, thrown with gravity and spin
const fly = (t: number, v: [number, number], g: number) => [v[0] * t, v[1] * t + 0.5 * g * t * t] as const;

export const EggHatch: React.FC = () => {
  const f = useCurrentFrame();

  if (f < BURST_FRAME) {
    // shaking, faster and faster, fading out just before the squash
    const cycles = 0.75 * (f / FPS) + 2.2 * Math.pow(Math.min(f, 36) / 36, 3);
    const amp = interpolate(f, [0, 28, 36], [0.1, 0.17, 0], { ...clamp, easing: ease });
    const rot = amp * Math.sin(2 * Math.PI * cycles);
    const crack =
      interpolate(f, [6, 10], [0, 0.35], clamp) +
      interpolate(f, [18, 22], [0, 0.35], clamp) +
      interpolate(f, [28, 32], [0, 0.3], clamp);
    const y = hop(f, 6) + hop(f, 18) + hop(f, 28);
    const squash = interpolate(f, [35, BURST_FRAME], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
    return (
      <Stage>
        <Shadow y={BASE} scale={1 - y * 1.2} />
        <group position={[0, BASE + y, 0]} rotation-z={rot} scale={[1 + 0.07 * squash, 1 - 0.1 * squash, 1 + 0.07 * squash]}>
          <group position={[0, HH, 0]}>
            <WholeEgg crack={crack} />
          </group>
        </group>
      </Stage>
    );
  }

  // burst
  const t = (f - BURST_FRAME) / FPS;
  const top = fly(t, [1.6, 6.2], -6); // up and out of the circle for good
  const left = fly(t, [-2.4, 2.4], -13);
  const right = fly(t, [2.4, 2.4], -13);
  const pop = interpolate(t, [0, 0.12], [1.08, 1], clamp); // the burst starts from the squash springing back

  // the crack ring sits around y = 0.18 * HH above the egg centre
  const ringY = BASE + HH + 0.2;
  return (
    <Stage>
      <Shadow y={BASE} scale={interpolate(t, [0, 0.3], [1, 0], { ...clamp, easing: ease })} />
      {/* top cap: pivots around its own middle */}
      <group position={[top[0], BASE + HH + 0.75 + top[1], 0]} rotation={[1.4 * t, 0, -3.6 * t]} scale={pop}>
        <group position={[0, -0.75, 0]}>
          <ShellPiece name="top" />
        </group>
      </group>
      {/* bottom halves tip outward and fall away */}
      <group position={[-0.45 + left[0], BASE + 0.6 + left[1], 0]} rotation={[0, -0.4 * t, 3.4 * t]} scale={pop}>
        <group position={[0.45, HH - 0.6, 0]}>
          <ShellPiece name="left" />
        </group>
      </group>
      <group position={[0.45 + right[0], BASE + 0.6 + right[1], 0]} rotation={[0, 0.4 * t, -3.4 * t]} scale={pop}>
        <group position={[-0.45, HH - 0.6, 0]}>
          <ShellPiece name="right" />
        </group>
      </group>
      <Fragments t={t} y={ringY} />
      <Bubbles t={t} y={ringY} />
    </Stage>
  );
};

// small shell chips thrown out of the crack
const Fragments: React.FC<{ t: number; y: number }> = ({ t, y }) => (
  <>
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + random(`fa${i}`) * 0.4;
      const sp = 3 + random(`fs${i}`) * 2.2;
      const [dx, dy] = fly(t, [Math.cos(a) * sp, Math.sin(a) * sp + 1.5], -9);
      const life = 0.55 + random(`fl${i}`) * 0.3;
      const s = interpolate(t, [0, 0.06, life], [0, 1, 0], clamp) * (0.08 + random(`fz${i}`) * 0.05);
      if (s <= 0) return null;
      return (
        <mesh key={i} position={[dx, y + dy, 0.6]} rotation={[t * 6 * random(`rx${i}`), t * 5, a + t * 9]} scale={s}>
          <circleGeometry args={[1, 3]} />
          <meshBasicMaterial color={i % 3 === 0 ? COLORS.inside : COLORS.shell} side={2} />
        </mesh>
      );
    })}
  </>
);

// a few pastel bubbles drifting up, each popping (shrinking away) on its own
const BUBBLE_COLORS = [COLORS.pink, COLORS.mint, COLORS.lilac, COLORS.blue];
const Bubbles: React.FC<{ t: number; y: number }> = ({ t, y }) => (
  <>
    {BUBBLE_COLORS.map((c, i) => {
      const x0 = (i - 1.5) * 0.55 + (random(`bx${i}`) - 0.5) * 0.3;
      const vy = 1.6 + random(`bv${i}`) * 1.4;
      const end = 0.65 + random(`be${i}`) * 0.35;
      const s = interpolate(t, [0.02, 0.14, end - 0.12, end], [0, 1, 1, 0], { ...clamp, easing: ease }) * (0.09 + random(`bs${i}`) * 0.07);
      if (s <= 0) return null;
      const x = x0 * (1 + t * 1.6) + Math.sin(t * 7 + i) * 0.08;
      return (
        <mesh key={i} position={[x, y - 0.2 + vy * t, 0.9]} scale={s}>
          <circleGeometry args={[1, 40]} />
          <meshBasicMaterial color={c} />
        </mesh>
      );
    })}
  </>
);
