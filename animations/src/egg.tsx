/* The mystery egg, built in Three.js for the hatch videos.
 * Flat pastel look: toon shading with soft steps, no outlines, no glow.
 * Colours match the egg in www/index.html (#ffe08a shell, #ff9fc6 and #8fdcff spots)
 * and the pet circle behind it (--sky-soft #e3f3ff). */
import React, { useMemo } from 'react';
import * as THREE from 'three';

export const COLORS = {
  bg: '#e3f3ff',
  shell: '#ffe08a',
  inside: '#fff6dc',
  pink: '#ff9fc6',
  blue: '#8fdcff',
  crack: '#d9a441',
  shadow: '#d2e7f7',
  mint: '#bdeedd',
  lilac: '#d8d0ff',
};

export const R = 1.0; // widest radius
export const HH = 1.3; // half height

// radius of the egg at s in [-1 (bottom), 1 (top)]: narrower at the top
export const radiusAt = (s: number) => R * Math.sqrt(Math.max(0, 1 - s * s)) * (1 - 0.16 * s);
const yAt = (s: number) => s * HH;

// the crack line: a zigzag around the egg a little above the middle
const ZIG = 7;
const tri = (x: number) => 1 - 4 * Math.abs(((x % 1) + 1) % 1 - 0.5); // -1..1
export const crackS = (theta: number) => 0.14 + 0.13 * tri((theta / (Math.PI * 2)) * ZIG + 0.25);

export const surfacePoint = (theta: number, s: number, lift = 0) => {
  const r = radiusAt(s);
  const e = 0.001;
  const dr = (radiusAt(Math.min(1, s + e)) - radiusAt(Math.max(-1, s - e))) / (2 * e * HH);
  const n = new THREE.Vector3(Math.cos(theta), -dr, Math.sin(theta)).normalize();
  const p = new THREE.Vector3(r * Math.cos(theta), yAt(s), r * Math.sin(theta)).addScaledVector(n, lift);
  return { p, n };
};

// a piece of shell between angles t0..t1 and heights sFrom(theta)..sTo(theta)
const pieceGeometry = (t0: number, t1: number, sFrom: (t: number) => number, sTo: (t: number) => number) => {
  const nu = 64, nv = 40;
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= nu; i++) {
    const th = t0 + ((t1 - t0) * i) / nu;
    const a = sFrom(th), b = sTo(th);
    for (let j = 0; j <= nv; j++) {
      // ease the rows toward the poles so the round ends stay smooth
      const k = j / nv;
      const s = a + (b - a) * k;
      const r = radiusAt(s);
      pos.push(r * Math.cos(th), yAt(s), r * Math.sin(th));
    }
  }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

let gradient: THREE.DataTexture | null = null;
export const toonGradient = () => {
  if (gradient) return gradient;
  const v = [150, 205, 255];
  const data = new Uint8Array(v.length * 4);
  v.forEach((x, i) => data.set([x, x, x, 255], i * 4));
  gradient = new THREE.DataTexture(data, v.length, 1, THREE.RGBAFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
};

const Toon: React.FC<{ color: string; side?: THREE.Side }> = ({ color, side }) => (
  <meshToonMaterial color={color} gradientMap={toonGradient()} side={side ?? THREE.FrontSide} />
);

// spots: [theta, s, size, colour]; theta = PI/2 faces the camera
const SPOTS: [number, number, number, string][] = [
  [Math.PI / 2 + 0.55, -0.42, 0.2, COLORS.pink],
  [Math.PI / 2 - 0.62, -0.62, 0.15, COLORS.blue],
  [Math.PI / 2 - 0.2, 0.62, 0.13, COLORS.pink],
  [Math.PI / 2 + 0.5, 0.45, 0.1, COLORS.blue],
  [Math.PI / 2 - 1.2, -0.05, 0.12, COLORS.pink],
  [Math.PI / 2 + 1.35, -0.75, 0.11, COLORS.blue],
  [-Math.PI / 2 + 0.4, -0.3, 0.18, COLORS.pink],
  [-Math.PI / 2 - 0.5, 0.5, 0.13, COLORS.blue],
];

const Spot: React.FC<{ theta: number; s: number; size: number; color: string }> = ({ theta, s, size, color }) => {
  const { p, n } = useMemo(() => surfacePoint(theta, s, -size * 0.18), [theta, s, size]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n), [n]);
  return (
    <mesh position={p} quaternion={q} scale={[size, size, size * 0.35]}>
      <sphereGeometry args={[1, 24, 16]} />
      <Toon color={color} />
    </mesh>
  );
};

export type PieceName = 'top' | 'left' | 'right';
const pieceOf = (theta: number, s: number): PieceName => {
  if (s > crackS(theta)) return 'top';
  const t = ((theta % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return t > Math.PI / 2 && t < (3 * Math.PI) / 2 ? 'left' : 'right';
};

// one shell piece: outside in shell yellow, inside in cream
export const ShellPiece: React.FC<{ name: PieceName }> = ({ name }) => {
  const geom = useMemo(() => {
    if (name === 'top') return pieceGeometry(0, Math.PI * 2, crackS, () => 1);
    // the bottom splits into a left and a right half along the line facing the camera
    const t0 = name === 'left' ? Math.PI / 2 : -Math.PI / 2;
    return pieceGeometry(t0, t0 + Math.PI, () => -1, crackS);
  }, [name]);
  return (
    <group>
      <mesh geometry={geom}>
        <Toon color={COLORS.shell} />
      </mesh>
      <mesh geometry={geom}>
        <Toon color={COLORS.inside} side={THREE.BackSide} />
      </mesh>
      {SPOTS.filter(([t, s]) => pieceOf(t, s) === name).map(([t, s, size, c], i) => (
        <Spot key={i} theta={t} s={s} size={size} color={c} />
      ))}
    </group>
  );
};

// the crack line, drawn on the front of the egg and growing from the middle outward
export const Crack: React.FC<{ progress: number }> = ({ progress }) => {
  const geoms = useMemo(() => {
    const make = (dir: 1 | -1) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 120; i++) {
        const th = Math.PI / 2 + dir * (i / 120) * 1.75;
        pts.push(surfacePoint(th, crackS(th), 0.012).p);
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 240, 0.02, 6, false);
    };
    return [make(1), make(-1)];
  }, []);
  const count = Math.floor(Math.max(0, Math.min(1, progress)) * 240) * 6 * 6;
  for (const g of geoms) g.setDrawRange(0, count);
  if (progress <= 0) return null;
  return (
    <>
      {geoms.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color={COLORS.crack} />
        </mesh>
      ))}
    </>
  );
};

// soft flat shadow under the egg
export const Shadow: React.FC<{ y: number; scale: number }> = ({ y, scale }) => (
  <mesh position={[0, y, -1.2]} scale={[1.0 * scale, 0.2 * scale, 1]}>
    <circleGeometry args={[1, 48]} />
    <meshBasicMaterial color={COLORS.shadow} />
  </mesh>
);

export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={Math.PI * 0.62} />
    <directionalLight position={[-3, 4, 6]} intensity={Math.PI * 0.38} />
  </>
);
