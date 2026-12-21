// 氷: 二面屈折（表=法線 / 裏=背面バッファ）＋吸収＋内部のひび・気泡・白濁＋フレネル反射
import * as T from 'three';
import { mat } from './common.js';
import { O } from './color.js';
export const ICE = /* glsl */`
uniform sampler2D uRefr,uBack,uRefD;uniform mat4 uVP;uniform float uPass;uniform vec2 uRes;
const vec3 ICEW=${O(.93, .040, 205)},DEEP=${O(.74, .105, 205)};
vec3 bgAt(vec3 q,vec3 d,float rough){vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,9.5);vec3 t=max((hi-q)/d,(lo-q)/d);float k=min(t.x,min(t.y,t.z));vec3 h=q+d*max(k,0.);vec3 e=envR(q,d,rough);if(uPass<.5)return e;vec4 c=uVP*vec4(h,1.);if(c.w<.1)return e;vec2 u=c.xy/c.w*.5+.5;vec2 ed=smoothstep(vec2(-.02),vec2(.05),u)*smoothstep(vec2(-.02),vec2(.05),1.-u);float w=ed.x*ed.y;if(w<=0.)return e;float zb=texture(uRefD,clamp(u,0.,1.)).r;float lb=.1*60./(60.-zb*59.9);vec4 cq=uVP*vec4(q,1.);w*=smoothstep(cq.w-.25,cq.w+.1,lb);return mix(e,textureLod(uRefr,clamp(u,.002,.998),.6+rough*5.).rgb,w);}
// 内部: ひび(薄い膜)・気泡・白濁を屈折光線に沿って数点で見る（奥行きの視差が出る）
vec3 inner(vec3 p,vec3 d,float th){float cr=0.,bu=0.,cl=0.;float j=hash1(gl_FragCoord.xy)*.5;for(int i=0;i<5;i++){float s=th*(float(i)+.3+j)/5.3;vec3 q=p+d*s;vec4 a=n3(q*1.15+.3),b=n3(q*vec3(3.1,2.1,3.1));float r=abs(a.x-.5+(b.y-.5)*.12);cr+=smoothstep(.020,.0,r)*smoothstep(.42,.62,a.y)*exp(-s*1.2);bu+=smoothstep(.35,.95,n3(q*3.6).w)*smoothstep(.45,.7,a.y);cl+=smoothstep(.50,.80,a.y*.65+b.x*.35);}return vec3(cr*.5,bu*.4,cl/5.);}
struct IceI{vec3 p,n,v;float th;vec3 nb;float frost,melt,ao;vec3 E;float milk;};
vec3 shadeIce(IceI s){
 vec3 w=(n3(s.p*1.45).xyz-.5)*.16+(n3(s.p*4.6+.4).xyz-.5)*mix(.10,.02,s.melt);vec3 N=normalize(s.n+w);if(dot(N,s.v)<.02)N=normalize(N+s.v*(.03-dot(N,s.v)));
 float rough=mix(mix(.10,.34,s.frost),.035,s.melt);float nv=sat(dot(N,s.v));float F=F_S(.018,nv);
 vec3 t=refract(-s.v,N,.763);float th=max(s.th,.01);vec3 q=s.p+t*th;vec3 nb=normalize(s.nb+w*.6);
 vec3 t2=refract(t,-nb,1.31);float path=th;float tir=0.;if(dot(t2,t2)<.01){t2=normalize(reflect(t,-nb)*vec3(1.,.8,1.));path*=1.9;tir=1.;}
 vec3 bg=bgAt(q,t2,rough*.8);
 vec3 sl=sunLight(s.p,6.);vec3 amb=s.E;vec3 inn=inner(s.p,t,min(th,.7));
 vec3 ext=exp(-path*vec3(2.7,.62,.50));
 float sc=1.-exp(-path*(.55+2.4*s.milk+3.2*inn.z*(.35+s.milk)));sc=sat(sc+inn.x*.55+inn.y*.45);
 // 内部散乱光: 環境光＋朝日の透過（逆光側ほど内側から光る）
 float ph=.35+1.5*pow(sat(dot(-s.v,uSun)*.5+.5),2.);vec3 glow=(amb*1.18+sl*.42*ph)*mix(DEEP,ICEW,sat(.25+s.milk+inn.x+inn.y));
 vec3 c=mix(bg*ext,glow,sat(sc));
 // 表面の霜・彫り跡（乾いた稜線は白く散る）
 float fr=s.frost*(1.-s.melt);vec3 snow=ICEW*(amb*1.05+sl*(max(dot(N,uSun),0.)*.75+.18));c=mix(c,snow,sat(fr*.85));
 c*=mix(vec3(1.),SHADOWC*1.8,(1.-s.ao)*.65);
 c=c*(1.-F)+envR(s.p,reflect(-s.v,N),rough)*F*mix(.5,1.,s.ao);
 c+=sl*(specB(N,s.v,uSun,max(rough,.09),.018)+specB(normalize(s.n+w*2.5),s.v,uSun,.05,.018)*.8);
 return c;}
`;
export const ICEVS = `in vec4 aL;in float aFrost;out vec3 vP,vN;out vec4 vL;out float vF;void main(){vP=position;vN=normal;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);vF=aFrost;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export function buildStaticIce(pk) {
  const mk = (th, milk, nbk) => mat({ vs: `in vec4 aL;out vec3 vP,vN;out vec4 vL;void main(){vP=position;vN=normal;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fs: ICE + /* glsl */`in vec3 vP,vN;in vec4 vL;void main(){IceI s;s.p=vP;s.n=normalize(vN);s.v=normalize(cameraPosition-vP);s.th=${th};s.nb=${nbk};float hz=n3(vP*.9).y;s.frost=smoothstep(.35,.95,(1.-vL.a)*.9+hz*.45-.15)*.40;
 // 縦に垂れた水の跡（原画の角柱）
 float dr=n3(vec3(vP.x*2.3,vP.y*.16,vP.z*2.3)).x;s.frost=max(s.frost,smoothstep(.62,.80,dr)*.22);s.melt=0.;s.ao=vL.a;s.E=vL.rgb;s.milk=${milk};oC=vec4(shadeIce(s),1.);}` });
  const g = new T.Group(); const a = new T.Mesh(pk.geo('arcade', { l: 'aL' }), mk('.20', '.10', 'normalize(-s.n+s.v*-.6+vec3(0.,.1,0.))')), b = new T.Mesh(pk.geo('pillars', { l: 'aL' }), mk('.46+.2*n3(vP*.8).x', '.10', 'normalize(-s.n+(n3(vP*2.).xyz-.5)*.3)'));
  a.frustumCulled = b.frustumCulled = false; g.add(a, b); return g;
}
export const backMat = () => mat({ side: T.BackSide, vs: `out vec3 vN;out float vD;void main(){vN=normal;vec4 m=viewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}`, fs: `in vec3 vN;in float vD;void main(){oC=vec4(normalize(vN),vD);}` });
