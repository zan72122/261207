// Node の「最初の1回」。まっさらな作業場（worker）で1条件だけ測って返す
import { parentPort, workerData } from 'node:worker_threads';
import { coldRun } from './lib.js';
parentPort.postMessage(coldRun(workerData.n, workerData));
