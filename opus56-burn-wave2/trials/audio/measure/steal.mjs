// 古い音を消す時に「プチ」が出ないか：雪の灯ろうを毎秒10回×3秒。消す長さを変え、3kHz より上（本来ほとんど無い所）に漏れた強さを比べる
import { serve, launch, openGame, save } from './lib.mjs';
const srv = await serve(), b = await launch(), out = {};
await Promise.all([['制限なし', null], ['一瞬で消す', .0005], ['10ms（plinkfx）', .01], ['60ms（今回）', .06]].map(async ([k, fade]) => {
  const { pg, ctx } = await openGame(b, srv.url, 'o06');
  out[k] = await pg.evaluate(async fade => { const oc = new OfflineAudioContext(1, 48000 * 4, 48000); await Sound.baked; Core.opt.roomGain = 0; Core.opt.tone = 20000; Sound.build(oc); if (fade === null) Object.assign(Sfx.opt, { voices: 99, total: 99 }); else Sfx.opt.fade = fade; Sfx.opt.calm = 0;
    for (let i = 0; i < 30; i++) oc.suspend(.1 + i * .1).then(() => { Sfx.play('lamp0', { wet: 0 }); oc.resume(); }); const x = (await oc.startRendering()).getChannelData(0); let y = x; for (let p = 0; p < 4; p++) { const z = new Float32Array(y.length), a = Math.exp(-2 * Math.PI * 3500 / 48000); let l = 0, q = 0; for (let i = 0; i < y.length; i++) { l = a * (l + y[i] - q); q = y[i]; z[i] = l; } y = z; }
    let m = 0; for (let i = 48000 * .6 | 0; i < y.length; i++) m = Math.max(m, Math.abs(y[i])); return +(20 * Math.log10(m)).toFixed(1); }, fade); await ctx.close(); }));
await b.close(); srv.close(); save('steal.json', out); console.log('3kHz より上に漏れた最大（dBFS）', out);
