import fs from 'node:fs'; import * as L from './lib.mjs';
const pack = fs.readFileSync('../../play/boards.js','utf8').match(/`([^`]*)`/)[1].split('\n');
for (const d of ['ii','ii_p','ii_ps']) { let same=0,shorter=0,longer=0,un=0; const by=new Map();
 for (const c of pack) { const b=L.decode(c).board, o=L.info(L.dupKey(b)); const v=L.solve(L.compile(L.fromKey(o[d]))); if(!v.solvable)un++; else if(v.length===o.len)same++; else if(v.length<o.len)shorter++; else longer++; if(!by.has(o[d]))by.set(o[d],new Set()); by.get(o[d]).add(o.len);}
 console.log(d,{same,shorter,longer,un,classesWithMixedLen:[...by.values()].filter(s=>s.size>1).length,classes:by.size}); }
let ur=0,tr=0,up=0,tp=0; for(const c of pack){const b=L.decode(c).board,o=L.info(L.dupKey(b));tr+=b.rocks.length;ur+=o.usedRocks;tp+=b.planks.length;up+=o.usedPlanks;} console.log('rocks used',ur/tr,'planks used',up/tp);
