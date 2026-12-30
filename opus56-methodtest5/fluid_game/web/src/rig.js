// a skeleton: every bone turns about its joint in the pose the mesh was built in; children follow
import * as THREE from 'three';
const Q=THREE.Quaternion,V3=THREE.Vector3,_m=new THREE.Matrix4(),_t=new V3(),_v=new V3();
export const X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1);
export class Rig{constructor(joint,parent){this.n=joint.length;this.j=joint.map(a=>new V3(...a));this.p=parent;this.q=joint.map(()=>new Q());this.off=joint.map(()=>new V3());this.s=joint.map(()=>1);this.M=joint.map(()=>new THREE.Matrix4());this.u=new Float32Array(this.n*16);}
 // rotation x, y, z in degrees-free radians, applied z first, then y, then x
 rot(i,x,y=0,z=0){this.q[i].setFromEuler(new THREE.Euler(x,y,z,'XYZ'));return this.q[i];}
 solve(){for(let i=0;i<this.n;i++){const s=this.s[i],m=this.M[i],j=this.j[i];_m.makeRotationFromQuaternion(this.q[i]);if(s!==1)_m.scale(_v.set(s,s,s));_t.copy(j).applyMatrix4(_m);const o=this.off[i];_m.elements[12]=j.x-_t.x+o.x;_m.elements[13]=j.y-_t.y+o.y;_m.elements[14]=j.z-_t.z+o.z;if(this.p[i]>=0)m.multiplyMatrices(this.M[this.p[i]],_m);else m.copy(_m);m.toArray(this.u,i*16);}return this;}
 at(i,p,out=new V3()){return out.set(...p).applyMatrix4(this.M[i]);}
}
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
