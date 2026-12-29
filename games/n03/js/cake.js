'use strict';
// ───────────────────────── 8. ケーキの段 ─────────────────────────
// 雲の色（あつめた色が、そのまま生地の色になる）
const HUES = [0xff9fbd, 0xffb594, 0xffe07a, 0x9fe5b4, 0x92d2ff, 0xc3a8ff, 0xfff6ea].map(hex);
const MAXL = 12, GOALL = 8, STAND_Y = .98, CAKE = V3(.35, STAND_Y, 0);
const layR = (i) => lerp(1.6, .74, Math.pow(i / (MAXL - 1), .92)), layH = (i) => lerp(.62, .5, i / (MAXL - 1));
const LTYPE = ['sponge', 'cloud', 'flower', 'bundt', 'macaron'];
// 段の横から見た形：てっぺんの中心 → 肩 → わき → 底。s は道のり
function layerProfile(R, h, type) {
  const c = h * (type === 'macaron' ? .46 : .43), c2 = h * .33, P = [], dome = type === 'macaron' ? .07 : .045, add = (r, y, w, m = 0) => P.push({ r, y, w, m });
  for (let k = 0; k <= 7; k++) { const u = k / 7, r = (R - c) * u; add(r, h + dome * (1 - u * u), sstep(.35, 1, u)); }
  for (let k = 1; k <= 7; k++) { const a = k / 7 * Math.PI / 2; add(R - c + Math.sin(a) * c, h - c + Math.cos(a) * c, 1); }
  const n = 9; for (let k = 1; k < n; k++) { const u = k / n, y = lerp(h - c, c2, u); let r = R + Math.sin(u * Math.PI) * .03, m = 0; if (type === 'sponge') { const g = Math.exp(-Math.pow((y - h * .47) / (h * .085), 2)); r -= g * .045; m = sstep(.25, .6, g); } if (type === 'macaron') { r -= sstep(.25, .6, u) * .06; } add(r, y, 1, m); }
  for (let k = 0; k <= 5; k++) { const a = k / 5 * Math.PI / 2, f = type === 'macaron' ? .02 : 0; add(R + f - c2 + Math.cos(a) * c2, c2 - Math.sin(a) * c2, type === 'macaron' ? 1.6 : 1); }
  add(0, 0, .3); let s = 0; P.forEach((p, i) => { if (i) s += Math.hypot(p.r - P[i - 1].r, p.y - P[i - 1].y); p.s = s; }); return P;
}
function lobes(type, th, y, h) { // まわりの もこもこ（半径の倍率）
  const cusp = (n, a, pw, tw = 0) => { const k = Math.abs(Math.sin((th + tw * y / h) * n / 2)); return a * (Math.pow(k, pw) - .62); };
  return 1 + (type === 'cloud' ? cusp(12, .20, .55) : type === 'flower' ? cusp(8, .24, .62) : type === 'bundt' ? cusp(15, .15, .7, .40) : type === 'macaron' ? .012 * Math.sin(th * 41 + 2 * Math.sin(th * 7)) * (y < h * .3 ? 1 : 0) : 0);
}
const NT = 144, layCache = {};
function layerGeo(i, type) { // {g, P, R, h}
  const key = i + type; if (layCache[key]) return layCache[key]; const R = layR(i), h = layH(i), P = layerProfile(R, h, type), np = P.length, pos = [], uv = [], arc = [], msk = [], idx = [];
  for (let a = 0; a <= NT; a++) { const th = a / NT * TAU, S = Math.sin(th), C = Math.cos(th); for (let k = 0; k < np; k++) { const p = P[k], r = p.r * lerp(1, lobes(type, th, p.y, h), p.w); pos.push(S * r, p.y, C * r); uv.push(a / NT, p.y / h); arc.push(p.s); msk.push(p.m); } }
  for (let a = 0; a < NT; a++) for (let k = 0; k < np - 1; k++) { const q = a * np + k; idx.push(q, q + 1, q + np, q + 1, q + np + 1, q + np); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(arc, 1)); g.setAttribute('aM', new THREE.Float32BufferAttribute(msk, 1)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let k = 0; k < np; k++) { const b = NT * np + k; const x = n.getX(k) + n.getX(b), y = n.getY(k) + n.getY(b), z = n.getZ(k) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(k, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  for (let a = 0; a <= NT; a++) n.setXYZ(a * np, 0, 1, 0);
  return (layCache[key] = { g, P, R, h, type, sh: R - h * (type === 'macaron' ? .46 : .43) });
}
// 段の表面の点：角度 th と、道のりの割合 t（0=てっぺんの中心, 1=底のふち）
function layerPoint(L, th, t, out, nor) {
  const P = L.P, S = P[P.length - 2].s, f = (tt) => { const s = clamp(tt, 0, 1) * S; let k = 1; while (k < P.length - 2 && P[k].s < s) k++; const a = P[k - 1], b = P[k], u = (s - a.s) / (b.s - a.s || 1), y = lerp(a.y, b.y, u); return [lerp(a.r, b.r, u) * lerp(1, lobes(L.type, th, y, L.h), lerp(a.w, b.w, u)), y]; };
  const [r, y] = f(t); out.set(Math.sin(th) * r, y, Math.cos(th) * r);
  if (nor) { const [r1, y1] = f(t - .02), [r2, y2] = f(t + .02), dr = r2 - r1, dy = y2 - y1, l = Math.hypot(dr, dy) || 1; if (t < .03) nor.set(0, 1, 0); else nor.set(Math.sin(th) * -dy / l, dr / l, Math.cos(th) * -dy / l); }
  return out;
}

const crumbTex = canvasTex(cv(256, 256, (g, w, h) => { // きめ細かい スポンジの気泡
  const R = rng(5); g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); const dot = (x, y, r, c) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .72, 0, 0, TAU); g.fillStyle = c; g.fill(); } };
  for (let i = 0; i < 1500; i++) { const v = 150 + R() * 100; dot(R() * w, R() * h, 2 + R() * 6, `rgba(${v},${v},${v},.22)`); } for (let i = 0; i < 1150; i++) { const v = 50 + R() * 60; dot(R() * w, R() * h, .7 + R() * R() * 3.2, `rgba(${v},${v},${v},.5)`); }
}), false, true);

const RAIN7 = [0xff8fa8, 0xffb27a, 0xffe07a, 0x93e2a6, 0x86ccff, 0x9fa8ff, 0xd3a0f5];
const RAIN_GLSL = `vec3 rain7(float x){ x = fract(x)*7.; float i = floor(x), f = smoothstep(.36,.64,x-i); vec3 c[7]; ${RAIN7.map((c, i) => { const k = hex(c); return `c[${i}]=vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)});`; }).join(' ')} int a = int(i); int b = a==6?0:a+1; vec3 A = vec3(0.), B = vec3(0.); for(int k=0;k<7;k++){ if(k==a) A=c[k]; if(k==b) B=c[k]; } return mix(A,B,f); }`;
const NOISE_GLSL = `float hs(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const BUMP = (hgt, k) => `{ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float hx = dFdx(${hgt}), hy = dFdy(${hgt}); vec3 r1 = cross(py,normal), r2 = cross(normal,px); float dt = dot(px,r1); vec3 gr = sign(dt)*(hx*r1+hy*r2); normal = normalize(abs(dt)*normal - (${k})*gr); }`;
// 生地：あつめた3つの雲の色が、まざりかたで模様になる（同じ色3つ＝水玉、2つ＝しま、ぜんぶ違う＝マーブル）
function cakeMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: .92, metalness: 0, envMapIntensity: .5 }), u = m.userData.u = { c1: { value: hex(0xffffff) }, c2: { value: hex(0xffffff) }, c3: { value: hex(0xffffff) }, pat: { value: 0 }, sd: { value: 0 }, gl: { value: 0 }, nst: { value: 12 }, tC: { value: crumbTex }, lh: { value: .6 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.defines = { ...(s.defines || {}), USE_UV: '' };
    s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute float aM; varying float vM; varying vec3 vOP, vON; varying vec2 vQ;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position; vON = normal; vM = aM; vQ = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying float vM; varying vec3 vOP, vON; varying vec2 vQ; uniform vec3 c1,c2,c3; uniform float pat,sd,gl,nst,lh; uniform sampler2D tC; float gH; ${NOISE_GLSL}\n#include <common>`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 tw = pow(abs(normalize(vON)),vec3(4.)); tw /= (tw.x+tw.y+tw.z); vec3 tp = vOP*1.35+sd; float cr = texture2D(tC,tp.yz).r*tw.x + texture2D(tC,tp.zx+.37).r*tw.y + texture2D(tC,tp.xy+.71).r*tw.z;
        float r = length(vOP.xz), side = smoothstep(.35,.75,1.-abs(normalize(vON).y)); vec3 q = vOP*vec3(1.5,2.2,1.5)+sd*3.; float n = ns(q)*.65+ns(q*2.3+5.)*.35; vec3 col = c1;
        if(pat < .5){ float a = sin((n*2.6+vOP.y*1.6+vOP.x*.5)*6.); float b = sin((n*2.2-vOP.y*1.1+vOP.z*.7+2.)*5.); col = mix(c1,c2,smoothstep(-.55,.55,a)); col = mix(col,c3,smoothstep(-.05,.8,b)); }
        else if(pat < 1.5){ float N = floor(nst*.5)*2.; float row = floor(vQ.y*2.2+.1); vec2 g = vec2(vQ.x*N+mod(row,2.)*.5, vQ.y*2.2+.1); vec2 f = fract(g)-.5; float asp = 6.2832*r/N; f *= vec2(asp, lh/2.2); float d = length(f); float w = fwidth(d)*1.2+.004; float on = (1.-smoothstep(.074-w,.074+w,d))*side; float k = 6.2832/7.; float an = atan(vOP.x,vOP.z); vec2 tq = vec2(mod(an+k*.5,k)-k*.5, r-.52); float dt2 = min(length(tq*vec2(.52,1.)), r); on = max(on,(1.-smoothstep(.085,.10,dt2))*step(.7,normalize(vON).y)); col = mix(c1*.96, vec3(1.,.985,.95), on); }
        else { float N = floor(nst); float a = fract(vQ.x*N+(1.-side)*0.+vQ.y*.0); float w = fwidth(vQ.x*N); w = w>.4?.02:w*1.2; float on = smoothstep(.25-w,.25+w,abs(a-.5)); col = mix(c1,c3,on); }
        col = mix(col, vec3(1.), .10+.10*smoothstep(.3,.8,cr)); col = mix(col, vec3(1.,.975,.93), vM); gH = cr*(1.-vM); col *= mix(1., mix(.90,1.06,smoothstep(.25,.75,cr)), 1.-vM*.85);
        float ao = smoothstep(-.02,.20,vOP.y)*.42+.58; col *= mix(vec3(.80,.62,.66), vec3(1.), ao); col *= 1.-vM*.05; diffuseColor.rgb = col;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n ${BUMP('gH', '.012')}`)
      .replace('#include <opaque_fragment>', `{ float fr = pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.2); vec3 am = reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.05)); outgoingLight += fr*(diffuseColor.rgb*.7+.3)*am*.7; outgoingLight += diffuseColor.rgb*am*.14; outgoingLight += gl*(diffuseColor.rgb*.5+vec3(.35,.3,.2)); }\n#include <opaque_fragment>`);
  };
  return m;
}
// 虹色クリーム：段の上から とろりと たれる
function coatMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: .2, metalness: 0, envMapIntensity: 1.25 }), u = m.userData.u = { pr: { value: 0 }, sh: { value: 1 }, hh: { value: .6 }, nf: { value: 11 }, sd: { value: 0 }, ph: { value: 0 }, t: U.time, gl: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    const F = `uniform float pr,sh,hh,nf,sd,ph,t,gl; float hf(float n){ return fract(sin(n*91.7+sd*13.1)*4375.85); }
      float drip(float x){ float k = x*nf, i = floor(k), f = fract(k)*2.-1.; float j = mod(i,nf); float l = .34+.62*hf(j); float w = mix(1.,.80,hf(j+7.)); float c = smoothstep(0.,1.,1.-pow(min(abs(f)/w,1.),2.6)); return hh*(.15+l*.80*c); }
      float front(float x){ float a = pr*(sh+hh*1.05); float d = drip(x); return a < sh ? a*(1.+.10*sin(x*37.7+sd)*step(.02,pr)) : sh+min(d, (a-sh)*(.75+.5*hf(floor(x*nf)+3.))); }`;
    s.vertexShader = s.vertexShader.replace('#include <common>', `attribute float aS; varying float vS; varying vec3 vOP; varying float vX; ${F}\n#include <common>`).replace('#include <begin_vertex>', '#include <begin_vertex>\n vS = aS; vOP = position; vX = uv.x; { float d = front(uv.x)-aS; transformed += normal*(.016+.016*smoothstep(-.1,.16,d)); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying float vS; varying vec3 vOP; varying float vX; float gH,gD; ${F} ${RAIN_GLSL}\n#include <common>`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n { float d0 = front(vX)-vS; float gw = length(vec2(dFdx(d0),dFdy(d0))), wp = length(dFdx(vViewPosition))*.7071+length(dFdy(vViewPosition))*.7071; gD = min(d0*2., d0*wp/max(gw,1e-5)); if(pr<=.001||d0<0.) discard; float k = clamp(gD/.075,0.,1.); gH = sqrt(max(0.,1.-(1.-k)*(1.-k)))*.055; }')
      .replace('#include <color_fragment>', `#include <color_fragment>\n { float sw = vX*2. + ph + vS*.10 + .035*sin(vX*18.85+vS*5.+sd); diffuseColor.rgb = mix(rain7(sw), vec3(1.), .06); diffuseColor.rgb *= .86+.14*smoothstep(0.,.05,gD); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n ${BUMP('gH', '1.')}`)
      .replace('#include <opaque_fragment>', `{ float fr = pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.5); outgoingLight += diffuseColor.rgb*(.10+gl*.5)+fr*.12; }\n#include <opaque_fragment>`);
  };
  return m;
}
// しぼったクリーム（段のすそを ぐるりと）
const dollopG = new THREE.SphereGeometry(1, 11, 8);
const pipeCache = {};
function pipeGeo(R, sz, type = 'sponge') { const k = R.toFixed(3) + type; if (pipeCache[k]) return pipeCache[k]; const n = Math.round(TAU * R / (sz * 1.72)), l = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = R * lerp(1, lobes(type, a, 0, 1), .8); l.push(tinted(dollopG, 0xffffff, new THREE.Matrix4().compose(V3(Math.sin(a) * r, sz * .5, Math.cos(a) * r), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a + .8, 0)), V3(sz, sz * (i % 2 ? .98 : .84), sz * .95)))); } return (pipeCache[k] = merge(l)); }
function pipeMat() { // 白い しぼりクリーム。虹がとどくと 1つずつ色づく
  const m = new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: .42, envMapIntensity: .8 }), u = m.userData.u = { pr: { value: 0 }, ph: { value: 0 } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', 'varying vec3 vOP;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `varying vec3 vOP; uniform float pr,ph; ${RAIN_GLSL}\n#include <common>`).replace('#include <color_fragment>', '#include <color_fragment>\n { float x = atan(vOP.x,vOP.z)/6.2832; float k = smoothstep(0.,.1,pr*1.1-abs(x)*2.); diffuseColor.rgb = mix(diffuseColor.rgb, mix(rain7(x*2.+ph),vec3(1.),.22), k); diffuseColor.rgb *= mix(vec3(.86,.78,.86),vec3(1.),smoothstep(0.,.09,vOP.y)); }')
      .replace('#include <opaque_fragment>', '{ float fr = pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.); vec3 am = reflectedLight.indirectDiffuse; outgoingLight += am*(.12+fr*.35); }\n#include <opaque_fragment>'); };
  return m;
}

class Layer {
  constructor(i, type, cols, parent) {
    this.i = i; this.type = type; this.L = layerGeo(i, type); this.R = this.L.R; this.h = this.L.h; this.cols = cols; const s = rr(0, 9);
    const g = this.g = new THREE.Group(); this.mat = cakeMat(); this.setCols(cols, s); this.body = mesh(this.L.g, this.mat); g.add(this.body);
    this.coat = mesh(this.L.g, coatMat(), false); this.coat.visible = false; Object.assign(this.coat.material.userData.u, { sh: { value: this.L.sh }, hh: { value: this.h }, nf: { value: Math.max(9, Math.round(this.R * 11.5)) }, sd: { value: s }, ph: { value: i * .13 } }); g.add(this.coat);
    this.pipe = mesh(pipeGeo(this.R + (i ? .015 : .06), i ? .098 : .13, type), pipeMat(), false); this.pipe.material.userData.u.ph.value = i * .13; g.add(this.pipe);
    this.sq = new Spring(0, 210, 10); this.tw = new Spring(0, 60, 5); this.y = 0; this.x = 0; this.z = 0; this.gl = 0; this.pr = 0; this.state = 'fly'; this.t = 0; parent.add(g);
  }
  setCols(c, s) { const u = this.mat.userData.u, k = [...c].sort((a, b) => a - b), n = new Set(c).size; let a = c[0], b = c[1], d = c[2]; if (n === 2) { a = k[0] === k[1] ? k[0] : k[2]; d = k[0] === k[1] ? k[2] : k[0]; } u.c1.value.copy(HUES[a]); u.c2.value.copy(HUES[b]); u.c3.value.copy(HUES[d]); this.pat = u.pat.value = n === 1 ? 1 : n === 2 ? 2 : 0; u.sd.value = s ?? 1; u.lh.value = this.h; u.nst.value = Math.round(this.R * 14); }
  setCream(p) { this.pr = p; this.coat.visible = p > .001; this.coat.material.userData.u.pr.value = p; this.pipe.material.userData.u.pr.value = clamp((p - .55) / .45); }
  dispose() { this.g.parent && this.g.parent.remove(this.g); this.mat.dispose(); this.coat.material.dispose(); this.pipe.material.dispose(); }
}

// ───────────────────────── 9. 台と、てっぺんの星 ─────────────────────────
function lathe(pts, seg = 64) { return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); }
function buildCakeStand(parent) {
  const g = new THREE.Group(), glaze = 0xffb9cd, P = [];
  const top = lathe([[0, .82], [1.7, .82], [1.84, .84], [1.9, .885], [1.9, .93], [1.84, .96], [1.7, .965], [0, .965]], 96), q = top.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), r = Math.hypot(x, z); if (r > 1.6) { const a = Math.atan2(x, z), k = 1 + .028 * (Math.abs(Math.sin(a * 11)) - .5) * sstep(1.6, 1.88, r) * 2; q.setX(i, x * k); q.setZ(i, z * k); q.setY(i, q.getY(i) + .03 * sstep(1.7, 1.95, r) * Math.abs(Math.sin(a * 11))); } } top.computeVertexNormals();
  { const c = [], q0 = hex(0xffe9b4), q1 = hex(0xfffaf2), C = new THREE.Color(); for (let i = 0; i < q.count; i++) { const r = Math.hypot(q.getX(i), q.getZ(i)); C.copy(q0).lerp(q1, sstep(1.62, 1.72, r)); c.push(C.r, C.g, C.b); } top.deleteAttribute('uv'); top.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); P.push(top); } P.push(tinted(lathe([[0, 0], [.92, 0], [.98, .04], [.95, .1], [.62, .18], [.34, .3], [.25, .44], [.27, .52], [.36, .55], [.36, .6], [.27, .63], [.3, .72], [.62, .82], [0, .83]], 48), glaze));
  for (let i = 0; i < 22; i++) { const a = (i + .5) / 22 * TAU; P.push(tinted(_lowG, i % 2 ? 0xffd45e : 0xff9db8, TRS([Math.sin(a) * 1.885, .9, Math.cos(a) * 1.885], [0, 0, 0], .045))); }
  g.add(mesh(merge(P), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22, envMapIntensity: 1.1 }))); g.position.set(CAKE.x, 0, CAKE.z); parent.add(g); return g;
}
const starPrims = (r = 1, t = .3, c = 0xffd23f) => { const l = [{ e: [0, 0, 0, r * .5, r * .5, t * .95], c, k: .1 }]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, x = Math.sin(a), y = Math.cos(a); l.push({ s: [x * r * .22, y * r * .22, 0, r * .30, x * r * .8, y * r * .8, 0, r * .15], c, k: r * .12 }); } return l; };
const matStar = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .24, metalness: .15, envMapIntensity: 1.35, emissive: 0xff9a1f, emissiveIntensity: .16 });
function buildTopper(parent) { // にっこり笑う 大きな星
  const G0 = new THREE.Group(), g = bakeSDF(starPrims(.62, .24), both({ e: [.2, -.05, .24, .07, .05, .1], c: 0xffa25e, soft: .03, front: 0 }), .036), F = g.userData.F, f = []; g.computeBoundingSphere(); G0.add(mesh(g, matStar));
  for (const sx of [-1, 1]) { const s = onSurf(F, sx * .125, .045); f.push(tinted(_eyeG, INK, facing(s.p, s.n, [.038, .052, .02])), tinted(_lowG, 0xffffff, facing(s.p.clone().add(V3(-.012, .018, .018)), s.n, [.014, .016, .008]))); } f.push(arcOnSurf(F, [[-.07, -.055], [-.035, -.088], [0, -.098], [.035, -.088], [.07, -.055]], .011, INK, .004));
  G0.add(mesh(merge(f), matGloss, false)); parent.add(G0); return G0;
}
