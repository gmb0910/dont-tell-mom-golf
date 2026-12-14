import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BallCollider,
  IntersectionEnterPayload,
  interactionGroups,
  useBeforePhysicsStep,
  useAfterPhysicsStep,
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

import {
  BALL_RADIUS,
  STEP,
  bankVelocity,
  GATES,
  isInsideGate,
  kick,
  Point,
  rebound,
  DRUM,
  PAN,
} from './tricks';
import { cupContact, cupShape } from './cup';
export { BALL_RADIUS };

export const GolfBall: React.FC = () => {
  const rbRef = useRef<RapierRigidBody>(null);
  const clubGroupRef = useRef<THREE.Group>(null);
  const swingAnimRef = useRef<{ active: boolean; elapsed: number }>({ active: false, elapsed: 0 });
  const settleTimerRef = useRef(0);
  const currentSurfaceRef = useRef<SurfaceType>('carpet');
  const lastDrywallDentAtRef = useRef(0);
  const lastNoiseBumpAtRef = useRef(0);
  const lastMpPublishAtRef = useRef(0);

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
  const ballData = useMemo(() => ({ kind: 'ball', impactSpeed: 0 }), []);
  const incoming = useRef<Point>([0, 0, 0]);
  const lastBoost = useRef(-Infinity);
  const lastBank = useRef(-Infinity);
  const flightTime = useRef(0);

  useBeforePhysicsStep((world) => {
    const rb = rbRef.current;
    if (!rb || sunkThisHoleRef.current) return;
    const v = rb.linvel();
    incoming.current = [v.x, v.y, v.z];
    ballData.impactSpeed = Math.hypot(v.x, v.y, v.z);
    if (!useGameStore.getState().ballMoving) return;
    flightTime.current += world.timestep;
    const speed = Math.hypot(v.x, v.z);
    const surface = currentSurfaceRef.current;
    // Progressive rolling resistance cuts long low-speed tails on hard floors.
    const drag =
      surface === 'carpet'
        ? 0.88
        : surface === 'bed' || surface === 'couch'
          ? 2.5
          : surface === 'wood'
            ? 0.56
            : 0.34;
    const damping = Math.abs(v.y) < 0.25 ? drag + 0.95 / Math.max(speed, 0.25) : 0.025;
    rb.setLinearDamping(damping);
    rb.setAngularDamping(damping);
  });

  const triggerCupCelebration = (cupPos: [number, number, number]) => {
    if (sunkThisHoleRef.current) return;
    sunkThisHoleRef.current = true;
    emitImpactBurst(cupPos, 'confetti', 34);
    soundEngine.playCupSink();
    rbRef.current?.setEnabled(false);
    if (cupTimerRef.current !== null) {
      window.clearTimeout(cupTimerRef.current);
    }
    cupTimerRef.current = window.setTimeout(() => {
      cupTimerRef.current = null;
      useGameStore.getState().sinkBallInCup();
    }, 520);
  };

  const cup = useMemo(() => cupShape(holeIndex), [holeIndex]);
  const rimHit = useRef(-Infinity);
  useAfterPhysicsStep(() => {
    const rb = rbRef.current;
    const state = useGameStore.getState();
    if (
      !rb ||
      !state.ballMoving ||
      state.pendingShot ||
      sunkThisHoleRef.current ||
      state.phase !== 'playing'
    )
      return;
    // End one-shot attempts on a simulation tick so frame rate cannot
    // change how long the ball is still able to score.
    if (state.smash) {
      const t = flightTime.current;
      const v = rb.linvel();
      const speed = Math.hypot(v.x, v.y, v.z);
      const slow = (t > 0.38 && speed < 0.16) || (t > 6.5 && speed < 1.1);
      settleTimerRef.current = slow ? settleTimerRef.current + STEP : 0;
      if (settleTimerRef.current > 0.22 || t > 12) {
        state.finishSmash(false);
        return;
      }
    }
    const p = rb.translation();
    const [cx, , cz] = hole.cupPosition;
    if (flightTime.current - rimHit.current < 0.35) {
      if (Math.hypot(p.x - cx, p.z - cz) > cup.radius + 0.04 || p.y > cup.lip + 0.04)
        rimHit.current = -Infinity;
      else return;
    }
    const result = cupContact(hole.cupPosition, cup, p, rb.linvel());
    if (!result) return;
    if (result === 'sink') {
      liveBallPos.set(p.x, p.y, p.z);
      triggerCupCelebration([cx, cup.lip, cz]);
      return;
    }
    rimHit.current = flightTime.current;
    rb.setLinvel({ x: result[0], y: result[1], z: result[2] }, true);
    soundEngine.playMetallicClang(0.8);
    emitImpactBurst([p.x, p.y, p.z], 'strike', 15);
    state.addNoise(5);
    state.addPopup('Rim out! Try less power', 'amber');
  });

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
    if (resetBallNonce === 0 || sunkThisHoleRef.current) return;
    sunkThisHoleRef.current = false;
    currentSurfaceRef.current = hole.defaultSurface;
    useGameStore.getState().setCurrentSurface(hole.defaultSurface);
    const rb = rbRef.current;
    if (!rb) return;
    const [sx, sy, sz] = useGameStore.getState().lastSafePosition;
    rb.setEnabled(true);
    liveBallPos.set(sx, sy + 0.05, sz);
    rb.setTranslation({ x: sx, y: sy + 0.05, z: sz }, true);
    rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
    rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
    settleTimerRef.current = 0;
    useGameStore.getState().setBallPosition([sx, sy + 0.05, sz]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetBallNonce]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.12);
    const rb = rbRef.current;
    const state = useGameStore.getState();

    if (sunkThisHoleRef.current || (state.paused && !useSessionStore.getState().inMultiplayer))
      return;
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

      settleTimerRef.current = 0;
      swingAnimRef.current = { active: true, elapsed: 0 };

      // Save safe position before striking
      state.setLastSafePosition([pos.x, pos.y, pos.z]);

      // Sound + noise + 3D strike burst for club strike
      soundEngine.playClubStrike(shot.club, shot.quality);
      const launchVel = shot.velocity;
      flightTime.current = 0;
      rimHit.current = -Infinity;
      lastBoost.current = lastBank.current = -Infinity;
      if (shot.quality === 'skull') {
        state.addTrick('Rocket');
        state.triggerCameraShake(0.32);
      }

      if (shot.quality === 'chunk') {
        state.addNoise(NOISE_VALUES.chunkFloorSlam);
        state.addScuffMark([pos.x, Math.max(0.015, pos.y - BALL_RADIUS + 0.01), pos.z], 'scuff');
        emitImpactBurst([pos.x, pos.y, pos.z], 'chunk', 10);
        state.addPopup(
          state.smash ? 'Chunk! Try more power' : 'CHUNK! +5% NOISE',
          'amber',
          'Left a floor scuff',
        );
      } else if (shot.quality === 'skull') {
        state.addNoise(CLUBS[shot.club].swingNoise + 10);
        emitImpactBurst([pos.x, pos.y, pos.z], 'skull', 14);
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
          const d = Math.hypot(t.center[0] - pos.x, t.center[1] - pos.y, t.center[2] - pos.z);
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
              nearestTarget.id,
            );
          } else {
            state.recordDamage('Ceiling / Drywall Gouge (Driver!)', 85, 18);
          }
          state.addPopup('Backswing damage!', 'red');
        }
      }

      // Predictive "TV Kill-Cam" ballistic raycast the instant ball is struck!
      const predicted = predictHighValueImpact(
        [pos.x, pos.y, pos.z],
        launchVel,
        Object.values(state.targets),
        HOLES[state.holeIndex].ceilingHeight,
      );
      if (predicted) {
        state.startKillCam(predicted.target.id, predicted.target.name);
      }

      rb.setEnabled(true);
      rb.wakeUp();
      rb.setLinvel({ x: launchVel[0], y: launchVel[1], z: launchVel[2] }, true);
      rb.setAngvel(
        {
          x: launchVel[2] * 0.9,
          y: 0,
          z: -launchVel[0] * 0.9,
        },
        true,
      );
    }

    const speed = Math.hypot(vel.x, vel.y, vel.z);
    // Track the camera every frame. Throttle distance readouts and network updates.
    liveBallPos.set(pos.x, pos.y, pos.z);
    if (state.ballMoving || state.ballPosition[1] - pos.y > 0.01) {
      const now = performance.now();
      if (now - lastMpPublishAtRef.current > 110) {
        lastMpPublishAtRef.current = now;
        state.setBallPosition([pos.x, pos.y, pos.z]);
        if (useSessionStore.getState().inMultiplayer) multiplayerBridge.onLocalBallState?.();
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

    const [cx, cy, cz] = hole.cupPosition;
    const distXZ = Math.hypot(pos.x - cx, pos.z - cz);
    const distY = Math.abs(pos.y - cy);

    // Snappy settle detection (plus safety timeout so ball never hangs in motion)
    if (!state.smash && state.ballMoving && !sunkThisHoleRef.current) {
      if (flightTime.current > 12) {
        state.requestResetBall(false, 'Stuck! Back to your last lie');
        return;
      }
      const sinceShot = flightTime.current * 1000;
      if ((sinceShot > 380 && speed < 0.16) || (sinceShot > 6500 && speed < 1.1)) {
        settleTimerRef.current += dt;
        if (settleTimerRef.current > 0.22) {
          rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
          rb.setAngvel({ x: 0, y: 0, z: 0 }, true);
          liveBallPos.set(pos.x, pos.y, pos.z);
          state.setBallPosition([pos.x, pos.y, pos.z]);
          state.setAimYaw(Math.atan2(pos.x - cx, pos.z - cz));
          state.resetOrbit();
          if (distXZ < 2.6 && distY < 0.45) state.selectClub('putter');
          state.setCurrentSurface(currentSurfaceRef.current);
          // Lock a settled lie so a passing vacuum cannot silently steal a turn.
          rb.setEnabled(false);
          state.setBallMoving(false);
          multiplayerBridge.onLocalBallState?.();
          settleTimerRef.current = 0;
        }
      } else {
        settleTimerRef.current = 0;
      }
    }

    // Animate unified golf club swinging around a realistic hands pivot above the ball
    if (clubGroupRef.current) {
      clubGroupRef.current.visible = !state.ballMoving || swingAnimRef.current.active;
      if (!state.ballMoving) clubGroupRef.current.position.set(pos.x, pos.y, pos.z);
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

  const handleCollision = (payload: IntersectionEnterPayload) => {
    const state = useGameStore.getState();
    if (state.phase !== 'playing' || sunkThisHoleRef.current) return;

    const rb = rbRef.current;
    const otherData = (payload.other.rigidBodyObject?.userData ||
      payload.other.colliderObject?.userData) as
      | { kind?: string; surface?: SurfaceType; name?: string }
      | undefined;

    if (!otherData) return;

    const vel = rb?.linvel();
    const pos = rb?.translation();
    const speed = vel ? Math.hypot(vel.x, vel.y, vel.z) : 0;
    const now = state.smash ? 2000 + flightTime.current * 1000 : performance.now();

    if (otherData.kind === 'water' || otherData.surface === 'water') {
      soundEngine.playWaterSplash();
      if (pos) emitImpactBurst([pos.x, pos.y, pos.z], 'splash', 16);
      state.addNoise(14);
      state.requestResetBall(
        true,
        state.holeIndex === 5 ? 'Koi pond! +1 stroke' : 'Dog bowl! +1 stroke',
      );
      return;
    }

    if (!rb || !pos || !vel || !state.ballMoving) return;
    const kind = otherData.kind;
    const [ix, iy, iz] = incoming.current;
    const t = flightTime.current;
    const boost = (name: string, v: Point) => {
      lastBoost.current = t;
      state.addTrick(name);
      emitImpactBurst([pos.x, pos.y, pos.z], 'boost', 26);
      state.triggerCameraShake(0.24);
      state.addNoise(8);
      rb.setLinvel({ x: v[0], y: v[1], z: v[2] }, true);
    };
    if (kind === 'gate' && !state.tricks.includes('Air express') && iz < 0) {
      const gate = GATES[state.holeIndex];
      if (!gate || !isInsideGate(pos, gate)) return;
      soundEngine.playTrampolineBoing();
      boost('Air express', rebound(incoming.current, gate));
      return;
    }
    if (kind === 'drum' && !state.tricks.includes('Drum solo')) {
      soundEngine.playTrampolineBoing();
      boost('Drum solo', rebound(incoming.current, DRUM));
      return;
    }
    if (kind === 'bumper' && t - lastBoost.current > 0.25) {
      soundEngine.playMetallicClang(1.2);
      const scale = 9 / Math.max(1, Math.hypot(vel.x, vel.z));
      boost('Pinball', [scale * vel.x, 2.6, scale * vel.z]);
      return;
    }
    if (kind === 'kicker' && t - lastBoost.current > 0.22 && iz < -1 && iy < 1) {
      soundEngine.playTrampolineBoing();
      boost('Ramp jump', kick(incoming.current, state.holeIndex));
      return;
    }
    if (kind === 'tray' && t - lastBoost.current > 0.12 && speed > 1.4) {
      const multiplier =
        Math.min(16, Math.max(7, ballData.impactSpeed * 1.13)) /
        Math.max(0.1, Math.hypot(vel.x, vel.z));
      soundEngine.playMetallicClang(1.45);
      boost('Ricochet', [
        vel.x * multiplier,
        Math.min(3.2, 1.18 + Math.abs(iy) * 0.38),
        vel.z * multiplier,
      ]);
      return;
    }
    if (
      (kind === 'wall' || kind === 'ceiling' || kind === 'destructible') &&
      speed > 2 &&
      t - lastBank.current > 0.1
    ) {
      const [x, y, z] = bankVelocity(incoming.current, [vel.x, vel.y, vel.z]);
      rb.setLinvel({ x, y, z }, true);
      if (kind !== 'destructible') state.addTrick(kind === 'wall' ? 'Bank shot' : 'Ceiling bank');
      lastBank.current = t;
      emitImpactBurst([pos.x, pos.y, pos.z], 'strike', 12);
    }
    if (kind === 'fan' || kind === 'roomba' || kind === 'rc_car') {
      if (t - lastBoost.current < 0.24) return;
      const side = Math.sign(vel.x || ix || 1);
      if (kind === 'fan') {
        soundEngine.playMetallicClang(1.4);
        boost('Fan spike', [side * 5, -4, -6]);
      } else if (kind === 'roomba') {
        soundEngine.playRoombaBeep();
        boost('Vacuum pop', [side * 3, 3.8, -4.5]);
      } else {
        soundEngine.playRcCarHorn();
        boost('Truck launch', [ix * 0.6, 5, -6]);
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
    if (surf !== 'drywall' && surf !== 'trampoline' && surf !== 'frying_pan')
      currentSurfaceRef.current = surf;
    if ((surf === 'trampoline' || surf === 'frying_pan') && t - lastBoost.current > 0.25) {
      if (surf === 'trampoline') {
        soundEngine.playTrampolineBoing();
        boost('Trampoline', [ix * 0.85, 6.2, Math.min(-3, iz)]);
      } else {
        soundEngine.playMetallicClang(1.38);
        boost('Pan flip', rebound(incoming.current, PAN));
      }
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
        restitution={0.5}
        friction={0.26}
        linearDamping={0.4}
        angularDamping={0.5}
        onCollisionEnter={handleCollision}
        onIntersectionEnter={handleCollision}
        userData={ballData}
      >
        <BallCollider
          args={[BALL_RADIUS]}
          mass={0.14}
          collisionGroups={interactionGroups(1, [0])}
        />
        <mesh renderOrder={10}>
          <sphereGeometry args={[BALL_RADIUS * 1.025, 24, 24]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.78}
            depthFunc={THREE.GreaterDepth}
            depthWrite={false}
          />
        </mesh>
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
