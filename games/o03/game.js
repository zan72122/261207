(()=>{var _d=0,qh=1,yd=2;var sr=1,vd=2,qr=3,Us=0,bn=1,qi=2,rr=0,Yr=1,$a=2,Yh=3,Qh=4,Md=5;var ar=100,Sd=101,bd=102,wd=103,Td=104,Ad=200,Ed=201,Rd=202,Cd=203,Zh=204,Jh=205,Pd=206,Id=207,Ld=208,Dd=209,Nd=210,Ud=211,Fd=212,Od=213,zd=214,sl=0,rl=1,al=2,Ur=3,ol=4,ll=5,cl=6,hl=7,Kh=0,Bd=1,kd=2,Yi=0,$h=1,jh=2,tu=3,eu=4,nu=5,iu=6,ja=7;var su=300,ms=301,Fs=302,to=303,eo=304,ul=1e3,ki=1001,fl=1002,en=1003,Gl=1004;var ru=1005;var Gn=1006,Vd=1007;var or=1008;var Jn=1009,au=1010,ou=1011,Qr=1012,Hl=1013,Ai=1014,ai=1015,Ei=1016,Wl=1017,Xl=1018,lr=1020,lu=35902,cu=35899,hu=1021,uu=1022,Ri=1023,Gi=1026,Qi=1027,ql=1028,Yl=1029,Os=1030,Ql=1031;var Zl=1033,no=33776,io=33777,so=33778,ro=33779,Jl=35840,Kl=35841,$l=35842,jl=35843,tc=36196,ec=37492,nc=37496,ic=37488,sc=37489,ao=37490,rc=37491,ac=37808,oc=37809,lc=37810,cc=37811,hc=37812,uc=37813,fc=37814,dc=37815,pc=37816,mc=37817,gc=37818,xc=37819,_c=37820,yc=37821,vc=36492,Mc=36494,Sc=36495,bc=36283,wc=36284,oo=36285,Tc=36286;var ya=2300,dl=2301,nl=2302,Nh=2303,Uh=2400,Fh=2401,Oh=2402;var Gd=3200;var Ac=0,Hd=1,gs="",kn="srgb",va="srgb-linear",Ma="linear",ke="srgb";var il=7680;var Wd=519,Xd=512,qd=513,Yd=514,fu=515,Qd=516,Zd=517,du=518,pu=519,Jd=35044,xs=35048;var mu="300 es",di=2e3,Fr=2001;function x0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var _0={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(_0.Float16Array=Float16Array);function y0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Sa(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Kd(){let i=Sa("canvas");return i.style.display="block",i}var Uf={},Or=null;function gu(...i){let t="THREE."+i.shift();Or?Or("log",t,...i):console.log(t,...i)}function $d(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function se(...i){i=$d(i);let t="THREE."+i.shift();if(Or)Or("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function ne(...i){i=$d(i);let t="THREE."+i.shift();if(Or)Or("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Vi(...i){let t=i.join(" ");t in Uf||(Uf[t]=!0,se(...i))}function jd(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var tp={[sl]:sl,[al]:cl,[ol]:ol,[Ur]:ll,[rl]:rl,[cl]:al,[hl]:hl,[ll]:Ur},Hi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var oh=Math.PI/180,pl=180/Math.PI;function Zr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ln[i&255]+Ln[i>>8&255]+Ln[i>>16&255]+Ln[i>>24&255]+"-"+Ln[t&255]+Ln[t>>8&255]+"-"+Ln[t>>16&15|64]+Ln[t>>24&255]+"-"+Ln[e&63|128]+Ln[e>>8&255]+"-"+Ln[e>>16&255]+Ln[e>>24&255]+Ln[n&255]+Ln[n>>8&255]+Ln[n>>16&255]+Ln[n>>24&255]).toLowerCase()}function Ae(i,t,e){return Math.max(t,Math.min(e,i))}function v0(i,t){return(i%t+t)%t}function lh(i,t,e){return(1-e)*i+e*t}function Ec(i){return Math.pow(2,Math.floor(Math.log2(i)))}function xu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function M0(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=xu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function S0(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=xu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var bu=class bu{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Ae(this.x,t.x,e.x),this.y=Ae(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Ae(this.x,t,e),this.y=Ae(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};bu.prototype.isVector2=!0;var xt=bu,Qn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,l){let o=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[a+0],g=r[a+1],x=r[a+2],m=r[a+3];if(u!==m||o!==f||c!==g||h!==x){let d=o*f+c*g+h*x+u*m;d<0&&(f=-f,g=-g,x=-x,m=-m,d=-d);let p=1-l;if(d<.9995){let y=Math.acos(d),S=Math.sin(y);p=Math.sin(p*y)/S,l=Math.sin(l*y)/S,o=o*p+f*l,c=c*p+g*l,h=h*p+x*l,u=u*p+m*l}else{o=o*p+f*l,c=c*p+g*l,h=h*p+x*l,u=u*p+m*l;let y=1/Math.sqrt(o*o+c*c+h*h+u*u);o*=y,c*=y,h*=y,u*=y}}t[e]=o,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let l=n[s],o=n[s+1],c=n[s+2],h=n[s+3],u=r[a],f=r[a+1],g=r[a+2],x=r[a+3];return t[e]=l*x+h*u+o*g-c*f,t[e+1]=o*x+h*f+c*u-l*g,t[e+2]=c*x+h*g+l*f-o*u,t[e+3]=h*x-l*u-o*f-c*g,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,l=Math.cos,o=Math.sin,c=l(n/2),h=l(s/2),u=l(r/2),f=o(n/2),g=o(s/2),x=o(r/2);switch(a){case"XYZ":this._x=f*h*u+c*g*x,this._y=c*g*u-f*h*x,this._z=c*h*x+f*g*u,this._w=c*h*u-f*g*x;break;case"YXZ":this._x=f*h*u+c*g*x,this._y=c*g*u-f*h*x,this._z=c*h*x-f*g*u,this._w=c*h*u+f*g*x;break;case"ZXY":this._x=f*h*u-c*g*x,this._y=c*g*u+f*h*x,this._z=c*h*x+f*g*u,this._w=c*h*u-f*g*x;break;case"ZYX":this._x=f*h*u-c*g*x,this._y=c*g*u+f*h*x,this._z=c*h*x-f*g*u,this._w=c*h*u+f*g*x;break;case"YZX":this._x=f*h*u+c*g*x,this._y=c*g*u+f*h*x,this._z=c*h*x-f*g*u,this._w=c*h*u-f*g*x;break;case"XZY":this._x=f*h*u-c*g*x,this._y=c*g*u-f*h*x,this._z=c*h*x+f*g*u,this._w=c*h*u+f*g*x;break;default:se("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],l=e[5],o=e[9],c=e[2],h=e[6],u=e[10],f=n+l+u;if(f>0){let g=.5/Math.sqrt(f+1);this._w=.25/g,this._x=(h-o)*g,this._y=(r-c)*g,this._z=(a-s)*g}else if(n>l&&n>u){let g=2*Math.sqrt(1+n-l-u);this._w=(h-o)/g,this._x=.25*g,this._y=(s+a)/g,this._z=(r+c)/g}else if(l>u){let g=2*Math.sqrt(1+l-n-u);this._w=(r-c)/g,this._x=(s+a)/g,this._y=.25*g,this._z=(o+h)/g}else{let g=2*Math.sqrt(1+u-n-l);this._w=(a-s)/g,this._x=(r+c)/g,this._y=(o+h)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ae(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,l=e._x,o=e._y,c=e._z,h=e._w;return this._x=n*h+a*l+s*c-r*o,this._y=s*h+a*o+r*l-n*c,this._z=r*h+a*c+n*o-s*l,this._w=a*h-n*l-s*o-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,l=this.dot(t);l<0&&(n=-n,s=-s,r=-r,a=-a,l=-l);let o=1-e;if(l<.9995){let c=Math.acos(l),h=Math.sin(c);o=Math.sin(o*c)/h,e=Math.sin(e*c)/h,this._x=this._x*o+n*e,this._y=this._y*o+s*e,this._z=this._z*o+r*e,this._w=this._w*o+a*e,this._onChangeCallback()}else this._x=this._x*o+n*e,this._y=this._y*o+s*e,this._z=this._z*o+r*e,this._w=this._w*o+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},wu=class wu{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ff.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ff.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,l=t.z,o=t.w,c=2*(a*s-l*n),h=2*(l*e-r*s),u=2*(r*n-a*e);return this.x=e+o*c+a*u-l*h,this.y=n+o*h+l*c-r*u,this.z=s+o*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Ae(this.x,t.x,e.x),this.y=Ae(this.y,t.y,e.y),this.z=Ae(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Ae(this.x,t,e),this.y=Ae(this.y,t,e),this.z=Ae(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,l=e.y,o=e.z;return this.x=s*o-r*l,this.y=r*a-n*o,this.z=n*l-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ch.copy(this).projectOnVector(t),this.sub(ch)}reflect(t){return this.sub(ch.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Ae(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};wu.prototype.isVector3=!0;var B=wu,ch=new B,Ff=new Qn,Tu=class Tu{constructor(t,e,n,s,r,a,l,o,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,l,o,c)}set(t,e,n,s,r,a,l,o,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=l,h[3]=e,h[4]=r,h[5]=o,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],l=n[3],o=n[6],c=n[1],h=n[4],u=n[7],f=n[2],g=n[5],x=n[8],m=s[0],d=s[3],p=s[6],y=s[1],S=s[4],b=s[7],P=s[2],E=s[5],v=s[8];return r[0]=a*m+l*y+o*P,r[3]=a*d+l*S+o*E,r[6]=a*p+l*b+o*v,r[1]=c*m+h*y+u*P,r[4]=c*d+h*S+u*E,r[7]=c*p+h*b+u*v,r[2]=f*m+g*y+x*P,r[5]=f*d+g*S+x*E,r[8]=f*p+g*b+x*v,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],l=t[5],o=t[6],c=t[7],h=t[8];return e*a*h-e*l*c-n*r*h+n*l*o+s*r*c-s*a*o}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],l=t[5],o=t[6],c=t[7],h=t[8],u=h*a-l*c,f=l*o-h*r,g=c*r-a*o,x=e*u+n*f+s*g;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/x;return t[0]=u*m,t[1]=(s*c-h*n)*m,t[2]=(l*n-s*a)*m,t[3]=f*m,t[4]=(h*e-s*o)*m,t[5]=(s*r-l*e)*m,t[6]=g*m,t[7]=(n*o-c*e)*m,t[8]=(a*e-n*r)*m,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,l){let o=Math.cos(r),c=Math.sin(r);return this.set(n*o,n*c,-n*(o*a+c*l)+a+t,-s*c,s*o,-s*(-c*a+o*l)+l+e,0,0,1),this}scale(t,e){return Vi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(hh.makeScale(t,e)),this}rotate(t){return Vi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(hh.makeRotation(-t)),this}translate(t,e){return Vi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(hh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Tu.prototype.isMatrix3=!0;var ce=Tu,hh=new ce,Of=new ce().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zf=new ce().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function b0(){let i={enabled:!0,workingColorSpace:va,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ke&&(s.r=fs(s.r),s.g=fs(s.g),s.b=fs(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ke&&(s.r=Nr(s.r),s.g=Nr(s.g),s.b=Nr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===gs?Ma:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[va]:{primaries:t,whitePoint:n,transfer:Ma,toXYZ:Of,fromXYZ:zf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:kn},outputColorSpaceConfig:{drawingBufferColorSpace:kn}},[kn]:{primaries:t,whitePoint:n,transfer:ke,toXYZ:Of,fromXYZ:zf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:kn}}}),i}var Ce=b0();function fs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Nr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var vr,ml=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{vr===void 0&&(vr=Sa("canvas")),vr.width=t.width,vr.height=t.height;let s=vr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=vr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Sa("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=fs(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(fs(e[n]/255)*255):e[n]=fs(e[n]);return{data:e,width:t.width,height:t.height}}else return se("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},w0=0,zr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:w0++}),this.uuid=Zr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,l=s.length;a<l;a++)s[a].isDataTexture?r.push(uh(s[a].image)):r.push(uh(s[a]))}else r=uh(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function uh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ml.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(se("Texture: Unable to serialize Texture."),{})}var T0=0,fh=new B,Zn=class i extends Hi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ki,s=ki,r=Gn,a=or,l=Ri,o=Jn,c=i.DEFAULT_ANISOTROPY,h=gs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:T0++}),this.uuid=Zr(),this.name="",this.source=new zr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=o,this.offset=new xt(0,0),this.repeat=new xt(1,1),this.center=new xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ce,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(fh).x}get height(){return this.source.getSize(fh).y}get depth(){return this.source.getSize(fh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){se(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){se(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==su)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ul:t.x=t.x-Math.floor(t.x);break;case ki:t.x=t.x<0?0:1;break;case fl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ul:t.y=t.y-Math.floor(t.y);break;case ki:t.y=t.y<0?0:1;break;case fl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Zn.DEFAULT_IMAGE=null;Zn.DEFAULT_MAPPING=su;Zn.DEFAULT_ANISOTROPY=1;var Au=class Au{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Ae(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,o=t.elements,c=o[0],h=o[4],u=o[8],f=o[1],g=o[5],x=o[9],m=o[2],d=o[6],p=o[10];if(Math.abs(h-f)<.01&&Math.abs(u-m)<.01&&Math.abs(x-d)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+m)<.1&&Math.abs(x+d)<.1&&Math.abs(c+g+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,b=(g+1)/2,P=(p+1)/2,E=(h+f)/4,v=(u+m)/4,R=(x+d)/4;return S>b&&S>P?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=E/n,r=v/n):b>P?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=E/s,r=R/s):P<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),n=v/r,s=R/r),this.set(n,s,r,e),this}let y=Math.sqrt((d-x)*(d-x)+(u-m)*(u-m)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(d-x)/y,this.y=(u-m)/y,this.z=(f-h)/y,this.w=Math.acos((c+g+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Ae(this.x,t.x,e.x),this.y=Ae(this.y,t.y,e.y),this.z=Ae(this.z,t.z,e.z),this.w=Ae(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Ae(this.x,t,e),this.y=Ae(this.y,t,e),this.z=Ae(this.z,t,e),this.w=Ae(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ae(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Au.prototype.isVector4=!0;var Qe=Au,gl=class extends Hi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Gn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Qe(0,0,t,e),this.scissorTest=!1,this.viewport=new Qe(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Zn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Gn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let l=this.textures[r],o=l.images?l.images[0]:l.image;o.width=t,o.height=e,o.depth=n,l.isData3DTexture!==!0&&(l.isArrayTexture=o.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new zr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hn=class extends gl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ba=class extends Zn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var xl=class extends Zn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Vl=class Vl{constructor(t,e,n,s,r,a,l,o,c,h,u,f,g,x,m,d){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,l,o,c,h,u,f,g,x,m,d)}set(t,e,n,s,r,a,l,o,c,h,u,f,g,x,m,d){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=l,p[13]=o,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=g,p[7]=x,p[11]=m,p[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Vl().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Mr.setFromMatrixColumn(t,0).length(),r=1/Mr.setFromMatrixColumn(t,1).length(),a=1/Mr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),l=Math.sin(n),o=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=a*h,g=a*u,x=l*h,m=l*u;e[0]=o*h,e[4]=-o*u,e[8]=c,e[1]=g+x*c,e[5]=f-m*c,e[9]=-l*o,e[2]=m-f*c,e[6]=x+g*c,e[10]=a*o}else if(t.order==="YXZ"){let f=o*h,g=o*u,x=c*h,m=c*u;e[0]=f+m*l,e[4]=x*l-g,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-l,e[2]=g*l-x,e[6]=m+f*l,e[10]=a*o}else if(t.order==="ZXY"){let f=o*h,g=o*u,x=c*h,m=c*u;e[0]=f-m*l,e[4]=-a*u,e[8]=x+g*l,e[1]=g+x*l,e[5]=a*h,e[9]=m-f*l,e[2]=-a*c,e[6]=l,e[10]=a*o}else if(t.order==="ZYX"){let f=a*h,g=a*u,x=l*h,m=l*u;e[0]=o*h,e[4]=x*c-g,e[8]=f*c+m,e[1]=o*u,e[5]=m*c+f,e[9]=g*c-x,e[2]=-c,e[6]=l*o,e[10]=a*o}else if(t.order==="YZX"){let f=a*o,g=a*c,x=l*o,m=l*c;e[0]=o*h,e[4]=m-f*u,e[8]=x*u+g,e[1]=u,e[5]=a*h,e[9]=-l*h,e[2]=-c*h,e[6]=g*u+x,e[10]=f-m*u}else if(t.order==="XZY"){let f=a*o,g=a*c,x=l*o,m=l*c;e[0]=o*h,e[4]=-u,e[8]=c*h,e[1]=f*u+m,e[5]=a*h,e[9]=g*u-x,e[2]=x*u-g,e[6]=l*h,e[10]=m*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(A0,t,E0)}lookAt(t,e,n){let s=this.elements;return ti.subVectors(t,e),ti.lengthSq()===0&&(ti.z=1),ti.normalize(),ws.crossVectors(n,ti),ws.lengthSq()===0&&(Math.abs(n.z)===1?ti.x+=1e-4:ti.z+=1e-4,ti.normalize(),ws.crossVectors(n,ti)),ws.normalize(),Ro.crossVectors(ti,ws),s[0]=ws.x,s[4]=Ro.x,s[8]=ti.x,s[1]=ws.y,s[5]=Ro.y,s[9]=ti.y,s[2]=ws.z,s[6]=Ro.z,s[10]=ti.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],l=n[4],o=n[8],c=n[12],h=n[1],u=n[5],f=n[9],g=n[13],x=n[2],m=n[6],d=n[10],p=n[14],y=n[3],S=n[7],b=n[11],P=n[15],E=s[0],v=s[4],R=s[8],w=s[12],M=s[1],C=s[5],D=s[9],L=s[13],U=s[2],k=s[6],q=s[10],V=s[14],J=s[3],X=s[7],et=s[11],gt=s[15];return r[0]=a*E+l*M+o*U+c*J,r[4]=a*v+l*C+o*k+c*X,r[8]=a*R+l*D+o*q+c*et,r[12]=a*w+l*L+o*V+c*gt,r[1]=h*E+u*M+f*U+g*J,r[5]=h*v+u*C+f*k+g*X,r[9]=h*R+u*D+f*q+g*et,r[13]=h*w+u*L+f*V+g*gt,r[2]=x*E+m*M+d*U+p*J,r[6]=x*v+m*C+d*k+p*X,r[10]=x*R+m*D+d*q+p*et,r[14]=x*w+m*L+d*V+p*gt,r[3]=y*E+S*M+b*U+P*J,r[7]=y*v+S*C+b*k+P*X,r[11]=y*R+S*D+b*q+P*et,r[15]=y*w+S*L+b*V+P*gt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],l=t[5],o=t[9],c=t[13],h=t[2],u=t[6],f=t[10],g=t[14],x=t[3],m=t[7],d=t[11],p=t[15],y=o*g-c*f,S=l*g-c*u,b=l*f-o*u,P=a*g-c*h,E=a*f-o*h,v=a*u-l*h;return e*(m*y-d*S+p*b)-n*(x*y-d*P+p*E)+s*(x*S-m*P+p*v)-r*(x*b-m*E+d*v)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],l=t[9],o=t[2],c=t[6],h=t[10];return e*(a*h-l*c)-n*(r*h-l*o)+s*(r*c-a*o)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],l=t[5],o=t[6],c=t[7],h=t[8],u=t[9],f=t[10],g=t[11],x=t[12],m=t[13],d=t[14],p=t[15],y=e*l-n*a,S=e*o-s*a,b=e*c-r*a,P=n*o-s*l,E=n*c-r*l,v=s*c-r*o,R=h*m-u*x,w=h*d-f*x,M=h*p-g*x,C=u*d-f*m,D=u*p-g*m,L=f*p-g*d,U=y*L-S*D+b*C+P*M-E*w+v*R;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/U;return t[0]=(l*L-o*D+c*C)*k,t[1]=(s*D-n*L-r*C)*k,t[2]=(m*v-d*E+p*P)*k,t[3]=(f*E-u*v-g*P)*k,t[4]=(o*M-a*L-c*w)*k,t[5]=(e*L-s*M+r*w)*k,t[6]=(d*b-x*v-p*S)*k,t[7]=(h*v-f*b+g*S)*k,t[8]=(a*D-l*M+c*R)*k,t[9]=(n*M-e*D-r*R)*k,t[10]=(x*E-m*b+p*y)*k,t[11]=(u*b-h*E-g*y)*k,t[12]=(l*w-a*C-o*R)*k,t[13]=(e*C-n*w+s*R)*k,t[14]=(m*S-x*P-d*y)*k,t[15]=(h*P-u*S+f*y)*k,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,l=t.y,o=t.z,c=r*a,h=r*l;return this.set(c*a+n,c*l-s*o,c*o+s*l,0,c*l+s*o,h*l+n,h*o-s*a,0,c*o-s*l,h*o+s*a,r*o*o+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,l=e._z,o=e._w,c=r+r,h=a+a,u=l+l,f=r*c,g=r*h,x=r*u,m=a*h,d=a*u,p=l*u,y=o*c,S=o*h,b=o*u,P=n.x,E=n.y,v=n.z;return s[0]=(1-(m+p))*P,s[1]=(g+b)*P,s[2]=(x-S)*P,s[3]=0,s[4]=(g-b)*E,s[5]=(1-(f+p))*E,s[6]=(d+y)*E,s[7]=0,s[8]=(x+S)*v,s[9]=(d-y)*v,s[10]=(1-(f+m))*v,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Mr.set(s[0],s[1],s[2]).length(),l=Mr.set(s[4],s[5],s[6]).length(),o=Mr.set(s[8],s[9],s[10]).length();r<0&&(a=-a),yi.copy(this);let c=1/a,h=1/l,u=1/o;return yi.elements[0]*=c,yi.elements[1]*=c,yi.elements[2]*=c,yi.elements[4]*=h,yi.elements[5]*=h,yi.elements[6]*=h,yi.elements[8]*=u,yi.elements[9]*=u,yi.elements[10]*=u,e.setFromRotationMatrix(yi),n.x=a,n.y=l,n.z=o,this}makePerspective(t,e,n,s,r,a,l=di,o=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-s),f=(e+t)/(e-t),g=(n+s)/(n-s),x,m;if(o)x=r/(a-r),m=a*r/(a-r);else if(l===di)x=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(l===Fr)x=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=g,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,l=di,o=!1){let c=this.elements,h=2/(e-t),u=2/(n-s),f=-(e+t)/(e-t),g=-(n+s)/(n-s),x,m;if(o)x=1/(a-r),m=a/(a-r);else if(l===di)x=-2/(a-r),m=-(a+r)/(a-r);else if(l===Fr)x=-1/(a-r),m=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=g,c[2]=0,c[6]=0,c[10]=x,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Vl.prototype.isMatrix4=!0;var ze=Vl,Mr=new B,yi=new ze,A0=new B(0,0,0),E0=new B(1,1,1),ws=new B,Ro=new B,ti=new B,Bf=new ze,kf=new Qn,Ti=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],l=s[8],o=s[1],c=s[5],h=s[9],u=s[2],f=s[6],g=s[10];switch(e){case"XYZ":this._y=Math.asin(Ae(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,g),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ae(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(l,g),this._z=Math.atan2(o,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ae(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,g),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-Ae(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,g),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ae(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(l,g));break;case"XZY":this._z=Math.asin(-Ae(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-h,g),this._y=0);break;default:se("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Bf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Bf,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return kf.setFromEuler(this),this.setFromQuaternion(kf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ti.DEFAULT_ORDER="XYZ";var Br=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},R0=0,Vf=new B,Sr=new Qn,os=new ze,Co=new B,ha=new B,C0=new B,P0=new Qn,Gf=new B(1,0,0),Hf=new B(0,1,0),Wf=new B(0,0,1),Xf={type:"added"},I0={type:"removed"},br={type:"childadded",child:null},dh={type:"childremoved",child:null},ph=!0,mh=!0,pn=class i extends Hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:R0++}),this.uuid=Zr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new B,e=new Ti,n=new Qn,s=new B(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ze},normalMatrix:{value:new ce}}),this.matrix=new ze,this.matrixWorld=new ze,this.matrixAutoUpdate=ph,this.matrixWorldAutoUpdate=mh,this.matrixWorldNeedsUpdate=!1,this.layers=new Br,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Sr.setFromAxisAngle(t,e),this.quaternion.multiply(Sr),this}rotateOnWorldAxis(t,e){return Sr.setFromAxisAngle(t,e),this.quaternion.premultiply(Sr),this}rotateX(t){return this.rotateOnAxis(Gf,t)}rotateY(t){return this.rotateOnAxis(Hf,t)}rotateZ(t){return this.rotateOnAxis(Wf,t)}translateOnAxis(t,e){return Vf.copy(t).applyQuaternion(this.quaternion),this.position.add(Vf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Gf,t)}translateY(t){return this.translateOnAxis(Hf,t)}translateZ(t){return this.translateOnAxis(Wf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(os.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Co.copy(t):Co.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),ha.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?os.lookAt(ha,Co,this.up):os.lookAt(Co,ha,this.up),this.quaternion.setFromRotationMatrix(os),s&&(os.extractRotation(s.matrixWorld),Sr.setFromRotationMatrix(os),this.quaternion.premultiply(Sr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ne("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Xf),br.child=t,this.dispatchEvent(br),br.child=null):ne("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(I0),dh.child=t,this.dispatchEvent(dh),dh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),os.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),os.multiply(t.parent.matrixWorld)),t.applyMatrix4(os),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Xf),br.child=t,this.dispatchEvent(br),br.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ha,t,C0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ha,P0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,l=r.length;a<l;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(l=>({...l,boundingBox:l.boundingBox?l.boundingBox.toJSON():void 0,boundingSphere:l.boundingSphere?l.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(l=>({...l})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(l,o){return l[o.uuid]===void 0&&(l[o.uuid]=o.toJSON(t)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){let o=l.shapes;if(Array.isArray(o))for(let c=0,h=o.length;c<h;c++){let u=o[c];r(t.shapes,u)}else r(t.shapes,o)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let l=[];for(let o=0,c=this.material.length;o<c;o++)l.push(r(t.materials,this.material[o]));s.material=l}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let l=0;l<this.children.length;l++)s.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let l=0;l<this.animations.length;l++){let o=this.animations[l];s.animations.push(r(t.animations,o))}}if(e){let l=a(t.geometries),o=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),g=a(t.animations),x=a(t.nodes);l.length>0&&(n.geometries=l),o.length>0&&(n.materials=o),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),g.length>0&&(n.animations=g),x.length>0&&(n.nodes=x)}return n.object=s,n;function a(l){let o=[];for(let c in l){let h=l[c];delete h.metadata,o.push(h)}return o}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Vi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ph}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Vi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ph=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Vi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),mh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Vi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),mh=t}};pn.DEFAULT_UP=new B(0,1,0);var _e=class extends pn{constructor(){super(),this.isGroup=!0,this.type="Group"}},L0={type:"move"},kr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _e,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _e,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _e,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,l=this._targetRay,o=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let m of t.hand.values()){let d=e.getJointPose(m,n),p=this._getHandJoint(c,m);d!==null&&(p.matrix.fromArray(d.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=d.radius),p.visible=d!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),g=.02,x=.005;c.inputState.pinching&&f>g+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=g-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else o!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,o.eventsEnabled&&o.dispatchEvent({type:"gripUpdated",data:t,target:this})));l!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(L0)))}return l!==null&&(l.visible=s!==null),o!==null&&(o.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new _e;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},ep={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},vi={h:0,s:0,l:0},Js={h:0,s:0,l:0};function gh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ft=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=kn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ce.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Ce.workingColorSpace){return this.r=t,this.g=e,this.b=n,Ce.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Ce.workingColorSpace){if(t=v0(t,1),e=Ae(e,0,1),n=Ae(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=gh(a,r,t+1/3),this.g=gh(a,r,t),this.b=gh(a,r,t-1/3)}return Ce.colorSpaceToWorking(this,s),this}setStyle(t,e=kn){function n(r){r!==void 0&&parseFloat(r)<1&&se("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],l=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:se("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);se("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=kn){let n=ep[t.toLowerCase()];return n!==void 0?this.setHex(n,e):se("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=fs(t.r),this.g=fs(t.g),this.b=fs(t.b),this}copyLinearToSRGB(t){return this.r=Nr(t.r),this.g=Nr(t.g),this.b=Nr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=kn){return Ce.workingToColorSpace(Dn.copy(this),t),Math.round(Ae(Dn.r*255,0,255))*65536+Math.round(Ae(Dn.g*255,0,255))*256+Math.round(Ae(Dn.b*255,0,255))}getHexString(t=kn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ce.workingColorSpace){Ce.workingToColorSpace(Dn.copy(this),e);let n=Dn.r,s=Dn.g,r=Dn.b,a=Math.max(n,s,r),l=Math.min(n,s,r),o,c,h=(l+a)/2;if(l===a)o=0,c=0;else{let u=a-l;switch(c=h<=.5?u/(a+l):u/(2-a-l),a){case n:o=(s-r)/u+(s<r?6:0);break;case s:o=(r-n)/u+2;break;case r:o=(n-s)/u+4;break}o/=6}return t.h=o,t.s=c,t.l=h,t}getRGB(t,e=Ce.workingColorSpace){return Ce.workingToColorSpace(Dn.copy(this),e),t.r=Dn.r,t.g=Dn.g,t.b=Dn.b,t}getStyle(t=kn){Ce.workingToColorSpace(Dn.copy(this),t);let e=Dn.r,n=Dn.g,s=Dn.b;return t!==kn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(vi),this.setHSL(vi.h+t,vi.s+e,vi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(vi),t.getHSL(Js),vi.s===0&&(vi.h=Js.h),Js.s===0&&(Js.h=vi.h);let n=lh(vi.h,Js.h,e),s=lh(vi.s,Js.s,e),r=lh(vi.l,Js.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Dn=new Ft;Ft.NAMES=ep;var wa=class i{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ft(t),this.near=e,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},er=class extends pn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ti,this.environmentIntensity=1,this.environmentRotation=new Ti,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Mi=new B,ls=new B,xh=new B,cs=new B,wr=new B,Tr=new B,qf=new B,_h=new B,yh=new B,vh=new B,Mh=new Qe,Sh=new Qe,bh=new Qe,Ta=class i{constructor(t=new B,e=new B,n=new B){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Mi.subVectors(t,e),s.cross(Mi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Mi.subVectors(s,e),ls.subVectors(n,e),xh.subVectors(t,e);let a=Mi.dot(Mi),l=Mi.dot(ls),o=Mi.dot(xh),c=ls.dot(ls),h=ls.dot(xh),u=a*c-l*l;if(u===0)return r.set(0,0,0),null;let f=1/u,g=(c*o-l*h)*f,x=(a*h-l*o)*f;return r.set(1-g-x,x,g)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,cs)===null?!1:cs.x>=0&&cs.y>=0&&cs.x+cs.y<=1}static getInterpolation(t,e,n,s,r,a,l,o){return this.getBarycoord(t,e,n,s,cs)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,cs.x),o.addScaledVector(a,cs.y),o.addScaledVector(l,cs.z),o)}static getInterpolatedAttribute(t,e,n,s,r,a){return Mh.setScalar(0),Sh.setScalar(0),bh.setScalar(0),Mh.fromBufferAttribute(t,e),Sh.fromBufferAttribute(t,n),bh.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Mh,r.x),a.addScaledVector(Sh,r.y),a.addScaledVector(bh,r.z),a}static isFrontFacing(t,e,n,s){return Mi.subVectors(n,e),ls.subVectors(t,e),Mi.cross(ls).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Mi.subVectors(this.c,this.b),ls.subVectors(this.a,this.b),Mi.cross(ls).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,l;wr.subVectors(s,n),Tr.subVectors(r,n),_h.subVectors(t,n);let o=wr.dot(_h),c=Tr.dot(_h);if(o<=0&&c<=0)return e.copy(n);yh.subVectors(t,s);let h=wr.dot(yh),u=Tr.dot(yh);if(h>=0&&u<=h)return e.copy(s);let f=o*u-h*c;if(f<=0&&o>=0&&h<=0&&o-h>0)return a=o/(o-h),e.copy(n).addScaledVector(wr,a);vh.subVectors(t,r);let g=wr.dot(vh),x=Tr.dot(vh);if(x>=0&&g<=x)return e.copy(r);let m=g*c-o*x;if(m<=0&&c>=0&&x<=0)return l=c/(c-x),e.copy(n).addScaledVector(Tr,l);let d=h*x-g*u;if(d<=0&&u-h>=0&&g-x>=0)return qf.subVectors(r,s),l=(u-h)/(u-h+(g-x)),e.copy(s).addScaledVector(qf,l);let p=1/(d+m+f);return a=m*p,l=f*p,e.copy(n).addScaledVector(wr,a).addScaledVector(Tr,l)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Wi=class{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Si.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Si.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Si.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,l=r.count;a<l;a++)t.isMesh===!0?t.getVertexPosition(a,Si):Si.fromBufferAttribute(r,a),Si.applyMatrix4(t.matrixWorld),this.expandByPoint(Si);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Po.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Po.copy(n.boundingBox)),Po.applyMatrix4(t.matrixWorld),this.union(Po)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Si),Si.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(ua),Io.subVectors(this.max,ua),Ar.subVectors(t.a,ua),Er.subVectors(t.b,ua),Rr.subVectors(t.c,ua),!wh(D0,Ar,Er,Rr,Io)))return!1;Ts.subVectors(Er,Ar),As.subVectors(Rr,Er),Ks.subVectors(Ar,Rr);let e=[0,-Ts.z,Ts.y,0,-As.z,As.y,0,-Ks.z,Ks.y,Ts.z,0,-Ts.x,As.z,0,-As.x,Ks.z,0,-Ks.x,-Ts.y,Ts.x,0,-As.y,As.x,0,-Ks.y,Ks.x,0];return wh(e,Ar,Er,Rr,Io)?(Lo.crossVectors(Ts,As),e=[Lo.x,Lo.y,Lo.z],wh(e,Ar,Er,Rr,Io)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Si).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Si).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(hs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),hs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),hs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),hs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),hs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),hs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),hs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),hs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(hs),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},hs=[new B,new B,new B,new B,new B,new B,new B,new B],Si=new B,Po=new Wi,Ar=new B,Er=new B,Rr=new B,Ts=new B,As=new B,Ks=new B,ua=new B,Io=new B,Lo=new B,$s=new B,D0=[1,0,0,0,1,0,0,0,1];function wh(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){$s.fromArray(i,r);let l=s.x*Math.abs($s.x)+s.y*Math.abs($s.y)+s.z*Math.abs($s.z),o=t.dot($s),c=e.dot($s),h=n.dot($s);if(Math.max(-Math.max(o,c,h),Math.min(o,c,h))>l)return!1}return!0}var dn=new B,Do=new xt,N0=0,wi=class extends Hi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:N0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Jd,this.updateRanges=[],this.gpuType=ai,this.version=0,this._normalizationScale=t!==void 0?xu(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Do.fromBufferAttribute(this,e),Do.applyMatrix3(t),this.setXY(e,Do.x,Do.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)dn.fromBufferAttribute(this,e),dn.applyMatrix3(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)dn.fromBufferAttribute(this,e),dn.applyMatrix4(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)dn.fromBufferAttribute(this,e),dn.applyNormalMatrix(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)dn.fromBufferAttribute(this,e),dn.transformDirection(t),this.setXYZ(e,dn.x,dn.y,dn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):M0(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):S0(t,this.array)}};var Aa=class extends wi{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ea=class extends wi{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var $e=class extends wi{constructor(t,e,n){super(new Float32Array(t),e,n)}},U0=new Wi,fa=new B,Th=new B,Cs=class{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):U0.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;fa.subVectors(t,this.center);let e=fa.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(fa,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Th.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(fa.copy(t.center).add(Th)),this.expandByPoint(fa.copy(t.center).sub(Th))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},F0=0,fi=new ze,Ah=new pn,Cr=new B,ei=new Wi,da=new Wi,zi=new B,No=new B,Uo=new B,ni=class i extends Hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:F0++}),this.uuid=Zr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(x0(t)?Ea:Aa)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ce().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return fi.makeRotationFromQuaternion(t),this.applyMatrix4(fi),this}rotateX(t){return fi.makeRotationX(t),this.applyMatrix4(fi),this}rotateY(t){return fi.makeRotationY(t),this.applyMatrix4(fi),this}rotateZ(t){return fi.makeRotationZ(t),this.applyMatrix4(fi),this}translate(t,e,n){return fi.makeTranslation(t,e,n),this.applyMatrix4(fi),this}scale(t,e,n){return fi.makeScale(t,e,n),this.applyMatrix4(fi),this}lookAt(t){return Ah.lookAt(t),Ah.updateMatrix(),this.applyMatrix4(Ah.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Cr).negate(),this.translate(Cr.x,Cr.y,Cr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new $e(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&se("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Wi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ne("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];ei.setFromBufferAttribute(r),this.morphTargetsRelative?(No.addVectors(this.boundingBox.min,ei.min),Uo.addVectors(this.boundingBox.max,ei.max),this.boundingBox.expandByPoint(No),this.boundingBox.expandByPoint(Uo)):(this.boundingBox.expandByPoint(ei.min),this.boundingBox.expandByPoint(ei.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ne('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cs);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ne("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let n=this.boundingSphere.center;if(ei.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let l=e[r];da.setFromBufferAttribute(l),this.morphTargetsRelative?(No.addVectors(ei.min,da.min),Uo.addVectors(ei.max,da.max),ei.expandByPoint(No),ei.expandByPoint(Uo)):(ei.expandByPoint(da.min),ei.expandByPoint(da.max))}ei.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)zi.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(zi));if(e)for(let r=0,a=e.length;r<a;r++){let l=e[r],o=this.morphTargetsRelative;for(let c=0,h=l.count;c<h;c++)zi.fromBufferAttribute(l,c),o&&(Cr.fromBufferAttribute(t,c),zi.add(Cr)),s=Math.max(s,n.distanceToSquared(zi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ne('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ne("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new wi(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let l=[],o=[],c=new Uint8Array(n.count);for(let w=0;w<n.count;w++)l[w]=new B,o[w]=new B;let h=new B,u=new B,f=new B,g=new xt,x=new xt,m=new xt,d=new B,p=new B;function y(w,M,C){c[w]=c[M]=c[C]=1,h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,M),f.fromBufferAttribute(n,C),g.fromBufferAttribute(r,w),x.fromBufferAttribute(r,M),m.fromBufferAttribute(r,C),u.sub(h),f.sub(h),x.sub(g),m.sub(g);let D=1/(x.x*m.y-m.x*x.y);isFinite(D)&&(d.copy(u).multiplyScalar(m.y).addScaledVector(f,-x.y).multiplyScalar(D),p.copy(f).multiplyScalar(x.x).addScaledVector(u,-m.x).multiplyScalar(D),l[w].add(d),l[M].add(d),l[C].add(d),o[w].add(p),o[M].add(p),o[C].add(p))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let w=0,M=S.length;w<M;++w){let C=S[w],D=C.start,L=C.count;for(let U=D,k=Math.min(t.count,D+L);U<k;U+=3)y(t.getX(U+0),t.getX(U+1),t.getX(U+2))}let b=new B,P=new B,E=new B,v=new B;function R(w){E.fromBufferAttribute(s,w),v.copy(E);let M=l[w];b.copy(M),b.sub(E.multiplyScalar(E.dot(M))).normalize(),b.lengthSq()===0&&(Math.abs(v.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(v,b).normalize()),P.crossVectors(v,M);let D=P.dot(o[w])<0?-1:1;a.setXYZW(w,b.x,b.y,b.z,D)}for(let w=0,M=n.count;w<M;++w)c[w]&&R(w);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new wi(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,g=n.count;f<g;f++)n.setXYZ(f,0,0,0);let s=new B,r=new B,a=new B,l=new B,o=new B,c=new B,h=new B,u=new B;if(t)for(let f=0,g=t.count;f<g;f+=3){let x=t.getX(f+0),m=t.getX(f+1),d=t.getX(f+2);s.fromBufferAttribute(e,x),r.fromBufferAttribute(e,m),a.fromBufferAttribute(e,d),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),l.fromBufferAttribute(n,x),o.fromBufferAttribute(n,m),c.fromBufferAttribute(n,d),l.add(h),o.add(h),c.add(h),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(d,c.x,c.y,c.z)}else for(let f=0,g=e.count;f<g;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)zi.fromBufferAttribute(t,e),zi.normalize(),t.setXYZ(e,zi.x,zi.y,zi.z)}toNonIndexed(){function t(l,o){let c=l.array,h=l.itemSize,u=l.normalized,f=new c.constructor(o.length*h),g=0,x=0;for(let m=0,d=o.length;m<d;m++){l.isInterleavedBufferAttribute?g=o[m]*l.data.stride+l.offset:g=o[m]*h;for(let p=0;p<h;p++)f[x++]=c[g++]}return new wi(f,h,u)}if(this.index===null)return se("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let l in s){let o=s[l],c=t(o,n);e.setAttribute(l,c)}let r=this.morphAttributes;for(let l in r){let o=[],c=r[l];for(let h=0,u=c.length;h<u;h++){let f=c[h],g=t(f,n);o.push(g)}e.morphAttributes[l]=o}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let l=0,o=a.length;l<o;l++){let c=a[l];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let o=this.parameters;for(let c in o)o[c]!==void 0&&(t[c]=o[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let o in n){let c=n[o];t.data.attributes[o]=c.toJSON(t.data)}let s={},r=!1;for(let o in this.morphAttributes){let c=this.morphAttributes[o],h=[];for(let u=0,f=c.length;u<f;u++){let g=c[u];h.push(g.toJSON(t.data))}h.length>0&&(s[o]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let l=this.boundingSphere;return l!==null&&(t.data.boundingSphere=l.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,g=u.length;f<g;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let l=t.boundingBox;l!==null&&(this.boundingBox=l.clone());let o=t.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Eh=new B,O0=new B,z0=new ce,bi=class{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Eh.subVectors(n,e).cross(O0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Eh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||z0.getNormalMatrix(t),s=this.coplanarPoint(Eh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},B0=0,Ps=class extends Hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:B0++}),this.uuid=Zr(),this.name="",this.type="Material",this.blending=Yr,this.side=Us,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zh,this.blendDst=Jh,this.blendEquation=ar,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ft(0,0,0),this.blendAlpha=0,this.depthFunc=Ur,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Wd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=il,this.stencilZFail=il,this.stencilZPass=il,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){se(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){se(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let l in r){let o=r[l];delete o.metadata,a.push(o)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ft().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new bi().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new xt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new xt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var us=new B,Rh=new B,Fo=new B,Oo=new B,Ra=class{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,us)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=us.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(us.copy(this.origin).addScaledVector(this.direction,e),us.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Rh.copy(t).add(e).multiplyScalar(.5),Fo.copy(e).sub(t).normalize(),Oo.copy(this.origin).sub(Rh);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Fo),l=Oo.dot(this.direction),o=-Oo.dot(Fo),c=Oo.lengthSq(),h=Math.abs(1-a*a),u,f,g,x;if(h>0)if(u=a*o-l,f=a*l-o,x=r*h,u>=0)if(f>=-x)if(f<=x){let m=1/h;u*=m,f*=m,g=u*(u+a*f+2*l)+f*(a*u+f+2*o)+c}else f=r,u=Math.max(0,-(a*f+l)),g=-u*u+f*(f+2*o)+c;else f=-r,u=Math.max(0,-(a*f+l)),g=-u*u+f*(f+2*o)+c;else f<=-x?(u=Math.max(0,-(-a*r+l)),f=u>0?-r:Math.min(Math.max(-r,-o),r),g=-u*u+f*(f+2*o)+c):f<=x?(u=0,f=Math.min(Math.max(-r,-o),r),g=f*(f+2*o)+c):(u=Math.max(0,-(a*r+l)),f=u>0?r:Math.min(Math.max(-r,-o),r),g=-u*u+f*(f+2*o)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+l)),g=-u*u+f*(f+2*o)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Rh).addScaledVector(Fo,f),g}intersectSphere(t,e){if(t.radius<0)return null;us.subVectors(t.center,this.origin);let n=us.dot(this.direction),s=us.dot(us)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),l=n-a,o=n+a;return o<0?null:l<0?this.at(o,e):this.at(l,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,l,o,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(l=(t.min.z-f.z)*u,o=(t.max.z-f.z)*u):(l=(t.max.z-f.z)*u,o=(t.min.z-f.z)*u),n>o||l>s)||((l>n||n!==n)&&(n=l),(o<s||s!==s)&&(s=o),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,us)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,l=this.direction,o=l.x,c=l.y,h=l.z,u=t.x-a.x,f=t.y-a.y,g=t.z-a.z,x=e.x-a.x,m=e.y-a.y,d=e.z-a.z,p=n.x-a.x,y=n.y-a.y,S=n.z-a.z,b=Math.abs(o),P=Math.abs(c),E=Math.abs(h),v,R,w,M,C,D,L,U,k,q,V,J;if(b>=P&&b>=E?(w=o,D=u,k=x,J=p,o>=0?(v=c,R=h,M=f,C=g,L=m,U=d,q=y,V=S):(v=h,R=c,M=g,C=f,L=d,U=m,q=S,V=y)):P>=E?(w=c,D=f,k=m,J=y,c>=0?(v=h,R=o,M=g,C=u,L=d,U=x,q=S,V=p):(v=o,R=h,M=u,C=g,L=x,U=d,q=p,V=S)):(w=h,D=g,k=d,J=S,h>=0?(v=o,R=c,M=u,C=f,L=x,U=m,q=p,V=y):(v=c,R=o,M=f,C=u,L=m,U=x,q=y,V=p)),w===0)return null;let X=v/w,et=R/w,gt=1/w,Nt=M-X*D,ie=C-et*D,$=L-X*k,Rt=U-et*k,Bt=q-X*J,$t=V-et*J,Ct=Bt*Rt-$t*$,jt=Nt*$t-ie*Bt,Ze=$*ie-Rt*Nt;if(s){if(Ct<0||jt<0||Ze<0)return null}else if((Ct<0||jt<0||Ze<0)&&(Ct>0||jt>0||Ze>0))return null;let te=Ct+jt+Ze;if(te===0)return null;let Me=gt*(Ct*D+jt*k+Ze*J);return(te>0?Me<0:Me>0)?null:this.at(Me/te,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Xi=class extends Ps{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ft(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ti,this.combine=Kh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Yf=new ze,js=new Ra,zo=new Cs,Qf=new B,Bo=new B,ko=new B,Vo=new B,Zf=new B,Jf=new B,Kf=new B,Go=new xt,Ho=new xt,Wo=new xt,Ch=new Qe,Xo=new Qe,$f=new B,qo=new B,an=class extends pn{constructor(t=new ni,e=new Xi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],l=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(a&&o){Xo.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=o[c];u!==0&&(Ch.fromBufferAttribute(a[c],e),l?Xo.addScaledVector(Ch,u):Xo.addScaledVector(Ch.sub(n),u))}n.add(Xo)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),zo.copy(n.boundingSphere),zo.applyMatrix4(r),js.copy(t.ray).recast(t.near),!(zo.containsPoint(js.origin)===!1&&(js.intersectSphere(zo,Qf)===null||js.origin.distanceToSquared(Qf)>(t.far-t.near)**2))&&(Yf.copy(r).invert(),js.copy(t.ray).applyMatrix4(Yf),!(n.boundingBox!==null&&js.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,js)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,l=r.index,o=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,g=r.drawRange;if(l!==null)if(Array.isArray(a))for(let x=0,m=f.length;x<m;x++){let d=f[x],p=a[d.materialIndex],y=Math.max(d.start,g.start),S=Math.min(l.count,Math.min(d.start+d.count,g.start+g.count));for(let b=y,P=S;b<P;b+=3){let E=l.getX(b),v=l.getX(b+1),R=l.getX(b+2);s=Yo(this,p,t,n,c,h,u,E,v,R),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let x=Math.max(0,g.start),m=Math.min(l.count,g.start+g.count);for(let d=x,p=m;d<p;d+=3){let y=l.getX(d),S=l.getX(d+1),b=l.getX(d+2);s=Yo(this,a,t,n,c,h,u,y,S,b),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}else if(o!==void 0)if(Array.isArray(a))for(let x=0,m=f.length;x<m;x++){let d=f[x],p=a[d.materialIndex],y=Math.max(d.start,g.start),S=Math.min(o.count,Math.min(d.start+d.count,g.start+g.count));for(let b=y,P=S;b<P;b+=3){let E=b,v=b+1,R=b+2;s=Yo(this,p,t,n,c,h,u,E,v,R),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let x=Math.max(0,g.start),m=Math.min(o.count,g.start+g.count);for(let d=x,p=m;d<p;d+=3){let y=d,S=d+1,b=d+2;s=Yo(this,a,t,n,c,h,u,y,S,b),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}}};function k0(i,t,e,n,s,r,a,l){let o;if(t.side===bn?o=n.intersectTriangle(a,r,s,!0,l):o=n.intersectTriangle(s,r,a,t.side===Us,l),o===null)return null;qo.copy(l),qo.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(qo);return c<e.near||c>e.far?null:{distance:c,point:qo.clone(),object:i}}function Yo(i,t,e,n,s,r,a,l,o,c){i.getVertexAttribute("position",l,Bo),i.getVertexAttribute("position",o,ko),i.getVertexAttribute("position",c,Vo);let h=k0(i,t,e,n,Bo,ko,Vo,$f);if(h){let u=new B;Ta.getBarycoord($f,Bo,ko,Vo,u),s&&(i.getVertexAttribute("uv",l,Go),i.getVertexAttribute("uv",o,Ho),i.getVertexAttribute("uv",c,Wo),h.uv=new xt().addScaledVector(Go,u.x).addScaledVector(Ho,u.y).addScaledVector(Wo,u.z)),r&&(i.getVertexAttribute("uv1",l,Go),i.getVertexAttribute("uv1",o,Ho),i.getVertexAttribute("uv1",c,Wo),h.uv1=new xt().addScaledVector(Go,u.x).addScaledVector(Ho,u.y).addScaledVector(Wo,u.z)),a&&(i.getVertexAttribute("normal",l,Zf),i.getVertexAttribute("normal",o,Jf),i.getVertexAttribute("normal",c,Kf),h.normal=new B().addScaledVector(Zf,u.x).addScaledVector(Jf,u.y).addScaledVector(Kf,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:l,b:o,c,normal:new B,materialIndex:0};Ta.getNormal(Bo,ko,Vo,f.normal),h.face=f,h.barycoord=u}return h}var Ca=class extends Zn{constructor(t=null,e=1,n=1,s,r,a,l,o,c=en,h=en,u,f){super(null,a,l,o,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Pa=class extends wi{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Pr=new ze,jf=new ze,Qo=[],td=new Wi,V0=new ze,pa=new an,ma=new Cs,An=class extends an{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Pa(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,V0)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Wi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Pr),td.copy(t.boundingBox).applyMatrix4(Pr),this.boundingBox.union(td)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Cs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Pr),ma.copy(t.boundingSphere).applyMatrix4(Pr),this.boundingSphere.union(ma)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let l=0;l<n.length;l++)n[l]=s[a+l]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(pa.geometry=this.geometry,pa.material=this.material,pa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ma.copy(this.boundingSphere),ma.applyMatrix4(n),t.ray.intersectsSphere(ma)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Pr),jf.multiplyMatrices(n,Pr),pa.matrixWorld=jf,pa.raycast(t,Qo);for(let a=0,l=Qo.length;a<l;a++){let o=Qo[a];o.instanceId=r,o.object=this,e.push(o)}Qo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Pa(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ca(new Float32Array(s*this.count),s,this.count,ql,ai));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let l=this.geometry.morphTargetsRelative?1:1-a,o=s*t;return r[o]=l,r.set(n,o+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},tr=new Cs,G0=new xt(.5,.5),Zo=new B,Is=class{constructor(t=new bi,e=new bi,n=new bi,s=new bi,r=new bi,a=new bi){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let l=this.planes;return l[0].copy(t),l[1].copy(e),l[2].copy(n),l[3].copy(s),l[4].copy(r),l[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=di,n=!1){let s=this.planes,r=t.elements,a=r[0],l=r[1],o=r[2],c=r[3],h=r[4],u=r[5],f=r[6],g=r[7],x=r[8],m=r[9],d=r[10],p=r[11],y=r[12],S=r[13],b=r[14],P=r[15];if(s[0].setComponents(c-a,g-h,p-x,P-y).normalize(),s[1].setComponents(c+a,g+h,p+x,P+y).normalize(),s[2].setComponents(c+l,g+u,p+m,P+S).normalize(),s[3].setComponents(c-l,g-u,p-m,P-S).normalize(),n)s[4].setComponents(o,f,d,b).normalize(),s[5].setComponents(c-o,g-f,p-d,P-b).normalize();else if(s[4].setComponents(c-o,g-f,p-d,P-b).normalize(),e===di)s[5].setComponents(c+o,g+f,p+d,P+b).normalize();else if(e===Fr)s[5].setComponents(o,f,d,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),tr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),tr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(tr)}intersectsSprite(t){tr.center.set(0,0,0);let e=G0.distanceTo(t.center);return tr.radius=.7071067811865476+e,tr.applyMatrix4(t.matrixWorld),this.intersectsSphere(tr)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Zo.x=s.normal.x>0?t.max.x:t.min.x,Zo.y=s.normal.y>0?t.max.y:t.min.y,Zo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Zo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ed=new ze,_l=class i{constructor(){this.coordinateSystem=di,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];ed.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Is),n[s].setFromProjectionMatrix(ed,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Is),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Ia=class extends Zn{constructor(t=[],e=ms,n,s,r,a,l,o,c,h){super(t,e,n,s,r,a,l,o,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var ds=class extends Zn{constructor(t,e,n=Ai,s,r,a,l=en,o=en,c,h=Gi,u=1){if(h!==Gi&&h!==Qi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,s,r,a,l,o,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new zr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},La=class extends ds{constructor(t,e=Ai,n=ms,s,r,a=en,l=en,o,c=Gi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,l,o,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Da=class extends Zn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Vr=class i extends ni{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let l=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let o=[],c=[],h=[],u=[],f=0,g=0;x("z","y","x",-1,-1,n,e,t,a,r,0),x("z","y","x",1,-1,n,e,-t,a,r,1),x("x","z","y",1,1,t,n,e,s,a,2),x("x","z","y",1,-1,t,n,-e,s,a,3),x("x","y","z",1,-1,t,e,n,s,r,4),x("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(o),this.setAttribute("position",new $e(c,3)),this.setAttribute("normal",new $e(h,3)),this.setAttribute("uv",new $e(u,2));function x(m,d,p,y,S,b,P,E,v,R,w){let M=b/v,C=P/R,D=b/2,L=P/2,U=E/2,k=v+1,q=R+1,V=0,J=0,X=new B;for(let et=0;et<q;et++){let gt=et*C-L;for(let Nt=0;Nt<k;Nt++){let ie=Nt*M-D;X[m]=ie*y,X[d]=gt*S,X[p]=U,c.push(X.x,X.y,X.z),X[m]=0,X[d]=0,X[p]=E>0?1:-1,h.push(X.x,X.y,X.z),u.push(Nt/v),u.push(1-et/R),V+=1}}for(let et=0;et<R;et++)for(let gt=0;gt<v;gt++){let Nt=f+gt+k*et,ie=f+gt+k*(et+1),$=f+(gt+1)+k*(et+1),Rt=f+(gt+1)+k*et;o.push(Nt,ie,Rt),o.push(ie,$,Rt),J+=6}l.addGroup(g,J,w),g+=J,f+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var ii=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){se("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let l=0,o=r-1,c;for(;l<=o;)if(s=Math.floor(l+(o-l)/2),c=n[s]-a,c<0)l=s+1;else if(c>0)o=s-1;else{o=s;break}if(s=o,n[s]===a)return s/(r-1);let h=n[s],f=n[s+1]-h,g=(a-h)/f;return(s+g)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),l=this.getPoint(r),o=e||(a.isVector2?new xt:new B);return o.copy(l).sub(a).normalize(),o}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new B,s=[],r=[],a=[],l=new B,o=new ze;for(let g=0;g<=t;g++){let x=g/t;s[g]=this.getTangentAt(x,new B)}r[0]=new B,a[0]=new B;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),l.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],l),a[0].crossVectors(s[0],r[0]);for(let g=1;g<=t;g++){if(r[g]=r[g-1].clone(),a[g]=a[g-1].clone(),l.crossVectors(s[g-1],s[g]),l.length()>Number.EPSILON){l.normalize();let x=Math.acos(Ae(s[g-1].dot(s[g]),-1,1));r[g].applyMatrix4(o.makeRotationAxis(l,x))}a[g].crossVectors(s[g],r[g])}if(e===!0){let g=Math.acos(Ae(r[0].dot(r[t]),-1,1));g/=t,s[0].dot(l.crossVectors(r[0],r[t]))>0&&(g=-g);for(let x=1;x<=t;x++)r[x].applyMatrix4(o.makeRotationAxis(s[x],g*x)),a[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Gr=class extends ii{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,l=!1,o=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=l,this.aRotation=o}getPoint(t,e=new xt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let l=this.aStartAngle+t*r,o=this.aX+this.xRadius*Math.cos(l),c=this.aY+this.yRadius*Math.sin(l);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=o-this.aX,g=c-this.aY;o=f*h-g*u+this.aX,c=f*u+g*h+this.aY}return n.set(o,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},yl=class extends Gr{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function _u(){let i=0,t=0,e=0,n=0;function s(r,a,l,o){i=r,t=l,e=-3*r+3*a-2*l-o,n=2*r-2*a+l+o}return{initCatmullRom:function(r,a,l,o,c){s(a,l,c*(l-r),c*(o-a))},initNonuniformCatmullRom:function(r,a,l,o,c,h,u){let f=(a-r)/c-(l-r)/(c+h)+(l-a)/h,g=(l-a)/h-(o-a)/(h+u)+(o-l)/u;f*=h,g*=h,s(a,l,f,g)},calc:function(r){let a=r*r,l=a*r;return i+t*r+e*a+n*l}}}var nd=new B,id=new B,Ph=new _u,Ih=new _u,Lh=new _u,vl=class extends ii{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new B){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,l=Math.floor(a),o=a-l;this.closed?l+=l>0?0:(Math.floor(Math.abs(l)/r)+1)*r:o===0&&l===r-1&&(l=r-2,o=1);let c,h;this.closed||l>0?c=s[(l-1)%r]:(id.subVectors(s[0],s[1]).add(s[0]),c=id);let u=s[l%r],f=s[(l+1)%r];if(this.closed||l+2<r?h=s[(l+2)%r]:(nd.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=nd),this.curveType==="centripetal"||this.curveType==="chordal"){let g=this.curveType==="chordal"?.5:.25,x=Math.pow(c.distanceToSquared(u),g),m=Math.pow(u.distanceToSquared(f),g),d=Math.pow(f.distanceToSquared(h),g);m<1e-4&&(m=1),x<1e-4&&(x=m),d<1e-4&&(d=m),Ph.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,x,m,d),Ih.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,x,m,d),Lh.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,x,m,d)}else this.curveType==="catmullrom"&&(Ph.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Ih.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Lh.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Ph.calc(o),Ih.calc(o),Lh.calc(o)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new B().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function sd(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,l=i*i,o=i*l;return(2*e-2*n+r+a)*o+(-3*e+3*n-2*r-a)*l+r*i+e}function H0(i,t){let e=1-i;return e*e*t}function W0(i,t){return 2*(1-i)*i*t}function X0(i,t){return i*i*t}function xa(i,t,e,n){return H0(i,t)+W0(i,e)+X0(i,n)}function q0(i,t){let e=1-i;return e*e*e*t}function Y0(i,t){let e=1-i;return 3*e*e*i*t}function Q0(i,t){return 3*(1-i)*i*i*t}function Z0(i,t){return i*i*i*t}function _a(i,t,e,n,s){return q0(i,t)+Y0(i,e)+Q0(i,n)+Z0(i,s)}var Na=class extends ii{constructor(t=new xt,e=new xt,n=new xt,s=new xt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new xt){let n=e,s=this.v0,r=this.v1,a=this.v2,l=this.v3;return n.set(_a(t,s.x,r.x,a.x,l.x),_a(t,s.y,r.y,a.y,l.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ml=class extends ii{constructor(t=new B,e=new B,n=new B,s=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new B){let n=e,s=this.v0,r=this.v1,a=this.v2,l=this.v3;return n.set(_a(t,s.x,r.x,a.x,l.x),_a(t,s.y,r.y,a.y,l.y),_a(t,s.z,r.z,a.z,l.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ua=class extends ii{constructor(t=new xt,e=new xt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new xt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new xt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Sl=class extends ii{constructor(t=new B,e=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new B){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new B){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Fa=class extends ii{constructor(t=new xt,e=new xt,n=new xt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new xt){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(xa(t,s.x,r.x,a.x),xa(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},bl=class extends ii{constructor(t=new B,e=new B,n=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new B){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(xa(t,s.x,r.x,a.x),xa(t,s.y,r.y,a.y),xa(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Oa=class extends ii{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new xt){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),l=r-a,o=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(sd(l,o.x,c.x,h.x,u.x),sd(l,o.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new xt().fromArray(s))}return this}},zh=Object.freeze({__proto__:null,ArcCurve:yl,CatmullRomCurve3:vl,CubicBezierCurve:Na,CubicBezierCurve3:Ml,EllipseCurve:Gr,LineCurve:Ua,LineCurve3:Sl,QuadraticBezierCurve:Fa,QuadraticBezierCurve3:bl,SplineCurve:Oa}),wl=class extends ii{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new zh[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,l=this.curves[r],o=l.getLength(),c=o===0?0:1-a/o;return l.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],l=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,o=a.getPoints(l);for(let c=0;c<o.length;c++){let h=o[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new zh[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},ps=class extends wl{constructor(t){super(),this.type="Path",this.currentPoint=new xt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Ua(this.currentPoint.clone(),new xt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Fa(this.currentPoint.clone(),new xt(t,e),new xt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let l=new Na(this.currentPoint.clone(),new xt(t,e),new xt(n,s),new xt(r,a));return this.curves.push(l),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Oa(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let l=this.currentPoint.x,o=this.currentPoint.y;return this.absarc(t+l,e+o,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,l,o){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,l,o),this}absellipse(t,e,n,s,r,a,l,o){let c=new Gr(t,e,n,s,r,a,l,o);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Nn=class extends ps{constructor(t){super(t),this.uuid=Zr(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new ps().fromJSON(s))}return this}};function J0(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=np(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let l,o,c;if(n&&(r=eg(i,t,r,e)),i.length>80*e){l=i[0],o=i[1];let h=l,u=o;for(let f=e;f<s;f+=e){let g=i[f],x=i[f+1];g<l&&(l=g),x<o&&(o=x),g>h&&(h=g),x>u&&(u=x)}c=Math.max(h-l,u-o),c=c!==0?32767/c:0}return za(r,a,e,l,o,c,0),a}function np(i,t,e,n,s){let r;if(s===fg(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=rd(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=rd(a/n|0,i[a],i[a+1],r);return r&&Hr(r,r.next)&&(ka(r),r=r.next),r}function nr(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Hr(e,e.next)||tn(e.prev,e,e.next)===0)){if(ka(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function za(i,t,e,n,s,r,a){if(!i)return;!a&&r&&ag(i,n,s,r);let l=i;for(;i.prev!==i.next;){let o=i.prev,c=i.next;if(r?$0(i,n,s,r):K0(i)){t.push(o.i,i.i,c.i),ka(i),i=c.next,l=c.next;continue}if(i=c,i===l){a?a===1?(i=j0(nr(i),t),za(i,t,e,n,s,r,2)):a===2&&tg(i,t,e,n,s,r):za(nr(i),t,e,n,s,r,1);break}}}function K0(i){let t=i.prev,e=i,n=i.next;if(tn(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,l=t.y,o=e.y,c=n.y,h=Math.min(s,r,a),u=Math.min(l,o,c),f=Math.max(s,r,a),g=Math.max(l,o,c),x=n.next;for(;x!==t;){if(x.x>=h&&x.x<=f&&x.y>=u&&x.y<=g&&ga(s,l,r,o,a,c,x.x,x.y)&&tn(x.prev,x,x.next)>=0)return!1;x=x.next}return!0}function $0(i,t,e,n){let s=i.prev,r=i,a=i.next;if(tn(s,r,a)>=0)return!1;let l=s.x,o=r.x,c=a.x,h=s.y,u=r.y,f=a.y,g=Math.min(l,o,c),x=Math.min(h,u,f),m=Math.max(l,o,c),d=Math.max(h,u,f),p=Bh(g,x,t,e,n),y=Bh(m,d,t,e,n),S=i.prevZ,b=i.nextZ;for(;S&&S.z>=p&&b&&b.z<=y;){if(S.x>=g&&S.x<=m&&S.y>=x&&S.y<=d&&S!==s&&S!==a&&ga(l,h,o,u,c,f,S.x,S.y)&&tn(S.prev,S,S.next)>=0||(S=S.prevZ,b.x>=g&&b.x<=m&&b.y>=x&&b.y<=d&&b!==s&&b!==a&&ga(l,h,o,u,c,f,b.x,b.y)&&tn(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;S&&S.z>=p;){if(S.x>=g&&S.x<=m&&S.y>=x&&S.y<=d&&S!==s&&S!==a&&ga(l,h,o,u,c,f,S.x,S.y)&&tn(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;b&&b.z<=y;){if(b.x>=g&&b.x<=m&&b.y>=x&&b.y<=d&&b!==s&&b!==a&&ga(l,h,o,u,c,f,b.x,b.y)&&tn(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function j0(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Hr(n,s)&&sp(n,e,e.next,s)&&Ba(n,s)&&Ba(s,n)&&(t.push(n.i,e.i,s.i),ka(e),ka(e.next),e=i=s),e=e.next}while(e!==i);return nr(e)}function tg(i,t,e,n,s,r){let a=i;do{let l=a.next.next;for(;l!==a.prev;){if(a.i!==l.i&&cg(a,l)){let o=rp(a,l);a=nr(a,a.next),o=nr(o,o.next),za(a,t,e,n,s,r,0),za(o,t,e,n,s,r,0);return}l=l.next}a=a.next}while(a!==i)}function eg(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let l=t[r]*n,o=r<a-1?t[r+1]*n:i.length,c=np(i,l,o,n,!1);c===c.next&&(c.steiner=!0),s.push(lg(c))}s.sort(ng);for(let r=0;r<s.length;r++)e=ig(s[r],e);return e}function ng(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function ig(i,t){let e=sg(i,t);if(!e)return t;let n=rp(e,i);return nr(n,n.next),nr(e,e.next)}function sg(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(Hr(i,e))return e;do{if(Hr(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;let l=a,o=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=o&&n!==e.x&&ip(s<c?n:r,s,o,c,s<c?r:n,s,e.x,e.y)){let u=Math.abs(s-e.y)/(n-e.x);Ba(e,i)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&rg(a,e)))&&(a=e,h=u)}e=e.next}while(e!==l);return a}function rg(i,t){return tn(i.prev,i,t.prev)<0&&tn(t.next,i,i.next)<0}function ag(i,t,e,n){let s=i;do s.z===0&&(s.z=Bh(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,og(s)}function og(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,l=0;for(let c=0;c<e&&(l++,a=a.nextZ,!!a);c++);let o=e;for(;l>0||o>0&&a;)l!==0&&(o===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,l--):(s=a,a=a.nextZ,o--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function Bh(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function lg(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function ip(i,t,e,n,s,r,a,l){return(s-a)*(t-l)>=(i-a)*(r-l)&&(i-a)*(n-l)>=(e-a)*(t-l)&&(e-a)*(r-l)>=(s-a)*(n-l)}function ga(i,t,e,n,s,r,a,l){return!(i===a&&t===l)&&ip(i,t,e,n,s,r,a,l)}function cg(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!hg(i,t)&&(Ba(i,t)&&Ba(t,i)&&ug(i,t)&&(tn(i.prev,i,t.prev)||tn(i,t.prev,t))||Hr(i,t)&&tn(i.prev,i,i.next)>0&&tn(t.prev,t,t.next)>0)}function tn(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Hr(i,t){return i.x===t.x&&i.y===t.y}function sp(i,t,e,n){let s=Ko(tn(i,t,e)),r=Ko(tn(i,t,n)),a=Ko(tn(e,n,i)),l=Ko(tn(e,n,t));return!!(s!==r&&a!==l||s===0&&Jo(i,e,t)||r===0&&Jo(i,n,t)||a===0&&Jo(e,i,n)||l===0&&Jo(e,t,n))}function Jo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Ko(i){return i>0?1:i<0?-1:0}function hg(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&sp(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Ba(i,t){return tn(i.prev,i,i.next)<0?tn(i,t,i.next)>=0&&tn(i,i.prev,t)>=0:tn(i,t,i.prev)<0||tn(i,i.next,t)<0}function ug(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function rp(i,t){let e=kh(i.i,i.x,i.y),n=kh(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function rd(i,t,e,n){let s=kh(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function ka(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function kh(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function fg(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Vh=class{static triangulate(t,e,n=2){return J0(t,e,n)}},Rs=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];ad(t),od(n,t);let a=t.length;e.forEach(ad);for(let o=0;o<e.length;o++)s.push(a),a+=e[o].length,od(n,e[o]);let l=Vh.triangulate(n,s);for(let o=0;o<l.length;o+=3)r.push(l.slice(o,o+3));return r}};function ad(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function od(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Va=class i extends ni{constructor(t=new Nn([new xt(.5,.5),new xt(-.5,.5),new xt(-.5,-.5),new xt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let l=0,o=t.length;l<o;l++){let c=t[l];a(c)}this.setAttribute("position",new $e(s,3)),this.setAttribute("uv",new $e(r,2)),this.computeVertexNormals();function a(l){let o=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,g=e.bevelThickness!==void 0?e.bevelThickness:.2,x=e.bevelSize!==void 0?e.bevelSize:g-.1,m=e.bevelOffset!==void 0?e.bevelOffset:0,d=e.bevelSegments!==void 0?e.bevelSegments:3,p=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:dg,S,b=!1,P,E,v,R;if(p){S=p.getSpacedPoints(h),b=!0,f=!1;let it=p.isCatmullRomCurve3?p.closed:!1;P=p.computeFrenetFrames(h,it),E=new B,v=new B,R=new B}f||(d=0,g=0,x=0,m=0);let w=l.extractPoints(c),M=w.shape,C=w.holes;!Rs.isClockWise(M)&&(M=M.reverse());for(let it=0,Mt=C.length;it<Mt;it++){let mt=C[it];Rs.isClockWise(mt)&&(C[it]=mt.reverse())}function L(it){let mt=10000000000000001e-36,zt=it[0];for(let At=1;At<=it.length;At++){let fe=At%it.length,Qt=it[fe],be=Qt.x-zt.x,Ee=Qt.y-zt.y,Fe=be*be+Ee*Ee,O=Math.max(Math.abs(Qt.x),Math.abs(Qt.y),Math.abs(zt.x),Math.abs(zt.y)),un=mt*O*O;if(Fe<=un){it.splice(fe,1),At--;continue}zt=Qt}}L(M),C.forEach(L);let U=C.length,k=M;for(let it=0;it<U;it++){let Mt=C[it];M=M.concat(Mt)}function q(it,Mt,mt){return Mt||ne("ExtrudeGeometry: vec does not exist"),it.clone().addScaledVector(Mt,mt)}let V=M.length;function J(it,Mt,mt){let zt,At,fe,Qt=it.x-Mt.x,be=it.y-Mt.y,Ee=mt.x-it.x,Fe=mt.y-it.y,O=Qt*Qt+be*be,un=Qt*Fe-be*Ee;if(Math.abs(un)>Number.EPSILON){let we=Math.sqrt(O),Ge=Math.sqrt(Ee*Ee+Fe*Fe),yt=Mt.x-be/we,sn=Mt.y+Qt/we,ee=mt.x-Fe/Ge,he=mt.y+Ee/Ge,I=((ee-yt)*Fe-(he-sn)*Ee)/(Qt*Fe-be*Ee);zt=yt+Qt*I-it.x,At=sn+be*I-it.y;let T=zt*zt+At*At;if(T<=2)return new xt(zt,At);fe=Math.sqrt(T/2)}else{let we=!1;Qt>Number.EPSILON?Ee>Number.EPSILON&&(we=!0):Qt<-Number.EPSILON?Ee<-Number.EPSILON&&(we=!0):Math.sign(be)===Math.sign(Fe)&&(we=!0),we?(zt=-be,At=Qt,fe=Math.sqrt(O)):(zt=Qt,At=be,fe=Math.sqrt(O/2))}return new xt(zt/fe,At/fe)}let X=[];for(let it=0,Mt=k.length,mt=Mt-1,zt=it+1;it<Mt;it++,mt++,zt++)mt===Mt&&(mt=0),zt===Mt&&(zt=0),X[it]=J(k[it],k[mt],k[zt]);let et=[],gt,Nt=X.concat();for(let it=0,Mt=U;it<Mt;it++){let mt=C[it];gt=[];for(let zt=0,At=mt.length,fe=At-1,Qt=zt+1;zt<At;zt++,fe++,Qt++)fe===At&&(fe=0),Qt===At&&(Qt=0),gt[zt]=J(mt[zt],mt[fe],mt[Qt]);et.push(gt),Nt=Nt.concat(gt)}let ie;if(d===0)ie=Rs.triangulateShape(k,C);else{let it=[],Mt=[];for(let mt=0;mt<d;mt++){let zt=mt/d,At=g*Math.cos(zt*Math.PI/2),fe=x*Math.sin(zt*Math.PI/2)+m;for(let Qt=0,be=k.length;Qt<be;Qt++){let Ee=q(k[Qt],X[Qt],fe);jt(Ee.x,Ee.y,-At),zt===0&&it.push(Ee)}for(let Qt=0,be=U;Qt<be;Qt++){let Ee=C[Qt];gt=et[Qt];let Fe=[];for(let O=0,un=Ee.length;O<un;O++){let we=q(Ee[O],gt[O],fe);jt(we.x,we.y,-At),zt===0&&Fe.push(we)}zt===0&&Mt.push(Fe)}}ie=Rs.triangulateShape(it,Mt)}let $=ie.length,Rt=x+m;for(let it=0;it<V;it++){let Mt=f?q(M[it],Nt[it],Rt):M[it];b?(v.copy(P.normals[0]).multiplyScalar(Mt.x),E.copy(P.binormals[0]).multiplyScalar(Mt.y),R.copy(S[0]).add(v).add(E),jt(R.x,R.y,R.z)):jt(Mt.x,Mt.y,0)}for(let it=1;it<=h;it++)for(let Mt=0;Mt<V;Mt++){let mt=f?q(M[Mt],Nt[Mt],Rt):M[Mt];b?(v.copy(P.normals[it]).multiplyScalar(mt.x),E.copy(P.binormals[it]).multiplyScalar(mt.y),R.copy(S[it]).add(v).add(E),jt(R.x,R.y,R.z)):jt(mt.x,mt.y,u/h*it)}for(let it=d-1;it>=0;it--){let Mt=it/d,mt=g*Math.cos(Mt*Math.PI/2),zt=x*Math.sin(Mt*Math.PI/2)+m;for(let At=0,fe=k.length;At<fe;At++){let Qt=q(k[At],X[At],zt);jt(Qt.x,Qt.y,u+mt)}for(let At=0,fe=C.length;At<fe;At++){let Qt=C[At];gt=et[At];for(let be=0,Ee=Qt.length;be<Ee;be++){let Fe=q(Qt[be],gt[be],zt);b?jt(Fe.x,Fe.y+S[h-1].y,S[h-1].x+mt):jt(Fe.x,Fe.y,u+mt)}}}Bt(),$t();function Bt(){let it=s.length/3;if(f){let Mt=0,mt=V*Mt;for(let zt=0;zt<$;zt++){let At=ie[zt];Ze(At[2]+mt,At[1]+mt,At[0]+mt)}Mt=h+d*2,mt=V*Mt;for(let zt=0;zt<$;zt++){let At=ie[zt];Ze(At[0]+mt,At[1]+mt,At[2]+mt)}}else{for(let Mt=0;Mt<$;Mt++){let mt=ie[Mt];Ze(mt[2],mt[1],mt[0])}for(let Mt=0;Mt<$;Mt++){let mt=ie[Mt];Ze(mt[0]+V*h,mt[1]+V*h,mt[2]+V*h)}}n.addGroup(it,s.length/3-it,0)}function $t(){let it=s.length/3,Mt=0;Ct(k,Mt),Mt+=k.length;for(let mt=0,zt=C.length;mt<zt;mt++){let At=C[mt];Ct(At,Mt),Mt+=At.length}n.addGroup(it,s.length/3-it,1)}function Ct(it,Mt){let mt=it.length;for(;--mt>=0;){let zt=mt,At=mt-1;At<0&&(At=it.length-1);for(let fe=0,Qt=h+d*2;fe<Qt;fe++){let be=V*fe,Ee=V*(fe+1),Fe=Mt+zt+be,O=Mt+At+be,un=Mt+At+Ee,we=Mt+zt+Ee;te(Fe,O,un,we)}}}function jt(it,Mt,mt){o.push(it),o.push(Mt),o.push(mt)}function Ze(it,Mt,mt){Me(it),Me(Mt),Me(mt);let zt=s.length/3,At=y.generateTopUV(n,s,zt-3,zt-2,zt-1);Le(At[0]),Le(At[1]),Le(At[2])}function te(it,Mt,mt,zt){Me(it),Me(Mt),Me(zt),Me(Mt),Me(mt),Me(zt);let At=s.length/3,fe=y.generateSideWallUV(n,s,At-6,At-3,At-2,At-1);Le(fe[0]),Le(fe[1]),Le(fe[3]),Le(fe[1]),Le(fe[2]),Le(fe[3])}function Me(it){s.push(o[it*3+0]),s.push(o[it*3+1]),s.push(o[it*3+2])}function Le(it){r.push(it.x),r.push(it.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return pg(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let l=e[t.shapes[r]];n.push(l)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new zh[s.type]().fromJSON(s)),new i(n,t.options)}},dg={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],l=t[n*3],o=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new xt(r,a),new xt(l,o),new xt(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],l=t[e*3+1],o=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],f=t[s*3],g=t[s*3+1],x=t[s*3+2],m=t[r*3],d=t[r*3+1],p=t[r*3+2];return Math.abs(l-h)<Math.abs(a-c)?[new xt(a,1-o),new xt(c,1-u),new xt(f,1-x),new xt(m,1-p)]:[new xt(l,1-o),new xt(h,1-u),new xt(g,1-x),new xt(d,1-p)]}};function pg(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var ir=class i extends ni{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,l=Math.floor(n),o=Math.floor(s),c=l+1,h=o+1,u=t/l,f=e/o,g=[],x=[],m=[],d=[];for(let p=0;p<h;p++){let y=p*f-a;for(let S=0;S<c;S++){let b=S*u-r;x.push(b,-y,0),m.push(0,0,1),d.push(S/l),d.push(1-p/o)}}for(let p=0;p<o;p++)for(let y=0;y<l;y++){let S=y+c*p,b=y+c*(p+1),P=y+1+c*(p+1),E=y+1+c*p;g.push(S,b,E),g.push(b,P,E)}this.setIndex(g),this.setAttribute("position",new $e(x,3)),this.setAttribute("normal",new $e(m,3)),this.setAttribute("uv",new $e(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Ga=class i extends ni{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let l=[],o=[],c=[],h=[],u=t,f=(e-t)/s,g=new B,x=new xt;for(let m=0;m<=s;m++){for(let d=0;d<=n;d++){let p=r+d/n*a;g.x=u*Math.cos(p),g.y=u*Math.sin(p),o.push(g.x,g.y,g.z),c.push(0,0,1),x.x=(g.x/e+1)/2,x.y=(g.y/e+1)/2,h.push(x.x,x.y)}u+=f}for(let m=0;m<s;m++){let d=m*(n+1);for(let p=0;p<n;p++){let y=p+d,S=y,b=y+n+1,P=y+n+2,E=y+1;l.push(S,b,E),l.push(b,P,E)}}this.setIndex(l),this.setAttribute("position",new $e(o,3)),this.setAttribute("normal",new $e(c,3)),this.setAttribute("uv",new $e(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Wr=class i extends ni{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,l=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:l},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let o=Math.min(a+l,Math.PI),c=0,h=[],u=new B,f=new B,g=[],x=[],m=[],d=[];for(let p=0;p<=n;p++){let y=[],S=p/n,b=a+S*l,P=t*Math.cos(b),E=Math.sqrt(t*t-P*P),v=0;p===0&&a===0?v=.5/e:p===n&&o===Math.PI&&(v=-.5/e);for(let R=0;R<=e;R++){let w=R/e,M=s+w*r;u.x=-E*Math.cos(M),u.y=P,u.z=E*Math.sin(M),x.push(u.x,u.y,u.z),f.copy(u).normalize(),m.push(f.x,f.y,f.z),d.push(w+v,1-S),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){let S=h[p][y+1],b=h[p][y],P=h[p+1][y],E=h[p+1][y+1];(p!==0||a>0)&&g.push(S,b,E),(p!==n-1||o<Math.PI)&&g.push(b,P,E)}this.setIndex(g),this.setAttribute("position",new $e(x,3)),this.setAttribute("normal",new $e(m,3)),this.setAttribute("uv",new $e(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function cr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(ld(s))s.isRenderTargetTexture?(se("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(ld(s[0])){let r=[];for(let a=0,l=s.length;a<l;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Un(i){let t={};for(let e=0;e<i.length;e++){let n=cr(i[e]);for(let s in n)t[s]=n[s]}return t}function ld(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function mg(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function yu(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ce.workingColorSpace}var ap={clone:cr,merge:Un},gg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,xg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,si=class extends Ps{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gg,this.fragmentShader=xg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=cr(t.uniforms),this.uniformsGroups=mg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Ft().setHex(s.value);break;case"v2":this.uniforms[n].value=new xt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new B().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Qe().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ce().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ze().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Tl=class extends si{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ha=class extends Ps{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ft(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ft(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ac,this.normalScale=new xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ti,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Al=class extends Ps{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Gd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},El=class extends Ps{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ir(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function $o(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Ls=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let l=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===l)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let l=e[1];t<l&&(n=2,r=l);for(let o=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===o)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let l=n+a>>>1;t<e[l]?a=l:n=l+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Rl=class extends Ls{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Uh,endingEnd:Uh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,l=s[r],o=s[a];if(l===void 0)switch(this.getSettings_().endingStart){case Fh:r=t,l=2*e-n;break;case Oh:r=s.length-2,l=e+s[r]-s[r+1];break;default:r=t,l=n}if(o===void 0)switch(this.getSettings_().endingEnd){case Fh:a=t,o=2*n-e;break;case Oh:a=1,o=n+s[1]-s[0];break;default:a=t-1,o=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-l),this._weightNext=c/(o-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=t*l,c=o-l,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,g=this._weightNext,x=(n-e)/(s-e),m=x*x,d=m*x,p=-f*d+2*f*m-f*x,y=(1+f)*d+(-1.5-2*f)*m+(-.5+f)*x+1,S=(-1-g)*d+(1.5+g)*m+.5*x,b=g*d-g*m;for(let P=0;P!==l;++P)r[P]=p*a[h+P]+y*a[c+P]+S*a[o+P]+b*a[u+P];return r}},Cl=class extends Ls{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=t*l,c=o-l,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==l;++f)r[f]=a[c+f]*u+a[o+f]*h;return r}},Pl=class extends Ls{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Il=class extends Ls{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=t*l,c=o-l,h=this.inTangents,u=this.outTangents;if(!h||!u){let x=(n-e)/(s-e),m=1-x;for(let d=0;d!==l;++d)r[d]=a[c+d]*m+a[o+d]*x;return r}let f=l*2,g=t-1;for(let x=0;x!==l;++x){let m=a[c+x],d=a[o+x],p=g*f+x*2,y=u[p],S=u[p+1],b=t*f+x*2,P=h[b],E=h[b+1],v=yg(n,e,y,P,s);r[x]=op(v,m,S,E,d)}return r}};function op(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function _g(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function yg(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let l=op(r,t,e,n,s)-i;if(Math.abs(l)<1e-10)break;let o=_g(r,t,e,n,s);if(Math.abs(o)<1e-10)break;r=Math.max(0,Math.min(1,r-l/o))}return r}var ri=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ir(e,this.TimeBufferType),this.values=Ir(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ir(t.times,Array),values:Ir(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),$o(t.settings)&&(n.settings={inTangents:Ir(t.settings.inTangents,Array),outTangents:Ir(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Pl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Cl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Rl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Il(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case ya:e=this.InterpolantFactoryMethodDiscrete;break;case dl:e=this.InterpolantFactoryMethodLinear;break;case nl:e=this.InterpolantFactoryMethodSmooth;break;case Nh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return se("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ya;case this.InterpolantFactoryMethodLinear:return dl;case this.InterpolantFactoryMethodSmooth:return nl;case this.InterpolantFactoryMethodBezier:return Nh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;$o(this.settings)&&(cd(this.settings.inTangents,t),cd(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;$o(this.settings)&&(hd(this.settings.inTangents,t),hd(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let l=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*l,a*l)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(ne("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(ne("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let l=0;l!==r;l++){let o=n[l];if(typeof o=="number"&&isNaN(o)){ne("KeyframeTrack: Time is not a valid number.",this,l,o),t=!1;break}if(a!==null&&a>o){ne("KeyframeTrack: Out of order keys.",this,l,o,a),t=!1;break}a=o}if(s!==void 0&&y0(s))for(let l=0,o=s.length;l!==o;++l){let c=s[l];if(isNaN(c)){ne("KeyframeTrack: Value is not a valid number.",this,l,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===nl,r=t.length-1,a=1;for(let l=1;l<r;++l){let o=!1,c=t[l],h=t[l+1];if(c!==h&&(l!==1||c!==t[0]))if(s)o=!0;else{let u=l*n,f=u-n,g=u+n;for(let x=0;x!==n;++x){let m=e[u+x];if(m!==e[f+x]||m!==e[g+x]){o=!0;break}}}if(o){if(l!==a){t[a]=t[l];let u=l*n,f=a*n;for(let g=0;g!==n;++g)e[f+g]=e[u+g]}++a}}if(r>0){t[a]=t[r];for(let l=r*n,o=a*n,c=0;c!==n;++c)e[o+c]=e[l+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,$o(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function cd(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function hd(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}ri.prototype.ValueTypeName="";ri.prototype.TimeBufferType=Float32Array;ri.prototype.ValueBufferType=Float32Array;ri.prototype.DefaultInterpolation=dl;var Ds=class extends ri{constructor(t,e,n){super(t,e,n)}};Ds.prototype.ValueTypeName="bool";Ds.prototype.ValueBufferType=Array;Ds.prototype.DefaultInterpolation=ya;Ds.prototype.InterpolantFactoryMethodLinear=void 0;Ds.prototype.InterpolantFactoryMethodSmooth=void 0;var Ll=class extends ri{constructor(t,e,n,s){super(t,e,n,s)}};Ll.prototype.ValueTypeName="color";var Dl=class extends ri{constructor(t,e,n,s){super(t,e,n,s)}};Dl.prototype.ValueTypeName="number";var Nl=class extends Ls{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,l=this.valueSize,o=(n-e)/(s-e),c=t*l;for(let h=c+l;c!==h;c+=4)Qn.slerpFlat(r,0,a,c-l,a,c,o);return r}},Wa=class extends ri{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Nl(this.times,this.values,this.getValueSize(),t)}};Wa.prototype.ValueTypeName="quaternion";Wa.prototype.InterpolantFactoryMethodSmooth=void 0;var Ns=class extends ri{constructor(t,e,n){super(t,e,n)}};Ns.prototype.ValueTypeName="string";Ns.prototype.ValueBufferType=Array;Ns.prototype.DefaultInterpolation=ya;Ns.prototype.InterpolantFactoryMethodLinear=void 0;Ns.prototype.InterpolantFactoryMethodSmooth=void 0;var Ul=class extends ri{constructor(t,e,n,s){super(t,e,n,s)}};Ul.prototype.ValueTypeName="vector";var Fl=class{constructor(t,e,n){let s=this,r=!1,a=0,l=0,o,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){l++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,l),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,l),a===l&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),o?o(h):h},this.setURLModifier=function(h){return o=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let g=c[u],x=c[u+1];if(g.global&&(g.lastIndex=0),g.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},lp=new Fl,Ol=class{constructor(t){this.manager=t!==void 0?t:lp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Ol.DEFAULT_MATERIAL_NAME="__DEFAULT";var Xa=class extends pn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ft(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},qa=class extends Xa{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(pn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ft(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Dh=new ze,ud=new B,fd=new B,zl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new xt(512,512),this.mapType=Jn,this.map=null,this.mapPass=null,this.matrix=new ze,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Is,this._frameExtents=new xt(1,1),this._viewportCount=1,this._viewports=[new Qe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;ud.setFromMatrixPosition(t.matrixWorld),e.position.copy(ud),fd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(fd),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Dh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Dh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,l=s?s.w/r.y:1,o=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Fr||t.reversedDepth?e.set(.5*a,0,0,.5*a+o,0,.5*l,0,.5*l+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+o,0,.5*l,0,.5*l+c,0,0,.5,.5,0,0,0,1),e.multiply(Dh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},jo=new B,tl=new Qn,Bi=new B,Ya=class extends pn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ze,this.projectionMatrix=new ze,this.projectionMatrixInverse=new ze,this.coordinateSystem=di,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(jo,tl,Bi),Bi.x===1&&Bi.y===1&&Bi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(jo,tl,Bi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(jo,tl,Bi),Bi.x===1&&Bi.y===1&&Bi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(jo,tl,Bi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Es=new B,dd=new xt,pd=new xt,Vn=class extends Ya{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=pl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(oh*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return pl*2*Math.atan(Math.tan(oh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Es.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Es.x,Es.y).multiplyScalar(-t/Es.z),Es.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Es.x,Es.y).multiplyScalar(-t/Es.z)}getViewSize(t,e){return this.getViewBounds(t,dd,pd),e.subVectors(pd,dd)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(oh*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let o=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/o,e-=a.offsetY*n/c,s*=a.width/o,n*=a.height/c}let l=this.filmOffset;l!==0&&(r+=t*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Qa=class extends Ya{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,l=s+e,o=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,l-=h*this.view.offsetY,o=l-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,l,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Gh=class extends zl{constructor(){super(new Qa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Za=class extends Xa{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(pn.DEFAULT_UP),this.updateMatrix(),this.target=new pn,this.shadow=new Gh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Lr=-90,Dr=1,Xr=class extends pn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Vn(Lr,Dr,t,e);s.layers=this.layers,this.add(s);let r=new Vn(Lr,Dr,t,e);r.layers=this.layers,this.add(r);let a=new Vn(Lr,Dr,t,e);a.layers=this.layers,this.add(a);let l=new Vn(Lr,Dr,t,e);l.layers=this.layers,this.add(l);let o=new Vn(Lr,Dr,t,e);o.layers=this.layers,this.add(o);let c=new Vn(Lr,Dr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,l,o]=e;for(let c of e)this.remove(c);if(t===di)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(t===Fr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,l,o,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),g=t.getActiveMipmapLevel(),x=t.xr.enabled;t.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let d=!1;t.isWebGLRenderer===!0?d=t.state.buffers.depth.getReversed():d=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,3,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,4,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=m,t.setRenderTarget(n,5,s),d&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,g),t.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},Bl=class extends Vn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var vu="\\[\\]\\.:\\/",vg=new RegExp("["+vu+"]","g"),Mu="[^"+vu+"]",Mg="[^"+vu.replace("\\.","")+"]",Sg=/((?:WC+[\/:])*)/.source.replace("WC",Mu),bg=/(WCOD+)?/.source.replace("WCOD",Mg),wg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Mu),Tg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Mu),Ag=new RegExp("^"+Sg+bg+wg+Tg+"$"),Eg=["material","materials","bones","map"],el=["__proto__","constructor","prototype"],Hh=class{constructor(t,e,n){let s=n||Ke.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ke=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(vg,"")}static parseTrackName(t){let e=Ag.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Eg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let l=r[a];if(l.name===e||l.uuid===e)return l;let o=n(l.children);if(o)return o}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){se("PropertyBinding: No target node found for track: "+this.path+".");return}if(el.includes(n)||el.includes(e.objectIndex)||el.includes(s)||el.includes(r)){ne("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){ne("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){ne("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){ne("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){ne("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){ne("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){ne("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){ne("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;ne("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let l=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?l=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let o=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){ne("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){ne("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){ne("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}o=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(o=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(o=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[o],this.setValue=this.SetterByBindingTypeAndVersioning[o][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ke.Composite=Hh;Ke.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ke.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ke.prototype.GetterByBindingType=[Ke.prototype._getValue_direct,Ke.prototype._getValue_array,Ke.prototype._getValue_arrayElement,Ke.prototype._getValue_toArray];Ke.prototype.SetterByBindingTypeAndVersioning=[[Ke.prototype._setValue_direct,Ke.prototype._setValue_direct_setNeedsUpdate,Ke.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ke.prototype._setValue_array,Ke.prototype._setValue_array_setNeedsUpdate,Ke.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ke.prototype._setValue_arrayElement,Ke.prototype._setValue_arrayElement_setNeedsUpdate,Ke.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ke.prototype._setValue_fromArray,Ke.prototype._setValue_fromArray_setNeedsUpdate,Ke.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var $M=new Float32Array(1);var md=new ze,Ja=class{constructor(t,e,n=0,s=1/0){this.ray=new Ra(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Br,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):ne("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return md.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(md),this}intersectObject(t,e=!0,n=[]){return Wh(t,this,n,e),n.sort(gd),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Wh(t[s],this,n,e);return n.sort(gd),n}};function gd(i,t){return i.distance-t.distance}function Wh(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,l=r.length;a<l;a++)Wh(r[a],t,e,!0)}}var Eu=class Eu{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};Eu.prototype.isMatrix2=!0;var Xh=Eu,xd=new xt,kl=class{constructor(t=new xt(1/0,1/0),e=new xt(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=xd.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,xd).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}};var Ka=class{constructor(){this.type="ShapePath",this.color=new Ft,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(t,e){return this.currentPath=new ps,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,s){return this.currentPath.quadraticCurveTo(t,e,n,s),this}bezierCurveTo(t,e,n,s,r,a){return this.currentPath.bezierCurveTo(t,e,n,s,r,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(){function t(o,c){let h=!1,u=c.length;for(let f=0,g=u-1;f<u;g=f++){let x=c[f],m=c[g];x.y>o.y!=m.y>o.y&&o.x<(m.x-x.x)*(o.y-x.y)/(m.y-x.y)+x.x&&(h=!h)}return h}function e(o,c){let h=c.getCenter(new xt);if(t(h,o))return h;let u=h.y,f=[],g=o.length;for(let x=0;x<g;x++){let m=o[x],d=o[(x+1)%g];if(m.y>u!=d.y>u){let p=m.x+(u-m.y)*(d.x-m.x)/(d.y-m.y);f.push(p)}}return f.length>1&&(f.sort((x,m)=>x-m),h.x=(f[0]+f[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(se('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let s=n==="nonzero"?(o=>o!==0):(o=>(o&1)!==0),r=[];for(let o of this.subPaths){let c=o.getPoints();if(c.length<3)continue;let h=Rs.area(c);if(h===0)continue;let u=new kl;for(let f=0;f<c.length;f++)u.expandByPoint(c[f]);r.push({subPath:o,points:c,boundingBox:u,interiorPoint:e(c,u),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((o,c)=>c.absArea-o.absArea);for(let o=0;o<r.length;o++){let c=r[o],h=0;for(let u=o-1;u>=0;u--){let f=r[u];if(f.boundingBox.containsBox(c.boundingBox)&&t(c.interiorPoint,f.points)){c.container=f.exclude?f.container:f,h=f.winding,c.winding+=h;break}}s(c.winding)===s(h)&&(c.exclude=!0)}for(let o of r)o.exclude||(o.role=o.container===null||o.container.role==="hole"?"outer":"hole");let a=[],l=new Map;for(let o of r){if(o.exclude||o.role!=="outer")continue;let c=new Nn;c.curves=o.subPath.curves,a.push(c),l.set(o,c)}for(let o of r){if(o.exclude||o.role!=="hole")continue;let c=l.get(o.container);if(!c)continue;let h=new ps;h.curves=o.subPath.curves,c.holes.push(h)}return a}};function Su(i,t,e,n){let s=Rg(n);switch(e){case hu:return i*t;case ql:return i*t/s.components*s.byteLength;case Yl:return i*t/s.components*s.byteLength;case Os:return i*t*2/s.components*s.byteLength;case Ql:return i*t*2/s.components*s.byteLength;case uu:return i*t*3/s.components*s.byteLength;case Ri:return i*t*4/s.components*s.byteLength;case Zl:return i*t*4/s.components*s.byteLength;case no:case io:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case so:case ro:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Kl:case jl:return Math.max(i,16)*Math.max(t,8)/4;case Jl:case $l:return Math.max(i,8)*Math.max(t,8)/2;case tc:case ec:case ic:case sc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case nc:case ao:case rc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ac:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case oc:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case lc:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case cc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case hc:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case uc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case fc:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case dc:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case pc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case mc:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case gc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case xc:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case _c:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case yc:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case vc:case Mc:case Sc:return Math.ceil(i/4)*Math.ceil(t/4)*16;case bc:case wc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case oo:case Tc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Rg(i){switch(i){case Jn:case au:return{byteLength:1,components:1};case Qr:case ou:case Ei:return{byteLength:2,components:1};case Wl:case Xl:return{byteLength:2,components:4};case Ai:case Hl:case ai:return{byteLength:4,components:1};case lu:case cu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?se("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Pp(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Pg(i){let t=new WeakMap;function e(o,c){let h=o.array,u=o.usage,f=h.byteLength,g=i.createBuffer();i.bindBuffer(c,g),i.bufferData(c,h,u),o.onUploadCallback();let x;if(h instanceof Float32Array)x=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)x=i.HALF_FLOAT;else if(h instanceof Uint16Array)x=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)x=i.SHORT;else if(h instanceof Uint32Array)x=i.UNSIGNED_INT;else if(h instanceof Int32Array)x=i.INT;else if(h instanceof Int8Array)x=i.BYTE;else if(h instanceof Uint8Array)x=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)x=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:x,bytesPerElement:h.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,c,h){let u=c.array,f=c.updateRanges;if(i.bindBuffer(h,o),f.length===0)i.bufferSubData(h,0,u);else{f.sort(s);let g=0;for(let x=1;x<f.length;x++){let m=f[g],d=f[x];d.start<=m.start+m.count+1?m.count=Math.max(m.count,d.start+d.count-m.start):(++g,f[g]=d)}f.length=g+1;for(let x=0,m=f.length;x<m;x++){let d=f[x];i.bufferSubData(h,d.start*u.BYTES_PER_ELEMENT,u,d.start,d.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o,c){return o.start-c.start}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function a(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function l(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let h=t.get(o);if(h===void 0)t.set(o,e(o,c));else if(h.version<o.version){if(h.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,o,c),h.version=o.version}}return{get:r,remove:a,update:l}}var Ig=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Lg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Dg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ng=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ug=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Fg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Og=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,zg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Bg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,kg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Vg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Gg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Hg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Wg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Xg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,qg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Yg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Qg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Zg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Jg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Kg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,$g=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,jg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,tx=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ex=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,nx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ix=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,sx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,rx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ax="gl_FragColor = linearToOutputTexel( gl_FragColor );",ox=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,lx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,cx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,hx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ux=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,dx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,px=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,mx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,gx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,xx=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,_x=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,yx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,vx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Sx=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,bx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,wx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Tx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ax=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ex=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Rx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Cx=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Px=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ix=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Lx=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Dx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Nx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ux=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ox=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,zx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Bx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,kx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Vx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Gx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Wx=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Yx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Zx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Jx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$x=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,jx=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,t1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,e1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,n1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,i1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,s1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,r1=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,a1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,o1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,l1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,c1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,h1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,u1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,f1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,d1=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,p1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,m1=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,g1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,x1=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,_1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,y1=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,v1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,M1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,S1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,b1=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,w1=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,T1=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,A1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,E1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,R1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,C1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,P1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,I1=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,L1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,D1=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,N1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,U1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,F1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,O1=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,z1=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,B1=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,k1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,V1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,G1=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,H1=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,W1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,X1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,q1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Y1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Q1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Z1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,J1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,K1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,j1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,t_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,e_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,n_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,i_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,s_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,r_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,a_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,o_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,l_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,c_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ve={alphahash_fragment:Ig,alphahash_pars_fragment:Lg,alphamap_fragment:Dg,alphamap_pars_fragment:Ng,alphatest_fragment:Ug,alphatest_pars_fragment:Fg,aomap_fragment:Og,aomap_pars_fragment:zg,batching_pars_vertex:Bg,batching_vertex:kg,begin_vertex:Vg,beginnormal_vertex:Gg,bsdfs:Hg,iridescence_fragment:Wg,bumpmap_pars_fragment:Xg,clipping_planes_fragment:qg,clipping_planes_pars_fragment:Yg,clipping_planes_pars_vertex:Qg,clipping_planes_vertex:Zg,color_fragment:Jg,color_pars_fragment:Kg,color_pars_vertex:$g,color_vertex:jg,common:tx,defaultnormal_vertex:ex,displacementmap_pars_vertex:nx,displacementmap_vertex:ix,emissivemap_fragment:sx,emissivemap_pars_fragment:rx,colorspace_fragment:ax,colorspace_pars_fragment:ox,envmap_fragment:lx,envmap_common_pars_fragment:cx,envmap_pars_fragment:hx,envmap_pars_vertex:ux,envmap_physical_pars_fragment:Sx,envmap_vertex:fx,fog_vertex:dx,fog_pars_vertex:px,fog_fragment:mx,fog_pars_fragment:gx,gradientmap_pars_fragment:xx,lightmap_pars_fragment:_x,lights_lambert_fragment:yx,lights_lambert_pars_fragment:vx,lights_pars_begin:Mx,lights_toon_fragment:bx,lights_toon_pars_fragment:wx,lights_phong_fragment:Tx,lights_phong_pars_fragment:Ax,lights_physical_fragment:Ex,lights_physical_pars_fragment:Rx,lights_fragment_begin:Cx,lights_fragment_maps:Px,lights_fragment_end:Ix,lightprobes_pars_fragment:Lx,logdepthbuf_fragment:Dx,logdepthbuf_pars_fragment:Nx,logdepthbuf_pars_vertex:Ux,logdepthbuf_vertex:Fx,map_fragment:Ox,map_pars_fragment:zx,map_particle_fragment:Bx,map_particle_pars_fragment:kx,metalnessmap_fragment:Vx,metalnessmap_pars_fragment:Gx,morphinstance_vertex:Hx,morphcolor_vertex:Wx,morphnormal_vertex:Xx,morphtarget_pars_vertex:qx,morphtarget_vertex:Yx,normal_fragment_begin:Qx,normal_fragment_maps:Zx,normal_pars_fragment:Jx,normal_pars_vertex:Kx,normal_vertex:$x,normalmap_pars_fragment:jx,clearcoat_normal_fragment_begin:t1,clearcoat_normal_fragment_maps:e1,clearcoat_pars_fragment:n1,iridescence_pars_fragment:i1,opaque_fragment:s1,packing:r1,premultiplied_alpha_fragment:a1,project_vertex:o1,dithering_fragment:l1,dithering_pars_fragment:c1,roughnessmap_fragment:h1,roughnessmap_pars_fragment:u1,shadowmap_pars_fragment:f1,shadowmap_pars_vertex:d1,shadowmap_vertex:p1,shadowmask_pars_fragment:m1,skinbase_vertex:g1,skinning_pars_vertex:x1,skinning_vertex:_1,skinnormal_vertex:y1,specularmap_fragment:v1,specularmap_pars_fragment:M1,tonemapping_fragment:S1,tonemapping_pars_fragment:b1,transmission_fragment:w1,transmission_pars_fragment:T1,uv_pars_fragment:A1,uv_pars_vertex:E1,uv_vertex:R1,worldpos_vertex:C1,background_vert:P1,background_frag:I1,backgroundCube_vert:L1,backgroundCube_frag:D1,cube_vert:N1,cube_frag:U1,depth_vert:F1,depth_frag:O1,distance_vert:z1,distance_frag:B1,equirect_vert:k1,equirect_frag:V1,linedashed_vert:G1,linedashed_frag:H1,meshbasic_vert:W1,meshbasic_frag:X1,meshlambert_vert:q1,meshlambert_frag:Y1,meshmatcap_vert:Q1,meshmatcap_frag:Z1,meshnormal_vert:J1,meshnormal_frag:K1,meshphong_vert:$1,meshphong_frag:j1,meshphysical_vert:t_,meshphysical_frag:e_,meshtoon_vert:n_,meshtoon_frag:i_,points_vert:s_,points_frag:r_,shadow_vert:a_,shadow_frag:o_,sprite_vert:l_,sprite_frag:c_},ho=class extends Hn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Ia(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Vr(5,5,5),r=new si({name:"CubemapFromEquirect",uniforms:cr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:bn,blending:rr});r.uniforms.tEquirect.value=e;let a=new an(s,r),l=e.minFilter;return e.minFilter===or&&(e.minFilter=Gn),new Xr(1,10,this).update(t,a),e.minFilter=l,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Pc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Xr(1,10,null),this._boxMesh=new an(new Vr(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===ms||t.mapping===Fs?(this._cubemapMaterial===null&&(this._cubemapMaterial=hp(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=cp(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=hp(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=cp(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Ic(i,t,e){return new ho(i,{minFilter:or,generateMipmaps:t,type:Ei,colorSpace:va,depthBuffer:e})}function $r(i,t,e){return new si({name:i,uniforms:t,vertexShader:ve.cube_vert,fragmentShader:e,side:bn,blending:rr,depthTest:!1,depthWrite:!1})}function cp(i){return $r(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function hp(i){return $r(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var h_=256,up=256,u_=512,Pu=class{constructor(t){this._cubeMapGenerator=new Pc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(Ec(6/r),16),h_),l=Math.min(2*a,up),o=2/l,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-o*o/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Ic(a,!1,!1),n.texture.minFilter=Gn);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=f_());let f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/l),f.sourceSize.value=l,f.radius.value=a>16?Math.ceil(4*h/o):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===ms||t.mapping===Fs?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Ec(s),up),u_);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Ic(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function f_(){return $r("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Lt={common:{diffuse:{value:new Ft(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ce},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ce}},envmap:{envMap:{value:null},envMapRotation:{value:new ce},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ce}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ce}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ce},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ce},normalScale:{value:new xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ce},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ce}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ce}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ce}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ft(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ft(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0},uvTransform:{value:new ce}},sprite:{diffuse:{value:new Ft(16777215)},opacity:{value:1},center:{value:new xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ce},alphaMap:{value:null},alphaMapTransform:{value:new ce},alphaTest:{value:0}}},Ji={basic:{uniforms:Un([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.fog]),vertexShader:ve.meshbasic_vert,fragmentShader:ve.meshbasic_frag},lambert:{uniforms:Un([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,Lt.lights,{emissive:{value:new Ft(0)},envMapIntensity:{value:1}}]),vertexShader:ve.meshlambert_vert,fragmentShader:ve.meshlambert_frag},phong:{uniforms:Un([Lt.common,Lt.specularmap,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,Lt.lights,{emissive:{value:new Ft(0)},specular:{value:new Ft(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ve.meshphong_vert,fragmentShader:ve.meshphong_frag},standard:{uniforms:Un([Lt.common,Lt.envmap,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.roughnessmap,Lt.metalnessmap,Lt.fog,Lt.lights,{emissive:{value:new Ft(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag},toon:{uniforms:Un([Lt.common,Lt.aomap,Lt.lightmap,Lt.emissivemap,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.gradientmap,Lt.fog,Lt.lights,{emissive:{value:new Ft(0)}}]),vertexShader:ve.meshtoon_vert,fragmentShader:ve.meshtoon_frag},matcap:{uniforms:Un([Lt.common,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,Lt.fog,{matcap:{value:null}}]),vertexShader:ve.meshmatcap_vert,fragmentShader:ve.meshmatcap_frag},points:{uniforms:Un([Lt.points,Lt.fog]),vertexShader:ve.points_vert,fragmentShader:ve.points_frag},dashed:{uniforms:Un([Lt.common,Lt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ve.linedashed_vert,fragmentShader:ve.linedashed_frag},depth:{uniforms:Un([Lt.common,Lt.displacementmap]),vertexShader:ve.depth_vert,fragmentShader:ve.depth_frag},normal:{uniforms:Un([Lt.common,Lt.bumpmap,Lt.normalmap,Lt.displacementmap,{opacity:{value:1}}]),vertexShader:ve.meshnormal_vert,fragmentShader:ve.meshnormal_frag},sprite:{uniforms:Un([Lt.sprite,Lt.fog]),vertexShader:ve.sprite_vert,fragmentShader:ve.sprite_frag},background:{uniforms:{uvTransform:{value:new ce},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ve.background_vert,fragmentShader:ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ce}},vertexShader:ve.backgroundCube_vert,fragmentShader:ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ve.cube_vert,fragmentShader:ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ve.equirect_vert,fragmentShader:ve.equirect_frag},distance:{uniforms:Un([Lt.common,Lt.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ve.distance_vert,fragmentShader:ve.distance_frag},shadow:{uniforms:Un([Lt.lights,Lt.fog,{color:{value:new Ft(0)},opacity:{value:1}}]),vertexShader:ve.shadow_vert,fragmentShader:ve.shadow_frag}};Ji.physical={uniforms:Un([Ji.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ce},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ce},clearcoatNormalScale:{value:new xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ce},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ce},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ce},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ce},sheen:{value:0},sheenColor:{value:new Ft(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ce},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ce},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ce},transmissionSamplerSize:{value:new xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ce},attenuationDistance:{value:0},attenuationColor:{value:new Ft(0)},specularColor:{value:new Ft(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ce},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ce},anisotropyVector:{value:new xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ce}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag};var Rc={r:0,b:0,g:0},d_=new ze,Ip=new ce;Ip.set(-1,0,0,0,1,0,0,0,1);function p_(i,t,e,n,s,r){let a=new Ft(0),l=s===!0?0:1,o,c,h=null,u=0,f=null,g=new WeakMap,x=null;function m(P){let E=P.isScene===!0?P.background:null;if(E&&E.isTexture){let v=E.mapping;(v===ms||v===Fs||v===to||v===eo)&&P.backgroundBlurriness>0&&E.isPMREMTexture===!1?E=d(P):E=t.get(E)}return E}function d(P){let E=P.background,v=g.get(P);v===void 0&&(v={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){v.texture.removeEventListener("dispose",v.onTextureDispose),v.texture=null,v.renderTarget.dispose(),v.renderTarget=null}},g.set(P,v));let R=P.backgroundBlurriness;if(v.texture!==E||v.version!==E.pmremVersion||v.blurriness!==R){let w=E.image;if(!(w&&(E.isCubeTexture===!0?w.length===6&&w.includes(void 0)===!1:w.height>0)))return null;x===null&&(x=new Pu(i)),v.renderTarget=x.fromTexture(E,R,v.renderTarget),v.texture!==E&&(v.texture!==null&&v.texture.removeEventListener("dispose",v.onTextureDispose),E.addEventListener("dispose",v.onTextureDispose),v.texture=E),v.version=E.pmremVersion,v.blurriness=R}return v.renderTarget.texture}function p(P){let E=!1,v=m(P);v===null?S(a,l):v&&v.isColor&&(S(v,1),E=!0);let R=i.xr.getEnvironmentBlendMode();R==="additive"?e.buffers.color.setClear(0,0,0,1,r):R==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||E)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(P,E){let v=m(E);v&&v.isCubeTexture?(c===void 0&&(c=new an(new Vr(1,1,1),new si({name:"BackgroundCubeMaterial",uniforms:cr(Ji.backgroundCube.uniforms),vertexShader:Ji.backgroundCube.vertexShader,fragmentShader:Ji.backgroundCube.fragmentShader,side:bn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(R,w,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(d_.makeRotationFromEuler(E.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Ip),c.material.toneMapped=Ce.getTransfer(v.colorSpace)!==ke,(h!==v||u!==v.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,f=i.toneMapping),c.layers.enableAll(),P.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(o===void 0&&(o=new an(new ir(2,2),new si({name:"BackgroundMaterial",uniforms:cr(Ji.background.uniforms),vertexShader:Ji.background.vertexShader,fragmentShader:Ji.background.fragmentShader,side:Us,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),o.geometry.deleteAttribute("normal"),Object.defineProperty(o.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(o)),o.material.uniforms.t2D.value=v,o.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,o.material.toneMapped=Ce.getTransfer(v.colorSpace)!==ke,v.matrixAutoUpdate===!0&&v.updateMatrix(),o.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==i.toneMapping)&&(o.material.needsUpdate=!0,h=v,u=v.version,f=i.toneMapping),o.layers.enableAll(),P.unshift(o,o.geometry,o.material,0,0,null))}function S(P,E){P.getRGB(Rc,yu(i)),e.buffers.color.setClear(Rc.r,Rc.g,Rc.b,E,r)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),o!==void 0&&(o.geometry.dispose(),o.material.dispose(),o=void 0),g=new WeakMap,x!==null&&(x.dispose(),x=null)}return{getClearColor:function(){return a},setClearColor:function(P,E=1){a.set(P),l=E,S(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(P){l=P,S(a,l)},render:p,addToRenderList:y,dispose:b}}function m_(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function l(C,D,L,U,k){let q=!1,V=u(C,U,L,D);r!==V&&(r=V,c(r.object)),q=g(C,U,L,k),q&&x(C,U,L,k),k!==null&&t.update(k,i.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,b(C,D,L,U),k!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function o(){return i.createVertexArray()}function c(C){return i.bindVertexArray(C)}function h(C){return i.deleteVertexArray(C)}function u(C,D,L,U){let k=U.wireframe===!0,q=n[D.id];q===void 0&&(q={},n[D.id]=q);let V=C.isInstancedMesh===!0?C.id:0,J=q[V];J===void 0&&(J={},q[V]=J);let X=J[L.id];X===void 0&&(X={},J[L.id]=X);let et=X[k];return et===void 0&&(et=f(o()),X[k]=et),et}function f(C){let D=[],L=[],U=[];for(let k=0;k<e;k++)D[k]=0,L[k]=0,U[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:L,attributeDivisors:U,object:C,attributes:{},index:null}}function g(C,D,L,U){let k=r.attributes,q=D.attributes,V=0,J=L.getAttributes();for(let X in J)if(J[X].location>=0){let gt=k[X],Nt=q[X];if(Nt===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(Nt=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(Nt=C.instanceColor)),gt===void 0||gt.attribute!==Nt||Nt&&gt.data!==Nt.data)return!0;V++}return r.attributesNum!==V||r.index!==U}function x(C,D,L,U){let k={},q=D.attributes,V=0,J=L.getAttributes();for(let X in J)if(J[X].location>=0){let gt=q[X];gt===void 0&&(X==="instanceMatrix"&&C.instanceMatrix&&(gt=C.instanceMatrix),X==="instanceColor"&&C.instanceColor&&(gt=C.instanceColor));let Nt={};Nt.attribute=gt,gt&&gt.data&&(Nt.data=gt.data),k[X]=Nt,V++}r.attributes=k,r.attributesNum=V,r.index=U}function m(){let C=r.newAttributes;for(let D=0,L=C.length;D<L;D++)C[D]=0}function d(C){p(C,0)}function p(C,D){let L=r.newAttributes,U=r.enabledAttributes,k=r.attributeDivisors;L[C]=1,U[C]===0&&(i.enableVertexAttribArray(C),U[C]=1),k[C]!==D&&(i.vertexAttribDivisor(C,D),k[C]=D)}function y(){let C=r.newAttributes,D=r.enabledAttributes;for(let L=0,U=D.length;L<U;L++)D[L]!==C[L]&&(i.disableVertexAttribArray(L),D[L]=0)}function S(C,D,L,U,k,q,V){V===!0?i.vertexAttribIPointer(C,D,L,k,q):i.vertexAttribPointer(C,D,L,U,k,q)}function b(C,D,L,U){m();let k=U.attributes,q=L.getAttributes(),V=D.defaultAttributeValues;for(let J in q){let X=q[J];if(X.location>=0){let et=k[J];if(et===void 0&&(J==="instanceMatrix"&&C.instanceMatrix&&(et=C.instanceMatrix),J==="instanceColor"&&C.instanceColor&&(et=C.instanceColor)),et!==void 0){let gt=et.normalized,Nt=et.itemSize,ie=t.get(et);if(ie===void 0)continue;let $=ie.buffer,Rt=ie.type,Bt=ie.bytesPerElement,$t=Rt===i.INT||Rt===i.UNSIGNED_INT||et.gpuType===Hl;if(et.isInterleavedBufferAttribute){let Ct=et.data,jt=Ct.isInterleavedBuffer===!0?Ct.stride:Ct.itemSize,Ze=et.offset;if(Ct.isInstancedInterleavedBuffer||Ct.isInstancedBufferAttribute){for(let te=0;te<X.locationSize;te++)p(X.location+te,Ct.meshPerAttribute);C.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Ct.meshPerAttribute*Ct.count)}else for(let te=0;te<X.locationSize;te++)d(X.location+te);i.bindBuffer(i.ARRAY_BUFFER,$);for(let te=0;te<X.locationSize;te++)S(X.location+te,Nt/X.locationSize,Rt,gt,jt*Bt,(Ze+Nt/X.locationSize*te)*Bt,$t)}else{if(et.isInstancedBufferAttribute){for(let Ct=0;Ct<X.locationSize;Ct++)p(X.location+Ct,et.meshPerAttribute);C.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=et.meshPerAttribute*et.count)}else for(let Ct=0;Ct<X.locationSize;Ct++)d(X.location+Ct);i.bindBuffer(i.ARRAY_BUFFER,$);for(let Ct=0;Ct<X.locationSize;Ct++)S(X.location+Ct,Nt/X.locationSize,Rt,gt,Nt*Bt,Nt/X.locationSize*Ct*Bt,$t)}}else if(V!==void 0){let gt=V[J];if(gt!==void 0)switch(gt.length){case 2:i.vertexAttrib2fv(X.location,gt);break;case 3:i.vertexAttrib3fv(X.location,gt);break;case 4:i.vertexAttrib4fv(X.location,gt);break;default:i.vertexAttrib1fv(X.location,gt)}}}}y()}function P(){w();for(let C in n){let D=n[C];for(let L in D){let U=D[L];for(let k in U){let q=U[k];for(let V in q)h(q[V].object),delete q[V];delete U[k]}}delete n[C]}}function E(C){if(n[C.id]===void 0)return;let D=n[C.id];for(let L in D){let U=D[L];for(let k in U){let q=U[k];for(let V in q)h(q[V].object),delete q[V];delete U[k]}}delete n[C.id]}function v(C){for(let D in n){let L=n[D];for(let U in L){let k=L[U];if(k[C.id]===void 0)continue;let q=k[C.id];for(let V in q)h(q[V].object),delete q[V];delete k[C.id]}}}function R(C){for(let D in n){let L=n[D],U=C.isInstancedMesh===!0?C.id:0,k=L[U];if(k!==void 0){for(let q in k){let V=k[q];for(let J in V)h(V[J].object),delete V[J];delete k[q]}delete L[U],Object.keys(L).length===0&&delete n[D]}}}function w(){M(),a=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:l,reset:w,resetDefaultState:M,dispose:P,releaseStatesOfGeometry:E,releaseStatesOfObject:R,releaseStatesOfProgram:v,initAttributes:m,enableAttribute:d,disableUnusedAttributes:y}}function g_(i,t,e){let n;function s(o){n=o}function r(o,c){i.drawArrays(n,o,c),e.update(c,n,1)}function a(o,c,h){h!==0&&(i.drawArraysInstanced(n,o,c,h),e.update(c,n,h))}function l(o,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,o,0,c,0,h);let f=0;for(let g=0;g<h;g++)f+=c[g];e.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=l}function x_(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let v=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(v){return!(v!==Ri&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(v){let R=v===Ei&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(v!==Jn&&v!==ai&&!R&&n.convert(v)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function o(v){if(v==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";v="mediump"}return v==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=o(c);h!==c&&(se("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&se("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&se("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),P=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:o,textureFormatReadable:a,textureTypeReadable:l,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:g,maxVertexTextures:x,maxTextureSize:m,maxCubemapSize:d,maxAttributes:p,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:b,maxSamples:P,samples:E}}function __(i){let t=this,e=null,n=0,s=!1,r=!1,a=new bi,l=new ce,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let g=u.length!==0||f||n!==0||s;return s=f,n=u.length,g},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,g){let x=u.clippingPlanes,m=u.clipIntersection,d=u.clipShadows,p=i.get(u);if(!s||x===null||x.length===0||r&&!d)r?h(null):c();else{let y=r?0:n,S=y*4,b=p.clippingState||null;o.value=b,b=h(x,f,S,g);for(let P=0;P!==S;++P)b[P]=e[P];p.clippingState=b,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=y}};function c(){o.value!==e&&(o.value=e,o.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,g,x){let m=u!==null?u.length:0,d=null;if(m!==0){if(d=o.value,x!==!0||d===null){let p=g+m*4,y=f.matrixWorldInverse;l.getNormalMatrix(y),(d===null||d.length<p)&&(d=new Float32Array(p));for(let S=0,b=g;S!==m;++S,b+=4)a.copy(u[S]).applyMatrix4(y,l),a.normal.toArray(d,b),d[b+3]=a.constant}o.value=d,o.needsUpdate=!0}return t.numPlanes=m,t.numIntersection=0,d}}var fp=256,y_=3,v_=20,Lp=256,Dp=16,M_=3,S_=new B,b_=new Ft,Kr=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Pc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:l=S_}=r,o=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=o.autoClear,f=o.autoClearColor,g=o.autoClearDepth,x=o.autoClearStencil,m=t.background;o.autoClear=!0,o.autoClearColor=!0,o.autoClearDepth=!0,o.autoClearStencil=!0,m===null&&(t.background=o.getClearColor(b_));let d=new Xr(n,s,h);return d.position.copy(l),d.update(o,t),o.autoClear=u,o.autoClearColor=f,o.autoClearDepth=g,o.autoClearStencil=x,t.background=m,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(fp,Ec(t))}_fromTexture(t,e){t.mapping===ms||t.mapping===Fs?this._setSize(t.image.length===0?fp:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Ic(t,!1,!1),n=Math.log2(t)-y_;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Ic(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=w_(),this._integrationMaterial=T_());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Dp);for(let a=0;a<=n;a++){let l=i.lodToRoughness(a,n);if(a>n-M_)r.roughness.value=l,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let o=l>0?Math.log2(e)+.5*Math.log2(6/(Lp*Math.pow(l,4)))+.5:0;s.roughness.value=l,s.lodBias.value=o,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=A_());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function w_(){return $r("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Lp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function T_(){return $r("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Dp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function A_(){return $r("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${v_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function E_(i){let t=new WeakMap,e=new WeakMap,n=null;function s(f,g=!1){return f==null?null:g?a(f):r(f)}function r(f){if(f&&f.isTexture){let g=f.mapping;if(g===to||g===eo)if(t.has(f)){let x=t.get(f).texture;return l(x,f.mapping)}else{let x=f.image;if(x&&x.height>0){let m=new ho(x.height);return m.fromEquirectangularTexture(i,f),t.set(f,m),f.addEventListener("dispose",c),l(m.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let g=f.mapping,x=g===to||g===eo,m=g===ms||g===Fs;if(x||m){let d=e.get(f),p=d!==void 0?d.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==p)return n===null&&(n=new Kr(i)),d=x?n.fromEquirectangular(f,d):n.fromCubemap(f,d),d.texture.pmremVersion=f.pmremVersion,e.set(f,d),d.texture;if(d!==void 0)return d.texture;{let y=f.image;return x&&y&&y.height>0||m&&y&&o(y)?(n===null&&(n=new Kr(i)),d=x?n.fromEquirectangular(f):n.fromCubemap(f),d.texture.pmremVersion=f.pmremVersion,e.set(f,d),f.addEventListener("dispose",h),d.texture):null}}}return f}function l(f,g){return g===to?f.mapping=ms:g===eo&&(f.mapping=Fs),f}function o(f){let g=0,x=6;for(let m=0;m<x;m++)f[m]!==void 0&&g++;return g===x}function c(f){let g=f.target;g.removeEventListener("dispose",c);let x=t.get(g);x!==void 0&&(t.delete(g),x.dispose())}function h(f){let g=f.target;g.removeEventListener("dispose",h);let x=e.get(g);x!==void 0&&(e.delete(g),x.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function R_(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Vi("WebGLRenderer: "+n+" extension not supported."),s}}}function C_(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(x=>delete s[x]);function l(x){o(x.target)}function o(x){x.index!==null&&t.remove(x.index);for(let d in x.attributes)t.remove(x.attributes[d]);x.removeEventListener("dispose",l),delete s[x.id],a.unregister(x);let m=r.get(x);m&&(t.remove(m),r.delete(x)),n.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,e.memory.geometries--}function c(x,m){return s[m.id]!==void 0||(m.addEventListener("dispose",l),s[m.id]=new WeakRef(m),a.register(m,m.id,m),e.memory.geometries++),m}function h(x){let m=x.attributes;for(let d in m)t.update(m[d],i.ARRAY_BUFFER)}function u(x){let m=x.index,d=x.attributes.position,p=0;if(d===void 0)return;let y=m!==null?m.count:d.count-1,S=d.count>=65535?Ea:Aa,b=new S(Math.ceil(y/3)*6,1),P=b.array;if(m!==null){let v=m.array;p=m.version;for(let R=0,w=0;R<y;R+=3){let M=v[R+0],C=v[R+1],D=v[R+2];P[w++]=M,P[w++]=C,P[w++]=C,P[w++]=D,P[w++]=D,P[w++]=M}}else{p=d.version;for(let v=0,R=0;v<y;v+=3){let w=v+0,M=v+1,C=v+2;P[R++]=w,P[R++]=M,P[R++]=M,P[R++]=C,P[R++]=C,P[R++]=w}}b.version=p;let E=r.get(x);E&&t.remove(E),r.set(x,b)}function f(x){let m=r.get(x);if(m){let d=x.index;d!==null&&m.version<d.version&&u(x)}else u(x);return r.get(x)}function g(){for(let x in s){let m=s[x].deref();m!==void 0&&o(m)}}return{get:c,update:h,getWireframeAttribute:f,dispose:g}}function P_(i,t,e){let n;function s(u){n=u}let r,a;function l(u){r=u.type,a=u.bytesPerElement}function o(u,f){i.drawElements(n,f,r,u*a),e.update(f,n,1)}function c(u,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,u*a,g),e.update(f,n,g))}function h(u,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,g);let m=0;for(let d=0;d<g;d++)m+=f[d];e.update(m,n,1)}this.setMode=s,this.setIndex=l,this.render=o,this.renderInstances=c,this.renderMultiDraw=h}function I_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,l){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=l*(r/3);break;case i.LINES:e.lines+=l*(r/2);break;case i.LINE_STRIP:e.lines+=l*(r-1);break;case i.LINE_LOOP:e.lines+=l*r;break;case i.POINTS:e.points+=l*r;break;default:ne("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function L_(i,t,e){let n=new WeakMap,s=new Qe;function r(a,l,o){let c=a.morphTargetInfluences,h=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(l);if(f===void 0||f.count!==u){let w=function(){v.dispose(),n.delete(l),l.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let g=l.morphAttributes.position!==void 0,x=l.morphAttributes.normal!==void 0,m=l.morphAttributes.color!==void 0,d=l.morphAttributes.position||[],p=l.morphAttributes.normal||[],y=l.morphAttributes.color||[],S=0;g===!0&&(S=1),x===!0&&(S=2),m===!0&&(S=3);let b=l.attributes.position.count*S,P=1;b>t.maxTextureSize&&(P=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let E=new Float32Array(b*P*4*u),v=new ba(E,b,P,u);v.type=ai,v.needsUpdate=!0;let R=S*4;for(let M=0;M<u;M++){let C=d[M],D=p[M],L=y[M],U=b*P*4*M;for(let k=0;k<C.count;k++){let q=k*R;g===!0&&(s.fromBufferAttribute(C,k),E[U+q+0]=s.x,E[U+q+1]=s.y,E[U+q+2]=s.z,E[U+q+3]=0),x===!0&&(s.fromBufferAttribute(D,k),E[U+q+4]=s.x,E[U+q+5]=s.y,E[U+q+6]=s.z,E[U+q+7]=0),m===!0&&(s.fromBufferAttribute(L,k),E[U+q+8]=s.x,E[U+q+9]=s.y,E[U+q+10]=s.z,E[U+q+11]=L.itemSize===4?s.w:1)}}f={count:u,texture:v,size:new xt(b,P)},n.set(l,f),l.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)o.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];let x=l.morphTargetsRelative?1:1-g;o.getUniforms().setValue(i,"morphTargetBaseInfluence",x),o.getUniforms().setValue(i,"morphTargetInfluences",c)}o.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),o.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function D_(i,t,e,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,f=t.get(c,u);if(r.get(f)!==h&&(t.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let g=c.skeleton;r.get(g)!==h&&(g.update(),r.set(g,h))}return f}function l(){r=new WeakMap}function o(c){let h=c.target;h.removeEventListener("dispose",o),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:l}}var N_={[$h]:"LINEAR_TONE_MAPPING",[jh]:"REINHARD_TONE_MAPPING",[tu]:"CINEON_TONE_MAPPING",[eu]:"ACES_FILMIC_TONE_MAPPING",[iu]:"AGX_TONE_MAPPING",[ja]:"NEUTRAL_TONE_MAPPING",[nu]:"CUSTOM_TONE_MAPPING"};function U_(i,t,e,n,s,r){let a=new Hn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),l=null,o=null,c=null,h=new ni;h.setAttribute("position",new $e([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new $e([0,2,0,0,2,0],2));let u=new Tl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new an(h,u),g=new Qa(-1,1,1,-1,0,1),x=null,m=null,d=!1,p,y=null,S=[],b=!1,P=performance.now();this.setSize=function(E,v){a.setSize(E,v),l!==null&&l.setSize(E,v),o!==null&&o.setSize(E,v);for(let R=0;R<S.length;R++){let w=S[R];w.setSize&&w.setSize(E,v)}},this.setEffects=function(E){S=E,b=S.length>0&&S[0].isRenderPass===!0;let v=a.width,R=a.height;S.length>0&&l===null&&(l=new Hn(v,R,{type:Ei,depthBuffer:!1,stencilBuffer:!1}),o=new Hn(v,R,{type:Ei,depthBuffer:!1,stencilBuffer:!1}));let w=s===!0&&S.some(M=>M.needsDepthTexture===!0);w!==(a.depthTexture!==null)&&(w===!0&&c===null&&(c=new ds(v,R),r===!0&&(c.format=Qi,c.type=lr)),a.dispose(),a.depthTexture=w?c:null,a.resolveDepthBuffer=w,a.storeMultisampledDepthBuffer=w);for(let M=0;M<S.length;M++){let C=S[M];C.setSize&&C.setSize(v,R),w&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(E,v){if(d||E.toneMapping===Yi&&S.length===0)return!1;if(y=v,v!==null){let R=v.width,w=v.height;(a.width!==R||a.height!==w)&&this.setSize(R,w)}return b===!1&&E.setRenderTarget(a),p=E.toneMapping,E.toneMapping=Yi,!0},this.hasRenderPass=function(){return b},this.end=function(E){E.toneMapping=p,d=!0;let v=performance.now(),R=(v-P)/1e3;P=v;let w=a,M=l;for(let C=0;C<S.length;C++){let D=S[C];D.enabled!==!1&&(D.render(E,M,w,R),D.needsSwap!==!1&&(w=M,M=M===l?o:l))}if(x!==E.outputColorSpace||m!==E.toneMapping){x=E.outputColorSpace,m=E.toneMapping,u.defines={},Ce.getTransfer(x)===ke&&(u.defines.SRGB_TRANSFER="");let C=N_[m];C&&(u.defines[C]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=w.texture,E.setRenderTarget(y),E.render(f,g),y=null,d=!1},this.isCompositing=function(){return d},this.dispose=function(){a.dispose(),l!==null&&l.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Np=new Zn,Up=new ds(1,1),Fp=new La(1),Op=new ba,zp=new xl,Bp=new Ia,dp=[],pp=[],mp=new Float32Array(16),gp=new Float32Array(9),xp=new Float32Array(4);function jr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=dp[s];if(r===void 0&&(r=new Float32Array(s),dp[s]=r),t!==0){n.toArray(r,0);for(let a=1,l=0;a!==t;++a)l+=e,i[a].toArray(r,l)}return r}function _n(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function yn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Dc(i,t){let e=pp[t];e===void 0&&(e=new Int32Array(t),pp[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function F_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function O_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_n(e,t))return;i.uniform2fv(this.addr,t),yn(e,t)}}function z_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(_n(e,t))return;i.uniform3fv(this.addr,t),yn(e,t)}}function B_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_n(e,t))return;i.uniform4fv(this.addr,t),yn(e,t)}}function k_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(_n(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),yn(e,t)}else{if(_n(e,n))return;xp.set(n),i.uniformMatrix2fv(this.addr,!1,xp),yn(e,n)}}function V_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(_n(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),yn(e,t)}else{if(_n(e,n))return;gp.set(n),i.uniformMatrix3fv(this.addr,!1,gp),yn(e,n)}}function G_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(_n(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),yn(e,t)}else{if(_n(e,n))return;mp.set(n),i.uniformMatrix4fv(this.addr,!1,mp),yn(e,n)}}function H_(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function W_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_n(e,t))return;i.uniform2iv(this.addr,t),yn(e,t)}}function X_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(_n(e,t))return;i.uniform3iv(this.addr,t),yn(e,t)}}function q_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_n(e,t))return;i.uniform4iv(this.addr,t),yn(e,t)}}function Y_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Q_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_n(e,t))return;i.uniform2uiv(this.addr,t),yn(e,t)}}function Z_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(_n(e,t))return;i.uniform3uiv(this.addr,t),yn(e,t)}}function J_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_n(e,t))return;i.uniform4uiv(this.addr,t),yn(e,t)}}function Nc(i){return i.version===0&&(i.compareFunction=pu,i.needsUpdate=!0),i}function K_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Nc(Up):r=Np,e.setTexture2D(t||r,s)}function $_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||zp,s)}function j_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Nc(Fp):r=Bp,e.setTextureCube(t||r,s)}function ty(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Op,s)}function ey(i){switch(i){case 5126:return F_;case 35664:return O_;case 35665:return z_;case 35666:return B_;case 35674:return k_;case 35675:return V_;case 35676:return G_;case 5124:case 35670:return H_;case 35667:case 35671:return W_;case 35668:case 35672:return X_;case 35669:case 35673:return q_;case 5125:return Y_;case 36294:return Q_;case 36295:return Z_;case 36296:return J_;case 35678:case 36198:case 36298:case 36306:case 35682:return K_;case 35679:case 36299:case 36307:return $_;case 35680:case 36300:case 36308:case 36293:return j_;case 36289:case 36303:case 36311:case 36292:return ty}}function ny(i,t){i.uniform1fv(this.addr,t)}function iy(i,t){let e=jr(t,this.size,2);i.uniform2fv(this.addr,e)}function sy(i,t){let e=jr(t,this.size,3);i.uniform3fv(this.addr,e)}function ry(i,t){let e=jr(t,this.size,4);i.uniform4fv(this.addr,e)}function ay(i,t){let e=jr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function oy(i,t){let e=jr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function ly(i,t){let e=jr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function cy(i,t){i.uniform1iv(this.addr,t)}function hy(i,t){i.uniform2iv(this.addr,t)}function uy(i,t){i.uniform3iv(this.addr,t)}function fy(i,t){i.uniform4iv(this.addr,t)}function dy(i,t){i.uniform1uiv(this.addr,t)}function py(i,t){i.uniform2uiv(this.addr,t)}function my(i,t){i.uniform3uiv(this.addr,t)}function gy(i,t){i.uniform4uiv(this.addr,t)}function xy(i,t,e){let n=this.cache,s=t.length,r=Dc(e,s);_n(n,r)||(i.uniform1iv(this.addr,r),yn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Nc(Up):a=Np;for(let l=0;l!==s;++l)e.setTexture2D(t[l]||a,r[l])}function _y(i,t,e){let n=this.cache,s=t.length,r=Dc(e,s);_n(n,r)||(i.uniform1iv(this.addr,r),yn(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||zp,r[a])}function yy(i,t,e){let n=this.cache,s=t.length,r=Dc(e,s);_n(n,r)||(i.uniform1iv(this.addr,r),yn(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Nc(Fp):a=Bp;for(let l=0;l!==s;++l)e.setTextureCube(t[l]||a,r[l])}function vy(i,t,e){let n=this.cache,s=t.length,r=Dc(e,s);_n(n,r)||(i.uniform1iv(this.addr,r),yn(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Op,r[a])}function My(i){switch(i){case 5126:return ny;case 35664:return iy;case 35665:return sy;case 35666:return ry;case 35674:return ay;case 35675:return oy;case 35676:return ly;case 5124:case 35670:return cy;case 35667:case 35671:return hy;case 35668:case 35672:return uy;case 35669:case 35673:return fy;case 5125:return dy;case 36294:return py;case 36295:return my;case 36296:return gy;case 35678:case 36198:case 36298:case 36306:case 35682:return xy;case 35679:case 36299:case 36307:return _y;case 35680:case 36300:case 36308:case 36293:return yy;case 36289:case 36303:case 36311:case 36292:return vy}}var Iu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=ey(e.type)}},Lu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=My(e.type)}},Du=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let l=s[r];l.setValue(t,e[l.id],n)}}},Ru=/(\w+)(\])?(\[|\.)?/g;function _p(i,t){i.seq.push(t),i.map[t.id]=t}function Sy(i,t,e){let n=i.name,s=n.length;for(Ru.lastIndex=0;;){let r=Ru.exec(n),a=Ru.lastIndex,l=r[1],o=r[2]==="]",c=r[3];if(o&&(l=l|0),c===void 0||c==="["&&a+2===s){_p(e,c===void 0?new Iu(l,i,t):new Lu(l,i,t));break}else{let u=e.map[l];u===void 0&&(u=new Du(l),_p(e,u)),e=u}}}var Jr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let l=t.getActiveUniform(e,a),o=t.getUniformLocation(e,l.name);Sy(l,o,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let l=e[r],o=n[l.id];o.needsUpdate!==!1&&l.setValue(t,o.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function yp(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var by=37297,wy=0;function Ty(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let l=a+1;n.push(`${l===t?">":" "} ${l}: ${e[a]}`)}return n.join(`
`)}var vp=new ce;function Ay(i){Ce._getMatrix(vp,Ce.workingColorSpace,i);let t=`mat3( ${vp.elements.map(e=>e.toFixed(4))} )`;switch(Ce.getTransfer(i)){case Ma:return[t,"LinearTransferOETF"];case ke:return[t,"sRGBTransferOETF"];default:return se("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Mp(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let l=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Ty(i.getShaderSource(t),l)}else return r}function Ey(i,t){let e=Ay(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Ry={[$h]:"Linear",[jh]:"Reinhard",[tu]:"Cineon",[eu]:"ACESFilmic",[iu]:"AgX",[ja]:"Neutral",[nu]:"Custom"};function Cy(i,t){let e=Ry[t];return e===void 0?(se("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Cc=new B;function Py(){Ce.getLuminanceCoefficients(Cc);let i=Cc.x.toFixed(4),t=Cc.y.toFixed(4),e=Cc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Iy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(co).join(`
`)}function Ly(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Dy(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,l=1;r.type===i.FLOAT_MAT2&&(l=2),r.type===i.FLOAT_MAT3&&(l=3),r.type===i.FLOAT_MAT4&&(l=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:l}}return e}function co(i){return i!==""}function Sp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function bp(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Ny=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nu(i){return i.replace(Ny,Uy)}function Uy(i,t){let e=ve[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Nu(e)}var Fy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function wp(i){return i.replace(Fy,Oy)}function Oy(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Tp(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var zy={[sr]:"SHADOWMAP_TYPE_PCF",[qr]:"SHADOWMAP_TYPE_VSM"};function By(i){return zy[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var ky={[Fs]:"ENVMAP_MODE_REFRACTION"};function Vy(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":ky[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Gy={[Kh]:"ENVMAP_BLENDING_MULTIPLY",[Bd]:"ENVMAP_BLENDING_MIX",[kd]:"ENVMAP_BLENDING_ADD"};function Hy(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Gy[i.combine]||"ENVMAP_BLENDING_NONE"}function Wy(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,l=e.fragmentShader,o=By(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Vy(e),u=Hy(e),f=Iy(e),g=Ly(r),x=s.createProgram(),m,d,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(co).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(co).join(`
`),d.length>0&&(d+=`
`)):(m=[Tp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+o:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(co).join(`
`),d=[Tp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+o:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Yi?"#define TONE_MAPPING":"",e.toneMapping!==Yi?ve.tonemapping_pars_fragment:"",e.toneMapping!==Yi?Cy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ve.colorspace_pars_fragment,Ey("linearToOutputTexel",e.outputColorSpace),Py(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(co).join(`
`)),a=Nu(a),a=Sp(a,e),a=bp(a,e),l=Nu(l),l=Sp(l,e),l=bp(l,e),a=wp(a),l=wp(l),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",e.glslVersion===mu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===mu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let y=p+m+a,S=p+d+l,b=yp(s,s.VERTEX_SHADER,y),P=yp(s,s.FRAGMENT_SHADER,S);s.attachShader(x,b),s.attachShader(x,P),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function E(M){if(i.debug.checkShaderErrors){let C=s.getProgramInfoLog(x)||"",D=s.getShaderInfoLog(b)||"",L=s.getShaderInfoLog(P)||"",U=C.trim(),k=D.trim(),q=L.trim(),V=!0,J=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,b,P);else{let X=Mp(s,b,"vertex"),et=Mp(s,P,"fragment");ne("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+M.name+`
Material Type: `+M.type+`

Program Info Log: `+U+`
`+X+`
`+et)}else U!==""?se("WebGLProgram: Program Info Log:",U):(k===""||q==="")&&(J=!1);J&&(M.diagnostics={runnable:V,programLog:U,vertexShader:{log:k,prefix:m},fragmentShader:{log:q,prefix:d}})}s.deleteShader(b),s.deleteShader(P),v=new Jr(s,x),R=Dy(s,x)}let v;this.getUniforms=function(){return v===void 0&&E(this),v};let R;this.getAttributes=function(){return R===void 0&&E(this),R};let w=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(x,by)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=wy++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=b,this.fragmentShader=P,this}var Xy=0,Uu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Fu(t),e.set(t,n)),n}},Fu=class{constructor(t){this.id=Xy++,this.code=t,this.usedTimes=0}};function qy(i){return i===Os||i===ao||i===oo}function Yy(i,t,e,n,s,r){let a=new Br,l=new Uu,o=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(v){return o.add(v),v===0?"uv":`uv${v}`}function x(v,R,w,M,C,D){let L=M.fog,U=C.geometry,k=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?M.environment:null,q=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap,V=t.get(v.envMap||k,q),J=f[v.type],X=n.precision;v.precision!==null&&(X=n.getMaxPrecision(v.precision),X!==v.precision&&se("WebGLProgram.getParameters:",v.precision,"not supported, using",X,"instead."));let et=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,gt=et!==void 0?et.length:0,Nt=0;U.morphAttributes.position!==void 0&&(Nt=1),U.morphAttributes.normal!==void 0&&(Nt=2),U.morphAttributes.color!==void 0&&(Nt=3);let ie,$,Rt,Bt;if(J){let It=Ji[J];ie=It.vertexShader,$=It.fragmentShader}else{ie=v.vertexShader,$=v.fragmentShader;let It=l.getVertexShaderStage(v),ye=l.getFragmentShaderStage(v);l.update(v,It,ye),Rt=It.id,Bt=ye.id}let $t=i.getRenderTarget(),Ct=i.state.buffers.depth.getReversed(),jt=C.isInstancedMesh===!0,Ze=C.isBatchedMesh===!0,te=!!v.map,Me=!!v.matcap,Le=!!V,it=Le&&V.isPMREMTexture===!0,Mt=!!v.aoMap,mt=!!v.lightMap,zt=!!v.bumpMap&&v.wireframe===!1,At=!!v.normalMap,fe=!!v.displacementMap,Qt=!!v.emissiveMap,be=!!v.metalnessMap,Ee=!!v.roughnessMap,Fe=v.anisotropy>0,O=v.clearcoat>0,un=v.diffuseRoughness>0,we=v.dispersion>0,Ge=v.retroreflectivity>0,yt=v.iridescence>0,sn=v.sheen>0,ee=v.transmission>0,he=Fe&&!!v.anisotropyMap,I=O&&!!v.clearcoatMap,T=O&&!!v.clearcoatNormalMap,G=O&&!!v.clearcoatRoughnessMap,at=un&&!!v.diffuseRoughnessMap,nt=yt&&!!v.iridescenceMap,vt=yt&&!!v.iridescenceThicknessMap,bt=sn&&!!v.sheenColorMap,j=sn&&!!v.sheenRoughnessMap,tt=!!v.specularMap,St=!!v.specularColorMap,kt=!!v.specularIntensityMap,N=ee&&!!v.transmissionMap,K=ee&&!!v.thicknessMap,ot=!!v.gradientMap,pt=!!v.alphaMap,Et=v.alphaTest>0,Pt=!!v.alphaHash,ae=!!v.extensions,lt=Yi;v.toneMapped&&($t===null||$t.isXRRenderTarget===!0)&&(lt=i.toneMapping);let xe=it?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,qt={shaderID:J,shaderType:v.type,shaderName:v.name,vertexShader:ie,fragmentShader:$,defines:v.defines,customVertexShaderID:Rt,customFragmentShaderID:Bt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:X,batching:Ze,batchingColor:Ze&&C._colorsTexture!==null,instancing:jt,instancingColor:jt&&C.instanceColor!==null,instancingMorph:jt&&C.morphTexture!==null,outputColorSpace:$t===null?i.outputColorSpace:$t.isXRRenderTarget===!0?$t.texture.colorSpace:Ce.workingColorSpace,alphaToCoverage:!!v.alphaToCoverage,map:te,matcap:Me,envMap:Le,envMapMode:Le&&V.mapping,envMapPMREM:it,envMapMaxLod:it?xe.length-1:null,envMapSize:it?xe[0].width:null,aoMap:Mt,lightMap:mt,bumpMap:zt,normalMap:At,displacementMap:fe,emissiveMap:Qt,normalMapObjectSpace:At&&v.normalMapType===Hd,normalMapTangentSpace:At&&v.normalMapType===Ac,packedNormalMap:At&&v.normalMapType===Ac&&qy(v.normalMap.format),metalnessMap:be,roughnessMap:Ee,anisotropy:Fe,anisotropyMap:he,clearcoat:O,clearcoatMap:I,clearcoatNormalMap:T,clearcoatRoughnessMap:G,diffuseRoughness:un,diffuseRoughnessMap:at,dispersion:we,retroreflection:Ge,iridescence:yt,iridescenceMap:nt,iridescenceThicknessMap:vt,sheen:sn,sheenColorMap:bt,sheenRoughnessMap:j,specularMap:tt,specularColorMap:St,specularIntensityMap:kt,transmission:ee,transmissionMap:N,thicknessMap:K,gradientMap:ot,opaque:v.transparent===!1&&v.blending===Yr&&v.alphaToCoverage===!1,alphaMap:pt,alphaTest:Et,alphaHash:Pt,combine:v.combine,mapUv:te&&g(v.map.channel),aoMapUv:Mt&&g(v.aoMap.channel),lightMapUv:mt&&g(v.lightMap.channel),bumpMapUv:zt&&g(v.bumpMap.channel),normalMapUv:At&&g(v.normalMap.channel),displacementMapUv:fe&&g(v.displacementMap.channel),emissiveMapUv:Qt&&g(v.emissiveMap.channel),metalnessMapUv:be&&g(v.metalnessMap.channel),roughnessMapUv:Ee&&g(v.roughnessMap.channel),anisotropyMapUv:he&&g(v.anisotropyMap.channel),clearcoatMapUv:I&&g(v.clearcoatMap.channel),clearcoatNormalMapUv:T&&g(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&g(v.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:at&&g(v.diffuseRoughnessMap.channel),iridescenceMapUv:nt&&g(v.iridescenceMap.channel),iridescenceThicknessMapUv:vt&&g(v.iridescenceThicknessMap.channel),sheenColorMapUv:bt&&g(v.sheenColorMap.channel),sheenRoughnessMapUv:j&&g(v.sheenRoughnessMap.channel),specularMapUv:tt&&g(v.specularMap.channel),specularColorMapUv:St&&g(v.specularColorMap.channel),specularIntensityMapUv:kt&&g(v.specularIntensityMap.channel),transmissionMapUv:N&&g(v.transmissionMap.channel),thicknessMapUv:K&&g(v.thicknessMap.channel),alphaMapUv:pt&&g(v.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(At||Fe),vertexNormals:!!U.attributes.normal,vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!U.attributes.uv&&(te||pt),fog:!!L,useFog:v.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:v.wireframe===!1&&(v.flatShading===!0||U.attributes.normal===void 0&&At===!1&&(v.isMeshLambertMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isMeshPhysicalMaterial)),sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Ct,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:gt,morphTextureStride:Nt,numSunLights:R.sun.length,numDirLights:R.directional.length,numPointLights:R.point.length,numSpotLights:R.spot.length,numSpotLightMaps:R.spotLightMap.length,numRectAreaLights:R.rectArea.length,numHemiLights:R.hemi.length,numSunLightShadows:R.sunShadowMap.length,numDirLightShadows:R.directionalShadowMap.length,numPointLightShadows:R.pointShadowMap.length,numSpotLightShadows:R.spotShadowMap.length,numSpotLightShadowsWithMaps:R.numSpotLightShadowsWithMaps,numLightProbeGrids:D.filter(It=>It.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:v.dithering,shadowMapEnabled:i.shadowMap.enabled&&w.length>0,shadowMapType:i.shadowMap.type,toneMapping:lt,decodeVideoTexture:te&&v.map.isVideoTexture===!0&&Ce.getTransfer(v.map.colorSpace)===ke,decodeVideoTextureEmissive:Qt&&v.emissiveMap.isVideoTexture===!0&&Ce.getTransfer(v.emissiveMap.colorSpace)===ke,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===qi,flipSided:v.side===bn,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:ae&&v.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ae&&v.extensions.multiDraw===!0||Ze)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return qt.vertexUv1s=o.has(1),qt.vertexUv2s=o.has(2),qt.vertexUv3s=o.has(3),o.clear(),qt}function m(v){let R=[];if(v.shaderID?R.push(v.shaderID):(R.push(v.customVertexShaderID),R.push(v.customFragmentShaderID)),v.defines!==void 0)for(let w in v.defines)R.push(w),R.push(v.defines[w]);return v.isRawShaderMaterial===!1&&(d(R,v),p(R,v)),R.push(v.customProgramCacheKey),R.join()}function d(v,R){v.push(R.precision),v.push(R.outputColorSpace),v.push(R.envMapMode),v.push(R.envMapPMREM),v.push(R.envMapMaxLod),v.push(R.envMapSize),v.push(R.mapUv),v.push(R.alphaMapUv),v.push(R.lightMapUv),v.push(R.aoMapUv),v.push(R.bumpMapUv),v.push(R.normalMapUv),v.push(R.displacementMapUv),v.push(R.emissiveMapUv),v.push(R.metalnessMapUv),v.push(R.roughnessMapUv),v.push(R.anisotropyMapUv),v.push(R.clearcoatMapUv),v.push(R.clearcoatNormalMapUv),v.push(R.clearcoatRoughnessMapUv),v.push(R.diffuseRoughnessMapUv),v.push(R.iridescenceMapUv),v.push(R.iridescenceThicknessMapUv),v.push(R.sheenColorMapUv),v.push(R.sheenRoughnessMapUv),v.push(R.specularMapUv),v.push(R.specularColorMapUv),v.push(R.specularIntensityMapUv),v.push(R.transmissionMapUv),v.push(R.thicknessMapUv),v.push(R.combine),v.push(R.fogExp2),v.push(R.sizeAttenuation),v.push(R.morphTargetsCount),v.push(R.numSunLights),v.push(R.numDirLights),v.push(R.numPointLights),v.push(R.numSpotLights),v.push(R.numSpotLightMaps),v.push(R.numHemiLights),v.push(R.numRectAreaLights),v.push(R.numSunLightShadows),v.push(R.numDirLightShadows),v.push(R.numPointLightShadows),v.push(R.numSpotLightShadows),v.push(R.numSpotLightShadowsWithMaps),v.push(R.numLightProbeGrids),v.push(R.shadowMapType),v.push(R.toneMapping),v.push(R.numClippingPlanes),v.push(R.numClipIntersection),v.push(R.depthPacking)}function p(v,R){a.disableAll(),R.instancing&&a.enable(0),R.instancingColor&&a.enable(1),R.instancingMorph&&a.enable(2),R.matcap&&a.enable(3),R.envMap&&a.enable(4),R.normalMapObjectSpace&&a.enable(5),R.normalMapTangentSpace&&a.enable(6),R.clearcoat&&a.enable(7),R.iridescence&&a.enable(8),R.alphaTest&&a.enable(9),R.vertexColors&&a.enable(10),R.vertexAlphas&&a.enable(11),R.vertexUv1s&&a.enable(12),R.vertexUv2s&&a.enable(13),R.vertexUv3s&&a.enable(14),R.vertexTangents&&a.enable(15),R.anisotropy&&a.enable(16),R.alphaHash&&a.enable(17),R.batching&&a.enable(18),R.dispersion&&a.enable(19),R.retroreflection&&a.enable(24),R.diffuseRoughness&&a.enable(25),R.batchingColor&&a.enable(20),R.gradientMap&&a.enable(21),R.packedNormalMap&&a.enable(22),R.vertexNormals&&a.enable(23),v.push(a.mask),a.disableAll(),R.fog&&a.enable(0),R.useFog&&a.enable(1),R.flatShading&&a.enable(2),R.logarithmicDepthBuffer&&a.enable(3),R.reversedDepthBuffer&&a.enable(4),R.skinning&&a.enable(5),R.morphTargets&&a.enable(6),R.morphNormals&&a.enable(7),R.morphColors&&a.enable(8),R.premultipliedAlpha&&a.enable(9),R.shadowMapEnabled&&a.enable(10),R.doubleSided&&a.enable(11),R.flipSided&&a.enable(12),R.useDepthPacking&&a.enable(13),R.dithering&&a.enable(14),R.transmission&&a.enable(15),R.sheen&&a.enable(16),R.opaque&&a.enable(17),R.pointsUvs&&a.enable(18),R.decodeVideoTexture&&a.enable(19),R.decodeVideoTextureEmissive&&a.enable(20),R.alphaToCoverage&&a.enable(21),R.numLightProbeGrids>0&&a.enable(22),R.hasPositionAttribute&&a.enable(23),v.push(a.mask)}function y(v){let R=f[v.type],w;if(R){let M=Ji[R];w=ap.clone(M.uniforms)}else w=v.uniforms;return w}function S(v,R){let w=h.get(R);return w!==void 0?++w.usedTimes:(w=new Wy(i,R,v,s),c.push(w),h.set(R,w)),w}function b(v){if(--v.usedTimes===0){let R=c.indexOf(v);c[R]=c[c.length-1],c.pop(),h.delete(v.cacheKey),v.destroy()}}function P(v){l.remove(v)}function E(){l.dispose()}return{getParameters:x,getProgramCacheKey:m,getUniforms:y,acquireProgram:S,releaseProgram:b,releaseShaderCache:P,programs:c,dispose:E}}function Qy(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let l=i.get(a);return l===void 0&&(l={},i.set(a,l)),l}function n(a){i.delete(a)}function s(a,l,o){i.get(a)[l]=o}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Zy(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Ap(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Ep(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(f){let g=0;return f.isInstancedMesh&&(g+=2),f.isSkinnedMesh&&(g+=1),g}function l(f,g,x,m,d,p){let y=i[t];return y===void 0?(y={id:f.id,object:f,geometry:g,material:x,materialVariant:a(f),groupOrder:m,renderOrder:f.renderOrder,z:d,group:p},i[t]=y):(y.id=f.id,y.object=f,y.geometry=g,y.material=x,y.materialVariant=a(f),y.groupOrder=m,y.renderOrder=f.renderOrder,y.z=d,y.group=p),t++,y}function o(f,g,x,m,d,p,y){y.reversedDepth===!0&&(d=-d);let S=l(f,g,x,m,d,p);x.transmission>0?n.push(S):x.transparent===!0?s.push(S):e.push(S)}function c(f,g,x,m,d,p){let y=l(f,g,x,m,d,p);x.transmission>0?n.unshift(y):x.transparent===!0?s.unshift(y):e.unshift(y)}function h(f,g){e.length>1&&e.sort(f||Zy),n.length>1&&n.sort(g||Ap),s.length>1&&s.sort(g||Ap)}function u(){for(let f=t,g=i.length;f<g;f++){let x=i[f];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:u,sort:h}}function Jy(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Ep,i.set(n,[a])):s>=r.length?(a=new Ep,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ky(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new B,color:new Ft};break;case"SpotLight":e={position:new B,direction:new B,color:new Ft,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new B,color:new Ft,distance:0,decay:0};break;case"HemisphereLight":e={direction:new B,skyColor:new Ft,groundColor:new Ft};break;case"RectAreaLight":e={color:new Ft,position:new B,halfWidth:new B,halfHeight:new B};break}return i[t.id]=e,e}}}function $y(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var jy=0;function tv(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function ev(i){let t=new Ky,e=$y(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new B,r=new ze,a=new ze;function l(c){let h=0,u=0,f=0,g=0,x=0,m=0,d=0,p=0,y=0,S=0,b=0,P=0,E=0,v=0,R=0,w=0;c.sort(tv);for(let C=0,D=c.length;C<D;C++){let L=c[C],U=L.color,k=L.intensity,q=L.distance,V=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Os?V=L.shadow.map.texture:V=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=U.r*k,u+=U.g*k,f+=U.b*k;else if(L.isSunLight){let J=t.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let X=L.shadow,et=e.get(L);et.shadowIntensity=X.intensity,et.shadowBias=X.bias,et.shadowNormalBias=X.normalBias,et.shadowRadius=X.radius,et.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[x]=et,n.sunShadowMap[x]=V;let gt=X.getViewportCount();for(let Nt=0;Nt<gt;Nt++)n.sunShadowMatrix[m+Nt]=X.getMatrix(Nt),n.sunShadowCascade[m+Nt]=X._cascadeData[Nt];m+=gt,x++}n.sun[g]=J,g++}else if(L.isDirectionalLight){let J=t.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let X=L.shadow,et=e.get(L);et.shadowIntensity=X.intensity,et.shadowBias=X.bias,et.shadowNormalBias=X.normalBias,et.shadowRadius=X.radius,et.shadowMapSize=X.mapSize,n.directionalShadow[d]=et,n.directionalShadowMap[d]=V,n.directionalShadowMatrix[d]=L.shadow.matrix,P++}n.directional[d]=J,d++}else if(L.isSpotLight){let J=t.get(L);J.position.setFromMatrixPosition(L.matrixWorld),J.color.copy(U).multiplyScalar(k),J.distance=q,J.coneCos=Math.cos(L.angle),J.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),J.decay=L.decay,n.spot[y]=J;let X=L.shadow;if(L.map&&(n.spotLightMap[R]=L.map,R++,X.updateMatrices(L),L.castShadow&&w++),n.spotLightMatrix[y]=X.matrix,L.castShadow){let et=e.get(L);et.shadowIntensity=X.intensity,et.shadowBias=X.bias,et.shadowNormalBias=X.normalBias,et.shadowRadius=X.radius,et.shadowMapSize=X.mapSize,n.spotShadow[y]=et,n.spotShadowMap[y]=V,v++}y++}else if(L.isRectAreaLight){let J=t.get(L);J.color.copy(U).multiplyScalar(k),J.halfWidth.set(L.width*.5,0,0),J.halfHeight.set(0,L.height*.5,0),n.rectArea[S]=J,S++}else if(L.isPointLight){let J=t.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),J.distance=L.distance,J.decay=L.decay,L.castShadow){let X=L.shadow,et=e.get(L);et.shadowIntensity=X.intensity,et.shadowBias=X.bias,et.shadowNormalBias=X.normalBias,et.shadowRadius=X.radius,et.shadowMapSize=X.mapSize,et.shadowCameraNear=X.camera.near,et.shadowCameraFar=X.camera.far,n.pointShadow[p]=et,n.pointShadowMap[p]=V,n.pointShadowMatrix[p]=L.shadow.matrix,E++}n.point[p]=J,p++}else if(L.isHemisphereLight){let J=t.get(L);J.skyColor.copy(L.color).multiplyScalar(k),J.groundColor.copy(L.groundColor).multiplyScalar(k),n.hemi[b]=J,b++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Lt.LTC_FLOAT_1,n.rectAreaLTC2=Lt.LTC_FLOAT_2):(n.rectAreaLTC1=Lt.LTC_HALF_1,n.rectAreaLTC2=Lt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let M=n.hash;(M.sunLength!==g||M.directionalLength!==d||M.pointLength!==p||M.spotLength!==y||M.rectAreaLength!==S||M.hemiLength!==b||M.numSunShadows!==x||M.numDirectionalShadows!==P||M.numPointShadows!==E||M.numSpotShadows!==v||M.numSpotMaps!==R)&&(n.sun.length=g,n.directional.length=d,n.spot.length=y,n.rectArea.length=S,n.point.length=p,n.hemi.length=b,n.sunShadow.length=x,n.sunShadowMap.length=x,n.sunShadowMatrix.length=m,n.sunShadowCascade.length=m,n.directionalShadow.length=P,n.directionalShadowMap.length=P,n.directionalShadowMatrix.length=P,n.pointShadow.length=E,n.pointShadowMap.length=E,n.pointShadowMatrix.length=E,n.spotShadow.length=v,n.spotShadowMap.length=v,n.spotLightMatrix.length=v+R-w,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=w,M.sunLength=g,M.directionalLength=d,M.pointLength=p,M.spotLength=y,M.rectAreaLength=S,M.hemiLength=b,M.numSunShadows=x,M.numDirectionalShadows=P,M.numPointShadows=E,M.numSpotShadows=v,M.numSpotMaps=R,n.version=jy++)}function o(c,h){let u=0,f=0,g=0,x=0,m=0,d=0,p=h.matrixWorldInverse;for(let y=0,S=c.length;y<S;y++){let b=c[y];if(b.isSunLight){let P=n.sun[u];P.direction.setFromMatrixPosition(b.matrixWorld),P.direction.transformDirection(p),u++}else if(b.isDirectionalLight){let P=n.directional[f];P.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(p),f++}else if(b.isSpotLight){let P=n.spot[x];P.position.setFromMatrixPosition(b.matrixWorld),P.position.applyMatrix4(p),P.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(p),x++}else if(b.isRectAreaLight){let P=n.rectArea[m];P.position.setFromMatrixPosition(b.matrixWorld),P.position.applyMatrix4(p),a.identity(),r.copy(b.matrixWorld),r.premultiply(p),a.extractRotation(r),P.halfWidth.set(b.width*.5,0,0),P.halfHeight.set(0,b.height*.5,0),P.halfWidth.applyMatrix4(a),P.halfHeight.applyMatrix4(a),m++}else if(b.isPointLight){let P=n.point[g];P.position.setFromMatrixPosition(b.matrixWorld),P.position.applyMatrix4(p),g++}else if(b.isHemisphereLight){let P=n.hemi[d];P.direction.setFromMatrixPosition(b.matrixWorld),P.direction.transformDirection(p),d++}}}return{setup:l,setupView:o,state:n}}function Rp(i){let t=new ev(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):e.push(u)}function l(u){n.push(u)}function o(){t.setup(e),s.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:o,setupLightsView:c,pushLight:a,pushShadow:l}}function nv(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),l;return a===void 0?(l=new Rp(i),t.set(s,[l])):r>=a.length?(l=new Rp(i),a.push(l)):l=a[r],l}function n(){t=new WeakMap}return{get:e,dispose:n}}var iv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,rv=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],av=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Cp=new ze,lo=new B,Cu=new B;function ov(i,t,e){let n=new Is,s=new xt,r=new xt,a=new Qe,l=new Al,o=new El,c={},h=e.maxTextureSize,u={[Us]:bn,[bn]:Us,[qi]:qi},f=new si({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xt},radius:{value:4}},vertexShader:iv,fragmentShader:sv}),g=f.clone();g.defines.HORIZONTAL_PASS=1;let x=new ni;x.setAttribute("position",new wi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let m=new an(x,f),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=sr;let p=this.type;this.render=function(E,v,R){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||E.length===0)return;this.type===vd&&(se("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=sr);let w=i.getRenderTarget(),M=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),D=i.state;D.setBlending(rr),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let L=p!==this.type;L&&v.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(k=>k.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,k=E.length;U<k;U++){let q=E[U],V=q.shadow;if(V===void 0){se("WebGLShadowMap:",q,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let J=V.getFrameExtents();s.multiply(J),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,V.mapSize.y=r.y));let X=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=X,V.map===null||L===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===qr){if(q.isPointLight){se("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Hn(s.x,s.y,{format:Os,type:Ei,minFilter:Gn,magFilter:Gn,generateMipmaps:!1}),V.map.texture.name=q.name+".shadowMap",V.map.depthTexture=new ds(s.x,s.y,ai),V.map.depthTexture.name=q.name+".shadowMapDepth",V.map.depthTexture.format=Gi,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=en,V.map.depthTexture.magFilter=en}else q.isPointLight?(V.map=new ho(s.x),V.map.depthTexture=new La(s.x,Ai)):(V.map=new Hn(s.x,s.y),V.map.depthTexture=new ds(s.x,s.y,Ai)),V.map.depthTexture.name=q.name+".shadowMap",V.map.depthTexture.format=Gi,this.type===sr?(V.map.depthTexture.compareFunction=X?du:fu,V.map.depthTexture.minFilter=Gn,V.map.depthTexture.magFilter=Gn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=en,V.map.depthTexture.magFilter=en);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let et=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();q.isPointLight!==!0&&V.updateMatrices(q,R);let gt=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:R.layers;for(let Nt=0;Nt<et;Nt++){let ie=V.getCamera(Nt);if(q.isPointLight){let $=V.camera,Rt=V.matrix,Bt=q.distance||$.far;Bt!==$.far&&($.far=Bt,$.updateProjectionMatrix()),lo.setFromMatrixPosition(q.matrixWorld),$.position.copy(lo),Cu.copy($.position),Cu.add(rv[Nt]),$.up.copy(av[Nt]),$.lookAt(Cu),$.updateMatrixWorld(),Rt.makeTranslation(-lo.x,-lo.y,-lo.z),Cp.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Cp,$.coordinateSystem,$.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,Nt),i.clear();else{Nt===0&&(i.setRenderTarget(V.map),i.clear());let $=V.getViewport(Nt);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),D.viewport(a)}n=V.getFrustum(Nt),b(v,R,ie,q,gt,this.type)}V.isPointLightShadow!==!0&&this.type===qr&&y(V,R),V.needsUpdate=!1}p=this.type,d.needsUpdate=!1,i.setRenderTarget(w,M,C)};function y(E,v){let R=t.update(m);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,g.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,g.needsUpdate=!0),E.mapPass===null?E.mapPass=new Hn(s.x,s.y,{format:Os,type:Ei}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),f.uniforms.shadow_pass.value=E.map.depthTexture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(v,null,R,f,m,null),g.uniforms.shadow_pass.value=E.mapPass.texture,g.uniforms.resolution.value.set(E.map.width,E.map.height),g.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(v,null,R,g,m,null)}function S(E,v,R,w){let M=null,C=R.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(C!==void 0)M=C;else if(M=R.isPointLight===!0?o:l,i.localClippingEnabled&&v.clipShadows===!0&&Array.isArray(v.clippingPlanes)&&v.clippingPlanes.length!==0||v.displacementMap&&v.displacementScale!==0||v.alphaMap&&v.alphaTest>0||v.map&&v.alphaTest>0||v.alphaToCoverage===!0){let D=M.uuid,L=v.uuid,U=c[D];U===void 0&&(U={},c[D]=U);let k=U[L];k===void 0&&(k=M.clone(),U[L]=k,v.addEventListener("dispose",P)),M=k}if(M.visible=v.visible,M.wireframe=v.wireframe,w===qr?M.side=v.shadowSide!==null?v.shadowSide:v.side:M.side=v.shadowSide!==null?v.shadowSide:u[v.side],M.alphaMap=v.alphaMap,M.alphaTest=v.alphaToCoverage===!0?.5:v.alphaTest,M.map=v.map,M.clipShadows=v.clipShadows,M.clippingPlanes=v.clippingPlanes,M.clipIntersection=v.clipIntersection,M.displacementMap=v.displacementMap,M.displacementScale=v.displacementScale,M.displacementBias=v.displacementBias,M.wireframeLinewidth=v.wireframeLinewidth,M.linewidth=v.linewidth,R.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let D=i.properties.get(M);D.light=R}return M}function b(E,v,R,w,M,C){if(E.visible===!1)return;if(E.layers.test(M)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&C===qr)&&(!E.frustumCulled||E.intersectsFrustum(n))){E.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,E.matrixWorld);let U=t.update(E),k=E.material;if(Array.isArray(k)){let q=U.groups;for(let V=0,J=q.length;V<J;V++){let X=q[V],et=k[X.materialIndex];if(et&&et.visible){let gt=S(E,et,w,C);E.onBeforeShadow(i,E,v,R,U,gt,X),i.renderBufferDirect(R,null,U,gt,E,X),E.onAfterShadow(i,E,v,R,U,gt,X)}}}else if(k.visible){let q=S(E,k,w,C);E.onBeforeShadow(i,E,v,R,U,q,null),i.renderBufferDirect(R,null,U,q,E,null),E.onAfterShadow(i,E,v,R,U,q,null)}}let L=E.children;for(let U=0,k=L.length;U<k;U++)b(L[U],v,R,w,M,C)}function P(E){E.target.removeEventListener("dispose",P);for(let R in c){let w=c[R],M=E.target.uuid;M in w&&(w[M].dispose(),delete w[M])}}}function lv(i,t){function e(){let N=!1,K=new Qe,ot=null,pt=new Qe(0,0,0,0);return{setMask:function(Et){ot!==Et&&!N&&(i.colorMask(Et,Et,Et,Et),ot=Et)},setLocked:function(Et){N=Et},setClear:function(Et,Pt,ae,lt,xe){xe===!0&&(Et*=lt,Pt*=lt,ae*=lt),K.set(Et,Pt,ae,lt),pt.equals(K)===!1&&(i.clearColor(Et,Pt,ae,lt),pt.copy(K))},reset:function(){N=!1,ot=null,pt.set(-1,0,0,0)}}}function n(){let N=!1,K=!1,ot=null,pt=null,Et=null;return{setReversed:function(Pt){if(K!==Pt){let ae=t.get("EXT_clip_control");Pt?ae.clipControlEXT(ae.LOWER_LEFT_EXT,ae.ZERO_TO_ONE_EXT):ae.clipControlEXT(ae.LOWER_LEFT_EXT,ae.NEGATIVE_ONE_TO_ONE_EXT),K=Pt;let lt=Et;Et=null,this.setClear(lt)}},getReversed:function(){return K},setTest:function(Pt){Pt?Ct(i.DEPTH_TEST):jt(i.DEPTH_TEST)},setMask:function(Pt){ot!==Pt&&!N&&(i.depthMask(Pt),ot=Pt)},setFunc:function(Pt){if(K&&(Pt=tp[Pt]),pt!==Pt){switch(Pt){case sl:i.depthFunc(i.NEVER);break;case rl:i.depthFunc(i.ALWAYS);break;case al:i.depthFunc(i.LESS);break;case Ur:i.depthFunc(i.LEQUAL);break;case ol:i.depthFunc(i.EQUAL);break;case ll:i.depthFunc(i.GEQUAL);break;case cl:i.depthFunc(i.GREATER);break;case hl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}pt=Pt}},setLocked:function(Pt){N=Pt},setClear:function(Pt){Et!==Pt&&(Et=Pt,K&&(Pt=1-Pt),i.clearDepth(Pt))},reset:function(){N=!1,ot=null,pt=null,Et=null,K=!1}}}function s(){let N=!1,K=null,ot=null,pt=null,Et=null,Pt=null,ae=null,lt=null,xe=null;return{setTest:function(qt){N||(qt?Ct(i.STENCIL_TEST):jt(i.STENCIL_TEST))},setMask:function(qt){K!==qt&&!N&&(i.stencilMask(qt),K=qt)},setFunc:function(qt,It,ye){(ot!==qt||pt!==It||Et!==ye)&&(i.stencilFunc(qt,It,ye),ot=qt,pt=It,Et=ye)},setOp:function(qt,It,ye){(Pt!==qt||ae!==It||lt!==ye)&&(i.stencilOp(qt,It,ye),Pt=qt,ae=It,lt=ye)},setLocked:function(qt){N=qt},setClear:function(qt){xe!==qt&&(i.clearStencil(qt),xe=qt)},reset:function(){N=!1,K=null,ot=null,pt=null,Et=null,Pt=null,ae=null,lt=null,xe=null}}}let r=new e,a=new n,l=new s,o={},c=new WeakMap,h={},u={},f={},g=new WeakMap,x=[],m=null,d=!1,p=null,y=null,S=null,b=null,P=null,E=null,v=null,R=new Ft(0,0,0),w=0,M=!1,C=null,D=null,L=null,U=null,k=null,q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,J=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),V=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),V=J>=2);let et=null,gt={},Nt=i.getParameter(i.SCISSOR_BOX),ie=i.getParameter(i.VIEWPORT),$=new Qe().fromArray(Nt),Rt=new Qe().fromArray(ie);function Bt(N,K,ot,pt){let Et=new Uint8Array(4),Pt=i.createTexture();i.bindTexture(N,Pt),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ae=0;ae<ot;ae++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(K,0,i.RGBA,1,1,pt,0,i.RGBA,i.UNSIGNED_BYTE,Et):i.texImage2D(K+ae,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Et);return Pt}let $t={};$t[i.TEXTURE_2D]=Bt(i.TEXTURE_2D,i.TEXTURE_2D,1),$t[i.TEXTURE_CUBE_MAP]=Bt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),$t[i.TEXTURE_2D_ARRAY]=Bt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),$t[i.TEXTURE_3D]=Bt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),l.setClear(0),Ct(i.DEPTH_TEST),a.setFunc(Ur),At(!1),fe(qh),Ct(i.CULL_FACE),mt(rr);function Ct(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function jt(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function Ze(N,K){return N===i.FRAMEBUFFER?f[i.DRAW_FRAMEBUFFER]===K&&f[i.READ_FRAMEBUFFER]===K?!1:(i.bindFramebuffer(i.FRAMEBUFFER,K),f[i.DRAW_FRAMEBUFFER]=K,f[i.READ_FRAMEBUFFER]=K,!0):f[N]===K?!1:(i.bindFramebuffer(N,K),f[N]=K,!0)}function te(N){return N===i.FRAMEBUFFER&&(N=i.DRAW_FRAMEBUFFER),f[N]||null}function Me(N,K){let ot=x,pt=!1;if(N){ot=g.get(K),ot===void 0&&(ot=[],g.set(K,ot));let Et=N.textures;if(ot.length!==Et.length||ot[0]!==i.COLOR_ATTACHMENT0){for(let Pt=0,ae=Et.length;Pt<ae;Pt++)ot[Pt]=i.COLOR_ATTACHMENT0+Pt;ot.length=Et.length,pt=!0}}else ot[0]!==i.BACK&&(ot[0]=i.BACK,pt=!0);pt&&i.drawBuffers(ot)}function Le(N){return m!==N?(i.useProgram(N),m=N,!0):!1}let it={[ar]:i.FUNC_ADD,[Sd]:i.FUNC_SUBTRACT,[bd]:i.FUNC_REVERSE_SUBTRACT};it[wd]=i.MIN,it[Td]=i.MAX;let Mt={[Ad]:i.ZERO,[Ed]:i.ONE,[Rd]:i.SRC_COLOR,[Zh]:i.SRC_ALPHA,[Nd]:i.SRC_ALPHA_SATURATE,[Ld]:i.DST_COLOR,[Pd]:i.DST_ALPHA,[Cd]:i.ONE_MINUS_SRC_COLOR,[Jh]:i.ONE_MINUS_SRC_ALPHA,[Dd]:i.ONE_MINUS_DST_COLOR,[Id]:i.ONE_MINUS_DST_ALPHA,[Ud]:i.CONSTANT_COLOR,[Fd]:i.ONE_MINUS_CONSTANT_COLOR,[Od]:i.CONSTANT_ALPHA,[zd]:i.ONE_MINUS_CONSTANT_ALPHA};function mt(N,K,ot,pt,Et,Pt,ae,lt,xe,qt){if(N===rr){d===!0&&(jt(i.BLEND),d=!1);return}if(d===!1&&(Ct(i.BLEND),d=!0),N!==Md){if(N!==p||qt!==M){if((y!==ar||P!==ar)&&(i.blendEquation(i.FUNC_ADD),y=ar,P=ar),qt)switch(N){case Yr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case $a:i.blendFunc(i.ONE,i.ONE);break;case Yh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Qh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ne("WebGLState: Invalid blending: ",N);break}else switch(N){case Yr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case $a:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Yh:ne("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Qh:ne("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ne("WebGLState: Invalid blending: ",N);break}S=null,b=null,E=null,v=null,R.set(0,0,0),w=0,p=N,M=qt}return}Et=Et||K,Pt=Pt||ot,ae=ae||pt,(K!==y||Et!==P)&&(i.blendEquationSeparate(it[K],it[Et]),y=K,P=Et),(ot!==S||pt!==b||Pt!==E||ae!==v)&&(i.blendFuncSeparate(Mt[ot],Mt[pt],Mt[Pt],Mt[ae]),S=ot,b=pt,E=Pt,v=ae),(lt.equals(R)===!1||xe!==w)&&(i.blendColor(lt.r,lt.g,lt.b,xe),R.copy(lt),w=xe),p=N,M=!1}function zt(N,K){N.side===qi?jt(i.CULL_FACE):Ct(i.CULL_FACE);let ot=N.side===bn;K&&(ot=!ot),At(ot),N.blending===Yr&&N.transparent===!1?mt(rr):mt(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let pt=N.stencilWrite;l.setTest(pt),pt&&(l.setMask(N.stencilWriteMask),l.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),l.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),be(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?Ct(i.SAMPLE_ALPHA_TO_COVERAGE):jt(i.SAMPLE_ALPHA_TO_COVERAGE)}function At(N){C!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),C=N)}function fe(N){N!==_d?(Ct(i.CULL_FACE),N!==D&&(N===qh?i.cullFace(i.BACK):N===yd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):jt(i.CULL_FACE),D=N}function Qt(N){N!==L&&(V&&i.lineWidth(N),L=N)}function be(N,K,ot){N?(Ct(i.POLYGON_OFFSET_FILL),(U!==K||k!==ot)&&(U=K,k=ot,a.getReversed()&&(K=-K,ot=-ot),i.polygonOffset(K,ot))):jt(i.POLYGON_OFFSET_FILL)}function Ee(N){N?Ct(i.SCISSOR_TEST):jt(i.SCISSOR_TEST)}function Fe(N){N===void 0&&(N=i.TEXTURE0+q-1),et!==N&&(i.activeTexture(N),et=N)}function O(N,K,ot){ot===void 0&&(et===null?ot=i.TEXTURE0+q-1:ot=et);let pt=gt[ot];pt===void 0&&(pt={type:void 0,texture:void 0},gt[ot]=pt),(pt.type!==N||pt.texture!==K)&&(et!==ot&&(i.activeTexture(ot),et=ot),i.bindTexture(N,K||$t[N]),pt.type=N,pt.texture=K)}function un(){let N=gt[et];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function we(){try{i.compressedTexImage2D(...arguments)}catch(N){ne("WebGLState:",N)}}function Ge(){try{i.compressedTexImage3D(...arguments)}catch(N){ne("WebGLState:",N)}}function yt(){try{i.texSubImage2D(...arguments)}catch(N){ne("WebGLState:",N)}}function sn(){try{i.texSubImage3D(...arguments)}catch(N){ne("WebGLState:",N)}}function ee(){try{i.compressedTexSubImage2D(...arguments)}catch(N){ne("WebGLState:",N)}}function he(){try{i.compressedTexSubImage3D(...arguments)}catch(N){ne("WebGLState:",N)}}function I(){try{i.texStorage2D(...arguments)}catch(N){ne("WebGLState:",N)}}function T(){try{i.texStorage3D(...arguments)}catch(N){ne("WebGLState:",N)}}function G(){try{i.texImage2D(...arguments)}catch(N){ne("WebGLState:",N)}}function at(){try{i.texImage3D(...arguments)}catch(N){ne("WebGLState:",N)}}function nt(N){return u[N]!==void 0?u[N]:i.getParameter(N)}function vt(N,K){u[N]!==K&&(i.pixelStorei(N,K),u[N]=K)}function bt(N){$.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),$.copy(N))}function j(N){Rt.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),Rt.copy(N))}function tt(N,K){let ot=c.get(K);ot===void 0&&(ot=new WeakMap,c.set(K,ot));let pt=ot.get(N);pt===void 0&&(pt=i.getUniformBlockIndex(K,N.name),i.uniformBlockBinding(K,pt,pt),ot.set(N,pt))}function St(N,K,ot){let Et=c.get(K).get(N);o[Et]!==ot&&(i.bindBufferBase(i.UNIFORM_BUFFER,Et,ot),o[Et]=ot)}function kt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},et=null,gt={},f={},o={},g=new WeakMap,x=[],m=null,d=!1,p=null,y=null,S=null,b=null,P=null,E=null,v=null,R=new Ft(0,0,0),w=0,M=!1,C=null,D=null,L=null,U=null,k=null,$.set(0,0,i.canvas.width,i.canvas.height),Rt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),l.reset()}return{buffers:{color:r,depth:a,stencil:l},enable:Ct,disable:jt,bindFramebuffer:Ze,getBoundFramebuffer:te,drawBuffers:Me,useProgram:Le,setBlending:mt,setMaterial:zt,setFlipSided:At,setCullFace:fe,setLineWidth:Qt,setPolygonOffset:be,setScissorTest:Ee,activeTexture:Fe,bindTexture:O,unbindTexture:un,compressedTexImage2D:we,compressedTexImage3D:Ge,texImage2D:G,texImage3D:at,pixelStorei:vt,getParameter:nt,updateUBOMapping:tt,uniformBlockBinding:St,texStorage2D:I,texStorage3D:T,texSubImage2D:yt,texSubImage3D:sn,compressedTexSubImage2D:ee,compressedTexSubImage3D:he,scissor:bt,viewport:j,reset:kt}}function cv(i,t,e,n,s,r,a){let l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new xt,h=new WeakMap,u=new Set,f,g=new WeakMap,x=new Set,m=new FinalizationRegistry(I=>x.delete(I)),d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(I,T){return d?new OffscreenCanvas(I,T):Sa("canvas")}function y(I,T,G){let at=1,nt=he(I);if((nt.width>G||nt.height>G)&&(at=G/Math.max(nt.width,nt.height)),at<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let vt=Math.floor(at*nt.width),bt=Math.floor(at*nt.height);f===void 0&&(f=p(vt,bt));let j=T?p(vt,bt):f;return j.width=vt,j.height=bt,j.getContext("2d").drawImage(I,0,0,vt,bt),se("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+vt+"x"+bt+")."),j}else return"data"in I&&se("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),I;return I}function S(I){return I.type===ai&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:I.generateMipmaps}function b(I){i.generateMipmap(I)}function P(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function E(I,T,G,at,nt,vt=!1){if(I!==null){if(i[I]!==void 0)return i[I];se("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let bt;at&&(bt=t.get("EXT_texture_norm16"),bt||se("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let j=T;if(T===i.RED&&(G===i.FLOAT&&(j=i.R32F),G===i.HALF_FLOAT&&(j=i.R16F),G===i.UNSIGNED_BYTE&&(j=i.R8),G===i.UNSIGNED_SHORT&&bt&&(j=bt.R16_EXT),G===i.SHORT&&bt&&(j=bt.R16_SNORM_EXT)),T===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(j=i.R8UI),G===i.UNSIGNED_SHORT&&(j=i.R16UI),G===i.UNSIGNED_INT&&(j=i.R32UI),G===i.BYTE&&(j=i.R8I),G===i.SHORT&&(j=i.R16I),G===i.INT&&(j=i.R32I)),T===i.RG&&(G===i.FLOAT&&(j=i.RG32F),G===i.HALF_FLOAT&&(j=i.RG16F),G===i.UNSIGNED_BYTE&&(j=i.RG8),G===i.UNSIGNED_SHORT&&bt&&(j=bt.RG16_EXT),G===i.SHORT&&bt&&(j=bt.RG16_SNORM_EXT)),T===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(j=i.RG8UI),G===i.UNSIGNED_SHORT&&(j=i.RG16UI),G===i.UNSIGNED_INT&&(j=i.RG32UI),G===i.BYTE&&(j=i.RG8I),G===i.SHORT&&(j=i.RG16I),G===i.INT&&(j=i.RG32I)),T===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(j=i.RGB8UI),G===i.UNSIGNED_SHORT&&(j=i.RGB16UI),G===i.UNSIGNED_INT&&(j=i.RGB32UI),G===i.BYTE&&(j=i.RGB8I),G===i.SHORT&&(j=i.RGB16I),G===i.INT&&(j=i.RGB32I)),T===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(j=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(j=i.RGBA16UI),G===i.UNSIGNED_INT&&(j=i.RGBA32UI),G===i.BYTE&&(j=i.RGBA8I),G===i.SHORT&&(j=i.RGBA16I),G===i.INT&&(j=i.RGBA32I)),T===i.RGB&&(G===i.UNSIGNED_SHORT&&bt&&(j=bt.RGB16_EXT),G===i.SHORT&&bt&&(j=bt.RGB16_SNORM_EXT),G===i.UNSIGNED_INT_5_9_9_9_REV&&(j=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(j=i.R11F_G11F_B10F)),T===i.RGBA){let tt=vt?Ma:Ce.getTransfer(nt);G===i.FLOAT&&(j=i.RGBA32F),G===i.HALF_FLOAT&&(j=i.RGBA16F),G===i.UNSIGNED_BYTE&&(j=tt===ke?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT&&bt&&(j=bt.RGBA16_EXT),G===i.SHORT&&bt&&(j=bt.RGBA16_SNORM_EXT),G===i.UNSIGNED_SHORT_4_4_4_4&&(j=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(j=i.RGB5_A1)}return(j===i.R16F||j===i.R32F||j===i.RG16F||j===i.RG32F||j===i.RGBA16F||j===i.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function v(I,T){let G;return I?T===null||T===Ai||T===lr?G=i.DEPTH24_STENCIL8:T===ai?G=i.DEPTH32F_STENCIL8:T===Qr&&(G=i.DEPTH24_STENCIL8,se("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Ai||T===lr?G=i.DEPTH_COMPONENT24:T===ai?G=i.DEPTH_COMPONENT32F:T===Qr&&(G=i.DEPTH_COMPONENT16),G}function R(I,T){return S(I)===!0||I.isFramebufferTexture&&I.minFilter!==en&&I.minFilter!==Gn?Math.log2(Math.max(T.width,T.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?T.mipmaps.length:1}function w(I){let T=new WeakRef(I);n.get(I).__ref=T,x.add(T),m.register(I,T,T)}function M(I){let T=n.get(I).__ref;T!==void 0&&(x.delete(T),m.unregister(T))}function C(I){L(I.target)}function D(I){U(I.target)}function L(I){I.removeEventListener("dispose",C),M(I),q(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&u.delete(I)}function U(I){I.removeEventListener("dispose",D),M(I),J(I)}function k(){for(let I of x){let T=I.deref();T!==void 0&&(T.isRenderTarget===!0?U(T):L(T))}x.clear(),u.clear()}function q(I){let T=n.get(I);if(T.__webglInit===void 0)return;let G=I.source,at=g.get(G);if(at){let nt=at[T.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&V(I),Object.keys(at).length===0&&g.delete(G)}n.remove(I)}function V(I){let T=n.get(I);i.deleteTexture(T.__webglTexture);let G=I.source,at=g.get(G);delete at[T.__cacheKey],a.memory.textures--}function J(I){let T=n.get(I);T.__depthDisposeCallback&&T.__depthDisposeCallback();let G=I.depthTexture;if(G&&G.renderTarget===I&&L(G),I.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(T.__webglFramebuffer[nt]))for(let vt=0;vt<T.__webglFramebuffer[nt].length;vt++)i.deleteFramebuffer(T.__webglFramebuffer[nt][vt]);else i.deleteFramebuffer(T.__webglFramebuffer[nt]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[nt])}else{if(Array.isArray(T.__webglFramebuffer))for(let nt=0;nt<T.__webglFramebuffer.length;nt++)i.deleteFramebuffer(T.__webglFramebuffer[nt]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let nt=0;nt<T.__webglColorRenderbuffer.length;nt++)T.__webglColorRenderbuffer[nt]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[nt]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let at=I.textures;for(let nt=0,vt=at.length;nt<vt;nt++){let bt=n.get(at[nt]);bt.__webglTexture&&(i.deleteTexture(bt.__webglTexture),a.memory.textures--),n.remove(at[nt])}n.remove(I)}let X=0;function et(){X=0}function gt(){return X}function Nt(I){X=I}function ie(){let I=X;return I>=s.maxTextures&&se("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,I}function $(I){let T=[];return T.push(I.wrapS),T.push(I.wrapT),T.push(I.wrapR||0),T.push(I.magFilter),T.push(I.minFilter),T.push(I.anisotropy),T.push(I.internalFormat),T.push(I.format),T.push(I.type),T.push(I.generateMipmaps),T.push(I.mipmapsAutoUpdate),T.push(I.premultiplyAlpha),T.push(I.flipY),T.push(I.unpackAlignment),T.push(I.colorSpace),T.join()}function Rt(I,T){let G=n.get(I);if(I.isVideoTexture&&sn(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&G.__version!==I.version){let at=I.image;if(at===null)se("WebGLRenderer: Texture marked for update but no image data found.");else if(at.complete===!1)se("WebGLRenderer: Texture marked for update but image is incomplete");else{mt(G,I,T);return}}else I.isExternalTexture&&(G.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+T)}function Bt(I,T){let G=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&G.__version!==I.version){mt(G,I,T);return}else I.isExternalTexture&&(G.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+T)}function $t(I,T){let G=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&G.__version!==I.version){mt(G,I,T);return}e.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+T)}function Ct(I,T){let G=n.get(I);if(I.version>0&&G.__version!==I.version){zt(G,I,T);return}e.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+T)}let jt={[ul]:i.REPEAT,[ki]:i.CLAMP_TO_EDGE,[fl]:i.MIRRORED_REPEAT},Ze={[en]:i.NEAREST,[Gl]:i.NEAREST_MIPMAP_NEAREST,[ru]:i.NEAREST_MIPMAP_LINEAR,[Gn]:i.LINEAR,[Vd]:i.LINEAR_MIPMAP_NEAREST,[or]:i.LINEAR_MIPMAP_LINEAR},te={[Xd]:i.NEVER,[pu]:i.ALWAYS,[qd]:i.LESS,[fu]:i.LEQUAL,[Yd]:i.EQUAL,[du]:i.GEQUAL,[Qd]:i.GREATER,[Zd]:i.NOTEQUAL};function Me(I,T){let G=T.magFilter,at=T.minFilter;if(T.type===ai&&T.format!==Gi&&T.format!==Qi&&t.has("OES_texture_float_linear")===!1&&((G!==en||at!==en&&at!==Gl)&&Vi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=en,at=at!==en&&at!==Gn&&T.mipmaps.length>0?Gl:en),i.texParameteri(I,i.TEXTURE_WRAP_S,jt[T.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,jt[T.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,jt[T.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,Ze[G]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,Ze[at]),T.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,te[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===en||T.minFilter!==ru&&T.minFilter!==or||T.type===ai&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let nt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Le(I,T){let G=!1;I.__webglInit===void 0&&(I.__webglInit=!0,T.addEventListener("dispose",C),w(T));let at=T.source,nt=g.get(at);nt===void 0&&(nt={},g.set(at,nt));let vt=$(T);if(vt!==I.__cacheKey){nt[vt]===void 0&&(nt[vt]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),nt[vt].usedTimes++;let bt=nt[I.__cacheKey];bt!==void 0&&(nt[I.__cacheKey].usedTimes--,bt.usedTimes===0&&V(T)),I.__cacheKey=vt,I.__webglTexture=nt[vt].texture}return G}function it(I,T,G){return Math.floor(Math.floor(I/G)/T)}function Mt(I,T,G,at){let vt=I.updateRanges;if(vt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,G,at,T.data);else{vt.sort((kt,N)=>kt.start-N.start);let bt=0;for(let kt=1;kt<vt.length;kt++){let N=vt[bt],K=vt[kt],ot=N.start+N.count,pt=it(K.start,T.width,4),Et=it(N.start,T.width,4);K.start<=ot+1&&pt===Et&&it(K.start+K.count-1,T.width,4)===pt?N.count=Math.max(N.count,K.start+K.count-N.start):(++bt,vt[bt]=K)}vt.length=bt+1;let j=e.getParameter(i.UNPACK_ROW_LENGTH),tt=e.getParameter(i.UNPACK_SKIP_PIXELS),St=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,T.width);for(let kt=0,N=vt.length;kt<N;kt++){let K=vt[kt],ot=Math.floor(K.start/4),pt=Math.ceil(K.count/4),Et=ot%T.width,Pt=Math.floor(ot/T.width),ae=pt,lt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Et),e.pixelStorei(i.UNPACK_SKIP_ROWS,Pt),e.texSubImage2D(i.TEXTURE_2D,0,Et,Pt,ae,lt,G,at,T.data)}I.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,j),e.pixelStorei(i.UNPACK_SKIP_PIXELS,tt),e.pixelStorei(i.UNPACK_SKIP_ROWS,St)}}function mt(I,T,G){let at=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(at=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(at=i.TEXTURE_3D);let nt=Le(I,T),vt=T.source;e.bindTexture(at,I.__webglTexture,i.TEXTURE0+G);let bt=n.get(vt);if(vt.version!==bt.__version||nt===!0){if(e.activeTexture(i.TEXTURE0+G),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let lt=Ce.getPrimaries(Ce.workingColorSpace),xe=T.colorSpace===gs?null:Ce.getPrimaries(T.colorSpace),qt=T.colorSpace===gs||lt===xe?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,qt)}e.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment);let tt=y(T.image,!1,s.maxTextureSize);tt=ee(T,tt);let St=r.convert(T.format,T.colorSpace),kt=r.convert(T.type),N=E(T.internalFormat,St,kt,T.normalized,T.colorSpace,T.isVideoTexture);Me(at,T);let K,ot=T.mipmaps,pt=T.isVideoTexture!==!0,Et=bt.__version===void 0||nt===!0,Pt=vt.dataReady,ae=R(T,tt);if(T.isDepthTexture)N=v(T.format===Qi,T.type),Et&&(pt?e.texStorage2D(i.TEXTURE_2D,1,N,tt.width,tt.height):e.texImage2D(i.TEXTURE_2D,0,N,tt.width,tt.height,0,St,kt,null));else if(T.isDataTexture)if(ot.length>0){pt&&Et&&e.texStorage2D(i.TEXTURE_2D,ae,N,ot[0].width,ot[0].height);for(let lt=0,xe=ot.length;lt<xe;lt++)K=ot[lt],pt?Pt&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,K.width,K.height,St,kt,K.data):e.texImage2D(i.TEXTURE_2D,lt,N,K.width,K.height,0,St,kt,K.data);T.generateMipmaps=!1}else pt?(Et&&e.texStorage2D(i.TEXTURE_2D,ae,N,tt.width,tt.height),Pt&&Mt(T,tt,St,kt)):e.texImage2D(i.TEXTURE_2D,0,N,tt.width,tt.height,0,St,kt,tt.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){pt&&Et&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ae,N,ot[0].width,ot[0].height,tt.depth);for(let lt=0,xe=ot.length;lt<xe;lt++)if(K=ot[lt],T.format!==Ri)if(St!==null)if(pt){if(Pt)if(T.layerUpdates.size>0){let qt=Su(K.width,K.height,T.format,T.type);for(let It of T.layerUpdates){let ye=K.data.subarray(It*qt/K.data.BYTES_PER_ELEMENT,(It+1)*qt/K.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,It,K.width,K.height,1,St,ye)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,0,K.width,K.height,tt.depth,St,K.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,lt,N,K.width,K.height,tt.depth,0,K.data,0,0);else se("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else pt?Pt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,0,K.width,K.height,tt.depth,St,kt,K.data):e.texImage3D(i.TEXTURE_2D_ARRAY,lt,N,K.width,K.height,tt.depth,0,St,kt,K.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{pt&&Et&&e.texStorage2D(i.TEXTURE_2D,ae,N,ot[0].width,ot[0].height);for(let lt=0,xe=ot.length;lt<xe;lt++)K=ot[lt],T.format!==Ri?St!==null?pt?Pt&&e.compressedTexSubImage2D(i.TEXTURE_2D,lt,0,0,K.width,K.height,St,K.data):e.compressedTexImage2D(i.TEXTURE_2D,lt,N,K.width,K.height,0,K.data):se("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):pt?Pt&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,K.width,K.height,St,kt,K.data):e.texImage2D(i.TEXTURE_2D,lt,N,K.width,K.height,0,St,kt,K.data)}else if(T.isDataArrayTexture)if(pt){if(Et&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ae,N,tt.width,tt.height,tt.depth),Pt)if(T.layerUpdates.size>0){let lt=Su(tt.width,tt.height,T.format,T.type);for(let xe of T.layerUpdates){let qt=tt.data.subarray(xe*lt/tt.data.BYTES_PER_ELEMENT,(xe+1)*lt/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,xe,tt.width,tt.height,1,St,kt,qt)}T.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,St,kt,tt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,N,tt.width,tt.height,tt.depth,0,St,kt,tt.data);else if(T.isData3DTexture)pt?(Et&&e.texStorage3D(i.TEXTURE_3D,ae,N,tt.width,tt.height,tt.depth),Pt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,St,kt,tt.data)):e.texImage3D(i.TEXTURE_3D,0,N,tt.width,tt.height,tt.depth,0,St,kt,tt.data);else if(T.isFramebufferTexture){if(Et)if(pt)e.texStorage2D(i.TEXTURE_2D,ae,N,tt.width,tt.height);else{let lt=tt.width,xe=tt.height;for(let qt=0;qt<ae;qt++)e.texImage2D(i.TEXTURE_2D,qt,N,lt,xe,0,St,kt,null),lt>>=1,xe>>=1}}else if(T.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let lt=i.canvas;if(lt.getAttribute("content")!=="drawable"&&lt.setAttribute("content","drawable"),tt.hasAttribute("drawable")||tt.setAttribute("drawable",""),tt.parentNode!==lt){lt.appendChild(tt),u.add(T),lt.onpaint=ye=>{let fn=ye.changedElements;for(let xi of u)fn.includes(xi.image)&&(xi.needsUpdate=!0)},lt.requestPaint();return}let xe;try{xe=lt.getElementImageDefaultSize(tt)}catch(ye){if(ye.name!=="InvalidStateError")throw ye;lt.requestPaint();return}let qt=Math.ceil(xe.width),It=Math.ceil(xe.height);if(qt===0||It===0)return;(Et||I.__width!==qt||I.__height!==It)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,qt,It,0,i.RGBA,i.UNSIGNED_BYTE,null),I.__width=qt,I.__height=It),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,tt,{width:qt,height:It}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ot.length>0){if(pt&&Et){let lt=he(ot[0]);e.texStorage2D(i.TEXTURE_2D,ae,N,lt.width,lt.height)}for(let lt=0,xe=ot.length;lt<xe;lt++)K=ot[lt],pt?Pt&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,St,kt,K):e.texImage2D(i.TEXTURE_2D,lt,N,St,kt,K);T.generateMipmaps=!1}else if(pt){if(Et){let lt=he(tt);e.texStorage2D(i.TEXTURE_2D,ae,N,lt.width,lt.height)}Pt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,St,kt,tt)}else e.texImage2D(i.TEXTURE_2D,0,N,St,kt,tt);S(T)&&T.mipmapsAutoUpdate===!0&&b(at),bt.__version=vt.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function zt(I,T,G){if(T.image.length!==6)return;let at=Le(I,T),nt=T.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+G);let vt=n.get(nt);if(nt.version!==vt.__version||at===!0){e.activeTexture(i.TEXTURE0+G);let bt=Ce.getPrimaries(Ce.workingColorSpace),j=T.colorSpace===gs?null:Ce.getPrimaries(T.colorSpace),tt=T.colorSpace===gs||bt===j?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,tt);let St=T.isCompressedTexture||T.image[0].isCompressedTexture,kt=T.image[0]&&T.image[0].isDataTexture,N=[];for(let It=0;It<6;It++)!St&&!kt?N[It]=y(T.image[It],!0,s.maxCubemapSize):N[It]=kt?T.image[It].image:T.image[It],N[It]=ee(T,N[It]);let K=N[0],ot=r.convert(T.format,T.colorSpace),pt=r.convert(T.type),Et=E(T.internalFormat,ot,pt,T.normalized,T.colorSpace),Pt=T.isVideoTexture!==!0,ae=vt.__version===void 0||at===!0,lt=nt.dataReady,xe=R(T,K);Me(i.TEXTURE_CUBE_MAP,T);let qt;if(T.isDepthTexture){if(Et=v(T.format===Qi,T.type),ae)if(Pt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Et,K.width,K.height);else for(let It=0;It<6;It++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,Et,K.width,K.height,0,ot,pt,null)}else if(St){Pt&&ae&&e.texStorage2D(i.TEXTURE_CUBE_MAP,xe,Et,K.width,K.height);for(let It=0;It<6;It++){qt=N[It].mipmaps;for(let ye=0;ye<qt.length;ye++){let fn=qt[ye];T.format!==Ri?ot!==null?Pt?lt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,ye,0,0,fn.width,fn.height,ot,fn.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,ye,Et,fn.width,fn.height,0,fn.data):se("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Pt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,ye,0,0,fn.width,fn.height,ot,pt,fn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,ye,Et,fn.width,fn.height,0,ot,pt,fn.data)}}}else{if(qt=T.mipmaps,Pt&&ae){qt.length>0&&xe++;let It=he(N[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,xe,Et,It.width,It.height)}for(let It=0;It<6;It++)if(kt){Pt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,0,0,N[It].width,N[It].height,ot,pt,N[It].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,Et,N[It].width,N[It].height,0,ot,pt,N[It].data);for(let ye=0;ye<qt.length;ye++){let xi=qt[ye].image[It].image;Pt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,ye+1,0,0,xi.width,xi.height,ot,pt,xi.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,ye+1,Et,xi.width,xi.height,0,ot,pt,xi.data)}}else{Pt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,0,0,ot,pt,N[It]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,0,Et,ot,pt,N[It]);for(let ye=0;ye<qt.length;ye++){let fn=qt[ye];Pt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,ye+1,0,0,ot,pt,fn.image[It]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+It,ye+1,Et,ot,pt,fn.image[It])}}}S(T)&&T.mipmapsAutoUpdate===!0&&b(i.TEXTURE_CUBE_MAP),vt.__version=nt.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function At(I,T,G,at,nt,vt){let bt=r.convert(G.format,G.colorSpace),j=r.convert(G.type),tt=E(G.internalFormat,bt,j,G.normalized,G.colorSpace),St=n.get(T),kt=n.get(G);if(kt.__renderTarget=T,!St.__hasExternalTextures){let N=Math.max(1,T.width>>vt),K=Math.max(1,T.height>>vt);nt===i.TEXTURE_3D||nt===i.TEXTURE_2D_ARRAY?e.texImage3D(nt,vt,tt,N,K,T.depth,0,bt,j,null):e.texImage2D(nt,vt,tt,N,K,0,bt,j,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),yt(T)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,at,nt,kt.__webglTexture,0,Ge(T)):(nt===i.TEXTURE_2D||nt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,at,nt,kt.__webglTexture,vt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function fe(I,T,G){if(i.bindRenderbuffer(i.RENDERBUFFER,I),T.depthBuffer){let at=T.depthTexture,nt=at&&at.isDepthTexture?at.type:null,vt=v(T.stencilBuffer,nt),bt=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;yt(T)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ge(T),vt,T.width,T.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ge(T),vt,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,vt,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,bt,i.RENDERBUFFER,I)}else{let at=T.textures;for(let nt=0;nt<at.length;nt++){let vt=at[nt],bt=r.convert(vt.format,vt.colorSpace),j=r.convert(vt.type),tt=E(vt.internalFormat,bt,j,vt.normalized,vt.colorSpace);yt(T)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ge(T),tt,T.width,T.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ge(T),tt,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,tt,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Qt(I,T,G){let at=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let nt=n.get(T.depthTexture);nt.__renderTarget=T;let vt=at?T.depthTexture.image[0]:T.depthTexture.image;(!nt.__webglTexture||vt.width!==T.width||vt.height!==T.height)&&(vt.width=T.width,vt.height=T.height,T.depthTexture.needsUpdate=!0),at?Ct(T.depthTexture,0):Rt(T.depthTexture,0);let bt=nt.__webglTexture,j=Ge(T),tt=at?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,St=T.depthTexture.format===Qi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(T.depthTexture.format===Gi)yt(T)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,St,tt,bt,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,St,tt,bt,0);else if(T.depthTexture.format===Qi)yt(T)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,St,tt,bt,0,j):i.framebufferTexture2D(i.FRAMEBUFFER,St,tt,bt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function be(I){let T=n.get(I),G=I.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==I.depthTexture){let at=I.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),at){let nt=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,at.removeEventListener("dispose",nt)};at.addEventListener("dispose",nt),T.__depthDisposeCallback=nt}T.__boundDepthTexture=at}if(I.depthTexture&&!T.__autoAllocateDepthBuffer)if(G)for(let at=0;at<6;at++)Qt(T.__webglFramebuffer[at],I,at);else I.texture.mipmaps.length>0?Qt(T.__webglFramebuffer[0],I,0):Qt(T.__webglFramebuffer,I,0);else if(G){T.__webglDepthbuffer=[];for(let at=0;at<6;at++)if(e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[at]),T.__webglDepthbuffer[at]===void 0)T.__webglDepthbuffer[at]=i.createRenderbuffer(),fe(T.__webglDepthbuffer[at],I,!1);else{let nt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,vt=T.__webglDepthbuffer[at];i.bindRenderbuffer(i.RENDERBUFFER,vt),i.framebufferRenderbuffer(i.FRAMEBUFFER,nt,i.RENDERBUFFER,vt)}}else if(I.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),fe(T.__webglDepthbuffer,I,!1);else{let nt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,vt=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,vt),i.framebufferRenderbuffer(i.FRAMEBUFFER,nt,i.RENDERBUFFER,vt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ee(I,T,G){let at=n.get(I);T!==void 0&&At(at.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&be(I)}function Fe(I){let T=I.texture,G=n.get(I),at=n.get(T);I.addEventListener("dispose",D),w(I);let nt=I.textures,vt=I.isWebGLCubeRenderTarget===!0,bt=nt.length>1;if(bt||(at.__webglTexture===void 0&&(at.__webglTexture=i.createTexture()),at.__version=T.version,a.memory.textures++),vt){G.__webglFramebuffer=[];for(let j=0;j<6;j++)if(T.mipmaps.length>0){G.__webglFramebuffer[j]=[];for(let tt=0;tt<T.mipmaps.length;tt++)G.__webglFramebuffer[j][tt]=i.createFramebuffer()}else G.__webglFramebuffer[j]=i.createFramebuffer()}else{if(T.mipmaps.length>0){G.__webglFramebuffer=[];for(let j=0;j<T.mipmaps.length;j++)G.__webglFramebuffer[j]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(bt)for(let j=0,tt=nt.length;j<tt;j++){let St=n.get(nt[j]);St.__webglTexture===void 0&&(St.__webglTexture=i.createTexture(),a.memory.textures++)}if(I.samples>0&&yt(I)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let j=0;j<nt.length;j++){let tt=nt[j];G.__webglColorRenderbuffer[j]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[j]);let St=r.convert(tt.format,tt.colorSpace),kt=r.convert(tt.type),N=E(tt.internalFormat,St,kt,tt.normalized,tt.colorSpace,I.isXRRenderTarget===!0),K=Ge(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,K,N,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+j,i.RENDERBUFFER,G.__webglColorRenderbuffer[j])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),fe(G.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(vt){e.bindTexture(i.TEXTURE_CUBE_MAP,at.__webglTexture),Me(i.TEXTURE_CUBE_MAP,T);for(let j=0;j<6;j++)if(T.mipmaps.length>0)for(let tt=0;tt<T.mipmaps.length;tt++)At(G.__webglFramebuffer[j][tt],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,tt);else At(G.__webglFramebuffer[j],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);S(T)?b(i.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(bt){for(let j=0,tt=nt.length;j<tt;j++){let St=nt[j],kt=n.get(St),N=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(N=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(N,kt.__webglTexture),Me(N,St),At(G.__webglFramebuffer,I,St,i.COLOR_ATTACHMENT0+j,N,0),S(St)&&b(N)}e.unbindTexture()}else{let j=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(j=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(j,at.__webglTexture),Me(j,T),T.mipmaps.length>0)for(let tt=0;tt<T.mipmaps.length;tt++)At(G.__webglFramebuffer[tt],I,T,i.COLOR_ATTACHMENT0,j,tt);else At(G.__webglFramebuffer,I,T,i.COLOR_ATTACHMENT0,j,0);S(T)?b(j):T.mipmaps.length>0&&i.texParameteri(j,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}I.depthBuffer&&be(I)}function O(I){let T=I.textures;for(let G=0,at=T.length;G<at;G++){let nt=T[G];if(S(nt)&&nt.mipmapsAutoUpdate===!0){let vt=P(I),bt=n.get(nt).__webglTexture;e.bindTexture(vt,bt),b(vt),e.unbindTexture()}}}let un=[];function we(I){if(I.samples>0){if(yt(I)===!1){let T=I.textures,G=I.width,at=I.height,nt=i.COLOR_BUFFER_BIT,vt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,bt=n.get(I),j=T.length>1;if(j)for(let St=0;St<T.length;St++)e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,bt.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglFramebuffer);for(let St=0;St<T.length;St++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(nt|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(nt|=i.STENCIL_BUFFER_BIT)),j){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,bt.__webglColorRenderbuffer[St]);let kt=n.get(T[St]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,kt,0)}i.blitFramebuffer(0,0,G,at,0,0,G,at,nt,i.NEAREST),o===!0&&(un.length=0,un.push(i.COLOR_ATTACHMENT0+St),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&un.push(vt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,un))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),j)for(let St=0;St<T.length;St++){e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.RENDERBUFFER,bt.__webglColorRenderbuffer[St]);let kt=n.get(T[St]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,bt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.TEXTURE_2D,kt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,bt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&o){let T=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function Ge(I){return Math.min(s.maxSamples,I.samples)}function yt(I){let T=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function sn(I){let T=a.render.frame;h.get(I)!==T&&(h.set(I,T),I.update())}function ee(I,T){let G=I.colorSpace,at=I.format,nt=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||G!==va&&G!==gs&&(Ce.getTransfer(G)===ke?(at!==Ri||nt!==Jn)&&se("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ne("WebGLTextures: Unsupported texture color space:",G)),T}function he(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=ie,this.resetTextureUnits=et,this.getTextureUnits=gt,this.setTextureUnits=Nt,this.setTexture2D=Rt,this.setTexture2DArray=Bt,this.setTexture3D=$t,this.setTextureCube=Ct,this.rebindTextures=Ee,this.setupRenderTarget=Fe,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=we,this.setupDepthRenderbuffer=be,this.setupFrameBufferTexture=At,this.useMultisampledRTT=yt,this.dispose=k}function hv(i,t){function e(n,s=gs){let r,a=Ce.getTransfer(s);if(n===Jn)return i.UNSIGNED_BYTE;if(n===Wl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Xl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===lu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===cu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===au)return i.BYTE;if(n===ou)return i.SHORT;if(n===Qr)return i.UNSIGNED_SHORT;if(n===Hl)return i.INT;if(n===Ai)return i.UNSIGNED_INT;if(n===ai)return i.FLOAT;if(n===Ei)return i.HALF_FLOAT;if(n===hu)return i.ALPHA;if(n===uu)return i.RGB;if(n===Ri)return i.RGBA;if(n===Gi)return i.DEPTH_COMPONENT;if(n===Qi)return i.DEPTH_STENCIL;if(n===ql)return i.RED;if(n===Yl)return i.RED_INTEGER;if(n===Os)return i.RG;if(n===Ql)return i.RG_INTEGER;if(n===Zl)return i.RGBA_INTEGER;if(n===no||n===io||n===so||n===ro)if(a===ke)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===no)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===io)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===so)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ro)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===no)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===io)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===so)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ro)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Jl||n===Kl||n===$l||n===jl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Jl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Kl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===$l)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===jl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===tc||n===ec||n===nc||n===ic||n===sc||n===ao||n===rc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===tc||n===ec)return a===ke?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===nc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ic)return r.COMPRESSED_R11_EAC;if(n===sc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ao)return r.COMPRESSED_RG11_EAC;if(n===rc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ac||n===oc||n===lc||n===cc||n===hc||n===uc||n===fc||n===dc||n===pc||n===mc||n===gc||n===xc||n===_c||n===yc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ac)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===oc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===lc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===cc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===hc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===uc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===fc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===dc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===pc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===mc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===gc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===xc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===_c)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===yc)return a===ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===vc||n===Mc||n===Sc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===vc)return a===ke?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Mc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Sc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===bc||n===wc||n===oo||n===Tc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===bc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===wc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===oo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Tc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===lr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var uv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Ou=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Da(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new si({vertexShader:uv,fragmentShader:fv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new an(new ir(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},zu=class extends Hi{constructor(t,e){super();let n=this,s=null,r=1,a=null,l="local-floor",o=1,c=null,h=null,u=null,f=null,g=null,x=null,m=typeof XRWebGLBinding<"u",d=new Ou,p={},y=e.getContextAttributes(),S=null,b=null,P=[],E=[],v=new xt,R=null,w=null,M=new Vn;M.viewport=new Qe;let C=new Vn;C.viewport=new Qe;let D=[M,C],L=new Bl,U=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let Rt=P[$];return Rt===void 0&&(Rt=new kr,P[$]=Rt),Rt.getTargetRaySpace()},this.getControllerGrip=function($){let Rt=P[$];return Rt===void 0&&(Rt=new kr,P[$]=Rt),Rt.getGripSpace()},this.getHand=function($){let Rt=P[$];return Rt===void 0&&(Rt=new kr,P[$]=Rt),Rt.getHandSpace()};function q($){let Rt=E.indexOf($.inputSource);if(Rt===-1)return;let Bt=P[Rt];Bt!==void 0&&(Bt.update($.inputSource,$.frame,c||a),Bt.dispatchEvent({type:$.type,data:$.inputSource}))}function V(){s.removeEventListener("select",q),s.removeEventListener("selectstart",q),s.removeEventListener("selectend",q),s.removeEventListener("squeeze",q),s.removeEventListener("squeezestart",q),s.removeEventListener("squeezeend",q),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",J);for(let $=0;$<P.length;$++){let Rt=E[$];Rt!==null&&(E[$]=null,P[$].disconnect(Rt))}U=null,k=null,d.reset();for(let $ in p)delete p[$];if(t.setRenderTarget(S),g=null,f=null,u=null,s=null,b=null,ie.stop(),n.isPresenting=!1,t.setPixelRatio(R),t.setSize(v.width,v.height,!1),w!==null){let $=w.camera;$.fov=w.fov,$.zoom=w.zoom,$.updateProjectionMatrix(),w=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&se("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){l=$,n.isPresenting===!0&&se("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return f!==null?f:g},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",q),s.addEventListener("selectstart",q),s.addEventListener("selectend",q),s.addEventListener("squeeze",q),s.addEventListener("squeezestart",q),s.addEventListener("squeezeend",q),s.addEventListener("end",V),s.addEventListener("inputsourceschange",J),y.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(v),m&&"createProjectionLayer"in XRWebGLBinding.prototype){let Bt=null,$t=null,Ct=null;y.depth&&(Ct=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Bt=y.stencil?Qi:Gi,$t=y.stencil?lr:Ai);let jt={colorFormat:e.RGBA8,depthFormat:Ct,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(jt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),b=new Hn(f.textureWidth,f.textureHeight,{format:Ri,type:Jn,depthTexture:new ds(f.textureWidth,f.textureHeight,$t,void 0,void 0,void 0,void 0,void 0,void 0,Bt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Bt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,e,Bt),s.updateRenderState({baseLayer:g}),t.setPixelRatio(1),t.setSize(g.framebufferWidth,g.framebufferHeight,!1),b=new Hn(g.framebufferWidth,g.framebufferHeight,{format:Ri,type:Jn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(o),c=null,a=await s.requestReferenceSpace(l),ie.setContext(s),ie.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return d.getDepthTexture()};function J($){for(let Rt=0;Rt<$.removed.length;Rt++){let Bt=$.removed[Rt],$t=E.indexOf(Bt);$t>=0&&(E[$t]=null,P[$t].disconnect(Bt))}for(let Rt=0;Rt<$.added.length;Rt++){let Bt=$.added[Rt],$t=E.indexOf(Bt);if($t===-1){for(let jt=0;jt<P.length;jt++)if(jt>=E.length){E.push(Bt),$t=jt;break}else if(E[jt]===null){E[jt]=Bt,$t=jt;break}if($t===-1)break}let Ct=P[$t];Ct&&Ct.connect(Bt)}}function X($,Rt){Rt===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(Rt.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let Rt=$.near,Bt=$.far;d.texture!==null&&(d.depthNear>0&&(Rt=d.depthNear),d.depthFar>0&&(Bt=d.depthFar)),L.near=C.near=M.near=Rt,L.far=C.far=M.far=Bt,(U!==L.near||k!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),U=L.near,k=L.far),L.layers.mask=$.layers.mask|6,M.layers.mask=L.layers.mask&-5,C.layers.mask=L.layers.mask&-3;let $t=$.parent,Ct=L.cameras;X(L,$t);for(let jt=0;jt<Ct.length;jt++)X(Ct[jt],$t);L.projectionMatrix.copy(M.projectionMatrix),L.projectionMatrixInverse.copy(M.projectionMatrixInverse),w===null&&$.isPerspectiveCamera&&(w={camera:$,fov:$.fov,zoom:$.zoom}),et($,L,$t)};function et($,Rt,Bt){Bt===null?$.matrix.copy(Rt.matrixWorld):($.matrix.copy(Bt.matrixWorld),$.matrix.invert(),$.matrix.multiply(Rt.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(Rt.projectionMatrix),$.projectionMatrixInverse.copy(Rt.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=pl*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(f===null&&g===null))return o},this.setFoveation=function($){o=$,f!==null&&(f.fixedFoveation=$),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=$)},this.hasDepthSensing=function(){return d.texture!==null},this.getDepthSensingMesh=function(){return d.getMesh(L)},this.getCameraTexture=function($){return p[$]};let gt=null;function Nt($,Rt){if(h=Rt.getViewerPose(c||a),x=Rt,h!==null){let Bt=h.views;g!==null&&(t.setRenderTargetFramebuffer(b,g.framebuffer),t.setRenderTarget(b));let $t=!1;Bt.length!==L.cameras.length&&(L.cameras.length=0,$t=!0);for(let te=0;te<Bt.length;te++){let Me=Bt[te],Le=null;if(g!==null)Le=g.getViewport(Me);else{let Mt=u.getViewSubImage(f,Me);Le=Mt.viewport,te===0&&(t.setRenderTargetTextures(b,Mt.colorTexture,Mt.depthStencilTexture),t.setRenderTarget(b))}let it=D[te];it===void 0&&(it=new Vn,it.layers.enable(te),it.viewport=new Qe,D[te]=it),it.matrix.fromArray(Me.transform.matrix),it.matrix.decompose(it.position,it.quaternion,it.scale),it.projectionMatrix.fromArray(Me.projectionMatrix),it.projectionMatrixInverse.copy(it.projectionMatrix).invert(),it.viewport.set(Le.x,Le.y,Le.width,Le.height),te===0&&(L.matrix.copy(it.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),$t===!0&&L.cameras.push(it)}let Ct=s.enabledFeatures;if(Ct&&Ct.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&m){u=n.getBinding();let te=u.getDepthInformation(Bt[0]);te&&te.isValid&&te.texture&&d.init(te,s.renderState)}if(Ct&&Ct.includes("camera-access")&&m){t.state.unbindTexture(),u=n.getBinding();for(let te=0;te<Bt.length;te++){let Me=Bt[te].camera;if(Me){let Le=p[Me];Le||(Le=new Da,p[Me]=Le);let it=u.getCameraImage(Me);Le.sourceTexture=it}}}}for(let Bt=0;Bt<P.length;Bt++){let $t=E[Bt],Ct=P[Bt];$t!==null&&Ct!==void 0&&Ct.update($t,Rt,c||a)}gt&&gt($,Rt),Rt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Rt}),x=null}let ie=new Pp;ie.setAnimationLoop(Nt),this.setAnimationLoop=function($){gt=$},this.dispose=function(){}}},dv=new ze,kp=new ce;kp.set(-1,0,0,0,1,0,0,0,1);function pv(i,t){function e(d,p){d.matrixAutoUpdate===!0&&d.updateMatrix(),p.value.copy(d.matrix)}function n(d,p){p.color.getRGB(d.fogColor.value,yu(i)),p.isFog?(d.fogNear.value=p.near,d.fogFar.value=p.far):p.isFogExp2&&(d.fogDensity.value=p.density)}function s(d,p,y,S,b){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(d,p):p.isMeshLambertMaterial?(r(d,p),p.envMap&&(d.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(d,p),u(d,p)):p.isMeshPhongMaterial?(r(d,p),h(d,p),p.envMap&&(d.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(d,p),f(d,p),p.isMeshPhysicalMaterial&&g(d,p,b)):p.isMeshMatcapMaterial?(r(d,p),x(d,p)):p.isMeshDepthMaterial?r(d,p):p.isMeshDistanceMaterial?(r(d,p),m(d,p)):p.isMeshNormalMaterial?r(d,p):p.isLineBasicMaterial?(a(d,p),p.isLineDashedMaterial&&l(d,p)):p.isPointsMaterial?o(d,p,y,S):p.isSpriteMaterial?c(d,p):p.isShadowMaterial?(d.color.value.copy(p.color),d.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(d,p){d.opacity.value=p.opacity,p.color&&d.diffuse.value.copy(p.color),p.emissive&&d.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(d.map.value=p.map,e(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.bumpMap&&(d.bumpMap.value=p.bumpMap,e(p.bumpMap,d.bumpMapTransform),d.bumpScale.value=p.bumpScale,p.side===bn&&(d.bumpScale.value*=-1)),p.normalMap&&(d.normalMap.value=p.normalMap,e(p.normalMap,d.normalMapTransform),d.normalScale.value.copy(p.normalScale),p.side===bn&&d.normalScale.value.negate()),p.displacementMap&&(d.displacementMap.value=p.displacementMap,e(p.displacementMap,d.displacementMapTransform),d.displacementScale.value=p.displacementScale,d.displacementBias.value=p.displacementBias),p.emissiveMap&&(d.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,d.emissiveMapTransform)),p.specularMap&&(d.specularMap.value=p.specularMap,e(p.specularMap,d.specularMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest);let y=t.get(p),S=y.envMap,b=y.envMapRotation;S&&(d.envMap.value=S,d.envMapRotation.value.setFromMatrix4(dv.makeRotationFromEuler(b)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&d.envMapRotation.value.premultiply(kp),d.reflectivity.value=p.reflectivity,d.ior.value=p.ior,d.refractionRatio.value=p.refractionRatio),p.lightMap&&(d.lightMap.value=p.lightMap,d.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,d.lightMapTransform)),p.aoMap&&(d.aoMap.value=p.aoMap,d.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,d.aoMapTransform))}function a(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,p.map&&(d.map.value=p.map,e(p.map,d.mapTransform))}function l(d,p){d.dashSize.value=p.dashSize,d.totalSize.value=p.dashSize+p.gapSize,d.scale.value=p.scale}function o(d,p,y,S){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.size.value=p.size*y,d.scale.value=S*.5,p.map&&(d.map.value=p.map,e(p.map,d.uvTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function c(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.rotation.value=p.rotation,p.map&&(d.map.value=p.map,e(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function h(d,p){d.specular.value.copy(p.specular),d.shininess.value=Math.max(p.shininess,1e-4)}function u(d,p){p.gradientMap&&(d.gradientMap.value=p.gradientMap)}function f(d,p){d.metalness.value=p.metalness,p.metalnessMap&&(d.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,d.metalnessMapTransform)),d.roughness.value=p.roughness,p.roughnessMap&&(d.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,d.roughnessMapTransform)),p.envMap&&(d.envMapIntensity.value=p.envMapIntensity)}function g(d,p,y){d.ior.value=p.ior,p.diffuseRoughness>0&&(d.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(d.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,d.diffuseRoughnessMapTransform))),p.sheen>0&&(d.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),d.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(d.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,d.sheenColorMapTransform)),p.sheenRoughnessMap&&(d.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,d.sheenRoughnessMapTransform))),p.clearcoat>0&&(d.clearcoat.value=p.clearcoat,d.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(d.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,d.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(d.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===bn&&d.clearcoatNormalScale.value.negate())),p.dispersion>0&&(d.dispersion.value=p.dispersion),p.retroreflectivity>0&&(d.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(d.iridescence.value=p.iridescence,d.iridescenceIOR.value=p.iridescenceIOR,d.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,d.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(d.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,d.iridescenceMapTransform)),p.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),p.transmission>0&&(d.transmission.value=p.transmission,d.transmissionSamplerMap.value=y.texture,d.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(d.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,d.transmissionMapTransform)),d.thickness.value=p.thickness,p.thicknessMap&&(d.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=p.attenuationDistance,d.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(d.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(d.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=p.specularIntensity,d.specularColor.value.copy(p.specularColor),p.specularColorMap&&(d.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,d.specularColorMapTransform)),p.specularIntensityMap&&(d.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,d.specularIntensityMapTransform))}function x(d,p){p.matcap&&(d.matcap.value=p.matcap)}function m(d,p){let y=t.get(p).light;d.referencePosition.value.setFromMatrixPosition(y.matrixWorld),d.nearDistance.value=y.shadow.camera.near,d.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function mv(i,t,e,n){let s={},r={};function a(y,S){let b=S.program;n.uniformBlockBinding(y,b,s[y.id])}function l(y,S){let b=s[y.id];b===void 0&&(x(y),b=o(y),s[y.id]=b,y.addEventListener("dispose",d));let P=S.program;n.updateUBOMapping(y,P);let E=t.render.frame;r[y.id]!==E&&(c(y),r[y.id]=E)}function o(y){let S=i.createBuffer(),b=y.__size,P=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,b,P),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function c(y){let S=s[y.id],b=y.uniforms,P=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let E=0,v=b.length;E<v;E++){let R=b[E];if(Array.isArray(R))for(let w=0,M=R.length;w<M;w++)h(R[w],E,w,P);else h(R,E,0,P)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,S,b,P){if(f(y,S,b,P)===!0){let E=y.__offset,v=y.value;if(Array.isArray(v)){let R=0;for(let w=0;w<v.length;w++){let M=v[w],C=m(M,!0);u(M,y.__data,R),R+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(v,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,E,y.__data)}}function u(y,S,b){typeof y=="number"||typeof y=="boolean"?S[b]=y:y.isMatrix3?(S[b]=y.elements[0],S[b+1]=y.elements[1],S[b+2]=y.elements[2],S[b+3]=0,S[b+4]=y.elements[3],S[b+5]=y.elements[4],S[b+6]=y.elements[5],S[b+7]=0,S[b+8]=y.elements[6],S[b+9]=y.elements[7],S[b+10]=y.elements[8],S[b+11]=0):ArrayBuffer.isView(y)?S.set(y.subarray(0,S.length-b),b):y.toArray(S,b)}function f(y,S,b,P){let E=y.value,v=S+"_"+b;if(Array.isArray(E)){P[v]===void 0&&(P[v]=[]);let R=P[v],w=!1;for(let M=0;M<E.length;M++)g(E[M],R,M)===!0&&(w=!0);return w}return g(E,P,v)}function g(y,S,b){if(S[b]===void 0)return typeof y=="number"||typeof y=="boolean"?S[b]=y:ArrayBuffer.isView(y)?S[b]=y.slice():S[b]=y.clone(),!0;{let P=S[b];if(typeof y=="number"||typeof y=="boolean"){if(P!==y)return S[b]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(P.equals(y)===!1)return P.copy(y),!0}}return!1}function x(y){let S=y.uniforms,b=0,P=16;for(let v=0,R=S.length;v<R;v++){let w=Array.isArray(S[v])?S[v]:[S[v]];for(let M=0,C=w.length;M<C;M++){let D=w[M],L=Array.isArray(D.value)?D.value:[D.value],U=Array.isArray(S[v])||Array.isArray(D.value),k=b;for(let V=0,J=L.length;V<J;V++){let X=L[V],et=m(X,U),gt=b%P,Nt=gt%et.boundary,ie=gt+Nt;b+=Nt,ie!==0&&P-ie<et.storage&&(b+=P-ie),V===0&&(k=b),b+=et.storage}let q=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new q((b-k)/Float32Array.BYTES_PER_ELEMENT),D.__offset=k}}let E=b%P;return E>0&&(b+=P-E),y.__size=b,y.__cache={},this}function m(y,S){let b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=16,b.storage=48):y.isMatrix4?(b.boundary=16,b.storage=64):y.isTexture?se("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(b.boundary=16,b.storage=y.byteLength):se("WebGLRenderer: Unsupported uniform value type.",y),S===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function d(y){let S=y.target;S.removeEventListener("dispose",d),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function p(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:l,dispose:p}}var gv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Zi=null;function xv(){return Zi===null&&(Zi=new Ca(gv,16,16,Os,Ei),Zi.name="DFG_LUT",Zi.minFilter=Gn,Zi.magFilter=Gn,Zi.wrapS=ki,Zi.wrapT=ki,Zi.generateMipmaps=!1,Zi.needsUpdate=!0),Zi}var Lc=class{constructor(t={}){let{canvas:e=Kd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:l=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:g=Jn}=t;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=n.getContextAttributes().alpha}else x=a;let m=g,d=new Set([Zl,Ql,Yl]),p=new Set([Jn,Ai,Qr,lr,Wl,Xl]),y=new Uint32Array(4),S=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},P=null,E=null,v=[],R=[],w=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,C=!1,D=null,L=null,U=null,k=null;this._outputColorSpace=kn;let q=0,V=0,J=null,X=-1,et=null,gt=new Qe,Nt=new Qe,ie=null,$=new Ft(0),Rt=0,Bt=e.width,$t=e.height,Ct=1,jt=null,Ze=null,te=new Qe(0,0,Bt,$t),Me=new Qe(0,0,Bt,$t),Le=!1,it=new Is,Mt=new _l,mt=!1,zt=!1,At=new ze,fe=new B,Qt=new Qe,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ee=!1;function Fe(){return J===null?Ct:1}let O=n;function un(A,F){return e.getContext(A,F)}let we,Ge,yt,sn,ee,he,I,T,G,at,nt,vt,bt,j,tt,St,kt,N,K,ot,pt,Et,Pt;try{let A={alpha:!0,depth:s,stencil:r,antialias:l,premultipliedAlpha:o,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",xe,!1),e.addEventListener("webglcontextrestored",qt,!1),e.addEventListener("webglcontextcreationerror",It,!1),O===null){let F="webgl2";if(O=un(F,A),O===null)throw un(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ae()}catch(A){throw e.removeEventListener("webglcontextlost",xe,!1),e.removeEventListener("webglcontextrestored",qt,!1),e.removeEventListener("webglcontextcreationerror",It,!1),ne("WebGLRenderer: "+A.message),A}function ae(){we=new R_(O),we.init(),pt=new hv(O,we),Ge=new x_(O,we,t,pt),yt=new lv(O,we),Ge.reversedDepthBuffer&&f&&yt.buffers.depth.setReversed(!0),L=O.createFramebuffer(),U=O.createFramebuffer(),k=O.createFramebuffer(),sn=new I_(O),ee=new Qy,he=new cv(O,we,yt,ee,Ge,pt,sn),I=new E_(M),T=new Pg(O),Et=new m_(O,T),G=new C_(O,T,sn,Et),at=new D_(O,G,T,Et,sn),N=new L_(O,Ge,he),tt=new __(ee),nt=new Yy(M,I,we,Ge,Et,tt),vt=new pv(M,ee),bt=new Jy,j=new nv(we),kt=new p_(M,I,yt,at,x,o),St=new ov(M,at,Ge),Pt=new mv(O,sn,Ge,yt),K=new g_(O,we,sn),ot=new P_(O,we,sn),sn.programs=nt.programs,M.capabilities=Ge,M.extensions=we,M.properties=ee,M.renderLists=bt,M.shadowMap=St,M.state=yt,M.info=sn}m!==Jn&&(w=new U_(m,e.width,e.height,l,s,r));let lt=new zu(M,O);this.xr=lt,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let A=we.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=we.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return Ct},this.setPixelRatio=function(A){A===void 0||A===Ct||(Ct=A,this.setSize(Bt,$t,!1))},this.getSize=function(A){return A.set(Bt,$t)},this.setSize=function(A,F,Y=!0){if(lt.isPresenting){se("WebGLRenderer: Can't change size while VR device is presenting.");return}Bt=A,$t=F,e.width=Math.floor(A*Ct),e.height=Math.floor(F*Ct),Y===!0&&(e.style.width=A+"px",e.style.height=F+"px"),w!==null&&w.setSize(e.width,e.height),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(Bt*Ct,$t*Ct).floor()},this.setDrawingBufferSize=function(A,F,Y){Bt=A,$t=F,Ct=Y,e.width=Math.floor(A*Y),e.height=Math.floor(F*Y),w!==null&&w.setSize(e.width,e.height),this.setViewport(0,0,A,F)},this.setEffects=function(A){if(m===Jn){ne("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let F=0;F<A.length;F++)if(A[F].isOutputPass===!0){se("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}w.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(gt)},this.getViewport=function(A){return A.copy(te)},this.setViewport=function(A,F,Y,H){A.isVector4?te.set(A.x,A.y,A.z,A.w):te.set(A,F,Y,H),yt.viewport(gt.copy(te).multiplyScalar(Fe()).round())},this.getScissor=function(A){return A.copy(Me)},this.setScissor=function(A,F,Y,H){A.isVector4?Me.set(A.x,A.y,A.z,A.w):Me.set(A,F,Y,H),yt.scissor(Nt.copy(Me).multiplyScalar(Fe()).round())},this.getScissorTest=function(){return Le},this.setScissorTest=function(A){yt.setScissorTest(Le=A)},this.setOpaqueSort=function(A){jt=A},this.setTransparentSort=function(A){Ze=A},this.getClearColor=function(A){return A.copy(kt.getClearColor())},this.setClearColor=function(){kt.setClearColor(...arguments)},this.getClearAlpha=function(){return kt.getClearAlpha()},this.setClearAlpha=function(){kt.setClearAlpha(...arguments)},this.clear=function(A=!0,F=!0,Y=!0){let H=0;if(A){let W=!1;if(J!==null){let wt=J.texture.format;W=d.has(wt)}if(W){let wt=J.texture.type,Gt=p.has(wt),Tt=kt.getClearColor(),Ut=kt.getClearAlpha(),Kt=Tt.r,le=Tt.g,Re=Tt.b;Gt?(y[0]=Kt,y[1]=le,y[2]=Re,y[3]=Ut,O.clearBufferuiv(O.COLOR,0,y)):(S[0]=Kt,S[1]=le,S[2]=Re,S[3]=Ut,O.clearBufferiv(O.COLOR,0,S))}else H|=O.COLOR_BUFFER_BIT}F&&(H|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(H|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&O.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){e.removeEventListener("webglcontextlost",xe,!1),e.removeEventListener("webglcontextrestored",qt,!1),e.removeEventListener("webglcontextcreationerror",It,!1),w!==null&&w.dispose(),kt.dispose(),bt.dispose(),j.dispose(),he.dispose(),ee.dispose(),I.dispose(),at.dispose(),G.dispose(),Et.dispose(),Pt.dispose(),nt.dispose(),lt.dispose(),lt.removeEventListener("sessionstart",Tf),lt.removeEventListener("sessionend",Af),Ys.stop()};function xe(A){A.preventDefault(),gu("WebGLRenderer: Context Lost."),C=!0}function qt(){gu("WebGLRenderer: Context Restored."),C=!1;let A=sn.autoReset,F=St.enabled,Y=St.autoUpdate,H=St.needsUpdate,W=St.type;ae(),sn.autoReset=A,St.enabled=F,St.autoUpdate=Y,St.needsUpdate=H,St.type=W}function It(A){ne("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function ye(A){let F=A.target;F.removeEventListener("dispose",ye),fn(F)}function fn(A){xi(A),ee.remove(A)}function xi(A){let F=ee.get(A).programs;F!==void 0&&(F.forEach(function(Y){nt.releaseProgram(Y)}),(A.isShaderMaterial||A.isNodeMaterial)&&nt.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,Y,H,W,wt){F===null&&(F=be);let Gt=W.isMesh&&W.matrixWorld.determinantAffine()<0,Tt=p0(A,F,Y,H,W);yt.setMaterial(H,Gt);let Ut=Y.index,Kt=1;if(H.wireframe===!0){if(Ut=G.getWireframeAttribute(Y),Ut===void 0)return;Kt=2}let le=Y.drawRange,Re=Y.attributes.position,Xt=le.start*Kt,Te=(le.start+le.count)*Kt;wt!==null&&(Xt=Math.max(Xt,wt.start*Kt),Te=Math.min(Te,(wt.start+wt.count)*Kt)),Ut!==null?(Xt=Math.max(Xt,0),Te=Math.min(Te,Ut.count)):Re!=null&&(Xt=Math.max(Xt,0),Te=Math.min(Te,Re.count));let rn=Te-Xt;if(rn<0||rn===1/0)return;Et.setup(W,H,Tt,Y,Ut);let Ye,He=K;if(Ut!==null&&(Ye=T.get(Ut),He=ot,He.setIndex(Ye)),W.isMesh)H.wireframe===!0?(yt.setLineWidth(H.wireframeLinewidth*Fe()),He.setMode(O.LINES)):He.setMode(O.TRIANGLES);else if(W.isLine){let Pn=H.linewidth;Pn===void 0&&(Pn=1),yt.setLineWidth(Pn*Fe()),W.isLineSegments?He.setMode(O.LINES):W.isLineLoop?He.setMode(O.LINE_LOOP):He.setMode(O.LINE_STRIP)}else W.isPoints?He.setMode(O.POINTS):W.isSprite&&He.setMode(O.TRIANGLES);if(W.isBatchedMesh)if(we.get("WEBGL_multi_draw"))He.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let Pn=W._multiDrawStarts,Ht=W._multiDrawCounts,Bn=W._multiDrawCount,Oe=Ut?T.get(Ut).bytesPerElement:1,Qs=ee.get(H).currentProgram.getUniforms();for(let In=0;In<Bn;In++)Qs.setValue(O,"_gl_DrawID",In),He.render(Pn[In]/Oe,Ht[In])}else if(W.isInstancedMesh)He.renderInstances(Xt,rn,W.count);else if(Y.isInstancedBufferGeometry){let Pn=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,Ht=Math.min(Y.instanceCount,Pn);He.renderInstances(Xt,rn,Ht)}else He.render(Xt,rn)};function wf(A,F,Y,H){D!==null&&A.isNodeMaterial&&D.setObject(H,A),mt===!0&&tt.setState(A,Y,!1),A.transparent===!0&&A.side===qi&&A.forceSinglePass===!1?(A.side=bn,A.needsUpdate=!0,ca(A,F,H),A.side=Us,A.needsUpdate=!0,ca(A,F,H),A.side=qi):ca(A,F,H)}this.compile=function(A,F,Y=null){Y===null&&(Y=A),D!==null&&D.renderStart(A,F,Y),E=j.get(Y),E.init(F),R.push(E),Y.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(E.pushLight(W),W.castShadow&&E.pushShadow(W))}),A!==Y&&A.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(E.pushLight(W),W.castShadow&&E.pushShadow(W))}),E.setupLights(),D!==null&&D.updateLights(E.state.lightsArray),zt=this.localClippingEnabled,mt=tt.init(this.clippingPlanes,zt),mt===!0&&tt.setGlobalState(this.clippingPlanes,F),D!==null&&St.render(E.state.shadowsArray,Y,F);let H=new Set;return A.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let wt=W.material;if(wt)if(Array.isArray(wt))for(let Gt=0;Gt<wt.length;Gt++){let Tt=wt[Gt];wf(Tt,Y,F,W),H.add(Tt)}else wf(wt,Y,F,W),H.add(wt)}),E=R.pop(),D!==null&&D.renderEnd(),H},this.compileAsync=function(A,F,Y=null){let H=this.compile(A,F,Y);return new Promise(W=>{function wt(){if(H.forEach(function(Gt){let Ut=ee.get(Gt).currentProgram;(Ut===void 0||Ut.isReady())&&H.delete(Gt)}),H.size===0){W(A);return}setTimeout(wt,10)}we.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let rh=null;function f0(A){rh&&rh(A)}function Tf(){Ys.stop()}function Af(){Ys.start()}let Ys=new Pp;Ys.setAnimationLoop(f0),typeof self<"u"&&Ys.setContext(self),this.setAnimationLoop=function(A){rh=A,lt.setAnimationLoop(A),A===null?Ys.stop():Ys.start()},lt.addEventListener("sessionstart",Tf),lt.addEventListener("sessionend",Af),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){ne("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;D!==null&&D.renderStart(A,F);let Y=lt.enabled===!0&&lt.isPresenting===!0,H=w!==null&&(J===null||Y)&&w.begin(M,J);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(F),F=lt.getCamera()),A.isScene===!0&&A.onBeforeRender(M,A,F,J),E=j.get(A,R.length),E.init(F),E.state.textureUnits=he.getTextureUnits(),R.push(E),At.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?Mt.setFromArrayCamera(F):it.setFromProjectionMatrix(At,di,F.reversedDepth),zt=this.localClippingEnabled,mt=tt.init(this.clippingPlanes,zt),P=bt.get(A,v.length),P.init(),v.push(P),this.info.render.frame++,lt.enabled===!0&&lt.isPresenting===!0){let Gt=M.xr.getDepthSensingMesh();Gt!==null&&ah(Gt,F,-1/0,M.sortObjects)}ah(A,F,0,M.sortObjects),P.finish(),D!==null&&D.updateLights(E.state.lightsArray),M.sortObjects===!0&&P.sort(jt,Ze),Ee=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,Ee&&kt.addToRenderList(P,A),this.info.autoReset===!0&&this.info.reset(),mt===!0&&tt.beginShadows();let W=E.state.shadowsArray;if(St.render(W,A,F),mt===!0&&tt.endShadows(),(H&&w.hasRenderPass())===!1){let Gt=P.opaque,Tt=P.transmissive;if(E.setupLights(),F.isArrayCamera){let Ut=F.cameras;if(Tt.length>0)for(let Kt=0,le=Ut.length;Kt<le;Kt++){let Re=Ut[Kt];Rf(Gt,Tt,A,Re)}Ee&&kt.render(A);for(let Kt=0,le=Ut.length;Kt<le;Kt++){let Re=Ut[Kt];Ef(P,A,Re,Re.viewport)}}else Tt.length>0&&Rf(Gt,Tt,A,F),Ee&&kt.render(A),Ef(P,A,F)}J!==null&&V===0&&(he.updateMultisampleRenderTarget(J),he.updateRenderTargetMipmap(J)),H&&w.end(M),A.isScene===!0&&A.onAfterRender(M,A,F),Et.resetDefaultState(),X=-1,et=null,R.pop(),R.length>0?(E=R[R.length-1],he.setTextureUnits(E.state.textureUnits),mt===!0&&tt.setGlobalState(M.clippingPlanes,E.state.camera)):E=null,v.pop(),v.length>0?P=v[v.length-1]:P=null,D!==null&&D.renderEnd()};function ah(A,F,Y,H){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)Y=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)E.pushLight(A),A.castShadow&&E.pushShadow(A);else if(A.isSprite){let Gt=F.isArrayCamera?Mt:it;if(!A.frustumCulled||A.intersectsFrustum(Gt)){H&&Qt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(At);let Tt=at.update(A),Ut=A.material;Ut.visible&&P.push(A,Tt,Ut,Y,Qt.z,null,F)}}else if(A.isMesh||A.isLine||A.isPoints){let Gt=F.isArrayCamera?Mt:it;if(!A.frustumCulled||A.intersectsFrustum(Gt)){let Tt=at.update(A),Ut=A.material;if(H&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Qt.copy(A.boundingSphere.center)):(Tt.boundingSphere===null&&Tt.computeBoundingSphere(),Qt.copy(Tt.boundingSphere.center)),Qt.applyMatrix4(A.matrixWorld).applyMatrix4(At)),Array.isArray(Ut)){let Kt=Tt.groups;for(let le=0,Re=Kt.length;le<Re;le++){let Xt=Kt[le],Te=Ut[Xt.materialIndex];Te&&Te.visible&&P.push(A,Tt,Te,Y,Qt.z,Xt,F)}}else Ut.visible&&P.push(A,Tt,Ut,Y,Qt.z,null,F)}}}let wt=A.children;for(let Gt=0,Tt=wt.length;Gt<Tt;Gt++)ah(wt[Gt],F,Y,H)}function Ef(A,F,Y,H){let{opaque:W,transmissive:wt,transparent:Gt}=A;E.setupLightsView(Y),mt===!0&&tt.setGlobalState(M.clippingPlanes,Y),H&&yt.viewport(gt.copy(H)),W.length>0&&Ao(W,F,Y),wt.length>0&&Ao(wt,F,Y),Gt.length>0&&Ao(Gt,F,Y),yt.buffers.depth.setTest(!0),yt.buffers.depth.setMask(!0),yt.buffers.color.setMask(!0),yt.setPolygonOffset(!1)}function Rf(A,F,Y,H){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[H.id]===void 0){let Xt=we.has("EXT_color_buffer_half_float")||we.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[H.id]=new Hn(1,1,{generateMipmaps:!0,type:Xt?Ei:Jn,minFilter:or,samples:Math.max(4,Ge.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ce.workingColorSpace})}let wt=E.state.transmissionRenderTarget[H.id],Gt=H.viewport||gt;wt.setSize(Gt.z*M.transmissionResolutionScale,Gt.w*M.transmissionResolutionScale);let Tt=M.getRenderTarget(),Ut=M.getActiveCubeFace(),Kt=M.getActiveMipmapLevel();M.setRenderTarget(wt),M.getClearColor($),Rt=M.getClearAlpha(),Rt<1&&M.setClearColor(16777215,.5),M.clear(),Ee&&kt.render(Y);let le=M.toneMapping;M.toneMapping=Yi;let Re=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),E.setupLightsView(H),mt===!0&&tt.setGlobalState(M.clippingPlanes,H),Ao(A,Y,H),he.updateMultisampleRenderTarget(wt),he.updateRenderTargetMipmap(wt),we.has("WEBGL_multisampled_render_to_texture")===!1){let Xt=!1;for(let Te=0,rn=F.length;Te<rn;Te++){let Ye=F[Te],{object:He,geometry:Pn,material:Ht,group:Bn}=Ye;if(Ht.side===qi&&He.layers.test(H.layers)){let Oe=Ht.side;Ht.side=bn,Ht.needsUpdate=!0,Cf(He,Y,H,Pn,Ht,Bn),Ht.side=Oe,Ht.needsUpdate=!0,Xt=!0}}Xt===!0&&(he.updateMultisampleRenderTarget(wt),he.updateRenderTargetMipmap(wt))}M.setRenderTarget(Tt,Ut,Kt),M.setClearColor($,Rt),Re!==void 0&&(H.viewport=Re),M.toneMapping=le}function Ao(A,F,Y){let H=F.isScene===!0?F.overrideMaterial:null;for(let W=0,wt=A.length;W<wt;W++){let Gt=A[W],{object:Tt,geometry:Ut,group:Kt}=Gt,le=Gt.material;le.allowOverride===!0&&H!==null&&(le=H),Tt.layers.test(Y.layers)&&Cf(Tt,F,Y,Ut,le,Kt)}}function Cf(A,F,Y,H,W,wt){D!==null&&W.isNodeMaterial&&D.setObject(A,W),A.onBeforeRender(M,F,Y,H,W,wt),A.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),W.onBeforeRender(M,F,Y,H,A,wt),W.transparent===!0&&W.side===qi&&W.forceSinglePass===!1?(W.side=bn,W.needsUpdate=!0,M.renderBufferDirect(Y,F,H,W,A,wt),W.side=Us,W.needsUpdate=!0,M.renderBufferDirect(Y,F,H,W,A,wt),W.side=qi):M.renderBufferDirect(Y,F,H,W,A,wt),A.onAfterRender(M,F,Y,H,W,wt)}function Pf(A){let F=0;for(let Y of A)Y.texture!==null&&F++;return F}function ca(A,F,Y){F.isScene!==!0&&(F=be);let H=ee.get(A),W=E.state.lights,wt=E.state.shadowsArray,Gt=W.state.version,Tt=nt.getParameters(A,W.state,wt,F,Y,E.state.lightProbeGridArray),Ut=nt.getProgramCacheKey(Tt),Kt=H.programs;H.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?F.environment:null,H.fog=F.fog;let le=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;H.envMap=I.get(A.envMap||H.environment,le),H.envMapRotation=H.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Kt===void 0&&(A.addEventListener("dispose",ye),Kt=new Map,H.programs=Kt,H.programVariants=new Map);let Re=Kt.get(Ut);if(Re!==void 0){if(H.currentProgram===Re&&H.lightsStateVersion===Gt)return Lf(A,Tt),Re}else Tt.uniforms=nt.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,Y,Tt),A.onBeforeCompile(Tt,M),Re=nt.acquireProgram(Tt,Ut),Kt.set(Ut,Re),H.uniforms=Tt.uniforms;let Xt=H.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Xt.clippingPlanes=tt.uniform),Lf(A,Tt),H.needsLights=g0(A),H.lightsStateVersion=Gt,H.needsLights&&(Xt.ambientLightColor.value=W.state.ambient,Xt.sunLights.value=W.state.sun,Xt.sunLightShadows.value=W.state.sunShadow,Xt.directionalLights.value=W.state.directional,Xt.directionalLightShadows.value=W.state.directionalShadow,Xt.spotLights.value=W.state.spot,Xt.spotLightShadows.value=W.state.spotShadow,Xt.rectAreaLights.value=W.state.rectArea,Xt.ltc_1.value=W.state.rectAreaLTC1,Xt.ltc_2.value=W.state.rectAreaLTC2,Xt.pointLights.value=W.state.point,Xt.pointLightShadows.value=W.state.pointShadow,Xt.hemisphereLights.value=W.state.hemi,Xt.sunShadowMatrix.value=W.state.sunShadowMatrix,Xt.sunShadowCascade.value=W.state.sunShadowCascade,Xt.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Xt.spotLightMatrix.value=W.state.spotLightMatrix,Xt.spotLightMap.value=W.state.spotLightMap,Xt.pointShadowMatrix.value=W.state.pointShadowMatrix),H.numLightProbeGrids=Pf(E.state.lightProbeGridArray),H.currentProgram=Re,H.uniformsList=null,Re}function d0(A,F,Y,H,W){let wt=ee.get(A),Gt=wt.currentProgram.id+","+H+","+W,Tt=wt.programVariants.get(Gt);return Tt===void 0?(Tt=ca(A,F,Y),wt.programVariants.set(Gt,Tt)):(wt.currentProgram=Tt,wt.uniformsList=null,wt.outputColorSpace=H,wt.toneMapping=W),Tt}function If(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=Jr.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function Lf(A,F){let Y=ee.get(A);Y.outputColorSpace=F.outputColorSpace,Y.batching=F.batching,Y.batchingColor=F.batchingColor,Y.instancing=F.instancing,Y.instancingColor=F.instancingColor,Y.instancingMorph=F.instancingMorph,Y.skinning=F.skinning,Y.morphTargets=F.morphTargets,Y.morphNormals=F.morphNormals,Y.morphColors=F.morphColors,Y.morphTargetsCount=F.morphTargetsCount,Y.numClippingPlanes=F.numClippingPlanes,Y.numIntersection=F.numClipIntersection,Y.vertexAlphas=F.vertexAlphas,Y.vertexTangents=F.vertexTangents,Y.toneMapping=F.toneMapping}function p0(A,F,Y,H,W){F.isScene!==!0&&(F=be),he.resetTextureUnits();let wt=F.fog,Gt=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?F.environment:null,Tt=J===null?M.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Ce.workingColorSpace,Ut=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Kt=I.get(H.envMap||Gt,Ut),le=H.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,Re=!!Y.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Xt=!!Y.morphAttributes.position,Te=!!Y.morphAttributes.normal,rn=!!Y.morphAttributes.color,Ye=Yi;H.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(Ye=M.toneMapping);let He=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,Pn=He!==void 0?He.length:0,Ht=ee.get(H),Bn=E.state.lights;if(mt===!0&&(zt===!0||A!==et)){let Je=A===et&&H.id===X;tt.setState(H,A,Je)}let Oe=!1,Qs=!1;H.version===Ht.__version?Ht.needsLights&&Ht.lightsStateVersion!==Bn.state.version||W.isBatchedMesh&&Ht.batching===!1||!W.isBatchedMesh&&Ht.batching===!0||W.isBatchedMesh&&Ht.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&Ht.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&Ht.instancing===!1||!W.isInstancedMesh&&Ht.instancing===!0||W.isSkinnedMesh&&Ht.skinning===!1||!W.isSkinnedMesh&&Ht.skinning===!0||W.isInstancedMesh&&Ht.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Ht.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Ht.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Ht.instancingMorph===!1&&W.morphTexture!==null||Ht.envMap!==Kt||H.fog===!0&&Ht.fog!==wt||Ht.numClippingPlanes!==void 0&&(Ht.numClippingPlanes!==tt.numPlanes||Ht.numIntersection!==tt.numIntersection)||Ht.vertexAlphas!==le||Ht.vertexTangents!==Re||Ht.morphTargets!==Xt||Ht.morphNormals!==Te||Ht.morphColors!==rn||Ht.morphTargetsCount!==Pn||Ht.numLightProbeGrids!==Pf(E.state.lightProbeGridArray)?Oe=!0:(Ht.outputColorSpace!==Tt||Ht.toneMapping!==Ye)&&(Qs=!0):(Oe=!0,Ht.__version=H.version);let In=Ht.currentProgram;(Oe===!0||Qs===!0)&&(In=Qs===!0?d0(H,F,W,Tt,Ye):ca(H,F,W),D&&H.isNodeMaterial&&D.onUpdateProgram(H,In,Ht));let Eo=!1,bs=!1,Zs=!1,Ne=In.getUniforms(),Sn=Ht.uniforms;if(yt.useProgram(In.program)&&(Eo=!0,bs=!0,Zs=!0),H.id!==X&&(X=H.id,bs=!0),Eo||et!==A){yt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Ne.setValue(O,"projectionMatrix",A.projectionMatrix),Ne.setValue(O,"viewMatrix",A.matrixWorldInverse);let xn=Ne.map.cameraPosition;xn!==void 0&&xn.setValue(O,fe.setFromMatrixPosition(A.matrixWorld)),Ge.logarithmicDepthBuffer&&Ne.setValue(O,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&Ne.setValue(O,"isOrthographic",A.isOrthographicCamera===!0),et!==A&&(et=A,bs=!0,Zs=!0)}if(Ht.needsLights&&(Bn.state.sunShadowMap.length>0&&Ne.setValue(O,"sunShadowMap",Bn.state.sunShadowMap,he),Bn.state.directionalShadowMap.length>0&&Ne.setValue(O,"directionalShadowMap",Bn.state.directionalShadowMap,he),Bn.state.spotShadowMap.length>0&&Ne.setValue(O,"spotShadowMap",Bn.state.spotShadowMap,he),Bn.state.pointShadowMap.length>0&&Ne.setValue(O,"pointShadowMap",Bn.state.pointShadowMap,he)),W.isSkinnedMesh){Ne.setOptional(O,W,"bindMatrix"),Ne.setOptional(O,W,"bindMatrixInverse");let Je=W.skeleton;Je&&(Je.boneTexture===null&&Je.computeBoneTexture(),Ne.setValue(O,"boneTexture",Je.boneTexture,he))}W.isBatchedMesh&&(Ne.setOptional(O,W,"batchingTexture"),Ne.setValue(O,"batchingTexture",W._matricesTexture,he),Ne.setOptional(O,W,"batchingIdTexture"),Ne.setValue(O,"batchingIdTexture",W._indirectTexture,he),Ne.setOptional(O,W,"batchingColorTexture"),W._colorsTexture!==null&&Ne.setValue(O,"batchingColorTexture",W._colorsTexture,he));let _i=Y.morphAttributes;if((_i.position!==void 0||_i.normal!==void 0||_i.color!==void 0)&&N.update(W,Y,In),(bs||Ht.receiveShadow!==W.receiveShadow)&&(Ht.receiveShadow=W.receiveShadow,Ne.setValue(O,"receiveShadow",W.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&F.environment!==null&&(Sn.envMapIntensity.value=F.environmentIntensity),Sn.dfgLUT!==void 0&&(Sn.dfgLUT.value=xv()),bs){if(Ne.setValue(O,"toneMappingExposure",M.toneMappingExposure),Ht.needsLights&&m0(Sn,Zs),wt&&H.fog===!0&&vt.refreshFogUniforms(Sn,wt),vt.refreshMaterialUniforms(Sn,H,Ct,$t,E.state.transmissionRenderTarget[A.id]),Ht.needsLights&&Ht.numLightProbeGrids>0){let Je=b,xn=0;for(let Oi of E.state.lightProbeGridArray)Oi.texture!==null&&(Je.textures[xn]=Oi.texture,Je.min[xn]=Oi.boundingBox.min,Je.max[xn]=Oi.boundingBox.max,Je.resolution[xn]=Oi.resolution,Je.intensity[xn]=Oi.intensity,xn++);for(let Oi in Je)Je[Oi].length=xn;Sn.probesSH.value=Je.textures,Sn.probesMin.value=Je.min,Sn.probesMax.value=Je.max,Sn.probesResolution.value=Je.resolution,Sn.probesIntensity.value=Je.intensity}Jr.upload(O,If(Ht),Sn,he)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Jr.upload(O,If(Ht),Sn,he),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&Ne.setValue(O,"center",W.center),Ne.setValue(O,"modelViewMatrix",W.modelViewMatrix),Ne.setValue(O,"normalMatrix",W.normalMatrix),Ne.setValue(O,"modelMatrix",W.matrixWorld),H.uniformsGroups!==void 0){let Je=H.uniformsGroups;for(let xn=0,Oi=Je.length;xn<Oi;xn++){let Nf=Je[xn];Pt.update(Nf,In),Pt.bind(Nf,In)}}return In}function m0(A,F){A.ambientLightColor.needsUpdate=F,A.sunLights.needsUpdate=F,A.sunLightShadows.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function g0(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return q},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(A,F,Y){let H=ee.get(A);H.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),ee.get(A.texture).__webglTexture=F,ee.get(A.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:Y,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,F){let Y=ee.get(A);Y.__webglFramebuffer=F,Y.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(A,F=0,Y=0){J=A,q=F,V=Y;let H=null,W=!1,wt=!1;if(A){let Tt=ee.get(A);if(Tt.__useDefaultFramebuffer!==void 0){yt.bindFramebuffer(O.FRAMEBUFFER,Tt.__webglFramebuffer),gt.copy(A.viewport),Nt.copy(A.scissor),ie=A.scissorTest,yt.viewport(gt),yt.scissor(Nt),yt.setScissorTest(ie),X=-1;return}else if(Tt.__webglFramebuffer===void 0)he.setupRenderTarget(A);else if(Tt.__hasExternalTextures)he.rebindTextures(A,ee.get(A.texture).__webglTexture,ee.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let le=A.depthTexture;if(Tt.__boundDepthTexture!==le){if(le!==null&&ee.has(le)&&(A.width!==le.image.width||A.height!==le.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");he.setupDepthRenderbuffer(A)}}let Ut=A.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(wt=!0);let Kt=ee.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Kt[F])?H=Kt[F][Y]:H=Kt[F],W=!0):A.samples>0&&he.useMultisampledRTT(A)===!1?H=ee.get(A).__webglMultisampledFramebuffer:Array.isArray(Kt)?H=Kt[Y]:H=Kt,gt.copy(A.viewport),Nt.copy(A.scissor),ie=A.scissorTest}else gt.copy(te).multiplyScalar(Ct).round(),Nt.copy(Me).multiplyScalar(Ct).round(),ie=Le;if(Y!==0&&(H=L),yt.bindFramebuffer(O.FRAMEBUFFER,H)&&yt.drawBuffers(A,H),yt.viewport(gt),yt.scissor(Nt),yt.setScissorTest(ie),W){let Tt=ee.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+F,Tt.__webglTexture,Y)}else if(wt){let Tt=F;for(let Ut=0;Ut<A.textures.length;Ut++){let Kt=ee.get(A.textures[Ut]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Ut,Kt.__webglTexture,Y,Tt)}}else if(A!==null&&Y!==0){let Tt=ee.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Tt.__webglTexture,Y)}X=-1};function Df(A){let F=ee.get(A);return(F.__readFormat!==A.format||F.__readType!==A.type)&&(F.__readFormat=A.format,F.__readType=A.type,F.__formatReadable=Ge.textureFormatReadable(A.format),F.__typeReadable=Ge.textureTypeReadable(A.type)),F}this.readRenderTargetPixels=function(A,F,Y,H,W,wt,Gt,Tt=0){if(!(A&&A.isWebGLRenderTarget)){ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=ee.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Gt!==void 0&&(Ut=Ut[Gt]),Array.isArray(Ut)&&(Ut=Ut[0]),Ut){let Kt=yt.getBoundFramebuffer(O.READ_FRAMEBUFFER);yt.bindFramebuffer(O.READ_FRAMEBUFFER,Ut);try{let le=A.textures[Tt],Re=le.format,Xt=le.type;A.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Tt);let Te=Df(le);if(Te.__formatReadable===!1){ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Te.__typeReadable===!1){ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-H&&Y>=0&&Y<=A.height-W&&O.readPixels(F,Y,H,W,pt.convert(Re),pt.convert(Xt),wt)}finally{yt.bindFramebuffer(O.READ_FRAMEBUFFER,Kt)}}},this.readRenderTargetPixelsAsync=async function(A,F,Y,H,W,wt,Gt,Tt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ut=ee.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&Gt!==void 0&&(Ut=Ut[Gt]),Array.isArray(Ut)&&(Ut=Ut[0]),Ut)if(F>=0&&F<=A.width-H&&Y>=0&&Y<=A.height-W){let Kt=yt.getBoundFramebuffer(O.READ_FRAMEBUFFER);yt.bindFramebuffer(O.READ_FRAMEBUFFER,Ut);let le=A.textures[Tt],Re=le.format,Xt=le.type;A.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Tt);let Te=Df(le);if(Te.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Te.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let rn=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,rn),O.bufferData(O.PIXEL_PACK_BUFFER,wt.byteLength,O.STREAM_READ),O.readPixels(F,Y,H,W,pt.convert(Re),pt.convert(Xt),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),yt.bindFramebuffer(O.READ_FRAMEBUFFER,Kt);let Ye=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await jd(O,Ye,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,rn),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,wt),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(rn),O.deleteSync(Ye),wt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,F=null,Y=0){let H=Math.pow(2,-Y),W=Math.floor(A.image.width*H),wt=Math.floor(A.image.height*H),Gt=F!==null?F.x:0,Tt=F!==null?F.y:0;he.setTexture2D(A,0),yt.activeTexture(O.TEXTURE0),O.copyTexSubImage2D(O.TEXTURE_2D,Y,0,0,Gt,Tt,W,wt),yt.unbindTexture()},this.copyTextureToTexture=function(A,F,Y=null,H=null,W=0,wt=0){let Gt,Tt,Ut,Kt,le,Re,Xt,Te,rn,Ye=A.isCompressedTexture?A.mipmaps[wt]:A.image;if(Y!==null)Gt=Y.max.x-Y.min.x,Tt=Y.max.y-Y.min.y,Ut=Y.isBox3?Y.max.z-Y.min.z:1,Kt=Y.min.x,le=Y.min.y,Re=Y.isBox3?Y.min.z:0;else{let Ne=Math.pow(2,-W);Gt=Math.floor(A.width*Ne),Tt=Math.floor(A.height*Ne),A.isDataArrayTexture?Ut=Ye.depth:A.isData3DTexture?Ut=Math.floor(Ye.depth*Ne):Ut=1,Kt=0,le=0,Re=0}H!==null?(Xt=H.x,Te=H.y,rn=H.z):(Xt=0,Te=0,rn=0);let He=pt.convert(F.format),Pn=pt.convert(F.type),Ht;F.isData3DTexture?(he.setTexture3D(F,0),Ht=O.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(he.setTexture2DArray(F,0),Ht=O.TEXTURE_2D_ARRAY):(he.setTexture2D(F,0),Ht=O.TEXTURE_2D),yt.activeTexture(O.TEXTURE0),yt.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,F.flipY),yt.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),yt.pixelStorei(O.UNPACK_ALIGNMENT,F.unpackAlignment);let Bn=yt.getParameter(O.UNPACK_ROW_LENGTH),Oe=yt.getParameter(O.UNPACK_IMAGE_HEIGHT),Qs=yt.getParameter(O.UNPACK_SKIP_PIXELS),In=yt.getParameter(O.UNPACK_SKIP_ROWS),Eo=yt.getParameter(O.UNPACK_SKIP_IMAGES);yt.pixelStorei(O.UNPACK_ROW_LENGTH,Ye.width),yt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Ye.height),yt.pixelStorei(O.UNPACK_SKIP_PIXELS,Kt),yt.pixelStorei(O.UNPACK_SKIP_ROWS,le),yt.pixelStorei(O.UNPACK_SKIP_IMAGES,Re);let bs=A.isDataArrayTexture||A.isData3DTexture,Zs=F.isDataArrayTexture||F.isData3DTexture;if(A.isDepthTexture){let Ne=ee.get(A),Sn=ee.get(F),_i=ee.get(Ne.__renderTarget),Je=ee.get(Sn.__renderTarget);yt.bindFramebuffer(O.READ_FRAMEBUFFER,_i.__webglFramebuffer),yt.bindFramebuffer(O.DRAW_FRAMEBUFFER,Je.__webglFramebuffer);for(let xn=0;xn<Ut;xn++)bs&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ee.get(A).__webglTexture,W,Re+xn),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ee.get(F).__webglTexture,wt,rn+xn)),O.blitFramebuffer(Kt,le,Kt+Gt,le+Tt,Xt,Te,Xt+Gt,Te+Tt,O.DEPTH_BUFFER_BIT,O.NEAREST);yt.bindFramebuffer(O.READ_FRAMEBUFFER,null),yt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(W!==0||A.isRenderTargetTexture||ee.has(A)){let Ne=ee.get(A),Sn=ee.get(F);yt.bindFramebuffer(O.READ_FRAMEBUFFER,U),yt.bindFramebuffer(O.DRAW_FRAMEBUFFER,k);for(let _i=0;_i<Ut;_i++)bs?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ne.__webglTexture,W,Re+_i):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Ne.__webglTexture,W),Zs?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Sn.__webglTexture,wt,rn+_i):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Sn.__webglTexture,wt),W!==0?O.blitFramebuffer(Kt,le,Kt+Gt,le+Tt,Xt,Te,Xt+Gt,Te+Tt,O.COLOR_BUFFER_BIT,O.NEAREST):Zs?O.copyTexSubImage3D(Ht,wt,Xt,Te,rn+_i,Kt,le,Gt,Tt):O.copyTexSubImage2D(Ht,wt,Xt,Te,Kt,le,Gt,Tt);yt.bindFramebuffer(O.READ_FRAMEBUFFER,null),yt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Zs?A.isDataTexture||A.isData3DTexture?O.texSubImage3D(Ht,wt,Xt,Te,rn,Gt,Tt,Ut,He,Pn,Ye.data):F.isCompressedArrayTexture?O.compressedTexSubImage3D(Ht,wt,Xt,Te,rn,Ye.width,Ye.height,Ut,He,Ye.data):O.texSubImage3D(Ht,wt,Xt,Te,rn,Gt,Tt,Ut,He,Pn,Ye):A.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,wt,Xt,Te,Gt,Tt,He,Pn,Ye.data):A.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,wt,Xt,Te,Ye.width,Ye.height,He,Ye.data):O.texSubImage2D(O.TEXTURE_2D,wt,Xt,Te,Gt,Tt,He,Pn,Ye);yt.pixelStorei(O.UNPACK_ROW_LENGTH,Bn),yt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Oe),yt.pixelStorei(O.UNPACK_SKIP_PIXELS,Qs),yt.pixelStorei(O.UNPACK_SKIP_ROWS,In),yt.pixelStorei(O.UNPACK_SKIP_IMAGES,Eo),wt===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&O.generateMipmap(Ht),yt.unbindTexture()},this.initRenderTarget=function(A){ee.get(A).__webglFramebuffer===void 0&&he.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?he.setTextureCube(A,0):A.isData3DTexture?he.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?he.setTexture2DArray(A,0):he.setTexture2D(A,0),yt.unbindTexture()},this.resetState=function(){q=0,V=0,J=null,yt.reset(),Et.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return di}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=Ce._getUnpackColorSpace()}};var rt=Math.PI*2,ct=(i,t=0,e=1)=>i<t?t:i>e?e:i,ut=(i,t,e)=>i+(t-i)*e,Ue=(i,t,e)=>(e=ct((e-i)/(t-i)),e*e*(3-2*e)),re=(i,t,e,n)=>i+(t-i)*(1-Math.exp(-e*n)),z=(i=1,t)=>t===void 0?Math.random()*i:i+Math.random()*(t-i),En=i=>i[Math.random()*i.length|0];function wn(i){return()=>(i=i*16807%2147483647)/2147483647}var Vp=new Map;function Uc(i){if(i&&i.length===3&&typeof i!="string")return i;let t=Vp.get(i);if(!t){let e=new Ft(i);t=[e.r,e.g,e.b],Vp.set(i,t)}return t}var Zt=(i,t,e)=>(i=Uc(i),t=Uc(t),[ut(i[0],t[0],e),ut(i[1],t[1],e),ut(i[2],t[2],e)]),Bu=new ze,Gp=new ce,Ki=new B,_v=new Qn,yv=new Ti,vv=new B;function We(i,t,e,n=!1,s=!1){let r=[],a=[],l=n?i:i+1,o=s?t:t+1;for(let c=0;c<o;c++)for(let h=0;h<l;h++){let u=e(h/i,c/t);r.push(u[0],u[1],u[2])}for(let c=0;c<t;c++)for(let h=0;h<i;h++){let u=(h+1)%l,f=(c+1)%o,g=c*l+h,x=c*l+u,m=f*l+u,d=f*l+h;a.push(g,x,d,x,m,d)}return Mv(r,a)}function Mv(i,t){let e=0,n=0,s=0,r=0,a=i.length/3;for(let c=0;c<i.length;c+=3)n+=i[c],s+=i[c+1],r+=i[c+2];n/=a,s/=a,r/=a;let l=new Float32Array(i.length);for(let c=0;c<t.length;c+=3){let h=t[c]*3,u=t[c+1]*3,f=t[c+2]*3,g=i[h]-n,x=i[h+1]-s,m=i[h+2]-r,d=i[u]-n,p=i[u+1]-s,y=i[u+2]-r,S=i[f]-n,b=i[f+1]-s,P=i[f+2]-r;e+=g*(p*P-y*b)-x*(d*P-y*S)+m*(d*b-p*S);let E=d-g,v=p-x,R=y-m,w=S-g,M=b-x,C=P-m,D=v*C-R*M,L=R*w-E*C,U=E*M-v*w;for(let k of[h,u,f])l[k]+=D,l[k+1]+=L,l[k+2]+=U}let o=e<0?-1:1;if(o<0)for(let c=0;c<t.length;c+=3){let h=t[c];t[c]=t[c+1],t[c+1]=h}for(let c=0;c<l.length;c+=3){let h=Math.hypot(l[c],l[c+1],l[c+2])||1;l[c]*=o/h,l[c+1]*=o/h,l[c+2]*=o/h}return{p:i,n:l,i:t}}function pi(i){let t=i.n.map(n=>-n),e=i.i.slice();for(let n=0;n<e.length;n+=3){let s=e[n];e[n]=e[n+1],e[n+1]=s}return{p:i.p,n:t,i:e}}var st=(i,t=i,e=i,n=24,s=14)=>{let r=[],a=[],l=[];for(let o=0;o<=s;o++)for(let c=0;c<=n;c++){let h=o/s*Math.PI,u=c/n*rt,f=Math.sin(h)*Math.cos(u),g=Math.cos(h),x=Math.sin(h)*Math.sin(u);r.push(f*i,g*t,x*e);let m=Math.hypot(f/i,g/t,x/e);a.push(f/i/m,g/t/m,x/e/m)}for(let o=0;o<s;o++)for(let c=0;c<n;c++){let h=o*(n+1)+c,u=h+1,f=h+n+1,g=f+1;l.push(h,u,f,u,g,f)}return{p:r,n:a,i:l}};function de(i,t=28,e=1,n){let s=i;if(e>1){s=[];let a=l=>i[ct(l,0,i.length-1)];for(let l=0;l<i.length-1;l++)for(let o=0;o<e;o++){let c=o/e,h=a(l-1),u=a(l),f=a(l+1),g=a(l+2);s.push([0,1].map(x=>.5*(2*u[x]+(f[x]-h[x])*c+(2*h[x]-5*u[x]+4*f[x]-g[x])*c*c+(3*u[x]-h[x]-3*f[x]+g[x])*c*c*c)))}s.push(i[i.length-1])}let r=s.length-1;return We(t,r,(a,l)=>{let[o,c]=s[Math.round(l*r)],h=a*rt;return n&&([o,c]=n(h,l,o,c)),o=Math.max(o,5e-4),[Math.sin(h)*o,c,Math.cos(h)*o]},!0)}var oi=(i,t,e=32,n=12,s=1,r)=>We(e,n,(a,l)=>{let o=a*rt*s,c=l*rt,h=t;return r&&(h=r(o,c,t)),[Math.cos(o)*(i+h*Math.cos(c)),Math.sin(o)*(i+h*Math.cos(c)),h*Math.sin(c)]},s===1,!0);function Wt(i,t=20,e=.05,n=8){let s=typeof e=="function"?e:()=>e,r=[],a=[],l=[],o=[],c=3;for(let g=0;g<=t;g++)r.push(new B(...i(g/t)));for(let g=0;g<=t;g++)a.push(r[Math.min(t,g+1)].clone().sub(r[Math.max(0,g-1)]).normalize());let h=Math.abs(a[0].y)<.9?new B(0,1,0):new B(1,0,0);for(let g=0;g<=t;g++)h=h.clone().addScaledVector(a[g],-h.dot(a[g])).normalize(),l.push(h),o.push(a[g].clone().cross(h));let u=[];for(let g=c;g>=1;g--){let x=g/c*Math.PI/2;u.push([0,-Math.sin(x)*s(0),Math.cos(x)*s(0)])}for(let g=0;g<=t;g++)u.push([g,0,s(g/t)]);for(let g=1;g<=c;g++){let x=g/c*Math.PI/2;u.push([t,Math.sin(x)*s(1),Math.cos(x)*s(1)])}let f=u.length-1;return We(n,f,(g,x)=>{let[m,d,p]=u[Math.round(x*f)],y=g*rt,S=Math.max(p,4e-4),b=Math.cos(y)*S,P=Math.sin(y)*S,E=r[m],v=a[m],R=l[m],w=o[m];return[E.x+v.x*d+R.x*b+w.x*P,E.y+v.y*d+R.y*b+w.y*P,E.z+v.z*d+R.z*b+w.z*P]},!0)}var ta=(i,t,e=12)=>Wt(n=>[0,-t*n,0],1,i,e);function Pe(i,t,e,n=.1,s=3,r=1){let a=[],l=[],o=[],c=i/2-n,h=t/2-n,u=e/2-n,f=p=>{let y=[];for(let b=0;b<=s;b++)y.push([-p,-Math.cos(b/s*Math.PI/2)]);let S=Math.max(1,Math.round(p*2/r));for(let b=1;b<S;b++)y.push([ut(-p,p,b/S),0]);for(let b=0;b<=s;b++)y.push([p,Math.sin(b/s*Math.PI/2)]);return y},g=f(c),x=f(h),m=f(u),d=(p,y,S)=>{let b=a.length/3,P=p.length;for(let E of y)for(let v of p){let[R,w]=S(v,E),M=Math.hypot(...w)||1;l.push(w[0]/M,w[1]/M,w[2]/M),a.push(R[0]+w[0]/M*n,R[1]+w[1]/M*n,R[2]+w[2]/M*n)}for(let E=0;E<y.length-1;E++)for(let v=0;v<P-1;v++){let R=b+E*P+v,w=R+1,M=R+P,C=M+1;o.push(R,w,M,w,C,M)}};for(let p of[1,-1])d(p>0?g:g.slice().reverse(),x,(y,S)=>[[y[0],S[0],p*u],[y[1],S[1],p]]),d(p>0?m.slice().reverse():m,x,(y,S)=>[[p*c,S[0],y[0]],[p,S[1],y[1]]]),d(g,p>0?m.slice().reverse():m,(y,S)=>[[y[0],p*h,S[0]],[y[1],p,S[1]]]);return{p:a,n:l,i:o}}function Wn(i,t,e=.04,n=10,s=3){let r=new Va(i,{depth:t,bevelEnabled:e>0,bevelThickness:e,bevelSize:e,bevelSegments:s,curveSegments:n}),a=Array.from(r.attributes.position.array),l=Array.from(r.attributes.normal.array);for(let c=2;c<a.length;c+=3)a[c]-=t/2;let o=[];for(let c=0;c<a.length/3;c++)o.push(c);return{p:a,n:l,i:o}}var Sv=(i=1)=>{let t=new Nn;return t.moveTo(0,-.55*i),t.bezierCurveTo(-.95*i,.02*i,-.62*i,.72*i,0,.3*i),t.bezierCurveTo(.62*i,.72*i,.95*i,.02*i,0,-.55*i),t},Oc=(i=1,t=.52,e=5)=>{let n=new Nn;for(let s=0;s<e*2;s++){let r=Math.PI/2+s*Math.PI/e,a=s%2?i*t:i;n[s?"lineTo":"moveTo"](Math.cos(r)*a,Math.sin(r)*a)}return n.closePath(),n},cn=(i,t=.12)=>Wn(Sv(i),i*t,i*.16,10,3),li=(i,t=.12,e=.55,n=5)=>Wn(Oc(i*.84,e,n),i*t,i*.16,2,3),ht=class{constructor(){this.p=[],this.n=[],this.c=[],this.m=[],this.i=[]}add(t,e,n={}){let s=n.scale===void 0?[1,1,1]:typeof n.scale=="number"?[n.scale,n.scale,n.scale]:n.scale,r=n.rot||[0,0,0],a=n.at||[0,0,0];Bu.compose(Ki.set(...a),_v.setFromEuler(yv.set(r[0],r[1],r[2],"YXZ")),vv.set(...s)),Gp.getNormalMatrix(Bu);let l=this.p.length/3,o=n.rough??.42,c=n.glow??0,h=typeof e=="function"?e:null,u=h?null:Uc(e),f=s[0]*s[1]*s[2]<0;for(let g=0;g<t.p.length;g+=3){let x=t.p[g],m=t.p[g+1],d=t.p[g+2],p=h?Uc(h(x,m,d,t.n[g],t.n[g+1],t.n[g+2])):u;Ki.set(x,m,d).applyMatrix4(Bu),this.p.push(Ki.x,Ki.y,Ki.z);let y=1;n.ao&&(y=ut(n.ao[2],1,Ue(n.ao[0],n.ao[1],Ki.y))),Ki.set(t.n[g],t.n[g+1],t.n[g+2]).applyMatrix3(Gp).normalize(),this.n.push(Ki.x,Ki.y,Ki.z),this.c.push(p[0]*y,p[1]*y*(y<1?.97:1),p[2]*y),this.m.push(o,c)}for(let g=0;g<t.i.length;g+=3)f?this.i.push(l+t.i[g],l+t.i[g+2],l+t.i[g+1]):this.i.push(l+t.i[g],l+t.i[g+1],l+t.i[g+2]);return this}build(){let t=new ni;return t.setAttribute("position",new $e(this.p,3)),t.setAttribute("normal",new $e(this.n,3)),t.setAttribute("color",new $e(this.c,3)),t.setAttribute("aM",new $e(this.m,2)),t.setIndex(this.i),t}mesh(t=De,e=!0,n=!0){let s=new an(this.build(),t);return s.castShadow=e,s.receiveShadow=n,s}},Fc={uRim:{value:.32},uLamp:{value:1}};function zc(i={}){let t=new Ha({vertexColors:!0,roughness:1,metalness:0,...i});return t.onBeforeCompile=e=>{e.uniforms.uRim=Fc.uRim,e.uniforms.uLamp=Fc.uLamp,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aM;varying vec2 vM;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vM=aM;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vM;uniform float uRim;uniform float uLamp;`).replace("#include <roughnessmap_fragment>","float roughnessFactor=vM.x;").replace("#include <emissivemap_fragment>",`float fr=1.-saturate(dot(normal,normalize(vViewPosition)));
        totalEmissiveRadiance+=diffuseColor.rgb*(fr*fr*fr*uRim+vM.y*uLamp);`)},t.customProgramCacheKey=()=>"candy",t}var hr={c:{value:new Ft("#fff")},k:{value:0}};function Hp(){let i=zc(),t=i.onBeforeCompile;return i.onBeforeCompile=e=>{t(e),e.uniforms.uLand=hr.c,e.uniforms.uLandK=hr.k,e.fragmentShader=e.fragmentShader.replace("uniform float uLamp;","uniform float uLamp;uniform vec3 uLand;uniform float uLandK;").replace("#include <color_fragment>",`#include <color_fragment>
float ll=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb,uLand*(.3+ll*1.15),uLandK);`)},i.customProgramCacheKey=()=>"land",i}var De=zc();var uo={day:{land:"#ffffff",landK:0,top:"#2f9df0",mid:"#8fd6ff",low:"#ffeef6",sun:"#fff0d2",sunI:2.7,sky:"#bfe2ff",gnd:"#ffb9d0",hemiI:.62,env:.42,fog:"#cfeaff",lamp:.5,star:0,exp:.96},noon:{land:"#ffe0f0",landK:.06,top:"#4a9bff",mid:"#b6c8ff",low:"#ffdcee",sun:"#ffecc8",sunI:2.65,sky:"#cdd8ff",gnd:"#ffbcb6",hemiI:.64,env:.42,fog:"#dcdcff",lamp:.55,star:0,exp:.96},eve:{land:"#d596e6",landK:.86,top:"#5140bc",mid:"#c06ad4",low:"#ffb997",sun:"#ffcb94",sunI:2.3,sky:"#c39cff",gnd:"#ff8bb4",hemiI:.7,env:.38,fog:"#cf8bd4",lamp:.95,star:.55,exp:.98},night:{land:"#8464e0",landK:.92,top:"#1f1670",mid:"#6236ba",low:"#ff80b8",sun:"#ffd2b4",sunI:2,sky:"#a48cff",gnd:"#ff7fc0",hemiI:.75,env:.36,fog:"#9058c8",lamp:1.3,star:1,exp:1},dawn:{land:"#ffd9c0",landK:.14,top:"#6c97ff",mid:"#ffb6d2",low:"#ffeeb8",sun:"#ffdca0",sunI:2.6,sky:"#ffd3e4",gnd:"#ffb39c",hemiI:.64,env:.42,fog:"#ffcdd8",lamp:.7,star:0,exp:.97}};function Wp(i,t){i.toneMapping=ja,i.toneMappingExposure=1,i.shadowMap.enabled=!0,i.shadowMap.type=sr,i.outputColorSpace=kn;let e={t:{value:new Ft},m:{value:new Ft},l:{value:new Ft},s:{value:0},time:{value:0},sd:{value:[-.45,.32]}},n=new an(new Wr(180,32,24),new si({side:bn,depthWrite:!1,fog:!1,uniforms:e,vertexShader:"varying vec3 d;void main(){d=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.99999;}",fragmentShader:`varying vec3 d;uniform vec3 t,m,l;uniform float s,time;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(l,m,smoothstep(-.02,.2,y));c=mix(c,t,smoothstep(.16,.62,y));
        c+=vec3(1.,.93,.75)*pow(max(0.,dot(n,normalize(vec3(-.5,.34,-.8)))),26.)*.35;
        if(s>.01){vec2 g=vec2(atan(n.x,-n.z)*26.,y*34.),i=floor(g);float k=h(i);vec2 o=fract(g)-.5-(vec2(h(i+7.),h(i+3.))-.5)*.6;float a=step(.72,k)*smoothstep(.13,.0,length(o))*(.6+.4*sin(time*2.+k*40.));c+=a*s*smoothstep(.12,.4,y)*vec3(1.,.95,.8);}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`}));n.frustumCulled=!1,n.renderOrder=-10,t.add(n);let s=new er,r=new an(new Wr(10,32,16),new si({side:bn,vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 d;float b(vec3 n,vec3 c,float a,float e){return smoothstep(a,e,dot(n,normalize(c)));}
      void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.95,.62,.68),vec3(.72,.86,1.),smoothstep(-.25,.35,n.y));c+=vec3(1.,.96,.88)*b(n,vec3(-.6,.9,.7),.9,.95)*7.;c+=vec3(1.,.9,.95)*b(n,vec3(.9,.5,.5),.94,.97)*3.;c+=vec3(.8,.9,1.)*b(n,vec3(0.,.3,-1.),.8,.95)*1.2;gl_FragColor=vec4(c,1.);}`}));s.add(r);let a=new Kr(i);t.environment=a.fromScene(s,.03).texture,a.dispose();let l=new Za("#fff",2.5);l.position.set(-9,17,13),l.castShadow=!0;let o=l.shadow;o.mapSize.set(2048,2048),o.camera.left=-17,o.camera.right=13,o.camera.top=15,o.camera.bottom=-11,o.camera.near=1,o.camera.far=60,o.bias=-4e-4,o.normalBias=.035,o.radius=3.2;let c=new qa("#fff","#fff",1);t.add(l,l.target,c),t.fog=new wa("#fff",34,230);let h={},u=p=>new Ft(p),f={};for(let p in uo){h[p]={};for(let y in uo[p])h[p][y]=typeof uo[p][y]=="string"?u(uo[p][y]):uo[p][y]}let g=u("#ffe07a"),x=u("#ff8fb0"),m=new Ft,d={BUTTER:g,ROSE:x,sun:l,hemi:c,sky:n,u:e,from:"day",to:"day",k:1,apply(p,y,S){p=h[p],y=h[y];for(let b in p)f[b]=typeof p[b]=="number"?ut(p[b],y[b],S):(f[b]||new Ft).copy(p[b]).lerp(y[b],S);if(e.t.value.copy(f.top),e.m.value.copy(f.mid),e.l.value.copy(f.low),e.s.value=f.star,l.color.copy(f.sun),l.intensity=f.sunI,c.color.copy(f.sky),c.groundColor.copy(f.gnd),c.intensity=f.hemiI,t.environmentIntensity=f.env,t.fog.color.copy(f.fog),Fc.uLamp.value=f.lamp,hr.c.value.copy(f.land),hr.k.value=f.landK,Math.abs(p.landK-y.landK)>.4){let b=p.landK<y.landK?S:1-S;m.copy(g).lerp(x,Ue(.3,.72,b)),hr.c.value.copy(p.landK<y.landK?y.land:p.land).lerp(m,1-Ue(.6,1,b)),hr.k.value=ut(Math.min(p.landK,y.landK),Math.max(p.landK,y.landK),Ue(0,.8,b))}i.toneMappingExposure=f.exp},go(p,y=4){d.to!==p&&(d.from=(d.k>=1,d.to),d.to=p,d.k=0,d.sp=1/y)},update(p){e.time.value+=p,d.k<1&&(d.k=Math.min(1,d.k+p*d.sp),d.apply(d.from,d.to,d.k*d.k*(3-2*d.k)))}};return d.apply("day","day",1),d}var fo="#3b1622",bv="#ff7d9b";function wv(i){return(t,e,n=0)=>{let r=i(t,e),a=-(i(t+.01,e)-i(t-.01,e))/(2*.01),l=-(i(t,e+.01)-i(t,e-.01))/(2*.01),o=Math.hypot(a,l,1);return{at:[t+a/o*n,e+l/o*n,r+n/o],rot:[-Math.asin(l/o),Math.atan2(a,1),0]}}}function Fn(i,t,{y:e,dx:n=.17,s=1,my:r=.13,cx:a=.3,cy:l=.09,big:o=1,lashes:c=!1}){let h=wv(t),u=new ht,f=new ht,g=new ht,x=new ht;for(let P of[-1,1]){let E=h(P*n,e,.004),v=E.rot,R=(M,C,D)=>[E.at[0]+M*Math.cos(v[1])+D*Math.sin(v[1]),E.at[1]+C-e,E.at[2]-M*Math.sin(v[1])+D*Math.cos(v[1])];if(u.add(st(.062*s*o,.09*s*o,.032*s,18,12),(M,C)=>c?Zt(fo,"#c2566a",ct(-C/(.09*s)*1.15-.05)):Zt(fo,"#8a3b3a",ct(-C/(.09*s)*.9)),{at:R(0,0,0),rot:v,rough:.16}),u.add(st(.024*s*o,.029*s*o,.012*s,10,8),"#ffffff",{at:R(.018*s,.036*s,.027*s),rot:v,glow:.9}),u.add(st(.012*s*o,.013*s*o,.008*s,8,6),"#ffffff",{at:R(-.02*s,-.036*s,.027*s),rot:v,glow:.7}),c)for(let[M,C]of[[.55,.06],[1,.055]])u.add(Wt(D=>{let L=Math.PI/2-P*M,U=1+D*.55;return[Math.cos(L)*.068*s*U,Math.sin(L)*.098*s*U,.012]},3,D=>.011*s*(1-D*.8),6),fo,{at:R(0,0,0),rot:v});f.add(Wt(M=>[(M-.5)*.15*s,(1-(2*M-1)**2)*.07*s-.02*s,.012],10,.017*s,6),fo,{at:R(0,0,0),rot:v,rough:.3});let w=h(P*a,e-l*s,.002);i.add(st(.072*s,.046*s,.012,16,8),bv,{at:w.at,rot:w.rot,rough:.9,glow:.16})}let m=h(0,e-r*s,.006);g.add(Wt(P=>{let E=(P-.5)*.15*s,v=-(1-(2*P-1)**2)*.045*s;return h(E,e-r*s+v,.008).at},12,.015*s,6),"#7a2438",{rough:.3});let d=(P,E,v,R)=>We(18,4,(w,M)=>{let C=w*rt,D=Math.cos(C),L=Math.sin(C),U=L>0?L*E*.16:L*E;return[D*P*M,U*M,v+(1-M*M)*R]},!0);x.add(d(.082*s,.115*s,.004,.012),"#8f1f3c",{at:[m.at[0],m.at[1]+.03*s,m.at[2]],rot:m.rot,rough:.5}),x.add(st(.048*s,.036*s,.012,12,8),"#ff7f98",{at:[m.at[0],m.at[1]-.042*s,m.at[2]+.012],rot:m.rot,rough:.5});let p=u.mesh(De,!1,!1),y=f.mesh(De,!1,!1),S=g.mesh(De,!1,!1),b=x.mesh(De,!1,!1);return p.position.y=e,y.position.y=e,y.visible=!1,b.visible=!1,{eyes:p,happy:y,smile:S,open:b}}var ku=(i,t,e,n,s,r,a=r,l=0)=>{for(let o of[-1,1])i.add(We(20,8,(c,h)=>{let u=c*rt,f=Math.sin(Math.min(1,h*1.08)*Math.PI*.86+.12)**.8;return[o*h*s,Math.sin(u)*s*.5*(.18+h*.82)*f,Math.cos(u)*s*.22*f]},!0),r,{at:[t,e,n],rot:[l,0,0],rough:.3});i.add(st(s*.24,s*.26,s*.24,14,10),a,{at:[t,e,n+s*.06],rough:.22})},Bc=(i,t,e=.085,n=.24,s)=>{let r=new ht().add(ta(e,n,12),i,{rough:.45}).add(st(e*1.35,e*1.3,e*1.35,16,12),t||i,{at:[0,-n-e*.3,0],rough:.45});return s&&s(r),r.mesh()},Tv=(i,t=1)=>new ht().add(st(.145*t,.1*t,.19*t,18,12),i,{at:[0,-.03,.05],rough:.4,ao:[-.12,.05,.75]}).mesh(De,!0,!1);function $i(i){let t=new _e,e=new _e,n=i.face;t.add(e);let s=i.body.mesh();e.add(s,n.eyes,n.happy,n.smile,n.open);let r=new _e;i.top&&(r.add(i.top.mesh()),r.position.set(...i.topAt||[0,0,0]),e.add(r));let[a,l,o]=i.sh,c=Bc(i.ac,i.hc,i.ar,i.al,i.ax),h=Bc(i.ac,i.hc,i.ar,i.al,i.ax);c.position.set(-a,l,o),h.position.set(a,l,o),e.add(c,h);let u=[];if(i.fx)for(let f of[-1,1]){let g=Tv(i.fc,i.fr);g.position.set(f*i.fx,.13,.04),g.userData.x=f*i.fx,t.add(g),u.push(g)}return{root:t,sq:e,body:s,top:r,topY:i.topAt?i.topAt[1]:0,aL:c,aR:h,feet:u,...n,h:i.h,key:i.key,color:i.color,band:i.band,kind:i.kind,r:i.r||.62}}var Vu=(i,t,e,n,s,r=0)=>{let a=wn(s),l=[a()*rt,a()*rt],o=h=>(.5+.5*Math.sin(h*e+l[0]))*.75+(.5+.5*Math.sin(h*(e*2-3)+l[1]))*.25,c=i[i.length-2][1];return de(i,t,1,(h,u,f,g)=>{let x=ct((u-.55)/.45),m=o(h)**1.6*n*x;return[f+m*r+Math.sin(x*Math.PI)*.012,g-m]})},Av=(i,t,e,n,s,r=60)=>Wt(a=>{let l=a*s*rt,o=e*(1-a)**.85;return[Math.sin(l)*o,i+t*a**.92,Math.cos(l)*o]},r,a=>ut(n,n*.22,a**1.1),10),Ci={};Ci.cake=()=>{let i=new ht,t="#ffd98c",e="#fff7ec";i.add(Pe(1,.46,.84,.1),(r,a)=>Zt("#f5bd63",t,ct(a*3+.8)),{at:[0,.33,0],rough:.85}),i.add(Pe(1.05,.13,.89,.06),e,{at:[0,.6,0],rough:.5});for(let[r,a,l]of[[-.34,.43,0],[0,.44,0],[.34,.43,0],[.51,.15,1.57],[.51,-.2,1.57],[-.51,.15,-1.57],[-.51,-.2,-1.57]])i.add(st(.105,.075,.03,14,10),"#ff4d68",{at:[r,.6,a],rot:[0,l,0],rough:.25}),i.add(st(.055,.034,.034,12,8),"#ffc2cb",{at:[r,.6,a],rot:[0,l,0],rough:.3});i.add(Pe(1,.2,.84,.08),t,{at:[0,.74,0],rough:.85}),i.add(Pe(1.1,.2,.94,.1),e,{at:[0,.92,0],rough:.45});let n=wn(5);for(let r=0;r<18;r++){let a=r/18*4,l=a|0,o=(a%1-.5)*.92,c=.08+n()*.14,h=.075+n()*.03,[u,f]=l===0?[o,.43]:l===1?[.51,-o*.8]:l===2?[-o,-.43]:[-.51,o*.8];i.add(Wt(g=>[0,-c*g,0],2,h,10),e,{at:[u,.88,f],rough:.45})}for(let r=0;r<10;r++){let a=r/10*rt;i.add(st(.09,.075,.09,12,8),"#fffdf6",{at:[Math.sin(a)*.4,1.04,Math.cos(a)*.32],rough:.45})}let s=new ht;s.add(de([[0,0],[.2,.01],[.19,.08],[.1,.14],[0,.16]],20,3,(r,a,l,o)=>[l*(1+.08*Math.sin(r*7+a*5)),o]),e,{rough:.45}),s.add(de([[0,.06],[.11,.08],[.21,.22],[.225,.34],[.16,.44],[0,.47]],24,4),(r,a)=>Zt("#ff6b6b","#e81f3f",ct(1.6-a*3.4)),{rough:.22});for(let r=0;r<26;r++){let a=.14+r%5*.06,l=r*2.399,o=[.155,.2,.22,.222,.2][r%5];s.add(st(.012,.02,.008,6,5),"#ffe08a",{at:[Math.sin(l)*o,a,Math.cos(l)*o],rot:[0,l,0]})}for(let r=0;r<6;r++)s.add(st(.04,.015,.11,10,6),"#4fb558",{at:[Math.sin(r/6*rt)*.09,.465,Math.cos(r/6*rt)*.09],rot:[.35,r/6*rt,0],rough:.5});return s.add(ta(.016,.08,6),"#4fb558",{at:[0,.55,0]}),$i({key:"cake",band:"#ffbcd2",color:"#ffa9c4",kind:0,body:i,face:Fn(i,()=>.42,{y:.4,dx:.18,s:1.1,my:.13,cx:.32}),top:s,topAt:[0,1,0],sh:[.5,.42,.12],ac:"#ffcf80",hc:"#fff3df",fx:.23,fc:"#ef5670",h:1.5})};Ci.pudding=()=>{let i=new ht,t=n=>.565-(n-.16)*.21;i.add(de([[0,.1],[.5,.1],[.555,.13],[.565,.2],[t(.5),.5],[t(.86),.86],[.36,.93],[0,.95]],36,3),(n,s)=>Zt("#f7a92c","#ffe07a",ct((s-.1)*1.5)),{rough:.2,glow:.05}),i.add(Vu([[0,1],[.2,1],[.33,.985],[.405,.94],[.44,.87],[.46,.8],[.43,.77]],60,6,.2,11,.21),"#8c3d12",{rough:.12});let e=new ht;return e.add(de([[0,0],[.19,0],[.21,.05],[.14,.11],[.13,.13],[.06,.18],[0,.2]],28,3,(n,s,r,a)=>[r*(1+.1*Math.sin(n*8+s*6)),a]),"#fff8ee",{rough:.45}),e.add(st(.115,.11,.115,20,14),"#e81f3f",{at:[0,.26,0],rough:.12}),e.add(Wt(n=>[n*.07,.36+n*.14,0],6,.012,6),"#6fae4a"),$i({key:"pudding",band:"#ffe14d",color:"#ffd93b",kind:1,body:i,face:Fn(i,(n,s)=>Math.sqrt(Math.max(.01,t(s)**2-n*n)),{y:.5,dx:.18,s:1.1,cx:.31}),top:e,topAt:[0,.99,0],sh:[.5,.52,.08],ac:"#ffc94d",fx:.22,fc:"#ef9a28",h:1.35})};Ci.donut=()=>{let i=new ht,t=.72,e=.355,n=.245;i.add(oi(e,n,44,18),(l,o,c)=>Zt("#f0b566","#cf8238",ct(-c*2.2+.35)),{at:[0,t,0],rough:.75}),i.add(We(72,12,(l,o)=>{let c=l*rt,h=1.72+.22*Math.sin(c*7)+.12*Math.sin(c*11+1),u=Math.PI/2+ut(-h,h,o),f=n+.028*Math.sin(o*Math.PI)**.35;return[Math.cos(c)*(e+f*Math.cos(u)),Math.sin(c)*(e+f*Math.cos(u)),f*Math.sin(u)]},!0),"#ff86bb",{at:[0,t,0],rough:.2});let s=wn(9),r=["#fff07a","#7fdcff","#ffffff","#a4f07c","#c9a2ff"];for(let l=0;l<44;l++){let o=s()*rt,c=Math.PI/2+(s()-.5)*2.2,h=Math.cos(o)*(e+.27*Math.cos(c)),u=Math.sin(o)*(e+.27*Math.cos(c));u<.02&&Math.abs(h)<.47&&u>-.42||i.add(Wt(f=>[(f-.5)*.075,0,0],1,.018,6),r[l%5],{at:[h,t+u,.272*Math.sin(c)],rot:[Math.cos(c)*-Math.sin(o),Math.cos(c)*Math.cos(o),s()*3],rough:.3})}return $i({key:"donut",band:"#ff72b8",color:"#ff5fb0",kind:2,body:i,face:Fn(i,(l,o)=>{let c=Math.hypot(l,o-t)-e;return Math.sqrt(Math.max(.004,.273**2-c*c))},{y:.64,dx:.235,s:1.12,my:.2,cx:.4,cy:.1}),sh:[.56,.66,.02],ac:"#dc9a4e",fx:.2,fc:"#b86a30",h:1.35})};Ci.ice=()=>{let i=new ht,t=a=>ut(.23,.47,(a-.14)/.72);i.add(de([[0,.1],[.19,.1],[.23,.14],[.47,.86]],28,3),(a,l)=>Zt("#d98d3c","#f5bb6b",ct(l*1.2)),{rough:.8});for(let a=0;a<9;a++)for(let l of[-1,1])i.add(Wt(o=>{let c=.15+o*.7,h=a/9*rt+l*o*1.3,u=t(c)+.004;return[Math.sin(h)*u,c,Math.cos(h)*u]},10,.014,4),"#c77a2e",{rough:.8});i.add(de([[.4,.84],[.5,.86],[.53,.9],[.53,.97],[.5,1],[.4,1],[0,1]],28,2),"#f0b05c",{rough:.8});let e=new ht,n=(a,l)=>Zt("#8fe0c4","#f2fff2",ct(l*1.25));e.add(de([[0,0],[.4,0],[.42,.1],[.3,.34],[.12,.56],[0,.62]],24,2),"#a9ecd3",{rough:.5}),e.add(Av(.1,.68,.32,.185,3.2,72),n,{rough:.4});let s=wn(4),r=["#6b3218","#ff6f91","#8a4424","#ffd23c"];for(let a=0;a<22;a++){let l=s()*.5,o=s()*rt,c=.5*(1-l*1.1)**.9;e.add(Wt(h=>[(h-.5)*.06,0,0],1,.016,6),r[a%4],{at:[Math.sin(o)*c,.12+l,Math.cos(o)*c],rot:[0,o,s()*3],rough:.3})}return $i({key:"ice",band:"#63dfb6",color:"#6fe0bd",kind:3,body:i,face:Fn(i,(a,l)=>Math.sqrt(Math.max(.01,(t(l)+.02)**2-a*a)),{y:.64,dx:.15,s:1.02,cx:.27}),top:e,topAt:[0,1,0],sh:[.38,.62,.05],ac:"#eeb060",fx:.16,fc:"#c77a2e",h:1.85,r:.7})};Ci.bear=()=>{let i=new ht,t="#f03a55",e="#ff8f9c",n={rough:.1,glow:.1};i.add(st(.37,.36,.32,28,18),(r,a)=>Zt("#d11f42",t,ct(a*2+.8)),{at:[0,.44,0],...n}),i.add(st(.24,.23,.08,20,12),e,{at:[0,.42,.27],...n}),i.add(st(.47,.41,.39,32,20),t,{at:[0,.99,0],...n});for(let r of[-1,1])i.add(st(.15,.15,.1,18,12),t,{at:[r*.33,1.32,-.02],...n}),i.add(st(.09,.09,.05,14,10),e,{at:[r*.33,1.32,.06],...n});return i.add(st(.17,.125,.1,20,12),"#ffc9cd",{at:[0,.88,.35],rough:.3}),i.add(st(.055,.04,.035,14,10),fo,{at:[0,.945,.445],rough:.15}),$i({key:"bear",band:"#ff3f5e",color:"#f0324f",kind:5,body:i,face:Fn(i,(r,a)=>{let l=Math.sqrt(Math.max(.01,1-(r/.47)**2-((a-.99)/.41)**2))*.39,o=1-(r/.17)**2-((a-.88)/.125)**2;return Math.max(l,o>0?.35+Math.sqrt(o)*.1:0)},{y:1.06,dx:.19,s:1.12,my:.175,cx:.32,cy:.11}),sh:[.32,.58,.04],ac:t,ar:.1,al:.18,fx:.2,fc:"#dd2a48",fr:1.12,h:1.45})};Ci.candy=()=>{let i=new ht,t="#a67cf0";i.add(st(.47,.47,.44,64,36),(e,n,s)=>{let r=Math.hypot(e,n)/.47,a=Math.atan2(n,e)+r*2.6,l=Math.sin(a*5);return s>0&&r<.72?t:Zt(t,"#fff4ff",ct(l*5+.5)*ct((r-.7)*12+(s<0?1:0)))},{at:[0,.62,0],rough:.14});for(let e of[-1,1]){let n=We(40,8,(r,a)=>{let l=(r-.5)*2,o=.1+a*.4;return[e*(.4+a*.36-Math.abs(l)*a*.05),l*(.09+a*.33),Math.sin(r*rt*4)*.075*a+0*o]}),s=(r,a,l)=>Zt(t,"#fff0ff",ct(l*9+.5));i.add(n,s,{at:[0,.62,0],rough:.3}),i.add(pi(n),s,{at:[0,.62,0],rough:.3}),i.add(oi(.1,.035,16,8),"#ffd84d",{at:[e*.455,.62,0],rot:[0,Math.PI/2,0],rough:.25})}return $i({key:"candy",band:"#9a6cf2",color:"#9a6cf2",kind:4,body:i,face:Fn(i,(e,n)=>Math.sqrt(Math.max(.01,1-(e/.47)**2-((n-.62)/.47)**2))*.44,{y:.66,dx:.17,s:1.12,cx:.3}),sh:[.36,.42,.16],ac:"#c3a4f7",ar:.08,al:.2,fx:.19,fc:"#7c50cf",h:1.2,r:.7})};Ci.cotton=()=>{let i=new ht;i.add(Wt(s=>[0,s*.85,0],24,.062,12),(s,r)=>Math.sin(r*26+Math.atan2(s,.06)*1.2)>0?"#ff7fb0":"#fff6ea",{rough:.35}),i.add(st(.11,.06,.11,16,10),"#ff7fb0",{at:[0,.05,0],rough:.35});let t=[[0,1.02,0,.4],[-.33,.9,0,.27],[.33,.9,0,.27],[0,.78,-.05,.3],[-.36,1.16,-.02,.25],[.36,1.16,-.02,.25],[-.18,1.36,-.03,.27],[.2,1.36,-.03,.26],[0,1.52,-.03,.2],[0,1.05,-.28,.34],[-.2,.78,.1,.2],[.2,.78,.1,.2]];for(let[s,r,a,l]of t)i.add(st(l,l*.95,l,22,14),(o,c)=>Zt(Zt("#8ecbff","#d9a8ff",ct((o+s)*1.1+.5)),"#ffb1da",ct((c+r-.85)*1.5)),{at:[s,r,a],rough:.95,glow:.08});let e=[[-.4,1,1.1],[.36,1.3,1],[-.1,1.5,.8],[.4,.88,.8]];for(let[s,r,a]of e)i.add(Wt(l=>{let o=l*5;return[s+Math.cos(o)*.1*a*(1-l*.6),r+Math.sin(o)*.1*a*(1-l*.6),.26-Math.abs(s)*.25]},14,.02,6),"#ffffff",{rough:.9});let n=$i({key:"cotton",band:"#5fc0ff",color:"#66c4ff",kind:2,body:i,face:Fn(i,(s,r)=>Math.sqrt(Math.max(.01,.4**2-s*s-(r-1.02)**2)),{y:1.06,dx:.16,s:1.12,cx:.28}),sh:[.42,.78,.12],ac:"#ffc6e4",ar:.075,al:.16,h:1.72});return n.pogo=!0,n};Ci.cookie=()=>{let i=new ht,t="#c9803a",e={rough:.85},n=(l,o,c)=>Zt("#dd9a50","#b06a28",ct(-c*3+.3)),s={rough:.4};i.add(st(.46,.43,.24,32,20),n,{at:[0,.98,0],...e}),i.add(st(.34,.4,.22,28,18),n,{at:[0,.45,0],...e});let r=(l,o)=>Math.sqrt(Math.max(.002,1-(l/.46)**2-((o-.98)/.43)**2))*.24,a=(l,o)=>Math.sqrt(Math.max(.002,1-(l/.34)**2-((o-.45)/.4)**2))*.22;return i.add(Wt(l=>{let o=(l-.5)*.66,c=1.24-o*o*.55+Math.sin(l*rt*5)*.03;return[o,c,r(o,c)+.012]},50,.02,6),"#fffaf0",s),i.add(Wt(l=>{let o=(l-.5)*.5,c=.22+Math.sin(l*rt*4)*.025;return[o,c,a(o,c)+.012]},36,.018,6),"#fffaf0",s),i.add(st(.05,.05,.03,14,8),"#5ccf7a",{at:[0,.42,.22],rough:.2}),i.add(st(.05,.05,.03,14,8),"#ffd23c",{at:[0,.3,.2],rough:.2}),ku(i,0,.6,.22,.2,"#ff4f7f","#ff9ab8"),$i({key:"cookie",band:"#ff8636",color:"#f08a2c",kind:6,body:i,face:Fn(i,r,{y:1.02,dx:.17,s:1.12,cx:.3}),sh:[.29,.66,.02],ac:t,ar:.1,al:.2,ax:l=>l.add(oi(.1,.02,18,6),"#fffaf0",{at:[0,-.17,0],rot:[Math.PI/2,0,0],rough:.4}),fx:.17,fc:"#b06a28",fr:1.05,h:1.45})};Ci.hotcake=()=>{let i=new ht;[[.13,0,0],[.4,.03,.01],[.67,-.02,-.01]].forEach(([e,n,s])=>i.add(de([[0,0],[.48,0],[.56,.05],[.575,.12],[.56,.2],[.48,.25],[0,.255]],40,3),(r,a,l,o,c)=>Zt("#ffdf9c","#cf7c30",ct((Math.abs(c)-.45)*2.4)),{at:[n,e-.02,s],rough:.75})),i.add(Vu([[0,.945],[.2,.945],[.42,.94],[.52,.91],[.59,.84],[.605,.74],[.575,.71]],64,5,.2,8,0),"#b4560f",{rough:.08});let t=new ht;return t.add(Pe(.32,.15,.32,.045),"#ffe97a",{at:[0,.08,0],rot:[0,.5,0],rough:.25,glow:.06}),t.add(st(.24,.03,.22,20,8),"#ffeb9c",{at:[0,.01,0],rough:.15}),$i({key:"hotcake",band:"#ffb42e",color:"#ffb03a",kind:1,body:i,face:Fn(i,(e,n)=>Math.sqrt(.595**2-e*e),{y:.5,dx:.19,s:1.12,cx:.34}),top:t,topAt:[0,.94,0],sh:[.54,.46,.1],ac:"#f0b45f",fx:.24,fc:"#c56f28",h:1.2})};Ci.choco=()=>{let i=new ht,t="#6b3218",e="#8a4424";i.add(Pe(.88,1.16,.32,.05),t,{at:[0,.69,0],rough:.25});for(let s=0;s<3;s++)for(let r of[-1,1])i.add(Pe(.24,.28,.07,.03),e,{at:[(s-1)*.275,1.07,r*.165],rough:.2});i.add(Pe(.95,.74,.4,.05),(s,r)=>r>.24?"#ffd84d":r>.18?"#fff6e6":"#ff6fa3",{at:[0,.47,0],rough:.35}),i.add(Pe(.955,.5,.405,.05),"#ff6fa3",{at:[0,.35,0],rough:.35});for(let s=0;s<9;s++)for(let r of[-1,1])i.add(de([[0,.12],[.055,0],[0,-.02]],4),"#ffe9a3",{at:[(s-4)*.104,.83,r*.17],rot:[0,Math.PI/4,0],scale:[1,1,.5],rough:.25});let n=new ht;return n.add(Pe(.24,.2,.24,.04),e,{at:[0,.1,0],rough:.2}),n.add(cn(.15,.3),"#ff6fa3",{at:[0,.1,.12],rough:.3}),$i({key:"choco",band:"#d94fb4",color:"#9b5633",kind:0,body:i,face:Fn(i,()=>.2,{y:.46,dx:.17,s:1.12,cx:.31}),top:n,topAt:[0,1.26,0],sh:[.46,.5,.05],ac:"#ff9cc0",fx:.2,fc:"#6b3218",h:1.5})};var Gu=["cake","pudding","bear","ice","donut","cotton","candy","cookie","hotcake","choco"],Xp=i=>Ci[i]();function qp(){let i=new _e,t=new _e;i.add(t);let e="#ffdcc4",n="#8a3f2c",s="#b45f3f",r="#ffc62e",a="#fff6ee",l=zc();l.color.set("#ff7fb3");let o=new ht;o.add(de([[.17,1.04],[.2,.98],[.34,.84],[.5,.6],[.64,.36],[.7,.22],[.67,.19],[.5,.2]],96,3,(C,D,L,U)=>[L*(1+.045*Math.sin(C*20)*ct(D*1.4)),U]),(C,D,L)=>Zt("#ffc9dc","#ffffff",ct(D*1.1)),{rough:.5,ao:[.15,.5,.82]}),o.add(de([[.13,.98],[.19,1.02],[.2,1.12],[.21,1.2],[.13,1.25],[0,1.26]],28,3),"#ffffff",{rough:.5});let c=new ht;c.add(Vu([[.1,1.03],[.24,.98],[.36,.85],[.47,.7],[.54,.6],[.57,.55],[.53,.52]],72,8,.13,3,.35),a,{rough:.4});let h=wn(21),u=["#ffd23c","#7fdcff","#a4e07c","#c9a2ff","#ff6f91"];for(let C=0;C<30;C++){let D=h(),L=ut(.9,.6,D),U=ut(.33,.555,D),k=C*2.399;c.add(st(.026,.026,.02,8,6),u[C%5],{at:[Math.sin(k)*U,L,Math.cos(k)*U],rough:.2})}c.add(oi(.185,.035,28,8),r,{at:[0,1.02,0],rot:[Math.PI/2,0,0],rough:.25}),ku(c,0,1.04,.22,.17,"#fff3f7",r),c.add(ta(.07,.1,12),e,{at:[0,1.32,0],rough:.6});for(let C of[-1,1])o.add(st(.125,.115,.12,18,12),"#ffffff",{at:[C*.225,1.14,0],rough:.5});let f=c.mesh(),g=o.mesh(l);t.add(f,g);let x=new _e;x.position.set(0,1.3,0),t.add(x);let m=new ht,d=.38;m.add(st(.44,.415,.405,36,24),(C,D)=>Zt("#ffcfae",e,ct(D*3+1)),{at:[0,d,0],rough:.6,glow:.13});let p=(C,D,L)=>Zt(n,s,ct(1-Math.abs(D-.2)*7)*ct(L*2+.9));m.add(st(.495,.485,.465,40,26),p,{at:[0,d+.055,-.115],rough:.32});let y=(C,D,L,U,k,q=.03)=>{let V=(J,X)=>Math.sqrt(Math.max(.01,1-(J/.47)**2-((X-d)/.46)**2))*.43;m.add(Wt(J=>{let X=ut(C,L,J**.85),et=ut(D,U,J)+Math.sin(J*Math.PI)*.045;return[X,et,V(X,et)+q*(1-J*.7)-.02]},14,J=>k*(J<.55?.62+.38*Math.sin(J/.55*Math.PI/2):Math.cos((J-.55)/.45*1.32)**.75),12),(J,X)=>Zt(n,s,ct(1-Math.abs(X-d-.27)*9)),{rough:.3})};y(.1,.8,-.37,.42,.1,0),y(.12,.8,.39,.43,.1,0),y(.08,.8,-.24,.53,.12),y(.13,.8,.27,.54,.115),y(.09,.8,-.09,.575,.12,.045),y(.12,.8,.1,.59,.105,.035);for(let C of[-1,1])m.add(st(.07,.08,.05,14,10),e,{at:[C*.435,d-.03,.02],rough:.6}),m.add(st(.036,.036,.036,12,8),"#ff5f8f",{at:[C*.455,d-.125,.05],rough:.15});m.add(st(.02,.016,.014,10,8),"#ffc4a4",{at:[0,d-.04,.405],rough:.6});let S=Fn(m,(C,D)=>Math.sqrt(Math.max(.01,1-(C/.44)**2-((D-d)/.415)**2))*.405,{y:d+0,dx:.165,s:1.12,big:1.12,my:.145,cx:.275,cy:.1,lashes:!0});for(let C of[-1,1])m.add(Wt(D=>{let L=C*ut(.1,.22,D),U=d+.155+Math.sin(D*Math.PI)*.018;return[L,U,Math.sqrt(Math.max(.01,1-(L/.44)**2-((U-d)/.415)**2))*.405+.006]},6,.009,5),"#7a3a28");m.add(de([[.2,0],[.215,0],[.225,.09],[.21,.09],[.2,0]],32),r,{at:[0,d+.47,-.04],rough:.22,glow:.08});for(let C=0;C<7;C++){let D=C/7*rt,L=Math.sin(D)*.215,U=Math.cos(D)*.215-.04;m.add(de([[0,.17],[.03,.1],[.062,0],[0,0]],10),r,{at:[L,d+.54,U],scale:[1,1,.5],rot:[0,D,0],rough:.22,glow:.08}),m.add(st(.028,.028,.028,10,8),C%2?"#7fdcff":"#ff5f8f",{at:[L*1.02,d+.725,U*1],rough:.12})}m.add(st(.045,.05,.03,14,10),"#ff3d74",{at:[0,d+.53,.185],rough:.1,glow:.1});let b=m.mesh();x.add(b,S.eyes,S.happy,S.smile,S.open);let P=[-1,1].map(C=>{let D=new ht;D.add(Ev(.13,.78,.12,3.6),(U,k)=>Zt(n,s,ct(.5+.5*Math.sin(k*24))*.7),{rough:.3}),D.add(st(.13,.12,.13,16,10),n,{at:[0,-.02,0],rough:.32}),ku(D,C*.06,.08,.2,.22,"#ff6fa3",r);let L=D.mesh();return L.position.set(C*.5,d+.12,-.1),L.rotation.z=C*.22,L.userData.g=C,x.add(L),L}),E=Bc(e,e,.062,.28),v=Bc(e,e,.062,.28);E.position.set(-.27,1.12,.02),v.position.set(.27,1.12,.02),t.add(E,v);let R=new ht;R.add(Wt(C=>[0,C*.98-.14,0],20,.03,8),(C,D)=>Math.sin(D*34)>0?"#ff8fb8":"#fffaf2",{rough:.3}),R.add(li(.31,.28),r,{at:[0,1.06,0],rough:.2,glow:.45});for(let C of[-1,1])R.add(Wt(D=>[C*(D*.2+Math.sin(D*7)*.03),.82-D*.34,.02],8,.02,5),"#ff6fa3");let w=R.mesh();w.position.set(0,-.34,.04),v.add(w);let M=[-1,1].map(C=>{let D=new ht().add(st(.095,.075,.15,16,10),"#ff5f8f",{at:[0,-.02,.04],rough:.2}).add(ta(.05,.16,10),"#fff3ea",{at:[0,.2,0]}).mesh(De,!0,!1);return D.position.set(C*.15,.1,0),D.userData.x=C*.15,i.add(D),D});return{root:i,sq:t,body:f,dress:g,dressMat:l,head:x,tails:P,aL:E,aR:v,wand:w,feet:M,...S,h:2.25,r:.85,key:"princess"}}var Ev=(i,t,e,n)=>Wt(s=>{let r=s*n*rt,a=i*(1-s*.75);return[Math.sin(r)*a*.62,-.06-t*s,Math.cos(r)*a*.62]},64,s=>e*(1-s*.7)*Math.min(1,.75+s*4),10);function Yp(){let i=new _e,t=new _e;i.add(t);let e="#fff1f4",n=["#ff9ccb","#c3a0ff","#8fd6ff","#ffe08a"],s=new ht;s.add(st(.34,.33,.52,30,20),(m,d)=>Zt("#ffc9dc",e,ct(d*2.4+.75)),{at:[0,.74,0],rough:.5}),s.add(Wt(m=>[0,.85+m*.42,.32+m*.2],8,m=>.21-m*.04,16),e,{rough:.5}),s.add(oi(.205,.038,30,10),"#ff5f8f",{at:[0,1.06,.42],rot:[-1.12,0,0],rough:.3}),s.add(st(.065,.065,.065,14,10),"#ffc62e",{at:[0,.93,.63],rough:.18});for(let m of[-1,1])s.add(cn(.16,.2),"#ff8fb8",{at:[m*.3,.78,-.24],rot:[0,m*1.35,0],rough:.3});let r=s.mesh();t.add(r);let a=new _e;a.position.set(0,1.3,.54),t.add(a);let l=new ht;l.add(st(.31,.3,.31,30,20),e,{at:[0,.08,0],rough:.5}),l.add(st(.2,.165,.19,24,16),"#ffc3d6",{at:[0,-.04,.24],rough:.5});for(let m of[-1,1])l.add(st(.02,.026,.014,8,6),"#d9698f",{at:[m*.07,0,.42]}),l.add(st(.075,.14,.05,14,10),e,{at:[m*.18,.39,-.05],rot:[0,0,-m*.3],rough:.5}),l.add(st(.045,.09,.03,12,8),"#ff9cc4",{at:[m*.18,.39,-.015],rot:[0,0,-m*.3],rough:.5});l.add(de([[0,.42],[.035,.3],[.075,.02],[0,0]],24,6,(m,d,p,y)=>[p*(1+.16*Math.sin(m+y*42)),y]),(m,d)=>Zt("#ff9ccb","#ffd84d",ct(d*2.6)),{at:[0,.34,.12],rot:[.35,0,0],rough:.2,glow:.15}),[[0,.42,-.05,.13],[-.06,.34,.16,.1],[.09,.36,.12,.1],[0,.36,-.2,.15],[.03,.2,-.31,.16],[-.02,.02,-.34,.16],[.02,-.17,-.33,.15],[0,-.34,-.32,.13]].forEach(([m,d,p,y],S)=>l.add(st(y,y,y,16,12),n[S%4],{at:[m,d,p],rough:.9,glow:.06}));let o=(m,d)=>Math.sqrt(Math.max(.01,1-(m/.31)**2-((d-.08)/.3)**2))*.31,c=Fn(l,o,{y:.13,dx:.175,s:.95,big:1.15,my:.5,cx:.24,cy:.13,lashes:!0}),h=l.mesh();a.add(h,c.eyes,c.happy),c.smile.visible=!1;let u=new ht().add(Wt(m=>[(m-.5)*.11,-.115-(1-(2*m-1)**2)*.025,.405-Math.abs(m-.5)*.06],8,.011,6),"#b34a6c").mesh(De,!1,!1);a.add(u);let f=new ht;[[0,0,0,.11],[0,-.02,-.13,.13],[0,-.13,-.22,.14],[0,-.28,-.24,.13],[0,-.42,-.2,.1]].forEach(([m,d,p,y],S)=>f.add(st(y,y,y,16,12),n[S%4],{at:[m,d,p],rough:.9,glow:.06}));let g=f.mesh();g.position.set(0,.95,-.46),t.add(g);let x=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([m,d])=>{let p=new ht().add(ta(.095,.36,12),e,{rough:.5}).add(de([[0,-.5],[.115,-.5],[.12,-.44],[.1,-.35],[0,-.35]],16,2),"#ff8fb8",{rough:.3}).mesh();return p.position.set(m*.19,.5,d*.29),t.add(p),p});return{root:i,sq:t,body:r,head:a,tail:g,legs:x,eyes:c.eyes,happy:c.happy,smile:u,open:c.open,aL:null,aR:null,feet:[],h:1.9,r:.8,key:"pony"}}var Qp={パ:[100,"M75.2 -48.1Q77.4 -48.8 79.5 -47.7Q81.6 -46.6 82.4 -44.3Q88.3 -26.1 93.4 -4.6Q93.9 -2.4 92.7 -0.5Q91.4 1.5 89.1 2L82.9 3.3Q80.6 3.8 78.6 2.5Q76.6 1.2 76.1 -1.1Q71.7 -20.4 66.1 -39.5Q65.4 -41.7 66.5 -43.8Q67.6 -45.8 69.9 -46.5ZM8.7 -0.6Q6.6 -1.6 5.9 -3.8Q5.1 -5.9 6.2 -7.9Q19.9 -34.5 22.9 -65.9Q23.1 -68.2 24.9 -69.8Q26.7 -71.3 29 -71.2L34.7 -70.9Q37 -70.7 38.5 -69Q40.1 -67.3 40 -65Q37.3 -30.2 22 -0.7Q20.9 1.4 18.6 2.2Q16.3 2.9 14.1 1.9ZM78.3 -72.6Q76.4 -74.5 73.7 -74.5Q71 -74.5 69.1 -72.6Q67.2 -70.7 67.2 -68Q67.2 -65.3 69.1 -63.4Q71 -61.5 73.7 -61.5Q76.4 -61.5 78.3 -63.4Q80.2 -65.3 80.2 -68Q80.2 -70.7 78.3 -72.6ZM84.3 -57.4Q79.9 -53 73.7 -53Q67.5 -53 63.1 -57.4Q58.7 -61.8 58.7 -68Q58.7 -74.2 63.1 -78.6Q67.5 -83 73.7 -83Q79.9 -83 84.3 -78.6Q88.7 -74.2 88.7 -68Q88.7 -61.8 84.3 -57.4Z"],し:[100,"M48.2 5.8Q36.3 5.8 29.8 2.3Q23.2 -1.2 20.2 -9.7Q17.2 -18.1 17.2 -33.5Q17.2 -53.8 18.2 -72.2Q18.4 -74.6 20.1 -76.2Q21.8 -77.8 24.2 -77.7L29.5 -77.6Q31.8 -77.5 33.4 -75.8Q34.9 -74.1 34.8 -71.8Q33.7 -52.2 33.7 -33.5Q33.7 -19 36.9 -14.2Q40 -9.5 48.2 -9.5Q56.1 -9.5 62.6 -14.8Q69.1 -20.1 74.6 -31.9Q75.6 -34.1 77.8 -35Q79.9 -35.9 82.1 -35.1L86 -33.6Q88.3 -32.8 89.2 -30.7Q90.2 -28.5 89.2 -26.3Q75.4 5.8 48.2 5.8Z"],ー:[100,"M14 -27.9Q11.7 -27.9 10 -29.6Q8.3 -31.3 8.3 -33.6V-38.4Q8.3 -40.7 10 -42.4Q11.7 -44.1 14 -44.1H86Q88.3 -44.1 90 -42.4Q91.7 -40.7 91.7 -38.4V-33.6Q91.7 -31.3 90 -29.6Q88.3 -27.9 86 -27.9Z"],お:[100,"M33.2 -28.9Q22 -25.1 22 -17.7Q22 -14.6 24.6 -12Q27.1 -9.4 30 -9.4Q32.4 -9.4 33.2 -10.3Q34 -11.2 34 -14.2V-28.3Q34 -29.1 33.2 -28.9ZM31.7 4.5Q21.2 4.5 14 -1.9Q6.7 -8.2 6.7 -17.7Q6.7 -26.4 13.6 -33.4Q20.5 -40.4 33.2 -43.7Q34 -43.9 34 -44.8V-55.5Q34 -56.3 33.1 -56.3H17Q14.7 -56.3 13 -58Q11.3 -59.7 11.3 -62V-63.5Q11.3 -65.8 13 -67.5Q14.7 -69.2 17 -69.2H33.1Q34 -69.2 34 -70V-75.2Q34 -77.5 35.7 -79.2Q37.4 -80.8 39.7 -80.8H43.7Q46 -80.8 47.7 -79.2Q49.3 -77.5 49.3 -75.2V-70Q49.3 -69.2 50.2 -69.2H64.2Q66.5 -69.2 68.2 -67.5Q69.8 -65.8 69.8 -63.5V-62Q69.8 -59.7 68.2 -58Q66.5 -56.3 64.2 -56.3H50.2Q49.3 -56.3 49.3 -55.5V-46.9Q49.3 -46.1 50.2 -46.1Q50.8 -46.1 52 -46.2Q53.2 -46.2 53.8 -46.2Q68.5 -46.2 77.7 -39.1Q86.8 -32 86.8 -21.8Q86.8 -0.2 63.5 4.8Q61.2 5.3 59.2 4Q57.3 2.6 56.7 0.2L56 -2.5Q55.5 -4.7 56.7 -6.6Q57.9 -8.5 60.1 -9.1Q71.1 -11.9 71.1 -21Q71.1 -25.4 66.3 -28.6Q61.5 -31.7 53.8 -31.7Q53.1 -31.7 51.9 -31.7Q50.7 -31.6 50.1 -31.6Q49.3 -31.6 49.3 -30.7V-13.2Q49.3 -3 45.5 0.8Q41.7 4.5 31.7 4.5ZM86.2 -68.4Q92.6 -58.8 95.2 -54.5Q96.4 -52.5 95.8 -50.2Q95.2 -47.9 93.2 -46.8L91.9 -46.1Q89.8 -45 87.6 -45.6Q85.3 -46.2 84.1 -48.2Q80.2 -54.5 75.6 -61.5Q74.3 -63.4 74.8 -65.7Q75.2 -68 77.1 -69.3L78.3 -70Q80.2 -71.3 82.6 -70.8Q84.9 -70.3 86.2 -68.4Z"],の:[100,"M42.7 -59.3Q32.5 -56.6 26.8 -49Q21 -41.5 21 -30.8Q21 -24.1 23.6 -18.7Q26.3 -13.2 28.5 -13.2Q29.6 -13.2 30.9 -14.6Q32.2 -15.9 33.8 -19.2Q35.4 -22.6 37 -27.7Q38.6 -32.7 40.3 -40.7Q42 -48.7 43.4 -58.7Q43.5 -59 43.2 -59.2Q43 -59.4 42.7 -59.3ZM28.5 2.2Q20 2.2 12.8 -7.4Q5.7 -17 5.7 -30.8Q5.7 -50.5 19 -62.9Q32.3 -75.2 54 -75.2Q71.5 -75.2 82.9 -64.2Q94.3 -53.1 94.3 -36Q94.3 -20 86.9 -9.7Q79.5 0.6 66.7 3.5Q64.3 4 62.2 2.6Q60.2 1.2 59.7 -1.2L58.9 -4.6Q58.4 -6.8 59.7 -8.8Q61 -10.7 63.2 -11.4Q79 -16.5 79 -36Q79 -45.1 73.9 -51.5Q68.8 -58 60.4 -60Q59.7 -60.1 59.5 -59.2Q56.9 -40.8 53.7 -28.5Q50.4 -16.1 46.4 -9.6Q42.4 -3 38.2 -0.4Q34 2.2 28.5 2.2Z"],ド:[100,"M57.4 -72.4Q59.5 -73.5 61.8 -72.8Q64.1 -72.1 65.2 -70Q67.1 -66.7 69.2 -62.4Q70.3 -60.3 69.5 -58.1Q68.8 -55.9 66.7 -54.9L65.7 -54.4Q63.6 -53.3 61.4 -54.1Q59.1 -54.8 58 -56.9Q57.4 -58.2 56 -60.7Q54.6 -63.2 54 -64.4Q52.9 -66.4 53.6 -68.7Q54.2 -70.9 56.3 -71.9ZM82.7 -74Q85.5 -68.8 86.9 -66.1Q88 -64 87.2 -61.8Q86.5 -59.6 84.4 -58.6L83.1 -57.9Q81 -56.9 78.8 -57.7Q76.5 -58.4 75.4 -60.5L71.2 -68.3Q70.1 -70.3 70.8 -72.5Q71.5 -74.7 73.6 -75.8L74.9 -76.4Q77 -77.5 79.3 -76.8Q81.6 -76.1 82.7 -74ZM25 6.7Q22.7 6.7 21 5Q19.3 3.3 19.3 1V-71Q19.3 -73.3 21 -75Q22.7 -76.7 25 -76.7H30.7Q33 -76.7 34.7 -75Q36.3 -73.3 36.3 -71V-50Q36.3 -49.1 37.2 -48.9Q60.7 -43.1 84.7 -34.7Q86.9 -34 88 -31.9Q89.1 -29.7 88.3 -27.4L86.7 -22.9Q85.9 -20.7 83.9 -19.7Q81.9 -18.7 79.7 -19.4Q59.2 -26.7 37.1 -32.4Q36.3 -32.6 36.3 -31.7V1Q36.3 3.3 34.7 5Q33 6.7 30.7 6.7Z"],く:[100,"M31.9 -17.6Q19.6 -26.2 16.8 -29.3Q14 -32.4 14 -38Q14 -43.9 17 -47.1Q19.9 -50.3 32 -58Q47.9 -68.1 61.7 -78.1Q63.7 -79.5 66.1 -79.2Q68.4 -78.9 69.8 -77L72.6 -73.4Q74 -71.5 73.6 -69.2Q73.2 -67 71.3 -65.6Q56 -54.7 42.1 -46Q36.2 -42.3 34.5 -40.9Q32.7 -39.4 32.7 -38Q32.7 -36.7 34.2 -35.3Q35.7 -33.9 41.4 -30.1Q58.5 -18.4 74.6 -5.8Q76.4 -4.4 76.6 -2.1Q76.7 0.2 75.2 1.9L72.3 5.2Q70.7 7 68.3 7.2Q66 7.5 64.1 6Q49.7 -5.1 31.9 -17.6Z"],か:[100,"M12.1 -49.3Q9.8 -49.3 8.2 -51Q6.5 -52.7 6.5 -55V-57.3Q6.5 -59.6 8.2 -61.3Q9.8 -63 12.1 -63H22.7Q23.5 -63 23.7 -63.9Q24 -65.2 26.1 -76.9Q26.5 -79.3 28.4 -80.8Q30.3 -82.3 32.7 -82.1L35.6 -81.9Q37.9 -81.7 39.4 -79.9Q40.9 -78.1 40.5 -75.9Q39.9 -71.8 38.5 -63.8Q38.3 -63 39.2 -63H44Q51 -63 54.2 -63Q57.3 -62.9 60.8 -61.6Q64.2 -60.2 65.1 -59.1Q66 -57.9 67.1 -53.4Q68.1 -48.9 68.1 -45Q68.1 -41 68.1 -31.8Q68.1 5.3 50 5.3Q43.8 5.3 33.9 2.7Q31.6 2.1 30.5 0Q29.3 -2.1 29.9 -4.5L30.6 -7.3Q31.2 -9.5 33.2 -10.6Q35.2 -11.7 37.5 -11.1Q44.3 -9.3 46.6 -9.3Q47.4 -9.3 48.2 -10.1Q48.9 -10.8 49.6 -12.7Q50.3 -14.5 50.8 -17.2Q51.3 -20 51.7 -24.4Q52 -28.8 52 -34.3Q52 -45.5 51 -47.4Q50.1 -49.3 44.6 -49.3H36.4Q35.5 -49.3 35.3 -48.5Q29.4 -23 20.5 0.9Q19.7 3.1 17.6 4.2Q15.4 5.2 13.1 4.4L10.4 3.6Q8.2 2.9 7.2 0.8Q6.2 -1.4 7 -3.6Q15.2 -26.5 20.4 -48.6Q20.6 -49.3 19.7 -49.3ZM82.4 -21.4Q77 -41.5 70.1 -60.5Q69.4 -62.6 70.5 -64.6Q71.5 -66.6 73.7 -67.2L77.5 -68.3Q79.8 -68.9 82 -67.8Q84.1 -66.7 84.9 -64.4Q91.8 -44.9 97.2 -25Q97.8 -22.8 96.6 -20.8Q95.4 -18.7 93.1 -18.2L89.3 -17.3Q87 -16.8 85 -18Q83 -19.2 82.4 -21.4Z"],に:[100,"M82.4 -70.6Q84.7 -70.6 86.4 -68.9Q88.1 -67.2 88.1 -64.9V-62.2Q88.1 -59.9 86.4 -58.2Q84.7 -56.5 82.4 -56.5H50.5Q48.2 -56.5 46.5 -58.2Q44.8 -59.9 44.8 -62.2V-64.9Q44.8 -67.2 46.5 -68.9Q48.2 -70.6 50.5 -70.6ZM21.1 5.1Q18.7 5.4 16.7 4Q14.7 2.6 14.2 0.2Q10.5 -16.8 10.5 -36Q10.5 -55.2 14.2 -72.2Q14.7 -74.6 16.7 -76Q18.7 -77.4 21.1 -77.1L25.8 -76.6Q28 -76.4 29.3 -74.6Q30.6 -72.7 30.1 -70.4Q26.7 -54.4 26.7 -36Q26.7 -17.6 30.1 -1.6Q30.6 0.7 29.3 2.6Q28 4.4 25.8 4.6ZM66.8 1.9Q52.4 1.9 44.3 -3.7Q36.2 -9.3 36.2 -18.8Q36.2 -22.4 38.5 -27.2Q40.8 -32.1 44.8 -36.8Q46.3 -38.6 48.8 -38.7Q51.2 -38.8 53.1 -37.3L55.4 -35.6Q57.2 -34.2 57.4 -31.9Q57.5 -29.6 56.1 -27.8Q52 -22.6 52 -19.8Q52 -16.1 55.5 -14.4Q59 -12.6 66.8 -12.6Q74.4 -12.6 83.2 -14.1Q85.5 -14.5 87.4 -13.2Q89.3 -11.9 89.7 -9.6L90.1 -6.7Q90.5 -4.3 89.2 -2.3Q87.8 -0.3 85.5 0.1Q76.4 1.9 66.8 1.9Z"],レ:[100,"M21.9 4.5Q19.5 4.6 17.9 2.9Q16.2 1.2 16.2 -1.2V-70.7Q16.2 -73 17.9 -74.7Q19.5 -76.3 21.8 -76.3H27.9Q30.2 -76.3 31.9 -74.7Q33.6 -73 33.6 -70.7V-12.5Q33.6 -12.2 33.9 -11.9Q34.1 -11.6 34.4 -11.7Q50.4 -13.8 60.2 -21.6Q69.9 -29.4 76.3 -45Q77.2 -47.2 79.2 -48.1Q81.3 -48.9 83.5 -48.1L87.9 -46.4Q90.1 -45.5 91.1 -43.4Q92 -41.2 91.1 -39Q81.6 -16.1 65.4 -6.1Q49.2 4 21.9 4.5Z"]};var On=["#ff4d6d","#ffcf2e","#4fc3f5","#7ed957","#a97bf5","#ff5fa2","#ff9b3d"],Bs=["#ff9fbb","#ffec6e","#9be0ff","#b4ea9c","#cdb0ff","#ff86b4","#ff9c74"],Hu=["#f23d63","#ffb81f","#2f9fe0","#54b948","#8450e0","#e83e8c","#f57c1f"],Kn="#fff7ec",zs="#ffc62e";function Zp(){let i=[],t;t=new ht,t.add(de([[0,-.19],[.07,-.15],[.15,0],[.16,.07],[.1,.14],[0,.15]],14,2),(e,n)=>Zt("#f0203f","#ff7a7a",ct(n*3+.3)),{rough:.2});for(let e=0;e<5;e++)t.add(st(.03,.012,.07,6,4),"#58bd5c",{at:[Math.sin(e*1.257)*.055,.15,Math.cos(e*1.257)*.055],rot:[.4,e*1.257,0]});for(let e=0;e<9;e++)t.add(st(.01,.016,.008,5,4),"#ffe08a",{at:[Math.sin(e*2.4)*(.12+e%3*.018),-.05+e%3*.05,Math.cos(e*2.4)*(.12+e%3*.018)]});i.push(t),t=new ht,t.add(li(.21,.55,.58),On[1],{rough:.25,glow:.1}),i.push(t),t=new ht,t.add(st(.165,.165,.165,20,14),(e,n,s)=>{let r=Math.atan2(n,e)+Math.hypot(e,n)*9;return Zt("#3fb8f0","#ffffff",ct(Math.sin(r*3)*3))},{rough:.12}),i.push(t),t=new ht;for(let e of[-1,1]){t.add(de(e>0?[[.17,.035],[.185,.06],[.165,.1],[.09,.15],[0,.165]]:[[0,-.165],[.09,-.15],[.165,-.1],[.185,-.06],[.17,-.035]],20,3),(n,s)=>Zt("#6fd05a","#c6f59c",ct(s*3+.45)),{rough:.45,glow:.08});for(let n=0;n<14;n++)t.add(st(.03,.024,.03,6,4),"#a5e886",{at:[Math.sin(n/14*rt)*.17,e*.042,Math.cos(n/14*rt)*.17],rough:.6})}t.add(de([[0,-.035],[.155,-.035],[.165,0],[.155,.035],[0,.035]],18,2),"#fff6e6",{rough:.5}),i.push(t),t=new ht,t.add(st(.14,.13,.13,18,12),On[4],{rough:.14});for(let e of[-1,1]){let n=We(16,2,(s,r)=>{let a=(s-.5)*2;return[e*(.11+r*.15),a*(.03+r*.12),Math.sin(s*rt*2.5)*.03*r]});t.add(n,"#e4d2ff",{rough:.3}).add(pi(n),"#d2b8ff",{rough:.3})}return i.push(t),t=new ht,t.add(cn(.33,.3),On[5],{rough:.15,glow:.06}),i.push(t),t=new ht,t.add(st(.185,.185,.06,28,16),(e,n)=>Zt("#ff8a1f","#fff1d8",ct(Math.sin(Math.atan2(n,e)*2+Math.hypot(e,n)*34)*3)),{rough:.16}),t.add(Wt(e=>[0,-.17-e*.24,0],1,.02,7),"#fffaf2",{rough:.4}),i.push(t),i.map(e=>e.build())}var Jp=[0,1].map(i=>()=>{let t=new ht,e="#ffffff",n={rough:.2,glow:.25},s=r=>{t.add(st(.15,.11,.09,14,10),e,{at:[r,-.22,0],rot:[0,0,.35],...n}),t.add(Wt(a=>[r+.125,-.2+a*.5,0],1,.032,7),e,n)};return s(i?-.2:0),i?(s(.2),t.add(Pe(.47,.1,.07,.03,2),e,{at:[.125,.3,0],...n})):t.add(Wt(r=>[.125+Math.sin(r*2.2)*.16,.3-r*.24,0],8,r=>.05*(1-r*.7),7),e,n),t.build()});function Kp(i=1.1,t=1.95){let e=new ht;e.add(Pe(i,.2,t,.085,3),"#ffffff",{rough:.75,ao:[-.12,.06,.78]});for(let n=0;n<9;n++){let s=-.36+n%3*.36,r=-.62+(n/3|0)*.62;e.add(st(.04,.012,.04,8,4),"#e6c9ad",{at:[s,.1,r],rough:.9})}return e.build()}function $p(i=De){let t=new ht;return t.add(We(1,40,(n,s)=>{let r=ut(12,-120,s*s*.7+s*.3);return[(n-.5)*260,0,r]}),(n,s,r)=>Zt(Zt("#7cc97a","#93d488",Ue(8,-8,r)),"#c3e6a4",Ue(-8,-60,r)),{rough:.95}),t.mesh(i,!1,!0)}var jp=(i,t)=>{let e=new ht;e.add(Wt(n=>[Math.sin(n*2)*.03,n*.36,0],3,.022,5),"#4fae5e");for(let n of[-1,1])e.add(st(.1,.02,.05,8,4),"#5cc06a",{at:[n*.1,.12,0],rot:[0,0,n*.5]});for(let n=0;n<6;n++){let s=n/6*rt;e.add(st(.085,.1,.03,8,6),i,{at:[Math.sin(s)*.115,.44+Math.cos(s)*.115,.02],rot:[0,0,-s],rough:.5,glow:.05})}return e.add(st(.07,.07,.045,10,6),t,{at:[0,.44,.05],rough:.5,glow:.1}),e.build()},tm=()=>new ht().add(Wt(i=>[(i-.5)*.2,0,0],1,.045,7),"#ffffff",{rough:.4}).build(),Rv=(i,t,e,n=1)=>{let s=On[t];t===5?i.add(cn(.34*n,.3),s,{at:e,rough:.18}):t===1?i.add(li(.22*n,.5,.58),s,{at:e,rough:.25}):i.add(st(.17*n,.17*n,.17*n,16,10),s,{at:e,rough:.15})};function kc(i,t,e){let n=new ht,s=wn(e),r=wn(e+7);n.add(Wt(o=>[Math.sin(o*2)*.08,o*1.7,0],8,o=>.2-o*.06,14),(o,c)=>Zt("#a8622f","#c98447",ct(c*.6)),{rough:.6}),n.add(Wt(o=>{let c=.2-o*.055,h=o*15;return[Math.sin(o*2)*.08+Math.sin(h)*c,o*1.7,Math.cos(h)*c]},40,.035,6),"#fff2e2",{rough:.4});let a=[[0,2.5,0,.85],[-.72,2.2,.05,.62],[.72,2.2,.05,.62],[-.35,3,0,.62],[.4,2.95,0,.58],[0,2.05,.35,.55],[0,2.4,-.5,.7]];for(let[o,c,h,u]of a)n.add(st(u,u*.94,u,22,14),(f,g)=>Zt(t,i,ct((g+c-1.7)*.75)),{at:[o,c,h],rough:.92,glow:.04});for(let o=0;o<9;o++){let c=a[o%6],h=(s()-.5)*2.2,u=(s()-.3)*1.4;Rv(n,r()*7|0,[c[0]+Math.sin(h)*Math.cos(u)*c[3]*.98,c[1]+Math.sin(u)*c[3]*.93,c[2]+Math.cos(h)*Math.cos(u)*c[3]*.98],.95)}let l=n.mesh();return l.name="tree",l}function po(i,t,e=2){let n=new ht,s=e+.75;n.add(Wt(l=>[0,l*e,0],1,.075,10),"#fffaf2",{rough:.4}),n.add(st(.95,.95,.27,40,24),(l,o)=>Zt(i,"#ffffff",ct(o*.12)),{at:[0,s,0],rough:.12});for(let l of[1,-1])n.add(Wt(o=>{let c=.86*(1-o)**.8,h=o*3.1*rt*l;return[Math.cos(h)*c,Math.sin(h)*c,l*.27*Math.sqrt(Math.max(0,1-(c/.95)**2))]},90,o=>ut(.075,.05,o),8),t,{at:[0,s,0],rough:.12});let r=e-.12;for(let l of[-1,1])n.add(st(.2,.11,.07,14,8),i,{at:[l*.2,r,.08],rot:[0,0,l*.3],rough:.3});n.add(st(.07,.07,.07,10,8),zs,{at:[0,r,.12],rough:.2});let a=n.mesh();return a.name="lolly",a}function Wu(i="#ff5f7f"){let t=new ht,e=s=>{if(s<.68)return[0,s/.68*2.2,0];let r=(s-.68)/.32*Math.PI*1.08;return[.42-Math.cos(r)*.42,2.2+Math.sin(r)*.42,0]};t.add(Wt(e,40,.14,14),"#fffaf4",{rough:.16});for(let s of[0,Math.PI])t.add(Wt(r=>{let a=e(r),l=r*34+s,o=r<.68?0:(r-.68)/.32*Math.PI*1.08,c=[Math.cos(o),-Math.sin(o)],h=Math.cos(l)*.118;return[a[0]-c[0]*h,a[1]-c[1]*h,Math.sin(l)*.118]},150,.052,6),i,{rough:.16});let n=t.mesh();return n.name="cane",n}function Vc(i){let t=new ht,e=wn(i);[[-.62,0,.46],[.6,.1,.5],[0,.28,.62],[0,-.45,.5]].forEach(([s,r,a],l)=>{let o=Bs[e()*7|0];t.add(de([[0,0],[a*1.02,0],[a*1.08,a*.25],[a*.8,a*1.2],[a*.45,a*1.55],[0,a*1.62]],24,3),(c,h)=>Zt(o,"#ffffff",ct(h/a*.35)),{at:[s,0,r],rough:.6,glow:.08});for(let c=0;c<14;c++){let h=e()*a*1.2,u=e()*rt,f=a*(1.09-h/a*.3);t.add(st(.03,.03,.03,5,4),"#ffffff",{at:[s+Math.sin(u)*f,h,r+Math.cos(u)*f],rough:.3})}});let n=t.mesh();return n.name="gumdrops",n}function Xu(i,t,e){let n=new ht;n.add(de([[0,5.2],[1.5,5],[2.9,3.9],[3.7,2.2],[4.1,.6],[4.3,0]],48,4,(r,a,l,o)=>[l*(1+.025*Math.sin(r*9+o)),o]),(r,a)=>Zt(t,i,ct(a/5)),{rough:.8}),n.add(de([[0,5.32],[1.55,5.12],[2.75,4.25],[3.2,3.5],[3.1,3.42]],72,4,(r,a,l,o)=>{let c=ct((a-.4)/.6),h=(.5+.5*Math.sin(r*5))*.6+(.5+.5*Math.sin(r*8+1))*.5;return[l+c*h*.42,o-c*h*1.25]}),e,{rough:.12}),n.add(st(.62,.6,.62,24,16),"#f0304c",{at:[0,5.75,0],rough:.12});let s=wn(3);for(let r=0;r<40;r++){let a=s()*rt,l=3.3+s()*1.7,o=ut(3.32,1.75,(l-3.3)/1.75);n.add(Wt(c=>[(c-.5)*.32,0,0],1,.07,5),On[r%7],{at:[Math.sin(a)*o,l,Math.cos(a)*o],rot:[0,a,s()*3],rough:.3})}return n.mesh(De,!1,!1)}function mo(i,t,e,n,s,r=De){let a=new ht;if(a.add(st(e,n,e*.6,48,24),(l,o)=>Zt(t,i,ct(o/n)),{rough:.95}),s){let l=wn(s);for(let o=0;o<34;o++){let c=l()*Math.PI,h=.15+l()*1.1,u=[Math.cos(c)*Math.cos(h),Math.sin(h),Math.sin(c)*Math.cos(h)];a.add(st(.45,.3,.45,10,6),Cv(l,["#ffffff","#ffd3e4","#ffe9a8","#d8ccff"]),{at:[u[0]*e,u[1]*n,u[2]*e*.6],rough:.8})}}return a.mesh(r,!1,!1)}var Cv=(i,t)=>t[i()*t.length|0];function qu(i,t="#ffffff"){let e=new ht,n=wn(i);return[[-1.5,0,.75],[-.6,.35,1],[.5,.5,1.1],[1.5,.1,.85],[0,-.15,1],[2.2,-.15,.5],[-2.2,-.15,.5]].forEach(([s,r,a])=>e.add(st(a,a*.85,a*.8,20,14),(l,o)=>Zt("#efeaff",t,ct((o+r)*.9+.7)),{at:[s,r,n()*.5],rough:1,glow:.3})),e.mesh(De,!1,!1)}function em(i){let t=20.5-i*.84;return new ht().add(We(8,90,(e,n)=>{let s=Math.PI*(1-n),r=e*rt;return[Math.cos(s)*(t+.43*Math.cos(r)),Math.sin(s)*(t+.43*Math.cos(r)),.43*Math.sin(r)]},!0),"#ffffff").build()}function nm(){let i=new _e,t=new _e;i.add(t);let e=new ht,n=3.2,s=x=>{let m=Math.cos(x),d=Math.sin(x);return[Math.sign(m)*Math.abs(m)**(2/n),Math.sign(d)*Math.abs(d)**(2/n)]},r=(x,m,d,p,y,S)=>We(72,10,(b,P)=>{let[E,v]=s(b*rt),R=ut(d,p,P),w=S?1+.012*Math.sin(b*rt*26):1;return[E*(.98*R+y)*w,ut(x,m,P),v*(.62*R+y)*w]},!0);e.add(r(.42,1.02,.78,1,0,1),(x,m)=>Zt("#e0a152","#ffd890",ct((m-.4)*1.7)),{rough:.7}),e.add(pi(r(.46,1.02,.74,.95,0)),"#ffe3b0",{rough:.8}),e.add(We(40,3,(x,m)=>{let[d,p]=s(x*rt);return[d*.9*m,.84,p*.56*m]},!0),"#e8b46c",{rough:.8}),e.add(pi(We(40,3,(x,m)=>{let[d,p]=s(x*rt);return[d*.77*m,.42,p*.48*m]},!0)),"#c98a3f");for(let x=0;x<3;x++)e.add(Wt(m=>{let[d,p]=s(m*rt),y=ut(.8,.97,x/2.6);return[d*(.985*y+.012),.5+x*.16,p*(.63*y+.012)]},72,.014,4),"#c98a3f",{rough:.8});let a=x=>(.5+.5*Math.sin(x*9))*.7+(.5+.5*Math.sin(x*13+2))*.3;e.add(We(110,10,(x,m)=>{let d=x*rt,[p,y]=s(d),S=m*Math.PI*1.25-.5,b=ct((m-.6)/.4)*a(d)*.24;return[p*(.965+Math.sin(S)*.075),1.03+Math.cos(S)*.07-b,y*(.605+Math.sin(S)*.075)]},!0),"#ff8fc0",{rough:.2});for(let x of[-1,1])e.add(cn(.34,.2),"#ff5f8f",{at:[0,.68,x*.6],rot:[0,x>0?0:Math.PI,0],rough:.2});e.add(Wt(x=>[.95+x*.75,.62+Math.sin(x*Math.PI)*-.1+x*.16,0],10,.035,8),"#ff5f8f",{rough:.3}),e.add(Wt(x=>[-.55+x*1.1,.34,0],1,.05,8),"#c98a3f");let l=e.mesh();t.add(l);let o=new ht;o.add(de([[0,.09],[.24,.09],[.32,.06],[.34,0],[.32,-.06],[.24,-.09],[0,-.09]],28,2),"#d8944a",{rot:[Math.PI/2,0,0],rough:.85}),o.add(de([[0,.12],[.2,.12],[.25,.08],[.25,-.08],[.2,-.12],[0,-.12]],24,2),"#ffb3d1",{rot:[Math.PI/2,0,0],rough:.25});for(let x=0;x<6;x++)for(let m of[-1,1])o.add(st(.03,.03,.02,8,6),"#ffffff",{at:[Math.sin(x*1.047)*.15,Math.cos(x*1.047)*.15,m*.125],rough:.3});o.add(st(.065,.065,.16,12,8),zs,{rough:.2});let c=o.build(),h=[[-.58,.6],[.58,.6],[-.58,-.6],[.58,-.6]].map(([x,m])=>{let d=new an(c,De);return d.castShadow=!0,d.position.set(x,.34,m*.98),i.add(d),d}),u=wn(17),f=[],g=.93;for(let[x,m,d,p]of[[5,3,.3,.3],[6,3,.29,.31],[5,3,.3,.29],[4,3,.3,.27],[4,2,.27,.26],[3,2,.25,.24],[2,2,.22,.2],[1,1,0,0]]){let y=[];for(let S=0;S<x;S++)for(let b=0;b<m;b++)y.push([(S-(x-1)/2)*d+(u()-.5)*.07,g+u()*.04-Math.abs(S-(x-1)/2)*.035,(b-(m-1)/2)*p+(u()-.5)*.06,u()*rt,u()*rt]);y.sort(()=>u()-.5),f.push(...y),g+=.185}return{root:i,sq:t,body:l,wheels:h,slots:f,key:"wagon",r:1,h:1.5}}var Pv={cookie:["#eeb56b","#d58d43","#7a4022","#5c2c14"],straw:["#ffe3ec","#f3bfd0","#c74a72","#9a2f56"],choco:["#a8683f","#83492a","#4e2613","#371809"],cream:["#fff0d2","#ecd09c","#c98a4a","#9c6330"]};function im(i="cookie"){let[t,e,n,s]=Pv[i],r=new _e,a=new ht,l=new ht,o=new ht,c=[],h=[],u=(M,C,D)=>{for(;C.length<M.p.length/3;)C.push(D)},f=0,g=(M,C)=>Zt(e,t,ct(C*.22+.25)),x={rough:.82},m=[],d=(M,C,D,L=1,U=0)=>{let k=new Nn;k.moveTo(-.34*L,-.5*L),k.lineTo(-.34*L,.22*L),k.absarc(0,.22*L,.34*L,Math.PI,0,!0),k.lineTo(.34*L,-.5*L),k.closePath(),o.add(Wn(k,.1,.1*L,10),Kn,{at:[M,C,D],rot:[0,U,0],rough:.5});let q=Math.sin(U),V=Math.cos(U),J=o.p.length/3;o.add(Wn(k,.06,.01,10,1),"#ffd95e",{at:[M+q*.16,C,D+V*.16],rot:[0,U,0],scale:.86,glow:.75,rough:.3}),m.push({x:M,y:C,z:D+.16,s:L,a:J,b:o.p.length/3,on:!0,k:1}),o.add(Pe(.06*L,1*L,.06,.02,1),Kn,{at:[M+q*.2,C,D+V*.2],rot:[0,U,0]}),o.add(Pe(.6*L,.06*L,.06,.02,1),Kn,{at:[M+q*.2,C+.05*L,D+V*.2],rot:[0,U,0]})},p=(M,C,D,L,U,k)=>{let q=[M,0,C];a.add(We(46,Math.round(L/.3),(X,et)=>{let gt=X*rt,Nt=et*L,ie=D*(1.06-.06*Ue(0,L*.25,Nt));return[Math.sin(gt)*ie,Nt,Math.cos(gt)*ie]},!0),g,{at:q,...x}),u(a,c,f);for(let X=0;X<14;X++){let et=X/14*rt;o.add(st(D*.27,.24,D*.27,14,10),Kn,{at:[M+Math.sin(et)*D*1.03,L-.02,C+Math.cos(et)*D*1.03],rough:.45})}l.add(de([[D*1.24,L+.12],[D*1.1,L+.5],[D*.72,L+U*.42],[D*.34,L+U*.74],[.06,L+U],[0,L+U]],40,5),(X,et)=>Zt(s,n,ct((et-L)/U+.15)),{at:q,rough:.3}),u(l,h,5+f++);let V=wn(k),J=[V()*6,V()*6];o.add(de([[0,L+U+.04],[.12,L+U-.06],[D*.4,L+U*.72],[D*.62,L+U*.53],[D*.66,L+U*.5],[D*.58,L+U*.5]],56,3,(X,et,gt,Nt)=>{let ie=ct((et-.4)/.5),$=((.5+.5*Math.sin(X*5+J[0]))*.65+(.5+.5*Math.sin(X*7+J[1]))*.35)*ie*U*.2;return[gt+.035+$*D/U*.62,Nt-$]}),Kn,{at:q,rough:.4}),o.add(de([[D*1.27,L+.16],[D*1.3,L+.06],[D*1.05,L]],36,1),Kn,{at:q,rough:.5}),o.add(li(.42,.4),zs,{at:[M,L+U+.34,C],rough:.2,glow:.3})};p(-5.7,-.6,1.15,5.7,3.1,3),p(5.7,-.6,1.15,5.7,3.1,4),p(-3.2,-2.1,1.3,8,3.6,5),p(3.2,-2.1,1.3,8,3.6,6),p(0,-2.6,1.75,9.9,4.4,7);for(let M of[-1,1])a.add(Pe(3.7,4.1,2.4,.2,3,.3),g,{at:[M*3.55,2.02,-1],...x}),u(a,c,M<0?10:11);a.add(Pe(4,4.4,1,.1,2,.4),g,{at:[0,2.2,-2.2],...x});for(let M=0;M<9;M++)for(let C of[-1,1])o.add(st(.27,.25,.3,14,10),Kn,{at:[C*(2.35+M*.36),4.12,.12],rough:.45});for(let M of[-1,1]){for(let C=0;C<2;C++)o.add(Wt(D=>[M*(2.6+C*1.05+D*1),3.55-Math.sin(D*Math.PI)*.32,.24],16,.07,7),Kn,{rough:.4});for(let C=0;C<7;C++)o.add(de([[0,.34],[.12,.3],[.21,.05],[.2,0]],14,3),On[(C+(M>0?3:0))%7],{at:[M*(2.5+C*.43),0,.55],rough:.3,glow:.08})}let y=new Nn;y.moveTo(-2.15,0),y.lineTo(-2.15,3),y.absarc(0,3,2.15,Math.PI,0,!0),y.lineTo(2.15,0),y.closePath();let S=new ps;S.moveTo(-1.45,0),S.lineTo(-1.45,2.75),S.absarc(0,2.75,1.45,Math.PI,0,!0),S.lineTo(1.45,0),S.closePath(),y.holes.push(S),a.add(Wn(y,1.9,.06,28,2),g,{at:[0,0,.75],...x}),u(a,c,12);for(let M=0;M<=16;M++){let C=Math.PI-M/16*Math.PI;o.add(st(.2,.2,.18,14,10),Kn,{at:[Math.cos(C)*2.18,3+Math.sin(C)*2.18,1.72],rough:.45})}for(let M=0;M<7;M++)for(let C of[-1,1])o.add(st(.2,.2,.18,14,10),Kn,{at:[C*2.18,2.62-M*.42,1.72],rough:.45});o.add(cn(1.05,.22),"#ff5f8f",{at:[0,4.98,1.85],rough:.16,glow:.1}),d(-3.05,2.15,.24,1),d(-4.35,2.15,.24,1),d(3.05,2.15,.24,1),d(4.35,2.15,.24,1);for(let M of[-1,1])d(M*5.7,4.3,.62,.9,0),d(M*3.2,5.6,-.74,1.05,0),d(M*3.2,7.1,-.74,.7,0);d(0,7.1,-.78,1.35,0),o.add(li(.5,.3),zs,{at:[0,8.9,-.72],rough:.2,glow:.3});let b=new ht;b.add(Pe(3.3,4.6,.1,.03,1),(M,C)=>Math.sin(M*9)>0?"#ffd6e6":"#ffeaf2",{at:[0,2.2,-.55],glow:.55});for(let M of[-1,1])b.add(Pe(.1,4.4,2.2,.03,1),"#ffc9dd",{at:[M*1.5,2.1,.5],glow:.35});b.add(Pe(3,.06,2.6,.02,1),"#ff7fae",{at:[0,.05,.7],glow:.2});for(let M=0;M<5;M++)b.add(cn(.32,.2),On[[5,1,2,3,4][M]],{at:[(M-2)*.5,3.25-Math.cos((M-2)*.55)*.28,-.42],glow:.4});b.add(oi(.42,.05,24,6),zs,{at:[0,3.15,.5],rot:[Math.PI/2,0,0],glow:.5});for(let M=0;M<7;M++){let C=M/7*rt;b.add(st(.075,.11,.075,8,6),"#fff6c8",{at:[Math.sin(C)*.42,3.28,.5+Math.cos(C)*.42],glow:1.4})}b.add(Wt(M=>[0,3.15+M*.9,.5],1,.025,5),zs);let P=[-1,1].map(M=>{let C=new Nn;C.moveTo(0,.02),C.lineTo(0,2.75);let D=12;for(let q=0;q<=D;q++){let V=q/D*Math.PI/2;C.lineTo(1.4-Math.cos(V)*1.4,2.75+Math.sin(V)*1.4)}C.lineTo(1.4,.02),C.closePath();let L=new ht;L.add(Wn(C,.12,.03,6,2),(q,V)=>Zt("#6d351b","#a05a30",ct(V*.3)),{rough:.3});for(let q=0;q<2;q++)for(let V=0;V<3;V++)L.add(Pe(.52,.68,.06,.05,2),"#b06a3c",{at:[.4+q*.62,.55+V*.85,.09],rough:.28});L.add(cn(.62,.22),"#ff5f8f",{at:[.72,1.75,.17],rough:.15,glow:.12}),L.add(st(.1,.1,.1,14,10),zs,{at:[1.2,1.25,.16],rough:.15,glow:.15});let U=L.mesh(),k=new _e;return U.scale.x=1,M>0&&(U.scale.x=-1),k.position.set(M*1.42,0,1.5),k.add(U),k}),E=a.mesh(),v=l.mesh(),R=o.mesh(),w=b.mesh(De,!1,!1);return r.add(E,v,R,w,...P),E.userData.part=Uint8Array.from(c),v.userData.part=Uint8Array.from(h),{root:r,wall:E,roof:v,trim:R,room:w,doors:P,wins:m,h:14.5}}function sm(){let i=new ht;i.add(de([[0,.1],[8.6,.1],[9.3,.1],[9.6,.06],[9.7,-.1]],72,1),(t,e,n)=>{let s=Math.hypot(t,n),r=Math.atan2(t,n);return s>8.6?"#fff4ea":s>6.3?Math.sin(r*18)>0?"#ffc0d8":"#ffd6e4":s>5.9?"#fff4ea":"#ffd0e0"},{rough:.55}),i.add(de([[0,.115],[5.9,.115]],72,1),"#ffe0ea",{rough:.55}),i.add(cn(4.6,.01),"#ffb2cf",{at:[0,.1,.3],rot:[-Math.PI/2,0,0],scale:[1,1,.035],rough:.55});for(let t=0;t<40;t++){let e=t/40*rt;i.add(st(.22,.17,.22,12,8),t%2?"#fff7ee":On[t/2%7|0],{at:[Math.sin(e)*9.15,.12,Math.cos(e)*9.15],rough:.3})}return i.add(Pe(3,.06,6.5,.03,2),"#ff86ae",{at:[0,.13,-4.6],rough:.7}),i.mesh(De,!1,!0)}function Iv(i,t,e,n,s,r,a){let l=new ht,o=rt/4,c=-rt/8+a*o,h=c+o/2,u=[Math.sin(h)*i*.5,t*.5,Math.cos(h)*i*.5],f=[-u[0],-u[1],-u[2]],g=(y,S,b)=>[Math.sin(y)*S+f[0],b+f[1],Math.cos(y)*S+f[2]];l.add(We(14,1,(y,S)=>{let b=c+y*o;return[Math.sin(b)*i,S*t,Math.cos(b)*i]}),(y,S)=>Zt(e,"#ffffff",ct(S*.35)),{at:f,rough:.45});let x=y=>{let S=(.5+.5*Math.sin(y*12+r))*.17;return[[i,t-.18-S],[i+.055,t-.15-S],[i+.05,t-.07],[i-.02,t+.015],[i*.8,t+.035],[0,t+.035]]};l.add(We(26,5,(y,S)=>{let b=c+y*o,P=x(b)[Math.round(S*5)];return[Math.sin(b)*P[0],P[1],Math.cos(b)*P[0]]}),Kn,{at:f,rough:.4});for(let y of[c,c+o])for(let[S,b,P]of[[0,.2,"#ffdf98"],[.2,.27,Kn],[.27,.33,"#ff6f9c"],[.33,t-.05,"#ffdf98"],[t-.05,t+.03,Kn]]){let E=We(1,1,(v,R)=>{let w=ut(S,b,R);return[Math.sin(y)*v*i,w,Math.cos(y)*v*i]});l.add(E,P,{at:f,rough:.8}).add(pi(E),P,{at:f,rough:.8})}let m=y=>((y-c)%rt+rt)%rt<o-1e-4,d=Math.round(i*13),p=Math.round(i*8);for(let y=0;y<d;y++){let S=y/d*rt;m(S)&&l.add(st(.1,.09,.1,10,8),Kn,{at:g(S,i+.02,.05),rough:.45})}for(let y=0;y<p;y++){let S=(y+.5*(r%2))/p*rt;m(S)&&(y%2?l.add(cn(.24,.25),n,{at:g(S,i+.03,.28),rot:[0,S,0],rough:.2}):l.add(st(.085,.085,.06,12,8),On[s[(r+y)%s.length]],{at:g(S,i+.03,.28),rot:[0,S,0],rough:.15}))}return{m:l.mesh(),C:u}}function rm(i,t){let e=new _e,n=new ht,s=[1.28,1,.74,.5],r=.62,a=.12,l=[];n.add(de([[0,.12],[1.42,.12],[1.5,.06],[1.42,0]],48,1),"#fff6dd",{rough:.3});for(let c=0;c<24;c++){let h=c/24*rt;n.add(st(.07,.07,.07,8,6),zs,{at:[Math.sin(h)*1.44,.06,Math.cos(h)*1.44],rough:.2,glow:.2})}e.add(n.mesh());for(let c=0;c<i;c++){for(let h of[0,1,3,2]){let{m:u,C:f}=Iv(s[c],r,Bs[t[c%t.length]],Hu[t[c%t.length]],t,c,h);u.position.set(f[0],a+f[1],f[2]),e.add(u),l.push({m:u,home:u.position.clone(),t:c,on:!0,g:1})}a+=r}let o=[-1,0,1].map(c=>{let h=new ht,u=.5;h.add(Wt(m=>[0,m*u,0],14,.055,10),(m,d)=>Math.sin(d*30+Math.atan2(m,.05))>0?["#7fd0ff","#ff8fc0","#ffd84d"][c+1]:"#ffffff",{rough:.3}),h.add(Wt(m=>[0,u+m*.07,0],1,.012,5),"#5a2a1a");let f=h.mesh(),g=new ht().add(de([[0,0],[.06,.05],[.07,.12],[.03,.24],[0,.3]],12,3),(m,d)=>Zt("#ff6a1a","#ffd95a",ct(1-d*3.4)),{glow:1.1}).mesh(De,!1,!1);g.position.y=u+.03,f.add(g),f.scale.setScalar(1.25);let x=i>1?s[i-1]*.62:.6;return f.position.set(c*x,a-.02,c===0?-.08:.1),e.add(f),{m:f,f:g,lit:!0,r:.3}});return{root:e,parts:l,tiers:i,candles:o,top:a,h:a+.8}}function am(){let i=new _e,t=new _e;i.add(t);let e=new ht,n=(r,a)=>Math.sqrt(Math.max(.01,1-r*r-a*a))*.8;e.add(st(1.12,1.12,.8,40,26),(r,a)=>Zt("#ffcf5e","#fff3b8",ct(a*.55+.55)),{rough:.45,glow:.5});for(let[r,a,l]of[[-.78,-.42,.15],[.74,-.5,.11],[.86,.02,.08],[-.5,-.82,.09]])e.add(st(l,l,.04,14,8),"#f3bd4c",{at:[r,a,n(r/1.12,a/1.12)*1],rot:[-a*.7,r*.9,0],glow:.3});e.add(oi(.74,.15,40,12),"#fffaf2",{at:[-.12,.86,.05],rot:[.3,0,.16],scale:[1,1,.9],rough:.7,glow:.15}),e.add(Wt(r=>[-.12-r*.2+r*r*1.5,.9+Math.sin(r*2.3)*1.05,.02],26,r=>.74*(1-r)**.8+.05,22),(r,a)=>Math.sin(a*13-r*5)>0?"#7f8ff5":"#a9b8ff",{rough:.7,glow:.2}),e.add(li(.3,.5,.55),"#fff6d0",{at:[1.22,1.66,.06],rough:.3,glow:.6});let s=Fn(e,n,{y:-.02,dx:.36,s:2.3,my:.15,cx:.66,cy:.1});return t.add(e.mesh(De,!1,!1),s.eyes,s.happy,s.smile,s.open),{root:i,sq:t,...s,feet:[],aL:null,aR:null,r:1.5,h:1,key:"moon"}}function om(){let i=new ht,t="#ffffff",e={rough:.5,glow:.3};return i.add(st(.3,.27,.17,20,14),t,{at:[0,-.52,0],...e}),i.add(Wt(s=>[-.1,-.42+s*.42,.02],3,.095,12),t,e),i.add(st(.1,.13,.13,12,8),t,{at:[.05,-.36,.08],...e}),i.add(st(.1,.13,.13,12,8),t,{at:[.18,-.4,.07],...e}),i.add(Wt(s=>[-.24-Math.sin(s*1.4)*.1,-.58+s*.2,.06],4,.085,10),t,e),i.add(Wt(s=>[Math.cos(s*rt)*.21,-.83,Math.sin(s*rt)*.13],24,.06,8),"#ff8fb8",{rough:.3,glow:.2}),i.mesh(De,!1,!1)}function Lv(i){let t=new Ka,e=i.match(/[A-Za-z]|-?[\d.]+/g),n=0,s="",r=0,a=0,l=()=>+e[n++];for(;n<e.length;)if(/[A-Za-z]/.test(e[n])&&(s=e[n++]),s==="M")r=l(),a=l(),t.moveTo(r,-a),s="L";else if(s==="L")r=l(),a=l(),t.lineTo(r,-a);else if(s==="H")r=l(),t.lineTo(r,-a);else if(s==="V")a=l(),t.lineTo(r,-a);else if(s==="Q"){let o=l(),c=l();r=l(),a=l(),t.quadraticCurveTo(o,-c,r,-a)}else if(s==="C"){let o=l(),c=l(),h=l(),u=l();r=l(),a=l(),t.bezierCurveTo(o,-c,h,-u,r,-a)}else(s==="Z"||s==="z")&&t.currentPath&&t.currentPath.closePath();return t}function lm(){let i="おかしのくにのパレード",t=["#ff4f86","#ff8f2e","#ffc21a","#4fbf5f","#3ba4ea","#9a6cf0"],e=[],n=0,s=.0108;[...i].forEach((r,a)=>{let[l,o]=Qp[r],c=Lv(o),h=c.toShapes(!0);(!h.length||h.some(x=>x.holes.length>2))&&(h=c.toShapes(!1));let u=new ht;for(let x of h)u.add(Wn(x,6,7.5,5,2),"#fffaf4",{at:[-l/2,38,-7],rough:.4,glow:.12}),u.add(Wn(x,12,2.6,5,2),(m,d)=>Zt(t[a%6],"#ffffff",ct((d-10)/260)),{at:[-l/2,38,5],rough:.14,glow:.1});let f=u.mesh(De,!1,!1);f.scale.setScalar(s);let g={m:f,x:n+l/2*s,w:l*s,r:.5};n+=l*s*1.015,e.push(g)});for(let r of e)r.x-=n/2;return e}var Nv=118,$n=60/Nv,Yu=i=>440*2**((i-69)/12),cm=[[36,[60,64,67]],[41,[60,65,69]],[43,[59,62,67]],[36,[60,64,67]],[45,[60,64,69]],[41,[60,65,69]],[43,[59,65,67]],[36,[60,64,67]]],Uv=[[0,67,.5],[.5,72,.5],[1,72,.5],[1.5,74,.5],[2,76,1],[3,79,1],[4,77,.5],[4.5,76,.5],[5,77,.5],[5.5,79,.5],[6,81,2],[8,79,.5],[8.5,77,.5],[9,74,.5],[9.5,77,.5],[10,79,1],[11,74,1],[12,76,.5],[12.5,74,.5],[13,72,.5],[13.5,74,.5],[14,76,2],[16,81,1],[17,76,.5],[17.5,77,.5],[18,76,.5],[18.5,74,.5],[19,72,1],[20,77,1],[21,81,.5],[21.5,79,.5],[22,77,.5],[22.5,76,.5],[23,74,1],[24,74,.5],[24.5,76,.5],[25,77,.5],[25.5,79,.5],[26,81,.5],[26.5,79,.5],[27,77,.5],[27.5,74,.5],[28,72,1],[29,76,.5],[29.5,79,.5],[30,84,2]],Qu={cake:["bell",[[0,3],[.5,4]]],pudding:["boing",[[0,1]]],bear:["tuba",[[0,0],[.5,2]]],ice:["flute",[[0,3,.3],[.33,4,.3],[.66,5,.5]]],donut:["marimba",[[0,4],[.33,3],[.66,2]]],cotton:["ooh",[[0,3,.9]]],candy:["glock",[[0,3],[.25,4],[.5,5],[.75,4]]],cookie:["xylo",[[0,3],[.25,3],[.5,4]]],hotcake:["uke",[[0,1],[.5,1]]],choco:["reed",[[0,2,.4],[.5,4,.45]]]},Gc=class{constructor(){this.ctx=null,this.beat=0,this.pf=0,this.next=0,this.line=[],this.level=0,this.party=0,this.on=!1,this.onSing=null,this.combo=0,this.comboT=0,this.log=null}unlock(){try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}if(!this.ctx){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e;try{e=new t({latencyHint:"interactive"})}catch{return}this.build(e)}if(this.ctx.state!=="running"){let t=this.ctx.resume();t&&t.catch(()=>{})}if(!this.primed){this.primed=!0;let t=this.ctx.createBufferSource();t.buffer=this.ctx.createBuffer(1,1,this.ctx.sampleRate),t.connect(this.ctx.destination),t.start(0)}}build(t){this.ctx=t;let e=d=>{let p=t.createGain();return p.gain.value=d,p},n=t.sampleRate,s=t.createDynamicsCompressor();s.threshold.value=-16,s.knee.value=14,s.ratio.value=5,s.attack.value=.004,s.release.value=.16,this.master=e(.92),s.connect(this.master),this.master.connect(t.destination),this.music=e(.7),this.fx=e(.85),this.music.connect(s),this.fx.connect(s);let r=n*1.5|0,a=t.createBuffer(2,r,n);for(let d=0;d<2;d++){let p=a.getChannelData(d),y=0;for(let S=0;S<r;S++){let b=S/r;y+=(Math.random()*2-1-y)*(.65-b*.5),p[S]=y*(1-b)**3.2*(S<n*.008?0:1)}}let l=t.createConvolver();l.buffer=a,this.rev=e(.5),this.rev.connect(l),l.connect(s);let o=e(.2),c=e(.3);this.music.connect(o),this.fx.connect(c),o.connect(this.rev),c.connect(this.rev);let h=t.createBuffer(1,n*1.2|0,n),u=h.getChannelData(0);for(let d=0;d<u.length;d++)u[d]=Math.random()*2-1;this.noiseB=h;let f=t.createBuffer(1,n*1.1|0,n),g=f.getChannelData(0),x=Math.round(n/261.63),m=new Float32Array(x);for(let d=0;d<x;d++)m[d]=Math.random()*2-1;for(let d=0;d<3;d++)for(let p=0;p<x;p++)m[p]=(m[p]+m[(p+1)%x])/2;for(let d=0,p=0;d<g.length;d++){g[d]=m[p]*1.6;let y=(p+1)%x;m[p]=(m[p]+m[y])*.4985,p=y}this.pluckB=f,this.pluckF=n/x,this.sync()}sync(){this.t0=this.ctx.currentTime,this.b0=this.beat,this.next=Math.ceil(this.beat*4+.5)}at(t){return this.t0+(t-this.b0)*$n}get running(){return this.ctx&&this.ctx.state==="running"}update(t){if(this.beat+=t/$n,this.running){let e=this.ctx;if(e.currentTime!==this.lastT?(this.lastT=e.currentTime,this.still=0):this.still=(this.still||0)+t,this.still<.25){let s=this.b0+(e.currentTime-this.t0)/$n,r=s-this.beat;Math.abs(r)>.5?this.sync():this.beat+=r*Math.min(1,t*5)}let n=0;for(;this.at(this.next/4)<e.currentTime+.16&&n++<24;){let s=this.at(this.next/4);s>e.currentTime-.03&&this.step(this.next,Math.max(s,e.currentTime)),this.next++}}}env(t,e,n,s,r){let a=this.ctx.createGain();return a.gain.setValueAtTime(1e-4,t),a.gain.linearRampToValueAtTime(n,t+e),a.gain.exponentialRampToValueAtTime(8e-4,t+e+s),a.connect(r),a}osc(t,e,n,s,r,a,l){let o=this.ctx.createOscillator();return o.type=t,o.frequency.setValueAtTime(e,n),a&&o.frequency.exponentialRampToValueAtTime(a,n+(l||s)),o.connect(r),o.start(n),o.stop(n+s+.05),o}filt(t,e,n,s){let r=this.ctx.createBiquadFilter();return r.type=t,r.frequency.value=e,r.Q.value=n,r.connect(s),r}noise(t,e,n,s,r,a,l=this.music,o){let c=this.ctx.createBufferSource();c.buffer=this.noiseB;let h=this.env(t,.002,n,e,l),u=this.filt(s,r,a,h);return o&&(u.frequency.setValueAtTime(r,t),u.frequency.exponentialRampToValueAtTime(o,t+e)),c.connect(u),c.start(t,Math.random()*.2,e+.1),c}note(t,e,n,s=1,r=.5,a=this.music){let l=Yu(e),o=this.ctx,c=a,h;switch(t){case"bell":h=this.env(n,.002,.2*s,1.1,c),this.osc("sine",l,n,1.1,h),h=this.env(n,.002,.07*s,.5,c),this.osc("sine",l*3.01,n,.5,h);break;case"glock":h=this.env(n,.001,.13*s,.7,c),this.osc("sine",l*2,n,.7,h),h=this.env(n,.001,.05*s,.22,c),this.osc("sine",l*5.4,n,.22,h);break;case"marimba":h=this.env(n,.002,.34*s,.34,c),this.osc("sine",l,n,.34,h),h=this.env(n,.001,.1*s,.07,c),this.osc("sine",l*3.93,n,.07,h);break;case"xylo":h=this.env(n,.001,.2*s,.17,c),this.osc("triangle",l,n,.17,h),h=this.env(n,.001,.12*s,.05,c),this.osc("sine",l*3,n,.05,h);break;case"boing":{h=this.env(n,.006,.3*s,.42,c);let u=this.osc("triangle",l*.7,n,.42,h,l*1.02,.07),f=o.createOscillator(),g=o.createGain();f.frequency.value=13,g.gain.setValueAtTime(l*.13,n),g.gain.exponentialRampToValueAtTime(1,n+.4),f.connect(g),g.connect(u.frequency),f.start(n),f.stop(n+.45);break}case"tuba":{h=this.env(n,.012,.34*s,.3,c);let u=this.filt("lowpass",620,1,h);this.osc("sawtooth",l/2,n,.3,u),this.osc("sine",l/2,n,.3,h);break}case"flute":{let u=Math.max(.12,r*$n);h=o.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.17*s,n+.035),h.gain.setValueAtTime(.17*s,n+u*.7),h.gain.exponentialRampToValueAtTime(8e-4,n+u+.09),h.connect(c),this.osc("sine",l,n,u+.08,h);let f=o.createGain();f.gain.value=.22,f.connect(h),this.osc("triangle",l*2,n,u+.08,f);break}case"ooh":{let u=r*$n;for(let f of[0,-5]){h=o.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.13*s,n+.07),h.gain.setValueAtTime(.12*s,n+u*.6),h.gain.exponentialRampToValueAtTime(8e-4,n+u+.15),h.connect(c);let g=this.filt("bandpass",520,3,h),x=this.filt("bandpass",1050,5,h),m=Yu(e+(f?-5:0));for(let d of[.997,1.004])this.osc("sawtooth",m*d,n,u+.15,g).connect(x)}break}case"uke":for(let[u,f]of[0,4,7].entries()){let g=o.createBufferSource();g.buffer=this.pluckB,g.playbackRate.value=Yu(e+(f===4&&this.minor?3:f))/this.pluckF,h=this.env(n+u*.012,.001,.17*s,.4,c),g.connect(h),g.start(n+u*.012,0,.5)}break;case"pluck":{let u=o.createBufferSource();u.buffer=this.pluckB,u.playbackRate.value=l/this.pluckF,h=this.env(n,.001,.24*s,.45,c),u.connect(h),u.start(n,0,.55);break}case"reed":{let u=r*$n;h=this.env(n,.012,.15*s,u+.06,c);let f=this.filt("lowpass",1500,2,h);this.osc("square",l,n,u+.06,f);break}case"brass":{let u=r*$n*.92;h=o.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.105*s,n+.025),h.gain.setValueAtTime(.085*s,n+Math.max(.04,u*.75)),h.gain.exponentialRampToValueAtTime(8e-4,n+u+.07),h.connect(c);let f=this.filt("lowpass",900,.8,h);f.frequency.setValueAtTime(700,n),f.frequency.linearRampToValueAtTime(2900,n+.045),f.frequency.linearRampToValueAtTime(1700,n+u);for(let g of[.996,1.004])this.osc("sawtooth",l*g,n,u+.06,f);break}case"bass":{h=this.env(n,.006,.36*s,r*$n+.05,c),this.osc("triangle",l,n,r*$n+.05,h);break}}}kick(t,e=1){let n=this.env(t,.002,.6*e,.2,this.music);this.osc("sine",130,t,.2,n,46,.09)}snare(t,e=1){this.noise(t,.11,.22*e,"highpass",1600,.7);let n=this.env(t,.001,.16*e,.07,this.music);this.osc("triangle",210,t,.07,n,150)}hat(t,e=1,n=.035){this.noise(t,n,.1*e,"highpass",7500,.7)}crash(t,e=1){this.noise(t,1.05,.2*e,"highpass",4200,.5)}clap(t,e=1){for(let n of[0,.011,.024])this.noise(t+n,.07,.16*e,"bandpass",1500,1.2)}tone(t,e){return cm[(t%8+8)%8][1][(e%3+3)%3]+12*Math.floor(e/3)}step(t,e){if(this.night){let f=(t%32+32)%32,g=Math.floor((t%128+128)%128/16);t%4===0&&this.note("glock",this.tone(g,[0,2,4,2,3,2,1,2][f/4]),e,.5,.8),t%16===0&&this.note("bell",this.tone(g,0)-12,e,.4,1.4);return}let n=(t%128+128)%128,s=n/16|0,r=n%16,a=r%4===0,l=n/4|0,o=this.level,[c,h]=cm[s],u=this.party;if(this.minor=s===4,a){let f=this.env(e,.001,.1,.05,this.music);this.osc("triangle",r%8?640:860,e,.05,f,420)}if(a){let f=this.line[l%8];if(f){let[g,x]=Qu[f],m=u?.85:1.15;for(let[d,p,y]of x){let S=this.tone(s,p);g==="tuba"&&(S-=12),g==="glock"&&(S-=0),g==="uke"&&(S=c+24),this.note(g,S,e+d*$n,m,y||.5)}}}if(o>=1&&r%8===0&&this.kick(e,.85),o>=2&&(r%8===4&&this.snare(e,.75),r>=12&&s%2&&o>=3&&this.snare(e,.22+(r-12)*.07)),o>=3&&r%8===0&&this.note("bass",c+(r===8?7:0)-(r===8&&c>41?12:0)+0,e,.9,.7),o>=4&&r%4===2)for(let f of h)this.note("pluck",f,e,.34);if(o>=5&&this.hat(e,r%4===2?1:.45),o>=6&&r%2===0&&this.note("glock",this.tone(s,[0,1,2,3,4,3,2,1][r/2]),e,.32),o>=7&&r%8===4&&this.clap(e,.6),t%2===0){let f=n/4;for(let[g,x,m]of Uv)g===f&&(u?(this.note("brass",x,e,1,m),this.note("bell",x+12,e,.42,m),u>1&&this.note("brass",this.harm(x,h),e,.6,m)):o>=5&&this.note("flute",x,e,.5,m))}u&&(n===0&&this.crash(e,.8),u>1&&n===64&&this.crash(e,.5),(r===14||r===15)&&this.snare(e,.3),r%8===4&&this.clap(e,.7),u>1&&a&&this.kick(e,.5))}harm(t,e){let n=t-4;for(let s of[0,12,24])for(let r of e)r+s<t-2&&r+s>=t-9&&(n=r+s);return n}get now(){return this.ctx.currentTime+.005}get bar(){return Math.floor(this.beat/4)}sfx(t,e=0,n=0){if(this.log&&this.log.push(t),!this.running)return;let s=this.now,r=this.fx,a=this;switch(t){case"pick":{a.combo=s-a.comboT<.9?a.combo+1:0,a.comboT=s,a.note("glock",a.tone(a.bar,a.combo%9),s,1.15,.4,r);let l=a.env(s,.001,.12,.05,r);a.osc("sine",500,s,.05,l,1300);break}case"drop":{let l=a.env(s,.002,.12,.08,r);a.osc("sine",520+e*60,s,.08,l,260);break}case"pop":{let l=a.env(s,.001,.28,.09,r);a.osc("sine",320,s,.09,l,980),a.noise(s,.03,.1,"bandpass",2400,1,r);break}case"boing":{a.note("boing",a.tone(a.bar,1+e),s,1.1,.5,r);break}case"join":{a.note("bell",a.tone(a.bar,3),s,1,.4,r),a.note("bell",a.tone(a.bar,4),s+.08,1,.4,r),a.note("bell",a.tone(a.bar,5),s+.16,1.1,.4,r),a.note("glock",a.tone(a.bar,6),s+.24,1,.4,r);break}case"voice":{let[l,o]=Qu[e]||Qu.cake;for(let[c,h,u]of o){let f=a.tone(a.bar,h);l==="tuba"&&(f-=12),l==="uke"&&(f=60),a.note(l,f,s+c*.3,1.5,u||.5,r)}break}case"munch":{a.noise(s,.05,.2,"bandpass",900+e*160,1.6,r,500);let l=a.env(s,.002,.2,.07,r);a.osc("sine",300+e*40,s,.07,l,190);break}case"note":{a.note("bell",a.tone(a.bar,2+e),s,1.6,.5,r),a.note("glock",a.tone(a.bar,2+e),s,.7,.5,r);break}case"giggle":{let l=420+e*38;for(let o=0;o<4;o++){let c=s+o*.095,h=a.env(c,.012,.2,.065,r),u=a.filt("bandpass",950,4,h),f=a.filt("bandpass",2600,6,h);a.osc("sawtooth",l*(1.16-o*.05),c,.075,u,l*(1.02-o*.05)).connect(f)}break}case"magic":{for(let l=0;l<10;l++)a.note("glock",a.tone(a.bar,l),s+l*.035,.55,.4,r);a.noise(s,.5,.05,"bandpass",3e3,2,r,9e3);break}case"burst":{a.noise(s,.16,.24,"lowpass",1400,.7,r,300);for(let l=0;l<6;l++)a.note("marimba",a.tone(a.bar,l),s+l*.03,.5,.3,r);break}case"knock":{for(let l of[0,.13]){let o=a.env(s+l,.001,.5,.09,r);a.osc("triangle",190-e*0,s+l,.09,o,110),a.noise(s+l,.03,.2,"lowpass",1100,1,r)}break}case"inside":{for(let l of[0,.17,.34]){let o=a.env(s+l,.002,.2,.08,r);a.osc("sine",150,s+l,.08,o,95)}break}case"door":{let l=a.env(s,.08,.1,.7,r),o=a.filt("bandpass",700,3,l);a.osc("sawtooth",90,s,.75,o,210);for(let c=0;c<14;c++)a.note(c%2?"glock":"bell",a.tone(a.bar,c%12),s+.15+c*.045,.8,.4,r);a.crash(s+.3,1);break}case"whoosh":{a.noise(s,.32,.12,"bandpass",500,1.2,r,2600);break}case"splat":{let l=a.env(s,.002,.3,.13,r);a.osc("sine",380,s,.13,l,130),a.noise(s,.07,.16,"lowpass",1500,1,r),a.note("marimba",a.tone(a.bar,e%9),s,.9,.3,r);break}case"boom":{let l=a.env(s,.003,.42,.4,r);a.osc("sine",120,s,.4,l,38),a.noise(s,.45,.14,"lowpass",1800,.6,r,260);for(let o=0;o<5;o++)a.note("glock",a.tone(a.bar,4+o),s+.1+o*.06,.35,.3,r);break}case"blow":{a.noise(s,.3,.22,"bandpass",1500,.7,r,500),a.note("bell",a.tone(a.bar,3+e),s+.16,1.4,.5,r),a.note("bell",a.tone(a.bar,5+e),s+.26,1.4,.5,r);break}case"neigh":{let l=a.env(s,.03,.16,.55,r),o=a.filt("bandpass",1700,1.5,l),c=a.osc("sawtooth",900,s,.58,o,520),h=a.ctx.createOscillator(),u=a.ctx.createGain();h.frequency.value=15,u.gain.value=110,h.connect(u),u.connect(c.frequency),h.start(s),h.stop(s+.6);break}case"cheer":{for(let l=0;l<26;l++)a.noise(s+Math.random()*1.3,.05,.07*(1-l/40),"bandpass",1e3+Math.random()*1200,1.4,r);for(let l=0;l<5;l++){let o=330+l*70,c=s+l*.03,h=a.env(c,.07,.07,.55,r),u=a.filt("bandpass",1e3,3,h);a.osc("sawtooth",o,c,.6,u,o*1.5,.2)}break}case"fan":{[[0,67],[.25,67],[.5,72],[.5,64],[1,76],[1,67],[1.5,79],[1.5,72]].forEach(([l,o])=>a.note("brass",o,s+l*$n,1.5,.5,r)),a.crash(s+1.5*$n,1);break}case"plank":{a.note("marimba",a.tone(a.bar,[0,2,4,3,5,4,2,1][(e%8+8)%8]),s,1.2,.3,r);break}case"lamp":{a.note("bell",a.tone(a.bar,Math.max(0,8-e)),s,.9,.8,r);let l=a.env(s,.001,.12,.05,r);a.osc("sine",700,s,.05,l,380);break}case"splash":{a.noise(s,.22,.16,"lowpass",1500,.8,r,420);let l=a.env(s,.004,.2,.16,r);a.osc("sine",260,s,.16,l,620);break}case"land":{let l=a.env(s,.001,.12,.06,r);a.osc("sine",200,s,.06,l,90);break}case"moon":{[9,7,5,7,4,2,0].forEach((l,o)=>{a.note("glock",a.tone(a.bar,l),s+o*.26,.8,.7,r),o%2===0&&a.note("bell",a.tone(a.bar,l)-12,s+o*.26,.7,.9,r)});break}}}};var ur=class{constructor(t){Object.assign(this,{rig:t,key:t.key,kind:t.kind,st:"off",x:0,y:0,z:0,tx:0,tz:0,yaw:0,tyaw:.5,jy:0,jv:0,sq:0,sqv:0,spin:0,ty:0,tv:0,tr:0,blink:z(1,4),happy:0,sing:0,arm:0,armT:0,act:null,press:0,scale:1,tscale:1,swing:0,sv:0,off:z(0,1),popT:0,slot:-1,ground:0,phase:z(rt)})}get h(){return this.rig.h*this.scale}jump(t=5,e=0){this.jy>.5||(this.jv=Math.max(this.jv,t),this.jy<=0&&(this.jy=.001,this.sqv+=1.6),e&&(this.spin+=e),this.tv=Math.max(this.tv,t*.55),this.happy=Math.max(this.happy,.5))}squash(t){this.sqv-=t}do(t,e=1){this.act||(this.act={type:t,t:0,d:e})}update(t,e,n,s,r){let a=this.rig,l=(e%1+1)%1,o=Math.floor(e),c=this.st==="hold"||this.st==="arc",h=0,u=0,f=0,g=0,x=0,m=0,d=0,p=0,y=0;if(!c){if(n===0)h=Math.abs(Math.sin(l*rt))*.07,f=Math.sin(e*Math.PI)*.075,u=-Math.cos(l*rt*2)*.018,x=.12+Math.sin(e*Math.PI)*.1;else{let C=[0,.2,.27,.32,.4][n];if(l<.2)u=-Math.sin(l/.2*Math.PI)*.13;else{let L=(l-.2)/.8;h=C*4*L*(1-L),u=.055*Math.sin(L*Math.PI)}let D=r*.2*.5;g=l<.2?ut(D,-D,l/.2):ut(-D,D,Ue(0,1,(l-.2)/(1-.2))),g*=s,f=n>1?Math.sin(e*Math.PI)*.09:Math.sin(e*Math.PI)*.045,x=n===1?.25+h:n===2?o%2?.3:.75:n===3?o%4===3?1:.55:o%4<2?.95:.45}a.pogo&&(h*=1.35)}if((this.jv||this.jy>0)&&(this.jv-=21*t,this.jy+=this.jv*t,this.jy<=0&&(this.sqv-=ct(-this.jv*.42,0,3.2),this.jy=0,this.jv=0,this.landed=!0)),this.sqv+=(-this.sq*210-this.sqv*13)*t,this.sq=ct(this.sq+this.sqv*t,-.42,.42),this.press=re(this.press,this.held?1:0,16,t),this.act){let M=this.act;M.t+=t/M.d;let C=M.t,D=Math.sin(ct(C)*Math.PI),L=Ue(0,1,C);M.type==="roll"?m=-L*rt:M.type==="flip"?(y=0,m=L*rt):M.type==="top"?y=L*rt*3:M.type==="tall"?(d=Math.sin(C*Math.PI)*.42+Math.sin(C*30)*.03*(1-C),y=L*rt):M.type==="wobble"?(p=Math.sin(C*34)*.24*(1-C),d=Math.sin(C*26)*.13*(1-C)):M.type==="puff"&&(d=-0,this.puff=D*.28),x=1,C>=1&&(this.act=null,this.puff=0)}let S=this.spin*(1-Math.exp(-7*t));this.spin-=S,this.spun=(this.spun||0)+S,this.spin<.01&&(this.spin=0,this.spun=0),this.yaw=re(this.yaw,this.tyaw,7,t),this.scale=re(this.scale,this.tscale,6,t);let b=this.sq+u+d-this.press*.24,P=Math.max(.35,1+b),E=Math.max(.5,1-b*.55)*(1+(this.puff||0)),v=a.root;if(v.position.set(this.x+g*this.scale,this.y+this.ground+(h+this.jy)*this.scale,this.z),v.rotation.set(0,this.yaw+(this.spun||0)+y,0),v.scale.setScalar(this.scale),a.sq.scale.set(E,P,E),this.sv+=(-this.swing*90-this.sv*7)*t,this.swing+=this.sv*t,a.sq.rotation.z=f+p+this.swing,a.sq.rotation.x=0,a.sq.position.set(0,0,0),m){let M=a.h*.45;this.act&&this.act.type==="roll"?(a.sq.rotation.z=m,a.sq.position.set(-Math.sin(-m)*M*1,M-Math.cos(m)*M,0),a.sq.position.x=Math.sin(m)*M):(a.sq.rotation.x=-m,a.sq.position.set(0,M-Math.cos(m)*M,Math.sin(m)*M))}if(a.top&&(this.tv-=17*t,this.ty+=this.tv*t,this.ty<0&&(this.ty=0,this.tv=this.tv<-1.4?-this.tv*.36:0),this.tr=this.ty>.02?this.tr+t*7:re(this.tr%rt,0,12,t),a.top.position.y=a.topY+this.ty,a.top.rotation.y=this.tr,a.top.rotation.z=Math.sin(this.tr)*Math.min(.5,this.ty)),a.aL){this.sing=Math.max(0,this.sing-t);let M=c||this.sing>0||this.jy>.25?1:Math.max(x,this.armT);this.arm=re(this.arm,M,14,t);let C=this.wave||c?Math.sin(e*rt*1.5)*.28:0,D=this.arm;a.aL.rotation.z=-(.42+2.05*D+C),a.wand||(a.aR.rotation.z=.42+2.05*D-C);let L=n===0?Math.sin(e*Math.PI*2)*.5*s:0;a.aL.rotation.x=-L,a.wand||(a.aR.rotation.x=L)}for(let M=0;M<a.feet.length;M++){let C=a.feet[M],D=M?1:-1,L=h+this.jy,U=0,k=0;if(c)U=-.02,k=Math.sin(e*rt*2+M*Math.PI)*.12;else if(n===0){let q=Math.sin(l*rt+(M?Math.PI:0));U=Math.max(0,q)*.1,k=Math.cos(l*rt+(M?Math.PI:0))*.1*s}else k=L>.03?D*Math.sin(l*Math.PI)*.09:0,U=-Math.min(.05,L*.2);C.position.set(C.userData.x*(1+this.press*.25),.13+U*1,.04+k),C.rotation.x=-k*2}if(m)for(let M of a.feet)M.visible=!1;else for(let M of a.feet)M.visible=!0;this.happy=Math.max(0,this.happy-t),this.blink-=t;let R=this.happy>0||this.press>.3||!!this.act;a.eyes.visible=!R,a.happy.visible=R,a.eyes.scale.y=this.blink<.12?Math.max(.08,Math.abs(this.blink-.06)/.06):1,this.blink<0&&(this.blink=z(1.8,5));let w=this.sing>0||R||c;a.open.visible=w,a.key!=="pony"&&(a.smile.visible=!w)}};var Fv=.27,Ku=.5,hm="#3b1622",Pi=new pn,Ov=new Ft;function Zu(i,t){for(let e of[-1,1])i.add(st(.085,.05,.1,8,5),"#e6dcdc",{at:[e*.1,.045,.05],rough:.5}),i.add(st(.052,.07,.052,7,5),"#ffffff",{at:[e*t,.24,.03],rot:[0,0,-e*.7],rough:.45});return i}function zv(){let i=Zu(new ht().add(de([[0,.03],[.2,.03],[.245,.09],[.215,.28],[.13,.44],[0,.5]],16,2),"#ffffff",{rough:.5,glow:.1}),.25);for(let s=0;s<9;s++){let r=s*2.4+2.2,a=.16+s%4*.08,l=ut(.24,.13,ct((a-.1)/.36));Math.cos(r)>.55||i.add(st(.018,.018,.018,5,3),"#ffffff",{at:[Math.sin(r)*l,a,Math.cos(r)*l],glow:.5})}let t=Zu(new ht().add(de([[0,.03],[.17,.03],[.235,.08],[.232,.34],[.18,.42],[0,.43]],16,2),"#fffaf4",{rough:.8,glow:.1}),.26),e=[];for(let s=0;s<16;s++){let r=1-(s+.5)/8,a=s*2.39996,l=Math.sqrt(1-r*r);e.push([Math.cos(a)*l,r,Math.sin(a)*l])}let n=Zu(new ht().add(We(20,13,(s,r)=>{let a=s*rt,l=r*Math.PI,o=[Math.sin(l)*Math.sin(a),Math.cos(l),Math.sin(l)*Math.cos(a)],c=0;for(let u of e)c=Math.max(c,o[0]*u[0]+o[1]*u[1]+o[2]*u[2]);let h=.2*(1+.24*Ue(.86,1,c)*(1-.85*Ue(.6,.95,o[2])));return[o[0]*h,.265+o[1]*h,o[2]*h*.98]},!0),"#ffffff",{rough:.35,glow:.1}),.24);return[i,t,n].map(s=>s.build())}function Bv(){let i=()=>{let n=new ht;for(let s of[-1,1])n.add(st(.036,.022,.012,8,4),"#ff7d9b",{at:[s*.15,.2,.185],rot:[0,s*.7,0],rough:.9,glow:.16});return n},t=i(),e=i();for(let n of[-1,1])t.add(st(.03,.043,.02,8,6),hm,{at:[n*.082,.262,.213],rough:.16}),t.add(st(.011,.013,.008,6,4),"#ffffff",{at:[n*.082+.008,.279,.231],glow:.9}),e.add(Wt(s=>[n*.082+(s-.5)*.075,.25+(1-(2*s-1)**2)*.032,.224],6,.0095,5),hm,{rough:.3});t.add(Wt(n=>[(n-.5)*.07,.205-(1-(2*n-1)**2)*.02,.236],6,.008,5),"#7a2438",{rough:.3});{let n=We(12,4,(s,r)=>{let a=s*2-1;return[a*.05,.217-r*.04*Math.sqrt(Math.max(0,1-a*a)),.231+.012*(1-a*a)*Math.sin(r*Math.PI)-Math.abs(a)*.008]});e.add(n.n[62]<0?pi(n):n,"#8f1f3c",{rough:.5}),e.add(st(.021,.009,.008,8,4),"#ff7f98",{at:[0,.188,.238],rough:.5})}return[t.build(),e.build()]}var kv=()=>{let i=new ht().add(oi(.3,.1,22,8),(e,n,s)=>s>-.01?"#ff9cc6":"#eab16a",{rot:[-Math.PI/2,0,0],rough:.3}),t=["#fff07a","#7fdcff","#ffffff","#c9a2ff"];for(let e=0;e<12;e++){let n=e/12*rt;i.add(st(.03,.012,.012,5,3),t[e%4],{at:[Math.sin(n)*.3,.1,Math.cos(n)*.3],rot:[0,n*3,0]})}return i.build()},Vv=i=>{let t=0,e=.5;for(;i;)t+=e*(i&1),i>>=1,e/=2;return t};function fm(i,t,e,n,s=3){let r=i%s;return[ut(t,e,Vv(i+1)),ut(1.42,n,r/(s-1))+Math.sin(i*7.3)*.07]}var Gv=.6;function dm(i,t,e,n=()=>0){let s=[];for(let l=0;l<30;l++)for(let o=0;o<34;o++){let c=(o-17+l%2*.5)*.58,h=-5.6+l*.5;if(Math.hypot(c,h)>8.9||h>6.45||((c-.3)/6.75)**2+((h-.9)/4.75)**2<1||Math.abs(c)<2.1&&h<0||e.some(f=>Math.hypot(c-f[0],h-f[1])<f[2]))continue;let u=n(c+t,h);u<.97&&s.push([c+t,h,1e9,(1-Gv*u)**2])}let r=[],a=s.length?s[0]:[t,6,0];for(;r.length<i&&s.length;){r.push(a);let l=0,o=0;for(let c=0;c<s.length;c++){let h=s[c];h[2]=Math.min(h[2],(h[0]-a[0])**2+((h[1]-a[1])*.62)**2),h[2]*h[3]>l&&(l=h[2]*h[3],o=c)}if(a=s[o],l<.01)break}return r}var um=.62,fr=104,Ju=52,Hv=-36,Wv=-16,Hc=class{constructor(t){this.max=t,this.list=[],this.spots=null,this.spread=!0,this.point=[0,0],this.pairs=0,this.head=new Int16Array(fr*Ju),this.next=new Int16Array(t),this.t=0;let e=(n,s,r)=>{let a=new An(n,De,s);return a.castShadow=r,a.receiveShadow=!1,a.frustumCulled=!1,a.count=0,a.instanceMatrix.setUsage(xs),a};this.body=zv().map(n=>{let s=e(n,t,!0);return s.setColorAt(0,Ov.set("#fff")),s}),this.face=Bv().map(n=>e(n,t,!1)),this.ring=e(kv(),t+4,!1),this.rings=0,this.meshes=[...this.body,...this.face,this.ring]}get n(){return this.list.length}add(t,e,n,s,r){if(this.list.length>=this.max)return null;let a=this.list.length,l={i:a,s:a%3,x:t,y:e,z:n,vx:0,vz:0,tx:t,tz:n,jy:0,jv:0,sq:0,sv:0,yaw:0,spin:0,joy:0,blink:z(1,4),ph:z(.16),sc:z(.92,1.12),c:new Ft(s),a:null,vis:!0,wet:0};return r&&this.arc(l,r),this.list.push(l),l}arc(t,e){t.a={t:-(e.delay||0),d:e.d||.9,fx:t.x,fy:t.y,fz:t.z,tx:e.x,ty:e.y||0,tz:e.z,h:e.h||2.2,done:e.done,live:e.live,to:e.to},e.delay&&(t.vis=!e.hideFirst)}jump(t,e=4){t.a||t.jy>.4||(t.jv=Math.max(t.jv,e),t.jy=Math.max(t.jy,.001),t.joy=Math.max(t.joy,.9),t.sv+=1.2)}clear(){this.list.length=0,this.spots=null}settle(t){this.spots=t;let e=t.map((n,s)=>s);for(let n of this.list){let s=1e9,r=0;for(let l=0;l<e.length;l++){let o=t[e[l]],c=(o[0]-n.x)**2+(o[1]-n.z)**2;c<s&&(s=c,r=l)}let a=t[e.length?e.splice(r,1)[0]:0];n.tx=a[0],n.tz=a[1]}}step(t,e,n){let s=this.list,r=s.length,a=this.head,l=this.next;this.t+=t,this.pairs=0;for(let o of s){if(o.a){let y=o.a;if(y.t+=t,y.t>0){o.vis=!0;let S=ct(y.t/y.d);y.live&&(y.tx=o.tx,y.tz=o.tz,y.ty=n.floor(o.tx,o.tz)),y.to&&([y.tx,y.ty,y.tz]=y.to()),o.x=ut(y.fx,y.tx,S),o.z=ut(y.fz,y.tz,S),o.y=ut(y.fy,y.ty,S)+Math.sin(S*Math.PI)*y.h,o.spin=Math.sin(S*rt)*.8*(o.i%2?1:-1),o.joy=.5,S>=1&&(o.a=null,o.spin=0,o.y=y.ty,o.sv-=3,o.vx=o.vz=0,y.done&&y.done(o))}continue}if(o.home)continue;let c=this.spread?o.tx:this.point[0],h=this.spread?o.tz:this.point[1],u=c-o.x,f=h-o.z,g=Math.hypot(u,f),x=Math.min(g*4.2,n.speed),m=1-Math.exp(-9*t),d=g>.01?u/g:0,p=g>.01?f/g:0;o.vx+=(d*x-o.vx)*m,o.vz+=(p*x-o.vz)*m,o.x+=o.vx*t,o.z+=o.vz*t,o.go=g>.7}for(let o=0;o<2;o++){a.fill(-1);for(let c=0;c<r;c++){let h=s[c];if(h.off=h.a||h.home,h.off)continue;let u=ct((h.x-Hv)/um|0,0,fr-1)+fr*ct((h.z-Wv)/um|0,0,Ju-1);h.cell=u,l[c]=a[u],a[u]=c}for(let c=0;c<r;c++){let h=s[c];if(h.off)continue;let u=h.cell%fr,f=h.cell/fr|0;for(let g=Math.max(0,f-1);g<=Math.min(Ju-1,f+1);g++)for(let x=Math.max(0,u-1);x<=Math.min(fr-1,u+1);x++)for(let m=a[g*fr+x];m>=0;m=l[m]){if(m<=c)continue;this.pairs++;let d=s[m],p=d.x-h.x,y=d.z-h.z,S=p*p+y*y;if(S>=.2916)continue;S<1e-6&&(p=Math.sin(c*12.9+m)*.01,y=Math.cos(c*7.7+m)*.01,S=p*p+y*y);let b=Math.sqrt(S),P=(.54-b)*.3/b;h.x-=p*P,h.z-=y*P,d.x+=p*P,d.z+=y*P}for(let g of n.blocks){let x=h.x-g[0],m=h.z-g[1],d=g[2]+Fv,p=x*x+m*m;if(p<d*d){let y=Math.sqrt(p)||.01,S=(d-y)/y*.5;h.x+=x*S,h.z+=m*S}}}}for(let o of s){!o.a&&!o.home&&(o.y=re(o.y,n.floor(o.x,o.z),16,t)),(o.jv||o.jy>0)&&(o.jv-=20*t,o.jy+=o.jv*t,o.jy<=0&&(o.sv-=ct(-o.jv*.4,0,2.6),o.jy=0,o.jv=0)),o.sv+=(-o.sq*210-o.sv*13)*t,o.sq=ct(o.sq+o.sv*t,-.4,.4),o.joy=Math.max(0,o.joy-t),o.blink-=t,o.blink<0&&(o.blink=z(1.6,5));let c=!o.a&&!o.home&&n.wet?n.wet(o.x,o.z):0;o.wet=re(o.wet,c,9,t),o.yaw=re(o.yaw,o.go&&!o.a&&Math.abs(o.vx)+Math.abs(o.vz)>1.6?Math.atan2(o.vx,o.vz)*.55:n.face(o),6,t)}}float(t,e,n,s,r=0){this.rings>=this.max+4||(Pi.position.set(t,e,n),Pi.rotation.set(Math.sin(this.t*2+t)*.06,0,Math.sin(this.t*1.7+n)*.06),Pi.scale.set(s*(1+r),s,s*(1+r)),Pi.updateMatrix(),this.ring.setMatrixAt(this.rings++,Pi.matrix))}draw(t,e){let n=[0,0,0],s=[0,0],r=.92;for(let a of this.list){if(!a.vis)continue;let l=((t+a.ph)%1+1)%1,o=l<.2,c=o?0:(l-.2)/.8,h=1-a.wet,u=a.a||a.home?0:e*4*c*(1-c)*h,f=a.a?.12:o?-Math.sin(l/.2*Math.PI)*.13:.05*Math.sin(c*Math.PI),g=a.sc*r*(a.size??1),x=Math.max(.4,1+a.sq+f*h),m=1-(x-1)*.5,d=a.wet*(.07+Math.sin(this.t*2.4+a.i)*.035);Pi.position.set(a.x,a.y+u+a.jy+d,a.z),Pi.rotation.set(0,a.yaw+a.spin,Math.sin(t*Math.PI+a.ph*9)*.09*(a.home?.5:1)),Pi.scale.set(g*m,g*x,g*m),Pi.updateMatrix();let p=this.body[a.s];p.setMatrixAt(n[a.s],Pi.matrix),p.setColorAt(n[a.s]++,a.c);let y=a.joy>0||a.blink<.13||a.asleep?1:0;a.fj=y,a.fi=s[y],this.face[y].setMatrixAt(s[y]++,Pi.matrix),a.wet>.05&&a.jy<.3&&this.float(a.x,.1+d,a.z,.55+.45*a.wet)}this.body.forEach((a,l)=>{a.count=n[l],a.visible=n[l]>0,n[l]&&(a.instanceMatrix.needsUpdate=!0,a.instanceColor.needsUpdate=!0)}),this.face.forEach((a,l)=>{a.count=s[l],a.visible=s[l]>0,s[l]&&(a.instanceMatrix.needsUpdate=!0)}),this.ring.count=this.rings,this.ring.visible=this.rings>0,this.rings&&(this.ring.instanceMatrix.needsUpdate=!0)}};var dr="#fff7ec",Wc="#ffc62e",tf=(i,t,e,n=0)=>{let s=new ht;s.add(Pe(t+.5,.3,e+.5,.13,3),(r,a)=>Zt("#c98a48","#eebf7f",ct(a*3+.5)),{at:[0,.13,.1],rough:.85}),s.add(Pe(t,.3,e,.12,3),"#fff1de",{at:[0,.36,.05],rough:.7});for(let r=0;r<9;r++)s.add(st(.07,.05,.05,8,5),On[r*2%7],{at:[(r-4)*t/9,.3,e/2+.07],rough:.3});{let r=s.mesh();r.position.y=n,i.add(r)}},Xv=.5,$u=.76,qv=.82,Yv=[["#ff9dc0","#ffd3e2",5],["#8fd3f7","#d3efff",2],["#c3a4f4","#e6d8ff",4]];function pm(i){let[t,e,n]=Yv[i%3],s=new _e,r=new _e,a=new ht,l=wn(31+i);s.add(r);let o=(d,p)=>Zt("#dd9a4e","#f7cd8c",ct(p*.45+.5)),c=.9,h=.85,u=new Nn;u.moveTo(-1.2,0),u.lineTo(-1.2,1.55),u.lineTo(0,2.55),u.lineTo(1.2,1.55),u.lineTo(1.2,0),u.lineTo(.42,0),u.lineTo(.42,.78),u.absarc(0,.78,.42,0,Math.PI,!1),u.lineTo(-.42,0),u.closePath(),a.add(Wn(u,.16,.06,14,3),o,{at:[0,.06,h-.1],rough:.85}),a.add(Pe(2.4,1.6,1.5,.1,2),o,{at:[0,.82,-.05],scale:[1,1,.62],rough:.85}),a.add(Pe(.95,1.3,.06,.02,1),"#ffeab0",{at:[0,.68,h-.24],glow:.7}),a.add(cn(.3,.25),t,{at:[0,.82,h-.19],glow:.3});for(let d of[-1,1]){a.add(Pe(1.98,.2,2.05,.09,3),(p,y,S)=>Zt(t,e,ct(y*3+.2)),{at:[d*.74,2.2,0],rot:[0,0,-d*.695],rough:.35});for(let p=0;p<7;p++){let y=(p+.5)/7,S=d*y*1.46,b=2.83-y*1.24,P=.1+l()*.16;a.add(Wt(E=>[0,-P*E,0],2,.085,8),dr,{at:[S,b-.02,1.05],rough:.4})}for(let p=0;p<9;p++){let y=.2+l()*1.5,S=-.8+l()*1.6,b=d*(y*.768-.02),P=2.95-y*.64;a.add(st(.075,.055,.075,8,5),On[(p*3+i)%7],{at:[b,P-.06,S],rough:.3})}a.add(oi(.24,.055,20,6),dr,{at:[d*.8,1.02,h+.06],rough:.5}),a.add(st(.21,.21,.03,16,6),"#ffd95e",{at:[d*.8,1.02,h+.04],glow:.7,rough:.3}),a.add(Pe(.045,.42,.03,.012,1),dr,{at:[d*.8,1.02,h+.075]}),a.add(Pe(.42,.045,.03,.012,1),dr,{at:[d*.8,1.02,h+.075]});for(let p=0;p<4;p++)a.add(st(.1,.09,.1,9,6),dr,{at:[d*(.56+p*.21),.1,h+.08],rough:.5});a.add(Wt(p=>[d*.56,.1+p*.62,h+.08],1,.05,7),dr,{rough:.4})}for(let d=0;d<=8;d++){let p=d/8*Math.PI;a.add(st(.075,.075,.07,8,6),dr,{at:[Math.cos(p)*.53,.84+Math.sin(p)*.53,h+.08],rough:.45})}a.add(n===5?cn(.36,.25):li(.22,.4,.58),n===5?"#ff5f8f":Wc,{at:[0,1.93,h+.1],rough:.2,glow:.1}),a.add(Wt(d=>[.92,2.1+d*.85,-.3],1,.13,12),"#fffaf4",{rough:.2}),a.add(Wt(d=>{let p=d*rt*2.5;return[.92+Math.cos(p)*.115,2.12+d*.8,-.3+Math.sin(p)*.115]},34,.04,5),"#ff6f8f",{rough:.2});let f=new _e;f.scale.setScalar(qv),r.add(f),f.add(a.mesh());let g=new Nn;g.moveTo(0,0),g.lineTo(0,.78),g.absarc(.4,.78,.4,Math.PI,0,!0),g.lineTo(.8,0),g.closePath();let x=new ht().add(Wn(g,.07,.025,12,2),(d,p)=>Zt("#7a3d1f","#a9633a",ct(p*.8)),{rough:.3});x.add(cn(.34,.25),t,{at:[.4,.82,.08],rough:.2,glow:.1}),x.add(st(.05,.05,.05,10,7),Wc,{at:[.68,.5,.08],rough:.2,glow:.15});let m=new _e;return m.add(x.mesh()),m.position.set(-.4,.08,h+.06),f.add(m),r.position.y=$u,tf(s,2.8,2.7),tf(s,2.45,2.1,$u-.51),{type:"house",up:$u,kind:n,color:Bs[n],root:s,sq:r,door:m,r:1.45,h:2.5,open:0,openT:0,rattle:0,s:0,sv:0}}var ea=i=>i===5||i===0?1:i===1?2:0;function Qv(){let i=(a,l="#ffffff")=>a.add(de([[0,.07],[.03,.05],[.055,0],[0,.01]],9,1),l,{at:[0,-.02,0],rough:.3}),t={rough:.12,glow:.1},e=(a,l,o,c)=>a.add(st(.05,.085,.02,8,5),"#ffffff",{at:[l,o,c],rot:[-.35,-.5,.35],glow:.8}),n=i(new ht().add(de([[0,.03],[.12,.1],[.3,.36],[.33,.56],[.24,.78],[.1,.87],[0,.88]],20,3),"#ffffff",t));e(n,-.15,.66,.25);let s=i(new ht().add(cn(.72,.3),"#ffffff",{at:[0,.43,0],...t}));e(s,-.17,.62,.2);let r=i(new ht().add(Wn(Oc(.36,.6),.14,.11,3,4),"#ffffff",{at:[0,.42,0],...t}));return e(r,-.1,.5,.19),[n,s,r].map(a=>a.build())}var Zv=new B(0,1,0),ju=new B,Jv=new Qn,Xn=new pn,Kv=new Ft,Xc=class{constructor(t){let e=n=>{let s=new An(n,De,t);return s.frustumCulled=!1,s.count=0,s.instanceMatrix.setUsage(xs),s};this.max=t,this.list=[],this.m=Qv().map(e),this.m.forEach(n=>{n.castShadow=!0,n.setColorAt(0,Kv.set("#fff"))}),this.str=e(new ht().add(Wt(n=>[0,n,0],1,.013,4),"#fff3e6",{rough:.6}).build()),this.meshes=[...this.m,this.str]}draw(t){let e=[0,0,0],n=0;for(let s of this.list){let r=ea(s.k),a=e[r]++;Xn.position.set(s.x,s.y,s.z),Xn.rotation.set(0,Math.sin(t*.8+s.ph)*.35,ct(-s.vx*.09,-.4,.4)+Math.sin(t*1.6+s.ph)*.05),Xn.scale.set(s.sc*(1+s.sq*.4),s.sc*(1-s.sq*.5),s.sc*(1+s.sq*.4)),Xn.updateMatrix(),this.m[r].setMatrixAt(a,Xn.matrix),this.m[r].setColorAt(a,s.c),ju.set(s.x-s.hx,s.y-s.hy,s.z-s.hz);let l=Math.max(.05,ju.length());Xn.position.set(s.hx,s.hy,s.hz),Xn.quaternion.copy(Jv.setFromUnitVectors(Zv,ju.multiplyScalar(1/l))),Xn.scale.set(s.sc,l,s.sc),Xn.updateMatrix(),this.str.setMatrixAt(n++,Xn.matrix)}this.m.forEach((s,r)=>{s.count=e[r],s.visible=e[r]>0,e[r]&&(s.instanceMatrix.needsUpdate=!0,s.instanceColor.needsUpdate=!0)}),this.str.count=n,this.str.visible=n>0,n&&(this.str.instanceMatrix.needsUpdate=!0)}};function mm(){let i=new _e,t=new _e,e=new ht;i.add(t),e.add(Pe(2.3,.86,.95,.1,3),(h,u)=>Zt("#f3a9c4","#ffd9e6",ct(u+.5)),{at:[0,.45,.1],rough:.6}),e.add(Pe(2.5,.13,1.12,.06,2),"#fff3df",{at:[0,.93,.12],rough:.5});for(let h=0;h<9;h++)e.add(Wt(u=>[0,-(.1+.07*Math.sin(h*2.2))*u,0],2,.09,8),"#fff3df",{at:[-1.12+h*.28,.92,.62],rough:.5});for(let h=0;h<3;h++)e.add(h===1?cn(.42,.25):li(.2,.4,.58),h===1?"#ff5f8f":Wc,{at:[(h-1)*.74,.42,.6],rough:.2,glow:.1});for(let h of[-1,1])e.add(Wt(u=>[h*1.12,.05+u*2.3,-.28],1,.075,10),"#fffaf4",{rough:.2}),e.add(Wt(u=>{let f=u*rt*6;return[h*1.12+Math.cos(f)*.066,.1+u*2.2,-.28+Math.sin(f)*.066]},60,.024,5),"#ff6f8f",{rough:.2});let n=We(56,6,(h,u)=>{let f=(h-.5)*2.9,g=u*1.2,x=Math.abs(Math.sin(h*Math.PI*7));return[f,2.56-(1-Math.cos(g))*.85-(u>.95?.09+.1*x:0),-.55+Math.sin(g)*1.5]}),s=h=>Math.floor((h/2.9+.5)*7)%2?"#fff7ec":"#ff8fb8";e.add(n,s,{rough:.45}),e.add(pi(n),h=>Zt(s(h),"#d9708f",.25),{rough:.8});let r=[[-1.32,2.25,0],[-1.05,2.5,5],[-1.5,2.62,1],[1.32,2.25,4],[1.05,2.5,6],[1.5,2.62,2]];for(let[h,u,f]of r){let g=On[f],x=[h,u,.12];ea(f)===1?e.add(cn(.52,.32),g,{at:x,rough:.12,glow:.1}):ea(f)===2?e.add(Wn(Oc(.27,.6),.1,.08,3,3),g,{at:x,rough:.12,glow:.1}):e.add(st(.24,.28,.24,16,11),g,{at:x,rough:.12,glow:.1}),e.add(st(.035,.06,.015,6,4),"#ffffff",{at:[h-.09,u+.1,.33],glow:.8}),e.add(Wt(m=>[ut(h,Math.sign(h)*1.12,m),ut(u-.26,1.5,m),.05-m*.3],4,.011,4),"#fff3e6")}t.add(e.mesh());let a=new _e,l=new ht,o=h=>.43-.05*((h-.5)/.5)**4;l.add(de([[0,0],[.33,0],[.42,.08],[.43,.5],[.41,.82],[.3,.95],[0,.97]],26,3),(h,u)=>Zt("#ffe1ea","#fffaf4",ct(u*1.6)),{rough:.8,glow:.08});for(let h of[-1,1])l.add(st(.1,.13,.1,10,8),"#fff3f0",{at:[h*.46,.36,.1],rot:[0,0,-h*.7],rough:.7});for(let h of[-1,1])l.add(st(.15,.1,.07,12,8),"#ff7fae",{at:[h*.13,1,.12],rot:[0,0,h*.35],rough:.3});l.add(st(.06,.06,.06,10,7),Wc,{at:[0,1,.16],rough:.2});let c=Fn(l,(h,u)=>Math.sqrt(Math.max(.01,o(u)**2-h*h)),{y:.62,dx:.15,s:1,my:.13,cx:.27});return a.add(l.mesh(),c.eyes,c.happy,c.smile,c.open),a.position.set(0,.78,-.18),a.scale.setScalar(.98),t.add(a),t.position.y=Xv*.7,tf(i,2.8,2),{type:"shop",root:i,sq:t,keeper:a,F:c,r:1.5,h:2.9,joy:0,ky:0,kv:0,s:0,sv:0}}var go=2.45,$v=.72,jn=3.7,pr=i=>i>-3&&i<3.5?0:(i>0?1-Math.cos((i-3.5)*.3):-(1-Math.cos((i+3)*.16)))*.9,ks=i=>{let t=Math.abs(i)/jn;return t>=1?0:$v*Math.cos(t*Math.PI/2)**2};function gm(){let i=new _e,t=new ht,e=d=>{let p=0;for(let y=1;y<d.n.length;y+=3)p+=d.n[y];return p<0?pi(d):d};t.add(e(We(10,60,(d,p)=>{let y=ut(16,-46,p**.9);return[(d-.5)*2*go+pr(y),.025,y]})),(d,p,y)=>{let S=Math.abs(d-pr(y))/go;return Zt(Zt("#ff9fc2","#ffc6da",.5+.5*Math.sin(y*.9+d*1.3)),"#ffeaf1",Ue(.72,1,S)*.8)},{rough:.18,glow:.1});for(let d of[-1,1])t.add(We(8,90,(p,y)=>{let S=ut(16,-46,y),b=p*Math.PI,P=.2+.045*Math.sin(S*5);return[pr(S)+d*(go+.06)+Math.cos(b)*P,Math.sin(b)*P*.8,S]}),"#fff4e4",{rough:.5});let n=t.mesh(De,!1,!0);n.frustumCulled=!1,i.add(n);let s=new ht,r=new Nn,a=26;r.moveTo(-jn,-.12);for(let d=0;d<=a;d++){let p=ut(-jn,jn,d/a);r.lineTo(p,ks(p)-.1)}r.lineTo(jn,-.12);for(let d=0;d<=a;d++){let p=ut(2.3,-2.3,d/a);r.lineTo(p,Math.max(-.1,.4*Math.cos(p/2.3*Math.PI/2)**.8-.06))}r.closePath(),s.add(Wn(r,2,.03,4,1),(d,p,y)=>Zt("#e2a35a","#f8d79c",ct(.5+.5*Math.sin(d*5)*1.4)),{rough:.8});let l=s.mesh(),o=new _e;o.add(l);let c=new ht;for(let d of[-1,1]){let p=y=>{let S=ut(-jn+.35,jn-.35,y);return[S,ks(S)+.34+.06*Math.sin(y*Math.PI),d*1.12]};c.add(Wt(p,34,.065,9),"#fffaf4",{rough:.2}),c.add(Wt(y=>{let S=p(y),b=y*rt*13;return[S[0],S[1]+Math.cos(b)*.056,S[2]+Math.sin(b)*.056]},200,.024,5),"#ff7f9f",{rough:.2});for(let y=0;y<7;y++){let S=ut(-jn+.35,jn-.35,y/6),b=ks(S);c.add(Wt(P=>[S,b-.08+P*.42,d*1.12],1,.05,7),"#fff1dc",{rough:.5}),c.add(de([[0,.22],[.08,.19],[.13,.04],[.11,0]],12,2),On[[5,1,2,4,6,0,5][y]],{at:[S,b+.36+.05*Math.sin(y/6*Math.PI),d*1.12],rough:.3,glow:.1})}}o.add(c.mesh()),i.add(o);let h=new ht().add(Pe(.34,.2,.3,.09,3),"#fffaf4",{rough:.8}).build(),u=new ht().add(de([[0,-.12],[.1,-.06],[.16,.05],[.1,.13],[0,.14]],12,2),"#ff4d6d",{rot:[1.2,0,0],rough:.2}).build(),f=new ht().add(st(.12,.012,.42,10,4),"#fff0f5",{glow:.15}).build(),g=(d,p)=>{let y=new An(d,De,p);return y.frustumCulled=!1,y.receiveShadow=!0,y.instanceMatrix.setUsage(xs),i.add(y),y},x=wn(77),m=[g(h,7),g(u,6),g(f,26)].map((d,p)=>({m:d,a:Array.from({length:d.count},(y,S)=>({z:ut(12,-30,(S+x()*.7)/d.count),o:(x()-.5)*2*(p===2?2:1.75),r:x()*rt,v:p===2?1.5:1,p:x()*rt}))}));return{type:"river",root:i,river:n,bridge:o,fl:m,x:0,flow(d,p){for(let{m:y,a:S}of m)S.forEach((b,P)=>{b.z+=b.v*d*1.1,b.z>13&&(b.z-=44);let E=y===m[2].m;Xn.position.set(pr(b.z)+b.o,E?.035:.05+Math.sin(p*2+b.p)*.03,b.z),Xn.rotation.set(E?0:Math.sin(p*1.3+b.p)*.15,E?0:b.r+p*.2,0),Xn.scale.setScalar(E?.8+.3*Math.sin(b.p+p):1),Xn.updateMatrix(),y.setMatrixAt(P,Xn.matrix)}),y.instanceMatrix.needsUpdate=!0}}}var ef=(i,t)=>Ue(go+.35,go-.15,Math.abs(i-pr(t)));var qn=1.15,Vs=8,Vt=-4.4,ff=[-2.5,3.35],Mn=7,gr=document.getElementById("c"),zn=new Lc({canvas:gr,antialias:!0,powerPreference:"high-performance"}),ge=new er,mi=Wp(zn,ge),qe=new Vn(30,4/3,.5,400),Q=new Gc,Ve=new B,Ie=new B,me=new pn,hi=new Ft,ui=new Ja,Hs=new xt,mn=1,on=1,vs=1,_={phase:"march",t:0,run:1,S:0,round:0,near:0,lane:[],line:[],pool:[],hidden:[],idle:0,touched:!1,knocks:0,arrive:0,shots:0,bloom:0,time:0,got:0,mood:"day",nextAmb:1,title:1,last:-1,camP:0,zoom:0,shake:0,moon:0},Rm=i=>.42*Math.sin(i*.19)+.2*Math.sin(i*.37+2),vn=i=>{let t=Rm(i+_.S);return oe.on&&(t+=(oe.zc-t)*(1-Ue(jn,jn+4,Math.abs(i-oe.x)))),t*(1-_.arrive)},nn=i=>oe.on?ks(i-oe.x)*(1-_.arrive):0,Yc=i=>-qn*(i+1),wo=Hp(),rf=$p(wo);ge.add(rf);var _t=new ur(qp()),Dt=new ur(Yp()),Z=nm();Z.x=0;Z.z=0;Z.sqv=0;Z.s=0;Z.yaw=0;Z.scale=1;ge.add(_t.rig.root,Dt.rig.root,Z.root);_t.st=Dt.st="on";Dt.tyaw=Dt.yaw=1.12;_t.tyaw=_t.yaw=.42;_t.x=_t.tx=.4;var Qc=["#ff78b0","#5cc3f5","#a583f7","#ffb92e","#5fd0a8","#ff6b6b"],ia=0,Cm=new Ft(Qc[0]),is={},Pm=i=>{if(!is[i]){let t=is[i]=new ur(Xp(i));t.rig.root.visible=!1,ge.add(t.rig.root)}return is[i]},ci=new An(Kp(),De,30);ci.castShadow=!1;ci.receiveShadow=!0;ci.frustumCulled=!1;ge.add(ci);var Im=["#ffa9c9","#ffe2a4","#fff3e2","#ffc58f"].map(i=>new Ft(i)),Zc=new Float32Array(64),_o=new Float32Array(64),Lm=i=>(Math.round((i+_.S)/qn)%64+64)%64;for(let i=0;i<30;i++)ci.setColorAt(i,Im[0]);var df=160,Ws=new An(tm(),De,df),pf=[];Ws.frustumCulled=!1;Ws.receiveShadow=!0;ge.add(Ws);for(let i=0;i<df;i++)pf.push({x:z(-20,14),z:i%3?z(-15,-1.5):z(1.5,6.5),a:z(rt),s:z(.7,1.2)}),Ws.setColorAt(i,hi.set(En(["#ff8fb8","#ffffff","#ffd23c","#7fd0ff","#c9a2ff","#ffffff"])));var af=[["#ff9cc8","#ffe07a"],["#ffffff","#ffc62e"],["#c7b0ff","#fff0a8"]].map(([i,t])=>{let e=new An(jp(i,t),De,20);return e.frustumCulled=!1,e.castShadow=!0,ge.add(e),e}),gi=[],Dm=i=>i%5<3?z(3.3,10.4):z(-5.5,-3),Nm=i=>i%3?z(-15,-1.5):z(1.5,10.4);for(let i=0;i<60;i++)gi.push({k:i%3,i:i/3|0,x:z(-19,13),z:Dm(i),b:0,t:0,v:0,w:z(rt),s:z(.85,1.25)});var Ui=[];[()=>kc("#ffcfe4","#f58dbb",3),()=>po("#ff7fb5","#fff6fa"),()=>Wu(),()=>Vc(4),()=>kc("#d8f5b0","#86c964",5),()=>po("#5cc6f2","#f2fbff",1.6),()=>Wu("#58c9a0"),()=>Vc(9),()=>kc("#e6d6ff","#a98be8",11),()=>po("#ffc02e","#fff9e8",2.3),()=>Vc(13),()=>po("#a97bf5","#f8f2ff",1.8)].forEach((t,e)=>{let n=t();ge.add(n),Ui.push({m:n,i:e,ty:n.name,x:-16+e*3.1,z:e%3===1?z(-6,-4.4):z(-11,-5.5),sq:0,sv:0,r:[1.5,1,.8,.9][e%4],y:[2.4,2.6,1.6,.6][e%4],s:z(.9,1.2),k:e%7,cd:0})});var aa=[],To=(i,t,e,n,s,r)=>(i.position.set(t,e,n),i.scale.setScalar(s),ge.add(i),aa.push({m:i,x:t,par:r,z:n,y:e,s,sq:0,sv:0}),i);To(mo("#c9f2b2","#8fdca0",34,9,5,wo),-30,-2.5,-62,1,.1);To(mo("#ffdcea","#ffb3d0",30,8,7,wo),34,-2.6,-66,1,.1);To(mo("#e6fbc8","#a6e59c",26,6,9,wo),6,-2.4,-50,1,.12);To(Xu("#ffe3ef","#ff9fc9","#6d2f14"),-18.5,-.4,-44,1.35,.14);To(Xu("#d9f7e4","#8fdcb8","#b0305c"),-40,-.4,-58,1.9,.1);var Xs=[[-20,17,0],[-4,21,1],[14,19,2],[-34,23,3],[28,24,4]].map(([i,t,e])=>{let n=qu(3+e*5);return n.position.set(i,t,-58-e*3),n.scale.setScalar(1.9+e%2*.5),ge.add(n),{m:n,x:i,y:t,y0:t,sq:0,sv:0,cd:0,s:n.scale.x}}),hn=new _e;ge.add(hn);var rs=[];for(let i=0;i<Vs;i++){let t=new an(em(i),new Xi({transparent:!0,opacity:.94,fog:!1,depthWrite:!1}));t.geometry.setDrawRange(0,0),t.visible=!1,t.frustumCulled=!1,hn.add(t),rs.push({m:t,k:0,on:!1})}var xm=["cookie","straw","choco","cream"],ft,oa=sm(),Xe=new _e;ge.add(Xe);Xe.add(oa);var la=mo("#bdeeb0","#8fdca0",15,4.2,0,wo);la.position.set(0,-3.6,-2);Xe.add(la);var Ms=[];function _m(i){ft&&(Xe.remove(ft.root),ft.root.traverse(t=>t.geometry&&t.geometry.dispose())),ft=im(xm[i%xm.length]),ft.root.scale.setScalar(.86),ft.root.position.z=-8,Xe.add(ft.root),ft.sq=0,ft.sv=0,ft.open=0,ft.openT=0,ft.rattle=0,Ms=[];for(let t of So)t.count=0;for(let t of So)ft.root.add(t)}var dt=null,Jt=new ur(am());ge.add(Jt.rig.root);Jt.rig.root.visible=!1;var Ii=om();ge.add(Ii);Ii.visible=!1;Ii.renderOrder=5;var _s=new an(new Ga(.82,1,48),new Xi({color:"#fff6c0",transparent:!0,opacity:.9,depthTest:!1,depthWrite:!1,fog:!1}));ge.add(_s);_s.visible=!1;_s.renderOrder=4;var as=lm(),jv=as[10].x-as[0].x+1.1,ra=new _e;ge.add(ra);as.forEach((i,t)=>{ra.add(i.m),i.i=t,i.y=0,i.v=0,i.rz=0,i.rv=0,i.out=0});var ys=new _e;qe.add(ys);ge.add(qe);ys.visible=!1;for(let i=0;i<7;i++){let t=qu(31+i,i%2?"#fff0f8":"#ffffff");t.position.set(i%2*1.4,-4.4+i*1.5,-9-i%3*.3),t.scale.set(2.6,1.5,1.2),ys.add(t)}var ih=64,Yt=new Hc(128),je=new Xc(16);ge.add(...Yt.meshes,...je.meshes);var Gs=[0,1,2].map(pm),Be=mm(),oe=gm(),Li=[...Gs,Be,oe];for(let i of Li)i.on=!1,i.x=40,i.z=i.type==="river"?0:-4.9,i.root.visible=!1,ge.add(i.root);var Um=Zp(),Fm=90,jc=Um.map(i=>{let t=new An(i,De,Fm);return t.castShadow=!0,t.frustumCulled=!1,t.count=0,t.instanceMatrix.setUsage(xs),ge.add(t),t}),So=Um.map(i=>{let t=new An(i,De,48);return t.frustumCulled=!1,t.count=0,t}),Cn=[],ln=[],Om=new Array(Mn).fill(0),xr=new Array(Mn).fill(0);function Tn(i,t,e,n,s=0,r=0,a=0,l={}){if(Cn.length>190)return null;let o={k:i,st:"air",x:t,y:e,z:n,vx:s,vy:r,vz:a,a:z(rt),b:z(rt),sa:z(-6,6),sb:z(-6,6),s:.2,ts:1,t:0,hits:0,...l};return Cn.push(o),o}function th(i,t=0){return i.st==="fly"||i.st==="pile"||i.st==="shot"||i.st==="pay"?!1:(i.st="fly",i.t=-t,i.fx=i.x,i.fy=i.y,i.fz=i.z,i.d=.55+Math.abs(i.x-Z.x)*.02,!0)}function tM(i){ln.length<Z.slots.length?(i.st="pile",i.i=ln.length,ln.push(i),xr[i.k]++,_.got++,Z.sqv-=1.5,Q.sfx("pick"),Se("dot",Z.x,1.5,Z.z,3,Ni[i.k],2.2,.09)):(_.got++,i.st="air",i.x=Z.x+z(-.4,.4),i.y=2.1,i.vx=z(-2.6,2.6),i.vy=z(4,6),i.vz=z(1,3),i.over=!0,Z.sqv-=1.2,Q.sfx("pick"))}var Ni=On,eM=Bs.map(i=>new Ft(i)),nM=Hu.map(i=>new Ft(i));function mf(i,t=1){for(let e=0;e<t;e++)if(!Tn(i.kind,i.x,i.y+i.h*.8,i.z,z(-1.2,1.2),z(5,7),z(-.4,1),{auto:z(.35,.6)}))return}var gf=420,ym={star:new ht().add(li(1,.3,.5),"#ffffff").build(),heart:new ht().add(cn(1.7,.25),"#ffffff").build(),dot:new ht().add(st(.8,.8,.8,10,8),"#ffffff").build(),flake:new ht().add(Pe(1.5,.9,.12,.05,1),"#ffffff").build()},ts={},zm=new Xi({fog:!1,transparent:!0,depthWrite:!1,blending:$a});zm.onBeforeCompile=i=>{i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vP;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vP=position.xy;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vP;`).replace("#include <color_fragment>",`#include <color_fragment>
float r2=dot(vP,vP);diffuseColor.rgb*=max(0.,1.-r2)*max(0.,1.-r2)*.3+smoothstep(.05,.0,r2)*.4;`)};{let i=new An(new ir(2,2),zm,gf);i.frustumCulled=!1,i.count=0,i.renderOrder=3,i.setColorAt(0,hi.set("#fff")),ge.add(i),ts.glow={m:i,a:[]}}for(let i in ym){let t=new An(ym[i],new Xi({fog:!1}),gf);t.frustumCulled=!1,t.count=0,t.instanceMatrix.setUsage(xs),t.setColorAt(0,hi.set("#fff")),ge.add(t),ts[i]={m:t,a:[]}}function gn(i,t,e,n,s,r,a,l,o,c,h=-5,u=1.2){let f=ts[i];f.a.length>=gf&&f.a.shift(),f.a.push({x:t,y:e,z:n,vx:s,vy:r,vz:a,s:l,c:new Ft(o),t:0,l:c,g:h,d:u,a:z(rt),w:z(-7,7),b:z(rt)})}function Se(i,t,e,n,s,r,a=3,l=.12,o=.8,c=-5){for(let h=0;h<s;h++){let u=z(rt),f=z(-1,1),g=Math.sqrt(1-f*f),x=a*z(.5,1.1);gn(i,t,e,n,Math.cos(u)*g*x,f*x+a*.35,Math.sin(u)*g*x*.7,l*z(.7,1.3),Array.isArray(r)?En(r):r,o*z(.7,1.2),c)}}var Yn=["#ff5f8f","#ffb52e","#fff07a","#8fe07c","#6fd0ff","#c39bff","#ffffff"];function yr(i,t,e,n,s=1){let r=i===1?"star":i===5||i===0?"heart":"dot",a=Math.round((i===6?40:32)*Math.sqrt(s));gn("glow",t,e,n,0,0,0,2.2*s,"#ffe9c0",.3,0);for(let l=0;l<a;l++){let o=l/a*rt,c=8.4*s*z(.95,1.03),h=Math.cos(o)*c,u=Math.sin(o)*c;if(r==="heart")h=Math.sin(o)**3*8.6*s,u=(.95*Math.cos(o)-.36*Math.cos(2*o)-.14*Math.cos(3*o)-.06*Math.cos(4*o)+.1)*8.2*s;else if(r==="star"){let m=.62+.38*Math.abs(l/a*5%1*2-1);h*=m*1.12,u*=m*1.12}else if(i===6){let m=l/a;if(m>.56){let d=m>.78?1:-1,p=(m-.56)%.22/.22*rt;h=d*6.1*s+Math.cos(p)*2.9*s,u=6.3*s+Math.sin(p)*2.9*s}else{let d=m/.56*rt;h=Math.cos(d)*7*s,u=Math.sin(d)*6.4*s}}else if(i===3){let m=.62+.38*Math.abs(Math.sin(o*2.5));h*=m*1.15,u*=m*1.15}else if(i===2){let m=l%2?1:.55;h*=m,u*=m}else if(i===4){let m=.3+.75*(l/a),d=l/a*rt*2;h=Math.cos(d)*c*m,u=Math.sin(d)*c*m}let f=z(1.15,1.55),g=z(-.5,.5),x=l%3?Ni[i]:"#fff6d8";gn(r,t,e,n,h,u,g,.21*s,x,f,-1.5,1.9),l%2===0&&gn("glow",t,e,n-.1,h,u,g,.5*s,Ni[i],f*.9,-1.5,1.9)}for(let l=0;l<12*s;l++){let o=z(rt),c=z(1,5)*s;gn("glow",t,e,n,Math.cos(o)*c,Math.sin(o)*c,0,z(.14,.28),En(["#fff3c0","#ffd0e8",Ni[i]]),z(.9,1.7),-2,1.7)}Q.sfx("boom"),_.shake=Math.max(_.shake,.12*s)}var yo=Jp.map(i=>{let t=new An(i(),De,16);return t.frustumCulled=!1,t.castShadow=!1,t.count=0,t.setColorAt(0,hi.set("#fff")),ge.add(t),t}),Rn=[];function iM(i,t){Rn.length>14||Rn.push({x:i.x+.3,y:i.h*1.02+.3,z:i.z+.2,c:i.rig.color,k:i.kind,g:t%2,i:t,t:0,vx:z(-.2,.5),ph:z(rt),l:3.4})}function of(i){for(let t=i.length-1;t>0;t--){let e=Math.random()*(t+1)|0;[i[t],i[e]]=[i[e],i[t]]}return i}var eh=[{f:.98,z:0},{f:.43,z:1},{f:-.5,z:1},{f:0,z:1}];function sM(i){_.pool=i?["cake","bear","ice",...of(Gu.filter(t=>!["cake","bear","ice"].includes(t)))]:of(Gu.slice()),_.lane=[],_.line=[],_.hidden=[],_.nextIn=0}function Jc(i){let t=_.lane.map(r=>r.spot),e=[1,0,2,3].find(r=>!t.includes(r));if(e===void 0||!_.pool.length)return;let n=Pm(_.pool.shift());n.spot=e,n.st="lane",n.rig.root.visible=!0,n.scale=n.tscale=1,n.jy=n.jv=0,n.slot=-1,n.y=0,n.ground=0;let s=es();return n.z=n.tz=ff[eh[e].z],n.tx=s.cx+s.hw*eh[e].f,n.x=i?n.tx:s.cx+s.hw+2.2,n.tyaw=-.1,n.yaw=0,n.wave=!0,_.lane.push(n),n}function es(){return{cx:pe.x,hw:pe.d*Math.tan(qe.fov*Math.PI/360)*qe.aspect}}function nf(i,t=_.line.length){let e=_.lane.indexOf(i);e>=0&&_.lane.splice(e,1);let n=!i.wasIn;i.wasIn=!0,t=ct(t,0,_.line.length),_.line.splice(t,0,i),i.st="arc",i.arcT=0,i.arcD=.56,i.ax=i.x,i.ay=i.y+i.jy,i.az=i.z,i.jy=0,i.jv=0,i.wave=!1,i.tyaw=.5,i.happy=.8,xf(),Q.sfx("whoosh"),Q.sfx("voice",i.key),n&&(_.nextIn=Math.max(_.nextIn,_.line.length<3?2.2:3.2),_.title>0&&_.title===1&&(_.title=.999))}function xf(){_.line.forEach((i,t)=>i.slot=t),Q.line=_.line.map(i=>i.key)}function rM(i){let t=_.line.length;if(i.st="line",i.y=0,i.squash(3),Q.sfx("join"),Se("heart",i.x,1.1,i.z+.3,9,["#ff7fae","#ffffff",i.rig.color],3.2,.12),mf(i,2),_.line.forEach((e,n)=>{let s=Math.abs(n-i.slot);s&&ue(.1*s,()=>{e.st==="line"&&e.jump(3.4)})}),ue(.12*t+.1,()=>{Dt.jump(3),Z.sqv-=3}),_t.happy=.8,_t.jump(2.4),t>_.peak){_.peak=t,Q.level=t;let e=rs[t-1];e&&!e.on&&(e.on=!0,e.k=0,e.m.visible=!0,e.col=i.rig.band,e.p=1,e.m.material.color.set(i.rig.band)),t%2===0&&aM()}t>=Vs&&_.phase==="march"&&(_.phase="full",_.t=0)}function aM(){for(let i of gi)i.t=1;for(let i of Ui)i.sv+=5;for(let i of Xs)i.sv+=3;_.zoom=1,_.line.length>=4&&mi.go("noon",5)}var xo=[],ue=(i,t)=>xo.push({t:i,f:t});function oM(i){let t=_.phase==="march"||_.phase==="full"?_.line:[..._.line,..._.hidden],e=t.indexOf(i);t.forEach((n,s)=>{let r=Math.abs(s-e);ue(r*.105,()=>{n.st!=="line"&&n.st!=="plaza"||(n.jump(s===e?6.4:5.2),_.time-n.popT>.8&&(n.popT=_.time,mf(n),Q.sfx("drop",r)))})});for(let n of Yt.list)ue(.08+Math.abs(n.x-i.x)*.09,()=>Yt.jump(n,3.2));_.run&&ue(t.length*.105,()=>{Dt.jump(3.4),Z.sqv-=3})}var lM={cake:"top",pudding:"wobble",bear:"flip",ice:"tall",donut:"roll",cotton:"puff",candy:"top",cookie:"flip",hotcake:"flip",choco:"wobble"};function vm(i){i.do(lM[i.key],i.key==="ice"||i.key==="pudding"||i.key==="candy"?1.1:.8),i.happy=1.2,i.sing=.6,i.tv=7,Q.sfx("voice",i.key),Q.sfx("boing",i.slot%3),Se("star",i.x,i.h*.8,i.z+.4,8,[i.rig.color,"#ffffff","#ffe36b"],3.6,.11),oM(i)}function Bm(){_t.spin+=rt,_t.jump(4.4),_t.happy=1.4,_t.armT=1,ue(.7,()=>_t.armT=0),ia=(ia+1)%Qc.length,Cm.set(Qc[ia]),Q.sfx("magic");let i=_f();Se("star",i.x,i.y,i.z,22,Yn,4.6,.13,1),Se("dot",_t.x,1,_t.z,14,[Qc[ia],"#ffffff"],3.4,.08);for(let n of gi)Math.random()<.6&&(n.t=1);if(_.time-(_.lastRain||-9)<.5)return;_.lastRain=_.time;let t=5,e=es();for(let n=0;n<t;n++)ue(.1+n*.08,()=>Tn(z(Mn)|0,ut(_.run?Z.x+1:e.cx-4,_t.x+1.6,(n+z())/t),z(6.5,8),_t.z*.3+z(-.4,.6),0,-1,0,{auto:2.2}))}function _f(){let i=_t.rig.wand;return i.updateWorldMatrix(!0,!1),Ve.set(0,1.06,0).applyMatrix4(i.matrixWorld)}function cM(){Z.sqv-=7,Dt.jump(4.6),Dt.happy=1,Q.sfx("burst"),Se("star",Z.x,1.7,Z.z,10,Yn,4,.1),Math.random()<.5&&Q.sfx("neigh");let i=Math.min(ln.length,10);for(let t=0;t<i;t++){let e=ln.pop();xr[e.k]--,_.got--,e.st="air",e.x=Z.x+z(-.5,.5),e.y=1.6+t*.04,e.z=Z.z;let n=_.run?z(.6,-Z.x+.5):Q.party?z(-10,-1):z(-7,2);e.vy=z(8.5,11);let s=2*e.vy/13;e.vx=n/s,e.vz=(_.run?z(-.4,.4):Q.party?z(-2,3.5):z(-6,-2.5))/s,e.hits=0,e.auto=s+.5,e.spill=!0,e.s=1}if(!i)for(let t=0;t<3;t++)Tn(z(Mn)|0,Z.x,1.6,Z.z,z(-1,2),z(6,8),0,{auto:.9})}function km(i,t){Xe.updateMatrixWorld(),Hs.set(i/mn*2-1,1-t/on*2),ui.setFromCamera(Hs,qe);let e=ui.intersectObjects([ft.wall,ft.roof,ft.trim],!1),n=e[0],s,r,a=!1,l=n?_.parts[Vm(n.object,n.face.a,ft.root.worldToLocal(Ie.copy(n.point)))]-1:-1,o=ln.length-1;for(;o>0&&ln[o].k===l;)o--;let c=ln.splice(Math.max(0,o),1)[0];if(c)s=c.k,xr[s]--,r=c,r.x=Z.x,r.y=2,r.z=Z.z;else{a=!0,s=_.freeK=((_.freeK||0)+1)%Mn;let h=_f();if(r=Tn(s,h.x,h.y,h.z),!r)return;_t.armT=1,ue(.25,()=>_t.armT=0)}if(_.shots++,r.st="shot",r.free=a,r.t=0,r.fx=r.x,r.fy=r.y,r.fz=r.z,Z.sqv-=1.6,r.s=1,n)r.hit=!0,r.o=n.object,r.fi=n.face.a,r.p=n.point.clone(),r.n=n.face.normal.clone().transformDirection(n.object.matrixWorld),r.d=.5;else{let h=ui.ray.origin,u=ui.ray.direction;if(u.y*40+h.y<.5){let f=-h.y/u.y;r.p=h.clone().addScaledVector(u,Math.min(f,40)),r.ground=!0,r.d=.55}else{let f=(-15-h.z)/u.z;r.p=h.clone().addScaledVector(u,f),r.d=.62}}Q.sfx("whoosh")}function hM(i){if(i.hit){let t=i.k;Ve.copy(i.p),ft.root.worldToLocal(Ve),Gm(Vm(i.o,i.fi,Ve),t,Ve),ft.sv+=1.6,Q.sfx("splat",_.shots),Se(t===5||t===0?"heart":t===1?"star":"dot",i.p.x,i.p.y,i.p.z+.3,9,[Ni[t],"#ffffff"],3.4,.13,.7),Se("star",i.p.x,i.p.y,i.p.z+.3,4,"#fff6c0",2.6,.1);{let e=So[t],n=Om[t]++%48;Ie.copy(i.n),me.position.copy(Ve).addScaledVector(Ie,.1),me.lookAt(Ve.clone().addScaledVector(Ie,2)),me.rotateZ(z(-.4,.4)),me.scale.setScalar(i.free?1.5:2),me.updateMatrix(),e.setMatrixAt(n,me.matrix),e.count=Math.max(e.count,n+1),e.instanceMatrix.needsUpdate=!0}i.st="gone"}else if(i.ground){i.st="air",i.x=i.p.x,i.y=.3,i.z=i.p.z,i.vx=z(-1,1),i.vy=5,i.vz=0,i.auto=1.4,Q.sfx("drop");for(let t of[..._.line,..._.hidden,_t,Dt])Math.hypot(t.x-i.x,t.z-i.z)<2&&t.jump(5);for(let t of Yt.list)Math.hypot(t.x-i.x,t.z-i.z)<2.4&&Yt.jump(t,4.4)}else yr(i.k,i.p.x,i.p.y,i.p.z,i.free?.72:1),i.st="gone"}function Vm(i,t,e){if(i===ft.wall||i===ft.roof)return i.userData.part[t];let n=1e9,s=12;for(let r of[ft.wall,ft.roof]){let a=r.geometry.attributes.position.array,l=r.userData.part;for(let o=0;o<a.length;o+=9){let c=(a[o]-e.x)**2+(a[o+1]-e.y)**2+(a[o+2]-e.z)**2;c<n&&(n=c,s=l[o/3])}}return s}function Gm(i,t,e){let n=i>4&&i<10?ft.roof:ft.wall,s=n.geometry.attributes.position.array,r=n.userData.part,a=[],l=0,o=0,c=0;if(!e){for(let h=0;h<r.length;h++)r[h]===i&&(l+=s[h*3],o=Math.min(c?o:99,s[h*3+1]),c++);e={x:l/c,y:o,z:1}}for(let h=0;h<r.length;h++)r[h]===i&&a.push([Math.hypot(s[h*3]-e.x,s[h*3+1]-e.y,s[h*3+2]-e.z),h*3]);a.sort((h,u)=>h[0]-u[0]),Ms=Ms.filter(h=>h.id!==i),Ms.push({M:n,L:a,i:0,id:i,t:0,q:(n===ft.roof?nM:eM)[t]}),_.parts[i]=t+1,!_.whole&&_.parts.every(h=>h)&&(_.whole=!0,ue(.75,fM))}function uM(i){if(Ms.length){for(let t of Ms){t.t+=i;let e=ct(t.t/.7),n=t.L[t.L.length-1][0]*(e*(1.6-.6*e))+.05,s=t.M.geometry.attributes.color.array;for(;t.i<t.L.length&&t.L[t.i][0]<=n;){let r=t.L[t.i++][1];s[r]=t.q.r,s[r+1]=t.q.g,s[r+2]=t.q.b}t.M.geometry.attributes.color.needsUpdate=!0}Ms=Ms.filter(t=>t.i<t.L.length)}}function fM(){Q.sfx("fan"),ft.sv+=7;for(let i=0;i<70;i++)ue(i*.012,()=>gn(i%2?"star":"glow",Vt+z(-6.5,6.5),z(1,12),-5+z(-1,1),0,z(.5,2),0,i%2?z(.1,.24):z(.3,.6),En(Yn),z(.7,1.5),-.6,.5));[[-4.9,8.2],[4.9,8.2],[-2.7,10.6],[2.7,10.6],[0,13]].forEach(([i,t],e)=>ue(.12+e*.13,()=>yr(e,Vt+i,t,-9,.8)));for(let i of[..._.line,..._.hidden,_t,Dt])ue(z(.4),()=>{i.jump(6.5,rt),i.happy=2})}var ns=[],Kc=1;function bo(i,t){if(!dt||dt.s<.9)return!1;let[,e]=Ot(Vt,.1,dt.z),[,n]=Ot(Vt,.1+(dt.top+.15)*dt.s,dt.z),[s]=Ot(Vt,1,dt.z),r=1.55*dt.s*Fi(dt.z),a=ct((e-t)/(e-n));return t>n&&t<e+10&&Math.abs(i-s)<r*(1-a*.5)+8}function Hm(i){if(i&&(!dt||dt.s<.9||!dt.parts.some(o=>o.on)||ns.some(o=>o.b===i)))return;if(dt.sv+=5,!_.bloom){Q.sfx("boing",1),Se("dot",Vt,2.4,dt.z+1.6,6,["#ffffff","#ffd0e2"],2.6,.1);return}let t=dt.parts.filter(o=>o.on);if(!t.length)return;let e=Math.max(...t.map(o=>o.t)),n=t.find(o=>o.t===e);n.on=!1;let s=[..._.line,..._.hidden,_t,Dt],r=s.filter(o=>o.fed!==Kc);r.length||(Kc++,r=s);let a=r.filter(o=>o.z>-.5),l=i||En(a.length?a:r);l.fed=Kc,ge.attach(n.m),ns.push({p:n,b:l,t:0,x:n.m.position.x,y:n.m.position.y,z:n.m.position.z,s:n.m.scale.x,n:0}),Q.sfx("whoosh"),_.served=(_.served||0)+1,l.jump(3),t.length===1&&ue(2.6,dM)}function dM(){dt&&(Q.sfx("fan"),Se("star",Vt,1.6,dt.z+1.2,24,Yn,5,.15),dt.parts.forEach((i,t)=>ue(t*.06,()=>{if(!dt)return;let e=ns.findIndex(n=>n.p===i);e>=0&&ns.splice(e,1),dt.root.add(i.m),i.m.position.copy(i.home),i.m.rotation.set(0,0,0),i.g=.01,i.on=!0,i.m.visible=!0,dt.sv+=1,Q.sfx("pop")})),ue(1,()=>yr(5,Vt,11,-9,1.3)))}function pM(i){for(let t of ns){let e=t.p.m,n=t.b;t.t+=i;let s=ct(t.t/.7),r=s*s*(3-2*s),a=n.x,l=n.y+n.ground+n.jy+n.h*.5,o=n.z+(n.rig.r||.6)*n.scale*.95;e.position.set(ut(t.x,a,r),ut(t.y,l,r)+Math.sin(s*Math.PI)*1.7,ut(t.z,o,r)),e.rotation.y=r*rt+.5;let c=t.t<.7?0:1+Math.floor((t.t-.7)/.2);c>t.n&&c<=4&&(t.n=c,n.squash(2.6),n.sing=.16,n.happy=1,Q.sfx("munch",c),Se("dot",a,l,o+.1,5,["#fff6e6","#ffd98e","#ff9ab8"],1.9,.08),c===4&&(n.jump(5.4,rt),n.happy=2.2,Se("heart",a,l+.5,o,9,["#ff7fae","#ffffff"],3,.14),Q.sfx("voice",n.key))),e.scale.setScalar(t.s*ut(1,.62,r)*[1,.8,.58,.34,0][Math.min(4,c)]+1e-4),e.visible=c<4}for(let t=ns.length-1;t>=0;t--)ns[t].t>1.5&&ns.splice(t,1)}var Mm=-9;function Wm(i,t){let[e,n]=ss(i,t,hn.position.z),s=Math.hypot((e-hn.position.x)/hn.scale.x,(n-hn.position.y)/hn.scale.y),r=rs.filter(u=>u.on).length;if(!r||n<hn.position.y||s>21.6||s<20.5-r*.84-.7)return!1;let a=ct(Math.round((20.5-s)/.84),0,r-1),l=rs[a];if(_.time-Mm<.07&&a===_.bowI)return!0;Mm=_.time,_.bowI=a,l.p=1,Q.sfx("note",a%8);let[o,c,h]=ss(i,t,-5);for(let u=0;u<5;u++)gn(u%2?"star":"glow",o+z(-.3,.3),c+z(-.3,.3),h,z(-1,1),z(-1.5,1.2),0,u%2?z(.12,.24):z(.16,.34),u%3?l.col:"#fffbe0",z(.6,1.2),-2.5,1);if(_.time-(_.bowS||-9)>.22){_.bowS=_.time;let[u,f]=ss(i,t,.8);Tn(z(Mn)|0,u,Math.min(f,9),.8,z(-.5,.5),.5,0,{auto:1.7})}return!0}function Xm(){if(_.phase!=="gate"||ft.openT)return;_.knocks++,ft.rattle=1,Q.sfx("knock"),Se("star",Vt,2,-6,7,["#ffe36b","#ffffff"],3,.13),ft.sv+=1;for(let t of[..._.line,_t,Dt])Math.random()<.5&&t.jump(2.6);for(let t of _.hidden)t.happy=.7,t.jump(2.5);for(let t of Yt.list)ue(z(.12),()=>Yt.jump(t,3));_.knocks>=3?mM():ue(.32,()=>Q.sfx("giggle",2+_.knocks))}function mM(){ft.openT=1,_.phase="party",_.t=0,mi.go("night",6),Q.sfx("door"),Q.sfx("cheer"),Q.party=1,Q.level=8;for(let e=0;e<60;e++)gn(e%3?"flake":"star",Vt+z(-1,1),z(1,3),-5.6,z(-6,6),z(3,11),z(2,10),z(.1,.17),En(Yn),z(1.4,2.6),-6,1);let i=[...Array(Mn).keys()].sort((e,n)=>xr[n]-xr[e]),t=ln.length;dt=rm(t>=36?4:t>=16?3:2,i.slice(0,3)),dt.z=-7.4,dt.s=.3,dt.sq=0,dt.sv=0,dt.tilt=0,ge.add(dt.root);for(let e of[..._.line,_t,Dt])e.jump(z(5,7),rt),e.happy=1.5;for(let e of Yt.list)Yt.jump(e,z(4,6));AM();{let e=Math.min(ih-Yt.n,_.ahead);for(let n=0;n<e;n++)ue(1.5+n*.07,()=>{let s=Yt.add(Vt+z(-.8,.8),.2,-6.2,En(Bs),{live:!0,d:1.05,h:z(2.6,3.6),done:r=>{r.joy=1,Q.sfx("drop",r.i%5)}});s&&(s.tx=Vt+z(-6,6),s.tz=5.9)})}_.hidden.forEach((e,n)=>ue(.55+n*.3,()=>{e.st="arc",e.arcT=0,e.arcD=.95,e.ax=e.x,e.ay=0,e.az=e.z,e.tx=Vt+(n?2.4:-2.4),e.tz=3,e.arcH=3.4,e.happy=2,e.tscale=1.22,e.out=!0,Q.sfx("voice",e.key),Q.sfx("giggle",5),Se("heart",e.x,1.6,e.z,12,["#ff7fae","#ffffff"],4,.16)}))}function yf(i){let t=dt.candles[i];if(!t.lit)return;t.lit=!1,_.blown=(_.blown||0)+1,Q.sfx("blow",_.blown-1),t.m.getWorldPosition(Ve),Ve.y+=.95;{let l=Ve.x,o=Ve.y,c=Ve.z;for(let h=0;h<9;h++)ue(h*.12,()=>gn("dot",l+z(-.05,.05),o-.2,c,z(-.15,.15),z(.7,1.1),0,z(.09,.16),"#f3ecff",1.1,.2,.3))}Se("dot",Ve.x,Ve.y,Ve.z,8,["#ffffff","#d9d0ff"],1.6,.13,1,1.5);let e=Ve.x,n=Ve.y,s=Ve.z,r=Vt+(i-1)*3.2*.86*(i===1?0:1),a=i===1?13.2:10.7;for(let l=0;l<26;l++)ue(l*.022,()=>{let o=l/25,c=o*o*(3-2*o);gn("star",ut(e,r,c)+Math.sin(o*9)*.5,ut(n,a,c),ut(s,-9,c),0,0,0,.2*(1-o*.3),En(["#ffe36b","#fffbe0"]),.7,0)});ue(.6,()=>{yr(1,r,a+1,-10,.7),ft.sv+=3});for(let l of[..._.line,..._.hidden])ue(z(.3),()=>l.jump(5));_.blown>=3&&ue(1,gM)}function gM(){_.phase="bloom",_.t=0,_.bloom=1;let i=[...new Set(_.parts.filter(e=>e).map(e=>e-1))],t=i.length>1?i:of([0,1,2,3,4,5,6]);[12,10,11,0,1,2,3,4,5,6,7,8,9].filter(e=>!_.parts[e]).forEach((e,n)=>ue(.4+n*.17,()=>{_.parts[e]||(Gm(e,t[(n*3+1)%t.length]),ft.sv+=1,Q.sfx("note",n%8))})),Q.party=2,Q.sfx("fan"),ue(.5,()=>Q.sfx("cheer")),ft.sv+=7;for(let e of[..._.line,..._.hidden,_t,Dt])e.jump(8,rt*2),e.happy=3;for(let e=0;e<10;e++)ue(e*.5,()=>yr(e%Mn,Vt+z(-9.5,9.5),z(8.5,14.5),-15,z(.95,1.45)));for(let e=0;e<26;e++)ue(.8+e*.06,()=>Tn(e%Mn,Vt+z(-7,7),z(11,14),z(-1,5),0,-1,0,{auto:z(1.8,3)}));for(let e=0;e<110;e++)ue(e*.025,()=>gn("flake",Vt+z(-10,10),z(11,14),z(-4,7),z(-1,1),z(-2,0),0,z(.09,.15),En(Yn),z(3,4.4),-2.2,1.6))}var qm=i=>{let t=i%2?1:-1,e=i/2|0;return[Vt+t*(2.9+e*1.62),-2.1+e*.62]};function xM(){for(let i of qs.values())if(i.mode==="drag"){let t=i.b;i.b=null,i.mode="done",_.gap=-1,t.st="lane",t.jy=t.y,t.y=0,t.jv=0,t.spot=[1,0,2,3].find(e=>!_.lane.some(n=>n.spot===e))??0,_.lane.push(t)}_.phase="arrive",_.t=0,mi.go("eve",5),Q.sfx("fan")}function Ym(i){_t.rig.root.visible=Dt.rig.root.visible=Z.root.visible=!0,_.phase="march",_.t=0,_.run=1,_.near=0,_.arrive=0,_.knocks=0,_.blown=0,_.bloom=0,_.shots=0,_.peak=0,_.parts=new Array(13).fill(0),_.whole=!1,_.served=0,Kc++,Ms=[],Yt.clear(),je.list.length=0;for(let t of Object.values(is))t.bal=null;if(_.lights=0,_.dark=0,_.kidP="",Q.night=!1,vM(i),ns.length=0,dt)for(let t of dt.parts)ge.remove(t.m),t.m.geometry&&t.m.geometry.dispose();_.S=Math.round(_.S/qn)*qn+Q.beat%1*qn,Jt.rig.root.visible=!1,dt&&(ge.remove(dt.root),dt.root.traverse(t=>t.geometry&&t.geometry.dispose()),dt=null);for(let t of[..._.line,..._.hidden,..._.lane])t.st="off",t.rig.root.visible=!1,t.hop=!1,t.wasIn=!1,t.out=!1,t.tscale=t.scale=1;Q.party=0,Q.level=0;for(let t of rs)t.on=!1,t.k=0,t.m.visible=!1;if(Om.fill(0),i?_m(0):(_.round++,_m(_.round)),_t.tx=.4,_t.tz=0,_t.tyaw=.16,Dt.tyaw=1.12,_t.tscale=Dt.tscale=1,Z.scale=1,!i){_t.x=-1,_t.z=0,Dt.x=-4,Dt.z=0,Z.x=-6,Z.z=0,pe.x=-1,pe.d=15.5,pe.y=4.2,pe.py=2.2,mi.go(["day","dawn","noon"][_.round%3],.01);for(let t of Ui)t.x=z(-17,14),t.z=z(-11,-4.4);for(let t of gi)t.x=z(-19,13),t.z=Dm(t.i*3+t.k),t.t=0,t.b=0;pf.forEach((t,e)=>{t.x=z(-20,14),t.z=Nm(e)})}Cn=Cn.filter(t=>t.st==="pile"),sM(i),xf(),Mf(0,!0),Jc(!0),Jc(!0),Jc(!0)}function _M(){if(_.phase!=="leave"){_.phase="leave",_.t=0,Q.party=0,Q.level=1,Q.sfx("moon"),Jt.jump(5),Jt.happy=3,_.bedShut=!1,FM(),[..._.line,..._.hidden].sort((i,t)=>i.z-t.z).forEach((i,t)=>{i.st="bed",i.bt=-.25-t*.15,i.ax=i.x,i.az=i.z,i.wave=!0,i.happy=1});for(let i of[_t,Dt])i.happy=1,i.jump(4)}}function yM(i,t,e,n){i.bt+=e,i.bt>0&&!i.hop&&(i.hop=!0,Q.sfx("drop",t%5));let s=ct(i.bt/.8),r=Vt+(t%3-1)*.5;i.bt>0&&(i.x=ut(i.ax,r,s),i.z=ut(i.az,-5.2,s)-Ue(.85,1.35,i.bt)*2.4,i.y=Math.sin(s*Math.PI)*(i.az>-1?3.6:1.8),i.tyaw=0,i.happy=1),i.bt>1.45&&(i.rig.root.visible=!1),i.update(e,n,1,0,qn)}function Sm(i,t){let e=_.t-t;e<0||(i.tx=Vt+(e<.75?3.7:e<1.15?1.6:0),i.tz=e<.75?.2:e<1.15?-3.6:e<1.7?-5.6:-8)}var bm=[["house",13],["shop",15],["river",16],["house",12],["house",13],["shop",13],["house",13]],na=[],Qm=(i,t)=>oe.on?ef(i-oe.x,t)*ct((Math.abs(t-vn(i))-.95)*8)*(1-_.arrive):0;function vM(i){for(let t of Li)t.on=!1,t.root.visible=!1;_.stopAt=_.S+(i?9.5:12),_.stopI=0,_.ahead=6}function MM(i,t,e,n){if(_.phase==="march"||_.phase==="leave2")for(;_.stopAt<_.S+32;){let[s,r]=bm[_.stopI++%bm.length];s==="river"&&(oe.on||_.line.length>4)&&(s="house");let a=s==="house"?Gs.find(o=>!o.on):s==="shop"?Be.on?null:Be:oe,l=_.stopAt-_.S;if(_.stopAt+=r,!!a)if(a.on=!0,a.x=l,a.z=a===oe?0:-4.9,a.met=!1,a.openT=a.open=0,a.cd=0,a.peek=0,a===oe)a.zc=Rm(l+_.S),a.root.rotation.y=0;else for(let o of Ui)Math.abs(o.x-l)<3.1&&o.z>-8.6&&(o.z=z(-12.5,-9))}for(let s of Li){if(!s.on)continue;if(s.x-=t,s!==oe&&(s.z+=e),s.x<pe.x-(s===oe?30:es().hw*1.5+3)||n>.9){s.on=!1,s.root.visible=!1,s.type==="house"&&!s.met&&(_.ahead+=7);continue}if(s.root.visible=!0,s===oe){s.root.position.set(s.x,-.6*Ue(0,.3,n),0),s.bridge.position.z=vn(s.x),s.bridge.visible=n<.3,s.bv=(s.bv||0)+(-(s.bs||0)*160-(s.bv||0)*8)*i,s.bs=(s.bs||0)+s.bv*i,s.bridge.scale.y=1+s.bs*.22,s.flow(i,_.time);continue}s.sv+=(-s.s*120-s.sv*7)*i,s.s+=s.sv*i;let r=n>0?ct((Math.hypot(s.x-Vt,s.z)-10)/2)*(s.z>1?0:1):1,a=s.s*.04+Math.abs(Math.sin(Q.beat*Math.PI))*.012;if(s.root.position.set(s.x,0,s.z),s.root.scale.setScalar(r+1e-4),s.sq.scale.set(1-a*.5,1+a,1-a*.5),s===Be){s.kv+=(-s.ky*90-s.kv*6)*i,s.ky+=s.kv*i,s.joy=Math.max(0,s.joy-i);let l=Math.abs(Math.sin(Q.beat*Math.PI));s.keeper.position.y=.78+l*.07+Math.max(0,s.ky)*.16,s.keeper.rotation.z=Math.sin(Q.beat*Math.PI)*.05,s.F.eyes.visible=s.F.smile.visible=s.joy<=0,s.F.happy.visible=s.F.open.visible=s.joy>0}else s.rattle=Math.max(0,s.rattle-i*2.2),s.open=re(s.open,s.openT,9,i),s.door.rotation.y=-s.open*1.9+Math.sin(_.time*50)*s.rattle*.05,s.openT&&_.time>s.shut&&(s.openT=0),!s.met&&!s.openT&&Math.abs(s.x-pe.x)<5&&_.time>s.peek&&(s.peek=_.time+2.6,s.rattle=.6,s.sv+=1.2,_.touched&&Q.sfx("giggle",9),s.open=.22)}}function lf(i,t){return Li.find(e=>{if(!e.on||e===oe)return!1;let[n,s]=Ot(e.x,e===Be?1.85:1.9,e.z+.8),r=Fi(e.z+.8);return Math.abs(i-n)<1.42*r+8&&Math.abs(t-s)<1.8*r+8})}function SM(i,t){return Gs.find(e=>{if(!e.on)return!1;let[n,s]=Ot(e.x,e.up+.55,e.z+.85),r=Fi(e.z+.85);return Math.abs(i-n)<.55*r&&Math.abs(t-s)<.8*r})}function bM(i,t){let e=lf(i,t);return e?(e===Be?TM():Zm(e),!0):!1}function Zm(i){if(Q.sfx("knock"),i.rattle=1,i.sv+=3,Se("star",i.x,i.up+1,i.z+1.3,6,["#ffe36b","#ffffff"],2.6,.1),_.time<i.cd)return;i.cd=_.time+1.1;let t=!i.met&&Yt.n<ih;i.met=!0,ue(.36,()=>{i.openT=1,i.shut=_.time+(t?1.9:1),i.sv+=3,Q.sfx("giggle",t?7:5);let e=t?7:2;for(let n=0;n<e;n++)ue(n*.13,()=>{i.on&&(t?Jm(i,n):Tn((i.kind+n)%Mn,i.x,i.up+.8,i.z+1.4,z(-.8,1.6),z(5,6.5),z(2,3),{auto:1.2}))})})}function Jm(i,t){if(Yt.n>=ih)return;let e=new Ft(t%7<4?i.color:En(Bs)).lerp(nh,.12),n=Yt.add(i.x,i.up+.1,i.z+.95,e,{live:!0,d:.95,h:2.5,done:s=>{Q.sfx("drop",s.i%5),Se("dot",s.x,.15,s.z,4,["#ffffff","#ffd0e2"],1.6,.06)}});n&&(Km(n),Q.sfx("pop"))}var wM=()=>Yt.n>ih;function Km(i){let[t,e]=fm(i.i,1.7,Z.x-1.3,Math.max(2.4,t0()-1.1),wM()?5:3);i.tx=t,i.tz=e+vn(t)}function TM(){if(_.time<Be.cd)return;Be.cd=_.time+.22,Be.sv+=3,Be.kv+=5,Be.joy=1.2;let i=-1,t=1e9;for(let n=ln.length-1;n>=0;n--){let s=je.list.reduce((r,a)=>r+(ea(a.k)===ea(ln[n].k)?10:0)+(a.k===ln[n].k?1:0),0);s<t&&(t=s,i=n)}let e=i<0?null:ln.splice(i,1)[0];Q.sfx("whoosh"),e?(xr[e.k]--,e.st="pay",e.t=0,e.fx=Z.x,e.fy=1.9,e.fz=Z.z,e.s=1,Z.sqv-=1.6):ue(.3,()=>$m(z(Mn)|0))}function $m(i){Be.kv+=5,Be.joy=1.4,Q.sfx("boing",2),Q.sfx("join");let t=je.list.filter(s=>s.own===Z).length,e=_.line.find(s=>!s.bal)||(t<3&&je.list.length<je.max?Z:null);if(je.list.length>=je.max){Se("heart",Be.x,2.4,Be.z+1,8,Yn,3,.12);return}let n={k:i,c:new Ft(Ni[i]).lerp(nh,.1),x:Be.x+.7,y:2.3,z:Be.z+1,vx:0,vy:0,vz:0,hx:0,hy:0,hz:0,sc:.1,tsc:.92,sq:0,sv:0,own:e,slot:t,st:e?"hold":"away",ph:z(rt),t:0,cd:0};e&&e!==Z&&(e.bal=n,ue(.7,()=>{e.bal===n&&(e.jump(4.6),e.happy=1.4,Q.sfx("giggle",e.kind),Se("heart",e.x,e.h+.3,e.z+.3,5,["#ff7fae","#ffffff"],2,.1))})),je.list.push(n),Se("star",n.x,n.y,n.z,7,[Ni[i],"#ffffff"],2.6,.1)}var wm=[[-6.6,9.4],[6.6,9.4],[-4.1,11.7],[4.1,11.7],[-7.9,12],[7.9,12],[-1.95,12.9],[1.95,12.9],[-6.1,13.1],[6.1,13.1],[-8.4,7.4],[8.4,7.4],[8.9,9.8],[-3.9,13.6],[3.9,13.6],[0,14]];function AM(){je.list.forEach((i,t)=>ue(1.1+t*.16,()=>{i.own&&i.own!==Z&&(i.own.bal=null),i.own=null,i.st="sky",i.slot=t,i.tsc=1.55,i.vy+=3,Q.sfx("drop",t%6)}))}function EM(i){for(let t of je.list){t.t+=i,t.sc=re(t.sc,t.tsc,5,i),t.sv+=(-t.sq*150-t.sv*7)*i,t.sq+=t.sv*i;let e,n,s,r=34,a=6.2;if(t.st==="hold"){let l=t.own;if(l===Z)t.hx=Z.x-.85,t.hy=1.05+nn(Z.x),t.hz=Z.z,e=Z.x-.55+t.slot*.5,n=2.75+t.slot%2*.42+nn(Z.x),s=Z.z-.35;else{let o=l.rig.aL;o.updateWorldMatrix(!0,!1),Ve.set(0,-.3,0).applyMatrix4(o.matrixWorld),t.hx=Ve.x,t.hy=Ve.y,t.hz=Ve.z,e=l.x-.34*l.scale,n=l.y+l.ground+l.jy*.6+l.h+.3+l.slot%2*.24,s=l.z-.32}}else if(t.st==="sky"){let l=wm[t.slot%wm.length];e=Vt+l[0]+Math.sin(_.time*.5+t.ph)*.22,n=l[1]-.5+Math.sin(_.time*.8+t.ph)*.2,s=-8.4,r=3.2,a=2.6,t.hx=t.x+Math.sin(_.time*1.4+t.ph)*.12,t.hy=t.y-1,t.hz=t.z}else e=t.x+Math.sin(t.t*2+t.ph),n=t.y+3,s=t.z-.5,r=6,a=3,t.hx=t.x,t.hy=t.y-.8,t.hz=t.z;t.vx+=((e-t.x)*r-t.vx*a)*i,t.vy+=((n-t.y)*r-t.vy*a)*i,t.vz+=((s-t.z)*r-t.vz*a)*i,t.x+=t.vx*i,t.y+=t.vy*i,t.z+=t.vz*i}je.list=je.list.filter(t=>!t.pop&&t.y<21),je.draw(_.time)}function vf(i,t){let e=null,n=1;for(let s of je.list){let[r,a]=Ot(s.x,s.y+.43*s.sc,s.z),l=.42*s.sc*Fi(s.z)+11,o=Math.hypot(i-r,t-a)/l;o<n&&(n=o,e=s)}return e}function jm(i){if(i.sv+=5,i.vy+=4,i.st==="sky"||i.st==="away"){i.pop=!0,Q.sfx("pop"),yr(i.k,i.x,i.y+.6,i.z-1.5,1.05);for(let e=0;e<4;e++)Tn(i.k,i.x+z(-.6,.6),i.y,1.5,z(-1.5,2),z(0,2),0,{auto:z(1.5,2.2)});return}if(Q.sfx("boing",2),_.time<i.cd)return;i.cd=_.time+.45;let t=i.own;t===Z?Z.sqv-=3:t&&(t.jump(4.4),t.happy=.8),Se("star",i.x,i.y+.4,i.z+.3,6,[Ni[i.k],"#ffffff"],2.8,.1),Tn(i.k,i.x,i.y+.3,i.z+.3,z(-.6,.8),3,.6,{auto:.9})}var vo={princess:[-.25,6.3],pony:[5.5,6.4],wag:[3.3,6.9]},Mo={princess:[-7.5,2.8],pony:[6.6,3.25],wag:[8,1.3]},t0=()=>{let i=Math.atan((pe.y-pe.py)/pe.d)+Math.atan(.8*Math.tan(qe.fov*Math.PI/360));return ct(pe.d-pe.y/Math.tan(i),ff[1],6.4)},RM=()=>["greet","gate","party","bloom","free","leave"].includes(_.phase)||_.phase==="arrive"&&_.t>3.4,CM=(i,t)=>{if(!oa.visible)return 0;let e=Math.hypot(i-Xe.position.x,t-Xe.position.z)/Xe.scale.x;return e<5.9?.115:ut(.1,0,ct((e-9.4)/.3))};function PM(i){let t=[],n=[Vt,7.7,28.3];if(i){for(let s=0;s<40;s++){let[r,a]=uf(s/40*rt);t.push([r,a,.72,1.95,10/40])}t.push([Vt,.1,1.75,1.3,1],[Vt,.1,1.1,3,1])}else for(let s=0;s<Vs;s++)t.push([...qm(s),.72,1.95,1]);for(let[s,r,a]of i?[[Mo.princess,.85,2.5],[Mo.pony,.7,2.2],[Mo.wag,1.05,2.1]]:[[vo.princess,.85,2.5],[vo.pony,1,2.2],[vo.wag,1.35,2.1]])t.push([Vt+s[0],s[1],r,a,1]);return(s,r)=>{let a=0;for(let[l,o,c,h,u]of t){if(o<r+.25)continue;let f=(o-r)/(n[2]-r);Math.abs(s+(n[0]-s)*f-l)<c&&.4+(n[1]-.4)*f<h&&(a+=u)}return Math.min(1,a)}}function IM(i,t){let e=Yt.list,n=RM();if(Yt.rings=0,!e.length){Yt.draw(Q.beat,0);for(let r of na)Yt.float(...r);na.length=0,Yt.rings&&(Yt.ring.count=Yt.rings,Yt.ring.visible=!0,Yt.ring.instanceMatrix.needsUpdate=!0);return}if(n){let r=`${Q.party?1:0}|${e.length}`;if(_.kidP!==r&&_.phase!=="leave"){_.kidP=r;let a=Q.party;{let l=a?Mo:vo;Yt.settle(dm(e.length,Vt,[[...l.princess,1.45],[...l.pony,1.5],[...l.wag,1.7]],PM(a)))}}}else for(let r of e)Km(r);let s=[];for(let r of[..._.line,..._.hidden,..._.lane])r.rig.root.visible&&(r.st==="plaza"||r.st==="lane"||r.st==="run")&&s.push([r.x,r.z,r.rig.r*r.scale*.85]);if(n&&(s.push([_t.x,_t.z,.85],[Dt.x,Dt.z,.8],[Z.x,Z.z,1.1]),dt&&s.push([Vt,dt.z,1.35*dt.s])),Yt.step(i,Q.beat,{speed:n?6.5:5.4,blocks:s,wet:Qm,floor:CM,face:n?r=>(Vt-r.x)*.035:()=>.42}),Yt.draw(Q.beat,Q.party?.17:_.phase==="march"||_.phase==="full"?.1:.06),na.length){for(let r of na)Yt.float(...r);Yt.ring.count=Yt.rings,Yt.ring.visible=!0,Yt.ring.instanceMatrix.needsUpdate=!0,na.length=0}}function Ss(i,t){let e=null,n=1;for(let s of Yt.list){if(s.a||!s.vis||s.home)continue;let[r,a]=Ot(s.x,s.y+s.jy+Ku*.5,s.z),l=.3*Fi(s.z)+12,o=Math.hypot(i-r,t-a)/l;o<n&&(n=o,e=s)}return e}function LM(i,t,e){let n=Ss(i,t);if(!n)return null;let[s,r]=Ot(n.x,n.y+n.jy+Ku*.5,n.z),a=Math.hypot(i-s,t-r),l=a<.3*Fi(n.z)+2,o=ji(i,t,[...e,_t,Dt],.92,0);return o&&(o.z>n.z||!l)||Di(i,t,Z.x,1.2+nn(Z.x),Z.z,.95*Z.scale,0)&&(Z.z>n.z||!l)||bo(i,t)&&(dt.z>n.z||!l)||Cn.some(c=>{if(c.st!=="air"&&c.st!=="rest")return!1;let[h,u]=Ot(c.x,c.y,c.z);return Math.hypot(i-h,t-u)<a})?null:n}function Tm(i){if(Yt.jump(i,5.4),Q.sfx("giggle",8),_.time<(_.waveT||0))return;_.waveT=_.time+.55;let t=0;Yt.list.filter(n=>!n.home).map(n=>[Math.hypot(n.x-i.x,n.z-i.z),n]).sort((n,s)=>n[0]-s[0]).forEach(([n,s],r)=>ue(n*.085,()=>{Yt.jump(s,4.2),r%4===0&&t++<9&&(Tn((s.i+r)%Mn,s.x,.6,s.z,z(-.5,.7),z(4.5,6),z(-.3,.3),{auto:z(.5,.8)}),Q.sfx("drop",r%6))}));for(let n of[..._.line,..._.hidden,_t,Dt])ue(.05+Math.hypot(n.x-i.x,n.z-i.z)*.085,()=>{n.st!=="arc"&&n.st!=="hold"&&(n.jump(3.4),n.happy=Math.max(n.happy,.5))})}function DM(i,t){if(!oe.on||_.arrive>.1)return!1;Hs.set(i/mn*2-1,1-t/on*2),ui.setFromCamera(Hs,qe);let e=ui.ray.origin,n=ui.ray.direction;if(n.y>-.01)return!1;let s=-e.y/n.y,r=e.x+n.x*s,a=e.z+n.z*s;if(a<-34||ef(r-oe.x,a)<.4)return!1;Q.sfx("splash"),Se("dot",r,.15,a,12,["#ffd3e2","#ffffff","#ffb0cd"],3.4,.12,.8,-9);for(let l of[5,0])Tn(l,r+z(-.3,.3),.3,a,z(-.5,.8)+1,z(5.5,7),ct(-a*.5,-2,3),{auto:1.4});for(let l of Yt.list)l.wet>.3&&ue(Math.hypot(l.x-r,l.z-a)*.1,()=>Yt.jump(l,3));for(let l of _.lane)l.st==="lane"&&Math.abs(l.x-oe.x)<3.2&&ue(Math.hypot(l.x-r,l.z-a)*.1,()=>{l.jump(3),l.happy=1});return!0}function NM(i,t){if(!oe.on||_.arrive>.1)return!1;for(let e=0;e<=8;e++){let n=ut(-jn,jn,e/8);if(Di(i,t,oe.x+n,ks(n)+.1,vn(oe.x)+.9,.36,6))return Q.sfx("plank",e%6),oe.bv=5,Se("dot",oe.x+n,ks(n)+.4,vn(oe.x)+1.1,5,["#ffe2a4","#ffffff"],2,.09),!0}return!1}function UM(i,t){for(let s of aa.slice(3))if(s.m.visible&&Di(i,t,s.m.position.x,s.y+5*s.s,s.z,6.6*s.s,0)){s.sv=7,Q.sfx("boing",0);let[r,a]=ss(i,t,0);for(let l=0;l<3;l++)Tn([0,5,1][l],r+z(-.6,.6),a,1,z(-.5,1),z(1,3),.4,{auto:1.5});return Se("star",r,a,0,6,Yn,2.6,.11),!0}let[e,n]=Ot(Xe.position.x,Xe.position.y+6*Xe.scale.x,Xe.position.z);if(Math.hypot(i-e,t-n)<7*Xe.scale.x*Fi(Xe.position.z)+8){ft.sv+=9,Q.sfx("inside");let[s,r]=ss(i,t,0);return Se("star",s,r,0,9,Yn,2.8,.1),!0}return!1}var _r=i=>(Ie.set(i.x,i.y,i.z),ft.root.localToWorld(Ie),[Ie.x,Ie.y,Ie.z]);function FM(){for(let t of je.list)t.st="away",t.own=null;ft.root.updateWorldMatrix(!0,!1);let i=ft.wins.slice();Yt.list.forEach((t,e)=>{let n=1e9,s=null;for(let a of i){let l=Math.hypot(Vt+a.x*.86-t.x,a.y*.7);l<n&&(n=l,s=a)}t.a=null,t.jy=t.jv=0;let r=.1+e*.05;if(s){i.splice(i.indexOf(s),1);let[a,l,o]=_r(s),c=Math.min(1,s.s*.98);s.kid=t;let h=()=>{let[u,f,g]=_r(s);return[u,f-.42*s.s,g-.02]};t.win=h,Yt.arc(t,{x:a,y:l-.42*s.s,z:o-.02,to:h,d:1.05,h:2.6,delay:r,done:u=>{u.home=!0,u.size=c,u.yaw=0,Q.sfx("drop",e%6)}})}else Yt.arc(t,{x:Vt+z(-.8,.8),y:.15,z:-6.6,d:.95,h:2.4,delay:r,done:a=>{a.home=!0,a.vis=!1}})})}function e0(i){if(!i||!i.on)return;i.on=!1;let t=ft.wins.filter(r=>!r.on).length;Q.sfx("lamp",t-1),ft.sv+=.8;let[e,n,s]=_r(i);for(let r=0;r<6;r++)gn(r%2?"star":"glow",e+z(-.3,.3),n+z(0,.4),s+.4,z(-.3,.3),z(.5,1.1),0,r%2?z(.09,.16):z(.2,.34),En(["#fff3c0","#ffd0e6","#d9ccff"]),z(.8,1.4),-.2,.6);i.kid&&(i.kid.asleep=!0,i.kid.sv-=2)}function n0(i,t){Se("star",...ss(i,t,-2),5,["#fff3c0","#d9ccff","#ffd0e6"],1.6,.12),Q.sfx("note",(1-t/on)*6|0)}function OM(i,t){if(_.lights&&!_.dark&&i0(i,t))return;if(Jt.rig.root.visible&&Di(i,t,Jt.x,Jt.y,Jt.z,1.7,26)){Jt.jump(4),Jt.happy=1.4,Q.sfx("moon"),Se("star",Jt.x,Jt.y,Jt.z+1.4,8,["#fff3c0","#ffffff"],2.6,.16);return}let e=ji(i,t,[..._.line,..._.hidden,_t,Dt].filter(s=>s.rig.root.visible),1.1)||(Z.root.visible&&Di(i,t,Z.x,1.2,Z.z,.95*Z.scale)?Dt:null);if(e){e.sqv+=4,e.happy=1.6,e.sv+=3,Q.sfx("giggle",e.kind??5),Se("heart",e.x,e.y+e.h,e.z+.4,6,["#ff8fb8","#ffffff"],2.2,.13),e===Dt&&(Z.sqv-=3);return}let n=Ss(i,t);if(n){Yt.jump(n,4),Q.sfx("giggle",8);return}if(bo(i,t)){dt.sv+=5,Q.sfx("boing",1),Se("dot",Vt,2.4,dt.z+1.6,7,["#ffffff","#ffd0e2"],2.6,.1);return}n0(i,t)}function i0(i,t,e){if(_.dark)return;let n=1e9,s=null;for(let r of ft.wins)if(r.on){let[a,l,o]=_r(r),[c,h]=Ot(a,l,o),u=Math.hypot(c-i,h-t);u<n&&(n=u,s=r)}return s&&n<(e?34:110)?(e0(s),!0):!1}var zM=new Ft("#ffd95e"),BM=new Ft("#7d6cc4");function kM(i){for(let e of Yt.list)e.home&&e.win&&([e.x,e.y,e.z]=e.win());let t=ft.trim.geometry;for(let e of ft.wins){let n=e.on?_.lights?1.18+.1*Math.sin(_.time*3+e.x):1:0;if(Math.abs(n-e.k)<.004)continue;e.k=re(e.k,n,e.on?6:9,i),hi.copy(BM).lerp(zM,Math.min(1,e.k));let s=t.attributes.color,r=t.attributes.aM;for(let a=e.a;a<e.b;a++)s.setXYZ(a,hi.r,hi.g,hi.b),r.setY(a,.12+.63*e.k);s.needsUpdate=r.needsUpdate=!0,e.kid&&!e.on&&(e.kid.size=Math.min(e.kid.size??1,.25+e.k*.8),e.k<.06&&(e.kid.vis=!1))}}var pe={x:-1,d:15.5,y:4.2,py:2.2};function Mf(i,t){let e=(_.line.length?Yc(_.line.length-1):0)-qn-.35-2-1.35,n=2.95,s=Math.max((n-e)/2,5.2),r=(n+e)/2,a=qe.aspect,l=Math.tan(qe.fov*Math.PI/360),o=Math.max(s/(l*a),13.2),c=4.15+(o-15)*.1,h=c-o*.131+Math.max(0,o-15)*.15,u=_.arrive;if(u>0){let d=_.phase==="party"||_.phase==="bloom"||_.phase==="free"||_.phase==="leave",p=Math.max(28.6,9.4/(l*a));p-=d?.5:0;let y=_.lz=re(_.lz||0,_.lights&&!_.dark?1:0,1.3,i);p-=4.6*y;let S=7.7+.5*y,b=Math.sin(_.time*.16)*(d?.45:.3);r=ut(r,Vt+b,u),o=ut(o,p,u),c=ut(c,S,u),h=ut(h,S-p*.088+1.1*y,u)}t&&Object.assign(pe,{x:r,d:o,y:c,py:h});let f=2.6;pe.x=re(pe.x,r,f,i),pe.d=re(pe.d,o,f,i),pe.y=re(pe.y,c,f,i),pe.py=re(pe.py,h,f,i),_.zoom=re(_.zoom,0,3,i),_.shake=re(_.shake,0,6,i);let g=_.shake*Math.sin(_.time*60)*.35;qe.position.set(pe.x+.5*(1-u)+Math.sin(_.time*.3)*.12,pe.y+g,pe.d-_.zoom*.35),qe.lookAt(pe.x,pe.py+g*.5,0),qe.updateMatrixWorld();let x=mi.sun;x.target.position.set(pe.x,0,-2*u),x.position.set(pe.x-9,17,13),x.target.updateMatrixWorld()}var qs=new Map;function Ot(i,t,e){return Ve.set(i,t,e).project(qe),[(Ve.x+1)/2*mn,(1-Ve.y)/2*on]}var Fi=i=>on/(2*Math.tan(qe.fov*Math.PI/360)*Math.max(1,qe.position.z-i));function ji(i,t,e,n=1.12,s=12){let r=null,a=1;for(let l of e){if(!l.rig.root.visible||l.st==="arc"||l.st==="in")continue;let[o,c]=Ot(l.x,l.y+l.jy+l.ground+l.h*.5,l.z),h=Fi(l.z),u=(i-o)/(l.rig.r*l.scale*h*n+s),f=(t-c)/(l.h*.5*h*n+s),g=u*u+f*f;g<a&&(a=g,r=l)}return r}function Di(i,t,e,n,s,r,a=14){let[l,o]=Ot(e,n,s);return Math.hypot(i-l,t-o)<r*Fi(s)+a}function VM(i,t,e){Q.unlock(),_.idle=0,_.touched=!0;let n={x:t,y:e,x0:t,y0:e,t:_.time,mode:"sweep",lx:t,ly:e,ls:_.time};qs.set(i,n);let s=_.arrive>.5,r=[..._.line,..._.lane,..._.hidden];if(_.phase==="leave"){n.mode="lamp",OM(t,e);return}if(_.phase==="leave2"){n0(t,e);return}if(Jt.rig.root.visible&&Di(t,e,Jt.x,Jt.y,Jt.z,1.7,26)){_M();return}if(dt&&dt.s>.9)for(let l=0;l<3;l++){let o=dt.candles[l];if(o.lit&&(o.m.getWorldPosition(Ie),Di(t,e,Ie.x,Ie.y+.9,Ie.z,.42,22))){yf(l),n.mode="blow";return}}if(!s){let l=SM(t,e);if(l&&!ji(t,e,[...r,_t,Dt],.62)&&!Ss(t,e)){n.mode="done",Zm(l);return}}if(r0(t,e,ji(t,e,[...r,_t,Dt],.92,0)?20:44))return;{let l=LM(t,e,r);if(l){Tm(l),n.mode="done";return}}let a=ji(t,e,r);if(a&&a.z<0&&bo(t,e)&&(a=null),a){n.mode="press",n.b=a,a.held=!0,a.happy=.6,Q.sfx("pop");return}if(ji(t,e,[_t],1.05)){Bm(),n.mode="done";return}if(!a0(t,e,n,40)){if(bo(t,e)){Hm(),n.mode="done";return}{let l=vf(t,e);if(l){jm(l),n.mode="done";return}}if(Di(t,e,Z.x,1.2+nn(Z.x),Z.z,.95*Z.scale)||ji(t,e,[Dt])){cM(),n.mode="done";return}{let l=Ss(t,e);if(l){Tm(l),n.mode="done";return}}if(_.phase==="gate"){let[l,o]=Ot(Vt,3.7,-6),[c,h]=Ot(Vt,.1,-6),u=1.45*Fi(-6);if(Math.abs(t-l)<u&&e>o-6&&e<h+14){Xm(),n.mode="done";return}}if(!s&&bM(t,e)){n.mode="done";return}if(s){n.mode="throw",km(t,e),n.ls=_.time;return}if(_.title>0)for(let l of as){let[o,c]=sh(l);if(Math.hypot(t-o,e-c)<46){l.v+=4,l.rv+=z(-9,9),Q.sfx("note",l.i%6),Se("star",l.wx,l.wy,.4,6,Yn,2.6,.09),n.mode="letters";return}}{let l=cf(t,e);if(l){GM(l),n.mode="done";return}}if(Wm(t,e)){n.mode="bow";return}for(let l of Xs)if(Di(t,e,l.m.position.x,l.y,l.m.position.z,2.6*l.s*.7,4)){if(l.sv+=6,Q.sfx("boing",2),_.time-l.cd>.8){l.cd=_.time;let o=es(),c=o.cx+(t/mn*2-1)*o.hw*.92;for(let h=0;h<4;h++)ue(h*.09,()=>Tn(z(Mn)|0,c+z(-.8,.8),7.5,z(-.2,1.4),0,-1,0,{auto:1.7}))}n.mode="done";return}if(NM(t,e)||DM(t,e)||UM(t,e)){n.mode="done";return}{let l=null,o=34;for(let c of gi){let[h,u]=Ot(c.x,.42,c.z),f=Math.hypot(h-t,u-e);f<o&&(o=f,l=c)}if(l){l.t?(l.v+=7,Q.sfx("note",l.i%5),Se("star",l.x,.8,l.z,3,Yn,2,.08)):o0(l),n.mode="done";return}}{let l=hf(t,e);if(l>=0){_o[l]=1,Q.sfx("plank",l%6),Se("dot",...ss(t,e,.9),4,["#ffe2a4","#ffffff"],1.8,.08),n.mode="done";return}}Se("star",...ss(t,e,1.5),5,Yn,2.2,.08),Q.sfx("note",(1-e/on)*6|0)}}function cf(i,t){let e=null,n=1;for(let s of Ui){if(!s.m.visible)continue;let[r,a]=Ot(s.x,s.y*s.s,s.z),l=Math.hypot(i-r,t-a)/(s.r*s.s*Fi(s.z)+6);l<n&&(n=l,e=s)}return e}function GM(i){if(i.sv+=7,Q.sfx("boing",i.i%3),!(_.time-i.cd<.6)){i.cd=_.time;for(let t=0;t<4;t++)Tn((i.k+t)%Mn,i.x+z(-.7,.7),i.y*i.s+z(-.3,.4),i.z+.5,z(-.6,1.8)+(_.run?1.5:0),z(3,6),z(2,4)-i.z*.35,{auto:1.5});Se("star",i.x,i.y*i.s,i.z+1,6,Yn,3,.13)}}var ss=(i,t,e)=>{Hs.set(i/mn*2-1,1-t/on*2),ui.setFromCamera(Hs,qe);let n=ui.ray.origin,s=ui.ray.direction,r=(e-n.z)/s.z;return[n.x+s.x*r,n.y+s.y*r,e]};function Am(i){let[t,e]=Ot(i.x,i.y*i.s,i.z);return t>60&&t<mn-60?[t,e]:null}function hf(i,t){if(_.arrive>.1)return-1;Hs.set(i/mn*2-1,1-t/on*2),ui.setFromCamera(Hs,qe);let e=ui.ray.origin,n=ui.ray.direction;if(n.y>-.01)return-1;let s=-(e.y-.1)/n.y,r=e.x+n.x*s,a=e.z+n.z*s;return Math.abs(a-vn(r))>1?-1:Lm(r)}function s0(i){return oe.on&&Math.abs(Ot(oe.x,0,5)[0]-i)<mn*.3}function sh(i){return i.m.getWorldPosition(Ie),i.wx=Ie.x,i.wy=Ie.y,Ot(Ie.x,Ie.y,Ie.z)}function r0(i,t,e=44){for(let n of Rn){let[s,r]=Ot(n.x,n.y,n.z);if(Math.hypot(s-i,r-t)<e){Rn.splice(Rn.indexOf(n),1),Q.sfx("note",n.i%6),Se("star",n.x,n.y,n.z,10,[n.c,"#ffffff"],3,.11);let a=Tn(n.k,n.x,n.y,n.z,0,2,0,{s:1});return a&&th(a,.12),!0}}return!1}function a0(i,t,e,n=52){let s=0;for(let r of Cn)if((r.st==="air"||r.st==="rest")&&r.t>.12){let[a,l]=Ot(r.x,r.y,r.z);Math.hypot(a-i,l-t)<n&&th(r,s*.05)&&(s++||Q.sfx("drop",r.k),Se("dot",r.x,r.y,r.z,3,Ni[r.k],2,.07))}return s}function HM(i,t,e){let n=qs.get(i);if(!n)return;let s=t-n.x,r=e-n.y;n.x=t,n.y=e,_.idle=0;let a=Math.hypot(t-n.x0,e-n.y0);if(n.mode==="lamp"){_.lights&&i0(t,e,!0);return}if(_.arrive>.5&&_.phase!=="gate"&&_.phase!=="arrive"&&_.phase!=="greet"&&(n.mode==="done"?a>40:n.mode==="press"&&a>95)&&(n.b&&(n.b.held=!1,n.b=null),n.mode="throw",n.lx=t,n.ly=e),n.mode==="throw"){let l=vf(t,e);l&&l!==n.bq&&(n.bq=l,jm(l))}if(n.mode==="press"){let l=n.b;a>26&&(l.st==="line"||l.st==="lane")&&_.phase==="march"?(n.mode="drag",l.held=!1,n.from=l.st==="line"?l.slot:-1,n.from>=0?(_.line.splice(n.from,1),xf()):_.lane.splice(_.lane.indexOf(l),1),l.st="hold",l.jy=l.jv=0,l.ax=l.x,_.gap=-1,Q.sfx("giggle",l.kind),l.sqv+=5,n.vx=0):(n.rub=(n.rub||0)+Math.hypot(s,r),n.rub>60&&(n.rub=0,l.happy=1,l.sv+=s>0?3:-3,Q.sfx("giggle",l.kind),Se("heart",l.x,l.h,l.z+.3,3,"#ff8fb8",1.8,.1)))}if(n.mode==="drag"&&(n.vx=s),n.mode==="bow"||n.mode==="sweep"&&_.arrive<.5){let l=Math.hypot(s,r),o=Math.max(1,Math.ceil(l/26));for(let c=1;c<=o;c++)Wm(t-s*(1-c/o),e-r*(1-c/o))}if(n.mode==="sweep"||n.mode==="letters"||n.mode==="done"){n.mode;let l=Math.hypot(t-n.lx,e-n.ly);if(l>16){if(n.lx=t,n.ly=e,a0(t,e,n),r0(t,e),l>0){let[o,c,h]=ss(t,e,2.4);gn("star",o,c,h,z(-.4,.4),z(-.2,.6),0,z(.05,.1),En(Yn),.6,-1.5)}for(let o of gi)if(!o.t){let[c,h]=Ot(o.x,.5,o.z);Math.hypot(c-t,h-e)<44&&o0(o)}if(n.mode==="letters")for(let o of as){let[c,h]=sh(o);Math.hypot(t-c,e-h)<44&&Math.abs(o.v)<1&&(o.v+=4,o.rv+=z(-8,8),Q.sfx("note",o.i%6))}}}if((n.mode==="blow"||n.mode==="throw")&&dt&&dt.s>.9)for(let l=0;l<3;l++){let o=dt.candles[l];o.lit&&(o.m.getWorldPosition(Ie),Di(t,e,Ie.x,Ie.y+.9,Ie.z,.4,12)&&yf(l))}n.mode==="throw"&&Math.hypot(t-n.lx,e-n.ly)>34&&_.time-n.ls>.11&&(n.lx=t,n.ly=e,n.ls=_.time,km(t,e))}function o0(i){i.t=1,Q.sfx("note",i.i%5),Se("star",i.x,.8,i.z,4,Yn,2,.08),Math.random()<.4&&Tn(z(Mn)|0,i.x,.7,i.z,0,5,0,{auto:.8})}function Sf(i,t){let e=qs.get(i);if(!e)return;qs.delete(i);let n=e.b;if(n&&(n.held=!1,e.mode==="press"&&!t&&(n.st==="lane"?_.phase==="march"&&_.line.length<Vs?nf(n):vm(n):(n.st==="line"||n.st==="plaza")&&(vm(n),_.bloom&&Hm(ns.some(s=>s.b===n)&&bo(e.x,e.y)?void 0:n))),e.mode==="drag")){let s=_.gap>=0?_.gap:e.from;_.gap=-1,s>=0&&_.line.length<Vs&&_.phase==="march"?(e.from>=0&&(n.wasIn=!0),nf(n,s)):e.from>=0&&_.line.length<Vs?nf(n,e.from):(n.st="lane",n.jy=n.y,n.y=0,n.z=n.tz,n.jv=0,_.lane.push(n))}}var l0=i=>{let t=gr.getBoundingClientRect();return[i.clientX-t.left,i.clientY-t.top]};gr.addEventListener("pointerdown",i=>{i.preventDefault();try{gr.setPointerCapture(i.pointerId)}catch{}VM(i.pointerId,...l0(i))});gr.addEventListener("pointermove",i=>{i.preventDefault(),HM(i.pointerId,...l0(i))});gr.addEventListener("pointerup",i=>{i.preventDefault(),Q.unlock(),Sf(i.pointerId,!1)});for(let i of["pointercancel","lostpointercapture"])gr.addEventListener(i,t=>Sf(t.pointerId,i==="pointercancel"));for(let i of["touchstart","touchmove","touchend","gesturestart","gesturechange","contextmenu","dblclick","selectstart"])document.addEventListener(i,t=>{t.cancelable&&t.preventDefault(),i==="touchend"&&Q.unlock()},{passive:!1});document.addEventListener("visibilitychange",()=>{if(document.hidden){for(let i of[...qs.keys()])Sf(i,!0);Q.ctx&&Q.ctx.suspend().catch(()=>{})}else Q.ctx&&(Q.ctx.resume().catch(()=>{}),sa=0)});function WM(i){let t=(i%8+8)%8,e=_.run>.5;if(e)for(let s=-1;s<_.line.length+2;s++)Zc[(s+60)%60]=1;oe.on&&e&&[_t,..._.line].filter(r=>nn(r.x)>.06).length&&Q.sfx("plank",i);let n=_.line[t];if(n&&(n.st==="line"||n.st==="plaza")&&_.phase!=="arrive"&&(n.sing=.42,n.jump(_.phase==="party"||_.phase==="bloom"?4.4:3.6),(!Q.party||i%2===0)&&iM(n,t)),i%4===3&&_.line.length>=6&&e)for(let s of _.line)s.st==="line"&&(s.spin=rt);if(Q.party){let s=i%8;for(let r of[..._.line,..._.hidden])r.st==="plaza"&&(s===3&&(r.spin=rt),s===7&&r.jump(6.2));if(s===7){_t.jump(4),Dt.jump(4);for(let r of Yt.list)ue(.04*(r.x-Vt+9),()=>Yt.jump(r,4.4))}ft.sv+=s%2?.5:.9,_.bloom&&i%2===0&&(ft.sv+=1.2),dt&&(dt.sv-=.9)}if(_.phase==="free"&&i%6===0&&yr(i/6%Mn|0,Vt+z(-9,9),z(9,14),-15,z(.7,1.1)),i%2===0)for(let s of Ui)_.line.length>=2&&(s.sv+=.4+_.line.length*.12);for(let s of _.lane)s.st==="lane"&&Math.random()<.3&&s.jump(z(3,5));Z.sqv-=.5}function c0(i,t){_.time+=i,_.t+=i,_.idle+=i;let e=Q.beat;Q.update(t??i);let n=ct(Q.beat-e,0,1.2),s=Math.floor(Q.beat);s!==_.last&&(_.last=s,WM(s));for(let w=xo.length-1;w>=0;w--)if((xo[w].t-=i)<=0){let M=xo[w].f;xo.splice(w,1),M()}mi.update(i);let r=_.line.length,a=n*qn*_.run;_.S+=a;let l=0;if(_.phase==="march"&&(_.nextIn-=i,_.nextIn<=0&&_.lane.length<3&&_.pool.length&&r+_.lane.length<10&&(Jc(!1),_.nextIn=3),_.nextAmb-=i,_.nextAmb<0&&_.touched)){_.nextAmb=z(1.3,2.6);let w=es();Tn(z(Mn)|0,w.cx+w.hw+1,.17,Math.random()<.6?z(1.3,2.3):z(3.2,4.2),0,0,0,{st:"rest",s:1})}if(_.phase==="full"&&_.t>4.1&&!(oe.on&&oe.x>-13&&oe.x<9)&&xM(),_.phase==="arrive"){let w=Ue(0,5.2,_.t);if(_.near=w,l=a*1.1*Math.sin(w*Math.PI),_.arrive=Ue(1.4,5.4,_.t),_.t>4.9&&(_.run=re(_.run,0,5,i)),_.t>3.4&&!_.seated){_.seated=!0;for(let M of[..._.lane])M.st="run",_.hidden.push(M),M.wave=!0,M.tscale=1;for(;_.hidden.length<2&&_.pool.length;){let M=Pm(_.pool.shift());M.rig.root.visible=!0,M.x=es().cx+es().hw+2,M.z=1,M.y=0,M.st="run",M.scale=M.tscale=1,M.jy=M.jv=0,_.hidden.push(M)}_.lane=[],_.hidden.forEach((M,C)=>{M.tx=Vt+(C%2?.75:-.75),M.tz=-5,M.tyaw=0,M.go=3.2})}_.t>5.6&&(_.phase="greet",_.t=0,_.run=0)}if(_.phase==="greet"){if(_.run=0,_.t>.9&&!_.slip){_.slip=!0,ft.openT=.62,Q.sfx("drop");for(let w of _.hidden)w.jump(4.5),w.happy=1;Q.sfx("giggle",4)}if(_.t>1.6&&_.slip===!0&&(_.slip=2,_.hidden.forEach((w,M)=>{w.tz=-7.5,w.tx=Vt+(M%2?.5:-.5),w.tyaw=0,w.go=5})),_.t>2.9&&_.slip===2&&(_.slip=3,ft.openT=0,ue(.35,()=>{Q.sfx("knock"),ft.rattle=.7,ft.sv+=1.5})),_.t>3.6){for(let w of _.hidden)w.st="in";_.phase="gate",_.t=0,_.idle=2}}if(_.phase==="gate"&&(Math.floor(_.t/3.2)!==_.tk&&(_.tk=Math.floor(_.t/3.2),_.tk&&(Q.sfx("inside"),ft.rattle=.55,ue(.5,()=>Q.sfx("giggle",5)))),_.idle>24&&(_.idle=12,Bm(),Xm())),_.phase==="party"&&dt&&(dt.z=re(dt.z,.1,1.7,i),dt.s=re(dt.s,1.32,1.9,i)),_.phase==="party"&&_.idle>30&&_.t>45){let w=dt.candles.findIndex(M=>M.lit);w>=0&&(yf(w),_.idle=24)}if(_.phase==="bloom"&&_.t>7&&(_.phase="free",_.t=0,Jt.rig.root.visible=!0,Jt.st="on",Jt.x=Vt-11.9,Jt.y=-3,Jt.z=-13,Jt.scale=Jt.tscale=1.45,Jt.tyaw=Jt.yaw=.25),(_.phase==="free"||_.phase==="leave")&&(Jt.y=re(Jt.y,9.3,1.5,i)),_.phase==="leave"){if(_.t>4.5&&!_.bedShut&&(_.bedShut=!0,ft.openT=0,ue(.3,()=>{Q.sfx("knock"),ft.sv+=2;for(let C=0;C<14;C++)gn(C%2?"heart":"star",Vt+z(-5,5),z(3,9),-4.6,0,z(.5,1.1),0,z(.14,.26),En(["#ffd0e6","#fff3c0","#d9ccff"]),z(1.2,1.9),0,.4)})),_.t>5&&!_.lights&&(_.lights=_.time,_.idle=0,_.lampT=0,Q.night=!0),_.lights&&!_.dark){let C=ft.wins.filter(D=>D.on);if(C.length)_.idle>6&&_.time>_.lampT&&(_.lampT=_.time+.75,e0(C[C.length-1]));else{_.dark=_.time+1.7,Q.sfx("moon"),Jt.happy=3;for(let D=0;D<26;D++)ue(D*.05,()=>gn(D%3?"star":"glow",Vt+z(-9,9),z(8,13.4),-10,0,.15,0,z(.1,.24),En(["#fff3c0","#ffd0e6","#d9ccff"]),z(1.2,2.2),0,.4))}}let w=_.dark?_.time-_.dark:-1,M=ut(-24,24,Ue(.1,2.1,w));ys.visible=w>0,ys.position.x=M<-1?Math.min(0,M):M,w>1.1&&!_.swapped&&(_.swapped=!0,Ym(!1),_.phase="leave2",_.t=2.1)}_.phase==="leave2"&&(ys.visible=!0,ys.position.x=ut(0,34,Ue(2.25,3.4,_.t)),_.t>3.4&&(ys.visible=!1,_.swapped=!1,_.phase="march",_.t=0)),_.phase==="march"&&_.seated&&(_.seated=!1,_.slip=!1,_.tk=0);let o=r/Vs*(_.arrive||_.phase!=="arrive",1);_.camP=re(_.camP,_.phase==="march"||_.phase==="full"||_.phase==="leave2"?o:1,1.4,i);let c=_.near=_.phase==="march"||_.phase==="full"||_.phase==="leave2"?0:_.phase==="arrive"?_.near:1,h=_.camP,u=ut(ut(pe.x+11.5,pe.x+7.5,h),Vt,c),f=ut(ut(-74,-50,h),0,1-(1-c)**1.6),g=ut(ut(.72,.92,h),1,c);Xe.position.set(u,ut(1.1,0,Ue(.5,1,c)),f),Xe.scale.setScalar(g),la.visible=c<.9,la.position.y=ut(-3.6,-6,c),oa.visible=c>.05,oa.position.y=-Xe.position.y/g,ft.sv+=(-ft.sq*120-ft.sv*7)*i,ft.sq+=ft.sv*i;let x=ft.sq*.02+(_.bloom?Math.abs(Math.sin(Q.beat*Math.PI))*.035:0);ft.root.scale.set(.86*(1-x*.5),.86*(1+x),.86),ft.root.rotation.z=_.bloom?Math.sin(Q.beat*Math.PI)*.014:0,ft.rattle=Math.max(0,ft.rattle-i*2.4),ft.open=re(ft.open,ft.openT>0?ft.openT:ft.openT+(_.phase==="gate"?_.knocks*.07:0),ft.openT===1?5:9,i);let m=Math.sin(_.time*55)*ft.rattle*.06;ft.doors[0].rotation.y=-ft.open*1.95+m,ft.doors[1].rotation.y=ft.open*1.95-m,ft.room.visible=c>.5,uM(i),hn.position.set(ut(u-3,Vt,c),ut(-4.2,-3,c),-92),hn.scale.setScalar(ut(1,1.95,c)),hn.scale.x*=ut(1,1.05,c),rs.forEach((w,M)=>{w.on&&w.k<1&&(w.k=Math.min(1,w.k+i*.62),w.m.geometry.setDrawRange(0,Math.floor(Ue(0,1,w.k)*90)*48)),w.on&&(w.m.material.opacity=.9+.1*Math.sin(Q.beat*Math.PI+M*.5)),w.p>0&&(w.p=Math.max(0,w.p-i*1.6),w.m.material.color.set(w.col).lerp(nh,w.p*.6))});let d=_.S/qn,p=d-Math.floor(d),y=Math.floor(d),S=es(),b=Math.floor((S.cx-S.hw-2)/qn);for(let w=0;w<30;w++){let M=(b+w-p+1)*qn,C=((y+b+w+1)%4+4)%4,D=vn(M),L=1;if(c>0){let J=Math.hypot(M-u,D-f);L=ct((J-9.4)/1.4)*(1-Ue(.55,.85,c))}let U=Math.round(-M/qn),k=_.run>.5&&U>=-1&&U<58?Zc[(U+59)%60]:0,q=U>=0&&U<=r+3?1:0,V=_o[Lm(M)];me.position.set(M,.02+nn(M)-Math.max(k*q*.055,V*.075)-(1-L)*.4,D),me.rotation.set(0,-Math.atan((vn(M+.1)-vn(M-.1))/.2)*.9,Math.atan((nn(M+.1)-nn(M-.1))/.2)),me.scale.set(L||1e-4,L||1e-4,L||1e-4),me.updateMatrix(),ci.setMatrixAt(w,me.matrix),hi.copy(Im[C]),q&&hi.lerp(nh,k*.55),V&&hi.lerp(XM,V*.8),ci.setColorAt(w,hi)}for(let w=0;w<64;w++)Zc[w]=Math.max(0,Zc[w]-i*3.2),_o[w]=Math.max(0,_o[w]-i*1.7);ci.instanceMatrix.needsUpdate=!0,ci.instanceColor.needsUpdate=!0,ci.visible=c<.86;let P=(w,M)=>{let C=S.hw*(pe.d-w.z)/pe.d+M;return w.x-=a,w.z+=l,w.x<S.cx-C?(w.x+=C*2,!0):(w.x>S.cx+C+1&&(w.x-=C*2),!1)};MM(i,a,l,c);let E=(w,M=0)=>oe.on?ct((Math.abs(w.x-oe.x)-2.55-M)*2.5):1,v=(w,M)=>E(w,M)*R(w),R=w=>c>0?ct((Math.hypot(w.x-u,w.z-f)-10)/2)*(w.z>5.5&&c>.3?0:1)*(w.z>f-12&&Math.abs(w.x-u)<9&&c>.6?0:1):1;for(let w=0;w<df;w++){let M=pf[w];P(M,1)&&!l&&(M.z=Nm(w)),M.z>12&&(M.z-=27),me.position.set(M.x,.035,M.z),me.rotation.set(0,M.a,0),me.scale.setScalar(M.s*v(M)+1e-4),me.updateMatrix(),Ws.setMatrixAt(w,me.matrix)}Ws.instanceMatrix.needsUpdate=!0;for(let w of gi){P(w,1)&&(w.t=0,w.b=0),w.z>12&&(w.z-=25),w.v+=((w.t-w.b)*120-w.v*11)*i,w.b+=w.v*i;let M=w.s*(.5+w.b*.62)*v(w);me.position.set(w.x,0,w.z),me.rotation.set(0,Math.sin(w.w)*.3+w.b*0,Math.sin(Q.beat*Math.PI+w.w)*(.06+r*.012)),me.scale.set(M+1e-4,M*(1+Math.sin(Q.beat*rt)*.03)+1e-4,M+1e-4),me.updateMatrix(),af[w.k].setMatrixAt(w.i,me.matrix)}for(let w of af)w.instanceMatrix.needsUpdate=!0;for(let w of Ui){P(w,2.4)&&!l&&(w.z=Li.some(D=>D.on&&D!==oe&&Math.abs(D.x-w.x)<3.1)?z(-12.5,-9):z(-11.5,-4.4),w.s=z(.9,1.22)),w.z>8&&(w.z=-26),w.sv+=(-w.sq*110-w.sv*5)*i,w.sq+=w.sv*i;let M=v(w,.8);w.m.visible=M>.01;let C=w.sq*.055;w.m.position.set(w.x,0,w.z),w.m.scale.set(w.s*M*(1-C*.5),w.s*M*(1+C),w.s*M*(1-C*.5)),w.m.rotation.z=Math.sin(Q.beat*Math.PI+w.i)*.02*Math.min(4,r)*.5}for(let w of aa)if(w.x-=a*w.par,w.x<-62&&(w.x+=118),w.m.position.x=w.x+pe.x+5,w.par<.125?w.m.position.y=w.y:w.m.position.y=w.y-c*0,w.m.visible=!(c>.4&&Math.abs(w.m.position.x-Vt)<13&&w.z>-60),w.sq||w.sv){w.sv+=(-w.sq*110-w.sv*5)*i,w.sq+=w.sv*i;let M=w.sq*.09;w.m.scale.set(w.s*(1-M*.5),w.s*(1+M),w.s*(1-M*.5))}for(let w of Xs){w.y=w.y0-3.6*(1-Ue(0,1,_.arrive)),w.m.position.y=w.y,w.x-=i*.12+a*.02,w.x<-52&&(w.x+=100),w.sv+=(-w.sq*80-w.sv*4)*i,w.sq+=w.sv*i;let M=w.sq*.05;w.m.position.x=w.x+pe.x,w.m.scale.set(w.s*(1-M),w.s*(1+M),w.s)}if(_.title>0){_.title<1&&(_.title=Math.max(0,_.title-i*.55));let w=Math.min(S.hw*1.66,13.5),M=w/jv;ra.position.set(S.cx+.15,pe.py+pe.d*Math.tan(qe.fov*Math.PI/360)*.67,0),ra.scale.setScalar(M);for(let C of as){C.v+=(-C.y*90-C.v*6)*i,C.y+=C.v*i,C.rv+=(-C.rz*70-C.rv*5)*i,C.rz+=C.rv*i;let D=_.title<1?Ue(0,.35,(1-_.title)*1.35-C.i*.06):0;C.m.position.set(C.x,C.y*.12+Math.sin(Q.beat*Math.PI-C.i*.55)*.05+D*5,0),C.m.rotation.set(0,Math.sin(Q.beat*Math.PI*.5-C.i*.4)*.1,C.rz*.3+D*1.4+Math.sin(C.i*2.1)*.06)}_.title<=0&&ge.remove(ra)}qM(i,r,c),IM(i,c),EM(i),kM(i),YM(i,a),QM(i,a),ZM(i),Mf(i)}var nh=new Ft("#fffbe0"),XM=new Ft("#fff27a"),uf=i=>(i-=.3*Math.sin(i),[Vt+.3+Math.sin(i)*5.7,.9+Math.cos(i)*3.6,.5*Math.cos(i)]);function qM(i,t,e){let n=_.phase==="greet"||_.phase==="gate"||_.phase==="party"||_.phase==="bloom"||_.phase==="free"||_.phase==="leave"||_.phase==="arrive"&&_.t>3.4,s=Q.beat,r=Q.party?4:Math.min(3,t>>1),a=qn,l=Q.party&&_.t>2.6||_.phase==="bloom"||_.phase==="free"||_.phase==="leave";l?_.ringA=(_.ringA||0)+i*.21:_.ringA=0,_.phase==="leave"&&[..._.line,..._.hidden].forEach((m,d)=>{m.st==="bed"&&yM(m,d,i,s)});for(let m of _.line)if(m.st!=="bed"){if(m.st==="arc"){m.arcT+=i/m.arcD;let d=ct(m.arcT),p=Yc(m.slot),y=vn(p);m.x=ut(m.ax,p,d),m.z=ut(m.az,y,d),m.y=ut(m.ay,0,d)+Math.sin(d*Math.PI)*(m.arcH||2.1),m.yaw+=i*9,m.ground=(.12+nn(p))*d,d>=1&&(m.yaw=.5,rM(m))}else if(m.st==="line"&&!n){let d=m.slot;_.gap>=0&&d>=_.gap&&d++,m.tx=Yc(d),m.x=re(m.x,m.tx,9,i),m.z=vn(m.x),m.ground=.12+nn(m.x),m.tyaw=.5}else if(n){m.st!=="plaza"&&(m.st="plaza",m.go=3);let d,p;if(l){let y=_.line.length+_.hidden.length,[S,b,P]=uf(m.slot/y*rt+Math.PI+_.ringA);d=S,p=b,m.tyaw=P}else[d,p]=qm(m.slot),m.tyaw=(Vt-d)*.035;m.tscale=1.22,m.x=re(m.x,d,l?2.2:3,i),m.z=re(m.z,p,l?2.2:3,i),m.ground=re(m.ground,.1,5,i),m.wave=_.phase==="greet"||_.phase==="leave"}m.update(i,s,n&&!Q.party?1:r,n?0:1,a)}_.hidden.forEach((m,d)=>{if(m.st!=="bed"){if(m.st==="run"||m.st==="in"){let p=m.tx-m.x,y=m.tz-m.z,S=Math.hypot(p,y),b=Math.min(S,(m.st==="in"?4:5.6)*i);S>.01&&(m.x+=p/S*b,m.z+=y/S*b),S>.5&&m.st==="run"?m.tyaw=Math.atan2(p,y)*.6:m.tyaw=0,m.ground=.1,m.wave=!0}else if(m.st==="arc"){m.arcT+=i/m.arcD;let p=ct(m.arcT);m.x=ut(m.ax,m.tx,p),m.z=ut(m.az,m.tz,p),m.y=Math.sin(p*Math.PI)*m.arcH,m.yaw+=i*8,p>=1&&(m.st="plaza",m.y=0,m.squash(4),m.yaw=0)}else if(m.st==="plaza"){let p=m.tx,y=m.tz;if(l){let S=_.line.length+_.hidden.length,[b,P,E]=uf((_.line.length+d)/S*rt+Math.PI+_.ringA);p=b,y=P,m.tyaw=E}m.x=re(m.x,p,2.2,i),m.z=re(m.z,y,2.2,i)}m.update(i,s,m.st==="run"?0:Q.party?4:1,m.st==="run"?1:0,a)}});for(let m of _.lane){let d=es();m.tx=d.cx+d.hw*eh[m.spot].f,m.tz=eh[m.spot].z?t0():ff[0];let p=m.tx-m.x;m.x+=ct(p,-4.6*i,4.6*i),m.z=re(m.z,m.tz,5,i),m.y=0;{let y=Qm(m.x,m.z);m.ground=y*(.08+Math.sin(_.time*2.2+m.phase)*.05),y>.05&&na.push([m.x,m.ground+.1,m.z,2.1*(.4+.6*y)])}m.tyaw=Math.abs(p)>.6?p>0?.9:-.9:Math.sin(_.time*.7+m.phase)*.15+.12,m.wave=Math.abs(p)<.6,m.armT=m.wave?.82:0,m.update(i,s,Math.abs(p)>.6?0:1,0,a)}for(let m of qs.values())if(m.mode==="drag"){let d=m.b,[p,y]=ss(m.x,m.y+40,1.7);d.x=re(d.x,p,18,i),d.y=re(d.y,Math.max(.15,y-d.h*.72),18,i),d.z=re(d.z,1.7,12,i),d.ground=0,d.sv+=ct(-m.vx*.22,-4,4),d.swing=ct(d.swing,-.55,.55),m.vx*=.6,d.tyaw=0;let[,S]=Ot(0,.5,0),b=y>4.6&&m.y<on*.22;_.gap=!b&&d.x<2.4&&_.line.length<Vs?ct(Math.round(-d.x/qn-.6),0,_.line.length):-1,d.update(i,s,0,0,a)}let o=Q.party||_.phase==="leave";if(n){{let m=o?Mo:vo;[_t.tx,_t.tz]=m.princess,[Dt.tx,Dt.tz]=m.pony,[Z.tx,Z.tz]=m.wag,_t.tx+=Vt,Dt.tx+=Vt,Z.tx+=Vt}_t.tyaw=o?.22:.05,Dt.tyaw=o?-.62:.55,_t.tscale=1.12,Dt.tscale=1.12,_.phase==="leave"&&_.t>1.2?(_t.tx=Vt,_t.tz=_.t>2.7?-8.4:-5,_t.tyaw=0,_t.rig.root.visible=_t.z>-7.4,Dt.happy=.3,Sm(Dt,1.3),Sm(Z,1.75),Dt.tyaw=Dt.tx<Dt.x-.3||Dt.tz<Dt.z-.6?-2.7:Dt.tyaw,Dt.rig.root.visible=Dt.z>-6.9,Z.root.visible=Z.z>-6.7):(_.phase==="arrive"||_.phase==="greet")&&Dt.x<Dt.tx-1.6&&(_t.tz=2.9,_t.tx=Vt-1.2)}else _t.tz=vn(.4),Dt.tx=Yc(_.line.length+(_.gap>=0?1:0))-.35,Dt.tz=vn(Dt.tx),Dt.tyaw=1.12,Z.tx=Dt.tx-2,Z.tz=vn(Z.tx);let c=n?2.6:5,h=_.phase==="leave"&&_.t>1.2?4.4:c;_t.x=re(_t.x,_t.tx,c,i),_t.z=re(_t.z,_t.tz,c,i),Dt.x=re(Dt.x,Dt.tx,h,i),Dt.z=re(Dt.z,Dt.tz,h,i);let u=Z.x;Z.x=re(Z.x,Z.tx,h,i),Z.z=re(Z.z,Z.tz,h,i),_t.ground=.12+nn(_t.x),Dt.ground=.12+nn(Dt.x),_t.sing=Math.max(0,_t.sing);let f=n?Q.party?2:0:Math.min(1,r);_t.update(i,s,f,n?0:1,a),Dt.update(i,s,Q.party?1:0,n?0:1,a);{let m=_t.rig,d=_t.armT||Math.max(0,.62+Math.sin(s*Math.PI)*.22);_.wa=re(_.wa??.6,d,12,i),m.aR.rotation.z=.5+1.75*_.wa,m.aR.rotation.x=-.5,m.wand.rotation.z=-m.aR.rotation.z-.78+Math.sin(s*Math.PI)*.16,m.wand.rotation.x=.5,m.dressMat.color.lerp(Cm,1-Math.exp(-6*i)),m.head.rotation.y=-.16+Math.sin(_.time*.9)*.1,m.head.rotation.z=Math.sin(s*Math.PI)*.05;for(let p of m.tails)p.rotation.z=p.userData.g*(.2+_t.jy*.16+Math.abs(_t.sq)*.5)+Math.sin(s*Math.PI-.7)*.09,p.rotation.x=Math.sin(s*rt-.5)*.05;if(Math.random()<i*5){let p=_f();gn("glow",p.x,p.y,p.z,0,0,0,.36,"#ffcf5a",.35,0),gn("star",p.x,p.y,p.z,z(-.5,.1)-1*_.run,z(-.3,.5),0,z(.05,.09),En(["#ffe36b","#ffffff","#ffb3d1"]),.7,-1)}}{let m=Dt.rig,d=s*rt,p=n?.22:1;m.legs.forEach((y,S)=>y.rotation.x=Math.sin(d+(S===0||S===3?0:Math.PI))*.42*p),m.head.rotation.y=-.42+Math.sin(_.time*.8+1)*.12,m.head.rotation.x=Math.sin(d)*.06,m.tail.rotation.x=.1+Math.sin(d)*.16,m.tail.rotation.y=Math.sin(d*.5)*.2}Z.sqv+=(-Z.s*190-Z.sqv*11)*i,Z.s=ct(Z.s+Z.sqv*i,-.3,.3),Z.home=_.phase==="leave"&&_.t>1.75,Z.scale=re(Z.scale,Z.home?.72:n?1.15:1,4,i);let g=n?0:Math.abs(Math.sin(s*Math.PI))*.02;Z.root.position.set(Z.x,.12+g+nn(Z.x),Z.z),Z.root.rotation.z=Math.atan((nn(Z.x+.3)-nn(Z.x-.3))/.6),Z.root.scale.setScalar(Z.scale),Z.yawT=Z.home?1.35:o?-2.2:n?.06:-Math.atan((vn(Z.x+.2)-vn(Z.x-.2))/.4),Z.yaw=re(Z.yaw,Z.yawT,6,i),Z.root.rotation.y=Z.yaw,Z.sq.scale.set(1-Z.s*.4,1+Z.s,1-Z.s*.4);let x=(_.run?i/$n*qn*_.run:0)+(Z.x-u);for(let m of Z.wheels)m.rotation.z-=x/.34;if(dt){dt.sv+=(-dt.sq*150-dt.sv*8)*i,dt.sq+=dt.sv*i;let m=dt.s;dt.root.position.set(Vt,.1,dt.z),dt.root.scale.set(m*(1-dt.sq*.025),m*(1+dt.sq*.05),m*(1-dt.sq*.025)),dt.root.rotation.y=Math.sin(_.time*.5)*.16;for(let[d,p]of dt.candles.entries())if(p.f.visible=p.lit,p.lit&&(p.f.scale.set(1.55+Math.sin(_.time*17+d)*.2,1.55+Math.sin(_.time*23+d*2)*.3,1.55),Math.random()<i*5&&(p.m.getWorldPosition(Ve),gn("glow",Ve.x,Ve.y+1,Ve.z-.1,0,0,0,.42,"#c8641e",.4,0))),_.bloom){let y=re(p.m.scale.x,0,5,i);p.m.scale.setScalar(y),p.m.visible=y>.03}for(let d of dt.parts)d.on&&d.g<1&&(d.g=Math.min(1,d.g+i*3.2),d.m.scale.setScalar(d.g*(1+.35*Math.sin(d.g*Math.PI))))}if(pM(i),Jt.rig.root.visible){Jt.x=Vt-11.9+3.1*(_.lz||0),Jt.update(i,s,0,0,0);let m=Jt.rig.sq;m.rotation.z=Math.sin(s*Math.PI*.5)*.1,Jt.rig.eyes.visible=!1,Jt.rig.happy.visible=!0,Jt.rig.open.visible=!1,Jt.rig.smile.visible=!0,Math.random()<i*1.6&&gn("star",Jt.x+z(-1.8,1.8),Jt.y+z(-1.6,1.8),Jt.z+1,0,.4,0,z(.1,.2),"#fff3c0",1.2,0)}}function YM(i,t){let e=new Array(Mn).fill(0),s=_.arrive>.3?[..._.line,..._.hidden,_t,Dt]:[..._.line,_t,Dt];Z.root.updateMatrixWorld();for(let r of Cn){if(r.t+=i,r.s=re(r.s,r.ts,10,i),r.st==="air"){if(r.vy-=13*i,r.x+=r.vx*i-t*.35,r.y+=r.vy*i,r.z+=r.vz*i,r.a+=r.sa*i,r.b+=r.sb*i,r.vy<0&&r.hits<3&&!r.over){for(let o of s)if(o.st!=="arc"&&Math.abs(r.x-o.x)<.55*o.scale&&Math.abs(r.z-o.z)<.8&&r.y<o.y+o.ground+o.jy+o.h+.1&&r.y>o.h*.6){r.vy=5.4,r.vx=z(-1.4,1.4),r.hits++,o.squash(2.2),o.happy=.7,Q.sfx("boing",r.k%3),Se("dot",r.x,r.y,r.z,4,Ni[r.k],2,.07),o.kind!==void 0&&_.time-o.popT>.5&&(o.popT=_.time,ue(.08,()=>{o.jump(4),mf(o)})),r.auto=Math.min(r.auto??9,r.t+.45);break}}let l=.17+(Math.abs(r.z)<1.1?nn(r.x):0);r.y<l&&(r.y=l,r.over?r.st="gone":r.vy<-2.2?(r.vy*=-.48,r.vx*=.7,r.vz*=.6,Q.sfx("drop",r.k)):(r.vy=0,r.vx*=.4,r.vz*=.4,r.st="rest"))}else if(r.st==="rest"){if(r.x-=t,r.y=.17+(Math.abs(r.z)<1.1?nn(r.x):0)+Math.abs(Math.sin(Q.beat*Math.PI+r.a))*.06,r.b=Math.sin(r.t*1.8)*.55,_.run&&Math.abs(r.z)<1.1&&r.x<.3&&r.t>.3){for(let l of _.line)if(Math.abs(l.x-r.x)<.4){l.happy=.4,th(r);break}}r.x<pe.x-es().hw-2.5&&(r.st="gone")}if(r.auto&&r.t>r.auto&&(r.st==="air"||r.st==="rest")&&th(r),r.st==="fly"){let l=r.t/r.d;if(l>0){let o=ct(l),c=o*o*(3-2*o),h=1.35+nn(Z.x)+ln.length*.008;r.x=ut(r.fx,Z.x,c),r.z=ut(r.fz,Z.z,c),r.y=ut(r.fy,h,c)+Math.sin(o*Math.PI)*(1.5+Math.abs(r.fx-Z.x)*.12),r.a+=i*9,r.b+=i*7,o>=1&&tM(r)}}if(r.st==="pay"){let l=ct(r.t/.6),o=l*l*(3-2*l);r.x=ut(r.fx,Be.x,o),r.z=ut(r.fz,Be.z+.7,o),r.y=ut(r.fy,1.9,o)+Math.sin(l*Math.PI)*1.9,r.a+=i*9,l>=1&&(r.st="gone",$m(r.k))}if(r.st==="shot"){r.t+=0;let l=ct(r.t/r.d),o=1-(1-l)**1.6;r.x=ut(r.fx,r.p.x,o),r.y=ut(r.fy,r.p.y,o)+Math.sin(l*Math.PI)*(r.hit||r.ground?2.2:0),r.z=ut(r.fz,r.p.z,o),r.a+=i*14,r.s=ut(1,r.free?1.7:2.4,l),Math.random()<.7&&gn(r.k===1?"star":"dot",r.x,r.y,r.z,0,0,0,.1,En([Ni[r.k],"#ffffff"]),.4,-1),l>=1&&hM(r)}if(r.st==="gone")continue;let a=e[r.k];if(!(a>=Fm)){if(e[r.k]++,r.st==="pile"){let l=Z.slots[Math.min(ln.indexOf(r),Z.slots.length-1)];me.position.set(l[0],l[1]*(1+Z.s)+(Z.sqv<0?-Z.sqv*.006*l[1]:0),l[2]),me.rotation.set(l[3],l[4],0),me.scale.setScalar(re(r.s,1,1,0)),me.updateMatrix(),me.matrix.premultiply(Z.root.matrixWorld)}else me.position.set(r.x,r.y,r.z),me.rotation.set(r.st==="rest"?.1:r.a,r.b,0),me.scale.setScalar(r.s*(r.st==="rest"?1.35:1.15)),me.updateMatrix();jc[r.k].setMatrixAt(a,me.matrix)}}Cn.some(r=>r.st==="gone")&&(Cn=Cn.filter(r=>r.st!=="gone")),jc.forEach((r,a)=>{r.count=e[a],r.instanceMatrix.needsUpdate=!0,r.visible=e[a]>0})}function QM(i,t){for(let n in ts){let{m:s}=ts[n],r=ts[n].a;for(let a of r){a.t+=i;let l=Math.exp(-a.d*i);a.vx*=l,a.vz*=l,a.vy=a.vy*l+a.g*i,a.x+=a.vx*i-t*.3,a.y+=a.vy*i,a.z+=a.vz*i,a.a+=a.w*i}r=ts[n].a=r.filter(a=>a.t<a.l&&a.y>-.5),s.count=r.length,s.visible=r.length>0,r.forEach((a,l)=>{let o=a.s*Math.min(1,a.t*14)*Ue(0,.35,1-a.t/a.l);me.position.set(a.x,a.y,a.z),n==="flake"?me.rotation.set(a.a,a.b,a.a*.7):n==="glow"?me.quaternion.copy(qe.quaternion):me.rotation.set(0,n==="dot"?0:Math.sin(a.a)*.6,n==="heart"?Math.sin(a.a)*.3:a.a*.4),me.scale.setScalar(o+1e-4),me.updateMatrix(),s.setMatrixAt(l,me.matrix),s.setColorAt(l,a.c)}),r.length&&(s.instanceMatrix.needsUpdate=!0,s.instanceColor.needsUpdate=!0)}let e=[0,0];for(let n of Rn){n.t+=i,n.x+=(n.vx-_.run*.5)*i,n.y+=(1.05-n.t*.12)*i;let s=Math.min(1,n.t*5)*Ue(0,.25,1-n.t/n.l)*(_.arrive>.5?1.5:1.15),r=e[n.g]++;me.position.set(n.x+Math.sin(n.t*2.4+n.ph)*.22,n.y,n.z),me.rotation.set(0,Math.sin(n.t*2+n.ph)*.5,Math.sin(n.t*3+n.ph)*.22),me.scale.setScalar(s+1e-4),me.updateMatrix(),yo[n.g].setMatrixAt(r,me.matrix),yo[n.g].setColorAt(r,hi.set(n.c))}Rn=Rn.filter(n=>n.t<n.l),yo.forEach((n,s)=>{n.count=e[s],n.visible=e[s]>0,n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0})}var Em=.6;function ZM(i){let t=null,e=_.touched?5:1.6;if(_.idle>e&&!qs.size&&!(_.phase==="march"&&_.line.length>1&&_.idle%9>4.5&&(!Yt.n||!je.list.length)&&Gs.concat(Be).some(h=>h.on&&Math.abs(h.x-pe.x)<5&&(h===Be?!je.list.length:!h.met)&&(t=[h.x,h===Be?2.2:h.up+.62,h.z+1.2,1.2]))))if(_.phase==="leave"){let h=_.lights&&!_.dark&&ft.wins.find(u=>u.on);if(h){let[u,f,g]=_r(h);t=[u,f,g+.5,1.1]}}else if(_.phase==="march"){let h=_.lane.find(u=>u.st==="lane"&&Math.abs(u.tx-u.x)<.7&&u.spot===1)||_.lane.find(u=>Math.abs(u.tx-u.x)<.7);h&&(t=[h.x,h.h*.55,h.z+.7,.9])}else if(_.phase==="gate")t=[Vt,1.9,-5.7,1.5];else if(_.phase==="party"&&dt&&_.t>5)if(_.shots<6){let h=Math.floor(_.time/2.4)%3;t=[Vt+[-4.6,4.4,-2.7][h],[2.8,6.2,7.6][h],-6,1.5]}else{let h=dt.candles.find(u=>u.lit);h&&(h.m.getWorldPosition(Ie),t=[Ie.x,Ie.y+.9,Ie.z+.4,.9])}else _.phase==="free"&&dt&&(_.served||0)<2?t=[Vt,1.5,dt.z+2,1.3]:_.phase==="free"&&(t=[Jt.x,Jt.y,Jt.z+1.6,1.7]);if(_.ha=re(_.ha||0,t?1:0,9,i),t&&(_.ht=t),Ii.visible=_s.visible=_.ha>.02,!Ii.visible||!_.ht)return;let[n,s,r,a]=_.ht,l=_.time*.95%1,o=l<.28?Math.sin(l/.28*Math.PI):0;{let h=0;for(;h++<30&&Ot(n,s-1.25*a,r)[1]>on-6;)s+=.1*a}Ii.position.set(n+.28*a,s-.32*a-o*-.12*a,r+.5-o*.25),Ii.rotation.set(-.35-o*.35,0,.32),Ii.scale.setScalar(a*.92*_.ha*(1-o*.08)),_s.position.set(n,s,r+.2);let c=l>.14?(l-.14)/.86:0;_s.scale.setScalar(a*(.25+c*.75)*_.ha+.001),_s.material.opacity=(1-c)*.95;for(let h of[Ii,_s])h.position.lerp(qe.position,Em),h.scale.multiplyScalar(1-Em)}function bf(){mn=innerWidth,on=innerHeight;let i=Math.min(devicePixelRatio||1,2),t=Math.sqrt(39e5/(mn*on));_.maxD=Math.min(i,Math.max(1,t)),vs=Math.min(vs===1?_.maxD:vs,_.maxD),zn.setPixelRatio(vs),zn.setSize(mn,on,!1),qe.aspect=mn/on,qe.updateProjectionMatrix()}addEventListener("resize",bf);addEventListener("orientationchange",()=>setTimeout(bf,250));var sa=0,sf=0,qc=0;function h0(i){if(requestAnimationFrame(h0),document.hidden||_.stop){sa=0;return}let t=sa?Math.min(.5,(i-sa)/1e3):1/60;if(sa=i,c0(Math.min(t,.05),t),zn.shadowMap.autoUpdate||(zn.shadowMap.needsUpdate=qc%2===0),zn.render(ge,qe),sf+=t,++qc===50){let e=sf/qc*1e3;e>21&&vs>1&&_.time>2?(vs=Math.max(1,vs*.86),zn.setPixelRatio(vs),zn.setSize(mn,on,!1)):e>24&&_.time>4&&(zn.shadowMap.autoUpdate=!1),sf=0,qc=0}}bf();Ym(!0);for(;ln.length<14;){let i=Tn(ln.length%Mn,0,1,0,0,0,0,{s:1});i.st="pile",ln.push(i),xr[i.k]++}_.got=14;Mf(0,!0);function JM(){let i=new Map,t=(a,l)=>a&&i.set(a,l),e=a=>Ui.filter(l=>l.ty===a&&ge.children.includes(l.m)).length;t(_t.rig.root,"princess"),t(Dt.rig.root,"pony"),t(Z.root,"wagon");for(let a in is)t(is[a].rig.root,"friend");Yt.body.concat(Yt.face).forEach(a=>t(a,"kid")),t(Yt.ring,"float"),je.meshes.forEach(a=>t(a,"balloon"));for(let a of Li)t(a.root,a.type);t(ci,"tile"),t(Ws,"sprinkle"),af.forEach(a=>t(a,"flower")),Ui.forEach(a=>t(a.m,"item")),aa.forEach((a,l)=>t(a.m,l<3?"hill":"sundae")),Xs.forEach(a=>t(a.m,"cloud")),t(hn,"band"),t(Xe,"castle"),dt&&(t(dt.root,"cake"),dt.parts.forEach(a=>t(a.m,"cake"))),t(Jt.rig.root,"moon"),t(Ii,"hand"),t(_s,"hand"),t(ra,"letter"),jc.forEach(a=>t(a,"sweet")),yo.forEach(a=>t(a,"note"));for(let a in ts)t(ts[a].m,"effect");t(mi.sky,"sky"),t(mi.sun,"light"),t(mi.sun.target,"light"),t(mi.hemi,"light"),t(qe,"camera"),t(rf,"ground");let n=ge.children.filter(a=>!i.has(a)).map(a=>`${a.type} ${a.name} (${_.phase})`),s=new Set([ft.wall,ft.roof,ft.trim,oa,la,...So]);for(let a of[ft.room,...ft.doors])a.traverse(l=>s.add(l));Xe.traverse(a=>{a.isMesh&&!s.has(a)&&n.push(`inside the castle: ${a.type} ${a.name}`)});let r=new Set([...ft.wall.userData.part,...ft.roof.userData.part]).size;return{unknown:n,count:{princess:+ge.children.includes(_t.rig.root),friend:Object.values(is).filter(a=>ge.children.includes(a.rig.root)).length,pony:+ge.children.includes(Dt.rig.root),kid:Yt.n,wagon:+ge.children.includes(Z.root),sweet:jc.length,note:yo.length,house:Li.filter(a=>a.type==="house").length,shop:Li.filter(a=>a.type==="shop").length,balloon:je.m.length,river:Li.filter(a=>a.type==="river").length,bridge:oe.root.children.filter(a=>a===oe.bridge).length,float:+ge.children.includes(Yt.ring),flower:gi.length,tree:e("tree"),lolly:e("lolly"),cane:e("cane"),gumdrops:e("gumdrops"),cloud:Xs.length,band:rs.length,letter:as.length,tile:ci.count,castle:Xe.children.filter(a=>a===ft.root).length,part:r,door:ft.doors.length,window:ft.wins.length,sky:+!!mi.sky,cake:dt?1:0,candle:dt?dt.candles.length:0,plaza:Xe.children.filter(a=>a===oa).length,moon:+ge.children.includes(Jt.rig.root),hand:+ge.children.includes(Ii),sundae:aa.length-3,hill:3+Xe.children.filter(a=>a===la).length,sprinkle:Ws.count,ground:+ge.children.includes(rf),curtain:ys.children.length}}}var u0=()=>null;function KM(i){let t=(o,c=40)=>o&&o[0]>c&&o[0]<mn-c&&o[1]>6&&o[1]<on-12?o:null,e=(o,c,h=o.z)=>t(Ot(o.x,c,h)),n=o=>()=>[o.st,o.jv>0,o.jy>0],s=(o,c)=>o?(u0=c,o):null,r=(o,c,h)=>{for(let u of o){let f=c(u);if(f)return s(f,h(u))}return null},a=o=>r(Ui.filter(c=>c.ty===o&&c.m.visible),c=>{let h=$c(e(c,c.y*c.s));return h&&!lf(...h)&&cf(...h)===c?h:null},c=>()=>[c.sv]),l={princess:()=>s(e(_t,1.2),()=>[ia]),friend:()=>r(_.lane.filter(o=>o.st==="lane"),o=>e(o,o.h*.5),o=>()=>[o.st]),member:()=>r(_.line.filter(o=>o.st==="line"),o=>e(o,o.y+o.ground+o.h*.5),o=>()=>[o.jv>0,o.happy>1]),pony:()=>s(e(Dt,1+nn(Dt.x)),()=>[Z.sqv,ln.length]),wagon:()=>s(e(Z,1.2+nn(Z.x)),()=>[Z.sqv,ln.length]),kid:()=>r(Yt.list.filter(o=>!o.a&&o.jy===0&&o.vis&&o.wet<.1),o=>e(o,o.y+.25),o=>()=>[o.jv]),float:()=>r(Yt.list.filter(o=>!o.a&&o.jy===0&&o.wet>.6),o=>e(o,o.y+.25),o=>()=>[o.jv]),sweet:()=>r(Cn.filter(o=>o.st==="rest"&&o.t>.2),o=>mr(e(o,o.y)),o=>()=>[o.st]),note:()=>r(Rn,o=>e(o,o.y),o=>()=>[Rn.includes(o)]),house:()=>r(Gs.filter(o=>o.on&&_.time>o.cd),o=>mr(e(o,o.up+.6,o.z+.9)),o=>()=>[o.sv]),shop:()=>Be.on&&_.time>Be.cd?s(e(Be,2,Be.z+.8),()=>[Be.sv]):null,balloon:()=>r(je.list.filter(o=>o.t>1),o=>e(o,o.y+.43*o.sc),o=>()=>[o.pop,Math.round(o.sv)]),river:()=>oe.on?s(mr(t(Ot(oe.x+pr(4.4),0,4.4))),()=>[Cn.length]):null,bridge:()=>oe.on?s([1,-1,2,-2,0].map(o=>mr(t(Ot(oe.x+o,ks(o)+.1,vn(oe.x)+.95)))).find(o=>o),()=>[oe.bv]):null,flower:()=>r(gi.filter(o=>!o.t&&o.z>3),o=>{let c=$c(e(o,.5));return c&&!cf(...c)&&!(oe.on&&Math.abs(o.x-oe.x)<4)?c:null},o=>()=>[o.t]),tree:()=>a("tree"),lolly:()=>a("lolly"),cane:()=>a("cane"),gumdrops:()=>a("gumdrops"),cloud:()=>r(Xs,o=>{let c=Ot(o.m.position.x,o.y,o.m.position.z);return c[1]>-40?t([c[0],Math.max(c[1],10)]):null},o=>()=>[o.sv]),band:()=>rs.some(o=>o.on&&o.k>=1)?s([1,.8,1.2,.6,1.4,1.57,1.8,2.1].map(o=>mr(t(Ot(hn.position.x+Math.cos(o)*20.2*hn.scale.x,hn.position.y+Math.sin(o)*20.2*hn.scale.y,hn.position.z)))).find(o=>o),()=>rs.map(o=>o.p>.9)):null,letter:()=>_.title>0?s(sh(as[2]),()=>[as[2].v]):null,tile:()=>r([.5,-2,3,-4].map(o=>({x:o,z:vn(o)+.9,y:.1+nn(o)})),o=>{let c=e(o,o.y);return c&&hf(...c)>=0&&!ji(...c,[..._.line,..._.lane,_t,Dt])&&!Ss(...c)?c:null},o=>()=>[_o[hf(...Ot(o.x,o.y,o.z))]]),castle:()=>s(t(Ot(Xe.position.x,Xe.position.y+6*Xe.scale.x,Xe.position.z)),()=>[ft.sv]),sundae:()=>r(aa.slice(3).filter(o=>o.m.visible),o=>{let c=mr(e({x:o.m.position.x,z:o.z},o.y+5*o.s));return c&&!lf(...c)?c:null},o=>()=>[o.sv]),ground:()=>{for(let o=100;o<mn-60;o+=40){let c=on*.95;if(!ji(o,c,[..._.line,..._.lane,_t,Dt])&&!Ss(o,c)&&!s0(o)&&!Cn.some(h=>{let[u,f]=Ot(h.x,h.y,h.z);return Math.hypot(u-o,f-c)<60}))return s([o,c],()=>[ts.star.a.length])}return null},part:()=>s(t(Ot(Vt-4.9,3.1,-7.4)),()=>[_.shots]),sky:()=>s([mn*.13,on*.09],()=>[_.shots]),plaza:()=>{for(let o=0;o<40;o++){let c=$c(t(Ot(Vt+[-3.4,3.2,-5,1.6,-1.8,4.4,.2,-4.2][o%8],0,5+(o>>3)*.3)));if(c)return s(c,()=>[_.shots])}return null},door:()=>s(t(Ot(Vt,1.8,-6)),()=>[_.knocks]),candle:()=>{let o=dt&&dt.candles.find(c=>c.lit);return o?(o.m.getWorldPosition(Ie),s(t(Ot(Ie.x,Ie.y+.9,Ie.z)),()=>[o.lit])):null},cake:()=>dt?s(t(Ot(Vt,1.2,dt.z)),()=>[_.served]):null,moon:()=>Jt.rig.root.visible?s(t(Ot(Jt.x,Jt.y,Jt.z)),()=>[Jt.jv>0,_.phase]):null,window:()=>r(_.lights?ft.wins.filter(o=>o.on):[],o=>t(Ot(..._r(o))),o=>()=>[o.on])};return l[i]?l[i]():null}var mr=i=>i&&!ji(i[0],i[1],[..._.line,..._.lane,_t,Dt])&&!Ss(...i)&&!Di(...i,Z.x,1.2+nn(Z.x),Z.z,.95*Z.scale)&&!Rn.some(t=>{let[e,n]=Ot(t.x,t.y,t.z);return Math.hypot(e-i[0],n-i[1])<46})?i:null,$c=i=>mr(i)&&!vf(...i)&&!Cn.some(t=>{let[e,n]=Ot(t.x,t.y,t.z);return Math.hypot(e-i[0],n-i[1])<56})?i:null;window.__game={free:(i,t)=>!!$c([i,t]),T:{MeshBasicMaterial:Xi,WebGLRenderTarget:Hn,Color:Ft},stage:mi,probe:KM,look:()=>JSON.stringify(u0()),live:{buds:is,crowd:Yt,bal:je,river:oe,wag:Z,pony:Dt,princess:_t,castle:ft,fl:gi,houses:Gs,notes:()=>Rn,sweets:()=>Cn,pile:()=>ln,cake:()=>dt,tiles:ci},census:JM,moonOn:()=>Jt.rig.root.visible,clouds:Xs,fill:()=>{for(let i=0;i<100;i++)Jm(Gs[0],i);return Yt.n},crowd:Yt,bal:je,stops:Li,kidAt:(i,t)=>{let e=Ss(i,t);return e?e.i:-1},toScreen:(i,t,e)=>Ot(i,t,e),roadZ:vn,gl:zn,cam:qe,wagon:Z,camS:pe,state:()=>({kids:Yt.n,balloons:je.list.map(i=>[i.k,i.st,i.own===Z?"wagon":i.own?i.own.key:null]),lamps:ft.wins.filter(i=>i.on).length,stops:Li.filter(i=>i.on).map(i=>[i.type,+i.x.toFixed(1)]),phase:_.phase,t:+_.t.toFixed(2),line:_.line.map(i=>i.key),lane:_.lane.map(i=>i.key),hidden:_.hidden.map(i=>i.key),pool:_.pool.slice(),pile:ln.length,got:_.got,level:Q.level,party:Q.party,bands:rs.filter(i=>i.on).length,knocks:_.knocks,served:_.served||0,parts:_.parts.filter(i=>i).length,whole:_.whole,shots:_.shots,blown:_.blown||0,stuck:So.reduce((i,t)=>i+t.count,0),round:_.round,dress:ia,notes:Rn.length,sweets:Cn.length,beat:+Q.beat.toFixed(2),dpr:vs,geos:zn.info.memory.geometries,texs:zn.info.memory.textures,calls:zn.info.render.calls,tris:zn.info.render.triangles,audio:Q.ctx?Q.ctx.state:"none"}),where:i=>{let t={house:()=>{let n=Gs.find(s=>s.on&&Math.abs(s.x-pe.x)<5&&!s.met);return n&&Ot(n.x,n.up+.6,n.z+.9)},shop:()=>Be.on&&Math.abs(Be.x-pe.x)<5&&Ot(Be.x,2.6,Be.z+.8),river:()=>oe.on&&Math.abs(oe.x-pe.x)<7&&Ot(oe.x,0,4),kid:()=>{let n=Yt.list.find(s=>!s.a&&s.vis&&!s.home);return n&&Ot(n.x,n.y+.25,n.z)},balloon:()=>{let n=je.list[0];return n&&Ot(n.x,n.y+.43*n.sc,n.z)},lamp:()=>{let n=ft.wins.find(s=>s.on);return n&&Ot(..._r(n))},letter:()=>_.title>0&&sh(as[2]),flower:()=>{let n=gi.find(s=>{let[r,a]=Ot(s.x,.5,s.z);return!s.t&&s.z>4&&r>60&&r<mn-60&&a<on-30});return n&&Ot(n.x,.5,n.z)},...Object.fromEntries(["tree","lolly","cane","gumdrops"].map(n=>[n,()=>{let s=Ui.find(r=>r.ty===n&&r.m.visible&&Am(r));return s&&Am(s)}])),ground:()=>{for(let n=100;n<mn-60;n+=40){let s=on*.95;if(!gi.some(r=>{let[a,l]=Ot(r.x,.5,r.z);return Math.hypot(a-n,l-s)<90})&&Ss(n,s)==null&&!s0(n))return[n,s]}return null},cloud:()=>{let n=Xs.find(a=>{let[l,o]=Ot(a.m.position.x,a.y,a.m.position.z);return l>40&&l<mn-40&&o>-30&&o<on*.3});if(!n)return null;let[s,r]=Ot(n.m.position.x,n.y,n.m.position.z);return[s,Math.max(r,10)]},sky:()=>[mn*.13,on*.09],part:()=>Ot(Vt-4.9,3.1,-7.4),bridge:()=>oe.on&&nn(_t.x)>.1?Ot(_t.x,1,0):null,bigcake:()=>dt&&Ot(Vt,.8,dt.z),bow:()=>Ot(hn.position.x,hn.position.y+20.2*hn.scale.y,hn.position.z),princess:()=>Ot(_t.x,1.2,_t.z),wagon:()=>Ot(Z.x,1.2,Z.z),pony:()=>Ot(Dt.x,1,Dt.z),door:()=>Ot(Vt,1.8,-6),moon:()=>Ot(Jt.x,Jt.y,Jt.z),candle:()=>{let n=dt&&dt.candles.find(s=>s.lit);return n?(n.m.getWorldPosition(Ie),Ot(Ie.x,Ie.y+.9,Ie.z)):null},note:()=>Rn[0]&&Ot(Rn[0].x,Rn[0].y,Rn[0].z),sweet:()=>{let n=Cn.find(s=>s.st==="rest");return n&&Ot(n.x,n.y,n.z)}};if(t[i])return t[i]();let e=is[i];return e&&e.rig.root.visible?Ot(e.x,e.y+e.jy+e.h*.5,e.z):null},scene:ge,buds:is,advance(i,t=1/60,e=!0){for(let n=0;n<i;n+=t)c0(t);e&&zn.render(ge,qe)},pause(i){_.stop=i},au:Q,G:_};zn.compile(ge,qe);requestAnimationFrame(i=>{sa=i,document.body.classList.add("on"),h0(i)});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
