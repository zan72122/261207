'use strict';
const grass=0x86c845, turf=0x60ab36;
const farMat=new T.MeshBasicMaterial({vertexColors:true,fog:false});
const coastMat=new T.MeshLambertMaterial({vertexColors:true,fog:false});
function still(g,mat=lit){
  const m=bake(g,mat);m.castShadow=false;m.receiveShadow=false;
  return m;
}
function sky(scene){
  const sky=mesh(scene,new T.SphereGeometry(120,24,20),
    new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      vertexShader:`varying vec3 ray;
        void main(){ ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:`varying vec3 ray;
        void main(){
          float y=normalize(ray).y;
          vec3 tint=mix(vec3(.86,.96,.94),vec3(.27,.79,.994),smoothstep(-.025,.117,y));
          gl_FragColor=vec4(tint,1.);
        }`
    }),0,0,0);
  sky.castShadow=sky.receiveShadow=false;
  const far=group(scene),seaLevel=-3.45;
  const water=mesh(far,new T.PlaneGeometry(195,120,1,1),new T.ShaderMaterial({
    vertexShader:`varying vec3 xyz; void main(){xyz=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 xyz; void main(){
        vec3 c=mix(vec3(.055,.79,.83),vec3(.18,.67,.92),smoothstep(-55.,-22.,xyz.y));
        gl_FragColor=vec4(mix(c,vec3(.72,.9,.98),smoothstep(-24.,47.,xyz.y)),1.);
    }`
  }),-21,seaLevel,-60);
  water.rotation.x=-PI*.5;water.receiveShadow=water.castShadow=false;
  const r=rng(131),glint=group(far),clouds=group(far);
  for(let i=0;i<430;i++){
    const x=r()*86-61,z=-r()*39-10;
    ball(glint,r()>.7?0xfffceb:0x92ede9,x,seaLevel+.018,z,.19+r()**3*1.66,.017,.05+r()*.094,6);
  }
  for(let i=0;i<28;i++){
    const x=-90+i*4.7,z=-76+r()*9;
    ball(glint,i%3===0?0x9ecce0:0xaecee0,x,seaLevel,z,3+r()*8,1+r()*2.61,5,11);
  }
  still(glint,farMat);
  for(let i=0;i<11;i++){
    const x=-77+i*10.9,z=-53-r()*5,y=4+r()*6.4;
    const n=2+Math.round(r()*3);
    for(let j=0;j<n;j++){
      const s=.82+r()*1.16;
      ball(clouds,0xfffef7,x+j*1.32,y,z,s,.54*s+.87*sin(j/n*PI),s,14);
    }
    ball(clouds,0xfffef7,x+n*.55,y-.32,z,n*.96,.44,1.15);
  }
  still(clouds,farMat);
  const land=group(far),boats=group(far);
  function islet(x,z,w,h,tower=false){
    const y=seaLevel;
    ball(land,0x89e3e3,x,y,z,w*1.16,.107,w*.62,20);
    ball(land,0xffe3a0,x,y,z,w*1.05,h*.419,w*.567,20);
    ball(land,0x52b99a,x,y,z,w,h,w*.54,20);
    for(let i=0;i<w*2;i++){
      const u=r()*1.74-.87;
      const base=y+h*Math.sqrt(1-u*u)*.88;
      const size=.34+r()*.9;
      ball(land,i%2===0?0x43ad88:0x86cf73,x+w*u,base,z+r()-.3,size*.796,size,size*.79,10);
    }
    if(tower){
      const a=y+h;
      cyl(land,milk,x,a+1.7,z,.52,3.56,.86);
      cyl(land,red,x,a+1.88,z,.64,.82,.728);
      cyl(land,0x21596c,x,a+3.46,z,.787,.21);
      cyl(land,0xffdf71,x,a+3.91,z,.439,.78);
      cyl(land,red,x,a+4.52,z,.097,.65,.713);
      rod(land,red,[x,a+4.5,z],[x,a+5.36,z],.061);
      for(let j=0;j<6;j++)cyl(land,0x126682,x+.462*cos(j*1.047),a+3.91,z+.462*sin(j*1.047),.04,.78);
      for(let j=0;j<2;j++)box(land,0x267795,x+.14,a+1+j*1.58,z+.71-.125*j,.27,.38,.099);
      cottage(land,x-1.32,a-.18,z+.15,.94);
    }
  }
  islet(-28,-30,6.2,2.85);islet(-22,-40,5,1.78);islet(-6,-29,4.25,1.79,true);
  islet(7,-28,5,3.15);islet(13,-32,5,2.12);islet(-14,-47,6,2.1);
  still(land,coastMat);
  for(const [x,z,s] of [[-14,-22,.74],[-8,-15,.53],[-23,-26,1.03],[.25,-24,.85],[6,-21,.62],[-3,-33,.86],[-18,-19,.59]]){
    const b=group(boats,x,seaLevel,z);b.scale.setScalar(s);
    ball(b,0xfafbf0,-.4,0,0,1.62,.05,.27);
    box(b,0xb96734,0,.131,0,1.63,.34,.5,.142);
    rod(b,milk,[0,0,0],[0,2.66,0],.04);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([-.09,.56,0,-.09,2.61,0,-.98,.56,0,.09,.56,0,.69,.56,0,.09,2.03,0],3));
    geo.computeVertexNormals();mesh(b,geo,0xfffff1,0,0,0);
  }
  still(boats,farMat);
  return (x,y,t)=>{
    sky.position.copy(camera.position);
    far.position.set(x*.945,y,0);
    boats.position.x=sin(t*.16)*.66;
    boats.position.y=.034*sin(2*t);
    clouds.position.x=sin(t*.05)*3;
  };
}
function cottage(g,x,y,z,s) {
  const b=group(g,x,y,z);b.scale.setScalar(s);
  box(b,0xffefc8,0,.57,0,1.62,1.26,1.15);
  for(let d of [-1,1]){
    const roof=box(b,0xe76234,0,1.37,d*.365,1.96,.183,.915,.035);
    roof.rotation.x=d*.582;
    box(b,0x358eaa,d*.52,.66,.59,.281,.429,.06);
  }
  box(b,0x387581,0,.411,.6,.365,.822,.06);
  box(b,cream,-.578,1.729,-.26,.207,.685,.258);
}
function buildTree(seed){
  const g=new T.Group(),r=rng(seed);
  rod(g,0x8f5330,[0,-.18,0],[0,1.62,0],.215,.137);
  for(let d of [-1,1])rod(g,wood,[0,.68,0],[d*.729,1.764,0],.126,.07);
  for(let i=0;i<11;i++){
    let a=i*2.39,y=1.71+i*.133,rad=i===10?0:.892-i*.038;
    ball(g,[0x35994c,0x46ae44,0x62bd34,0x8ccc33][Math.floor(i/3)],
        rad*cos(a),y,rad*sin(a),.779,.71,.739,10);
  }
  for(let i=0;i<16;i++){
    const a=i*2.39,y=1.65+r()*1.32,rad=1.58-(y-1.65)*.314;
    const px=rad*cos(a),pz=rad*sin(a);
    ball(g,i%2?orange:0xffad05,px,y,pz,.165,.161,.161,10);
    ball(g,0x357c3b,px+.054,y+.153,pz,.135,.045,.074,7).rotation.z=.334;
  }
  return bake(g);
}
function flowerPatch(seed){
  const p=new T.Group(),r=rng(seed);
  for(let i=0;i<14;i++){
    const x=r()*1.54-.77,z=r()*.76-.38;
    const h=.115+r()*.171;
    for(let j=-1;j<2;j++){
      const stem=ball(p,j===0?0x6db53b:0x409934,x+j*.053,h*.34,z,.039,h*.634,.05,5);
      stem.rotation.z=-j*.63;
    }
    if(i%2)continue;
    const c=i%4?0xffed51:0xfffbe5;
    for(let j=0;j<5;j++){
      const a=j*1.257;
      ball(p,c,x+cos(a)*.057,h+sin(a)*.057,z,.054,.05,.037,5);
    }
    ball(p,0xff9e19,x,h,z+.027,.044,.044,.035,6);
  }
  return bake(p);
}
function pennant(p,x,y,z,c,flip=false){
  const pole=group(p,x,y,z);
  cyl(pole,cream,0,1.46,0,.037,2.92);
  ball(pole,honey,0,2.92,0,.088);
  const flag=group(pole,0,2.8,0);
  if(flip)flag.rotation.y=PI;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,-.72,0,1.083,-.36,.12,0,0,0,1.083,-.36,.12,0,-.72,0],3));
  geo.computeVertexNormals();
  mesh(flag,geo,c,0,0,0);
  ball(flag,milk,.324,-.359,.036,.136,.138,.034);
}
function land(scene){
  const r=rng(527),trees=[buildTree(21),buildTree(36)],flowers=[flowerPatch(38),flowerPatch(51)];
  const sections=[];
  for(let i=-12;i<161;i+=6){
    const g=group(scene),pos=[],ix=[],rgb=[];
    sections.push({g,x:i+3});
    const bands=[-7.2,-5.2,-3.13,-3.06,-2.99,-2.97,-2.82,-2.72,-2.58,-2.17,-1.9,-1.2,-1.14,-.87,-.82,0,.81,.87,1.14,1.2,1.5,1.86,2.12,2.58,2.72,2.82,2.97,2.99,3.06,3.13,6,10];
    for(let j=0;j<=24;j++){
      const x=i+j*.25,w=sin(.84*x)*.086+.061*cos(2.43*x);
      for(let k=0;k<bands.length;k++){
        const u=Math.abs(bands[k]),z=bands[k]+w*Math.min(1,u*.4);
        const rim=u>=2.99;
        pos.push(x,ground(x,z)+(rim?.046:0)+(z<-5.5?-1.9:0),z);
        const c=col(rim?(u<3.13?0xb6da49:grass):u>2.8?0xe8b661:
          (u===.87||u===1.14)?0xf5be72:0xffd48a);
        if(z>2&&trough(x)<-.086)c.lerp(col(0xd48b44),-.99*trough(x));
        c.multiplyScalar(.991+.023*sin(x*2+u));
        rgb.push(c.r,c.g,c.b);
        if(j&&k){
          const a=j*bands.length+k,b=a-bands.length;
          ix.push(b-1,b,a,a,a-1,b-1);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    const path=mesh(g,geo,lit,0,0,0);path.castShadow=false;
    const decor=group(g);
    for(let x=i;x<i+6;x+=2){
      const y=elevation(x);
      if(x<90 || (x/2)%3!==1){
        box(decor,0xc67837,x,y+.413,-3.59,.197,.946,.222,.033);
        box(decor,0xfbc976,x,y+.889,-3.59,.209,.06,.231,.023);
        ball(decor,0x894020,x,y+.626,-3.468,.032,.032,.015,8);
        for(const level of [.294,.64])
          rod(decor,0xe99c49,[x,y+level,-3.621],[x+2,elevation(x+2)+level,-3.621],.067,.067,7);
      }
      for(let j=0;j<4;j++){
        const xx=x+r()*2-1;
        ball(decor,j%2?turf:0xa0d33c,xx,elevation(xx),-3.88-r(),.38+r()*.68,.2+r()*.287,.64,8);
      }
    }
    if(i%12===0&&i<133){
      const x=i+4.38;
      if(Math.abs(38-x)>2&&Math.abs(90-x)>2){
        const tree=trees[0].clone();g.add(tree);
        tree.position.set(x,elevation(x),-4.21);tree.scale.setScalar(.93+r()*.44);
      }
    }
    if(i>40&&i<125&&i%12===6)cottage(decor,i+1,elevation(i+1)-.88,-6.2,1.02+r()*.54);
    if(i%12===6){
      const xx=i-.98;
      const tree=trees[1].clone();g.add(tree);tree.position.set(xx,elevation(xx)-.22,5.38);tree.scale.setScalar(.46);
    }
    for(let j=0;j<4;j++){
      const x=i+j*1.56+r()*.44;
      for(let d of [-1,1]){
        const z=d*(3.49+r()*.45),y=ground(x,z);
        const bush=flowers[j%2].clone();
        g.add(bush);bush.position.set(x,y+.04,z);bush.rotation.y=r()*.52;
        bush.scale.setScalar(.63+r()*.57);
        for(let l=0;l<5;l++){
          const xx=x+r()-.5,zz=z+d*(.49+r());
          ball(decor,[0x61ae34,0x95ca31,0xb1d93a][l%3],xx,ground(xx,zz)-.072,zz,.345+r()*.372,.19+r()*.28,.441,7);
        }
      }
    }
    for(let j=0;j<114;j++){
      const x=i+r()*6,z=(r()-.5)*5.89,sz=.017+r()**2*.062;
      const stone=ball(decor,[0xe6a458,0xffebb2,0xf4b461,0xffe6a1][j%4],x,ground(x,z)+.004,z,sz*1.37,.009,sz,6);
      stone.rotation.z=tilt(x);
    }
    for(let j=0;j<19;j++){
      const x=i+r()*6,z=(j%2?1:-1)*(2.616+r()*.52);
      ball(decor,j%2?0xe5a352:0xffdf99,x,ground(x,z)+.021,z,.094,.06,.079,7);
    }
    bake(decor);
  }
  const signs=group(scene);
  for(const [j,x] of SECTIONS.entries()){
    if(j===0)continue;
    const c=[0,0xff9226,0xde4742,0x05a48c][j];
    pennant(signs,x,elevation(x),-2.69,c);
    for(let n=0;n<j;n++)ball(signs,c,x,elevation(x)+1.27+.225*n,-2.69,.106);
  }
  bake(signs);
  return x=>{for(const s of sections)s.g.visible=Math.abs(x-s.x)<15;};
}
function depot(scene){
  const house=group(scene,END+4.03,elevation(END),0);
  for(const d of [-1,1]){
    box(house,wood,1.52*d,1.74,-1.17,.154,3.61,.162,.027);
    rod(house,honey,[1.54*d,2.49,-1.17],[1.54*d,3.31,.17],.064);
    box(house,0xbb5b28,d*1.24,.185,0,.126,.384,1.994,.034);
    box(house,0xf09232,0,.204,d*.988,2.61,.388,.106,.042);
    for(let side of [-1,1])box(house,0xffbf56,1.11*d,.231,1.012*side,.154,.456,.099,.025);
  }
  box(house,0xffbb50,0,.252,0,2.472,.131,1.914,.046);
  box(house,wood,0,3.34,-1.175,3.37,.123,.162);
  for(let i=-4;i<=4;i++){
    const c=i%2===0?0x0bac8f:milk;
    box(house,c,.408*i,3.477,-.487,.412,.126,1.955,.036).rotation.x=.237;
    ball(house,c,.408*i,3.18,.451,.21,.219,.075);
  }
  logo(house,0,3.394,.544,.43);
  bake(house);
  return house;
}
