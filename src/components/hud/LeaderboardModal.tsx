import React, { useState } from 'react';
import { X, Trophy, Flame, Receipt, RefreshCw, Cloud, HardDrive } from 'lucide-react';
import { useSessionStore } from '../../game/useSessionStore';
import { LeaderboardEntry } from '../../services/leaderboardService';

const RANK_COLORS: Record<'S' | 'A' | 'B' | 'F', string> = {
  S: 'bg-emerald-500 text-slate-950',
  A: 'bg-sky-500 text-white',
  B: 'bg-amber-500 text-slate-950',
  F: 'bg-rose-600 text-white',
};

export const LeaderboardModal: React.FC = () => {
  const activeModal = useSessionStore((s) => s.activeModal);
  const setActiveModal = useSessionStore((s) => s.setActiveModal);
  const bestGolfers = useSessionStore((s) => s.bestGolfers);
  const mostChaos = useSessionStore((s) => s.mostChaos);
  const myReceipts = useSessionStore((s) => s.myReceipts);
  const leaderboardSource = useSessionStore((s) => s.leaderboardSource);
  const leaderboardLoading = useSessionStore((s) => s.leaderboardLoading);
  const loadLeaderboards = useSessionStore((s) => s.loadLeaderboards);

  const [tab, setTab] = useState<'best' | 'chaos' | 'mine'>('best');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (activeModal !== 'leaderboard') return null;

  const rows: LeaderboardEntry[] =
    tab === 'best' ? bestGolfers : tab === 'chaos' ? mostChaos : myReceipts;

  return (
    <div role="dialog" aria-modal="true" className="utility fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950/70 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white leading-tight">
                House Leaderboards &amp; Saved Receipts
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                {leaderboardSource === 'cloud' ? (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                    Global rankings
                  </>
                ) : (
                  <>
                    <HardDrive className="w-3.5 h-3.5 text-sky-400" />
                    Nine-hole rankings on this device
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => loadLeaderboards()}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 transition cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${leaderboardLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              aria-label="Close" onClick={() => setActiveModal('none')}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4 flex gap-2">
          <button
            onClick={() => setTab('best')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
              tab === 'best'
                ? 'bg-emerald-400 text-slate-950 shadow'
                : 'bg-slate-950/60 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            Best Golfers
          </button>
          <button
            onClick={() => setTab('chaos')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
              tab === 'chaos'
                ? 'bg-rose-500 text-white shadow'
                : 'bg-slate-950/60 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Most Chaos ($)
          </button>
          <button
            onClick={() => setTab('mine')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
              tab === 'mine'
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'bg-slate-950/60 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            My Receipts ({myReceipts.length})
          </button>
        </div>

        {/* Rows */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-2">
          {rows.length === 0 ? (
            <div className="text-center py-10 text-sm text-slate-400">
              No completed nine-hole rounds recorded here yet. Finish a round to print your first receipt!
            </div>
          ) : (
            rows.map((row, idx) => {
              const diff = row.totalStrokes - row.totalPar;
              const diffStr = diff === 0 ? 'E' : diff > 0 ? `+${diff}` : `${diff}`;
              const expanded = expandedId === row.id;

              return (
                <div
                  key={row.id}
                  className="rounded-2xl bg-slate-950/60 border border-white/10 overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedId(expanded ? null : row.id)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-center font-mono text-xs font-bold text-slate-400">
                        #{idx + 1}
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                        style={{ backgroundColor: row.ballColor }}
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-white truncate flex items-center gap-2">
                          <span>{row.playerName}</span>
                          {row.mode === 'multiplayer' && (
                            <span className="px-1.5 py-0.5 rounded bg-violet-500/25 text-violet-200 text-[10px] font-mono">
                              {row.roomCode || 'MP'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {new Date(row.createdAt).toLocaleDateString()} · {row.holeScores.length} holes
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="font-display font-bold text-sm text-white">
                          {row.totalStrokes}{' '}
                          <span className="text-xs text-slate-400">({diffStr})</span>
                        </div>
                        <div
                          className={`font-mono text-xs font-extrabold ${
                            row.totalDamages > 0 ? 'text-rose-400' : 'text-emerald-300'
                          }`}
                        >
                          ${row.totalDamages.toLocaleString()}
                        </div>
                      </div>
                      <span
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center font-display font-bold text-sm ${
                          RANK_COLORS[row.rankGrade]
                        }`}
                      >
                        {row.rankGrade}
                      </span>
                    </div>
                  </button>

                  {expanded && (
                    <div className="px-5 py-3 bg-black/35 border-t border-white/10 font-receipt text-[11px] space-y-2">
                      <div className="flex flex-wrap gap-3 text-slate-300">
                        {row.holeScores.map((h) => (
                          <span key={h.holeNumber} className="px-2 py-0.5 rounded bg-white/5">
                            H{h.holeNumber}: {h.strokes} (Par {h.par})
                          </span>
                        ))}
                      </div>
                      {row.damagesLog.length === 0 ? (
                        <div className="text-emerald-300">Nothing broken! Angelic performance.</div>
                      ) : (
                        <div className="space-y-0.5">
                          {row.damagesLog.map((d) => (
                            <div key={d.id} className="flex justify-between text-rose-300">
                              <span>{d.itemName}</span>
                              <span>-${d.cost.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
