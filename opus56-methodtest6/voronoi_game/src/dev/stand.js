// 部品をひとりで試すための撮影台。本番と同じ光・影・空気・仕上げで1枚を描く
import * as THREE from 'three';
import { Pipeline } from '../gfx/pipeline.js';
import { U, mat } from '../gfx/shared.js';
import { noiseTexture, cellTexture, facetTexture, rampTexture } from '../gfx/textures.js';
import { octTex } from '../gfx/minerals.js';
import { oklch, mul } from '../gfx/color.js';
import { makeGround } from '../core/ground.js';
import { World } from '../core/physics.js';

export const LIGHT = {
  // 第1段階「ひだまりの谷」の朝の光（基準）
  valley: { sun: [-0.52, 0.6, -0.6], sunCol: mul(oklch(0.93, 0.07, 78), 5.2), amb: [oklch(0.7, 0.05, 250), oklch(0.72, 0.05, 80), mul(oklch(0.82, 0.07, 245), 1.25), mul(oklch(0.62, 0.06, 75), 0.75), mul(oklch(0.72, 0.045, 250), 1), mul(oklch(0.74, 0.05, 70), 0.95)].map((c) => mul(c, 1.05)), fogCol: oklch(0.86, 0.045, 240), fogSun: mul(oklch(0.95, 0.07, 85), 1.5), fog: [0.012, 0, 0.12, 0], ex: 0.72 },
};
export function applyLight(pipe, l) {
  U.uSun.value.set(...l.sun).normalize(); U.uSunCol.value.set(...l.sunCol); l.amb.forEach((c, i) => U.uAmb.value[i].set(...c));
  U.uFogCol.value.set(...l.fogCol); U.uFogSun.value.set(...l.fogSun); U.uFog.value.set(...l.fog); pipe.mFin.uniforms.ex.value = l.ex;
  const p = l.pts || []; for (let i = 0; i < 4; i++) { const q = p[i]; U.uPt.value[i].set(...(q ? q.pos : [0, -50, 0]), q ? q.w ?? 0.6 : 1); U.uPtC.value[i].set(...(q ? q.col : [0, 0, 0])); }
  U.uCave.value = l.beam ? 1 : 0; if (l.beam) U.uBeam.value.set(...l.beam);
  pipe.setSun(U.uSun.value, l.half || 15, l.center);
}
export function initTextures() { U.tNoise.value = noiseTexture(); U.tCell.value = cellTexture(); U.tFacet.value = facetTexture(); U.tRamp.value = rampTexture(); U.tOct.value = octTex; const w = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); w.needsUpdate = true; U.tWin.value = w; }

// 仮の空と仮の地面つき。{ bare:true } で両方なし
export function stand(opts = {}) {
  const canvas = document.querySelector('canvas') || document.body.appendChild(document.createElement('canvas'));
  const pipe = new Pipeline(canvas); initTextures(); applyLight(pipe, opts.light || LIGHT.valley);
  pipe.resize(innerWidth * devicePixelRatio, innerHeight * devicePixelRatio);
  const ground = opts.ground || makeGround((x, z) => 0.02 * Math.sin(x * 1.3) * Math.cos(z * 1.1), 18, 90);
  const world = new World(ground), ctx = { pipe, scene: pipe.scene, cam: pipe.cam, ground, world, U, audio: { play() {} } };
  if (!opts.bare) {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), mat({ side: THREE.BackSide, depthWrite: false, vs: 'out vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }', fs: 'in vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=mix(uFogCol*1.05,{oklch(.66,.1,248)},pow(sat(d.y),.55)); c+=uFogSun*pow(sat(dot(d,uSun)),9.)*.5+uSunCol*smoothstep(.9994,.9998,dot(d,uSun))*8.; oC=vec4(c,1.); }' }));
    sky.frustumCulled = false; sky.renderOrder = -10; ctx.scene.add(sky);
    const g = ground.mesh(), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(g.p, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(g.n, 3)); geo.setIndex(new THREE.BufferAttribute(g.i, 1));
    const floor = new THREE.Mesh(geo, mat({ vs: 'out vec3 vW,vN; void main(){ vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fs: 'in vec3 vW,vN; void main(){ vec4 a=nz(vW*.11),b=nz(vW*.6),c=nz(vW*2.3); Surf s; s.N=bump(normalize(vN),b.xyz*.4+c.xyz*.5,.5); s.alb=mix({oklch(.74,.06,75)},{oklch(.66,.055,62)},sat(a.a+.5))*(1.+.2*b.a+.2*c.a); s.rough=.9; s.f0=.03; s.ao=aoAt(vW); s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); oC=vec4(fogged(shade(s,vW,normalize(cameraPosition-vW),normalize(vN)),vW),1.); }' }));
    ctx.scene.add(floor); ctx.floor = floor;
  }
  ctx.look = (px, py, pz, tx, ty, tz, fov = 50) => { pipe.cam.fov = fov; pipe.cam.position.set(px, py, pz); pipe.cam.lookAt(tx, ty, tz); pipe.cam.updateProjectionMatrix(); };
  ctx.look(0, 1.5, 4, 0, 0.5, 0);
  ctx.frame = (t = 0) => { U.uTime.value = t; U.tXf.value.needsUpdate = true; pipe.render(); };
  ctx.env = (x = 0, y = 1, z = 0) => pipe.captureEnv(new THREE.Vector3(x, y, z));
  window.__done = false; ctx.done = () => { pipe.r.getContext().finish(); window.__done = true; };
  return ctx;
}
