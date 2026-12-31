let board, mine, rival, rubber, blueGauge, redGauge;
let tool='pen', held=null, paused=false, time=0, idle=0, lastSfx=0, lastFrame;
let turn=0, pitch=0, swing=0, lean=0, lift=0, pageTurn=0;
let aiStumble=0, dab=null;
const smooth=p=>p*p*(3-2*p);
const home=()=>({x:0,y:0,amount:0});
let playerPose=home(), rivalPose=home();

function changeTool(value) {
  if(held || paused || Duel.finished(board)) return;
  tool=value;
  $('pen').setAttribute('aria-pressed',value==='pen');
  $('rubber').setAttribute('aria-pressed',value==='eraser');
  mine.root.visible=mine.shadow.visible=value==='pen';
  rubber.root.visible=rubber.shadow.visible=value==='eraser';
  playerPose=home();
  dab=null;
  idle=0;
}
function newPage(level,first=false) {
  held=null; aiStumble=idle=0;
  time=turn=pitch=swing=lean=lift=0;
  lastSfx=-1;
  paused=false;
  board=Duel.start(level);
  playerPose=home();rivalPose=home();
  changeTool('pen');
  bits.clear();
  clearGroup(ghost);
  clearGroup(nib);
  setGrid(board);
  selectBoard(board);
  result(board,false);
  pageTurn=first?0:1;
  blueGauge(board.best.O.length);
  redGauge(board.best.X.length);
}
function notify(id,c) {
  const p=place(c);
  if(['CIRCLE','BLOT','PIERCE','SLIP','CLEAR'].includes(id)) burst(p,id);
  if(id==='SLIP') aiStumble=1.04;
  sfx(id);
  refresh(board);
  blueGauge(board.best.O.length);
  redGauge(board.best.X.length);
  if(Duel.finished(board)) {
    if(board.phase==='WIN') {
      earned.add(board.level);
      selectBoard(board);
      burst(p,'WIN');
    }
    held=null;
    clearGroup(ghost);
    clearGroup(nib);
    result(board,false);
    sfx(board.phase);
  }
}
function pause(value) {
  if(Duel.finished(board)) return;
  held=null;
  clearGroup(ghost);
  paused=value;
  result(board,value);
}
function controls() {
  for (const [id,fn] of Object.entries({
    sound:()=>{soundOn=!soundOn;$('sound').setAttribute('aria-pressed',soundOn)},
    pause:()=>pause(true),resume:()=>pause(false),
    next:()=>newPage((board.level+1)%Duel.boards.length),again:()=>newPage(board.level)
  })) {
    $(id).addEventListener('click',()=>{fn();unlock();sfx('BUTTON')});
  }
  for(const [id,value] of [['pen','pen'],['rubber','eraser']]) {
    const button=$(id);
    button.addEventListener('pointerdown',e=>{
      if(held || paused || Duel.finished(board) || !e.isPrimary || e.button!==0) return;
      e.preventDefault();
      unlock();changeTool(value);sfx('BUTTON');
      button.setPointerCapture(e.pointerId);
      held={id:e.pointerId,tool,fromTray:true,i:-1,steps:-1,x:e.clientX,y:e.clientY,travel:0};
    });
    button.addEventListener('pointermove',move);
    button.addEventListener('pointerup',release);
    button.addEventListener('lostpointercapture',cancel);
    button.addEventListener('pointercancel',cancel);
    button.addEventListener('click',e=>{ if(e.detail===0) changeTool(value) });
  }
  canvas.addEventListener('pointerdown',press);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && board.phase==='LIVE') pause(true);
    lastFrame=undefined;
  });
}
function press(e) {
  if(paused || held || e.button!==0 || !e.isPrimary) return;
  unlock();
  const x=e.clientX,y=e.clientY;
  const tabPoint=unproject(x,y,.11);
  for(const [i,{g}] of tabs.entries()) {
    const dx=tabPoint.x-g.position.x,dy=tabPoint.y-g.position.y;
    if(Math.abs(dx)<.546 && dy<.314 && dy>-.45) {
      newPage(i);sfx('BUTTON');return;
    }
  }
  canvas.setPointerCapture(e.pointerId);
  const q=unproject(x,y);
  const c=hit(board,q);
  idle=0;
  if(!c || Duel.finished(board)) {
    held={id:e.pointerId,view:true,x,y,startTurn:turn,startPitch:pitch};
    return;
  }
  dab=null;
  held={id:e.pointerId,tool};
  focusCell(c,q,x,y);
}
function focusCell(c,q,x,y) {
  const p=place(c);
  const unit=Math.abs(screen(p.clone().add(v3(cellScale/2))).x-screen(p.clone().sub(v3(cellScale/2))).x);
  Object.assign(held,{i:c.i,x,y,q,unit,travel:0,steps:-1});
  preview(c);
}
function move(e) {
  if(!held || held.id!==e.pointerId) return;
  const h=held,x=e.clientX,y=e.clientY;
  if(h.view) {
    turn=clamp(h.startTurn+(x-h.x)*1.1/innerWidth,-.218,.218);
    pitch=clamp(h.startPitch+(y-h.y)*.64/innerHeight,-.153,.207);
    return;
  }
  const q=unproject(x,y);
  if(h.fromTray) {
    const hover=hit(board,q);
    if(!hover) {h.i=-1;clearGroup(ghost);return}
    if(h.i!==hover.i) {focusCell(hover,q,x,y);return}
  }
  const c=board.cells[h.i];
  // Sum only the length in the original cell. Swiping onto other squares
  // never edits the neighbours or adds extra pressure there.
  if(hit(board,q)===c) {
    if(h.inside!==false) h.travel+=Math.hypot(x-h.x,y-h.y);
    h.q=q;
    h.inside=true;
    if(h.travel>.1*h.unit && time-lastSfx>.09) {
      lastSfx=time;
      sfx(h.tool==='eraser'?'CLEAR':'SCRUB');
    }
    preview(c);
  } else h.inside=false;
  h.x=x;h.y=y;
}
function release(e) {
  if(!held || e.pointerId!==held.id) return;
  move(e);
  const h=held;
  held=null;
  idle=0;
  clearGroup(ghost);
  if(h.view || h.i===-1 || Duel.finished(board)) return;
  const id=Duel.act(board,h.i,h.tool,h.travel/h.unit);
  const c=board.cells[h.i];
  if(playerPose.amount<.4 && ['CIRCLE','NICK','CLEAR','BLOT','PIERCE'].includes(id)) {
    dab={at:time,p:place(c),id};
  }
  notify(id,c);
}
function cancel(e) {
  if(held && held.id===e.pointerId) {
    held=null;
    clearGroup(ghost);
  }
}
function preview(c) {
  const h=held;
  const distance=h.travel/h.unit;
  const kind=Duel.classify(c,h.tool,distance);
  const steps=Math.floor(clamp(distance,0,1.45)*16);
  if(h.steps===steps && h.kind===kind) return;
  h.steps=steps;h.kind=kind;
  clearGroup(ghost);
  ghost.position.copy(place(c));ghost.position.z=.12;
  ghost.scale.setScalar(cellScale);
  if(kind==='CIRCLE') {
    const path=pathFor('O')[0];
    stroke(ghost,blue,path.slice(0,Math.min(41,4+steps*3)),.034);
  } else if(kind==='NICK' || kind==='BLOT') {
    blacken(ghost,seed(c.i+2),kind==='NICK');
  } else if(kind==='PIERCE') {
    rip(ghost,seed(c.i+12));
  } else if(kind==='CLEAR') {
    box(ghost,0xfffdf1,0,0,0,.66,Math.min(.8,.21+steps*.067),.025,.09);
  }
}
// The rival's tip traverses the two actual pencil strokes. The outline
// is tentative until the cell, coverage and completion checks in advance.
function aiPose(dt) {
  const b=board, progress=b.strokes;
  const amount=b.aim && b.phase==='LIVE'?smooth(clamp((progress-.49)/.266)):0;
  if(amount>0) {
    const p=place(b.aim);
    const f=clamp((progress-.756)/.244);
    const paths=pathFor(Duel.obscured(b.aim)?'?':'X');
    const k=f<.5?0:1;
    const val=(f*2-k)*(paths[k].length-1);
    const a=Math.floor(val),u=paths[k][a],v=paths[k][a+1]||u;
    rivalPose.x=p.x+mix(u[0],v[0],val-a)*cellScale;
    rivalPose.y=p.y+mix(u[1],v[1],val-a)*cellScale;
    rivalPose.amount=amount;
    if(f>0) {
      clearGroup(nib);
      nib.position.copy(p);
      nib.scale.setScalar(cellScale);
      if(k) stroke(nib,red,paths[0],.039);
      const pts=paths[k].slice(0,a+1);
      if(val>a+.001) pts.push([mix(u[0],v[0],val-a),mix(u[1],v[1],val-a),.017]);
      if(pts.length>=2) stroke(nib,red,pts,.039);
    }
  } else {
    if(nib.children.length) clearGroup(nib);
    rivalPose.amount=Math.max(0,rivalPose.amount-dt*4.7);
  }
}
function tick(dt) {
  if(paused) return;
  time+=dt;
  if(!held) idle+=dt;
  pageTurn=Math.max(0,pageTurn-dt*1.7);
  aiStumble=Math.max(0,aiStumble-dt);
  const event=Duel.advance(board,dt);
  if(event) notify(event.id,board.cells[event.i]);
  const writing=held && !held.view && held.i>=0;
  if(writing) {
    playerPose.x=held.q.x;
    playerPose.y=held.q.y;
    playerPose.amount=clamp(playerPose.amount+dt*6.4);
  } else if(dab && time-dab.at<.34) {
    const u=(time-dab.at)/.34;
    playerPose.amount=smooth(clamp(Math.min(u*3.2,(1-u)*2.6)));
    const a=TAU*clamp((u-.27)*2.4);
    playerPose.x=dab.p.x+.29*Math.cos(a);
    playerPose.y=dab.p.y+(dab.id==='CIRCLE'?.29*Math.sin(a):0);
  } else playerPose.amount=Math.max(0,playerPose.amount-dt*5.3);
  aiPose(dt);
  const win=board.phase==='WIN',lost=board.phase==='LOSS';
  const support=tool==='pen'?mine:rubber;
  pose(support,time,playerPose,win,lost,false);
  pose(rival,time,rivalPose,lost,win,aiStumble>0);
  const k=1-Math.exp(-dt*6);
  swing=mix(swing,turn+(playerPose.amount-rivalPose.amount)*.059,k);
  lean=mix(lean,pitch,k);
  lift=mix(lift,writing?.292:0,k);
  orbit(time,swing+pageTurn*.115,lean,lift-pageTurn*.66);
  fly(dt);
  cursorGlow.visible=!!writing;
  if(writing) {
    cursorGlow.position.copy(place(board.cells[held.i]));
    cursorGlow.position.z=.006;
    cursorGlow.scale.set(stepX*.924,stepY*.918,1);
  }
  placeHints(board,time,idle,tool,writing);
}
function frame(now) {
  const elapsed=lastFrame===undefined?0:(now-lastFrame)/1000;
  const dt=clamp(elapsed,0,.15);
  tuneResolution(elapsed);
  lastFrame=now;
  tick(dt);
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
document.fonts.load('64px Mochiy').catch(()=>{}).then(()=>{
  makeDesk();
  markers();
  blueGauge=gauge(-1);redGauge=gauge(1);
  mine=pencil();rubber=pencil(false,true);rival=pencil(true);
  newPage(0,true);
  controls();
  $('ui').classList.add('loaded');
  window.ready=true;
  frame(performance.now());
});
