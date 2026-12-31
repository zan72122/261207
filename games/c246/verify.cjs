// Run with Node.js. No DOM, test flags or replacement simulation.
const assert = require('node:assert/strict');
const {Game,aimed,Z,GOAL}=require('./physics.js');
const dt=1/120;
function untilRest(g) {
  for(let i=0;i<720;i++) {
    g.tick(dt);
    if(g.playable||g.phase==='COMPLETE') return;
  }
  assert.fail('Unresolved shot: '+g.phase);
}
function launch(g,u,v) {
  assert(g.begin());g.draw(u,v);g.release(u,v);untilRest(g);
}
const cases=[[16,30,'SHORT'],[62,103,'SORTED'],[-62,103,'REJECTED'],[0,162,'BANK']];
for(const [dx,dy,result] of cases) {
  const events=[];
  const g=new Game((type,b)=>events.push([type,b.id,b.mode]));
  launch(g,-dx/(834*.135),dy/(834*.135));
  assert.equal(g.result,result);
  const settled=[g.phase,g.active.id,g.active.mode,g.score];
  for(let t=0;t<60*120;t++) g.tick(dt);
  assert.deepEqual([g.phase,g.active.id,g.active.mode,g.score],settled);
  if(result==='SORTED') {
    assert.deepEqual(events.map(([type])=>type),['pluck','launch','catch','spring','kick','floor','load']);
    assert.equal(g.bins[0].balls[0].mode,'stack');
    assert.equal(g.chain.contact,true);
    assert.equal(g.active.id,1);
  } else {
    assert.equal(g.score,0);assert.equal(g.active.id,0);
    assert.equal(g.active.mode,result==='REJECTED'?'held':'loose');
    assert.equal(g.balls[1].mode,'rack');
    if(result==='BANK') assert(g.walls>0);
    g.recall();untilRest(g);
    assert.equal(g.phase,'READY');assert.equal(g.score,0);
  }
  console.log(dx,dy,result,settled.join(' '));
}
const g=new Game();
let transfers=0;
for(let i=0;i<24;i++) {
  const stage=i<6?0:i<15?1:2;
  assert.equal(g.stage,stage);
  const x=g.active.x;
  for(let t=0;t<13+i*5;t++) g.tick(dt);
  assert.equal(g.active.x!==x,stage===2);
  const bin=g.bins[g.active.color];
  launch(g,...aimed(bin.x-g.homeX,GOAL-Z));
  assert.equal(g.score,i+1);
  assert.equal(g.balls[i].mode,'stack');
  if(![5,14,23].includes(i)) {
    assert.equal(g.chain.receiver,i+1);
    assert(g.chain.contact&&g.chain.speed>0);transfers++;
  }
}
assert.equal(g.phase,'COMPLETE');
assert.equal(transfers,21);
assert.deepEqual(g.bins.map(b=>b.balls.length),[9,9,6]);
assert.equal(new Set(g.bins.flatMap(b=>b.balls)).size,24);
console.log('24 sorted, 21 contacts, 9/9/6');
g.reset();
assert.equal(g.score,0);
assert.equal(g.stage,0);
assert.equal(g.balls.filter(b=>b.mode==='rack').length,5);

const totals={};
for(let x=-192;x<=192;x+=4) for(let y=0;y<=192;y+=4) {
  if(Math.hypot(x,y)<12) continue;
  g.reset();launch(g,-x/(834*.135),y/(834*.135));
  assert(['SHORT','REJECTED','SORTED','BANK'].includes(g.result));
  totals[g.result]=(totals[g.result]||0)+1;
}
console.log('Input sweep',totals);
