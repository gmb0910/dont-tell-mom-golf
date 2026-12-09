import React, { useMemo } from 'react';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

let sunbeamTexCache: THREE.CanvasTexture | null = null;

function getSunbeamTexture(): THREE.CanvasTexture {
  if (sunbeamTexCache) return sunbeamTexCache;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, 'rgba(255, 249, 219, 0.52)');
  grad.addColorStop(0.35, 'rgba(254, 243, 199, 0.28)');
  grad.addColorStop(0.78, 'rgba(254, 243, 199, 0.08)');
  grad.addColorStop(1.0, 'rgba(254, 243, 199, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  // Soft horizontal edge fade so crossed planes look volumetric with zero hard seams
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
 * Volumetric sunlit window shaft with crossed soft-alpha planes + floating dust motes.
 */
export const SunbeamShaft: React.FC<SunbeamShaftProps> = ({
  position,
  rotation = [0, 0, -0.58],
  width = 2.0,
  height = 1.4,
  length = 4.2,
  color = '#fef3c7',
  opacity = 0.24,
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
      <Sparkles
        position={[0, -length * 0.45, 0]}
        count={22}
        scale={[width * 0.9, length * 0.78, height * 0.9]}
        size={1.6}
        speed={0.22}
        opacity={0.55}
        color="#fffbeb"
      />
    </group>
  );
};

/**
 * Procedural Studio IBL Environment + selective HDR Bloom & subtle Cinema Vignette.
 * Zero external HDRI files required!
 */
export const SceneEnvironment: React.FC<{ holeIndex: number }> = ({ holeIndex }) => {
  const accentColor = holeIndex === 0 ? '#fde68a' : holeIndex === 1 ? '#fed7aa' : '#e0f2fe';

  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={0.72}>
        {/* Warm sunlit window softbox on the left */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#fff4d4"
          scale={[6, 4, 1]}
          position={[-7, 3, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        {/* Warm overhead room light panel */}
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#fffbeb"
          scale={[8, 8, 1]}
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Cool daylight sky fill from the right */}
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#bae6fd"
          scale={[7, 4, 1]}
          position={[7, 3.5, -1]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        {/* Warm hardwood / carpet floor bounce */}
        <Lightformer
          form="rect"
          intensity={0.85}
          color={accentColor}
          scale={[10, 10, 1]}
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.95}
          intensity={0.42}
          radius={0.65}
        />
        <Vignette eskil={false} offset={0.28} darkness={0.28} />
      </EffectComposer>
    </>
  );
};
