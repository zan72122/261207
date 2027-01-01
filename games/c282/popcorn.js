// Shared kernels and three levels of detail. Batches store an exact integer weight.
function puffGeo(high){
 const p=new T.Group(),g=high?soft:new T.IcosahedronGeometry(1,0);
 if(high)oval(p,0xc77823,0,-.06,0,.62,.77,.63,g);
 const petals=[[-.42,.22,.18,.62],[.33,.4,.05,.59],[.34,-.23,.38,.51],[-.12,-.25,-.38,.64]];
 for(let [x,y,z,r] of petals){
  let m=oval(p,0xfff6d7,x,y,z,r,r*1.06,r,g);
  m.rotation.set(x*4,y,z*3)
 }
 const geo=bake(p).geometry,{position,color}=geo.attributes;
 if(!high)roundNormals(geo,g.attributes.position.count,petals);
 for(let i=0;i<position.count;i++){
  let d=clamp((position.getY(i)+1)/2),ao=.68+.37*d;
  color.setXYZ(i,color.getX(i)*min(1.05,ao+.15),color.getY(i)*ao,color.getZ(i)*ao*ao)
 }
 return geo
}
function roundNormals(g,n,centres){
 const {position,normal}=g.attributes,v=new V(),w=new V();
 for(let i=0;i<position.count;i++){
  const [x,y,z]=centres[Math.floor(i/n)];
  v.fromBufferAttribute(position,i).sub(w.set(x,y,z)).normalize();
  v.lerp(w.fromBufferAttribute(normal,i),.19).normalize();
  normal.setXYZ(i,v.x,v.y,v.z)
 }
}
const chunky=puffGeo(true),lightPuff=puffGeo(false);
const fleck=new T.IcosahedronGeometry(1,0);
const fp=fleck.attributes.position;
for(let i=0;i<fp.count;i++){
 let v=new V().fromBufferAttribute(fp,i);
 v.multiplyScalar(1+.2*sin(v.x*14+v.y*9+v.z*5));fp.setXYZ(i,v.x,v.y,v.z)
}
roundNormals(fleck,fp.count,[[0,0,0]]);
const occlusion=[];
for(let i=0;i<fp.count;i++){
 let u=.5+.5*fp.getY(i);
 occlusion.push(1,.68+.33*u,.33+.63*u)
}
fleck.setAttribute('color',new T.Float32BufferAttribute(occlusion,3));
const goldSeed=new T.SphereGeometry(1,10,8);
const sp=goldSeed.attributes.position;
for(let i=0;i<sp.count;i++){
 let y=sp.getY(i);sp.setXYZ(i,sp.getX(i)*(.85+.29*y),y,sp.getZ(i)*.67)
}
goldSeed.computeVertexNormals();
function batch(geo,n,parent=scene,tint=0xffffff,shine=0){
 const params={vertexColors:!!geo.attributes.color,color:tint};
 const b=new T.InstancedMesh(geo,shine?new T.MeshPhongMaterial({...params,specular:shine,shininess:23}):new T.MeshLambertMaterial(params),n);
 b.frustumCulled=false;b.count=0;
 b.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(b);return b
}
const dummy=new T.Object3D(),ink=new C();
function stamp(b,x,y,z,s,a=0,c=0xffffff){
 const i=b.count++;
 dummy.position.set(x,y,z);dummy.rotation.set(a*.62,a*.93,a);dummy.scale.setScalar(s);dummy.updateMatrix();
 b.setMatrixAt(i,dummy.matrix);b.setColorAt(i,ink.set(c))
}
function upload(...batches){
 for(let b of batches){
  b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true
 }
}
const seeds=batch(goldSeed,240,scene,0xffab03,0xffefa6),cargo=batch(chunky,64,basket);
const poofs=batch(chunky,150),bursts=batch(lightPuff,1600),tiny=batch(fleck,7400);
const tones=[0xffffff,0xfff8d9,0xffe698,0xfff4cf,0xfffdec];
const glazes=[0xffbc37,0xff719d,0x93e66a];
const shelf=batch(lightPuff,1250),crumbs=batch(fleck,5050),toppings=batch(chunky,240);
const stock=rng(9415),cargoSlots=[],earthen=[];
// Internal exposed faces of the bank are also covered by representative grains.
const innerCoat=batch(fleck,1700),crustRandom=rng(8543);
const coating=Array.from({length:620},(_,i)=>({
 a:pi+(i%50-25)*.054+crustRandom()*.046,
 u:.003+.117*crustRandom()**1.36,k:.244+.113*crustRandom(),c:tones[i%tones.length]
}));
for(let i=0;i<60;i++){
 let r=.95*sqrt((i%20)/20),a=i*2.4;
 cargoSlots.push([sin(a)*r,.09+Math.floor(i/20)*.205-.22*r,cos(a)*r,.27+stock()*.08,a])
}
function loadBasket(mass,ratio,flavor){
 cargo.count=0;
 if(mass){
  let n=min(mass,60,Math.ceil(60*ratio));
  for(let i=0;i<n;i++){
   let [x,y,z,s,a]=cargoSlots[i];
   stamp(cargo,x,n===1?.15:y,z,n===1?.49:s,a,flavor<0?tones[i%5]:glazes[flavor])
  }
 }
 upload(cargo)
}
// Bank geometry and its visible coating share the same height function.
// The bins are angular sectors around the vent. The interior grows by deposited mass.
const N=96,M=17,sector=new Float64Array(24);
let bankCount=0,bankChanged=false,profile=0,span=1,deposits=0,prizes=0;
const scatter=Array.from({length:1700},(_,i)=>({
 a:i*2.39996323%tau,u:crustRandom(),s:.155+.107*crustRandom(),c:tones[i%5]
}));
let bank,bankGeo;
{
 let pos=[],faces=[],cols=[];
 for(let i=0;i<N;i++)for(let j=0;j<=M;j++){
  let k=i*(M+1)+j,q=((i+1)%N)*(M+1)+j;
  pos.push(0,0,0);cols.push(1,.86,.5);
  if(j)faces.push(k-1,k,q-1,q-1,k,q)
 }
 bankGeo=geometry(pos,faces,cols);
 bank=mesh(scene,bankGeo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 bank.frustumCulled=false;bank.visible=false
}
function atSector(a){return (Math.floor(a/tau*24)+24)%24}
function bankRadius(a,u){return 3.05+.1*cos(a*8)+span*u*(1+.06*sin(5*a)+.045*cos(9*a))}
function heightAt(a,u,r){
 let i=atSector(a),s=(sector[(i+1)%24]+sector[i]*2+sector[(i+23)%24])*6/max(1,bankCount);
 let bumps=.88+.13*sin(5*a+2*u)+.09*cos(8*a-4*u)+.06*sin(25*a+12*u);
 let h=(.36+5.95*profile)*bumps*clamp(.8+.2*s,.86,1.18);
 // Preserve a sight line across the near rim, even after several huge throws.
 h*=1-.55*clamp((cos(a)-.44)*2)**2;
 return groundY(r,a)+.38+h*sin(pi*Math.pow(u,.65))**.72
}
function deposit(a,mass,flavor=-1,u=stock()){
 bankCount+=mass;bankChanged=true;sector[atSector(a)]+=mass;
 const prize=flavor>=0;
 let e={a,u:prize?.12+u*.3:u,s:.78+stock()*.44,t:stock()*tau,c:prize?glazes[flavor]:tones[deposits%5],prize};
 // Circular sampling keeps the draw budget independent of the number of throws.
 const index=prize?(prizes++%240)+5850:deposits++%5850;
 earthen[index]=e
}
function updateProfile(){
 profile=.51*clamp((Math.log10(bankCount+1)-1.95)/6.05)+.49*clamp((bankCount/1e8)**.38);span=1.37+11*profile**1.64;
 }
function refreshBank(){
 if(!bankChanged)return;bankChanged=false;
 bank.visible=bankCount>360;
 if(bank.visible){
  let {position,color}=bankGeo.attributes;
  for(let i=0;i<N;i++)for(let j=0;j<=M;j++){
   let a=i*tau/N,u=j/M,k=i*(M+1)+j,r=bankRadius(a,u),rim=j===0||j===M;
   let y=heightAt(a,u,r)-(rim?1.2:0),h=rim?.35:.75+.17*sin(k*25);
   position.setXYZ(k,r*sin(a),y,r*cos(a));color.setXYZ(k,h,h*.82,h*.49)
  }
  position.needsUpdate=color.needsUpdate=true;bankGeo.computeVertexNormals()
 }
 shelf.count=crumbs.count=toppings.count=innerCoat.count=0;
 if(profile>.48){
  for(let i=0;i<coating.length*clamp((profile-.48)*2.16);i++){
   let {a,u,k,c}=coating[i],r=bankRadius(a,u);
   stamp(innerCoat,sin(a)*(r-.06),heightAt(a,u,r),cos(a)*(r-.06),k,i,c)
  }
 }else if(bank.visible){
  // While the ring is still thin, split out part of its aggregate surface
  // into individual kernels. Keep their number within the deposited mass.
  const count=max(0,min(bankCount-deposits-prizes,1700-deposits*.62));
  for(let i=0;i<count;i++){
   let {a,u,s,c}=scatter[i],r=bankRadius(a,u);
   stamp(innerCoat,sin(a)*r,heightAt(a,u,r)+.05,cos(a)*r,s,i,c)
  }
 }
 upload(innerCoat);
 earthen.forEach(({a,u,s,t,c,prize})=>{
  let r=bankRadius(a,u),y=heightAt(a,u,r),k=prize?.32:(.213+.156*profile);
  if(!bank.visible)y=groundY(r,a)+.34+.29*sin(pi*u);
  const b=prize?toppings:shelf.count<860?shelf:crumbs;
  stamp(b,sin(a)*r,y+(prize?.29:.035)+.095*cos(t),cos(a)*r,k*s,t,c)
 });
 upload(shelf,crumbs,toppings)
}
function clearBank(){
 bankCount=deposits=prizes=0;earthen.length=0;sector.fill(0);bankChanged=true;updateProfile();refreshBank()
}
