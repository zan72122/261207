const P='../../../src/';
const {rng,classOf,opts}=await import(P+'common.mjs');const {compile}=await import(P+'rules.mjs');const {solve}=await import(P+'solver.mjs');const {localOK}=await import(P+'gen_random.mjs');
const A=await import('./game.mjs'),B=await import('../game.mjs'); opts.feasible=true;
for(const [n,G] of [['border-first ties',A],['random ties',B]]) for (const set of ['t0']) { let o=[]; for(const s of [555005,555006,555007,555008]){const r=rng(s),st={runs:0,contra:0,done:0,rocks:0,gaveUp:0};let p=0;for(let i=0;i<2000;i++){const b=G.genBoard(r,classOf(i),set,localOK,st);if(solve(compile(b.board)).solvable)p++;}o.push(p/20);} console.log(n,set,o.join(' ')); console.log(JSON.stringify(G.calibrated())); }
