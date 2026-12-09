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

  // When idle, preview a clean 60% medium swing; while charging, expand/shrink smoothly in real time!
  const previewCharge = isCharging ? Math.max(0.06, swingPower) : 0.54;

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

  const groundY = Math.max(0.015, ballPosition[1] - 0.052);
  const fwdX = -Math.sin(aimYaw);
  const fwdZ = -Math.cos(aimYaw);

  return (
    <group>
      {/* Aim ring around ball */}
      <mesh
        position={[ballPosition[0], ballPosition[1] - 0.04, ballPosition[2]]}
        rotation={[-Math.PI / 2, 0, aimYaw]}
      >
        <ringGeometry args={[0.14, 0.18, 24]} />
        <meshBasicMaterial color={dotColor} transparent opacity={0.9} />
      </mesh>

      {/* Directional aiming chevron ahead of ball */}
      <mesh
        position={[ballPosition[0] + fwdX * 0.28, ballPosition[1] - 0.036, ballPosition[2] + fwdZ * 0.28]}
        rotation={[-Math.PI / 2, 0, aimYaw]}
      >
        <coneGeometry args={[0.06, 0.13, 3]} />
        <meshBasicMaterial color={dotColor} transparent opacity={0.95} />
      </mesh>

      {/* Subtle Ground Aim Sightline Dashes (~3.6m) so horizontal alignment is crystal-clear */}
      {[0.65, 1.15, 1.65, 2.15, 2.65, 3.15, 3.65].map((dist, idx) => (
        <mesh
          key={`guide-${idx}`}
          position={[ballPosition[0] + fwdX * dist, groundY, ballPosition[2] + fwdZ * dist]}
          rotation={[-Math.PI / 2, 0, aimYaw]}
        >
          <planeGeometry args={[0.032, 0.22]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={Math.max(0.14, 0.58 - idx * 0.07)}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Short 20% dotted 3D trajectory arc + grounded floor shadow dots */}
      {points.map((pt, idx) => {
        const scale = 1 - idx * 0.06;
        const opacity = 0.96 - idx * 0.065;
        const heightDelta = pt[1] - groundY;
        return (
          <React.Fragment key={idx}>
            <mesh position={pt}>
              <sphereGeometry args={[0.038 * scale, 10, 10]} />
              <meshBasicMaterial color={dotColor} transparent opacity={opacity} />
            </mesh>
            {heightDelta > 0.08 && (
              <mesh position={[pt[0], groundY, pt[2]]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.028 * scale, 10]} />
                <meshBasicMaterial color="#0f172a" transparent opacity={opacity * 0.35} />
              </mesh>
            )}
          </React.Fragment>
        );
      })}
    </group>
  );
};
