import React, { useMemo } from 'react';
import { useGameStore } from './useGameStore';
import { samplePreviewTrajectory } from './ballistic';
import { CLUBS, SWING_ZONES } from './constants';

export const TrajectoryPreview: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const ballMoving = useGameStore((s) => s.ballMoving);
  const ballPosition = useGameStore((s) => s.ballPosition);
  const selectedClub = useGameStore((s) => s.selectedClub);
  const aimYaw = useGameStore((s) => s.aimYaw);
  const isCharging = useGameStore((s) => s.isCharging);
  const swingPower = useGameStore((s) => s.swingPower);
  const actNaturalBanner = useGameStore((s) => s.actNaturalBanner);

  const visible = phase === 'playing' && !ballMoving && !actNaturalBanner;

  const previewCharge = isCharging ? Math.max(0.25, swingPower) : 0.68;

  const points = useMemo(() => {
    if (!visible) return [];
    return samplePreviewTrajectory(ballPosition, selectedClub, aimYaw, previewCharge, 10);
  }, [visible, ballPosition, selectedClub, aimYaw, previewCharge]);

  if (!visible) return null;

  let dotColor = CLUBS[selectedClub].color;
  if (isCharging) {
    if (swingPower < SWING_ZONES.chunkEnd) dotColor = '#f59e0b';
    else if (swingPower <= SWING_ZONES.sweetEnd) dotColor = '#22c55e';
    else dotColor = '#ef4444';
  }

  return (
    <group>
      {/* Aim ring around ball */}
      <mesh
        position={[ballPosition[0], ballPosition[1] - 0.04, ballPosition[2]]}
        rotation={[-Math.PI / 2, 0, aimYaw]}
      >
        <ringGeometry args={[0.14, 0.18, 24]} />
        <meshBasicMaterial color={dotColor} transparent opacity={0.85} />
      </mesh>

      {/* Short 20% dotted trajectory arc */}
      {points.map((pt, idx) => {
        const scale = 1 - idx * 0.065;
        const opacity = 0.95 - idx * 0.07;
        return (
          <mesh key={idx} position={pt}>
            <sphereGeometry args={[0.036 * scale, 10, 10]} />
            <meshBasicMaterial color={dotColor} transparent opacity={opacity} />
          </mesh>
        );
      })}
    </group>
  );
};
