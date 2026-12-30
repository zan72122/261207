// falls.js — the rainbow falls as a volume: three veils at different depths, falling heads of water, spray
import * as THREE from 'three';
import {U,GLSL,PALG,Rng,gok,layer,V} from './core.js';
import {FALL} from './world.js';
const FV=`vec3 fallP(float u,float t,float lay){ // u across, t = 0 lip .. 1 pool
 float x=${FALL.x.toFixed(2)}+(u-.5)*${FALL.w.toFixed(2)}*(1.+.10*t);float fy=t*${(FALL.top+.25).toFixed(2)};float z=${(FALL.z-.35).toFixed(2)}+.55*sqrt(t)+.95*t+lay*(.12+.42*t);
 float y=${(FALL.top+.12).toFixed(2)}-fy+.10*exp(-t*30.);z-=.9*exp(-t*38.);return vec3(x,y,z);}`;
export function buildFalls(scene,pipe){const grp=new THREE.Group();const uHit={value:new THREE.Vector4(0,0,-9,0)};
  for(let k=0;k<3;k++){const g=new THREE.PlaneGeometry(1,1,72,64);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:k===0,side:THREE.DoubleSide,uniforms:{...U,uL:{value:k},uHit},
    vertexShader:`varying vec2 vU;varying vec3 vW,vN;uniform float uL;${GLSL}${FV}
     float bulge(float u,float t){float s=pow(t,.62);float a=n3(vec3(u*5.+uL*7.,s*3.2-uT*1.25,uL*3.+uT*.1)),b=n3(vec3(u*13.+uL*3.,s*6.-uT*2.1,uL*5.));return (a*.55+b*.22)*(.15+1.*t);}
     void main(){float u=uv.x,t=1.-uv.y;t=t*t*.35+t*.65;vU=vec2(u,t);vec3 p=fallP(u,t,uL);float h=bulge(u,t);float e=.012;float hu=bulge(u+e,t),ht=bulge(u,t+e);p.z+=h;p.x+=.18*t*n3(vec3(u*4.,t*2.-uT*.7,uL+9.));vN=normalize(vec3(-(hu-h)/(e*9.),(ht-h)/(e*10.8)+.10,1.));vW=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader:`precision highp float;varying vec2 vU;varying vec3 vW,vN;uniform float uL;uniform vec4 uHit;${GLSL}${PALG}
     void main(){float u=vU.x,t=vU.y,s=pow(t,.60);float x=u*9.;
      float a=n3(vec3(x*2.1+uL*5.,s*2.4-uT*1.35,uL*2.)),b=n3(vec3(x*6.3+uL*3.,s*3.6-uT*1.9,uL*4.+3.)),c=n3(vec3(x*17.,s*7.-uT*3.1,uL*6.+7.));float st=.5+.55*a+.38*b+.22*c;
      float lump=n3(vec3(x*2.8+3.*uL,s*4.6-uT*1.55,uL*9.))+.45*n3(vec3(x*7.,s*9.-uT*2.4,uL+1.));
      vec3 col=mix(fallsCol(u+.018*a),vec3(.93,.97,1.),.24+.10*smoothstep(.5,1.,t));float br=dot(uBand[0]+uBand[1]+uBand[2]+uBand[3]+uBand[4]+uBand[5]+uBand[6],1.)/7.;
      vec3 N=normalize(vN);float nl=max(0.,dot(N,uSun))*.75+.25;float thin=smoothstep(.25,.95,st);vec3 lit=col*(uSunE*.105*nl+vec3(1.22,1.30,1.42)*mix(1.28,1.0,uDay));
      lit+=mix(col,vec3(1.),.45)*uSunE*.13*smoothstep(.22,.70,lump)*nl; // bright falling heads
      lit*=mix(.70,1.12,thin);
      float al=uL<.5?mix(.80,1.,thin):smoothstep(uL<1.5?.42:.54,uL<1.5?.86:1.0,st+.20*lump)*(uL<1.5?.85:.75);
      float edge=smoothstep(0.,.035,u+.012*b)*smoothstep(1.,.965,u+.012*a);al*=edge;al*=smoothstep(-.002,.02,t+(uL<.5?.1:0.));
      if(uL<.5){float gap=smoothstep(.05,-.28,a+.5*b)*smoothstep(.04,.3,t)*(1.-.6*t);al*=1.-.80*gap;}
      al=mix(al,al*.55,smoothstep(.80,1.,t));
      vec2 hd=vec2(vW.x-uHit.x,vW.y-uHit.y);float hr=uT-uHit.z;if(hr<2.2){float rr=length(hd)-hr*4.2;float g=exp(-rr*rr*3.)*exp(-hr*1.6)*uHit.w;lit+=mix(col,vec3(1.),.4)*g*5.;al=max(al,g*.7);}
      gl_FragColor=vec4(lit,al);}`});
    const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=k;layer(q,true);grp.add(q);}
  // falling heads: teardrops of white water that detach at the lip and stretch as they fall
  {const N=300,b=new THREE.SphereGeometry(1,10,8),p=b.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),w=y>0?1-.72*Math.pow(y,.8):1;p.setX(i,p.getX(i)*w);p.setZ(i,p.getZ(i)*w);}b.computeVertexNormals();const g=new THREE.InstancedBufferGeometry();g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.normal=b.attributes.normal;const r=new Rng(3),A=[];for(let i=0;i<N;i++)A.push(r.f(.02,.98),r.n(),r.f(.5,1.3),r.f(.2,2.4));g.setAttribute('aI',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.instanceCount=N;
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U},vertexShader:`attribute vec4 aI;varying vec3 vN,vV;varying float vA,vU;${GLSL}${FV}void main(){float f=fract(aI.y+uT*.42*(.85+.3*fract(aI.y*7.3)));float t=f*f*.75+f*.25;vec3 c=fallP(aI.x,t,aI.w);float s=aI.z*(.085+.125*f);vec3 p=position*vec3(s,s*(2.0+5.2*f),s*.8);p.x+=.1*n3(position*2.+aI.xyz*9.);vec3 w=c+p;vN=normalize(normal/vec3(1.,2.0+5.2*f,.8));vV=cameraPosition-w;vU=aI.x;vA=smoothstep(0.,.12,f)*smoothstep(1.,.82,f);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`precision highp float;varying vec3 vN,vV;varying float vA,vU;${GLSL}${PALG}void main(){float k=abs(dot(normalize(vN),normalize(vV)));vec3 c=mix(fallsCol(vU),vec3(.97,.98,1.),.48);vec3 l=c*(uSunE*.135*(max(0.,dot(normalize(vN),uSun))*.7+.3)+vec3(1.25,1.32,1.42)*1.05);gl_FragColor=vec4(l,smoothstep(.05,1.,k)*.66*vA);}`});const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=4;layer(q,true,false);grp.add(q);}
  // spray thrown up from the plunge
  {const N=420,b=new THREE.IcosahedronGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.normal=b.attributes.normal;const r=new Rng(8),A=[];for(let i=0;i<N;i++)A.push(r.n(),r.n(),r.n(),r.n());g.setAttribute('aI',new THREE.InstancedBufferAttribute(new Float32Array(A),4));g.instanceCount=N;
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U},vertexShader:`attribute vec4 aI;varying vec3 vN,vV;varying float vA,vU;${GLSL}void main(){float T=1.1+.8*aI.y;float f=fract(aI.z+uT/T);float ph=floor(aI.z+uT/T);float h=fract(sin(ph*12.9+aI.x*78.)*437.5);float u=fract(aI.x+h);vec3 v=vec3((aI.w-.5)*2.2,3.0+3.4*h*aI.y,1.2+2.4*fract(h*7.));float tt=f*T;vec3 c=vec3(-3.+(u-.5)*10.,.05,-17.6)+v*tt-vec3(0.,4.9*tt*tt*.85,0.);float s=(.018+.045*aI.y*aI.y)*(1.-.4*f);vec3 w=c+position*s;vN=normal;vV=cameraPosition-w;vU=u;vA=smoothstep(0.,.05,f)*smoothstep(1.,.75,f);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`precision highp float;varying vec3 vN,vV;varying float vA,vU;${GLSL}${PALG}void main(){vec3 N=normalize(vN);vec3 c=mix(fallsCol(vU),vec3(.97,.98,1.),.45);float sp=pow(max(0.,dot(reflect(-normalize(vV),N),uSun)),20.);gl_FragColor=vec4(c*2.0+uSunE*sp*.4,vA*.8);}`});const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=6;layer(q,true,false);grp.add(q);}
  scene.add(grp);return {grp,uHit};}
