// 音と音楽。音声ファイルは使わず、素材（土・石・水晶・水・声・楽器）を計算で作り、WebAudio で鳴らす。
//   const snd=new Sound(); 指が触れたら snd.unlock(); 毎コマ snd.listener(pos,right); snd.update(dt,t);
//   snd.play('dig',{p:[x,y,z]}); const o=snd.loop('orb'); o.set(.8,2,[x,y,z]); o.stop();
import {rng} from '../core/noise.js';

// ───────────────────────── 素材づくり ─────────────────────────
// Worker の中でもそのまま動かすので、この関数の外の物は一切使わない。
export function makeBank(){
  const HI=48000,LO=24000,TAU=Math.PI*2,{sin,cos,exp,pow,min,max,PI}=Math;
  const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
  const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
  const hz=m=>440*pow(2,(m-69)/12),hump=(u,a)=>u<=0||u>=1?0:u<a?.5-.5*cos(PI*u/a):.5+.5*cos(PI*(u-a)/(1-a)),up=(t,a)=>t>=a?1:t<=0?0:.5-.5*cos(PI*t/a);
  // 叩かれた物の鳴り方：減衰する正弦波ひとつ。tau は 1/e になる秒
  function mode(o,sr,t0,f,a,tau,atk=.0015,ph=0){if(f>sr*.46)return;const i0=t0*sr|0,n=min(o.length-i0,tau*7.5*sr|0),k=exp(-1/(tau*sr)),w=TAU*f/sr,c=2*cos(w),na=max(1,atk*sr|0);let y1=sin(ph-w),y2=sin(ph-2*w),e=a;
    for(let i=0;i<n;i++){const y=c*y1-y2;y2=y1;y1=y;o[i0+i]+=y*e*(i<na?.5-.5*cos(PI*i/na):1);e*=k}}
  // 高さと大きさが動く音（泡・はずみ・口笛）
  function tone(o,sr,t0,dur,f,a,H=[1]){const i0=t0*sr|0,n=min(o.length-i0,dur*sr|0);let p=0;for(let i=0;i<n;i++){const t=i/sr;p+=TAU*f(t)/sr;let s=0;for(let h=0;h<H.length;h++)if(H[h])s+=H[h]*sin(p*(h+1));o[i0+i]+=s*a(t)}}
  // 帯域をしぼった雑音（息・風・土のこすれ）
  function noise(o,sr,R,t0,dur,fc,q,a,lp=false){const i0=t0*sr|0,n=min(o.length-i0,dur*sr|0),k=1/q;let s1=0,s2=0,g=0,a1=0,a2=0,a3=0;for(let i=0;i<n;i++){const t=i/sr;if(i%32===0){g=Math.tan(PI*min(.45,fc(t)/sr));a1=1/(1+g*(g+k));a2=g*a1;a3=g*a2}
      const v3=R()*2-1-s2,v1=a1*s1+a2*v3,v2=s2+a2*s1+a3*v3;s1=2*v1-s1;s2=2*v2-s2;o[i0+i]+=(lp?v2:v1*k)*a(t)}}
  // 土や小石の粒：ごく短い鳴りを、だんだんまばらに
  function crumble(o,sr,R,t0,dur,n,f0,f1,a,tau=.0022){for(let i=0;i<n;i++){const u=R(),f=f0*pow(f1/f0,R());mode(o,sr,t0+dur*pow(u,1.8),f,a*(.25+.75*R())*(1-.75*u),tau*(.5+1.2*R()),.0006,R()*6)}}
  // 声：倍音の並びに、口の形（ホルマント）の山をかぶせる。br は息のまざり具合
  function voice(o,sr,R,t0,dur,f0,a,F,br=.08,tilt=1.5){const i0=t0*sr|0,n=min(o.length-i0,dur*sr|0),B=96,M=64,A=new Float64Array(M),D=new Float64Array(M);let p=R()*6,nh=0,j=0;
    for(let b=0;b<n;b+=B){const t=b/sr,u=t/dur,m=min(B,n-b);j+=(R()-.5)*.02-j*.12;const f=f0(u)*(1+j*.35),am=a(u),fm=F(u);nh=min(M-1,9000/f|0);
      for(let h=1;h<M;h++){let g=0;if(h<=nh){const x=h*f;g=.015;for(const[c,w,v]of fm){const d=(x-c)/w;g+=v/(1+d*d)}g*=pow(h,-tilt)*am}D[h]=(g-A[h])/m}
      const w=TAU*f/sr;for(let i=0;i<m;i++){p+=w;let s=0;for(let h=1;h<=nh;h++){A[h]+=D[h];s+=A[h]*sin(h*p)}o[i0+b+i]+=s}for(let h=nh+1;h<M;h++)A[h]=0}
    if(br)for(let q=0;q<2;q++)noise(o,sr,R,t0,dur,t=>F(t/dur)[q][0],3.5,t=>br*a(t/dur)*(q?.7:1)*2.2)}
  const V={u:[[330,90,1],[1150,160,.22],[2400,260,.05]],o:[[460,100,1],[880,140,.45],[2500,260,.06]],a:[[780,140,1],[1250,170,.6],[2700,300,.13]],i:[[300,80,1],[2350,240,.32],[3100,300,.2]],e:[[480,110,1],[1900,220,.35],[2600,300,.16]]};
  const mix=(a,b,u,k=1)=>a.map((x,i)=>[(x[0]+(b[i][0]-x[0])*u)*k,x[1]*k,x[2]+(b[i][2]-x[2])*u]);
  const bubble=(o,sr,t0,f0,f1,dur,a)=>tone(o,sr,t0,dur,t=>f0+(f1-f0)*pow(t/dur,1.5),t=>a*up(t,.003)*exp(-t/(dur*.3)),[1,.08]);
  // 環（わ）にする：終わりを頭に重ねて、つなぎ目を消す
  function ring(a,n){const x=a.length-n,o=a.slice(0,n);for(let i=0;i<x;i++){const w=i/x;o[i]=a[i]*Math.sqrt(w)+a[n+i]*Math.sqrt(1-w)}return o}

  // 効果音：[作り分けの数, 長さ秒, 標本化, 大きさ dB, 作り方(出力,sr,乱数,番号)]
  const S={
    tap:[3,.16,HI,-35,(o,sr,R,v)=>{mode(o,sr,.002,720+v*70,1,.014);mode(o,sr,.002,1580+v*90,.35,.007);mode(o,sr,.002,310,.5,.02);noise(o,sr,R,0,.05,()=>2400,.8,t=>.25*up(t,.002)*exp(-t/.008))}],
    dig:[6,.62,HI,-23,(o,sr,R,v)=>{const k=1+(v-2.5)*.045,d=.075+R()*.03; // もこっ：低い山ふたつ＋土の粒＋ほわっとした息
      tone(o,sr,0,.3,t=>(150+120*exp(-t/.035))*k,t=>1.0*up(t,.006)*exp(-t/.06),[1,.35,.12]);tone(o,sr,d,.3,t=>(205+130*exp(-t/.03))*k,t=>.75*up(t,.006)*exp(-t/.05),[1,.3,.1]);
      crumble(o,sr,R,.004,.36,130+R()*50|0,260,2600,.20,.003);crumble(o,sr,R,.03,.45,60,900,4200,.06,.0016);
      noise(o,sr,R,0,.55,t=>420+900*hump(t/.5,.35),.8,t=>.55*hump((t-.01)/.5,.22));noise(o,sr,R,0,.12,()=>300,.7,t=>.9*up(t,.004)*exp(-t/.025))}],
    digHard:[3,2.2,HI,-25,(o,sr,R,v)=>{const k=1+v*.035;[[438,.8,.05],[1127,.5,.03],[1893,.3,.018],[2741,.16,.01],[3820,.08,.006]].forEach(([f,a,d])=>mode(o,sr,.002,f*k,a,d,.0008));
      [[98,.2,.3],[147.4,.24,.36],[196.8,.26,.36],[294.3,.2,.32],[295.6,.16,.3],[441,.09,.22]].forEach(([f,a,d])=>mode(o,sr,.004,f,a,d,.012));noise(o,sr,R,0,.05,()=>2200,.7,t=>.4*up(t,.001)*exp(-t/.006));crumble(o,sr,R,.02,.2,26,900,3600,.07)}],
    step:[6,.2,HI,-36,(o,sr,R,v)=>{tone(o,sr,0,.12,t=>(130+70*exp(-t/.02))*(1+v*.04),t=>.8*up(t,.005)*exp(-t/.028),[1,.3]);crumble(o,sr,R,.004,.11,34,400,3400,.16,.0022);noise(o,sr,R,0,.14,()=>900+v*80,.7,t=>.35*hump(t/.13,.2))}],
    leap:[3,.42,HI,-33,(o,sr,R,v)=>{noise(o,sr,R,0,.36,t=>380+1500*pow(t/.36,1.3),1.1,t=>hump(t/.35,.35));tone(o,sr,.005,.2,t=>210+260*t/.2+v*14,t=>.22*hump(t/.19,.2),[1,.25,.08]);crumble(o,sr,R,0,.12,24,500,3000,.12)}],
    land:[4,.42,HI,-29,(o,sr,R,v)=>{tone(o,sr,0,.25,t=>(105+100*exp(-t/.028))*(1+v*.04),t=>1.1*up(t,.005)*exp(-t/.05),[1,.4,.12]);crumble(o,sr,R,.005,.3,80,300,2600,.17,.0028);noise(o,sr,R,0,.36,t=>800-900*t,.7,t=>.5*hump(t/.34,.12))}],
    pop:[4,.2,HI,-27,(o,sr,R,v)=>{const k=1+v*.07;tone(o,sr,0,.16,t=>(330+520*min(1,t/.045))*k,t=>up(t,.004)*exp(-t/.026),[1,.22,.05]);noise(o,sr,R,0,.06,()=>1500,.8,t=>.3*up(t,.002)*exp(-t/.01))}],
    crumb:[3,.6,HI,-32,(o,sr,R)=>{crumble(o,sr,R,0,.5,130,350,3400,.2,.0028);noise(o,sr,R,0,.4,()=>900,.7,t=>.25*hump(t/.38,.1))}],
    waterdrop:[4,.9,HI,-26,(o,sr,R,v)=>{const k=1+(v-1.5)*.1;noise(o,sr,R,0,.09,()=>2600,.7,t=>.5*up(t,.002)*exp(-t/.012));bubble(o,sr,.022,430*k,1050*k,.2,1);bubble(o,sr,.12,760*k,1500*k,.11,.38);bubble(o,sr,.19+R()*.03,1050*k,1900*k,.08,.2);for(let i=0;i<7;i++)bubble(o,sr,.2+R()*.42,1300+R()*1500,2300+R()*1300,.035+R()*.03,.05+R()*.06);noise(o,sr,R,.03,.5,t=>1500-1200*t,.8,t=>.1*hump(t/.48,.15))}],
    drop:[4,.3,HI,-33,(o,sr,R,v)=>{const f=[980,1240,1430,1120][v];bubble(o,sr,.004,f,f*1.75,.11,1);bubble(o,sr,.075,f*1.5,f*2.3,.05,.2);noise(o,sr,R,0,.02,()=>4200,.8,t=>.16*up(t,.001)*exp(-t/.004))}],
    leaf:[4,.62,HI,-34,(o,sr,R,v)=>{for(let j=0;j<3;j++){const t0=j*.13+R()*.05;crumble(o,sr,R,t0,.22,70,2300,8200,.12,.0011);noise(o,sr,R,t0,.24,()=>3600+v*300,.6,t=>.17*hump(t/.23,.3)*(.6+.4*sin(t*190+j)))}}],
    rock:[4,.75,HI,-26,(o,sr,R,v)=>{const k=1+(v-1.5)*.06,hit=(t,a,s)=>[[232,1,.045],[521,.7,.03],[873,.42,.02],[1418,.26,.012],[2260,.12,.007]].forEach(([f,g,d])=>mode(o,sr,t,f*k*s*(1+(R()-.5)*.02),a*g,d,.0012,R()*2));hit(.002,1,1);noise(o,sr,R,0,.05,()=>700,.7,t=>.5*up(t,.002)*exp(-t/.012));let t=.17,g=.33;for(let i=0;i<5;i++){hit(t,g,1.28+R()*.2);t+=.105-i*.012;g*=.72}}],
    roll:[4,.5,HI,-31,(o,sr,R,v)=>{let t=.002,g=.8;for(let i=0;i<5;i++){[[395,1,.026],[862,.55,.017],[1490,.25,.01]].forEach(([f,a,d])=>mode(o,sr,t,f*(1+v*.05+(R()-.5)*.09),g*a,d,.0014,R()*2));t+=.07+R()*.03;g*=.8}crumble(o,sr,R,0,.4,30,500,2400,.06)}],
    acorn:[4,.42,HI,-31,(o,sr,R,v)=>{let t=.002,g=1,d=.125;for(let i=0;i<4;i++){[[1010,1,.02],[2310,.45,.011],[3720,.18,.006],[560,.35,.022]].forEach(([f,a,q])=>mode(o,sr,t,f*(1+v*.05+(R()-.5)*.03),a*g,q,.0008));t+=d;d*=.66;g*=.55}}],
    shell:[2,3.2,LO,-29,(o,sr,R,v)=>{[[0,2.0,1],[1.05,2.1,.7]].forEach(([t0,d,a])=>{noise(o,sr,R,t0,d,t=>300+620*hump(t/d,.38),.9,t=>a*hump(t/d,.4));noise(o,sr,R,t0+.1,d-.1,t=>1500+1900*hump(t/d,.42),.7,t=>a*.26*hump(t/(d-.1),.45))});noise(o,sr,R,0,3.1,()=>392+v*20,14,t=>.5*hump(t/3.05,.4))}],
    bloom:[2,.95,HI,-33,(o,sr,R,v)=>{noise(o,sr,R,0,.9,t=>500+1700*hump(t/.85,.4),.9,t=>hump(t/.85,.36));crumble(o,sr,R,.1,.6,36,2600,6500,.05,.0014)}],
    whoom:[1,2.6,LO,-28,(o,sr,R)=>{noise(o,sr,R,0,2.5,t=>130+420*hump(t/2.4,.35),.9,t=>hump(t/2.45,.3));tone(o,sr,0,2.4,t=>98+16*hump(t/2.4,.4),t=>.6*hump(t/2.35,.28),[1,.6,.3,.1])}],
    crack:[2,1.5,HI,-26,(o,sr,R,v)=>{let t=.01;for(let i=0;i<9;i++){const a=.35+.65*(i/9),k=1+i*.05+v*.05;[[640,1,.024],[1370,.6,.015],[2480,.3,.008]].forEach(([f,g,d])=>mode(o,sr,t,f*k*(1+(R()-.5)*.1),a*g,d,.0009,R()*2));crumble(o,sr,R,t,.13,18,700,4200,.12*a);t+=.2*pow(.86,i)+R()*.03}noise(o,sr,R,0,1.45,t=>220+260*t,.8,t=>.7*hump(t/1.4,.75));crumble(o,sr,R,1.0,.42,70,400,3000,.14)}],
    rabbit:[3,.52,HI,-30,(o,sr,R,v)=>{const k=1+v*.06,syl=(t,d,a,b)=>voice(o,sr,R,t,d,u=>(a+(b-a)*sin(u*PI*.8))*k,u=>hump(u,.25),u=>mix(V.u,V.i,u*.6,1.55),.16,1.7);syl(.01,.13,560,820);syl(.19,.2,620,980);noise(o,sr,R,.4,.05,()=>2300,1,t=>.12*hump(t/.05,.3));noise(o,sr,R,.46,.05,()=>2500,1,t=>.1*hump(t/.05,.3))}],
    hedge:[3,.62,HI,-31,(o,sr,R,v)=>{for(let i=0;i<4;i++)noise(o,sr,R,.01+i*.13,.11,t=>900+i*110+v*90+900*t/.11,2.2,t=>(.9-.12*i)*hump(t/.11,.35));voice(o,sr,R,.30,.24,u=>(640+260*hump(u,.5))*(1+v*.05),u=>.35*hump(u,.3),()=>mix(V.u,V.i,.4,1.6),.1,1.8)}],
    axo:[3,.7,HI,-30,(o,sr,R,v)=>{for(let i=0;i<5;i++)bubble(o,sr,.01+i*.075+R()*.02,480+i*90+v*60+R()*80,900+i*170+R()*120,.09,.55-.05*i);voice(o,sr,R,.32,.34,u=>(420+190*sin(u*PI*.75))*(1+v*.05),u=>.8*hump(u,.3),u=>mix(V.u,V.a,min(1,u*1.6),1.4),.08,1.7)}],
    bat:[3,.5,HI,-34,(o,sr,R,v)=>{for(let i=0;i<4;i++){const f=2500+R()*500+v*150;tone(o,sr,.01+i*.075,.06,t=>f*(1.18-3.6*t),t=>.6*hump(t/.055,.3),[1,.16,.05])}for(let i=0;i<5;i++)noise(o,sr,R,.06+i*.08,.075,()=>520,.9,t=>.6*hump(t/.075,.35))}],
    snore:[2,4.2,LO,-29,(o,sr,R,v)=>{noise(o,sr,R,.05,1.75,t=>240+260*t/1.7,1.3,t=>hump(t/1.7,.6)*(.62+.38*sin(TAU*(17+v)*t)));voice(o,sr,R,.1,1.6,u=>70+18*u+v*5,u=>.5*hump(u,.6)*(.7+.3*sin(u*150)),()=>V.o,.05,1.1);noise(o,sr,R,2.05,2.05,t=>620-170*t,1.0,t=>.85*hump(t/2.0,.22));tone(o,sr,2.1,1.7,t=>172-16*t,t=>.10*hump(t/1.65,.3),[1,.5,.2])}],
    wake:[1,2.4,LO,-25,(o,sr,R)=>{voice(o,sr,R,.05,1.9,u=>118+98*hump(u,.45)+4*sin(u*60)*u,u=>hump(u,.3),u=>u<.45?mix(V.u,V.a,u/.45,.82):mix(V.a,V.o,(u-.45)/.55,.82),.16,1.15);noise(o,sr,R,1.55,.8,t=>700-350*t,.9,t=>.55*hump(t/.78,.25))}],
    happy:[2,1.7,LO,-26,(o,sr,R,v)=>{voice(o,sr,R,.02,.42,u=>(205+75*u)*(1+v*.06),u=>.8*hump(u,.3)*(.72+.28*sin(u*66)),()=>mix(V.u,V.o,.4,.9),.08,1.2);voice(o,sr,R,.48,1.1,u=>(262+92*hump(u,.4)+7*sin(u*44))*(1+v*.06),u=>hump(u,.25),u=>mix(V.u,V.a,hump(u,.45),.9),.1,1.25)}],
    giggle:[3,.85,HI,-28,(o,sr,R,v)=>{const n=3+v%2;for(let i=0;i<n;i++){const t=.01+i*.17;noise(o,sr,R,t,.07,()=>1500,1.2,x=>.26*hump(x/.07,.5));voice(o,sr,R,t+.035,.125,u=>(520+v*35-i*28+110*hump(u,.4)),u=>(1-.13*i)*hump(u,.28),()=>mix(V.u,V.a,.45+.12*v,1.32),.14,1.6)}}],
    sniff:[3,.5,HI,-31,(o,sr,R,v)=>{for(let i=0;i<2+(v>0);i++)noise(o,sr,R,.01+i*.15,.12,t=>1050+v*130+800*t/.12,1.8,t=>hump(t/.12,.45));voice(o,sr,R,.02,.3,u=>330+90*u+v*20,u=>.28*hump(u,.4),()=>mix(V.u,V.i,.2,1.3),.05,1.9)}],
    chun:[3,.5,HI,-34,(o,sr,R,v)=>{for(let i=0;i<2+(v>1);i++){const f=3700+v*260+R()*200;tone(o,sr,.01+i*.14,.075,t=>f*(1.12-3.2*t),t=>hump(t/.075,.25),[1,.12])}}],
    whistle:[3,.9,HI,-34,(o,sr,R,v)=>{const f=[2700,3050,2450][v];tone(o,sr,.01,.26,t=>f*(1.16-.18*t/.26),t=>hump(t/.26,.3),[1,.09]);tone(o,sr,.33,.42,t=>f*(.98+.012*sin(t*75)),t=>.8*hump(t/.42,.25),[1,.09])}],
    hoke:[2,1.5,HI,-34,(o,sr,R,v)=>{const f=1720+v*110;tone(o,sr,.01,.78,t=>f*(1+.004*sin(t*30)),t=>.8*hump(t/.78,.7),[1,.07]);tone(o,sr,.84,.1,t=>f*(1.5+1.2*t),t=>hump(t/.1,.3),[1,.1]);tone(o,sr,.96,.13,t=>f*(2.05-2.2*t),t=>hump(t/.13,.3),[1,.1]);tone(o,sr,1.11,.28,t=>f*(1.45-.7*t),t=>.8*hump(t/.28,.2),[1,.1])}],
    owl:[2,2.4,LO,-35,(o,sr,R,v)=>{[[.02,.42,1],[1.0,.2,.6],[1.3,.62,1]].forEach(([t0,d,a])=>{tone(o,sr,t0,d,t=>(352+v*22)*(1+.035*hump(t/d,.4)),t=>a*hump(t/d,.35),[1,.16,.09]);noise(o,sr,R,t0,d,()=>430,1.5,t=>.1*a*hump(t/d,.3))})}],
  };
  // 楽器：[音の高さの並び, 長さ秒, 標本化, 作り方(出力,sr,乱数,周波数,音番号)]
  const seq=(a,b,s)=>{const o=[];for(let i=a;i<=b;i+=s)o.push(i);return o};
  // 弓で弾く弦：少しずつずれた弦を何本か重ね、胴の鳴りの山をかぶせる
  function bowed(o,sr,R,f,nv,cents,atk,rel,body,tilt,vib,bow){const N=2048,T=new Float64Array(N+1),nh=min(40,sr*.4/f|0);for(let h=1;h<=nh;h++){const x=h*f;let g=.18;for(const[c,w,a]of body){const d=(x-c)/w;g+=a/(1+d*d)}g*=pow(h,-tilt)/(1+pow(x/4200,4));const p=R()*6;for(let i=0;i<=N;i++)T[i]+=g*sin(TAU*h*i/N+p)}
    const dur=o.length/sr;for(let v=0;v<nv;v++){const det=pow(2,((nv>1?v/(nv-1)*2-1:0)*cents+(R()-.5)*2)/1200),vr=4.7+R()*1.1,vp=R()*6,ar=.13+R()*.2,ap=R()*6;let p=R()*N;
      for(let i=0;i<o.length;i++){const t=i/sr,w=f*det*(1+vib*min(1,t/.9)*sin(TAU*vr*t+vp));p+=w*N/sr;if(p>=N)p-=N;const k=p|0,q=p-k;o[i]+=(T[k]+(T[k+1]-T[k])*q)*(.85+.15*sin(TAU*ar*t+ap))/nv}}
    noise(o,sr,R,0,dur,()=>1900,.8,t=>bow);for(let i=0;i<o.length;i++){const t=i/sr;o[i]*=up(t,atk)*up(dur-t,rel)}}
  const I={
    xylo:[seq(55,91,4),1.3,HI,(o,sr,R,f)=>{const s=pow(440/f,.45);mode(o,sr,.001,f,1,.24*s,.0022);mode(o,sr,.001,f*1.003,.22,.3*s,.003,1);mode(o,sr,.001,f*3.93,.2,.055*s,.0012);mode(o,sr,.001,f*9.3,.05,.018,.0008);mode(o,sr,.001,f*2.02,.05,.1*s);noise(o,sr,R,0,.05,()=>1250,.7,t=>.22*up(t,.002)*exp(-t/.009));mode(o,sr,.001,240,.12,.02)}],
    box:[seq(67,99,4),2.4,HI,(o,sr,R,f)=>{const s=pow(880/f,.5);mode(o,sr,.001,f,.9,.55*s,.0018);mode(o,sr,.001,f*1.0022,.35,.62*s,.002,1.3);mode(o,sr,.001,f*2.001,.16,.3*s,.0015);mode(o,sr,.001,f*3.01,.07,.16*s);mode(o,sr,.001,f*6.25,.1,.05*s,.0009);noise(o,sr,R,0,.03,()=>5200,.8,t=>.07*up(t,.001)*exp(-t/.005))}],
    harp:[seq(43,87,4),2.6,LO,(o,sr,R,f)=>{const s=pow(260/f,.4),pl=.29;for(let h=1;h<=16;h++)mode(o,sr,.001,f*h*(1+.00006*h*h),sin(PI*h*pl)/pow(h,1.35),.75*s/(1+.32*pow(h,1.15)),.002,(h%2)*.4);noise(o,sr,R,0,.06,()=>700,.7,t=>.14*up(t,.003)*exp(-t/.012))}],
    strings:[seq(48,80,4),6.2,LO,(o,sr,R,f)=>bowed(o,sr,R,f,6,8,.55,1.1,[[290,110,1],[520,160,.8],[1150,320,.42],[2400,500,.2]],1.15,.0028,.010)],
    cello:[seq(33,57,4),4.4,LO,(o,sr,R,f)=>bowed(o,sr,R,f,2,3,.13,.7,[[125,60,.8],[230,90,1],[430,130,.7],[900,260,.35],[2000,400,.12]],1.0,.0036,.012)],
    crystal:[seq(74,102,4),3.6,HI,(o,sr,R,f)=>{const s=pow(1100/f,.45);mode(o,sr,.001,f,.8,.95*s,.0022);mode(o,sr,.001,f*1.0017,.5,1.05*s,.003,2);mode(o,sr,.001,f*2.32,.24,.5*s,.0015);mode(o,sr,.001,f*2.327,.14,.55*s,.002,1);mode(o,sr,.001,f*4.25,.1,.22*s,.001);mode(o,sr,.001,f*6.63,.04,.1*s,.0008);noise(o,sr,R,0,.03,()=>6500,.8,t=>.05*up(t,.001)*exp(-t/.006))}],
    glint:[seq(74,98,4),1.3,HI,(o,sr,R,f)=>{mode(o,sr,.001,f,.8,.24,.004);mode(o,sr,.001,f*2.003,.3,.17,.003);mode(o,sr,.001,f*1.004,.25,.28,.006,1);mode(o,sr,.001,f*4.01,.06,.08,.002);for(let i=0;i<9;i++)mode(o,sr,.02+R()*.3,f*[3,4,5,6][R()*4|0]*(1+(R()-.5)*.01),.035*R(),.05,.004)}],
    mush:[seq(59,87,7),.95,HI,(o,sr,R,f)=>{const w=t=>f*(1-.22*exp(-t/.022)+.10*exp(-t/.17)*sin(TAU*7.5*t));tone(o,sr,0,.9,w,t=>up(t,.007)*exp(-t/.17),[1,.2,.09,.03]);tone(o,sr,.002,.3,t=>w(t)*.5,t=>.12*up(t,.006)*exp(-t/.05));noise(o,sr,R,0,.4,t=>700+900*t,.8,t=>.13*hump(t/.38,.15))}],
    sprout:[seq(67,83,8),.34,HI,(o,sr,R,f)=>{tone(o,sr,.002,.3,t=>f*(.62+.38*up(t,.075)+.02*sin(t*110)*exp(-t/.08)),t=>up(t,.008)*exp(-Math.max(0,t-.05)/.055),[1,.25,.06]);mode(o,sr,.002,f*1.9,.12,.012);crumble(o,sr,R,0,.09,10,1200,4500,.06)}],
    suzu:[[0,1,2],.9,HI,(o,sr,R)=>{for(let i=0;i<16;i++){const t=.002+pow(R(),1.7)*.16;for(const f of[4180,5230,6890,8350])mode(o,sr,t,f*(1+(R()-.5)*.07),.12*(1-.4*R())*(f>6000?.6:1),.05+R()*.11,.002,R()*6)}}],
  };
  const LV={xylo:-26,box:-28,harp:-27,strings:-27,cello:-26,crystal:-27,glint:-28,mush:-25,sprout:-29,suzu:-34};
  // ずっと鳴る物：[長さ秒, 重ね秒, 標本化, 大きさ dB, 作り方(出力,sr,乱数,左右), つなぎ目のない成分]
  const L={
    wind:[10,1.5,LO,-37,(o,sr,R,c)=>{const g=t=>.62+.38*sin(TAU*t/10*2+c)*sin(TAU*t/10+1);noise(o,sr,R,0,99,t=>330+170*sin(TAU*t/5+c*.7)+90*sin(TAU*t/3.333),.7,g);noise(o,sr,R,0,99,t=>1350+500*sin(TAU*t/5+1+c),.7,t=>.28*g(t+.4)*g(t))}],
    cave:[10,1.5,LO,-37,(o,sr,R,c)=>{noise(o,sr,R,0,99,()=>150,.8,t=>1+.3*sin(TAU*t/5+c));noise(o,sr,R,0,99,()=>233,16,t=>1.3+.9*sin(TAU*t/10+c));noise(o,sr,R,0,99,()=>349,20,t=>.6+.6*sin(TAU*t/5+2-c));noise(o,sr,R,0,99,()=>900,.7,()=>.06)}],
    orb:[4,.8,HI,-28,(o,sr,R)=>{noise(o,sr,R,0,99,t=>520+160*sin(TAU*t/2),.8,t=>.24+.1*sin(TAU*t/1));for(let i=0;i<420;i++)mode(o,sr,R()*4.7,300*pow(9,R()),.055*R(),.003,.0008,R()*6)},
      (o,sr)=>{const n=o.length;[[261.75,.30,1,0],[262.25,.26,2,1],[392.5,.22,3,2],[523.25,.2,2,4],[524,.14,5,1],[785,.1,4,3],[1046.5,.08,7,2],[1570,.05,9,5],[2093,.03,11,1]].forEach(([f,a,m,p])=>{for(let i=0;i<n;i++){const t=i/sr;o[i]+=a*sin(TAU*f*t+p)*(.6+.4*sin(TAU*m*t/4+p))}})}],
  };
  // ひびき（インパルス応答）：近くの壁のはね返り＋だんだん暗くなる残り
  const IR={open:[.8,.13,.004,6500,1500,.6],cave:[3.4,.62,.022,5200,650,1.35]};
  function ir(k){const[sec,tau,pre,c0,c1,g]=IR[k],sr=HI,R=rand(hash('ir'+k));return[0,1].map(ch=>{const o=new Float32Array(sec*sr|0);noise(o,sr,R,pre,sec-pre,t=>c1+(c0-c1)*exp(-t/(tau*.55)),.62,t=>up(t,pre*1.6+.004)*exp(-t/tau),true);
      for(let i=0;i<(k==='cave'?14:7);i++){const t=pre*.8+pow(R(),1.3)*(k==='cave'?.13:.05);mode(o,sr,t,500+R()*1300,(R()<.5?-1:1)*.7*exp(-t/.07),.0011,.0005)}
      if(k==='cave')[[146,.03],[219,.022],[327,.015]].forEach(([f,a])=>mode(o,sr,pre,f*(1+ch*.01),a*3,.7,.06,ch*2));
      const n=o.length;let e=0,a=0,b=0;const w=Math.tan(PI*520/sr),q=1/(1+w*(w+1.43));for(let i=0;i<n;i++){o[i]*=up((n-i)/sr,sec*.25);const v3=o[i]-b,v1=q*a+w*q*v3,v2=b+w*q*a+w*w*q*v3;a=2*v1-a;b=2*v2-b;e+=2.04*v1*v1}const m=g/Math.sqrt(e*(sr/2)/1168);for(let i=0;i<n;i++)o[i]*=m;return o})}
  // 仕上げ：直流をぬき、端をなめらかにし、大きさをそろえる
  function finish(chs,sr,lv,loop){if(!loop)chs=chs.map(o=>{let p=0,e=o.length;for(const v of o)p=max(p,Math.abs(v));while(e>sr*.03&&Math.abs(o[e-1])<p*.0006)e--;return o.slice(0,min(o.length,e+(.01*sr|0)))});for(const o of chs){const k=exp(-TAU*28/sr);let x1=0,y=0;if(loop){for(let i=0;i<o.length;i++){y=k*(y+o[i]-x1);x1=o[i]}}for(let i=0;i<o.length;i++){const x=o[i];y=k*(y+x-x1);x1=x;o[i]=y}
      if(!loop){const a=.0012*sr|0,b=min(.05*sr,o.length*.3)|0,n=o.length;for(let i=0;i<a;i++)o[i]*=i/a;for(let i=0;i<b;i++)o[n-1-i]*=.5-.5*cos(PI*i/b)}}
    // 小さなスピーカーと耳の感じ方に合わせ、低い所を割り引いて 50ms ごとの大きさの最大を測る
    let top=0,pk=0;for(const o of chs){const w=.05*sr|0,k=exp(-TAU*220/sr);let x1=0,y=0,s=0;for(let i=0;i<o.length;i++){y=k*(y+o[i]-x1);x1=o[i];s+=y*y;pk=max(pk,Math.abs(o[i]));if(i%w===w-1||i===o.length-1){top=max(top,s/w);s=0}}}
    const g=min(pow(10,lv/20)/Math.sqrt(top||1),.6/(pk||1));for(const o of chs)for(let i=0;i<o.length;i++)o[i]*=g;return chs}
  function render(key){const[a,b]=key.split('/'),R=rand(hash(key));
    if(a==='ir')return{key,sr:HI,ch:ir(b)};
    if(a==='loop'){const[sec,x,sr,lv,fn,pure]=L[b],ch=[];for(let c=0;c<(b==='orb'?1:2);c++){let o=new Float32Array((sec+x)*sr|0);fn(o,sr,R,c);o=ring(o,sec*sr|0);pure?.(o,sr);ch.push(o)}return{key,sr,ch:finish(ch,sr,lv,true)}}
    if(I[a]){const[ms,sec,sr,fn]=I[a],o=new Float32Array(sec*sr|0);fn(o,sr,R,hz(+b),+b);return{key,sr,ch:finish([o],sr,LV[a])}}
    const[n,sec,sr,lv,fn]=S[a],o=new Float32Array(sec*sr|0);fn(o,sr,R,+b);return{key,sr,ch:finish([o],sr,lv)}}
  // 使う順に近い並び。始めの数秒で要る物を先に作る
  const keys=['ir/open'];const add=a=>{if(I[a])for(const m of I[a][0])keys.push(a+'/'+m);else for(let i=0;i<S[a][0];i++)keys.push(a+'/'+i)};
  ['tap','step','dig','strings','xylo'].forEach(add);keys.push('loop/wind');['leap','land','pop','crumb','glint','chun','whistle','hoke'].forEach(add);keys.push('ir/cave','loop/cave');
  for(const a of[...Object.keys(S),...Object.keys(I)])if(!keys.some(k=>k.startsWith(a+'/')))add(a);keys.push('loop/orb');
  return{keys,render,insts:Object.fromEntries(Object.entries(I).map(([k,v])=>[k,v[0]])),vars:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,v[0]]))};
}

// ───────────────────────── 曲の設計 ─────────────────────────
const MAJ=[0,2,4,5,7,9,11],LYD=[0,2,4,6,7,9,11];
// 段階ごとの調・速さ・拍子・明るさ。進行は音階の何番目の和音か（0=主和音）
const STAGES=[
  {key:55,mode:MAJ,bpm:88,beats:4,lp:9000,prog:[[0,5,3,4],[0,3,1,4],[5,3,0,4]]},  // 朝：ト長調
  {key:60,mode:LYD,bpm:98,beats:4,lp:10000,prog:[[0,1,0,4],[0,5,1,4],[5,1,0,4]]}, // きのこ：ハのリディア。少し不思議ではずむ
  {key:63,mode:MAJ,bpm:92,beats:3,lp:6500,prog:[[0,5,1,4],[3,0,1,4],[0,3,5,4]]},  // みずうみ：変ホ長調の三拍子
  {key:62,mode:MAJ,bpm:66,beats:4,lp:7500,prog:[[3,0,3,4],[5,3,0,4],[3,4,5,0]]},  // 水晶の夜：ニ長調、ゆっくり
  {key:58,mode:MAJ,bpm:60,beats:4,lp:5500,prog:[[0,3,0,4],[5,1,3,4]]},            // 丘のこころ：変ロ長調、寝息の速さ
  {key:55,mode:MAJ,bpm:84,beats:4,lp:12000,prog:[[0,4,5,3],[0,5,3,4],[3,0,1,4]]}, // 夜明けのあと：最初の調へ帰る
];
// 旋律は 4 小節に 16 音。[拍, 音階の何番目]。宝石の数だけ、ORDER の順に音がうまっていく
const BEAT=[0,1,1.5,2],THEME={A:[4,2,4,7, 5,7,5,4, 3,5,4,2, 1,2,3,4],B:[7,9,8,7, 5,4,5,7, 8,7,5,3, 4,5,4,1],Z:[4,2,4,7, 5,7,5,4, 3,5,4,2, 1,4,1,0]};
const ORDER=[0,8,4,12,3,11,7,15,1,9,5,13,2,10,6,14],RANK=ORDER.reduce((r,s,i)=>(r[s]=i,r),[]);
const FIN=[0,4,5,3, 0,4,3,4, 5,3,0,4, 0,0];
const MAX=28,STRIPS=MAX-2,MUSIC=15; // 同時に鳴る音の上限。2 つは風と洞窟の空気がいつも使う
const PRE=1.6,CAP=.5; // CAP=−6 dBFS。ここより上へは出ない
const GAP={dig:.05,step:.08,leaf:.08,tap:.04,crystal:.018,mush:.018,drip:.06,stone:.06,acorn:.06,orb:0};
const clamp=(x,a,b)=>x<a?a:x>b?b:x;

export class Sound{
  // opt は検査用：{ctx: OfflineAudioContext, sync: true（素材をその場で全部作る）, bufs/abufs: 作りおきの使い回し}
  constructor(opt={}){
    this.opt=opt;this.R=rng(opt.seed??20261230);this.raw=opt.bufs||new Map();this.buf=opt.abufs||new Map();this.ctx=null;this.live=!!opt.ctx;
    this.gems=0;this.stage=0;this.caveV=0;this.ear=[0,0,0];this.right=[1,0,0];this.last={};this.lastVar={};this.strips=[];this.ev=[];
    this.log=opt.log?[]:null;this.peakVoices=0;this.birdT=3;this.dripT=4;this.leafT=9;
    this.m={next:0,bar:0,phrase:0,prev:-1,prog:null,var:null,chord:0,st:STAGES[0],calm:0,fin:-1};
    const b=this.info=makeBank();this.total=b.keys.length;
    if(opt.sync){for(const k of b.keys)if(!this.raw.has(k))this.raw.set(k,b.render(k))}else this._forge(b);
    if(opt.ctx)this._build(opt.ctx);
  }
  get ready(){return(this.raw.size+this.buf.size)/this.total}
  // 素材は Worker で作る。使えない所では、画面を止めないよう少しずつ作る
  _forge(b){let got=0,slow=false;const rest=()=>{if(slow)return;slow=true;const q=b.keys.filter(k=>!this.raw.has(k)&&!this.buf.has(k)),go=()=>{const k=q.shift();if(!k)return;if(!this.raw.has(k)&&!this.buf.has(k))this.raw.set(k,b.render(k));setTimeout(go,30)};go()};
    try{const url=URL.createObjectURL(new Blob([`const b=(${makeBank.toString()})();for(const k of b.keys){const r=b.render(k);postMessage(r,r.ch.map(c=>c.buffer))}close()`],{type:'text/javascript'})),w=new Worker(url);
      w.onmessage=e=>{got++;if(!this.buf.has(e.data.key))this.raw.set(e.data.key,e.data);if(got===1||got===b.keys.length)URL.revokeObjectURL(url);if(this.ctx&&!this.wired)this._late()};w.onerror=()=>rest();setTimeout(()=>{if(!got)rest()},6000)}catch{rest()}}
  // 最初の（そして毎回の）タップで呼ぶ。iOS は指を離した時にしか音を許さないことがあるので、自分でも見張る
  unlock(){
    if(this.live){if(this.ctx.state!=='running'&&!this.opt.ctx&&!document.hidden)this._wake();return}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.live=true;const c=new C({latencyHint:'interactive'});this._build(c);
    const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,c.sampleRate);s.connect(c.destination);s.start(0);this._wake();
    const poke=()=>{if(c.state!=='running'&&!document.hidden)this._wake()};for(const e of['pointerup','touchend','click'])window.addEventListener(e,poke,{capture:true,passive:true});
    const vis=()=>{if(document.hidden){this.out.gain.cancelScheduledValues(0);this.out.gain.value=0;c.suspend?.().catch(()=>{})}else this._wake()};document.addEventListener('visibilitychange',vis);window.addEventListener('pagehide',()=>c.suspend?.().catch(()=>{}));window.addEventListener('pageshow',()=>{if(!document.hidden)this._wake()});
  }
  _wake(){const c=this.ctx,g=this.out.gain;c.resume().then(()=>{g.cancelScheduledValues(0);g.setTargetAtTime(1,c.currentTime+.02,.25)}).catch(()=>{})}
  _build(c){
    this.ctx=c;const G=(v=1,to)=>{const g=c.createGain();g.gain.value=v;if(to)g.connect(to);return g};
    // 出口：まとめ → なだらかな圧縮 → 角の丸い天井（−6 dBFS より上は出ない）
    this.out=G(this.opt.ctx?1:0,c.destination);const sh=c.createWaveShaper(),N=4097,cv=new Float32Array(N);for(let i=0;i<N;i++){const x=(i/(N-1)*2-1)*2,a=Math.abs(x),k=.34,l=CAP*.985;cv[i]=Math.sign(x)*(a<k?a:k+(l-k)*Math.tanh((a-k)/(l-k)))}sh.curve=cv;sh.connect(this.out);
    const post=G(1,sh),co=c.createDynamicsCompressor();co.threshold.value=-17;co.knee.value=10;co.ratio.value=8;co.attack.value=.004;co.release.value=.22;co.connect(post);this.comp=co;
    this.post=post;post.gain.value=.5*.505; // 0.5＝天井の曲線の目盛り（±1 を ±2 と読む）、残りは圧縮器が勝手に足す分の戻し
    this.main=G(PRE,co);this.sfx=G(1,this.main);
    // 曲：洞窟の中では遠くこもる
    this.mus=c.createBiquadFilter();this.mus.type='lowpass';this.mus.Q.value=.3;this.mus.frequency.value=9000;this.musG=G(1);this.mus.connect(this.musG);this.musG.connect(this.main);
    // ひびき：外の短いものと、洞窟の長いもの。入口の量を変えるので、残りの音は切れない
    this.send=G(1);this.musSend=G(.16);this.mus.connect(this.musSend);this.wet={};for(const k of['open','cave']){const v=c.createConvolver();v.normalize=false;const g=G(k==='open'?.7:0);this.send.connect(g);this.musSend.connect(g);g.connect(v);v.connect(this.main);this.wet[k]={g,v}}
    for(let i=0;i<STRIPS;i++){const g=G(0),lp=c.createBiquadFilter(),pan=c.createStereoPanner(),s=G(0,this.send);lp.type='lowpass';lp.Q.value=.3;g.connect(lp);lp.connect(pan);pan.connect(this.sfx);pan.connect(s);this.strips.push({g,lp,pan,s,bus:this.sfx,src:null,t0:0,end:-1,fade:false,loop:false,name:'',id:0})}
    this.amb={};this._late();this.m.next=c.currentTime+.6;this._cave(0);
  }
  // 素材が後から届いた時に、ひびきと環境音をつなぐ
  _late(){const c=this.ctx;let all=true;for(const k of['open','cave']){const w=this.wet[k];if(w.v.buffer)continue;const h=this.buf.get('ir/'+k);if(h){w.v.buffer=h;continue}const r=this.raw.get('ir/'+k);if(!r){all=false;continue}
      let ch=r.ch;if(c.sampleRate!==r.sr){const q=r.sr/c.sampleRate;ch=ch.map(a=>{const o=new Float32Array(a.length/q-2|0);for(let i=0;i<o.length;i++){const x=i*q,j=x|0;o[i]=(a[j]+(a[j+1]-a[j])*(x-j))*q}return o})}const b=c.createBuffer(2,ch[0].length,c.sampleRate);ch.forEach((d,i)=>b.copyToChannel(d,i));w.v.buffer=b;this.buf.set('ir/'+k,b);if(!this.opt.bufs)this.raw.delete('ir/'+k)}
    for(const k of['wind','cave']){if(this.amb[k])continue;const b=this._b('loop/'+k);if(!b){all=false;continue}const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(this.main);s.start();this.amb[k]=g}
    this.wired=all;this._cave(this.caveV,true)}
  _b(k){let b=this.buf.get(k);if(b)return b;const r=this.raw.get(k);if(!r)return null;b=this.ctx.createBuffer(r.ch.length,r.ch[0].length,r.sr);r.ch.forEach((d,i)=>b.copyToChannel(d,i));this.buf.set(k,b);if(!this.opt.bufs)this.raw.delete(k);return b}

  // ── 耳の位置と洞窟 ──
  listener(pos,right){const a=this.ear,b=this.right;if(pos){if(pos.x!==undefined){a[0]=pos.x;a[1]=pos.y;a[2]=pos.z}else{a[0]=pos[0];a[1]=pos[1];a[2]=pos[2]}}if(right){if(right.x!==undefined){b[0]=right.x;b[1]=right.y;b[2]=right.z}else{b[0]=right[0];b[1]=right[1];b[2]=right[2]}}}
  setCave(v){v=clamp(v,0,1);if(Math.abs(v-this.caveV)<.015&&(v>0&&v<1||v===this.caveV))return;this._cave(v)}
  _cave(v,force){this.caveV=v;const c=this.ctx;if(!c)return;const t=c.currentTime,to=(p,x,k=.5)=>{p.cancelScheduledValues(0);if(force&&this.opt.ctx&&t===0)p.value=x;else{p.setValueAtTime(p.value,t);p.setTargetAtTime(x,t,k)}},st=STAGES[this.stage],e=Math.pow(v,.8);
    to(this.wet.open.g.gain,.75*(1-e));to(this.wet.cave.g.gain,.95*e);to(this.mus.frequency,st.lp*Math.pow(1700/st.lp,e));to(this.musG.gain,.8*(1-.38*e));to(this.musSend.gain,.16+.1*e);
    const n=this.stage===3?.75:1;if(this.amb.wind)to(this.amb.wind.gain,.6*(1-e)*n);if(this.amb.cave)to(this.amb.cave.gain,.5*e)}

  // ── 1 つの音を鳴らす ──
  _strip(now){let free=null,n=0,old=null;for(const s of this.strips){if(s.src&&s.end<now){s.src.disconnect();s.src=null}if(!s.src){n++;free=free||s}else if(!s.fade&&!s.loop&&(!old||s.t0<old.t0))old=s}
    if(n<=2&&old)this._cut(old,now);return free}
  _cut(s,now,k=.014){if(!s.src||s.fade)return;s.fade=true;const g=s.g.gain;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else{const v=g.value;g.cancelScheduledValues(now);g.setValueAtTime(v,now)}g.setTargetAtTime(0,now,k);s.end=now+k*7;try{s.src.stop(s.end)}catch{}}
  // key: 素材の名前。o: 場所から決まる聞こえ方 {g,pan,lp,send}。x: {rate,gain,dt,at,dur,rel,pan,bus,name,loop}
  _v(key,o,x={}){const c=this.ctx,b=this._b(key);if(!b)return null;const now=c.currentTime,s=this._strip(now);if(!s)return null;const at=Math.max(now,x.at??now+(x.dt||0)),rate=x.rate||1,src=c.createBufferSource(),bus=x.bus||this.sfx;
    if(s.bus!==bus){s.pan.disconnect(s.bus);s.pan.connect(bus);s.bus=bus}src.buffer=b;src.playbackRate.value=rate;src.connect(s.g);
    const set=(p,v)=>{p.cancelScheduledValues(0);p.setValueAtTime(v,now)};set(s.g.gain,o.g*(x.gain??1));set(s.lp.frequency,o.lp);set(s.pan.pan,clamp(o.pan+(x.pan||0),-.9,.9));set(s.s.gain,o.send);
    s.src=src;s.t0=at;s.fade=false;s.loop=!!x.loop;s.name=x.name||'';s.id=(s.id+1)|0;s.hold=!!x.hold;s.end=x.loop?1e9:at+b.duration/rate+.02;if(x.loop)src.loop=true;src.start(at);
    if(x.dur!==undefined&&at+x.dur<s.end){const r=x.rel||.4;s.g.gain.setTargetAtTime(0,at+x.dur,r/4);const e=at+x.dur+r*1.8;if(e<s.end){src.stop(e);s.end=e}}
    let n=2;for(const q of this.strips)if(q.src&&q.end>=now)n++;if(n>this.peakVoices)this.peakVoices=n;return s}
  _pick(a){const n=this.info.vars[a];let v=this.R()*n|0;if(n>1&&v===this.lastVar[a])v=(v+1)%n;this.lastVar[a]=v;return a+'/'+v}
  _s(a,o,x={}){return this._v(this._pick(a),o,{name:this._n,...x,rate:Math.pow(2,((x.semi||0)+(this.R()-.5)*(x.loose??1.2))/12)})}
  _i(inst,midi,o,x={}){const l=this.info.insts[inst];let b=l[0];for(const m of l)if(Math.abs(m-midi)<Math.abs(b-midi))b=m;return this._v(inst+'/'+b,o,{name:this._n,...x,rate:Math.pow(2,(midi-b)/12)})}
  // 音の高さ：今の和音に合う 5 音を下から並べた n 番目（base より上）。どの音を選んでも曲とぶつからない
  _set(){const st=this.m.st,r=this.m.chord,q=st.mode,iv=(q[(r+2)%7]-q[r%7]+12)%12===4?[0,1,2,4,5]:[0,2,3,4,6];return iv.map(d=>(st.key+q[(r+d)%7])%12)}
  ladder(n,base=60,triad=false){let set=this._set();if(triad){const st=this.m.st,r=this.m.chord;set=[0,2,4].map(d=>(st.key+st.mode[(r+d)%7])%12)}n=Math.round(n)||0;const L=set.length,up=set.map(p=>base+((p-base)%12+12)%12).sort((a,b)=>a-b);return up[((n%L)+L)%L]+12*Math.floor(n/L)}
  _space(p,gain){const o={g:gain,pan:0,lp:16000,send:.22};if(!p)return o;const e=this.ear,r=this.right,x=(p.x??p[0])-e[0],y=(p.y??p[1])-e[1],z=(p.z??p[2])-e[2],d=Math.hypot(x,y,z);
    o.g=gain/(1+Math.pow(Math.max(0,d-5)/9,1.5));o.pan=clamp((x*r[0]+y*r[1]+z*r[2])/Math.max(d,3.5),-1,1)*.72;o.lp=clamp(17000*Math.exp(-Math.max(0,d-6)/13),1100,16000);o.send=.22+.4*Math.min(1,d/24);return o}

  play(name,{p,gain=1,pitch=0}={}){const c=this.ctx;if(!c||!this.opt.ctx&&c.state!=='running')return;const now=c.currentTime,f=REC[name];if(!f)return;if(now-(this.last[name]??-9)<(GAP[name]??.03))return;this.last[name]=now;
    let n=0,old=null;for(const s of this.strips)if(s.src&&!s.fade&&s.name===name){n++;if(!old||s.t0<old.t0)old=s}if(n>=(name==='crystal'?9:7))this._cut(old,now,.03);
    this._n=name;f(this,this._space(p,clamp(gain,0,1.5)),pitch,p);this._n=''}
  // 鳴り続ける音。set(gain,pitch（半音）,p) は毎コマ呼んでよい
  loop(name){const c=this.ctx,off={set(){},stop(){}};if(!c||!this.opt.ctx&&c.state!=='running')return off;let k=(this.m.st.key-60)%12;if(k>6)k-=12;if(k<-6)k+=12;const base=Math.pow(2,k/12),o=this._space(null,0),s=this._v('loop/'+name,o,{loop:true,name,rate:base});if(!s)return off;const id=s.id,src=s.src;let g0=0,r0=0,dead=false;
    return{set:(gain=1,pitch=0,p)=>{if(dead||s.id!==id)return;const t=c.currentTime,q=this._space(p,clamp(gain,0,1.5));if(Math.abs(q.g-g0)>.008){g0=q.g;s.g.gain.cancelScheduledValues(t);s.g.gain.setTargetAtTime(q.g,t,.09)}if(pitch!==r0){r0=pitch;src.playbackRate.cancelScheduledValues(t);src.playbackRate.setTargetAtTime(base*Math.pow(2,pitch/12),t,.12)}if(p&&Math.abs(s.pan.pan.value-q.pan)>.02)s.pan.pan.setTargetAtTime(q.pan,t,.1)},
      stop:()=>{if(dead||s.id!==id)return;dead=true;s.loop=false;this._cut(s,c.currentTime,.16)}}}

  // ── 音楽 ──
  _oct(k){return k<66?k+12:k}
  setGems(n){this.gems=clamp(n|0,0,16)}
  setStage(n){n=clamp(n|0,0,5);if(this.m.fin>=0){this.stage=n;this._cave(this.caveV);return}this.m.calm=0;if(n===this.stage)return;this.stage=n;this.m.phrase=0;this.m.bar=0;this.m.prev=-1;this._cave(this.caveV)}
  // しめくくり：全部の楽器で約 40 秒。終わると静かな曲になる（終わった後に setStage を呼ぶまで。途中の setStage では途切れない）。長さ（秒）を返す
  finale(){const m=this.m,c=this.ctx;if(!c)return 0;const now=c.currentTime;this.ev=this.ev.filter(e=>e.at<now+.12);for(const s of this.strips)if(s.src&&s.bus===this.mus)this._cut(s,now,.12);m.fin=0;m.fkey=STAGES[this.stage].key;m.bar=0;m.next=now+.35;return FIN.length*4*60/84}
  _note(at,inst,midi,vel,x={}){this.ev.push({at,inst,midi,vel,...x})}
  // 1 小節ぶんの音を並べる
  _bar(){
    const m=this.m,R=this.R,fin=m.fin>=0,st=fin?{key:m.fkey,mode:MAJ,bpm:84,beats:4}:STAGES[this.stage],calm=m.calm,n=fin?16:calm?Math.min(6,this.gems):this.gems,B=60/(st.bpm*(calm?.8:1)),T=m.next,W=st.beats,bar=m.bar;m.st=st;
    if(bar===0){const pr=st.prog;let k=0;if(!fin){k=R()*pr.length|0;if(pr.length>1&&k===m.prev)k=(k+1)%pr.length;m.prev=k;if(m.phrase===0)k=0;m.prog=pr[k].slice();if(m.phrase%4===3){m.prog[2]=4;m.prog[3]=0}} // 4 つ目の区切りは主和音へ帰る
      m.rest=!fin&&m.phrase%9===8; // ときどき旋律を休ませて、弦と環境音だけの間を作る
      m.th=THEME[fin?['A','B','A','Z'][m.fin/4|0]:['A','A','B','Z'][m.phrase%4]];m.ac=R()*3|0;m.bx=[0,1,2,3,4].map(()=>R()*5|0);m.hp=R()*2|0;
      // 旋律の変化：強い拍はそのまま、弱い拍を隣の音や別の間合いへ。最初の一回りは素のまま
      m.var=m.th.map((d,i)=>{const weak=i%4===1||i%4===2,v={d,b:0,g:0};if(m.phrase>0||fin){if(weak&&R()<.28)v.d+=R()<.5?1:-1;if(i%4===2&&R()<.25)v.b=W===3?.25:1;if(i%4===3&&R()<.18)v.d+=2;if(!weak&&n>=6&&R()<.12)v.g=1}return v})}
    const ch=m.chord=fin?FIN[m.fin]:m.prog[bar%4],deg=(d,b=st.key)=>b+st.mode[((d%7)+7)%7]+12*Math.floor(d/7),last=fin&&m.fin>=FIN.length-2,loud=fin?1.25:calm?.75:1,J=()=>(R()-.5)*.016;
    const tri=[ch,ch+2,ch+4].map(d=>deg(d)%12),near=(x,set)=>{for(let k=0;k<7;k++){if(set.includes(((x-k)%12+12)%12))return x-k;if(set.includes((x+k)%12))return x+k}return x};
    // 弦の和音：前の和音の近くで動く三和音
    const len=W*B*(last?2:1),mid=fin?64:60;if(!(last&&m.fin>FIN.length-2)){tri.forEach((p,i)=>{const x=mid-6+((p-(mid-6))%12+12)%12;this._note(T+.0,'strings',x,(fin?.42:.34)*loud,{dur:Math.min(len+.1,4.9),rel:1.2,pan:[-.4,.35,.05][i],send:.35})});
      if(n<8||last)this._note(T,'strings',48+((tri[0]-48)%12+12)%12,.24*loud,{dur:Math.min(len+.1,4.9),rel:1.2,pan:0,send:.3})}
    // 木琴の低い伴奏：根音と五度。はじめから鳴っている
    if(!last){const lo=55+((tri[0]-55)%12+12)%12,fi=near(lo+7,tri),pat=W===3?[[0,lo],[1,fi],[2,fi]]:[[[0,lo],[2,fi]],[[0,lo],[1.5,fi],[3,fi]],[[0,lo],[2,lo+12]]][m.ac];pat.forEach(([b,x],i)=>this._note(T+b*B+J(),'xylo',x,(i?.2:.28)*loud,{pan:-.15,part:'acc'}))}
    // 旋律（木琴）：宝石の数だけ音がある
    if(!last&&!m.rest)for(let s=0;s<4;s++){const i=(bar%4)*4+s;if(RANK[i]>=n)continue;const v=m.var[i],strong=s===0||s===3,x0=deg(v.d,this._oct(st.key)),x=strong?near(x0,tri):near(x0,this._set()),t=T+(BEAT[s]+v.b)*B+J();
        this._note(t,'xylo',x,(strong?.95:.74)*(.9+.2*R())*loud,{pan:.08,send:.25,part:'mel'});if(v.g)this._note(t-.085,'xylo',near(x+2,this._set()),.3*loud,{pan:.1,part:'grace'});if(fin&&strong)this._note(t+.01,'box',x+12,.4,{pan:.25,send:.4})}
    // 4 個：オルゴール。裏の拍に和音の音をこぼす
    if(n>=4&&!last){const k=m.rest?2:n>=8?W:2;for(let j=0;j<k;j++){const b=W===3?j+.5:n>=8?j+.5:j*2+.5+(m.bx[4]>2?1:0);this._note(T+b*B+J(),'box',this.ladder(m.bx[(j+bar)%5]+(bar%2),79),(.34+.12*R())*loud,{dur:1.6,rel:.8,pan:.4,send:.45})}}
    // 8 個：チェロ風の低い弦
    if(n>=8&&!last){const lo=36+((tri[0]-36)%12+12)%12,x=lo<40?lo+12:lo,two=W===4&&(bar%2===1||fin);this._note(T,'cello',x,.42*loud,{dur:(two?2:W)*B-.1,rel:.5,pan:-.25,send:.2});if(two)this._note(T+2*B,'cello',near(x+(R()<.5?7:-5),tri),.34*loud,{dur:2*B-.1,rel:.5,pan:-.25,send:.2})}
    // 12 個：鈴
    if(n>=12&&!last&&!m.rest)for(const b of W===3?[1,2]:[1,3])this._note(T+b*B+J(),'suzu',R()*3|0,(.34+.12*R())*loud,{pan:.5,send:.3});
    // 16 個：ハープの分散和音
    if(n>=16&&!last&&!m.rest&&(fin||bar%2===m.hp||bar===3)){const k=W*2,dn=bar===3;for(let j=0;j<k;j++){const a=dn?j:j<k*.6?j:Math.round(k*1.2)-j;this._note(T+j*B/2+J(),'harp',this.ladder(a,52),(.36+.1*(j===0))*loud,{dur:1.3,rel:.7,pan:-.45+.06*j,send:.35})}}
    if(fin&&m.fin===0)for(let j=0;j<6;j++)this._note(T-.3+j*.05,'harp',this.ladder(j+2,55),.3,{pan:-.4+j*.12,send:.4});
    if(last&&m.fin===FIN.length-2){for(let j=0;j<15;j++)this._note(T+j*(.09+j*.004),'harp',this.ladder(j,48,true),.42-.012*j,{pan:-.6+j*.08,send:.45});[0,2,4].forEach((d,i)=>this._note(T+2*B+i*.14,'box',deg(d,st.key+24),.4,{pan:.2*i,send:.5}));this._note(T,'cello',36+((st.key-36)%12+12)%12,.7,{dur:4.0,rel:.6,pan:-.2,send:.3});this._note(T,'xylo',deg(7,this._oct(st.key)),.8,{send:.3});this._note(T+B*2,'suzu',1,.45,{send:.5});this._note(T+B*4.5,'box',deg(7,st.key+24),.3,{send:.6})}
    m.next=T+W*B;m.bar=(bar+1)%4;if(m.bar===0)m.phrase++;if(fin&&++m.fin>=FIN.length){m.fin=-1;m.calm=1;m.bar=0;m.phrase=0;m.prev=-1;m.next+=1.2}
  }
  _music(now){const m=this.m;if(m.next<now-.3){m.next=now+.1;this.ev.length=0}while(m.next<now+.45)this._bar();
    const E=this.ev;let k=0;for(let i=0;i<E.length;i++){const e=E[i];if(e.at>now+.16){E[k++]=e;continue}if(e.at<now-.12)continue;let n=0,old=null;for(const s of this.strips)if(s.src&&!s.fade&&s.bus===this.mus){n++;if(!s.hold&&s.t0<now&&(!old||s.t0<old.t0))old=s}if(n>=MUSIC){if(old)this._cut(old,now,.05);else continue}
      this._n='♪';if(e.inst==='suzu')this._v('suzu/'+e.midi,{g:e.vel,pan:e.pan||0,lp:16000,send:0},{at:e.at,bus:this.mus,name:'♪'});else this._i(e.inst,e.midi,{g:e.vel,pan:e.pan||0,lp:16000,send:0},{at:e.at,dur:e.dur,rel:e.rel,hold:e.inst==='strings'||e.inst==='cello',bus:this.mus,name:'♪'});this._n='';if(this.log)this.log.push(e)}E.length=k}
  // ── 環境音：外は小鳥とふくろう、洞窟はしずく ──
  _amb(now){const R=this.R,v=this.caveV,far=k=>({g:(.35+.5*R())*k,pan:R()*1.6-.8,lp:5200,send:.55});
    if(now>this.birdT){const s=this.stage,k=1-v;this.birdT=now+[3.2,5.5,7,9,4.5,3.5][s]*(.6+R()*1.1);if(k>.15){if(s===3)this._s('owl',{...far(k),lp:3000},{semi:(R()-.5)*2});else{const a=[['chun','whistle','hoke'],['chun','whistle'],['whistle'],[],['whistle','hoke','chun'],['chun','hoke','whistle']][s];this._s(a[R()*a.length|0],far(k*(s===2?.7:1)))}}}
    if(now>this.dripT){this.dripT=now+1.6+R()*5.5;if(v>.25){const o=far(v);o.lp=7000;o.send=.8;this._s('drop',o,{loose:5});if(R()<.3)this._s('drop',{...o,g:o.g*.6},{dt:.19+R()*.2,loose:5})}}
    if(now>this.leafT){this.leafT=now+8+R()*12;if(v<.4)this._s('leaf',{...far(.6*(1-v)),lp:4200})}}
  update(){const c=this.ctx;if(!c||!this.opt.ctx&&c.state!=='running')return;const now=c.currentTime;for(const s of this.strips)if(s.src&&s.end<now){s.src.disconnect();s.src=null}if(!this.opt.quiet)this._amb(now);if(!this.opt.nomusic)this._music(now)}
  state(){let n=this.live?2:0;for(const s of this.strips)if(s.src)n++;return{on:!!this.ctx&&this.ctx.state,ready:+this.ready.toFixed(3),voices:n,peakVoices:this.peakVoices,max:MAX,gems:this.gems,stage:this.stage,chord:this.m.chord,finale:this.m.fin>=0,calm:!!this.m.calm,cave:this.caveV}}
}

// ───────────────────────── 名前と鳴らし方 ─────────────────────────
// s: Sound、o: 聞こえ方、n: pitch、p: 場所
const REC={
  tap:(s,o)=>s._s('tap',o),
  dig:(s,o,n,p)=>s._s('dig',o,{semi:n-(p?clamp((8-(p.y??p[1]))/20,0,1)*7:0),loose:2.2}),
  digHard:(s,o,n)=>s._s('digHard',o,{semi:n,loose:.6}),
  step:(s,o,n)=>s._s('step',o,{semi:n,loose:3}),leap:(s,o,n)=>s._s('leap',o,{semi:n}),land:(s,o,n)=>s._s('land',o,{semi:n,loose:2}),
  gemPop:(s,o,n)=>{s._s('pop',o,{semi:n});s._s('crumb',o,{gain:.7});s._i('glint',s.ladder(5+n,74),o,{dt:.07,gain:.5});s._i('glint',s.ladder(7+n,74),o,{dt:.15,gain:.6})},
  gemGet:(s,o,n)=>{for(let i=0;i<6;i++)s._i('glint',s.ladder(i+n,74),o,{dt:i*.075,gain:.5+.07*i,pan:-.25+i*.1});s._i('crystal',s.ladder(6+n,74),o,{dt:.47,gain:.62})},
  gemnote:(s,o,n)=>{s._i('box',s.ladder(n,72),o,{gain:.95});s._i('glint',s.ladder(n,72)+12,o,{gain:.28})},
  mush:(s,o,n)=>s._i('mush',s.ladder(n,62),o),
  crystal:(s,o,n)=>s._i('crystal',s.ladder(n,76),o),
  water:(s,o,n)=>s._s('waterdrop',o,{semi:n,loose:2}),drip:(s,o,n)=>s._s('drop',o,{semi:n,loose:4}),leaf:(s,o,n)=>s._s('leaf',o,{semi:n,loose:2}),
  stone:(s,o,n)=>s._s(o.g<.45?'roll':'rock',{...o,g:o.g<.45?o.g*1.5:o.g},{semi:n,loose:2}),acorn:(s,o,n)=>s._s('acorn',o,{semi:n,loose:2}),shell:(s,o,n)=>s._s('shell',o,{semi:n}),
  flower:(s,o,n)=>{s._s('bloom',o);[0,2,4].forEach((d,i)=>s._i('harp',s.ladder(d+n,67),o,{dt:.06+i*.07,gain:.42}))},
  rabbit:(s,o,n)=>s._s('rabbit',o,{semi:n}),hedge:(s,o,n)=>s._s('hedge',o,{semi:n}),axo:(s,o,n)=>s._s('axo',o,{semi:n}),bat:(s,o,n)=>s._s('bat',o,{semi:n}),
  dragonSnore:(s,o,n)=>s._s('snore',o,{semi:n,loose:.6}),dragonWake:(s,o,n)=>s._s('wake',o,{semi:n,loose:.4}),
  dragonHappy:(s,o,n)=>{s._s('happy',o,{semi:n,loose:.8});for(let i=0;i<4;i++)s._i('harp',s.ladder(i*2,60),o,{dt:.5+i*.09,gain:.38})},
  mole:(s,o,n)=>s._s(s.R()<.55?'giggle':'sniff',o,{semi:n,loose:1.6}),
  eggCrack:(s,o,n)=>{s._s('crack',o,{semi:n,loose:.8});s._i('glint',s.ladder(4,74),o,{dt:.95,gain:.35});s._i('glint',s.ladder(6,74),o,{dt:1.15,gain:.45})},
  // 真ん中から上下へ広がる和音
  eggOpen:(s,o)=>{s._s('whoom',o,{loose:.2});[[0,60,.0],[1,60,.28],[2,60,.5],[0,48,.72],[0,72,.95]].forEach(([d,b,t],i)=>s._i('strings',s.ladder(d,b,true),o,{dt:t,gain:.62,dur:2.9-t*.4,rel:1.3,pan:[0,-.3,.3,0,.15][i]}));for(let i=0;i<8;i++)s._i('harp',s.ladder(i,55),o,{dt:.5+i*.11,gain:.4,pan:-.35+i*.1});s._i('crystal',s.ladder(4,79),o,{dt:1.5,gain:.4})},
  stage:(s,o)=>{[0,1,2,3,5].forEach((d,i)=>{s._i('xylo',s.ladder(d,67,true),o,{dt:i*.12+(i===4?.1:0),gain:.7});s._i('box',s.ladder(d,79,true),o,{dt:.012+i*.12+(i===4?.1:0),gain:.55,pan:.2})});[0,1,2].forEach(d=>s._i('strings',s.ladder(d,60,true),o,{dt:.02,gain:.5,dur:1.7,rel:1.1,pan:(d-1)*.35}));s._v('suzu/1',o,{dt:.58,gain:.6,name:'stage'})},
  sprout:(s,o,n)=>s._i('sprout',s.ladder(n+(s.R()*3|0),67,true),o),
  pop:(s,o,n)=>s._s('pop',o,{semi:n,loose:3}),
};
export const SOUND_NAMES=Object.keys(REC);
