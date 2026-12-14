import React, { useState } from 'react';
import { X, Users, Copy, Check, Play, Crown, Radio, LogOut, Link2 } from 'lucide-react';
import { useSessionStore } from '../../game/useSessionStore';

const QUICK_EMOTES = ['WATCH THE TV!', 'SHHH!', 'DRIVER ONLY?', 'ACT NATURAL!'];

export const MultiplayerLobbyModal: React.FC = () => {
  const activeModal = useSessionStore((s) => s.activeModal);
  const setActiveModal = useSessionStore((s) => s.setActiveModal);
  const profile = useSessionStore((s) => s.profile);
  const roomCode = useSessionStore((s) => s.roomCode);
  const isHost = useSessionStore((s) => s.isHost);
  const transport = useSessionStore((s) => s.transport);
  const remotePlayers = useSessionStore((s) => s.remotePlayers);
  const feed = useSessionStore((s) => s.feed);
  const createRoom = useSessionStore((s) => s.createRoom);
  const joinRoom = useSessionStore((s) => s.joinRoom);
  const leaveRoom = useSessionStore((s) => s.leaveRoom);
  const startMultiplayerRound = useSessionStore((s) => s.startMultiplayerRound);
  const sendEmote = useSessionStore((s) => s.sendEmote);

  const [joinInput, setJoinInput] = useState('');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (activeModal !== 'lobby') return null;

  const peers = Object.values(remotePlayers);
  const totalPlayers = 1 + peers.length;

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    const res = await joinRoom(joinInput);
    if (!res.ok) setJoinError(res.error || 'Could not join room');
    else setJoinInput('');
  };

  const handleCopyInvite = async () => {
    if (!roomCode) return;
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div role="dialog" aria-modal="true" className="utility fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950/70 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-violet-500/20 border border-violet-400/40 flex items-center justify-center">
              <Users className="w-5 h-5 text-violet-300" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white leading-tight">
                Multiplayer House Party
              </h2>
              <div className="text-[11px] text-slate-400">
                2–4 Players · Shared Breakables &amp; Shared Mom Radar
              </div>
            </div>
          </div>
          <button
            aria-label="Close" onClick={() => setActiveModal('none')}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Transport Mode Pill */}
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-950/60 border border-white/10 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-200">
              <Radio
                className={`w-3.5 h-3.5 ${
                  transport === 'supabase-realtime' ? 'text-emerald-400' : 'text-sky-400'
                }`}
              />
              {transport === 'supabase-realtime'
                ? 'Online · Share the invite with friends'
                : 'Local play · Open the invite in another tab'}
            </span>
          </div>

          {!roomCode ? (
            <div className="space-y-4">
              {/* Create Room */}
              <div className="bg-slate-950/50 border border-white/10 rounded-2xl p-4 space-y-2.5">
                <div className="font-display text-base font-bold text-white">Host a Private House</div>
                <p className="text-xs text-slate-300">
                  Create a room code and send the link to friends. If ANYONE shatters the 65&quot; OLED TV,
                  Mom comes running for everyone!
                </p>
                <button
                  onClick={() => createRoom()}
                  className="w-full py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-bold text-base shadow-lg transition cursor-pointer"
                >
                  CREATE HOUSE ROOM
                </button>
              </div>

              {/* Join Room */}
              <form
                onSubmit={handleJoin}
                className="bg-slate-950/50 border border-white/10 rounded-2xl p-4 space-y-2.5"
              >
                <div className="font-display text-base font-bold text-white">Join with Room Code</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                    placeholder="MOM-4821"
                    maxLength={10}
                    className="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 font-mono text-sm uppercase tracking-wider text-white focus:outline-none focus:border-violet-400"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-sm transition cursor-pointer"
                  >
                    Join
                  </button>
                </div>
                {joinError && <div className="text-xs font-semibold text-rose-400">{joinError}</div>}
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Active Room Code + Invite Copy */}
              <div className="bg-violet-500/15 border border-violet-400/40 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-violet-300">
                    Active Room Code
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-white tracking-wider">
                    {roomCode}
                  </div>
                </div>
                <button
                  onClick={handleCopyInvite}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      Copied Link!
                    </>
                  ) : (
                    <>
                      <Link2 className="w-4 h-4" />
                      Copy Invite Link
                    </>
                  )}
                </button>
              </div>

              {/* Player Roster */}
              <div className="bg-slate-950/50 border border-white/10 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-300">
                  <span>Players in House ({totalPlayers}/4)</span>
                  <button
                    onClick={handleCopyInvite}
                    className="inline-flex items-center gap-1 text-[11px] text-sky-300 hover:text-sky-200 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Invite
                  </button>
                </div>

                {/* Self */}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/50"
                      style={{ backgroundColor: profile.ballColor }}
                    />
                    <span className="font-bold text-sm text-white">
                      {profile.displayName} <span className="text-xs text-slate-400">(You)</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isHost && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold">
                        <Crown className="w-3 h-3" /> HOST
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-emerald-300">READY</span>
                  </div>
                </div>

                {/* Remote Peers */}
                {peers.length === 0 ? (
                  <div className="text-center py-3 text-xs text-slate-400">
                    Waiting for friends to join room <span className="font-mono text-white">{roomCode}</span>...
                    <br />
                    <span className="text-[11px] text-slate-500">
                      (You can start right away or open a second browser tab with the invite link!)
                    </span>
                  </div>
                ) : (
                  peers.map((p) => (
                    <div
                      key={p.playerId}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/50"
                          style={{ backgroundColor: p.ballColor }}
                        />
                        <span className="font-bold text-sm text-white">{p.displayName}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {p.isHost && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold">
                            <Crown className="w-3 h-3" /> HOST
                          </span>
                        )}
                        <span className="text-[11px] font-bold text-emerald-300">CONNECTED</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Quick Lobby Emotes & Feed */}
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_EMOTES.map((e) => (
                    <button
                      key={e}
                      onClick={() => sendEmote(e)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[11px] font-bold text-slate-200 transition cursor-pointer"
                    >
                      {e}
                    </button>
                  ))}
                </div>
                {feed.length > 0 && (
                  <div className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2 space-y-1 max-h-24 overflow-y-auto">
                    {feed.slice(-4).map((f) => (
                      <div key={f.id} className="text-[11px] text-slate-300">
                        {f.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Start / Leave Buttons */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  onClick={startMultiplayerRound}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-slate-950 font-display font-bold text-base shadow-lg border-b-4 border-emerald-600 transition cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-slate-950" />
                  START GROUP ROUND
                </button>
                <button
                  onClick={leaveRoom}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 text-rose-200 text-xs font-bold transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Leave
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
