import { useEffect, useRef } from 'react';
import { useGameStore } from './useGameStore';
import { useSessionStore } from './useSessionStore';
import { computeShotVelocity } from './ballistic';
import { soundEngine } from '../audio/soundEngine';

function isUiBlockingControls(): boolean {
  if (useSessionStore.getState().activeModal !== 'none') return true;
  const active = document.activeElement as HTMLElement | null;
  if (!active) return false;
  const tag = active.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable;
}

export function startUiSwingCharge() {
  if (isUiBlockingControls()) return;
  const state = useGameStore.getState();
  if (state.phase !== 'playing' || state.ballMoving || state.actNaturalBanner) return;
  soundEngine.unlock();
  state.setTopDownPeek(false);
  state.setCharging(true);
  state.setSwingPower(0.05);
}

export function releaseUiSwingCharge() {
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
 * Global keyboard & mouse controller:
 * - Horizontal mouse move or A/D / ArrowLeft-Right rotates aimYaw around ball
 * - Hold Right-Click drag or Q/E (when not in panic mode) orbits camera around room
 * - Hold Tab (or click Peek) for elevated top-down room overview
 * - Hold Left-Click (on canvas) or Space charges the Hold-and-Snap swing meter; release fires shot
 * - Keys 1-4 select clubs; F triggers Act Natural; R resets ball to last safe lie
 */
export function useControls() {
  const keysRef = useRef<Set<string>>(new Set());
  const rightDraggingRef = useRef(false);
  const lastMouseRef = useRef<{ x: number; y: number } | null>(null);
  const chargeDirRef = useRef<1 | -1>(1);
  const chargingSourceRef = useRef<'mouse' | 'space' | null>(null);

  useEffect(() => {
    const startCharge = (source: 'mouse' | 'space') => {
      if (isUiBlockingControls()) return;
      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.ballMoving || state.actNaturalBanner) return;
      if (chargingSourceRef.current) return;
      soundEngine.unlock();
      chargingSourceRef.current = source;
      chargeDirRef.current = 1;
      state.setTopDownPeek(false);
      state.setCharging(true);
      state.setSwingPower(0.05);
    };

    const releaseCharge = (source: 'mouse' | 'space') => {
      if (chargingSourceRef.current !== source) return;
      chargingSourceRef.current = null;
      releaseUiSwingCharge();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isUiBlockingControls()) return;
      const code = e.code;
      keysRef.current.add(code);

      const state = useGameStore.getState();
      if (state.phase !== 'playing') return;

      if (code === 'Digit1') state.selectClub('putter');
      else if (code === 'Digit2') state.selectClub('wedge');
      else if (code === 'Digit3') state.selectClub('iron');
      else if (code === 'Digit4') state.selectClub('driver');
      else if (code === 'KeyF') {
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
          startCharge('space');
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
      if (e.code === 'Space') {
        releaseCharge('space');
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
        rightDraggingRef.current = true;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
      } else if (e.button === 0) {
        startCharge('mouse');
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 2) {
        rightDraggingRef.current = false;
      } else if (e.button === 0) {
        releaseCharge('mouse');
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

      // Ignore sudden huge jump when cursor re-enters viewport
      if (Math.abs(dx) > 120 || Math.abs(dy) > 120) return;

      if (rightDraggingRef.current) {
        state.adjustOrbit(-dx * 0.0065, dy * 0.0045);
        return;
      }

      // Smooth horizontal mouse aiming over canvas when ready to shoot
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'CANVAS' && !state.ballMoving && !state.isCharging && !state.actNaturalBanner) {
        if (Math.abs(dx) > 0) {
          state.adjustAim(-dx * 0.0042);
        }
      }
    };

    const onBlur = () => {
      keysRef.current.clear();
      rightDraggingRef.current = false;
      chargingSourceRef.current = null;
      useGameStore.getState().setCharging(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('blur', onBlur);

    // Continuous 60fps loop for keyboard aiming, Q/E orbit, and Hold-and-Snap meter progression
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = useGameStore.getState();
      const keys = keysRef.current;

      if (state.phase === 'playing') {
        // Keyboard aiming (A/D or Left/Right)
        if (!state.ballMoving && !state.actNaturalBanner) {
          if (keys.has('KeyA') || keys.has('ArrowLeft')) {
            state.adjustAim(dt * 1.75);
          }
          if (keys.has('KeyD') || keys.has('ArrowRight')) {
            state.adjustAim(-dt * 1.75);
          }
        }

        // Q/E camera orbit (only when not in panic mode!)
        if (!state.panicActive) {
          if (keys.has('KeyQ')) {
            state.adjustOrbit(dt * 1.8, 0);
          }
          if (keys.has('KeyE')) {
            state.adjustOrbit(-dt * 1.8, 0);
          }
        }

        // Hold-and-Snap Swing Charge progression
        if (state.isCharging) {
          // Climbs 0 -> 1 in ~1.12s, then oscillates inside Skull Zone (0.85..1.0) so holding late stays Skull!
          let next = state.swingPower + dt * 0.88 * chargeDirRef.current;
          if (next >= 1) {
            next = 1;
            chargeDirRef.current = -1;
          } else if (chargeDirRef.current === -1 && next <= 0.84) {
            next = 0.84;
            chargeDirRef.current = 1;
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
      window.removeEventListener('blur', onBlur);
    };
  }, []);
}
