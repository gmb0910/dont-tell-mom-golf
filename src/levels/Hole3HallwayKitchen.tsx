import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomCeiling, RoomDoor } from './SharedProps';
import { FloorSunPool, SunbeamShaft } from '../game/SceneEnvironment';
import { SodaCanPyramid, ToyBlockTower } from '../game/PhysicsToy';
import { useGameStore } from '../game/useGameStore';
import {
  getCardboardTexture,
  getHallwayRugTexture,
  getHardwoodTexture,
  getKitchenTileTexture,
  getMarbleTexture,
  getPosterTexture,
  getSubwayTileTexture,
  getWainscotWallTexture,
  getWickerTexture,
  getWindowViewTexture,
  getWoodGrainRoughnessTexture,
} from '../game/textures';

/**
 * Hole 3 — Upstairs Hallway to Kitchen Island (Par 5)
 * Tightened multi-level suburban stunt course:
 * - Upstairs Hallway (y=3.0, 4.8m wide): Crimson Runner Rug, Mirror Bank, Laundry Basket & Toy Block Chicanes, Chandelier ($1,200)
 * - Grand Plinko Staircase: Crimson Carpet Runner + 4 Staggered Angled Shoebox/Toy Plinko Bumpers
 * - Kitchen Arena (10.2m wide): Checkered Tile, Dining Table & 4 Chairs, Rolling Kitchen Utility Cart, Patrolling Kitchen Roomba (z=-2.35), Dog Water Bowl Hazard, Pedal Trash Can & Soda Can Pyramid, Window ($700)
 * - Veined Carrara Marble Island Finale: Butcher-Block Ramp, Cookbook/Rolling Pin Chicanes, Cast-Iron Frying Pan Booster, Wine Glasses ($180), & Bubbling Stock Pot Cup!
 */
export const Hole3HallwayKitchen: React.FC = () => {
  const stepCount = 10;
  const kitchenRoombaRef = useRef<RapierRigidBody>(null);
  const brushRef = useRef<THREE.Mesh>(null);
  const patrolRef = useRef(0);

  const textures = useMemo(
    () => ({
      hardwood: getHardwoodTexture(3, 3),
      woodRough: getWoodGrainRoughnessTexture(),
      kitchenTile: getKitchenTileTexture(),
      subwayTile: getSubwayTileTexture(),
      hallwayRug: getHallwayRugTexture(),
      marble: getMarbleTexture(),
      wicker: getWickerTexture(),
      wallHall: getWainscotWallTexture('#f3e7c6', '#eaddb5', '#f8fafc'),
      wallKitchen: getWainscotWallTexture('#dceee5', '#e8f5ee', '#f8fafc'),
      windowView: getWindowViewTexture(),
      cardboard: getCardboardTexture(),
      art: getPosterTexture(),
    }),
    []
  );

  useFrame((_, rawDelta) => {
    const timeScale = useGameStore.getState().timeScale;
    const dt = Math.min(rawDelta, 0.05) * timeScale;
    patrolRef.current += dt;
    const t = patrolRef.current;

    if (kitchenRoombaRef.current) {
      const rx = 1.0 + Math.sin(t * 0.95) * 1.9;
      const rz = -2.35 + Math.cos(t * 1.3) * 0.2;
      kitchenRoombaRef.current.setNextKinematicTranslation({ x: rx, y: 0.075, z: rz });
    }
    if (brushRef.current) {
      brushRef.current.rotation.y += dt * 11;
    }
  });

  return (
    <group>
      {/* ================= UPSTAIRS HALLWAY (y = 3.0, x: -2.5..+2.5, z: 3.0..8.3) ================= */}
      <RigidBody
        type="fixed"
        position={[0, 2.9, 5.65]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[2.5, 0.1, 2.65]} friction={0.18} restitution={0.45} />
        <mesh receiveShadow castShadow>
          <boxGeometry args={[5.0, 0.2, 5.3]} />
          <meshStandardMaterial
            map={textures.hardwood}
            roughnessMap={textures.woodRough}
            roughness={0.3}
            metalness={0.06}
          />
        </mesh>
      </RigidBody>

      {/* Crimson & Gold Hallway Runner Rug */}
      <RigidBody
        type="fixed"
        position={[0, 3.008, 5.35]}
        colliders={false}
        userData={{ surface: 'carpet', kind: 'floor' }}
      >
        <CuboidCollider args={[0.82, 0.01, 1.7]} friction={0.85} restitution={0.25} />
        <mesh receiveShadow>
          <boxGeometry args={[1.64, 0.016, 3.4]} />
          <meshStandardMaterial map={textures.hallwayRug} roughness={0.94} />
        </mesh>
      </RigidBody>

      {/* Tee Mat at [0, 3.01, 6.45] */}
      <group position={[0, 3.01, 6.45]}>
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

      {/* Wainscoted Hallway Bank Walls */}
      <DrywallWall position={[-2.5, 4.3, 5.65]} size={[0.2, 2.6, 5.3]} map={textures.wallHall} />
      <DrywallWall position={[2.5, 4.3, 5.65]} size={[0.2, 2.6, 5.3]} map={textures.wallHall} />
      <DrywallWall position={[0, 4.3, 8.3]} size={[5.2, 2.6, 0.2]} map={textures.wallHall} />

      {[4.8, 6.2].map((pz, i) => (
        <group key={i} position={[2.37, 4.35, pz]}>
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
        position={[-2.08, 3.88, 4.45]}
        rotation={[0, 0.42, 0]}
        colliders="cuboid"
        userData={{ surface: 'wood' }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.1, 1.56, 0.72]} />
          <meshStandardMaterial color="#92400e" roughness={0.45} />
        </mesh>
        <mesh position={[0.055, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.58, 1.4]} />
          <meshStandardMaterial color="#e0f2fe" metalness={0.95} roughness={0.08} />
        </mesh>
      </RigidBody>

      {/* Woven Laundry Basket overflowing with colorful folded towels */}
      <group position={[1.82, 3.0, 5.05]}>
        <RigidBody type="fixed" position={[0, 0.24, 0]} colliders={false} userData={{ surface: 'couch' }}>
          <CylinderCollider args={[0.24, 0.36]} restitution={0.18} friction={1.1} />
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.36, 0.28, 0.46, 16]} />
            <meshStandardMaterial map={textures.wicker} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.23, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.028, 8, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>
          <mesh position={[-0.1, 0.26, 0.06]} rotation={[0.2, 0.4, 0.15]} castShadow>
            <boxGeometry args={[0.28, 0.12, 0.22]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.9} />
          </mesh>
          <mesh position={[0.12, 0.28, -0.06]} rotation={[-0.15, -0.3, -0.2]} castShadow>
            <boxGeometry args={[0.26, 0.11, 0.2]} />
            <meshStandardMaterial color="#fb7185" roughness={0.9} />
          </mesh>
          <mesh position={[0.02, 0.32, 0.04]} rotation={[0.1, 0.2, -0.1]} castShadow>
            <boxGeometry args={[0.22, 0.09, 0.18]} />
            <meshStandardMaterial color="#facc15" roughness={0.9} />
          </mesh>
        </RigidBody>
      </group>
      <ToyBlockTower position={[-1.05, 3.0, 3.95]} />
      <ToyBlockTower position={[1.05, 3.0, 3.95]} />

      {/* Turned Wooden Hallway Banisters & Newel Posts joining seamlessly to walls */}
      {[-1.98, 1.98].map((bx, sideIdx) => (
        <RigidBody
          key={sideIdx}
          type="fixed"
          position={[bx, 3.45, 3.02]}
          colliders={false}
          userData={{ surface: 'wood' }}
        >
          <CuboidCollider args={[0.48, 0.45, 0.08]} />
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[0.96, 0.08, 0.13]} />
            <meshStandardMaterial color="#78350f" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.41, 0]}>
            <boxGeometry args={[0.96, 0.07, 0.12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>
          {[-0.32, -0.1, 0.12, 0.32].map((ox, i) => (
            <mesh key={i} position={[ox, 0.02, 0]} castShadow>
              <cylinderGeometry args={[0.024, 0.026, 0.82, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.45} />
            </mesh>
          ))}
          {/* Square Craftsman Oak Newel Post at Stair Edge */}
          <mesh position={[sideIdx === 0 ? 0.44 : -0.44, 0.06, 0]} castShadow>
            <boxGeometry args={[0.14, 0.98, 0.14]} />
            <meshStandardMaterial color="#78350f" roughness={0.48} />
          </mesh>
          <mesh position={[sideIdx === 0 ? 0.44 : -0.44, 0.57, 0]} castShadow>
            <boxGeometry args={[0.18, 0.05, 0.18]} />
            <meshStandardMaterial color="#92400e" roughness={0.42} />
          </mesh>
        </RigidBody>
      ))}

      {/* ================= GRAND PLINKO STAIRCASE (z: 3.0 -> -1.0) ================= */}
      {Array.from({ length: stepCount }).map((_, i) => {
        const frac = i / stepCount;
        const y = 2.85 - frac * 2.85;
        const z = 2.8 - frac * 3.6;
        return (
          <group key={i} position={[0, y, z]}>
            <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.9, 0.24, 0.42]} />
              <meshStandardMaterial color="#ffffff" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.12, 0.01]} castShadow receiveShadow>
              <boxGeometry args={[2.94, 0.05, 0.46]} />
              <meshStandardMaterial color="#92400e" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.15, 0.01]} receiveShadow>
              <boxGeometry args={[1.32, 0.016, 0.44]} />
              <meshStandardMaterial color="#be123c" roughness={0.92} />
            </mesh>
          </group>
        );
      })}

      {/* Smooth Playable Sloped Stair Collider */}
      <RigidBody
        type="fixed"
        position={[0, 1.43, 0.98]}
        rotation={[0.62, 0, 0]}
        colliders={false}
        userData={{ surface: 'wood', kind: 'stairs' }}
      >
        <CuboidCollider args={[1.46, 0.12, 2.45]} friction={0.2} restitution={0.5} />
      </RigidBody>

      {/* 4 Staggered Angled Shoebox / Toy Plinko Bumpers on Staircase */}
      {[
        { pos: [-0.76, 2.38, 2.15], rot: [0.62, 0.36, 0] as [number, number, number], col: '#ef4444' },
        { pos: [0.74, 1.82, 1.45], rot: [0.62, -0.4, 0] as [number, number, number], col: '#3b82f6' },
        { pos: [-0.68, 1.26, 0.72], rot: [0.62, 0.36, 0] as [number, number, number], col: '#facc15' },
        { pos: [0.62, 0.72, 0.02], rot: [0.62, -0.34, 0] as [number, number, number], col: '#14b8a6' },
      ].map((sb, i) => (
        <RigidBody
          key={i}
          type="fixed"
          position={sb.pos as [number, number, number]}
          rotation={sb.rot}
          colliders="cuboid"
          userData={{ surface: 'wood' }}
        >
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.22, 0.32]} />
            <meshStandardMaterial color={sb.col} roughness={0.52} />
          </mesh>
        </RigidBody>
      ))}

      {/* Sleek Sloped Staircase Knee-Walls & Oak Handrail Caps (No awkward boxy protrusions!) */}
      {[-1.54, 1.54].map((gx, i) => (
        <RigidBody
          key={i}
          type="fixed"
          position={[gx, 1.72, 1.0]}
          rotation={[0.62, 0, 0]}
          colliders={false}
          userData={{ surface: 'wood' }}
        >
          <CuboidCollider args={[0.09, 0.62, 2.45]} />
          {/* Crisp white craftsman knee-wall panel */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.92, 4.7]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </mesh>
          {/* Warm oak handrail cap flush along top */}
          <mesh position={[0, 0.49, 0]} castShadow>
            <boxGeometry args={[0.18, 0.08, 4.74]} />
            <meshStandardMaterial color="#78350f" roughness={0.44} />
          </mesh>
        </RigidBody>
      ))}

      {/* ================= CHECKERED TILED KITCHEN ARENA (y = 0.0, x: -5.1..+5.1, z: -9.3..0.0) ================= */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, -4.4]}
        colliders={false}
        userData={{ surface: 'tile', kind: 'floor' }}
      >
        <CuboidCollider args={[5.2, 0.1, 5.1]} friction={0.12} restitution={0.52} />
        <mesh receiveShadow>
          <boxGeometry args={[10.4, 0.2, 10.2]} />
          <meshStandardMaterial map={textures.kitchenTile} roughness={0.18} metalness={0.08} />
        </mesh>
      </RigidBody>

      {/* Window Sun Pool on Kitchen Tile */}
      <FloorSunPool position={[1.25, 0.016, -7.8]} size={[2.4, 1.9]} color="#fff7db" opacity={0.28} />

      {/* Sunlit High Ceiling (5.5m) & Wainscoted Kitchen Outer Walls */}
      <RoomCeiling position={[0, 5.58, -0.45]} size={[10.6, 0.18, 18.1]} />
      <DrywallWall position={[0, 2.75, -9.3]} size={[10.4, 5.5, 0.2]} map={textures.wallKitchen} />
      <DrywallWall position={[-5.1, 2.75, -4.4]} size={[0.2, 5.5, 10.2]} map={textures.wallKitchen} />
      <DrywallWall position={[5.1, 2.75, -4.4]} size={[0.2, 5.5, 10.2]} map={textures.wallKitchen} />
      <DrywallWall position={[-3.35, 2.75, 0.7]} size={[3.5, 5.5, 0.2]} map={textures.wallKitchen} />
      <DrywallWall position={[3.35, 2.75, 0.7]} size={[3.5, 5.5, 0.2]} map={textures.wallKitchen} />

      {/* Subway Tile Backsplash */}
      <mesh position={[0, 1.65, -9.16]}>
        <planeGeometry args={[9.8, 1.45]} />
        <meshStandardMaterial map={textures.subwayTile} roughness={0.18} metalness={0.08} />
      </mesh>

      {/* Kitchen Door */}
      <RoomDoor position={[-4.96, 0, -2.1]} rotation={[0, Math.PI / 2, 0]} />

      {/* Sunbeam pouring through Kitchen Window */}
      <SunbeamShaft
        position={[1.25, 2.05, -8.0]}
        rotation={[0.55, 0, -0.18]}
        width={2.3}
        height={1.3}
        length={3.8}
        opacity={0.16}
      />

      {/* Back Shaker Cabinets, Marble-Edge Counters, Upper Wall Cabinets & Gas Stove */}
      <RigidBody type="fixed" position={[0, 0.46, -8.72]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[9.8, 0.92, 0.96]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.42} />
        </mesh>
        {[-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9].map((cx, i) => (
          <group key={i} position={[cx, 0, 0.49]}>
            <mesh>
              <boxGeometry args={[1.15, 0.72, 0.025]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.26, 0.025]}>
              <boxGeometry args={[0.22, 0.03, 0.03]} />
              <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </RigidBody>
      <mesh position={[0, 0.95, -8.72]} receiveShadow>
        <boxGeometry args={[9.9, 0.07, 1.04]} />
        <meshStandardMaterial color="#334155" roughness={0.22} metalness={0.12} />
      </mesh>

      {[-3.8, -0.9, 3.8].map((ux, i) => (
        <mesh key={i} position={[ux, 3.05, -8.86]} castShadow>
          <boxGeometry args={[1.75, 1.15, 0.62]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.42} />
        </mesh>
      ))}

      {/* Stainless Range Hood, Gas Stove & Copper Kettle */}
      <group position={[-2.5, 0, -8.7]}>
        <mesh position={[0, 0.48, 0.04]} castShadow>
          <boxGeometry args={[1.2, 0.96, 1.0]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.56, 0.55]}>
          <boxGeometry args={[0.84, 0.44, 0.03]} />
          <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.5} />
        </mesh>
        {[
          [-0.28, -0.18],
          [0.28, -0.18],
          [-0.28, 0.18],
          [0.28, 0.18],
        ].map(([bx, bz], i) => (
          <mesh key={i} position={[bx, 0.985, bz]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.13, 0.015, 8, 16]} />
            <meshStandardMaterial
              color="#0f172a"
              emissive={i === 0 ? '#38bdf8' : '#000000'}
              emissiveIntensity={i === 0 ? 1.0 : 0}
            />
          </mesh>
        ))}
        <group position={[-0.28, 1.1, -0.18]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.1, 0.14, 0.18, 14]} />
            <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[0, 0, 0.3]}>
            <torusGeometry args={[0.09, 0.015, 8, 14]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
        <mesh position={[0, 2.48, -0.12]} castShadow>
          <cylinderGeometry args={[0.18, 0.65, 0.45, 4]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 3.65, -0.18]} castShadow>
          <boxGeometry args={[0.36, 2.1, 0.36]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* Stainless French-Door Fridge */}
      <RigidBody type="fixed" position={[-4.25, 1.25, -8.35]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.38, 2.5, 1.12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.48, 0.57]}>
          <boxGeometry args={[0.02, 1.38, 0.02]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[-0.14, 0.56, 0.59]}>
          <boxGeometry args={[0.03, 0.55, 0.04]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} />
        </mesh>
        <mesh position={[0.14, 0.56, 0.59]}>
          <boxGeometry args={[0.03, 0.55, 0.04]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} />
        </mesh>
        <mesh position={[-0.36, 0.55, 0.575]}>
          <boxGeometry args={[0.24, 0.34, 0.02]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </RigidBody>

      {/* DINING TABLE & 4 CHAIRS SLALOM AT [-3.3, 0, -5.2] */}
      <group position={[-3.3, 0, -5.2]}>
        <RigidBody type="fixed" position={[0, 0.38, 0]} colliders={false} userData={{ surface: 'wood' }}>
          <CuboidCollider args={[0.8, 0.38, 0.55]} />
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.07, 1.1]} />
            <meshStandardMaterial color="#b45309" roughness={0.42} />
          </mesh>
          {[
            [-0.68, -0.02, -0.42],
            [0.68, -0.02, -0.42],
            [-0.68, -0.02, 0.42],
            [0.68, -0.02, 0.42],
          ].map((lp, i) => (
            <mesh key={i} position={lp as [number, number, number]} castShadow>
              <cylinderGeometry args={[0.04, 0.03, 0.72, 8]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          ))}
        </RigidBody>
        {[
          { p: [-0.42, 0, 0.68], r: Math.PI },
          { p: [0.42, 0, 0.68], r: Math.PI },
          { p: [-0.42, 0, -0.68], r: 0 },
          { p: [0.42, 0, -0.68], r: 0 },
        ].map((ch, i) => (
          <group key={i} position={ch.p as [number, number, number]} rotation={[0, ch.r, 0]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <boxGeometry args={[0.4, 0.05, 0.4]} />
              <meshStandardMaterial color="#92400e" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.68, -0.17]} castShadow>
              <boxGeometry args={[0.4, 0.46, 0.05]} />
              <meshStandardMaterial color="#78350f" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ROLLING STAINLESS KITCHEN UTILITY CART AT [3.85, 0, -3.3] */}
      <group position={[3.85, 0, -3.3]} rotation={[0, -0.25, 0]}>
        <RigidBody type="fixed" position={[0, 0.44, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          {/* Butcher block top */}
          <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.96, 0.06, 0.58]} />
            <meshStandardMaterial color="#d97706" roughness={0.42} />
          </mesh>
          {/* Middle Chrome Shelf */}
          <mesh position={[0, 0.02, 0]} castShadow>
            <boxGeometry args={[0.9, 0.03, 0.52]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* 4 Tubular Chrome Corner Posts + Caster Wheels */}
          {[
            [-0.42, -0.24],
            [0.42, -0.24],
            [-0.42, 0.24],
            [0.42, 0.24],
          ].map(([px, pz], i) => (
            <group key={i} position={[px, -0.02, pz]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.02, 0.02, 0.84, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.85} />
              </mesh>
              <mesh position={[0, -0.4, 0]}>
                <sphereGeometry args={[0.035, 8, 8]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
            </group>
          ))}
        </RigidBody>
        {/* Mixer / Pitcher on Cart */}
        <mesh position={[-0.22, 0.99, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 0.24, 12]} />
          <meshStandardMaterial color="#ef4444" roughness={0.3} />
        </mesh>
        <mesh position={[0.2, 0.96, 0.08]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.18, 10]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.78} />
        </mesh>
      </group>

      {/* PATROLLING KITCHEN ROOMBA (z = -2.35) */}
      <RigidBody
        ref={kitchenRoombaRef}
        type="kinematicPosition"
        position={[1.0, 0.075, -2.35]}
        colliders={false}
        userData={{ kind: 'roomba' }}
      >
        <CylinderCollider args={[0.08, 0.4]} restitution={1.18} />
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.4, 0.11, 20]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.015, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.16, 0.014, 8, 18]} />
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
        <mesh ref={brushRef} position={[0.3, -0.02, -0.22]}>
          <cylinderGeometry args={[0.13, 0.13, 0.01, 4]} />
          <meshStandardMaterial color="#fb923c" roughness={0.6} />
        </mesh>
      </RigidBody>

      {/* Pedal Trash Can & Soda Can Pyramid */}
      <RigidBody type="fixed" position={[-4.45, 0.36, -3.4]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.24, 0.72, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
      </RigidBody>
      <SodaCanPyramid position={[3.2, 0.02, -4.8]} rotation={[0, -0.35, 0]} />

      {/* Warm Brass Island Pendant Lights */}
      {[0.4, 2.0].map((px, i) => (
        <group key={i} position={[px, 4.05, -5.9]}>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 1.7, 8]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh castShadow>
            <coneGeometry args={[0.26, 0.24, 16]} />
            <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <sphereGeometry args={[0.085, 10, 10]} />
            <meshStandardMaterial color="#fefce8" emissive="#fde047" emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}

      {/* SLEEPING DOG IN PLUSH BED BESIDE DOG WATER BOWL */}
      <group position={[-2.85, 0, -2.75]} rotation={[0, 0.45, 0]}>
        <RigidBody type="fixed" position={[0, 0.1, 0]} colliders="cuboid" userData={{ surface: 'bed' }}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.58, 0.62, 0.16, 18]} />
            <meshStandardMaterial color="#fb923c" roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.12, 0]} scale={[1.2, 0.75, 0.9]} castShadow>
            <sphereGeometry args={[0.28, 12, 10]} />
            <meshStandardMaterial color="#d97706" roughness={0.88} />
          </mesh>
          <mesh position={[0.22, 0.2, 0.12]} castShadow>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.88} />
          </mesh>
        </RigidBody>
      </group>

      {/* DOG WATER BOWL HAZARD AT [-1.65, 0, -2.9] (+1 Stroke & Reset!) */}
      <group position={[-1.65, 0, -2.9]}>
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.42, 1.25]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.54, 0.62, 0.2, 20]} />
          <meshStandardMaterial color="#dc2626" roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.47, 0.47, 0.08, 20]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.45} roughness={0.08} />
        </mesh>
        <RigidBody type="fixed" position={[0, 0.16, 0]} colliders={false} userData={{ kind: 'water', surface: 'water' }}>
          <CylinderCollider args={[0.16, 0.48]} sensor />
        </RigidBody>
      </group>

      {/* ================= ELEVATED CARRARA MARBLE KITCHEN ISLAND FINALE AT [1.15, 0, -5.9] ================= */}
      <group position={[1.15, 0, -5.9]}>
        <RigidBody type="fixed" position={[0, 0.46, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.6, 0.92, 2.2]} />
            <meshStandardMaterial color="#1e3a5f" roughness={0.45} />
          </mesh>
        </RigidBody>
        {/* Overhanging Veined Carrara Marble Countertop */}
        <RigidBody type="fixed" position={[0, 0.95, 0]} colliders="cuboid" userData={{ surface: 'tile' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.86, 0.08, 2.46]} />
            <meshStandardMaterial map={textures.marble} roughness={0.14} metalness={0.06} />
          </mesh>
        </RigidBody>

        {/* 3 Breakfast Bar Stools */}
        {[0.55, 1.25, 1.95].map((sx, i) => (
          <group key={i} position={[sx - 0.35, 0, 1.38]}>
            <mesh position={[0, 0.34, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.04, 0.68, 8]} />
              <meshStandardMaterial color="#1e293b" metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.68, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.18, 0.07, 14]} />
              <meshStandardMaterial color="#d97706" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.19, 0.21, 0.04, 12]} />
              <meshStandardMaterial color="#334155" metalness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Wooden Butcher-Block Ramp up onto Island */}
        <RigidBody
          type="fixed"
          position={[-0.65, 0.46, 1.92]}
          rotation={[0.46, 0, 0]}
          colliders="cuboid"
          userData={{ surface: 'wood' }}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.58, 0.08, 2.05]} />
            <meshStandardMaterial color="#d97706" roughness={0.48} />
          </mesh>
        </RigidBody>

        {/* Spice-Rack Backstop along rear island edge */}
        <RigidBody type="fixed" position={[0.25, 1.12, -1.12]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.95, 0.24, 0.1]} />
            <meshStandardMaterial color="#92400e" roughness={0.52} />
          </mesh>
        </RigidBody>

        {/* Cookbook & Rolling Pin Chicanes */}
        <RigidBody type="fixed" position={[-0.5, 1.04, -0.45]} rotation={[0, 0.35, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.08, 0.34]} />
            <meshStandardMaterial color="#e11d48" roughness={0.5} />
          </mesh>
        </RigidBody>
        <RigidBody type="fixed" position={[-0.45, 1.03, 0.32]} rotation={[0, -0.5, Math.PI / 2]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow>
            <cylinderGeometry args={[0.042, 0.042, 0.48, 10]} />
            <meshStandardMaterial color="#b45309" roughness={0.5} />
          </mesh>
        </RigidBody>

        {/* Toaster, Knife Block & Fruit Bowl */}
        <mesh position={[1.45, 1.1, -0.75]} castShadow>
          <boxGeometry args={[0.28, 0.22, 0.2]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
        </mesh>
        <mesh position={[1.55, 1.13, 0.35]} rotation={[0, -0.3, 0.22]} castShadow>
          <boxGeometry args={[0.2, 0.28, 0.18]} />
          <meshStandardMaterial color="#92400e" roughness={0.5} />
        </mesh>
        <group position={[1.38, 1.08, 0.8]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.22, 0.12, 0.12, 14]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.25} />
          </mesh>
          <mesh position={[-0.06, 0.08, 0]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial color="#ef4444" roughness={0.4} />
          </mesh>
          <mesh position={[0.06, 0.08, 0.04]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#f97316" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.1, -0.06]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#22c55e" roughness={0.4} />
          </mesh>
        </group>

        {/* CAST-IRON FRYING PAN RICOCHET BOOSTER */}
        <RigidBody
          type="fixed"
          position={[-1.1, 1.03, 0.6]}
          colliders={false}
          userData={{ surface: 'frying_pan', kind: 'booster' }}
        >
          <CylinderCollider args={[0.06, 0.42]} restitution={1.45} friction={0.05} />
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.38, 0.09, 20]} />
            <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[-0.52, 0.02, 0.25]} rotation={[0, -0.45, 0]} castShadow>
            <boxGeometry args={[0.52, 0.04, 0.085]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
          </mesh>
          {/* Low-poly steam wisps */}
          {[
            [-0.1, 0.18, 0.05, 0.055],
            [0.08, 0.28, -0.06, 0.045],
            [0, 0.38, 0.04, 0.04],
          ].map(([sx, sy, sz, sr], idx) => (
            <mesh key={idx} position={[sx, sy, sz]}>
              <sphereGeometry args={[sr, 6, 6]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
            </mesh>
          ))}
        </RigidBody>

        {/* CUP: STAINLESS STEEL STOCK POT (World position [1.65, 0.99, -6.1]) */}
        <group position={[0.5, 0.99, -0.2]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.36, 0.44, 22, 1, true]} />
            <meshStandardMaterial
              color="#e2e8f0"
              metalness={0.88}
              roughness={0.16}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.05, 20]} />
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
          {/* Rising soup steam bubbles */}
          {[
            [-0.12, 0.48, 0.08, 0.05],
            [0.14, 0.56, -0.06, 0.045],
            [0, 0.66, 0.04, 0.04],
          ].map(([sx, sy, sz, sr], idx) => (
            <mesh key={idx} position={[sx, sy, sz]}>
              <sphereGeometry args={[sr, 6, 6]} />
              <meshBasicMaterial color="#fef3c7" transparent opacity={0.65} />
            </mesh>
          ))}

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
        position={[0, 4.45, 3.6]}
        colliderHalfExtents={[0.88, 0.56, 0.88]}
        isHighValue={true}
        impactSpeedThreshold={2.2}
        soundType="glass"
        shardColors={['#fde047', '#fef9c3', '#e0f2fe', '#ffffff', '#f59e0b']}
        shardCount={14}
      >
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 1.15, 8]} />
          <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.72, 0.055, 10, 22]} />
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
        position={[1.25, 2.05, -9.02]}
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
        position={[0.2, 1.2, -6.65]}
        colliderHalfExtents={[0.38, 0.24, 0.22]}
        isHighValue={false}
        impactSpeedThreshold={1.8}
        soundType="glass"
        shardColors={['#e0f2fe', '#ffffff', '#f43f5e', '#bae6fd']}
        shardCount={9}
      >
        {[-0.22, 0, 0.22].map((ox, idx) => (
          <group key={idx} position={[ox, 0, 0]}>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.072, 0.072, 0.018, 12]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={0.85} roughness={0.1} />
            </mesh>
            <mesh position={[0, -0.08, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.18, 8]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={0.85} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.078, 0.042, 0.16, 12]} />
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
