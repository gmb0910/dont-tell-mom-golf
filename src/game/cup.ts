import type { Point } from './tricks';

type Vector = { x: number; y: number; z: number };
export type Cup = { radius: number; lip: number };

// The horizontal solo cup has a much smaller mouth than the hamper.
// Lip and radius are in metres, measured from the room origin and cup axis.
export function cupShape(index: number): Cup {
  switch (index) {
    case 0:
      return { radius: 0.28, lip: 0.48 };
    case 1:
      return { radius: 0.15, lip: 0.255 };
    case 2:
      return { radius: 0.24, lip: 1.43 };
    case 8:
      return { radius: 0.29, lip: 0.46 };
    default:
      return { radius: 0.25, lip: 0.38 };
  }
}

// Resolve on every physics tick. A soft roll can drop from the side, while
// a fast approach needs to descend steeply through the middle of the opening.
export function cupContact(
  [cx, cy, cz]: Point,
  cup: Cup,
  pos: Vector,
  velocity: Vector,
): 'sink' | Point | null {
  if (pos.y > cup.lip || pos.y < cy - 0.31) return null;
  const dx = pos.x - cx,
    dz = pos.z - cz;
  const distance = Math.hypot(dx, dz);
  if (distance > cup.radius) return null;
  const { x, y, z } = velocity;
  const speed = Math.hypot(x, z);
  const drop = y < -1.6 && -y > speed * 0.9 && speed < 5;
  if (drop && distance <= cup.radius * 0.78) return 'sink';
  if (speed <= 2.8 && y < 1 && distance <= cup.radius * (1 - 0.25 * (speed / 2.8) ** 2))
    return 'sink';
  // Let a playable putt reach its closest point before judging the line.
  if (speed <= 2.8 && y < 1) return null;
  const nx = dx / Math.max(0.001, distance),
    nz = dz / Math.max(0.001, distance);
  const inward = x * nx + z * nz;
  if (inward >= 0 && y >= 0) return null;
  const impulse = 1.65 * Math.min(0, inward);
  return [
    (x - impulse * nx) * 0.66,
    Math.min(3.8, 1.1 + speed * 0.14 + Math.abs(y) * 0.16),
    (z - impulse * nz) * 0.66,
  ];
}
