// world.js — 町ぜんぶを描く1つの材質。頂点に焼いた灯り(3群まで)と空の見え方を、いまの点灯・雪の具合で足し合わせる
import * as THREE from 'three';
import { mat } from './glsl.js';
export const WV = /* glsl */`
in vec4 _a;in vec2 _b;in vec4 _w,_g,_d;in vec3 _n;
out vec3 vP,vN,vL,vD,vP0;out vec2 vUv;out vec4 vA;flat out ivec3 vK;flat out vec4 vS;flat out vec4 vO;out vec2 vF;
vec3 rotAt(vec3 p,vec3 c,vec3 ax,float a){vec3 q=p-c;return c+q*cos(a)+cross(ax,q)*sin(a)+ax*dot(ax,q)*(1.-cos(a));}
void main(){
 vec3 P=(modelMatrix*vec4(position,1.)).xyz;vec3 N=_n;int hi=int(_a.y+.5),kind=hi>>2,mt=int(_a.x+.5)+((hi&3)<<8),id=int(_b.x+.5);ivec2 ic=ivec2(id%OW,id/OW);vec4 st=texelFetch(tObj,ic,0),os=texelFetch(tObjS,ic,0);int ty=int(st.a*255.+.5);
 vP0=P;vK=ivec3(mt,kind,id);vS=st;vO=os;vUv=uv/256.;vF=vec2(0.);float h=sat((P.z-os.z)/max(os.w,.01)),sh=st.b*st.b;
 vec3 L=vec3(0.),D=_d.xyz/12.;float sp=_w.w;
 if(kind==2){vec4 s=texelFetch(tSlots,ivec2(int(_g.x+.5),0),0);float pk=.02*exp2(16.*sp/255.);L=_w.xyz/255.;L*=L*pk*s.a;vF.x=s.a;vF.y=_g.y;}
 else{vec3 w=_w.xyz*4./255.;w=60.*w*w*w;L=w.x*texelFetch(tSlots,ivec2(int(_g.x+.5),0),0).rgb+w.y*texelFetch(tSlots,ivec2(int(_g.y+.5),0),0).rgb+w.z*texelFetch(tSlots,ivec2(int(_g.z+.5),0),0).rgb;}
 if(kind==1){ // 屋根や枝に積もった雪: 払うと斜面をすべって落ち、崩れて消える
  float q=1.-st.r;if(q>.995){gl_Position=vec4(2.,2.,2.,1.);return;}
  if(uGrow>.5){vF.x=q;P-=normalize(N+vec3(0.,0.,.5))*.10*q;}
  else if(q>.001){float r=h31(floor(P*.9)+7.);float f=sat(q*1.75-r*.75);vec2 s=N.xy/32.;float l=length(s);s=l>.18?s/l:vec2(0.);P.xy+=s*(f*1.1+f*f*1.6);P.z-=f*f*(3.2+1.6*r)+f*.25;P.z+=sin(f*3.14)*.10;vF.x=f;}}
 if(ty==1){float k=pow(h,1.4);P.xy+=vec2(sin(uTime*11.+os.x),cos(uTime*9.+os.y))*sh*.055*os.w*k+vec2(sin(uTime*.9+os.x*.7+P.z*.6),cos(uTime*.8+os.y))*.010*os.w*k*k;}
 else if(ty==2){P.z+=abs(sin(uTime*7.5+os.x))*sh*.26;P.xy+=vec2(sin(uTime*7.5+os.x))*sh*.03*h;}
 else if(ty==3){float a=sin(uTime*8.+os.x)*sh*.24+(1.-st.r)*.12*(1.-uGrow)*sin(os.x*5.1+1.);vec3 ax=vec3(cos(os.y),sin(os.y),0.);P=rotAt(P,os.xyz,ax,a);N=rotAt(N,vec3(0.),ax,a);}
 else if(ty==4){float a=sin(uTime*.7+os.x*.3)*(.012+.05*sh)*min(1.,6./os.w);P=rotAt(P,vec3(os.xy,0.),vec3(cos(os.x),sin(os.x),0.),a);P.z+=sin(uTime*.9+os.x*.21+os.y*.17)*.055+sh*.1*sin(uTime*6.);}
 bool s1=abs(float(id)-uShipId.x)<.5,s2=abs(float(id)-uShipId.y)<.5;
 if(s1||s2){float open=s1?uShipQ.x:uShipQ.y;if(kind==4){float d=sp/255.*12.;P.z+=d*(1.-open)*.80;P.xy+=N.xy/32.*sin(sp/255.*3.14)*(.10+.22*sin(uTime*.8+P.x*.1))*open;}
  if(s1){P=(uShipM*vec4(P,1.)).xyz;N=mat3(uShipM)*N;}P.z+=sin(uTime*.55)*.10;}
 if(kind==5){float w=sin(uTime*3.1+dot(P,vec3(2.1,1.7,.6)))*.05;P.xy+=N.xy/32.*w;}
 if(kind!=2&&(ty==2||ty==3))vF.y=1.;
 vP=P;vN=N;vL=L;vD=D;float ao=_a.w/63.;vA=vec4(ao*ao,_b.y/31.,_a.z/255.,h);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
export const WF = /* glsl */`
in vec3 vP,vN,vL,vD,vP0;in vec2 vUv;in vec4 vA;flat in ivec3 vK;flat in vec4 vS;flat in vec4 vO;in vec2 vF;
uniform vec4 uSee;uniform vec2 uRes;
vec4 M(int i){return texelFetch(tMat,ivec2(i,vK.x),0);}
vec4 fbm(vec2 p){vec4 t=texture(tNoise,p/16.);return vec4(t.r*2.-1.,(t.gb-.5)*8.,t.a);} // 値, 勾配(1升あたり)
const vec3 SNOW=vec3(.800,.862,.915);
vec3 streetUV(vec2 u){float v=(u.y-uStreet.x)/(uStreet.y-uStreet.x)*4.;float c=clamp(floor(v),0.,3.);return vec3((c*512.+6.+(u.x+uStreet.z)/(2.*uStreet.z)*500.)/2048.,((v-c)*2240.+32.)/2304.,1.);}
void main(){
 if(uClip>.5&&vP.z<.02)discard;
 int kind=vK.y;if(uClip<.5&&kind!=7){float dv=distance(uCam,vP);if(dv<1.){float b=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),f=kind!=2&&vF.y>.5?smoothstep(.50,1.,dv):smoothstep(.12,.30,dv);if(b>=f)discard;}} // 目の前に来た人や物は透かす
 if(uSee.w>0.&&uClip<.5&&kind!=7){float dv=distance(uCam,vP);if(dv<uSee.w){vec2 q=(gl_FragCoord.xy/uRes-uSee.xy)*vec2(uRes.x/uRes.y,1.);q.x*=1.7;float k=length(q)/uSee.z;if(k<1.){float b=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(b>smoothstep(.62,1.,k)*.95+.05)discard;}}}vec3 V=normalize(uCam-vP);vec3 N0=normalize(vN);float dist=distance(uCam,vP);
 if(kind==2){ // 灯った窓・炎・電球
  vec3 c=vL;vec3 off=vec3(.020,.032,.062)+.10*sky(reflect(-V,N0))*.35;if(vF.y<.5){float g=.80+.28*fbm(vUv*2.7+vA.z*31.).x;c*=g;}
  c*=min(1.,26./max(max(c.r,c.g),max(c.b,1e-3)));c=mix(off,c,sat(vF.x*1.4));c=mix(c,SNOW*irr(N0)/PI*.8,vS.r*.55*step(.02,vS.r));oC=vec4(haze(c,vP),1.);return;}
 vec4 a=M(0),b=M(1),m2=M(2),m3=M(3),m4=M(4),m5=M(5),m6=M(6),m7=M(7);vec3 n0=N0;if((kind==4||kind==5)&&dot(n0,V)<0.)n0=-n0;
 vec3 dpx=dFdx(vP0),dpy=dFdy(vP0);vec2 uv=vUv;vec2 dux=dFdx(uv),duy=dFdy(uv);bool world=abs(vUv.x)+abs(vUv.y)<1e-5&&kind!=7;vec3 tu,tv;
 if(world){vec3 an=abs(N0);if(an.z>.62){uv=vP0.xy;tu=vec3(1.,0.,0.);tv=vec3(0.,1.,0.);}else if(an.x>an.y){uv=vP0.yz;tu=vec3(0.,1.,0.);tv=vec3(0.,0.,1.);}else{uv=vP0.xz;tu=vec3(1.,0.,0.);tv=vec3(0.,0.,1.);}}
 else{float det=dux.x*duy.y-dux.y*duy.x;float s=det<0.?-1.:1.;tu=s*(dpx*duy.y-dpy*dux.y);tv=s*(dpy*dux.x-dpx*duy.x);float l1=length(tu),l2=length(tv);tu=l1>1e-12?tu/l1:vec3(0.);tv=l2>1e-12?tv/l2:vec3(0.);}
 float fp=max(length(dpx),length(dpy))+1e-5;float rnd=vA.z;float sd=floor(rnd*255.+.5);
 if(m5.w>.5){uv=uv.yx;vec3 t=tu;tu=tv;tv=t;}
 // --- B3 の材質の模様: 流れのあるノイズ + 目地つきの升
 vec4 nz=fbm(uv*m6.xy+vec2(rnd*61.7,rnd*23.1));float lod=fp*max(m6.x,m6.y)*1.5;lod*=lod;float kn=1./(1.+lod*lod);float nx=nz.x;vec2 g=m6.w*kn*m6.xy*nz.yz;float mx=.5+m6.z*nx*(.35+.65*kn)+.55*(rnd-.5);float mask=0.;
 if(m4.x>0.){float cw=m4.x,ch=m4.y,mo=max(m4.w,1e-4);vec2 q=uv+m7.z*nx*kn*vec2(1.,.7);float row=floor(q.y/ch),fy=q.y-row*ch;float rr=h21(vec2(row,sd+3.));float uu=q.x+(m4.z*row+rr*m5.x*.6)*cw;float cl=floor(uu/cw),fx=uu-cl*cw;float cr=h21(vec2(cl+sd*7.,row));
  float ex=min(fx,cw-fx),ey=min(fy,ch-fy);bool ix=ex<ey;float e=min(ex,ey);float t=sat(e/mo),cov=t*t*(3.-2.*t),dc=6.*t*(1.-t)/mo;float fd=fp/max(mo*1.5,ch*.12);fd*=fd;fd=1./(1.+fd*fd);
  g.x+=(ix?m5.y*dc*(fx<cw*.5?1.:-1.):0.)*fd;g.y+=((ix?0.:m5.y*dc*(fy<ch*.5?1.:-1.))*(1.-m5.z)-m5.z*m5.y*3./ch)*fd;mask=(1.-cov)*fd+(1.-fd)*min(mo*(1./cw+1./ch),1.);mx+=m5.x*(cr-.5)*1.6;}
 vec3 R=mix(mix(a.rgb,b.rgb,sat(mx)),m2.rgb,mask);vec3 p=vP0;float w1=fbm(vec2(p.x+p.z*.37,p.y-p.z*.53)*.42).x,w2=fbm(vec2(p.x-p.z*.9,p.y+p.z*.7)*2.3+5.).x,w3=fbm(vec2(p.x*5.1+p.z,p.y*5.1)).x;R*=clamp(1.-m7.x*(.5+.8*w1)*(.6+.6*w2),.05,1.);
 float gl=length(g);g*=min(1.,1.2/max(gl,1e-6));vec3 n=normalize(n0-(g.x*tu+g.y*tv));
 float sn=m3.x,cover=vS.r;
 if(kind==7&&vK.z==GROUND1){vec3 s=streetUV(vec2(vUv.x,vP0.y));vec3 c=texture(tSC,s.xy).rgb;c*=c;vec3 q=texture(tSN,s.xy).rgb;R=c*(.94+.08*w2)*(.62+.76*q.b);vec2 d=(q.rg-.5)*2.;d=sign(d)*max(abs(d)-.004,0.);n=normalize(n0-vec3(d*1.1,0.)-vec3(g,0.)*.5);sn=smoothstep(.45,.62,c.g);}
 // --- 上を向いた面の雪まぶし、まだ払っていない物の霜
 float up=N0.z;float dust=m3.y*(vO.w>0.?1.-.55*sat(1.-cover)*step(0.,vS.g-.02):1.);float td=sat((up+.30*w3+.22*w2-(1.02-.75*dust))/.22);float ds=dust>0.?td*td*(3.-2.*td):0.;
 float fr=cover*sat((kind==0||kind==3||kind==4||kind==5||kind==6?.86:0.)+.24*up+.34*w3+.18*w2);sn=max(sn,max(ds,fr));if(kind!=7||sn>.5)R=mix(R,SNOW*(.93+.06*w2+.03*nx),kind==7&&vK.z==GROUND1?0.:sn);
 float rough=mix(a.w,.75,sn),f0=mix(b.w,.018,sn),metal=m2.w*(1.-sn);
 if(kind==1&&vF.x>0.){vec2 q=vP0.xy+vP0.z*.7;float d=.5+.36*fbm(q*3.3).x+.30*fbm(q*8.7+4.).x;if(uGrow>.5){if(d*.9+.05<vF.x)discard;}else if(d*.62+.06<vF.x)discard;}
 // --- 光: 空(遮蔽つき) + 焼いた灯り(向きつき)
 float ao=vA.x;vec3 Es=irr(n)*ao+irr(vec3(0.,0.,1.))*vA.y*.62;float dl=length(vD);vec3 ld=dl>.02?vD/dl:n0;float rt=max(dot(n,ld)+.02,0.)/max(dot(n0,ld)+.02,.18);vec3 El=vL*mix(1.,min(rt,2.2),min(dl,1.)*.9);
 vec3 hd=uHand.xyz-vP;float h2=dot(hd,hd);El+=uHandC*uHand.w*max(dot(n,hd/sqrt(h2+1e-4)),0.)/(h2+.12);El+=beam(vP,n);
 vec3 c=R*(1.-metal)*(1.-f0)*(Es+El)/PI;c+=SNOW*fr*(irr(vec3(0.,0.,1.))*.105+irr(n)*.06)*(.35+.65*vA.x)/PI*2.;
 float nv=sat(dot(n,V));vec3 r=reflect(-V,n);vec3 F0=mix(vec3(f0),R,metal);float al=rough*rough;vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-.75*rough)*(1.-.6*rough);
 vec3 er=irr(r)/PI;if(rough<.42)er=mix(sky(vec3(r.xy,abs(r.z)*.9+.05)),er,smoothstep(.12,.42,rough));c+=er*F*mix(ao,1.,.15)*(kind==3||metal>.5?1.:.8);
 vec3 hv=normalize(V+ld);float nh=sat(dot(n,hv)),dn=nh*nh*(al*al-1.)+1.;float D=al*al/(PI*dn*dn+1e-5);c+=El*min(dl,1.)*F0*min(D,28.)*.25*(metal>.5?1.6:1.);
 if(m3.z>0.)c+=m3.z*(1.-sn)*pow(1.-nv,4.)*(.3+.7*R)*(Es+El)/PI*.7;
 if(kind==3){vec3 q=vP-(vO.xyz+vec3(0.,0.,vO.w*.38));float rr=max(vO.w*.5,.06);float gk=exp(-dot(q,q)/(rr*rr)*1.5);vec3 inn=vec3(2.5,1.08,.22)*vS.g*gk*(.55+.45*fbm(uv*9.+uTime*.02).x+.5*nv);c=c*.55+vec3(.42,.52,.66)*Es/PI*.55+sky(vec3(r.xy,abs(r.z)))*(.10+.75*pow(1.-nv,4.))+inn*(1.-cover);}
 if(kind==4){c+=R*(Es*.35+vL*.6)/PI*vA.x;float k=abs(float(vK.z)-uShipId.x)<.5?uShipQ.z:abs(float(vK.z)-uShipId.y)<.5?uShipQ.w:0.;c+=mix(R,vec3(.75,.62,.46),.6)*vec3(1.05,.62,.27)*k*(.75+.30*fbm(vP0.yz*.35).x)*(1.-.25*vA.w);} // 帆は甲板の灯りを受けて内から光る
 // 雪の煌めき
 if(sn>.6&&dist<26.){float lv=max(ceil(log2(max(fp*1.3,1e-5)/.004)),0.);float cs=.004*exp2(lv);vec2 gi=floor((world?uv:vP0.xy)/cs);float s=h21(gi+lv*17.);if(s>.984){vec2 q=h22(gi+3.)*6.283;vec3 mn=normalize(n0+.6*vec3(cos(q.x),sin(q.x),sin(q.y)));float k=pow(sat(dot(mn,normalize(V+ld*.8+vec3(0.,0.,.4)))),90.);c+=k*(Es*.8+vL*1.6)*1.6*smoothstep(26.,8.,dist);}}
 if(kind==6&&uCrack.w>.001){ // 凍った海のひびに走る光
  vec2 q=vP.xy*.17;q+=.35*vec2(fbm(vP.xy*.5).x,fbm(vP.yx*.5+3.).x);vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.;for(int k=0;k<9;k++){vec2 o=vec2(k%3-1,k/3-1);vec2 z=o+h22(i+o)-f;float d=dot(z,z);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}float e=(sqrt(d2)-sqrt(d1));float w=fwidth(e)*1.2+.026;float dd=distance(vP.xy,uCrack.xy);float fw=smoothstep(uCrack.z,uCrack.z-14.,dd);float hd2=exp(-pow((dd-uCrack.z+6.)/9.,2.));float ln=1.-smoothstep(w*.5,w*1.6,e);c+=(vec3(1.9,1.12,.50)*(1.1+2.6*hd2)*ln+vec3(.95,.60,.40)*exp(-e*7.)*(.45+.8*hd2))*fw*uCrack.w;}
 oC=vec4(haze(c,vP),1.);
}`;
export function worldMat(ow, g1) { const m = mat({ vs: `#define OW ${ow}\n` + WV, fs: `#define GROUND1 ${g1}\n` + WF, opts: { side: THREE.DoubleSide } }); return m; }
// 指の下にある物の番号を読むための材質(番号と距離)
export const pickMat = ow => mat({ vs: `#define OW ${ow}\n` + WV, fs: /* glsl */`in vec3 vP,vN,vL,vD,vP0;in vec2 vUv;in vec4 vA;flat in ivec3 vK;flat in vec4 vS;flat in vec4 vO;in vec2 vF;void main(){if(vK.y==1&&vF.x>.6)discard;float a=float(vK.z)+1.,e=floor(sat(log2(distance(uCam,vP)+1.)/14.)*65535.);oC=vec4(floor(a/256.),mod(a,256.),floor(e/256.),mod(e,256.))/255.;}`, opts: { side: THREE.DoubleSide } });
