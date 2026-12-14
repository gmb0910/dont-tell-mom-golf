import { useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Ear,
  Flag,
  Map as MapIcon,
  Home,
  Pause,
  Crosshair,
  CircleHelp,
  Users,
  Play,
  Undo2,
} from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { useSessionStore } from '../../game/useSessionStore';
import { aimAtCurrentCup } from '../../game/useControls';
import { HOLES } from '../../game/constants';
import { Rules, Sheet } from './TitleOverlay';

export function GameHUD() {
  const {
    phase,
    holeIndex,
    strokes,
    ballPosition,
    damages,
    noise,
    momSubtitle,
    popups,
    killCam,
    impactFlash,
    topDownPeek,
    setTopDownPeek,
    muted,
    toggleMute,
    requestResetBall,
    restartRound,
    paused,
    ready,
    tricks,
    ballMoving,
    panicActive,
  } = useGameStore();
  const { inMultiplayer, roomCode, remotePlayers, sendEmote, setActiveModal, leaveRoom } =
    useSessionStore();
  const [help, setHelp] = useState(false);
  if (phase !== 'playing') return null;
  const hole = HOLES[holeIndex];
  const notices = new Map<string, { id: string; color: string; count: number }>();
  for (const p of popups) {
    const count = (notices.get(p.text)?.count ?? 0) + 1;
    notices.delete(p.text);
    notices.set(p.text, { id: p.id, color: p.color, count });
  }
  const smashes = tricks.filter((t) => t === 'Smash').length;
  const bill = damages.reduce((sum, d) => sum + d.cost, 0);
  const distance = Math.hypot(...hole.cupPosition.map((c, i) => c - ballPosition[i]));
  const resume = () => {
    setHelp(false);
    useGameStore.setState({ paused: false });
  };
  if (!ready)
    return (
      <div className="loading">
        <Flag /> Setting up {hole.name}…
      </div>
    );
  return (
    <>
      {impactFlash !== 'none' && <div className="fixed inset-0 pointer-events-none bg-white/20" />}
      <div className="score hud-box">
        <strong>
          <Flag fill="currentColor" size={18} /> {hole.number}
        </strong>
        <div>
          <h2>{hole.name}</h2>
          <span>
            Par {hole.par} · {(distance * 3.28084).toFixed(1)} ft
          </span>
        </div>
        <div className="strokes">
          <span>Strokes</span>
          <span>{strokes}</span>
        </div>
      </div>
      {strokes === 0 && !ballMoving && !topDownPeek && (
        <div className="target-tip">
          <Flag size={14} fill="currentColor" /> {hole.cupName}
          <small>
            {[
              'Clear the fort or bank off the tray',
              'Go easy on the final putt',
              'Land on the kitchen island',
            ][holeIndex] ?? hole.subtitle}
          </small>
        </div>
      )}
      <div className="status">
        <div className="hud-box radar">
          <div>
            <Ear size={16} /> Mom <b>{Math.round(noise)}%</b>
          </div>
          <div className="noise">
            <i
              style={{
                width: noise + '%',
                background:
                  noise >= 70 ? 'var(--red)' : noise >= 35 ? 'var(--gold)' : 'var(--mint)',
              }}
            />
          </div>
        </div>
        <button
          className="icon-btn"
          aria-label="Game menu"
          onClick={() => useGameStore.setState({ paused: true })}
        >
          <Pause fill="currentColor" />
        </button>
        <div className="bill">
          Damage <b>${bill.toLocaleString()}</b>
        </div>
      </div>
      <div className="scout">
        <button
          className="icon-btn"
          title="Scout room (Tab)"
          aria-label="Scout room"
          aria-pressed={topDownPeek}
          disabled={ballMoving}
          onClick={() => setTopDownPeek(!topDownPeek)}
        >
          <MapIcon />
        </button>
        <button
          className="icon-btn"
          title="Aim at cup (C)"
          aria-label="Aim at cup"
          disabled={ballMoving}
          onClick={aimAtCurrentCup}
        >
          <Crosshair />
        </button>
      </div>
      {inMultiplayer && (
        <div className="crew hud-box">
          <button onClick={() => setActiveModal('lobby')}>
            <Users size={16} /> {roomCode}
          </button>
          {Object.values(remotePlayers).map((p) => (
            <div key={p.playerId}>
              {p.displayName} · H{p.holeIndex + 1} · {p.strokes}
            </div>
          ))}
          {['SHHH!', 'WATCH TV!'].map((em) => (
            <button key={em} onClick={() => sendEmote(em)}>
              {em}
            </button>
          ))}
        </div>
      )}
      {!panicActive && (
        <div className="events" aria-live="polite">
          {killCam.active && <strong>Slow mo · {killCam.targetName}</strong>}
          {ballMoving && tricks.length > 0 && (
            <strong key={tricks.length}>
              {tricks.length}×{' '}
              {smashes >= 2 && tricks.at(-1) === 'Smash' ? 'Chain reaction' : tricks.at(-1)}!
            </strong>
          )}
          {momSubtitle && <p>{momSubtitle}</p>}
          {[...notices].slice(-2).map(([text, p]) => (
            <p key={p.id} className={p.color}>
              {p.count > 1 ? p.count + ' × ' : ''}
              {text}
            </p>
          ))}
        </div>
      )}
      {paused && (
        <Sheet title={help ? 'How to play' : inMultiplayer ? 'Game menu' : 'Paused'} close={resume}>
          {help ? (
            <Rules />
          ) : (
            <>
              <button className="menu-row" onClick={resume}>
                <Play /> Resume
              </button>
              <button className="menu-row" onClick={() => setHelp(true)}>
                <CircleHelp /> How to play
              </button>
              <button className="menu-row" onClick={toggleMute}>
                {muted ? <VolumeX /> : <Volume2 />} Sound {muted ? 'off' : 'on'}
              </button>
              <button
                className="menu-row"
                onClick={() => {
                  requestResetBall(false, 'Back to previous lie');
                  resume();
                }}
              >
                <Undo2 /> Reset ball
              </button>
              <button className="menu-row" onClick={restartRound}>
                <RotateCcw /> Restart round
              </button>
              <button
                className="menu-row"
                onClick={() => {
                  leaveRoom();
                  useGameStore.setState({ phase: 'title', paused: false, ready: false });
                }}
              >
                <Home /> Main menu
              </button>
            </>
          )}
        </Sheet>
      )}
    </>
  );
}
