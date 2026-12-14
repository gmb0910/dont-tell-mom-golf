import { describe, expect, it } from 'vitest';
import { computeShotVelocity } from '../ballistic';
import { CLUB_ORDER } from '../constants';
import { GATES, isInsideGate, kick, sling } from '../tricks';

describe('Trick shot physics', () => {
  it.each(CLUB_ORDER)('matches the %s guide even in rocket mode', (club) => {
    const guide = computeShotVelocity(club, 1, 0.48, true);
    expect(computeShotVelocity(club, 1, 0.48).velocity).toEqual(guide.velocity);
  });
  it('leaves finesse putts on the ground without a minimum distance jump', () => {
    const tap = computeShotVelocity('putter', 0.04, 0);
    expect(tap.quality).toBe('sweet');
    expect(tap.velocity[1]).toBe(0);
    expect(computeShotVelocity('putter', 0.08, 0).speed).toBeCloseTo(tap.speed * 2);
  });
  it('preserves approach direction and limits speed through kickers', () => {
    const [x, y, z] = kick([-9, 0, -18], 1);
    expect(x / z).toBeCloseTo(0.5);
    expect(y).toBeGreaterThan(3);
    expect(Math.hypot(x, z)).toBeLessThanOrEqual(12);
  });
  for (const [i, gate] of Object.entries(GATES)) {
    if (!gate) continue;
    it('passes the center of ring ' + (Number(i) + 1) + ' but rejects a sensor corner', () => {
      const [x, y, z] = gate.center;
      expect(isInsideGate({ x, y, z }, gate)).toBe(true);
      expect(
        isInsideGate(
          { x: x + 0.5 * Math.cos(gate.yaw), y: y + 0.5, z: z - 0.5 * Math.sin(gate.yaw) },
          gate,
        ),
      ).toBe(false);
    });
    it('balances gravity on the shortcut for hole ' + (Number(i) + 1), () => {
      const t = gate.duration;
      const velocity = sling(gate.center, gate.target, t);
      gate.target.forEach((target, j) => {
        const displacement = velocity[j] * t - (j === 1 ? 4.905 * t * t : 0);
        expect(gate.center[j] + displacement).toBeCloseTo(target);
      });
    });
  }
});
