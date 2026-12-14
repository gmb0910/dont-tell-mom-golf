import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from './useGameStore';
import { HOLES } from './constants';
import { liveBallPos } from './liveBall';

export const CameraRig: React.FC = () => {
  const { camera } = useThree();
  const desiredPosRef = useRef(new THREE.Vector3(0, 2.0, 5.6));
  const desiredLookRef = useRef(new THREE.Vector3(0, 0.5, 0));
  const currentLookRef = useRef(new THREE.Vector3(0, 0.5, 0));
  const lastHole = useRef(-1);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.085);
    const state = useGameStore.getState();
    const hole = HOLES[state.holeIndex];

    // Smoothly decay camera shake each frame
    state.decayCameraShake(dt);

    if (!state.ready || state.paused) return;
    const bx = liveBallPos.x;
    const by = liveBallPos.y;
    const bz = liveBallPos.z;

    // 2. Predictive "TV Kill-Cam" slow-motion dramatic side-tracking camera
    if (state.killCam.active) {
      const now = performance.now();
      const elapsedSinceStart = (now - state.killCam.startedAt) / 1000;
      const elapsedSinceImpact =
        state.killCam.impactedAt !== null ? (now - state.killCam.impactedAt) / 1000 : null;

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
          bx + perpX * 1.95 - (dx / len) * 0.8,
          hole.bounds.minX + 0.45,
          hole.bounds.maxX - 0.45,
        );
        const camY = THREE.MathUtils.clamp(by + 0.55, 0.5, hole.ceilingHeight - 0.3);
        const camZ = THREE.MathUtils.clamp(
          bz + perpZ * 1.95 - (dz / len) * 0.8,
          hole.bounds.minZ + 0.45,
          hole.bounds.maxZ - 0.45,
        );

        desiredPosRef.current.set(camX, camY, camZ);
        desiredLookRef.current.set(
          THREE.MathUtils.lerp(bx, tx, 0.35),
          THREE.MathUtils.lerp(by, ty, 0.35),
          THREE.MathUtils.lerp(bz, tz, 0.35),
        );
        camera.position.lerp(desiredPosRef.current, dt * 11);
        currentLookRef.current.lerp(desiredLookRef.current, Math.min(1, dt * 14));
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
      desiredPosRef.current.set(
        midX,
        Math.max(
          hole.ceilingHeight + 5.2,
          10,
          (hole.bounds.maxX + 0.6) / (0.58 * Math.min(1, window.innerWidth / window.innerHeight)),
        ),
        midZ + 0.5,
      );
      desiredLookRef.current.set(midX, 0.35, midZ - 0.4);
      camera.position.lerp(desiredPosRef.current, dt * 6.5);
      currentLookRef.current.lerp(desiredLookRef.current, dt * 7.5);
      camera.lookAt(currentLookRef.current);
      return;
    }

    // 4. Normal gameplay follow + orbit
    const totalYaw = state.aimYaw + state.cameraOrbitYaw;
    const dx = Math.sin(totalYaw);
    const dz = Math.cos(totalYaw);
    const upper = state.holeIndex === 2 && by > 2 && bz > 2.8;
    const { minX, maxX, minZ, maxZ } = hole.bounds;
    const back = (value: number, dir: number, lo: number, hi: number) =>
      Math.abs(dir) < 0.001 ? Infinity : ((dir > 0 ? hi - 0.18 : lo + 0.18) - value) / dir;
    const dist = Math.max(
      0.08,
      Math.min(
        state.ballMoving ? 2.65 : 1.84,
        back(bx, dx, upper ? -2.4 : minX, upper ? 2.4 : maxX),
        back(bz, dz, minZ, maxZ),
      ),
    );
    const height = Math.min(hole.ceilingHeight - 0.16 - by, 0.78 + state.cameraOrbitPitch * 0.85);
    desiredPosRef.current.set(bx + dx * dist, by + height, bz + dz * dist);
    // Keep a constant amount of headroom, including when pressed against a wall.
    const pitch = Math.atan2(height, dist) - (state.ballMoving ? 0.08 : 0.2);
    const reach = Math.hypot(dist, height);
    desiredLookRef.current.set(
      bx + dx * (dist - Math.cos(pitch) * reach),
      by + height - Math.sin(pitch) * reach,
      bz + dz * (dist - Math.cos(pitch) * reach),
    );
    const snap = lastHole.current !== state.holeResetNonce;
    lastHole.current = state.holeResetNonce;
    const follow = snap ? 1 : 1 - Math.exp(-dt * (state.ballMoving ? 10 : 16));
    camera.position.lerp(desiredPosRef.current, follow);
    currentLookRef.current.lerp(desiredLookRef.current, follow);
    applyShake(camera.position, state.cameraShake, clock.getElapsedTime());
    camera.lookAt(currentLookRef.current);
  });

  return null;
};

function applyShake(pos: THREE.Vector3, intensity: number, elapsed: number) {
  if (intensity <= 0.004 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const amp = intensity * 0.16;
  pos.x += Math.sin(elapsed * 68) * amp;
  pos.y += Math.cos(elapsed * 81) * amp * 0.75;
  pos.z += Math.sin(elapsed * 59 + 1.3) * amp * 0.6;
}
