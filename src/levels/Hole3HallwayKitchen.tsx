import React, { useMemo } from 'react';
import { RoundedBox, Sparkles } from '@react-three/drei';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomCeiling, RoomDoor } from './SharedProps';
import { SunbeamShaft } from '../game/SceneEnvironment';
import { SodaCanPyramid, ToyBlockTower } from '../game/PhysicsToy';
import {
  getCardboardTexture,
  getHallwayRugTexture,
  getHardwoodTexture,
  getKitchenTileTexture,
  getPosterTexture,
  getSubwayTileTexture,
  getWallpaperTexture,
  getWindowViewTexture,
  getWoodGrainRoughnessTexture,
} from '../game/textures';

/**
 * Hole 3 — Upstairs Hallway to Kitchen Island (Par 5)
 * Epic multi-level stunt hole:
 * - Upstairs Hallway: Woven Hallway Runner Rug, Framed Family Portraits, Angled Full-Length Mirror Bank Bumper, Laundry Basket & Toy Block Chicanes
 * - Staircase Plinko Gauntlet: Crimson Stair Runner + 3 Staggered Angled Shoebox Bumpers below the sparkling Hallway Chandelier ($1,200)
 * - Full Kitchen Arena: Subway Tile Backsplash, Upper Cabinets, Stainless Range Hood & Gas Stove w/ Kettle, Dining Table & 4 Chairs Slalom, Pedal Trash Can, Sleeping Dog in Plush Bed next to Dog Water Bowl Hazard, Stainless Fridge, Soda Can Pyramid
 * - Elevated Marble Kitchen Island Finale: 3 Bar Stools, Butcher-Block Ramp, Cookbook/Rolling-Pin Chicanes, Chrome Toaster, Knife Block, Fruit Bowl, Sizzling Frying Pan Booster, Wine Glasses ($180), & Bubbling Stock Pot Cup!
 */
export const Hole3HallwayKitchen: React.FC = () => {
  const stepCount = 10;

  const textures = useMemo(
    () => ({
      hardwood: getHardwoodTexture(3, 3),
      woodRough: getWoodGrainRoughnessTexture(),
      kitchenTile: getKitchenTileTexture(),
      subwayTile: getSubwayTileTexture(),
      hallwayRug: getHallwayRugTexture(),
      wallHall: getWallpaperTexture('#fef5d4', '#f9e9b8'),
      wallKitchen: getWallpaperTexture('#e6f7ef', '#d6f0e3'),
      windowView: getWindowViewTexture(),
      cardboard: getCardboardTexture(),
      art: getPosterTexture(),
    }),
    []
  );

  return (
    <group>
      {/* ================= UPSTAIRS HALLWAY (y = 3.0, z: 3.4 .. 9.6) ================= */}
      <RigidBody
        type="fixed"
        position={[0, 2.9, 6.5]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[3.1, 0.1, 3.1]} friction={0.18} restitution={0.45} />
        <mesh receiveShadow castShadow>
          <boxGeometry args={[6.2, 0.2, 6.2]} />
          <meshStandardMaterial
            map={textures.hardwood}
            roughnessMap={textures.woodRough}
            roughness={0.3}
            metalness={0.07}
          />
        </mesh>
      </RigidBody>

      {/* Woven Crimson & Gold Hallway Runner Rug */}
      <RigidBody
        type="fixed"
        position={[0, 3.008, 6.1]}
        colliders={false}
        userData={{ surface: 'carpet', kind: 'floor' }}
      >
        <CuboidCollider args={[0.92, 0.01, 2.1]} friction={0.9} restitution={0.25} />
        <mesh receiveShadow>
          <boxGeometry args={[1.84, 0.016, 4.2]} />
          <meshStandardMaterial map={textures.hallwayRug} roughness={0.94} />
        </mesh>
      </RigidBody>

      {/* Tee Mat at top of stairs */}
      <group position={[0, 3.01, 7.35]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.04, 0.016, 0.82]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.006, 0]} receiveShadow>
          <boxGeometry args={[0.92, 0.014, 0.7]} />
          <meshStandardMaterial color="#16a34a" roughness={0.92} />
        </mesh>
      </group>

      {/* Hallway Side Bank Walls + Framed Family Portraits */}
      <DrywallWall position={[-3.1, 4.35, 6.5]} size={[0.2, 2.7, 6.4]} map={textures.wallHall} />
      <DrywallWall position={[3.1, 4.35, 6.5]} size={[0.2, 2.7, 6.4]} map={textures.wallHall} />
      <DrywallWall position={[0, 4.35, 9.6]} size={[6.4, 2.7, 0.2]} map={textures.wallHall} />

      {[5.2, 6.8].map((pz, i) => (
        <group key={i} position={[2.97, 4.35, pz]}>
          <mesh castShadow>
            <boxGeometry args={[0.05, 0.72, 0.56]} />
            <meshStandardMaterial color="#78350f" roughness={0.45} />
          </mesh>
          <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.44, 0.6]} />
            <meshStandardMaterial map={textures.art} />
          </mesh>
        </group>
      ))}

      {/* Angled Full-Length Hallway Mirror Bank Bumper */}
      <RigidBody
        type="fixed"
        position={[-2.62, 3.88, 4.75]}
        rotation={[0, 0.42, 0]}
        colliders="cuboid"
        userData={{ surface: 'wood' }}
      >
        <RoundedBox args={[0.1, 1.56, 0.72]} radius={0.02} smoothness={2} castShadow>
          <meshStandardMaterial color="#92400e" roughness={0.45} />
        </RoundedBox>
        <mesh position={[0.055, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.58, 1.4]} />
          <meshStandardMaterial color="#e0f2fe" metalness={0.95} roughness={0.08} />
        </mesh>
      </RigidBody>

      {/* Hallway Laundry Basket Obstacle & Toy Block Chicanes framing stairs */}
      <RigidBody type="fixed" position={[2.15, 3.24, 5.2]} colliders="cuboid" userData={{ surface: 'couch' }}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.3, 0.46, 16]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.7} />
        </mesh>
      </RigidBody>
      <ToyBlockTower position={[-1.08, 3.0, 4.4]} />
      <ToyBlockTower position={[1.08, 3.0, 4.4]} />

      {/* Turned Wooden Banisters & Newel Posts */}
      {[-2.35, 2.35].map((bx, sideIdx) => (
        <RigidBody
          key={sideIdx}
          type="fixed"
          position={[bx, 3.55, 3.5]}
          colliders={false}
          userData={{ surface: 'wood' }}
        >
          <CuboidCollider args={[0.72, 0.45, 0.08]} />
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[1.48, 0.09, 0.14]} />
            <meshStandardMaterial color="#78350f" roughness={0.48} />
          </mesh>
          {[-0.55, -0.25, 0.05, 0.35, 0.6].map((ox, i) => (
            <mesh key={i} position={[ox, 0, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.028, 0.84, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[sideIdx === 0 ? 0.68 : -0.68, 0.04, 0]} castShadow>
            <boxGeometry args={[0.14, 0.96, 0.14]} />
            <meshStandardMaterial color="#78350f" roughness={0.5} />
          </mesh>
        </RigidBody>
      ))}

      {/* ================= STAIRCASE PLINKO GAUNTLET (z: 3.4 -> -1.0) ================= */}
      {Array.from({ length: stepCount }).map((_, i) => {
        const frac = i / stepCount;
        const y = 2.85 - frac * 2.85;
        const z = 3.2 - frac * 4.1;
        return (
          <group key={i} position={[0, y, z]}>
            <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.1, 0.24, 0.46]} />
              <meshStandardMaterial color="#ffffff" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.12, 0.01]} castShadow receiveShadow>
              <boxGeometry args={[3.14, 0.05, 0.5]} />
              <meshStandardMaterial color="#92400e" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.15, 0.01]} receiveShadow>
              <boxGeometry args={[1.38, 0.016, 0.48]} />
              <meshStandardMaterial color="#be123c" roughness={0.92} />
            </mesh>
          </group>
        );
      })}

      {/* Smoothly Playable Sloped Stair Collider */}
      <RigidBody
        type="fixed"
        position={[0, 1.44, 1.2]}
        rotation={[0.585, 0, 0]}
        colliders={false}
        userData={{ surface: 'wood', kind: 'stairs' }}
      >
        <CuboidCollider args={[1.56, 0.12, 2.65]} friction={0.22} restitution={0.52} />
      </RigidBody>

      {/* 3 Staggered Angled Shoebox Bank Bumpers on the Staircase! */}
      {[
        { pos: [-0.82, 2.25, 2.2], rot: [0.58, 0.38, 0] as [number, number, number], col: '#ef4444' },
        { pos: [0.78, 1.56, 1.25], rot: [0.58, -0.42, 0] as [number, number, number], col: '#3b82f6' },
        { pos: [-0.72, 0.86, 0.3], rot: [0.58, 0.35, 0] as [number, number, number], col: '#facc15' },
      ].map((sb, i) => (
        <RigidBody
          key={i}
          type="fixed"
          position={sb.pos as [number, number, number]}
          rotation={sb.rot}
          colliders="cuboid"
          userData={{ surface: 'wood' }}
        >
          <RoundedBox args={[0.62, 0.22, 0.34]} radius={0.02} smoothness={2} castShadow>
            <meshStandardMaterial color={sb.col} roughness={0.55} />
          </RoundedBox>
        </RigidBody>
      ))}

      {/* Staircase Side Guard Walls */}
      <RigidBody type="fixed" position={[-1.68, 2.2, 1.2]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.8, 4.7]} />
          <meshStandardMaterial color="#78350f" roughness={0.52} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" position={[1.68, 2.2, 1.2]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.8, 4.7]} />
          <meshStandardMaterial color="#78350f" roughness={0.52} />
        </mesh>
      </RigidBody>

      {/* ================= TILED KITCHEN ARENA (y = 0.0, z: -1.0 .. -10.5) ================= */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, -5.0]}
        colliders={false}
        userData={{ surface: 'tile', kind: 'floor' }}
      >
        <CuboidCollider args={[6.6, 0.1, 5.8]} friction={0.12} restitution={0.52} />
        <mesh receiveShadow>
          <boxGeometry args={[13.2, 0.2, 11.6]} />
          <meshStandardMaterial map={textures.kitchenTile} roughness={0.18} metalness={0.08} />
        </mesh>
      </RigidBody>

      {/* Sunlit High Ceiling over Hallway & Kitchen (5.7m) */}
      <RoomCeiling position={[0, 5.8, 0]} size={[13.2, 0.2, 21.2]} />

      {/* Kitchen Outer Walls */}
      <DrywallWall position={[0, 2.85, -10.5]} size={[13.2, 5.7, 0.2]} map={textures.wallKitchen} />
      <DrywallWall position={[-6.5, 2.85, -4.8]} size={[0.2, 5.7, 11.6]} map={textures.wallKitchen} />
      <DrywallWall position={[6.5, 2.85, -4.8]} size={[0.2, 5.7, 11.6]} map={textures.wallKitchen} />

      {/* Subway Tile Backsplash across Back Counter Wall */}
      <mesh position={[0, 1.65, -10.36]}>
        <planeGeometry args={[12.4, 1.45]} />
        <meshStandardMaterial map={textures.subwayTile} roughness={0.18} metalness={0.08} />
      </mesh>

      {/* Kitchen Door */}
      <RoomDoor position={[-6.36, 0, -4.5]} rotation={[0, Math.PI / 2, 0]} />

      {/* Volumetric Sunbeam pouring through Kitchen Window */}
      <SunbeamShaft
        position={[1.6, 2.1, -9.2]}
        rotation={[0.55, 0, -0.18]}
        width={2.5}
        height={1.4}
        length={4.2}
        opacity={0.22}
      />

      {/* Back Kitchen Shaker Cabinets, Marble Counter, Upper Cabinets & Gas Stove */}
      <RigidBody type="fixed" position={[0, 0.46, -9.85]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[12.4, 0.92, 1.0]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.42} />
        </mesh>
        {[-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8].map((cx, i) => (
          <group key={i} position={[cx, 0, 0.51]}>
            <mesh>
              <boxGeometry args={[1.38, 0.72, 0.025]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.26, 0.025]}>
              <boxGeometry args={[0.24, 0.03, 0.03]} />
              <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </RigidBody>
      <mesh position={[0, 0.95, -9.85]} receiveShadow>
        <boxGeometry args={[12.5, 0.07, 1.08]} />
        <meshStandardMaterial color="#334155" roughness={0.22} metalness={0.12} />
      </mesh>

      {/* Upper Kitchen Wall Cabinets flanking Kitchen Window */}
      {[-4.8, -1.0, 4.4].map((ux, i) => (
        <mesh key={i} position={[ux, 3.05, -9.98]} castShadow>
          <boxGeometry args={[1.95, 1.15, 0.65]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.42} />
        </mesh>
      ))}

      {/* Stainless Range Hood & Gas Stove with Glowing Blue Burners & Copper Kettle */}
      <group position={[-2.9, 0, -9.82]}>
        <mesh position={[0, 0.48, 0.04]} castShadow>
          <boxGeometry args={[1.25, 0.96, 1.04]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.56, 0.58]}>
          <boxGeometry args={[0.88, 0.46, 0.03]} />
          <meshStandardMaterial color="#0f172a" roughness={0.15} />
        </mesh>
        {/* Glowing Blue Gas Burners */}
        {[-0.28, 0.28].map((bx, i) => (
          <mesh key={i} position={[bx, 0.98, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.09, 0.13, 18]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        ))}
        {/* Copper Tea Kettle */}
        <mesh position={[0.28, 1.12, 0.1]} castShadow>
          <sphereGeometry args={[0.14, 14, 12]} />
          <meshStandardMaterial color="#ea580c" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Range Hood */}
        <mesh position={[0, 2.38, -0.05]} castShadow>
          <coneGeometry args={[0.72, 0.58, 4]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
        </mesh>
      </group>

      {/* Arched Kitchen Sink Faucet & Potted Basil below Kitchen Window */}
      <group position={[1.6, 0.99, -9.82]}>
        <mesh>
          <boxGeometry args={[1.1, 0.03, 0.62]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.22, -0.32]} castShadow>
          <cylinderGeometry args={[0.025, 0.028, 0.42, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.42, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.1, 0.022, 8, 14, Math.PI]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
        </mesh>
        {/* Windowsill Basil Herb Pot */}
        <group position={[0.85, 0.08, -0.28]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.08, 0.14, 10]} />
            <meshStandardMaterial color="#d97706" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <dodecahedronGeometry args={[0.12]} />
            <meshStandardMaterial color="#16a34a" roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Stainless Steel Refrigerator with Colorful Kid Magnets & Drawings */}
      <RigidBody type="fixed" position={[-5.75, 1.15, -8.8]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <RoundedBox args={[1.16, 2.32, 1.26]} radius={0.04} smoothness={2} castShadow receiveShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.24} />
        </RoundedBox>
        <mesh position={[0.59, 0.45, 0.34]}>
          <boxGeometry args={[0.045, 0.62, 0.05]} />
          <meshStandardMaterial color="#475569" metalness={0.85} />
        </mesh>
        <mesh position={[0.59, -0.42, 0.34]}>
          <boxGeometry args={[0.045, 0.48, 0.05]} />
          <meshStandardMaterial color="#475569" metalness={0.85} />
        </mesh>
        <mesh position={[0.59, 0.45, -0.15]}>
          <boxGeometry args={[0.015, 0.34, 0.28]} />
          <meshStandardMaterial color="#fffbeb" />
        </mesh>
        <mesh position={[0.6, 0.56, -0.15]}>
          <boxGeometry args={[0.02, 0.07, 0.07]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </RigidBody>

      {/* BREAKFAST DINING TABLE & 4 CHAIRS SLALOM (Left Kitchen Floor) */}
      <group position={[-4.2, 0, -5.8]}>
        <RigidBody type="fixed" position={[0, 0.38, 0]} colliders={false} userData={{ surface: 'wood' }}>
          <CuboidCollider args={[0.92, 0.38, 0.62]} />
          <RoundedBox position={[0, 0.35, 0]} args={[1.84, 0.07, 1.24]} radius={0.02} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#b45309" roughness={0.42} />
          </RoundedBox>
          {[
            [-0.78, -0.02, -0.48],
            [0.78, -0.02, -0.48],
            [-0.78, -0.02, 0.48],
            [0.78, -0.02, 0.48],
          ].map((lp, i) => (
            <mesh key={i} position={lp as [number, number, number]} castShadow>
              <cylinderGeometry args={[0.04, 0.03, 0.72, 8]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          ))}
        </RigidBody>
        {/* 4 Dining Chairs */}
        {[
          { p: [-0.45, 0, 0.78], r: Math.PI },
          { p: [0.45, 0, 0.78], r: Math.PI },
          { p: [-0.45, 0, -0.78], r: 0 },
          { p: [0.45, 0, -0.78], r: 0 },
        ].map((ch, i) => (
          <group key={i} position={ch.p as [number, number, number]} rotation={[0, ch.r, 0]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[0.42, 0.05, 0.42]} />
              <meshStandardMaterial color="#92400e" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.68, -0.18]} castShadow>
              <boxGeometry args={[0.42, 0.46, 0.05]} />
              <meshStandardMaterial color="#78350f" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Stainless Pedal Trash Can Bumper & Soda Can Pyramid on Open Kitchen Floor */}
      <RigidBody type="fixed" position={[-5.65, 0.36, -2.5]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.24, 0.72, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
      </RigidBody>
      <SodaCanPyramid position={[3.9, 0.02, -3.5]} rotation={[0, -0.35, 0]} />

      {/* Warm Brass Island Pendant Lights */}
      {[0.6, 2.4].map((px, i) => (
        <group key={i} position={[px, 4.1, -6.9]}>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 1.7, 8]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh castShadow>
            <coneGeometry args={[0.28, 0.26, 16]} />
            <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.11, 0]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#fefce8" emissive="#fde047" emissiveIntensity={1.25} />
          </mesh>
        </group>
      ))}

      {/* SLEEPING DOG IN PLUSH BED BESIDE DOG WATER BOWL HAZARD */}
      <group position={[-3.3, 0, -2.85]} rotation={[0, 0.45, 0]}>
        <RigidBody type="fixed" position={[0, 0.1, 0]} colliders="cuboid" userData={{ surface: 'bed' }}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.62, 0.66, 0.16, 20]} />
            <meshStandardMaterial color="#fb923c" roughness={0.92} />
          </mesh>
          {/* Cute Curled Golden Pup */}
          <mesh position={[0, 0.12, 0]} scale={[1.2, 0.75, 0.9]} castShadow>
            <sphereGeometry args={[0.3, 14, 12]} />
            <meshStandardMaterial color="#d97706" roughness={0.88} />
          </mesh>
          <mesh position={[0.24, 0.2, 0.12]} castShadow>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.88} />
          </mesh>
        </RigidBody>
      </group>

      {/* DOG WATER BOWL HAZARD (+1 Stroke & Reset!) */}
      <group position={[-2.0, 0, -3.2]}>
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.55, 1.35]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.64, 0.2, 22]} />
          <meshStandardMaterial color="#dc2626" roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.49, 0.49, 0.08, 22]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.45} roughness={0.08} />
        </mesh>
        <RigidBody type="fixed" position={[0, 0.16, 0]} colliders={false} userData={{ kind: 'water', surface: 'water' }}>
          <CylinderCollider args={[0.16, 0.5]} sensor />
        </RigidBody>
      </group>

      {/* ================= ELEVATED MARBLE KITCHEN ISLAND FINALE ================= */}
      <group position={[1.5, 0, -6.9]}>
        <RigidBody type="fixed" position={[0, 0.46, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.9, 0.92, 2.35]} />
            <meshStandardMaterial color="#1e3a5f" roughness={0.45} />
          </mesh>
        </RigidBody>
        {/* Overhanging White Marble Countertop */}
        <RigidBody type="fixed" position={[0, 0.95, 0]} colliders="cuboid" userData={{ surface: 'tile' }}>
          <RoundedBox args={[4.16, 0.08, 2.6]} radius={0.02} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.16} metalness={0.08} />
          </RoundedBox>
        </RigidBody>

        {/* 3 Sleek Breakfast Bar Stools tucked on front-right overhang (ramp left completely open!) */}
        {[0.8, 1.55, 2.35].map((sx, i) => (
          <group key={i} position={[sx - 0.6, 0, 1.48]}>
            <mesh position={[0, 0.34, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 0.68, 10]} />
              <meshStandardMaterial color="#1e293b" metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.68, 0]} castShadow>
              <cylinderGeometry args={[0.21, 0.19, 0.07, 16]} />
              <meshStandardMaterial color="#d97706" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.2, 0.22, 0.04, 14]} />
              <meshStandardMaterial color="#334155" metalness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Wooden Cutting-Board Ramp up onto Island */}
        <RigidBody
          type="fixed"
          position={[-0.65, 0.46, 2.08]}
          rotation={[0.46, 0, 0]}
          colliders="cuboid"
          userData={{ surface: 'wood' }}
        >
          <RoundedBox args={[1.65, 0.08, 2.15]} radius={0.02} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#d97706" roughness={0.48} />
          </RoundedBox>
        </RigidBody>

        {/* Subtle Wooden Spice-Rack Backstop along rear island edge */}
        <RigidBody type="fixed" position={[0.4, 1.12, -1.22]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[3.2, 0.26, 0.1]} radius={0.02} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color="#92400e" roughness={0.52} />
          </RoundedBox>
        </RigidBody>

        {/* Countertop Chicanes & Storytelling Props (Cookbook, Rolling Pin, Toaster, Knife Block, Fruit Bowl) */}
        <RigidBody type="fixed" position={[-0.45, 1.04, -0.55]} rotation={[0, 0.35, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <RoundedBox args={[0.42, 0.08, 0.34]} radius={0.015} smoothness={2} castShadow>
            <meshStandardMaterial color="#e11d48" roughness={0.5} />
          </RoundedBox>
        </RigidBody>
        <RigidBody type="fixed" position={[-0.4, 1.03, 0.32]} rotation={[0, -0.5, Math.PI / 2]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow>
            <cylinderGeometry args={[0.042, 0.042, 0.48, 12]} />
            <meshStandardMaterial color="#b45309" roughness={0.5} />
          </mesh>
        </RigidBody>
        {/* Chrome Toaster & Knife Block */}
        <mesh position={[1.55, 1.1, -0.78]} castShadow>
          <boxGeometry args={[0.28, 0.22, 0.2]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
        </mesh>
        <mesh position={[1.65, 1.13, 0.38]} rotation={[0, -0.3, 0.22]} castShadow>
          <boxGeometry args={[0.2, 0.28, 0.18]} />
          <meshStandardMaterial color="#92400e" roughness={0.5} />
        </mesh>
        {/* Colorful Fruit Bowl */}
        <group position={[1.45, 1.08, 0.85]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.22, 0.12, 0.12, 16]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.25} />
          </mesh>
          <mesh position={[-0.06, 0.08, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#ef4444" roughness={0.4} />
          </mesh>
          <mesh position={[0.06, 0.08, 0.04]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#f97316" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.1, -0.06]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#22c55e" roughness={0.4} />
          </mesh>
        </group>

        {/* SIZZLING CAST-IRON FRYING PAN RICOCHET BOOSTER (Restitution > 1.35 + Steam Sparkles!) */}
        <RigidBody
          type="fixed"
          position={[-1.4, 1.03, 0.72]}
          colliders={false}
          userData={{ surface: 'frying_pan', kind: 'booster' }}
        >
          <CylinderCollider args={[0.06, 0.42]} restitution={1.45} friction={0.05} />
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.38, 0.09, 22]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[-0.52, 0.02, 0.25]} rotation={[0, -0.45, 0]} castShadow>
            <boxGeometry args={[0.52, 0.04, 0.085]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
          </mesh>
          <Sparkles position={[0, 0.22, 0]} count={10} scale={[0.5, 0.3, 0.5]} size={1.5} speed={0.5} color="#ffffff" />
        </RigidBody>

        {/* CUP: BUBBLING STAINLESS STEEL STOCK POT */}
        <group position={[0.5, 0.99, -0.2]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.36, 0.44, 24, 1, true]} />
            <meshStandardMaterial
              color="#e2e8f0"
              metalness={0.88}
              roughness={0.16}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.05, 22]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[-0.41, 0.32, 0]}>
            <boxGeometry args={[0.1, 0.045, 0.16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} />
          </mesh>
          <mesh position={[0.41, 0.32, 0]}>
            <boxGeometry args={[0.1, 0.045, 0.16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} />
          </mesh>
          <Sparkles position={[0, 0.55, 0]} count={12} scale={[0.45, 0.4, 0.45]} size={1.6} speed={0.4} color="#fef3c7" />

          <RigidBody type="fixed" position={[0, 0.2, 0]} colliders={false} userData={{ kind: 'cup' }}>
            <CylinderCollider args={[0.24, 0.35]} sensor />
          </RigidBody>
          <CupMarkerFlag position={[0, 0.44, 0]} ringRadius={0.4} />
        </group>
      </group>

      {/* ================= BREAKABLES ================= */}

      {/* 1. ORNATE HALLWAY CHANDELIER ($1,200) */}
      <DestructibleProp
        id="h3-chandelier"
        name="Hallway Chandelier"
        cost={1200}
        noise={65}
        position={[0, 4.58, 4.2]}
        colliderHalfExtents={[0.88, 0.56, 0.88]}
        isHighValue={true}
        impactSpeedThreshold={2.2}
        soundType="glass"
        shardColors={['#fde047', '#fef9c3', '#e0f2fe', '#ffffff', '#f59e0b']}
        shardCount={14}
      >
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 1.15, 10]} />
          <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.72, 0.055, 12, 24]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.2} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i * Math.PI * 2) / 6;
          return (
            <group key={i} position={[Math.cos(a) * 0.72, 0.1, Math.sin(a) * 0.72]}>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.14, 8]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 0.18, 0]}>
                <octahedronGeometry args={[0.1]} />
                <meshStandardMaterial
                  color="#fef9c3"
                  emissive="#fde047"
                  emissiveIntensity={1.2}
                  roughness={0.1}
                />
              </mesh>
            </group>
          );
        })}
      </DestructibleProp>

      {/* 2. SUNNY KITCHEN WINDOW ($700) */}
      <DestructibleProp
        id="h3-kitchen-window"
        name="Kitchen Window"
        cost={700}
        noise={65}
        position={[1.6, 2.05, -10.32]}
        colliderHalfExtents={[1.35, 0.78, 0.14]}
        isHighValue={true}
        impactSpeedThreshold={2.3}
        soundType="glass"
        shardColors={['#bae6fd', '#e0f2fe', '#7dd3fc', '#ffffff']}
        shardCount={12}
      >
        <mesh>
          <boxGeometry args={[2.68, 1.54, 0.12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.065]}>
          <planeGeometry args={[2.46, 1.32]} />
          <meshStandardMaterial
            map={textures.windowView}
            emissiveMap={textures.windowView}
            emissive="#ffffff"
            emissiveIntensity={0.38}
            roughness={0.08}
          />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[0.055, 1.36, 0.03]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[2.48, 0.055, 0.03]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </DestructibleProp>

      {/* 3. CRYSTAL WINE GLASSES ($180) */}
      <DestructibleProp
        id="h3-wine-glasses"
        name="Crystal Wine Glasses"
        cost={180}
        noise={45}
        position={[0.45, 1.2, -7.65]}
        colliderHalfExtents={[0.38, 0.24, 0.22]}
        isHighValue={false}
        impactSpeedThreshold={1.8}
        soundType="glass"
        shardColors={['#e0f2fe', '#ffffff', '#f43f5e', '#bae6fd']}
        shardCount={9}
      >
        {[-0.22, 0, 0.22].map((ox, idx) => (
          <group key={idx} position={[ox, 0, 0]}>
            <mesh position={[0, -0.14, 0]}>
              <cylinderGeometry args={[0.072, 0.072, 0.018, 14]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={0.85} roughness={0.1} />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.18, 10]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={0.85} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.078, 0.042, 0.16, 14]} />
              <meshStandardMaterial
                color={idx === 1 ? '#fb7185' : '#e0f2fe'}
                transparent
                opacity={0.78}
                roughness={0.08}
              />
            </mesh>
          </group>
        ))}
      </DestructibleProp>
    </group>
  );
};
