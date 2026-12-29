import { mainPath } from '../src/core/path.js'; import { DeerPose } from '../src/core/deerpose.js';
const d = new DeerPose(mainPath); let ms=[0,0],mv=0,py=null,rm=0,jm=0,pt=null; const t0=performance.now(); let n=0;
for (let q = 0; q <= 42*60; q++) { const g = 2 + q / 60; d.solve(g); n++; for (const L of d.legs) { rm=Math.max(rm,L.reach); }
 ms=ms.map((m,i)=>Math.max(m,d.sink[i])); const y=d.sink[1]; if(py!==null) mv=Math.max(mv,Math.abs(y-py)*60/1.42); py=y; }
console.log('max sink',ms,'max sink vel m/s',mv.toFixed(3),'reach',rm.toFixed(4),'ms/solve',((performance.now()-t0)/n).toFixed(3));
