// Fountain in the square: basin water, water in the upper bowl and four falling threads (solid ribbons, not pictures). Same waves as the sea, sky taken from skyClear(), lamps from the shared lamp list.
import * as THREE from 'three';
import { material, U, G } from './shared.js';
import { SKY_GLSL } from './sky.js';
const AZ = [.785, 2.356, 3.927, 5.498], RL = .63, RH = .93, YB = .19 + 1e-3;       // stream directions, lip and landing radius (relative to the basin surface)
const TOP = 1.385 - .52;                                                         // upper bowl surface above the basin surface
const COMMON = SKY_GLSL + /* glsl */`
uniform sampler2D uWav; uniform vec3 uCen;
vec3 env(vec3 R,vec3 P,vec3 N,vec3 V){ R.y=abs(R.y)+.02; vec3 c=skyClear(normalize(R)); float w=uGL[${G.plaza}]; c=mix(c,vec3(.10,.050,.020)*(.35+w),smoothstep(.75,.0,R.y)*smoothstep(-.35,.5,-R.z)*(.4+.6*w)); return c; }`;
export function createFountain(ctx, wav) {
  const g = new THREE.Group(); g.name = 'fountain'; const at = ctx.anchors?.fountain || [13.5, 1.72, -4.2]; g.position.set(...at); g.userData.noReflect = true;
  const uni = { uWav: { value: wav }, uCen: { value: new THREE.Vector3(...at) } };
  const surf = material({ uniforms: uni, vert: 'out vec3 vP; out float vR; in vec2 aR; flat out float vT; void main(){ vR=aR.x; vT=aR.y; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    frag: COMMON + /* glsl */`
in vec3 vP; in float vR; flat in float vT;
void main(){ if(vP.y<uClipY) discard; vec3 P=vP, V=normalize(cameraPosition-P); vec2 q=P.xz-uCen.xz; vec2 s=vec2(0); float foam=0.;
 vec4 a=texture(uWav,P.xz*.52+uTime*vec2(.05,.03)), b=texture(uWav,P.zx*.31-uTime*vec2(.02,.05)); s+=(a.xy+b.yx)*.035;
 if(vT<.5){ for(int i=0;i<4;i++){ float an=.785398+1.570796*float(i); vec2 d=q-vec2(cos(an),sin(an))*${RH.toFixed(3)}; float r=length(d); s+=d/max(r,.03)*.20*exp(-r*2.7)*sin(r*34.-uTime*9.+a.a*.8+float(i)*2.)*smoothstep(0.,.07,r); foam+=exp(-r*r*140.)*(.6+.4*b.a); } }
 else { float r=length(q); s+=q/max(r,.05)*.10*sin(r*40.-uTime*8.)*(1.-r); }
 vec3 N=normalize(vec3(-s.x,1.,-s.y)); vec3 R=reflect(-V,N); float F=.03+.97*pow(1.-sat(dot(N,V)),5.);
 float mv=probeMoon(P+vec3(0,.2,0),1.2); vec3 E=uSkyCol*probeSky(P)*.8+uMoonCol*.35*mv+lampsDiffuse(P,N,.4)*1.3+lanternDiffuse(P,N,.4);
 float rim=smoothstep(.55,1.,vR); vec3 body=vec3(.055,.135,.140)*E*(1.-.45*rim); body+=E*foam*vec3(.42,.46,.47);
 vec3 c=body*(1.-F)+env(R,P,N,V)*F+uMoonCol*ggx(N,V,uMoonDir,.16)*mv*1.1+lampsSpec(P,N,V,.13)*1.3; outColor=vec4(applyFog(c,P),1.); }` });
  const disc = (r, y, t, n = 40, k = 5) => { const p = [0, y, 0], a = [0, t], ix = []; for (let j = 1; j <= k; j++) for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, q = r * j / k; p.push(Math.cos(an) * q, y, Math.sin(an) * q); a.push(j / k, t); const c = 1 + (j - 1) * n, i2 = (i + 1) % n; if (j === 1) ix.push(0, c + i2, c + i); else ix.push(c - n + i, c - n + i2, c + i, c + i, c - n + i2, c + i2); } return [p, a, ix]; };
  const [p1, a1, i1] = disc(1.51, 0, 0), [p2, a2, i2] = disc(.575, TOP, 1, 24, 3), o = p1.length / 3; const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(p1.concat(p2), 3)); sg.setAttribute('aR', new THREE.Float32BufferAttribute(a1.concat(a2), 2)); sg.setIndex(i1.concat(i2.map(i => i + o)));
  const water = new THREE.Mesh(sg, surf); water.renderOrder = 4; g.add(water);
  // falling water: over the lip, then a free fall; it gets narrower as it speeds up
  const pos = [], nor = [], uv = [], ix = [], RG = 18, SG = 10; for (const an of AZ) { const c = Math.cos(an), s = Math.sin(an), b0 = pos.length / 3; for (let j = 0; j <= RG; j++) { const t = j / RG; let r, y, dr, dy; const yl = TOP + .045; if (t < .16) { const q = t / .16; r = .50 + (.735 - .50) * q; y = yl + .012 * Math.sin(q * 3.1416) - .012 * q * q; dr = 1; dy = -.12 * q; } else { const q = (t - .16) / .84, h = yl - .012 + .03; r = .735 + (RH - .735) * q; y = yl - .012 - h * q * q; dr = RH - .735; dy = -2 * h * q; } const l = Math.hypot(dr, dy); dr /= l; dy /= l; const w = .062 / Math.sqrt(1 + 2.4 * t) , th = .017 / Math.sqrt(1 + 1.2 * t);
    for (let k = 0; k <= SG; k++) { const q = k / SG * Math.PI * 2, u = Math.cos(q) * w, v = Math.sin(q) * th; const nr = -dy, ny = dr; pos.push(c * (r + nr * v) - s * u, y + ny * v, s * (r + nr * v) + c * u); const a = Math.cos(q) * th, b = Math.sin(q) * w, m = Math.hypot(a, b); nor.push((c * nr * b - s * a) / m, ny * b / m, (s * nr * b + c * a) / m); uv.push(k / SG, t + an * 7.3); } } for (let j = 0; j < RG; j++) for (let k = 0; k < SG; k++) { const a = b0 + j * (SG + 1) + k; ix.push(a, a + 1, a + SG + 1, a + 1, a + SG + 2, a + SG + 1); } }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setIndex(ix);
  const fall = material({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide, vert: 'out vec3 vP; out vec3 vN; out vec2 vU; void main(){ float t=fract(uv.y); vec3 p=position+vec3(1,0,1)*normal*.012*sin(uv.y*26.-uTime*11.)*smoothstep(.2,1.,uv.y-floor(uv.y)); vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=normal; vU=uv; gl_Position=projectionMatrix*viewMatrix*w; }',
    frag: COMMON + /* glsl */`
in vec3 vP; in vec3 vN; in vec2 vU;
void main(){ if(vP.y<uClipY) discard; vec3 V=normalize(cameraPosition-vP), N=normalize(vN); if(dot(N,V)<0.) N=-N; vec4 a=texture(uWav,vec2(vU.x*.16,vU.y*.20-uTime*.55)), b=texture(uWav,vec2(vU.x*.33+.3,vU.y*.11-uTime*.41)); N=normalize(N+vec3(a.x,a.y*.3,b.x)*.42);
 float F=.05+.95*pow(1.-sat(dot(N,V)),4.), mv=probeMoon(vP,1.2); vec3 E=uSkyCol+uMoonCol*.40*mv*(.6+.6*pow(sat(dot(-V,uMoonDir)),3.))+lampsDiffuse(vP,N,.8)*.9+lanternDiffuse(vP,N,.8); vec3 R=reflect(-V,N);
 vec3 c=E*vec3(.16,.20,.21)+env(R,vP,N,V)*F+uMoonCol*ggx(N,V,uMoonDir,.22)*mv*1.6+lampsSpec(vP,N,V,.2)*1.6; float al=sat(.34+.5*F+.16*b.a+length(c)*.35); outColor=vec4(applyFog(c,vP),al); }` });
  const threads = new THREE.Mesh(tg, fall); threads.renderOrder = 6; g.add(threads); return g;
}
