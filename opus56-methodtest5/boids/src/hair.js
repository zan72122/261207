// 髪：一本ずつの立体（三角柱の筒）をインスタンスで描く。形は「導き毛 3 本の重み付き平均＋根もとのずれ＋うねり」
import*as T from'three';import{shader,depthFrag,u}from'./engine.js';import{V}from'./color.js';import{blend}from'./cloth.js';
const HV=`uniform mat4 uB[13];uniform sampler2D uG;uniform vec4 uHr;uniform vec3 uHC;in vec3 aC;in uvec4 hi;in vec4 hw,ho,hr;out vec3 vP,vT,vN;out vec4 vU;
// uHr=(節の数, 太さ, 画素の最小太さ, ずれの尺度) aC=(断面の角, 先へ 0..1, 0)
// 3 次補間で位置と傾きを同時に出す（読み出しは導き毛 1 本につき 4 回だけ）
vec3 gD;vec3 gp(int i,int k,float f,vec4 ix,float w){vec3 a=texelFetch(uG,ivec2(int(ix.x),i),0).xyz,b=texelFetch(uG,ivec2(k,i),0).xyz,c=texelFetch(uG,ivec2(k+1,i),0).xyz,d=texelFetch(uG,ivec2(int(ix.w),i),0).xyz;vec3 q2=2.*a-5.*b+4.*c-d,q3=3.*(b-c)+d-a;gD+=w*.5*(c-a+f*(2.*q2+3.*f*q3));return w*(b+.5*f*(c-a+f*(q2+f*q3)));}
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
void main(){float t=aC.y;float s=t*hw.z;float X_=s*(uHr.x-1.);int k=int(min(floor(X_),uHr.x-2.));float f=X_-float(k);vec4 ix=vec4(max(k-1,0),k,k+1,min(k+2,int(uHr.x)-1));gD=vec3(0);vec3 p=gp(int(hi.x),k,f,ix,hw.x)+gp(int(hi.y),k,f,ix,hw.y)+gp(int(hi.z),k,f,ix,1.-hw.x-hw.y);vec3 T=normalize(gD+vec3(0.,-1e-6,0.));
 float c=float(hi.w);float c1=h1(c+3.),c2=h1(c*1.7+9.),c3=h1(c*2.3+31.);vec3 A=normalize(cross(T,normalize(vec3(.25,.35,1.)))),Bn=cross(T,A);
 vec3 of=ho.xyz*uHr.w;float cl=mix(1.,.34,smoothstep(.03,.40,s))*mix(1.,.30+.9*hr.x*hr.x*hr.x,smoothstep(.45,1.,t));float fl=hw.w;
 // うねり：房ごとの大きな波＋毛ごとの小さなずれ
 float L=X_*length(gD);float am=smoothstep(.10,.50,s);float wl=mix(.17,.30,c1);float ph=c2*6.28+L/wl*6.2832+(hr.y-.5)*.55;float Lt=length(gD)*(uHr.x-1.);float amp=(.0070+.0110*c3)*am*mix(.30,1.,smoothstep(.25,.70,Lt));vec3 wv=A*sin(ph)*amp+Bn*cos(ph)*amp*.75;
 float fz=(.0006+.0060*fl)*smoothstep(.02,.35,s);wv+=(A*sin(L*23.+hr.z*6.28)+Bn*sin(L*19.+hr.w*6.28))*fz;
 wv+=vec3(sin(uTime*2.3+c*1.7+L*9.),sin(uTime*1.9+c*.9+L*7.),cos(uTime*2.1+c*1.3+L*8.))*.0035*am*am*uWind.w;
 vec3 x=p+of*cl+wv;x+=normalize(x-uHC)*(.0012+.0030*hr.x)*smoothstep(0.,.05,s)*(1.-smoothstep(.25,.5,s));
 float dph=6.2832/wl*.64;T=normalize(T+(A*cos(ph)*amp-Bn*sin(ph)*amp*.75)*dph*1.4);
 // 頭の骨に付き、先ほど胸の動きへ
 mat4 b=uB[4]*(1.-.45*smoothstep(.2,1.,s))+uB[2]*(.45*smoothstep(.2,1.,s));vec4 w=modelMatrix*(b*vec4(x,1.));mat3 m=mat3(modelMatrix)*mat3(b);T=normalize(m*T);A=normalize(cross(T,vec3(.31,.85,.42)));Bn=cross(T,A);
 float rad=uHr.y*(1.-.75*smoothstep(.55,1.,t))*mix(1.,.6,fl);float d=length(w.xyz-uCam);rad=max(rad,uHr.z*uPix*d);vec3 o_=A*cos(aC.x)+Bn*sin(aC.x);w.xyz+=o_*rad;vP=w.xyz;vT=T;vN=o_;vU=vec4(s,hr.x,c1,fl);gl_Position=projectionMatrix*viewMatrix*w;}`;
const HF=`in vec3 vP,vT,vN;in vec4 vU;uniform vec3 uHW;
float gA(float B,float x){return exp(-.5*x*x/(B*B))/(2.5066283*B);}
// 毛の散乱（R・TT・TRT の近似）
vec3 fib(vec3 L,vec3 V,vec3 T,vec3 C,float r,float bk){float sL=dot(T,L),sV=dot(T,V);float cd=cos(.5*abs(asin(clamp(sV,-1.,1.))-asin(clamp(sL,-1.,1.))));vec3 Lp=L-sL*T,Vp=V-sV*T;float cp=dot(Lp,Vp)*inversesqrt(dot(Lp,Lp)*dot(Vp,Vp)+1e-4);float ch=sqrt(clamp(.5+.5*cp,0.,1.));float n_=1.19/cd+.36*cd,sh=.035,B=r*r;vec3 S=vec3(0);
 {float sa=sin(-2.*sh),ca=cos(-2.*sh);float si=2.*sa*(ca*ch*sqrt(1.-sV*sV)+sa*sV);float f=.0465+.9535*pow(1.-sqrt(clamp(.5+.5*dot(V,L),0.,1.)),5.);S+=gA(B*1.41421*ch+1e-3,sL+sV-si)*.25*ch*f*vec3(.52,.44,.34);}
 {float a=1./n_,h=ch*(1.+a*(.6-.8*cp));float f=.0465+.9535*pow(1.-cd*sqrt(clamp(1.-h*h,0.,1.)),5.);vec3 Tp=pow(C,vec3(.5*sqrt(clamp(1.-h*h*a*a,0.,1.))/cd));S+=gA(B*.5+.02,sL+sV-sh)*exp(-3.65*cp-3.98)*(1.-f)*(1.-f)*Tp*bk;}
 {float f=.0465+.9535*pow(1.-cd*.5,5.);S+=gA(B*2.,sL+sV-4.*sh)*exp(17.*cp-16.78)*(1.-f)*(1.-f)*f*pow(C,vec3(.8/cd));}return max(S,0.);}
vec3 ms(vec3 L,vec3 V,vec3 T,vec3 C){vec3 n=normalize(V-T*dot(V,T));return pow(C,vec3(1.24))*.80*(dot(n,L)+1.)/(4.*PI);}
void main(){vec3 T=normalize(vT),v=normalize(uCam-vP);float s=vU.x;float fr=smoothstep(.0008,.0045,length(uCam-vP)*uPix);vec3 C=mix(${V(.43,.052,56)},${V(.58,.076,62)},smoothstep(.0,.30,s));C=mix(C,${V(.71,.074,72)},smoothstep(.30,1.,s)*.8);C*=mix(vec3(.62,.57,.52),vec3(1.22,1.20,1.16),vU.y*.35+vU.z*.65);
 T=normalize(T+(vec3(vU.y,vU.z,fract(vU.y*7.3))-.5)*.05);float sv=sunVis(vP,uSun*.8,gl_FragCoord.xy);
 // 深さ：頭の中心からの遠さと、外側の毛ほど空が見える
 vec3 n=normalize(vP-uHW);float ao=mix(.42,1.,smoothstep(.0,.35,s))*mix(.7,1.,vU.y);
 vec3 Fb=fib(uSun,v,T,C,mix(.34,.50,fr),1.0+.8*fr)*2.0;Fb*=mix(vec3(1.),vec3(1.,.72,.42),.35+.5*fr);Fb/=1.+dot(Fb,vec3(.3333))/mix(.42,.15,fr); // 逆光の透過は鋭い山なので頭打ちにする（一本が白い点に飛ぶのを防ぐ）
 vec3 c=uSunC*sv*(Fb+ms(uSun,v,T,C)*2.6);
 vec3 N=normalize(mix(normalize(v-T*dot(v,T)),n,.55));
 if(uPhoto>.5){float vis=skyVis(vP,uSkyD*.6);vec3 L=uSkyD;c+=uSkyL*PI*(fib(L,v,T,C,.42,.8)*1.2+ms(L,v,T,C)*2.2)*vis+C*C*uSkyL.g*vec3(1.,.8,.6)*(1.-vis)*.30;}else c+=C*(shE(N)*ao*.80+uSH[0]*.05);
 c+=C*uGB*.25*sat(.5-N.y*.5);o=vec4(fog(c,vP),1.);}`;
export function hair(P){const D=P.D,h=P.M.hair,U=P.U;const lo=new Float32Array(h.K*h.NG*4),disp=new Float32Array(h.K*h.NG*4),tex=new T.DataTexture(lo,h.K,h.NG,T.RGBAFormat,T.FloatType);const g0=D.hr_g,HC=new T.Vector3(...P.M.bones[4].p).add(new T.Vector3(0,.075,-.005));
  const uu={...U,uG:{value:tex},uHr:{value:new T.Vector4(h.K,.000060,.30,h.os)},uHC:{value:HC},uHW:{value:new T.Vector3()}};const mk=(segs)=>{const g=new T.InstancedBufferGeometry(),p=[],I=[];for(let j=0;j<=segs;j++)for(let k=0;k<3;k++)p.push(k*2.0943951,j/segs,0);for(let j=0;j<segs;j++)for(let k=0;k<3;k++){const a=j*3+k,b=j*3+(k+1)%3;I.push(a,b,a+3,b,b+3,a+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aC',g.attributes.position);g.setIndex(I);const at=(a,n,norm)=>new T.InstancedBufferAttribute(a,n,norm);const hi=at(D.hs_i,4);hi.gpuType=T.IntType;g.setAttribute('hi',hi);g.setAttribute('hw',at(D.hs_w,4,true));g.setAttribute('ho',at(D.hs_o,4,true));g.setAttribute('hr',at(D.hs_r,4,true));g.instanceCount=h.n;return g};
  const G=[mk(30),mk(20),mk(12),mk(7)];const it=P.add(new T.Mesh(G[1],shader({vert:HV,frag:HF,uniforms:uu})),{cast:0});const us={...uu,uHr:{value:new T.Vector4(h.K,.0002,0,h.os)}};const Gs=mk(11);const sh=P.add(new T.Mesh(Gs,shader({vert:HV,frag:'in vec3 vP,vT,vN;in vec4 vU;'+depthFrag,uniforms:us,light:false})),{dep:shader({vert:HV,frag:'in vec3 vP,vT,vN;in vec4 vU;'+depthFrag,uniforms:us,light:false}),cast:0b0011|8,main:false});
  P.hairQ=1;P.ext.push(t=>{blend(D.hr_a,h.NF,h.K*h.NG,t,h.ds,disp);for(let i=0,j=0;i<lo.length;i+=4,j+=3){lo[i]=g0[j]+disp[i];lo[i+1]=g0[j+1]+disp[i+1];lo[i+2]=g0[j+2]+disp[i+2]}tex.needsUpdate=true;uu.uHW.value.copy(HC).applyMatrix4(P.bm[4]).applyMatrix4(P.root);
    const d=P.eng.cam.position.distanceTo(uu.uHW.value);let l,n,r;if(P.photo){l=d<1.6?0:d<6?1:2;n=d<1.6?h.n:d<4?30000:d<9?14000:d<12?8000:5000;r=d<1.6?.000058:d<4?.000080:d<9?.00014:d<12?.00024:.00044}else if(d<1.8){l=1;n=17000;r=.000095}else if(d<6){l=2;n=14000;r=.000115}else if(d<12){l=2;n=3600;r=.00024}else{l=3;n=1500;r=.00042}n=Math.min(h.n,Math.round(n*P.hairQ));it.mesh.geometry=G[l];G[l].instanceCount=n;uu.uHr.value.y=r;uu.uHr.value.z=P.photo?(d<3?.16:d<4?.30:.55):d<12?.32:.5;Gs.instanceCount=P.photo?14000:Math.min(n,d<4?5000:1800);us.uHr.value.y=P.photo?.00019:d<4?.00034:.0007});P.hairU=uu;it.nm='髪';sh.nm='髪影'}
