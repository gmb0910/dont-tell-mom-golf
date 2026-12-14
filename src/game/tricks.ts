export type Point = [number, number, number];
export const STEP = 1 / 90;
export const BALL_RADIUS = 0.065;

// Marked kickers convert part of the approach speed into lift. Preserve the
// player's lateral aim, even on the diagonal ottoman in the living room.
export function kick(velocity: Point, hole: number): Point {
  const [x, , z] = velocity;
  const speed = Math.hypot(x, z);
  const scale = Math.min(12, Math.max(4, speed * 1.28)) / Math.max(0.01, speed);
  return [x * scale, hole === 2 ? 5.3 : Math.min(5.6, 3.2 + speed * 0.32), z * scale];
}

// Arcade air gates sling the ball to a landing zone with a ballistic arc.
// Off-centre entries carry some lateral error through the gate.
export function sling(from: Point, target: Point, duration: number): Point {
  return [
    (target[0] - from[0]) / duration,
    (target[1] - from[1]) / duration + 4.905 * duration,
    (target[2] - from[2]) / duration,
  ];
}

export type Gate = { center: Point; yaw: number; target: Point; duration: number };
export const GATES: Partial<Record<number, Gate>> = {
  0: { center: [-0.62, 1.23, -0.22], yaw: 0.21, target: [-1.45, 0.42, -3.75], duration: 0.86 },
  1: { center: [0.3, 1.42, -0.24], yaw: -0.66, target: [3.45, 0.18, -4.35], duration: 1.05 },
  2: { center: [0.35, 3.6, 1.12], yaw: -0.09, target: [1.65, 1.24, -6.1], duration: 1.12 },
  3: { center: [-1.35, 1.04, -0.4], yaw: 0.65, target: [2.3, 0.21, -4.5], duration: 1.05 },
  5: { center: [1.6, 1.95, -0.55], yaw: -0.68, target: [-2.4, 0.22, -4.4], duration: 0.96 },
  7: { center: [-1.4, 1.7, -1.5], yaw: -0.07, target: [2.8, 0.29, -4.4], duration: 1.08 },
};

// Test the circular opening in its own plane, ignoring sensor depth.
export function isInsideGate(pos: { x: number; y: number; z: number }, gate: Gate) {
  const [x, y, z] = gate.center;
  const across = (pos.x - x) * Math.cos(gate.yaw) - (pos.z - z) * Math.sin(gate.yaw);
  return Math.hypot(across, pos.y - y) <= 0.59;
}
