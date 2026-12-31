// The printing on the notebook is a texture. The binding, tools, board
// strokes, marks, torn edges and crumbs have their own geometry.
function grain(c,w,h,rand,strength) {
  const img=c.getImageData(0,0,w,h);
  for(let i=0;i<img.data.length;i+=4) {
    const f=(rand()+rand()-1)*strength;
    for(let j=0;j<3;j++) img.data[i+j]+=f;
  }
  c.putImageData(img,0,0);
}
function timber(c,w,h) {
  const rand=seed(29);
  const shades=['#e5a668','#eeb976','#efb278','#f1b675','#e9ab68','#f4be81','#e8a962','#eab175'];
  for (let i=0;i<8;i++) {
    const y=h*i/8;
    c.fillStyle=shades[i];
    c.fillRect(0,y,w,h/8);
    for(let j=0;j<300;j++) {
      const x=rand()*w-230, yy=y+rand()*h/8, a=rand()*9;
      c.beginPath(); c.moveTo(x,yy);
      c.bezierCurveTo(x+120,yy+a,x+230,yy-a,x+290+rand()*530,yy+rand()*4);
      c.strokeStyle=rand()<.55?'#98441416':'#fff9bf33';
      c.lineWidth=.4+rand()**4*4;
      c.stroke();
    }
    c.fillStyle='#a04c2577';c.fillRect(0,y,w,2.4);
    c.fillStyle='#ffdf9c';c.fillRect(0,y+3,w,2);
  }
  const g=c.createRadialGradient(w*.42,h*.4,200,w*.5,h*.5,w*.52);
  g.addColorStop(0,'#fff5d538');g.addColorStop(.65,'#fff9ab06');g.addColorStop(1,'#77332560');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  grain(c,w,h,rand,13);
}
const rings=14;
function printing(c,w,h) {
  const rand=seed(73);
  c.fillStyle='#fffdf2'; c.fillRect(0,0,w,h);
  c.lineCap=c.lineJoin='round';
  function line(color,width,...points) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  for(let y=195;y<h;y+=76) line('#afd1df8c',2,[0,y],[w,y]);
  for(let x of [112,122]) line('#ed969781',2,[x,0],[x,h]);
  for(let i=0;i<rings;i++) {
    const x=w*(.045 + i*.91/(rings-1));
    c.beginPath(); c.arc(x,93,26,0,TAU);
    c.strokeStyle='#e7d7b9'; c.lineWidth=8;c.stroke();
    c.fillStyle='#342343';c.fill();
  }
  // Hand-lettered sticker with individually tilted hiragana.
  const logo=[...'えんぴつとけしごむのたたかい'];
  const scales=logo.map((_,i)=>[4,9].includes(i)?.67:1);
  const unit=1570/scales.reduce((a,b)=>a+b);
  for(let layer=0;layer<6;layer++) {
    let x=1024-785;
    logo.forEach((ch,i)=>{
      const small=scales[i]<1, span=unit*scales[i];
      c.save();
      c.translate(x+span*.5,290+Math.sin(i*2.2)*8+(small?19:0));
      c.rotate(Math.sin(i*2.85+.8)*.082);
      c.font='400 '+Math.round(span*1.13)+'px Mochiy, sans-serif';
      c.textAlign='center';c.textBaseline='middle';
      const ink='#233454';
      const color=small?"#fffaf0":i<4?'#1686f9':i<9?'#ff485f':'#ffb815';
      if(layer<5) {
        c.strokeStyle=['#d0b69395','white',ink,ink,'#fffdf3'][layer];
        c.lineWidth=[48,45,26,24,4][layer];
        c.strokeText(ch,0,[14,2,9,0,0][layer]);
      } else {
        c.fillStyle=color;c.fillText(ch,0,0);
      }
      c.restore();
      x+=span;
    });
  }
  for(let sign of [-1,1]) {
    c.save();c.translate(1024+sign*875,298);c.scale(sign,1);
    for(let k=-1;k<=1;k++) line(k?'#ffa719':'#f66939',17,[0,k*36],[k?42:65,k*69]);
    c.restore();
  }
  // Small marginalia, kept outside the playable squares.
  function doodle(x,y,r,kind,color,angle) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
    c.lineWidth=.09;c.strokeStyle=color;
    c.beginPath();
    if (kind===0) {
      for(let i=0;i<=5;i++) c.lineTo(Math.sin(i*TAU*.4),-Math.cos(i*TAU*.4));
    } else if (kind===1) {
      c.moveTo(-.88,.3);c.lineTo(-.93,-.95);c.lineTo(-.35,-.52);c.lineTo(.31,-.51);c.lineTo(.86,-1);
      c.lineTo(.92,.24);c.bezierCurveTo(.90,1,-.80,1.08,-.88,.3);
      c.moveTo(-.46,-.02);c.lineTo(-.44,.18);c.moveTo(.43,-.06);c.lineTo(.45,.14);
      c.moveTo(-.14,.28);c.quadraticCurveTo(.02,.50,.18,.25);
    } else if(kind===2) {
      c.moveTo(0,.9);c.bezierCurveTo(-2.2,-.43,-.55,-1.7,0,-.56);c.bezierCurveTo(.38,-1.7,2.1,-.55,0,.9);
    } else {
      c.moveTo(1,-1); c.lineTo(.5,1);c.lineTo(-1,-.38);c.closePath();
      c.moveTo(1,-1);c.lineTo(-.5,.13);c.lineTo(-.63,.83);c.lineTo(-.08,.49);
    }
    c.stroke();c.restore();
  }
  doodle(90,650,47,0,'#ffab22',-.32);
  doodle(68,1330,40,2,'#ff919c',.23);
  doodle(1957,910,51,3,'#6c9adf',.2);
  c.setLineDash([13,13]);
  c.beginPath();c.moveTo(1917,960);
  c.bezierCurveTo(2040,1140,1870,1150,1911,1089);c.bezierCurveTo(1962,1050,2000,1260,1922,1260);
  c.strokeStyle='#6c9adf';c.lineWidth=4;c.stroke();
  c.setLineDash([]);
  doodle(1954,1680,49,1,'#8779b0',.2);
  doodle(319,1954,35,0,'#f7b63a',.2);
  doodle(1770,1957,29,2,'#ff879b',-.14);
  grain(c,w,h,rand,13);
}
function makeDesk() {
  const desktop=group(scene,0,0,-.41);
  surface(desktop,canvasMap(2560,2048,timber),0,0,0,32,22).rotation.z=-.048;
  const book=group(scene,0,.02);
  const leaves=group(book);
  box(leaves,0x103c5b,0,-.035,-.325,9.46,9.58,.14,.24,.052);
  box(leaves,0x12acc4,0,0,-.25,9.46,9.58,.113,.23,.044);
  for(let i=0;i<4;i++) {
    const page=box(leaves,i%2?0xfdf1d3:0xe9cdac,0,.012*i,-.192+i*.05,9.22,9.35,.051,.17,.011);
    page.rotation.z=[.012,-.007,.009,0][i];
  }
  batch(leaves);
  const sheet=surface(book,canvasMap(2048,2048,printing),0,.036,-.012,9.22,9.35,.17);
  const spring=group(book);
  const silver=new T.MeshStandardMaterial({color:0x8591a6,metalness:.32,roughness:.29});
  for (let i=0;i<rings;i++) {
    const x=9.22*(-.455+i*.91/(rings-1));
    const loop=hoop(spring,0x202a43,x,4.55,.073,.268,.077);
    loop.rotation.y=PI/2-.12;
    const shine=hoop(spring,silver,x-.022,4.56,.109,.268,.053);
    shine.rotation.copy(loop.rotation);
    shade(book,x+.058,4.37,.001,.48,.45,.31);
  }
  batch(spring);
  // A spread of objects around the exercise book.
  const extras=group(desktop);
  function paperclip(x,y,a,col) {
    const g=group(extras,x,y,.071);
    g.rotation.z=a;
    stroke(g,col,[[.07,-.27],[.07,.16],[-.02,.25],[-.096,.16],[-.096,-.31],
      [.034,-.44],[.178,-.32],[.178,.33],[.02,.50],[-.20,.34],[-.20,-.15]],.036,56,8);
    shade(g,.03,-.03,-.048,.54,1.13,.3);
  }
  function spare(x,y,a,color,tip) {
    const g=group(extras,x,y,.16);
    g.rotation.z=a;
    rod(g,color,0,1.83,0,.156,3,.156,6);
    rod(g,0xffdfad,0,.13,0,.04,.43,.155,6);
    rod(g,tip,0,-.139,0,.005,.136,.043);
    rod(g,0xfff7e6,0,.62,0,.16,.044,.16,6);
    shade(g,.055,1.25,-.147,.61,3.5,.4);
  }
  spare(-6.45,3.05,.88,0x32cba3,0x0c996f);
  spare(-6.94,3.25,.96,0xff6755,0xe52b28);
  paperclip(-5.34,3.07,-.58,0xff627b);
  paperclip(6.49,-1.623,.86,0x1686d5);
  paperclip(6.97,-1.88,.45,0xf09126);
  const notes=group(extras,7.043,4.06,.04);
  notes.rotation.z=-.34;
  box(notes,0xe99d23,0,0,.02,2.38,2.36,.15,.035);
  box(notes,0xffdd42,0,.02,.119,2.38,2.36,.07,.03);
  star(notes,0xfd763b,-.627,-.78,.18,.255).rotation.z=.2;
  const ruler=group(extras,6.78,-5.12,.08);
  ruler.rotation.z=.48;
  box(ruler,0x149b9a,0,0,.01,5.4,.88,.1,.12);
  box(ruler,0x52dec5,0,.028,.063,5.4,.85,.036,.12);
  for(let i=0;i<40;i++) box(ruler,0x177187,-2.45+i*.125,.28+(i%5?.05:0),.091,
     .023,i%5?.145:.265,.012,.006,0);
  hoop(ruler,cream,-2.4,-.16,.1,.11,.025);
  const sticky=group(extras,-6.91,-4.91,.08);
  sticky.rotation.z=-.36;
  box(sticky,0x965990,0,0,.021,3.6,1.6,.12,.09);
  box(sticky,0xe9a9f8,0,.07,.10,3.6,1.6,.07,.07);
  for(let i=0;i<8;i++) {
    const strip=box(sticky,0xfbd7ff,-1.53+i*.425,.03,.139,.1,1.5,.008,.008,0);
    strip.rotation.z=-.222;
  }
  batch(extras);
  return sheet;
}
