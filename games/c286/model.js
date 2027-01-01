import * as T from './vendor/three.module.js';
export { T };
export const pi=Math.PI, tau=pi*2, {sin,cos,pow,sqrt,abs,min,max}=Math;
export const clamp=(n,a=0,b=1)=>min(b,max(a,n)), smooth=n=>clamp(n)**2*(3-2*clamp(n));
export function random(seed){ return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296) }
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group(); parent.add(g); g.position.set(x,y,z); return g;
}
export function dispose(g){
  g.removeFromParent();
  g.traverse(o=>{ if(o.isMesh){o.geometry.dispose();o.material.dispose()} });
}
export const air={mist:{value:new T.Color()}, drain:{value:0}, fogStart:{value:12},fogEnd:{value:48}, sunMap:{value:null}, sunMatrix:{value:new T.Matrix4()}, shadows:{value:1}};
const vertexShader=`
attribute vec4 tint; uniform mat4 sunMatrix;
varying vec4 tone;
varying vec3 N,V,sun;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.0);
  sun=(sunMatrix*modelMatrix*vec4(position,1.)).xyz*.5+.5;
  N=normalize(normalMatrix*normal);
  V=-p.xyz;
  tone=tint;
  gl_Position=projectionMatrix*p;
}`;
// Paint directly in display RGB. The fourth channel labels velvet, metal, ink and light.
const fragmentShader=`
uniform float fogStart,fogEnd,drain,bleach,world,flash;
uniform vec3 mist;
uniform float shadows;
uniform sampler2D sunMap;
float shadeAt(vec2 uv,float z){
  vec2 grid=uv*1024.-.5;
  vec2 f=fract(grid), p=(floor(grid)+.5)/1024.;
  vec2 u=vec2(1./1024.,0.);
  vec4 d=vec4(texture2D(sunMap,p).r,texture2D(sunMap,p+u).r,texture2D(sunMap,p+u.yx).r,texture2D(sunMap,p+u.xx).r);
  vec4 v=step(d,vec4(z));
  return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
}
varying vec4 tone;
varying vec3 N,V,sun;
void main(){
  vec3 n=normalize(N), v=normalize(V);
  vec3 l=normalize(vec3(-.48,.8,.39));
  float d=dot(n,l);
  float back=pow(1.-clamp(dot(n,v),0.,1.),3.);
  float silk=max(0.,tone.w);
  float block=0.;
  if(world>0. && shadows>.5 && max(abs(sun.x-.5),abs(sun.y-.5))<.499 && tone.w>-.5){
    vec2 offset=vec2(.00081,.000315);
    float depth=sun.z-.00105-.0024*(1.-max(d,0.));
    block=shadeAt(sun.xy,depth);
  }
  float fade=clamp(drain*world+bleach,0.,1.);
  vec3 color=tone.rgb;
  if(tone.w>-.5) color=mix(color,vec3(.995,.983,1.),fade);
  float diffuse=smoothstep(-.706,.834,d);
  vec3 shade=mix(vec3(.577,.512,.737),vec3(1.018,1.003,.978),diffuse);
  vec3 c=color*shade+vec3(.048,.024,.018)*(1.-diffuse);
  c+=max(-n.y,0.)*vec3(.13,.081,.035);
  c+=back*(vec3(.14,.11,.16)+max(n.y,0.)*vec3(.27,.19,.1));
  c+=vec3(1.,.93,.71)*smoothstep(.74,1.,d)*.025;
  float h=max(0.,dot(n,normalize(l+v)));
  c+=vec3(1.,.91,.73)*silk*(.27*pow(h,13.)+.86*pow(h,65.));
  c=mix(c,c*vec3(.73,.68,.825)+vec3(.031,.021,.048),block*world*.87);
  if(tone.w < -1.5) c=color;
  if(tone.w>1.5) c=mix(color,c,.32)+.084;
  c+=flash*vec3(1.,.87,.46);
  float fog=smoothstep(fogStart,fogEnd,V.z);
  c=mix(c,mist,fog*.975);
  gl_FragColor=vec4(c,1.);
}`;
const base=new Map(), obj=new T.Object3D(), vect=new T.Vector3(), normal=new T.Matrix3();
function cache(k,f){ if(!base.has(k))base.set(k,f());return base.get(k) }
export function mix(c,d,f){
  return [16,8,0].reduce((r,i)=>r|(Math.round((c>>i&255)*(1-f)+(d>>i&255)*f)<<i),0)
}
export const gold=0xffb433, cream=0xfff5da, pearl=0xfffaff, ink=0x452338, rose=0xf0446a;
// Bake the separate sculpted parts of each moving object into one indexed draw.
export class Clay {
  constructor(detail=1){ this.detail=detail }
  p=[]; n=[]; c=[]; i=[];
  add(geo,c,x=0,y=0,z=0,w=1,h=1,b=1,rx=0,ry=0,rz=0,s=0){
    let idx=this.p.length/3;
    const {position:p,normal:n}=geo.attributes, i=geo.index;
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,b);obj.updateMatrix();
    normal.getNormalMatrix(obj.matrix);
    for(let k=0;k<p.count;k++){
      vect.fromBufferAttribute(p,k).applyMatrix4(obj.matrix);
      this.p.push(vect.x,vect.y,vect.z);
      vect.fromBufferAttribute(n,k).applyMatrix3(normal).normalize();
      this.n.push(vect.x,vect.y,vect.z);
      let v=typeof c==='function'?c(p.getX(k),p.getY(k),p.getZ(k)):c;
      this.c.push((v>>16&255)/255,(v>>8&255)/255,(v&255)/255,s);
    }
    for(let k=0;k<(i?i.count:p.count);k++)this.i.push(idx+(i?i.array[k]:k));
    return this;
  }
  egg(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,s=0,q=10){
    q=max(5,Math.round(q*this.detail));
    return this.add(cache('e'+q,()=>new T.SphereGeometry(1,q,Math.ceil(q*.69))),c,x,y,z,w,h,d,rx,ry,rz,s);
  }
  box(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,s=0){
    return this.add(cache('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,rx,ry,rz,s);
  }
  cyl(c,x,y,z,rt,rb,h,s=0,q=18,rz=0,rx=0){
    q=max(6,Math.round(q*this.detail));
    return this.add(cache('c'+[rt,rb,q],()=>new T.CylinderGeometry(rt,rb,1,q)),c,x,y,z,1,h,1,rx,0,rz,s);
  }
  gem(c,x,y,z,w,h=w,d=w,s=.85,rz=0){
    return this.add(cache('g',()=>new T.OctahedronGeometry()),c,x,y,z,w,h,d,0,0,rz,s);
  }
  ring(c,x,y,z,r,t,s=0,rx=pi/2,ry=0,rz=0,q=32){
    q=max(12,Math.round(q*this.detail));
    return this.add(cache('r'+[r,t,q],()=>new T.TorusGeometry(r,t,6,q)),c,x,y,z,1,1,1,rx,ry,rz,s);
  }
  line(c,points,r,s=0,q=0,segs=6){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return this.add(new T.TubeGeometry(curve,q||max(4,points.length*2),r,segs,false),c,0,0,0,1,1,1,0,0,0,s);
  }
  // Parametric surface, u across, v along. Faces point towards du cross dv.
  skin(c,U,V,fn,s=0,flip=false){
    const verts=[],idx=[];
    for(let j=0;j<=V;j++)for(let k=0;k<=U;k++){
      verts.push(...fn(k/U,j/V));
      if(k<U&&j<V){
        const a=k+j*(U+1),b=a+U+1;
        idx.push(...(flip?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]));
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();
    return this.add(geo,c,0,0,0,1,1,1,0,0,0,s);
  }
  mesh(parent,world=0,x=0,y=0,z=0){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
    geo.setAttribute('tint',new T.Float32BufferAttribute(this.c,4));
    geo.setIndex(this.i);
    const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...air,
      world:{value:world},bleach:{value:0},flash:{value:0}},side:T.DoubleSide});
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
  }
}
export function shadow(parent,x,z,w,d,alpha=.33,y=.012,c=0x462039){
  const m=new T.Mesh(new T.PlaneGeometry(w*2,d*2),new T.ShaderMaterial({
    uniforms:{alpha:{value:alpha},color:{value:new T.Color(c).convertLinearToSRGB()}},
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st; void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float alpha;uniform vec3 color;
    void main(){gl_FragColor=vec4(color,alpha*(1.-smoothstep(.15,1.,dot(st,st))));}`
  }));
  m.layers.set(1);m.position.set(x,y,z);m.rotation.x=-pi/2;parent.add(m);return m;
}
export function groundShade(g,w,d){
  shadow(g,w*.31,-d*.12,w*1.32,d*1.01,.23);
  shadow(g,0,0,w*.94,d*.84,.34,.017);
}

// A single orthographic depth pass covers the play area, independent of the scenery's size.
export function sunlight(renderer,scene){
  const target=new T.WebGLRenderTarget(1024,1024,{depthTexture:new T.DepthTexture(1024,1024)});
  const sun=new T.OrthographicCamera(-7,7,7,-7,.1,33);
  const depth=new T.MeshDepthMaterial({side:T.BackSide});
  depth.colorWrite=false;
  air.sunMap.value=target.depthTexture;
  return (x)=>{
    sun.position.set(x-6.1,12,7.5);
    sun.lookAt(x,0,0);sun.updateMatrixWorld();
    air.sunMatrix.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
    renderer.setRenderTarget(target);scene.overrideMaterial=depth;
    renderer.render(scene,sun);scene.overrideMaterial=null;
    renderer.setRenderTarget(null);
  };
}
