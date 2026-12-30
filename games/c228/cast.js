'use strict';
const hair=[0x512c29,0x713626,0x38202a,0xcb692d,0x5a2a23];
const skin=[0xffcb94,0xffd3ab,0xe9a06a,0xffd09b,0xffbc8a];
const cloth=[0x9e4c2a,0x23ac95,0x2c70c7,0xf24e89,0xff9b1d];
const ink=0x321927, leafGreen=0x69be34, mint=0x57ebc3, rose=0xff4979;
function bow(g,c,x,y,z,r){
  for (const s of [-1,1]){
    ball(g,c,x+s*r*.58,y,z,r*.6,r*.46,r*.29).rotation.z=s*.26;
    ball(g,c,x+s*r*.35,y-r*.54,z-r*.04,r*.23,r*.45,r*.12).rotation.z=s*.42;
  }
  ball(g,butter,x,y,z+r*.18,r*.34,r*.35,r*.29,'gold');
}
function leaf(g,c,x,y,z,r,angle){
  const m=group(g,x,y,z); m.rotation.z=angle;
  ball(m,c,0,r*.46,0,r*.28,r*.59,r*.145);
  cord(m,0xb8e948,r*.031,[[0,.01,r*.061],[0,r*.4,r*.146],[0,r*.77,r*.127]]);
}
function apple(g,x,y,z,r){
  ball(g,0xe82935,x,y,z,r,r*.975,r*.91,'gloss');
  cord(g,0x612b21,r*.11,[[x,y+r*.82,z],[x-r*.09,y+r*1.43,z]]);
  leaf(g,0xa1da36,x,y+r,z,r*.91,-.84);
  ball(g,0xffefbd,x-.31*r,y+.41*r,z+.775*r,r*.19,r*.14,r*.077,'lit');
}
function head(p,i){
  const joint=group(p,0,2.02,.04), h=group(joint);
  const hc=hair[i], sc=skin[i];
  ball(h,hc,0,.015,-.026,.864,.806,.789);
  ball(h,sc,0,-.083,.24,.746,.658,.611,'soft',36);
  for(const s of [-1,1]){
    ball(h,sc,s*.745,-.166,.152,.118,.167,.123);
    ball(h,0xf48c71,s*.762,-.163,.255,.058,.076,.034);
    ball(h,hc,s*.673,.183,.38,.112,.28,.128).rotation.z=s*.4;
    const cheek=ball(h,0xff806e,s*.432,-.215,.723,.146,.081,.032,'soft',16);
    cheek.rotation.y=s*.586; cheek.rotation.x=.167;
    for(const j of [-1,1])ball(h,0xffb89b,s*(.403+.037*j),-.205,.766-j*.024,.012,.022,.008,'lit').rotation.z=-.39;
    cord(h,hc,.021,[[s*.192,.157,.787],[s*.275,.204,.748],[s*.363,.191,.703]]);
  }
  // The different hairlines stay with the actors when the hoods come off.
  const bangs=[
    [[-.44,.397,.24,.24,-.37],[0,.474,.317,.248,.35],[.421,.378,.194,.27,.43]],
    [[-.46,.404,.195,.255,-.6],[-.205,.454,.17,.22,-.35],[.106,.46,.193,.213,.04],[.435,.378,.224,.272,.59]],
    [[-.466,.421,.161,.292,-.48],[-.118,.447,.319,.228,.444],[.37,.36,.219,.329,.72]],
    [[-.381,.421,.343,.23,.53],[.167,.466,.27,.205,-.3],[.47,.367,.183,.23,.708]],
    [[-.448,.342,.2,.185,.21],[-.182,.43,.212,.19,.04],[.078,.453,.213,.218,.25],[.383,.414,.205,.241,.51]]
  ];
  for(const [x,y,w,d,a] of bangs[i])ball(h,hc,x,y,.59-.331*Math.abs(x),w,d,.2).rotation.z=a;
  if(i===3)for(const s of [-1,1]){
    for(let j=0;j<3;j++)ball(h,hc,s*(.68+.044*j),.02-.28*j,.11-j*.073,.21+.012*j,.31,.38);
    petal(h,0xff6497,s*.753,.21,.53,.15,5,butter);
  }
  if(i===1)for(const s of [-1,1])ball(h,hc,s*.719,-.428,-.028,.254,.252,.284);
  const mouth=group(h,0,-.323,.806);
  if(i%2===0){
    ball(mouth,0x541827,0,.002,0,.131,.112,.033,'soft',20);
    ball(mouth,0xf95b6e,0,-.04,.023,.083,.047,.019,'soft',16);
  }else {
    cord(mouth,ink,.026,[[-.122,.041,0],[-.065,-.016,.025],[0,-.028,.031],[.066,-.013,.025],[.122,.041,0]]);
  }
  ball(h,0xff9e6e,0,-.163,.852,.044,.034,.025);
  bake(h);
  const eyes=group(joint,0,-.042,0),happy=group(joint);
  for(const s of [-1,1]){
    const a=group(eyes,s*.295,0,.801);
    a.rotation.y=s*.295;
    ball(a,ink,0,0,0,.089,.121,.045,'gloss',18);
    ball(a,0xfffdf4,-.022,.043,.042,.029,.031,.012,'lit');
    ball(a,0xffe5b6,.031,-.05,.04,.012,.013,.009,'lit');
    if(i===3||i===1)cord(a,ink,.015,[[s*.05,.068,0],[s*.115,.114,-.006]]);
    cord(happy,ink,.028,[[s*.188,-.071,.842],[s*.279,.015,.827],[s*.38,-.054,.771]]);
  }
  bake(eyes); bake(happy);happy.visible=false;
  return {joint,eyes,happy};
}
function child(scene,i){
  const root=group(scene,stations[i],0,0), doll=group(root);
  const base=group(doll),shirt=[0xa96132,0xff8883,0x6ac5d6,0xf384b1,0x84be76][i];
  ball(base,shirt,0,.861,0,.482,.539,.4);
  for(let j=0;j<3;j++)hoop(base,ivory,0,.783+j*.134,0,.465,.037).rotateX(PI/2).scale.y=.86;
  ball(base,0x562849,0,.46,0,.444,.206,.35);
  const arms=[],feet=[];
  for(const s of [-1,1]){
    const arm=group(doll,s*.419,1.078,0);
    drum(arm,i?shirt:0x904620,0,-.252,0,.164,.13,.534);
    ball(arm,i?shirt:0x904620,0,0,0,.159);
    drum(arm,i?ivory:0x74331e,0,-.48,0,.143,.137,.078);
    ball(arm,skin[i],0,-.643,.021,.154,.18,.151);
    ball(arm,skin[i],.098*s,-.59,.094,.071,.081,.069);
    if(i===0){
      leaf(arm,0x87d935,-s*.051,-.644,-.08,.375,PI+s*.68);
      leaf(arm,0x31a742,s*.038,-.68,-.092,.323,PI-s*.32);
    }
    bake(arm);arms.push(arm);
    const foot=group(doll,s*.259,.383,0);
    drum(foot,ivory,0,-.119,0,.117,.117,.293);
    ball(foot,i?cloth[i]:0x6c3925,0,-.233,.087,.203,.152,.297,'gloss');
    ball(foot,0x632237,0,-.312,.087,.212,.064,.3);
    ball(foot,butter,0,-.17,.312,.063,.04,.053,'gold');
    bake(foot); feet.push(foot);
  }
  bake(base);
  const face=head(doll,i);
  return {root,doll,arms,feet,...face,i,phase:rand()*TAU};
}
function crown(g,x,y,z,r,tiara=false){
  const cap=group(g,x,y,z);
  cap.scale.setScalar(r);
  drum(cap,0xf29a16,0,.077,0,.396,.375,.224,'gold');
  hoop(cap,butter,0,0,0,.38,.041,'gold').rotation.x=PI/2;
  for(let j=0;j<7;j++){
    const a=j*TAU/7;
    const tooth=group(cap,sin(a)*.365,.154,cos(a)*.365);tooth.rotation.y=a;
    const h=(tiara? .17:.313)+(j===0?.077:0);
    cut(tooth,gold,0,0,0,[[-.175,-.02],[.175,-.02],[0,h]],.026,.069,'gold').rotation.x=.211;
    ball(tooth,butter,0,h,h*.208,.058,.06,.058,'gold');
  }
  if(tiara)heart(cap,rose,0,.25,.45,.187,'gloss');
  else{
    star(cap,butter,0,.219,.422,.167);
    ball(cap,0x14acc6,0,.217,.464,.083,.092,.043,'gloss');
  }
  return cap;
}
function treeHat(h){
  for(let j=0;j<10;j++){
    const a=TAU*j/10;
    ball(h,[0x57b929,0x3da82e,0x218e37,0x218635,0x299645][Math.min(4,Math.round(Math.abs(a-PI)/PI*-5+5))],.801*sin(a),.743*cos(a)+.153,-.008,.393,.392,.501);
  }
  for(const s of [-1,1]){
    ball(h,0x3ead33,s*.704,.554,.26,.356,.333,.314);
    ball(h,leafGreen,s*.387,.792,.283,.392,.384,.386);
    ball(h,0x228b3d,s*.84,.136,.291,.209,.348,.29);
  }
  ball(h,0x78ce32,0,.866,.194,.403,.362,.47);
  cord(h,0x804024,.068,[[0,1.076,.053],[-.021,1.302,.076],[-.103,1.466,.055]]);
  leaf(h,leafGreen,-.042,1.287,.074,.463,-1.054);
  apple(h,-.551,.884,.601,.174);apple(h,.754,.58,.549,.145);apple(h,-.916,.194,.537,.126);
  petal(h,ivory,.288,.834,.668,.119);
}
function makeSuit(actor,i){
  const wrap=group(actor.doll), hat=group(wrap,0,2.02,.04), coat=group(wrap);
  const c=cloth[i];
  if(i===0)treeHat(hat);
  if(i===1){
    ball(hat,ivory,0,.095,-.146,1.003,.955,.884);
    for(const s of [-1,1]){
      ball(hat,ivory,s*.843,.13,.229,.196,.478,.253);
      const ear=group(hat,s*.391,.67,0);ear.rotation.z=-s*(s<0?.36:.121);
      ball(ear,ivory,0,.537,0,.238,.663,.203);
      ball(ear,0xff8a9e,0,.614,.141,.134,.475,.085);
      ball(hat,ivory,s*.407,.635,.37,.422,.322,.266);
    }
    ball(hat,ivory,0,.738,.333,.38,.342,.37);
    bow(hat,0xff5476,-.605,.783,.609,.195);
  }
  if(i===2)crown(hat,0,.71,.017,1.17).rotation.z=-.116;
  if(i===3){
    crown(hat,0,.724,.13,1.06,true);
    for(const s of [-1,1])ball(hat,0xffba40,s*.75,-.557,.368,.066,.099,.071,'gold');
  }
  if(i===4){
    for(let j=0;j<12;j++){
      const a=j*TAU/12;
      ball(hat,j%2===0?0xd85918:0xc84818,.864*sin(a),.825*cos(a)+.053,-.111,.331,.326,.477);
    }
    ball(hat,0xffab26,0,.31,.01,.989,.743,.747);
    for(const s of [-1,1]){
      ball(hat,0xffaf22,.753*s,.743,.218,.249,.259,.163);
      ball(hat,0xaa4323,.753*s,.743,.354,.14,.162,.043);
    }
    for(const s of [-1,1])ball(hat,ivory,.117*s,.635,.614,.164,.131,.116);
    ball(hat,0x682b21,0,.724,.684,.107,.079,.071,'gloss');
    for(let j=-1;j<=1;j++)ball(hat,0xd55917,j*.148,1.021,.281,.091,.216,.151).rotation.z=-j*.491;
    cord(coat,c,.061,[[.32,.429,-.127],[.781,.43,-.26],[.996,.878,-.288]]);
    ball(coat,0xb7471e,.996,.878,-.288,.12,.182,.113).rotation.z=-.53;
  }
  const flare=[.554,.63,.554,.782,.555][i];
  drum(coat,c,0,.841,0,.388,flare,.823).scale.z=.865;
  hoop(coat,i===0?0x6a311d:i===1?ivory:gold,0,.461,0,flare-.002,.042).rotateX(PI/2).scale.y=.87;
  if(i===0){
    for(let j=-3;j<=3;j++) {
      const x=.138*j,z=Math.sqrt(.534**2-x*x)*.864;
      cord(coat,j%2?0x773621:0xd17838,.017,[[x,.515,z],[x*.87+.019,.749,z*.90],[x*.69,1.161,z*.738]]);
    }
    for(let j=-2;j<=2;j++)leaf(coat,j%2?0x239136:0x67bd2c,j*.151,1.31,.323,.381,PI+j*.395);
    heart(coat,gold,0,.934,.523,.19,'gold');
    heart(coat,0xff5262,0,.944,.57,.127,'gloss');
  }
  if(i===2){
    for(const s of [-1,1]){
      ball(coat,0xec2443,s*.369,.838,-.27,.321,.6,.182).rotation.z=s*.23;
      ball(coat,gold,s*.449,1.149,.09,.229,.123,.24,'gold');
      for(let j=0;j<3;j++)ball(coat,butter,s*(.384+j*.081),1.051,.268,.029,.098,.032);
    }
    block(coat,0xe22a42,0,.892,.428,.141,.927,.066,.028).rotation.z=-.711;
    for(let j=0;j<3;j++)ball(coat,butter,.165,.6+j*.169,.455-.04*j,.045,.046,.035,'gold');
    star(coat,butter,-.13,1.059,.485,.138);
  }
  if(i===3||i===1){
    for(let j=0;j<16;j++){
      const a=j*TAU/16;
      const trim=ball(coat,i===3?0xff93b0:ivory,sin(a)*flare*.863,.537,cos(a)*flare*.746,flare*.212,i===3?.253:.128,.145);
      trim.rotation.y=a;trim.rotateX(-.37);
    }
    for(let j=-3;j<=3;j++)ball(coat,ivory,j*.113,1.21+.014*j*j,.355-.015*j*j,.107,.095,.099);
    bow(coat,i===3?0xc5235c:0xff6276,0,.966,.465,.178);
    if(i===3)heart(coat,butter,0,.726,.595,.081,'gold');
  }
  if(i===4){
    ball(coat,0xffdc83,0,.819,.316,.309,.382,.148);
    bow(coat,0xd82438,0,1.085,.468,.224);
  }
  bake(hat);bake(coat);
  return {wrap,hat,coat,i};
}
