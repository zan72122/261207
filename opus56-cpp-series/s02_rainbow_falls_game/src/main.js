import * as THREE from 'three';
import {U,initCore,V,SUN,lc,okc,mix} from './core.js';
import {Pipeline} from './render.js';
import * as W from './world.js';
import {buildWater} from './water.js';
import {buildFalls} from './falls.js';
import {Clouds} from './clouds.js';
import {Flora,buildGrass,buildVines} from './flora.js';
const infoOff=0;const cv=document.getElementById('c');const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});renderer.toneMapping=THREE.NoToneMapping;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
initCore();const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(41,1.6,.1,400);const pipe=new Pipeline(renderer,scene,cam);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.color.copy(U.uSunE.value);sun.layers.enableAll();sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:90});sun.shadow.normalBias=.03;sun.shadow.radius=2;scene.add(sun,sun.target);
W.buildSky(scene);const pm=new THREE.PMREMGenerator(renderer);U.uDay.value=1;{const es=new THREE.Scene();W.buildSky(es).layers.set(0);scene.environment=pm.fromScene(es,0,.1,50).texture;}
const rock=W.buildRock(scene);W.buildBed(scene);buildWater(scene,pipe);const falls=buildFalls(scene,pipe);const clouds=new Clouds(scene,pipe);
for(let i=0;i<14;i++)clouds.add({p:V(-14+i*2.2,.1,-13-Math.abs(i-6)*.0+2*Math.sin(i*2.1)),s:1.5+.5*Math.sin(i*3.3),hue:i/13,yaw:i});clouds.build();
const flora=new Flora(scene);for(let i=0;i<9;i++)flora.add('lily',{p:V(-5+i*1.3,.01,2+Math.sin(i*2)*1.6),yaw:i,s:1.1,open:i/8,hue:i%2});['anemone','crocus','daisy','poppy','myosotis','rose'].forEach((n,k)=>{for(let i=0;i<5;i++){const x=5.6+i*.5,z=5.2+k*.4;flora.add(n,{p:V(x,W.heightAt(x,z),z),open:i/4,hue:i%2,s:1.5,yaw:i,stem:n==='rose'?.1:undefined});}});
const vines=buildVines(scene,flora);flora.build();buildGrass(scene);
U.uBand.value.fill(1);U.uMist.value=.1;
function view(p,t,fov){cam.position.set(...p);cam.lookAt(...t);cam.fov=fov||41;cam.updateProjectionMatrix();sun.target.position.set(t[0],0,t[2]);sun.position.copy(sun.target.position).addScaledVector(SUN,45);}
window.__t={view,cam,U,renderer,pipe,THREE,scene,flora,clouds,W,rock,frame(w,h,t){U.uT.value=t;cam.aspect=w/h;cam.updateProjectionMatrix();pipe.size(w,h,1);rock.sync();clouds.update(.01);renderer.info.autoReset=false;renderer.info.reset();pipe.render();return renderer.info.render.triangles+' calls '+renderer.info.render.calls;}};window.__ready=1;
