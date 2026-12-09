import React, { useMemo } from 'react';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { getBoardGameTexture } from './textures';

/**
 * 6-can colorful soda pyramid (3-2-1) that explodes dynamically when hit.
 * Zero repair bill penalty — pure indoor physics toy fun!
 */
export const SodaCanPyramid: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({ position, rotation = [0, 0, 0] }) => {
  const canR = 0.055;
  const canH = 0.16;
  const cans: { pos: [number, number, number]; color: string }[] = [
    { pos: [-0.125, canH / 2, 0], color: '#ef4444' },
    { pos: [0, canH / 2, 0], color: '#3b82f6' },
    { pos: [0.125, canH / 2, 0], color: '#22c55e' },
    { pos: [-0.062, canH * 1.5, 0], color: '#facc15' },
    { pos: [0.062, canH * 1.5, 0], color: '#a855f7' },
    { pos: [0, canH * 2.5, 0], color: '#fb923c' },
  ];

  return (
    <group position={position} rotation={rotation}>
      {cans.map((c, idx) => (
        <RigidBody
          key={idx}
          type="dynamic"
          position={c.pos}
          colliders={false}
          mass={0.14}
          restitution={0.62}
          friction={0.45}
          canSleep={true}
          userData={{ kind: 'toy' }}
        >
          <CylinderCollider args={[canH / 2, canR]} />
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[canR, canR, canH, 12]} />
            <meshStandardMaterial color={c.color} metalness={0.55} roughness={0.28} />
          </mesh>
          <mesh position={[0, canH / 2 - 0.004, 0]}>
            <cylinderGeometry args={[canR * 0.92, canR * 0.92, 0.01, 12]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
          </mesh>
        </RigidBody>
      ))}
    </group>
  );
};

/**
 * Giant colorful wooden dominoes arranged in a chain-reaction line.
 */
export const DominoRow: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  count?: number;
  spacing?: number;
}> = ({ position, rotation = [0, 0, 0], count = 6, spacing = 0.25 }) => {
  const palette = ['#f43f5e', '#fb923c', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
  const w = 0.16;
  const h = 0.34;
  const d = 0.045;

  return (
    <group position={position} rotation={rotation}>
      {Array.from({ length: count }).map((_, i) => (
        <RigidBody
          key={i}
          type="dynamic"
          position={[0, h / 2 + 0.005, -i * spacing]}
          colliders={false}
          mass={0.18}
          restitution={0.35}
          friction={0.5}
          canSleep={true}
          userData={{ kind: 'toy' }}
        >
          <CuboidCollider args={[w / 2, h / 2, d / 2]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={palette[i % palette.length]} roughness={0.45} />
          </mesh>
          {/* White pip dots */}
          <mesh position={[0, h * 0.22, d / 2 + 0.003]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, -h * 0.22, d / 2 + 0.003]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </RigidBody>
      ))}
    </group>
  );
};

/**
 * Interactive indoor basketball or soccer ball that rolls & bounces when struck.
 */
export const PhysicsSportsBall: React.FC<{
  position: [number, number, number];
  variant?: 'basketball' | 'soccer';
}> = ({ position, variant = 'basketball' }) => {
  const radius = variant === 'basketball' ? 0.15 : 0.135;

  return (
    <RigidBody
      type="dynamic"
      position={position}
      colliders="ball"
      mass={0.35}
      restitution={0.78}
      friction={0.5}
      linearDamping={0.45}
      angularDamping={0.5}
      canSleep={true}
      userData={{ kind: 'toy' }}
    >
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[radius, 18, 18]} />
        <meshStandardMaterial
          color={variant === 'basketball' ? '#ea580c' : '#f8fafc'}
          roughness={variant === 'basketball' ? 0.65 : 0.35}
        />
      </mesh>
      {variant === 'basketball' ? (
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[radius * 0.99, 0.007, 6, 22]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
      ) : (
        <mesh>
          <icosahedronGeometry args={[radius * 0.99, 0]} />
          <meshStandardMaterial color="#1e293b" wireframe />
        </mesh>
      )}
    </RigidBody>
  );
};

/**
 * Knockable colorful wooden toy blocks or stacked board game boxes.
 */
export const BoardGameStack: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({ position, rotation = [0, 0, 0] }) => {
  const tex1 = useMemo(() => getBoardGameTexture('HOUSE', '#dc2626', '#facc15'), []);
  const tex2 = useMemo(() => getBoardGameTexture('PANIC', '#2563eb', '#22c55e'), []);

  return (
    <group position={position} rotation={rotation}>
      <RigidBody
        type="dynamic"
        position={[0, 0.055, 0]}
        colliders={false}
        mass={0.28}
        restitution={0.35}
        friction={0.55}
        canSleep={true}
        userData={{ kind: 'toy' }}
      >
        <CuboidCollider args={[0.24, 0.048, 0.24]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.095, 0.48]} />
          <meshStandardMaterial map={tex1} roughness={0.45} />
        </mesh>
      </RigidBody>
      <RigidBody
        type="dynamic"
        position={[0.02, 0.15, -0.02]}
        rotation={[0, 0.25, 0]}
        colliders={false}
        mass={0.24}
        restitution={0.35}
        friction={0.55}
        canSleep={true}
        userData={{ kind: 'toy' }}
      >
        <CuboidCollider args={[0.21, 0.045, 0.21]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.09, 0.42]} />
          <meshStandardMaterial map={tex2} roughness={0.45} />
        </mesh>
      </RigidBody>
    </group>
  );
};

export const ToyBlockTower: React.FC<{
  position: [number, number, number];
}> = ({ position }) => {
  const blocks: { pos: [number, number, number]; color: string }[] = [
    { pos: [-0.11, 0.09, 0], color: '#ef4444' },
    { pos: [0.11, 0.09, 0], color: '#3b82f6' },
    { pos: [0, 0.27, 0], color: '#facc15' },
  ];

  return (
    <group position={position}>
      {blocks.map((b, i) => (
        <RigidBody
          key={i}
          type="dynamic"
          position={b.pos}
          colliders={false}
          mass={0.18}
          restitution={0.42}
          friction={0.55}
          canSleep={true}
          userData={{ kind: 'toy' }}
        >
          <CuboidCollider args={[0.09, 0.09, 0.09]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.18, 0.18, 0.18]} />
            <meshStandardMaterial color={b.color} roughness={0.5} />
          </mesh>
        </RigidBody>
      ))}
    </group>
  );
};
