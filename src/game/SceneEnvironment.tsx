import React, { useMemo } from 'react';
import * as THREE from 'three';

let sunbeamTexCache: THREE.CanvasTexture | null = null;
let sunPoolTexCache: THREE.CanvasTexture | null = null;

function getSunbeamTexture(): THREE.CanvasTexture {
  if (sunbeamTexCache) return sunbeamTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, 'rgba(255, 249, 219, 0.45)');
  grad.addColorStop(0.35, 'rgba(254, 243, 199, 0.22)');
  grad.addColorStop(0.8, 'rgba(254, 243, 199, 0.06)');
  grad.addColorStop(1.0, 'rgba(254, 243, 199, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
  hGrad.addColorStop(0.25, 'rgba(255,255,255,1)');
  hGrad.addColorStop(0.75, 'rgba(255,255,255,1)');
  hGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  sunbeamTexCache = tex;
  return tex;
}

function getSunPoolTexture(): THREE.CanvasTexture {
  if (sunPoolTexCache) return sunPoolTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 256);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, 'rgba(255, 250, 224, 0.95)');
  grad.addColorStop(0.65, 'rgba(254, 243, 199, 0.65)');
  grad.addColorStop(1.0, 'rgba(254, 243, 199, 0.0)');

  // 4-pane window light patch
  ctx.fillStyle = grad;
  ctx.fillRect(22, 24, 96, 96);
  ctx.fillRect(138, 24, 96, 96);
  ctx.fillRect(22, 136, 96, 96);
  ctx.fillRect(138, 136, 96, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  sunPoolTexCache = tex;
  return tex;
}

export interface SunbeamShaftProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  length?: number;
  color?: string;
  opacity?: number;
}

/**
 * Lightweight zero-particle volumetric sunlit window shaft (crossed soft-alpha planes).
 */
export const SunbeamShaft: React.FC<SunbeamShaftProps> = ({
  position,
  rotation = [0, 0, -0.58],
  width = 2.0,
  height = 1.4,
  length = 4.0,
  color = '#fef3c7',
  opacity = 0.2,
}) => {
  const tex = useMemo(() => getSunbeamTexture(), []);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, -length / 2, 0]}>
        <planeGeometry args={[width, length]} />
        <meshBasicMaterial
          map={tex}
          color={color}
          transparent
          opacity={opacity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -length / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[height, length]} />
        <meshBasicMaterial
          map={tex}
          color={color}
          transparent
          opacity={opacity * 0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

/**
 * Crisp 4-pane window sunlight patch projected across the floor (zero shadow-pass cost!).
 */
export const FloorSunPool: React.FC<{
  position: [number, number, number];
  size?: [number, number];
  rotationY?: number;
  color?: string;
  opacity?: number;
}> = ({ position, size = [3.2, 2.4], rotationY = 0, color = '#fffbeb', opacity = 0.28 }) => {
  const tex = useMemo(() => getSunPoolTexture(), []);

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, rotationY]}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={tex}
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
};
