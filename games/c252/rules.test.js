// node --test rules.test.js
const {test} = require('node:test');
const assert = require('node:assert/strict');
const D = require('./rules');
const pen = (b,i,d=0)=>D.act(b,i,'pen',d);
const erase = (b,i)=>D.act(b,i,'eraser',0);

test('Each board waits for interaction, then the rival writes independently',()=>{
  for (let i=0;i<3;i++) {
    const b=D.start(i);
    assert.equal(b.cells.length,[30,35,42][i]);
    assert.equal(D.advance(b,10000),undefined);
    assert.equal(b.phase,'READY');
    pen(b,0);
    D.advance(b,b.beat-.02);
    assert.equal(b.rival,undefined);
    D.advance(b,.03);
    assert.equal(b.rival.id,'CROSS');
    assert.equal(b.moves,1);
  }
});
test('Thresholds, permanence and tool consequences on the first X',()=>{
  for (const [distance,outcome,mark] of [
    [0,'NICK','X'],[.2999,'NICK','X'],[.3,'BLOT','*'],[1.4499,'BLOT','*'],
    [1.45,'PIERCE','#'],[1.82959,'PIERCE','#']
  ]) {
    const b=D.start(0);
    assert.equal(pen(b,2,distance),outcome);
    for(let i=0;i<3600;i++) D.advance(b,1/60);
    assert.equal(b.cells[2].mark,mark);
    const again=D.start(0);
    pen(again,2,distance);
    assert.equal(erase(again,2),mark==='#'?'HOLE':'CLEAR');
    assert.equal(again.cells[2].mark,mark==='#'?'#':'.');
  }
});
test('The rival cannot overwrite a circle that arrives before the tip',()=>{
  const b=D.start(0);
  erase(b,2);
  D.advance(b,3.1);
  assert.equal(b.aim.i,2);
  pen(b,2);
  assert.notEqual(b.aim.i,2);
  D.advance(b,3.3);
  assert.equal(b.cells[2].mark,'O');
  assert.equal(b.misses,0);
});
test('Dust at contact changes the very same target into a mistake',()=>{
  for (const hinder of [false,true]) {
    const b=D.start(2);
    assert.equal(b.cells[24].dust,1);
    if(hinder) erase(b,17);
    else pen(b,0);
    assert.deepEqual(D.advance(b,1.7),{i:26,id:'CROSS',dust:1});
    assert.equal(b.aim.i,24);
    if(hinder) erase(b,26);
    const result=D.advance(b,1.7);
    assert.equal(result.i,24);
    assert.equal(result.dust,hinder?2:1);
    assert.equal(result.id,hinder?'SLIP':'CROSS');
    assert.equal(b.phase,hinder?'LIVE':'LOSS');
    if(hinder) {
      assert.equal(pen(b,26),'CIRCLE');
      assert.equal(b.phase,'WIN');
      assert.deepEqual(b.best.O.map(c=>c.i),[20,26,32,38]);
    }
  }
});
test('Last-square WIN, LOSS and DRAW are mutually exclusive and remain final',()=>{
  for (const [i,d,id] of [[16,0,'WIN'],[2,0,'LOSS'],[2,.366,'DRAW']]) {
    const b=D.start(0);
    for(const op of [11,17,21,'X','X','X',8,3,29,13,1,6,26,5,12,'X','X',24,'X']) {
      if(op==='X') D.advance(b,3.21);
      else pen(b,op);
    }
    assert.equal(b.cells.map(c=>c.mark).join(''),'XOXOOOOOOXXOOOOX.OXXXOOXOOOXXO');
    pen(b,i,d);
    D.advance(b,3.21);
    assert.equal(b.phase,id);
    const final=b.version;
    erase(b,2);
    pen(b,16);
    D.advance(b,60);
    assert.equal(b.phase,id);
    assert.equal(b.version,final);
  }
});
