// Small turned, moulded and bent parts used throughout the toy.
const Toy = (() => {
  const T=THREE, V=T.Vector3, PI=Math.PI;
  const mats=new Map(), unit=new T.SphereGeometry(1,26,16), small=new T.SphereGeometry(1,14,9);
  function paint(c) {
    if(c.isMaterial) return c;
    if(!mats.has(c)) mats.set(c,new T.MeshPhongMaterial({color:c,specular:0x222222,shininess:30}));
    return mats.get(c);
  }
  const enamel=(color,shine=0x626262)=>new T.MeshPhongMaterial({color,shininess:52,specular:shine});
  function add(parent,obj,x=0,y=0,z=0) {
    parent.add(obj); obj.position.set(x,y,z);
    return obj;
  }
  const group=(p,...xyz)=>add(p,new T.Group(),...xyz);
  function mesh(p,g,c,x,y,z) {
    const o=add(p,new T.Mesh(g,paint(c)),x,y,z);
    o.castShadow=o.receiveShadow=true;
    return o;
  }
  function oval(p,c,x,y,z,w,h=w,d=w) {
    const o=mesh(p,Math.max(w,h,d)>.31?unit:small,c,x,y,z); o.scale.set(w,h,d); return o;
  }
  function disc(p,c,x,y,z,r,h,rb=r,n=48) {
    return mesh(p,new T.CylinderGeometry(r,rb,h,n),c,x,y,z);
  }
  function ring(p,c,x,y,z,r,t,depth=1) {
    const o=mesh(p,new T.TorusGeometry(r,t,t>.12?12:7,56),c,x,y,z);
    o.rotation.x=-PI/2; o.scale.y=depth; return o;
  }
  function tube(p,c,pts,r,closed=false,n=40) {
    const path=new T.CatmullRomCurve3(pts.map(a=>new V(...a)),closed);
    return mesh(p,new T.TubeGeometry(path,n,r,10,closed),c);
  }
  function round(w,d,r) {
    const path = new T.Shape(), x=w/2-r, y=d/2-r;
    path.moveTo(x+r,y);
    for(let i=0;i<4;i++) path.absarc([x,-x,-x,x][i],[y,y,-y,-y][i],r,i*PI/2,(i+1)*PI/2,false);
    path.closePath(); return path;
  }
  function mold(p,c,shape,x,y,z,h,b=.05) {
    const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:10});
    g.rotateX(-PI/2); return mesh(p,g,c,x,y,z);
  }
  function slab(p,c,x,y,z,w,h,d,r,b=.06) {
    return mold(p,c,round(w-2*b,d-2*b,r-b),x,y,z,h,b);
  }
  function rail(p,c,x,y,z,w,d,r,t) {
    return tube(p,c,round(w,d,r).getSpacedPoints(96).slice(0,-1).map(v=>[v.x,0,v.y]),t,true,160).position.set(x,y,z);
  }
  const starShape=new T.Shape();
  for(let i=0;i<10;i++) {
    const a=PI/2+i*PI/5, r=i%2?.46:.94;
    starShape[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));
  }
  starShape.closePath();
  const sg=new T.ExtrudeGeometry(starShape,{depth:.11,bevelEnabled:true,bevelThickness:.09,bevelSize:.075,bevelSegments:3});
  function star(p,c,x,y,z,r,tilt=-1.15) {
    const s=mesh(p,sg,c,x,y,z);s.scale.setScalar(r);s.rotation.x=tilt;return s;
  }
  function texture(w,h,draw) {
    const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
    const map=new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
    return map;
  }
  const soft=texture(128,128,(ctx)=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    [1,.84,.54,.21,.05,0].forEach((a,i)=>g.addColorStop(i/5,'rgba(255,255,255,'+a+')'));
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  });
  function shade(p,x,z,w,d,opacity=.27,y=.014,c=0x204848) {
    const s=mesh(p,new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:soft,transparent:true,opacity,color:c,depthWrite:false}),x,y,z);
    s.scale.set(w,d,1);s.rotation.x=-PI/2;s.castShadow=s.receiveShadow=false;
    return s;
  }
  // Batch rigid parts with the same material. Preserve normals under non-uniform scale.
  function batch(root) {
    const map=new Map();
    root.updateWorldMatrix(true,true);
    const inv=root.matrixWorld.clone().invert();
    root.traverse(o=>{
      if(!o.isMesh||o.material.transparent||o.material.map) return;
      if(!map.has(o.material)) map.set(o.material,[]);
      map.get(o.material).push(o);
    });
    for(const [mat,objects] of map) {
      if(objects.length<2) continue;
      const positions=[],normals=[],indices=[];
      for(const o of objects) {
        const m=inv.clone().multiply(o.matrixWorld);
        const g=o.geometry.clone().applyMatrix4(m), off=positions.length/3;
        for(const a of g.attributes.position.array) positions.push(a);
        for(const a of g.attributes.normal.array) normals.push(a);
        if(g.index) for(const i of g.index.array) indices.push(off+i);
        else for(let i=0;i<g.attributes.position.count;i++) indices.push(off+i);
        o.removeFromParent(); g.dispose();
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      g.setIndex(indices);mesh(root,g,mat);
    }
    return root;
  }
  return {add,group,mesh,paint,enamel,oval,disc,ring,tube,slab,rail,star,texture,shade,batch};
})();
