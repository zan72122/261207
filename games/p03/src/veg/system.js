// 植生の描き分け。near=立体, far=ビルボード。どちらもインスタンシングで、種×方式ごとに描画は1回
import * as THREE from 'three';
import { shader, U, clamp, lerp } from '../engine/common.js';
const NEAR_VS = `
attribute vec4 aK; attribute vec4 aC; attribute vec4 iP; attribute vec4 iR; uniform float uFlex; uniform vec4 uPoke[2]; uniform vec2 uLod; uniform vec3 uEye; uniform float uYaw; uniform vec2 uEl;
varying vec3 wp; varying vec3 vn; varying vec2 vu; varying vec4 vc; varying vec4 vk; varying vec2 vf;
#ifdef SOLO
uniform vec4 uTilt; varying float vcut;
#endif
void main(){ vec3 p=position; 
 #ifdef BAKE
  float c=cos(uYaw), s=sin(uYaw); p.xz=vec2(c*p.x-s*p.z, s*p.x+c*p.z); vec3 n=normal; n.xz=vec2(c*n.x-s*n.z, s*n.x+c*n.z); p.yz=vec2(uEl.y*p.y-uEl.x*p.z, uEl.x*p.y+uEl.y*p.z); n.yz=vec2(uEl.y*n.y-uEl.x*n.z, uEl.x*n.y+uEl.y*n.z); wp=p; vn=n; vf=vec2(0.,.5);
 #else
  p.xz=vec2(iR.x*p.x-iR.y*p.z, iR.y*p.x+iR.x*p.z); vec3 n=normal; n.xz=vec2(iR.x*n.x-iR.y*n.z, iR.y*n.x+iR.x*n.z); wp=p*iP.w+iP.xyz; vn=n; float fl=aK.y/255.;
  wp+=windAt(iP.xyz+vec3(0.,p.y,0.),fl*uFlex*iP.w,iR.z); for(int i=0;i<2;i++){ vec3 d=iP.xyz-uPoke[i].xyz; float w=uPoke[i].w*exp(-dot(d.xz,d.xz)*1.6); wp.xz+=vec2(sin(uTime*9.),cos(uTime*7.6)*.6)*w*fl*uFlex*1.7; }
  #ifdef SOLO
  { vec3 b=iP.xyz+vec3(0.,uTilt.w,0.), q=wp-b, ax=vec3(uTilt.x,0.,uTilt.y); float ca=cos(uTilt.z), sa=sin(uTilt.z); wp=b+q*ca+cross(ax,q)*sa+ax*dot(ax,q)*(1.-ca); vn=n*ca+cross(ax,n)*sa+ax*dot(ax,n)*(1.-ca); vcut=p.y*iP.w-uTilt.w; }
  #endif
  float dd=length(iP.xz-uEye.xz); vf=vec2(smoothstep(uLod.x-uLod.y,uLod.x+uLod.y,dd), iR.w);
 #endif
  vu=uv; vc=vec4(aC.rgb*aC.rgb,aC.a*aC.a); vk=vec4(aK.x,aK.y/255.,aK.z/255.,aK.w); gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }`;
const ALBEDO = `
uniform sampler2D tLeaf; uniform sampler2DArray tProp;
vec3 culm(vec2 uv, vec3 wp, float tint){ float v=uv.y, f=fract(v), id=floor(v); vec4 n=texture(uNoise,vec2(uv.x*.9+id*.37+tint*3.,v*.045)), m=texture(uNoise,vec2(uv.x*3.+tint,v*.35));
  vec3 g=mix(vec3(.105,.205,.045),vec3(.215,.315,.075),n.r); g=mix(g,vec3(.36,.36,.12),smoothstep(.55,.95,n.g*.8+tint*.35)); g*=.86+.28*m.a; 
  float bl=smoothstep(.80,.97,f)*(1.-smoothstep(.985,1.,f)); g=mix(g,vec3(.56,.62,.50),bl*.55); float ring=smoothstep(.055,.0,f)+smoothstep(.975,1.,f); g=mix(g,vec3(.19,.17,.09),ring*.6); float low=exp(-max(wp.y,0.)*0.); return g; }`;
const NEAR_FS = ALBEDO + `
varying vec3 wp; varying vec3 vn; varying vec2 vu; varying vec4 vc; varying vec4 vk; varying vec2 vf; uniform float uRad, uLit;
#ifdef SOLO
varying float vcut; uniform float uFade;
#endif
void main(){
 #ifdef SOLO
  if(vcut<0.||ign(gl_FragCoord.xy+3.)<uFade) discard;
 #endif
 #ifndef BAKE
  if(vf.x>0. && ign(gl_FragCoord.xy)<vf.x) discard; cutaway(wp,uRad);
 #endif
  vec3 n=normalize(vn), a=vc.rgb; float al=1., rough=.75, sp=.5; int k=int(vk.x+.5);
  if(k==1){ vec4 t=texture(tLeaf,vu); vec2 px=vu*vec2(textureSize(tLeaf,0)); t.a*=1.+max(.5*log2(max(dot(dFdx(px),dFdx(px)),dot(dFdy(px),dFdy(px)))),0.)*.24; al=clamp((t.a-.45)/max(fwidth(t.a),.0001)+.5,0.,1.); if(al<.02) discard; a*=t.rgb; rough=.55; sp=.55; }
  else if(k==2){ a=culm(vu,wp,vf.y); rough=.38; sp=.9; if(!gl_FrontFacing) n=-n; }
  else if(k==3){ vec3 uv=vec3(vu.x*1.,vu.y*.55,vk.w); a*=texture(tProp,uv).rgb*1.15; rough=.95; sp=.2; }
  else { if(!gl_FrontFacing && vk.z<.01) n=-n; }
 #ifdef BAKE
  if(al<.5) discard; 
  #if BAKE==1
   gl_FragColor=vec4(sqrt(a*mix(.35,1.,vc.a)),1.);
  #else
   gl_FragColor=vec4(n.xy*.5+.5, vk.z, sp);
  #endif
 #else
  a*=mix(.86,1.16,vf.y); if(vk.z>.01) a=mix(a,a*vec3(1.12,1.03,.78),fract(vf.y*7.3)*.55); vec3 V=normalize(uEye-wp); 
  vec3 c=light(Surf(a*mix(.35,1.,vc.a),n,rough,mix(.55,1.,vc.a),vk.z,sp),wp,V,k==0); c+=a*uLit*vec3(1.,.86,.45); gl_FragColor=vec4(finish(fogged(c,wp)),al);
 #endif
}`;
const FAR_VS = `
attribute vec4 iP; attribute vec4 iR; attribute vec2 iV; uniform vec4 tabA[48], tabB[48]; uniform vec2 tabC[48]; uniform vec3 uEye; uniform vec4 uPoke[2]; varying vec3 wp; varying vec3 vR; varying vec3 vF; varying vec3 vU; varying vec3 vu; varying vec4 vf; varying vec4 vcell;
void main(){ int e=int(iV.x+.5); vec4 A=tabA[e], B=tabB[e]; vec3 d=uEye-iP.xyz; vec2 dh=normalize(d.xz+1e-4); vR=vec3(dh.y,0.,-dh.x); vF=vec3(dh.x,0.,dh.y);
  float K=floor(B.w/16.); float ly=mod(B.w,16.); float an=atan(dh.x,dh.y) + atan(iR.y,iR.x); float k=fract(an/6.28318530718)*K; 
  vec2 q=vec2(position.x,position.y); vec2 E=tabC[e]; vec3 up=vec3(-vF.x*E.x,E.y,-vF.z*E.x); float H=B.y*E.y+B.x*E.x; wp=iP.xyz+vR*q.x*B.x*iP.w+up*((q.y*H-B.x*.5*E.x)*iP.w); vU=up; vF=vF*E.y+vec3(0.,E.x,0.); wp+=windAt(iP.xyz+vec3(0.,q.y*B.y,0.),q.y*q.y*B.z*iP.w*.9,iR.z);
  for(int i=0;i<2;i++){ vec3 w=iP.xyz-uPoke[i].xyz; wp.xz+=vec2(sin(uTime*9.),cos(uTime*7.6)*.6)*uPoke[i].w*exp(-dot(w.xz,w.xz)*1.6)*q.y*q.y*B.z; }
  vu=vec3(q.x+.5,clamp(q.y,.002,.998),ly); vcell=A; vf=vec4(0.,iR.w,k,iV.y); 
  float dd=length(d.xz); float D=fract(iV.y)*400., bnd=floor(iV.y)*.1; vf.x=1.-smoothstep(D-bnd,D+bnd,dd); vf.w=K; gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); if(E.x>0.){ vec3 t=uEye-wp; vec4 c=projectionMatrix*viewMatrix*vec4(wp+t*min(B.x*.4*iP.w/length(t),.5),1.); gl_Position.z=c.z/c.w*gl_Position.w; } }`;
const FAR_FS = `
uniform sampler2DArray tAlb, tNor; varying vec3 wp; varying vec3 vR; varying vec3 vF; varying vec3 vU; varying vec3 vu; varying vec4 vf; varying vec4 vcell; uniform float uRad;
void main(){ float g=ign(gl_FragCoord.xy); if(vf.x>0. && g>=1.-vf.x) discard; cutaway(wp,uRad);
  float K=vf.w, k=floor(mod(vf.z+.5+(g-.5)*.22,K)); vec2 uv=vcell.xy+vec2((clamp(vu.x,.004,.996)+k)*vcell.z, vu.y*vcell.w); vec3 q=vec3(uv,vu.z); 
  vec2 cu=vu.xy*vcell.zw, gx=dFdx(cu), gy=dFdy(cu); vec4 t=textureGrad(tAlb,q,gx,gy); vec2 px=cu*2048.; float mip=max(.5*log2(max(dot(dFdx(px),dFdx(px)),dot(dFdy(px),dFdy(px)))),0.); float a=t.a*(1.+mip*(vcell.w>.2?.31:.15)); float al=clamp((a-.5)/max(fwidth(a),.0001)+.5,0.,1.); if(al<.05) discard;
  vec4 m=textureGrad(tNor,q,gx,gy); vec2 xy=m.xy*2.-1.; vec3 n=normalize(vR*xy.x+vU*xy.y+vF*sqrt(max(1.-dot(xy,xy),0.02)));
  vec3 c=t.rgb*t.rgb/max(t.a*t.a,.25); c*=mix(.86,1.16,vf.y); if(m.z>.01) c=mix(c,c*vec3(1.12,1.03,.78),fract(vf.y*7.3)*.55);
  vec3 V=normalize(uEye-wp); gl_FragColor=vec4(finish(fogged(light(Surf(c,n,clamp(1.07-.78*m.a,.3,1.),.90,m.z,m.a),wp,V,false),wp)),al); }`;
const CAST_VS = `attribute vec4 aK; attribute vec4 iP; attribute vec4 iR; varying vec2 vu; varying float vk; void main(){ vec3 p=position; p.xz=vec2(iR.x*p.x-iR.y*p.z, iR.y*p.x+iR.x*p.z); vu=uv; vk=aK.x; gl_Position=projectionMatrix*viewMatrix*vec4(p*iP.w+iP.xyz,1.); }`;
const CELL = 8, HALF = 112, CN = HALF * 2 / CELL;
export class Veg {
  constructor(renderer, leaf, prop) { this.r = renderer; this.leaf = leaf; this.prop = prop; this.sp = []; this.items = { x: [], y: [], z: [], s: [], yaw: [], t: [], sp: [], va: [] }; this.group = new THREE.Group(); this.group.name = 'veg'; this.casters = new THREE.Group(); this.mode = 'hybrid'; this.scaleD = 1; this.poke = [new THREE.Vector4(), new THREE.Vector4()]; this.stats = { near: 0, far: 0 }; this.last = new THREE.Vector3(1e9, 0, 0); this.ld = new THREE.Vector3(); this.tall = 0; this.uP = { value: this.poke }; }
  // D=切り替え距離, band=にじませ幅, max=描く限界, views=撮影方向数, size=アトラスのマス
  species(name, geos, o) { const s = { id: this.sp.length, name, geos, D: 25, band: 1.5, max: 400, views: 1, cell: 256, capN: 400, rad: .8, ...o, info: geos[0].info }; this.sp.push(s); return s.id; }
  add(sp, x, y, z, s = 1, yaw = 0, t = .5, va = 0) { const i = this.items; i.x.push(x); i.y.push(y); i.z.push(z); i.s.push(s); i.yaw.push(yaw); i.t.push(t); i.sp.push(sp); i.va.push(va); return i.x.length - 1; }
  nearMat(info, rad, bake) { return shader({ vs: NEAR_VS, fs: NEAR_FS, side: THREE.DoubleSide, a2c: !bake, defines: bake ? { BAKE: bake } : {}, uniforms: { uFlex: { value: info.flex }, uPoke: this.uP, uLod: { value: new THREE.Vector2(25, 1.5) }, tLeaf: { value: this.leaf }, tProp: { value: this.prop }, uRad: { value: rad }, uYaw: { value: 0 }, uEl: { value: new THREE.Vector2(0, 1) }, uLit: { value: 0 } } }); }
  bake() { // 近景の立体をそのまま正面から撮り、色と法線の2枚を配列テクスチャに納める
    const S = 2048, mk = () => { const t = new THREE.WebGLArrayRenderTarget(S, S, 2, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); t.texture.anisotropy = 2; return t; }; const A = this.rtA = mk(), B = this.rtN = mk(), cam = new THREE.OrthographicCamera(), sc = new THREE.Scene(), r = this.r, ac = r.autoClear, cc = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); r.autoClear = false;
    const tabA = this.tabA = Array.from({ length: 48 }, () => new THREE.Vector4()), tabB = this.tabB = Array.from({ length: 48 }, () => new THREE.Vector4()), tabC = this.tabC = Array.from({ length: 48 }, () => new THREE.Vector2(0, 1)); let e = 0; const cur = { 0: [0, 0, 0], 1: [0, 0, 0] }; const jobs = []; for (const s of this.sp) { s.entry = e; s.geos.forEach(g => { const cw = s.cellW ?? s.cell, ch = s.cell, ly = s.layer ?? 1, c = cur[ly], need = cw * s.views; if (c[0] + need > S) { c[0] = 0; c[1] += c[2]; c[2] = 0; } if (c[1] + ch > S) throw new Error('atlas full ' + s.name); c[2] = Math.max(c[2], ch); tabA[e].set(c[0] / S, c[1] / S, cw / S, ch / S); tabB[e].set(s.info.w, s.info.h, s.info.flex, ly + 16 * s.views); tabC[e].set(Math.sin(s.el || 0), Math.cos(s.el || 0)); for (let k = 0; k < s.views; k++) jobs.push([g, s, c[0] + cw * k, c[1], cw, ch, ly, k]); c[0] += need; e++; }); }
    for (const [rt, mode] of [[A, 1], [B, 2]]) for (let ly = 0; ly < 2; ly++) { r.setRenderTarget(rt, ly); rt.viewport.set(0, 0, S, S); rt.scissorTest = false; r.setRenderTarget(rt, ly); r.setClearColor(mode === 1 ? new THREE.Color(.36, .45, .20) : new THREE.Color(.5, .5, .5), mode === 1 ? 0 : 1); r.clear(true, true, false); r.setClearAlpha(0);
      for (const [g, s, x, y, w, h, l, k] of jobs) { if (l !== ly) continue; const m = s['bm' + mode] ||= this.nearMat(s.info, 0, mode); m.uniforms.uYaw.value = -k / s.views * Math.PI * 2; const se = Math.sin(s.el || 0), ce = Math.cos(s.el || 0); m.uniforms.uEl.value.set(se, ce); m.uniformsNeedUpdate = true; const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; sc.add(mesh); const W = s.info.w / 2, B0 = -s.info.w * .5 * se, H = s.info.h * ce + s.info.w * se + B0; cam.left = -W; cam.right = W; cam.bottom = B0; cam.top = H; cam.near = -20; cam.far = 20; cam.position.set(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); rt.viewport.set(x, y, w, h); rt.scissor.set(x, y, w, h); rt.scissorTest = true; r.setRenderTarget(rt, ly); if (mode === 1 && s.bg) { r.setClearColor(new THREE.Color(...s.bg), 0); r.clear(true, true, false); } r.render(sc, cam); sc.remove(mesh); } rt.scissorTest = false; rt.viewport.set(0, 0, S, S); }
    r.setRenderTarget(null); r.setClearColor(cc, ca); r.autoClear = ac;
  }
  finalize(far = 9000) {
    const I = this.items, n = I.x.length; this.n = n; const f = a => Float32Array.from(a); this.X = f(I.x); this.Y = f(I.y); this.Z = f(I.z); this.S = f(I.s); this.T = f(I.t); this.CS = f(I.yaw.map(Math.cos)); this.SN = f(I.yaw.map(Math.sin)); this.PH = f(I.x.map((x, i) => (Math.abs(x * 7.31 + I.z[i] * 3.17) % 1))); this.SP = Uint8Array.from(I.sp); this.VA = Uint8Array.from(I.va); this.alive = new Uint8Array(n).fill(1);
    const cnt = new Uint32Array(CN * CN + 1), cid = i => clamp(Math.floor((this.Z[i] + HALF) / CELL), 0, CN - 1) * CN + clamp(Math.floor((this.X[i] + HALF) / CELL), 0, CN - 1); for (let i = 0; i < n; i++) cnt[cid(i) + 1]++; for (let i = 0; i < CN * CN; i++) cnt[i + 1] += cnt[i]; this.cs = cnt.slice(); this.ci = new Uint32Array(n); const w = cnt.slice(); for (let i = 0; i < n; i++) this.ci[w[cid(i)]++] = i;
    const inst = (g, cap) => { const q = new THREE.InstancedBufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); const dy = (c, sz = 4) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(c * sz), sz); a.setUsage(THREE.DynamicDrawUsage); return a; }; q.setAttribute('iP', dy(cap)); q.setAttribute('iR', dy(cap)); q.instanceCount = 0; return q; };
    for (const s of this.sp) { s.mat = this.nearMat(s.info, s.rad); s.mat.uniforms.uLod.value.set(s.D, s.band); s.near = s.geos.map(g => { const q = inst(g, s.capN), m = new THREE.Mesh(q, s.mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'near:' + s.name; m.userData = { cap: s.capN, tris: g.userData.tris, k: 0 }; m.visible = false; this.group.add(m); return m; });
      if (s.caster) { s.cmat ||= new THREE.ShaderMaterial({ vertexShader: CAST_VS, fragmentShader: `uniform sampler2D tLeaf; varying vec2 vu; varying float vk; void main(){ if(vk>.5&&vk<1.5&&texture(tLeaf,vu).a<.42) discard; gl_FragColor=vec4(1.); }`, uniforms: { tLeaf: { value: this.leaf } }, side: THREE.DoubleSide, colorWrite: false }); s.cast = s.caster.map(g => { const q = inst(g, s.capS ?? 500), m = new THREE.Mesh(q, s.cmat); m.frustumCulled = false; m.userData.cap = s.capS ?? 500; this.casters.add(m); return m; }); } }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.5, 1, 0, .5, 1, 0], 3)); pg.setIndex([0, 1, 2, 1, 3, 2]); const q = inst(pg, far); q.setAttribute('iV', new THREE.InstancedBufferAttribute(new Float32Array(far * 2), 2).setUsage(THREE.DynamicDrawUsage)); this.farCap = far;
    this.farMat = shader({ vs: FAR_VS, fs: FAR_FS, side: THREE.DoubleSide, a2c: true, uniforms: { tAlb: { value: this.rtA.texture }, tNor: { value: this.rtN.texture }, tabA: { value: this.tabA }, tabB: { value: this.tabB }, tabC: { value: this.tabC }, uPoke: this.uP, uRad: { value: .9 } } }); this.far = new THREE.Mesh(q, this.farMat); this.far.frustumCulled = false; this.far.matrixAutoUpdate = false; this.far.name = 'far:billboard'; this.far.renderOrder = 1; this.group.add(this.far); this.bk = new Uint32Array(n); this.bd = new Uint8Array(n);
  }
  // 1本だけ抜き出して、根もとから倒せるようにする（切った竹）
  solo(i, cut) { const s = this.sp[this.SP[i]], g0 = s.geos[this.VA[i]], g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array([this.X[i], this.Y[i], this.Z[i], this.S[i]]), 4)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(new Float32Array([this.CS[i], this.SN[i], this.PH[i], this.T[i]]), 4)); g.instanceCount = 1; const m = shader({ vs: NEAR_VS, fs: NEAR_FS, side: THREE.DoubleSide, a2c: true, defines: { SOLO: 1 }, uniforms: { ...s.mat.uniforms, uLod: { value: new THREE.Vector2(1e4, 1) }, uTilt: { value: new THREE.Vector4(1, 0, 0, cut) }, uFade: { value: 0 }, uRad: { value: 0 }, uLit: { value: 0 } } }); const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.matrixAutoUpdate = false; q.name = 'solo'; return q; }
  put(q, k, i) { const p = q.attributes.iP.array, r = q.attributes.iR.array, a = k * 4; p[a] = this.X[i]; p[a + 1] = this.Y[i]; p[a + 2] = this.Z[i]; p[a + 3] = this.S[i]; r[a] = this.CS[i]; r[a + 1] = this.SN[i]; r[a + 2] = this.PH[i]; r[a + 3] = this.T[i]; }
  flush(q, k) { for (const n of ['iP', 'iR', 'iV']) { const a = q.attributes[n]; if (!a) continue; a.clearUpdateRanges(); if (k) { a.addUpdateRange(0, k * a.itemSize); a.needsUpdate = true; } } q.instanceCount = k; }
  update(cam, force) { // 目が40cm動くか3°回ったときだけ並べ直す
    const e = cam.position, d = this._d ||= new THREE.Vector3(); cam.getWorldDirection(d); if (!force && !this.dirty && e.distanceToSquared(this.last) < .16 && d.dot(this.ld) > .9986) return false; this.last.copy(e); this.ld.copy(d); this.dirty = false;
    const th = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + .10, l = Math.hypot(d.x, d.z) || 1, dx = d.x / l, dz = d.z / l, pit = Math.abs(d.y), hw = Math.min(th / Math.max(Math.sqrt(1 - pit * pit), .35) + pit * .35, 3.1), ch = Math.cos(hw), sh = Math.sin(hw), wide = hw > 1.5, mode = this.mode, sD = this.scaleD;
    for (const s of this.sp) { s.Dn = mode === 'near' ? 1e4 : mode === 'far' ? -10 : s.D * sD; s.mat.uniforms.uLod.value.x = s.Dn; for (const m of s.near) m.userData.k = 0; } const fq = this.far.geometry; let kf = 0, nb = 0; const bk = this.bk, bd = this.bd; const hist = this._h ||= new Uint32Array(257); hist.fill(0); let nr = 0, tri = 0;
    for (let cj = 0; cj < CN; cj++) for (let ci = 0; ci < CN; ci++) { const c = cj * CN + ci, a = this.cs[c], b = this.cs[c + 1]; if (a === b) continue; const cx = (ci + .5) * CELL - HALF - e.x, cz = (cj + .5) * CELL - HALF - e.z, R = CELL * .71 + 3; const q = cx * dx + cz * dz, w = Math.abs(cx * -dz + cz * dx); if (cx * cx + cz * cz > R * R && !wide && (w * ch - q * sh > R)) continue; const cd = Math.hypot(cx, cz);
      for (let j = a; j < b; j++) { const i = this.ci[j]; if (!this.alive[i]) continue; const s = this.sp[this.SP[i]]; if (cd > s.max + R) continue; const x = this.X[i] - e.x, z = this.Z[i] - e.z, D = Math.sqrt(x * x + z * z); if (D > s.max) continue; const wr = s.info.w * .6 * this.S[i]; if (!wide && D > wr + 1) { const q2 = x * dx + z * dz, w2 = Math.abs(x * -dz + z * dx); if (w2 * ch - q2 * sh > wr) continue; }
        if (D < s.Dn + s.band + .4) { const m = s.near[this.VA[i]], k = m.userData.k; if (k < m.userData.cap) { this.put(m.geometry, k, i); m.userData.k++; nr++; tri += m.userData.tris; } } if (D > s.Dn - s.band - .4) { bk[nb] = i; const b8 = Math.min(255, D * 1.6 | 0); bd[nb++] = b8; hist[b8 + 1]++; } } }
    for (let i = 0; i < 256; i++) hist[i + 1] += hist[i]; const V = fq.attributes.iV.array; kf = Math.min(nb, this.farCap); for (let j = 0; j < nb; j++) { const k = hist[bd[j]]++; if (k >= kf) continue; const i = bk[j], s = this.sp[this.SP[i]]; this.put(fq, k, i); V[k * 2] = s.entry + this.VA[i]; V[k * 2 + 1] = Math.floor(s.band * 10) + clamp(s.Dn, 0, 399) / 400; } // 手前から描いて塗り重ねを減らす
    for (const s of this.sp) for (const m of s.near) { const k = m.userData.k; m.visible = k > 0; this.flush(m.geometry, k); } this.flush(fq, kf); this.far.visible = kf > 0; this.stats = { near: nr, far: kf, tris: tri + kf * 2, over: nb - kf }; return true;
  }
  shadowSet(p, ext) { const R = ext + 9; for (const s of this.sp) if (s.cast) { const ks = s.cast.map(() => 0); for (let i = 0; i < this.n; i++) { if (this.SP[i] !== s.id || !this.alive[i]) continue; const x = this.X[i] - p.x, z = this.Z[i] - p.z; if (Math.abs(x) > R || Math.abs(z) > R) continue; const v = this.VA[i] % s.cast.length, m = s.cast[v]; if (ks[v] < m.userData.cap) this.put(m.geometry, ks[v]++, i); } s.cast.forEach((m, v) => { this.flush(m.geometry, ks[v]); m.visible = ks[v] > 0; }); } }
  nudge(x, y, z, a = 1) { const q = this.poke[this.pi = (this.pi ?? 0) ^ 1]; q.set(x, y, z, a); }
  tickPoke(dt) { for (const p of this.poke) p.w *= Math.exp(-dt * 1.5); }
}
