import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomCeiling, RoomDoor } from './SharedProps';
import { FloorSunPool, SunbeamShaft } from '../game/SceneEnvironment';
import { BoardGameStack, DominoRow } from '../game/PhysicsToy';
import { useGameStore } from '../game/useGameStore';
import {
  getBrickTexture,
  getCardboardTexture,
  getFabricWeaveTexture,
  getHardwoodTexture,
  getMarbleTexture,
  getPersianRugTexture,
  getPosterTexture,
  getWainscotWallTexture,
  getWindowViewTexture,
  getWoodGrainRoughnessTexture,
} from '../game/textures';

/**
 * Hole 2 — The Living Room (Par 4)
 * Tightened, obstacle-rich mid-century living room (10.4m x 12.0m interior):
 * - Heirloom Persian Area Rug over honey oak hardwood with Carrara marble hearth bumper
 * - Lower Lanes: Ottoman Jump Ramp -> Cardboard Cat Tunnel -> Velvet Teal L-Sectional Sofa -> Coffee Table & Porcelain Vase ($350)
 * - Upper Corridor: Dual Googly-Eyed Patrolling Roombas (z=-1.3 & z=-3.3), Woven Pouf, Bookshelf & Glass Fish Tank ($900)
 * - Right Chimney Wall: Brick Fireplace w/ glowing embers, Mantel Frames ($150), Brass Floor Lamp ($160)
 * - Goal Zone: Wingback Armchair & Hardcover Book Bank Funnel -> Taped Red Solo Cup
 */
export const Hole2LivingRoom: React.FC = () => {
  const roomba1RbRef = useRef<RapierRigidBody>(null);
  const roomba2RbRef = useRef<RapierRigidBody>(null);
  const brush1Ref = useRef<THREE.Mesh>(null);
  const brush2Ref = useRef<THREE.Mesh>(null);
  const fish1Ref = useRef<THREE.Group>(null);
  const fish2Ref = useRef<THREE.Group>(null);
  const patrolTimeRef = useRef(0);

  const textures = useMemo(
    () => ({
      hardwood: getHardwoodTexture(5, 6),
      woodRough: getWoodGrainRoughnessTexture(),
      persianRug: getPersianRugTexture(),
      marble: getMarbleTexture(),
      wall: getWainscotWallTexture('#dde7e2', '#edf3ef', '#f8fafc'),
      brick: getBrickTexture(),
      art: getPosterTexture(),
      cardboard: getCardboardTexture(),
      windowView: getWindowViewTexture(),
      fabricTeal: getFabricWeaveTexture('#0f766e'),
      fabricSlate: getFabricWeaveTexture('#475569'),
      fabricWarm: getFabricWeaveTexture('#d97706'),
      fabricCream: getFabricWeaveTexture('#e2d5be'),
    }),
    []
  );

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
    return new THREE.LatheGeometry(pts, 18);
  }, []);

  useFrame((_, rawDelta) => {
    const timeScale = useGameStore.getState().timeScale;
    const dt = Math.min(rawDelta, 0.05) * timeScale;
    patrolTimeRef.current += dt;
    const t = patrolTimeRef.current;

    // Roomba #1 patrolling corridor at z = -1.3
    if (roomba1RbRef.current) {
      const rx1 = Math.sin(t * 0.95) * 2.5;
      const rz1 = -1.3 + Math.sin(t * 1.4) * 0.25;
      roomba1RbRef.current.setNextKinematicTranslation({ x: rx1, y: 0.075, z: rz1 });
    }
    // Roomba #2 patrolling upper approach at z = -3.3 (counter-phase)
    if (roomba2RbRef.current) {
      const rx2 = -0.6 + Math.cos(t * 0.85) * 2.3;
      const rz2 = -3.3 + Math.cos(t * 1.2) * 0.22;
      roomba2RbRef.current.setNextKinematicTranslation({ x: rx2, y: 0.075, z: rz2 });
    }
    if (brush1Ref.current) brush1Ref.current.rotation.y += dt * 11;
    if (brush2Ref.current) brush2Ref.current.rotation.y -= dt * 11;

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
  });

  return (
    <group>
      {/* FLOOR: Glossy White Oak Hardwood */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, 0]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[5.2, 0.1, 6.0]} friction={0.22} restitution={0.4} />
        <mesh receiveShadow>
          <boxGeometry args={[10.4, 0.2, 12.0]} />
          <meshStandardMaterial
            map={textures.hardwood}
            roughnessMap={textures.woodRough}
            roughness={0.34}
            metalness={0.05}
          />
        </mesh>
      </RigidBody>

      {/* HEIRLOOM PERSIAN AREA RUG (Softer Friction Zone in Center) */}
      <RigidBody type="fixed" position={[0.35, 0.008, 0.45]} colliders={false} userData={{ surface: 'carpet' }}>
        <CuboidCollider args={[2.75, 0.01, 2.25]} friction={0.85} restitution={0.26} />
        <mesh receiveShadow>
          <boxGeometry args={[5.5, 0.016, 4.5]} />
          <meshStandardMaterial map={textures.persianRug} roughness={0.94} />
        </mesh>
      </RigidBody>

      {/* Window Floor Sun Pool on Living Room Hardwood */}
      <FloorSunPool position={[-2.95, 0.016, 1.35]} size={[2.3, 1.9]} color="#fff7db" opacity={0.28} />

      {/* TEE MAT at [-3.15, 0.01, 4.15] */}
      <group position={[-3.15, 0.01, 4.15]}>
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

      {/* WAINSCOTED WALLS & CEILING (10.4m x 12.0m interior, 3.2m height) */}
      <DrywallWall position={[0, 1.6, -6.0]} size={[10.4, 3.2, 0.2]} map={textures.wall} />
      <DrywallWall position={[0, 1.6, 6.0]} size={[10.4, 3.2, 0.2]} map={textures.wall} />
      <DrywallWall position={[-5.2, 1.6, 0]} size={[0.2, 3.2, 12.0]} map={textures.wall} />
      <DrywallWall position={[5.2, 1.6, 0]} size={[0.2, 3.2, 12.0]} map={textures.wall} />
      <RoomCeiling position={[0, 3.28, 0]} size={[10.4, 0.16, 12.0]} />

      {/* Entrance Door (South Wall) */}
      <RoomDoor position={[0.45, 0, 5.88]} rotation={[0, Math.PI, 0]} />

      {/* Living Room West Picture Window & Sunbeam */}
      <group position={[-5.06, 1.65, 1.35]}>
        <mesh>
          <boxGeometry args={[0.08, 1.68, 2.35]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
        <mesh position={[0.048, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.12, 1.48]} />
          <meshStandardMaterial
            map={textures.windowView}
            emissiveMap={textures.windowView}
            emissive="#ffffff"
            emissiveIntensity={0.38}
          />
        </mesh>
        <mesh position={[0.06, 0, 0]}>
          <boxGeometry args={[0.03, 1.5, 0.05]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.06, 0, 0]}>
          <boxGeometry args={[0.03, 0.05, 2.14]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
      <SunbeamShaft
        position={[-3.75, 1.75, 1.35]}
        rotation={[0, 0, -0.68]}
        width={2.1}
        height={1.3}
        length={3.4}
        opacity={0.16}
      />

      {/* Recessed Warm Can Lights in Ceiling */}
      {[
        [-2.2, 3.16, 2.2],
        [2.2, 3.16, 2.2],
        [-2.2, 3.16, -2.5],
        [2.2, 3.16, -2.5],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]}>
          <cylinderGeometry args={[0.14, 0.14, 0.04, 12]} />
          <meshStandardMaterial color="#fffbeb" emissive="#fef08a" emissiveIntensity={1.1} />
        </mesh>
      ))}

      {/* ================= CENTER OBSTACLE LANES ================= */}

      {/* 1. CARDBOARD CAT TUNNEL (Shoot right through!) */}
      <group position={[-0.55, 0, 1.75]} rotation={[0, -0.35, 0]}>
        <RigidBody type="fixed" position={[-0.36, 0.25, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.08, 0.5, 1.3]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0.36, 0.25, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.08, 0.5, 1.3]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.5, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.07, 1.34]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        {/* Whiskers + Ears */}
        {[-0.22, 0.22].map((ex, i) => (
          <mesh key={i} position={[ex, 0.64, 0.54]} rotation={[0, 0, i === 0 ? 0.25 : -0.25]} castShadow>
            <coneGeometry args={[0.1, 0.22, 4]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* 2. GROUNDED TUFTED LEATHER OTTOMAN JUMP RAMP (Flush lip at floor, launches cleanly from tee!) */}
      <group position={[-1.45, 0, 2.45]} rotation={[0, -0.68, 0]}>
        {/* Rear walnut riser block so the ramp rests solidly on the oak floor */}
        <RigidBody type="fixed" position={[0, 0.11, -0.36]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.98, 0.22, 0.22]} />
            <meshStandardMaterial color="#5c2d12" roughness={0.5} />
          </mesh>
        </RigidBody>
        {/* Sloped Tufted Leather Launch Deck (front edge touches y=0 cleanly) */}
        <RigidBody
          type="fixed"
          position={[0, 0.11, 0.05]}
          rotation={[0.24, 0, 0]}
          colliders="cuboid"
          userData={{ surface: 'wood' }}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.02, 0.06, 0.96]} />
            <meshStandardMaterial map={textures.fabricWarm} roughness={0.62} />
          </mesh>
          {/* Decorative tufted brass buttons along ramp deck */}
          {[-0.28, 0, 0.28].map((bx, i) => (
            <mesh key={i} position={[bx, 0.032, -0.18]}>
              <cylinderGeometry args={[0.024, 0.024, 0.008, 8]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.75} roughness={0.25} />
            </mesh>
          ))}
        </RigidBody>
      </group>

      {/* 3. VELVET TEAL L-SECTIONAL SOFA BUNKER (Framing Coffee Table) */}
      <group position={[-1.55, 0, 0.55]}>
        <RigidBody type="fixed" position={[0, 0.24, 0]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.44, 2.25]} />
            <meshStandardMaterial map={textures.fabricTeal} roughness={0.84} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[-0.36, 0.6, 0]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.52, 2.25]} />
            <meshStandardMaterial map={textures.fabricTeal} roughness={0.84} />
          </mesh>
        </RigidBody>
        {/* Northern L-Arm / Chaise */}
        <RigidBody type="fixed" position={[0.45, 0.24, -0.82]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.25, 0.44, 0.78]} />
            <meshStandardMaterial map={textures.fabricTeal} roughness={0.84} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0.45, 0.6, -1.1]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.25, 0.52, 0.24]} />
            <meshStandardMaterial map={textures.fabricTeal} roughness={0.84} />
          </mesh>
        </RigidBody>
        {/* Throw Pillows */}
        <mesh position={[-0.14, 0.56, 0.72]} rotation={[0.2, 0.25, 0.35]} castShadow>
          <boxGeometry args={[0.22, 0.32, 0.34]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.9} />
        </mesh>
        <mesh position={[0.05, 0.56, -0.78]} rotation={[0.3, -0.1, 0.2]} castShadow>
          <boxGeometry args={[0.34, 0.3, 0.22]} />
          <meshStandardMaterial color="#fb7185" roughness={0.9} />
        </mesh>
      </group>

      {/* 4. MID-CENTURY WALNUT COFFEE TABLE AT [0.45, 0, 0.35] (Holds Vase $350) */}
      <group position={[0.45, 0, 0.35]}>
        <RigidBody type="fixed" position={[0, 0.5, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.1, 1.08]} />
            <meshStandardMaterial color="#5c2d12" roughness={0.34} />
          </mesh>
        </RigidBody>
        {[
          [-0.68, 0.24, -0.4],
          [0.68, 0.24, -0.4],
          [-0.68, 0.24, 0.4],
          [0.68, 0.24, 0.4],
        ].map(([lx, ly, lz], i) => (
          <RigidBody key={i} type="fixed" position={[lx, ly, lz]} colliders="cuboid" userData={{ surface: 'wood' }}>
            <mesh castShadow>
              <cylinderGeometry args={[0.04, 0.025, 0.48, 8]} />
              <meshStandardMaterial color="#451a03" roughness={0.45} />
            </mesh>
          </RigidBody>
        ))}
        {/* Magazines, TV Remote & Coffee Mug */}
        <mesh position={[-0.48, 0.565, 0.24]} rotation={[0, 0.22, 0]}>
          <boxGeometry args={[0.32, 0.024, 0.24]} />
          <meshStandardMaterial color="#ef4444" roughness={0.45} />
        </mesh>
        <mesh position={[0.42, 0.565, -0.18]} rotation={[0, -0.4, 0]}>
          <boxGeometry args={[0.08, 0.025, 0.24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </mesh>
        <mesh position={[0.56, 0.6, 0.2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.09, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </group>

      {/* 5. WOVEN FLOOR POUF BUMPER AT [2.25, 0.2, 2.4] */}
      <RigidBody type="fixed" position={[2.25, 0.2, 2.4]} colliders={false} userData={{ surface: 'couch' }}>
        <CylinderCollider args={[0.2, 0.46]} restitution={0.12} friction={1.35} />
        <mesh scale={[1, 0.55, 1]} castShadow receiveShadow>
          <sphereGeometry args={[0.46, 14, 10]} />
          <meshStandardMaterial map={textures.fabricCream} roughness={0.92} />
        </mesh>
      </RigidBody>

      {/* 6. INTERACTIVE PHYSICS TOYS */}
      <DominoRow position={[0.95, 0, 2.75]} rotation={[0, -0.38, 0]} count={6} />
      <BoardGameStack position={[-2.95, 0, 0.15]} rotation={[0, 0.22, 0]} />

      {/* 7. DUAL PATROLLING GOOGLY-EYED ROOMBAS (z = -1.3 & z = -3.3) */}
      <RigidBody
        ref={roomba1RbRef}
        type="kinematicPosition"
        position={[0, 0.075, -1.3]}
        colliders={false}
        userData={{ kind: 'roomba' }}
      >
        <CylinderCollider args={[0.08, 0.4]} restitution={1.18} />
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.4, 0.11, 20]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.015, 18]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.16, 0.014, 8, 20]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.2} />
        </mesh>
        {[-0.08, 0.08].map((ex, i) => (
          <group key={i} position={[ex, 0.075, -0.22]}>
            <mesh>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0.02, -0.025]}>
              <sphereGeometry args={[0.022, 6, 6]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          </group>
        ))}
        <mesh ref={brush1Ref} position={[0.3, -0.02, -0.22]}>
          <cylinderGeometry args={[0.13, 0.13, 0.01, 4]} />
          <meshStandardMaterial color="#fb923c" roughness={0.6} />
        </mesh>
      </RigidBody>

      <RigidBody
        ref={roomba2RbRef}
        type="kinematicPosition"
        position={[-0.6, 0.075, -3.3]}
        colliders={false}
        userData={{ kind: 'roomba' }}
      >
        <CylinderCollider args={[0.08, 0.4]} restitution={1.18} />
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.4, 0.11, 20]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.015, 18]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.16, 0.014, 8, 20]} />
          <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={1.2} />
        </mesh>
        {[-0.08, 0.08].map((ex, i) => (
          <group key={i} position={[ex, 0.075, 0.22]}>
            <mesh>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0.02, 0.025]}>
              <sphereGeometry args={[0.022, 6, 6]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          </group>
        ))}
        <mesh ref={brush2Ref} position={[-0.3, -0.02, 0.22]}>
          <cylinderGeometry args={[0.13, 0.13, 0.01, 4]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.6} />
        </mesh>
      </RigidBody>

      {/* ================= PERIMETER ARCHITECTURE ================= */}

      {/* TALL OAK BOOKSHELF W/ BOOKS & GOLD GLOBE AT [-4.55, 0, -2.5] */}
      <group position={[-4.55, 0, -2.5]}>
        <RigidBody type="fixed" position={[0, 1.15, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.56, 2.3, 1.9]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
        </RigidBody>
        {[0.38, 0.88, 1.38, 1.88].map((sy, idx) => (
          <group key={idx} position={[0.06, sy, 0]}>
            <mesh>
              <boxGeometry args={[0.5, 0.04, 1.82]} />
              <meshStandardMaterial color="#92400e" roughness={0.5} />
            </mesh>
            {[-0.65, -0.45, -0.25, 0.1, 0.35, 0.58].map((bz, bi) => (
              <mesh key={bi} position={[0.1, 0.16, bz]} castShadow>
                <boxGeometry args={[0.2, 0.26, 0.12]} />
                <meshStandardMaterial
                  color={['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#a855f7', '#ec4899'][(idx + bi) % 6]}
                  roughness={0.65}
                />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0.1, 2.48, 0.35]} castShadow>
          <sphereGeometry args={[0.17, 14, 12]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
      </group>

      {/* BRICK FIREPLACE, CHIMNEY & CARRARA MARBLE HEARTH BUMPER (East Wall) */}
      <group position={[4.58, 0, -0.5]}>
        <RigidBody type="fixed" position={[-0.36, 0.09, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.18, 2.58]} />
            <meshStandardMaterial map={textures.marble} roughness={0.18} metalness={0.05} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0, 1.6, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.74, 3.2, 2.24]} />
            <meshStandardMaterial map={textures.brick} roughness={0.86} />
          </mesh>
        </RigidBody>
        {/* Dark Recessed Firebox Backing */}
        <mesh position={[-0.36, 0.56, 0]}>
          <boxGeometry args={[0.06, 0.78, 1.28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.95} />
        </mesh>
        {/* Warm Glowing Ember Bed + Split Firewood Logs */}
        <mesh position={[-0.42, 0.22, 0]}>
          <boxGeometry args={[0.14, 0.06, 0.92]} />
          <meshBasicMaterial color="#dc2626" />
        </mesh>
        <mesh position={[-0.43, 0.3, 0]} rotation={[Math.PI / 2, 0.1, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.78, 8]} />
          <meshStandardMaterial color="#451a03" roughness={0.9} />
        </mesh>
        <mesh position={[-0.45, 0.34, 0.12]} rotation={[Math.PI / 2 - 0.18, -0.2, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.62, 8]} />
          <meshStandardMaterial color="#5c2d12" roughness={0.9} />
        </mesh>
        {/* Vivid Layered Hearth Flames visible from across the room */}
        <mesh position={[-0.46, 0.48, 0]}>
          <coneGeometry args={[0.19, 0.42, 7]} />
          <meshBasicMaterial color="#f97316" />
        </mesh>
        <mesh position={[-0.47, 0.46, -0.18]}>
          <coneGeometry args={[0.13, 0.32, 6]} />
          <meshBasicMaterial color="#fb923c" />
        </mesh>
        <mesh position={[-0.47, 0.44, 0.19]}>
          <coneGeometry args={[0.12, 0.28, 6]} />
          <meshBasicMaterial color="#fb923c" />
        </mesh>
        <mesh position={[-0.48, 0.43, 0]}>
          <coneGeometry args={[0.11, 0.26, 6]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>

        {/* Walnut Mantelpiece */}
        <RigidBody type="fixed" position={[-0.2, 1.56, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.66, 0.14, 2.48]} />
            <meshStandardMaterial color="#451a03" roughness={0.4} />
          </mesh>
        </RigidBody>
        {/* Framed Gold Artwork above Mantel */}
        <group position={[-0.38, 2.38, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.05, 0.88, 1.24]} />
            <meshStandardMaterial color="#b45309" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.1, 0.74]} />
            <meshStandardMaterial map={textures.art} roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* SCULPTED WINGBACK ARMCHAIR & HARDCOVER BOOK BANK FUNNEL AROUND SOLO CUP */}
      <group position={[2.45, 0, -2.85]} rotation={[0, -0.58, 0]}>
        <RigidBody type="fixed" position={[0, 0.28, 0]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.36, 1.0]} />
            <meshStandardMaterial map={textures.fabricSlate} roughness={0.88} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.78, -0.38]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <mesh castShadow>
            <boxGeometry args={[1.02, 0.8, 0.24]} />
            <meshStandardMaterial map={textures.fabricSlate} roughness={0.88} />
          </mesh>
        </RigidBody>
        <mesh position={[-0.45, 0.56, 0]} castShadow>
          <boxGeometry args={[0.18, 0.38, 0.94]} />
          <meshStandardMaterial map={textures.fabricSlate} roughness={0.88} />
        </mesh>
        <mesh position={[0.45, 0.56, 0]} castShadow>
          <boxGeometry args={[0.18, 0.38, 0.94]} />
          <meshStandardMaterial map={textures.fabricSlate} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.5, 0.08]} castShadow>
          <boxGeometry args={[0.78, 0.14, 0.72]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.82} />
        </mesh>
      </group>

      {/* Bank Guide Rails framing Cup */}
      <RigidBody type="fixed" position={[1.95, 0.12, -4.45]} rotation={[0, 0.28, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.16, 0.24, 1.38]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.6} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" position={[4.55, 0.12, -4.45]} rotation={[0, -0.25, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.16, 0.24, 1.48]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.6} />
        </mesh>
      </RigidBody>

      {/* FIDDLE-LEAF FIG POTTED PLANT (North-East Accent) */}
      <group position={[4.45, 0, -5.25]}>
        <RigidBody type="fixed" position={[0, 0.26, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.25, 0.19, 0.52, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 0.85, 8]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
        {[
          [0, 1.35, 0, 0.26],
          [0.2, 1.2, 0.16, 0.2],
          [-0.2, 1.24, -0.14, 0.2],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <dodecahedronGeometry args={[r]} />
            <meshStandardMaterial color="#16a34a" roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* CUP: RED SOLO CUP TAPED TO FLOOR AT [3.45, 0, -4.35] */}
      <group position={[3.45, 0, -4.35]}>
        <mesh position={[0, 0.006, 0]} receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.012, 22]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.5} />
        </mesh>
        <group position={[0, 0.14, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.16, 0.11, 0.34, 18, 1, true]} />
            <meshStandardMaterial color="#ef4444" roughness={0.28} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.16, 0.015, 8, 18]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
        </group>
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
        position={[0.45, 0.56, 0.35]}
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
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.222, 0.215, 0.09, 18]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.16} />
        </mesh>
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

      {/* 2. ILLUMINATED GLASS FISH TANK ($900) — Pure Low-Poly Shards & Bubbles (No Sparkles) */}
      <RigidBody type="fixed" position={[-1.55, 0.42, -5.18]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.12, 0.84, 0.84]} />
          <meshStandardMaterial color="#451a03" roughness={0.5} />
        </mesh>
      </RigidBody>
      <DestructibleProp
        id="h2-fish-tank"
        name="Glass Fish Tank"
        cost={900}
        noise={65}
        position={[-1.55, 1.32, -5.18]}
        colliderHalfExtents={[1.02, 0.48, 0.38]}
        isHighValue={true}
        impactSpeedThreshold={2.2}
        soundType="glass"
        shardColors={['#38bdf8', '#7dd3fc', '#e0f2fe', '#fb923c', '#22c55e']}
        shardCount={14}
      >
        <mesh position={[0, -0.37, 0]}>
          <boxGeometry args={[1.9, 0.1, 0.64]} />
          <meshStandardMaterial color="#fde68a" roughness={0.95} />
        </mesh>
        <mesh position={[0.52, -0.26, 0.05]}>
          <boxGeometry args={[0.24, 0.14, 0.16]} />
          <meshStandardMaterial color="#92400e" roughness={0.6} />
        </mesh>
        <mesh position={[0.52, -0.18, 0.05]}>
          <boxGeometry args={[0.22, 0.04, 0.14]} />
          <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
        </mesh>
        {[-0.65, -0.2, 0.25].map((kx, i) => (
          <mesh key={i} position={[kx, -0.1, -0.12]}>
            <boxGeometry args={[0.08, 0.46, 0.04]} />
            <meshStandardMaterial color="#16a34a" roughness={0.7} />
          </mesh>
        ))}
        {/* Tiny geometric aquarium bubbles */}
        {[
          [-0.4, 0.12, 0.05],
          [-0.34, 0.26, 0.02],
          [0.3, 0.04, -0.05],
          [0.36, 0.22, 0.04],
        ].map(([bx, by, bz], i) => (
          <mesh key={i} position={[bx, by, bz]}>
            <sphereGeometry args={[0.026, 6, 6]} />
            <meshBasicMaterial color="#e0f2fe" />
          </mesh>
        ))}
        <mesh>
          <boxGeometry args={[1.95, 0.86, 0.68]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.42}
            transparent
            opacity={0.5}
            roughness={0.06}
          />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[2.04, 0.07, 0.75]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} />
        </mesh>
        <group ref={fish1Ref} position={[0, 0.08, 0.05]}>
          <mesh>
            <boxGeometry args={[0.18, 0.09, 0.06]} />
            <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[-0.12, 0, 0]}>
            <boxGeometry args={[0.07, 0.11, 0.02]} />
            <meshStandardMaterial color="#fdba74" />
          </mesh>
        </group>
        <group ref={fish2Ref} position={[0, -0.1, -0.05]}>
          <mesh>
            <boxGeometry args={[0.16, 0.08, 0.05]} />
            <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.35} />
          </mesh>
        </group>
      </DestructibleProp>

      {/* 3. MANTEL PICTURE FRAMES ($150) */}
      <DestructibleProp
        id="h2-mantel-frames"
        name="Mantel Picture Frames"
        cost={150}
        noise={30}
        position={[4.35, 1.92, -0.5]}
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

      {/* 4. TALL BRASS FLOOR LAMP ($160) */}
      <DestructibleProp
        id="h2-floor-lamp"
        name="Brass Floor Lamp"
        cost={160}
        noise={35}
        position={[4.05, 0.92, 2.2]}
        colliderHalfExtents={[0.28, 0.92, 0.28]}
        isHighValue={false}
        impactSpeedThreshold={2.0}
        soundType="metal"
        shardColors={['#fbbf24', '#fef3c7', '#d97706', '#ffffff']}
        shardCount={9}
      >
        <mesh position={[0, -0.88, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.06, 14]} />
          <meshStandardMaterial color="#b45309" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.1, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.028, 1.52, 8]} />
          <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.3, 0.34, 16]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={0.6} roughness={0.55} />
        </mesh>
      </DestructibleProp>
    </group>
  );
};
