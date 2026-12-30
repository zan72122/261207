import * as THREE from 'three';
import { shader, lerp, clamp } from '../engine/common.js';
import * as L from './layout.js';
const WFS = (extra = '') => `varying vec3 wp; varying vec4 k; uniform float uOn; uniform vec3 top,hor;
  void main(){ if(uOn<.004) discard; vec2 f=k.xy; float dep=k.z, sp=k.w; 
    float t=uTime*sp; float ph=fract(t*.5), p2=fract(t*.5+.5); vec2 q=vec2(f.x*.8,f.y);
    vec4 a=texture(uNoise,vec2(q.x,q.y*.30-ph*.55)*.36+.1), b=texture(uNoise,vec2(q.x,q.y*.30-p2*.55)*.36+.57); vec4 m=mix(a,b,abs(ph*2.-1.));
    vec4 c1=texture(uNoise,wp.xz*.55+vec2(uTime*.05,uTime*.03)), c2=texture(uNoise,wp.xz*.83-vec2(uTime*.04,-uTime*.05));
    vec2 g=(vec2(m.r-m.g, m.g-m.a))*(.18+.55*min(sp,1.4)) + (vec2(c1.g-c2.g,c1.r-c2.r))*.16; vec3 n=normalize(vec3(g.x,1.,g.y));
    vec3 V=normalize(uEye-wp); float nv=sat(dot(n,V)); float F=.03+.97*pow(1.-nv,5.); vec3 R=reflect(-V,n); R.y=abs(R.y);
    vec4 sh=shadeAt(wp); vec3 sky=mix(hor,top,pow(sat(R.y*1.35),.52)); vec3 trees=vec3(.10,.17,.05)*(uSkyCol*1.1+uSunCol*.10); float tr=smoothstep(.42+.18*c1.b,.20,R.y); sky=mix(sky,trees,tr*.85); sky=mix(sky,trees*1.4,(1.-sh.r)*.75);
    float sun=bakedSun(wp,vec3(0,1,0)); vec3 sc=mix(vec3(.12,.20,.13),vec3(.035,.095,.075),sat(dep*1.1)); vec3 body=sc*(uSkyCol*.9+uSunCol*sun*.22);
    float al=1.-exp(-max(dep,0.)*2.3); al=clamp(al*.80+.16,0.,.95); 
    float foam=smoothstep(.62,.86,m.r*.6+m.g*.5+ (sp-1.05)*.55 + .30*smoothstep(.22,.0,dep)); foam*=smoothstep(.0,.05,dep+.04);
    vec3 col=mix(body,sky,F); vec3 H=normalize(uSunDir+V); col+=uSunCol*sun*pow(sat(dot(n,H)),260.)*3.5; col+=lampSum(wp,n,0.)*.16;
    float ca=pow(sat(1.-abs(c1.g-c2.g)*5.),6.)*(1.-sat(dep*1.2))*sun; col+=uSunCol*ca*.10;
    col=mix(col,(uSkyCol*.85+uSunCol*sun*.30)*.92,foam*.85); al=max(al,max(foam*.9,F)); al*=smoothstep(-.03,.05,dep)*uOn; ${extra}
    gl_FragColor=vec4(finish(fogged(col,wp)),al); }`;
const VS = `attribute vec4 kk; varying vec3 wp; varying vec4 k; void main(){ k=kk; wp=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }`;
export function waterMat(day, on = 1, extra) { return shader({ vs: VS, fs: WFS(extra), transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uOn: { value: on }, top: day.u.top, hor: day.u.hor } }); }
const geoOf = (pos, kk, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('kk', new THREE.Float32BufferAttribute(kk, 4)); g.setIndex(idx); g.computeBoundingSphere(); return g; };
export function river(day) {
  const P = [], K = [], I = [], R = L.RIVER, C = 11; let len = 0; const S = []; for (let i = 0; i < R.length - 1; i++) for (let q = 0; q < 2; q++) S.push(R[i].map((v, c) => lerp(v, R[i + 1][c], q / 2)));
  for (let i = 0; i < S.length; i++) { const a = S[Math.max(i - 1, 0)], b = S[Math.min(i + 1, S.length - 1)], s = S[i]; let dx = b[0] - a[0], dz = b[1] - a[1]; const q = Math.hypot(dx, dz); dx /= q; dz /= q; if (i) len += Math.hypot(s[0] - S[i - 1][0], s[1] - S[i - 1][1]) + Math.abs(s[2] - S[i - 1][2]) * 1.4; const fall = clamp(Math.abs(b[2] - a[2]) / q * 2.2); const w = s[3] + 1.5;
    for (let j = 0; j < C; j++) { const u = j / (C - 1) * 2 - 1, x = s[0] - dz * u * w, z = s[1] + dx * u * w, y = s[2] + Math.sin(i * 2.1 + j) * .012 * (1 + fall * 3); P.push(x, y, z); K.push(u * w, len, Math.max(y - L.H(x, z), fall > .4 ? .5 * (1 - Math.abs(u) ** 6) : -1), .55 + fall * 2.3); if (i < S.length - 1 && j < C - 1) { const v = i * C + j; I.push(v, v + 1, v + C, v + 1, v + C + 1, v + C); } } }
  const m = new THREE.Mesh(geoOf(P, K, I), waterMat(day)); m.renderOrder = 3; m.name = 'river'; m.matrixAutoUpdate = false; return m; }
export function calm(m) { const f = m.material; f.fragmentShader = f.fragmentShader.replace('(.18+.55*min(sp,1.4))', '.02').replace('*.16; vec3 n', '*.03; vec3 n').replace('float al=1.-exp(-max(dep,0.)*2.3);', 'float al=1.-exp(-max(dep,0.)*11.); dep=max(dep,.0); F=max(F,.10);').replace('+ .30*smoothstep(.22,.0,dep)', '- .3'); return m; } // 田の水：波がほとんどなく、空と山を映す
export function sheet(day, outline, y, sp = .12, on = 1) { // 池・田の水面
  const P = [], K = [], I = []; const n = outline.n || 14, { x0, x1, z0, z1 } = outline; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, j / n); P.push(x, y, z); K.push(x - x0, z - z0, outline.r ? Math.min(y - L.H(x, z), .5) : y - L.H(x, z), sp); if (i < n && j < n) { const v = j * (n + 1) + i; I.push(v, v + n + 1, v + 1, v + 1, v + n + 1, v + n + 2); } }
  const m = new THREE.Mesh(geoOf(P, K, I), waterMat(day, on)); m.renderOrder = 3; m.matrixAutoUpdate = false; return m; }
export function ribbon(day, pts, w, sp = 1.4, dep = .12, on = 1) { // 溝・筧を走る細い水。長さ方向に先端(uHead)まで見える
  const P = [], K = [], I = []; let len = 0; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)]; let dx = b[0] - a[0], dz = b[2] - a[2]; const q = Math.hypot(dx, dz) || 1; dx /= q; dz /= q; if (i) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); for (const u of [-1, -.33, .33, 1]) { P.push(pts[i][0] - dz * u * w, pts[i][1] - Math.abs(u) * .004, pts[i][2] + dx * u * w); K.push(u * w * 3, len, dep * (1 - .6 * u * u), sp); } if (i < pts.length - 1) for (let j = 0; j < 3; j++) { const v = i * 4 + j; I.push(v, v + 1, v + 4, v + 1, v + 5, v + 4); } }
  const mat = waterMat(day, on, `if(k.y>uHead) discard; al=max(al,.55);`); mat.fragmentShader = mat.fragmentShader.replace('uniform float uOn;', 'uniform float uOn,uHead;').replace('.30*smoothstep(.22,.0,dep)', '-.03').replace('foam*.85)', 'foam*.6)'); mat.uniforms.uHead = { value: 1e3 }; const m = new THREE.Mesh(geoOf(P, K, I), mat); m.renderOrder = 3; m.userData.len = len; m.matrixAutoUpdate = false; return m; }
