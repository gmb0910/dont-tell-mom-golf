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

// Rings act like tilted springboards. Turn is a fixed angle in radians,
// independent of the flag. The player's approach determines the exit line.
export type Gate = { center: Point; yaw: number; turn: number; drive: number; lift: number };
export const GATES: Partial<Record<number, Gate>> = {
  0: { center: [-0.62, 1.23, -0.22], yaw: 0.21, turn: 0.12, drive: 0.59, lift: 2.45 },
  1: { center: [0.3, 1.42, -0.24], yaw: -0.66, turn: 0.075, drive: 0.54, lift: 3.15 },
  2: { center: [0.35, 3.6, 1.12], yaw: -0.09, turn: -0.145, drive: 0.65, lift: 2.65 },
  3: { center: [-1.35, 1.04, -0.4], yaw: 0.65, turn: -1.28, drive: 0.55, lift: 3.25 },
  5: { center: [1.6, 1.95, -0.55], yaw: -0.68, turn: 1.35, drive: 0.95, lift: 2.55 },
  7: { center: [-1.4, 1.7, -1.5], yaw: -0.07, turn: -0.79, drive: 0.94, lift: 3.1 },
};

export function rebound(
  [x, y, z]: Point,
  { turn, drive, lift }: Pick<Gate, 'turn' | 'drive' | 'lift'>,
): Point {
  const scale = Math.min(drive, 13 / Math.max(0.01, Math.hypot(x, z)));
  const sin = Math.sin(turn),
    cos = Math.cos(turn);
  return [
    (x * cos + z * sin) * scale,
    Math.min(6.7, lift + Math.abs(y) * 0.23),
    (z * cos - x * sin) * scale,
  ];
}

export const DRUM = { turn: -0.06, drive: 1.14, lift: 5.7 };
export const PAN = { turn: -0.95, drive: 0.72, lift: 3.25 };

// Test the circular opening in its own plane, ignoring sensor depth.
export function isInsideGate(pos: { x: number; y: number; z: number }, gate: Gate) {
  const [x, y, z] = gate.center;
  const across = (pos.x - x) * Math.cos(gate.yaw) - (pos.z - z) * Math.sin(gate.yaw);
  return Math.hypot(across, pos.y - y) <= 0.59;
}

// Keep Rapier’s collision normal and tangential spin. A firm bank regains
// some of its lost speed, but each successive bounce still loses energy.
export function bankVelocity(incident: Point, reflected: Point): Point {
  const speed = Math.hypot(...incident);
  const exit = Math.hypot(...reflected);
  if (speed < 6 || exit < 0.01) return reflected;
  const scale = Math.min(1.7, Math.max(1, Math.min(21, speed * 0.91) / exit));
  return reflected.map((v) => v * scale) as Point;
}

// Knocking out a base collapses the top. A hard impact travels through
// the whole stack. Delays are simulation seconds, so pause freezes them.
export function cascade(hit: number, speed: number) {
  const order = hit === 2 ? [0, 1] : [2, 1 - hit];
  return order
    .slice(0, speed >= 7 ? 2 : hit === 2 ? 0 : 1)
    .map((slot, i) => ({ slot, remaining: 0.085 * (i + 1) }));
}
