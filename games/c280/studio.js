// The same local geometry and texture library is used by the pitch and the toy figures.
'use strict';
const Studio=(()=>{
 const T=THREE, pi=Math.PI, tau=2*pi;
 const clamp=Pitch.clamp;
 function random(seed){
   return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 }
 const rand=random(1987);
 function noise(scale,n){
   const a=Float32Array.from({length:scale*scale},()=>rand()-.5);
   return (x,y)=>{
     x*=scale/n;y*=scale/n;
     const i=x|0,j=y|0,k=(i+1)%scale,l=(j+1)%scale;
     const u=x-i,v=y-j;
     return (a[j*scale+i]*(1-u)+a[j*scale+k]*u)*(1-v)+(a[l*scale+i]*(1-u)+a[l*scale+k]*u)*v;
   };
 }
 function tex(n,data,srgb=false){
   const t=new T.DataTexture(data,n,n,T.RGBAFormat);
   if(srgb)t.colorSpace=T.SRGBColorSpace;
   t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;
   t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
   return t;
 }
 function surface(n,fn){
   const color=new Uint8ClampedArray(n*n*4),relief=new Uint8ClampedArray(n*n*4);
   const lo=noise(12,n),hi=noise(72,n);
   for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
     const a=lo(x,y),b=hi(x,y),z=rand()-.5;
     const [r,g,bv,h,rough]=fn(x,y,a,b,z);
     color[i]=r;color[i+1]=g;color[i+2]=bv;color[i+3]=255;
     relief[i]=h;relief[i+1]=rough;relief[i+2]=180;relief[i+3]=255;
   }
   return [tex(n,new Uint8Array(color.buffer),true),tex(n,new Uint8Array(relief.buffer))];
 }
 function turf(){
   const fibers=new Float32Array(1024*1024);
   for(let i=0;i<256000;i++){
     const x=rand()*1024,y=rand()*1024,len=3+rand()*8,slant=rand()-.42,c=rand()-.47;
     for(let j=0;j<len;j++)fibers[((y+j)&1023)*1024+((x+slant*j)&1023)]+=c*(1-j/len);
   }
   return surface(1024,(x,y,a,b,z)=>{
     const f=fibers[y*1024+x],v=16*a+9*b+24*f+17*z,p=(y>>8)%2;
     return [62+v*1.16+p*29,163+v+p*20,71+v*.65+p*1,125+65*f+42*z,213+42*a];
   });
 }
 function knit(){
   return surface(512,(x,y,a,b,z)=>{
     const thread=Math.sin((x+Math.sin(y*.8))*.97)*Math.cos(y*.91);
     const c=244+8*thread+10*b+11*z;
     return [c,c,c,125+thread*72+46*z,207+32*thread];
   });
 }
 function leather(){
   return surface(512,(x,y,a,b,z)=>{
     const holes=(x%12-6)**2+(y%12-6)**2<3;
     const c=246+9*b+13*z-(holes?20:0);
     return [c,c,c,135+75*z+36*b-(holes?87:0),155+50*b+45*z];
   });
 }
 function peach(){
   return surface(512,(x,y,a,b,z)=>[252+6*a,248+11*a+3*z,246+14*a+5*b,125+30*z,205+25*a+18*z]);
 }
 function hair(){
   return surface(512,(x,y,a,b,z)=>{
     const strand=Math.cos(.54*x+Math.sin(y*tau/256)*2);
     const c=235+11*strand+18*a+12*z;
     return [c,c,c,125+36*strand+15*z,162+28*b+18*strand];
   });
 }
 function lumber(){
   return surface(512,(x,y,a,b,z)=>{
     const v=8*Math.sin(.098175*x+9*a+1.5*b)+9*z;
     return [238+v,222+v,198+v,115+4*v,186+24*a];
   });
 }
 function plaster(){
   return surface(512,(x,y,a,b,z)=>{
     const v=9*a+8*b+17*z;
     return [246+v,245+v,243+v,120+64*z+23*b,219+28*b];
   });
 }
 function leaves(){
   return surface(512,(x,y,a,b,z)=>{
     const v=36*a+19*b+7*z;
     return [233+v,241+v,226+v,120+v*3,217+29*b];
   });
 }
 function lacquer(){
   return surface(512,(x,y,a,b,z)=>[247+7*a+5*z,247+7*a,249+8*b,123+18*z,163+38*a+24*z]);
 }
 function shade(){
   const data=new Uint8Array(512*512*4);
   for(let y=0,i=0;y<512;y++)for(let x=0;x<512;x++,i+=4){
     const r=((x-256)**2+(y-256)**2)/65536;
     data[i]=data[i+1]=data[i+2]=255;data[i+3]=255*Math.max(0,1-r)**2.8;
   }
   return tex(512,data,true);
 }
 const mats={};
 function standard(name,make,roughness,bumpScale,metalness=0){
   const [map,relief]=make();
   mats[name]=new T.MeshStandardMaterial({map,bumpMap:relief,bumpScale,roughnessMap:relief,roughness,metalness});
 }
 standard('turf',turf,1,.045);standard('shirt',knit,1,.012);standard('ball',leather,.76,.008);
 standard('skin',peach,.94,.005);standard('hair',hair,.79,.009);standard('wood',lumber,.93,.016);
 standard('wall',plaster,.98,.009);standard('leaf',leaves,.95,.027);standard('toy',lacquer,.68,.006,.055);
 mats.glass=mats.toy.clone();mats.glass.metalness=.27;mats.glass.roughness=.33;
 // Far-away objects share their real surface maps, without expensive normal derivatives.
 for(const [name,src] of Object.entries({far:'shirt',paint:'wall',grass:'leaf',trim:'toy',ink:'hair'}))
   mats[name]=new T.MeshLambertMaterial({map:mats[src].map});
 mats.light=new T.MeshBasicMaterial({map:mats.toy.map});
 mats.white=new T.MeshBasicMaterial();
 mats.ao=new T.MeshBasicMaterial({map:shade(),transparent:true,opacity:.62,color:0x1a331c,depthWrite:false});
 mats.halo=new T.MeshBasicMaterial({map:mats.ao.map,transparent:true,opacity:.62,blending:T.AdditiveBlending,depthWrite:false});
 mats.sky=new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 dir;
     void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 dir;
     void main(){
       float v=smoothstep(-.034,.209,normalize(dir).y);
       gl_FragColor=vec4(mix(vec3(.86,.965,1.),vec3(.035,.555,.97),pow(v,.64)),1.);
     }`
 });
 const geo={};
 function ballGeo(n,m){return new T.SphereGeometry(1,n,m)}
 geo.o=ballGeo(20,14);geo.egg=ballGeo(36,24);geo.pebble=ballGeo(12,8);
 geo.far=ballGeo(8,5);geo.sprig=new T.ConeGeometry(1,1,4,1);geo.disc=new T.CylinderGeometry(1,1,1,28);
 geo.cast=new T.PlaneGeometry(2,2).rotateX(-pi/2);
 geo.dot=new T.CircleGeometry(1,40).rotateX(-pi/2);
 geo.line=new T.PlaneGeometry(1,1).rotateX(-pi/2);
 geo.ring=new T.TorusGeometry(1,.022,10,80).rotateX(pi/2);
 function bevel(radius=.16){
   const g=new T.BoxGeometry(1,1,1,5,5,5),p=g.attributes.position,n=g.attributes.normal;
   const a=new T.Vector3(),b=new T.Vector3(),m=.5-radius;
   for(let i=0;i<p.count;i++){
     a.fromBufferAttribute(p,i);
     b.copy(a).clampScalar(-m,m);
     a.sub(b).normalize();n.setXYZ(i,a.x,a.y,a.z);a.multiplyScalar(radius).add(b);
     p.setXYZ(i,a.x,a.y,a.z);
   }
   return g;
 }
 geo.block=bevel(.09);geo.soft=bevel(.24);
 geo.box=new T.BoxGeometry(1,1,1);
 function lathe(name,points,n=32){
   geo[name]=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),n);
 }
 function tube(name,points,r,detail=18,radial=8){
   geo[name]=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),detail,r,radial,false);
 }
 function badge(name,n,inner,thick=.1,round=.045){
   const s=new T.Shape();
   for(let i=0;i<2*n;i++){
     const r=i%2?inner:1,x=r*Math.sin(pi*i/n),y=r*Math.cos(pi*i/n);
     if(i)s.lineTo(x,y);else s.moveTo(x,y);
   }
   s.closePath();
   geo[name]=new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:true,bevelSegments:3,bevelSize:round,bevelThickness:round});
 }
 badge('star',5,.53,.15,.065);badge('spark',4,.34,.1,.03);badge('pent',5,.81,.03,.01);
 const m=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),e=new T.Euler(),v=new T.Vector3(),c=new T.Color();
 function compose(mat,x,y,z,w,h,d,rx,ry,rz){
   return mat.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),v.set(w,h,d));
 }
 class Batch{
   constructor(parent,moving=false,shadows=true){
     this.group=new T.Group();parent.add(this.group);this.moving=moving;this.shadows=shadows;
     this.pools=new Map();this.index=0;this.stack=Array.from({length:16},()=>new T.Matrix4());
   }
   begin(){for(const b of this.pools.values())b.count=0}
   push(x,y,z,rx=0,ry=0,rz=0,w=1,h=w,d=w){
     const a=this.stack[this.index++];
     compose(this.stack[this.index],x,y,z,w,h,d,rx,ry,rz).premultiply(a);
   }
   pop(){this.index--}
   add(shape,mat,color,x,y,z,w=1,h=w,d=w,rx=0,ry=0,rz=0,shadow=true){
     const cast=this.shadows&&shadow&&mat!=='ao'&&mat!=='halo'&&mat!=='light'&&mat!=='white';
     const id=shape+'-'+mat+Number(cast);
     let b=this.pools.get(id);
     if(!b||b.count===b.instanceMatrix.count){
       const old=b;
       b=new T.InstancedMesh(geo[shape],mats[mat],old?old.count*2:16);
       b.count=0;b.frustumCulled=false;b.castShadow=cast;b.receiveShadow=!['ao','light','grass','paint','halo','white'].includes(mat);
       if(this.moving)b.instanceMatrix.setUsage(T.DynamicDrawUsage);
       b.setColorAt(0,c.set(0xffffff));
       if(old){
         b.count=old.count;b.instanceMatrix.array.set(old.instanceMatrix.array);b.instanceColor.array.set(old.instanceColor.array);
         this.group.remove(old);old.dispose();
       }
       this.group.add(b);this.pools.set(id,b);
     }
     compose(m,x,y,z,w,h,d,rx,ry,rz);
     if(this.index)m.premultiply(this.stack[this.index]);
     b.setMatrixAt(b.count,m);b.setColorAt(b.count++,c.set(color));
   }
   ao(x,z,w,d,y=.013){this.add('cast','ao',0xffffff,x,y,z,w,1,d)}
   end(){
     for(const b of this.pools.values()){
       b.visible=b.count>0;
       if(!b.visible)continue;
       b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true;
     }
   }
 }
 return {T,pi,tau,clamp,random,geo,mats,bevel,lathe,tube,badge,Batch};
})();
