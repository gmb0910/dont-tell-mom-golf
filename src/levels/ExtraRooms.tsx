import { useEffect, useMemo, useRef } from 'react';
import {
  BallCollider,
  CuboidCollider,
  CylinderCollider,
  RigidBody,
  useBeforePhysicsStep,
  type RapierRigidBody,
} from '@react-three/rapier';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { STEP, type Point } from '../game/tricks';
import {
  Block,
  Disc,
  Orb,
  Solid,
  Glass,
  Clubhouse,
  cream,
  gold,
  red,
  aqua,
  ink,
} from './Clubhouse';
import { RampArrows } from './TrickGate';

const sides = [-1, 1];
const colors = [red, gold, aqua, cream];
function Poster({
  word,
  c,
  p,
  width = 3.8,
}: {
  word: string;
  c: string;
  p: Point;
  width?: number;
}) {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 360;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1024, 360);
    ctx.fillStyle = '#0004';
    for (let x = 0; x < 1024; x += 12)
      for (let y = 0; y < 360; y += 12) {
        ctx.beginPath();
        ctx.arc(x + (y % 24) / 2, y, 1.5 + Math.abs(y - 180) / 65, 0, 7);
        ctx.fill();
      }
    ctx.translate(512, 180);
    ctx.beginPath();
    for (let i = 0; i < 46; i++) {
      let t = (i * Math.PI) / 23;
      let d = i % 2 ? 0.58 : 1;
      ctx.lineTo(490 * Math.cos(t) * d, 178 * Math.sin(t) * d);
    }
    ctx.closePath();
    ctx.lineWidth = 7;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.fill();
    ctx.rotate(-0.065);
    ctx.font = '200px Bangers, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 26;
    ctx.strokeText(word, 0, 19, 810);
    ctx.strokeText(word, 0, 6, 810);
    ctx.fillStyle = cream;
    ctx.fillText(word, 0, 6, 810);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [word, c]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <group position={p}>
      <Block p={[0, 0, 0]} s={[width + 0.09, width * 0.352 + 0.09, 0.06]} c={ink} />
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[width, width * 0.352]} />
        <meshBasicMaterial map={map} />
      </mesh>
    </group>
  );
}

// Use the same clock as the ball so pause and slow motion don't move an obstacle past it.
function useMotion(move: (body: RapierRigidBody, t: number) => void) {
  const ref = useRef<RapierRigidBody>(null);
  const time = useRef(0);
  useBeforePhysicsStep(() => {
    if (ref.current) move(ref.current, (time.current += STEP));
  });
  return ref;
}

function Laundry() {
  const rotor = useMotion((b, t) =>
    b.setNextKinematicRotation({ x: 0, y: Math.sin(t), z: 0, w: Math.cos(t) }),
  );
  return (
    <>
      <Poster word="SPIN CYCLE!" c={aqua} p={[-1, 2.78, -5.92]} />
      {[-3.8, -2.1, -0.4].map((x, i) => (
        <Solid key={x} p={[x, 0.85, -5.12]} s={[1.64, 1.7, 1.55]} c={cream}>
          <Disc p={[0, -0.1, 0.8]} r={0.645} h={0.11} c={aqua} face />
          <Disc p={[0, -0.1, 0.88]} r={0.54} h={0.08} c={ink} face />
          <Disc p={[-0.13, 0.04, 0.93]} r={0.3} h={0.02} c="#22596f" face />
          <Block p={[0, 0.64, 0.78]} s={[1.6, 0.32, 0.06]} c={colors[i]} />
          {[-0.52, -0.28].map((k) => (
            <Disc key={k} p={[k, 0.64, 0.83]} r={0.086} h={0.1} c={cream} face />
          ))}
          <Block p={[0.41, 0.64, 0.83]} s={[0.47, 0.16, 0.04]} c={ink} />
        </Solid>
      ))}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[4.36 * side, 2.9, 0.4]}
          rotation={[0, (-side * Math.PI) / 2, 0]}
        >
          <Block p={[0, 0, 0]} s={[6, 0.025, 0.025]} c={ink} />
          {colors.map((c, i) => (
            <group key={c} position={[i * 1.3 - 1.8, -0.63, 0]} rotation={[0, 0, 0.05 * (i - 1)]}>
              <Block p={[0, 0, 0]} s={[1, 1.35, 0.09]} c={c} />
              <Block p={[0, -0.5, 0.05]} s={[1, 0.083, 0.025]} c={cream} />
              {sides.map((x) => (
                <Block key={x} p={[x * 0.38, 0.66, 0.04]} s={[0.08, 0.24, 0.11]} c={gold} />
              ))}
            </group>
          ))}
        </group>
      ))}
      <RigidBody
        type="kinematicPosition"
        ref={rotor}
        colliders={false}
        position={[1.45, 0.36, -0.4]}
        userData={{ kind: 'bumper' }}
      >
        <CuboidCollider args={[1.55, 0.34, 0.26]} />
        <Block p={[0, 0, 0]} s={[3.1, 0.62, 0.52]} c={red} />
        {sides.map((x) => (
          <Block key={x} p={[x * 1.17, 0, 0]} s={[0.24, 0.65, 0.53]} c={cream} />
        ))}
        <Disc p={[0, 0, 0]} r={0.42} h={0.72} c={aqua} />
        <Disc p={[0, 0.38, 0]} r={0.34} h={0.05} c={gold} />
      </RigidBody>
      {[-3.8, 3.8].map((x, i) => (
        <Solid key={x} p={[x, 0.34, 1.7 - i * 4]} s={[1.28, 0.68, 1.1]} c={aqua}>
          <Block p={[0, 0.33, 0]} s={[1.34, 0.1, 1.15]} c={cream} />
          {colors.map((c, j) => (
            <Block
              key={j}
              p={[0, 0.47 + 0.155 * j, 0]}
              s={[1, 0.15, 0.71]}
              c={c}
              r={[0, 0.11 * j, 0]}
            />
          ))}
        </Solid>
      ))}
      <Glass p={[-2.85, 0.37, -2.3]} id="soap" name="Soap dispenser" c={red} />
    </>
  );
}

function Band() {
  return (
    <>
      <Poster word="NO SLEEP!" c={red} p={[0.4, 2.64, -5.92]} width={5} />
      {[-3.85, 3.85, -3.5, 3.5].map((x, i) => (
        <Solid
          key={x}
          p={[x, 1.18, i < 2 ? -4.87 : 0.45]}
          s={[1.26, 2.36, 1.1]}
          yaw={x < 0 ? 0.56 : -0.56}
          c={ink}
        >
          {[-0.52, 0.52].map((y) => (
            <group key={y} position={[0, y, 0.56]}>
              <Disc p={[0, 0, 0]} r={0.49} h={0.04} c={gold} face />
              <Disc p={[0, 0, 0.036]} r={0.44} h={0.06} c="#452138" face />
              <Disc p={[0, 0, 0.085]} r={0.21} h={0.06} c={ink} face />
            </group>
          ))}
        </Solid>
      ))}
      {(
        [
          [-0.7, 0.45],
          [-2, -3.55],
          [1.85, 1.1],
        ] as const
      ).map(([x, z], i) => (
        <RigidBody
          key={x}
          type="fixed"
          colliders={false}
          position={[x, 0.22, z]}
          userData={{ kind: 'drum' }}
        >
          <CylinderCollider sensor args={[0.22, 0.77]} />
          <Disc p={[0, 0, 0]} r={0.75} h={0.44} c={red} />
          {sides.map((s) => (
            <Disc key={s} p={[0, s * 0.19, 0]} r={0.77} h={0.06} c={gold} />
          ))}
          <Disc p={[0, 0.22, 0]} r={0.69} h={0.025} c={cream} />
          <Disc p={[0, 0.24, 0]} r={0.46} h={0.02} c={red} />
          <Disc p={[0, 0.26, 0]} r={0.26} h={0.02} c={cream} />
          {Array.from({ length: 10 }, (_, k) => (
            <Block
              key={k}
              p={[Math.sin(k * 0.628) * 0.75, 0, Math.cos(k * 0.628) * 0.75]}
              s={[0.055, 0.4, 0.055]}
              c={ink}
            />
          ))}
          {i > 0 && (
            <group position={[0.5, 0, -0.6]}>
              <Disc p={[0, 0.52, 0]} r={0.045} h={1.4} c={ink} />
              <Disc p={[0, 1.13, 0]} r={0.55} h={0.045} c={gold} />
              <Orb p={[0, 1.17, 0]} r={0.11} c={gold} />
            </group>
          )}
        </RigidBody>
      ))}
      <Solid p={[-0.3, 0.76, -5]} s={[2.4, 1.52, 1.24]} c="#471932">
        <Disc p={[0, 0, 0.66]} r={0.73} h={0.22} c={red} face />
        <Disc p={[0, 0, 0.78]} r={0.67} h={0.03} c={cream} face />
        <group position={[0, 0, 0.81]} rotation={[0, 0, -0.23]}>
          <Block p={[0.13, 0.08, 0]} s={[0.08, 0.81, 0.04]} c={ink} />
          <Block p={[0.25, 0.44, 0]} s={[0.29, 0.09, 0.04]} c={ink} />
          <Disc p={[-0.03, -0.26, 0]} r={0.2} h={0.05} c={ink} face />
        </group>
      </Solid>
      <Glass
        p={[1.37, 0.37, -2.8]}
        id="music"
        name="Battle of the Bands trophy"
        c={gold}
        cost={500}
      />
    </>
  );
}

function Sunroom() {
  return (
    <>
      <Poster word="GROW WILD!" c="#248559" p={[-1.55, 2.96, -5.92]} width={3} />
      <RigidBody
        type="fixed"
        colliders={false}
        userData={{ kind: 'water' }}
        position={[0, 0.015, 0]}
      >
        <CuboidCollider args={[3.45, 0.025, 1.36]} sensor />
        <Block p={[0, 0, 0]} s={[6.9, 0.024, 2.72]} c="#0b809b" />
        {sides.map((side) => (
          <Block key={side} p={[0, 0, side * 1.38]} s={[7, 0.05, 0.08]} c={cream} />
        ))}
        {[-3, -1.8, -0.7, 0.6, 2, 3].map((x, i) => (
          <group key={x} position={[x, 0.03, Math.sin(i * 4) * 0.82]}>
            <Disc p={[0, 0, 0]} r={0.33} h={0.015} c="#74ba34" />
            <Orb p={[0, 0.035, 0]} r={0.11} c="#ff91a1" scale={[1.2, 0.53, 1]} />
            <group position={[0.32, 0, i % 2 ? 0.56 : -0.56]} rotation={[0, i, 0]}>
              <Orb p={[0, 0, 0]} r={0.105} scale={[2.3, 0.28, 1]} c={red} />
              <Orb p={[0, 0, 0]} r={0.11} scale={[0.62, 0.32, 1]} c={cream} />
              <Block p={[0.24, 0, 0]} r={[0, 0.78, 0]} s={[0.15, 0.02, 0.15]} c={red} />
            </group>
          </group>
        ))}
      </RigidBody>
      {(
        [
          [-4, -4.8],
          [-4.36, 2.55],
          [0.65, -5],
          [2.15, -5],
          [4.25, -3.65],
          [3.7, 2.85],
          [2.5, 3.3],
        ] as const
      ).map(([x, z], i) => (
        <RigidBody type="fixed" colliders={false} position={[x, 0, z]} key={i}>
          <CylinderCollider args={[0.47, 0.56]} position={[0, 0.47, 0]} />
          <Disc p={[0, 0.42, 0]} r={0.5} h={0.84} c="#b94720" />
          <Disc p={[0, 0.82, 0]} r={0.57} h={0.2} c="#ff8735" />
          <Disc p={[0, 0.935, 0]} r={0.49} h={0.03} c="#552536" />
          {Array.from({ length: 7 }, (_, j) => (
            <group key={j} position={[0, 0.88, 0]} rotation={[0, j * 2.4, -1.02 + j * 0.118]}>
              <Orb
                p={[0, 0.53 + 0.09 * j, 0]}
                r={0.4}
                scale={[0.8, 2.05, 0.35]}
                c={['#198456', '#95bf35', '#095541'][j % 3]}
              />
            </group>
          ))}
          <Disc p={[0, 1.85, 0]} r={0.04} h={1.9} c="#138755" />
          <group position={[0, 2.76, 0]} rotation={[0, -x * 0.2, 0]}>
            {Array.from({ length: 7 }, (_, j) => (
              <Orb
                p={[0.3 * Math.sin(j * 0.898), 0.3 * Math.cos(j * 0.898), 0]}
                r={0.18}
                c={i % 2 ? red : gold}
                key={j}
              />
            ))}
            <Orb p={[0, 0, 0.09]} r={0.23} c="#773624" />
          </group>
        </RigidBody>
      ))}
      <Glass p={[-0.1, 0.37, -2.45]} id="sprayer" name="Antique plant mister" c={gold} />
    </>
  );
}

function Garage() {
  return (
    <>
      <Poster word="FULL THROTTLE" c={red} p={[-0.7, 2.7, -5.92]} width={4.75} />
      {sides.map((x) => (
        <Solid key={x} p={[x * 4.12, 0.82, -4.85]} s={[1.58, 1.64, 1.32]} c={red}>
          {[0, 1, 2, 3].map((i) => (
            <group key={i} position={[0, i * 0.36 - 0.52, 0.68]}>
              <Block p={[0, 0, 0]} s={[1.41, 0.32, 0.06]} c="#ac2c1e" />
              <Block p={[0, 0.06, 0.05]} s={[0.86, 0.075, 0.05]} c={cream} />
            </group>
          ))}
        </Solid>
      ))}
      <RigidBody
        type="fixed"
        position={[0.57, 0.117, 2.34]}
        rotation={[0, 0.468, 0]}
        colliders={false}
        userData={{ kind: 'kicker' }}
      >
        <CuboidCollider rotation={[0.24, 0, 0]} args={[0.68, 0.04, 0.6]} />
        <group rotation={[0.24, 0, 0]}>
          <Block p={[0, 0, 0]} s={[1.36, 0.08, 1.2]} c="#0065ae" />
          <RampArrows height={0.045} />
          {sides.map((x) => (
            <Block key={x} p={[x * 0.62, 0.04, 0]} s={[0.055, 0.02, 1.18]} c={cream} />
          ))}
        </group>
      </RigidBody>
      {[-3.66, -2.55, -1.44, -0.33, 0.78, 1.89, 3].map((x, i) => {
        const n = [4, 2, 1, 1, 2, 3, 5][i];
        return (
          <RigidBody
            key={x}
            type="fixed"
            colliders={false}
            position={[x, 0, 0]}
            userData={{ kind: 'bumper' }}
          >
            <CylinderCollider position={[0, 0.15 * n, 0]} args={[0.15 * n, 0.56]} />
            {Array.from({ length: n }, (_, j) => (
              <group position={[0, 0.15 + 0.3 * j, 0]} key={j}>
                <Disc p={[0, 0, 0]} r={0.55} h={0.29} c={ink} />
                <Disc p={[0, 0, 0]} r={0.56} h={0.055} c={j % 2 ? red : gold} />
                <Disc p={[0, 0.145, 0]} r={0.28} h={0.017} c="#49617b" />
              </group>
            ))}
          </RigidBody>
        );
      })}
      {[-3.5, -2.3, 3.45, 2.25].map((x) => (
        <RigidBody key={x} type="fixed" colliders={false} position={[x, 0, 2.45]}>
          <CylinderCollider args={[0.36, 0.23]} position={[0, 0.36, 0]} />
          <Block p={[0, 0.05, 0]} s={[0.68, 0.1, 0.68]} c={ink} />
          <mesh position={[0, 0.5, 0]} castShadow>
            <coneGeometry args={[0.29, 0.83, 12]} />
            <meshStandardMaterial color="#ff5d05" />
          </mesh>
          <Disc p={[0, 0.46, 0]} r={0.162} h={0.13} c={cream} />
        </RigidBody>
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <group key={i} position={[-4.25 + 0.5 * i, 0.007, -2.5]}>
          <Block p={[0, 0, 0]} s={[0.5, 0.01, 0.5]} c={i % 2 ? cream : ink} />
          <Block p={[0, 0, -0.5]} s={[0.5, 0.01, 0.5]} c={i % 2 ? ink : cream} />
        </group>
      ))}
      <Glass p={[1.24, 0.37, -3.97]} id="cup" name="Karting trophy" c={gold} />
    </>
  );
}

function Planet({ offset }: { offset: number }) {
  const ref = useMotion((b, t) =>
    b.setNextKinematicTranslation({
      x: 0.45 + Math.cos(t + offset) * 1.48,
      y: 0.68,
      z: -0.3 + Math.sin(t + offset) * 1.45,
    }),
  );
  return (
    <RigidBody
      type="kinematicPosition"
      ref={ref}
      position={[0.45, 0.68, 0]}
      colliders={false}
      userData={{ kind: 'bumper' }}
    >
      <BallCollider args={[0.66]} />
      <Orb p={[0, 0, 0]} r={0.66} c={offset ? red : aqua} />
      <mesh rotation={[1.21, 0.1, 0.24]}>
        <torusGeometry args={[0.86, 0.065, 8, 40]} />
        <meshBasicMaterial color={offset ? '#ffd137' : '#61ffed'} />
      </mesh>
    </RigidBody>
  );
}

function Space() {
  return (
    <>
      <Poster word="LIFT OFF!" c="#664599" p={[0.92, 2.97, -5.92]} width={3.4} />
      {Array.from({ length: 48 }, (_, i) => (
        <mesh
          key={i}
          position={[Math.sin(i * 74) * 4.85, 2.1 + 1.65 * Math.cos(i * 11), -5.95]}
          rotation={[0, 0, 0.785]}
        >
          <planeGeometry args={[i % 3 ? 0.055 : 0.11, i % 3 ? 0.055 : 0.11]} />
          <meshBasicMaterial color="#fff6bb" />
        </mesh>
      ))}
      {[-3.6, 3.48].map((x, i) => (
        <RigidBody
          key={x}
          position={[x, 0, i ? 0.9 : -3.5]}
          type="fixed"
          colliders={false}
          userData={{ kind: 'bumper' }}
        >
          <CylinderCollider args={[1.53, 0.58]} position={[0, 1.53, 0]} />
          <Disc p={[0, 1.36, 0]} r={0.56} h={2.06} c={cream} />
          <Disc p={[0, 0.51, 0]} r={0.58} h={0.32} c={red} />
          <Disc p={[0, 1.62, 0.51]} r={0.36} h={0.14} c={aqua} face />
          <Disc p={[0, 1.62, 0.61]} r={0.28} h={0.11} c={ink} face />
          <mesh position={[0, 2.91, 0]} castShadow>
            <coneGeometry args={[0.62, 1.07, 24]} />
            <meshStandardMaterial color={red} />
          </mesh>
          {sides.map((s) => (
            <Block
              key={s}
              p={[s * 0.59, 0.57, 0]}
              s={[0.32, 1.13, 0.2]}
              c={red}
              r={[0, 0, s * 0.31]}
            />
          ))}
        </RigidBody>
      ))}
      {Array.from({ length: 34 }, (_, i) => (
        <group
          key={i}
          position={[Math.sin(17 * i) * 4.68, 0.005, Math.cos(71 * i) * 5.6]}
          rotation={[0, i, 0]}
        >
          <Block p={[0, 0, 0]} s={[0.2, 0.003, 0.025]} c="#7d8ae7" />
          <Block p={[0, 0, 0]} s={[0.024, 0.002, 0.2]} c="#7d8ae7" />
        </group>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.45, 0.01, -0.3]}>
        <ringGeometry args={[1.435, 1.49, 64]} />
        <meshBasicMaterial color="#8cb5fc" />
      </mesh>
      <Planet offset={0} />
      <Planet offset={Math.PI} />
      <Glass p={[-0.62, 0.37, -3]} id="alien" name="Alien specimen jar" c="#97fa54" cost={700} />
    </>
  );
}

function Attic() {
  const ref = useMotion((b, t) => {
    const angle = 0.42 * Math.sin(t * 1.48);
    b.setNextKinematicRotation({ x: 0, y: 0, z: Math.sin(angle), w: Math.cos(angle) });
  });
  return (
    <>
      <group position={[0, 2.41, -5.79]}>
        <Disc p={[0, 0, 0]} r={1.37} h={0.3} c={ink} face />
        <Disc p={[0, 0, 0.15]} r={1.3} h={0.12} c={gold} face />
        <Disc p={[0, 0, 0.24]} r={1.16} h={0.1} c={cream} face />
        {Array.from({ length: 12 }, (_, i) => (
          <group rotation={[0, 0, (i * Math.PI) / 6]} key={i}>
            <Block p={[0, 1, 0.3]} s={[0.08, 0.19, 0.05]} c={ink} />
          </group>
        ))}
        <Block p={[-0.28, 0.21, 0.32]} s={[0.1, 0.82, 0.06]} c={ink} r={[0, 0, 0.94]} />
        <Block p={[0.39, 0.25, 0.34]} s={[0.09, 1, 0.05]} c={red} r={[0, 0, -1]} />
        <Disc p={[0, 0, 0.42]} r={0.14} h={0.11} c={gold} face />
      </group>
      {[-4, 0, 4].map((z) => (
        <group key={z} position={[0, 3.64, z]}>
          <Block p={[0, 0, 0]} s={[10, 0.44, 0.36]} c="#532119" />
          {sides.map((s) => (
            <Block
              key={s}
              p={[s * 4.2, -0.8, 0]}
              s={[0.34, 2.37, 0.34]}
              r={[0, 0, -s * 0.79]}
              c="#642814"
            />
          ))}
        </group>
      ))}
      <RigidBody
        type="kinematicPosition"
        position={[0, 3.56, 0]}
        ref={ref}
        colliders={false}
        userData={{ kind: 'bumper' }}
      >
        <CuboidCollider position={[0, -1.43, 0]} args={[0.083, 1.43, 0.08]} />
        <CylinderCollider
          position={[0, -2.76, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          args={[0.26, 0.77]}
        />
        <Block p={[0, -1.45, 0]} s={[0.166, 2.9, 0.16]} c={gold} />
        <Disc p={[0, 0, 0]} r={0.32} h={0.43} c={gold} face />
        <Disc p={[0, -2.76, 0]} r={0.77} h={0.48} c={gold} face />
        <Disc p={[0, -2.76, 0.25]} r={0.67} h={0.06} c={ink} face />
        <Disc p={[0, -2.76, 0.3]} r={0.59} h={0.07} c={red} face />
        <Block p={[0, -2.76, 0.38]} s={[0.55, 0.55, 0.1]} r={[0, 0, 0.785]} c={gold} />
        <Disc p={[0, -2.76, 0.44]} r={0.12} h={0.06} c={ink} face />
      </RigidBody>
      {sides.flatMap((s) =>
        [-4.65, -2.7, 1.42, 3.62].map((z, i) => (
          <Solid
            key={s + ':' + z}
            p={[s * (i % 2 ? 3.98 : 3.24), 0.63, z]}
            s={[1.78, 1.26, 1.51]}
            c="#ad5b2b"
            yaw={s * 0.15}
          >
            {sides.map((x) => (
              <Block key={x} p={[x * 0.65, 0, 0]} s={[0.15, 1.29, 1.55]} c="#692a18" />
            ))}
            <Block p={[0, 0, 0.76]} s={[2, 0.13, 0.06]} c="#f9ab53" r={[0, 0, -0.58]} />
            {Array.from({ length: 1 + ((i * 3) % 5) }, (_, j) => (
              <Block
                key={j}
                p={[0, 0.75 + j * 0.22, 0]}
                s={[1.2, 0.21, 0.8]}
                r={[0, j * 0.17, 0]}
                c={colors[(i + j) % 4]}
              />
            ))}
          </Solid>
        )),
      )}
      <Glass p={[-1.5, 0.37, -2.66]} id="relic" name="Family heirloom" c="#475cc5" cost={1100} />
      <Glass p={[1.5, 0.37, -2.66]} id="relic2" name="Matching heirloom" c="#475cc5" cost={1100} />
    </>
  );
}

const rooms = [Laundry, Band, Sunroom, Garage, Space, Attic];
export function ExtraRooms({ hole }: { hole: number }) {
  const Props = rooms[hole - 3];
  return (
    <Clubhouse hole={hole}>
      <Props />
    </Clubhouse>
  );
}
