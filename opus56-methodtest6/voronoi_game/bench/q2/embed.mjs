// 裏方のプログラムを1つの文字列にまとめる。tools/build.mjs からもそのまま使える：
//   import { workerDefine } from '../bench/q2/embed.mjs';  build({ ..., define: await workerDefine() })
import * as esbuild from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function workerDefine(minify = true) {
  const r = await esbuild.build({ entryPoints: [path.join(ROOT, 'src/worker.js')], bundle: true, format: 'iife', minify, write: false, logLevel: 'error', target: 'safari16' });
  // HTML に直接書きこんでも壊れないように、閉じタグに見える並びを消しておく
  return { __WORKER_SRC__: JSON.stringify(r.outputFiles[0].text.replace(/<\/(script)/gi, '<\\/$1')) };
}
