import * as THREE from 'three';
import { load, geo } from './load.js';
import { TOUCH } from '../tools/stage.mjs';
import { KEY, goboBasis, LANCETS, ARCHES, SWAN, CHAND, COLS, floorH, hsh2 } from '../tools/lib/site.mjs';
import { iceVolMat, volTex, bindVol, clayMat, crystalGeo, crystalMat, planeSet } from './mat_ice.js';
import { buildWater } from './water.js';
import { buildFlora } from './flora.js';
import { oklch } from './color.js';
import { snowMat, brickMat, envMat } from './mat_hall.js';
export async function build(ctx) {
  const { E, has, clay } = ctx; const envS = new THREE.Scene(); ctx.envS = envS;
  E.key.dir.set(...KEY.dir); E.key.col.set(...KEY.col);
  const H = await load('hall'); if (H) {
    const mats = { floor: snowMat(E, 'floor'), wall: snowMat(E, 'wall'), mold: snowMat(E, 'mold'), bricks: brickMat(E) };
    for (const [k, m] of Object.entries(H)) { const g = geo(m); const kind = k === 'floor' ? 'floor' : k === 'bricks' ? 'bricks' : (k === 'vault' || k === 'back') ? 'wall' : 'mold';
      const em = new THREE.Mesh(g, envMat(E, { alb: m.meta.alb, emit: m.meta.emit, B: !!m.attrs.B })); envS.add(em); if (m.meta.hidden || !has('hall')) continue; const me = new THREE.Mesh(g, mats[kind]); me.name = k; E.scene.add(me); }
    // キー光の窓: 影だけを落とす格子板
    const { U, V, C } = goboBasis(); const sh = new THREE.Shape([[-9, -9], [9, -9], [9, 9], [-9, 9]].map(p => new THREE.Vector2(...p))); for (const l of LANCETS) { const sp = l.h1 - l.w * 1.3, P = [[l.c - l.w, l.h0], [l.c - l.w, sp]]; for (let i = 1; i < 24; i++) { const t = i / 24; P.push([l.c - l.w * (1 - t ** 1.8), sp + t * l.w * 1.3]); } P.push([l.c, l.h1]); for (let i = 23; i > 0; i--) { const t = i / 24; P.push([l.c + l.w * (1 - t ** 1.8), sp + t * l.w * 1.3]); } P.push([l.c + l.w, sp], [l.c + l.w, l.h0]); sh.holes.push(new THREE.Path(P.map(p => new THREE.Vector2(...p)))); }
    const gg = new THREE.ShapeGeometry(sh); const gm = new THREE.Mesh(gg, E.shadowDefault); gm.matrixAutoUpdate = false; gm.matrix.set(U[0], V[0], KEY.dir[0], C[0], U[1], V[1], KEY.dir[1], C[1], U[2], V[2], KEY.dir[2], C[2], 0, 0, 0, 1); gm.visible = false; gm.matrixWorld.copy(gm.matrix); gm.userData.shadow = ['hall']; E.scene.add(gm);
    // 映り込み専用の暖かい光窓
    const pk = new THREE.Mesh(gg.clone(), new THREE.MeshBasicMaterial()); const pg = new THREE.Group(); for (const l of LANCETS) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(l.w * 1.7, (l.h1 - l.h0) * .82), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'out vec4 o;void main(){o=vec4(vec3(4.7,3.78,2.72)*3.6,1.);}' })); s2.position.set(l.c, (l.h0 + l.h1) / 2, 0); pg.add(s2); } pg.matrixAutoUpdate = false; pg.matrix.copy(gm.matrix); envS.add(pg); envS.userData.keyPatch = pg;
  }
  // 氷の部材(体積テクスチャは種類ごとに共有)
  const ice = async (name, list, o = {}) => { const I = await load('ice_' + name); if (!I) return; const u = I.m, vol = u.meta.vol; const g = geo({ attrs: { pos: u.attrs.pos, nor: u.attrs.nor, idx: u.attrs.idx } }); const tx = volTex(vol, u.attrs.vol.a); for (const a of list) { const m = new THREE.Mesh(g, clay ? clayMat(E) : iceVolMat(E, tx, vol, { ...o, ...a.o })); m.position.set(...a.p); m.rotation.y = (a.r || 0) * Math.PI / 180; if (a.s) m.scale.setScalar(a.s); m.userData.shadow = a.sh || ['hall', 'hero']; m.name = name; if (clay) E.scene.add(m); else { m.userData.shadowMat = E.shadowMat(.35); bindVol(m); E.iceLayers[0].add(m); }
      if (name !== 'chand') { const em = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'out vec3 n;void main(){n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'in vec3 n;out vec4 o;void main(){float a=normalize(n).y*.5+.5;o=vec4(mix(vec3(.10,.27,.32),vec3(.34,.62,.70),a)+vec3(.35,.42,.45)*pow(1.-abs(normalize(n).z),3.),1.);}' })); em.position.copy(m.position); em.rotation.copy(m.rotation); em.scale.copy(m.scale); envS.add(em); } } };
  if (has('arch')) await ice('arch', ARCHES.map(a => ({ ...a, p: [a.p[0], floorH(a.p[0], a.p[2]) - .03, a.p[2]] })), { sigA: new THREE.Vector3(3.4, .78, .62), sigS: .5, frost: .5 });
  if (has('col')) await ice('col', COLS, { sigA: new THREE.Vector3(3.2, .80, .58), sigS: 1.1, frost: .8, chisel: .6 });
  if (has('swan')) await ice('swan', [SWAN], { sigA: new THREE.Vector3(2.3, .52, .40), sigS: .7, frost: .45, chisel: .5 });
  if (has('chand')) { await ice('chand', [{ p: CHAND, s: 1 }], { sigA: new THREE.Vector3(2, .5, .4), sigS: .3, frost: .1, chisel: .2 }); buildCrystals(ctx); }
  if (has('uni')) { const u = (await load('unicorn')).uni; const vol = u.meta.vol; const f = new THREE.Vector3(-.93, 0, .37).normalize(); const th = Math.atan2(-f.z, f.x); const g = geo({ attrs: { pos: u.attrs.pos, nor: u.attrs.nor, idx: u.attrs.idx } });
    const m = new THREE.Mesh(g, clay ? clayMat(E) : iceVolMat(E, volTex(vol, u.attrs.vol.a), vol, { touch: new THREE.Vector3(...TOUCH), frost: 1.0, clearY: 1, sigS: 1.0, sigA: new THREE.Vector3(3.3, .74, .56) })); m.rotation.y = th; const tl = new THREE.Vector3(...u.meta.touch).applyEuler(m.rotation); m.position.set(TOUCH[0] - tl.x, TOUCH[1] - tl.y, TOUCH[2] - tl.z); m.userData.shadow = ['hero', 'env']; if (!clay) { m.userData.shadowMat = E.shadowMat(.45); bindVol(m); E.iceLayers[1].add(m); const px = new THREE.Mesh(g, E.opaque({ frag: 'in vec3 vW,vN;void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);float c=max(dot(N,V),0.);vec3 r=refract(-V,N,.7);vec3 a=textureLod(uEnvCube,r,1.).rgb*exp(-vec3(1.3,.32,.24)*(.3+c)),b=textureLod(uEnvCube,reflect(-V,N),.5).rgb;emit(mix(a,b,.03+.97*pow5(1.-c))+envL(N,1.)*.12,vW);}' })); px.position.copy(m.position); px.rotation.copy(m.rotation); px.visible = false; px.userData.reflOnly = true; E.scene.add(px); } else E.scene.add(m); }
  if (has('water')) buildWater(ctx); if (has('flora')) buildFlora(ctx); ctx.finishDrops?.();
  return H ? envS : null;
}

function buildCrystals({ E, clay }) {
  const bead = [], pend = []; const R = (a, b, s = 0) => hsh2(a, b, s); const at = (r, a, y) => new THREE.Vector3(CHAND[0] + Math.cos(a) * r, CHAND[1] + y, CHAND[2] + Math.sin(a) * r); const q = new THREE.Quaternion(), e = new THREE.Euler();
  const B = (p, s) => { e.set((R(bead.length, 1) - .5) * .5, R(bead.length, 2) * 6.28, (R(bead.length, 3) - .5) * .5); bead.push(new THREE.Matrix4().compose(p, q.setFromEuler(e), new THREE.Vector3(s, s, s))); }; const D = (p, s) => { e.set((R(pend.length, 4) - .5) * .08, R(pend.length, 5) * 6.28, (R(pend.length, 6) - .5) * .08); pend.push(new THREE.Matrix4().compose(p.clone().add(new THREE.Vector3(0, -s * .80, 0)), q.setFromEuler(e), new THREE.Vector3(s, s, s))); };
  const strand = (p0, p1, sag, s) => { const L = p0.distanceTo(p1) * (1 + sag); const n = Math.max(3, Math.round(L / (s * 2.15))); for (let i = 0; i <= n; i++) { const t = i / n; const p = p0.clone().lerp(p1, t); p.y -= sag * 1.6 * 4 * t * (1 - t) * p0.distanceTo(p1) * .5; B(p, s * (1 + .25 * Math.sin(t * Math.PI))); } };
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.28318; strand(at(.20, a, .74), at(.36, a, .49), .10, .0105); strand(at(.36, a, .45), at(.66, a, .05), .16, .0120); strand(at(.66, a, -.02), at(.10, a, -.40), .20, .0130); const b = a + 6.28318 / 20; strand(at(.66, a, -.01), at(.66, b, -.01), .32, .0095); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28318; const s = i % 2 ? .062 : .098; D(at(.66, a, -.03), s); if (i % 2 === 0) D(at(.36, a, .44), .060); } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28318; D(at(.78, a, .20), .085); D(at(.30, a + .3, -.24), .075); } for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * 6.28318; D(at(.44, a, .565), .065); } D(at(0, 0, -.50), .15);
  for (const [k, L] of [['bead', bead], ['pend', pend]]) { const P = planeSet(k); const g = crystalGeo(P); const m = new THREE.InstancedMesh(g, clay ? clayMat(E) : crystalMat(E, P), L.length); L.forEach((M, i) => m.setMatrixAt(i, M)); m.frustumCulled = false; m.name = 'crystal'; if (clay) E.scene.add(m); else E.iceLayers[0].add(m); }
  // 小さな灯(氷の蝋燭の芯)
  const f = new THREE.LatheGeometry([[0, -.012], [.0065, -.006], [.0095, .004], [.0085, .016], [.0045, .032], [0, .046]].map(p => new THREE.Vector2(...p)), 16); const N = 16, m = new THREE.InstancedMesh(f, E.opaque({ frag: 'in vec3 vW,vN,vR;void main(){float t=smoothstep(-.012,.04,vR.y);emit(mix(vec3(20.,11.,4.2),vec3(34.,22.,11.),1.-abs(t*2.-.9)),vW);}' }), N); for (let i = 0; i < 16; i++) { const big = i < 10; const a = big ? i / 10 * 6.28318 : (i - 10 + .5) / 6 * 6.28318; m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...at(big ? .78 : .44, a, big ? .372 : .706).toArray())); } m.frustumCulled = false; E.scene.add(m);
}
