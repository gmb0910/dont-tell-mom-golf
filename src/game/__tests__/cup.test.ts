import { describe, expect, it } from 'vitest';
import { HOLES } from '../constants';
import { cupContact, cupShape } from '../cup';

describe.each(HOLES)('Cup physics – $name', (hole) => {
  const cup = cupShape(hole.index);
  const [cx, , cz] = hole.cupPosition;
  function touch(speed: number, offset = 0.5, vy = 0, height = cup.lip - 0.04) {
    return cupContact(
      hole.cupPosition,
      cup,
      { x: cx, y: height, z: cz + cup.radius * offset },
      { x: 0, y: vy, z: -speed },
    );
  }
  it('accepts controlled putts and accurately placed descending shots', () => {
    expect(touch(1.8, 0.65, 0, hole.index === 2 ? 1.055 : 0.065)).toBe('sink');
    expect(touch(4, 0.3, -5)).toBe('sink');
  });
  it('rejects high passes, outside edges and blazing drives', () => {
    expect(touch(2, 0.6, -5, cup.lip + 0.03)).toBeNull();
    expect(touch(2, 1.05)).toBeNull();
    const v = touch(10);
    expect(Array.isArray(v)).toBe(true);
    if (Array.isArray(v)) expect(v[2]).toBeGreaterThan(0);
  });
});
