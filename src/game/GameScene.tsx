import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Physics, useRapier } from '@react-three/rapier';
import { useGameStore } from './useGameStore';
import { useSessionStore } from './useSessionStore';
import { GolfBall } from './GolfBall';
import { BallTrail } from './BallTrail';
import { RemotePlayers3D } from './RemotePlayers3D';
import { TrajectoryPreview } from './TrajectoryPreview';
import { CameraRig } from './CameraRig';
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

  const bgColors = ['#1e293b', '#172554', '#0f2922'];

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 56, near: 0.1, far: 80, position: [0, 2.2, 7] }}
      className="w-full h-full block"
      onContextMenu={(e) => e.preventDefault()}
    >
      <color attach="background" args={[bgColors[holeIndex] || '#1e293b']} />

      {/* Warm bright stylized indoor lighting inspired by Indoor Baseball / What the Golf? */}
      <ambientLight intensity={killCamActive ? 0.45 : 0.72} color="#fff7ed" />
      <hemisphereLight args={['#fffbeb', '#cbd5e1', 0.55]} />
      <directionalLight
        position={[4, 9, 5]}
        intensity={1.35}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight
        position={holeIndex === 2 ? [0, 4.8, 3.8] : [0, 2.2, 0]}
        intensity={1.1}
        distance={16}
        color="#fef3c7"
      />
      {holeIndex === 2 && (
        <pointLight position={[1.5, 4.4, -6.5]} intensity={1.2} distance={15} color="#e0f2fe" />
      )}

      <Suspense fallback={null}>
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
