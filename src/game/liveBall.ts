import * as THREE from 'three';

/**
 * Shared mutable 3D ball position updated every physics frame without triggering React/Zustand re-renders.
 * CameraRig and BallTrail read this directly at 60 FPS for silky-smooth zero-jitter tracking.
 */
export const liveBallPos = new THREE.Vector3(0.15, 0.14, 3.45);
