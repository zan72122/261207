// water.js — lagoon surface: true refraction of the scene below, mirror of the scene above, absorption, ripples, foam at the plunge
import * as THREE from 'three';
import {U,GLSL,PALG,NRIP,gok,g3,lightcol,layer,ok} from './core.js';
export const RIPG=`uniform vec4 uRip[${NRIP}];
// slope of every ring that crosses this point: x,z = centre, z = age (s), w = strength
vec2 ripSlope(vec2 p,out float crest){vec2 s=vec2(0.);crest=0.;for(int i=0;i<${NRIP};i++){vec4 r=uRip[i];if(r.z<0.)continue;vec2 d=p-r.xy;float l=length(d),R=r.z*1.55+.03;float x=l-R;if(x>.7||l<1e-3)continue;float w=.20+.035*r.z;float e=exp(-x*x/(w*w*(x<0.?7.:1.6)))*r.w*exp(-r.z*.52);float ph=x*6.2831/(.30+.03*r.z);s+=d/l*(-sin(ph))*e;crest+=max(0.,cos(ph))*e;}return s;}`;
export function buildWater(scene,pipe){const m=new THREE.ShaderMaterial({transparent:false,uniforms:{...U,...pipe.shared},vertexShader:`varying vec3 vW;varying vec4 vM;uniform mat4 uMirM;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;vM=uMirM*vec4(vW.x,0.,vW.z,1.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  fragmentShader:`precision highp float;varying vec3 vW;varying vec4 vM;uniform sampler2D tCol,tMir;uniform highp sampler2D tDep;uniform vec2 uRes;uniform mat4 uIP,uCW;${GLSL}${PALG}${RIPG}
  vec3 wpos(vec2 uv,float d){vec4 p=uIP*vec4(uv*2.-1.,d*2.-1.,1.);p/=p.w;return (uCW*vec4(p.xyz,1.)).xyz;}
  void main(){vec2 uv=gl_FragCoord.xy/uRes;vec3 V=cameraPosition-vW;float dist=length(V);V/=dist;vec2 q=vW.xz;
    float near=1./(1.+dist*.06);vec2 a=texture2D(uCaus,q*.11+vec2(uT*.010,-uT*.007)).gb-.5,b=texture2D(uCaus,q*.27+vec2(-uT*.017,uT*.012)).gb-.5,c=texture2D(uCaus,q*.043+vec2(uT*.004,uT*.005)).gb-.5;
    float pl=exp(-length(vec2((q.x+3.)*.35,q.y+17.))*.42);float cr;vec2 rs=ripSlope(q,cr);vec2 s=(a*.16+b*.10+c*.12)*(1.+pl*4.)*near+rs*.42;vec3 N=normalize(vec3(-s.x,1.,-s.y));
    float d0=texture2D(tDep,uv).r;vec3 w0=wpos(uv,d0);float th0=length(w0-vW);vec2 off=N.xz*vec2(.55,-.55)*clamp(th0*.6,0.,1.)*near*.55;vec2 u1=clamp(uv+off,.002,.998);float d1=texture2D(tDep,u1).r;vec3 w1=wpos(u1,d1);if(w1.y>.02||d1<gl_FragCoord.z){u1=uv;w1=w0;}
    float th=min(length(w1-vW),14.);vec3 bed=texture2D(tCol,u1).rgb;vec3 T=exp(-th*vec3(.62,.115,.150));vec3 sc=mix(${g3(ok(.60,.085,188))},${g3(ok(.50,.075,205))},smoothstep(1.,8.,th));vec3 light=vec3(3.1,3.0,3.05)*(.72+.28*uDay);vec3 body=bed*T+sc*light*(1.-exp(-th*.33))*.62;
    vec2 mu=vM.xy/vM.w+N.xz*vec2(.10,.16);vec3 rf=texture2D(tMir,clamp(mu,.003,.997)).rgb;float ct=clamp(dot(N,V),0.,1.);float F=.022+.978*pow(1.-ct,5.);F=min(F,.82);
    vec3 col=mix(body,rf,F);
    vec3 Hh=normalize(V+uSun);float sp=pow(max(dot(N,Hh),0.),420.)*26.+pow(max(dot(N,Hh),0.),90.)*.22;col+=min(uSunE*sp*.055,vec3(5.))*(.35+.65*smoothstep(14.,3.,dist));
    col+=cr*vec3(.35,.40,.42)*.55*near;
    // froth where the falls land, tinted by the colours that came back
    float fz=smoothstep(-15.6,-18.2,q.y)*(1.-smoothstep(4.2,6.4,abs(q.x+3.)));float fo=n3(vec3(q*1.5,uT*.55))+.6*n3(vec3(q*3.7,uT*.8));col=mix(col,mix(fallsCol((q.x+7.5)/9.),${gok(.95,.02,210)},.55)*2.7,clamp(fz*(.55+.8*fo),0.,.9));
    float sh=smoothstep(.10,.0,w0.y>-.6?th0:1.);col=mix(col,vec3(2.2,2.35,2.35),sh*.35*(.5+.5*n3(vec3(q*4.,uT*.4))));
    gl_FragColor=vec4(col,1.);}`});
  const g=new THREE.PlaneGeometry(260,260,1,1);g.rotateX(-Math.PI/2);const w=new THREE.Mesh(g,m);w.renderOrder=-5;w.frustumCulled=false;layer(w,true,false);scene.add(w);return w;}
