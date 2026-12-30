// shots.mjs — stills taken from the running game (no retouching). usage: node tools/shots.mjs [part]
import {createRequire} from 'module';import path from 'path';import {fileURLToPath} from 'url';const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const {chromium}=createRequire(process.cwd()+'/')('playwright');
const setup=`const G=g.G;const rs=(n,all)=>{for(let i=0;i<n;i++)G.restore(i);if(n>=3){G.openWall(true);}G.applyDay(1);G.started=true;G.P.pose='idle';if(all){for(const b of [...G.lilies,...G.buds]){b.on=true;b.to=b.open=1;b.dirty=true;}for(const v of G.vines)for(const r of v.items){r.on=true;r.to=r.open=1;r.dirty=true;}G.blooms=320;for(let i=0;i<6;i++)G.raise(i,true);G.won=G.ended=true;G.bow.g.visible=true;G.bow.u.uDraw.value=1;G.fish.forEach(f=>f.uAll.value=1);G.drops=20;G.hud.level=.6;}G.setGown();};`;
const S=[
 ['01_dawn','rs(0);G.P.pose="wave";G.started=false;g.step(70);'],
 ['02_lily_chain','rs(0);g.step(20);const w=g.where("lily",0);const L=G.lilies.filter(l=>l.cl===0)[1];const ch=G.newChain();G.blooms=12;G.setGown();G.open(L,ch);G.P.pos.set(-1.0,-.6,6.6);G.pitch=.24;G.yaw=.2;g.step(62);'],
 ['03_scoop','rs(1);G.P.pos.set(2.6,-.6,3.2);G.blooms=60;G.setGown();G.wakeFish(1,4,1.6,1.1,-.15);G.run(G.scoop(G.fish[1]));for(let i=0;i<300&&!G.held;i++)G.update(1/30);g.step(45);'],
 ['04_rain_garden','rs(3);G.blooms=90;G.setGown();G.P.pos.set(-4.2,-.6,-2.2);G.yaw=.55;G.pitch=.16;const c=G.rains[0],I=g.W.ISLES[2];c.p.set(I.x,c.p.y,I.z);c.to.copy(c.p);g.step(178);'],
 ['05_singing_stairs','rs(5);G.blooms=130;G.setGown();G.raise(0,true);G.P.pos.set(6.9,.6,-6.9);G.yaw=.10;G.pitch=.02;g.step(30);G.raise(1);g.step(20);'],
 ['06_rainbow_slide','rs(7,1);G.P.pos.set(4,10.7,-20);G.run(G.ride());for(let i=0;i<400&&G.P.pos.z<-9.0;i++)G.update(1/30);'],
 ['07_the_still','rs(7,1);G.P.pos.set(1.9,-.6,3.95);g.step(40);G.run(G.still());g.step(74);'],
 ['08_free_play','rs(7,1);G.P.pos.set(.4,-.6,5.2);G.yaw=.12;g.step(120);G.leap(G.fish[2],1.2);G.leap(G.fish[4],1);g.step(12);']];
const part=process.argv[2]!==undefined?+process.argv[2]:-1;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [i,[n,js]] of S.entries()){if(part>=0&&i%3!==part)continue;const p=await b.newPage({viewport:{width:1366,height:1024},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log('ERR',n,e.message));await p.goto('file://'+R+'/index.html?test=1&dpr=1.5');await p.waitForFunction('window.__ready',null,{timeout:120000,polling:200});await p.evaluate(j=>{const g=window.__game;(new Function('g',j))(g);g.draw();},setup+js);await p.screenshot({path:`${R}/shots/${n}.jpg`,type:'jpeg',quality:91});await p.close();console.log(n);}
await b.close();
