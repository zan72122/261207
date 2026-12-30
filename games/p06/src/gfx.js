// 描画の土台。共通ユニフォーム、空の色、影2段(近・全体)、霧、仕上げ(ブルームと色調整)
import * as THREE from 'three';
import {clamp,mix,ss,lch} from './util.js';
const C3=THREE.ShaderChunk, V3=THREE.Vector3;
export const U={ uSunDir:{value:new V3(.4,.7,.5)}, uSunCol:{value:new THREE.Color()}, uZen:{value:new THREE.Color()}, uHor:{value:new THREE.Color()}, uGnd:{value:new THREE.Color()}, uGlow:{value:new THREE.Color()}, uAmb:{value:1}, uFill:{value:1}, uSee:{value:new THREE.Vector4(0,0,0,0)}, uCutA:{value:new THREE.Vector4(0,0,1,0)}, uCutB:{value:new THREE.Vector3(0,0,0)},
  uNight:{value:0}, uTime:{value:0}, uCloudT:{value:0}, uFogD:{value:.0032}, uDust:{value:1}, uGreen:{value:0}, uBlossom:{value:0}, uLampOn:{value:0}, uSh0:{value:null}, uSh1:{value:null}, uShM0:{value:new THREE.Matrix4()}, uShM1:{value:new THREE.Matrix4()}, uShOn:{value:1}, uHero:{value:new V3()}, uPL:{value:[0,1,2,3].map(()=>new THREE.Vector4(0,-99,0,1))}, uPC:{value:[0,1,2,3].map(()=>new THREE.Color(0,0,0))} };
export const COMMON=/*glsl*/`
uniform vec3 uSunDir,uSunCol,uZen,uHor,uGnd,uGlow,uHero; uniform vec4 uSee,uCutA; uniform vec3 uCutB; uniform float uFill,uAmb,uNight,uTime,uFogD,uDust,uGreen,uBlossom,uLampOn,uShOn;
uniform vec4 uPL[4]; uniform vec3 uPC[4]; uniform highp sampler2DShadow uSh0,uSh1; uniform mat4 uShM0,uShM1;
vec3 skyEnv(vec3 d,float rough){ float y=d.y; float h=1.-abs(y); vec3 up=mix(uZen,uHor,smoothstep(.0,1.,pow(h,mix(3.,1.4,rough)))); vec3 c=mix(uGnd,up,smoothstep(-.22-.5*rough,.10+.5*rough,y)); float s=max(dot(d,uSunDir),0.); c+=uSunCol*pow(s,mix(220.,5.,sqrt(rough)))*mix(1.2,.05,rough)*step(0.,uSunDir.y+.1); return c*uAmb; }
vec3 skyIrr(vec3 n){ float t=n.y*.5+.5; vec3 c=mix(uGnd,mix(uHor,uZen,smoothstep(.35,1.,t)*.74),smoothstep(0.,.75,t)); c+=uGlow*.35*max(dot(n,normalize(uSunDir*vec3(1.,.25,1.))),0.); return c*uAmb*uFill*3.14159265; }
float shTap(highp sampler2DShadow m,vec3 c,float r){ vec2 t=vec2(r)/2048.; float s=texture(m,c)*.28; s+=texture(m,c+vec3(t.x,t.y*.4,0.))*.18; s+=texture(m,c+vec3(-t.x*.4,t.y,0.))*.18; s+=texture(m,c+vec3(-t.x,-t.y*.4,0.))*.18; s+=texture(m,c+vec3(t.x*.4,-t.y,0.))*.18; return s; }
float sunShadow(vec3 wp,vec3 wn){ if(uShOn<.5)return 1.; float nl=clamp(dot(wn,uSunDir),0.,1.); vec3 p=wp+wn*(.035+.05*(1.-nl)); vec3 c=(uShM0*vec4(p,1.)).xyz; vec3 e=abs(c-.5); float m=max(e.x,e.y); float s1=1.; if(m>.42){ vec3 q=(uShM1*vec4(wp+wn*(.16+.2*(1.-nl)),1.)).xyz; vec3 f=abs(q-.5); if(max(f.x,f.y)<.495&&q.z<1.)s1=shTap(uSh1,q,1.3); if(m>=.49)return s1; } float s0=shTap(uSh0,c,1.5); return mix(s0,s1,smoothstep(.42,.49,m)); }
vec3 ptLights(vec3 wp,vec3 wn){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec3 d=uPL[i].xyz-wp; float q=dot(d,d),r=uPL[i].w; float a=clamp(1.-q/(r*r),0.,1.); c+=uPC[i]*a*a*(.25+.75*max(dot(wn,d)*inversesqrt(q+.01),0.))/(1.+q*.35); }
 if(uNight>.01){ /* 塔の砂の光。夜は町でいちばん大きな灯り。テラスの縁より下は影になる */ vec3 d=vec3(0.,18.5,0.)-wp; float q=dot(d,d),r=max(length(wp.xz),.01); float vs=wp.y>9.6||r<10.6?1.:smoothstep(7.5,12.5,wp.y+(18.5-wp.y)*(r-10.6)/r); c+=uNight*vec3(1.,.56,.20)*vs*1.6*(.22+.78*max(dot(wn,d)*inversesqrt(q+.01),0.))/(1.+q*.0042); } return c; }
vec3 fogColor2(vec3 d){ float s=max(dot(d,uSunDir),0.); return uHor*1.02+uGlow*(pow(s,6.)*.55+pow(s,40.)*.5); }
vec3 applyFog(vec3 c,vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v); float h=exp(-max(wp.y,0.)*.012); float f=1.-exp(-pow(d*uFogD*h,1.35)); return mix(c,fogColor2(v/max(d,.001))*uAmb,clamp(f,0.,.96)); }
`;
C3.fog_pars_vertex='varying vec3 vWPos;';
C3.fog_vertex=`{ vec4 q_=vec4(transformed,1.);
#ifdef USE_INSTANCING
 q_=instanceMatrix*q_;
#endif
 vWPos=(modelMatrix*q_).xyz; }`;
C3.fog_pars_fragment='varying vec3 vWPos;\n'+COMMON;
C3.fog_fragment='{ vec3 q_=gl_FragColor.rgb; float s_=q_.r+q_.g+q_.b; if(isnan(s_)||isinf(s_))q_=vec3(.05); gl_FragColor.rgb=applyFog(clamp(q_,0.,24.),vWPos); }';
C3.lights_fragment_begin=C3.lights_fragment_begin
 .replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight ); directLight.color*=sunShadow(vWPos,normalize(inverseTransformDirection(vNormal,viewMatrix)));')
 .replace('vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );','vec3 nW_=inverseTransformDirection(normal,viewMatrix); vec3 pL_=ptLights(vWPos,nW_); vec3 irradiance = skyIrr(nW_)+pL_*3.14159;')
 .replace('vec3 radiance = vec3( 0.0 );','vec3 radiance = skyEnv(reflect(normalize(vWPos-cameraPosition),nW_),material.roughness);');
// 材質へ共通ユニフォームを差し込む。edit(shader) で個別の改造を足す
export function patch(m,edit,key=''){ m.fog=true; m.onBeforeCompile=(s)=>{ Object.assign(s.uniforms,U,m.userData.u||{}); if(edit)edit(s); }; m.customProgramCacheKey=()=>'p'+key; return m; }

// ---- 砂の量 S から空の色を決める（L1: 砂＝光＝時刻） ----
const K=[ // S, 仰角, 方位, 太陽色, 天頂, 水平線, 地面の照り返し, 太陽のにじみ, 強さ, 環境
 [0.00,-14,2.95,[.60,.05,275],[.37,.090,262],[.50,.070,258],[.33,.045,262],[.24,.05,280],.0,1.08],
 [0.10,-3,2.86,[.74,.075,50],[.45,.095,262],[.62,.058,300],[.40,.046,268],[.64,.11,40],.24,1.0],
 [0.22,7,2.72,[.82,.115,60],[.60,.080,275],[.84,.092,58],[.57,.055,50],[.76,.14,57],2.7,1.0],
 [0.45,20,2.40,[.90,.085,77],[.70,.085,250],[.90,.060,84],[.68,.055,72],[.80,.10,77],3.6,1.05],
 [0.72,37,1.90,[.96,.045,87],[.72,.100,246],[.93,.032,215],[.74,.045,80],[.70,.05,85],3.9,1.05],
 [1.00,50,1.30,[.98,.032,92],[.73,.108,244],[.94,.034,220],[.77,.045,82],[.60,.04,90],4.1,1.1]];
const _c=new THREE.Color();
export function setSky(S){ S=clamp(S); let i=0; while(i<K.length-2&&S>K[i+1][0])i++; const a=K[i],b=K[i+1],t=ss(0,1,clamp((S-a[0])/(b[0]-a[0]))),t1=clamp((S-a[0])/(b[0]-a[0])); const el=mix(a[1],b[1],t1)*Math.PI/180,az=mix(a[2],b[2],t1); const col=(k,o)=>{ const p=lch(...a[k]),q=lch(...b[k]); o.setRGB(mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t),THREE.LinearSRGBColorSpace); };
  const night=1-ss(.02,.2,S); U.uNight.value=night; col(4,U.uZen.value); col(5,U.uHor.value); col(6,U.uGnd.value); col(7,U.uGlow.value); let I=mix(a[8],b[8],t);
  const sun={dir:new V3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)),night}; col(3,U.uSunCol.value);
  if(S<.11){ // 月明かりへ受け渡す
    const k=1-ss(.045,.11,S); if(S<.075){ const e=38*Math.PI/180,z=1.05; U.uSunDir.value.set(Math.cos(z)*Math.cos(e),Math.sin(e),Math.sin(z)*Math.cos(e)); const m=lch(.80,.055,262); U.uSunCol.value.setRGB(m[0],m[1],m[2],THREE.LinearSRGBColorSpace); I=.95*(1-ss(.045,.075,S)); } else { U.uSunDir.value.copy(sun.dir); if(U.uSunDir.value.y<.05)U.uSunDir.value.y=.05; U.uSunDir.value.normalize(); I*=ss(.075,.11,S); } }
  else { U.uSunDir.value.copy(sun.dir); if(U.uSunDir.value.y<.06){ U.uSunDir.value.y=.06; U.uSunDir.value.normalize(); } }
  U.uFill.value=1+.62*ss(.03,.16,S)*(1-ss(.34,.62,S))+.18*(1-ss(.03,.16,S)); U.uAmb.value=mix(a[9],b[9],t); sun.I=I; sun.real=sun.dir; return sun; }

// ---- 影: 深度テクスチャ＋比較サンプラ。近(毎フレーム) と 全体(太陽が動いた時だけ) ----
export class Shadows{ constructor(r,size=2048){ this.r=r; this.leaf={value:null}; const mk=()=>{ const d=new THREE.DepthTexture(size,size,THREE.UnsignedIntType); d.compareFunction=THREE.LessEqualCompare; d.minFilter=d.magFilter=THREE.LinearFilter; const t=new THREE.WebGLRenderTarget(size,size,{depthTexture:d,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false}); return t; };
    this.rt=[mk(),mk()]; this.cam=[new THREE.OrthographicCamera(-1,1,1,-1,1,300),new THREE.OrthographicCamera(-1,1,1,-1,1,420)]; for(const c of this.cam)c.layers.set(1); this.cam[1].layers.enable(2); this.R=[27,84]; this.size=size;
    this.mat=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide}); this.mat.polygonOffset=true; this.mat.polygonOffsetFactor=1.6; this.mat.polygonOffsetUnits=2; this.mat.onBeforeCompile=(s)=>{ s.uniforms.tLf=this.leaf; s.vertexShader='attribute vec4 aux; varying vec3 vSu;\n'+s.vertexShader.replace('#include <fog_vertex>','vSu=vec3(uv,aux.x);'); s.fragmentShader='uniform highp sampler2DArray tLf; varying vec3 vSu; void main(){ if(vSu.z>18.5&&vSu.z<20.5&&texture(tLf,vSu).a<.4)discard; gl_FragColor=vec4(1.); }'; }; this.mat.fog=false;
    U.uSh0.value=this.rt[0].depthTexture; U.uSh1.value=this.rt[1].depthTexture; this.last=new V3(); this.dirty=true; this.n=0; this.farAge=99; this.calls=0; this.tris=0; }
  fit(i,c){ const cam=this.cam[i],R=this.R[i],d=U.uSunDir.value; cam.left=-R;cam.right=R;cam.top=R;cam.bottom=-R; cam.near=1; cam.far=i?420:260; cam.position.copy(c).addScaledVector(d,i?200:120); cam.up.set(0,1,0); cam.lookAt(c); cam.updateMatrixWorld(); // 画素に吸着してちらつきを抑える
    const px=2*R/this.size,m=cam.matrixWorldInverse.copy(cam.matrixWorld).invert(),p=new V3(0,0,0).applyMatrix4(m); const ox=(Math.round(p.x/px)*px-p.x),oy=(Math.round(p.y/px)*px-p.y); cam.left-=ox;cam.right-=ox;cam.top-=oy;cam.bottom-=oy; cam.updateProjectionMatrix();
    const B=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1); (i?U.uShM1:U.uShM0).value.multiplyMatrices(B,cam.projectionMatrix).multiply(cam.matrixWorldInverse); }
  update(scene,focus,every=1){ const r=this.r; this.n++; this.farAge++; const d=U.uSunDir.value; const list=[]; if(this.n%every===0||this.dirty)list.push(0); if(this.dirty||(this.last.distanceTo(d)>.012&&this.farAge>=2)||this.farAge>600){ list.push(1); this.last.copy(d); this.dirty=false; this.farAge=0; } if(!list.length)return;
    const om=scene.overrideMaterial,bg=scene.background,fog=scene.fog; scene.fog=null; scene.overrideMaterial=this.mat; for(const i of list){ this.fit(i,i?new V3(0,4,0):focus); r.setRenderTarget(this.rt[i]); r.clear(); r.render(scene,this.cam[i]); } scene.overrideMaterial=om; scene.fog=fog; r.setRenderTarget(null); } }

// ---- 仕上げ ----
const VS='varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Post{ constructor(r){ this.r=r; this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); this.q.frustumCulled=false; this.s=new THREE.Scene(); this.s.add(this.q); this.c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const M=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
    this.down=M(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); vec3 s=min(texture2D(t,vUv+o*px).rgb,vec3(12.)); float l=max(s.r,max(s.g,s.b)); if(!(l>=0.)){ s=vec3(0.); l=0.; } float k=th>0.?1./(1.+.35*l):1.; w+=k; c+=s*k*(th>0.?smoothstep(th,th+1.1,l):1.); } gl_FragColor=vec4(c/w,1.); }`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}});
    this.up=M(`varying vec2 vUv; uniform sampler2D t,b; uniform vec2 px; uniform float k; void main(){ vec3 c=texture2D(t,vUv+px*vec2(-1,-1)).rgb+texture2D(t,vUv+px*vec2(1,-1)).rgb+texture2D(t,vUv+px*vec2(-1,1)).rgb+texture2D(t,vUv+px*vec2(1,1)).rgb+2.*(texture2D(t,vUv+px*vec2(1.4,0)).rgb+texture2D(t,vUv-px*vec2(1.4,0)).rgb+texture2D(t,vUv+px*vec2(0,1.4)).rgb+texture2D(t,vUv-px*vec2(0,1.4)).rgb); gl_FragColor=vec4(c/12.*k+texture2D(b,vUv).rgb,1.); }`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()},k:{value:1}});
    this.fin=M(`varying vec2 vUv; uniform sampler2D t,b; uniform float uExp,uSat,uVig,uFlash,uAsp; uniform vec3 uTint; 
      vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
      void main(){ vec3 c=texture2D(t,vUv).rgb; vec3 g=texture2D(b,vUv).rgb; c+=g*.62; c*=uExp*uTint; vec2 p=(vUv-.5)*vec2(uAsp,1.); c*=1.-uVig*smoothstep(.25,1.05,length(p)); c=aces(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat); c=c+vec3(.010,.006,.020)*(1.-l); c=mix(c,vec3(1.,.93,.76),uFlash); c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; gl_FragColor=vec4(c,1.); }`,{t:{value:null},b:{value:null},uExp:{value:.90},uSat:{value:1.14},uVig:{value:.26},uFlash:{value:0},uAsp:{value:1.33},uTint:{value:new THREE.Color(1,1,1)}}); this.fin.toneMapped=false; this.rt=null; }
  size(w,h){ const o={type:THREE.HalfFloatType,generateMipmaps:false,depthBuffer:false}; for(const t of[this.rt,...(this.m||[]),...(this.u||[])])t&&t.dispose(); this.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4,generateMipmaps:false}); this.m=[];this.u=[]; let a=w>>1,b=h>>1; for(let i=0;i<5;i++){ a=Math.max(4,a>>(i?1:0));b=Math.max(4,b>>(i?1:0)); this.m.push(new THREE.WebGLRenderTarget(a,b,o)); this.u.push(new THREE.WebGLRenderTarget(a,b,o)); } this.fin.uniforms.uAsp.value=w/h; }
  pass(m,rt){ this.q.material=m; this.r.setRenderTarget(rt); this.r.render(this.s,this.c); }
  run(){ let src=this.rt; const d=this.down.uniforms,u=this.up.uniforms; this.m.forEach((t,i)=>{ d.t.value=src.texture; d.px.value.set(.5/t.width,.5/t.height); d.th.value=i?0:1.05; this.pass(this.down,t); src=t; }); let up=this.m[4]; for(let i=3;i>=0;i--){ u.t.value=up.texture; u.b.value=this.m[i].texture; u.px.value.set(1/up.width,1/up.height); u.k.value=.92; this.pass(this.up,this.u[i]); up=this.u[i]; } this.fin.uniforms.t.value=this.rt.texture; this.fin.uniforms.b.value=up.texture; this.pass(this.fin,null); } }
