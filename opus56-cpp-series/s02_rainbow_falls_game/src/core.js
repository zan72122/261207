// core.js — colour (OKLCH), random, noise volume, shared uniforms, helpers
import * as THREE from 'three';
export const {PI,sin,cos,abs,min,max,sqrt,pow,exp,floor,atan2,hypot,random}=Math;
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// --- OKLCH -> linear sRGB, gamut clipped by reducing chroma (same rule as the still's renderer)
export function oklab2lin(L,a,b){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];}
export function lin2oklab(r,g,b){const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];}
export function ok(L,C,h){h*=PI/180;let r;for(let i=0;i<24;i++){r=oklab2lin(L,C*cos(h),C*sin(h));if(min(...r)>=-1e-4&&max(...r)<=1.0001)break;C*=.95;}return r.map(v=>clamp(v,.0002,1));}
export const okc=(L,C,h)=>new THREE.Color().setRGB(...ok(L,C,h),THREE.LinearSRGBColorSpace);
export const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
export function lightcol(C,h,p){const c=ok(.8,C,h),k=p/lum(c);return c.map(v=>v*k);}
export const lc=(C,h,p)=>new THREE.Color().setRGB(...lightcol(C,h,p),THREE.LinearSRGBColorSpace);
export const g3=a=>`vec3(${a.map(v=>v.toFixed(5)).join(',')})`;
export const gok=(L,C,h)=>g3(ok(L,C,h));
// the seven colours of the falls, left to right (WORLDVIEW 3)
export const SEVEN=[[.70,.150,22],[.78,.130,58],[.88,.130,96],[.82,.120,158],[.78,.110,195],[.78,.090,240],[.74,.120,308]];
export const HUES=[28,58,95,150,195,245,308];
export const PEARL=[.92,.018,220];
export class Rng{constructor(s=1){this.s=s>>>0||1;}n(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}f(a=0,b=1){return a+(b-a)*this.n();}i(n){return floor(this.n()*n);}g(){return sqrt(-2*Math.log(1-this.n()))*cos(2*PI*this.n());}pick(a){return a[this.i(a.length)];}}
// --- lattice gradient noise, periodic, used on the CPU and baked into a 3D texture for the GPU (period 16 units)
const GR=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1],[1,1,0],[-1,1,0],[0,-1,1],[0,-1,-1]];
const hsh=(x,y,z,s)=>{let h=Math.imul(x&15,374761393)^Math.imul(y&15,668265263)^Math.imul(z&15,2147483647)^Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)&15;};
export function noise(x,y,z,s=0){const X=floor(x),Y=floor(y),Z=floor(z),fx=x-X,fy=y-Y,fz=z-Z,q=t=>t*t*t*(t*(t*6-15)+10),u=q(fx),v=q(fy),w=q(fz);const g=(i,j,k)=>{const e=GR[hsh(X+i,Y+j,Z+k,s)];return e[0]*(fx-i)+e[1]*(fy-j)+e[2]*(fz-k);};return mix(mix(mix(g(0,0,0),g(1,0,0),u),mix(g(0,1,0),g(1,1,0),u),v),mix(mix(g(0,0,1),g(1,0,1),u),mix(g(0,1,1),g(1,1,1),u),v),w);}
export const fbm=(x,y,z,o=3,s=0)=>{let a=1,r=0;for(let i=0;i<o;i++){r+=a*noise(x,y,z,s+i);x=x*2.03+1.7;y=y*2.03+3.1;z=z*2.03+.9;a*=.5;}return r;};
function noiseVolume(){const N=64,d=new Uint8Array(N*N*N*4);let o=0;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(let c=0;c<4;c++)d[o++]=clamp(noise(x/4,y/4,z/4,c*7+1)*.5+.5)*255;const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGBAFormat;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true;return t;}
// caustic net + a pair of wave slopes, tileable
function causticTile(){const N=256,K=7,r=new Rng(9),p=[];for(let i=0;i<K*K;i++)p.push([(i%K+r.f(.1,.9))/K,(floor(i/K)+r.f(.1,.9))/K]);const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=9,b=9;const u=x/N,v=y/N;for(const q of p){let dx=abs(u-q[0]),dy=abs(v-q[1]);dx=min(dx,1-dx);dy=min(dy,1-dy);const e=hypot(dx,dy)*K;if(e<a){b=a;a=e;}else if(e<b)b=e;}const net=exp(-pow((b-a)/.13,1.15)),i=(y*N+x)*4;const T=(f,s)=>noise(u*f,v*f,s,3);const e=1/N,H=(uu,vv)=>noise(uu*16,vv*16,1.3,2)*.55+noise(uu*16+3,vv*16+1,7.3,5)*.45;const sx=(H(u+e,v)-H(u-e,v))/(2*e)/16,sy=(H(u,v+e)-H(u,v-e))/(2*e)/16;d[i]=net*255;d[i+1]=clamp(sx*.35+.5)*255;d[i+2]=clamp(sy*.35+.5)*255;d[i+3]=clamp(H(u,v)*.6+.5)*255;}
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
export const SUN=V(-sin(50*PI/180)*cos(22*PI/180),sin(22*PI/180),cos(50*PI/180)*cos(22*PI/180));
export const NRIP=20,NACT=14;
export const U={uT:{value:0},uN3:{value:null},uCaus:{value:null},uSun:{value:SUN},uSunE:{value:lc(.045,66,17)},uRip:{value:Array.from({length:NRIP},()=>new THREE.Vector4(0,0,-1,0))},uBand:{value:new Float32Array(7)},uMist:{value:1},uDay:{value:0},uWind:{value:new THREE.Vector4(1,0,0,0)},uAct:{value:Array.from({length:NACT},()=>new THREE.Vector4(-1,0,0,0))},uHero:{value:V(0,0,0)}};
export function initCore(){U.uN3.value=noiseVolume();U.uCaus.value=causticTile();}
export const GLSL=`
uniform float uT,uMist,uDay;uniform highp sampler3D uN3;uniform sampler2D uCaus;uniform vec3 uSun,uSunE;uniform vec4 uWind;
float n3(vec3 p){return texture(uN3,p*.0625).r*2.-1.;}
vec4 n34(vec3 p){return texture(uN3,p*.0625)*2.-1.;}
float fb(vec3 p){return n3(p)+.5*texture(uN3,p*.1269+.31).g*2.-.5;}
float gs(float x,float s){return exp(-x*x/(s*s));}
`;
export const PALG=`uniform float uBand[7];
vec3 band7(float i){${SEVEN.map((c,i)=>`${i?'else ':''}if(i<${i}.5)return ${gok(...c)};`).join('')}return ${gok(...SEVEN[6])};}
// colour of the falls at u (0..1 left to right): each band wakes when its fish has climbed
vec3 fallsCol(float u){float x=clamp(u,0.,.9999)*7.-.5;float i=floor(x),f=x-i;f=f*f*(3.-2.*f);float a=clamp(i,0.,6.),b=clamp(i+1.,0.,6.);vec3 P=${gok(...PEARL)};vec3 ca=mix(P,band7(a),uBand[int(a)]),cb=mix(P,band7(b),uBand[int(b)]);return mix(ca,cb,f);}`;
// --- standard material with hooks: every surface shares the sun, the sky, water caustics and the wet line
const LFB='float xSh=1.;\n'+THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;)/,'xSh = $1 directLight.color *= xSh;');
// depth-only twin for surfaces whose shape is made in the vertex shader (so that shadows follow)
export function depthMat(o){const m=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});s.vertexShader=(o.vc?'attribute vec3 color;\n':'')+s.vertexShader.replace('#include <common>',`#include <common>\n${GLSL}\nvarying vec3 vWP;varying vec3 vLP;\n${o.vd||''}`).replace('#include <begin_vertex>',`vec3 objectNormal=normal;\n${o.vn||''}\n#include <begin_vertex>\n${o.vb||''}`);};m.customProgramCacheKey=()=>'d'+(o.key||'')+(o.vd||'')+(o.vn||'')+(o.vb||'');return m;}
export function stdMat(o={}){const m=new THREE.MeshStandardMaterial({roughness:.7,metalness:0,vertexColors:!!o.vc,side:o.side||THREE.FrontSide,...(o.p||{})});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${GLSL}\nvarying vec3 vWP;varying vec3 vLP;\n${o.vd||''}`).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\n${o.vn||''}`).replace('#include <begin_vertex>',`#include <begin_vertex>\n${o.vb||''}`).replace('#include <project_vertex>',`${o.vs||''}\n#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;vLP=position;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${GLSL}\nvarying vec3 vWP;varying vec3 vLP;\n${o.fd||''}\n
vec3 bumpN(vec3 n,float h,float k){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-k*g);}`)
     .replace('#include <color_fragment>',`#include <color_fragment>\nfloat xRough=roughness,xMetal=metalness;vec3 xEmit=vec3(0.),xTrans=vec3(0.);float xH=0.,xHk=0.;\n${o.fc||''}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=xRough;').replace('#include <metalnessmap_fragment>','float metalnessFactor=xMetal;')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nif(xHk>0.)normal=bumpN(normal,xH,xHk);\n${o.fn||''}`)
     .replace('#include <lights_fragment_begin>',LFB).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n{vec3 sv=normalize((viewMatrix*vec4(uSun,0.)).xyz);
#if NUM_DIR_LIGHTS>0
 float sh=xSh;
 vec3 sE=directionalLights[0].color;
 float under=smoothstep(.02,-.05,vWP.y);if(under>0.){vec2 q=vWP.xz-uSun.xz/uSun.y*vWP.y;float a=texture2D(uCaus,q*.23+vec2(uT*.021,uT*.013)).r,b=texture2D(uCaus,q*.19-vec2(uT*.017,-uT*.019)+.37).r;float c=min(a,b)*3.4+.55;reflectedLight.directDiffuse*=mix(1.,c,under*.85);}
 reflectedLight.directDiffuse+=xTrans*sE*(.3183*(max(0.,-dot(normal,sv))*.8+.2)*mix(.35,1.,sh));
 ${o.fl||''}
#endif
}`).replace('#include <opaque_fragment>',`outgoingLight+=xEmit;\n${o.fo||''}\n#include <opaque_fragment>`);if(o.dbg)console.log(s.fragmentShader);};
  m.customProgramCacheKey=()=>(o.key||'')+(o.vd||'')+(o.vb||'')+(o.vn||'')+(o.vs||'')+(o.fc||'')+(o.fd||'')+(o.fl||'')+(o.fn||'')+(o.fo||'');return m;}
// growing typed mesh
export class GB{constructor(attrs={}){this.P=[];this.N=[];this.C=[];this.I=[];this.X={};for(const k in attrs)this.X[k]={s:attrs[k],a:[]};}
  v(p,n,c,x){const i=this.P.length/3;this.P.push(...p);this.N.push(...n);if(c)this.C.push(...c);if(x)for(const k in x)this.X[k].a.push(...(Array.isArray(x[k])?x[k]:[x[k]]));return i;}
  t(a,b,c){this.I.push(a,b,c);}q(a,b,c,d){this.I.push(a,b,c,a,c,d);}
  geo(calcN){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));if(!calcN)g.setAttribute('normal',new THREE.Float32BufferAttribute(this.N,3));if(this.C.length)g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3));for(const k in this.X)g.setAttribute(k,new THREE.Float32BufferAttribute(this.X[k].a,this.X[k].s));g.setIndex(this.P.length/3>65535?new THREE.Uint32BufferAttribute(this.I,1):new THREE.Uint16BufferAttribute(this.I,1));if(calcN)g.computeVertexNormals();return g;}}
export const L_MAIN=0,L_TRANS=2,L_REFL=3; // render layers: opaque, transparent (after refraction copy), mirrored in the lagoon
export function layer(o,trans,refl=true){o.traverse(m=>{if(!m.isMesh)return;m.layers.set(trans?L_TRANS:L_MAIN);if(refl)m.layers.enable(L_REFL);});return o;}
