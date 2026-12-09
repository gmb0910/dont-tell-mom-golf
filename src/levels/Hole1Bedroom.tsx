import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomCeiling, RoomDoor } from './SharedProps';
import { FloorSunPool, SunbeamShaft } from '../game/SceneEnvironment';
import { DominoRow, PhysicsSportsBall, SodaCanPyramid } from '../game/PhysicsToy';
import { useGameStore } from '../game/useGameStore';
import {
  getBoardGameTexture,
  getCardboardTexture,
  getCarpetTexture,
  getDuvetTexture,
  getFabricWeaveTexture,
  getGamingScreenTexture,
  getHardwoodTexture,
  getPosterTexture,
  getTrampolineMatTexture,
  getTvScreenTexture,
  getWainscotWallTexture,
  getWickerTexture,
  getWindowViewTexture,
  getWoodGrainRoughnessTexture,
} from '../game/textures';

/**
 * Hole 1 — The Bedroom (Par 3)
 * Tightened, obstacle-packed suburban bedroom (8.6m x 10.6m playable interior):
 * - Center Lane: Geometry Textbook & Binder Jump Ramp -> Patrol RC Monster Truck -> Woven Red Beanbag Bunker & Clothes Pile Bumper -> Cardboard Fort Tunnel -> Hamper Cup
 * - Left Hardwood Lane: Soda Can Pyramid -> Bullseye Mini-Trampoline -> Skateboard Bank Kicker -> Dresser & Trophies
 * - Right Bunk & Gaming Zone: Solid Oak Bunk Bed w/ Teddy & Ladder, Nightstand & Alarm Clock, RGB Battlestation (Desk Lamp $120), Guitar & Amp
 * - Breakables: 65" OLED TV ($1,400), Glass Window ($650), Desk Lamp ($120), Framed Poster ($45)
 */
export const Hole1Bedroom: React.FC = () => {
  const fanRbRef = useRef<RapierRigidBody>(null);
  const rcRbRef = useRef<RapierRigidBody>(null);
  const fanAngleRef = useRef(0);
  const rcPhaseRef = useRef(0);
  const quatRef = useRef(new THREE.Quaternion());
  const rcQuatRef = useRef(new THREE.Quaternion());
  const yAxis = useRef(new THREE.Vector3(0, 1, 0));

  const textures = useMemo(
    () => ({
      carpet: getCarpetTexture(),
      hardwood: getHardwoodTexture(2, 5),
      woodRough: getWoodGrainRoughnessTexture(),
      wallAccent: getWainscotWallTexture('#dce6df', '#eef3ef', '#f8fafc'),
      wallSide: getWainscotWallTexture('#ece7dc', '#f5f0e6', '#f8fafc'),
      tvScreen: getTvScreenTexture(),
      gamingScreen: getGamingScreenTexture(),
      windowView: getWindowViewTexture(),
      poster: getPosterTexture(),
      wicker: getWickerTexture(),
      duvetBlue: getDuvetTexture('#0284c7', '#38bdf8'),
      duvetYellow: getDuvetTexture('#d97706', '#fbbf24'),
      fabricRed: getFabricWeaveTexture('#be123c'),
      fabricSlate: getFabricWeaveTexture('#334155'),
      trampolineMat: getTrampolineMatTexture(),
      cardboard: getCardboardTexture(),
      textbookTop: getBoardGameTexture('GEOMETRY', '#1d4ed8', '#38bdf8', 'TEXTBOOK'),
    }),
    []
  );

  useFrame((_, rawDelta) => {
    const timeScale = useGameStore.getState().timeScale;
    const dt = Math.min(rawDelta, 0.05) * timeScale;

    fanAngleRef.current += dt * 4.0;
    if (fanRbRef.current) {
      quatRef.current.setFromAxisAngle(yAxis.current, fanAngleRef.current);
      fanRbRef.current.setNextKinematicRotation({
        x: quatRef.current.x,
        y: quatRef.current.y,
        z: quatRef.current.z,
        w: quatRef.current.w,
      });
    }

    // RC Monster Truck patrols horizontally across z = 0.25 from x = -2.4 to +1.4
    rcPhaseRef.current += dt * 0.95;
    if (rcRbRef.current) {
      const center = -0.5;
      const amp = 1.9;
      const rcX = center + Math.sin(rcPhaseRef.current) * amp;
      const vx = Math.cos(rcPhaseRef.current);
      const yaw = vx >= 0 ? 0 : Math.PI;
      rcRbRef.current.setNextKinematicTranslation({ x: rcX, y: 0.16, z: 0.25 });
      rcQuatRef.current.setFromAxisAngle(yAxis.current, yaw);
      rcRbRef.current.setNextKinematicRotation({
        x: rcQuatRef.current.x,
        y: rcQuatRef.current.y,
        z: rcQuatRef.current.z,
        w: rcQuatRef.current.w,
      });
    }
  });

  return (
    <group>
      {/* FLOOR: Tactile Warm Oatmeal Plush Carpet */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, 0]}
        colliders={false}
        userData={{ surface: 'carpet', kind: 'floor' }}
      >
        <CuboidCollider args={[4.4, 0.1, 5.4]} friction={0.95} restitution={0.28} />
        <mesh receiveShadow>
          <boxGeometry args={[8.8, 0.2, 10.8]} />
          <meshStandardMaterial map={textures.carpet} roughness={0.95} />
        </mesh>
      </RigidBody>

      {/* Left-Side Hardwood Plank Runway Strip (Fast Bank & Trampoline Lane) */}
      <RigidBody
        type="fixed"
        position={[-2.85, 0.005, -0.35]}
        colliders={false}
        userData={{ surface: 'hardwood' }}
      >
        <CuboidCollider args={[1.05, 0.01, 4.35]} friction={0.22} restitution={0.42} />
        <mesh receiveShadow>
          <boxGeometry args={[2.1, 0.02, 8.7]} />
          <meshStandardMaterial
            map={textures.hardwood}
            roughnessMap={textures.woodRough}
            roughness={0.34}
            metalness={0.04}
          />
        </mesh>
      </RigidBody>

      {/* Window Floor Sun Pool (4-pane window texture projected onto bedroom floor) */}
      <FloorSunPool position={[-2.1, 0.016, -1.2]} size={[2.2, 1.8]} color="#fff7db" opacity={0.28} />

      {/* TEE MAT at [0.15, 0.01, 3.45] */}
      <group position={[0.15, 0.01, 3.45]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[1.04, 0.02, 0.66]} />
          <meshStandardMaterial color="#15803d" roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.012, 0]}>
          <boxGeometry args={[0.92, 0.004, 0.54]} />
          <meshStandardMaterial color="#16a34a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.018, 0.022, 0.028, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      </group>

      {/* BASEBOARD TRIM & WAINSCOTED WALLS (8.8m x 10.8m interior envelope) */}
      <DrywallWall position={[0, 1.3, -5.4]} size={[8.8, 2.6, 0.2]} map={textures.wallAccent} />
      <DrywallWall position={[0, 1.3, 5.4]} size={[8.8, 2.6, 0.2]} map={textures.wallSide} />
      <DrywallWall position={[-4.4, 1.3, 0]} size={[0.2, 2.6, 10.8]} map={textures.wallSide} />
      <DrywallWall position={[4.4, 1.3, 0]} size={[0.2, 2.6, 10.8]} map={textures.wallSide} />
      <RoomCeiling position={[0, 2.68, 0]} size={[8.8, 0.16, 10.8]} />

      {/* Bedroom Door on West Wall */}
      <RoomDoor position={[-4.28, 0, 3.25]} rotation={[0, Math.PI / 2, 0]} />

      {/* Light Shaft streaming inward from the West Window */}
      <SunbeamShaft
        position={[-3.05, 1.56, -1.2]}
        rotation={[0, 0, -0.68]}
        width={1.9}
        height={1.2}
        length={3.2}
        opacity={0.16}
      />

      {/* SPINNING 5-BLADE CEILING FAN W/ TOY BIPLANE */}
      <RigidBody
        ref={fanRbRef}
        type="kinematicPosition"
        position={[0, 2.34, 0.35]}
        colliders={false}
        userData={{ kind: 'fan' }}
      >
        <CuboidCollider args={[1.28, 0.04, 0.14]} restitution={1.1} />
        <CuboidCollider args={[0.14, 0.04, 1.28]} restitution={1.1} />
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.16, 0.12, 0.08, 14]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.26, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.21, 0.23, 0.12, 16]} />
          <meshStandardMaterial color="#b45309" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.14, 14, 12]} />
          <meshStandardMaterial
            color="#fefce8"
            emissive="#fef08a"
            emissiveIntensity={1.1}
            roughness={0.2}
          />
        </mesh>
        {[0, 1, 2, 3, 4].map((idx) => {
          const a = (idx * Math.PI * 2) / 5;
          return (
            <group key={idx} rotation={[0, a, 0]}>
              <mesh position={[0.27, 0, 0]}>
                <boxGeometry args={[0.16, 0.036, 0.1]} />
                <meshStandardMaterial color="#d97706" metalness={0.75} roughness={0.25} />
              </mesh>
              <mesh position={[0.74, 0, 0]} rotation={[0.08, 0, 0]} castShadow>
                <boxGeometry args={[1.05, 0.026, 0.22]} />
                <meshStandardMaterial color="#78350f" roughness={0.5} />
              </mesh>
            </group>
          );
        })}
        {/* Hanging Red Toy Biplane on Blade 0 */}
        <group position={[1.08, -0.22, 0]}>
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

      {/* ================= PACKED GOLF OBSTACLES ================= */}

      {/* 1. TEXTBOOK & BINDER JUMP RAMP (Right along initial center sightline!) */}
      <group position={[0.15, 0, 1.75]}>
        <RigidBody type="fixed" position={[0, 0.06, -0.44]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.12, 0.52]} />
            <meshStandardMaterial color="#dc2626" roughness={0.52} />
          </mesh>
          <mesh position={[0, 0, 0.262]}>
            <boxGeometry args={[1.16, 0.09, 0.02]} />
            <meshStandardMaterial color="#fefce8" roughness={0.8} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.16, -0.46]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.06, 0.08, 0.44]} />
            <meshStandardMaterial color="#eab308" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.222]}>
            <boxGeometry args={[1.04, 0.06, 0.02]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </RigidBody>
        <RigidBody
          type="fixed"
          position={[0, 0.11, 0.06]}
          rotation={[0.22, 0, 0]}
          colliders="cuboid"
          userData={{ surface: 'wood' }}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.14, 0.055, 1.02]} />
            <meshStandardMaterial map={textures.textbookTop} roughness={0.38} />
          </mesh>
        </RigidBody>
      </group>

      {/* 2. MOVING OBSTACLE: PATROLLING RC MONSTER TRUCK (z = 0.25) */}
      <RigidBody
        ref={rcRbRef}
        type="kinematicPosition"
        position={[-0.5, 0.16, 0.25]}
        colliders={false}
        userData={{ kind: 'rc_car' }}
      >
        <CuboidCollider args={[0.38, 0.18, 0.24]} restitution={1.25} friction={0.2} />
        {/* Chassis base */}
        <mesh position={[0, -0.02, 0]} castShadow>
          <boxGeometry args={[0.62, 0.1, 0.3]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
        </mesh>
        {/* Bright Racing Orange Pickup Body */}
        <mesh position={[-0.02, 0.08, 0]} castShadow>
          <boxGeometry args={[0.66, 0.12, 0.34]} />
          <meshStandardMaterial color="#f97316" roughness={0.28} metalness={0.18} />
        </mesh>
        {/* Black Tinted Cab */}
        <mesh position={[-0.05, 0.18, 0]} castShadow>
          <boxGeometry args={[0.3, 0.12, 0.28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.6} />
        </mesh>
        {/* Roof Lightbar */}
        <mesh position={[0.04, 0.255, 0]}>
          <boxGeometry args={[0.04, 0.03, 0.22]} />
          <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.1} />
        </mesh>
        {/* 4 Chunky Knobby Monster Tires */}
        {[
          [-0.22, -0.08, 0.2],
          [0.22, -0.08, 0.2],
          [-0.22, -0.08, -0.2],
          [0.22, -0.08, -0.2],
        ].map(([wx, wy, wz], idx) => (
          <group key={idx} position={[wx, wy, wz]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.115, 0.115, 0.095, 12]} />
              <meshStandardMaterial color="#111827" roughness={0.85} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.1, 8]} />
              <meshStandardMaterial color="#22c55e" roughness={0.35} />
            </mesh>
          </group>
        ))}
        {/* Flexible Whip Antenna + Safety Pennant */}
        <mesh position={[-0.26, 0.32, 0.12]}>
          <cylinderGeometry args={[0.006, 0.008, 0.36, 6]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
        </mesh>
        <mesh position={[-0.31, 0.46, 0.12]}>
          <boxGeometry args={[0.11, 0.06, 0.015]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.45} />
        </mesh>
      </RigidBody>

      {/* 3. WOVEN RED BEANBAG BUNKER */}
      <RigidBody
        type="fixed"
        position={[1.05, 0.22, -0.85]}
        colliders={false}
        userData={{ surface: 'couch' }}
      >
        <CylinderCollider args={[0.24, 0.58]} restitution={0.1} friction={1.35} />
        <mesh scale={[1.15, 0.6, 1.15]} castShadow receiveShadow>
          <sphereGeometry args={[0.56, 16, 12]} />
          <meshStandardMaterial map={textures.fabricRed} roughness={0.92} />
        </mesh>
        <mesh position={[0.08, 0.22, -0.15]} scale={[0.88, 0.7, 0.72]} castShadow>
          <sphereGeometry args={[0.36, 14, 10]} />
          <meshStandardMaterial map={textures.fabricRed} color="#f43f5e" roughness={0.92} />
        </mesh>
      </RigidBody>

      {/* 4. OPEN SPORTS DUFFEL BAG & HOODIE BUMPER (Soft Cushion Shield in Upper Center) */}
      <RigidBody
        type="fixed"
        position={[-0.25, 0.16, -2.55]}
        rotation={[0, 0.32, 0]}
        colliders={false}
        userData={{ surface: 'couch' }}
      >
        <CuboidCollider args={[0.48, 0.18, 0.28]} restitution={0.12} friction={1.35} />
        {/* Royal Blue Gym Duffel Body */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.72, 14]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.86} />
        </mesh>
        {/* Side Zippered Pockets */}
        {[-0.36, 0.36].map((px, i) => (
          <mesh key={i} position={[px, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.155, 0.155, 0.08, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.78} />
          </mesh>
        ))}
        {/* Goldenrod Carry Straps */}
        {[-0.14, 0.14].map((sx, i) => (
          <mesh key={i} position={[sx, 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.175, 0.018, 6, 16]} />
            <meshStandardMaterial color="#facc15" roughness={0.65} />
          </mesh>
        ))}
        {/* Folded Crimson Hoodie & White Sneaker beside Bag */}
        <mesh position={[-0.28, -0.06, 0.24]} rotation={[0.15, 0.4, 0.1]} castShadow>
          <boxGeometry args={[0.34, 0.1, 0.24]} />
          <meshStandardMaterial map={textures.fabricRed} roughness={0.92} />
        </mesh>
        <mesh position={[0.26, -0.08, 0.25]} rotation={[0, -0.5, 0]} castShadow>
          <boxGeometry args={[0.12, 0.09, 0.26]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.55} />
        </mesh>
        <mesh position={[0.26, -0.11, 0.25]} rotation={[0, -0.5, 0]}>
          <boxGeometry args={[0.13, 0.035, 0.27]} />
          <meshStandardMaterial color="#ef4444" roughness={0.6} />
        </mesh>
      </RigidBody>

      {/* 5. CARDBOARD FORT SHORTCUT TUNNEL */}
      <group position={[-1.35, 0, -1.65]}>
        <RigidBody type="fixed" position={[-0.46, 0.34, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.09, 0.68, 1.38]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0.46, 0.34, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.09, 0.68, 1.38]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.68, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.04, 0.08, 1.42]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        <mesh position={[0.32, 0.92, 0.5]} rotation={[0, 0.24, 0]}>
          <boxGeometry args={[0.48, 0.22, 0.04]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
        <mesh position={[0.14, 0.8, 0.5]}>
          <cylinderGeometry args={[0.014, 0.014, 0.26, 6]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      </group>

      {/* 6. MINI-TRAMPOLINE CHAOS BOOSTER */}
      <RigidBody
        type="fixed"
        position={[-2.45, 0.16, 1.15]}
        colliders={false}
        userData={{ surface: 'trampoline', kind: 'booster' }}
      >
        <CylinderCollider args={[0.09, 0.68]} restitution={1.55} />
        <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.68, 0.06, 10, 24]} />
          <meshStandardMaterial color="#2563eb" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <cylinderGeometry args={[0.62, 0.62, 0.04, 24]} />
          <meshStandardMaterial map={textures.trampolineMat} roughness={0.62} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i * Math.PI) / 3;
          return (
            <mesh key={i} position={[Math.cos(ang) * 0.62, -0.09, Math.sin(ang) * 0.62]} castShadow>
              <cylinderGeometry args={[0.025, 0.02, 0.14, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
          );
        })}
      </RigidBody>

      {/* 7. ANGLED SKATEBOARD BANK WALL */}
      <group position={[-3.15, 0, -1.85]} rotation={[0, -0.45, 0]}>
        <RigidBody type="fixed" position={[0, 0.14, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.28, 1.24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[0.22, 0.02, 1.14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.95} />
          </mesh>
          {[-0.42, 0.42].map((wz, i) => (
            <group key={i} position={[0, -0.08, wz]}>
              <mesh position={[-0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.05, 0.05, 0.04, 10]} />
                <meshStandardMaterial color="#fb923c" roughness={0.4} />
              </mesh>
              <mesh position={[0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.05, 0.05, 0.04, 10]} />
                <meshStandardMaterial color="#fb923c" roughness={0.4} />
              </mesh>
            </group>
          ))}
        </RigidBody>
      </group>

      {/* 8. INTERACTIVE PHYSICS TOYS */}
      <SodaCanPyramid position={[-2.95, 0.02, 2.35]} />
      <DominoRow position={[-0.7, 0, 1.1]} rotation={[0, -0.18, 0]} count={6} />
      <PhysicsSportsBall position={[-2.15, 0.15, -3.15]} variant="basketball" />
      <PhysicsSportsBall position={[0.85, 0.14, -3.45]} variant="soccer" />

      {/* ================= PERIMETER FURNITURE ================= */}

      {/* SOLID OAK BUNK BED W/ UNDER-BUNK ARCH, LADDER & TEDDY BEAR */}
      <group position={[2.15, 0, 0.55]}>
        {[
          [-0.66, -1.08],
          [0.66, -1.08],
          [-0.66, 1.08],
          [0.66, 1.08],
        ].map(([px, pz], idx) => (
          <RigidBody key={idx} type="fixed" position={[px, 0.92, pz]} colliders="cuboid" userData={{ surface: 'wood' }}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.11, 1.84, 0.11]} />
              <meshStandardMaterial color="#78350f" roughness={0.55} />
            </mesh>
          </RigidBody>
        ))}

        {/* Lower Bunk Bed Frame & Soft Blue Mattress */}
        <RigidBody type="fixed" position={[0, 0.44, 0]} colliders="cuboid" userData={{ surface: 'bed' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.24, 2.22]} />
            <meshStandardMaterial map={textures.duvetBlue} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.16, 0.8]} castShadow>
            <boxGeometry args={[0.88, 0.12, 0.42]} />
            <meshStandardMaterial color="#ffffff" roughness={0.85} />
          </mesh>
        </RigidBody>

        {/* Upper Bunk Bed Frame & Goldenrod Duvet */}
        <RigidBody type="fixed" position={[0, 1.38, 0]} colliders="cuboid" userData={{ surface: 'bed' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.24, 2.22]} />
            <meshStandardMaterial map={textures.duvetYellow} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.16, 0.78]} castShadow>
            <boxGeometry args={[0.84, 0.12, 0.42]} />
            <meshStandardMaterial color="#ffffff" roughness={0.85} />
          </mesh>
          {/* Safety Side Rail */}
          <mesh position={[-0.68, 0.22, 0]} castShadow>
            <boxGeometry args={[0.05, 0.16, 1.82]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          {/* Seated Brown Teddy Bear */}
          <group position={[-0.22, 0.26, -0.58]}>
            <mesh castShadow>
              <sphereGeometry args={[0.13, 12, 10]} />
              <meshStandardMaterial color="#92400e" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.15, 0]} castShadow>
              <sphereGeometry args={[0.1, 12, 10]} />
              <meshStandardMaterial color="#b45309" roughness={0.9} />
            </mesh>
            <mesh position={[-0.075, 0.24, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>
            <mesh position={[0.075, 0.24, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>
          </group>
        </RigidBody>

        {/* Side Ladder */}
        <group position={[-0.72, 0.85, 0.64]}>
          <mesh position={[0, 0, -0.18]} castShadow>
            <boxGeometry args={[0.04, 1.66, 0.05]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.18]} castShadow>
            <boxGeometry args={[0.04, 1.66, 0.05]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          {[-0.56, -0.2, 0.16, 0.52].map((ry, i) => (
            <mesh key={i} position={[0, ry, 0]} castShadow>
              <boxGeometry args={[0.04, 0.04, 0.38]} />
              <meshStandardMaterial color="#b45309" roughness={0.5} />
            </mesh>
          ))}
        </group>
      </group>

      {/* NIGHTSTAND + RETRO ALARM CLOCK */}
      <group position={[1.95, 0, 2.45]}>
        <RigidBody type="fixed" position={[0, 0.28, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.56, 0.56]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          {[0.14, -0.12].map((dy, i) => (
            <group key={i} position={[0, dy, 0.285]}>
              <mesh>
                <boxGeometry args={[0.5, 0.2, 0.025]} />
                <meshStandardMaterial color="#b45309" roughness={0.5} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.02, 8, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
              </mesh>
            </group>
          ))}
        </RigidBody>
        <mesh position={[-0.08, 0.64, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 14]} />
          <meshStandardMaterial color="#ef4444" roughness={0.35} />
        </mesh>
        <mesh position={[-0.08, 0.64, 0.032]}>
          <circleGeometry args={[0.065, 14]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      </group>

      {/* SLEEK MEDIA CREDENZA UNDER 65" OLED TV */}
      <RigidBody type="fixed" position={[0.45, 0.18, -4.98]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.36, 0.42]} />
          <meshStandardMaterial color="#334155" roughness={0.45} />
        </mesh>
        {/* Game Console */}
        <mesh position={[-0.45, 0.21, 0]} castShadow>
          <boxGeometry args={[0.34, 0.06, 0.24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        <mesh position={[-0.32, 0.242, 0.08]}>
          <boxGeometry args={[0.08, 0.008, 0.012]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </RigidBody>

      {/* RGB GAMING DESK BATTLESTATION (East Side at [3.45, 0, -2.2]) */}
      <group position={[3.45, 0, -2.2]}>
        <RigidBody type="fixed" colliders="cuboid" userData={{ surface: 'wood' }}>
          {/* Desktop top reaches y = 0.90 so h1-desk-lamp sits flush */}
          <mesh position={[0, 0.87, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.28, 0.06, 2.05]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.18} />
          </mesh>
          <mesh position={[-0.645, 0.87, 0]}>
            <boxGeometry args={[0.015, 0.035, 2.02]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={0.85} />
          </mesh>
          {/* Steel Z-Frame Legs */}
          {[
            [0.54, 0.42, -0.92],
            [-0.54, 0.42, -0.92],
            [0.54, 0.42, 0.92],
            [-0.54, 0.42, 0.92],
          ].map(([lx, ly, lz], i) => (
            <mesh key={i} position={[lx, ly, lz]} castShadow>
              <boxGeometry args={[0.07, 0.84, 0.07]} />
              <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.25} />
            </mesh>
          ))}
          {/* Main Curved Monitor */}
          <group position={[0.25, 1.18, -0.35]}>
            <mesh position={[0, -0.21, 0]}>
              <boxGeometry args={[0.08, 0.16, 0.08]} />
              <meshStandardMaterial color="#334155" metalness={0.7} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[0.06, 0.44, 0.84]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} />
            </mesh>
            <mesh position={[-0.032, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.78, 0.38]} />
              <meshStandardMaterial
                map={textures.gamingScreen}
                emissiveMap={textures.gamingScreen}
                emissive="#ffffff"
                emissiveIntensity={0.45}
              />
            </mesh>
          </group>
          {/* RGB Keyboard */}
          <mesh position={[-0.14, 0.908, -0.35]}>
            <boxGeometry args={[0.16, 0.018, 0.42]} />
            <meshStandardMaterial color="#1e293b" emissive="#22d3ee" emissiveIntensity={0.7} />
          </mesh>
          {/* RGB PC Tower */}
          <group position={[0.22, 1.12, -0.86]}>
            <mesh castShadow>
              <boxGeometry args={[0.4, 0.44, 0.22]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[-0.205, 0.06, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <ringGeometry args={[0.035, 0.068, 12]} />
              <meshBasicMaterial color="#a855f7" />
            </mesh>
            <mesh position={[-0.205, -0.08, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <ringGeometry args={[0.035, 0.068, 12]} />
              <meshBasicMaterial color="#22d3ee" />
            </mesh>
          </group>
        </RigidBody>

        {/* Sculpted Gaming Chair */}
        <RigidBody type="fixed" position={[-0.86, 0.36, -0.3]} rotation={[0, 0.4, 0]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[0.52, 0.1, 0.5]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          <mesh position={[-0.22, 0.42, 0]} castShadow>
            <boxGeometry args={[0.09, 0.68, 0.46]} />
            <meshStandardMaterial color="#e11d48" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.36, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.04, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
        </RigidBody>
      </group>

      {/* Wall Acoustic Hex Panels above Gaming Desk */}
      {[
        [4.24, 1.82, -2.5],
        [4.24, 2.0, -2.18],
        [4.24, 1.64, -2.18],
        [4.24, 1.82, -1.86],
      ].map((hp, i) => (
        <mesh key={i} position={hp as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 0.04, 6]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#312e81' : '#0891b2'} roughness={0.8} />
        </mesh>
      ))}

      {/* ELECTRIC GUITAR & MINI PRACTICE AMP (South-East Corner) */}
      <group position={[3.35, 0, 3.65]} rotation={[0, -0.75, 0]}>
        <RigidBody type="fixed" position={[0.42, 0.21, -0.08]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.42, 0.3]} />
            <meshStandardMaterial color="#0f172a" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.04, 0.155]}>
            <planeGeometry args={[0.32, 0.26]} />
            <meshStandardMaterial color="#334155" roughness={0.9} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 0.42, 0]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.42, 0.06]} />
          <meshStandardMaterial color="#e11d48" roughness={0.22} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.82, -0.08]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.055, 0.5, 0.04]} />
          <meshStandardMaterial color="#d97706" roughness={0.45} />
        </mesh>
      </group>

      {/* TALL OAK DRESSER W/ MIRROR & GOLD TROPHIES (North-West Corner) */}
      <group position={[-3.65, 0, -4.4]} rotation={[0, 0.3, 0]}>
        <RigidBody type="fixed" position={[0, 0.5, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.1, 1.0, 0.56]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          {[-0.28, 0, 0.28].map((dy, i) => (
            <mesh key={i} position={[0, dy, 0.29]}>
              <boxGeometry args={[0.96, 0.22, 0.025]} />
              <meshStandardMaterial color="#92400e" roughness={0.5} />
            </mesh>
          ))}
        </RigidBody>
        <mesh position={[0, 1.56, -0.18]} castShadow>
          <boxGeometry args={[0.88, 1.08, 0.06]} />
          <meshStandardMaterial color="#78350f" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.56, -0.145]}>
          <planeGeometry args={[0.74, 0.94]} />
          <meshStandardMaterial color="#e0f2fe" metalness={0.85} roughness={0.08} />
        </mesh>
        {[-0.32, 0.3].map((tx, idx) => (
          <group key={idx} position={[tx, 1.02, 0.06]}>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.12, 0.08, 0.12]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.03, 0.14, 12]} />
              <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Wall Clock on North Wall */}
      <group position={[-2.75, 2.02, -5.26]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.04, 18]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <circleGeometry args={[0.2, 18]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0.055, 0.028]}>
          <boxGeometry args={[0.015, 0.11, 0.01]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.045, 0, 0.028]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.015, 0.08, 0.01]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      </group>

      {/* WALL-MOUNTED MINI BASKETBALL HOOP & BACKBOARD BEHIND LAUNDRY HAMPER */}
      <group position={[-1.45, 1.42, -5.24]}>
        <RigidBody type="fixed" colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow>
            <boxGeometry args={[1.0, 0.68, 0.04]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.48} roughness={0.12} />
          </mesh>
          <mesh position={[0, -0.08, 0.024]}>
            <boxGeometry args={[0.36, 0.26, 0.01]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
          <mesh position={[0, -0.24, 0.24]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.19, 0.022, 10, 20]} />
            <meshStandardMaterial color="#f97316" metalness={0.5} roughness={0.3} />
          </mesh>
        </RigidBody>
      </group>

      {/* CUP: WOVEN LAUNDRY HAMPER AT [-1.45, 0, -3.75] */}
      <group position={[-1.45, 0, -3.75]}>
        <RigidBody type="fixed" position={[0, 0.08, 0.52]} rotation={[0.3, 0, 0]} colliders="cuboid" userData={{ surface: 'carpet' }}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[0.74, 0.07, 0.65]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.92} />
          </mesh>
        </RigidBody>

        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.43, 0.34, 0.48, 20, 1, true]} />
          <meshStandardMaterial map={textures.wicker} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.06, 18]} />
          <meshStandardMaterial color="#4c1d95" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.43, 0.036, 10, 22]} />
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

      {/* 1. WALL-MOUNTED 65" OLED TV ($1,400) */}
      <DestructibleProp
        id="h1-oled-tv"
        name='65" OLED TV'
        cost={1400}
        noise={65}
        position={[0.45, 1.06, -5.08]}
        colliderHalfExtents={[1.22, 0.68, 0.14]}
        isHighValue={true}
        impactSpeedThreshold={2.2}
        soundType="tv"
        shardColors={['#0f172a', '#38bdf8', '#22c55e', '#facc15', '#e2e8f0']}
        shardCount={14}
      >
        {/* Subtle Ambient LED Backglow */}
        <mesh position={[0, 0, -0.048]}>
          <planeGeometry args={[2.52, 1.46]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.22} />
        </mesh>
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
            emissiveIntensity={0.45}
            roughness={0.12}
            metalness={0.15}
          />
        </mesh>
        {/* Wall-Mounted Soundbar underneath TV */}
        <mesh position={[0, -0.76, 0.03]} castShadow>
          <boxGeometry args={[1.45, 0.08, 0.09]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[1.08, -0.63, 0.048]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </DestructibleProp>

      {/* 2. BEDROOM GLASS WINDOW ($650) WITH CURTAINS */}
      <group position={[-4.14, 1.42, -1.2]}>
        <mesh position={[0.14, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 2.65, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
        {[-1.18, 1.18].map((cz, i) => (
          <mesh key={i} position={[0.14, -0.02, cz]} castShadow>
            <boxGeometry args={[0.14, 1.84, 0.34]} />
            <meshStandardMaterial map={textures.fabricRed} roughness={0.88} />
          </mesh>
        ))}
        <mesh position={[0.09, -0.82, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.07, 2.38]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
      </group>

      <DestructibleProp
        id="h1-window"
        name="Bedroom Window"
        cost={650}
        noise={65}
        position={[-4.14, 1.42, -1.2]}
        colliderHalfExtents={[0.14, 0.78, 1.15]}
        isHighValue={true}
        impactSpeedThreshold={2.4}
        soundType="glass"
        shardColors={['#bae6fd', '#e0f2fe', '#7dd3fc', '#ffffff']}
        shardCount={12}
      >
        <mesh>
          <boxGeometry args={[0.1, 1.56, 2.2]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
        <mesh position={[0.056, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.98, 1.36]} />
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
          <boxGeometry args={[0.035, 0.055, 2.02]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
      </DestructibleProp>

      {/* 3. ARCHITECT DESK LAMP ($120) */}
      <DestructibleProp
        id="h1-desk-lamp"
        name="Desk Lamp"
        cost={120}
        noise={30}
        position={[3.25, 1.22, -2.0]}
        colliderHalfExtents={[0.28, 0.34, 0.28]}
        isHighValue={false}
        impactSpeedThreshold={2.0}
        soundType="metal"
        shardColors={['#fbbf24', '#f8fafc', '#f59e0b', '#334155']}
        shardCount={8}
      >
        <mesh position={[0, -0.28, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.18, 0.055, 14]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0.06, -0.08, 0]} rotation={[0, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.38, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[-0.02, 0.14, 0]} rotation={[0, 0, 0.45]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.28, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[-0.12, 0.2, 0]} rotation={[0, 0, 0.32]} castShadow>
          <coneGeometry args={[0.2, 0.24, 14]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#fbbf24"
            emissiveIntensity={0.6}
            roughness={0.35}
          />
        </mesh>
      </DestructibleProp>

      {/* 4. FRAMED RETRO "SEND IT!" POSTER ($45) */}
      <DestructibleProp
        id="h1-poster"
        name="Framed Poster"
        cost={45}
        noise={30}
        position={[4.14, 1.48, 1.6]}
        colliderHalfExtents={[0.1, 0.65, 0.52]}
        isHighValue={false}
        impactSpeedThreshold={1.9}
        soundType="glass"
        shardColors={['#0f172a', '#fde68a', '#f97316', '#cbd5e1']}
        shardCount={8}
      >
        <mesh castShadow>
          <boxGeometry args={[0.06, 1.24, 0.96]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[-0.036, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.84, 1.12]} />
          <meshStandardMaterial map={textures.poster} roughness={0.25} />
        </mesh>
      </DestructibleProp>
    </group>
  );
};
