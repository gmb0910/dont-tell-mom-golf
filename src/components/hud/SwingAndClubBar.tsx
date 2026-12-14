import { PointerEvent } from 'react';
import { Zap, X } from 'lucide-react';
import { useGameStore } from '../../game/useGameStore';
import { CLUBS, CLUB_ORDER, SWING_ZONES } from '../../game/constants';
import {
  cancelSwingCharge,
  releaseUiSwingCharge,
  setManualBarPower,
  startUiSwingCharge,
} from '../../game/useControls';

function fraction(e: PointerEvent<HTMLButtonElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  return (e.clientX - rect.left) / rect.width;
}

export function SwingAndClubBar() {
  const {
    phase,
    smash,
    lastShot,
    ready,
    ballMoving,
    isCharging,
    swingPower,
    selectClub,
    selectedClub,
    driverConfiscated,
    actNaturalBanner,
  } = useGameStore();
  if (smash?.replay || phase !== 'playing' || !ready || ballMoving || actNaturalBanner) return null;
  const last = lastShot?.club === selectedClub ? Math.round(lastShot.power * 100) : null;
  const power = Math.round(swingPower * 100);
  const hot = swingPower > SWING_ZONES.sweetEnd;
  const hold = (manual: boolean) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0 || !e.isPrimary || isCharging) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      startUiSwingCharge(manual ? fraction(e) : undefined);
    },
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      if (manual) setManualBarPower(fraction(e));
      releaseUiSwingCharge();
    },
    onPointerCancel: cancelSwingCharge,
    onContextMenu: (e: PointerEvent<HTMLButtonElement>) => e.preventDefault(),
  });
  return (
    <div className="controls">
      <div className="clubs hud-box" aria-label="Select club">
        {CLUB_ORDER.map((id) => (
          <button
            key={id}
            title={CLUBS[id].tagline}
            aria-pressed={selectedClub === id}
            disabled={id === 'driver' && driverConfiscated}
            onClick={() => selectClub(id)}
          >
            <kbd>{CLUBS[id].key}</kbd>
            {CLUBS[id].shortName}
          </button>
        ))}
      </div>
      <div className="shot hud-box">
        <button
          className="meter"
          aria-label="Drag to set power, release to swing"
          {...hold(true)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) setManualBarPower(fraction(e));
          }}
        >
          <span>
            {isCharging ? (hot ? 'Rocket!' : power + '% power') : 'Set power'}{' '}
            <small>
              {isCharging
                ? swingPower === 0
                  ? 'Cancel'
                  : 'Release to hit'
                : last !== null
                  ? 'Last ' + last + '%'
                  : 'Drag meter'}
            </small>
          </span>
          <div>
            {last !== null && <i className="previous" style={{ left: last + '%' }} />}
            <i style={{ left: power + '%' }} />
          </div>
        </button>
        <button className={'arcade swing' + (hot ? ' rocket' : '')} {...hold(false)}>
          <Zap fill="currentColor" /> Swing
        </button>
        {isCharging && (
          <button className="icon-btn cancel" aria-label="Cancel shot" onClick={cancelSwingCharge}>
            <X />
          </button>
        )}
      </div>
    </div>
  );
}
