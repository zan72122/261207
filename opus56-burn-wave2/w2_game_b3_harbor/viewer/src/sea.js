// sea.js — 空・遠景(岸と山)・海面。海は水面で折り返した低解像度の絵を、波でゆらして映す
import * as THREE from 'three';
import { mat, U } from './glsl.js';
export const skyMesh = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), mat({ vs: `out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww*vec4(1.,1.,.999999,1.);}`, fs: `in vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=sky(vec3(d.xy,max(d.z,-.02)));oC=vec4(c,1.);}`, opts: { side: THREE.DoubleSide, depthWrite: false } })); m.frustumCulled = false; m.renderOrder = 9; return m; };
export const FU = { tPA: { value: null }, tPAL: { value: null }, tPB: { value: null }, tPBL: { value: null }, uVA: { value: new THREE.Vector3() }, uVB: { value: new THREE.Vector3() }, uMixB: { value: 0 }, uFarL: { value: .2 }, uHasP: { value: 0 }, uFire: { value: new THREE.Vector4(0, 0, 0, 0) } };
export const farMat = () => mat({
  vs: /* glsl */`in vec3 _n;in vec4 color;in vec2 _s;out vec3 vP,vN;out vec4 vC;out vec2 vS;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=_n;vC=color;vS=_s;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fs: /* glsl */`in vec3 vP,vN;in vec4 vC;in vec2 vS;uniform sampler2D tPA,tPAL,tPB,tPBL;uniform vec3 uVA,uVB;uniform float uMixB,uFarL,uHasP;uniform vec4 uFire;
vec2 puv(vec3 d,vec2 r){float a=degrees(atan(d.x,d.y)),e=degrees(asin(clamp(d.z,-1.,1.))),k=(360.-r.y+r.x)*.5;if(a>r.y+k)a-=360.;if(a<r.x-k)a+=360.;float u=a<r.x?.1-(r.x-a)/k*.1:a>r.y?.9+(a-r.y)/k*.1:.1+(a-r.x)/(r.y-r.x)*.8;return vec2(u,1.-(e+13.)/38.);}
vec3 dec(sampler2D t,vec2 u,float l,float k){vec3 c=textureLod(t,u,l).rgb;return c*c*c*k;}
void main(){if(uClip>.5&&vP.z<.02)discard;float fw=length(fwidth(vP));vec3 da=vP-uVA,db=vP-uVB;float la=log2(max(fw/length(da)*57.3*27.3,1.)),lb=log2(max(fw/length(db)*57.3*19.5,1.));vec2 ua=puv(normalize(da),vec2(-75.,75.)),ub=puv(normalize(db),vec2(-80.,130.));
 float wa=vS.x*vS.x*(1.-uMixB)+vS.x*.02,wb=vS.y*vS.y*uMixB+vS.y*.02;float s=wa+wb;vec3 n=normalize(vN+vec3(0.,0.,1e-3));vec3 a=vC.rgb*vC.rgb;vec3 fb=a*irr(n)/PI*(.25+.75*vC.a)*.9;vec3 c=fb;
 if(uHasP>.5&&s>.001){vec3 ea=dec(tPA,ua,la,1.6),eb=dec(tPB,ub,lb,1.6),ga=dec(tPAL,ua,la*.8,14.),gb=dec(tPBL,ub,lb*.8,14.);vec3 p=(ea*wa+eb*wb)/s*uAmb,q=(ga*wa+gb*wb)/s;c=mix(fb,p,smoothstep(0.,.03,s));float tw=.92+.16*h31(floor(vP*.12))*sin(uTime*(1.+h31(floor(vP*.12)+4.)*2.)+vP.x);c+=q*uFarL*tw*smoothstep(0.,.05,s);}
 c+=beam(vP,n)*a/PI*1.3;vec2 k=vP.xy-uFire.xy;c+=vec3(1.4,.85,.4)*uFire.w*exp(-abs(length(k)-uFire.z)/60.)*a;oC=vec4(uHasP>.5?mix(c,uFogC*uAmb,.0):haze(c,vP),1.);}` });
export class Sea {
  constructor() {
    this.cam = new THREE.PerspectiveCamera(); this.rt = null; this.M = new THREE.Matrix4(); const S = this.S = { tR: { value: null }, uRM: { value: this.M }, uWake: { value: Array.from({ length: 24 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uWakeN: { value: 0 }, uShipP: { value: new THREE.Vector4(0, 0, 0, 0) }, uShipD: { value: new THREE.Vector2(1, 0) } };
    const g = new THREE.PlaneGeometry(1, 1, 60, 60), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = p.getY(i) * 2; p.setXYZ(i, Math.sign(x) * Math.abs(x) ** 3 * 9000 - 40, Math.sign(y) * Math.abs(y) ** 3 * 9000 + 330, 0); }
    this.mesh = new THREE.Mesh(g, mat({ vs: /* glsl */`out vec3 vP;out vec4 vR;uniform mat4 uRM;void main(){vP=position;vR=uRM*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z+=7e-7*gl_Position.w;}`, uniforms: S, fs: /* glsl */`in vec3 vP;in vec4 vR;uniform sampler2D tR;uniform vec4 uWake[24];uniform int uWakeN;uniform vec4 uShipP;uniform vec2 uShipD;
void main(){vec3 V=uCam-vP;float d=length(V);V/=d;vec2 p=vP.xy;float t=uTime;vec2 g=(texture(tNoise,p*.021+vec2(t*.006,t*.004)).gb-.5)*.55+(texture(tNoise,p*.083+vec2(-t*.013,t*.011)).gb-.5)*.55;float f=1./(1.+d*.004);g+=(texture(tNoise,p*.31+vec2(t*.05,-t*.04)).gb-.5)*.5*f;
 float wk=0.,gl=0.;for(int i=0;i<uWakeN;i++){vec4 w=uWake[i];vec2 q=p-w.xy;float r=2.+w.z*1.1;gl+=exp(-dot(q,q)/(r*r)*1.6)*w.w;wk+=exp(-abs(length(q)-w.z*1.6)/1.1)*w.w*.4;}
 g*=1.+wk*1.5;vec3 n=normalize(vec3(-g*.16*(.45+.55*f),1.));vec2 uv=vR.xy/vR.w*.5+.5;vec2 o=vec2(g.x*.018,g.y*.050)*(.35+.65*f);vec3 r=vec3(0.);float ws=0.;for(int i=0;i<5;i++){float k=float(i)-2.;float w=exp(-k*k*.28);vec2 q=uv+o+vec2(g.y*.004*k,k*.0085*(.5+.5*f)+abs(g.x)*.006*k);r+=texture(tR,clamp(q,vec2(.002),vec2(.998))).rgb*w;ws+=w;}r/=ws;
 float nv=sat(dot(n,V));float F=.024+.976*pow(1.-nv,5.);F=mix(F,.62,.35*(1.-f));vec3 deep=vec3(.010,.024,.040)*uAmb+irr(vec3(0.,0.,1.))*vec3(.012,.020,.024);vec3 c=mix(deep,r,F);
 c+=beam(vP,vec3(0.,0.,1.))*(.05+.35*pow(sat(n.x*.5+n.y*.5+.55),6.));c+=(vec3(1.9,1.12,.42)*gl+vec3(.45,.55,.75)*gl*wk)*(.55+.7*texture(tNoise,p*.6+t*.05).r);
 if(uCrack.w>.001){float dd=distance(p,uCrack.xy);c+=vec3(1.1,.72,.36)*exp(-pow((dd-uCrack.z)/5.,2.))*uCrack.w*.5;}
 oC=vec4(haze(c,vP),1.);}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
  size(w, h) { this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, samples: 0 }); this.S.tR.value = this.rt.texture; }
  reflect(R, scene, cam) { // 水面 z=0 で折り返したカメラ
    const c = this.cam; c.projectionMatrix.copy(cam.projectionMatrix); const m = new THREE.Matrix4().makeScale(1, 1, -1); c.matrixWorld.multiplyMatrices(m, cam.matrixWorld); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c.layers.set(1);
    this.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const e = this.M.elements; // 映り込みの絵は、本来の画面と同じ場所で読む(上下はそのまま)
    U.uClip.value = 1; const s = U.uCam.value.clone(); U.uCam.value.setFromMatrixPosition(c.matrixWorld); this.mesh.visible = false; R.setRenderTarget(this.rt); R.clear(); R.render(scene, c); this.mesh.visible = true; U.uClip.value = 0; U.uCam.value.copy(s);
  }
}
