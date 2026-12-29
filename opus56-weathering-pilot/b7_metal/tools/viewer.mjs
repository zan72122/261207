// viewer.mjs — 広場だけの検証版に、前後と層を切り替える小さな操作盤を足して dist/viewer.html にする
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const H=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),c=JSON.parse(fs.readFileSync(H+'/tools/cams.json')),N={'01_front':'正面','02_hands':'針','03_numerals':'数字と目盛り','04_bell':'鐘','05_spire':'風見','06_lamp':'灯具','07_weak_east_shade':'日陰の面'};
const p=fs.readFileSync(H+'/viewer/panel.html','utf8').replace('/*CAMS*/[]',()=>JSON.stringify(Object.entries(N).map(([k,n])=>[n,c[k]])));
fs.writeFileSync(H+'/dist/viewer.html',fs.readFileSync(H+'/work/plaza.html','utf8').replace(/<title>[^<]*/,'<title>B7 時計塔の金属 — 前後の切り替え')+p);console.log('dist/viewer.html',fs.statSync(H+'/dist/viewer.html').size);
