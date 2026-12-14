import { useEffect, useRef } from 'react';
import { useGameStore } from './useGameStore';
import { useSessionStore } from './useSessionStore';
import { computeShotVelocity } from './ballistic';
import { HOLES, SWING_ZONES } from './constants';
import { soundEngine } from '../audio/soundEngine';

function isUiBlockingControls(): boolean {
  const { ready, paused, smash } = useGameStore.getState();
  if (!ready || paused || smash?.replay || document.querySelector('dialog[open]')) return true;
  if (useSessionStore.getState().activeModal !== 'none') return true;
  const active = document.activeElement as HTMLElement | null;
  if (!active) return false;
  const tag = active.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable;
}

let manualBarOverride = false;
let chargeStart = 0;
function timedPower() {
  return Math.min(1, 0.04 + (performance.now() - chargeStart) / 1550);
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
  if (state.isCharging) return;
  chargeStart = performance.now();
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
  const state = useGameStore.getState();
  if (!state.isCharging) return;
  if (isUiBlockingControls()) return cancelSwingCharge();
  const charge = manualBarOverride ? state.swingPower : timedPower();
  manualBarOverride = false;
  const computed = computeShotVelocity(state.selectedClub, charge, state.aimYaw, false);
  state.fireShot({
    club: state.selectedClub,
    quality: computed.quality,
    velocity: computed.velocity,
    charge,
    backswingCollision: false,
  });
}

export function useControls() {
  const keysRef = useRef<Set<string>>(new Set());
  const leftDraggingRef = useRef(false);
  const rightDraggingRef = useRef(false);
  const lastMouseRef = useRef<{ x: number; y: number } | null>(null);

  const chargingSpaceRef = useRef(false);
  const aimHoldSecondsRef = useRef(0);

  useEffect(() => {
    // Lock the gesture once the player commits to an axis. An aim swipe
    // can never fire a shot, even when it ends with a downward flick.
    let drag: { x: number; y: number; id: number; mode: 'undecided' | 'aim' | 'pull' } | null =
      null;
    const pullPower = (pixels: number) =>
      Math.min(1, Math.max(0, (pixels - 20) / Math.max(100, Math.min(220, innerHeight * 0.23))));
    const startSpaceCharge = () => {
      if (isUiBlockingControls()) return;
      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.ballMoving || state.actNaturalBanner) return;
      if (chargingSpaceRef.current || state.isCharging) return;
      chargingSpaceRef.current = true;
      startUiSwingCharge();
    };

    const releaseSpaceCharge = () => {
      if (!chargingSpaceRef.current) return;
      chargingSpaceRef.current = false;
      releaseUiSwingCharge();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && useSessionStore.getState().activeModal !== 'none') {
        useSessionStore.getState().setActiveModal('none');
        return;
      }
      if (
        e.code === 'Escape' &&
        useGameStore.getState().smash?.replay &&
        useGameStore.getState().phase === 'playing' &&
        !document.querySelector('dialog[open]')
      ) {
        useGameStore.setState({ paused: true });
        return;
      }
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

      if (code === 'Escape' && !e.repeat) {
        useGameStore.setState({ paused: true });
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

    const onMouseDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const isCanvas = target?.tagName === 'CANVAS';
      if (!isCanvas || isUiBlockingControls() || !e.isPrimary) return;
      target.setPointerCapture(e.pointerId);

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
        drag = {
          x: e.clientX,
          y: e.clientY,
          id: e.pointerId,
          mode: state.topDownPeek || state.ballMoving || state.isCharging ? 'aim' : 'undecided',
        };
        leftDraggingRef.current = true;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = (e: PointerEvent) => {
      if (e.button === 2) {
        rightDraggingRef.current = false;
      } else if (e.button === 0) {
        if (drag?.id !== e.pointerId) return;
        const gesture = drag;
        drag = null;
        leftDraggingRef.current = false;
        if (gesture.mode === 'pull' && useGameStore.getState().isCharging) {
          const value = pullPower(e.clientY - gesture.y);
          if (value < 0.02) return cancelSwingCharge();
          setManualBarPower(value);
          releaseUiSwingCharge();
        }
      }
    };

    const onMouseMove = (e: PointerEvent) => {
      if (!e.isPrimary || (!leftDraggingRef.current && !rightDraggingRef.current)) return;
      const state = useGameStore.getState();
      if (state.phase !== 'playing') {
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
        return;
      }

      const prev = lastMouseRef.current;
      const dx = prev ? e.clientX - prev.x : 0;
      const dy = prev ? e.clientY - prev.y : 0;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };

      if (isUiBlockingControls()) return;

      if (rightDraggingRef.current && !state.panicActive) {
        state.adjustOrbit(-dx * 0.0055, dy * 0.0038);
        return;
      }

      if (leftDraggingRef.current && drag?.id === e.pointerId) {
        let aimDx = dx;
        if (drag.mode === 'undecided') {
          const x = e.clientX - drag.x,
            y = e.clientY - drag.y;
          if (
            (Math.abs(x) >= 3 && Math.abs(x) > Math.abs(y) * 0.55) ||
            y < -12 ||
            state.isCharging
          ) {
            drag.mode = 'aim';
            aimDx = x;
          } else if (y > 24) {
            drag.mode = 'pull';
            startUiSwingCharge(pullPower(y));
          } else return;
        }
        if (drag.mode === 'pull') {
          if (!state.isCharging) return;
          const value = pullPower(e.clientY - drag.y);
          if (value < 0.02) state.setSwingPower(0);
          else setManualBarPower(value);
          return;
        }
        if (!state.ballMoving && !state.isCharging && !state.actNaturalBanner) {
          state.adjustAim(-aimDx * 0.0046);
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
      if (
        state.phase !== 'playing' ||
        state.ballMoving ||
        state.isCharging ||
        state.actNaturalBanner
      ) {
        return;
      }
      e.preventDefault();
      const dir = Math.sign(e.deltaY);
      state.adjustAim(-dir * 0.009);
    };

    const onBlur = () => {
      drag = null;
      keysRef.current.clear();
      leftDraggingRef.current = false;
      rightDraggingRef.current = false;

      manualBarOverride = false;
      chargingSpaceRef.current = false;
      cancelSwingCharge();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onMouseDown);
    window.addEventListener('pointerup', onMouseUp);
    window.addEventListener('pointercancel', onBlur);
    window.addEventListener('pointermove', onMouseMove);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('blur', onBlur);

    const unsubscribe = useGameStore.subscribe((s, prev) => {
      if (
        (s.paused && !prev.paused) ||
        s.phase !== prev.phase ||
        s.holeResetNonce !== prev.holeResetNonce
      )
        onBlur();
    });
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = useGameStore.getState();
      const keys = keysRef.current;

      if (
        state.phase === 'playing' &&
        !state.paused &&
        state.ready &&
        useSessionStore.getState().activeModal === 'none'
      ) {
        if (!state.ballMoving && !state.actNaturalBanner) {
          const leftHeld = keys.has('KeyA') || keys.has('ArrowLeft');
          const rightHeld = keys.has('KeyD') || keys.has('ArrowRight');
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
          const next = timedPower();
          if (prev < SWING_ZONES.chunkEnd && next >= SWING_ZONES.chunkEnd) {
            soundEngine.playZoneTick('sweet');
          } else if (prev <= SWING_ZONES.sweetEnd && next > SWING_ZONES.sweetEnd) {
            soundEngine.playZoneTick('skull');
          }
          if (prev !== next) state.setSwingPower(next);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      unsubscribe();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onMouseDown);
      window.removeEventListener('pointerup', onMouseUp);
      window.removeEventListener('pointercancel', onBlur);
      window.removeEventListener('pointermove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
}
