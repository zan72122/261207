import {Clay,group,dispose,groundShade,pi,tau,sin,cos,mix,cream,pearl,ink,gold} from './model.js';

const dyes={
  fox:[0xff6824,0xffedb8,'petal'],rabbit:[0x699bf8,0xffcbee,'dot'],fawn:[0xe88057,0xfff9da,'dot'],
  kitty:[0xffbe37,0xce4b28,'stripe'],bunny:[0xfc77ad,0xfff5c2,'dot'],cub:[0xb16de9,0xffcae3,'petal'],
  panda:[0x288f99,0x104459,'dot'],tiger:[0xff8c12,0x64243b,'stripe'],deer:[0x3fcab8,0xe7ff9d,'dot'],
  hare:[0xab6aec,0xffbacc,'dot'],bear:[0xf7657e,0xffd361,'petal'],snowcat:[0x6294e5,0x3d387d,'stripe'],
  giraffe:[0xffcf3e,0xba551a,'dot'],elle:[0x7793ff,0xd9b2ff,'petal'],redfox:[0xf83b53,0xffdd6f,'petal'],
  daisy:[0xff437c,0xffdb37],iris:[0x9250ed,0xffdf94],poppy:[0xff4436,0xffa030],sun:[0xffb511,0x9e4123],
  bell:[0x269ff6,0xfff6c0],peony:[0xf53266,0xffb693],lily:[0xff7d22,0xffdf40],mint:[0x08cfc1,0xfff68b],
  lilac:[0xdf61fb,0xffc0ca],aster:[0x414bec,0xffb143],rose:[0xff3762,0xffd0bb],cosmos:[0xff8ab3,0xffec4e],
  blue:[0x336cee,0x8df4ff,'gem'],pink:[0xe42d79,0xffb76e,'gem'],violet:[0x9e48e8,0xffa5dd,'gem'],aqua:[0x00bba8,0xfff092,'gem']
};
export const stops=[
  ['fox','rabbit','iris','sun','daisy','bell'],
  ['fawn','kitty','mint','peony','lily','lilac'],
  ['bunny','cub','poppy','aster','cosmos','rose'],
  ['tiger','elle','giraffe','panda','bell','bunny'],
  ['snowcat','deer','redfox','hare','kitty','peony'],
  ['giraffe','panda','cub','elle','sun','tiger'],
  ['blue','pink','violet','aqua']
];
export function pigment(name){
  const [color,accent,pattern]=dyes[name];
  return {name,color,accent,pattern:pattern||'petal',kind:pattern==='gem'?'window':pattern?'animal':'flower'};
}
const is=(name,...types)=>types.includes(name);
function animal(g,{name:t,color:c,accent:a,pattern},follower=false){
  const rabbit=is(t,'rabbit','bunny','hare'), fox=is(t,'fox','redfox'), bear=is(t,'bear','cub','panda'),
    deer=is(t,'fawn','deer'),cat=pattern==='stripe', panda=t==='panda', tall=t==='giraffe', elle=t==='elle';
  const detail=follower?.61:1;
  const b=new Clay(detail), h=new Clay(detail), root=group(g), face=group(root,0,tall?1.317:.864,.083);
  const pale=mix(c,cream,.59), shade=mix(c,0x8a0c47,.25);
  for(const k of [-1,1]){
    b.egg(shade,k*.317,.267,-.136,.198,.226,.262);
    b.egg(c,k*.236,.213,.184,.142,.201,.141);
    b.egg(cream,k*.226,.12,.234,.168,.136,.208,0,0,0,0,12);
  }
  if(tall)b.cyl(c,0,.784,0,.207,.28,.856);
  b.egg(c,0,.455,-.081,.442,.425,.435,0,0,0,.02,16);
  b.egg(panda?pearl:cream,0,.452,.128,.297,.337,.253,0,0,0,0,14);
  // Plume, striped tail or bobtail.
  if(fox){
    b.egg(c,-.555,.445,-.242,.283,.496,.231,0,0,.88,.04,16);
    b.egg(a,-.824,.701,-.219,.19,.281,.186,0,0,.55,.04,14);
    b.cyl(a,-.91,.896,-.219,.009,.139,.348,0,12,.24);
  }else if(cat){
    b.line(c,[[.25,.27,-.36],[.601,.302,-.349],[.74,.709,-.308],[.612,.821,-.287]],.103);
    for(let j=0;j<3;j++)b.egg(a,.717-.019*(j-1)**2,.48+j*.127,-.306,.118,.054,.113);
    b.egg(a,.622,.81,-.287,.113);
  }else if(!elle)b.egg(cream,-.443,.382,-.22,.176);
  if(tall)for(let j=0;j<4;j++)b.egg(a,(j%2?1:-1)*.133,.526+j*.123,.19,.125,.096,.064);
  const base=panda?pearl:c;
  h.egg(base,0,.03,0,.56,.501,.481,0,0,0,.018,20);
  for(const k of [-1,1]){
    if(fox||cat&&!is(t,'tiger')){
      const tip=(x,y,z,r,col)=>{
        h.skin(col,16,8,(u,v)=>{
          const w=r*(1-v*v*.55-v*.45);
          return [k*(x+v*.116)+sin(u*tau)*w,y+v*2.09*r,z+cos(u*tau)*w*.817];
        });
      };
      tip(.337,.263,0,.238,c);
      tip(.347,.341,.108,.138,fox?0x98314a:0xff8c83);
    }else if(rabbit){
      h.egg(c,k*.252,.644,-.056,.178,.509,.161,-.085,0,-k*.207,.04,16);
      h.egg(a,k*.262,.67,.006,.108,.386,.114,-.08,0,-k*.207,.03,14);
    }else if(tall||deer){
      h.egg(c,k*.505,.366,-.063,.16,.298,.117,0,0,-k*1.021,.05,12);
      h.egg(pale,k*.527,.372,.014,.092,.198,.082,0,0,-k*1.021,.02);
      h.line(tall?c:shade,[[k*.184,.293,0],[k*.253,.556,0],[k*.214,.683,0]],.054);
      if(deer)h.line(shade,[[k*.248,.512,0],[k*.369,.573,0],[k*.392,.655,0]],.045);
      h.egg(tall?a:shade,k*.215,.682,0,tall?.092:.055);
    }else{
      const x=elle?.488:.39,y=elle?.059:.361,w=elle?.385:.201;
      h.egg(panda?a:c,k*x,y,-.093,w,w*1.083,w*.6,0,0,0,.02,16);
      h.egg(elle?a:panda?c:0xff9987,k*x,y,-.017,w*.72,w*.746,w*.51);
    }
    if(fox||cat){
      h.egg(cream,k*.238,-.134,.173,.347,.204,.238,0,0,k*.22,0,16);
      if(fox)h.egg(c,k*.432,-.041,.112,.183,.116,.194,0,0,k*.19);
    }
    if(panda)h.egg(a,k*.25,.028,.373,.166,.191,.09,0,k*.43,k*.59,0,14);
    if(cat){
      for(let j=0;j<2;j++)h.egg(a,k*.472,.026+j*.123,.222,.118,.035,.073,0,k*.66,k*.15,.02);
      h.egg(a,k*.117,.387,.279,.042,.125,.041,-.86,0,-k*.23);
    }
    if(pattern==='dot'&&!panda)for(let j=0;j<3;j++){
      const x=k*(.099+j*.086), y=.355-.054*j-(j%2)*.072;
      h.egg(a,x,y,.479*Math.sqrt(1-(x/.56)**2-((y-.03)/.5)**2),.057-j*.005,.052-j*.005,.033,0,k*.39);
    }
    h.egg(ink,k*.234,.005,.437,.061,.086,.039,0,k*.36,0,-1,14);
    h.egg(pearl,k*.234-.01,.037,.471,.023,.026,.019,0,0,0,-2,8);
    h.egg(0xff8882,k*.331,-.105,.373,.083,.043,.038,0,k*.55);
    if(follower){
      h.line(ink,[[k*.167,.162,.43],[k*.227,.125,.424],[k*.303,.119,.392]],.015,-1,3,4);
    }
    if(!elle){
      h.egg(cream,k*.08,-.124,.416,.137,.117,.102,0,0,0,0,14);
      if(follower)h.line(ink,[[0,-.153,.531],[k*.047,-.165,.526],[k*.086,-.199,.51]],.012,-1,4,5);
      else h.line(ink,[[0,-.133,.524],[k*.046,-.168,.522],[k*.091,-.151,.517]],.009,-1,5,5);
    }
  }
  if(cat)h.egg(a,0,.371,.327,.05,.136,.044,-.806);
  if(elle){
    h.line(c,[[0,-.051,.435],[0,-.245,.506],[.058,-.382,.557],[.173,-.308,.59]],.087,0,9,10);
    h.egg(pale,.169,-.304,.59,.096,.066,.095);
  }else h.egg(rabbit?0xc23c61:ink,0,-.094,.508,.063,.045,.042,0,0,0,-1,12);
  const head=h.mesh(face), body=b.mesh(root);
  if(!follower)groundShade(g,.611,.538);
  return {root,face,parts:[head,body],height:tall?2.114:rabbit?2.02:1.606};
}

function flower(g,{name,color:c,accent:a}){
  const root=group(g),face=group(root,0,.931,0), b=new Clay(), h=new Clay();
  b.line(0x4f9d36,[[0,0,0],[-.053,.337,0],[0,.91,0]],.047);
  for(let j=0;j<4;j++){
    const k=j%2?-1:1;
    b.egg(j<2?0x68c33a:0x399951,k*.227,.217+j*.047,j<2?.052:-.131,.13,.349,.077,.29,0,-k*(j<2?1.03:.67),.02,10);
  }
  const many=is(name,'sun','rose','peony','aster','lilac'), num=many?12:is(name,'iris','bell','poppy')?5:8;
  for(let j=0;j<num;j++){
    const angle=j*tau/num, r=.328, x=sin(angle),y=cos(angle);
    h.egg(j%2?c:mix(c,cream,.12),x*r,y*r,.023+j%2*.029,num===5?.252:many?.118:.166,.291,.126,.314,0,-angle,.098,12);
    if(many)h.egg(mix(c,a,.273),sin(angle+.29)*.238,cos(angle+.29)*.238,.125,.094,.197,.082,.45,0,-angle-.29,.1);
    else h.egg(mix(c,a,.368),x*.253,y*.253,.144,.039,.144,.034,.287,0,-angle,.08,7);
  }
  h.egg(a,0,0,.144,.236,.223,.126,0,0,0,.17,16);
  for(let j=0;j<9;j++)h.egg(mix(a,cream,.57),sin(j*tau/9)*.154,cos(j*tau/9)*.154,.232,.034,.034,.036,0,0,0,.19,7);
  groundShade(g,.552,.451);
  return {root,face,parts:[b.mesh(root),h.mesh(face)],height:1.55};
}

export function createSource(scene,name,x,z,scale){
  const g=group(scene,x,0,z), dye=pigment(name);
  g.scale.setScalar(scale);
  g.rotation.y=-Math.sign(x)*.29;
  return {g,dye,...(dye.kind==='animal'?animal(g,dye):flower(g,dye)),white:0,stolen:false};
}

// Preserve the same animal, transform and ground contacts. Simplify the smaller
// silhouette in the procession and change the expression as the dye leaves.
export function loseColor(s){
  dispose(s.root);
  Object.assign(s,animal(s.g,s.dye,true));
  for(const m of s.parts)m.material.uniforms.bleach.value=1;
}
