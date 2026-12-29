/* 部品ストックの検証：パン屋の部品を 1 行も直さずに、別の題材「雪あそび」の場面を組む。
   作り方： node build.mjs <node_modules の親> <assets.bin> demo.html reuse-demo.js */
(async () => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), { oklch } = PARTS, pack = await PARTS.Pack.load(document.getElementById('assets').textContent), am = await pack.texture('animal_m');
  const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(innerWidth, innerHeight); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; document.body.append(r.domElement); PARTS.view.res.value.set(r.domElement.width, r.domElement.height);
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, .1, 60); cam.position.set(0, 2.3, 4.6); cam.lookAt(0, .7, -.4); s.background = oklch(.86, .05, 235); s.fog = new THREE.Fog(oklch(.88, .04, 235), 6, 16);
  s.add(new THREE.HemisphereLight(oklch(.92, .05, 235), oklch(.86, .04, 300), 2.2)); const sun = new THREE.DirectionalLight(oklch(.93, .08, 70), 2.6); sun.position.set(3, 4, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); s.add(sun);
  const snow = PARTS.soft({ color: oklch(.95, .018, 240), sss: .9, sssTint: oklch(.80, .08, 260), grain: .5, grainScale: 30, ao: false, key: 'snow' }), ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30, 90, 90).rotateX(-Math.PI / 2), snow), P = ground.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, z < -1.5 ? (Math.sin(x * .7) + 1.3) * .22 * Math.min(1, (-1.5 - z) * .6) : 0); } ground.geometry.computeVertexNormals(); ground.receiveShadow = true; s.add(ground);
  // ① SoftBlob：生地 → 雪のかたまり
  const ball = new PARTS.SoftBlob({ detail: 4, radius: .55, flat: .86, material: snow }); ball.group.position.set(0, 0, .7); s.add(ball.group);
  // ② Animal：毛色と小物を引数だけで変える
  const cast = [['rabbit', { a: [.78, .06, 250], b: [.95, .02, 250] }, { scarf: [.68, .16, 25] }], ['bear', { a: [.90, .03, 80], b: [.97, .015, 80] }, { scarf: [.70, .12, 200] }], ['penguin', {}, { bow: [.80, .14, 88] }]].map(([kind, palette, wear], i) => { const a = new PARTS.Animal({ pack, mask: am, kind, palette, wear, seed: i }); a.pos.set((i - 1) * 1.25, 0, -.35 - .2 * (i & 1)); a.look(V(0, .5, 1)); s.add(a.group); return a; });
  // ③ Cutter：抜き型 → 雪の型
  const out = pack.json('outline'); ['star', 'heart', 'rabbit', 'fish'].forEach((k, i) => { const c = new PARTS.Cutter({ outline: out[k], color: [.74, .12, 200 + i * 40], size: .15 }); c.group.position.set((i - 1.5) * .55, .04, 1.75); c.group.rotation.x = .3; s.add(c.group); });
  // ④ Garland ⑤ Contact ⑥ Fx ⑦ Sound ⑧ Touch
  const g = new PARTS.Garland({ a: V(-3, 2.5, -1.6), b: V(3, 2.5, -1.6), sag: .16, n: 12, size: .24 }); s.add(g.group); const dot = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); dot.needsUpdate = true; for (let i = 0; i < 9; i++) g.add({ map: dot });
  const C = new PARTS.Contact({ cap: 8, color: [.45, .07, 265] }); s.add(C.mesh); const fx = new PARTS.Fx({ floor: .01 }); s.add(fx.group); const snd = new PARTS.Sound({ volume: .7 }); let held = null, n = 0;
  new PARTS.Touch({ el: r.domElement, camera: cam, down(f) { snd.wake(); held = ball.grab(f.ray); f.data.p = f.on(.4); if (held) { n++; snd.sfx.squish(); } }, move(f) { if (held) { held.move(f.on(.4).sub(f.data.p), .1); fx.puff(f.on(.7), { n: 2 }); } }, up() { if (held) { held.release(); held = null; ball.radius = Math.min(.8, ball.radius + .04); cast[n % 3].joy(2); } } });
  const step = dt => { ball.update(dt); g.update(dt); fx.update(dt); cast.forEach(a => a.update(dt)); C.begin(); C.add(0, .012, .72, ball.r * 1.35, ball.r * 1.35, .5); cast.forEach(a => C.add(a.pos.x, .012, a.pos.z, .36, .3, .5)); C.end(); };
  window.__demo = { ball, cast, fx, render: () => r.render(s, cam), step, n: () => n }; let l = performance.now(); (function loop(t) { const dt = Math.min(.05, Math.max(.001, (t - l) / 1000)); l = t; if (!window.__pause) { step(dt); r.render(s, cam); } requestAnimationFrame(loop); })(l); window.done = 1;
})().catch(e => { console.error(e.stack || e); window.done = 1; });
