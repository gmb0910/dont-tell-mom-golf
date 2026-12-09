import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from './useGameStore';

const TRAIL_COUNT = 18;

/**
 * Lightweight zero-allocation InstancedMesh trail behind the golf ball.
 * Turns fiery red-orange on Red Skull Zone rockets and bright gold during Kill-Cam!
 */
export const BallTrail: React.FC = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const historyRef = useRef<THREE.Vector3[]>(
    Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector3(0, -100, 0))
  );
  const headRef = useRef(0);
  const sampleTimerRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const state = useGameStore.getState();

    if (state.phase !== 'playing' || !state.ballMoving) {
      // Hide trail cleanly when resting
      for (let i = 0; i < TRAIL_COUNT; i++) {
        historyRef.current[i].set(0, -100, 0);
        dummy.position.set(0, -100, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    sampleTimerRef.current += dt;
    if (sampleTimerRef.current >= 0.018) {
      sampleTimerRef.current = 0;
      const [bx, by, bz] = state.ballPosition;
      headRef.current = (headRef.current + 1) % TRAIL_COUNT;
      historyRef.current[headRef.current].set(bx, by, bz);
    }

    const mat = mesh.material as THREE.MeshBasicMaterial;
    if (state.killCam.active) {
      colorObj.set('#fde047');
    } else if (state.lastShotQuality === 'skull') {
      colorObj.set('#fb7185');
    } else if (state.lastShotQuality === 'chunk') {
      colorObj.set('#f59e0b');
    } else {
      colorObj.set('#7dd3fc');
    }
    mat.color.copy(colorObj);

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const idx = (headRef.current - i + TRAIL_COUNT) % TRAIL_COUNT;
      const pos = historyRef.current[idx];
      const frac = 1 - i / TRAIL_COUNT;
      dummy.position.copy(pos);
      const radiusScale = pos.y < -50 ? 0.0001 : Math.max(0.08, frac * (state.lastShotQuality === 'skull' ? 1.25 : 0.9));
      dummy.scale.setScalar(radiusScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, TRAIL_COUNT]} frustumCulled={false}>
      <sphereGeometry args={[0.042, 8, 8]} />
      <meshBasicMaterial color="#7dd3fc" transparent opacity={0.62} depthWrite={false} />
    </instancedMesh>
  );
};
