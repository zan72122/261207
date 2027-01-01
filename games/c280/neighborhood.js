'use strict';
const Neighborhood=(()=>{
 const {T,pi,tau,geo,mats,tube,lathe,random,Batch}=Studio;
 const cream=0xfff4d6,red=0xed5033,blue=0x168ee6,green=0x42ab54,white=0xfffbea,yellow=0xffc523;
 const colors=[red,0xffc005,blue,0x13c69e,0xff5690];
 const roofs=[0xe3492b,0x166b9e,0x17a68f,0xdc524a,0xe8842b];
 lathe('cone',[[0,0],[.248,0],[.223,.08],[.069,.58],[.064,.61],[0,.61]],24);
 lathe('coneBand',[[.193,.186],[.152,.321]],24);
 lathe('flag',[[0,-1],[.5,0],[0,0]],3);
 tube('arch',[[-1,0,0],[-1,1.5,0],[-.78,1.9,0],[0,2.12,0],[.78,1.9,0],[1,1.5,0],[1,0,0]],.06,28);
 function pennants(b,x1,y1,z1,x2,y2,z2,n,dip){
   function pos(t){return new T.Vector3(x1+(x2-x1)*t,y1+(y2-y1)*t-dip*4*t*(1-t),z1+(z2-z1)*t)}
   for(let i=0;i<n;i++){
     const p=pos(i/n),q=pos((i+1)/n),m=pos((i+.5)/n),length=p.distanceTo(q);
     const rot=-Math.atan2(q.z-p.z,q.x-p.x);
     b.add('box','trim',0x776552,m.x,m.y,m.z,length*1.02,.025,.025,0,rot,Math.asin((q.y-p.y)/length),false);
     b.add('flag','far',colors[(i+2)%5],m.x,m.y,m.z,length*1.21,Math.min(length,1.1)*.92,.36,.11,rot+.1,-.15,false);
   }
 }
 function tree(b,x,z,h,rng){
   const r=h*.27,c=[0x67b83a,0x38ac54,0x96c737,0x2b9f58][Math.floor(rng()*4)];
   b.ao(x,z,2.35*r,1.54*r);
   b.add('disc','wood',0x985535,x,h*.29,z,.14*r,h*.55,.14*r);
   for(let j=-1;j<=1;j+=2){
     b.add('box','paint',0x965232,x+j*.23*r,h*.432,z,.131*r,.81*r,.139*r,0,0,-j*.61);
     b.add('pebble','grass',c,x+j*.5*r,h*.63,z+.23*r,r*.68,r*.773,r*.72);
   }
   b.add('pebble','grass',c,x,h*.795,z,r*.91,r*1.026,r);
   b.add('pebble','grass',c,x+.01*r,h*.683,z+r*.591,r*.679,r*.711,r*.628);
 }
 function windowRow(b,w,y,z){
   const count=Math.floor((w-.35)/1.42);
   b.add('box','paint',0xdb9460,0,y-.92,z,w+.03,.17,.17);
   for(let i=0;i<count;i++){
     const x=(i-count/2+.5)*1.42;
     b.add('box','trim',cream,x,y,z+.038,1.365,1.65,.122);
     b.add('box','glass',0x55b4d9,x,y,z+.104,1.18,1.469,.044);
     b.add('box','trim',0x2983ab,x,y+.421,z+.139,1.18,.412,.025);
     b.add('box','trim',white,x,y,z+.18,.056,1.48,.058);
     b.add('box','trim',white,x,y+.21,z+.18,1.184,.06,.076);
     b.add('box','trim',white,x,y-.794,z+.18,1.388,.116,.26);
   }
 }
 function building(b,x,z,yaw,w,h,wall,roof,school=false){
   const a=b.add.bind(b);
   b.push(x,0,z,0,yaw);
   b.ao(0,0,w*.91,5);
   a('block','paint',wall,0,h*.5,0,w,h,4);
   for(let y=1.39;y<h-.67;y+=2.36)windowRow(b,w,y,2);
   a('box','paint',cream,0,h+.006,0,w+.46,.257,4.5);
   for(const j of [-1,1]){
     a('block','paint',roof,0,h+.57,j*1.16,w+.56,.215,2.65,j*.427);
     if(school)for(let i=-w*.5;i<w*.51;i+=.37)
       a('box','paint',0xfd7244,i,h+.668,j*1.159,.048,.051,2.56,j*.427);
     a('box','paint',roof,0,h+.066,j*2.372,w+.55,.246,.206);
   }
   a('block','paint',roof,0,h+1.1,0,w+.68,.271,.33);
   if(school){
     b.push(1.89,0,0);
     a('box','paint',0xf8c575,0,h*.5+.3,2.37,3.34,h+1.25,1.58);
     a('block','paint',cream,0,h+.84,2.36,3.69,.276,2);
     a('box','paint',0x237a9a,0,1.33,3.207,2.24,2.66,.193);
     for(let j=-1;j<=1;j+=2){
       a('box','glass',0x6fc5e7,j*.54,1.44,3.325,.972,2.29,.147);
       a('box','paint',cream,j*1.41,h/2,3.178,.256,h,.231);
     }
     a('block','paint',0x167fa4,0,2.9,3.63,3.42,.22,1.6);
     a('disc','toy',0xb23b2a,0,h-.689,3.28,1.267,.26,1.267,pi/2);
     a('disc','toy',white,0,h-.689,3.44,1.108,.115,1.108,pi/2);
     for(let i=0;i<12;i++){
       const u=i*pi/6;
       a('box','trim',0x17334c,Math.sin(u)*.907,h-.689+Math.cos(u)*.907,3.515,.07,.168,.042,0,0,-u);
     }
     b.push(0,h-.689,3.57);
     for(const u of [-.84,.96]){b.push(0,0,0,0,0,u);a('block','trim',0x163453,0,.343,0,.125,.713,.096);b.pop()}
     a('o','trim',red,0,0,.09,.13);b.pop();
     a('disc','trim',0xc1dce3,0,h+2.49,2.37,.057,3.54,.057);
     a('pebble','toy',yellow,0,h+4.28,2.37,.135);
     a('block','far',red,.78,h+3.68,2.37,1.521,.89,.089,0,0,-.055);
     a('star','far',cream,.753,h+3.67,2.432,.331,.331,.08);b.pop();
   }
   b.pop();
 }
 function playset(b,x,z){
   b.push(x,0,z,0,-.75);
   const a=b.add.bind(b);
   for(const j of [-1,1]){
     for(const k of [-1,1])a('disc','trim',blue,j*.89,1.79,k*.751,.102,3.76,.102);
     a('box','trim',red,j*.715,1.11,2.32,.16,.25,3.98,.625);
     for(let i=0;i<6;i++)a('box','trim',yellow,j*.66,2.71,-.77+i*.279,.075,.87,.068);
     a('block','trim',red,j*.66,3.17,0,.098,.128,1.61);
   }
   a('block','trim',yellow,0,2.235,0,2,.272,1.87);
   a('block','trim',yellow,0,1.051,2.32,1.443,.16,3.98,.625);
   a('cone','paint',red,0,3.67,0,6,2.66,6);
   a('pebble','trim',yellow,0,5.3,0,.204);
   for(let i=0;i<4;i++)a('arch','trim',colors[i],.03,.08,-2-i*.86);
   b.pop();
 }
 function flowers(b,rng,x,z){
   const c=colors[Math.floor(rng()*5)];
   for(let k=0;k<3;k++){
     const h=.149+rng()*.219,xx=x+rng()*.64,zz=z+rng()*.8;
     b.add('pebble','grass',0x438e2f,xx,h*.45,zz,.092,h*.61,.082,0,0,rng()-.5,false);
     b.add('star','far',k?white:c,xx,h,zz,.151,.151,.11,-.62,0,k,false);
     b.add('far','trim',yellow,xx,h+.046,zz+.04,.066,.06,.057,0,0,0,false);
   }
 }
 function cone(b,x,z){
   b.ao(x,z,.509,.43);
   b.add('soft','toy',0xff5722,x,.07,z,.58,.11,.58);
   b.add('cone','toy',0xff5214,x,.112,z,1,1,1);
   b.add('coneBand','toy',white,x,.112,z,1.01,1,1.01);
 }
 function skyLine(scene){
   const b=new Batch(scene,false,false),rng=random(26);
   const sky=new T.Mesh(new T.SphereGeometry(168,40,30),mats.sky);scene.add(sky);
   for(let i=0;i<30;i++){
     const x=(rng()-.5)*125,z=-52-rng()*13,h=rng()*8;
     b.add('pebble','grass',i%2?0x48aea1:0x8fc95f,x,0,z,9+rng()*10,2.8+h*.49,12);
   }
   for(let i=0;i<12;i++){
     const x=(rng()-.5)*97,z=-37-rng()*11,h=5+rng()*6.3,r=1+rng()*2.2;
     for(let j=-2;j<=2;j++)
       b.add('pebble','far',white,x+j*r*1.04,h+(j===0?.72:0)*r,z,r*1.87,r*(j===0?1.43:.86),r*1.44);
   }
   b.end();
 }
 class Landscape{
   constructor(scene){
     skyLine(scene);
     this.b=new Batch(scene);
     this.turf=new T.Mesh(new T.PlaneGeometry(200,200),mats.turf);
     this.turf.rotation.x=-pi/2;this.turf.receiveShadow=true;
     for(const t of [mats.turf.map,mats.turf.bumpMap])t.repeat.set(20,20);
     scene.add(this.turf);
   }
   update(g,endView){
     const at=Math.floor(g.s/8)*8;
     const stage=g.stage;
     const b=this.b;
     for(const t of [mats.turf.map,mats.turf.bumpMap])t.offset.y=(g.s%10)/10;
     b.group.position.z=endView?0:g.s-at;
     const key=[stage,at,endView].join('.');
     if(this.key===key)return;
     this.key=key;b.begin();
     const a=b.add.bind(b);
     if(endView){
       b.group.position.z=0;
       // Rebuild the other side of town for the reverse, elevated parade view.
       const rng=random(1000);
       for(const j of [-1,1]){
         a('line','far',white,18.9*j,.012,44,.18,1,109,0,0,0,false);
         a('box','paint',0xf8bf71,22.1*j,-.021,44,5.7,.06,115,0,0,0,false);
         for(let i=-1;i<=11;i++){
           const z=i*8.9,h=2.85+2.36*(i%3+1);
           if(i%4!==0)building(b,j*25.4,z,-j*pi/2,7.68,h,
             [0xff945e,0xffde62,0x47bcd3,0xffa493,0x9ac8ff][(i+5)%5],roofs[(i+4)%5]);
           else playset(b,j*25.4,z);
           tree(b,20.23*j,z,4+rng()*3,rng);
           tree(b,30.46*j,z+2,7+rng()*8,rng);
           a('disc','trim',0x237c9e,18.61*j,3,z,.11,6,.11);
           pennants(b,j*18.61,6,z,j*18.61,6,z+8.9,7,1.17);
           for(let u=0;u<4;u++)a('pebble','grass',u%2?0x76ba33:0x42a547,19.43*j,.351,z+u*2.18,1.18,.8+rng()*.6,1.7);
           a('o','toy',colors[(i+2)%5],j*18.61,6.82,z,.693,.84,.693);
           a('o','toy',colors[(i+3)%5],j*17.56,6.49,z,.54,.67,.54);
         }
         for(let i=-4;i<=6;i++){
           const z=i*11+13;
           a('o','grass',i%2?0x61b74c:0x7ac93e,43*j,0,z,9.11,9+rng()*9,14.26);
         }
       }
       for(let i=-6;i<=6;i++)tree(b,i*5.3,89+rng()*4,5+rng()*6,rng);
       for(let i=-5;i<=5;i++)a('o','grass',i%2?0x79be4b:0x39a372,16*i,0,103,18,11+rng()*8,18);
       b.end();return;
     }
     if(!stage&&at<=16){
       building(b,-12.3,-19.3+at,.54,14.9,5.27,0xffdd95,red,true);
       playset(b,10.6,-11.3+at);
     }
     const wide=endView?19:6.14;
     for(const j of [-1,1]){
       a('line','far',white,wide*j,.009,0,.113,1,158,0,0,0,false);
       a('box','paint',stage===2?0xf4bf7b:0xdb9d57,(wide+2.52)*j,-.024,0,3.69,.058,140,0,0,0,false);
       for(let i=-2;i<9;i++){
         const s=at+i*4, z=-4*i,rng=random((s+2731)*31+j*8);
         if(!endView&&i%2===0)cone(b,j*(wide+.394),z-.54);
         if(i<5){
           for(let u=0;u<3;u++)flowers(b,rng,j*(wide+1.5)+rng()*.2,z+u*1.55);
         }
         const rim=wide+1.29;
         for(let u=0;u<5;u++){
           const h=(u%2?.662:.883);
           a('box','paint',white,rim*j,h/2,z+u*.8,.121,h,.186);
           if(u%2===0)a('pebble','trim',colors[(u+10+i)%5],rim*j,h,z+u*.8,.122);
         }
         for(let l=0;l<2;l++)a('box','paint',cream,rim*j,.27+l*.312,z+2,.116,.123,4);
         if(!stage&&s>=7&&s<27&&j===-1){
           for(let u=0;u<5;u++)a('pebble','grass',u%2?0x76ba33:0x42a547,j*(rim+.987),.309,z+u*.845,.744,.498+rng()*.26,.89);
           continue;
         }
         if(!stage&&s>=6&&s<18&&j===1)continue;
         if(i%2===0&&stage===2){
           const idx=Math.floor(rng()*5);
           building(b,j*(wide+7.43),z,-j*1.2,6.6,2.87+2.36*(Math.floor(rng()*4)),
            [0xf48c5d,0xffcb66,0x57c4c8,0xffac98,0x9ac8ff][idx],roofs[idx]);
           const awning=z+.53;
           for(let k=0;k<8;k++)a('box','paint',k%2?white:roofs[idx],j*(wide+4.27),2.33,awning+k*.563,1.4,.15,.57,0,0,j*.24);
         }else if(stage===1&&i%4===2)playset(b,j*(wide+5.02),z);
         else tree(b,j*(wide+3.35+rng()*1.9),z,3.9+rng()*3.1,rng);
         if(stage<2)tree(b,j*(wide+8+rng()*3.8),z-1,5+rng()*5,rng);
         b.ao(j*(rim+.92),z,1.45,3.15);
         for(let u=0;u<5;u++)a('pebble','grass',u%2?0x76ba33:0x42a547,j*(rim+.987),.335,z+u*.845,.744,.548+rng()*.429,.89);
       }
       for(let i=-1;i<5;i++){
         const z=2.2-i*8, h=4.1+((at/8+i)%2===0?.49:0);
         const x=(wide+2.11)*j;
         a('disc','trim',0x309eac,x,h*.5,z,.049,h,.049);
         a('pebble','toy',yellow,x,h,z,.14);
         pennants(b,x,h,z,x,8.2-h+.49,z-8,9,.68);
       }
     }
     for(let i=0;i<3;i++){
       const z=at%24-i*24;
       if(Math.abs(z)>37||endView)continue;
       a('line','far',white,0,.008,z,wide*2,1,.084,0,0,0,false);
       a('dot','far',white,0,.011,z,.165,1,.165,0,0,0,false);
       a('ring','far',white,0,.01,z,3.02,.18,3.02,0,0,0,false);
     }
     const rng=random(280);
     if(!endView)for(let i=0;i<690;i++){
       const x=(rng()-.5)*13.69,z=6-rng()*23,h=.013+rng()*.044;
       a('sprig','grass',i%3?0x9eda45:0x498d37,x,.01,z,.018,h*1.62,.018,.28,0,(rng()-.5)*1.49,false);
     }
     if(!endView){
       // A broad hilltop goal, always behind the farthest visible playable row.
       for(const j of [-1,1])a('disc','trim',white,4.12*j,1.7,-35,.112,3.42,.112);
       a('disc','trim',white,0,3.39,-35,.114,8.41,.114,0,0,pi/2);
       for(let i=-8;i<=8;i++)a('box','paint',cream,i*.497,1.68,-35.27,.023,3.35,.03);
       for(let i=1;i<=7;i++)a('box','paint',cream,0,i*.437,-35.27,8.15,.021,.03);
     }
     if(stage===1){
       for(const j of [-1,1]){
         const x=j*8.8;
         a('disc','trim',0x567697,x,4.75,-18,.089,9.5,.089);
         for(let i=0;i<6;i++)a('block','trim',white,x+(i%3-1)*.71,9+(i%2)*.71,-18,.681,.681,.341);
       }
       pennants(b,-8.8,8.9,-18,8.8,8.9,-18,19,1.5);
     }
     b.end();
   }
 }
 return {Landscape,pennants};
})();
