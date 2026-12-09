import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { DestructibleProp } from '../game/DestructibleProp';
import { CupMarkerFlag, DrywallWall, RoomDoor } from './SharedProps';
import { useGameStore } from '../game/useGameStore';

/**
 * Hole 1 — The Bedroom (Par 3)
 * 8-foot ceiling, shag carpet floor, bunk bed obstacle, spinning ceiling fan collider,
 * mini-trampoline bounce pad, Laundry Hamper cup.
 * Breakables: 65" OLED TV ($1,400), Glass Window ($650), Desk Lamp ($120), Framed Poster ($45).
 */
export const Hole1Bedroom: React.FC = () => {
  const fanRbRef = useRef<RapierRigidBody>(null);
  const fanAngleRef = useRef(0);
  const quatRef = useRef(new THREE.Quaternion());
  const yAxis = useRef(new THREE.Vector3(0, 1, 0));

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
      {/* FLOOR: Cozy Shag Carpet (High Damping Rough) */}
      <RigidBody
        type="fixed"
        position={[0, -0.1, 0]}
        colliders={false}
        userData={{ surface: 'carpet', kind: 'floor' }}
      >
        <CuboidCollider args={[5.6, 0.1, 6.6]} friction={1.1} restitution={0.28} />
        <mesh receiveShadow>
          <boxGeometry args={[11.2, 0.2, 13.2]} />
          <meshStandardMaterial color="#e8c39e" roughness={0.96} />
        </mesh>
      </RigidBody>

      {/* Decorative Hardwood Runway Strip along left bank lane */}
      <RigidBody
        type="fixed"
        position={[-3.6, 0.008, -0.4]}
        colliders={false}
        userData={{ surface: 'hardwood', kind: 'floor' }}
      >
        <CuboidCollider args={[1.35, 0.01, 5.2]} friction={0.18} restitution={0.45} />
        <mesh receiveShadow>
          <boxGeometry args={[2.7, 0.016, 10.4]} />
          <meshStandardMaterial color="#b47441" roughness={0.35} />
        </mesh>
      </RigidBody>

      {/* Tee Mat */}
      <mesh position={[0.2, 0.012, 4.7]} receiveShadow>
        <boxGeometry args={[0.9, 0.02, 0.7]} />
        <meshStandardMaterial color="#16a34a" roughness={0.9} />
      </mesh>

      {/* 8-FOOT CEILING (Low Ceiling Danger for Lob Wedge & Driver!) */}
      <RigidBody
        type="fixed"
        position={[0, 2.7, 0]}
        colliders={false}
        userData={{ surface: 'drywall', kind: 'ceiling' }}
      >
        <CuboidCollider args={[5.6, 0.1, 6.6]} restitution={0.5} />
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[11.2, 0.2, 13.2]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.18} roughness={0.9} />
        </mesh>
      </RigidBody>

      {/* WALLS (Drywall with playful warm pastel paint) */}
      {/* North Wall (behind TV & Hamper) */}
      <DrywallWall position={[0, 1.3, -6.5]} size={[11.2, 2.6, 0.2]} color="#fed7aa" />
      {/* South Wall (behind Tee) */}
      <DrywallWall position={[0, 1.3, 6.5]} size={[11.2, 2.6, 0.2]} color="#fef3c7" />
      {/* West Wall */}
      <DrywallWall position={[-5.5, 1.3, 0]} size={[0.2, 2.6, 13.2]} color="#fde68a" />
      {/* East Wall */}
      <DrywallWall position={[5.5, 1.3, 0]} size={[0.2, 2.6, 13.2]} color="#fde68a" />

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
        {/* Cross-shaped rotating blade colliders */}
        <CuboidCollider args={[1.35, 0.04, 0.14]} restitution={1.1} />
        <CuboidCollider args={[0.14, 0.04, 1.35]} restitution={1.1} />
        {/* Downrod & Hub */}
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.34, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.22, 0.24, 0.12, 14]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.35} />
        </mesh>
        {/* Warm light dome */}
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={0.8} />
        </mesh>
        {/* 4 Stylized Fan Blades */}
        {[0, 1, 2, 3].map((idx) => (
          <mesh
            key={idx}
            rotation={[0, (idx * Math.PI) / 2, 0]}
            position={[
              Math.cos((idx * Math.PI) / 2) * 0.72,
              0,
              Math.sin((idx * Math.PI) / 2) * 0.72,
            ]}
            castShadow
          >
            <boxGeometry args={[1.22, 0.035, 0.24]} />
            <meshStandardMaterial color="#92400e" roughness={0.6} />
          </mesh>
        ))}
      </RigidBody>

      {/* BUNK BED OBSTACLE (Right-center — Soft Bunker Mattresses + Frame) */}
      <group position={[2.25, 0, 0.4]}>
        {/* Lower Mattress (Soft Bed Bunker) */}
        <RigidBody type="fixed" position={[0, 0.38, 0]} colliders={false} userData={{ surface: 'bed' }}>
          <CuboidCollider args={[1.05, 0.2, 1.5]} restitution={0.14} friction={1.2} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.4, 3.0]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.92} />
          </mesh>
          {/* Pillow */}
          <mesh position={[0, 0.24, -1.1]} castShadow>
            <boxGeometry args={[1.2, 0.16, 0.48]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
        </RigidBody>

        {/* Upper Mattress (Soft Bed Bunker) */}
        <RigidBody type="fixed" position={[0, 1.48, 0]} colliders={false} userData={{ surface: 'bed' }}>
          <CuboidCollider args={[1.05, 0.18, 1.5]} restitution={0.14} friction={1.2} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.36, 3.0]} />
            <meshStandardMaterial color="#facc15" roughness={0.92} />
          </mesh>
        </RigidBody>

        {/* Wooden Corner Posts */}
        {[
          [-1.02, 0.95, -1.48],
          [1.02, 0.95, -1.48],
          [-1.02, 0.95, 1.48],
          [1.02, 0.95, 1.48],
        ].map((p, i) => (
          <RigidBody
            key={i}
            type="fixed"
            position={p as [number, number, number]}
            colliders="cuboid"
            userData={{ surface: 'wood' }}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.14, 1.9, 0.14]} />
              <meshStandardMaterial color="#78350f" roughness={0.65} />
            </mesh>
          </RigidBody>
        ))}
      </group>

      {/* MINI-TRAMPOLINE CHAOS BOOSTER (Restitution > 1.3!) */}
      <RigidBody
        type="fixed"
        position={[-2.5, 0.16, 0.9]}
        colliders={false}
        userData={{ surface: 'trampoline', kind: 'booster' }}
      >
        <CylinderCollider args={[0.14, 0.85]} restitution={1.45} friction={0.1} />
        {/* Outer Neon Ring */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 0.95, 0.16, 20]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.4} />
        </mesh>
        {/* Springy Teal Jump Pad */}
        <mesh position={[0, 0.085, 0]} receiveShadow>
          <cylinderGeometry args={[0.74, 0.74, 0.04, 20]} />
          <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.25} roughness={0.5} />
        </mesh>
      </RigidBody>

      {/* STUDY DESK (Supports the Desk Lamp) */}
      <RigidBody type="fixed" position={[4.45, 0.44, -2.3]} colliders="cuboid" userData={{ surface: 'wood' }}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.88, 2.2]} />
          <meshStandardMaterial color="#a16207" roughness={0.6} />
        </mesh>
      </RigidBody>

      {/* CUP: LAUNDRY HAMPER with Sock-Pile Entry Ramp & Sensor */}
      <group position={[-1.8, 0, -4.5]}>
        {/* Subtle front ramp so low chips/putts can also roll right in */}
        <RigidBody type="fixed" position={[0, 0.08, 0.52]} rotation={[0.3, 0, 0]} colliders="cuboid" userData={{ surface: 'carpet' }}>
          <mesh receiveShadow>
            <boxGeometry args={[0.72, 0.08, 0.65]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
          </mesh>
        </RigidBody>

        {/* Hamper Base & Glowing Interior */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.34, 0.48, 16, 1, true]} />
          <meshStandardMaterial color="#a78bfa" roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.06, 16]} />
          <meshStandardMaterial color="#4c1d95" roughness={0.9} />
        </mesh>
        {/* Rim Ring */}
        <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.035, 10, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>

        {/* Cup Sensor */}
        <RigidBody type="fixed" position={[0, 0.22, 0]} colliders={false} userData={{ kind: 'cup' }}>
          <CylinderCollider args={[0.24, 0.34]} sensor />
        </RigidBody>

        <CupMarkerFlag position={[0, 0.48, 0]} ringRadius={0.44} />
      </group>

      {/* ================= BREAKABLES ================= */}

      {/* Decorative Media Console under TV & Wall Bookshelf */}
      <mesh position={[0.35, 0.19, -6.1]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.36, 0.45]} />
        <meshStandardMaterial color="#451a03" roughness={0.6} />
      </mesh>
      <group position={[5.25, 1.85, -0.4]}>
        <mesh castShadow>
          <boxGeometry args={[0.26, 0.06, 1.4]} />
          <meshStandardMaterial color="#92400e" roughness={0.6} />
        </mesh>
        {[
          { z: -0.42, h: 0.28, c: '#ef4444' },
          { z: -0.26, h: 0.32, c: '#38bdf8' },
          { z: -0.1, h: 0.25, c: '#facc15' },
          { z: 0.08, h: 0.3, c: '#22c55e' },
          { z: 0.26, h: 0.27, c: '#a855f7' },
        ].map((b, i) => (
          <mesh key={i} position={[0, b.h / 2 + 0.03, b.z]} castShadow>
            <boxGeometry args={[0.18, b.h, 0.11]} />
            <meshStandardMaterial color={b.c} roughness={0.7} />
          </mesh>
        ))}
      </group>

      {/* 1. WALL-MOUNTED 65" OLED TV ($1,400) — High-Value Kill-Cam Target! */}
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
        shardColors={['#0f172a', '#38bdf8', '#f43f5e', '#22d3ee', '#e2e8f0']}
        shardCount={14}
      >
        {/* TV Bezel */}
        <mesh castShadow>
          <boxGeometry args={[2.35, 1.32, 0.1]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
        </mesh>
        {/* Glowing OLED Screen */}
        <mesh position={[0, 0, 0.058]}>
          <boxGeometry args={[2.22, 1.2, 0.02]} />
          <meshStandardMaterial
            color="#1e293b"
            emissive="#0284c7"
            emissiveIntensity={0.42}
            roughness={0.12}
            metalness={0.3}
          />
        </mesh>
        {/* Red standby LED */}
        <mesh position={[1.05, -0.62, 0.06]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </DestructibleProp>

      {/* 2. BEDROOM GLASS WINDOW ($650) — High-Value Kill-Cam Target! */}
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
        {/* Window Frame */}
        <mesh>
          <boxGeometry args={[0.12, 1.56, 2.24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        {/* Glass Pane */}
        <mesh position={[0.04, 0, 0]}>
          <boxGeometry args={[0.08, 1.36, 2.02]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#38bdf8"
            emissiveIntensity={0.25}
            transparent
            opacity={0.72}
            roughness={0.1}
          />
        </mesh>
        {/* Mullion bars */}
        <mesh position={[0.09, 0, 0]}>
          <boxGeometry args={[0.03, 1.4, 0.06]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.09, 0, 0]}>
          <boxGeometry args={[0.03, 0.06, 2.06]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </DestructibleProp>

      {/* 3. DESK LAMP ($120) */}
      <DestructibleProp
        id="h1-desk-lamp"
        name="Desk Lamp"
        cost={120}
        noise={30}
        position={[4.2, 1.2, -2.25]}
        colliderHalfExtents={[0.28, 0.34, 0.28]}
        isHighValue={false}
        impactSpeedThreshold={2.0}
        soundType="metal"
        shardColors={['#fbbf24', '#f8fafc', '#f59e0b', '#334155']}
        shardCount={8}
      >
        <mesh position={[0, -0.26, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 0.06, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.02, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.44, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <coneGeometry args={[0.24, 0.28, 14]} />
          <meshStandardMaterial color="#f59e0b" emissive="#fbbf24" emissiveIntensity={0.45} />
        </mesh>
      </DestructibleProp>

      {/* 4. FRAMED POSTER ($45) */}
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
        <mesh>
          <boxGeometry args={[0.08, 1.24, 0.96]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[-0.045, 0, 0]}>
          <boxGeometry args={[0.02, 1.08, 0.8]} />
          <meshStandardMaterial color="#ec4899" emissive="#a855f7" emissiveIntensity={0.2} />
        </mesh>
      </DestructibleProp>
    </group>
  );
};
