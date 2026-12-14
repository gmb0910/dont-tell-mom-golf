import { CLUB_ORDER, HOLES } from './constants';
import type { ClubId, DamageEntry } from './types';

export type Shot = { club: ClubId; yaw: number; power: number };
export type Challenge = { day: string; shot: Shot; score: number };
export type Smash = {
  day: string;
  opponent?: Challenge;
  best: number;
  replay?: Shot;
  result?: ReturnType<typeof tally>;
  newBest?: boolean;
};

export const today = () => new Date().toISOString().slice(0, 10);
export const dayNumber = (day: string) => (Date.parse(day) - Date.UTC(2026, 11, 14)) / 86400000;
export const dailyRoom = (day: string) =>
  ((dayNumber(day) % HOLES.length) + HOLES.length) % HOLES.length;

export function tally(damages: Pick<DamageEntry, 'cost'>[], tricks: string[], sunk: boolean) {
  const bill = damages.reduce((total, d) => total + d.cost, 0);
  const count = tricks.length;
  // The first trick earns 100, the second 200, and so on.
  const combo = 50 * count * (count + 1);
  const bonus = sunk ? 1000 : 0;
  return { bill, count, combo, bonus, points: bill + combo + bonus };
}

export function bestFor(day: string) {
  try {
    const value = Number(localStorage.getItem('dtmg.smash.' + day));
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveBest(day: string, points: number) {
  try {
    if (points > bestFor(day)) localStorage.setItem('dtmg.smash.' + day, String(points));
  } catch {
    /* Private browsing can disable persistence. */
  }
}

// Share only the room date, shot inputs and a friendly target. Never send
// profile identifiers, credentials, room codes or a persisted leaderboard row.
export function challengeLink({ day, shot, score }: Challenge, origin: string) {
  const url = new URL('/', origin);
  const yaw =
    Math.abs(shot.yaw) <= Math.PI ? shot.yaw : Math.atan2(Math.sin(shot.yaw), Math.cos(shot.yaw));
  url.searchParams.set('smash', day);
  url.searchParams.set('shot', [shot.club, yaw, shot.power, score].join('~'));
  return url.href;
}

export function readChallenge(search: string): Challenge | null {
  const params = new URLSearchParams(search);
  const day = params.get('smash') ?? '';
  const raw = params.get('shot') ?? '';
  if (
    params.has('room') ||
    raw.length > 100 ||
    !/^20\d\d-\d\d-\d\d$/.test(day) ||
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day
  )
    return null;
  const [club, yaw, power, score, ...extra] = raw.split('~');
  if (extra.length || !CLUB_ORDER.includes(club as ClubId) || !yaw || !power || !score) return null;
  const y = Number(yaw),
    p = Number(power),
    n = Number(score);
  if (
    !Number.isFinite(y) ||
    Math.abs(y) > Math.PI ||
    !(p >= 0.02 && p <= 1) ||
    !Number.isSafeInteger(n) ||
    n < 0 ||
    n > 1e6
  )
    return null;
  return { day, shot: { club: club as ClubId, yaw: y, power: p }, score: n };
}
