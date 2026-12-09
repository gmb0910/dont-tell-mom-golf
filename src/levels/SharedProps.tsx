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
  const doorPivotRef = useRef<THREE.Group>(null);
  const panicActive = useGameStore((s) => s.panicActive);
  const actNaturalBanner = useGameStore((s) => s.actNaturalBanner);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (knobRef.current) {
      if (panicActive) {
        const t = clock.getElapsedTime();
        knobRef.current.rotation.z = Math.sin(t * 42) * 0.48;
        knobRef.current.position.z = 0.095 + Math.sin(t * 36) * 0.015;
      } else {
        knobRef.current.rotation.z = 0;
        knobRef.current.position.z = 0.095;
      }
    }
    if (doorPivotRef.current) {
      const targetAngle = actNaturalBanner ? 0.42 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.y,
        targetAngle,
        dt * 7
      );
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Molded White Door Casing */}
      <mesh position={[0, 1.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.14, 2.2, 0.1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </mesh>
      {/* Dark hallway interior backing + Mom peering silhouette when door cracks open */}
      <mesh position={[0, 1.05, -0.02]}>
        <planeGeometry args={[0.94, 2.06]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      {actNaturalBanner && (
        <group position={[0.24, 1.56, 0.03]}>
          {/* Mom head silhouette */}
          <mesh>
            <sphereGeometry args={[0.13, 12, 10]} />
            <meshBasicMaterial color="#020617" />
          </mesh>
          {/* Suspicious glowing eyes peeking through the crack */}
          <mesh position={[-0.04, 0.01, 0.12]}>
            <sphereGeometry args={[0.018, 6, 6]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh position={[0.03, 0.01, 0.12]}>
            <sphereGeometry args={[0.018, 6, 6]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </group>
      )}
      {/* Hinged Door Leaf pivoting from left jamb (-0.48) */}
      <group ref={doorPivotRef} position={[-0.48, 0, 0.025]}>
        <group position={[0.48, 0, 0]}>
          <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.96, 2.08, 0.08]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
          </mesh>
          {/* 4 Craftsman Recessed Panels */}
          {[
            [-0.22, 1.52],
            [0.22, 1.52],
            [-0.22, 0.62],
            [0.22, 0.62],
          ].map(([px, py], i) => (
            <mesh key={i} position={[px, py, 0.045]}>
              <boxGeometry args={[0.32, 0.64, 0.02]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
            </mesh>
          ))}
          {/* Brass Backplate & Animated Rattling Doorknob */}
          <mesh position={[0.36, 1.0, 0.047]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.015, 14]} />
            <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.22} />
          </mesh>
          <group ref={knobRef} position={[0.36, 1.0, 0.095]}>
            <mesh castShadow>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial
                color={panicActive ? '#f87171' : '#fbbf24'}
                metalness={0.85}
                roughness={0.18}
                emissive={panicActive ? '#ef4444' : '#000000'}
                emissiveIntensity={panicActive ? 0.7 : 0}
              />
            </mesh>
            <mesh position={[0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.016, 0.014, 0.11, 10]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

export const CupMarkerFlag: React.FC<{
  position: [number, number, number];
  ringRadius?: number;
}> = ({ position, ringRadius = 0.32 }) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const flagRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 4.2) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(t * 3.8) * 0.24;
    }
  });

  return (
    <group position={position}>
      {/* Glowing target ring */}
      <mesh ref={ringRef} position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[ringRadius * 0.78, ringRadius, 32]} />
        <meshBasicMaterial color="#4ade80" transparent opacity={0.92} side={THREE.DoubleSide} />
      </mesh>
      {/* Subtle vertical glowing cup sightline beacon so cups tucked behind furniture are easy to spot */}
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[ringRadius * 0.22, ringRadius * 0.42, 1.68, 12, 1, true]} />
        <meshBasicMaterial
          color="#4ade80"
          transparent
          opacity={0.11}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Striped Flagpole */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 1.54, 10]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.3} roughness={0.3} />
      </mesh>
      {/* Gold Top Finial */}
      <mesh position={[0, 1.56, 0]}>
        <sphereGeometry args={[0.034, 10, 10]} />
        <meshStandardMaterial color="#facc15" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Bright pennant flag */}
      <group ref={flagRef} position={[0, 1.38, 0]}>
        <mesh position={[0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.44, 0.25, 0.018]} />
          <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.35} roughness={0.5} />
        </mesh>
        <mesh position={[0.22, 0, 0.011]}>
          <boxGeometry args={[0.26, 0.06, 0.005]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
};

export const DrywallWall: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
  map?: THREE.Texture;
  withTrim?: boolean;
}> = ({ position, size, color = '#fef3c7', map, withTrim = true }) => {
  const [w, h, d] = size;
  const isLongX = w >= d;

  return (
    <RigidBody
      type="fixed"
      position={position}
      colliders={false}
      userData={{ surface: 'drywall', kind: 'wall' }}
    >
      <CuboidCollider args={[w / 2, h / 2, d / 2]} restitution={0.55} friction={0.35} />
      <mesh receiveShadow castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={map ? '#ffffff' : color} map={map} roughness={0.86} />
      </mesh>

      {/* Crisp Architectural White Baseboard & Crown Molding */}
      {withTrim && (
        <>
          <mesh position={[0, -h / 2 + 0.075, 0]} receiveShadow>
            <boxGeometry
              args={isLongX ? [w, 0.15, d + 0.045] : [w + 0.045, 0.15, d]}
            />
            <meshStandardMaterial color="#ffffff" roughness={0.45} />
          </mesh>
          <mesh position={[0, h / 2 - 0.055, 0]}>
            <boxGeometry
              args={isLongX ? [w, 0.11, d + 0.04] : [w + 0.04, 0.11, d]}
            />
            <meshStandardMaterial color="#ffffff" roughness={0.45} />
          </mesh>
        </>
      )}
    </RigidBody>
  );
};

/**
 * Bright warm plaster ceiling visible from inside the room, automatically fading out
 * cleanly when Top-Down Room Peek [Tab] is active!
 */
export const RoomCeiling: React.FC<{
  position: [number, number, number];
  size: [number, number, number];
}> = ({ position, size }) => {
  const topDownPeek = useGameStore((s) => s.topDownPeek);

  return (
    <RigidBody
      type="fixed"
      position={position}
      colliders={false}
      userData={{ surface: 'drywall', kind: 'ceiling' }}
    >
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} restitution={0.5} />
      {!topDownPeek && (
        <mesh receiveShadow>
          <boxGeometry args={size} />
          <meshStandardMaterial color="#fffbeb" roughness={0.92} />
        </mesh>
      )}
    </RigidBody>
  );
};
