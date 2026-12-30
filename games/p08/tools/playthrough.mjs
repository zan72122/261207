// 通しプレイ試験。5歳児と同じ操作（タップとドラッグ）だけで、題名画面から段階4まで本物のブラウザで遊ぶ。
//   node tools/playthrough.mjs A            素直な子（本番ページ index.html?dev）
//   node tools/playthrough.mjs B --seed 2   気ままな子 ／ C  あわてる子
//   --src 統合前の src をその場で束ねて使う（無い素材は仮の物で埋める） --no-shots 画像を残さない --out 置き場所 --dpr .5
// 結果：<out>/report.json と画像。まとめは docs/PLAYTEST.md（tools/play_report.mjs が書く）
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { spawn } from 'child_process';
import { hands, followOnce } from './play_hands.mjs'; import * as KIDS from './play_kids.mjs';
const ME = fileURLToPath(import.meta.url), WORK = process.env.P08_WORK || '/tmp/claude-0/s/371705433663/scratchpad/work';

export default async function run(page) {
  const E = process.env, kid = E.PT_KID || 'A', seed = +(E.PT_SEED || 1), dir = E.PT_OUT, t0 = Date.now(); fs.mkdirSync(dir, { recursive: true });
  const h = await hands(page, { seed, dir, fs, shots: E.PT_SHOTS !== '0', shake: kid === 'A' ? 10 : kid === 'B' ? 26 : 18 }); let extra = {}, crash = null;
  try { await h.ready(); extra = await KIDS[kid](h, { limit: +(E.PT_LIMIT || (kid === 'A' ? 1800 : 2700)), followOnce, seed }) || {}; } catch (e) { crash = e.stack; console.log('試験の停止:', e.stack); }
  let r = {}; try { r = await h.report(); } catch (e) { crash ||= String(e); }
  const out = { kid, seed, real: +((Date.now() - t0) / 1000).toFixed(0), shotSeconds: +h.shotSeconds.toFixed(0), taps: h.taps, drags: h.drags, lookArounds: h.looks || 0, blind: h.blindAt || [], tapLog: h.log || [], lost: h.lost, noResp: h.noResp, misses: h.misses, errors: h.errs, crash, ...extra, ...r, shots: h.shotsTaken };
  fs.writeFileSync(dir + '/report.json', JSON.stringify(out, null, 1)); const m = v => (v / 60).toFixed(1) + '分';
  console.log(`[${kid} 種${seed}] ${r.state?.done ? '段階4まで到達' : '未完 ' + r.state?.step}  ゲーム内 ${m(r.t || 0)}（実時間 ${out.real}秒）  タップ ${h.taps} ドラッグ ${h.drags}  無反応 ${h.noResp.length}  外れ ${h.misses.length}  エラー ${h.errs.length}  歩けない場所 ${r.wall}  しずく不足 ${r.state?.helped}  静止の最長 ${r.stillTapMax?.toFixed(1)}秒`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === ME) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, kid = a.find(x => /^[ABC]$/.test(x)) || 'A', seed = opt('seed', '1'), src = a.includes('--src'), out = path.resolve(opt('out', `${WORK}/dev/play/${kid}${seed}`)), dpr = opt('dpr', '.5'), tmo = opt('timeout', '1500');
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); const q = `dev&dpr=${dpr}`, args = src ? [await (await import('./play_mock.mjs')).bundle(out + '/entry.js', q), 'x.png'] : ['--page', 'index.html?' + q, 'x.png'];
  const p = spawn(WORK + '/shot.sh', [...args, '--script', ME, '--timeout', tmo, '--w', opt('w', '1194'), '--h', opt('h', '834')], { stdio: 'inherit', env: { ...process.env, PT_KID: kid, PT_SEED: seed, PT_OUT: out, PT_SHOTS: a.includes('--no-shots') ? '0' : '1', PT_LIMIT: opt('limit', '') } }); p.on('exit', c => process.exit(c ?? 1));
}
