// Fully rendered iPad-sized Chromium runs with native touch input, including replay.
const {chromium}=require('playwright');
const fs=require('node:fs');
const http=require('node:http');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
process.chdir(__dirname);
const html=fs.readFileSync('index.html','utf8');
const server=http.createServer((req,res)=>{
  res.writeHead(200,{'content-type':'text/html; charset=utf-8'});
  res.end(html);
});
const cdn=html.match(/<script src="(https:[^"]+three.min.js)"/)[1];
const bytes=execFileSync('curl',['-fsSL','--retry','3',cdn]);
const hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(hash(bytes),'170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa');
const width=1024,height=768;
async function touchRun(browser){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const errors=[],record=[],gestures=[];
  page.on('pageerror',err=>{errors.push(String(err));console.error(err);});
  const cdp=await page.context().newCDPSession(page);
  await page.route(cdn,r=>r.fulfill({body:bytes,contentType:'application/javascript'}));
  const d=new Date('2026-01-01T12:00:00Z');
  await page.clock.install({time:d});
  await page.clock.pauseAt(new Date(+d+1000));
  await page.addInitScript(()=>{
    let seed=76076;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  });
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  let ms=0;
  async function advance(amount){await page.clock.fastForward(amount);ms+=amount;}
  async function touch(type,x=.5,y=.84){
    const touchPoints=type==='touchEnd'?[]:[{x:width*x,y:height*y,id:1,radiusX:6,radiusY:6}];
    gestures.push({ms,type,touchPoints});
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  }
  async function save(label,photo=true){
    const state=await page.evaluate(()=>window.__probe.state());
    const shot=photo?'shots/'+label+'.jpg':undefined;
    if(photo)await page.screenshot({path:shot,quality:94,type:'jpeg',timeout:90000});
    console.log(label,state.phase,state.flowers,state.gold);
    record.push({ms,label,shot,state});
    return state;
  }
  async function toss(x,label,dy=.20){
    await touch('touchStart',x);
    await advance(80);
    await touch('touchMove',x,.84-dy);
    await advance(80);
    if(label)await save(label);
    await touch('touchEnd');
  }
  await advance(420);
  assert.equal((await save('01-room')).remaining,5);
  await toss(.5,'02-aim');
  await advance(1090);
  assert.equal((await save('03-flight')).phase,'float');
  await advance(1150);
  const bounce=await save('03b-bounce');
  assert.equal(bounce.phase,'bounce');
  assert.ok(bounce.objects.find(o=>o.name==='pink').y>.22);
  await advance(230);
  assert.equal((await save('04-catch')).results[0].kind,'nest');
  await advance(960);
  for(let i=2;i<=5;i++){
    const before=await save('before-'+i,false);
    assert.equal(before.remaining,6-i);
    await toss(.5,i===5?'05-last-fan':null);
    await advance(i===5?3110:3400);
  }
  const full=await save('06-bloom');
  assert.equal(full.flowers,25);
  assert.equal(full.gold,8);
  await advance(830);
  const flight=await save('07-gold');
  assert.equal(flight.phase,'finale');
  assert.equal(flight.objects.filter(o=>o.name.startsWith('gold')&&o.z>3).length,8);
  await advance(2060);
  assert.equal((await save('08-replay')).phase,'done');
  await touch('touchStart',.50,.79);
  await touch('touchEnd');
  await advance(500);
  const replay=await save('restarted',false);
  assert.equal(replay.round,2);
  assert.equal(replay.flowers,0);
  const examples=[[.5,'nest'],[.59,'rim'],[.65,'apart'],[.86,'wide'],[.59,'nest']];
  for(const [i,[x,expected]] of examples.entries()){
    await toss(x,['','09-rim-aim','10-apart-aim','11-wide-aim',''][i],i===0?.04:.2);
    if(i===3){
      const {objects}=record.at(-1).state;
      assert.ok(objects.find(o=>o.owner==='hand').z-objects.find(o=>o.owner==='rack').z>1.4);
    }
    if(i===4){
      await advance(940);
      await touch('touchStart',.5,.55);
      await touch('touchEnd');
      await advance(2460);
    }else await advance(3400);
    const after=await save('mixed-'+i,false);
    assert.equal(after.results.at(-1)?.kind,expected);
    assert.equal(after.gold,Math.floor(after.flowers/3));
  }
  await advance(3000);
  const end=await save('mixed-end',false);
  assert.equal(end.flowers,15);
  const events=await page.evaluate(()=>window.__probe.events());
  assert.equal(events.filter(e=>e.type==='interact:pink:fan').length,8);
  const touches=events.filter(e=>e.type==='interact:pink:fan');
  const catches=events.filter(e=>['caught_nest','caught_rim'].includes(e.type));
  assert.deepEqual(touches.map(e=>[e.round,e.names]),catches.map(e=>[e.round,e.names]));
  assert.equal(new Set(touches.map(e=>e.round+e.names[1])).size,8);
  assert.equal(events.filter(e=>e.type==='throw').length,10);
  assert.equal(events.filter(e=>e.type==='round_end').length,2);
  assert.deepEqual(errors,[]);
  fs.mkdirSync('results/final',{recursive:true});
  fs.writeFileSync('results/final/touch.json',JSON.stringify({
    chromium:browser.version(),width,height,htmlSHA256:hash(html),seed:76076,
    gestures,record,events,errors
  },null,2)+'\n');
  console.log('描画・タッチ試験通過');
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
    args:['--enable-unsafe-swiftshader']
  });
  try{await touchRun(browser);}
  finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
