import { useRef } from 'react';
import { CuboidCollider, RigidBody, useBeforePhysicsStep } from '@react-three/rapier';
import { cascade, STEP, type Point } from '../game/tricks';
import { DestructibleProp } from '../game/DestructibleProp';
import { useGameStore } from '../game/useGameStore';
import { Block, Disc, cream, gold, ink, red, aqua } from './Clubhouse';

type Rack = { p: Point; yaw: number; name: string; color: string; cost: number };
// In the bedroom, a drive up the right side banks off the tray into the
// ceramics. In the kitchen a skimmer can clean out the stack before the stairs.
const racks: Rack[] = [
  { p: [-1.52, 0.012, 1.28], yaw: 0.44, name: 'Piggy bank', color: '#ff607a', cost: 35 },
  { p: [1.76, 0, -1.43], yaw: -0.54, name: 'Fine china', color: '#3477dd', cost: 95 },
  { p: [-0.87, 3.02, 4.13], yaw: 0.18, name: 'Coffee mug', color: red, cost: 18 },
  { p: [2.18, 0, -2.62], yaw: 0.05, name: 'Scented candle', color: '#9a64ce', cost: 32 },
  { p: [-0.9, 0, -2.21], yaw: -0.5, name: 'Souvenir mug', color: gold, cost: 22 },
  { p: [-2.15, 0, 1.92], yaw: 0.15, name: 'Planter', color: '#eb6423', cost: 45 },
  { p: [-2.9, 0, -1.68], yaw: 0.23, name: 'Enamel mug', color: aqua, cost: 28 },
  { p: [0.52, 0, -2.83], yaw: -0.4, name: 'Astro mug', color: '#6d64d6', cost: 49 },
  { p: [1.72, 0, 1.6], yaw: -0.18, name: 'Antique china', color: '#2774bd', cost: 130 },
];
const trays: Partial<Record<number, [Point, number]>> = {
  0: [[1.24, 0.5, 1.31], -0.97],
  1: [[-3.88, 0.5, 0.34], 1.23],
  3: [[-3.36, 0.5, -0.94], 1.05],
  5: [[4.26, 0.5, -1.13], -1.29],
  8: [[-2.05, 0.5, -0.2], 1.24],
};

function Tray({ p, yaw }: { p: Point; yaw: number }) {
  return (
    <RigidBody
      type="fixed"
      position={p}
      rotation={[0, yaw, 0]}
      colliders={false}
      userData={{ kind: 'tray' }}
    >
      <CuboidCollider args={[0.76, 0.5, 0.06]} restitution={1.22} friction={0.03} />
      <Block p={[0, 0, 0]} s={[1.52, 1, 0.1]} c={ink} />
      {[-1, 1].map((side) => (
        <group key={side} rotation={[0, side > 0 ? 0 : Math.PI, 0]}>
          <Block p={[0, 0, 0.05]} s={[1.45, 0.93, 0.03]} c="#bfdeec" />
          <Block p={[0, 0, 0.07]} s={[1.32, 0.79, 0.02]} c="#6996ac" />
          {[-0.34, 0, 0.34].map((x) => (
            <group key={x} position={[x, 0, 0.09]}>
              {[-1, 1].map((d) => (
                <Block
                  key={d}
                  p={[0, d * 0.118, 0]}
                  s={[0.1, 0.33, 0.015]}
                  r={[0, 0, d * side * Math.sign(yaw) * 0.63]}
                  c={gold}
                />
              ))}
            </group>
          ))}
        </group>
      ))}
    </RigidBody>
  );
}

function Stack({ hole }: { hole: number }) {
  const rack = racks[hole];
  const [x, y, z] = rack.p;
  const { yaw, name, color, cost } = rack;
  const pending = useRef<ReturnType<typeof cascade>>([]);
  const key = (slot: number) => 'h' + (hole + 1) + '-ceramic-' + slot;
  useBeforePhysicsStep(() => {
    if (!pending.current.length) return;
    for (const hit of pending.current) {
      hit.remaining -= STEP;
      if (hit.remaining <= 0) useGameStore.getState().recordDamage(name, cost, 9, key(hit.slot));
    }
    pending.current = pending.current.filter((hit) => hit.remaining > 0);
  });
  return (
    <>
      {[-0.245, 0.245, 0].map((offset, i) => {
        const pos: Point = [
          x + offset * Math.cos(yaw),
          y + 0.247 + (i === 2 ? 0.49 : 0),
          z - offset * Math.sin(yaw),
        ];
        const body = i === 2 ? cream : color;
        const trim = i === 2 ? color : cream;
        return (
          <DestructibleProp
            key={i}
            id={key(i)}
            name={name}
            cost={cost}
            noise={12}
            position={pos}
            rotation={[0, yaw, 0]}
            colliderHalfExtents={[0.221, 0.24, 0.22]}
            impactSpeedThreshold={2.6}
            soundType="ceramic"
            shardColors={[body, trim, gold]}
            shardCount={9}
            onSmash={(speed) => pending.current.push(...cascade(i, speed))}
          >
            {hole === 0 ? (
              <group>
                <mesh castShadow>
                  <sphereGeometry args={[0.24, 20, 14]} />
                  <meshStandardMaterial color={body} />
                </mesh>
                <Disc p={[0, -0.03, 0.226]} r={0.102} h={0.06} c="#f53b68" face />
                {[-1, 1].map((side) => (
                  <group key={side}>
                    <Disc p={[0.04 * side, -0.03, 0.26]} r={0.018} h={0.01} c={ink} face />
                    <Disc p={[0.11 * side, 0.062, 0.2]} r={0.026} h={0.03} c={ink} face />
                    <Block
                      p={[0.13 * side, 0.173, 0]}
                      s={[0.09, 0.11, 0.07]}
                      r={[0, 0, 0.34 * side]}
                      c={body}
                    />
                    <Block p={[0.1 * side, -0.202, 0]} s={[0.07, 0.08, 0.19]} c="#db3858" />
                  </group>
                ))}
                <Block p={[0, 0.24, 0]} s={[0.14, 0.01, 0.026]} c={ink} />
              </group>
            ) : (
              <>
                <Disc p={[0, 0, 0]} r={0.216} h={0.46} c={body} />
                <Disc p={[0, 0.222, 0]} r={0.228} h={0.04} c={gold} />
                <Disc p={[0, 0.243, 0]} r={0.192} h={0.004} c={hole === 3 ? cream : ink} />
                <Disc p={[0, -0.182, 0]} r={0.22} h={0.045} c={trim} />
                <Block p={[0, 0.015, 0.217]} s={[0.135, 0.135, 0.015]} r={[0, 0, 0.785]} c={trim} />
                {hole !== 3 && hole !== 5 && (
                  <mesh position={[(i === 0 ? -1 : 1) * 0.23, 0, 0]}>
                    <torusGeometry args={[0.109, 0.029, 8, 18]} />
                    <meshStandardMaterial color={body} />
                  </mesh>
                )}
              </>
            )}
          </DestructibleProp>
        );
      })}
    </>
  );
}

export function Mischief({ hole }: { hole: number }) {
  const tray = trays[hole];
  return (
    <>
      <Stack hole={hole} />
      {tray && <Tray p={tray[0]} yaw={tray[1]} />}
    </>
  );
}
