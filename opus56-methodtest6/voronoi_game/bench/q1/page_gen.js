// ブラウザでの生成時間（描画なし）。run.mjs が __q1 を呼ぶ
import { coldRun, warmGen, clockStep } from './lib.js';
window.__q1 = { cold: coldRun, warm: warmGen, step: clockStep };
window.__done = true;
