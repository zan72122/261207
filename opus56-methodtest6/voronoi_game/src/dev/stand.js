// 部品をひとりで試すための撮影台。本番と同じ光・影・空気・仕上げで1枚を描く
import * as THREE from 'three';
import { Pipeline } from '../gfx/pipeline.js';
import { U, mat } from '../gfx/shared.js';
import { makeGround } from '../core/ground.js';
import { World } from '../core/physics.js';

import { LIGHT, applyLight, initTextures } from '../gfx/lighting.js';
export { LIGHT, applyLight, initTextures };

// 仮の空と仮の地面つき。{ bare:true } で両方なし
export function stand(opts = {}) {
  const canvas = document.querySelector('canvas') || document.body.appendChild(document.createElement('canvas'));
  const pipe = new Pipeline(canvas); initTextures(); applyLight(pipe, opts.light || LIGHT.valley);
  pipe.resize(innerWidth * devicePixelRatio, innerHeight * devicePixelRatio);
  const ground = opts.ground || makeGround((x, z) => 0.02 * Math.sin(x * 1.3) * Math.cos(z * 1.1), 18, 90);
  const world = new World(ground), ctx = { pipe, scene: pipe.scene, cam: pipe.cam, ground, world, U, audio: { play() {} } };
  if (!opts.bare) {
    ctx.scene.add(stand.sky());
    const g = ground.mesh(), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(g.p, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(g.n, 3)); geo.setIndex(new THREE.BufferAttribute(g.i, 1));
    const floor = new THREE.Mesh(geo, stand.floorMat());
    ctx.scene.add(floor); ctx.floor = floor;
  }
  ctx.look = (px, py, pz, tx, ty, tz, fov = 50) => { pipe.cam.fov = fov; pipe.cam.position.set(px, py, pz); pipe.cam.lookAt(tx, ty, tz); pipe.cam.updateProjectionMatrix(); };
  ctx.look(0, 1.5, 4, 0, 0.5, 0);
  ctx.frame = (t = 0) => { U.uTime.value = t; U.tXf.value.needsUpdate = true; pipe.render(); };
  ctx.env = (x = 0, y = 1, z = 0) => pipe.captureEnv(new THREE.Vector3(x, y, z));
  window.__done = false; ctx.done = () => { pipe.r.getContext().finish(); window.__done = true; };
  return ctx;
}
stand.sky = () => { const s = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), mat({ side: THREE.BackSide, depthWrite: false, vs: 'out vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }', fs: 'in vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=mix(uFogCol*1.05,{oklch(.66,.1,248)},pow(sat(d.y),.55)); c+=uFogSun*pow(sat(dot(d,uSun)),9.)*.5+uSunCol*smoothstep(.9994,.9998,dot(d,uSun))*8.; oC=vec4(c,1.); }' })); s.frustumCulled = false; s.renderOrder = -10; return s; };
stand.floorMat = () => mat({ vs: 'out vec3 vW,vN; void main(){ vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fs: 'in vec3 vW,vN; void main(){ vec4 a=nz(vW*.11),b=nz(vW*.6),c=nz(vW*2.3); Surf s; s.N=bump(normalize(vN),b.xyz*.4+c.xyz*.5,.5); s.alb=mix({oklch(.74,.06,75)},{oklch(.66,.055,62)},sat(a.a+.5))*(1.+.2*b.a+.2*c.a); s.rough=.9; s.f0=.03; s.ao=aoAt(vW); s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); oC=vec4(fogged(shade(s,vW,normalize(cameraPosition-vW),normalize(vN)),vW),1.); }' });
