import React, { useMemo, useRef } from 'react';
import { Skull, AlertTriangle, Lock, ChevronLeft, ChevronRight, Crosshair, X, Target } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { CLUBS, CLUB_ORDER, HOLES, SWING_ZONES } from '../../game/constants';
import { computeShotVelocity, predictHighValueImpact } from '../../game/ballistic';
import {
  aimAtCurrentCup,
  cancelSwingCharge,
  releaseUiSwingCharge,
  setManualBarPower,
  setUiAimDirection,
  startUiSwingCharge,
} from '../../game/useControls';

export const SwingAndClubBar: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingTrackRef = useRef(false);

  const phase = useGameStore((s) => s.phase);
  const holeIndex = useGameStore((s) => s.holeIndex);
  const selectedClub = useGameStore((s) => s.selectedClub);
  const driverConfiscated = useGameStore((s) => s.driverConfiscated);
  const selectClub = useGameStore((s) => s.selectClub);
  const isCharging = useGameStore((s) => s.isCharging);
  const swingPower = useGameStore((s) => s.swingPower);
  const ballMoving = useGameStore((s) => s.ballMoving);
  const ballPosition = useGameStore((s) => s.ballPosition);
  const aimYaw = useGameStore((s) => s.aimYaw);
  const targets = useGameStore((s) => s.targets);
  const panicActive = useGameStore((s) => s.panicActive);

  const dangerTarget = useMemo(() => {
    if (phase !== 'playing' || ballMoving) return null;
    const targetList = Object.values(targets);
    if (targetList.length === 0) return null;
    const probeCharge = isCharging ? Math.max(0.18, swingPower) : 0.78;
    const shot = computeShotVelocity(selectedClub, probeCharge, aimYaw, true);
    const pred = predictHighValueImpact(
      ballPosition,
      shot.velocity,
      targetList,
      HOLES[holeIndex].ceilingHeight
    );
    return pred?.target ?? null;
  }, [phase, ballMoving, targets, isCharging, swingPower, selectedClub, aimYaw, ballPosition, holeIndex]);

  if (phase !== 'playing') return null;

  const inSkull = swingPower > SWING_ZONES.sweetEnd;
  const inSweet = swingPower >= SWING_ZONES.chunkEnd && swingPower <= SWING_ZONES.sweetEnd;

  // Readable displayed power percentage (20%..100% inside Green, 140% in Skull!)
  const displayedPct = inSkull
    ? 140
    : inSweet
    ? Math.round(
        20 + ((swingPower - SWING_ZONES.chunkEnd) / (SWING_ZONES.sweetEnd - SWING_ZONES.chunkEnd)) * 80
      )
    : Math.round((swingPower / SWING_ZONES.chunkEnd) * 18);

  const computeBarFraction = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return 0.5;
    const rect = el.getBoundingClientRect();
    return Math.max(0.02, Math.min(1, (clientX - rect.left) / rect.width));
  };

  return (
    <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 w-[94%] max-w-lg pointer-events-none">
      {/* Real-Time Breakable Danger Lock-On Warning (Pure Comedy!) */}
      {dangerTarget && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-slate-950 text-[11px] font-extrabold tracking-wide uppercase shadow-lg border border-amber-200">
          <Target className="w-3.5 h-3.5" />
          IN LINE OF FIRE: {dangerTarget.name} (${dangerTarget.cost.toLocaleString()})!
        </div>
      )}

      {/* Driver Flashing LOW CEILING WARNING */}
      {selectedClub === 'driver' && !driverConfiscated && (
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-600 text-white text-[11px] font-extrabold tracking-widest uppercase shadow-lg shadow-rose-600/50 border border-rose-300 animate-pulse">
          <AlertTriangle className="w-3.5 h-3.5" />
          LOW CEILING WARNING — BACKSWING HAZARD!
        </div>
      )}

      {/* Ergonomic Hold-and-Snap OR Direct-Drag Swing Power Bar */}
      <div className="w-full bg-slate-950/92 border border-white/15 rounded-2xl px-3.5 py-2 shadow-2xl pointer-events-auto">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider mb-1">
          <span className="text-amber-300">Chunk</span>
          <span className="text-emerald-300 flex items-center gap-1.5">
            Green Sweet Spot
            {isCharging && (
              <span
                className={`px-1.5 py-0.2 rounded font-mono text-[10px] ${
                  inSkull
                    ? 'bg-rose-500 text-white'
                    : inSweet
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-amber-400 text-slate-950'
                }`}
              >
                {inSkull ? '140% SKULL!' : `${displayedPct}%`}
              </span>
            )}
          </span>
          <span className="inline-flex items-center gap-1 text-rose-400 font-extrabold">
            <Skull className="w-3 h-3" />
            SKULL (140%)
          </span>
        </div>

        {/* Interactive Zone Track (supports BOTH Hold-and-Snap AND direct Click-Drag power!) */}
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            if (ballMoving) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            draggingTrackRef.current = true;
            startUiSwingCharge(computeBarFraction(e.clientX));
          }}
          onPointerMove={(e) => {
            if (!draggingTrackRef.current) return;
            e.preventDefault();
            setManualBarPower(computeBarFraction(e.clientX));
          }}
          onPointerUp={(e) => {
            if (!draggingTrackRef.current) return;
            e.preventDefault();
            draggingTrackRef.current = false;
            releaseUiSwingCharge();
          }}
          onPointerCancel={() => {
            draggingTrackRef.current = false;
            cancelSwingCharge();
          }}
          title="Click & drag directly on bar for exact power, or hold Space / Left-Click anywhere"
          className="relative h-5 w-full rounded-full overflow-hidden bg-slate-900 border border-white/25 flex cursor-ew-resize touch-none"
        >
          {/* Chunk Zone (0..16%) */}
          <div
            className="h-full bg-amber-500/35 border-r border-white/30"
            style={{ width: `${SWING_ZONES.chunkEnd * 100}%` }}
          />
          {/* Wide Linear Green Sweet Spot (16..80%) with 25/50/75% tick marks */}
          <div
            className="relative h-full bg-emerald-500/45 border-r border-white/35"
            style={{ width: `${(SWING_ZONES.sweetEnd - SWING_ZONES.chunkEnd) * 100}%` }}
          >
            <div className="absolute top-0 bottom-0 left-[25%] w-px bg-white/20" />
            <div className="absolute top-0 bottom-0 left-[50%] w-px bg-white/30" />
            <div className="absolute top-0 bottom-0 left-[75%] w-px bg-white/20" />
          </div>
          {/* Red Skull Zone (80..100%) */}
          <div
            className={`h-full flex-1 ${
              inSkull && isCharging ? 'bg-rose-500 animate-pulse' : 'bg-rose-600/50'
            }`}
          />

          {/* Live Fill */}
          <div
            className={`absolute top-0 bottom-0 left-0 pointer-events-none transition-none ${
              inSkull
                ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-rose-500'
                : inSweet
                ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                : 'bg-amber-400'
            }`}
            style={{ width: `${Math.min(100, swingPower * 100)}%`, opacity: isCharging ? 0.92 : 0.2 }}
          />

          {/* Crisp White Indicator Needle */}
          {isCharging && (
            <div
              className="absolute top-0 bottom-0 w-1.5 bg-white shadow-[0_0_12px_#ffffff] pointer-events-none"
              style={{ left: `calc(${Math.min(100, swingPower * 100)}% - 3px)` }}
            />
          )}
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-slate-300">
          <div className="truncate">
            {ballMoving ? (
              <span className="text-sky-300 font-semibold">Ball in motion...</span>
            ) : isCharging ? (
              <span className="flex items-center gap-1.5">
                {inSkull ? (
                  <span className="text-rose-400 font-extrabold animate-pulse">
                    SKULL! Keep holding to bounce back or release!
                  </span>
                ) : inSweet ? (
                  <span className="text-emerald-300 font-bold">
                    Release for {displayedPct}% shot · Esc/R-Click cancels
                  </span>
                ) : (
                  <span className="text-amber-300 font-semibold">Hold into Green · Esc cancels</span>
                )}
              </span>
            ) : (
              <span>
                <strong className="text-white">Drag Screen / A·D</strong> Aim ·{' '}
                <strong className="text-white">Drag Bar / Space</strong> Shoot
                {!panicActive && (
                  <>
                    {' '}
                    · <strong className="text-white">Tab</strong> Peek
                  </>
                )}
              </span>
            )}
          </div>

          {/* Continuous Hold Aim Paddles + Face Cup + Hold Swing / Cancel */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={ballMoving || isCharging}
              onClick={aimAtCurrentCup}
              title="Aim Straight at Cup [C]"
              className="p-1 rounded-md bg-sky-500/20 hover:bg-sky-500/35 disabled:opacity-40 text-sky-300 border border-sky-400/30 transition cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={ballMoving || isCharging}
              onPointerDown={(e) => {
                e.preventDefault();
                setUiAimDirection(1);
              }}
              onPointerUp={() => setUiAimDirection(0)}
              onPointerLeave={() => setUiAimDirection(0)}
              onPointerCancel={() => setUiAimDirection(0)}
              aria-label="Hold to Aim Left"
              className="p-1 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white transition touch-none cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {isCharging ? (
              <button
                type="button"
                onClick={cancelSwingCharge}
                title="Cancel Shot [Esc]"
                className="px-2 py-0.5 rounded-md bg-slate-700 hover:bg-slate-600 text-white font-bold text-[10px] inline-flex items-center gap-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
                CANCEL
              </button>
            ) : (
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
                className="px-2.5 py-0.5 rounded-md font-display font-bold text-[11px] tracking-wide transition touch-none cursor-pointer disabled:opacity-40 bg-emerald-500/90 hover:bg-emerald-400 text-slate-950"
              >
                SWING
              </button>
            )}
            <button
              type="button"
              disabled={ballMoving || isCharging}
              onPointerDown={(e) => {
                e.preventDefault();
                setUiAimDirection(-1);
              }}
              onPointerUp={() => setUiAimDirection(0)}
              onPointerLeave={() => setUiAimDirection(0)}
              onPointerCancel={() => setUiAimDirection(0)}
              aria-label="Hold to Aim Right"
              className="p-1 rounded-md bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white transition touch-none cursor-pointer"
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
