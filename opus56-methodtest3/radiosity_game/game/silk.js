// 薄絹：粗い布の計算（Verlet）を、表示側で細かくなめらかに補い、ひだを重ねる
'use strict';
const SN=8,SX=9,SY=24,SP=SX*SY;
// 穏やかな八色（透ける色）。午後の庭の、花と果実と空の色
const SILKC=[[.715,.118,22],[.800,.092,58],[.875,.092,90],[.825,.080,134],[.815,.058,206],[.735,.070,252],[.725,.084,304],[.795,.086,354]];
const SKVS=`layout(location=0)in vec2 aG;uniform sampler2D uCl;uniform int uRow;uniform vec4 uPl;uniform mat4 uVP;uniform float uTime,uLy;uniform vec3 uEy;out vec3 vP,vN;out vec2 vU;out float vZ;
vec3 gp(int i,int j){return texelFetch(uCl,ivec2(clamp(i,0,${SX-1}),uRow+clamp(j,0,${SY-1})),0).xyz;}
void wt(float t,out vec4 w,out vec4 d){float a=t*t,b=a*t;w=.5*vec4(-t+2.*a-b,2.-5.*a+3.*b,t+4.*a-3.*b,-a+b);d=.5*vec4(-1.+4.*t-3.*a,-10.*t+9.*a,1.+8.*t-9.*a,-2.*t+3.*a);}
// 一本ごとに深さも間隔も違うひだ。上の留めから下へ、少しずつ流れる
float fold(float u,float v){float p=uPl.z,a=uPl.x*(.42+.78*smoothstep(0.,.40,v)),k=6.2831853*uPl.y;float w=u+.034*sin(u*8.3+p*2.)+.020*sin(v*2.4+u*4.4+p)+.012*sin(u*19.+p*4.);float en=.60+.40*sin(u*5.7+p*5.+v*.9),q=k*w+p+.8*sin(v*1.9+p*3.);return a*(en*(sin(q)+.20*sin(2.*q+1.1+p))+.42*(1.-en)*sin(q*1.71+p*7.));}
void main(){vec2 g=aG*vec2(${SX-1}.,${SY-1}.);vec2 c=min(floor(g),vec2(${SX-2}.,${SY-2}.)),f=g-c;vec4 wu,du,wv,dv;wt(f.x,wu,du);wt(f.y,wv,dv);vec3 P=vec3(0.),U=P,W=P;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec3 q=gp(int(c.x)+i-1,int(c.y)+j-1);P+=q*wu[i]*wv[j];U+=q*du[i]*wv[j];W+=q*wu[i]*dv[j];}
 U*=${SX-1}.;W*=${SY-1}.;vec3 n=cross(W,U);n/=max(length(n),1e-6);
 // ひだ：上は細かく寄り、下へ行くほどゆったり開く
 float u=aG.x,v=aG.y;const float h1=.004;float d=fold(u,v),dd=(fold(u+h1,v)-fold(u-h1,v))/(2.*h1),dw=(fold(u,v+h1)-fold(u,v-h1))/(2.*h1);
 // 床や腕の上では、くしゃりと寄ったしわ
 float r=uPl.w;d+=r*(sin(u*9.+v*13.+uPl.z)*.5+sin(u*21.-v*17.+uPl.z*2.)*.34+sin(v*37.+u*5.)*.16);dd+=r*(4.5*cos(u*9.+v*13.+uPl.z)+6.3*cos(u*21.-v*17.+uPl.z*2.)+1.1*cos(v*37.+u*5.));dw+=r*(6.5*cos(u*9.+v*13.+uPl.z)-5.1*cos(u*21.-v*17.+uPl.z*2.)+8.1*cos(v*37.+u*5.));
 P+=n*(d+r*.9);U+=n*dd;W+=n*dw;n=cross(W,U);vN=n/max(length(n),1e-6);vP=P;vU=aG;vec4 h=uVP*vec4(P,1.);vZ=h.z/h.w*.5+.5;if(uLy!=0.){vec4 h2=uVP*vec4(P+normalize(uEy-P)*uLy,1.);h.z=h2.z/h2.w*h.w;}gl_Position=h;}`;
const G_WEAVE=`
// 織り：縁の折り返し、金糸のほそい縁取り、小花の浮き織り
vec3 weave(vec2 u,vec2 sz,float fy){vec2 p=u*sz,e=min(p,sz-p);float w=max(fwidth(p.x),fwidth(p.y));float ed=min(e.x,e.y);float hem=1.-smoothstep(.030-w,.030+w,ed);float gd=(smoothstep(.036-w,.036+w,ed)-smoothstep(.043-w,.043+w,ed))*clamp(.007/w,0.,1.);
 vec2 c=vec2(p.x,fy)/.17;c.x+=.5*mod(floor(c.y),2.);vec2 f=fract(c)-.5;float a=atan(f.y,f.x),r=length(f);float fl=1.-smoothstep(0.,w*7.+.03,r-(.135+.055*cos(a*5.)));float dt=1.-smoothstep(0.,w*7.+.03,abs(r-.05)-.012);fl=max(fl*(1.-dt*.6),0.)*clamp(.06/w-.6,0.,1.);return vec3(hem,gd,fl);}
`;
const SKFS=`in vec3 vP,vN;in vec2 vU;in float vZ;out vec4 o;uniform vec3 uEye,uC,uOutL;uniform vec2 uSz;uniform float uOut,uAl,uHung,uGlow;uniform vec3 uSN;${G_COL}${G_NOISE}${G_SUN}${G_AMB}${G_ENV}${G_WEAVE}
void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),.02),nl=dot(N,uSunD);vec3 wv=weave(vU,uSz,mix(vU.y*uSz.y,8.-vP.y,uHung));
 float pa=1./sqrt(nv*nv+.20);float th=(.80+.20*pa)*(1.+.9*wv.x+.45*wv.z);vec3 ct=pow(uC,vec3(.55+.55*th));
 float od=uHung*smoothstep(-.35,.35,dot(N,uSN)),oe=uHung-od;vec3 Af=mix(amb(vP,N),uOutL*.8,oe*.8),Ab=mix(amb(vP,-N),uOutL,od);vec3 S=uSunC*statVis(vP,N)*mix(silkT(vP),vec3(1.),uHung);S*=herVis(vP,N);
 vec3 cr=mix(uC,sqrt(uC),.25);float f1=clamp(nl,0.,1.),b1=clamp(-nl,0.,1.);
 float mu=max(dot(-V,uSunD),0.);vec3 c=cr*(Af+S*f1)*.50+ct*(Ab*.62+S*(b1*.62+.10))*uGlow+ct*S*pow(mu,10.)*.55*step(nl,0.);
 vec3 h=normalize(V+uSunD);float sh=pow(1.-nv,2.2);c+=mix(cr,vec3(dot(cr,vec3(.33))),.35)*Af*sh*.38;vec3 T=normalize(cross(N,vec3(0.,1.,.02)));float th2=dot(normalize(cross(N,T)),h);c+=S*pow(max(1.-th2*th2,0.),22.)*f1*mix(cr,vec3(1.),.4)*.16;
 vec3 gold=vec3(.86,.62,.30);c=mix(c,gold*(env(reflect(-V,N),.5)*.7+Af*.35+S*.25),wv.y*.75);
 float al=1.-pow(1.-uAl,.6+.5*th);al=max(al,wv.y*.8);vec3 r=uOut>.5?sqrt(min(c,4.)*.25):develop(c);o=vec4(r*al,al);}`;
const SKTF=`in vec3 vP,vN;in vec2 vU;in float vZ;out vec4 o;uniform vec3 uC,uSunD;uniform vec2 uSz;uniform float uAl;${G_WEAVE}void main(){vec3 N=normalize(vN);vec3 w=weave(vU,uSz,vU.y*uSz.y);float ns=dot(N,uSunD);float p=(.72+.28/sqrt(ns*ns+.12))*(1.+.9*w.x+.6*w.z);o=vec4(pow(uC,vec3(p))*mix(1.,.94,uAl)*mix(vec3(1.),vec3(.7,.6,.45),w.y),vZ);}`;
const SKDF=`void main(){}`;
const _s=x=>Math.sin(x);
class Silks{
  constructor(W){this.W=W;const G=W.G,g=W.g;this.p=G.prog(SKVS,SKFS);this.pt=G.prog(SKVS,SKTF);this.pd=G.prog(SKVS,SKDF);const U=72,V=96,vb=new Float32Array((U+1)*(V+1)*2),ix=new Uint16Array(U*V*6);let k=0;for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){vb[k++]=i/U;vb[k++]=j/V;}k=0;for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i;ix.set([a,a+1,a+U+1,a+1,a+U+2,a+U+1],k);k+=6;}const n1=k,ax=new Uint16Array(n1+U*V*6/4);ax.set(ix);for(let j=0;j<V;j+=2)for(let i=0;i<U;i+=2){const a=j*(U+1)+i,r=2*(U+1);ax.set([a,a+2,a+r,a+2,a+r+2,a+r],k);k+=6;}this.n=n1;this.n2=k-n1;/* 後半は、映り込みと光の色の地図に使う粗い網 */this.v=g.createVertexArray();g.bindVertexArray(this.v);G.attr(0,G.buf(vb),2,g.FLOAT,false);G.buf(ax,g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);
    this.d=new Float32Array(SX*SY*SN*4);this.t=G.tex(SX,SY*SN,g.RGBA32F,g.RGBA,g.FLOAT,this.d,{near:1});this.time=0;this.wind=.6;this.gust=0;this.puff=new Float32Array(8);this.s=SILKC.map((c,i)=>({i,c:lch(...c),mode:'floor',slot:-1,z:0,hung:0,P:new Float32Array(SP*3),Q:new Float32Array(SP*3),pin:new Float32Array(SX*3),pinRow:-1,pinK:new Float32Array(SX),tc:through(lch(...c)),ph:i*1.7+.4,sleep:0,rum:1,calm:0,w:.62,l:1.45,go:null}));
    this.her=null;this.body=(P,q,l,Q)=>{const R=this.her;if(!R)return;const y=P[q+1];if(y>1.30)return;{const sx=Math.sin(R.yaw),sz=Math.cos(R.yaw),f=(P[q]-R.bx)*sx+(P[q+2]-R.bz)*sz;if(f<.06){const g=Math.min(.06-f,.05);P[q]+=sx*g;P[q+2]+=sz*g;Q[q]+=sx*g;Q[q+2]+=sz*g;}}const dx=P[q]-R.bx,dz=P[q+2]-R.bz,r=Math.hypot(dx,dz),t=clamp((1.012+R.v[PI_.py]-y)/.988,0,1),m=y>1.0?.155:.145+.42*(Math.pow(t,.56)*.93+.07*t)+.056+.016*l;if(r<m){const f=m/Math.max(r,.02);P[q]=R.bx+dx*f;P[q+2]=R.bz+dz*f;}};}
  // 開口 k での寸法。b: 下端
  size(k){const s=this.W.slot[k];return{s,b:k<4?s.y0+.045:.10,hw:y=>k<4?s.r*.995:lerp(.875,s.r*.97,sstep(4.55,5.35,y)),n:k<4?.12:.02};}
  archPin(k,o){const{s,n}=this.size(k),R=s.r*.985;for(let i=0;i<SX;i++){const x=-R+2*R*i/(SX-1),y=s.ys+Math.sqrt(Math.max(0,R*R-x*x))-.012;for(let c=0;c<3;c++)o[i*3+c]=s.c[c]+s.d[c]*x+s.n[c]*n+(c===1?y:0);}return o;}
  // すぐに掛かった状態にする（検査・撮影用）
  hang(i,k){const c=this.s[i],o=this.archPin(k,c.pin),{b,s,hw}=this.size(k);for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,y0=o[x*3+1],y=lerp(y0,b,j/(SY-1)),u=x/(SX-1)*2-1,w=Math.min(hw(y),s.r*.985),off=u*w-(-s.r*.985+2*s.r*.985*x/(SX-1));for(let a=0;a<3;a++)c.P[q+a]=c.Q[q+a]=(a===1?y:o[x*3+a]+s.d[a]*off);}c.mode='hung';c.slot=k;c.z=1;c.hung=1;c.pinRow=0;c.pinK.fill(1);c.sleep=0;c.rum=0;return c;}
  // 寄せてたぐった形（列ごとに山と谷）。床に落ちた絹の休みの形にもなる
  gather(i,p,a,h,o){const c=this.s[i],ca=Math.cos(a),sa=Math.sin(a),r=k=>{const x=_s(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,V=j/(SY-1),z=(x%2?1:-1),sp=clamp(.60+.34*_s(V*4.7+r(1)*3)+.20*Math.abs(V-.5),.36,1.02),u=(x/(SX-1)-.5)*c.w*sp,v=(V-.5)*c.l*.80,w=.17*_s(V*4.2+r(2)*6)+.05*_s(V*11+r(3)*6);o[q]=p[0]+ca*(u+w)+sa*v;o[q+1]=(p[1]||0)+h+(1.05-sp)*.075*(1+z*(.7+.3*_s(j*.7+x)));o[q+2]=p[2]-sa*(u+w)+ca*(v+.03*_s(x*1.3+r(4)*6));}return o;}
  lay(i,p,a,h=.03){const c=this.s[i];this.gather(i,p,a,h,c.P);c.Q.set(c.P);c.mode='floor';c.slot=-1;c.z=0;c.gth=1;c.hung=0;c.pinRow=-1;c.pinK.fill(0);c.sleep=0;c.rum=1;return c;}
  center(i){const c=this.s[i],o=[0,0,0];for(let k=0;k<SP;k++)for(let a=0;a<3;a++)o[a]+=c.P[k*3+a]/SP;return o;}
  collide(c,q,P,Q,fr){let x=P[q],y=P[q+1],z=P[q+2],hit=0;
    if(y<.012){y=.012;hit=1;}
    const B=SILK_BOX;for(const b of B){const dx=x-b[0],dz=z-b[1],ex=b[2]-Math.abs(dx),ez=b[3]-Math.abs(dz),ey=b[4]-y;if(ex>0&&ez>0&&ey>0){if(ey<Math.min(ex,ez)+.03)y=b[4];else if(ex<ez)x=b[0]+Math.sign(dx)*b[2];else z=b[1]+Math.sign(dz)*b[3];hit=1;}}
    {const dx=x-1.875,dz=z-1.25,r=Math.hypot(dx,dz);if(r<1.135&&y<.525){if(r>1.05||y<.34){const k=1.135/Math.max(r,.01);x=1.875+dx*k;z=1.25+dz*k;}else y=.525;hit=1;}}
    if(hit){const k=fr;Q[q]+=(x-Q[q])*k;Q[q+1]=y;Q[q+2]+=(z-Q[q+2])*k;}
    P[q]=x;P[q+1]=y;P[q+2]=z;}
  // つなぎの表。休みの長さは、畳んだ小さな布と、開口いっぱいに掛かった布の、二つの理想の形から作る
  links(){const I=[],K=[];const id=(x,j)=>j*SX+x;for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){if(x<SX-1){I.push(id(x,j),id(x+1,j));K.push(.8,.8);}if(j<SY-1){I.push(id(x,j),id(x,j+1));K.push(1,1);}if(x<SX-1&&j<SY-1){I.push(id(x,j),id(x+1,j+1),id(x+1,j),id(x,j+1));K.push(.22,.22,.22,.22);}if(j<SY-2){I.push(id(x,j),id(x,j+2));K.push(.12,.10);}if(x<SX-2){I.push(id(x,j),id(x+2,j));K.push(.14,.26);}}
    this.li=new Uint16Array(I);this.lk=new Float32Array(K);const n=this.li.length/2;const len=f=>{const o=new Float32Array(n);for(let i=0;i<n;i++){const a=I[i*2],b=I[i*2+1],p=f(a%SX,a/SX|0),q=f(b%SX,b/SX|0);o[i]=Math.hypot(p[0]-q[0],p[1]-q[1]);}return o;};this.l0=len((x,j)=>[x/(SX-1)*.62,j/(SY-1)*1.45]);{const t=new Float32Array(SP*3);this.lg=this.s.map((c,i)=>{this.gather(i,[0,0,0],0,.03,t);const o=new Float32Array(n);for(let k=0;k<n;k++){const a=I[k*2]*3,b=I[k*2+1]*3;o[k]=Math.hypot(t[a]-t[b],t[a+1]-t[b+1],t[a+2]-t[b+2]);}return o;});}this.l1=[0,4].map(k=>len((x,j)=>this.ideal(k,x,j)));}
  ideal(k,x,j){const{s,b,hw}=this.size(k),R=s.r*.985,u=x/(SX-1)*2-1,y0=s.ys+Math.sqrt(Math.max(0,R*R-u*u*R*R))-.012,y=lerp(y0,b,j/(SY-1));return[u*Math.min(hw(y),R),y];}
  step(c,dt,T){const P=c.P,Q=c.Q,k=c.slot,n=SP,hung=c.mode==='hung',Z=k>=0?this.size(k):null,s=Z&&Z.s;if(!this.li)this.links();
    const zk=(k>=0?c.z:0)+10*(c.gth||0);if(c.zL!==zk){c.zL=zk;c.len=c.len||new Float32Array(this.l0.length);const l1=this.l1[k>3?1:0],lg=this.lg[c.i],z=k>=0?c.z:0,h=c.gth||0;for(let i=0;i<c.len.length;i++)c.len[i]=lerp(lerp(this.l0[i],lg[i],h),l1[i],z);}
    const dmp=hung?.985:c.mode==='floor'?.90:c.mode==='fall'?.968:.972,gr=c.mode==='fall'?-1.35:hung?-7.5:c.mode==='fly'?-3.2:-7.,hint=c.hint||0,puff=k>=0?this.puff[k]:0;
    for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3;const px=P[q],py=P[q+1],pz=P[q+2];let ax=0,ay=gr,az=0;
      if(hung){const v=j/(SY-1),g=this.gustAt(k,T-v*.8)+puff*(1.2+.6*_s(T*5.+x*.5-v*5.)),t=_s(T*1.7+x*.55+v*4.+c.ph)*.5+_s(T*2.9-x*.8+v*7.+c.ph*2)*.3,f=(g*1.15+t*.5*this.wind)*v*v;ax+=s.n[0]*f+s.d[0]*t*.16*v;az+=s.n[2]*f+s.d[2]*t*.16*v;}
      else if(c.mode==='fall'){const a=1.9*_s(T*1.9+j*.33+c.ph)+1.1*_s(T*3.1+x*.7);ax+=a*.7+(c.go?clamp((c.go[0]-px)*.62,-2,2):0);az+=1.3*_s(T*1.5+j*.27+c.ph*2)+(c.go?clamp((c.go[1]-pz)*.62,-2,2):0);ay+=.9*_s(T*2.3+j*.5+x*.4);}
      else if(c.mode==='fly'){ax+=_s(T*3.+j*.4+c.ph)*1.6;az+=_s(T*2.6+j*.5+x)*1.6;ay+=1.6*_s(T*2.2+j*.3);if(s){ax+=s.n[0]*1.3;az+=s.n[2]*1.3;}}
      else if(c.mode==='carry'){ax+=_s(T*1.6+j*.5+c.ph)*.16;az+=_s(T*1.3+j*.4)*.16;}
      if(hint>0){const e=Math.max(0,1-Math.abs(j/(SY-1)-.12-.1*_s(T*.9))*4.5);ay+=hint*e*(9.5+3*_s(T*3.1+x*.8));ax+=hint*e*1.2*_s(T*2.3+x);az+=hint*e*1.2*_s(T*1.9);}
      let vx=(px-Q[q])*dmp,vy=(py-Q[q+1])*dmp,vz=(pz-Q[q+2])*dmp;const m=Math.hypot(vx,vy,vz),M=c.mode==='carry'?.05:c.mode==='fall'?.045:.12;if(m>M){const f=M/m;vx*=f;vy*=f;vz*=f;}Q[q]=px;Q[q+1]=py;Q[q+2]=pz;P[q]=px+vx+ax*dt*dt;P[q+1]=py+vy+ay*dt*dt;P[q+2]=pz+vz+az*dt*dt;}
    const pr=c.pinRow,w=this.w||(this.w=new Float32Array(SP));w.fill(1);if(pr>=0)for(let x=0;x<SX;x++)if(c.pinK[x]>=1)w[pr*SX+x]=0;
    const pin=()=>{if(pr<0)return;for(let x=0;x<SX;x++){const f=c.pinK[x];if(f<=0)continue;const q=(pr*SX+x)*3;for(let a=0;a<3;a++){P[q+a]+=(c.pin[x*3+a]-P[q+a])*f;if(f>=1)Q[q+a]=P[q+a];}}};
    pin();const li=this.li,lk=this.lk,L=c.len,N=L.length,h1=hung?1:0,IT=hung?5:4;for(let it=0;it<IT;it++){for(let i=0;i<N;i++){const ia=li[i*2],ib=li[i*2+1],wa=w[ia],wb=w[ib],W=wa+wb;if(W===0)continue;const a=ia*3,b=ib*3,dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,f=(l-L[i])/l*lk[i*2+h1]/W;P[a]+=dx*f*wa;P[a+1]+=dy*f*wa;P[a+2]+=dz*f*wa;P[b]-=dx*f*wb;P[b+1]-=dy*f*wb;P[b+2]-=dz*f*wb;}
      pin();
      if(hung){for(let j=1;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,rx=P[q]-s.c[0],rz=P[q+2]-s.c[2];const u=rx*s.d[0]+rz*s.d[2],m=Z.hw(P[q+1])+.03,off=rx*s.n[0]+rz*s.n[2];if(off<.34&&Math.abs(u)>m){const f=(Math.sign(u)*m-u)*.5;P[q]+=s.d[0]*f;P[q+2]+=s.d[2]*f;}if(P[q+1]<Z.b-.05)P[q+1]=Z.b-.05;if(off<-.22){P[q]+=s.n[0]*(-.22-off);P[q+2]+=s.n[2]*(-.22-off);}}}
      else{const fr=c.mode==='floor'?.86:.25;for(let q=0;q<SP*3;q+=3)this.collide(c,q,P,Q,fr);if((c.mode==='carry')&&this.body)for(let q=0;q<SP*3;q+=3)this.body(P,q,c.layer||0,Q);}}
    let m=0;for(let q=0;q<SP*3;q+=7)m=Math.max(m,Math.abs(P[q]-Q[q]));c.mv=m;}
  gustAt(k,t){return this.wind*(.55+.45*_s(t*.43+k*.7)+.40*_s(t*.97+k*1.9)+.22*_s(t*1.71+k*2.7))+this.gust*(.8+.4*_s(t*2.1+k));}
  // 腕に掛ける：前腕の上を横切る線へ、列の途中を留める
  take(c,layer){c.mode='carry';c.layer=layer;c.slot=-1;c.z=0;c.pinRow=6;c.pinK.fill(.02);c.t=0;c.hint=0;c.sleep=0;}
  // 放り上げる：上の縁が、弧を描いてアーチへ届く
  fly(c,k){c.mode='fly';c.slot=k;c.t=0;c.from=c.P.slice(0,SX*3);c.pinRow=0;c.pinK.fill(1);c.pin.set(c.from);c.to=this.archPin(k,new Float32Array(SX*3));c.lit=false;}
  // 風にほどけて落ちる。go: 落ちて行く床の場所
  drop(c,go){c.mode='fall';c.t=0;c.go=go;c.pinRow=0;c.pinK.fill(1);c.sleep=0;}
  arms(c){const R=this.her;if(!R)return;const a=R.P[R.arm.l.h],b=R.P[R.arm.r.h],e=R.P[R.arm.l.f],f=R.P[R.arm.r.f],k=.42,A=v3.mix(a,e,k),B=v3.mix(b,f,k),m=v3.mix(A,B,.5),yaw=R.yaw,fw=[Math.sin(yaw),0,Math.cos(yaw)],rt=[Math.cos(yaw),0,-Math.sin(yaw)],h=v3.dot(v3.sub(A,m),rt),l=c.layer,nL=this.s.reduce((a,q)=>a+(q.mode==='carry'?1:0),0),tx=(l-(nL-1)/2)*(nL>1?Math.min(.105,.27/(nL-1)):0);c.lx=c.lx===undefined?tx:c.lx+(tx-c.lx)*.06;for(let x=0;x<SX;x++){const u=c.lx+(x/(SX-1)-.5)*c.w*(nL>1?.66:.80),o=Math.max(0,Math.abs(u)-Math.max(h,.10)-.035),y=lerp(B[1],A[1],clamp(u/Math.max(2*h,.05)+.5,0,1))+.047+.020*l-o*1.1;for(let i=0;i<3;i++)c.pin[x*3+i]=i===1?y:m[i]+rt[i]*(u*(1-.10*o))+fw[i]*(.006*l+.012*_s(x*1.7+l*2));}}
  update(dt){this.time+=dt;const T=this.time;this.acc=Math.min((this.acc||0)+dt,.05);const h=1/60;
    for(let k=0;k<8;k++)this.puff[k]*=Math.exp(-dt*.9);
    for(const c of this.s){c.t=(c.t||0)+dt;{const g=c.mode==='floor'||c.mode==='fall'&&c.t>2?1:0,q=c.gth||0;if(Math.abs(g-q)>.004)c.gth=q+(g-q)*(1-Math.exp(-dt*2.5));else c.gth=g;}
      if(c.mode==='carry'){this.arms(c);const k=Math.min(1,.02+Math.pow(c.t/.75,2));c.pinK.fill(k);}
      else if(c.mode==='fly'){const n=this.W.slot[c.slot].n;for(let x=0;x<SX;x++){const t=clamp((c.t-.05-.32*x/(SX-1))/1.75,0,1),e=1-Math.pow(1-t,2.6),b=Math.sin(Math.PI*Math.min(1,e*1.02));for(let i=0;i<3;i++)c.pin[x*3+i]=lerp(c.from[x*3+i],c.to[x*3+i],e)+n[i]*b*.42+(i===1?b*.30:0);}c.z=sstep(.15,1.9,c.t);if(c.t>1.35&&!c.lit){c.lit=true;this.onLit&&this.onLit(c);}if(c.t>2.2){c.mode='hung';c.z=1;}}
      else if(c.mode==='fall'){for(let x=0;x<SX;x++)c.pinK[x]=c.t>.15+.13*x?0:1;c.z=1-sstep(.5,3.6,c.t);if(c.t>3.7){c.z=0;c.slot=-1;const p=this.center(c.i);if(p[1]<.22||c.t>14){c.mode='floor';c.pinRow=-1;c.go=null;this.onLand&&this.onLand(c);}}}}
    while(this.acc>=h-1e-5){this.acc-=h;for(const c of this.s){if(c.mode==='floor'){if(c.mv!==undefined&&c.mv<.0006&&!(c.hint>0))c.sleep+=h;else c.sleep=0;if(c.sleep>.7)continue;}this.step(c,h,T-this.acc);}}
    for(const c of this.s){const a=c.mode==='hung'||c.mode==='fly'?1:0;c.hung+=(a*c.z-c.hung)*(1-Math.exp(-dt*4));c.cy=(c.cy||0)+((c.mode==='carry'?1:0)-(c.cy||0))*(1-Math.exp(-dt*4));const r=c.mode==='floor'?1:c.mode==='carry'?.45:0;c.rum+=(r-c.rum)*(1-Math.exp(-dt*3));const o=c.i*SP*4;for(let k=0;k<SP;k++){this.d[o+k*4]=c.P[k*3];this.d[o+k*4+1]=c.P[k*3+1];this.d[o+k*4+2]=c.P[k*3+2];}}
    const g=this.W.g;g.bindTexture(g.TEXTURE_2D,this.t.t);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,0,0,SX,SY*SN,g.RGBA,g.FLOAT,this.d);}
  un(c){const z=c.z;return{uCl:this.t,uRow:c.i*SY,uC:c.c,uPl:[lerp(.010+.011*(c.cy||0),c.slot>3?.052:.060,z)*(1-.4*c.rum),lerp(2.2+1.5*(c.cy||0),c.slot>3?5.3:6.2,z),c.ph,.016*c.rum],uSz:[lerp(c.w,1.9,z),lerp(c.l,6.1,z)],uAl:lerp(.90,.66,z),uHung:c.hung,uSN:c.slot>=0?this.W.slot[c.slot].n:[0,1,0]};}
  go(P,c,VP,...u){this.W.G.use(P,this.un(c),{uVP:VP},...u);const g=this.W.g;g.bindVertexArray(this.v);if(this.lo)g.drawElements(g.TRIANGLES,this.n2,g.UNSIGNED_SHORT,this.n*2);else g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0);}
  tint(W,M,m){this.lo=1;W.G.use(this.pt,W.common());for(const c of this.s)if(!c.hide&&(c.z<.25)==!!m)this.go(this.pt,c,M,{uLy:0,uSunD:W.sunD,uC:c.g===undefined||c.g>=1?c.tc:v3.mul(c.tc,c.g)});this.lo=0;}
  // 床や腕の上の絹は畳まれて濃いので、物として描く。掛かった絹は奥から順に重ねる
  solid(W,VP,e,out){const L=this.s.filter(c=>!c.hide&&c.z<.25).sort((a,b)=>(a.mode==='carry'?a.layer+1:0)-(b.mode==='carry'?b.layer+1:0));const g=W.g;W.G.use(this.p,W.common(),{uEye:e,uOut:out,uOutL:OUTL,uGlow:1});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);for(const c of L)this.go(this.p,c,VP,{uLy:c.mode==='carry'?.058+(c.layer?.070+.080*c.layer:0):0,uEy:e});g.disable(g.BLEND);}
  thin(W,VP,e,out){const g=W.g;W.G.use(this.p,W.common(),{uEye:e,uOut:out,uOutL:OUTL,uGlow:1});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);const L=this.s.filter(c=>!c.hide&&c.z>=.25).map(c=>{const p=this.center(c.i);return[v3.len(v3.sub(p,e)),c];}).sort((a,b)=>b[0]-a[0]);for(const[,c]of L)this.go(this.p,c,VP,{uLy:0,uEy:e});g.depthMask(true);g.disable(g.BLEND);}
  after(W,VP,cam){this.solid(W,VP,cam.e,0);this.thin(W,VP,cam.e,0);}
  mirror(W,VP,e){this.lo=1;this.solid(W,VP,e,1);this.thin(W,VP,e,1);this.lo=0;}
  envDraw(W,VP,e){this.thin(W,VP,e,1);}
}
const OUTL=[.98,.97,.96];
const SILK_BOX=[[4.30,0,.24,.80,.505],[.25,4.30,.80,.24,.505],[-5.0,0,.43,5.2,.505]]; // 腰掛けと窓台
// 絹 c を開口に掛けた時の、日と空の通り方
// 冷たい色の絹は、暖かい日差しの中でも染まって見えるように、通す光の色だけを補う（布そのものの色は変えない）
function through(c){const k=clamp((c[2]-c[0])*1.6,0,1)*.85,w=[1/1.17,1/.98,1/.77],q=c.map((x,i)=>Math.pow(x,1+.45*k)*Math.pow(w[i],k)),Y=v=>v[0]*.2126+v[1]*.7152+v[2]*.0722,f=Y(c)/Y(q)*(1-.20*k),m=Math.max(...q)*f;return q.map(x=>x*f/Math.max(1,m));}
function silkLight(W,c0){const c=through(c0);const Y=v=>v[0]*.2126+v[1]*.7152+v[2]*.0722,sat=(p,k)=>{const q=c.map(x=>Math.pow(x,p)),f=k*Math.pow(Y(c),1.1)/Y(q);return q.map(x=>x*f);};const E=W.sunE,sk=W.skyT,a=sat(1.9,1.02),e=sat(1.6,1);return{A:a,E:e.map((x,i)=>x*(E[i]*.15+OUTL[i]*.34)),K:e.map((x,i)=>x*sk[i]*.34)};}
