import { CLUBS, SWING_ZONES } from './constants';
import { ClubId, HighValueTarget, ShotQuality } from './types';

export interface ComputedShot {
  quality: ShotQuality;
  velocity: [number, number, number];
  speed: number;
  loftDeg: number;
  yawUsed: number;
}

const GRAVITY = 9.81;

/**
 * Computes the launch velocity vector given club, charge (0..1), and aimYaw.
 * Forward direction at aimYaw=0 is -Z: dir = (-sin(yaw), 0, -cos(yaw)).
 */
export function computeShotVelocity(
  clubId: ClubId,
  charge: number,
  aimYaw: number,
  _deterministicForPreview = false
): ComputedShot {
  const club = CLUBS[clubId];
  const clamped = Math.max(0, Math.min(1, charge));

  let quality: ShotQuality = 'sweet';
  let speed: number;
  let loftDeg: number;
  const yawUsed = aimYaw;

  if (clubId === 'putter' && clamped <= SWING_ZONES.sweetEnd) {
    speed = club.maxSpeed * clamped / SWING_ZONES.sweetEnd;
    loftDeg = 0;
  } else if (clamped < SWING_ZONES.chunkEnd) {
    quality = 'chunk';
    const frac = Math.max(0.15, clamped / SWING_ZONES.chunkEnd);
    speed = club.maxSpeed * (0.08 + 0.10 * frac);
    loftDeg = Math.min(club.loftDeg * 0.35, 7);
  } else if (clamped <= SWING_ZONES.sweetEnd) {
    quality = 'sweet';
    // Smooth, continuous power control across the green zone (20% soft tap -> 100% full shot)
    const t = (clamped - SWING_ZONES.chunkEnd) / (SWING_ZONES.sweetEnd - SWING_ZONES.chunkEnd);
    speed = club.maxSpeed * (0.20 + 0.80 * t);
    loftDeg = club.loftDeg;
  } else {
    quality = 'skull';
    // Late release in Red SKULL ZONE: 140% power, low-loft line-drive rocket!
    // 10.5 deg keeps the 20+ m/s laser at wall-mounted TV/window height across the room (~0.8-1.2m)
    speed = club.maxSpeed * 1.4;
    loftDeg = clubId === 'putter' ? 4 : 10.5;

  }

  const loftRad = (loftDeg * Math.PI) / 180;
  const horiz = speed * Math.cos(loftRad);
  const vy = speed * Math.sin(loftRad);
  const vx = -Math.sin(yawUsed) * horiz;
  const vz = -Math.cos(yawUsed) * horiz;

  return {
    quality,
    velocity: [vx, vy, vz],
    speed,
    loftDeg,
    yawUsed,
  };
}

/**
 * Generates dotted trajectory points for ONLY the first 20% of flight
 * so players must eyeball bank shots and ceiling clearance.
 */
export function samplePreviewTrajectory(
  startPos: [number, number, number],
  clubId: ClubId,
  aimYaw: number,
  previewCharge = 0.68,
  pointCount = 11
): [number, number, number][] {
  const shot = computeShotVelocity(clubId, previewCharge, aimYaw, true);
  const [vx, vy, vz] = shot.velocity;

  // Estimate full flight duration (for putter/ground roll, use a fixed 0.9s nominal roll time)
  const fullFlightTime =
    vy > 0.4 ? Math.max(0.55, (2 * vy) / GRAVITY) : Math.max(0.5, shot.speed * 0.11);

  // Strict 20% flight preview window
  const previewDuration = fullFlightTime * 0.2;

  const points: [number, number, number][] = [];
  for (let i = 1; i <= pointCount; i++) {
    const t = (previewDuration * i) / pointCount;
    const x = startPos[0] + vx * t;
    const y = Math.max(startPos[1], startPos[1] + vy * t - 0.5 * GRAVITY * t * t);
    const z = startPos[2] + vz * t;
    points.push([x, y, z]);
  }
  return points;
}

export interface PredictedImpact {
  target: HighValueTarget;
  timeToImpact: number;
  impactPoint: [number, number, number];
}

/**
 * Predictive "TV Kill-Cam" ballistic raycast/swept-AABB check.
 * Runs the instant the ball is struck along its initial velocity vector.
 */
export function predictHighValueImpact(
  startPos: [number, number, number],
  velocity: [number, number, number],
  targets: HighValueTarget[],
  ceilingY: number
): PredictedImpact | null {
  const speed = Math.hypot(velocity[0], velocity[1], velocity[2]);
  if (speed < 5.5) return null;

  const eligible = targets.filter((t) => !t.broken);
  if (!eligible.some((t) => t.isHighValue)) return null;

  const dt = 0.018;
  const maxSteps = 75; // ~1.35s lookahead
  const pad = 0.24; // slight forgiveness margin for dramatic kill-cam lock

  let x = startPos[0];
  let y = startPos[1];
  let z = startPos[2];
  let vx = velocity[0];
  let vy = velocity[1];
  let vz = velocity[2];

  for (let step = 1; step <= maxSteps; step++) {
    x += vx * dt;
    y += vy * dt - 0.5 * GRAVITY * dt * dt;
    z += vz * dt;
    vy -= GRAVITY * dt;

    // Simple ceiling bounce in prediction so lob/bank rockets stay accurate
    if (y > ceilingY - 0.08) {
      y = ceilingY - 0.08;
      vy = -Math.abs(vy) * 0.55;
    }

    // Stop if ball drops below floor level
    if (y < -0.5) break;

    for (const t of eligible) {
      const dx = Math.abs(x - t.center[0]);
      const dy = Math.abs(y - t.center[1]);
      const dz = Math.abs(z - t.center[2]);
      if (
        dx <= t.halfExtents[0] + pad &&
        dy <= t.halfExtents[1] + pad &&
        dz <= t.halfExtents[2] + pad
      ) {
        // A nearer stack can intercept a shot aimed at a window or TV.
        // Let its real impact choose the camera instead of tracking through it.
        if (!t.isHighValue) return null;
        return {
          target: t,
          timeToImpact: step * dt,
          impactPoint: [x, y, z],
        };
      }
    }
  }

  return null;
}
