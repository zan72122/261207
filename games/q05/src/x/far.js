// 遠景（灯台・家・木・旗・船）。静かな物は1つの網目にまとめ、灯りの帯・旗と花・船を1つずつ足す（描画は計4回）
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { geom } from '../models.js';
import { U, toyMat, SKY } from '../gfx.js';
import { swell } from '../sim.js';
import { clamp, ss, damp, lerp, outBack } from '../util.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, C = new THREE.Color(), TAU = Math.PI * 2;
const uLit = { value: 0 }, uFlare = { value: 0 }, uAng = { value: 0 }, uLamp = { value: new V3() }, uFoot = { value: new V3() };
const FLAG = ['#35b8a6', '#ff7391', '#ffb52e', '#8a92f0', '#74c95e'], BLOOM = ['#fff3dc', '#ff9db4', '#ffd34f', '#c9b6ff', '#ff9c66'];   // 旗は瓶の色と同じ順（手紙ごとの色）、花は草の上で見分けやすい色

// ------------------------------------------------------------ ねんどの形
/** 色と陰り。a が 2 以上なら灯り（2＋ともる遅れ） */
function paint(g, col, a = 1) { const n = g.attributes.position.count, c = new Float32Array(n * 4), P = g.attributes.position; C.set(col); for (let i = 0; i < n; i++) { c[i * 4] = C.r; c[i * 4 + 1] = C.g; c[i * 4 + 2] = C.b; c[i * 4 + 3] = typeof a === 'function' ? a(P.getX(i), P.getY(i), P.getZ(i)) : a; } g.setAttribute('color', new THREE.BufferAttribute(c, 4)); g.deleteAttribute('uv'); return g; }
const E1 = new THREE.Euler(), Q1 = new THREE.Quaternion(), S1 = new V3(), T1 = new V3();
const put = (g, x = 0, y = 0, z = 0, ry = 0, s = 1, rz = 0, rx = 0) => g.applyMatrix4(new M4().compose(T1.set(x, y, z), Q1.setFromEuler(E1.set(rx, ry, rz)), S1.setScalar(s)));
const ball = (x, y, z, rx, ry, rz, col, a, n = 10, m = 6) => paint(put(new THREE.SphereGeometry(1, n, m).scale(rx, ry, rz), x, y, z), col, a);
const turn = (pts, n, col, a) => paint(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), col, a);
const rod = (a, b, r, col, n = 5) => { const d = new V3().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); return paint(g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), col); };
/** 角の丸い板：rad(θ)＝中心からの半径、h＝厚みの半分、e が小さいほど平たい */
function slab(rad, h, e, col, a, n = 16, m = 5, cx = 0, cy = 0) { const P = [], I = []; for (let j = 0; j <= m; j++) { const f = -Math.PI / 2 + Math.PI * j / m, q = Math.max(0, Math.cos(f)) ** e, z = h * Math.sign(Math.sin(f)) * Math.abs(Math.sin(f)) ** e; for (let i = 0; i < n; i++) { const t = i / n * TAU, r = j === 0 || j === m ? 0 : rad(t) * q; P.push(cx + Math.cos(t) * r, cy + Math.sin(t) * r, z); if (j < m) { const k = (i + 1) % n, b = j * n; I.push(b + i, b + k, b + n + k, b + i, b + n + k, b + n + i); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return paint(g, col, a); }
/** 多角形（左回り）を角丸の板にする */
function poly(pts, h, col, { e = .4, p = 7, a = 1, n = 16, m = 5 } = {}) { let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x / pts.length; cy += y / pts.length; } const F = pts.map(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length], l = Math.hypot(u - x, v - y), nx = (v - y) / l, ny = (x - u) / l; return [nx, ny, nx * (x - cx) + ny * (y - cy)]; }); return slab(t => { let s = 0; const c = Math.cos(t), d = Math.sin(t); for (const [x, y, k] of F) s += Math.max(0, (x * c + y * d) / k) ** p; return s ** (-1 / p); }, h, e, col, a, n, m, cx, cy); }
const box = (w, h) => [[-w, 0], [w, 0], [w, h], [-w, h]];
const foot = (y0, d = .22, lo = .5) => (x, y) => lerp(lo, 1, ss(0, d, y - y0));   // 地面に近いほど陰る

// ------------------------------------------------------------ 材質：おもちゃの材質に、遠さのかすみと窓の灯りを足す
function farMat() {
  const m = toyMat({ rough: .7, rim: .2 }), o = m.onBeforeCompile; m.onBeforeCompile = s => { o(s); s.uniforms.uLit = uLit; s.uniforms.uFlare = uFlare;
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vRest;', 'varying vec3 vRest; uniform vec3 uHaze; uniform float uLit,uFlare;').replace('outgoingLight=all(lessThan', `{ float w=step(1.5,vColor.a), k=smoothstep(vColor.a-2.,vColor.a-1.7,uLit); outgoingLight=mix(outgoingLight,vec3(1.75,1.12,.42)*(1.+uFlare*.7),w*max(k,uFlare*.8)); float hd=distance(cameraPosition,vWp); outgoingLight=mix(outgoingLight,uHaze,(1.-w*k*.8)*clamp(smoothstep(30.,330.,hd)*.9+.05+.22*smoothstep(3.2,-.2,vWp.y),0.,.8)); }\noutgoingLight=all(lessThan`); };
  m.customProgramCacheKey = () => 'toyfar'; return m;
}

// ------------------------------------------------------------ 建物と木（島の座標）
function tower(gy) {
  const L = [], R = '#dd5546', W = '#fbf1e2', B = '#8d5b49', y0 = gy - .10, y1 = 2.55, rr = t => .375 - .145 * t + .05 * (1 - t) ** 5;
  for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5, q = [], y = t => lerp(y0, y1, t); q.push([rr(a) - .02, y(a)]); for (const t of [.10, .5, .90]) q.push([rr(lerp(a, b, t)) + (t === .5 ? .012 : .004), y(lerp(a, b, t))]); q.push([rr(b) - .02, y(b)]); L.push(turn(q, 20, i % 2 ? R : W, i ? 1 : foot(gy, .3, .55))); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .1, r = .075 + .018 * Math.sin(i * 2.4); if (Math.abs(Math.atan2(Math.sin(a - 1.57), Math.cos(a - 1.57))) < .35) continue; L.push(ball(Math.cos(a) * .44, gy + .035, Math.sin(a) * .44, r * 1.35, r, r * 1.2, i % 3 ? '#cdb9a2' : '#b9a596', foot(gy - .05, .14), 8, 5)); }   // 土台の石
  L.push(turn([[.225, 2.44], [.27, 2.50], [.345, 2.545], [.375, 2.575], [.375, 2.61], [.34, 2.635], [.10, 2.635]], 20, B));                      // 見晴らし台
  const rail = new THREE.TorusGeometry(.345, .024, 5, 20).rotateX(Math.PI / 2).translate(0, 2.80, 0); L.push(paint(rail, W)); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .17, x = Math.cos(a) * .345, z = Math.sin(a) * .345; L.push(rod(new V3(x, 2.62, z), new V3(x, 2.80, z), .019, W)); }
  L.push(turn([[.02, 2.62], [.165, 2.64], [.185, 2.70], [.185, 2.92], [.165, 2.97], [.02, 2.98]], 14, '#ffe9b8', 2.06)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52, x = Math.cos(a) * .19, z = Math.sin(a) * .19; L.push(rod(new V3(x, 2.63, z), new V3(x, 2.97, z), .02, B)); }
  L.push(turn([[.18, 2.955], [.275, 2.95], [.30, 2.975], [.285, 3.01], [.21, 3.09], [.13, 3.20], [.07, 3.29], [.0, 3.32]], 20, R)); L.push(ball(0, 3.36, 0, .062, .062, .062, '#ffc64a', 1, 10, 7));
  const win = (y, a) => { const r = rr((y - y0) / (y1 - y0)), w = put(poly([[-.085, -.10], [.085, -.10], [.085, .06], [0, .14], [-.085, .06]], .045, B, { p: 6, n: 14, m: 4 }), 0, y, r, 0), g = put(poly([[-.055, -.07], [.055, -.07], [.055, .045], [0, .10], [-.055, .045]], .03, '#a9d5e2', { p: 6, n: 12, m: 4, a: 2.25 + y * .1 }), 0, y, r + .035); for (const q of [w, g]) L.push(q.rotateY(a)); }; win(1.80, .34); win(2.37, -.22);
  const d = rr(.08); L.push(put(poly([[-.155, 0], [.155, 0], [.155, .27], [0, .42], [-.155, .27]], .06, '#fff3dc', { p: 6, a: foot(0, .2, .7) }), 0, gy - .03, d - .01), put(poly([[-.115, 0], [.115, 0], [.115, .24], [0, .36], [-.115, .24]], .05, '#4d95ad', { p: 6, a: foot(0, .2, .7) }), 0, gy - .02, d + .03), ball(.06, gy + .15, d + .09, .02, .02, .02, '#ffc64a', 1, 6, 4));
  L.push(put(slab(t => .20, .035, .5, '#d9c7ae', 1, 12, 4), 0, gy - .02, d + .12, 0, 1, 0, 1.57)); return L;
}
function house(gy, roof = '#4c93b6', far = false) {
  const L = [poly(box(.25, .36), .19, '#fff0d8', { e: .28, p: 9, a: foot(.02, .22, .6), n: 20, m: 6 }), put(poly([[-.37, 0], [.37, 0], [0, .36]], .25, roof, { e: .3, p: 5.5, n: 20, m: 6, a: foot(0, .10, .72) }), 0, .29, 0), put(ball(0, 0, 0, .05, .11, .05, '#d98b62', 1, 8, 5), .17, .55, -.04)];
  L.push(put(poly([[-.075, 0], [.075, 0], [.075, .15], [0, .22], [-.075, .15]], .035, '#c96a4a', { p: 6, n: 12, m: 4 }), -.10, .0, .19));
  if (!far) L.push(put(slab(t => .083, .035, .5, '#c96a4a', 1, 12, 4), .11, .185, .19)); L.push(put(slab(t => .058, .03, .5, '#a9d5e2', 2.12, 10, 4), .11, .185, .215));
  for (const g of L) g.translate(0, gy - .03, 0); return L;
}
function tree(h, r, col, n = 12) { const L = [rod(new V3(0, -.08, 0), new V3(.01, h - r * .5, 0), .042, '#a77752'), ball(0, h, 0, r, r * .98, r, col, (x, y) => lerp(.55, 1, ss(-1, .4, (y - h) / r)), n, n > 10 ? 8 : 6)]; if (n > 10) L.push(ball(r * .62, h - r * .38, r * .25, r * .58, r * .55, r * .58, col, (x, y) => lerp(.55, 1, ss(-.7, .3, (y - h + r * .38) / r)), 10, 6)); return L; }

function boatGeo() {   // 手紙の絵の舟（だいだいの船体、黄と桃の帆）
  const L = [], O = '#f5834a', B = '#8a5a42', hull = new THREE.SphereGeometry(1, 20, 10), P = hull.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, Math.sign(x) * Math.abs(x) ** .82 * (1 - .14 * Math.max(0, -y)), (y < 0 ? y * .46 : y * .05) + .13 * x * x + .20, z * .40); } hull.computeVertexNormals(); L.push(paint(hull, O, (x, y) => lerp(.72, 1, ss(-.2, .1, y))));
  const rim = Array.from({ length: 28 }, (_, i) => { const t = i / 28 * TAU, x = Math.cos(t); return new V3(Math.sign(x) * Math.abs(x) ** .82, .13 * x * x + .22, Math.sin(t) * .40); }); L.push(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 28, .045, 5, true), '#fff0d8'));
  L.push(rod(new V3(0, .1, 0), new V3(0, 1.92, 0), .038, B, 7));
  const sail = (pts, col) => { const g = poly(pts, .05, col, { e: .6, p: 4.6, n: 22, m: 8 }), q = g.attributes.position; g.computeBoundingBox(); const b = g.boundingBox; for (let i = 0; i < q.count; i++) { const u = (q.getX(i) - b.min.x) / (b.max.x - b.min.x), v = (q.getY(i) - b.min.y) / (b.max.y - b.min.y); q.setZ(i, q.getZ(i) + .16 * Math.sin(clamp(u) * 3.14) * (1 - v * v)); } g.computeVertexNormals(); L.push(g); };
  sail([[.09, .44], [.98, .50], [.09, 1.80]], '#ff8fa3'); sail([[-.80, .50], [-.09, .44], [-.09, 1.55]], '#ffd154');
  L.push(poly([[0, 1.80], [0, 2.02], [-.30, 1.91]].reverse(), .025, '#dd5546', { p: 5, n: 10, m: 4 }).translate(-.02, .02, 0)); L.push(rod(new V3(-.90, .28, 0), new V3(-.90, .56, 0), .024, B), ball(-.90, .60, 0, .085, .095, .085, '#ffe9b8', 2.1, 9, 6));   // 舳先の灯り
  return mergeGeometries(L);
}

// ------------------------------------------------------------ 灯りの帯・にじみ・海に映る光（水の場面で加算、奥行きは自分で比べる）
function beam() {
  const P = [], K = [], I = [], cone = s => { const b = P.length / 3; for (let j = 0; j <= 5; j++) for (let i = 0; i <= 14; i++) { const t = j / 5, a = i / 14 * TAU, r = .50 + t * 1.45; P.push(s * (.5 + t * 10.5), Math.cos(a) * r - t * .7, Math.sin(a) * r); K.push(0, t, a, s); if (j < 5 && i < 14) { const q = b + j * 15 + i; I.push(q, q + 1, q + 15, q + 1, q + 16, q + 15); } } }; cone(1); cone(-1);
  const quad = k => { const b = P.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(0, 0, 0); K.push(k, u, v, 0); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }; quad(1); quad(2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uLit, uFlare, uAng, uLamp, uFoot }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 k; uniform vec3 uLamp,uFoot; uniform float uAng,uFlare; varying vec4 vK; varying vec3 vN,vV; varying float vD,vF; void main(){ vK=k; vec3 w; vN=vec3(0.,1.,0.); float c=cos(uAng),s=sin(uAng); vec3 e=normalize(cameraPosition-uLamp); vF=abs(dot(e,vec3(c,0.,-s))); if(k.x<.5){ mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c); w=uLamp+R*position; vN=R*vec3(0.,cos(k.z),sin(k.z)); } else if(k.x<1.5){ vec3 r=normalize(cross(vec3(0.,1.,0.),e)); w=uLamp+e*2.5+(r*k.y+cross(e,r)*k.z)*(5.2+uFlare*3.); } else { vec3 d=normalize(vec3(e.x,0.,e.z)); w=vec3(uFoot.x,.12,uFoot.z)+d*(k.z*.5+.5)*26.+vec3(d.z,0.,-d.x)*k.y*2.6; } vV=cameraPosition-w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); vD=gl_Position.w; }`,
    fragmentShader: `varying vec4 vK; varying vec3 vN,vV; varying float vD,vF; ${SKY} uniform sampler2D uScene,uTile; uniform vec2 uRes; uniform float uLit,uFlare; void main(){ float sd=texture2D(uScene,gl_FragCoord.xy/uRes).a, a; vec3 c=vec3(1.,.74,.36); if(vK.x<.5){ float n=abs(dot(normalize(vN),normalize(vV))); a=pow(n,1.7)*pow(1.-vK.y,1.5)*(.62+.35*uFlare)*smoothstep(0.,1.2,sd-vD); } else if(vK.x<1.5){ float r=length(vK.yz); a=pow(max(0.,1.-r),2.2)*(.30+.14*smoothstep(.55,1.,vF)+.50*uFlare)*step(vD,sd); } else { float t=vK.z*.5+.5, n=texture2D(uTile,vec2(vK.y*.05+.3,t*1.1+uTime*.010)).b*.55+texture2D(uTile,vec2(vK.y*.10,t*2.6-uTime*.014)).g*.65; a=(1.-t)*smoothstep(0.,.06,t)*exp(-vK.y*vK.y*5.)*smoothstep(.40,.66,n)*(.75+.40*uFlare)*step(vD,sd); } gl_FragColor=vec4(c*a*max(uLit,uFlare),1.); }` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 2; return q;
}

// ------------------------------------------------------------ 手紙が届くたびに増える旗と花（6つまで。その後は新しい手紙の色に変わる）
const dec = { mesh: null, parts: [], pop: new Float32Array(7), on: 0, base: null, mask: null };
function decor(isle, ground) {
  const L = [], add = (g, slot, piv, kind, tint) => { L.push(g); dec.parts.push({ n: g.attributes.position.count, slot, piv: piv.clone().applyMatrix4(isle), kind, tint }); };
  const A = new V3(.66, 2.52, .10), B = new V3(-1.30, ground(-1.3, .42) + .84, .42), at = (t, o = new V3()) => { o.lerpVectors(A, B, t); o.y -= .72 * t * (1 - t); return o; };
  const rope = Array.from({ length: 13 }, (_, i) => at(i / 12)); add(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rope), 16, .013, 4), '#fff0d8'), 6, A, 0); add(mergeGeometries([rod(new V3(B.x, B.y - 1, B.z), B, .032, '#a77752', 6), ball(B.x, B.y + .02, B.z, .055, .055, .055, '#ffc64a', 1, 8, 6)]), 6, new V3(B.x, B.y - .9, B.z), 0);
  for (let i = 0; i < 6; i++) { const p = at((i + .75) / 6.6); add(poly([[-.115, 0], [0, -.27], [.115, 0]], .016, '#ffffff', { e: .3, p: 6.5, n: 12, m: 4 }).translate(p.x, p.y + .005, p.z), i, p, 1, 1); }
  [[.30, .56], [1.50, .62], [-.04, .68], [1.86, .36], [-1.10, .64], [.64, .74]].forEach(([x, z], i) => { const y = ground(x, z), o = new V3(x, y - .03, z); [[-.10, .13, .125], [.09, .22, .105]].forEach(([dx, h, r], k) => { add(rod(new V3(x + dx * .5, y - .05, z), new V3(x + dx, y + h, z), .016, '#5d9a4c', 4), i, o, 0); add(slab(t => r * (.70 + .34 * Math.abs(Math.cos(t * 2.5 + k))), .035, .6, '#ffffff', 1, 25, 4).rotateX(-.12).translate(x + dx, y + h, z + .03), i, o, 0, 1); add(ball(x + dx, y + h, z + .065, r * .36, r * .36, .03, '#ffd154', 1, 7, 4), i, o, 0); }); });
  const g = mergeGeometries(L).applyMatrix4(isle); dec.base = g.attributes.position.array.slice(); g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.computeBoundingSphere(); dec.pop.fill(0); dec.on = 0; return g;
}
/** 旗・花の大きさ（pop）と旗のゆれを頂点に書く */
function dress(t, all) {
  const g = dec.mesh.geometry, P = g.attributes.position.array, B = dec.base; let i = 0; for (const q of dec.parts) { const e = i + q.n * 3; if (all || q.kind) { const k = dec.pop[q.slot], a = q.kind ? .17 * Math.sin(t * 2.1 + q.slot * .9) + .07 * Math.sin(t * 3.7 + q.slot * 2.1) : 0, c = Math.cos(a) * k, s = Math.sin(a) * k, X = q.piv.x, Y = q.piv.y, Z = q.piv.z; for (let j = i; j < e; j += 3) { const x = B[j] - X, y = B[j + 1] - Y; P[j] = X + x * c - y * s; P[j + 1] = Y + x * s + y * c; P[j + 2] = Z + (B[j + 2] - Z) * k; } } i = e; } g.attributes.position.needsUpdate = true;
}
function tint(slot, c) { const A = dec.mesh.geometry.attributes.color, a = A.array; let i = 0; for (const q of dec.parts) { C.set((q.kind ? FLAG : BLOOM)[c]); if (q.slot === slot && q.tint) for (let j = i; j < i + q.n; j++) { a[j * 4] = C.r; a[j * 4 + 1] = C.g; a[j * 4 + 2] = C.b; } i += q.n; } A.needsUpdate = true; }

// ------------------------------------------------------------ 組み立て
let land, boat, bx = 9, bv = 0, bhop = 9, count = 0, tPop = 9, pslot = 0, flare = 0, flareV = 0, light; const boatP = new V3(), pTop = new V3(), pLow = new V3();
/** 起動時に一度だけ。G.W.A＝不透明の場面、G.W.B＝水・ガラス等の場面 */
export function build(G) {
  const W = G.W, src = geom('isle'), sp = src.attributes.position, ground = (x, z) => { let y = -9; for (let i = 0; i < sp.count; i++) if (Math.abs(sp.getX(i) - x) < .09 && Math.abs(sp.getZ(i) - z) < .09 && sp.getY(i) > y) y = sp.getY(i); return y; }, mat = farMat(), all = [];
  for (const g of W.isles) { g.children[0].material = mat; g.updateMatrixWorld(); } const [I0, I1, I2] = W.isles, set = (I, L, x, z, ry = 0, s = 1, y = 0) => { for (const g of L) all.push(put(g, x, y, z, ry, s).applyMatrix4(I.matrixWorld)); }, stand = (I, L, x, z, ry, s) => set(I, L, x, z, ry, s, ground(x, z) - .02);
  const tx = .95, tz = -.1, gy = 1.17, hx = -.52, hz = .40; set(I0, tower(gy), tx, tz); stand(I0, house(.03), hx, hz, .22, 1.12); stand(I0, tree(.52, .23, '#79b85a'), 1.66, .10, 0, 1); stand(I0, tree(.62, .24, '#6aa84f'), .22, -.30, 2.2, 1); stand(I0, tree(.40, .20, '#86c25f'), -1.72, .34, .4, 1);
  const f1 = 2.98; stand(I1, house(.03, '#e08a4e', true), .72, -.42, Math.PI, 1); stand(I1, tree(.50, .24, '#79b85a', 10), 1.45, -.30, f1, 1); stand(I1, tree(.62, .27, '#6aa84f', 10), .12, -.10, f1, 1); stand(I1, tree(.38, .19, '#86c25f', 10), -1.2, -.32, f1, 1); stand(I2, tree(.56, .27, '#79b85a', 10), .55, .35, 0, 1); stand(I2, tree(.44, .22, '#86c25f', 10), .80, -.45, 0, 1);
  land = new THREE.Mesh(mergeGeometries(all), mat); W.A.add(land);
  // 灯台の島：小道を頂点の色で描き、建物の足もとに陰りをつける（形は増やさない）
  { const g = src.clone(), c = g.attributes.color.clone(), a = c.array, wy = [[.95, 1.16], [.66, .98], [.30, .84], [.26, .66], [.62, .50], [.70, .32], [.42, .14], [.20, -.08]], br = [[.27, .74], [-.05, .60], [-.36, .56], [-.58, .60]], sd = [C.set('#ffe2b4').r * 65535, C.g * 65535, C.b * 65535]; const near = (L, x, y) => { let m = 9; for (let i = 0; i < L.length - 1; i++) { const [p, q] = L[i], [u, v] = L[i + 1], dx = u - p, dy = v - q, t = clamp(((x - p) * dx + (y - q) * dy) / (dx * dx + dy * dy)); m = Math.min(m, Math.hypot(x - p - dx * t, (y - q - dy * t) * 1.15)); } return m; };
    for (let i = 0; i < c.count; i++) { const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i); if (z > .22) { const k = ss(.105, .065, Math.min(near(wy, x, y), near(br, x, y))); for (let j = 0; j < 3; j++) a[i * 4 + j] = lerp(a[i * 4 + j], sd[j], k); } const sh = Math.max(ss(.78, .36, Math.hypot(x - tx - .08, z - tz)) * (y > .9 ? 1 : 0), ss(.52, .24, Math.hypot(x - hx - .05, z - hz + .02)) * (y > .4 && y < .9 ? 1 : 0)); a[i * 4 + 3] *= 1 - .45 * sh; } g.setAttribute('color', c); I0.children[0].geometry = g; }
  boat = new THREE.Group(); boat.add(new THREE.Mesh(boatGeo(), mat)); boat.scale.setScalar(1.75); W.A.add(boat);
  dec.parts.length = 0; dec.mesh = new THREE.Mesh(decor(I0.matrixWorld, ground), mat); dec.mesh.visible = false; W.A.add(dec.mesh); count = 0;
  light = beam(); W.B.add(light); uLamp.value.set(tx, 2.80, tz).applyMatrix4(I0.matrixWorld); uFoot.value.set(tx, 0, 1.5).applyMatrix4(I0.matrixWorld); pTop.copy(uLamp.value); pTop.y -= .8; pLow.set(tx - .2, 1.55, tz).applyMatrix4(I0.matrixWorld);
}
const seen = s => s === 'sea' || s === 'leap' || s === 'finale' || s === 'intro';
/** 毎歩（1/60秒）。ここで new しない */
export function tick(dt, G) {
  const s = G.stage, m = ((G.mood % 3) + 3) % 3, on = seen(s) || G.view === 'letter' || G.view === 'final' || G.st < 2.5; uLit.value = ss(1.12, 1.62, m) * (1 - ss(2.45, 2.95, m));
  flareV += ((flare > 0 ? 1 : 0) - uFlare.value) * dt * 14 - flareV * dt * 6; flare -= dt; uFlare.value = clamp(uFlare.value + flareV * dt); if (flare <= 0 && uFlare.value < .002) uFlare.value = 0; land.visible = on; dec.mesh.visible = on && count > 0; light.visible = on && (uLit.value > .01 || uFlare.value > .01); uAng.value = (G.t * .42) % TAU;
  // 届いた手紙の数だけ旗と花。手紙が開いた少し後に、1つふくらんで生まれる
  if (s === 'finale' && G.f.open && !G.f.farT) G.f.farT = G.t; const want = G.round + (G.f.farT && G.t - G.f.farT > 1.5 ? 1 : 0);
  if (count < want) { while (count < want) { pslot = count % 6; if (count) dec.pop[pslot] = 1; tint(pslot, count % 5); count++; } dec.pop[6] = Math.max(dec.pop[6], .001); for (let i = 0; i < Math.min(6, count); i++) if (i !== pslot) dec.pop[i] = 1; tPop = 0; if (s === 'finale') { G.snd.play('shell', 7); flare = .35; } }
  if (on && count) { const grow = tPop < 1.1; tPop += dt; if (grow) { const k = clamp(tPop / .75); dec.pop[pslot] = count > 6 ? 1 + .45 * Math.sin(k * 3.14) : k ? outBack(k) : 0; if (count === 1) dec.pop[6] = outBack(clamp(tPop / .5)); else dec.pop[6] = 1; } dress(G.t, grow); }
  // 帆船：右からゆっくり、手紙と潮の間のあいた海へ。戻るのは画面に映らない間
  if (s === 'beach' || s === 'pools') { bx = 11; bv = 0; } else { const goal = s === 'sea' ? lerp(10, 5.2, clamp(-(G.turtle.p.z + 4) / 6)) : s === 'leap' ? 1.5 : s === 'finale' ? -.5 - G.st * .05 : s === 'intro' ? 3 : bx; bv = damp(bv, clamp((goal - bx) * .35, -.7, 0), .8, dt); bx += bv * dt; }
  if (on) { const S = G.W.sea, z = -50, y = swell(bx, z, S.t, S.swellK), k = bhop < 1.6 ? Math.exp(-bhop * 2.2) : 0; bhop += dt; boatP.set(bx, y * 1.6 + .10 + Math.abs(Math.sin(bhop * 6)) * .9 * k, z); boat.position.copy(boatP); boat.rotation.set(.05 * Math.sin(G.t * 1.1), .30, (swell(bx + 1.5, z, S.t, S.swellK) - swell(bx - 1.5, z, S.t, S.swellK)) * .9 + .055 * Math.sin(G.t * 1.35) + .16 * Math.sin(bhop * 9) * k); boatP.y += 1.7; } boat.visible = on;
}
/** 指を置いた瞬間。d＝視線の単位ベクトル。自分の物に当たったら反応して true */
export function touch(d, G) {
  if (!seen(G.stage) || d.y < -.045) return false;
  if (G.ray(d, boatP, 2.4)) { bhop = 0; G.snd.play('whale', .4); G.after(.12, () => G.snd.play('drip', .3)); return true; }
  if (G.ray(d, pTop, 4.2) || G.ray(d, pLow, 4.6)) { flare = .75; G.snd.play('up', 2); return true; } return false;
}
