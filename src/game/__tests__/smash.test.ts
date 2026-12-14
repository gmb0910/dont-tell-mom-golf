import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { challengeLink, dailyRoom, bestFor, tally, readChallenge, type Challenge } from '../smash';
import { earnStars, readStars } from '../stars';
import { useGameStore } from '../useGameStore';
import { computeShotVelocity } from '../ballistic';
import { HOLES } from '../constants';

const day = '2026-12-14';
const invite: Challenge = { day, score: 1105, shot: { club: 'iron', power: 0.68, yaw: 0.65 } };
const game = useGameStore.getState;
const swing = () => {
  const { club, power, yaw } = invite.shot;
  const { quality, velocity } = computeShotVelocity(club, power, yaw);
  game().setAimYaw(yaw);
  game().fireShot({ club, charge: power, quality, velocity, backswingCollision: false });
  game().consumePendingShot();
};

beforeEach(() => {
  const items = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, v: string) => items.set(key, v),
  });
  vi.stubGlobal('window', { setTimeout: vi.fn() });
  game().startGame();
});
afterEach(() => vi.unstubAllGlobals());

describe('Daily Smash', () => {
  it('rotates through each room once per cycle across calendar boundaries', () => {
    const cycle = Array.from({ length: HOLES.length }, (_, i) =>
      dailyRoom(new Date(Date.UTC(2025, 11, 29 + i)).toISOString().slice(0, 10)),
    );
    expect(new Set(cycle)).toEqual(new Set(HOLES.map((h) => h.index)));
    expect(dailyRoom(day)).toBe(0);
  });
  it('round-trips a shot and strips unrelated URL data', () => {
    const link = new URL(challengeLink(invite, 'https://example.org/?room=private#token'));
    expect(link.searchParams.has('room')).toBe(false);
    expect(link.hash).toBe('');
    expect(readChallenge(link.search)).toEqual(invite);
    const spun = challengeLink(
      { ...invite, shot: { ...invite.shot, yaw: Math.PI * 4 + 0.65 } },
      link.origin,
    );
    expect(readChallenge(new URL(spun).search)?.shot.yaw).toBeCloseTo(0.65);
  });
  it.each([
    'iron~NaN~.5~10',
    'iron~0~2~10',
    'iron~0~.2~-12',
    'invalid~0~.5~10',
    'iron~0~.5~10~1',
    'iron~0~.5~1&room=abc',
  ])('ignores invalid shot %s', (shot) => {
    expect(readChallenge('?smash=' + day + '&shot=' + shot)).toBeNull();
  });
  it('rejects invalid calendar dates', () => {
    expect(readChallenge('?smash=2026-02-30&shot=iron~0~.5~5')).toBeNull();
  });
  it('rewards escalating combo points and the cup once', () => {
    expect(
      tally([{ cost: 35 }, { cost: 35 }, { cost: 35 }], ['Smash', 'Smash', 'Smash', 'Bank'], true),
    ).toEqual({ bill: 105, count: 4, combo: 1000, bonus: 1000, points: 2105 });
  });
  it('captures one shot, keeps the high score and restores the aiming line after a water hazard', () => {
    game().startSmash(day, invite);
    swing();
    game().addNoise(200);
    game().recordDamage('Bank', 35, 20, 'pig');
    game().recordDamage('Bank', 35, 20, 'pig');
    game().addTrick('Bank shot');
    game().requestResetBall(true);
    game().finishSmash(true);
    expect(game().phase).toBe('smash_complete');
    expect(game().smash?.result?.points).toBe(335);
    expect(game().panicActive).toBe(false);
    expect(game().holeRecords).toEqual([]);
    expect(bestFor(day)).toBe(335);
    game().restartRound();
    expect(game().aimYaw).toBe(invite.shot.yaw);
    expect(game().lastShot).toEqual(invite.shot);
    expect(game().smash?.opponent).toEqual(invite);
    expect(game().damages).toEqual([]);
    swing();
    game().setBallMoving(false);
    expect(game().smash?.best).toBe(335);
    expect(game().smash?.newBest).toBe(false);
  });
  it('ignores replay scores, limits playback to one swing and keeps normal golf separate', () => {
    game().startSmash(day, invite, invite.shot);
    game().playReplay();
    expect(game().strokes).toBe(0);
    useGameStore.setState({ ready: true });
    game().playReplay();
    game().playReplay();
    expect(game().strokes).toBe(1);
    expect(game().lastShot).toEqual(invite.shot);
    game().sinkBallInCup();
    expect(game().smash?.result?.bonus).toBe(1000);
    expect(bestFor(day)).toBe(0);
    game().startGame();
    expect(game().smash).toBeNull();
    game().addNoise(10);
    expect(game().noise).toBe(10);
    swing();
    game().setBallMoving(false);
    expect(game().phase).toBe('playing');
  });
});

describe('Course stars', () => {
  it('merges separate visits without re-awarding old stars', () => {
    const record = {
      holeNumber: 1,
      holeName: 'The Bedroom',
      strokes: 3,
      par: 3,
      heroPlay: false,
      damagesCost: 0,
    };
    const clean = earnStars({}, record, 2);
    expect(clean.earned).toEqual([true, true, false]);
    const chaos = earnStars(readStars(), { ...record, damagesCost: 50 }, 3);
    expect(chaos.newlyEarned).toEqual([false, false, true]);
    expect(readStars()[1]).toEqual([true, true, true]);
  });
  it('retains the best combo across shots and resets it on the next hole', () => {
    game().startHole(2);
    swing();
    for (let i = 0; i < 3; i++) game().addTrick('Bank shot');
    game().setBallMoving(false);
    swing();
    game().sinkBallInCup();
    expect(readStars()[3]).toEqual([true, true, true]);
    game().nextHole();
    expect(game().holeCombo).toBe(0);
    expect(game().bestCombo).toBe(3);
  });
  it('still plays when storage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(readStars()).toEqual({});
    game().startSmash(day);
    swing();
    game().sinkBallInCup();
    expect(game().smash?.best).toBe(1000);
  });
});
