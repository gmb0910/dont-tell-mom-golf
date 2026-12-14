import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import { Material, Mesh, Vector3 } from 'three';
import { liveBallPos } from './liveBall';

// Keep the geometry and collisions intact, even if the ball rests under a bed.
// Use Rapier’s spatial index instead of intersecting every triangle in the room.
export function Cutaway() {
  const { world, rapier, rigidBodyStates } = useRapier();
  const direction = useRef(new Vector3());
  const faded = useRef(
    new Map<Material, Pick<Material, 'opacity' | 'transparent' | 'depthWrite'>>(),
  );
  const occluding = useRef(new Set<Material>());
  useFrame(({ camera }) => {
    occluding.current.clear();
    direction.current.subVectors(liveBallPos, camera.position);
    const ray = new rapier.Ray(camera.position, direction.current);
    world.intersectionsWithRay(
      ray,
      0.995,
      true,
      (hit) => {
        const body = hit.collider.parent();
        if (!body) return true;
        const root = rigidBodyStates.get(body.handle)?.object;
        if (!root || root.userData.kind === 'floor') return true;
        root.traverse((obj) => {
          if (!(obj instanceof Mesh)) return;
          for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) {
            occluding.current.add(mat);
            if (faded.current.has(mat)) continue;
            const { opacity, transparent, depthWrite } = mat;
            faded.current.set(mat, { opacity, transparent, depthWrite });
            mat.transparent = true;
            mat.needsUpdate = true;
            mat.opacity = Math.min(0.11, opacity);
            mat.depthWrite = false;
          }
        });
        return true;
      },
      rapier.QueryFilterFlags.EXCLUDE_DYNAMIC | rapier.QueryFilterFlags.EXCLUDE_SENSORS,
    );
    for (const [mat, original] of faded.current) {
      if (occluding.current.has(mat)) continue;
      Object.assign(mat, original);
      mat.needsUpdate = true;
      faded.current.delete(mat);
    }
  });
  return null;
}
