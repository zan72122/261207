import {T,Clay,group,shadow,air,pi,tau,sin,cos,abs,max,min,random,mix,gold,cream,pearl,rose} from './model.js';
import {pigment} from './creatures.js';

export function sky(scene){
  const mesh=new T.Mesh(new T.SphereGeometry(70,24,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{...air,inside:{value:0}},
    vertexShader:`varying vec3 dir;void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform float drain,inside;
    void main(){vec3 n=normalize(dir);
    vec3 color=mix(vec3(1.,.92,.73),vec3(.34,.806,.995),smoothstep(-.012,.167,n.y));
    color=mix(color,vec3(.21,.57,.97),smoothstep(.158,.38,n.y));
    color=mix(color,vec3(1.,1.,1.),.8*drain);
    gl_FragColor=vec4(mix(color,vec3(.24,.135,.36),inside),1.);}`
  }));
  mesh.layers.set(1);mesh.renderOrder=-10;scene.add(mesh);return mesh;
}

function turret(b,x,y,z,r,h,roof){
  const top=y+h,stone=0xffe7c8;
  b.cyl(stone,x,y+h*.5,z,r*.87,r,h,.02,14);
  b.cyl(cream,x,top-.16*r,z,r*1.07,r*.86,.48*r);
  b.cyl(0xe49669,x,top+.08*r,z,r*1.16,r*1.16,.133*r);
  b.cyl(roof,x,top+1.37*r,z,.037*r,1.27*r,2.64*r,.17,16);
  for(let i=1;i<4;i++)b.ring(mix(roof,cream,.38),x,top+(.05+i*.58)*r,z,(1.27-i*.27)*r,.039*r,.1);
  for(let i=-2;i<=2;i++){
    const a=i*.96;
    for(let j=0;j<2;j++){
      b.egg(0x73508c,x+sin(a)*r*.905,top-r*(1+j*1.41),z+cos(a)*r*.905,.167*r,.446*r,.176*r);
    }
  }
  b.egg(gold,x,top+2.753*r,z,.155*r,.18*r,.155*r,0,0,0,.7);
  b.cyl(gold,x,top+3.25*r,z,r*.034,r*.054,r);
  b.skin(0xf13460,6,2,(u,v)=>[x+r*u*1.51,top+r*(3.71-.766*(1-u)*v-.35*u),z+sin(u*5)*.194*r]);
}
function palace(b,x,z){
  const y=.27;
  b.box(0xffcfaa,x,y+1.04,z,5.55,2.83,3.21);
  b.box(0xd876a1,x,y+2.48,z,5.83,.31,3.51);
  turret(b,x,y,z,.974,4.321,0xe34989);
  for(const k of [-1,1]){
    turret(b,x+k*1.52,y,z-.235,.71,3.966,0x9062c0);
    turret(b,x+k*2.58,y-.26,z+.93,.771,3.174,0xea5090);
    turret(b,x+k*.869,y,z+1.732,.511,2.479,0x94519a);
  }
  b.egg(0x76598d,x,y+.08,z+1.572,.668,1.508,.184);
}
function tree(b,x,z,h,blossom,rnd){
  b.cyl(0x804032,x,h*.239,z,.163,.319,h*.551,0,9);
  for(let j=0;j<3;j++){
    const k=j%2?1:-1;
    b.line(0x97503c,[[x,h*.248,z],[x+k*.44,h*.413,z-.2*j],[x+k*1.23,h*.679,z-.44*j]],.133,0,5,6);
  }
  for(let j=0;j<24;j++){
    const u=rnd()*tau,r=rnd()*h*.392, a=.47+rnd()*.757;
    const col=blossom?[0xf78aa0,0xffacaf,0xff6f95,0xffbba9]:[0x77c545,0x3fb864,0xa8d936,0x58c54e];
    b.egg(col[j%4],x+r*cos(u),h*.83+a*.13-r*.446+rnd()*.64,z+r*sin(u),a*1.32,a,a*1.13,0,0,0,0,9);
  }
}
function cloud(b,x,y,z,r){
  for(let j=-3;j<=3;j++)b.egg(0xfffbeb,x+j*r*.883,y+(1-abs(j)/3)*r*.47,z+sin(j),r*(1.38-abs(j)*.116),r*(1.382-abs(j)*.351),r,0,0,0,2,12);
}
function balloon(b,x,y,z,r,col){
  b.egg(col,x,y,z,r,r*1.162,r,0,0,0,.08,18);
  for(let j=0;j<5;j++){
    const a=j/5*tau;
    b.egg(cream,x+sin(a)*r*.64,y,z+cos(a)*r*.64,r*.439,r*1.11,r*.439,0,0,0,.07,10);
  }
  b.cyl(gold,x,y-r*1.072,z,r*.46,r*.297,r*.511,.3);
  b.cyl(0xbb6933,x,y-r*1.67,z,r*.269,r*.203,r*.357);
  for(const k of [-1,1])b.cyl(0x96644c,x+k*r*.183,y-r*1.38,z,r*.019,r*.019,r*.314);
}

function gardenFloor(b,rnd){
  b.box(0x97cf53,0,-.121,-6,46,.214,48);
  // A winding path with scalloped grassy edges, broken paving and flecks of sun.
  const road=(u,v,e=0)=>{
    const z=5-v*26, w=2.55+.97*cos(z*.844)+.151*sin(z*3.7);
    return [max(0,-z)*.463+(u-.5)*2*(w+e),-.002,z];
  };
  b.skin(0xe5b269,5,91,(u,v)=>road(u,v,.174));
  b.skin(0xface96,6,91,(u,v)=>{let [x,y,z]=road(u,v);return[x,y+.005,z]});
  for(let i=0;i<128;i++){
    const [x,y,z]=road(.022+rnd()*.956,rnd()*.673);
    const r=rnd()**2*.579+.03;
    b.egg(i%3?0xffdfac:0xf7bf79,x,.005,z,r,.004,r*.776,0,rnd(),0,0,7);
  }
  for(let k of [-1,1]){
    for(let j=0;j<48;j++){
      const z=3.4-rnd()*9.1,x=k*(3.83+rnd()*3.21);
      b.egg(j%2?0xbddc48:0x78c049,x,.003,z,.238+rnd()*.591,.012,.431,0,0,0,0,7);
    }
  }
}
function tuft(b,x,y,z,w,col,rnd){
  for(let k=-1;k<=1;k++){
    const xx=x+w*.48*k,l=w*(rnd()*.72+.68);
    b.skin(col,1,2,(u,v)=>[xx+w*((u-.5)*.58*(1-v*.999)+v*v*k*.5),y+l*v,z+v*.07-.044*v*v*k]);
  }
}
function fleurette(b,x,y,z,w,col){
  for(let j=0;j<5;j++){
    const a=tau*j/5;
    b.egg(col,x+w*sin(a)*.63,y+w*cos(a)*.55,z-w*cos(a)*.36,w*.401,w*.517,w*.344,-.34,0,-a,.04,6);
  }
  b.egg(gold,x,y,z+w*.21,w*.387,w*.377,w*.278,0,0,0,.06,6);
}
function fence(b,z,zoo){
  for(let i=-8;i<=8;i++){
    const x=i*1.461, h=zoo?1.4:.761;
    b.cyl(cream,x,h*.48,z,.106,.139,h,.015,8);
    b.cyl(0xe59843,x,h,z,.135,.135,.078,.3,8);
    b.egg(gold,x,h+.124,z,.124,.151,.124,0,0,0,.53);
    if(zoo){
      for(let j=1;j<=4;j++)b.cyl(0x40858b,x+j*.292,h*.44,z,.044,.045,h*.88,0,6);
      const color=[0xff6371,0xff9c48,0x69d9c6][(i+12)%3];
      b.skin(color,2,2,(u,v)=>[x+(u-.5)*.66*(1-.97*v),h+.04-.642*v,z+.108+.116*v*v]);
    }
  }
  for(const h of [.26,zoo?1.26:.59])b.box(zoo?0x185369:0xffebca,0,h,z-.05,24.82,.144,.092);
}
function zooGate(b){
  for(const k of [-1,1]){
    const x=k*3.286;
    turret(b,x,.12,-7.45,.747,2.88,0x268d94);
    b.box(0xffb74b,x,1.415,-6.72,.747,1.939,.151);
    for(let i=0;i<3;i++)b.box(cream,x-.303+i*.303,1.411,-6.606,.124,1.941,.136);
  }
  const arc=(y,c,r)=>b.line(c,Array.from({length:25},(_,j)=>[3.295*cos(j*pi/24),y+1.404*sin(pi*j/24),-7.485]),r,.185,32);
  arc(2.514,0x126577,.307);arc(2.776,gold,.082);arc(2.235,gold,.076);
  b.cyl(gold,0,4.069,-7.15,.772,.772,.154,.51,32,0,pi/2);
  b.cyl(0xe94058,0,4.069,-7.041,.669,.669,.121,.1,32,0,pi/2);
  b.egg(cream,0,3.914,-6.921,.309,.219,.093);
  for(let i=-1;i<=1;i++)b.egg(cream,i*.272,4.311-.103*abs(i),-6.933,.109,.155,.071,0,0,-i*.296);
}
export function garden(scene,index){
  const g=group(scene), rnd=random(index+198), zoo=index>=3, b=new Clay(.82), far=new Clay(.79);
  gardenFloor(b,rnd);
  for(let i=0;i<13;i++){
    const x=i*6-36;
    far.egg(i%2?0x8c9edf:0x7f98cc,x,-2,-32+rnd()*5,7.792,4.6+rnd()*3.7,5.824,0,0,0,0,12);
    far.egg(i%2?0x3dad87:0x7ccf41,x+3,-1.7,-17-rnd()*5,6.122,3.274+rnd()*1.873,4,0,0,0,0,12);
  }
  for(let j=-3;j<4;j++)cloud(far,j*8.768,5.674+rnd()*2.936,-22+rnd()*8,.773+rnd()*.604);
  if(!zoo){
    far.egg(0x78b737,5.35,-1.95,-18.7,6.489,3.032,4.5,0,0,0,0,18);
    palace(far,5.617,-19.751);
    balloon(far,-4.31,5.073,-9.275,.66,0xfa5a77);
    balloon(far,-3.186,4.624,-14.614,.427,0x9a60cb);
  }else{
    zooGate(far);
    balloon(far,4.78,5.19,-9,.72,0xe6597f);
  }
  for(let i=0;i<43;i++){
    const x=rnd()*31.52-15.76,h=1.262+rnd()*2.643;
    far.egg(i%2?0x249471:0x6bad59,x,.37,-9-rnd()*5,.431+rnd()*.793,h,.841,0,0,0,0,10);
  }
  for(const k of [-1,1]){
    tree(b,k*(6.422+rnd()*.254),-1.995,4.63,!zoo||k<0,rnd);
    tree(b,k*8.977,-8.04,5.02,zoo,rnd);
    for(let j=0;j<34;j++){
      const x=(4.66+rnd()*2.899)*k,z=-5.074+rnd()*8.37,r=.335+rnd()*.603;
      b.egg([0x238857,0x55b84f,0x93cd3d][j%3],x,.104,z,r,r*.757,r,0,0,0,0,9);
    }
    shadow(g,5*k,-1,2.63,2.456,.28);
    for(let j=0;j<58;j++){
      const x=(3.741+rnd()*2.5)*k,z=-1.2+rnd()*5;
      tuft(b,x,0,z,.173+rnd()*.43,[0x218f59,0x5abb31,0x91d647][j%3],rnd);
    }
  }
  fence(b,-4.91,zoo);
  for(let i=0;i<72;i++){
    const x=rnd()*24-12,r=rnd()*.562+.51;
    b.egg([0x54bd45,0x379462,0x9bd645][i%3],x,-.084,-6.94+rnd(),r,r,r,0,0,0,0,9);
  }
  for(let i=0;i<146;i++){
    const v=rnd()*.301+.049;
    const [side,z]=[i%2?1:-1,5-v*26];
    const w=2.92+.97*cos(z*.844);
    const x=max(0,-z)*.46+side*(w+rnd()*1.329);
    tuft(b,x,0,z,.082+rnd()*.214,i%3?0x55ae3c:0xd0e84f,rnd);
    if(i%3===0)fleurette(b,x,.156,z,.071+rnd()*.065,[pearl,0xffce3d,0xff708f,cream][i%4]);
  }
  for(let i=0;i<22;i++){
    const x=(i%2?1:-1)*(2.05+rnd()*2.161),z=4.238+rnd()*.677;
    tuft(b,x,0,z,.265+rnd()*.378,i%3?0x43a238:0x7ddf49,rnd);
    if(i%2===0||i%3===0)fleurette(b,x,.212,z,.167+rnd()*.092,[cream,0xff7593,0xffb151][i%3]);
  }
  b.mesh(g,1);far.mesh(g,1).layers.set(1);
  return g;
}

const brass=0xc28243, ivory=0xffe8c2, plum=0x52315e, night=0x332457;
export const panes=[-5.18,-2.548,2.548,5.18];
function arch(b,x,z,y,r,c,size){
  const p=Array.from({length:31},(_,i)=>[x-r*cos(i*pi/30),y+r*sin(i*pi/30),z]);
  b.line(c,p,size,.26,32);
  for(const k of [-1,1])b.cyl(c,x+k*r,(y+.528)/2,z,size,size,y-.528,.26,10);
}

// Lead is part of the frame. Every coloured cell belongs to the removable pane.
export function windowSource(parent,name,x,ball=false){
  const g=group(parent,x,0,-3.98),dye=pigment(name);
  const b=new Clay(),frame=new Clay();
  const {color:c,accent:a}=dye;
  const lead=ball?0xa08088:0x533564, edge=mix(c,night,.6), tint=mix(c,cream,.54);
  const points=(n,r,y,phase=0)=>Array.from({length:n+1},(_,j)=>[r*sin(tau*j/n+phase),y+r*cos(tau*j/n+phase),.04]);
  b.box(edge,0,2.267,0,2.154,3.383,.081);
  b.cyl(edge,0,3.956,0,1.077,1.077,.081,0,40,0,pi/2);
  function tile(points,color,z=.06){
    const ps=points.map(([x,y])=>[x,y,z]);
    b.skin(color,1,1,(u,v)=>ps[v?3-u:u],2);
    for(let i=0;i<4;i++){
      const [x,y]=ps[i],[X,Y]=ps[(i+1)%4];
      const len=Math.hypot(X-x,Y-y);
      frame.box(lead,(x+X)*.5,(y+Y)*.5,z+.016,.035,len+.02,.022,0,0,-Math.atan2(X-x,Y-y));
    }
  }
  for(const k of [-1,1]){
    for(let j=0;j<4;j++){
      const y=.665+j*.72;
      tile([[0,y],[k*.534,y+.361],[k*1.037,y],[k*.527,y-.346]],j%2?tint:c);
      if(k===1)tile([[0,y],[k*.534,y+.361],[0,y+.72],[-k*.534,y+.361]],j%2?c:edge);
    }
    if(k===1)tile([[0,1.911],[.294*k,2.534],[0,3.073],[-.294*k,2.534]],a,.103);
    for(let j=0;j<5;j++){
      frame.gem(gold,k*.893,1.046+j*.682,.129,.073,.146,.067);
    }
  }
  const y=3.932;
  b.cyl(edge,0,y,.127,1.028,1.028,.03,.06,40,0,pi/2);
  frame.ring(gold,0,y,.152,.981,.042,.36,0);
  const p=points(12,.932,y), q=points(12,.566,y,pi/12);
  for(let j=0;j<12;j++)tile([[0,y],q[(j+11)%12],p[j],q[j]],j%2?a:c,.165);
  b.egg(tint,0,y,.204,.363,.363,.028,0,0,0,2,22);
  frame.ring(lead,0,y,.236,.366,.028,.1,0);
  b.gem(c,0,y,.243,.22,.276,.083,2);
  arch(frame,0,.069,3.965,1.11,brass,.086);
  arch(frame,0,.136,3.965,1.052,gold,.032);
  frame.box(cream,0,.548,.054,2.39,.224,.437);
  frame.box(brass,0,.683,.1,2.284,.077,.296);
  const pane=b.mesh(g);frame.mesh(g,.87);
  if(ball)pane.material.uniforms.bleach.value=1;
  return {g,root:g,parts:[pane],height:5.14,dye,stolen:ball,white:ball?1:0};
}

function column(b,x,z,h){
  b.cyl(ivory,x,h*.5,z,.207,.264,h,.08);
  for(const y of [.15,.435,h-.476,h-.147]){
    b.cyl(brass,x,y,z,.299,.291,.212,.42);
    b.ring(gold,x,y+.124,z,.297,.036,.65);
  }
  for(let i=0;i<10;i++)b.cyl(cream,x+sin(i*tau/10)*.218,h*.5,z+cos(i*tau/10)*.218,.032,.044,h-1.24);
}

function chandelier(b,x,y,z,r){
  b.cyl(gold,x,y+r*1.64,z,.021,.023,r*3.05,.5,8);
  b.egg(brass,x,y+r*.216,z,r*.151,r*.491,r*.151,0,0,0,.4);
  b.ring(gold,x,y,z,r,.071,.62);
  b.ring(brass,x,y+r*.125,z,r,.053,.42);
  b.gem(cream,x,y-r*.587,z,r*.166,r*.417,r*.163,2);
  for(let i=0;i<12;i++){
    const a=i*tau/12,dx=sin(a)*r,dz=cos(a)*r;
    b.line(gold,[[x,y+.659*r,z],[x+.456*dx,y+.201*r,z+.456*dz],[x+dx,y+.12*r,z+dz]],.024,.42,6,4);
    b.cyl(cream,x+dx,y+.302*r,z+dz,.033,.051,r*.45);
    b.egg(0xffdb70,x+dx,y+.573*r,z+dz,.064,.136,.063,0,0,0,2);
    b.gem(pearl,x+dx,y-.185*r,z+dz,.059,.152,.063,.74);
  }
}

export function palaceHall(scene,ball){
  const g=group(scene),b=new Clay(.74),floor=new Clay(.77);
  b.box(plum,0,3.1,-4.488,30,11,.59);
  b.box(0x96546e,0,.352,-4.068,30,.706,.217);
  for(const y of [.12,.472,5.48,5.737])b.box(brass,0,y,-4.051,30,.102,.289);
  for(let j=-4;j<=4;j++)column(b,j*2.635+(j>=0?1.296:-1.296),-3.671,6.35);
  b.box(night,0,2.021,-4.012,2.246,4,.18);
  b.cyl(night,0,4.014,-4.011,1.115,1.115,.19,.15,32,0,pi/2);
  arch(b,0,-3.893,4.014,1.113,gold,.058);
  for(let j=-2;j<=2;j++)b.box(brass, j*.421,2.256,-3.891,.024,3.346,.065);
  for(const k of [-1,1]){
    b.egg(brass,k*.16,2.316,-3.781,.114);
    b.box(plum,k*7.782,3.1,0,.316,12,19);
    for(let j=0;j<4;j++)column(b,k*7.316,j*2.931-3,7);
    for(let j=0;j<7;j++)b.egg(0xae2759,k*(7.24+j*.196),3.151,-3.376,.246,3.671,.216,0,0,-k*.08,.16,12);
  }
  floor.box(0xe8b997,0,-.141,1,27,.26,24);
  for(let i=-10;i<=10;i++)for(let j=-4;j<=9;j++)if((i+j)%2===0)floor.box(0xffe6ca,i*1.349,-.012,j*1.349,1.347,.021,1.35);
  floor.cyl(ball?0x7f3864:0x93365e,0,0,0,4.599,4.599,.014,.04,96);
  for(const r of [2.056,2.274,4.116,4.47])floor.ring(gold,0,.004,0,r,.027,.44,pi/2,0,0,96);
  for(let j=0;j<32;j++){
    const a=j*tau/32;
    floor.egg(j%2?0xee995f:0xffc35b,3.181*sin(a),.009,3.181*cos(a),.235,.009,j%2?.576:.862,0,a,0,.23,10);
    floor.gem(cream,4.3*sin(a),.012,4.3*cos(a),.092,.009,.092);
  }
  for(const k of [-1,1])chandelier(b,k*4.335,4.963,ball?.548:-1.921,.731);
  if(ball){
    for(let j=-3;j<=3;j++)b.egg(0xb1285c,j*2.791,5.913,-2.973,1.872,.961,.334,0,0,0,.12,20);
    chandelier(b,0,5.499,-1.721,1.37);
  }
  b.mesh(g,ball?.49:.84);floor.mesh(g,ball?.68:.91);
  return g;
}
