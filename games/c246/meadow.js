// The ground, hedges and blooms are below and behind the raised game board.
function meadow(scene) {
  const {mesh,oval,group,shade,batch,texture}=Toy;
  const T=THREE;
  const field=group(scene);
  const green=0x87ce63, mint=0x51bd84, sun=0xc9e769, pearl=0xfff9dc;
  const make=(c)=>new T.MeshLambertMaterial({color:c,emissive:0x11140c});
  const foliage=[green,mint,sun,0x49ad78,0x9fdb64].map(make);
  const earth=mesh(field,new T.PlaneGeometry(44,19),make(0x80cf76),0,-2.8,-1.7);
  earth.rotation.x=-Math.PI/2;
  scene.background=texture(4,128,(ctx,w,h)=>{
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#6cdcf8');sky.addColorStop(.33,'#fffec4');
    sky.addColorStop(1,'#98e7ae');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  });
  const orb=new T.SphereGeometry(1,16,11);
  function lump(c,x,y,z,w,h,d,t=0) {
    const o=mesh(field,orb,c,x,y,z);
    o.scale.set(w,h,d); o.rotation.z=t;
    return o;
  }
  const cloud=new T.MeshLambertMaterial({color:0xa2b1b8,emissive:0xb8c4c8});
  for(const [x,y,z] of [[-12,0,-13],[-5,-1.5,-13],[6,-1,-13],[12.5,-.15,-12.5]]) {
    for(let k=-2;k<=2;k++) {
      const r=1.19-.27*Math.abs(k);
      lump(cloud,x+k*.91,y-.45-.24*Math.abs(k),z,1.18,r,r*.76);
    }
  }
  for(let k=0;k<15;k++){
    const x=2.36*(k-7);
    const h=2.14+.64*Math.sin(k*5.36);
    lump(foliage[k%2],x,-3.82,-11.25+.65*Math.cos(k*3),2.77,h,2.17);
  }
  for (const s of [-1,1]) {
    for(let i=0;i<17;i++) {
      const z=-10.5+i*1.14;
      const x=s*(10.12+Math.sin(i*6.91)*1.06);
      lump(foliage[i%4],x,-2.49,z,1.29,1.08+.31*Math.cos(i*3),1.35);
      lump(foliage[3],x+s*1.43,-2.19,z+.58,1.6,1.46,1.79);
      lump(foliage[(i+1)%4],x-s*.75,-2.52,z+.27,1.01,.79,1.19);
    }
  }
  const yellow=make(0xffba23), petals=[pearl,0xff9186,0xffda53,0xfffbe9].map(make);
  function flower(x,y,z,r,kind) {
    const center=new T.Vector3(x,y,z), up=new T.Vector3(0,.77,-.64);
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3+x;
      const v=up.clone().multiplyScalar(.64*r*Math.sin(a));v.x=r*.64*Math.cos(a);
      const p=center.clone().add(v);
      const o=lump(petals[kind],p.x,p.y,p.z,r*.36,r*.48,r*.26);
      o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
    }
    lump(yellow,x,y+.08,z+.1,.41*r,.39*r,.4*r);
    for(const side of [-1,1]) lump(foliage[3],x+side*r*.78,y-.21,z+.55*r,.41*r,.87*r,.33*r,-side*1.07);
  }
  for(const [x,y,z,r,k] of [[-9.86,-1.18,-7.46,.63,0],[-8.91,-1.44,-6.65,.36,2],
    [-9.2,-1.3,-2.82,.45,1],[-8.62,-1.21,1.58,.58,3],[-8.62,-1.26,4.95,.68,2],
    [-8.01,-1.58,5.67,.4,3],[9.69,-1.12,-8.39,.49,2],[9.05,-1.3,-5.85,.58,1],
    [9.01,-1.39,-2.44,.69,0],[9.76,-1.28,-1.62,.48,2],[8.2,-1.37,2.12,.43,3],
    [8.42,-1.4,5.34,.62,1],[7.68,-1.64,5.8,.34,3]]) flower(x,y,z,r,k);
  for(let k=0;k<95;k++){
    const s=k%2?1:-1,x=s*(8.1+1.45*Math.sin(k*51)),z=7.85*Math.cos(k*99)-2.3;
    lump(petals[k%4],x,-1.5,z,.09,.1,.1);
  }
  batch(field); field.traverse(o=>{o.castShadow=o.receiveShadow=false;});
  shade(scene,0,.43,12,9.6,.68,-2.76,0x20542e);
}
