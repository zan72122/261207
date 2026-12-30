import { Scene } from './scene.js';
const t = performance.now(); window.__s = new Scene(); window.__prep = performance.now() - t;
window.__workerSrc = typeof __WORKER__ === 'undefined' ? '' : __WORKER__;
window.__done = true;
