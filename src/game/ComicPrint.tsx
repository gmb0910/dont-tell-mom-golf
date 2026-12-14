import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import * as THREE from 'three';

// Print the whole room in one pass. Depth discontinuities get heavy silhouette
// lines. Creases and contrasts inside each silhouette get a finer second line.
const fragmentShader = /* glsl */ `
  uniform sampler2D art;
  uniform sampler2D depthMap;
  uniform mat4 unproject;
  uniform vec2 pixel;
  uniform float nearPlane;
  uniform float farPlane;
  uniform float night;
  varying vec2 uv0;

  float distanceAt(vec2 p) {
    float d = texture2D(depthMap,p).r;
    return nearPlane*farPlane / (farPlane-d*(farPlane-nearPlane));
  }
  vec3 rgb(vec2 p) {
    return sqrt(max(texture2D(art,p).rgb,vec3(0.)));
  }
  float stroke(vec2 offset,float z,vec3 c) {
    float a=distanceAt(uv0+offset);
    float b=distanceAt(uv0-offset);
    float crease = abs(a+b-2.*z)/z;
    vec3 diff = abs(rgb(uv0+offset)+rgb(uv0-offset)-2.*c);
    return max(smoothstep(.012,.088,crease), .62*smoothstep(.29,.95,length(diff)));
  }
  void main() {
    vec3 raw=rgb(uv0);
    float z=distanceAt(uv0);
    vec2 line = pixel*1.05;
    float edge=max(stroke(vec2(line.x,0.),z,raw),stroke(vec2(0.,line.y),z,raw));
    vec4 point=unproject*vec4(uv0*2.-1.,texture2D(depthMap,uv0).r*2.-1.,1.);
    vec3 world=point.xyz/point.w;

    // World-space window light stays anchored as the player orbits the ball.
    float u=world.z+.39*world.x+.34*world.y;
    float v=world.x+1.78*world.y;
    float sun=(1.-smoothstep(1.45,1.56,abs(u-.55))) *
              (1.-smoothstep(2.63,2.86,abs(v+1.25))) *
              smoothstep(.045,.102,abs(u-.55)) * smoothstep(.055,.14,abs(v+1.25));
    sun*=1.-night;
    vec3 c=raw*raw;
    c*=mix(vec3(1.),vec3(.87,1.04,1.66),night);
    c*=vec3(1.06,.91,.81)+sun*vec3(1.18,.78,.29);
    c+=sun*vec3(.085,.042,.004);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    c=gl_FragColor.rgb;
    float l=dot(c,vec3(.25,.60,.15));
    c=mix(vec3(l),c,1.16);
    c=c*1.08-.044 + vec3(-.025,.035,.085)*(1.-smoothstep(.07,.68,l));
    // Coarse printed dots in the shadows and corners, quiet around the aim line.
    vec2 p=gl_FragCoord.xy;
    vec2 dots=fract(mat2(.866,.5,-.5,.866)*p/4.)-.5;
    float shade=1.-smoothstep(.12,.61,l);
    float corner=smoothstep(.28,.72,length(uv0-.5));
    c*=1.-.17*corner;
    c*=1.-(.22*shade+.105*corner)*(1.-smoothstep(.16,.36,length(dots)));
    vec3 ink=vec3(.033,.073,.105);
    c=mix(c,ink,edge*.94);
    gl_FragColor=vec4(max(c,ink*.65),1.);
  }
`;

export function ComicPrint({ night }: { night: boolean }) {
  const gl = useThree((s) => s.gl);
  const pass = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: gl.extensions.has('EXT_color_buffer_float')
        ? THREE.HalfFloatType
        : THREE.UnsignedByteType,
      depthTexture: new THREE.DepthTexture(1, 1),
    });
    const uniforms = {
      art: { value: target.texture },
      depthMap: { value: target.depthTexture },
      unproject: { value: new THREE.Matrix4() },
      pixel: { value: new THREE.Vector2() },
      night: { value: 0 },
      nearPlane: { value: 0.1 },
      farPlane: { value: 70 },
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
    });
    return {
      target,
      uniforms,
      material,
      quad: new FullScreenQuad(material),
      size: new THREE.Vector2(),
    };
  }, [gl]);
  useEffect(
    () => () => {
      pass.quad.dispose();
      pass.target.dispose();
      pass.material.dispose();
    },
    [pass],
  );
  useFrame(({ scene, camera }) => {
    const { target, quad, uniforms, size } = pass;
    gl.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    uniforms.night.value = night ? 1 : 0;
    uniforms.nearPlane.value = camera.near;
    uniforms.farPlane.value = camera.far;
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    uniforms.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    gl.setRenderTarget(null);
    quad.render(gl);
  }, 1);
  return null;
}
