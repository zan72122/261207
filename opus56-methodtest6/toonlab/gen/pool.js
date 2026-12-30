// ブラウザ用の並列焼き込み。行を等分して Web Worker に渡し、つなぎ合わせる。
// 画素の値は座標だけで決まるため、分割数を変えても結果は同じバイト列になる。

import { deriveMaps } from './bake.js';

export class BakePool {
  constructor(threads = Math.min(8, globalThis.navigator?.hardwareConcurrency || 4)) {
    this.workers = Array.from({ length: threads }, () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }));
  }

  async bake(recipe, { size = 1024 } = {}) {
    const n = this.workers.length;
    const height = new Float32Array(size * size);
    const surface = new Float32Array(size * size * 5);
    await Promise.all(this.workers.map((w, i) => new Promise((resolve, reject) => {
      const y0 = Math.floor((size * i) / n);
      const y1 = Math.floor((size * (i + 1)) / n);
      w.onmessage = ({ data }) => {
        height.set(data.height, y0 * size);
        surface.set(data.surface, y0 * size * 5);
        resolve();
      };
      w.onerror = reject;
      w.postMessage({ recipe, size, y0, y1 });
    })));
    return { ...deriveMaps(recipe, size, height, surface), height };
  }

  dispose() { this.workers.forEach((w) => w.terminate()); }
}
