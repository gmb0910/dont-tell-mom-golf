import { describe, expect, it } from 'vitest';
import { computeShotVelocity } from '../ballistic';
import { CLUB_ORDER } from '../constants';
import { GATES, isInsideGate, kick, rebound, DRUM, PAN, bankVelocity, cascade } from '../tricks';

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
  }
  it.each([...Object.values(GATES), DRUM, PAN])(
    'keeps power and angle errors on springboards',
    (board) => {
      const a = rebound([0, 0, -5], board!);
      const b = rebound([0, 0, -8], board!);
      const c = rebound([1, 0, -5], board!);
      expect(Math.hypot(a[0], a[2])).toBeLessThan(Math.hypot(b[0], b[2]));
      expect(a[0] * c[2] - a[2] * c[0]).toBeCloseTo(5 * board!.drive ** 2);
      expect(rebound([0, 0, 0], board!)[2]).toBeCloseTo(0);
    },
  );
  it('keeps banks lively without gaining energy or redirecting soft shots', () => {
    const hit = bankVelocity([12, 0, -3], [-7, 0, -3]);
    expect(hit[0]).toBeLessThan(-7);
    expect(hit[0] / hit[2]).toBeCloseTo(7 / 3);
    expect(Math.hypot(...hit)).toBeLessThan(Math.hypot(12, 3));
    expect(bankVelocity([2, 0, 1], [-1, 0, 1])).toEqual([-1, 0, 1]);
  });
  it('collapses a stack in order based on the impact and the support hit', () => {
    expect(cascade(2, 4)).toEqual([]);
    expect(cascade(1, 4).map((h) => h.slot)).toEqual([2]);
    const chain = cascade(0, 10);
    expect(chain.map((h) => h.slot)).toEqual([2, 1]);
    expect(chain[0].remaining).toBeLessThan(chain[1].remaining);
  });
});
