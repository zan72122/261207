'use strict';
const Players=(()=>{
 const {T,pi,tau,geo,mats,tube,lathe,clamp}=Studio;
 const milk=0xfff9ea,navy=0x19284c,ink=0x321c32,gold=0xffcd24;
 const kits=[0x1683fe,0xff392b,0xffb308,0x9d55ed,0x00b99c,0xff547d,0xfd6535,0x3858d7];
 const tones=[0xffc48d,0xffb47e,0xb46c43,0xf8af71,0xffc390,0x985638,0xe79256,0xffc791];
 const locks=[0x552637,0x5a281a,0x291e32,0xce5325,0x23213c,0x362038,0x713225,0xe47a22];
 lathe('jersey',[[0,0],[.31,0],[.363,.035],[.35,.23],[.347,.37],[.335,.46],[.287,.52],[.18,.55],[0,.55]]);
 lathe('cuff',[[0,0],[.114,0],[.135,.022],[.148,.16],[.127,.226],[.07,.263],[0,.27]],24);
 tube('brow',[[-.083,-.007,0],[-.03,.018,.006],[.026,.024,.004],[.08,.012,0]],.019,9);
 tube('smile',[[-.119,.025,-.01],[-.06,-.017,0],[0,-.029,0],[.06,-.017,0],[.119,.025,-.01]],.015,12);
 tube('stripe',[[-.29,.04,-.04],[-.205,.03,.04],[0,0,.085],[.205,.03,.04],[.29,.04,-.04]],.022,15);
 geo.cap=new T.SphereGeometry(1,32,16,0,tau,0,1.39);
 geo.band=new T.SphereGeometry(1,36,6,0,tau,1.016,.308);
 geo.piping=new T.SphereGeometry(1,36,3,0,tau,1.197,.065);
 function identity(id){
   return {kit:kits[id%8],skin:tones[id%8],hair:locks[id%8],style:id%8};
 }
 function head(b,id,t,cheer=0){
   const {skin,hair,style,kit}=identity(id);
   const pony=style===0||style===5,curly=style===2||style===7;
   const a=b.add.bind(b);
   a('egg','skin',skin,0,0,0,.606,.577,.545);
   a('egg','hair',hair,0,.069,-.109,.643,.613,.556);
   a('cap','hair',hair,0,.045,-.018,.653,.651,.601,0,0,pony?.11:-.05);
   for(const j of [-1,1]){
     a('o','skin',skin,j*.572,-.052,0,.112,.134,.091);
     a('pebble','skin',0xe88363,j*.624,-.052,.069,.049,.073,.019,0,.48*j);
     a('o','hair',hair,j*.531,.166,.18,.088,.205,.139,.05,0,j*.19);
   }
   if(pony){
     for(const j of [-1,1]){
       b.push(j*.542,.229,-.169,0,0,j*.33+Math.sin(t*5+id)*.105);
       a('o','toy',gold,0,0,0,.132,.147,.154);
       a('o','hair',hair,j*.139,-.145,-.035,.19,.291,.19,0,0,j*.31);
       a('o','hair',hair,j*.234,-.33,-.036,.123,.18,.127,0,0,j*.58);b.pop();
     }
   }
   if(curly){
     for(let i=-3;i<=3;i++){
       const u=i*.439;
       a('o','hair',hair,Math.sin(u)*.48,.165+Math.cos(u)*.383,.16,.221,.215+(i%2)*.027,.247);
       if(Math.abs(i)<3)a('o','hair',hair,Math.sin(u)*.43,.315+Math.cos(u)*.183,.36,.167,.166,.17);
     }
   }else{
     for(let i=0;i<5;i++){
       const x=i*.192-.38;
       a('o','hair',hair,x,(pony?.399:.482)-.66*x*x,.389-x*x*.61,.173,(pony?.264:.213)+(i%2)*.034,.137,-.37,x*.7,pony?-.66:.6-i*.092);
     }
     if(!pony){
       a('o','hair',hair,-.084,.598,.07,.202,.206,.158,0,0,.75);
       a('o','hair',hair,.121,.634,.057,.095,.164,.135,-.18,0,-.69);
     }
   }
   if(style===1||style===3||style===6){
     a('band','shirt',milk,0,-.039,-.005,.685,.721,.646,-.04);
     a('piping','shirt',kit,0,-.039,-.005,.692,.725,.654,-.04);
     a('o','shirt',milk,.562,.233,-.238,.109,.084,.16);
   }
   const wink=(t*.33+id*.273)%1>.966;
   for(const j of [-1,1]){
     b.push(j*.217,-.045,.504,0,j*.333);
     a('brow','ink',hair,0,.139,-.004,1,1,1,0,0,j*(cheer?.24:-.19));
     if(wink||cheer>.7){
       a('brow','ink',ink,0,.01,.022,1,1.4,1,0,0,j*.04);
     }else{
       a('o','skin',0xfff7e7,0,0,.006,.09,.122,.04);
       a('o','toy',ink,-j*.009,0,.031,.068,.108,.039);
       a('pebble','white',0xffffff,-.019,.045,.068,.023,.026,.01);
       a('pebble','light',0xffc280,.01,-.047,.065,.018,.011,.005);
     }
     a('o','skin',style===2||style===5?0xc35345:0xff8470,j*.108,-.115,-.028,.086,.043,.018,.17,j*.31);
     b.pop();
   }
   a('pebble','skin',skin,0,-.107,.527,.048,.036,.034);
   if(style%3===1||cheer>.2){
     a('o','ink',ink,0,-.204,.502,.103,.063,.019,.32);
     a('pebble','far',0xff6671,.002,-.225,.515,.069,.032,.012,.32);
   }else a('smile','ink',ink,0,-.194,.516,1,1,1,.31);
 }
 // A gold crown stays on the actual player whose legs the ball went through.
 function crown(b){
   b.push(0,.661,0,0,0,.1,.8);
   b.add('disc','toy',gold,0,0,0,.352,.167,.352);
   for(let i=0;i<6;i++){
     const u=tau*i/6;
     b.push(.306*Math.sin(u),.092,.306*Math.cos(u),-.22,u);
     b.add('cone','toy',gold,0,-.064,0,.661,.491,.414);
     b.add('o','toy',i%2?0xff6033:milk,0,.219,0,.057);
     b.pop();
   }
   b.pop();
 }
 function child(b,k,t,x,z,pose={}){
   const {kit,skin,hair}=identity(k.id),a=b.add.bind(b);
   const {turn=0,run=0,hop=0,lean=0,joy=0,fall=0,look=0,detail=2,spread=k.open?1:0,plant=0}=pose;
   const wave=Math.sin(t*4.4+k.id*3),stride=run*Math.sin(t*13+k.id);
   const bob=.028*wave+.105*Math.abs(stride)+hop;
   const y=.81+bob;
   const side=.345+spread*.305;
   const down=Math.abs(fall),roll=fall*1.57;
   // Rotate about the hips. The sign changes the side, never the ground clearance.
   b.ao(x,z,.99+spread*.34+down*.93,.59+down*.38);
   b.push(x+fall*.86*Math.cos(turn),down*.678,z-fall*.86*Math.sin(turn),-.31*down,turn,roll);
   for(const j of [-1,1]){
     const step=Math.max(stride*j,0)*.31;
     const fx=j*side+Math.min(0,-plant*j)*j*.18;
     const fz=j*(.094-stride*.37)+.046;
     const inv=Math.atan2(fx-j*.203,y-.15-step);
     b.push(fx,step,fz,0,j*.16+plant*.1);
     if(detail===2){
       a('o','toy',navy,0,.093,.04,.192,.078,.296);
       a('o','toy',milk,0,.117,.044,.197,.077,.3);
       a('o','toy',kit,0,.163,.044,.187,.103,.274);
       for(const u of [0,1])a('pebble','far',milk,0,.253-u*.012,.09+u*.058,.091,.015,.015);
     }else a('pebble','trim',navy,0,.129,.05,.2,.136,.28);
     if(!fall&&step<.085)b.ao(0,.026,.34,.46,.019);
     b.pop();
     const length=Math.hypot(y-.13-step,fx-j*.203,fz);
     b.push(fx,step+.13,fz,-Math.atan2(fz,y-.13-step),0,inv);
     a('pebble','far',skin,0,length*.54,0,.119,length*.51,.121);
     a('disc','far',milk,0,.183,0,.128,.32,.128);
     a('disc','far',kit,0,.28,0,.13,.048,.13);
     if(detail===2)a('disc','far',kit,0,.21,0,.131,.024,.131);
     a('cuff',detail===2?'shirt':'far',navy,0,length-.225,0,1.33,1.1,1.42);
     if(detail===2)a('disc','far',milk,0,length-.174,0,.19,.037,.205);
     b.pop();
   }
   b.push(0,y,0,-.045+.11*run,0,lean*(1-down));
   a('o','far',navy,0,-.026,0,.369,.167,.256);
   a('jersey',detail===2?'shirt':'far',kit,0,0,0,1,1,.805);
   a('disc','far',milk,0,.065,0,.369,.048,.3);
   a('o','far',milk,0,.5,.004,.237,.103,.219);
   a('o','skin',skin,0,.535,0,.184,.106,.168);
   a('star','far',milk,0,.291,.289,.139,.139,.14);
   if(detail===2){
     a('star','far',kit===kits[2]?0xff6831:gold,0,.29,.314,.087,.087,.08);
     a('star','far',milk,0,.299,-.29,.142,.142,.14,0,pi);
   }
   for(const j of [-1,1]){
     b.push(j*.26,.388,0,-.36+stride*j*.88,0,j*(1.02+.1*wave+joy*1.41-.34*run));
     a('o',detail===2?'skin':'far',skin,0,-.272,0,.098,.277,.1);
     a('cuff',detail===2?'shirt':'far',kit,0,-.189,0,1,1,1);
     a('disc','far',milk,0,-.162,0,.14,.059,.14);
     a('o',detail===2?'skin':'far',skin,0,-.489,.01,.13,.141,.122);
     if(detail===2)a('pebble','skin',skin,-j*.085,-.465,.075,.068,.078,.059);
     b.pop();
   }
   b.push(0,1.034,0,-.102+wave*.032,look,-lean*.54+wave*.036);
   if(detail===2)head(b,k.id,t,Math.max(joy,down));
   else{
     a('o','far',skin,0,0,0,.607,.58,.541);
     a('o','ink',hair,0,.158,-.126,.661,.551,.59);
     a('cap','ink',hair,0,.055,0,.652,.654,.58);
     for(const j of [-1,1]){
       a('pebble','ink',ink,j*.2,-.047,.506,.062,.102,.037);
       a('far','light',milk,j*.2-.019,-.008,.539,.021);
       a('pebble','far',0xef7e66,j*.316,-.138,.445,.082,.039,.025,0,j*.42);
       a('pebble','ink',hair,j*.159,.454,.342,.228,.164,.174,0,0,.28);
     }
     a('smile','ink',ink,0,-.19,.516);
     if(k.id%3===1)a('band','far',milk,0,0,0,.674,.678,.618);
   }
   if(k.lead&&k.via==='NUTMEG')crown(b);
   b.pop();b.pop();b.pop();
 }
 // Each face of a truncated icosahedron is sewn onto its own rounded patch.
 function panels(){
   const vertices=[],faces=[],adj=[];
   const points=new T.IcosahedronGeometry(1,0).attributes.position;
   for(let i=0;i<points.count;i+=3){
     const tri=[];
     for(let j=0;j<3;j++){
       const p=new T.Vector3().fromBufferAttribute(points,i+j);
       let n=vertices.findIndex(a=>a.distanceToSquared(p)<1e-6);
       if(n<0){n=vertices.length;vertices.push(p);adj.push(new Set())}
       tri.push(n);
     }
     const face=[];
     for(let j=0;j<3;j++){
       const n=tri[j],m=tri[(j+1)%3];
       adj[n].add(m);adj[m].add(n);
       face.push(vertices[n].clone().lerp(vertices[m],1/3).normalize(),vertices[n].clone().lerp(vertices[m],2/3).normalize());
     }
     faces.push(face);
   }
   for(const [i,p] of vertices.entries()){
     const poly=[...adj[i]].map(j=>p.clone().lerp(vertices[j],1/3).normalize());
     const u=poly[0].clone().projectOnPlane(p).normalize(),v=p.clone().cross(u);
     const angle=a=>Math.atan2(a.dot(v),a.dot(u));
     faces.push(poly.sort((a,b)=>angle(a)-angle(b)));
   }
   const pos=[],uv=[],colors=[],ids=[];
   for(const poly of faces){
     const pent=poly.length===5;
     const center=poly.reduce((a,x)=>a.add(x),new T.Vector3()).normalize();
     const axis=poly[0].clone().projectOnPlane(center).normalize(),up=center.clone().cross(axis);
     const outline=[];
     for(let i=0;i<poly.length;i++)for(let j=0;j<7;j++)
       outline.push(poly[i].clone().lerp(poly[(i+1)%poly.length],j/7).normalize());
     const base=pos.length/3,len=outline.length;
     for(const [ring,ratio] of [0,.2,.4,.6,.8,.91,.943,.968,.981].entries()){
       const depth=[1.009,1.009,1.008,1.007,1.006,1.005,1.003,.999,.98][ring];
       const col=new T.Color(pent?0x152342:0xfffdf2).multiplyScalar([1,1,1,1,1,.98,.93,.78,.36][ring]);
       for(const [i,p] of outline.entries()){
         const pt=center.clone().lerp(p,ratio).normalize().multiplyScalar(depth);
         pos.push(...pt.toArray());colors.push(...col.toArray());
         uv.push(.5+pt.dot(axis)*1.1,.5+pt.dot(up)*1.1);
         if(ring){
           const a=base+ring*len+i,b=base+ring*len+(i+1)%len;
           ids.push(a-len,a,b,b,b-len,a-len);
         }
       }
     }
   }
   const g=new T.BufferGeometry();
   for(const [key,values,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
     g.setAttribute(key,new T.Float32BufferAttribute(values,n));
   g.setIndex(ids);g.computeVertexNormals();
   const mat=mats.ball.clone();mat.vertexColors=true;
   const ball=new T.Mesh(g,mat);
   ball.castShadow=ball.receiveShadow=true;
   const core=new T.Mesh(new T.SphereGeometry(.985,48,32),mats.ink.clone());
   core.material.color.set(0x262038);ball.add(core);
   ball.scale.setScalar(Pitch.diameter/2);
   return ball;
 }
 return {child,head,identity,panels,kits};
})();
