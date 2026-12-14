import { COURSE_PAR } from '../game/constants';
import { supabase, isSupabaseConfigured } from './supabaseClient';

export interface PlayerProfile {
  id: string;
  displayName: string;
  ballColor: string;
  email?: string;
  isGuest: boolean;
  roundsPlayed: number;
  bestScore: number | null;
  highestRepairBill: number;
}

export const BALL_COLOR_PRESETS = [
  { name: 'Classic White', hex: '#ffffff' },
  { name: 'Neon Lime', hex: '#4ade80' },
  { name: 'Electric Cyan', hex: '#38bdf8' },
  { name: 'Hot Coral', hex: '#fb7185' },
  { name: 'Golden Sun', hex: '#facc15' },
  { name: 'Hyper Violet', hex: '#a78bfa' },
];

const GUEST_STORAGE_KEY = 'dtmg_guest_profile_v1';

function createDefaultGuest(): PlayerProfile {
  const num = Math.floor(100 + Math.random() * 899);
  const color = BALL_COLOR_PRESETS[Math.floor(Math.random() * BALL_COLOR_PRESETS.length)].hex;
  return {
    id: `guest-${crypto.randomUUID ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10)}`,
    displayName: `Golfer${num}`,
    ballColor: color,
    isGuest: true,
    roundsPlayed: 0,
    bestScore: null,
    highestRepairBill: 0,
  };
}

export function loadGuestProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerProfile> & { bestScorePar?: number };
      if (parsed.id && parsed.displayName) {
        return {
          id: parsed.id,
          displayName: parsed.displayName.slice(0, 28),
          ballColor: parsed.ballColor || '#ffffff',
          isGuest: true,
          roundsPlayed: parsed.roundsPlayed ?? 0,
          bestScore: parsed.bestScorePar === COURSE_PAR ? (parsed.bestScore ?? null) : null,
          highestRepairBill: parsed.highestRepairBill ?? 0,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  const fresh = createDefaultGuest();
  saveGuestProfile(fresh);
  return fresh;
}

export function saveGuestProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(
      GUEST_STORAGE_KEY,
      JSON.stringify({ ...profile, isGuest: true, bestScorePar: COURSE_PAR }),
    );
  } catch {
    // ignore storage errors
  }
}

export async function fetchActiveProfile(): Promise<PlayerProfile> {
  if (!isSupabaseConfigured || !supabase) {
    return loadGuestProfile();
  }

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) {
    return loadGuestProfile();
  }

  const [{ data: row }, { data: best }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, display_name, ball_color, rounds_played, highest_repair_bill')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('round_results')
      .select('total_strokes')
      .eq('user_id', user.id)
      .eq('total_par', COURSE_PAR)
      .order('total_strokes', { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  if (row) {
    return {
      id: row.id,
      displayName: row.display_name,
      ballColor: row.ball_color || '#ffffff',
      email: user.email,
      isGuest: false,
      roundsPlayed: row.rounds_played ?? 0,
      bestScore: best?.total_strokes ?? null,
      highestRepairBill: Number(row.highest_repair_bill ?? 0),
    };
  }

  // Fallback insert if profile trigger hasn't populated yet
  const fallbackName =
    (user.email ? user.email.split('@')[0] : 'House Golfer').slice(0, 28) || 'House Golfer';
  await supabase.from('profiles').upsert({
    id: user.id,
    display_name: fallbackName,
    ball_color: '#ffffff',
  });

  return {
    id: user.id,
    displayName: fallbackName,
    ballColor: '#ffffff',
    email: user.email,
    isGuest: false,
    roundsPlayed: 0,
    bestScore: null,
    highestRepairBill: 0,
  };
}

export async function signInWithPassword(
  email: string,
  password: string,
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured. Playing in local guest mode.' };
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? { error: error.message } : {};
}

export async function signUpWithPassword(
  email: string,
  password: string,
  displayName: string,
): Promise<{ error?: string; needsConfirmation?: boolean }> {
  if (!supabase) return { error: 'Supabase is not configured. Playing in local guest mode.' };
  const cleanName = displayName.trim().slice(0, 28) || 'House Golfer';
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: cleanName },
      emailRedirectTo: window.location.origin,
    },
  });
  if (error) return { error: error.message };
  return { needsConfirmation: !data.session };
}

export async function sendMagicLink(email: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: {
      emailRedirectTo: window.location.origin,
    },
  });
  return error ? { error: error.message } : {};
}

export async function signInWithGoogle(): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });
  return error ? { error: error.message } : {};
}

export async function signOutAccount(): Promise<void> {
  if (supabase) {
    await supabase.auth.signOut();
  }
}

export async function updateProfileSettings(
  profile: PlayerProfile,
  displayName: string,
  ballColor: string,
): Promise<{ profile: PlayerProfile; error?: string }> {
  const cleanName = displayName.trim().slice(0, 28) || profile.displayName;
  const cleanColor = /^#[0-9a-fA-F]{6}$/.test(ballColor) ? ballColor : '#ffffff';

  if (profile.isGuest || !supabase) {
    const updated: PlayerProfile = {
      ...profile,
      displayName: cleanName,
      ballColor: cleanColor,
    };
    saveGuestProfile(updated);
    return { profile: updated };
  }

  const { error } = await supabase
    .from('profiles')
    .update({ display_name: cleanName, ball_color: cleanColor })
    .eq('id', profile.id);

  if (error) {
    return { profile, error: error.message };
  }

  return {
    profile: {
      ...profile,
      displayName: cleanName,
      ballColor: cleanColor,
    },
  };
}
