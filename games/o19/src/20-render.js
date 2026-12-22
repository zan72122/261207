/* ============================================================
   20-render  素材・光・後処理
   ============================================================ */
const col3 = a => new THREE.Color().setRGB(a[0], a[1], a[2], THREE.LinearSRGBColorSpace);
const U = {
  uT: { value: 0 }, uNd: { value: 0 }, uNI: { value: 1 }, uNC: { value: col3(ok(.92, .1, 80)) },
  uLampI: { value: 0 }, uLampC: { value: col3(ok(.82, .13, 65)) }, uHubI: { value: 0 }, uBeat: { value: 0 }, uShow: { value: 0 }, uDrag: { value: 0 }
};
const GLSL_PARS = /* glsl */`
uniform float uT, uNd, uNI, uLampI, uHubI, uBeat, uShow, uDrag; uniform vec3 uNC, uLampC;
varying vec3 vW; varying vec3 vL;
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 bumpN(vec3 N, vec3 P, float h){ vec3 dx=dFdx(P), dy=dFdy(P); float hx=dFdx(h), hy=dFdy(h); vec3 r1=cross(dy,N), r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(hx*r1+hy*r2); return normalize(abs(det)*N-g); }
`;
/* 光の針（線光源）・縁の電球・中央灯を、全素材の照明計算へ同じ式で差し込む */
const GLSL_LIGHT = /* glsl */`
{
  vec3 Nw = normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
  float rr = length(vW.xz); vec2 nd = vec2(cos(uNd),-sin(uNd));
  float ss = clamp(dot(vW.xz,nd),.6,6.1);
  vec3 L = vec3(nd.x*ss,.62,nd.y*ss)-vW; float d2=dot(L,L);
  directLight.color = uNC*uNI*smoothstep(8.2,6.2,rr)/(d2*2.1+.16);
  directLight.direction = normalize((viewMatrix*vec4(L,0.)).xyz); directLight.visible=true;
  RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  vec3 H = vec3(0.,2.1,0.)-vW; float h2=dot(H,H);
  directLight.color = uLampC*uHubI/(h2*.55+.35);
  directLight.direction = normalize((viewMatrix*vec4(H,0.)).xyz);
  RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  vec3 R = vec3(vW.x/max(rr,.01)*6., .55, vW.z/max(rr,.01)*6.)-vW; float r2=dot(R,R);
  irradiance += uLampC*uLampI*max(0.,.4+.6*dot(Nw,normalize(R)))*(1./(r2*.9+.5)+.10);
}
`;
function parkify(mat, o) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vL; ${o.inst ? 'attribute vec3 aM; attribute vec3 iC1; attribute vec3 iC2; attribute vec4 iFx; flat varying float vMid; varying float vAO; varying vec4 vFx;' : ''}`)
      .replace('#include <color_vertex>', o.inst ? `#include <color_vertex>\nvColor.rgb = color; if(aM.y>1.5) vColor.rgb*=iC2; else if(aM.y>.5) vColor.rgb*=iC1; vMid=aM.x; vAO=aM.z; vFx=iFx;` : '#include <color_vertex>')
      .replace('#include <project_vertex>', `#include <project_vertex>\n vL=position; vec4 wp4=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wp4=instanceMatrix*wp4;\n#endif\n vW=(modelMatrix*wp4).xyz;`);
    let f = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL_PARS}${o.inst ? 'flat varying float vMid; varying float vAO; varying vec4 vFx;' : ''}${o.pars || ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat bmp=0., occ=1.; int mid=-1; vec3 emi=vec3(0.);\n${o.color || ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness; ' + (o.rough || ''))
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness; ' + (o.metal || ''))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.normal || ''}`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += emi;\n${o.emit || ''}`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>\n${GLSL_LIGHT}`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=occ; reflectedLight.indirectSpecular*=mix(occ,1.,.25)*mix(1.,occ,.5); reflectedLight.directDiffuse*=mix(1.,occ,.35);`);
    if (o.final) f = f.replace('#include <opaque_fragment>', o.final);
    sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => o.key; return mat;
}
/* 万能の不透明素材：頂点に持たせた素材番号で 真鍮／木／ブリキ／磁器／布 を描き分ける */
const matUber = parkify(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: 0 }), {
  key: 'uber', inst: true,
  color: /* glsl */`
  mid=int(vMid+.5); occ=vAO; vec3 q=vL; float gr=0.;
  if(mid==1){ float n=vn(q*vec3(38.,38.,38.)); diffuseColor.rgb*=mix(vec3(.50,.36,.30),vec3(1.),smoothstep(.15,.95,occ))*(.975+.05*n); gr=n; }
  else if(mid==2){ float w=vn(q*vec3(2.,7.,7.))*4.; float g1=.5+.5*sin((q.y*34.+q.z*20.)+w*2.2); float g2=vn(q*vec3(7.,110.,110.)); gr=g1*.6+g2*.4; float fw=clamp(1.4-length(fwidth(q))*16.,0.,1.); diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.70,.60,.50),vec3(1.08,1.05,1.),gr),fw*.75+.12); bmp=gr*.0022*fw; }
  else if(mid==3){ float n=vn(q*26.); gr=n; diffuseColor.rgb*=.94+.1*n; bmp=vn(q*7.)*.004; }
  else if(mid==5){ diffuseColor.rgb*=.95+.08*vn(q*40.); }
  else if(mid==6){ diffuseColor.rgb*=.22+.7*min(1.,vFx.x); }
  else if(mid==7){ diffuseColor.rgb*=.92+.1*vn(q*vec3(4.,60.,4.)); }`,
  rough: /* glsl */`
  if(mid==0) roughnessFactor=.24; else if(mid==1) roughnessFactor=.225+.035*gr; else if(mid==2) roughnessFactor=.36+.14*(1.-gr); else if(mid==3) roughnessFactor=.27+.12*gr; else if(mid==4) roughnessFactor=.10; else if(mid==5) roughnessFactor=.88; else if(mid==7) roughnessFactor=.26; else if(mid==8) roughnessFactor=.06; else if(mid==9) roughnessFactor=.42;`,
  metal: `if(mid==1||mid==7) metalnessFactor=1.; else if(mid==3) metalnessFactor=.62;`,
  normal: `if(bmp!=0.) normal=bumpN(normal,-vViewPosition,bmp);`,
  emit: /* glsl */`
  { float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.);
    if(mid==6) totalEmissiveRadiance += vColor.rgb*(vFx.x*3.2+.04);
    if(mid==4||mid==9) totalEmissiveRadiance += diffuseColor.rgb*.05;
    if(mid==8) totalEmissiveRadiance += vColor.rgb*(.10+fr*.6+vFx.x*1.2);
    totalEmissiveRadiance += (vColor.rgb*.5+uNC*.35)*vFx.z*(.10+fr*.9); }`
});
/* ガラス：背景を透かし、屈折方向と反射方向の環境光、縁の濃さ、通過光の輝きを重ねる */
const matGlass = parkify(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .05, metalness: 0, transparent: true, side: THREE.DoubleSide, depthWrite: false }), {
  key: 'glass', inst: true, color: 'mid=9; occ=1.;', rough: 'roughnessFactor=.05;',
  final: /* glsl */`
  { vec3 V=normalize(vViewPosition); float nv=saturate(dot(normal,V)); float fr=pow(1.-nv,5.)*.96+.04, ed=pow(1.-nv,1.7);
    vec3 Rd=normalize((vec4(refract(-V,normal,.72),0.)*viewMatrix).xyz);
    vec3 env=vec3(.5);
    #ifdef ENVMAP_TYPE_PMREM
      env=textureLod(envMap,envMapRotation*Rd,1.4).rgb*envMapIntensity;
    #endif
    vec3 tint=vColor.rgb; vec3 deep=tint*tint*1.15+tint*.06;
    vec3 body=env*tint*1.2 + mix(tint*.30,deep*.55,ed)*(reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.02))*.55+.30);
    body += tint*vFx.x*(.55+1.5*ed) + tint*vFx.z*.6;
    float a=clamp(mix(.46,.95,ed)+vFx.x*.12,0.,1.)*vFx.w;
    vec3 spec=reflectedLight.directSpecular*1.6+reflectedLight.indirectSpecular*1.5;
    gl_FragColor=vec4(body*a+spec*vFx.w+totalEmissiveRadiance, a); }`
});
matGlass.blending = THREE.CustomBlending; matGlass.blendSrc = THREE.OneFactor; matGlass.blendDst = THREE.OneMinusSrcAlphaFactor; matGlass.premultipliedAlpha = false;

/* 台の床：ギヨシェ彫りの銀地に、色ガラスの七宝をかけた面 */
const matFloor = parkify(new THREE.MeshStandardMaterial({ roughness: .3, metalness: .6 }), {
  key: 'floor', pars: 'uniform vec3 uE[3];', uniforms: { uE: { value: [col3(ok(.60, .15, 5)), col3(ok(.60, .10, 190)), col3(ok(.55, .13, 292))] } },
  color: /* glsl */`
  float r=length(vW.xz), a=atan(-vW.z,vW.x); int lane = r<2.75?0:(r<4.25?1:2); vec3 base=uE[0]; if(lane==1) base=uE[1]; if(lane==2) base=uE[2];
  float rc = lane==0?2.:(lane==1?3.5:5.), n = lane==0?72.:(lane==1?126.:180.);
  float wav=sin(a*n+sin((r-rc)*25.1327)*1.05), wv2=cos((r-rc)*50.2655);
  float fw=clamp(1.3-fwidth(a*n)*.55,0.,1.)*step(abs(a),3.12);
  float edge=smoothstep(.49,.455,abs(r-rc));
  float tone=.5+.5*wav; diffuseColor.rgb=base*(.62+.13*tone*fw+.07*wv2*fw)*mix(.5,1.,edge);
  float line=smoothstep(.018,.008,abs(abs(r-rc)-.44));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.66,.25),line);
  bmp=wav*.0015*fw*edge*(1.-line);
  { float be=mod(a-uNd,6.2831853); vec2 nd=vec2(cos(uNd),-sin(uNd)); float al=dot(vW.xz,nd), pd=abs(vW.x*nd.y-vW.z*nd.x);
    float ln=step(0.,al)*(exp(-pd*pd*900.)*1.5+exp(-pd*pd*50.)*.30);
    float fan=exp(-be*2.6)*.26*smoothstep(.9,2.,r);
    emi+=(uNC*ln+mix(uNC,base*2.4,.55)*fan)*uNI; }`,
  rough: 'roughnessFactor=.27;', metal: 'metalnessFactor=.55;', normal: 'normal=bumpN(normal,-vViewPosition,bmp);'
});
/* 地板：時計のムーブメントにならった真珠模様（ペルラージュ）の地金 */
const matPlate = parkify(new THREE.MeshStandardMaterial({ roughness: .4, metalness: .75 }), {
  key: 'plate', color: /* glsl */`
  { vec2 g=vW.xz/.46; float best=-1e9; vec2 cc=vec2(0.);
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 id=floor(g)+vec2(i,j); vec2 c=id+.5+vec2(mod(id.y,2.)*.5-.25,0.); float d=length(g-c); float ord=id.y*100.+id.x; if(d<.80&&ord>best){ best=ord; cc=g-c; } }
    float rr=length(cc); float fw=clamp(1.2-fwidth(g.x)*3.,0.,1.); bmp=(sin(rr*52.)*.0016*fw+smoothstep(.80,.70,rr)*.004);
    float r=length(vW.xz); vec3 c1=${'vec3(.030,.058,.118)'}, c2=vec3(.052,.035,.105);
    diffuseColor.rgb=mix(c1,c2,smoothstep(-6.,7.,vW.x))*(1.05+.35*sin(rr*26.)*fw);
    occ=.55+.45*smoothstep(6.5,7.5,r); }`,
  rough: 'roughnessFactor=.36;', metal: 'metalnessFactor=.8;', normal: 'normal=bumpN(normal,-vViewPosition,bmp);'
});
/* ビロード */
const matVelvet = parkify(new THREE.MeshStandardMaterial({ roughness: .95 }), {
  key: 'velvet', color: `diffuseColor.rgb=vec3(.20,.018,.055)*(.8+.4*vn(vW*vec3(18.,18.,18.)));`,
  emit: `{ float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),1.5); totalEmissiveRadiance+=vec3(.10,.012,.03)*fr*(.35+uLampI*.5); }`
});

/* 環境光：工房の窓・天窓・卓上灯を描いた球を PMREM 化して、金属とガラスに映す */
function makeEnv(renderer) {
  const s = new THREE.Scene(), m = new THREE.ShaderMaterial({
    side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`varying vec3 d;
    float box(vec3 v, vec3 c, vec3 r, vec3 u, vec2 s, float soft){ float t=dot(v,c); if(t<=0.) return 0.; vec3 p=v/t-c; vec2 q=abs(vec2(dot(p,r),dot(p,u)))-s; return smoothstep(soft,-soft,max(q.x,q.y)); }
    float win(vec3 v, float az, float el, vec2 s, float soft){ vec3 c=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az)); vec3 r=normalize(cross(vec3(0,1,0),c)); vec3 u=cross(c,r); return box(v,c,r,u,s,soft); }
    void main(){ vec3 v=normalize(d); float y=v.y;
      vec3 c=mix(vec3(.16,.09,.075),vec3(.20,.21,.30),smoothstep(-.25,.35,y)); c=mix(c,vec3(.30,.27,.33),smoothstep(.3,1.,y));
      c*=.55+.45*smoothstep(-1.,.1,y);
      c+=vec3(.10,.05,.03)*smoothstep(.12,.0,abs(y+.05));
      // 大窓（左奥）：格子の入った明るい昼の光
      for(int i=0;i<3;i++) c+=vec3(7.8,6.8,5.5)*win(v,-2.45+float(i)*.27,.62,vec2(.115,.26),.02);
      // 天窓
      c+=vec3(5.4,5.2,5.4)*win(v,-1.2,1.18,vec2(.34,.17),.05);
      // 右手前の暖かい反射板と細い帯
      c+=vec3(3.6,2.1,1.35)*win(v,.45,.42,vec2(.22,.30),.10);
      c+=vec3(2.6,2.7,3.6)*win(v,1.75,.62,vec2(.50,.07),.03);
      c+=vec3(1.5,1.0,1.7)*win(v,2.6,.30,vec2(.16,.36),.08);
      // 黒布（引き締め）
      c*=1.-.75*win(v,1.2,.25,vec2(.30,.13),.12); c*=1.-.7*win(v,-.35,.55,vec2(.18,.30),.12);
      gl_FragColor=vec4(c,1.); }`
  });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 40), m));
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, .012, .1, 100); return rt.texture;
}

/* ---- 後処理：にじみ（自作ブルーム）＋ミニチュアのぼけ＋階調 ---- */
const Post = {
  init(renderer) {
    this.r = renderer; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const vs = 'varying vec2 uv0; void main(){ uv0=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
    const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.quad = new THREE.Mesh(g); this.quad.frustumCulled = false; this.sc.add(this.quad);
    this.down = mk(`varying vec2 uv0; uniform sampler2D t; uniform vec2 px; uniform float first;
      vec3 s(vec2 o){ vec3 c=min(texture2D(t,uv0+o*px).rgb,vec3(24.)); return c; }
      void main(){ vec3 a=s(vec2(-1,-1)),b=s(vec2(1,-1)),c=s(vec2(-1,1)),d=s(vec2(1,1)),e=s(vec2(0)),f=s(vec2(-2,0)),g=s(vec2(2,0)),h=s(vec2(0,-2)),i=s(vec2(0,2));
        vec3 q=(a+b+c+d)*.125+e*.25+(f+g+h+i)*.0625; gl_FragColor=vec4(q,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.bright = mk(`varying vec2 uv0; uniform sampler2D t; void main(){ vec3 c=texture2D(t,uv0).rgb; float l=max(c.r,max(c.g,c.b)); float k=smoothstep(1.3,3.4,l); gl_FragColor=vec4(c*k,1.); }`, { t: { value: null } });
    this.up = mk(`varying vec2 uv0; uniform sampler2D t,b; uniform vec2 px; uniform float w;
      vec3 s(vec2 o){ return texture2D(t,uv0+o*px).rgb; }
      void main(){ vec3 q=s(vec2(0))*4.+(s(vec2(1,0))+s(vec2(-1,0))+s(vec2(0,1))+s(vec2(0,-1)))*2.+s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)); gl_FragColor=vec4(texture2D(b,uv0).rgb+q/16.*w,1.); }`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, w: { value: .9 } });
    this.comp = mk(`varying vec2 uv0; uniform sampler2D t,b,s1,s2; uniform float exposure,bloom,asp,night,tl; uniform vec3 lift;
      vec3 tm(vec3 x){ // 色相を保ちやすい肩つきの階調
        const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
        x=A*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(B*x,0.,1.); }
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(t,uv0).rgb; float k=smoothstep(tl,1.02,uv0.y)*.9; vec3 bl=mix(texture2D(s1,uv0).rgb,texture2D(s2,uv0).rgb,smoothstep(.2,1.,k)); c=mix(c,bl,smoothstep(0.,.35,k));
        c+=texture2D(b,uv0).rgb*bloom; c*=exposure;
        vec2 q=(uv0-.5)*vec2(asp,1.)*.9; float v=dot(q,q); c*=1.-v*mix(.42,.62,night);
        c=tm(c*1.12); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.10); c=c*(1.-lift)+lift; 
        gl_FragColor=vec4(c+(h(uv0*917.)-.5)/255.,1.); }`,
      { t: { value: null }, b: { value: null }, s1: { value: null }, s2: { value: null }, exposure: { value: 1 }, bloom: { value: .15 }, asp: { value: 1.33 }, night: { value: 0 }, tl: { value: .885 }, lift: { value: new THREE.Color(.020, .014, .030) } });
  },
  size(w, h) {
    for (const t of this.all || []) t.dispose(); const o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.main = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.all = [this.main]; this.d = []; this.u = [];
    let a = w, b = h; for (let k = 0; k < 6; k++) { a = max(2, a >> 1); b = max(2, b >> 1); const t = new THREE.WebGLRenderTarget(a, b, o); this.d.push(t); this.all.push(t); }
    this.br = new THREE.WebGLRenderTarget(this.d[0].width, this.d[0].height, o); this.all.push(this.br);
    this.bd = []; a = this.d[0].width; b = this.d[0].height; for (let k = 0; k < 5; k++) { a = max(2, a >> 1); b = max(2, b >> 1); const t = new THREE.WebGLRenderTarget(a, b, o), t2 = new THREE.WebGLRenderTarget(a, b, o); this.bd.push(t); this.u.push(t2); this.all.push(t, t2); }
    this.w = w; this.h = h; this.comp.uniforms.asp.value = w / h;
  },
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.sc, this.cam); },
  render(scene, camera) {
    const r = this.r; r.setRenderTarget(this.main); r.clear(); r.render(scene, camera);
    const D = (src, dst) => { this.down.uniforms.t.value = src.texture; this.down.uniforms.px.value.set(1 / src.width, 1 / src.height); this.pass(this.down, dst); };
    D(this.main, this.d[0]); D(this.d[0], this.d[1]); D(this.d[1], this.d[2]);
    this.bright.uniforms.t.value = this.d[0].texture; this.pass(this.bright, this.br);
    let s = this.br; for (const t of this.bd) { D(s, t); s = t; }
    let up = this.bd[4]; for (let k = 3; k >= 0; k--) { this.up.uniforms.t.value = up.texture; this.up.uniforms.b.value = this.bd[k].texture; this.up.uniforms.px.value.set(1 / up.width, 1 / up.height); this.pass(this.up, this.u[k]); up = this.u[k]; }
    const c = this.comp.uniforms; c.t.value = this.main.texture; c.b.value = up.texture; c.s1.value = this.d[0].texture; c.s2.value = this.d[1].texture; this.pass(this.comp, null);
  }
};

/* ---- 部品の一括描画：毎フレーム「この部品をここへ」と積んで、種類ごとに1回で描く ---- */
const Parts = {};
class Part {
  constructor(name, geo, capn, o = {}) {
    this.name = name; this.cap = capn; this.n = 0; const b = geo.build ? geo.build() : geo; this.tris = b.index.count / 3;
    this.mesh = new THREE.InstancedMesh(b, o.mat || (o.glass ? matGlass : matUber), capn); const mk = k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(capn * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
    this.c1 = mk(3); this.c2 = mk(3); this.fx = mk(4); b.setAttribute('iC1', this.c1); b.setAttribute('iC2', this.c2); b.setAttribute('iFx', this.fx);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.castShadow = o.shadow !== false && !o.glass; this.mesh.receiveShadow = !o.glass; if (o.glass) this.mesh.renderOrder = 5; this.M = this.mesh.instanceMatrix.array; Parts[name] = this;
  }
  put(m, c1, c2, glow = 0, seed = 0, flash = 0, alpha = 1) {
    if (this.n >= this.cap) return; const i = this.n++; this.M.set(m, i * 16); const a = this.c1.array, b = this.c2.array, f = this.fx.array; a[i * 3] = c1[0]; a[i * 3 + 1] = c1[1]; a[i * 3 + 2] = c1[2]; b[i * 3] = c2[0]; b[i * 3 + 1] = c2[1]; b[i * 3 + 2] = c2[2]; f[i * 4] = glow; f[i * 4 + 1] = seed; f[i * 4 + 2] = flash; f[i * 4 + 3] = alpha;
  }
  flush() { const me = this.mesh, n = this.n; me.count = n; me.visible = n > 0; if (n) { for (const [a, k] of [[me.instanceMatrix, 16], [this.c1, 3], [this.c2, 3], [this.fx, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; } } this.n = 0; }
}
/* 行列の積み木 */
class X {
  constructor() { this.m = new Float32Array(16); this.st = []; this.id(); }
  id() { const m = this.m; m.fill(0); m[0] = m[5] = m[10] = m[15] = 1; return this; }
  push() { this.st.push(this.m.slice()); return this; } pop() { this.m.set(this.st.pop()); return this; }
  t(x, y, z) { const m = this.m; m[12] += m[0] * x + m[4] * y + m[8] * z; m[13] += m[1] * x + m[5] * y + m[9] * z; m[14] += m[2] * x + m[6] * y + m[10] * z; return this; }
  s(x, y = x, z = x) { const m = this.m; for (let k = 0; k < 3; k++) { m[k] *= x; m[4 + k] *= y; m[8 + k] *= z; } return this; }
  _r(a, i, j) { const m = this.m, s = sin(a), c = cos(a); for (let k = 0; k < 3; k++) { const p = m[i + k], q = m[j + k]; m[i + k] = p * c + q * s; m[j + k] = q * c - p * s; } return this; }
  rx(a) { return this._r(a, 4, 8); } ry(a) { return this._r(a, 8, 0); } rz(a) { return this._r(a, 0, 4); }
}
const WHITE = [1, 1, 1];

/* ---- 光の粒 ---- */
const FX = {
  N: 720, init(scene) {
    const N = this.N; this.P = new Float32Array(N * 3); this.C = new Float32Array(N * 3); this.Z = new Float32Array(N * 3); this.q = []; this.k = 0; for (let k = 0; k < N; k++) this.q.push({ l: 0, L: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, c: WHITE, ty: 0, g: 0, dr: 1, rot: 0 });
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('aC', new THREE.BufferAttribute(this.C, 3)); g.setAttribute('aZ', new THREE.BufferAttribute(this.Z, 3));
    this.m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { sc: { value: 1000 } },
      vertexShader: 'attribute vec3 aC,aZ; uniform float sc; varying vec3 c; varying vec3 z; void main(){ c=aC; z=aZ; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=aZ.x*sc/-p.z; if(aZ.x<=0.) gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader: `varying vec3 c; varying vec3 z; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p);
        if(z.y<.5){ float s=max(0.,1.-r); float st=pow(max(0.,1.-abs(p.x)),8.)*pow(max(0.,1.-abs(p.y)),1.6)+pow(max(0.,1.-abs(p.y)),8.)*pow(max(0.,1.-abs(p.x)),1.6); float a=(s*s*s*1.4+st*.8)*z.z; gl_FragColor=vec4(c*a*2.6,0.); }
        else if(z.y<1.5){ float a=smoothstep(1.,.15,r)*z.z; float li=.75+.35*(-p.y*.7-p.x*.3); gl_FragColor=vec4(c*li*a*.62,a*.62); }
        else { float R=smoothstep(.12,.0,abs(r-.82))+smoothstep(1.,.6,r)*.12; gl_FragColor=vec4(c*R*z.z*1.6,0.); } }`
    });
    this.pts = new THREE.Points(g, this.m); this.pts.frustumCulled = false; this.pts.renderOrder = 9; scene.add(this.pts);
  },
  emit(x, y, z, vx, vy, vz, L, s, c, ty = 0, g = 0, dr = .3) { const q = this.q[this.k = (this.k + 1) % this.N]; q.x = x; q.y = y; q.z = z; q.vx = vx; q.vy = vy; q.vz = vz; q.l = q.L = L; q.s = s; q.c = c; q.ty = ty; q.g = g; q.dr = dr; },
  burst(x, y, z, n, sp, c, o = {}) { for (let k = 0; k < n; k++) { const a = rnd() * TAU, u = rnd() * 1.2 - .2, r = sqrt(max(0, 1 - u * u)), v = sp * (.4 + rnd() * .7); this.emit(x, y, z, cos(a) * r * v, u * v + (o.up || 0), sin(a) * r * v, (o.life || .8) * (.6 + rnd() * .7), (o.size || .16) * (.6 + rnd() * .8), Array.isArray(c[0]) ? c[rnd() * c.length | 0] : c, o.ty || 0, o.g ?? 1.2, o.dr ?? 1.6); } },
  step(dt) { for (let k = 0; k < this.N; k++) { const q = this.q[k]; if (q.l > 0) { q.l -= dt; const d = exp(-q.dr * dt); q.vx *= d; q.vy = q.vy * d - q.g * dt; q.vz *= d; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const t = clamp(q.l / q.L), f = min(1, (1 - t) * 8) * (q.ty === 1 ? t : sqrt(t)); this.P[k * 3] = q.x; this.P[k * 3 + 1] = q.y; this.P[k * 3 + 2] = q.z; this.C[k * 3] = q.c[0]; this.C[k * 3 + 1] = q.c[1]; this.C[k * 3 + 2] = q.c[2]; this.Z[k * 3] = q.s * (q.ty === 1 ? 1.6 - t * .8 : q.ty === 2 ? 1.7 - t * 1.4 : 1); this.Z[k * 3 + 1] = q.ty; this.Z[k * 3 + 2] = f; } else this.Z[k * 3] = 0; } const a = this.geo.attributes; a.position.needsUpdate = a.aC.needsUpdate = a.aZ.needsUpdate = true; }
};
