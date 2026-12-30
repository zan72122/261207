import * as THREE from 'three'; import {COMMON,FOAMTEX} from './glsl.js'; import {v3} from './color.js'; import {inflate,vtx,idx} from './loader.js';
const FLOWFN=/*glsl*/`
uniform sampler2D uRipple;
// two-phase advection by the velocity that the particles carry
vec4 flow(vec3 wp,vec3 vel,vec3 n,float sc){vec3 an=abs(n);float per=.55;float t=uTime/per;vec4 s=vec4(0);for(int i=0;i<2;i++){float ph=fract(t+float(i)*.5);float w=1.-abs(ph*2.-1.);vec3 q=(wp-vel*(ph-.5)*per)*sc+float(i)*vec3(3.7,1.9,5.1);vec2 u=an.z>.5?q.xy:(an.x>an.y?q.yz:q.xz);s+=w*texture(uRipple,u);}return s;}
`;
// threads of falling water: a free particle keeps its horizontal velocity, so the place where it left the lip labels its whole path.
// mean launch speeds and heights are measured from the solver (main fall, below the ledge, end of the flume)
export const THREAD=/*glsl*/`
vec4 thread(vec3 p,float vz,float k,float kz){bool wh=p.x>.75;vec2 dn=normalize(uCam.xy-vec2(-1.,2.4));bool low=!wh&&p.z<1.30+.42*(texture(uRipple,vec2(dot(p.xy,vec2(-dn.y,dn.x))*3.1,.27)).b-.5);vec2 pc=wh?vec2(1.35,1.45):(low?vec2(-1.,2.05):vec2(-1.06,2.95));vec2 vh=wh?vec2(.90,-1.42):(low?vec2(.12,-1.1):vec2(-.03,-1.62));float zt=wh?3.17:(low?1.30:3.15);
 vec2 x0=p.xy-pc-vh*sqrt(max(zt-p.z,0.)*.2039);vec2 d=normalize(uCam.xy-pc);float u=dot(x0,vec2(-d.y,d.x))*k+dot(x0,d)*k*.10;float per=.5,t=uTime/per;vec4 s=vec4(0);for(int i=0;i<2;i++){float ph=fract(t+float(i)*.5);float w=1.-abs(ph*2.-1.);s+=w*texture(uRipple,vec2(u+float(i)*.37,(p.z-vz*(ph-.5)*per)*kz+float(i)*.61));}return s;}
`;
const VS=/*glsl*/`
in vec4 aPos; in vec4 aN0; in vec4 aV1; uniform vec3 uLo; uniform float uEx,uTau; uniform mat4 uVP; centroid out vec3 vP,vN,vV; centroid out float vA;
 
vec3 octd(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);} 
void unpack(){vec3 p=uLo+aPos.xyz/16383.*uEx;vV=vec3(aN0.zw,aV1.x)/63.*8.;vN=octd(aN0.xy/127.);vA=aPos.w/63.;vP=p+vV*uTau;vP.z-=4.905*uTau*uTau*smoothstep(.8,2.,-vV.z);}
`;
export function rippleTexture(){ // tileable height -> (nx,ny,height,foam cells)
  const N=512,h=new Float32Array(N*N),f=new Float32Array(N*N);let sd=1;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  for(let o=0;o<26;o++){const k=1+Math.floor(R()*9),a=(R()-.5)*2.4,kx=Math.round(k*Math.cos(a)*(R()<.5?-1:1)),ky=Math.round(k*Math.sin(a)+(R()-.5)*3);const L=Math.hypot(kx,ky)||1,am=1/Math.pow(L,1.25),ph=R()*6.283;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const s=Math.sin((kx*x+ky*y)/N*6.28318+ph+1.3*Math.sin((ky*x-kx*y)/N*6.28318+ph*2));h[y*N+x]+=am*(1-Math.abs(s))*1.0+am*.35*s;}}
  const cells=(n,s)=>{const g=[];for(let i=0;i<n*n;i++)g.push([R(),R()]);const o=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*n,v=y/N*n,i=Math.floor(u),j=Math.floor(v);let a=9,b=9;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const c=g[((j+q+n)%n)*n+(i+p+n)%n],dx=i+p+c[0]-u,dy=j+q+c[1]-v,d=Math.hypot(dx,dy);if(d<a){b=a;a=d;}else if(d<b)b=d;}o[y*N+x]=Math.min(1,(b-a)*s);}return o;};
  const c1=cells(14,1.3),c2=cells(34,1.2),c3=cells(76,1.1);for(let i=0;i<N*N;i++)f[i]=1-(c1[i]*.5+c2[i]*.32+c3[i]*.18);
  let mn=1e9,mx=-1e9;for(const q of h){mn=Math.min(mn,q);mx=Math.max(mx,q);}const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,s=9/(mx-mn),gx=(h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N])*s,gy=(h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x])*s;d[i*4]=Math.max(0,Math.min(255,127.5+127.5*gx));d[i*4+1]=Math.max(0,Math.min(255,127.5+127.5*gy));d[i*4+2]=255*(h[i]-mn)/(mx-mn);d[i*4+3]=255*Math.max(0,Math.min(1,f[i]));}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return t;}
export const WATER_FS=/*glsl*/`
${COMMON}${FOAMTEX}${FLOWFN}${THREAD}
centroid in vec3 vP,vN,vV; centroid in float vA; uniform sampler2D uCol,uDep; uniform vec2 uRes; uniform mat4 uVP,uIVP; uniform vec2 uNF; uniform vec4 uFeet; uniform float uDetail; uniform vec2 uFade; out vec4 o;
float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
float viewZ(vec3 p){return (uVP*vec4(p,1.)).w;}
vec3 ssr(vec3 p,vec3 r,vec3 fb,float jit){float L=.05,pr=0.,s=L;for(int i=0;i<18;i++){s=L*(1.+float(i)*.42);pr+=s;vec4 c=uVP*vec4(p+r*(pr-s*jit*.5),1.);if(c.w<.05)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float dz=c.w-lin(textureLod(uDep,u,0.).r);
 if(dz>0.&&dz<s*1.6+.08){float hi=pr-s*jit*.5,lo=max(hi-s,0.);for(int k=0;k<5;k++){float m=(lo+hi)*.5;vec4 e=uVP*vec4(p+r*m,1.);vec2 w=e.xy/e.w*.5+.5;if(e.w-lin(textureLod(uDep,w,0.).r)>0.){hi=m;u=w;}else lo=m;}vec2 e=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(0.),vec2(.08),1.-u);vec4 g=uVP*vec4(p+r*hi,1.);float gap=abs(g.w-lin(textureLod(uDep,u,0.).r));float cf=(1.-smoothstep(.015,.07,gap))*(1.-smoothstep(.7,2.4,hi));vec2 px=(1.6+5.*smoothstep(.1,1.,hi))/uRes;{float dc=lin(textureLod(uDep,u,0.).r),k=0.;for(int j=0;j<8;j++){float a=float(j)*.7854+jit*.78;vec2 w=u+vec2(cos(a),sin(a))*(j%2==0?5.:10.)/uRes;k+=step(lin(textureLod(uDep,w,0.).r),dc+.30);}cf*=smoothstep(.45,1.,k/8.);}/* soft at the outline of the reflected thing */vec3 cl=(textureLod(uCol,u,0.).rgb*2.+textureLod(uCol,u+vec2(px.x,0.),0.).rgb+textureLod(uCol,u-vec2(px.x,0.),0.).rgb+textureLod(uCol,u+vec2(0.,px.y),0.).rgb+textureLod(uCol,u-vec2(0.,px.y),0.).rgb)/6.;return mix(fb,cl,e.x*e.y*cf);}}return fb;}
void main(){vec3 v=normalize(uCam-vP);vec3 n=normalize(vN);float sp=length(vV);vec3 S=vec3(4.6,4.6,.20);vec4 f3,f4;if(vP.z>.34){f3=thread(vP,vV.z,4.6,.20);f4=thread(vP,vV.z,12.4,.54);float sl=1.-smoothstep(1.,2.4,-vV.z);/* threads belong to free fall; on the ledge the water tumbles */if(sl>.01){f3=mix(f3,flow(vP,vV,n,2.1),sl);f4=mix(f4,flow(vP+7.,vV,n,5.2),sl);}}else{f3=flow(vP*S,vV*S,n,1.);f4=flow(vP*S*2.7+3.1,vV*S*2.7,n,1.);}float sr=f3.a*.45+f4.a*.35+f3.b*.20,st=clamp((sr-.49)/.28,0.,1.); // st: streaks along the flow, spread evenly over 0..1
 // falling water: the next solver frame takes over thread by thread (blended, never punched out)
 float fa=uFade.x<1.?smoothstep(0.,.5,uFade.x*1.5-st):1.;if(fa<.01)discard;
 if(dot(n,v)<0.)n=reflect(n,v)*1.;n=normalize(n);
float flat_=smoothstep(.35,.9,n.z);float dist=length(uCam-vP);
 vec4 f1=flow(vP,vV,n,1.15),f2=flow(vP,vV,n,2.9);
 vec2 rp=((f1.xy-.5)*(.16+.14*smoothstep(.2,1.4,sp))+(f2.xy-.5)*(.10+.12*smoothstep(.3,2.,sp)))*uDetail*2.;rp*=mix(1.,.45,smoothstep(5.,13.,dist));
 vec3 t1=normalize(cross(abs(n.z)>.6?vec3(0,1,0):vec3(0,0,1),n)),t2=cross(n,t1);vec3 N=normalize(n+t1*rp.x+t2*rp.y);if(dot(N,v)<.03)N=normalize(N+v*(.04-dot(N,v)));
 vec2 uv=gl_FragCoord.xy/uRes;float zw=viewZ(vP);float dop=lin(texture(uDep,uv).r);float th=max(dop-zw,0.)*dist/zw;
 vec3 Nr=normalize(mix(n,N,.55));vec3 T=refract(-v,Nr,1./1.333);float dn=max(-T.z,.18);
 float near=1.-smoothstep(.45,.95,length((vP.xy-uFeet.xy)*vec2(1.,.8)));/* the princess: her feet and hem stay in one piece */
 float lim=mix(min(th,.07),min(th*abs(v.z)/dn,1.6),flat_)*mix(1.,.22,near)*smoothstep(0.,.10,th+(1.-flat_)*.1);vec3 q=vP+T*lim*.92;vec4 c=uVP*vec4(q,1.);vec2 u2=c.xy/c.w*.5+.5;{vec2 of=u2-uv,rm=mix(uv,1.-uv,step(vec2(0.),of));u2=uv+of*min(vec2(1.),rm/max(abs(of)*2.4,1e-4));}/* the offset shrinks towards the border of the picture and never folds over */
 // a refracted ray cannot see what stands in front of or above the surface (the skirt, dry rock). the offset is shortened until the sample lies in the water
 float zd=0.,d2=0.;vec3 bp=vP;float kk=1.;for(int i=0;i<4;i++){vec2 u3=mix(uv,u2,kk);zd=texture(uDep,u3).r;d2=lin(zd);vec4 w4=uIVP*vec4(vec3(u3,zd)*2.-1.,1.);bp=w4.xyz/w4.w;if(i==3||(d2>zw&&(bp.z<vP.z+.010||flat_<.2))){u2=u3;break;}kk=i==2?0.:kk*.5;}
float hv=max(vP.z-bp.z,0.);float thv=max(max(d2-zw,0.)*dist/zw,min(th,.12)*.6);float path=mix(min(thv,.5),min(hv/dn,3.),flat_); // the refracted ray may land right beside the surface: the straight thickness is the floor
 
 vec3 bg=textureLod(uCol,u2,0.).rgb;float sh=shadowAt(vP,vec3(0));
 vec3 sig=vec3(1.50,.42,.40);path=(path+near*flat_*.055*smoothstep(.004,.030,th))*(1.+2.6*near);vec3 tr=exp(-sig*(path+hv*.7*flat_));vec3 amb=textureLod(uEnv,vec3(0,0,1),6.).rgb*uEnvK;vec3 scat=${v3('waterScatter',.40)}*(uSunCol*.30*sh*max(uSun.z,0.)+amb*.9);
 float body=flat_;vec3 refr=bg*tr+scat*(1.-exp(-1.05*path))*mix(.45,1.,body);
 vec3 r=reflect(-v,N);if(r.z<-.05&&flat_>.5)r.z=abs(r.z);vec3 env=textureLod(uEnv,r,.6).rgb*uEnvK;float jit=h12(gl_FragCoord.xy);if(flat_>.25)env=ssr(vP+n*.01,r,env,jit);
 float nv=clamp(dot(N,v),0.,1.);float F=.02+.98*pow(1.-nv,5.);vec3 h=normalize(uSun+v);float nh=clamp(dot(N,h),0.,1.);float vh=clamp(dot(v,h),0.,1.);float spc=ggx(nh,.075)*.25*(.02+.98*pow(1.-vh,5.));
 float film=mix(mix(1.,smoothstep(.002,.030,th),smoothstep(.62,.50,vP.z)),smoothstep(.004,.045,th),flat_);/* a film on a stone does not mirror the sky */vec3 colr=mix(refr,env,F*film)+uSunCol*sh*min(spc*3.1416,24.)*film;
 // whitewater: amount comes from the air content that the particles carry (plus thinning of fast free sheets), the pattern rides on their velocity
 float steep=1.-smoothstep(.25,.75,n.z);float fl=steep*smoothstep(.25,1.3,-vV.z)*smoothstep(.10,.34,vP.z); // falling water only, not the backs of waves in the pool
float a=vA;float fallw=steep*smoothstep(.55,3.3,sp);
 float cells=mix(f1.a,f2.a,.45);float pat=mix(cells*.72+f1.b*.28,vP.z>.34?.36+.46*st:sr,steep);vec4 f0=flow(vP*.42+5.,vV*.42,n,1.);float big=smoothstep(.30,.70,f0.a*.6+f0.b*.4);float ae=max(a*mix(.50+.52*big,1.,fl),fallw*.70); // large clouds of foam with clearer water between them

 float lace=smoothstep(1.-ae*1.35,1.-ae*1.35+mix(.34,.42,steep),pat);float dense=smoothstep(.50,1.02,ae);float m=clamp(max(lace*smoothstep(.02,.16,ae)*mix(1.,.10+.90*smoothstep(.12,.62,st),fl),dense*mix(.55+.45*smoothstep(.25,.7,pat),.10+.90*smoothstep(.12,.62,st),fl)),0.,1.);m*=mix(1.,smoothstep(.02,.62,abs(dot(normalize(vN),v)))*.96,fl);
 {float g0=abs(dot(normalize(vN),v));m*=mix(smoothstep(.015,.14,th+(pat-.5)*.10)*mix(1.,smoothstep(.02,.55,g0+(pat-.5)*.5),1.-smoothstep(.05,.3,th)),1.,fl);} // a film of water left on a stone is wet, not white
 vec2 fg=mix((f1.xy-.5)*1.1+(f2.xy-.5)*.9,(f3.xy-.5)*1.3+(f4.xy-.5)*1.1,steep);vec3 nf=normalize(mix(n,vec3(0.,0.,1.),.34*(1.-fl))+(t1*fg.x+t2*fg.y)*mix(1.9,1.35,fl));float df=clamp(dot(nf,uSun)*.72+.28,0.,1.);
 vec3 fo=${v3('foam')}*(uSunCol*sh*mix(.03+.50*df*df+.10*df,.08+.54*df,fl)+amb*(.44+.50*clamp(nf.z*.5+.5,0.,1.)))*mix(mix(.50,1.06,smoothstep(.30,.74,pat)),mix(.46,1.10,smoothstep(.05,.95,st)),fl);
 float back=pow(max(dot(-v,uSun),0.),3.);fo+=${v3('foam')}*uSunCol*sh*back*.25;
 {float cl=steep*smoothstep(.30,.42,vP.z)*smoothstep(.25,.9,sp);vec3 up=textureLod(uEnv,normalize(vec3(n.xy*.5+(f3.xy-.5)*2.2,.85)),2.).rgb*uEnvK;colr=mix(colr,up*.95+uSunCol*sh*.10,cl*(.06+.62*smoothstep(.38,.95,st)));}
 // the further the water has fallen, the more air it holds: no clear, dark pieces below the first metre
 float aer=steep*smoothstep(2.95,2.1,vP.z)*smoothstep(.34,.6,vP.z)*smoothstep(1.2,2.8,sp);m=max(m,aer*(.34+.34*f3.b+.22*st));
 colr=mix(colr,fo,m*mix(.95,.90,steep));
 {float rim=near*flat_*smoothstep(.030+.05*pat,.006,th)*smoothstep(.0,.005,th);colr=mix(colr,fo*1.12,rim*smoothstep(.34,.66,pat*.6+f2.b*.4)*.9);}/* where the water meets her feet and hem: a thin bright line of small bubbles */
 // a falling sheet moves while the shutter is open: its rim is only partly covered and frays into threads
 {float g=abs(dot(normalize(vN),v));float fr=fl;float cv=smoothstep(.0,.95,g*1.05+(st-.5)*1.1);fa*=mix(1.,cv,fr*.92);float lg=steep*smoothstep(.5,.7,vP.z)*(1.-fr)*smoothstep(2.9,2.6,vP.z);fa*=mix(1.,smoothstep(.02,.70,g*.9+(st-.5)*.7),lg*.85);}
 float edge=smoothstep(0.,.018,th);fa*=max(edge,m*.6);
#ifndef STANDIN
fa*=mix(1.,.05+.30*smoothstep(.40,.90,m),aer);/* below the first metre the threads (drops.js) carry the picture, the surface is only their body */{float rg=smoothstep(.42,.60,vP.z)*smoothstep(1.85,1.55,vP.z)*step(vP.x,.72)*smoothstep(1.2,1.5,vP.y);float g=abs(dot(normalize(vN),v));fa*=mix(1.,.30*smoothstep(.42,.92,pat)*smoothstep(.10,.75,g),rg);float up_=steep*smoothstep(.10,.30,vP.z);fa*=mix(1.,smoothstep(.12,.85,g*.95+(st-.5)*.7),up_*.9);}
#endif
/* the ledge: broken water, carried by the threads as well */if(fa<.02)discard;
 if(!(colr.r+colr.g+colr.b<1e4))colr=fo;/* guards against a single bad pixel */if(!(colr.r+colr.g+colr.b<1e4))discard;o=vec4(max(colr,0.),fa);}
`;
export class WaterStream{
  constructor(meta,bin,U){this.meta=meta;this.bin=bin;this.U=U;this.N=meta.frames.length;this.raw=new Array(this.N);this.cache=new Map();this.fps=meta.fps||15;this.T=this.N/this.fps;let mv=0,mi=0;for(const f of meta.frames){mv=Math.max(mv,f.nv);mi=Math.max(mi,f.ni);}
    this.geos=[0,1,2].map(()=>{const g=new THREE.BufferGeometry();const p=new THREE.InterleavedBuffer(new Uint16Array(mv*4),4),a=new THREE.InterleavedBuffer(new Int8Array(mv*8),8);p.setUsage(THREE.DynamicDrawUsage);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aPos',new THREE.InterleavedBufferAttribute(p,4,0));g.setAttribute('aN0',new THREE.InterleavedBufferAttribute(a,4,0));g.setAttribute('aV1',new THREE.InterleavedBufferAttribute(a,4,4));const ix=new THREE.BufferAttribute(new Uint32Array(mi),1);ix.setUsage(THREE.DynamicDrawUsage);g.setIndex(ix);g.userData={k:-1,p,a};return g;});
    this.uni={uLo:{value:new THREE.Vector3(...meta.lo)},uEx:{value:meta.ex},uTau:{value:0}};
    const mk=(vs,fs,extra={},own={})=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:{...U,...this.uni,...own},side:THREE.DoubleSide,forceSinglePass:true,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,...extra});
    // one mesh per decoded frame: calm part (drawn from the nearest frame) and falling part (drawn from both neighbours, dissolving)
    this.mesh=new THREE.Group();this.slots=this.geos.map(g=>{const c={uTau:{value:0},uFade:{value:new THREE.Vector2(1,0)}},f={uTau:c.uTau,uFade:{value:new THREE.Vector2(1,0)}};const vs='precision highp float;'+VS+'void main(){unpack();gl_Position=uVP*vec4(vP,1.);}';const m=new THREE.Mesh(g,[mk(vs,WATER_FS,{},c),mk(vs,WATER_FS,{},f)]);m.frustumCulled=false;this.mesh.add(m);return{g,m,c,f};});
    // top view of the surface: height + normal incl. ripples, for caustics and wetness tests
    this.mapMat=mk('precision highp float;uniform vec4 uMapRect;'+VS+'void main(){unpack();vec2 u=(vP.xy-uMapRect.xy)/uMapRect.zw*2.-1.;gl_Position=vec4(u,-(vP.z)*.2,1.);}',COMMON+FLOWFN+'centroid in vec3 vP,vN,vV;centroid in float vA;uniform float uDetail;uniform sampler2D uBed;out vec4 o;void main(){if(vN.z<.25||vP.z-texture(uBed,mapUV(vP.xy)).r>.95)discard;vec4 f1=flow(vP,vV,vec3(0,0,1),1.15),f2=flow(vP,vV,vec3(0,0,1),2.9);float sp=length(vV);vec2 rp=((f1.xy-.5)*(.16+.14*smoothstep(.2,1.4,sp))+(f2.xy-.5)*(.10+.12*smoothstep(.3,2.,sp)))*uDetail*1.4;vec3 n=normalize(vN);n=normalize(n+vec3(rp,0));o=vec4(vP.z,n.xy*(1.-vA*.0),1.-.45*smoothstep(.2,.9,vA));}');
    this.mapMesh=new THREE.Mesh(this.geos[0],this.mapMat);this.mapMesh.frustumCulled=false;}
  async prepare(on){let d=0;await Promise.all(this.meta.frames.map(async(f,k)=>{this.raw[k]=await inflate(this.bin.subarray(f.o,f.o+f.b));on&&on(++d/this.N);}));this.bin=null;}
  put(g,k){const f=this.meta.frames[k],r=this.raw[k];if(!r)return false;const[a,b,c]=f.l;const P=vtx(f.nv,8,r.subarray(0,a)),A=vtx(f.nv,8,r.subarray(a,a+b)),I=idx(f.ni,r.subarray(a+b,a+b+c));const u=g.userData;u.p.array.set(new Uint16Array(P.buffer));u.a.array.set(new Int8Array(A.buffer));g.index.array.set(I);for(const[q,n]of[[u.p,f.nv*4],[u.a,f.nv*8],[g.index,f.ni]]){q.clearUpdateRanges();q.addUpdateRange(0,n);q.needsUpdate=true;}g.setDrawRange(0,f.ni);g.clearGroups();const nr=f.nr===undefined?f.ni:f.nr;g.addGroup(0,nr,0);g.addGroup(nr,f.ni-nr,1);u.k=k;return true;}
  need(k,keep){let s=this.slots.find(q=>q.g.userData.k===k);if(!s){s=this.slots.find(q=>!keep.includes(q.g.userData.k));if(!this.put(s.g,k))return null;}return s;}
  // show loop time t (seconds). vertices are carried by their own velocity (and gravity) between solver frames
  update(t){const N=this.N,xf=((t/this.T)%1+1)%1*N,a=Math.min(Math.floor(xf),N-1),b=(a+1)%N,f=xf-a,near=f<.5?a:b;const sa=this.need(a,[a,b]),sb=this.need(b,[a,b]);if(!sa||!sb)return;const ss=(a,b)=>{const q=Math.min(1,Math.max(0,(f-a)/(b-a)));return q*q*(3-2*q);},wa=ss(.52,.97),wb=ss(.03,.48); // both are whole in the middle: a sheet never gets holes
    for(const s of this.slots){const k=s.g.userData.k,A=s===sa,B=s===sb;s.m.visible=A||B;if(!s.m.visible)continue;s.c.uTau.value=(A?f:f-1)/this.fps;s.m.material[0].visible=k===near;s.m.material[1].visible=A?wa<1:wb>0;const w=A?1-wa:wb,mf=s.m.material[1];s.f.uFade.value.set(w,0);mf.transparent=w<1;mf.depthWrite=false;mf.transparent=true;}
    const s=near===a?sa:sb;this.mapMesh.geometry=s.g;this.uni.uTau.value=s.c.uTau.value;this.k=near;
    const F=this.meta.frames,wt=this.meta.wheelTurn||0,a0=F[a].a,a1=a+1<N?F[a+1].a:F[0].a+wt;this.wheelAngle=a0+(a1-a0)*f+Math.floor(t/this.T)*wt;if(N>3)this.need((a+2)%N,[a,b]);}
}
