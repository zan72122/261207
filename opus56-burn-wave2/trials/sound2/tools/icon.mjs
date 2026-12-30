/* ホーム画面用の絵を、ゲームの形と描き方そのままで作る：tools/slot.sh node tools/icon.mjs [置き場] → icon/icon-512.png・icon-180.png
 * おもちゃ箱から3人が顔を出す。小さくても分かるよう、部屋は写さず、明るい地だけにする。角は iPad が丸める。 */
import fs from 'node:fs'; import path from 'node:path'; import { open, ROOT } from './lib.mjs';
const OUT = process.argv[2] || path.join(ROOT, 'icon'), PAGE = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%}canvas{width:100%;height:100%;display:block}</style><canvas id="c"></canvas>
${['mesh', 'gl', 'toys/face', 'toys/drum', 'toys/rubber', 'toys/water', 'toys/wood', 'toys/metal', 'toys/glass', 'toys/beans', 'toys/paper', 'scene/room'].map(f => `<script src="js/${f}.js"></script>`).join('')}
<script>window.paint = (look, dots) => {
  const c = document.getElementById('c'); GL.init(c); GL.resize(dots); Room.build();
  const wall = GL.mesh(Mesh().mat({ color: look.wall, rough: 1, emit: look.emit }).box(60, 60, .1, .01, 1).build()), up = {}, plain = M4.id();
  const frame = () => {
    GL.begin({ eye: look.eye, at: look.at, fov: look.fov, day: 0, time: 1 });
    GL.draw(wall, M4.trs(0, 0, -9), { noReceive: true, noShadow: true });
    // 部屋は描かず、箱だけ通す（部屋は動かさずに置かれるので、そのままの行列で見分ける）
    const real = GL.draw, ball = GL.ball; GL.ball = () => {}; let on = false; GL.draw = (m, at, o) => { if (o && o.tint && !o.glow && Math.abs(at[14] - look.boxZ) < 1e-6) on = true; if (on) real(m, at, o); };
    Room.draw({ t: look.t || 1, lid: look.lid, boxZ: look.boxZ, round: look.round, stickers: 0, lamps: [] }); GL.draw = real; GL.ball = ball;
    for (const [id, x, y, z, s, ry, rz, hit] of look.toys) { up[id] ||= Object.fromEntries(Object.entries(Toy.all[id].build()).map(([k, b]) => [k, GL.mesh(b.mesh, { glass: b.glass })])); for (const [part, m, o] of Toy.all[id].pose({ t: 1, hit, awake: 1, blink: 0, beat: 0, hot: 0, seed: 0 })) GL.draw(up[id][part], M4.mul(M4.trs(x, y, z, 0, ry, rz, s), m), o); }
    for (const [x, y, z, size, col, kind] of look.sparks) GL.spark({ x, y, z, size, c: hex(col), a: .8, kind });
    for (const [x, y, z, r, col] of look.beads) GL.ball({ x, y, z, r, c: hex(col), glow: .1 });
    GL.end();
  };
  frame(); frame();
  // 大きく描いた絵を、半分ずつ縮めてなめらかにする
  const cut = n => { let s = c, w = c.width; while (w / 2 >= n) { const k = document.createElement('canvas'); k.width = k.height = w / 2; k.getContext('2d').drawImage(s, 0, 0, w / 2, w / 2); s = k; w /= 2; } const k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, n, n); return k.toDataURL('image/png'); };
  frame(); return { 512: cut(512), 180: cut(180) };
}</script>`;
export const LOOK = {
  wall: '#ffe08a', emit: .5, eye: [0, 4.1, 9.2], at: [0, 1.38, 0], fov: .36, boxZ: 0, lid: .72, round: 1,
  toys: [['drum', -.72, .75, .1, .92, .12, .16, .3], ['rubber', .74, .82, .1, .92, -.12, -.16, .3], ['metal', 0, 1.2, -.1, .95, 0, 0, .3]],
  beads: [], sparks: [],
};
const o = await open('preview.html', { gl: true, w: 1024, h: 1024 }); await o.page.route('**/icon.html', r => r.fulfill({ contentType: 'text/html;charset=utf-8', body: PAGE })); await o.page.goto(o.url + 'icon.html');
const r = await o.page.evaluate(([l]) => window.paint(l, 1), [process.env.LOOK ? { ...LOOK, ...JSON.parse(process.env.LOOK) } : LOOK]); await o.close(); if (o.errors.length) { console.error(o.errors.join('\n')); process.exitCode = 1; }
fs.mkdirSync(OUT, { recursive: true }); for (const n of [512, 180]) { const f = path.join(OUT, `icon-${n}.png`); fs.writeFileSync(f, Buffer.from(r[n].split(',')[1], 'base64')); console.log(f, fs.statSync(f).size, 'バイト'); }
