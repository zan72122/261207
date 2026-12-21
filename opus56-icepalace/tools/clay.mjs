// 造形確認用: bin(メッシュ群) を粘土色で多視点描画  node tools/clay.mjs mesh.json out.png "yaw,pitch,dist,cx,cy,cz;..." [w h cols]
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path';
const require=createRequire(import.meta.url); const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const [,,meshF,out,views,w='480',h='600',cols='4']=process.argv;
const three=path.resolve('node_modules/three/build/three.module.js');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const p=await b.newPage(); p.on('console',m=>{const t=m.text(); if(m.type()=='error')console.log(t)}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://x/**',r=>{const u=new URL(r.request().url()); if(u.pathname=='/')return r.fulfill({contentType:'text/html',body:'<canvas id=c></canvas>'});
 const f=u.pathname=='/mesh'?path.resolve(meshF):path.join(path.dirname(three),u.pathname); r.fulfill({path:f,contentType:f.endsWith('js')?'text/javascript':'application/octet-stream'})});
await p.goto('http://x/');
const url=await p.evaluate(async({views,w,h,cols})=>{
 const T=await import('http://x/three.module.js'); const M=await (await fetch('/mesh')).json();
 const V=views.split(';').map(s=>s.split(',').map(Number)); const rows=Math.ceil(V.length/cols);
 const r=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true}); r.setPixelRatio(1); r.setSize(w*cols,h*rows);
 r.toneMapping=T.ACESFilmicToneMapping; r.setScissorTest(true);
 const s=new T.Scene(); s.background=new T.Color(0x5a6470); const b64=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer;
 for(const m of M){const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(b64(m.p)),3)); g.setIndex(new T.BufferAttribute(new Uint32Array(b64(m.i)),1));
  if(m.c)g.setAttribute('color',new T.BufferAttribute(new Float32Array(b64(m.c)),3)); g.computeVertexNormals();
  s.add(new T.Mesh(g,new T.MeshStandardMaterial({color:m.color||0xffffff,vertexColors:!!m.c,roughness:m.rough??.55,side:T.DoubleSide,transparent:!!m.opacity,opacity:m.opacity||1})))}
 const k=new T.DirectionalLight(0xffe2c4,3.2), f=new T.DirectionalLight(0x9fc4ff,1.0), a=new T.HemisphereLight(0xcfe0ff,0x806a60,1.1); s.add(k,f,a,k.target,f.target);
 V.forEach((v,i)=>{const [yaw,pit,d,cx,cy,cz,fov=20]=v; const c=new T.PerspectiveCamera(fov,w/h,.01,100); const y=yaw*Math.PI/180,q=pit*Math.PI/180;
  c.position.set(cx+d*Math.sin(y)*Math.cos(q),cy+d*Math.sin(q),cz+d*Math.cos(y)*Math.cos(q)); c.lookAt(cx,cy,cz);
  k.position.set(cx+3,cy+3,cz+3.5);k.target.position.set(cx,cy,cz);f.position.set(cx-4,cy+1,cz+1);f.target.position.set(cx,cy,cz);
  const x=(i%cols)*w,yy=(rows-1-Math.floor(i/cols))*h; r.setViewport(x,yy,w,h); r.setScissor(x,yy,w,h); r.render(s,c)});
 return r.domElement.toDataURL('image/png')},{views,w:+w,h:+h,cols:+cols});
fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64')); await b.close();
