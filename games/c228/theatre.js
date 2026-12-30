'use strict';
const spacing=2.42, stations=[-2,-1,0,1,2].map(i=>i*spacing);
const pillowColors=[0x50c4aa,0x65cde1,0xef82af,0xffb74b];
function backdrop(scene) {
  const set=group(scene);
  const sky=block(set,0xffffff,0,3,-6.9,48,19,.5,0,'lit');
  const coords=sky.geometry.attributes.position;
  const cols=[];
  for(let j=0;j<coords.count;j++){
    const a=new T.Color(0xffc6a0),b=new T.Color(0x6b9ada),c=new T.Color(0x2f377e);
    const y=coords.getY(j);
    cols.push(...a.lerp(b,clamp((y+9.5)/9.2)).lerp(c,clamp((y+9.5)/19)));
  }
  sky.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));sky.material=finish(0xffffff,'lit',true);
  for(let i=0;i<86;i++){
    const x=rand()*21-10.5,y=rand()*6.3+.8;
    if(i%4===0)star(set,0xfff5ab,x,y,-6.45,.065+rand()*.10,'lit',4);
    else ball(set,0xffefc2,x,y,-6.45,.012+rand()*.026,undefined,undefined,'lit',6);
  }
  // A painted wooden palace with a flag and glazed windows.
  const palace=group(set,-.18,0,-4.6);
  function turret(x,z,r,y,tone){
    drum(palace,0xffdaaf,x,y/2,z,r,r,y);
    for(const [h,b] of [[y,.14],[y-.21,.05],[y-.97,.07]]){
      drum(palace,0xe99585,x,h,z,r+.04,r+.04,b);
    }
    drum(palace,tone,x,y+r*.97,z,.04,r*1.24,r*2);
    hoop(palace,butter,x,y+.03,z,r*1.2,.038,'gold').rotation.x=PI/2;
    ball(palace,gold,x,y+r*2,z,.10,.13,.10,'gold');
    for(const a of [-.76,0,.76]) {
      const win=group(palace,x,y-.61,z); win.rotation.y=a;
      block(win,0xab5662,0,0,r,.195,.46,.07,.034);
      ball(win,0x9d4f65,0,.2,r,.096,.13,.034);
      block(win,0xffec94,0,.023,r+.04,.128,.365,.045,.022,'lit');
      ball(win,0xffec94,0,.19,r+.042,.064,.095,.02,'lit');
      block(win,0xe79667,0,-.197,r+.055,.24,.056,.085,.017);
    }
  }
  block(palace,0xffc898,0,.97,0,3.85,1.94,.95,.075);
  for(let i=-5;i<=5;i++)block(palace,0xffd4a4,.33*i,2.035,.33,.23,.24,.3,.024);
  turret(0,-.5,.69,3.23,0xd04774);
  cord(palace,gold,.024,[[0,4.5,-.5],[0,5.24,-.5]]);
  cut(palace,0xff4462,0,4.88,-.5,[[0,0],[.68,.19],[0,.34]],.02);
  for(const s of [-1,1]){
    turret(s*1.1,-.34,.39,2.73,0x6c57af);
    turret(s*1.87,.19,.53,2.28,0x497fc4);
    for(let i=0;i<3;i++)ball(set,[0x72c4b8,0x52b3ac,0x348893][i],s*(3.8+i*2.8),-.1,-5.6+i*.3,2.6,1.85+i*.37,1);
  }
  for(const [x,y,z,r] of [[-4.2,3.49,-5.33,.9],[3.65,2.91,-5.7,.63],[-7.65,4.86,-5.7,.86],[7.7,3.54,-5.2,.9]]){
    const cloud=group(set,x,y,z);
    for(const [u,w,h] of [[-1.04,.61,.44],[-.5,.57,.67],[.18,.8,.93],[.9,.61,.5]])
      ball(cloud,0xfff1db,u*r,r*h*.48,0,w*r,h*r*.78,.38);
    ball(cloud,0xffecd6,0,0,0,r*1.48,r*.32,.39);
  }
  // Moon mobile.
  const moon=group(set,4.36,4.8,-5.29);
  cord(moon,0xffd580,.013,[[0,.7,0],[0,4,0]]);
  ball(moon,0xffce53,0,0,0,.81,.81,.28);
  for(const s of [-1,1]){
    cord(moon,0x91412d,.028,[[s*.12,.06,.277],[s*.22,.005,.275],[s*.31,.058,.257]]);
    ball(moon,0xff8062,s*.4,-.11,.25,.12,.063,.025);
  }
  cord(moon,0x91412d,.018,[[-.088,-.125,.28],[0,-.18,.28],[.088,-.125,.28]]);
  for(let i=0;i<29;i++){
    const x=-10+i*.73,h=.45+rand()*.6+Math.abs(x)*.064;
    ball(set,[0x15726e,0x2ba486,0x4fbd91,0x3d9781][i%4],x,0,-3.25,.92,h,.67);
    if(i%2===0)petal(set,i%4?ivory:0xff98a0,x,h*.67,-2.74,.13);
  }
  bake(set,false,false);
}
function velvet(scene){
  const wings=group(scene);
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      const x=s*(6.84+i*.37);
      const points=[[x,.04,.06],[x-s*.17,1,.05],[x+s*.02,2.45,-.04],[x-s*.77,4.43,0],[x-s*1.5,7,0]];
      cord(wings,i%2?0x9f1231:0xbf1635,.41,points,'soft',24);
    }
    for(let i=0;i<3;i++)cord(wings,i===1?0xe58c2b:gold,.065,[[s*6.51,2.24+i*.104,.08],[s*6.6,2.06+i*.104,.45],[s*7.66,1.84+i*.104,.59],[s*10,2.35+i*.104,.62]],'gold');
    cord(wings,gold,.045,[[s*6.55,2.22,.43],[s*6.26,1.94,.49],[s*6.3,1.53,.51]],'gold');
    drum(wings,gold,s*6.3,1.35,.5,.07,.19,.44,'gold');
    ball(wings,butter,s*6.3,1.58,.5,.125,.125,.125,'gold');
    for(let i=-2;i<=2;i++)cord(wings,0xe79029,.021,[[s*6.3+i*.03,1.45,.607],[s*6.3+i*.065,1.12,.64]]);
  }
  // The scallops are full ellipsoids with a heavy cord along each lower edge.
  for(let layer=0;layer<2;layer++){
    for(let i=-2;i<=2;i++){
      const x=i*5.55, y=6.98-Math.abs(i)*.78+layer*.34,z=.03+layer*.45;
      const w=3.66,h=1.99;
      ball(wings,layer?0xd4243e:0x981431,x,y,z,w,h,.82,'soft',40);
      const edge=[];
      for(let j=-17;j<=17;j++){
        const a=j*.071;
        edge.push([x+w*.987*sin(a),y-h*.986*cos(a),z+.164]);
        if(j%2===0&&!layer)ball(wings,butter,x+w*.988*sin(a),y-h*.986*cos(a)-.078,z+.148,.051,.066,.051,'gold');
      }
      cord(wings,layer?0xffaa2e:0xe4831c,layer?.044:.057,edge,'gold',40);
    }
  }
  for(const [x,y,r] of [[-5.33,3.54,.34],[-3.52,4.44,.245],[-2.69,3.78,.16],[2.17,4.27,.19],[5.44,3.52,.31],[4.89,4.24,.14]]){
    cord(wings,0xffcf67,.011,[[x,6.2,-.65],[x,y,-.65]]);
    star(wings,gold,x,y,-.6,r).rotation.z=x*.18;
    star(wings,butter,x,y,-.54,r*.72).rotation.z=x*.18;
  }
  bake(wings,false,false);
}
function plank(p,x,z,w,d,i){
  block(p,[0xe88b4f,0xf3a459,0xf4ae66,0xed9a56,0xf0a260][i%5],x,-.092,z,w,.184,d,.022);
  for(let j=0;j<2;j++){
    const a=x+(rand()-.5)*w*.65,b=z+(rand()-.5)*d*.63,len=(rand()+.4)*Math.min(w*.20,.65);
    ball(p,0xd08248,a,.001,b,len,.002,.009,'soft',8);
  }
}
function boards(scene){
  const base=group(scene);
  for(let j=0;j<8;j++)for(let i=-4;i<=4;i++)
    plank(base,i*2.42+(j%2)*.84,-1.393-j*.665,2.416,.66,j+i+5);
  for(const i of [-4,-3,-2,3,4])for(let j=0;j<3;j++)plank(base,i*spacing,-.706+j*.705,spacing-.004,.702,j+i+7);
  for(let i=-4;i<=4;i++)for(let j=0;j<2;j++)plank(base,i*spacing+(j%2)*.95,1.38+j*.647,spacing-.004,.644,j+i+9);
  block(base,0x741b33,0,-.4,2.17,23,.74,.52,.075);
  block(base,0xa34935,0,-.29,2.446,23,.47,.07,.027);
  block(base,0xffc459,0,-.105,2.5,23,.084,.095,.036,'gold');
  block(base,0xffbe52,0,-.678,2.456,23,.085,.073,.027,'gold');
  for(let i=-13;i<=13;i++){
    const x=i*spacing/4;
    ball(base,0x883024,x,-.392,2.467,.145,.145,.043);
    ball(base,gold,x,-.384,2.517,.121,.121,.048,'gold');
    ball(base,0xffed9a,x,-.374,2.544,.095,.095,.06,'lit');
    ball(base,0xfffee8,x,-.356,2.584,.066,.066,.026,'lit');
  }
  block(base,0x531831,0,-1.81,-1.53,25,3,.26,.06);
  for(let i=-22;i<=22;i++)ball(base,i%2?0x891d3a:0x6e1935,i*.48,-2,-1.25,.39,2,.33,'soft',10);
  block(base,0x95213e,0,-3.78,1.5,27,1.62,3.6,.06);
  block(base,0xffbe55,0,-3.045,3.32,27,.08,.086,.033,'gold');
  for(let i=-4;i<=4;i++){
    const x=(i+.5)*spacing;
    block(base,0x86322c,x,-1.82,1.94,.14,2.38,.48,.042);
    block(base,0xe5873b,x,-1.82,2.19,.057,2.38,.049,.017);
    for(const y of [-.83,-2.87])block(base,gold,x,y,1.95,.26,.15,.61,.05,'gold');
  }
  bake(base,false,true);
}
function door(scene,x){
  const pair=[];
  for(const s of [-1,1]){
    const hinge=group(scene,x+s*spacing/2,0,0);
    const c=-s*spacing/4;
    for(let j=0;j<3;j++)plank(hinge,c,-.706+j*.705,spacing/2-.009,.701,3-j);
    for(const z of [-.95,.95])block(hinge,0x925032,c,-.103,z,1.19,.18,.083,.017);
    for(const z of [-.74,.74]){
      block(hinge,0xa35628,-s*.137,.009,z,.243,.025,.229,.012,'gold');
      ball(hinge,butter,-s*.14,.034,z,.046,.018,.046,'gold');
    }
    bake(hinge,false,true);
    pair.push(hinge);
  }
  return pair;
}
function lever(scene,x){
  const base=group(scene,x,0,1.85);
  block(base,0x722b34,0,.028,0,.98,.18,.85,.09);
  block(base,gold,0,.113,0,.938,.162,.786,.08,'gold');
  block(base,0x963e2c,0,.193,0,.77,.077,.67,.035);
  block(base,0x411932,0,.23,0,.244,.052,.63,.026);
  for(const s of [-1,1]){
    block(base,0xeb8925,s*.24,.227,0,.21,.21,.33,.063,'gold');
    ball(base,butter,s*.338,.234,0,.043,.085,.085,'gold');
  }
  block(base,0x76243b,0,-.338,.684,.89,.588,.126,.06);
  block(base,0xd43938,0,-.315,.75,.78,.515,.071,.035);
  cut(base,0xfff5c8,0,-.304,.801,[[-.208,.119],[0,-.012],[.208,.119],[.208,.017],[0,-.128],[-.208,.017]],.025,.031,'lit');
  bake(base,false,true);
  const arm=group(scene,x,.23,1.85);
  drum(arm,0xffca64,0,.29,0,.08,.092,.625,'gold');
  drum(arm,0x9c3823,0,.493,0,.135,.115,.1,'gold');
  ball(arm,0xef1f36,0,.724,0,.326,.323,.326,'gloss',26);
  ball(arm,0xffb9a0,-.11,.866,.261,.073,.041,.021,'lit').rotation.z=.6;
  bake(arm);
  return {arm,base};
}
function pillow(scene,x,color){
  const g=group(scene,x,-2.61,1.48);
  block(g,color,0,0,0,2.06,.693,1.67,.34);
  ball(g,color,0,.21,.04,.92,.236,.69);
  const edge=[[-.78,0,.84],[0,-.012,.85],[.78,0,.84],[1.03,.012,.59],[1.032,0,0],[1.01,.026,-.64],[.7,.037,-.831],[-.74,.037,-.831],[-1,.026,-.64],[-1.032,0,0],[-1.03,.012,.59],[-.78,0,.84]];
  cord(g,ivory,.025,edge);
  for(const s of [-1,1]){
    ball(g,ivory,.96*s,.057,.722,.092);
    for(let i=1;i<=3;i++)ball(g,ivory,.196*i*s,-.126,.814,.046,.019,.02);
  }
  star(g,butter,0,-.025,.864,.139);
  return bake(g,false,true);
}
