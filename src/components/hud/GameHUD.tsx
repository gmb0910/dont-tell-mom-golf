import React from 'react';
import { Volume2, VolumeX, RotateCcw, Receipt, Ear, Flag, Video, Users, Trophy, Eye, Compass } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { useSessionStore } from '../../game/useSessionStore';
import { HOLES, NOISE_THRESHOLDS, SURFACE_META } from '../../game/constants';

export const GameHUD: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const holeIndex = useGameStore((s) => s.holeIndex);
  const strokes = useGameStore((s) => s.strokes);
  const ballPosition = useGameStore((s) => s.ballPosition);
  const currentSurface = useGameStore((s) => s.currentSurface);
  const damages = useGameStore((s) => s.damages);
  const noise = useGameStore((s) => s.noise);
  const momSubtitle = useGameStore((s) => s.momSubtitle);
  const popups = useGameStore((s) => s.popups);
  const killCam = useGameStore((s) => s.killCam);
  const impactFlash = useGameStore((s) => s.impactFlash);
  const topDownPeek = useGameStore((s) => s.topDownPeek);
  const setTopDownPeek = useGameStore((s) => s.setTopDownPeek);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const requestResetBall = useGameStore((s) => s.requestResetBall);
  const restartRound = useGameStore((s) => s.restartRound);
  const startHole = useGameStore((s) => s.startHole);

  const profile = useSessionStore((s) => s.profile);
  const inMultiplayer = useSessionStore((s) => s.inMultiplayer);
  const roomCode = useSessionStore((s) => s.roomCode);
  const remotePlayers = useSessionStore((s) => s.remotePlayers);
  const sendEmote = useSessionStore((s) => s.sendEmote);
  const setActiveModal = useSessionStore((s) => s.setActiveModal);

  if (phase !== 'playing') return null;

  const hole = HOLES[holeIndex];
  const totalBill = damages.reduce((sum, d) => sum + d.cost, 0);
  const recentDamages = damages.slice(-3);
  const peers = Object.values(remotePlayers);

  // Live distance to cup in feet + readable current surface lie badge
  const distMeters = Math.hypot(
    hole.cupPosition[0] - ballPosition[0],
    hole.cupPosition[1] - ballPosition[1],
    hole.cupPosition[2] - ballPosition[2]
  );
  const distFeet = (distMeters * 3.28084).toFixed(1);
  const surfaceInfo = SURFACE_META[currentSurface] || SURFACE_META.carpet;

  const noiseColor =
    noise >= 85
      ? 'bg-rose-500'
      : noise >= NOISE_THRESHOLDS.warn2
      ? 'bg-orange-500'
      : noise >= NOISE_THRESHOLDS.warn1
      ? 'bg-amber-400'
      : 'bg-emerald-400';

  const noiseStatus =
    noise >= 100
      ? 'MOM INCOMING!'
      : noise >= NOISE_THRESHOLDS.warn2
      ? 'SUSPICIOUS!'
      : noise >= NOISE_THRESHOLDS.warn1
      ? 'SHE HEARD THAT'
      : 'QUIET';

  return (
    <>
      {/* 110ms Impact Flash on Shatter */}
      {impactFlash !== 'none' && (
        <div
          className={`fixed inset-0 z-30 pointer-events-none transition-opacity duration-100 ${
            impactFlash === 'red' ? 'bg-rose-500/25' : 'bg-white/20'
          }`}
        />
      )}

      {/* Kill-Cam Cinema Letterbox Bars */}
      {killCam.active && (
        <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between">
          <div className="h-12 bg-black/90 flex items-center justify-center gap-2 border-b border-rose-500/40">
            <Video className="w-4 h-4 text-rose-400 animate-pulse" />
            <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.22em] text-rose-300 uppercase">
              KILL-CAM 0.25x // INCOMING IMPACT: {killCam.targetName}
            </span>
          </div>
          <div className="h-12 bg-black/90 border-t border-rose-500/40" />
        </div>
      )}

      {/* Top HUD Bar */}
      <div className="fixed top-4 left-4 right-4 z-20 flex items-start justify-between gap-4 pointer-events-none">
        {/* Top-Left Column: Hole / Par / Strokes + Optional Multiplayer Standings */}
        <div className="flex flex-col gap-2.5 pointer-events-auto">
          <div className="bg-slate-950/90 border border-white/15 rounded-2xl px-4 py-3 shadow-xl min-w-[244px]">
            <div className="flex items-center justify-between gap-2 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5" />
                Hole {hole.number} / {HOLES.length} · Par {hole.par}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setTopDownPeek(!topDownPeek)}
                  title="Top-Down Room Peek [Tab]"
                  className={`p-1 rounded-md transition cursor-pointer ${
                    topDownPeek
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/5 hover:bg-white/15 text-sky-300'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setActiveModal('leaderboard')}
                  title="Leaderboards"
                  className="p-1 rounded-md bg-white/5 hover:bg-white/15 text-amber-300 transition cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setActiveModal('lobby')}
                  title="Multiplayer Lobby"
                  className="p-1 rounded-md bg-white/5 hover:bg-white/15 text-violet-300 transition cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="font-display text-lg font-bold text-white leading-tight mt-0.5">
              {hole.name}
            </div>
            <div className="flex items-center justify-between gap-2 mt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-200">
                <Compass className="w-3 h-3 text-emerald-400" />
                {distFeet} ft to {hole.cupName}
              </span>
            </div>

            {/* Current Lie Surface Telemetry Pill */}
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-bold ${surfaceInfo.badgeClass}`}
              >
                <span>{surfaceInfo.label}</span>
                <span className="opacity-75">· {surfaceInfo.speedHint}</span>
              </span>
              {!inMultiplayer && (
                <div className="inline-flex items-center gap-0.5 bg-white/5 rounded-md p-0.5 border border-white/10">
                  {HOLES.map((h, idx) => (
                    <button
                      key={h.number}
                      onClick={() => startHole(idx)}
                      title={`Jump to Hole ${h.number}: ${h.name}`}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold transition cursor-pointer ${
                        idx === holeIndex
                          ? 'bg-emerald-400 text-slate-950'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      H{h.number}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-400 block">Strokes</span>
                <span className="font-display text-2xl font-bold text-white leading-none">{strokes}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => requestResetBall(false, 'BALL RESET TO LAST LIE')}
                  title="Reset Ball [R]"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  [R]
                </button>
                <button
                  onClick={restartRound}
                  title="Restart Round"
                  className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-semibold text-slate-300 transition cursor-pointer"
                >
                  Restart
                </button>
                <button
                  onClick={toggleMute}
                  title="Toggle Sound"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Live Multiplayer Foursome Standings */}
          {inMultiplayer && roomCode && (
            <div className="bg-slate-950/90 border border-violet-400/35 rounded-2xl px-3.5 py-2.5 shadow-xl max-w-[240px]">
              <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-violet-300 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  Room {roomCode}
                </span>
                <button
                  onClick={() => setActiveModal('lobby')}
                  className="underline hover:text-white cursor-pointer"
                >
                  Lobby
                </button>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between text-white font-bold">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: profile.ballColor }}
                    />
                    {profile.displayName} (You)
                  </span>
                  <span className="font-mono text-emerald-300">H{holeIndex + 1} · {strokes}</span>
                </div>
                {peers.map((p) => (
                  <div key={p.playerId} className="flex items-center justify-between text-slate-200">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: p.ballColor }}
                      />
                      {p.displayName}
                    </span>
                    <span className="font-mono text-slate-300">
                      H{p.holeIndex + 1} · {p.strokes}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 pt-1.5 border-t border-white/10 flex gap-1">
                {['SHHH!', 'WATCH TV!'].map((em) => (
                  <button
                    key={em}
                    onClick={() => sendEmote(em)}
                    className="flex-1 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-200 transition cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Live Repair Bill & Mom Noise Radar */}
        <div className="pointer-events-auto flex flex-col items-end gap-2.5">
          {/* Repair Bill Card */}
          <div className="bg-slate-950/90 border border-white/15 rounded-2xl px-4 py-2.5 shadow-xl min-w-[230px]">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
                <Receipt className="w-3.5 h-3.5 text-rose-400" />
                Live Repair Bill
              </span>
              <span
                className={`font-mono text-xl font-extrabold ${
                  totalBill > 0 ? 'text-rose-400' : 'text-emerald-300'
                }`}
              >
                ${totalBill.toLocaleString()}
              </span>
            </div>
            {recentDamages.length > 0 && (
              <div className="mt-1.5 pt-1.5 border-t border-white/10 space-y-0.5">
                {recentDamages.map((d) => (
                  <div key={d.id} className="flex items-center justify-between text-[11px] text-rose-200/90">
                    <span className="truncate max-w-[140px]">{d.itemName}</span>
                    <span className="font-mono font-bold">-${d.cost.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mom Noise Meter */}
          <div className="bg-slate-950/90 border border-white/15 rounded-2xl px-4 py-2.5 shadow-xl min-w-[230px]">
            <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Ear className={`w-3.5 h-3.5 ${noise >= 70 ? 'text-rose-400 animate-bounce' : 'text-amber-300'}`} />
                Mom Radar
              </span>
              <span
                className={
                  noise >= 70
                    ? 'text-rose-400'
                    : noise >= 35
                    ? 'text-amber-300'
                    : 'text-emerald-300'
                }
              >
                {noiseStatus} ({Math.round(noise)}%)
              </span>
            </div>

            <div className="relative h-3 w-full bg-slate-800 rounded-full overflow-hidden border border-white/10">
              {/* 35% & 70% threshold ticks */}
              <div className="absolute top-0 bottom-0 left-[35%] w-0.5 bg-white/30 z-10" />
              <div className="absolute top-0 bottom-0 left-[70%] w-0.5 bg-white/40 z-10" />
              <div
                className={`h-full transition-all duration-150 ${noiseColor}`}
                style={{ width: `${Math.min(100, Math.max(0, noise))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mom Downstairs Warning Subtitle */}
      {momSubtitle && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-lg w-[92%] text-center">
          <div className="inline-block px-5 py-2.5 rounded-2xl bg-slate-950/92 border-2 border-amber-400/70 text-amber-100 font-bold text-sm sm:text-base shadow-2xl">
            {momSubtitle}
          </div>
        </div>
      )}

      {/* Floating Red / Amber / Green Damage & Event Popups */}
      <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden">
        {popups.map((p) => {
          const colorCls =
            p.color === 'red'
              ? 'bg-rose-600/95 border-rose-300 text-white'
              : p.color === 'green'
              ? 'bg-emerald-500/95 border-emerald-200 text-slate-950'
              : p.color === 'blue'
              ? 'bg-sky-600/95 border-sky-200 text-white'
              : 'bg-amber-500/95 border-amber-200 text-slate-950';
          return (
            <div
              key={p.id}
              className={`absolute animate-float-damage px-4 py-2 rounded-xl border-2 shadow-2xl font-display font-bold text-base sm:text-lg whitespace-nowrap ${colorCls}`}
              style={{ left: `${p.xPercent}%`, top: `${p.yPercent}%` }}
            >
              <div>{p.text}</div>
              {p.subtext && <div className="text-[11px] font-sans font-semibold opacity-90">{p.subtext}</div>}
            </div>
          );
        })}
      </div>
    </>
  );
};
