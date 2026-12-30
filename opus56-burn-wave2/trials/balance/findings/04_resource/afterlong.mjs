// 長く遊んだあとの姿を、本物の描画で見る（計算だけの検査では見えない所の確認）。 node findings/04_resource/afterlong.mjs
// ゲームの状態を「長く遊んだあと」に書きかえてから描く。1枚のページで、場面を順に作る。
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadGame, openGame, closeBrowser } from '../../core/run.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), SHOT = join(HERE, 'shots'); mkdirSync(SHOT, { recursive: true });
const game = await loadGame('m09'), o = await openGame(game, { cfg: { seed: 5, gl: 'real' }, viewport: { width: 796, height: 556 } }), out = [];
await o.page.evaluate(() => window.__K.boot());
const scene = async (name, set, sec, until) => {
  const r = await o.page.evaluate(async ({ set, sec, until }) => { const K = window.__K, W = window.__game, S = W.S; if (set) { const NL = S.lampGlow.length; S.jars = set.jars; S.pearls = set.pearls; S.pearlQ.length = 0; S.born = set.jars * 300 + set.pearls; if (set.laps != null) { S.lamps = S.grown = NL * set.laps; S.lampOn = new Uint8Array(NL).fill(set.laps); } if (set.flowers) S.flowers.forEach(f => { f.goal = 1; f.bloom = 1; }); if (set.t) S.t = set.t; if (set.phase != null) S.phase = S.phaseT = S.climaxes = set.phase; }
    W.step(sec); if (until) for (let i = 0; i < 6000 && !(S.fuse >= until); i++) W.step(1 / 60); for (let i = 0; i < 3; i++) await K.frame(); return { t: S.t, jars: S.jars, pearls: S.pearls, fuse: S.fuse, floating: S.B.length, errors: K.T.errors, gl: K.gls.map(g => g.getError()) }; }, { set, sec, until });
  await o.page.screenshot({ path: join(SHOT, name + '.png') }); out.push(Object.assign({ name }, r)); console.log(name, JSON.stringify(r)); };
await scene('1_はじめ', null, 2);
await scene('2_ビン16本', { jars: 16, pearls: 120, laps: 1, flowers: true, t: 2700, phase: 40 }, 2);
await scene('3_17本目が飛んでいる', { jars: 16, pearls: 298, laps: 1, flowers: true, t: 2700, phase: 40 }, .1, 1.1);
await scene('4_ビン17本', { jars: 17, pearls: 60, laps: 2, flowers: true, t: 2900, phase: 41 }, 2);
await scene('5_ビン49本・ランタン4周・3時間', { jars: 49, pearls: 60, laps: 4, flowers: true, t: 10800, phase: 160 }, 2);
await scene('6_20時間つけっぱなし', { jars: 300, pearls: 60, laps: 30, flowers: true, t: 72000, phase: 1000 }, 2);
writeFileSync(join(HERE, 'afterlong.json'), JSON.stringify(out, null, 1)); await o.close(); await closeBrowser(); process.exit(0);
