// 機械の取り合いを防ぐ順番待ち。描画は同時に 3 本まで。計測は独り占め。
//   node tools/slot.mjs <コマンド…>          ふつうの重い仕事（1 枠）
//   node tools/slot.mjs --all <コマンド…>    計測（全部の枠を取ってから始める）
import fs from 'fs';import path from 'path';import {spawn} from 'child_process';import {fileURLToPath} from 'url';
const D=path.join(path.dirname(fileURLToPath(import.meta.url)),'../work/slots');fs.mkdirSync(D,{recursive:true});export const SLOTS=3;
const alive=p=>{try{process.kill(p,0);return true}catch(e){return e.code==='EPERM'}};
function take(f){for(let k=0;k<2;k++){try{fs.writeFileSync(f,String(process.pid),{flag:'wx'});return true}catch{let p=0;try{p=+fs.readFileSync(f,'utf8')}catch{continue}if(p===process.pid)return true;if(p&&alive(p))return false;if(p)try{fs.unlinkSync(f)}catch{}}}return false}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const held=new Set();const drop=()=>{for(const f of held)try{if(+fs.readFileSync(f,'utf8')===process.pid)fs.unlinkSync(f)}catch{}held.clear()};process.on('exit',drop);for(const s of['SIGINT','SIGTERM'])process.on(s,()=>process.exit(1));
export async function acquire(all=false){const q=path.join(D,'bench');
  if(all){while(!take(q))await sleep(300);held.add(q);for(let i=0;i<SLOTS;i++){const f=path.join(D,'s'+i);while(!take(f))await sleep(200);held.add(f)}return drop}
  for(;;){if(!fs.existsSync(q)||!alive(+fs.readFileSync(q,'utf8')||1))for(let i=0;i<SLOTS;i++){const f=path.join(D,'s'+i);if(take(f)){held.add(f);return drop}}await sleep(150+Math.random()*200)}}
if(process.argv[1]===fileURLToPath(import.meta.url)){let a=process.argv.slice(2),all=a[0]==='--all';if(all)a=a.slice(1);await acquire(all);const c=spawn(a[0],a.slice(1),{stdio:'inherit'});c.on('exit',x=>process.exit(x??1))}
