// プリンセスと花の、動きと質感
const DEFORM=`
vec3 ra(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
void deform(inout vec3 p,inout vec3 n,vec3 l){float t=uTime;
 if(uMat==28){float i=float(gl_InstanceID),r=.055+.03*fract(i*.618),f=fract(t*r+i*.37),h=iT.y*2.;vec3 d=p-iT.xyz;float a=t*(1.1+fract(i*.71)*1.3)+i*2.1;vec3 k=normalize(vec3(sin(i),.5,cos(i*1.7)));d=ra(d,k,a);n=ra(n,k,a);p=iT.xyz+d+vec3(.16*sin(t*.9+i*1.9)+.05*sin(t*2.3+i),h*(.5-f*1.06)+.03*sin(t*1.8+i),.10*cos(t*.8+i*2.3));}
 if(uMat==21){int k=int(aA.w+.5);p=uEC[k]+uEF[k]*(aA.xyz*uER);n=uEF[k]*(transpose(uE0[k])*n);}
 float bw=uMat==20?max(0.,-aA.y):(uMat==25&&aA.w>1.5?1.:0.);if(bw>0.&&uBlink>0.){int k=distance(p,uEC[0])<distance(p,uEC[1])?0:1;float a=uBlink*bw;p=uEC[k]+ra(p-uEC[k],uEX,a)*(1.+.012*bw*uBlink);n=ra(n,uEX,a);}
 if(uMat==22){float s=aA.w,w=smoothstep(.35,1.,s);p.xz+=w*w*vec2(.0075*sin(t*.93+p.y*5.+p.x*9.)+.003*sin(t*2.1+p.z*21.),.0055*sin(t*.77+p.y*6.+p.x*13.));}
 if(uWho>0){ // 呼吸と、立っている人のわずかな揺れ
  float up=smoothstep(.95,1.55,p.y),br=.5-.5*cos(t*1.55);p.x+=.0040*up*sin(t*.53)+.0014*up*sin(t*1.31);p.z+=.0026*up*sin(t*.41+1.);p.y+=.0016*smoothstep(1.02,1.22,p.y)*br;p+=uFw*.0024*br*smoothstep(1.06,1.18,p.y)*(1.-smoothstep(1.24,1.36,p.y));
  if(uWho==2){float w=smoothstep(1.03,.45,p.y);p+=vec3(-.5,.0,.86)*(.010*w*(.5+.5*sin(t*.8+p.y*5.)));}}
 if(uInst>0&&(uMat==12||uMat==13)&&uWho==0&&p.y>.3){float f=float(gl_InstanceID)*.37;p+=vec3(.0034*sin(t*1.1+f+p.y*2.),.0018*sin(t*1.7+f*1.3),.0030*sin(t*.9+f*.7+p.x*2.));}
}`;
const MATS=`
 else if(uMat==20){ // 肌：赤ほど深く回り込む陰、薄い脂のつや
  float g=vA.x,lip=max(vA.y,0.),nail=vA.w;vec3 tw=N*N;tw*=tw;tw/=tw.x+tw.y+tw.z;float h1=dot(tw,vec3(texture(uStone,vP.zy*31.).b,texture(uStone,vP.xz*31.).b,texture(uStone,vP.xy*31.).b)),h2=dot(tw,vec3(texture(uStone,vP.zy*17.+.3).b,texture(uStone,vP.xz*17.+.3).b,texture(uStone,vP.xy*17.+.3).b));vec3 dx=dFdx(vP),dy=dFdy(vP);float hh=(h1+h2)*.00012*(1.-.6*lip);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 gr2=sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2);float fw=clamp(.0011/length(fwidth(vP)),0.,1.);vec3 Nb=normalize(abs(det)*N-gr2*fw+1e-12);
  vec3 w=mix(vec3(.30,.12,.08),vec3(.18,.10,.09),lip),d=clamp((vec3(dot(Nb,uSunD))+w)/(1.+w),0.,1.);d=d*d*(1.5-.5*d);vec3 sv=vec3(pow(vis,.62),pow(vis,.92),vis);A*=1.+(h1-.5)*.045*fw;c=A*(H+S*sv*d);
  float ao=clamp(dot(H,vec3(.55)),.15,1.),F=min(fres(.028,max(dot(Nb,V),0.)),mix(.075,.06,lip)),gz=smoothstep(.02,.30,nv);c*=mix(1.,mix(.42,1.,smoothstep(0.,.34,nv)),lip);vec3 R2=reflect(-V,Nb);sp=S*vis*gz*(ggx(Nb,V,uSunD,mix(.46,.27,max(lip,nail)))*F*mix(1.5,2.6,max(lip,nail))+ggx(Nb,V,uSunD,.30)*F*g*.9)+proxy(vP,R2,2.)*F*ao*mix(.30,1.,gz)*mix(.55,1.25,max(lip,nail))+H*pow(1.-nv,4.)*.035*(1.-lip)*ao*vec3(1.,.90,.84);}
 else if(uMat==21){ // 目：角膜で曲がった視線の先に虹彩を置く
  int k=int(vA.w+.5);mat3 E=uEF[k];vec3 q=vA.xyz*uEP.z,v=transpose(E)*V,ln=transpose(E)*N,ls=transpose(E)*uSunD;float rc=length(q.xy),ir=uEP.x,zi=uEP.z*sqrt(1.-pow(ir*1.02/uEP.z,2.))-.0005;vec3 scl=vec3(.665,.632,.585);
  if(q.z>0.&&rc<ir*1.10){vec3 rd=refract(-v,normalize(mix(vec3(0,0,1),ln,.85)),.749);vec2 i=q.xy+rd.xy*max(0.,(zi-q.z)/min(rd.z,-.05));float rr=length(i)/ir,a=atan(i.y,i.x)/6.2831853;float f1=texture(uStone,vec2(a*3.,rr*.055+.1)).b,f2=texture(uStone,vec2(a*9.,rr*.10+.4)).b,f=f1*.55+f2*.45;
   vec3 o1=vec3(.070,.140,.105),o2=vec3(.27,.150,.045);float col=smoothstep(.62,.30,rr+(f-.5)*.35);vec3 ic=mix(o1,o2,col*.8)*(.40+2.3*f*f);ic*=1.-.72*smoothstep(.74,.99,rr);float pu=smoothstep(uEP.y/ir+.035,uEP.y/ir-.01,rr);ic=mix(ic,vec3(.006,.005,.008),pu);
   vec2 ld=normalize(ls.xy+1e-5);float ca=pow(clamp(.5-.5*dot(i/ir,ld),0.,1.),2.)*1.7*(1.-pu);vec3 Li=H*(.95+.3*ca)+S*vis*(.35+ca)*max(ls.z,0.);float lm=smoothstep(ir*1.07,ir*.93,rc);c=mix(scl*(H+S*vis*max(ndl,0.)),ic*Li,lm);}
  else{float vn=texture(uStone,vA.xy*1.9).g*smoothstep(ir,uEP.z*.95,rc);c=scl*mix(vec3(1.),vec3(1.,.80,.76),vn*.6+.35*smoothstep(ir*1.5,uEP.z,abs(q.x)))*(H+S*vis*max(ndl,0.));}
  float F=fres(.032,nv);sp=proxy(vP,R,0.)*F*1.5*clamp(dot(H,vec3(.5))+.25,.3,1.)+S*max(vis,.30)*ggx(N,V,uSunD,.13)*.06;}
 else if(uMat==22){ // 髪：毛の向きに沿う二つのつや（表面と、中を通って色づいた物）＋逆光の透け
  vec3 X=normalize(vA.xyz);float tl=dot(X,uSunD),tv=dot(X,V),cl=sqrt(max(1.-tl*tl,0.)),cv=sqrt(max(1.-tv*tv,1e-4));float cp=clamp(dot(uSunD-X*tl,V-X*tv)/max(cl*cv,1e-3),-1.,1.),m=tl+tv;float f1=exp(-(m+.09)*(m+.09)/.0125)*sqrt(max(.5+.5*cp,0.)),f2=exp(-(m-.16)*(m-.16)/.055)*pow(max(.5+.5*cp,1e-4),1.5),ft=exp(-m*m/.05)*pow(clamp(-cp,0.,1.),3.);vec3 a2=sqrt(A);
  c=A*(H*1.06+S*vis*cl*(.30+.20*cp));sp=S*vis*(vec3(.16)*f1+a2*.40*f2+a2*A*1.8*ft);vec3 n2=normalize(V-X*tv),r=reflect(-V,normalize(n2+X*.09));float ao=clamp(dot(H,vec3(.62))-.05,.0,1.);sp+=proxy(vP,r,1.)*(.045+.05*a2)*ao*1.3;sp*=1.-.45*smoothstep(.0007,.0028,length(fwidth(vP)));
  if(vA.w<0.){vec3 Y=normalize(cross(X,N));vec3 pc=vP-vec3(1.42,1.40,-.02);float k=dot(pc,Y),l=dot(pc,X),k1=texture(uStone,vec2(k*9.,l*.35)).b,k2=texture(uStone,vec2(k*31.+.3,l*.8+.2)).b,k3=smoothstep(.30,.72,k1*.5+k2*.5);c*=.30+.75*k3*k3;sp*=.30*k3*k3;}}
 else if(uMat==23){ // 絹のサテン：広くなめらかな照り
  float ao=clamp(dot(H,vec3(.55)),.1,1.);sp=S*vis*(ggx(N,V,uSunD,.52)*.075+ggx(N,V,uSunD,.33)*.030)+proxy(vP,normalize(R+N*.25),2.)*fres(.045,nv)*ao*.75;}
 else if(uMat==24){vec3 q=refract(-V,N,.57),r2=reflect(q,normalize(N+vec3(.31,.52,-.23)));vec3 ca=vec3(.92,.045,.075);c=proxy(vP,r2,0.)*ca*1.1+S*vis*ca*(pow(max(dot(r2,uSunD),0.),18.)*2.2+.10)+H*ca*.16;sp=proxy(vP,R,0.)*fres(.085,nv)*1.1+S*vis*ggx(N,V,uSunD,.12)*.22;}
 else if(uMat==25){float fa=smoothstep(.0011,.0045,fwidth(vP.x)+fwidth(vP.y));c=mix(c,vec3(.50,.27,.19)*(H+S*vis*.45),fa*.72);float tl=abs(dot(normalize(vA.xyz),uSunD));sp=S*vis*pow(1.-tl*tl,20.)*.03+H*.012;}
 else if(uMat==26){ // 緋色の絹
  sp=S*vis*(ggx(N,V,uSunD,.46)*.085)*vec3(1.,.80,.76)+proxy(vP,normalize(R+N*.3),2.)*fres(.05,nv)*clamp(dot(H,vec3(.55)),.1,1.)*.7;}
 else if(uMat==27){vec3 ir=mix(vec3(1.,.93,.95),vec3(.95,1.,.97),nv);c=A*ir*(H*.95+S*vis*max(ndl*.8+.2,0.)*.8);sp=(proxy(vP,R,0.)*fres(.07,nv)*1.2+S*vis*ggx(N,V,uSunD,.16)*.10)*ir;}
 else if(uMat==28)sp=(S*vis*.25+H)*pow(1.-nv,3.)*vec3(.30,.09,.09);
`;
