/* ============================================================
   3. 砂時計（中は一粒ずつ本当に落ちる砂のシミュレーション）
   ============================================================ */
const HC = V3(0, 4.05, 0), GH = 2.55, NECK = .115;
const glassR = y => { const t = Math.min(1, Math.abs(y) / GH); return NECK + 1.3 * sstep(0, .66, t) * (1 - .24 * sstep(.68, 1.06, t)); };

/* ---------- 砂粒 ---------- */
const SX = 160, SY = 292, SC = GH * 2 / SY;
const sand = {
  g: new Uint8Array(SX * SY), inside: new Uint8Array(SX * SY), order: [], tex: null, data: new Uint8Array(SX * SY * 4), lut: [],
  total: 0, topAtFlip: 1, passed: 0, budget: 0, flow: 0, down: -1, gen: 0, dirty: true,
  DIR: [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]],
  init() {
    const cells = [];
    for (let j = 0; j < SY; j++) { const y = (j + .5) * SC - GH, R = glassR(y) - .035; for (let i = 0; i < SX; i++) { const x = (i + .5 - SX / 2) * SC; if (i > 0 && j > 1 && i < SX - 1 && j < SY - 2 && Math.abs(x) < R) { this.inside[j * SX + i] = 1; cells.push(j * SX + i); } } }
    // 重力の向き8通りぶん、「下にある粒から動かす」順番を用意
    this.DIR.forEach(([dx, dy], k) => {
      const key = c => { const x = c % SX, y = c / SX | 0; return x * dx + y * dy; }; const B = new Map();
      for (const c of cells) { const q = key(c); (B.get(q) || B.set(q, []).get(q)).push(c); }
      const o = []; for (const q of [...B.keys()].sort((a, b) => b - a)) { const a = B.get(q); for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } for (const c of a) o.push(c); } this.order[k] = new Int32Array(o);
    });
    for (let q = 0; q < 4; q++) for (let s = 0; s < 8; s++) { const c = SAND[q].clone(), k = .74 + s * .062; const h = {}; c.multiplyScalar(k); if (s > 5) c.lerp(lin('#fff'), .25); this.lut.push([Math.pow(clamp(c.r, 0, 1), 1 / 2.2) * 255, Math.pow(clamp(c.g, 0, 1), 1 / 2.2) * 255, Math.pow(clamp(c.b, 0, 1), 1 / 2.2) * 255]); }
    // はじめ：上に冬の砂、下に少しだけ春の砂（もう春がはじまっている）
    const up = cells.filter(c => c >= SX * (SY / 2 + 3)).sort((a, b) => a - b), half = up.length; this.total = half * .60 | 0;
    const nUp = this.total * .82 | 0; for (let i = 0; i < nUp; i++) this.g[up[i]] = 1 + 3 * 8 + (rnd() * 8 | 0);
    const lo = cells.filter(c => c < SX * SY / 2).sort((a, b) => a - b); for (let i = 0; i < this.total - nUp; i++) this.g[lo[i]] = 1 + (rnd() < .06 ? 3 : 0) * 8 + (rnd() * 8 | 0);
    this.topAtFlip = this.total; this.passed = this.total - nUp;
    this.tex = new T.DataTexture(this.data, SX, SY, T.RGBAFormat); this.tex.magFilter = this.tex.minFilter = T.LinearFilter; this.paint();
  },
  /** 上の部屋に残る粒の数（downの逆側） */
  above(sign) { let n = 0; const m = SX * SY / 2; if (sign < 0) { for (let i = m; i < SX * SY; i++) if (this.g[i]) n++; } else for (let i = 0; i < m; i++) if (this.g[i]) n++; return n; },
  flip(sign) { this.down = sign; this.gen++; this.topAtFlip = Math.max(this.above(sign), this.total * .12); this.passed = 0; },
  step(theta, q, rate) {
    const g = this.g, ins = this.inside, gx = -Math.sin(theta), gy = -Math.cos(theta);
    const a = (Math.atan2(gy, gx) / TAU * 8 + 16) % 8, k0 = Math.floor(a), fr = a - k0; const jit = Math.min(fr, 1 - fr) > .06;
    const base = Math.round(a) & 7, ord = this.order[base], mid = SY / 2, sgn = gy < 0 ? -1 : 1, open = Math.abs(gy) > .42;
    this.budget = Math.min(this.budget + rate, 26); let passed = 0, moved = 0, rs = (Math.random() * 1e9) | 0;
    const D = this.DIR, off = D.map(d => d[1] * SX + d[0]);
    for (let n = 0; n < ord.length; n++) {
      let c = ord[n]; const v = g[c]; if (!v) continue;
      rs = (Math.imul(rs, 1664525) + 1013904223) | 0; const r = (rs >>> 8) & 1023;
      const k = jit ? ((r / 1024 < fr) ? (k0 + 1) & 7 : k0) : base; let val = v, c0 = c, ok = false;
      const tryGo = (t) => {
        if (!ins[t] || g[t]) return false;
        const y0 = c / SX | 0, y1 = t / SX | 0; // くびれを通る瞬間に、つぎの季節の色へ
        const cr = sgn < 0 ? (y0 >= mid && y1 < mid) : (y0 < mid && y1 >= mid);
        if (cr) { if (!open || this.budget < 1) return false; this.budget--; passed++; if (sgn === this.down) val = 1 + (((rs >>> 4) & 63) < 4 ? ((val - 1) >> 3) : q) * 8 + ((rs >>> 12) & 7); }
        c = t; return true;
      };
      for (let m = 0, M = 2 + ((r >> 4) & 3); m < M; m++) { if (tryGo(c + off[k])) ok = true; else break; }
      if (!ok) {
        const s = r & 1 ? 1 : 7; for (let m = 0; m < 4; m++) { if (tryGo(c + off[(k + s) & 7]) || tryGo(c + off[(k + 8 - s) & 7])) { ok = true; if (tryGo(c + off[k])) m++; } else break; }
        if (!ok && (r & 14) < 10 && !(k & 1)) { // ゆるやかな山になるよう、もう一歩よこへ
          const side = off[(k + (s === 1 ? 2 : 6)) & 7], dn = off[k], s2 = -side;
          if (ins[c + side] && !g[c + side] && ins[c + side * 2] && !g[c + side * 2] && !g[c + side * 2 + dn]) ok = tryGo(c + side * 2 + dn);
          else if (ins[c + s2] && !g[c + s2] && ins[c + s2 * 2] && !g[c + s2 * 2] && !g[c + s2 * 2 + dn]) ok = tryGo(c + s2 * 2 + dn);
        }
      }
      if (ok) { g[c0] = 0; g[c] = val; moved++; }
    }
    if (sgn === this.down) this.passed += passed; this.flow = mix(this.flow, passed / Math.max(rate, .01), .06); this.moved = moved; if (moved) this.dirty = true;
  },
  paint() { const g = this.g, d = this.data, L = this.lut; for (let i = 0; i < g.length; i++) { const v = g[i], o = i * 4; if (v) { const c = L[v - 1]; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; } else if (d[o + 3]) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; } } this.tex.needsUpdate = true; this.dirty = false; }
};
sand.init();

/* ---------- 形 ---------- */
const hg = new T.Group(); hg.position.copy(HC); scene.add(hg);
const woodFS = (a, b) => /* glsl */`vec3 lp=(vLP); float gr=texture2D(tNoise,vec2(lp.x*.35+lp.z*.35,lp.y*.05)*1.2).g, g2=texture2D(tNoise,vec2(lp.x*2.6+lp.z*2.6,lp.y*.22)).g; diffuseColor.rgb*=mix(vec3(${a}),vec3(${b}),gr*.6+g2*.4);
  vec3 V=normalize(cameraPosition-vWP), n=normalize(vWN), H=normalize(uSun+V); glow+=uSunCol*pow(max(dot(n,H),0.),42.)*.22; glow+=uFog*pow(1.-max(dot(n,V),0.),4.)*.12;
  float S=seasonD(.06+max(0.,vWP.y)*.012); vec4 nn=texture2D(tNoise,vWP.xz*.5); float k=smoothstep(.45,.75,n.y+(nn.g-.5)*.35)*capSnow(S); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),k); glow*=1.-k*.8;`;
const vLP = { vary: 'varying vec3 vLP;', vs: 'vLP=position;' };
const woodMat = seasonal('MeshLambertMaterial', { ...vLP, fs: woodFS('.23,.085,.035', '.62,.30,.13') });
const brassMat = seasonal('MeshLambertMaterial', { ...vLP, fs: /* glsl */`diffuseColor.rgb=vec3(.72,.43,.11); vec3 V=normalize(cameraPosition-vWP), n=normalize(vWN), R=reflect(-V,n); float b=smoothstep(-.1,.5,R.y)*.55+smoothstep(.55,.62,R.y+.12*sin(R.x*5.))*.8+smoothstep(-.5,-.2,-abs(R.y+.35))*.12; glow+=vec3(1.,.70,.28)*b*.55+uSunCol*pow(max(dot(R,uSun),0.),50.)*.9; float S=seasonD(.1); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),smoothstep(.6,.8,n.y)*capSnow(S));` });
const lathe = (pts, s = 56) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), s);
{
  const capP = [[0, 0], [1.58, 0], [1.70, .03], [1.76, .10], [1.74, .17], [1.62, .21], [1.60, .26], [1.66, .31], [1.64, .38], [1.52, .42], [0, .44]];
  for (const s of [1, -1]) {
    const c = add(lathe(capP.map(([a, b]) => [a * 1.09, b])), woodMat, 'cr', hg); c.position.y = s > 0 ? GH - .01 : -GH + .01; if (s < 0) c.rotation.x = Math.PI;
    const t = add(new T.TorusGeometry(1.22, .065, 10, 60), brassMat, 'cr', hg); t.rotation.x = Math.PI / 2; t.position.y = s * (GH - .05);
    const k = add(lathe([[0, 0], [.34, .0], [.36, .05], [.22, .11], [.10, .16], [0, .17]], 28), brassMat, 'c', hg); k.position.y = s * (GH + .42); if (s < 0) k.rotation.x = Math.PI;
  }
  const L = GH * 2 - .02, pp = []; for (let i = 0; i <= 44; i++) { const t = i / 44, u = Math.abs(t - .5) * 2; let r = .085 + .035 * Math.cos(u * Math.PI * 1.0) + .05 * Math.exp(-Math.pow((u - .62) * 16, 2)) + .05 * Math.exp(-Math.pow((u - .72) * 22, 2)) + .06 * sstep(.9, .97, u); pp.push([r, t * L - L / 2]); }
  for (const [x, z] of [[-1.63, .22], [1.63, .22]]) { const p = add(lathe(pp, 16), woodMat, 'cr', hg); p.position.set(x, 0, z - .22); }
  for (const s of [1, -1]) { const t = add(new T.TorusGeometry(NECK + .085, .05, 10, 28), brassMat, 'c', hg); t.rotation.x = Math.PI / 2; t.position.y = s * .10; }
  // 支える台（動かない）
  const st = new T.Group(); scene.add(st);
  const ped = add(lathe([[0, .34], [1.18, .34], [1.26, .30], [1.28, .22], [1.44, .19], [1.52, .13], [1.54, -.3]].reverse(), 60), seasonal('MeshLambertMaterial', { fs: `vec4 n=texture2D(tNoise,(vWP.xz+vWP.y)*.7); diffuseColor.rgb=mix(vec3(.42,.38,.35),vec3(.66,.61,.55),n.g*.6+n.b*.4); float S=seasonD(.03); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.36,.10),smoothstep(.55,.75,n.r)*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),smoothstep(.5,.8,vWN.y+(n.g-.5)*.6)*capSnow(S)*.9);` }), 'cr', st);
  const post = add(lathe([[.0, -.2], [.42, -.2], [.42, .25], [.30, .42], [.24, .8], [.20, 2.2], [.23, 3.2], [.28, 3.42], [.27, 3.6], [.22, 3.78], [.12, 3.88], [0, 3.9]], 26), woodMat, 'cr', st); post.position.set(0, 0, -2.28);
  const ax = add(new T.CylinderGeometry(.075, .075, 2.2, 14), brassMat, 'c', st); ax.rotation.x = Math.PI / 2 - .14; ax.position.set(0, HC.y - .17, -1.15);
  const hub = add(new T.SphereGeometry(.13, 18, 12), brassMat, 'c', hg); hub.scale.set(1, 1, .8); hub.position.set(0, 0, .17);
}
const lathePts = (o, n = 64) => { const p = []; for (let i = 0; i <= n; i++) { const y = mix(-GH, GH, i / n); p.push([Math.max(.02, glassR(y) + o), y]); } return p; };
/* 砂：前がわのガラスに沿う面＋奥がわの面（上から見える砂の表面になる） */
const sandMat = back => new T.ShaderMaterial({
  side: back ? T.BackSide : T.FrontSide, uniforms: Object.assign({ tSand: { value: sand.tex } }, U),
  vertexShader: 'varying vec3 vL,vN,vW; void main(){ vL=position; vN=mat3(modelMatrix)*normal; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: COMMON + /* glsl */`
  uniform sampler2D tSand; varying vec3 vL,vN,vW;
  void main(){ vec2 uv=vec2(vL.x/${(SX * SC).toFixed(5)}+.5,vL.y/${(GH * 2).toFixed(4)}+.5); vec4 s=texture2D(tSand,uv); if(s.a<.42) discard; vec3 c=s.rgb/s.a; c*=c; 
    float gn=h21(floor(uv*vec2(${SX}.,${SY}.)*1.7)); c*=.86+.3*gn; vec2 px=vec2(1./${SX}.,1./${SY}.);
    vec3 up=vec3(0.,1.,0.); vec3 n=normalize(vN); vec3 V=normalize(cameraPosition-vW);
    ${back ? 'c*=1.22; float l=.95;' : `float e=texture2D(tSand,uv+px*vec2(-2.,2.)).a-texture2D(tSand,uv+px*vec2(2.,-2.)).a; float rim=1.-smoothstep(.1,1.,min(texture2D(tSand,uv+px*vec2(0.,3.)).a,texture2D(tSand,uv-px*vec2(0.,3.)).a)); float l=.52+.55*max(dot(n,normalize(uSun+vec3(0.,0.,.5))),0.)+.16*n.y; l*=.62+.38*smoothstep(.0,.55,dot(n,V)); l+=rim*.12;`}
    c*=l*mix(vec3(1.),uSunCol,.4); c+=step(.985,gn)*.22*(.5+.5*sin(uTime*3.+gn*9e3)); gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
});
{ const g = lathe(lathePts(-.035), 48); hg.add(new T.Mesh(g, sandMat(true))); hg.add(new T.Mesh(g, sandMat(false))); }
const glassMat = back => new T.ShaderMaterial({
  side: back ? T.BackSide : T.FrontSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: U,
  vertexShader: 'varying vec3 vL,vN,vW; void main(){ vL=position; vN=mat3(modelMatrix)*normal; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: COMMON + /* glsl */`varying vec3 vL,vN,vW;
  void main(){ vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.); vec3 V=normalize(cameraPosition-vW), R=reflect(-V,n); float nv=max(dot(n,V),0.); float fr=.04+.96*pow(1.-nv,3.2);
    vec3 env=mix(uFog,uTop,smoothstep(-.1,.8,R.y)); env=mix(env,vec3(.30,.42,.22),smoothstep(.0,-.35,R.y)*.7);
    float win=smoothstep(.05,.0,abs(R.x+.62+R.y*.12)-.13)*smoothstep(-.35,.1,R.y)*smoothstep(.95,.7,R.y); win*=.72+.28*smoothstep(.02,.03,abs(R.y-.28)); float win2=smoothstep(.04,.0,abs(R.x-.80)-.035)*smoothstep(-.3,.2,R.y);
    vec3 c=sqrt(env)*fr*${back ? '.30' : '.62'}; float a=fr*${back ? '.30' : '.55'}+.03; c+=vec3(.90,.97,1.)*.030;
    c+=${back ? '.0' : '1.'}*(vec3(1.)*(win*.42+win2*.24)+uSunCol*pow(max(dot(R,uSun),0.),180.)*1.4); a+=${back ? '.0' : '1.'}*(win*.32+win2*.15);
    // 冬はガラスに霜の花が育ち、春にとけのこる
    float S=seasonD(.05); float fz=clamp(wS(S,3.)*smoothstep(.1,.6,uAge.w)+wS(S,0.)*(1.-smoothstep(.0,.22,uAge.x))*.7,0.,1.); vec2 q=vec2(atan(vL.x,vL.z)*1.2,vL.y*.8); float nf=texture2D(tNoise,q*.55).g*.55+texture2D(tNoise,q*vec2(2.2,1.4)).b*.45; float eg=smoothstep(.9,2.5,abs(vL.y)); float ft=smoothstep(.62,.80,nf+eg*fz*.42-.12*(1.-fz))*fz*.75; c=c*(1.-ft*.6)+vec3(.86,.94,1.)*ft*${back ? '.25' : '.7'}; a=mix(a,1.,ft*${back ? '.2' : '.62'});
    gl_FragColor=vec4(c,clamp(a,0.,1.));
  }`
});
{ const g = lathe(lathePts(.0, 80), 64); const b = new T.Mesh(g, glassMat(true)); b.renderOrder = 4; hg.add(b); const f = new T.Mesh(g, glassMat(false)); f.renderOrder = 6; hg.add(f); }

/* ---------- まわす ---------- */
const flip = {
  th: 0, v: 0, idx: 0, rest: 0, grab: false, hint: 0, impulse: 0,
  /** ポンとさわった時：半回転 */
  tap(dir = 1) { if (Math.abs(this.rest * Math.PI - this.th) > 1.5) return false; this.rest = this.idx + dir; this.v += dir * 2.2; sfx.whoosh(); return true; },
  update(dt) {
    if (!this.grab) {
      const t = this.rest * Math.PI + this.hint; const k = 26, d = 6.6;
      const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((t - this.th) * k - this.v * d) * h; this.v = clamp(this.v, -7.5, 7.5); this.th += this.v * h; }
    }
    while (Math.abs(this.th - this.idx * Math.PI) > 1.78) { this.idx += Math.sign(this.th - this.idx * Math.PI); onFlip(); }
    hg.rotation.z = this.th;
  },
  release() { this.grab = false; const o = this.th - this.idx * Math.PI; this.rest = this.idx; if (this.idx !== this.i0) return; if (Math.abs(o) > .62) this.rest += Math.sign(o); else if (Math.abs(this.v) > 2.6) this.rest += Math.sign(this.v); }
};
