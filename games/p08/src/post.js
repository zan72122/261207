// HDR frame: RGBA16F + depth + MSAA target, own bloom (13-tap down, tent up), optional two-step depth of field, night grade, dither, fade.
// The only place where tone mapping and the sRGB encode happen. Full-resolution work is the single composite pass.
import * as THREE from 'three';

const HEAD = 'precision highp float; precision highp sampler2D;\n#define sat(x) clamp(x,0.,1.)\nin vec2 vUv; layout(location=0) out vec4 outColor;\n// by bits, because fast math on Metal may drop comparisons with NaN\nbool bad(vec3 c){ uvec3 b=floatBitsToUint(c); return any(greaterThanEqual(b&0x7fffffffu,uvec3(0x47c35000u)))||min(c.r,min(c.g,c.b))<-1e-3; }\n';
const VERT = 'out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const COC = /* glsl */`
uniform sampler2D tDepth; uniform vec4 uCam; uniform vec4 uDof; // near, far, _, _ ; amount, focus m, sharp range, radius px
float coc(vec2 uv){ float z=texture(tDepth,uv).r*2.-1.; float d=2.*uCam.x*uCam.y/(uCam.y+uCam.x-z*(uCam.y-uCam.x)); return sat((abs(1.-uDof.y/max(d,.05))-uDof.z)*1.7)*uDof.x; }`;

const DOWN = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uKnee;
#ifdef FIRST
// smooth knee: a surface at .1 gives almost nothing, a lamp at 6 almost everything, so the dark parts never go milky. Broken values cannot spread.
vec3 S(vec2 o){ vec3 c=texture(tSrc,vUv+o*uTexel).rgb; if(bad(c)) c=vec3(0); c=min(c,vec3(30.)); float m=max(c.r,max(c.g,c.b)); return c*(m*m/(m*m+uKnee*m+1e-5)); }
vec4 K(vec3 c,float w){ w/=1.+.6*max(c.r,max(c.g,c.b)); return vec4(c,1.)*w; }   // weighted average: single glitter pixels do not flicker
#else
vec3 S(vec2 o){ return texture(tSrc,vUv+o*uTexel).rgb; }
#endif
void main(){
  vec3 a=S(vec2(-2,2)),b=S(vec2(0,2)),c=S(vec2(2,2)),d=S(vec2(-2,0)),e=S(vec2(0)),f=S(vec2(2,0)),g=S(vec2(-2,-2)),h=S(vec2(0,-2)),i=S(vec2(2,-2)),j=S(vec2(-1,1)),k=S(vec2(1,1)),l=S(vec2(-1,-1)),m=S(vec2(1,-1));
#ifdef FIRST
  vec4 s=K((j+k+l+m)*.25,.5)+K((a+b+d+e)*.25,.125)+K((b+c+e+f)*.25,.125)+K((d+e+g+h)*.25,.125)+K((e+f+h+i)*.25,.125); outColor=vec4(s.rgb/s.a,1.);
#else
  outColor=vec4((j+k+l+m)*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+e*.125,1.);
#endif
}`;
const UP = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uGain;
void main(){ vec2 t=uTexel; vec3 s=texture(tSrc,vUv).rgb*4.; s+=(texture(tSrc,vUv+vec2(t.x,0.)).rgb+texture(tSrc,vUv-vec2(t.x,0.)).rgb+texture(tSrc,vUv+vec2(0.,t.y)).rgb+texture(tSrc,vUv-vec2(0.,t.y)).rgb)*2.;
  s+=texture(tSrc,vUv+t).rgb+texture(tSrc,vUv-t).rgb+texture(tSrc,vUv+vec2(t.x,-t.y)).rgb+texture(tSrc,vUv+vec2(-t.x,t.y)).rgb; outColor=vec4(s*(uGain/16.),1.); }`;
const DOFA = COC + /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel;
void main(){ vec3 s=vec3(0); float w=0.,m=0.; for(int i=0;i<4;i++){ vec2 u=vUv+uTexel*(vec2(i&1,i>>1)*2.-1.); float k=coc(u); vec3 c=min(texture(tSrc,u).rgb,vec3(14.)); s+=c*(k+.02); w+=k+.02; m+=k; } outColor=vec4(s/w,m*.25); }`;
const DOFB = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform vec4 uDof;
void main(){ vec4 c=texture(tSrc,vUv); float R=max(c.a,.12)*uDof.w; vec3 s=c.rgb*.6; float w=.6;
  for(int i=1;i<30;i++){ float r=sqrt(float(i)/30.)*R, a=float(i)*2.3999632; vec4 q=texture(tSrc,vUv+vec2(cos(a),sin(a))*r*uTexel); float k=sat(q.a*uDof.w-r+1.5)*.98+.02; s+=q.rgb*k; w+=k; } outColor=vec4(s/w,c.a); }`;
const GRADE = /* glsl */`
uniform sampler2D tSrc,tBloom,tDof; uniform vec4 uP,uQ,uR; uniform vec3 uFadeCol,uShadow,uHigh,uFloor; uniform vec2 uTexel;
// uP: exposure, bloom, saturation, vignette ; uQ: fade, grain, seed, aspect ; uR: split amount, warm keep, -, -
float film(float x){ return x*(2.51*x+.05)/(x*(2.43*x+1.45)+.17); }        // ACES-shaped rational curve, gentler toe and a longer shoulder
vec3 film(vec3 x){ return x*(2.51*x+.05)/(x*(2.43*x+1.45)+.17); }
vec3 tone(vec3 c){
  c=max(c,0.); float m=max(c.r,max(c.g,c.b)); if(m<1e-6) return vec3(0);
  float t=film(m); vec3 r=c/m; float over=m/(m+7.);
  r=pow(max(r,1e-4),vec3(1.-.50*over));                                     // compress by the strongest channel: orange stays orange, only the core pales
  return mix(r*t,film(c),.22*(1.-over));
}
vec3 hash3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
void main(){
  vec3 c=texture(tSrc,vUv).rgb; if(bad(c)) c=vec3(0);
#ifdef DOF
  float k=coc(vUv); vec2 o=uTexel*.9; vec3 b=(texture(tDof,vUv+o).rgb+texture(tDof,vUv-o).rgb+texture(tDof,vUv+vec2(o.x,-o.y)).rgb+texture(tDof,vUv+vec2(-o.x,o.y)).rgb)*.25; c=mix(c,b,smoothstep(.03,.30,k));
#endif
  c+=texture(tBloom,vUv).rgb*uP.y;
  vec2 v=(vUv-.5)*vec2(min(uQ.w,1.5),1.); c*=uP.x*(1.-uP.w*smoothstep(.12,.95,dot(v,v)*1.45));
  c=tone(c);
  float l=dot(c,vec3(.2126,.7152,.0722)), warm=sat((c.r-c.b)/(max(c.r,c.b)+.02)*1.6+.12);
  float sh=1.-smoothstep(0.,.30,l), hi=smoothstep(.22,.85,l);
  vec3 g=c*mix(vec3(1),uShadow,uR.x*sh*(1.-uR.y*warm)); g*=mix(vec3(1),uHigh,uR.x*hi);   // indigo shadows, warm lights; skin and fire keep their own hue
  l=dot(g,vec3(.2126,.7152,.0722)); g=max(l+(g-l)*(uP.z*(1.+.14*warm)),0.);
  g=mix(g*12.92,1.055*pow(max(g,1e-5),vec3(1./2.4))-.055,step(.0031308,g));
  g=uFloor+g*(1.-uFloor);                                                   // night base: never black
  g=mix(g,uFadeCol,smoothstep(0.,1.,uQ.x));
  vec3 n=hash3(gl_FragCoord.xy+uQ.z*vec2(37.,17.)), n2=hash3(gl_FragCoord.yx+uQ.z*vec2(13.,41.)+91.7);
  g+=(n.x-.5)*uQ.y*(1.-.75*l)*(1.-uQ.x)+(n+n2-1.)/255.;                     // fine grain, then triangular dither against banding
  outColor=vec4(g,1.);
}`;

/**
 * createPost(ctx) -> { begin(), end(), setSize(w,h,dpr), rt, params, setQuality(q), stats:{draws}, samples, dispose() }
 * params: exposure bloom saturation vignette grain split ; dof 0..1, focus (m), focusRange, dofRadius (share of height) ; fade 0..1, fadeColor (display-space sRGB)
 * setQuality('high' | 'mid' | 'low' or 2 | 1 | 0). begin() binds the target and clears it; draw the scene, then end() writes to the canvas.
 * rt keeps its identity for the whole session. rt.depthTexture holds resolved depth only while params.dof > 0.
 */
export function createPost(ctx) {
  const R = ctx.renderer, gl = R.getContext();
  const params = { exposure: 1, bloom: .52, saturation: 1.06, vignette: .30, grain: .012, split: 1, dof: 0, focus: 4, focusRange: .10, dofRadius: .011, fade: 0, fadeColor: new THREE.Vector3(.030, .044, .098), shadowTint: new THREE.Vector3(.90, .95, 1.20), highTint: new THREE.Vector3(1.035, 1.0, .935), floor: new THREE.Vector3(.036, .045, .078) };
  const half = !!(R.extensions.get('EXT_color_buffer_float') || R.extensions.get('EXT_color_buffer_half_float'));
  const type = half ? THREE.HalfFloatType : THREE.UnsignedByteType; let maxS = 0;
  try { const s = gl.getInternalformatParameter(gl.RENDERBUFFER, half ? gl.RGBA16F : gl.RGBA8, gl.SAMPLES); maxS = s && s.length ? Math.max(...s) : 0; } catch { maxS = 0; }
  const Q = { high: { samples: 4, levels: 6, first: 2 }, mid: { samples: 4, levels: 5, first: 4 }, low: { samples: 0, levels: 4, first: 4 } };
  const name = q => typeof q === 'number' ? ['low', 'mid', 'high'][Math.max(0, Math.min(2, q | 0))] : Q[q] ? q : 'high';
  let q = Q[name(ctx.quality)], w = 0, h = 0;
  const samplesOf = n => maxS >= n ? n : 0;
  const rt = new THREE.WebGLRenderTarget(4, 4, { type, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: true, stencilBuffer: false, samples: samplesOf(q.samples), resolveDepthBuffer: false });
  rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter;
  const mk = () => new THREE.WebGLRenderTarget(4, 4, { type, format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false });
  let mips = [], dof = null;

  const mat = (frag, uniforms, defines = {}, extra = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: HEAD + frag, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, ...extra });
  const V2 = () => ({ value: new THREE.Vector2() }), V4 = () => ({ value: new THREE.Vector4() }), T = () => ({ value: null });
  const uCam = V4(), uDof = V4();
  const first = mat(DOWN, { tSrc: T(), uTexel: V2(), uKnee: { value: 1.1 } }, { FIRST: 1 }), down = mat(DOWN, { tSrc: T(), uTexel: V2(), uKnee: { value: 0 } });
  const up = mat(UP, { tSrc: T(), uTexel: V2(), uGain: { value: 1 } }, {}, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const dofA = mat(DOFA, { tSrc: T(), tDepth: T(), uTexel: V2(), uCam, uDof }), dofB = mat(DOFB, { tSrc: T(), uTexel: V2(), uDof });
  const gu = { tSrc: T(), tBloom: T(), tDof: T(), tDepth: T(), uTexel: V2(), uCam, uDof, uP: V4(), uQ: V4(), uR: { value: new THREE.Vector4(1, .85, 0, 0) }, uFadeCol: { value: params.fadeColor }, uShadow: { value: params.shadowTint }, uHigh: { value: params.highTint }, uFloor: { value: params.floor } };
  const grade = mat(GRADE, gu), gradeDof = mat(COC + GRADE, gu, { DOF: 1 });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const tri = new THREE.Mesh(geo, first), scn = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); tri.frustumCulled = false; tri.matrixAutoUpdate = scn.matrixAutoUpdate = scn.matrixWorldAutoUpdate = cam.matrixAutoUpdate = false; scn.add(tri);
  const stats = { draws: 0 }; const cc = new THREE.Color(), clear = new THREE.Color(); let ca = 1, frame = 0;
  const pass = (m, src, dst) => { if (src) { m.uniforms.tSrc.value = src.texture; m.uniforms.uTexel.value.set(1 / src.width, 1 / src.height); } tri.material = m; R.setRenderTarget(dst); R.render(scn, cam); stats.draws++; };

  function build() {
    if (!w) return;
    const s = samplesOf(q.samples); if (rt.samples !== s) { rt.dispose(); rt.samples = s; }
    rt.setSize(w, h);                                                        // frees the old buffers when the size differs
    let bw = Math.max(1, Math.round(w / q.first)), bh = Math.max(1, Math.round(h / q.first));
    for (let i = 0; i < q.levels; i++) { (mips[i] ||= mk()).setSize(bw, bh); bw = Math.max(1, bw >> 1); bh = Math.max(1, bh >> 1); }
    while (mips.length > q.levels) mips.pop().dispose();
    if (dof) { dof.a.setSize(w >> 1, h >> 1); dof.b.setSize(w >> 1, h >> 1); }
  }
  const api = {
    rt, params, stats, get samples() { return rt.samples; }, hdr: half,
    setSize(cw, ch, dpr = 1) { const nw = Math.max(1, Math.floor(cw * dpr)), nh = Math.max(1, Math.floor(ch * dpr)); if (nw === w && nh === h) return; w = nw; h = nh; build(); },
    setQuality(k) { const n = Q[name(k)]; if (n !== q) { q = n; build(); } },
    begin() {
      if (!w) { const s = R.getDrawingBufferSize(new THREE.Vector2()); api.setSize(s.x, s.y, 1); }
      rt.resolveDepthBuffer = params.dof > .001;
      R.setRenderTarget(rt); R.getClearColor(cc); ca = R.getClearAlpha(); clear.setRGB(.03, .05, .098); R.setClearColor(clear, 1); R.clear(true, true, false); R.setClearColor(cc, ca);
    },
    end() {
      stats.draws = 0; frame = (frame + 1) % 64; const auto = R.autoClear, xr = R.xr.enabled, sa = R.shadowMap.autoUpdate; R.autoClear = false; R.xr.enabled = false; R.shadowMap.autoUpdate = false;
      const n = q.levels;
      if (params.bloom > 0) {
        pass(first, rt, mips[0]); for (let i = 1; i < n; i++) pass(down, mips[i - 1], mips[i]);
        // a tight core, then wide soft light: every step up adds the wider blur at a lower gain
        const gain = [.80, .82, .85, .90, 1.0]; for (let i = n - 2; i >= 0; i--) { up.uniforms.uGain.value = gain[i + (6 - n)] ?? .85; pass(up, mips[i + 1], mips[i]); }
      }
      const useDof = params.dof > .001; let g = grade;
      if (useDof) {
        if (!dof) { dof = { a: mk(), b: mk() }; dof.a.setSize(w >> 1, h >> 1); dof.b.setSize(w >> 1, h >> 1); }
        const c = ctx.camera; uCam.value.set(c ? c.near : .1, c ? c.far : 1000, 0, 0); uDof.value.set(Math.min(params.dof, 1), params.focus, params.focusRange, params.dofRadius * h * .5);
        dofA.uniforms.tDepth.value = gu.tDepth.value = rt.depthTexture; pass(dofA, rt, dof.a); pass(dofB, dof.a, dof.b); gu.tDof.value = dof.b.texture; g = gradeDof;
      }
      gu.uP.value.set(params.exposure, params.bloom / 3.2, params.saturation, params.vignette); gu.uQ.value.set(params.fade, params.grain, frame, w / h); gu.uR.value.x = params.split;
      gu.tBloom.value = mips[0].texture; pass(g, rt, null); if (useDof) gu.uTexel.value.set(2 / w, 2 / h);
      R.autoClear = auto; R.xr.enabled = xr; R.shadowMap.autoUpdate = sa;
    },
    dispose() { rt.depthTexture.dispose(); rt.dispose(); mips.forEach(m => m.dispose()); if (dof) { dof.a.dispose(); dof.b.dispose(); } [first, down, up, dofA, dofB, grade, gradeDof].forEach(m => m.dispose()); geo.dispose(); }
  };
  return api;
}
