import React from 'react';
import { GameScene } from './game/GameScene';
import { useControls } from './game/useControls';
import { TitleOverlay } from './components/hud/TitleOverlay';
import { GameHUD } from './components/hud/GameHUD';
import { SwingAndClubBar } from './components/hud/SwingAndClubBar';
import { PanicOverlay } from './components/hud/PanicOverlay';
import { MomInvoiceModal } from './components/hud/MomInvoiceModal';

export function App() {
  useControls();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      <GameScene />
      <TitleOverlay />
      <GameHUD />
      <SwingAndClubBar />
      <PanicOverlay />
      <MomInvoiceModal />
    </div>
  );
}

export default App;
