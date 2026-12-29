// 開発・核の計測用のページ：群れと仮の地面だけ
import*as T from'three';import{Engine,shader,depthFrag,u}from'./engine.js';import{unpack,asset}from'./bin.js';import{load,DT}from'./flock.js';import{Birds}from'./birds.js';import{V}from'./color.js';
const cv=document.querySelector('canvas');const Q=new URLSearchParams(location.search);const w=+(Q.get('w')||960),h=+(Q.get('h')||540);cv.style.width=w+'px';cv.style.height=h+'px';
const eng=new Engine(cv,{msaa:+(Q.get('aa')||4),shadow:+(Q.get('sh')||2048)});eng.resize(w,h,1);eng.bakeSky();
const F=await load(await asset('flock.wasm'));const B=new Birds(eng,F,unpack(await asset('bird.bin')));
const g=new T.PlaneGeometry(1200,1200,1,1).rotateX(-Math.PI/2);const gm=new T.Mesh(g,shader({vert:'out vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',frag:`in vec3 vP;void main(){vec3 n=vec3(0,1,0);vec3 a=mix(${V(.50,.09,115)},${V(.58,.10,100)},fbm(vP.xz*.2));vec3 c=a/PI*uSunC*max(dot(n,uSun),0.)*sunVis(vP,n,gl_FragCoord.xy)+a*amb(vP,n,n,1.);o=vec4(fog(c,vP),1.);}`}));eng.add(gm,{});
F.heights(-256,-256,2.0078431,()=>0);
export const path=t=>({FOCX:Math.sin(t*.16)*34,FOCY:26+8*Math.sin(t*.23),FOCZ:-34+Math.sin(t*.32+1)*20});
window.D={path,T,eng,F,B,u,DT,run(sec){const n=Math.round(sec/DT);for(let i=0;i<n;i++){F.set(path(F.t));F.step()}},look(p,t,fov=38){eng.cam.position.set(...p);eng.cam.fov=fov;eng.cam.lookAt(...t);eng.cam.updateProjectionMatrix();eng.focus.set(...t)},draw(){B.update();eng.r.info.reset();eng.frame()},ready:true};
