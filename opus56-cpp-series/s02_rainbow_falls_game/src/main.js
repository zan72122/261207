// main.js — sets the stage, runs the loop, keeps the frame rate
import * as THREE from 'three';
import {U,initCore,V,SUN,okc,clamp} from './core.js';
import {Pipeline} from './render.js';
import * as W from './world.js';
import {buildWater} from './water.js';
import {buildFalls} from './falls.js';
import {Clouds} from './clouds.js';
import {Flora,buildGrass,buildVines} from './flora.js';
import {Princess} from './princess.js';
import {Fish} from './fish.js';
import {FX,Butterflies} from './fx.js';
import {buildBow} from './bow.js';
import {Hud} from './hud.js';
import {Audio} from './audio.js';
import {Game} from './game.js';
import {MEANING,FIRED} from './meaning.js';
import {makeBot} from '../tests/bot.js';
const Q=new URLSearchParams(location.search),TEST=Q.has('test')||!!window.__TEST;const cv=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:TEST});renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=false;
initCore();const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(41,1.4,.12,400),pipe=new Pipeline(renderer,scene,cam);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.layers.enableAll();sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:14,bottom:-14,near:1,far:95});sun.shadow.normalBias=.045;sun.shadow.bias=-.0012;sun.shadow.radius=2;scene.add(sun,sun.target);
W.buildSky(scene);{const pm=new THREE.PMREMGenerator(renderer);U.uDay.value=.8;const es=new THREE.Scene();W.buildSky(es).layers.set(0);scene.environment=pm.fromScene(es,0,.1,50).texture;pm.dispose();U.uDay.value=0;}
const rock=W.buildRock(scene);W.buildBed(scene);W.buildPools(scene);const water=buildWater(scene,pipe),falls=buildFalls(scene,pipe),clouds=new Clouds(scene,pipe),flora=new Flora(scene),vines=buildVines(scene,flora),P=new Princess(scene),fish=[];for(let i=0;i<7;i++)fish.push(new Fish(scene,i,.44));
const fx=new FX(scene,pipe),bf=new Butterflies(scene),bow=buildBow(scene,pipe),hud=new Hud(),au=new Audio();
const G=new Game({scene,cam,pipe,sun,rock,falls,clouds,flora,vines,P,fish,fx,bf,bow,hud,au});flora.build();clouds.build();buildGrass(scene);
let dpr=Math.min(window.devicePixelRatio||1,1.25),lo=.7,hi=Math.min(window.devicePixelRatio||1,1.5);if(Q.has('dpr'))dpr=lo=hi=+Q.get('dpr');
function size(){const w=innerWidth,h=innerHeight;cv.style.width=w+'px';cv.style.height=h+'px';pipe.size(w,h,dpr);G.resize(w,h);}
addEventListener('resize',size);size();G.reset(TEST&&!Q.has('save')?null:Game.load());
const pos=e=>[e.clientX,e.clientY];cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}G.down(e.pointerId,...pos(e));},{passive:false});cv.addEventListener('pointermove',e=>{e.preventDefault();G.move(e.pointerId,...pos(e));},{passive:false});const end=e=>{e.preventDefault();G.up_(e.pointerId);};cv.addEventListener('pointerup',end,{passive:false});cv.addEventListener('pointercancel',e=>{delete G.ptr[e.pointerId];});for(const t of ['touchstart','touchmove','touchend','gesturestart','contextmenu','dblclick','selectstart'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{if(au.ctx){document.hidden?au.ctx.suspend():au.ctx.resume();}});cv.addEventListener('webglcontextlost',e=>{e.preventDefault();});cv.addEventListener('webglcontextrestored',()=>location.reload());
const draw=()=>{renderer.info.reset();pipe.render(r=>hud.render(r));};
let last=0,acc=0,cnt=0,bad=0;function loop(now){requestAnimationFrame(loop);const ms=Math.min(100,now-last||16);last=now;G.update(Math.min(.05,ms/1000));draw();
  // keep it smooth: trade pixels for time, slowly
  acc+=ms;if(++cnt>=45){const m=acc/cnt;acc=cnt=0;let d=dpr;if(m>25&&dpr<=lo+.03)pipe.half=true;if(m>21)d=Math.max(lo,dpr*(m>30?.84:.92));else if(m<17.4&&dpr<hi&&bad<3)d=Math.min(hi,dpr*1.05);if(Math.abs(d-dpr)>.01){if(d<dpr)bad++;dpr=d;pipe.size(innerWidth,innerHeight,dpr);}}}
window.__game={makeBot,G,U,cam,pipe,renderer,MEANING,FIRED,W,V,THREE,okc,step(n=1,dt=1/30){for(let i=0;i<n;i++)G.update(dt);return G.state();},draw(w,h,d){if(w){pipe.size(w,h,d||1);G.resize(w,h);cv.style.width=w+'px';cv.style.height=h+'px';}G.update(.0001);draw();return renderer.info.render.triangles+'/'+renderer.info.render.calls;},free(p,t,f){cam.position.set(...p);cam.lookAt(...t);cam.fov=f||41;cam.updateProjectionMatrix();draw();},state:()=>G.state(),tap:(x,y)=>G.tap(x,y),where:(a,b)=>G.where(a,b)};
P.ready.then(()=>{G.update(.016);draw();const v=document.getElementById('v');if(v){v.style.opacity=0;setTimeout(()=>v.remove(),1200);}window.__ready=1;if(!TEST)requestAnimationFrame(t=>{last=t;loop(t);});});
