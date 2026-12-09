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

// Shared UI hold state so HUD buttons can drive smooth continuous aim & direct power bar dragging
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
 * Ergonomic, zero-drift golf controls:
 * - Aim smoothly via Right-Click Drag, Scroll Wheel, A/D or Left/Right Arrows (ramps from fine to normal; Shift = micro-aim), or HUD < / > buttons
 * - Press [C] to snap aim straight toward the Cup
 * - Hold Left-Click (on canvas), Space, or the SWING button for a smooth ping-pong Hold-and-Snap sweep (or click/drag directly on the Power Bar!)
 * - Press Esc or Right-Click while charging to cancel the shot cleanly
 * - Q/E orbits camera around the room; Tab toggles Top-Down Room Peek
 * - Keys 1-4 select clubs; F triggers Act Natural; R resets ball to last safe lie
 */
export function useControls() {
  const keysRef = useRef<Set<string>>(new Set());
  const rightDraggingRef = useRef(false);
  const lastMouseRef = useRef<{ x: number; y: number } | null>(null);
  const chargeDirRef = useRef<1 | -1>(1);
  const chargingSourceRef = useRef<'mouse' | 'space' | null>(null);
  const aimHoldSecondsRef = useRef(0);

  useEffect(() => {
    const startCharge = (source: 'mouse' | 'space') => {
      if (isUiBlockingControls()) return;
      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.ballMoving || state.actNaturalBanner) return;
      if (chargingSourceRef.current) return;
      soundEngine.unlock();
      chargingSourceRef.current = source;
      chargeDirRef.current = 1;
      manualBarOverride = false;
      state.setTopDownPeek(false);
      state.setCharging(true);
      state.setSwingPower(0.04);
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

      if (code === 'Escape' && state.isCharging) {
        e.preventDefault();
        chargingSourceRef.current = null;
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
        // Right-click while charging cleanly cancels the shot!
        if (state.isCharging) {
          chargingSourceRef.current = null;
          cancelSwingCharge();
          return;
        }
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

      if (Math.abs(dx) > 120 || Math.abs(dy) > 120) return;

      // Deliberate Right-Click Drag: rotates AIM smoothly when ball is resting (or orbits room if ball is moving / Shift held)
      if (rightDraggingRef.current) {
        if (!state.ballMoving && !state.isCharging && !state.actNaturalBanner && !e.shiftKey) {
          state.adjustAim(-dx * 0.0042);
          state.adjustOrbit(0, dy * 0.0032);
        } else if (!state.panicActive) {
          state.adjustOrbit(-dx * 0.0055, dy * 0.0038);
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
      // Fine scroll-wheel aiming: crisp 2.2 deg nudges per detent
      const dir = Math.sign(e.deltaY);
      state.adjustAim(-dir * 0.038);
    };

    const onBlur = () => {
      keysRef.current.clear();
      rightDraggingRef.current = false;
      uiAimDir = 0;
      manualBarOverride = false;
      chargingSourceRef.current = null;
      useGameStore.getState().setCharging(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('blur', onBlur);

    // Continuous 60fps loop for precision aiming, Q/E orbit, and smooth ping-pong Hold-and-Snap power
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = useGameStore.getState();
      const keys = keysRef.current;

      if (state.phase === 'playing') {
        // Precision aiming (A/D, Left/Right Arrows, or continuous HUD < / > hold)
        if (!state.ballMoving && !state.actNaturalBanner) {
          const leftHeld = keys.has('KeyA') || keys.has('ArrowLeft') || uiAimDir === 1;
          const rightHeld = keys.has('KeyD') || keys.has('ArrowRight') || uiAimDir === -1;
          const fineMode = keys.has('ShiftLeft') || keys.has('ShiftRight');

          if (leftHeld || rightHeld) {
            aimHoldSecondsRef.current = Math.min(1, aimHoldSecondsRef.current + dt);
            // Starts ultra-fine (0.42 rad/s) for surgical cup alignment, ramps smoothly to 1.15 rad/s when held
            const speed = fineMode
              ? 0.28
              : 0.42 + Math.min(1, aimHoldSecondsRef.current / 0.42) * 0.73;
            const sign = (leftHeld ? 1 : 0) - (rightHeld ? 1 : 0);
            if (sign !== 0) {
              state.adjustAim(sign * dt * speed);
            }
          } else {
            aimHoldSecondsRef.current = 0;
          }
        }

        // Q/E camera orbit around the room (only when not in panic mode)
        if (!state.panicActive) {
          if (keys.has('KeyQ')) {
            state.adjustOrbit(dt * 1.45, 0);
          }
          if (keys.has('KeyE')) {
            state.adjustOrbit(-dt * 1.45, 0);
          }
        }

        // Smooth rhythmic ping-pong Hold-and-Snap swing sweep (0.52/s; bounces cleanly back through Green!)
        if (state.isCharging && !manualBarOverride) {
          let next = state.swingPower + dt * 0.52 * chargeDirRef.current;
          if (next >= 1) {
            next = 1;
            chargeDirRef.current = -1;
          } else if (chargeDirRef.current === -1 && next <= SWING_ZONES.chunkEnd) {
            next = SWING_ZONES.chunkEnd;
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
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
}
