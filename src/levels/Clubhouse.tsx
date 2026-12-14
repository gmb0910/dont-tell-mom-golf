import { ReactNode, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { HOLES } from '../game/constants';
import type { Point } from '../game/tricks';
import {
  getCarpetTexture,
  getHardwoodTexture,
  getKitchenTileTexture,
  getWainscotWallTexture,
  getWindowViewTexture,
} from '../game/textures';
import { CupMarkerFlag, DrywallWall, RoomCeiling } from './SharedProps';
import { DestructibleProp } from '../game/DestructibleProp';

export const ink = '#112538',
  red = '#ed422a',
  gold = '#ffbb27',
  cream = '#fff2c1',
  aqua = '#159594';
export function Block({ p, s, c, r = [0, 0, 0] }: { p: Point; s: Point; c: string; r?: Point }) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
export function Disc({
  p,
  r,
  h,
  c,
  face = false,
}: {
  p: Point;
  r: number;
  h: number;
  c: string;
  face?: boolean;
}) {
  return (
    <mesh position={p} rotation={[face ? Math.PI / 2 : 0, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, h, 32]} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
export function Orb({ p, r, c, scale }: { p: Point; r: number; c: string; scale?: Point }) {
  return (
    <mesh position={p} scale={scale} castShadow>
      <sphereGeometry args={[r, 20, 14]} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
export function Solid({
  p,
  s,
  c,
  yaw = 0,
  children,
}: {
  p: Point;
  s: Point;
  c: string;
  yaw?: number;
  children?: ReactNode;
}) {
  return (
    <RigidBody
      type="fixed"
      position={p}
      rotation={[0, yaw, 0]}
      colliders={false}
      userData={{ surface: 'wood' }}
    >
      <CuboidCollider args={[s[0] / 2, s[1] / 2, s[2] / 2]} restitution={0.54} />
      <Block p={[0, 0, 0]} s={s} c={c} />
      {children}
    </RigidBody>
  );
}

// Woven runner and stitched tee marker are paint only, so putts never hit a raised edge.
function runner() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 900;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#086873';
  ctx.fillRect(0, 0, 512, 900);
  for (const [i, color] of [ink, '#ffbc49', '#da5434', '#ffd37b', '#0a3841', '#37a29a'].entries()) {
    ctx.lineWidth = 6;
    ctx.strokeStyle = color;
    ctx.strokeRect(4 + i * 6, 4 + i * 6, 504 - i * 12, 892 - i * 12);
  }
  for (let row = 0; row < 13; row++)
    for (let col = 0; col < 7; col++) {
      const edge = col === 0 || col === 6 || row === 0 || row === 12;
      ctx.save();
      ctx.translate(70 + col * 62, 76 + row * 62);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = edge ? '#ffca74' : '#197e83';
      ctx.fillRect(-16, -16, 32, 32);
      ctx.fillStyle = edge ? '#d85b37' : '#075666';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.restore();
    }
  ctx.fillStyle = '#ffe3ab25';
  for (let y = 0; y < 900; y += 4) ctx.fillRect(0, y, 512, 1);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function Details({ hole }: { hole: number }) {
  const rug = useMemo(() => (hole === 0 ? runner() : null), [hole]);
  useEffect(() => () => rug?.dispose(), [rug]);
  const [x, , z] = HOLES[hole].teePosition;
  return (
    <>
      {hole === 0 && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.06, 0.006, 2.1]} receiveShadow>
            <planeGeometry args={[3.5, 6.15]} />
            <meshStandardMaterial map={rug} />
          </mesh>
          <Bunting z={-5.02} y={2.53} width={7.9} />
        </>
      )}
      <group
        position={[x, hole === 2 ? 3.022 : 0.01, z]}
        rotation={[0, HOLES[hole].defaultAimYaw, 0]}
      >
        <Block p={[0, 0, 0]} s={[1.1, 0.012, 0.65]} c={ink} />
        <Block p={[0, 0.008, 0]} s={[1.05, 0.009, 0.603]} c={gold} />
        <Block p={[0, 0.013, 0]} s={[1, 0.006, 0.56]} c="#099888" />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.38, 0.018, 0]}>
            <Block p={[0, 0, 0]} s={[0.085, 0.004, 0.085]} r={[0, Math.PI / 4, 0]} c={cream} />
            <Block p={[0, 0.002, 0]} s={[0.045, 0.004, 0.045]} r={[0, Math.PI / 4, 0]} c={gold} />
          </group>
        ))}
      </group>
    </>
  );
}
export function Bunting({ z, y, width }: { z: number; y: number; width: number }) {
  return (
    <group position={[0, y, z]}>
      {Array.from({ length: 15 }, (_, i) => {
        const u = i / 7 - 1;
        return (
          <group
            key={i}
            position={[(u * width) / 2, 0.4 * (u * u - 1), 0]}
            rotation={[0, 0, 0.17 * u]}
          >
            <Block p={[0, 0, 0]} s={[width / 14 + 0.02, 0.018, 0.018]} c={ink} />
            <mesh position={[0, -0.125, 0]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.18, 0.26, 3]} />
              <meshStandardMaterial color={[gold, red, cream, aqua][i % 4]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
export function Glass({
  p,
  id,
  name,
  c = aqua,
  cost = 280,
}: {
  p: Point;
  id: string;
  name: string;
  c?: string;
  cost?: number;
}) {
  return (
    <DestructibleProp
      id={id}
      position={p}
      name={name}
      cost={cost}
      noise={36}
      colliderHalfExtents={[0.27, 0.37, 0.27]}
      shardColors={[cream, c, gold]}
      soundType="ceramic"
    >
      <Orb p={[0, -0.08, 0]} r={0.29} c={c} />
      <Disc p={[0, 0.22, 0]} r={0.14} h={0.28} c={c} />
      <Disc p={[0, 0.35, 0]} r={0.18} h={0.06} c={gold} />
      <Disc p={[0, -0.05, 0]} r={0.295} h={0.09} c={cream} />
    </DestructibleProp>
  );
}

const palette: [string, string, string][] = [
  ['#119aa6', '#ffda85', '#e76b31'],
  ['#812943', '#ff9956', '#0a4653'],
  ['#26776a', '#8ec380', '#914429'],
  ['#285666', '#85acaf', '#ad3822'],
  ['#171043', '#432b81', '#184c76'],
  ['#713723', '#d88336', '#55241e'],
];

export function Clubhouse({ hole, children }: { hole: number; children: ReactNode }) {
  const meta = HOLES[hole];
  const wall = getWainscotWallTexture(...palette[hole - 3]);
  const floor =
    meta.defaultSurface === 'tile'
      ? getKitchenTileTexture()
      : meta.defaultSurface === 'carpet'
        ? getCarpetTexture()
        : getHardwoodTexture();
  const [cx, , cz] = meta.cupPosition;
  const color = [aqua, red, '#d95831', ink, '#a591ec', '#7d3619'][hole - 3];
  return (
    <>
      <RigidBody
        type="fixed"
        position={[0, -0.1, 0]}
        colliders={false}
        userData={{ kind: 'floor', surface: meta.defaultSurface }}
      >
        <CuboidCollider args={[5, 0.1, 6]} friction={0.32} restitution={0.36} />
        <mesh receiveShadow>
          <boxGeometry args={[10, 0.2, 12]} />
          <meshStandardMaterial
            map={floor}
            color={hole === 7 ? '#564ecc' : hole === 6 ? '#8e9fa7' : '#fff3e3'}
          />
        </mesh>
      </RigidBody>
      {[-1, 1].map((side) => (
        <group key={side}>
          <DrywallWall position={[0, 1.95, side * 6.1]} size={[10, 3.9, 0.2]} map={wall} />
          <DrywallWall position={[side * 5.1, 1.95, 0]} size={[0.2, 3.9, 12]} map={wall} />
        </group>
      ))}
      <RoomCeiling position={[0, 4, 0]} size={[10, 0.2, 12]} />
      {hole !== 7 &&
        [-1, 1].map((side) => (
          <group
            position={[side * 4.96, 2.38, -1.2]}
            rotation={[0, (-side * Math.PI) / 2, 0]}
            key={side}
          >
            <mesh>
              <planeGeometry args={[5.8, 2.35]} />
              <meshBasicMaterial map={getWindowViewTexture()} />
            </mesh>
            {[-2.9, -1.45, 0, 1.45, 2.9].map((x) => (
              <Block key={x} p={[x, 0, 0.04]} s={[0.08, 2.4, 0.1]} c={cream} />
            ))}
            {[-1.18, 0.32, 1.18].map((y) => (
              <Block key={y} p={[0, y, 0.04]} s={[5.9, 0.085, 0.16]} c={cream} />
            ))}
          </group>
        ))}
      {children}
      <group position={[cx, 0, cz]}>
        <RigidBody
          type="fixed"
          position={[0, 0.21, 0]}
          colliders={false}
          userData={{ kind: 'cup' }}
        >
          <CylinderCollider sensor args={[0.25, 0.4]} />
        </RigidBody>
        {hole === 8 ? (
          <>
            <Block p={[0, 0.22, 0]} s={[1.22, 0.44, 0.85]} c={color} />
            <Block p={[0, 0.74, -0.5]} s={[1.22, 0.66, 0.14]} c={color} r={[-0.2, 0, 0]} />
            {[-0.43, 0.43].map((x) => (
              <Block key={x} p={[x, 0.225, 0]} s={[0.1, 0.46, 0.89]} c={gold} />
            ))}
            <Block p={[0, 0.24, 0.46]} s={[0.24, 0.2, 0.06]} c={gold} />
            <Orb p={[0, 0.44, 0]} c={gold} r={0.3} scale={[1.8, 0.4, 1.15]} />
          </>
        ) : (
          <>
            <Disc p={[0, 0.17, 0]} r={0.41} h={0.34} c={color} />
            <Disc p={[0, 0.34, 0]} r={0.44} h={0.065} c={gold} />
            <Disc p={[0, 0.376, 0]} r={0.362} h={0.012} c={ink} />
            <Disc p={[0, 0.06, 0]} r={0.414} h={0.055} c={cream} />
            {hole === 3 && (
              <mesh position={[0, 0.36, 0]}>
                <torusGeometry args={[0.41, 0.027, 8, 24, Math.PI]} />
                <meshStandardMaterial color={ink} />
              </mesh>
            )}
            {hole === 4 &&
              Array.from({ length: 10 }, (_, i) => (
                <Block
                  key={i}
                  p={[0.41 * Math.sin(i * 0.628), 0.19, 0.41 * Math.cos(i * 0.628)]}
                  s={[0.04, 0.28, 0.04]}
                  c={cream}
                />
              ))}
            {hole === 5 && <Disc p={[0, 0.285, 0]} r={0.461} h={0.1} c="#ef6428" />}
            {hole === 6 && <Block p={[0.68, 0.24, 0]} s={[0.68, 0.105, 0.17]} c={ink} />}
            {hole === 7 &&
              Array.from({ length: 9 }, (_, i) => (
                <Orb
                  key={i}
                  p={[0.49 * Math.sin(i * 0.698), 0.09, 0.49 * Math.cos(i * 0.698)]}
                  r={0.18}
                  c={i % 2 ? '#9f98c5' : '#685496'}
                />
              ))}
          </>
        )}
        <CupMarkerFlag position={[0, 0.4, 0]} ringRadius={0.47} />
      </group>
    </>
  );
}
