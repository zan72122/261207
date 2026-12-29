// atlas.glsl — 展開図の約束ごと（焼く時の頂点・焼く時の画素・使う時の画素の3か所で同じ式を使う）
//   面番号: 箱は 軸×2+裏表 の6面、輪(R)は 四分円×裏表 の8面。輪は（角度, 半径）、箱は（残り2軸）を座標にする
int fc(vec3 p,vec3 n,bool R){if(R)return(p.y<0.?1:0)+(p.x<0.?2:0)+(p.z<0.?4:0);vec3 a=abs(n);int k=a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;return k*2+(n[k]<0.?1:0);}
// 輪の（角度, 半径）は頂点で求めて線形補間する。画素ごとに求めると、16角形の弦と円弧がずれて焼いた絵と合わない
vec2 rt(vec3 p){return vec2(atan(abs(p.x),abs(p.z)),length(p.xz));}
vec2 ct(vec3 p,int f){return f<2?p.yz:f<4?p.zx:p.xy;}
// 接線の向き: 展開図の横軸を面に沿わせる
void tb(vec3 N,mat3 r,vec3 p,int f,bool R,out vec3 T,out vec3 B){T=r*(R?vec3(p.z,0,-p.x):f<2?vec3(0,1,0):f<4?vec3(0,0,1):vec3(1,0,0));T=normalize(T-N*dot(N,T));B=cross(N,T);}
