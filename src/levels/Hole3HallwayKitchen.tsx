import React from 'react';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomDoor } from './SharedProps';

/**
 * Hole 3 — Upstairs Hallway to Kitchen Island (Par 5)
 * Tee off at top of staircase, bank off hallway walls/banister down to tiled kitchen,
 * avoid Dog Water Bowl (water hazard = +1 stroke & reset), land on elevated Kitchen Island
 * (with Frying Pan booster) into a Stock Pot cup.
 * Breakables: Hallway Chandelier ($1,200), Kitchen Window ($700), Wine Glasses ($180).
 */
export const Hole3HallwayKitchen: React.FC = () => {
  const stepCount = 10;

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
          <meshStandardMaterial color="#b47441" roughness={0.34} />
        </mesh>
      </RigidBody>

      {/* Tee Mat at top of stairs */}
      <mesh position={[0, 3.012, 8.2]} receiveShadow>
        <boxGeometry args={[0.9, 0.02, 0.7]} />
        <meshStandardMaterial color="#16a34a" roughness={0.9} />
      </mesh>

      {/* Hallway Side Bank Walls */}
      <DrywallWall position={[-3.1, 4.35, 6.5]} size={[0.2, 2.7, 6.4]} color="#fef9c3" />
      <DrywallWall position={[3.1, 4.35, 6.5]} size={[0.2, 2.7, 6.4]} color="#fef9c3" />
      <DrywallWall position={[0, 4.35, 9.6]} size={[6.4, 2.7, 0.2]} color="#fef08a" />

      {/* Wooden Banisters framing the Staircase Drop */}
      <RigidBody type="fixed" position={[-2.35, 3.55, 3.5]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow>
          <boxGeometry args={[1.45, 0.9, 0.16]} />
          <meshStandardMaterial color="#78350f" roughness={0.55} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" position={[2.35, 3.55, 3.5]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow>
          <boxGeometry args={[1.45, 0.9, 0.16]} />
          <meshStandardMaterial color="#78350f" roughness={0.55} />
        </mesh>
      </RigidBody>

      {/* ================= STAIRCASE DESCENT (z: 3.4 -> -1.0, y: 3.0 -> 0.0) ================= */}
      {/* Visual Wooden Steps */}
      {Array.from({ length: stepCount }).map((_, i) => {
        const frac = i / stepCount;
        const y = 2.85 - frac * 2.85;
        const z = 3.2 - frac * 4.1;
        return (
          <mesh key={i} position={[0, y, z]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 0.28, 0.48]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#a16207' : '#92400e'} roughness={0.5} />
          </mesh>
        );
      })}

      {/* Smoothly Playable Sloped Stair Collider so ball cascades down dynamically without wedging */}
      <RigidBody
        type="fixed"
        position={[0, 1.44, 1.2]}
        rotation={[0.585, 0, 0]}
        colliders={false}
        userData={{ surface: 'wood', kind: 'stairs' }}
      >
        <CuboidCollider args={[1.56, 0.12, 2.65]} friction={0.22} restitution={0.52} />
      </RigidBody>

      {/* Staircase Side Guard Walls (Bank Shot Rails!) */}
      <RigidBody type="fixed" position={[-1.68, 2.2, 1.2]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.8, 4.7]} />
          <meshStandardMaterial color="#78350f" roughness={0.58} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" position={[1.68, 2.2, 1.2]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.18, 2.8, 4.7]} />
          <meshStandardMaterial color="#78350f" roughness={0.58} />
        </mesh>
      </RigidBody>

      {/* ================= TILED KITCHEN (y = 0.0, z: -1.0 .. -10.5) ================= */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, -5.0]}
        colliders={false}
        userData={{ surface: 'tile', kind: 'floor' }}
      >
        <CuboidCollider args={[6.6, 0.1, 5.8]} friction={0.12} restitution={0.52} />
        <mesh receiveShadow>
          <boxGeometry args={[13.2, 0.2, 11.6]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.22} metalness={0.05} />
        </mesh>
      </RigidBody>

      {/* Subtle Kitchen Checkerboard Accent Tiles (Visual) */}
      {[-4.5, -2.5, -0.5, 1.5, 3.5, 5.0].map((tx, ix) =>
        [-2.2, -4.4, -6.6, -8.8].map((tz, iz) =>
          (ix + iz) % 2 === 0 ? (
            <mesh key={`${ix}-${iz}`} position={[tx, 0.005, tz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[1.7, 1.8]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.25} />
            </mesh>
          ) : null
        )
      )}

      {/* High Ceiling over Hallway & Kitchen (5.7m) */}
      <RigidBody
        type="fixed"
        position={[0, 5.8, 0]}
        colliders={false}
        userData={{ surface: 'drywall', kind: 'ceiling' }}
      >
        <CuboidCollider args={[6.6, 0.1, 10.6]} restitution={0.5} />
        <mesh>
          <boxGeometry args={[13.2, 0.2, 21.2]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.12} />
        </mesh>
      </RigidBody>

      {/* Kitchen Outer Walls */}
      <DrywallWall position={[0, 2.85, -10.5]} size={[13.2, 5.7, 0.2]} color="#d1fae5" />
      <DrywallWall position={[-6.5, 2.85, -4.8]} size={[0.2, 5.7, 11.6]} color="#dcfce7" />
      <DrywallWall position={[6.5, 2.85, -4.8]} size={[0.2, 5.7, 11.6]} color="#dcfce7" />

      {/* Kitchen Door (Rattles in Panic Mode!) */}
      <RoomDoor position={[-6.36, 0, -4.5]} rotation={[0, Math.PI / 2, 0]} />

      {/* Back Kitchen Counter & Cabinets */}
      <RigidBody type="fixed" position={[0, 0.46, -9.85]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[12.4, 0.92, 1.0]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      </RigidBody>
      <mesh position={[0, 0.94, -9.85]} receiveShadow>
        <boxGeometry args={[12.5, 0.06, 1.08]} />
        <meshStandardMaterial color="#334155" roughness={0.25} />
      </mesh>

      {/* Stainless Steel Refrigerator with Colorful Magnets */}
      <RigidBody type="fixed" position={[-5.75, 1.15, -8.8]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.15, 2.3, 1.25]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.28} />
        </mesh>
        {/* Fridge handles & colorful kid magnets */}
        <mesh position={[0.59, 0.45, 0.32]}>
          <boxGeometry args={[0.04, 0.55, 0.05]} />
          <meshStandardMaterial color="#475569" metalness={0.8} />
        </mesh>
        <mesh position={[0.59, 0.55, -0.15]}>
          <boxGeometry args={[0.02, 0.14, 0.14]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0.59, 0.32, -0.25]}>
          <boxGeometry args={[0.02, 0.12, 0.12]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
        <mesh position={[0.59, 0.42, -0.02]}>
          <boxGeometry args={[0.02, 0.12, 0.12]} />
          <meshStandardMaterial color="#22c55e" />
        </mesh>
      </RigidBody>

      {/* Island Pendant Lights */}
      {[0.6, 2.4].map((px, i) => (
        <group key={i} position={[px, 4.1, -6.9]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.6, 6]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh>
            <coneGeometry args={[0.28, 0.26, 14]} />
            <meshStandardMaterial color="#f59e0b" emissive="#fde047" emissiveIntensity={0.45} />
          </mesh>
        </group>
      ))}

      {/* DOG WATER BOWL HAZARD (+1 Stroke & Reset!) */}
      <group position={[-2.0, 0, -3.2]}>
        {/* Decorative Bone Mat */}
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.55, 1.35]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.95} />
        </mesh>
        {/* Red Bowl Rim */}
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.64, 0.2, 18]} />
          <meshStandardMaterial color="#ef4444" roughness={0.35} />
        </mesh>
        {/* Sparkling Blue Water */}
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.49, 0.49, 0.08, 18]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.45} roughness={0.1} />
        </mesh>
        {/* Water Hazard Sensor */}
        <RigidBody type="fixed" position={[0, 0.16, 0]} colliders={false} userData={{ kind: 'water', surface: 'water' }}>
          <CylinderCollider args={[0.16, 0.5]} sensor />
        </RigidBody>
      </group>

      {/* ELEVATED KITCHEN ISLAND (With Cutting-Board Ramp, Frying Pan Booster & Stock Pot Cup!) */}
      <group position={[1.5, 0, -6.9]}>
        {/* Island Cabinet Body */}
        <RigidBody type="fixed" position={[0, 0.46, 0]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.9, 0.92, 2.35]} />
            <meshStandardMaterial color="#1e3a5f" roughness={0.5} />
          </mesh>
        </RigidBody>
        {/* Marble Countertop */}
        <RigidBody type="fixed" position={[0, 0.95, 0]} colliders="cuboid" userData={{ surface: 'tile' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.1, 0.08, 2.55]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} />
          </mesh>
        </RigidBody>

        {/* Wooden Cutting-Board Ramp up onto Island (so players can lob OR ramp onto island) */}
        <RigidBody
          type="fixed"
          position={[-0.65, 0.46, 2.08]}
          rotation={[0.46, 0, 0]}
          colliders="cuboid"
          userData={{ surface: 'wood' }}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.08, 2.15]} />
            <meshStandardMaterial color="#d97706" roughness={0.55} />
          </mesh>
        </RigidBody>

        {/* Subtle Wooden Spice-Rack Backstop along rear island edge */}
        <RigidBody type="fixed" position={[0.4, 1.12, -1.22]} colliders="cuboid" userData={{ surface: 'wood' }}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.2, 0.26, 0.1]} />
            <meshStandardMaterial color="#92400e" roughness={0.6} />
          </mesh>
        </RigidBody>

        {/* BONUS FRYING PAN RICOCHET BOOSTER (Restitution > 1.35!) */}
        <RigidBody
          type="fixed"
          position={[-1.4, 1.03, 0.72]}
          colliders={false}
          userData={{ surface: 'frying_pan', kind: 'booster' }}
        >
          <CylinderCollider args={[0.06, 0.42]} restitution={1.45} friction={0.05} />
          {/* Cast-Iron Pan Body */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.38, 0.09, 18]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Pan Handle */}
          <mesh position={[-0.52, 0.02, 0.25]} rotation={[0, -0.45, 0]} castShadow>
            <boxGeometry args={[0.5, 0.04, 0.09]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
          </mesh>
        </RigidBody>

        {/* CUP: STAINLESS STEEL STOCK POT */}
        <group position={[0.5, 0.99, -0.2]}>
          {/* Pot Cylinder */}
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.36, 0.44, 18, 1, true]} />
            <meshStandardMaterial
              color="#cbd5e1"
              metalness={0.85}
              roughness={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.05, 18]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Side Handles */}
          <mesh position={[-0.41, 0.32, 0]}>
            <boxGeometry args={[0.1, 0.05, 0.16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
          <mesh position={[0.41, 0.32, 0]}>
            <boxGeometry args={[0.1, 0.05, 0.16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>

          {/* Cup Sensor */}
          <RigidBody type="fixed" position={[0, 0.2, 0]} colliders={false} userData={{ kind: 'cup' }}>
            <CylinderCollider args={[0.24, 0.35]} sensor />
          </RigidBody>
          <CupMarkerFlag position={[0, 0.44, 0]} ringRadius={0.4} />
        </group>
      </group>

      {/* ================= BREAKABLES ================= */}

      {/* 1. HALLWAY CHANDELIER ($1,200) — High-Value Kill-Cam Target! */}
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
        {/* Suspension Chain */}
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 1.1, 8]} />
          <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Golden Chandelier Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.72, 0.06, 10, 20]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Glowing Crystal Bulbs */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i * Math.PI * 2) / 6;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.72, 0.14, Math.sin(a) * 0.72]}>
              <octahedronGeometry args={[0.13]} />
              <meshStandardMaterial
                color="#fef9c3"
                emissive="#fde047"
                emissiveIntensity={0.9}
                roughness={0.1}
              />
            </mesh>
          );
        })}
      </DestructibleProp>

      {/* 2. KITCHEN WINDOW ($700) — High-Value Kill-Cam Target! */}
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
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <boxGeometry args={[2.46, 1.32, 0.08]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#38bdf8"
            emissiveIntensity={0.3}
            transparent
            opacity={0.75}
            roughness={0.1}
          />
        </mesh>
      </DestructibleProp>

      {/* 3. WINE GLASSES ($180) on the Kitchen Island */}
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
              <cylinderGeometry args={[0.07, 0.07, 0.02, 10]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={0.8} />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 0.18, 8]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={0.8} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.075, 0.045, 0.16, 10]} />
              <meshStandardMaterial
                color={idx === 1 ? '#fb7185' : '#e0f2fe'}
                transparent
                opacity={0.75}
                roughness={0.1}
              />
            </mesh>
          </group>
        ))}
      </DestructibleProp>
    </group>
  );
};
