import React, { useEffect } from 'react';
import { GameScene } from './game/GameScene';
import { useControls } from './game/useControls';
import { useSessionStore } from './game/useSessionStore';
import { TitleOverlay } from './components/hud/TitleOverlay';
import { GameHUD } from './components/hud/GameHUD';
import { SwingAndClubBar } from './components/hud/SwingAndClubBar';
import { PanicOverlay } from './components/hud/PanicOverlay';
import { MomInvoiceModal } from './components/hud/MomInvoiceModal';
import { AuthModal } from './components/hud/AuthModal';
import { MultiplayerLobbyModal } from './components/hud/MultiplayerLobbyModal';
import { LeaderboardModal } from './components/hud/LeaderboardModal';

export function App() {
  useControls();

  useEffect(() => {
    useSessionStore.getState().initSession().catch(() => {});
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      <GameScene />
      <TitleOverlay />
      <GameHUD />
      <SwingAndClubBar />
      <PanicOverlay />
      <MomInvoiceModal />
      <AuthModal />
      <MultiplayerLobbyModal />
      <LeaderboardModal />
    </div>
  );
}

export default App;
