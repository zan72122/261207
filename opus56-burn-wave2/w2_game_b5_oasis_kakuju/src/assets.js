// 資材の読み込み：deflate で縮めたファイルを取り、進み具合を知らせながら戻す。古い Safari には解凍の代替を使う
import { inflateRaw } from './base/inflate.js'; import { openPack } from './gl.js';
const st = { done: 0, total: 1, cb: null };
export const onProgress = (total, cb) => { st.total = Math.max(1, total); st.cb = cb; };
const inflate = async (u) => { if (typeof DecompressionStream !== 'undefined') { try { const r = new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))); return new Uint8Array(await r.arrayBuffer()); } catch { /* 下の代替へ */ } } return inflateRaw(u.subarray(2, u.length - 4)); };
export async function fetchBytes(url, tries = 3) {
  for (let k = 0; ; k++) { let got = 0; try { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); if (!r.body || !r.body.getReader) { const b = new Uint8Array(await r.arrayBuffer()); st.done += b.length; st.cb && st.cb(st.done / st.total); return b; }
      const rd = r.body.getReader(), c = []; for (;;) { const { done, value } = await rd.read(); if (done) break; c.push(value); got += value.length; st.done += value.length; st.cb && st.cb(Math.min(1, st.done / st.total)); } const o = new Uint8Array(got); let p = 0; for (const x of c) { o.set(x, p); p += x.length; } return o;
    } catch (e) { st.done -= got; if (k + 1 >= tries) throw e; await new Promise((f) => setTimeout(f, 400 * (k + 1))); } }
}
export const loadPack = async (url) => openPack(await inflate(await fetchBytes(url)));
