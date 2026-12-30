// 姫：骨 13 本・表情・視線・まばたき・呼吸。髪と衣装は、風の中で解いた動きを焼いた物を骨の動きに重ねる
import*as T from'three';import{shader,depthFrag,u}from'./engine.js';import*as K from'./skin.js';import{dress}from'./cloth.js';import{hair}from'./hair.js';
const A=(a,n,norm=false)=>new T.BufferAttribute(a,n,norm);
export class Princess{
  constructor(eng,D,{yaw=-104,pos=[0,0,0]}={}){this.eng=eng;this.D=D;const M=this.M=D.meta;this.root=new T.Matrix4().makeRotationY(yaw*Math.PI/180).setPosition(...pos);this.nb=M.bones.length;this.bm=M.bones.map(()=>new T.Matrix4());this.rot=M.bones.map(()=>new T.Quaternion());
    const U=this.U={uB:{value:this.bm},uMo:{value:new T.Vector4()},uMS:{value:M.MS},uFaceL:{value:new T.Vector4(M.eyeR[0][1]-1.5449,M.eyeR[0][0],M.eyeR[0][1],M.mouthR)}};this.items=[];const add=(m,o)=>{const it=eng.add(m,o);m.matrix.copy(this.root);m.matrixWorld.copy(this.root);this.items.push(it);return it};this.add=add;
    // 肌（近くは細かい網）
    this.skin=[0,1].map(k=>{const g=new T.BufferGeometry();const s=''+k;g.setAttribute('position',A(D['sk_p'+s],3));g.setAttribute('aN',A(D['sk_n'+s],4,true));g.setAttribute('aR',A(D['sk_r'+s],4,true));g.setAttribute('aJ',A(D['sk_j'+s],4));g.setAttribute('aW',A(D['sk_w'+s],4,true));g.setAttribute('aM',A(D['sk_m'+s],4,true));['blink','smile','up'].forEach((m,i)=>g.setAttribute('m'+i,A(D['sk_'+m+s],4,true)));g.setIndex(A(D['sk_i'+s],1));return g});
    this.skinM=shader({vert:K.skinV,frag:K.skinF,uniforms:U});this.skinIt=add(new T.Mesh(this.skin[0],this.skinM),{dep:shader({vert:K.skinV,frag:'in vec3 vP,vN,vR;in vec4 vM;in float vA;'+depthFrag,uniforms:U,light:false}),cast:0b1011});
    // 目
    const ge=new T.BufferGeometry(),P=[],I=[],nA=44,nS=64,RL=.455,Rc=.60,zc=Math.sqrt(1-RL*RL)-Math.sqrt(Rc*Rc-RL*RL);for(let i=0;i<=nA;i++){const t=Math.pow(i/nA,1.1)*Math.PI*.72;const r=Math.sin(t);let z=Math.cos(t);if(r<RL&&t<1.2){const c=zc+Math.sqrt(Rc*Rc-r*r);z=Math.max(z,c)}for(let j=0;j<nS;j++){const a=j/nS*2*Math.PI;P.push(r*Math.cos(a),r*Math.sin(a),z)}}for(let i=0;i<nA;i++)for(let j=0;j<nS;j++){const a=i*nS+j,b=i*nS+(j+1)%nS;I.push(a,a+nS,b,b,a+nS,b+nS)}ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setIndex(I);
    this.lid={value:new T.Vector4(.62,0,0,0)};this.eyes=M.eyes.map(e=>{const uu={uE:{value:new T.Matrix4()},uQ:{value:new T.Matrix3()},uLid:this.lid};add(new T.Mesh(ge,shader({vert:K.eyeV,frag:K.eyeF,uniforms:uu})),{dep:shader({vert:K.eyeV,frag:'in vec3 vP,vN,vR;'+depthFrag,uniforms:uu,light:false}),cast:0b1011});return{...e,u:uu,c:new T.Vector3(...e.c)}});
    // まつ毛と眉
    {const g=new T.BufferGeometry();g.setAttribute('position',A(D.fz_p,3));g.setAttribute('aO',A(D.fz_o,4,true));g.setAttribute('aT',A(D.fz_t,4,true));g.setAttribute('aU',A(D.fz_u,4,true));g.setAttribute('aJ',A(D.fz_j,4));g.setAttribute('aW',A(D.fz_w,4,true));g.setAttribute('m0',A(D.fz_blink,4,true));g.setIndex(A(D.fz_i,1));this.fz=add(new T.Mesh(g,shader({vert:K.fzV,frag:K.fzF,uniforms:U})),{dep:shader({vert:K.fzV,frag:'in vec3 vP,vT,vN;in vec3 vU;'+depthFrag,uniforms:U,light:false}),cast:0b1001})}
    this.gaze=new T.Vector3(-3,3,1);this.st={yaw:0,pitch:0,blink:0,next:2,arm:0,armT:0};this.ext=[];if(D.meta.cloth)dress(this);if(D.meta.hair)hair(this);this.pose(0)}
  world(p){return new T.Vector3(...p).applyMatrix4(this.root)}
  bone(name){return this.M.bones.findIndex(b=>b.name===name)}
  // 骨の回転（世界ではなく体の座標の軸）を積み上げる
  solve(){const b=this.M.bones,m=new T.Matrix4(),t=new T.Matrix4();for(let i=0;i<b.length;i++){const p=b[i].p;m.makeTranslation(...p).multiply(t.makeRotationFromQuaternion(this.rot[i])).multiply(new T.Matrix4().makeTranslation(-p[0],-p[1],-p[2]));if(b[i].parent<0)this.bm[i].copy(m);else this.bm[i].multiplyMatrices(this.bm[b[i].parent],m)}}
  pose(t,dt=1/60){const S=this.st,E=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));const s=Math.sin,br=s(t*1.55),sw=s(t*.43+1),w2=s(t*.71);const R=(n,x,y,z)=>this.rot[this.bone(n)].copy(E(x,y,z));
    R('spine',.004*br+.006*sw,.012*w2,.008*sw);R('chest',-.012*br,.010*s(t*.52),.004*s(t*.9));
    // 視線：目が先に、首があとから
    const inv=new T.Matrix4().copy(this.root).invert();const g=this.gaze.clone().applyMatrix4(inv);const hd=new T.Vector3(...this.M.bones[4].p).add(new T.Vector3(0,.05,.05));const dv=g.sub(hd).normalize();const f=new T.Vector3(0,0,1).applyQuaternion(new T.Quaternion(...this.M.headq));const ty=Math.atan2(dv.x,dv.z)-Math.atan2(f.x,f.z),tp=Math.asin(dv.y)-Math.asin(f.y);const cl=(x,a,b)=>Math.min(b,Math.max(a,x));const fo=this.near?.46:.72,hy=cl(ty*fo,-.52,.56),hp=cl(tp*fo*.86,-.36,.26);const k=1-Math.exp(-dt*2.1);S.yaw+=(hy-S.yaw)*k;S.pitch+=(hp-S.pitch)*k;
    const ny=S.yaw+.012*s(t*.63),np=S.pitch+.010*s(t*.47+2);R('neck',-np*.42,ny*.42,-ny*.06);R('head',-np*.58+.004*br,ny*.58,-ny*.10+.012*s(t*.37));
    const a=S.arm;R('clavL',.0,-.02*a,.006*br+.05*a);R('uarmL',-.10*a+.010*s(t*.8),.04*a+.010*s(t*.6),.10*a+.008*br);R('farmL',-.10*a+.012*s(t*.8+1),0,.05*a);R('handL',.014*s(t*1.1),.01*s(t*.9),.012*s(t*.7));
    R('clavR',0,0,-.006*br);R('uarmR',.014*s(t*.66),0,-.012*s(t*.5));R('farmR',.018*s(t*.7+.6),0,0);R('handR',.03*s(t*.9+2),0,.02*s(t*.8));this.solve();
    // まばたき
    if(t>S.next){S.bt=t;S.next=t+2.2+3.6*Math.abs(Math.sin(t*12.9898)*.999)}const x=(t-(S.bt??-9))/.26;const bl=x<0||x>1?0:x<.35?x/.35:1-(x-.35)/.65;S.blink=this.blinkForce??bl*bl*(3-2*bl);
    const H=this.bm[4],hq=new T.Quaternion().setFromRotationMatrix(H);const hq0=hq.clone().multiply(new T.Quaternion(...this.M.headq));const gm=this.gaze.clone().applyMatrix4(inv);let upv=0;const mid=this.eyes[0].c.clone().add(this.eyes[1].c).multiplyScalar(.5).applyMatrix4(H);
    for(const e of this.eyes){const c=e.c.clone().applyMatrix4(H);let q=gm.clone().sub(c.clone().lerp(mid,.10)).normalize().applyQuaternion(hq0.clone().invert());let y=cl(Math.atan2(q.x,q.z),-.40,.40)+Math.sign(e.c.x)*.030,p=cl(Math.asin(q.y),-.42,.24);y+=.012*s(Math.floor(t*1.7)*7.3);p+=.008*s(Math.floor(t*1.3)*5.1);upv+=p*.5;const eq=hq0.clone().multiply(E(-p,y,0));e.u.uE.value.compose(c,eq,new T.Vector3(e.r,e.r,e.r));e.u.uQ.value.setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromRotationMatrix(this.root).multiply(eq)))}
    this.lid.value.x=.62+upv*.6-S.blink*1.2;const low=cl(-upv*.95+.13,.06,.46);this.U.uMo.value.set(S.blink+low*(1-S.blink),this.smile??.0,cl(upv/.36,0,1)*(1-S.blink)*.75,0);
    for(const f of this.ext)f(t,dt)}
  update(t,dt){this.pose(t,dt);const c=this.eng.cam,d=c.position.distanceTo(this.world(this.M.eyes[0].c));this.skinIt.mesh.geometry=this.skin[d<(u.uPhoto.value||this.photo?6:1.6)?0:1];this.skinIt.sg=()=>this.skin[1];this.fz.on=d<9;if(this.jw)this.jw.on=d<(this.photo?40:14)}
}
