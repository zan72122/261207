import { readFileSync } from 'node:fs';
const R='../../src/';
const { compile, initial, apply, isWin } = await import(R+'rules.mjs');
for (const m of ['a','b']) { let ok=0,bad=0,n=0; for (const l of readFileSync(new URL(`./boards_${m}.jsonl`,import.meta.url),'utf8').trim().split('\n')) { const b=JSON.parse(l); n++; if(!b.ok) continue; const cb=compile(b); let s=initial(cb); for (const [i,t] of b.solution) { s=s&&apply(cb,s,i,t); } s&&isWin(cb,s)&&b.solution.length===b.len?ok++:bad++; } console.log(m,n,{ok,bad}); }
