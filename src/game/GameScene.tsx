import { Mischief } from '../levels/Mischief';
import { ExtraRooms } from '../levels/ExtraRooms';
import { Details } from '../levels/Clubhouse';
import { ComicPrint } from './ComicPrint';
import { Cutaway } from './Cutaway';
import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { Physics, useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from './useGameStore';
import { useSessionStore } from './useSessionStore';
import { TrickGate } from '../levels/TrickGate';
import { STEP } from './tricks';
import { GolfBall } from './GolfBall';
import { BallTrail } from './BallTrail';
import { ImpactParticles } from './ImpactParticles';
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
  const debt = useRef(0);
  const primed = useRef(false);

  useFrame((_, rawDelta) => {
    const state = useGameStore.getState();
    if (state.phase !== 'playing' || (state.paused && !useSessionStore.getState().inMultiplayer))
      return;
    // Give every daily run the same settling time, regardless of how long
    // the player spends aiming. GolfBall applies pending shots after this hook.
    if (state.smash && (!state.ballMoving || state.pendingShot)) {
      if (!primed.current) {
        for (let i = 0; i < 28; i++) step(STEP);
        primed.current = true;
        useGameStore.setState({ ready: true });
      }
      return;
    }
    const clamped = Math.min(rawDelta, 0.12);
    const scaled = clamped * state.timeScale;
    // Drain collision events between ticks so a gate or kicker can change
    // velocity before the next simulation tick, even on a slow device.
    debt.current += scaled;
    while (debt.current >= STEP) {
      step(STEP);
      debt.current -= STEP;
      if (useGameStore.getState().phase !== 'playing') break;
    }
    if (!state.ready && rawDelta > 0) useGameStore.setState({ ready: true });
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
    if (state.paused || !state.panicActive || state.phase !== 'playing') {
      nextStepAtRef.current = 0;
      nextRattleAtRef.current = 0;
      return;
    }

    const t = clock.getElapsedTime();
    const urgency = 1 - Math.max(0, Math.min(1, state.panicTimeLeft / 8));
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
  const finished = useGameStore((s) => s.phase === 'smash_complete');
  const killCamActive = useGameStore((s) => s.killCam.active);

  useEffect(() => {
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
      frameloop={finished ? 'demand' : 'always'}
      shadows="percentage"
      dpr={[1, 1.25]}
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      camera={{ fov: 67, near: 0.1, far: 70, position: [0, 2.0, 5.6] }}
      className="w-full h-full block"
      onContextMenu={(e) => e.preventDefault()}
    >
      <color attach="background" args={[bgColors[holeIndex] || '#fff7ed']} />
      <fog attach="fog" args={[bgColors[holeIndex] || '#fff7ed', 14, 30]} />

      {/* Warm sunlit stylized indoor lighting (zero PMREM/pointLight cost) */}
      <ambientLight intensity={killCamActive ? 0.2 : 0.32} color="#fff8ee" />
      <hemisphereLight args={['#ffecc2', '#7499ac', 0.72]} />

      {/* Primary sunlit key light streaming through the room window */}
      <directionalLight
        position={[-7.5, 5.3, -2.0]}
        intensity={2.25}
        color="#ffe2a6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0008}
        shadow-normalBias={0.03}
        shadow-camera-near={0.5}
        shadow-camera-far={24}
        shadow-camera-left={-6.8}
        shadow-camera-right={6.8}
        shadow-camera-top={6.8}
        shadow-camera-bottom={-6.8}
      />

      {/* Cool sky fill from opposite corner for crisp architectural form */}
      <directionalLight position={[6, 5.5, -5]} intensity={0.62} color="#dbeafe" />

      {/* Warm rim highlight for readable furniture/ball silhouettes */}
      <directionalLight position={[0.5, 4.5, 7]} intensity={0.35} color="#fde68a" />

      <Suspense fallback={null}>
        {/* Baked ContactShadows (frames=1 -> zero per-frame GPU cost) */}
        <ContactShadows
          key={`cs-main-${holeIndex}-${holeResetNonce}`}
          frames={1}
          resolution={256}
          opacity={0.44}
          scale={16}
          blur={2.2}
          far={3.2}
          position={[0, 0.012, 0]}
        />
        {holeIndex === 2 && (
          <ContactShadows
            key={`cs-hall-${holeIndex}-${holeResetNonce}`}
            frames={1}
            resolution={192}
            opacity={0.38}
            scale={9}
            blur={2.0}
            far={2.6}
            position={[0, 3.012, 5.5]}
          />
        )}

        <Physics
          key={`hole-${holeIndex}-${holeResetNonce}`}
          paused={true}
          timeStep="vary"
          interpolate={false}
          gravity={[0, -9.81, 0]}
        >
          <PhysicsStepper />
          <PanicAudioDriver />

          {holeIndex === 0 && <Hole1Bedroom />}
          {holeIndex === 1 && <Hole2LivingRoom />}
          {holeIndex === 2 && <Hole3HallwayKitchen />}
          {holeIndex >= 3 && <ExtraRooms key={holeIndex} hole={holeIndex} />}

          <Details hole={holeIndex} />
          <Mischief hole={holeIndex} />
          <TrickGate hole={holeIndex} />
          <GolfBall />
          <BallTrail />
          <ImpactParticles />
          <RemotePlayers3D />
          <TrajectoryPreview />
          <CameraRig />
          <Cutaway />
        </Physics>
      </Suspense>
      <ComicPrint night={holeIndex === 7} />
    </Canvas>
  );
};
