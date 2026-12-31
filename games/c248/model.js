'use strict';
const T = THREE;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const pi = Math.PI, {sin, cos, abs, max, min} = Math;
const sat = n => min(1, max(0, n));
const ink = 0x302740, white = 0xfff6de, milk = 0xfffcf2, orange = 0xff8a25;
const sky = 0x3ab6ed, coral = 0xf34238, mint = 0x38c6b3, navy = 0x273955;
const materials = new Map(), geometries = new Map();
function paint(color) {
  if (color.isMaterial) return color;
  if (!materials.has(color)) {
    materials.set(color, new T.MeshPhongMaterial({color, specular: 0x16111b, shininess: 22}));
  }
  return materials.get(color);
}
function add(parent, item, x=0, y=0, z=0) {
  item.position.set(x,y,z);
  parent.add(item);
  return item;
}
function group(...args) {return add(args[0], new T.Group(), ...args.slice(1));}
function shape(parent, geometry, color, x,y,z) {
  const m = new T.Mesh(geometry,paint(color));
  m.castShadow = m.receiveShadow = true;
  return add(parent,m,x,y,z);
}
const pearl = new T.SphereGeometry(1,24,16);
const bead = new T.SphereGeometry(1,14,10);
function ball(p,c,x,y,z,a,b=a,d=a) {
  const s = shape(p,a>=0.29 ? pearl : bead,c,x,y,z);
  s.scale.set(a,b,d);
  return s;
}
const cube = new T.BoxGeometry();
function box(p,c,x,y,z,w,h,d,r=0) {
  if (r<=0) {
    const m=shape(p,cube,c,x,y,z);
    m.scale.set(w,h,d);
    return m;
  }
  const key = [w,h,d,r].join();
  if (!geometries.has(key)) {
    r = min(r,w*.499,h*.499,d*.499);
    const geo = new T.BoxGeometry(1,1,1,5,5,5);
    const {position,normal} = geo.attributes;
    const half = V(w,h,d).multiplyScalar(.5).addScalar(-r);
    const point = V(), base = V();
    for (let i=0;i<position.count;i++) {
      point.fromBufferAttribute(position,i);
      // Project samples around each corner onto a sphere of the bevel radius.
      base.copy(point).set(Math.sign(point.x)*half.x,Math.sign(point.y)*half.y,Math.sign(point.z)*half.z);
      point.set(Math.sign(point.x)*(abs(point.x)-.1), Math.sign(point.y)*(abs(point.y)-.1),
        Math.sign(point.z)*(abs(point.z)-.1)).normalize();
      normal.setXYZ(i,point.x,point.y,point.z);
      point.multiplyScalar(r).add(base);
      position.setXYZ(i,point.x,point.y,point.z);
    }
    geometries.set(key,geo);
  }
  return shape(p,geometries.get(key),c,x,y,z);
}
function span(m,a,b,r,s=r) {
  const delta=V().subVectors(b,a);
  m.position.copy(a).lerp(b,.5);
  m.scale.set(r,delta.length(),s);
  m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
  return m;
}
const tube = new T.CylinderGeometry(1,1,1,20);
function rod(p,c,a,b,r) {return span(shape(p,tube,c),V(...a),V(...b),r);}
function loop(p,c,x,y,z,r,t) {return shape(p,new T.TorusGeometry(r,t,10,44),c,x,y,z);}
function line(p,c,points,r,closed=false) {
  const spline=new T.CatmullRomCurve3(points.map(v=>V(...v)),closed);
  const result=shape(p,new T.TubeGeometry(spline,points.length*5,r,9,closed),c);
  if (!closed) for(const i of [0,points.length-1]) ball(p,c,...points[i],r);
  return result;
}
function badge(p,c,x,y,z,coords,depth=.035,bevel=.014) {
  const path=new T.Shape(coords.map(([a,b])=>new T.Vector2(a,b)));
  path.closePath();
  return shape(p,new T.ExtrudeGeometry(path,{depth,bevelThickness:bevel,bevelSize:bevel,
    bevelSegments:3,curveSegments:8}),c,x,y,z);
}
function star(p,c,x,y,z,r) {
  return badge(p,c,x,y,z,Array.from({length:10},(_,i)=>{
    const a=i*pi/5, radius=i%2?r*.56:r;
    return [sin(a)*radius,cos(a)*radius];
  }),.03,.013);
}
// Static colored parts share one indexed draw call per rigid assembly.
const combined = new T.MeshPhongMaterial({vertexColors:true,specular:0x16121a,shininess:24});
function weld(parent) {
  parent.updateWorldMatrix(true,true);
  const inv=parent.matrixWorld.clone().invert(), parts=[];
  let n=0, count=0;
  parent.traverse(m=>{
    if (!m.isMesh || m.material.transparent || !m.material.isMeshPhongMaterial) return;
    parts.push(m);
    n+=m.geometry.attributes.position.count;
    count+=m.geometry.index?.count || m.geometry.attributes.position.count;
  });
  if (parts.length<2) return parent;
  const buffer=new T.BufferGeometry();
  const pts=new Float32Array(n*3),norm=new Float32Array(n*3),colors=new Float32Array(n*3);
  const idx=n<65536?new Uint16Array(count):new Uint32Array(count);
  let offset=0, cursor=0;
  const v=V();
  for (const m of parts) {
    const mat=inv.clone().multiply(m.matrixWorld), normalMat=new T.Matrix3().getNormalMatrix(mat);
    const {position,normal,color}=m.geometry.attributes, index=m.geometry.index;
    for (let i=0;i<position.count;i++) {
      const k=3*(offset+i);
      v.fromBufferAttribute(position,i).applyMatrix4(mat).toArray(pts,k);
      v.fromBufferAttribute(normal,i).applyNormalMatrix(normalMat).toArray(norm,k);
      if(color) v.fromBufferAttribute(color,i).toArray(colors,k);
      else m.material.color.toArray(colors,k);
    }
    for(let j=0;j<(index?.count||position.count);j++) idx[cursor++]=offset+(index?index.getX(j):j);
    offset+=position.count;
    m.removeFromParent();
  }
  buffer.setIndex(new T.BufferAttribute(idx,1));
  for (const [name,array] of [['position',pts],['normal',norm],['color',colors]])
    buffer.setAttribute(name,new T.BufferAttribute(array,3));
  shape(parent,buffer,combined);
  return parent;
}
const shadeTexture=(()=>{
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#54364fee'); g.addColorStop(.6,'#53394d70'); g.addColorStop(1,'#53394d00');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(canvas);
})();
function shade(p,x,y,z,w,d,opacity=.48) {
  const m=add(p,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
    map:shadeTexture,transparent:true,depthWrite:false,opacity})),x,y,z);
  m.rotation.x=-pi/2;
  return m;
}
