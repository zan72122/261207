// さわると応える森：道に咲くおとの花、木・しげみ・きのこ、くまのゆめ、曲の気分の色
import { InstancedMesh, InstancedBufferAttribute, Matrix4, Quaternion, Euler, Vector3, Color, Mesh, SphereGeometry, DynamicDrawUsage } from 'three';
import { lam, raw, U } from './shade.js';
import { at, ang, H, R, merge, trunk } from './world.js';
import { bloom } from './places.js';
import { COLOR, colOf } from './fx.js';
import { TRACKS, ROLE } from './score.js';
const { sin, cos, PI, exp, abs, max, min, hypot } = Math, N = 128;

/*@意味 おとの花*/ // 道の一周＝おとのわの一周。輪の粒が1つ光る場所に、同じ色の花が1本咲く（低い音ほど背がひくく、花が大きい）
export class PathFlowers {
  constructor(scene) {
    const head = bloom(['#ffffff', '#ffffff'], 6, .4, .55, '#ffffff'); head.rotateX(-.42); const HY = .5; head.translate(0, HY, .05); const lf = s => trunk([[0, .04, 0], [s * .1, .13, .03], [s * .2, .16, .05]], .034, .008, '#000000', '#000000', 5, 1), g = merge([trunk([[0, -.08, 0], [.02, .2, 0], [0, HY, .02]], .026, .02, '#000000', '#000000', 6, 1), lf(1), lf(-1), head]);
    this.e = new InstancedBufferAttribute(new Float32Array(N * 3), 3); this.e.setUsage(DynamicDrawUsage); g.setAttribute('aE', this.e); this.HY = HY; // x=育ち y=背のび z=ひかり
    const m = lam({ key: 'oto', leaf: 1, double: 1, fuzz: .2, vpars: 'attribute vec3 aE; varying vec3 vE; varying float vH; varying float vR;', vert: `vH=step(.2,color.r); vE=aE; vec3 c_=vec3(0.,${HY.toFixed(2)},.05); vR=length(position-c_); if(vH>.5) transformed=c_+(transformed-c_)*(1.18-aE.y*.8)*(1.+aE.z*.4); float up_=clamp(position.y/${HY.toFixed(2)},0.,1.); if(vH>.5) up_=1.; transformed.y+=aE.y*up_; transformed*=aE.x; transformed.xz+=vec2(sin(uBeat*3.14159+instanceMatrix[3][0]),.3)*.05*up_*uPulse;`, fpars: 'varying vec3 vE; varying float vH; varying float vR;', frag: 'diffuseColor.rgb=mix(vec3(.12,.34,.07),mix(vec3(1.,.80,.30),diffuseColor.rgb*(.62+1.1*vR),smoothstep(.085,.115,vR)),vH);', post: 'outgoingLight+=diffuseColor.rgb*vH*(.12+vE.z*.95+uStar*.4);' });
    this.m = new InstancedMesh(g, m, N); this.m.frustumCulled = false; this.m.castShadow = false; this.m.receiveShadow = true; this.on = new Uint8Array(N); this.g = new Float32Array(N); this.v = new Float32Array(N); this.pos = []; this.phi = []; this.mat = []; const M = new Matrix4(), Q = new Quaternion(), S1 = new Vector3(1, 1, 1);
    for (let k = 0; k < 8; k++) for (let s = 0; s < 16; s++) { const i = k * 16 + s, phi = ang((s + (k + .5) / 8) / 16 * 2 * PI), p = at(phi, R - 1.2 - .3 * ((k * 5 + s * 3) % 4) / 3); p.y = H(p.x, p.z) - .02; if (Math.abs(ang(phi - PI)) * R < 1.9) p.y = max(p.y, -.12); this.pos.push(p); this.phi.push(phi); this.mat.push(M.compose(p, Q.setFromEuler(new Euler(0, phi + ((i * 7) % 5 - 2) * .12, 0)), S1).clone()); this.m.setColorAt(i, colOf(TRACKS[k])); }
    this.st = new Float32Array(N * 3); this.m.count = 0; this.m.instanceMatrix.setUsage(DynamicDrawUsage); this.m.instanceColor.setUsage(DynamicDrawUsage); scene.add(this.m);
  }
  hit(track, s) { this.st[(TRACKS.indexOf(track) * 16 + s) * 3 + 2] = 1; }
  clear() { this.st.fill(0); this.g.fill(0); this.v.fill(0); this.on.fill(0); this.m.count = 0; }
  head(i, v) { return v.copy(this.pos[i]).setY(this.pos[i].y + this.HY + this.st[i * 3 + 1]); }
  // 画面に入る花だけを前から詰めて描く
  update(dt, wheel, laneOf, view) { const E = this.st; let n = 0; for (let i = 0; i < N; i++) { const on = wheel.on[i], o = i * 3; if (on && !this.on[i]) { const k = i >> 4, l = laneOf(TRACKS[k], i & 15), n = max(1, ROLE[TRACKS[k]].lanes.length - 1); E[o + 1] = .05 + .33 * l / n; } this.on[i] = on; if (on || this.g[i] > .001) { this.v[i] += ((on ? 1 : 0) - this.g[i]) * 90 * dt - this.v[i] * 9 * dt; this.g[i] = max(0, this.g[i] + this.v[i] * dt); E[o] = this.g[i]; } if (E[o + 2] > .001) E[o + 2] *= exp(-dt * 4.2); if (E[o] > .001 && abs(ang(this.phi[i] - view)) < .8) { this.m.setMatrixAt(n, this.mat[i]); this.m.setColorAt(n, colOf(TRACKS[i >> 4])); this.e.array.set(E.subarray(o, o + 3), n * 3); n++; } } this.m.count = n; this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = this.e.needsUpdate = true; }
  // 女の子が通りすぎた花
  passed(a, b) { const out = [], d = ang(b - a); if (abs(d) < 1e-5 || abs(d) > .3) return out; for (let i = 0; i < N; i++) if (this.on[i]) { const u = ang(this.phi[i] - a); if (d > 0 ? u > 0 && u <= d : u < 0 && u >= d) out.push(i); } return out; }
}

// 森の物をさわる：ゆれて、鳴る。大きい物ほど低い
const KIND = {
  /*@意味 森の木*/ tree: { amp: .05, f: 15, k: 3.2, life: 1.6 },
  /*@意味 しげみ*/ bush: { amp: .12, f: 24, k: 4.5, life: 1.1 },
  /*@意味 手拍子のきのこ*/ mush: { amp: .06, f: 20, k: 5, life: 1, sq: .5 } };
export class Nature {
  constructor(world) { this.L = world.nat; this.sh = new Map(); this.q = new Quaternion(); this.M = new Matrix4(); this.E = new Euler(); this.S = new Vector3(); }
  // 画面でさわった物。手前の物を優先
  pick(x, y, phi, scr, px, camPos) {
    let b = null, bd = 1e9; const a = {}, v = new Vector3(), c = {};
    for (const o of this.L) { if (abs(ang(Math.atan2(o.p.x, o.p.z) - phi)) > .8 || !o.at.some(([m]) => m.visible)) continue; const s = o.s ?? 1; v.copy(o.p).y += o.hy * s; scr(v, a); if (a.z > 1) continue; const pp = px(v), r = max(o.hr * s * pp, o.k === 'tree' ? 0 : 26); let hit = hypot(a.x - x, a.y - y) < r;
      if (!hit && o.k === 'tree') { scr(o.p, c); hit = abs(x - (a.x + c.x) / 2) < pp * .45 && y > a.y && y < c.y; } if (!hit) continue; const d = v.distanceTo(camPos) - (o.k === 'tree' ? 0 : 3); if (d < bd) { bd = d; b = o; } }
    return b; }
  top(o, v) { return v.copy(o.p).setY(o.p.y + o.hy * (o.s ?? 1)); }
  shake(o, t, g = 1) { this.sh.set(o, [t, g]); }
  settle() { for (const [o, v] of this.sh) v[0] = -99; this.update(0); }   // ゆれをすぐ止める（森がひらく前に）
  update(t) { for (const [o, [t0, g]] of this.sh) { const K = KIND[o.k], u = t - t0, end = u > K.life, w = end ? 0 : g * exp(-u * K.k), z = K.amp * sin(u * K.f) * w, s = o.s ?? 1, q = (K.sq || .05) * cos(u * K.f) * w; this.E.set((o.tilt || 0) + z * .5, o.ry || 0, (o.tilt || 0) * .6 + z); this.M.compose(o.p, this.q.setFromEuler(this.E), this.S.set(s * (1 - q * .35), s * (1 + q), s * (1 - q * .35))); for (const [m, i] of o.at) { m.setMatrixAt(i, this.M); m.instanceMatrix.needsUpdate = true; } if (end) this.sh.delete(o); } }
}

/*@意味 くまのゆめ*/ // 眠っていても聞こえている：集めた音の灯りが、鼻ちょうちんの中をまわる
export class Dream {
  constructor(bubble) { const g = new SphereGeometry(.195, 10, 8); this.b = bubble; this.L = TRACKS.map(k => { const m = new Mesh(g, raw({ uniforms: { c: { value: colOf(k) }, h: { value: 0 } }, v: 'varying float f_; void main(){ vec4 w=modelMatrix*vec4(position,1.); vec3 n=normalize(mat3(modelMatrix)*normal); f_=max(0.,dot(n,normalize(cameraPosition-w.xyz))); gl_Position=projectionMatrix*viewMatrix*w; }', f: 'uniform vec3 c; uniform float h; varying float f_; void main(){ gl_FragColor=vec4(mix(c,vec3(1.),pow(f_,4.)*.45+h*.3)*(.85+.5*h),1.);\n#include <colorspace_fragment>\n}' })); m.visible = false; m.scale.setScalar(.001); bubble.add(m); return m; }); this.n = 0; }
  hit(k) { const m = this.L[TRACKS.indexOf(k)]; if (m) m.material.uniforms.h.value = 1; }
  update(dt, order, turn) { const n = order.length; TRACKS.forEach((k, i) => { const m = this.L[i], j = order.indexOf(k), h = m.material.uniforms.h; h.value *= exp(-dt * 5); const s = m.scale.x + ((j < 0 ? 0 : 1.15 + .5 * h.value) - m.scale.x) * (1 - exp(-dt * 6)); m.visible = s > .02; m.scale.setScalar(max(.001, s)); if (j >= 0) { const a = turn * 2 * PI + j / max(1, n) * 2 * PI, r = n > 1 ? .56 : 0; m.position.set(sin(a) * r, cos(a) * r * .92, .12 * sin(a * 2)); } }); }
}

/*@意味 曲の気分の色*/ // 朝の曲=みどり／夕やけの曲=紅葉／星の夜の曲=青とすみれ
const TINT = [['#000000', '#000000', 0], ['#ff5f1c', '#ffcb30', .84], ['#12b4d6', '#b27bff', .84]].map(([a, b, k]) => ({ a: new Color(a), b: new Color(b), k }));
export function moodTint(i, k) { const T = TINT[i % 3]; if (T.k) { U.uMoA.value.lerp(T.a, U.uMoK.value < .02 ? 1 : k); U.uMoB.value.lerp(T.b, U.uMoK.value < .02 ? 1 : k); } U.uMoK.value += (T.k - U.uMoK.value) * k; }
