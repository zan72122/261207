'use strict';
const T=THREE,V=T.Vector3, col=c=>new T.Color(c);
const materials=new Map(), shapes=new Map();
function geometry(key,create){
  if(!shapes.has(key)) shapes.set(key,create());
  return shapes.get(key);
}
const lit=new T.MeshPhongMaterial({vertexColors:true,specular:0x191621,shininess:18});
function material(c) {
  if(typeof c==='object')return c;
  if(!materials.has(c)) materials.set(c,new T.MeshPhongMaterial({color:c,specular:0x151319,shininess:16}));
  return materials.get(c);
}
function at(p,m,x,y,z) { p.add(m); m.position.set(x,y,z); return m; }
function group(p,x=0,y=0,z=0) {return at(p,new T.Group(),x,y,z);}
function mesh(p,geo,c,x,y,z){
  const m=at(p,new T.Mesh(geo,material(c)),x,y,z);
  m.castShadow=m.receiveShadow=true;
  return m;
}
function ball(p,c,x,y,z,a,b=a,d=a,n=16) {
  const m=mesh(p,geometry('s'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.7))),c,x,y,z);
  m.scale.set(a,b,d); return m;
}
function box(p,c,x,y,z,w,h,d,r=0){
  const geo=geometry(['b',w,h,d,r].join(),()=>{
    const seg=r?4:1;
    const geo=new T.BoxGeometry(w,h,d,seg,seg,seg);
    if(!r)return geo;
    const pos=geo.attributes.position, norm=geo.attributes.normal, v=new V(),u=new V();
    const rim=new V(w/2-r,h/2-r,d/2-r),low=rim.clone().negate();
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i);
      u.copy(v).clamp(low,rim);
      v.sub(u).normalize(); norm.setXYZ(i,v.x,v.y,v.z);
      u.addScaledVector(v,r);pos.setXYZ(i,u.x,u.y,u.z);
    }
    return geo;
  });
  return mesh(p,geo,c,x,y,z);
}
function cyl(p,c,x,y,z,r,h,base=r,n=18){
  return mesh(p,geometry(['c',r,h,base,n].join(),()=>new T.CylinderGeometry(r,base,h,n)),c,x,y,z);
}
function rod(p,c,a,b,r,tr=r,n=10){
  const u=new V(...a),v=new V(...b),mid=u.clone().lerp(v,.5);
  v.sub(u);
  const m=cyl(p,c,mid.x,mid.y,mid.z,tr,v.length(),r,n);
  m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());
  return m;
}
function torus(p,c,x,y,z,r,t,n=28) {
  return mesh(p,geometry(['t',r,t,n].join(),()=>new T.TorusGeometry(r,t,9,n)),c,x,y,z);
}
// Bake rigid assemblies once. Movable joints keep a separate local transform.
function bake(p,mat=lit){
  const g=new T.BufferGeometry(),data=[],normal=[],rgb=[],ix=[];
  const v=new V(),rot=new T.Matrix3();
  let base=0;
  function visit(o,parent){
    o.updateMatrix();const matrix=new T.Matrix4().multiplyMatrices(parent,o.matrix);
    if(o.isMesh){
      const geo=o.geometry,{position,normal:n,color}=geo.attributes;
      const color0=o.material.color;
      rot.getNormalMatrix(matrix);
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).applyMatrix4(matrix);data.push(v.x,v.y,v.z);
        v.fromBufferAttribute(n,i).applyNormalMatrix(rot);normal.push(v.x,v.y,v.z);
        if(color)rgb.push(color.getX(i),color.getY(i),color.getZ(i));
        else rgb.push(color0.r,color0.g,color0.b);
      }
      const index=geo.index;
      for(let i=0;i<(index?index.count:position.count);i++)ix.push(base+(index?index.getX(i):i));
      base+=position.count;
    }
    for(const child of o.children)visit(child,matrix);
  }
  const id=new T.Matrix4();
  for(const o of p.children)visit(o,id);
  g.setAttribute('position',new T.Float32BufferAttribute(data,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(ix);
  p.clear();return mesh(p,g,mat,0,0,0);
}
function rng(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
const cream=0xfff4cf,orange=0xff8308,leaf=0x469634,choc=0x532821,
      wood=0xbb5c29,honey=0xffb13b,milk=0xfff6de,red=0xe84923,seaBlue=0x1688bd;
function sprout(p,x,y,z,s){
  const g=group(p,x,y,z);g.scale.setScalar(s);
  rod(g,0x478435,[0,-.02,0],[.015,.095,0],.026,.019);
  ball(g,0x48972b,.086,.076,0,.114,.035,.059,10).rotation.z=.46;
  ball(g,0x7dbd32,-.05,.057,.017,.078,.027,.048,9).rotation.z=-.25;
  return g;
}
function fruitGeo(i){
  const g=new T.Group();
  ball(g,[0xff8505,0xff9e05,0xff7304,0xffab08][i],0,0,0,.222,.207,.222,16);
  sprout(g,0,.178,0,i%2?.74:.91);
  return bake(g).geometry;
}
function logo(p,x,y,z,r){
  ball(p,milk,x,y,z,r,r,.035,28);
  ball(p,orange,x,y-r*.11,z+.029,r*.63,r*.53,.038);
  ball(p,leaf,x+r*.18,y+r*.48,z+.038,r*.35,r*.13,.034).rotation.z=.46;
  ball(p,0xffe483,x-r*.28,y+r*.06,z+.065,r*.115,r*.095,.011,10);
}
function cartMesh(scene){
  const cart=group(scene), g=group(cart);
  box(g,0x843b22,0,.766,0,2.45,.18,1.94,.06);
  for(let s of [-1,1]){
    for(let i=0;i<3;i++)
      box(g,i===1?0xe74022:0xf25625,0,.88+i*.2,.937*s,2.42,.193,.121,.037);
    for(let i=0;i<3;i++)box(g,red,s*1.15,.88+i*.2,0,.128,.19,1.82,.03);
    box(g,0xffbc52,0,1.41,s*.947,2.51,.107,.165,.038);
    box(g,0xffbc52,1.18*s,1.41,0,.158,.105,1.88,.04);
    for(let side of [-1,1]){
      box(g,0xff962c,.992*s,1.105,.999*side,.145,.66,.083,.022);
      for(let h of [.89,1.31])ball(g,cream,.992*s,h,1.043*side,.034,.034,.021,9);
    }
    rod(g,0x693521,[s*.82,.464,-1.01],[s*.82,.464,1.01],.075);
  }
  // The two hinged shafts can pivot independently of the axle on a bump.
  cart.shafts=[-1,1].map(sign=>{
    const shaft=group(scene);
    cyl(shaft,wood,0,.48,0,.073,.96);
    cyl(shaft,0xf8ab4c,0,.945,0,.085,.26);
    bake(shaft);
    return {shaft,sign};
  });
  logo(g,0,1.108,1.018,.307);
  bake(g);
  cart.wheels=[];
  for(let s of [-1,1])for(let d of [-1,1]){
    const w=group(cart,s*.82,.466,d*.977);
    torus(w,0x52302b,0,0,0,.37,.099);
    torus(w,0xffb42d,0,0,d*.058,.313,.044);
    for(let i=0;i<4;i++)box(w,honey,0,0,0,.08,.645,.099,.019).rotation.z=i*PI/4;
    rod(w,0xd6541a,[0,0,-.115],[0,0,.115],.137,.137,20);
    ball(w,0xffd66a,0,0,d*.122,.09,.09,.046);
    bake(w);cart.wheels.push(w);
  }
  return cart;
}
const positiveY=new V(0,1,0);
function grip(cart,pusher,parked){
  cart.updateMatrixWorld();
  pusher.root.updateMatrixWorld();
  for(let i=0;i<2;i++){
    const {shaft,sign}=cart.shafts[i],hand=pusher.limbs[i].arm;
    const pin=cart.localToWorld(new V(-.96,.721,.59*sign));
    const handle=parked?cart.localToWorld(new V(-2.07,.799,.397*sign)):
                        hand.localToWorld(new V(.616,0,.033*sign));
    shaft.position.copy(pin);
    const delta=handle.sub(pin);
    shaft.scale.y=delta.length();
    shaft.quaternion.setFromUnitVectors(positiveY,delta.normalize());
  }
}
// Face the positive local X axis. Head, arms, feet and pack have their own pivots.
function child(parent,little) {
  const root=group(parent),torso=group(root,0,.62,0);
  const body=group(torso),skin=0xffbb84,hair=0x49241c;
  const suit=little?0xd94925:0x1378ab,shirt=little?0xffc733:milk;
  ball(body,shirt,0,.292,0,.353,.393,.385);
  ball(body,suit,0,.073,0,.347,.276,.416);
  for(let s of [-1,1]){
    ball(body,suit,.182,.33,s*.236,.104,.309,.066).rotation.z=.28;
    ball(body,0xffcb3c,.294,.275,s*.196,.043,.043,.044);
  }
  ball(body,suit,.278,.166,0,.087,.197,.242);
  ball(body,little?0x1dada2:red,0,.551,0,.337,.108,.362);
  if(little){
    cyl(body,0xf7a93c,-.405,.256,0,.331,.474,.249);
    for(let j=0;j<4;j++)cyl(body,0xb8642d,-.405,.07+j*.128,0,.268+.021*j,.026,.268+.021*j);
    cyl(body,0x783522,-.405,.498,0,.302,.015);
    torus(body,honey,-.405,.513,0,.314,.038).rotation.x=PI*.5;
  }else{
    for(let s of [-1,1]) ball(body,red,-.41,.573,s*.094,.251,.053,.103).rotation.z=s*.21;
  }
  bake(body);
  const head=group(torso,0,.944,0),base=group(head);
  ball(base,hair,-.093,.019,0,.498,.489,.559,24);
  ball(base,skin,.074,-.052,0,.485,.452,.53,24);
  const eyes=[];
  for(let s of [-1,1]){
    ball(base,skin,-.038,-.106,.515*s,.11,.129,.094);
    ball(base,0xf87e61,.402,-.183,.356*s,.066,.051,.092).rotation.y=-s*.71;
    ball(base,hair,.075,.102,.457*s,.164,.249,.092).rotation.z=.2;
    const eye=group(head,.515,-.059,.211*s);
    ball(eye,0x331b21,0,0,0,.037,.079,.044);
    ball(eye,0xfff8e8,.031,.03,.004*s,.012);
    bake(eye);eyes.push(eye);
    if(little)ball(base,hair,-.339,-.198,.423*s,.189,.18,.145);
  }
  for(let i=-2;i<=2;i++){
    const lock=ball(base,hair,.44-.034*i*i,.228,.179*i,.121,.155,.146);
    lock.rotation.x=.46;
  }
  ball(base,0xff9f75,.551,-.126,0,.042,.038,.038);
  const smile=mesh(base,new T.TorusGeometry(.078,.013,7,12,PI*.8),choc,.522,-.187,0);
  smile.rotation.order='YXZ';smile.rotation.y=PI/2;smile.rotation.z=PI*1.1;
  const hat=group(base,-.044,.264,0);
  hat.rotation.z=.1;
  const cap=little?0xffc738:0xff7710;
  ball(hat,cap,-.025,.071,0,.574,.399,.617,24);
  ball(hat,cap,little?0:.128,.003,0,little?.702:.69,.066,little?.729:.62,28);
  if(little){
    cyl(hat,0x0da79f,-.02,.103,0,.575,.125,.606,32);
    ball(hat,cream,-.062,.11,.605,.113,.106,.043);
    ball(hat,orange,-.062,.11,.648,.058,.058,.02);
  } else {
    sprout(hat,-.04,.439,0,1.83);
    for(let i=0;i<3;i++)ball(hat,0xffc43c,.12+i*.061,.19+(i%2)*.057,.542-i*.021,.026);
  }
  bake(base);
  const limbs=[];
  for(let s of [-1,1]){
    const arm=group(torso,.016,.399,s*.348);
    ball(arm,shirt,.122,0,s*.027,.206,.151,.147);
    ball(arm,skin,.383,0,s*.028,.244,.119,.124);
    ball(arm,skin,.574,0,s*.03,.143,.14,.137);
    ball(arm,skin,.553,.087,s*.111,.067,.068,.07);
    bake(arm);
    const leg=group(root,0,.646,s*.202);
    ball(leg,suit,0,-.1,0,.175,.234,.183);
    ball(leg,skin,0,-.342,0,.116,.184,.125);
    ball(leg,cream,0,-.421,0,.123,.107,.136);
    ball(leg,little?0x0c9390:red,.054,-.514,0,.216,.122,.155);
    box(leg,0xffdda0,.06,-.603,0,.377,.075,.273,.037);
    bake(leg);limbs.push({arm,leg,s});
  }
  if(little)root.scale.setScalar(.804);
  return {root,torso,head,eyes,limbs,little};
}
function stride(k,dist,speed,time,reach=0,wave=0) {
  const run=clamp(speed/3,0,1),beat=dist*(k.little?5.6:4.3),cycle=sin(beat);
  k.torso.position.y=.626+.015*sin(time*3.1)+.062*run*Math.abs(cycle)-.22*reach;
  k.torso.rotation.z=-(k.little?.04:.17)-run*.093-reach*.64;
  k.head.rotation.z=.054+.03*sin(beat*2)*run;
  k.head.rotation.y=(k.little?-.91:-.72)+.105*sin(time*1.9);
  k.eyes.forEach(e=>e.scale.y=(time+(k.little?.5:0))%3.4<.118?.08:1);
  for(const {leg,arm,s} of k.limbs){
    leg.rotation.z=(run*.832*cycle+.162*(1-run))*s;
    leg.position.y=.646+.11*run*Math.abs(cycle)-.02*run;
    arm.rotation.y=wave?-s*1.36:0;
    arm.rotation.z=wave?.83+sin(time*10+s*.2)*.27:
      k.little?(-1.05-s*cycle*.812*run+reach*.98):.35+.053*sin(time*3);
  }
}
