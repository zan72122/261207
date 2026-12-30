// 氷: 先に小さく描いた背景（壁・窓・床）を、氷の中を曲がった光の行き先で読んで、向こうが透けてゆがんで見えるようにする。
// 厚い氷ほど、窓から入った光が中で散って内側にたまる（暗い壁の前でも黒ずまない）。中には白い濁り・気泡・ななめに走る割れ目の面があり、見る向きで奥行きがずれて見える
import { O } from './color.js';
export const ICE = /* glsl */`
#ifndef WOB
#define WOB 1.
#define BLUR .22
#define MILK .18
#endif
uniform float uGlow,uBgOn;uniform sampler2D uBg;uniform mat4 uVP;
/* 氷を抜けた光が向かう先: 部屋の箱に当たる点を画面へ写し、背景の絵を読む。画面の外だけ、焼き込みの映り込みで補う */
vec3 thru(vec3 p,vec3 d,float rough){float a=0.;vec3 c=vec3(0.);if(uBgOn>.5){vec3 lo=vec3(-5.2,.0,-7.0),hi=vec3(5.9,6.2,8.0),t=max((hi-p)/d,(lo-p)/d);float k=clamp(min(t.x,min(t.y,t.z)),.05,9.);vec4 h=uVP*vec4(p+d*k,1.);vec2 u=h.xy/max(h.w,.05)*.5+.5,m=min(u,1.-u);a=smoothstep(.0,.09,min(m.x,m.y))*step(.05,h.w);vec4 s=textureLod(uBg,clamp(u,.002,.998),rough*5.5);c=s.rgb/max(1.-max(s.r,max(s.g,s.b)),.03);}return a>.995?c:mix(envR(p,d,rough),c,a);}
vec3 iceShade(vec3 p,vec3 q,vec3 n,vec3 gn,vec3 v,vec3 E,float ao,float th,float fr,float cv,float glow){
 float nv=sat(abs(dot(n,v))),F=F_S(.045,nv),eg=pow(1.-nv,1.6);vec3 r=reflect(-v,n),t=refract(-v,n,.77),tg=refract(-v,gn,.77);
 /* 割れ目: ななめの平らな面に、曲がった光がどこで当たるかを式で求める。面の上の模様を読むので、動くと奥行きどおりにずれる */
 const vec3 K=vec3(.46,.62,.635);float kd=dot(tg,K),ka=dot(q,K)*2.3+.37,ks=((kd>0.?ceil(ka):floor(ka))-ka)/(abs(kd)<.05?.05*2.3*(kd<0.?-1.:1.):kd*2.3),dz=min(ks,th*.9);
 vec4 c1=n3((q+t*th*.55)*1.35),c2=n3((q+tg*dz)*vec3(1.55,.80,1.55));
 float veil=smoothstep(.42,.95,c1.x*.78+c2.x*.26),crk=smoothstep(.46,.74,c2.x)*smoothstep(th*1.1,th*.3,ks)*(.45+.55*c2.z+.9*smoothstep(.05,.0,ks)),bub=smoothstep(.74,.92,c1.w)*(.35+.65*veil);
 /* 丸い形ほど、出る時にもう一度曲がって、まわりの窓や壁をレンズのように拾う */vec3 d=normalize(mix(-v,t,.60+.62*WOB+1.2*sq(1.-nv))+(c2.xyz-.5)*(.05+.08*th)*WOB);
 /* 厚みと奥まりが深いほど青緑が深い。春は、草と花の色が混じって浅く明るい */
 float dp=th*.90+.14+.38*(1.-ao);vec3 A=mix(vec3(1.85,.47,.30),vec3(1.00,.34,.14),uWarm*.9),ab=exp(-(dp+.42*eg)*A);
 vec3 bk=thru(p+t*th*.8,d,sat(BLUR+.50*fr+.25*veil))*mix(.8,1.,ao);
 /* 窓の側から入って中で散った光。日の当たる側ほど明るく、形の丸みが読める */
 float wm=winMask(p),wr=.5+.5*dot(n,uSun);vec3 sl=uSunCol*wm,L=(E*.60+envR(p,normalize(mix(t*.55,n*1.3,fr)+vec3(.60,.22,-.40)*(1.-.5*fr)),.80)*.40)*(.44+.88*wr)*mix(${O(.80, .075, 232)},vec3(1.),ao);L/=1.+.26*lum(L);
 vec3 in_=L*exp(-dp*.72*A)*mix(${O(.970, .024, 205, 1.12)},${O(.975, .022, 205, 1.42)},uWarm);
 vec3 c=mix(bk*ab*mix(${O(.950, .046, 207, 1.20)},${O(.96, .03, 205, 1.36)},uWarm),mix(in_,L*mix(${O(.94, .050, 212)},${O(.975, .022, 60, 1.34)},uWarm*.8),sat(veil*.55+fr*.6)),sat(MILK+.26*(1.-exp(-th*2.4))+.30*veil+.55*fr+.06*eg));
 c+=sl*(.035+.17*veil+.42*fr*sat(dot(n,uSun)*.7+.3))*mix(ab,vec3(1.),.5);                         /* 朝日が中で散る */
 c+=(crk*.29+bub*.24)*(1.-fr*.8)*(L*.8+sl*.12);
 c+=envR(p,r,mix(.03,.45,fr))*F*mix(1.45,.45,fr)*(.35+.65*ao);
 c+=uSunCol*wm*specB(n,v,uSun,mix(.13,.5,fr))*1.1;
 c+=${O(.96, .02, 205)}*max(cv,0.)*(.18+.5*lum(E))*(.4+.6*nv);                                     /* 稜線の光 */
 c+=L*eg*.22;                                                                                       /* ふちに集まる光 */
 c+=mix(${O(.84, .125, 15)},${O(.91, .13, 88)},smoothstep(.3,.7,c1.y))*uWarm*lum(L)*(.10+exp(-max(p.y,0.)*1.0))*(.26+.34*veil+.34*eg); /* 春: 花と草の照り返し */
 float gl=max(glow,uGlow*.35);c+=${O(.86, .115, 76)}*gl*(.30+.70*veil+.5*(1.-nv))*exp(-th*.4);
 return c;}
`;
