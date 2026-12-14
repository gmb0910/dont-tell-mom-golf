import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CuboidCollider,
  RigidBody,
  CollisionEnterPayload,
  interactionGroups,
} from '@react-three/rapier';
import { useGameStore } from './useGameStore';
import { emitImpactBurst } from './ImpactParticles';
import { soundEngine } from '../audio/soundEngine';

export interface DestructiblePropProps {
  id: string;
  name: string;
  cost: number;
  noise: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  colliderHalfExtents: [number, number, number];
  isHighValue?: boolean;
  impactSpeedThreshold?: number;
  soundType?: 'tv' | 'glass' | 'ceramic' | 'wood' | 'metal';
  shardColors?: string[];
  shardCount?: number;
  onSmash?: (speed: number) => void;
  children: React.ReactNode;
}

interface ShardSpec {
  id: number;
  offset: [number, number, number];
  size: [number, number, number];
  velocity: [number, number, number];
  angVel: [number, number, number];
  color: string;
}

export const DestructibleProp: React.FC<DestructiblePropProps> = ({
  id,
  name,
  cost,
  noise,
  position,
  rotation = [0, 0, 0],
  colliderHalfExtents,
  isHighValue = false,
  impactSpeedThreshold = 2.6,
  soundType = 'glass',
  shardColors = ['#38bdf8', '#e0f2fe', '#94a3b8'],
  shardCount = 10,
  onSmash,
  children,
}) => {
  const registerTarget = useGameStore((s) => s.registerTarget);
  const unregisterTarget = useGameStore((s) => s.unregisterTarget);
  const recordDamage = useGameStore((s) => s.recordDamage);
  const isBrokenInStore = useGameStore((s) => Boolean(s.brokenIds[id]));

  const [shattered, setShattered] = useState(false);
  const triggeredRef = useRef(false);

  // Register target AABB for Predictive Kill-Cam & Driver backswing checks
  useEffect(() => {
    registerTarget({
      id,
      name,
      cost,
      center: position,
      halfExtents: colliderHalfExtents,
      isHighValue,
      broken: false,
    });
    return () => {
      unregisterTarget(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, name, cost, isHighValue]);

  const playBreakSound = () => {
    emitImpactBurst(position, 'strike', 12);
    if (soundType === 'tv' || soundType === 'glass') {
      soundEngine.playGlassShatter(true);
    } else if (soundType === 'ceramic') {
      soundEngine.playGlassShatter(false);
    } else if (soundType === 'metal') {
      soundEngine.playMetallicClang(1.1);
    } else {
      soundEngine.playDrywallThud(0.95);
    }
  };

  // Sync if broken externally (e.g. Driver backswing proximity hit)
  useEffect(() => {
    if (isBrokenInStore && !triggeredRef.current) {
      triggeredRef.current = true;
      setShattered(true);
      playBreakSound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBrokenInStore]);

  const shards = useMemo<ShardSpec[]>(() => {
    const arr: ShardSpec[] = [];
    const [hx, hy, hz] = colliderHalfExtents;
    for (let i = 0; i < shardCount; i++) {
      const ox = (Math.random() - 0.5) * hx * 1.4;
      const oy = (Math.random() - 0.5) * hy * 1.4;
      const oz = (Math.random() - 0.5) * hz * 1.4;
      const sx = 0.06 + Math.random() * Math.min(0.2, Math.max(hx, 0.14) * 0.45);
      const sy = 0.05 + Math.random() * Math.min(0.18, Math.max(hy, 0.12) * 0.45);
      const sz = 0.04 + Math.random() * 0.08;
      arr.push({
        id: i,
        offset: [ox, oy, oz],
        size: [sx, sy, sz],
        velocity: [
          (Math.random() - 0.5) * 5.2,
          1.4 + Math.random() * 3.6,
          (Math.random() - 0.5) * 5.2,
        ],
        angVel: [
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
        ],
        color: shardColors[i % shardColors.length],
      });
    }
    return arr;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, shardCount]);

  const handleCollision = (payload: CollisionEnterPayload) => {
    if (triggeredRef.current) return;
    const otherData = payload.other.rigidBodyObject?.userData as
      | { kind?: string; impactSpeed?: number }
      | undefined;
    if (otherData?.kind !== 'ball') return;

    const lv = payload.other.rigidBody?.linvel();
    const speed = otherData.impactSpeed ?? (lv ? Math.hypot(lv.x, lv.y, lv.z) : 0);
    if (speed < impactSpeedThreshold) {
      soundEngine.playSoftBounce('wood');
      return;
    }

    triggeredRef.current = true;
    setShattered(true);
    playBreakSound();
    const game = useGameStore.getState();
    if (onSmash && speed >= 7 && !game.tricks.includes('Smash')) {
      game.startKillCam(id, name);
    }
    recordDamage(name, cost, noise, id);
    onSmash?.(speed);
  };

  if (shattered) {
    return (
      <group position={position} rotation={rotation}>
        {shards.map((s) => (
          <RigidBody
            key={s.id}
            position={s.offset}
            linearVelocity={s.velocity}
            angularVelocity={s.angVel}
            restitution={0.45}
            friction={0.5}
            colliders="cuboid"
            collisionGroups={interactionGroups(2, [0])}
            userData={{ kind: 'shard' }}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={s.size} />
              <meshStandardMaterial
                color={s.color}
                roughness={soundType === 'glass' || soundType === 'tv' ? 0.15 : 0.6}
                metalness={soundType === 'metal' || soundType === 'tv' ? 0.55 : 0.1}
              />
            </mesh>
          </RigidBody>
        ))}
      </group>
    );
  }

  return (
    <RigidBody
      type="fixed"
      position={position}
      rotation={rotation}
      colliders={false}
      onCollisionEnter={handleCollision}
      userData={{ kind: 'destructible', id, name, cost, noise, isHighValue }}
    >
      <CuboidCollider args={colliderHalfExtents} restitution={0.4} friction={0.4} />
      {children}
    </RigidBody>
  );
};
