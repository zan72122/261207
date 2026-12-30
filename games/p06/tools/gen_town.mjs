// 使い方: node tools/gen_town.mjs [種]   配置を生成 → 検査 → 合格したら assets/town.json へ
import fs from 'fs'; import zlib from 'zlib'; import {generate} from '../src/generate.js'; import {validate} from '../src/validate.js'; import {pack,unpack} from '../src/layout.js';
let seed=+(process.argv[2]||612); for(let k=0;k<20;k++,seed++){ const j=pack(generate(seed)),t=unpack(j),v=validate(t); if(!v.ok){ console.log('種',seed,'不合格',v.errors.slice(0,6)); continue; }
  const s=JSON.stringify(j); fs.writeFileSync(new URL('../assets/town.json',import.meta.url),s); console.log('種',seed,'合格',JSON.stringify(v.checks)); console.log('town.json',s.length,'B  gzip',zlib.gzipSync(s,{level:9}).length,'B  家(町)',t.houses.filter(h=>!h.far).length,'家(遠)',t.houses.filter(h=>h.far).length,'小物',t.props.length,'木',t.trees.length); 
  const only=JSON.stringify(j.h); console.log('建物の配置だけ',only.length,'B  gzip',zlib.gzipSync(only,{level:9}).length,'B'); break; }
