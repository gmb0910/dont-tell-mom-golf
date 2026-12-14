import { readChallenge } from './game/smash';
import { SmashResult } from './components/hud/SmashResult';
import { HOLES } from './game/constants';
import React, { lazy, Suspense, useEffect } from 'react';
import { useControls } from './game/useControls';
import { useGameStore } from './game/useGameStore';
import { useSessionStore } from './game/useSessionStore';
import { TitleOverlay } from './components/hud/TitleOverlay';
import { GameHUD } from './components/hud/GameHUD';
import { SwingAndClubBar } from './components/hud/SwingAndClubBar';
import { PanicOverlay } from './components/hud/PanicOverlay';
import { MomInvoiceModal } from './components/hud/MomInvoiceModal';

const GameScene = lazy(() => import('./game/GameScene').then((m) => ({ default: m.GameScene })));

// Lazy-load secondary modals to keep initial Vercel bundle lean and fast
const AuthModal = lazy(() =>
  import('./components/hud/AuthModal').then((m) => ({ default: m.AuthModal })),
);
const MultiplayerLobbyModal = lazy(() =>
  import('./components/hud/MultiplayerLobbyModal').then((m) => ({
    default: m.MultiplayerLobbyModal,
  })),
);
const LeaderboardModal = lazy(() =>
  import('./components/hud/LeaderboardModal').then((m) => ({ default: m.LeaderboardModal })),
);

export function App() {
  useControls();
  const playing = useGameStore((s) => s.phase !== 'title');
  const activeModal = useSessionStore((s) => s.activeModal);

  useEffect(() => {
    useSessionStore
      .getState()
      .initSession()
      .catch(() => {});
    const holeParam = new URLSearchParams(window.location.search).get('hole');
    if (holeParam && !readChallenge(window.location.search)) {
      const parsed = Number(holeParam);
      if (parsed >= 1 && parsed <= HOLES.length && Number.isInteger(parsed)) {
        useGameStore.getState().startHole(parsed - 1);
      }
    }
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      {playing && (
        <Suspense fallback={null}>
          <GameScene />
        </Suspense>
      )}
      <TitleOverlay />
      <GameHUD />
      <SwingAndClubBar />
      <PanicOverlay />
      <MomInvoiceModal />
      <SmashResult />
      {activeModal !== 'none' && (
        <Suspense fallback={null}>
          {activeModal === 'auth' && <AuthModal />}
          {activeModal === 'lobby' && <MultiplayerLobbyModal />}
          {activeModal === 'leaderboard' && <LeaderboardModal />}
        </Suspense>
      )}
    </div>
  );
}

export default App;
