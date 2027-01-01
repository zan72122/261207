// Run this file with Node and Playwright while serving this folder at BASE_URL.
// All decisions go through the game's actual pointer handlers, with no state edits.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {existsSync}=require('node:fs');
const base=process.env.BASE_URL||'http://127.0.0.1:4128/';
const executablePath=process.env.CHROME||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
(async()=>{
 const browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true,deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  // Pause automatic frames. Advance the unmodified integrator at 90 Hz and
  // render checkpoints explicitly to make input times repeatable on software GL.
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
  const fresh=async()=>{
   await page.goto(base,{waitUntil:'load'});
   assert.deepEqual(errors,[]);assert.equal(await page.getAttribute('#world','data-state'),'READY')
  };
  const tap=(x,y)=>page.touchscreen.tap(x,y);
  const drag=async(x,y,u,v)=>{
   await page.mouse.move(x,y);await page.mouse.down();
   await page.mouse.move(u,v,{steps:6});await page.mouse.up()
  };
  const state=()=>page.evaluate(()=>({
   mode,chosen,remaining,peakLoad,score:scored,flavor,payload,bank:bankCount,added:bankCount-landedBefore,
   projected:[+hx.toFixed(3),+hy.toFixed(3)],time:+t.toFixed(3),emitted:spawned,air:flying.length,prizes,
   inFlight:flying.reduce((n,p)=>n+p.w,0),tip:+tip.toFixed(3),calls:renderer.info.render.calls,
   triangles:renderer.info.render.triangles,history:history.map(h=>h.state)
  }));
  const run=async(seconds,render=true)=>{
   await page.evaluate(([seconds,render])=>{
    for(let i=0;i<Math.round(seconds*90);i++){
     step(1/90);
     if(i%45===0&&!['READY','MISSED_RIM'].includes(mode)){
      let conserved=remaining+payload+bankCount-landedBefore+flying.reduce((n,p)=>n+p.w,0);
      if(conserved!==chosen)throw Error('mass '+conserved+' vs '+chosen)
     }
    }
    if(render)draw()
   },[seconds,render]);
   assert.deepEqual(errors,[]);return state()
  };
  const shot=async name=>{
   if(process.env.SHOTS==='1')await page.screenshot({path:path.join(__dirname,'shots',name+'.jpg'),quality:94});
   console.log(name,JSON.stringify(await state()))
  };
  const check=(s,id,n)=>{assert.equal(s.mode,id);assert.equal(s.added,n);assert.equal(s.air,0);assert.equal(s.payload,0)};
  // Compare the same timing and flavor-tap coordinates. Only the flight x varies.
  for(const [x,id,name] of [[35,'EMPTY','07-empty'],[597,'OVERLOAD','08-overload'],[710,'SERVED','06-served']]){
   await fresh();
   if(x===35)await shot('03-ready');
   await tap(597,440);await tap(x,358);
   if(x===597){await run(4.96);await shot('04-catch');await run(3.04)}
   else await run(8);
   console.log('before flavor',x,JSON.stringify(await state()));
   await tap(459,742);
   if(x===710){await run(.43);await shot('05-butter');await run(2.57)}
   else await run(3);
   const s=await state();check(s,id,100);
   assert.equal(s.score>0,id==='SERVED');await shot(name);
   await tap(593,755);
   assert.equal((await state()).mode,'READY');
   assert.equal((await state()).bank,100)
  }
  await fresh();await tap(597,440);await tap(597,358);
  const early=await run(4.96);
  await tap(459,742);
  const saved=await run(6.04);
  check(saved,'SERVED',100);assert.equal(saved.score,early.payload);
  console.log('early',JSON.stringify(saved));
  await fresh();await drag(383,738,597,440);await tap(597,358);
  const one=await run(3.6);assert.equal(one.payload,1);assert.equal(one.added,0);
  await shot('09-one');
  const [a,b]=await page.evaluate(()=>{const p=project(ship.position);return [p.x,p.y]});
  await drag(597,741,a,b);check(await run(2.4),'SERVED',1);
  assert.equal((await state()).flavor,1);
  await fresh();await drag(383,743,237,403);
  const miss=await run(2);check(miss,'MISSED_RIM',0);assert.equal(miss.emitted,0);
  await fresh();await tap(667,749);await tap(597,440);
  await drag(854,385,591,355);
  await run(4.25);await shot('10-ten-thousand');
  await tap(737,743);check(await run(6),'SERVED',10000);
  assert.equal((await state()).flavor,2);
  await fresh();await tap(807,741);await tap(597,440);await tap(597,358);
  await run(6.85);await shot('11-hundred-million');
  await tap(597,743);await run(.49);await shot('12-strawberry');
  const big=await run(5);
  check(big,'SERVED',1e8);assert.equal(big.emitted,7200);assert.equal(big.flavor,1);
  await shot('13-mountain');
  await tap(596,749);await run(3);
  const aim=await page.locator('#aim').boundingBox();
  await tap(383,748);await tap(aim.x+aim.width*.5,aim.y+aim.height*.5);
  assert.equal((await state()).mode,'THROW');
  await tap(1133,61);assert.equal((await state()).bank,0);assert.equal((await state()).score,0);
  await fresh();await tap(807,741);await tap(597,440);await tap(597,358);
  const late=await run(13);
  console.log('late 1e8',JSON.stringify(late));check(late,'OVERLOAD',1e8);
  await page.setViewportSize({width:1366,height:1024});
  await fresh();
  const controls=await page.locator('#amounts button,nav button').evaluateAll(es=>es.map(e=>{let r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.width>=44&&r.height>=44}));
  assert(controls.length===6&&controls.every(Boolean));
  await tap(690,538);await tap(688,427);await run(3.9);
  assert((await state()).payload>0);
  await tap(685,919);check(await run(5),'SERVED',100);
  await shot('14-ipad-12');
  assert.deepEqual(errors,[]);
  console.log('PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
