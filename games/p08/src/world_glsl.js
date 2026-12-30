// GLSL of the town. REFLECT = the cheap twin drawn into the water reflection (clipped, no bumps, no gloss).
// Layers: 0 cobble 1 ashlar 2 plaster 3 wood 4 tile 5 rock 6 iron 7 rope 8 paint 9 grass 10 flag 11 wicker
import { SKY_GLSL } from './sky.js';
export const NQ = 14;                               // lamps mirrored in wet paving
export const LAMP_GAIN = [1.80, 1.58, 1.22];        // artistic lift of all lamp light, a little redder than the flame itself (world.js applies the same factor to uLC)
const ENV = SKY_GLSL + /* glsl */`
// what a wet stone or a window sees when it looks into the night: horizon haze, deep sky, the moon with its halo
vec3 nightSky(vec3 R,float blur){ float m=sat(dot(R,uMoonDir)); return skyClear(R)*1.15+uMoonCol*(pow(m,mix(900.,40.,blur))*mix(9.,.5,blur)+.10*pow(m,24.)); }
`;
export const STATIC_VERT = /* glsl */`
in vec4 aP4; in vec4 normal8; in vec4 color8; in vec4 grp;
#ifdef LM
in vec2 lm; out vec2 vLm;
#else
in vec4 bakeA; in vec4 bakeB; out vec3 vA; out vec3 vB;
#endif
out vec3 vP; out vec3 vN; out vec2 vUv; flat out float vLay; out vec3 vTint; flat out vec3 vG0; flat out vec3 vG1; flat out vec3 vG2; flat out vec3 vEm; flat out vec2 vFx;
void main(){ vec4 w=modelMatrix*vec4(aP4.xyz,1.); vP=w.xyz; vN=normal8.xyz; vUv=uv/2048.; vLay=aP4.w; vFx=vec2(grp.w>.5?1.:0.,1.);
#ifndef LM
 if(abs(vLay-1.)<.5){ vLay=5.; vFx.y=.32; }        // coping, quoins, steps, basins: one dressed stone each, so no masonry joints across them
#endif
  vTint=4.*color8.rgb*color8.rgb;
 ivec4 g=ivec4(grp+.5); vG0=uGCol[g.x]*uGL[g.x]; vG1=uGCol[g.y]*uGL[g.y]; vG2=uGCol[g.z]*uGL[g.z]; vEm=g.w>0?uGCol[g.w-1]*uGL[g.w-1]:vec3(0);
#ifdef LM
 vLm=lm;
#else
 vA=vec3(bakeA.r,bakeA.g*bakeA.g,bakeA.b*bakeA.b); vB=6.*bakeB.rgb*bakeB.rgb;
#endif
 gl_Position=projectionMatrix*viewMatrix*w; }`;

export const STATIC_FRAG = ENV + /* glsl */`
uniform sampler2DArray uAlb,uNrm; uniform sampler2D uLmA,uLmB; uniform vec4 uQP[NQ]; uniform vec3 uQC[NQ]; uniform vec3 uQD[NQ];
#ifdef LM
in vec2 vLm;
#else
in vec3 vA; in vec3 vB;
#endif
in vec3 vP; in vec3 vN; in vec2 vUv; flat in float vLay; in vec3 vTint; flat in vec3 vG0; flat in vec3 vG1; flat in vec3 vG2; flat in vec3 vEm; flat in vec2 vFx;
void main(){
#ifdef REFLECT
 if(vP.y<uClipY) discard;
#endif
 float lay=floor(vLay+.5); vec3 n0=normalize(vN),dx=dFdx(vP),dy=dFdy(vP); vec2 st=vUv,ux=dFdx(vUv),uy=dFdy(vUv); bool dressed=vFx.y<.9; vec3 al;
 if(dressed){ vec3 a=abs(n0); if(a.y>max(a.x,a.z)){ st=vP.xz; ux=dx.xz; uy=dy.xz; } else if(a.x>a.z){ st=vP.zy; ux=dx.zy; uy=dy.zy; } else { st=vP.xy; ux=dx.xy; uy=dy.xy; } st=st*.42+vTint.xy*7.; ux*=.42; uy*=.42; al=mix(textureGrad(uAlb,vec3(st,lay),ux,uy).rgb,vec3(.215,.205,.185),.5); }     // mapped in space: no stretching round basins and balusters
 else al=texture(uAlb,vec3(st,lay)).rgb; al*=vTint;
#ifdef LM
 vec3 A=texture(uLmA,vLm).rgb,B=texture(uLmB,vLm).rgb; A.gb*=A.gb; B=6.*B*B;
#else
 vec3 A=vA,B=vB;
#endif
 float hy=.7;                                                                                      // the hall behind an open door: panelled below, plaster above, brightest under its lamp
 if(vFx.x>.5){ hy=.6; if(abs(lay-2.)<.5&&n0.y>-.5){ float y=vUv.y*4.; hy=.34+1.15*exp(-sq(y-1.65)*1.6); vec3 w=al*vec3(.62,.36,.21)*(.55+.45*smoothstep(0.,.04,abs(fract(vUv.x*22.)-.5))); al=mix(al,w,smoothstep(.93,.91,y)); al=mix(al,w*1.6,smoothstep(.045,.035,abs(y-.95))); } }
 float mv=uBakeMoon>.5?A.r:1.; vec3 El=vG0*B.r+vG1*B.g+vG2*B.b; El*=LGAIN/(1.+.30*El.r);
#ifdef REFLECT
 vec3 c=al*(uMoonCol*sat(dot(n0,uMoonDir))*mv+uSkyCol*A.g+uBounceCol*A.b+El+vEm*hy); outColor=vec4(applyFog(c,vP),1.);
#else
 vec3 V=cameraPosition-vP; float vd=length(V); V/=vd;
 // ---- surface detail: tangent frame from derivatives, height read back from the roughness channel of the stone layers
 vec3 nr=dressed?textureGrad(uNrm,vec3(st,lay),ux,uy).xyz:texture(uNrm,vec3(st,lay)).xyz;
 vec3 ta=cross(dy,n0),tb=cross(n0,dx),t=ta*ux.x+tb*uy.x,bt=ta*ux.y+tb*uy.y; float im=inversesqrt(max(max(dot(t,t),dot(bt,bt)),1e-12)); vec2 nn=(nr.xy*2.-1.)*vFx.y;
 bool cob=lay<.5,flg=abs(lay-10.)<.5; float h=cob?sat((.63-nr.z)*5.5):flg?sat((.71-nr.z)*6.2):1.;
 float fpx=sqrt(max(dot(ux,ux),dot(uy,uy)))*1024.,far=sat(log2(max(fpx,1.))*.22);                 // how much bump the mip chain has averaged away
 vec3 N=normalize(n0*sqrt(max(1.-dot(nn,nn),.05))+(t*nn.x+bt*nn.y)*im); float ro=clamp(nr.z,.2,1.),wet=0.,pud=0.; vec3 Ng=N; bool pav=false;
 if((cob||flg)&&n0.y>.7){ pav=true;                                                                         // paving: damp everywhere, water lies in the joints and in shallow dips
  float big=dot(texture(uAlb,vec3(vP.xz*.037,5.)).rgb,vec3(3.2)),mid=dot(texture(uAlb,vec3(vP.zx*.161+.37,5.)).rgb,vec3(2.2)); float dip=sat(big*.62+mid*.38-.18);
  pud=smoothstep(.50,.66,dip*.78+(1.-h)*.42); wet=max(pud,.35+.65*smoothstep(.15,.6,dip)); vec2 rp=vec2(sin(vP.x*9.+uTime*.9+vP.z*4.),cos(vP.z*8.-uTime*.8+vP.x*5.))*.006;
  Ng=normalize(mix(N,n0+vec3(rp.x,0.,rp.y),pud*.94)); ro=mix(mix(ro,.27+.10*(1.-h),wet),.075,pud); ro=mix(ro,max(ro,mix(.36,.16,pud)),far); al*=mix(1.,.62,wet)*mix(1.,.72,pud); }
 else if(vP.y<1.1){ wet=smoothstep(1.05,.35,vP.y+.25*nr.x)*step(vP.y,1.1)*step(0.,vP.y+3.); al*=mix(1.,.5,wet); ro=mix(ro,.24,wet); }   // the quay wall and piles above the tide
 else if(lay>3.5&&lay<4.5){ ro*=.62; }                                                               // night dew on the roof tiles catches the moon
 al*=cob?mix(.42,1.,h):flg?mix(.5,1.,h):1.;
 // ---- diffuse light
 float up=N.y-n0.y; mv*=dynMoonShadow(vP,n0); vec3 E=uMoonCol*sat(dot(N,uMoonDir))*smoothstep(-.02,.10,dot(n0,uMoonDir))*mv; E+=uSkyCol*A.g*(1.+.55*up)+uBounceCol*A.b*(1.+.35*dot(N-n0,vec3(-uMoonDir.x,.3,-uMoonDir.z)));
 // baked lamp light knows nothing of the bumps: the ratio of bumped to flat light from the nearest lamps puts them back
 float s0=0.,s1=0.; vec3 sp=vec3(0); float lum=dot(El,vec3(.3,.6,.1));
 if(lum>.004) for(int i=0;i<NL;i++){ vec3 L=uLP[i].xyz-vP; float d=length(L); if(d<uLP[i].w){ L/=d; float a=lampAtt(d,uLP[i].w); vec3 c=uLC[i]*a; float w=dot(c,vec3(.3,.6,.1)),nl=dot(n0,L); s0+=w*max(nl,0.); s1+=w*max(dot(N,L),0.)*smoothstep(-.05,.12,nl); if(nl>-.05&&!pav) sp+=c*ggx(Ng,V,L,ro); } }
 float share=sat(s0/max(lum,1e-4)),k=clamp((s1+.004)/(s0+.004),.12,2.6),seenL=sat(lum*1.25/(s0+.004)); float dl=lum>.004?dynLampShadow(vP,n0):1.;
 E+=El*dl*mix(1.+.5*up,k,share); E+=lanternDiffuse(vP,N,.12);
 vec3 c=al*E;
 // ---- gloss: moon, lamps, the carried lantern, and the night itself in the water film
 float mg=ggx(Ng,V,uMoonDir,ro)*mix(.55,.8,wet); c+=uMoonCol*mg/(1.+.22*mg)*mv+sp*seenL*dl*mix(.6,1.,wet);
 if(pav){ vec3 q=vec3(0); for(int i=0;i<NQ;i++){ vec3 L=uQP[i].xyz-vP; float d=length(L); L/=d; q+=uQC[i]*lampAtt(d,uQP[i].w)*step(dot(L,uQD[i]),.02)*ggx(Ng,V,L,ro); } c+=q/(1.+.10*q.r); }     // every lamp and window in view draws its long streak on the wet stones
 vec3 Ll=uLan.xyz-vP; float ld=length(Ll); if(ld<uLan.w) c+=uLanC*lampAtt(ld,uLan.w)*ggx(Ng,V,Ll/max(ld,1e-3),ro);
 if(wet>.01){ float nv=sat(dot(Ng,V)),F=.02+.98*pow(1.-nv,5.)*(1.-.55*ro/.4*(1.-pud)); vec3 R=reflect(-V,Ng); c=c*(1.-F*pud)+F*wet*(nightSky(vec3(R.x,abs(R.y),R.z),sat(ro*2.))*(.25+.75*A.g)*vec3(mix(.55,1.,mv))+El*.16); }
 c+=al*vEm*hy*(.75+.35*A.g);
 outColor=vec4(applyFog(c,vP),1.);
#endif
}`;

export const LEAF_VERT = /* glsl */`
in vec4 normal8; in vec4 color8; in float sway; in vec4 bakeA; in vec4 bakeB; in vec4 grp; out vec3 vP; out vec3 vN; out vec2 vUv; out vec3 vTint; out vec3 vA; out vec3 vE;
void main(){ vec3 p=position; float a=p.x*.7+p.z*.9; vec3 n=normal8.xyz; float g=.55+.45*sin(uTime*.37+p.x*.11+p.z*.07);     // slow gusts crossing the town, quick flutter on each leaf
 p.xz+=sway*g*vec2(sin(uTime*1.3+a),cos(uTime*1.1+a*1.3))*.030; p+=n*(.4+sway)*g*sin(uTime*4.1+p.x*17.+p.y*13.)*.006;
 vP=p; vN=normalize(n+.18*g*vec3(sin(uTime*3.1+p.x*11.),0.,cos(uTime*2.7+p.z*13.))); vUv=uv*UVK; vTint=4.*color8.rgb*color8.rgb; vA=vec3(bakeA.r,bakeA.g*bakeA.g,bakeA.b*bakeA.b);
 ivec4 q=ivec4(grp+.5); vec3 B=6.*bakeB.rgb*bakeB.rgb; vE=uGCol[q.x]*uGL[q.x]*B.r+uGCol[q.y]*uGL[q.y]*B.g+uGCol[q.z]*uGL[q.z]*B.b; vE*=LGAIN/(1.+.30*vE.r); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const LEAF_FRAG = /* glsl */`
in vec3 vP; in vec3 vN; in vec2 vUv; in vec3 vTint; in vec3 vA; in vec3 vE;
void main(){
#ifdef REFLECT
 if(vP.y<uClipY) discard;
#endif
 vec3 N=normalize(vN),V=normalize(cameraPosition-vP); if(dot(N,V)<0.) N=-N; vec2 u=vUv-.5; float rib=smoothstep(.06,.0,abs(u.x)),edge=dot(u,u)*4.; vec3 al=vec3(.085,.105,.06)*vTint*(1.15-.45*edge+.35*rib)*(.75+.5*vUv.y);
 float mv=uBakeMoon>.5?vA.r:1.;
#ifndef REFLECT
 mv*=dynMoonShadow(vP,N);
#endif
 float nl=dot(N,uMoonDir); vec3 thru=al*vec3(1.15,1.35,.55);                                        // moonlight that passes through the blade comes out greener
 vec3 c=al*(uMoonCol*sat(nl)*mv+uSkyCol*vA.g*(.8+.3*N.y)+uBounceCol*vA.b+vE)+thru*(uMoonCol*sat(-nl)*mv*.7+vE*.35*sat(dot(-V,normalize(vec3(uMoonDir.x,.2,uMoonDir.z)))+.4));
#ifndef REFLECT
 c+=al*lanternDiffuse(vP,N,.4)+uMoonCol*ggx(N,V,uMoonDir,.42)*mv*.45+vE*.03*pow(1.-sat(dot(N,V)),3.);
#endif
 outColor=vec4(applyFog(c,vP),1.); }`;

export const GLASS_VERT = /* glsl */`
in vec4 normal8; in vec4 gx; in float order; in float aOn; in vec3 tan; out vec3 vP; out vec2 vUv; flat out vec3 vN; flat out vec3 vT; flat out vec4 vX; flat out float vL; flat out vec3 vC;
void main(){ int g=int(gx.x+.5); float t=uGT[g]-aOn,l=smoothstep(0.,.7,t)*uGL[g]; if(uGT[g]>=0.&&uGT[g]<900.) l=smoothstep(0.,.55,t)*(1.+.45*exp(-max(t,0.)*4.5)*sin(max(t,0.)*16.)); else if(uGT[g]<0.) l=0.;
 vL=l; vC=uGCol[g]; vN=normal8.xyz; vT=tan; vX=gx; vUv=uv; vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const GLASS_FRAG = ENV + /* glsl */`
in vec3 vP; in vec2 vUv; flat in vec3 vN; flat in vec3 vT; flat in vec4 vX; flat in float vL; flat in vec3 vC;
float box(vec3 o,vec3 d,vec3 c,vec3 h,out vec3 n){ vec3 m=1./d,k=abs(m)*h,q=m*(o-c),a=-q-k,b=-q+k; float t=max(max(a.x,a.y),a.z),f=min(min(b.x,b.y),b.z); n=-sign(d)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz); return t<f&&t>0.?t:1e3; }
// a furnished room behind the pane, found by one ray in window space (x right, y up, z out)
vec3 room(vec3 o,vec3 d,vec4 s,float hw,float hh){
 float X=1.35+s.x*.7,xo=(s.y-.5)*1.3,F=-1.42,C=1.08,D=2.3+s.z*.9; vec3 lamp=vec3(xo+(s.w-.5)*.9,.42,-D*.52),n=vec3(0);
 vec3 t3=vec3(((d.x>0.?xo+X:xo-X)-o.x)/d.x,((d.y>0.?C:F)-o.y)/d.y,-D/d.z-o.z/d.z); float t=min(t3.x,min(t3.y,t3.z)); vec3 p=o+d*t,al;
 vec3 wall=s.w<.25?vec3(.78,.62,.42):s.w<.5?vec3(.62,.50,.42):s.w<.75?vec3(.55,.60,.46):vec3(.66,.44,.34);
 if(t==t3.y){ n=vec3(0,-sign(d.y),0); al=d.y<0.?vec3(.36,.22,.13)*(.75+.25*step(.06,fract(p.x*4.6))):vec3(.42,.30,.20)*(.55+.45*smoothstep(.18,.24,abs(fract(p.z*1.7)-.5))); }
 else { bool bk=t==t3.z; n=bk?vec3(0,0,1):vec3(-sign(d.x),0,0); float u=bk?p.x-xo:p.z; al=wall*(.93+.07*sin(u*23.)); al=mix(al,vec3(.30,.18,.11)*(.85+.15*step(.08,fract(u*3.4))),step(p.y,-.62)); al=mix(al,vec3(.20,.12,.07),step(abs(p.y+.60),.025));
  vec2 q=vec2(u-(s.x-.5)*1.1,p.y-.28),fr=abs(q)-vec2(.26,.20); if(bk&&max(fr.x,fr.y)<0.) al=max(fr.x,fr.y)>-.045?vec3(.45,.27,.10):mix(vec3(.10,.20,.30),vec3(.50,.42,.30),smoothstep(-.05,.03,q.y+.03*sin(q.x*14.+s.y*9.)));   // a little picture of the sea
  if(!bk){ float sh=step(abs(p.y-.18),.018)+step(abs(p.y+.17),.018); al=mix(al,vec3(.22,.13,.08),min(sh,1.)); float cu=floor(u*6.5),r=fract(sin(cu*12.7+s.x*70.)*43.7); vec2 j=vec2(fract(u*6.5)-.5,p.y-.198); if(r>.35&&abs(j.x)<.33&&j.y>0.&&j.y<.09+.10*r) al=mix(vec3(.62,.30,.18),vec3(.30,.42,.46),r); } }
 vec3 m; float ty=-.74; float q=box(o,d,vec3(lamp.x,ty,lamp.z),vec3(.62,.03,.40),m); if(q<t){ t=q; n=m; al=vec3(.70,.62,.50)*(.8+.2*step(.5,fract((o+d*q).x*7.))); }
 q=box(o,d,vec3(lamp.x+.12,ty+.12,lamp.z+.05),vec3(.075,.09,.075),m); if(q<t){ t=q; n=m; al=vec3(.35,.45,.50); }
 q=box(o,d,vec3(lamp.x,ty-.36,lamp.z),vec3(.50,.33,.05),m); if(q<t){ t=q; n=m; al=vec3(.25,.15,.09); }
 q=box(o,d,vec3(xo+(s.z<.5?-1.:1.)*(X-.42),-.45,-D+.24),vec3(.40,.97,.22),m); if(q<t){ t=q; n=m; vec3 z=o+d*q; al=vec3(.34,.20,.12)*(.55+.45*step(.025,abs(fract(z.y*1.25+.2)-.5))*step(.02,abs(z.x-xo-(s.z<.5?-1.:1.)*(X-.42)))); }
 p=o+d*t; vec3 L=lamp-p; float r=length(L); vec3 w3=vec3(X-abs(p.x-xo),min(p.y-F,C-p.y),p.z+D); vec3 ao=1.-.55*exp(-max(w3,0.)*4.5); float e=(1.9*(.30+.70*sat(dot(n,L/r)))/(r*r+.36)+.09)*ao.x*ao.y*ao.z; vec3 c=al*e*mix(vec3(1.,.80,.62),vec3(1),sat(e));
 float tl=max(dot(lamp-o,d),0.); float g=length(o+d*tl-lamp),hid=step(tl,t+.05); c+=hid*(vec3(1.,.84,.60)*4.6*smoothstep(.125,.03,g)+vec3(1.,.70,.40)*.055/(g*g+.035)); return c; }
void main(){
#ifdef REFLECT
 if(vP.y<uClipY) discard;
#endif
 vec3 V=cameraPosition-vP; float vd=length(V); V/=vd; float sd=vX.y; bool clock=sd>1.5; vec4 s=fract(vec4(sd*7.13+.11,sd*31.7+.37,sd*97.1+.71,sd*233.3+.53)); vec3 N=normalize(vN),T=normalize(vT),B=cross(N,T); vec2 u=vUv; vec3 c;
 if(clock){ float r=length(u); if(r>1.02) discard; { float a=atan(u.y,u.x); float body=1.-.30*r*r+.05*sin(a*12.)*smoothstep(.75,.95,r); vec3 milk=vec3(.80,.83,.80); c=milk*(uMoonCol*.42*sat(dot(N,uMoonDir)+.25)+uSkyCol*.6)*body*.55+milk*vC*vec3(1.05,1.25,1.7)*vL*(1.15*body+.45*exp(-r*r*5.)); } outColor=vec4(applyFog(c,vP),1.); return; }
 float face=dot(N,V); vec3 dark=vec3(.010,.014,.022);
#ifdef REFLECT
 c=mix(dark+uSkyCol*.25,vC*1.2,vL);
#else
 float lod=smoothstep(26.,44.,vd); vec3 lit=vC*vec3(1.30,1.22,1.05)*(.70+.60*exp(-dot(u,u)*1.4))*(.60+.65*s.x);
 if(vL>.001&&lod<1.){ vec3 d=-vec3(dot(V,T),dot(V,B),max(dot(V,N),.03)); d+=vec3(.0011,.0007,.0013)*sign(d+1e-6); vec3 o=vec3(u*.5*vX.zw,0.); vec3 r=room(o,d,s,.5*vX.z,.5*vX.w);
  vec3 cp=o+d*(.07/max(-d.z,.05)); vec2 q=cp.xy/(.5*vX.zw); float drawn=s.z>.72?.10:mix(.52,.80,s.x),ed=drawn+.10*sin(q.y*2.2+1.)*step(.3,drawn)+.02*sin(q.y*9.),cu=smoothstep(ed-.012,ed+.012,abs(q.x)),fold=.5+.5*sin(cp.x*74.+1.6*sin(cp.y*2.6+s.w*6.));     // curtains hang between the lamp and the glass and glow
  vec3 cc=s.y<.45?vec3(.88,.83,.74):s.y<.65?vec3(.80,.42,.32):s.y<.85?vec3(.58,.64,.62):vec3(.82,.66,.52); vec3 cl=cc*(.30+.62*fold*fold)*(.65+.55*exp(-dot(q-vec2(0.,.2),q-vec2(0.,.2))*.9))*mix(1.,.72,smoothstep(.0,-1.,q.y)); r=mix(r,cl,cu*.96);
  if(s.w>.55&&s.z<=.72){ float v=smoothstep(-.01,.01,q.y-.70+.05*abs(sin(cp.x*24.))); r=mix(r,cc*(.55+.4*fold),v*.95); }
  r*=vC*vec3(1.35,1.40,1.35); lit=mix(r*1.35*(.75+.45*s.x),lit,lod); }
 vec3 Nw=normalize(N+.010*(T*sin(vP.y*11.+sd*60.+sin(vP.x*7.+vP.z*7.))+B*sin((vP.x+vP.z)*9.+sd*90.))),R=reflect(-V,Nw); float F=.045+.95*pow(1.-sat(face),5.); vec3 sky=nightSky(vec3(R.x,max(R.y,.0),R.z),.12);
 vec2 e=1.-abs(u); float dust=.35*exp(-min(e.x*vX.z,e.y*vX.w)*13.); c=mix(dark*(1.+2.*dust),lit*(1.-.35*dust),vL)*(1.-F)+sky*F*mix(1.6,1.,sat(vL))+uSkyCol*dust*.16; c+=vec3(.5)*lanternDiffuse(vP,N,.0)*.05; vec3 H=uLan.xyz-vP; float hd=length(H); c+=uLanC*lampAtt(hd,uLan.w)*ggx(Nw,V,H/max(hd,1e-3),.12)*.6;
#endif
 outColor=vec4(applyFog(c,vP),1.); }`;

export const BULB_VERT = /* glsl */`
in vec4 normal8; in vec4 gx; in vec4 aC; uniform float uPix; out vec3 vP; out vec3 vN; flat out vec4 vC4; flat out vec3 vCol; flat out vec3 vS;
void main(){ int g=int(gx.x+.5); float t=uGT[g]-gx.y*.14,l=0.; if(uGT[g]>=900.) l=uGL[g]; else if(uGT[g]>=0.) l=smoothstep(0.,.55,t)*(1.+.7*exp(-max(t,0.)*3.6)*step(0.,t)*smoothstep(0.,.25,t));
 float ph=gx.y*2.37+aC.x*1.7+aC.z; l*=.94+.06*sin(uTime*8.3+ph)*sin(uTime*3.1+ph*1.7)+.04*sin(uTime*13.7+ph*2.); vCol=uGCol[g]; vC4=aC; vN=normal8.xyz;
 vec3 q=(modelMatrix*vec4(aC.xyz,1.)).xyz; float d=distance(cameraPosition,q),big=max(1.,d*uPix*1.05/aC.w); vS=vec3(l,gx.z,1./mix(1.,big*big,.55)); vP=q+(position-aC.xyz)*big; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
export const BULB_FRAG = ENV + /* glsl */`
in vec3 vP; in vec3 vN; flat in vec4 vC4; flat in vec3 vCol; flat in vec3 vS;
void main(){
#ifdef REFLECT
 if(vP.y<uClipY) discard;
#endif
 vec3 V=normalize(cameraPosition-vP),N=normalize(vN); if(dot(N,V)<0.) N=-N; float nv=sat(dot(N,V)),l=vS.x,R=vC4.w; bool lens=vS.y>1.5; vec3 off=vec3(.045,.046,.045)*(uSkyCol*2.2+uMoonCol*.35*sat(dot(N,uMoonDir)))+.02*uSkyCol; vec3 c;
 if(lens){ float y=(vP.y-vC4.y)/max(R,.1),rib=.5+.5*cos(y*42.); vec3 g=vec3(.16,.22,.24)*(.4+.6*rib); c=g*(uSkyCol*3.+uMoonCol*.3)+nightSky(reflect(-V,N),.1)*(.05+.6*pow(1.-nv,3.)); c+=l*(vec3(1.,.80,.48)*(1.2+2.4*rib)*(.4+nv)+vec3(1.,.88,.62)*9.*exp(-y*y*7.)*pow(nv,3.)); }
 else {
  // the flame stands on the axis of the glass: meet the view ray with the upright plane through it that faces the camera
  vec3 f=normalize(vec3(cameraPosition.x-vC4.x,0.,cameraPosition.z-vC4.z)+1e-5),D=-V; float t=dot(vC4.xyz-vP,f)/min(dot(D,f),-.08); vec3 q=vP+D*t-vC4.xyz; vec2 p=vec2(dot(q,vec3(f.z,0.,-f.x)),q.y)/R; float w=sin(uTime*6.1+vC4.x*9.+vC4.z*5.)*.10; p.x-=w*max(p.y+.5,0.)*.45; p.y+=.35;
  float yy=sat(p.y*.80),rad=.60*sqrt(yy)*pow(1.-yy,.95)+.001,fl=smoothstep(rad,rad*.30,abs(p.x))*step(0.,p.y)*step(p.y,1.25); vec2 hq=p*vec2(1.,.80)-vec2(0.,.34); float halo=exp(-dot(hq,hq)*1.9);
  vec3 hot=mix(vec3(1.,.46,.11),vec3(1.,.84,.55),fl*(1.-.35*yy)); vec3 body=vCol*vec3(1.,.96,.80)*(.50+1.55*halo)*(.70+.30*nv); c=mix(off,body+hot*fl*8.,min(l,1.2)); float F=.04+.8*pow(1.-nv,4.); c+=nightSky(reflect(-V,N),.12)*F*mix(.9,.35,sat(l)); }
 outColor=vec4(applyFog(c*mix(1.,vS.z,sat(l)),vP),1.); }`;
