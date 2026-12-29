/* ============================================================
   部品 02  Materials  ─ 質感（汎用）
     PARTS.soft({color, sss, sssTint, fuzz, rough, grain, ...})  … やわらかい物の質感（生地・ぬいぐるみ・粘土）
         sss  0..1 … 光が中に染みる量   fuzz 0..1 … ふちの毛羽立ち   grain … 表面の細かな凹凸
     PARTS.breadMaterial({normal, mask})  … 生地→焼き色まで 1 つの数 bake(0..1.3) で変わるパンの質感（InstancedMesh 用）
     PARTS.solid({color, rough, metal})   … つやのある固い物
   どれも MeshStandardMaterial を土台にするので、影・環境光・トーンマップはそのまま効く。
   ============================================================ */
{
  /* 画面全体に共通：ごく弱い周辺減光。トーンマップの直前に掛けるので追加の描画パスが要らない */
  PARTS.view = { res: { value: new THREE.Vector2(1, 1) }, vig: { value: .22 }, tint: { value: new THREE.Color(1, 1, 1) } };
  const NOISE = /* glsl */`
    float pHash(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
    float pNoise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(mix(pHash(i),pHash(i+vec3(1,0,0)),f.x),mix(pHash(i+vec3(0,1,0)),pHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(pHash(i+vec3(0,0,1)),pHash(i+vec3(1,0,1)),f.x),mix(pHash(i+vec3(0,1,1)),pHash(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
  const add = (src, key, code, where = 'after') => { const k = `#include <${key}>`; if (!src.includes(k)) throw new Error('chunk ' + key); return src.replace(k, where === 'after' ? k + '\n' + code : where === 'before' ? code + '\n' + k : code); };
  /* 全素材共通の差し込み。opt.wrap で光の回り込み、opt.noIBL で「焼き込み済みなので環境の拡散光を足さない」 */
  const common = (sh, opt = {}) => {
    sh.uniforms.uRes = PARTS.view.res; sh.uniforms.uVig = PARTS.view.vig; sh.uniforms.uTint = PARTS.view.tint;
    let f = sh.fragmentShader;
    f = f.replace('#include <common>', `#include <common>\nuniform vec2 uRes; uniform float uVig; uniform vec3 uTint;\nfloat gWrap=0.; vec3 gSSS=vec3(0.);${NOISE}`);
    let pars = THREE.ShaderChunk.lights_physical_pars_fragment;
    if (opt.wrap) pars = pars.replace('reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );', `reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
      { float n0=dot(geometryNormal,directLight.direction); float w=saturate((n0+gWrap)/(1.+gWrap)); reflectedLight.directDiffuse += max(w*w*.9-dotNL,0.)*directLight.color*gSSS*diffuseBRDF; }`);
    f = f.replace('#include <lights_physical_pars_fragment>', pars);
    if (opt.noIBL) f = f.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('irradiance += getIBLIrradiance( geometryNormal );', ''));
    f = add(f, 'tonemapping_fragment', `{ vec2 q=gl_FragCoord.xy/uRes-.5; gl_FragColor.rgb*=uTint*(1.-uVig*smoothstep(.12,.75,dot(q,q)*1.35)); }`, 'before');
    sh.fragmentShader = f; return sh;
  };
  PARTS.shaderPatch = { common, add, NOISE };

  PARTS.solid = ({ color = PARTS.oklch(.8, .05, 80), rough = .5, metal = 0, ...o } = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o }); m.onBeforeCompile = sh => common(sh); m.customProgramCacheKey = () => 'solid'; return m; };

  PARTS.soft = ({ color = PARTS.oklch(.92, .04, 85), rough = .65, sss = .5, sssTint = PARTS.oklch(.78, .12, 55), fuzz = 0, grain = .15, grainScale = 60, ao = true, hook, key = '', ...o } = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: rough, ...o });
    m.userData.u = { uSSS: { value: sss }, uSSSTint: { value: sssTint }, uFuzz: { value: fuzz }, uGrain: { value: new THREE.Vector2(grain, grainScale) } };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, m.userData.u); common(sh, { wrap: true });
      let v = sh.vertexShader, f = sh.fragmentShader;
      v = v.replace('#include <common>', `#include <common>\n${ao ? 'attribute float ao;' : ''} varying float vAo; varying vec3 vObj;`); v = add(v, 'begin_vertex', `vObj=position; vAo=${ao ? 'ao' : '1.'};`);
      f = f.replace('#include <common>', '#include <common>\nvarying float vAo; varying vec3 vObj; uniform float uSSS,uFuzz; uniform vec3 uSSSTint; uniform vec2 uGrain;');
      f = add(f, 'normal_fragment_maps', `{ vec3 gp=vObj*uGrain.y; float g0=pNoise(gp)+.5*pNoise(gp*2.1); vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition); float hx=dFdx(g0),hy=dFdy(g0); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float det=dot(dx,r1); float px=length(dFdx(gp))+length(dFdy(gp)); float fade=smoothstep(1.4,.3,px);
        normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)*uGrain.x*fade/uGrain.y); gWrap=uSSS*.7; gSSS=uSSSTint*uSSS; }`);
      f = add(f, 'aomap_fragment', `{ float a=vAo; vec3 aoc=pow(vec3(a),vec3(.85,1.05,1.2)); reflectedLight.indirectDiffuse*=aoc; reflectedLight.directDiffuse*=mix(vec3(1.),aoc,.45); reflectedLight.indirectSpecular*=a*a; float fr=pow(1.-saturate(dot(normal,geometryViewDir)),2.6); reflectedLight.indirectDiffuse+=fr*uFuzz*(diffuseColor.rgb*.75+.12)*(reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.05)))*.9; }`);
      sh.vertexShader = v; sh.fragmentShader = f; hook && hook(sh, add);
    };
    m.customProgramCacheKey = () => 'soft' + ao + key; return m;
  };

  /* 焼き色の階段（OKLCH）。0=生地 … 1=きつね色 … 1.25=こげ茶 */
  const R = [[0, .925, .040, 88], [.22, .885, .075, 84], [.48, .775, .128, 73], [.76, .640, .135, 60], [1.0, .500, .115, 49], [1.28, .335, .075, 42]].map(([t, L, C, H]) => { const c = PARTS.oklch(L, C, H); return [t, `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`]; });
  PARTS.bakeGLSL = `vec3 bakeRamp(float h){ vec3 c=${R[0][1]}; ${R.slice(1).map(([t, c], i) => `c=mix(c,${c},smoothstep(${R[i][0].toFixed(3)},${t.toFixed(3)},h));`).join(' ')} return c; }`;
  PARTS.breadMaterial = ({ normal, mask }) => {
    const m = new THREE.MeshStandardMaterial({ roughness: .5 }); const glow = { value: 0 }; m.userData.u = { uGlow: glow };
    m.onBeforeCompile = sh => {
      common(sh, { wrap: true }); Object.assign(sh.uniforms, { tN: { value: normal }, tM: { value: mask }, uGlow: glow });
      let v = sh.vertexShader, f = sh.fragmentShader; v = v.replace('#include <common>', '#include <common>\nattribute float ao; attribute vec4 aInst; attribute vec3 aAcc; varying vec2 vBuv; varying float vAo; varying vec4 vInst; varying vec3 vAcc,vN0,vN1,vN2,vObj;');
      v = add(v, 'begin_vertex', `vBuv=uv; vAo=ao; vInst=aInst; vAcc=aAcc; vObj=position; { mat3 im=mat3(instanceMatrix); im[0]/=length(im[0]); im[1]/=length(im[1]); im[2]/=length(im[2]); mat3 nm=normalMatrix*im; vN0=nm[0]; vN1=nm[1]; vN2=nm[2]; }`);
      f = f.replace('#include <common>', `#include <common>\nvarying vec2 vBuv; varying float vAo; varying vec4 vInst; varying vec3 vAcc,vN0,vN1,vN2,vObj; uniform sampler2D tN,tM; uniform float uGlow; vec3 gM; float gH;${PARTS.bakeGLSL}`);
      f = add(f, 'map_fragment', `{ gM=texture2D(tM,vBuv).rgb; float br=gM.r+(pNoise(vObj*2.3+vInst.y*37.)-.5)*.22; float b=vInst.x; gH=clamp(b*(.10+1.12*br),0.,1.3); vec3 c=bakeRamp(gH);
        vec3 ac=vAcc*mix(vec3(1.),bakeRamp(gH*.8)/${R[0][1]},.62); c=mix(c,ac,smoothstep(.35,.65,gM.g)); c=mix(c,vec3(.060,.024,.014),smoothstep(.35,.65,gM.b));
        float fl=vInst.z*smoothstep(.45,.75,pNoise(vObj*9.)*.55+pNoise(vObj*31.)*.45)*smoothstep(.2,.9,normalize(vNormal*mat3(vN0,vN1,vN2)).y); c=mix(c,vec3(.86,.79,.68),fl*.8); diffuseColor.rgb=c; }`);
      f = add(f, 'roughnessmap_fragment', `roughnessFactor=mix(.66,mix(.62,.36,smoothstep(.35,.95,gH)),saturate(vInst.x)); roughnessFactor=mix(roughnessFactor,.22,smoothstep(.4,.6,gM.b)); roughnessFactor=mix(roughnessFactor,.8,vInst.z*.6);`);
      f = add(f, 'normal_fragment_maps', `{ vec3 t=texture2D(tN,vBuv).xyz*2.-1.; vec3 bn=normalize(vN0*t.x+vN1*t.y+vN2*t.z); normal=normalize(mix(normal,bn,mix(.62,1.,saturate(vInst.x)))); float raw=1.-saturate(vInst.x); gWrap=mix(.18,.6,raw); gSSS=mix(vec3(.62,.30,.12),vec3(.80,.58,.40),raw)*mix(.5,.9,raw); }`);
      f = add(f, 'aomap_fragment', `{ float a=vAo; vec3 aoc=pow(vec3(a),vec3(.75,1.05,1.35)); reflectedLight.indirectDiffuse*=aoc; reflectedLight.directDiffuse*=mix(vec3(1.),aoc,.5); reflectedLight.indirectSpecular*=a*a; reflectedLight.indirectDiffuse+=vInst.w*vec3(1.,.36,.09)*diffuseColor.rgb*(.35+.65*a); }`);
      sh.vertexShader = v; sh.fragmentShader = f;
    }; m.customProgramCacheKey = () => 'bread'; return m;
  };
}
