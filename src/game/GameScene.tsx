import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { Physics, useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from './useGameStore';
import { useSessionStore } from './useSessionStore';
import { GolfBall } from './GolfBall';
import { BallTrail } from './BallTrail';
import { RemotePlayers3D } from './RemotePlayers3D';
import { TrajectoryPreview } from './TrajectoryPreview';
import { CameraRig } from './CameraRig';
import { SceneEnvironment } from './SceneEnvironment';
import { Hole1Bedroom } from '../levels/Hole1Bedroom';
import { Hole2LivingRoom } from '../levels/Hole2LivingRoom';
import { Hole3HallwayKitchen } from '../levels/Hole3HallwayKitchen';
import { soundEngine } from '../audio/soundEngine';

/**
 * Steps Rapier physics manually every frame scaled by dynamic timeScale
 * so Predictive Kill-Cam 0.25x slow-motion is silky smooth with zero jitter.
 */
const PhysicsStepper: React.FC = () => {
  const { step } = useRapier();

  useFrame((_, rawDelta) => {
    const state = useGameStore.getState();
    const clamped = Math.min(rawDelta, 0.04);
    const scaled = clamped * state.timeScale;
    if (scaled > 0.0001) {
      step(scaled);
    }
  });

  return null;
};

/**
 * Plays escalating stomping footsteps and door rattles while Mom Panic is active.
 */
const PanicAudioDriver: React.FC = () => {
  const nextStepAtRef = useRef(0);
  const nextRattleAtRef = useRef(0);

  useFrame(({ clock }) => {
    const state = useGameStore.getState();
    if (!state.panicActive || state.phase !== 'playing') {
      nextStepAtRef.current = 0;
      nextRattleAtRef.current = 0;
      return;
    }

    const t = clock.getElapsedTime();
    const urgency = 1 - Math.max(0, Math.min(1, state.panicTimeLeft / 8));
    // Footsteps accelerate from 0.56s interval down to 0.19s interval!
    const interval = 0.56 - urgency * 0.37;

    if (t >= nextStepAtRef.current) {
      soundEngine.playFootstep(urgency);
      nextStepAtRef.current = t + interval;
    }
    if (t >= nextRattleAtRef.current) {
      soundEngine.playDoorRattle();
      nextRattleAtRef.current = t + (1.7 - urgency * 0.8);
    }
  });

  return null;
};

export const GameScene: React.FC = () => {
  const holeIndex = useGameStore((s) => s.holeIndex);
  const holeResetNonce = useGameStore((s) => s.holeResetNonce);
  const killCamActive = useGameStore((s) => s.killCam.active);

  useEffect(() => {
    // Expose store references for inspection/testing if needed
    const w = window as unknown as {
      __DTMG_STORE?: typeof useGameStore;
      __DTMG_SESSION?: typeof useSessionStore;
    };
    w.__DTMG_STORE = useGameStore;
    w.__DTMG_SESSION = useSessionStore;
  }, []);

  const bgColors = ['#fff7ed', '#f0f9ff', '#ecfdf5'];

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      camera={{ fov: 62, near: 0.1, far: 80, position: [0, 2.0, 6.2] }}
      className="w-full h-full block"
      onContextMenu={(e) => e.preventDefault()}
    >
      <color attach="background" args={[bgColors[holeIndex] || '#fff7ed']} />
      <fog attach="fog" args={[bgColors[holeIndex] || '#fff7ed', 15, 34]} />

      {/* Warm sunlit stylized indoor lighting (Nintendo / What the Golf? look) */}
      <ambientLight intensity={killCamActive ? 0.35 : 0.48} color="#fff7ed" />
      <hemisphereLight args={['#fffbeb', '#d6c3a5', 0.58]} />

      {/* Primary sunlit key light streaming through the room window */}
      <directionalLight
        position={[-6, 8.5, 4.5]}
        intensity={1.5}
        color="#fff4d6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      {/* Cool sky fill from opposite corner for crisp architectural form */}
      <directionalLight position={[6, 5, -5]} intensity={0.45} color="#dbeafe" />

      {/* Warm overhead room fixture glow */}
      <pointLight
        position={holeIndex === 2 ? [0, 4.7, 4.0] : [0, 2.25, 0.4]}
        intensity={0.95}
        distance={16}
        decay={1.4}
        color="#fde68a"
      />
      {holeIndex === 2 && (
        <pointLight position={[1.5, 4.2, -6.8]} intensity={1.1} distance={15} decay={1.4} color="#fef3c7" />
      )}

      <Suspense fallback={null}>
        <SceneEnvironment holeIndex={holeIndex} />

        {/* Baked ground ContactShadows for grounded furniture/obstacles at zero per-frame GPU cost */}
        <ContactShadows
          key={`cs-main-${holeIndex}-${holeResetNonce}`}
          frames={1}
          resolution={512}
          opacity={0.42}
          scale={22}
          blur={2.1}
          far={3.5}
          position={[0, 0.012, 0]}
        />
        {holeIndex === 2 && (
          <ContactShadows
            key={`cs-hall-${holeIndex}-${holeResetNonce}`}
            frames={1}
            resolution={256}
            opacity={0.38}
            scale={10}
            blur={2.0}
            far={2.8}
            position={[0, 3.012, 6.5]}
          />
        )}

        <Physics
          key={`hole-${holeIndex}-${holeResetNonce}`}
          paused={true}
          gravity={[0, -9.81, 0]}
        >
          <PhysicsStepper />
          <PanicAudioDriver />

          {holeIndex === 0 && <Hole1Bedroom />}
          {holeIndex === 1 && <Hole2LivingRoom />}
          {holeIndex === 2 && <Hole3HallwayKitchen />}

          <GolfBall />
          <BallTrail />
          <RemotePlayers3D />
          <TrajectoryPreview />
        </Physics>
      </Suspense>

      <CameraRig />
    </Canvas>
  );
};
