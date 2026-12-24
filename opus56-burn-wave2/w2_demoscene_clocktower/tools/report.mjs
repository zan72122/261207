// METHOD.md 用の実測表: サイズ配分（dist/sizes.json を実ファイルサイズへ按分）と、納品画角8点の「1画素あたりの実寸」
// node tools/report.mjs [画像の高さ=1080]
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),z=JSON.parse(fs.readFileSync(R+'/dist/sizes.json')),tot=fs.statSync(R+'/dist/index.html').size,H=+(process.argv[2]||1080);
const G={'形状：共通の部品と生成規則':['00_core.js','05_parts.js','20_house.js','25_props.js'],'形状：広場・噴水・時計塔・地形':['10_land.js','30_plaza.js','35_tower.js','94_fill.js'],'形状：6区画の規則':Object.keys(z).filter(k=>k.startsWith('zones')),'形状：姫':['40_princess.js'],
  '質感：手続きテクスチャ（ノイズ・空・濡れを含む）':['COMMON','GEOF'],'光：照明と仕上げのシェーダ':['GEOV','LIGHTF','POSTF'],'光：影・照り返し・鏡映・蓄積の制御':['90_render.js'],'その他：散布・画角・操作':['92_scatter.js','99_main.js']};
const sum=Object.values(z).reduce((a,b)=>a+b),html=tot-0;let used=0;
console.log('| 区分 | バイト（按分） | 割合 |\n|---|---:|---:|');for(const k in G){const s=G[k].reduce((a,f)=>a+z[f],0);used+=s;const b=Math.round(s/sum*(html-560));console.log(`| ${k} | ${b.toLocaleString()} | ${(b/tot*100).toFixed(1)}% |`)}
console.log(`| その他：HTML・CSS・短縮のための定義 | 約560 | ${(560/tot*100).toFixed(1)}% |\n| 合計（実測） | ${tot.toLocaleString()} | 100% |`);if(used!=sum)console.log('分類漏れ',sum-used);
const src=fs.readFileSync(R+'/src/99_main.js','utf8'),V=eval(src.match(/const V=(\[[\s\S]*?\]);/)[1].replace(/\/\/.*$/gm,'')),N=['全景','主人公を消した全景','主人公の寄り','顔の寄り','中景の寄り','遠景の寄り（望遠）','上空俯瞰','素材の見せ場'];
console.log(`\n| 画角 | 視点 | 注視点 | 縦画角 | 注視点までの距離 | 1画素の実寸（${H}px 高） |\n|---|---|---|---:|---:|---:|`);
V.forEach(([e,c,f],i)=>{const d=Math.hypot(...e.map((v,j)=>v-c[j]));console.log(`| (${i+1}) ${N[i]} | ${e.join(', ')} | ${c.join(', ')} | ${f}° | ${d.toFixed(1)} m | ${(2*d*Math.tan(f*Math.PI/360)/H*1000).toFixed(2)} mm |`)});
