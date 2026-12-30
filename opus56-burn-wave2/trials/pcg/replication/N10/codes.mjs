// 各案の「端末で動くコード」を、手で縮めた1つの文字列として書いたもの。長さ (バイト) をそのまま増分の見積もりに使い、同じ文字列を実行して確かめる。
// tg=targets, kf=keyOf, iw=isWin (どれも今のゲームに入っている関数)。c=compile済みの盤面, s=今の状態, R=道筋, T=たどってきた道
import { targets, isWin } from '../../src/rules.mjs';
import { keyOf } from '../../src/solver.mjs';
export const CODE = {
  // 今の作り: main.js 58-59, 122-123, 230-232 行と同じ動きを縮めたもの (差し引きの基準)
  curRoute: `(c,s,m,ap)=>{let R=new Map;for(const[i,t]of m)R.set(kf(c,s),{len:c.lens[i],from:s.pos[i],to:t}),s=ap(c,s,i,t);return R}`,
  curTrail: `(T,k,m)=>{let j=T.findIndex(q=>q.k===k);j>=0?T.length=j+1:T.push({k,mv:m})}`,
  curHint: `(c,s,R,T)=>{let m=R.get(kf(c,s));if(!m){let l=T[T.length-1].mv;m={len:l.len,from:l.to,to:l.from}}return[s.pos.findIndex((p,j)=>p===m.from&&c.lens[j]===m.len),m.to]}`,
  // (i) 今の状態から幅優先探索。道筋も「たどってきた道」も要らない。z.n = 調べた状態数 (測定用の書き足しは COUNT で入れる)
  bfs: `(c,s)=>{let q=[[s]],z=new Set([kf(c,s)]);for(const[x,f]of q)for(let i=0;i<c.lens.length;i++)for(const t of tg(c,x,i)){let p=x.pos.slice(),n={pos:p,at:t.side},k,g=f||[i,t.to];p[i]=t.to;k=kf(c,n);if(iw(c,n))return g;z.has(k)||(z.add(k),q.push([n,g]))}}`,
  // 盤面が変わるまで答えを覚えておく (main.js 169 行は、指を動かすたびに hintMove を呼ぶ)。B=bfs, Z=覚え書き
  cache: `(c,s,k=kf(c,s))=>(Z.k==k||(Z={k,v:B(c,s)}),Z.v)`,
  // (iv) D手先読み: R は 状態→残り手数。道筋の上か、D手以内に道筋・ゴールが見えればそこへ。だめなら1手戻す
  look: `(c,s,R,T,D)=>{let j=T.length,e,m,v,l,h=kf(c,s),z=new Set([h]),q=[[s,0]];while((e=R.get(T[--j].k))==null);m=T.length-j+e-.5;if(l=T[T.length-1].mv)v=[s.pos.findIndex((p,j)=>p===l.to&&c.lens[j]===l.len),l.from];for(const[x,d,f]of q)for(let i=0;i<c.lens.length;i++)for(const t of tg(c,x,i)){let p=x.pos.slice(),n={pos:p,at:t.side},k,g=f||[i,t.to],r;p[i]=t.to;k=kf(c,n);if(z.has(k))continue;z.add(k);r=d+1+(iw(c,n)?0:R.get(k));if(r<m)m=r,v=g;d+1<D&&q.push([n,d+1,g])}return v}`,
  lookRoute: `(c,s,m,ap)=>{let R=new Map,r=m.length;for(const[i,t]of m)R.set(kf(c,s),r--),s=ap(c,s,i,t);return R}`,
  // (iii) 盤面に添えた追加の状態 (親の番号の増分, 板+残り手数*4, 行き先) を道筋に足す。V = 文字→数
  extra: `(c,R,S,x,ap)=>{for(let i=0,h=0;i<x.length;i+=3){let a=V[x[i+1]],s=ap(c,S[h+=V[x[i]]],a&3,V[x[i+2]]);S.push(s);R.set(kf(c,s),a>>2)}}`,
  // (ii) 状態の番号表を持たない表引き。h = 状態の鍵から3か所を引いて重ね、残り手数を3で割った余りを得る
  mod3: `(k,x,j,M)=>{let a=0,v=V[x[0]]*7919+1;for(j=0;j<3;j++){let h=Math.imul(k%4294967291^v+j*40503,2654435761)^k/4294967296;h=Math.imul(h^h>>>15,2246822519);h=((h^h>>>13)>>>0)%M+j*M;a^=V[x[1+(h/3|0)]]>>h%3*2}return a&3}`,
  mod3Hint: `(c,s,x)=>{let M=x.length-1,a=lb(kf(c,s),x,0,M);for(let i=0;i<c.lens.length;i++)for(const t of tg(c,s,i)){let p=s.pos.slice(),n={pos:p,at:t.side};p[i]=t.to;if(iw(c,n)||lb(kf(c,n),x,0,M)==(a+2)%3)return[i,t.to]}}`,
};
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const V = Object.fromEntries([...A].map((c, i) => [c, i])), chars = A;
const F = (src, lb) => new Function('tg', 'kf', 'iw', 'V', 'lb', 'return ' + src)(targets, keyOf, isWin, V, lb);
export const fn = {}; for (const k in CODE) if (k !== 'mod3Hint' && k !== 'cache') fn[k] = F(CODE[k]);
fn.mod3Hint = F(CODE.mod3Hint, fn.mod3);
// 調べた状態数を数えられる版 (数える1語を足しただけ)
fn.bfsCount = F(CODE.bfs.replace('return g', 'return[g,z.size+1]'));
// (ii) の表を作る (制作側だけのコード)。keys[i] の値 vals[i] (0..2) を、3か所の排他的論理和で引けるようにする
export function buildMod3(keys, vals) {
  const n = keys.length;
  for (let seg = Math.max(1, Math.ceil(n * 1.23 / 3)); ; seg++) for (let salt = 0; salt < 64; salt++) {
    // 1文字に3つ入るので、文字数 = 3*seg/3 = seg (+ 種の1文字)
    const M = seg, v0 = salt * 7919 + 1, H = keys.map(k => [0, 1, 2].map(j => { let h = Math.imul(k % 4294967291 ^ v0 + j * 40503, 2654435761) ^ k / 4294967296; h = Math.imul(h ^ h >>> 15, 2246822519); return ((h ^ h >>> 13) >>> 0) % M + j * M; }));
    const at = Array.from({ length: 3 * M }, () => []); H.forEach((h, i) => h.forEach(p => at[p].push(i)));
    const done = new Uint8Array(n), cnt = at.map(a => a.length), q = [], order = []; cnt.forEach((c, p) => c === 1 && q.push(p));
    while (q.length) { const p = q.pop(); if (cnt[p] !== 1) continue; const i = at[p].find(i => !done[i]); done[i] = 1; order.push([i, p]); for (const r of H[i]) if (--cnt[r] === 1) q.push(r); }
    if (order.length < n) continue;
    const t = new Uint8Array(3 * M); for (const [i, p] of order.reverse()) t[p] = vals[i] ^ H[i].reduce((a, r) => r === p ? a : a ^ t[r], 0);
    let s = A[salt]; for (let k = 0; k < 3 * M; k += 3) s += A[t[k] | t[k + 1] << 2 | t[k + 2] << 4]; return s;
  }
}
