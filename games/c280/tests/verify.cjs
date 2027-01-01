// Offline deterministic checks. Run with node tests/verify.cjs.
'use strict';
const assert=require('node:assert/strict');
const P=require('../field.js');
const tick=g=>P.step(g,1/90);
function run(g,n){for(let i=0;i<n;i++)tick(g)}
const press=g=>P.press(g,597,610,g.t*1000,834);
const drag=(g,x,y)=>P.drag(g,x,y,g.t*1000+10);
const release=(g,x,y)=>P.release(g,x,y,g.t*1000+5,597,610);
const nearly=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,`${x} vs ${y}`);
function branch(x,id){
  const g=P.start(),first=g.rows[0];
  press(g);drag(g,x,326);
  let before,dist;
  for(let i=0;i<90;i++){
    if(!first.pass){before=g.x;dist=first.s-g.s}
    tick(g);
  }
  const k=first.pass.k;
  console.log({input:[x,326],x:before,d:dist,dx:before-k.x,open:k.open,
    decision:first.pass.id,state:g.state,score:g.score});
  assert.equal(g.state,id);
  assert.equal(g.score,g.team.length);
  assert.equal(g.prints.length,g.score);
  assert.equal(g.charge,g.score);
  if(id==='TUMBLE'){
    assert.equal(g.score,0);assert.equal(g.rows[0],first);
    assert.equal(g.finger,null);assert.equal(k.caught,true);
    assert.equal(g.speed,0);assert.equal(g.chain,0);
    press(g);assert.equal(g.finger,null);
    run(g,100);
    assert.equal(g.state,'READY');assert.equal(g.score,0);
    assert.equal(g.rows[0],first);assert.equal(k.caught,false);
    nearly(first.s-g.s,3.15);
  }else{
    assert.equal(g.score,3);
    assert.ok(g.team.includes(k));assert.ok(!g.rows.includes(first));
    assert.ok(g.s>first.s+.34);
    assert.equal(g.team.filter(p=>p.lead&&p.via==='NUTMEG').length,id==='NUTMEG'?1:0);
  }
  return g;
}
branch(470,'GAP');branch(597,'TUMBLE');branch(914,'NUTMEG');
{
  const g=P.start();
  press(g);drag(g,524,375);run(g,40);
  const center=g.rows[0].kids[1];
  assert.equal(center.step,-1);nearly(center.shift,-.64);
  drag(g,707,326);run(g,55);release(g,707,326);
  assert.equal(g.last,'CUT');assert.equal(center.via,'CUT');assert.ok(center.lead);
  console.log('CUT',g.s,g.x,center.shift,g.score);
  // Deliberately lose the ball in the next row without losing the parade.
  const r=g.rows[0],x=597+(r.kids[1].x-g.x)*834/10.1;
  press(g);drag(g,x,310);run(g,100);
  assert.equal(g.state,'TUMBLE');assert.equal(g.team.length,3);
  assert.equal(g.charge,3);assert.equal(g.prints.length,3);
  run(g,130);assert.equal(g.state,'READY');assert.equal(g.team[0],center);
  assert.equal(g.prints.length,3);assert.equal(g.charge,3);
}
{
  const g=P.start();press(g);release(g,597,593);run(g,90);
  nearly(g.s,1.08);
  // This aim is just outside the trap. The centre is corrected to the nearest safe edge.
  const h=P.start();press(h);drag(h,691,326);run(h,75);
  assert.equal(h.rows[0].pass.id,'GAP');
  assert.ok(h.rows[0].pass.x>1.13);
}
function dribble(g){
  const r=g.rows[0],destinations=[],k=r.kids;
  for(let i=0;i<k.length;i++){
    if(k[i].open)destinations.push(k[i].x);
    if(i){
      const free=k[i].home-k[i-1].home-(k[i].open?.84:.54)-(k[i-1].open?.84:.54);
      nearly(free,P.gap(g.score)*P.diameter);
      destinations.push((k[i-1].x+k[i].x)/2);
    }
  }
  const cost=x=>Math.abs(x-g.x)+Math.abs(x)*.43;
  const target=destinations.sort((a,b)=>cost(a)-cost(b))[0];
  const x=597+(target-g.x)*834/10.1;
  assert.ok(x>0&&x<1194);
  press(g);drag(g,x,360);
  let limit=200;
  while(g.rows[0]===r&&limit-->0)tick(g);
  assert.ok(limit>0,`stuck at ${g.score}`);
  release(g,x,360);
  assert.equal(g.team.length,g.score);assert.equal(g.prints.length,g.score);
  assert.ok(r.kids.every(p=>g.team.includes(p)));
}
function to(n){
  const g=P.start();
  while(g.score<n)dribble(g);
  assert.equal(g.score,n);
  return g;
}
function shoot(g,expected,x=597){
  assert.equal(g.charge,P.full);
  const rows=g.rows.slice(0,expected),next=g.rows[expected];
  P.press(g,x,610,g.t*1000,834);
  P.release(g,x,610,g.t*1000+95,597,610);
  assert.equal(g.state,'SHOT');assert.equal(g.charge,0);assert.equal(g.shot,expected);
  let limit=300;
  while(g.shot&&limit-->0)tick(g);
  assert.ok(limit>0);
  assert.equal(g.rows[0],next);
  for(const r of rows)assert.ok(r.kids.every(k=>k.via==='BLAST'&&g.team.includes(k)));
  return rows;
}
for(const [n,expected] of [[10,1],[20,2],[40,3],[80,4]]){
  const g=to(n),prev=to(n===10?8:n===20?17:n===40?36:75);
  assert.equal(P.power(g.score),expected);
  assert.equal(P.power(prev.score),Math.max(1,expected-1));
  const rows=shoot(g,expected);
  console.log('SHOT',n,'->',g.score,rows.length,'rows',rows.map(r=>r.kids.length));
}
{
  const a=to(10),b=to(10);
  shoot(a,1,440);shoot(b,1,750);
  assert.ok(a.x<0&&b.x>0);
}
assert.equal(P.gap(0),3);assert.equal(P.gap(50),2);assert.equal(P.gap(100),1);
for(const [n,stage] of [[8,0],[10,1],[95,1],[100,2]])assert.equal(to(n).stage,stage);
for(const shots of [false,true]){
  const g=to(80);
  while(g.score<1000){
    if(shots)shoot(g,4);
    else dribble(g);
  }
  assert.equal(g.rows.length,0);
  assert.equal(new Set(g.team.map(k=>k.id)).size,1000);
  assert.equal(g.prints.length,1000);assert.equal(g.score,1000);
  assert.equal(g.state,'PARADE');assert.equal(g.stage,2);assert.equal(g.misses,0);
  console.log(shots?'With shots from 80':'Dribble only',g.state,g.score,g.chain,g.t.toFixed(3));
  press(g);release(g,597,610);assert.ok(g.near);
  press(g);release(g,797,610);assert.ok(g.orbit>0);
}
// Deterministic mixed inputs, including taps during shots and directions changing mid-drag.
{
  let seed=38044,gestures=0;
  const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
  const events={};
  for(let i=0;i<15;i++){
    const g=P.start();
    for(let n=0;n<1350&&g.state!=='PARADE';n++){
      let x=450+pick()*300,y=500+pick()*235;
      P.press(g,x,y,g.t*1000,834);
      if(pick()>.24){
        const segments=1+Math.floor(pick()*4);
        for(let j=0;j<segments;j++){
          x=pick()*1194;y=pick()*834;
          P.drag(g,x,y,g.t*1000);
          for(let k=0;k<18*pick();k++)tick(g);
        }
      }
      P.release(g,x,y,g.t*1000+20,597,610);
      run(g,125);
      for(const event of g.fx)events[event.type]=(events[event.type]||0)+1;
      g.fx.length=0;
      assert.equal(g.score,g.prints.length);
      assert.equal(g.score,g.team.length);
      assert.ok(Number.isFinite(g.s+g.x)&&g.charge>=0&&g.charge<=P.full);
      assert.ok(g.rows.length>0||g.state==='PARADE');
      gestures++;
    }
    assert.equal(g.score,1000);
  }
  assert.equal(events.win,15);
  console.log('Mixed gestures',gestures,events);
}
console.log('All checks passed.');
