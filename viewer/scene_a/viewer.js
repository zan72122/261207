// 観察用の操作層。作品のコードは変えず、window.__game の検証用フックでカメラだけを動かす。
(() => {
  const g = window.__game, G = g.dev.G, cam = g.dev.camera || G.camera, canvas = document.getElementById('c');
  const $ = id => document.getElementById(id), cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const wide = () => Math.max(1, 1.25 / (innerWidth / innerHeight)); // 作品と同じ縦長画面の画角補正
  const AZ = 1.25, EL0 = -.12, EL1 = 1.15, R0 = .7, R1 = 11;
  const o = { x: 0, y: 1.14, z: -1, r: 8.4, az: 0, el: .08, fov: 34 };
  let free = false, follow = false, look = true;
  function apply() {
    o.az = cl(o.az, -AZ, AZ); o.el = cl(o.el, EL0, EL1); o.r = cl(o.r, R0, R1);
    o.x = cl(o.x, -4, 4); o.y = cl(o.y, .1, 3); o.z = cl(o.z, -4.8, 4);
    const c = Math.cos(o.el), p = [ // 広間の壁・床・天井の内側に留める
      cl(o.x + o.r * c * Math.sin(o.az), -4.9, 4.9), cl(o.y + o.r * Math.sin(o.el), .2, 4.3), cl(o.z + o.r * c * Math.cos(o.az), -5.4, 9)];
    g.dev.cam(p, [o.x, o.y, o.z], o.fov * wide());
  }
  function grab() { // いまの画面の構図から自由視点を始める（画面が飛ばないように）
    if (free) return; const c = G.camera, e = c.matrixWorld.elements, d = [-e[8], -e[9], -e[10]], p = c.position;
    const r = cl(d[2] < -.2 ? (-.8 - p.z) / d[2] : 4, 1, R1);
    o.x = p.x + d[0] * r; o.y = p.y + d[1] * r; o.z = p.z + d[2] * r; o.r = r;
    o.az = Math.atan2(-d[0], -d[2]); o.el = Math.asin(cl(-d[1], -1, 1)); o.fov = c.fov / wide();
    free = true; G.noDof = true; mark();
  }
  function auto() { free = follow = false; G.noDof = false; g.dev.cam(null); mark(); }
  function preset(x, y, z, r, az, el, f) { grab(); follow = !!f; Object.assign(o, { x, y, z, r, az, el, fov: 34 }); apply(); mark(); }
  function mark() { $('v-auto').classList.toggle('on', !free); $('v-hime').classList.toggle('on', follow); $('v-mode').textContent = look ? '指：見まわす' : '指：なでる'; }
  function tick() { if (follow) { const A = G.actor; o.x = A.x; o.z = A.z; apply(); } requestAnimationFrame(tick); }
  const rotate = (dx, dy) => { grab(); o.az -= dx / innerHeight * 3; o.el += dy / innerHeight * 2.4; apply(); };
  const zoom = k => { grab(); o.r *= k; apply(); };
  const pan = (dx, dy) => { grab(); follow = false; mark(); const s = 2 * o.r * Math.tan(o.fov * wide() * Math.PI / 360) / innerHeight, ca = Math.cos(o.az), sa = Math.sin(o.az), se = Math.sin(o.el), ce = Math.cos(o.el);
    o.x += -dx * s * ca - dy * s * sa * se; o.y += dy * s * ce; o.z += dx * s * sa - dy * s * ca * se; apply(); };

  // 画面の操作。window の捕捉段階で受けて、「見まわす」のときは作品側の即時タップを止め、短いタップだけを渡す
  const P = new Map(); let tap = null;
  const mine = e => e.target === canvas && (look || e.button > 0 || P.has(e.pointerId));
  const stop = e => { e.stopPropagation(); e.preventDefault(); };
  addEventListener('pointerdown', e => { if (!mine(e) || !G.ready) return; stop(e); try { canvas.setPointerCapture(e.pointerId); } catch {}
    P.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button > 0 || e.shiftKey });
    tap = P.size === 1 && e.button === 0 && !e.shiftKey ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; }, true);
  addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; stop(e);
    const before = [...P.values()].map(v => ({ ...v })), dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap = null;
    if (P.size === 1) { if (!tap) (p.pan ? pan : rotate)(dx, dy); return; }
    const a = before, b = [...P.values()], d = q => Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y), m = (q, k) => (q[0][k] + q[1][k]) / 2;
    if (d(b) > 10 && d(a) > 10) zoom(d(a) / d(b)); pan(m(b, 'x') - m(a, 'x'), m(b, 'y') - m(a, 'y')); }, true);
  const up = e => { if (!P.delete(e.pointerId)) return; e.stopPropagation();
    if (e.type === 'pointerup' && tap && performance.now() - tap.t < 600) g.touch(e.clientX / innerWidth, e.clientY / innerHeight); tap = null; };
  addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  addEventListener('pointerleave', e => { if (e.target === canvas && P.has(e.pointerId)) e.stopPropagation(); }, true);
  addEventListener('wheel', e => { if (e.target !== canvas || !G.ready) return; e.preventDefault(); zoom(Math.exp(cl(e.deltaY, -200, 200) * .0012)); }, { passive: false, capture: true });
  addEventListener('resize', () => { if (free) apply(); });

  // 作品が touchstart を止めるため click は使わず pointerup で受ける（click はキーボード操作のみ）
  const button = (id, f) => { const b = $(id); let down = false; b.addEventListener('pointerdown', () => { down = true; }); b.addEventListener('pointerup', () => { if (down) f(); down = false; }); b.addEventListener('pointerleave', () => { down = false; }); b.addEventListener('click', e => { if (!e.detail) f(); }); };
  button('v-auto', auto);
  button('v-hime', () => { const A = G.actor; preset(A.x, 1.12, A.z, 3, 0, .10, true); });
  button('v-uni', () => preset(0, 1.15, -2.6, 4.2, 0, .12));
  button('v-swan', () => preset(-2.1, .95, -1.2, 3.4, .30, .16));
  button('v-lily', () => preset(2.0, .85, -.9, 3.2, -.30, .20));
  button('v-mode', () => { look = !look; mark(); });
  button('v-hide', () => { document.body.classList.toggle('v-min'); $('v-hide').textContent = document.body.classList.contains('v-min') ? '≡' : '×'; });
  const wait = () => { if (G.ready) { $('v-load').remove(); $('v-ui').hidden = false; mark(); tick(); } else if (G.errors) $('v-load').textContent = '読み込めませんでした。WebGL2 が使えるブラウザで開いてください。'; else setTimeout(wait, 200); };
  wait();
  window.__viewer = { o, get free() { return free; } };
})();
