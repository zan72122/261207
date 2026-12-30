// 群れの描画。1 羽 16 数の列をそのまま InstancedBuffer に流し、羽ばたき・関節・背中の傾きは頂点シェーダーで作る
import*as T from'three';import{shader,depthFrag,u}from'./engine.js';import{V}from'./color.js';import{STRIDE}from'./flock.js';
export const POSE=`
const vec3 S=vec3(.0165,.0105,.030),E=vec3(.0400,.0125,.0080),W=vec3(.0740,.0125,.0400);
void ry(inout vec3 p,float a){float c=cos(a),s=sin(a);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
void rz(inout vec3 p,float a){float c=cos(a),s=sin(a);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
void rx(inout vec3 p,float a){float c=cos(a),s=sin(a);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
#define JN(O,F,a) {p-=O;F(p,a);p+=O;F(n,a);}
// J = 上腕・前腕・手・尾の重み。ph=羽ばたきの位相(0 が振り上げきった所) am=羽ばたきの強さ(0 は滑空)
void pose(inout vec3 p,inout vec3 n,vec4 J,float t,float ph,float am,float sd,float turn){
  float w=J.x+J.y+J.z;float c=cos(ph),s=sin(ph);
  if(w>.002){float sg=p.x<0.?-1.:1.;p.x*=sg;n.x*=sg;float kh=J.z,kf=J.y+J.z,ku=w;float up=max(0.,-s);up*=sqrt(up);
    float fx=am*.80*up+(1.-am)*(.16+.10*sd);                      // 振り上げでは手首と肘をたたむ
    p.y+=am*s*.016*t*t*kh+(1.-am)*.006*t*t*kh;                    // 初列の先はしなる
    JN(W,ry,fx*1.05*kh) JN(W,rz,am*.42*s*kh) JN(W,rx,(-.30*s*am+.03)*kh)
    JN(E,ry,-fx*.62*kf) JN(S,ry,fx*.30*ku) JN(S,rx,(-.14*s*am)*ku)
    float el=am*(.30+.92*c)+(1.-am)*(.13+.05*sd);                 // 肩の上げ下げ。上に大きく、下に小さく
    JN(S,rz,el*ku) p.x*=sg;n.x*=sg;}
  else if(J.w>.002){vec3 O=vec3(0.,.004,-.050);float sp=.35+.9*turn+.25*(1.-am);p.x+=sign(p.x)*0.+(p.x)*sp*smoothstep(-.05,-.115,p.z);JN(O,rx,(-.10-.22*turn)*J.w)}
  p.y-=am*c*.0050*(1.-w*.0);}
void frame(vec3 vel,vec3 up,float sd,float tm,out mat3 M){vec3 f=normalize(vel);f=normalize(f+.075*vec3(sin(tm*2.3+sd*41.),1.25*sin(tm*3.1+sd*67.)+.35,sin(tm*1.9+sd*23.)));up+=.42*vec3(sin(tm*2.7+sd*31.),0.,cos(tm*2.2+sd*53.));vec3 r=normalize(cross(up,f));M=mat3(r,cross(f,r),f);}
`;
const ATT='in vec4 aN,aJ,aU;in vec4 i0,i1,i2,i3;';
export const PLUME=`
// ムクドリの羽色：黒に近い地に、緑と紫の構造色。羽先に淡い斑。風切羽は茶の縁どり
float UD=0.; // 1=翼の裏を見ている
void plume(vec4 U,vec3 lp,vec3 n,vec3 v,float px,float sd,out vec3 al,out vec3 f0,out float ro,out float tr){
  float mt=U.w;tr=0.;ro=.42;f0=vec3(.035);al=${V(.23,.022,300)};float nv=sat(dot(n,v));float det=1.-smoothstep(.0011,.0045,px);
  float gl=smoothstep(-.6,.9,sin(lp.z*70.+lp.x*lp.x*900.+sd*3.));vec3 iri=mix(${V(.56,.115,165)},${V(.48,.150,308)},sat(gl*.75+(1.-nv)*.55-.12));
  if(mt<.5){ // 胴：羽の並びを一枚ずつ。羽先に V の淡い斑
    float r=U.x*31.+.35*sin(U.y*19.)+.3*sin(U.y*43.+U.x*9.),row=floor(r);float cx=(U.y+1.)*.5*mix(20.,34.,sat(sin(U.x*3.1)))+.5*mod(row,2.)+.18*sin(row*2.4);vec2 c=vec2(fract(cx)-.5,1.-fract(r));float hs=h11(floor(cx)*7.1+row*31.7+3.),h2=h11(floor(cx)*3.3+row*17.9+8.);c+=vec2(h2-.5,hs-.5)*.22;float k=c.x*c.x*2.6;float ed=smoothstep(.0,.35,c.y+.18-k);float spot=smoothstep(.27,.10,abs(c.y-.12-k*.5)*.8+abs(c.x)*mix(1.25,.8,h2))*step(hs,.74);
    float under=smoothstep(.35,.75,abs(U.y));float head=smoothstep(.72,.90,U.x);spot*=mix(.55,1.,under)*mix(1.,.55,head)*det;float far=(1.-det)*.16*mix(.6,1.,under);
    al=mix(al*mix(.62,1.1,mix(.7,ed,det)),${V(.74,.045,78)},sat(spot*.62+far));f0=iri*.15*(1.-spot);ro=mix(.62,.40,det);al=mix(al,al*1.5+${V(.40,.030,62)}*.35,(1.-det)*smoothstep(-.3,.6,sin(lp.z*95.+1.5))*.5);}
  else if(mt<1.5){float edge=smoothstep(.72,.97,abs(U.y))*step(.01,abs(U.y));float barb=.86+.14*sin((U.x*2.2+abs(U.y))*110.)*det;al=mix(${V(.29,.018,60)}*barb,${V(.60,.060,70)},edge*.62*det+.06);al*=mix(.80,1.,smoothstep(.0,.06,abs(U.y)));f0=vec3(.03)+iri*.035*(1.-UD);ro=.5;{float y=U.y,e=smoothstep(.20,.95,U.x);if(abs(y)<.001&&U.z<30.){float q=fract(U.z+.5)-.5;y=q*2.;al*=mix(1.,.80+.20*smoothstep(.0,.35,abs(y)),det);}float one=smoothstep(-.15,-.75,y);tr=mix(.03,mix(.20,.62,one),e)*mix(.55,1.,smoothstep(.0,.10,abs(y)))*(.86+.14*sin((U.x*2.2+abs(y))*110.)*det);}al=mix(al,mix(${V(.45,.016,74)}*barb,${V(.68,.040,78)},edge*.5*det+.05),UD);}
  else if(mt<2.5){float edge=smoothstep(.70,.97,abs(U.y));al=mix(${V(.28,.018,60)},${V(.60,.050,72)},edge*.55*det);f0=vec3(.03)+iri*.05;tr=mix(.05,.40,smoothstep(.35,1.,U.x))*mix(.5,1.,abs(U.y));}
  else if(mt<3.5){al=mix(${V(.36,.035,75)},${V(.27,.02,60)},U.x);f0=vec3(.045);ro=.35;}
  else if(mt<4.5){vec2 q=lp.yz-vec2(.0100,.0725);float d=length(q);al=mix(${V(.11,.01,300)},${V(.34,.060,52)},smoothstep(.0021,.0026,d));f0=vec3(.05);ro=.06;}
  else if(mt<5.5){al=${V(.48,.085,38)};}
  else if(mt>7.5){ // たたんだ翼：腹側の縁に細い淡色、上の羽に隠れるきわは暗い
    float e=1.+U.y,cv=step(8.5,mt);float ln=smoothstep(mix(.17,.13,cv),.05,e)*smoothstep(.10,.4,U.x);float tip=smoothstep(.945,.985,U.x+.03*U.y*U.y);float shd=smoothstep(mix(.62,.72,cv),.18,e);al=mix(${V(.175,.016,40)},${V(.235,.024,55)},shd)*(.90+.10*sin(U.x*60.+e*30.)*det);al=mix(al,${V(.60,.062,70)},max(ln*mix(.62,.72,cv),tip*.75)*det);al*=mix(.62,1.,smoothstep(.0,.35,U.x));f0=vec3(.032)+iri*mix(.02,.06,cv);ro=.40;}
  else if(mt>6.5){float e=abs(U.y);float br=smoothstep(.012,-.012,lp.y-.002);float hd=smoothstep(.052,.070,lp.z),q=(U.x-.86-.02*U.z)/mix(.13,.10,hd);float tw=mix(.62,.40,hd)*smoothstep(-1.5,.7,q)+.02;float tp=smoothstep(1.15,.70,q*q+e*e/(tw*tw)*.55)*step(U.z*.93,mix(.62,.86,br)*mix(1.,.75,hd))*det;float vane=.80+.20*sin(U.x*46.+e*13.)*det;al=mix(al*.85*vane,mix(${V(.70,.060,74)},${V(.88,.030,84)},br),tp*mix(.72,.95,br));f0=iri*.115*(1.-tp);ro=.36;} // 首・胸・背の細い小羽：先だけ淡い滴の形
  else{float edge=smoothstep(.80,.98,abs(U.y))*smoothstep(.3,.9,U.x);float tip=smoothstep(.915,.965,U.x+.05*abs(U.y));al=mix(${V(.205,.022,320)},${V(.66,.065,72)},max(edge*.62,tip*.55)*det+.03);al=mix(al,mix(${V(.43,.020,70)},${V(.76,.045,80)},max(edge,tip)*.8*det+.10),UD);f0=mix(iri*.15*(1.-edge),vec3(.03),UD);ro=.38;tr=.015;}
}`;
export class Birds{
  constructor(eng,flock,data,{cap0=700,cap1=2600}={}){this.f=flock;this.eng=eng;this.cap=[cap0,cap1,flock.max,flock.max];this.tri=data.meta.tri;this.geo=[];this.items=[];this.th=[190,54,13];
    const vert=ATT+POSE+`out vec3 vP,vN,vL;out vec4 vU;flat out float vS;uniform float uL;void main(){vec3 p=position,n=aN.xyz;vL=p;float ph=(i0.w+i1.w*uDt)*6.2831853;float turn=sat(1.-i2.y);pose(p,n,aJ,aU.x,ph,i2.w*(.78+.40*fract(i3.x*7.3)),i3.x,turn);mat3 M;frame(i1.xyz,i2.xyz,i3.x,uTime+uDt,M);vec3 P=i0.xyz+(i1.xyz-uPan)*uDt+M*(p*i3.y*uBS);vN=M*n;vP=P;vU=aU;vS=i3.x;gl_Position=distance(i0.xyz,uCam)<1.1?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(P,1.);}`; // 目の前 1.1 m より近い鳥は描かない（翼の切れ端だけが写るのを防ぐ）
    const frag=PLUME+`in vec3 vP,vN,vL;in vec4 vU;flat in float vS;void main(){vec3 v=uCam-vP;float d=length(v);v/=d;vec3 n=normalize(vN);UD=step(dot(n,v),0.)*step(.5,vU.w)*step(vU.w,1.5)+step(5.5,vU.w)*step(vU.w,6.5)*step(vL.y,.0118)*step(.018,abs(vL.x));if(!gl_FrontFacing)n=-n;vec3 al,f0;float ro,tr;plume(vU,vL,n,v,d*uPix,vS,al,f0,ro,tr);
      float sv=sunVis(vP,n*.35,gl_FragCoord.xy);float nl=dot(n,uSun);float ao=vU.w<.5?mix(.75,1.15,sat(n.y*.5+.6)):.95;
      vec3 c=al/PI*uSunC*max(nl,0.)*sv+al*amb(vP,n,n*.35,ao);c+=${V(.76,.052,74)}*tr*uSunC*sqrt(max(-nl,0.)*.8)*sv*.21; // 逆光で羽が透ける
      float fa=smoothstep(.006,.022,d*uPix);c*=1.-.22*fa;vec3 sp=spec(n,v,uSun,f0,max(ro,mix(.36,.62,smoothstep(.0008,.006,d*uPix))))*uSunC*sv*vec3(1.,.90,.74);sp/=1.+dot(sp,vec3(.3333))/.30;c+=(sp+envS(n,v,f0,ro,ao))*(1.-.92*fa);o=vec4(fog(c,vP),1.);}`; // 遠い一羽は照りを切り、暗い影絵へ
    const bs={uBS:{value:1.25},uPan:{value:new T.Vector3()}};this.pan=bs.uPan.value;this.bs=bs.uBS;const mat=shader({vert:'uniform float uBS;uniform vec3 uPan;'+vert,frag,uniforms:bs});const dep=shader({vert:'uniform float uBS;uniform vec3 uPan;'+vert,frag:'in vec3 vP,vN,vL;in vec4 vU;flat in float vS;'+depthFrag,uniforms:bs,light:false});
    for(let l=0;l<4;l++){const g=this.mk(data,l,this.cap[l],flock.out[l]);const m=new T.Mesh(g,mat);this.items.push(eng.add(m,{dep:null}));this.geo.push(g)}
    // 影：箱に入る鳥だけを描く。近い影は 2 段目、遠い影は 3 段目の粗い鳥
    this.sg=[2,3,3,3].map((l,c)=>this.mk(data,l,flock.max,flock.shd[c]));this.sg.forEach((g,c)=>eng.add(new T.Mesh(g,mat),{dep,cast:1<<c,main:false}));this.sl=[2,3,3,3];this.sn=[0,0,0,0];this.mat16=new Float32Array(flock.mem.buffer,flock.params.byteOffset+128,16);eng.beforeDepth=(c,m)=>{this.mat16.set(m.elements);this.up(this.sg[c],this.sn[c]=flock.e.pack_shadow(c,this.mat16.byteOffset,this.a||0))};this.planes=new Float32Array(flock.mem.buffer,flock.params.byteOffset+128,24);this.drawn=[0,0,0,0]}
  mk(d,l,cap,arr){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(d['p'+l],3));g.setAttribute('aN',new T.BufferAttribute(d['n'+l],4,true));g.setAttribute('aJ',new T.BufferAttribute(d['j'+l],4,true));g.setAttribute('aU',new T.BufferAttribute(d['u'+l],4));g.setIndex(new T.BufferAttribute(d['i'+l],1));const b=new T.InstancedInterleavedBuffer(arr.subarray(0,cap*STRIDE),STRIDE,1);b.setUsage(T.DynamicDrawUsage);['i0','i1','i2','i3'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(b,4,i*4)));g.ib=b;g.instanceCount=0;return g}
  up(g,n){g.instanceCount=n;if(n){g.ib.clearUpdateRanges();g.ib.addUpdateRange(0,n*STRIDE);g.ib.needsUpdate=true}}
  update(a=0){const c=this.eng.cam;c.updateMatrixWorld(true);const m=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).elements;const p=this.planes;for(let i=0;i<3;i++)for(let s=0;s<2;s++){const k=(i*2+s)*4,q=s?-1:1;let A=m[3]+q*m[i],B=m[7]+q*m[4+i],C=m[11]+q*m[8+i],D=m[15]+q*m[12+i];const l=1/Math.hypot(A,B,C);p[k]=A*l;p[k+1]=B*l;p[k+2]=C*l;p[k+3]=D*l}
    const px1=this.eng.h/(2*Math.tan(c.fov*Math.PI/360));const th=this.photo?[34,13,5]:this.th;this.f.e.pack(p.byteOffset,c.position.x,c.position.y,c.position.z,px1*this.bs.value,th[0],th[1],th[2],a,this.cap[0],this.cap[1]);for(let l=0;l<4;l++){this.drawn[l]=this.f.e.lod_count(l);this.up(this.geo[l],this.drawn[l])}
    this.a=a;}
  shadowTriangles(){return this.sn.reduce((s,n,c)=>s+n*this.tri[this.sl[c]],0)}
  triangles(){return this.drawn.reduce((s,n,l)=>s+n*this.tri[l],0)}
}
