// インスタンス頂点: 3x4行列 + 面取り(m単位)。vQ=物体の向きに揃えた実寸座標（模様が箱の境で切れない）
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aA;
layout(location=3)in vec3 iX;layout(location=4)in vec3 iY;layout(location=5)in vec3 iZ;layout(location=6)in vec3 iO;layout(location=7)in vec4 iC;layout(location=8)in vec4 iE;
uniform mat4 uV;uniform float uB;
out vec3 vP,vQ,vN,vn,vV;out vec4 vC;flat out vec4 vE;out float vA;
void main(){vec3 l=vec3(length(iX),length(iY),length(iZ)),p=aP-sign(aP)*(1.-abs(aN))*min(uB/l,.3)*step(.001,uB);
  mat3 r=mat3(iX/l.x,iY/l.y,iZ/l.z);vP=mat3(iX,iY,iZ)*p+iO;
  if(iC.a==9.&&iE.z==0.)vP+=r[2]*sin(uT*40.+vP.x*2.+vP.y)*.02;
  vN=r*(aN/l);vn=aN;vQ=vP*r;vV=(vP-uE)*r;vC=iC;vE=iE;vA=aA;gl_Position=uV*vec4(vP,1);}
