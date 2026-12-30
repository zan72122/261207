// 意味マップ（semantics.json）と実装の照合。
//   node tools/check_semantics.mjs
// 1) 置いた物の台帳（コードが部品を作るたびに数える）と件数が一致するか
// 2) 台帳とは別に、動いている配列・画面の部品からも数えて一致するか
// 3) ふえる物の上限が一致するか
// 4) 書いてある返事が、ほんとうにタッチで起きるか
import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright'),dir=path.dirname(fileURLToPath(import.meta.url)),S=JSON.parse(readFileSync(path.join(dir,'../semantics.json'),'utf8'));
let ng=0;const ok=(c,n,x='')=>{if(!c)ng++;console.log((c?'OK ':'NG ')+n+(x!==''?'  '+x:''));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),c=await b.newContext({viewport:{width:1194,height:834},hasTouch:true}),p=await c.newPage(),errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('file://'+path.join(dir,'../index.html'));await p.waitForFunction(()=>window.__game);await p.evaluate(()=>__game.step(.3));
const cdp=await c.newCDPSession(p),tap=async q=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q[0],y:q[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
const E=(f,a)=>p.evaluate(f,a),sim=(s,d=1/30)=>E(([s,d])=>__game.sim(s,d),[s,d]);

// ---- 1・2・3
const live=await E(()=>{const D=__game.dbg,n={};const seat=(l,pre='')=>{for(const s of l)n[pre+s.k]=(n[pre+s.k]||0)+1;};for(const q of D.puds){seat(q.seat);seat(q.small,'baby_');}
  Object.assign(n,{puddle:D.puds.length,rim_flower:D.flos.length,leaf_boat:D.boats.length,big_leaf:D.leaves.filter(l=>l.big).length,hider:D.hides.length,laundry:D.cloths.length,dragonfly:D.flies.length,sky_rainbow:D.arcs.length,cloud_high:D.clouds.filter(c=>c.high).length,cloud_low:D.clouds.filter(c=>!c.high).length,hydrangea:D.PROPS.filter(q=>q.k==='ajisai').length,tree:D.PROPS.filter(q=>q.k==='tree').length,house:D.PROPS.filter(q=>q.k==='house').length,grass:D.grassI.mesh.count});return {REG:D.REG,n,CAP:D.CAP};});
const map=Object.fromEntries(S.placed.map(k=>[k.id,k.count])),ids=S.placed.map(k=>k.id),reg=Object.keys(live.REG);
const only=(a,b)=>a.filter(k=>!b.includes(k));
ok(new Set(ids).size===ids.length,'id の重なりなし');
ok(!only(reg,ids).length&&!only(ids,reg).length,'種類が一対一',`マップ${ids.length}・実装${reg.length}`+(only(reg,ids).length?' マップにない:'+only(reg,ids):'')+(only(ids,reg).length?' 実装にない:'+only(ids,reg):''));
const bad=reg.filter(k=>map[k]!==live.REG[k]);ok(!bad.length,'種類ごとの件数（台帳）',bad.map(k=>`${k}: マップ${map[k]} 実装${live.REG[k]}`).join(' / ')||reg.length+'種類');
const bad2=Object.keys(live.n).filter(k=>map[k]!==live.n[k]);ok(!bad2.length,'種類ごとの件数（動いている配列）',bad2.map(k=>`${k}: マップ${map[k]} 実装${live.n[k]}`).join(' / ')||Object.keys(live.n).length+'種類');
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);ok(S.counts.placed_kinds===reg.length&&S.counts.placed_total===sum(live.REG),'置いた物の合計',`マップ${S.counts.placed_total}・実装${sum(live.REG)}`);
const cap=Object.fromEntries(S.grows.map(g=>[g.id,g.max]));ok(JSON.stringify(Object.entries(cap).sort())===JSON.stringify(Object.entries(live.CAP).sort())&&S.counts.grows_kinds===S.grows.length,'ふえる物の種類と上限',S.grows.length+'種類');
const used=new Set(S.placed.map(k=>k.reaction).filter(Boolean)),rid=S.reactions.map(r=>r.id);ok([...used].every(r=>rid.includes(r))&&S.counts.reactions===rid.length,'返事の件数と参照',rid.length+'件');

// ---- 4 書いてある返事を、ひとつずつタッチでたしかめる
const D0=`const D=__game.dbg,scr=(...a)=>D.scr(...a).slice(0,2);`,at=s=>E(`(()=>{${D0}${s}})()`),mir=k=>at(`for(let y=300;y<820;y+=5)for(let x=40;x<1150;x+=5){const w=D.groundAt(x,y),q=w&&D.pudAt(w[0],w[1],0);if(!q||D.pudD(q,w[0],w[1])>-.05||D.animalAt(x,y))continue;if(D.leaves.some(l=>{const a=scr(...D.leafTip(l)),b=scr(l.x,l.y,l.z);return Math.hypot(a[0]-x,a[1]-y)<90||Math.hypot(b[0]-x,b[1]-y)<90;})||D.boats.some(l=>{const a=scr(l.x,0,l.z);return Math.hypot(a[0]-x,a[1]-y)<40;}))continue;const h=D.mirrorHit(x,y);if(h&&h.k==='${k}')return [x,y,h.a?D.animals.indexOf(h.a):-1];}return null;`);
const all=()=>E(()=>{const D=__game.dbg;for(let k=0;k<3;k++)for(const q of D.puds){D.ripple(q,q.x,q.z+.2);__game.sim(.06,1/30);}__game.sim(5,1/30);__game.step(0.02);});
const still=k=>at(`const a=D.animals.find(a=>a.st==='stay'&&a.jy<=0&&${k}&&D.animalAt(...scr(a.x,a.y+.5*a.s,a.z))===a);return a&&[...scr(a.x,a.y+.5*a.s,a.z),D.animals.indexOf(a),a.p.i];`);
const rip=i=>E(i=>__game.dbg.puds[i].rip,i),rips=()=>E(()=>__game.dbg.puds.map(q=>q.rip));
const T={
 puddle_tap:async()=>{const q=await at('const q=D.puds[3];return scr(q.x,0,q.z+.1);'),a=await rip(3);await tap(q);await sim(3.5);return await rip(3)>a&&await E(()=>__game.dbg.puds[3].list.length)>0;},
 mirror_cloud:async()=>{const q=await mir('cloud');if(!q)return false;const n=()=>E(()=>__game.dbg.beads.filter(b=>b.rain&&b.soft).length);await tap(q);await sim(.6);return await n()>0;},
 leaf_tap:async()=>{const q=await at('const l=D.leaves.filter(l=>l.big)[1];l.g=.8;const t=D.leafTip(l);return [...scr(...t),l.p.i];'),a=await rip(q[2]);await tap(q);await sim(.8);return await rip(q[2])>a+.4;},
 boat_tap:async()=>{const q=await at('const b=D.boats[2];return [...scr(b.x,.06,b.z),b.a,b.p.i];'),a=await rip(q[3]);await tap(q);await sim(.5);return Math.abs(await E(()=>__game.dbg.boats[2].a)-q[2])>.4&&await rip(q[3])>a;},
 _all:all,
 animal_tap:async()=>{const q=await still("a.k==='duck'");if(!q)return false;const a=await rip(q[3]);await tap(q);await sim(.3);return await E(i=>__game.dbg.animals[i].happy>0,q[2])&&await rip(q[3])>a;},
 frog_tap:async()=>{const q=await still("a.k==='frog'");if(!q)return false;await tap(q);let m=new Set;for(let i=0;i<22;i++){await sim(.1);for(const k of await E(()=>__game.dbg.animals.map((a,i)=>a.puff>0?i:-1).filter(i=>i>=0)))m.add(k);}return m.size>=4;},
 mirror_animal:async()=>{const q=await mir('animal');if(!q)return false;await tap(q);await sim(.5);return await E(i=>__game.dbg.animals[i].hi>0,q[2]);},
 mirror_flower:async()=>{const q=await mir('flower'),n=()=>E(()=>__game.dbg.floats.length);if(!q)return false;const a=await n();await tap(q);await sim(3);return await n()>=a+2;},
 walker_tap:async()=>{for(let i=0;i<12&&!await E(()=>__game.dbg.outing());i++)await sim(.5);await sim(1.4);const q=await at('const a=D.animals.find(a=>a.walk);return a&&[...scr(a.x,a.y+.5*a.s,a.z),D.animals.indexOf(a),a.p.i];');if(!q)return false;const a=await rip(q[3]);await tap(q);await sim(.9);return await E(i=>__game.dbg.animals[i].happy>0,q[2])&&await rip(q[3])>a;},
 hider_tap:async()=>{let r=true;for(const [i,s] of [[0,'return scr(D.brolly.x,D.brolly.y,D.brolly.z);'],[1,'return scr(D.BOOT.x+.1,.35,D.BOOT.z);']]){for(let k=0;k<40&&!await at(`const t=(()=>{${s}})();const far=(o,h,r)=>{const q=scr(o.x,h,o.z);return Math.hypot(q[0]-t[0],q[1]-t[1])>r;};return D.animals.every(a=>a.st!=='come'&&far(a,a.y+.4,70))&&D.flies.every(f=>!f.on||far(f,f.y,80));`);k++)await sim(.3); // 前を横切る生きものがいなくなるまで待つ
  const a=await rip(i);await tap(await at(s));await sim(.6);const w=await E(i=>__game.dbg.hides[i].want>0,i);await sim(1.6);r=r&&w&&await rip(i)>a;}return r;},
 laundry_tap:async()=>{const a=await rip(8);await tap(await at('const c=D.cloths[1];return scr(c.x,D.ropeY(c.x)-c.h*.5,D.LINE.z);'));await sim(.15);const q=await E(()=>Math.abs(__game.dbg.cloths[0].vq)+Math.abs(__game.dbg.cloths[2].vq));await sim(1.2);return q>.5&&await rip(8)>a;},
 dragonfly_tap:async()=>{for(let i=0;i<30;i++){const q=await at("const l=D.flies.find(f=>{if(!f.on)return false;const q=scr(f.x,f.y,f.z),g=D.groundAt(...q);return !D.animalAt(...q)&&!(g&&D.pudAt(g[0],g[1],.36))&&Math.hypot(f.vx,f.vz)<1.5;});return l&&[...scr(l.x,l.y,l.z),l.i];");if(q){await tap(q);return await E(i=>__game.dbg.flies[i].spin>0,q[2]);}await sim(.5);}return false;},
 hydrangea_tap:async()=>{const n=()=>E(()=>__game.dbg.petals.length),a=await n();await tap(await at("const q=D.PROPS[1];return scr(q.x,q.y+.2,q.z);"));await sim(.1);return await n()>=a+10;},
 tree_tap:async()=>{const n=()=>E(()=>__game.dbg.petals.length),a=await n();await tap(await at("const q=D.PROPS.filter(q=>q.k==='tree')[1];return scr(q.x,q.y,q.z);"));await sim(.1);return await n()>=a+6;},
 house_tap:async()=>{const n=()=>E(()=>__game.dbg.pts.list.filter(q=>q.k===3).length);await sim(2.5);const a=await n();await tap(await at("const q=D.PROPS.find(q=>q.k==='house');return scr(q.x,q.y+.6,q.z);"));await sim(.1);return await n()>a;},
 grass_tap:async()=>{const n=()=>E(()=>__game.dbg.wilds.length),a=await n();await tap([1100,560]);await sim(.3);return await n()===a+1;},
 sky_tap:async()=>{const n=()=>E(()=>__game.dbg.pts.list.length),a=await n();await tap([500,8]);await sim(.04);return await n()>a;}
};
ok(rid.every(r=>T[r]),'すべての返事に検査がある',rid.filter(r=>!T[r]).join());
for(const k in T){if(k[0]==='_'){await T[k]();continue;}let r=false;try{r=await T[k]();}catch(e){errs.push(k+': '+e.message.slice(0,200));}ok(r,'返事 '+k,S.reactions.find(q=>q.id===k)?.label);}
ok(!errs.length,'エラーなし',errs.slice(0,2).join(' | '));
if(process.argv.includes('--reg'))console.log(JSON.stringify(live.REG),'合計',sum(live.REG));
console.log(ng?`不一致 ${ng}`:'すべて一致');await b.close();process.exit(ng?1:0);
