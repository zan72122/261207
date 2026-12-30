// 空：三枚のパノラマの補間、太陽、月、またたく星、遠い峰
import * as THREE from 'three';
import { G, COMMON } from './light.js'; import { world } from './world.js';
const C0 = COMMON.replace('precision highp sampler2DShadow;', '');
export const PANO = /* glsl */`
uniform sampler2D uSkyDay,uSkyDusk,uSkyNgt;
vec2 pano(vec3 d){float e=asin(clamp(d.y,-1.,1.))/1.5707963;return vec2(atan(d.x,d.z)/(2.*PI)+.5,.5-.5*sign(e)*sqrt(abs(e)));}
vec3 skyTex(vec3 d){vec2 u=pano(d);vec3 c=vec3(0.);if(uSky.x>.002){vec3 t=textureLod(uSkyDay,u,0.).rgb;c+=t*t*2.2*uSky.x;}if(uSky.y>.002){vec3 t=textureLod(uSkyDusk,u,0.).rgb;c+=t*t*2.2*uSky.y;}if(uSky.z>.002){vec3 t=textureLod(uSkyNgt,u,0.).rgb;c+=t*t*.30*uSky.z;}return c;}
`;
export function makeSky() {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
    uniforms: { ...G, uRiver: { value: 0 } }, side: THREE.BackSide, depthWrite: false, depthTest: true,
    vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*1000.,1.);gl_Position=p.xyww;}`,
    fragmentShader: C0 + PANO + /* glsl */`varying vec3 vD;uniform float uRiver;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=dot(i,vec3(1.,57.,113.));vec4 h=fract(sin(vec4(a,a+1.,a+57.,a+58.))*43758.5453),k=fract(sin(vec4(a,a+1.,a+57.,a+58.)+113.)*43758.5453);vec4 m=mix(h,k,f.z);return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);}
void main(){vec3 d=normalize(vD);vec3 c=skyTex(d);
 // 太陽（夕方は西へ沈む）
 float k=uSky.y+uSky.z;vec3 sd=normalize(vec3(uSunD.x,mix(uSunD.y,.03,ss(0.,1.,k)),uSunD.z));float m=dot(d,sd);float sv=uSky.x+uSky.y;c+=vec3(1.,.86,.62)*(sv*(8.*ss(.99968,.99985,m)+.35*pow(max(m,0.),900.)+.10*pow(max(m,0.),60.)))*mix(vec3(1.),vec3(1.2,.55,.25),uSky.y);
 // 月：海と縁の減光
 float q=dot(d,uMoonD);if(q>.995&&uSky.z>.01){vec3 x=normalize(cross(vec3(0.,1.,0.),uMoonD)),y=cross(uMoonD,x);vec2 p=vec2(dot(d,x),dot(d,y))/.030;float r=length(p);float e=1.-ss(.94,1.,r);if(e>0.){vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));float s=.62+.38*n3(n*3.1+4.);s*=.86+.2*n3(n*8.);s=mix(s,.55,.5*ss(.45,.75,n3(n*1.7+9.)));float ph=ss(-.25,.7,dot(n,normalize(vec3(-.55,.25,.75))));c=mix(c,vec3(1.05,1.0,.86)*(.12+1.25*s*ph),e*uSky.z);}
  c+=vec3(.5,.6,.8)*uSky.z*(.10*exp(-max(r-1.,0.)*1.6)+.05*exp(-r*.35))*ss(3.3,1.2,r);}
 // 最後の夜の、空の川
 if(uRiver>.001&&d.y>-.02){float a=atan(d.x,-d.z);float cen=.42*sin(d.y*2.6+.5)-.10;float w=mix(.13,.34,ss(0.,1.,d.y))/max(.25,sqrt(1.-d.y*d.y)+.1);float x=(a-cen)/w;float s=exp(-x*x*1.4);
  float f=n3(vec3(x*2.2+d.y*3.,d.y*5.+uTime*.03,2.)),g=n3(vec3(x*7.-d.y*9.,d.y*16.+uTime*.05,7.)),q=n3(vec3(x*19.+d.y*30.,d.y*44.,3.));float dk=ss(.62,.30,n3(vec3(x*3.4+5.,d.y*8.,9.))+abs(x)*.28);
  vec3 k=mix(vec3(.10,.26,.62),vec3(.42,.22,.58),ss(.25,.75,f));k=mix(k,vec3(.95,.66,.46),exp(-x*x*7.)*g*.75);float fr=ss(1.9,1.2,abs(a))*ss(-.01,.16,d.y)*uSky.z*uRiver;c+=k*s*(.25+.75*f)*(.35+.9*g)*(1.-.62*dk)*fr*.42;
  vec2 gp=vec2(a*150.*sqrt(1.-d.y*d.y),asin(d.y)*150.);vec2 id=floor(gp);float h=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5);vec2 of=vec2(fract(h*91.7),fract(h*37.3))*.6+.2;float st=exp(-dot(fract(gp)-of,fract(gp)-of)*60.)*step(.45,h);c+=mix(vec3(.6,.8,1.3),vec3(1.3,.95,.65),fract(h*17.))*st*s*(.5+.5*sin(uTime*(1.+3.*fract(h*7.))+h*40.))*fr*.75;}
 gl_FragColor=vec4(c*uOutK,1.);}` }));
  dome.frustumCulled = false; dome.renderOrder = 5; g.add(dome); g.userData.dome = dome;
  // 明るい星
  const N = 2600, p = new Float32Array(N * 3), a = new Float32Array(N * 4); let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const y = Math.pow(r(), .8) * .97 + .02, t = r() * 6.283, q = Math.sqrt(1 - y * y); p.set([q * Math.cos(t), y, q * Math.sin(t)], i * 3); const m = Math.pow(r(), 9), c = r(); a.set([.5 + 2.1 * m + .5 * r(), .10 + 2.4 * m + .22 * r(), r() * 6.283, c], i * 4); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3)); sg.setAttribute('a4', new THREE.BufferAttribute(a, 4));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: { ...G, uPx: { value: 1.5 }, uZoom: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: C0 + `attribute vec4 a4;uniform float uPx,uZoom;varying vec3 vC;void main(){float tw=.72+.28*sin(uTime*(1.2+a4.w*2.6)+a4.z);float hz=ss(.0,.22,position.y);vC=mix(vec3(.62,.76,1.2),vec3(1.2,.92,.68),a4.w*a4.w)*a4.y*tw*uSky.z*hz*1.3;vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*900.,1.);gl_Position=q.xyww;gl_Position.z*=.99999;gl_PointSize=(a4.x*1.5+1.4)*uPx*uZoom;}`,
    fragmentShader: `precision highp float;varying vec3 vC;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);float k=exp(-d*7.)+.22*exp(-abs(p.x)*9.)*exp(-abs(p.y)*2.6)+.22*exp(-abs(p.y)*9.)*exp(-abs(p.x)*2.6);gl_FragColor=vec4(vC*k*(1.-smoothstep(.7,1.,d)),1.);}` }));
  stars.frustumCulled = false; stars.renderOrder = 6; g.add(stars); g.userData.stars = stars;
  g.add(mountains()); return g;
}
function mountains() {
  // 雲海から頭を出す峰。裾は背景のパノラマ（雲）へ溶ける
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  const rid = (x, y) => { let s = 0, a = 1, w = 1; for (let o = 0; o < 6; o++) { let n = 1 - Math.abs(ns(x, y) * 2 - 1); n *= n * w; w = Math.min(1, n * 1.8); s += n * a; a *= .5; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; } return s / 1.6; };
  const P = [], I = []; const peaks = [[2.62, 640, 118, 330], [2.98, 860, 190, 430], [-2.75, 1000, 178, 480], [3.62, 800, 104, 340], [-1.95, 900, 126, 420], [1.75, 980, 150, 460], [.55, 1100, 170, 520], [-.75, 1150, 130, 480], [-.15, 1300, 120, 520]];
  for (const [a, d, h, w] of peaks.sort((a, b) => b[1] - a[1])) {
    const cx = Math.sin(a) * d, cz = Math.cos(a) * d, n = d < 900 ? 84 : 52, b = P.length / 3;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n * 2 - 1) * w, z = (j / n * 2 - 1) * w, X = cx + x, Z = cz + z; const wx = 46 * (ns(X / 120, Z / 120) - .5), wz = 46 * (ns(X / 120 + 31, Z / 120 + 17) - .5); const r = Math.hypot(x + wx * .8, z + wz * .8) / w; let e = Math.max(0, 1 - r); e = e * e * (3 - 2 * e); const rg = rid((X + wx) / 230 + 9, (Z + wz) / 230 + 5); const y = -80 + (h + 80) * e * (.30 + 1.02 * rg) + 34 * e * (rid(X / 74 + 3, Z / 74) - .4); P.push(X, y, Z); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = b + j * (n + 1) + i; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...G, uAA: { value: world.arrA }, uAN: { value: world.arrN } }, transparent: true,
    vertexShader: `varying vec3 vN,vP;void main(){vN=normal;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: C0 + PANO + /* glsl */`precision highp sampler2DArray;uniform sampler2DArray uAA,uAN;varying vec3 vN,vP;
// 岩の素材を大小二段で山肌へ投影し、凹凸と、雪の残り方（棚に積もり、崖に残らない）を決める
void main(){vec3 n0=normalize(vN);float d=length(vP.xz);vec3 w=abs(n0);w.y*=.8;w=pow(w,vec3(3.));w/=w.x+w.y+w.z;
 vec3 a=vec3(vP.zy/vec2(150.,210.),3.),b=vec3(vP.xy/vec2(150.,210.)+.37,3.),e=vec3(vP.xz/150.,3.);
 vec2 m1=(texture(uAN,a).rg*2.-1.),m2=(texture(uAN,b).rg*2.-1.),m3=(texture(uAN,e).rg*2.-1.);vec3 g=vec3(0.,m1.g,m1.r)*w.x+vec3(m2.r,m2.g,0.)*w.z+vec3(m3.r,0.,m3.g)*w.y;
 a.xy*=3.7;b.xy*=3.7;e.xy*=3.7;m1=(texture(uAN,a).rg*2.-1.);m2=(texture(uAN,b).rg*2.-1.);m3=(texture(uAN,e).rg*2.-1.);g+=(vec3(0.,m1.g,m1.r)*w.x+vec3(m2.r,m2.g,0.)*w.z+vec3(m3.r,0.,m3.g)*w.y)*.8;
 float tx=dot(texture(uAA,a).rgb*w.x+texture(uAA,b).rgb*w.z+texture(uAA,e).rgb*w.y,vec3(.4));
 vec3 n=normalize(n0+g*1.25);float s=ss(.50,.72,n0.y*.62+n.y*.38+(tx-.32)*.35+.10*ss(40.,190.,vP.y))*ss(6.,60.,vP.y+30.*g.y);
 vec3 al=mix(vec3(.155,.165,.20)*(.45+tx*1.7),vec3(.82,.86,.93),s);vec3 nn=normalize(mix(n,n0,s*.55));
 vec3 sd=normalize(vec3(uSunD.x,mix(uSunD.y,.12,ss(0.,1.,uSky.y+uSky.z)),uSunD.z));
 vec3 c=al*(uSunC*max(dot(nn,sd),0.)*1.05+uMoonC*max(dot(nn,uMoonD),0.)*1.1+(vec3(.42,.56,.86)*.50*uSky.x+vec3(.55,.36,.42)*.5*uSky.y+vec3(.05,.075,.14)*.8*uSky.z)*(.72+.28*nn.y));
 vec3 v=normalize(vP-cameraPosition);vec3 hz=vec3(.60,.74,.95)*uSky.x*.80+vec3(.95,.58,.46)*uSky.y*.72+vec3(.055,.085,.16)*uSky.z;float f=1.-exp(-d/2300.);f=mix(f,1.,.45*ss(70.,0.,vP.y));c=mix(c,hz,f);
 float q=ss(-18.,34.,vP.y+10.*sin(vP.x*.021+vP.z*.017)+7.*sin(vP.x*.06-vP.z*.05)+22.*g.y);if(q<.004)discard;gl_FragColor=vec4(c*uOutK,q);}` }));
  m.frustumCulled = false; m.renderOrder = 4; m.name = 'mountains'; return m;
}
