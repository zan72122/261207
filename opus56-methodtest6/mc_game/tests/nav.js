// 掘った丘の上に「立てる升」（点）と「道」（管）を重ねて描き、当たり判定の簡略化が見た目の網と合っているかを目で見る。
import * as THREE from 'three';import {stage} from '../src/dev/stage.js';import {mat} from '../src/render/lib.js';import {okl} from '../src/render/color.js';import {rng} from '../src/core/noise.js';
import {Nav,Walker,bodyBalls} from '../src/core/nav.js';import {Body,collideAll} from '../src/core/bodies.js';import {TREE} from '../src/game/layout.js';
const S=await stage({opened:2}),F=S.F,R=rng(41);
// 正面のふもとから、きのこのたまご石まで通じる洞窟と、丘じゅうの掘り跡
const tun=[[5.2,1.2,9.6],[5.2,1.0,8.4],[5.1,.8,7.2],[5,.7,6],[4.9,.6,4.9],[4.8,.5,3.6]];for(const[x,y,z]of tun)S.dig(x,y,z,1.35);
for(let i=0;i<46;i++){const a=R()*6.28,q=2+R()*8,x=Math.cos(a)*q,z=Math.sin(a)*q,y=F.ground(x,9.9,z);if(y!=null){const n=F.normal(x,y,z);S.dig(x-n[0]*.35,y-n[1]*.35,z-n[2]*.35,1.3,{seed:i})}}
S.light.set('a',4.7,0,1.3,3,9,9);S.light.set('b',5,1.4,6.6,9,6,3);S.settleLight();
const t0=performance.now(),nav=new Nav(F,{blocks:[{x:TREE[0],z:TREE[1],r:.75,y0:5,y1:14}]}),tNav=performance.now()-t0;
// 色だけの印。depth=false は土ごしにも見える
const flat=(c,a=1,depth=true)=>{const m=mat({vs:'out vec3 vC;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}',fs:'uniform vec3 uC;uniform float uA;void main(){outC=vec4(uC*uA,uA);}',uniforms:{uC:{value:new THREE.Color(...c)},uA:{value:a}}});m.transparent=a<1||!depth;m.depthTest=depth;m.depthWrite=depth;m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;return m};
const M4=new THREE.Matrix4(),dots=[];for(let c=0;c<nav.cnt.length;c++)for(let q=0;q<nav.cnt[c];q++)dots.push(nav.node(c*8+q));
const g=new THREE.InstancedMesh(new THREE.SphereGeometry(.065,8,6),flat(okl(.86,.16,95)),dots.length);dots.forEach((p,i)=>g.setMatrixAt(i,M4.makeTranslation(p[0],p[1]+.05,p[2])));S.scene.add(g);
const report={升を作る_ms:+tNav.toFixed(1),立てる升:dots.length,道:[]};
const tube=(pts,c,lift=.16)=>{const v=pts.map(p=>new THREE.Vector3(p[0],p[1]+lift,p[2]));if(v.length<2)return;const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v,false,'catmullrom',0),Math.max(8,v.length*4),.055,6);for(const d of[false,true]){const m=new THREE.Mesh(geo,flat(c,d?1:.28,d));m.renderOrder=d?1:2;S.scene.add(m)}};
const ball=(p,r,c,a=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),flat(c,a));m.position.set(...p);S.scene.add(m)};
const routes=[[[0,0,13.5],[6.2,.2,.4],350],[[-9,0,9],[7.2,3,-3],150],[[10,0,8],[-6.5,2.5,-3.5],230],[[0,0,13.5],[-4.7,-3,2.7],300]];
for(const[a,b,h]of routes){const w=new Walker(nav,a),P=w.go(b),tr=[];ball([a[0],F.ground(a[0],5,a[2])??0,a[2]],.16,okl(.7,.2,h));
  for(let i=0;i<2400&&!w.done;i++){w.step(1/60);if(i%3===0)tr.push([...w.pos]);if(i%70===35){const o=bodyBalls(...w.pos,w.n,nav.r,nav.H,[]);ball(o.slice(0,3),nav.r,okl(.72,.13,h),.45);ball(o.slice(3),nav.r,okl(.72,.13,h),.45)}}
  tube(tr,okl(.68,.21,h));P.pts.forEach((p,i)=>ball([p[0],p[1]+.16,p[2]],.12,okl(P.hop[i]?.9:.55,.2,h)));ball([b[0],b[1],b[2]],.14,okl(.95,.05,h));
  report.道.push({折れ点:P.pts.length,跳ぶ:P.hop.filter(Boolean).length,届く:P.reached,着いた:Math.hypot(w.pos[0]-P.end[0],w.pos[1]-P.end[1],w.pos[2]-P.end[2])<.3,抜け:w.squeezed})}
const L=[];for(let i=0;i<14;i++){const a=R()*6.28;L.push(new Body(F,[Math.cos(a)*(2+R()*6),9,Math.sin(a)*(2+R()*6)],.3+R()*.1))}for(let i=0;i<900;i++){for(const b of L)b.step(1/60);collideAll(L)}for(const b of L)ball(b.p,b.r,okl(.6,.09,30));report.玉={止まった:L.filter(b=>b.sleeping).length,数:L.length};
window.__report=report;
window.__shots={hill:()=>{S.look([3,9.5,21],[1,2.4,2],46);S.frame();S.frame()},cave:()=>{S.lamp([5.2,1.9,8.6],[0,-.15,-1],7);S.look([5.3,2.0,9.4],[5,.2,2],72);S.frame();S.frame()}};window.__ready=true;
