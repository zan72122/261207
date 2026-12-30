// the ground: a fine mesh (5 cm) over the 10 cm grid of the solver, rounded with a Catmull-Rom surface. Digging updates only the touched rectangle.
import * as THREE from 'three'; import {COMMON,TEXF,TURF} from './glsl.js'; import {v3} from './color.js';
const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
export class Terrain{constructor(R,U,W){this.R=R;this.W=W;this.U=U;const nx=W.nx*2-1,ny=W.ny*2-1;this.nx=nx;this.ny=ny;this.h=new Float32Array(nx*ny);this.nh=new Uint16Array(nx*ny*4);
  const tz=new THREE.DataTexture(this.h,nx,ny,THREE.RedFormat,THREE.FloatType);tz.minFilter=tz.magFilter=THREE.NearestFilter;this.tz=tz;const tn=new THREE.DataTexture(this.nh,nx,ny,THREE.RGBAFormat,THREE.HalfFloatType);tn.minFilter=tn.magFilter=THREE.LinearFilter;this.tn=tn;U.uHz={value:tz};U.uHn={value:tn};
  // static: how sandy / how pebbly a place is
  const st=new Uint8Array(W.n*4);for(let i=0;i<W.n;i++){st[i*4]=Math.min(255,W.Sd[i]*900);}this.stat=st;const ts=new THREE.DataTexture(st,W.nx,W.ny,THREE.RGBAFormat);ts.minFilter=ts.magFilter=THREE.LinearFilter;ts.needsUpdate=true;U.uStat={value:ts};
  this.update(0,0,W.nx-1,W.ny-1,true);tz.needsUpdate=tn.needsUpdate=true;
  const C=62,gp=(s)=>{const m=C/s+1,k=m+2,p=[],ix=[];for(let j=-1;j<=m;j++)for(let i=-1;i<=m;i++){const sk=i<0||j<0||i>=m||j>=m?1:0;p.push(Math.min(Math.max(i,0),m-1)*s,Math.min(Math.max(j,0),m-1)*s,sk);}for(let j=0;j<k-1;j++)for(let i=0;i<k-1;i++){const a=j*k+i;ix.push(a,a+1,a+k+1,a,a+k+1,a+k);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g;};
  this.g=[gp(1),gp(2)];this.group=new THREE.Group();this.shadow=new THREE.Group();this.tiles=[];const vs='precision highp float;in vec3 position;uniform vec2 uOff;uniform highp sampler2D uHz;',cell=W.J.cell/2;
  const mk=o=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,...o});this.mat=[];
  for(let j=0;j<Math.floor((ny-1)/C);j++)for(let i=0;i<Math.floor((nx-1)/C);i++){const off={value:new THREE.Vector2(i*C,j*C)},u={...U,uOff:off};
   const m=mk({uniforms:u,vertexShader:vs+`uniform mat4 uVP;out vec3 vP;void main(){ivec2 q=ivec2(position.xy+uOff);float z=texelFetch(uHz,q,0).r-position.z*.25;vP=vec3((position.xy+uOff)*${cell.toFixed(4)},z);gl_Position=uVP*vec4(vP,1.);}`,fragmentShader:GROUND_FS});
   const d=mk({uniforms:u,vertexShader:vs+`uniform mat4 viewMatrix,projectionMatrix;void main(){ivec2 q=ivec2(position.xy+uOff);gl_Position=projectionMatrix*viewMatrix*vec4((position.xy+uOff)*${cell.toFixed(4)},texelFetch(uHz,q,0).r,1.);}`,fragmentShader:'precision mediump float;void main(){}',colorWrite:false,side:THREE.DoubleSide});
   const me=new THREE.Mesh(this.g[0],m),sm=new THREE.Mesh(this.g[1],d);me.frustumCulled=sm.frustumCulled=false;let lo=1e9,hi=-1e9;for(let y=j*C;y<=j*C+C;y+=4)for(let x=i*C;x<=i*C+C;x+=4){const h=this.h[y*nx+x];lo=Math.min(lo,h);hi=Math.max(hi,h);}const c=new THREE.Vector3((i+.5)*C*cell,(j+.5)*C*cell,(lo+hi)/2),s=new THREE.Sphere(c,Math.hypot(C*cell*.71,(hi-lo)/2+.4));this.tiles.push({me,s});this.group.add(me);this.shadow.add(sm);}
  W.onDug=(a,b,c,d)=>this.update(a,b,c,d);}
 update(i0,j0,i1,j1,all){const W=this.W,B=W.B,nx=W.nx,ny=W.ny,N=this.nx,M=this.ny,h=this.h,cx=v=>v<0?0:v>nx-1?nx-1:v,cy=v=>v<0?0:v>ny-1?ny-1:v;const a=Math.max(0,(i0-2)*2),b=Math.min(N-1,(i1+2)*2),c=Math.max(0,(j0-2)*2),d=Math.min(M-1,(j1+2)*2);
  for(let y=c;y<=d;y++)for(let x=a;x<=b;x++){const i=x>>1,j=y>>1,fx=(x&1)*.5,fy=(y&1)*.5;let v;if(!fx&&!fy)v=B[j*nx+i];else{const row=q=>{const o=cy(q)*nx;return fx?cr(B[o+cx(i-1)],B[o+cx(i)],B[o+cx(i+1)],B[o+cx(i+2)],.5):B[o+i];};v=fy?cr(row(j-1),row(j),row(j+1),row(j+2),.5):row(j);}h[y*N+x]=v;}
  const H=THREE.DataUtils.toHalfFloat,g=1/W.J.cell;for(let y=Math.max(0,c-1);y<=Math.min(M-1,d+1);y++)for(let x=Math.max(0,a-1);x<=Math.min(N-1,b+1);x++){const xl=x>0?x-1:0,xr=x<N-1?x+1:x,yl=y>0?y-1:0,yr=y<M-1?y+1:y;const o=(y*N+x)*4;this.nh[o]=H((h[y*N+xl]-h[y*N+xr])*g);this.nh[o+1]=H((h[yl*N+x]-h[yr*N+x])*g);const q=(y>>1)*nx+(x>>1);this.nh[o+2]=H(Math.max(0,W.B0[q]-B[q]));this.nh[o+3]=H(h[y*N+x]);}
  if(all)return;const p=this.R.properties,st=this.R.state,gl=this.R.getContext(),x0=Math.max(0,a-1),y0=Math.max(0,c-1),w=Math.min(N-1,b+1)-x0+1,hh=Math.min(M-1,d+1)-y0+1;const t1=p.get(this.tz).__webglTexture,t2=p.get(this.tn).__webglTexture;if(!t1||!t2){this.tz.needsUpdate=this.tn.needsUpdate=true;return;}
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,N);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,x0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y0);st.activeTexture(gl.TEXTURE0);st.bindTexture(gl.TEXTURE_2D,t1);gl.texSubImage2D(gl.TEXTURE_2D,0,x0,y0,w,hh,gl.RED,gl.FLOAT,h);st.bindTexture(gl.TEXTURE_2D,t2);gl.texSubImage2D(gl.TEXTURE_2D,0,x0,y0,w,hh,gl.RGBA,gl.HALF_FLOAT,this.nh);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);this.dirty=true;}
 cull(fr,cam,far=9){let n=0;for(const t of this.tiles){const v=fr.intersectsSphere(t.s);t.me.visible=v;if(v){const f=cam.distanceTo(t.s.center)>far+t.s.radius;t.me.geometry=this.g[f?1:0];n++;}}this.shown=n;}
}
const GROUND_FS=/*glsl*/`${COMMON}${TEXF}${TURF}
in vec3 vP;uniform sampler2D uHn,uStat;out vec4 o;
void main(){vec2 u=gridUV(vP.xy);vec4 hn=texture(uHn,(vP.xy/.05+.5)/vec2(textureSize(uHn,0)));vec3 gn=normalize(vec3(hn.xy,1.));vec3 v=normalize(uCam-vP);vec3 n=gn;vec4 mk=texture(uMask,u),st=texture(uStat,u);float dug=hn.z;vec4 aa=texture(uAmbT,u);vec3 amb=aa.rgb*aa.rgb*4.*uAmbK;float ao=aa.a;float D=length(uCam-vP);
 float lf=vn2(vP.xy*1.7),mf=vn2(vP.xy*5.3+3.),lp=vn2(vP.xy*.55+3.)*.6+vn2(vP.xy*1.35+8.)*.4;
 vec3 ns=gn;float s1=triN(3.,vP,ns,gn,1.35,.40),s2=triN(3.,vP+2.,ns,gn,4.7,.30);
 // sand: pale and warm, fine wind ripples on the untouched top, darker and firmer inside a trench
 float sand=smoothstep(.02,.30,st.r+(mf-.5)*.12)*(1.-smoothstep(.30,.12,gn.z)*.0);float rp=sin((vP.x*.8+vP.y*1.3+lf*.9)*34.)*.5+.5;vec3 sc=mix(${v3('sand')},${v3('sandDeep')},smoothstep(.02,.22,dug)*.55+.25*(1.-s1));sc*=mix(.74,1.14,s1*.5+s2*.5);sc*=mix(1.,.90+.16*rp,(1.-smoothstep(.0,.04,dug))*smoothstep(14.,5.,D)*.8);vec3 nsd=normalize(ns+vec3(.8,1.3,0.)*(cos((vP.x*.8+vP.y*1.3+lf*.9)*34.))*.06*(1.-smoothstep(0.,.04,dug))*smoothstep(12.,4.,D));
 // turf: straw first, green where water has been near
 vec3 nt=gn;float mh;vec3 tc=turf(vP,gn,mk.b,mf,s1,s2,nt,mh);
 // steep ground is rock; the beds of the streams are gravel
 vec3 nr=gn;float r1=triN(0.,vP,nr,gn,.62,.95),r2=triN(0.,vP+3.1,nr,gn,2.1,.65),rh=r1*.55+r2*.45;float rk=smoothstep(.86,.62,gn.z+(r1-.5)*.18);vec3 rc=${v3('rock',1.05)}*mix(.55,1.35,smoothstep(.12,.88,rh));rc=mix(rc,rc*vec3(1.12,.98,.82),lf*.8);float mo=smoothstep(.45,.75,mk.b*.55+gn.z*.45+(mf-.5)*.5)*rk;rc=mix(rc,mix(${v3('mossDark',.8)},${v3('mossTip',.8)},mh),mo*.75);
 float gv=st.g;vec2 pc=floor(vP.xy*15.);vec3 pb=mix(${v3('pebbleB')},${v3('pebbleC')},h12(pc+floor(mf*3.)));pb*=mix(.55,1.25,r2);
 vec3 alb=tc;n=mix(nt,ns,.35);alb=mix(alb,sc,sand);n=mix(n,nsd,sand);float gk=gv*(1.-sand);alb=mix(alb,pb,gk);n=mix(n,nr,gk);alb=mix(alb,rc,rk*(1.-sand*.85));n=mix(n,nr,rk*(1.-sand*.85));n=normalize(n);
 float dp;{vec4 w=surfAt(vP.xy);dp=w.a>.3?max(w.r-vP.z,0.):0.;}
 float wet=clamp(mk.g*1.15,0.,1.);wet=max(wet,smoothstep(0.,.03,dp));vec3 wa=mix(${v3('sandWet')}*mix(.75,1.15,s1),alb*.50,.35);alb=mix(alb,mix(alb*.55,wa,sand),wet*mix(.55,1.,max(sand,gk)));float rough=mix(.95,mix(.62,.34,sand),wet);
 ao*=1.-.55*smoothstep(.05,.45,dug);amb*=mix(1.,.62,smoothstep(.05,.45,dug));vec3 c=shade(alb,n,v,rough,vec3(.04),amb*mix(.72,1.08,mix(mh,s1,sand)),ao,vP,0.);o=vec4(aerial(max(c,0.),vP),1.);}`;
