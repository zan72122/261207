/* 静止画。node tools/shot.mjs "preview.html?toy=wood" out.png [幅 高さ 倍率] */
import { open } from './lib.mjs'; const [, , page, out, w = 800, h = 600, s = 1] = process.argv;
const o = await open(page, { gl: true, w: +w, h: +h, scale: +s }); await o.page.waitForFunction(() => document.title === 'ready', null, { timeout: 40000 }).catch(() => console.log('時間切れ')); await o.page.screenshot({ path: out }); console.log(o.errors.join('\n') || 'エラーなし'); await o.close();
