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

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const state = useGameStore.getState();
    const hole = HOLES[state.holeIndex];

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

      // Hold slow-mo until 0.4s after impact (in real-time ~0.55s) or 2.6s safety fallback
      if ((elapsedSinceImpact !== null && elapsedSinceImpact > 0.45) || elapsedSinceStart > 2.6) {
        state.endKillCam();
      } else {
        // Smoothly stay at 0.25x during kill-cam
        if (state.timeScale > 0.26) {
          state.setTimeScale(THREE.MathUtils.lerp(state.timeScale, 0.25, dt * 10));
        }
        const target = state.killCam.targetId ? state.targets[state.killCam.targetId] : null;
        const tx = target ? target.center[0] : bx;
        const ty = target ? target.center[1] : by + 0.5;
        const tz = target ? target.center[2] : bz - 2;

        // Compute perpendicular side-tracking vector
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
        camera.lookAt(currentLookRef.current);
        return;
      }
    } else if (state.timeScale < 0.99) {
      // Smoothly restore normal physics speed after Kill-Cam
      const nextScale = THREE.MathUtils.lerp(state.timeScale, 1, dt * 6);
      state.setTimeScale(nextScale > 0.985 ? 1 : nextScale);
    }

    // 3. Normal gameplay follow + Right-Click / Q-E room inspection orbit
    const totalYaw = state.aimYaw + state.cameraOrbitYaw;
    const dist = state.ballMoving ? 3.55 : 2.95;
    const heightOffset = 1.05 + Math.sin(state.cameraOrbitPitch) * 1.15;

    const rawCamX = bx + Math.sin(totalYaw) * dist;
    const rawCamZ = bz + Math.cos(totalYaw) * dist;
    const rawCamY = by + heightOffset;

    // Clamp cleanly inside room walls and below ceiling so camera never clips outside
    const clampedX = THREE.MathUtils.clamp(rawCamX, hole.bounds.minX + 0.45, hole.bounds.maxX - 0.45);
    const clampedZ = THREE.MathUtils.clamp(rawCamZ, hole.bounds.minZ + 0.45, hole.bounds.maxZ - 0.45);
    const clampedY = THREE.MathUtils.clamp(rawCamY, by + 0.55, hole.ceilingHeight - 0.25);

    desiredPosRef.current.set(clampedX, clampedY, clampedZ);

    const lookAhead = state.ballMoving ? 0.5 : 2.2;
    desiredLookRef.current.set(
      bx - Math.sin(totalYaw) * lookAhead,
      by + 0.38,
      bz - Math.cos(totalYaw) * lookAhead
    );

    const lerpSpeed = state.ballMoving ? 5.5 : 8.5;
    camera.position.lerp(desiredPosRef.current, dt * lerpSpeed);
    currentLookRef.current.lerp(desiredLookRef.current, dt * 10);
    camera.lookAt(currentLookRef.current);
  });

  return null;
};
