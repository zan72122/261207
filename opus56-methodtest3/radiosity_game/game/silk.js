// 薄絹：粗い布の計算（Verlet）を、表示側で細かくなめらかに補い、ひだを重ねる
'use strict';
const SN=8,SX=9,SY=24,SP=SX*SY;
// 穏やかな八色（透ける色）。午後の庭の、花と果実と空の色
const SILKC=[[.735,.135,20],[.815,.110,56],[.880,.115,92],[.845,.100,136],[.835,.080,200],[.735,.110,252],[.745,.110,302],[.810,.105,352]];
const SKVS=`layout(location=0)in vec2 aG;uniform sampler2D uCl;uniform int uRow;uniform vec4 uPl;uniform mat4 uVP;uniform float uTime;out vec3 vP,vN;out vec2 vU;out float vZ;
vec3 gp(int i,int j){return texelFetch(uCl,ivec2(clamp(i,0,${SX-1}),uRow+clamp(j,0,${SY-1})),0).xyz;}
void wt(float t,out vec4 w,out vec4 d){float a=t*t,b=a*t;w=.5*vec4(-t+2.*a-b,2.-5.*a+3.*b,t+4.*a-3.*b,-a+b);d=.5*vec4(-1.+4.*t-3.*a,-10.*t+9.*a,1.+8.*t-9.*a,-2.*t+3.*a);}
void main(){vec2 g=aG*vec2(${SX-1}.,${SY-1}.);vec2 c=min(floor(g),vec2(${SX-2}.,${SY-2}.)),f=g-c;vec4 wu,du,wv,dv;wt(f.x,wu,du);wt(f.y,wv,dv);vec3 P=vec3(0.),U=P,W=P;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec3 q=gp(int(c.x)+i-1,int(c.y)+j-1);P+=q*wu[i]*wv[j];U+=q*du[i]*wv[j];W+=q*wu[i]*dv[j];}
 U*=${SX-1}.;W*=${SY-1}.;vec3 n=cross(W,U);n/=max(length(n),1e-6);
 // ひだ：上は細かく寄り、下へ行くほどゆったり開く
 float u=aG.x,v=aG.y,a=uPl.x*(.45+.75*smoothstep(0.,.35,v)),k=6.2831853*uPl.y;float q1=k*u+uPl.z+1.1*sin(v*2.3+uPl.z*3.),q2=k*2.27*u+uPl.z*5.+.7*sin(v*4.1+uPl.z);float e=smoothstep(0.,.05,u)*smoothstep(1.,.95,u);
 float d=a*(sin(q1)+.34*sin(q2)),dd=a*k*(cos(q1)+.77*cos(q2)),dw=a*(1.1*2.3*cos(v*2.3+uPl.z*3.)*cos(q1)+.34*.7*4.1*cos(v*4.1+uPl.z)*cos(q2));
 // 床や腕の上では、くしゃりと寄ったしわ
 float r=uPl.w;d+=r*(sin(u*9.+v*13.+uPl.z)*.5+sin(u*21.-v*17.+uPl.z*2.)*.3+sin(v*37.+u*5.)*.22);dd+=r*(4.5*cos(u*9.+v*13.+uPl.z)+6.3*cos(u*21.-v*17.+uPl.z*2.)+1.1*cos(v*37.+u*5.));dw+=r*(6.5*cos(u*9.+v*13.+uPl.z)-5.1*cos(u*21.-v*17.+uPl.z*2.)+8.1*cos(v*37.+u*5.));
 P+=n*(d+r*.9);U+=n*dd;W+=n*dw;n=cross(W,U);vN=n/max(length(n),1e-6);vP=P;vU=aG;vec4 h=uVP*vec4(P,1.);vZ=h.z/h.w*.5+.5;gl_Position=h;}`;
const G_WEAVE=`
// 織り：縁の折り返し、金糸のほそい縁取り、小花の浮き織り
vec3 weave(vec2 u,vec2 sz){vec2 p=u*sz,e=min(p,sz-p);float w=max(fwidth(p.x),fwidth(p.y));float ed=min(e.x,e.y);float hem=1.-smoothstep(.030-w,.030+w,ed);float gd=(smoothstep(.036-w,.036+w,ed)-smoothstep(.043-w,.043+w,ed))*clamp(.007/w,0.,1.);
 vec2 c=p/.17;c.x+=.5*mod(floor(c.y),2.);vec2 f=fract(c)-.5;float a=atan(f.y,f.x),r=length(f);float fl=1.-smoothstep(0.,w*7.+.03,r-(.135+.055*cos(a*5.)));float dt=1.-smoothstep(0.,w*7.+.03,abs(r-.05)-.012);fl=max(fl*(1.-dt*.6),0.)*clamp(.06/w-.6,0.,1.);return vec3(hem,gd,fl);}
`;
const SKFS=`in vec3 vP,vN;in vec2 vU;in float vZ;out vec4 o;uniform vec3 uEye,uC,uOutL;uniform vec2 uSz;uniform float uOut,uAl,uHung,uGlow;${G_COL}${G_NOISE}${G_SUN}${G_AMB}${G_ENV}${G_WEAVE}
void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),.02),nl=dot(N,uSunD);vec3 wv=weave(vU,uSz);
 float pa=1./max(nv,.22);float th=(.75+.25*pa)*(1.+.9*wv.x+.45*wv.z);vec3 ct=pow(uC,vec3(.55+.55*th));
 vec3 Af=amb(vP,N),Ab=mix(amb(vP,-N),uOutL,uHung*step(0.,dot(N,vec3(.7,0.,.7))));vec3 S=uSunC*statVis(vP,N)*mix(silkT(vP),vec3(1.),uHung);S*=herVis(vP,N);
 vec3 cr=mix(uC,sqrt(uC),.25);float f1=clamp(nl,0.,1.),b1=clamp(-nl,0.,1.);
 float mu=max(dot(-V,uSunD),0.);vec3 c=cr*(Af+S*f1)*.50+ct*(Ab*.62+S*(b1*.62+.10))*uGlow+ct*S*pow(mu,10.)*.55*step(nl,0.);
 vec3 h=normalize(V+uSunD);float sh=pow(1.-nv,2.2);c+=mix(cr,vec3(dot(cr,vec3(.33))),.35)*Af*sh*.38;vec3 T=normalize(cross(N,vec3(0.,1.,.02)));float th2=dot(normalize(cross(N,T)),h);c+=S*pow(max(1.-th2*th2,0.),22.)*f1*mix(cr,vec3(1.),.4)*.16;
 vec3 gold=vec3(.86,.62,.30);c=mix(c,gold*(env(reflect(-V,N),.5)*.7+Af*.35+S*.25),wv.y*.75);
 float al=1.-pow(1.-uAl,.6+.5*th);al=max(al,wv.y*.8);vec3 r=uOut>.5?sqrt(min(c,4.)*.25):develop(c);o=vec4(r*al,al);}`;
const SKTF=`in vec3 vP,vN;in vec2 vU;in float vZ;out vec4 o;uniform vec3 uC,uSunD;uniform vec2 uSz;uniform float uAl;${G_WEAVE}void main(){vec3 N=normalize(vN);vec3 w=weave(vU,uSz);float p=(.72+.28/max(abs(dot(N,uSunD)),.25))*(1.+.9*w.x+.6*w.z);o=vec4(pow(uC,vec3(p))*mix(1.,.94,uAl)*mix(vec3(1.),vec3(.7,.6,.45),w.y),vZ);}`;
const SKDF=`void main(){}`;
const _s=x=>Math.sin(x);
class Silks{
  constructor(W){this.W=W;const G=W.G,g=W.g;this.p=G.prog(SKVS,SKFS);this.pt=G.prog(SKVS,SKTF);this.pd=G.prog(SKVS,SKDF);const U=44,V=104,vb=new Float32Array((U+1)*(V+1)*2),ix=new Uint16Array(U*V*6);let k=0;for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){vb[k++]=i/U;vb[k++]=j/V;}k=0;for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i;ix.set([a,a+1,a+U+1,a+1,a+U+2,a+U+1],k);k+=6;}this.n=ix.length;this.v=g.createVertexArray();g.bindVertexArray(this.v);G.attr(0,G.buf(vb),2,g.FLOAT,false);G.buf(ix,g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);
    this.d=new Float32Array(SX*SY*SN*4);this.t=G.tex(SX,SY*SN,g.RGBA32F,g.RGBA,g.FLOAT,this.d,{near:1});this.time=0;this.wind=.6;this.gust=0;this.s=SILKC.map((c,i)=>({i,c:lch(...c),mode:'floor',slot:-1,z:0,hung:0,P:new Float32Array(SP*3),Q:new Float32Array(SP*3),pin:new Float32Array(SX*3),pinRow:-1,pinK:new Float32Array(SX),ph:i*1.7+.4,sleep:0,rum:1,calm:0,w:.62,l:1.45,go:null}));
    this.herR=null;this.her=null;}
  // 開口 k での寸法。b: 下端
  size(k){const s=this.W.slot[k];return{s,b:k<4?s.y0+.045:.10,hw:y=>k<4?s.r*.955:lerp(.755,s.r*.94,sstep(4.55,5.35,y)),n:k<4?.12:.02};}
  archPin(k,o){const{s,n}=this.size(k),R=s.r*.95;for(let i=0;i<SX;i++){const x=-R+2*R*i/(SX-1),y=s.ys+Math.sqrt(Math.max(0,R*R-x*x))-.012;for(let c=0;c<3;c++)o[i*3+c]=s.c[c]+s.d[c]*x+s.n[c]*n+(c===1?y:0);}return o;}
  // すぐに掛かった状態にする（検査・撮影用）
  hang(i,k){const c=this.s[i],o=this.archPin(k,c.pin),{b,s,hw}=this.size(k);for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,y0=o[x*3+1],y=lerp(y0,b,j/(SY-1)),u=x/(SX-1)*2-1,w=Math.min(hw(y),s.r*.95),off=u*w-(-s.r*.95+2*s.r*.95*x/(SX-1));for(let a=0;a<3;a++)c.P[q+a]=c.Q[q+a]=(a===1?y:o[x*3+a]+s.d[a]*off);}c.mode='hung';c.slot=k;c.z=1;c.hung=1;c.pinRow=0;c.pinK.fill(1);c.sleep=0;c.rum=0;return c;}
  lay(i,p,a,h=.05){const c=this.s[i],ca=Math.cos(a),sa=Math.sin(a);for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,u=(x/(SX-1)-.5)*c.w*.86,v=(j/(SY-1)-.5)*c.l*.86+.06*_s(x*.9+i);const w=.09*_s(j*.55+i*2);c.P[q]=p[0]+ca*(u+w)+sa*v;c.P[q+1]=(p[1]||0)+h+.03*_s(x*1.7+j*1.1+i);c.P[q+2]=p[2]-sa*(u+w)+ca*v;}c.Q.set(c.P);c.mode='floor';c.slot=-1;c.z=0;c.hung=0;c.pinRow=-1;c.pinK.fill(0);c.sleep=0;c.rum=1;return c;}
  center(i){const c=this.s[i],o=[0,0,0];for(let k=0;k<SP;k++)for(let a=0;a<3;a++)o[a]+=c.P[k*3+a]/SP;return o;}
  collide(c,q,P,Q,fr){let x=P[q],y=P[q+1],z=P[q+2],hit=0;
    if(y<.012){y=.012;hit=1;}
    const B=SILK_BOX;for(const b of B){const dx=x-b[0],dz=z-b[1],ex=b[2]-Math.abs(dx),ez=b[3]-Math.abs(dz),ey=b[4]-y;if(ex>0&&ez>0&&ey>0){if(ey<Math.min(ex,ez)+.03)y=b[4];else if(ex<ez)x=b[0]+Math.sign(dx)*b[2];else z=b[1]+Math.sign(dz)*b[3];hit=1;}}
    {const dx=x-1.875,dz=z-1.25,r=Math.hypot(dx,dz);if(r<1.135&&y<.525){if(r>1.05||y<.34){const k=1.135/Math.max(r,.01);x=1.875+dx*k;z=1.25+dz*k;}else y=.525;hit=1;}}
    if(hit){const k=fr;Q[q]+=(x-Q[q])*k;Q[q+1]=y;Q[q+2]+=(z-Q[q+2])*k;}
    P[q]=x;P[q+1]=y;P[q+2]=z;}
  step(c,dt,T){const P=c.P,Q=c.Q,k=c.slot,full=c.z,n=SP;const hung=c.mode==='hung';const Z=k>=0?this.size(k):null,s=Z&&Z.s;
    // 休みの長さ：小さく畳んだ姿 → 開口いっぱい
    const lv=new Float32Array(SX),lh=new Float32Array(SY);for(let x=0;x<SX;x++){let L=c.l;if(Z){const R=s.r*.95,u=-R+2*R*x/(SX-1);L=lerp(c.l,s.ys+Math.sqrt(Math.max(0,R*R-u*u))-Z.b,full);}lv[x]=L/(SY-1);}for(let j=0;j<SY;j++){let w=c.w;if(Z){const y=lerp(s.ys+s.r*.6,Z.b,j/(SY-1));w=lerp(c.w,2*Math.min(Z.hw(y),s.r*.95),full);}lh[j]=w/(SX-1);}
    const dmp=hung?.985:c.mode==='floor'?.90:c.mode==='fall'?.965:.972,gr=c.mode==='fall'?-1.5:hung?-7.5:-7.,wx=this.wx,wz=this.wz;
    for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3;const px=P[q],py=P[q+1],pz=P[q+2];let ax=0,ay=gr,az=0;
      if(hung){const v=j/(SY-1),g=this.gustAt(k,T-v*.8),t=_s(T*1.7+x*.55+v*4.+c.ph)*.5+_s(T*2.9-x*.8+v*7.+c.ph*2)*.3,f=(g*1.05+t*.45*this.wind)*v*v;ax+=s.n[0]*f+s.d[0]*t*.22*v;az+=s.n[2]*f+s.d[2]*t*.22*v;}
      else if(c.mode==='fall'){const a=1.9*_s(T*1.9+j*.33+c.ph)+1.1*_s(T*3.1+x*.7);ax+=a*.8+(c.go?(c.go[0]-px)*.55:0);az+=1.4*_s(T*1.5+j*.27+c.ph*2)+(c.go?(c.go[2]-pz)*.55:0);ay+=.9*_s(T*2.3+j*.5+x*.4);}
      else if(c.mode==='fly'){ax+=wx*1.2+_s(T*3.+j*.4+c.ph)*2.;az+=wz*1.2+_s(T*2.6+j*.5+x)*2.;ay+=3.2;}
      else if(c.mode==='carry'){ax+=_s(T*1.6+j*.5+c.ph)*.16;az+=_s(T*1.3+j*.4)*.16;}
      let vx=(px-Q[q])*dmp,vy=(py-Q[q+1])*dmp,vz=(pz-Q[q+2])*dmp;const m=Math.hypot(vx,vy,vz),M=c.mode==='carry'?.05:.12;if(m>M){const f=M/m;vx*=f;vy*=f;vz*=f;}Q[q]=px;Q[q+1]=py;Q[q+2]=pz;P[q]=px+vx+ax*dt*dt;P[q+1]=py+vy+ay*dt*dt;P[q+2]=pz+vz+az*dt*dt;}
    const pr=c.pinRow,pinned=(j,x)=>j===pr&&c.pinK[x]>0;
    const con=(a,b,L,k,wa,wb,only)=>{const dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],l=Math.hypot(dx,dy,dz)||1e-6;if(only&&l<L)return;const w=wa+wb;if(!w)return;const f=(l-L)/l*k/w;P[a]+=dx*f*wa;P[a+1]+=dy*f*wa;P[a+2]+=dz*f*wa;P[b]-=dx*f*wb;P[b+1]-=dy*f*wb;P[b+2]-=dz*f*wb;};
    const pin=()=>{if(pr<0)return;for(let x=0;x<SX;x++){const w=c.pinK[x];if(w<=0)continue;const q=(pr*SX+x)*3;for(let a=0;a<3;a++){P[q+a]+=(c.pin[x*3+a]-P[q+a])*w;if(w>=1)Q[q+a]=P[q+a];}}};
    pin();const IT=hung?5:4;for(let it=0;it<IT;it++){
      for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const a=(j*SX+x)*3,wa=pinned(j,x)?0:1;if(x<SX-1)con(a,a+3,lh[j],.8,wa,pinned(j,x+1)?0:1);if(j<SY-1)con(a,a+SX*3,lv[x],1,wa,pinned(j+1,x)?0:1);if(x<SX-1&&j<SY-1){const L=Math.hypot(lh[j],lv[x]);con(a,a+SX*3+3,L,.25,wa,1);con(a+3,a+SX*3,L,.25,1,1);}if(j<SY-2)con(a,a+SX*6,lv[x]*2,hung?.10:.12,wa,1);if(x<SX-2)con(a,a+6,lh[j]*2,hung?.3:.15,wa,1);}
      pin();
      if(hung){for(let j=1;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,rx=P[q]-s.c[0],rz=P[q+2]-s.c[2];let u=rx*s.d[0]+rz*s.d[2],m=Z.hw(P[q+1])+.02;const off=rx*s.n[0]+rz*s.n[2];if(off<.36&&off>-.6&&Math.abs(u)>m){const f=(Math.sign(u)*m-u);P[q]+=s.d[0]*f;P[q+2]+=s.d[2]*f;}if(P[q+1]<Z.b-.05)P[q+1]=Z.b-.05;if(off<-.30){P[q]+=s.n[0]*(-.30-off);P[q+2]+=s.n[2]*(-.30-off);}}}
      else{const fr=c.mode==='floor'?.55:.25;for(let q=0;q<SP*3;q+=3)this.collide(c,q,P,Q,fr);if((c.mode==='carry'||c.mode==='fly')&&this.body)for(let q=0;q<SP*3;q+=3)this.body(P,q);}}
    let m=0;for(let q=0;q<SP*3;q+=7)m=Math.max(m,Math.abs(P[q]-Q[q]));c.mv=m;}
  gustAt(k,t){return this.wind*(.55+.45*_s(t*.43+k*.7)+.40*_s(t*.97+k*1.9)+.22*_s(t*1.71+k*2.7))+this.gust*(.8+.4*_s(t*2.1+k));}
  update(dt){this.time+=dt;const T=this.time;this.wx=.5;this.wz=.6;this.acc=Math.min((this.acc||0)+dt,.05);const h=1/60;let up=false;while(this.acc>=h-1e-5){this.acc-=h;for(const c of this.s){if(c.mode==='floor'){if(c.mv!==undefined&&c.mv<.0006)c.sleep+=h;else c.sleep=0;if(c.sleep>.7)continue;}this.step(c,h,T-this.acc);up=true;}}
    for(const c of this.s){const a=c.mode==='hung'?1:0;c.hung+=(a-c.hung)*(1-Math.exp(-dt*3));const r=c.mode==='floor'?1:c.mode==='carry'?.55:0;c.rum+=(r-c.rum)*(1-Math.exp(-dt*3));const o=c.i*SP*4;for(let k=0;k<SP;k++){this.d[o+k*4]=c.P[k*3];this.d[o+k*4+1]=c.P[k*3+1];this.d[o+k*4+2]=c.P[k*3+2];}}
    const g=this.W.g;g.bindTexture(g.TEXTURE_2D,this.t.t);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,0,0,SX,SY*SN,g.RGBA,g.FLOAT,this.d);}
  un(c){const z=c.z;return{uCl:this.t,uRow:c.i*SY,uC:c.c,uPl:[lerp(.010,c.slot>3?.052:.060,z)*(1-.4*c.rum),lerp(2.2,c.slot>3?6.5:7.5,z),c.ph,.016*c.rum],uSz:[lerp(c.w,1.9,z),lerp(c.l,6.1,z)],uAl:lerp(.90,.66,z),uHung:c.hung};}
  go(P,c,VP,...u){this.W.G.use(P,this.un(c),{uVP:VP},...u);const g=this.W.g;g.bindVertexArray(this.v);g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0);}
  tint(W,M){W.G.use(this.pt,W.common());for(const c of this.s)if(!c.hide)this.go(this.pt,c,M,{uSunD:W.sunD});}
  // 床や腕の上の絹は畳まれて濃いので、物として描く。掛かった絹は奥から順に重ねる
  solid(W,VP,e,out){const g=W.g;W.G.use(this.p,W.common(),{uEye:e,uOut:out,uOutL:OUTL,uGlow:1});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);for(const c of this.s)if(!c.hide&&c.z<.25)this.go(this.p,c,VP);g.disable(g.BLEND);}
  thin(W,VP,e,out){const g=W.g;W.G.use(this.p,W.common(),{uEye:e,uOut:out,uOutL:OUTL,uGlow:1});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);const L=this.s.filter(c=>!c.hide&&c.z>=.25).map(c=>{const p=this.center(c.i);return[v3.len(v3.sub(p,e)),c];}).sort((a,b)=>b[0]-a[0]);for(const[,c]of L)this.go(this.p,c,VP);g.depthMask(true);g.disable(g.BLEND);}
  after(W,VP,cam){this.solid(W,VP,cam.e,0);this.thin(W,VP,cam.e,0);}
  mirror(W,VP,e){this.solid(W,VP,e,1);this.thin(W,VP,e,1);}
  envDraw(W,VP,e){this.thin(W,VP,e,1);}
}
const OUTL=[1.02,1.04,1.10];
const SILK_BOX=[[4.30,0,.24,.80,.505],[.25,4.30,.80,.24,.505],[-5.0,0,.43,5.2,.505]]; // 腰掛けと窓台
// 絹 c を開口に掛けた時の、日と空の通り方
function silkLight(W,c){const t=c.map(x=>Math.pow(x,1.15)*.93),E=W.sunE,sk=W.skyT;return{A:t,E:c.map((x,i)=>x*(E[i]*.56*.17+OUTL[i]*.24)),K:c.map((x,i)=>x*sk[i]*.30)};}
