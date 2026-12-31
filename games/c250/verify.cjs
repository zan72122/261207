/* Run from games/c250 using Node and Playwright. Set CAPTURE=1 to refresh shots 02–13. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const server=http.createServer((req,res)=>{
  const file=req.url==='/'?'index.html':req.url.slice(1);
  if(!/^(index\.html|(road|model|island|game|controls|vendor\/three)\.js)$/.test(file)){
    res.writeHead(404).end();return;
  }
  res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8');
  fs.createReadStream(path.join(__dirname,file)).pipe(res);
});
async function test(browser){
  const errors=[];
  const page=await browser.newPage({viewport:{width:1194,height:834},hasTouch:true});
  const session=await page.context().newCDPSession(page);
  page.on('pageerror',error=>errors.push(String(error)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const url='http://127.0.0.1:'+server.address().port+'/';
  const foreign=[];
  page.on('request',req=>{if(!req.url().startsWith(url))foreign.push(req.url());});
  // Control wall time, retaining real Chromium PointerEvents, simulation and drawing.
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto(url);
  const evaluate=code=>page.evaluate(code);
  const ticks=n=>evaluate('for(let i=0;i<'+n+';i++)tick()');
  const until=async expr=>{
    const reached=await evaluate('(()=>{for(let i=0;i<9600;i++){if('+expr+')return true;tick()}return false})()');
    assert.ok(reached,expr);
  };
  const touch=(type,x=0,y=0)=>session.send('Input.dispatchTouchEvent',{
    type:'touch'+type,touchPoints:type==='End'||type==='Cancel'?[]:[{x,y}]
  });
  const tap=async(x,y)=>{await touch('Start',x,y);await touch('End');};
  async function shot(file){
    await evaluate('draw()');
    if(process.env.CAPTURE==='1')
      await page.screenshot({path:path.join(__dirname,'shots',file+'.png')});
  }
  assert.equal(await evaluate('camera.isPerspectiveCamera && fruitMeshes.every(m=>m.isMesh) && renderer.capabilities.isWebGL2'),true);
  await ticks(120);await shot('02-orchard');
  await tap(1062,57);assert.equal(await evaluate('muted'),true);
  await tap(1062,57);assert.equal(await evaluate('muted'),false);
  await tap(1086,729);await ticks(18);
  assert.ok(await evaluate('run.x>0&&run.speed>0'));
  await tap(1138,57);
  const pose=await evaluate('camera.position.toArray()');
  for(const [dx,id,n] of [[-90,'FULL',36],[-45,'PARTIAL',18],[0,'EMPTY',0]]){
    await touch('Start',1086,729);await ticks(12);
    if(dx)await touch('Move',1086+dx,729);
    const p=await evaluate('run.power');
    assert.equal(p,await evaluate('pressure('+dx+',1194)'));
    if(dx===-90){
      await until('run.x>=16');await shot('03-gentle');
      assert.notDeepEqual(await evaluate('camera.position.toArray()'),pose);
      await until('run.delivered>=20');await shot('08-depot');
    }
    if(dx===-45){
      await until("run.carry && run.carry.t>.24");await shot('04-downhill');
      await until('run.x>=105');await shot('05-bumps');
    }
    if(dx===0){
      await until('run.x>=52');await shot('06-spill');
    }
    await until('completed()');await touch('End');
    const stats=await evaluate(`(()=>{
      const s=run,lost=s.fruit.filter(f=>f.state==='REST');
      return {phase:s.phase,count:s.delivered,bank:s.fruit.filter(f=>f.state==='PILE').length,
        rest:lost.length,unique:new Set(lost.map(f=>[f.x,f.z].join())).size,
        caught:s.caught,slip:s.events.find(e=>e.type==='slip'),capture:s.events.find(e=>e.type==='catch'),
        events:s.events.filter(e=>['gate','dock',s.phase].includes(e.type))};
    })()`);
    console.log(JSON.stringify({dx,p,...stats}));
    assert.equal(stats.phase,id);assert.equal(stats.count,n);assert.equal(stats.bank,n);
    assert.equal(stats.rest,36-n);assert.equal(stats.unique,stats.rest);
    if(dx===-45)assert.ok(stats.capture.a1>stats.capture.a0&&stats.capture.after===35);
    await ticks(103);
    await shot({FULL:'09-full',PARTIAL:'10-partial',EMPTY:'11-empty'}[id]);
    const end=await evaluate('JSON.stringify(run.fruit.map(f=>[f.state,f.x,f.y,f.z]))');
    await ticks(7200);
    assert.equal(await evaluate('run.phase'),id);
    assert.equal(await evaluate('JSON.stringify(run.fruit.map(f=>[f.state,f.x,f.y,f.z]))'),end);
    if(!dx){
      await touch('Start',265,430);await touch('Move',795,430);await ticks(160);await touch('End');
      assert.ok(await evaluate('focus<70'));await shot('12-trail');
    }
    await tap(1086,729);
    assert.ok(await evaluate("run.phase==='ROAD'&&load(run)===36&&run.x===0"));
  }
  await touch('Start',1086,729);await until('run.x>=30');await touch('End');
  await ticks(720);
  const fruits=await evaluate("draw();run.fruit.filter(f=>f.state==='REST').map(f=>[f.id,...project(f.x,f.y,f.z)])");
  console.log('Rest',fruits);assert.equal(fruits.length,2);
  await shot('07-hollows');
  for(const [id,x,y] of fruits){
    await tap(x,y);
    assert.equal(await evaluate('run.target?.id'),id);
    await until('run.fruit['+id+"].state==='LOAD'");
  }
  console.log('Picked up',await evaluate("run.events.filter(e=>e.type==='rescue')"));
  assert.ok(await evaluate('run.saved===2&&load(run)===36'));
  const x=await evaluate('run.x');
  await touch('Start',1086,729);await touch('Move',884,729);await ticks(240);
  assert.ok(await evaluate('run.x')<x-1);
  await touch('Cancel');assert.equal(await evaluate('run.power'),0);
  await tap(1138,57);
  await page.setViewportSize({width:1366,height:1024});await page.waitForFunction('ui.w>1193&&innerWidth===1366&&hud.width===1366',null,{polling:100});
  await touch('Start',1234,894);await touch('Move',1131,894);await until('run.x>58');
  await shot('13-ipad');await until('completed()');await touch('End');
  assert.equal(await evaluate('run.phase'),'FULL');
  assert.deepEqual(foreign,[]);assert.deepEqual(errors,[]);
  console.log('Passed all outcomes, replay, 60 s stability, tap, mute, pickup, reverse, cancel and 1366×1024.');
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const executablePath=process.env.CHROMIUM|| (fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
  const browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{await test(browser);}finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
