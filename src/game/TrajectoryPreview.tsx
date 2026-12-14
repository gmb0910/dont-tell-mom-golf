import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from './useGameStore';
import { computeShotVelocity } from './ballistic';
import { BALL_RADIUS, bankVelocity, GATES, isInsideGate } from './tricks';
import { liveBallPos } from './liveBall';

const count = 36;
const identity = new THREE.Quaternion();

export function TrajectoryPreview() {
  const { world, rapier } = useRapier();
  const dots = useRef<THREE.InstancedMesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const visible = useGameStore(
    (s) => s.phase === 'playing' && !s.ballMoving && !s.actNaturalBanner,
  );
  const sphere = useMemo(() => new rapier.Ball(BALL_RADIUS * 0.86), [rapier]);
  const lastSample = useRef(-Infinity);
  const previousAim = useRef(NaN);
  const matrix = useMemo(() => new THREE.Matrix4(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const mesh = dots.current;
    if (!visible || !mesh || !ring.current) return;
    const {
      selectedClub,
      aimYaw,
      swingPower,
      isCharging,
      holeIndex,
      smash,
      lastShot,
      currentSurface,
    } = useGameStore.getState();
    // Keep the guide responsive while aiming, but avoid sweeping a stationary
    // path on every render just to pick up the occasional passing obstacle.
    if (
      !isCharging &&
      previousAim.current === aimYaw &&
      clock.elapsedTime - lastSample.current < 0.08
    )
      return;
    previousAim.current = aimYaw;
    lastSample.current = clock.elapsedTime;
    const preview = smash?.replay ?? (smash ? lastShot : null);
    const power = preview?.club === selectedClub ? preview.power : 0.6;
    const shot = computeShotVelocity(selectedClub, isCharging ? swingPower : power, aimYaw);
    const pos = liveBallPos.clone();
    ring.current.position.copy(pos);
    ring.current.position.y -= 0.032;
    const velocity = new THREE.Vector3(...shot.velocity);
    const rolling = velocity.y === 0;
    const gate = GATES[holeIndex];
    const dt = Math.min(0.067, 0.23 / Math.max(shot.speed, 0.01));
    let bank = false;
    let through = false;
    mesh.count = 0;
    // Sweep the path up to the first obstacle. Show one reflected wall bank;
    // moving objects are sampled at their current locations.
    for (let i = 0; i < count; i++) {
      if (rolling) {
        const drag = currentSurface === 'carpet' ? 0.88 : 0.34;
        const speed = velocity.length();
        if (speed < 0.3) break;
        velocity.multiplyScalar(Math.max(0, 1 - (drag + 0.95 / speed) * dt));
      } else velocity.y -= 4.905 * dt;
      const hit = world.castShape(
        pos,
        identity,
        velocity,
        sphere,
        0,
        dt,
        false,
        rapier.QueryFilterFlags.EXCLUDE_DYNAMIC,
      );
      pos.addScaledVector(velocity, hit?.time_of_impact ?? dt);
      if (!rolling) velocity.y -= 4.905 * dt;
      let end = false;
      if (hit) {
        const kind = (hit.collider.parent()?.userData as { kind?: string })?.kind;
        if (!bank && kind === 'wall') {
          const n = hit.normal1;
          const normal = new THREE.Vector3(n.x, n.y, n.z);
          const before = velocity.toArray();
          velocity.addScaledVector(normal, -1.775 * velocity.dot(normal));
          velocity.fromArray(bankVelocity(before, velocity.toArray()));
          pos.addScaledVector(velocity, 0.003);
          bank = true;
        } else {
          through = !!gate && kind === 'gate' && velocity.z < 0 && isInsideGate(pos, gate);
          end = true;
        }
      }
      const radius = end ? 0.075 : 0.033;
      matrix.makeScale(radius, radius, radius).setPosition(pos);
      mesh.setMatrixAt(mesh.count++, matrix);
      if (end) break;
    }
    color.set(
      through ? '#14ffd5' : shot.quality === 'skull' ? '#ff542b' : bank ? '#6befff' : '#fff8cf',
    );
    (mesh.material as THREE.MeshBasicMaterial).color.copy(color);
    (ring.current.material as THREE.MeshBasicMaterial).color.copy(color);
    mesh.instanceMatrix.needsUpdate = true;
  });
  if (!visible) return null;
  return (
    <>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.135, 0.158, 48]} />
        <meshBasicMaterial toneMapped={false} />
      </mesh>
      <instancedMesh ref={dots} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </>
  );
}
