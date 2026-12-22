/* ============ 子猫モデル（SDFで造形） ============ */
const B={PEL:0,MID:1,CHE:2,NEC:3,HEA:4,JAW:5,EL:6,ER:7,T0:8,FU:14,FL:16,FP:18,HU:20,HL:22,HM:24,HP:26},NB=28;
const BJ={pel:[0,.50,-.30],mid:[0,.53,-.02],che:[0,.50,.26],nec:[0,.60,.38],hea:[0,.83,.53],
 fu:[.105,.44,.28],fl:[.115,.26,.20],fw:[.12,.09,.27],ft:[.12,.045,.34],
 hu:[.105,.46,-.30],hl:[.14,.28,-.17],hh:[.13,.14,-.38],ht:[.13,.045,-.27],t0:[0,.56,-.47]};
const TL=.112,TE=.62,TN=6; // しっぽ
const L1=len(sub(BJ.mid,BJ.pel)),L2=len(sub(BJ.che,BJ.mid)),LN=len(sub(BJ.hea,BJ.nec)),
 LFU=len(sub(BJ.fl,BJ.fu)),LFL=len(sub(BJ.fw,BJ.fl)),LHU=len(sub(BJ.hl,BJ.hu)),LHL=len(sub(BJ.hh,BJ.hl));
const mir=(p,s)=>[p[0]*s,p[1],p[2]];
const tailB=i=>add(BJ.t0,[0,sin(TE)*TL*i,-cos(TE)*TL*i]);
const EYE=[.113,.012,.168],ER_=.092,EARB=[.158,.165,-.02],EARD=norm([.30,1,.02]);
const H=(x,y,z)=>[x+BJ.hea[0],y+BJ.hea[1],z+BJ.hea[2]];
const prims=[];
const E=(b,c,r,k=.05,g=0)=>prims.push({b,c,r,k,g,t:0}),C=(b,a,q,ra,rb,k=.05,g=0)=>prims.push({b,a,q,ra,rb,k,g,t:1});
// 胴（毛の厚みぶん細めに）
E(B.PEL,[0,.49,-.32],[.150,.155,.175]);E(B.MID,[0,.485,-.05],[.150,.150,.22],.08);E(B.CHE,[0,.475,.23],[.142,.158,.19],.08);
C(B.NEC,[0,.53,.33],[0,.76,.48],.125,.13,.07);
// 頭
E(B.HEA,H(0,.02,-.01),[.262,.225,.222],.05);E(B.HEA,H(.12,-.075,.06),[.125,.115,.13],.06);E(B.HEA,H(-.12,-.075,.06),[.125,.115,.13],.06);
E(B.HEA,H(.042,-.088,.19),[.062,.050,.062],.03);E(B.HEA,H(-.042,-.088,.19),[.062,.050,.062],.03);E(B.HEA,H(0,-.045,.185),[.044,.045,.055],.035);
E(B.JAW,H(0,-.138,.155),[.058,.036,.062],.03);
for(const s of[1,-1]){const i=s>0?0:1,g=1+i,m=p=>mir(p,s);
 C(B.FU+i,m(BJ.fu),m(BJ.fl),.088,.062,.05,g);C(B.FL+i,m(BJ.fl),m(BJ.fw),.058,.047,.03,g);E(B.FP+i,m([.12,.052,.325]),[.060,.047,.072],.03,g);
 E(B.HU+i,m([.112,.41,-.27]),[.085,.13,.125],.05,g+2);C(B.HU+i,m([.12,.40,-.25]),m(BJ.hl),.095,.068,.05,g+2);C(B.HL+i,m(BJ.hl),m(BJ.hh),.062,.044,.03,g+2);C(B.HM+i,m(BJ.hh),m([.13,.06,-.30]),.043,.045,.03,g+2);E(B.HP+i,m([.13,.050,-.275]),[.058,.045,.073],.03,g+2)}
for(let i=0;i<TN;i++)C(B.T0+i,tailB(i),tailB(i+1),.052-.002*i,.050-.002*i,.03,5);
const eax=[1,-1].map(s=>frame(H(EARB[0]*s,EARB[1],EARB[2]),[s*.24,-.05,1],[EARD[0]*s,EARD[1],EARD[2]])),eaxI=eax.map(rinv);
function dPrim(p,o){if(o.t===0){const x=(p[0]-o.c[0]),y=(p[1]-o.c[1]),z=(p[2]-o.c[2]),r=o.r,k0=hypot(x/r[0],y/r[1],z/r[2]),k1=hypot(x/r[0]/r[0],y/r[1]/r[1],z/r[2]/r[2]);return k1<1e-6?-min(r[0],r[1],r[2]):k0*(k0-1)/k1}
 const b=sub(o.q,o.a),d=sub(p,o.a),h=clamp(dot(d,b)/dot(b,b),0,1);return hypot(d[0]-b[0]*h,d[1]-b[1]*h,d[2]-b[2]*h)-lerp(o.ra,o.rb,h)}
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
function dEar(p,i){const q=mp(eaxI[i],p);const t=clamp((q[1]+.04)/.25,0,1),w=.112*Math.pow(1-t,.72)+.004,th=.030*(1-t*.55);
 let d=(hypot(q[0]/w,(q[2]+q[0]*q[0]*2.2)/th)-1)*min(w,th)*.9;d=max(d,q[1]-.212,-.07-q[1]);
 const cx=q[0]/(w*.72),cz=(q[2]-.030)/.034;return max(d,-(hypot(cx,cz)-1)*.024)}
function sdf(p){const g=[9,9,9,9,9,9];for(const o of prims){const d=dPrim(p,o);g[o.g]=g[o.g]>8?d:smin(g[o.g],d,o.k)}
 let d=g[0];if(p[1]>.84)d=smin(d,min(dEar(p,0),dEar(p,1)),.022);
 for(let i=1;i<6;i++)d=smin(d,g[i],i<5?.05:.04);
 if(p[2]>.55&&p[1]>.7)for(const s of[1,-1]){const e=ER_+.004-hypot(p[0]-EYE[0]*s,p[1]-BJ.hea[1]-EYE[1],p[2]-BJ.hea[2]-EYE[2]);d=-smin(-d,-e,.018)}return d}
const nrmAt=(p,e=.004)=>norm([sdf([p[0]+e,p[1],p[2]])-sdf([p[0]-e,p[1],p[2]]),sdf([p[0],p[1]+e,p[2]])-sdf([p[0],p[1]-e,p[2]]),sdf([p[0],p[1],p[2]+e])-sdf([p[0],p[1],p[2]-e])]);
function buildCat(){const s=.0165,o=[-.40,-.03,-1.16],n=[49,79,126],[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>i+nx*(j+ny*k),b=4;
 for(let k=0;k<nz;k+=b)for(let j=0;j<ny;j+=b)for(let i=0;i<nx;i+=b){const d=sdf([o[0]+(i+1.5)*s,o[1]+(j+1.5)*s,o[2]+(k+1.5)*s]);if(abs(d)>s*b*1.5){for(let c=k;c<min(k+b,nz);c++)for(let e=j;e<min(j+b,ny);e++)for(let a=i;a<min(i+b,nx);a++)V[id(a,e,c)]=d;continue}
  for(let c=k;c<min(k+b,nz);c++)for(let e=j;e<min(j+b,ny);e++)for(let a=i;a<min(i+b,nx);a++)V[id(a,e,c)]=sdf([o[0]+a*s,o[1]+e*s,o[2]+c*s])}
 const vi=new Int32Array(nx*ny*nz).fill(-1),P=[],F=[];const ed=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[];let m=0;for(let c=0;c<8;c++){const d=V[id(i+(c&1),j+(c>>1&1),k+(c>>2))];v.push(d);if(d<0)m|=1<<c}if(m===0||m===255)continue;
  let x=0,y=0,z=0,q=0;for(const[a,e]of ed){if((v[a]<0)===(v[e]<0))continue;const t=v[a]/(v[a]-v[e]);x+=lerp(a&1,e&1,t);y+=lerp(a>>1&1,e>>1&1,t);z+=lerp(a>>2,e>>2,t);q++}
  vi[id(i,j,k)]=P.length;P.push([o[0]+(i+x/q)*s,o[1]+(j+y/q)*s,o[2]+(k+z/q)*s])}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=V[id(i,j,k)]<0;
  const q=(A,B_,C_,D,f)=>{const v=[A,B_,C_,D].map(t=>vi[t]);if(v.some(t=>t<0))return;f?F.push(v[0],v[1],v[2],v[0],v[2],v[3]):F.push(v[0],v[2],v[1],v[0],v[3],v[2])};
  if(a!==(V[id(i+1,j,k)]<0))q(id(i,j-1,k-1),id(i,j,k-1),id(i,j,k),id(i,j-1,k),a);
  if(a!==(V[id(i,j+1,k)]<0))q(id(i-1,j,k-1),id(i-1,j,k),id(i,j,k),id(i,j,k-1),a);
  if(a!==(V[id(i,j,k+1)]<0))q(id(i-1,j-1,k),id(i,j-1,k),id(i,j,k),id(i-1,j,k),a)}
 const N=P.length,nr=P.map(p=>nrmAt(p));
 // 重み
 const par={};const lk=(a,b)=>{(par[a]=par[a]||new Set([a])).add(b);(par[b]=par[b]||new Set([b])).add(a)};
 lk(0,1);lk(1,2);lk(2,3);lk(3,4);lk(4,5);lk(4,6);lk(4,7);lk(0,8);for(let i=8;i<13;i++)lk(i,i+1);for(const i of[0,1]){lk(2,14+i);lk(14+i,16+i);lk(16+i,18+i);lk(0,20+i);lk(20+i,22+i);lk(22+i,24+i);lk(24+i,26+i);lk(1,20+i)}
 let W=P.map((p,vi_)=>{const d=new Array(NB).fill(9);for(const o of prims)d[o.b]=min(d[o.b],dPrim(p,o));if(p[1]>.84){d[6]=dEar(p,0)-.002;d[7]=dEar(p,1)-.002;const q=mp(eaxI[p[0]>0?0:1],p);if(q[1]<.02)d[6]=d[7]=9}
  let m=0;for(let i=1;i<NB;i++)if(d[i]<d[m])m=i;const w=new Float32Array(NB);let t=0;for(const i of par[m]){w[i]=exp(-(d[i]-d[m])/.028);t+=w[i]}for(let i=0;i<NB;i++)w[i]/=t;return w});
 const nb=Array.from({length:N},()=>new Set());for(let i=0;i<F.length;i+=3){const[a,b,c]=[F[i],F[i+1],F[i+2]];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
 for(let it=0;it<5;it++){W=W.map((w,i)=>{if(P[i][1]>.72&&P[i][2]>.42)return w;const o=new Float32Array(NB),l=nb[i].size;for(const q of nb[i])for(let c=0;c<NB;c++)o[c]+=W[q][c]/l*.6;for(let c=0;c<NB;c++)o[c]+=w[c]*.4;return o})}
 const pos=new Float32Array(N*3),nor=new Float32Array(N*3),cmb=new Float32Array(N*3),fur=new Float32Array(N*4),ex=new Float32Array(N*3),ji=new Uint8Array(N*4),jw=new Float32Array(N*4);
 const wob=(a,b)=>sin(a*17+b*9)*.5+sin(a*9-b*23+2)*.5;
 for(let i=0;i<N;i++){const p=P[i],n_=nr[i];pos.set(p,i*3);nor.set(n_,i*3);
  const od=[...W[i].keys()].sort((a,b)=>W[i][b]-W[i][a]).slice(0,4),t=od.reduce((q,c)=>q+W[i][c],0);od.forEach((c,q)=>{ji[i*4+q]=c;jw[i*4+q]=W[i][c]/t});
  const hb=od[0],x=abs(p[0]),y=p[1],z=p[2],hl=sub(p,BJ.hea),hx=abs(hl[0]);
  const isH=hb===4||hb===5,isE=hb===6||hb===7||(isH&&hl[1]>.19&&min(dEar(p,0),dEar(p,1))<.004),isT=hb>=8&&hb<14,isL=hb>=14,isP=hb>=26||hb===18||hb===19;
  let L=.062,st=0,wh=0,pk=0,dk=0,cb=[0,-.55,-1],tor=0;
  const eD=hypot(hx-EYE[0],hl[1]-EYE[1],hl[2]-EYE[2]);
  if(isE){const e=p[0]>0?0:1,q=mp(eaxI[e],p),nf=mdT(eax[e],n_);const inn=sst(.15,.5,nf[2])*sst(.0,.035,q[1]);pk=inn*.95;L=lerp(.026,.007,inn);if(q[1]<.03){L=lerp(.05,L,sst(-.02,.05,q[1]));pk*=sst(-.0,.03,q[1])}st=.35;cb=md(eax[e],[0,1,0])}
  else if(isH){const fr=sst(-.02,.2,hl[2]);L=lerp(.060,.017,fr);const ck=sst(.13,.22,hx)*sst(.05,-.10,hl[1]);L=lerp(L,.066,ck*sst(.2,.02,hl[2]));
   const mz=sst(.115,.06,hypot(hx*.75,hl[1]+.09,(hl[2]-.2)));L=lerp(L,.007,mz);wh=max(sst(.135,.085,hypot(hx*.8,(hl[1]+.10)*.95,(hl[2]-.2)*.8)),sst(-.10,-.16,hl[1]));
   wh=max(wh,sst(.026,.010,hx-max(0,.0-hl[1])*.25)*sst(.15,.0,hl[1])*sst(.05,.15,hl[2]));
   cb=norm(sub(hl,[0,-.05,.27]));
   st=sst(.02,.09,hl[1])*(.5+.5*cos(hl[0]*62))*sst(.17,.06,hx)*sst(-.2,-.05,hl[2]);st=max(st,sst(.13,.18,hx)*(.5+.5*sin(hl[1]*52-hl[2]*22+1))*sst(.12,.02,hl[1])*(1-wh));
   const rim=sst(ER_+.017,ER_+.004,eD);L*=sst(ER_+.006,ER_+.045,eD);dk=rim;wh=max(wh,sst(ER_+.034,ER_+.018,eD)*.55);
   const nd=hypot(hx*.9,hl[1]+.052,hl[2]-.232);L*=sst(.022,.05,nd)}
  else if(isT){const u=dot(sub(p,BJ.t0),[0,sin(TE),-cos(TE)])/(TL*TN);L=lerp(.07,.088,sst(0,.5,u))*lerp(1,.75,sst(.9,1.05,u));st=.5+.5*sin(u*30+1);wh=sst(.76,.86,u);cb=[0,sin(TE),-cos(TE)]}
  else if(isL){const f=sst(.05,.34,y);L=lerp(.017,.055,f);wh=sst(.150,.105,y+wob(p[0],z)*.012);st=(.5+.5*sin(y*62+z*8))*sst(.12,.2,y);cb=[0,-1,-.25];
   if(isP||y<.09){const u=sst(-.75,-.93,n_[1]);if(y<.03&&u>0){const cz=hb>=20?-.275:.325,dx=x-(hb>=20?.13:.12),dz=z-cz;const pad=max(sst(.03,.022,hypot(dx,(dz+.018)*1.2)),...[-.036,-.012,.012,.036].map(a=>sst(.0145,.010,hypot(dx-a,dz-.043+abs(a)*.4))));pk=pad*u;L*=1-pk*.95}}}
  else{const top=sst(.36,.56,y);st=(.5+.5*sin(z*40+wob(x*.8,y)*1.1+x*5))*sst(.36,.47,y);st=max(st,sst(.035,.018,x)*top*.9);wh=sst(.42,.35,y+wob(z*.7,x)*.025);
   L=lerp(.074,.060,top);const ch=sst(.20,.40,z);wh=max(wh,ch*sst(.62,.50,y)*sst(.13,.06,x));L=lerp(L,.090,ch*sst(.7,.5,y)*sst(.16,.05,x));cb=[0,-.55-ch*.6,-1+ch*.7];tor=sst(.28,.05,abs(z-.02))}
  if(z>.33&&y<.77&&y>.5&&!isL){wh=max(wh,sst(.14,.07,x)*sst(.36,.44,z));L=max(L,.072)}
  const c=norm(sub(cb,mul(n_,dot(cb,n_))));cmb.set(c,i*3);fur.set([L,st,wh,pk],i*4);ex.set([dk,tor,isT?1:0],i*3)}
 return vao([[pos,3,0],[nor,3,1],[cmb,3,2],[fur,4,3],[ex,3,4],[ji,4,5,1],[jw,4,6]],new Uint32Array(F))}
/* 毛のテクスチャ：R=毛の高さ G=毛ごとの色むら B=束 */
function hairTex(){const S=512,d=new Uint8Array(S*S*4),n=108,h=new Float32Array(S*S),g=new Float32Array(S*S);
 for(let pass=0;pass<2;pass++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const cx=(i+Math.random())*S/n,cy=(j+Math.random())*S/n,H_=pass?.55+.45*Math.random():.3+.3*Math.random(),r=2.6+Math.random()*1.3,t=Math.random();
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const X=floor(cx)+x,Y=floor(cy)+y,q=1-hypot(X+.5-cx,Y+.5-cy)/r;if(q<=0)continue;const k=((Y+S)%S)*S+(X+S)%S,v=H_*min(1,q*1.5);if(v>h[k]){h[k]=v;g[k]=t}}}
 const gr=16,cl=Array.from({length:gr*gr},Math.random);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const k=y*S+x,u=x/S*gr,v=y/S*gr,i=floor(u),j=floor(v),a=sst(0,1,u-i),b=sst(0,1,v-j),c=(X,Y)=>cl[(Y%gr)*gr+X%gr];
  const m=lerp(lerp(c(i,j),c(i+1,j),a),lerp(c(i,j+1),c(i+1,j+1),a),b);d.set([h[k]*255,g[k]*255,m*255,255],k*4)}
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,S,S,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t}
const CATV=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec4 aF;layout(location=4)in vec3 aX;layout(location=5)in uvec4 aJ;layout(location=6)in vec4 aW;
uniform vec4 uB[${NB*3}];uniform float uShells,uPuff,uBreath,uH;uniform vec3 uLag;uniform float uSquash;
vec3 sk(vec4 p){vec3 o=vec3(0);for(int i=0;i<4;i++){int j=int(aJ[i])*3;o+=aW[i]*vec3(dot(uB[j],p),dot(uB[j+1],p),dot(uB[j+2],p));}return o;}`;
const pCat=prog(CATV+`uniform mat4 uVP;out vec3 vW,vN,vC,vB,vBN;out vec4 vF;out vec3 vX;out float vH;
void main(){float h=uShells<1.5?0.:float(gl_InstanceID)/(uShells-1.);vec3 w=sk(vec4(aP+aN*uBreath*aX.y,1.)),n=normalize(sk(vec4(aN,0.))),c=normalize(sk(vec4(aC,0.)));
 float L=aF.x*(1.+uPuff*(.35+.9*aX.z));w+=n*L*h+(c*.75+uLag*2.2+vec3(0,-.22,0))*L*h*h;w.y=max(w.y,.003+h*.004);
 vW=w;vN=n;vC=c;vB=aP;vBN=aN;vF=aF;vX=aX;vH=h;gl_Position=uVP*vec4(w,1.);}`,
COMMON+`in vec3 vW,vN,vC,vB,vBN;in vec4 vF;in vec3 vX;in float vH;uniform sampler2D uHair;out vec4 o;
void main(){vec3 a=abs(vBN);vec2 q=a.x>a.y&&a.x>a.z?vB.zy:a.y>a.z?vB.xz:vB.xy;vec4 t=texture(uHair,q*1.75);
 float cl=t.b;float ht=t.r*mix(.72,1.12,cl);float al=vH<=0.?1.:smoothstep(vH-.02,vH+.10,ht+.03)*(1.-vH*.25);if(al<.06||(vH>0.&&vF.x<.003))discard;
 float j=t.g-.5;
 float st=smoothstep(.42,.70,vF.y+j*.34),wh=smoothstep(.36,.64,vF.z+j*.36);
 vec3 c=mix(vec3(.90,.52,.225),vec3(.60,.245,.075),st*.88);c=mix(c,vec3(.98,.915,.82),wh);c*=1.+j*.26;c=mix(c,vec3(1.,.55,.50),vF.w);
 c=mix(c,vec3(.10,.045,.035),vX.x*.92);
 float occ=mix(.42,1.,pow(vH,.7));if(vF.x<.02)occ=mix(1.,occ,vF.x/.02);occ=mix(occ,1.,.25*wh);
 vec3 N=normalize(vN+vC*.25*vH+(cl-.5)*.25),V=normalize(uEye-vW);float nl=dot(N,SUN),sh=shadow(vW,vN*1.6,.0035);
 float w=clamp((nl+.38)/1.38,0.,1.);w*=w;float ck=mix(.55,1.,cookie(vW));
 vec3 T=normalize(vC+vN*.5);float tv=dot(T,normalize(SUN+V));float sp=pow(max(0.,1.-tv*tv),24.)*max(0.,nl)*.16*vH;
 float fr=pow(1.-max(0.,dot(normalize(vN),V)),2.5);
 vec3 L=amb(N)*(.62+.38*smoothstep(0.,.55,vW.y))*1.12+SC*w*sh*ck;
 vec3 col=c*L*occ+SC*sp*sh+vec3(1.,.82,.66)*fr*vH*(.16+.30*sh)*mix(c,vec3(1),.4);
 o=vec4(tone(col),al);}`);
const pCatSh=prog(CATV+`uniform mat4 uLP;void main(){vec3 w=sk(vec4(aP,1.)),n=normalize(sk(vec4(aN,0.)));gl_Position=uLP*vec4(w+n*aF.x*.55,1.);}`,`void main(){}`);
/* 目 */
const pEye=prog(`layout(location=0)in vec3 aP;uniform mat4 uM,uVP;out vec3 vL,vW,vN;void main(){vL=normalize(aP);vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=normalize(mat3(uM)*aP);gl_Position=uVP*w;}`,
COMMON+`in vec3 vL,vW,vN;uniform vec3 uLook;uniform vec4 uLid;uniform float uPup,uSide;out vec4 o;
void main(){vec3 d=normalize(vL),N=normalize(vN),V=normalize(uEye-vW);float u=d.x*uSide,v=d.y; // u+ = 外側
 float cl=uLid.z*(.20-.75*u*u)-.10;float up=mix(cl,.80-.62*u*u+.16*u,uLid.x),lo=mix(cl,-.74+.66*u*u+.10*u,uLid.y);
 float sh=shadow(vW,N*2.,.004),lit=max(0.,dot(N,SUN));vec3 L=amb(N)*1.15+SC*lit*sh*.8;
 vec3 k=normalize(uLook),r=normalize(cross(vec3(0,1,0),k)),q=cross(k,r);vec2 e=vec2(dot(d,r),dot(d,q));float R=length(e);if(dot(d,k)<0.)R=2.;
 float ir=.70;float an=atan(e.y,e.x);vec3 iris=mix(vec3(.62,.80,.35),vec3(.10,.52,.62),smoothstep(.22,.58,R));iris*=.78+.35*vn(vec2(an*9.,R*4.))+.18*vn(vec2(an*24.,R*3.));iris*=1.+.7*smoothstep(.2,-.6,e.y);iris*=1.-.75*smoothstep(ir-.14,ir,R);
 vec2 pe=e/vec2(mix(.42,1.,smoothstep(.25,.5,uPup)),1.);float pr=length(pe);float pu=mix(.40,uPup,smoothstep(.25,.5,uPup));
 vec3 c=mix(vec3(.93,.90,.88),iris,1.-smoothstep(ir-.02,ir+.03,R));c=mix(c,vec3(.012,.010,.02),1.-smoothstep(pu-.035,pu+.02,pr));
 c*=L*1.05;c*=mix(.42,1.,smoothstep(.0,.42,up-v));
 vec3 Rf=reflect(-V,N);float s1=smoothstep(.955,.975,dot(Rf,normalize(vec3(-.42,.62,.75)))),s2=smoothstep(.988,.994,dot(Rf,normalize(vec3(.40,-.02,.92))));
 c+=vec3(1.,.97,.92)*s1*1.6+vec3(.8,.9,1.)*s2*.6+vec3(.5,.6,.8)*.10*pow(1.-max(0.,dot(N,V)),3.);
 float inn=min(up-v,v-lo);float ws=fwidth(v)*1.3;
 vec3 fc=mix(vec3(.93,.56,.26),vec3(.97,.84,.68),.35)*(.86+.28*vn(vec2(u*60.,v*22.)))*L;
 vec3 rim=vec3(.085,.035,.03)*L;
 vec3 lid=mix(rim,fc,smoothstep(.05,.11,-inn));c=mix(lid,mix(rim,c,smoothstep(.015,.045,inn)),smoothstep(-ws,ws,inn+.0));
 o=vec4(tone(c),1.);}`);
