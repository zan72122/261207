// 氷: 二面屈折（表=法線 / 裏=背面バッファ）＋吸収＋内部のひび・気泡・白濁＋フレネル反射
import * as T from 'three';
import { mat } from './common.js';
import { O } from './color.js';
export const ICE = /* glsl */`
uniform sampler2D uRefr,uBack,uRefD;uniform mat4 uVP;uniform float uPass;uniform vec2 uRes;
const vec3 SNOWW=${O(.965, .016, 250)},ICEW=${O(.93, .034, 216)},DEEP=${O(.76, .082, 220)};
float gSp=0.; // 隣の画素との屈折方向のずれ（大きいほど背景をぼかして読み、粒荒れを防ぐ）
vec3 bgAt(vec3 q,vec3 d,float rough){vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,9.5);vec3 t=max((hi-q)/d,(lo-q)/d);float k=min(t.x,min(t.y,t.z));vec3 h=q+d*max(k,0.);vec3 e=envR(q,d,max(rough,min(gSp*.30,.40)));if(uPass<.5)return e;vec4 c=uVP*vec4(h,1.);if(c.w<.1)return e;vec2 u=c.xy/c.w*.5+.5;vec2 ed=smoothstep(vec2(-.02),vec2(.05),u)*smoothstep(vec2(-.02),vec2(.05),1.-u);float w=ed.x*ed.y;if(w<=0.)return e;float zb=texture(uRefD,clamp(u,0.,1.)).r;float lb=.1*60./(60.-zb*59.9);vec4 cq=uVP*vec4(q,1.);w*=max(smoothstep(cq.w-.25,cq.w+.1,lb),smoothstep(.60,.15,abs(lb-c.w)));/* 手前の物は読まない。ただし当たった先そのものなら読む */float px=gSp*max(k,0.)/c.w*uRes.y*.8;return mix(e,textureLod(uRefr,clamp(u,.002,.998),clamp(max(.6+rough*5.,log2(max(px,1.))-1.7),0.,6.5)).rgb,w);}
// 内部: ひび(薄い膜)・気泡・白濁を屈折光線に沿って数点で見る（奥行きの視差が出る）
vec3 inner(vec3 p,vec3 d,float th){float cr=0.,bu=0.,cl=0.;float j=hash1(gl_FragCoord.xy)*.18;for(int i=0;i<5;i++){float s=th*(float(i)+.3+j)/5.3;vec3 q=p+d*s;vec4 a=n3(q*1.15+.3),b=n3(q*vec3(3.1,2.1,3.1));float r=a.x-.5+(b.y-.5)*.05;cr+=smoothstep(.075,.0,r)*smoothstep(-.005,.004,r)*(.25+.75*smoothstep(.35,.75,b.z))*smoothstep(.54,.72,a.y)*exp(-s*1.2)*.42;bu+=smoothstep(.35,.95,n3(q*3.6).w)*smoothstep(.45,.7,a.y);cl+=smoothstep(.50,.80,a.y*.65+b.x*.35);}return vec3(cr*.5,bu*.4,cl/5.);}
struct IceI{vec3 p,n,v;float th;vec3 nb;float frost,melt,ao;vec3 E;float milk,dens,snowy;};
vec3 shadeIce(IceI s){
 vec3 w=(n3(s.p*1.45).xyz-.5)*mix(.16,.10,s.melt)+(n3(s.p*4.6+.4).xyz-.5)*mix(.10,.02,s.melt);vec3 N=normalize(s.n+w);if(dot(N,s.v)<.02)N=normalize(N+s.v*(.03-dot(N,s.v)));
 float rough=mix(mix(.10,.34,s.frost),.035,s.melt);float nv=sat(dot(N,s.v));float F=F_S(.018,nv);
 vec3 t=refract(-s.v,N,.763);float th=max(s.th,.01);vec3 q=s.p+t*th;vec3 nb=normalize(mix(normalize(-s.n+w*.8+t*.35),s.nb+w*.6,smoothstep(.015,.075,s.th)));
 float ci=max(dot(t,nb),0.),kk=1.-1.7161*(1.-ci*ci);float tir=smoothstep(.16,-.10,kk);vec3 t2=normalize(mix(1.31*t+(sqrt(max(kk,.02))-1.31*ci)*nb,reflect(t,-nb)*vec3(1.,.8,1.),tir));t2=normalize(mix(normalize(-s.v+(t+s.v)*.35),t2,smoothstep(.02,.16,s.th)));float path=th*(1.+.9*tir);{vec3 a=dFdx(t2),b=dFdy(t2);gSp=min(length(a)+length(b),2.);}
 vec3 bg=bgAt(q,t2,rough*.8);
 vec3 sl=sunLight(s.p,6.);vec3 amb=s.E;vec3 inn=inner(s.p,t,min(th,.7));
 vec3 ext=exp(-path*s.dens*vec3(2.1,.63,.42));
 float sc=1.-exp(-path*(.55+2.4*s.milk+3.2*inn.z*(.35+s.milk)));sc=max(sc,.14+.16*s.melt);sc=sat(sc+inn.x*.34+inn.y*.16);
 // 内部散乱光: 環境光＋朝日の透過（逆光側ほど内側から光る）
 float ph=.35+1.5*pow(sat(dot(-s.v,uSun)*.5+.5),2.);vec3 glow=(amb*1.18+sl*.42*ph)*mix(DEEP,ICEW,sat(.25+s.milk+inn.x+inn.y));
 vec3 c=mix(bg*ext,glow,sat(sc));{float rm=1.-smoothstep(.10,.62,sat(dot(s.n,s.v)));c*=mix(vec3(1.),vec3(.30,.60,.70),rm*rm*.85*s.melt);} // 明るい窓の前でも、縁は暗い広間を映して締まる
 // 表面の霜・彫り跡（乾いた稜線は白く散る）
 float fr=s.frost*(1.-s.melt);vec3 sN=normalize(N+(n3(s.p*9.).xyz-.5)*.20*s.snowy+(n3(s.p*23.).xyz-.5)*.18*s.snowy);{float g1=smoothstep(2.4,.6,length(fwidth(s.p))*620.);if(s.snowy*g1>.01){vec3 a=n3(s.p*88.).xyz-.5,b=n3(s.p*190.+.3).xyz-.5;sN=normalize(sN+(a*.55+b*.45)*s.snowy*g1);}}vec3 sE=mix(amb*1.05,irr(s.p,sN)*1.12+irr(s.p,-s.v)*.16,s.snowy);vec3 snow=mix(ICEW,SNOWW,s.snowy)*(aoTint(sE,mix(1.,s.ao,s.snowy))+sl*(max(dot(sN,uSun),0.)*.78+.16));c=mix(c,snow,sat(fr*.97));
 c*=mix(vec3(1.),SHADOWC*1.8,(1.-s.ao)*.65);
 float dryS=1.-.80*s.snowy*(1.-s.melt);F*=dryS;c=c*(1.-F)+envR(s.p,reflect(-s.v,N),rough)*F*mix(.5,1.,s.ao);
 c+=sl*dryS*(specB(N,s.v,uSun,max(rough,.09),.018)+specB(normalize(s.n+w*2.5),s.v,uSun,.05,.018)*.8);
 return c;}
`;
export const ICEVS = `in vec4 aL;in float aFrost;out vec3 vP,vN;out vec4 vL;out float vF;void main(){vP=position;vN=normal;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);vF=aFrost;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export function buildStaticIce(pk) {
  const mk = (th, milk, nbk, dens, crack, E) => mat({ vs: `in vec4 aL;${E ? 'in float aE;' : ''}out float vE;out vec3 vP,vN;out vec4 vL;void main(){vE=${E ? 'aE*2.-1.' : '0.'};vP=position;vN=normal;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fs: ICE + /* glsl */`in vec3 vP,vN;in float vE;in vec4 vL;float pbox(vec3 p,vec3 d,out vec3 nb){vec3 c=vec3(sign(p.x)*2.98,p.y,-4.75),q=p-c,h=vec3(.36,.9,.36),k=(sign(d)*h-q)/(d+sign(d)*1e-4);float t=min(k.x,min(k.y,k.z));nb=t==k.x?vec3(sign(d.x),0.,0.):t==k.z?vec3(0.,0.,sign(d.z)):vec3(0.,sign(d.y),0.);return max(t,.02);}
void main(){IceI s;s.p=vP;s.n=normalize(vN);s.v=normalize(cameraPosition-vP);s.nb=vec3(0.);s.th=${th};if(dot(s.nb,s.nb)<.1)s.nb=${nbk};s.dens=${dens};
 // 縦に垂れて凍った水の跡（原画の角柱）: 細い筋の凹凸と、にじんだ白濁
 vec3 q=vec3(vP.x*9.,vP.y*.55,vP.z*9.);float d0=n3(q).x,d1=n3(q+vec3(.06,0.,0.)).x,d2=n3(q+vec3(0.,0.,.06)).x;float side=1.-smoothstep(.5,.9,abs(s.n.y));s.n=normalize(s.n+vec3(d0-d1,0.,d0-d2)*.26*side);
 float st=smoothstep(.50,.85,d0)*smoothstep(.30,.75,n3(vP*vec3(1.1,.4,1.1)).y);float hz=n3(vP*.9).y;
 vec3 tr=refract(-s.v,normalize(vN),.763);float ck=0.,hal=0.,bb=0.;for(int i=0;i<4;i++){vec3 k=vP+tr*(.015+.075*float(i));float sg=sign(k.x);vec3 w=vec3(n3(k*.35).x,n3(k*.35).y,n3(k*.35).z)-.5;float f=dot(k-vec3(sg*2.98,1.55,-4.75),normalize(vec3(.62,.70*sg,.35)))+w.x*.34+(n3(k*2.6).y-.5)*.018;float f2=dot(k-vec3(sg*2.98,3.3,-4.75),normalize(vec3(-.55,.62,.45*sg)))+w.y*.30+(n3(k*3.1).x-.5)*.018;f=abs(f)<abs(f2)?f:f2;float gate=smoothstep(.36,.58,n3(k*.33+.6).y);float wd=1.-.18*float(i);ck+=smoothstep(.006,.001,abs(f))*gate*wd;hal+=smoothstep(.10,.0,f)*smoothstep(-.006,.002,f)*gate*wd*(.4+n3(k*4.).z);bb+=smoothstep(.55,.95,n3(k*2.3).w)*smoothstep(.45,.62,n3(k*.7+.3).x)*wd;}
 float lay=smoothstep(.35,.70,n3(vec3(vP.x*.35,vP.y*.62,vP.z*.35)+.4).x);
 s.frost=sat(smoothstep(.40,.95,(1.-vL.a)*.9+hz*.4-.15)*.30+st*.10*side+${crack}*(ck*.55+hal*.16+bb*.16)+smoothstep(.25,.0,vP.y)*.55*(.4+hz));
 s.melt=.0;s.ao=mix(1.,vL.a,.7);s.E=vL.rgb;s.snowy=0.;s.milk=(${milk})*mix(.55,1.45,lay)+.10*st+.16*smoothstep(.25,.9,hz);
 ${E ? 'float eg=smoothstep(.10,.60,vE),cc=smoothstep(.06,.50,-vE);' : 'vec3 bq=abs(vP-vec3(sign(vP.x)*2.98,0.,-4.75));float eg=smoothstep(.318,.352,min(bq.x,bq.z)),cc=0.;'}eg*=.35+.65*smoothstep(.30,.65,n3(vP*vec3(2.3,1.1,2.3)+.2).x); // 角: 削られて白く曇り、光を拾う。太さは場所でばらつく
 s.frost=sat(s.frost+eg*.46+.10);s.milk=mix(s.milk,s.milk*.6,cc);vec3 c=shadeIce(s);c*=1.+.24*eg-.14*cc;/* 氷の中で散った光が柱全体に回る: 暗い所を映す場所も石のように沈ませず、内側から青緑に光らせる */ {vec3 gl=(irrAvg(vP)*.55+vL.rgb*.75)*mix(${O(.80, .092, 206)},${O(.93, .040, 208)},sat(s.milk*1.6+eg*.5))*(.86+.28*lay)*mix(.80,1.,s.ao);float lk=lum(c)/max(lum(gl),1e-3);c=mix(c,gl,.24+.42*smoothstep(1.,.35,lk));
 /* 透け: うしろの壁が面のゆがみごしに見える */ if(uPass>.5){vec3 nv=mat3(viewMatrix)*s.n;vec2 u=clamp(gl_FragCoord.xy/uRes-nv.xy*vec2(.030,.022),.002,.998);vec3 bt=min(textureLod(uRefr,u,2.2).rgb,textureLod(uRefr,u,4.5).rgb*1.12+.01)*vec3(.72,1.,1.01)*(.96+.20*lay);c=mix(c,bt,.46*(1.-eg*.8)*sat(dot(s.n,s.v)*1.4));}
 /* 欠けた稜線の白いきらめき（粗い粒と途切れ）と、縦の削り筋に乗る細い光 */ float fa=smoothstep(.016,.004,length(fwidth(vP)));float gr=n3(vec3(vP.x*3.7,vP.y*2.3,vP.z*3.7)+.31).x*.62+n3(vP*vec3(13.,8.3,13.)).z*.26+n3(vP*41.).y*.12;float gg=eg*smoothstep(.44,.66,gr)*mix(.55,1.,fa)*(.7+.6*n3(vP*vec3(29.,17.,29.)).x);c+=(gl*.55+envR(vP,reflect(-s.v,s.n),.25)*.30)*gg;
 float sk=smoothstep(.60,.80,n3(vec3(vP.x*17.,vP.y*.9,vP.z*17.)).y)*side*smoothstep(.35,.6,n3(vP*1.7).z);c+=envR(vP,reflect(-s.v,normalize(s.n+vec3(d1-d0,.05,d2-d0)*2.)),.18)*.085*sk;}oC=vec4(c,1.);}` });
  const g = new T.Group(); const a = new T.Mesh(pk.geo('arcade', { l: 'aL', e: 'aE' }), mk('.16', '.08', 'normalize(-s.n+s.v*-.6+vec3(0.,.1,0.))', '.46', '.35', 1)), b = new T.Mesh(pk.geo('pillars', { l: 'aL' }), mk('pbox(vP,refract(-s.v,s.n,.763),s.nb)', '.19', 'normalize(-s.n)', '.55', '1.'));
  a.frustumCulled = b.frustumCulled = false; g.add(a, b); return g;
}
export const backMat = () => mat({ side: T.BackSide, vs: `out vec3 vN;out float vD;void main(){vN=normal;vec4 m=viewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}`, fs: `in vec3 vN;in float vD;void main(){oC=vec4(normalize(vN),vD);}` });
