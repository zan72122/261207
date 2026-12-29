/* ============================================================
   部品 20  Animal  ─ 動物のぬいぐるみ（汎用）
   15 種 × 毛色 4 色 × 大きさ × 身につける物 を引数で選ぶ。歩く・見る・喜ぶ・食べる・こねる は全種共通。
     const a = new PARTS.Animal({ pack, mask, kind:'rabbit', palette:{a,b,c,p}, size:1, wear:{ scarf:[L,C,H], bow:…, chef:true, bell:… } })
     scene.add(a.group);  毎フレーム a.update(dt)
     a.walk([Vector3,…], speed) → Promise    a.look(Vector3|null)
     a.joy(n) 跳ねて喜ぶ  a.wave() 手をふる  a.nod()  a.munch(sec) もぐもぐ  a.pose={armL,armR,…}
     a.hand  … 持つ物を置く場所（世界座標を返す）
   PARTS.ANIMALS … 種類の一覧（標準の色・大きさ）。色を足せば「色ちがい」がすぐ作れる
   ============================================================ */
PARTS.ANIMALS = {
  rabbit: { a: [.93, .022, 70], b: [.965, .012, 85], c: [.8, .05, 60], p: [.80, .095, 12], wear: { bow: [.70, .15, 15] } },
  cat: { a: [.80, .125, 68], b: [.955, .025, 85], c: [.62, .135, 52], p: [.80, .095, 20], wear: { bell: [.86, .15, 88] } },
  pig: { a: [.86, .070, 10], b: [.94, .03, 20], c: [.77, .105, 10], p: [.75, .11, 10], wear: { scarf: [.80, .09, 150] } },
  frog: { a: [.77, .145, 135], b: [.95, .055, 110], c: [.66, .14, 138], p: [.8, .1, 20], wear: { tie: [.66, .17, 28] } },
  dog: { a: [.75, .105, 65], b: [.96, .022, 85], c: [.55, .09, 55], p: [.82, .07, 30], wear: { scarf: [.62, .12, 250] } },
  bear: { a: [.60, .085, 55], b: [.90, .045, 80], c: [.45, .07, 50], p: [.80, .075, 40] },
  panda: { a: [.955, .012, 85], b: [.95, .02, 85], c: [.34, .022, 280], p: [.8, .08, 15], wear: { scarf: [.70, .15, 30] } },
  sheep: { a: [.955, .020, 88], b: [.9, .04, 60], c: [.80, .055, 55], p: [.80, .085, 20], wear: { bow: [.72, .10, 235] } },
  penguin: { a: [.42, .065, 255], b: [.965, .012, 90], c: [.80, .145, 70], p: [.8, .1, 20], wear: { scarf: [.68, .17, 22] } },
  fox: { a: [.72, .155, 52], b: [.965, .018, 85], c: [.38, .045, 40], p: [.5, .05, 40], wear: { scarf: [.70, .10, 165] } },
  elephant: { a: [.75, .040, 250], b: [.90, .02, 250], c: [.62, .04, 255], p: [.83, .075, 10], size: 1.16, wear: { bow: [.85, .13, 90] } },
  lion: { a: [.85, .110, 82], b: [.955, .035, 88], c: [.60, .130, 50], p: [.80, .09, 35], size: 1.06 },
  giraffe: { a: [.88, .105, 88], b: [.95, .035, 85], c: [.60, .100, 55], p: [.84, .07, 30], wear: { scarf: [.66, .13, 200] } },
  unicorn: { a: [.965, .014, 320], b: [.88, .055, 5], c: [.80, .1, 330], p: [.88, .13, 90], rainbow: 1, size: 1.05 },
  dragon: { a: [.82, .100, 165], b: [.955, .050, 100], c: [.82, .140, 75], p: [.80, .095, 335], size: 1.06 }
};
{
  const V = (x, y, z) => new THREE.Vector3(x, y, z), { clamp, damp, Spring, oklch } = PARTS;
  const col = c => c.isColor ? c : oklch(...c);
  const shared = {};
  const eyeKit = () => shared.eye ??= (() => {
    const ball = new THREE.SphereGeometry(1, 24, 18), dark = PARTS.solid({ color: oklch(.20, .035, 45), rough: .12 }), hi = new THREE.MeshBasicMaterial({ color: oklch(.985, .012, 90) });
    const arc = new THREE.TorusGeometry(1, .24, 8, 18, Math.PI * .86); arc.rotateZ(Math.PI * .07); const lid = PARTS.solid({ color: oklch(.26, .04, 45), rough: .5 });
    return { ball, dark, hi, arc, lid, mouth: PARTS.solid({ color: oklch(.42, .11, 18), rough: .6 }), tongue: PARTS.solid({ color: oklch(.74, .13, 14), rough: .4 }) };
  })();
  /* 毛色の素材。塗り分けマスク(R,G)で 4 色を選び、B は線。ほっぺはシェーダで描く */
  const furMaterial = (mask, pal, meta, rainbow) => {
    const u = { tK: { value: mask }, cA: { value: col(pal.a) }, cB: { value: col(pal.b) }, cC: { value: col(pal.c) }, cP: { value: col(pal.p) }, uBlush: { value: V(...meta.blush) }, uRain: { value: rainbow ? 1 : 0 } };
    const m = PARTS.soft({ color: new THREE.Color(1, 1, 1), rough: .82, sss: .42, sssTint: oklch(.80, .09, 45), fuzz: .75, grain: .30, grainScale: 95, key: 'fur', hook: (sh, add) => {
      Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKuv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKuv=uv;');
      let f = sh.fragmentShader; f = f.replace('#include <common>', '#include <common>\nvarying vec2 vKuv; uniform sampler2D tK; uniform vec3 cA,cB,cC,cP,uBlush; uniform float uRain;');
      f = add(f, 'map_fragment', `{ vec3 k=texture2D(tK,vKuv).rgb; k.rg=smoothstep(.3,.7,k.rg); vec3 cc=cC; if(uRain>.5){ float t=vObj.y*5.2+vObj.x*1.6-vObj.z*2.2; cc=.72+.24*cos(6.2832*(t*.42+vec3(.02,.36,.68))); cc=mix(vec3(dot(cc,vec3(.33))),cc,.82); cc*=cc; }
        vec3 c=mix(mix(cA,cB,k.r),mix(cc,cP,k.r),k.g); float n=pNoise(vObj*22.)*.6+pNoise(vObj*70.)*.4; c*=.93+.13*n;
        vec3 q=vObj-uBlush; q.x=abs(vObj.x)-uBlush.x; float bl=exp(-dot(q*vec3(1.,1.35,.8),q*vec3(1.,1.35,.8))/.0021)*step(0.,vObj.z); c=mix(c,vec3(.84,.27,.22),bl*.42);
        c=mix(c,vec3(.040,.018,.012),smoothstep(.25,.75,k.b)); diffuseColor.rgb=c; }`);
      sh.fragmentShader = f;
    } });
    return m;
  };
  /* 身につける物：どれも (色) → Object3D。首の位置が原点 */
  const cloth = c => PARTS.soft({ color: col(c), rough: .8, sss: .3, sssTint: col(c), fuzz: .5, grain: .5, grainScale: 160, ao: false, key: 'cloth' });
  const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  PARTS.wear = {
    scarf(c) { const g = new THREE.Group(), m = cloth(c), t = mesh(new THREE.TorusGeometry(.165, .046, 12, 36), m); t.rotation.x = Math.PI / 2; t.scale.set(1.08, 1, 1); const e = mesh(new THREE.CapsuleGeometry(.040, .13, 6, 14), m); e.scale.z = .55; e.position.set(.105, -.10, .175); e.rotation.set(-.18, 0, .16); const k = mesh(new THREE.SphereGeometry(.052, 16, 12), m); k.position.set(.085, -.005, .165); g.add(t, e, k); return g; },
    bow(c) { const g = new THREE.Group(), m = cloth(c); for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.06, 18, 14), m); e.scale.set(1.12, .82, .5); e.position.set(s * .066, 0, .205); e.rotation.z = s * .25; g.add(e); } const k = mesh(new THREE.SphereGeometry(.028, 14, 10), m); k.position.z = .222; g.add(k); return g; },
    tie(c) { const g = PARTS.wear.bow(c); g.scale.set(1.05, .85, 1); return g; },
    bell(c) { const g = new THREE.Group(), t = mesh(new THREE.TorusGeometry(.172, .020, 10, 36), cloth([.62, .17, 25])); t.rotation.x = Math.PI / 2; const b = mesh(new THREE.SphereGeometry(.040, 20, 16), PARTS.solid({ color: col(c), rough: .28, metal: .75 })); b.position.set(0, -.045, .185); g.add(t, b); return g; },
    chef() { const g = new THREE.Group(), m = cloth([.965, .012, 90]), p = [[.150, 0], [.158, .012], [.156, .095], [.150, .110]].map(q => new THREE.Vector2(...q)); g.add(mesh(new THREE.LatheGeometry(p, 40), m)); const s = new THREE.SphereGeometry(.205, 40, 26), a = s.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), t = Math.atan2(x, z), f = 1 + .055 * Math.cos(t * 8) * clamp(1 - y / .2, 0, 1); a.setXYZ(i, x * f, y * .62, z * f); } s.computeVertexNormals(); const b = mesh(s, m); b.position.y = .185; g.add(b); return g; },
    apron(c) { const g = new THREE.Group(), s = new THREE.SphereGeometry(1, 30, 24, Math.PI * .18, Math.PI * .64, Math.PI * .26, Math.PI * .50), m = cloth(c); m.side = THREE.DoubleSide; const o = mesh(s, m); o.scale.set(.247, .292, .230); o.position.y = -.20; g.add(o); const pk = mesh(new THREE.CapsuleGeometry(.03, .06, 6, 12), cloth([.74, .11, 25])); pk.rotation.z = Math.PI / 2; pk.scale.z = .3; pk.position.set(0, -.245, .232); g.add(pk); return g; }
  };
  PARTS.Animal = class Animal {
    constructor({ pack, mask, kind = 'rabbit', palette = {}, size = 1, wear, seed = Math.random() * 1e5 }) {
      const std = PARTS.ANIMALS[kind], pal = { ...std, ...palette }, M = this.meta = pack.json('animals')[kind]; this.kind = kind; this.size = size * (std.size || 1); this.rnd = PARTS.rng(seed);
      const g = pack.geometry('animal_' + kind), G = M.g, B = this.bone = {}, mk = (n, x, y, z, p) => { const b = new THREE.Bone(); b.name = n; b.rest = V(x, y, z); b.position.set(x, y, z); if (p) { b.position.sub(p.rest); p.add(b); } return B[n] = b; };
      const root = mk('root', 0, 0, 0), body = mk('body', 0, .12, 0, root), hd = mk('head', 0, .545 + G, .0, body); mk('armL', -.185, .475, .03, body); mk('armR', .185, .475, .03, body); mk('legL', -.115, .13, 0, root); mk('legR', .115, .13, 0, root); mk('earL', -.20, .93 + G, 0, hd); mk('earR', .20, .93 + G, 0, hd); mk('tail', 0, .22, -.19, body);
      const order = ['body', 'head', 'armL', 'armR', 'legL', 'legR', 'earL', 'earR', 'tail'].map(n => B[n]); root.updateMatrixWorld(true);
      this.mat = furMaterial(mask, pal, M, pal.rainbow); const m = this.mesh = new THREE.SkinnedMesh(g, this.mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.add(root); m.bind(new THREE.Skeleton(order));
      const K = eyeKit(), [ex, ey, ez, nx, ny, nz, er] = M.eye; this.eyes = [];
      for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * ex, ey, ez).sub(hd.rest); e.lookAt(V(s * (ex + nx * .8), ey + ny * .5, ez + nz + .5).sub(hd.rest)); const o = new THREE.Group(), b = new THREE.Mesh(K.ball, K.dark); b.scale.set(er, er * 1.2, er * .46); const h = new THREE.Mesh(K.ball, K.hi); h.scale.setScalar(er * .30); h.position.set(-er * .28, er * .42, er * .38); const h2 = new THREE.Mesh(K.ball, K.hi); h2.scale.setScalar(er * .14); h2.position.set(er * .30, -er * .42, er * .38); o.add(b, h, h2); const c = new THREE.Mesh(K.arc, K.lid); c.scale.set(er * .95, er * .95, er * .95); c.position.set(0, -er * .3, er * .16); c.visible = false; e.add(o, c); hd.add(e); this.eyes.push({ e, o, c }); }
      { const mo = this.mouth = new THREE.Group(), [x, y, z, a, b, c] = M.mouth; mo.position.set(x, y, z).sub(hd.rest); mo.lookAt(V(x + a, y + b * .4, z + c + .5).sub(hd.rest)); const o = new THREE.Mesh(K.ball, K.mouth); o.scale.set(.040, .040, .012); const t = new THREE.Mesh(K.ball, K.tongue); t.scale.set(.025, .018, .009); t.position.set(0, -.016, .006); mo.add(o, t); mo.scale.setScalar(.001); mo.visible = false; hd.add(mo); }
      wear = wear ?? std.wear ?? {}; for (const k in wear) { if (!wear[k]) continue; const o = PARTS.wear[k](wear[k]); if (k === 'chef') { o.position.set(0, .985 + G, -.02).sub(hd.rest); o.rotation.x = -.10; hd.add(o); } else if (k === 'apron') { o.position.set(0, .53, 0).sub(body.rest); body.add(o); } else { o.position.set(0, .515 + (G ? G * .15 : 0), 0).sub(body.rest); if (G) o.scale.setScalar(.72); body.add(o); } o.traverse(q => q.isMesh && (q.castShadow = true)); }
      this.group = new THREE.Group(); this.group.add(m); this.group.scale.setScalar(this.size); this.group.userData.animal = this;
      this.t = this.rnd() * 10; this.phase = 0; this.speed = 0; this.face = 0; this.lookT = null; this.yaw = 0; this.pitch = 0; this.blink = 1 + this.rnd() * 3; this.happy = 0; this.open = 0; this.munching = 0;
      this.sq = new Spring({ k: 260, d: 13, x: 1 }); this.jump = new Spring({ k: 0, d: 0 }); this.y = 0; this.vy = 0; this.jumps = 0; this.ears = new Spring({ k: 130, d: 7 }); this.tail = new Spring({ k: 60, d: 5 }); this.arm = [new Spring({ k: 110, d: 13 }), new Spring({ k: 110, d: 13 })]; this.armO = [new Spring({ k: 110, d: 13 }), new Spring({ k: 110, d: 13 })]; this.roll = new Spring({ k: 70, d: 8 }); this.lean = new Spring({ k: 90, d: 12 }); this.nodS = new Spring({ k: 120, d: 9 });
      this.pose = { arm: [0, 0], out: [0, 0], lean: 0 }; this.path = null; this.waveT = 0; this.wag = 0; this.tmp = V(0, 0, 0);
    }
    get pos() { return this.group.position; }
    get headPos() { return this.bone.head.getWorldPosition(V(0, 0, 0)).add(V(0, .24 * this.size, .05)); }
    get hand() { const s = this.size, p = this.group.position, a = this.group.rotation.y, d = this.meta.kindHand || .34; return V(p.x + Math.sin(a) * d * s, p.y + (.44 + this.meta.g * .55) * s * this.sq.x, p.z + Math.cos(a) * d * s); }
    walk(pts, speed = .9) { this.path?.res(false); return new Promise(res => this.path = { pts: pts.map(p => p.clone()), i: 0, speed, res }); }
    turn(a) { this.faceT = a; }
    look(p) { this.lookT = p; }
    joy(n = 2) { this.jumps = Math.max(this.jumps, n); this.happy = Math.max(this.happy, .5 + n * .42); this.wag = 1.5; }
    wave(t = 1.6) { this.waveT = t; }
    nod() { this.nodS.kick(4.5); }
    munch(t = 1.6) { this.munching = t; }
    boing(v = 2.2) { this.sq.kick(-v); this.ears.kick(3 * v); }
    update(dt) {
      this.t += dt; const { bone: B, group: g, pose } = this; let moving = 0;
      if (this.path) { const P = this.path, p = P.pts[P.i], dx = p.x - g.position.x, dz = p.z - g.position.z, d = Math.hypot(dx, dz), s = P.speed * dt; if (d <= s + .001) { g.position.x = p.x; g.position.z = p.z; if (++P.i >= P.pts.length) { this.path = null; P.res(true); } } else { g.position.x += dx / d * s; g.position.z += dz / d * s; this.faceT = Math.atan2(dx, dz); } moving = P.speed; }
      this.speed = damp(this.speed, moving, 12, dt); if (this.faceT !== undefined) { let d = this.faceT - this.face; d = Math.atan2(Math.sin(d), Math.cos(d)); this.face += d * (1 - Math.exp(-9 * dt)); } g.rotation.y = this.face;
      this.phase += dt * (this.speed > .05 ? 7.5 + this.speed * 3.2 : 0); const w = clamp(this.speed * 1.4), sp = Math.sin(this.phase), bob = Math.abs(sp) * .055 * w;
      if (this.jumps > 0 && this.y <= 0 && this.vy <= 0) { this.jumps--; this.vy = 1.75 + this.rnd() * .35; this.sq.kick(3.2); }
      if (this.y > 0 || this.vy > 0) { this.vy -= 8.6 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.vy = 0; this.sq.kick(-3.4); this.ears.kick(-5); this.onLand && this.onLand(); } }
      g.position.y = (this.baseY || 0) + (this.y + bob) * this.size;
      const br = Math.sin(this.t * 2.1) * .008, q = this.sq.step(dt) + br; this.mesh.scale.set(1 / Math.sqrt(Math.max(.4, q)), q, 1 / Math.sqrt(Math.max(.4, q)));
      // 視線
      let ty = 0, tp = 0; if (this.lookT) { const h = this.tmp.copy(g.position); h.y += (.76 + this.meta.g) * this.size; const l = this.lookT, dx = l.x - h.x, dz = l.z - h.z; let a = Math.atan2(dx, dz) - this.face; a = Math.atan2(Math.sin(a), Math.cos(a)); ty = clamp(a, -1.05, 1.05); tp = clamp(-Math.atan2(l.y - h.y, Math.hypot(dx, dz)), -.5, .55); if (Math.abs(a) > 2.2) ty = 0; } else { ty = Math.sin(this.t * .43) * .28 * Math.sin(this.t * .17); tp = Math.sin(this.t * .31) * .05; }
      this.yaw = damp(this.yaw, ty, 6, dt); this.pitch = damp(this.pitch, tp, 6, dt); this.roll.t = Math.sin(this.t * .7) * .035 + (this.happy > 0 ? Math.sin(this.t * 9) * .10 : 0) + sp * .05 * w; this.lean.t = pose.lean + this.speed * .10; const ln = this.lean.step(dt);
      if (this.munching > 0) this.munching -= dt; const mu = this.munching > 0 ? Math.sin(this.t * 17) : 0;
      B.head.rotation.set(this.pitch - ln * .7 + this.nodS.step(dt) * .12 + mu * .035, this.yaw, this.roll.step(dt)); B.body.rotation.set(ln, sp * .08 * w, -sp * .05 * w);
      B.legL.rotation.x = sp * .75 * w; B.legR.rotation.x = -sp * .75 * w; if (this.y > 0) { B.legL.rotation.x = .35; B.legR.rotation.x = -.25; }
      // 腕：arm = 前へ上げる角度, out = 横へ開く角度
      if (this.waveT > 0) this.waveT -= dt; const up = this.y > 0 ? 1 : 0;
      for (const i of [0, 1]) { const s = i ? 1 : -1; this.arm[i].t = pose.arm[i]; this.armO[i].t = pose.out[i] + up * 1.5 + (i && this.waveT > 0 ? 2.25 : 0) + (this.happy > 0 && !pose.arm[i] ? .5 : 0); const a = this.arm[i].step(dt), o = this.armO[i].step(dt); B[i ? 'armR' : 'armL'].rotation.set(-a + s * sp * .6 * w, 0, s * (o + (i && this.waveT > 0 ? Math.sin(this.t * 13) * .32 : 0)) + s * Math.sin(this.t * 2.1) * .03); }
      const e = this.ears; e.t = -this.speed * .10 - this.vy * .10; const er = e.step(dt); if (this.t > (this.earT || 2)) { this.earT = this.t + 2 + this.rnd() * 5; e.kick(2.2); } B.earL.rotation.set(er * .8, 0, er * .35 + .02); B.earR.rotation.set(er * .8, 0, -er * .35);
      if (this.kind === 'dragon') { const f = (up ? Math.sin(this.t * 26) * .55 : Math.sin(this.t * 3.2) * .12); B.earL.rotation.set(0, f, f * .4); B.earR.rotation.set(0, -f, -f * .4); }
      if (this.wag > 0) this.wag -= dt; this.tail.t = Math.sin(this.t * (this.wag > 0 ? 15 : 2.4)) * (this.wag > 0 ? .5 : .16); B.tail.rotation.set(0, this.tail.step(dt), 0);
      // まばたき・笑い目・口
      if (this.happy > 0) this.happy -= dt; this.blink -= dt; if (this.blink < -.13) this.blink = 1.6 + this.rnd() * 3.6; const hp = this.happy > 0 || this.munching > 0, bl = this.blink < 0 ? Math.abs(this.blink + .065) / .065 : 1;
      for (const { o, c } of this.eyes) { o.visible = !hp; c.visible = hp; o.scale.y = Math.max(.1, bl); }
      const om = this.munching > 0 ? .35 + .45 * Math.max(0, mu) : this.happy > 0 ? 1 : this.openT || 0; this.open = damp(this.open, om, 22, dt); this.mouth.visible = this.open > .06; this.mouth.scale.set(.75 + this.open * .35, Math.max(.02, this.open), 1);
    }
  };
}
