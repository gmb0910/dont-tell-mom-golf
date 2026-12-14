import React, { useEffect, useMemo, useState } from 'react';
import { goals } from '../../game/stars';
import { Star, ArrowRight, RotateCcw, Award, Sparkles, Trophy, CheckCircle2 } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { useSessionStore } from '../../game/useSessionStore';
import { computeRank, getGolfScoreTerm, HOLES } from '../../game/constants';
import { soundEngine } from '../../audio/soundEngine';

interface ReceiptLine {
  id: string;
  left: string;
  right: string;
  emphasis?: 'bold' | 'danger' | 'good' | 'divider';
}

export const MomInvoiceModal: React.FC = () => {
  const progress = useGameStore((s) => s.progress);
  const phase = useGameStore((s) => s.phase);
  const bestCombo = useGameStore((s) => (s.phase === 'round_complete' ? s.bestCombo : s.holeCombo));
  const holeIndex = useGameStore((s) => s.holeIndex);
  const holeRecords = useGameStore((s) => s.holeRecords);
  const damages = useGameStore((s) => s.damages);
  const heroPlayBanner = useGameStore((s) => s.heroPlayBanner);
  const nextHole = useGameStore((s) => s.nextHole);
  const restartRound = useGameStore((s) => s.restartRound);

  const profile = useSessionStore((s) => s.profile);
  const inMultiplayer = useSessionStore((s) => s.inMultiplayer);
  const roomCode = useSessionStore((s) => s.roomCode);
  const isHost = useSessionStore((s) => s.isHost);
  const remotePlayers = useSessionStore((s) => s.remotePlayers);
  const lastSavedStatus = useSessionStore((s) => s.lastSavedStatus);
  const broadcastNextHole = useSessionStore((s) => s.broadcastNextHole);
  const setActiveModal = useSessionStore((s) => s.setActiveModal);

  const isVisible = phase === 'hole_complete' || phase === 'round_complete';
  const isRoundComplete = phase === 'round_complete';

  const practice = isRoundComplete && holeRecords.length !== HOLES.length;
  const currentHole = HOLES[holeIndex];
  const latestRecord = holeRecords[holeRecords.length - 1];

  const relevantDamages = useMemo(() => {
    if (isRoundComplete) return damages;
    return damages.filter((d) => d.holeIndex === holeIndex);
  }, [damages, holeIndex, isRoundComplete]);

  const totalStrokes = useMemo(() => {
    if (isRoundComplete) return holeRecords.reduce((acc, r) => acc + r.strokes, 0);
    return latestRecord?.strokes ?? 0;
  }, [holeRecords, isRoundComplete, latestRecord]);

  const totalPar = useMemo(() => {
    if (isRoundComplete) return holeRecords.reduce((acc, h) => acc + h.par, 0);
    return currentHole.par;
  }, [isRoundComplete, currentHole, holeRecords]);

  const totalDamagesCost = useMemo(
    () => relevantDamages.reduce((acc, d) => acc + d.cost, 0),
    [relevantDamages],
  );

  const rank = useMemo(
    () => computeRank(totalStrokes, totalPar, totalDamagesCost),
    [totalStrokes, totalPar, totalDamagesCost],
  );

  const lines = useMemo<ReceiptLine[]>(() => {
    const out: ReceiptLine[] = [];
    if (bestCombo)
      out.push({
        id: 'tricks',
        left: 'BEST TRICK COMBO',
        right: bestCombo + 'x',
        emphasis: 'good',
      });

    if (isRoundComplete) {
      holeRecords.forEach((r) => {
        const diff = r.strokes - r.par;
        const diffStr = diff === 0 ? 'E' : diff > 0 ? `+${diff}` : `${diff}`;
        out.push({
          id: `hole-${r.holeNumber}`,
          left: `H${r.holeNumber} ${r.holeName}`,
          right: `${r.strokes} (Par ${r.par} · ${diffStr})`,
        });
      });
    } else if (latestRecord) {
      const diff = latestRecord.strokes - latestRecord.par;
      const diffStr = diff === 0 ? 'EVEN PAR' : diff > 0 ? `+${diff}` : `${diff}`;
      out.push({
        id: 'hole-score',
        left: `HOLE ${latestRecord.holeNumber}: ${latestRecord.holeName.toUpperCase()}`,
        right: `${latestRecord.strokes} / PAR ${latestRecord.par} (${diffStr})`,
        emphasis: diff <= 0 ? 'good' : 'bold',
      });
    }

    out.push({
      id: 'div-1',
      left: '--------------------------------',
      right: '',
      emphasis: 'divider',
    });
    out.push({
      id: 'dmg-hdr',
      left: 'ITEMIZED HOUSEHOLD DAMAGES',
      right: 'COST',
      emphasis: 'bold',
    });

    if (relevantDamages.length === 0) {
      out.push({
        id: 'no-dmg',
        left: 'Nothing broken! (Miracle)',
        right: '$0.00',
        emphasis: 'good',
      });
    } else {
      relevantDamages.forEach((d) => {
        out.push({
          id: d.id,
          left: d.itemName,
          right: `$${d.cost.toLocaleString()}.00`,
          emphasis: 'danger',
        });
      });
    }

    out.push({
      id: 'div-2',
      left: '================================',
      right: '',
      emphasis: 'divider',
    });
    out.push({
      id: 'total-golf',
      left: isRoundComplete ? 'ROUND SCORE' : 'HOLE SCORE',
      right: `${totalStrokes} (Par ${totalPar})`,
      emphasis: 'bold',
    });
    out.push({
      id: 'total-bill',
      left: 'TOTAL REPAIR BILL',
      right: `$${totalDamagesCost.toLocaleString()}.00`,
      emphasis: totalDamagesCost > 0 ? 'danger' : 'good',
    });

    return out;
  }, [
    bestCombo,
    isRoundComplete,
    holeRecords,
    latestRecord,
    relevantDamages,
    totalStrokes,
    totalPar,
    totalDamagesCost,
  ]);

  // Thermal printer line-by-line reveal animation
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setVisibleCount(0);
      return;
    }
    let current = Math.min(3, lines.length);
    setVisibleCount(current);
    const timer = window.setInterval(() => {
      current += 1;
      setVisibleCount(current);
      if (current <= lines.length) {
        soundEngine.playReceiptPrinterTick();
      }
      if (current >= lines.length + 1) {
        window.clearInterval(timer);
      }
    }, 70);

    return () => window.clearInterval(timer);
  }, [isVisible, lines.length, phase, holeIndex]);

  if (!isVisible) return null;

  const donePrinting = visibleCount >= lines.length;
  const scoreTerm =
    !isRoundComplete && latestRecord
      ? getGolfScoreTerm(latestRecord.strokes, latestRecord.par)
      : null;

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md my-auto">
        {/* Crisp Thermal Paper Receipt */}
        <div className="receipt-paper text-slate-900 font-receipt px-6 py-7 shadow-[0_24px_70px_rgba(0,0,0,0.75)] rounded-sm">
          <div className="invoice-scroll">
            {/* Receipt Header */}
            <div className="text-center border-b-2 border-dashed border-slate-400 pb-3.5">
              <div className="text-[11px] font-bold tracking-[0.25em] text-slate-500 uppercase">
                Household Repair &amp; Discipline Dept.
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 mt-0.5">
                MOM&apos;S INVOICE
              </h2>
              <div className="text-[11px] text-slate-600 mt-0.5">
                {isRoundComplete
                  ? practice
                    ? 'PRACTICE · UNRANKED'
                    : 'FINAL ROUND SUMMARY'
                  : `HOLE ${currentHole.number} OF ${HOLES.length} · ${currentHole.cupName.toUpperCase()}`}
              </div>

              {scoreTerm && (
                <div
                  className={`mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded border text-xs font-extrabold tracking-wider ${
                    scoreTerm.color === 'green'
                      ? 'bg-emerald-100 border-emerald-600 text-emerald-900'
                      : scoreTerm.color === 'amber'
                        ? 'bg-amber-100 border-amber-600 text-amber-900'
                        : 'bg-rose-100 border-rose-600 text-rose-900'
                  }`}
                >
                  {scoreTerm.label}
                </div>
              )}

              {heroPlayBanner && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-100 border border-emerald-500 text-emerald-800 text-[11px] font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  HERO PLAY! SUNK BEFORE MOM OPENED THE DOOR!
                </div>
              )}
            </div>

            {isRoundComplete && (
              <div className="text-center mt-2 text-xs font-bold uppercase">
                Hole {currentHole.number} goals
              </div>
            )}
            <div className="invoice-stars" aria-label={currentHole.name + ' goals'}>
              {goals.map((goal, i) => (
                <span key={goal} className={progress.earned[i] ? 'earned' : ''}>
                  <Star
                    size={21}
                    aria-label={progress.earned[i] ? 'Earned' : 'Missed'}
                    fill={progress.earned[i] ? '#ffc526' : 'none'}
                  />
                  {goal}
                  {progress.newlyEarned[i] && <b>New!</b>}
                </span>
              ))}
            </div>
            {/* Printed Line Items */}
            <div className="py-4 space-y-1.5 text-xs min-h-[150px]">
              {lines.slice(0, visibleCount).map((line) => {
                if (line.emphasis === 'divider') {
                  return (
                    <div
                      key={line.id}
                      className="receipt-line text-slate-400 text-center overflow-hidden whitespace-nowrap select-none"
                    >
                      {line.left}
                    </div>
                  );
                }
                const rightCls =
                  line.emphasis === 'danger'
                    ? 'text-rose-700 font-bold'
                    : line.emphasis === 'good'
                      ? 'text-emerald-700 font-bold'
                      : line.emphasis === 'bold'
                        ? 'text-slate-950 font-extrabold'
                        : 'text-slate-800';
                return (
                  <div
                    key={line.id}
                    className="receipt-line flex items-baseline justify-between gap-2"
                  >
                    <span
                      className={
                        line.emphasis === 'bold'
                          ? 'font-extrabold text-slate-950'
                          : 'text-slate-700 truncate'
                      }
                    >
                      {line.left}
                    </span>
                    <span className={`shrink-0 ${rightCls}`}>{line.right}</span>
                  </div>
                );
              })}
            </div>

            {/* Final Rank Stamp Badge */}
            {donePrinting && (
              <div className="receipt-line mt-2 pt-3 border-t-2 border-dashed border-slate-400 text-center">
                <div
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white font-display font-bold text-lg shadow-md -rotate-1"
                  style={{ backgroundColor: rank.badgeColor }}
                >
                  <Award className="w-5 h-5" />
                  {rank.title}
                </div>
                <p className="text-[11px] text-slate-600 mt-2 font-sans font-medium">
                  {rank.subtitle}
                </p>

                {/* Group Standings inside Receipt when in Multiplayer */}
                {inMultiplayer && Object.keys(remotePlayers).length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-dashed border-slate-400 text-left text-[11px] space-y-1">
                    <div className="font-bold text-slate-600 uppercase text-center">
                      HOUSE PARTY ({roomCode})
                    </div>
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{profile.displayName} (You)</span>
                      <span>{totalStrokes} strokes</span>
                    </div>
                    {Object.values(remotePlayers).map((p) => (
                      <div key={p.playerId} className="flex justify-between text-slate-700">
                        <span>{p.displayName}</span>
                        <span>
                          {p.totalStrokes} strokes · H{p.holeIndex + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Cloud / Local Save Confirmation on Round Complete */}
                {isRoundComplete &&
                  (lastSavedStatus === 'cloud' || lastSavedStatus === 'local') && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900/10 text-slate-700 text-[10px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      {lastSavedStatus === 'cloud'
                        ? 'SAVED TO GLOBAL LEADERBOARD'
                        : 'SAVED TO MY RECEIPTS & LOCAL LEADERBOARD'}
                    </div>
                  )}

                {/* Barcode decoration */}
                <div className="mt-3 flex items-center justify-center gap-[2px] opacity-60">
                  {[3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 1, 3, 2, 4, 1, 2, 1, 3, 2, 1, 2, 3].map(
                    (w, i) => (
                      <div key={i} className="bg-slate-900 h-6" style={{ width: `${w}px` }} />
                    ),
                  )}
                </div>
                <div className="text-[10px] text-slate-400 mt-1 tracking-widest">
                  NO REFUNDS · CHORES DUE IMMEDIATELY
                </div>
              </div>
            )}
          </div>
          {/* Action Buttons */}
          <div className="receipt-actions mt-5 flex items-center justify-center gap-2.5 font-sans">
            {!isRoundComplete && (
              <button
                onClick={() => {
                  const nextIdx = holeIndex + 1;
                  nextHole();
                  if (inMultiplayer && isHost) {
                    broadcastNextHole(nextIdx);
                  }
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-display font-bold text-base shadow-lg transition cursor-pointer"
              >
                NEXT HOLE ({holeIndex + 2}/{HOLES.length})
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
            {isRoundComplete && (
              <button
                onClick={() => setActiveModal('leaderboard')}
                className="px-4 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm shadow transition cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                RANKS
              </button>
            )}
            <button
              onClick={restartRound}
              className={`${
                isRoundComplete
                  ? 'flex-1 bg-slate-900 hover:bg-slate-800 text-white'
                  : 'px-4 bg-slate-200 hover:bg-slate-300 text-slate-900'
              } inline-flex items-center justify-center gap-2 py-3 rounded-xl font-display font-bold text-base shadow transition cursor-pointer`}
            >
              <RotateCcw className="w-4 h-4" />
              {isRoundComplete ? 'PLAY AGAIN' : 'RESTART ROUND'}
            </button>
          </div>
          <button
            className="mt-4 mx-auto block text-sm font-bold underline"
            onClick={() => {
              useSessionStore.getState().leaveRoom();
              useGameStore.setState({ phase: 'title', ready: false, paused: false });
            }}
          >
            Main menu
          </button>
        </div>
      </div>
    </div>
  );
};
