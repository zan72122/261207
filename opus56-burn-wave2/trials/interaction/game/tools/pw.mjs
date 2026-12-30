// 環境に入っている Playwright を探して返す（作業フォルダには入れない）
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const req = createRequire(import.meta.url); let m; try { m = req('playwright'); } catch { m = req(execSync('npm root -g').toString().trim() + '/playwright'); }
export { serve } from './serve.mjs';
export const chromium = m.chromium;
export const launch = () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
