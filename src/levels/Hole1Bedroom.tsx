import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomCeiling, RoomDoor } from './SharedProps';
import { SunbeamShaft } from '../game/SceneEnvironment';
import { DominoRow, PhysicsSportsBall, SodaCanPyramid } from '../game/PhysicsToy';
import { useGameStore } from '../game/useGameStore';
import {
  getBoardGameTexture,
  getCardboardTexture,
  getCarpetTexture,
  getDuvetTexture,
  getGamingScreenTexture,
  getHardwoodTexture,
  getPosterTexture,
  getTrampolineMatTexture,
  getTvScreenTexture,
  getWallpaperTexture,
  getWickerTexture,
  getWindowViewTexture,
  getWoodGrainRoughnessTexture,
} from '../game/textures';

/**
 * Hole 1 — The Bedroom (Par 3)
 * Packed 3-lane teenager bedroom diorama:
 * - Center Lane: Giant Textbook & Binder Jump Ramp -> Red Corduroy Beanbag Bunker -> Cardboard Fort Shortcut Tunnel & Domino Row
 * - Left Hardwood Lane: Soda Can Pyramid -> Bullseye Mini-Trampoline -> Skateboard Bank Kicker
 * - Goal Zone: Woven Laundry Hamper Cup beneath Wall-Mounted Mini Basketball Hoop Backboard + 65" 4K OLED TV ($1,400)
 * - Perimeter Set Dressing: RGB Gaming Battlestation, Sculpted Bunk Bed w/ Teddy & Ladder, Nightstand Clock, Electric Guitar & Amp, Ceiling Fan w/ Toy Biplane
 */
export const Hole1Bedroom: React.FC = () => {
  const fanRbRef = useRef<RapierRigidBody>(null);
  const fanAngleRef = useRef(0);
  const quatRef = useRef(new THREE.Quaternion());
  const yAxis = useRef(new THREE.Vector3(0, 1, 0));

  const textures = useMemo(
    () => ({
      carpet: getCarpetTexture(),
      hardwood: getHardwoodTexture(2, 6),
      woodRough: getWoodGrainRoughnessTexture(),
      wallAccent: getWallpaperTexture('#fde8c8', '#f8d8ae'),
      wallSide: getWallpaperTexture('#fef3db', '#f9e7c4'),
      tvScreen: getTvScreenTexture(),
      gamingScreen: getGamingScreenTexture(),
      windowView: getWindowViewTexture(),
      poster: getPosterTexture(),
      wicker: getWickerTexture(),
      duvetBlue: getDuvetTexture('#0ea5e9', '#38bdf8'),
      duvetYellow: getDuvetTexture('#f59e0b', '#fbbf24'),
      trampolineMat: getTrampolineMatTexture(),
      cardboard: getCardboardTexture(),
      textbookTop: getBoardGameTexture('GEOMETRY', '#1d4ed8', '#38bdf8'),
    }),
    []
  );

  useFrame((_, rawDelta) => {
    const timeScale = useGameStore.getState().timeScale;
    const dt = Math.min(rawDelta, 0.05) * timeScale;
    fanAngleRef.current += dt * 4.2;
    if (fanRbRef.current) {
      quatRef.current.setFromAxisAngle(yAxis.current, fanAngleRef.current);
      fanRbRef.current.setNextKinematicRotation({
        x: quatRef.current.x,
        y: quatRef.current.y,
        z: quatRef.current.z,
        w: quatRef.current.w,
      });
    }
  });

  return (
    <group>
      {/* FLOOR: Plush Woven Shag Carpet (High Damping Rough) */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, 0]}
        colliders={false}
        userData={{ surface: 'carpet', kind: 'floor' }}
      >
        <CuboidCollider args={[5.6, 0.1, 6.6]} friction={1.1} restitution={0.28} />
        <mesh receiveShadow>
          <boxGeometry args={[11.2, 0.2, 13.2]} />
          <meshStandardMaterial map={textures.carpet} roughness={0.96} />
        </mesh>
      </RigidBody>

      {/* Polished Hardwood Plank Runway Strip along left bank lane */}
      <RigidBody
        type="fixed"
        position={[-3.6, 0.008, -0.4]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[1.35, 0.01, 5.2]} friction={0.18} restitution={0.45} />
        <mesh receiveShadow>
          <boxGeometry args={[2.7, 0.016, 10.4]} />
          <meshStandardMaterial
            map={textures.hardwood}
            roughnessMap={textures.woodRough}
            roughness={0.32}
            metalness={0.08}
          />
        </mesh>
      </RigidBody>

      {/* Crisp Practice Putting Tee Mat */}
      <group position={[0.2, 0.01, 3.85]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.06, 0.016, 0.84]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.006, 0]} receiveShadow>
          <boxGeometry args={[0.94, 0.014, 0.72]} />
          <meshStandardMaterial color="#16a34a" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.015, -0.12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.42, 0.022]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* 8-FOOT SUNLIT PLASTER CEILING */}
      <RoomCeiling position={[0, 2.7, 0]} size={[11.2, 0.2, 13.2]} />

      {/* Glowing Cyan/Violet RGB LED Crown Molding Strip above Gaming Wall */}
      <mesh position={[5.35, 2.52, -2.0]}>
        <boxGeometry args={[0.04, 0.04, 8.5]} />
        <meshStandardMaterial color="#22d3ee" emissive="#a855f7" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 2.52, -6.35]}>
        <boxGeometry args={[10.6, 0.04, 0.04]} />
        <meshStandardMaterial color="#38bdf8" emissive="#06b6d4" emissiveIntensity={1.5} />
      </mesh>

      {/* ARCHITECTURAL WALLS WITH STRIPED WALLPAPER, BASEBOARDS & CROWN MOLDING */}
      <DrywallWall position={[0, 1.3, -6.5]} size={[11.2, 2.6, 0.2]} map={textures.wallAccent} />
      <DrywallWall position={[0, 1.3, 6.5]} size={[11.2, 2.6, 0.2]} map={textures.wallSide} />
      <DrywallWall position={[-5.5, 1.3, 0]} size={[0.2, 2.6, 13.2]} map={textures.wallSide} />
      <DrywallWall position={[5.5, 1.3, 0]} size={[0.2, 2.6, 13.2]} map={textures.wallSide} />

      {/* Bedroom Door (rattles violently during Mom Panic!) */}
      <RoomDoor position={[-5.36, 0, 3.6]} rotation={[0, Math.PI / 2, 0]} />

      {/* Volumetric Sunbeam + Drifting Dust Motes streaming from the Window */}
      <SunbeamShaft
        position={[-4.25, 1.72, -1.7]}
        rotation={[0, 0, -0.68]}
        width={2.1}
        height={1.4}
        length={3.6}
        opacity={0.22}
      />

      {/* SPINNING CEILING FAN (Active Rotating Physics Collider + Toy Biplane Charm!) */}
      <RigidBody
        ref={fanRbRef}
        type="kinematicPosition"
        position={[0, 2.34, 0.5]}
        colliders={false}
        userData={{ kind: 'fan' }}
      >
        <CuboidCollider args={[1.35, 0.04, 0.14]} restitution={1.1} />
        <CuboidCollider args={[0.14, 0.04, 1.35]} restitution={1.1} />
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.16, 0.12, 0.08, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.28, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.22, 0.24, 0.13, 18]} />
          <meshStandardMaterial color="#b45309" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.11, 0]}>
          <sphereGeometry args={[0.145, 16, 14]} />
          <meshStandardMaterial color="#fefce8" emissive="#fef08a" emissiveIntensity={1.2} roughness={0.2} />
        </mesh>
        {[0, 1, 2, 3].map((idx) => {
          const a = (idx * Math.PI) / 2;
          return (
            <group key={idx} rotation={[0, a, 0]}>
              <mesh position={[0.28, 0, 0]}>
                <boxGeometry args={[0.18, 0.04, 0.12]} />
                <meshStandardMaterial color="#d97706" metalness={0.75} roughness={0.25} />
              </mesh>
              <mesh position={[0.78, 0, 0]} rotation={[0.08, 0, 0]} castShadow>
                <boxGeometry args={[1.15, 0.028, 0.24]} />
                <meshStandardMaterial color="#78350f" roughness={0.5} />
              </mesh>
            </group>
          );
        })}
        {/* Cute Hanging Red Toy Biplane on Blade 0 */}
        <group position={[1.15, -0.22, 0]}>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.22, 6]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.18, 0.05, 0.06]} />
            <meshStandardMaterial color="#ef4444" roughness={0.35} />
          </mesh>
          <mesh position={[0.02, 0.02, 0]}>
            <boxGeometry args={[0.06, 0.015, 0.22]} />
            <meshStandardMaterial color="#facc15" roughness={0.35} />
          </mesh>
        </group>
      </RigidBody>

      {/* ================= CENTER & LEFT GOLF OBSTACLE LANES ================= */}

      {/* 1. GIANT STACKED TEXTBOOK & BINDER JUMP RAMP (Right in front of tee!) */}
      <group position={[0.25, 0, 1.45]}>
        {/* Supporting Book Stack */}
        <RigidBody type="fixed" position={[0, 0.065, -0.45]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[1.22, 0.13, 0.56]} radius={0.02} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#ef4444" roughness={0.55} />
          </RoundedBox>
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.175, -0.48]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[1.1, 0.09, 0.48]} radius={0.02} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#facc15" roughness={0.55} />
          </RoundedBox>
        </RigidBody>
        {/* Angled Hardcover Textbook Ramp (front lip flush at y=0) */}
        <RigidBody
          type="fixed"
          position={[0, 0.125, 0.06]}
          rotation={[0.24, 0, 0]}
          colliders="cuboid"
          userData={{ surface: 'wood' }}
        >
          <RoundedBox args={[1.18, 0.06, 1.08]} radius={0.015} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial map={textures.textbookTop} roughness={0.4} />
          </RoundedBox>
        </RigidBody>
      </group>

      {/* 2. PLUSH RED CORDUROY BEANBAG BUNKER (Soft Cushion Trap behind Jump Ramp) */}
      <RigidBody
        type="fixed"
        position={[0.78, 0.22, -0.58]}
        colliders={false}
        userData={{ surface: 'couch' }}
      >
        <CylinderCollider args={[0.24, 0.58]} restitution={0.1} friction={1.35} />
        <mesh scale={[1.15, 0.62, 1.15]} castShadow receiveShadow>
          <sphereGeometry args={[0.56, 18, 14]} />
          <meshStandardMaterial color="#e11d48" roughness={0.92} />
        </mesh>
        <mesh position={[0.1, 0.24, -0.18]} scale={[0.9, 0.72, 0.72]} castShadow>
          <sphereGeometry args={[0.38, 16, 12]} />
          <meshStandardMaterial color="#be123c" roughness={0.92} />
        </mesh>
      </RigidBody>

      {/* 3. CARDBOARD FORT SHORTCUT TUNNEL (Shoot straight through toward Hamper or bank off sides!) */}
      <group position={[-1.45, 0, -1.65]}>
        {/* Left Tunnel Wall */}
        <RigidBody type="fixed" position={[-0.48, 0.34, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.09, 0.68, 1.5]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        {/* Right Tunnel Wall */}
        <RigidBody type="fixed" position={[0.48, 0.34, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.09, 0.68, 1.5]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        {/* Fort Roof Bridge */}
        <RigidBody type="fixed" position={[0, 0.68, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.08, 0.08, 1.54]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        {/* Cute "NO PARENTS ALLOWED" Pennant Sign on Top */}
        <mesh position={[0.35, 0.94, 0.55]} rotation={[0, 0.25, 0]}>
          <boxGeometry args={[0.52, 0.24, 0.04]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
        <mesh position={[0.15, 0.82, 0.55]}>
          <cylinderGeometry args={[0.015, 0.015, 0.28, 6]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      </group>

      {/* 4. ANGLED SKATEBOARD BANK KICKER on Left Hardwood Runway */}
      <group position={[-3.55, 0, -2.5]} rotation={[0, -0.44, 0]}>
        <RigidBody type="fixed" position={[0, 0.14, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[0.26, 0.28, 1.25]} radius={0.04} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[0.24, 0.02, 1.15]} />
            <meshStandardMaterial color="#0f172a" roughness={0.95} />
          </mesh>
          {/* Neon Orange Skateboard Wheels */}
          {[-0.42, 0.42].map((wz, i) => (
            <group key={i} position={[0, -0.08, wz]}>
              <mesh position={[-0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.05, 0.05, 0.04, 10]} />
                <meshStandardMaterial color="#fb923c" roughness={0.4} />
              </mesh>
              <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.05, 0.05, 0.04, 10]} />
                <meshStandardMaterial color="#fb923c" roughness={0.4} />
              </mesh>
            </group>
          ))}
        </RigidBody>
      </group>

      {/* 5. MINI-TRAMPOLINE CHAOS BOOSTER */}
      <RigidBody
        type="fixed"
        position={[-2.65, 0.16, 0.65]}
        colliders={false}
        userData={{ surface: 'trampoline', kind: 'booster' }}
      >
        <CylinderCollider args={[0.14, 0.86]} restitution={1.45} friction={0.1} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i * Math.PI * 2) / 6;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.78, -0.07, Math.sin(a) * 0.78]} castShadow>
              <cylinderGeometry args={[0.025, 0.028, 0.18, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.82, 0.11, 14, 28]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[0.74, 0.74, 0.04, 28]} />
          <meshStandardMaterial map={textures.trampolineMat} roughness={0.55} />
        </mesh>
      </RigidBody>

      {/* 6. INTERACTIVE DYNAMIC PHYSICS TOYS (Soda Pyramid, Dominoes, Sports Balls!) */}
      <SodaCanPyramid position={[-3.35, 0.02, 2.0]} rotation={[0, 0.25, 0]} />
      <DominoRow position={[-0.65, 0, 0.8]} rotation={[0, 0.08, 0]} count={7} spacing={0.26} />
      <PhysicsSportsBall position={[1.55, 0.16, 2.5]} variant="basketball" />
      <PhysicsSportsBall position={[-0.75, 0.14, -3.1]} variant="soccer" />

      {/* ================= SCULPTED BUNK BED & PERIMETER SET DRESSING ================= */}
      <group position={[2.35, 0, 0.4]}>
        {/* Lower Bed Frame & Rounded Mattress */}
        <RigidBody type="fixed" position={[0, 0.38, 0]} colliders={false} userData={{ surface: 'bed' }}>
          <CuboidCollider args={[1.05, 0.2, 1.5]} restitution={0.14} friction={1.2} />
          <mesh position={[0, -0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.16, 0.16, 3.06]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          <RoundedBox position={[0, 0.04, 0]} args={[2.02, 0.24, 2.92]} radius={0.05} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </RoundedBox>
          <RoundedBox position={[0, 0.07, 0.34]} args={[2.06, 0.24, 2.24]} radius={0.05} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial map={textures.duvetBlue} roughness={0.88} />
          </RoundedBox>
          <RoundedBox position={[0, 0.19, -0.68]} args={[2.07, 0.07, 0.26]} radius={0.025} smoothness={2} castShadow>
            <meshStandardMaterial color="#e0f2fe" roughness={0.9} />
          </RoundedBox>
          {[-0.46, 0.46].map((px, i) => (
            <RoundedBox
              key={i}
              position={[px, 0.24, -1.12]}
              rotation={[0.16, 0, 0]}
              args={[0.78, 0.15, 0.44]}
              radius={0.05}
              smoothness={2}
              castShadow
            >
              <meshStandardMaterial color="#ffffff" roughness={0.92} />
            </RoundedBox>
          ))}
        </RigidBody>

        {/* Under-Bed Plastic Storage Tote & Scattered Red Sneakers */}
        <mesh position={[-0.78, 0.1, 0.85]} castShadow>
          <boxGeometry args={[0.45, 0.18, 0.72]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.4} />
        </mesh>
        <mesh position={[-1.25, 0.05, 0.2]} rotation={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.24, 0.1, 0.12]} />
          <meshStandardMaterial color="#ef4444" roughness={0.6} />
        </mesh>
        <mesh position={[-1.22, 0.05, 0.42]} rotation={[0, -0.25, 0]} castShadow>
          <boxGeometry args={[0.24, 0.1, 0.12]} />
          <meshStandardMaterial color="#ef4444" roughness={0.6} />
        </mesh>

        {/* Upper Bunk Frame, Guardrails & Plush Teddy Bear */}
        <RigidBody type="fixed" position={[0, 1.48, 0]} colliders={false} userData={{ surface: 'bed' }}>
          <CuboidCollider args={[1.05, 0.18, 1.5]} restitution={0.14} friction={1.2} />
          <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.16, 0.16, 3.06]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          <RoundedBox position={[0, 0.04, 0]} args={[2.02, 0.22, 2.92]} radius={0.05} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#fffbeb" roughness={0.9} />
          </RoundedBox>
          <RoundedBox position={[0, 0.06, 0.28]} args={[2.06, 0.22, 2.34]} radius={0.05} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial map={textures.duvetYellow} roughness={0.88} />
          </RoundedBox>
          <mesh position={[-1.06, 0.26, -0.25]} castShadow>
            <boxGeometry args={[0.06, 0.08, 2.15]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          <mesh position={[-1.06, 0.42, -0.25]} castShadow>
            <boxGeometry args={[0.06, 0.08, 2.15]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          <mesh position={[1.06, 0.34, 0]} castShadow>
            <boxGeometry args={[0.06, 0.26, 2.96]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          <RoundedBox position={[0, 0.21, -1.1]} rotation={[0.14, 0, 0]} args={[1.1, 0.14, 0.42]} radius={0.04} smoothness={2} castShadow>
            <meshStandardMaterial color="#ffffff" roughness={0.92} />
          </RoundedBox>
          {/* Cute Plush Teddy Bear sitting on Top Bunk */}
          <group position={[-0.45, 0.32, -0.82]} rotation={[0, -0.4, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.14, 12, 12]} />
              <meshStandardMaterial color="#a16207" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.18, 0]} castShadow>
              <sphereGeometry args={[0.105, 12, 12]} />
              <meshStandardMaterial color="#a16207" roughness={0.9} />
            </mesh>
            <mesh position={[-0.08, 0.27, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color="#a16207" roughness={0.9} />
            </mesh>
            <mesh position={[0.08, 0.27, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color="#a16207" roughness={0.9} />
            </mesh>
          </group>
        </RigidBody>

        {/* Rounded Wooden Corner Posts + Finial Caps */}
        {[
          [-1.04, 0.96, -1.48],
          [1.04, 0.96, -1.48],
          [-1.04, 0.96, 1.48],
          [1.04, 0.96, 1.48],
        ].map((p, i) => (
          <RigidBody
            key={i}
            type="fixed"
            position={p as [number, number, number]}
            colliders="cuboid"
            userData={{ surface: 'wood' }}
          >
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.065, 0.065, 1.92, 12]} />
              <meshStandardMaterial color="#78350f" roughness={0.55} />
            </mesh>
            <mesh position={[0, 1.0, 0]} castShadow>
              <sphereGeometry args={[0.082, 12, 12]} />
              <meshStandardMaterial color="#92400e" roughness={0.48} />
            </mesh>
          </RigidBody>
        ))}

        {/* Wooden Climbing Ladder */}
        <group position={[-1.12, 0.92, 1.08]}>
          <mesh position={[0, 0, -0.24]} castShadow>
            <boxGeometry args={[0.055, 1.82, 0.055]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.24]} castShadow>
            <boxGeometry args={[0.055, 1.82, 0.055]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          {[-0.65, -0.25, 0.15, 0.55].map((ry, i) => (
            <mesh key={i} position={[0, ry, 0]} castShadow>
              <boxGeometry args={[0.045, 0.05, 0.48]} />
              <meshStandardMaterial color="#b45309" roughness={0.55} />
            </mesh>
          ))}
        </group>
      </group>

      {/* BEDSIDE NIGHTSTAND WITH DIGITAL ALARM CLOCK */}
      <group position={[4.75, 0, 0.55]}>
        <RigidBody type="fixed" position={[0, 0.28, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[0.62, 0.56, 0.62]} radius={0.03} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#92400e" roughness={0.52} />
          </RoundedBox>
        </RigidBody>
        <mesh position={[-0.1, 0.62, 0]} castShadow>
          <boxGeometry args={[0.16, 0.11, 0.22]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[-0.185, 0.62, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.16, 0.07]} />
          <meshBasicMaterial color="#4ade80" />
        </mesh>
      </group>

      {/* RGB GAMING BATTLESTATION DESK + DUAL MONITORS + TOWER PC + RACING CHAIR */}
      <group position={[4.55, 0, -2.35]}>
        <RigidBody type="fixed" position={[0, 0.44, 0]} colliders={false} userData={{ surface: 'wood' }}>
          <CuboidCollider args={[0.65, 0.44, 1.15]} />
          <RoundedBox position={[0, 0.4, 0]} args={[1.32, 0.08, 2.3]} radius={0.02} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#1e293b" roughness={0.38} />
          </RoundedBox>
          <mesh position={[0, -0.04, -0.78]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.8, 0.66]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          {[-0.5, 0.5].map((lx, i) => (
            <mesh key={i} position={[lx, -0.04, 1.0]} castShadow>
              <boxGeometry args={[0.07, 0.8, 0.07]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
          {/* Dual Angled Gaming Monitors */}
          <group position={[0.24, 0.78, -0.05]} rotation={[0, -0.15, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.05, 0.52, 0.88]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} />
            </mesh>
            <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.82, 0.46]} />
              <meshStandardMaterial
                map={textures.gamingScreen}
                emissiveMap={textures.gamingScreen}
                emissive="#ffffff"
                emissiveIntensity={0.7}
              />
            </mesh>
          </group>
          <group position={[0.16, 0.76, 0.72]} rotation={[0, 0.35, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.05, 0.44, 0.64]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} />
            </mesh>
            <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.58, 0.38]} />
              <meshStandardMaterial
                map={textures.gamingScreen}
                emissive="#38bdf8"
                emissiveIntensity={0.55}
              />
            </mesh>
          </group>
          {/* Neon Mousepad & RGB Keyboard */}
          <mesh position={[-0.18, 0.445, 0.15]}>
            <boxGeometry args={[0.48, 0.01, 0.92]} />
            <meshStandardMaterial color="#0f172a" emissive="#a855f7" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[-0.18, 0.46, 0.08]}>
            <boxGeometry args={[0.16, 0.02, 0.44]} />
            <meshStandardMaterial color="#1e293b" emissive="#22d3ee" emissiveIntensity={0.8} />
          </mesh>
          {/* Glass-Sided RGB Gaming PC Tower */}
          <group position={[0.18, 0.68, -0.82]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.48, 0.24]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[-0.215, 0.06, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <ringGeometry args={[0.04, 0.075, 14]} />
              <meshBasicMaterial color="#a855f7" />
            </mesh>
            <mesh position={[-0.215, -0.09, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <ringGeometry args={[0.04, 0.075, 14]} />
              <meshBasicMaterial color="#22d3ee" />
            </mesh>
          </group>
        </RigidBody>

        {/* Sculpted Gaming Chair */}
        <RigidBody type="fixed" position={[-0.95, 0.35, 0.05]} rotation={[0, 0.35, 0]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <RoundedBox position={[0, 0.08, 0]} args={[0.56, 0.1, 0.54]} radius={0.03} smoothness={2} castShadow>
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </RoundedBox>
          <RoundedBox position={[-0.25, 0.44, 0]} args={[0.1, 0.72, 0.5]} radius={0.03} smoothness={2} castShadow>
            <meshStandardMaterial color="#e11d48" roughness={0.65} />
          </RoundedBox>
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.38, 10]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.04, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
        </RigidBody>
      </group>

      {/* Wall Hex Acoustic Panels above Desk */}
      {[
        [5.35, 1.8, -2.5],
        [5.35, 1.98, -2.18],
        [5.35, 1.62, -2.18],
        [5.35, 1.8, -1.86],
      ].map((hp, i) => (
        <mesh key={i} position={hp as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.05, 6]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#312e81' : '#0891b2'} roughness={0.8} />
        </mesh>
      ))}

      {/* ELECTRIC GUITAR ON STAND + MINI AMP + OPEN BACKPACK */}
      <group position={[-4.85, 0, -5.2]} rotation={[0, 0.65, 0]}>
        {/* Mini Practice Amp */}
        <RigidBody type="fixed" position={[0.45, 0.22, -0.1]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[0.44, 0.44, 0.32]} radius={0.02} smoothness={2} castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, 0.04, 0.165]}>
            <planeGeometry args={[0.34, 0.28]} />
            <meshStandardMaterial color="#334155" roughness={0.9} />
          </mesh>
        </RigidBody>
        {/* Electric Guitar */}
        <mesh position={[0, 0.45, 0]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.32, 0.44, 0.06]} />
          <meshStandardMaterial color="#e11d48" roughness={0.22} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.88, -0.08]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.06, 0.54, 0.04]} />
          <meshStandardMaterial color="#d97706" roughness={0.45} />
        </mesh>
      </group>

      {/* Open School Backpack near south-east corner */}
      <group position={[3.65, 0.22, 3.6]} rotation={[0, -0.5, 0]}>
        <RoundedBox args={[0.38, 0.44, 0.26]} radius={0.06} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#2563eb" roughness={0.82} />
        </RoundedBox>
        <RoundedBox position={[0, -0.06, 0.14]} args={[0.28, 0.24, 0.08]} radius={0.03} smoothness={2} castShadow>
          <meshStandardMaterial color="#facc15" roughness={0.82} />
        </RoundedBox>
      </group>

      {/* MEDIA CONSOLE UNDER 65" OLED TV */}
      <group position={[0.35, 0, -6.1]}>
        <RoundedBox position={[0, 0.2, 0]} args={[2.55, 0.36, 0.46]} radius={0.02} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#451a03" roughness={0.45} />
        </RoundedBox>
        {[-0.8, 0, 0.8].map((cx, i) => (
          <mesh key={i} position={[cx, 0.2, 0.235]}>
            <boxGeometry args={[0.72, 0.28, 0.02]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
        ))}
        <mesh position={[-0.5, 0.42, 0]} castShadow>
          <boxGeometry args={[0.42, 0.09, 0.26]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.28} />
        </mesh>
        <mesh position={[-0.5, 0.42, 0.135]}>
          <boxGeometry args={[0.26, 0.015, 0.01]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        {[-1.08, 1.08].map((sx, i) => (
          <mesh key={i} position={[sx, 0.48, 0]} castShadow>
            <boxGeometry args={[0.22, 0.24, 0.2]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* FLOATING WALL BOOKSHELF WITH COLORFUL BOOKS */}
      <group position={[5.24, 1.85, 2.8]}>
        <mesh castShadow>
          <boxGeometry args={[0.26, 0.06, 1.44]} />
          <meshStandardMaterial color="#92400e" roughness={0.55} />
        </mesh>
        {[
          { z: -0.46, h: 0.28, c: '#ef4444' },
          { z: -0.3, h: 0.33, c: '#38bdf8' },
          { z: -0.14, h: 0.25, c: '#facc15' },
          { z: 0.04, h: 0.31, c: '#22c55e' },
          { z: 0.22, h: 0.27, c: '#a855f7' },
          { z: 0.4, h: 0.29, c: '#fb923c' },
        ].map((b, i) => (
          <mesh key={i} position={[0, b.h / 2 + 0.03, b.z]} castShadow>
            <boxGeometry args={[0.18, b.h, 0.11]} />
            <meshStandardMaterial color={b.c} roughness={0.65} />
          </mesh>
        ))}
      </group>

      {/* WALL-MOUNTED MINI BASKETBALL HOOP & BACKBOARD BEHIND LAUNDRY HAMPER! */}
      <group position={[-1.8, 1.42, -6.34]}>
        <RigidBody type="fixed" colliders="cuboid" userData={{ surface: 'wood' }}>
          {/* Transparent Polycarbonate Backboard */}
          <mesh castShadow>
            <boxGeometry args={[1.05, 0.72, 0.04]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.48} roughness={0.12} />
          </mesh>
          {/* Red Shooter Square */}
          <mesh position={[0, -0.08, 0.024]}>
            <boxGeometry args={[0.38, 0.28, 0.01]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
          {/* Orange Rim */}
          <mesh position={[0, -0.24, 0.24]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.19, 0.022, 10, 22]} />
            <meshStandardMaterial color="#f97316" metalness={0.5} roughness={0.3} />
          </mesh>
        </RigidBody>
      </group>

      {/* CUP: WOVEN LAUNDRY HAMPER WITH OVERFLOWING CLOTHES & ENTRY RAMP */}
      <group position={[-1.8, 0, -4.5]}>
        <RigidBody type="fixed" position={[0, 0.08, 0.52]} rotation={[0.3, 0, 0]} colliders="cuboid" userData={{ surface: 'carpet' }}>
          <RoundedBox args={[0.74, 0.07, 0.65]} radius={0.02} smoothness={2} receiveShadow castShadow>
            <meshStandardMaterial color="#e2e8f0" roughness={0.92} />
          </RoundedBox>
        </RigidBody>

        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.43, 0.34, 0.48, 22, 1, true]} />
          <meshStandardMaterial map={textures.wicker} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.06, 20]} />
          <meshStandardMaterial color="#4c1d95" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.43, 0.036, 12, 26]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        <mesh position={[0.22, 0.46, -0.26]} rotation={[0.4, 0.3, 0.5]} castShadow>
          <boxGeometry args={[0.22, 0.14, 0.16]} />
          <meshStandardMaterial color="#fb7185" roughness={0.9} />
        </mesh>
        <mesh position={[-0.24, 0.45, -0.24]} rotation={[-0.3, 0.4, -0.4]} castShadow>
          <boxGeometry args={[0.2, 0.12, 0.18]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.9} />
        </mesh>

        <RigidBody type="fixed" position={[0, 0.28, 0]} colliders={false} userData={{ kind: 'cup' }}>
          <CylinderCollider args={[0.32, 0.39]} sensor />
        </RigidBody>

        <CupMarkerFlag position={[0, 0.48, 0]} ringRadius={0.45} />
      </group>

      {/* ================= BREAKABLES ================= */}

      {/* 1. WALL-MOUNTED 65" OLED TV ($1,400) — LIVE 4K GOLF BROADCAST SCREEN! */}
      <DestructibleProp
        id="h1-oled-tv"
        name='65" OLED TV'
        cost={1400}
        noise={65}
        position={[0.35, 1.06, -6.28]}
        colliderHalfExtents={[1.22, 0.68, 0.14]}
        isHighValue={true}
        impactSpeedThreshold={2.2}
        soundType="tv"
        shardColors={['#0f172a', '#38bdf8', '#22c55e', '#facc15', '#e2e8f0']}
        shardCount={14}
      >
        <mesh castShadow>
          <boxGeometry args={[2.38, 1.34, 0.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.22} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[2.26, 1.24]} />
          <meshStandardMaterial
            map={textures.tvScreen}
            emissiveMap={textures.tvScreen}
            emissive="#ffffff"
            emissiveIntensity={0.48}
            roughness={0.12}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[1.08, -0.63, 0.048]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </DestructibleProp>

      {/* 2. BEDROOM GLASS WINDOW ($650) WITH CURTAINS, ROD & SUNNY BACKYARD VIEW! */}
      <group position={[-5.32, 1.42, -1.7]}>
        <mesh position={[0.14, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 2.75, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
        {[-1.22, 1.22].map((cz, i) => (
          <mesh key={i} position={[0.14, -0.02, cz]} castShadow>
            <boxGeometry args={[0.14, 1.88, 0.34]} />
            <meshStandardMaterial color="#fb7185" roughness={0.88} />
          </mesh>
        ))}
        <mesh position={[0.09, -0.82, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.07, 2.46]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
      </group>

      <DestructibleProp
        id="h1-window"
        name="Bedroom Window"
        cost={650}
        noise={65}
        position={[-5.32, 1.42, -1.7]}
        colliderHalfExtents={[0.14, 0.78, 1.15]}
        isHighValue={true}
        impactSpeedThreshold={2.4}
        soundType="glass"
        shardColors={['#bae6fd', '#e0f2fe', '#7dd3fc', '#ffffff']}
        shardCount={12}
      >
        <mesh>
          <boxGeometry args={[0.1, 1.56, 2.24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
        <mesh position={[0.056, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.02, 1.36]} />
          <meshStandardMaterial
            map={textures.windowView}
            emissiveMap={textures.windowView}
            emissive="#ffffff"
            emissiveIntensity={0.38}
            roughness={0.08}
          />
        </mesh>
        <mesh position={[0.07, 0, 0]}>
          <boxGeometry args={[0.035, 1.4, 0.055]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
        <mesh position={[0.07, 0, 0]}>
          <boxGeometry args={[0.035, 0.055, 2.06]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
      </DestructibleProp>

      {/* 3. ARCHITECT DESK LAMP ($120) */}
      <DestructibleProp
        id="h1-desk-lamp"
        name="Desk Lamp"
        cost={120}
        noise={30}
        position={[4.2, 1.22, -2.25]}
        colliderHalfExtents={[0.28, 0.34, 0.28]}
        isHighValue={false}
        impactSpeedThreshold={2.0}
        soundType="metal"
        shardColors={['#fbbf24', '#f8fafc', '#f59e0b', '#334155']}
        shardCount={8}
      >
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.18, 0.055, 16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0.06, -0.08, 0]} rotation={[0, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.38, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[-0.02, 0.14, 0]} rotation={[0, 0, 0.45]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.28, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[-0.12, 0.2, 0]} rotation={[0, 0, 0.32]} castShadow>
          <coneGeometry args={[0.2, 0.24, 16]} />
          <meshStandardMaterial color="#f59e0b" emissive="#fbbf24" emissiveIntensity={0.6} roughness={0.35} />
        </mesh>
      </DestructibleProp>

      {/* 4. FRAMED RETRO "SEND IT!" POSTER ($45) */}
      <DestructibleProp
        id="h1-poster"
        name="Framed Poster"
        cost={45}
        noise={30}
        position={[5.32, 1.48, 1.7]}
        colliderHalfExtents={[0.1, 0.65, 0.52]}
        isHighValue={false}
        impactSpeedThreshold={2.2}
        soundType="wood"
        shardColors={['#ec4899', '#8b5cf6', '#facc15', '#1e293b']}
        shardCount={7}
      >
        <mesh castShadow>
          <boxGeometry args={[0.07, 1.26, 0.98]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
        <mesh position={[-0.042, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.84, 1.1]} />
          <meshStandardMaterial map={textures.poster} roughness={0.35} />
        </mesh>
      </DestructibleProp>
    </group>
  );
};
