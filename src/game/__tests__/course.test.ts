import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COURSE_PAR, HOLES } from '../constants';
import { useGameStore } from '../useGameStore';
import { useSessionStore } from '../useSessionStore';
import { loadGuestProfile, saveGuestProfile } from '../../services/authService';
import { fetchLeaderboards } from '../../services/leaderboardService';

vi.mock('../../services/supabaseClient', () => ({ supabase: null, isSupabaseConfigured: false }));

describe('Nine-hole round', () => {
  beforeEach(() => {
    const items = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => items.get(k) ?? null,
      setItem: (k: string, v: string) => items.set(k, v),
    });
    vi.stubGlobal('window', { setTimeout: vi.fn() });
    useSessionStore.setState({ lastSavedStatus: 'idle', profile: loadGuestProfile() });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function playFrom(start: number) {
    const game = useGameStore.getState;
    game().startHole(start);
    for (let i = start; i < HOLES.length; i++) {
      const h = HOLES[i];
      expect(h.index).toBe(i);
      expect(h.number).toBe(i + 1);
      expect(game().phase).toBe('playing');
      expect(game().holeIndex).toBe(i);
      expect(game().ballPosition).toEqual(h.teePosition);
      expect(game().aimYaw).toBe(h.defaultAimYaw);
      expect(game().currentSurface).toBe(h.defaultSurface);
      expect(game().strokes).toBe(0);
      useGameStore.setState({ strokes: h.par });
      game().sinkBallInCup();
      if (i < HOLES.length - 1) {
        expect(game().phase).toBe('hole_complete');
        game().nextHole();
      }
    }
    expect(game().phase).toBe('round_complete');
    return game().holeRecords;
  }

  it('takes a round through all nine rooms and keeps old receipts out of both rankings', async () => {
    localStorage.setItem(
      'dtmg_local_rounds_v1',
      JSON.stringify([
        {
          id: 'legacy',
          totalPar: 12,
          holeScores: [{}, {}, {}],
          totalStrokes: 3,
          totalDamages: 20000,
        },
      ]),
    );
    const records = playFrom(0);
    expect(records).toHaveLength(9);
    expect(new Set(records.map((h) => h.holeName)).size).toBe(9);
    expect(COURSE_PAR).toBe(37);
    const session = useSessionStore.getState;
    await session().submitCurrentRound();
    await session().submitCurrentRound();
    const { myReceipts, bestGolfers, mostChaos } = await fetchLeaderboards(session().profile);
    expect(myReceipts).toHaveLength(2);
    expect(myReceipts[1].id).toBe('legacy');
    expect(bestGolfers).toHaveLength(1);
    expect(bestGolfers[0].totalStrokes).toBe(COURSE_PAR);
    expect(bestGolfers[0].holeScores).toEqual(records);
    expect(mostChaos).toEqual(bestGolfers);
  });
  it('allows a practice finish without posting a shortened score', async () => {
    expect(playFrom(6)).toHaveLength(3);
    await useSessionStore.getState().submitCurrentRound();
    expect((await fetchLeaderboards(loadGuestProfile())).myReceipts).toEqual([]);
  });
  it('retains the guest identity and resets only the best score for the longer course', () => {
    const old = { ...loadGuestProfile(), roundsPlayed: 8, bestScore: 5, highestRepairBill: 840 };
    localStorage.setItem('dtmg_guest_profile_v1', JSON.stringify(old));
    expect(loadGuestProfile()).toEqual({ ...old, bestScore: null });
    saveGuestProfile({ ...old, bestScore: 30 });
    expect(loadGuestProfile().bestScore).toBe(30);
  });
});
