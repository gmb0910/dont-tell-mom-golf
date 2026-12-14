import { COURSE_PAR, HOLES } from '../game/constants';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import { DamageEntry, HoleScoreRecord } from '../game/types';
import { PlayerProfile, saveGuestProfile } from './authService';

export interface LeaderboardEntry {
  id: string;
  userId: string | null;
  playerName: string;
  ballColor: string;
  mode: 'solo' | 'multiplayer';
  roomCode: string | null;
  totalStrokes: number;
  totalPar: number;
  totalDamages: number;
  rankGrade: 'S' | 'A' | 'B' | 'F';
  holeScores: HoleScoreRecord[];
  damagesLog: DamageEntry[];
  createdAt: string;
}

const LOCAL_RESULTS_KEY = 'dtmg_local_rounds_v1';

function loadLocalRounds(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_RESULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalRound(entry: LeaderboardEntry): void {
  try {
    const existing = loadLocalRounds();
    const updated = [entry, ...existing].slice(0, 40);
    localStorage.setItem(LOCAL_RESULTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

export async function submitRoundResult(params: {
  profile: PlayerProfile;
  mode: 'solo' | 'multiplayer';
  roomCode: string | null;
  totalStrokes: number;
  totalPar: number;
  totalDamages: number;
  rankGrade: 'S' | 'A' | 'B' | 'F';
  holeScores: HoleScoreRecord[];
  damagesLog: DamageEntry[];
}): Promise<{ savedToCloud: boolean; updatedProfile: PlayerProfile; entry: LeaderboardEntry }> {
  const {
    profile,
    mode,
    roomCode,
    totalStrokes,
    totalPar,
    totalDamages,
    rankGrade,
    holeScores,
    damagesLog,
  } = params;

  const entry: LeaderboardEntry = {
    id: `local-${Date.now()}`,
    userId: profile.isGuest ? null : profile.id,
    playerName: profile.displayName,
    ballColor: profile.ballColor,
    mode,
    roomCode,
    totalStrokes,
    totalPar,
    totalDamages,
    rankGrade,
    holeScores,
    damagesLog,
    createdAt: new Date().toISOString(),
  };

  // Always save locally so personal receipts are instant even offline
  saveLocalRound(entry);

  const nextRoundsPlayed = profile.roundsPlayed + 1;
  const nextBestScore =
    profile.bestScore === null ? totalStrokes : Math.min(profile.bestScore, totalStrokes);
  const nextHighestBill = Math.max(profile.highestRepairBill, totalDamages);

  const updatedProfile: PlayerProfile = {
    ...profile,
    roundsPlayed: nextRoundsPlayed,
    bestScore: nextBestScore,
    highestRepairBill: nextHighestBill,
  };

  if (profile.isGuest) {
    saveGuestProfile(updatedProfile);
  }

  if (!isSupabaseConfigured || !supabase) {
    return { savedToCloud: false, updatedProfile, entry };
  }

  try {
    const { data, error } = await supabase
      .from('round_results')
      .insert({
        user_id: profile.isGuest ? null : profile.id,
        player_name: profile.displayName,
        ball_color: profile.ballColor,
        mode,
        room_code: roomCode,
        total_strokes: Math.max(HOLES.length, Math.min(300, totalStrokes)),
        total_par: totalPar,
        total_damages: totalDamages,
        rank_grade: rankGrade,
        hole_scores: holeScores,
        damages_log: damagesLog,
      })
      .select('id, created_at')
      .single();

    if (error) {
      return { savedToCloud: false, updatedProfile, entry };
    }

    if (!profile.isGuest) {
      await supabase
        .from('profiles')
        .update({
          rounds_played: nextRoundsPlayed,
          best_score: nextBestScore,
          highest_repair_bill: nextHighestBill,
        })
        .eq('id', profile.id);
    }

    return {
      savedToCloud: true,
      updatedProfile,
      entry: {
        ...entry,
        id: String(data.id),
        createdAt: data.created_at,
      },
    };
  } catch {
    return { savedToCloud: false, updatedProfile, entry };
  }
}

interface RawRow {
  id: number | string;
  user_id: string | null;
  player_name: string;
  ball_color: string;
  mode: 'solo' | 'multiplayer';
  room_code: string | null;
  total_strokes: number;
  total_par: number;
  total_damages: number | string;
  rank_grade: 'S' | 'A' | 'B' | 'F';
  hole_scores: HoleScoreRecord[] | null;
  damages_log: DamageEntry[] | null;
  created_at: string;
}

function mapRow(row: RawRow): LeaderboardEntry {
  return {
    id: String(row.id),
    userId: row.user_id,
    playerName: row.player_name,
    ballColor: row.ball_color || '#ffffff',
    mode: row.mode || 'solo',
    roomCode: row.room_code,
    totalStrokes: Number(row.total_strokes),
    totalPar: Number(row.total_par || 12),
    totalDamages: Number(row.total_damages || 0),
    rankGrade: row.rank_grade || 'B',
    holeScores: Array.isArray(row.hole_scores) ? row.hole_scores : [],
    damagesLog: Array.isArray(row.damages_log) ? row.damages_log : [],
    createdAt: row.created_at,
  };
}

export async function fetchLeaderboards(profile: PlayerProfile): Promise<{
  source: 'cloud' | 'local';
  bestGolfers: LeaderboardEntry[];
  mostChaos: LeaderboardEntry[];
  myReceipts: LeaderboardEntry[];
}> {
  const localMine = loadLocalRounds();

  if (isSupabaseConfigured && supabase) {
    try {
      const [bestRes, chaosRes, mineRes] = await Promise.all([
        supabase
          .from('round_results')
          .select('*')
          .eq('total_par', COURSE_PAR)
          .order('total_strokes', { ascending: true })
          .order('total_damages', { ascending: true })
          .limit(20),
        supabase
          .from('round_results')
          .select('*')
          .eq('total_par', COURSE_PAR)
          .order('total_damages', { ascending: false })
          .order('total_strokes', { ascending: true })
          .limit(20),
        !profile.isGuest
          ? supabase
              .from('round_results')
              .select('*')
              .eq('user_id', profile.id)
              .order('created_at', { ascending: false })
              .limit(20)
          : Promise.resolve({ data: null, error: null }),
      ]);

      if (!bestRes.error && !chaosRes.error) {
        return {
          source: 'cloud',
          bestGolfers: (bestRes.data || []).map((r) => mapRow(r as RawRow)),
          mostChaos: (chaosRes.data || []).map((r) => mapRow(r as RawRow)),
          myReceipts:
            !profile.isGuest && mineRes.data ? (mineRes.data as RawRow[]).map(mapRow) : localMine,
        };
      }
    } catch {
      // Fall back to local below
    }
  }

  const combined = localMine.filter(
    (row) => row.holeScores?.length === HOLES.length && row.totalPar === COURSE_PAR,
  );
  const bestGolfers = [...combined]
    .sort((a, b) => a.totalStrokes - b.totalStrokes || a.totalDamages - b.totalDamages)
    .slice(0, 20);
  const mostChaos = [...combined]
    .sort((a, b) => b.totalDamages - a.totalDamages || a.totalStrokes - b.totalStrokes)
    .slice(0, 20);

  return {
    source: 'local',
    bestGolfers,
    mostChaos,
    myReceipts: localMine,
  };
}
