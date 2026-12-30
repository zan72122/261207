import * as THREE from 'three';import {G} from './lib.js';import {okl,sc,mixA} from './color.js';
// 空は正距円筒の一枚に描いてから貼る。時刻が動いている間だけ描き直す。映りこみにも同じ絵を使う
const K=(o)=>o;
const dir=(az,el)=>{const a=az*Math.PI/180,e=el*Math.PI/180;return[Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)]};
export const TOD=[
  K({sun:dir(-52,38),sunC:sc(okl(.93,.075,78),3.3),zen:okl(.56,.125,250),hor:okl(.89,.05,215),low:okl(.90,.07,85),cl:okl(.97,.02,85),cs:okl(.74,.04,265),ambU:sc(okl(.80,.055,240),.92),ambD:sc(okl(.66,.06,105),.45),fog:okl(.86,.04,215),ex:1.0,star:0,cov:.50}),
  K({sun:dir(-18,58),sunC:sc(okl(.96,.045,88),3.7),zen:okl(.53,.14,252),hor:okl(.86,.055,225),low:okl(.90,.04,200),cl:okl(.98,.012,90),cs:okl(.76,.035,255),ambU:sc(okl(.82,.055,242),1.0),ambD:sc(okl(.68,.07,115),.48),fog:okl(.85,.045,225),ex:.95,star:0,cov:.46}),
  K({sun:dir(62,17),sunC:sc(okl(.82,.15,58),3.5),zen:okl(.50,.10,285),hor:okl(.80,.13,55),low:okl(.84,.14,70),cl:okl(.88,.11,48),cs:okl(.58,.10,330),ambU:sc(okl(.68,.075,315),.85),ambD:sc(okl(.60,.09,55),.42),fog:okl(.77,.10,50),ex:1.05,star:0,cov:.56}),
  K({sun:dir(-38,44),sunC:sc(okl(.80,.06,250),.85),zen:okl(.19,.075,275),hor:okl(.37,.085,265),low:okl(.40,.08,240),cl:okl(.42,.05,265),cs:okl(.24,.06,280),ambU:sc(okl(.46,.085,268),.62),ambD:sc(okl(.36,.05,250),.32),fog:okl(.33,.075,262),ex:1.35,star:1,cov:.42}),
  K({sun:dir(-78,14),sunC:sc(okl(.86,.12,62),3.4),zen:okl(.60,.10,262),hor:okl(.88,.09,60),low:okl(.90,.11,78),cl:okl(.94,.07,42),cs:okl(.70,.085,340),ambU:sc(okl(.77,.06,300),.92),ambD:sc(okl(.66,.08,70),.46),fog:okl(.86,.075,55),ex:1.0,star:.25,cov:.52}),
];
const lerp=(a,b,t)=>a+(b-a)*t;
export class Sky{
  constructor(r){this.r=r;this.rt=new THREE.WebGLRenderTarget(1024,512,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,depthBuffer:false});
    G.uSky.value=this.rt.texture;this.t=0;this.goal=0;this.last=-9;this.drift=0;
    const u=this.u={zen:{value:new THREE.Vector3()},hor:{value:new THREE.Vector3()},low:{value:new THREE.Vector3()},cl:{value:new THREE.Vector3()},cs:{value:new THREE.Vector3()},sun:{value:new THREE.Vector3()},sunC:{value:new THREE.Vector3()},star:{value:0},cov:{value:.5},drift:{value:0}};
    this.scene=new THREE.Scene();this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:/*glsl*/`
varying vec2 v;uniform vec3 zen,hor,low,cl,cs,sun,sunC;uniform float star,cov,drift;
float h(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.07+vec3(3.1,1.7,5.3);a*=.5;}return s;}
float dens(vec3 d){vec3 q=d/(abs(d.y)+.26);vec3 p=vec3(q.x*1.25+drift,d.y*1.6,q.z*1.25);float w=fb(p*.8+4.);float f=fb(p*1.35+w*1.1);return smoothstep(cov,cov+.26,f)*smoothstep(-.02,.13,d.y);}
void main(){float a=(v.x-.5)*6.2831853,e=(v.y-.5)*3.14159265;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));
 float y=max(d.y,0.);vec3 c=mix(hor,zen,1.-pow(1.-y,2.6));float sd=max(dot(d,sun),0.);c=mix(c,low,exp(-y*7.)*.55*(.45+.55*sd));
 c+=sunC*(pow(sd,6.)*.018+pow(sd,48.)*.06);
 if(star>0.){vec3 g=d*150.;vec3 i=floor(g);float r=h(i);vec3 o=fract(g)-.5;float s=smoothstep(.32,.0,length(o))*step(.984,r);c+=star*s*(1.+3.*fract(r*91.))*vec3(.85,.9,1.)*smoothstep(.0,.25,d.y);
  float mw=exp(-pow(dot(d,normalize(vec3(.55,.45,-.7)))*3.2,2.));c+=star*mw*fb(d*5.)*vec3(.10,.10,.17)*smoothstep(0.,.3,d.y);}
 float k=dens(d);if(k>.001){float k2=dens(normalize(d+sun*.10+vec3(0,.02,0)));float lit=exp(-k2*1.9);vec3 cc=mix(cs,cl,lit)+sunC*pow(sd,5.)*.10*lit*(1.-k*.6);c=mix(c,cc,k*.93);}
 c+=sunC*(smoothstep(.99935,.99965,sd)*9.+pow(sd,900.)*1.2)*(1.-k);
 if(d.y<0.)c=mix(c,hor*.55,min(1.,-d.y*6.));
 gl_FragColor=vec4(c,1.);}`})));
    // 空のドーム
    this.dome=new THREE.Mesh(new THREE.SphereGeometry(300,48,24),new THREE.ShaderMaterial({uniforms:{uSky:G.uSky},side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader:'varying vec3 d;uniform sampler2D uSky;void main(){vec3 e=normalize(d);gl_FragColor=vec4(textureLod(uSky,vec2(atan(e.z,e.x)/6.2831853+.5,asin(e.y)/3.14159265+.5),0.).rgb,1.);}'}));
    this.dome.frustumCulled=false;this.dome.renderOrder=-10}
  set(t){this.t=this.goal=t}
  update(dt){
    this.t+=(this.goal-this.t)*(1-Math.exp(-dt*.55));if(Math.abs(this.goal-this.t)<.002)this.t=this.goal;
    this.drift+=dt*.004;if(Math.abs(this.t-this.last)<.004&&Math.abs(this.drift-this.u.drift.value)<.012)return;
    const i=Math.min(TOD.length-2,Math.floor(this.t)),f=this.t-i,A=TOD[i],B=TOD[i+1],u=this.u,m=(k)=>mixA(A[k],B[k],f);
    for(const k of['zen','hor','low','cl','cs'])u[k].value.set(...m(k));
    const s=new THREE.Vector3(...m('sun')).normalize();u.sun.value.copy(s);u.sunC.value.set(...m('sunC'));u.star.value=lerp(A.star,B.star,f);u.cov.value=lerp(A.cov,B.cov,f);u.drift.value=this.drift;
    G.uSunD.value.copy(s);G.uSunC.value.set(...m('sunC'));G.uAmbU.value.set(...m('ambU'));G.uAmbD.value.set(...m('ambD'));G.uFogC.value.set(...m('fog'));this.ex=lerp(A.ex,B.ex,f);this.last=this.t;
    const o=this.r.getRenderTarget();this.r.setRenderTarget(this.rt);this.r.render(this.scene,this.cam);this.r.setRenderTarget(o);this.moved=true}
}
