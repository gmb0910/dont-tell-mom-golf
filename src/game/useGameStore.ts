import { earnStars, readStars } from './stars';
import {
  bestFor,
  dailyRoom,
  saveBest,
  tally,
  type Challenge,
  type Shot,
  type Smash,
} from './smash';
import { computeShotVelocity } from './ballistic';
import { create } from 'zustand';
import { CLUBS, getGolfScoreTerm, HOLES, NOISE_THRESHOLDS } from './constants';
import {
  ClubId,
  DamageEntry,
  FloatingPopup,
  GamePhase,
  HighValueTarget,
  HoleScoreRecord,
  KillCamState,
  ScuffMark,
  ShotQuality,
  SurfaceType,
} from './types';
import { soundEngine } from '../audio/soundEngine';
import { multiplayerBridge } from './multiplayerBridge';

export interface PendingShot {
  id: number;
  club: ClubId;
  quality: ShotQuality;
  velocity: [number, number, number];
  charge: number;
  backswingCollision: boolean;
}

interface GameState {
  phase: GamePhase;
  smash: Smash | null;
  lastShot: Shot | null;
  startSmash: (day: string, opponent?: Challenge, replay?: Shot) => void;
  playReplay: () => void;
  finishSmash: (sunk: boolean) => void;
  ready: boolean;
  paused: boolean;
  tricks: string[];
  bestCombo: number;
  holeCombo: number;
  progress: ReturnType<typeof earnStars>;
  addTrick: (name: string) => void;
  holeIndex: number;
  strokes: number;
  holeRecords: HoleScoreRecord[];

  selectedClub: ClubId;
  driverConfiscated: boolean;

  aimYaw: number;
  cameraOrbitYaw: number;
  cameraOrbitPitch: number;

  isCharging: boolean;
  swingPower: number;
  lastShotQuality: ShotQuality | null;
  ballMoving: boolean;
  ballPosition: [number, number, number];
  lastSafePosition: [number, number, number];
  currentSurface: SurfaceType;

  pendingShot: PendingShot | null;
  shotCounter: number;
  resetBallNonce: number;
  holeResetNonce: number;

  // Mom Radar & Panic Loop
  noise: number;
  momWarningLevel: 0 | 1 | 2;
  momSubtitle: string | null;
  panicActive: boolean;
  panicTimeLeft: number;
  actNaturalBanner: boolean;
  groundedBanner: boolean;
  heroPlayBanner: boolean;

  // Kill-Cam, Slow-Mo & Visual Juice
  killCam: KillCamState;
  timeScale: number;
  cameraShake: number;
  impactFlash: 'none' | 'white' | 'red';
  topDownPeek: boolean;

  // Destructibles & Repair Bill
  damages: DamageEntry[];
  popups: FloatingPopup[];
  scuffMarks: ScuffMark[];
  targets: Record<string, HighValueTarget>;
  brokenIds: Record<string, boolean>;

  // Mute toggle
  muted: boolean;

  // Actions
  startGame: () => void;
  startHole: (holeIndex: number) => void;
  restartRound: () => void;
  selectClub: (club: ClubId) => void;
  adjustAim: (deltaYaw: number) => void;
  setAimYaw: (yaw: number) => void;
  adjustOrbit: (deltaYaw: number, deltaPitch?: number) => void;
  resetOrbit: () => void;
  setTopDownPeek: (active: boolean) => void;
  triggerCameraShake: (amount: number, flash?: 'white' | 'red') => void;
  decayCameraShake: (dt: number) => void;

  setCharging: (charging: boolean) => void;
  setSwingPower: (power: number) => void;
  fireShot: (shot: Omit<PendingShot, 'id'>) => void;
  consumePendingShot: () => void;

  setBallMoving: (moving: boolean) => void;
  setBallPosition: (pos: [number, number, number]) => void;
  setLastSafePosition: (pos: [number, number, number]) => void;
  setCurrentSurface: (surface: SurfaceType) => void;
  requestResetBall: (penaltyStroke?: boolean, reason?: string) => void;

  // Noise & Mom Radar
  addNoise: (amount: number, fromRemote?: boolean) => void;
  decayNoise: (dt: number) => void;
  tickPanic: (dt: number) => void;
  triggerActNatural: () => void;
  clearMomSubtitle: () => void;

  // Destructibles & Kill-Cam
  registerTarget: (target: HighValueTarget) => void;
  unregisterTarget: (id: string) => void;
  markTargetBroken: (id: string) => void;
  recordDamage: (
    itemName: string,
    cost: number,
    noiseAmount: number,
    targetId?: string,
    fromRemote?: boolean,
  ) => void;
  addPopup: (text: string, color?: FloatingPopup['color'], subtext?: string) => void;
  addScuffMark: (position: [number, number, number], kind?: 'scuff' | 'dent') => void;

  startKillCam: (targetId: string, targetName: string) => void;
  notifyKillCamImpact: (targetId: string) => void;
  endKillCam: () => void;
  setTimeScale: (scale: number) => void;

  // Hole progression
  sinkBallInCup: () => void;
  nextHole: () => void;
  toggleMute: () => void;
}

let uidCounter = 1;
let noiseDecayAccum = 0;
let panicTickAccum = 0;
const nextUid = (prefix: string) => `${prefix}-${uidCounter++}`;

const initialHole = HOLES[0];

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'title',
  lastShot: null,
  smash: null,
  startSmash: (day, opponent, replay) => {
    const prev = get();
    const same = prev.smash?.day === day && prev.phase !== 'title';
    const prior = same && !prev.smash?.replay ? prev.lastShot : null;
    const setup = replay ?? prior;
    const index = dailyRoom(day);
    get().startHole(index);
    set({
      smash: {
        day,
        opponent,
        replay,
        best: Math.max(bestFor(day), same ? (prev.smash?.best ?? 0) : 0),
      },
      lastShot: prior,
      selectedClub: setup?.club ?? 'iron',
      aimYaw: setup?.yaw ?? HOLES[index].defaultAimYaw,
    });
  },
  playReplay: () => {
    const s = get();
    const input = s.smash?.replay;
    if (!input || s.phase !== 'playing' || !s.ready || s.paused || s.strokes) return;
    const { club, power, yaw } = input;
    const { quality, velocity } = computeShotVelocity(club, power, yaw);
    s.fireShot({ club, velocity, quality, charge: power, backswingCollision: false });
  },
  finishSmash: (sunk) => {
    const s = get();
    if (!s.smash || !s.strokes || !s.lastShot || s.phase !== 'playing' || s.smash.result) return;
    const result = tally(s.damages, s.tricks, sunk);
    const best = Math.max(s.smash.best, bestFor(s.smash.day));
    const newBest = !s.smash.replay && result.points > best;
    if (newBest) {
      saveBest(s.smash.day, result.points);
      if (!sunk) soundEngine.playCupSink();
    }
    set({
      phase: 'smash_complete',
      ballMoving: false,
      paused: false,
      isCharging: false,
      timeScale: 1,
      killCam: { ...s.killCam, active: false },
      pendingShot: null,
      smash: { ...s.smash, result, newBest, best: newBest ? result.points : best },
    });
  },
  ready: false,
  paused: false,
  tricks: [],
  bestCombo: 0,
  holeCombo: 0,
  progress: { stars: readStars(), earned: [], newlyEarned: [] },
  addTrick: (name) =>
    set((s) => {
      if (!s.ballMoving || s.phase !== 'playing') return s;
      const tricks = [...s.tricks, name];
      soundEngine.playCombo(tricks.length);
      return {
        tricks,
        holeCombo: Math.max(s.holeCombo, tricks.length),
        bestCombo: Math.max(s.bestCombo, tricks.length),
      };
    }),
  holeIndex: 0,
  strokes: 0,
  holeRecords: [],

  selectedClub: 'iron',
  driverConfiscated: false,

  aimYaw: initialHole.defaultAimYaw,
  cameraOrbitYaw: 0,
  cameraOrbitPitch: 0.36,

  isCharging: false,
  swingPower: 0,
  lastShotQuality: null,
  ballMoving: false,
  ballPosition: [...initialHole.teePosition],
  lastSafePosition: [...initialHole.teePosition],
  currentSurface: initialHole.defaultSurface,

  pendingShot: null,
  shotCounter: 0,
  resetBallNonce: 0,
  holeResetNonce: 0,

  noise: 0,
  momWarningLevel: 0,
  momSubtitle: null,
  panicActive: false,
  panicTimeLeft: 8,
  actNaturalBanner: false,
  groundedBanner: false,
  heroPlayBanner: false,

  killCam: {
    active: false,
    targetId: null,
    targetName: null,
    impactedAt: null,
    startedAt: 0,
    cameraSide: 1,
  },
  timeScale: 1,
  cameraShake: 0,
  impactFlash: 'none',
  topDownPeek: false,

  damages: [],
  popups: [],
  scuffMarks: [],
  targets: {},
  brokenIds: {},

  muted: false,

  startGame: () => {
    get().startHole(0);
  },

  startHole: (holeIndex) => {
    soundEngine.unlock();
    const clampedIdx = Math.max(0, Math.min(HOLES.length - 1, Math.floor(holeIndex)));
    const hole = HOLES[clampedIdx];
    set({
      phase: 'playing',
      lastShot: null,
      smash: null,
      ready: false,
      paused: false,
      tricks: [],
      holeCombo: 0,
      topDownPeek: false,
      holeIndex: clampedIdx,
      strokes: 0,
      holeRecords: [],
      bestCombo: 0,
      resetBallNonce: 0,
      selectedClub: 'iron',
      driverConfiscated: false,
      aimYaw: hole.defaultAimYaw,
      cameraOrbitYaw: 0,
      cameraOrbitPitch: 0.36,
      isCharging: false,
      swingPower: 0,
      lastShotQuality: null,
      ballMoving: false,
      ballPosition: [...hole.teePosition],
      lastSafePosition: [...hole.teePosition],
      currentSurface: hole.defaultSurface,
      pendingShot: null,
      noise: 0,
      momWarningLevel: 0,
      momSubtitle: null,
      panicActive: false,
      panicTimeLeft: 8,
      actNaturalBanner: false,
      groundedBanner: false,
      heroPlayBanner: false,
      killCam: {
        active: false,
        targetId: null,
        targetName: null,
        impactedAt: null,
        startedAt: 0,
        cameraSide: 1,
      },
      timeScale: 1,
      damages: [],
      popups: [],
      scuffMarks: [],
      targets: {},
      brokenIds: {},
      holeResetNonce: get().holeResetNonce + 1,
    });
    multiplayerBridge.onRoundRestart?.();
  },

  restartRound: () => {
    const s = get();
    if (s.smash) s.startSmash(s.smash.day, s.smash.opponent);
    else s.startGame();
  },

  selectClub: (club) => {
    const state = get();
    if (club === 'driver' && state.driverConfiscated) {
      state.addPopup('DRIVER CONFISCATED BY MOM!', 'red');
      return;
    }
    set({ selectedClub: club });
  },

  adjustAim: (deltaYaw) => {
    set((s) => ({ aimYaw: s.aimYaw + deltaYaw }));
  },

  setAimYaw: (yaw) => set({ aimYaw: yaw }),

  adjustOrbit: (deltaYaw, deltaPitch = 0) => {
    set((s) => ({
      cameraOrbitYaw: s.cameraOrbitYaw + deltaYaw,
      cameraOrbitPitch: Math.max(0.12, Math.min(1.05, s.cameraOrbitPitch + deltaPitch)),
    }));
  },

  resetOrbit: () => set({ cameraOrbitYaw: 0, cameraOrbitPitch: 0.36, topDownPeek: false }),

  setTopDownPeek: (active) => set({ topDownPeek: active }),

  triggerCameraShake: (amount, flash) => {
    set((s) => ({
      cameraShake: Math.min(1, Math.max(s.cameraShake, amount)),
      impactFlash: flash || s.impactFlash,
    }));
    if (flash) {
      window.setTimeout(() => {
        set({ impactFlash: 'none' });
      }, 110);
    }
  },

  decayCameraShake: (dt) => {
    const cur = get().cameraShake;
    if (cur <= 0.001) return;
    const next = Math.max(0, cur - dt * 2.8);
    set({ cameraShake: next < 0.004 ? 0 : next });
  },

  setCharging: (charging) => set({ isCharging: charging }),
  setSwingPower: (power) => set({ swingPower: power }),

  fireShot: (shot) => {
    const state = get();
    if (state.phase !== 'playing' || state.ballMoving || state.actNaturalBanner) return;
    const id = state.shotCounter + 1;
    set({
      shotCounter: id,
      lastShot: { club: shot.club, power: shot.charge, yaw: state.aimYaw },
      tricks: [],
      strokes: state.strokes + 1,
      lastShotQuality: shot.quality,
      pendingShot: { ...shot, id },
      isCharging: false,
      swingPower: 0,
      ballMoving: true,
      cameraOrbitYaw: 0,
    });
  },

  consumePendingShot: () => set({ pendingShot: null }),

  setBallMoving: (moving) => {
    if (!moving && get().smash) get().finishSmash(false);
    else set({ ballMoving: moving });
  },
  setBallPosition: (pos) => set({ ballPosition: pos }),
  setLastSafePosition: (pos) => set({ lastSafePosition: pos }),
  setCurrentSurface: (surface) =>
    set((s) => (s.currentSurface === surface ? s : { currentSurface: surface })),

  requestResetBall: (penaltyStroke = false, reason?: string) => {
    const state = get();
    if (state.phase !== 'playing') return;
    if (state.smash) {
      if (penaltyStroke) state.finishSmash(false);
      else state.restartRound();
      return;
    }
    set({
      strokes: penaltyStroke ? state.strokes + 1 : state.strokes,
      ballMoving: false,
      pendingShot: null,
      isCharging: false,
      swingPower: 0,
      killCam: {
        active: false,
        targetId: null,
        targetName: null,
        impactedAt: null,
        startedAt: 0,
        cameraSide: 1,
      },
      timeScale: 1,
      resetBallNonce: state.resetBallNonce + 1,
    });
    if (reason) {
      state.addPopup(reason, penaltyStroke ? 'blue' : 'amber');
    }
  },

  addNoise: (amount, fromRemote = false) => {
    const state = get();
    if (state.phase !== 'playing' || amount <= 0 || state.smash) return;

    const nextNoise = Math.min(100, state.noise + amount);
    let momWarningLevel = state.momWarningLevel;
    let momSubtitle = state.momSubtitle;
    let panicActive = state.panicActive;
    let panicTimeLeft = state.panicTimeLeft;

    if (nextNoise >= NOISE_THRESHOLDS.panic && !state.panicActive) {
      panicActive = true;
      panicTimeLeft = 8.0;
      momWarningLevel = 2;
      momSubtitle = 'MOM IS COMING UP THE STAIRS! SINK IT OR PRESS [F] TO ACT NATURAL!';
      soundEngine.playMomYell(2);
      soundEngine.playDoorRattle();
    } else if (nextNoise >= NOISE_THRESHOLDS.warn2 && momWarningLevel < 2) {
      momWarningLevel = 2;
      momSubtitle = 'Mom: "I swear, if you\'re swinging golf clubs in the house..."';
      soundEngine.playMomYell(2);
    } else if (nextNoise >= NOISE_THRESHOLDS.warn1 && momWarningLevel < 1) {
      momWarningLevel = 1;
      momSubtitle = 'Mom: "Everything okay up there?!"';
      soundEngine.playMomYell(1);
    }

    set({
      noise: nextNoise,
      momWarningLevel,
      momSubtitle,
      panicActive,
      panicTimeLeft,
    });

    if (!fromRemote && amount >= 12) {
      multiplayerBridge.onLocalNoiseSpike?.(amount);
    }
  },

  decayNoise: (dt) => {
    const state = get();
    if (state.phase !== 'playing' || state.ballMoving || state.isCharging || state.panicActive) {
      noiseDecayAccum = 0;
      return;
    }
    if (state.noise <= 0) return;
    noiseDecayAccum += dt;
    if (noiseDecayAccum < 0.1) return;
    const stepDt = noiseDecayAccum;
    noiseDecayAccum = 0;

    const nextNoise = Math.max(0, state.noise - stepDt * 2.5);
    const momWarningLevel =
      nextNoise < NOISE_THRESHOLDS.warn1 - 5
        ? 0
        : nextNoise < NOISE_THRESHOLDS.warn2 - 5
          ? (Math.min(state.momWarningLevel, 1) as 0 | 1 | 2)
          : state.momWarningLevel;
    set({ noise: nextNoise, momWarningLevel });
  },

  tickPanic: (dt) => {
    const state = get();
    if (!state.panicActive || state.phase !== 'playing') {
      panicTickAccum = 0;
      return;
    }
    panicTickAccum += dt;
    if (panicTickAccum < 0.1 && state.panicTimeLeft > 0.2) return;
    const stepDt = panicTickAccum;
    panicTickAccum = 0;

    const nextTime = Math.max(0, state.panicTimeLeft - stepDt);

    if (nextTime <= 0) {
      // CAUGHT! GROUNDED! +5 stroke penalty, noise resets, Driver confiscated!
      soundEngine.playGroundedBuzzer();
      const nextClub = state.selectedClub === 'driver' ? 'iron' : state.selectedClub;
      set({
        panicActive: false,
        panicTimeLeft: 8,
        noise: 15,
        momWarningLevel: 0,
        strokes: state.strokes + 5,
        driverConfiscated: true,
        selectedClub: nextClub,
        groundedBanner: true,
        momSubtitle: 'MOM CAUGHT YOU! +5 STROKES & DRIVER CONFISCATED!',
      });
      state.addPopup('GROUNDED! +5 STROKES', 'red', 'Driver (4) Confiscated');
      window.setTimeout(() => {
        set({ groundedBanner: false });
      }, 3200);
    } else {
      set({ panicTimeLeft: nextTime });
    }
  },

  triggerActNatural: () => {
    const state = get();
    if (!state.panicActive || state.phase !== 'playing') return;
    soundEngine.playActNaturalWhistle();
    set({
      panicActive: false,
      panicTimeLeft: 8,
      noise: 20,
      momWarningLevel: 0,
      strokes: state.strokes + 2,
      actNaturalBanner: true,
      momSubtitle: 'You: "Just doing homework, Mom!" — Mom: "...Hmm. Keep it down."',
    });
    state.addPopup('ACTED NATURAL (+2 STROKES)', 'amber', 'Crisis averted!');
    window.setTimeout(() => {
      set({ actNaturalBanner: false });
    }, 2600);
  },

  clearMomSubtitle: () => set({ momSubtitle: null }),

  registerTarget: (target) => {
    set((s) => ({
      targets: { ...s.targets, [target.id]: target },
    }));
  },

  unregisterTarget: (id) => {
    set((s) => {
      const next = { ...s.targets };
      delete next[id];
      return { targets: next };
    });
  },

  markTargetBroken: (id) => {
    set((s) => {
      const existing = s.targets[id];
      const nextTargets = existing
        ? { ...s.targets, [id]: { ...existing, broken: true } }
        : s.targets;
      return {
        targets: nextTargets,
        brokenIds: { ...s.brokenIds, [id]: true },
      };
    });
  },

  recordDamage: (itemName, cost, noiseAmount, targetId, fromRemote = false) => {
    const state = get();
    if (targetId && state.brokenIds[targetId]) return;
    if (targetId) {
      if (!fromRemote) state.addTrick('Smash');
      state.markTargetBroken(targetId);
    }
    const entry: DamageEntry = {
      id: nextUid('dmg'),
      holeIndex: state.holeIndex,
      itemName,
      cost,
      timestamp: Date.now(),
    };
    set((s) => ({
      damages: [...s.damages, entry],
    }));
    if (state.smash) state.addPopup(`+${cost.toLocaleString()} ${itemName}`, 'green');
    else state.addPopup(`-$${cost.toLocaleString()} ${itemName}`, 'red');
    state.addNoise(noiseAmount, fromRemote);
    state.triggerCameraShake(cost >= 500 ? 0.85 : 0.45, cost >= 500 ? 'red' : 'white');
    if (targetId) {
      state.notifyKillCamImpact(targetId);
      if (!fromRemote) {
        multiplayerBridge.onLocalPropBroken?.(targetId, itemName, cost, noiseAmount);
      }
    }
  },

  addPopup: (text, color = 'red', subtext) => {
    const id = nextUid('pop');
    const xPercent = 50;
    const yPercent = 33;
    set((s) => ({
      popups: [...s.popups.slice(-5), { id, text, subtext, color, xPercent, yPercent }],
    }));
    window.setTimeout(() => {
      set((s) => ({ popups: s.popups.filter((p) => p.id !== id) }));
    }, 2150);
  },

  addScuffMark: (position, kind = 'scuff') => {
    const id = nextUid('mark');
    set((s) => ({
      scuffMarks: [...s.scuffMarks.slice(-24), { id, position, kind }],
    }));
  },

  startKillCam: (targetId, targetName) => {
    soundEngine.playKillCamSwell();
    set({
      killCam: {
        active: true,
        targetId,
        targetName,
        impactedAt: null,
        startedAt: performance.now(),
        cameraSide: Math.random() > 0.5 ? 1 : -1,
      },
      timeScale: 0.25,
    });
  },

  notifyKillCamImpact: (targetId) => {
    const kc = get().killCam;
    if (!kc.active) return;
    if (kc.targetId === targetId || kc.impactedAt === null) {
      set({
        killCam: {
          ...kc,
          impactedAt: performance.now(),
        },
      });
    }
  },

  endKillCam: () => {
    set({
      killCam: {
        active: false,
        targetId: null,
        targetName: null,
        impactedAt: null,
        startedAt: 0,
        cameraSide: 1,
      },
      timeScale: 1,
    });
  },

  setTimeScale: (scale) => set({ timeScale: scale }),

  sinkBallInCup: () => {
    const state = get();
    if (state.smash) return state.finishSmash(true);
    if (state.phase !== 'playing') return;

    const hole = HOLES[state.holeIndex];
    const holeDamagesCost = state.damages
      .filter((d) => d.holeIndex === state.holeIndex)
      .reduce((acc, d) => acc + d.cost, 0);

    const wasHeroPlay = state.panicActive;
    const record: HoleScoreRecord = {
      holeNumber: hole.number,
      holeName: hole.name,
      par: hole.par,
      strokes: Math.max(1, state.strokes),
      damagesCost: holeDamagesCost,
      heroPlay: wasHeroPlay,
    };

    const nextRecords = [...state.holeRecords, record];
    const isLastHole = state.holeIndex >= HOLES.length - 1;

    set({
      phase: isLastHole ? 'round_complete' : 'hole_complete',
      holeRecords: nextRecords,
      progress: earnStars(state.progress.stars, record, state.holeCombo),
      ballMoving: false,
      panicActive: false,
      panicTimeLeft: 8,
      heroPlayBanner: wasHeroPlay,
      killCam: {
        active: false,
        targetId: null,
        targetName: null,
        impactedAt: null,
        startedAt: 0,
        cameraSide: 1,
      },
      timeScale: 1,
    });

    if (wasHeroPlay) {
      state.addPopup('HERO PLAY! SUNK BEFORE MOM ARRIVED!', 'green');
    } else {
      const term = getGolfScoreTerm(record.strokes, record.par);
      state.addPopup(`${term.label}`, term.color, `${hole.cupName} sunk in ${record.strokes}!`);
    }

    multiplayerBridge.onLocalBallState?.({
      finishedHole: true,
      finishedRound: isLastHole,
    });
    if (isLastHole) {
      multiplayerBridge.onRoundComplete?.();
    }
  },

  nextHole: () => {
    const state = get();
    const nextIdx = state.holeIndex + 1;
    if (nextIdx >= HOLES.length) {
      set({ phase: 'round_complete' });
      return;
    }
    const hole = HOLES[nextIdx];
    const safeClub =
      state.selectedClub === 'driver' && state.driverConfiscated ? 'iron' : state.selectedClub;

    set({
      phase: 'playing',
      lastShot: null,
      smash: null,
      ready: false,
      paused: false,
      tricks: [],
      holeCombo: 0,
      topDownPeek: false,
      holeIndex: nextIdx,
      resetBallNonce: 0,
      strokes: 0,
      selectedClub: safeClub,
      aimYaw: hole.defaultAimYaw,
      cameraOrbitYaw: 0,
      cameraOrbitPitch: 0.36,
      isCharging: false,
      swingPower: 0,
      lastShotQuality: null,
      ballMoving: false,
      ballPosition: [...hole.teePosition],
      lastSafePosition: [...hole.teePosition],
      currentSurface: hole.defaultSurface,
      pendingShot: null,
      noise: Math.min(state.noise, 20), // carry slight residual nerves, capped at 20%
      momWarningLevel: 0,
      momSubtitle: null,
      panicActive: false,
      panicTimeLeft: 8,
      actNaturalBanner: false,
      groundedBanner: false,
      heroPlayBanner: false,
      scuffMarks: [],
      targets: {},
      brokenIds: {},
      holeResetNonce: state.holeResetNonce + 1,
    });
    multiplayerBridge.onLocalBallState?.({
      holeIndex: nextIdx,
      strokes: 0,
      finishedHole: false,
      finishedRound: false,
    });
  },

  toggleMute: () => {
    const next = !get().muted;
    soundEngine.setMuted(next);
    set({ muted: next });
  },
}));

export function getClubLabel(club: ClubId): string {
  return CLUBS[club].name;
}
