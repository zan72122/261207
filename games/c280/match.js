'use strict';
const Game=(()=>{
 const {T,pi,Batch,clamp}=Studio;
 const canvas=document.querySelector('canvas');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.09,200);
 scene.fog=new T.FogExp2(0xc4ebff,.027);
 const sun=new T.DirectionalLight(0xffe7bc,2.24);
 sun.position.set(-8,15,7);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-11,right:11,bottom:-12,top:12,near:.4,far:43});
 sun.target.position.set(0,0,-4);
 sun.shadow.mapSize.set(1280,1280);sun.shadow.bias=-.00032;sun.shadow.normalBias=.026;sun.shadow.radius=2;
 scene.add(sun,sun.target,new T.HemisphereLight(0xeff7ff,0xffebd3,1.69));
 const rim=new T.DirectionalLight(0xbcefff,1.19);
 rim.position.set(3,6,-8);scene.add(rim);
 const world=new Neighborhood.Landscape(scene),people=new Batch(scene,true),ball=Players.panels();
 scene.add(ball);
 let g=Pitch.start();
 function size(){
   const w=innerWidth,h=innerHeight;
   renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,1760/w));renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 size();addEventListener('resize',size);
 const hud=new Playthings.Hud(),effects=new Playthings.Effects(scene);
 const mix=(a,b,v)=>a+(b-a)*v;
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const chase=(a,b,dt,k)=>mix(a,b,1-Math.exp(-dt*k));
 let mute=false,audio,noise,active=null,pull=0,cx=0,sweep=0,near=0;
 function unlock(){
   if(!window.AudioContext&&!window.webkitAudioContext)return;
   if(!audio){
     audio=new (window.AudioContext||window.webkitAudioContext)();
     noise=audio.createBuffer(1,audio.sampleRate*.32,audio.sampleRate);
     const data=noise.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   }
   if(audio.state==='suspended')audio.resume();
 }
 // Soft impact and filtered air noise only. No recording or soundtrack.
 function sound(kind){
   if(!audio||mute)return;
   const at=audio.currentTime;
   const rush=['fall','shoot','stage','win'].includes(kind);
   const src=rush?audio.createBufferSource():audio.createOscillator();
   const filter=audio.createBiquadFilter(),env=audio.createGain();
   const end=at+(rush?.298:.154);
   if(rush){
     src.buffer=noise;filter.type='bandpass';
     filter.frequency.setValueAtTime(kind==='fall'?510:3200,at);
     filter.frequency.exponentialRampToValueAtTime(180,end);
   }else{
     const start=kind==='bounce'?182:kind==='NUTMEG'?880:kind==='CUT'?655:455;
     src.frequency.setValueAtTime(start,at);src.frequency.exponentialRampToValueAtTime(start*.32,end);
     filter.frequency.value=1660;
   }
   env.gain.setValueAtTime(.001,at);env.gain.linearRampToValueAtTime(rush?.34:.121,at+.013);
   env.gain.exponentialRampToValueAtTime(.001,end);
   src.connect(filter);filter.connect(env);env.connect(audio.destination);src.start(at);src.stop(end);
 }
 function handle(e){
   e.preventDefault();
   const x=e.clientX,y=e.clientY,id=e.pointerId;
   if(e.type==='pointerdown'){
     if(active!==null||e.button!==0)return;
     unlock();
     const hit=hud.hit(x,y,g);
     if(hit==='sound'){mute=!mute;sound('bounce');return}
     if(g.review||hit==='friends'){
       g.review=!g.review;g.reviewTime=0;sound('bounce');return;
     }
     if(hit==='replay'){g=Pitch.start();cx=pull=sweep=near=0;effects.particles.length=0;return}
     active=id;canvas.setPointerCapture(id);
     Pitch.press(g,x,y,e.timeStamp,innerHeight);
   }else if(active===id){
     if(e.type==='pointermove'){Pitch.drag(g,x,y,e.timeStamp);return}
     active=null;
     if(e.type==='pointerup'){
       const p=ball.position.clone().project(camera);
       Pitch.release(g,x,y,e.timeStamp,innerWidth*(p.x+1)/2,innerHeight*(1-p.y)/2);
     }else g.finger=null;
   }
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])
   canvas.addEventListener(type,handle);
 addEventListener('contextmenu',e=>e.preventDefault());
 addEventListener('blur',()=>{g.finger=null;active=null});
 function farPerson(b,k,x,z,hop,reverse){
   const {skin,hair,kit}=Players.identity(k.id);
   const f=reverse?1:-1;
   b.ao(x,z,.79,.52);
   b.add('far','far',0x243755,x,.696+hop,z,.402,.186,.283,0,0,0,false);
   b.add('far','far',kit,x,1.047+hop,z,.422,.394,.331,0,0,0,false);
   b.add('far','far',hair,x,1.852+hop,z,.612,.616,.604,0,0,0,false);
   if(!reverse){
     b.add('far','far',skin,x,1.739+hop,z-.211,.553,.48,.49,0,0,0,false);
     if(z<36)for(const j of [-1,1])b.add('far','ink',0x361931,x+j*.192,1.739+hop,z-.654,.065,.085,.049,0,0,0,false);
   }
   else {
     b.add('star','far',0xfffce5,x,1.079+hop,z+.344,.134,.134,.115,0,0,0,false);
     b.add("pebble","far",skin,x,1.749+hop,z+.193,.553,.48,.495,0,0,0,false);
     for(const j of [-1,1])b.add("far","ink",0x361931,x+j*.192,1.739+hop,z+.659,.062,.083,.043,0,0,0,false);
   }
   for(const j of [-1,1]){
     b.add('far','far',0xfff8ed,x+j*.231,.371+hop,z,.152,.384,.141,0,0,-j*.15,false);
     b.add('far','far',0x293454,x+j*.28,.125+hop,z+f*.067,.19,.123,.255,0,0,0,false);
     b.add('far','far',skin,x+j*.49,1.108+hop,z,.115,.291,.11,0,0,j*.89,false);
   }
 }
 function formation(b,finish,fall){
   const t=g.t+g.reviewTime,amount=g.team.length;
   const columns=g.review?widthFor(amount):20;
   const count=finish?amount:Math.min(amount,24);
   let left=0,right=0;
   for(let i=0;i<count;i++){
     const k=g.team[amount-1-i];
     const age=Math.max(0,t-k.join),ease=smooth(age/.98);
     const turn=smooth(age/.55);
     const sgn=k.file,row=sgn<0?left++:right++;
     const pos=g.track[Math.min(g.track.length-1,8+row*7)];
     // Leave the ball visible between the files even when the player cuts back.
     const trail=pos?pos.x:g.x;
     const laneX=clamp(mix(g.x,trail,.18),-4.45,4.45);
     let tx=laneX+sgn*(1.79+.529*(row%2)+.09*Math.sin(t*2.2+row));
     let tz=1.77+row*1.66;
     const line=Math.floor(i/columns),column=i%columns;
     if(finish){
       const f=g.review?1:smooth((t-g.finishAt)*.48);
       const nx=column-(Math.min(columns,amount-line*columns)-1)*.5;
       tx=mix(tx,nx*1.68+Math.sin(line*.31)*Math.min(1.4,columns*.067),f);
       tz=mix(tz,2.38+line*1.61+Math.abs(nx)*.187,f);
     }
     let x=mix(k.from,tx,ease),z=mix(Math.min(3.1,g.s-k.s),tz,ease);
     if(g.review){x=tx;z=tz}
     if(!finish&&z>5.65)continue;
     const dir=Math.sign(g.x-k.from)||sgn;
     x-=dir*.32*Math.sin(pi*turn);
     const bounce=finish?.28*Math.max(0,Math.sin(t*5-line*.42+column*.11)):.36*Math.sin(turn*pi);
     if(finish&&(i>57||(!g.review&&sweep>.8&&near<.55)||z>10||amount>180&&g.review)){farPerson(b,k,x,z,bounce,false);continue}
     Players.child(b,k,t,x,z,{turn:g.review?pi:dir*turn*pi,run:finish?0:turn*clamp(g.speed/4,0,1),hop:bounce,
       joy:finish?1:.78*Math.sin(turn*pi),lean:.22*dir*Math.sin(turn*pi),look:dir*.36*(1-turn),
       spread:(k.open?1:0)*(1-ease),fall:sgn*fall,detail:(i<9||finish&&i<columns)&&z<4.5?2:1});
   }
 }
 function defenders(b,fall){
   for(const r of g.rows){
     const z=g.s-r.s;
     if(z< -22)continue;
     for(const k of r.kids){
       if(z< -19.3&&!fall){
         farPerson(b,k,k.x,z,.04*Math.sin(g.t*4+k.id),true);
         continue;
       }
       const side=Math.sign(g.x-k.x)||1;
       const shove=(r===g.rows[0]?1:0)*clamp(1-Math.abs(g.x-k.x)*.18,0,1)*fall;
       const x=k.x+shove*side*.25;
       let angle=Math.atan2(g.x-x,Math.max(1.15,-z));
       angle=clamp(angle,-.96,.96);
       const p=k.step*clamp((g.t-(k.at||0))*5,0,1);
       const arch=(r.pass?.id==='NUTMEG'&&r.pass.k===k) ? .35*Math.sin(pi*clamp((z+.95)/1.58,0,1)):0;
       const foot=k.step?Math.sin(pi*clamp((g.t-k.at)*3.1,0,1)):0;
       const running=clamp(Math.abs(k.push)*1.2,0,1);
       Players.child(b,k,g.t,x,z+shove*.325+Math.abs(p)*.12+((k.id%2)-.5)*fall*.95,{
         turn:angle*.52,look:angle*.38,plant:p,lean:-p*(.23+foot*.166)+.047*Math.sin(g.t*3.1+k.id),
         hop:foot*.064+running*.34+arch,run:running,joy:running+arch*2,
         fall:(r.index%2?-1:1)*fall,detail:z< -6.7?1:2
       });
     }
   }
 }
 function widthFor(n){return Math.min(n,n<=20?5:n<=64?8:n<=178?10:n<=440?15:20)}
 function view(dt){
   const end=g.state==='PARADE';
   const dist=g.rows.length?g.rows[0].s-g.s:4;
   const normal=clamp((4.1-dist)/2.95,0,1);
   const celebrate=clamp(1-(g.t-g.passAt)*.74,0,1);
   const wide=clamp((1.4-camera.aspect)*.93,0,.21);
   pull=chase(pull,g.shot?1.36:Math.max(normal,celebrate,g.score?.52:0),dt,5.2);
   cx=chase(cx,g.x,dt,6.95);
   const lane=clamp(cx*.71,-3.75,3.75);
   const y=3.43+1.76*pull+wide,z=5.04+1.87*pull+wide;
   sweep=end?smooth((g.t-g.finishAt)/4.35):0;
   near=chase(near,g.near?1:0,dt,2.8);
   if(g.review){
     const cols=widthFor(g.score),depth=1.61*Math.ceil(g.score/cols),scale=Math.max(depth,cols*1.16);
     camera.position.set(0,3.7+.56*scale,-3.1-.27*scale);
     camera.lookAt(0,1,.5+depth*.424);
   }else if(!end){
     camera.position.set(lane,y,z);
     camera.rotation.order='YXZ';
     camera.rotation.set(-.302-.153*pull,.018*lane-.033*g.tilt,0);
   }else{
     const u=sweep*(pi+g.orbit);
     const radius=mix(6,55-near*42,sweep);
     const center=sweep*(27-near*24);
     camera.position.set(Math.sin(u)*radius,mix(y,45-near*36,sweep),center+Math.cos(u)*radius);
     camera.lookAt(0,.15,center-3*(1-sweep));
   }
   scene.fog.density=g.review?.009:mix(.023,.006,sweep*(1-near));
   sun.position.x=lane-8;sun.target.position.x=lane;
 }
 function draw(dt=0){
   const t=g.t,end=g.state==='PARADE';
   if(g.review)g.reviewTime+=dt;
   view(dt);world.update(g,end||g.review&&g.score>20);
   const a=g.state==='TUMBLE'?t-g.fallAt:0;
   const fall=smooth(a*3.6)*smooth((1.32-a)*3.5);
   people.begin();
   if(!g.review)defenders(people,fall);
   formation(people,end||g.review,fall);
   const bx=(g.review?0:g.x)+Math.sin(a*7.45)*fall*.51;
   const by=.425+(g.shot?.345+.104*Math.sin(t*15):g.lift?Math.sin(g.lift*pi/.24)*.196:Math.abs(Math.sin(g.roll))*.037);
   people.ao(bx,0,.718,.618);
   people.ao(bx,0,.476,.429);
   ball.position.set(bx,by+.29*fall*Math.abs(Math.sin(a*9)),0);
   ball.rotation.set(.176+g.roll,-.239,.145+g.sideRoll+fall*6.1);
   people.end();
   for(const f of g.fx){if(t-f.at>.16)continue;effects.burst(f.x,f.s,f.type);sound(f.type)}
   g.fx.length=0;effects.draw(g,dt);
   renderer.render(scene,camera);hud.render(renderer,g,mute);
 }
 function advance(dt){
   if(g.review)return;
   while(dt>1e-7){
     const h=Math.min(dt,1/90);
     Pitch.step(g,h);dt-=h;
   }
 }
 // On high-density displays, spend fewer pixels on slow frames before dropping below
 // one rendered pixel per CSS pixel. Hysteresis avoids reallocating buffers every frame.
 let last=0,slow=0,fast=0;
 function frame(ms){
   const delta=last?ms-last:0;
   const dt=Math.min(.091,delta*.001);
   slow=delta>40?slow+1:0;
   fast=delta>0&&delta<21?fast+1:0;
   const scale=renderer.getPixelRatio(),limit=Math.min(1.65,devicePixelRatio,1760/innerWidth);
   if(slow>=9&&scale>1){
     renderer.setPixelRatio(Math.max(1,scale-.25));slow=0;
   }else if(fast>=300&&scale<limit){
     renderer.setPixelRatio(Math.min(limit,scale+.125));fast=0;
   }
   last=ms;
   advance(dt);draw(dt);requestAnimationFrame(frame);
 }
 draw();requestAnimationFrame(frame);
 return {get state(){return g},draw,advance,get mute(){return mute}};
})();

/*
全マテリアル対応表（生成元 studio.js、パネルと芯の派生元 players.js）
色は sRGB の map、凹凸と粗さは別の線形 DataTexture の R と G。
各行は名前 ｜ 素材・用途 ｜ 生成関数と一辺の画素数 ｜ 使用マップ。
turf  ｜ 芝生・刈り目 ｜ turf 1024 ｜ map / bumpMap / roughnessMap
shirt ｜ ジャージ・鉢巻き ｜ knit 512 ｜ map / bumpMap / roughnessMap
ball  ｜ ボールの革 ｜ leather 512 ｜ map / bumpMap / roughnessMap
panels の mat ｜ 白・紺の革パネル ｜ ball の複製 512 ｜ map / bumpMap / roughnessMap / vertexColors
skin  ｜ 肌・頬・手 ｜ peach 512 ｜ map / bumpMap / roughnessMap
hair  ｜ 髪・毛束 ｜ hair 512 ｜ map / bumpMap / roughnessMap
wood  ｜ 木の幹 ｜ lumber 512 ｜ map / bumpMap / roughnessMap
wall  ｜ 左官仕上げ ｜ plaster 512 ｜ map / bumpMap / roughnessMap
leaf  ｜ 葉面 ｜ leaves 512 ｜ map / bumpMap / roughnessMap
toy   ｜ シューズ・瞳・冠・コーン・時計 ｜ lacquer 512 ｜ map / bumpMap / roughnessMap
glass ｜ 校舎の窓・ドア ｜ toy の複製 512 ｜ map / bumpMap / roughnessMap、金属度と粗さを変更
far   ｜ 遠くの服・靴下・旗・白線・芝の跡 ｜ knit 512 ｜ map
paint ｜ 建材・屋根・柵 ｜ plaster 512 ｜ map
grass ｜ 並木・草の葉・丘 ｜ leaves 512 ｜ map
trim  ｜ 建具・金具・滑り台 ｜ lacquer 512 ｜ map
ink   ｜ 眉・口・遠景の髪 ｜ hair 512 ｜ map
panels の core.material ｜ パネルの隙間の芯 ｜ ink の複製 512 ｜ map
light ｜ 紙吹雪・輪・操作マーク ｜ lacquer 512 ｜ map
white ｜ 瞳の反射点・得点・縁・きらめき ｜ 生成なし ｜ マップなし、非照明色
ao    ｜ 足元・ボール・建物の接触影 ｜ shade 512 ｜ map（RGBA、透明合成）
halo  ｜ ボール下の発光 ｜ shade 512 ｜ map（RGBA、加算合成）
sky   ｜ 天球の空色 ｜ ShaderMaterial ｜ マップなし、視線の高さによるグラデーション
*/
