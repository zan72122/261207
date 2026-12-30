// Material for every rigid dynamic model (boats, drawbridge, parcels, doors ...), using the same 12 texture layers as the town.
// Attributes (tools/meshpack.py geo_mesh): position, normal, uv (already in tiles), aCol (rgb tint, a = layer), aX (x = emissive, y = light group+1 or 0, z = sway, w = free)
import * as THREE from 'three';
import { material, U } from './shared.js';
import { SHADOW_GLSL, SU } from './shadows.js';
export function dynMaterial(opts = {}) {
  const m = material({
    uniforms: { ...SU, uBaseY: { value: 0 }, uEmis: { value: 0 }, uEmisCol: { value: new THREE.Vector3(1.0, 0.56, 0.23) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uFade: { value: 1 }, uSway: { value: 0 }, ...(opts.uniforms || {}) },
    side: opts.side ?? THREE.DoubleSide, chunks: '',
    vert: /* glsl */`
in vec4 aCol; in vec4 aX; out vec3 vP; out vec3 vN; out vec2 vUv; flat out float vLay; out vec3 vTint; out vec4 vX; uniform float uSway;
void main(){ vec3 p=position; mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
#endif
 p+=normal*aX.z*uSway*sin(uTime*1.7+position.x*2.1+position.y*1.3); vec4 w=M*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(M)*normal); vUv=uv; vLay=aCol.a; vTint=aCol.rgb; vX=aX; gl_Position=projectionMatrix*viewMatrix*w; }`,
    frag: SHADOW_GLSL + /* glsl */`
uniform sampler2DArray uAlb,uNrm; uniform float uBaseY,uEmis,uFade; uniform vec3 uEmisCol,uTint;
in vec3 vP; in vec3 vN; in vec2 vUv; flat in float vLay; in vec3 vTint; in vec4 vX;
void main(){ if(vP.y<uClipY) discard; if(uFade<.999&&fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))>uFade) discard;
 vec3 al=texture(uAlb,vec3(vUv,floor(vLay+.5))).rgb*vTint*uTint; vec3 nr=texture(uNrm,vec3(vUv,floor(vLay+.5))).xyz; vec3 n0=normalize(vN); vec3 V=normalize(cameraPosition-vP); if(dot(n0,V)<0.) n0=-n0;
 vec3 dx=dFdx(vP),dy=dFdy(vP); vec2 ux=dFdx(vUv),uy=dFdy(vUv); vec3 a=cross(dy,n0),b=cross(n0,dx); vec3 t=a*ux.x+b*uy.x,bt=a*ux.y+b*uy.y; float im=inversesqrt(max(max(dot(t,t),dot(bt,bt)),1e-12)); vec2 nn=nr.xy*2.-1.; vec3 N=normalize(n0*sqrt(max(1.-dot(nn,nn),.05))+(t*nn.x+bt*nn.y)*im);
 float mv=probeMoon(vP,uBaseY)*dynMoonShadow(vP,n0), sk=probeSky(vP); vec3 E=uMoonCol*sat(dot(N,uMoonDir))*mv+uSkyCol*sk*(.62+.38*N.y)+uBounceCol*.05*(1.-.5*N.y)*sk;
 E+=lampsDiffuse(vP,N,.15)*dynLampShadow(vP,n0)+lanternDiffuse(vP,N,.2);
 vec3 c=al*E; float ro=clamp(nr.z,.2,1.); c+=uMoonCol*ggx(N,V,uMoonDir,ro)*mv*.8+lampsSpec(vP,N,V,ro)*.7;
 float em=vX.x*(vX.y>.5?uGL[int(vX.y-.5)]:uEmis); c+=uEmisCol*em*(1.2+1.6*pow(sat(dot(n0,V)),1.5))*vTint; outColor=vec4(applyFog(c,vP),1.); }`,
  });
  return m;
}
