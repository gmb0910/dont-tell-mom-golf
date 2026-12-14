import { useState, useRef, useEffect, ReactNode } from 'react';
import {
  Play,
  Flame,
  Eye,
  Star,
  Volume2,
  VolumeX,
  Users,
  Trophy,
  UserRound,
  Flag,
  CircleHelp,
  X,
} from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { useSessionStore } from '../../game/useSessionStore';
import { goals } from '../../game/stars';
import { today, bestFor, readChallenge, dailyRoom } from '../../game/smash';
import { HOLES } from '../../game/constants';

function Wordmark() {
  return (
    <h1 className="wordmark" aria-label="Don't Tell Mom Golf">
      <svg viewBox="0 0 460 340" aria-hidden="true" strokeLinejoin="round" fill="#fffcef">
        <defs>
          <linearGradient id="gold" x2="0" y2="1">
            <stop stopColor="#fff374" />
            <stop offset=".52" stopColor="#ffda30" />
            <stop offset="1" stopColor="#ffab12" />
          </linearGradient>
          <g id="letters" textAnchor="middle" letterSpacing="1">
            <text x="228" y="85" fontSize="86" textLength="350" lengthAdjust="spacingAndGlyphs">
              DON’T TELL
            </text>
            <text x="225" y="227" fontSize="189" textLength="385" lengthAdjust="spacingAndGlyphs">
              MOM
            </text>
            <text x="214" y="323" fontSize="126" textLength="285" lengthAdjust="spacingAndGlyphs">
              GOLF
            </text>
          </g>
        </defs>
        <g fill="#ffcf21" stroke="#061c2a" strokeWidth="5">
          <path d="M33 80 0 62l30 2L6 29l42 24zM400 85l16-41 6 24 29-10z" />
          <path d="M46 245l8 24 23 5-21 10-4 25-12-21-23-1 18-16z" />
        </g>
        <use href="#letters" y="8" stroke="#041925" strokeWidth="20" fill="#041925" />
        <use href="#letters" stroke="#041925" strokeWidth="20" />
        <use
          href="#letters"
          y="6"
          fill="#48bdb8"
          stroke="#041925"
          strokeWidth="8"
          paintOrder="stroke"
        />
        <use href="#letters" stroke="#041925" strokeWidth="7" paintOrder="stroke" />
        <text
          x="225"
          y="227"
          textAnchor="middle"
          fontSize="189"
          letterSpacing="1"
          textLength="385"
          lengthAdjust="spacingAndGlyphs"
          fill="url(#gold)"
        >
          MOM
        </text>
        <g stroke="#041925" strokeWidth="6" transform="translate(374 221) rotate(9)">
          <ellipse cy="107" rx="40" ry="9" fill="#041925" />
          <rect x="-5" width="10" height="108" rx="5" />
          <path d="M4 3Q34 -6 70 24L4 47Z" fill="#ff493b" />
        </g>
      </svg>
    </h1>
  );
}

export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onCancel={close}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
    >
      <article>
        <header>
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </article>
    </dialog>
  );
}

export function Rules() {
  return (
    <div className="rules">
      <p>
        Sink the ball in nine household targets. Keep the repair bill low or go for maximum chaos.
      </p>
      <p>
        <b>Line it up</b> Drag the room or use A / D. Press C to face the cup. Hold Tab to scout.
      </p>
      <p>
        <b>Take a swing</b> Pull down on the room and release. Slide back up to cancel. Or hold
        Swing or Space, or drag the power meter. Esc cancels.
      </p>
      <p>
        <b>Go big</b> Switch clubs with 1–4. Bank off a metal tray or smash a stack for a chain
        reaction. Red power launches a rocket.
      </p>
      <p>
        <b>Stick the landing</b> Mint means you’ll hit a ring. Your angle and power decide where you
        land. Roll in gently or drop in from above. Hard shots bounce out.
      </p>
      <p>
        <b>Collect stars</b> Finish at par or better, cause no damage or chain three tricks in one
        swing. Earn each star on a separate visit or all in one go.
      </p>
      <p>
        <b>Stay out of trouble</b> If Mom hears you, sink the shot or hit F to act natural before
        she arrives.
      </p>
    </div>
  );
}

export function TitleOverlay() {
  const phase = useGameStore((s) => s.phase);
  const stars = useGameStore((s) => s.progress.stars);
  const startGame = useGameStore((s) => s.startGame);
  const startHole = useGameStore((s) => s.startHole);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const profile = useSessionStore((s) => s.profile);
  const roomCode = useSessionStore((s) => s.roomCode);
  const setActiveModal = useSessionStore((s) => s.setActiveModal);
  const [invite, setInvite] = useState(() => readChallenge(location.search));
  const [sheet, setSheet] = useState<'rules' | 'holes' | 'daily' | null>(invite ? 'daily' : null);
  const day = invite?.day ?? today();
  const close = () => {
    setSheet(null);
    if (invite) {
      const url = new URL(location.href);
      for (const k of ['shot', 'smash', 'hole']) url.searchParams.delete(k);
      history.replaceState(history.state, '', url);
      setInvite(null);
    }
  };
  function playDaily(watch = false) {
    close();
    useGameStore.getState().startSmash(day, invite ?? undefined, watch ? invite?.shot : undefined);
  }
  if (phase !== 'title') return null;

  return (
    <main className="title-scene">
      <div className="title-tools">
        <button
          className="icon-btn profile"
          onClick={() => setActiveModal('auth')}
          aria-label="Player profile and sign in"
        >
          <UserRound color={profile.ballColor} fill={profile.ballColor} size={20} />
          <span>{profile.displayName}</span>
        </button>
        <button
          className="icon-btn"
          aria-label="Leaderboards"
          title="Leaderboards"
          onClick={() => setActiveModal('leaderboard')}
        >
          <Trophy color="#ffda32" />
        </button>
        <button
          className="icon-btn"
          onClick={toggleMute}
          aria-label="Toggle sound"
          aria-pressed={!muted}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
      </div>
      <div className="title-menu">
        <Wordmark />
        <button className="arcade play" onClick={startGame}>
          <Play fill="currentColor" /> Play solo
        </button>
        {!roomCode && (
          <button className="arcade daily" onClick={() => setSheet('daily')}>
            <Flame fill="currentColor" /> Daily Smash
          </button>
        )}
        <button className="arcade multi" onClick={() => setActiveModal('lobby')}>
          <Users fill="currentColor" />
          {roomCode ? 'Room ' + roomCode : 'Multiplayer'}
        </button>
        <nav>
          <button onClick={() => setSheet('holes')}>
            <Flag /> Hole select
          </button>
          <button onClick={() => setSheet('rules')}>
            <CircleHelp /> How to play
          </button>
        </nav>
      </div>
      {sheet && (
        <Sheet
          title={
            sheet === 'daily' ? 'Daily Smash' : sheet === 'holes' ? 'Hole select' : 'How to play'
          }
          close={close}
        >
          {sheet === 'daily' ? (
            <div className="smash-intro">
              <div className="smash-cover">
                <small>
                  {invite ? 'Friend challenge' : 'Today’s room'} ·{' '}
                  {new Date(day).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    timeZone: 'UTC',
                  })}
                </small>
                <h3>{HOLES[dailyRoom(day)].name}</h3>
                {invite ? (
                  <b>Beat {invite.score.toLocaleString()} points</b>
                ) : (
                  bestFor(day) > 0 && <b>Best · {bestFor(day).toLocaleString()} pts</b>
                )}
              </div>
              <p>
                One swing. Break everything you can. Mom’s out, so take as many tries as you want.
              </p>
              <div className="smash-lines">
                <div>
                  Every $1 of damage <b>+1 pt</b>
                </div>
                <div>
                  Chained tricks <b>+100, +200, +300…</b>
                </div>
                <div>
                  Sink the ball <b>+1,000</b>
                </div>
              </div>
              <button className="arcade" onClick={() => playDaily()}>
                <Play fill="currentColor" />
                {invite ? 'Take challenge' : 'Play daily'}
              </button>
              {invite && (
                <button className="smash-link" onClick={() => playDaily(true)}>
                  <Eye />
                  Watch their shot
                </button>
              )}
            </div>
          ) : sheet === 'rules' ? (
            <Rules />
          ) : (
            <>
              <div className="star-key">
                <b>
                  <Star size={19} fill="currentColor" />
                  {HOLES.reduce(
                    (n, h) => n + (stars[h.number]?.filter(Boolean).length ?? 0),
                    0,
                  )} / {goals.length * HOLES.length}
                </b>
                <span>{goals.join(' · ')}</span>
              </div>
              <div className="hole-list">
                {HOLES.map((h) => (
                  <button
                    key={h.index}
                    className="menu-row"
                    onClick={() => {
                      setSheet(null);
                      startHole(h.index);
                    }}
                  >
                    <b>{String(h.number).padStart(2, '0')}</b>
                    <span>
                      {h.name}
                      <small>{h.cupName}</small>
                    </span>
                    <small>
                      Par {h.par}
                      <span className="course-stars">
                        {goals.map((goal, i) => {
                          const earned = stars[h.number]?.[i];
                          return (
                            <Star
                              key={goal}
                              aria-label={goal + (earned ? ' achieved' : ' incomplete')}
                              fill={earned ? 'currentColor' : 'none'}
                              opacity={earned ? 1 : 0.55}
                            />
                          );
                        })}
                      </span>
                    </small>
                  </button>
                ))}
                <p className="course-note">Start at hole 1 to rank. Later starts are practice.</p>
              </div>
            </>
          )}
        </Sheet>
      )}
    </main>
  );
}
