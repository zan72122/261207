'use strict';
// Build colored, indexed parts once. Every rigid assembly shares a draw call.
const T = THREE, PI = Math.PI, TAU = PI * 2, {cos,sin,sqrt,abs,min,max,hypot} = Math;
const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
const clamp = (x,lo=-1,hi=1) => max(lo,min(hi,x));
const mix = (a,b,u) => a+(b-a)*u;
const rnd = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const ivory = 0xfff8e5, cream = 0xfff0bc, pink = 0xff86a9, punch = 0xf03360,
  jam = 0xc22a53, gold = 0xffb439, leaf = 0x149078, mint = 0x55d699, navy = 0x29365b;
const porcelain = new T.MeshPhongMaterial({vertexColors:true,specular:0x24202a,shininess:24});
const shapes = new Map();
function cached(key, factory) {
  if (!shapes.has(key)) shapes.set(key,factory());
  return shapes.get(key);
}
const block = new T.BoxGeometry();
function turn(rx,ry,rz) {
  return new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
}
function frame(x=0,y=0,z=0,q=turn(0,0,0),sx=1,sy=1,sz=1) {
  return new T.Matrix4().compose(V(x,y,z),q,V(sx,sy,sz));
}
class Batch {
  constructor() {
    this.p=[]; this.n=[]; this.c=[]; this.i=[];
    this.mat=new T.Matrix4();
  }
  at(x,y,z,rot,draw,s=1) {
    const old=this.mat;
    this.mat=old.clone().multiply(frame(x,y,z,typeof rot==='number'?turn(0,rot,0):turn(...rot),s,s,s));
    draw(this);
    this.mat=old;
  }
  add(g,color,x,y,z,w=1,h=1,d=1,q) {
    const m=this.mat.clone().multiply(frame(x,y,z,q,w,h,d));
    const nm=new T.Matrix3().getNormalMatrix(m);
    const {position,normal,color:rgb}=g.attributes;
    const v=V(), col=new T.Color(color), base=this.p.length/3;
    for(let i=0;i<position.count;i++) {
      v.fromBufferAttribute(position,i).applyMatrix4(m);
      this.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,i).applyNormalMatrix(nm);
      this.n.push(v.x,v.y,v.z);
      const k=.935+.065*v.y;
      if(rgb) this.c.push(rgb.getX(i),rgb.getY(i),rgb.getZ(i));
      else this.c.push(col.r*k,col.g*k,col.b*k);
    }
    if(g.index) for(const i of g.index.array) this.i.push(base+i);
    else for(let i=0;i<position.count;i++) this.i.push(base+i);
  }
  ball(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,n=8) {
    this.add(cached('b'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.55)))),c,x,y,z,w,h,d,turn(rx,ry,rz));
  }
  box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    this.add(block,c,x,y,z,w,h,d,turn(rx,ry,rz));
  }
  cyl(c,x,y,z,t,b,h,n=24,depth=1) {
    this.add(cached('c'+[t/b,n],()=>new T.CylinderGeometry(t/b,1,1,n)),c,x,y,z,b,h,b*depth);
  }
  rod(c,p,r,w,end=w,n=8) {
    const a=V(...p), b=V(...r), v=b.clone().sub(a);
    const mid=a.add(b).multiplyScalar(.5);
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize());
    this.add(cached('r'+[end/w,n],()=>new T.CylinderGeometry(end/w,1,1,n)),c,mid.x,mid.y,mid.z,w,v.length(),w,q);
  }
  ring(c,x,y,z,r,t,rx=0,ry=0,rz=0,n=36,depth=1) {
    this.add(cached('t'+[r,t,n],()=>new T.TorusGeometry(r,t,7,n)),c,x,y,z,1,depth,1,turn(rx,ry,rz));
  }
  curve(c,pts,r,n=18) {
    this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),n,r,6,false),c,0,0,0);
  }
  heart(c,x,y,z,s,rz=0) {
    const g=cached('heart',()=>{
      const a=new T.Shape();
      a.moveTo(0,-.93);
      a.bezierCurveTo(-.33,-.57,-1,.01,-1,.46);
      a.bezierCurveTo(-1,1.13,-.29,1.19,0,.69);
      a.bezierCurveTo(.29,1.19,1,1.13,1,.46);
      a.bezierCurveTo(1,.01,.33,-.57,0,-.93);
      return new T.ExtrudeGeometry(a,{depth:.21,bevelSize:.105,bevelThickness:.16,bevelSegments:3,curveSegments:8}).translate(0,-.04,-.105);
    });
    this.add(g,c,x,y,z,s,s,s,turn(-.23,0,rz));
  }
  geometry() {
    const g=new T.BufferGeometry();
    for(const [key,arr] of [['position',this.p],['normal',this.n],['color',this.c]])
      g.setAttribute(key,new T.Float32BufferAttribute(arr,3));
    g.setIndex(this.i);
    return g;
  }
  mesh(mat=porcelain) {
    const mesh=new T.Mesh(this.geometry(),mat);
    mesh.castShadow=mesh.receiveShadow=true;
    return mesh;
  }
}
function build(fn) {
  const b=new Batch();
  fn(b);
  return b.mesh();
}
function flower(b,x,y,z,r,col,angle=0) {
  b.at(x,y,z,[-.48,0,angle],()=>{
    for(let i=0;i<5;i++){
      const u=i*TAU/5;
      b.ball(col,.56*r*sin(u),.56*r*cos(u),0,.47*r,.54*r,.34*r,0,0,-u,7);
    }
    b.ball(gold,0,0,.22*r,r*.42,r*.42,r*.42,0,0,0,6);
  });
}
function bouquet(b,x,y,z,s) {
  b.at(x,y,z,0,()=>{
    for(let i=0;i<7;i++){
      const u=i*TAU/7;
      b.ball(i%2?leaf:mint,sin(u)*.24,cos(u)*.19,0,.084,.25,.076,0,0,-u,7);
    }
    flower(b,-.19,.07,.07,.19,ivory);
    flower(b,.16,.11,.09,.18,pink,1);
    flower(b,.02,-.09,.17,.18,punch,.5);
  },s);
}
function bow(b,x,y,z,s,c=punch) {
  b.at(x,y,z,0,()=>{
    for(const d of [-1,1]) {
      b.ball(c,d*.56,0,0,.53,.41,.23,0,0,d*.27);
      b.box(c,d*.38,-.52,-.04,.33,1.02,.125,0,0,d*.55);
    }
    b.ball(gold,0,0,.18,.27);
  },s);
}
function berry(b,x,y,z,s,a) {
  b.at(x,y,z,[.23,a,.05],()=>{
    b.ball(0xfa2342,0,.21,0,.235,.296,.235,0,0,0,14);
    b.ball(0xfc3149,0,.315,0,.19,.235,.19);
    for(let i=0;i<6;i++){
      const u=i*TAU/6;
      b.ball(leaf,.13*sin(u),.044,.13*cos(u),.084,.037,.21,0,u,0,7);
      for(let j=0;j<2;j++) {
        const t=u+.5*j,r=j?.194:.236;
        b.ball(0xffcf78,r*sin(t),.19+.15*j,r*cos(t),.016,.028,.016,0,0,0,5);
      }
    }
  },s);
}
const tiers = [[0,1.1,2.12],[1.1,2.06,1.57],[2.06,2.94,1.03]];
function makeCake(b) {
  b.cyl(gold,0,.06,0,2.38,2.3,.12,80);
  b.cyl(ivory,0,.127,0,2.32,2.37,.05,80);
  for(const [i,[lo,hi,r]] of tiers.entries()){
    const bottom=lo+(i?0:.15);
    b.cyl(i===1?0xffafbf:0xffdbcd,0,(bottom+hi)/2,0,r,r,hi-bottom,72);
    b.cyl(punch,0,bottom+.176,0,r+.015,r+.015,.145,72);
    b.ring(gold,0,bottom+.259,0,r+.014,.019,PI/2,0,0,72);
    b.cyl(ivory,0,hi-.125,0,r-.018,r+.058,.25,72);
    b.ring(ivory,0,hi-.058,0,r-.02,.078,PI/2,0,0,72);
    const n=24-i*6;
    for(let j=0;j<n;j++){
      const u=TAU*j/n;
      b.at(r*sin(u),hi,r*cos(u),u,()=>{
        b.ball(ivory,0,-.218,-.05,.32,j%2?.148:.254,.114,0,0,0,12);
        b.ball(0xfff5de,0,bottom-hi+.079,.018,.15,.094,.108,0,0,.25);
        b.ball(gold,0,bottom-hi+.32,.018,.044);
      });
      const a=u+PI/n;
      b.ball(ivory,(r+.05)*sin(a),bottom+.068,(r+.05)*cos(a),.105,.073,.102);
    }
    const k=[20,16,12][i];
    for(let j=0;j<k;j++){
      const a=(j+.5)*TAU/k, x=(r-.18)*sin(a),z=(r-.18)*cos(a);
      if(j%2) berry(b,x,hi,z,i===2?.94:1,a);
      else {
        b.ball(ivory,x,hi+.097,z,.208,.145,.208,0,a,0,12);
        b.ball(ivory,x,hi+.185,z,.16,.138,.16,0,a,.32);
        b.ball(ivory,x+.036,hi+.289,z,.087,.107,.085,0,a,-.57);
      }
    }
  }
  b.rod(gold,[0,2.89,0],[0,3.65,0],.042);
  b.heart(gold,0,3.77,0,.519);
  b.heart(punch,0,3.77,.067,.466);
  b.ball(0xffb8c1,-.23,4.02,.16,.111,.054,.031,0,0,.54);
}
const RX=7.4, RZ=6.1, ZPAIR=3.84;
function deck(b) {
  const q=RZ/RX;
  b.cyl(0xbb6a47,0,-.95,0,7.25,6.97,.6,112,q);
  b.cyl(0xffb955,0,-.76,0,7.39,7.28,.28,112,q);
  b.cyl(0xff8091,0,-.41,0,RX,7.36,.54,112,q);
  b.cyl(gold,0,-.146,0,7.48,7.44,.13,112,q);
  b.cyl(ivory,0,-.061,0,RX,RX,.12,112,q);
  b.cyl(0xffdfca,0,-.01,0,6.86,6.86,.04,112,q);
  for(let i=0;i<56;i++){
    const a=i*TAU/56;
    b.at(RX*sin(a),-.18,RZ*cos(a),Math.atan2(q*sin(a),cos(a)),()=>{
      b.ball(ivory,0,-.008,0,.474,.306,.095,0,0,0,12);
      b.ball(gold,0,-.37,.025,.069,.091,.07);
    });
  }
  for(const r of [7.12,6.88,6.66,3.45,3.28]) b.ring(gold,0,.012,0,r,.024,PI/2,0,0,112,r<4?1:q);
  for(let i=0;i<40;i++){
    const a=i*TAU/40;
    b.box(0xffa9a6,5.93*sin(a),.011,5.93*q*cos(a),.33,.018,.33,0,a+PI/4,0);
    b.ball(0xffb281,7*sin(a),.008,7*q*cos(a),.07,.027,.07);
  }
  b.cyl(0xfff1da,0,.016,0,3.43,3.43,.025,96);
  b.box(0xf65779,0,.034,.3,3.48,.035,10.8);
  for(const d of [-1,1]) {
    b.box(cream,d*1.621,.054,.3,.057,.012,10.8);
    for(let j=0;j<12;j++) b.box(0xffc181,d*1.45,.056,j*.923-4.7,.096,.012,.096,0,PI/4,0);
  }
  const rand=rnd(371);
  for(let i=0;i<220;i++){
    const a=rand()*TAU,r=3+rand()*3.56;
    b.ball([ivory,punch,pink,gold][i%4],r*sin(a),.066,r*q*cos(a),.035,.012,.074,0,rand()*6,0,6);
  }
}
function arch(b) {
  for(const x of [-2.55,2.55]){
    b.cyl(gold,x,1.38,-3.93,.079,.116,2.75);
    b.cyl(cream,x,.22,-3.93,.252,.367,.42);
    for(let j=0;j<4;j++) bouquet(b,x+.13*sin(j*2),.55+j*.6,-3.85,.8);
  }
  const pts=[];
  for(let i=0;i<=30;i++){
    const a=i*PI/30, x=2.55*cos(a),y=2.7+2.46*sin(a);
    pts.push([x,y,-3.93]);
    b.ball(i%2?leaf:mint,x,y,-3.91,.24,.20,.2);
    if(i%3===0) bouquet(b,x,y,-3.76,.91);
  }
  b.curve(gold,pts,.125,42);
  for(const d of [-1,1]) b.ring(gold,d*.275,4.27,-3.77,.45,.089,-.16,d*.21,0,32);
}
function knifeModel(b) {
  const p=new T.Shape();
  p.moveTo(0,0);p.quadraticCurveTo(.18,.38,.96,.38);
  p.lineTo(1.85,.38);p.lineTo(1.85,.053);p.lineTo(.38,-.03);p.closePath();
  const blade=new T.ExtrudeGeometry(p,{depth:.068,bevelSize:.024,bevelThickness:.03,bevelSegments:2,curveSegments:12});
  b.add(blade,0xc2e0ee,0,0,0);
  b.box(0xffffff,1.12,.042,.106,1.48,.063,.024,0,0,.051);
  b.box(0x86aac5,1.26,.36,.105,1.19,.046,.02);
  b.box(gold,1.89,.208,.04,.136,.56,.26);
  b.rod(gold,[1.9,.205,.04],[3.38,.205,.04],.12,.127,16);
  b.rod(punch,[2.16,.205,.04],[3.196,.205,.04],.148,.176,16);
  b.ball(gold,3.38,.205,.04,.219);
  b.heart(punch,3.4,.21,.249,.113,-PI/2);
  bow(b,1.995,.168,.231,.23,0xff5588);
}
const dark=0x392039, cherry=0xf44665, lemon=0xffb820, aqua=0x1eaeaf, grape=0x9162dc;
const outfits=[aqua,0xff7673,lemon,grape,0x4291ed,0x23bc85];
function person(b,i,role='guest') {
  const bride=role==='bride', groom=role==='groom', star=bride||groom;
  const femme=bride||(!groom&&i%2===0);
  const skin=star?0xffc596:[0xffcc99,0xcd7754,0xffb581,0xffd49d,0xad5942,0xffc78d,0xe99a63][i%7];
  const hair=bride?0x713324:groom?0x302135:[0x462339,0x612e1f,0xea712f,0x22223d,0x452134,0xdf8d32,0x693024][(i*3)%7];
  const cloth=bride?ivory:groom?navy:outfits[Math.floor(i/2)%6];
  const band=star?punch:(femme?cream:ivory);
  for(const d of [-1,1]){
    b.cyl(cloth,.123*d,.219,0,.107,.087,.27,9);
    b.ball(femme?ivory:navy,.123*d,.113,.039,.121,.094,.16);
  }
  b.cyl(cloth,0,.55,0,.21,femme?.39:.267,.537,16);
  b.ball(cloth,0,.733,0,.26,.146,.228);
  if(femme) {
    b.ring(bride?cream:band,0,.291,0,.364,.039,PI/2,0,0,16);
    b.cyl(bride?0xffb49f:band,0,.623,0,.269,.295,.072,16);
    if(bride) {
      for(let j=0;j<12;j++) b.ball(ivory,.361*sin(j*PI/6),.24,.361*cos(j*PI/6),.114,.162,.115);
      b.ball(0xfff5e7,0,.86,-.31,.547,.731,.264,0,0,0,14);
    }
  } else {
    b.box(ivory,0,.67,.231,.165,.326,.065);
    for(const d of [-1,1]){
      b.ball(groom?0x414f72:band,.117*d,.67,.251,.042,.197,.048,0,0,-d*.41);
      b.ball(star?punch:navy,d*.066,.78,.311,.082,.063,.049,0,0,.25*d);
      b.ball(gold,0,.52+d*.069,.27,.026);
    }
    if (groom) flower(b,.171,.689,.27,.069,ivory);
  }
  b.at(0,1.216,0,[-.207,0,0],()=>{
    b.ball(skin,0,0,0,.457,.43,.433,0,0,0,18);
    b.ball(hair,0,.103,-.077,.492,.434,.442,0,0,0,16);
    for(const d of [-1,1]){
      b.ball(skin,.44*d,-.035,.009,.076,.108,.071);
      b.ball(hair,.4*d,.107,.092,.096,femme?.239:.158,.149,0,0,.217*d);
      b.ball(0x331c33,.165*d,-.025,.401,.039,.067,.029,0,.35*d,0);
      b.ball(ivory,.165*d-.006,.007,.425,.012);
      b.ball(0xfc7a6c,.273*d,-.099,.326,.079,.042,.019,0,.65*d,0);
    }
    b.curve(dark,[[-.06,-.114,.417],[0,-.152,.412],[.06,-.114,.417]],.014,6);
    b.ball(hair,-.166,.305,.273,.303,.129,.144,0,0,.417,14);
    b.ball(hair,.23,.286,.257,.221,.114,.14,0,0,-.53,14);
    if (femme) {
      b.ball(hair,.18,.463,-.126,.249,.236,.236,0,0,0,13);
      if(bride) {
        for(let j=-3;j<=3;j++) flower(b,.124*j,.444-.014*j*j,.217,.091,j%2?ivory:pink,j);
        b.ball(ivory,.404,-.165,.077,.05); b.ball(ivory,-.404,-.165,.077,.05);
      } else flower(b,.344,.264,.281,.148,cloth);
    } else if (groom || i%3===1) {
      b.at(-.05,.467,0,[.03,0,.128],()=>{
        b.cyl(star?navy:cream,0,.023,0,.46,.451,.06,24);
        b.cyl(star?navy:cream,0,.186,0,.316,.29,star?.337:.242,24);
        b.cyl(star?punch:cloth,0,.113,0,.318,.312,.085,24);
        if(star) b.ring(gold,0,.172,0,.309,.024,PI/2);
      });
    }
  });
  if(bride) bouquet(b,0,.658,.47,.66);
}
function arm(b,i,role,d) {
  const star=role!=='guest';
  const cloth=star?(role==='bride'?ivory:navy):outfits[Math.floor(i/2)%6];
  const skin=star?0xffc596:[0xffcc99,0xcd7754,0xffb581,0xffd49d,0xad5942,0xffc78d,0xe99a63][i%7];
  b.rod(cloth,[0,0,0],[.061*d,-.24,.041],.106,.088);
  b.ball(cloth,0,0,0,.106);
  b.ball(skin,.073*d,-.302,.071,.105,.116,.103);
}
function present(b,i) {
  const c=outfits[i%6];
  b.box(c,0,.281,0,.592,.526,.56);
  b.box(c,0,.52,0,.633,.116,.6);
  b.box(cream,0,.307,0,.113,.59,.608);
  b.box(cream,0,.307,0,.642,.59,.115);
  for(const d of [-1,1]) b.ring(gold,d*.106,.677,0,.114,.041,-.26,0,d*.35,12,.69);
}
function banquet(b) {
  b.cyl(gold,0,.141,0,.255,.438,.224,16);
  b.cyl(ivory,0,.465,0,.711,.814,.516,24);
  b.cyl(pink,0,.349,0,.816,.83,.107,24);
  b.cyl(ivory,0,.776,0,.783,.81,.15,24);
  b.ring(gold,0,.849,0,.757,.031,PI/2,0,0,24);
  b.cyl(aqua,0,1,0,.137,.182,.371,12);
  bouquet(b,0,1.24,0,.848);
  for(let i=0;i<4;i++) b.at(0,.86,0,i*PI/2,()=>{
    b.cyl(0xffc671,0,0,.53,.184,.156,.041,12);
    b.cyl(ivory,0,.02,.53,.159,.146,.034,12);
    b.ball(i%2?punch:0xf17c3c,0,.089,.53,.105,.07,.105);
    b.cyl(gold,.301,.14,.288,.021,.034,.276,7);
    b.cyl(0xffb048,.301,.281,.288,.093,.059,.161,10);
  });
}
function balloons(b,d) {
  for(let i=0;i<3;i++){
    const x=(i-1)*.502, y=[2.55,3.05,2.32][i]+d*.092, z=i%2?-.136:.168;
    b.curve(cream,[[0,.24,0],[x*.592,.93,z*.5],[x,y,z]],.016,8);
    const col=[0xff4875,0xffc432,0x60decb][i];
    b.ball(col,x,y,z,.415,.51,.422,0,0,-x*.37,16);
    b.ball(ivory,x-.127,y+.26,z+.286,.064,.098,.046,0,0,-.45);
    b.cyl(col,x,y-.49,z,.024,.08,.116,7);
  }
  b.cyl(gold,0,.197,0,.146,.3,.39);
  bouquet(b,0,.364,0,.98);
}
function palm(b,x,y,z,s,lean) {
  b.at(x,y,z,[0,0,lean],()=>{
    b.rod(0xa85c36,[0,0,0],[0,2.2,0],.138,.071);
    for(let j=0;j<8;j++) {
      b.at(0,2.17,0,j*TAU/8,()=>{
        const h=j%2?.25:.46;
        b.rod(j%2?leaf:mint,[0,0,0],[.023,h,.817],.052,.214,6);
        b.rod(j%2?leaf:mint,[.023,h,.817],[0,h-.452,1.46],.211,.008,6);
      });
    }
    b.ball(0xb86130,.14,2.13,.16,.19);
    b.ball(0xcb7334,-.16,2.02,.15,.18);
  },s);
}
function sandbar(b,x,z,s,d) {
  b.at(x,-1,z,0,()=>{
    b.ball(0xbafffa,0,.024,0,3.26,.083,1.81);
    b.ball(0xffdb93,0,.019,0,3,.477,1.52,0,0,0,18);
    palm(b,-.59,.34,0,1.24,.22*d);
    palm(b,.49,.33,.282,.873,-.31*d);
    for(let j=0;j<5;j++) b.ball(j%2?mint:leaf,cos(1.26*j)*1.09,.486,sin(1.26*j)*.555,.55,.388,.473);
  },s);
}
function boat(b,c) {
  b.ball(ivory,0,.083,0,.964,.28,.36,0,0,0,14);
  b.box(c,0,.296,0,1.418,.119,.396);
  b.rod(0x88504a,[0,0,0],[0,1.85,0],.034);
  for(const k of [-1,1]){
    const s=new T.Shape();
    s.moveTo(.07*k,.47);s.lineTo(.825*k,.47);s.lineTo(.07*k,k>0?1.79:1.43);
    b.add(new T.ExtrudeGeometry(s,{depth:.036,bevelEnabled:false}),k>0?ivory:c,0,0,0);
  }
  b.box(punch,.208,1.862,0,.445,.181,.06);
}
// Intersections of x = a + b*z with an ellipse. The cut face is built in
// tangent space with real sponge layers, jam, pearls and berry cross sections.
function chord(a,b,rx,rz=rx){
  const A=b*b/(rx*rx)+1/(rz*rz), B=a*b/(rx*rx), C=a*a/(rx*rx)-1;
  const h=sqrt(max(0,B*B-A*C))/A;
  return [-B/A-h,-B/A+h];
}
function section(a,b,s){
  const batch=new Batch(), stretch=hypot(1,b);
  function cross(r,rz,y0,y1,isCake){
    const [z1,z2]=chord(a,b,r,rz), mid=(z1+z2)/2, len=(z2-z1)*stretch;
    if (len<.015) return;
    batch.at(a+b*mid,y0,mid,Math.atan(b),()=>{
      const h=y1-y0;
      batch.box(0xfeb962,0,h*.5,0,.022,h,len);
      batch.box(ivory,0,h*.528,0,.036,h*.247,len);
      batch.box(0xf34157,0,h*.4,0,.042,h*.065,len);
      batch.box(ivory,0,h*.94,0,.03,h*.126,len);
      for(let i=-len/2+.298;i<len/2-.148;i+=isCake?.682:.979) {
        batch.ball(jam,0,h*.55,i,.032,h*.143,.138,0,0,0,8);
        batch.ball(0xffaf83,0,h*.53,i,.037,h*.102,.097,0,0,0,8);
      }
    });
  }
  cross(RX,RZ,-1.23,0,false);
  for(const [lo,hi,r] of tiers) cross(r*s,r*s,lo*s+.065,hi*s+.065,true);
  return batch.geometry();
}
function shard(b){
  b.cyl(0xe17a45,0,0,0,.32,.23,.259,5);
  b.cyl(pink,0,.149,0,.32,.32,.099,5);
  b.cyl(ivory,0,.227,0,.33,.321,.092,5);
  b.ball(gold,.123,.28,.061,.068);
}
function broken(b,d) {
  const path=new T.Shape();
  path.moveTo(0,-.98);
  path.bezierCurveTo(.33*d,-.57,d,.01,d,.46);
  path.bezierCurveTo(d,1.13,.29*d,1.19,0,.69);
  for(const [x,y] of [[-.17,.29],[.085,.156],[-.097,-.23],[.11,-.305],[0,-.98]])path.lineTo(x,y);
  b.add(new T.ExtrudeGeometry(path,{depth:.18,bevelSize:.052,bevelThickness:.07,bevelSegments:2,curveSegments:8}),punch,0,0,0);
}
