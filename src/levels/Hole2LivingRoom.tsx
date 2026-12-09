import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomCeiling, RoomDoor } from './SharedProps';
import { useGameStore } from '../game/useGameStore';
import {
  getBrickTexture,
  getCarpetTexture,
  getHardwoodTexture,
  getPosterTexture,
  getWallpaperTexture,
} from '../game/textures';

/**
 * Hole 2 — The Living Room (Par 4)
 * Glossy honey hardwood planks, sculpted tufted teal L-couch with armrests & wooden legs,
 * mid-century coffee table with LatheGeometry Porcelain Vase ($350),
 * illuminated Glass Fish Tank ($900) with kelp & 3 animated goldfish,
 * Brick Fireplace & Mantel with Picture Frames ($150), patrolling Roomba,
 * and ribbed Solo Cup taped to the floor behind the armchair.
 */
export const Hole2LivingRoom: React.FC = () => {
  const roombaRbRef = useRef<RapierRigidBody>(null);
  const fish1Ref = useRef<THREE.Group>(null);
  const fish2Ref = useRef<THREE.Group>(null);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const patrolTimeRef = useRef(0);

  const textures = useMemo(
    () => ({
      hardwood: getHardwoodTexture(6, 7),
      rug: getCarpetTexture(),
      wall: getWallpaperTexture('#eef6f8', '#e2eff3'),
      brick: getBrickTexture(),
      art: getPosterTexture(),
    }),
    []
  );

  // Sculpted ceramic Porcelain Vase silhouette via LatheGeometry
  const vaseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.14, 0.0),
      new THREE.Vector2(0.2, 0.16),
      new THREE.Vector2(0.22, 0.3),
      new THREE.Vector2(0.11, 0.44),
      new THREE.Vector2(0.14, 0.54),
      new THREE.Vector2(0.11, 0.54),
    ];
    return new THREE.LatheGeometry(pts, 20);
  }, []);

  useFrame((_, rawDelta) => {
    const timeScale = useGameStore.getState().timeScale;
    const dt = Math.min(rawDelta, 0.05) * timeScale;
    patrolTimeRef.current += dt;
    const t = patrolTimeRef.current;

    if (roombaRbRef.current) {
      const rx = Math.sin(t * 0.72) * 3.1 + 0.5;
      const rz = Math.cos(t * 0.55) * 2.4 - 1.4;
      roombaRbRef.current.setNextKinematicTranslation({ x: rx, y: 0.075, z: rz });
    }

    if (fish1Ref.current) {
      fish1Ref.current.position.x = Math.sin(t * 1.7) * 0.55;
      fish1Ref.current.position.y = 0.08 + Math.sin(t * 3.2) * 0.05;
      fish1Ref.current.rotation.y = Math.cos(t * 1.7) >= 0 ? 0 : Math.PI;
    }
    if (fish2Ref.current) {
      fish2Ref.current.position.x = Math.cos(t * 1.35 + 1.2) * 0.5;
      fish2Ref.current.position.y = -0.1 + Math.cos(t * 2.6) * 0.04;
      fish2Ref.current.rotation.y = -Math.sin(t * 1.35 + 1.2) >= 0 ? 0 : Math.PI;
    }
    if (fireLightRef.current) {
      fireLightRef.current.intensity = 1.15 + Math.sin(t * 14) * 0.2 + Math.cos(t * 23) * 0.12;
    }
  });

  return (
    <group>
      {/* FLOOR: Polished Honey Hardwood Planks (Fast Green!) */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, 0]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[6.6, 0.1, 7.6]} friction={0.14} restitution={0.48} />
        <mesh receiveShadow>
          <boxGeometry args={[13.2, 0.2, 15.2]} />
          <meshStandardMaterial map={textures.hardwood} roughness={0.28} metalness={0.07} />
        </mesh>
      </RigidBody>

      {/* Cozy Framed Area Rug under Coffee Table */}
      <RigidBody
        type="fixed"
        position={[0.6, 0.008, 1.0]}
        colliders={false}
        userData={{ surface: 'carpet', kind: 'floor' }}
      >
        <CuboidCollider args={[2.1, 0.01, 1.6]} friction={0.95} restitution={0.25} />
        <mesh receiveShadow>
          <boxGeometry args={[4.2, 0.016, 3.2]} />
          <meshStandardMaterial map={textures.rug} color="#fce7f3" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[1.15, 1.32, 32]} />
          <meshStandardMaterial color="#ec4899" roughness={0.92} />
        </mesh>
      </RigidBody>

      {/* Tee Mat */}
      <group position={[-3.9, 0.01, 4.95]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.04, 0.016, 0.82]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.006, 0]} receiveShadow>
          <boxGeometry args={[0.92, 0.014, 0.7]} />
          <meshStandardMaterial color="#16a34a" roughness={0.92} />
        </mesh>
      </group>

      {/* Bright Sunlit Ceiling (3.3m) */}
      <RoomCeiling position={[0, 3.4, 0]} size={[13.2, 0.2, 15.2]} />

      {/* Walls with Baseboards & Crown Molding */}
      <DrywallWall position={[0, 1.65, -7.5]} size={[13.2, 3.3, 0.2]} map={textures.wall} />
      <DrywallWall position={[0, 1.65, 7.5]} size={[13.2, 3.3, 0.2]} map={textures.wall} />
      <DrywallWall position={[-6.5, 1.65, 0]} size={[0.2, 3.3, 15.2]} map={textures.wall} />
      <DrywallWall position={[6.5, 1.65, 0]} size={[0.2, 3.3, 15.2]} map={textures.wall} />

      {/* Living Room Door */}
      <RoomDoor position={[-6.36, 0, 4.6]} rotation={[0, Math.PI / 2, 0]} />

      {/* Potted Monstera Plant & Framed Living Room Art */}
      <group position={[-5.45, 0, -6.4]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.24, 0.56, 16]} />
          <meshStandardMaterial color="#ea580c" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
          <meshStandardMaterial color="#451a03" roughness={0.95} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i * Math.PI * 2) / 6;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.28, 0.85 + (i % 2) * 0.22, Math.sin(a) * 0.28]}
              rotation={[Math.sin(a) * 0.45, a, Math.cos(a) * 0.45]}
              castShadow
            >
              <dodecahedronGeometry args={[0.26]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#15803d' : '#22c55e'} roughness={0.78} />
            </mesh>
          );
        })}
      </group>
      <group position={[-6.36, 1.85, 0.6]}>
        <mesh castShadow>
          <boxGeometry args={[0.06, 1.18, 1.78]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
        <mesh position={[0.036, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.6, 1.02]} />
          <meshStandardMaterial map={textures.art} roughness={0.35} />
        </mesh>
      </group>

      {/* SCULPTED TUFTED L-SHAPED SECTIONAL COUCH BUNKER */}
      <group position={[-1.4, 0, 1.4]}>
        {/* Main Couch Seat with 3 Distinct Cushions + Wooden Legs */}
        <RigidBody type="fixed" position={[0, 0.3, 1.4]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[2.1, 0.3, 0.58]} restitution={0.12} friction={1.3} />
          {/* Wooden Plinth Base */}
          <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.14, 1.14]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          {/* 3 Plush Seat Cushions */}
          {[-1.34, 0, 1.34].map((cx, i) => (
            <mesh key={i} position={[cx, 0.08, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.3, 0.32, 1.1]} />
              <meshStandardMaterial color="#0d9488" roughness={0.88} />
            </mesh>
          ))}
          {/* Right Armrest */}
          <mesh position={[2.02, 0.22, 0]} castShadow>
            <boxGeometry args={[0.26, 0.62, 1.18]} />
            <meshStandardMaterial color="#0f766e" roughness={0.88} />
          </mesh>
        </RigidBody>

        {/* Main Couch Backrest Cushions */}
        <RigidBody type="fixed" position={[0, 0.72, 1.88]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[2.1, 0.35, 0.16]} restitution={0.14} friction={1.2} />
          {[-1.34, 0, 1.34].map((cx, i) => (
            <mesh key={i} position={[cx, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.32, 0.68, 0.3]} />
              <meshStandardMaterial color="#0f766e" roughness={0.88} />
            </mesh>
          ))}
        </RigidBody>

        {/* Chaise L-Wing with Armrest */}
        <RigidBody type="fixed" position={[-1.55, 0.3, -0.25]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[0.58, 0.3, 1.35]} restitution={0.12} friction={1.3} />
          <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.14, 0.14, 2.66]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.14, 0.32, 2.68]} />
            <meshStandardMaterial color="#0d9488" roughness={0.88} />
          </mesh>
          <mesh position={[-0.56, 0.22, 0.2]} castShadow>
            <boxGeometry args={[0.24, 0.62, 2.25]} />
            <meshStandardMaterial color="#0f766e" roughness={0.88} />
          </mesh>
        </RigidBody>

        {/* Accent Throw Pillows */}
        <mesh position={[-1.35, 0.76, 1.54]} rotation={[0.22, 0.35, 0.12]} castShadow>
          <boxGeometry args={[0.44, 0.42, 0.18]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.9} />
        </mesh>
        <mesh position={[1.4, 0.76, 1.54]} rotation={[0.22, -0.35, -0.12]} castShadow>
          <boxGeometry args={[0.44, 0.42, 0.18]} />
          <meshStandardMaterial color="#fb7185" roughness={0.9} />
        </mesh>
      </group>

      {/* MID-CENTURY COFFEE TABLE WITH TAPERED LEGS & LOWER SHELF */}
      <RigidBody type="fixed" position={[0.7, 0.26, 0.55]} colliders={false} userData={{ surface: 'wood' }}>
        <CuboidCollider args={[0.95, 0.26, 0.55]} />
        {/* Tabletop */}
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.92, 0.075, 1.12]} />
          <meshStandardMaterial color="#92400e" roughness={0.38} />
        </mesh>
        {/* Lower Magazine Shelf */}
        <mesh position={[0, -0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.04, 0.88]} />
          <meshStandardMaterial color="#78350f" roughness={0.5} />
        </mesh>
        {/* 4 Tapered Legs */}
        {[
          [-0.84, -0.02, -0.44],
          [0.84, -0.02, -0.44],
          [-0.84, -0.02, 0.44],
          [0.84, -0.02, 0.44],
        ].map((lp, i) => (
          <mesh key={i} position={lp as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.036, 0.024, 0.48, 10]} />
            <meshStandardMaterial color="#451a03" roughness={0.55} />
          </mesh>
        ))}
      </RigidBody>

      {/* COZY MID-CENTURY ARMCHAIR SHIELDING THE SOLO CUP */}
      <group position={[3.35, 0, -3.55]} rotation={[0, -0.55, 0]}>
        <RigidBody type="fixed" position={[0, 0.34, 0]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.28, 0.42, 1.16]} />
            <meshStandardMaterial color="#f97316" roughness={0.86} />
          </mesh>
          {/* Armchair Armrests */}
          {[-0.64, 0.64].map((ax, i) => (
            <mesh key={i} position={[ax, 0.16, 0]} castShadow>
              <boxGeometry args={[0.2, 0.52, 1.16]} />
              <meshStandardMaterial color="#ea580c" roughness={0.86} />
            </mesh>
          ))}
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.78, -0.46]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.34, 0.66, 0.28]} />
            <meshStandardMaterial color="#ea580c" roughness={0.86} />
          </mesh>
        </RigidBody>
      </group>

      {/* BRICK FIREPLACE WITH CRACKLING EMBER LOGS & CARVED MANTEL */}
      <group position={[5.95, 0, -0.6]}>
        <RigidBody type="fixed" position={[0, 0.75, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.96, 1.5, 2.74]} />
            <meshStandardMaterial map={textures.brick} roughness={0.88} />
          </mesh>
        </RigidBody>
        {/* Dark Hearth Opening + Burning Logs */}
        <mesh position={[-0.45, 0.48, 0]}>
          <boxGeometry args={[0.14, 0.76, 1.38]} />
          <meshStandardMaterial color="#0f172a" roughness={0.95} />
        </mesh>
        <mesh position={[-0.48, 0.24, 0]} rotation={[0, 0.25, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 0.9, 8]} />
          <meshStandardMaterial color="#451a03" emissive="#ea580c" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[-0.48, 0.38, 0]}>
          <coneGeometry args={[0.24, 0.42, 7]} />
          <meshStandardMaterial color="#f97316" emissive="#fbbf24" emissiveIntensity={1.2} />
        </mesh>
        <pointLight ref={fireLightRef} position={[-0.85, 0.55, 0]} color="#fb923c" intensity={1.15} distance={6} />
        {/* Carved Wooden Mantel Shelf */}
        <RigidBody type="fixed" position={[-0.08, 1.56, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow>
            <boxGeometry args={[1.18, 0.14, 3.04]} />
            <meshStandardMaterial color="#713f12" roughness={0.48} />
          </mesh>
        </RigidBody>
      </group>

      {/* PATROLLING ROOMBA ROBOT VACUUM */}
      <RigidBody
        ref={roombaRbRef}
        type="kinematicPosition"
        position={[0.5, 0.075, -1.4]}
        colliders={false}
        userData={{ kind: 'roomba' }}
      >
        <CylinderCollider args={[0.075, 0.34]} restitution={1.05} />
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.35, 0.11, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.28} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.015, 22]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.08, 0.12, 20]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </RigidBody>

      {/* CUP: RIBBED RED SOLO CUP TAPED TO THE HARDWOOD FLOOR */}
      <group position={[4.35, 0, -5.4]}>
        <mesh position={[0, 0.11, 0]} rotation={[0.45, -0.5, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.13, 0.32, 20, 1, true]} />
          <meshStandardMaterial color="#dc2626" roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.23, 0.06]} rotation={[Math.PI / 2 + 0.45, 0, -0.5]}>
          <torusGeometry args={[0.19, 0.015, 8, 22]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.16, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0.4]}>
          <planeGeometry args={[0.34, 0.09]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[-0.16, 0.014, 0]} rotation={[-Math.PI / 2, 0, -0.4]}>
          <planeGeometry args={[0.34, 0.09]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
        </mesh>

        <RigidBody type="fixed" position={[0, 0.14, 0]} colliders={false} userData={{ kind: 'cup' }}>
          <CylinderCollider args={[0.2, 0.32]} sensor />
        </RigidBody>
        <CupMarkerFlag position={[0, 0.12, 0]} ringRadius={0.34} />
      </group>

      {/* ================= BREAKABLES ================= */}

      {/* 1. MOM'S SCULPTED PORCELAIN VASE ($350) */}
      <DestructibleProp
        id="h2-vase"
        name="Mom's Porcelain Vase"
        cost={350}
        noise={55}
        position={[0.7, 0.56, 0.55]}
        colliderHalfExtents={[0.24, 0.38, 0.24]}
        isHighValue={true}
        impactSpeedThreshold={2.0}
        soundType="ceramic"
        shardColors={['#ffffff', '#1d4ed8', '#60a5fa', '#e2e8f0']}
        shardCount={11}
      >
        <mesh geometry={vaseGeo} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.14} metalness={0.12} />
        </mesh>
        {/* Cobalt Blue Decorative Waist Band */}
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.222, 0.215, 0.09, 20]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.16} />
        </mesh>
        {/* Green Stems & Colorful Blossoms */}
        <mesh position={[0.04, 0.64, 0]} rotation={[0, 0, -0.2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
          <meshStandardMaterial color="#16a34a" />
        </mesh>
        <mesh position={[0.07, 0.74, 0]}>
          <dodecahedronGeometry args={[0.1]} />
          <meshStandardMaterial color="#f43f5e" />
        </mesh>
        <mesh position={[-0.08, 0.7, 0.05]}>
          <dodecahedronGeometry args={[0.09]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
        <mesh position={[0, 0.78, -0.05]}>
          <dodecahedronGeometry args={[0.08]} />
          <meshStandardMaterial color="#a855f7" />
        </mesh>
      </DestructibleProp>

      {/* 2. ILLUMINATED GLASS FISH TANK ($900) WITH KELP & ANIMATED FISH */}
      <RigidBody type="fixed" position={[-1.6, 0.42, -6.7]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.22, 0.84, 0.86]} />
          <meshStandardMaterial color="#451a03" roughness={0.5} />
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
        {/* Sandy Gravel Floor */}
        <mesh position={[0, -0.37, 0]}>
          <boxGeometry args={[1.9, 0.1, 0.64]} />
          <meshStandardMaterial color="#fde68a" roughness={0.95} />
        </mesh>
        {/* Sea Kelp Fronds */}
        {[-0.65, -0.2, 0.52].map((kx, i) => (
          <mesh key={i} position={[kx, -0.1, -0.12]}>
            <boxGeometry args={[0.08, 0.46, 0.04]} />
            <meshStandardMaterial color="#16a34a" roughness={0.7} />
          </mesh>
        ))}
        {/* Clear Glowing Water Volume */}
        <mesh>
          <boxGeometry args={[1.95, 0.86, 0.68]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.35}
            transparent
            opacity={0.52}
            roughness={0.06}
          />
        </mesh>
        {/* Sleek Aquarium Hood & LED Strip */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[2.04, 0.07, 0.75]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        {/* Animated Goldfish & Tang */}
        <group ref={fish1Ref} position={[0, 0.08, 0.05]}>
          <mesh>
            <boxGeometry args={[0.18, 0.09, 0.06]} />
            <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[-0.12, 0, 0]}>
            <boxGeometry args={[0.07, 0.11, 0.02]} />
            <meshStandardMaterial color="#fdba74" />
          </mesh>
        </group>
        <group ref={fish2Ref} position={[0, -0.1, -0.05]}>
          <mesh>
            <boxGeometry args={[0.16, 0.08, 0.05]} />
            <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.3} />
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
        {[-0.56, 0, 0.56].map((zOff, i) => (
          <group key={i} position={[0, 0, zOff]} rotation={[0, 0, -0.1]}>
            <mesh castShadow>
              <boxGeometry args={[0.06, 0.54, 0.42]} />
              <meshStandardMaterial color="#b45309" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[-0.036, 0, 0]}>
              <boxGeometry args={[0.015, 0.42, 0.32]} />
              <meshStandardMaterial color={i === 1 ? '#38bdf8' : i === 0 ? '#fbcfe8' : '#bbf7d0'} />
            </mesh>
          </group>
        ))}
      </DestructibleProp>
    </group>
  );
};
