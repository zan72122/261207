import {Clay,group,groundShade,dispose,pi,tau,sin,cos,abs,pow,mix,gold,cream,pearl,ink,rose} from './model.js';
const hair=0x8c3b2c, dark=0x572337, light=0xb95129, skin=0xffc59d, rouge=0xf06e6c;
const mid=0xd6791a, silk=0xfff9f3;

function rosette(b,x,y,z,r,c){
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    b.egg(c,x+.62*r*sin(a),y+.62*r*cos(a),z,.41*r,.57*r,.38*r,0,0,-a,.15,7);
  }
  b.egg(gold,x,y,z+.27*r,r*.38,r*.38,r*.25,0,0,0,.6,8);
}
function bow(b,x,y,z,c,r){
  for(const k of [-1,1]){
    b.egg(c,x+k*.56*r,y+.05*r,z,.65*r,.48*r,.32*r,0,-k*.25,k*.32,.18,12);
    b.egg(mix(c,ink,.25),x+k*.64*r,y+.12*r,z+.28*r,.44*r,.17*r,.085*r,0,0,k*.34,.15);
    b.egg(c,x+k*.42*r,y-.51*r,z,.255*r,.72*r,.12*r,0,0,k*.55,.1);
  }
  b.egg(gold,x,y,z+.205*r,r*.39,r*.43,r*.28,0,0,0,.7);
  b.gem(rose,x,y,z+.48*r,r*.27,r*.35,r*.16);
}

function head(g){
  const b=new Clay(), eyes=new Clay(), h=group(g,0,2.375,0);
  b.egg((x,y,z)=>mix(skin,rouge,z<.4?0:.73*Math.exp(-60*((abs(x)-.62)**2+(y+.32)**2))),
    0,0,0,.698,.653,.64,0,0,0,0,44);
  b.egg(hair,0,.18,-.115,.78,.755,.69,0,0,0,.12,28);
  b.egg(dark,0,-.18,-.24,.73,.64,.55,0,0,0,.05,22);
  for(const k of [-1,1]){
    b.egg(skin,k*.664,-.12,.09,.116,.14,.091);
    b.egg(gold,k*.715,-.225,.147,.061,.061,.063,0,0,0,.85);
    b.gem(pearl,k*.716,-.341,.15,.069,.1,.069);
    // Silhouette curls and the ridges of the chignon.
    b.egg(hair,k*.485,.625,-.27,.38,.41,.37,0,0,0,.18,18);
    for(let j=0;j<4;j++){
      const a=tau*j/4;
      b.egg(j%2?hair:light,k*(.57+.09*cos(a)),.22+.12*sin(a),-.26,.22,.43,.33,0,.2,k*.15,.1,16);
    }
    b.line(hair,[[.59*k,.46,.31],[.67*k,.28,.28],[.65*k,.05,.25],[.63*k,-.15,.25],[.675*k,-.23,.25]],.065,.2,16,10);
    const X=.275*k;
    b.line(dark,[[X-.11*k,.135,.621],[X-.01*k,.171,.606],[X+.092*k,.14,.555]],.018,.04);
    // Elliptical irises, eyeliner, twin catchlights.
    eyes.egg(ink,X,-.076,.59,.106,.151,.058,0,k*.36,-k*.02,0,20);
    eyes.egg(0x9e4921,X,-.119,.618,.081,.096,.04,0,k*.36,0,.09,16);
    eyes.egg(0x2a152b,X,-.07,.636,.069,.102,.036,0,k*.36,0,0,16);
    eyes.line(ink,[[X-.102*k,-.051,.651],[X-.056*k,.042,.635],[X+.036*k,.063,.599],[X+.108*k,-.003,.574],[X+.153*k,.019,.541]],.017);
    eyes.egg(pearl,X-.023,.001,.673,.034,.039,.02,0,0,0,-2);
    eyes.egg(pearl,X+.02,-.134,.663,.017,.017,.013,0,0,0,-2);
    for(let i=0;i<3;i++)b.egg(0xffdfc1,k*(.386+.042*i),-.22-.018*(i%2),.495-.034*i,.012);
  }
  b.egg(0xffb189,0,-.186,.611,.048,.038,.034);
  b.line(0x933742,[[-.081,-.291,.567],[0,-.324,.558],[.081,-.291,.567]],.013);
  b.egg(0xff9582,0,-.344,.54,.05,.019,.011);
  // Side swept fringe.
  b.egg(hair,-.234,.473,.363,.554,.314,.318,.09,-.22,.48,.15,30);
  b.egg(light,-.241,.492,.387,.534,.271,.304,.07,-.24,.48,.17,24);
  b.egg(hair,.427,.433,.325,.416,.283,.28,.1,.26,-.66,.13,24);
  for(let i=0;i<3;i++){
    b.line([hair,0xd56a32,0xe38943][i],[[-.65,.17+i*.057,.431],[-.43,.257+i*.068,.615],[-.15,.33+i*.073,.708],[.1,.573+i*.05,.627]],.014-i*.002,.27,12);
    b.line(i?light:0xd76e38,[[.16,.603+i*.04,.629],[.35,.418+i*.065,.615],[.55,.267+i*.06,.515],[.69,.16+i*.05,.351]],.012,.27,12);
  }
  for(let k=-1;k<=1;k+=2){
    rosette(b,k*.681,.246,.369,.118,pearl);
    rosette(b,k*.599,.366,.481,.076,rose);
  }
  b.egg(hair,0,.921,-.193,.475,.437,.446,0,0,0,.18,24);
  for(let i=-2;i<=2;i++)b.egg(i%2?light:hair,i*.135,.94,-.183,.193,.422-abs(i)*.04,.429,0,.1,-.14,.17,14);
  b.ring(gold,0,.856,-.159,.45,.047,.86);
  // Pierced, scalloped coronet.
  const rim=(u,v)=>{
    const a=u*tau, r=.37+.085*v;
    return [sin(a)*r,.777+v*(.166+.208*pow(.5+.5*cos(a*8),2)),.288+r*.83*cos(a)];
  };
  b.skin(gold,96,5,rim,.55);
  b.line(cream,Array.from({length:97},(_,i)=>rim(i/96,1)),.017,.52,96);
  for(let i=0;i<8;i++){
    b.egg(gold,...rim(i/8,1),.047,.047,.047,0,0,0,.9);
    const [x,y,z]=rim(i/8,.34);
    b.egg(i%2?cream:rose,x,y,z+.015,.052,.077,.052,0,0,0,.75);
  }
  b.mesh(h);
  return {h,eyes:eyes.mesh(h)};
}

export function princess(scene){
  const root=group(scene),body=group(root),torso=group(body), arms=[],skirt=group(body),regalia=group(body);
  groundShade(root,1.24,1.11);
  const b=new Clay();
  b.cyl(skin,0,1.8,0,.14,.139,.37);
  b.egg(silk,0,1.545,0,.364,.341,.279,0,0,0,.14,20);
  b.cyl(silk,0,1.481,0,.31,.29,.354,.08);
  b.ring(gold,0,1.352,0,.321,.044,.39);
  for(const k of [-1,1]){
    b.egg(hair,.42*k,1.708,-.208,.275,.671,.32,.17,.1,.25*k,.15,16);
    b.egg(hair,.51*k,1.383,-.176,.301,.301,.32,0,.5,.4,.15,16);
    b.egg(silk,k*.361,1.677,0,.198,.198,.206,0,0,0,.17,16);
    for(let i=-2;i<=2;i++){
      const a=i*.48;
      b.egg(0xffedd6,k*.365+sin(a)*.169,1.669,.163*cos(a),.049,.176,.052,0,0,.05,.15);
    }
    const arm=new Clay();
    arm.cyl(gold,0,-.131,0,.142,.144,.059,.42);
    arm.egg(skin,0,-.221,0,.114,.191,.12);
    arm.egg(silk,.044*k,-.399,.073,.115,.198,.106,.03,.07,.28*k,.2,14);
    arm.egg(gold,.025*k,-.317,.037,.122,.032,.121,0,0,.31*k,.72);
    arm.egg(silk,.135*k,-.55,.119,.126,.141,.11,0,0,.61*k,.18,14);
    arm.egg(silk,.066*k,-.498,.194,.06,.08,.054,0,0,-k*.36);
    arms.push(arm.mesh(torso,0,.391*k,1.656,0));
  }
  for(let i=-5;i<=5;i++){
    const a=i*.256;
    b.egg(pearl,.29*sin(a),1.761-.092*cos(a),.048+.237*cos(a),.041,.041,.041,0,0,0,.43);
  }
  bow(b,0,1.361,.32,0xf96d75,.242);
  b.mesh(torso);
  const face=head(torso);
  const dress={root,body,torso,arms,skirt,regalia,...face};
  tailor(dress,[]);
  return dress;
}

function panel(b,i,dye,count){
  const r0=[.29,.62,.87,1.01][i],r1=[.748,.989,1.134,1.22][i]+count*.0024;
  const h=1.353-i*.284, length=[.436,.408,.397,.386][i];
  const c=dye?.color||[0xfffcf9,0xfff1df,0xfffbf5,0xfff1e4][i], pale=mix(c,pearl,.65);
  const point=(u,v,extra=0)=>{
    const a=u*tau, f=cos(a*10+(i%2)*pi);
    const r=r0+(r1-r0)*(v+.29*sin(pi*v))+.043*v*sin(a*20)+.022*v*f+extra;
    return [r*sin(a),h-v*length-v*.054*f+v*.016*sin(a*20),r*cos(a)];
  };
  b.skin(c,120,8,point,.09,true);
  const trim=(t,w,col,e=.009,s=.15)=>b.skin(col,120,2,(u,v)=>point(u,t+w*v,e),s,true);
  trim(.856,.105,pale);
  trim(.95,.05,gold,.018,.48);
  // Inner facing and scalloped lace.
  b.skin(pale,120,3,(u,v)=>{const p=point(u,1,.009*sin(pi*v)-.076*v);p[1]-=.049*sin(pi*v);return p},.08,true);
  for(let j=0;j<20;j++){
    const u=j/20;
    const p=point(u,.89,.022);
    b.egg(cream,...p,.028,.029,.028,0,0,0,.3,6);
    if(j%2===i%2){
      const a=u*tau, t=point(u,.67,.014);
      const tone=dye?.accent||gold;
      if(!dye||dye.pattern==='gem'){
        b.gem(tone,...t,.052,.077,.052,.56);
      }else if(dye.pattern==='stripe'){
        for(const k of [-1,0,1]){
          b.skin(tone,3,4,(s,v)=>point(u+.009*k+.005*(s-.5)*(1-v*.99)+.007*v,.835-.34*v,.018),.1);
        }
      }else if(dye.pattern==='dot'){
        b.egg(tone,...t,.05,.05,.05,0,0,0,.1,8);
        b.egg(tone,...point(u+.022,.75,.017),.028,.028,.028,0,0,0,.15,7);
      }else{
        for(let k=-1;k<=1;k++){
          b.egg(tone,...point(u+.008*k,.691-.038*(1-abs(k)),.02),.024,.065,.029,-.38,a,-k*.63,.16,7);
        }
        b.egg(gold,...point(u,.78,.034),.031,.032,.03,0,0,0,.5,7);
      }
    }
  }
}
export function tailor(dress,dyes){
  const g=dress.skirt;
  while(g.children.length)dispose(g.children[0]);
  const b=new Clay(), layers=[];
  for(let i=0;i<dyes.length;i++)layers[[2,1,3,0][i%4]]=dyes[i];
  for(let i=0;i<4;i++)panel(b,i,layers[i],dyes.length);
  // Every theft keeps its own gathered petal and stone even when the silk is overlaid.
  for(let j=0;j<dyes.length;j++){
    const a=(j%2?-1:1)*Math.ceil(j/2)*.31, x=sin(a),z=cos(a);
    const r=.548+Math.floor(j/20)*.077, y=1.205-Math.floor(j/20)*.091;
    const {color,accent}=dyes[j];
    b.egg(color,x*r,y,z*r,.139,.226,.087,-.96,a,0,.16,12);
    b.egg(gold,x*(r+.155),y-.077,z*(r+.155),.064,.068,.058,0,a,0,.53);
    b.gem(accent,x*(r+.18),y-.064,z*(r+.18),.048,.068,.055);
  }
  b.mesh(g);
}

export function ballGown(dress,dyes,n){
  const {regalia}=dress, b=new Clay();
  const level=n>=12?2:n>=6?1:0;
  for(const k of [-1,1]){
    if(level===0){
      // A continuous pair of silk trains curls out from the waist.
      for(let j=0;j<3;j++){
        const {color}=dyes[j];
        const spread=(u,v)=>{
          const width=.26+.327*v;
          return [k*(.32+v*(1.929+j*.18)+(u-.5)*width),
            1.325-1.174*sin(v*pi*.5)+.213*v*v+.064*cos(6.28*u)+.12*v*j,
            -.403-1.228*sin(pi*v)-.178*j+(u-.5)*width];
        };
        b.skin(color,7,20,spread,.164,k===1);
        for(const u of [0,1])b.line(gold,Array.from({length:17},(_,i)=>spread(u,i/16)),.025,.4);
        b.gem(dyes[j].accent,...spread(.5,1),.115,.153,.117);
      }
    }
    for(let j=0;j<3+level*3;j++){
      const a=(j+1)*.125, c=dyes[j%dyes.length].color;
      b.egg(c,k*1.82*sin(a),.216,-1.53*cos(a),.335,.15,1.39,0,-k*a,0,.3,14);
      b.egg(cream,k*2.77*sin(a),.328,-2.5*cos(a),.08,.07,.13,0,-k*a,0,.3);
    }
    if(level) for(let j=0;j<4+3*(level-1);j++){
      const a=.48+j*.296, c=dyes[(dyes.length-1-j)%dyes.length].color;
      const r=level===2?1.237:.97;
      b.egg(gold,k*r*sin(a),1.419+r*cos(a),-.66,.267,r,.1,0,0,-a*k,.45,18);
      b.egg(c,k*r*sin(a),1.419+r*cos(a),-.578,.219,r-.049,.092,0,0,-a*k,.31,18);
      b.egg(cream,k*1.72*r*sin(a),1.419+1.72*r*cos(a),-.477,.089,.124,.055,0,0,-a*k,.53);
      if(level===2){
        const radial=(d,t)=>[k*(d*r*sin(a)+t*cos(a)),1.419+d*r*cos(a)-t*sin(a),-.467];
        for(const sign of [-1,1]){
          b.line(gold,[radial(.874,0),radial(1.44,.146*sign),radial(1.687,.147*sign),radial(1.92,0)],.016,.65,10,5);
        }
        b.gem(mix(c,cream,.23),...radial(1.669,0),.061,.105,.085,.6,-a*k);
        b.gem(gold,k*2.106*r*sin(a),1.419+2.106*r*cos(a),-.66,.061,.127,.05,.9,-a*k);
      }
    }
  }
  b.mesh(regalia);
  return ['TRAIN','FAN','WINGS'][level];
}
