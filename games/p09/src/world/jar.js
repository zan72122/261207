// しずくがめ（器・水・木の根の管・樋を流れる水）と、しずくの粒
import * as THREE from 'three';
import { GB, rng, curve } from '../geo/gb.js';
import { P, C, mix, oklch } from '../gfx/palette.js';
import { ISLANDS, BRIDGES, BW, bridgeY, gatesOf } from './layout.js';
import { SHOPS, JAR } from './specs.js';
import { nest, crate, barrel, dropPot } from './shop.js';
import { kindGeo, KI, color } from '../goods/kinds.js';
import { enc } from '../gfx/palette.js';
import { mossAt, uber, U } from '../gfx/uber.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const good = (g, id, ci = 0, s = 1) => g.push().S(s).add(kindGeo(KI[id], 0), { tint: enc(color(KI[id], ci)), mask: 0 }).pop();
export const jarR = y => { const t = Math.min(1, Math.max(0, y / 2.05)); return Math.max(.02, .92 * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .72)); };
// 高さは「かめの置き場」の座標。水面は WY+水位、満ちると FULL に来る。花輪はその高さに結んである
export const WY = .38, GY = .36, LV = k => .04 + Math.pow(k, .88) * 1.62, FULL = WY + LV(1);
const rr = h => jarR(h - GY) + .03, at = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
// ---- 器と水の見え方。共通の材質（uber）に、最後の色だけ足す ----
export const JU = { uRp: { value: new THREE.Vector4(-99, -99, -99, 0) }, uFull: { value: -99 }, uR: { value: 1 } };
const JD = /*glsl*/`uniform vec4 uRp; uniform float uFull,uR,uNight;
float jw(vec2 q){ float d=length(q),w=.007*sin(q.x*6.+uTime*2.1)+.006*sin(q.y*7.3-uTime*1.7); for(int i=0;i<3;i++){ float a=uTime-uRp[i]; if(a>0.&&a<4.) w+=.034*sin(d*17.-a*12.)*exp(-a*1.5-d*.9)*smoothstep(0.,.12,a); } return w; }
`;
const chain = (m, fs, vs) => { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = fs(s.fragmentShader.replace('void main() {', JD + 'void main() {')); if (vs) s.vertexShader = vs(s.vertexShader.replace('void main() {', JD + 'void main() {')); }; return m; };
const END = '#include <opaque_fragment>', Uj = o => ({ ...JU, uNight: U.uStar, ...o });
// ガラス：正面は澄んで、ふちは濃く。昼は青緑の線、夜は明るい線になり、どの時刻でも輪郭が残る
export const vesselGlass = (o = {}) => chain(uber({ P_GLASS: 1, P_VESSEL: 1 }, Uj(o), { transparent: true, depthWrite: false, side: THREE.DoubleSide }), s => s.replace(END, /*glsl*/`
{ vec3 Vv=normalize(vViewPosition); float e=1.-abs(dot(normal,Vv)); float ed=smoothstep(.44,.90,e); vec3 dk=mix(vec3(.055,.185,.27),vec3(.46,.66,.98),uNight); vec2 n=normal.xy; float win=smoothstep(.10,.05,abs(n.x+.50-n.y*.10))*smoothstep(.66,.42,abs(n.y-.12))+.55*smoothstep(.035,.012,abs(n.x+.70-n.y*.10))*smoothstep(.5,.3,abs(n.y-.05)); win*=gl_FrontFacing?1.:0.; float gl=exp(-max(uTime-uFull,0.)*.8)*step(uFull,uTime);
 vec3 body=mix(outgoingLight,vec3(.72,.90,.95)*mix(1.,.5,uNight),.35); outgoingLight=mix(body,dk,ed*.82)+vec3(1.,.985,.95)*win*mix(.75,.42,uNight)+vec3(1.,.92,.62)*gl*ed*.8; diffuseColor.a=clamp(mix(.07,.86,ed)+win*.42+min(.5,dot(totalSpecular,vec3(.33))*.5),0.,.94); }
` + END));
// 水：奥へ行くほど青く、日を受けた反対側に光がたまり、水ぎわが明るい線になる
const WCOL = /*glsl*/`vec3 wIn(vec3 N,vec3 V,float nv,float dep){ vec3 d=normalize(-V-(N-V*nv)*1.5); vec3 s=skyCol(vec3(d.x,abs(d.y)*.8+.08,d.z)); s=mix(vec3(dot(s,vec3(.3,.45,.25)))*vec3(.92,1.,1.1),s,.42); vec3 ab=exp(-(nv*1.25+dep*.55+.25)*vec3(2.1,.50,.16)); return s*ab*1.22; }
`;
export const waterMat = lv => chain(uber({ P_LEVEL: 1, P_JARW: 1 }, Uj({ uLevel: lv })), s => s.replace('void main() {', WCOL + 'void main() {').replace('if(vOp.y>uLevel) discard;', 'float sf=uLevel+jw(vOp.xz)-vOp.y; if(sf<0.) discard;').replace(END, /*glsl*/`
{ vec3 V=normalize(cameraPosition-vWp),N=normalize((vec4(normal,0.)*viewMatrix).xyz); float nv=clamp(dot(N,V),0.,1.),dep=max(uLevel-vOp.y,0.); vec3 c=wIn(N,V,nv,dep); vec3 sc=uSunCol*mix(1.,.55,uNight);
 float foc=pow(clamp(dot(N,normalize(vec3(-uSunDir.x,-uSunDir.y*.55,-uSunDir.z))),0.,1.),3.); c+=sc*vec3(.42,.92,.95)*foc*.85;
 vec2 q=vec2(atan(vOp.x,vOp.z)*.35,vOp.y*.30); float a=texture2D(uNoise,q+vec2(uTime*.012,uTime*.021)).b,b=texture2D(uNoise,q*1.7-vec2(uTime*.017,uTime*.009)).b; float ca=pow(1.-abs(a+b-1.),9.); c+=sc*vec3(.62,.95,1.)*ca*(.16+.30*foc)*smoothstep(1.5,.0,dep);
 float ln=smoothstep(.045,.012,vOp.y>0.?uLevel+jw(vOp.xz)-vOp.y:1.); c=mix(c,vec3(.86,.98,1.)*mix(1.,.62,uNight),ln*.85); c+=vec3(.55,.9,1.)*exp(-dep*7.)*.10;
 float f=max(uTime-uFull,0.),g=step(uFull,uTime)*exp(-f*.75); c+=vec3(1.,.90,.58)*g*(.30+1.5*exp(-pow((vOp.y-f*1.7)*3.,2.)));
 outgoingLight=c*(1.+uGlow*.30)+totalSpecular; }
` + END));
export const surfMat = () => chain(uber({ P_JARS: 1 }, Uj()), s => s.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
{ vec2 q=vOp.xz*uR; float e=.02,h=jw(q); normal=normalize((viewMatrix*vec4((h-jw(q+vec2(e,0.)))/e,1.,(h-jw(q+vec2(0.,e)))/e,0.)).xyz); }`).replace(END, /*glsl*/`
{ vec3 V=normalize(cameraPosition-vWp),N=normalize((vec4(normal,0.)*viewMatrix).xyz); float nv=clamp(dot(N,V),0.,1.),d=length(vOp.xz); vec3 r=reflect(-V,N); r.y=abs(r.y); vec3 c=skyCol(-V*vec3(1.,-1.,1.)); c=mix(vec3(dot(c,vec3(.3,.45,.25))),c,.42)*vec3(.15,.55,.80)*1.05; float a=texture2D(uNoise,vWp.xz*.42+uTime*.02).b,b=texture2D(uNoise,vWp.xz*.61-uTime*.017).b; c+=uSunCol*vec3(.7,1.,1.)*pow(1.-abs(a+b-1.),10.)*.35; c=mix(c,skyCol(r),.12+.75*pow(1.-nv,4.)); c=mix(c,vec3(.88,.98,1.)*mix(1.,.62,uNight),smoothstep(.90,.985,d)*.8);
 float f=max(uTime-uFull,0.); c+=vec3(1.,.92,.62)*step(uFull,uTime)*exp(-f*.75)*.8; outgoingLight=c*(1.+uGlow*.30)+totalSpecular; }
` + END), v => v.replace('#include <displacementmap_vertex>', 'transformed.y+=jw(position.xz*uR);\n#include <displacementmap_vertex>'));
// 樋の水：筋が下流へ走る
export const flowMat = u => chain(uber({ P_POP: 1, P_FLOW: 1 }, Uj(u)), s => s.replace(END, /*glsl*/`
{ vec3 V=normalize(cameraPosition-vWp),N=normalize((vec4(normal,0.)*viewMatrix).xyz); float nv=clamp(dot(N,V),0.,1.); float x=vUvw.x,y=vUvw.y; float a=texture2D(uNoise,vec2(x*.16-uTime*.52,y*1.1)).g,b=texture2D(uNoise,vec2(x*.34-uTime*.83,y*2.1+.4)).r; float st=smoothstep(.56,.82,a*.55+b*.45); vec3 c=skyCol(normalize(N+vec3(0.,.6,0.))); c=mix(vec3(dot(c,vec3(.3,.45,.25))),c,.42)*vec3(.17,.58,.84)*1.1; c=mix(c,vec3(.90,.985,1.)*mix(1.,.7,uNight),st*.50+pow(1.-nv,3.)*.15); outgoingLight=c*(1.+uGlow*.35)+totalSpecular*.35; }
` + END));
// ---- 形 ----
export function jarGeo() { const g = new GB(), pts = []; g.mat(C(.93, .03, 220), 'glass', .05); for (let i = 0; i <= 22; i++) { const y = i / 22 * 1.86; pts.push([i === 0 ? 0 : jarR(y) + .03, y]); } pts.push([.335, 1.90], [.395, 1.97], [.405, 1.99], [.385, 2.0], [.325, 1.93]); g.lathe(pts, 38); return g.build(); }
// 台：木の根が下から抱え、細い根が巻きのぼって、満ちる高さで花輪になる
const VINES = [0, 1, 2].map(i => { const a = .60 + i / 3 * 2 * PI; return h => a + (h - .8) * 1.35; });
export function jarStand() {
  const g = new GB(), R = rng(31); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .2, w = R.r(-.12, .12), q = i % 2 ? .62 : 1, hh = h => .52 + (h - .52) * q; g.mat(i % 2 ? P.bark : mix(P.bark, P.woodD, .5), 'wood', .86); g.tube(curve([at(a - .12, 1.55 + w, -.1), at(a, 1.16 + w * .5, .14), at(a + .16, rr(.52) + .20, .40), at(a + .36 * q, rr(hh(.72)) + .085, hh(.72)), at(a + .60 * q, rr(hh(.98)) + .045, hh(.98)), at(a + .86 * q, rr(hh(1.16)) + .02, hh(1.14))], 13), t => .135 * Math.pow(1 - t, .75) + (i % 2 ? .034 : .022), 7); }
  g.mat(P.wickerD, 'wicker', .85); g.at(0, .42, 0, q => q.lathe([[.5, -.1], [.78, .02], [.86, .13], [.86, .18], [.78, .14], [.5, .0]], 26));
  g.mat(mix(P.bark, P.moss, .45), 'wood', .85); for (const v of VINES) { const p = []; for (let j = 0; j <= 12; j++) { const h = .80 + j / 12 * (FULL - .78); p.push(at(v(h), rr(h) + .018, h)); } g.tube(curve(p, 16), t => .034 - t * .014, 5); }
  // 花輪：小枝を2本ねじった輪
  for (const s of [0, PI]) { const p = []; for (let j = 0; j <= 28; j++) { const a = j / 28 * 2 * PI; p.push(at(a, rr(FULL) + .022 + .018 * Math.cos(a * 7 + s), FULL + .016 * Math.sin(a * 7 + s))); } g.col = s ? P.wickerD : mix(P.bark, P.moss, .4); g.tube(p.map(q => V(...q)), .019, 4, { closed: true }); }
  g.mat(P.leaf, 'leaf', .65); for (const f of FLOWERS) leafAt(g, f);
  g.mat(P.gold, 'gold', .3); g.at(0, 2.355, 0, q => q.torus(.405, .026, 26, 5));
  // 木の根の管：かめの底まで差しこまれ、木が水を飲む
  const u = Math.atan2(-JAR.x, -JAR.z); g.mat(mix(P.bark, P.wood, .5), 'wood', .85); g.tube(curve([at(u, .10, .52), at(u, .16, 1.3), at(u, .20, 2.15), at(u, .42, 2.60), at(u, .82, 2.52), at(u, 1.10, 2.10), at(u, 1.19, 1.66)], 22), t => .062 + t * .034, 7, { caps: false }); g.mat(P.barkD, 'wood', .9); g.push().T(...at(u, 1.185, 1.68)).RY(u).RX(PI / 2 + .1).torus(.088, .02, 10, 4).pop(); g.push().T(...at(u, 1.18, 1.72)).cyl(.085, .085, .01, 8).pop();
  g.mat(P.woodL, 'wood', .8); g.push().T(1.5, 0, .6); for (let k = 0; k < 3; k++) g.at(.0, .12 + k * .22, -.0 - k * .3, q => q.box(.8, .24 + k * .0, .34, .02)); g.pop(); return g.build();
}
// 花のありか [角度, 高さ, 半径, 色, 大きさ, 開く水位]
const FC = [C(.80, .13, 12), C(.92, .11, 92), C(.80, .11, 305)];
const FLOWERS = [...VINES.flatMap((v, i) => [.98, 1.20, 1.42, 1.64, 1.84].map((h, k) => { const y = h + i * .055; return [v(y), y, rr(y) + .035, FC[(i + k) % 3], .95 + (k % 2) * .2, y - .10]; })), ...Array.from({ length: 11 }, (_, i) => [i / 11 * 2 * PI + .2, FULL + .01, rr(FULL) + .045, FC[i % 3], 1.12, FULL - .10])];
const pose = (g, [a, y, r]) => g.push().T(...at(a, r, y)).RY(a).RX(y > FULL - .02 ? .95 : 1.15);
function leafAt(g, f) { pose(g, f); g.col = f[0] % .7 > .35 ? P.leaf : P.moss; for (const s of [-1, 1]) { g.push().RY(s * 1.35 + .3); g.begin(); const a = g.v(0, .004, .01, 0, 1, 0), b = g.v(-.026, .012, .055, -.4, .9, 0), c = g.v(.026, .012, .055, .4, .9, 0), d = g.v(0, .002, .12, 0, 1, .2); g.t(a, b, d); g.t(a, d, c); g.pop(); } g.push().T(0, .02, 0).sph(.020, .032, .020, 5, 3).pop(); g.pop(); }
// 水が届いた高さの花から、順にひらく。まだ閉じた花が「あと少し」を見せる
export function jarFlowers() { const g = new GB(); for (const f of FLOWERS) { const [, , , col, s, o] = f; pose(g, f); g.pivot(0, .02, 0, o); g.S(s); for (let i = 0; i < 5; i++) { g.push().RY(i * 1.2566); g.mat(col, 'cloth', .6, .10); g.begin(); const w = P.milk, m = g.v(0, .022, .008, 0, 1, 0, 0, 0, mix(col, w, .55)), a = g.v(-.034, .034, .052, -.35, .93, -.1), b = g.v(.034, .034, .052, .35, .93, -.1), c = g.v(-.021, .030, .088, -.2, .95, .25, 0, 0, mix(col, w, .25)), d = g.v(.021, .030, .088, .2, .95, .25, 0, 0, mix(col, w, .25)), e = g.v(0, .024, .055, 0, 1, 0, 0, 0, mix(col, w, .4)); g.t(m, a, e); g.t(m, e, b); g.t(a, c, e); g.t(e, c, d); g.t(e, d, b); g.pop(); } g.mat(P.honey, 'fruit', .5, .2).at(0, .03, 0, q => q.sph(.021, .015, .021, 6, 3)); g.pop(); } return g.build(); }
export function jarWater() { const g = new GB(), pts = [[0, .02], [.2, .02]]; for (let i = 1; i <= 24; i++) { const y = Math.pow(i / 24, 1.15) * 1.78; pts.push([jarR(y) - .012, y + .02]); } g.mat(C(.80, .10, 215), 'water', .06, .12).lathe(pts, 32); return g.build(); }
export function jarSurf() { const g = new GB(); g.mat(C(.88, .075, 212), 'water', .05, .25).lathe([[1, 0], [.94, 0], [.72, 0], [.46, 0], [.2, 0], [0, 0]], 28); return g.build(); }
export function stream() { const g = new GB(), a = Math.atan2(JAR.x, JAR.z); g.mat(C(.84, .09, 215), 'water', .08, .25); g.push().RY(a); g.usePiv = true; g.tube(curve([[0, 1.70, 5.53], [0, 1.48, 5.50], [0, 1.22, 5.42], [0, 1.06, 5.27], [0, .995, 5.0], [0, .91, 4.1], [0, .82, 3.1], [0, .755, 2.35], [0, .66, 2.08], [0, .40, 1.93], [0, .08, 1.88]], 40), t => t < .16 ? .075 + t * .35 : t > .86 ? .135 - (t - .86) * .25 : .140 + .008 * Math.sin(t * 34), 8, { flat: .62, ordf: t => t * .7, pivf: 1, caps: false }); g.pop(); return g.build(); }
export function drop() { const g = new GB(); g.mat(C(.86, .085, 220), 'water', .04, .3, 0).lathe([[0, -.11], [.05, -.1], [.092, -.055], [.1, 0], [.085, .05], [.052, .1], [.022, .145], [0, .18]], 14); g.mat(P.milk, 'plain', .2, .8).at(.05, .03, .07, q => q.sph(.017, .024, .01, 6, 5)); return g.build(); }
