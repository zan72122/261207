'use strict';
const fur=0xfff5dd, ginger=0xff922c, blush=0xff8478;
function eyes(head,x,y,z,r,cat=false) {
  const open=group(head), shut=group(head);
  for (const d of [-1,1]) {
    const e=group(open,x*d,y,z);
    e.rotation.y=d*.29;
    ball(e,ink,0,0,0,r*.86,r*1.2,r*.54);
    ball(e,0xffffff,-r*.24,r*.39,r*.49,r*.26);
    const pts = cat? [[-1,-.6],[0,.22],[1,-.6]]:[[-1,.15],[0,-.39],[1,.15]];
    line(shut,ink,pts.map(([a,b])=>[x*d+a*r,y+b*r,z+.012-a*r*d*.34]),r*.245);
  }
  weld(open);weld(shut);
  return (blink,startled)=>{
    open.visible=!blink||startled;
    shut.visible=!open.visible;
    open.scale.y=startled?1.38:1;
  };
}
function patch(head,theta,width,top,depth,c) {
  const part=shape(head,new T.SphereGeometry(1,26,15,theta,width,top,depth),c);
  part.scale.set(.714,.606,.588);
}
function kitten(scene,strap) {
  const body=group(scene), costume=group(body);
  const head=group(body,0,1.775,.085), face=group(head);
  ball(face,fur,0,0,0,.71,.603,.583);
  patch(face,.066,.96,.025,1.286,ginger);
  patch(face,2.03,1.02,.025,1.12,ginger);
  for (const d of [-1,1]) {
    const ear=group(face,.465*d,.421,-.045);
    ear.rotation.z=-d*.33;
    const triangle=[[-.215,-.102],[-.056,.289],[0,.337],[.056,.289],[.218,-.102]];
    badge(ear,ginger,0,0,-.14,triangle,.213,.056);
    badge(ear,0xff997d,0,.019,.12,triangle.map(([x,y])=>[x*.61,y*.67]),.035,.025);
    const cheek=ball(face,blush,d*.393,-.147,.471,.096,.052,.026);
    cheek.rotation.y=d*.57;
    for(let i=0;i<2;i++) {
      line(face,0x643d35,[[.528*d,-.106-i*.083,.372],[.71*d,-.065-i*.143,.301]],.017);
    }
    line(face,ink,[[.179*d,.116,.567],[.296*d,.169,.514]],.026);
  }
  const blink=eyes(head,.248,-.033,.555,.088,true);
  ball(face,0x5c3331,0,-.092,.591,.056,.035,.027);
  const smile=group(head);
  for(const d of [-1,1]) {
    line(smile,ink,[[0,-.12,.588],[d*.036,-.168,.577],[d*.096,-.173,.568],[d*.138,-.139,.563]],.017);
  }
  weld(smile);
  const o=ball(head,ink,0,-.211,.552,.084,.094,.03);
  // Hachimaki tied at the side of the head.
  const band=shape(face,new T.SphereGeometry(1,56,6,0,pi*2,.816,.301),coral);
  band.scale.set(.745,.635,.609);
  const seam=loop(face,0xff7460,0,.428,0,.551,.012);
  seam.rotation.x=pi/2; seam.scale.y=.819;
  ball(face,white,0,.345,.514,.121,.121,.026).rotation.x=-.52;
  ball(face,coral,0,.354,.54,.067,.063,.022).rotation.x=-.52;
  ball(face,coral,-.595,.322,.12,.111);
  for(let j=0;j<2;j++) {
    const knot=box(face,coral,-.749,.347-j*.17,.03,.34,.107,.098,.042);
    knot.rotation.z=j*.79-.38;
  }
  weld(face);
  ball(costume,0x334974,0,.612,0,.398,.217,.31);
  ball(costume,coral,0,.947,0,.449,.49,.349);
  for(const [y,r,color] of [[.654,.362,white],[.709,.394,0xf65b26],[1.219,.363,white]]) {
    const rib=loop(costume,color,0,y,0,r,.03);
    rib.rotation.x=pi/2;rib.scale.y=.795;
  }
  badge(costume,0xffdc4d,-.03,.918,.351,[[.016,.158],[.131,.158],[.048,.03],[.143,.03],[-.057,-.178],[-.009,-.032],[-.118,-.032]],.02);
  weld(costume);
  const tail=group(body,.263,.594,-.186);
  line(tail,ginger,[[0,0,0],[.316,-.118,-.072],[.561,-.014,-.111],[.622,.205,-.13]],.106);
  line(tail,fur,[[.622,.21,-.13],[.605,.327,-.137],[.56,.39,-.141]],.107);
  weld(tail);
  const joints=[];
  for(const d of [-1,1]) {
    const foot=group(body,d*.219,.475,0);
    ball(foot,fur,0,-.145,.009,.13,.235,.141);
    box(foot,coral,0,-.322,.075,.31,.23,.446,.105);
    box(foot,white,0,-.397,.081,.332,.113,.462,.055);
    ball(foot,white,0,-.32,.206,.155,.098,.128);
    box(foot,0xffcd45,0,-.224,.162,.18,.044,.073,.017);
    weld(foot);
    const upper=ball(scene,fur,0,0,0,.35), fore=ball(scene,fur,0,0,0,.35);
    const elbow=ball(scene,fur,0,0,0,.23);
    const wrist=shape(scene,tube,coral);
    const hand=group(scene);
    ball(hand,fur,0,0,0,.164,.158,.159);
    for(let i=-1;i<=1;i++)ball(hand,fur,i*.079,.052,.084,.074,.113,.081);
    ball(hand,fur,-d*.122,-.009,.095,.079,.081,.083);
    weld(hand);
    joints.push({d,foot,upper,fore,elbow,hand,wrist});
  }
  const shadow=shade(scene,0,.016,.014,2.17,1.21,.49);
  function limb(m,a,b,r) {
    span(m,a,b,r);
    m.scale.y=m.scale.y*.56+r*.38;
  }
  return {body,head,update(g,t,lift,ending) {
    const gasp=g.reaction>0, win=sat(ending*1.65);
    const hop=win*(.13+.16*sin(8*t));
    const swing=strap.joint.rotation.z;
    const base=gasp?.046*sin(34*t):.017*sin(t*3.8);
    const h=base+lift*(1.24-g.stretch*.69)+hop;
    body.position.set(swing*.62+.049*sin(t*1.84),h,.075+lift*.377);
    body.rotation.z=-swing*.24+.028*sin(1.84*t);
    body.rotation.y=.109+.081*sin(t*.8);
    tail.rotation.z=.38*sin(4*t)-lift*.23;
    head.rotation.z=.033*sin(2.4*t)-win*.12+g.reaction*.105;
    head.rotation.y=g.gaze==='WARN'?(g.who===0?-.224:.224):.047*sin(t*1.9);
    head.rotation.x=-.096-lift*.098;
    blink(t%4.46<.116 || lift>.83 || win>.2,gasp);
    smile.visible=!gasp;o.visible=gasp;
    shadow.position.x=body.position.x;
    shadow.material.opacity=.59-.32*lift;
    shadow.scale.setScalar(1+.28*lift);
    body.updateWorldMatrix(true,false);
    for(const {d,foot,upper,fore,elbow,hand,wrist} of joints) {
      foot.rotation.x=(.27+.66*d)*lift+d*.26*win;
      foot.rotation.z=d*(.051+lift*.35+win*.13);
      const shoulder=body.localToWorld(V(.337*d,1.131,0));
      const paw=strap.grip.localToWorld(V(d*.778,-.696,.046));
      if(win) paw.lerp(body.localToWorld(V(d*1.025,1.948,.206)),win);
      // Bend the elbow outwards to preserve the grip while the body travels.
      const mid=shoulder.clone().lerp(paw,.49);
      const reach=shoulder.distanceTo(paw);
      mid.x+=d*(.386+Math.sqrt(max(0,2.61-reach*reach))*.174+.089*win);
      mid.y-=lift*.36+.142*win;
      mid.z+=.255;
      limb(upper,shoulder,mid,.152*g.arm);
      limb(fore,mid,paw,.127*(.4+.6*g.arm));
      elbow.position.copy(mid);
      elbow.scale.setScalar(.133*g.arm);
      hand.position.copy(paw);hand.rotation.z=swing;
      span(wrist,mid.clone().lerp(paw,.57),mid.clone().lerp(paw,.743),.146*(.4+.6*g.arm));
    }
  }};
}

// The two nearest passengers can turn. Other riders board at the second stop.
function commuter(scene,kind,x,z,scale=1) {
  const bunny=kind==='bunny', bear=kind==='bear', guard=kind==='guard';
  const panda=kind==='panda', duck=kind==='duck', koala=kind==='koala';
  const standing=guard||koala||kind==='fox';
  const skin=bunny?0xffe8ec:bear?0xb67142:panda?milk:duck?0xffda54:koala?0x98a2b5:0xe89641;
  const cloth=bunny?0xffad25:bear?0x46608a:panda?0x73bc80:duck?coral:koala?0x9e71be:guard?0x254472:0x4fadaa;
  const body=group(scene,x,0,z), suit=group(body), head=group(body,0,standing?1.946:1.838,.041);
  const face=group(head), feet=[];
  const earColor=guard?0x733f35:panda?ink:skin;
  body.scale.setScalar(scale);
  ball(face,skin,0,0,0,.525,.467,.459);
  for (const s of [-1,1]) {
    if (bunny) {
      const ear=group(face,s*.21,.507,0);
      ear.rotation.z=-s*.208;
      ball(ear,skin,0,0,0,.129,.334,.115);
      ball(ear,0xff9fa7,0,.013,.077,.075,.268,.057);
      ball(face,0x1b8e98,s*.496,-.032,0,.112,.196,.186);
      ball(face,mint,s*.53,-.021,.001,.115,.157,.157);
    } else if(!duck) {
      const ear=ball(face,earColor,s*(guard?.465:.376),guard?-.02:.32,-.055,.166,guard?.315:.171,.135);
      ear.rotation.z=s*.21;
      if(!guard&&!panda)ball(face,koala?0x584c69:0xf4b07a,s*.376,.321,.046,.106,.106,.046);
    }
    if(panda)ball(face,ink,s*.18,.022,.399,.128,.144,.051).rotation.z=s*.44;
    if (bear) {
      loop(face,ink,s*.184,.018,.45,.135,.015).rotation.y=.27*s;
      rod(face,ink,[s*.314,.015,.409],[s*.51,.037,.02],.015);
    }
    ball(face,bear?0xef8464:blush,s*.292,-.094,.373,.075,.041,.041).rotation.y=s*.51;
  }
  if (bunny) {
    line(face,mint,Array.from({length:12},(_,i)=>[.531*cos(pi*i/11),.492*sin(pi*i/11),.016]),.043);
    line(face,ink,[[-.037,-.078,.458],[.042,-.135,.448]],.013);
    line(face,ink,[[.037,-.078,.458],[-.042,-.135,.448]],.013);
  } else if(duck) {
    ball(face,orange,0,-.081,.404,.189,.076,.172);
    ball(face,orange,0,-.129,.409,.14,.067,.144);
  } else {
    if(bear)rod(face,ink,[-.053,.021,.478],[.053,.021,.478],.015);
    ball(face,white,0,-.146,.416,.176,.132,.085);
    ball(face,ink,0,-.084,.501,.069,koala?.109:.045,.04);
    line(face,ink,[[-.069,-.159,.495],[0,-.193,.496],[.069,-.159,.495]],.013);
  }
  if (guard) {
    ball(face,navy,0,.398,0,.564,.213,.512);
    rod(face,ink,[0,.259,0],[0,.397,0],.491);
    rod(face,0xffba2d,[0,.304,0],[0,.341,0],.498);
    ball(face,0x22243b,0,.248,.334,.459,.045,.301);
    ball(face,0xffca42,0,.407,.49,.102,.101,.028);
    star(face,white,0,.409,.52,.058);
  }
  weld(face);
  const blink=eyes(head,.184,.014,panda?.449:.435,.062);
  const shock=ball(head,ink,0,-.18,.512,.059,.081,.022);
  const center=standing?1.155:1.173;
  ball(suit,cloth,0,center,0,.386,standing?.529:.432,.314);
  ball(suit,skin,0,standing?1.547:1.407,0,.197,.186,.178);
  if(bear || guard) {
    badge(suit,white,0,1.348,.272,[[-.185,.152],[.185,.152],[0,-.221]],.012);
    badge(suit,coral,0,1.25,.318,[[-.036,.172],[.036,.172],[.061,-.092],[0,-.151],[-.061,-.092]],.009);
    if(guard) {
      for(let k=0;k<3;k++)ball(suit,0xffc847,0,.841+k*.103,.305,.026);
      box(suit,0xffc847,.21,1.238,.26,.131,.06,.023,.011);
    }
  } else {
    const collar=loop(suit,white,0,1.405,0,.298,.035);
    collar.rotation.x=pi/2;
  }
  for (const d of [-1,1]) {
    const leg=group(body,d*.169,standing?.793:.89,0);
    const shoe=guard||bear?ink:bunny?coral:navy;
    if(standing) {
      ball(leg,navy,0,-.289,.007,.143,.391,.149);
      ball(leg,ink,0,-.666,.055,.166,.122,.216);
    } else {
      ball(leg,bunny?0x45ae9a:navy,0,.04,.304,.16,.146,.383);
      ball(leg,bunny?white:navy,0,-.192,.584,.121,.343,.122);
      ball(leg,shoe,0,-.491,.642,.164,.121,.221);
      box(leg,bunny?white:ink,0,-.572,.642,.307,.081,.407,.03);
    }
    weld(leg);
    feet.push(leg);
    const arm=ball(suit,cloth,d*.342,1.133,.146,.13,.287,.148);
    arm.rotation.x=-.46;arm.rotation.z=d*.19;
    if(!bunny && !bear)ball(suit,guard?milk:skin,d*.33,.927,.245,.119);
    if(bear) {
      const paper=group(suit,d*.228,1.20,.514);
      paper.rotation.y=d*.45;paper.rotation.x=-.193;
      box(paper,white,0,0,0,.503,.47,.027,.013);
      box(paper,0x607590,0,.141,.018,.402,.068,.012);
      for(let k=0;k<5;k++)box(paper,0x99a9b0,-.113,.055-k*.055,.019,.173,.021,.013);
      box(paper,0x5fb8b9,.095,-.041,.02,.197,.217,.014);
      ball(paper,0xffc94d,.118,-.016,.032,.06,.06,.012);
      ball(suit,skin,d*.391,1.084,.467,.106);
    }
  }
  if(bunny) {
    const phone=group(suit,0,1.199,.426);
    phone.rotation.x=-.28;
    box(phone,0xf46f8c,0,0,0,.249,.397,.08,.039);
    ball(phone,ink,-.062,.138,.043,.027);
    ball(phone,white,0,-.012,.041,.048,.046,.009);
    for(const d of [-1,1])ball(suit,skin,d*.144,1.102,.415,.101);
  }
  weld(suit);
  shade(body,0,standing?.018:.847,0,1.3,.85,.55);
  if(!standing)shade(body,0,.017,.62,1.21,.81,.42);
  return {body,head,update(g,t,attend) {
    const looking=attend && (g.gaze==='LOOK'||g.gaze==='GASP');
    const warn=attend && g.gaze==='WARN';
    const awake=looking?1:warn?sat(1-g.timer/g.warning):0;
    const jump=looking?g.reaction:0;
    const nod=sin(t*2.3+x);
    head.rotation.x=(guard?-.056:.256+.065*nod)*(1-awake)-.176*awake;
    head.rotation.y=guard?-.28-.36*awake:(-.13-.737*awake)*Math.sign(body.position.x);
    head.rotation.z=(.036*nod+.152*jump)*Math.sign(body.position.x);
    head.position.y=(standing?1.946:1.838)+.019*nod+awake*.032+jump*.027;
    blink(!g.done && !looking && !warn && (bear||koala||((t+x*2)%4+4)%4<.149),looking);
    shock.visible=looking;
    for(let i=0;i<2;i++)
      feet[i].rotation.x=guard?.42*sin(6.5*t+i*pi):(.049+.046*jump)*sin(t*3.3+x+i)-.21*jump;
  }};
}
function riders(scene) {
  const a=commuter(scene,'bear',-2.316,-1.271),b=commuter(scene,'bunny',1.985,-1.284);
  const extras=[commuter(scene,'panda',-1.15,-1.28,.94),commuter(scene,'duck',.872,-1.28,.957),
    commuter(scene,'koala',-3.23,.27,1.04),commuter(scene,'fox',3.35,.14,1.06)];
  const officer=commuter(scene,'guard',2.22,.4,1.028);
  const bag=group(scene,-2.798,.285,-.349);
  box(bag,0x784235,0,0,0,.719,.542,.256,.066);
  line(bag,0x4d3540,[[-.121,.27,0],[-.092,.383,0],[.092,.383,0],[.121,.27,0]],.028);
  box(bag,0xb26939,0,.102,.089,.708,.278,.111,.055);
  box(bag,0xffc756,0,-.009,.155,.108,.097,.024,.011);
  shade(bag,0,-.268,0,1.22,.55);
  bag.rotation.y=.34;
  weld(bag);
  return {people:[a,b,officer],update(g,t) {
    a.update(g,t,g.who===0);
    b.update(g,t,g.who===1);
    for(const [i,rider] of extras.entries()) {
      rider.body.visible=g.stage>0 && !(i===3 && g.stage===2);
      const arrive=1-(1-g.boarded)**3;
      if(i<2) {
        rider.body.scale.y=rider.body.scale.x*arrive;
        rider.body.position.y=.82*(1-arrive);
      } else {
        rider.body.position.x=(i===2?-3.23:3.35)*(2-arrive);
      }
      if (!rider.body.visible) continue;
      rider.body.rotation.z=.042*sin(t*1.84-i*.09);
      rider.update(g,t,g.gaze==='GASP');
    }
    officer.body.visible=g.stage===2;
    if(officer.body.visible) {
      officer.body.position.x=g.patrolX;
      officer.body.position.y=.065*abs(sin(6.5*t));
      officer.body.rotation.y=-.16+.31*sin(g.patrolTime*1.84);
      officer.update(g,t,g.who===2);
    }
  }};
}
