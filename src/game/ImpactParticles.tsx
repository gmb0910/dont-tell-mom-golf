import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type BurstKind = 'strike' | 'skull' | 'chunk' | 'boost' | 'splash' | 'confetti';

interface Particle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  scale: number;
  age: number;
  maxAge: number;
  gravity: number;
  color: THREE.Color;
}

const MAX_PARTICLES = 64;

const PALETTES: Record<BurstKind, string[]> = {
  strike: ['#ffffff', '#fef08a', '#bae6fd'],
  skull: ['#ef4444', '#f97316', '#facc15', '#ffffff'],
  chunk: ['#d6c3a5', '#a89070', '#786248'],
  boost: ['#38bdf8', '#22c55e', '#facc15', '#ffffff'],
  splash: ['#38bdf8', '#7dd3fc', '#e0f2fe', '#ffffff'],
  confetti: ['#ef4444', '#22c55e', '#38bdf8', '#facc15', '#a855f7', '#fb7185'],
};

const pendingBursts: { pos: [number, number, number]; kind: BurstKind; count?: number }[] = [];

/**
 * Zero-React-render imperative trigger for lightweight 3D burst particles.
 */
export function emitImpactBurst(
  pos: [number, number, number],
  kind: BurstKind,
  count?: number
) {
  pendingBursts.push({ pos, kind, count });
  if (pendingBursts.length > 16) pendingBursts.shift();
}

/**
 * Single InstancedMesh pooled low-poly burst system (1 draw call total, zero allocations per frame!).
 */
export const ImpactParticles: React.FC = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const pool = useMemo<Particle[]>(() => {
    return Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      pos: new THREE.Vector3(0, -50, 0),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(),
      rotVel: new THREE.Vector3(),
      scale: 0,
      age: 0,
      maxAge: 0.6,
      gravity: 9.81,
      color: new THREE.Color('#ffffff'),
    }));
  }, []);

  const nextIdxRef = useRef(0);

  // Immediately hide all pooled instances before first render so no default 1x1x1 cube ever appears at (0,0,0)
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    dummy.position.set(0, -50, 0);
    dummy.scale.set(0, 0, 0);
    dummy.updateMatrix();
    const white = new THREE.Color('#ffffff');
    for (let i = 0; i < MAX_PARTICLES; i++) {
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, white);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [dummy]);

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = Math.min(rawDelta, 0.05);

    // Spawn any queued bursts into the circular particle pool
    while (pendingBursts.length > 0) {
      const burst = pendingBursts.shift()!;
      const palette = PALETTES[burst.kind];
      const isConfetti = burst.kind === 'confetti';
      const isSkull = burst.kind === 'skull';
      const count = burst.count ?? (isConfetti ? 28 : isSkull ? 14 : 10);

      for (let i = 0; i < count; i++) {
        const p = pool[nextIdxRef.current];
        nextIdxRef.current = (nextIdxRef.current + 1) % MAX_PARTICLES;

        p.active = true;
        p.pos.set(
          burst.pos[0] + (Math.random() - 0.5) * 0.14,
          burst.pos[1] + Math.random() * 0.1,
          burst.pos[2] + (Math.random() - 0.5) * 0.14
        );

        const angle = Math.random() * Math.PI * 2;
        const speed = isConfetti
          ? 1.4 + Math.random() * 2.4
          : isSkull
          ? 2.2 + Math.random() * 3.0
          : 1.0 + Math.random() * 2.2;
        const upSpeed = isConfetti
          ? 3.4 + Math.random() * 2.6
          : burst.kind === 'splash'
          ? 2.2 + Math.random() * 2.0
          : 1.1 + Math.random() * 1.8;

        p.vel.set(Math.cos(angle) * speed, upSpeed, Math.sin(angle) * speed);
        p.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        p.rotVel.set(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14
        );
        p.scale = isConfetti ? 0.065 + Math.random() * 0.035 : 0.035 + Math.random() * 0.025;
        p.age = 0;
        p.maxAge = isConfetti ? 1.45 + Math.random() * 0.5 : 0.42 + Math.random() * 0.28;
        p.gravity = isConfetti ? 4.4 : 9.8;
        p.color.set(palette[i % palette.length]);
        mesh.setColorAt(
          (nextIdxRef.current + MAX_PARTICLES - 1) % MAX_PARTICLES,
          p.color
        );
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    let anyDirty = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = pool[i];
      if (!p.active) continue;
      anyDirty = true;

      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        dummy.position.set(0, -50, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      p.vel.y -= p.gravity * dt;
      p.pos.addScaledVector(p.vel, dt);
      if (p.pos.y < 0.02) {
        p.pos.y = 0.02;
        p.vel.y = Math.abs(p.vel.y) * 0.3;
        p.vel.x *= 0.72;
        p.vel.z *= 0.72;
      }

      p.rot.x += p.rotVel.x * dt;
      p.rot.y += p.rotVel.y * dt;
      p.rot.z += p.rotVel.z * dt;

      const lifeLeft = 1 - p.age / p.maxAge;
      const curScale = p.scale * Math.min(1, lifeLeft * 2.2);

      dummy.position.copy(p.pos);
      dummy.rotation.copy(p.rot);
      dummy.scale.set(curScale, curScale * 0.5, curScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    if (anyDirty) {
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, MAX_PARTICLES]}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
};
