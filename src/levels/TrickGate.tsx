import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { GATES } from '../game/tricks';
import { useGameStore } from '../game/useGameStore';

export function TrickGate({ hole }: { hole: number }) {
  const gate = GATES[hole];
  const used = useGameStore((s) => s.tricks.includes('Air express') && s.ballMoving);
  if (!gate) return null;
  return (
    <RigidBody
      type="fixed"
      position={gate.center}
      rotation={[0, gate.yaw, 0]}
      colliders={false}
      userData={{ kind: 'gate' }}
    >
      <CuboidCollider sensor args={[0.54, 0.54, 0.11]} />
      <group visible={!used}>
        <mesh>
          <torusGeometry args={[0.65, 0.074, 10, 48]} />
          <meshBasicMaterial color="#ed5c14" />
        </mesh>
        <mesh position={[0, 0, 0.037]}>
          <torusGeometry args={[0.65, 0.056, 10, 48]} />
          <meshBasicMaterial color="#ffe235" />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[0.09, 0.15, 0.16]} />
              <meshBasicMaterial color="#fffde4" />
            </mesh>
          </group>
        ))}
      </group>
    </RigidBody>
  );
}

// Decorative chevrons are kept outside the deck's automatic collider.
export function RampArrows({ height }: { height: number }) {
  return (
    <group position={[0, height, 0]}>
      {[-0.24, 0, 0.24].map((z) => (
        <group key={z} position={[0, 0, z]}>
          {[-1, 1].map((d) => (
            <mesh key={d} position={[d * 0.15, 0, 0]} rotation={[0, -d * 0.44, 0]}>
              <boxGeometry args={[0.36, 0.009, 0.078]} />
              <meshBasicMaterial color="#ffdc29" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
