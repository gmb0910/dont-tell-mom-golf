import React from 'react';
import { Play, Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';

export const TitleOverlay: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const startGame = useGameStore((s) => s.startGame);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);

  if (phase !== 'title') return null;

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-between p-6 pointer-events-none bg-gradient-to-b from-slate-950/65 via-slate-950/20 to-slate-950/80">
      {/* Top Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between pointer-events-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold tracking-wider uppercase backdrop-blur-md">
          <AlertTriangle className="w-3.5 h-3.5" />
          3-Hole Indoor Championship · Do Not Wake Mom
        </div>
        <button
          onClick={toggleMute}
          className="p-2.5 rounded-full bg-slate-900/75 hover:bg-slate-800 border border-white/15 text-white transition cursor-pointer"
          aria-label="Toggle Sound"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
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

        <button
          onClick={startGame}
          className="mt-7 group relative inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-emerald-400 hover:bg-emerald-300 active:scale-95 text-slate-950 font-display text-2xl font-bold shadow-[0_10px_35px_rgba(16,185,129,0.45)] border-b-4 border-emerald-600 transition cursor-pointer"
        >
          <Play className="w-6 h-6 fill-slate-950" />
          PLAY 3-HOLE ROUND
        </button>
      </div>

      {/* Quick 3-Line Visual Control Guide */}
      <div className="w-full max-w-2xl bg-slate-950/75 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-3.5 text-xs sm:text-sm text-slate-200 space-y-1.5 shadow-2xl pointer-events-auto">
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold text-sky-300 uppercase tracking-wider text-[11px]">Aim &amp; Look</span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Mouse</kbd> or{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">A/D</kbd> Aim ·{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Right-Click</kbd> /{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Q/E</kbd> Orbit Room
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold text-emerald-300 uppercase tracking-wider text-[11px]">Hold &amp; Snap</span>
          <span>
            Hold <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Left-Click</kbd> /{' '}
            <kbd className="px-1.5 py-0.5 bg-white/10 rounded font-mono text-[11px]">Space</kbd> · Release in{' '}
            <span className="text-emerald-300 font-bold">Green</span> (Avoid <span className="text-rose-400 font-bold">Red Skull</span>!)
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
