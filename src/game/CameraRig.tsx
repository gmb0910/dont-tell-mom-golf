import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from './useGameStore';
import { HOLES } from './constants';

export const CameraRig: React.FC = () => {
  const { camera } = useThree();
  const desiredPosRef = useRef(new THREE.Vector3(0, 2.2, 7));
  const desiredLookRef = useRef(new THREE.Vector3(0, 0.6, 0));
  const currentLookRef = useRef(new THREE.Vector3(0, 0.6, 0));
  const titleAngleRef = useRef(0.45);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const state = useGameStore.getState();
    const hole = HOLES[state.holeIndex];

    // Smoothly decay camera shake each frame
    state.decayCameraShake(dt);

    // 1. Title screen: smooth live rotating 3D preview of Hole 1
    if (state.phase === 'title') {
      titleAngleRef.current += dt * 0.24;
      const r = 4.6;
      const cx = Math.sin(titleAngleRef.current) * r;
      const cz = Math.cos(titleAngleRef.current) * r;
      desiredPosRef.current.set(cx, 2.15, cz);
      desiredLookRef.current.set(0, 0.85, -0.8);
      camera.position.lerp(desiredPosRef.current, dt * 3);
      currentLookRef.current.lerp(desiredLookRef.current, dt * 3);
      camera.lookAt(currentLookRef.current);
      return;
    }

    const [bx, by, bz] = state.ballPosition;

    // 2. Predictive "TV Kill-Cam" slow-motion dramatic side-tracking camera
    if (state.killCam.active) {
      const now = performance.now();
      const elapsedSinceStart = (now - state.killCam.startedAt) / 1000;
      const elapsedSinceImpact =
        state.killCam.impactedAt !== null ? (now - state.killCam.impactedAt) / 1000 : null;

      // Hold slow-mo until 0.45s after impact or 2.6s safety fallback
      if ((elapsedSinceImpact !== null && elapsedSinceImpact > 0.45) || elapsedSinceStart > 2.6) {
        state.endKillCam();
      } else {
        if (state.timeScale > 0.26) {
          state.setTimeScale(THREE.MathUtils.lerp(state.timeScale, 0.25, dt * 10));
        }
        const target = state.killCam.targetId ? state.targets[state.killCam.targetId] : null;
        const tx = target ? target.center[0] : bx;
        const ty = target ? target.center[1] : by + 0.5;
        const tz = target ? target.center[2] : bz - 2;

        const dx = tx - bx;
        const dz = tz - bz;
        const len = Math.max(0.001, Math.hypot(dx, dz));
        const perpX = (-dz / len) * state.killCam.cameraSide;
        const perpZ = (dx / len) * state.killCam.cameraSide;

        const camX = THREE.MathUtils.clamp(
          bx + perpX * 2.15 - (dx / len) * 0.9,
          hole.bounds.minX + 0.55,
          hole.bounds.maxX - 0.55
        );
        const camY = THREE.MathUtils.clamp(by + 0.55, 0.5, hole.ceilingHeight - 0.35);
        const camZ = THREE.MathUtils.clamp(
          bz + perpZ * 2.15 - (dz / len) * 0.9,
          hole.bounds.minZ + 0.55,
          hole.bounds.maxZ - 0.55
        );

        desiredPosRef.current.set(camX, camY, camZ);
        desiredLookRef.current.set(
          THREE.MathUtils.lerp(bx, tx, 0.35),
          THREE.MathUtils.lerp(by, ty, 0.35),
          THREE.MathUtils.lerp(bz, tz, 0.35)
        );
        camera.position.lerp(desiredPosRef.current, dt * 11);
        currentLookRef.current.lerp(desiredLookRef.current, dt * 14);
        applyShake(camera.position, state.cameraShake, clock.getElapsedTime());
        camera.lookAt(currentLookRef.current);
        return;
      }
    } else if (state.timeScale < 0.99) {
      const nextScale = THREE.MathUtils.lerp(state.timeScale, 1, dt * 6);
      state.setTimeScale(nextScale > 0.985 ? 1 : nextScale);
    }

    // 3. Elevated Room Overview Peek (Tab / Peek button) for scouting bank lanes & hazards
    if (state.topDownPeek && !state.ballMoving) {
      const midX = (hole.bounds.minX + hole.bounds.maxX) * 0.5;
      const midZ = (hole.bounds.minZ + hole.bounds.maxZ) * 0.5;
      desiredPosRef.current.set(midX, Math.max(hole.ceilingHeight + 5.8, 9.2), midZ + 4.8);
      desiredLookRef.current.set(midX, 0.4, midZ - 0.5);
      camera.position.lerp(desiredPosRef.current, dt * 6.5);
      currentLookRef.current.lerp(desiredLookRef.current, dt * 7.5);
      camera.lookAt(currentLookRef.current);
      return;
    }

    // 4. Normal gameplay follow + Right-Click / Q-E room inspection orbit
    // Framed so the golf ball, clubhead & tee sit cleanly ABOVE the bottom HUD while keeping ceiling fan & TV in sight!
    const totalYaw = state.aimYaw + state.cameraOrbitYaw;
    const dist = state.ballMoving ? 3.2 : 2.25;
    const heightOffset = 0.85 + Math.sin(state.cameraOrbitPitch) * 0.55;

    const rawCamX = bx + Math.sin(totalYaw) * dist;
    const rawCamZ = bz + Math.cos(totalYaw) * dist;
    const rawCamY = by + heightOffset;

    const clampedX = THREE.MathUtils.clamp(rawCamX, hole.bounds.minX + 0.45, hole.bounds.maxX - 0.45);
    const clampedZ = THREE.MathUtils.clamp(rawCamZ, hole.bounds.minZ + 0.45, hole.bounds.maxZ - 0.45);
    const clampedY = THREE.MathUtils.clamp(rawCamY, by + 0.65, hole.ceilingHeight - 0.25);

    desiredPosRef.current.set(clampedX, clampedY, clampedZ);

    const lookAhead = state.ballMoving ? 0.6 : 1.15;
    desiredLookRef.current.set(
      bx - Math.sin(totalYaw) * lookAhead,
      by + 0.24,
      bz - Math.cos(totalYaw) * lookAhead
    );

    const lerpSpeed = state.ballMoving ? 5.5 : 8.5;
    camera.position.lerp(desiredPosRef.current, dt * lerpSpeed);
    currentLookRef.current.lerp(desiredLookRef.current, dt * 10);
    applyShake(camera.position, state.cameraShake, clock.getElapsedTime());
    camera.lookAt(currentLookRef.current);
  });

  return null;
};

function applyShake(pos: THREE.Vector3, intensity: number, elapsed: number) {
  if (intensity <= 0.004) return;
  const amp = intensity * 0.16;
  pos.x += Math.sin(elapsed * 68) * amp;
  pos.y += Math.cos(elapsed * 81) * amp * 0.75;
  pos.z += Math.sin(elapsed * 59 + 1.3) * amp * 0.6;
}
