import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomDoor } from './SharedProps';
import { useGameStore } from '../game/useGameStore';

/**
 * Hole 2 — The Living Room (Par 4)
 * Fast hardwood floor, L-shaped couch bunker, coffee table with Mom's Porcelain Vase ($350),
 * Glass Fish Tank ($900), Fireplace Mantel with Picture Frames ($150), patrolling Roomba,
 * and a Solo Cup taped to the floor behind the armchair.
 */
export const Hole2LivingRoom: React.FC = () => {
  const roombaRbRef = useRef<RapierRigidBody>(null);
  const fishGroupRef = useRef<THREE.Group>(null);
  const patrolTimeRef = useRef(0);

  useFrame((_, rawDelta) => {
    const timeScale = useGameStore.getState().timeScale;
    const dt = Math.min(rawDelta, 0.05) * timeScale;
    patrolTimeRef.current += dt;
    const t = patrolTimeRef.current;

    // Patrolling Roomba sweeping the open hardwood lane
    if (roombaRbRef.current) {
      const rx = Math.sin(t * 0.72) * 3.1 + 0.5;
      const rz = Math.cos(t * 0.55) * 2.4 - 1.4;
      roombaRbRef.current.setNextKinematicTranslation({ x: rx, y: 0.075, z: rz });
    }

    // Swimming goldfish inside the Fish Tank
    if (fishGroupRef.current) {
      fishGroupRef.current.position.x = Math.sin(t * 1.8) * 0.45;
      fishGroupRef.current.rotation.y = Math.cos(t * 1.8) >= 0 ? 0 : Math.PI;
    }
  });

  return (
    <group>
      {/* FLOOR: Fast Polished Hardwood (Very Low Friction / Fast Green!) */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, 0]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[6.6, 0.1, 7.6]} friction={0.14} restitution={0.48} />
        <mesh receiveShadow>
          <boxGeometry args={[13.2, 0.2, 15.2]} />
          <meshStandardMaterial color="#c98a4b" roughness={0.28} metalness={0.08} />
        </mesh>
      </RigidBody>

      {/* Decorative Carpet Rug under Coffee Table */}
      <RigidBody
        type="fixed"
        position={[0.6, 0.008, 1.0]}
        colliders={false}
        userData={{ surface: 'carpet', kind: 'floor' }}
      >
        <CuboidCollider args={[2.1, 0.01, 1.6]} friction={0.95} restitution={0.25} />
        <mesh receiveShadow>
          <boxGeometry args={[4.2, 0.016, 3.2]} />
          <meshStandardMaterial color="#f5d0fe" roughness={0.95} />
        </mesh>
      </RigidBody>

      {/* Tee Mat */}
      <mesh position={[-3.9, 0.012, 5.7]} receiveShadow>
        <boxGeometry args={[0.9, 0.02, 0.7]} />
        <meshStandardMaterial color="#16a34a" roughness={0.9} />
      </mesh>

      {/* Ceiling (3.3m) */}
      <RigidBody
        type="fixed"
        position={[0, 3.4, 0]}
        colliders={false}
        userData={{ surface: 'drywall', kind: 'ceiling' }}
      >
        <CuboidCollider args={[6.6, 0.1, 7.6]} restitution={0.5} />
        <mesh>
          <boxGeometry args={[13.2, 0.2, 15.2]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.15} />
        </mesh>
      </RigidBody>

      {/* Walls */}
      <DrywallWall position={[0, 1.65, -7.5]} size={[13.2, 3.3, 0.2]} color="#ecfeff" />
      <DrywallWall position={[0, 1.65, 7.5]} size={[13.2, 3.3, 0.2]} color="#f0fdfa" />
      <DrywallWall position={[-6.5, 1.65, 0]} size={[0.2, 3.3, 15.2]} color="#e0f2fe" />
      <DrywallWall position={[6.5, 1.65, 0]} size={[0.2, 3.3, 15.2]} color="#e0f2fe" />

      {/* Living Room Door */}
      <RoomDoor position={[-6.36, 0, 4.6]} rotation={[0, Math.PI / 2, 0]} />

      {/* Decorative Potted Corner Houseplant & Framed Wall Art */}
      <group position={[-5.45, 0, -6.4]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.24, 0.56, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.75} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i * Math.PI * 2) / 5;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.28, 0.82 + (i % 2) * 0.18, Math.sin(a) * 0.28]}
              rotation={[Math.sin(a) * 0.45, a, Math.cos(a) * 0.45]}
              castShadow
            >
              <dodecahedronGeometry args={[0.28]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#16a34a' : '#22c55e'} roughness={0.8} />
            </mesh>
          );
        })}
      </group>
      <group position={[-6.36, 1.85, 0.6]}>
        <mesh>
          <boxGeometry args={[0.06, 1.15, 1.75]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[0.035, 0, 0]}>
          <boxGeometry args={[0.015, 0.98, 1.56]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0.045, 0.16, -0.3]}>
          <boxGeometry args={[0.01, 0.36, 0.36]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      </group>

      {/* L-SHAPED COUCH BUNKER (Soft Bounce Absorption) */}
      <group position={[-1.4, 0, 1.4]}>
        {/* Main Couch Seat */}
        <RigidBody type="fixed" position={[0, 0.3, 1.4]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[2.1, 0.3, 0.58]} restitution={0.12} friction={1.3} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.6, 1.16]} />
            <meshStandardMaterial color="#0d9488" roughness={0.9} />
          </mesh>
        </RigidBody>
        {/* Main Couch Backrest */}
        <RigidBody type="fixed" position={[0, 0.72, 1.88]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[2.1, 0.35, 0.16]} restitution={0.14} friction={1.2} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.7, 0.32]} />
            <meshStandardMaterial color="#0f766e" roughness={0.9} />
          </mesh>
        </RigidBody>
        {/* Chaise L-Wing */}
        <RigidBody type="fixed" position={[-1.55, 0.3, -0.25]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[0.58, 0.3, 1.35]} restitution={0.12} friction={1.3} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.16, 0.6, 2.7]} />
            <meshStandardMaterial color="#0d9488" roughness={0.9} />
          </mesh>
        </RigidBody>
        {/* Accent Throw Pillows */}
        <mesh position={[-1.4, 0.75, 1.55]} rotation={[0.2, 0.3, 0.1]} castShadow>
          <boxGeometry args={[0.45, 0.42, 0.18]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.9} />
        </mesh>
        <mesh position={[1.4, 0.75, 1.55]} rotation={[0.2, -0.35, -0.1]} castShadow>
          <boxGeometry args={[0.45, 0.42, 0.18]} />
          <meshStandardMaterial color="#fb7185" roughness={0.9} />
        </mesh>
      </group>

      {/* COFFEE TABLE */}
      <RigidBody type="fixed" position={[0.7, 0.26, 0.55]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.52, 1.1]} />
          <meshStandardMaterial color="#78350f" roughness={0.5} />
        </mesh>
      </RigidBody>

      {/* ARMCHAIR shielding the Solo Cup */}
      <group position={[3.35, 0, -3.55]} rotation={[0, -0.55, 0]}>
        <RigidBody type="fixed" position={[0, 0.34, 0]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.68, 1.2]} />
            <meshStandardMaterial color="#f97316" roughness={0.88} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.78, -0.46]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.65, 0.28]} />
            <meshStandardMaterial color="#ea580c" roughness={0.88} />
          </mesh>
        </RigidBody>
      </group>

      {/* FIREPLACE & MANTEL (Right Wall) */}
      <group position={[5.95, 0, -0.6]}>
        <RigidBody type="fixed" position={[0, 0.75, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.95, 1.5, 2.7]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.85} />
          </mesh>
        </RigidBody>
        {/* Glowing Firebox */}
        <mesh position={[-0.45, 0.48, 0]}>
          <boxGeometry args={[0.14, 0.72, 1.3]} />
          <meshStandardMaterial color="#1e293b" emissive="#f97316" emissiveIntensity={0.65} />
        </mesh>
        {/* Wooden Mantel Shelf */}
        <RigidBody type="fixed" position={[-0.08, 1.56, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow>
            <boxGeometry args={[1.15, 0.14, 3.0]} />
            <meshStandardMaterial color="#713f12" roughness={0.55} />
          </mesh>
        </RigidBody>
      </group>

      {/* PATROLLING ROOMBA (Kinematic Robot Vacuum!) */}
      <RigidBody
        ref={roombaRbRef}
        type="kinematicPosition"
        position={[0.5, 0.075, -1.4]}
        colliders={false}
        userData={{ kind: 'roomba' }}
      >
        <CylinderCollider args={[0.075, 0.34]} restitution={1.05} />
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.12, 20]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.068, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.02, 14]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.1} />
        </mesh>
      </RigidBody>

      {/* CUP: SOLO CUP TAPED TO THE FLOOR BEHIND THE ARMCHAIR */}
      <group position={[4.35, 0, -5.4]}>
        {/* Red Solo Cup laid slightly tilted as a taped floor target */}
        <mesh position={[0, 0.11, 0]} rotation={[0.45, -0.5, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.13, 0.32, 16, 1, true]} />
          <meshStandardMaterial color="#ef4444" roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        {/* White cup lip */}
        <mesh position={[0, 0.23, 0.06]} rotation={[Math.PI / 2 + 0.45, 0, -0.5]}>
          <torusGeometry args={[0.19, 0.015, 8, 18]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Silver Duct Tape strips */}
        <mesh position={[0.16, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0.4]}>
          <planeGeometry args={[0.32, 0.08]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[-0.16, 0.014, 0]} rotation={[-Math.PI / 2, 0, -0.4]}>
          <planeGeometry args={[0.32, 0.08]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
        </mesh>

        <RigidBody type="fixed" position={[0, 0.14, 0]} colliders={false} userData={{ kind: 'cup' }}>
          <CylinderCollider args={[0.2, 0.32]} sensor />
        </RigidBody>
        <CupMarkerFlag position={[0, 0.12, 0]} ringRadius={0.34} />
      </group>

      {/* ================= BREAKABLES ================= */}

      {/* 1. MOM'S PORCELAIN VASE ($350) — High-Value Kill-Cam Target on Coffee Table */}
      <DestructibleProp
        id="h2-vase"
        name="Mom's Porcelain Vase"
        cost={350}
        noise={55}
        position={[0.7, 0.88, 0.55]}
        colliderHalfExtents={[0.24, 0.36, 0.24]}
        isHighValue={true}
        impactSpeedThreshold={2.0}
        soundType="ceramic"
        shardColors={['#ffffff', '#1d4ed8', '#60a5fa', '#e2e8f0']}
        shardCount={11}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.14, 0.2, 0.52, 14]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.14, 14]} />
          <meshStandardMaterial color="#2563eb" roughness={0.2} />
        </mesh>
        {/* Stylized Flowers */}
        <mesh position={[0.04, 0.36, 0]}>
          <dodecahedronGeometry args={[0.11]} />
          <meshStandardMaterial color="#f43f5e" />
        </mesh>
        <mesh position={[-0.07, 0.33, 0.05]}>
          <dodecahedronGeometry args={[0.09]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      </DestructibleProp>

      {/* 2. GLASS FISH TANK ($900) — High-Value Kill-Cam Target */}
      <RigidBody type="fixed" position={[-1.6, 0.42, -6.7]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.84, 0.85]} />
          <meshStandardMaterial color="#451a03" roughness={0.6} />
        </mesh>
      </RigidBody>
      <DestructibleProp
        id="h2-fish-tank"
        name="Glass Fish Tank"
        cost={900}
        noise={65}
        position={[-1.6, 1.32, -6.7]}
        colliderHalfExtents={[1.02, 0.48, 0.38]}
        isHighValue={true}
        impactSpeedThreshold={2.2}
        soundType="glass"
        shardColors={['#38bdf8', '#7dd3fc', '#e0f2fe', '#fb923c', '#22c55e']}
        shardCount={14}
      >
        {/* Water Volume */}
        <mesh>
          <boxGeometry args={[1.95, 0.86, 0.68]} />
          <meshStandardMaterial
            color="#06b6d4"
            emissive="#0891b2"
            emissiveIntensity={0.35}
            transparent
            opacity={0.72}
            roughness={0.1}
          />
        </mesh>
        {/* Top Rim */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[2.02, 0.06, 0.74]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Little Low-Poly Goldfish */}
        <group ref={fishGroupRef} position={[0, 0.05, 0]}>
          <mesh>
            <boxGeometry args={[0.2, 0.1, 0.07]} />
            <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={0.3} />
          </mesh>
        </group>
      </DestructibleProp>

      {/* 3. MANTEL PICTURE FRAMES ($150) */}
      <DestructibleProp
        id="h2-mantel-frames"
        name="Mantel Picture Frames"
        cost={150}
        noise={30}
        position={[5.72, 1.92, -0.6]}
        colliderHalfExtents={[0.16, 0.34, 0.92]}
        isHighValue={false}
        impactSpeedThreshold={2.0}
        soundType="glass"
        shardColors={['#f59e0b', '#e2e8f0', '#94a3b8', '#fde68a']}
        shardCount={9}
      >
        {[-0.55, 0, 0.55].map((zOff, i) => (
          <group key={i} position={[0, 0, zOff]}>
            <mesh castShadow>
              <boxGeometry args={[0.08, 0.54, 0.42]} />
              <meshStandardMaterial color="#d97706" metalness={0.4} roughness={0.4} />
            </mesh>
            <mesh position={[-0.045, 0, 0]}>
              <boxGeometry args={[0.015, 0.42, 0.32]} />
              <meshStandardMaterial color={i === 1 ? '#38bdf8' : '#fbcfe8'} />
            </mesh>
          </group>
        ))}
      </DestructibleProp>
    </group>
  );
};
