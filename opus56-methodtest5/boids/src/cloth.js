// 衣装：焼いた動き（8 秒の輪、粗い格子）を時間方向に 3 次で補い、頂点シェーダーで空間方向にも 3 次で細かくする
import*as T from'three';import{shader,depthFrag,u}from'./engine.js';import{V}from'./color.js';import{BONE}from'./skin.js';
const A=(a,n,norm=false)=>new T.BufferAttribute(a,n,norm);
const CV=BONE+`in vec2 aG;in vec4 aJ,aW;uniform sampler2D uH,uL;uniform vec4 uS;uniform vec2 uK;out vec3 vP,vN,vT;out vec2 vU;
// uS=(nu,nv,横の間引き,縦の間引き) uK=(横が輪なら1,粗い格子の横数)
vec3 hp(ivec2 g){g.y=clamp(g.y,0,int(uS.y)-1);g.x=uK.x>.5?(g.x+int(uS.x))%int(uS.x):clamp(g.x,0,int(uS.x)-1);return texelFetch(uH,g,0).xyz;}
vec4 cw(float t){float a=t*t,b=a*t;return vec4(-.5*b+a-.5*t,1.5*b-2.5*a+1.,-1.5*b+2.*a+.5*t,.5*b-.5*a);}
vec4 cd(float t){float a=t*t;return vec4(-1.5*a+2.*t-.5,4.5*a-5.*t,-4.5*a+4.*t+.5,1.5*a-t);}
void main(){ivec2 g=ivec2(aG);vec3 P=hp(g),du=hp(g+ivec2(1,0))-hp(g-ivec2(1,0)),dv=hp(g+ivec2(0,1))-hp(g-ivec2(0,1));if(g.x==0&&uK.x<.5||g.x==int(uS.x)-1&&uK.x<.5)du*=2.;if(g.y==0||g.y==int(uS.y)-1)dv*=2.;
#ifdef ANIM
 vec2 q=aG/uS.zw;ivec2 ls=textureSize(uL,0);q.y=min(q.y,float(ls.y)-1.);ivec2 b=ivec2(floor(q));vec2 f=q-vec2(b);vec4 wx=cw(f.x),wy=cw(f.y),dx=cd(f.x),dy=cd(f.y);vec3 D=vec3(0),Du=vec3(0),Dv=vec3(0);for(int j=0;j<4;j++){int y=clamp(b.y+j-1,0,ls.y-1);vec3 r=vec3(0),rd=vec3(0);for(int i=0;i<4;i++){int x=b.x+i-1;x=uK.x>.5?(x+ls.x)%ls.x:clamp(x,0,ls.x-1);vec3 s=texelFetch(uL,ivec2(x,y),0).xyz;r+=s*wx[i];rd+=s*dx[i];}D+=r*wy[j];Du+=rd*wy[j];Dv+=r*dy[j];}
 P+=D;du+=Du*2./uS.z;dv+=Dv*2./uS.w;
#endif
 mat4 bo=bone(aJ,aW);vec4 w=modelMatrix*(bo*vec4(P,1.));vP=w.xyz;mat3 m=mat3(modelMatrix)*mat3(bo);vN=m*normalize(cross(dv,du));vT=m*normalize(dv);vU=aG/(uS.xy-vec2(uK.x>.5?0.:1.,1.));gl_Position=projectionMatrix*viewMatrix*w;}`;
// 布の光：表の拡散＋裏から透ける光＋糸の向きに沿う艶＋毛羽
export const CLOTHL=`
vec3 bmp(vec3 P,vec3 n,float h){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}
vec3 clothL(vec3 al,vec3 tr,vec3 n,vec3 g,vec3 t,vec3 p,vec3 v,float ro,vec3 f0,float an,vec3 sheen,float ao){float sv=sunVis(p,g,gl_FragCoord.xy);float nl=dot(n,uSun),gls=dot(g,uSun);float w=.12;vec3 c=al/PI*uSunC*sat((nl+w)/(1.+w))*sv;
 float svb=sunVis(p,-g,gl_FragCoord.xy);c+=tr/PI*uSunC*sat(-gls*.9+.06)*svb;
 vec3 A;if(uPhoto>.5){A=amb(p,n,g,ao)+tr/max(al,vec3(.02))*uSkyL*max(-dot(g,uSkyD),0.)*skyVis(p,-g)*.8;}else A=(shE(n)*.85+shE(-n)*.25*tr/max(al,vec3(.02)))*ao;c+=al*A;c+=al*uGB*.42*sat(.5-n.y*.5)*ao;
 vec3 h=normalize(v+uSun);float th=dot(t,h),nh=max(dot(n,h),0.);float nlp=max(nl,0.),nv=max(dot(n,v),1e-3);float s=exp(-2.*(th*th/(ro*ro*an)+(1.-nh)*.5/(ro*ro)))/(ro*ro*6.);c+=uSunC*f0*s*sqrt(nlp/nv+1e-4)*nlp*sv;c+=envS(n,v,f0,ro,ao)*.8;
 c+=sheen*(uSunC*sat(nl*.7+.3)*sv*.16+shE(n)*.5*ao)*pow(1.-nv,3.5);return c;}`;
const SILK=`in vec3 vP,vN,vT;in vec2 vU;`+CLOTHL+`
float dst(vec2 p,vec2 c,float r){return length(p-c)-r;}
// 裾の刺繍：麦の穂・ひなげし・矢車菊の帯（すべて式で描く）
vec4 emb(vec2 q,float px,out float hh){hh=0.;vec4 o=vec4(0);float aa=max(px*.7,.0006);vec2 c=vec2(q.x,q.y);
 // q.x=裾に沿う長さ(m) q.y=裾からの高さ(m)
 for(int b=0;b<3;b++){float y0=b==0?.022:b==1?.036:.232;float d=abs(c.y-y0)-(b==1?.0012:.0024);float m=smoothstep(aa,-aa,d);o=mix(o,vec4(${V(.78,.110,82)},1.),m);hh=max(hh,m);}
 float pe=.26;float id=floor(c.x/pe);vec2 p=vec2(c.x-(id+.5)*pe,c.y-.050);
 // つる
 float vy=.030+.020*sin((c.x/pe)*2.*PI);float d=abs(c.y-.05-vy)-.0013;float m=smoothstep(aa,-aa,d);o=mix(o,vec4(${V(.60,.085,135)},1.),m);hh=max(hh,m);
 // 麦の穂（左右）
 for(int s=0;s<2;s++){float sg=s==0?-1.:1.;vec2 a=p-vec2(sg*.075,.030);float an=sg*.35;a=mat2(cos(an),sin(an),-sin(an),cos(an))*a;float st=abs(a.x)-.0010;st=max(st,max(-a.y,a.y-.12));float ms=smoothstep(aa,-aa,st);o=mix(o,vec4(${V(.76,.110,84)},1.),ms);hh=max(hh,ms);
  if(a.y>.055&&a.y<.135){float k=floor((a.y-.055)/.010);for(int e=0;e<2;e++){float se=e==0?-1.:1.;vec2 z=a-vec2(se*.0065,.060+k*.010);z=mat2(.86,-.5*se,.5*se,.86)*z;float w=length(z/vec2(.0036,.0072))-1.;float mk=smoothstep(aa/.0036,-aa/.0036,w);o=mix(o,vec4(mix(${V(.80,.115,84)},${V(.88,.095,88)},.5+.5*sin(z.y*900.)),1.),mk);hh=max(hh,mk);}}}
 // ひなげし（中央）
 {vec2 a=p-vec2(0.,.108);float r=length(a),t=atan(a.y,a.x);float R=.030*(1.+.09*cos(t*4.)+.03*sin(t*9.));float mk=smoothstep(aa,-aa,r-R);vec3 cc=mix(${V(.60,.195,32)},${V(.70,.175,40)},smoothstep(.2,1.,r/R)*(.6+.4*sin(t*34.)));cc=mix(cc,${V(.24,.05,20)},smoothstep(.011,.008,r));cc=mix(cc,${V(.80,.12,90)},smoothstep(.004,.003,r));o=mix(o,vec4(cc,1.),mk);hh=max(hh,mk);}
 // 矢車菊（つなぎ）
 {vec2 a=vec2(c.x-floor(c.x/pe+.5)*pe,c.y-.105);float r=length(a),t=atan(a.y,a.x);float R=.019*(.72+.28*abs(cos(t*4.5)));float mk=smoothstep(aa,-aa,r-R);vec3 cc=mix(${V(.92,.02,90)},${V(.86,.045,250)},smoothstep(.3,.9,r/R));o=mix(o,vec4(cc,1.),mk);hh=max(hh,mk);}
 for(int k=0;k<4;k++){float fk=float(k);vec2 a=p-vec2((fk-1.5)*.058+.006*sin(fk*5.),.165+.022*sin(fk*2.6+1.));float r=length(a),t=atan(a.y,a.x);float mk=smoothstep(aa,-aa,r-.0062*(.8+.25*cos(t*5.)));o=mix(o,vec4(${V(.93,.025,92)},1.),mk);hh=max(hh,mk);}
 return o;}
void main(){vec3 n=normalize(vN),v=uCam-vP;float d=length(v);v/=d;bool back=!gl_FrontFacing;if(back)n=-n;vec3 g=n;float px=d*uPix;float t=vU.y;float ln=mix(uDim.x,uDim.y,t);vec2 q=vec2(vU.x*ln,(1.-t)*uDim.z);
 vec3 al=mix(${V(.535,.128,257)},${V(.455,.135,262)},smoothstep(.0,.85,t));al=mix(al,${V(.40,.120,264)},smoothstep(.80,1.,t)*.75);float mo=fbm(vec2(vU.x*60.,t*3.));al*=.92+.16*mo;
 float fd=1.-smoothstep(.0003,.0014,px);float wv=(sin(q.x*7000.)*sin(q.y*7000.))*fd;al*=1.+.05*wv;float hh;vec4 e=emb(vec2(vU.x*uDim.y,q.y),px,hh);float st=1.-smoothstep(.0004,.0018,px);vec3 ec=e.rgb*(1.+.22*st*sin((q.x+q.y)*2600.));if(!back)al=mix(al,ec,e.a);
 vec3 tr=al*.20;float ro=.42;vec3 f0=vec3(.034,.038,.054);float an=2.4;if(back){al=${V(.36,.105,264)}*(.9+.2*mo);f0=vec3(.02);ro=.6;}
 float cr=fbm(vec2(vU.x*150.,t*14.))-.47;n=bmp(vP,n,cr*.0016*(1.-smoothstep(.002,.012,px))+hh*.0006*(1.-smoothstep(.0006,.003,px))*(back?0.:1.));if(!back)ro=mix(ro,.50,e.a);
 float ao=mix(.55,1.,smoothstep(.0,.10,t));if(back)ao*=.45+.3*t;vec3 c=clothL(al,tr,n,g,normalize(vT),vP,v,ro,f0,an,al*1.1,ao);o=vec4(fog(c,vP),1.);}`;
const LINEN=`in vec3 vP,vN,vT;in vec2 vU;`+CLOTHL+`void main(){vec3 n=normalize(vN),v=uCam-vP;float d=length(v);v/=d;if(!gl_FrontFacing)n=-n;vec3 g=n;float px=d*uPix;float ln=mix(uDim.x,uDim.y,vU.y);vec2 q=vec2(vU.x*ln,vU.y*uDim.z);float fd=1.-smoothstep(.0002,.0010,px);
 vec2 k=q*2600.;float slub=vn(vec2(q.x*2600.,q.y*60.))*vn(vec2(q.x*60.,q.y*2600.));float wv=(sin(k.x)*sin(k.y))*fd;vec3 al=${V(.925,.022,84)}*(.96+.05*wv+.10*(slub-.25)*fd);vec3 tr=al*vec3(.62,.50,.36)*step(.76,uG0);
 float ga=smoothstep(.16,.0,vU.y)+smoothstep(uG0,1.,vU.y);float r=vn(vec2(vU.x*uDim.x*260.,3.))*.6+vn(vec2(vU.x*uDim.x*520.,9.))*.4;float cr=fbm(vec2(q.x*70.,q.y*26.))-.47;n=bmp(vP,n,((r-.5)*.0030*ga+cr*.0022)*(1.-smoothstep(.0015,.008,px))+wv*.00003);
 float ao=mix(.72,1.,smoothstep(.0,.12,min(vU.y,1.-vU.y)))*(1.-.10*ga*(1.-r));vec3 c=clothL(al,tr,n,g,normalize(vT),vP,v,.62,vec3(.022),1.,vec3(.30,.27,.23),ao);o=vec4(fog(c,vP),1.);}`;
const RIB=`in vec3 vP,vN,vT;in vec2 vU;`+CLOTHL+`void main(){vec3 n=normalize(vN),v=uCam-vP;float d=length(v);v/=d;if(!gl_FrontFacing)n=-n;vec3 g=n;float px=d*uPix;vec3 al=${V(.485,.172,27)};float ed=min(vU.x,1.-vU.x);al*=1.-.25*smoothstep(.10,.04,ed)*(1.-smoothstep(.0008,.003,px));al*=.93+.14*fbm(vec2(vU.x*6.,vU.y*30.));vec3 c=clothL(al,al*vec3(.62,.30,.2),n,g,normalize(cross(n,vT)),vP,v,.30,vec3(.06,.045,.04),2.6,al*.9,1.);o=vec4(fog(c,vP),1.);}`;
// 縫い付ける物：胴着・金ひも・編み上げ・帯・結び・ひだ飾り
const SWV=BONE+`in vec4 aN,aU,aJ,aW;out vec3 vP,vN;out vec4 vU;void main(){mat4 b=bone(aJ,aW);vec4 w=modelMatrix*(b*vec4(position,1.));vP=w.xyz;vN=mat3(modelMatrix)*(mat3(b)*aN.xyz);vU=aU;gl_Position=projectionMatrix*viewMatrix*w;}`;
const SWF=`in vec3 vP,vN;in vec4 vU;`+CLOTHL+`
// 胴着の刺繍：中心から左右へ伸びる麦と花
vec4 cemb(vec2 q,float px){float aa=max(px*.7,.0005);vec4 o=vec4(0);q.x=abs(q.x);vec2 c=vec2(q.x-.062-.02*q.y/.18,q.y);float vx=.010*sin(c.y*42.);float m=smoothstep(aa,-aa,abs(c.x-vx)-.0008)*step(.012,q.y)*step(q.y,.150);o=mix(o,vec4(${V(.80,.105,84)},1.),m);
 float k=floor(c.y/.0145);for(int e=0;e<2;e++){float se=e==0?-1.:1.;vec2 b=vec2(.010*sin((k+.5)*.0145*42.),(k+.5)*.0145);vec2 z=c-b-vec2(se*.0068,.002);z=mat2(.76,-.65*se,.65*se,.76)*z;float w=length(z/vec2(.0024,.0068))-1.;float mk=smoothstep(aa/.0024,-aa/.0024,w)*step(1.5,k)*step(k,9.5);o=mix(o,vec4(${V(.82,.105,86)},1.),mk);}
 vec2 a=c-vec2(.024,.080);a.y=mod(a.y+.030,.060)-.030;float r=length(a),t=atan(a.y,a.x);float R=.0085*(.75+.25*cos(t*5.));float mk=smoothstep(aa,-aa,r-R)*step(.02,q.y)*step(q.y,.150);o=mix(o,vec4(mix(${V(.80,.12,86)},${V(.90,.035,250)},smoothstep(.0022,.0030,r)),1.),mk);return o;}
void main(){vec3 n=normalize(vN),v=uCam-vP;float d=length(v);v/=d;if(!gl_FrontFacing)n=-n;vec3 g=n;float px=d*uPix;int k=int(vU.w+.5);vec3 al,tr=vec3(0),f0=vec3(.04),sh=vec3(0);float ro=.5,an=1.,ao=1.;vec3 t=normalize(cross(n,vec3(.02,1,.01)));
 if(k==0){vec2 q=vec2(vU.x*.105,vU.y*.17);float da=sin(q.x*900.)*sin(q.y*900.);float fd=1.-smoothstep(.0008,.0025,px);float dm=smoothstep(.1,.5,sin(q.x*120.+2.*sin(q.y*90.))*sin(q.y*120.));al=mix(${V(.37,.115,264)},${V(.44,.120,262)},dm*.7);al*=1.+.10*da*fd;al*=1.-.30*exp(-pow(vU.x/.05,2.)*2.);vec4 e=cemb(q,px);al=mix(al,e.rgb,e.a);ro=mix(.42,.36,dm);f0=mix(vec3(.05,.055,.075),vec3(.20,.16,.09),e.a);n=bmp(vP,n,(e.a*.0005+da*.00006+(fbm(q*vec2(160.,40.))-.5)*.0009)*(1.-smoothstep(.0008,.005,px)));sh=al;an=2.;ao=mix(.8,1.,vU.y);}
 else if(k==1){float tw=sin((vU.x*900.+vU.y*6.2832));al=${V(.72,.115,82)}*(.85+.25*tw*(1.-smoothstep(.0005,.002,px)));f0=vec3(.62,.46,.22);ro=.34;}
 else if(k==2){al=${V(.90,.030,85)}*(.9+.12*sin(vU.x*1500.+vU.y*6.28)*(1.-smoothstep(.0004,.002,px)));ro=.6;}
 else if(k<=4){float wv=sin(vU.x*(k==3?1500.:9000.))*(1.-smoothstep(.0003,.0012,px));n=bmp(vP,n,((fbm(vec2(vU.x*(k==3?26.:160.),vU.y*7.))-.5)*.0011+wv*.00002)*(1.-smoothstep(.0012,.006,px)));al=${V(.485,.172,27)}*(.93+.14*fbm(vec2(vU.x*8.,vU.y*5.)));if(k==4)al*=mix(.8,1.,smoothstep(.0,.03,min(vU.y,1.-vU.y)));ro=.44;f0=vec3(.040,.032,.030);an=2.6;tr=al*vec3(.45,.2,.12);sh=al*.9;}
 else{// 細かなレース：縁に透かし目
  al=${V(.93,.020,84)};tr=al*vec3(.60,.50,.38);ro=.6;if(vU.z<1.5){float l=vU.y;vec2 z=vec2(fract(vU.x*7.)-.5,(l-.84)*5.);float hole=smoothstep(.36,.24,length(z))*(1.-smoothstep(.0006,.0018,px));if(hole>.6)discard;float ed=.965+.035*cos(vU.x*14.*PI);if(l>ed)discard;al*=1.-.15*hole;ao=mix(.70,1.,l);}}
 vec3 c=clothL(al,tr,n,g,t,vP,v,ro,f0,an,sh,ao);o=vec4(fog(c,vP),1.);}`;
export function dress(P){const D=P.D,M=P.M,U=P.U,Dv=v=>({value:v});const cl=P.cloth={};
  for(const[name,c]of Object.entries(M.cloth)){const nx=c.wrap?c.nu+1:c.nu,g=new T.BufferGeometry(),G=new Float32Array(nx*c.nv*2),J=new Uint8Array(nx*c.nv*4),W=new Uint8Array(nx*c.nv*4),dj=D['cl_j_'+name],dw=D['cl_w_'+name];for(let j=0;j<c.nv;j++)for(let i=0;i<nx;i++){const k=j*nx+i,s=(j*c.nu+i%c.nu)*4;G[k*2]=i;G[k*2+1]=j;for(let q=0;q<4;q++){J[k*4+q]=dj[s+q];W[k*4+q]=dw[s+q]}}const I=[];for(let j=0;j<c.nv-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;I.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(nx*c.nv*3),3));g.setAttribute('aG',A(G,2));g.setAttribute('aJ',A(J,4));g.setAttribute('aW',A(W,4,true));g.setIndex(I);const tx=(w,h,a)=>{const t=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t};const h4=new Float32Array(c.nu*c.nv*4),h=D['cl_h_'+name];for(let i=0;i<c.nu*c.nv;i++){h4[i*4]=h[i*3];h4[i*4+1]=h[i*3+1];h4[i*4+2]=h[i*3+2]}
    const an=c.nf>1;const lo=an?new Float32Array(c.lu*c.lv*4):null,L=an?tx(c.lu,c.lv,lo):null;const uu={...U,uH:Dv(tx(c.nu,c.nv,h4)),uL:Dv(L),uS:Dv(new T.Vector4(c.nu,c.nv,c.su,c.sv)),uK:Dv(new T.Vector2(c.wrap,c.lu)),uDim:Dv(new T.Vector3(c.wid[0],c.wid[2],c.len)),uG0:Dv(name==='chemise'?.72:.80)};const defs=(an?'#define ANIM\n':'')+'uniform vec3 uDim;uniform float uG0;';
    const F=name==='skirt'?SILK:name.startsWith('tail')?RIB:LINEN;const it=P.add(new T.Mesh(g,shader({vert:CV,frag:F,uniforms:uu,defs})),{dep:shader({vert:CV,frag:'in vec3 vP,vN,vT;in vec2 vU;'+depthFrag,uniforms:uu,defs,light:false}),cast:name==='chemise'?0b1001:0b1011});cl[name]={c,lo,L,a:D['cl_a_'+name],it}}
  {const g=new T.BufferGeometry();g.setAttribute('position',A(D.sw_p,3));g.setAttribute('aN',A(D.sw_n,4,true));g.setAttribute('aU',A(D.sw_u,4));g.setAttribute('aJ',A(D.sw_j,4));g.setAttribute('aW',A(D.sw_w,4,true));g.setIndex(A(D.sw_i,1));P.add(new T.Mesh(g,shader({vert:SWV,frag:SWF,uniforms:U})),{dep:shader({vert:SWV,frag:'in vec3 vP,vN;in vec4 vU;'+depthFrag,uniforms:U,light:false}),cast:0b1011})}
  if(D.jw_p){const g=new T.BufferGeometry();g.setAttribute('position',A(D.jw_p,3));g.setAttribute('aN',A(D.jw_n,4,true));g.setAttribute('aJ',A(D.jw_j,4));g.setAttribute('aW',A(D.jw_w,4,true));g.setIndex(A(D.jw_i,1));P.jw=P.add(new T.Mesh(g,shader({vert:BONE+'in vec4 aN,aJ,aW;out vec3 vP,vN;flat out int vK;void main(){mat4 b=bone(aJ,aW);vec4 w=modelMatrix*(b*vec4(position,1.));vP=w.xyz;vN=mat3(modelMatrix)*(mat3(b)*aN.xyz);vK=int(aN.w*127.+.5);gl_Position=projectionMatrix*viewMatrix*w;}',uniforms:U,frag:`in vec3 vP,vN;flat in int vK;void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);float sv=sunVis(vP,n,gl_FragCoord.xy);vec3 c;
   if(vK==0){vec3 f0=${V(.80,.105,84)};float r=.24;c=spec(n,v,uSun,f0,r)*uSunC*sv+envS(n,v,f0,r,.95)*1.25+f0*uGB*.10;}
   else if(vK==1){vec3 al=${V(.90,.018,70)};float nv=max(dot(n,v),0.);vec3 ir=mix(${V(.92,.03,20)},${V(.92,.03,160)},nv);c=al*ir/PI*uSunC*sat(dot(n,uSun)*.8+.2)*sv+al*amb(vP,n,n,.9)+spec(n,v,uSun,vec3(.05),.16)*uSunC*sv+envS(n,v,vec3(.05),.14,1.);}
   else{vec3 al=${V(.40,.17,262)};vec3 R=refract(-v,n,.57);float k=pow(abs(dot(normalize(R*vec3(1,1.7,1)),n)),2.);vec3 e=textureLod(uSky,reflect(R,n)*vec3(-1,1,1),1.5).rgb;c=al*(e*1.2+.15*uSunC*k*sv)+spec(n,v,uSun,vec3(.08),.06)*uSunC*sv+envS(n,v,vec3(.08),.05,1.);}
   o=vec4(fog(min(c,vec3(30.)),vP),1.);}`})),{dep:shader({vert:BONE+'in vec4 aJ,aW;void main(){gl_Position=projectionMatrix*viewMatrix*(modelMatrix*(bone(aJ,aW)*vec4(position,1.)));}',frag:depthFrag,uniforms:U,light:false}),cast:0b1001})}
  P.ext.push(t=>{for(const k in cl){const q=cl[k];if(q.a)blend(q.a,q.c.nf,q.c.lu*q.c.lv,t,q.c.ds,q.lo),q.L.needsUpdate=true}})}
// 時間方向の 3 次補間（輪）。a: 枠ごとに n 点の i16×3
export function blend(a,nf,n,t,ds,out,fps=10){const x=((t*fps)%nf+nf)%nf,f=Math.floor(x),s=x-f,s2=s*s,s3=s2*s,k=ds/32767,w0=(-.5*s3+s2-.5*s)*k,w1=(1.5*s3-2.5*s2+1)*k,w2=(-1.5*s3+2*s2+.5*s)*k,w3=(.5*s3-.5*s2)*k,m=n*3,A0=((f+nf-1)%nf)*m,A1=f%nf*m,A2=(f+1)%nf*m,A3=(f+2)%nf*m;for(let i=0,j=0;i<m;i+=3,j+=4){out[j]=a[A0+i]*w0+a[A1+i]*w1+a[A2+i]*w2+a[A3+i]*w3;out[j+1]=a[A0+i+1]*w0+a[A1+i+1]*w1+a[A2+i+1]*w2+a[A3+i+1]*w3;out[j+2]=a[A0+i+2]*w0+a[A1+i+2]*w1+a[A2+i+2]*w2+a[A3+i+2]*w3}}
