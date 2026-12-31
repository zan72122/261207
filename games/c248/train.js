'use strict';
function exterior(scene) {
  scene.background = new T.Color(0x81dafa);
  const district = group(scene), clouds = group(scene);
  const pastel=[0xa0cae0,0xc6e4ee,0xffdfbe,0xa2d0df,0xfff2cc];
  const flat=c=>new T.MeshBasicMaterial({color:c});
  const snow=flat(0xfffdf2);
  for(let j=-4;j<=4;j++) {
    const a=j*4.8;
    for(let k=0;k<4;k++) {
      ball(clouds,snow,a+k*.52,3.38+.43*sin(5*j),-10,.82,.25+.48*abs(sin(k*1.5+j)),.6);
    }
  }
  for(let j=-18;j<=18;j++) {
    const a=j*1.18,h=1.65+abs(sin(j*123.35+41))*.98;
    const tower=group(district,a,0,-6.6-cos(4*j));
    box(tower,pastel[(j+20)%5],0,h*.5,0,1.1,h,1);
    box(tower,0xfff6e3,0,h,0,1.15,.09,1.05);
    if (j%3) box(tower,0xc9dee8,.2,h+.12,0,.48,.2,.6);
    for(let i=-1;i<=1;i++)for(let k=0;k<3;k++)
      box(tower,0x7aaac5,i*.29,h-.26-k*.37,.51,.19,.24,.02);
    if(j%4===1) rod(tower,0x899fba,[-.4,h,0],[-.4,h+.65,0],.016);
    for(let k=0;k<3;k++)
      ball(tower,[0x8ecf77,0xb0e584,0x5cbd8b][k],k*.58-.64,1.12+sin(j*4+k)*.28,2,.74,.71,.66).geometry=bead;
  }
  weld(district);
  district.traverse(m=>{m.receiveShadow=m.castShadow=false;});
  const traffic=group(scene);
  for(let j=-3;j<4;j++) {
    box(traffic,0x9ab2bd,6*j,2,-4,.11,5,.11);
    box(traffic,0xb9cbd1,6*j,3.24,-4,1.07,.085,.085);
  }
  for(let y of [3.14,3.25]) box(traffic,0x92abbb,0,y,-4,60,.014,.014);
  weld(traffic);
  return time=>{
    district.position.x=10.62-(time*1.67)%21.24;
    traffic.position.x=3-(time*4.1)%6;
    clouds.position.x=-time*.1%9.6;
  };
}
function train(scene) {
  const frame=group(scene);
  const metal=0xa5bac3, light=0xdde6e6, dark=0x58758a, panel=0xffefd4;
  box(frame,0x96b8bf,0,-.132,0,36,.24,8);
  for(let i=-8;i<=8;i++) {
    box(frame,i%2?0xc9d9d7:0xd6e3df,i*1.12,-.025,.1,1.117,.05,6);
    for(let j=0;j<4;j++)box(frame,0xb3cacb,i*1.12,.002,j*1.18-1.78,1.117,.004,.008);
  }
  for(let z of [-.46,1.68]) {
    box(frame,0xd29b4d,0,.005,z,26,.008,.075);
    box(frame,0xffdd7c,0,.007,z+.024,26,.008,.055);
  }
  box(frame,panel,0,.61,-2.32,26,1.49,.22);
  box(frame,panel,0,4.1,-2.32,26,1.37,.22);
  box(frame,0xfff6df,0,4.59,0,26,.24,6);
  box(frame,0x339698,0,3.51,-2.16,26,.12,.06);
  box(frame,0xffa234,0,3.61,-2.16,26,.039,.06);
  box(frame,0xe0d2bb,0,4.36,-2.12,26,.23,.34,.09);
  box(frame,0xfbf6e7,0,4.37,-1.06,24,.18,.45,.08);
  box(frame,new T.MeshBasicMaterial({color:0xfffbee}),0,4.278,-1.06,24,.04,.38);
  const stops=[],flags=[];
  const windows=[-7.2,-3.6,0,3.6,7.2];
  for(const x of windows) {
    box(frame,panel,x,2.37,-2.32,.33,2.2,.22);
    box(frame,light,x,2.41,-2.135,.045,2.1,.05);
    const cx=x+1.8;
    // Rounded window surrounds with a recessed rubber seal.
    for (const [r,col,z] of [[.105,metal,-2.2],[.045,dark,-2.087]]) {
      const w=1.62-(z+2.2)*.53, bottom=1.38+(z+2.2)*.55, top=3.36-(z+2.2)*.55;
      const curve=group(frame,cx,0,z);
      const points=[];
      for (const [a,b,start] of [[w-.2,top-.2,0],[-w+.2,top-.2,1],[-w+.2,bottom+.2,2],[w-.2,bottom+.2,3]]) {
        for(let i=0;i<=6;i++) {
          const angle=(start+i/6)*pi/2;
          points.push([a+.2*cos(angle),b+.2*sin(angle),0]);
        }
      }
      line(curve,col,points,r,true);
    }
    box(frame,light,cx,1.33,-2,3.51,.11,.39,.045);
    box(frame,metal,cx,3.01,-2.12,3.22,.046,.095);
    box(frame,light,cx,3.04,-2.09,3.22,.023,.09);
    // Miniature illustrated car cards, with no text needed.
    const ad=group(frame,cx,3.958,-2.15);
    box(ad,dark,0,0,0,2.59,.55,.07,.032);
    box(ad,white,0,0,.042,2.54,.50,.04,.018);
    box(ad,0x56b7b5,0,-.02,.07,2.29,.067,.018);
    for(let j=-3;j<=3;j++) {
      ball(ad,navy,j*.34,-.02,.085,.077,.077,.018);
      if (abs(cx)<2) {
        const lamp=ball(scene,coral,cx+j*.34,3.938,-2.034,.065,.065,.023);
        stops.push({lamp,station:j+3});
        // Each completed station adds a physical pennant to the route board.
        if(j>-3) {
          const pennant=group(scene,cx+j*.34,3.94,-2.016);
          rod(pennant,navy,[0,0,0],[0,.204,0],.012);
          badge(pennant,coral,.005,.193,0,[[0,0],[.172,-.06],[0,-.119]],.013,.005);
          weld(pennant);
          flags.push({pennant,station:j+3});
        }
      }
      ball(ad,milk,j*.34,-.02,.105,.042,.042,.013);
      box(ad,0x92a0a5,j*.34,(j%2?.123:-.145),.09,.165,.037,.02);
    }
  }
  for(let s of [-1,1]) {
    const x=s*4.76;
    box(frame,metal,x,1.97,-1.94,2.46,3.99,.16,.075);
    for(let j of [-1,1]) {
      const px=x+j*.581;
      box(frame,0xe4eae6,px,1.97,-1.81,1.14,3.84,.12,.045);
      box(frame,0x269e9c,px,1.37,-1.74,1.12,.21,.026);
      box(frame,0xffb937,px,1.18,-1.74,1.12,.052,.026);
      box(frame,dark,px,2.51,-1.71,.87,1.68,.15,.07);
      box(frame,0x98d7e4,px,2.51,-1.64,.74,1.54,.11,.05);
      box(frame,0xecad37,px-j*.52,1.94,-1.73,.042,3.74,.03);
    }
    box(frame,navy,x,1.98,-1.75,.044,3.79,.04);
    box(frame,metal,x,.027,-1.46,2.44,.06,.69);
    // Grab rails, enamel brackets and seat dividers.
    const a=3.24*s;
    rod(frame,metal,[a,0,-.49],[a,4.49,-.49],.057);
    rod(frame,light,[a-.024,0,-.45],[a-.024,4.49,-.45],.015);
    line(frame,metal,[[a,.55,-.5],[a,1.05,-.52],[a,1.33,-.88],[a,1.38,-1.93]],.051);
    for (const y of [.08,1.11,3.88,4.44]) rod(frame,dark,[a,y-.063,-.49],[a,y+.064,-.49],.073);
    rod(frame,metal,[a,3.9,-2.08],[a,3.9,.2],.055);
    for (const y of [1.2,3.77]) rod(frame,0xffac35,[a,y-.04,-.49],[a,y+.04,-.49],.074);
    box(frame,light,a,.63,-1.24,.11,.95,1.29,.053);
    box(frame,0x48abaf,a,.72,-1.20,.15,.47,1.17,.072);
  }
  box(frame,0x476776,0,.3,-1.48,6.45,.6,1.14,.1);
  box(frame,0xc0ced0,0,.52,-1.39,6.43,.15,1.34,.066);
  box(frame,0x116979,0,.68,-1.43,6.46,.28,1.36,.135);
  box(frame,0x138092,0,1.015,-1.91,6.45,.73,.28,.12);
  for(let j=-3;j<=3;j++) {
    const x=j*.914;
    box(frame,0x25b2b1,x,.726,-1.39,.905,.221,1.29,.104);
    box(frame,0x40bdb7,x,1.088,-1.84,.905,.58,.265,.13).rotation.x=-.096;
    box(frame,0x8bdfcc,x,1.23,-1.71,.865,.042,.028,.012);
    box(frame,0x66d8c7,x,.723,-.746,.875,.028,.018);
  }
  rod(frame,metal,[-13,3.9,0],[13,3.9,0],.064);
  rod(frame,light,[-13,3.924,.05],[13,3.924,.05],.019);
  for (const x of [-2.64,2.64,0]) {
    rod(frame,metal,[x,3.9,0],[x,4.5,0],.043);
    rod(frame,dark,[x-.087,3.9,0],[x+.087,3.9,0],.082);
    rod(frame,metal,[x-.058,3.9,0],[x+.058,3.9,0],.09);
  }
  weld(frame);
  frame.traverse(m=>m.castShadow=false);
  shade(scene,0,.012,-.88,9,2,.44);
  for(const s of [-1,1])shade(scene,3.24*s,.014,-.49,.68,.44);
  return n=>{
    for (const {lamp,station} of stops) lamp.visible=n===station;
    for (const {pennant,station} of flags) pennant.visible=n>=station;
  };
}
function strap(scene,x,main) {
  const joint=group(scene,x,3.90,0), grip=group(joint,0,-.44,0);
  const belt=box(joint,main?0xde5325:0x556a7e,0,-.22,0,main?.205:.142,.49,.085,.038);
  rod(joint,main?0xef5c23:0x4b627a,[-.123,0,0],[.123,0,0],.103);
  const w=main?.86:.28, h=main?.708:.52, r=main?.091:.056;
  const handleColor=main?0xffa20b:milk;
  line(grip,handleColor,[
    [-w*.43,-h,.001],[-w*.88,-h,0],[-w,-h+.088,0],[-w*.94,-h+.224,0],
    [-w*.32,-.057,0],[0,0,0],[w*.32,-.057,0],[w*.94,-h+.224,0],
    [w,-h+.088,0],[w*.88,-h,0],[w*.43,-h,.001]
  ],r,true);
  if(main) {
    line(grip,0xffdf45,[[-.732,-h+.038,.075],[0,-h+.038,.076],[.732,-h+.038,.075]],.023);
    for (let side of [-1,1]) {
      line(grip,0xffdf45,[[side*.282,-.023,.078],[side*.56,-.205,.078],[side*.754,-.37,.078]],.027);
    }
  }
  box(grip,main?0xf55b20:0xd1dee2,0,.064,0,main?.32:.206,.25,main?.24:.17,.052);
  ball(grip,main?0xffdf73:0x71879b,0,.074,main?.122:.091,.043,.043,.019);
  weld(grip);
  joint.traverse(m=>m.castShadow=false);
  return {joint,grip,update(angle,stretch=0) {
    joint.rotation.z=angle;
    belt.scale.y=1+stretch/.49;
    belt.position.y=-.22-stretch*.5;
    grip.position.y=-.44-stretch;
  }};
}
