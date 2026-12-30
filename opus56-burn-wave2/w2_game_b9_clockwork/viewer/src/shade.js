// shade.js — 全ての材質が共有する光と色の約束。
// 画面の下書き（MSAA 付き RGBA8）には「符号化した光」e = sqrt(x/(x+1))、x = 1.3 * 線形の放射輝度、を書く。
// 仕上げ（post.js）が 3D の色表（元作品の現像と OKLCH の調整をそのまま表にした物）で表示色へ変える。
import * as THREE from 'three';
// 一つの物を全材質が指す：値を書き換えれば全部に届く
export const U = {
  uMass: { value: null }, uCut: { value: new THREE.Vector4() }, uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uSunDir: { value: new THREE.Vector3(0.6455, 0.489, 0.5868).normalize() },
  uSunE: { value: new THREE.Vector3(4.0589, 2.9528, 1.7349) },      // 太陽の照度（線形）
  uSkyUp: { value: new THREE.Vector3(0.364, 0.532, 0.840) },   // 上向きの面が受ける空の光 / π（＝白い面の放射輝度）
  uSkyDn: { value: new THREE.Vector3(0.30, 0.27, 0.22) },   // 下向きの面が受ける照り返し / π
  uEnv: { value: null },                                     // 環境画（正距円筒・e 符号化・ぼかし段つき、幅 512）
  uShS: { value: null }, uShSM: { value: new THREE.Matrix4() }, // 庭の影（めったに描き直さない）
  uShD: { value: null }, uShDM: { value: new THREE.Matrix4() }, uShPM: { value: new THREE.Matrix4() }, uFoot: { value: new THREE.Vector4(0, -99, 0, 0) }, // 動く人・蝶の影（毎コマ）
  uShOn: { value: new THREE.Vector2(1, 1) },
  uHaze: { value: new THREE.Vector4(0, 40, 60, 0) },        // x: 朝もやの濃さ 0..1, y: 地表の厚み, z: 始まる距離
  uMist: { value: new THREE.Vector3(0.86, 0.80, 0.74) }, uGrade: { value: new THREE.Vector4(1, 1, 1, 0) }, // rgb: 時刻の色
};
export const COMMON_V = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 viewMatrix, projectionMatrix; uniform float uTime; uniform vec3 uCam;
`;
export const COMMON_F = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform vec4 uCut; uniform float uTime; uniform vec3 uCam, uSunDir, uSunE, uSkyUp, uSkyDn, uMist; uniform vec4 uHaze, uGrade; uniform vec2 uShOn;
uniform sampler2D uEnv, uShS, uShD; uniform mat4 uShSM, uShDM, uShPM; uniform vec4 uFoot;
layout(location=0) out vec4 outC;
vec3 encE(vec3 x){x=max(x,0.)*1.3;return sqrt(x/(x+1.));}
vec3 decE(vec3 e){e=min(e*e,vec3(.9965));return e/(1.-e)/1.3;}
float hash12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float shTap(sampler2D t,vec3 q,float b){return step(q.z-b,texture(t,q.xy).r);}
// 目と姫のあいだに来た物を点々に透かす。目のすぐ前の葉も消す
void cutAway(vec3 p){vec3 a=p-uCam;float k=smoothstep(.45,1.15,length(a));if(uCut.w>0.){vec3 t=uCut.xyz-uCam;float L=length(t);t/=L;float x=dot(a,t);if(x>0.&&x<L-.5){float r=length(a-t*x),R=mix(.40,.95,x/L);k=min(k,mix(1.,smoothstep(R*.55,R,r),uCut.w*smoothstep(L-.5,L-.9,x)));}}
  if(k<.999&&k<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}
// 影：四点を滑らかに混ぜる
float shPcf(sampler2D t,vec3 q,float b){vec2 s=vec2(textureSize(t,0));vec2 u=q.xy*s-.5,f=fract(u);u=(floor(u)+.5)/s;vec2 d=1./s;vec4 v=vec4(texture(t,u).r,texture(t,u+vec2(d.x,0.)).r,texture(t,u+vec2(0.,d.y)).r,texture(t,u+d).r);v=step(vec4(q.z-b),v);return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
float shSoft(sampler2D t,vec3 q,float b,float r){vec2 d=r/vec2(textureSize(t,0));return (shPcf(t,q+vec3(-d.x,-d.y*.4,0.),b)+shPcf(t,q+vec3(d.x*.4,-d.y,0.),b)+shPcf(t,q+vec3(d.x,d.y*.4,0.),b)+shPcf(t,q+vec3(-d.x*.4,d.y,0.),b))*.25;}
float sunStatic(vec3 p,vec3 n){if(uShOn.x<.5)return 1.;vec4 q=uShSM*vec4(p+n*.05,1.);vec3 c=q.xyz*.5+.5;if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.)return 1.;return shSoft(uShS,c,.0007,1.2);}
float sunBox(mat4 M,vec3 p,float ox,float b,float r){vec3 c=(M*vec4(p,1.)).xyz*.5+.5;vec2 e=abs(c.xy-.5)*2.;float k=smoothstep(.995,.86,max(e.x,e.y));if(k<=0.||c.z>1.)return 1.;return mix(1.,shSoft(uShD,vec3(c.x*.5+ox,c.y,c.z),b,r),k);}
float sunDyn(vec3 p,vec3 n){if(uShOn.y<.5)return 1.;return min(sunBox(uShDM,p+n*.008,0.,.0008,2.2),sunBox(uShPM,p+n*.012,.5,.0007,1.4));}
// 姫の足もとの、日陰でも消えない淡い影
float footAO(vec3 p,vec3 n){vec3 d=p-uFoot.xyz;float q=dot(d.xz,d.xz);if(q>1.4||uFoot.w<=0.)return 1.;return 1.-uFoot.w*exp(-q*6.5)*smoothstep(.45,.0,abs(d.y))*clamp(n.y,0.,1.);}
vec2 envUv(vec3 d){return vec2(atan(d.x,-d.z)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);}
// 広場の床を映す向きは、写した点と映す点のずれを直す（環境画は (0,2.2,-3) から写した）
vec3 gP=vec3(0.,1e4,0.);float gW=0.;
vec3 envFix(vec3 d){gW=0.;if(gP.y<50.&&gP.y>.0&&d.y<-.03){vec3 h=gP-d*(gP.y/d.y);float w=smoothstep(9.8,8.6,length(h.xz));gW=w;if(w>0.)d=normalize(mix(d,normalize(h-vec3(0.,2.2,-3.)),w));}return d;}
vec3 envRad(vec3 d,float rough){return decE(textureLod(uEnv,envUv(d),sqrt(clamp(rough,0.,1.))*6.5).rgb);}
vec3 ambient(vec3 n){return mix(uSkyDn,uSkyUp,n.y*.5+.5);}
// 朝もやの色：地平は日に染まった桃色、上へ行くほど青い
vec3 mistC(float y){return uMist*mix(vec3(1.17,.955,.83),vec3(.76,.97,1.20),smoothstep(-.03,.34,y));}
// 元作品の空気遠近（60 m から）＋ゲームの朝もや
vec3 air(vec3 c,vec3 p){vec3 v=p-uCam;float D=length(v);float h=max(0.,D-60.);vec3 tr=exp(-vec3(.80,1.,1.28)*(h*.5/5200.));vec3 sk=uMist*vec3(.80,.93,1.12);c=c*tr+sk*(1.-tr);
  if(uHaze.x>.001){float y0=max(uCam.y,-2.),y1=p.y,H=uHaze.y;float dy=y1-y0;float k=abs(dy)<.05?exp(-y0/H):H*(exp(-y0/H)-exp(-max(y1,-6.)/H))/dy;float t=uHaze.x*max(0.,D-uHaze.z*.12)*k*.0088;vec3 w=vec3(.90,1.,1.10);vec3 a=exp(-w*t);vec3 sd=normalize(v);float s=pow(max(dot(sd,uSunDir),0.),4.);c=c*a+(mistC(normalize(v).y)+vec3(.50,.34,.16)*s)*(1.-a);}
  return c*uGrade.rgb;}
// 遠景の絵には空気遠近が焼き込んであるので、朝もやだけを足す
void putFar(vec3 c,vec3 p){vec3 v=p-uCam;float D=length(v);if(uHaze.x>.001){float y0=max(uCam.y,-2.),y1=p.y,H=uHaze.y;float dy=y1-y0;float k=abs(dy)<.05?exp(-y0/H):H*(exp(-y0/H)-exp(-max(y1,-6.)/H))/dy;float t=uHaze.x*max(0.,D-uHaze.z*.12)*k*.0088;vec3 w=vec3(.90,1.,1.10);vec3 a=exp(-w*t);float s=pow(max(dot(normalize(v),uSunDir),0.),4.);c=c*a+(mistC(normalize(v).y)+vec3(.50,.34,.16)*s)*(1.-a);}vec3 e=encE(c*uGrade.rgb);outC=vec4(e+(hash12(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.,1.);}
void put(vec3 c,vec3 p){vec3 e=encE(air(c,p));outC=vec4(e+(hash12(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.,1.);}
// 金属・塗り物の実時間の陰影（歯車、姫の飾り、鍵）
vec3 pbr(vec3 alb,float rough,float metal,vec3 n,vec3 v,vec3 amb,float sun){float nv=max(dot(n,v),.02),nl=max(dot(n,uSunDir),0.);vec3 h=normalize(v+uSunDir);float nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);float a=max(rough*rough,.004),a2=a*a;float d=nh*nh*(a2-1.)+1.;float D=min(a2/(3.14159*d*d),60.);float k=a*.5;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 f0=mix(vec3(.04),alb,metal);vec3 F=f0+(1.-f0)*pow(1.-vh,5.);vec3 c=(alb*(1.-metal)*.31831+F*(D*G))*uSunE*(nl*sun);
  vec3 r=reflect(-v,n);float hz=clamp(1.+r.y*1.4,.25,1.);r=envFix(r);hz=mix(hz,1.,gW*.9);vec3 Fe=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);float ao=clamp(dot(amb,vec3(.33))/max(.001,dot(ambient(n),vec3(.33))),0.,1.3);vec3 st=alb/max(max(alb.r,alb.g),max(alb.b,.02));c+=alb*(1.-metal)*amb+envRad(r,rough)*Fe*mix(min(1.,ao*1.25+.10),1.,gW*.7)*hz*mix(vec3(1.),mix(st,vec3(1.),min(1.,ao*1.1+.35+gW)),metal);return c;}
// 旋盤で挽いた面：溝は円周に走るので、映り込みは半径の向きへ扇形に伸びる
vec3 brushed(vec3 alb,float rough,vec3 n,vec3 v,vec3 rd,vec3 amb,float sun){vec3 tg=cross(n,rd);float nl=max(dot(n,uSunDir),0.),nv=max(dot(n,v),.03);vec3 h=normalize(v+uSunDir);float a=max(rough*rough,.012),ar=min(1.,a*2.6+.05),at=max(.02,a*.45);float hr=dot(h,rd)/ar,ht=dot(h,tg)/at,hn=dot(n,h);float q=hr*hr+ht*ht+hn*hn;float D=min(.3183/(ar*at*q*q),40.);vec3 F=alb+(1.-alb)*pow(1.-max(dot(v,h),0.),5.);vec3 c=F*D*uSunE*(nl*sun)/(4.*max(nv,.12)*max(nl,.12)+.02)*.9;
  float ao=clamp(dot(amb,vec3(.33))/max(.001,dot(ambient(n),vec3(.33))),0.,1.3);vec3 e=vec3(0.);float w=.42*sqrt(rough);for(int i=-1;i<=1;i++){vec3 m=normalize(n+rd*(float(i)*w));vec3 r=reflect(-v,m);if(dot(r,n)<0.)r=reflect(r,n);e+=envRad(r,rough*.85);}e*=.3333;vec3 st=alb/max(max(alb.r,alb.g),max(alb.b,.02));vec3 Fe=alb+(max(vec3(1.-rough),alb)-alb)*pow(1.-nv,5.);return c+e*1.22*Fe*min(1.,ao*1.25+.10)*mix(st,vec3(1.),min(1.,ao*1.1+.35));}
`;
export function mat(o) {
  const u = Object.assign({}, U, o.uniforms || {});
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: COMMON_V + o.vs, fragmentShader: COMMON_F + (o.fs || ''), side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, defines: o.defines || {} });
  if (o.a2c) m.alphaToCoverage = true;
  if (o.blending) m.blending = o.blending;
  return m;
}
