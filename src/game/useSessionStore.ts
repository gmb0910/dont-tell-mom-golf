import { create } from 'zustand';
import {
  fetchActiveProfile,
  loadGuestProfile,
  PlayerProfile,
  signOutAccount,
  updateProfileSettings,
} from '../services/authService';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import {
  generateRoomCode,
  MultiplayerEvent,
  MultiplayerRoomClient,
  normalizeRoomCode,
  RemotePlayerState,
  TransportKind,
} from '../services/multiplayerService';
import {
  fetchLeaderboards,
  LeaderboardEntry,
  submitRoundResult,
} from '../services/leaderboardService';
import { useGameStore } from './useGameStore';
import { computeRank, HOLES } from './constants';
import { multiplayerBridge } from './multiplayerBridge';

export type ActiveModal = 'none' | 'auth' | 'lobby' | 'leaderboard';

export interface ActivityFeedItem {
  id: string;
  text: string;
  tone: 'info' | 'danger' | 'emote' | 'good';
  timestamp: number;
}

interface SessionState {
  profile: PlayerProfile;
  authInitialized: boolean;
  activeModal: ActiveModal;
  pendingInviteCode: string | null;

  // Multiplayer room state
  roomCode: string | null;
  isHost: boolean;
  inMultiplayer: boolean;
  transport: TransportKind;
  remotePlayers: Record<string, RemotePlayerState>;
  feed: ActivityFeedItem[];

  // Leaderboards & Saved Receipts
  leaderboardSource: 'cloud' | 'local';
  bestGolfers: LeaderboardEntry[];
  mostChaos: LeaderboardEntry[];
  myReceipts: LeaderboardEntry[];
  leaderboardLoading: boolean;
  lastSavedStatus: 'idle' | 'saving' | 'cloud' | 'local';

  // Actions
  initSession: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setActiveModal: (modal: ActiveModal) => void;
  updateProfile: (displayName: string, ballColor: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;

  // Multiplayer actions
  createRoom: () => Promise<string>;
  joinRoom: (rawCode: string) => Promise<{ ok: boolean; error?: string }>;
  leaveRoom: () => void;
  startMultiplayerRound: () => void;
  broadcastBallState: (overrides?: Partial<RemotePlayerState>) => void;
  broadcastPropBroken: (targetId: string, itemName: string, cost: number, noise: number) => void;
  broadcastNoiseSpike: (amount: number) => void;
  broadcastNextHole: (nextHoleIndex: number) => void;
  sendEmote: (text: string) => void;
  pushFeed: (text: string, tone?: ActivityFeedItem['tone']) => void;

  // Leaderboards
  loadLeaderboards: () => Promise<void>;
  submitCurrentRound: () => Promise<void>;
}

let activeClient: MultiplayerRoomClient | null = null;
let lastBallBroadcastAt = 0;
let feedCounter = 1;
let authListenerBound = false;

function buildSelfPlayerState(
  profile: PlayerProfile,
  isHost: boolean,
  overrides?: Partial<RemotePlayerState>
): RemotePlayerState {
  const gs = useGameStore.getState();
  const completedStrokes = gs.holeRecords.reduce((acc, r) => acc + r.strokes, 0);
  const currentStrokes = gs.phase === 'playing' ? gs.strokes : 0;
  const totalDamages = gs.damages.reduce((acc, d) => acc + d.cost, 0);

  return {
    playerId: profile.id,
    displayName: profile.displayName,
    ballColor: profile.ballColor,
    isHost,
    ready: true,
    holeIndex: gs.holeIndex,
    ballPosition: [...gs.ballPosition],
    strokes: gs.strokes,
    totalStrokes: completedStrokes + currentStrokes,
    totalDamages,
    finishedHole: gs.phase === 'hole_complete' || gs.phase === 'round_complete',
    finishedRound: gs.phase === 'round_complete',
    lastSeen: Date.now(),
    ...overrides,
  };
}

export const useSessionStore = create<SessionState>((set, get) => ({
  profile: loadGuestProfile(),
  authInitialized: false,
  activeModal: 'none',
  pendingInviteCode: null,

  roomCode: null,
  isHost: false,
  inMultiplayer: false,
  transport: isSupabaseConfigured ? 'supabase-realtime' : 'local-broadcast',
  remotePlayers: {},
  feed: [],

  leaderboardSource: isSupabaseConfigured ? 'cloud' : 'local',
  bestGolfers: [],
  mostChaos: [],
  myReceipts: [],
  leaderboardLoading: false,
  lastSavedStatus: 'idle',

  initSession: async () => {
    multiplayerBridge.onLocalPropBroken = (targetId, itemName, cost, noise) => {
      useSessionStore.getState().broadcastPropBroken(targetId, itemName, cost, noise);
    };
    multiplayerBridge.onLocalNoiseSpike = (amount) => {
      useSessionStore.getState().broadcastNoiseSpike(amount);
    };
    multiplayerBridge.onLocalBallState = (overrides) => {
      useSessionStore.getState().broadcastBallState(overrides);
    };
    multiplayerBridge.onRoundComplete = () => {
      useSessionStore.getState().submitCurrentRound().catch(() => {});
    };
    multiplayerBridge.onRoundRestart = () => {
      useSessionStore.setState({ lastSavedStatus: 'idle' });
    };
    multiplayerBridge.onHostNextHole = (nextHoleIndex) => {
      useSessionStore.getState().broadcastNextHole(nextHoleIndex);
    };

    const profile = await fetchActiveProfile();
    set({ profile, authInitialized: true });

    if (supabase && !authListenerBound) {
      authListenerBound = true;
      supabase.auth.onAuthStateChange(async () => {
        const nextProfile = await fetchActiveProfile();
        set({ profile: nextProfile });
        if (activeClient) {
          activeClient.updatePresence().catch(() => {});
        }
      });
    }

    // Auto-detect ?room=MOM-XXXX invite link
    const params = new URLSearchParams(window.location.search);
    const invite = params.get('room');
    if (invite) {
      const normalized = normalizeRoomCode(invite);
      if (normalized) {
        set({ pendingInviteCode: normalized });
        await get().joinRoom(normalized);
        set({ activeModal: 'lobby' });
      }
    }
  },

  refreshProfile: async () => {
    const profile = await fetchActiveProfile();
    set({ profile });
    if (activeClient) {
      await activeClient.updatePresence();
    }
  },

  setActiveModal: (modal) => {
    set({ activeModal: modal });
    if (modal === 'leaderboard') {
      get().loadLeaderboards();
    }
  },

  updateProfile: async (displayName, ballColor) => {
    const res = await updateProfileSettings(get().profile, displayName, ballColor);
    if (!res.error) {
      set({ profile: res.profile });
      if (activeClient) {
        await activeClient.updatePresence();
      }
    }
    return { error: res.error };
  },

  signOut: async () => {
    await signOutAccount();
    const guest = loadGuestProfile();
    set({ profile: guest });
  },

  pushFeed: (text, tone = 'info') => {
    const item: ActivityFeedItem = {
      id: `feed-${feedCounter++}`,
      text,
      tone,
      timestamp: Date.now(),
    };
    set((s) => ({ feed: [...s.feed.slice(-5), item] }));
  },

  createRoom: async () => {
    get().leaveRoom();
    const code = generateRoomCode();
    await connectRoom(code, true, get, set);
    return code;
  },

  joinRoom: async (rawCode) => {
    const code = normalizeRoomCode(rawCode);
    if (!code || code.length < 5) {
      return { ok: false, error: 'Enter a valid room code (e.g. MOM-4821).' };
    }
    get().leaveRoom();
    await connectRoom(code, false, get, set);
    return { ok: true };
  },

  leaveRoom: () => {
    if (activeClient) {
      activeClient.disconnect();
      activeClient = null;
    }
    // Remove ?room= query param cleanly
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('room')) {
        url.searchParams.delete('room');
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      // ignore
    }
    set({
      roomCode: null,
      isHost: false,
      inMultiplayer: false,
      remotePlayers: {},
      feed: [],
    });
  },

  startMultiplayerRound: () => {
    const state = get();
    if (!activeClient || !state.roomCode) return;
    activeClient.send({
      type: 'start_round',
      hostId: state.profile.id,
      hostName: state.profile.displayName,
    });
    set({ activeModal: 'none', lastSavedStatus: 'idle' });
    useGameStore.getState().startGame();
    state.pushFeed(`${state.profile.displayName} started the ${HOLES.length}-hole group round!`, 'good');
    state.broadcastBallState({ holeIndex: 0, strokes: 0, finishedHole: false, finishedRound: false });
  },

  broadcastBallState: (overrides) => {
    const state = get();
    if (!activeClient || !state.inMultiplayer) return;
    const now = performance.now();
    if (!overrides && now - lastBallBroadcastAt < 65) return;
    lastBallBroadcastAt = now;

    const selfState = buildSelfPlayerState(state.profile, state.isHost, overrides);
    activeClient.send({
      type: 'ball_update',
      playerId: selfState.playerId,
      displayName: selfState.displayName,
      ballColor: selfState.ballColor,
      holeIndex: selfState.holeIndex,
      ballPosition: selfState.ballPosition,
      strokes: selfState.strokes,
      totalStrokes: selfState.totalStrokes,
      totalDamages: selfState.totalDamages,
      finishedHole: selfState.finishedHole,
      finishedRound: selfState.finishedRound,
    });
  },

  broadcastPropBroken: (targetId, itemName, cost, noise) => {
    const state = get();
    if (!activeClient || !state.inMultiplayer) return;
    const holeIndex = useGameStore.getState().holeIndex;
    activeClient.send({
      type: 'prop_broken',
      playerId: state.profile.id,
      playerName: state.profile.displayName,
      holeIndex,
      targetId,
      itemName,
      cost,
      noise,
    });
  },

  broadcastNoiseSpike: (amount) => {
    const state = get();
    if (!activeClient || !state.inMultiplayer || amount < 10) return;
    activeClient.send({
      type: 'noise_spike',
      playerId: state.profile.id,
      playerName: state.profile.displayName,
      amount,
    });
  },

  broadcastNextHole: (nextHoleIndex) => {
    const state = get();
    if (!activeClient || !state.inMultiplayer) return;
    activeClient.send({
      type: 'next_hole',
      hostId: state.profile.id,
      nextHoleIndex,
    });
  },

  sendEmote: (text) => {
    const state = get();
    if (!activeClient || !state.inMultiplayer) return;
    activeClient.send({
      type: 'emote',
      playerId: state.profile.id,
      playerName: state.profile.displayName,
      text,
    });
    state.pushFeed(`${state.profile.displayName}: ${text}`, 'emote');
  },

  loadLeaderboards: async () => {
    set({ leaderboardLoading: true });
    const res = await fetchLeaderboards(get().profile);
    set({
      leaderboardSource: res.source,
      bestGolfers: res.bestGolfers,
      mostChaos: res.mostChaos,
      myReceipts: res.myReceipts,
      leaderboardLoading: false,
    });
  },

  submitCurrentRound: async () => {
    const state = get();
    if (state.lastSavedStatus === 'saving' || state.lastSavedStatus === 'cloud' || state.lastSavedStatus === 'local') {
      return;
    }
    const gs = useGameStore.getState();
    // Practice starts on later holes must not outrank complete rounds.
    if (gs.holeRecords.length !== HOLES.length) return;
    const totalStrokes = gs.holeRecords.reduce((acc, r) => acc + r.strokes, 0);
    const totalPar = HOLES.reduce((acc, h) => acc + h.par, 0);
    const totalDamages = gs.damages.reduce((acc, d) => acc + d.cost, 0);
    const rank = computeRank(totalStrokes, totalPar, totalDamages);

    set({ lastSavedStatus: 'saving' });
    const result = await submitRoundResult({
      profile: state.profile,
      mode: state.inMultiplayer ? 'multiplayer' : 'solo',
      roomCode: state.roomCode,
      totalStrokes,
      totalPar,
      totalDamages,
      rankGrade: rank.grade,
      holeScores: gs.holeRecords,
      damagesLog: gs.damages,
    });

    set({
      profile: result.updatedProfile,
      lastSavedStatus: result.savedToCloud ? 'cloud' : 'local',
    });

    if (state.inMultiplayer) {
      state.broadcastBallState({
        finishedHole: true,
        finishedRound: true,
        totalStrokes,
        totalDamages,
      });
    }
  },
}));

async function connectRoom(
  code: string,
  isHost: boolean,
  get: () => SessionState,
  set: (partial: Partial<SessionState> | ((s: SessionState) => Partial<SessionState>)) => void
) {
  const handleEvent = (ev: MultiplayerEvent) => {
    if (ev.type === 'presence_hello') {
      const p = ev.player;
      set((s) => {
        const existed = Boolean(s.remotePlayers[p.playerId]);
        if (!existed) {
          // Immediately reply so the newly arrived player sees us too
          activeClient?.send({
            type: 'presence_hello',
            player: buildSelfPlayerState(s.profile, s.isHost),
          });
        }
        return {
          remotePlayers: {
            ...s.remotePlayers,
            [p.playerId]: { ...p, lastSeen: Date.now() },
          },
        };
      });
      return;
    }

    if (ev.type === 'presence_leave') {
      set((s) => {
        const leaving = s.remotePlayers[ev.playerId];
        const next = { ...s.remotePlayers };
        delete next[ev.playerId];
        if (leaving) {
          get().pushFeed(`${leaving.displayName} left the house`, 'info');
        }
        return { remotePlayers: next };
      });
      return;
    }

    if (ev.type === 'ball_update') {
      set((s) => {
        const prev = s.remotePlayers[ev.playerId];
        return {
          remotePlayers: {
            ...s.remotePlayers,
            [ev.playerId]: {
              playerId: ev.playerId,
              displayName: ev.displayName,
              ballColor: ev.ballColor,
              isHost: prev?.isHost ?? false,
              ready: true,
              holeIndex: ev.holeIndex,
              ballPosition: ev.ballPosition,
              strokes: ev.strokes,
              totalStrokes: ev.totalStrokes,
              totalDamages: ev.totalDamages,
              finishedHole: ev.finishedHole,
              finishedRound: ev.finishedRound,
              lastSeen: Date.now(),
            },
          },
        };
      });
      return;
    }

    if (ev.type === 'prop_broken') {
      const gs = useGameStore.getState();
      if (gs.holeIndex === ev.holeIndex && !gs.brokenIds[ev.targetId]) {
        gs.recordDamage(`${ev.itemName} (${ev.playerName})`, ev.cost, ev.noise, ev.targetId, true);
      }
      get().pushFeed(`${ev.playerName} shattered ${ev.itemName} (-$${ev.cost.toLocaleString()})!`, 'danger');
      return;
    }

    if (ev.type === 'noise_spike') {
      const gs = useGameStore.getState();
      if (gs.phase === 'playing') {
        gs.addNoise(Math.round(ev.amount * 0.65), true);
      }
      return;
    }

    if (ev.type === 'start_round') {
      set({ activeModal: 'none', lastSavedStatus: 'idle' });
      useGameStore.getState().startGame();
      get().pushFeed(`${ev.hostName} launched the group round!`, 'good');
      get().broadcastBallState({ holeIndex: 0, strokes: 0, finishedHole: false, finishedRound: false });
      return;
    }

    if (ev.type === 'next_hole') {
      const gs = useGameStore.getState();
      if (gs.holeIndex < ev.nextHoleIndex && gs.phase !== 'title') {
        gs.nextHole();
      }
      return;
    }

    if (ev.type === 'emote') {
      get().pushFeed(`${ev.playerName}: ${ev.text}`, 'emote');
      useGameStore.getState().addPopup(`${ev.playerName}: ${ev.text}`, 'amber');
    }
  };

  const client = new MultiplayerRoomClient({
    roomCode: code,
    profile: get().profile,
    getSelfState: () => buildSelfPlayerState(get().profile, isHost),
    onEvent: handleEvent,
    onPresenceRoster: (roster) => {
      const map: Record<string, RemotePlayerState> = {};
      roster.forEach((p) => {
        map[p.playerId] = p;
      });
      set({ remotePlayers: map });
    },
  });

  activeClient = client;
  await client.connect();

  // Sync ?room=CODE in URL so users can copy the browser bar too
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('room', code);
    window.history.replaceState({}, '', url.toString());
  } catch {
    // ignore
  }

  set({
    roomCode: code,
    isHost,
    inMultiplayer: true,
    transport: client.transport,
    remotePlayers: {},
  });
  get().pushFeed(
    isHost ? `Created house room ${code}` : `Joined house room ${code}`,
    'good'
  );
}
