const Garden=(()=>{
  const {group,mesh,enamel,oval,disc,ring,tube,slab,rail,star,texture,shade,batch}=Toy;
  const {GOAL,Z,RACK}=Sorting;
  const T=THREE, pi=Math.PI, cream=0xfff4ce, cocoa=0x46242e;
  const colors=[
    {body:0xf34850, light:0xff7574, deep:0xc22941, inside:0x9b3041, ball:0xff303f},
    {body:0x318df0, light:0x68caff, deep:0x1557b4, inside:0x164894, ball:0x1685ff},
    {body:0xffb61b, light:0xffdc42, deep:0xe58714, inside:0xbf6017, ball:0xffc300}
  ];
  function surface() {
    return texture(1536,1280,(c,w,h)=>{
      const bg=c.createLinearGradient(0,0,0,h);
      bg.addColorStop(0,'#4cbba9');bg.addColorStop(.55,'#83dcc2');bg.addColorStop(1,'#55cbb7');
      c.fillStyle=bg;c.fillRect(0,0,w,h);
      let seed=7731;
      const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
      for(let i=0;i<190000;i++) {
        c.fillStyle=rand()>.5?'#edffff1f':'#08797b12';
        c.fillRect(rand()*w,rand()*h,1+rand()*2,1+rand()*2);
      }
      for(let i=0;i<=20;i++){
        c.beginPath();c.roundRect(24+i*1.75,24+i*1.75,w-48-i*3.5,h-48-i*3.5,120-i);
        c.strokeStyle='rgba(14,87,79,'+(.1-i*.0045)+')';c.lineWidth=10;c.stroke();
      }
      c.strokeStyle='#fffce391';c.lineWidth=5;c.lineCap='round';c.setLineDash([13,15]);
      c.beginPath(); c.roundRect(88,90,w-176,h-180,110);c.stroke();
      c.setLineDash([]);
      c.translate(w/2,h/2);
      for(const sign of [-1,1]) {
        c.save(); c.scale(sign,1);
        for(const [x,y,s] of [[525,76,31],[591,41,13],[548,228,16],[292,351,18],[191,13,11],[104,434,11],[590,321,28],[235,470,11]]) {
          c.save();c.translate(x,y);c.fillStyle='#eeffde78';c.beginPath();
          for(let i=0;i<4;i++) { c.moveTo(0,-s);c.quadraticCurveTo(.16*s,-s*.16,s,0);c.lineTo(0,0);c.rotate(pi/2); }
          c.fill();c.restore();
        }
        c.restore();
      }
      c.strokeStyle='#e1ffda55';c.lineWidth=6;
      for(const r of [155,180]) { c.beginPath();c.arc(0,267,r,0,pi*2);c.stroke(); }
    });
  }
  function tray(scene) {
    const p=group(scene);
    slab(p,0xb7693e,0,-1.19,-.42,15.28,.49,12.98,1.68,.16);
    slab(p,0xf5ab52,0,-.87,-.42,15.42,.42,13.08,1.74,.15);
    slab(p,0xffd888,0,-.56,-.42,15.45,.38,13.12,1.74,.14);
    slab(p,0xb9672b,0,-.23,-.42,14.53,.045,12.23,1.28,.05);
    rail(p,0xffecb4,0,.22,-.42,14.84,12.54,1.47,.232);
    rail(p,0xef9941,0,.095,-.42,14.12,11.82,1.13,.175);
    const map=surface();
    const plane=slab(p,new T.MeshPhongMaterial({map,shininess:4,specular:0x091414}),0,-.04,-.42,14.4,.04,12.1,1.19,0);
    const {uv,position}=plane.geometry.attributes;
    for(let k=0;k<position.count;k++) uv.setXY(k,.5+position.getX(k)/14.4,.5-position.getZ(k)/12.1);
    plane.castShadow=false;
    for(const sign of [-1,1]){
      for(const z of [-4.88,0,4]) {
        const x=7.417*sign;
        disc(p,0xca7f37,x,.43,z,.14,.044);
        oval(p,0xffc34d,x,.46,z,.117,.05,.117);
        star(p,cream,x,.509,z,.078,-pi/2);
      }
    }
    slab(p,0xe49440,0,.005,RACK,10,.1,1.36,.59);
    slab(p,0xc06f3b,0,.108,RACK,9.67,.01,1.07,.50,.02);
    rail(p,0xffdb86,0,.157,RACK,9.95,1.28,.60,.1);
    for (const side of [-1,1]) {
      for(let i=0;i<3;i++) {
        star(p,i===1?cream:0xffda70,side*(5.3+.48*i),.08,RACK+.09*i,i===1?.235:.158,-pi/2);
      }
    }
    batch(p);
  }
  function bin(scene,i) {
    const p=group(scene,0,0,GOAL),c=colors[i],body=group(p);
    const depth=.79;
    shade(p,0,.17,2.81,2.14,.36);
    shade(p,0,.18,2.25,1.69,.43);
    const shell=group(body);shell.scale.z=depth;
    disc(shell,c.inside,0,.24,0,1.68,.34,1.55);
    mesh(shell,new T.CylinderGeometry(1.94,1.65,1.17,56,1,true),c.body,0,.82,0);
    for(let k=0;k<4;k++) ring(shell,k===0?c.deep:c.body,0,.28+k*.29,0,1.60+k*.075,.155);
    ring(shell,c.deep,0,1.34,0,1.91,.158);
    ring(shell,enamel(c.light,0x333333),0,1.52,0,1.93,.185);
    const lining=new T.MeshPhongMaterial({color:c.inside,side:T.DoubleSide});
    mesh(shell,new T.CylinderGeometry(1.82,1.48,1.23,56,1,true),lining,0,.84,0);
    // The tilted base supports the three rows at the same slope as seat().
    const bed=disc(shell,c.inside,0,.825,0,1.68,.062);
    const pos=bed.geometry.attributes.position;
    for (let k=0;k<pos.count;k++) pos.setY(k,pos.getY(k)-.388*pos.getZ(k));
    bed.geometry.computeVertexNormals();
    ring(shell,c.inside,0,1.19,0,1.68,.065);
    ring(shell,c.deep,0,1.414,0,1.732,.087);
    for(let j=0;j<22;j++){
      const a=j*2*pi/22;
      const rib=oval(shell,c.body,Math.cos(a)*1.79,.81,Math.sin(a)*1.79,.096,.62,.096);
      rib.rotation.z=-Math.cos(a)*.24; rib.rotation.x=Math.sin(a)*.24;
    }
    const ears=[];
    for(const s of [-1,1]) {
      const ear=group(p,1.18*s,1.61,-.98);
      ear.rotation.z=-s*.26; ear.rotation.x=-.34;
      if (i!==2) {
        const tall=i===1;
        oval(ear,c.body,0,tall?.54:.21,0,tall?.413:.56,tall?.98:.59,.35);
        oval(ear,tall?0xffb1bb:0xffb196,0,tall?.61:.23,.238,tall?.23:.345,tall?.7:.37,.14);
      } else {
        ear.position.x*=.19;
        oval(ear,c.light,0,.14,0,.25,.53,.23);
        ear.rotation.z=-s*.62;
      }
      ears.push(ear);
      const paw=group(body,1.45*s,.61,1.23);
      oval(paw,c.light,0,0,0,.368,.324,.352);
      oval(paw,c.body,0,.02,.06,.29,.31,.32);
    }
    const face=group(body,0,.813,1.572);face.rotation.x=-.60;
    const eyes=[];
    for (const s of [-1,1]) {
      const eye=group(p,s*.671,.94,1.62); eye.rotation.x=-.61;
      oval(eye,cocoa,0,0,0,.142,.193,.105);
      oval(eye,0xfffbeb,-.035,.061,.094,.046);
      eyes.push(eye);
      const cheek=oval(face,i===0?0xff9990:0xff9397,s*.984,-.064,-.056,.226,.115,.101);
      cheek.rotation.y=s*.39;
    }
    if(i===2) {
      oval(face,0xe96015,0,-.037,.139,.266,.123,.14);
      oval(face,0xff9934,0,.068,.16,.27,.13,.163);
    } else {
      oval(face,cream,0,0,.078,.49,.306,.13);
      oval(face,cocoa,0,.09,.212,.115,.078,.055);
      for(const s of [-1,1]) {
        tube(face,cocoa,[[0,.052,.219],[s*.027,-.052,.215],[s*.128,-.102,.203],[s*.22,-.043,.194]],.03,false,14);
      }
    }
    const pins=[];
    for(let j=0;j<9;j++) {
      const g=group(p,0,.165,2.24);
      star(g,c.deep,0,0,0,.251);
      star(g,cream,0,.049,.024,.217);
      const gem=star(g,c.body,0,.095,.049,.164);
      pins.push({base:g,gem});
    }
    batch(body);
    return {p,body,ears,eyes,pins};
  }
  function marble(scene,i) {
    const p=group(scene),c=colors[i],core=group(p);
    oval(core,enamel(c.ball,0x686868),0,0,0,1);
    const emblem=group(core);
    const badge=star(emblem,0xfffadd,0,0,.965,.323,0);
    badge.castShadow=false;
    emblem.rotation.x=-.725;
    // Softbox reflections are small, raised lens shapes.
    const lens=group(p);lens.rotation.set(-1.05,-.46,0,'YXZ');
    const shine=oval(lens,0xfffdf2,0,.096,.963,.243,.128,.035);
    shine.rotation.z=.36;
    oval(lens,0xfffdf2,-.07,-.126,.982,.064,.065,.027);
    const shadow=shade(scene,0,0,1,1);
    return {p,shadow,core,emblem};
  }
  function bow(scene) {
    const p=group(scene), barZ=Z+.80;
    for (const s of [-1,1]) {
      const x=s*4.47;
      shade(p,x,barZ+.1,1.15,.98,.37);
      disc(p,0x583f89,x,.324,barZ,.70,.42,.774);
      ring(p,0x352f6b,x,.205,barZ,.663,.13);
      disc(p,0xc3a6fd,x,.613,barZ,.657,.25,.717);
      ring(p,0x9270cd,x,.667,barZ,.574,.142);
      oval(p,enamel(0x8850cf),x,.774,barZ,.601,.295,.601);
      star(p,0xffdfa1,x,1.081,barZ,.326,-pi/2);
      for(const k of [-1,1]) {
        const cap=oval(p,0xffd480,x+.52*k,.62,barZ,.132,.279,.285);
        cap.rotation.z=-.06*k;
      }
    }
    const path=new T.CatmullRomCurve3([new T.Vector3(-4.45,.62,barZ),new T.Vector3(0,.62,barZ),new T.Vector3(4.45,.62,barZ)]);
    const parts=[];
    for (const [r,c,dy,dz] of [[.218,enamel(0xff9c11,0x414141),0,0],[.047,0xffeb94,.195,-.058],[.057,0xf57818,-.075,.156],[.088,0x50a68d,-.58,0]]) {
      const o=mesh(p,new T.TubeGeometry(path,72,r,12),c);
      parts.push({o,r,dy,dz});
    }
    const cuffs=[];
    for (const side of [-1,1]) {
      for(let j=0;j<3;j++) {
        const cord=disc(p,j===1?0xff8730:0xffecaa,0,0,0,.235,.125,.235,22);
        cuffs.push({cord,side,dist:.71+.13*j});
      }
    }
    const axis=new THREE.Vector3(),vertical=new THREE.Vector3(0,1,0);
    let previous;
    function deform(x,z,t) {
      if(previous&&Math.abs(x-previous.x)+Math.abs(z-previous.z)+Math.abs(t-previous.t)<.0004) return;
      previous={x,z,t};
      const pts=path.points;
      pts[1].x=x+t;pts[1].z=barZ+z;
      path.updateArcLengths();
      for(const {cord,side,dist} of cuffs) {
        const u=side<0?dist/path.getLength():1-dist/path.getLength();
        cord.position.copy(path.getPointAt(u));
        cord.quaternion.setFromUnitVectors(vertical,path.getTangentAt(u,axis));
      }
      for (const {o,r,dy,dz} of parts) {
        const {position,normal}=o.geometry.attributes;
        for (let i=0;i<=72;i++) {
          const a=path.getPoint(i/72),d=path.getTangent(i/72);
          for(let j=0;j<=12;j++) {
            const h=Math.cos(j*pi/6), w=Math.sin(j*pi/6), k=i*13+j;
            position.setXYZ(k,a.x+w*r*d.z,a.y+dy+h*r,a.z+dz-w*r*d.x);
            normal.setXYZ(k,w*d.z,h,-w*d.x);
          }
        }
        position.needsUpdate=normal.needsUpdate=true;
        o.frustumCulled=false;
      }
    }
    return deform;
  }
  return {bin,marble,bow,tray,colors};
})();
