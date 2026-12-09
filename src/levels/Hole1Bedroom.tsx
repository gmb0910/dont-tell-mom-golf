import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomCeiling, RoomDoor } from './SharedProps';
import { useGameStore } from '../game/useGameStore';
import {
  getCarpetTexture,
  getDuvetTexture,
  getHardwoodTexture,
  getPosterTexture,
  getTrampolineMatTexture,
  getTvScreenTexture,
  getWallpaperTexture,
  getWickerTexture,
  getWindowViewTexture,
} from '../game/textures';

/**
 * Hole 1 — The Bedroom (Par 3)
 * Sunlit stylized low-poly bedroom with textured shag carpet, hardwood runway,
 * sculpted bunk bed with ladder & guardrails, spinning ceiling fan collider,
 * bullseye mini-trampoline, wicker Laundry Hamper cup, 65" OLED TV (live golf broadcast!),
 * curtained Bedroom Window, study desk with laptop & articulated Desk Lamp, and retro Framed Poster.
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
      wallAccent: getWallpaperTexture('#fde8c8', '#f8d8ae'),
      wallSide: getWallpaperTexture('#fef3db', '#f9e7c4'),
      tvScreen: getTvScreenTexture(),
      windowView: getWindowViewTexture(),
      poster: getPosterTexture(),
      wicker: getWickerTexture(),
      duvetBlue: getDuvetTexture('#0ea5e9', '#38bdf8'),
      duvetYellow: getDuvetTexture('#f59e0b', '#fbbf24'),
      trampolineMat: getTrampolineMatTexture(),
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

      {/* Hardwood Plank Runway Strip along left bank lane */}
      <RigidBody
        type="fixed"
        position={[-3.6, 0.008, -0.4]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[1.35, 0.01, 5.2]} friction={0.18} restitution={0.45} />
        <mesh receiveShadow>
          <boxGeometry args={[2.7, 0.016, 10.4]} />
          <meshStandardMaterial map={textures.hardwood} roughness={0.34} metalness={0.05} />
        </mesh>
      </RigidBody>

      {/* Crisp Practice Putting Tee Mat with Rubber Border */}
      <group position={[0.2, 0.01, 3.85]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.06, 0.016, 0.84]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.006, 0]} receiveShadow>
          <boxGeometry args={[0.94, 0.014, 0.72]} />
          <meshStandardMaterial color="#16a34a" roughness={0.92} />
        </mesh>
        {/* White Tee Alignment Line */}
        <mesh position={[0, 0.015, -0.12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.42, 0.022]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* 8-FOOT SUNLIT PLASTER CEILING */}
      <RoomCeiling position={[0, 2.7, 0]} size={[11.2, 0.2, 13.2]} />

      {/* ARCHITECTURAL WALLS WITH STRIPED WALLPAPER, BASEBOARDS & CROWN MOLDING */}
      <DrywallWall position={[0, 1.3, -6.5]} size={[11.2, 2.6, 0.2]} map={textures.wallAccent} />
      <DrywallWall position={[0, 1.3, 6.5]} size={[11.2, 2.6, 0.2]} map={textures.wallSide} />
      <DrywallWall position={[-5.5, 1.3, 0]} size={[0.2, 2.6, 13.2]} map={textures.wallSide} />
      <DrywallWall position={[5.5, 1.3, 0]} size={[0.2, 2.6, 13.2]} map={textures.wallSide} />

      {/* Bedroom Door (rattles violently during Mom Panic!) */}
      <RoomDoor position={[-5.36, 0, 3.6]} rotation={[0, Math.PI / 2, 0]} />

      {/* SPINNING CEILING FAN (Active Rotating Physics Collider!) */}
      <RigidBody
        ref={fanRbRef}
        type="kinematicPosition"
        position={[0, 2.34, 0.5]}
        colliders={false}
        userData={{ kind: 'fan' }}
      >
        <CuboidCollider args={[1.35, 0.04, 0.14]} restitution={1.1} />
        <CuboidCollider args={[0.14, 0.04, 1.35]} restitution={1.1} />
        {/* Ceiling Canopy & Downrod */}
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.16, 0.12, 0.08, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.28, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Brass Motor Housing */}
        <mesh castShadow>
          <cylinderGeometry args={[0.22, 0.24, 0.13, 18]} />
          <meshStandardMaterial color="#b45309" metalness={0.7} roughness={0.28} />
        </mesh>
        {/* Warm Frosted Glass Globe */}
        <mesh position={[0, -0.11, 0]}>
          <sphereGeometry args={[0.145, 16, 14]} />
          <meshStandardMaterial color="#fefce8" emissive="#fef08a" emissiveIntensity={0.95} roughness={0.2} />
        </mesh>
        {/* 4 Tapered Wood Fan Blades with Brass Brackets */}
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
      </RigidBody>

      {/* SCULPTED BUNK BED OBSTACLE (Ladder, Guardrails, Patterned Duvets, Plump Pillows) */}
      <group position={[2.25, 0, 0.4]}>
        {/* Lower Bed Frame & Mattress (Soft Bunker) */}
        <RigidBody type="fixed" position={[0, 0.38, 0]} colliders={false} userData={{ surface: 'bed' }}>
          <CuboidCollider args={[1.05, 0.2, 1.5]} restitution={0.14} friction={1.2} />
          {/* Wooden Side Rails */}
          <mesh position={[0, -0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.16, 0.16, 3.06]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          {/* Crisp White Fitted Sheet */}
          <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.02, 0.24, 2.92]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.9} />
          </mesh>
          {/* Folded Patterned Blue Comforter */}
          <mesh position={[0, 0.07, 0.34]} castShadow receiveShadow>
            <boxGeometry args={[2.06, 0.24, 2.24]} />
            <meshStandardMaterial map={textures.duvetBlue} roughness={0.88} />
          </mesh>
          {/* Turned-back Blanket Cuff */}
          <mesh position={[0, 0.19, -0.68]} castShadow>
            <boxGeometry args={[2.07, 0.07, 0.26]} />
            <meshStandardMaterial color="#e0f2fe" roughness={0.9} />
          </mesh>
          {/* Plump Rounded Pillows */}
          {[-0.46, 0.46].map((px, i) => (
            <mesh key={i} position={[px, 0.24, -1.12]} rotation={[0.16, 0, 0]} castShadow>
              <boxGeometry args={[0.78, 0.15, 0.44]} />
              <meshStandardMaterial color="#ffffff" roughness={0.92} />
            </mesh>
          ))}
        </RigidBody>

        {/* Upper Bed Frame, Guardrails & Mattress */}
        <RigidBody type="fixed" position={[0, 1.48, 0]} colliders={false} userData={{ surface: 'bed' }}>
          <CuboidCollider args={[1.05, 0.18, 1.5]} restitution={0.14} friction={1.2} />
          <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.16, 0.16, 3.06]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.02, 0.22, 2.92]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.06, 0.28]} castShadow receiveShadow>
            <boxGeometry args={[2.06, 0.22, 2.34]} />
            <meshStandardMaterial map={textures.duvetYellow} roughness={0.88} />
          </mesh>
          {/* Upper Safety Guardrails */}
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
          {/* Top Pillow */}
          <mesh position={[0, 0.21, -1.1]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[1.1, 0.14, 0.42]} />
            <meshStandardMaterial color="#ffffff" roughness={0.92} />
          </mesh>
        </RigidBody>

        {/* Rounded Wooden Corner Posts with Decorative Finial Caps */}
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

        {/* Wooden Climbing Ladder on Front-Left Side */}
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

        {/* Headboard & Footboard Slats */}
        {[-1.48, 1.48].map((zPos, zi) => (
          <group key={zi} position={[0, 0, zPos]}>
            {[0.65, 0.85, 1.72].map((yPos, yi) => (
              <mesh key={yi} position={[0, yPos, 0]} castShadow>
                <boxGeometry args={[2.04, 0.08, 0.05]} />
                <meshStandardMaterial color="#92400e" roughness={0.55} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* MINI-TRAMPOLINE CHAOS BOOSTER (Angled Legs, Spring Pad, Bullseye Jump Mesh!) */}
      <RigidBody
        type="fixed"
        position={[-2.5, 0.16, 0.9]}
        colliders={false}
        userData={{ surface: 'trampoline', kind: 'booster' }}
      >
        <CylinderCollider args={[0.14, 0.86]} restitution={1.45} friction={0.1} />
        {/* 6 Angled Metal Legs with Rubber Feet */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i * Math.PI * 2) / 6;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.78, -0.07, Math.sin(a) * 0.78]}
              castShadow
            >
              <cylinderGeometry args={[0.025, 0.028, 0.18, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
          );
        })}
        {/* Bright Orange Safety Pad Torus Ring */}
        <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[0.82, 0.11, 14, 28]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.42} />
        </mesh>
        {/* Crisp Bullseye Bounce Mesh */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[0.74, 0.74, 0.04, 28]} />
          <meshStandardMaterial map={textures.trampolineMat} roughness={0.55} />
        </mesh>
      </RigidBody>

      {/* STUDY DESK WITH DRAWERS, LAPTOP & SWIVEL CHAIR */}
      <group position={[4.45, 0, -2.3]}>
        <RigidBody type="fixed" position={[0, 0.44, 0]} colliders={false} userData={{ surface: 'wood' }}>
          <CuboidCollider args={[0.65, 0.44, 1.1]} />
          {/* Desktop Tabletop */}
          <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.32, 0.08, 2.24]} />
            <meshStandardMaterial color="#b45309" roughness={0.42} />
          </mesh>
          {/* Right Drawer Pedestal with Brass Handles */}
          <mesh position={[0, -0.04, -0.74]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.8, 0.66]} />
            <meshStandardMaterial color="#92400e" roughness={0.55} />
          </mesh>
          {[-0.24, 0.04, 0.28].map((dy, i) => (
            <mesh key={i} position={[-0.6, dy, -0.74]}>
              <boxGeometry args={[0.03, 0.04, 0.2]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
            </mesh>
          ))}
          {/* Left Support Legs */}
          {[-0.5, 0.5].map((lx, i) => (
            <mesh key={i} position={[lx, -0.04, 0.98]} castShadow>
              <boxGeometry args={[0.08, 0.8, 0.08]} />
              <meshStandardMaterial color="#78350f" roughness={0.55} />
            </mesh>
          ))}
          {/* Open Laptop on Desk */}
          <mesh position={[-0.08, 0.46, 0.35]} castShadow>
            <boxGeometry args={[0.42, 0.025, 0.56]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0.14, 0.62, 0.35]} rotation={[0, 0, 0.25]} castShadow>
            <boxGeometry args={[0.025, 0.36, 0.54]} />
            <meshStandardMaterial color="#1e293b" emissive="#38bdf8" emissiveIntensity={0.35} />
          </mesh>
        </RigidBody>
      </group>

      {/* MEDIA CONSOLE UNDER 65" OLED TV WITH GAME CONSOLE & SPEAKERS */}
      <group position={[0.35, 0, -6.1]}>
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.36, 0.46]} />
          <meshStandardMaterial color="#451a03" roughness={0.5} />
        </mesh>
        {/* Cabinet Doors */}
        {[-0.8, 0, 0.8].map((cx, i) => (
          <mesh key={i} position={[cx, 0.2, 0.235]}>
            <boxGeometry args={[0.72, 0.28, 0.02]} />
            <meshStandardMaterial color="#78350f" roughness={0.55} />
          </mesh>
        ))}
        {/* White Game Console + Blue Power Strip */}
        <mesh position={[-0.5, 0.42, 0]} castShadow>
          <boxGeometry args={[0.42, 0.09, 0.26]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[-0.5, 0.42, 0.135]}>
          <boxGeometry args={[0.26, 0.015, 0.01]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        {/* Stereo Speakers */}
        {[-1.08, 1.08].map((sx, i) => (
          <mesh key={i} position={[sx, 0.48, 0]} castShadow>
            <boxGeometry args={[0.22, 0.24, 0.2]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* FLOATING WALL BOOKSHELF WITH COLORFUL BOOKS */}
      <group position={[5.24, 1.85, -0.4]}>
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

      {/* CUP: WOVEN LAUNDRY HAMPER WITH OVERFLOWING CLOTHES & ENTRY RAMP */}
      <group position={[-1.8, 0, -4.5]}>
        {/* Folded Towel Ramp so putts & chips roll smoothly in */}
        <RigidBody type="fixed" position={[0, 0.08, 0.52]} rotation={[0.3, 0, 0]} colliders="cuboid" userData={{ surface: 'carpet' }}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[0.74, 0.07, 0.65]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.92} />
          </mesh>
        </RigidBody>

        {/* Woven Rattan Hamper Basket */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.43, 0.34, 0.48, 22, 1, true]} />
          <meshStandardMaterial map={textures.wicker} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.06, 20]} />
          <meshStandardMaterial color="#4c1d95" roughness={0.9} />
        </mesh>
        {/* Crisp White Rim + Side Rope Handles */}
        <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.43, 0.036, 12, 26]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        {/* Colorful Laundry Tucked Over Back Rim */}
        <mesh position={[0.22, 0.46, -0.26]} rotation={[0.4, 0.3, 0.5]} castShadow>
          <boxGeometry args={[0.22, 0.14, 0.16]} />
          <meshStandardMaterial color="#fb7185" roughness={0.9} />
        </mesh>
        <mesh position={[-0.24, 0.45, -0.24]} rotation={[-0.3, 0.4, -0.4]} castShadow>
          <boxGeometry args={[0.2, 0.12, 0.18]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.9} />
        </mesh>

        {/* Cup Sensor */}
        <RigidBody type="fixed" position={[0, 0.22, 0]} colliders={false} userData={{ kind: 'cup' }}>
          <CylinderCollider args={[0.24, 0.35]} sensor />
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
        {/* Ultra-Slim Aluminum/Black OLED Bezel */}
        <mesh castShadow>
          <boxGeometry args={[2.38, 1.34, 0.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.22} metalness={0.75} />
        </mesh>
        {/* Vibrant 4K Live Pro Golf Broadcast Screen */}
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
        {/* Red Standby LED */}
        <mesh position={[1.08, -0.63, 0.048]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </DestructibleProp>

      {/* 2. BEDROOM GLASS WINDOW ($650) WITH CURTAINS, ROD, SILL & SUNNY BACKYARD VIEW! */}
      <group position={[-5.32, 1.42, -1.7]}>
        {/* Curtain Rod & Finials (Remain on wall even after glass shatters!) */}
        <mesh position={[0.14, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 2.75, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Pleated Coral Curtains flanking the window */}
        {[-1.22, 1.22].map((cz, i) => (
          <mesh key={i} position={[0.14, -0.02, cz]} castShadow>
            <boxGeometry args={[0.14, 1.88, 0.34]} />
            <meshStandardMaterial color="#fb7185" roughness={0.88} />
          </mesh>
        ))}
        {/* Wooden Windowsill */}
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
        {/* Bright Outdoor Sky & Trees View Pane */}
        <mesh position={[0.056, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.02, 1.36]} />
          <meshStandardMaterial
            map={textures.windowView}
            emissiveMap={textures.windowView}
            emissive="#ffffff"
            emissiveIntensity={0.35}
            roughness={0.08}
          />
        </mesh>
        {/* Crisp Window Mullion Bars */}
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
          <meshStandardMaterial color="#f59e0b" emissive="#fbbf24" emissiveIntensity={0.45} roughness={0.35} />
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
