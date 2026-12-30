import { RULES, mazeTrial } from './maze.mjs';
import { rng } from '../../src/common.mjs';
let k=0,n=0; for (const s of [1,2,3,4,5,555021]) { const o=mazeTrial(RULES.A.make(.5),17,16,3000,rng(s),{fix:false}); k+=o.side;n+=o.n; console.log(s,o.sideRate); } console.log('pooled',k/n,'se',(.5/Math.sqrt(n)).toFixed(4));
