import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import { PlayerProfile } from './authService';

export interface RemotePlayerState {
  playerId: string;
  displayName: string;
  ballColor: string;
  isHost: boolean;
  ready: boolean;
  holeIndex: number;
  ballPosition: [number, number, number];
  strokes: number;
  totalStrokes: number;
  totalDamages: number;
  finishedHole: boolean;
  finishedRound: boolean;
  lastSeen: number;
}

export type MultiplayerEvent =
  | { type: 'presence_hello'; player: RemotePlayerState }
  | { type: 'presence_leave'; playerId: string }
  | {
      type: 'ball_update';
      playerId: string;
      displayName: string;
      ballColor: string;
      holeIndex: number;
      ballPosition: [number, number, number];
      strokes: number;
      totalStrokes: number;
      totalDamages: number;
      finishedHole: boolean;
      finishedRound: boolean;
    }
  | {
      type: 'prop_broken';
      playerId: string;
      playerName: string;
      holeIndex: number;
      targetId: string;
      itemName: string;
      cost: number;
      noise: number;
    }
  | {
      type: 'noise_spike';
      playerId: string;
      playerName: string;
      amount: number;
    }
  | {
      type: 'start_round';
      hostId: string;
      hostName: string;
    }
  | {
      type: 'next_hole';
      hostId: string;
      nextHoleIndex: number;
    }
  | {
      type: 'emote';
      playerId: string;
      playerName: string;
      text: string;
    };

export type TransportKind = 'supabase-realtime' | 'local-broadcast';

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MOM-${suffix}`;
}

export function normalizeRoomCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9-]/g, '').trim();
  if (!cleaned) return '';
  return cleaned.startsWith('MOM-') ? cleaned.slice(0, 8) : `MOM-${cleaned.slice(0, 4)}`;
}

export class MultiplayerRoomClient {
  public readonly roomCode: string;
  public readonly transport: TransportKind;
  private readonly selfId: string;
  private channel: RealtimeChannel | null = null;
  private bc: BroadcastChannel | null = null;
  private heartbeatTimer: number | null = null;
  private getSelfState: () => RemotePlayerState;
  private onEvent: (ev: MultiplayerEvent) => void;
  private onPresenceRoster?: (players: RemotePlayerState[]) => void;

  constructor(params: {
    roomCode: string;
    profile: PlayerProfile;
    getSelfState: () => RemotePlayerState;
    onEvent: (ev: MultiplayerEvent) => void;
    onPresenceRoster?: (players: RemotePlayerState[]) => void;
  }) {
    this.roomCode = params.roomCode;
    this.selfId = params.profile.id;
    this.getSelfState = params.getSelfState;
    this.onEvent = params.onEvent;
    this.onPresenceRoster = params.onPresenceRoster;
    this.transport = isSupabaseConfigured && supabase ? 'supabase-realtime' : 'local-broadcast';
  }

  public async connect(): Promise<void> {
    if (this.transport === 'supabase-realtime' && supabase) {
      const ch = supabase.channel(`dtmg-room-${this.roomCode}`, {
        config: {
          broadcast: { self: false },
          presence: { key: this.selfId },
        },
      });

      ch.on('broadcast', { event: 'game_event' }, ({ payload }) => {
        if (payload) {
          this.onEvent(payload as MultiplayerEvent);
        }
      });

      ch.on('presence', { event: 'sync' }, () => {
        const state = ch.presenceState<RemotePlayerState>();
        const roster: RemotePlayerState[] = [];
        Object.values(state).forEach((entries) => {
          const latest = entries[entries.length - 1];
          if (latest && latest.playerId !== this.selfId) {
            roster.push({ ...latest, lastSeen: Date.now() });
          }
        });
        this.onPresenceRoster?.(roster);
      });

      await new Promise<void>((resolve) => {
        ch.subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await ch.track(this.getSelfState());
            resolve();
          }
        });
      });

      this.channel = ch;
      return;
    }

    // Fallback: BroadcastChannel for instant real-time same-browser multi-tab multiplayer!
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(`dtmg-room-${this.roomCode}`);
      bc.onmessage = (msg) => {
        const ev = msg.data as MultiplayerEvent | undefined;
        if (!ev) return;
        if ('playerId' in ev && ev.playerId === this.selfId) return;
        if (ev.type === 'presence_hello' && ev.player.playerId === this.selfId) return;
        this.onEvent(ev);
      };
      this.bc = bc;
      // Immediately announce presence and repeat heartbeat every 2s so tabs stay synced
      this.send({ type: 'presence_hello', player: this.getSelfState() });
      this.heartbeatTimer = window.setInterval(() => {
        this.send({ type: 'presence_hello', player: this.getSelfState() });
      }, 2000);
    }
  }

  public send(event: MultiplayerEvent): void {
    if (this.channel) {
      this.channel.send({
        type: 'broadcast',
        event: 'game_event',
        payload: event,
      });
    } else if (this.bc) {
      try {
        this.bc.postMessage(event);
      } catch {
        // channel already closed
      }
    }
  }

  public async updatePresence(): Promise<void> {
    if (this.channel) {
      await this.channel.track(this.getSelfState());
    } else if (this.bc) {
      this.send({ type: 'presence_hello', player: this.getSelfState() });
    }
  }

  public disconnect(): void {
    this.send({ type: 'presence_leave', playerId: this.selfId });
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.channel && supabase) {
      supabase.removeChannel(this.channel);
      this.channel = null;
    }
    if (this.bc) {
      this.bc.close();
      this.bc = null;
    }
  }
}
