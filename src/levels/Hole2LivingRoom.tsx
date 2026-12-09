import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Sparkles } from '@react-three/drei';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomCeiling, RoomDoor } from './SharedProps';
import { SunbeamShaft } from '../game/SceneEnvironment';
import { BoardGameStack, DominoRow } from '../game/PhysicsToy';
import { useGameStore } from '../game/useGameStore';
import {
  getBrickTexture,
  getCardboardTexture,
  getCarpetTexture,
  getHardwoodTexture,
  getPosterTexture,
  getWallpaperTexture,
  getWindowViewTexture,
  getWoodGrainRoughnessTexture,
} from '../game/textures';

/**
 * Hole 2 — The Living Room (Par 4)
 * Multi-lane stylized living room diorama:
 * - Shortcut Center Lane: Cardboard Cat Tunnel + Tufted Leather Ottoman Ramp over L-Sectional Couch
 * - Coffee Table Slalom: Mid-century table with magazines, remote, mug & Mom's Porcelain Vase ($350)
 * - Left Library & Aquarium Lane: Floor-to-ceiling Bookshelf w/ trophies, Illuminated Fish Tank ($900) w/ bubbles & treasure chest, Board Game Stack
 * - Right Fireplace Lane: Full Brick Chimney to ceiling, Stone Hearth bumper, crackling Firelight, Mantel Clock & Frames ($150), Tall Brass Floor Lamp ($160)
 * - Floor Hazards: Googly-Eyed Patrolling Roomba + Domino Row
 * - Goal: Sculpted Wingback Armchair + Hardcover Book Funnel -> Taped Red Solo Cup
 */
export const Hole2LivingRoom: React.FC = () => {
  const roombaRbRef = useRef<RapierRigidBody>(null);
  const brushRef = useRef<THREE.Mesh>(null);
  const fish1Ref = useRef<THREE.Group>(null);
  const fish2Ref = useRef<THREE.Group>(null);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const patrolTimeRef = useRef(0);

  const textures = useMemo(
    () => ({
      hardwood: getHardwoodTexture(6, 7),
      woodRough: getWoodGrainRoughnessTexture(),
      rug: getCarpetTexture(),
      wall: getWallpaperTexture('#eef6f8', '#e2eff3'),
      brick: getBrickTexture(),
      art: getPosterTexture(),
      cardboard: getCardboardTexture(),
      windowView: getWindowViewTexture(),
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
    return new THREE.LatheGeometry(pts, 20);
  }, []);

  useFrame((_, rawDelta) => {
    const timeScale = useGameStore.getState().timeScale;
    const dt = Math.min(rawDelta, 0.05) * timeScale;
    patrolTimeRef.current += dt;
    const t = patrolTimeRef.current;

    if (roombaRbRef.current) {
      const rx = Math.sin(t * 0.72) * 3.0 + 0.6;
      const rz = Math.cos(t * 0.55) * 2.2 - 1.5;
      roombaRbRef.current.setNextKinematicTranslation({ x: rx, y: 0.075, z: rz });
    }
    if (brushRef.current) {
      brushRef.current.rotation.y += dt * 11;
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
      fireLightRef.current.intensity = 1.2 + Math.sin(t * 14) * 0.2 + Math.cos(t * 23) * 0.12;
    }
  });

  return (
    <group>
      {/* FLOOR: Polished Honey Hardwood Planks */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, 0]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[6.6, 0.1, 7.6]} friction={0.14} restitution={0.48} />
        <mesh receiveShadow>
          <boxGeometry args={[13.2, 0.2, 15.2]} />
          <meshStandardMaterial
            map={textures.hardwood}
            roughnessMap={textures.woodRough}
            roughness={0.26}
            metalness={0.09}
          />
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

      {/* BAY WINDOW ON WEST WALL + VOLUMETRIC SUNBEAM */}
      <group position={[-6.34, 1.75, 0.6]}>
        <mesh>
          <boxGeometry args={[0.1, 1.68, 2.5]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
        <mesh position={[0.056, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.3, 1.48]} />
          <meshStandardMaterial
            map={textures.windowView}
            emissiveMap={textures.windowView}
            emissive="#ffffff"
            emissiveIntensity={0.38}
          />
        </mesh>
        <mesh position={[0.07, 0, 0]}>
          <boxGeometry args={[0.035, 1.5, 0.055]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {[-1.36, 1.36].map((cz, i) => (
          <mesh key={i} position={[0.14, 0, cz]} castShadow>
            <boxGeometry args={[0.14, 2.05, 0.34]} />
            <meshStandardMaterial color="#0d9488" roughness={0.88} />
          </mesh>
        ))}
      </group>
      <SunbeamShaft
        position={[-5.1, 1.95, 0.6]}
        rotation={[0, 0, -0.7]}
        width={2.3}
        height={1.6}
        length={4.2}
        opacity={0.22}
      />

      {/* FLOOR-TO-CEILING WOODEN BOOKSHELF WITH COLORFUL BOOKS & TROPHIES */}
      <group position={[-5.95, 0, -3.4]}>
        <RigidBody type="fixed" position={[0, 1.45, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.68, 2.9, 2.1]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          {[0.45, 1.05, 1.65, 2.25].map((sy, idx) => (
            <group key={idx} position={[0.2, sy - 1.45, 0]}>
              <mesh>
                <boxGeometry args={[0.42, 0.05, 1.96]} />
                <meshStandardMaterial color="#92400e" roughness={0.5} />
              </mesh>
              {[-0.65, -0.4, -0.15, 0.15, 0.45, 0.7].map((bz, bi) => (
                <mesh key={bi} position={[0, 0.18, bz]} castShadow>
                  <boxGeometry args={[0.26, 0.28 + (bi % 2) * 0.06, 0.14]} />
                  <meshStandardMaterial
                    color={['#ef4444', '#38bdf8', '#facc15', '#22c55e', '#a855f7', '#fb923c'][(idx + bi) % 6]}
                    roughness={0.6}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </RigidBody>
      </group>

      {/* Potted Monstera Plant in NW corner */}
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

      {/* ================= LIVING ROOM GOLF OBSTACLES & LANES ================= */}

      {/* 1. CARDBOARD CAT TUNNEL SHORTCUT (Open-ended tunnel right ahead of tee!) */}
      <group position={[-1.6, 0, 2.7]} rotation={[0, -0.45, 0]}>
        <RigidBody type="fixed" position={[-0.4, 0.28, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.08, 0.56, 1.25]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0.4, 0.28, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.08, 0.56, 1.25]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.56, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.92, 0.08, 1.28]} />
            <meshStandardMaterial map={textures.cardboard} roughness={0.85} />
          </mesh>
        </RigidBody>
      </group>

      {/* 2. TUFTED LEATHER OTTOMAN RAMP (Launches shots over the L-Couch!) */}
      <RigidBody
        type="fixed"
        position={[-0.35, 0.16, 2.3]}
        rotation={[0.26, -0.35, 0]}
        colliders="cuboid"
        userData={{ surface: 'wood' }}
      >
        <RoundedBox args={[0.98, 0.18, 0.92]} radius={0.05} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#b45309" roughness={0.5} />
        </RoundedBox>
      </RigidBody>

      {/* 3. INTERACTIVE BOARD GAMES & DOMINO ROW */}
      <BoardGameStack position={[-1.4, 0.01, 0.2]} rotation={[0, 0.35, 0]} />
      <DominoRow position={[-0.5, 0, -2.5]} rotation={[0, -0.42, 0]} count={7} spacing={0.26} />

      {/* 4. SCULPTED TUFTED L-SHAPED SECTIONAL COUCH BUNKER */}
      <group position={[-1.4, 0, 1.4]}>
        <RigidBody type="fixed" position={[0, 0.3, 1.4]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[2.1, 0.3, 0.58]} restitution={0.12} friction={1.3} />
          <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.14, 1.14]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          {[-1.34, 0, 1.34].map((cx, i) => (
            <RoundedBox
              key={i}
              position={[cx, 0.08, 0]}
              args={[1.28, 0.32, 1.08]}
              radius={0.06}
              smoothness={2}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color="#0d9488" roughness={0.88} />
            </RoundedBox>
          ))}
          <RoundedBox position={[2.02, 0.22, 0]} args={[0.26, 0.62, 1.18]} radius={0.05} smoothness={2} castShadow>
            <meshStandardMaterial color="#0f766e" roughness={0.88} />
          </RoundedBox>
        </RigidBody>

        <RigidBody type="fixed" position={[0, 0.72, 1.88]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[2.1, 0.35, 0.16]} restitution={0.14} friction={1.2} />
          {[-1.34, 0, 1.34].map((cx, i) => (
            <RoundedBox key={i} position={[cx, 0, 0]} args={[1.3, 0.68, 0.3]} radius={0.06} smoothness={2} castShadow receiveShadow>
              <meshStandardMaterial color="#0f766e" roughness={0.88} />
            </RoundedBox>
          ))}
        </RigidBody>

        <RigidBody type="fixed" position={[-1.55, 0.3, -0.25]} colliders={false} userData={{ surface: 'couch' }}>
          <CuboidCollider args={[0.58, 0.3, 1.35]} restitution={0.12} friction={1.3} />
          <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.14, 0.14, 2.66]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
          <RoundedBox position={[0, 0.08, 0]} args={[1.14, 0.32, 2.68]} radius={0.06} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#0d9488" roughness={0.88} />
          </RoundedBox>
          <RoundedBox position={[-0.56, 0.22, 0.2]} args={[0.24, 0.62, 2.25]} radius={0.05} smoothness={2} castShadow>
            <meshStandardMaterial color="#0f766e" roughness={0.88} />
          </RoundedBox>
        </RigidBody>

        {/* Throw Blanket & Accent Pillows */}
        <RoundedBox position={[1.45, 0.42, 1.15]} args={[0.65, 0.16, 0.55]} radius={0.04} smoothness={2} castShadow>
          <meshStandardMaterial color="#fef08a" roughness={0.92} />
        </RoundedBox>
        <RoundedBox position={[-1.35, 0.76, 1.54]} rotation={[0.22, 0.35, 0.12]} args={[0.44, 0.42, 0.18]} radius={0.05} smoothness={2} castShadow>
          <meshStandardMaterial color="#fbbf24" roughness={0.9} />
        </RoundedBox>
        <RoundedBox position={[1.4, 0.76, 1.54]} rotation={[0.22, -0.35, -0.12]} args={[0.44, 0.42, 0.18]} radius={0.05} smoothness={2} castShadow>
          <meshStandardMaterial color="#fb7185" roughness={0.9} />
        </RoundedBox>
      </group>

      {/* MID-CENTURY COFFEE TABLE WITH COASTERS, REMOTE, MAGAZINES & MUG */}
      <RigidBody type="fixed" position={[0.7, 0.26, 0.55]} colliders={false} userData={{ surface: 'wood' }}>
        <CuboidCollider args={[0.95, 0.26, 0.55]} />
        <RoundedBox position={[0, 0.22, 0]} args={[1.92, 0.075, 1.12]} radius={0.025} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#92400e" roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, -0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.04, 0.88]} />
          <meshStandardMaterial color="#78350f" roughness={0.5} />
        </mesh>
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
        {/* Coffee Table Props */}
        <mesh position={[-0.55, 0.27, 0.1]} rotation={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.32, 0.025, 0.42]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.35} />
        </mesh>
        <mesh position={[-0.52, 0.295, 0.08]} rotation={[0, -0.15, 0]} castShadow>
          <boxGeometry args={[0.3, 0.02, 0.4]} />
          <meshStandardMaterial color="#fb7185" roughness={0.35} />
        </mesh>
        <mesh position={[0.55, 0.28, -0.18]} rotation={[0, 0.4, 0]}>
          <boxGeometry args={[0.08, 0.025, 0.24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[0.52, 0.31, 0.24]} castShadow>
          <cylinderGeometry args={[0.055, 0.05, 0.11, 12]} />
          <meshStandardMaterial color="#facc15" roughness={0.25} />
        </mesh>
      </RigidBody>

      {/* SCULPTED WINGBACK ARMCHAIR + BOOK FUNNEL SHIELDING THE SOLO CUP */}
      <group position={[3.35, 0, -3.55]} rotation={[0, -0.55, 0]}>
        <RigidBody type="fixed" position={[0, 0.34, 0]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <RoundedBox args={[1.28, 0.42, 1.16]} radius={0.07} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#f97316" roughness={0.86} />
          </RoundedBox>
          {[-0.64, 0.64].map((ax, i) => (
            <RoundedBox key={i} position={[ax, 0.16, 0]} args={[0.2, 0.52, 1.16]} radius={0.05} smoothness={2} castShadow>
              <meshStandardMaterial color="#ea580c" roughness={0.86} />
            </RoundedBox>
          ))}
        </RigidBody>
        <RigidBody type="fixed" position={[0, 0.78, -0.46]} colliders="cuboid" userData={{ surface: 'couch' }}>
          <RoundedBox args={[1.34, 0.66, 0.28]} radius={0.06} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#ea580c" roughness={0.86} />
          </RoundedBox>
        </RigidBody>
      </group>

      {/* Hardcover Book Bank Funnel behind Solo Cup to help catch bank shots */}
      <RigidBody
        type="fixed"
        position={[5.55, 0.14, -5.85]}
        rotation={[0, -0.65, 0]}
        colliders="cuboid"
        userData={{ surface: 'wood' }}
      >
        <RoundedBox args={[1.35, 0.28, 0.14]} radius={0.02} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#2563eb" roughness={0.5} />
        </RoundedBox>
      </RigidBody>

      {/* BRICK FIREPLACE WITH FULL CHIMNEY TO CEILING, RAISED STONE HEARTH & FIREWOOD RACK */}
      <group position={[5.95, 0, -0.6]}>
        {/* Brick Surround */}
        <RigidBody type="fixed" position={[0, 0.75, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.96, 1.5, 2.74]} />
            <meshStandardMaterial map={textures.brick} roughness={0.88} />
          </mesh>
        </RigidBody>
        {/* Full Chimney Breast rising cleanly to 3.3m ceiling */}
        <RigidBody type="fixed" position={[0.1, 2.45, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.74, 1.85, 1.95]} />
            <meshStandardMaterial map={textures.brick} roughness={0.88} />
          </mesh>
        </RigidBody>
        {/* Raised Stone Hearth Bumper (Great Bank Rail!) */}
        <RigidBody type="fixed" position={[-0.72, 0.08, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[0.56, 0.16, 2.95]} radius={0.025} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
          </RoundedBox>
        </RigidBody>
        {/* Dark Hearth Opening + Glowing Logs */}
        <mesh position={[-0.45, 0.48, 0]}>
          <boxGeometry args={[0.14, 0.76, 1.38]} />
          <meshStandardMaterial color="#0f172a" roughness={0.95} />
        </mesh>
        <mesh position={[-0.48, 0.24, 0]} rotation={[0, 0.25, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 0.9, 8]} />
          <meshStandardMaterial color="#451a03" emissive="#ea580c" emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[-0.48, 0.38, 0]}>
          <coneGeometry args={[0.24, 0.42, 7]} />
          <meshStandardMaterial color="#f97316" emissive="#fbbf24" emissiveIntensity={1.55} />
        </mesh>
        <pointLight ref={fireLightRef} position={[-0.9, 0.55, 0]} color="#fb923c" intensity={1.2} distance={6.5} />
        {/* Carved Mantel Shelf */}
        <RigidBody type="fixed" position={[-0.08, 1.56, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[1.18, 0.14, 3.04]} radius={0.02} smoothness={2} castShadow>
            <meshStandardMaterial color="#713f12" roughness={0.48} />
          </RoundedBox>
        </RigidBody>
        {/* Brass Fireplace Tools & Stacked Firewood Rack */}
        <group position={[-0.65, 0.28, 1.68]}>
          {[0, 0.12, 0.24].map((ly, i) => (
            <mesh key={i} position={[0, ly, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 0.42, 8]} />
              <meshStandardMaterial color="#78350f" roughness={0.85} />
            </mesh>
          ))}
        </group>
      </group>

      {/* GOOGLY-EYED PATROLLING ROOMBA ROBOT VACUUM WITH SPINNING BRUSH */}
      <RigidBody
        ref={roombaRbRef}
        type="kinematicPosition"
        position={[0.6, 0.075, -1.5]}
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
        {/* Hilarious Googly Eyes */}
        {[-0.1, 0.1].map((ex, i) => (
          <group key={i} position={[ex, 0.078, -0.18]}>
            <mesh>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0.025, -0.02]}>
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          </group>
        ))}
        {/* Spinning Side Brush Whisker */}
        <mesh ref={brushRef} position={[0.28, -0.02, -0.22]}>
          <boxGeometry args={[0.22, 0.01, 0.025]} />
          <meshStandardMaterial color="#22c55e" />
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
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.222, 0.215, 0.09, 20]} />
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

      {/* 2. ILLUMINATED GLASS FISH TANK ($900) WITH TREASURE CHEST & BUBBLE SPARKLES */}
      <RigidBody type="fixed" position={[-1.6, 0.42, -6.7]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <RoundedBox args={[2.22, 0.84, 0.86]} radius={0.02} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#451a03" roughness={0.5} />
        </RoundedBox>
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
        <mesh position={[0, -0.37, 0]}>
          <boxGeometry args={[1.9, 0.1, 0.64]} />
          <meshStandardMaterial color="#fde68a" roughness={0.95} />
        </mesh>
        {/* Sunken Mini Treasure Chest */}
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
        <Sparkles count={18} scale={[1.6, 0.65, 0.4]} size={1.8} speed={0.45} color="#e0f2fe" />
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

      {/* 4. TALL BRASS FLOOR LAMP ($160) */}
      <DestructibleProp
        id="h2-floor-lamp"
        name="Brass Floor Lamp"
        cost={160}
        noise={35}
        position={[5.25, 0.92, 2.45]}
        colliderHalfExtents={[0.28, 0.92, 0.28]}
        isHighValue={false}
        impactSpeedThreshold={2.0}
        soundType="metal"
        shardColors={['#fbbf24', '#fef3c7', '#d97706', '#ffffff']}
        shardCount={9}
      >
        <mesh position={[0, -0.88, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.06, 16]} />
          <meshStandardMaterial color="#b45309" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.1, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.028, 1.52, 10]} />
          <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.3, 0.34, 18]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={0.6} roughness={0.55} />
        </mesh>
      </DestructibleProp>
    </group>
  );
};
