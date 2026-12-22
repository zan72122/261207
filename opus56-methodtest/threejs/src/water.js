import * as THREE from 'three';
import { pud, WATER_Y, floorH, hsh2, spring } from '../tools/lib/site.mjs';
import { ICE } from './mat_ice.js';
import { TOUCH } from '../tools/stage.mjs';
const DR = [[.215, .305, .9], [.262, .285, .45], [.60, .50, .30], [1.15, .72, .22]]; // 滴の落下点(x,z,強さ)
export const IMPACT = DR;
export function buildWater(ctx) {
  const { E } = ctx; const x0 = -1.9, x1 = 2.35, z0 = -.3, z1 = 2.25, h = .02; const nx = Math.round((x1 - x0) / h), nz = Math.round((z1 - z0) / h); const map = new Map(), pos = [], idx = []; const vid = (i, j) => { const k = i + j * 9999; if (!map.has(k)) { map.set(k, pos.length / 3); pos.push(x0 + i * h, WATER_Y, z0 + j * h); } return map.get(k); };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * h, z = z0 + (j + .5) * h; if (pud(x, z) < -.30) continue; const a = vid(i, j), b = vid(i + 1, j), c = vid(i, j + 1), d = vid(i + 1, j + 1); idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx);
  const cu = { uSigA: { value: new THREE.Vector3(1.6, .45, .35) }, uSigS: { value: 0 }, uTouch: { value: new THREE.Vector3() }, uRoomC: { value: new THREE.Vector3(.4, 2, -1) }, uRoomR: { value: new THREE.Vector3(5.2, 3.6, 7) }, uProbe: E.probe };
  const mat = E.mat({ light: true, u: { ...cu, uDr: { value: DR.map(d => new THREE.Vector3(...d)) } }, pre: 'uniform vec3 uProbe;' + ICE, frag: /* glsl */`
in vec3 vW,vN,vR;uniform sampler2D uRefl;uniform mat4 uReflVP;uniform vec3 uDr[4];out vec4 oC;
float wh(vec2 p){float h=0.;for(int i=0;i<4;i++){vec2 d=p-uDr[i].xy;float r=length(d);h+=uDr[i].z*.0026*sin(r*165.-1.2)*exp(-r*9.)*smoothstep(.0,.02,r)/(1.+r*8.);}h+=(vnoise(vec3(p*3.6,1.))-.5)*.00075+(vnoise(vec3(p*13.,3.))-.5)*.00012;return h;}
float caus(vec2 p){vec2 q=p+.05*vec2(fbm(vec3(p*9.,1.),2),fbm(vec3(p*9.,5.),2));vec2 c=cell(vec3(q*vec2(9.,13.),p.x*2.));vec2 e=cell(vec3(q*vec2(17.,23.)+4.,p.y*3.));return pow(1.-smoothstep(0.,.45,c.y-c.x),4.5)*1.25+pow(1.-smoothstep(0.,.4,e.y-e.x),4.5)*.7;}
void main(){seedRand();float z=-(uV*vec4(vW,1.)).z;vec4 s0=texelFetch(uScene,ivec2(gl_FragCoord.xy),0);if(s0.a>0.&&z>s0.a+.0035)discard;
 vec3 V=normalize(uCam-vW);vec2 p=vW.xz;float e=.0015;float h=wh(p);vec3 N=normalize(vec3(h-wh(p+vec2(e,0.)),e,h-wh(p+vec2(0.,e))));
 float th=(s0.a-z)/z*length(uCam-vW)*V.y;float edge=smoothstep(.0,.006,th);N=normalize(mix(vec3(0.,1.,0.)+vec3(rnd()-.5,0.,rnd()-.5)*.06,N,edge));
 float F=fresD(max(dot(N,V),0.),1.333);vec2 px=gl_FragCoord.xy;vec4 c=uReflVP*vec4(vW,1.);vec2 u=c.xy/c.w*.5+.5;u+=vec2(N.x,-N.z)*vec2(.9,1.6)*.45;vec3 R=reflect(-V,N);R.y=abs(R.y);
 vec4 rf=textureLod(uRefl,clamp(u,.001,.999),0.);vec3 refl=rf.a>0.?rf.rgb:envCubeP(vW,R,0.);
 vec2 uo=(px+vec2(N.x,-N.z)*uRes.y*.10*min(th*14.,1.))/uRes;vec4 s=textureLod(uScene,uo,0.);if(s.a<z)s=s0;float kv=keyOcc(vW+vec3(0.,.004,0.))<.006?1.:0.;
 vec3 body=s.rgb*exp(-uSigA*max(th,0.)*5.)*mix(1.,.90,edge)*(1.+caus(p)*kv*.9*smoothstep(.002,.02,th));body+=cloudAmb(vec3(0.,1.,0.))*vec3(.006,.020,.024)*smoothstep(.0,.03,th);
 vec3 cL=mix(body,refl,F)+uKeyCol*specGGX(N,V,uKeyDir,.09,vec3(.02))*kv;vec3 o=mix(s0.rgb,cL,max(edge,.0));oC=vec4(min(o,vec3(60.)),z);}` });
  const m = new THREE.Mesh(g, mat); m.name = 'puddle'; E.water.add(m); E.waterY = WATER_Y;
  // 滴: 楕円体の解析的屈折
  const dm = E.mat({ light: true, u: cu, vert: 'flat out mat3 vM3;flat out float aS;out vec3 vL,vW,vN;void main(){mat3 m=mat3(instanceMatrix);aS=length(m[1]);vM3=m;vL=position;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=transpose(inverse(m))*normal;gl_Position=projectionMatrix*viewMatrix*w;}', pre: 'uniform vec3 uProbe;' + ICE, frag: /* glsl */`
flat in mat3 vM3;flat in float aS;in vec3 vL,vW,vN;out vec4 oC;void main(){seedRand();gSeed^=floatBitsToUint(gl_FragCoord.z);float z=-(uV*vec4(vW,1.)).z;float zs=texelFetch(uScene,ivec2(gl_FragCoord.xy),0).a;if(zs>0.&&z>zs+.004)discard;vec3 V=normalize(uCam-vW),N=normalize(vN);float c=max(dot(N,V),.02),F=fresD(c,1.333);vec3 col=F*envCubeP(vW,reflect(-V,N),0.);float kv=keyOcc(vW+N*.004)<.006?1.:0.;col+=uKeyCol*specGGX(N,V,uKeyDir,.10,vec3(.02))*kv;
 vec3 d=refract(-V,N,.75);vec3 dl=inverse(vM3)*d;float t=-2.*dot(vL,dl)/dot(dl,dl);vec3 pl=vL+dl*max(t,0.);vec3 n2=normalize(transpose(inverse(vM3))*pl);vec3 r=refract(d,-n2,1.333);if(dot(r,r)<.1)r=reflect(d,n2);col+=(1.-F)*outRay(vM3*(pl-vL)+vW,normalize(r),.5)*vec3(.95,.985,.99);oC=vec4(min(col,vec3(60.)),z);}` });
  const L = []; const add = (x, y, z, r, sy = 1, sx = 1) => L.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(r * sx, r * sy, r * sx))); let sd = 1; const R = () => hsh2(sd++, 77, 5);
  // 落下中の滴としぶき
  for (const [y, r, s] of [[.93, .0085, 1.15], [.70, .0078, 1.05], [.40, .0072, .96], [.885, .0035, 1], [.12, .0068, .95]]) add(DR[0][0] + (R() - .5) * .006, y, DR[0][1], r, s); for (const [y, r] of [[.78, .006], [.30, .0055]]) add(DR[1][0], y, DR[1][1], r);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + R() * .3, q = .030 + R() * .03; add(DR[0][0] + Math.cos(a) * q, WATER_Y + .016 + R() * .034, DR[0][1] + Math.sin(a) * q, .0016 + R() * .0026); }
  add(DR[0][0], WATER_Y + .030, DR[0][1], .0065, 1.1); add(DR[0][0], WATER_Y + .008, DR[0][1], .009, 1.9);
  // 雪面・縁に残る水玉
  for (let i = 0; i < 900 && L.length < 260; i++) { const x = lerp(-1.7, 2.1, R()), z = lerp(-.1, 2.0, R()); const p = pud(x, z); if (p > -.05 || p < -.24) continue; const r = .0022 + R() ** 3 * .0085; add(x, floorH(x, z) + r * .45, z, r, .72, 1.1); }
  ctx.dew = (x, y, z, r) => add(x, y, z, r, .9); ctx.finishDrops = () => { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 4), dm, L.length); L.forEach((M, i) => im.setMatrixAt(i, M)); im.frustumCulled = false; im.name = 'drops'; im.userData.shadow = ['hero']; im.userData.shadowMat = E.shadowMat(.25); E.water.add(im); };
}
const lerp = (a, b, t) => a + (b - a) * t;
