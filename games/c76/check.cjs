// Run both browser suites, then match their evidence against the predeclared table.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
process.chdir(__dirname);
if(!process.argv.includes('--audit')){
  for(const suite of ['verify.cjs','touch.cjs'])
    execFileSync(process.execPath,[suite],{stdio:'inherit'});
}
const read=path=>fs.readFileSync(path,'utf8');
const hash=path=>createHash('sha256').update(fs.readFileSync(path)).digest('hex');
const rows=text=>text.split('\n').filter(l=>l.startsWith('|')).map(l=>l.split('|').slice(1,-1));
const declared=rows(read('outcome_table.md')).slice(2);
const expected=declared.map(row=>[row[0],row[2]]);
for(const name of new Set(expected.map(row=>row[0]))){
  const list=expected.filter(r=>r[0]===name).map(r=>r[1]);
  assert.equal(new Set(list).size,list.length);
}
const html=hash('index.html');
const ledger=[];
for(const build of ['prototype','final']){
  const report=read('results/'+build+'/report.md');
  const actual=rows(report).filter(r=>r[6]==='効いている');
  assert.deepEqual(actual.map(row=>[row[0],row[3]]),expected);
  assert.ok(report.includes('全項目通過'));
  if(build==='final')assert.ok(report.includes(html));
  const runs=JSON.parse(read('results/'+build+'/runs.json'));
  const count=prefix=>runs.filter(r=>r.label.startsWith(prefix+' ')).length;
  assert.equal(count('G2'),declared.length);
  assert.equal(count('G6'),declared.length);
  assert.equal(count('P1 time'),10);
  assert.equal(count('P1 grid'),9);
  assert.equal(count('P3'),10);
  assert.equal(count('P5'),60);
  if(build==='final')assert.ok(runs.filter(r=>r.label.startsWith('P5 ')).every(r=>r.state.round===1));
  for(const {state,events} of runs){
    assert.equal(state.gold,Math.floor(state.flowers/3));
    assert.equal(state.objects.filter(o=>o.name.startsWith('flower')).length,state.flowers);
    assert.equal(state.objects.filter(o=>o.name.startsWith('gold')).length,state.gold);
    assert.ok(events.every((e,i)=>e.names.length>0 && (i===0||events[i-1].time<=e.time)));
  }
  ledger.push({build,runs:runs.length,matchingClasses:actual.length});
}
const touch=JSON.parse(read('results/final/touch.json'));
assert.equal(touch.htmlSHA256,html);
assert.deepEqual(touch.errors,[]);
const screen=id=>touch.record.find(r=>r.label===id).state;
const rounds=['08-replay','mixed-end'].map((id,i)=>{
  const {results,flowers,gold}=screen(id);
  assert.equal(results.length,5);
  const events=touch.events.filter(e=>e.round===i+1);
  const born=events.filter(e=>e.type==='hatch');
  assert.deepEqual(born.map(e=>e.names[0]),Array.from({length:gold},(_,k)=>'flower'+(k+1)*3));
  const order=events.filter(e=>e.type==='bloom').map(e=>e.names[0]);
  assert.deepEqual(order,Array.from({length:flowers},(_,k)=>'flower'+(k+1)));
  results.forEach((r,k)=>{
    assert.equal(r.fan.name,'fan'+(k+1));
    const catching=['nest','rim'].includes(r.kind);
    const bounce=events.filter(e=>e.type==='interact:pink:fan'&&e.names[1]===r.fan.name);
    assert.equal(bounce.length,catching?1:0);
    if(catching)assert.equal(r.pink.owner,r.fan.name);
  });
  return {round:i+1,results:results.map(r=>r.kind),flowers,gold};
});
assert.deepEqual(rounds[1].results,['nest','rim','apart','wide','nest']);
assert.deepEqual(rounds.map(r=>r.flowers),[25,15]);
const y=label=>screen(label).objects.find(o=>o.name==='pink').y;
assert.ok(y('03b-bounce')>y('04-catch')+.01);
const shots=touch.record.filter(r=>r.shot).map(r=>({file:r.shot,sha256:hash(r.shot)}));
const audit={html,ledger,rounds,shots};
fs.writeFileSync('results/final/audit.json',JSON.stringify(audit,null,2)+'\n');
console.log('入力表、2版の反復試験、描画ありの2周、開花順、同じ扇での1回の反発を照合しました。');
