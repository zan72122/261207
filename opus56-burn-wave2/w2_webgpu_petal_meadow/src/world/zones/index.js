// 区画の登録表（node 用）。束ね時は tools/bundle.mjs が zones/ のフォルダから同じ内容を自動生成する
import fs from 'node:fs';
import { sharedZone } from '../shared.js';
const dir = new URL('.', import.meta.url), only = process.env.ZONES ? process.env.ZONES.split(',') : null;
const ids = fs.readdirSync(dir).filter((d) => fs.existsSync(new URL(`${d}/index.js`, dir)) && (!only || only.includes(d))).sort();
export const ZONES = [sharedZone, ...(await Promise.all(ids.map(async (d) => (await import(new URL(`${d}/index.js`, dir))).zone)))];
