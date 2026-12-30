// Node での計測（転送は配列の写しだけ）。ブラウザの計測とは別の口で、同じ傾向になるかを確かめる。
//   node bench/mc_node.mjs --prep        丘の下ごしらえ（work/bench/field_N.bin と sites.json）
//   node bench/mc_node.mjs [--reps 3]    本計測 → bench/results/mc_node.json
import fs from 'fs';import path from 'path';import os from 'os';import {fileURLToPath} from 'url';import {spawn} from 'child_process';
import {World,makeField,packField,makeSites,runTight,calib,rd,PROD_SRC} from './mc_core.js';import {acquire} from '../tools/slot.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),W=path.join(here,'../work/bench'),RES=path.join(here,'results');fs.mkdirSync(W,{recursive:true});fs.mkdirSync(RES,{recursive:true});
export const NS=[32,48,64,96,128];const load=n=>{const b=fs.readFileSync(path.join(W,`field_${n}.bin`));return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))};
const run=c=>new Promise((ok,ng)=>{const p=spawn(process.execPath,[fileURLToPath(import.meta.url),'--one',JSON.stringify(c)],{stdio:['ignore','pipe','inherit']});let s='';p.stdout.on('data',d=>s+=d);p.on('close',x=>x?ng(Error('失敗 '+JSON.stringify(c))):ok(JSON.parse(s)))});
const a=process.argv.slice(2),opt=(k,d)=>{const i=a.indexOf(k);return i>=0?a[i+1]:d};
if(a.includes('--prep')){const t=performance.now(),info={};for(const n of NS){const q=performance.now(),F=makeField(n);info[n]=rd(performance.now()-q,0);fs.writeFileSync(path.join(W,`field_${n}.bin`),Buffer.from(packField(F).buffer))}
  const s=makeSites(128,20);fs.writeFileSync(path.join(W,'sites.json'),JSON.stringify(s));const ter=fs.readFileSync(path.join(here,'../src/render/terrain.js'),'utf8');const no=PROD_SRC.filter(x=>!ter.includes(x));if(no.length)console.log('注意：src/render/terrain.js の頂点ごとの計算か区画の大きさが、計測の写し（bench/mc_core.js の skins の prod）と違う：\n  '+no.join('\n  '));
  console.log('下ごしらえ',rd(performance.now()-t,0)+'ms','丘を作る時間 ms',info,'掘り場所',s.length)}
else if(a.includes('--one')){ // 1 条件を新しいプロセスで測る
  const c=JSON.parse(opt('--one')),sites=JSON.parse(fs.readFileSync(path.join(W,'sites.json'))),c0=calib(),w=new World({...c,raw:load(c.n)});const r=runTight(w,sites.slice(0,c.digs||128),c);r.calib=[rd(c0),rd(calib())];process.stdout.write(JSON.stringify(r))}
else{const reps=+opt('--reps',3),rows=[];const conf=[];
  for(const n of NS)for(const mode of['part','all','whole'])conf.push({n,mode,skin:process.env.MC_SKIN||'prod',chunk:+(process.env.MC_CHUNK||16),stride:mode==='part'?1:n<96?7:21,digs:mode==='part'?68:128,limit:mode==='part'?1e9:2500});
  for(let rep=0;rep<reps;rep++){const drop=await acquire(true),l0=os.loadavg()[0],t=Date.now();
    for(const c of conf){rows.push({rep,...c,...await run(c)})}
    drop();console.log('node',rep+1+'/'+reps,((Date.now()-t)/1000).toFixed(0)+'s','負荷',l0.toFixed(1),'→',os.loadavg()[0].toFixed(1));await new Promise(r=>setTimeout(r,+(process.env.MC_GAP||4000)))}
  fs.writeFileSync(path.join(RES,'mc_node.json'),JSON.stringify({kind:'node',env:{node:process.version,cpu:os.cpus()[0].model,cores:os.cpus().length,date:new Date().toISOString()},rows},null,1));
  for(const r of rows.filter(r=>r.rep===0))console.log(r.n,r.mode,'med',r.total.med,'p95',r.total.p95,'max',r.total.max,'(dens',r.dens.med,'mesh',r.mesh.med,'up',r.up.med+')','区画',r.built.med,'三角',r.tris.med,'digs',r.digs)}
