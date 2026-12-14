import { useEffect, useState } from 'react';
import { Download, Home, Share2, RotateCcw, Film, Play } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { CLUBS, HOLES } from '../../game/constants';
import { challengeLink } from '../../game/smash';
import { savePoster } from './poster';

export function SmashResult() {
  const smash = useGameStore((s) => s.smash);
  const phase = useGameStore((s) => s.phase);
  const ready = useGameStore((s) => s.ready && !s.paused && !s.strokes);
  const lastShot = useGameStore((s) => s.lastShot);
  const tricks = useGameStore((s) => s.tricks);
  const index = useGameStore((s) => s.holeIndex);
  const start = useGameStore((s) => s.startSmash);
  const [notice, setNotice] = useState('');
  const [copy, setCopy] = useState('');
  useEffect(() => {
    setNotice('');
    setCopy('');
    if (phase !== 'playing' || !ready || !smash?.replay) return;
    const id = window.setTimeout(() => useGameStore.getState().playReplay(), 700);
    return () => window.clearTimeout(id);
  }, [phase, ready, smash?.replay]);

  if (phase !== 'smash_complete' || !smash?.result || !lastShot) return null;
  const { opponent, day, replay, newBest, best, result } = smash;
  const { points, bill, count, combo, bonus } = result;
  const room = HOLES[index].name;
  const difference = points - (opponent?.score ?? 0);
  let headline = 'Damage report';
  let subline = 'Personal best · ' + best.toLocaleString() + ' pts';
  if (replay) {
    headline = 'Shot replay';
    subline = 'Take a swing to set your own score.';
  } else if (opponent) {
    headline = difference > 0 ? 'You beat them!' : difference === 0 ? 'Dead heat!' : 'Rematch?';
    subline =
      difference === 0
        ? 'One more trick takes the lead.'
        : Math.abs(difference).toLocaleString() +
          (difference > 0 ? ' ahead' : ' behind') +
          ' · Target ' +
          opponent.score.toLocaleString();
  } else if (points === 0) {
    headline = 'Too quiet!';
    subline = 'Try a low rocket into a breakable stack.';
  } else if (newBest) {
    headline = 'New best!';
    const names = [...new Set(tricks)].map((name) => {
      const n = tricks.filter((t) => t === name).length;
      return (n > 1 ? n + '× ' : '') + name;
    });
    subline = bonus ? 'Hole in one!' : names.slice(0, 3).join(' · ') || 'Mom’s going to notice.';
  } else if (bonus) headline = 'Hole in one!';
  else if (count >= 4) headline = 'Total mayhem!';
  const url = challengeLink({ day, score: points, shot: lastShot }, location.origin);

  async function share() {
    setNotice('');
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Don't Tell Mom Golf",
          text:
            'I scored ' +
            points.toLocaleString() +
            ' in ' +
            room +
            '. Can you beat it in one swing?',
          url,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Challenge link copied! Paste it to send your replay.');
    } catch {
      setCopy(url);
    }
  }

  return (
    <div className="smash-end">
      <article role="dialog" aria-modal="true" aria-label="Daily Smash results">
        <div className="smash-banner">
          <small>Daily Smash · {room}</small>
          <h2>{headline}</h2>
          <strong>
            {points.toLocaleString()} <span>pts</span>
          </strong>
          <p>{subline}</p>
        </div>
        <div className="smash-body">
          <div className="smash-lines">
            <div>
              {CLUBS[lastShot.club].name}
              <b>{Math.round(lastShot.power * 100)}% power</b>
            </div>
            <div>
              Repair bill <b>${bill.toLocaleString()}</b>
            </div>
            <div>
              {count} {count === 1 ? 'trick' : 'tricks'} <b>+{combo.toLocaleString()}</b>
            </div>
            {bonus > 0 && (
              <div>
                In the cup <b>+1,000</b>
              </div>
            )}
          </div>
          <button className="arcade" autoFocus onClick={() => start(day, opponent)}>
            {replay ? (
              <>
                <Play />
                Take a swing
              </>
            ) : (
              <>
                <RotateCcw />
                Try again
              </>
            )}
          </button>
          {!replay && (
            <button className="arcade multi" onClick={share}>
              <Share2 />
              Challenge a friend
            </button>
          )}
          {copy && (
            <input
              aria-label="Challenge link"
              readOnly
              value={copy}
              onFocus={(e) => e.target.select()}
            />
          )}
          {notice && <p role="status">{notice}</p>}
          <footer>
            <button className="smash-link" onClick={() => start(day, opponent, lastShot)}>
              <Film />
              Replay
            </button>
            {!replay && (
              <button
                className="smash-link"
                onClick={() =>
                  savePoster(day, room, result).catch(() =>
                    setNotice('Couldn’t save the image. Try sharing the link.'),
                  )
                }
              >
                <Download />
                Save card
              </button>
            )}
            <button
              className="smash-link"
              onClick={() => useGameStore.setState({ phase: 'title', smash: null, ready: false })}
            >
              <Home />
              Menu
            </button>
          </footer>
        </div>
      </article>
    </div>
  );
}
