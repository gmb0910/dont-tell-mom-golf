import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BallCollider,
  CollisionEnterPayload,
  RapierRigidBody,
  RigidBody,
} from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from './useGameStore';
import { useSessionStore } from './useSessionStore';
import { multiplayerBridge } from './multiplayerBridge';
import { CLUBS, HOLES, NOISE_VALUES } from './constants';
import { predictHighValueImpact } from './ballistic';
import { soundEngine } from '../audio/soundEngine';
import { getGolfBallBumpTexture } from './textures';
import { liveBallPos } from './liveBall';
import { emitImpactBurst } from './ImpactParticles';
import { SurfaceType } from './types';

export const BALL_RADIUS = 0.065;

export const GolfBall: React.FC = () => {
  const rbRef = useRef<RapierRigidBody>(null);
  const clubGroupRef = useRef<THREE.Group>(null);
  const swingAnimRef = useRef<{ active: boolean; elapsed: number }>({ active: false, elapsed: 0 });
  const settleTimerRef = useRef(0);
  const currentSurfaceRef = useRef<SurfaceType>('carpet');
  const lastDrywallDentAtRef = useRef(0);
  const lastNoiseBumpAtRef = useRef(0);
  const lastMpPublishAtRef = useRef(0);
  const shotLaunchedAtRef = useRef(0);
  const sunkThisHoleRef = useRef(false);
  const cupTimerRef = useRef<number | null>(null);

  const holeIndex = useGameStore((s) => s.holeIndex);
  const phase = useGameStore((s) => s.phase);
  const resetBallNonce = useGameStore((s) => s.resetBallNonce);
  const holeResetNonce = useGameStore((s) => s.holeResetNonce);
  const selectedClub = useGameStore((s) => s.selectedClub);
  const ballMoving = useGameStore((s) => s.ballMoving);
  const actNaturalBanner = useGameStore((s) => s.actNaturalBanner);
  const scuffMarks = useGameStore((s) => s.scuffMarks);
  const ballColor = useSessionStore((s) => s.profile.ballColor);
  const ballBump = useMemo(() => getGolfBallBumpTexture(), []);

  const hole = HOLES[holeIndex];

  const triggerCupCelebration = (cupPos: [number, number, number]) => {
    if (sunkThisHoleRef.current) return;
    sunkThisHoleRef.current = true;
    emitImpactBurst(cupPos, 'confetti', 34);
    soundEngine.playCupSink();
    if (cupTimerRef.current !== null) {
      window.clearTimeout(cupTimerRef.current);
    }
    cupTimerRef.current = window.setTimeout(() => {
      cupTimerRef.current = null;
      useGameStore.getState().sinkBallInCup();
    }, 520);
  };

  // Cleanup celebration timeout on unmount
  useEffect(() => {
    return () => {
      if (cupTimerRef.current !== null) {
        window.clearTimeout(cupTimerRef.current);
      }
    };
  }, []);

  // Teleport ball to tee and reset default floor surface on hole load/reset
  useEffect(() => {
    sunkThisHoleRef.current = false;
    if (cupTimerRef.current !== null) {
      window.clearTimeout(cupTimerRef.current);
      cupTimerRef.current = null;
    }
    currentSurfaceRef.current = hole.defaultSurface;
    useGameStore.getState().setCurrentSurface(hole.defaultSurface);
    const rb = rbRef.current;
    const [tx, ty, tz] = hole.teePosition;
    liveBallPos.set(tx, ty, tz);
    if (!rb) return;
    rb.setTranslation({ x: tx, y: ty, z: tz }, true);
    rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
    rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
    settleTimerRef.current = 0;
    useGameStore.getState().setBallPosition([tx, ty, tz]);
    useGameStore.getState().setLastSafePosition([tx, ty, tz]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [holeIndex, holeResetNonce]);

  // Teleport ball to last safe lie on [R] reset or water hazard
  useEffect(() => {
    if (resetBallNonce === 0) return;
    sunkThisHoleRef.current = false;
    currentSurfaceRef.current = hole.defaultSurface;
    useGameStore.getState().setCurrentSurface(hole.defaultSurface);
    const rb = rbRef.current;
    if (!rb) return;
    const [sx, sy, sz] = useGameStore.getState().lastSafePosition;
    liveBallPos.set(sx, sy + 0.05, sz);
    rb.setTranslation({ x: sx, y: sy + 0.05, z: sz }, true);
    rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
    rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
    settleTimerRef.current = 0;
    useGameStore.getState().setBallPosition([sx, sy + 0.05, sz]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetBallNonce]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const rb = rbRef.current;
    const state = useGameStore.getState();

    // Update noise decay and panic timer
    if (state.phase === 'playing') {
      state.decayNoise(dt);
      state.tickPanic(dt);
    }

    if (!rb) return;

    const pos = rb.translation();
    const vel = rb.linvel();

    // 1. Execute pending shot
    if (state.pendingShot && state.phase === 'playing') {
      const shot = state.pendingShot;
      state.consumePendingShot();
      shotLaunchedAtRef.current = performance.now();
      settleTimerRef.current = 0;
      swingAnimRef.current = { active: true, elapsed: 0 };

      // Save safe position before striking
      state.setLastSafePosition([pos.x, pos.y, pos.z]);

      // Sound + noise + 3D strike burst for club strike
      soundEngine.playClubStrike(shot.club, shot.quality);
      let launchVel: [number, number, number] = [...shot.velocity];

      if (shot.quality === 'chunk') {
        state.addNoise(NOISE_VALUES.chunkFloorSlam);
        state.addScuffMark([pos.x, Math.max(0.015, pos.y - BALL_RADIUS + 0.01), pos.z], 'scuff');
        emitImpactBurst([pos.x, pos.y, pos.z], 'chunk', 10);
        state.addPopup('CHUNK! +5% NOISE', 'amber', 'Left a floor scuff');
      } else if (shot.quality === 'skull') {
        state.addNoise(CLUBS[shot.club].swingNoise + 10);
        emitImpactBurst([pos.x, pos.y, pos.z], 'skull', 14);
        state.addPopup('SKULL ROCKET! 140% POWER!', 'red');
      } else {
        state.addNoise(CLUBS[shot.club].swingNoise);
        emitImpactBurst([pos.x, pos.y, pos.z], 'strike', 8);
      }

      // Driver Forbidden Club: Low ceiling / nearby object backswing collision!
      if (shot.club === 'driver') {
        const currentHole = HOLES[state.holeIndex];
        const ceilingClearance = currentHole.ceilingHeight - pos.y;
        const unbrokenTargets = Object.values(state.targets).filter((t) => !t.broken);
        let nearestTarget = null as (typeof unbrokenTargets)[number] | null;
        let nearestDist = 2.35;
        for (const t of unbrokenTargets) {
          const d = Math.hypot(
            t.center[0] - pos.x,
            t.center[1] - pos.y,
            t.center[2] - pos.z
          );
          if (d < nearestDist) {
            nearestDist = d;
            nearestTarget = t;
          }
        }

        if (ceilingClearance < 3.05 || nearestTarget) {
          soundEngine.playDrywallThud(1.0);
          state.addNoise(NOISE_VALUES.driverBackswing);
          if (nearestTarget) {
            state.recordDamage(
              `${nearestTarget.name} (Driver Backswing!)`,
              nearestTarget.cost,
              25,
              nearestTarget.id
            );
          } else {
            state.recordDamage('Ceiling / Drywall Gouge (Driver!)', 85, 18);
          }
          state.addPopup('DRIVER HIT THE CEILING!', 'red', 'Wild deflection!');
          // Slight chaotic deflection on backswing smack
          launchVel = [
            launchVel[0] * 0.92 + (Math.random() - 0.5) * 3.5,
            launchVel[1] * 0.8,
            launchVel[2] * 0.92 + (Math.random() - 0.5) * 2.5,
          ];
        }
      }

      // Predictive "TV Kill-Cam" ballistic raycast the instant ball is struck!
      const predicted = predictHighValueImpact(
        [pos.x, pos.y, pos.z],
        launchVel,
        Object.values(state.targets),
        HOLES[state.holeIndex].ceilingHeight
      );
      if (predicted) {
        state.startKillCam(predicted.target.id, predicted.target.name);
      }

      rb.wakeUp();
      rb.setLinvel({ x: launchVel[0], y: launchVel[1], z: launchVel[2] }, true);
      rb.setAngvel(
        {
          x: launchVel[2] * 0.9,
          y: 0,
          z: -launchVel[0] * 0.9,
        },
        true
      );
    }

    // 2. Apply responsive indoor surface damping when rolling near surface
    const speed = Math.hypot(vel.x, vel.y, vel.z);
    const surf = currentSurfaceRef.current;
    if (Math.abs(vel.y) < 0.45) {
      if (surf === 'carpet') {
        rb.setLinearDamping(1.05);
        rb.setAngularDamping(1.15);
      } else if (surf === 'bed' || surf === 'couch') {
        rb.setLinearDamping(2.35);
        rb.setAngularDamping(2.5);
      } else if (surf === 'hardwood' || surf === 'tile') {
        rb.setLinearDamping(0.2);
        rb.setAngularDamping(0.24);
      } else {
        rb.setLinearDamping(0.45);
        rb.setAngularDamping(0.55);
      }
    } else {
      // In-flight air drag
      rb.setLinearDamping(0.06);
      rb.setAngularDamping(0.12);
    }

    // 3. Update zero-overhead liveBallPos ref at 60 FPS; only touch Zustand store for MP throttled sync
    liveBallPos.set(pos.x, pos.y, pos.z);
    if (useSessionStore.getState().inMultiplayer) {
      const now = performance.now();
      if (now - lastMpPublishAtRef.current > 110) {
        lastMpPublishAtRef.current = now;
        state.setBallPosition([pos.x, pos.y, pos.z]);
        multiplayerBridge.onLocalBallState?.();
      }
    }

    // 4. Out-of-bounds safeguard
    const b = HOLES[state.holeIndex].bounds;
    if (
      pos.y < b.minY ||
      pos.x < b.minX - 1.5 ||
      pos.x > b.maxX + 1.5 ||
      pos.z < b.minZ - 1.5 ||
      pos.z > b.maxZ + 1.5
    ) {
      state.requestResetBall(true, 'OUT OF BOUNDS (+1 STROKE)');
      return;
    }

    // 5. Cup proximity assist (cleanly catches both putts and high-arc Lob Wedge drops!)
    const [cx, cy, cz] = HOLES[state.holeIndex].cupPosition;
    const distXZ = Math.hypot(pos.x - cx, pos.z - cz);
    const distY = Math.abs(pos.y - cy);
    if (state.phase === 'playing' && !sunkThisHoleRef.current && distXZ < 0.42 && distY < 0.46 && speed < 11.5) {
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
      triggerCupCelebration([cx, cy + 0.15, cz]);
      return;
    }

    // 6. Snappy settle detection (plus safety timeout so ball never hangs in motion)
    if (state.ballMoving && !sunkThisHoleRef.current) {
      const sinceShot = performance.now() - shotLaunchedAtRef.current;
      if ((sinceShot > 380 && speed < 0.16) || (sinceShot > 7500 && speed < 0.45)) {
        settleTimerRef.current += dt;
        if (settleTimerRef.current > 0.22) {
          rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
          rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
          liveBallPos.set(pos.x, pos.y, pos.z);
          state.setBallPosition([pos.x, pos.y, pos.z]);
          state.setLastSafePosition([pos.x, pos.y, pos.z]);
          state.setCurrentSurface(currentSurfaceRef.current);
          state.setBallMoving(false);
          multiplayerBridge.onLocalBallState?.();
          settleTimerRef.current = 0;
        }
      } else {
        settleTimerRef.current = 0;
      }
    }

    // 7. Animate unified golf club swinging around a realistic hands pivot above the ball
    if (clubGroupRef.current) {
      clubGroupRef.current.position.set(pos.x, pos.y, pos.z);
      clubGroupRef.current.rotation.y = state.aimYaw;
      const swingPivot = clubGroupRef.current.children[0];
      if (swingPivot) {
        if (swingAnimRef.current.active) {
          swingAnimRef.current.elapsed += dt;
          const p = Math.min(1, swingAnimRef.current.elapsed / 0.22);
          swingPivot.rotation.x = THREE.MathUtils.lerp(-1.05, 0.92, p);
          if (p >= 1) {
            swingAnimRef.current.active = false;
          }
        } else if (state.isCharging) {
          swingPivot.rotation.x = -state.swingPower * 1.15;
        } else {
          swingPivot.rotation.x = THREE.MathUtils.lerp(swingPivot.rotation.x, -0.06, dt * 12);
        }
      }
    }
  });

  const handleCollision = (payload: CollisionEnterPayload) => {
    const state = useGameStore.getState();
    if (state.phase !== 'playing') return;

    const rb = rbRef.current;
    const otherData = (payload.other.rigidBodyObject?.userData ||
      payload.other.colliderObject?.userData) as
      | { kind?: string; surface?: SurfaceType; name?: string }
      | undefined;

    if (!otherData) return;

    const vel = rb?.linvel();
    const pos = rb?.translation();
    const speed = vel ? Math.hypot(vel.x, vel.y, vel.z) : 0;
    const now = performance.now();

    if (otherData.kind === 'cup') {
      const [cx, cy, cz] = HOLES[state.holeIndex].cupPosition;
      if (rb) {
        rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
        rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
      }
      triggerCupCelebration([cx, cy + 0.15, cz]);
      return;
    }

    if (otherData.kind === 'water' || otherData.surface === 'water') {
      soundEngine.playWaterSplash();
      if (pos) emitImpactBurst([pos.x, pos.y, pos.z], 'splash', 16);
      state.addNoise(14);
      state.requestResetBall(true, 'DOG WATER BOWL! (+1 STROKE)');
      return;
    }

    if (otherData.kind === 'fan') {
      if (rb) {
        soundEngine.playMetallicClang(1.4);
        if (pos) emitImpactBurst([pos.x, pos.y, pos.z], 'boost', 12);
        state.addNoise(24);
        state.addPopup('CEILING FAN SMACK!', 'amber');
        rb.setLinvel(
          {
            x: (Math.random() - 0.5) * 11,
            y: -2.2,
            z: (Math.random() - 0.5) * 11,
          },
          true
        );
      }
      return;
    }

    if (otherData.kind === 'roomba') {
      if (rb) {
        soundEngine.playRoombaBeep();
        if (pos) emitImpactBurst([pos.x, pos.y, pos.z], 'boost', 10);
        state.addNoise(10);
        state.addPopup('ROOMBA NUDGED THE BALL!', 'amber');
        rb.applyImpulse({ x: (Math.random() - 0.5) * 1.2, y: 0.2, z: (Math.random() - 0.5) * 1.2 }, true);
        if (!state.ballMoving) {
          shotLaunchedAtRef.current = performance.now();
          state.setBallMoving(true);
        }
      }
      return;
    }

    if (otherData.kind === 'rc_car') {
      if (rb) {
        soundEngine.playRcCarHorn();
        if (pos) emitImpactBurst([pos.x, pos.y, pos.z], 'boost', 12);
        state.addNoise(8);
        state.addPopup('RC MONSTER TRUCK SMACK!', 'amber');
        rb.applyImpulse({ x: (Math.random() - 0.5) * 2.2, y: 0.65, z: -1.4 }, true);
        if (!state.ballMoving) {
          shotLaunchedAtRef.current = performance.now();
          state.setBallMoving(true);
        }
      }
      return;
    }

    if (otherData.kind === 'toy') {
      if (now - lastNoiseBumpAtRef.current > 180) {
        lastNoiseBumpAtRef.current = now;
        soundEngine.playSoftBounce('wood');
        state.addNoise(3);
      }
      return;
    }

    const surf = otherData.surface;
    if (!surf) return;
    currentSurfaceRef.current = surf;

    // Chaos Boosters: Mini-Trampoline & Kitchen Frying Pan (restitution > 1.3)
    if (surf === 'trampoline' && rb) {
      soundEngine.playTrampolineBoing();
      if (pos) emitImpactBurst([pos.x, pos.y, pos.z], 'boost', 14);
      state.addNoise(10);
      state.addPopup('MINI-TRAMPOLINE BOING!', 'green');
      const vx = vel ? vel.x * 1.15 : 0;
      const vz = vel ? vel.z * 1.15 : -4;
      const vy = Math.max(5.8, Math.abs(vel ? vel.y : 3.5) * 1.45);
      rb.setLinvel({ x: vx, y: Math.min(vy, 9.2), z: vz }, true);
      return;
    }

    if (surf === 'frying_pan' && rb) {
      soundEngine.playMetallicClang(1.38);
      if (pos) emitImpactBurst([pos.x, pos.y, pos.z], 'boost', 14);
      state.addNoise(22);
      state.addPopup('FRYING PAN RICOCHET!', 'amber');
      const vx = (vel ? vel.x : 0) * 1.35 + (Math.random() - 0.5) * 2.2;
      const vz = (vel ? vel.z : -3) * 1.35 + (Math.random() - 0.5) * 2.2;
      const vy = Math.max(4.8, Math.abs(vel ? vel.y : 3) * 1.4);
      rb.setLinvel({ x: vx, y: Math.min(vy, 8.5), z: vz }, true);
      return;
    }

    // Standard indoor surface sounds & noise
    if (now - lastNoiseBumpAtRef.current < 240) return;

    if (surf === 'drywall' && speed > 2.4) {
      lastNoiseBumpAtRef.current = now;
      soundEngine.playDrywallThud(Math.min(1, speed / 12));
      state.addNoise(NOISE_VALUES.drywall);
      // Hard wall strike leaves a $85 Drywall Dent
      if (speed > 8.2 && now - lastDrywallDentAtRef.current > 1400 && rb) {
        lastDrywallDentAtRef.current = now;
        const p = rb.translation();
        state.addScuffMark([p.x, p.y, p.z], 'dent');
        state.recordDamage('Drywall Dent', 85, 8);
      }
    } else if (surf === 'carpet' && speed > 2.2) {
      lastNoiseBumpAtRef.current = now;
      soundEngine.playSoftBounce('carpet');
      state.addNoise(NOISE_VALUES.carpet);
    } else if ((surf === 'bed' || surf === 'couch') && speed > 1.8) {
      lastNoiseBumpAtRef.current = now;
      soundEngine.playSoftBounce('bed');
      state.addNoise(NOISE_VALUES.bed);
    } else if ((surf === 'hardwood' || surf === 'tile') && speed > 2.6) {
      lastNoiseBumpAtRef.current = now;
      soundEngine.playSoftBounce('hardwood');
      state.addNoise(surf === 'tile' ? NOISE_VALUES.tile : NOISE_VALUES.hardwood);
    } else if (surf === 'wood' && speed > 2.4) {
      lastNoiseBumpAtRef.current = now;
      soundEngine.playSoftBounce('wood');
      state.addNoise(NOISE_VALUES.wood);
    }
  };

  const showClub =
    phase === 'playing' && (!ballMoving || swingAnimRef.current.active) && !actNaturalBanner;
  const clubColor = CLUBS[selectedClub].color;

  return (
    <>
      <RigidBody
        ref={rbRef}
        type="dynamic"
        position={hole.teePosition}
        colliders={false}
        ccd={true}
        mass={0.45}
        restitution={0.56}
        friction={0.42}
        linearDamping={0.4}
        angularDamping={0.5}
        onCollisionEnter={handleCollision}
        userData={{ kind: 'ball' }}
      >
        <BallCollider args={[BALL_RADIUS]} />
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[BALL_RADIUS, 24, 24]} />
          <meshStandardMaterial
            color={ballColor || '#ffffff'}
            bumpMap={ballBump}
            bumpScale={0.008}
            roughness={0.24}
            metalness={0.06}
          />
        </mesh>
      </RigidBody>

      {/* Unified, properly joined low-poly golf club positioned cleanly behind the ball */}
      {showClub && (
        <group ref={clubGroupRef}>
          {/* Swing Pivot at Hands Height */}
          <group position={[0.26, 0.72, 0.14]}>
            {/* Single Angled Shaft Assembly (all parts in the SAME local axis!) */}
            <group rotation={[0, 0, -0.26]}>
              {/* Rubber Grip (Top of shaft) */}
              <mesh position={[0, -0.02, 0]} castShadow>
                <cylinderGeometry args={[0.017, 0.015, 0.24, 12]} />
                <meshStandardMaterial color="#1e293b" roughness={0.85} />
              </mesh>
              {/* Grip Accent Ring */}
              <mesh position={[0, -0.14, 0]}>
                <cylinderGeometry args={[0.0175, 0.0175, 0.02, 12]} />
                <meshStandardMaterial color={clubColor} roughness={0.4} />
              </mesh>
              {/* Tapered Chrome Shaft */}
              <mesh position={[0, -0.44, 0]} castShadow>
                <cylinderGeometry args={[0.012, 0.009, 0.58, 10]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
              </mesh>
              {/* Black Hosel Ferrule */}
              <mesh position={[0, -0.73, 0]}>
                <cylinderGeometry args={[0.013, 0.014, 0.04, 10]} />
                <meshStandardMaterial color="#0f172a" roughness={0.4} />
              </mesh>
              {/* Club Head attached directly to bottom of hosel */}
              <group position={[-0.055, -0.76, -0.01]} rotation={[0, 0, 0.26]}>
                {selectedClub === 'driver' ? (
                  <>
                    <mesh castShadow>
                      <boxGeometry args={[0.14, 0.09, 0.12]} />
                      <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.22} />
                    </mesh>
                    <mesh position={[0, 0.047, 0]}>
                      <boxGeometry args={[0.12, 0.012, 0.1]} />
                      <meshStandardMaterial color={clubColor} metalness={0.4} roughness={0.3} />
                    </mesh>
                  </>
                ) : selectedClub === 'putter' ? (
                  <mesh castShadow>
                    <boxGeometry args={[0.14, 0.04, 0.048]} />
                    <meshStandardMaterial color={clubColor} metalness={0.7} roughness={0.22} />
                  </mesh>
                ) : (
                  <>
                    <mesh rotation={[0.22, 0, 0]} castShadow>
                      <boxGeometry args={[0.12, 0.065, 0.026]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.18} />
                    </mesh>
                    <mesh position={[0, -0.012, 0.014]} rotation={[0.22, 0, 0]}>
                      <boxGeometry args={[0.1, 0.036, 0.012]} />
                      <meshStandardMaterial color={clubColor} metalness={0.4} roughness={0.35} />
                    </mesh>
                  </>
                )}
              </group>
            </group>
          </group>
        </group>
      )}

      {/* Chunk scuff marks & Drywall dents */}
      {scuffMarks.map((mark) => (
        <mesh
          key={mark.id}
          position={mark.position}
          rotation={mark.kind === 'scuff' ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
        >
          {mark.kind === 'scuff' ? (
            <>
              <circleGeometry args={[0.14, 12]} />
              <meshBasicMaterial color="#1f1712" transparent opacity={0.55} />
            </>
          ) : (
            <>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#334155" roughness={0.95} />
            </>
          )}
        </mesh>
      ))}
    </>
  );
};
