import type { HoleScoreRecord } from './types';

export const goals = ['Par or better', 'No damage', '3× combo'] as const;
export type Stars = Record<number, boolean[]>;

const key = 'dtmg.stars.v1';
export function readStars(): Stars {
  try {
    const entries: Stars = JSON.parse(localStorage.getItem(key) ?? '{}');
    return Object.fromEntries(
      Object.entries(entries).filter(
        ([n, value]) =>
          /^\d+$/.test(n) &&
          Array.isArray(value) &&
          value.length === goals.length &&
          value.every((v) => typeof v === 'boolean'),
      ),
    );
  } catch {
    return {};
  }
}

export function earnStars(previous: Stars, record: HoleScoreRecord, combo: number) {
  const earned = [record.strokes <= record.par, record.damagesCost === 0, combo >= 3];
  const before = previous[record.holeNumber] ?? [];
  const stars = { ...previous, [record.holeNumber]: earned.map((v, i) => v || !!before[i]) };
  try {
    localStorage.setItem(key, JSON.stringify(stars));
  } catch {
    /* Keep this session's stars. */
  }
  return { stars, earned, newlyEarned: earned.map((v, i) => v && !before[i]) };
}
