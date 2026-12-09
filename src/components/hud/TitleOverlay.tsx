import React from 'react';
import { Play, Volume2, VolumeX, AlertTriangle, Users, Trophy, User } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { useSessionStore } from '../../game/useSessionStore';
import { HOLES } from '../../game/constants';

export const TitleOverlay: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const startGame = useGameStore((s) => s.startGame);
  const startHole = useGameStore((s) => s.startHole);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);

  const profile = useSessionStore((s) => s.profile);
  const roomCode = useSessionStore((s) => s.roomCode);
  const setActiveModal = useSessionStore((s) => s.setActiveModal);

  if (phase !== 'title') return null;

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-between p-6 pointer-events-none bg-gradient-to-b from-slate-950/65 via-slate-950/20 to-slate-950/80">
      {/* Top Bar */}
      <div className="w-full max-w-5xl flex items-center justify-between gap-3 pointer-events-auto">
        <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-950/90 border border-amber-300/40 text-amber-200 text-xs font-bold tracking-wider uppercase">
          <AlertTriangle className="w-3.5 h-3.5" />
          3-Hole Indoor Championship · Do Not Wake Mom
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={() => setActiveModal('leaderboard')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900/92 hover:bg-slate-800 border border-white/15 text-xs font-bold text-amber-200 transition cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-300" />
            Leaderboards
          </button>

          <button
            onClick={() => setActiveModal('auth')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-900/92 hover:bg-slate-800 border border-white/15 text-xs font-bold text-white transition cursor-pointer"
          >
            <span
              className="w-3 h-3 rounded-full border border-white/50"
              style={{ backgroundColor: profile.ballColor }}
            />
            <span className="max-w-[110px] truncate">{profile.displayName}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-sky-300">
              {profile.isGuest ? 'Sign In' : 'Cloud'}
            </span>
          </button>

          <button
            onClick={toggleMute}
            className="p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-white transition cursor-pointer"
            aria-label="Toggle Sound"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Hero Center Title */}
      <div className="flex flex-col items-center text-center max-w-xl my-auto pointer-events-auto">
        <span className="px-3.5 py-1 rounded-full bg-rose-500 text-white text-xs font-extrabold tracking-widest uppercase shadow-lg shadow-rose-500/30 mb-3 -rotate-2">
          House Rules Violated
        </span>
        <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)] leading-none">
          DON&apos;T TELL{' '}
          <span className="text-amber-300">MOM</span> GOLF
        </h1>
        <p className="mt-3 text-slate-100/90 text-sm sm:text-base font-medium drop-shadow">
          Sink 3 chaotic holes through the Bedroom, Living Room &amp; Kitchen.
          Dodge the 65&quot; OLED TV, keep the noise down, and act natural.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <button
            onClick={startGame}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 py-4 rounded-2xl bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-slate-950 font-display text-2xl font-bold shadow-[0_10px_35px_rgba(16,185,129,0.45)] border-b-4 border-emerald-600 transition cursor-pointer"
          >
            <Play className="w-6 h-6 fill-slate-950" />
            PLAY SOLO
          </button>

          <button
            onClick={() => setActiveModal('lobby')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-violet-500 hover:bg-violet-400 active:scale-95 text-white font-display text-xl font-bold shadow-[0_10px_30px_rgba(139,92,246,0.45)] border-b-4 border-violet-700 transition cursor-pointer"
          >
            <Users className="w-5 h-5" />
            {roomCode ? `ROOM ${roomCode}` : 'MULTIPLAYER'}
          </button>
        </div>

        {/* Quick-Jump Hole Pills for instant practice */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mr-1">
            Jump to Hole:
          </span>
          {HOLES.map((h, idx) => (
            <button
              key={h.number}
              onClick={() => startHole(idx)}
              className="px-3 py-1 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-[11px] font-bold text-slate-100 transition cursor-pointer"
            >
              H{h.number} {h.number === 1 ? 'Bedroom' : h.number === 2 ? 'Living Room' : 'Hallway & Kitchen'}
            </button>
          ))}
        </div>

        <button
          onClick={() => setActiveModal('auth')}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200/90 hover:text-white underline underline-offset-4 transition cursor-pointer"
        >
          <User className="w-3.5 h-3.5" />
          Customize Name &amp; Ball Color · Sign In for Cloud Leaderboards
        </button>
      </div>

      {/* Quick 3-Line Visual Control Guide */}
      <div className="w-full max-w-2xl bg-slate-950/90 border border-white/15 rounded-2xl px-5 py-3.5 text-xs sm:text-sm text-slate-200 space-y-1.5 shadow-2xl pointer-events-auto">
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold text-sky-300 uppercase tracking-wider text-[11px]">Precision Aim</span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Drag Screen</kbd> /{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">A·D</kbd> /{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Scroll</kbd> Aim ·{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">C</kbd> Face Cup ·{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Tab</kbd> Peek
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold text-emerald-300 uppercase tracking-wider text-[11px]">Power &amp; Shoot</span>
          <span>
            Drag the <span className="text-emerald-300 font-bold">Power Bar</span> or hold{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Space</kbd> ·{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Esc</kbd> Cancel
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">Clubs &amp; Survival</span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">1–4</kbd> Switch Club ·{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">F</kbd> Act Natural ·{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">R</kbd> Reset Ball
          </span>
        </div>
      </div>
    </div>
  );
};
