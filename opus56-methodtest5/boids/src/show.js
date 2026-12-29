// 振り付け：群れの中心の道すじ、姫の呼びかけ（渦）、隼の急降下。画面と撮影で同じ物を使う
import*as T from'three';import{shader,depthFrag,u}from'./engine.js';import{POSE}from'./birds.js';import{V}from'./color.js';
const TAU=Math.PI*2,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const LOOP=96;
export class Show{
  constructor(S,birdData){this.S=S;this.auto=true;this.call_=-99;this.fal=-99;this.c=new T.Vector3(-8,26,-46);this.v=new T.Vector3();this.fpos=new T.Vector3(0,-99,0);this.fvel=new T.Vector3(1,0,0);this.done=new Set();this.mkFalcon(birdData)}
  // 中心の道すじ：左の空を大きく払い、風車の上を越え、手前へ返す
  path(t){const s=Math.sin,a=t/LOOP*TAU;return[-20+27*s(a*2+.4)+8*s(a*5+1.1),17.5+4*s(a*3+2.2)+2*s(a*7),-55+15*s(a*3+.2)+7*s(a*5+2.6)]}
  callNow(){this.call_=this.S.F.t}
  falconNow(){if(this.S.F.t-this.fal<7)return;this.fal=this.S.F.t;this.from=this.c.clone();this.fv=this.v.clone();this.sg=Math.sin(this.S.F.t*3.7)>0?1:-1}
  before(dt){const F=this.S.F,t=F.t;
    if(this.auto){const k=Math.floor(t/LOOP),p=t-k*LOOP;for(const[at,fn]of[[17,'falconNow'],[36,'callNow'],[74,'falconNow']])if(p>=at&&p<at+.5&&!this.done.has(k*1000+at)){this.done.add(k*1000+at);this[fn]()}}
    const q=t-this.call_;const c=q>=0&&q<13?ss(0,1.2,q)*ss(13,11,q):0;const f=this.path(t),pull=c*.55;const P=this.S.P.root.elements;
    F.set({FOCX:f[0]*(1-pull)+P[12]*pull,FOCY:f[1]*(1-pull*.35),FOCZ:f[2]*(1-pull)+(P[14]-8)*pull,CALL:c,CX:P[12]+.05,CY:P[13]+1.1,CZ:P[14],CTOP:21});this.calling=c;
    // 群れの重心（間引いて測る）
    let x=0,y=0,z=0,n=0;for(let i=0;i<F.n;i+=7){x+=F.x[i];y+=F.y[i];z+=F.z[i];n++}if(n){const k=1-Math.exp(-dt*2.5);const a=this.c.clone();this.c.x+=(x/n-this.c.x)*k;this.c.y+=(y/n-this.c.y)*k;this.c.z+=(z/n-this.c.z)*k;this.v.copy(this.c).sub(a).multiplyScalar(1/dt)}
    // 隼：高みから急降下し、群れを貫いて舞い上がる
    const g=t-this.fal,on=g>=0&&g<6.2;if(on){const C=this.from.clone().addScaledVector(this.fv,Math.min(g,2.4));const s=this.sg;const K=[[0,[-74*s,44,-34]],[1.3,[-44*s,30,-20]],[2.35,[-6*s,2.5,-3]],[3.1,[24*s,-3,9]],[4.3,[50*s,8,17]],[6.2,[86*s,30,24]]];let i=0;while(i<K.length-2&&g>K[i+1][0])i++;const A=K[i],B=K[i+1],h=B[0]-A[0],w=(g-A[0])/h;const tan=j=>{const a=K[Math.max(0,j-1)],b=K[Math.min(K.length-1,j+1)];return[0,1,2].map(e=>(b[1][e]-a[1][e])/(b[0]-a[0]))};const ta=tan(i),tb=tan(i+1),w2=w*w,w3=w2*w;const o=[0,1,2].map(e=>(2*w3-3*w2+1)*A[1][e]+(w3-2*w2+w)*h*ta[e]+(-2*w3+3*w2)*B[1][e]+(w3-w2)*h*tb[e]);const np=C.add(new T.Vector3(...o));if(this.fpos.y>-50)this.fvel.lerp(np.clone().sub(this.fpos).multiplyScalar(1/dt),.3);else this.fvel.set(74*s,-30,34);this.fpos.copy(np)}else this.fpos.set(0,-99,0);
    F.set({FAL_ON:on?1:0,FALX:this.fpos.x,FALY:this.fpos.y,FALZ:this.fpos.z});this.g=g;this.on=on}
  after(){const S=this.S,P=S.P,t=S.F.t;const H=P.world([0,1.6,0]);// 視線：群れを追い、ときどき手もとの一羽を見る
    const w=(t%19);const near=(w>12.5&&w<16.5&&this.calling<.1);P.near=near||this.look==='bird';if(!this.freeGaze){if(near||this.look==='bird'){P.gaze.copy(P.birdEye||H)}else{const d=this.c.clone().sub(H);d.y=Math.min(d.y,d.length()*.62);P.gaze.copy(H).add(d)}}
    P.smile=.10+.5*this.calling+(near||this.look==='bird'?.55:0);P.st.armT=this.calling;P.st.arm+=(P.st.armT-P.st.arm)*.03;
    const m=this.fm;m.on=this.on;if(this.on){const f=this.fvel.clone().normalize();const g=this.g;const fold=ss(0,.8,g)*ss(3.3,2.3,g);this.fu.uF.value.set(fold,g*TAU*3.6*(1-fold)+0,(1-fold)*(g>3.4?.8:.25),0);const side=new T.Vector3().crossVectors(new T.Vector3(0,1,0),f).normalize();const up=new T.Vector3().crossVectors(f,side);up.applyAxisAngle(f,.5*Math.sin(g*2.1)*this.sg);side.crossVectors(up,f);this.fu.uM.value.makeBasis(side,up,f).setPosition(this.fpos)}}
  mkFalcon(D){// 隼：翼の骨組みは群れと同じ。大きさ 2.4 倍、急降下では翼をたたむ
    const A=(a,n,q=false)=>new T.BufferAttribute(a,n,q),g=new T.BufferGeometry();g.setAttribute('position',A(D.p0,3));g.setAttribute('aN',A(D.n0,4,true));g.setAttribute('aJ',A(D.j0,4,true));g.setAttribute('aU',A(D.u0,4));g.setIndex(A(D.i0,1));this.fu={uF:{value:new T.Vector4()},uM:{value:new T.Matrix4()}};
    const vert=`in vec4 aN,aJ,aU;uniform vec4 uF;uniform mat4 uM;out vec3 vP,vN,vL;out vec4 vU;`+POSE+`void main(){vec3 p=position,n=aN.xyz;vL=p;if(aU.w>.5&&aU.w<1.5)p.x*=1.12;float w=aJ.x+aJ.y+aJ.z;if(w>.002){float sg=p.x<0.?-1.:1.;p.x*=sg;n.x*=sg;float f=uF.x;JN(W,ry,f*1.05*aJ.z) JN(E,ry,-f*.75*(aJ.y+aJ.z)) JN(S,ry,f*.62*w) p.x*=sg;n.x*=sg;}pose(p,n,aJ,aU.x,uF.y,uF.z,.4,0.);if(aU.w<.5)p*=vec3(1.12,1.12,1.);vec4 q=uM*vec4(p*2.5,1.);vP=q.xyz;vN=mat3(uM)*n;vU=aU;gl_Position=projectionMatrix*viewMatrix*q;}`;
    const frag=`in vec3 vP,vN,vL;in vec4 vU;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);if(!gl_FrontFacing)n=-n;float un=smoothstep(.35,.62,abs(vU.y));vec3 al;if(vU.w<.5){vec3 bk=${V(.36,.030,262)},be=mix(${V(.90,.025,80)},${V(.40,.03,60)},smoothstep(.2,.6,sin(vL.z*420.))*step(vL.z,.035));al=mix(bk,be,un);al=mix(al,${V(.22,.02,262)},smoothstep(.058,.064,vL.z)*(1.-un*.6));}else if(vU.w>2.5&&vU.w<3.5)al=mix(${V(.80,.13,88)},${V(.3,.02,260)},vU.x);else al=mix(${V(.40,.030,262)},${V(.66,.03,75)},step(n.y,0.)*.5)*(1.-.4*smoothstep(.3,.7,sin(vU.x*46.)));float sv=sunVis(vP,n,gl_FragCoord.xy);vec3 c=al/PI*uSunC*sat(dot(n,uSun))*sv+al*amb(vP,n,n,.9)+spec(n,v,uSun,vec3(.04),.45)*uSunC*sv;o=vec4(fog(c,vP),1.);}`;
    this.fm=this.S.eng.add(new T.Mesh(g,shader({vert,frag,uniforms:this.fu})),{dep:shader({vert,frag:'in vec3 vP,vN,vL;in vec4 vU;'+depthFrag,uniforms:this.fu,light:false}),cast:0b0110});this.fm.on=false}
}
