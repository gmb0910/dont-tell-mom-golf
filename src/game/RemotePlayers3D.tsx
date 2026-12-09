import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSessionStore } from './useSessionStore';
import { useGameStore } from './useGameStore';
import { RemotePlayerState } from '../services/multiplayerService';
import { BALL_RADIUS } from './GolfBall';

const RemoteBallMesh: React.FC<{ player: RemotePlayerState }> = ({ player }) => {
  const groupRef = useRef<THREE.Group>(null);
  const targetVec = useRef(new THREE.Vector3(...player.ballPosition));

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    targetVec.current.set(...player.ballPosition);
    if (groupRef.current) {
      groupRef.current.position.lerp(targetVec.current, Math.min(1, dt * 14));
    }
  });

  return (
    <group ref={groupRef} position={player.ballPosition}>
      <mesh castShadow>
        <sphereGeometry args={[BALL_RADIUS, 16, 16]} />
        <meshStandardMaterial
          color={player.ballColor || '#38bdf8'}
          roughness={0.25}
          metalness={0.1}
          emissive={player.ballColor || '#38bdf8'}
          emissiveIntensity={0.22}
        />
      </mesh>
      <mesh position={[0, -BALL_RADIUS + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.09, 0.13, 18]} />
        <meshBasicMaterial color={player.ballColor || '#38bdf8'} transparent opacity={0.7} />
      </mesh>
      <Html position={[0, 0.24, 0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}>
        <div className="px-2 py-0.5 rounded-full bg-slate-950/85 border border-white/25 text-white text-[10px] font-bold whitespace-nowrap shadow-lg flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full inline-block shrink-0"
            style={{ backgroundColor: player.ballColor || '#38bdf8' }}
          />
          <span>{player.displayName}</span>
          <span className="text-emerald-300 font-mono">{player.strokes}</span>
        </div>
      </Html>
    </group>
  );
};

export const RemotePlayers3D: React.FC = () => {
  const inMultiplayer = useSessionStore((s) => s.inMultiplayer);
  const remotePlayers = useSessionStore((s) => s.remotePlayers);
  const holeIndex = useGameStore((s) => s.holeIndex);
  const phase = useGameStore((s) => s.phase);

  if (!inMultiplayer || phase === 'title') return null;

  const visiblePeers = Object.values(remotePlayers).filter((p) => p.holeIndex === holeIndex);

  return (
    <group>
      {visiblePeers.map((player) => (
        <RemoteBallMesh key={player.playerId} player={player} />
      ))}
    </group>
  );
};
