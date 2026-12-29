// 描画の骨組み：影 3 枚（＋写真モードの空の影 1 枚）→ 本描画（HDR）→ にじみ → 現像。
// 写真モード：太陽の円盤・空の方向・画素の中の位置・レンズの上の位置・時刻を毎回ずらして撮り、平均する。
import*as T from'three';import{GL,HEAD,LIGHT}from'./glsl.js';import{V,lch,mul}from'./color.js';
export const u=GL;const dir=(az,el)=>new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
export function shader({vert,frag,uniforms={},defs='',side=T.DoubleSide,light=true,attrs=''}){return new T.RawShaderMaterial({glslVersion:T.GLSL3,side,uniforms:{...GL,...uniforms},vertexShader:HEAD+defs+'uniform mat4 viewMatrix,projectionMatrix,modelMatrix;in vec3 position;'+attrs+vert,fragmentShader:HEAD+defs+(light?LIGHT:'')+'layout(location=0) out highp vec4 o;'+frag})}
export const depthFrag='void main(){o=vec4(1.);}';
const FS='in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export const SKYF=`uniform sampler2D uCl;uniform float uClOn;
// 晴れた夕方の空：地平は桃と杏、天頂は青。太陽のまわりに黄金の光。上に、体積で解いた雲を重ねる
vec3 skyBase(vec3 d){float y=d.y,m=dot(d,uSun),h=max(y,0.);vec3 z=${V(.50,.105,262)}*.95,mid=${V(.70,.075,248)},lo=${V(.86,.070,58)},opp=${V(.76,.070,350)};float s=sat(m*.5+.5);
  vec3 hz=mix(opp,lo,smoothstep(.15,.85,s))*(.75+.9*pow(s,5.));vec3 c=mix(hz,mid,smoothstep(0.,.30,h));c=mix(c,z,smoothstep(.16,.85,h));
  c+=${V(.88,.120,68)}*(.55*pow(max(m,0.),7.)*exp(-h*2.4)+1.6*pow(max(m,0.),46.))+${V(.93,.085,82)}*3.2*pow(max(m,0.),900.);
  vec3 g=${V(.42,.045,95)}*.34;return mix(g,c,smoothstep(-.10,.0,y));}
vec3 skyRad(vec3 d){vec3 c=skyBase(d);if(uClOn>.5&&d.y>.0){vec2 q=vec2(atan(d.x,-d.z)/(2.*PI)+.5,sqrt(clamp(d.y,0.,1.)));vec4 k=textureLod(uCl,q,0.);vec3 cc=k.rgb*k.rgb*4.;c=c*(1.-k.a)+cc;}return c;}
`;
export class Engine{
  constructor(canvas,{msaa=4,dpr=1,shadow=2048,keep=true}={}){
    const r=this.r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:keep});r.autoClear=false;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.info.autoReset=false;const xf=r.getContext().getExtension('EXT_color_buffer_float');r.getContext().getExtension('EXT_color_buffer_half_float');this.F32=xf?T.FloatType:T.HalfFloatType;this.msaa=msaa;
    this.scene=new T.Scene();this.scene.matrixWorldAutoUpdate=false;this.cam=new T.PerspectiveCamera(38,1,.05,9000);this.items=[];
    this.fsq=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)));this.fsq.frustumCulled=false;this.fcam=new T.Camera();
    const pass=(frag,uniforms={},extra={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{...GL,...uniforms},vertexShader:'precision highp float;'+FS,fragmentShader:HEAD+'in vec2 uv;layout(location=0) out highp vec4 o;'+frag,...extra});this.pass=pass;
    // ---- 太陽 ----
    this.sunAz=-58*Math.PI/180;this.sunEl=13.5*Math.PI/180;this.sun=dir(this.sunAz,this.sunEl);GL.uSun.value=this.sun;this.sunCol=mul(lch(.90,.098,70),6.4);GL.uSunC.value=this.sunCol;
    // ---- 影 ----
    const sh=n=>{const t=new T.WebGLRenderTarget(n,n,{depthTexture:new T.DepthTexture(n,n,T.UnsignedIntType),colorSpace:T.NoColorSpace});t.depthTexture.compareFunction=T.LessEqualCompare;t.depthTexture.minFilter=t.depthTexture.magFilter=T.LinearFilter;return t};
    this.sm=[sh(shadow),sh(shadow),sh(shadow)];this.sms=sh(shadow);[...this.sm,this.sms].forEach(t=>r.initRenderTarget(t));this.sc=[0,1,2,3].map(()=>new T.OrthographicCamera());['uSM','uSM1','uSM2'].forEach((k,i)=>GL[k].value=this.sm[i].depthTexture);GL.uSMs.value=this.sms.depthTexture;['uSV','uSV1','uSV2','uSVs'].forEach((k,i)=>GL[k].value=new T.Matrix4());
    this.focus=new T.Vector3(0,1,0);this.fr=[2.3,42,330];
    // ---- 空 ----
    this.clouds={value:null};this.clOn={value:0};this.skyRT=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});GL.uSky.value=this.skyRT.texture;
    this.skyM=pass(SKYF+'uniform mat4 uIV;void main(){vec4 a=uIV*vec4(uv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);vec3 c=skyRad(d);float m=dot(d,uSun),dg=acos(min(m,1.))*57.29578;c+=uSunC*(7.*smoothstep(.62,.46,dg)+1.1*exp(-dg*dg/.9)+.34*exp(-dg/1.5)+.07*exp(-dg/5.));o=vec4(c,1.);}',{uIV:{value:new T.Matrix4()},uCl:this.clouds,uClOn:this.clOn});
    this.resize(canvas.clientWidth||960,canvas.clientHeight||540,dpr);
    // ---- 現像 ----
    const H=T.HalfFloatType;this.mkpost(pass);}
  mkpost(pass){this.down=pass('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1)*2.-1.;vec3 c=texture(t,uv+q*px).rgb;if(th>0.)c=min(c,vec3(40.));s+=c;}o=vec4(s*.25,1.);}',{t:{value:null},px:{value:new T.Vector2()},th:{value:0}});
    this.up=pass('uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 s=texture(t,uv).rgb*4.;for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1)*2.-1.;s+=texture(t,uv+q*px).rgb*2.;}s+=texture(t,uv+vec2(px.x*2.,0)).rgb+texture(t,uv-vec2(px.x*2.,0)).rgb+texture(t,uv+vec2(0,px.y*2.)).rgb+texture(t,uv-vec2(0,px.y*2.)).rgb;o=vec4(s/16.*k,1.);}',{t:{value:null},px:{value:new T.Vector2()},k:{value:1}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,transparent:true});
    this.accM=pass('uniform sampler2D t,h;uniform float w;void main(){vec3 a=min(texture(t,uv).rgb,vec3(60.));vec3 b=texture(h,uv).rgb;o=vec4(mix(b,a,w),1.);}',{t:{value:null},h:{value:null},w:{value:1}});
    this.toneM=pass(`uniform sampler2D t,b;uniform float ex,bl,uVig;uniform vec2 asp;
vec3 toLab(vec3 c){float l=pow(max(.4122214708*c.r+.5363325363*c.g+.0514459929*c.b,0.),1./3.),m=pow(max(.2119034982*c.r+.6806995451*c.g+.1073969566*c.b,0.),1./3.),s=pow(max(.0883024619*c.r+.2817188376*c.g+.6299787005*c.b,0.),1./3.);return vec3(.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s);}
vec3 toRgb(vec3 k){float l=k.x+.3963377774*k.y+.2158037573*k.z,m=k.x-.1055613458*k.y-.0638541728*k.z,s=k.x-.0894841775*k.y-1.291485548*k.z;l=l*l*l;m=m*m*m;s=s*s*s;return vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);}
vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec3 c=texture(t,uv).rgb;vec3 g=texture(b,uv).rgb;c=mix(c,g,bl);vec2 q=(uv-.5)*asp;c*=1.-uVig*dot(q,q);c=aces(c*ex);
  vec3 k=toLab(c);float L=k.x;L=mix(L,smoothstep(0.,1.,L),.16);L=.055+L*(.985-.055);float sh=smoothstep(.42,.05,L);k.yz+=vec2(.004,-.018)*sh;float hi=smoothstep(.72,1.,L);k.yz+=vec2(.003,.012)*hi;k.yz*=1.06;
  // 色域の外は、明るさと色相を保って彩度だけ下げる
  k.x=L;vec3 r=toRgb(k);float lo=0.,up=1.;if(min(r.r,min(r.g,r.b))<.0012||max(r.r,max(r.g,r.b))>.996){for(int i=0;i<9;i++){float m=(lo+up)*.5;vec3 z=toRgb(vec3(L,k.yz*m));if(min(z.r,min(z.g,z.b))<.0012||max(z.r,max(z.g,z.b))>.996)up=m;else lo=m;}r=toRgb(vec3(L,k.yz*lo));}
  r=clamp(r,0.,1.);r=mix(r*12.92,1.055*pow(r,vec3(1./2.4))-.055,step(.0031308,r));r+=(h21(gl_FragCoord.xy+uSeed)-.5)/255.;o=vec4(r,1.);}`,{t:{value:null},b:{value:null},ex:{value:1},bl:{value:.055},uVig:{value:.16},asp:{value:new T.Vector2(1,1)}});}
  resize(w,h,dpr=1){this.dpr=dpr;this.r.setPixelRatio(1);this.w=Math.max(2,Math.round(w*dpr));this.h=Math.max(2,Math.round(h*dpr));this.r.setSize(this.w,this.h,false);const H=T.HalfFloatType,o={type:H,colorSpace:T.NoColorSpace,depthBuffer:false};this.hdr?.dispose();this.hdr=new T.WebGLRenderTarget(this.w,this.h,{type:H,samples:this.msaa,colorSpace:T.NoColorSpace});this.mips?.forEach(m=>m.dispose());this.mips=[];let a=this.w,b=this.h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.mips.push(new T.WebGLRenderTarget(a,b,o))}this.acc?.forEach(m=>m.dispose());this.acc=null;this.cam.aspect=this.w/this.h;this.cam.updateProjectionMatrix()}
  add(mesh,{dep=null,cast=0b1111,main=true}={}){mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.updateMatrix();mesh.updateMatrixWorld(true);this.scene.add(mesh);const it={mesh,mat:mesh.material,dep,cast,main,on:true};this.items.push(it);return it}
  quad(m,rt){this.fsq.material=m;this.r.setRenderTarget(rt);this.r.render(this.fsq,this.fcam)}
  bakeSky(){// 空を立方体へ写し、球面調和に畳む
    const r=this.r,cs=new T.CubeCamera(.1,10,this.skyRT);const sc=new T.Scene();const m=new T.RawShaderMaterial({glslVersion:T.GLSL3,side:T.BackSide,uniforms:{...GL,uCl:this.clouds,uClOn:this.clOn},vertexShader:'precision highp float;uniform mat4 modelViewMatrix,projectionMatrix;in vec3 position;out vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:HEAD+'in vec3 d;layout(location=0) out highp vec4 o;'+SKYF+'void main(){o=vec4(min(skyRad(normalize(d)),vec3(9.)),1.);}'});const box=new T.Mesh(new T.BoxGeometry(4,4,4),m);sc.add(box);cs.update(r,sc);
    // 球面調和は、同じ式を小さな緯度経度の画像へ描いて読み戻して積分
    const W=64,H=32,rt=new T.WebGLRenderTarget(W,H,{type:this.F32,colorSpace:T.NoColorSpace,depthBuffer:false});const q=this.pass(SKYF+'void main(){float a=(uv.x-.5)*2.*PI,t=(1.-uv.y)*PI;vec3 d=vec3(sin(t)*sin(a),cos(t),-sin(t)*cos(a));o=vec4(min(skyRad(d),vec3(6.)),1.);}',{uCl:this.clouds,uClOn:this.clOn});this.quad(q,rt);let px=new Float32Array(W*H*4);if(this.F32===T.FloatType)r.readRenderTargetPixels(rt,0,0,W,H,px);else{const q=new Uint16Array(W*H*4);r.readRenderTargetPixels(rt,0,0,W,H,q);px=Float32Array.from(q,T.DataUtils.fromHalfFloat)}const sh=new Float32Array(27);this.skyS=[];let tot=0;
    const A=[Math.PI,2.0944,2.0944,2.0944,.7854,.7854,.7854,.7854,.7854];
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=((i+.5)/W-.5)*2*Math.PI,t=(1-(j+.5)/H)*Math.PI,x=Math.sin(t)*Math.sin(a),y=Math.cos(t),z=-Math.sin(t)*Math.cos(a),dw=Math.sin(t)*(Math.PI/H)*(2*Math.PI/W),k=(j*W+i)*4;const Y=[.282095,.488603*y,.488603*z,.488603*x,1.092548*x*y,1.092548*y*z,.315392*(3*z*z-1),1.092548*x*z,.546274*(x*x-y*y)];for(let b=0;b<9;b++)for(let c=0;c<3;c++)sh[b*3+c]+=px[k+c]*Y[b]*dw*A[b]/Math.PI;
      if(y>.02){const L=(px[k]*.3+px[k+1]*.6+px[k+2]*.1)*dw;tot+=L;this.skyS.push([x,y,z,px[k],px[k+1],px[k+2],L,dw])}}
    let c=0;for(const s of this.skyS){c+=s[6]/tot;s[8]=c}this.skyTot=tot;GL.uSH.value=sh;const g=lch(.52,.075,88);GL.uGB.value=mul(g,1.05);GL.uGB2.value=mul(lch(.45,.05,85),.0);r.setRenderTarget(null)}
  pickSky(h){let s=this.skyS;let lo=0,hi=s.length-1;while(lo<hi){const m=(lo+hi)>>1;if(s[m][8]<h)lo=m+1;else hi=m}const q=s[lo];const pdf=q[6]/this.skyTot;const k=q[7]/pdf/Math.PI;const j=()=>(Math.random()-.5)*.08;GL.uSkyD.value=new T.Vector3(q[0]+j(),Math.max(q[1]+j(),.03),q[2]+j()).normalize();GL.uSkyL.value=[q[3]*k,q[4]*k,q[5]*k]}
  lightCam(i,c,R,D,depth,name,snap=true){const cm=this.sc[i];cm.left=cm.bottom=-R;cm.right=cm.top=R;cm.near=0;cm.far=depth*2;cm.position.copy(c).addScaledVector(D,depth);cm.up.set(0,1,0);if(Math.abs(D.y)>.98)cm.up.set(1,0,0);cm.lookAt(c);cm.updateMatrixWorld(true);cm.updateProjectionMatrix();const m=new T.Matrix4().multiplyMatrices(cm.projectionMatrix,cm.matrixWorldInverse);
    if(snap){const n=this.sm[0].width;const o=new T.Vector3(0,0,0).applyMatrix4(m);const sx=Math.round(o.x*n/2)*2/n-o.x,sy=Math.round(o.y*n/2)*2/n-o.y;cm.projectionMatrix.elements[12]+=sx;cm.projectionMatrix.elements[13]+=sy;m.multiplyMatrices(cm.projectionMatrix,cm.matrixWorldInverse)}GL[name].value=m}
  shadows(sunDir){const n=this.sm[0].width;const f=new T.Vector3();this.cam.getWorldDirection(f);const c1=this.cam.position.clone().addScaledVector(new T.Vector3(f.x,f.y*.3,f.z).normalize(),this.fr[1]*.72);const c2=new T.Vector3(20,10,-110);
    const ph=GL.uPhoto.value;this.fi=(this.fi??-1)+1;const jump=!this.lp||this.lp.distanceTo(this.cam.position)>4;this.lp=this.cam.position.clone();const E=ph?[3,4]:this.every||[1,1],j2=jump||(this.lph!==ph);this.lph=ph;const due=[true,j2||this.fi%E[0]===0,j2||this.fi%E[1]===(E[1]>1?1:0)];
    if(due[0])this.lightCam(0,this.focus,this.fr[0],sunDir,60,'uSV',!ph);if(due[1])this.lightCam(1,c1,this.fr[1],sunDir,320,'uSV1',!ph);if(due[2])this.lightCam(2,c2,this.fr[2],sunDir,900,'uSV2',!ph);
    GL.uSB.value=[this.fr[0]*2/n*1.6,this.fr[1]*2/n*1.5,this.fr[2]*2/n*1.4,0];
    for(let i=0;i<3;i++)if(due[i])this.depthPass(i,this.sm[i],this.sc[i]);
    if(GL.uPhoto.value){const R=this.skyR||this.fr[0]*1.6;this.lightCam(3,this.skyC||this.focus,R,GL.uSkyD.value,this.skyDepth||120,'uSVs',false);GL.uSB.value[3]=R*2/n*1.7;this.depthPass(3,this.sms,this.sc[3])}}
  depthPass(i,rt,cam){this.beforeDepth?.(i,GL[['uSV','uSV1','uSV2','uSVs'][i]].value);for(const it of this.items){it.mesh.visible=it.on&&!it.noShadow&&!!it.dep&&!!(it.cast&(1<<i))&&!(it.skip&&it.skip(i));it.mesh.material=it.dep||it.mat;if(it.sg&&i>0&&it.mesh.visible){it.mg=it.mesh.geometry;it.mn=it.mg.instanceCount;it.mesh.geometry=it.sg(i)}}this.r.setRenderTarget(rt);this.r.clear(true,true,false);this.r.render(this.scene,cam);if(i>0)for(const it of this.items)if(it.mg){it.mesh.geometry=it.mg;it.mg.instanceCount=it.mn;it.mg=null}}
  main(rt){const c=this.cam;c.updateMatrixWorld(true);GL.uCam.value=c.position;for(const it of this.items){it.mesh.visible=it.on&&it.main;it.mesh.material=it.mat}
    this.r.setRenderTarget(rt);this.r.clear(true,true,false);const vp=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);this.skyM.uniforms.uIV.value.copy(vp).invert();
    this.fsq.material=this.skyM;this.r.render(this.fsq,this.fcam);this.r.render(this.scene,c)}
  post(src,rt=null,ex=this.exposure||1){let s=src;this.down.uniforms.th.value=1;for(const m of this.mips){this.down.uniforms.t.value=s.texture;this.down.uniforms.px.value.set(.5/s.width,.5/s.height).multiplyScalar(1);this.quad(this.down,m);s=m;this.down.uniforms.th.value=0}
    for(let i=this.mips.length-1;i>0;i--){this.up.uniforms.t.value=this.mips[i].texture;this.up.uniforms.px.value.set(1/this.mips[i].width,1/this.mips[i].height);this.up.uniforms.k.value=.85;this.quad(this.up,this.mips[i-1])}
    const t=this.toneM.uniforms;t.t.value=src.texture;t.b.value=this.mips[0].texture;t.bl.value=this.bloom??.035;t.ex.value=ex;const a=this.w/this.h;t.asp.value.set(a>1?1:a,a>1?1/a:1);this.quad(this.toneM,rt);}
  frame(){GL.uPhoto.value=0;GL.uDt.value=0;GL.uPix.value=2*Math.tan(this.cam.fov*Math.PI/360)/this.h;GL.uSun.value=this.sun;this.shadows(this.sun);this.main(this.hdr);this.post(this.hdr)}
  // 写真モード：n 枚を平均。hook(i,n) で時刻や群れをずらす。ap=レンズの半径(m)、fd=ピントの距離
  async photo(n,{ap=0,fd=8,shutter=0,onStep=null,k0=0,list=null,base=0}={}){const r=this.r;if(!this.acc||this.acc[0].width!==this.w){const o={type:this.F32,colorSpace:T.NoColorSpace,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter};this.acc=[new T.WebGLRenderTarget(this.w,this.h,o),new T.WebGLRenderTarget(this.w,this.h,o)]}
    if(!this.hdr1||this.hdr1.width!==this.w||this.hdr1.height!==this.h){this.hdr1?.dispose();this.hdr1=new T.WebGLRenderTarget(this.w,this.h,{type:T.HalfFloatType,colorSpace:T.NoColorSpace})}
    const c=this.cam,p0=c.position.clone(),q0=c.quaternion.clone(),X=new T.Vector3(1,0,0).applyQuaternion(q0),Y=new T.Vector3(0,1,0).applyQuaternion(q0);GL.uPhoto.value=1;GL.uPix.value=2*Math.tan(c.fov*Math.PI/360)/this.h;
    const ha=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
    const L=list||Array.from({length:Math.max(0,n-k0)},(_,j)=>j+k0);let kn=list?base:k0;for(const i of L){const a=ha(i+1,2),b=ha(i+1,3),e=ha(i+1,5),g=ha(i+1,7),d=ha(i+1,11);
      // 太陽の円盤（見た目 0.5 度より広い 1.1 度。薄い霞のぶん）
      const sr=.0095*Math.sqrt(e),sa=g*6.28318;const sx=new T.Vector3(0,1,0).cross(this.sun).normalize(),sy=new T.Vector3().crossVectors(this.sun,sx);const sd=this.sun.clone().addScaledVector(sx,Math.cos(sa)*sr).addScaledVector(sy,Math.sin(sa)*sr).normalize();
      this.pickSky((i*.6180339887+.31)%1);GL.uSeed.value=i;GL.uDt.value=shutter?(d-.5)*shutter:0;
      c.setViewOffset(this.w,this.h,(a-.5)*1.5,(b-.5)*1.5,this.w,this.h);
      if(ap){const lr=ap*Math.sqrt(ha(i+1,13)),la=ha(i+1,17)*6.28318,lx=Math.cos(la)*lr,ly=Math.sin(la)*lr;c.position.copy(p0).addScaledVector(X,lx).addScaledVector(Y,ly);const P=c.projectionMatrix.elements;const t=1/fd;P[8]-=lx*t*P[0];P[9]-=ly*t*P[5]}
      this.shadows(sd);this.main(this.hdr1);const m=this.accM.uniforms;m.t.value=this.hdr1.texture;m.h.value=this.acc[0].texture;m.w.value=1/(++kn);this.quad(this.accM,this.acc[1]);this.acc.reverse();c.clearViewOffset();c.position.copy(p0);
      if(onStep)await onStep(i,n)}
    GL.uPhoto.value=0;GL.uDt.value=0;this.post(this.acc[0])}
  readAcc(){const a=new Float32Array(this.w*this.h*4);this.r.readRenderTargetPixels(this.acc[0],0,0,this.w,this.h,a);return a}
  writeAcc(f){const n=this.w*this.h,a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=f[i*3];a[i*4+1]=f[i*3+1];a[i*4+2]=f[i*3+2];a[i*4+3]=1}const t=new T.DataTexture(a,this.w,this.h,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;this.accI={texture:t,width:this.w,height:this.h}}
}
