// 丘・畑・川・風車・草・花・木
import*as T from'three';import{shader,depthFrag,u}from'./engine.js';import{V}from'./color.js';
const A=(a,n,norm=false)=>new T.BufferAttribute(a,n,norm);
export const LEAFL=`
// 葉の光：表は拡散、裏は透けた黄緑。どちらも両面
vec3 leafL(vec3 al,vec3 tr,vec3 n,vec3 g,vec3 p,vec3 v,float sv,float ao,float gloss){float nl=dot(n,uSun);vec3 c=al/PI*uSunC*max(nl,0.)*sv*ao+tr/PI*uSunC*max(-nl,0.)*sv*(.35+.65*ao);c+=al*amb(p,g,g,ao);float h=pow(max(dot(n,normalize(v+uSun)),0.),38.);c+=uSunC*gloss*h*sv*ao;return c;}`;
export const GCOL=`uniform sampler2D uGround;vec3 gcol(vec2 p){vec3 a=texture(uGround,p/2400.+.5).rgb;return a*a;}
uniform sampler2D uField;`;
export class World{
  constructor(eng,land,mill,plants,groundTex,fieldTex,{density=1}={}){this.eng=eng;this.density=density;this.land=land;const uG={uGround:{value:groundTex},uField:{value:fieldTex}};this.uG=uG;
    const h=land.h;this.H=(x,z)=>{let a=x+256,b=z+256;a=Math.min(510.9,Math.max(0,a));b=Math.min(510.9,Math.max(0,b));const i=a|0,j=b|0;a-=i;b-=j;const k=j*513+i;return(h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+513]*(1-a)+h[k+514]*a)*b};
    // ---- 地面 ----
    const g=new T.BufferGeometry();g.setAttribute('position',A(land.p,3));g.setAttribute('aN',A(land.n,4,true));g.setAttribute('aA',A(land.a,4,true));g.setIndex(A(land.i,1));
    const gv='in vec4 aN,aA;out vec3 vP,vN;out vec4 vA;void main(){vP=position;vN=aN.xyz;vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
    const gm=shader({vert:gv,uniforms:uG,frag:GCOL+`in vec3 vP,vN;in vec4 vA;void main(){vec3 n=normalize(vN),v=uCam-vP;float d=length(v);v/=d;float r=length(vP.xz);
      vec3 al=gcol(vP.xz);float far=smoothstep(900.,1180.,max(abs(vP.x),abs(vP.z)));vec3 fc=mix(${V(.52,.085,122)},${V(.36,.06,138)},smoothstep(.46,.56,fbm(vP.xz/230.)));fc=mix(fc,${V(.70,.085,92)},smoothstep(.56,.62,vn(vP.xz/120.))*.7);al=mix(al,fc,far);
      // 遠い山：網より細かい尾根と沢のひだを、面の向きだけで足す。沢すじは林で暗い
      if(d>700.){float k=smoothstep(700.,1500.,d),sl=smoothstep(.0015,.014,1.-n.y);vec2 q=vP.xz/300.+.5*vec2(vn(vP.zx/410.),vn(vP.xz/390.+9.));const float e=.03;float h0=1.-abs(2.1*fbm(q)-1.),hx=1.-abs(2.1*fbm(q+vec2(e,0.))-1.),hz=1.-abs(2.1*fbm(q+vec2(0.,e))-1.);vec2 g2=vec2(hx-h0,hz-h0)/e;
        n=normalize(n-vec3(g2.x,0.,g2.y)*.26*k*sl);float wd=smoothstep(.50,.62,fbm(vP.xz/95.+q*.6)*.75+.25*(1.-h0)+.12*sl);vec3 hill=mix(${V(.60,.066,100)},${V(.52,.060,118)},vn(vP.xz/60.));hill=mix(hill,${V(.38,.052,140)}*(.8+.4*vn(vP.xz/23.)),wd);al=mix(al,hill*mix(.72,1.12,h0*h0),k*sl);}

      float px=d*uPix;
      // 畑の筋：区画ごとの向き・作物。麦＝条播きの筋＋車の通り道、ラベンダー＝丸い畝、刈り跡＝刈り幅
      float crop=0.,edge=20.;vec3 rowN=vec3(0.);if(r<1150.&&vA.a<.98){vec2 uv=vP.xz/2400.+.5;vec4 F0=texture(uField,(floor(uv*1200.)+.5)/1200.);edge=texture(uField,uv).b*21.25;crop=(1.-vA.a)*smoothstep(.9,2.2,edge);float an=F0.r*2.4-.4,ty=floor(F0.g*255./40.);vec2 rd=vec2(cos(an),sin(an));float s=dot(vP.xz,rd)+(fbm(vP.xz/21.)-.5)*1.6,hw=(vn(vP.xz*.9)-.5);
        float P=ty==3.?1.9:ty==4.?4.2:ty==0.?7.:1.05,A=ty==3.?1.:ty==4.?.34:ty==0.?.16:.30;float ph=s/P*6.2831853,fd=1.-smoothstep(.22,.62,px/P);float cr=.5+.5*cos(ph);float K=A*fd*crop;
        vec3 gap=ty==3.?mix(${V(.52,.060,80)},${V(.50,.080,125)},.4+hw):al*.62;al=mix(al,mix(gap,al*(ty==3.?1.22:1.10),smoothstep(.22,.62,cr+hw*.35)),K);rowN=vec3(rd.x,0.,rd.y)*sin(ph)*K*(ty==3.?.85:.35);
        // 車の通り道：12 m おきの二本筋
        if(ty==1.||ty==2.||ty==5.){float q=abs(mod(s,13.)-6.5),tw=max(.22,px*.6);float tr=smoothstep(tw+.16,tw-.05,abs(q-.92))*min(1.,.44/px);al=mix(al,al*vec3(.66,.60,.55),tr*crop*.75);}
        al*=mix(1.,.86+.30*fbm(vP.xz*vec2(.23,.31)),crop);}
      float fine=1.-smoothstep(.02,.12,px);float n1=vn(vP.xz*vec2(7.,7.)),n2=fbm(vP.xz*1.7);
      float wild=vA.a;al*=mix(1.,.62+.65*n2,(1.-smoothstep(.2,1.2,px)));vec3 under=mix(${V(.36,.050,95)},${V(.46,.070,105)},n1);float nr=wild*(1.-smoothstep(26.,60.,d));al=mix(al,under,nr*.75);
      // 草の下：寝た葉と枯れ葉の筋。向きは所ごとに変わる
      if(nr>.01&&px<.03){float st=0.;for(int i=0;i<4;i++){vec2 k=vP.xz*(4.6+.7*float(i))+float(i)*vec2(.37,.61),c=floor(k),l=k-c-.5;float a=h21(c+float(i)*19.)*6.2831853,ca=cos(a),sa=sin(a);st=max(st,vn(vec2(ca*l.x+sa*l.y,0.)*2.2+vec2(0.,(ca*l.y-sa*l.x)*26.)+c*17.3)*(1.-smoothstep(.22,.62,length(l))));}float fs=nr*(1.-smoothstep(.004,.026,px));al*=mix(1.,.50+.95*st,fs);al=mix(al,mix(${V(.62,.085,112)},${V(.72,.075,90)},n1),smoothstep(.62,.95,st)*.45*fs);}
      // 道：踏み固めた土。轍と小石
      float pd=vA.g*8.;float w=smoothstep(1.25,.45,pd+(n2-.5)*1.1+(vn(vP.xz*4.)-.5)*.35)*step(r,260.);float f2=1.-smoothstep(.004,.022,px),f3=1.-smoothstep(.0015,.008,px);float p1=smoothstep(.62,.78,vn(vP.xz*41.))*f2,p2=(vn(vP.xz*113.)-.5)*f3;float rut=exp(-pow((pd-.61)/.15,2.)),mid=smoothstep(.34,.10,pd);float cl1=fbm(vP.xz*vec2(5.1,4.7)+3.);vec3 soil=mix(${V(.56,.050,62)},${V(.735,.046,78)},n2*.7+.3*cl1)*(1.+p1*.30*(vn(vP.xz*29.+7.)-.25)+p2*.42);
      soil=mix(soil,soil*vec3(.80,.77,.74),rut*(.55+.45*n1));soil=mix(soil,mix(${V(.50,.060,88)},${V(.60,.062,96)},cl1),(mid*.65+smoothstep(.72,1.05,pd)*.55)*smoothstep(.38,.62,vn(vP.xz*6.3)*.6+cl1*.5));al=mix(al,soil,w);
      if(w>.01&&px<.03){float e1=.011,hb=fbm(vP.xz*21.),ha=fbm((vP.xz+vec2(e1,0.))*21.),hc=fbm((vP.xz+vec2(0.,e1))*21.);n=normalize(n-vec3(ha-hb,0.,hc-hb)/e1*.012*w*(1.-smoothstep(.006,.03,px))*(1.-.6*rut));}
      float ao=vA.r;float sv=sunVis(vP,n,gl_FragCoord.xy);
      // 遠い草地は、近くの葉の平均の光り方に合わせる：太陽の方を向くと透けて明るい
      n=normalize(n+rowN);float nl=max(dot(n,uSun),0.);vec2 vh=normalize(-v.xz),sh=normalize(uSun.xz);float bk=.5+.5*dot(vh,sh);float gw=(1.-w)*(1.-far*.6);vec3 tr=al*vec3(1.35,1.18,.45);vec3 dif=al/PI*uSunC*nl;vec3 fuz=mix(al,tr,bk)/PI*uSunC*(.30+.42*nl);vec3 c=mix(dif,fuz,gw)*sv+al*amb(vP,n,n,ao);
      // 川：空を映す
      float rd=vA.b*60.;if(rd<40.)rd+=(fbm(vP.xz*.085)-.5)*6.5+(vn(vP.xz*.55)-.5)*1.5*(1.-smoothstep(.3,1.2,px));float wt=smoothstep(12.6+px,12.4-px,rd)*step(rd,59.);if(rd<19.&&wt<1.){float gb=smoothstep(12.4,13.4,rd)*smoothstep(18.,14.5,rd+(vn(vP.xz*.21)-.5)*5.);vec3 mud=mix(${V(.50,.045,82)},${V(.70,.040,82)},vn(vP.xz*vec2(.8,.7)));c=mix(c,mud/PI*uSunC*nl*sv+mud*amb(vP,n,n,ao)*.9,gb*.75);float re=smoothstep(.45,.62,vn(vP.xz*.33+5.))*smoothstep(12.2,13.2,rd)*smoothstep(17.,14.,rd);c=mix(c,${V(.40,.065,125)}*(uSunC*.10+amb(vP,n,n,ao)*.7),re*.7);}if(wt>0.){float wl=1.-smoothstep(.15,1.6,px);vec2 wq=vP.xz;vec2 sl=vec2(fbm(wq*vec2(.22,.30)+uTime*.16)-.47,fbm(wq.yx*vec2(.26,.21)-uTime*.13)-.47)*.10+vec2(vn(wq*1.3+uTime*.7)-.5,vn(wq.yx*1.5-uTime*.6)-.5)*.05*wl;vec3 wn=normalize(vec3(sl.x,1.,sl.y));float fr=.03+.97*pow(1.-max(dot(wn,v),0.),5.);vec3 R=reflect(-v,wn);R.y=abs(R.y)+.02;vec3 wc=mix(${V(.36,.055,190)}*.55,textureLod(uSky,R*vec3(-1,1,1),2.2).rgb,clamp(fr*1.1+.06,0.,1.))+min(spec(wn,v,uSun,vec3(.03),.24)*uSunC,vec3(2.2,2.0,1.6))*sv;float bank=smoothstep(12.5,10.6,rd);wc=mix(al*.5*sv,wc,bank);c=mix(c,wc,wt);}
      o=vec4(fog(c,vP),1.);}`});
    // 地面は升に分け、見える升だけを描く
    const gd=shader({vert:gv,frag:'in vec3 vP,vN;in vec4 vA;'+depthFrag,light:false});this.gc=[];{const cl={},ix=land.i,p=land.p;for(let k=0;k<ix.length;k+=3){const a=ix[k]*3,x=p[a],z=p[a+2],r=Math.max(Math.abs(x),Math.abs(z)),q=r<256?64:r<1200?600:2400,key=q+':'+Math.floor(x/q)+','+Math.floor(z/q);(cl[key]||(cl[key]=[])).push(ix[k],ix[k+1],ix[k+2])}
      for(const key in cl){const q=cl[key],h=new T.BufferGeometry();h.setAttribute('position',g.attributes.position);h.setAttribute('aN',g.attributes.aN);h.setAttribute('aA',g.attributes.aA);h.setIndex(new T.BufferAttribute(new Uint32Array(q),1));const b=new T.Box3(),v=new T.Vector3();for(const i of q)b.expandByPoint(v.set(p[i*3],p[i*3+1],p[i*3+2]));const sp=b.getBoundingSphere(new T.Sphere());const it=eng.add(new T.Mesh(h,gm),{dep:gd,cast:0b1110});it.skip=i=>i===1&&sp.center.distanceTo(eng.cam.position)>sp.radius+eng.fr[1]*1.9||i===2&&sp.center.distanceTo(eng.cam.position)>sp.radius+eng.fr[2]*1.4||i===3&&sp.center.distanceTo(eng.focus)>sp.radius+90;this.gc.push({it,s:sp})}}
    // ---- 風車 ----
    const mv='uniform float uSpin;in vec4 aN,aU;in float aM;out vec3 vP,vN,vL;out vec4 vU;flat out int vM;out float vA;void main(){vec3 p=position,n=aN.xyz;if(uSpin>-90.){float a=uSpin+uDt*.9;float c=cos(a),s=sin(a);p.xy=mat2(c,s,-s,c)*p.xy;n.xy=mat2(c,s,-s,c)*n.xy;}vL=position;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;vU=aU;vM=int(aM+.5);vA=aN.w;gl_Position=projectionMatrix*viewMatrix*w;}';
    const mf=`in vec3 vP,vN,vL;in vec4 vU;flat in int vM;in float vA;void main(){vec3 n=normalize(vN),v=uCam-vP;float d=length(v);v/=d;if(!gl_FrontFacing)n=-n;vec3 g=n;float px=d*uPix,fi=1.-smoothstep(.004,.03,px),mid=1.-smoothstep(.03,.2,px);vec3 al,f0=vec3(.035);float ro=.75;vec3 tr=vec3(0);float ao=vA;
      if(vM==0){// 石灰塗り：むら、はげ、雨だれ、藍の腰帯
        float a=vU.x,y=vU.y;float b=fbm(vec2(a*1.3,y*1.1)),s=fbm(vec2(a*6.,y*.45));float cr=fbm(vec2(a*9.,y*9.));al=mix(${V(.930,.018,85)},${V(.855,.032,78)},smoothstep(.35,.75,b));al*=1.-.16*smoothstep(.52,.80,s)*smoothstep(1.2,7.4,y);al=mix(al,${V(.78,.045,72)},smoothstep(1.8,.0,y)*.35*b*1.4);
        float be=smoothstep(.98,.94,y+(vn(vec2(a*5.,3.))-.5)*.06)*step(0.,y);al=mix(al,${V(.52,.105,258)}*(.85+.4*b),be*(1.-.35*smoothstep(.5,.75,cr)));float e0=fbm(vec2(a*1.15+3.,y*1.9+1.))+(cr-.5)*.20+(vn(vec2(a*23.,y*27.))-.5)*.05-mix(.50,.80,smoothstep(.1,2.3,y)),ch=smoothstep(.0,.014+px*.25,e0)*step(y,2.6);
        // 下から出た石積み：段ごとにずれた不ぞろいの石と、くぼんだ目地。はがれの縁には塗りの厚みの影
        {float ry=y*4.3+(vn(vec2(a*1.3,y))-.5)*.5,rw=floor(ry);float cx=a*2.5+h11(rw*7.+3.)*5.+.25*sin(a*3.+rw);vec2 q=vec2(fract(cx)-.5,fract(ry)-.5);float jt=smoothstep(.50,.36,max(abs(q.x)*1.02,abs(q.y)))*mix(1.,.72,vn(vec2(a*11.,y*13.)));float k1=h11(floor(cx)*3.7+rw*11.);vec3 st=mix(${V(.56,.035,66)},${V(.74,.040,80)},k1)*(.75+.5*vn(vec2(a*14.,y*17.)));al=mix(al,mix(${V(.50,.035,72)},st,jt),ch);ao*=mix(1.,mix(.72,1.,smoothstep(.0,.05,e0)),ch);n=normalize(n+ch*mid*.5*vec3(-q.x,-q.y,q.x)*(1.-jt));}
        if(vU.w>.05)al=mix(al*.86,${V(.60,.09,255)},step(.5,vU.w)*.0);vec2 z1=vec2(a,y)*19.,z2=vec2(a,y)*5.;n=normalize(n+fi*.55*(vec3(vn(z1),vn(z1+9.),vn(z1+vec2(0.,5.)))-.5)+mid*.34*(vec3(vn(z2+3.),vn(z2+17.),vn(z2+31.))-.5));al*=mix(1.,.93+.14*vn(z1*2.1),fi);ro=.9;}
      else if(vM==1){float k=h11(floor(vU.x*37.));al=mix(${V(.60,.030,70)},${V(.72,.035,80)},k)*(.70+.55*vn3(vL*9.))*(1.-.2*vn3(vL*31.));ro=.9;}
      else if(vM==2){float gr=vn(vec2(vU.x*2.+vU.w*9.,vU.y*26.))*.6+vn(vec2(vU.x*6.,vU.y*70.))*.4;al=mix(${V(.40,.040,58)},${V(.60,.045,70)},gr);ro=.7;}
      else if(vM==3){float wv=(sin(vU.y*230.)*.5+.5)*(sin(vU.x*300.)*.5+.5);float st=fbm(vec2(vU.x*3.+vU.w*7.,vU.y*1.2));al=mix(${V(.900,.036,82)},${V(.800,.055,74)},st*.9)*mix(1.,.90+.16*wv,fi);float seam=smoothstep(.010,.0,abs(fract(vU.y*.9)-.5)*.5)*mid;al*=1.-.22*seam;tr=al*vec3(1.06,.86,.55)*.62;ro=.8;}
      else if(vM==4){float k=h11(floor(vU.x*113.));al=mix(${V(.27,.022,285)},${V(.40,.030,60)},k*.8)*(.75+.5*vn(vec2(vL.x*9.+vL.z*7.,vL.y*3.)));ro=.62;f0=vec3(.045);}
      else if(vM==5){float gr=vn(vec2(vU.x*30.,vU.y*1.5));al=mix(${V(.44,.085,250)},${V(.54,.095,248)},gr)*(1.-.35*smoothstep(.55,.8,fbm(vU.xy*vec2(9.,2.5))));ro=.55;}
      else if(vM==6){al=${V(.30,.018,60)};f0=vec3(.22,.20,.18);ro=.48;}
      else if(vM==8){al=${V(.17,.02,280)};ro=.12;f0=vec3(.05);}
      else{al=${V(.66,.050,78)};}
      float gs=dot(g,uSun);float sv=sunVis(vM==3?vP+g*(gs<0.?-1.:1.)*.75:vM==0?vP+(g*.30+uSun*2.6)*sat(1.-gs*2.2):vP,g*(vM==0?1.+2.2*sat(1.-gs*2.):vM==3?(gs<0.?-1.:1.):1.),gl_FragCoord.xy)*(vM==0?smoothstep(-.02,.10,gs):1.),nl=dot(n,uSun);vec3 c=al/PI*uSunC*max(nl,0.)*sv+tr/PI*uSunC*max(-dot(g,uSun),0.)*sv+al*amb(vP,n,g,ao)*(uPhoto>.5?1.:mix(.75,1.,ao));
      if(uPhoto<.5||true)c+=al*uGB*.55*sat(.5-n.y*.5+.1)*ao*sat(uSun.y*2.4); // 草地からの照り返し
      c+=spec(n,v,uSun,f0,ro)*uSunC*sv+envS(n,v,f0,ro,ao)*.8;o=vec4(fog(c,vP),1.);}`;
    const mg=(k,l)=>{const g=new T.BufferGeometry();g.setAttribute('position',A(mill[k+'p'+l],3));g.setAttribute('aN',A(mill[k+'n'+l],4,true));g.setAttribute('aU',A(mill[k+'u'+l],4));g.setAttribute('aM',A(mill[k+'m'+l],1));g.setIndex(A(mill[k+'i'+l],1));return g};
    const G=[0,1].map(l=>[mg('t',l),mg('s',l)]);this.mills=[];const M=mill.meta;this.face=new T.Vector3(-.8,0,.6);const yaw=Math.atan2(-.8,.6);
    const stat=shader({vert:mv,frag:mf,uniforms:{uSpin:{value:-99}}}),sdep=shader({vert:mv,frag:'in vec3 vP,vN,vL;in vec4 vU;flat in int vM;in float vA;'+depthFrag,uniforms:{uSpin:{value:-99}},light:false});
    land.meta.mills.forEach(([x,y,z,s,ph],k)=>{const sp={value:ph},yw=yaw+[0,.18,-.12,.25,-.2][k];const rm=shader({vert:mv,frag:mf,uniforms:{uSpin:sp}}),rd=shader({vert:mv,frag:'in vec3 vP,vN,vL;in vec4 vU;flat in int vM;in float vA;'+depthFrag,uniforms:{uSpin:sp},light:false});const B=new T.Matrix4().makeRotationY(yw).setPosition(x,y-.06,z);const R=B.clone().multiply(new T.Matrix4().makeTranslation(0,M.axis[1],M.zoff)).multiply(new T.Matrix4().makeRotationX(-M.tilt));
      const it=[];for(const l of[0,1])for(const q of[0,1]){const m=new T.Mesh(G[l][q],q?rm:stat);const a=eng.add(m,{dep:q?rd:sdep,cast:0b1110});m.matrix.copy(q?R:B);m.matrixWorld.copy(m.matrix);it.push(a)}
      this.mills.push({x,y,z,sp,ph,it,speed:.62+.16*Math.sin(k*2.3),hub:new T.Vector3(0,0,0).applyMatrix4(R)})});
    // ---- 草と花 ----
    this.ch=[];const pv=`in vec4 aN,aU,i0,i1;uniform float uK,uWd;uniform vec4 uHer;out vec3 vP,vN,vG;out vec4 vU;flat out vec3 vI;out float vH;void main(){float s=i1.x,cy=cos(i0.w),sy=sin(i0.w);mat3 R=mat3(cy,0,-sy,0,1,0,sy,0,cy);vec3 b=i0.xyz;float hd=length((b.xz-uHer.xy)*vec2(1.));float pr=smoothstep(uHer.z*.55,uHer.z*1.25,hd);s*=mix(.30,1.,pr);float wd=aU.w<1.5&&uK<.5?uWd:1.;vec3 p=R*(position*vec3(wd,1.,wd))*s;vec3 n=R*aN.xyz;float h=position.y*s;
      vec3 w=gust(b.xz+p.xz*.6,uTime+uDt);float k=h*h*(1.9+.8*i1.z);vec3 dsp=w*k*(aU.w>.5?.55:1.);float tw=sin(uTime*(5.+3.*i1.z)+i1.z*40.+aU.z*1.7)*.05*h*uWind.w;dsp+=vec3(-w.z,0,w.x)*tw;float l=length(dsp);dsp*=1./(1.+l*1.6);p+=dsp;p.y-=min(l*l*.55/max(h,.05),h*.6);n=normalize(n-vec3(0,1,0)*dot(n,dsp)*1.2);
      vP=b+p;vN=n;vU=aU;vI=vec3(i1.y,i1.z,uK);vH=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
    const pf=LEAFL+`in vec3 vP,vN;in vec4 vU;flat in vec3 vI;in float vH;void main(){vec3 v=uCam-vP;float d=length(v);v/=d;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float t=vU.x,ds=vI.x,rn=vI.y;vec3 g=normalize(n*.55+vec3(0,.75,0));float ao=mix(.22,1.,smoothstep(0.,.72,t));vec3 al,tr;float gl=.05;
      if(vU.w<.5){vec3 a=mix(${V(.52,.115,128)},${V(.64,.110,106)},smoothstep(.35,.68,ds+(rn-.5)*.35));a=mix(a,${V(.76,.085,88)},smoothstep(.60,1.,t+(ds-.5)*.9+(rn-.5)*.3)*.75);al=a*(.72+.5*h11(vU.z*7.1+rn*91.));tr=al*vec3(1.55,1.32,.42);}
      else if(vU.w<1.5){al=mix(${V(.74,.080,82)},${V(.82,.065,80)},rn);tr=al*vec3(1.35,1.02,.55);ao=1.;gl=.10;}
      else if(vU.w<2.5){al=mix(${V(.52,.090,122)},${V(.70,.080,92)},t*.8*ds+.1);tr=al*.5;}
      else if(vU.w<3.5){float k=vI.z;ao=1.;gl=.02;if(k<.5){al=mix(${V(.955,.014,95)},${V(.93,.035,20)},(1.-vU.z)*.3*rn);tr=al*vec3(.85,.80,.62);}
        else if(k<1.5){al=mix(${V(.60,.225,30)},${V(.66,.215,36)},rn);al*=mix(.22,1.,smoothstep(.02,.24,vU.z))*(.9+.1*sin(vU.y*21.));tr=al*vec3(1.5,1.05,.8);gl=.03;}
        else if(k<2.5){al=mix(${V(.54,.190,268)},${V(.60,.175,280)},rn);tr=al*1.1;}
        else{al=mix(${V(.60,.140,300)},${V(.52,.150,292)},rn);tr=al*.6;}}
      else if(vU.w>7.5){al=mix(${V(.62,.055,78)},${V(.76,.070,84)},rn)*(.8+.3*h11(vU.z*7.+rn*51.));tr=al*.5;ao=.85;}
      else if(vU.w>6.5){float m3=vn3(vec3(vU.y*3.,vH*60.,rn*40.));al=mix(${V(.60,.028,68)},${V(.80,.020,84)},ds)*(.78+.40*m3);al=mix(al,${V(.58,.055,50)},step(.86,rn)*.5);tr=vec3(0.);g=n;ao=mix(.45,1.,smoothstep(.2,.75,t));}
      else{al=vI.z<.5?${V(.80,.165,88)}:${V(.30,.04,300)};tr=al*.2;ao=1.;}
      float sv=sunVis(vP,g*.6,gl_FragCoord.xy);if(uPhoto<.5)sv*=mix(.45,1.,smoothstep(.1,.8,t));vec3 c=leafL(al,tr,n,g,vP,v,sv,ao,gl);o=vec4(fog(c,vP),1.);}`;
    this.her={value:new T.Vector4(0,0,.75,0)};this.wd={value:1};const I=plants.meta;
    // lods=[形の名前, ここまでの距離(m), 描く割合]。束ごとに、カメラからの距離で形と本数を替える
    const base={};const bm=m=>base[m]||(base[m]={p:A(plants[m+'_p'],3),n:A(plants[m+'_n'],4,true),u:A(plants[m+'_u'],4),i:A(plants[m+'_i'],1)});
    const mk=(name,kind,cast,lods)=>{const arr=plants['i_'+name];if(!arr)return;const b=new T.InstancedInterleavedBuffer(arr,8,1);const uK={uK:{value:kind},uHer:this.her,uWd:this.wd};const mat=shader({vert:pv,frag:pf,uniforms:uK}),dep=shader({vert:pv,frag:'in vec3 vP,vN;in vec4 vU;flat in vec3 vI;in float vH;'+depthFrag,uniforms:uK,light:false});
      for(const[s,n,x,y,z,r]of I['c_'+name]){const i0=new T.InterleavedBufferAttribute(b,4,s*8),i1=new T.InterleavedBufferAttribute(b,4,s*8+4);const gs=lods.map(([m])=>{const q=bm(m),g=new T.InstancedBufferGeometry();g.setAttribute('position',q.p);g.setAttribute('aN',q.n);g.setAttribute('aU',q.u);g.setIndex(q.i);g.setAttribute('i0',i0);g.setAttribute('i1',i1);g.instanceCount=n;return g});const m=new T.Mesh(gs[0],mat);const it=eng.add(m,{dep,cast});const c={it,gs,n,s:new T.Sphere(new T.Vector3(x,y,z),r+.6),lods};it.skip=i=>i===0?c.s.center.distanceTo(eng.focus)>c.s.radius+eng.fr[0]:i===3?c.s.center.distanceTo(eng.skyC||eng.focus)>c.s.radius+(eng.skyR||eng.fr[0]*1.6):c.s.center.distanceTo(eng.cam.position)> (u.uPhoto.value?26:15)+c.s.radius;const lg=gs[gs.length-1],mg=gs[Math.min(1,gs.length-1)];it.sg=i=>{const p=u.uPhoto.value,g=p?mg:lg;g.instanceCount=p?n:Math.ceil(n*.4);return g};this.ch.push(c)}};
    mk('g0',0,0b1011,[['g0',3.5,.72],['g1',9,.8],['g1',22,.55],['g2',1e9,.30]]);mk('g1',0,0b1010,[['g1',12,.85],['g1',26,.5],['g2',1e9,.45]]);mk('g2',0,0,[['g2',1e9,.7]]);mk('s0',0,0b1011,[['s0',4,1],['s1',14,.9],['s1',1e9,.5]]);mk('s1',0,0b0010,[['s1',14,.9],['s1',1e9,.45]]);
    mk('ps',0,0b1001,[['r0',5,1],['r1',1e9,.8]]);mk('pl',0,0b0010,[['r0',6,1],['r1',30,.9],['r1',1e9,.5]]);mk('pd',0,0b1001,[['d0',9,1],['d0',1e9,.45]]);mk('eg',0,0b1011,[['g0',4,1],['g1',1e9,.8]]);mk('el',0,0b0010,[['g1',26,.9],['g2',1e9,.6]]);
    for(let k=0;k<4;k++){mk('f'+k,k,0b1011,[['f'+k,4.5,1],['f'+k+'l',1e9,.95]]);mk('f'+k+'l',k,0b0010,[['f'+k+'l',22,.9],['f'+k+'l',1e9,.6]])}
    // ---- 木 ----
    const t=land.tree,nt=t.length/8,cell={};for(let i=0;i<nt;i++){const x=t[i*8],z=t[i*8+2],r=Math.hypot(x,z+40)*(t[i*8+7]>.5?2.5:1),k=t[i*8+5],l=r<150?0:r<330?1:r<600?2:3,q=l===0?`${Math.floor(x/60)},${Math.floor(z/60)}`:Math.floor((Math.atan2(x,z+40)/Math.PI+1)*(l===1?12:20));const c=cell[`${l+k*4}:${q}`]||(cell[`${l+k*4}:${q}`]={k:l+k*4,a:[]});c.a.push(...t.subarray(i*8,i*8+8))}
    const tv='in vec4 aN,aU,i0,i1;out vec3 vP,vN,vL;out vec4 vU;flat out float vR;void main(){float c=cos(i1.x),s=sin(i1.x);mat3 R=mat3(c,0,-s,0,1,0,s,0,c);vec3 p=R*position*i0.w;vec3 w=gust(i0.xz,uTime)*.05*max(position.y-1.,0.)*.4;vP=i0.xyz+p+w;vN=R*aN.xyz;vL=position;vU=aU;vR=i1.z;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}';
    const tf=LEAFL+`in vec3 vP,vN,vL;in vec4 vU;flat in float vR;void main(){vec3 v=uCam-vP;float d=length(v);v/=d;vec3 g=normalize(vN),n=g;float lf=vn3(vL*1.7+vR*20.);
      vec3 al=mix(${V(.40,.075,136)},${V(.55,.095,114)},clamp(vR*.55+lf*.25+vU.z*.35,0.,1.));float ao=mix(.42,1.,smoothstep(0.,.75,vU.x))*vU.y*vU.y;if(vU.w>5.5){al=${V(.40,.035,62)};ao=.6;}
      float sv=sunVis(vP,g*1.2,gl_FragCoord.xy)*mix(.35,1.,smoothstep(.3,.75,vU.y));vec3 c=leafL(al,vU.w>5.5?vec3(0.):al*vec3(1.45,1.25,.35),n,g,vP,v,sv,ao,.03);o=vec4(fog(c,vP),1.);}`;
    const tm=shader({vert:tv,frag:tf}),td=shader({vert:tv,frag:'in vec3 vP,vN,vL;in vec4 vU;flat in float vR;'+depthFrag,light:false});this.trees=[];
    const tb=['t0','t0l','t0f','t0d','t1','t1l','t1f','t1d'].map(m=>({p:A(plants[m+'_p'],3),n:A(plants[m+'_n'],4,true),u:A(plants[m+'_u'],4),i:A(plants[m+'_i'],1)}));this.tc=[];
    for(const q in cell){const{k,a}=cell[q],m=tb[k],f=new Float32Array(a),n=f.length/8,b=new T.InstancedInterleavedBuffer(f,8,1),g=new T.InstancedBufferGeometry();g.setAttribute('position',m.p);g.setAttribute('aN',m.n);g.setAttribute('aU',m.u);g.setIndex(m.i);g.setAttribute('i0',new T.InterleavedBufferAttribute(b,4,0));g.setAttribute('i1',new T.InterleavedBufferAttribute(b,4,4));g.instanceCount=n;const bx=new T.Box3();for(let i=0;i<n;i++)bx.expandByPoint(new T.Vector3(f[i*8],f[i*8+1]+3,f[i*8+2]));const s=bx.getBoundingSphere(new T.Sphere());s.radius+=9;const it=eng.add(new T.Mesh(g,tm),{dep:td,cast:k%4<2?0b0100:0});this.trees.push(it);this.tc.push({it,s,n})}
  }
  obstacles(){const l=[];for(const m of this.mills){l.push([m.x,m.z,m.y,m.y+11.8,4.0,0]);l.push([m.hub.x,m.hub.z,m.hub.y-6.6,m.hub.y+6.8,3.6,0])}return l}
  update(t){const c=this.eng.cam;const fr=this.fr||(this.fr=new T.Frustum());c.updateMatrixWorld(true);fr.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));const ph=u.uPhoto.value||this.photo;
    const p=c.position,q=ph?1.4:this.lod||1;this.wd.value=ph?1:Math.min(1.75,Math.max(1,this.density**-.36)); // 束の数を減らした分、一束を広げて地面を隠す
    
    for(const k of this.ch){k.vis=fr.intersectsSphere(k.s);const d=Math.max(0,k.s.center.distanceTo(p)-k.s.radius*.8);let l=0;while(d>k.lods[l][1]*q)l++;const g=k.gs[l];g.instanceCount=Math.max(1,Math.ceil(k.n*(ph?1:Math.min(1,this.density*k.lods[l][2]))));k.it.mesh.geometry=g;k.it.main=k.vis;k.it.on=k.vis||d<(ph?14:3)}
    for(const k of this.gc)k.it.main=fr.intersectsSphere(k.s);
    {const tk=ph?1:this.treeK??1;for(const k of this.tc){k.it.main=fr.intersectsSphere(k.s);k.it.mesh.geometry.instanceCount=Math.ceil(k.n*tk)}}
    for(const m of this.mills){m.sp.value=m.ph-t*m.speed;const d=c.position.distanceTo(m.hub),n=d<(ph?90:46);m.it[0].on=m.it[1].on=n;m.it[2].on=m.it[3].on=!n}}
}
