// Lightweight decoupled event bridge between core physics store (useGameStore)
// and multiplayer/leaderboard session store (useSessionStore) to avoid circular imports.

export interface MultiplayerBridgeHandlers {
  onLocalPropBroken?: (targetId: string, itemName: string, cost: number, noise: number) => void;
  onLocalNoiseSpike?: (amount: number) => void;
  onLocalBallState?: (overrides?: {
    holeIndex?: number;
    strokes?: number;
    finishedHole?: boolean;
    finishedRound?: boolean;
  }) => void;
  onRoundComplete?: () => void;
  onRoundRestart?: () => void;
  onHostNextHole?: (nextHoleIndex: number) => void;
}

export const multiplayerBridge: MultiplayerBridgeHandlers = {};
