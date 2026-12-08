import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../game/useGameStore';

export const RoomDoor: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({ position, rotation = [0, 0, 0] }) => {
  const knobRef = useRef<THREE.Group>(null);
  const panicActive = useGameStore((s) => s.panicActive);

  useFrame(({ clock }) => {
    if (!knobRef.current) return;
    if (panicActive) {
      const t = clock.getElapsedTime();
      knobRef.current.rotation.z = Math.sin(t * 42) * 0.48;
      knobRef.current.position.z = 0.09 + Math.sin(t * 36) * 0.015;
    } else {
      knobRef.current.rotation.z = 0;
      knobRef.current.position.z = 0.09;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Door Frame */}
      <mesh position={[0, 1.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.08, 2.18, 0.1]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      {/* Door Leaf */}
      <mesh position={[0, 1.05, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.94, 2.08, 0.08]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
      </mesh>
      {/* Decorative recessed panels */}
      <mesh position={[0, 1.48, 0.065]}>
        <boxGeometry args={[0.62, 0.65, 0.02]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.62, 0.065]}>
        <boxGeometry args={[0.62, 0.65, 0.02]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>
      {/* Animated Rattling Doorknob */}
      <group ref={knobRef} position={[0.34, 1.0, 0.09]}>
        <mesh castShadow>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial
            color={panicActive ? '#f87171' : '#f59e0b'}
            metalness={0.8}
            roughness={0.2}
            emissive={panicActive ? '#ef4444' : '#000000'}
            emissiveIntensity={panicActive ? 0.6 : 0}
          />
        </mesh>
        <mesh position={[0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.12, 8]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

export const CupMarkerFlag: React.FC<{
  position: [number, number, number];
  ringRadius?: number;
}> = ({ position, ringRadius = 0.32 }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const flagRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 4) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(t * 3.5) * 0.22;
    }
  });

  return (
    <group position={position}>
      {/* Glowing target ring */}
      <mesh ref={ringRef} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[ringRadius * 0.78, ringRadius, 28]} />
        <meshBasicMaterial color="#4ade80" transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Flagpole */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 1.4, 8]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.4} roughness={0.3} />
      </mesh>
      {/* Bright pennant flag */}
      <mesh ref={flagRef} position={[0.2, 1.24, 0]} castShadow>
        <boxGeometry args={[0.38, 0.22, 0.02]} />
        <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
};

export const DrywallWall: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
}> = ({ position, size, color = '#fef3c7' }) => {
  return (
    <RigidBody
      type="fixed"
      position={position}
      colliders={false}
      userData={{ surface: 'drywall', kind: 'wall' }}
    >
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} restitution={0.55} friction={0.35} />
      <mesh receiveShadow castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
    </RigidBody>
  );
};
