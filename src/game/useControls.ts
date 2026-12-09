import { useEffect, useRef } from 'react';
import { useGameStore } from './useGameStore';
import { useSessionStore } from './useSessionStore';
import { computeShotVelocity } from './ballistic';
import { HOLES, SWING_ZONES } from './constants';
import { soundEngine } from '../audio/soundEngine';

function isUiBlockingControls(): boolean {
  if (useSessionStore.getState().activeModal !== 'none') return true;
  const active = document.activeElement as HTMLElement | null;
  if (!active) return false;
  const tag = active.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable;
}

let uiAimDir: -1 | 0 | 1 = 0;
let manualBarOverride = false;

export function setUiAimDirection(dir: -1 | 0 | 1) {
  uiAimDir = dir;
}

export function aimAtCurrentCup() {
  const state = useGameStore.getState();
  if (state.phase !== 'playing' || state.ballMoving || state.actNaturalBanner) return;
  const hole = HOLES[state.holeIndex];
  const [bx, , bz] = state.ballPosition;
  const [cx, , cz] = hole.cupPosition;
  const yaw = Math.atan2(-(cx - bx), -(cz - bz));
  state.setAimYaw(yaw);
  state.resetOrbit();
}

export function cancelSwingCharge() {
  manualBarOverride = false;
  const state = useGameStore.getState();
  if (state.isCharging) {
    state.setCharging(false);
    state.setSwingPower(0);
  }
}

export function startUiSwingCharge(initialPower?: number) {
  if (isUiBlockingControls()) return;
  const state = useGameStore.getState();
  if (state.phase !== 'playing' || state.ballMoving || state.actNaturalBanner) return;
  soundEngine.unlock();
  state.setTopDownPeek(false);
  state.setCharging(true);
  if (typeof initialPower === 'number') {
    manualBarOverride = true;
    state.setSwingPower(Math.max(0.02, Math.min(1, initialPower)));
  } else {
    manualBarOverride = false;
    state.setSwingPower(0.04);
  }
}

export function setManualBarPower(power: number) {
  const state = useGameStore.getState();
  if (!state.isCharging) return;
  manualBarOverride = true;
  state.setSwingPower(Math.max(0.02, Math.min(1, power)));
}

export function releaseUiSwingCharge() {
  manualBarOverride = false;
  const state = useGameStore.getState();
  if (!state.isCharging) return;
  const charge = state.swingPower;
  const computed = computeShotVelocity(state.selectedClub, charge, state.aimYaw, false);
  state.fireShot({
    club: state.selectedClub,
    quality: computed.quality,
    velocity: computed.velocity,
    charge,
    backswingCollision: false,
  });
}

/**
 * Effortless Trackpad, Mouse, & Keyboard Controls:
 * - Left-Click + Drag on the 3D canvas = Smooth Aiming (ZERO accidental shots!)
 * - Right-Click + Drag (or Q/E) = Orbit Camera around the room
 * - Mouse Scroll Wheel = Fine 2° aim nudges
 * - A/D or Left/Right Arrows (hold Shift = micro-aim), [C] = Face Cup, [Tab] = Top-Down Peek
 * - Shoot via Hold [Space], Hold [SWING] button, or Click & Drag directly on the Power Bar!
 * - [Esc] or Right-Click while charging cancels cleanly
 */
export function useControls() {
  const keysRef = useRef<Set<string>>(new Set());
  const leftDraggingRef = useRef(false);
  const rightDraggingRef = useRef(false);
  const lastMouseRef = useRef<{ x: number; y: number } | null>(null);
  const chargeDirRef = useRef<1 | -1>(1);
  const chargingSpaceRef = useRef(false);
  const aimHoldSecondsRef = useRef(0);

  useEffect(() => {
    const startSpaceCharge = () => {
      if (isUiBlockingControls()) return;
      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.ballMoving || state.actNaturalBanner) return;
      if (chargingSpaceRef.current) return;
      soundEngine.unlock();
      chargingSpaceRef.current = true;
      chargeDirRef.current = 1;
      manualBarOverride = false;
      state.setTopDownPeek(false);
      state.setCharging(true);
      state.setSwingPower(0.04);
    };

    const releaseSpaceCharge = () => {
      if (!chargingSpaceRef.current) return;
      chargingSpaceRef.current = false;
      releaseUiSwingCharge();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isUiBlockingControls()) return;
      const code = e.code;
      keysRef.current.add(code);

      const state = useGameStore.getState();
      if (state.phase !== 'playing') return;

      if (code === 'Escape' && state.isCharging) {
        e.preventDefault();
        chargingSpaceRef.current = false;
        cancelSwingCharge();
        return;
      }

      if (code === 'Digit1') state.selectClub('putter');
      else if (code === 'Digit2') state.selectClub('wedge');
      else if (code === 'Digit3') state.selectClub('iron');
      else if (code === 'Digit4') state.selectClub('driver');
      else if (code === 'KeyC') {
        aimAtCurrentCup();
      } else if (code === 'KeyF') {
        state.triggerActNatural();
      } else if (code === 'Tab') {
        e.preventDefault();
        state.setTopDownPeek(true);
      } else if (code === 'KeyR') {
        if (e.shiftKey) {
          state.restartRound();
        } else {
          state.requestResetBall(false, 'BALL RESET TO LAST LIE');
        }
      } else if (code === 'Space') {
        e.preventDefault();
        if (!e.repeat) {
          startSpaceCharge();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
      if (e.code === 'Space') {
        releaseSpaceCharge();
      } else if (e.code === 'Tab') {
        useGameStore.getState().setTopDownPeek(false);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isCanvas = target?.tagName === 'CANVAS';
      if (!isCanvas) return;

      const state = useGameStore.getState();
      if (state.phase !== 'playing') return;

      if (e.button === 2) {
        if (state.isCharging) {
          chargingSpaceRef.current = false;
          cancelSwingCharge();
          return;
        }
        rightDraggingRef.current = true;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
      } else if (e.button === 0) {
        // Left-Click + Drag on canvas = Smooth Trackpad/Mouse Aiming (zero accidental shots!)
        leftDraggingRef.current = true;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 2) {
        rightDraggingRef.current = false;
      } else if (e.button === 0) {
        leftDraggingRef.current = false;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const state = useGameStore.getState();
      if (state.phase !== 'playing') {
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
        return;
      }

      const prev = lastMouseRef.current;
      const dx = prev ? e.clientX - prev.x : 0;
      const dy = prev ? e.clientY - prev.y : 0;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };

      if (Math.abs(dx) > 120 || Math.abs(dy) > 120) return;

      if (rightDraggingRef.current && !state.panicActive) {
        state.adjustOrbit(-dx * 0.0055, dy * 0.0038);
        return;
      }

      if (leftDraggingRef.current) {
        if (!state.ballMoving && !state.isCharging && !state.actNaturalBanner) {
          state.adjustAim(-dx * 0.0046);
          state.adjustOrbit(0, dy * 0.0028);
        } else if (!state.panicActive) {
          state.adjustOrbit(-dx * 0.005, dy * 0.0034);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (isUiBlockingControls()) return;
      const target = e.target as HTMLElement | null;
      if (target?.tagName !== 'CANVAS') return;
      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.ballMoving || state.isCharging || state.actNaturalBanner) {
        return;
      }
      e.preventDefault();
      const dir = Math.sign(e.deltaY);
      state.adjustAim(-dir * 0.036);
    };

    const onBlur = () => {
      keysRef.current.clear();
      leftDraggingRef.current = false;
      rightDraggingRef.current = false;
      uiAimDir = 0;
      manualBarOverride = false;
      chargingSpaceRef.current = false;
      useGameStore.getState().setCharging(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('blur', onBlur);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = useGameStore.getState();
      const keys = keysRef.current;

      if (state.phase === 'playing') {
        if (!state.ballMoving && !state.actNaturalBanner) {
          const leftHeld = keys.has('KeyA') || keys.has('ArrowLeft') || uiAimDir === 1;
          const rightHeld = keys.has('KeyD') || keys.has('ArrowRight') || uiAimDir === -1;
          const fineMode = keys.has('ShiftLeft') || keys.has('ShiftRight');

          if (leftHeld || rightHeld) {
            aimHoldSecondsRef.current = Math.min(1, aimHoldSecondsRef.current + dt);
            const speed = fineMode
              ? 0.28
              : 0.44 + Math.min(1, aimHoldSecondsRef.current / 0.4) * 0.78;
            const sign = (leftHeld ? 1 : 0) - (rightHeld ? 1 : 0);
            if (sign !== 0) {
              state.adjustAim(sign * dt * speed);
            }
          } else {
            aimHoldSecondsRef.current = 0;
          }
        }

        if (!state.panicActive) {
          if (keys.has('KeyQ')) {
            state.adjustOrbit(dt * 1.45, 0);
          }
          if (keys.has('KeyE')) {
            state.adjustOrbit(-dt * 1.45, 0);
          }
        }

        if (state.isCharging && !manualBarOverride) {
          const prev = state.swingPower;
          let next = prev + dt * 0.55 * chargeDirRef.current;
          if (next >= 1) {
            next = 1;
            chargeDirRef.current = -1;
          } else if (chargeDirRef.current === -1 && next <= SWING_ZONES.chunkEnd) {
            next = SWING_ZONES.chunkEnd;
            chargeDirRef.current = 1;
          }
          if (prev < SWING_ZONES.chunkEnd && next >= SWING_ZONES.chunkEnd) {
            soundEngine.playZoneTick('sweet');
          } else if (prev <= SWING_ZONES.sweetEnd && next > SWING_ZONES.sweetEnd) {
            soundEngine.playZoneTick('skull');
          }
          state.setSwingPower(next);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
}
