'use strict';
const Playthings=(()=>{
 const {T,pi,tau,geo,mats,Batch,tube,lathe,random,clamp}=Studio;
 const white=0xfffdf0,navy=0x143764,teal=0x087e90,gold=0xffbd00,lemon=0xffe745;
 function solid(name,points,r=.03,depth=.07){
   const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
   s.closePath();
   geo[name]=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3});
 }
 solid('arrow',[[-.32,-.055],[0,.134],[.32,-.055],[.31,-.16],[0,-.026],[-.31,-.16]],.028,.064);
 solid('audio',[[-.43,-.157],[-.254,-.157],[.022,-.39],[.022,.39],[-.254,.157],[-.43,.157]],.047);
 for(let i=0;i<2;i++){
   const r=.38+i*.229;
   tube('arc'+i,Array.from({length:12},(_,k)=>{
     const u=(k/11-.5)*1.64;return [-.102+r*Math.cos(u),r*Math.sin(u),0];
   }),.061);
 }
 function capsule(key,w,h){
   const r=h/2,c=(w-h)/2;
   const path=new T.Shape();
   path.absarc(c,0,r,-pi/2,pi/2);
   path.absarc(-c,0,r,pi/2,pi*1.5);
   path.closePath();
   geo[key]=new T.ExtrudeGeometry(path,{depth:1,bevelSize:1.6,bevelThickness:1.4,bevelSegments:3,curveSegments:16});
 }
 // Round-tipped, monoline score numerals. The portrait and the parade also show progress.
 const digits=[
   [[0,15],[8,11],[9,0],[8,-11],[0,-15],[-8,-11],[-9,0],[-8,11],[0,15],[4,14]],
   [[-5,9],[2,15],[2,-15]],
   [[-9,9],[-4,15],[6,14],[9,6],[-9,-14],[9,-14]],
   [[-8,12],[0,15],[8,10],[7,4],[0,0],[8,-4],[8,-11],[1,-15],[-8,-12]],
   [[6,-15],[6,14],[-9,-4],[10,-4]],
   [[8,14],[-6,14],[-8,1],[4,1],[9,-5],[7,-12],[0,-15],[-8,-12]],
   [[5,15],[-7,4],[-9,-7],[-4,-14],[5,-14],[9,-7],[6,0],[-1,2],[-8,-2]],
   [[-9,14],[9,14],[-4,-15]],
   [[0,0],[-8,6],[-7,12],[0,15],[8,12],[8,6],[0,0],[-9,-6],[-8,-12],[0,-15],[8,-12],[9,-6],[0,0]],
   [[-5,-15],[7,-4],[9,7],[4,14],[-5,14],[-9,7],[-6,0],[1,-2],[8,2]]
 ];
 for(const [i,pts] of digits.entries())tube('number'+i,pts.map(p=>[...p,0]),3.95,44,12);
 for(let i=1;i<=4;i++)capsule('score'+i,105+i*27,59);
 geo.restart=new T.TorusGeometry(.352,.072,10,42,pi*1.64);
 solid('tip',[[0,-.15],[0,.165],[.211,0]],.027);
 class Hud{
   constructor(){
     this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(30,1,1,2200);
     this.cam.position.z=417/Math.tan(pi/12);
     const sun=new T.DirectionalLight(0xffebc6,2.1);sun.position.set(-3,6,7);
     this.scene.add(new T.HemisphereLight(0xfffffa,0xffebed,2.1),sun);
     this.items=new Batch(this.scene,true,false);
   }
   hit(x,y,g){
     const X=(innerWidth-x)*834/innerHeight,Y=y*834/innerHeight;
     if(Math.hypot(X-62,Y-62)<48)return 'sound';
     if(g.score>0&&!g.shot&&g.state!=='TUMBLE'&&g.state!=='PARADE'&&Y<110&&
        x*834/innerHeight<148+27*String(g.score).length)return 'friends';
     if(g.state==='PARADE'&&Math.hypot(X-62,Y-160)<48)return 'replay';
   }
   render(renderer,g,mute){
     const ratio=innerWidth/innerHeight;
     this.cam.aspect=ratio;this.cam.updateProjectionMatrix();
     const b=this.items,a=b.add.bind(b),mx=417*ratio-60,my=357,t=g.t;
     b.begin();
     const score=String(g.score),width=105+27*score.length;
     const key='score'+score.length;
     b.push(-mx+width*.5-37,my,0);
     a(key,'light',0x245270,0,-4,-5,1.05,1.116,1);
     a(key,'white',white,0,0,-2,1.05,1.116,1);
     a(key,'light',navy,0,0,1);
     for(let i=0;i<score.length;i++){
       const n=score[i],x=width/2-30-27*(score.length-i-1);
       b.push(x,0,6,0,0,-.052,1+Math.max(0,1-(t-g.passAt)*2.5)*.17);
       a('number'+n,'white',white,0,0,0);
       for(const j of [0,digits[n].length-1])a('pebble','white',white,...digits[n][j],0,3.94);
       b.pop();
     }
     b.push(36-width/2,0,4);
     a('disc','white',white,0,0,-1,38,3,38,pi/2);
     a('disc','light',gold,0,0,2,34.9,3,34.9,pi/2);
     b.push(4,-4,15,.18,.325,-.11,40);Players.head(b,1,t,Math.max(0,1-(t-g.passAt)*1.85));b.pop();
     b.pop();b.pop();
     function button(y){
       b.push(mx,y,0);
       a('disc','light',0x226080,0,-4,-5,36.5,3,36.5,pi/2);
       a('disc','white',white,0,0,-2,36.5,3,36.5,pi/2);
       a('disc','light',0xf09400,0,0,0,32.5,3,32.5,pi/2);
       a('disc','light',0xffca20,0,2,3,32.1,3,32.1,pi/2);
       a('o','white',0xffea81,-11.4,23.7,6,7.3,2,1,0,0,.398);
     }
     button(my);
     a('audio','light',navy,-2,1,7,40,40,8);
     for(let j=0;j<2;j++){
       if(!mute)a('arc'+j,'light',navy,-2,1,7,40,40,8);
       else a('block','light',navy,13,1,7,4.5,19,3,0,0,j?-.77:.77);
     }
     b.pop();
     if(g.review){
       button(my-98);
       a('arrow','light',navy,0,1,6,58,64,12,0,0,pi/2);b.pop();
     }
     if(g.state==='PARADE'){
       button(my-98);
       a('restart','light',navy,0,0,6,41,41,14,0,0,.54);
       a('tip','light',navy,11,12,7,42,42,8,0,0,2.25);b.pop();
     }
     b.end();
     renderer.autoClear=false;renderer.clearDepth();renderer.render(this.scene,this.cam);renderer.autoClear=true;
   }
 }
 const n=Pitch.full;
 geo.meter=new T.TorusGeometry(.733,.032,10,16,tau/n-.053);
 geo.rim=new T.TorusGeometry(.733,.052,10,80);
 geo.sparkle=new T.TorusGeometry(.73,.012,8,80);
 geo.stamp=new T.TorusGeometry(.222,.018,6,28);
 const palette=[0xff4931,0x13dbe1,0xffcd04,0xff76ae,0xcc67f8,white];
 class Effects{
   constructor(scene){
     this.b=new Batch(scene,true,false);
     this.particles=[];this.rand=random(741);
   }
   burst(x,s,type){
     const rand=this.rand;
     const big=type==='stage'||type==='win',fall=type==='fall';
     const count=big?135:type==='bounce'?5:fall?13:24;
     for(let j=0;j<count;j++){
       const u=tau*rand(),v=big?8:1.2+rand()*2.3;
       this.particles.push({x:x+(big?(rand()-.5)*14:0),s:s+(big?rand()*10:0),y:big?3:.4,
         vx:Math.cos(u)*v,vy:big?rand()*9+4:1.1+rand()*4,vs:Math.sin(u)*v,
         age:0,life:big?2.45:.42+rand()*.42,spin:rand()*8,kind:big?'block':fall?'o':j%4?'spark':'star',
         c:big?palette[j%palette.length]:fall?white:j%3?lemon:0xff9a00});
     }
   }
   draw(g,dt){
     const t=g.t,b=this.b,a=b.add.bind(b),ready=g.charge===n;
     b.begin();
     if(g.review){b.end();return}
     this.particles=this.particles.filter(p=>{
       p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.s+=p.vs*dt;p.vy-=10.4*dt;
       if(p.age>p.life||p.y<0)return false;
       const r=.105*Math.min(1,(p.life-p.age)*5);
       a(p.kind,'light',p.c,p.x,p.y,g.s-p.s,r,r*(p.kind==='block'?2:1),p.kind==='block'?.035:r,p.age*p.spin*.4,p.spin*t,p.spin);
       return true;
     });
     if(g.state==='PARADE'){
       if(this.particles.length<155)this.burst(0,-9+g.s,'win');
       // The parade stretches 80 m, so confetti is also released along its flanks.
       for(let i=0;i<440;i++){
         const x=(i%2?-1:1)*(5+13*Math.abs(Math.sin(i*55.96)))+Math.cos(t*2+i);
         const z=(i*4.79)%81, y=1+(i*2.61+18000-(t*3.14)%15)%15;
         a('block','light',palette[i%6],x,y,z,.22,.55,.093,i+t,t*2+i,i*.53);
       }
       const u=Math.sin(t*2);
       b.push(g.x+2.52,3.1+u*.26,-1.14,-.74,pi+.22*Math.sin(t),u*.105);
       a('star','toy',0xff9a00,0,0,0,1.84,1.84,1.72);
       a('star','light',0xffdc1d,0,0,.35,1.56,1.56,.82);
       for(const j of [-1,1])a('o','ink',navy,.45*j,.098,.55,.094,.168,.08);
       a('smile','ink',navy,0,-.23,.547,2.37,2.37,2.37);b.pop();
     }
     for(let i=g.prints.length-1;i>=0;i--){
       const p=g.prints[i],z=g.s-p.s;
       if(z>11)break;
       if(t<p.time)continue;
       const scale=1+Math.max(0,1-(t-p.time)*3)*.36;
       b.push(p.x,.022,z,-pi/2,0,i*1.7,scale);
       const c=t-p.time<.45?0xffea53:0x408839;
       a('stamp','far',c,0,0,0);
       a('pent','far',c,0,0,0,.101,.101,.02);
       for(let j=0;j<5;j++)a('pent','far',c,.179*Math.sin(j*tau/5),.179*Math.cos(j*tau/5),0,.053,.053,.012,0,0,-j*tau/5);
       b.pop();
     }
     if(g.state!=='TUMBLE'&&g.state!=='PARADE'){
       b.push(g.x,.042,0);
       a('cast','halo',ready?0xffc914:0xece86b,0,.004,0,ready?1.61:.96,1,ready?1.61:.96);
       a('rim','light',ready?0xeb8100:0x197f81,0,.019,0,1,1,.45,-pi/2);
       for(let j=0;j<n;j++){
         b.push(0,.051,0,-pi/2,0,-pi*.5+j*tau/n+.022);
         a('meter','light',j<g.charge?0xffcf00:0xeaffff,0,0,0);b.pop();
       }
       if(ready){
         const radius=1.05+.23*(t*1.4%1);
         a('sparkle','white',lemon,0,.064,0,radius,radius,1,-pi/2);
       }
       const p=Pitch.power(g.score),angle=g.tilt*-.448;
       b.push(0,.148,0,0,angle);
       const wobble=Math.sin(t*4)*.07;
       for(let i=0;i<(g.shot?0:ready?p:1);i++){
         const z=-1.78+wobble-.46*i;
         a('arrow','light',teal,0,.004,z+.025,1.035,1.04,1,-1.03);
         a('arrow','white',white,0,.041,z,1.075,1.09,1,-1.03);
         a('arrow','light',ready?lemon:gold,0,.087,z-.006,.89,.81,1,-1.03);
       }
       b.pop();
       for(let j=0;j<(ready?12:4);j++){
         const u=t*1.15+j*2.4,r=.039+.049*(.5+.5*Math.sin(4*t+j*.83));
         a('spark','white',j%2?white:lemon,Math.cos(u)*.708,.19+.14*Math.sin(3*t+j),.68*Math.sin(u),r,r*1.3,r,-.47,0,.12);
       }
       b.pop();
       if(g.shot){
         b.push(g.x,.66,0,.165,-Math.atan(g.shotX));
         a('o','light',gold,0,0,1.18,.29,.241,1.25);
         a('o','light',white,0,.125,.955,.244,.205,1);
         for(let j=0;j<14;j++){
           const z=(j*.321+t*4)%2.45,u=t*8+j*1.697;
           a('spark','white',j%2?lemon:white,Math.cos(u)*.43,Math.sin(u)*.34,z,.09,.167,.093,-.48,0,u*.24);
         }
         b.pop();
       }
     }
     b.end();
   }
 }
 return {Hud,Effects};
})();
