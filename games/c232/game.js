'use strict';
const canvas=document.querySelector('canvas');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.localClippingEnabled=true;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.18,95);
scene.background=new T.Color(0xfff4d2);
scene.fog=new T.FogExp2(0xd6fbff,.006);
const sun=new T.DirectionalLight(0xffebd2,1.96);
sun.position.set(-6,13,5);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.5,far:33});
sun.shadow.mapSize.set(1024,1024);
sun.shadow.bias=-.00036;
sun.shadow.normalBias=.023;
const rim=new T.DirectionalLight(0xfffaf1,.72);
rim.position.set(3,6,-6);
scene.add(sun,rim,new T.HemisphereLight(0xfffaff,0xf3d0df,1.61));
let W,H,unit;
function fit(){
  W=innerWidth; H=innerHeight; unit=min(H,W/1.36);
  camera.aspect=W/H;
  camera.fov=2*Math.atan(.306*H/unit)*180/PI;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(min(devicePixelRatio,1.75,sqrt(2130000/(W*H))));
  renderer.setSize(W,H,false);
}
addEventListener('resize',fit);
fit();
const waves={time:{value:0},L:{value:new T.Vector2()},R:{value:new T.Vector2()},line:{value:new T.Vector2()}};
const sea=new T.Mesh(new T.PlaneGeometry(180,180),new T.ShaderMaterial({
  uniforms:waves,
  vertexShader:`varying vec3 wp;
    void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:`varying vec3 wp;
  uniform float time;
  uniform vec2 L,R,line;
  float hash(vec2 p){return fract(sin(dot(mod(p,321.),vec2(127.1,313.7)))*43758.5453);}
  float noise(vec2 p){
    vec2 i=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
  }
  float shore(vec2 p,float side){
    return max(length(p*vec2(.824,1.))-6., (line.x+p.y*line.y-p.x)*side);
  }
  void main(){
    vec2 p=wp.xz;
    float t=time*.42;
    float n=noise(p*vec2(.62,1.55)+t*.35);
    float m=noise(p*vec2(1.32,4.)-t*.4);
    float d=min(shore(p-L,-1.),shore(p-R,1.));
    float w=d+.32*n+.13*m+.09*sin(t*4.);
    vec3 deep=vec3(.009,.194,.616), shallow=vec3(.036,.81,.791);
    vec3 col=mix(deep,shallow,clamp(.585-.034*d+.13*n+.06*m+.016*p.y,0.,1.));
    col+=.034*sin(n*4.+m)*vec3(1.,1.,.72);
    col+=.32*(1.-smoothstep(.04,.12,abs(w-.42)));
    col+=.14*(1.-smoothstep(.02,.065,abs(w-.78-.09*sin(t*4.))));
    col=mix(col,vec3(.82,1.,1.),1.-smoothstep(.19,.3,w));
    col*=.64+.36*smoothstep(-.42,.16,d);
    float sun=noise(p*vec2(1.8,8.)+vec2(t*.7,t));
    col+=smoothstep(.802,.98,sun+.065*sin(t*2.+p.y))*.52;
    col=mix(col,vec3(.64,.94,1.),smoothstep(20.,50.,length(cameraPosition-wp)));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`
}));
sea.rotation.x=-PI/2;
sea.position.y=-1;
scene.add(sea);
// The two halves share source meshes. The same signed distance cuts all tiers,
// carpet, rings and arch. Planes follow the rocking local coordinate systems.
const sides=[-1,1];
const base=build(deck), weddingCake=build(makeCake), gate=build(arch);
const knife=build(knifeModel);
knife.castShadow=false;
scene.add(knife);
// Cull triangles wholly inside the other half once per cut. Only faces
// crossing the plane need to be submitted for both islands.
const partitions=[];
function splitGeometry(mesh,d) {
  const g=new T.BufferGeometry(), src=mesh.geometry;
  for(const [key,attr] of Object.entries(src.attributes))g.setAttribute(key,attr);
  const idx=src.index.array;
  g.setIndex(new T.BufferAttribute(new idx.constructor(idx.length),1).setUsage(T.DynamicDrawUsage));
  const pos=src.attributes.position.array, dist=new Float32Array(pos.length/3);
  partitions.push(()=>{
    // Keep a conservative margin for all possible cake sizes during growth.
    const edge=mesh===weddingCake?d*cut.a/(d*cut.a>0?1.405:1):d*cut.a;
    for(let i=0;i<dist.length;i++)dist[i]=d*(pos[i*3]-cut.b*pos[i*3+2])-edge;
    const out=g.index.array;
    let n=0;
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2];
      if(max(dist[a],dist[b],dist[c])<-.001)continue;
      out[n++]=a;out[n++]=b;out[n++]=c;
    }
    g.setDrawRange(0,n);g.index.needsUpdate=true;
  });
  return g;
}
const islands=sides.map(d=>{
  const root=new T.Group(), body=new T.Group();
  root.add(body); scene.add(root);
  const plane=new T.Plane();
  const material=porcelain.clone();
  material.clippingPlanes=[plane]; material.clipShadows=true;
  const splitMesh=g=>{
    const m=new T.Mesh(splitGeometry(g,d),material);
    m.receiveShadow=m.castShadow=true;
    body.add(m); return m;
  };
  const cake=splitMesh(weddingCake);
  cake.position.y=.065;
  splitMesh(base); splitMesh(gate);
  const decor=build(b=>{
    b.at(4.48*d,0,.52,0,()=>banquet(b));
    b.at(5.56*d,0,-2.73,0,()=>balloons(b,d));
    for (const [x,z] of [[2.22,4.8],[6.71,-.346],[3.8,-4.1]]) {
      b.cyl(gold,x*d,.384,z,.152,.313,.641);
      b.cyl(cream,x*d,.654,z,.328,.149,.206);
      bouquet(b,x*d,.834,z,1.29);
    }
  });
  body.add(decor);
  return {d,body,root,plane,cake,angle:0,speed:0};
});
const island=d=>islands[(d+1)/2];
scene.add(build(b=>{
  sandbar(b,-10.8,-12.6,.738,1); sandbar(b,11.51,-13.2,.792,-1);

}));
const yachts=sides.map(d=>{
  const m=build(b=>boat(b,d<0?cherry:lemon));scene.add(m);return m;
});
const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=64;
const ctx=shadeCanvas.getContext('2d'), grad=ctx.createRadialGradient(32,32,1,32,32,32);
grad.addColorStop(0,'#5e1539a3');grad.addColorStop(.55,'#8a524975');grad.addColorStop(1,'#a9684100');
ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
const shadeMat=new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shadeCanvas),depthWrite:false});
const shadePlane=new T.PlaneGeometry(1,1);
function contact(parent,x,z,r){
  const m=new T.Mesh(shadePlane,shadeMat);
  m.position.set(x,.082,z);m.rotation.x=-PI/2;m.scale.set(r*2,r*1.5,1);parent.add(m);
  return m;
}
const seats=[[3.5,-3.47],[4.93,-2.032],[5.994,-.85],[6.051,1.11],[4.959,2.84],[3.39,3.87]];
const neighbors=[[4.43,-3.32],[3.876,-2.14],[5.013,-.965],[5.73,2.13],[3.908,2.59],[2.535,3.55]];
const people=[],gifts=[];
function invite(d,i,role,x,z,size) {
  const node=new T.Group();
  node.add(build(b=>person(b,i,role)));
  const arms=sides.map(k=>{
    const a=build(b=>arm(b,i,role,k));
    a.position.set(.239*k,.707,.043);
    node.add(a);return a;
  });
  const shadow=contact(island(d).body,x,z,size*.64);
  node.scale.setScalar(size);
  island(d).body.add(node);node.position.set(x,.067,z);
  const p={node,arms,d,x,z,role,shadow,size,i,home:d};
  people.push(p);
  return p;
}
for(const d of sides){
  invite(d,0,d<0?'bride':'groom',d*.98,ZPAIR,1.137);
  seats.forEach(([x,z],j)=>{
    const i=j*2+(d>0?1:0);
    invite(d,i,'guest',d*x,z,.85);
  });
  for(let i=0;i<3;i++){
    const m=build(b=>present(b,2*i+(d>0?1:0)));
    const [x,z]=[[3.18,-1.382],[3.41,.196],[2.978,2.018]][i];
    m.position.set(d*x,.07,z);m.rotation.y=d*(.24-i*.32);
    island(d).body.add(m);
    gifts.push({m,d,x:d*x,z,shadow:contact(island(d).body,d*x,z,.624)});
  }
  contact(island(d).body,4.48*d,.52,1.21);
}
let angle=0, height=.562, dist=21.6, look=1.052;
function view(){
  camera.position.set(dist*cos(height)*sin(angle),dist*sin(height)+look,dist*cos(height)*cos(angle));
  camera.lookAt(0,look,0); camera.updateMatrixWorld();
}
function decorate(t) {
  for(const [j,m] of yachts.entries()){
    const d=sides[j];
    m.position.set(d*(8.83+.64*sin(.19*t+j)),-.942+.052*sin(t*3+j),-4.7-1.41*j);
    m.rotation.set(.068*sin(t),-d*.54,.05*cos(t*2+j));
  }
}
function pose(p,t,air=0) {
  const star=p.role!=='guest', f=sin(t*3+p.i);
  const {node,arms,size}=p;
  node.scale.set(size,size*(1+.014*f),size);
  node.rotation.set(-.048*f-air*.16,-p.home*(star?.256:.42),-.046*f);
  for(let j=0;j<2;j++){
    arms[j].rotation.x=p.role==='bride'?-1.3:-.27;
    arms[j].rotation.z=sides[j]*(air*1.935+(star?.18:.422+.246*sin(t*3.1+p.i+j)));
  }
}
// Input space is the front and rear of the cake. The line goes through
// (rear, -ZPAIR) and (front, ZPAIR) on both the cake and the venue.
const goal = front => front < -.98 ? 'TOGETHER_RIGHT' : front > .98 ? 'TOGETHER_LEFT' : 'APART';
const bladeX = x => 1.92*clamp((x-W*.5)/(.21*unit));
function aim(x0,y0,x,y){
  const u=bladeX(x0), v=bladeX(x);
  const front=y>=y0?v:u, rear=y>=y0?u:v;
  return {front,rear,a:(rear+front)/2,b:(front-rear)/(2*ZPAIR)};
}
let count=0,phase='READY',result=null,cut=aim(W/2,0,W/2,H),gesture=null;
let gap=0,gapSpeed=0,scale=1,scaleTarget=1,active=null,hit,source,flight,slip=0,velocity=0;
let yaw=0,pitch=.562,manual=false,quiet=0,age=0;
const panels=[], shards=[], marks=[];
const debris=build(shard);
const crumbs=new T.InstancedMesh(debris.geometry,porcelain,48);
crumbs.count=0;crumbs.frustumCulled=false;scene.add(crumbs);
const stars=people.filter(p=>p.role!=='guest');
const brokenHearts=sides.map(d=>build(b=>broken(b,d)));
const joined=build(b=>{
  b.heart(gold,0,0,0,.528);b.heart(punch,0,0,.087,.461);
  b.ball(0xffcfce,-.211,.227,.19,.096,.055,.044,0,0,.63);
  for(const d of sides) for(let j=0;j<3;j++) {
    const u=(j-1)*.675;
    b.rod(gold,[.696*d*cos(u),.696*sin(u),0],[.934*d*cos(u),.934*sin(u),0],.042,.021);
  }
});
function movePerson(p,d,x,z) {
  p.d=d; p.x=x;p.z=z;
  island(d).body.add(p.node,p.shadow);
  p.shadow.visible=true;
  p.shadow.position.set(x,.082,z);
  p.node.position.set(x,.067,z);
}
function setPanels() {
  if(panels.length) {
    panels[0].geometry.dispose();
    for(const m of panels) m.removeFromParent();
    panels.length=0;
  }
  const g=section(cut.a,cut.b,scale);
  for(const obj of islands) {
    const m=new T.Mesh(g,porcelain);
    m.receiveShadow=true;
    obj.body.add(m); panels.push(m);
  }
}
function sprinkle(){
  const random=rnd(count*725);
  const [near,far]=chord(cut.a,cut.b,RX,RZ);
  for(const d of sides) for(const end of [near,far]) for(let j=0;j<2;j++) {
    const m=new T.Object3D(), x=cut.a+cut.b*end;
    const a=Math.atan2(x/RX,end/RZ)+d*(j*.41+random()*.41+.1);
    const radius=1.13+random()*.24;
    const s=.57+random()*.847;
    m.scale.setScalar(s);
    const target=V(RX*radius*sin(a),-.93,RZ*radius*cos(a));
    shards.push({m,from:V(x,-.12,end),d,target,u:0,rate:1.09+random()*.484,s});
  }
}
let bladeStart=0;
const bladeTravel = y => clamp((y/H-.22)*1.94,0,1);
function startCut(line,drag) {
  if(phase!=='READY')return;
  cut=line;
  bladeStart=hypot(drag.x-drag.x0,drag.y-drag.y0)<.026*unit?0:bladeTravel(drag.y);
  partitions.forEach(rebuild=>rebuild());
  count++;phase='OPEN';age=0;quiet=0;
  // The closer side buckles first. The rear endpoint selects a pair that
  // hasn't crossed yet. Once reunited, a pair can never be selected twice.
  source=cut.front<0?-1:cut.front>0?1:cut.rear<0?-1:1;
  const pool=people.filter(p=>p.role==='guest'&&p.home===source&&
    !people.some(q=>q.role==='guest'&&(q.i>>1)===(p.i>>1)&&q.crossed));
  active=pool[Math.floor(clamp(.5+cut.rear/3.84,0,.999)*pool.length)];
  hit=gifts.filter(g=>g.d===source)[(active.i>>1)%3];
  slip=velocity=0;
  for(const p of stars){
    const side=abs(cut.front)>.98?-Math.sign(cut.front):p.home;
    movePerson(p,side,p.x,ZPAIR);
  }
  setPanels();sprinkle();
  manual=false;
  yaw=clamp(-cut.b*.41-source*.112,-.245,.245);
  pitch=.591;
  gapSpeed=2.75+abs(cut.b)*2;
  updateHud();
  effect('slice');
}
function launch() {
  phase='FLY';
  const p=active, [x,z]=neighbors[p.i>>1], d=-source;
  const from=p.node.getWorldPosition(V());
  flight={from,d,x:d*x,z,u:0,speed:1.14+min(.31,velocity*.14)};
  p.shadow.visible=false;
  scene.add(p.node);
  island(source).speed-=.168;
  effect('jump');
}
function land() {
  const {x,z,d}=flight;
  movePerson(active,d,x,z);
  active.crossed=true;
  island(d).speed+=.471;
  flight=null;
  effect('land');
  burst(active.node.getWorldPosition(V()),16);
  if(count<6) {
    phase='CLOSE';
    yaw=0;pitch=.562;
  } else {
    result=goal(cut.front);
    phase='FINISH';age=0;
    if(result==='APART'){
      stars.forEach((p,i)=>{
        const m=brokenHearts[i];
        island(p.d).body.add(m);
        m.position.set(cut.front-p.d*1.108,2.437,p.z);
      });
    } else {
      const side=island(stars[0].d);
      side.body.add(joined);
      joined.position.set(0,3.178,ZPAIR+.204);
      burst(side.body.localToWorld(V(0,3,3.856)),88);
    }
    effect(result==='APART'?'apart':'together');
    updateHud();
  }
}
function splitMotion(dt,t) {
  const open=['OPEN','SLIDE','FLY','FINISH'].includes(phase);
  const goalGap=open?(count===6?1.986:.658+count*.081):0;
  gapSpeed+=((goalGap-gap)*58-gapSpeed*12)*dt;
  gap=max(0,gap+gapSpeed*dt);
  if(phase==='CLOSE'&&gap<.015) {
    gap=gapSpeed=0;
    scaleTarget=count>=4?1.405:count>=2?1.289:1;
    phase='GROW';
    panels.forEach(m=>m.visible=false);
    scar();
  }
  scale+=(scaleTarget-scale)*min(1,dt*6.85);
  if(phase==='GROW'&&scaleTarget-scale<.004) {
    scale=scaleTarget;
    phase='READY';quiet=0;updateHud();
  }
  for(const o of islands){
    const d=o.d;
    let moment=0;
    for(const p of people) if(p.d===d&&!(p===active&&flight)) {
      moment+=max(.2,d*p.x-1.51)*(p.role==='guest'?1:1.73);
    }
    for(const g of gifts) if(g.d===d)moment+=.54*(abs(g.m.position.x)-1.51);
    // Moving the cut shifts the center of buoyancy. Landing adds an impulse.
    const load=.028+moment*.00256+max(0,cut.front*d)*.018+(source===d?.032:0);
    const tilt=load*clamp(gap,0,1)*(result?.69:1);
    o.speed+=((tilt-o.angle)*63-o.speed*8.264)*dt;
    o.angle+=o.speed*dt;
    const offset=d*gap, pivot=d*3.31;
    o.root.position.set(pivot+offset,-.044*abs(o.angle)+.027*sin(t*1.987+d)*min(gap,1),-cut.b*offset);
    o.root.rotation.z=-d*o.angle;
    o.body.position.x=-pivot;
    o.cake.scale.setScalar(scale);
    o.root.updateMatrixWorld(true);
    o.plane.set(V(d,0,-d*cut.b),-d*cut.a).normalize().applyMatrix4(o.body.matrixWorld);
    waves[d<0?'L':'R'].value.set(offset,-cut.b*offset);
  }
  waves.line.value.set(cut.a,cut.b);
  if(phase==='OPEN'&&island(source).angle>.043) {
    phase='SLIDE';
  }
  if(phase==='SLIDE'||phase==='FLY') {
    velocity+=dt*(39*sin(island(source).angle)-.428);
    slip=min(.625,slip+dt*max(0,velocity));
    if(slip>=.346&&phase==='SLIDE')launch();
  } else if(phase!=='FINISH')slip=max(0,slip-dt*2.4);
  for(const g of gifts){
    const k=g===hit?slip:0;
    g.m.position.x=g.x+g.d*k*(g.z<0?.885:.736);
    g.m.position.z=g.z+(g.z>1?.261:-.594)*k;
    g.m.rotation.z=-g.d*k*.232;
    g.shadow.position.x=g.m.position.x;
    g.shadow.position.z=g.m.position.z;
  }
  if(flight) {
    const f=flight,u=f.u=min(1,f.u+dt*f.speed);
    const to=island(f.d).body.localToWorld(V(f.x,.067,f.z));
    const h=4*u*(1-u);
    active.node.position.lerpVectors(f.from,to,u);
    active.node.position.y+=h*(4.7*scale+.37);
    active.node.position.z+=h*2.18;
    if(u>=1)land();
  }
}
function scar(){
  // Previous blade paths remain as rose-colored inlays in the landing.
  const b=new Batch(), [start,end]=chord(cut.a,cut.b,7.32,6.016);
  b.rod(0xea8d82,[cut.a+cut.b*start,.036,start],[cut.a+cut.b*end,.036,end],.027,.027,6);
  const shape=b.geometry();
  for(const o of islands) {
    const m=new T.Mesh(shape,o.cake.material);o.body.add(m);marks.push(m);
  }
}
// Mesh ribbons and crumbs are reused across rounds.
const colorBits=[punch,0xffb827,ivory,0xff8eaf,0x1dcea2,0x6a9ef2];
const bits=new T.InstancedMesh(new T.BoxGeometry(.086,.176,.032),new T.MeshBasicMaterial(),120);
bits.frustumCulled=false; bits.count=0; scene.add(bits);
for(let i=0;i<120;i++)bits.setColorAt(i,new T.Color(colorBits[i%6]));
const particles=[], random=rnd(7231);
function burst(pos,n){
  for(let j=0;j<n;j++){
    const a=random()*TAU,r=1.8+random()*3.6;
    particles.push({p:pos.clone(),v:V(r*cos(a),2.9+random()*4.7,r*sin(a)),life:1});
  }
}
function celebrate(dt,t){
  crumbs.count=0;
  for(const part of shards){
    const {m,from,target,d,s}=part;
    const u=part.u=min(1,part.u+dt*part.rate);
    m.position.lerpVectors(from,target,u);
    m.position.x+=u*d*gap;
    m.position.z-=u*d*gap*cut.b;
    m.position.y+=u*(1-u)*4.8+sin(t*2+target.x)*.064;
    m.rotation.set(.165*sin(t*3+s*21),u*9*s,.19*sin(t*2+target.z)+u*TAU);
    m.updateMatrix();crumbs.setMatrixAt(crumbs.count++,m.matrix);
  }
  if(crumbs.count)crumbs.instanceMatrix.needsUpdate=true;
  for(let j=particles.length-1;j>=0;j--){
    const p=particles[j];p.life-=dt*.72;
    if(p.life<0){particles.splice(j,1);continue;}
    p.v.y-=dt*9.8;p.p.addScaledVector(p.v,dt);
  }
  bits.count=min(particles.length,120);
  particles.slice(0,120).forEach(({p,life},j)=>{
    const s=clamp(life*4,0,1);
    bits.setMatrixAt(j,frame(p.x,p.y,p.z,turn(12*life+j,17*life,23*life-j),s,s,s));
  });
  if(bits.count)bits.instanceMatrix.needsUpdate=true;
  if(!result)return;
  for(const p of stars){
    const x=result==='APART'?p.home*1.02:p.home*.57;
    p.node.position.x=mix(p.node.position.x,x,min(1,dt*6.5));
    p.shadow.position.x=p.node.position.x;
    p.node.rotation.y=-p.home*(result==='APART'?.84:.422);
    p.node.rotation.z=p.home*.143;
    const arm=p.arms[p.home<0?1:0];arm.rotation.z=-p.home*1.659;arm.rotation.x=-.024;
    if(result!=='APART')p.node.position.y+=.199*max(0,sin(t*5.63));
  }
  const pop=min(1,age*4)*(1+.092*sin(t*4));
  if(result==='APART')brokenHearts.forEach((m,j)=>{
    m.rotation.set(-.22,0,-sides[j]*.228);m.scale.setScalar(.674*pop);
  });
  else joined.scale.setScalar(pop);
}
const beacon=build(b=>{
  for(let i=0;i<5;i++) b.ball(ivory,0,.075,.209*i,.047,.051,.078);
  for(const d of sides)b.rod(ivory,[.19*d,.09,.992],[0,.09,1.232],.053);
});
scene.add(beacon);
const guide=build(b=>{
  for(let i=-16;i<=12;i++)b.rod(ivory,[0,0,.36*i-.084],[0,0,.36*i+.084],.044);
});
guide.material=new T.MeshBasicMaterial({color:0xfffce8,depthTest:false,transparent:true,opacity:.966});
guide.castShadow=false;guide.renderOrder=12;scene.add(guide);
function medallion(b) {
  b.at(0,0,-.09,[PI/2,0,0],()=>{
    b.cyl(gold,0,0,0,.388,.388,.076,28);
    b.cyl(ivory,0,.045,0,.352,.352,.036,28);
  });
}
const preview=build(b=>{medallion(b);b.heart(punch,0,0,0,.249);});
const previewBroken=build(b=>{
  medallion(b);
  for(const d of sides)b.at(.049*d,0,0,[0,0,-d*.183],()=>broken(b,d),.217);
});
scene.add(preview,previewBroken);
function blade(t) {
  const holding=gesture?.mode==='aim';
  const motion=phase==='OPEN'||phase==='SLIDE';
  knife.scale.setScalar(1);
  knife.visible=phase==='READY'||motion;
  beacon.visible=phase==='READY'&&!holding;
  preview.visible=previewBroken.visible=false;
  guide.visible=holding;
  let x=.772*scale,y=3.027*scale+.083*sin(t*3),z=1.21*scale;
  if(holding) {
    const {line}=gesture;
    const u=bladeTravel(gesture.y);
    z=mix(-1.6,2.31,u)*scale;
    x=line.a+line.b*z;y=mix(3.49,.206,u)*scale;
    guide.position.set(line.a,.125,0);
    guide.rotation.y=Math.atan(line.b);
    guide.scale.z=hypot(1,line.b);
    const token=goal(line.front)==='APART'?previewBroken:preview;
    token.visible=true;
    token.position.set(line.a+line.b*5.36,.442,5.36);
    token.rotation.x=-.574;
  } else if(motion){
    const u=mix(bladeStart,1.195,min(1,age*2.645));
    z=mix(-1.6,2.31,u)*scale;
    x=cut.a+cut.b*z;y=max(.206,mix(3.49,.206,u))*scale;
    knife.scale.setScalar(clamp((.452-age)*6.11,0,1));
    knife.visible=age<.452;
  }
  knife.position.set(x,y,z);
  knife.rotation.set(-.378,holding?-.164:-.07,.682+.045*sin(t*2));
  const pulse=(quiet%4.58)/1.976;
  beacon.position.set(0,.033,4.436+.136*sin(t*4));
  if(beacon.visible&&quiet>.989&&pulse<1.249&&!manual) {
    const k=clamp((pulse-.43)*1.41,0,1), pt=V(x*(1-k)+k*1.52,y*(1-k)+k*.21,z*(1-k)+k*4.51).project(camera);
    hint.style.transform='translate('+((pt.x+1)*W*.5-.021*unit)+'px,'+((1-pt.y)*H*.5-.012*unit)+'px)';
    hint.style.opacity=clamp(min((pulse-.46)*12,(1.242-pulse)*9),0,1);
  } else hint.style.opacity=0;
}
function reset() {
  count=0; phase='READY'; result=active=hit=flight=gesture=null;
  cut=aim(W/2,0,W/2,H); manual=false; scaleTarget=scale=1;
  partitions.forEach(rebuild=>rebuild());
  yaw=angle=0;pitch=height=.562;dist=21.6;look=1.052;
  gap=gapSpeed=slip=velocity=quiet=age=0;
  for(const p of people){
    const [x,z]=p.role==='guest'?seats[p.i>>1]:[.98,ZPAIR];
    movePerson(p,p.home,x*p.home,z);p.crossed=false;
  }
  for(const o of islands)o.speed=o.angle=0;
  for(const m of [...brokenHearts,joined,...marks])m.removeFromParent();
  for(const g of new Set(marks.map(m=>m.geometry)))g.dispose();
  panels.forEach(m=>m.visible=false);
  crumbs.count=0;
  particles.length=shards.length=marks.length=0;
  updateHud();
}
function pointerDown(e) {
  if(gesture||!e.isPrimary||e.button!==0)return;
  enableSound();
  const x=e.clientX,y=e.clientY;
  const inside=abs(x-W/2)<unit*.355&&y>H*.105&&y<H*.866;
  const mode=inside&&phase==='READY'?'aim':'orbit';
  gesture={id:e.pointerId,mode,x0:x,y0:y,x,y,line:aim(x,y,x,y),yaw:angle,pitch:height};
  canvas.setPointerCapture(e.pointerId);
  quiet=0;
}
function move(e) {
  const g=gesture;
  if(g?.id!==e.pointerId)return;
  g.x=e.clientX;g.y=e.clientY;
  if(g.mode==='aim'){
    g.line=aim(g.x0,g.y0,g.x,g.y);
    yaw=-g.line.front*.063;
    pitch=clamp(.562+(g.y-g.y0)/unit*.178,.443,.732);
    manual=false;
  } else {
    manual=true;
    yaw=clamp(g.yaw+(g.x0-g.x)/unit*2.96,-1.21,1.21);
    pitch=clamp(g.pitch+(g.y-g.y0)/unit*1.6,.29,1.114);
  }
}
canvas.addEventListener('pointerdown',pointerDown);
canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  move(e);
  if(gesture.mode==='aim')startCut(gesture.line,gesture);
  gesture=null;quiet=0;
});
function cancel(){gesture=null;quiet=0;}
canvas.addEventListener('pointercancel',cancel);
canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===gesture?.id)cancel();});
addEventListener('blur',cancel);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function step(dt,t) {
  quiet+=dt;age+=dt;waves.time.value=t;
  decorate(t);splitMotion(dt,t);
  for(const p of people) {
    const flying=p===active&&flight;
    pose(p,t,flying?1:0);
    if(flying) {
      p.node.rotation.z=source*.65*sin(2*PI*flight.u);
      p.node.rotation.y+=source*TAU*flight.u;
    }
    else p.node.position.y=.067;
  }
  celebrate(dt,t);
  const follow=1-Math.exp(-7.64*dt);
  angle=mix(angle,yaw,follow);height=mix(height,pitch,follow);
  dist=mix(dist,21.6+(scale-1)*4.13+gap*2.73+(flight?1.86:0),follow);
  look=mix(look,1.052+(scale-1)*.934+(flight?.86:0),follow);
  view();blade(t);
}
let last=0,clock=0,slow=0;
function advance(dt){
  while(dt>1e-7) {
    const part=min(dt,1/90);
    step(part,clock+=part);
    dt-=part;
  }
}
function animate(ms){
  const dt=min(.094,(ms-last)*.001);last=ms;
  slow=dt>1/32?slow+1:max(0,slow-1);
  if(slow>=12 && renderer.getPixelRatio()>.8) {
    renderer.setPixelRatio(max(.8,renderer.getPixelRatio()*.82));
    slow=0;
  }
  advance(dt);
  renderer.render(scene,camera);
  requestAnimationFrame(animate);
}
reset();step(0,0);
requestAnimationFrame(animate);
