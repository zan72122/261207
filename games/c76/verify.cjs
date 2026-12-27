// Run with node verify.cjs. Only Playwright supplies input. No game test mode.
const {chromium}=require('playwright');
const fs=require('node:fs');
const http=require('node:http');
const {randomInt}=require('node:crypto');
process.chdir(__dirname);
const html=fs.readFileSync('index.html','utf8');
const output=html.includes('WebGLRenderer')?'results/final':'results/prototype';
fs.mkdirSync(output,{recursive:true});
const server=http.createServer((req,res)=>{
  res.writeHead(200,{'content-type':'text/html; charset=utf-8'});
  res.end(html);
});
const seed=76076, eps=.01;
const rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
const rows=[],runs=[],failures=[];
const line=(s='')=>rows.push(s);
function check(ok,msg){
  if(!ok)failures.push(msg);
  return ok?'通過':'未通過';
}
const fmt=n=>n.toFixed(3);
const names=({state})=>state.objects.map(o=>o.name).sort().join(',');
const types=({events})=>events.map(e=>e.type).join(',');
function mainObjects({state}){
  return [...state.objects].sort((a,b)=>a.name.localeCompare(b.name))
    .concat(state.results.flatMap(r=>[r.fan,r.pink]));
}
function different(a,b){
  if(types(a)!==types(b)||names(a)!==names(b)) return true;
  const A=mainObjects(a),B=mainObjects(b);
  return A.some((o,i)=>['x','y','z','rx','ry','rz'].some(k=>Math.abs(o[k]-B[i][k])>eps)
    || o.owner!==B[i].owner || o.count!==B[i].count);
}
function classes(list,diff=different){
  const unique=[];
  for(const a of list)if(unique.every(b=>diff(a,b)))unique.push(a);
  return unique.length;
}
const tap=(at,u,v=.50)=>({at,u,v});
const drag=(at=500,u=.50,dx=0,dy=.20,v=.84)=>({at,u:u-dx,v,endU:u,endV:v-dy});
const basic=Array.from({length:5},(_,i)=>drag(500+3400*i));
const full=(at=100)=>[tap(at,.82),...basic].sort((a,b)=>a.at-b.at);
const last=r=>r.state.results.at(-1);
const first=r=>r.state.objects.find(o=>o.name==='fan1');
const event=(r,type)=>r.events.some(e=>e.type===type);
const side=(x,...kinds)=>kinds[x<-.05?0:x>.05?2:1];
const after=(action)=>[drag(),action];
const horizontal=[-.22,0,.22].map(d=>[drag(500,.50,d)]);
const vertical=[-.12,0,.12].map(d=>[drag(500,.5,.1,d,.68)]);
const grouped=[
  ['動作',['なし','タップ','ドラッグ'],['untouched','placed','thrown'],
    [[],[tap(500,.5,.84)],[drag()]],r=>last(r)?'thrown':first(r).z>3.84?'placed':'untouched'],
  ['待機時の横位置',[.18,.5,.82],['hold_left','hold_middle','hold_right'],
    [.18,.5,.82].map(u=>[tap(500,u)]),r=>side(first(r).x,'hold_left','hold_middle','hold_right')],
  ['待機時の縦位置',[.17,.50,.83],['hold_far','hold_mid','hold_near'],
    [.17,.50,.83].map(v=>[tap(500,.5,v)]),r=>side(first(r).z-3.58,'hold_far','hold_mid','hold_near')],
  ['投げる横位置',[.5,.59,.65,.86],['nest','rim','apart','wide'],
    [.5,.59,.65,.86].map(u=>[drag(500,u)]),r=>{
      const a=last(r);
      if(!a)return '?';
      if(a.pink.owner==='stand'&&event(r,'rim_missed')&&a.fan.z<0&&a.value===1)return 'wide';
      if(a.pink.owner==='tatami'&&event(r,'dropped_clear')&&a.value===1)return 'apart';
      if(a.pink.owner===a.fan.name&&event(r,'interact:pink:fan'))return a.value===5?'nest':a.value===3?'rim':'?';
    }],
  ['横方向',[-.22,0,.22],['drift_left','straight','drift_right'],horizontal,
    r=>side(last(r).fan.x,'drift_left','straight','drift_right')],
  ['縦方向',[-.12,0,.12],['pull_back','line_up','send_out'],vertical,
    r=>last(r)?'send_out':first(r).z>3.78?'pull_back':'line_up'],
  ['奥への引き幅',[.04,.2,.56],['short_slide','mid_slide','long_slide'],
    [.04,.20,.56].map(d=>[drag(500,.5,0,d)]),r=>last(r).fan.z<1.14?'short_slide':last(r).fan.z<1.48?'mid_slide':'long_slide'],
  ['押す時刻',[.12,.94,3.30],['diverted','lost_catch','next_hand'],
    [120,940,3300].map(t=>after(tap(660+t,.82))),r=>last(r)?.kind==='wide'?'diverted':last(r)?.kind==='apart'?'lost_catch':
      r.state.objects.find(o=>o.owner==='hand')?.x>1?'next_hand':'?'],
  ['飛行中の横位置',[.18,.50,.82],['slide_left','slide_center','slide_right'],
    [.18,.50,.82].map(x=>after(tap(1600,x))),r=>side(last(r).fan.x,'slide_left','slide_center','slide_right')],
  ['群飛後のタップ',['なし','あり'],['bouquet','new_round'],
    [full(),[...full(),tap(20400,.5)]],r=>r.state.phase==='done'&&r.state.gold===8?'bouquet':
      r.state.round===2&&r.state.remaining===5&&r.state.flowers===0?'new_round':'?']
];
function summary(run){
  const obj=last(run)?.fan||first(run);
  const h=run.state.objects.find(o=>o.owner==='hand');
  return [run.state.phase,last(run)?.kind||'–',obj.name+' ('+fmt(obj.x)+', '+fmt(obj.z)+')',
    h?'手元 ('+fmt(h.x)+', '+fmt(h.z)+')':'', '桜'+run.state.flowers+' 金蝶'+run.state.gold].join(' ');
}
function locks(run,extra=[]){
  const stop=run.state.endedAt??run.state.time;
  const segments=[...extra];
  let start;
  for(const e of run.events) {
    if(e.time>stop+.00001)break;
    if(e.type==='input_lock_start')start=e.time;
    if(e.type==='input_lock_end'){segments.push([start,e.time]);start=undefined;}
  }
  if(start!==undefined)segments.push([start,stop]);
  const merged=[];
  for(const [a,b] of segments.sort((a,b)=>a[0]-b[0])){
    if(merged.length&&merged.at(-1)[1]>=a) merged.at(-1)[1]=Math.max(merged.at(-1)[1],b);
    else merged.push([a,b]);
  }
  const lengths=merged.map(([a,b])=>b-a);
  return {ratio:lengths.reduce((a,b)=>a+b,0)/stop,longest:Math.max(0,...lengths),merged};
}
async function runAll(browser){
  const width=512,height=384;
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});
  // In the virtual-time sweeps, hold only display refresh. Physics, its timer,
  // DOM listeners, pointer capture and the observer are unchanged. Set
  // RENDER=1 to present every intermediate frame on a GPU.
  const cdn=html.match(/<script src="(https:[^"]+three.min.js)"/)?.[1];
  if(cdn){
    const bytes=require('node:child_process').execFileSync('curl',['-fsSL','--retry','3',cdn]);
    if(require('node:crypto').createHash('sha256').update(bytes).digest('hex')!=='170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa')
      throw Error('Unexpected Three.js build');
    await page.route(cdn,r=>r.fulfill({body:bytes,contentType:'application/javascript'}));
  }
  const start=new Date('2026-01-01T12:00:00Z');
  await page.clock.install({time:start});
  await page.clock.pauseAt(new Date(+start+2000));
  page.on('pageerror',e=>{failures.push(String(e));console.error(e);});
  // Reset the browser PRNG before every new document. Timing uses the browser clock.
  if(cdn&&process.env.RENDER!=='1')await page.addInitScript(()=>{
    window.requestAnimationFrame=()=>0;
  });
  await page.addInitScript(()=>{
    let s=Number(location.hash.slice(1));
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  });
  const url='http://127.0.0.1:'+server.address().port+'/';
  let at=0;
  async function advance(to){
    if(to>at)await page.clock.fastForward(to-at);
    at=Math.max(to,at);
  }
  async function send(p){
    await advance(p.at);
    if(p.endU===undefined) {
      await page.touchscreen.tap(Math.round(p.u*width),Math.round(p.v*height));
    } else {
      await page.mouse.move(p.u*width,p.v*height);
      await page.mouse.down();
      await advance(p.at+80);
      await page.mouse.move(p.endU*width,p.endV*height);
      await advance(p.at+160);
      await page.mouse.up();
    }
  }
  async function trial(label,actions,end=4500,s=seed,bot=false){
    await page.goto(url+'?trial='+runs.length+'#'+s);
    at=0;
    if(bot){
      for(let t=250;t<end-160;t+=500){
        await advance(t);
        const visible=await page.evaluate(()=>{
          const {ready,targetU}=window.__probe.state();
          return {ready,targetU};
        });
        if(visible.ready){
          const p=drag(t,visible.targetU);
          actions.push(p);
          await send(p);
          if(actions.length===5)break;
        }
      }
    }else if(label.startsWith('P5 ')){
      // A random touch after the procession would start a new game and erase
      // the score. Stop feeding input after the first result, including when
      // an advance crosses the end of the fifth turn.
      const planned=actions;
      actions=[];
      for(const p of planned){
        await advance(p.at);
        if(await page.evaluate(()=>window.__probe.state().endedAt!==null))break;
        await send(p);
        actions.push(p);
      }
    }else for(const p of actions)await send(p);
    await advance(end);
    const snapshot=await page.evaluate(()=>({state:window.__probe.state(),events:window.__probe.events()}));
    const r={label,seed:s,actions,...snapshot};
    runs.push(r);
    return r;
  }
  line('# '+output+'　ブラウザ入力の比較');
  line();
  line('Chromium '+browser.version()+' / Playwright '+require('playwright/package.json').version+' / seed '+seed+' / 比較幅 0.01。末尾の runs.json に全入力・状態・出来事を収録。');
  line();
  line('仮想時計・ブラウザの実入力。'+(cdn&&process.env.RENDER!=='1'?'大量比較中は画面更新のみ保留。描画ありのタッチ試験は touch.json に収録。':'描画あり。'));
  line();
  line('HTML SHA-256 `'+require('node:crypto').createHash('sha256').update(html).digest('hex')+'`');
  line();
  line('## G0–G8　代表値と反復');
  line();
  line('|入力|代表値|予定|観測|終了時の状態 (x,z)|同一再実行|全対差・一致|');
  line('|---|---|---|---|---|---|---|');
  let base;
  for(const [name,values,expected,actions,observe] of grouped){
    const group=[];
    for(let i=0;i<values.length;i++){
      const label=name+' '+values[i],end=name==='群飛後のタップ'?22000:4500;
      const r=await trial('G2 '+label,actions[i],end);
      const repeat=await trial('G6 '+label,actions[i],end);
      const same=!different(r,repeat);
      const actual=observe(r);
      const pass=check(same&&actual===expected[i]&&observe(repeat)===actual,label+' '+actual);
      group.push({r,pass,row:'|'+[name,values[i],expected[i],actual,summary(r),same?'同じ':'異なる'].join('|')+'|'});
      if(actual==='bouquet')base=r;
    }
    const ok=classes(group.map(a=>a.r))===values.length&&group.every(a=>a.pass==='通過');
    check(ok,name);
    for(const a of group)line(a.row+(ok?'効いている':'未通過')+'|');
    console.log(name,ok);
  }
  const noInput=await trial('P1 idle',[],22000);
  const rngTime=rng(seed);
  const duration=base.state.endedAt;
  const moved=[],silent=[];
  line();line('## P1　時刻・位置・方向');line();
  line('|区間|移した時刻（秒）|基準との差|観測結果|');line('|---|---|---|---|');
  for(let k=0;k<10;k++){
    const t=Math.floor((k+rngTime())*duration*100);
    const r=await trial('P1 time '+(k+1),full(t),22000);
    moved.push(r);
    if(!different(r,base))silent.push([k*duration/10,(k+1)*duration/10]);
    line('|'+[k+1,t/1000,different(r,base)?'あり':'なし',r.state.results.map(a=>a.kind).join(' ')].join('|')+'|');
  }
  const grid=[],dirs=[];
  for(let y=1;y<=5;y+=2)for(let x=1;x<=5;x+=2)
    grid.push(await trial('P1 grid '+x+','+y,[tap(500,x/6,y/6)]));
  for(const [i,actions] of [...horizontal,...vertical].entries())
    dirs.push(await trial('P1 direction '+i,actions));
  line();line('|掃引|本数|基準との差|無入力との差|種類数|判定|');line('|---|---|---|---|---|---|');
  for(const [key,arr,ref,min,count] of [['時間',moved,base,4,7],['位置',grid,noInput,4,7],['方向',dirs,noInput,3,0],
      ['横方向',dirs.slice(0,3),noInput,2,0],['縦方向',dirs.slice(3),noInput,2,0]]){
    const diff=arr.filter(a=>different(a,ref)).length, unique=classes(arr);
    line('|'+[key,arr.length,diff,arr.filter(a=>different(a,noInput)).length,unique,check(diff>=count&&unique>=min,'P1 '+key)].join('|')+'|');
  }
  const lock=locks(base,silent);
  const changed=moved.filter(r=>r.state.flowers!==base.state.flowers).length;
  line();line('うち桜の実体数まで変わった時刻は '+changed+' / 10。');
  line();line('## P2　入力停止');line();
  line('基準プレイ '+fmt(duration)+' 秒。差がない時間区間 '+silent.length+' 個を含む和集合（秒） '+JSON.stringify(lock.merged.map(p=>p.map(fmt)))+'。');
  line();
  line('停止率 '+fmt(100*lock.ratio)+'%、最長 '+fmt(lock.longest)+' 秒。'+check(lock.ratio<=.30&&lock.longest<=3,'P2'));
  line();line('## P3　横位置と停止座標');line();
  const offset=randomInt(1,30000)/1e6, amounts=[];
  line('|u|停止 x|');line('|---|---|');
  for(let i=0;i<10;i++){
    const x=.34+offset+.032*i;
    const r=await trial('P3 '+i,[drag(500,x)]);
    amounts.push(last(r).fan.x);
    line('|'+x.toFixed(6)+'|'+fmt(amounts.at(-1))+'|');
  }
  const n=classes(amounts,(a,b)=>Math.abs(a-b)>eps);
  line();line(n+' 種類。'+check(n>=6,'P3'));
  line();line('## P4　作用と連鎖');line();
  const source=runs.filter(r=>/^(G2|P1|P3) /.test(r.label));
  line('|作用|発生|非発生|判定|');line('|---|---|---|---|');
  for(const pair of ['fan:pink','pink:fan','pink:tatami','fan:tatami']){
    const yes=source.filter(r=>event(r,'interact:'+pair)).length;
    line('|'+[pair,yes,source.length-yes,check(yes>0&&yes<source.length,'P4 '+pair)].join('|')+'|');
  }
  const chains=source.filter(r=>{
    let hit=false;
    for(const e of r.events){
      if(e.type==='input')hit=false;
      if(e.type==='interact:fan:pink')hit=true;
      if(e.type==='interact:pink:fan'&&hit)return true;
    }
  });
  line();line('単一入力で打ち上げから受け止めまで連鎖した試行 '+chains.length+' 件。'+check(chains.length>0,'P4 chain'));
  console.log(rows.slice(-37).join('\n'));
  line();line('## P5　遊び手の比較');line();
  line('|遊び手|試行数|中央値（輪）|最頻クラス|内訳|');line('|---|---|---|---|---|');
  const medians=[],modes=[];
  for(const who of ['無入力','無作為','表示を読む']){
    const scores=[],m={};
    for(let i=0;i<20;i++){
      const s=seed+100+i, random=rng(s), actions=[];
      if(who==='無作為'){
        for(let t=100+Math.floor(random()*1950);t<21800;t+=450+Math.floor(random()*1900)){
          const x=.02+.96*random(),y=.02+.96*random(),a=random()*2*Math.PI,len=random()*.48;
          const clip=x=>Math.min(.99,Math.max(.01,x));
          actions.push({at:t,u:x,v:y,endU:clip(x+Math.cos(a)*len),endV:clip(y+Math.sin(a)*len)});
        }
      }
      const r=await trial('P5 '+who+' '+i,actions,22000,s,who==='表示を読む');
      check(r.state.round===1 && r.events.filter(e=>e.type==='round_end').length<=1,r.label+' exceeded one round');
      const kind=last(r)?.kind||'untouched';
      scores.push(r.state.flowers);
      m[kind]=(m[kind]||0)+1;
    }
    scores.sort((a,b)=>a-b);
    const median=(scores[9]+scores[10])/2, mode=Object.keys(m).sort((a,b)=>m[b]-m[a])[0];
    medians.push(median);modes.push(mode);
    line('|'+[who,20,median,mode,JSON.stringify(m)].join('|')+'|');
    console.log(who,median,mode);
  }
  line();line(check(medians[2]>medians[1]&&new Set(modes).size>1,'P5'));
  const finished=runs.filter(r=>r.state.endedAt!==null);
  const stops=finished.map(r=>locks(r));
  const maxRatio=Math.max(...stops.map(s=>s.ratio)),maxDuration=Math.max(...stops.map(s=>s.longest));
  line();line('完走 '+finished.length+' 試行の実測最大停止率 '+fmt(maxRatio*100)+'%、最長 '+fmt(maxDuration)+' 秒。'+check(maxRatio<=.30&&maxDuration<=3,'P2 all'));
  await page.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
    args:['--enable-unsafe-swiftshader']
  });
  try{await runAll(browser);}
  catch(e){console.error(e);failures.push(e.message);}
  finally{await browser.close();server.close();}
  const status=failures.length?'未通過 '+failures.join(', '):'全項目通過';
  line();line('**'+status+'**');
  fs.writeFileSync(output+'/report.md',rows.join('\n')+'\n');
  fs.writeFileSync(output+'/runs.json','[\n'+runs.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');
  console.log(status);
  if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
