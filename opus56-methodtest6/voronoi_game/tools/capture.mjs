// 見本の静止画を、台本 shots/plan.json のとおりに撮る
//   node tools/capture.mjs                    … 全部を shots/*.jpg に
//   node tools/capture.mjs 03 rock_opens      … 名前の一部が合う場面だけ
//   指定：--fake --query a=1 --plan 別の台本.json --out 別の置き場 --dpr 1（試し撮りを軽く） --kb 400（1枚の目安） --list（場面の一覧だけ）
//
// 台本の1場面：{ name, note, stage:0|1|2, ops:[...], step:0.2, size:"1366x1024", dpr:2, need:"式" }
//   ops は上から順に。時間は書いた分だけ進み、描くのは最後の1枚だけ（"env" のときも描く）
//   ["step",秒]                         時間を進める
//   ["tapRock",どれ]                    岩をたたく。どれ＝番号 / "near"（近い岩）/ "egg"（玉入り）/ "S"|"M"|"L"|"G"（その大きさで近い岩）/ "same"（前と同じ岩）
//   ["open",どれ]                       ひらくまでたたいて、ひらいた瞬間で止まる
//   ["until","式",最長秒]               s（state()）と g（__game）の式が真になる瞬間まで1コマずつ進める。例 "s.gems.inFlight>0"
//   ["playUntil","式",最長秒]           近い岩から順にひらいていき、式が真になったら止まる
//   ["tap",x,y] ["drag",x0,y0,x1,y1,ms]  画面の割合(0〜1)で指定
//   ["face",何] ["near",何,距離m]       なぞって向く／そばまで歩く。何＝型の名前 / 物の id / "rock:near" / [x,y,z]
//   ["tapGem",i] ["tapGate"] ["goStage",n] ["js","式"]
//   need は撮る直前に真であるべき式。偽なら「台本どおりでない」と知らせて終了コード1
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, args, isMain, openGame } from './semantics.mjs';

const installDirector = (page) => page.evaluate(() => {
  const g = window.__game, D = (window.__dir = { last: null }), nap = () => new Promise((r) => setTimeout(r, 0));
  const f = (e) => new Function('s', 'g', `return (${e});`);
  D.step = async (sec) => { const n = Math.max(1, Math.round(sec * 60)); for (let i = 0; i < n; i += 4) { g.step(1 / 60, Math.min(4, n - i)); await nap(); } };
  D.until = async (e, max = 10) => { const t = f(e); for (let i = 0; i < max * 60; i++) { if (t(g.state(), g)) return true; g.step(1 / 60, 1); if (i % 4 === 0) await nap(); } return !!t(g.state(), g); };
  D.pick = (w = 'near') => { const s = g.state(), c = s.camera, L = s.rocks.filter((r) => r.state !== 'open').sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z)); if (w === 'same') return D.last; const r = L.find((q) => q.id === w) ? L.find((q) => q.id === w) : w === 'near' ? L.find((q) => g.project(q.x, q.y, q.z)[2]) || L[0] : w === 'egg' ? L.find((q) => q.egg) : L.find((q) => q.size === w) || (w === 'G' ? null : L.find((q) => q.size === 'M') || L[0]); if (!r) throw new Error(`岩が見つからない: ${w}`); return (D.last = r.id); };
  D.tapRock = async (w) => { await g.tapRock(D.pick(w)); };
  D.open = async (w) => { const id = D.pick(w), done = () => { const r = g.state().rocks.find((q) => q.id === id); return !r || r.state === 'open'; }; for (let k = 0; k < 14 && !done(); k++) { await g.tapRock(id); for (let i = 0; i < 36 && !done(); i++) { g.step(1 / 60, 1); await nap(); } } if (!done()) throw new Error(`岩 ${id} が 14 回たたいてもひらかない`); };
  D.playUntil = async (e, max = 240) => { const t = f(e); let used = 0; while (used < max) { if (t(g.state(), g)) return true; const s = g.state(), c = s.camera, r = s.rocks.filter((q) => q.state !== 'open').sort((a, b) => (a.size === 'G') - (b.size === 'G') || Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]; if (r) await g.tapRock(r.id); for (let i = 0; i < 42; i++) { g.step(1 / 60, 1); if (t(g.state(), g)) return true; if (i % 6 === 0) await nap(); } used += 0.7; } return false; };
  D.where = (w) => { if (Array.isArray(w)) return w; if (/^rock:/.test(w)) { const k = w.slice(5), id = D.pick(/^\d+$/.test(k) ? +k : k), r = g.state().rocks.find((q) => q.id === id); return [r.x, r.y, r.z]; } const c = g.state().camera, A = g.semantics(), M = (t) => A.filter(t), hit = M((q) => q.id === w || q.type === w), alt = w === 'gate' ? M((q) => q.interact === 'tap' && /gate|door/.test(q.type)) : M((q) => q.type.includes(w)), L = (hit.length ? hit : alt).sort((a, b) => Math.hypot(a.position[0] - c.x, a.position[2] - c.z) - Math.hypot(b.position[0] - c.x, b.position[2] - c.z)); if (!L.length) throw new Error(`物が見つからない: ${w}`); return L[0].bounds[0].map((v, k) => (v + L[0].bounds[1][k]) / 2); };
  D.foot = (w) => { if (typeof w !== 'string') return 0; if (/^rock:/.test(w)) { const r = g.state().rocks.find((q) => q.id === D.last); return r ? r.y - r.r * 0.8 : 0; } const l = g.semantics().filter((q) => q.id === w || q.type === w || (w === 'gate' && /gate-door|door/.test(q.type))); return l.length ? Math.min(...l.map((q) => q.bounds[0][1])) : 0; };
  // 向きの決まりは知らないので、まず短くなぞって「指の1pxで景色が何px動くか」を測り、それを使って寄せる
  const W = innerWidth, H = innerHeight, turn = async (dx, dy) => { const c = (v, m) => Math.max(8, Math.min(m - 8, v)); await g.drag(c(W / 2 - dx / 2, W), c(H * 0.55 - dy / 2, H), c(W / 2 + dx / 2, W), c(H * 0.55 + dy / 2, H), 250); await D.step(0.35); };
  const probe = async (dx, dy) => { const c = g.state().camera, pts = []; for (let i = 0; i < 48; i++) for (const y of [0, 1, 2]) { const a = (i / 48) * 6.2832; pts.push([c.x + Math.cos(a) * 5, y, c.z + Math.sin(a) * 5]); } const see = () => pts.map((p) => g.project(...p)), a = see(); await turn(dx, dy); const b = see(); let sx = 0, sy = 0, n = 0; a.forEach((q, i) => { if (q[2] && b[i][2]) { sx += b[i][0] - q[0]; sy += b[i][1] - q[1]; n++; } }); return n ? [sx / n, sy / n] : null; };
  D.gain = async () => { if (D.k) return D.k; let gx = 1, gy = 1; for (const d of [90, 45]) { const a = await probe(d, 0); if (a) { gx = a[0] / d || 1; await turn(-d, 0); break; } } const b = await probe(0, 60); if (b) { gy = b[1] / 60 || 1; await turn(0, -60); } return (D.k = [Math.abs(gx) < 0.05 ? 1 : gx, Math.abs(gy) < 0.05 ? 1 : gy]); };
  D.face = async (w, ax = 0.5, ay = 0.52) => {
    const [gx, gy] = await D.gain(), lim = (v, m) => Math.max(-m, Math.min(m, v));
    for (let k = 0; k < 30; k++) { const q = g.project(...D.where(w)), front = q[2] || (q[0] > 0 && q[0] < W && q[1] > -H && q[1] < 2 * H && g.project(...D.where(w))[2]); let dx = 0, dy = 0; if (front) { dx = -(q[0] - ax * W) / gx; dy = -(q[1] - ay * H) / gy; if (Math.abs(dx) < 24 && Math.abs(dy) < Math.max(24, (0.1 * H) / Math.abs(gy))) return true; } else { const p = D.where(w), c = g.state().camera; dx = (0.55 * W) / gx; const u = g.project(p[0], c.y, p[2]); if (u[2]) { dx = -(u[0] - ax * W) / gx; dy = (0.3 * H * Math.sign(q[1] - H / 2) * -1) / gy; } } await turn(lim(dx, 0.45 * W), lim(dy, 0.3 * H)); }
    return false;
  };
  D.near = async (w, dist = 1.6) => { let was = 1e9; for (let k = 0; k < 14; k++) { const p = D.where(w), c = g.state().camera, d = Math.hypot(p[0] - c.x, p[2] - c.z); if (d <= dist + 0.25 || (k > 3 && d > was - 0.05)) break; was = d; await D.face(w, 0.5, 0.6); const a = Math.max(0, d - dist) / d, c2 = g.state().camera, q = g.project(c2.x + (p[0] - c2.x) * a, D.foot(w), c2.z + (p[2] - c2.z) * a); if (q[2]) await g.tap(q[0], q[1]); await D.step(1.6); } await D.face(w); const q = g.project(...D.where(w)); return q[2] && Math.abs(q[0] / W - 0.5) < 0.25; };
});

export async function capture(o) {
  const planF = path.resolve(ROOT, o.plan || 'shots/plan.json'), plan = JSON.parse(fs.readFileSync(planF, 'utf8')), dir = path.resolve(ROOT, o.out || (o.fake ? '.tmp/tools/shots' : 'shots'));
  const list = plan.scenes.filter((s) => !o._.length || o._.some((k) => s.name.includes(k))); if (o.list) { list.forEach((s) => console.log(`${s.name}  段階${s.stage + 1}  ${s.note || ''}`)); return 0; }
  fs.mkdirSync(dir, { recursive: true }); let bad = 0; const kb = +(o.kb || plan.kb || 400);
  for (const s of list) {
    const t0 = Date.now(), note = []; let G;
    try {
      G = await openGame({ ...o, lock: 'render', slots: 2, size: o.size || s.size || '1366x1024', dpr: +(o.dpr || s.dpr || 2), draw: +(o.dpr || s.dpr || 2) }); const { page } = G; await installDirector(page); await G.goStage(s.stage || 0); await page.evaluate(() => window.__dir.step(0.5));
      for (const [k, ...a] of s.ops || []) {
        const r = await page.evaluate(async ({ k, a }) => {
          const g = window.__game, D = window.__dir, W = innerWidth, H = innerHeight;
          if (k === 'tap') return void (await g.tap(a[0] * W, a[1] * H)); if (k === 'drag') return void (await g.drag(a[0] * W, a[1] * H, a[2] * W, a[3] * H, a[4] || 300)); if (k === 'js') return void (await new Function('g', `return (async()=>{${a[0]}})()`)(g));
          if (['tapGem', 'tapGate'].includes(k)) return void (await g[k](...a)); if (['step', 'tapRock', 'open', 'until', 'playUntil', 'face', 'near'].includes(k)) return D[k](...a); throw new Error('知らない操作: ' + k);
        }, { k: k === 'goStage' ? 'js' : k, a: k === 'goStage' ? [`g.goStage(${+a[0]})`] : a });
        if (r === false) note.push(`${k} ${JSON.stringify(a)} が時間内に成り立たない`);
      }
      if (s.step) await page.evaluate((n) => window.__dir.step(n), s.step);
      if (s.need && !(await page.evaluate((e) => { const g = window.__game; return !!new Function('s', 'g', `return (${e});`)(g.state(), g); }, s.need))) note.push(`撮る直前に ${s.need} でない`);
      await page.evaluate(async () => { const g = window.__game; g.render(); await new Promise((r) => setTimeout(r, 50)); g.render(); document.querySelector('canvas').getContext('webgl2')?.finish(); });
      const file = path.join(dir, s.name + '.jpg'); let buf, q; for (q of [88, 80, 72, 64, 56, 48]) { buf = await page.screenshot({ type: 'jpeg', quality: q, timeout: 180000 }); if (buf.length <= kb * 1024) break; }
      fs.writeFileSync(file, buf); if (buf.length > kb * 1024) note.push(`${(buf.length / 1024).toFixed(0)}KB で目安 ${kb}KB を超える`);
      const st = await page.evaluate(() => { const s = window.__game.state(); return `かけら ${s.tiles.placed}/${s.tiles.total} 宝石 ${s.gems.set}/${s.gems.total} 鳥 ${s.birds} 連鎖 ${s.chain.best}`; }); note.push(...G.log.errors.map((e) => 'エラー: ' + e.slice(0, 200)));
      console.log(`${note.length ? '要確認' : 'できた'} ${path.relative(ROOT, file)} ${(buf.length / 1024).toFixed(0)}KB 画質${q} ${((Date.now() - t0) / 1000).toFixed(1)}秒 ${st}`);
    } catch (e) { note.push(String(e.message).split('\n')[0]); console.log(`失敗 ${s.name}`); }
    if (note.length) { bad++; note.forEach((n) => console.log('   ' + n)); } if (G) await G.close();
  }
  console.log(`${list.length} 場面のうち ${list.length - bad} 場面が台本どおり`); return bad;
}
if (isMain(import.meta)) process.exit((await capture(args())) ? 1 : 0);
