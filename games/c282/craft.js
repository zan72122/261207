// The aircraft, sling and tipping basket are independent articulated bodies.
const red=0xee301c,scarlet=0xff4427,gold=0xffbd06,ivory=0xfff3ce,navy=0x203149,rubber=0x192138;
const ship=group(),cabin=group(ship,0,2.27,0),hull=group(cabin),sling=group(ship),basket=group(ship),pail=group(basket);
const dx=1.52,dy=1.01,dz=.99;
function skin(h,a,k){let r=sqrt(1-h*h);return [k*dx*r*sin(a),k*dy*h,k*dz*r*cos(a)]}
function patch(from,to,bottom,top,k,tint,seg=46,steps=8){
 let pos=[],face=[],cols=[];
 for(let j=0;j<=steps;j++)for(let i=0;i<=seg;i++){
  const a=from+i*(to-from)/seg,h=bottom+(top-bottom)*j/steps;
  pos.push(...skin(h,a,k));cols.push(...new C(typeof tint==='function'?tint(h,a):tint).toArray());
  if(i&&j){let n=j*(seg+1)+i;face.push(n-seg-2,n-seg-1,n-1,n-seg-1,n,n-1)}
 }
 mesh(hull,geometry(pos,face,cols),0xffffff)
}
oval(hull,red,0,0,0,dx,dy,dz,new T.SphereGeometry(1,48,32));
patch(-pi,pi,-.63,-.39,1.012,ivory);
patch(-pi,pi,-.39,-.31,1.014,gold);
patch(-pi,pi,-.99,-.82,1.012,navy);
const windows=[[-2.98,-1.61],[-1.53,-.625],[-.549,.19]];
for(let [a,b] of windows){
 patch(a-.01,b+.01,-.233,.758,1.03,navy,18);
 patch(a+.036,b-.036,-.169,.691,1.042,h=>new C(0x093456).lerp(new C(0x41c8ed),clamp(h+.21)**2),18);
 patch(a+.045,b-.045,.58,.68,1.045,0x73e2f4,16,2)
}
for(let i=0;i<2;i++){
 const a=-1.21+.138*i;
 patch(a,a+.076,.12+i*.115,.47,1.05,0xb9f3ff,3,2)
}
for(let s of [-1,1]){
 rod(hull,navy,[-.72,-.61,s*.39],[-.78,-1.22,s*.78],.067);
 rod(hull,navy,[.67,-.61,s*.39],[.76,-1.22,s*.78],.067);
 rod(hull,navy,[-1.14,-1.22,s*.78],[1.28,-1.22,s*.78],.084);
 rod(hull,navy,[-1.14,-1.22,s*.78],[-1.43,-1.07,s*.78],.084);
 oval(hull,navy,-1.43,-1.07,s*.78,.084);
 for(let i of [-1,1])rod(hull,gold,[i*.87,-1.22,s*.78],[i*.57,-1.22,s*.78],.092);
}
rod(hull,navy,[-1.4,-.53,0],[-1.54,-.57,0],.21,.18,16);
oval(hull,0xfffaac,-1.55,-.56,0,.09,.161,.16);
oval(hull,navy,.74,.72,0,.71,.29,.53);
oval(hull,scarlet,.61,.82,0,.66,.25,.52);
for(let i=0;i<3;i++)box(hull,navy,.64+.135*i,.57,.62,.068,.22,.1).rotation.z=-.33;
rod(hull,red,[.89,0,0],[3.55,.46,0],.45,.135,14);
rod(hull,ivory,[2.59,.3,0],[2.92,.36,0],.252,.21,14);
oval(hull,red,3.36,.6,0,.245,.89,.12).rotation.z=-.27;
oval(hull,gold,3.57,1.36,0,.175,.171,.116);
oval(hull,red,2.95,.41,0,.28,.084,.89);
rod(hull,navy,[3.46,.56,0],[3.46,.56,.32],.14);
const rear=group(cabin,3.46,.56,.32);
for(let j=0;j<4;j++){
 let g=group(rear);g.rotation.z=j*pi/2;
 oval(g,ivory,0,.37,0,.093,.338,.052,soft);oval(g,red,0,.63,0,.07,.11,.05,soft)
}
oval(rear,gold,0,0,.05,.144,.144,.103);
bake(rear);
rod(hull,navy,[0,.82,0],[0,1.33,0],.16,.09);
rod(hull,gold,[0,1.03,0],[0,1.16,0],.19);
const rotor=group(cabin,0,1.36,0);
for(let i=0;i<4;i++){
 const g=group(rotor);g.rotation.y=pi*i*.5;
 box(g,navy,1.56,0,0,2.97,.048,.18);box(g,gold,2.91,0,0,.28,.052,.19);
 box(g,ivory,2.56,0,0,.135,.052,.19)
}
oval(rotor,red,0,.063,0,.275,.148,.275);
bake(rotor);
const blur=mesh(cabin,new T.RingGeometry(.7,3.04,64),new T.MeshBasicMaterial({color:0xb7edff,transparent:true,opacity:.125,depthWrite:false,side:T.DoubleSide}),0,1.35,0);
blur.rotation.x=-pi/2;
function badge(parent,x,y,z,r){
 let shape=new T.Shape();
 for(let i=0;i<=10;i++){
  let a=i*tau/10,k=i%2?.51:1;shape[i?'lineTo':'moveTo'](r*k*sin(a),r*k*cos(a))
 }
 return mesh(parent,new T.ExtrudeGeometry(shape,{depth:.04,bevelSegments:2,bevelSize:.03,bevelThickness:.03}),gold,x,y,z)
}
const emblem=group(hull,.68,-.013,.91);emblem.rotation.y=.31;
oval(emblem,ivory,0,0,0,.326,.326,.065);
badge(emblem,0,0,.058,.212);
bake(hull,false,0x282022);
const wires=[];
for(let s of [-1,1])for(let z of [-1,1]){
 const m=mesh(sling,new T.CylinderGeometry(.03,.035,1,7),0xe6971f);
 wires.push({s,z,m,top:new V(),bottom:new V()})
}
const upAxis=new V(0,1,0);
const R=1.22;
for(let i=0;i<18;i++){
 const g=new T.CylinderGeometry(R,1,-.001+.88,5,1,true,(i-.5)*tau/18,tau/18);
 mesh(pail,g,i%2?ivory:red,0,-.44,0)
}
rod(pail,0xa43218,[0,-.82,0],[0,-.055,0],.99,1.211,48);
hoop(pail,0x8e431c,0,-.065,0,R,.105);
hoop(pail,gold,0,.02,0,R,.112);
hoop(pail,ivory,0,-.844,0,1,.064);
hoop(pail,red,0,-.91,0,.987,.047);
const logo=group(pail,0,-.439,1.117);logo.rotation.x=-.22;
oval(logo,0x833020,0,0,0,.392,.392,.084);
oval(logo,red,0,0,.04,.363,.363,.083);
badge(logo,0,0,.128,.263);
bake(pail,false,0x171210);
cabin.rotation.y=.28;
const cockpitLight=oval(cabin,new T.MeshBasicMaterial({color:0xfffbdb}),3.59,1.51,0,.075);
function fly(t,x=4.72,y=6.12,load=0,tilt=0,tip=0){
 ship.position.set(x,y,1.48);cabin.rotation.z=tilt;
 basket.rotation.z=tip;
 for(let {s,z,m,top,bottom} of wires){
  top.set(.68*s,-1.22,.77*z).applyQuaternion(cabin.quaternion).add(cabin.position);
  bottom.set(s*1,0,.58*z).applyQuaternion(basket.quaternion);
  if(tip<-.23&&s===1)bottom.copy(top).add(new V(.25*sin(3*t),-.78,.12));
  m.position.copy(top).lerp(bottom,.5);
  bottom.sub(top);m.scale.y=bottom.length();m.quaternion.setFromUnitVectors(upAxis,bottom.normalize())
 }
 rotor.rotation.y=t*14;rear.rotation.z=t*21;
 cockpitLight.visible=sin(t*5)>.2;
}
// A bottle turns over the actual cargo. Its cap is the source of the seasoning.
const shaker=group(ship),powderColor=new T.MeshPhongMaterial({shininess:27});
rod(shaker,powderColor,[0,-.53,0],[0,.4,0],.43,.42,24);
oval(shaker,powderColor,0,.4,0,.42,.183,.42);
hoop(shaker,ivory,0,.34,0,.419,.038);
hoop(shaker,ivory,0,-.36,0,.424,.045);
rod(shaker,0x6386ac,[0,-.72,0],[0,-.49,0],.43,.46,20);
hoop(shaker,0xc0eafe,0,-.68,0,.419,.04);
oval(shaker,ivory,0,0,.419,.302,.302,.052);
badge(shaker,0,0,.476,.166);
const award=group(ship);
badge(award,0,0,0,.52);
for(let s of [-1,1]){
 oval(award,navy,.136*s,.017,.113,.052,.099,.075);
 oval(award,ivory,.136*s-.014,.052,.179,.022)
}
function seasonVisual(){
 const active=outcome==='SERVED';
 shaker.visible=active&&release<.94;
 award.visible=active&&release>1.02;
 if(shaker.visible){
  powderColor.color.set(glazes[flavor]);
  shaker.position.set(-1.57,1.45+.17*sin(release*32),1.32);
  shaker.rotation.z=.88+.17*sin(32*release);
  shaker.scale.setScalar(clamp(min(release*7,(.94-release)*5))*1.25)
 }
 if(award.visible){
  award.position.set(-1.86,1.07+.105*sin(t*4),.65);
  award.rotation.y=sin(t*2)*.42;award.rotation.z=.16*sin(4*t);
  award.scale.setScalar(clamp((release-1.02)*3))
 }
}
