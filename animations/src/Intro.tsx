/* App intro: a short look at a pastel 3D reef (sand, corals with bubble tops, swaying
 * seaweed, rising bubbles), the "Jelly Drift" title bounces in, then the reef sinks away
 * and the picture settles on the map's own background gradient, so the game can fade
 * the intro out straight into the map. Opaque 432x768 MP4. No characters, no glow. */
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { toonGradient } from './egg';

export const IW = 432;
export const IH = 768;
export const INTRO_FRAMES = 108;
const OUT = 78; // the reef starts sinking away here

// the map's background (#map-box in www/index.html)
const MAP_BG = 'linear-gradient(#e3f6fc 0%, #bfe9f7 35%, #9edcf2 75%, #8ad4ef 100%)';
const INK = '#2d2a45';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Toon: React.FC<{ color: string }> = ({ color }) => <meshToonMaterial color={color} gradientMap={toonGradient()} />;

// a coral: a rounded stalk with a cluster of bubble tops, like the map's Sunny Reef art
const Coral: React.FC<{ x: number; z: number; h: number; r: number; stalk: string; top: string; f: number; i: number }> = ({ x, z, h, r, stalk, top, f, i }) => {
  const sway = Math.sin(f / 18 + i) * 0.04;
  return (
    <group position={[x, -2.2, z]} rotation-z={sway}>
      <mesh position={[0, h / 2, 0]}>
        <capsuleGeometry args={[r, h, 8, 20]} />
        <Toon color={stalk} />
      </mesh>
      <mesh position={[0, h + r * 0.9, 0]}>
        <sphereGeometry args={[r * 1.45, 28, 20]} />
        <Toon color={top} />
      </mesh>
      <mesh position={[-r * 1.2, h + r * 0.2, 0.1]}>
        <sphereGeometry args={[r * 0.85, 24, 16]} />
        <Toon color={top} />
      </mesh>
    </group>
  );
};

// seaweed: a tapered ribbon that sways
const Weed: React.FC<{ x: number; z: number; h: number; f: number; i: number; color: string }> = ({ x, z, h, f, i, color }) => {
  const geom = useMemo(() => {
    const g = new THREE.ConeGeometry(0.16, h, 10, 12, false);
    g.translate(0, h / 2, 0);
    return g;
  }, [h]);
  // bend the cone by moving each vertex sideways by its height
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const base = useMemo(() => Float32Array.from(pos.array as Float32Array), [pos]);
  const phase = f / 14 + i * 1.7;
  for (let k = 0; k < pos.count; k++) {
    const y = base[k * 3 + 1] / h;
    pos.setX(k, base[k * 3] + Math.sin(phase + y * 2.4) * 0.28 * y * y);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return (
    <mesh geometry={geom} position={[x, -2.25, z]}>
      <Toon color={color} />
    </mesh>
  );
};

const CORALS = [
  { x: -1.3, z: -0.4, h: 1.5, r: 0.26, stalk: '#d86fd0', top: '#ff9fe0' },
  { x: 1.3, z: -0.2, h: 0.95, r: 0.26, stalk: '#e0664c', top: '#ffb59f' },
  { x: 0.55, z: -1.6, h: 1.25, r: 0.22, stalk: '#a58ef0', top: '#d0c4ff' },
  { x: -0.6, z: -2.2, h: 0.8, r: 0.2, stalk: '#f2a5c6', top: '#ffd6e7' },
];
const WEEDS = [
  { x: -0.95, z: 0.2, h: 1.6, color: '#7fd8b0' },
  { x: -0.75, z: 0.35, h: 1.1, color: '#5fc79c' },
  { x: 0.95, z: 0.1, h: 1.35, color: '#7fd8b0' },
  { x: 1.75, z: -1.0, h: 1.2, color: '#5fc79c' },
  { x: -1.85, z: -1.3, h: 1.0, color: '#7fd8b0' },
];

const Reef: React.FC<{ f: number }> = ({ f }) => {
  const sink = interpolate(f, [OUT, INTRO_FRAMES - 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <group position={[0, -sink * 5.5, 0]}>
      {/* sand and a distant mound */}
      <mesh position={[0, -2.25, -1]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[4.2, 64]} />
        <Toon color="#f5d78f" />
      </mesh>
      <mesh position={[0, -3.6, -1]} scale={[4.2, 1.35, 1]}>
        <sphereGeometry args={[1, 48, 24]} />
        <Toon color="#f5d78f" />
      </mesh>
      <mesh position={[1.6, -2.4, -3.2]} scale={[2.2, 1.0, 1]}>
        <sphereGeometry args={[1, 40, 20]} />
        <Toon color="#7cc7e6" />
      </mesh>
      <mesh position={[-1.9, -2.5, -3.4]} scale={[2.0, 0.9, 1]}>
        <sphereGeometry args={[1, 40, 20]} />
        <Toon color="#86cdea" />
      </mesh>
      {CORALS.map((c, i) => <Coral key={i} {...c} f={f} i={i} />)}
      {WEEDS.map((w, i) => <Weed key={i} {...w} f={f} i={i} />)}
      {/* pearls in the sand */}
      {[-0.25, 0.3].map((x, i) => (
        <mesh key={i} position={[x, -2.12, 0.6 + i * 0.2]}>
          <sphereGeometry args={[0.1, 20, 14]} />
          <Toon color="#fff6d8" />
        </mesh>
      ))}
    </group>
  );
};

// bubbles rising the whole time (flat, like the map's)
const Bubbles: React.FC<{ f: number }> = ({ f }) => {
  const fade = interpolate(f, [OUT, INTRO_FRAMES - 12], [0.6, 0], clamp);
  return (
  <>
    {Array.from({ length: 16 }, (_, i) => {
      const speed = 0.9 + random(`bs${i}`) * 0.8;
      const y = -2.5 + ((random(`by${i}`) * 6 + (f / 30) * speed) % 6);
      const x = (random(`bx${i}`) - 0.5) * 4 + Math.sin(f / 20 + i) * 0.08;
      const s = 0.04 + random(`bz${i}`) * 0.07;
      return (
        <mesh key={i} position={[x, y, 0.8]} scale={s}>
          <circleGeometry args={[1, 24]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={fade} />
        </mesh>
      );
    })}
  </>
  );
};

const Title: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const words = ['Jelly', 'Drift'];
  const fadeOut = interpolate(f, [OUT + 6, INTRO_FRAMES - 8], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', top: 150, width: '100%', textAlign: 'center', opacity: fadeOut }}>
      {words.map((w, wi) => (
        <div key={w} style={{ height: 76 }}>
          {w.split('').map((ch, ci) => {
            const delay = 10 + wi * 8 + ci * 2.5;
            const s = spring({ frame: f - delay, fps, config: { damping: 9, stiffness: 140, mass: 0.6 } });
            return (
              <span
                key={ci}
                style={{
                  display: 'inline-block',
                  fontFamily: '"Trebuchet MS", "Avenir Next", "Segoe UI", sans-serif',
                  fontWeight: 800,
                  fontSize: 72,
                  lineHeight: '76px',
                  color: wi === 0 ? INK : '#8b7bf7',
                  transform: `translateY(${(1 - s) * -60}px) scale(${0.6 + 0.4 * s})`,
                  opacity: Math.min(1, s * 2),
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  // camera eases back and up a little while the reef is on screen
  const k = interpolate(f, [0, OUT], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const reefIn = interpolate(f, [0, 10], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: MAP_BG }}>
      <AbsoluteFill style={{ opacity: reefIn }}>
        <ThreeCanvas flat gl={{ alpha: true }} width={IW} height={IH} camera={{ fov: 42, position: [0, -0.5 + 0.4 * k, 7.6 + 0.8 * k] }}>
          <ambientLight intensity={Math.PI * 0.62} />
          <directionalLight position={[-3, 5, 6]} intensity={Math.PI * 0.38} />
          <Reef f={f} />
          <Bubbles f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Title f={f} />
    </AbsoluteFill>
  );
};
