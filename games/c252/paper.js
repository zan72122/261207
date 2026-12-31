const blue=0x1063ee, red=0xf22b4b, graphite=0x333544;
const field=group(scene), rules=group(field), marks=group(field), grit=group(field), highlight=group(field);

let stepX,stepY,cellScale;
const fieldTop=2.44,fieldLeft=-3.79;
function place(c) {
  return v3(fieldLeft+(c.x+.5)*stepX,fieldTop-(c.y+.5)*stepY,.025);
}
function hit(b,pt) {
  const x=Math.floor((pt.x-fieldLeft)/stepX),y=Math.floor((fieldTop-pt.y)/stepY);
  if(x>=0 && x<b.width && y>=0 && y<b.height) return b.cells[y*b.width+x];
}
function setGrid(b) {
  stepX=7.58/b.width;
  stepY=6.30/b.height;
  cellScale=Math.min(stepX,stepY);
  clearGroup(rules);
  clearGroup(marks);
  clearGroup(grit);
  clearGroup(highlight);
  const rand=seed(77);
  function rule(ax,ay,bx,by) {
    const path=[];
    for(let j=0;j<19;j++) {
      const t=j/18;
      path.push([mix(ax,bx,t)+(rand()-.5)*.031,mix(ay,by,t)+(rand()-.5)*.029,.002]);
    }
    stroke(rules,0x3e506e,path,.017,46,5).castShadow=false;
    const rough = path.map(([x,y,z])=>[x+(rand()-.45)*.061,y+(rand()-.47)*.059,z]);
    stroke(rules,0x708199,rough,.006,40,4).castShadow=false;
  }
  for(let i=0;i<=b.width;i++) {
    const x=fieldLeft+i*stepX;
    rule(x,fieldTop+.04+rand()*.065,x,fieldTop-6.35-rand()*.073);
  }
  for(let i=0;i<=b.height;i++) {
    const y=fieldTop-i*stepY;
    rule(fieldLeft-.03-rand()*.07,y,-fieldLeft+.05+rand()*.06,y);
  }
  batch(rules);
  for(const c of b.cells) {
    c.art=group(marks);
    c.art.position.copy(place(c));
    c.art.scale.setScalar(cellScale);
    c.pile=group(grit);
    c.pile.position.copy(place(c));
    c.pile.scale.setScalar(cellScale);
  }
  refresh(b);
}
function pathFor(type,n=40) {
  if (type==='O') return [Array.from({length:n+1},(_,i)=>{
    const a=i/n*6.51+.92, r=.301+.008*Math.sin(a*3);
    return [r*Math.cos(a),r*1.055*Math.sin(a),.015];
  })];
  if(type==='?') return [[[-.32,.21,.01],[-.11,.09,.02],[.018,-.09,.02],[.25,-.19,.02]],
    [[-.13,-.26,.015],[.17,.12,.02],[.23,.09,.02],[.06,-.21,.02]]];
  return [-1,1].map(k=>Array.from({length:10},(_,i)=>{
    const t=i/9-.5;
    return [t*.53,k*t*.54+Math.cos(i*.52)*.014,.014];
  }));
}
function drawInk(g,type,rand) {
  const faded=type==='?', color=type==='O'?blue:faded?0xff7986:red;
  const high=type==='O'?0x4394ff:0xff5860;
  for(const pts of pathFor(type)) {
    const line=pts.map(([x,y,z])=>[x+(rand()-.5)*.018,y+(rand()-.5)*.019,z]);
    const radius=type==='O'?.041:faded?.027:.047;
    stroke(g,color,line,radius,line.length*2,8);
    for(const k of [0,line.length-1]) ball(g,color,...line[k],radius);
    for (let k=-1;k<=1;k++) {
      const side=line.map(([x,y,z])=>[x+(rand()-.5)*.024+.041*k,y+(rand()-.5)*.026-.018*k,z+.016]);
      stroke(g,k===0?high:color,side,k===0?.006:.009,line.length*2,4);
    }
  }
}
function blacken(g,rand,small) {
  const pts=[];
  for(let i=0;i<(small?4:22);i++) {
    const x=(i-(small?1.5:10))*.034,y=(i%2-.5)*(small?.29:.67);
    pts.push([x+y*.33+(rand()-.5)*.09,y+(rand()-.5)*.152,.058+rand()*.019]);
  }
  stroke(g,graphite,pts,.027,pts.length*3);
  stroke(g,0x5d5d63,pts.map(([x,y,z])=>[x+.014,y,z+.022]),.008,pts.length*3,4);
  if(!small) {
    ball(g,graphite,0,0,.033,.339,.292,.028);
    stroke(g,graphite,pts.map(([x,y,z])=>[y*.9,x,z]),.019,pts.length*3);
  }
}
function rip(g,rand) {
  const edge=[];
  for(let i=0;i<21;i++){
    const a=TAU*i/21,r=.24+rand()*.095;
    edge.push([Math.cos(a)*r,Math.sin(a)*r,.04]);
  }
  const s=new T.Shape(edge.map(([x,y])=>new T.Vector2(x,y)));
  mesh(g,new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:.049}),0x352537);
  for(let i=0;i<edge.length;i++) {
    const [x,y]=edge[i];
    const piece=box(g,i%2?0xe8c996:0xffefce,x,y,.046,.105,.14+rand()*.08,.049,.018);
    piece.rotation.z=Math.atan2(y,x)-PI/2;
    piece.rotateX(rand()*.85);
  }
}
function crumbs(g,n,rand) {
  for(let i=0;i<n*8;i++) {
    const a=rand()*TAU;
    const radius=rand()*.38;
    const x=Math.cos(a)*radius+.046,y=Math.sin(a)*radius-.066;
    const z=.055+.035*Math.floor(i/7)+rand()*.037;
    const curl=stroke(g,[0xbdbbc2,0x736f78,0xe2dfdf,0xaaa6b3,0xd0ccd0][i%5],
      [[-.077,0,0],[-.014,.029,.017],[.05,.024,0],[.082,-.015,.004]],.026+rand()*.018,6,5);
    curl.position.set(x,y,z);
    curl.rotation.set(rand()*.4,rand()*.37,rand()*TAU);
    curl.scale.x=.47+rand()*.81;
    curl.scale.y=.65;
  }
  batch(g);
  shade(g,0,-.077,.008,.85,.81,.19);
}
function refresh(b) {
  for(const c of b.cells) {
    const style=c.mark+(c.nick?'n':'');
    if(style!==c.style) {
      c.style=style;
      const g=c.art,rand=seed(259+c.i*7711);
      clearGroup(g);
      g.rotation.z=(rand()-.5)*.29;
      if(c.mark==='O' || c.mark==='X' || c.mark==='?') drawInk(g,c.mark,rand);
      if(c.mark==='*' || c.nick) blacken(g,rand,c.nick);
      if(c.mark==='#') rip(g,rand);
      batch(g);
    }
    if(c.dust && c.count!==c.dust) {
      clearGroup(c.pile);
      crumbs(c.pile,c.dust,seed(c.i*3327+27));
      c.count=c.dust;
    }
  }
  if(Duel.finished(b)) {
    clearGroup(highlight);
    const line=b.best[b.phase==='WIN'?'O':'X'];
    if(line.length===Duel.goal) {
      for(const c of line) {
        const tile=box(highlight,0xffdf58,0,0,.004,stepX*.92,stepY*.92,.015,.19,.005);
        tile.position.copy(place(c));
        tile.position.z=.006;
      }
      const a=place(line[0]), d=place(line[3]),v=d.clone().sub(a).normalize();
      a.addScaledVector(v,-.45);d.addScaledVector(v,.45);
      stroke(highlight,b.phase==='WIN'?blue:red,[[a.x,a.y,.127],[d.x,d.y,.127]],.042);
    }
  }
}
