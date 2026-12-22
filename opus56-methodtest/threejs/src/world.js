import * as THREE from 'three';
import { load, geo } from './load.js';
import { TOUCH } from '../tools/stage.mjs';
import { KEY, goboBasis, LANCETS } from '../tools/lib/site.mjs';
import { iceVolMat, volTex, bindVol, clayMat } from './mat_ice.js';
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
    const pk = new THREE.Mesh(gg.clone(), new THREE.MeshBasicMaterial()); const pg = new THREE.Group(); for (const l of LANCETS) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(l.w * 1.7, (l.h1 - l.h0) * .82), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'out vec4 o;void main(){o=vec4(vec3(3.3,2.72,2.05)*4.5,1.);}' })); s2.position.set(l.c, (l.h0 + l.h1) / 2, 0); pg.add(s2); } pg.matrixAutoUpdate = false; pg.matrix.copy(gm.matrix); envS.add(pg); envS.userData.keyPatch = pg;
  }
  if (has('uni')) { const u = (await load('unicorn')).uni; const vol = u.meta.vol; const f = new THREE.Vector3(-.93, 0, .37).normalize(); const th = Math.atan2(-f.z, f.x); const g = geo({ attrs: { pos: u.attrs.pos, nor: u.attrs.nor, idx: u.attrs.idx } });
    const m = new THREE.Mesh(g, clay ? clayMat(E) : iceVolMat(E, volTex(vol, u.attrs.vol.a), vol, { touch: new THREE.Vector3(...TOUCH) })); m.rotation.y = th; const tl = new THREE.Vector3(...u.meta.touch).applyEuler(m.rotation); m.position.set(TOUCH[0] - tl.x, TOUCH[1] - tl.y, TOUCH[2] - tl.z); m.userData.shadow = ['hero', 'env', 'hall']; if (!clay) { m.userData.shadowMat = E.shadowMat(.45); bindVol(m); E.iceLayers[1].add(m); } else E.scene.add(m); }
  return H ? envS : null;
}
