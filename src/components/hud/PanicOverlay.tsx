import React from 'react';
import { Footprints, ShieldAlert, Eye } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';

export const PanicOverlay: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const panicActive = useGameStore((s) => s.panicActive);
  const panicTimeLeft = useGameStore((s) => s.panicTimeLeft);
  const actNaturalBanner = useGameStore((s) => s.actNaturalBanner);
  const groundedBanner = useGameStore((s) => s.groundedBanner);
  const triggerActNatural = useGameStore((s) => s.triggerActNatural);

  if (phase !== 'playing') return null;

  return (
    <>
      {/* 100% Noise: Pulsing Crimson Vignette + 8s Countdown + [F] Act Natural */}
      {panicActive && (
        <div className="warning panic-vignette">
          <div>
            <Footprints /> Mom’s coming! {panicTimeLeft.toFixed(1)}s
          </div>
          <button onClick={triggerActNatural}>[F] Act natural · +2 strokes</button>
        </div>
      )}

      {/* Acting Natural Cinematic Freeze Banner */}
      {actNaturalBanner && (
        <div className="fixed inset-0 z-30 pointer-events-none bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-slate-900/95 border-2 border-amber-400 rounded-3xl px-8 py-6 text-center max-w-md shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-400/20 border border-amber-300 flex items-center justify-center mb-3">
              <Eye className="w-8 h-8 text-amber-300" />
            </div>
            <div className="font-display text-3xl font-bold text-amber-300">ACTING NATURAL...</div>
            <p className="mt-2 text-slate-200 text-sm italic">
              *Hides golf club behind back &amp; whistles innocently*
            </p>
            <p className="mt-2 text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Mom checked the doorway · Noise reset to 20% · +2 Stroke Penalty
            </p>
          </div>
        </div>
      )}

      {/* Caught / Grounded Stamp Banner */}
      {groundedBanner && (
        <div className="fixed inset-0 z-30 pointer-events-none bg-rose-950/65 flex items-center justify-center p-4">
          <div className="bg-rose-950 border-4 border-rose-400 rounded-3xl px-8 py-6 text-center max-w-md shadow-[0_0_60px_rgba(225,29,72,0.8)] -rotate-1">
            <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto mb-2" />
            <div className="font-display text-4xl font-bold text-white tracking-wide">
              GROUNDED!
            </div>
            <p className="mt-2 text-rose-100 font-bold text-sm">Mom caught you red-handed!</p>
            <div className="mt-3 inline-flex flex-col gap-1 text-xs font-mono bg-black/40 rounded-xl px-4 py-2 text-rose-200">
              <span>+5 STROKE PENALTY</span>
              <span>DRIVER (4) CONFISCATED FOR THE ROUND</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
