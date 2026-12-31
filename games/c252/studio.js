const T = THREE, PI = Math.PI, TAU = 2*PI;
const navy = 0x253250, cream = 0xfff9e6;
const v3 = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
const mix = (a,b,p) => a + (b-a)*p;
const clamp = (x,min=0,max=1) => Math.max(min,Math.min(max,x));
function seed(n) {
  return () => ((n = Math.imul(n,1664525)+1013904223 >>> 0) / 4294967296);
}
function group(parent,x=0,y=0,z=0) {
  const g = new T.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
}
const materials = new Map(), caches = new Map();
function mat(color) {
  if (color.isMaterial) return color;
  if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.74}));
  return materials.get(color);
}
function geometry(key, make) {
  if (!caches.has(key)) {
    const g=make();
    g.userData.shared=true;
    caches.set(key,g);
  }
  return caches.get(key);
}
function mesh(parent, geo, color, x=0,y=0,z=0,cast=true) {
  const m=new T.Mesh(geo,mat(color));
  m.position.set(x,y,z);
  m.castShadow=cast;
  m.receiveShadow=true;
  parent.add(m);
  return m;
}
function ball(p,c,x,y,z,rx,ry=rx,rz=rx) {
  const m=mesh(p,geometry('ball',()=>new T.SphereGeometry(1,16,11)),c,x,y,z);
  m.scale.set(rx,ry,rz);
  return m;
}
function rod(p,c,x,y,z,r,h,top=r,sides=32) {
  return mesh(p,geometry([r,h,top,sides].join(':'),()=>new T.CylinderGeometry(top,r,h,sides)),c,x,y,z);
}
function shape(w,h,r) {
  const a=w/2,b=h/2,s=new T.Shape();
  s.moveTo(-a+r,-b);
  s.lineTo(a-r,-b); s.quadraticCurveTo(a,-b,a,-b+r);
  s.lineTo(a,b-r); s.quadraticCurveTo(a,b,a-r,b);
  s.lineTo(-a+r,b); s.quadraticCurveTo(-a,b,-a,b-r);
  s.lineTo(-a,-b+r); s.quadraticCurveTo(-a,-b,-a+r,-b);
  return s;
}
function box(p,c,x,y,z,w,h,d,r=.05,b=Math.min(.025,r*.6,d*.42)) {
  const geo=geometry(['box',w,h,d,r,b].join(':'),()=>{
    const g = new T.ExtrudeGeometry(shape(w-2*b,h-2*b,Math.max(.001,r-b)),{
      depth:d-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:5
    });
    g.translate(0,0,-d/2+b);
    return g;
  });
  return mesh(p,geo,c,x,y,z);
}
function stroke(p,c,points,r=.02,n=points.length*3,sides=6) {
  const curve = new T.CatmullRomCurve3(points.map(pt=>v3(...pt)));
  return mesh(p,new T.TubeGeometry(curve,n,r,sides),c);
}
function hoop(p,c,x,y,z,r,t) {
  return mesh(p,geometry('tor'+r+':'+t,()=>new T.TorusGeometry(r,t,10,48)),c,x,y,z);
}
// Static objects sharing a finish are baked in the local coordinate system.
function batch(root) {
  const bins = new Map();
  root.updateWorldMatrix(true,true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse(m=>{
    if (!m.isMesh || m.material.map) return;
    const key=m.material.uuid + m.castShadow;
    if (!bins.has(key)) bins.set(key,[]);
    bins.get(key).push(m);
  });
  for (const list of bins.values()) {
    if (list.length<2) continue;
    const pos=[],normal=[],indices=[];
    for(const m of list) {
      const g=m.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));
      const offset=pos.length/3;
      for (const value of g.attributes.position.array) pos.push(value);
      for (const value of g.attributes.normal.array) normal.push(value);
      if (g.index) for (const value of g.index.array) indices.push(value+offset);
      else for(let i=0;i<g.attributes.position.count;i++) indices.push(i+offset);
      g.dispose();
      if(!m.geometry.userData.shared) m.geometry.dispose();
      m.removeFromParent();
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
    g.setIndex(indices);
    mesh(root,g,list[0].material,0,0,0,list[0].castShadow);
  }
}
function clearGroup(g) {
  g.traverse(m=>{
    if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose();
    if (m.material?.userData.local) m.material.dispose();
  });
  g.clear();
}
function canvasMap(w,h,paint) {
  const canvas=document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  paint(canvas.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}
function surface(p,map,x,y,z,w,h,r=.01) {
  const geo=new T.ShapeGeometry(shape(w,h,r));
  const {position,uv}=geo.attributes;
  for(let i=0;i<position.count;i++) uv.setXY(i,position.getX(i)/w+.5,position.getY(i)/h+.5);
  return mesh(p,geo,new T.MeshLambertMaterial({map}),x,y,z,false);
}
const softMap = canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,2,64,64,64);
  g.addColorStop(0,'#fff'); g.addColorStop(.55,'#ffffff90'); g.addColorStop(1,'#ffffff00');
  c.fillStyle=g; c.fillRect(0,0,128,128);
});
function shade(p,x,y,z,w,h,a=.3) {
  const m=mesh(p,geometry('shade',()=>new T.PlaneGeometry(1,1)),
    new T.MeshBasicMaterial({map:softMap,color:0x49263a,transparent:true,opacity:a,depthWrite:false}),x,y,z,false);
  m.scale.set(w,h,1);
  m.receiveShadow=false;
  m.material.userData.local=true;
  return m;
}
function star(p,c,x,y,z,r) {
  const g=geometry('star',()=>{
    const s=new T.Shape();
    for(let i=0;i<10;i++) {
      const a=i*PI/5,t=i%2?.51:1;
      s[i?'lineTo':'moveTo'](Math.sin(a)*t,Math.cos(a)*t);
    }
    s.closePath();
    return new T.ExtrudeGeometry(s,{depth:.2,bevelSize:.08,bevelThickness:.1,bevelSegments:3});
  });
  const m=mesh(p,g,c,x,y,z);
  m.scale.setScalar(r);
  return m;
}
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(29,1,.2,65);
const renderer = new T.WebGLRenderer({antialias:true,canvas:document.querySelector('canvas'),alpha:false});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const sky=new T.HemisphereLight(0xfffbf9,0xffcfb3,1.91);
scene.add(sky);
const sun=new T.DirectionalLight(0xfff3df,2.04);
sun.position.set(-5,6,11);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.1,far:28});
sun.shadow.mapSize.set(1536,1536);
sun.shadow.bias=-.0002;
sun.shadow.normalBias=.015;
sun.shadow.radius=3;
scene.add(sun);
const fill=new T.DirectionalLight(0xcce7ff,.58);
fill.position.set(4,-3,5);
scene.add(fill);
const cursor=new T.Raycaster(), sheetPlane=new T.Plane(v3(0,0,1),0);
function unproject(x,y,z=0) {
  cursor.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
  sheetPlane.constant=-z;
  return cursor.ray.intersectPlane(sheetPlane,v3());
}
function screen(pt) {
  const q=pt.clone().project(camera);
  return {x:(1+q.x)*innerWidth/2,y:(1-q.y)*innerHeight/2};
}
let span, slowFrames=0, maxRatio;
function tuneResolution(seconds) {
  if (seconds<=0 || document.hidden || paused) return;
  slowFrames=clamp(slowFrames+(seconds>1/27 ? 1 : seconds<1/46 ? -1 : 0),-180,16);
  const ratio=renderer.getPixelRatio();
  if(slowFrames>=16) {
    if(ratio>.76) renderer.setPixelRatio(Math.max(.76,ratio*.8));
    slowFrames=0;
  }
  if(slowFrames<=-180){
    if(ratio<maxRatio) renderer.setPixelRatio(Math.min(maxRatio,ratio*1.1));
    slowFrames=0;
  }
}
function resize() {
  camera.aspect=innerWidth/innerHeight;
  span=Math.max(10.42,14.47/camera.aspect);
  camera.updateProjectionMatrix();
  maxRatio=Math.min(devicePixelRatio,1.65,1900/Math.max(innerWidth,innerHeight));
  renderer.setPixelRatio(maxRatio);
  renderer.setSize(innerWidth,innerHeight,false);
}
function orbit(t,sway,lean,zoom) {
  const dist=(span-zoom)/(2*Math.tan(camera.fov*PI/360));
  const ax=.272+.017*Math.sin(t*.8)+lean, ay=sway+.025*Math.sin(t*.59);
  camera.position.set(dist*Math.sin(ay),-dist*Math.sin(ax)*Math.cos(ay),dist*Math.cos(ax)*Math.cos(ay));
  camera.lookAt(0,-.06,0);
  camera.updateMatrixWorld();
}
resize();
orbit(0,0,0,0);
