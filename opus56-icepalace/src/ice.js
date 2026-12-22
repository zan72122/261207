// 氷: 二面屈折（表=法線 / 裏=背面バッファ）＋吸収＋内部のひび・気泡・白濁＋フレネル反射
import * as T from 'three';
import { mat } from './common.js';
import { O } from './color.js';
export const ICE = /* glsl */`
uniform sampler2D uRefr,uBack,uRefD;uniform mat4 uVP;uniform float uPass;uniform vec2 uRes;
const vec3 SNOWW=${O(.965, .016, 250)},ICEW=${O(.93, .034, 216)},DEEP=${O(.815, .092, 207)};
float gSp=0.; // 隣の画素との屈折方向のずれ（大きいほど背景をぼかして読み、粒荒れを防ぐ）
vec3 bgAt(vec3 q,vec3 d,float rough){vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,9.5);vec3 t=max((hi-q)/d,(lo-q)/d);float k=min(t.x,min(t.y,t.z));vec3 h=q+d*max(k,0.);vec3 e=envR(q,d,max(rough,min(gSp*.30,.40)));if(uPass<.5)return e;vec4 c=uVP*vec4(h,1.);if(c.w<.1)return e;vec2 u=c.xy/c.w*.5+.5;vec2 ed=smoothstep(vec2(-.42),vec2(-.02),u)*smoothstep(vec2(-.42),vec2(-.02),1.-u);/* 画面の外へ出た光は、ふちの色をぼかしながら広い幅で環境の色へ移す（急に切り替えると氷に継ぎはぎの縁が出る） */vec2 ou=max(-u,u-1.);float of_=max(max(ou.x,ou.y),0.);float w=ed.x*ed.y;if(w<=0.)return e;vec4 cq=uVP*vec4(q,1.);float wz=0.;for(int i=0;i<4;i++){/* 奥行きの合否は一点で決めず、まわり4点の割合にする（灰色の斑点の縁が立たない） */vec2 uo=u+vec2(i<2?-.0075:.0075,(i==0||i==3)?-.011:.011);float zb=textureLod(uRefD,clamp(uo,0.,1.),0.).r,lb=.1*60./(60.-zb*59.9);wz+=max(smoothstep(cq.w-.45,cq.w+.2,lb),smoothstep(1.2,.25,abs(lb-c.w)));}w*=smoothstep(.0,.75,wz*.25);/* 手前の物は読まない。ただし当たった先そのものなら読む */float px=gSp*max(k,0.)/c.w*uRes.y*.8;return mix(e,textureLod(uRefr,clamp(u,.002,.998),clamp(max(.6+rough*5.+min(of_*18.,4.),log2(max(px,1.))-1.7),0.,6.5)).rgb,w);}
// 内部: ひび(薄い膜)・気泡・白濁を屈折光線に沿って数点で見る（奥行きの視差が出る）
vec3 inner(vec3 p,vec3 d,float th){float cr=0.,bu=0.,cl=0.;float j=hash1(gl_FragCoord.xy)*.18;for(int i=0;i<5;i++){float s=th*(float(i)+.3+j)/5.3;vec3 q=p+d*s;vec4 a=n3(q*1.15+.3),b=n3(q*vec3(3.1,2.1,3.1));float r=a.x-.5+(b.y-.5)*.05;cr+=smoothstep(.075,.0,r)*smoothstep(-.005,.004,r)*(.25+.75*smoothstep(.35,.75,b.z))*smoothstep(.54,.72,a.y)*exp(-s*1.2)*.42;bu+=smoothstep(.35,.95,n3(q*3.6).w)*smoothstep(.45,.7,a.y);cl+=smoothstep(.50,.80,a.y*.65+b.x*.35);}return vec3(cr*.5,bu*.4,cl/5.);}
struct IceI{vec3 p,n,v;float th;vec3 nb;float frost,melt,ao;vec3 E;float milk,dens,snowy;};
float gLit=0.,gRim=0.,gBl=0.; /* gBl: 氷の曇り（透けた像のぼけ）, gLit: 内側で散った光の強さの上乗せ, gRim: 丸まった稜線が光を集める白い線 */
float gRO=1.; /* 映り込みの見通し: 0=すぐ近くの氷にさえぎられる */
vec3 shadeIce(IceI s){
 vec3 w=(n3(s.p*1.45).xyz-.5)*mix(.16,.10,s.melt)+(n3(s.p*4.6+.4).xyz-.5)*mix(.10,.02,s.melt);vec3 N=normalize(s.n+w);if(dot(N,s.v)<.02)N=normalize(N+s.v*(.03-dot(N,s.v)));
 float rough=mix(mix(.10,.34,s.frost),.035,s.melt);float nv=sat(dot(N,s.v));float F=F_S(.018,nv);
 vec3 t=refract(-s.v,N,.763);float th=max(s.th,.01);vec3 q=s.p+t*th;vec3 nb=normalize(mix(normalize(-s.n+w*.8+t*.35),s.nb+w*.6,smoothstep(.015,.075,s.th)));
 float ci=max(dot(t,nb),0.),kk=1.-1.7161*(1.-ci*ci);float tir=smoothstep(.16,-.10,kk);vec3 t2=normalize(mix(1.31*t+(sqrt(max(kk,.02))-1.31*ci)*nb,reflect(t,-nb)*vec3(1.,.8,1.),tir));t2=normalize(mix(normalize(-s.v+(t+s.v)*.35),t2,smoothstep(.02,.16,s.th)));float path=th*(1.+.9*tir);{vec3 a=dFdx(t2),b=dFdy(t2);gSp=min(length(a)+length(b),2.);}
 vec3 bg=bgAt(q,t2,max(rough*.8,gBl));
 vec3 sl=sunLight(s.p,6.);vec3 amb=s.E;vec3 inn=inner(s.p,t,min(th,.7));
 vec3 ext=exp(-path*s.dens*vec3(2.1,.63,.42));
 float sc=1.-exp(-path*(.55+2.4*s.milk+3.2*inn.z*(.35+s.milk)));sc=max(sc,.12+.20*s.melt*sat(.25+s.milk*2.5));sc=sat(sc+inn.x*.34+inn.y*.16);
 // 内部散乱光: 環境光＋朝日の透過（逆光側ほど内側から光る）
 float ph=.35+1.5*pow(sat(dot(-s.v,uSun)*.5+.5),2.);vec3 glow=(amb*(1.18+gLit)+sl*.42*ph)*mix(DEEP,ICEW,sat(.25+s.milk+inn.x+inn.y));
 vec3 c=mix(bg*ext,glow,sat(sc));{float rm=1.-smoothstep(.10,.62,sat(dot(s.n,s.v)));c*=mix(vec3(1.),vec3(.30,.60,.70),rm*rm*.85*s.melt);} // 明るい窓の前でも、縁は暗い広間を映して締まる
 // 表面の霜・彫り跡（乾いた稜線は白く散る）
 float fr=s.frost*(1.-s.melt);vec3 sN=normalize(N+(n3(s.p*4.3).xyz-.5)*.07*s.snowy+(n3(s.p*23.).xyz-.5)*.08*s.snowy);{float fp=length(fwidth(s.p)),g1=smoothstep(.0052,.0016,fp),g2=smoothstep(.0020,.0007,fp);if(s.snowy*g1>.01){/* 升目に沿うと布目に見えるので、斜めに回した座標で読む */const mat3 RA=mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60),RB=mat3(.60,0.,.80,.64,.60,-.48,-.48,.80,.36);vec3 a=n3(RA*s.p*13.).xyz-.5,b=n3(RB*s.p*31.+.3).xyz-.5,e=n3(RA*s.p*71.+.6).xyz-.5;sN=normalize(sN+(a*.06*g1+b*.30*g1+e*.55*g2)*s.snowy);}}vec3 dE=irr(s.p,sN),aE=irrAvg(s.p);/* 大きな窓に囲まれて平らに飛ばないよう、向きによる明暗の比を強める */dE*=pow(clamp(lum(dE)/max(lum(aE),1e-3),.30,1.6),.72);vec3 sE=mix(amb*1.05,dE*.98+aE*.10,s.snowy);vec3 snow=mix(ICEW,SNOWW,s.snowy)*(aoTint(sE,mix(1.,s.ao,s.snowy))+sl*(max(dot(sN,uSun),0.)*.78+.16));c=mix(c,snow,sat(fr*.97));
 c*=mix(vec3(1.),SHADOWC*1.8,(1.-s.ao)*mix(.60,.36,s.melt));
 if(gRim>.001){vec3 rl=(envR(s.p,normalize(reflect(-s.v,N)+vec3(0.,.5,0.)),.30)*.55+amb*.75+sl*.35)*ICEW;c=mix(c,max(c*1.15,rl*1.25),sat(gRim));}
 float dryS=1.-.80*s.snowy*(1.-s.melt);F*=dryS;c=c*(1.-F)+mix(amb*ICEW*1.02,envR(s.p,reflect(-s.v,N),rough),gRO)*F*mix(.62,1.,s.ao);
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
 ${E ? 'float eg=smoothstep(.10,.60,vE),cc=smoothstep(.06,.50,-vE);' : 'vec3 bq=abs(vP-vec3(sign(vP.x)*2.98,0.,-4.75));float eg=smoothstep(.318,.352,min(bq.x,bq.z)),cc=0.;'}float er=smoothstep(.22,.62,vE)*mix(.42,1.,smoothstep(.30,.62,n3(vP*vec3(1.9,1.3,1.9)+.2).x*.86+n3(vP*5.3).y*.14));eg*=.55+.45*smoothstep(.30,.65,n3(vP*vec3(2.3,1.1,2.3)+.2).x);gRim=er*.62; // 角: 細くつながった稜線が光を集める。強さは場所でばらつく
 s.frost=sat(s.frost*.8+eg*.10+.05);gLit=.30;s.milk=mix(s.milk,s.milk*.6,cc);vec3 c=shadeIce(s);c*=1.+.24*eg-.14*cc;/* 氷の中で散った光が柱全体に回る: 暗い所を映す場所も石のように沈ませず、内側から青緑に光らせる */ {vec3 gl=(irrAvg(vP)*.55+vL.rgb*.75)*mix(${O(.80, .092, 206)},${O(.93, .040, 208)},sat(s.milk*1.6+eg*.5))*(.62+.70*lay)*mix(.70,1.,s.ao);float lk=lum(c)/max(lum(gl),1e-3);c=mix(c,gl,.14+.40*smoothstep(1.,.35,lk));
 /* 透け: うしろの壁が面のゆがみごしに見える */ if(uPass>.5){vec3 nv=mat3(viewMatrix)*s.n;vec2 u=clamp(gl_FragCoord.xy/uRes-nv.xy*vec2(.046,.034)-(vec2(d0-d1,n3(vP*3.1).x-.5))*vec2(.05,.012)*side,.002,.998);vec3 bt=min(textureLod(uRefr,u,2.2).rgb,textureLod(uRefr,u,4.5).rgb*1.12+.01)*vec3(.72,1.,1.01)*(.96+.20*lay);c=mix(c,bt,mix(.66,.36,smoothstep(.2,.8,lay))*(1.-eg*.6)*sat(dot(s.n,s.v)*1.4));}
 /* 欠けた稜線の白いきらめき（粗い粒と途切れ）と、縦の削り筋に乗る細い光 */ float fa=smoothstep(.016,.004,length(fwidth(vP)));float gr=n3(vec3(vP.x*3.7,vP.y*2.3,vP.z*3.7)+.31).x*.62+n3(vP*vec3(13.,8.3,13.)).z*.26+n3(vP*41.).y*.12;float gg=eg*smoothstep(.44,.66,gr)*mix(.55,1.,fa)*(.7+.6*n3(vP*vec3(29.,17.,29.)).x);c+=(gl*.55+envR(vP,reflect(-s.v,s.n),.25)*.30)*gg*.30+gl*ICEW*er*.34;
 float sk=smoothstep(.60,.80,n3(vec3(vP.x*17.,vP.y*.9,vP.z*17.)).y)*side*smoothstep(.35,.6,n3(vP*1.7).z);c+=envR(vP,reflect(-s.v,normalize(s.n+vec3(d1-d0,.05,d2-d0)*2.)),.18)*.085*sk;}oC=vec4(c,1.);}` });
  const g = new T.Group(); const a = new T.Mesh(pk.geo('arcade', { l: 'aL', e: 'aE' }), mk('.16', '.08', 'normalize(-s.n+s.v*-.6+vec3(0.,.1,0.))', '.46', '.35', 1));
  // 角柱: 積んだ氷の塊ひとつずつを箱として中まで光を追う（段ごとに違うひび・気泡の芯・継ぎ目の霜・裏の稜線）
  const pg = pk.geo('pillars', { l: 'aL' }), P = pg.attributes.position, K = P.count / 20, B = new Float32Array(P.count * 3); for (let k = 0; k < 20; k++) { let lo = 1e9, hi = -1e9; for (let i = k * K; i < (k + 1) * K; i++) { lo = Math.min(lo, P.getY(i)); hi = Math.max(hi, P.getY(i)); } for (let i = k * K; i < (k + 1) * K; i++) { B[i * 3] = (lo + hi) / 2; B[i * 3 + 1] = (hi - lo) / 2; B[i * 3 + 2] = k + 1; } } pg.setAttribute('aB', new T.BufferAttribute(B, 3));
  const b = new T.Mesh(pg, mat({ vs: `in vec4 aL;in vec3 aB;out vec3 vP,vN,vB;out vec4 vL;void main(){vP=position;vN=normal;vB=aB;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fs: ICE + /* glsl */`in vec3 vP,vN,vB;in vec4 vL;vec4 hB(float k){return fract(sin(vec4(k*12.9898,k*78.233,k*37.719,k*94.673)+k*.37)*43758.5453);}
void main(){vec3 V=normalize(cameraPosition-vP),Ng=normalize(vN);float id=floor(vB.z+.5);vec4 sd=hB(id);vec3 of=sd.xyz*.83;
 vec3 q=vec3(vP.x*6.,vP.y*.55,vP.z*6.)+of;float d0=n3(q).x,d1=n3(q+vec3(.06,0.,0.)).x,d2=n3(q+vec3(0.,0.,.06)).x;float side=1.-smoothstep(.5,.9,abs(Ng.y));
 vec3 wv=(n3(vP*1.3+of).xyz-.5);vec3 N=normalize(Ng+vec3(d0-d1,0.,d0-d2)*.085*side+wv*.085);if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
 vec3 c0=vec3(sign(vP.x)*2.98,vB.x,-4.75),h=vec3(.350,vB.y,.350);float milk=mix(.25,1.25,sd.x*sd.x);
 vec3 amb=irrAvg(vP)*.55+vL.rgb*.75;vec3 DP=mix(${O(.80, .088, 208)},${O(.86, .070, 204)},sd.y),LT=${O(.945, .030, 212)};
 vec3 o=vP-c0,d=refract(-V,N,.763);gSp=min(length(dFdx(d))+length(dFdy(d)),1.)*1.6;vec3 Tr=vec3(1.),C=vec3(0.);float ex=0.;float len0=0.;
 for(int g=0;g<3;g++){vec3 k=(sign(d)*h-o)/(d+sign(d)*1e-4);float t=clamp(min(k.x,min(k.y,k.z)),0.,1.6);
  /* 白い芯: 最後に凍った中心に集まる気泡の筋 */ float co=0.;for(int i=0;i<3;i++){vec3 p=o+d*t*(float(i)+.5+.22*(hash1(gl_FragCoord.xy+float(i)*7.3)-.5))/3.;vec2 ax=p.xz-(sd.zw-.5)*.20-(n3(vec3(.3,p.y*.8,.6)+of).xy-.5)*.16;float r=length(ax);float st=n3(vec3(p.x*9.3,p.y*.42,p.z*9.3)+of).x*.55+n3(vec3(p.x*21.,p.y*.9,p.z*21.)+of).y*.45;co+=smoothstep(.17,.01,r+(st-.5)*.10)*mix(.16,1.,smoothstep(.50,.78,st))*smoothstep(1.,.55,abs(p.y)/h.y);}/* 芯は雲のまだらではなく、細い気泡の糸が縦にそろった束 */co=co/3.*t*3.0*milk;
  /* ひび: 塊ごとに向きと場所の違う円盤状の割れ面。斜めに見るほど銀色に光る */ float ck=0.;for(int i=0;i<3;i++){vec4 e=hB(id*3.+float(i)*17.+3.),u=hB(id*5.+float(i)*29.+11.);if(e.w>.74)continue;vec3 pn=normalize(vec3(e.x-.5,(e.y-.5)*1.5,e.z-.5)+1e-3),pc=(u.xyz-.5)*h*vec3(1.3,1.5,1.3);float dn=dot(d,pn);float tt=dot(pc-o,pn)/(abs(dn)<1e-3?1e-3:dn);if(tt<.004||tt>t)continue;vec3 p=o+d*tt;vec3 w=n3(p*1.7+of+float(i)*.2).xyz-.5;tt+=(w.x*.05)/(dn+sign(dn)*.25);p=o+d*tt;vec3 l=p-pc;float R=.10+.20*u.w;float ang=n3(normalize(l+1e-4)*.31+of+float(i)*.4).x;float r=length(l)/R+(ang-.5)*.75+(n3(p*2.9+of).z-.5)*.35;float rip=.5+.5*sin(r*17.+w.y*14.);/* 放射状の筋（割れが走った跡） */ vec3 ln=normalize(l+1e-4);float ray=n3(ln*1.9+of+r*.07).y;float gz=1.-abs(dn);float g2=gz*gz;float m=smoothstep(1.,.80,r);float pt=smoothstep(.30,.68,n3(p*1.45+of.zxy).x);ck+=m*pt*((.07+.85*g2*g2)*(.35+.40*rip*smoothstep(.2,.9,r)+.75*smoothstep(.45,.75,ray))+smoothstep(.55,1.,r)*(.10+.34*g2)*smoothstep(.40,.70,ang*.5+ray*.5));}
  float sc=1.-exp(-co-t*(.13+.36*milk));vec3 gC=amb*mix(DP,LT,sat(co*1.1+.12));C+=Tr*gC*sc;Tr*=1.-sc;ck=sat(ck);C+=Tr*amb*LT*1.18*ck;Tr*=1.-ck*.8;Tr*=exp(-t*vec3(1.05,.30,.20)*.80);
  vec3 p=o+d*t;bool fy=t==k.y;vec3 nb=fy?vec3(0.,sign(d.y),0.):t==k.x?vec3(sign(d.x),0.,0.):vec3(0.,0.,sign(d.z));
  /* 裏の稜線: 面取りが光を拾う */ vec3 er=h-abs(p);float e1=fy?min(er.x,er.z):t==k.x?min(er.z,er.y):min(er.x,er.y);float aw=length(fwidth(vP))*1.5;float ed=smoothstep(.018+aw,.004,e1)*.55;C+=Tr*amb*LT*1.05*ed;Tr*=1.-ed*.8;
  if(fy){/* 塊と塊の継ぎ目: 水で凍らせた霜の層が裏から見える */ float s=smoothstep(.22,.72,n3(vec3(p.x*1.6,sd.w,p.z*1.6)+of).x*.65+n3(vec3(p.x*5.3,sd.z,p.z*5.3)+of).y*.35);s=mix(.34,.86,s);C+=Tr*amb*mix(DP*1.06,LT*1.05,s)*s;Tr*=1.-s*.86;o=vec3(p.x,-sign(d.y)*h.y,p.z);sd=hB(id+sign(d.y));continue;}
  /* 抜けるか全反射かを二択にせず、臨界角の手前から反射が強まるフレネルで両方を足す（二択だと灰色の斑点の縁が立つ） */float ci=dot(d,nb),kk=1.-1.7161*(1.-ci*ci),ct=sqrt(max(kk,1e-4)),rs=(1.31*ci-ct)/(1.31*ci+ct),rp=(ci-1.31*ct)/(ci+1.31*ct),Fi=max(sat(.5*(rs*rs+rp*rp)),smoothstep(.34,.02,kk));
  if(Fi<.985){vec3 dd=normalize(1.31*d+(ct-1.31*ci)*nb);vec3 bg=bgAt(p+c0+dd*.01,dd,.10);float fb=smoothstep(.30,.80,n3(vec3(p.x+p.z,p.y*.6,.2)*.55+of).z)*.22+.10;C+=Tr*(1.-Fi)*mix(bg*mix(vec3(1.),DP,.35),amb*LT*.92,fb);}Tr*=Fi;if(Fi<.03){Tr=vec3(0.);break;}d=reflect(d,-nb);o=p;}
 C+=Tr*amb*DP;
 /* 近くで見える粒の気泡: 面から4段の深さに散らばり、視差で奥行きが出る */ {vec3 fN=abs(Ng.x)>abs(Ng.z)?vec3(sign(Ng.x),0.,0.):vec3(0.,0.,sign(Ng.z));vec3 r=refract(-V,Ng,.763);float dn=max(-dot(r,fN),.2),fw=length(fwidth(vP));float lod=smoothstep(.0042,.0012,fw);if(lod>.01&&side>.5)for(int i=0;i<4;i++){vec3 p=vP-c0+r*((.022+.055*float(i))/dn);vec2 u=vec2(abs(fN.x)>.5?p.z:p.x,p.y)*vec2(36.,15.)+float(i)*vec2(7.31,3.77)+id*5.1;vec2 ce=floor(u),f=fract(u)-.5;vec4 e=hB(ce.x*1.7+ce.y*57.3+float(i)*131.);float cl=smoothstep(.50,.72,n3(p*.9+of+.5).z);if(e.w<cl*.75){f-=(e.xy-.5)*.5;vec2 rr=vec2(.05+.10*e.z*e.z,.05+.24*e.x*e.z);float g=length(f/rr);float m=smoothstep(1.15,.80,g);C=mix(C,amb*LT*(.70+.65*smoothstep(-.2,.9,f.y/rr.y)*smoothstep(.3,.95,g)),m*.55*lod*(1.-.17*float(i)));}}}
 /* 表面 */ vec3 bq=abs(vP-c0);float eA=.350-min(bq.x,bq.z),eB=vB.y-bq.y;float eg=smoothstep(.030,.004,eA+.010*n3(vP*2.3+of).y)*smoothstep(.30,.62,n3(vP*vec3(2.3,1.1,2.3)+of).x)*.75+smoothstep(.020,.003,eB+.012*n3(vP*vec3(1.7,.2,1.7)+of).x)*.55*side;
 float rime=smoothstep(.52,.86,n3(vP*vec3(.9,.5,.9)+of).y*.7+n3(vP*vec3(5.1,2.2,5.1)+of).x*.3)*.42+smoothstep(.22,.0,vP.y)*.55*(.4+n3(vP*2.1).y);float st=smoothstep(.55,.85,d0)*smoothstep(.40,.75,n3(vP*vec3(1.1,.4,1.1)+of).y)*.16*side;float gr=n3(vP*11.+of).z*.5+n3(vP*29.).y*.5;float fr=sat((eg+rime+st)*mix(.62,1.30,gr));
 vec3 sl=sunLight(vP,6.);vec3 fN=normalize(N+(n3(vP*17.).xyz-.5)*.5*fr);vec3 fc=${O(.955, .018, 235)}*(aoTint(irr(vP,fN)*.75+amb*.35,vL.a)+sl*(max(dot(fN,uSun),0.)*.7+.15));C=mix(C,fc,fr*.80);
 C*=mix(vec3(1.),SHADOWC*1.9,(1.-vL.a)*.40);float F=F_S(.018,sat(dot(N,V)))*(1.-fr*.6);C=C*(1.-F)+envR(vP,reflect(-V,N),.07+.3*fr)*F*mix(.5,1.,vL.a);C+=sl*(specB(N,V,uSun,.10,.018)+specB(normalize(Ng+wv*.4),V,uSun,.05,.018)*.8);
 float glt=smoothstep(.60,.78,n3(vec3(vP.x*3.7,vP.y*2.3,vP.z*3.7)+.31).x*.5+n3(vP*vec3(13.,8.3,13.)+of).z*.5)*eg;C+=envR(vP,reflect(-V,N),.25)*.30*glt;oC=vec4(C,1.);}` }));
  a.frustumCulled = b.frustumCulled = false; g.add(a, b); return g;
}
export const backMat = () => mat({ side: T.BackSide, vs: `out vec3 vN;out float vD;void main(){vN=normal;vec4 m=viewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}`, fs: `in vec3 vN;in float vD;void main(){oC=vec4(normalize(vN),vD);}` });
