import * as THREE from 'three'; import {COMMON} from './glsl.js'; import {vtx} from './loader.js';
// spray: every instance is one simulated particle's free flight (birth time, place, velocity from the solver). a particle is 18 mm of water, far too big for a drop,
// so it is drawn as three small solid droplets that drift apart on the same ballistic path, each stretched by the exposure like the falling water
// a droplet is a five-sided spindle (10 triangles): it is stretched to a thread and rarely wider than a few pixels
const ND=3,IV=[[0,0,1],[0,0,-1]],IF=[];for(let i=0;i<5;i++){IV.push([Math.cos(i*1.2566),Math.sin(i*1.2566),0]);IF.push(0,2+i,2+(i+1)%5,1,2+(i+1)%5,2+i);}const NV=IV.length,NI=IF.length;
// mode 0: spray droplets. mode 1: threads of the falling water (every flight is a particle of the fall itself, tools/threads.py)
const VS=/*glsl*/`precision highp float;in vec4 position;in vec4 aA,aB;uniform vec3 uLo;uniform float uEx,uLT,uT,uR,uMode,uPix;uniform mat4 uVP;uniform vec3 uCam;out vec3 vP,vN;out float vC,vK,vS;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){float k=position.w;vec3 p=uLo+aA.xyz/65535.*uEx;float t0=aA.w/65535.*uT;float life=fract(aB.w/256.)*256./255.*1.2;float rs=floor(aB.w/256.)/255.;vec3 v=(aB.xyz/65535.*2.-1.)*12.;float t=uLT-t0;t=t<0.?t+uT:t;if(t>life){gl_Position=vec4(2,2,2,1);return;}
 float q0=dot(aA.xyz,vec3(.013,.017,.019))+k*7.31;vec3 h=vec3(h1(q0),h1(q0+1.7),h1(q0+3.1))*2.-1.;float hs=h1(q0+5.3),h9=h1(q0+9.1);vec3 c=p+v*t+vec3(0,0,-4.905)*t*t+h*mix(uR*1.7+.16*t,.013+.02*t,uMode);vec3 w=v+vec3(0,0,-9.81)*t;float sp=length(w);
 vec3 d=w/max(sp,1e-4);vec3 a=normalize(cross(d,abs(d.z)<.9?vec3(0,0,1):vec3(1,0,0))),b=cross(d,a);float fd=smoothstep(0.,.03,t)*smoothstep(0.,.05,life-t),nr=smoothstep(.45,1.3,length(uCam-c));
 // radius: mostly fine, a few heavy ones. below one pixel the droplet keeps its width and loses opacity instead
 float r=mix(uR*(.055+.34*hs*hs*hs*hs+.10*rs*rs*rs),.0011+.0052*hs*hs*hs+.0016*rs*rs,uMode)*nr;float px=length(uCam-c)*uPix*.62,R=max(r,px);float L=mix(R+min(sp*.0125,.055)*(.35+.65*h9),sp*.021*(.45+.95*h9*h9),uMode);
 vC=fd*min(1.,r/max(px,1e-6))*mix(.62+.30*rs,(.24+.44*h9)*smoothstep(1.1,3.4,sp),uMode)*step(1e-6,r);vS=mix(.75+.5*hs,.46+.62*rs,uMode);
 vec3 q=position.xyz;vN=normalize(a*q.x+b*q.y+d*q.z*R/max(L,1e-5));vP=c+(a*q.x+b*q.y)*R+d*q.z*L;vK=q.z;gl_Position=uVP*vec4(vP,1.);}`;
const FS=COMMON+/*glsl*/`in vec3 vP,vN;in float vC,vK,vS;uniform sampler2D uCol;uniform vec2 uRes;uniform float uMode;out vec4 o;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float nv=abs(dot(n,v));float sh=shadowAt(vP,vec3(0));vec3 h=normalize(uSun+v);vec3 up=textureLod(uEnv,vec3(0,0,1),6.).rgb*uEnvK;up=mix(up,vec3(dot(up,vec3(.2126,.7152,.0722))),.55);float tr=pow(max(dot(-v,uSun),0.),4.);
 float al=1.-vK*vK;al*=al;float a=vC*al*mix(.25+.75*nv,nv,uMode);if(a<.004)discard;
 // a droplet shows the scene behind it, upside down and smeared by its flight, plus the sky and the sun on its skin
 vec2 uv=gl_FragCoord.xy/uRes;vec3 bg=textureLod(uCol,clamp(uv+vec2(0.,.03),0.,1.),0.).rgb;vec3 c=mix(bg*.72+up*.34+uSunCol*sh*(.13+.55*tr+min(ggx(max(dot(n,h),0.),.3)*.05,1.5)),up*.80+uSunCol*sh*(.36+.45*tr),uMode)*vS;o=vec4(c*a,a);}`;
export class Drops{constructor(meta,bin,U,mode=0){const n=meta.n,A=vtx(n,16,bin),pos=new Float32Array(ND*NV*4),ix=new Uint16Array(ND*NI);for(let k=0;k<ND;k++){IV.forEach((q,i)=>pos.set([...q,k],(k*NV+i)*4));IF.forEach((f,i)=>ix[k*NI+i]=k*NV+f);}
  this.T=meta.T;this.uni={uLo:{value:new THREE.Vector3(...meta.lo)},uEx:{value:meta.ex},uLT:{value:0},uT:{value:meta.T},uR:{value:meta.r},uMode:{value:mode},uPix:{value:.001}};const mat=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{...U,...this.uni},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
  // flights are sorted by length and birth: only the groups that can be in the air are submitted
  this.mesh=new THREE.Group();this.parts=[];const pa=new THREE.BufferAttribute(pos,4),ia=new THREE.BufferAttribute(ix,1),u=new Uint16Array(A.buffer),G=Math.max(1,Math.ceil(n/400));for(let g=0;g<G;g++){const a=Math.floor(g*n/G),b=Math.floor((g+1)*n/G);let t0=1e9,t1=0;for(let i=a;i<b;i++){const t=u[i*8+3]/65535*meta.T;t0=Math.min(t0,t);t1=Math.max(t1,t+(u[i*8+7]&255)/255*1.2);}
    const ge=new THREE.InstancedBufferGeometry();ge.setAttribute('position',pa);ge.setIndex(ia);const ib=new THREE.InstancedInterleavedBuffer(u.slice(a*8,b*8),8);ge.setAttribute('aA',new THREE.InterleavedBufferAttribute(ib,4,0));ge.setAttribute('aB',new THREE.InterleavedBufferAttribute(ib,4,4));ge.instanceCount=b-a;const m=new THREE.Mesh(ge,mat);m.frustumCulled=false;this.mesh.add(m);this.parts.push({m,t0,t1});}}
 update(t,T,pix){this.uni.uPix.value=pix;const x=((t%T)+T)%T;this.uni.uLT.value=x;for(const p of this.parts)p.m.visible=(x>=p.t0&&x<=p.t1)||x+this.T<=p.t1;}}
