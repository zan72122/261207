/* o17-remake 共通の計測・撮影道具
 使い方:
   const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
   (async()=>{
     const g=await H.open({file:'/abs/path/index.html',seed:1});   // iPad Pro 2020 横 1366x1024 / #dbg / 乱数固定 / 音なし
     await g.down(700,700); await g.drag(300,700,20); await g.step(60); await g.up();
     console.log(await g.state());
     await g.still('/abs/a.jpg');            // 静止画 1枚（重い: 数秒）
     await g.sheet('/abs/b.jpg',{n:8,every:20,cols:4});  // 進めながら n コマの一覧画像
     g.rec(); await g.step(300); await g.save('/abs/c.mp4'); // rec() 以後の step/drag を 12fps 相当で録画（指の位置を白い丸で描く）
     await g.close();
   })();
 座標は CSS px（1366x1024、左上原点）。1 step = 1/60 秒。描画しない step は速い（60step=約20ms）。描画は1枚 0.5〜2秒以上かかる。
 ページ内の変数（ST,sT,sD,urge,stim,miss,caught,EYE_P,cat,FE,LOG,reN,blocked,dF,aF…）は g.ev(()=>...) からそのままの名前で読める。
*/
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
async function open({file='/home/user/261207/games/o17/index.html',seed=1,w=1366,h=1024,scale=.5,shells=10,hash='#dbg',settle=0}={}){
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:w,height:h}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
  await p.addInitScript(s=>{/* 音は実時間で乱数の使い方を変えるので消す（同じ種で同じ結果にする。K03 の指摘） */try{delete window.AudioContext;delete window.webkitAudioContext}catch(_){}window.AudioContext=window.webkitAudioContext=undefined;let a=s>>>0||1;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},seed);
  await p.goto('file://'+file+hash);
  const g={page:p,browser:b,errors,w,h,t:0,fin:null,frames:null,acc:0,recEvery:5,scale,shells};
  if(hash==='#dbg'){await p.waitForFunction('window.G',null,{timeout:120000});await quality(scale,shells)}
  async function quality(sc,sh){await p.evaluate(([sc,sh])=>{G.Q.dpr=sc;G.Q.sh=sh;G.resize()},[sc,sh])}
  const grab=async(q=.85,finger=true)=>Buffer.from((await p.evaluate(([q,f])=>{G.render();const c=document.getElementById('c'),o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d');x.drawImage(c,0,0);
     // canvas の外に重ねた DOM/別canvas は写らないので注意（描画は #c の中で行うこと）
     if(f){const k=c.width/innerWidth;x.beginPath();x.arc(f[0]*k,f[1]*k,26*k,0,7);x.fillStyle='rgba(255,255,255,.45)';x.fill();x.lineWidth=4*k;x.strokeStyle='rgba(40,40,60,.8)';x.stroke()}
     return o.toDataURL('image/jpeg',q)},[q,finger?g.fin:null])).split(',')[1],'base64');
  g.ev=(f,a)=>p.evaluate(f,a);
  g.step=async(n=1,dt=1/60)=>{ // 録画中は recEvery ごとに1コマ撮る
    while(n>0){const k=g.frames?Math.min(n,g.recEvery-g.acc):n;await p.evaluate(([k,dt])=>G.step(k,dt),[k,dt]);n-=k;g.t+=k*dt;if(g.frames){g.acc+=k;if(g.acc>=g.recEvery){g.acc=0;g.frames.push(await grab(.8))}}}};
  g.down=async(x,y)=>{await p.mouse.move(x,y);g.fin=[x,y];await p.mouse.down();};
  g.move=async(x,y)=>{g.fin&&(g.fin=[x,y]);await p.mouse.move(x,y)};
  g.drag=async(x,y,n=12)=>{const s=g.fin||[x,y];for(let i=1;i<=n;i++){await g.move(s[0]+(x-s[0])*i/n,s[1]+(y-s[1])*i/n);await g.step(1)}};
  g.up=async()=>{await p.mouse.up();g.fin=null};
  g.until=async(expr,max=600)=>{for(let i=0;i<max;i++){if(await p.evaluate(expr))return i;await g.step(1)}return -1}; // 例: g.until("ST==='crouch'",900)
  g.w2s=pt=>p.evaluate(q=>G.project(q),pt); // ワールド座標→画面
  g.state=()=>p.evaluate(()=>({st:ST,sT:+sT.toFixed(2),now:+now.toFixed(2),urge:+urge.toFixed(2),stim:+stim.toFixed(2),miss,caught,see:EYE_P.see,hid:+EYE_P.hid.toFixed(2),cat:[cat.px,cat.pz,cat.yaw].map(v=>+v.toFixed(2)),FE:FE.p.map(v=>+v.toFixed(2)),spd:+FE.spd.toFixed(2),hold:cat.hold||null}));
  g.log=(n=30)=>p.evaluate(n=>LOG.slice(-n).map(a=>a.join(' ')),n);
  g.quality=quality;
  g.still=async(f,{scale:sc=.75,shells:sh=22,finger=true}={})=>{fs.mkdirSync(path.dirname(f),{recursive:true});await quality(sc,sh);fs.writeFileSync(f,await grab(.9,finger));await quality(g.scale,g.shells);return f};
  g.sheet=async(f,{n=8,every=20,cols=4,width=1600}={})=>{const s=[];for(let i=0;i<n;i++){s.push(await grab(.8));if(i<n-1)await g.step(every)}return sheet(s,f,cols,width)};
  g.rec=(every=5)=>{g.frames=[];g.acc=0;g.recEvery=every};
  g.save=async(f,{speed=1}={})=>{const fr=g.frames;g.frames=null;return video(fr,f,60/g.recEvery*speed)};
  g.close=()=>b.close();
  if(settle)await g.step(settle);
  return g}
function tmp(fr){const d=fs.mkdtempSync(path.join(os.tmpdir(),'o17-'));fr.forEach((b,i)=>fs.writeFileSync(path.join(d,String(i).padStart(5,'0')+'.jpg'),b));return d}
function sheet(fr,f,cols=4,width=1600){fs.mkdirSync(path.dirname(f),{recursive:true});const d=tmp(fr);const rows=Math.ceil(fr.length/cols);execFileSync('ffmpeg',['-y','-loglevel','error','-i',path.join(d,'%05d.jpg'),'-vf',`scale=${Math.floor(width/cols/2)*2}:-2,tile=${cols}x${rows}:padding=4`,'-frames:v','1','-q:v','3',f]);fs.rmSync(d,{recursive:true});return f}
function video(fr,f,fps){fs.mkdirSync(path.dirname(f),{recursive:true});const d=tmp(fr);execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(fps),'-i',path.join(d,'%05d.jpg'),'-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',f]);fs.rmSync(d,{recursive:true});return f}
module.exports={open,sheet,video};
