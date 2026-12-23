// ドレス: ボディス・袖・金糸・宝石（骨格追従）＋ スカートと花びらの重ね（WASM布の格子を双三次で滑らかに復元し、ひだを重ねる）
import * as T from 'three';
import { mat } from './common.js';
import { SK } from './princess.js';
import { O } from './color.js';
const FAB = /* glsl */`
const vec3 F_ROSE=${O(.735, .115, 5)},F_PINK=${O(.830, .078, 6)},F_PALE=${O(.905, .042, 15)},F_LILAC=${O(.835, .062, 335)},F_GOLD=${O(.775, .128, 72)},F_LEAF=${O(.62, .078, 134)},F_CREAM=${O(.93, .035, 75)};
// サテン: 回り込む拡散＋糸方向に伸びた二つの艶＋斜めで白む毛羽。tr=裏からの透け
uniform vec4 uHnd[8];/* 手が布に触れる所の影: 掌・指の付け根・指先を小さな球に見立てる */float handAO(vec3 p,vec3 n){float o=1.;for(int i=0;i<8;i++){vec3 d=uHnd[i].xyz-p-vec3(0.,.014,0.);/* 光は上から来るので、影は手の少し下へ落ちる */float l2=dot(d,d),r2=uHnd[i].w*uHnd[i].w*1.9;if(l2>r2*18.)continue;float l=sqrt(l2);o*=1.-.86*pow(r2/max(l2,r2),.92)*smoothstep(18.,6.,l2/r2)*sat(dot(n,d)/l*.7+.55);}return mix(.40,1.,o);/* 指が重なる所でも、布の色が残る薄い陰まで（濃くすると、しみに見える） */}
vec3 fabric(vec3 p,vec3 n,vec3 gn,vec3 v,vec3 T,vec3 alb,float ao,float gloss,float tr){{/* 水に触れた裾: 吸い上げた水で、縁から数センチだけ色が深い */float wk=uWet.x*smoothstep(.075+.045*n3(p*8.).x,.012,p.y-uWet.y);alb*=mix(vec3(1.),vec3(.70,.62,.70),wk);gloss*=1.+.5*wk;}float hk=handAO(p,gn);ao*=hk;vec3 sl=sunLight(p+gn*.006,8.)*mix(.55,1.,hk);float nl=dot(n,uSun);vec3 E=ffill(p)*irr(p,n);E=mix(E,lum(E)*vec3(1.09,.985,.95),.38);/* 陰の布が灰紫に濁らないよう、照り返しのあたたかさを残す */
 vec3 aoc=pow(vec3(max(ao,.03)),vec3(.72,1.02,.92)); // 谷は布どうしの照り返しで赤紫に沈む
 vec3 c=alb*(E*aoc+sl*(sat(nl*.88+.12)*.92*mix(.6,1.,ao)));
 c+=alb*alb*(irr(p,-n)*.35+sl*sat(-nl*.8+.2)*.9)*tr*(.4+.6*ao);
 float nr_=dot(n,v),nv=sat(nr_);nv=mix(nv,max(nv,.45),smoothstep(.10,.40,fwidth(nr_)));/* 1画素より細い縁の照りは点線になるので弱める */vec3 h=normalize(v+uSun);vec3 B=normalize(cross(T,n));float th=dot(B,h),nh=sat(dot(n,h));
 float a1=exp(-sq(th/.34))*pow(nh,14.),a2=exp(-sq(th/.13))*pow(nh,60.);float F=.045+.5*pow(1.-nv,5.);
 c+=sl*sat(nl*1.3+.05)*(a1*.35*alb*1.6+a2*.32)*gloss;
 vec3 r=reflect(-v,normalize(n+B*dot(v,B)*.35));c+=(envR(p,r,.46)*.65+envR(p,r,.25)*.35)*F*gloss*ao*1.5*mix(vec3(1.),alb*1.3,.35);
 c+=irr(p,v)*mix(alb,vec3(lum(alb)),.3)*pow(1.-nv,3.)*.30*ao+backWin(p,n,v)*mix(alb,vec3(lum(alb)),.45)*2.3*mix(ao,1.,.35);c*=mix(vec3(.70,.56,.62),vec3(1.),sat((hk-.4)/.6));return c;}
float weave(vec2 q){return (sin(q.x)*sin(q.y))*.5+.5;}
vec3 sparkle(vec3 p,vec3 n,vec3 v,vec3 sl,vec3 E,float dist){float s=0.;vec3 q=p*170.;vec3 c=floor(q),f=fract(q)-.5;vec3 h=hash33(c);if(h.x<.86)return vec3(0.);vec3 m=normalize(n+(hash33(c+3.)-.5)*1.3);float d=max(dot(m,normalize(v+uSun)),0.),d2=max(dot(m,normalize(v+vec3(.2,.9,.5))),0.);float r=smoothstep(.40,.05,length(f-(h-.5)*.5));return (sl*pow(d,160.)*26.+E*pow(d2,120.)*9.)*r*smoothstep(7.,1.8,dist);}
`;
const SKIRT = (C, R) => /* glsl */`uniform sampler2D uCl;uniform vec4 uKnee[2];
vec3 cr(int c,int r){c=(c+${C * 2})%${C};if(r<0)return 2.*texelFetch(uCl,ivec2(c,0),0).xyz-texelFetch(uCl,ivec2(c,1),0).xyz;if(r>${R - 1})return 2.*texelFetch(uCl,ivec2(c,${R - 1}),0).xyz-texelFetch(uCl,ivec2(c,${R - 2}),0).xyz;return texelFetch(uCl,ivec2(c,r),0).xyz;}
void surfS(vec2 uv,out vec3 P,out vec3 U,out vec3 V){float x=uv.x*${C}.-.5,y=clamp(uv.y,0.,1.)*${R - 1}.;float fx=floor(x),fy=min(floor(y),${R - 2}.);float s=x-fx,t=y-fy;int ix=int(fx),iy=int(fy);
 vec4 a=vec4((1.-s)*(1.-s)*(1.-s),3.*s*s*s-6.*s*s+4.,-3.*s*s*s+3.*s*s+3.*s+1.,s*s*s)/6.,da=vec4(-(1.-s)*(1.-s),3.*s*s-4.*s,-3.*s*s+2.*s+1.,s*s)*.5;
 vec4 b=vec4(-t*t*t+2.*t*t-t,3.*t*t*t-5.*t*t+2.,-3.*t*t*t+4.*t*t+t,t*t*t-t*t)*.5,db=vec4(-3.*t*t+4.*t-1.,9.*t*t-10.*t,-9.*t*t+8.*t+1.,3.*t*t-2.*t)*.5;P=U=V=vec3(0.);
 for(int j=0;j<4;j++){vec3 q=vec3(0.),d=vec3(0.);for(int i=0;i<4;i++){vec3 k=cr(ix+i-1,iy+j-1);q+=k*a[i];d+=k*da[i];}P+=q*b[j];U+=d*b[j];V+=q*db[j];}U*=${C}.;V*=${R - 1}.;}
// ギャザーのひだ: 腰で細かく、裾へ向かって大きく合流する。返り値=(高さ, d/du, d/dv)
float ph(vec2 q){return 6.28318*(19.*q.x)+1.3*sin(6.28318*3.*q.x+.8)+.9*sin(6.28318*5.*q.x+2.1)+.55*sin(q.y*3.4+6.28318*2.*q.x)*q.y;}
float fold(vec2 q){float p=ph(q),am=.62+.38*sin(6.28318*4.*q.x+1.7);float big=(cos(p)+.26*cos(2.*p+.9*sin(q.y*2.+q.x*25.)))*mix(.0030,.0215,smoothstep(0.,1.,pow(q.y,.75)))*mix(.7,am+.25,q.y);float sm=cos(p*2.+1.9*sin(6.28318*7.*q.x))*.0042*smoothstep(.62,.02,q.y)*smoothstep(0.,.03,q.y);return big+sm;}
vec3 cl(vec2 uv){float x=uv.x*${C}.-.5,y=clamp(uv.y,0.,1.)*${R - 1}.,fx=floor(x),fy=min(floor(y),${R - 2}.);int i=int(fx),j=int(fy);return mix(mix(cr(i,j),cr(i+1,j),x-fx),mix(cr(i,j+1),cr(i+1,j+1),x-fx),y-fy);}
/* 歩くと、前へ出る膝とすねが内側から布を押し出す: 左右交互に前のひだが持ち上がり、裾が少し上がって靴先がのぞく */
void knee(vec2 uv,inout vec3 P,inout vec3 U,inout vec3 V){for(int k=0;k<2;k++){vec4 q=uKnee[k];if(q.w<.002)continue;vec2 d=P.xz-uKnee[k].xy;float a=q.z,l=length(d)+1e-4;vec2 f=vec2(sin(a),cos(a)),e=d/l;float c=dot(e,f);if(c<.2)continue;float t=clamp((c-.2)/.8,0.,1.),t3=t*t*t,g=t3*t,w=smoothstep(.22,.92,uv.y),dw=0.;{float s=clamp((uv.y-.22)/.70,0.,1.);dw=6.*s*(1.-s)/.70;}float m=q.w*g*w,dg=q.w*4.*t3/.8*w;vec2 fu=(f-e*c)/l;float mu=dg*dot(fu,U.xz),mv=dg*dot(fu,V.xz)+q.w*g*dw;vec3 D=vec3(f.x,.20*uv.y,f.y);P+=D*m;U+=D*mu;V+=D*mv+vec3(0.,.20*m,0.);}}
void skirt(vec2 uv,float off,float fk,out vec3 P,out vec3 N,out vec3 Tn,out float h){vec3 U,V;surfS(uv,P,U,V);knee(uv,P,U,V);N=normalize(cross(V,U));h=fold(uv);float eu=.0008,ev=.004;float hu=(fold(uv+vec2(eu,0.))-fold(uv-vec2(eu,0.)))/(2.*eu),hv=(fold(uv+vec2(0.,ev))-fold(uv-vec2(0.,ev)))/(2.*ev);float tp=smoothstep(.006,.075,uv.y),ov=step(h*fk,h-.0035)*step(fk,.99)/* ひだの山では下のスカートから離れない（山が花びらを突き抜けない） */,d=mix(h*fk,h-.0035,ov)*tp,o_=off*mix(.70,1.,tp);fk=mix(fk,1.,ov);hu*=tp;P+=N*d;if(off>.004){/* 花びらの張り出しは、幅の広い範囲でならした向きへ。細かな谷の法線に従うと、谷の中で縁が裏返って自分に重なる */vec3 Nw=normalize(cross(cl(uv+vec2(0.,.11))-cl(uv-vec2(0.,.11)),cl(uv+vec2(.055,0.))-cl(uv-vec2(.055,0.))));P+=normalize(mix(N,Nw,smoothstep(.0,.12,uv.y)*.92))*o_;}else P+=N*o_;P.y-=.0045*exp(-uv.y*uv.y*900.);/* 付け根では重なりもひだも帯の下へ収まる */U+=N*hu*fk;V+=N*hv*fk;N=normalize(cross(V,U));Tn=normalize(V);h=h/mix(.0062,.024,smoothstep(0.,1.,uv.y));}
`;
export function buildDress(pk, P, parent) {
  const cp = pk.f32('cloth.par'), C = Math.round(cp[0]), R = Math.round(cp[1]), rv = cp[2], H = cp[3], cone = cp.slice(4, 11), x0 = pk.f32('cloth.x'), pin0 = pk.f32('cloth.pin'), rw = pk.f32('cloth.rw');
  const tex = new T.DataTexture(new Float32Array(C * R * 4), C, R, T.RGBAFormat, T.FloatType); tex.minFilter = tex.magFilter = T.NearestFilter; tex.needsUpdate = true;
  const D = { C, R, rv, H, cone, x0, pin0, rw, tex, set(px) { const d = tex.image.data; for (let i = 0, n = C * R; i < n; i++) { d[i * 4] = px[i * 3]; d[i * 4 + 1] = px[i * 3 + 1]; d[i * 4 + 2] = px[i * 3 + 2]; } tex.needsUpdate = true; } };
  D.set(x0);
  // --- 骨格追従の部品
  const VSK = `in vec4 aA;in float aB;out vec3 vP,vN,vO;out vec4 vA;out float vB;${SK}void main(){vec3 p=position,n=normal;vO=p;vA=aA;vB=aB;skin(p,n);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`, HEAD = 'in vec3 vP,vN,vO;in vec4 vA;in float vB;';
  const bm = new T.DataTexture(pk.arr('bod.map'), 1024, 896, T.RedFormat, T.UnsignedByteType); bm.minFilter = T.LinearMipmapLinearFilter; bm.magFilter = T.LinearFilter; bm.generateMipmaps = true; bm.unpackAlignment = 1; bm.needsUpdate = true;
  const bod = mat({ uniforms: { uBM: { value: bm }, uPxl: P.px }, vs: VSK, fs: FAB + HEAD + /* glsl */`uniform sampler2D uBM;uniform float uPxl;void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);{float q=dot(gn,v);if(!gl_FrontFacing&&q<-.12)gn=-gn;q=dot(gn,v);if(q<.14)gn=normalize(gn+v*(.14-q)*1.1);}/* 縁すれすれの画素を裏と取り違えると、白や黒の点が並ぶ */float fd=smoothstep(3.5,1.,d);vec3 n=normalize(gn+(n3(vO*34.).xyz-.5)*.05*fd+(n3(vO*vec3(9.,3.,9.)).xyz-.5)*.12);
 vec3 Tu=normalize(cross(vec3(0.,1.,0.),gn)),Tv=normalize(cross(gn,Tu));float u=vA.x*6.2832-3.1416,a=u*.125,y=vO.y,px=max(d*uPxl,1e-5);
 /* 切り替え線: 細い芯を包んだ玉縁と、両わきの小さなステッチ */ float sd=9.;for(int i=0;i<4;i++){float s=(.34+.62*float(i))*mix(.80,1.,sat(vA.y));float e=abs(u)-s;if(abs(e)<abs(sd))sd=e;}sd*=.125;float nr=smoothstep(2.6,1.0,d),cw=max(.00125,px*.9),pc=sat(1.-abs(sd)/cw);float gr=smoothstep(cw*2.4,cw*1.1,abs(sd));
 n=normalize(n+Tu*sign(u)*clamp(sd/cw,-1.,1.)*step(abs(sd),cw)*.85*min(1.,.00125/cw)+Tu*sign(u)*sign(sd)*-.30*gr*step(cw,abs(sd)));
 float st=smoothstep(.00042+px*.6,.00012,abs(abs(sd)-.0042))*smoothstep(.0,.16,.36-abs(fract(y/.0044+step(0.,sd)*.5)-.5))*smoothstep(1.5,.75,d);
 /* 腰と脇の、着ている布らしい横じわ */ {float ws=smoothstep(.34,.04,vA.y)*.8+.35*smoothstep(.62,.10,vA.y)*smoothstep(.75,1.45,abs(u));vec2 k=vec2(.42,8.5),q=vec2(u*k.x,(y+.010*sin(u*2.3+1.)+.006*sin(u*5.1))*k.y);float e=.012,h0=n3(vec3(q,.31)).x,hx=n3(vec3(q+vec2(e,0.),.31)).x-h0,hy=n3(vec3(q+vec2(0.,e),.31)).x-h0;n=normalize(n-(Tv*hy*k.y+Tu*hx*k.x/.125)/e*.0048*ws);}
 /* 織り柄: 地は細かな綾、花の柄だけ艶のある繻子（色は同じで、光の当たり方だけが違う） */ float dk=0.;{vec2 q=vec2(a/.036,y/.050);float c=floor(q.x);q.y+=.5*mod(c,2.);vec2 f=(fract(q)-.5)*vec2(.036,.050);float r=length(f),an=atan(f.x,f.y),w=px*.9+.0002;dk=smoothstep(w,-w,r-.0062*(.72+.28*cos(an*5.)));dk=max(dk*smoothstep(-w,w,r-.0016),0.);vec2 b=abs(f)-vec2(.0088,.0135);b=mat2(.80,.60,-.60,.80)*b;dk=max(dk,smoothstep(w,-w,(length(b*vec2(1.,.42))-.0026)));b=vec2(f.x-.0040*sin(f.y*125.),abs(f.y)-.0165);dk=max(dk,smoothstep(w,-w,abs(f.x-.0030*sin(f.y*250.))-.00045)*step(.0075,abs(f.y)));dk*=smoothstep(3.6,1.4,d);}
 float tw=sin((a*.8+y)*5700.)*smoothstep(.00050,.00016,px);n=normalize(n+(Tv+Tu*.8)*tw*.045*(1.-dk));
 /* 刺しゅう: 糸に引かれて布がわずかに沈み、糸ぎわに細い陰 */ float em=0.;{vec2 q=vec2(vA.x*2.-.5,(vA.y+.15)/.95);if(q.x>0.&&q.x<1.){vec2 e=vec2(2.5/1024.,2.5/896.);float l=1.6,gx=textureLod(uBM,q+vec2(e.x,0.),l).r-textureLod(uBM,q-vec2(e.x,0.),l).r,gy=textureLod(uBM,q+vec2(0.,e.y),l).r-textureLod(uBM,q-vec2(0.,e.y),l).r;em=textureLod(uBM,q+vec2(-.0008,.0016),1.2).r*.75+textureLod(uBM,q,3.3).r*.9;n=normalize(n+(Tu*gx+Tv*gy)*.55*smoothstep(3.,1.,d));}}
 float dm=n3(vO*vec3(16.,13.,16.)).x;vec3 alb=mix(F_ROSE,F_PINK,smoothstep(.30,.95,vA.y)*.65+.1);alb=mix(alb,alb*1.035,smoothstep(.30,.75,dm));alb=mix(alb,mix(alb,F_PALE,.20),dk*.17);alb*=1.-.05*tw*(1.-dk);alb=mix(alb,mix(alb,F_PALE,.25),pc*.5);alb=mix(alb,F_CREAM,st*.55);alb*=1.-.22*gr*smoothstep(cw*.7,cw*1.2,abs(sd));
 float ao=vB*(1.-.34*gr*smoothstep(cw*.7,cw*1.2,abs(sd)))*(1.-.62*sat(em));vec3 T=normalize(vec3(0.,1.,0.)-gn*gn.y);vec3 c=fabric(vP,n,gn,v,T,alb,ao,mix(.78,1.45,dk),.0);vec3 E=irr(vP,gn);c+=sparkle(vO,n,v,sunLight(vP+gn*.006,5.),E,d)*.16;oC=vec4(c,1.);}`, side: T.DoubleSide });
  const trim = mat({ vs: VSK, side: T.DoubleSide, fs: FAB + HEAD + /* glsl */`void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);{float q=dot(gn,v);if(!gl_FrontFacing&&q<-.12)gn=-gn;q=dot(gn,v);if(q<.14)gn=normalize(gn+v*(.14-q)*1.1);}/* 縁すれすれの画素を裏と取り違えると、白や黒の点が並ぶ */float fd=smoothstep(3.,.9,d);float k=floor(vA.z+.5);vec3 T=normalize(vec3(0.,1.,0.)-gn*gn.y+1e-4);vec3 alb=F_PINK;vec3 n=normalize(gn+(n3(vO*40.).xyz-.5)*.06*fd);float gl=1.,tr=.1,ao=vB;
 if(k<1.5){alb=mix(F_PALE,F_PINK,.45+.25*n3(vO*11.).x);float dots=n3(vO*31.).w;alb=mix(alb,F_CREAM,smoothstep(.3,.6,dots)*.6);tr=.55;gl=.9;ao=max(ao,.62);} // 袖（腕を上げると焼き込みの陰が合わなくなるので浅くする）
 else if(k<2.5){alb=mix(F_LILAC,F_PALE,.55);gl=1.35;tr=.05;} // 帯
 else if(k<3.5){float hv=vA.y;alb=${O(.965, .012, 60)};float net=smoothstep(.6,.95,weave(vec2(vA.x*62.8,hv*34.)))*smoothstep(2.2,.8,d);alb*=1.-.10*net;tr=.9;gl=.35;} // レース
 else if(k<4.5){vec3 a=mix(${O(.91, .045, 350)},${O(.86, .075, 25)},smoothstep(.0,.5,vA.w));a=mix(a,${O(.88, .070, 300)},smoothstep(.5,1.,vA.w));alb=mix(mix(a,F_ROSE,.55),a,smoothstep(.0,.55,vA.x));alb*=1.-.10*smoothstep(.35,.0,abs(fract(vA.y*5.)-.5));tr=.85;gl=.25;} // 花びら
 else{alb=F_LEAF*mix(.8,1.12,smoothstep(.0,.35,abs(vA.y-.5)));tr=.5;gl=.4;}
 vec3 c=fabric(vP,n,gn,v,T,alb,ao,gl,tr);oC=vec4(c,1.);}` });
  const gold = mat({ vs: VSK, fs: FAB + HEAD + /* glsl */`void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 sl=sunLight(vP+n*.004,5.),E=irr(vP,n);float ao=mix(.35,1.,vB);vec3 r=reflect(-v,n);
 float fw=smoothstep(1.2,5.,length(cameraPosition-vP));ao=mix(ao,.90,fw*.8);r=normalize(mix(r,vec3(r.x,abs(r.y)+.3,r.z),fw*.8));
 if(vA.z<.5){vec3 gd=F_GOLD*vec3(1.03,1.10,.96),f=gd+(vec3(1.,.93,.80)-gd)*pow(1.-sat(dot(n,v)),5.)*.30;float rg=mix(.20,.55,fw);float hor=smoothstep(-.35,.55,r.y+.35*(n3(vO*60.).x-.5));vec3 e0=envR(vP,r,rg);e0=mix(e0,lum(e0)*vec3(1.08,.98,.86),.7);vec3 c=e0*f*ao*mix(vec3(.44,.33,.22),vec3(1.95),hor)+gd*lum(E)*vec3(1.05,.97,.88)*mix(.12,.42,fw)*ao;c+=sl*F_GOLD*(specB(n,v,uSun,mix(.28,.6,fw),.8)*1.1+sat(dot(n,uSun))*.30);oC=vec4(c,1.);}
 else{vec3 a=vA.w<.2?${O(.67, .205, 2)}:vA.w<.5?${O(.76, .115, 222)}:${O(.66, .175, 312)};/* 仕上げで色が抜けるので、石の地色は濃いめに */float F=F_S(.17,sat(dot(n,v)));/* カットした石: 光は底の面で2回はね返って戻る。面ごとに別の方向の部屋が映るので、明るい面と深い色の面がとなり合う */
 vec3 A=normalize(vec3(v.x,v.y*.5+.05,v.z)),R=normalize(cross(vec3(0.,1.,0.),A)),Q=cross(A,R);vec3 t=refract(-v,n,.60);vec2 l=(vA.xy-.5)/.42;l+=vec2(dot(t,R),dot(t,Q))*.55/max(.35,-dot(t,A));
 float ag=atan(l.y,l.x),rr=length(l),in_=step(rr*cos((fract(ag/6.28318*8.)-.5)*.7854),.50),ns=8.,k_=floor(ag/6.28318*ns+.5*in_),ac=(k_+.5-.5*in_)/ns*6.28318;vec3 rad=R*cos(ac)+Q*sin(ac);
 vec3 N1=normalize(A*mix(.80,.66,in_)-rad*mix(.60,.75,in_)),N2=normalize(A*.70+rad*.71);vec3 r1=reflect(t,N1),r2=reflect(r1,N2);r2=normalize(r2+n*.25);
 vec3 e1=envR(vP,r2,.12),e2=envR(vP,normalize(r2+rad*.10),.12);vec3 ev=vec3(e1.r,mix(e1.g,e2.g,.5),e2.b);float el=lum(ev),br=smoothstep(.25,1.5,el);
 float ed=min(abs(fract(ag/6.28318*ns+.5*in_)-0.)*1.,1.-fract(ag/6.28318*ns+.5*in_))*rr;vec3 dp=pow(a,vec3(mix(2.7,1.35,br)));/* 奥を長く通った光ほど色が濃い */
 float hv=hash1(vec2(k_+in_*17.+3.,floor(vA.w*9.)+.5+floor(dot(A,vec3(7.,3.,5.))*1.5)));ev*=mix(.45,1.65,hv*hv);br=mix(br,hv,.55);float gl=pow(sat(dot(r2,uSun)),24.)*1.6+pow(sat(dot(r2,normalize(vec3(.1,.45,-.9)))),40.)*.8;
 vec3 c=ev*dp*(1.-F)*mix(.55,1.45,br)+a*a*E*.16+(sl*.8+E*.5)*gl*mix(a,vec3(1.),.6)+envR(vP,r,.05)*F*1.5+sl*(specB(n,v,uSun,.12,.17)*3.+dp*.25);c+=c*.22*smoothstep(.05,.0,ed)*(1.-in_);{/* きらめき: 面が一枚ずつ、順番に窓の光をとらえる（一度に光るのは一つの石の一、二面だけ） */float ph=hash1(vec2(k_*1.7+in_*31.,floor(vA.w*97.)+floor(vO.x*220.)*3.1)),tw=pow(max(0.,sin(uTime*(.7+.5*ph)+ph*44.+dot(v,vec3(23.,17.,11.)))),26.);c+=(vec3(1.02,1.,.97)*.75+a*.55)*(tw*2.6+smoothstep(.86,.97,hv)*.55)*(1.-.55*rr*rr);}
 c=mix(c,a*(E*.70+sl*.45)+ev*a*.45,fw*.62);oC=vec4(min(c,vec3(5.)),1.);}}` });
  const dv = P.depthM(`${SK}void main(){vec3 p=position,n=normal;skin(p,n);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`), at = { a: 'aA', b: 'aB' };
  P.add(P.sg('bodice', at), bod, dv); P.add(P.sg('trim', at), trim, dv); P.add(P.sg('gold', at), gold);
  // --- スカート
  const NU = 560, NV = 72, g = new T.BufferGeometry(), a = new Float32Array((NU + 1) * NV * 4), ix = new Uint32Array(NU * (NV - 1) * 6); let q = 0;
  for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i <= NU; i++, k += 4) { a[k] = i / NU; a[k + 1] = j / (NV - 1); }
  for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NU; i++) { const o = j * (NU + 1) + i; ix.set([o, o + NU + 1, o + 1, o + 1, o + NU + 1, o + NU + 2], q); q += 6; }
  g.setAttribute('position', new T.BufferAttribute(a, 4)); g.setIndex(new T.BufferAttribute(ix, 1));
  const u = { uCl: { value: tex } }, SV = SKIRT(C, R), sm = mat({ uniforms: u, side: T.DoubleSide, vs: SV.replace('uniform', 'uniform sampler2D uFH;out vec3 vP,vN,vT;out vec2 vU;out float vH;uniform') + `void main(){vec3 p,n,t;float h;skirt(position.xy,0.,1.,p,n,t,h);{/* 裾は雪に触れて少し沈む: 下端と足もとの雪の高さの差を、布の下半分へなだらかに配る（下端だけを寄せると、縁の金線ごと潰れて雪に隠れる） */vec3 b=cl(vec2(position.x,1.));float y=texture(uFH,(p.xz-vec2(-6.4,-7.6))/vec2(12.8,16.)*vec2(319./320.,399./400.)+vec2(.5/320.,.5/400.)).r-.007;p.y+=smoothstep(.45,1.,position.y)*clamp(y-b.y,-.10,.07);}vP=p;vN=n;vT=t;vU=position.xy;vH=h;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);{/* 重なりの順番: 揺れて布どうしがわずかにめり込んでも、上の花びらが必ず手前に描かれるよう、奥行きだけを層ごとに数ミリずらす（形は動かさない） */vec4 c_=projectionMatrix*viewMatrix*vec4(p+normalize(p-cameraPosition)*(.023*(1.-.80*smoothstep(.84,.97,position.y))),1.);gl_Position.z=c_.z/c_.w*gl_Position.w;}}`,
    fs: FAB + /* glsl */`in vec3 vP,vN,vT;in vec2 vU;in float vH;void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);float bk=smoothstep(.42,.62,-dot(gn,v));if(bk>.0)gn=-gn;{float k=dot(gn,v);if(k<.20)gn=normalize(gn+v*(.20-k)*.9);}/* 裏とみなすのは、はっきり裏を向いた所だけ。ひだの縁すれすれを裏扱いにすると、暗い点が並ぶ */ vec3 T=normalize(vT);float fd=smoothstep(3.5,1.,d);vec2 q=vec2(vU.x*3.0,vU.y);vec3 nq=vec3(q*vec2(8.,5.),1.);vec3 n=normalize(gn+(n3(nq).xyz-.5)*.10+(n3(nq*5.).xyz-.5)*.05*fd);
 float ao=mix(.34,1.,smoothstep(-1.15,.75,vH))*mix(.70,1.,smoothstep(0.,.10,vU.y));ao*=mix(1.,.35,bk);
 vec3 alb=mix(F_ROSE,F_PINK,smoothstep(.0,.55,vU.y));alb=mix(alb,F_PALE,smoothstep(.45,1.,vU.y)*.8);
 // 裾の金糸の蔓と縁どり
 float x=vU.x*44.,y=(vU.y-.900)/.040;float w=fwidth(y)*.9+.01;float sn=sin(x*6.2832);float vine=abs(y-.42*sn);float em=smoothstep(.075+w,.02,vine);
 for(int k=0;k<2;k++){float c0=floor(x*2.+float(k)*.5)+.5-float(k)*.5;vec2 e=vec2(x*2.-c0,y-(.42*sin(c0*3.1416)+(k==0?.0:.0)));float sg=mod(floor(c0),2.)<.5?1.:-1.;vec2 l=vec2(e.x*.62,e.y+sg*.52);l=mat2(.8,.6*sg,-.6*sg,.8)*l;float lf=length(l*vec2(1.,2.1));em=max(em,smoothstep(.30+w,.22,lf)*.85);float r=length(vec2(e.x*.62,e.y-sg*.30));em=max(em,smoothstep(.10+w,.06,r));}
 em=max(em,smoothstep(.0045,.0015,abs(vU.y-.952)));em=max(em,smoothstep(.0085,.004,abs(vU.y-.975)));em*=smoothstep(.845,.86,vU.y);
 vec3 c=fabric(vP,n,gn,v,T,alb,ao,1.1,.12*(1.-bk));vec3 sl=sunLight(vP+gn*.006,6.),E=irr(vP,gn);
 if(em>.01){vec3 gc=F_GOLD*E*.55*ao+envR(vP,reflect(-v,n),.35)*F_GOLD*.65*ao+sl*F_GOLD*(sat(dot(n,uSun))*.6+specB(n,v,uSun,.35,.7)*.6);c=mix(c,gc,em);}
 c+=sparkle(vec3(vU.x*3.1,vU.y*1.02,.3),n,v,sl,E,d)*smoothstep(.15,.9,vU.y)*(1.-bk);oC=vec4(c,1.);}` });
  const dm = P.depthM(SV + 'void main(){vec3 p,n,t;float h;skirt(position.xy,position.z,1.,p,n,t,h);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', u);
  const sk = new T.Mesh(g, sm); sk.frustumCulled = false; parent.add(sk); P.shadow.push({ src: sk, mat: dm });
  // --- 花びらの重ね
  const pg = new T.BufferGeometry(); { const p = pk.f32('petal.p'), n = p.length / 3, o = new Float32Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = p[i * 3]; o[i * 4 + 1] = p[i * 3 + 1]; o[i * 4 + 2] = p[i * 3 + 2]; } pg.setAttribute('position', new T.BufferAttribute(o, 4)); pg.setAttribute('aA', new T.BufferAttribute(pk.f32('petal.a'), 4)); pg.setIndex(new T.BufferAttribute(pk.arr('petal.i'), 1)); }
  const PVS = SV.replace('uniform', 'in vec4 aA;out vec3 vP,vN,vT;out vec4 vA;out float vH,vL;uniform') + `vec3 pp(vec2 d,out vec3 t,out float h){vec3 p,n;vec2 q=position.xy+d;float e=(aA.x*2.-1.);skirt(q,position.z+.0045*sin(q.y*9.+fract(aA.z)*22.)*smoothstep(.3,1.,abs(e))*smoothstep(.05,.45,aA.y)*(e>0.?1.:smoothstep(.55,.95,aA.y))/* 下にもぐる左の縁は波打たせない（上の花びらへ突き抜けて白い切れ端になる） */,.72,p,n,t,h);return p;}
void main(){vec3 t,t2;float h,h2;vec3 p=pp(vec2(0.),t,h),n;{vec3 q;skirt(position.xy,position.z,.72,q,n,t2,h2);}float e=aA.x*2.-1.;vec3 S=normalize(cross(t,n));n=normalize(n-S*e*.34*smoothstep(.1,.9,aA.y)+t*.28*smoothstep(.75,1.,aA.y)*-1.);vP=p;vN=n;vT=t;vA=vec4(aA.xy,fract(aA.z)/.9,aA.w);vL=floor(aA.z);vH=h;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);{/* 重なりの順番: 揺れて布どうしがわずかにめり込んでも、上の花びらが必ず手前に描かれるよう、奥行きだけを層ごとに数ミリずらす（形は動かさない） */vec4 c_=projectionMatrix*viewMatrix*vec4(p+normalize(p-cameraPosition)*((vL<.5?.015:.006)+(1.-e)*.0022-.024)/* 全体は下のスカートより必ず手前: ひだが花びらを突き抜けて縁を欠かさない */,1.);gl_Position.z=c_.z/c_.w*gl_Position.w;}}`;
  const pm = mat({ uniforms: u, side: T.DoubleSide, vs: PVS, fs: FAB + /* glsl */`in vec3 vP,vN,vT;in vec4 vA;in float vH,vL;void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);float bk=smoothstep(.42,.62,-dot(gn,v));if(bk>.0)gn=-gn;{float k=dot(gn,v);if(k<.20)gn=normalize(gn+v*(.20-k)*.9);}vec3 T=normalize(vT);float e=vA.x*2.-1.,fd=smoothstep(3.5,1.,d);
 float vein=sin(e*34.+sin(vA.y*6.)*e*5.);vec3 S=normalize(cross(T,gn));vec3 n=normalize(gn+S*vein*.035*fd+(n3(vec3(vA.xy*vec2(5.,8.),vA.z*7.)).xyz-.5)*.14);
 vec3 a0=vL<.5?F_PINK:F_PALE,a1=vL<.5?F_PALE:F_CREAM;vec3 alb=mix(a0,a1,smoothstep(.15,.85,vA.y));alb=mix(alb,F_LILAC,vA.z*.30);alb*=1.-.05*smoothstep(.2,1.,vein)*fd;
 float ao=mix(.52,1.,smoothstep(-1.1,.6,vH))*mix(.75,1.,smoothstep(.0,.12,vA.y));ao*=mix(1.,.6,bk);vec3 c=fabric(vP,n,gn,v,T,alb,ao,.85,.75);vec3 E=irr(vP,gn),sl=sunLight(vP+gn*.006,6.);
 c=mix(c,F_GOLD*(E*.6+sl*sat(dot(n,uSun))*.7)+envR(vP,reflect(-v,n),.35)*F_GOLD*.6,smoothstep(.0068,.0052,vA.w)*.85*smoothstep(.10,.32,vA.y)/* 腰の付け根では金の縁を消す（重なりの間から切れ端に見えるため） */);c+=sparkle(vec3(vA.xy*vec2(.5,.7),vA.z),n,v,sl,E,d)*.7;oC=vec4(c,1.);}` });
  const pt = new T.Mesh(pg, pm); pt.frustumCulled = false; parent.add(pt); P.shadow.push({ src: pt, mat: dm }); D.meshes = [sk, pt];
  // --- 靴
  const sg = pk.geo('shoe'); D.shoes = [1, -1].map(s => { const m = new T.Mesh(sg, mat({ vs: `out vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`, fs: FAB + `in vec3 vP,vN;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);oC=vec4(fabric(vP,n,n,v,vec3(0.,0.,1.),F_LILAC,.45,1.2,0.),1.);}` })); m.frustumCulled = false; m.position.set(s * .075, 0, .05); m.matrixAutoUpdate = true; parent.add(m); return m; });
  return D;
}
