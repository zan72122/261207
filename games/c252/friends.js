// Local origin is always the writing tip. Pivoting here leaves the lead
// touching its projected point on the sheet, even when the body leans.
const black=0x22213a, gold=0xffb514;
function face(parent,z,angry) {
  const head=group(parent,0,2.02,z);
  const eyes=group(head);
  for(let s of [-1,1]) {
    const x=s*.213;
    const eye=group(eyes,x,0);
    ball(eye,black,0,0,.01,.098,.158,.06);
    ball(eye,0xffffff,-.019,.061,.078,.036,.047,.016);
    ball(eye,0xfffce6,.031,-.063,.073,.016,.017,.012);
    if(angry) {
      const brow=box(head,black,s*.21,.175,.07,.315,.071,.065,.035);
      brow.rotation.z=s*.39;
    } else {
      stroke(head,black,[[s*.135,.221,.02],[s*.219,.248,.023],[s*.29,.221,.018]],.022);
    }
    const cheek=ball(head,angry?0xff9d91:0xff7858,s*.383,-.144,-.048,.113,.062,.047);
    cheek.rotation.y=s*.50;
    cheek.rotation.z=s*.15;
  }
  if (angry) {
    stroke(head,black,[[-.128,-.209,.039],[-.05,-.165,.043],[.052,-.211,.043],[.144,-.164,.037]],.024);
  } else {
    ball(head,black,0,-.189,.035,.119,.127,.034);
    ball(head,0xff6476,0,-.241,.061,.081,.066,.017);
    box(head,0xfffcf0,0,-.106,.069,.163,.046,.021,.02);
  }
  return eyes;
}
function glove(parent,s,side,eraser) {
  const arm=group(parent,s*(eraser?.68:.48),1.55,0);
  const high=side===s;
  const points=high?[[0,0,.03],[s*.33,-.086,.09],[s*.49,.235,.18]]:
    [[0,0,.03],[s*.29,-.115,.056],[s*.325,-.37,.211]];
  stroke(arm,black,points,.055,14,8);
  const hand=group(arm,...points[2]);
  hand.rotation.z=high?-.2*s:2.68*s;
  rod(hand,0xe6e7ff,0,-.018,0,.163,.13);
  ball(hand,0xffffff,0,.15,.015,.212,.207,.185);
  ball(hand,0xfffdf8,-s*.152,.132,.098,.106,.124,.107);
  for(let i=-1;i<=1;i++) ball(hand,0xffffff,i*.106,.278,.067,.085,.096,.096);
  batch(arm);
  return arm;
}
function pencil(enemy=false,eraser=false) {
  const root=group(scene);
  const body=group(root);
  const side=enemy?1:-1;
  const accent=enemy?0x962049:0x1657b7;
  const color=enemy?0xff414e:0xffbb14;
  const edges=enemy?0xc71f38:0xeb8010;
  const band=enemy?0x293951:0x1374ef;
  const lead=enemy?red:blue;
  if(!eraser) {
    const sleeve=group(body);
    sleeve.rotation.y=PI/8;
    rod(sleeve,lead,0,.132,0,.017,.264,.173,12);
    rod(sleeve,0xffd296,0,.513,0,.16,.51,.607,8);
    rod(sleeve,edges,0,.798,0,.608,.09,.612,8);
    rod(sleeve,color,0,1.788,0,.612,1.921,.612,8);
    for(let i=1;i<=7;i++) {
      const a=i*PI/4;
      const stripe=group(sleeve,.615*Math.sin(a),1.963,.615*Math.cos(a));
      stripe.rotation.y=a;
      box(stripe,i===7?(enemy?0xff6267:0xffca53):edges,0,0,0,.022,1.40,.014,.005);
    }
    rod(sleeve,accent,0,.956,0,.62,.236,.62,8);
    rod(sleeve,band,0,.98,0,.622,.181,.622,8);
    rod(sleeve,cream,0,1.136,0,.618,.062,.618,8);
    rod(sleeve,accent,0,2.741,0,.616,.17,.616,8);
    const capColor=enemy?0x394560:0xff7087;
    rod(body,capColor,0,3.123,0,.559,.39,.559);
    ball(body,capColor,0,3.31,0,.559,.142,.559);
    const banding=new T.MeshStandardMaterial({color:0xc4d2eb,metalness:.27,roughness:.33});
    rod(body,banding,0,2.913,0,.616,.319);
    for(const y of [2.79,2.89,3.033]) {
      const t=hoop(body,banding,0,y,0,.603,.041);
      t.rotation.x=PI/2;
    }
    ball(body,0xfffaf0,-.279,3.229,.483,.063,.081,.029).rotation.y=-.51;
    if(enemy) {
      for(const s of [-1,1]) box(body,cream,0,.981,.588,.188,.045,.03,.02).rotation.z=s*PI/4;
    } else {
      hoop(body,cream,0,.981,.583,.079,.022);
    }
  } else {
    box(body,0xfff8e9,0,1.28,0,1.55,2.56,.91,.228,.135);
    box(body,0x1656ba,0,1.16,0,1.606,1.26,.97,.094,.065);
    box(body,0x2e8ffc,0,1.234,0,1.61,.885,.979,.09,.062);
    for(const y of [.74,1.525]) box(body,cream,0,y,0,1.618,.081,.985,.029);
    star(body,0xffcc26,0,1.14,.503,.245);
  }
  const eyes=face(root,eraser?.456:.554,enemy);
  const arms=[-1,1].map(s=>glove(root,s,side,eraser));
  if (eraser) {
    eyes.parent.position.y=2.132;
    eyes.parent.scale.setScalar(.86);
    for(const arm of arms) arm.position.y-=.38;
  }
  const stress=group(root);
  if(enemy) {
    const drop=group(stress,.54,2.302,.504);
    ball(drop,0x54dfff,0,0,0,.124,.149,.113);
    rod(drop,0x54dfff,0,.149,0,.116,.232,.005);
    ball(drop,cream,-.048,.006,.102,.032);
  }
  batch(body);
  batch(eyes);
  // The soft pool underneath follows the tool from the desk to the page.
  const shadow=shade(scene,0,0,-.38,1.62,.46,.32);
  return {root,side,eraser,eyes,arms,stress,shadow};
}
function pose(actor,t,action,won,lost,slipped) {
  const {root,side:s,eyes,arms,stress,shadow,eraser}=actor;
  const q=t*2.92+s, play=action.amount;
  const bob=Math.sin(q)*.107;
  const x0=s*(5.45+.043*Math.cos(q*.68));
  const y0=-1.067+bob+(eraser?.206:0);
  const {x,y}=action;
  const jump=won?Math.abs(Math.sin(t*6.6))*.59:0;
  root.position.set(mix(x0,x,play),mix(y0,y,play)+jump-(lost?.485:0),
    mix(.204,.138,play)+Math.sin(play*PI)*.68);
  root.rotation.order='ZYX';
  root.rotation.z=-s*(.155+.033*Math.cos(q*.75)+play*.43+(slipped?.186*Math.sin(t*28):0))+(lost?.456*s:0);
  root.rotation.x=.201+.031*Math.cos(q*.77)+play*.535-(lost?.23:0);
  root.rotation.y=-s*.16+Math.sin(q*.54)*.045;
  root.scale.setScalar((.984-.245*play)*(1+.018*Math.cos(q)));
  eyes.scale.y=lost?.08:Math.pow(Math.abs(Math.sin(.98*t+s)),152)>.807?.098:1;
  arms.forEach((arm,i)=>{
    const sign=2*i-1;
    arm.rotation.z=won?sign*(sign===s?.52:1.95)+Math.sin(t*17)*.31:
      lost?(sign===s?-1.39*sign:0):.21*Math.sin(q*1.58+i*1.8);
  });
  stress.visible=slipped || lost;
  const over=Math.abs(root.position.x)<4.6;
  shadow.position.set(root.position.x+.051,root.position.y-.103,over?.009:-.387);
  shadow.scale.x=1.47-play*.52+jump*.56;
}
function gauge(side) {
  const root=group(scene,side*5.995,4.11,.019);
  root.rotation.z=-side*.073;
  const back=group(root);
  const deep=side<0?0x1149a3:0xb31e42;
  const ink=side<0?blue:red;
  box(back,deep,0,0,0,2.446,.936,.223,.363,.055);
  box(back,ink,0,.044,.087,2.45,.92,.19,.35,.067);
  box(back,cream,0,.053,.178,2.282,.744,.115,.29,.05);
  const bulbs=[];
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.512;
    const slot=group(root,x,.056,.262);
    const on=group(slot), off=group(slot);
    for(const g of [on,off]){
      const color=g===on?ink:0xded7c9;
      if(side<0) hoop(g,color,0,0,0,.159,.049);
      else for(const k of [-1,1]) box(g,color,0,0,0,.099,.473,.087,.049,.039).rotation.z=k*.785;
    }
    bulbs.push({on,off});
  }
  batch(back);
  return n=>bulbs.forEach(({on,off},i)=>{
    on.visible=i<n; off.visible=!on.visible;
  });
}
