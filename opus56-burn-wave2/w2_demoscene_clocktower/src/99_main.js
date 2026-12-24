// ============================================================
// 99_main : 組み立て・画角・操作
// ============================================================
const V=[                                                       // 納品画角8点 [視点,注視点,画角,影の半径,絞り,露出]
 [[12,8,42],[-.4,14.6,4],53,46],[[12,8,42],[-.4,14.6,4],53,46],[[2.2,1.3,10.2],[2.9,.88,5.2],27,8],[[2.8,1.34,6.9],[3.47,1.24,5.4],14,1.2],
 [[-9,3.2,3],[-3,5.6,-34],38,26],[[-29,27,9],[-190,2,100],27,170],[[14,95,120],[-6,0,-14],42,150],[[11,.95,2.4],[2.5,.2,5.9],34,8]];
const zones=[];                                                  // 各区画の生成関数が push する
const T0=Date.now();
plaza();fountain();tower();zones.map((f,i)=>{seed=SEED+i*7919;f()});seed=SEED;join();fill();curbs();land();hero=1;princess();hero=0;
draws=up_(inst);setT(t);settle();draws=up_(inst);
window.app={SEM,V,view:i=>{noHero=i==1;setCam(V[i])},cam:c=>setCam(c),t:setT,size,frame,inst,parts,hero:v=>noHero=!v,haze:v=>haze=v,ms:Date.now()-T0};
// ---- 操作: 数字/ボタン=画角, ドラッグ=回り込み, ホイール=寄り, 下の帯=過程 t ----
if(location.hash!='#shot'){
  let q=matchMedia('(pointer:coarse)').matches?.5:1,k=min(1,1600/innerWidth),go=1,W0=0,b=document.body,s,orb=(x,y,z)=>{let[e,c]=cam,d=add(e,c,-1),l=hypot(...d)*z,a=atan2(d[0],d[2])-x,h=clamp(Math.asin(d[1]/hypot(...d))+y,-.1,1.5);cam=[[c[0]+l*sin(a)*cos(h),max(c[1]+l*sin(h),.2),c[2]+l*cos(a)*cos(h)],...cam.slice(1)];ac=0};
  size(innerWidth*k|0,innerHeight*k|0,q);V.map((_,i)=>{let e=document.createElement('button');e.textContent=i+1;e.onclick=()=>app.view(i);nav.append(e)});
  s=document.querySelector('input');s.oninput=()=>{go=0;setT(+s.value);ac=min(ac,2)};
  onkeydown=e=>V[e.key-1]&&app.view(e.key-1);cv.onpointermove=e=>e.buttons&&orb(e.movementX*.005,e.movementY*.005,1);cv.onwheel=e=>orb(0,0,exp(e.deltaY*.001));
  app.view(0);setT(0);let lp=n=>{let d=min((n-W0)/1e3,.1);W0=n;tm+=d;if(go){t+=d/40;if(t>.9)t=.9,go=0;s.value=t;ac=min(ac,6)}setT(t);frame(24,1);requestAnimationFrame(lp)};requestAnimationFrame(lp)}
