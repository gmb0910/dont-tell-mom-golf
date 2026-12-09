import React from 'react';
import { Skull, AlertTriangle, Lock, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { CLUBS, CLUB_ORDER, SWING_ZONES } from '../../game/constants';
import { releaseUiSwingCharge, startUiSwingCharge } from '../../game/useControls';

export const SwingAndClubBar: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const selectedClub = useGameStore((s) => s.selectedClub);
  const driverConfiscated = useGameStore((s) => s.driverConfiscated);
  const selectClub = useGameStore((s) => s.selectClub);
  const adjustAim = useGameStore((s) => s.adjustAim);
  const isCharging = useGameStore((s) => s.isCharging);
  const swingPower = useGameStore((s) => s.swingPower);
  const ballMoving = useGameStore((s) => s.ballMoving);
  const panicActive = useGameStore((s) => s.panicActive);

  if (phase !== 'playing') return null;

  const activeClub = CLUBS[selectedClub];
  const inSkull = swingPower > SWING_ZONES.sweetEnd;
  const inSweet = swingPower >= SWING_ZONES.chunkEnd && swingPower <= SWING_ZONES.sweetEnd;

  return (
    <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 w-[94%] max-w-lg pointer-events-none">
      {/* Driver Flashing LOW CEILING WARNING */}
      {selectedClub === 'driver' && !driverConfiscated && (
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-extrabold tracking-widest uppercase shadow-lg shadow-rose-600/50 border border-rose-300 animate-pulse">
          <AlertTriangle className="w-3.5 h-3.5" />
          LOW CEILING WARNING — BACKSWING HAZARD!
        </div>
      )}

      {/* Hold-and-Snap Swing Power Meter + Touch/Click Swing Controls */}
      <div className="w-full bg-slate-950/82 backdrop-blur-md border border-white/15 rounded-2xl px-3.5 py-2 shadow-2xl pointer-events-auto">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider mb-1">
          <span className="text-amber-300">Chunk</span>
          <span className="text-emerald-300">Green Sweet Spot</span>
          <span className="inline-flex items-center gap-1 text-rose-400 font-extrabold">
            <Skull className="w-3 h-3" />
            SKULL ZONE (140%)
          </span>
        </div>

        {/* Zone Track */}
        <div className="relative h-4 w-full rounded-full overflow-hidden bg-slate-900 border border-white/20 flex">
          <div
            className="h-full bg-amber-500/35 border-r border-white/25"
            style={{ width: `${SWING_ZONES.chunkEnd * 100}%` }}
          />
          <div
            className="h-full bg-emerald-500/45 border-r border-white/30"
            style={{ width: `${(SWING_ZONES.sweetEnd - SWING_ZONES.chunkEnd) * 100}%` }}
          />
          <div
            className={`h-full flex-1 ${
              inSkull && isCharging ? 'bg-rose-500 animate-pulse' : 'bg-rose-600/50'
            }`}
          />

          <div
            className={`absolute top-0 bottom-0 left-0 transition-none ${
              inSkull
                ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-rose-500'
                : inSweet
                ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                : 'bg-amber-400'
            }`}
            style={{ width: `${Math.min(100, swingPower * 100)}%`, opacity: isCharging ? 0.92 : 0.25 }}
          />

          {isCharging && (
            <div
              className="absolute top-0 bottom-0 w-1.5 bg-white shadow-[0_0_10px_#ffffff]"
              style={{ left: `calc(${Math.min(100, swingPower * 100)}% - 3px)` }}
            />
          )}
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-slate-300">
          <div className="truncate">
            {ballMoving ? (
              <span className="text-sky-300 font-semibold">Ball in motion...</span>
            ) : isCharging ? (
              inSkull ? (
                <span className="text-rose-400 font-extrabold animate-pulse">
                  SKULL ZONE! RELEASE FOR 140% ROCKET!
                </span>
              ) : inSweet ? (
                <span className="text-emerald-300 font-bold">SWEET SPOT! Release now!</span>
              ) : (
                <span className="text-amber-300 font-semibold">Charging... hold past amber!</span>
              )
            ) : (
              <span>
                Hold <strong className="text-white">Click</strong>/<strong className="text-white">Space</strong> ·{' '}
                <strong className="text-white">A/D</strong> Aim · <strong className="text-white">Tab</strong> Peek
                {!panicActive && (
                  <>
                    {' '}
                    · <strong className="text-white">Q/E</strong> Orbit
                  </>
                )}
              </span>
            )}
          </div>

          {/* Mobile / Touch-Friendly Aim & Hold-to-Swing Strip */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={ballMoving}
              onClick={() => adjustAim(0.12)}
              aria-label="Aim Left"
              className="p-1 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white transition cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={ballMoving}
              onPointerDown={(e) => {
                e.preventDefault();
                startUiSwingCharge();
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                releaseUiSwingCharge();
              }}
              onPointerLeave={() => {
                if (isCharging) releaseUiSwingCharge();
              }}
              className={`px-2.5 py-0.5 rounded-md font-display font-bold text-[11px] tracking-wide transition touch-none cursor-pointer disabled:opacity-40 ${
                isCharging
                  ? inSkull
                    ? 'bg-rose-500 text-white'
                    : inSweet
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-amber-400 text-slate-950'
                  : 'bg-emerald-500/90 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              {isCharging ? 'RELEASE!' : 'SWING'}
            </button>
            <button
              type="button"
              disabled={ballMoving}
              onClick={() => adjustAim(-0.12)}
              aria-label="Aim Right"
              className="p-1 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white transition cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Compact 4-Club Bag Selector */}
      <div className="grid grid-cols-4 gap-1.5 w-full pointer-events-auto">
        {CLUB_ORDER.map((id) => {
          const club = CLUBS[id];
          const isSelected = selectedClub === id;
          const locked = id === 'driver' && driverConfiscated;
          return (
            <button
              key={id}
              onClick={() => selectClub(id)}
              disabled={locked}
              className={`relative rounded-xl px-2.5 py-1.5 text-left border transition cursor-pointer ${
                locked
                  ? 'bg-slate-900/60 border-rose-500/30 opacity-60 cursor-not-allowed'
                  : isSelected
                  ? 'bg-slate-900/95 border-white shadow-[0_0_16px_rgba(255,255,255,0.22)] -translate-y-0.5'
                  : 'bg-slate-950/75 border-white/15 hover:bg-slate-900/90'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-white/10 font-mono text-[10px] font-bold text-white shrink-0">
                    {club.key}
                  </span>
                  <span className="font-display font-bold text-xs text-white truncate">
                    {club.name}
                  </span>
                </div>
                {locked ? (
                  <Lock className="w-3 h-3 text-rose-400 shrink-0" />
                ) : (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: club.color }}
                  />
                )}
              </div>
              <div className="text-[9px] text-slate-300 truncate mt-0.5 pl-5">
                {locked ? 'CONFISCATED' : `${club.loftDeg}° loft`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
