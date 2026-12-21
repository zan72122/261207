// 溶ける彫刻・しずく・床の水。物理は WASM（native/sim.cpp）、見た目は氷マテリアル
import * as T from 'three';
import { mat, U } from './common.js';
import { ICE, backMat } from './ice.js';
import { SIM } from './hall.js';
import { O } from './color.js';
export const SPOTS = [ // 彫刻の置き場所と向き（y回転）
  { n: 'unicorn', x: .10, z: -3.55, r: .22, R: 1.12, H: 2.2, base: .62, snow: 1 }, { n: 'swan', x: -2.70, z: -1.45, r: Math.PI + .42, R: .62, H: 1.6, base: .58, snow: .30 }, { n: 'lily', x: 2.70, z: -1.25, r: .3, R: .60, H: 1.15, base: .20, snow: .12 }];
export function buildMelt(pk, sim, hall, G) {
  const E = sim.E, N = SIM.N, cell = SIM.S / N, M = { S: [], volume: 0 }, tmp = sim.alloc(64), hx = sim.alloc(5 * 12);
  const wh = sim.f(E.waterInit(N, cell), N * N), wd = sim.f(E.waterD(), N * N), wm = sim.f(E.waterM(), N * N), ws = sim.f(E.waterS(), N * N), half = sim.h(E.alloc(N * N * 8), N * N * 4);
  for (const [k, s] of SPOTS.entries()) {
    const p = pk.f32(s.n + '.p'), q = pk.f32(s.n + '.s'), c = pk.f32(s.n + '.c'), D = pk.f32(s.n + '.d'), kk = pk.f32(s.n + '.k'), tt = pk.f32(s.n + '.t'), ix = pk.arr(s.n + '.i'), n = p.length / 3, t = ix.length / 3;
    const st = E.meltInit(k, n, t), h = new Uint32Array(E.memory.buffer, st, 14).slice(); const V = { n, t, p0: sim.f(h[2], n * 3), ps: sim.f(h[3], n * 3), c: sim.f(h[4], n * 3), D: sim.f(h[5], n), ix: sim.u(h[7], t * 3), m: sim.f(h[8], n), pos: sim.f(h[9], n * 3), nor: sim.f(h[10], n * 3), wet: sim.f(h[11], n * 2), st };
    const cr = Math.cos(s.r), sr = Math.sin(s.r), rot = (a, o, add) => { for (let i = 0; i < n; i++) { let x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2]; if (add) { x += add[i * 3]; y += add[i * 3 + 1]; z += add[i * 3 + 2]; } o[i * 3] = cr * x + sr * z; o[i * 3 + 1] = y; o[i * 3 + 2] = -sr * x + cr * z; } };
    M.S.push({ ...s, k, V, src: { p, q, c, D, kk, tt, ix, rot }, heats: [], started: false, progress: 0, sink: 0, done: false, t0: -1, y: Math.min(...[0, 1, 2, 3, 4, 5].map(a => hall.floorAt(s.x + Math.cos(a) * .4, s.z + Math.sin(a) * .4))) - .005 });
  }
  const Va = M.alloc = () => { // すべての確保が済んでからビューを作る
    for (const s of M.S) { const V = s.V, r = s.src; r.rot(r.p, V.p0.a); r.rot(r.q, V.ps.a, r.p); r.rot(r.c, V.c.a); V.D.a.set(r.tt); V.ix.a.set(r.ix); V.pos.a.set(V.p0.a); new Float32Array(E.memory.buffer, V.st + 15 * 4, 1)[0] = .10; E.meltShape(s.k);
      const g = new T.BufferGeometry(); s.aP = new T.BufferAttribute(V.pos.a, 3); s.aN = new T.BufferAttribute(V.nor.a, 3); s.aW = new T.BufferAttribute(V.wet.a, 2); [s.aP, s.aN, s.aW].forEach(a => a.setUsage(T.DynamicDrawUsage)); g.setAttribute('position', s.aP); g.setAttribute('normal', s.aN); g.setAttribute('aW', s.aW); const K = new Float32Array(V.n * 4); for (let i = 0; i < V.n; i++) { K[i * 4] = r.D[i]; for (let j = 0; j < 3; j++) K[i * 4 + 1 + j] = r.kk[i * 3 + j]; } g.setAttribute('aK', new T.BufferAttribute(K, 4)); g.setIndex(new T.BufferAttribute(r.ix, 1));
      s.mesh = new T.Mesh(g, iceMat(s.base, s.snow)); s.back = new T.Mesh(g, bkM); s.shad = new T.Mesh(g, shM); for (const m of [s.mesh, s.back, s.shad]) { m.frustumCulled = false; m.position.set(s.x, s.y, s.z); m.updateMatrixWorld(); } delete s.src; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) wh.a[j * N + i] = hall.floorAt(SIM.X0 + (i + .5) * cell, SIM.Z0 + (j + .5) * cell); };
  const iceMat = (by, sn) => mat({ uniforms: { uBaseY: { value: by }, uSnow: { value: sn } }, vs: `in vec2 aW;in vec4 aK;out vec3 vP,vN,vL;out vec4 vK;out vec2 vW;out float vZ;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vK=aK;vW=aW;vec4 c=viewMatrix*w;vZ=-c.z;gl_Position=projectionMatrix*c;}`,
    fs: ICE + /* glsl */`uniform float uBaseY,uSnow;in vec3 vP,vN,vL;in vec4 vK;in vec2 vW;in float vZ;void main(){IceI s;s.p=vP;s.v=normalize(cameraPosition-vP);s.n=normalize(vN);vec4 b=texture(uBack,gl_FragCoord.xy/uRes);float D=vK.x*(1.-vW.y)*2.+.01;float bl=length(b.xyz);bool has=uPass>.5&&bl>.35;float th=has?b.w/bl-vZ:9.;s.nb=has?b.xyz/bl:vec3(0.,-1.,0.);
 float tf=(vL.y+.03)/max(s.v.y,.04);if(tf<th){th=tf;s.nb=vec3(0.,-1.,0.);} // 底面（開いている）は床の高さの平面で閉じる
 if(uPass<.5){th=D;s.nb=normalize(-s.n+s.v*-.3);}s.th=clamp(th,.012,D*1.7+.05);if(dot(s.nb,s.v)>-.05)s.nb=normalize(s.nb-s.v*(.1+dot(s.nb,s.v)));
 float cv=vK.z*4.;float edge=smoothstep(.02,.24,-cv),groove=smoothstep(.02,.22,cv);float gr=n3(vL*vec3(3.,9.,3.)).x;
 s.melt=vW.x;s.ao=vK.y;s.E=irr(vP,s.n)*.6+irr(vP,s.v)*.4;
 // 描き分け（原画と同じ）: 像は白い雪、台の天面は雪の冠、台の胴は青い透明氷。溶けると像も透き通る
 float figure=smoothstep(uBaseY-.02,uBaseY+.06,vL.y),dry=1.-smoothstep(.0,.55,vW.x)*.82;float cap=smoothstep(uBaseY-.16-.05*gr,uBaseY-.10,vL.y)*(1.-figure);
 float line=smoothstep(.10,.30,-cv);
 s.frost=sat(line*.80+edge*.25+groove*.35*(.4+gr)+smoothstep(.62,.9,n3(vL*1.3).y)*.14+smoothstep(.14,.0,vL.y)*.6*(.5+gr)+cap*(.45+.5*uSnow)+figure*uSnow*.98)*dry;
 s.dens=mix(2.3,1.05,figure);s.milk=mix(.04+.10*smoothstep(.5,.85,n3(vL*.8+.2).x),.10+.34*uSnow,figure)*(1.-.45*vW.x);s.snowy=figure*uSnow*dry;
 // 溶け水の細い流れ: 面を下へ走る筋（法線をゆらす）
 vec3 q=vec3(vL.x*7.,vL.y*1.3+uTime*.16,vL.z*7.);float r0=n3(q).x,r1=n3(q+vec3(.05,0.,0.)).x,r2=n3(q+vec3(0.,0.,.05)).x;float st=vW.x*smoothstep(.3,-.2,s.n.y-.4);s.n=normalize(s.n+vec3(r0-r1,0.,r0-r2)*st*1.5);
 vec3 cc=shadeIce(s);
 // 目: 黒い氷の玉（原画のユニコーンの目）。溶け始めたら静かに消える
 float ey=smoothstep(.43,.50,vK.w)*(1.-smoothstep(.15,.5,vW.y));if(ey>.001){vec3 en=s.n;vec3 ec=${O(.16, .03, 280)}*(s.E*.8+.1)+envR(vP,reflect(-s.v,en),.08)*F_S(.05,sat(dot(en,s.v)))*1.6;vec3 kl=normalize(vec3(.35,.75,.55));ec+=smoothstep(.93,.97,dot(en,normalize(kl+s.v)))*vec3(1.6,1.55,1.5);cc=mix(cc,ec,ey);}
 oC=vec4(cc,1.);}` });
  const bkM = backMat(); bkM.vertexShader = bkM.vertexShader.replace('viewMatrix*vec4(position,1.)', 'viewMatrix*modelMatrix*vec4(position,1.)');
  const shM = mat({ side: T.DoubleSide, vs: `out float vZ;void main(){vec4 c=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);vZ=c.z*14.;gl_Position=c;}`, fs: `in float vZ;void main(){oC=vec4(-vZ,vZ,0.,1.);}` }); Object.assign(shM, { depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
  // ---- しずく（立体の水滴）
  const ND = 72, drops = Array.from({ length: ND }, () => ({ r: 0 })), dA = new Float32Array(ND * 4), dV = new Float32Array(ND); const dg = new T.InstancedBufferGeometry(), ico = new T.IcosahedronGeometry(1, 3); dg.setAttribute('position', ico.attributes.position); const iA = new T.InstancedBufferAttribute(dA, 4), iV = new T.InstancedBufferAttribute(dV, 1); iA.setUsage(T.DynamicDrawUsage); iV.setUsage(T.DynamicDrawUsage); dg.setAttribute('iA', iA); dg.setAttribute('iV', iV); dg.instanceCount = ND;
  const dropM = mat({ vs: `in vec4 iA;in float iV;out vec3 vP,vN;void main(){vec3 p=position;float k=sat_(iV*.35);float y=p.y;float s=1.+k*1.6;p.xz*=mix(1.,1.-.55*smoothstep(-.4,1.,y),min(k+.35,1.));p.y*=s;vN=normalize(vec3(position.x,position.y/s+.25,position.z));vP=iA.xyz+p*iA.w;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`.replace('void main', 'float sat_(float x){return clamp(x,0.,1.);}void main'), fs: ICE + /* glsl */`in vec3 vP,vN;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);float F=F_S(.02,sat(dot(n,v)));vec3 t=refract(-v,n,.75);vec3 c=bgAt(vP,refract(t,normalize(-n+t*.5),1.2)+t*.6,.05)*${O(.95, .03, 205)}*(1.-F)+envR(vP,reflect(-v,n),.03)*F*1.4;vec3 sl=sunLight(vP,3.);c+=sl*(specB(n,v,uSun,.10,.03)*4.+.12)+irrAvg(vP)*.10;oC=vec4(c,1.);}` });
  M.drops = new T.Mesh(dg, dropM); M.drops.frustumCulled = false; let dn = 0; const rnd = () => Math.random();
  M.drip = (x, y, z, r, vx = 0, vy = 0, vz = 0) => { const d = drops[dn = (dn + 1) % ND]; Object.assign(d, { x, y, z, r: 0, R: r, vx, vy, vz, hang: vy ? 0 : .22 + rnd() * .3, t: 0 }); };
  const rip = U.uRip.value; let rn = 0; M.ripple = (x, z, a = 1) => { rip[rn = (rn + 1) % 8].set(x, z, G.time, a); };
  const toG = (x, z) => [(x - SIM.X0) / cell, (z - SIM.Z0) / cell]; M.toG = toG; M.wm = wm; M.wd = wd; M.ws = ws; M.cell = cell; M.N = N;
  M.wet = (x, z) => { const [a, b] = toG(x, z), i = a | 0, j = b | 0; return i < 1 || j < 1 || i >= N - 1 || j >= N - 1 ? 0 : wm.a[j * N + i]; };
  M.stampWet = (x, z, r, v) => { const [a, b] = toG(x, z), R = r / cell; for (let j = Math.max(2, b - R | 0); j < Math.min(N - 2, b + R + 1); j++) for (let i = Math.max(2, a - R | 0); i < Math.min(N - 2, a + R + 1); i++) { const dx = i + .5 - a, dy = j + .5 - b, an = Math.atan2(dy, dx), q = 1 - Math.hypot(dx, dy) / (R * (.86 + .13 * Math.sin(an * 3 + a) + .09 * Math.sin(an * 5 + b * 1.7))); if (q > 0) wm.a[j * N + i] = Math.min(1, Math.max(wm.a[j * N + i], wm.a[j * N + i] + v * Math.min(1, q * 2.2))); } };
  M.pour = (x, z, vol, r = 1.8) => { const [a, b] = toG(x, z); if (a > 3 && b > 3 && a < N - 3 && b < N - 3) { E.waterAdd(a, b, r, vol); M.volume += vol; } };
  // 触れる: 世界座標の点に熱源を置く（近くに既にあれば強める）
  M.heat = (s, p, pow = 1) => { if (s.done) return; if (!s.started) { s.started = true; s.t0 = G.time; } const l = [p[0] - s.x, p[1] - s.y, p[2] - s.z]; let h = s.heats.find(h => Math.hypot(h.x - l[0], h.y - l[1], h.z - l[2]) < .16); if (h) { h.v = Math.min(h.v + .010 * pow, .060); h.r = Math.min(h.r + .03, 2.8); } else { if (s.heats.length > 9) s.heats.splice(1, 1); s.heats.push({ x: l[0], y: l[1], z: l[2], r: .17, v: .034 * pow }); } };
  M.pick = (o, d, rad = .10) => { let best = null; for (const s of M.S) { if (s.done) continue; const i = E.meltPick(s.k, o.x - s.x, o.y - s.y, o.z - s.z, d.x, d.y, d.z, rad, tmp.p); if (i >= 0 && (!best || tmp.a[0] < best.t)) { const P = s.V.pos.a; best = { s, i, t: tmp.a[0], p: [P[i * 3] + s.x, P[i * 3 + 1] + s.y, P[i * 3 + 2] + s.z] }; } } return best; };
  let wacc = 0, frame = 0, seed = 7;
  M.step = dt => { frame++; { let due = null; for (const s of M.S) if (s.started && !s.done) { s.acc = (s.acc || 0) + dt; if (s.acc >= 1 / 31 && (!due || s.acc > due.acc)) due = s; } // 1フレームに更新するのは1体だけ（負荷の山を作らない）
    if (due) { const s = due, h = Math.min(s.acc, .12); s.acc = 0; const a = hx.a; const age = G.time - s.t0;
      s.heats.forEach((q, i) => { q.r = Math.min(q.r + h * (.075 + .10 * Math.min(age / 8, 1.6)), 3.2); q.y = Math.max(q.y - h * .035, .15); a.set([q.x, q.y, q.z, q.r, q.v * Math.min(1, .42 + age * .07)], i * 5); });
      const dv = E.meltStep(s.k, h, hx.p, s.heats.length, .0012 + .0045 * Math.min(1, age / 14)); E.meltShape(s.k); s.aP.needsUpdate = s.aN.needsUpdate = s.aW.needsUpdate = true; const H = new Float32Array(E.memory.buffer, s.V.st + 48, 2); s.sink = H[0]; s.progress = H[1];
      // 溶けた分の水: 台座の縁の数か所から床へ（低い側が多い）
      s.w = (s.w || 0) + Math.min(dv * .022, .0002); if (s.w > .00001) { const m = s.mouth, k = m[(Math.random() * Math.random() * m.length) | 0]; M.pour(k[0], k[1], s.w, 1.6); s.w = 0; }
      if (Math.random() < h * (5 + 16 * Math.sin(Math.min(s.progress, 1) * Math.PI))) { const i = E.meltDripSite(s.k, (seed = (seed * 1103515245 + 12345) >>> 0)); if (i >= 0) { const P = s.V.pos.a, n = s.V.nor.a; M.drip(P[i * 3] + s.x + n[i * 3] * .008, P[i * 3 + 1] + s.y - .006, P[i * 3 + 2] + s.z + n[i * 3 + 2] * .008, .007 + rnd() * .008); } }
      if (s.progress > .55) M.stampWet(s.x, s.z, s.R * (1.05 + .35 * s.sink) * (.4 + s.sink * .8), h * .8 * (s.sink > .15 ? 1 : 0));
      if (s.progress > .985 && s.sink > .955) { s.done = true; s.tDone = G.time; s.mesh.visible = s.back.visible = s.shad.visible = false; } } }
    for (const s of M.S) if (s.done && G.time - s.tDone < 9) { M.stampWet(s.x, s.z, s.R * 1.45, dt * .5); if (frame % 6 == 0) { const [a, b] = toG(s.x, s.z), R = s.R * 1.25 / cell; for (let j = b - R | 0; j < b + R; j++) for (let i = a - R | 0; i < a + R; i++) if (Math.hypot(i - a, j - b) < R) wd.a[j * N + i] *= .965; } } // 花畑の土が水を吸う
    // しずくの落下
    for (let i = 0; i < ND; i++) { const d = drops[i]; if (d.R) { d.t += dt; if (d.hang > 0) { d.hang -= dt; d.r = Math.min(d.R, d.r + dt * .05); } else { d.r = Math.max(d.r, d.R * .8); d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; const fy = hall.floorAt(d.x, d.z) + .004; if (d.y < fy) { const big = d.R > .006; M.pour(d.x, d.z, 4e-6, 1.2); if (big) { M.ripple(d.x, d.z, .7); for (let k = 0; k < 3; k++) { const a = rnd() * 6.28; M.drip(d.x, fy + .003, d.z, .0028, Math.cos(a) * .35, .75 + rnd() * .5, Math.sin(a) * .35); } } d.R = d.r = 0; } } } dA.set([d.x || 0, d.y || -9, d.z || 0, d.r || 0], i * 4); dV[i] = Math.abs(d.vy || 0); } iA.needsUpdate = iV.needsUpdate = true;
    wacc += dt; let k = 0; while (wacc > 1 / 120 && k < 6) { M.vol = E.waterStep(1 / 60); wacc -= 1 / 120; k++; } if (wacc > .05) wacc = 0; if (frame % 3 == 0) E.waterSoak(dt * 3); if (frame % 2 == 0) { E.packWater(half.p); M.tex.image.data.set(half.a); M.tex.needsUpdate = true; } };
  M.init = tex => { M.tex = tex; Va(); for (const s of M.S) { const c = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, r = s.R * .88, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (z > s.z - .2) c.push([x, z, hall.floorAt(x, z)]); } c.sort((a, b) => a[2] - b[2]); s.mouth = c.slice(0, 7); } };
  return M;
}
