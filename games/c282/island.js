'use strict';
const T=THREE, V=T.Vector3, C=T.Color, pi=Math.PI, tau=pi*2, {sin,cos,abs,max,min,sqrt}=Math;
const clamp=(x,a=0,b=1)=>min(max(x,a),b);
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
const rand=rng(282);
const world=$('world'), renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:false,powerPreference:'high-performance'});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.25,185);
scene.fog=new T.Fog(0xc3f2ff,21,76);
const sun=new T.DirectionalLight(0xffebce,2.28);
sun.position.set(-14,24,10);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:55});
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.045;sun.shadow.bias=-.0003;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
scene.add(sun,new T.HemisphereLight(0xfffcff,0xefbecc,1.82));
const fill=new T.DirectionalLight(0x9deaff,.91);fill.position.set(8,6,-12);scene.add(fill);
function group(parent=scene,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
const mats=new Map();
function mat(c){
 if(c.isMaterial)return c;
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
 return mats.get(c)
}
function mesh(p,g,c,x=0,y=0,z=0){
 const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);return m
}
const round=new T.SphereGeometry(1,20,14),soft=new T.IcosahedronGeometry(1,1),stone=new T.DodecahedronGeometry(1,0),cube=new T.BoxGeometry();
function oval(p,c,x,y,z,a,b=a,d=a,geo=round){
 let m=mesh(p,geo,c,x,y,z);m.scale.set(a,b,d);return m
}
function box(p,c,x,y,z,a,b,d){return oval(p,c,x,y,z,a,b,d,cube)}
function rod(p,c,a,b,r,s=r,n=9){
 let v=new V(...a),u=new V(...b).sub(v),m=mesh(p,new T.CylinderGeometry(s,r,u.length(),n),c);
 m.position.copy(v).addScaledVector(u,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),u.normalize());return m
}
function hoop(p,c,x,y,z,r,t,n=48){
 let m=mesh(p,new T.TorusGeometry(r,t,8,n),c,x,y,z);m.rotation.x=-pi/2;return m
}
function geometry(pos,idx,col){
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(idx)geo.setIndex(idx);
 if(col)geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
 geo.computeVertexNormals();return geo
}
// Bake local transforms and color into a single draw per static group.
function bake(root,cast=false,shine=0){
 let pos=[],col=[],nor=[],idx=[],v=new V(),c=new C(),normal=new T.Matrix3();
 root.updateWorldMatrix(true,true);let inv=root.matrixWorld.clone().invert(),mx=new T.Matrix4();
 root.traverse(m=>{
  if(!m.isMesh)return;
  const g=m.geometry,{position,normal:n,color}=g.attributes,base=pos.length/3;
  mx.multiplyMatrices(inv,m.matrixWorld);normal.getNormalMatrix(mx);
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(mx);pos.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,i).applyNormalMatrix(normal);nor.push(v.x,v.y,v.z);
   c.copy(m.material.color);if(color)c.multiply(new C().fromBufferAttribute(color,i));col.push(c.r,c.g,c.b)
  }
  if(g.index){for(let j of g.index.array)idx.push(j+base)}
  else for(let i=0;i<position.count;i++)idx.push(i+base)
 });
 root.clear();
 const g=new T.BufferGeometry();g.setIndex(idx);
 for(const [k,a] of [['position',pos],['normal',nor],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
 const m=mesh(root,g,shine?new T.MeshPhongMaterial({vertexColors:true,shininess:35,specular:shine}):new T.MeshLambertMaterial({vertexColors:true}));
 m.castShadow=cast;m.receiveShadow=cast;return m
}
const clockUniform={value:0};
function surface(geo,fragmentShader,vertex='',opts={}){
 return mesh(scene,geo,new T.ShaderMaterial({uniforms:{t:clockUniform},vertexShader:`
 uniform float t; varying vec3 p;
 void main(){vec3 v=position; ${vertex}
 p=(modelMatrix*vec4(v,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:'uniform float t; varying vec3 p;\n'+fragmentShader,...opts}))
}
const sky=surface(new T.SphereGeometry(155,24,14),`
void main(){
 vec3 d=normalize(p-cameraPosition);
 vec3 blue=mix(vec3(.74,.966,1.),vec3(.085,.665,.975),smoothstep(-.13,.165,d.y));
 blue+=vec3(.28,.145,.03)*pow(max(0.,dot(d,normalize(vec3(-.6,.24,-1.)))),9.);
 gl_FragColor=vec4(blue,1.);
}`,'',{side:T.BackSide,depthWrite:false});
const sea=surface(new T.PlaneGeometry(182,138,64,60).rotateX(-pi/2),`
void main(){
 vec2 u=p.xz;float r=length(u*vec2(.94,1.04));
 float wave=sin(u.x*2.+sin(u.y*4.)+t)*.5+sin(u.y*8.+u.x*.5+t*1.7)*.32+sin(u.y*18.+t*2.)*.18;
 vec3 c=mix(vec3(.19,.92,.84),vec3(.015,.63,.87),smoothstep(9.,27.,r+wave*2.));
 float shore=sin(7.*r+sin(u.x*3.+t)+t*2.6+wave*.8);
 c=mix(c,vec3(.83,1.,.94),smoothstep(.74,1.,shore)*(1.-smoothstep(10.,12.5,r)));
 float glint=smoothstep(.74,.92,wave)*.94;
 c=mix(c,vec3(.92,1.,1.),glint);
 c=mix(c,vec3(.77,.97,1.),smoothstep(34.,87.,distance(p,cameraPosition)));
 gl_FragColor=vec4(c,1.);
}`,'v.y+=.048*sin(v.z*2.+t*2.+sin(v.x))+.028*cos(v.x*3.+t);');
sea.position.z=-20;
const distant=group(),land=group(),cliffs=group(),trees=group();
function rings(parent,rows,n){
 const a=[],f=[],cols=[];
 for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
  const ang=i*tau/n,[r,y,c]=rows[j](ang,i);a.push(r*sin(ang),y,r*cos(ang));cols.push(...new C(c).toArray());
  const k=n*j+i,q=n*j+(i+1)%n;
  if(j)f.push(k-n,q-n,k,q-n,q,k)
 }
 const g=geometry(a,f,cols);return mesh(parent,g,0xffffff)
}
const hashRock=a=>.35*sin(a*7)+.28*cos(a*11)+.12*sin(a*17);
function islet(parent,x,z,r,h,far=false){
 const g=group(parent,x,0,z);
 const layers=[[-.4,1.07,0xd49052],[.11,1.02,0xfed77b],[.3,.94,0xffea9b],[.38,.895,0x54aa37],[.58,.865,0x87cd38],[.73,.72,0x96d53e],[.79,0,0x7ac62d]];
 rings(g,layers.map(([y,k,c])=>a=>[k*r*(1+.074*hashRock(a)),y*h,c]),far?28:90);
 return g
}
islet(land,0,0,10,1);
function palm(parent,x,y,z,k,turn){
 const p=group(parent,x,y,z);p.rotation.y=turn;p.scale.setScalar(k);
 for(let i=0;i<9;i++){
  const u=i/9,w=(i+1)/9;
  rod(p,i%2?0x9d5027:0xbe7033,[u*u*.68,u*3,0],[w*w*.68,w*3+.06,0],.21-u*.087,.167-u*.085,7)
 }
 const crown=group(p,.68,3,0);
 for(let i=0;i<10;i++){
  const f=group(crown);f.rotation.y=i*2.4;
  const pos=[],faces=[],l=1.4+rand()*.58,up=i<6?.28:.87;
  for(let j=0;j<=10;j++){
   const u=j/10,x=l*u,w=(.019+sin(pi*u)**.7*.41)*(j===7||j===4?.53:1),y=sin(pi*u)*.58+u*(up-.65);
   pos.push(x,y-.6*w,-w,x,y,0,x,y-.65*w,w);
   if(j){let n=j*3;faces.push(n-3,n-2,n,n,n-2,n+1,n-2,n-1,n+1,n+1,n-1,n+2)}
  }
  let leaf=mesh(f,geometry(pos,faces),[0x2b991d,0x63c11e,0x87d21b,0x25a837][i%4]);
  let back=mesh(f,leaf.geometry.clone().scale(1,1,-1),0x167d36);back.geometry.computeVertexNormals()
 }
 for(let i=-1;i<=1;i++)oval(crown,0x8e461e,i*.21,-.12,i===0?.25:0,.19,.23,.19,soft)
}
const palms=[[-7,3.4,1.08,2.65],[-8.1,1.65,.75,-.6],[6.95,3.45,.97,.26],[8.02,1.5,.67,-1.85],[-5.55,6.15,.72,-1.2],[5.6,6.1,.84,2.8],[-7,-2,.95,2.2],[7,-3,.83,0]];
for(let [x,z,k,t] of palms)palm(trees,x,.66,z,k,t);
for(let j=0;j<240;j++){
 let a=rand()*tau,r=6.1+rand()*2.55,x=sin(a)*r,z=cos(a)*r,s=.14+rand()*.36;
 if(j%3===0)oval(land,[0x685458,0x55475c,0xbc8070][j%5%3],x,.78,z,s,s*.81,s*1.3,stone).rotation.y=a;
 else{
  let c=[0x52ac21,0x25933b,0x9ad627,0x309332][j%4];
  oval(trees,c,x,.73,z,s*1.5,s,s*1.4,soft);
  if(j%5===2)for(let i=0;i<4;i++)oval(trees,i%2?0xff4f22:0xffc014,x+cos(i*2)*s,.84+s*.7,z+sin(i*2)*s,.085,.095,.09,stone)
 }
}
for(let [x,z,r,h] of [[-14,-12,3.4,4.5],[16,-16,4.75,5.5],[-26,-21,5,8],[28,-24,5,8],[-28,-3,3,6],[5,-45,7,3],[-24,-47,8,7],[30,-50,6,6],[-9,-35,5,4.5]]){
 const g=islet(distant,x,z,r,.85,true);
 for(let j=0;j<3;j++){
  const b=group(g,(j-1)*r*.47,0,rand()*r*.35),k=r*(j===1?.5:.33),peak=h*(j===1?1:.43+rand()*.34);
  b.rotation.z=(j-1)*.13;
  rings(b,[[0,1.35,0x468898],[.38,.93,0x428193],[.76,.73,0x50999b],[.83,.7,0x379e54],[.91,.64,0x69b935],[1,.34,0x77cc3d],[1.02,0,0x97d742]].map(([y,l,c])=>a=>[k*l*(1+.24*hashRock(a)),y*peak*(1+.078*sin(a*4+j)+.048*sin(a*7)),new C(c).multiplyScalar(.92+.17*cos(a*5))]),15)
 }
 for(let s=0;s<14;s++){
  const a=s*2.4,l=r*(.12+.11*abs(sin(a*4.6)));
  oval(g,[0x259d64,0x58b742,0x9fd944][s%3],sin(a)*r*.65,.48,cos(a)*r*.69,l,l*.81,l,stone);
 }
 palm(g,-r*.52,.52,r*.58,.53,2.8);palm(g,r*.46,.55,r*.64,.67,.5)
}
bake(distant);bake(land,true);bake(trees,true);
const clouds=group();
for(let [x,z,y,s] of [[-24,-40,10,1.45],[26,-51,11,1.8],[1,-64,16,.92],[-50,-62,16,1.1],[48,-48,19,1.4],[-7,-37,7,.6],[13,-37,6,.55]]){
 let g=group(clouds,x,y,z);g.scale.setScalar(s);
 oval(g,0xf9ffff,0,-.5,0,6.8,.91,2.1);
 for(let i=-3;i<=3;i++){
  let r=1.2+rand()*1.3;
  oval(g,0xffffff,i*1.5,1.45-.58*abs(i),rand(),r,r*(1-abs(i)*.14),r)
 }
}
bake(clouds);
// A sloping crater lip exposes the molten surface from the ship's flight path.
const lip=4.63,vent=2.78;
const groundY=(r,a)=>max(.75,lip-.15*min(r,3.6)*cos(a)-max(0,r-3.58)*1.19);
const bands=[[7.22,.71,0x393345],[6.9,.95,0x4a3943],[6.07,1.46,0x4e4050],[5.2,2.18,0x604958],[4.53,3,0x6b4646],[3.94,4.12,0x893934],[3.53,4.66,0xc74923],[2.8,4.65,0xf0520c],[2.57,4.13,0xff9b00]];
const ledge=Array.from({length:68},()=>rand());
let peak=rings(cliffs,bands.map(([r,y,h],j)=>(a,i)=>{
 let f=ledge[i]-.5,d=j<6?.29:.09;
 return [r+(hashRock(a)+f)*d,y+(j>1?f*.28-.15*min(r,3.6)*cos(a):0),new C(h).multiplyScalar(1+f*.47)]
}),68);
peak.geometry=peak.geometry.toNonIndexed();peak.geometry.computeVertexNormals();
for(let i=0;i<115;i++){
 let a=rand()*tau,r=4+rand()*2.95,y=groundY(r,a)-.33,s=.2+rand()*.65;
 if([.21,1.04,-.91,-.31].some(g=>Math.abs(Math.atan2(sin(g-a),cos(g-a)))<.163))y-=.46;
 let rck=oval(cliffs,[0x493948,0x504152,0x664447,0x73484a][i%4],r*sin(a),y,r*cos(a),s,.58*s,s*(1.35+rand()*.65),stone);
 rck.rotation.order='YXZ';rck.rotation.set(.75+rand()*.14,a,rand()*.64)
}
const cuts=[.21,1.04,-.91,1.97,-1.9,2.6,-2.7,-.31];
for(let i=0;i<34;i++){
 let a=tau*i/34,r=3.28+.14*rand(),s=.88+rand()*.25,y=groundY(r,a);
 let gap=cuts.some(b=>abs(Math.atan2(sin(a-b),cos(a-b)))<.105);
 let rock=oval(cliffs,[0x683739,0x71383a,0x83372f,0x763f40][i%4],r*sin(a),y-.18-(gap?.25:0),r*cos(a),.56*s,.5*s,.71,stone);
 rock.rotation.set(rand()*.2,a,.35-rand()*.7,'YXZ')
}
bake(cliffs,true);
const noise=`
float hash(vec2 q){vec3 f=fract(q.xyx*vec3(.1031,.103,.0973));f+=dot(f,f.yzx+33.33);return fract((f.x+f.y)*f.z);}
float noise(vec2 st){vec2 f=fract(st),i=floor(st);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}`;
const lava=surface(new T.CircleGeometry(2.98,72).rotateX(-pi/2),noise+`
void main(){
 vec2 q=p.xz;
 float r=length(q),s=noise(q*1.8+vec2(t*.36,0.))+.36*noise(q*3.7-t*.48);
 float k=sin(r*6.8-t*3.+s*4.);
 float h=1.-smoothstep(0.,3.06,r)+.32*k+.27*s;
 vec3 c=mix(vec3(1.,.16,.01),vec3(1.,.64,.01),smoothstep(.03,.68,h));
 c=mix(c,vec3(1.,1.,.56),smoothstep(.68,1.37,h));
 c+=vec3(.0,.21,.035)*smoothstep(.76,.93,s);
 gl_FragColor=vec4(c,1.);
}`,'v.y-=v.z*.15;');
lava.position.y=lip;
for(let j=0;j<cuts.length;j++){
 let start=cuts[j],a=start,v=[],f=[],width=.15+rand()*.19;
 for(let i=0;i<=32;i++){
  let u=i/32,r=2.46+u*(j===7?2.4:j===0?4.45:3.5+rand()*.03);
  a=start+.055*sin(u*9)+.047*sin(u*16)*u;
  let w=width*(1.08-u*.51+.18*sin(20*u));
  for(let n=-1;n<=1;n++){
   let b=a+n*w/r;
   v.push(sin(b)*r,groundY(r,b)+.045+.1*sin(pi*u)+.18*Math.exp(-(((r-3.38)*3)**2))-.073*abs(n)+.06,r*cos(b))
  }
  if(i){let n=i*3;f.push(n-3,n,n-2,n-2,n,n+1,n+1,n+2,n-1,n-2,n+1,n-1)}
 }
 surface(geometry(v,f),noise+`
 void main(){float r=length(p.xz);float s=noise(vec2(3.*p.x+r,r*4.-t*3.));
 float g=.5+.32*sin(r*11.-t*4.+s)+s*.48;
 gl_FragColor=vec4(1.,.18+g*.55,.022,1.);
 }`,'',{side:T.DoubleSide})
}
const sparks=new T.InstancedMesh(stone,new T.MeshBasicMaterial(),45);
sparks.frustumCulled=false;scene.add(sparks);
const embers=Array.from({length:45},(_,i)=>{
 let a=rand()*tau,r=rand()*2.42;
 sparks.setColorAt(i,new C(rand()<.5?0xffb300:0xffed60));
 return {m:new T.Object3D(),i,x:sin(a)*r,z:cos(a)*r,h:rand()**2*2.35,s:rand()+.6,phase:rand()}
});
const birds=[];
for(let i=0;i<5;i++){
 let g=group(scene),wings=[];
 for(let s of [-1,1]){
  const w=group(g);wings.push(w);
  oval(w,0xffffff,s*.245,0,0,.29,.057,.105,soft).rotation.z=s*.38;
  oval(w,0xf0f5ff,s*.621,.062,0,.23,.047,.078,soft).rotation.z=-s*.23;
  bake(w)
 }
 birds.push({g,wings})
}
const boat=group(scene,-10,.04,-5);
oval(boat,0xad472c,0,.04,0,.92,.2,.34,stone);
rod(boat,0x834c2b,[0,0,0],[0,1.77,0],.03);
for(let s of [-1,1]){
 let sail=mesh(boat,geometry([.06*s,.38,0,.75*s,.38,0,.06*s,s===1?1.3:1.78,0],[0,1,2]),s<0?0xfff8de:0xfb5035);
 sail.material.side=T.DoubleSide
}
function environment(t,intensity){
 clockUniform.value=t;sky.position.copy(camera.position);clouds.position.x=sin(.054*t)*3.4;
 boat.position.x=-9.5+1.55*sin(.09*t);boat.rotation.z=.075*sin(t*1.8);
 for(let i=0;i<birds.length;i++){
  const {g,wings}=birds[i];g.position.set(-12+sin(.15*t)*3.6+(i%3)*2.24,9.2+sin(i*3.85)*1.23+.24*sin(t+i),-7-i*2);
  g.rotation.y=-.25+cos(.29*t)*.3;
  wings[0].rotation.z=-(wings[1].rotation.z=.35*sin(4*t+i*2))
 }
 for(let {m,i,x,z,h,s,phase} of embers){
  const u=(t*s+phase)%1,scale=(.043+.06*s)*(1-u);
  m.position.set(x+.22*u*sin(4*u+phase),lip-.15*z+(h*4*u*(1-u)+.12*u)*(1+intensity),z);
  m.scale.set(scale,scale*(1+h*.51),scale);
  m.updateMatrix();sparks.setMatrixAt(i,m.matrix)
 }
 sparks.instanceMatrix.needsUpdate=true;
}
